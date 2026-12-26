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
for(let u=22.3;u<28.34;u+=.25)for(let i=0;i<77;i++)list.push(at(u,6.6-i*.25));
checkPoints('馆右短坡及两端',list);
for(const speed of [2.25,4,7])for(const hz of [30,60,144])for(const n of [22.81,A.alley,27.39]){
 const pts=[6.9,A.bend,0,A.foot,-12.47].map(v=>at(n,v));
 walk('坡 '+n,pts,0,speed,hz);
}
walk('接至弯道',C.routes.ramp,0);
checkPoints('原长坡范围内的平路',Array.from({length:65},(_,i)=>V(-146+.5*i,-4.945,-44.4)));
walk('馆侧短边沿跑道',[V(-145,-4.945,-44.4),V(-114,-4.945,-44.4)],0);
block('体育馆墙脚',at(24,0),at(19,0));
block('教学楼沿街面',at(24,7.5),at(33,7.5));
const poolAt=(s,k,r=13.37)=>{const a=.34+(Math.PI-.68)*k/11;return at(s*r*Math.sin(a),A.pool+r*Math.cos(a));};
const way=(side,r)=>[at(0,90.73),at(0,83.41),at(0,68.42),at(0,50.29),
  ...Array.from({length:12},(_,i)=>poolAt(side,i,r)),at(0,13.57),at(0,3.12,1.55)];
for(const s of [-1,1]){
  for(const r of [11.73,13.37,14.52])for(const v of [2.6,4,7])walk('环池 '+s+' '+r,way(s,r),10,v,45);
  for(let j=0;j<12;j++){
    block('花槽 '+s+' '+j,poolAt(s,j,11.81),poolAt(s,j,7.26));
  }
  for(const v of [48.81,61.33,76.187])block('主路花箱 '+s+' '+v,at(s*1.84,v),at(s*5.083,v));
}
// 由体育馆经内侧开口进入，向左右各走半环，还原路返回。碰撞基准来自实际铺装。
const ringVia=side=>{
 const pts=[at(0,13.57),at(0,17.49),at(0,20.385,.311)];
 for(let i=1;i<=32;i++){
  const t=Math.PI*(32-i)/32;
  if(Math.min(Math.abs(t-2.125),Math.abs(t-2.2325))<.065)continue;
  const h=t>=2.2325?.311:t>=2.125?.163:.015;
  pts.push(at(side*7.975*Math.sin(t),28.36+7.975*Math.cos(t),h));
 }
 return pts;
};
for(const s of [-1,1]){
 for(const hz of [30,60,144])for(const speed of [2.25,4,7])walk('环道 '+s,ringVia(s),4,speed,hz);
 for(let i=0;i<20;i++){
  const t=i*Math.PI/20,h=t>=2.2325?.311:t>=2.125?.163:.015;
  const point=r=>at(s*r*Math.sin(t),28.36+r*Math.cos(t),h);
  block('池内护栏 '+s+' '+i,point(7.975),point(6.41));
 }
}
checkPoints('池边走道',[-1,1].flatMap(s=>Array.from({length:300},(_,i)=>{
 const t=i*Math.PI/300,h=t>=2.2325?.311:t>=2.125?.163:.015;
 return at(s*7.975*Math.sin(t),28.36+7.975*Math.cos(t),h);
})));
checkPoints('校门至环池中心带',Array.from({length:9*90},(_,i)=>at((i%9-4)*.788,40.42+Math.floor(i/9)*.583)));
checkPoints('两侧绕池',Array.from({length:94},(_,i)=>{
  const t=2*Math.PI*i/94;return at(13.37*Math.sin(t),A.pool+13.37*Math.cos(t));
}));
assert.equal(scene.getObjectByName('圆池白石基座').geometry.parameters.radiusTop,9.73);
assert(Math.abs(scene.getObjectByName('圆池白石基座').position.z-28.36)<.001);
for(const s of [-1,1]){
  block('门柱基座 '+s,at(s*A.pillarAxis,87.66),at(s*A.pillarAxis,84.86));
  for(const u of [.05,1.89,3.263])walk('大门通行 '+s*u,[at(s*u,91.56),at(s*u,48.33)],0,5,50);
}
// 同一实体进入三个分支，再从门外候车区转回中轴。
walk('左支到笼式球场',[[0,13.57],[-13.66,13.58],[-20.87,13.22],[-24.13,10.35],[-24.68,-2.64],
  [-26.13,-5.28],[-30.79,-7.22]].map(a=>at(...a)),0);
