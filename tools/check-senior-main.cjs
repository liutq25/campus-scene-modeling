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
// 两跑按俯视标注挪到圆厅后的真实开间，入口中轴仍须位于穿院走道内。
assert(E.centerX>C.bridgeX0+.6&&E.centerX<C.bridgeX1-.6);
assert.equal(C.stairX1,-22.6);assert.equal(C.stairX0,-29.2);
assert.equal(C.stairX1,C.bridgeX0);
assert.equal((C.bridgeX0+C.bridgeX1)/2,E.centerX);
assert.equal(stairsAt[0].start[2],10.52);
assert.equal(stairs.flights.find(f=>f.id==='senior-east').start[0],54.16);
assert.equal(counts['西主楼梯外墙宣传栏'],3);
assert.equal(counts['中央连廊西侧梯踏步'],122);
assert.equal(counts['主梯首层右侧实墙'],1);
for(const name of ['主梯首层回跑下挡墙','主梯左侧梯下封边','主梯首层入口收口','楼梯入口木雕横匾','西主楼梯一楼门南侧实墙','西主楼梯一楼门北侧实墙'])
 assert(!counts[name],name+' 仍有残件');
assert.equal(counts['楼梯入口枣红门垛'],2);
assert.equal(counts['金字 · 法古今完人'],1);assert.equal(counts['金字 · 养天地正气'],1);
assert.equal(counts['展板落地窄脚'],6);
assert.equal(stairsAt[0].start[0],-22.54);
assert.equal(counts['西侧主楼梯层间平台'],6);
assert.equal(counts['西侧主楼梯半层休息平台'],6);
assert.equal(counts['主梯半层磨石压顶'],6);
assert.equal(counts['主梯半层瓷面矮栏'],6);
assert.equal(counts['西侧楼梯间西口竖向红砖栏板']||0,0);
// 从连廊站位到两跑中点做相机投影，所有中间层都应是右上左下，不依赖局部 Z 符号。
for(let i=1;i<6;i++){
 const y=stairsAt[i*2].start[1],eye=s(-18.56,y+1.62,11.76);
 const ahead=s(-24.01,y+1.62,11.76).sub(eye).normalize();
 const right=ahead.clone().cross(eye.clone().set(0,1,0)).normalize();
 const rise=stairs.point(stairsAt[i*2],.5).sub(eye);
 const drop=stairs.point(stairsAt[i*2-1],.5).sub(eye);
 assert(rise.dot(right)>1.20&&drop.dot(right)<-1.20&&rise.y>-1&&drop.y<-2.30,'五楼相同视向 '+(i+1));
}
assert.equal(counts['二排一楼内侧实墙'],11);
assert(!parts.some(n=>/二排南侧楼梯|二排梯井|二排楼梯口安全出口牌|二排南梯/.test(n)));
assert.deepEqual([...new Set(stairs.flights.map(t=>t.id).filter(n=>n.startsWith('senior-')))].sort(),['senior-center','senior-east']);
for(const id of ['senior-center','senior-east']){
 const runs=stairs.flights.filter(t=>t.id===id);
 assert.equal(runs.length,12);
 for(let i=0;i<runs.length;i+=2){
  const [a,b]=runs.slice(i,i+2);
  assert(a.start[0]>a.end[0]&&b.start[0]<b.end[0]&&(id==='senior-center'?a.start[2]<b.start[2]:a.start[2]>b.start[2]));
  assert.equal(a.end[1],b.start[1]);
 }
}
assert.equal(stairsAt.length,12);
const app=createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const report={app,entrance:E.centerX,height:E.landingY,observed:{},samples:0,issues:[],checks:[]};
for(const f of stairs.flights)if(f.id.startsWith('senior-'))report.observed[f.id]=(report.observed[f.id]||0)+f.count;
for(const [i,f]of stairsAt.entries()){
 assert.deepEqual([f.lane,f.floor,f.count],[i%2,Math.floor(i/2)+1,i?10:12]);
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
 const near=-23.24,turn=-28.235,corridor=-18.0,first=10.52+offset,last=13.0+offset;
 const pts=[s(E.centerX,y,1.85),s(corridor,y,2.42),s(corridor,y,first),s(-21.906,y,first)];
 for(let j=0;j<6;j++){
  const a=stairsAt[2*j],b=stairsAt[2*j+1],m=a.end[1],t=b.end[1];
  pts.push(s(turn,m,first),s(turn,m,last),s(near,t,last),s(corridor,t,last),s(corridor,t,first));
  if(j!==5)pts.push(s(near,t,first));
 }
 pathTest('中轴至屋面 '+offset,pts,122);
 const z=13.14+offset,x=-24.77+offset;
 pathTest('梯下走廊 '+offset,[s(-18.02,y,z),s(x,y,z),s(x,y,16.89),s(x,y,22.11)],0);
}
pathTest('二排原错误梯口前平廊',[s(-19.6,y,26.17),s(-11.95,y,26.17),s(-11.95,y,29.36)],0);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
console.log(report.observed,'support',report.samples,'checks',report.checks.length,'issues',report.issues.length);
if(report.issues.length)console.log(JSON.stringify(report.issues.slice(0,5)));
assert.equal(report.issues.length,0);
