/* 重放窗边视线和人物胶囊路径。检查整个逻辑场景，旧楼体即使藏在新窗后也会被射线击中。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..'),entry=require('../src/manifest.json').entry;
const {get,scene,THREE:T}=require('./load-scene.cjs')(path.join(base,entry),'all');
const {rooms,starts,wings}=get('classroomLayout'),world=get('firstPerson.getWorld()');
const V=(x,y,z)=>new T.Vector3(x,y,z);
const labels=['junior','front','middle','north','south','terrace','round','link'];
const round=x=>Number(x.toFixed(3));
const summaries=Object.fromEntries(labels.map(id=>[id,{count:0,levels:new Set(),windows:0,doors:0,walked:0,
  closest:Infinity,farthest:0}]));
const failures=[],report={groups:summaries,rooms:rooms.length,windowBays:0,clearBays:0,
  doors:0,inOut:0,glassChecks:0,blockedAtSill:0,floorChecks:0,ceilingChecks:0,partitionChecks:0,views:{},failures};
const save=path.resolve(process.argv[2]||path.join(base,'.scene-review/classrooms/structure.json'));
// 展开实例的碰撞/可见源，用空间索引剔除射线不会触及的构件。保留全部实际三角面。
const bins=new Map(),im=new T.Matrix4(),cell=8;
const grid=(a,b,c,d,fn)=>{
  for(let i=Math.floor(a/cell);i<=Math.floor(c/cell);i++)
    for(let j=Math.floor(b/cell);j<=Math.floor(d/cell);j++)fn(i*4096+j);
};
scene.traverse(o=>{
  if(!o.isMesh||!o.visible||o.userData.renderBatch||o.material.isShaderMaterial)return;
  for(let p=o.parent;p;p=p.parent)if(!p.visible||p.userData.comparisonOnly)return;
  const g=o.userData.deskDetail?.[0]||o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    const m=o.matrixWorld.clone();if(o.isInstancedMesh){o.getMatrixAt(i,im);m.multiply(im);}
    const bounds=g.boundingBox.clone().applyMatrix4(m);
    if(bounds.max.y<2.3||bounds.min.y>26)continue;
    const item={object:o,name:o.userData.parts?.[i]?.name||o.name,m,bounds};
    const {min,max}=bounds;
    grid(Math.max(-175,min.x),Math.max(-180,min.z),Math.min(145,max.x),Math.min(195,max.z),key=>{
      if(!bins.has(key))bins.set(key,[]);bins.get(key).push(item);
    });
  }
});
const probe=new T.Mesh(),ray=new T.Raycaster(),hit=V(),end=V();
function trace(p,q){
  const delta=q.clone().sub(p),len=delta.length();ray.set(p,delta.normalize());ray.far=len;ray.near=.001;
  ray.ray.at(len,end);
  const seen=new Set(),hits=[];
  grid(Math.min(p.x,end.x),Math.min(p.z,end.z),Math.max(p.x,end.x),Math.max(p.z,end.z),key=>{
    for(const item of bins.get(key)||[]){
      if(seen.has(item))continue;seen.add(item);
      if(!ray.ray.intersectBox(item.bounds,hit))continue;
      if(!item.bounds.containsPoint(p)&&p.distanceTo(hit)>len+.01)continue;
      const o=item.object;
      probe.geometry=o.userData.deskDetail?.[0]||o.geometry;probe.material=o.material;probe.matrixWorld.copy(item.m);
      const result=[];probe.raycast(ray,result);
      for(const h of result){
        const material=Array.isArray(o.material)?o.material[h.face.materialIndex]:o.material;
        hits.push({part:o.userData.classroomPart||item.name,distance:h.distance,material,point:h.point});
      }
    }
  });
  return hits.sort((a,b)=>a.distance-b.distance);
}
const opaque=h=>!h.material.transparent||h.material.opacity>.48;
function fail(r,kind,data){failures.push({where:r.id+'-'+r.level+'-'+r.index,kind,data});}
function ground(p,delta=.065){return world.support(p.x,p.z,p.y+delta,p.y-delta);}
function move(body,target){
  const p=body.position;
  for(let i=0,n=Math.ceil(p.distanceTo(target)/.042)+16;i<n;i++){
    const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
    if(d<.01)break;
    const k=Math.min(.042,d)/d;world.move(body,dx*k,dz*k,.011);
  }
  return body.grounded&&body.position.distanceTo(target)<.065;
}
function visitor(p){
  const body=world.createBody(p),g=ground(p);
  if(!Number.isFinite(g))return;
  body.position.y=g;world.resolve(body.position);
  if(p.distanceTo(body.position)>.052)return;
  return body;
}
// 每组的包络包括两把向后抽出的学生椅。用旋转后的四角检查收窄处。
function corners([x,z,a],single,bag=false){
 const co=Math.cos(a),si=Math.sin(a);
 const half=single?single.width/2:.61,front=single?-single.length/2:-.37,end=single?single.back:.57;
 const left=bag?-half-.19:-half;
 return [[left,front],[half,front],[half,end],[left,end]].map(([u,v])=>[x+co*u+si*v,z+co*v-si*u]);
}
function overlaps(a,b){
 for(const poly of [a,b]){
   for(let j=0;j<2;j++){
    const dx=poly[j+1][0]-poly[j][0],dz=poly[j+1][1]-poly[j][1],k=([x,z])=>x*dz-z*dx;
    const u=a.map(k),v=b.map(k);
    if(Math.max(...u)<=Math.min(...v)+.001||Math.max(...v)<=Math.min(...u)+.001)return false;
   }
 }
 return true;
}
function inside(poly,p){
 let odd=false;for(let j=0,i=poly.length-1;j<poly.length;i=j++){
  const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1]) && p[0]<a[0]+(p[1]-a[1])*(b[0]-a[0])/(b[1]-a[1]))odd=!odd;
 }
 return odd;
}
function checkDesks(r){
  const {W,D,point,plan}=r,poly=[],seats=r.photoFit?.rows.flat();
  const desks=plan.map((p,i)=>corners(p,r.photoFit?.desk||r.seniorFit?.desk||r.dining?.table,seats?.[i][3]===1));
  const path=[[.14,.18],[W-.14,.18],[W-.14,D-.18],[.14,D-.18]];
  for(let i=0;i<4;i++){
    const a=path[i],b=path[(i+1)%4];
    for(let j=0;j<16;j++){
      const p=point(lerp(a[0],b[0],j/16),0,lerp(a[1],b[1],j/16));
      poly.push([p.x,p.z]);
    }
  }
  for(let i=0;i<desks.length;i++){
    if(!desks[i].every(p=>inside(poly,p)))fail(r,'桌椅越过墙面',i);
    for(let j=0;j<i;j++)if(overlaps(desks[i],desks[j]))fail(r,'两排桌椅相交',[i,j]);
    const [x,z]=plan[i],g=ground(V(x,r.floor,z));
    if(Math.abs(g-r.floor)>.045)fail(r,'课桌下方缺少地面',[i,g,r.floor]);
  }
  if(r.dining){
    assert.equal(r.use,'dining');assert.equal(r.level,1);
    assert.equal(desks.length,r.dining.stations);
    assert(r.dining.counter.n>=2);
    assert(!r.singles&&!r.pairs);
    report.diningUnits++;report.tables+=desks.length;
    report.taps+=r.dining.basin?.taps.length||0;
    return;
  }
  assert.equal(desks.length,r.pairs+(r.singles||0));
  if(r.seniorFit)report.seniorDesks+=r.singles;
  if(r.photoFit)report.photoDesks+=r.singles;
  report.deskPairs+=r.pairs;report.singleDesks+=r.singles||0;
}
report.deskPairs=0;report.singleDesks=0;
report.seniorDesks=0;report.photoDesks=0;
report.openSides=0;report.diningUnits=0;report.tables=0;report.taps=0;
for(const room of rooms){
  checkDesks(room);
  const {id,level,W,D,H,point,floor}=room,s=summaries[id];
  s.count++;s.levels.add(level);
  const desc=h=>[h.part,round(h.distance)];
  if(!(room.windows.length||room.dining&&room.doors.every(o=>o.openBay))||!room.doors.length||!room.plan.length)fail(room,'空开间');
  if(room.photoFit){
    const {args:[eye]}=get('classroomPhotoPose(classroomLayout.rooms)');
    const p=new T.Vector3(...eye);p.y=room.floor;
    const actor=visitor(p);
    assert(actor,'照片中相机位置与几何冲突');
    const route=[[1.85,1.32],[1.85,3.30],[2.15,3.30],[3.36,3.30],[3.78,3.59],[4.39,3.72],
        [7.27,3.72],[9.56,3.72],[10.86,3.72],[10.86,1.44],[10.77,1.08],[10.56,.75],[10.56,-.61]];
    for(const [s,d] of route){
      if(!move(actor,point(s,0,d))){fail(room,'实拍机位沿走道至后门',[s,d,actor.position.toArray()]);break;}
    }
    const sight=[];
    for(const win of room.rear){
      const u=lerp(win.l,win.r,.383),hits=trace(point(u,1.66,D-.51),point(u,1.66,D+.48));
      const glass=hits.find(h=>h.part==='glass'&&h.material.transparent&&!h.material.map&&h.material.opacity<.26);
      if(hits.some(opaque)||!glass)fail(room,'实拍外窗无透光通路',hits.map(desc));
      sight.push(hits.map(desc));
    }
    report.photoFit={wing:id,level,index:room.index,depth:room.D,singleDesks:room.singles,route,sight};
  }
  // 四角附近、中心和窗后都必须有地板，向上打到真正的板底，不能透到别的楼层。
  for(const [u,d] of [[.15,.14],[.85,.14],[.5,.5],[.12,.87],[.86,.86]]){
    const p=point(u*W,0,d*D),g=ground(p);
    if(Math.abs(g-floor)>.055)fail(room,'楼板',[u,d,g,floor]);else report.floorChecks++;
    const z=point(u*W,H-.085,d*D),q=point(u*W,H+.105,d*D);
    const top=trace(z,q).find(opaque);
    if(!top)fail(room,'顶板',[u,d,z.toArray().map(round)]);else report.ceilingChecks++;
  }
  for(const u of [0,W]){
    const a=point(u+(u===0?.35:-.35),1.57,D*.35);
    const b=point(u+(u===0?-.35:.35),1.57,D*.35);
    const hit=trace(a,b).find(h=>h.part==='plaster');
    // 首层按餐厅的实际外墙、梯井边界和穿楼廊分隔。独立检验保留的外墙和应打通的旧分间。
    const closed=!room.dining||(u===0?room.index===0&&id!=='round':id==='round'&&room.index===2);
    if(!closed){
      if(hit)fail(room,'餐厅内残留教室隔墙',[u]);else report.openSides++;
    }else if(!hit)fail(room,'隔墙',[u]);else report.partitionChecks++;
  }
  if(room.dining&&room.doors.every(d=>d.openBay)){
    assert(!room.windows.length);
    // 原教室窗墙整跨打通，不只在门中心测试。过滤梁、外端墙与窗肩后核查胸高处。
    for(let i=1;i<=9;i++){
      const u=W*i/10;
      const hits=trace(point(u,1.48,-.19),point(u,1.48,.19));
      if(hits.some(h=>['masonry','glass','plaster'].includes(h.part)))fail(room,'通厅入口残留竖向隔断',[u,hits.map(desc)]);
    }
  }
  for(const win of room.windows){
    s.windows++;report.windowBays++;
    const seen=[],bad=[];
    // 在窗的两个不同玻璃分格观察。视线要穿过无贴图的透明玻璃，越过足够的室内距离。
    for(const q of [.375,.625]){
      const u=win.l+(win.r-win.l)*q;
      const lip=point(u,1.62,0),p=point(u,1.62,-.61),far=point(u,1.62,D*.97);
      const hits=trace(p,far),glass=hits.find(h=>h.part==='glass'&&h.distance<p.distanceTo(lip)+.16);
      const stop=hits.find(opaque),clear=(stop?stop.distance:p.distanceTo(far))-p.distanceTo(lip);
      if(glass&&!glass.material.map&&glass.material.transparent&&glass.material.opacity<.26&&!glass.material.depthWrite)report.glassChecks++;
      else {bad.push(['glass',q,hits.slice(0,3).map(desc)]);continue;}
      if(clear>=Math.min(2.72,.70*D))seen.push(clear);
      else bad.push(['depth',q,round(clear),stop?.part]);
    }
    if(seen.length){
      report.clearBays++;
      const depth=Math.max(...seen);
      s.closest=Math.min(s.closest,depth);s.farthest=Math.max(s.farthest,depth);
    }else fail(room,'窗内遮挡',[round(win.l),bad]);
    const u=lerp(win.l,win.r,.58);
    const lip=point(u,0,0),tangent=point(u+.01,0,0).sub(lip).normalize();
    const axis=V(-tangent.z,0,tangent.x);
    if(axis.dot(point(u,0,.25).sub(lip))<0)axis.negate();
    let tested=false;
    // 高三阅读桌和露台座椅会占住窗外的站位。优先从走廊走，有障碍时从室内反向走。
    for(const sign of [-1,1]){
      const body=visitor(lip.clone().addScaledVector(axis,sign*.59));
      if(!body)continue;
      move(body,lip.clone().addScaledVector(axis,-sign*.85));
      if(sign*body.position.clone().sub(lip).dot(axis)<.14)fail(room,'穿过窗台',u);
      else report.blockedAtSill++;
      tested=true;break;
    }
    if(!tested)fail(room,'窗台无站位',u);
  }
  for(const door of room.doors){
    if(!door.open)continue;
    report.doors++;s.doors++;
    const u=(door.l+door.r)/2;
    let ok=false;const blocked=[];
    for(const offset of [0,.09,-.09]){
      const a=point(u+offset,0,-.61),b=point(u+offset,0,.85);
      const body=visitor(a);
      if(!body){blocked.push(['approach',a.toArray().map(round)]);continue;}
      if(move(body,b)&&move(body,a)){ok=true;break;}
      blocked.push([body.position.toArray().map(round),trace(a.clone().setY(floor+1.15),b.clone().setY(floor+1.15)).filter(opaque).slice(0,3).map(desc)]);
    }
    if(ok){s.walked++;report.inOut++;}
    else fail(room,'进门返回',[round(u),blocked[0]]);
  }
  if(room.start){
    const [p,target]=starts[room.start],body=visitor(p);
    const eye=p.clone().add(V(0,1.62,0)),aim=target.clone().sub(p).normalize();
    aim.y=-Math.tan(.103);
    const hits=trace(eye,eye.clone().addScaledVector(aim,22));
    const glass=hits.find(h=>h.part==='glass'),first=hits.find(opaque);
    const depth=glass&&first&&first.distance-glass.distance;
    if(!body||!glass||!first||depth<1.65)fail(room,'起点视线',hits.slice(0,5).map(desc));
    report.views[room.start]={level,foot:p.toArray().map(round),eye:eye.toArray().map(round),
      glass:glass&&round(glass.distance),through:depth&&round(depth),hit:first?.part};
  }
}
function lerp(a,b,t){return a+(b-a)*t;}
for(const [key,s] of Object.entries(summaries)){
  s.levels=[...s.levels];s.closest=round(s.closest);s.farthest=round(s.farthest);
  assert(s.count===wings[key].stats.rooms&&s.count>0);
}
report.note='同一窗取两个分格，统计能直接看入室内的窗组。进深为模型中射线穿过玻璃后的可视距离，单位为米。';
console.log(JSON.stringify({...report,failures:failures.length},null,2));
console.log(failures.slice(0,12));
fs.mkdirSync(path.dirname(save),{recursive:true});
fs.writeFileSync(save,JSON.stringify(report,null,2)+'\n');
assert.equal(failures.length,0,'教室几何或穿行检查不通过');
assert.equal(report.diningUnits,11);assert.equal(report.openSides,19);assert.equal(report.photoDesks,60);
assert.equal(report.tables,51);assert.equal(report.taps,11);
assert.equal(report.windowBays,report.clearBays);
assert.equal(report.windowBays*2,report.glassChecks);
assert.equal(report.windowBays,report.blockedAtSill);
assert.equal(report.doors,report.inOut);
assert.equal(Object.keys(report.views).length,7);
