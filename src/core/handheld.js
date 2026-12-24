/* 所有浏览器采用既有材质和全尺寸贴图。只复用逐字节相同的只读属性。
 * r147 不为 InstancedMesh 做逐组视锥判断。主相机绘制时按所有实例的世界包围盒剔除。
 * 只在实际渲染期间临时屏蔽，反射、平面图、物理及导出仍可访问完整场景。
 */
function prepareDisplayCache(){
  const stats={sharedAttributes:0,savedBytes:0,instanceGroups:0,outside:0,mainFrames:0};
  const seen=new Set(),buffers=new Map();
  function share(geo,key,attr){
    if(!attr||attr.isInterleavedBufferAttribute||attr.usage!==THREE.StaticDrawUsage)return;
    const a=attr.array;
    if(!a||a.byteLength<1024||a.byteOffset%4||a.byteLength%4)return;
    const bytes=new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4);
    // 快速筛选之后仍逐字比较，禁止以近似值、量化或散列冲突替换几何。
    let h=0;
    for(let j=0;j<bytes.length;j+=Math.ceil(bytes.length/29))h=Math.imul(h^bytes[j],16777619);
    const id=[key,a.constructor.name,attr.itemSize,attr.normalized,bytes.length,h].join('/');
    let variants=buffers.get(id);
    if(!variants)buffers.set(id,variants=[]);
    compare:for(const record of variants){
      if(record.attr===attr)return;
      for(let i=0;i<bytes.length;i++)if(record.bytes[i]!==bytes[i])continue compare;
      if(key==='index')geo.setIndex(record.attr);
      else geo.setAttribute(key,record.attr);
      stats.sharedAttributes++;stats.savedBytes+=bytes.byteLength;return;
    }
    variants.push({attr,bytes});
  }
  const batch=[],matrix=new THREE.Matrix4(),temp=new THREE.Box3();
  scene.traverse(o=>{
    if(!o.isMesh)return;
    for(const geo of [o.geometry,...(o.userData.deskDetail||[])]){
      if(!geo||seen.has(geo))continue;
      seen.add(geo);
      if(geo.type!=='BufferGeometry'||geo.morphAttributes.position)continue;
      share(geo,'index',geo.index);
      for(const key of ['position','color','normal','uv'])share(geo,key,geo.attributes[key]);
    }
    if(!o.isInstancedMesh||o.count<1||o.userData.renderBatch||o.userData.batchedSource||
       o.userData.classroomBounds||o.layers.mask!==1||o.children.length)return;
    const g=o.geometry,bounds=new THREE.Box3();
    if(!g.boundingBox)g.computeBoundingBox();
    if(g.boundingBox.isEmpty())return;
    for(let k=0;k<o.count;k++){
      o.getMatrixAt(k,matrix);matrix.premultiply(o.matrixWorld);
      bounds.union(temp.copy(g.boundingBox).applyMatrix4(matrix));
    }
    bounds.expandByScalar(.06);
    batch.push({mesh:o,bounds,transform:o.matrixWorld.clone(),geometry:g,version:o.instanceMatrix.version,size:o.count});
  });
  buffers.clear();seen.clear();stats.instanceGroups=batch.length;
  const skipped=[],pv=new THREE.Matrix4(),frustum=new THREE.Frustum();
  function draw(){
    stats.mainFrames++;
    if(!renderer.shadowMap.needsUpdate&&!renderer.shadowMap.autoUpdate){
      pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(pv);
      for(const item of batch){
        const b=item.mesh;
        if(b.layers.mask!==1||!b.visible||item.version!==b.instanceMatrix.version||item.size!==b.count||
           item.geometry!==b.geometry||!item.transform.equals(b.matrixWorld))continue;
        if(!frustum.intersectsBox(item.bounds)){skipped.push(b);b.layers.disable(0);}
      }
    }
    stats.outside=skipped.length;
    try{renderer.render(scene,camera);}
    finally{for(const b of skipped)b.layers.enable(0);skipped.length=0;}
  }
  return {draw,stats};
}
