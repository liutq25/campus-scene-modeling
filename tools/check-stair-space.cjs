/* 对实际三角形测净空。按胶囊尺寸复核，所给结果只对应离线模型。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const base=path.join(__dirname,'..'),prior=process.argv.includes('--prior');
const root=prior?path.join(base,'.scene-review/stair-video/from'):base;
const {get,scene,THREE:T}=require('./load-scene.cjs')(path.join(root,require('../src/manifest.json').entry),'all');
const V=(...xyz)=>new T.Vector3(...xyz),up=V(0,1,0),X=V(1,0,0),Z=V(0,0,1);
const stair=get('schoolStairs'),lake=get('eastCourtPlanPoint'),S=get('seniorWorldPoint');
const east=(x,y,z)=>{const [u,v]=lake(x,z);return V(u,y,v);};
const world=get('firstPerson.getWorld()'),r3=x=>Number(x.toFixed(3));
const grid=new Map(),step=2,inst=new T.Matrix4();
const key=(x,z)=>x*10000+z;
function visit(minX,minZ,maxX,maxZ,insert){
  for(let i=Math.floor(minX/step);i<=Math.floor(maxX/step);i++)
    for(let j=Math.floor(minZ/step);j<=Math.floor(maxZ/step);j++){
      const k=key(i,j);
      if(insert){if(!grid.has(k))grid.set(k,[]);grid.get(k).push(insert);}
    }
}
scene.traverse(o=>{
  if(!o.isMesh||o.userData.renderBatch||o.userData.noCollision||o.material.isShaderMaterial)return;
  for(let p=o;p;p=p.parent)if((!p.visible&&!p.userData.classroomBounds)||p.userData.comparisonOnly)return;
  const geo=o.userData.collisionGeometry||o.userData.foliageCollisionGeometry||o.geometry;
  if(!geo.boundingBox)geo.computeBoundingBox();
  const box=geo.boundingBox;
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    const part=o.userData.parts?.[i]||o.userData;
    if(part.noCollision)continue;
    const name=part.name||o.name;
    if(/阴影|人群|投影|行人|内湖水面|内湖池底/.test(name))continue;
    const m=o.matrixWorld.clone();
    if(o.isInstancedMesh){o.getMatrixAt(i,inst);m.multiply(inst);}
    const b=box.clone().applyMatrix4(m);
    if(b.max.z<29||b.min.z>190||b.max.x< -66||b.min.x>115||b.max.y<.10||b.max.x-b.min.x>400)continue;
    visit(b.min.x,b.min.z,b.max.x,b.max.z,{b,box,geo,name,m});
  }
});
const a=V(),b=V(),c=V(),hit=V(),ray=new T.Ray(),local=new T.Ray(),neg=V(),min=new T.Box3();
function cast(p,dir,max){
  ray.set(p,dir);
  let nearest=max,obj=null;
  const end=neg.copy(p).addScaledVector(dir,max);
  min.set(p,p);min.expandByPoint(end);
  const seen=new Set();
  for(let i=Math.floor(min.min.x/step);i<=Math.floor(min.max.x/step);i++)
    for(let j=Math.floor(min.min.z/step);j<=Math.floor(min.max.z/step);j++){
      for(const part of grid.get(key(i,j))||[]){
        if(seen.has(part)||!part.b.intersectsBox(min))continue;
        seen.add(part);
        if(!ray.intersectsBox(part.b))continue;
        const {m,box,geo,name}=part;
        if(!part.inv)part.inv=m.clone().invert();
        local.copy(ray).applyMatrix4(part.inv);
        if(!local.intersectBox(box,hit))continue;
        const record=()=>{
          const length=hit.applyMatrix4(m).distanceTo(p);
          if(length<nearest){obj=name||'未命名构件';nearest=length;}
        };
        if(geo.type==='BoxGeometry'){record();continue;}
        const pos=geo.attributes.position,ix=geo.index;
        for(let n=0;n<(ix?ix.count:pos.count);n+=3){
          a.fromBufferAttribute(pos,ix?ix.getX(n):n);
          b.fromBufferAttribute(pos,ix?ix.getX(n+1):n+1);
          c.fromBufferAttribute(pos,ix?ix.getX(n+2):n+2);
          if(local.intersectTriangle(a,b,c,false,hit))record();
        }
      }
    }
  return {d:nearest,obj};
}
function measure(p,axis,heights,open=false){
  const span=[1,-1].map(sign=>{
    const dir=axis.clone().multiplyScalar(sign);
    let near={d:9,obj:null};
    for(const h of heights){
      const next=cast(p.clone().addScaledVector(up,h),dir,near.d);
      if(next.obj)near=next;
    }
    return near;
  });
  // 两边都命中才有精确宽度。临街厅拆除旧柱后，未命中侧只记已测到的净空下限。
  const missing=span.some(s=>!s.obj);
  return {width:!open&&missing?null:r3(span[0].d+span[1].d),...(open?{lowerBound:missing}:{}),sides:span.map(q=>[q.obj?r3(q.d):null,q.obj]),location:p.toArray().map(r3)};
}
const summary={},limit=[],errors=[];
function stairCheck(id,pt,axis,floor,index){
  const data=summary[id]??={treads:0,samples:0,low:null,narrow:null};
  data.treads++;
  // 椭圆弧阶的前沿沿曲线展开，不能将中央弦长当成可通过的宽度。
  if(id!=='senior-entry'){
    const w=measure(pt,axis,[.13,.36,.85,1,1.08,1.45,1.69]);
    if(w.width!==null&&w.width<(data.narrow?.width??Infinity))data.narrow={...w,floor,index};
  }
  for(const offset of [-.18,0,.18]){
    const p=pt.clone().addScaledVector(axis,offset);data.samples++;
    const low=cast(p.clone().addScaledVector(up,.03),up,5);
    const h=r3(low.d+.03);
    if(low.obj&&h<(data.low?.h??Infinity))data.low={h,floor,index,obj:low.obj,at:p.toArray().map(r3)};
    if(h<1.79)limit.push([id,floor,index,offset,h,low.obj]);
  }
}
for(const f of stair.flights){
  const dir=stair.point(f,1).sub(stair.point(f,0)).setY(0).normalize();
  const across=V(dir.z,0,-dir.x);
  for(let i=0;i<f.count;i++){
    const pt=stair.point(f,(i+.5)/f.count).setY(stair.point(f,(i+1)/f.count).y);
    stairCheck(f.id,pt,across,f.floor,i+1+f.count*f.lane);
  }
}
const E=get('SENIOR_ENTRY');
for(let i=0;i<E.steps;i++){
  const p=S(E.centerX,E.baseY+E.rise*(i+1),E.centerZ-E.outerRZ+(i+.5)*E.tread);
  stairCheck('senior-entry',p,S(1,0,0).sub(S(0,0,0)).normalize(),1,i+1);
}
const bridge=[];
for(const level of [2,3]){
  const y=level===2?7.24:10.84;
  for(const [label,a,b,z] of [['南口',71.08,80.66,76.07],['北口',74.08,81.96,44.0]]){
    const p=east(a,y,z),q=east(b,y,z),n=Math.ceil(p.distanceTo(q)/.04);
    let narrow=null,low=null;
    for(let k=0;k<=n;k++){
      const point=p.clone().lerp(q,k/n);
      const w=measure(point,Z,[.18,.55,1.02,1.32,1.65]);
      if(w.width!==null&&w.width<(narrow?.width??Infinity))narrow=w;
      const hit=cast(point.clone().addScaledVector(up,.08),up,6);
      if(hit.obj)low=Math.min(low??Infinity,hit.d+.08);
    }
    bridge.push({level,label,n:n+1,narrow,height:low===null?null:r3(low)});
  }
  const x=76.39,p=east(x,y,44.2),q=east(x,y,53.1),n=Math.ceil(p.distanceTo(q)/.025);
  let narrow=null;
  for(let k=0;k<=n;k++){
    const v=p.clone().lerp(q,k/n),w=measure(v,X,[.14,.52,1.05,1.45,1.65]);
    if(w.width!==null&&w.width<(narrow?.width??Infinity))narrow=w;
  }
  bridge.push({level,label:level===2?'办公室前':'天台门',n:n+1,narrow});
}
// 从桥头沿教学楼走一段再转弯。以门口实际中心线及两侧各 10 厘米行走，
 // 必须走进门内并按原路返回，不用设置胶囊坐标来穿过门框。
const doors=[],landings=[],courtPaths=[];
const vector=p=>p.toArray().map(r3);
function route(key,pts){
  const body=world.createBody(pts[0]),p=body.position;
  world.resolve(p);
  let deviation=p.distanceTo(pts[0]),count=0;
  for(const q of pts.slice(1).concat(pts.slice(0,-1).reverse())){
    const steps=Math.ceil(p.distanceTo(q)/.034)+8;
    for(let t=0;t<steps;t++){
      const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
      if(d<.003)break;
      const s=Math.min(.034,d)/d;
      world.move(body,dx*s,dz*s,.01);count++;
      if(!body.grounded||Math.abs(p.y-q.y)>.065)break;
    }
    deviation=Math.max(deviation,p.distanceTo(q));
    if(!body.grounded||deviation>.049){
      errors.push({key,goal:vector(q),actual:vector(p),deviation:r3(deviation)});return false;
    }
  }
  return {steps:count,maxError:r3(deviation)};
}
for(const room of get('classroomLayout.rooms')){
  if(!['north','south'].includes(room.id)||![2,3].includes(room.level))continue;
  for(const door of room.doors){
    if(!door.open)continue;
    const u=(door.l+door.r)/2,center=room.point(u,0,0);
    const north=room.id==='north',at=(x,z)=>east(x,room.floor,z);
    const limits=north?[73.5,82.1]:[70.8,80.95];
    const lo=at(limits[0],north?44:76.07),hi=at(limits[1],north?44:76.07);
    if(center.x<lo.x||center.x>hi.x)continue;
    const offsets=[];
    for(const off of [-.10,0,.10]){
      const pivot=lo.clone().setX(room.point(u+off,0,0).x);
      const pts=(north?[at(76.39,48.8),at(76.39,44)]:[at(75.24,71.2),at(75.24,76.07)])
        .concat([pivot,room.point(u+off,0,-.51),room.point(u+off,0,.81)]);
      const result=route([room.id,room.level,room.index,r3(u),off].join('/'),pts);
      offsets.push({off,...result,ok:!!result});
    }
    doors.push({wing:room.id,level:room.level,index:room.index,center:vector(center),offsets});
  }
}
// 每个下半跑终点和上半跑起点都向转台内退 55 厘米，检查脚下接缝与头部净空。
for(const f of stair.flights.filter(t=>t.lane===1)){
  const prev=stair.flights.find(t=>t.id===f.id&&t.floor===f.floor&&t.lane===0);
  const y=stair.point(f,0).y;
  assert(Math.abs(stair.point(prev,1).y-y)<.001);
  assert(Math.abs((stair.point(prev,0).y+stair.point(f,1).y)/2-y)<.001);
  const ends=[prev,f].map((flight,i)=>{
    const q=stair.point(flight,1-i),d=q.clone().sub(stair.point(flight,i)).setY(0).normalize();
    return q.addScaledVector(d,.55);
  });
  const n=Math.ceil(ends[0].distanceTo(ends[1])/.04);
  let lowest=null,drift=0;
  for(let i=0;i<=n;i++){
    const p=ends[0].clone().lerp(ends[1],i/n),v=world.support(p.x,p.z,y+.08,y-.08);
    if(!Number.isFinite(v))errors.push({key:f.id,level:f.floor,missing:vector(p)});
    else drift=Math.max(drift,Math.abs(v-y));
    const c=cast(p.clone().addScaledVector(up,.07),up,5);
    if(c.obj)lowest=Math.min(lowest??Infinity,c.d+.07);
  }
  if(drift>.045||lowest!==null&&lowest<world.height+.04)errors.push({key:f.id,level:f.floor,drift,lowest});
  landings.push({id:f.id,floor:f.floor,y:r3(y),samples:n+1,head:lowest===null?null:r3(lowest),drift:r3(drift)});
}
// 核对东端最低弧台和临街开敞厅与花坛的间距。另由 check-senior-colonnade 复核斜向进出与两侧行走。
for(const side of [-1,1]){
  // 东端弧台回到最后柱跨，整段复核弧台与花带之间的小路。
  const axisX=side*46.8;
  const a=S(axisX,2.035,7.22),b=S(axisX,2.035,13.91);
  const axis=S(side,0,0).sub(S(0,0,0)).normalize();
  let narrow=null;
  for(let k=0;k<=168;k++){
    const pos=a.clone().lerp(b,k/168);
    const span=measure(pos,axis,[.135,.55,1.08,1.4,1.65],true);
    if(span.width!==null&&span.width<(narrow?.width??Infinity))narrow=span;
  }
  const ok=route('庭院侧廊 '+side,[a,b]);
  courtPaths.push({side,narrow,ok:!!ok});
}
const app=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const out=process.argv.find(s=>s.endsWith('.json'));
const cases=doors.flatMap(d=>d.offsets);
const totals={treads:0,head:0,landings:landings.length,landingSamples:landings.reduce((s,h)=>s+h.samples,0),
  doors:doors.length,attempts:cases.length,passed:cases.filter(t=>t.ok).length,bridge:bridge.reduce((s,p)=>s+p.n,0)};
for(const [key,val] of Object.entries(summary)){
  totals.treads+=val.treads;totals.head+=val.samples;
  console.log(key,val.treads,val.low?.h??'开敞',val.narrow?.width??'弧阶');
}
for(const r of bridge)console.log(r.level,r.label,r.narrow?.width,r.height||'');
console.log('测点统计',totals,'异常',limit.length,errors.length,JSON.stringify(errors.slice(0,5)));
const method={unit:'m',radius:world.radius,height:world.height,headOffsets:[-.18,0,.18],
  note:'净宽取沿通道相对两侧的几何交点，按多个高度取最近值。踏面中心上方 5.03 米内无遮挡、未量到双侧或为弧阶时，相应字段为 null。开敞端不以搜索上限充当尺寸。'};
if(out)fs.writeFileSync(path.resolve(base,out),JSON.stringify({app,method,totals,summary,landings,bridge,doors,courtPaths,limit,errors},null,2)+'\n');
if(prior)assert.equal(app,'4e542dda296f301506b23fcc14dec9fff128bc80727619fe46737a91c991420a');
assert.equal(totals.treads,prior?805:747);assert.equal(totals.head,prior?2415:2241);assert.equal(totals.landings,prior?34:30);
assert.equal(world.radius,.27);assert.equal(world.height,1.74);
if(!prior){
  assert.equal(limit.length+errors.length,0);
  assert.equal(totals.doors,13);assert.equal(totals.passed,39);
  assert.equal(totals.bridge,1704);// 拆除马路端六个半层，东端每层 58 点，正门主梯每层 64 点，短桥南端每层 43 点。
  assert.equal(totals.landingSamples,4*41+5*44+5*54+2*33+6*58+6*64+2*43);
  assert.equal(landings.filter(x=>x.id==='senior-east'&&x.samples===58).length,6);
  assert.equal(landings.filter(x=>x.id==='senior-center'&&x.samples===64).length,6);
  assert(!landings.some(x=>x.id==='senior-west'));
  assert(courtPaths.every(p=>p.ok&&p.narrow.width>=2.5));
  for(const row of bridge)assert(row.narrow.width>=({南口:1.75,北口:2.13,办公室前:1.75,天台门:1.76})[row.label]);
  for(const [id,r] of Object.entries(summary)){
    if(id!=='senior-entry')assert(r.narrow?.width>=.95,id);
    if(r.low)assert(r.low.h>=2.10,id);
  }
  assert(summary['east-south'].narrow.width>1.70);
}
