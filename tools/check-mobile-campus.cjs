'use strict';
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),dest=path.resolve(process.argv[2]||path.join(root,'campus-review/mobile-campus'));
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
async function geometry(page) {
 return page.evaluate(()=>{
 const s=renderer.info,g=new Set(),tex=new Set(),m=new Set(),types={},tx=[],ab=new Set();
 let n=0,pieces=0,tris=0,bytes=0,pixels=0,count=0;
 scene.traverse(o=>{
   if(o.userData?.renderBatch||!o.geometry)return;
   const a=o.geometry;
   count++;g.add(a);
   if(o.isMesh){n++;pieces+=o.count||1;tris+=(a.index?.count||a.attributes.position.count)/3*(o.count||1)}
   for(const item of [].concat(o.material||[]))if(!m.has(item)){
     m.add(item);
     for(const v of Object.values(item))if(v&&v.isTexture&&!tex.has(v)){
       tex.add(v);
       const info=v.image;
       if(info&&info.width&&info.height){tx.push([v.name||'',info.width,info.height]);pixels+=info.width*info.height;}
     }
   }
 });
 for(const geo of g){
   for(const att of [geo.index,...Object.values(geo.attributes)])if(att?.array&&!ab.has(att.array.buffer)){ab.add(att.array.buffer);bytes+=att.array.buffer.byteLength;}
   types[geo.type]=(types[geo.type]||0)+1;
 }
 return {objects:count,meshes:n,pieces,tris,geometries:g.size,types,materials:m.size,bytes,pixels,textures:tex.size,images:tx.sort(),gpu:{...s.memory,...s.render,programs:s.programs?.length||0},batch:{...campusPerformance},drawing:[el.width,el.height],tier:window.__campusPerfTier,gpuName:window.__campusGpu?.raw,limit:renderer.capabilities.maxTextureSize,
 nav:[innerWidth,innerHeight,devicePixelRatio],maxPoints:Object.keys(firstPerson.starts).length,errors:renderer.getContext().getError()};
 })
}

const {portableName}=require('./build-portable.cjs'),mobile=require('./phone-share.cjs');
const zlib=require('node:zlib'),out=dest;
const origin=pathToFileURL(path.join(root,file)).href;
const norm=(point,after)=>Math.hypot(...point.map((n,j)=>n-after[j]));
const settle=async page=>{await deltas(page,3);await guard(page)};
const frame=p=>p.evaluate(()=>({size:[innerWidth,innerHeight],aspect:camera.aspect,fov:camera.fov,
  pos:camera.position.toArray(),quaternion:camera.quaternion.toArray(),yaw:camera.rotation.y,pitch:camera.rotation.x,
  active:firstPerson.active,virtual:window.__virtualPointerLockInstalled,lock:window._lockRequests,
  radius:view.radius,gpu:renderer.info.render.frame,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
  p:firstPerson.active?firstPerson.getBody().position.toArray():null,
  grounded:firstPerson.active?firstPerson.getBody().grounded:null}));
