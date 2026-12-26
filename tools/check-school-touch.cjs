/* 手机单文件里的实际触点走查。CDP 只发送点按、滑动、摇杆和松手事件。
 * 在输入事件间以至多 10ms 的步长调用原控制器，不改人物坐标、相机、速度、碰撞或地面。
 * node tools/check-school-touch.cjs 场景目录 新报告目录 [路线名 ...]
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'.scene-review/touch-school');
const phone='手机漫游.html',hash=f=>createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
const list=require('./routes-school/marked-levels.json');
const ids=process.argv.length>4?process.argv.slice(4):['lake-five','north2','north5','dining-through','entrance','eastside','deck5'];
const result={app:hash('dist/campus.js'),portable:hash(phone),maxTickMs:10,systemPointerLock:false,routes:[],errors:[],complete:false};
const save=()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result,null,1)+'\n');
const portrait={width:390,height:844},landscape={width:844,height:390};
function setClock(){
 const advance=firstPerson.tick;
 firstPerson.tick=t=>{if(!firstPerson.active)advance(t)};
 window.walkClock={t:0,advance,read(){
   const b=firstPerson.getBody();
   if(!window.__virtualPointerLockInstalled||!firstPerson.active||b!==this.body||!b.grounded||document.pointerLockElement||
       Math.abs(camera.position.y-b.position.y-1.62)>.0001)throw Error('身体、接地或视角异常');
   return {feet:b.position.toArray(),yaw:camera.rotation.y};
 }};
}
function start(r){
 const c=walkClock;
 c.body=firstPerson.getBody();c.advance(c.t);
 const p=c.read().feet,points=r.points.map(([q,id])=>({to:q?(r.local?seniorWorldPoint(...q).toArray():q):p,id}));
 if(r.back)points.push(...points.slice(0,-1).reverse().map(({to})=>({to})));
 return {p,points};
}
function walk({to,canSteer}){
 const c=walkClock,p=c.body.position,world=firstPerson.getWorld(),origin=p.clone();
 const gap=()=>Math.hypot(to[0]-p.x,to[2]-p.z),max=Math.ceil(gap()/.04);
 const len0=gap();
 let ticks=0,metres=0,up=0,down=0,peak=0,drift=0,side=0;
 for(;ticks<max&&gap()>.0005;ticks++){
   const old=p.clone(),d=Math.min(.04,gap(),len0-.04*ticks);
   // 整数步长相除可能让 ceil 多取一次。余量小于浮点时钟分辨率时，不生成零时长的一帧。
   // 仍检查实际剩余距离与终点高度，如有侧偏由下一次真实摇杆输入调整。
   if(d<1e-9)break;
   c.advance(c.t+=d*250);c.read();
   const len=Math.hypot(p.x-old.x,p.z-old.z),dy=p.y-old.y;
   const contact=s=>Math.abs(world.support(p.x+(p.x-old.x)*s/len,p.z+(p.z-old.z)*s/len,p.y+.012,p.y-.012)-p.y)<.006;
   if(!len||Math.abs(dy)>.22||Math.abs(d-len)>.015||![0,-world.radius-.005,world.radius+.025].some(contact))
     throw Error('触控落脚异常 '+JSON.stringify({old,p,d,len,dy,to,ticks}));
   metres+=len;peak=Math.max(peak,Math.abs(dy));drift=Math.max(drift,Math.abs(d-len));
   if(dy>.11)up++;if(dy<-.11)down++;
   // 擦到侧柱时，按真实行走中途松手后重新推杆。记录偏离，保持原落脚和最终误差限制。
   side=Math.max(side,Math.abs((p.x-origin.x)*(to[2]-origin.z)-(p.z-origin.z)*(to[0]-origin.x))/len0);
   if(canSteer&&side>.019&&gap()>.23)
     return {ticks:ticks+1,metres,up,down,peak,drift,offset:side,remaining:gap(),steer:true,...c.read()};
 }
 if(gap()>.05||Math.abs(p.y-to[1])>.048)throw Error('目的地偏离 '+JSON.stringify({p,to,origin,len0,drift,metres,ticks,gap:gap(),yaw:camera.rotation.y}));
 return {ticks,metres,up,down,peak,drift,offset:gap(),side,...c.read()};
}
function rest(){
 const c=walkClock,b=c.body.position.clone();
 for(let j=0;j<4;j++)c.advance(c.t+=10);
 if(c.body.position.distanceTo(b)>.0001)throw Error('松手后移动');
 return c.read();
}
async function test(p,cdp,r){
 const tap=async()=>{await guard(p);await p.tap('#walkButton')};
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,radiusX:1,radiusY:1}]});
 const drag=async(x,y,dx)=>{
   await touch('touchStart',x,y);
   try{await touch('touchMove',x+dx/2,y);await touch('touchMove',x+dx,y)}
   finally{await touch('touchEnd')}
 };
 const size=async s=>{
   await p.setViewportSize(s);
   await p.waitForFunction(({width,height})=>Math.abs(camera.aspect-width/height)<.0001,s);
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
 };
 await size(portrait);
 await p.selectOption('#walkStart',r.start);await tap();
 await p.waitForFunction(()=>firstPerson.active&&document.body.classList.contains('touch-walk'));
 const {p:origin,points}=await p.evaluate(start,r);
 const legs=[],report={id:r.id,start:r.start,origin,turns:0,rotations:0,legs};
 result.routes.push(report);
 for(let i=0;i<points.length;i++){
   const {to,id}=points[i];
   const before=await p.evaluate(rest);
   if(i===Math.ceil(points.length/4)||i===Math.floor(points.length*.75)){
     await size(report.rotations?portrait:landscape);report.rotations++;
     assert.deepEqual(await p.evaluate(rest),before);
   }
   // 长直段发生侧滑时，允许松开后再推一次摇杆微调，并单独记下实走偏差。
   for(let pass=0;pass<5;pass++){
     const pos=(await p.evaluate(rest)).feet;
     const dx=to[0]-pos[0],dz=to[2]-pos[2],gap=Math.hypot(dx,dz);
     if(gap>.0005){
       const diff=before.yaw-Math.atan2(-dx,-dz),slide=Math.atan2(Math.sin(diff),Math.cos(diff))/.0058;
       const {width,height}=p.viewportSize(),n=Math.ceil(Math.abs(slide)/(width*.71));
       if(!pass&&Math.abs(slide)>36){
         for(let k=0;k<n;k++)await drag((width-slide/n)/2,height*.42,slide/n);
         const delta=(await p.evaluate(rest)).yaw-before.yaw+slide*.0058;
         assert(Math.abs(Math.sin(delta/2))<.01,'滑动转向不符 '+delta);
         report.turns++;
       }
       const yaw=(await p.evaluate(rest)).yaw;
       const right=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/gap;
       const back=(dx*Math.sin(yaw)+dz*Math.cos(yaw))/gap;
       const q=await p.locator('#walkPad').boundingBox();
       await touch('touchStart',q.x+q.width*(.5+.38*right),q.y+q.height/2+q.width*.38*back);
     }
     try{legs.push({id,to,pass,...await p.evaluate(walk,{to,canSteer:pass<3})})}
     finally{if(gap>.0005)await touch('touchEnd')}
     await p.evaluate(rest);
     if(!legs.at(-1).steer&&legs.at(-1).offset<.002)break;
   }
   assert(!legs.at(-1).steer&&legs.at(-1).offset<.012,'停步位置偏离');
   if(id&&['half2','landing2','upper5','interior','hinge','west','level2','street'].includes(id)){
     await p.screenshot({path:path.join(out,r.id+'-'+id+'.jpg'),type:'jpeg',quality:91,scale:'css'});
   }
 }
 const sum=k=>legs.reduce((a,b)=>a+b[k],0),max=k=>Math.max(...legs.map(v=>v[k]));
 Object.assign(report,{ticks:sum('ticks'),metres:sum('metres'),up:sum('up'),down:sum('down'),maxStep:max('peak'),maxOffset:max('offset'),corrections:legs.filter(q=>q.pass>0).length,steering:legs.filter(q=>q.steer).length,
   closure:Math.hypot(...legs.at(-1).feet.map((v,j)=>v-origin[j]))});
 assert(r.back&&report.closure<.018&&report.turns>0&&report.rotations===2);
 assert.equal(report.up,r.count);assert.equal(report.down,r.count);
 assert.equal(await p.evaluate(()=>renderer.getContext().getError()),0);
 await tap();await p.waitForFunction(()=>!firstPerson.active);
 console.log(r.id,report.metres.toFixed(3),report.up,report.down,report.turns,report.rotations);
 save();
}
(async()=>{
 assert(!fs.existsSync(out)||!fs.readdirSync(out).length,'使用空目录保存报告');
 fs.mkdirSync(out,{recursive:true});
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
   result.browser=browser.version();
   const p=await browser.newPage({viewport:portrait,deviceScaleFactor:2,isMobile:true,hasTouch:true});
   p.on('pageerror',e=>result.errors.push(e.message));
   p.on('console',e=>{if(e.type()==='error')result.errors.push(e.text().slice(0,200))});
   p.on('request',e=>{if(!/^(file|blob|data):/.test(e.url()))result.errors.push('外部请求')});
   p.setDefaultTimeout(90000);
   await p.goto(pathToFileURL(path.join(root,phone)).href);
   await guard(p);await p.waitForFunction(()=>document.getElementById('campusLoading').hidden);
   assert.equal(await p.getAttribute('#campusSource','data-scene-rev'),result.app.slice(0,16));
   const cdp=await p.context().newCDPSession(p);
   await p.evaluate(setClock);
   for(const id of ids){
     const r=list.find(t=>t.id===id);assert(r&&r.back&&r.points&&/^[a-z0-9-]+$/.test(id),id);
     await test(p,cdp,r);
   }
   await guard(p);assert.deepEqual(result.errors,[]);
   assert.equal(hash(phone),result.portable);
   result.complete=true;
 }finally{await browser.close();save()}
})().catch(e=>{console.error(e);process.exitCode=1});
