/* 主梯两侧的扶手、入口两边和被移除的二排假梯口必须真实阻挡。
   在相同碰撞世界中，正中轴仍需连续通过。无浏览器或照片依赖。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {get}=require('./load-scene.cjs')(path.join(root,require(path.join(root,'src/manifest.json')).entry));
const world=get('createWalkingWorld()'),toWorld=get('seniorWorldPoint'),stairs=get('schoolStairs');
const main=stairs.flights.filter(f=>f.id==='senior-center'),entry=get('SENIOR_ENTRY');
const app=createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const report={app,radius:world.radius,barriers:[],routes:[],issues:[]};
const y=entry.landingY;
function at(point){
  const b=world.createBody(point),p=b.position;
  p.y=world.support(p.x,p.z,p.y+.05,p.y-.055);world.resolve(p);
  assert(Number.isFinite(p.y)&&b.grounded&&point.distanceTo(p)<.01,'起点偏离地面 '+point.toArray()+' → '+p.toArray());
  return b;
}
function push(name,a,q,low,high){
  const b=at(a),p=b.position,dir=q.clone().sub(a),origin=p.clone();dir.y=0;dir.normalize();
  let air=0,rise=0,drift=0,peak=0,stall=0;
  const n=Math.ceil((high+.72)/.031);
  for(let j=0;j<n;j++){
    const old=p.clone();
    world.move(b,dir.x*.031,dir.z*.031,.031/4);
    const len=p.clone().sub(a),forward=len.dot(dir);
    if(!b.grounded)air++;
    peak=Math.max(peak,forward);
    rise=Math.max(rise,Math.abs(p.y-a.y));
    drift=Math.max(drift,Math.abs(len.x*dir.z-len.z*dir.x));
    // 持续撞侧面时可能沿接缝发生毫米级切向滑动；检验向外法向是否止步。
    stall=Math.abs(old.sub(p).dot(dir))<.0001?stall+1:0;
  }
  const projected=p.clone().sub(a).dot(dir);
  const end=p.toArray();
  for(let j=0;j<n&&p.distanceTo(origin)>.002;j++){
    const v=origin.clone().sub(p);v.y=0;
    const len=Math.min(.031,v.length());v.normalize();
    world.move(b,v.x*len,v.z*len,len/4);if(!b.grounded)air++;
    rise=Math.max(rise,Math.abs(p.y-origin.y));
  }
  const back=p.distanceTo(origin);
  const check={name,start:origin.toArray(),end,low,high,projected,peak,drift,rise,stall,air,back};
  report.barriers.push(check);
  if(!(projected>=low&&peak<=high&&air===0&&rise<.025&&drift<.052&&stall>=4&&back<.003))report.issues.push(check);
}
function flat(x){
  const a=toWorld(x,y,1.85),q=toWorld(x,y,35.04),b=at(a),p=b.position,origin=p.clone();
  let n=0,air=0,dy=0,loss=0;
  for(const t of [q,a]){
    const gap=()=>Math.hypot(t.x-p.x,t.z-p.z),limit=Math.ceil(gap()/.04)+2;
    for(let j=0;j<limit&&gap()>.0001;j++){
      const old=p.clone(),d=Math.min(.04,gap()),k=d/gap();
      world.move(b,k*(t.x-p.x),k*(t.z-p.z),d/4);
      if(!b.grounded)air++;
      dy=Math.max(dy,Math.abs(p.y-y));
      loss=Math.max(loss,Math.abs(Math.hypot(p.x-old.x,p.z-old.z)-d));n++;
    }
    if(gap()>.002)break;
  }
  const row={x,air,dy,loss,n,closure:p.distanceTo(origin)};
  report.routes.push(row);
  if(!(n>=1658&&!air&&dy<.014&&loss<.004&&row.closure<.002))report.issues.push(row);
}
assert.equal(main.length,12);
for(const [i,f]of main.entries()){
 for(let j=0;j<f.count;j++){
   // 横向起步时胶囊前缘不得与下一个踢面相交。取踏步靠前缘的内侧 15%。
   const t=(j+.15)/f.count;
   const a=stairs.point(f,t,0);a.y=f.start[1]+(j+1)/f.count*(f.end[1]-f.start[1]);
   for(const d of [-1,1]) {
     const edge=stairs.point(f,t,d*f.width/2);
     const width=Math.hypot(edge.x-a.x,edge.z-a.z);
     push('主梯 '+(i+1)+' 跑 '+(j+1)+' 级 '+d,a,edge,width-world.radius-.21,width-world.radius+.063);
   }
 }
}
// 门垛外是架空展板。门垛之间的左侧可穿过，转入庭院，已在 check-senior-main 双向走完。
for(const z of [7.42,8.38,9.132,14.418,15.50,18.20]){
  const p=toWorld(-18.0,y,z),edge=toWorld(z===9.132||z===14.418?-21.946:-22.15,y,z);
  push('门垛和展板 Z='+z,p,edge,p.distanceTo(edge)-world.radius-.16,p.distanceTo(edge)-world.radius+.035);
}
for(const x of [-12.35,-11.95,-11.3,-10.5,-9.75,-9,-8.1,-7.2]){
  const p=toWorld(x,y,27.8),edge=toWorld(x,y,30.69);
  push('二排原梯口 X='+x,p,edge,p.distanceTo(edge)-world.radius-.045,p.distanceTo(edge)-world.radius+.02);
}
for(const offset of [-.8,0,.8])flat(entry.centerX+offset);
assert.equal(report.barriers.length,258);assert.equal(report.routes.length,3);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
console.log('护栏与墙面',report.barriers.length,'中轴往返',report.routes.length,'问题',report.issues.length);
if(report.issues.length)console.log(report.issues.slice(0,3));
assert.equal(report.issues.length,0);
