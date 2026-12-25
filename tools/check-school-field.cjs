/* 场角独立复查。先量实际地面，再从旧标高向下探测。
 * 由此可捕获旧路面的投影、车底阴影及悬空物，即使地面路线依然能走通。 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||'.'),file=process.argv[3];
const {scene,get,THREE:T}=require('./load-scene.cjs')(path.join(root,'校园运动场场景还原.html'));
const app=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
scene.updateMatrixWorld(true);
const W=get('createWalkingWorld()'),views=require('./routes-school/field-return.json');
const stage={app,points:[],views:[],loose:[],bridge:[],travel:[]};
function height(x,z){
  const base=W.support(x,z,-4.52,-5.08),highest=W.support(x,z,.43,-5.08);
  // 本地足尺球场在 (-111,0) 正上方有篮架横臂。用上缘实高和下方空间分别核对。
  const row={x,z,base,highest};
  if(x===-111&&z===0&&Math.abs(highest+1.6)<.0001){
    row.fixture='小场篮架横臂';
    row.below=W.support(x,z,highest-.2,-5.08);
    for(const offset of [-.50,.50])assert(Math.abs(W.support(x,z+offset,.43,-5.08)-base)<.005);
  }
  stage.points.push(row);
  return base;
}
const testPts=[[-111,-40],[-111,-20],[-111,0],[-111,20],[-111,40],[-130,-12],[-130,18],[-130,48],[-115,-18],[-115,24],[-118,44],[-100,52],[-122,36.5]];
for(const p of testPts)height(...p);
for(const v of views.filter(v=>v.id.endsWith('-field'))){
  const [x,y,z]=v.eye,start=height(x,z);
  const point=new T.Vector3(x,start,z),p=point.clone();W.resolve(p);
  stage.views.push({id:v.id,start,eye:y-start,displaced:p.distanceTo(point)});
  if(v.id==='t9big-field')continue;
  const body=W.createBody(point);
  body.position.copy(point);
  let max=0,gaps=0,ticks=0;
  let turnError=0;
  for(const dir of [1,-1]){
    const target=point.clone();if(dir===1)target.x+=2.6;
    for(let n=0;n<69;n++){
      const delta=target.clone().sub(body.position).setY(0),remaining=delta.length();
      if(remaining<.0001)break;
      const step=Math.min(.04,remaining);delta.setLength(step);
      W.move(body,delta.x,delta.z,step/4);ticks++;
      const foot=body.position;
      if(!body.grounded||!Number.isFinite(W.support(foot.x,foot.z,foot.y+.02,foot.y-.05)))gaps++;
      max=Math.max(max,Math.abs(foot.y-point.y));
    }
    if(dir===1)turnError=target.clone().sub(body.position).setY(0).length();
  }
  stage.travel.push({id:v.id,ticks,max,gaps,turnError,closure:body.position.distanceTo(point)});
}
// 只量落在小场上方的独立陈设。连桥、梯段和楼体另有承重与净空检查。
const m=new T.Matrix4(),r=new T.Matrix4();
const currentTrees=get('treeList'),trunks=scene.getObjectByName('校园乔木树干');
scene.traverse(o=>{
  if(!o.isMesh||o.userData.renderBatch||o.userData.parts||o.userData.noCollision)return;
  const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    if(o.isInstancedMesh){o.getMatrixAt(i,m);r.multiplyMatrices(o.matrixWorld,m)}else r.copy(o.matrixWorld);
    const b=g.boundingBox.clone().applyMatrix4(r),p=b.getCenter(new T.Vector3()),a=b.min;
    if(p.x< -136.96||p.x> -97.5||p.z< -46.5||p.z>55.65||a.y<-.52||a.y>1.06)continue;
    const h=W.support(p.x,p.z,a.y+.08,-6.55);
    if(a.y-h>.7){
      // 弯道新树的上冠属于同一株，不视作旧地面留下的漂浮障碍。逐株核对可见树干与根部接地。
      if(o.name==='校园乔木树冠'&&trunks){
        const [x,z]=currentTrees[i],v=new T.Matrix4();trunks.getMatrixAt(i,v);
        const d=new T.Box3().setFromBufferAttribute(trunks.geometry.attributes.position).applyMatrix4(v);
        const ground=W.support(x,z,-4.55,-5.06);
        assert(Math.abs(ground-d.min.y)<.03&&d.max.y>-2.11&&Math.hypot(x-p.x,z-p.z)<2.5);
        (stage.canopies??=[]).push([i,x,z,ground,d.min.y]);continue;
      }
      const structural=o.name==='小学部白栏板折坡段'||o.name==='小学部斜连廊下挂边梁';
      (structural?stage.bridge:stage.loose).push({x:p.x,y:a.y,z:p.z,h,name:o.name||o.parent.name||g.type});
    }
  }
});
if(file)fs.writeFileSync(file,JSON.stringify(stage,null,1)+'\n');
assert.equal(stage.points.length,18);assert.equal(stage.views.length,5);assert.equal(stage.travel.length,4);
assert(stage.points.every(p=>Number.isFinite(p.base)&&Math.abs(p.base+4.93)<.025&&Math.abs((p.below??p.highest)-p.base)<.005),'实地上方残留平面');
assert(stage.views.every(p=>Math.abs(p.eye-1.62)<.03&&p.displaced<.001),'站位落在障碍物中');
assert(stage.travel.every(t=>!t.gaps&&t.ticks>=130&&t.ticks<=138&&t.turnError<.005&&t.max<.035&&t.closure<.005),'场边站位的往返未闭合');
assert.deepEqual(stage.loose,[]);
for(const key of ['小学部白栏板折坡段','小学部斜连廊下挂边梁'])assert.equal(stage.bridge.filter(b=>b.name===key).length,2,key);
console.log('场边独立校验通过',stage.points.length,'个地面点、',stage.views.length,'个站位、',stage.travel.length,'段往返');
