/* 对最终模型量取步道、断面和实体阻挡。用原行走胶囊，不以摄像机飞行替代。 */
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');

const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[3]||path.join(__dirname,'..')),out=path.join(root,'campus-review/wind-route');
const {THREE:T,scene,get}=require(path.join(root,'tools/load-scene.cjs'))(path.join(root,require(path.join(root,'src/manifest.json')).entry));
const world=get('createWalkingWorld()'),P=get('CAMPUS_PLAN'),grid=get('WIND_GRID'),ps=get('primaryLinks.routes'),W=get('windSchoolWalk');
const V=(...a)=>new T.Vector3(...a),point=v=>v.toArray().map(r),r=n=>+n.toFixed(4);

const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const app=digest(path.join(root,'dist/campus.js'));
const result={app,capsule:[world.radius,world.height,world.stepHeight],routes:[],limits:[],clear:[],errors:[]};
const check=(v,...info)=>{if(!v)result.errors.push(info);};
function walk(label,list,speed,stop=false){
  const body=world.createBody(list[0]),p=body.position;
  let peak=0,drops=0,rises=0,air=0,height=0,error=0,ticks=0,drift=0,total=0,free=0;
  const foot=world.support(p.x,p.z,p.y+.18,p.y-.31);
  check(Number.isFinite(foot),label,'无支撑',point(p));
  if(!Number.isFinite(foot))return;
  p.y=foot;
  world.resolve(p);check(p.distanceTo(list[0])<.047,label,'起点偏移',point(p));
  const dests=stop?list.slice(1):[...list.slice(1),...list.slice(0,-1).reverse()];
  for(const q of dests){
    let max=Math.ceil(p.distanceTo(q)/(speed*.01))+32;
    for(let i=0;i<max;i++){
      const d=q.clone().sub(p).setY(0);if(d.length()<.001)break;
      const a=p.clone();d.setLength(Math.min(d.length(),speed*.01));world.move(body,d.x,d.z,.01);
      ticks++;if(!body.grounded)air++;
      const dy=p.y-a.y;if(dy>.11)rises++;if(dy<-.11)drops++;peak=Math.max(peak,Math.abs(dy));
      const moved=Math.hypot(p.x-a.x,p.z-a.z);
      drift=Math.max(drift,Math.abs(moved-d.length()));total+=moved;
      if(stop&&moved<.00001)break;
      if(!stop&&ticks%5===1){
        // 原碰撞体的支撑面与已解析位置再次比对。
        const foot=world.support(p.x,p.z,p.y+.03,p.y-.225);
        if(!Number.isFinite(foot))free++;
      }
    }
    error=Math.max(error,Math.hypot(q.x-p.x,q.z-p.z));height=Math.max(height,Math.abs(p.y-q.y));
  }
  const row={label,speed,air,free,ticks,rises,drops,total:r(total),drift:r(drift),peak:r(peak),height:r(height),error:r(error),start:point(list[0]),end:point(p)};
  if(stop){
    const advance=p.distanceTo(list[0]);check(advance>.06&&error>.39&&!air&&height<.04&&peak<.045,'阻挡',row);
    result.limits.push(row);
  }else{
    check(!free&&!air&&peak<.216&&error<.015&&height<.046&&drift<.015&&drops===rises,'走线',row);
    result.routes.push(row);
  }
}
const M=grid.tracks;
const notice=[[-43.72,.14,46.69],[-43.72,.14,49.234],[-44.339,.169,51.076],[-44.339,.029,61.79],[-44.339,-.02,66.617],[-44.339,-.02,69.98]];
for(const speed of [4,8]){
  const road=(name,...list)=>walk(name,list.map(q=>V(...q)),speed);
  const stop=(name,a,b)=>walk(name,[V(...a),V(...b)],speed,true);
  walk('大场下阶至小学部二楼回廊',W.route,speed);
  road('大场外圈经公告棚至外梯前',...notice);
  for(const z of [55.96,60.12]){
    const y=x=>world.support(x,z,.28,-.04);
    stop('公告栏前侧 '+z,[-44.67,y(-44.67),z],[-46,y(-45.31),z]);
  }
  for(const dx of [-1.18,1.18]){
    const section=W.route.slice(0,7).map(p=>p.clone().add(V(0,0,dx)));
    walk(dx<0?'小路右侧':'小路左侧',section,speed);
  }
  for(const [id,pts]of Object.entries(ps))walk(id,pts,speed);
  for(let i=0;i<5;i++)for(const [k,[,,first,width]] of M.entries()){
    const x=first+(i+.5)*width;
    road((k?'东':'西')+'直道 '+(i+1),[x,.06,-98],[x,.06,30]);
  }
  for(const [i,z]of grid.courts.entries()){
    road('横穿球区 '+(i+1),[-89,.06,z-1.52],[-55,.06,z-1.52]);
    stop('篮架背座 '+(i+1),[-89,.06,z],[-85.79,.06,z]);
  }
  road('室内越过羽毛球线',[-84,.06,-84.5],[-61,.06,-84.5]);
  road('东侧主场栏杆开口',[-43.71,.14,0],[-46,.091,0],[-70,.06,0],[-89,.06,0]);
  road('西北边门',[-89,.06,-103.4],[-96.76,.058,-103.4],[-99.42,-.02,-103.4]);
  for(const z of [-60.5,-27.44])road('东面另两处入口 '+z,[z<-50?-41.18:-43.71,.14,z],[-46,.091,z],[-54,.06,z]);
  road('下穿路北向',[-82,-5.4,67],[-82,-5.4,-53]);
  road('下穿路南向',[-71,-5.4,-25],[-71,-5.4,68]);
  for(const x of [-52,-68,-91]){
    stop('北侧半墙 '+x,[x,W.level(x),46.69],[x,W.level(x),43.9]);
    stop('南侧半墙 '+x,[x,W.level(x),46.69],[x,W.level(x),49.6]);
  }
  walk('拐角直梯',W.direct,speed);
  road('原短栏位置须贯通',[-99.5,-1.52,47.98],[-103.5,-1.52,47.98]);
  for(const sign of [-1,1])stop('直梯口侧栏 '+sign,[-103.5,-1.52,46.69],[-103.5,-1.52,46.69+sign*2.44]);
  const p=W.route.at(-1);
  stop('小学部二楼临场栏板',p.toArray(),[p.x,p.y,p.z-3]);
  stop('小学部二楼校舍墙面',p.toArray(),[p.x,p.y,p.z+3]);
  stop('西侧腰墙与围网',[-94.23,.06,1.51],[-96.5,.06,1.51]);
  stop('东侧场边护栏',[-46.51,.091,5.48],[-44.59,.091,5.48]);
  stop('横梁承重柱',[-82,.06,grid.axis[8]],[-85.27,.06,grid.axis[8]]);
}
// 包围盒粗筛后在构件自身坐标下求交。步道每 5 cm 量净高，另复核桥下实际路面。
const ray=new T.Ray(),dir=V(0,1,0),vec=V(),a=V(),b=V(),c=V(),hit=V(),pieces=[];
const filter=new T.Box3(V(-127,-5.45,40),V(-43,8,71)),index=new Map();
function key(x,z){return Math.floor(x/2)*10000+Math.floor(z/2);}
scene.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch||o.userData.noCollision||o.material?.isShaderMaterial)return;
 for(let p=o;p;p=p.parent)if(!p.visible||p.userData.comparisonOnly)return;
 const geo=o.userData.collisionGeometry||o.geometry;
 if(!geo.boundingBox)geo.computeBoundingBox();
 const inst=new T.Matrix4();
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
  const user=o.userData.parts?.[i]||o.userData, name=user.name||o.name;
  if(user.noCollision||/投影|阴影|人群|学生|行人|内湖/.test(name))continue;
  const m=o.matrixWorld.clone();if(o.isInstancedMesh){o.getMatrixAt(i,inst);m.multiply(inst);}
  const box=geo.boundingBox.clone().applyMatrix4(m);
  if(!filter.intersectsBox(box)||box.max.x-box.min.x>400)continue;
  const item={box,m,geo,name};pieces.push(item);
  for(let u=Math.floor(box.min.x/2);u<=Math.floor(box.max.x/2);u++)for(let v=Math.floor(box.min.z/2);v<=Math.floor(box.max.z/2);v++){
    const k=u*10000+v;if(!index.has(k))index.set(k,[]);index.get(k).push(item);
  }
 }
});
function ceiling(p){
  const e=p.clone().addScaledVector(dir,.028);
  let y=8,label=null;
  for(const obj of index.get(key(p.x,p.z))||[]){
   const {geo,m,box,name}=obj;
   if(p.x<box.min.x||p.x>box.max.x||p.z<box.min.z||p.z>box.max.z||box.min.y>p.y+y||box.max.y<e.y)continue;
   obj.inv??=m.clone().invert();ray.set(e,dir);ray.applyMatrix4(obj.inv);
   if(!ray.intersectBox(geo.boundingBox,hit))continue;
   const record=()=>{const dy=vec.copy(hit).applyMatrix4(m).y-p.y;if(dy<y){y=dy;label=name;}};
   if(geo.type==='BoxGeometry'){record();continue;}
   const pos=geo.attributes.position,ix=geo.index;
   for(let j=0;j<(ix?ix.count:pos.count);j+=3){
     for(const [k,v]of [a,b,c].entries())v.fromBufferAttribute(pos,ix?ix.getX(j+k):j+k);
     if(ray.intersectTriangle(a,b,c,false,hit))record();
   }
  }
  return {y,label};
}
function sample(label,pts,min){
 let lowest=Infinity,where=null,part=null,samples=0;
 for(let k=0;k<pts.length-1;k++){
   const p=pts[k],q=pts[k+1],n=Math.ceil(p.distanceTo(q)/.05);
   for(let i=0;i<=n;i++){
    const t=p.clone().lerp(q,i/n);
    const y=world.support(t.x,t.z,t.y+.255,t.y-.355);
    if(!Number.isFinite(y)){check(false,label,'射线脚下悬空',point(t));break;}
    t.y=y;
    const conf=ceiling(t);samples++;
    if(conf.y<lowest){lowest=conf.y;where=point(t);part=conf.label;}
   }
 }
 const row={label,lowest:r(lowest),where,part,samples};result.clear.push(row);
 check(lowest>min,'净空',row);
}
const route=W.route;
sample('白边至公告棚下和外梯前',notice.map(p=>V(...p)),2.85);
sample('从入口平台至转角',route.slice(2,7),1.97);
sample('转折至教学楼二楼',route.slice(6),1.97);
for(const offset of [-1.18,1.18])sample('直段横移 '+offset,route.slice(2,7).map(v=>v.clone().add(V(0,0,offset))),1.97);
for(const x of [-82,-71])sample('桥下车道 '+x,[V(x,-5.4,41),V(x,-5.4,54)],3.48);
sample('转角直梯至小场',W.direct.slice(6,11),1.97);
sample('入口两个踏面',W.group.userData.route.steps.map(p=>V(...p)),1.97);
const file=process.argv[2]||path.join(out,'collision.json');
fs.writeFileSync(file,JSON.stringify(result,null,1)+'\n');
console.log(result.routes.length,'routes',result.limits.length,'barriers',result.clear.map(t=>t.lowest),result.errors.length,'issues');
if(result.errors.length)console.log(result.errors.slice(0,6));
assert.equal(app,digest(path.join(root,'dist/campus.js')));assert.equal(result.errors.length,0);
