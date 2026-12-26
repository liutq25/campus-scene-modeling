/* 离线对照全校索引和分区索引，使用同一套几何与控制器。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),folder=process.argv[2]||path.join(root,'campus-review/mobile-campus');
const save=(f,v)=>{fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,f),JSON.stringify(v,null,1)+'\n')};
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
const {get,THREE}=require('./load-scene.cjs')(path.join(root,'校园运动场场景还原.html'));
const make=get('createWalkingWorld'),full=make(false),near=make(true),starts=get('firstPerson.starts');
const V=p=>new THREE.Vector3(...p);
const proof={app:sha('dist/campus.js'),full:full.stats,near:near.stats,starts:[],walks:[],touches:0,steps:0,samples:0,peakOffset:0,blockTimes:[],errors:[]};
assert.equal(full.stats.mode,'campus');assert.equal(near.stats.mode,'nearby');assert.equal(near.stats.triangles,0);
function moveBoth(a,b,dx,dz,t){
 const tick=performance.now(),prior=near.stats.loads;
 near.move(b,dx,dz,t);
 if(prior!==near.stats.loads)proof.blockTimes.push(+(performance.now()-tick).toFixed(3));
 full.move(a,dx,dz,t);
 const gap=a.position.distanceTo(b.position);
 proof.peakOffset=Math.max(proof.peakOffset,gap);proof.steps++;
 if(!(gap<.000001&&a.grounded===b.grounded&&Math.abs(a.velocityY-b.velocityY)<.000001))
  throw Error(JSON.stringify({a:a.position.toArray(),b:b.position.toArray(),gap,dx,dz}));
}
function floor(p){
 const y=full.support(p.x,p.z,p.y+.23,p.y-.32),yn=near.support(p.x,p.z,p.y+.23,p.y-.32);
 assert(Number.isFinite(y)&&Math.abs(y-yn)<1e-6,'起点支撑异常 '+p.toArray());
 return y;
}
for(const [name,[pos]] of Object.entries(starts)){
 const y=floor(pos);assert(Math.abs(pos.y-y)<.055,name);proof.starts.push(name);
 for(const [dx,dz]of [[.039,0],[0,.039],[-.039,0],[0,-.039]]){
  const p=pos.clone();p.y=y;const a=full.createBody(p),b=near.createBody(p);
  for(let j=0;j<18;j++)moveBoth(a,b,dx,dz,.01);
  proof.touches++;
 }
}
// 全部导航点之外，专查 6 米网格接缝和不同高程，同一坐标从两个方向跨界。
for(const [x0,z0,y]of [[-108,48,-1.52],[-54,48,-1.5],[-48,60,4.325],[-18,132,5.05],[24,102,.08],[24,-126,3.6],[78,72,3.62],[0,0,.15]]){
 for(const dir of [1,-1])for(const off of [-1.35,-.3,-.001,0,.001,.3,1.35]){
   const x=x0+dir*off,z=z0-dir*off*.7;
   for(const height of [y,y+3.5,y+7,y+15]){
     const a=full.support(x,z,height+.4),b=near.support(x,z,height+.4);
     assert(a===b||Math.abs(a-b)<1e-7,'跨区高度不一致 '+[x,z,a,b]);
     proof.samples++;
   }
 }
}
function run(id,start,list,count,speed){
 const begin=starts[start][0].clone();begin.y=floor(begin);
 const a=full.createBody(begin),b=near.createBody(begin);
 const way=[begin,...list.map(p=>p.isVector3?p.clone():V(p))];
 const row={id,speed,steps:0,distance:0,up:0,down:0,air:0,drift:0,peak:0,tiles:near.stats.loads};
 for(const target of way.slice(1).concat(way.slice(0,-1).reverse())){
   const l=target.distanceTo(a.position);
   const max=Math.ceil(l/(speed*.01))+25;
   for(let i=0;i<max;i++){
     const d=target.clone().sub(a.position).setY(0),dist=d.length();if(dist<.001)break;
     const prev=a.position.clone();const step=Math.min(speed*.01,dist);
     d.setLength(step);moveBoth(a,b,d.x,d.z,.01);
     const dy=a.position.y-prev.y;row.peak=Math.max(row.peak,Math.abs(dy));
     if(dy>.11)row.up++;if(dy<-.11)row.down++;
     if(!a.grounded||!b.grounded)row.air++;
     const moved=Math.hypot(a.position.x-prev.x,a.position.z-prev.z);
     row.drift=Math.max(row.drift,Math.abs(step-moved));row.distance+=moved;
     row.steps++;
   }
   assert(a.position.distanceTo(target)<.049,'目标未抵达 '+[id,target.toArray(),a.position.toArray()]);
 }
 row.tiles=near.stats.loads-row.tiles;row.closure=b.position.distanceTo(begin);
 assert(row.air===0&&row.up===count&&row.down===count&&row.closure<.018&&row.drift<.016&&row.peak<.22,JSON.stringify(row));
 proof.walks.push(row);
}
const plans=JSON.parse(fs.readFileSync(path.join(__dirname,'routes-school/access-paths.json'),'utf8'));
for(const p of plans)run(p.id,p.start,p.points,p.count,4);
for(const p of plans.filter(r=>['gate','field','passage','corner'].includes(r.id)))run(p.id,p.start,p.points,p.count,7);
// 扩展路线沿用浏览器步行使用的转弯点。坐标变换由当前版本的场景提供。
if(process.argv.includes('--school')){
 const routes=require('./routes-school/marked-levels.json'),world=get('seniorWorldPoint');
 const start=proof.steps;
 for(const r of routes){
   assert(r.back&&r.points&&r.count!==undefined,r.id);
   const via=r.points.filter(([p])=>p).map(([p])=>r.local?world(...p):V(p));
   for(const speed of [4,7])run(r.id,r.start,via,r.count,speed);
 }
 proof.school={routes:routes.length,speeds:[4,7],steps:proof.steps-start};
}
// 同一栋楼上下切换、垂直长射线、跨格边界和细台阶。先查询低层再查询高层，反向再来一次。
// 比较身体挤出后的全部坐标和天花板命中，避免只核对脚下的高度。
proof.vertical=0;proof.responses=0;
let seed=78013;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const [name,[p]] of Object.entries(starts)){
 const x=p.x+1.3*(rnd()-.5),z=p.z+1.3*(rnd()-.5);
 for(const shift of [0,-.95,-3.60,-7.0,3.36,7.2,15.1,3.36,0]){
   const h=p.y+shift;
   for(const [lo,hi,only] of [[h-.44,h+.4,false],[h-.012,h+.12,true],[-100,h+.33,false],[-100,h+20,false]]){
     const a=full.support(x,z,hi,lo,only),b=near.support(x,z,hi,lo,only);
     assert.equal(a,b,name+' 不同高度脚掌支撑 '+[x,z,lo,hi,only]);proof.vertical++;
   }
   const a=V([x,h,z]),b=a.clone();
   assert.equal(full.resolve(a),near.resolve(b),name+' 顶部响应');
   assert.deepEqual(a.toArray(),b.toArray(),name+' 挤出 '+[x,h,z]);proof.responses++;
 }
}
assert.equal(sha('dist/campus.js'),proof.app);
assert(near.stats.peak<full.stats.triangles/3);assert(near.stats.loads>100);
proof.blockTimes.sort((a,b)=>a-b);
const p=n=>proof.blockTimes[Math.floor((proof.blockTimes.length-1)*n)];
proof.time={median:p(.5),p95:p(.95),max:p(1)};
save('collision.json',proof);
console.log(proof.starts.length+' starts',proof.steps+' updates',proof.peakOffset+' m',proof.near,proof.time);
