/* Static render batches preserve logical meshes for collision and named-object editing.
 * Layer 0: rendered scene. Layer 1: source meshes replaced by equivalent render batches.
 * Small spatial batches allow camera culling without discarding distant buildings or details.
 */
function optimizeStaticScene() {
  scene.updateMatrixWorld(true);
  const tileSize=120,minInstances=2,buckets=new Map(),materialKeys=new Map(),geometryKeys=new Map();
  const sourceRecords=[],batches=[],unit=new THREE.BoxGeometry(1,1,1),matrix=new THREE.Matrix4(),instance=new THREE.Matrix4();
  const geometryIds=new Map();
  const allowed=new Set(['BoxGeometry','CylinderGeometry','SphereGeometry','IcosahedronGeometry','PlaneGeometry','TorusGeometry']);
  // 同一组材质参数在数千件构件间反复出现。先用完整字符串判等，再把序号写入分组键。
  // 只在本次建模期间使用，保留多材质的次序和纹理身份，不量化任何数值。
  const materialIds=new Map();
  const keyForMaterial=m=>{
    if(materialKeys.has(m))return materialKeys.get(m);
    // Include every primitive material setting, plus color/vector/texture identities.
    const values={};
    for(const name of Object.keys(m).sort()) {
      if(['uuid','id','name','version','userData','_listeners'].includes(name))continue;
      const value=m[name];
      if(value===null||['string','number','boolean'].includes(typeof value))values[name]=value;
      else if(value.isTexture)values[name]=value.uuid;
      else if(value.isColor||value.isVector2||value.isVector3)values[name]=value.toArray();
      else if(Array.isArray(value))values[name]=value;
    }
    if(m.customProgramCacheKey)values._customKey=m.customProgramCacheKey();
    if(m.userData&&m.userData.campusMode!==undefined)values._campusMode=m.userData.campusMode;
    const key=JSON.stringify(values);
    if(!materialIds.has(key))materialIds.set(key,materialIds.size);
    const id=materialIds.get(key);
    materialKeys.set(m,id);return id;
  };
  function hashTypedArray(arr){
    const bytes=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength);
    let h1=0x811c9dc5>>>0,h2=0x9e3779b9>>>0,done=0;
    if((arr.byteOffset&3)===0){
      const words=new Uint32Array(arr.buffer,arr.byteOffset,arr.byteLength>>>2);
      for(let i=0;i<words.length;i++){
        const w=words[i];
        h1=Math.imul(h1^w,0x01000193)>>>0;
        h2=Math.imul(h2^(w+i),0x85ebca6b)>>>0;
      }
      done=words.length<<2;
    }
    for(let i=done;i<bytes.length;i++){h1=Math.imul(h1^bytes[i],0x01000193)>>>0;h2=Math.imul(h2^(bytes[i]+i),0x85ebca6b)>>>0;}
    return arr.length+':'+h1.toString(36)+':'+h2.toString(36);
  }
  function geometryInfo(geometry){
    if(geometryKeys.has(geometry))return geometryKeys.get(geometry);
    let g=geometry,scale=new THREE.Vector3(1,1,1);
    if(geometry.type==='BoxGeometry') {
      const p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv;
      const u=unit.attributes.position,un=unit.attributes.normal,ut=unit.attributes.uv;
      const {width,height,depth}=geometry.parameters;let canonical=p.count===u.count&&n&&uv&&width>0&&height>0&&depth>0;
      for(let i=0;canonical&&i<p.count;i++)canonical=Math.abs(p.getX(i)/width-u.getX(i))<1e-6&&Math.abs(p.getY(i)/height-u.getY(i))<1e-6&&Math.abs(p.getZ(i)/depth-u.getZ(i))<1e-6&&n.getX(i)===un.getX(i)&&n.getY(i)===un.getY(i)&&n.getZ(i)===un.getZ(i)&&uv.getX(i)===ut.getX(i)&&uv.getY(i)===ut.getY(i);
      if(canonical){g=unit;scale.set(width,height,depth);}
    }
    // Exact binary buffer fingerprints avoid grouping baked rotations/UV edits without allocating large JS arrays.
    if(g===unit&&geometryKeys.has(unit)){
      const info={key:geometryKeys.get(unit).key,geometry:g,scale};
      geometryKeys.set(geometry,info);return info;
    }
    const parts=[g.index?hashTypedArray(g.index.array):'no-ix',JSON.stringify(g.groups),g.drawRange.start+','+g.drawRange.count];
    for(const name of Object.keys(g.attributes).sort()){const a=g.attributes[name];parts.push(name,a.itemSize,a.normalized?1:0,hashTypedArray(a.array));}
    const key=parts.join('|');
    if(!geometryIds.has(key))geometryIds.set(key,geometryIds.size);
    const info={key:geometryIds.get(key),geometry:g,scale};
    if(g===unit)geometryKeys.set(unit,{...info,scale:new THREE.Vector3(1,1,1)});
    geometryKeys.set(geometry,info);return info;
  }
  let beforeCalls=0;
  const classroomBatches=[];
  scene.traverse(o=>{
    if(o.userData.classroomBounds)classroomBatches.push(o);
    if(o.isInstancedMesh&&o.count===0)return;
    if(o.isMesh||o.isLine||o.isSprite)beforeCalls+=Array.isArray(o.material)?o.geometry.groups.length:1;
    if(!o.isMesh||!o.visible||!allowed.has(o.geometry.type)||o.morphTargetInfluences||o.userData.noBatch)return;
    if(o.isInstancedMesh&&o.count>6)return;
    if(o.matrixWorld.determinant()<=0)return;
    for(let p=o.parent;p;p=p.parent)if(!p.visible)return;
    const materials=Array.isArray(o.material)?o.material:[o.material];
    if(materials.some(m=>m.transparent||m.isShaderMaterial||m.clippingPlanes||(m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile&&!(m.userData&&m.userData.physicallyLinear&&m.userData.campusSurface!=='water'))))return;
    const info=geometryInfo(o.geometry),mk=materials.map(keyForMaterial).join(',');
    const record={object:o,count:o.isInstancedMesh?o.count:1,buckets:new Set(),originalLayerMask:o.layers.mask};sourceRecords.push(record);
    for(let i=0;i<record.count;i++){
      matrix.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,instance);matrix.multiply(instance);}matrix.scale(info.scale);
      const x=Math.floor(matrix.elements[12]/tileSize),z=Math.floor(matrix.elements[14]/tileSize);
      const key=info.key+'|'+mk+'|'+x+','+z+'|'+o.castShadow+'|'+o.receiveShadow+'|'+o.renderOrder;
      let bucket=buckets.get(key);if(!bucket)buckets.set(key,bucket={geometry:info.geometry,material:o.material,castShadow:o.castShadow,receiveShadow:o.receiveShadow,renderOrder:o.renderOrder,entries:[],sources:new Set(),x,z});
      const color=new THREE.Color(0xffffff);if(o.isInstancedMesh&&o.instanceColor)o.getColorAt(i,color);
      const entry={matrix:matrix.clone(),color,record,index:i};bucket.entries.push(entry);bucket.sources.add(record);record.buckets.add(bucket);
    }
  });
  geometryKeys.clear();geometryIds.clear();materialKeys.clear();materialIds.clear();
  // Do not partially hide an existing InstancedMesh: retain all of its instances or replace all.
  const eligible=new Set(sourceRecords.filter(r=>{for(const b of r.buckets)if(b.entries.length<minInstances)return false;return true;}));
  let changed=true;
  while(changed){changed=false;for(const record of eligible){for(const b of record.buckets){let c=0;for(let k=0;k<b.entries.length;k++)if(eligible.has(b.entries[k].record)&&++c>=minInstances)break;if(c<minInstances){eligible.delete(record);changed=true;break;}}}}
  const renderGroup=new THREE.Group();renderGroup.name='静态场景分区渲染批次';renderGroup.userData.renderBatch=true;scene.add(renderGroup);
  const tempBox=new THREE.Box3();
  for(const bucket of buckets.values()) {
    const entries=bucket.entries.filter(e=>eligible.has(e.record));if(entries.length<minInstances)continue;
    const mesh=new THREE.InstancedMesh(bucket.geometry,bucket.material,entries.length);
    mesh.name=`渲染区块 ${bucket.x},${bucket.z}`;mesh.castShadow=bucket.castShadow;mesh.receiveShadow=bucket.receiveShadow;mesh.renderOrder=bucket.renderOrder;mesh.frustumCulled=false;
    mesh.userData.renderBatch=true;mesh.userData.sources=[];
    const bounds=new THREE.Box3();bucket.geometry.computeBoundingBox();
    entries.forEach((e,i)=>{mesh.setMatrixAt(i,e.matrix);mesh.setColorAt(i,e.color);bounds.union(tempBox.copy(bucket.geometry.boundingBox).applyMatrix4(e.matrix));mesh.userData.sources.push({object:e.record.object,index:e.index});});
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.userData.worldBounds=bounds;
    mesh.matrixAutoUpdate=false;renderGroup.add(mesh);batches.push(mesh);
  }
  let replacedCalls=0;
  for(const record of eligible){record.object.layers.set(1);record.object.userData.batchedSource=true;replacedCalls+=Array.isArray(record.object.material)?record.object.geometry.groups.length:1;}
  // r147 复用同一材质的实例化程序时不会重新检查 instanceColor。
  // 若合批后的带色网格先画，未带色的同材质楼梯塔会被乘以黑色。
  const colored=new Set(),uncolored=[];
  scene.traverse(o=>{
    if(!o.isInstancedMesh||o.userData.batchedSource)return;
    if(o.instanceColor)for(const m of [].concat(o.material))colored.add(m);
    else uncolored.push(o);
  });
  for(const o of uncolored){
    if(![].concat(o.material).some(m=>colored.has(m)))continue;
    o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(o.count*3).fill(1),3);
  }
  const batchCalls=batches.reduce((sum,b)=>sum+(Array.isArray(b.material)?b.geometry.groups.length:1),0);
  scene.updateMatrixWorld(true);
  // 静态建筑无需逐帧更新，水下游鱼等活动网格单独刷新自己的子树。
  scene.matrixWorldAutoUpdate=false;
  const frustum=new THREE.Frustum(),projection=new THREE.Matrix4();
  const stats={beforeCalls,afterCalls:beforeCalls-replacedCalls+batchCalls,replacedObjects:eligible.size,batches:batches.length,visibleBatches:batches.length};
  function update(){
    camera.updateMatrixWorld();projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection);
    let visible=0;
    for(const batch of batches){
      // The first shadow pass needs off-screen casters. Later frames reuse its cached shadow map.
      batch.visible=renderer.shadowMap.needsUpdate||frustum.intersectsBox(batch.userData.worldBounds);if(batch.visible)visible++;
    }
    for(const desks of classroomBatches){
      const bounds=desks.userData.classroomBounds;
      desks.visible=renderer.shadowMap.needsUpdate||frustum.intersectsBox(bounds);
      const near=bounds.distanceToPoint(camera.position)<48;
      desks.geometry=desks.userData.deskDetail[near?0:1];
    }
    stats.visibleBatches=visible;
  }
  return {stats,update};
}
