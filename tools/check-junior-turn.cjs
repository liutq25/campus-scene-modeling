/* 从随身页的二楼入口一直向前走。到平台后转屏、滑动掉头，仍推摇杆向前回到原楼层。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'.scene-review/junior-turn');
const legacy=process.argv[4]==='webgl1';
fs.mkdirSync(out,{recursive:true});
const sha=f=>createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
const pageName='手机漫游.html';
const result={app:sha('dist/campus.js'),portable:sha(pageName),errors:[],complete:false};
async function limitToWebGL1(page){
  result.warnings=[];
  page.on('console',m=>{
    if(m.type()==='error')result.errors.push(m.text().slice(0,320));
    if(m.type()==='warning')result.warnings.push(m.text().slice(0,180));
  });
  await page.addInitScript(()=>{
    const context=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){
      return kind==='webgl2'?null:context.call(this,kind,...args);
    };
    const api=WebGLRenderingContext.prototype,param=api.getParameter,upload=api.texImage2D;
    api.getParameter=function(k){
      const v=param.call(this,k);
      return k===this.MAX_TEXTURE_SIZE?Math.min(4096,v):v;
    };
    window.sizesUploaded=[];
    api.texImage2D=function(...args){
      const src=args[args.length-1];
      if(args[1]===0&&src?.width&&src?.height)window.sizesUploaded.push([src.width,src.height]);
      return upload.apply(this,args);
    };
  });
}
function checkUploads(){
  const gl=renderer.getContext(),maps=new Set(),dimensions=[],mismatched=[];
  const tiled=new Set(),materials=new Set(),invalid=[],sizes=[];
  scene.traverse(o=>{
    for(const m of [].concat(o.material||[])){
      if(!m?.map)continue;
      maps.add(m.map);
      if(m.customProgramCacheKey().endsWith('|campusTile')){
        materials.add(m);tiled.add(m.map);
      }
    }
  });
  // 强制上传也覆盖楼梯视野外的贴图。比较实际 texImage2D 参数，不能只查原始画布。
  for(const t of maps){
    const {width:w,height:h}=legacyMapSizes.get(t.source)||t.image;
    if(!(w&(w-1))&&!(h&(h-1)))continue;
    if(tiled.has(t))sizes.push(w+'x'+h);
    if(t.wrapS!==THREE.ClampToEdgeWrapping||t.wrapT!==THREE.ClampToEdgeWrapping||
       t.minFilter!==THREE.LinearFilter||t.generateMipmaps)invalid.push([w,h]);
    const n=window.sizesUploaded.length;
    t.needsUpdate=true;renderer.initTexture(t);
    const pair=window.sizesUploaded[n];
    if(!pair||pair[0]!==w||pair[1]!==h)mismatched.push({expected:[w,h],actual:pair});
    dimensions.push([w,h]);
  }
  return {version:gl.getParameter(gl.VERSION),webgl2:renderer.capabilities.isWebGL2,maxTexture:renderer.capabilities.maxTextureSize,
    instancing:!!gl.getExtension('ANGLE_instanced_arrays'),uint32:!!gl.getExtension('OES_element_index_uint'),
    prepared:campusPerformance.webgl1,checked:dimensions.length,dimensions,mismatched,gl:gl.getError(),
    tiled:sizes.sort(),materials:materials.size,invalid,held:proceduralMaps.held,peak:proceduralMaps.peak};
}
function checkTileEdges(){
  // 在同一上下文中抽查负坐标、边界两侧及多个周期。CPU 端按循环索引进行双线性插值。
  const w=3,h=5,bytes=Uint8Array.from({length:w*h*4},(_,i)=>(i*71+i*i*11+19)%251);
  const tex=new THREE.DataTexture(bytes,w,h);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;
  const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,blending:THREE.NoBlending,toneMapped:false});
  const geo=new THREE.BufferGeometry(),test=new THREE.Scene(),points=[],uv=[],pos=[];
  for(const x of [-2.07,-.01,0,.08,.4,.94,1,1.03,23.88])
    for(const y of [-2.03,0,.08,.47,.91,1,1.06])points.push([x,y]);
  const n=points.length;
  points.forEach(([x,y],i)=>{
    const a=2*i/n-1,b=2*(i+1)/n-1;
    pos.push(a,-1,0,b,-1,0,b,1,0,a,-1,0,b,1,0,a,1,0);
    for(let k=0;k<6;k++)uv.push(x,y);
  });
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  test.add(new THREE.Mesh(geo,mat));prepareWebGL1Maps(test);
  const target=new THREE.WebGLRenderTarget(n,1,{depthBuffer:false}),previous=renderer.getRenderTarget();
  const pixels=new Uint8Array(n*4);
  try{
    renderer.setRenderTarget(target);
    renderer.render(test,new THREE.OrthographicCamera(-1,1,1,-1,-1,1));
    renderer.readRenderTargetPixels(target,0,0,n,1,pixels);
  }finally{
    renderer.setRenderTarget(previous);
    target.dispose();tex.dispose();geo.dispose();mat.dispose();
  }
  let maxDelta=0;
  const mod=(v,m)=>(v%m+m)%m;
  points.forEach(([u,v],i)=>{
    const x=u*w-.5,y=v*h-.5,a=Math.floor(x),b=Math.floor(y);
    for(let c=0;c<4;c++){
      let ref=0;
      for(const s of [a,a+1])for(const t of [b,b+1])
        ref+=bytes[(mod(t,h)*w+mod(s,w))*4+c]*(1-Math.abs(x-s))*(1-Math.abs(y-t));
      maxDelta=Math.max(maxDelta,Math.abs(pixels[4*i+c]-Math.round(ref)));
    }
  });
  return {samples:n,channels:4,maxDelta,gl:renderer.getContext().getError()};
}
(async()=>{
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:568},deviceScaleFactor:2});
  p.setDefaultTimeout(90000);result.chrome=browser.version();
  p.on('request',r=>{if(!/^(?:data|blob|file):/.test(r.url()))result.errors.push('意外网络请求')});
  p.on('pageerror',e=>result.errors.push(e.message));
  if(legacy)await limitToWebGL1(p);
  await p.goto(pathToFileURL(path.join(root,pageName)).href+'#junior-upper');
  await guard(p);await p.waitForFunction(()=>document.getElementById('campusLoading').hidden);
  assert.equal(await p.getAttribute('#campusSource','data-scene-rev'),result.app.slice(0,16));
  assert.equal(await p.inputValue('#walkStart'),'junior-upper');
  const tap=async id=>{await guard(p);await p.tap('#'+id)};
  const shot=name=>p.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:92,scale:'css'});
  await tap('walkButton');await p.waitForFunction(()=>firstPerson.active&&document.body.classList.contains('touch-walk'));
  const c=await p.context().newCDPSession(p);
  const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x,y,radiusX:2,radiusY:2}]});
  await p.evaluate(()=>{
    const inv=juniorSite.matrix.clone().invert(),actor=firstPerson.getBody();
    window.turnCheck={samples:[],state(){
      const b=firstPerson.getBody(),position=b.position.clone().applyMatrix4(inv);
      return {x:position.x,y:position.y,z:position.z,grounded:b.grounded,sameBody:b===actor,
        forward:camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize().toArray(),
        lock:!!document.pointerLockElement};
    }};
    function sample(){
      if(!firstPerson.active)return;
      const t=turnCheck.state();turnCheck.samples.push([t.x,t.y,t.z,t.grounded,t.sameBody,t.lock]);requestAnimationFrame(sample);
    }
    sample();
  });
  const state=()=>p.evaluate(()=>turnCheck.state());
  const settle=()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  async function forward(goingUp){
    const q=await p.locator('#walkPad').boundingBox();
    await touch('touchStart',q.x+q.width/2,q.y+q.height*.10);
    try{
      await p.waitForFunction(up=>up?turnCheck.state().z<-119:turnCheck.state().z>-105.6,goingUp,{timeout:45000});
    }finally{await touch('touchEnd')}
    await settle();
    return state();
  }
  result.start=await state();await shot('upper');
  result.deck=await forward(false);await shot('platform');
  await p.setViewportSize({width:844,height:390});
  await p.waitForFunction(()=>Math.abs(camera.aspect-844/390)<.0001);await settle();
  // 在画布中段滑动半周并略微抬头。观察器只读取相机和脚底，行走不通过改坐标完成。
  await touch('touchStart',108,204);
  try{for(let i=1;i<=8;i++)await touch('touchMove',108+542*i/8,204-92*i/8)}
  finally{await touch('touchEnd')}
  await settle();result.turned=await state();
  const dot=result.turned.forward.reduce((n,v,i)=>n+v*result.start.forward[i],0);
  assert(dot<-.999,'掉头角度不足');result.degrees=Math.acos(Math.max(-1,dot))*180/Math.PI;
  assert(Math.hypot(...['x','y','z'].map(k=>result.turned[k]-result.deck[k]))<.001,'转屏或掉头时漂移');
  await shot('turned');result.end=await forward(true);await shot('returned');
  const samples=await p.evaluate(()=>turnCheck.samples);
  result.frames=samples.length;result.up=0;result.down=0;
  for(const [i,[x,y,z,grounded,same,lock]] of samples.entries()){
    assert(grounded&&same&&!lock&&Number.isFinite(z)&&Math.abs(x-result.start.x)<.25);
    const delta=y-(samples[i-1]?.[1]??y);
    assert(Math.abs(delta)<.18);if(delta>.11)result.up++;if(delta<-.11)result.down++;
  }
  assert.equal(result.up,17);assert.equal(result.down,17);
  assert(Math.abs(result.start.y-6.2)<.002&&Math.abs(result.deck.y-3.4)<.002&&Math.abs(result.end.y-6.2)<.002);
  assert.equal(await p.evaluate(()=>renderer.getContext().getError()),0);
  await tap('walkButton');await p.waitForFunction(()=>!firstPerson.active);
  if(legacy){
    const v=result.webgl1=await p.evaluate(checkUploads);
    assert.equal(v.webgl2,false);assert.equal(v.maxTexture,4096);assert.equal(v.gl,0);
    // 校对材质实际使用的循环采样路径，包含共用贴图的两种材质。
    // 尺寸清单按完整 GLB 的两个方向都设置 REPEAT 的非二次幂图像复验。
    const tiled=['256x96','512x96','48x48','48x48','1536x192','384x384',
      '768x768','768x768','768x768','768x192'].sort();
    assert.deepEqual(v.tiled,tiled);
    assert.equal(v.prepared.tiled,tiled.length);
    assert.equal(v.prepared.materials,v.materials);assert.equal(v.materials,11);
    assert.deepEqual(v.invalid,[]);
    assert.equal(v.held,0);assert(v.peak<=5505024);
    assert(v.checked>90);assert.deepEqual(v.mismatched,[]);
    for(const [w,h] of [[1536,3456],[1152,3456],[3584,224],[48,48]])
      assert(v.dimensions.some(([x,y])=>x===w&&y===h));
    const t=result.seams=await p.evaluate(checkTileEdges);
    assert.equal(t.gl,0);assert(t.maxDelta<=2,'接缝插值偏差 '+t.maxDelta);
    assert(!result.warnings.some(s=>/resized|power of two|GL_INVALID/i.test(s)));
    console.log(v.version,v.checked,'maps',t.samples,'samples, max delta',t.maxDelta);
  }
  await guard(p);assert.deepEqual(result.errors,[]);result.complete=true;
  console.log(result.app.slice(0,16),result.degrees.toFixed(2),'degrees',result.down,'down',result.up,'up',result.frames,'frames');
 }finally{
  await browser.close();
  fs.writeFileSync(path.join(out,'turn.json'),JSON.stringify(result,null,1)+'\n');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
