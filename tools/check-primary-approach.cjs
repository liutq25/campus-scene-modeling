/* 从体育馆右手通道向小学部小场连续下坡。复核实体表面、标高与双向通行。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const entry=require(path.join(root,'src/manifest.json')).entry;
const app=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const data={app:app(),heights:[],walks:[],barriers:[],issues:[]};
const {scene,get,THREE:T}=require('./load-scene.cjs')(path.join(root,entry));
scene.updateMatrixWorld(true);
const W=get('createWalkingWorld()'),A=get('PRIMARY_APPROACH'),C=get('primaryApproach');
const V=(...args)=>new T.Vector3(...args),at=(u,z,d=0)=>V(...A.at(u,z,d));
const issue=(cond,...detail)=>{if(!cond)data.issues.push(detail);};
const precis=p=>p.toArray().map(x=>+x.toFixed(5));
const pointHeight=(v,hi=.07,lo=-.07)=>W.support(v.x,v.z,v.y+hi,v.y+lo);
function checkPoints(key,list){
 const set={key,count:0,error:0};
 for(const p of list){
   const y=pointHeight(p,.11,-.13);
   const d=Math.abs(p.y-y);
   if(!Number.isFinite(y)||d>.016)issue(false,key,precis(p),y);
   set.error=Math.max(set.error,d);set.count++;
 }
 data.heights.push(set);
}
function walk(key,pts,count,speed=4,hz=60){
 const start=pts[0],b=W.createBody(start),p=b.position;
 const ground=pointHeight(p);
 if(!Number.isFinite(ground))throw Error('起点无实体 '+key);
 p.y=ground;W.resolve(p);
 issue(p.distanceTo(start)<.042,key,'起点',precis(p));
 const row={key,speed,hz,steps:[0,0],frames:0,drift:0,air:0,miss:0,distance:0,peak:0,err:0,first:null};
 for(const target of [...pts.slice(1),...pts.slice(0,-1).reverse()]){
   const dir=target.clone().sub(p).setY(0),N=Math.ceil(dir.length()/(speed/hz))+6;
   dir.normalize();
   for(let i=0;i<N;i++){
     const rem=target.clone().sub(p).dot(dir);if(rem<.0001)break;
     const d=Math.min(rem,speed/hz),a=p.clone();
     W.move(b,dir.x*d,dir.z*d,d/speed);
     if(!b.grounded)row.air++;
     const dv=p.clone().sub(a),h=dv.y;
     row.peak=Math.max(row.peak,Math.abs(h));
     if(h>.105)row.steps[0]++;if(h<-.105)row.steps[1]++;
     row.distance+=dv.setY(0).length();row.frames++;
     const drift=dv.addScaledVector(dir,-d).length();
     row.drift=Math.max(row.drift,drift);
     const ok=[0,W.radius+.025,-W.radius-.005].some(r=>Math.abs(pointHeight(p.clone().addScaledVector(dir,r),.026,-.026)-p.y)<.009);
     if(!ok)row.miss++;
     if(!ok||!b.grounded||drift>.016||Math.abs(h)>.21)row.first??=precis(p);
   }
   const err=target.distanceTo(p);row.err=Math.max(row.err,err);
   if(err>.045){row.first??=precis(p);break;}
 }
 row.closure=p.distanceTo(start);
 data.walks.push(row);
 issue(!row.first&&!row.air&&!row.miss&&row.drift<.016&&row.closure<.018&&row.steps.every(n=>n===count),row);
}
function block(key,p,q){
 const b=W.createBody(p),d=q.clone().sub(p).setY(0),goal=d.length();d.normalize();
 for(let i=0;i<Math.ceil(goal/.04);i++)W.move(b,d.x*.04,d.z*.04,.01);
 const t=b.position.clone().sub(p).dot(d);
 const delta={key,from:precis(p),to:precis(q),at:precis(b.position),advance:t};
 issue(b.grounded&&t>.1&&t<goal-.12,delta);data.barriers.push(delta);
}
const old=/^小学部(边坡上平台|场边缓坡|缓坡后基座|坡边横杆|坡道立柱|缓坡引导栏)$/;
scene.traverse(o=>{for(const p of o.userData.parts||[o])assert(!old.test(p.name),p.name);});
assert.equal(A.foot,-7.95);assert.equal(A.bend,3.9);
assert(Math.abs(A.y0+4.595)<.0001);
const dz=A.bend-A.foot;
data.shortGrade={top:A.y0,bottom:A.grade(A.foot),run:dz,percent:(A.y0-A.grade(A.foot))*100/dz};
const list=[];
for(let u=19;u<25.12;u+=.25)for(let i=0;i<77;i++)list.push(at(u,6.6-i*.25));
checkPoints('馆右短坡及两端',list);
for(const speed of [2.25,4,7])for(const hz of [30,60,144])for(const n of [19.45,A.alley,24.25]){
 const pts=[6.9,A.bend,0,A.foot,-12.47].map(v=>at(n,v));
 walk('坡 '+n,pts,0,speed,hz);
}
walk('接至弯道',C.routes.ramp,0);
checkPoints('原长坡范围内的平路',Array.from({length:65},(_,i)=>V(-146+.5*i,-4.945,-44.4)));
walk('馆侧短边沿跑道',[V(-145,-4.945,-44.4),V(-114,-4.945,-44.4)],0);
block('体育馆墙脚',at(21,0),at(16,0));
block('教学楼沿街面',at(22,7.5),at(29,7.5));
const poolAt=(s,k,r=11.61)=>{const a=.34+(Math.PI-.68)*k/11;return at(s*r*Math.sin(a),A.pool+r*Math.cos(a));};
const way=(side,r)=>[at(0,79.17),at(0,72.73),at(0,59.6),at(0,43.4),
  ...Array.from({length:12},(_,i)=>poolAt(side,i,r)),at(0,11.62),at(0,3.12,1.205)];
for(const s of [-1,1]){
  for(const r of [10.05,11.61,12.68])for(const v of [2.6,4,7])walk('环池 '+s+' '+r,way(s,r),8,v,45);
  for(let j=0;j<12;j++){
    block('花槽 '+s+' '+j,poolAt(s,j,10.25),poolAt(s,j,6.3));
  }
  for(const v of [42.47,53.08,66.15])block('主路花箱 '+s+' '+v,at(s*1.84,v),at(s*4.45,v));
}
checkPoints('校门至环池中心带',Array.from({length:9*90},(_,i)=>at((i%9-4)*.656,35+Math.floor(i/9)*.517)));
checkPoints('两侧绕池',Array.from({length:94},(_,i)=>{
  const t=2*Math.PI*i/94;return at(11.61*Math.sin(t),A.pool+11.61*Math.cos(t));
}));
assert.equal(scene.getObjectByName('圆池白石基座').geometry.parameters.radiusTop,8.43);
assert(Math.abs(scene.getObjectByName('圆池白石基座').position.z-24.35)<.001);
for(const s of [-1,1]){
  block('门柱基座 '+s,at(s*A.pillarAxis,76.1),at(s*A.pillarAxis,73.3));
  for(const u of [.05,1.6,2.63])walk('大门通行 '+s*u,[at(s*u,80),at(s*u,42)],0,5,50);
}
// 同一实体进入三个分支，再从门外候车区转回中轴。
walk('左支到笼式球场',[[0,11.62],[-11.73,11.63],[-18,11.25],[-21.84,9.52],[-22.27,-2.64],
  [-26.13,-5.28],[-30.79,-7.22]].map(a=>at(...a)),0);
walk('右支到跑道',[at(0,11.62),at(12.05,12.77),at(18.42,12.36),at(21.92,8.13),...C.routes.ramp.slice(1)],0);
walk('门前贴墙球架侧路',[[0,79.17],[0,70.84],[-4.9,70.83],[-6.43,70.32],[-6.55,68.8],[-6.46,34.19],
  [-15.3,32.11],[-16.4,47.82],[-16.84,61.94],[-16.9,66.91]].map(a=>at(...a)),0);
for(const v of [29.86,31.17,32.5]){
 walk('四五六年级门厅 '+v,[at(20,v),at(23.73,v),at(27.65,v,.29)],2);
}
block('门厅内侧',at(27.65,31.2,.29),at(30.77,31.2,.29));
for(const side of [-1,1]){
 walk('转入主门 '+side,[at(18.5*side,85.86+1.4*side),at(6.8*side,85.86+.52*side),
    ...[.3,.61,.95,1.26,Math.PI/2].map(k=>at(side*6.8*(1-Math.sin(k)),79.06+6.8*Math.cos(k))),at(0,67)],0);
}
walk('门外对向支路',[at(-.44,107),at(-.44,87),at(-.44,69)],0);
// 其余分支验收
const total=k=>data.walks.reduce((v,row)=>v+row[k],0);
data.summary={walks:data.walks.length,blockers:data.barriers.length,samples:data.heights.reduce((s,r)=>s+r.count,0),
  frames:total('frames'),air:total('air'),miss:total('miss'),drift:Math.max(...data.walks.map(r=>r.drift)),issues:data.issues.length};
assert.equal(app(),data.app);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(data,null,1)+'\n');
console.log(JSON.stringify(data.summary));if(data.issues.length){
 console.error(JSON.stringify(data.issues.slice(0,3)));process.exitCode=1;
}
