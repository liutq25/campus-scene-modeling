/* 屋顶球场网门。窄侧通行、实际翻步与外围拦挡，回程必须走原门。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const entry=require(path.join(root,'src/manifest.json')).entry;
const app=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const data={app:app(),heights:[],walks:[],barriers:[],issues:[]};
const {scene,get,THREE:T}=require('./load-scene.cjs')(path.join(root,entry));
scene.updateMatrixWorld(true);
const W=get('createWalkingWorld()');
const V=(...args)=>new T.Vector3(...args),at=(x,z)=>V(x,9.02,z);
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
const list=[];
for(let i=-7;i<=7;i++)for(let j=-50;j<=50;j++)list.push(at(-48.266+.081*i,-16+.10*j));
checkPoints('篮球场穿门至草坪',list);
for(const speed of [2.25,4,7])for(const hz of [30,60,144])for(const dx of [-.31,0,.31]){
 const pts=[-9.3,-14.4,-16,-19.477,-21].map(v=>at(-48.266+dx,v));
 walk('门口 '+dx,pts,0,speed,hz);
}
walk('从中场篮球架侧去球门',[[ -72,9],[-48.29,9],[-48.29,-20.47],[-72,-32.76],[-72,-60.04]].map(p=>at(...p)),0);
for(const x of [-87,-78,-63,-57,-51,-49.74,-47.169,-46.72]){
 block('篮球场隔网',at(x,-14.98),at(x,-17.53));
 block('草场隔网',at(x,-18.78),at(x,-14.46));
}
for(const z of [-13.40,-13.98])block('双桶',at(-48,z),at(-46.07,z));
for(const z of [-10,-22,-29,-50])block('大场侧外网',at(-47.27,z),at(-45.39,z));
for(const x of [-95,-49])for(const z of [-32.76,-60.04]){
 block('小球门',at(x> -72?x-1:x+1,z+1.527),at(x> -72?x+1:x-1,z+1.527));
}
block('左门扇',at(-48.233,-15.22),at(-50.94,-15.22));
block('右门扇',at(-48.263,-16.73),at(-46.28,-16.73));

const total=k=>data.walks.reduce((v,row)=>v+row[k],0);
data.summary={walks:data.walks.length,blockers:data.barriers.length,samples:data.heights.reduce((s,r)=>s+r.count,0),
  frames:total('frames'),air:total('air'),miss:total('miss'),drift:Math.max(...data.walks.map(r=>r.drift)),issues:data.issues.length};
assert.equal(app(),data.app);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(data,null,1)+'\n');
console.log(JSON.stringify(data.summary));if(data.issues.length){
 console.error(JSON.stringify(data.issues.slice(0,3)));process.exitCode=1;
}
