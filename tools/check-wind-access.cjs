/* 按场馆内外的实际构件检查坡面、两条侧梯、桥头和两侧直道。校验不读取现场媒体。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {THREE:T,scene,get}=require('./load-scene.cjs')(path.join(root,require(path.join(root,'src/manifest.json')).entry));
const H=get('WIND_GRID'),G=get('CAMPUS_PLAN'),W=get('windSchoolWalk'),links=get('primaryLinks'),world=get('createWalkingWorld()');
const totals={},names=['西道贴砖边柱','直道上方白色横梁','风雨场圆管蓝立柱','室内篮球透明有机板','室内红白篮网','小学部小路入口踏步','小学部二楼走廊承重板','小路横梁'];
scene.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;
 for(const p of o.userData.parts||[o])if(names.includes(p.name))totals[p.name]=(totals[p.name]||0)+1;
});
assert.deepEqual(names.map(k=>totals[k]),[35,70,12,12,12,2,1,11]);
// 只按真实网格读取窗洞边框、贴墙细柱、跑道侧牌面。不能让对得上的窗角落在柱子背后。
const structural=['贴墙窄窗间柱','西道贴砖边柱','近墙红褐窗框','近墙灰色窗框','东侧直道近柱红牌','直道红牌浅色圆标','直道圆标深色内带','直道牌面浅字色带'];
const result=Object.fromEntries(structural.map(s=>[s,[]])),m=new T.Matrix4();
const frame=scene.getObjectByName('风雨场实拍柱网与梁板');
frame.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
  const n=o.userData.parts?.[i]?.name??o.name;
  if(!structural.includes(n))continue;
  if(o.isInstancedMesh){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);}else m.copy(o.matrixWorld);
  o.geometry.computeBoundingBox();
  result[n].push(o.geometry.boundingBox.clone().applyMatrix4(m));
 }
});
assert.deepEqual(structural.slice(1).map(n=>result[n].length),[35,2,1,2,2,2,8]);
const jambs=result['贴墙窄窗间柱'],center=q=>q.getCenter(new T.Vector3());
for(const z of [-68.12,-72.12]){
 const posts=jambs.filter(q=>Math.abs(center(q).z-z)<.005);
 assert.equal(posts.length,1);assert(posts[0].min.y<H.base);
 const face=posts[0].max.x;
 assert(face>-95.4&&face<-95.34,'细柱突出半墙太多');
}
for(const c of result['西道贴砖边柱'])assert(H.axis.some(z=>Math.abs(center(c).z-z)<.002));
assert.deepEqual(result['近墙红褐窗框'].map(q=>Math.round(center(q).z*100)).sort((a,b)=>a-b),[-6849,-6258]);
const grey=result['近墙灰色窗框'][0],gc=center(grey);
assert(Math.abs(gc.z+78.55)<.005);
let sight=0;
for(const start of [[-88.516,1.614,-65.049],[-88.543,1.604,-65.096],[-88.133,1.609,-65.217]]){
 const eye=new T.Vector3(...start);
 for(const dx of [-.29,0,.29])for(const dy of [-.45,0,.45]){
  const target=gc.clone().add(new T.Vector3(0,dy,dx));
  const ray=new T.Ray(eye,target.clone().sub(eye).normalize());
  for(const col of [...jambs,...result['西道贴砖边柱']]){
   const hit=ray.intersectBox(col,new T.Vector3());
   assert(!hit||hit.distanceTo(eye)>target.distanceTo(eye),'灰窗被遮挡 '+[start,dx,dy,center(col).toArray()]);
  }
  sight++;
 }
}
assert.equal(sight,27);
// 两个相反的机位透过同一跨。检查近柱位置和两樘红窗的上半开口，不可被横向柱距吞没。
const nearWindow=jambs.filter(b=>Math.abs(center(b).z+64.10)<.005);
assert.equal(nearWindow.length,1);assert(Math.abs(center(nearWindow[0]).x+95.728)<.005);
assert(Math.abs(nearWindow[0].min.y-H.cap)<.001);
let redChecks=0;
for(const [pos,z]of [[[-88.81676,.13273,-58.90104],-68.49],[[-87.97933,1.23657,-71.42863],-62.58]]){
 const eye=new T.Vector3(...pos),frame=result['近墙红褐窗框'].find(b=>Math.abs(center(b).z-z)<.005);
 for(const dz of [-.25,0,.25]){
   const target=new T.Vector3(frame.max.x,frame.max.y-.105,z+dz);
   const ray=new T.Ray(eye,target.clone().sub(eye).normalize());
   for(const col of [...jambs,...result['西道贴砖边柱']]){
    const hit=ray.intersectBox(col,new T.Vector3());
    assert(!hit||hit.distanceTo(eye)>target.distanceTo(eye),'红窗被遮挡 '+[pos,z,dz,center(col).toArray()]);
   }
   const atWall=ray.at((-95.4-eye.x)/ray.direction.x,new T.Vector3());
   assert(atWall.y>H.cap&&atWall.y<H.lip);redChecks++;
 }
}
assert.equal(redChecks,6);
for(const sign of result['东侧直道近柱红牌']){
 const p=center(sign),s=sign.getSize(new T.Vector3());
 assert([6,8].some(i=>Math.abs(p.z-H.axis[i]-.012)<.001));
 assert(Math.abs(p.y-2.39)<.001&&Math.abs(s.z-.902)<.001&&Math.abs(s.y-.758)<.001&&p.x>H.front+.47);
}
console.log('贴墙细柱复查',sight+redChecks,'条视线，三扇外窗，两块朝跑道红牌。');
// 一张旧地面阴影片可能悬在下沉通道内。只在真实台面轮廓裁切，并保持外侧原 UV。
const shadowMap=get('softShadowTex'),clipShadow=get('clipSchoolPathShadow');
const shadows=scene.children.filter(q=>q.isMesh&&!q.isInstancedMesh&&q.material.map===shadowMap);
assert(shadows.length>0);
function above(mesh,x,z,y){
 const ray=new T.Raycaster(new T.Vector3(x,y+1.74,z),new T.Vector3(0,-1,0),0,1.74);
 return ray.intersectObject(mesh,false).length>0;
}
const testSheet=(x,z,w,h)=>{
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial());
 o.rotation.x=-Math.PI/2;o.position.set(x,.009,z);o.updateMatrixWorld();return o;
};
const dummy=testSheet(-171,57,147,20);
const pad=G.schoolPath.end;
const meta=dummy.geometry.parameters;
const samples=[];
for(let i=6;i<W.route.length;i++){
 const a=W.route[i-1],b=W.route[i],num=Math.ceil(a.distanceTo(b)/.035);
 for(let j=1;j<=num;j++){
  const p=a.clone().lerp(b,j/num);
  if(p.x>=G.schoolPath.exit)continue;
  for(const offset of [-.23,0,.23]){
   const v=new T.Vector3(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(offset);
   samples.push([p.x+v.x,p.z+v.z]);
  }
 }
}
const hits=sheet=>samples.reduce((s,[x,z])=>s+Number(above(sheet,x,z,pad)),0);
const previous=hits(dummy);
assert(previous>900,'未覆盖阴影与二楼接廊的交集');
assert.equal(clipShadow(dummy,W.shadowMasks,pad),true);
assert.equal(hits(dummy),0);assert(above(dummy,-171,57,pad));
for(const sheet of shadows)assert.equal(hits(sheet),0);
const position=dummy.geometry.attributes.position,uv=dummy.geometry.attributes.uv;
for(let i=0;i<position.count;i++){
 assert(Math.abs(uv.getX(i)-.5-position.getX(i)/meta.width)<.000002);
 assert(Math.abs(uv.getY(i)-.5-position.getY(i)/meta.height)<.000002);
}
const adjacent=testSheet(-146,15,22,96),untouched=adjacent.geometry;
assert.equal(clipShadow(adjacent,W.shadowMasks,pad),false);assert.equal(adjacent.geometry,untouched);
console.log('穿过二楼的阴影重叠复测',samples.length,'次，示例前后',previous,0,'实际残留 0。');
const starts=get('firstPerson.starts');
for(const k of [...Object.keys(W.starts),...Object.keys(links.starts)]){
 const p=starts[k][0],b=world.createBody(p);b.position.y=world.support(p.x,p.z,p.y+.21,p.y-.30);world.resolve(b.position);
 assert(b.position.distanceTo(p)<.04,k+' 落点异常');
}
const vec=(...a)=>new T.Vector3(...a);
const hall=scene.getObjectByName('风雨操场单层空间与南端入口平台'),ends={};
hall.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;
 for(const q of o.userData.parts||[o])ends[q.name]=(ends[q.name]||0)+1;
});
for(const k of ['南端局部平台实体踏步','南端楼梯栏杆立柱','南端局部平台楼梯扶手','南端斜梯外缘贴砖栏板'])assert.equal(ends[k]||0,0,k);
assert.equal(ends['南端平台北缘连续栏杆'],2);
const nDoor=links.routes.northDoor,down=links.stairs['小学部北梯落地段'];
for(const [name,stair]of Object.entries(links.stairs)){
  assert(stair.run>world.radius+.005&&stair.rise<.20,name+' 超过单级足底接触范围');
}
assert.equal(down.axis,'x');assert.equal(down.z,-45.13);
assert(down.x1<down.x0&&nDoor[0].x>down.x0&&down.x1>nDoor[2].x);
assert(Math.abs(nDoor[0].z-down.z)<.001&&nDoor[2].z===down.z);
assert.deepEqual(['上段','下段','落地段'].map(part=>links.stairs['小学部北梯'+part].count),[20,32,28]);
const lower=links.stairs['小学部南梯下段'];
assert.deepEqual(['上段','下段'].map(part=>links.stairs['小学部南梯'+part].count),[21,31]);
assert(lower.z1>lower.z0&&lower.width>links.stairs['小学部南梯上段'].width);
assert(!('小学部南梯落地段' in links.stairs));
assert(!Object.keys(ends).some(k=>/^小学部南梯(落地段|小场转向平台|转角内衬墙|转角止步栏板|转角栏板压顶)/.test(k)));
assert(Math.abs(links.routes.south.at(-1).y-.06)<.001);
assert.equal(links.routes.south.at(-1).x,links.routes.southDoor[0].x);
assert.equal(links.routes.southDoor.length,2);
assert.equal(W.group.userData.route.spur.count,26);
for(const x of [-51.93,-51,-50.07]){
 const body=world.createBody(vec(x,G.hall.mezzanineY,44.31));
 for(let j=0;j<58;j++)world.move(body,0,-.04,.01);
 assert(body.grounded&&body.position.z>43.22&&body.position.z<43.4,'平台栏杆没有挡住行人');
}
const routes=[];
function travel(label,points,levels){
 const b=world.createBody(points[0]),p=b.position;
 p.y=world.support(p.x,p.z,p.y+.14,p.y-.30);world.resolve(p);
 assert(p.distanceTo(points[0])<.045,label+' 起步偏移');
 let up=0,down=0,ticks=0,slip=0,peak=0;
 for(const q of [...points.slice(1),...points.slice(0,-1).reverse()]){
  const gap=()=>Math.hypot(q.x-p.x,q.z-p.z),m=Math.ceil(gap()/.04)+32;
  for(let i=0;i<m&&gap()>.001;i++){
    const a=p.clone(),d=Math.min(.04,gap()),k=d/gap();
    world.move(b,(q.x-p.x)*k,(q.z-p.z)*k,.01);
    assert(b.grounded,label+' 离地');ticks++;
    const dy=p.y-a.y;if(dy>.11)up++;if(dy<-.11)down++;
    peak=Math.max(peak,Math.abs(dy));slip=Math.max(slip,Math.abs(Math.hypot(p.x-a.x,p.z-a.z)-d));
  }
  assert(gap()<.014&&Math.abs(q.y-p.y)<.046,label+' 接缝异常 '+[p.toArray(),q.toArray()]);
 }
 assert(slip<.016&&peak<.22&&up===levels&&down===levels,label+' 运动异常 '+[slip,peak,up,down]);
 routes.push({label,up,down,slip,peak,ticks});
}
assert.equal(H.tracks.length,2);assert.equal(G.primary.surface,-4.92);
assert.equal(W.route.at(-1).y,G.primary.surface+3.4);
assert(Math.abs(W.route.at(-1).x+122.413)<.002);
travel('弯道至小学部二楼',[vec(-38,.14,G.schoolPath.z),...W.route],2);
travel('弯道经直梯到小场',W.direct,28);
// 两条偏移线起步点设在真正直梯的顶级前沿，避免从二楼转角的门垛里出发。
const corner=W.group.userData.route.spur;
for(const offset of [-1.45,-.66,.66,1.45]){
 const z=corner.z+offset;
 travel('小路直梯偏移 '+offset,[vec(corner.topX+.72,corner.top,z),vec(corner.footX-.74,corner.bottom,z)],26);
}
travel('转角直梯下方横向穿行',[vec(-103.14,G.primary.paving,44.18),vec(-103.14,G.primary.paving,48.1)],0);
travel('篮球区实际转向路线',[W.starts['wind-court'][0],vec(-81.59,.06,22.5),vec(-72,.06,22.5),vec(-72,.06,-84.5)],0);
for(const off of [-1.18,1.18])travel('沿墙 '+off,W.route.slice(0,7).map(q=>q.clone().add(vec(0,0,off))),2);
for(const x of [-82,-71])travel('桥下 '+x,[vec(x,-5.4,-95),vec(x,-5.4,49)],0);
for(const [k,n]of Object.entries({north:80,south:52,northDoor:28,southDoor:0,gate:50,lobby:50,hall:0,apron:0,ramp:0}))
 travel(k,links.routes[k],n);
for(const [i,[,,line,w]]of H.tracks.entries())for(let k=0;k<5;k++){
 const x=line+(k+.5)*w;travel((i?'东':'西')+(k+1),[vec(x,.06,-96),vec(x,.06,28)],0);
}
let stops=0;
for(const z of H.courts){
 travel('横过两侧直道 '+z,[vec(-89,.06,z-1.52),vec(-55,.06,z-1.52)],0);
 for(const s of [-1,1]){
  const x=s<0?-89:-55,b=world.createBody(vec(x,.06,z));
  for(let k=0;k<85;k++)world.move(b,-s*.04,0,.01);
  assert(b.grounded&&Math.abs(b.position.x-x)<3.2&&Math.abs(b.position.x-x)>.42,'架座阻挡 '+[x,z,b.position.x]);stops++;
 }
}
// 沿墙窄边道正反各走一遍，防止低处柱脚把红窗到灰窗的直路堵死。
travel('红窗至灰窗边道',[vec(-94.88,.06,-61.68),vec(-94.88,.06,-81.52)],0);
assert.equal(routes.length,38);assert.equal(stops,12);
console.log('风雨操场和小路',routes.length,'组往返',stops,'处架座',routes.reduce((a,v)=>a+v.ticks,0),'步行更新。');
