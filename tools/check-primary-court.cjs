/* 小学部夹层复核。按人物实际碰撞网格持续更新，去回不重置位置。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {scene,get,THREE:T}=require('./load-scene.cjs')(path.join(root,require(path.join(root,'src/manifest.json')).entry));
const C=get('primaryCourt'),plan=get('PRIMARY_COURT'),world=get('createWalkingWorld()');
const V=(...a)=>new T.Vector3(...a);
const hash=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const report={app:hash(),routes:[],barriers:[],cover:[],issues:[],layout:C.group.userData.layout};
const fail=(x,...a)=>{if(!x)report.issues.push(a);};
const coords=p=>p.toArray().map(v=>+v.toFixed(4));
function follow(key,pts,n,speed){
 const body=world.createBody(pts[0]),p=body.position;
 const foot=world.support(p.x,p.z,p.y+.16,p.y-.31);
 if(!Number.isFinite(foot)){fail(false,key,'起点无支撑');return;}
 p.y=foot;world.resolve(p);
 fail(p.distanceTo(pts[0])<.046,key,'起点',coords(p));
 let ticks=0,air=0,drift=0,height=0,peak=0,up=0,down=0,distance=0;
 for(const end of [...pts.slice(1),...pts.slice(0,-1).reverse()]){
  let d;
  const max=40+Math.ceil(p.distanceTo(end)/(.01*speed));
  for(let j=0;j<=max;j++){
   const a=p.clone(),v=end.clone().sub(p).setY(0);d=v.length();if(d<.001)break;
   v.setLength(Math.min(.01*speed,d));world.move(body,v.x,v.z,.01);ticks++;
   const shift=p.clone().sub(a),dy=shift.y;
   if(!body.grounded)air++;
   if(dy>.105)up++;if(dy<-.105)down++;
   peak=Math.max(peak,Math.abs(dy));distance+=shift.length();
   drift=Math.max(drift,shift.setY(0).sub(v).length());
  }
  height=Math.max(height,Math.abs(end.y-p.y));
  if(d>.01||height>.046){fail(false,key,'未到达',coords(p),coords(end),d);break;}
 }
 const row={key,speed,ticks,distance,up,down,air,drift,height,peak};
 report.routes.push(row);
 fail(ticks>0&&!air&&drift<.016&&peak<.215&&height<.046&&up===n&&down===n,key,row);
}
function bump(key,from,to){
 const body=world.createBody(from),p=body.position;
 const v=to.clone().sub(from).setY(0).normalize(),distance=to.distanceTo(from);
 let air=0;
 for(let i=0;i<Math.ceil((distance+.2)/.04);i++){
  world.move(body,v.x*.04,v.z*.04,.01);
  if(!body.grounded)air++;
 }
 const offset=p.clone().sub(from),travel=offset.dot(v);
 const drift=offset.addScaledVector(v,-travel).length();
 if(/梯.* [0-9]/.test(key))fail(drift<.16,key,'侧移换级',drift);
 report.barriers.push({key,from:coords(from),at:coords(p),travel,distance,drift,air});
 fail(travel>.1&&travel<distance-.21&&air===0&&Math.abs(p.y-from.y)<.04,key,'阻挡',coords(p),travel,distance);
}
for(const [key,v]of Object.entries(C.routes))for(const speed of [2.2,4.6])follow(key,v,C.levels[key],speed);
const overlay=get('primaryWalk'),starts=get('firstPerson.starts');
for(const [key,{start,list,levels}]of Object.entries(overlay.walks)){
 assert(starts[start]&&list.length>=3&&starts[start][0].distanceTo(list[0])<.002,key);
 follow('全程 '+key,list,levels,4);
}
for(const {id,from,to}of C.limits)bump(id,from,to);
// 侧向在相同台阶上施压，独立检查两侧栏板。失败必须返回模型查找真实开口。
const links=get('primaryLinks'),corner=get('windSchoolWalk').group.userData.route.spur;
// 三条平行线逐级检查两个踏面接缝。脚尖提前命中连续斜托板会抬高下一物理帧的脚点。
const contacts={probes:0,stages:0,highestError:0,frames:[]};
for(const [name,q]of Object.entries(links.stairs)){
 if(!name.startsWith('小学部'))continue;
 for(let j=0;j<q.count;j++){
  contacts.stages++;
  for(const fraction of [.001,.012,.50,.988,.999])for(const offset of [-.52,0,.52]){
   const t=(j+fraction)/q.count;
   const x=q.axis==='x'?q.x0+(q.x1-q.x0)*t:q.x+offset;
   const z=q.axis==='x'?q.z+offset:q.z0+(q.z1-q.z0)*t;
   const h=q.high-j*q.rise;
   const error=Math.abs(world.support(x,z,h+.058,h-.105)-h);
   contacts.probes++;contacts.highestError=Math.max(contacts.highestError,error);
   fail(error<.0002,name,'踏面不是支撑面',j,fraction,offset,error);
  }
 }
}
// 原南梯 1002 帧已是平地，1556 帧在现存上跑。两处按当前落脚面重放。
for(const [frame,y,a,b]of [[1002,get('CAMPUS_PLAN.primary.paving'),38.54626861105,38.46835816195],[1556,8.12476190476,16.45013857207,16.37253461039]]){
 const actor=world.createBody(V(frame===1002?-99.68006:links.stairs['小学部南梯上段'].x,y,a));
 for(const dz of [-.04,b-a+.04])world.move(actor,0,dz,-dz/4);
 const drift=Math.abs(actor.position.y-y);
 contacts.frames.push({frame,expected:y,feet:actor.position.toArray(),drift});
 fail(actor.grounded&&drift<.0001,'南梯踏面复验',frame,drift);
}
assert(contacts.stages===132&&contacts.probes===1980);
report.contact=contacts;
for(const [id,d]of Object.entries(links.stairs)){
 if(!id.startsWith('小学部'))continue;
 const alongX=d.axis==='x',length=d.count;
 for(let j=1;j<length-1;j++){
  const t=(j+.5)/length,y=d.high-j*d.rise;
  const a=alongX?V(d.x0+(d.x1-d.x0)*t,y,d.z):V(d.x,y,d.z0+(d.z1-d.z0)*t);
  for(const sign of [-1,1]){
    const axis=alongX?V(0,0,sign):V(sign,0,0);
    bump(id+' '+j+' '+sign,a,a.clone().addScaledVector(axis,d.width*.5+.51));
  }
 }
}
// 直梯沿白栏实长逐级向两边顶。栏后外露的彩阶另做横向进出检查。
assert.equal(corner.count,26);
assert(Math.abs(corner.footX+112.014)<.001&&Math.abs(corner.topX+104.154)<.001);
assert(Math.abs(corner.lastRun-.46)<1e-9&&Math.abs(corner.clearWidth-3.72)<.001);
const fenceEnd=corner.rampEnd+corner.toeRun;
let guarded=0;
for(let j=1;j<corner.count;j++){
 const x=corner.topX-(j+.5)*corner.run,y=corner.top-j*corner.stepH;
 if(x<=fenceEnd)continue;
 for(const sign of [-1,1])bump('转角直梯 '+j+' '+sign,V(x,y,corner.z),V(x,y,corner.z+(corner.width/2+.55)*sign));
 guarded++;
}
assert.equal(guarded,22);
for(const side of [-1,1])for(const offset of [.04,.095,.155,.20]){
 const x=corner.footX+offset,z=corner.z;
 const low=V(x,corner.bottom,z+side*(corner.width/2+.72));
 const high=V(x,corner.bottom+corner.stepH,z);
 follow('直梯彩阶侧向 '+side+' '+offset,[low,high],1,2.2);
}
// 两根正面柱必须挡人，彩阶上端与底部横穿路线另验。
// 梁下净空以实际网格顶/底面反向射线核对，不能只取模型传入的标高。
for(const [x,z] of [[-106.435,44.51],[-111.035,44.21]]){
 bump('直梯前方柱 '+x,V(x,corner.bottom,z-1.6),V(x,corner.bottom,z+.65));
}
follow('直梯白梁前通道',[V(-102.82,corner.bottom,43.42),V(-112.87,corner.bottom,43.42)],0,2.75);
const underRail=[];
get('windSchoolWalk').group.traverse(o=>{
 if(o.isMesh&&(o.name==='小学部斜连廊下挂边梁'||o.userData.parts?.some(p=>p.name==='小学部斜连廊下挂边梁')))underRail.push(o);
});
let minClear=Infinity;
for(const dz of [-1,0,1]){
 const x=-111.035,z=corner.z+dz,y=world.support(x,z,-3.3,corner.bottom-.05);
 const hits=new T.Raycaster(V(x,y+.01,z),V(0,1,0),0,6).intersectObjects(underRail,false);
 assert(Number.isFinite(y)&&hits.length>0,'楼梯或梁底缺失');
 minClear=Math.min(minClear,hits[0].point.y-y);
}
assert(minClear>2.2&&minClear<4.5);
report.stairClearance=minClear;
for(const x of [-103.14,-104.58,-105.88]){
 follow('直梯高侧穿底 '+x,[V(x,corner.bottom,44.13),V(x,corner.bottom,48.04)],0,2.4);
}
for(const k of [0,1])for(let j=1;j<report.layout.flight-1;j++){
 const {run,rise,flight,stairX,half}=report.layout;
 const v=-13.89+k*(run*flight+1.872)+(j+.5)*run;
 const y=(k?half:plan.street)+rise*(j+1);
 for(const sign of [-1,1])bump('夹层上场梯 '+k+' '+j+' '+sign,C.world(stairX,y,v),C.world(stairX+1.67*sign,y,v));
}
for(const [key,arr]of [['北口',links.routes.northDoor],['南口',links.routes.southDoor]]){
 for(const side of [-.45,.45]){
  const v=V(0,0,side);
  follow(key+'偏移 '+side,[arr[0].clone().add(v),arr[1].clone().add(v)],0,3.2);
 }
}
const high=links.routes.hall.at(-1);
for(const dx of [-.84,0,.84])bump('旧梯临空边 '+dx,high.clone().add(V(dx,0,.64)),high.clone().add(V(dx,0,-1.48)));
const parts={};
C.group.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;
 for(const e of o.userData.parts||[o])parts[e.name]=(parts[e.name]||0)+1;
});
assert.equal(parts['夹层深色圆灯罩'],120);assert.equal(parts['夹层圆灯底面'],120);
assert(parts['夹层边窗玻璃']>=36&&parts['临长楼红色带板']===6);
assert.equal(parts['上场临小场细格网'],2);
assert.equal(parts['上场梯头支柱'],2);
assert.equal(parts['西场侧梯踏步'],42);assert.equal(parts['夹层临场长廊柱'],7);
for(const [label,count]of [['下场共柱',6],['下场端线',4],['上场',6]]){
 for(const part of ['透明背板','篮圈','篮网'])assert.equal(parts[label+part],count);
}
assert.equal(parts['夹层入口宽阶'],18);assert.equal(report.layout.rises,9);
assert.equal(parts['宽阶侧路收边墙'],4);
assert.deepEqual(Array.from(report.layout.mouths,r=>Array.from(r)),[[-5.956,-3.66],[.234,2.664]]);
assert(Math.abs(report.layout.entryTop-28.62)<.00001);
assert.equal(parts['夹层下场门廊地坪'],2);
assert.equal(parts['下场靠墙双桶'],2);
assert.equal(parts['下场角部薄雨顶'],1);
assert.equal(parts['夹层门廊背墙'],2);
for(const [l,r,d] of plan.niches){
 const m=(l+r)/2;
 for(let z=plan.north-d+.43;z<plan.north+.51;z+=.11){
  const p=C.world(m,plan.lower,z);
  assert(plan.inside(p.x,p.z)&&get('belowSportsDeck')(p.x,p.z),'下场门口相机高度');
  assert(Math.abs(world.support(p.x,p.z,-5.93,-6.32)-plan.lower)<.008);
 }
 const p=C.world(m,plan.lower,plan.north-d-.25);assert(!plan.inside(p.x,p.z));
}
assert.equal(parts['下场承重圆柱'],5);assert.equal(parts['夹层临跑道小砖方柱'],11);
assert.equal(scene.getObjectByName('夹层下场绿色面层').position.y,plan.lower);
assert.equal(scene.getObjectByName('并列球场面层').position.y,plan.upper);
for(let x=-26;x<26;x+=1.5)for(let z=-14;z<15;z+=1.5){
 const p=C.world(x,0,z);
 assert(plan.inside(p.x,p.z)&&get('belowSportsDeck')(p.x,p.z));
 fail(Math.abs(world.support(p.x,p.z,-5.93,-6.32)-plan.lower)<.033,'地坪缺失',x,z);
}
// 三列连续测脚下高度并向上取相交面。测廊面、廊底、檐下横托，不以配置里的标高代替实际相交。
const profile=report.layout.gallery,{spans,deck}=profile;
assert.equal(spans.length,4);assert.equal(deck[1],deck[2]);assert.equal(deck[1],report.layout.half);
assert(deck[3]-deck[0]>1.95&&deck[3]-deck[0]<2.2);
const upRay=new T.Raycaster(),above=[],below=[];
C.group.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;
 if(o.name==='夹层侧廊承重板')below.push(o);
 if(o.name==='夹层临路薄檐'||o.userData.parts?.some(p=>p.name==='夹层檐口横托'))above.push(o);
});
assert.equal(below.length,1);assert(above.length>1);
const heightAt=z=>deck[1]+(z<spans[1]?z-spans[1]:z>spans[2]?z-spans[2]:0)*.055;
const samples={walk:0,under:0,minHead:99,minUnder:99,error:0};
for(const u of [28.85,29.025,29.2])for(let j=0;j<=196;j++){
 const z=-19.7+.199*j;
 for(const deckPass of [true,false]){
  const y=deckPass?heightAt(z):plan.street,p=C.world(u,y,z);
  const y0=world.support(p.x,p.z,y+.05,y-.12);
  fail(Number.isFinite(y0)&&Math.abs(y-y0)<.002,'廊板支承',u,z,y,y0);
  samples.error=Math.max(samples.error,Math.abs(y-y0));
  upRay.set(p,V(0,1,0));
  const first=upRay.intersectObjects(deckPass?above:below,false)[0];
  fail(first&&first.distance>2.22,'横廊净空',u,z,deckPass,first?.distance);
  const field=deckPass?'minHead':'minUnder';
  samples[field]=Math.min(samples[field],first?.distance??0);
  samples[deckPass?'walk':'under']++;
 }
}
report.gallery=samples;
for(const z of [-18.4,-11.1,-2.5,6,15.25])for(const s of [-1,1]){
 const from=C.world(29.025,heightAt(z),z);
 bump('坡廊侧推 '+z+' '+s,from,C.world(29.025+s*1.27,from.y,z));
}
if(process.argv[3])fs.writeFileSync(path.resolve(process.argv[3]),JSON.stringify(report,null,1)+'\n');
assert.equal(hash(),report.app);
console.log('夹层往返',report.routes.length,'碰撞',report.barriers.length,'异常',report.issues.length);
if(report.issues.length){console.log(JSON.stringify(report.issues.slice(0,6)));process.exitCode=1;}
