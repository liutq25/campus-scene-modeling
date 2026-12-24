/* 用浏览器里的 W/S 或触摸摇杆走完整条连接。只读身体坐标，不传送，不接管帧时钟。
 * 项目依赖先安装虚拟指针锁，每次点击前再从文档内验证。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'campus-review/bridge138/live');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex'),hash=f=>digest(fs.readFileSync(path.join(root,f)));
const file='校园运动场场景还原.html',phone='手机漫游.html',app=hash('dist/campus.js'),rev=app.slice(0,16);
const record={app,entry:hash(file),portable:hash(phone),modes:[],errors:[],warnings:[]};
fs.mkdirSync(out,{recursive:true});
function write(){fs.writeFileSync(path.join(out,'walk.json'),JSON.stringify(record,null,1)+'\n')}
const round=a=>a.map(v=>+v.toFixed(5));
async function test(browser,mode){
 const touch=mode==='touch'||mode==='compact',single=mode==='single',name=touch?phone:file;
 const opts=touch?{isMobile:true,hasTouch:true,viewport:mode==='compact'?{width:320,height:568}:{width:844,height:390},deviceScaleFactor:2}:
   {viewport:{width:1120,height:664}};
 const page=await browser.newPage(opts);page.setDefaultTimeout(160000);
 const res={mode,paths:[],assets:[],shots:[]};record.modes.push(res);
 const session=await page.context().newCDPSession(page);
 const save=async tag=>{
   const rel=mode+'-'+tag+'.jpg';await page.screenshot({path:path.join(out,rel),scale:'css',type:'jpeg',quality:91});
   res.shots.push(rel);
 };
 const responses=[];
 page.on('response',r=>{if(new URL(r.url()).pathname.endsWith('.js'))responses.push(r)});
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))record.errors.push('unexpected network request')});
 page.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORTED'))record.errors.push('missing '+r.url().split('/').at(-1))});
 page.on('console',r=>{if(r.type()==='error')record.errors.push(r.text().slice(0,160));if(r.type()==='warning')record.warnings.push(r.text().slice(0,148))});
 page.on('pageerror',e=>record.errors.push(e.message));
 try{
   await page.addInitScript(()=>{
     let s=341219;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
   });
   await page.goto(pathToFileURL(path.join(root,name)).href+(single?'?bundle=single':''),{waitUntil:'domcontentloaded'});
   await guard(page);
   await page.waitForFunction(()=>document.getElementById('campusLoading').hidden||document.getElementById('campusLoading').hasAttribute('data-error'));
   await guard(page);
   res.ready=await page.evaluate(()=>({
     url:location.protocol,mode:window.campusLoadingInfo?.mode||'single',app:document.getElementById('campusSource').dataset.sceneRev,
     visible:document.getElementById('campusLoading').hidden,parts:window.campusLoadingInfo?.loaded,tools:window.campusLoadingInfo?.tools,
     touch:document.body.classList.contains('phone'),size:[innerWidth,innerHeight],starts:Object.keys(firstPerson.starts).length,
     readyMs:performance.now(),gpu:window.__campusGpu.raw,quality:__campusPerfTier
   }));
   assert(res.ready.visible&&res.ready.app===rev&&res.ready.touch===touch);
   for(const response of responses){
     const key=decodeURIComponent(new URL(response.url()).pathname).split('/').slice(-1)[0];
     const f=key.startsWith('three')?'vendor/'+key:key==='campus.js'?'dist/'+key:'dist/parts/'+key;
     const sha=digest(await response.body());assert.equal(sha,hash(f));res.assets.push(f);
   }
   if(touch){assert.equal(res.ready.mode,'embedded');assert.equal(res.assets.length,0)}
   else if(single){assert.equal(res.ready.mode,'single');assert(res.assets.includes('dist/campus.js'))}
   else{
     const parts=JSON.parse(fs.readFileSync(path.join(root,'dist/parts/manifest.json'))).files.filter(k=>!k.defer);
     assert.equal(res.ready.mode,'parts');assert.deepEqual(res.ready.parts,parts.map(k=>k.id));assert.deepEqual(res.ready.tools,[]);
     assert.deepEqual(res.assets.filter(f=>f.startsWith('dist/')),parts.map(k=>k.file));
   }
   const point=()=>page.evaluate(()=>firstPerson.getBody().position.clone().applyMatrix4(juniorSite.matrix.clone().invert()).toArray());
   const tap=async()=>{await guard(page);if(touch)await page.tap('#walkButton');else await page.click('#walkButton')};
   const move=async(direction,from,z,tag)=>{
     const sign=Math.sign(z-from);
     const r=touch?await page.locator('#walkPad').boundingBox():null;
     const press=async down=>{
       if(touch)await session.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{
         x:r.x+r.width/2,y:r.y+r.height*(direction==='w'?.105:.895),id:1,radiusX:3,radiusY:3}]:[]});
       else if(down)await page.keyboard.down(direction);
       else await page.keyboard.up(direction);
     };
     await page.evaluate(()=>{
       const inv=juniorSite.matrix.clone().invert();
       window.journal={frames:[],ended:false};
       function sample(){
          const b=firstPerson.getBody(),p=b.position.clone().applyMatrix4(inv);
          journal.frames.push([p.x,p.y,p.z,+b.grounded,performance.now()]);
          if(!journal.ended)requestAnimationFrame(sample);
       }
       sample();
     });
     await press(true);
     try{
       await page.waitForFunction(({sign,z})=>{
         const a=journal.frames,last=a.at(-1);
         return (last[2]-z)*sign>=0||(last[4]-a[0][4]>18000&&a.length>70);
       },{sign,z},{timeout:58000});
     }finally{await press(false)}
     const data=await page.evaluate(async()=>{
       const tick=()=>new Promise(r=>requestAnimationFrame(r));await tick();await tick();
       const a=firstPerson.getBody().position.clone();for(let n=0;n<4;n++)await tick();
       journal.ended=true;
       return {trace:journal.frames,still:a.distanceTo(firstPerson.getBody().position),grounded:firstPerson.getBody().grounded};
     });
     const first=data.trace[0],last=data.trace.at(-1),row={tag,direction,from:round(first.slice(0,3)),to:round(last.slice(0,3)),frames:data.trace.length,stationary:data.still,up:0,down:0,maxY:0,air:0,drift:0,metres:0};
     for(const [i,q] of data.trace.entries()){
       const old=data.trace[i-1]||q,dy=q[1]-old[1];
       row.up+=+(dy>.11);row.down+=+(dy<-.11);
       row.maxY=Math.max(row.maxY,Math.abs(dy));row.air+=+!q[3];row.drift=Math.max(row.drift,Math.abs(q[0]-first[0]));
       row.metres+=Math.hypot(q[0]-old[0],q[2]-old[2])*.84;
     }
     if(!data.grounded||row.stationary>.001||row.air||row.drift>.055||row.maxY>.18||Math.abs(row.to[2]-z)>1.09)throw Error('通行异常 '+JSON.stringify(row));
     return row;
   };
   for(const key of single?['junior-upper']:['junior-upper','junior-return','junior-lower']){
     const back=key==='junior-return',short=key==='junior-lower';
     await page.selectOption('#walkStart',key);await tap();
     await page.waitForFunction(m=>firstPerson.active&&(m?document.body.classList.contains('touch-walk'):document.pointerLockElement===renderer.domElement),touch);
     const p=await point();const entry={key,start:round(p),legs:[]};res.paths.push(entry);
     await save(key+'-start');
     entry.legs.push(await move('w',p[2],-113.2,'mid'));
     await save(key+'-mid');
     entry.legs.push(await move('w',entry.legs[0].to[2],back?-119.05:-105.55,'other'));
     await save(key+'-other');
     const other=await point();
     entry.legs.push(await move('s',other[2],back?-105.55:-119.05,'back'));
     entry.end=round(await point());entry.maxShift=Math.abs(entry.end[2]-p[2])*.84;
     entry.up=entry.legs.reduce((n,v)=>n+v.up,0);entry.down=entry.legs.reduce((n,v)=>n+v.down,0);
     entry.length=entry.legs.reduce((n,v)=>n+v.metres,0);
     assert.equal(entry.up,short?6:17);assert.equal(entry.down,entry.up);
     assert(Math.abs(other[1]-(back?6.2:3.4))<.025&&Math.abs(entry.end[1]-p[1])<.025&&entry.maxShift<.75);
     await save(key+'-back');
     res.virtual=await page.evaluate(()=>window.__virtualPointerLockInstalled===true);
     res.physics=await page.evaluate(()=>({...firstPerson.getWorld().stats,gl:renderer.getContext().getError(),lock:!!document.pointerLockElement}));
     assert(res.virtual&&!res.physics.gl&&res.physics.lock!==touch);
     if(touch)await tap();else await page.keyboard.press('Escape');
     await page.waitForFunction(()=>!firstPerson.active);await guard(page);
     console.log(mode,key,'up/down',entry.up,entry.down,entry.length.toFixed(2),'m');write();
   }
 }catch(e){await save('error').catch(()=>{});throw e}finally{await page.close()}
}
(async()=>{
 assert.equal(digest(fs.readFileSync(path.join(__dirname,'review-dependencies.cjs'))),'b12ec15325fbd11bcde1dd6c1084d270438d65cd85840e72727cd59ca67b7c1b');
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  record.version=browser.version();
  for(const mode of (process.argv.length>4?process.argv.slice(4):['desktop','touch']))await test(browser,mode);
  assert.deepEqual(record.errors,[]);assert.equal(app,hash('dist/campus.js'));record.complete=true;
 }finally{write();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
