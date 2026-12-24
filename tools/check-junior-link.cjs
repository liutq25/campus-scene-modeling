/* 端点在真实廊内。对照全量与分区碰撞，检查坡口、停车、横移拦挡与西棚回归。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),out=path.resolve(process.argv[3]||'campus-review/bridge138');
const {get,THREE,scene}=require('./load-scene.cjs')(path.join(root,'校园运动场场景还原.html'));
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const app=digest('dist/campus.js'),j=get('juniorWorldPoint'),J=get('JUNIOR_SCHOOL'),P=get('JUNIOR_PLATFORM');
const inv=get('juniorSite.matrix.clone().invert()'),local=v=>v.clone().applyMatrix4(inv);
const make=get('createWalkingWorld'),full=make(false),near=make(true);
const v=x=>x.toArray().map(n=>+n.toFixed(5));
const facts={app,full:full.stats,near:near.stats,routes:[],limits:[],steps:0,stops:0,unsupported:0,pauses:0,maxMove:0,maxDiff:0,air:0,failed:[]};
const fail=s=>{if(facts.failed.length<7)facts.failed.push(s)};
const go=(w,pt)=>{
 const point=j(...pt),level=w.support(point.x,point.z,point.y+.12,point.y-.15);
 if(!Number.isFinite(level)||Math.abs(level-point.y)>.06)throw Error('起点无支撑 '+pt);
 point.y=level;return w.createBody(point);
};
function walk(id,coords,count,speed,step,turn=false){
 const a=go(full,coords[0]),b=go(near,coords[0]),start=a.position.clone();
 const item={id,speed,step,count,turn,legs:[],len:0,up:0,down:0,ticks:0,delta:0,peak:0,stop:0,worstFrameRise:0};
 let dx=0,dz=0;
 function advance(x,z,t){
   const old=a.position.clone();
   const micro=Math.max(1,Math.ceil(Math.hypot(x,z)/.055),Math.ceil(t/.016));
   const trace={...a,position:a.position.clone()};
   for(let n=0;n<micro;n++){
     const y=trace.position.y;
     full.move(trace,x/micro,z/micro,t/micro);const diff=trace.position.y-y;
     item.up+=+(diff>.11);item.down+=+(diff<-.11);item.peak=Math.max(item.peak,Math.abs(diff));
     if(!trace.grounded)fail([id,'air/substep']);
   }
   full.move(a,x,z,t);near.move(b,x,z,t);
   if(trace.position.distanceTo(a.position)>.0001)fail([id,'sim step',v(trace.position),v(a.position)]);
   const p=a.position,diff=p.distanceTo(b.position);
   if(!a.grounded||!b.grounded)facts.air++;
   facts.maxDiff=Math.max(facts.maxDiff,diff);
   if(x||z){
     const len=Math.hypot(x,z);dx=x/len;dz=z/len;
     const off=Math.hypot((p.x-old.x)-x,(p.z-old.z)-z);
     item.delta=Math.max(item.delta,off);item.ticks++;facts.steps++;
     item.len+=Math.hypot(p.x-old.x,p.z-old.z);
     item.worstFrameRise=Math.max(item.worstFrameRise,Math.abs(p.y-old.y));
   }else{
     item.stop=Math.max(item.stop,p.distanceTo(old));facts.stops++;
   }
   const hit=[0,-full.radius-.005,full.radius+.025].some(k=>{
     const y=full.support(p.x+dx*k,p.z+dz*k,p.y+.004,p.y-.021);
     return Math.abs(p.y-y)<.012;
   });
   if(!hit){facts.unsupported++;fail([id,'support',v(local(p))]);}
   if(diff>1e-6||a.grounded!==b.grounded)fail([id,'worlds',diff]);
 }
 for(const target of coords.slice(1).concat(coords.slice(0,-1).reverse())){
   const end=j(...target),max=Math.ceil(end.distanceTo(a.position)/step)+42;
   let ticks=0;
   while(ticks++<max){
     const d=end.clone().sub(a.position).setY(0),length=d.length();
     if(length<.003)break;
     const len=Math.min(length,step);d.setLength(len);advance(d.x,d.z,len/speed);
     // 同一个人在梯鼻、过渡板和每级踏面原地停下，再继续。
     if(id!=='west'&&(step<.04||ticks%3===1)){
       for(let k=0;k<3;k++)advance(0,0,.01);
       facts.pauses++;
     }
   }
   item.legs.push(v(local(a.position)));
   if(end.distanceTo(a.position)>.047){fail([id,'end',target,v(local(a.position))]);break;}
 }
 item.closure=start.distanceTo(a.position);
 facts.maxMove=Math.max(facts.maxMove,item.delta);
 if(item.peak>.18||item.delta>.009||item.stop>.001||item.closure>.008||item.up!==count||item.down!==count)fail([id,item]);
 facts.routes.push(item);
}
const X=P.link.x,Z=-119.55,finish=-105.4;
const high=J.base+J.floorH,low=P.roofY;
for(const [speed,step]of [[4,.032],[7,.07],[4,.1666],[7,.35]]){
  for(const shift of [-.74,0,.74]){
    const x=X+shift;
    walk('upper',[[x,high,Z],[x,low,finish]],P.link.rises,speed,step);
    const u=P.rearStair.x+shift*1.7;
    walk('lower',[[u,J.base,Z],[u,low,finish]],6,speed,step);
  }
  walk('around',[[X-3.4,high,Z],[X,high,Z],[X,low,finish],[16,low,finish],[16,J.base,Z],[21,J.base,Z]],P.link.rises+6,speed,step);
  walk('west',[[-23.25,J.base,-119.3],[-23.25,J.base,-110],[-21.8,J.base,-110],[-9.2,low,-106.62],[-4.8,low,-106.62]],0,speed,step);
}
// 从各级中心中途掉头。实际高度由楼板求交，不能用插值代替支撑。
for(let i=0;i<P.link.rises-1;i++){
 const {first,last,rises}=P.link,z=first+(last-first)*(i+.5)/(rises-1),y=high-(high-low)*(i+1)/rises;
 // 从二楼连续下到半个踏面，此时还未完全卸掉上一级的后跟支撑。
 walk('turn-'+i,[[X,high,Z],[X,y+(high-low)/rises,z]],i,4,.04,true);
}
function barrier(id,x,y,z,axis,direction,limit){
 const a=go(near,[x,y,z]);near.move(a,0,0,.01);
 const start=a.position.clone(),vec=new THREE.Vector3();
 vec[axis]=direction;vec.transformDirection(get('juniorSite.matrix'));
 for(let i=0;i<94;i++)near.move(a,vec.x*.04,vec.z*.04,.01);
 const result=local(a.position),travel=start.distanceTo(a.position);
 facts.limits.push({id,axis,direction,start:[x,y,z],end:v(result),travel});
 if(travel<.15||direction*(result[axis]-limit)>-.17||Math.abs(a.position.y-start.y)>.044||!a.grounded)fail([id,'rail',v(result),travel]);
}
for(const sign of [-1,1]){
 const edge=X+sign*P.link.width/2;
 barrier('landing',X,high,-117,'x',sign,edge);
 for(const n of [1,5,10,14]){
   const {first,last,rises}=P.link,z=first+(last-first)*(n+.5)/(rises-1);
   barrier('stair-'+n,X,high-(high-low)*(n+1)/rises,z,'x',sign,edge);
 }
 barrier('lower',16,3.0,-113.9,'x',sign,16+sign*3.69);
}
for(const y of [J.base,high,high+J.floorH]){
 for(const x of [7.12,20.1])barrier('intact',x,y,Z,'z',1,-117.7);
}
barrier('above',X,high+J.floorH,Z,'z',1,-117.7);
const cuts=[];
const ray=new THREE.Raycaster(),objs=[];
scene.traverse(o=>{if(o.isMesh&&!o.userData.renderBatch)objs.push(o)});
for(const [x,height,where]of [[X,high,'upper'],[16,J.base,'lower']]){
 for(const dx of [-.67,0,.67])for(const h of [.1,.43,.89,1.055,1.63,1.90]){
   const a=j(x+dx,height+h,-119.65),b=j(x+dx,height+h,-117.12);
   ray.set(a,b.clone().sub(a).normalize());ray.far=a.distanceTo(b);
   const row=ray.intersectObjects(objs,false).filter(o=>!o.object.userData.noCollision);
   cuts.push([where,dx,h,row.length]);
   if(row.length)fail([where,dx,h,row[0].object.userData.parts?.[row[0].instanceId]?.name||row[0].object.name]);
 }
}
facts.clearRays=cuts.length;
facts.complete=!facts.failed.length&&!facts.air&&!facts.unsupported&&facts.maxDiff<1e-6&&app===digest('dist/campus.js');
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'support.json'),JSON.stringify(facts,null,1)+'\n');
console.log(JSON.stringify({routes:facts.routes.length,controls:facts.limits.length,rays:cuts.length,ticks:facts.steps,pauses:facts.pauses,air:facts.air,unsupported:facts.unsupported,peak:facts.maxMove,offset:facts.maxDiff,failed:facts.failed.slice(0,3)}));
assert(facts.complete);