walk('右支到跑道',[at(0,13.57),at(13.46,14.39),at(20.958,13.97),at(25.02,9.56),...C.routes.ramp.slice(1)],0);
walk('门前贴墙球架侧路',[[0,90.73],[0,82.1],[-5.34,81.96],[-7.13,81.68],[-7.38,79.97],[-7.44,39.87],
  [-13.54,36.95],[-13.93,45.85],[-13.39,61.51],[-13.41,66.24]].map(a=>at(...a)),0);
for(const v of [28.12,29.42,30.81]){
 walk('四五六年级门厅 '+v,[at(23.97,v),at(27.77,v),at(31.69,v,.29)],2);
}
block('门厅内侧',at(31.69,29.42,.29),at(34.81,29.42,.29));
for(const side of [-1,1]){
 walk('转入主门 '+side,[at(18.5*side,97.42+1.4*side),at(6.8*side,97.42+.52*side),
    ...[.3,.61,.95,1.26,Math.PI/2].map(k=>at(side*6.8*(1-Math.sin(k)),90.62+6.8*Math.cos(k))),at(0,78.56)],0);
}
walk('门外对向支路',[at(-.44,107),at(-.44,98.56),at(-.44,80.56)],0);
// 左中右 5 处在实际宽阶上逐级验证，门厅中间的通道不被双柱挡住。
for(const u of [-6.54,-2.73,0,2.73,6.54]){
 const q=at(u,10.21);
 const steps=[q];
 for(let k=0;k<10;k++){
   const v=9.23-(k+.5)*.455;
   const p=at(u,v);p.y=A.y0+.155*(k+1);// 只测实体。连续走时人的前脚会先接触下一阶。
   assert(Math.abs(pointHeight(p)-p.y)<.003,'前庭第 '+(k+1)+' 级 '+u);
 }
 const top=at(u,2.32);top.y=A.y0+1.55;steps.push(top);
 walk('宽阶 '+u,steps,10);
}
for(const s of [-1,1]){
 block('门廊方柱 '+s,at(s*3.748,4.968,1.55),at(s*3.748,3.17,1.55));
 block('池前分级花台 '+s,at(s*13.17,10.58),at(s*13.17,7.36));
}
// 1 号片侧向航拍，8、10、16 号片从网内、网外复核。用固定尺寸独立检查两扇开口。
const F=A.smallPitch;
function yard(x,z,level){
 const [u,w]=F.point(x,z);
 const y=level===undefined?A.grade(A.local(u,w)[1]):-4.945+level;
 return V(u,y,w);
}
const grass=(x,z)=>yard(x,z,.02);
assert.equal(F.stair.steps,18);
for(const offset of [-1.35,-.637,0,.645,1.368]){
 const z=14.482+offset;
 const pts=[grass(11.67,z),yard(15.2,z),yard(24.12,z,.151*18)];
 for(const speed of [2.9,4,6.98])walk('球场彩梯 '+offset,pts,18,speed,60);
 for(let i=0;i<18;i++){
   const p=yard(15.726+.309*(i+.5),z,.151*(i+1));
   issue(Math.abs(pointHeight(p)-p.y)<.0024,'彩梯第 '+(i+1)+' 级',precis(p),pointHeight(p));
 }
}
const before=[[0,13.57],[-13.66,13.58],[-20.87,13.22],[-24.13,10.35],[-24.68,-2.64],[-26.13,-5.28],[-30.79,-7.22]].map(a=>at(...a));
for(const k of [-.97,-.41,0,.422,1.009]){
 const through=[...before,yard(-14.861,20.111+k),grass(-12.393,20.111+k),grass(-3,8),grass(0,0),grass(12,14.3+k),
   yard(15.11,14.39+k),yard(24.213,14.382+k,.151*18)];
 for(const speed of [3.96,6.922])walk('馆左至彩阶 '+k,through,18,speed,50);
}
for(const side of [-1,1]){
 walk('球门前横穿 '+side,[grass(-11.18,19.846*side),grass(-.44,19.846*side),grass(10.827,19.846*side)],0,4);
 for(const x of [-9,-6,6,9])block('底线端网',grass(x,19.97*side),yard(x,24.81*side));
 for(const z of [-20.36,-14.06,-5.33,-2.17,3.11,7.82,10.95])block('球场边网',grass(11.38*side,z),yard(15.13*side,z));
 for(const x of [-2.46,2.46])block('球门立柱',grass(x,20.26*side),grass(x,22.796*side));
 block('球门背网',grass(0,20.26*side),grass(0,23.399*side));
 block('彩阶侧墙',yard(18.224,14.482,.151*9),yard(18.224,14.482+side*3.981,.151*9));
}
checkPoints('北侧球道及网内',Array.from({length:39*23},(_,i)=>grass(i%23-11,-19+Math.floor(i/23))));
for(const z of [13.43,14.371,15.623])block('彩阶廊内玻璃门',yard(24.06,z,2.718),yard(27.72,z,2.718));
// 图书馆双入口及侧向通行，独立用五度轴线，不依赖场景里临时摆放的检查点。
const library=(u,v)=>{
  const a=5*Math.PI/180,x=-212+Math.cos(a)*u+Math.sin(a)*v,z=-91+Math.cos(a)*v-Math.sin(a)*u;
  return V(x,A.grade(A.local(x,z)[1]),z);
};
for(const x of [-2.848,-1.31,0,1.455,2.964]){
  const axis=[library(x,16.409),library(x,11.238),library(x,9.301)];
  walk('图书馆连贯铺地 '+x,axis,0);block('正门玻璃 '+x,axis.at(-1),library(x,7.36));
}
for(const x of [4.968,5.63,6.536,7.52,8.71]){
  walk('图书馆侧檐下 '+x,[library(x,15.36),library(x,10.41),library(x,5.29)],0);
  block('侧廊内墙 '+x,library(x,6.97),library(x,3.73));
}
for(const z of [6.861,7.479,8.566]){
  walk('连棚树荫旁横穿 '+z,[library(5.94,z),library(10.68,z),library(15.819,z)],0);
}
for(const z of [14.82,15.31,16.412])walk('蓝椅前绕行 '+z,[library(6.54,z),library(17.184,z),library(22.91,z)],0);
for(const z of [15.61,16.27,17.127])walk('图书馆前棕榈道 '+z,[library(-25.45,z),library(-14.421,z),library(-.02,z)],0);
checkPoints('图书馆门廊下及外侧广场',Array.from({length:25*30},(_,i)=>library(-3.12+.26*(i%25),8.969+.266*Math.floor(i/25))));
checkPoints('侧廊横向出入口',Array.from({length:17*39},(_,i)=>library(4.812+.217*(i%17),5.249+.261*Math.floor(i/17))));
for(const x of [11.858,14.249,16.761,20.039,23.619]){
 block('东花台或长座 '+x,library(x,15.374),library(x,10.432));
}
// 馆内地面水平。下方地坪从广场向红道缓降，不能拿它给看台做落脚面。
const hall=(u,v,dy=0)=>{const q=at(u,v);q.y=A.y0+1.55+dy;return q;};
// 台前中央完整，正面顶住台基。左右端沿木梯横向上行，折回后再从门厅下广场。
for(const u of [-7.35,-1.844,0,1.846,7.35])block('台口正面 '+u,hall(u,-38.712),hall(u,-40.766));
for(const s of [-1,1])for(const u of [-1.844,0,1.846]){
 const v=-40.291+u*.207;
 const main=[at(u,13.57),hall(u,2.049),hall(u,-6.68),hall(u,-16.016),hall(u,-35.375),
   hall(s*10.58,-35.375),hall(s*10.58,-38.954),hall(s*12.946,-38.954),
   hall(s*12.946,v),hall(s*8.443,v,.99),hall(0,v,.99),hall(0,-45.25,.99)];
 for(const hz of [30,60,144])for(const speed of [2.25,4,7])walk('馆前至台侧 '+s+' '+u,main,16,speed,hz);
}
for(const s of [-1,1])for(let j=0;j<6;j++)for(const dz of [-.477,0,.477]){
 const p=hall(s*(9.95+.348*(5.5-j)),-40.291+dz,.165*(j+1));
 assert(Math.abs(pointHeight(p)-p.y)<.003,'舞台侧梯第 '+(j+1)+' 级 '+s);
}
for(const s of [-1,1]){
 for(const u of [3.554,5.34,7.27])block('门廊展板',hall(s*u,-1.347),hall(s*u,-4.577));
 block('展廊隔墙',hall(s*6.174,-.86),hall(s*9.626,-.86));
 block('内场支柱',hall(s*7.746,-14.93),hall(s*7.746,-11.21));
 block('舞台台基',hall(s*6.713,-38.455),hall(s*6.713,-42.614));
 for(const z of [-15.728,-16.3,-20.10,-25.451,-30.46,-33.814,-36.21])block('看台边',hall(s*10.065,z),hall(s*14.452,z));
 walk('台侧两扇门前 '+s,[hall(s*12.94,-39.464),hall(s*17.611,-39.464),hall(s*19.246,-39.464),hall(s*19.246,-41.166)],0);
 for(const z of [-14.37,-37.51]){
   for(const q of [-.52,-.257,0,.257,.52]){
     const way=[hall(s*10.537,z+q),hall(s*19.174,z+q,3.60)];
     for(const speed of [2.3,4.01,7])walk('看台阶道 '+s+' '+z+' '+q,way,20,speed,45);
   }
   for(let j=0;j<20;j++){
     const b=hall(s*(11.97+.334*(j+.5)),z,.18*(j+1));
     assert(Math.abs(pointHeight(b)-b.y)<.003,'看台第 '+(j+1)+' 级 '+s);
   }
 }
 walk('看台高位通道 '+s,[-14.086,-20.1,-30.46,-37.51,-38.082].map(z=>hall(s*19.172,z,3.60)),0);
 for(const z of [-16.138,-20.10,-25.451,-30.46,-35.614]){
   // 在以前推断的阶道正中逐排检查，避免把长板中段挖断。
   for(let j=0;j<10;j++){
     const p=hall(s*(11.97+.668*(j+.5)),z,.36*(j+1)+.055);
     assert(Math.abs(pointHeight(p)-p.y)<.003,'看台木座第 '+(j+1)+' 排 '+s);
   }
 }
 walk('木地板两侧通道 '+s,[hall(0,-14.37),hall(s*10.125,-14.37),hall(s*10.125,-38.076),hall(0,-38.076)],0);
}
checkPoints('馆内中场及浅色通道',Array.from({length:47*53},(_,i)=>hall((i%47-23)*.472,-13.744-.461*Math.floor(i/47))));
checkPoints('展廊与中门',Array.from({length:9*29},(_,i)=>hall((i%9-4)*.49,3.44-.562*Math.floor(i/9))));
const total=k=>data.walks.reduce((v,row)=>v+row[k],0);
data.summary={walks:data.walks.length,blockers:data.barriers.length,samples:data.heights.reduce((s,r)=>s+r.count,0),
  frames:total('frames'),air:total('air'),miss:total('miss'),drift:Math.max(...data.walks.map(r=>r.drift)),issues:data.issues.length};
assert.equal(app(),data.app);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(data,null,1)+'\n');
console.log(JSON.stringify(data.summary));if(data.issues.length){
 console.error(JSON.stringify(data.issues.slice(0,3)));process.exitCode=1;
}
