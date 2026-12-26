/* 用航拍标注的原像素复查梯段所在侧，再用引擎的接触面复核每一级和食堂门洞。
 * node tools/check-marked-levels.cjs . 报告.json
 * 读取实际场景，不需要照片、网络或系统指针锁定。*/
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const entry=require(path.join(root,'src/manifest.json')).entry;
const {get,THREE}=require('./load-scene.cjs')(path.join(root,entry));
const digest=f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const app=digest(path.join(root,'dist/campus.js'));
assert(fs.readFileSync(path.join(root,entry),'utf-8').includes('data-scene-rev="'+app.slice(0,16)+'"'));
const W=get('createWalkingWorld()'),stairs=get('schoolStairs');
const wells=get('eastMarked.wells'),starts=get('firstPerson.starts');
const full=get('typeof classroomLayout!=="undefined"');
const gallery=get(full?'classroomLayout.rooms':'eastDining.rooms');
const expected={'east-vent':96,'east-north':22,'east-upper':48,'east-west':120,'east-south':120,'senior-center':122,'senior-east':132};
// 每对坐标均从箭尾指向箭头，lane 按真实上行先后编号。高三的第一跑位于图下侧。
const marks=[
 ['east-vent',0,22,292,366,262,235],['east-vent',1,22,296,244,323,366],
 ['east-north',0,22,996,247,970,146],
 ['east-upper',0,21.92,1021,275,1115,318],['east-upper',1,21.92,1103,347,995,286],
 ['east-west',0,25.6,242,710,249,820],['east-west',1,25.6,267,811,257,701],
 ['east-south',0,25.6,757,557,800,672],['east-south',1,25.6,817,657,782,543],
 // 中轴保留原两条标注轴线。按校友对五楼的确认，箭尾和箭头对调，只有中轴换向。
 ['senior-center',0,25.4,560,481,461,509],['senior-center',1,25.4,472,539,564,518],
 ['senior-east',1,25.4,964,433,1130,403],['senior-east',0,25.4,1130,442,966,461]
];
// 梯轴在同一标高投影，避免把上升高度造成的视差误判为梯段偏转。
const senior=[[9.83856872256,2.93834648185,-1.58004312793,352.28136611],[-2.34852983604,11.1173262338,-4.28856206861,-1001.06800938]];
const east=[[15.3932587329,3.99979197647,-1.6162221067,-754.167607167],[-2.1545664286,11.7838400881,-4.39796932156,78.2549719025]];
const flights=id=>stairs.flights.filter(f=>f.id===id);
const runs=Object.keys(expected).flatMap(flights);
const report={app,mode:full?'full':'public',axes:[],totals:{},treads:0,contacts:0,doors:[],meals:[],turns:[],lowLevels:[]};
for(const [id,n]of Object.entries(expected)){
 const sum=flights(id).reduce((s,r)=>s+r.count,0);assert.equal(sum,n,id);report.totals[id]=sum;
}
assert.equal(flights('east-north').length,1);
assert.equal(flights('east-north')[0].floor,4);
assert.deepEqual(Array.from(wells['east-north'].vacancies),[5]);
assert.equal(wells['east-north'].halfLevels.length,0);
assert.deepEqual(Array.from(wells['east-upper'].vacancies),[4,5]);
assert.deepEqual(Array.from(wells['east-upper'].halfLevels,n=>+n.toFixed(3)),[12.62,16.22]);
assert.deepEqual(Array.from(flights('east-upper'),r=>r.floor),[3,3,4,4]);
const seniorAnchors={'senior-center':[[-24.01,10.52],[-27.49,13]],'senior-east':[[54.16,11.635],[50.76,9.365]]};
for(const id of Object.keys(seniorAnchors))for(const f of flights(id)){
 const [x,z]=id==='senior-center'&&f.floor===1&&f.lane===0?[-22.54,10.52]:seniorAnchors[id][f.lane];
 assert(Math.abs(x-f.start[0])<.001&&Math.abs(z-f.start[2])<.001,id+' 起步轴线');
 assert.equal(f.start[2],f.end[2]);
}
if(full){
 const bays=gallery.filter(r=>r.id==='north'&&r.index===3&&r.level>1);
 assert.equal(bays.length,4);
 for(const r of bays)assert(r.plan.length&&r.windows.length&&r.doors.length===2&&r.doors.every(d=>d.open));
 assert(!gallery.some(r=>r.id==='terrace'&&r.level>=3));
}
assert.deepEqual([...new Set(stairs.flights.filter(f=>f.id.startsWith('senior-')).map(f=>f.id))].sort(),['senior-center','senior-east']);
for(const [id,lane,h,x0,z0,x1,z1]of marks){
 const back=id.startsWith('senior-');
 const map=p=>{
   if(id==='east-upper'){
     // 七处屋角配准的用户第二图。按屋顶标高投影，坐标基准宽 2048，高 1088。
     const X=p.x-80.28751,Y=h-106.53904,Z=p.z-92.81533;
     const f=1310.38246/(.162173*X-.94702528*Y-.27720578*Z);
     return [1024+f*(.86314178*X+.50496166*Z),544+f*(-.47821145*X-.32115903*Y+.81741708*Z)];
   }
   const x=!full&&!back?57.8+(p.x-69.4)*1.105:p.x;
   return (back?senior:east).map(([a,b,c,d])=>a*x+b*p.z+c*h+d);
 };
 for(const f of flights(id).filter(f=>f.lane===lane)){
   const [x,z]=map(stairs.point(f,0)),[u,v]=map(stairs.point(f,1));
   const tx=x1-x0,tz=z1-z0,L=Math.hypot(tx,tz),dx=u-x,dz=v-z;
   const distance=((v+z-z0-z1)*tx-(u+x-x0-x1)*tz)/(2*L);
   const angle=Math.atan2(Math.abs(dx*tz-dz*tx),dx*tx+dz*tz)*180/Math.PI;
   const record={id,lane,floor:f.floor,angle,offset:distance,center:[(x+u)/2,(z+v)/2]};
   // 高三现以门洞和柱跨检验位置；主梯按校友确认检查右上左下，东端按原图，仍记录横距。
   if(back)assert(dx*tx+dz*tz>0&&angle<5.6,JSON.stringify(record));
   else if(id==='east-upper')assert(angle<3&&Math.abs(distance)<5,JSON.stringify(record));
   else assert(angle<2&&Math.abs(distance)<(id==='east-north'?27:9),JSON.stringify(record));
   assert(f.start[1]<f.end[1]);
   report.axes.push(record);
 }
}
assert.equal(report.axes.length,runs.length);
for(const [id,k,side]of [['east-vent',0,1],['east-upper',1,1],['east-west',0,1],['east-south',0,1],['senior-east',1,-1],['senior-center',1,1]]){
 for(const r of report.axes.filter(r=>r.id===id&&r.lane===0)){
  const other=report.axes.find(w=>w.id===id&&w.floor===r.floor&&w.lane===1);
  assert((other.center[k]-r.center[k])*side>12,id+' 梯段分侧不符');
 }
}
for(const f of runs){
 for(let i=0;i<f.count;i++){
  const t=(i+.5)/f.count,h=f.start[1]+(i+1)*(f.end[1]-f.start[1])/f.count;
  report.treads++;
  for(const lateral of [-.23,0,.23]){
   const q=stairs.point(f,t,lateral*f.width);
   const y=W.support(q.x,q.z,h+.025,h-.025);
   assert(Number.isFinite(y)&&Math.abs(y-h)<.006,[f.id,f.floor,f.lane,i,lateral,y,h].join(' '));
   report.contacts++;
  }
 }
}
function trace(label,points,count=0){
 const b=W.createBody(points[0]),p=b.position;
 p.y=W.support(p.x,p.z,p.y+.074,p.y-.074);W.resolve(p);
 assert(p.distanceTo(points[0])<.043,label+' 起步');
 let up=0,down=0,ticks=0;
 for(const goal of [...points.slice(1),...points.slice(0,-1).reverse()]){
  const n=Math.ceil(goal.distanceTo(p)/.04)+20;
  for(let k=0;k<n;k++){
   const d=goal.clone().sub(p).setY(0);
   if(d.length()<.001)break;
   d.setLength(Math.min(.04,d.length()));
   const last=p.clone(),lastY=p.y;W.move(b,d.x,d.z,.01);ticks++;
   assert(b.grounded,label+' 支撑丢失');
   assert(Math.abs(last.setY(p.y).distanceTo(p)-d.length())<.012,label+' 阻挡');
   const delta=p.y-lastY;
   if(delta>.11)up++;if(delta<-.11)down++;
  }
  assert(p.distanceTo(goal)<.042,label+' 目标偏离');
 }
 assert.equal(up,count,label);assert.equal(down,count,label);
 return {label,ticks,up,down};
}
const p3=(x,y,z)=>new THREE.Vector3(x,y,z);
for(const [id,m]of Object.entries(wells)){
 const U=Math.cos(m.angle),V=Math.sin(m.angle),P=(x,y,z)=>p3(m.origin[0]+U*x+V*z,y,m.origin[1]-V*x+U*z);
 const path=m.paths.flat().map(a=>p3(...a));
 const total=m.paths.length*(m.straight?1:2)*m.stepCount;
 report.turns.push(trace(id,path,total));
 if(!m.straight)continue;
 for(let f=1;f<=3;f++){
  const y=3.64+(f-1)*3.6;
  // 低层无梯洞。首层沿后厨外通过，二三楼从两樘真实门洞分别进教室，不穿过学生桌。
  if(f===1)report.lowLevels.push(trace(id+'-'+f,[P(0,y,-.32),P(0,y,m.going+1)]));
  else{
   const room=gallery.find(r=>r.id==='north'&&r.level===f&&r.index===3);
   assert(room&&room.doors.length===2);
   for(const [k,d] of room.doors.entries()){
    const center=(d.l+d.r)/2;
    report.lowLevels.push(trace(id+'-'+f+'-'+k,[-.95,0,1.23].map(z=>room.point(center,0,z))));
   }
   for(let step=0;step<=75;step++){
    const p=P(0,y,-.32+(m.going+1.32)*step/75);
    assert(Math.abs(W.support(p.x,p.z,y+.04,y-.04)-y)<.01,'北翼教室地面不连续');
   }
  }
 }
}
const halls=gallery.filter(r=>r.level===1&&['north','south','round','terrace','shore'].includes(r.id));
assert.equal(halls.length,11);
for(const r of halls){
 const group=r.id+r.index;assert.equal(r.use,'dining',group);
 assert(r.plan.length&&r.dining.counter.n>0);
 for(const [i,d]of r.doors.entries()){
  assert(d.open&&(d.shutter||d.openBay&&r.dining.counter.openCounter),group);
  const mid=(d.l+d.r)/2;
  report.doors.push(trace(group+'-'+i,[-.66,.62,1.19].map(z=>r.point(mid,0,z))));
 }
 report.meals.push({group,tables:r.plan.length,windows:r.dining.counter.n});
}
// 公开版南厅西端跨净宽仅 5.74 米，设一樘卷闸。本机版 6.34 米，设两樘。临水卷闸在弯墙上，单列。
assert.equal(report.doors.length,full?17:16);
if(full){
const bank=get('eastCourtPlanPoint'),face=x=>bank(x,73.90);
const p=face(88.1),q=face(96.2),width=Math.hypot(q[0]-p[0],q[1]-p[1]);
const center=88.1+8.1*(1.48+(1.05+.49)/2)/width;
const service=z=>{const [x,b]=bank(center,z);return p3(x,3.64,b);};
report.shore=[trace('南岸沿湖卷闸',[73.07,74.5,75.21].map(service))];
}else{
 const door=get('eastDining.shoreEntry');
 assert(Math.abs(door.width-1.54)<.001);
 report.shore=[-.21,0,.21].map(x=>trace('南岸沿湖卷闸 '+x,[-.69,.1,.62,1.2].map(z=>door.point(x,z))));
}
assert.equal(report.meals.reduce((s,t)=>s+t.tables,0),full?51:45);
assert.equal(report.meals.reduce((s,t)=>s+t.windows,0),26);
for(const k of ['stair-center','stair-side','stair-g2n','stair-g2s','stair-g2w','stair-vent','stair-deck5','dining-round','dining-south','dining-north','dining-wash','court-lower'])assert(k in starts,k);
assert.equal(report.treads,660);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
console.log(report.mode,app.slice(0,16),report.treads,report.contacts,report.doors.length,'OK');
