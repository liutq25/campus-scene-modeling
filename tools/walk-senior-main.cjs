/* 同一个第一人称身体完成正门、折返、逐层进出、二排平廊与原路返回。
 * 仅在脚本层模拟指针锁。整个过程不修改摄像机或人物位置。 */
'use strict';
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),out=path.resolve(process.argv[3]||path.join(root,'campus-review/senior-recover'));
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const app=()=>digest(path.join(root,'dist/campus.js'));
const guard=async page=>assert(await page.evaluate(()=>window.__virtualPointerLockInstalled===true&&
  [Element.prototype.requestPointerLock,Document.prototype.exitPointerLock,
   Object.getOwnPropertyDescriptor(Document.prototype,'pointerLockElement')?.get]
    .every(f=>typeof f==='function'&&!Function.prototype.toString.call(f).includes('[native code]'))));
function itinerary(start){
 const e=SENIOR_ENTRY,y=e.landingY,v=seniorWorldPoint,c=schoolStairs.flights.filter(h=>h.id==='senior-center');
 const body=firstPerson.getBody();window.student=body;
 const dest=[],add=(p,id='',t=null,h=-.097)=>dest.push({p:p.toArray(),id,t:t?.toArray(),h});
 const d=(x,z,h=y)=>v(x,h,z);
 if(start==='senior'){
  add(body.position,'gate',d(-18,-9));
  add(d(-18,-17.3),'door',d(-18,6));
  add(d(-18,1.87),'axis',d(-18,16));
   add(d(-18.0,3.81),'approach',d(-18.0,10.52));
   add(d(-18.0,10.52),'jamb',d(-28.23,10.52),.018);
 }else add(body.position,'start',d(-28.23,10.52));
 add(d(-21.906,10.52));
 const n=start==='senior'?6:1;
 for(let i=0;i<n;i++){
   const a=c[i*2],b=c[i*2+1],m=a.end[1],t=b.end[1],q=i===0||i===5;
   add(d(-28.235,10.52,m),q?'half-'+i:'',d(-28.235,13.0,m),-.32);
   add(d(-28.235,13.0,m),q?'turn-'+i:'',d(-23.24,13.0,t),.107);
   add(d(-23.24,13.0,t));
   add(d(-18.0,13.0,t),q?'join-'+i:'',d(-16,21,t));
   add(d(-18.0,10.52,t),q?'level-'+i:'',d(-28.23,10.52,t));
   if(i!==n-1)add(d(-23.24,10.52,t));
 }
 const steps=dest.concat(dest.slice(0,-1).reverse().map(({p})=>({p})));
 if(start==='senior'){
   const entry=steps.splice(steps.length-4,4);
   add(d(-18.0,21.86),'through',d(-18,31));
   add(d(-18,26.17),'rear',d(6,26.17));
   add(d(-11.952,26.17),'wall',d(-11.952,30.8));
   add(d(-11.952,29.16),'flat',d(-11.952,30.8));
   const last=dest.slice(-4);
   steps.push(...last,...last.slice(0,-1).reverse().map(({p})=>({p})),{p:d(-18.0,10.52).toArray()},...entry);
 }
 return {steps,arc:start==='senior'?e.steps:0,count:c.slice(0,n*2).reduce((sum,f)=>sum+f.count,0)};
}
function hallItinerary(start){
 const actor=firstPerson.getBody();window.student=actor;
 const V=(...a)=>new THREE.Vector3(...a);
 const points=windSchoolWalk.route;
 const routes={
  'wind-route':points,
  'wind-finish':points.slice().reverse(),
  'wind-lanes':[actor.position.clone(),V(-88.91,.06,-103.40),V(-96.76,.058,-103.4),V(-99.42,-.02,-103.4),
     V(-96.76,.058,-103.4),V(-88.91,.06,-103.4),V(-88.91,.06,20.35),V(-55.36,.06,20.35),V(-55.36,.06,-94)],
  'wind-court':[actor.position.clone(),V(-81.59,.06,22.5),V(-72,.06,22.5),V(-72,.06,-84.5)],
  'primary-north':primaryLinks.routes.north,
  'primary-south':primaryLinks.routes.south,
  'primary-gate':primaryLinks.routes.gate,
  'primary-ramp':primaryLinks.routes.ramp
 };
 const list=routes[start];
 const steps=list.map((v,i)=>({p:v.toArray(),id:i===0||i===list.length-1?'pos-'+i:'',t:list[i+1]?.toArray(),h:-.1}));
 steps.push(...list.slice(0,-1).reverse().map(v=>({p:v.toArray()})));
 const count=({'primary-north':80,'primary-south':52,'primary-gate':50,'wind-route':2,'wind-finish':2})[start]??0;
 return {steps,count,arc:0};
}
function go({p:target,t,id,h,checkFeet=false,checkRest=false}){
 const b=firstPerson.getBody(),p=b.position,world=firstPerson.getWorld();
 const ok=()=>b===window.student&&b.grounded&&firstPerson.active&&document.pointerLockElement===el&&
  Math.abs(p.y+1.62-camera.position.y)<.0001&&window.__virtualPointerLockInstalled;
 const look=(q,pitch)=>{
   const d=camera.rotation.y-Math.atan2(p.x-q[0],p.z-q[2]);
   document.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round(Math.atan2(Math.sin(d),Math.cos(d))/.0022),
    movementY:Math.round((camera.rotation.x-pitch)/.0022)}));
 };
 let time=0,ticks=0,up=0,down=0,peak=0,loss=0,distance=0,heel=0,toe=0,centre=0,restDrift=0;
 const stops=[];
 const gap=()=>Math.hypot(p.x-target[0],p.z-target[2]);
 const max=Math.ceil(gap()/.04)+20;
 firstPerson.tick(0);
 document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
 try{
   for(;ticks<max&&gap()>.002;ticks++){
     if(ticks%8===0)look(target,Math.atan2(target[1]-p.y,gap())*.48-.114);
     const prev=p.clone(),d=Math.min(.04,gap());
     firstPerson.tick(time+=d*250);
     const dy=p.y-prev.y,moved=Math.hypot(p.x-prev.x,p.z-prev.z);
     if(dy>.11)up++;if(dy<-.11)down++;
     peak=Math.max(peak,Math.abs(dy));loss=Math.max(loss,Math.abs(moved-d));distance+=moved;
      // 短踏面上，中心可能越过下一级。按控制器实际方向核查前脚掌、中心和后跟，必须有一处与脚底同高。
      let supported=Number.isFinite(world.support(p.x,p.z,p.y+.03,p.y-.24));
      if(checkFeet){
        const dx=(p.x-prev.x)/(moved||1),dz=(p.z-prev.z)/(moved||1);
        const contact=(r)=>Math.abs(world.support(p.x+dx*r,p.z+dz*r,p.y+.012,p.y-.012)-p.y)<.006;
        if(contact(0)){centre++;supported=true;}
        else if(contact(-world.radius-.005)){heel++;supported=true;}
        else if(contact(world.radius+.025)){toe++;supported=true;}
        else supported=false;
      }
      if(!ok()||!supported||Math.abs(dy)>.22)
       throw Error('落脚异常 '+JSON.stringify({prev,p,target,ticks,dy}));
      if(checkRest){
        const still=p.clone();
        document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
        for(let n=0;n<4;n++){
          firstPerson.tick(time+=16);
          restDrift=Math.max(restDrift,p.distanceTo(still));
          if(!ok()||restDrift>=.001)throw Error('松键后位移 '+JSON.stringify({still,p,ticks,restDrift}));
        }
        stops.push(p.toArray().map(x=>Math.round(x*1e6)/1e6));
        document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      }
   }
 }finally{document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));}
 if(t)look(t,h);
 const offset=gap(),level=Math.abs(p.y-target[1]);
 if(!ok()||offset>.012||level>.048||loss>.015)throw Error('通行异常 '+JSON.stringify({p,target,offset,level,loss}));
 let pixels;
 if(id){
   sceneOptimization.update();camera.updateMatrixWorld(true);
   renderer.render(scene,camera);pixels=renderer.domElement.toDataURL('image/jpeg',.917).split(',')[1];
 }
 return {target,id:id||'',feet:p.toArray(),eye:camera.position.toArray(),view:camera.getWorldDirection(new THREE.Vector3()).toArray(),
    ticks,up,down,peak,loss,offset,level,distance,pixels,...(checkFeet?{heel,toe,centre}:{}),...(checkRest?{restDrift,stops}:{})};
}
async function run(){
 fs.mkdirSync(out,{recursive:true});
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 const data={app:app(),virtualPointerLock:true,realPointerLock:false,eye:1.62,paths:[]},errors=[];
 try{
   const page=await browser.newPage({viewport:{width:1024,height:640},deviceScaleFactor:1});
   page.setDefaultTimeout(120000);
   page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
   await page.addInitScript(()=>{let seed=341219;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};});
   await page.goto(pathToFileURL(path.join(root,'校园运动场场景还原.html')).href+'?perf=high#stair-center');
   await page.waitForFunction(()=>typeof firstPerson!=='undefined'&&firstPerson?.starts&&
    (!document.getElementById('campusLoading')||document.getElementById('campusLoading').hidden));
   const wind=process.argv.includes('--wind');
   const tests=wind?['wind-route','wind-finish','wind-lanes','wind-court','primary-north','primary-south','primary-gate','primary-ramp']:['stair-center','senior'];
   for(const key of tests){
     await guard(page);
     await page.selectOption('#walkStart',key);
     await guard(page);await page.click('#walkButton');
     await page.waitForFunction(()=>firstPerson.active&&document.pointerLockElement===el);
     const plan=await page.evaluate(wind?hallItinerary:itinerary,key),records=[];
     for(const item of plan.steps){
       const {pixels,...record}=await page.evaluate(go,item);
       if(pixels){
         record.file=key+'-'+item.id+'.jpg';
         const f=path.join(out,record.file);
         fs.writeFileSync(f,Buffer.from(pixels,'base64'));record.sha256=digest(f);
       }
       records.push(record);
     }
     const sum=k=>records.reduce((n,s)=>n+s[k],0),max=k=>Math.max(...records.map(r=>r[k]));
     const summary={arc:plan.arc,count:plan.count,up:sum('up'),down:sum('down'),distance:sum('distance'),ticks:sum('ticks'),maxStep:max('peak'),
       drift:max('loss'),level:max('level'),closure:Math.hypot(...records[0].feet.map((v,i)=>v-records.at(-1).feet[i]))};
     console.log(key,summary);
     assert.equal(summary.up,plan.arc+plan.count);assert.equal(summary.down,summary.up);assert(summary.closure<.018);
     data.paths.push({key,summary,records});
     await guard(page);await page.keyboard.press('Escape');await page.waitForFunction(()=>!firstPerson.active);
   }
   assert.deepEqual(errors,[]);assert.equal(app(),data.app);
   fs.writeFileSync(path.join(out,wind?'wind-walk.json':'walk.json'),JSON.stringify(data,null,1)+'\n');
 }finally{await browser.close();}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={go,guard,itinerary};
