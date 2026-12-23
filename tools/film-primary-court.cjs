/* 从已有入口进场，按原控制器往返。只传键鼠事件和时间，不写入人物位置。 */
'use strict';
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {guard}=require('./walk-senior-main.cjs');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),tmp=path.join(root,'.scene-review','primary-court');
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const built=path.join(root,'dist/campus.js'),app=sha(built),fps=24;
const size=[960,540],dry=process.argv.includes('--check');
const opts=process.argv.slice(2).filter(k=>!k.startsWith('--'));
const available=['court-apron','north','south','fieldToCourt','roof','hall'];
const keys=opts.length?opts:available;
assert(keys.every(k=>available.includes(k)));
function timeline(key){
 const route=primaryWalk.walks[key],points=route.list.map(p=>p.toArray());
 const titles={
  'court-apron':['绿带','原梯位置','端柱','低廊外'],
  north:['北梯出发','绕过端柱','上跑','半层转向','下跑','北侧直道','灰棚下梯','场坪'],
  south:['南梯出发','绕过端柱','上跑','半层转向','下跑','双桶旁','顺向下梯','转西接小场'],
  fieldToCourt:['主场','入口','六级','低廊','缓坡','接近二楼','支路','转角','直梯起点','直梯','红色踏面','沿场边','出梯口','小场南端','红跑道','走向夹层','夹层侧路','南侧宽阶口','南宽阶','下层柱间','北宽阶','北侧路面'],
  roof:['跑道边','侧路','廊下','起步台','下跑','上跑','转进球场','近场','上场远端'],
  hall:['跑道边','侧路','廊下','起步台','到平台','横廊入口','平段','白楼一端','回到平台','平段','长楼一端']
 };
 const labels=titles[key];
 // 公开底版的小场较窄，原西楼基础与夹层入口间还有一段等高侧通道。
 if(key==='fieldToCourt'&&points.length===labels.length+1){
  if(Math.abs(points[16][0]+136.18)>.01||Math.abs(points[16][2]-points[15][2])>.01)
    throw Error('场边入口不在连廊轴线上');
  labels.splice(16,0,'穿西楼基础通口');
 }
 if(points.length!==labels.length)throw Error('路线更改 '+key);
 if(key==='north'||key==='south'){
  const idx=key==='north'?5:4;
  const lobby=primaryWalk.walks[key+'Gate'].list.at(-1).toArray();
  points.splice(idx+1,0,lobby,points[idx]);labels.splice(idx+1,0,'进直道看门洞','回到楼梯间');
 }
 const frames=[],body=firstPerson.getBody();
 window.recordingBody=body;
 let at=body.position.toArray(),yaw=camera.rotation.y,pitch=camera.rotation.x;
 if(Math.hypot(...at.map((t,i)=>t-points[0][i]))>.036)throw Error('入口偏差');
 const heading=to=>Math.atan2(at[0]-to[0],at[2]-to[2]);
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const mix=(a,b,u)=>a+(b-a)*u*u*(3-2*u);
 function turn(to,tilt,section,seconds=0){
  const delta=wrap(to-yaw);
  const count=Math.ceil(24*Math.max(seconds,.13+Math.abs(delta)*.59,Math.abs(tilt-pitch)*1.1));
  for(let n=1;n<=count;n++)frames.push({yaw:yaw+mix(0,delta,n/count),pitch:mix(pitch,tilt,n/count),section});
  yaw+=delta;pitch=tilt;
 }
 const look=(x,z,tilt,section,seconds)=>turn(heading([x,0,z]),tilt,section,seconds);
 const walk=(to,section)=>{
  const dx=to[0]-at[0],dz=to[2]-at[2],len=Math.hypot(dx,dz),dy=to[1]-at[1];
  const dir=heading(to),slope=dy/len;
  const tilt=Math.abs(slope)>.17?(slope<0?-.54:.106):slope<-.04?-.185:-.093;
  if(Math.abs(wrap(dir-yaw))>.065||Math.abs(tilt-pitch)>.125)turn(dir,tilt,section);
  const speed=Math.abs(slope)>.17?1.87:len<4?2.2:len>10?3.82:2.95;
  const count=Math.ceil(len*24/speed);
  for(let j=1;j<=count;j++){
   frames.push({section,yaw:dir,pitch:mix(pitch,tilt,j/count),goal:[at[0]+dx*j/count,at[2]+dz*j/count],endY:j===count?to[1]:null});
  }
  at=to;pitch=tilt;yaw=dir;
 };
 turn(heading(points[1]),-.129,'起点',.64);
 for(let i=1;i<points.length;i++){
   walk(points[i],'去程 · '+labels[i]);
   if(key==='fieldToCourt'&&i===6)look(-103.19,51.58,-.088,'左转通往小学部二楼',.84);
   if(key==='fieldToCourt'&&i===12)look(-104,46.135,.107,'从场坪回望直梯',1.2);
   if(key==='fieldToCourt'&&labels[i]==='南宽阶')look(-171.1,20.1,.045,'宽阶旁的圆柱与篮板',.86);
   if(key==='court-apron'&&i===1)look(-46.4,52.8,.19,'校门白梯仍在',.82);
   if((key==='north'||key==='south')&&labels[i]==='进直道看门洞')look(-89.5,-8,-.064,'看场内直道',.79);
   if(key==='roof'&&i===6)look(-162,35.1,.05,'上场与篮板',.85);
 }
 turn(heading(points.at(-2)),-.095,'原地回转',1.37);
 for(let i=points.length-2;i>=0;i--)walk(points[i],'回程 · '+labels[i+1]);
 turn(yaw,-.065,'回到起点',.59);
 return {frames,levels:route.levels,first:points[0],via:points.at(-1)};
}
function record({block,size,dry}){
 const b=firstPerson.getBody(),p=b.position,world=firstPerson.getWorld();
 const items=[];
 if(b!==window.recordingBody||camera.fov!==70||camera.near!==.06||document.pointerLockElement!==el)
   throw Error('步行环境变动');
 const [w,h]=size;
 if(!dry&&renderer.domElement.width!==w){renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 function look(yaw,pitch){
   const d=camera.rotation.y-yaw;
   document.dispatchEvent(new MouseEvent('mousemove',{movementX:Math.round(Math.atan2(Math.sin(d),Math.cos(d))/.0022),
    movementY:Math.round((camera.rotation.x-pitch)/.0022)}));
 }
 for(const v of block){
   firstPerson.tick(0);
   let t=0,up=0,down=0,moved=0,n=0,error=0,slip=0,peak=0;
   if(!v.goal)look(v.yaw,v.pitch);
   else{
     const [x,z]=v.goal,gap=()=>Math.hypot(x-p.x,z-p.z);
     const from=p.clone(),dx=x-from.x,dz=z-from.z;
     error=gap();
     look(Math.atan2(p.x-x,p.z-z),v.pitch);
     document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
     try{
       // 胶道接缝有约 5.6 mm 的碰撞分离量。越过本帧取样平面后保留真实脚点，
       // 下一帧从脚点继续。不得为追逐已经越过的点继续按 W。
       while(gap()>.00055&&n<10&&dx*(x-p.x)+dz*(z-p.z)>0){
        const prev=p.clone(),a=Math.min(.04,gap());
        firstPerson.tick(t+=a*250);n++;
        const change=Math.hypot(p.x-prev.x,p.z-prev.z),dy=p.y-prev.y;
        if(!b.grounded||Math.abs(dy)>.215||!firstPerson.active||!Number.isFinite(world.support(p.x,p.z,p.y+.06,p.y-.23)))
          throw Error('落脚异常 '+JSON.stringify({p:p.toArray(),previous:prev.toArray(),grounded:b.grounded,active:firstPerson.active,
               dy,support:world.support(p.x,p.z,p.y+.06,p.y-.23),center:world.support(p.x,p.z,p.y+.06,p.y-.41)}));
        if(dy>.115)up++;
        if(dy<-.115)down++;
        moved+=change;peak=Math.max(Math.abs(dy),peak);
        slip=Math.max(slip,Math.abs(a-change));
       }
     }finally{document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));}
     error=gap();
     if(error>.009||slip>.016||v.endY!==null&&Math.abs(p.y-v.endY)>.035||from.distanceTo(p)>.31)
       throw Error('运动偏差 '+[p.toArray(),v.goal,error,v.endY,slip]);
   }
   if(!b.grounded||!firstPerson.active||Math.abs(camera.position.y-p.y-1.62)>.0001||b!==window.recordingBody||
     document.pointerLockElement!==el||!window.__virtualPointerLockInstalled)throw Error('第一人称状态丢失');
   let pixels;
   if(!dry){
      camera.updateMatrixWorld(true);sceneOptimization.update();
      renderer.render(scene,camera);dirty=false;
      pixels=renderer.domElement.toDataURL('image/jpeg',.943).split(',')[1];
   }
   items.push({feet:p.toArray(),look:camera.getWorldDirection(new THREE.Vector3()).toArray(),
      section:v.section,up,down,ticks:n,moved,peak,slip,error,pixels});
 }
 return items;
}
async function run(){
 const guardCode=sha(path.join(__dirname,'review-dependencies.cjs'));
 assert(['94f46031239ea1e2cf1d97599d2ebc3efdf52fe4a9a058ba272d77ac3513fd9a','b12ec15325fbd11bcde1dd6c1084d270438d65cd85840e72727cd59ca67b7c1b'].includes(guardCode));
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:size[0],height:size[1]},deviceScaleFactor:1}),errors=[];
  page.setDefaultTimeout(120000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300));});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await page.addInitScript(()=>{let s=20822;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};});
  await page.goto(pathToFileURL(path.join(root,'校园运动场场景还原.html')).href+'?perf=high');
  await page.waitForFunction(()=>typeof firstPerson!=='undefined'&&firstPerson.starts&&
      (!document.getElementById('campusLoading')||document.getElementById('campusLoading').hidden));
  for(const key of keys){
   const output=path.join(tmp,'video-'+app.slice(0,10)+'-'+key);
   if(!dry)fs.mkdirSync(output,{recursive:true});
   const start=await page.evaluate(k=>primaryWalk.walks[k].start,key);
   await guard(page);
   assert.deepEqual(await page.selectOption('#walkStart',start),[start]);
   await guard(page);
   await page.click('#walkButton');
   await page.waitForFunction(()=>firstPerson.active&&document.pointerLockElement===el);
   // 暂停该页面的自动刷新，逐帧键盘调用仍走正常 tick 与碰撞。
   await page.evaluate(()=>new Promise(resolve=>{
    const request=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>{
     if(fn!==loop)return request(fn);
     window.resumeSceneLoop=()=>{window.requestAnimationFrame=request;request(loop);};
     resolve();return 0;
    };
   }));
   const {frames,levels,first,via}=await page.evaluate(timeline,key);
   const batch=dry?120:6,rows=[];
   console.log('begin',key,frames.length);
   for(let k=0;k<frames.length;k+=batch){
    const block=frames.slice(k,k+batch);
    let result;
    try{result=await page.evaluate(record,{block,size,dry});}
    catch(e){console.error(key,k,block[0].section);throw e;}
    for(const {pixels,...data}of result){
     if(!dry){
      const f=path.join(output,String(rows.length).padStart(5,'0')+'.jpg');
      fs.writeFileSync(f,Buffer.from(pixels,'base64'));data.sha256=sha(f);
     }
     rows.push(data);
    }
    if(!dry&&k%480===0)console.log(key,k,frames.length,rows.at(-1).section);
   }
   const sum=k=>rows.reduce((v,r)=>v+r[k],0),max=k=>Math.max(...rows.map(r=>r[k]));
   const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
   const report={app,key,start,virtualPointerLock:true,realPointerLock:false,frames:rows.length,fps,size,seconds:rows.length/fps,eye:1.62,fov:70,
      distance:sum('moved'),ticks:sum('ticks'),rises:sum('up'),drops:sum('down'),maxStep:max('peak'),error:max('error'),slip:max('slip'),
      end:rows.at(-1).feet,closure:d(rows.at(-1).feet,rows[0].feet),turnError:Math.min(...rows.map(row=>d(row.feet,via)))};
   assert.equal(report.rises,levels,key);assert.equal(report.drops,levels,key);
   assert(report.closure<.009&&report.turnError<.036&&d(first,report.end)<.036);
   assert(!errors.length,errors.join(' '));assert.equal(sha(built),app);
   console.log('ok',key,levels,report.closure.toFixed(5),report.turnError.toFixed(5));
   await guard(page);
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>!firstPerson.active);
   await page.evaluate(()=>window.resumeSceneLoop());
   if(!dry)fs.writeFileSync(path.join(output,'trip.json'),JSON.stringify({...report,rows})+'\n');
  }
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
