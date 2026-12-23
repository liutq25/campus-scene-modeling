/* 从真实的夹层网格核查两处宽阶的踏面、上跨侧梯和横向边界。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const app=()=>createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const current=app();
const {scene,get,THREE:T}=require('./load-scene.cjs')(path.join(root,require(path.join(root,'src/manifest.json')).entry));
const world=get('createWalkingWorld()'),court=get('primaryCourt'),layout=court.group.userData.layout;
const vec=(...args)=>new T.Vector3(...args);
const report={app:current,openings:[],issues:[]};
const {mouths,entryTop,street,lower,rises,tread}=layout;
assert.equal(rises,9);assert.equal(mouths.length,2);
assert(Math.abs(street-lower-1.085)<.00001);
const check=(ok,...data)=>{if(!ok)report.issues.push(data)};
const ray=new T.Raycaster(),up=vec(0,1,0);
scene.updateMatrixWorld(true);
const surfaces=[];
court.group.traverse(o=>{
 if(!o.isMesh||o.userData.renderBatch)return;
 const box=new T.Box3().setFromObject(o);
 if(box.max.y<lower+.18)return;
 surfaces.push(o);
});
for(const [j,[a,b]]of mouths.entries()){
 const record={mouth:j===0?'north':'south',width:b-a,base:entryTop-rises*tread,points:0,blocked:0,
  minHead:Infinity,minPoint:[],openJoints:0,maxHeightError:0};
 const mid=(a+b)*.5;
 for(let i=0;i<rises;i++){
  const y=street-i*(street-lower)/rises;
  for(const f of [.005,.25,.50,.75,.995])for(const u of [.16,.33,.50,.67,.84]){
   const v=a+(b-a)*u,x=entryTop-(i+f)*tread;
   const p=court.world(x,y,v);
   const ground=world.support(p.x,p.z,y+.047,y-.092);
   const error=Math.abs(ground-y);
   check(error<.0002,record.mouth,i,'支承',f,u,ground,y);
   record.maxHeightError=Math.max(record.maxHeightError,error);
   // 射线贴近脚下发出，近裁剪只排除本级的表面涂层。
   ray.set(p,up);ray.near=.01;
   const first=ray.intersectObjects(surfaces,false)[0];
   // 楼板外脸 u=26.10 与侧梯梁边 u=26.146 之间有一条 46 mm 空缝。
   // 射线只有在这道缝内允许直达天空，同一级另有四排射线检查临近的实体底面。
   const joint=!first&&j===0&&x>layout.edge&&x<layout.edge+.046;
   if(joint)record.openJoints++;
   check(joint||first&&first.distance>2.22,record.mouth,i,'净空',f,u,first?.distance);
   if(first&&first.distance<record.minHead){
    record.minHead=first.distance;record.minPoint=p.toArray();
   }
   record.points++;
  }
  // 从第 4 级起，侧墙与场地已相差三层踢面。逐级横向抵墙，身体不能跳到上方侧路。
  if(i>=3)for(const sign of [-1,1]){
   const start=court.world(entryTop-(i+.5)*tread,y,mid);
   const body=world.createBody(start);
   const dir=court.world(entryTop-(i+.5)*tread,y,mid+sign).sub(start).normalize();
   let air=0,maxY=0;
   for(let n=0;n<51;n++){
    world.move(body,dir.x*.035,dir.z*.035,.01);
    if(!body.grounded)air++;
    maxY=Math.max(maxY,Math.abs(body.position.y-y));
   }
   const d=body.position.clone().sub(start).dot(dir),gap=(b-a)*.5-d;
   check(air===0&&maxY<.003&&gap>.21&&gap<.4,record.mouth,i,'侧壁',sign,air,maxY,gap);
   record.blocked++;
  }
 }
 assert.equal(record.points,225);assert.equal(record.openJoints,j===0?5:0);
 assert.equal(record.blocked,12);
 report.openings.push(record);
}
assert.equal(current,app());
if(process.argv[3])fs.writeFileSync(path.resolve(process.argv[3]),JSON.stringify(report,null,1)+'\n');
console.log('下场两口 450 处踏面与净空、24 次抵墙',report.openings.map(o=>+o.minHead.toFixed(3)),report.issues.length);
if(report.issues.length){console.log(JSON.stringify(report.issues.slice(0,5)));process.exitCode=1}
