/* 用每件物体的双精度世界包围盒独立对照主相机提交。渲染前、渲染中、异常返回后均检查。
 * Node 参数为项目目录以及报告文件。测试在独立内存场景中进行。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {scene,camera,THREE:T,get}=require('./load-scene.cjs')(path.join(root,require(path.join(root,'src/manifest.json')).entry),'all');
const hash=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const starts=get('firstPerson.starts'),renderer=get('renderer'),update=get('sceneOptimization.update');
const display=get('campusDisplay||prepareDisplayCache()'),F=new T.Frustum(),mat=new T.Matrix4(),m=new T.Matrix4();
const rows=[],groups=[];
const report={app:hash(),starts:Object.keys(starts).length,full:0,partial:0,empty:0,tested:0,visible:0,retained:0,rows,complete:false};
renderer.shadowMap.needsUpdate=false;
scene.traverse(o=>{
  if(!o.isInstancedMesh||o.userData.batchedSource||o.userData.renderBatch||o.layers.mask!==1||o.count<1)return;
  const g=o.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  const boxes=[];
  for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);
    boxes.push(g.boundingBox.clone().applyMatrix4(m));
  }
  groups.push({o,g,n:o.count,mask:o.layers.mask,source:o.instanceMatrix,color:o.instanceColor,boxes});
});
const source=()=>{
  const sha=crypto.createHash('sha256');
  for(const item of groups){
    const {o,source,color,n,mask}=item;
    assert.equal(o.instanceMatrix,source);assert.equal(o.instanceColor,color);assert.equal(o.count,n);assert.equal(o.layers.mask,mask);
    sha.update(source.array);if(color)sha.update(color.array);
  }
  return sha.digest('hex');
};
const original=source();
function matches(a,b,i,j){
 if(!a||!b)return !a&&!b;
 const k=a.itemSize;if(k!==b.itemSize)return false;
 for(let c=0;c<k;c++)if(a.array[i*k+c]!==b.array[j*k+c])return false;
 return true;
}
let current,shadow=false,throwing=false,canary=null,seen=false;
renderer.render=(s,c)=>{
 assert(s===scene&&c===camera);
 for(const {o,g,source,color,n,boxes,mask}of groups){
   if(shadow||!o.visible||canary===o){
     assert(o.instanceMatrix===source&&o.instanceColor===color&&n===o.count&&o.layers.mask===mask,o.name);
     if(canary===o)seen=true;
     continue;
   }
   const count=o.layers.mask===mask?o.count:0;
   if(count===n){assert(o.instanceMatrix===source&&o.instanceColor===color);report.full++;continue;}
   if(count){assert(count<n&&o.instanceMatrix!==source);report.partial++;}else report.empty++;
   assert(g===o.geometry,o.name);
   let j=0;
   for(let i=0;i<n;i++){
     const visible=F.intersectsBox(boxes[i]);report.tested++;
     if(visible)report.visible++;
     const kept=j<count&&matches(source,o.instanceMatrix,i,j)&&matches(color,o.instanceColor,i,j);
     if(kept)j++;
     else assert(!visible,[current.name,current.width,o.name,i,'视锥内实例丢失'].join(' '));
   }
   assert.equal(j,count,o.name+' 颜色或矩阵顺序');
   current.removed+=n-count;
 }
 if(throwing)throw Error('expected-render-exception');
};
function aim(name,w,h,angle){
 const [p,q]=starts[name],eye=p.clone();eye.y+=1.62;
 const d=q.clone().sub(p).setY(0).normalize().applyAxisAngle(new T.Vector3(0,1,0),angle);
 d.y=-.12;
 camera.position.copy(eye);camera.lookAt(eye.clone().add(d));camera.fov=68;camera.aspect=w/h;camera.updateProjectionMatrix();
 update();F.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 current={name,width:w,angle,removed:0};
}
for(const name of Object.keys(starts)){
 for(const [w,h,a]of [[390,844,0],[844,390,0],[320,568,Math.PI]]){
  aim(name,w,h,a);display.draw();
  // removed 也包括此前已整批排除的远景。
  assert(current.removed>=display.stats.instances.removed);
  rows.push({...current,triangles:display.stats.instances.triangles});
  report.retained=Math.max(report.retained,display.stats.instances.retained);
  for(const {o,source,color,n,mask}of groups)assert(o.instanceMatrix===source&&o.instanceColor===color&&o.count===n&&o.layers.mask===mask);
 }
}
assert.equal(source(),original);
for(const key of ['needsUpdate','autoUpdate']){
  shadow=true;renderer.shadowMap[key]=true;display.draw();assert(!display.stats.instances.tested);assert.equal(source(),original);
  shadow=false;renderer.shadowMap[key]=false;
}
aim('stair-center',390,844,0);
throwing=true;assert.throws(()=>display.draw(),/expected-render-exception/);throwing=false;assert.equal(source(),original);
const evergreen=groups.find(r=>r.o.name==='校园乔木树冠');
assert(evergreen?.color);
const {o,source:matrix,color}=evergreen;
const first=color.array[0];color.array[0]=first*.7;color.needsUpdate=true;display.draw();
color.array[0]=first;color.needsUpdate=true;display.draw();
canary=o;matrix.needsUpdate=true;display.draw();
assert(seen&&source()===original);
assert(report.tested>100000&&report.visible>0&&report.partial>0&&report.empty>0&&report.full>0);
report.groups=groups.length;report.source=original;report.shadow=true;report.restored=true;
report.recolor=true;report.matrixFallback=true;
assert.equal(report.app,hash());report.complete=true;
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
console.log(JSON.stringify({...report,rows:rows.length}));
