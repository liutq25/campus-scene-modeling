'use strict';
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),dest=path.resolve(process.argv[2]||'campus-review/mobile-campus');
const file='校园运动场场景还原.html';
const {reviewModule,chromePath}=require(path.join(root,'tools/review-dependencies.cjs'));
const {guard}=require(path.join(root,'tools/walk-senior-main.cjs'));
const hash=x=>crypto.createHash('sha256').update(fs.readFileSync(x)).digest('hex');
assert.equal(hash(path.join(root,'tools/review-dependencies.cjs')),'b12ec15325fbd11bcde1dd6c1084d270438d65cd85840e72727cd59ca67b7c1b');
const launch=()=>reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
const save=(p,v)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,1)+'\n')};
const mob=(w=390,h=844,scale=3)=>({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:scale,userAgent:'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'});
async function inject(page){
 await page.addInitScript(()=>{
   window._lockRequests=0;
   const native=window.__virtualPointerLockInstalled===true;
   if(!native)throw Error('Pointer safety guard unavailable');
   const virtual=Element.prototype.requestPointerLock;
   if(Function.prototype.toString.call(virtual).includes('[native code]'))throw Error('Pointer guard mismatch');
   Element.prototype.requestPointerLock=function(){window._lockRequests++;return virtual.call(this)};
   let seed=341219;
   Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   window._observed={long:[],ready:0,steps:[],requests:[]};
   new PerformanceObserver(rs=>{for(const r of rs.getEntries())if(r.duration>50)_observed.long.push([r.startTime,r.duration])}).observe({type:'longtask',buffered:true});
   new MutationObserver(()=>{
     const el=document.getElementById('campusLoading');
     if(el&&el.hidden&&!_observed.ready)_observed.ready=performance.now();
     const note=document.getElementById('campusLoadingText')?.textContent;
     if(note&&_observed.steps.at(-1)?.[1]!==note)_observed.steps.push([performance.now(),note]);
   }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
   document.addEventListener('click',e=>{
     if(e.target.closest('#walkButton'))_observed.requests.push(performance.now());
   },true);
 });
}
async function waitReady(page,url){
 await inject(page);await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await guard(page);
 await page.waitForFunction(()=>document.getElementById('campusLoading')?.hasAttribute('data-error')||(document.getElementById('campusLoading')?.hidden&&typeof firstPerson!=='undefined'),{},{timeout:150000});
 await guard(page);
 if(await page.locator('#campusLoading[data-error]').count())throw Error(await page.innerText('#campusLoadingText'));
}
async function deltas(page,n=10){
 return page.evaluate(n=>new Promise(resolve=>{
  let last=0,res=[];
  function f(t){if(last)res.push(t-last);last=t;if(res.length>=n)return resolve(res);requestAnimationFrame(f)}requestAnimationFrame(f)
 }),n)
}
const shot=(p,out,key)=>p.screenshot({path:path.join(out,key+'.jpg'),type:'jpeg',quality:91,scale:'css',timeout:80000});
const heap=async c=>{await c.send('HeapProfiler.collectGarbage');const h=await c.send('Runtime.getHeapUsage');return h};
const phone='手机漫游.html',app=hash(path.join(root,'dist/campus.js')),rev=app.slice(0,16);
const modes=['whole','split','phone'];
const urlOf=m=>pathToFileURL(path.join(root,m==='phone'?phone:file)).href+'?perf=balanced'+(m==='whole'?'&cache=full&bundle=single':'');
const digest=data=>crypto.createHash('sha256').update(data).digest('hex');
function bind(p,rec){
 p.on('console',m=>{if(m.type()==='error')rec.errors.push(m.text().slice(0,163));if(m.type()==='warning')rec.warnings.push(m.text().slice(0,135))});
 p.on('pageerror',e=>rec.errors.push(e.message));
 p.on('request',r=>{if(!/^(data|blob|file):/.test(r.url()))rec.errors.push('network request')});
}
async function assets(p){
 return p.evaluate(async()=>{
    const hex=u=>Array.from(new Uint8Array(u),v=>v.toString(16).padStart(2,'0')).join('');
    const sha=async b=>hex(await crypto.subtle.digest('SHA-256',b));
    const geo=new Set(),textures=new Set(),mat=new Set(),orig=[],attrs=[],meshes=[];
    let tris=0,n=0,count=0,pixels=0;
    const ids=new Map();
    function arrays(a){
      if(!a)return -1;
      const arr=a.array||a.data?.array;if(!arr)throw Error('unreadable geometry');
      if(!ids.has(arr)){ids.set(arr,attrs.length);attrs.push(arr);}
      return ids.get(arr);
    }
    scene.updateMatrixWorld(true);
    scene.traverse(o=>{
     if(o.userData.renderBatch||!o.geometry)return;
     const g=o.geometry;
     if(o.isMesh){n++;count+=o.count||1;tris+=(g.index?.count||g.attributes.position.count)/3*(o.count||1);}
     geo.add(g);
     for(const lod of (o.userData.deskDetail||[]))geo.add(lod);
     for(const m of [].concat(o.material||[]))if(!mat.has(m)){
       mat.add(m);
       for(const t of Object.values(m))if(t&&t.isTexture)textures.add(t);
     }
     meshes.push([o.name,o.type,o.count||1,o.matrixWorld.toArray(),arrays(o.instanceMatrix),arrays(o.instanceColor)]);
    });
    for(const g of geo){
      const data=Object.entries(g.attributes).map(([k,a])=>[k,a.itemSize,a.normalized,arrays(a)]);
      orig.push([g.type,arrays(g.index),data]);
    }
    // 每次只摘要少量数组，复用后按原网格的索引次序比较内容。
    const attHash=[];
    for(let j=0;j<attrs.length;j+=48)attHash.push(...await Promise.all(attrs.slice(j,j+48).map(a=>sha(a))));
    const hashData=a=>sha(new TextEncoder().encode(JSON.stringify(a)));
    const geometry=await hashData(orig.map(([type,index,items])=>[type,attHash[index],items.map(([k,n,b,i])=>[k,n,b,attHash[i]])]));
    const transforms=await hashData(meshes.map(([name,type,num,world,m,c])=>[name,type,num,world,attHash[m],attHash[c]]));
    const maps=[];
    for(const t of textures){
      const image=t.image;
      if(!image||!(image.width&&image.height))continue;
      const {width:w,height:h}=image;
      pixels+=w*h;
      const sums=[];
      if(image instanceof HTMLCanvasElement||image instanceof HTMLImageElement){
       const c=image instanceof HTMLCanvasElement?image:document.createElement('canvas');
       if(c!==image){c.width=w;c.height=h;}
       const ctx=c.getContext('2d',{willReadFrequently:true});
       if(c!==image)ctx.drawImage(image,0,0);
       for(let y=0;y<h;y+=192)sums.push(await sha(ctx.getImageData(0,y,w,Math.min(192,h-y)).data));
       if(c!==image)c.width=1;
      }else if(image.data?.buffer)sums.push(await sha(image.data));
      maps.push({type:image.constructor.name,w,h,sha256:sums.length?await hashData(sums):null});
    }
    return {geometry,transforms,verticesBytes:[...new Set(attrs.map(a=>a.buffer))].reduce((s,b)=>s+b.byteLength,0),
      pieces:count,tris,meshes:n,geometries:geo.size,shaders:renderer.info.programs.length,materials:mat.size,
      maps,pixels,read:maps.filter(m=>m.sha256).length,allMaps:await hashData(maps)};
 });
}
async function frame(p,pose){
 const {data,...stats}=await p.evaluate(pose=>{
   if(pose==='home')campusHome();
   else{
     const [a,b]=firstPerson.starts[pose],e=[a.x,a.y+1.62,a.z],d=Math.hypot(a.x-b.x,a.z-b.z);
     const tilt=pose==='junior-upper'?-.43:pose==='junior-return'?.11:-.12;
     campusPose(e,[b.x,e[1]+Math.tan(tilt)*d,b.z],68);
   }
   sceneOptimization.update();
   if(campusWaterReflection){campusWaterReflection.tick(.9);campusWaterReflection.update(camera,true);}
   if(campusDisplay)campusDisplay.draw();else renderer.render(scene,camera);
   return {pose,matrix:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),
     data:renderer.domElement.toDataURL('image/png'),gl:renderer.getContext().getError(),
     calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
     skipped:campusDisplay?.stats.outside||0};
 },pose);
 assert.equal(stats.gl,0);const img=Buffer.from(data.split(',')[1],'base64');
 stats.sha256=digest(img);
 return {img,stats};
}
async function ready(p,m){
 await waitReady(p,urlOf(m));
 await p.waitForFunction(()=>!window.campusStartupStage||typeof campusFilmTextures==='undefined'||campusFilmTextures.every(t=>t.userData.decoded));
 await p.evaluate(async()=>document.fonts.ready);await deltas(p,2);await guard(p);
 const status=await p.evaluate(()=>({rev:document.getElementById('campusSource').dataset.sceneRev,mode:window.campusLoadingInfo?.mode||'single',
  dpr:devicePixelRatio,quality:__campusPerfTier,gpu:__campusGpu.raw,ready:_observed.ready,
  surface:[renderer.domElement.width,renderer.domElement.height],shade:renderer.shadowMap.enabled,sky:campusWaterReflection?.resolution,
  recipes:{...proceduralMaps},tier:campusRenderCache,draws:renderer.info.render.calls,stages:_observed.steps}));
 assert.equal(status.rev,rev);assert.equal(status.quality,'balanced');
 assert.equal(status.mode,m==='whole'?'single':m==='phone'?'embedded':'parts');return status;
}
async function quality(browser){
 const proof={app,version:browser.version(),runs:[],errors:[],warnings:[],complete:false};
 const folder=path.join(dest,'fidelity'),write=()=>save(path.join(folder,'check.json'),proof);
 for(const m of modes){
   const p=await browser.newPage(mob(844,390,2));p.setDefaultTimeout(180000);bind(p,proof);
   try{
     const run={mode:m,boot:await ready(p,m),frames:[]};proof.runs.push(run);
     const dir=path.join(folder,m);fs.mkdirSync(dir,{recursive:true});
     run.stats=await assets(p);save(path.join(dir,'maps.json'),run.stats.maps);delete run.stats.maps;
     run.replay=await p.evaluate(()=>({...proceduralMaps}));
     for(const pose of ['home','junior-upper','junior-return','wind-route','court-corner','lake','dining-north','gallery','class-junior']){
       const {img,stats}=await frame(p,pose);fs.writeFileSync(path.join(dir,pose+'.png'),img);run.frames.push(stats);
     }
     await deltas(p,2);run.final=await p.evaluate(()=>({...proceduralMaps}));
     write();console.log('quality',m,run.stats.tris,run.stats.read,run.stats.geometry.slice(0,10),run.stats.allMaps.slice(0,10),run.final);
   }finally{await p.close()}
 }
 const [ref,...others]=proof.runs;
 proof.compare=others.map(b=>{
   const values={};
   for(const k of ['geometry','transforms','allMaps','pieces','tris','meshes','geometries','pixels','read','materials'])values[k]=b.stats[k]===ref.stats[k];
   const match=b.frames.map((f,i)=>({pose:f.pose,sameCamera:JSON.stringify(f.matrix)===JSON.stringify(ref.frames[i].matrix),samePixels:f.sha256===ref.frames[i].sha256}));
   return {mode:b.mode,values,match};
 });
 proof.complete=proof.errors.length===0&&proof.compare.every(q=>Object.values(q.values).every(Boolean)&&q.match.every(a=>a.sameCamera&&a.samePixels));
 write();assert(proof.complete,'render or source mismatch');
}
async function measure(browser,n){
 const report={app,version:browser.version(),viewport:[390,844,3],rounds:n,errors:[],warnings:[],runs:[],complete:false};
 const write=()=>save(path.join(dest,'performance.json'),report);
 for(let i=0;i<n;i++){
  for(let k=0;k<modes.length;k++){
   const key=modes[(k+i)%modes.length];
   const p=await browser.newPage(mob());bind(p,report);p.setDefaultTimeout(160000);
   try{
    const cd=await p.context().newCDPSession(p);
    const boot=await ready(p,key),b={key,round:i+1,boot};report.runs.push(b);
    b.jsReady=await heap(cd);
    await p.selectOption('#walkStart','wind-route');await guard(p);
    await p.tap('#walkButton');
    await p.waitForFunction(()=>firstPerson.active&&document.body.classList.contains('touch-walk'));
    await deltas(p,2);
    b.entry=await p.evaluate(()=>({ack:_observed.requests.at(-1),delay:performance.now()-_observed.requests.at(-1),lock:_lockRequests,
      physics:firstPerson.getWorld().stats,geometry:window.campusPerformance.display||null,calls:renderer.info.render.calls,tris:renderer.info.render.triangles,
      xy:firstPerson.getBody().position.toArray(),gl:renderer.getContext().getError()}));
    b.jsWalk=await heap(cd);
    const c=await p.locator('#walkPad').boundingBox();const pt={x:c.x+c.width/2,y:c.y+8,id:1,radiusX:3,radiusY:3};
    await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});
    b.dt=await deltas(p,22);
    await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    b.stop=await p.evaluate(()=>({pos:firstPerson.getBody().position.toArray(),floor:firstPerson.getBody().grounded,lock:_lockRequests,gl:renderer.getContext().getError(),recipe:{...proceduralMaps}}));
    b.metres=Math.hypot(...b.stop.pos.map((v,j)=>v-b.entry.xy[j]));
    assert(!b.entry.gl&&!b.stop.gl&&!b.stop.lock&&b.stop.floor&&b.metres>.15);
    console.log('profile',i+1,key,boot.ready.toFixed(0),b.entry.delay.toFixed(0),Math.round(b.jsWalk.usedSize/1048576),b.entry.calls);
    write();
   }finally{await p.close()}
  }
 }
 const median=x=>{x.sort((a,b)=>a-b);return x.length%2?x[(x.length-1)/2]:(x[x.length/2]+x[x.length/2-1])/2};
 report.medians={};
 for(const k of modes){
   const runs=report.runs.filter(r=>r.key===k);
   const stats=Object.fromEntries(Object.entries({ready:q=>q.boot.ready,enter:q=>q.entry.delay,heap:q=>q.jsWalk.usedSize/1048576,backing:q=>q.jsWalk.backingStorageSize/1048576,heapStart:q=>q.jsReady.usedSize/1048576,calls:q=>q.entry.calls,tris:q=>q.entry.tris,collision:q=>q.entry.physics.triangles,dt:q=>median(q.dt.slice())}).map(([key,fn])=>[key,+median(runs.map(fn)).toFixed(2)]));
   report.medians[k]=stats;
 }
 report.complete=!report.errors.length&&app===hash(path.join(root,'dist/campus.js'));write();
 assert(report.complete);console.log(report.medians);
}
(async()=>{
 const browser=await launch();
 try{
  if(process.argv[3]==='fidelity')await quality(browser);
  else await measure(browser,Number(process.argv[3]||3));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
