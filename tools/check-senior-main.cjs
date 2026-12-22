/* 入口侧梯与二排的独立复核。只读取现有场景，不生成新的碰撞代理。 */
'use strict';
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
const {createHash}=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {scene,get}=require('./load-scene.cjs')(path.join(root,require(path.join(root,'src/manifest.json')).entry));
const s=get('seniorWorldPoint'),stairs=get('schoolStairs'),w=get('createWalkingWorld()');
const C=get('SENIOR_COURTYARD'),E=get('SENIOR_ENTRY'),stairsAt=stairs.flights.filter(h=>h.id==='senior-center');
const counts={},parts=[];
scene.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;
 for(const p of (o.userData.parts||[o])){if(p.name){counts[p.name]=(counts[p.name]||0)+1;parts.push(p.name);}}
});
assert.equal(C.groundY,E.landingY);
assert.equal(E.centerX,(C.bridgeX0+C.bridgeX1)/2);
assert.equal(C.stairX1,C.bridgeX0);
assert.equal(counts['中央连廊西侧梯踏步'],120);
assert.equal(counts['西侧主楼梯层间平台'],6);
assert.equal(counts['西侧主楼梯半层休息平台'],6);
assert.equal(counts['二排一楼内侧实墙'],11);
assert(!parts.some(n=>/二排南侧楼梯|二排梯井|二排楼梯口安全出口牌|二排南梯/.test(n)));
assert(!stairs.flights.find(t=>t.id==='senior-back'));
assert.equal(stairsAt.length,12);
const app=createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const report={app,entrance:E.centerX,height:E.landingY,observed:{},samples:0,issues:[],checks:[]};
for(const f of stairs.flights)if(f.id.startsWith('senior-'))report.observed[f.id]=(report.observed[f.id]||0)+f.count;
for(const [i,f]of stairsAt.entries()){
 assert.deepEqual([f.lane,f.floor,f.count],[i%2,Math.floor(i/2)+1,10]);
 for(const offset of [-.53,0,.53])for(let j=0;j<f.count;j++){
  const a=stairs.point(f,(j+.5)/f.count,offset),y=f.start[1]+(f.end[1]-f.start[1])*(j+1)/f.count;
  const support=w.support(a.x,a.z,y+.35,y-.20);report.samples++;
  if(!Number.isFinite(support)||Math.abs(support-y)>.025)report.issues.push({id:'踏步',i,j,offset,y,support});
 }
}
function pathTest(label,nodes,steps){
 const actor=w.createBody(nodes[0]),p=actor.position;
 p.y=w.support(p.x,p.z,p.y+.15,p.y-.19);w.resolve(p);
 let up=0,down=0,air=0,maxChange=0,maxDrift=0,ticks=0;
 for(const q of [...nodes.slice(1),...nodes.slice(0,-1).reverse()]){
  const gap=()=>Math.hypot(q.x-p.x,q.z-p.z);
  const n=Math.ceil(gap()/.04)+20;
  for(let k=0;k<n&&gap()>.002;k++){
   const d=Math.min(.04,gap()),dx=(q.x-p.x)/gap(),dz=(q.z-p.z)/gap(),a=p.clone();
   w.move(actor,dx*d,dz*d,.01);ticks++;
   if(!actor.grounded)air++;
   const dy=p.y-a.y;
   if(dy>.11)up++;
   if(dy<-.11)down++;
   maxChange=Math.max(maxChange,Math.abs(dy));
   maxDrift=Math.max(maxDrift,Math.abs(Math.hypot(p.x-a.x,p.z-a.z)-d));
  }
  if(!Number.isFinite(p.y)||gap()>.014||Math.abs(p.y-q.y)>.042){
   report.issues.push({label,actual:p.toArray(),target:q.toArray()});break;
  }
 }
 const result={label,steps,up,down,ticks,air,maxChange,maxDrift,gap:p.distanceTo(nodes[0])};
 report.checks.push(result);
 if(up!==steps||down!==steps||air||maxChange>.211||maxDrift>.015||result.gap>.016)report.issues.push(result);
}
const y=E.landingY;
for(const offset of [0,.18,-.18]){
 const pts=[s(E.centerX,y,1.85),s(E.centerX,y,13+offset),s(-23.32,y,13+offset)];
 for(let j=0;j<6;j++){
  const a=stairsAt[2*j],b=stairsAt[2*j+1],m=a.end[1],t=b.end[1];
  pts.push(s(-28.2,m,13+offset),s(-28.2,m,15.48+offset),s(-23.33,t,15.48+offset),
    s(-20.3,t,15.48+offset),s(-20.3,t,13+offset));
  if(j!==5)pts.push(s(-23.33,t,13+offset));
 }
 pathTest('中轴至屋面 '+offset,pts,120);
}
pathTest('二排原错误梯口前平廊',[s(-19.6,y,26.17),s(-11.95,y,26.17),s(-11.95,y,29.36)],0);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
console.log(report.observed,'support',report.samples,'checks',report.checks.length,'issues',report.issues.length);
if(report.issues.length)console.log(JSON.stringify(report.issues.slice(0,5)));
assert.equal(report.issues.length,0);
