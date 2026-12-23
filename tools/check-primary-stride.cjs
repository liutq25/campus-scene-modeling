/* 各段楼梯在两种行走速度、三种帧率及不同横向位置上的双向实走。
 * 测试入口为可见的实体平台。每次往返只建一个身体，中途不重设位置。 */
'use strict';
const {createHash}=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const script=path.join(root,'dist/campus.js');
const sha=()=>createHash('sha256').update(fs.readFileSync(script)).digest('hex');
const app=sha(),entry=path.join(root,require(path.join(root,'src/manifest.json')).entry);
const {get,THREE:T}=require('./load-scene.cjs')(entry);
const V=(...p)=>new T.Vector3(...p),world=get('createWalkingWorld()');
const stairs=get('primaryLinks').stairs,court=get('primaryCourt'),plan=get('PRIMARY_COURT');
const spur=get('windSchoolWalk').group.userData.route.spur;
const parts=[];
for(const [name,q] of Object.entries(stairs)){
 if(!name.startsWith('小学部'))continue;
 parts.push({name,n:q.count,centers:t=>{
   if(q.axis==='x')return [V(q.x0+.48,q.high,q.z+t),V(q.x1-.48,q.low,q.z+t)];
   const d=Math.sign(q.z1-q.z0);
   return [V(q.x+t,q.high,q.z0-.48*d),V(q.x+t,q.low,q.z1+.48*d)];
 }});
}
parts.push({name:'转角直行梯',n:spur.count,centers:t=>[
 V(spur.topX+.57,spur.top,spur.z+t),V(spur.footX-.57,spur.bottom,spur.z+t)]});
const {world:w}=court,data=court.group.userData.layout;
for(const v of data.cutouts)parts.push({name:'夹层'+(v<0?'北':'南')+'口宽阶',n:data.rises,
 centers:t=>[w(data.entryTop+.55,plan.street,v+t),w(data.entryTop-data.rises*data.tread-.54,data.lower,v+t)]});
const {spans}=data.gallery;
parts.push({name:'夹层侧梯两段',n:data.flight*2,centers:t=>[
 w(data.stairX+t,data.upper,spans[2]+data.flight*data.run+.61),
 w(data.stairX+t,data.half,(spans[1]+spans[2])/2),
 w(data.stairX+t,data.street,spans[1]-data.flight*data.run-.61)]});
const results=[],errors=[];
function pairTest(part,offset,hz,speed){
 const pts=part.centers(offset);
 const body=world.createBody(pts[0]),p=body.position;
 const stats={flight:part.name,offset,hz,speed,expected:part.n,up:0,down:0,frames:0,air:0,unsupported:0,
   maxStep:0,planDrift:0,endHeight:0,closure:0};
 let issue;
 const targets=[...pts.slice(1),...pts.slice(0,-1).reverse()];
 // 只查询实体网格。控制器会在上跑时用前脚掌、下跑时用脚跟支撑。
 const foot=(v,y)=>world.support(v.x,v.z,y+.025,y-.025);
 const floor=foot(p,p.y);
 assert(Number.isFinite(floor),part.name+' 入口没有实体 '+p.toArray());
 p.y=floor;
 for(const stop of targets){
   const travel=stop.clone().sub(p).setY(0),length=travel.length();travel.normalize();
   const n=Math.ceil(length/(speed/hz))+5;
   for(let j=0;j<n;j++){
    const gap=stop.clone().sub(p).setY(0).dot(travel);if(gap<.00008)break;
    const d=Math.min(gap,speed/hz),start=p.clone();
    world.move(body,travel.x*d,travel.z*d,d/speed);stats.frames++;
    const dy=p.y-start.y;if(dy>.115)stats.up++;if(dy<-.115)stats.down++;
    stats.maxStep=Math.max(stats.maxStep,Math.abs(dy));
    stats.planDrift=Math.max(stats.planDrift,p.clone().sub(start).setY(0).addScaledVector(travel,-d).length());
    if(!body.grounded)stats.air++;
    const ok=[0,.295,-.275,.17,-.17].some(r=>{
      const a=p.clone().addScaledVector(travel,r);
      return Math.abs(foot(a,p.y)-p.y)<.006;
    });
    if(!ok){stats.unsupported++;issue??=p.toArray();}
   }
   stats.endHeight=Math.max(stats.endHeight,Math.abs(stop.y-p.y));
   const delta=stop.clone().sub(p).setY(0).length();
   if(delta>.01){issue??=p.toArray();break;}
 }
 stats.closure=p.distanceTo(pts[0]);results.push(stats);
 if(issue||stats.air||stats.unsupported||stats.up!==part.n||stats.down!==part.n||
  stats.maxStep>.205||stats.planDrift>.016||stats.endHeight>.018||stats.closure>.01)
  errors.push({...stats,issue});
}
for(const part of parts)for(const t of [-.44,0,.44])for(const fps of [30,60,144])for(const speed of [4,7])pairTest(part,t,fps,speed);
const sum=k=>results.reduce((s,r)=>s+r[k],0),max=k=>Math.max(...results.map(r=>r[k]));
const summary={runs:results.length,treads:parts.reduce((n,t)=>n+t.n,0),up:sum('up'),down:sum('down'),
 frames:sum('frames'),air:sum('air'),unsupported:sum('unsupported'),largestStep:max('maxStep'),drift:max('planDrift'),closure:max('closure')};
assert.equal(app,sha());assert.equal(summary.runs,180);assert.equal(spur.count,27);assert.equal(summary.treads,247);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({app,summary,results,errors},null,1)+'\n');
console.log(summary);
if(errors.length){console.error('失败',errors.length,errors.slice(0,2));process.exitCode=1;}
