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

// WebGL 1 的非二次幂纹理不能使用 mipmap 和硬件重复。r147 会在上传前向下缩图。
// 在第一次渲染前选择合法的原尺寸采样，WebGL 2 沿用原有过滤与平铺。
function prepareWebGL1Maps(root){
  const seen=new Set(),tiles=new Map(),pending=new Set(campusFilmTextures);
  const stats={linear:0,tiled:0,materials:0};
  function prepare(map){
    if(seen.has(map))return;
    seen.add(map);
    const size=legacyMapSizes.get(map.source)||map.image;
    if(!size)return;
    const {width:w,height:h}=size;
    // 本地裁片可能要在首帧后才解码，不能仅根据临时底图的宽高判断。
    if(!(w&(w-1))&&!(h&(h-1))&&!(pending.has(map)&&!map.userData.decoded))return;
    if(map.wrapS===THREE.RepeatWrapping&&map.wrapT===THREE.RepeatWrapping){
      tiles.set(map,new THREE.Vector2(w,h));
      map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;
      stats.tiled++;
    }
    map.generateMipmaps=false;
    map.minFilter=THREE.LinearFilter;
    stats.linear++;
  }
  // 保留原先的 UV 矩阵与材质着色。越过边界的半个纹素按原权重取相邻一份的颜色与透明度。
  const sample=[
    'uniform vec2 campusTileSize;',
    'vec4 campusTile(sampler2D imageMap, vec2 uv){',
    ' vec2 f=fract(uv);',
    ' vec2 edge=max(vec2(0.5)-min(f,1.0-f)*campusTileSize,vec2(0.0));',
    ' vec4 color=texture2D(imageMap,f);',
    ' if(edge.x>0.0) color=mix(color,texture2D(imageMap,vec2(1.0-f.x,f.y)),edge.x);',
    ' if(edge.y>0.0){',
    '  vec4 other=texture2D(imageMap,vec2(f.x,1.0-f.y));',
    '  if(edge.x>0.0) other=mix(other,texture2D(imageMap,1.0-f),edge.x);',
    '  color=mix(color,other,edge.y);',
    ' }',
    ' return color;',
    '}'
  ].join('\n');
  const chunk=THREE.ShaderChunk.map_fragment.replace('texture2D( map, vUv )','campusTile( map, vUv )');
  const materials=new Set();
  function apply(m){
    if(!m?.map||materials.has(m))return;
    materials.add(m);
    prepare(m.map);
    const size=tiles.get(m.map);
    if(!size)return;
    const compile=m.onBeforeCompile,cacheKey=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>cacheKey+'|campusTile';
    m.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.uniforms.campusTileSize={value:size};
      shader.fragmentShader=sample+'\n'+shader.fragmentShader.replace('#include <map_fragment>',chunk);
    };
    stats.materials++;
  }
  root.traverse(o=>{
    if(Array.isArray(o.material))o.material.forEach(apply);
    else apply(o.material);
  });
  return stats;
}
