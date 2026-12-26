/* node tools/check-campus-programs.cjs 场景目录 输出目录 [software]
 * 在网页脚本加载前记录首次显示所用的着色器源码、顶点绘制参数、顺序与链接诊断次数。
 * 实际场景不包含这些钩子。原始图像另由 measure-campus.cjs 核对。
 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]),software=process.argv.includes('software');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const input=f=>fs.readFileSync(path.join(root,f));
const lib=input('dist/three-campus.js'),phone='手机漫游.html';
assert(input(phone).includes(lib));
const result={app:hash(input('dist/campus.js')),lib:hash(lib),software,errors:[],runs:[],complete:false};
fs.mkdirSync(out,{recursive:true});
function audit(method){
 if(!window.__virtualPointerLockInstalled)throw Error('Missing pointer lock guard');
 const proto=WebGL2RenderingContext.prototype;
 const draws=[],programs=new Map(),digest=new Map(),linkChecks=new Map();
 const ext=proto.getExtension;
 if(method==='no-extension'){
  const supported=proto.getSupportedExtensions;
  proto.getSupportedExtensions=function(){return supported.call(this)?.filter(x=>x!=='KHR_parallel_shader_compile')};
  proto.getExtension=function(k){return k==='KHR_parallel_shader_compile'?null:ext.call(this,k)};
 }
 for(const kind of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const original=proto[kind];
   proto[kind]=function(...args){draws.push([kind,...args]);return original.apply(this,args)};
 }
 for(const kind of ['shaderSource','attachShader','linkProgram','getProgramInfoLog','deleteProgram']){
   const original=proto[kind];
   proto[kind]=function(object,v){
     if(kind==='shaderSource')digest.set(object,v);
     if(kind==='attachShader'){
       if(!programs.has(object))programs.set(object,[]);
       programs.get(object).push(digest.get(v));
     }
     if(kind==='linkProgram')linkChecks.set(object,0);
     if(kind==='getProgramInfoLog'&&linkChecks.has(object))linkChecks.set(object,linkChecks.get(object)+1);
     return original.apply(this,arguments);
   };
 }
 const observer=new MutationObserver(()=>{
   if(!document.getElementById('campusLoading')?.hidden)return;
   observer.disconnect();
   const gl=renderer.getContext();
   const pre=window.campusPerformance.display.programBatch;
   window._links={
    source:[...programs.values()],order:draws.slice(),status:[...linkChecks.values()],
    calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
    camera:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),
    memory:{...renderer.info.memory},gpu:__campusGpu.raw,tier:__campusGpu.tier,
    supported:renderer.extensions.has('KHR_parallel_shader_compile'),pre:{...pre},
    materials:renderer.info.programs.map(h=>[h.cacheKey,h.usedTimes]).sort((a,b)=>a[0].localeCompare(b[0])),
    gl:gl.getError()
   };
 });
 observer.observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']});
}
async function run(){
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),
   args:['--enable-unsafe-swiftshader',...(software?['--use-angle=swiftshader']:[])]});
 try{
  result.version=browser.version();
  for(const [tag,method,file,perf]of [
   ['mobile','serial',phone,'balanced'],['mobile','auto',phone,'balanced'],['mobile','no-extension',phone,'balanced'],
   ['desktop','auto','校园运动场场景还原.html','high'],['desktop','serial','校园运动场场景还原.html','high']
  ]){
   const p=await browser.newPage(tag==='mobile'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3}:{viewport:{width:1366,height:768}});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.on('console',e=>{if(e.type()==='error'||e.type()==='warning')errors.push(e.text().slice(0,240))});
   try{
    await p.addInitScript(audit,method);
    const url=pathToFileURL(path.join(root,file)).href+'?perf='+perf+(method==='serial'?'&compile=serial':'');
    await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await guard(p);
    await p.waitForFunction(()=>!!window._links,undefined,{timeout:180000});
    const {source,order,status,materials,pre,supported,...boot}=await p.evaluate(()=>window._links);
    const info={...boot,
     sources:hash(JSON.stringify(source.map(s=>hash(JSON.stringify(s))).sort())),
     sequence:hash(JSON.stringify(order)),references:hash(JSON.stringify(materials)),draws:order.length,
     linked:source.length,checked:status.filter(count=>count===1).length,active:materials.length};
    const test={tag,method,supported,pre,info,errors};
    const base=result.runs.find(x=>x.tag===tag);
    result.runs.push(test);
    assert.deepEqual(errors,[]);
    assert.equal(info.gl,0);
    assert(info.linked>20&&info.draws>1000&&info.checked===info.linked);
    assert.equal(status.length,info.linked);
    if(method==='no-extension')assert(!supported);
    assert.equal(pre.queued,pre.checked);
    if(method==='auto'&&supported)assert(pre.queued>20);
    else assert.equal(pre.queued,0);
    if(base)assert.deepEqual(info,base.info);
    console.log(tag,method,pre.queued,info.checked,info.draws,info.sequence.slice(0,12));
   }finally{await p.close()}
  }
  result.complete=true;
 }catch(e){result.errors.push(String(e).slice(0,520));throw e}
 finally{await browser.close();fs.writeFileSync(path.join(out,'programs.json'),JSON.stringify(result,null,1)+'\n')}
}
run().catch(e=>{console.error(e);process.exitCode=1});
