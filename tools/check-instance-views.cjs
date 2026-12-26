/* 交替比较两个本地构建。相同画质、相机、光照和水面时刻。每次只保留一个页面。
 * 参数为基线目录、新版目录、输出目录、成对轮数、可选 webgl1、software 或 timing。默认逐像素严格比较。
 * equivalent 用于相同模型、不同缓存策略的比对，另核对每帧提交的三角面数和绘制调用次数。
 * 同步读回含渲染等待，仅用于同机对照，不能换算成手机帧率。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const roots=process.argv.slice(2,4).map(k=>path.resolve(k)),dest=path.resolve(process.argv[4]),pairs=+(process.argv[5]||1),legacy=process.argv.includes('webgl1');
const equivalent=process.argv.includes('equivalent');
const software=process.argv.includes('software'),timing=process.argv.includes('timing');
assert(!(timing&&software));
const hash=b=>createHash('sha256').update(b).digest('hex');
const keys='home stair-center gym-hall junior-upper stair-main5 wind-route school-middle class-junior lake school-color dining-north school-white primary-north stair-g3w gym-steps stair-cage'.split(' ');
const revisions=roots.map(r=>hash(fs.readFileSync(path.join(r,'dist/campus.js'))));
const report={revisions,pairs,keys,legacy,software,timing,equivalent,runs:[],errors:[],complete:false};
assert(pairs>0&&Number.isInteger(pairs)&&roots.length===2);
fs.mkdirSync(dest,{recursive:true});
const save=()=>fs.writeFileSync(path.join(dest,'comparison.json'),JSON.stringify(report,null,1)+'\n');
function place({key,software}){
 if(key==='home')campusHome();
 else{
   const [a,b]=firstPerson.starts[key],tilt=key==='junior-upper'?-.43:-.12,d=Math.hypot(a.x-b.x,a.z-b.z);
   campusPose([a.x,a.y+1.62,a.z],[b.x,a.y+1.62+d*Math.tan(tilt),b.z],68);
 }
 sceneOptimization.update();
 if(campusWaterReflection){campusWaterReflection.tick(.9);campusWaterReflection.update(camera,true);}
 const gl=renderer.getContext(),v=new Uint8Array(4),read=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,v);
 const cached=campusDisplay,ms=[];
 const draw=()=>{cached.draw();read();};
 const t=performance.now();
 draw();const first=performance.now()-t;
 for(let i=0;i<(software?1:3);i++){const a=performance.now();draw();ms.push(performance.now()-a);}
 const s=cached.stats.instances;
 return {key,ms,first,canvas:[gl.drawingBufferWidth,gl.drawingBufferHeight],
  matrix:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),
  calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,visible:cached.stats.outside,
  culling:s?{...s}:null,gl:gl.getError(),data:renderer.domElement.toDataURL('image/png').split(',')[1]};
}
async function run(browser,index,round){
 const run={index,round,frames:[]};report.runs.push(run);
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 p.setDefaultTimeout(145000);p.on('pageerror',e=>report.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))report.errors.push('external')});
 try{
  await p.addInitScript(legacy=>{
    let seed=341219;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    if(legacy){
      const context=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl2'?null:context.call(this,kind,...args);};
    }
  },legacy);
  await p.goto(pathToFileURL(path.join(roots[index],'手机漫游.html')).href+'?perf=balanced');
  await guard(p);await p.waitForFunction(()=>document.getElementById('campusLoading').hidden&&typeof firstPerson!=='undefined'&&
    (!window.campusStartupStage||typeof campusFilmTextures==='undefined'||campusFilmTextures.every(t=>t.userData.decoded)));
  await p.evaluate(async()=>document.fonts.ready);
  const settings=await p.evaluate(()=>({gpu:__campusGpu.raw,tier:__campusPerfTier,gl2:renderer.capabilities.isWebGL2,
    dpr:devicePixelRatio,aa:renderer.getContext().getContextAttributes().antialias,shadows:renderer.shadowMap.enabled}));
  assert.equal(settings.tier,'balanced');if(software)assert(/swiftshader/i.test(settings.gpu));assert.equal(settings.gl2,!legacy);
  if(report.settings)assert.deepEqual(report.settings,settings);else report.settings=settings;
  assert.equal(await p.getAttribute('#campusSource','data-scene-rev'),revisions[index].slice(0,16));
  const dir=path.join(dest,index?'after':'before');fs.mkdirSync(dir,{recursive:true});
  for(const [w,h]of [[390,844],[844,390]]){
    await p.setViewportSize({width:w,height:h});
    await p.waitForFunction(([w,h])=>Math.abs(camera.aspect-w/h)<.00001,[w,h]);
    await guard(p);
    for(const key of keys){
      const {data,...f}=await p.evaluate(place,{key,software});
      const img=Buffer.from(data,'base64');f.sha=hash(img);f.width=w;
      if(!round)fs.writeFileSync(path.join(dir,w+'-'+key+'.png'),img);
      assert(!f.gl);if(index)assert(f.culling&&f.culling.uploads===0);
      run.frames.push(f);
    }
    save();
  }
  console.log(index,round,run.frames.length,run.frames.reduce((n,r)=>n+r.triangles,0));
 }finally{await p.close()}
}
const median=a=>{a.sort((a,b)=>a-b);return (a[(a.length-1)>>1]+a[a.length>>1])/2};
(async()=>{
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader',...(software?['--use-angle=swiftshader']:[])]});
 try{
  report.version=browser.version();
  for(let round=0;round<pairs;round++)for(const i of round%2?[1,0]:[0,1])await run(browser,i,round);
  const ref=report.runs[0].frames;
  report.summary=[0,1].map(i=>{
    const runs=report.runs.filter(r=>r.index===i),rows=runs.flatMap(r=>r.frames);
    const compare=(a,b)=>a.every((v,j)=>v===b[j]);
    const sameCamera=rows.every((r,j)=>{const f=ref[j%ref.length];return f.key===r.key&&compare(f.matrix,r.matrix)&&compare(f.canvas,r.canvas);});
    const mismatch=rows.filter((r,j)=>r.sha!==ref[j%ref.length].sha).map(r=>r.width+'-'+r.key);
    return {sameCamera,mismatch,medianMs:median(rows.flatMap(f=>f.ms)),medianFirstMs:median(rows.map(f=>f.first)),
     triangles:rows.reduce((s,r)=>s+r.triangles,0)/rows.length,extraBytes:Math.max(...rows.map(r=>r.culling?.retained||0))};
  });
  report.framesEqual=report.summary.every(r=>!r.mismatch.length);
  const match=equivalent?
    report.runs.every(run=>run.frames.every((r,j)=>ref[j].triangles===r.triangles&&ref[j].calls===r.calls)):
    report.summary[1].triangles<report.summary[0].triangles&&
      report.runs.every(run=>run.frames.every((r,j)=>ref[j].triangles===r.triangles+(r.culling?.triangles||0)));
  report.profileChecked=!report.errors.length&&report.summary.every(r=>r.sameCamera)&&match;
  // 显卡计时与软件像素复核分开保存。计时不能代替严格的逐像素复核。
  report.complete=report.profileChecked&&report.framesEqual;
  console.log(report.summary.map(s=>({...s,mismatch:s.mismatch.length})));assert(timing?report.profileChecked:report.complete);
 }finally{save();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
