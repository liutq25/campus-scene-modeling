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
assert.deepEqual(names.map(k=>totals[k]),[35,70,12,12,12,6,1,11]);
const starts=get('firstPerson.starts');
for(const k of [...Object.keys(W.starts),...Object.keys(links.starts)]){
 const p=starts[k][0],b=world.createBody(p);b.position.y=world.support(p.x,p.z,p.y+.21,p.y-.30);world.resolve(b.position);
 assert(b.position.distanceTo(p)<.04,k+' 落点异常');
}
const vec=(...a)=>new T.Vector3(...a);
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
travel('弯道至小学部二楼',[vec(-38,.14,G.schoolPath.z),...W.route],6);
travel('篮球区实际转向路线',[W.starts['wind-court'][0],vec(-81.59,.06,22.5),vec(-72,.06,22.5),vec(-72,.06,-84.5)],0);
for(const off of [-1.18,1.18])travel('沿墙 '+off,W.route.slice(0,7).map(q=>q.clone().add(vec(0,0,off))),6);
for(const x of [-82,-71])travel('桥下 '+x,[vec(x,-5.4,-95),vec(x,-5.4,49)],0);
for(const [k,n]of Object.entries({north:80,south:80,northDoor:28,southDoor:28,gate:50,hall:26,ramp:0}))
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
assert.equal(routes.length,29);assert.equal(stops,12);
console.log('风雨操场和小路',routes.length,'组往返',stops,'处架座',routes.reduce((a,v)=>a+v.ticks,0),'步行更新。');