function httpTests(){
 const payload=mobile.content(),key='ExampleTestPath',serve=mobile.handler(payload,key);
 const attempt=(url,method='GET',accept='gzip, deflate, br')=>{
   const result={};
   serve({method,url,headers:{'accept-encoding':accept}},{
      writeHead(status,headers){result.status=status;result.headers=headers},
      end(body){result.body=body}
   });return result;
 };
 const answer=attempt('/'+key);
 assert.equal(answer.status,200);assert.equal(answer.headers['Content-Encoding'],'gzip');
 assert(zlib.gunzipSync(answer.body).equals(payload.bytes));
 assert.equal(attempt('/'+key,'HEAD').body,undefined);
 assert(attempt('/'+key,'GET','gzip;q=0').body.equals(payload.bytes));
 assert.equal(attempt('/'+key,'POST').status,404);
 for(const k of ['/','/vedio/1.mp4','/.git/config','/campus-review/model/campus.glb','/dist/campus.js','/'+key+'/files','/__campus_health'])assert.equal(attempt(k).status,404);
 assert.deepEqual(mobile.addresses({loopback:[{address:'127.0.0.1',family:4}],wifi:[{address:'192.168.50.5',family:4}]}),[{label:'wifi',host:'192.168.50.5'}]);
 return {bytes:payload.bytes.length,gzip:answer.body.length,entry:payload.rev,headers:answer.headers,resourceRoutes:1};
}
const report={app:hash(path.join(root,'dist/campus.js')),portable:hash(path.join(root,portableName)),http:httpTests(),cases:{},errors:[],warnings:[]};
const write=()=>save(path.join(out,'interaction.json'),report);
function watch(page,name){
 page.setDefaultTimeout(65000);
 page.on('pageerror',e=>{report.errors.push(name+' '+e.message);console.error(name,e.message)});
 page.on('console',m=>{if(m.type()==='error')report.errors.push(name+' '+m.text().slice(0,159));else if(m.type()==='warning'&&report.warnings.length<10)report.warnings.push(m.text().slice(0,187))});
 page.on('requestfailed',req=>{if(!req.failure().errorText.includes('ABORTED'))report.errors.push(name+' '+req.url().slice(0,129))});
 page.on('request',req=>{if(/^https?:/i.test(req.url())&&!req.url().startsWith('http://campus.invalid/'))report.errors.push(name+' unexpected http')});
}
async function layout(p,name,session,walk=false){
 await settle(p);
 const r=await p.evaluate(walk=>{
   const {innerWidth:w,innerHeight:h}=window;
   const checks=walk?['walkButton','levelLook','walkFast','walkPad']:['touchHelp','viewHome','viewGate','viewD','viewEastInner','viewEntryPhoto','moreViews','walkStart','walkButton'];
   const results={};
   for(const id of checks){
     const el=document.getElementById(id),b=el.getBoundingClientRect();
     const at=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
     results[id]=[b.left,b.top,b.width,b.height,at===el||el.contains(at)];
   }
   const c=renderer.domElement.getBoundingClientRect();
   return {w,h,results,canvas:[c.width,c.height],aspect:camera.aspect,scroll:document.documentElement.scrollWidth,
     fov:camera.fov,visible:document.getElementById('campusLoading').hidden};
 },walk);
 for(const [id,[x,y,w,h,top]]of Object.entries(r.results))assert(x>=-.2&&y>=-.2&&x+w<=r.w+.2&&y+h<=r.h+.2&&w>=38&&h>=40&&top,name+' '+id+' '+JSON.stringify(r.results[id]));
 assert(r.visible&&r.scroll<=r.w+1&&Math.abs(r.aspect-r.w/r.h)<.0001&&Math.abs(r.canvas[0]-r.w)<1&&Math.abs(r.canvas[1]-r.h)<1,name+' canvas '+JSON.stringify(r.canvas));
 session.layouts[name]=r;await shot(p,out,name);
}
async function mobileCase(browser,kind,mode){
 const initial=kind==='compact'?mob(320,568,2):mob();
 if(kind==='compact')initial.userAgent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
 const p=await browser.newPage(initial),s=report.cases[kind]={layouts:{},engine:'Chromium',origin:mode};
 watch(p,kind);
 try{
  let url=mode==='root'?origin:pathToFileURL(path.join(root,portableName)).href;
  if(mode==='response'){
    // 注入实际请求处理器输出的页面和 CSP，不启动监听或向局域网发布。
    url='http://campus.invalid/ExampleTestPath';
    const hdr=report.http.headers;const headers={'Content-Type':hdr['Content-Type'],'Content-Security-Policy':hdr['Content-Security-Policy']};
    await p.route('http://campus.invalid/**',r=>r.request().url()===url?
       r.fulfill({body:mobile.content().bytes,headers}):r.fulfill({status:404,body:''}));
  }
  await waitReady(p,url);await settle(p);
  s.init=await frame(p);
  s.runtime=await p.evaluate(()=>({mobile:campusTouchDevice,ready:_observed.ready,phases:_observed.steps,
    handset:navigator.userAgent,css:devicePixelRatio,quality:__campusPerfTier,version:document.getElementById('campusSource').dataset.sceneRev,
    total:Object.keys(firstPerson.starts).length,urls:performance.getEntriesByType('resource').map(v=>v.name.slice(0,92))}));
  assert(s.runtime.mobile&&s.runtime.version===report.app.slice(0,16));assert(!s.runtime.urls.some(v=>v.includes('.glb')));
  if(mode!=='root')assert(!s.runtime.urls.some(v=>/^(?:file|https?):/.test(v)));
  await layout(p,kind+'-home',s);
  const c=await p.context().newCDPSession(p);
  const touch=(type,...pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id=0])=>({x,y,id,radiusX:1,radiusY:1}))});
  const begin=(...q)=>touch('touchStart',...q),move=(...q)=>touch('touchMove',...q),end=()=>touch('touchEnd');
  const pinch=async(x,y)=>{
    await begin([x-30,y,0],[x+30,y,1]);await move([x-45,y,0],[x+45,y,1]);await move([x-68,y,0],[x+68,y,1]);await end();await settle(p);
  };
  const tap=async id=>{await guard(p);await p.tap('#'+id);await settle(p)};
  const originView=await frame(p);
  await begin([180,286]);await move([241,325]);await end();await settle(p);
  assert(norm((await frame(p)).pos,originView.pos)>2);
  await pinch(162,300);s.pinch=originView.radius/(await frame(p)).radius;assert(s.pinch>1.8);
  const beforePan=await p.evaluate(()=>view.target.toArray());
  await begin([117,298,0],[188,298,1]);await move([136,321,0],[207,321,1]);await end();await settle(p);
  s.pan=norm(beforePan,await p.evaluate(()=>view.target.toArray()));assert(s.pan>.25);
  await tap('viewHome');await tap('touchHelp');assert(await p.locator('#touchGuide').isVisible());
  await shot(p,out,kind+'-help');await tap('guideClose');assert(!await p.locator('#touchGuide').isVisible());
  await tap('moreViews');await shot(p,out,kind+'-menu');
  assert(await p.locator('#comparePlan').isVisible());
  await tap('comparePlan');await p.waitForFunction(()=>document.getElementById('planReview').open);
  const rect=await p.locator('#planCanvas').boundingBox(),x=rect.x+rect.width*.5,y=rect.y+rect.height*.57;
  const scale=()=>p.locator('#scaleBar').evaluate(o=>parseFloat(o.style.width)/parseFloat(o.textContent));
  const ratio=await scale();await pinch(x,y);s.planZoom=await scale()/ratio;assert(s.planZoom>1.65);
  await p.touchscreen.tap(x-49,y);await p.touchscreen.tap(x+49,y);
  s.measure=await p.innerText('#measureValue');assert(Math.abs(parseFloat(s.measure)-98/await scale())<.21);
  await shot(p,out,kind+'-map');await tap('closePlan');assert(!await p.locator('#planReview').isVisible());write();

  for(const key of ['viewGate','viewD','viewEastInner','viewEntryPhoto','viewHome'])await tap(key);
  const portrait=await frame(p);
  await p.setViewportSize({width:initial.viewport.height,height:initial.viewport.width});
  await layout(p,kind+'-wide',s);
  s.landscape=await frame(p);assert(norm(s.landscape.pos,portrait.pos)>10,'横屏全景取景');
  await tap('moreViews');await shot(p,out,kind+'-wide-menu');await tap('moreViews');
  await p.setViewportSize(initial.viewport);await settle(p);assert(norm((await frame(p)).pos,portrait.pos)<.001);
  // 从通道第一跑出发，按住摇杆的同时用另一触点转向。
  await p.selectOption('#walkStart','wind-route');await tap('walkButton');
  await p.waitForFunction(()=>firstPerson.active&&document.body.classList.contains('touch-walk'));await layout(p,kind+'-walk',s,true);
  s.start=await frame(p);assert(s.start.grounded&&s.start.lock===0&&s.start.virtual);
  const pad=async()=>{
   const q=await p.locator('#walkPad').boundingBox();
   return [q.x+q.width/2,q.y+q.height*.15,0];
  };
  let q=await pad();
  await begin(q);
  await p.waitForFunction(old=>firstPerson.getBody().position.x<old-3.8,s.start.p[0],{timeout:22000});
  s.onSlope=await frame(p);assert(s.onSlope.p[1]<-.28&&s.onSlope.grounded);
  const xr=initial.viewport.width-65,yr=Math.round(initial.viewport.height*.54);
  await begin(q,[xr,yr,1]);await move(q,[xr-80,yr+43,1]);await settle(p);
  const looking=await frame(p);s.yawDelta=Math.abs(looking.yaw-s.onSlope.yaw);s.pitchDelta=Math.abs(looking.pitch-s.onSlope.pitch);
  assert(s.yawDelta>.25&&s.pitchDelta>.15&&norm(looking.p,s.onSlope.p)>.01,'双指移动与转向');
  await end();await settle(p);s.stop=await frame(p);await deltas(p,6);s.idle=await frame(p);
  assert(norm(s.stop.p,s.idle.p)<.001&&s.stop.lock===0&&s.stop.grounded,'松手未停');
  await tap('levelLook');assert(Math.abs((await frame(p)).pitch)<.0001);
  await tap('walkFast');assert.equal(await p.getAttribute('#walkFast','aria-pressed'),'true');
  // 系统取消、旋转以及后台中断，不能遗留被按住的摇杆。
  await begin(q);await deltas(p,3);await touch('touchCancel');await settle(p);
  s.cancel=await frame(p);await deltas(p,5);assert(norm((await frame(p)).p,s.cancel.p)<.001);
  await begin(q);await deltas(p,3);
  await p.setViewportSize({width:initial.viewport.height,height:initial.viewport.width});
  await settle(p);s.rotated=await frame(p);
  await deltas(p,6);assert(norm(s.rotated.p,(await frame(p)).p)<.001,'旋转未松手');
  await end();await layout(p,kind+'-wide-walk',s,true);
  assert(s.rotated.active&&s.rotated.grounded&&s.rotated.lock===0);
  q=await pad();await begin(q);await deltas(p,3);
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await settle(p);
  const afterBlur=await frame(p);
  await deltas(p,5);assert(norm(afterBlur.p,(await frame(p)).p)<.001);
  await end();await settle(p);
  await tap('walkFast');assert.equal(await p.getAttribute('#walkFast','aria-pressed'),'false');
  await p.evaluate(()=>{
    window.recentWalkEvents=[];
    for(const k of ['pointerdown','pointerup','touchstart','touchmove','touchend','click','pointercancel','touchcancel','resize'])window.addEventListener(k,e=>{
      recentWalkEvents.push([e.type,e.target.id,e.changedTouches?.length,e.changedTouches?.[0]?.identifier,e.changedTouches?.[0]?.clientX??e.clientX,e.changedTouches?.[0]?.clientY??e.clientY,e.cancelable,firstPerson.active]);
      if(recentWalkEvents.length>20)recentWalkEvents.shift()
    },true);
  });
  const exit=await p.locator('#walkButton').boundingBox();
  await begin([exit.x+25,exit.y+19,0]);await move([exit.x-55,exit.y+93,0]);await end();await settle(p);
  const last=await frame(p);assert(last.active);await tap('walkButton');const after=await frame(p);
  s.after=after;s.events=await p.evaluate(()=>recentWalkEvents);write();
  assert(!after.active&&norm(after.pos,s.landscape.pos)<.001);
  await tap('walkButton');const resume=await frame(p);s.resume=norm(resume.p,last.p);
  assert(resume.active&&s.resume<.001&&resume.lock===0);await tap('walkButton');
  // 单独走一趟下行直梯。前面的旋转试验不会重置相机或留下输入。
  await p.selectOption('#walkStart','court-corner');await tap('walkButton');
  const upper=await frame(p);q=await pad();await begin(q);
  await p.waitForFunction(()=>firstPerson.getBody().position.y< -4.93,null,{timeout:30000});
  await end();await settle(p);const lower=await frame(p);
  s.flight=[upper.p,lower.p];assert(upper.p[1]>-1.53&&lower.p[1]<-4.93&&lower.grounded);
  await shot(p,out,kind+'-foot');await tap('walkButton');
  await p.setViewportSize(initial.viewport);await settle(p);
  const gl=await p.evaluate(()=>({errors:renderer.getContext().getError(),lost:renderer.getContext().isContextLost(),
    samples:firstPerson.getWorld().stats,lock:_lockRequests,active:firstPerson.active}));
  assert(!gl.errors&&!gl.lost&&!gl.lock&&!gl.active);s.gl=gl;write();
  console.log(kind, s.pinch.toFixed(2), s.measure, 'resume',s.resume,'walk',s.flight,'idle',s.idle.gpu-s.stop.gpu);
 }catch(e){await shot(p,out,kind+'-error').catch(()=>{});throw e}finally{await p.close()}
}
async function deskCase(browser){
 const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1}),s=report.cases.desktop={};
 watch(p,'desktop');
 try{
  await waitReady(p,origin);await settle(p);
  assert(!await p.evaluate(()=>campusTouchDevice));
  s.home=await frame(p);
  await shot(p,out,'desktop');
  await p.mouse.move(690,416);await p.mouse.down();await p.mouse.move(768,385,{steps:3});await p.mouse.up();
  s.orbit=norm(s.home.pos,(await frame(p)).pos);assert(s.orbit>1);
  await p.mouse.wheel(0,-180);await settle(p);s.zoom=s.home.radius/(await frame(p)).radius;assert(s.zoom>1.09);
  const pre=await frame(p);await p.selectOption('#walkStart','field');await guard(p);await p.click('#walkButton');
  await p.waitForFunction(()=>firstPerson.active&&document.pointerLockElement===el);await settle(p);
  assert(!await p.locator('#walkPad').isVisible());s.walk=await frame(p);
  await p.keyboard.down('w');await p.waitForFunction(x=>firstPerson.getBody().position.x>x+1,s.walk.p[0],{timeout:10000});await p.keyboard.up('w');
  await p.mouse.move(690,388);await p.mouse.move(752,354);await settle(p);
  const step=await frame(p);s.mouse=Math.abs(step.yaw-s.walk.yaw);
  assert(s.mouse>.03&&norm(step.p,s.walk.p)>1&&step.grounded&&step.lock===1);
  await p.keyboard.down('Shift');await p.keyboard.down('a');await deltas(p,5);await p.keyboard.up('a');await p.keyboard.up('Shift');
  s.fast=await frame(p);assert(norm(s.fast.p,step.p)>.03);
  await shot(p,out,'desktop-walk');await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!firstPerson.active);await settle(p);
  s.exit=await frame(p);assert(!s.exit.active&&norm(pre.pos,s.exit.pos)<.001);
  await guard(p);await p.click('#walkButton');await p.waitForFunction(()=>firstPerson.active);
  s.resume=norm(s.fast.p,(await frame(p)).p);assert(s.resume<.01);await p.keyboard.press('Escape');await guard(p);
  const before=await p.evaluate(()=>renderer.getContext().getError());assert(!before);
  console.log('desktop',s.orbit,s.zoom,s.mouse,s.resume);
 }catch(e){await shot(p,out,'desktop-error').catch(()=>{});throw e}finally{await p.close()}
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await launch();report.version=browser.version();
 try{
  for(const kind of (process.argv.length>3?process.argv.slice(3):['phone','compact','normal','desktop'])){
    if(kind==='desktop')await deskCase(browser);
    else await mobileCase(browser,kind,kind==='compact'?'response':kind==='normal'?'root':'file');
    write();
  }
  assert.deepEqual(report.errors,[]);report.complete=true;
 }finally{write();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
