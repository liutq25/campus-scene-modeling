/* 所有浏览器采用既有材质和全尺寸贴图。只复用逐字节相同的只读属性。
 * r147 不为 InstancedMesh 做逐组视锥判断。主相机绘制时按所有实例的世界包围盒剔除。
 * 只在实际渲染期间临时屏蔽，反射、平面图、物理及导出仍可访问完整场景。
 */
function prepareDisplayCache(){
  const stats={sharedAttributes:0,savedBytes:0,instanceGroups:0,outside:0,mainFrames:0};
  // 浏览器支持并行编译时，待首个主相机列表确定后再预备程序。
  // 定制材质仅纳入此项目已有的纯着色器替换。使用原版引擎仍可正常渲染。
  const programBatch=stats.programBatch={queued:0,checked:0};
  if(renderer.capabilities?.isWebGL2&&renderer.extensions?.has?.('KHR_parallel_shader_compile')&&
     !/[?&]compile=serial(?:&|$)/.test(location.search)){
    const basic=THREE.Material.prototype;
    renderer.campusFirstView={scene,camera,stats:programBatch,accepts(material,object){
      if(material.envMap||!material.visible||material.isShaderMaterial||material.precision||material.onBuild!==basic.onBuild||
          object.isSkinnedMesh||object.geometry?.morphAttributes?.position||material.clippingPlanes)return false;
      if(material.onBeforeCompile===basic.onBeforeCompile)return true;
      if(typeof material.customProgramCacheKey!=='function')return false;
      const key=material.customProgramCacheKey();
      return key==='campus-planar-water-v3'||key==='campus-foliage-v4'||key.startsWith('campus-pbr-v4');
    }};
  }
  const seen=new Set(),buffers=new Map();
  function share(geo,key,attr){
    if(!attr||!attr.isBufferAttribute||attr.isInterleavedBufferAttribute||attr.isInstancedBufferAttribute||attr.usage!==THREE.StaticDrawUsage||
       attr.onUploadCallback!==THREE.BufferAttribute.prototype.onUploadCallback||
       attr.updateRange?.count!==-1||attr.updateRange?.offset!==0)return;
    const a=attr.array;
    if(!a||a.byteLength<32||a.byteOffset||a.byteLength!==a.buffer.byteLength||a.byteLength%4)return;
    const bytes=new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4);
    // 快速筛选之后仍逐字比较，禁止以近似值、量化或散列冲突替换几何。
    let h=0;
    for(let j=0;j<bytes.length;j+=Math.ceil(bytes.length/29))h=Math.imul(h^bytes[j],16777619);
    const id=[key,a.constructor.name,attr.itemSize,attr.normalized,bytes.length,h].join('/');
    let variants=buffers.get(id);
    if(!variants)buffers.set(id,variants=[]);
    compare:for(const record of variants){
      if(record.attr===attr)return;
      if(record.attr.constructor!==attr.constructor||record.attr.name!==attr.name||
         record.attr.version!==attr.version||record.attr.gpuType!==attr.gpuType||
         record.attr.array.constructor!==a.constructor)continue;
      for(let i=0;i<bytes.length;i++)if(record.bytes[i]!==bytes[i])continue compare;
      if(key==='index')geo.setIndex(record.attr);
      else geo.setAttribute(key,record.attr);
      stats.sharedAttributes++;stats.savedBytes+=bytes.byteLength;return;
    }
    variants.push({attr,bytes});
  }
  const batch=[],matrix=new THREE.Matrix4(),temp=new THREE.Box3();
  // r147 的实例组即使只有一棵树出现在屏幕上，也会提交同组的整座山。
  // 给静态大组和近景桌椅逐件保守包围。仅在主相机提交时临时切换到可见子序列。
  // 原实例数组、顺序和版本保持不动，供阴影、水中倒影、碰撞、导出和下次换色使用。
  const groups=[],active=[];
  const visibility={tested:0,removed:0,triangles:0,uploads:0,bytes:0,retained:0};
  stats.instances=visibility;
  function recordInstances(o){
    const g=o.geometry,m=o.material,source=o.instanceMatrix,color=o.instanceColor;
    if(!(m?.isMeshLambertMaterial||m?.isMeshStandardMaterial&&m.userData.physicallyLinear)||m.transparent||m.opacity<1||m.displacementMap||
       g.morphAttributes.position||source.usage!==THREE.StaticDrawUsage||
       !(source.array instanceof Float32Array)||source.itemSize!==16||source.meshPerAttribute!==1||
       color&&(!(color.array instanceof Float32Array)||color.itemSize!==3||color.meshPerAttribute!==1))return;
    const n=o.count,triangles=(g.index?.count||g.attributes.position.count)/3;
    if(n<12||n*triangles<25000||n>65535)return;
    const limits=new Float32Array(6*n),indices=new Uint16Array(n);
    visibility.retained+=limits.byteLength+indices.byteLength;
    const item={o,n,m,limits,indices,triangles,g,position:g.attributes.position,gv:g.attributes.position.version,
      source,v:source.version,color,cv:color?.version,transform:o.matrixWorld.clone(),count:-1};
    groups.push(item);return item;
  }
  const compactAttribute=(src,n)=>{
    const a=new Float32Array(n*src.itemSize);
    visibility.retained+=a.byteLength;
    return new THREE.InstancedBufferAttribute(a,src.itemSize,src.normalized).setUsage(THREE.DynamicDrawUsage);
  };
  function gather(src,out,indices,n){
    const input=src.array,target=out.array,stride=src.itemSize;
    for(let i=0,w=0;i<n;i++){
      const offset=indices[i]*stride;
      for(let j=offset;j<offset+stride;j++)target[w++]=input[j];
    }
    out.updateRange.offset=0;out.updateRange.count=n*stride;out.needsUpdate=true;
    visibility.bytes+=n*stride*target.BYTES_PER_ELEMENT;visibility.uploads++;
  }
  function compact(){
    const planes=frustum.planes;
    for(const item of groups){
      const {o,n,g,source,color,limits,indices}=item;
      // 课桌离开原来的高精度层、外部修改矩阵或几何、材质改为透明时沿用常规路径。
      if(!o.visible||o.layers.mask!==1||o.count!==n||o.geometry!==g||o.material!==item.m||o.material.transparent||o.material.opacity<1||o.material.displacementMap||
         source!==o.instanceMatrix||item.v!==source.version||color!==o.instanceColor||
         item.position!==g.attributes.position||item.gv!==item.position.version||!item.transform.equals(o.matrixWorld))continue;
      let count=0,changed=false;
      visibility.tested+=n;
      instance:for(let i=0,j=0;i<n;i++,j+=6){
        for(let k=0;k<6;k++){
          const p=planes[k],a=p.normal;
          if(a.x*limits[j+(a.x<0?0:3)]+a.y*limits[j+(a.y<0?1:4)]+a.z*limits[j+(a.z<0?2:5)]+p.constant<0)continue instance;
        }
        if(indices[count]!==i)changed=true;
        indices[count++]=i;
      }
      if(count===n||!count){
        // 索引可能已变，即使下次可见数相同也要重传。
        if(changed)item.count=-1;
        if(count===n)continue;
        skipped.push(o);o.layers.disable(0);
      }else{
        if(!item.matrices){
          item.matrices=compactAttribute(source,n);
          if(color)item.colors=compactAttribute(color,n);
        }
        const refresh=changed||item.count!==count;
        if(refresh)gather(source,item.matrices,indices,count);
        if(color&&(refresh||item.cv!==color.version)){
          gather(color,item.colors,indices,count);item.cv=color.version;
        }
        item.count=count;
        active.push(item);o.count=count;o.instanceMatrix=item.matrices;
        if(color)o.instanceColor=item.colors;
      }
      visibility.removed+=n-count;visibility.triangles+=(n-count)*item.triangles;
    }
  }
  scene.traverse(o=>{
    if(!o.isMesh)return;
    for(const geo of [o.geometry,...(o.userData.deskDetail||[])]){
      if(!geo||seen.has(geo))continue;
      seen.add(geo);
      // 挤出楼板和重复扶手的轮廓不同，法线、索引、纹理坐标仍可能逐位相同。
      // 仅在建模结束后处理不可变顶点，排除形变、骨骼、实例属性和动态缓冲。
      if(!geo.isBufferGeometry||o.isSkinnedMesh||geo.isInstancedBufferGeometry||
         Object.keys(geo.morphAttributes).length||geo.userData.dynamic)continue;
      share(geo,'index',geo.index);
      for(const key of ['position','color','normal','uv'])share(geo,key,geo.attributes[key]);
    }
    if(!o.isInstancedMesh||o.count<1||o.userData.renderBatch||o.userData.batchedSource||
       o.layers.mask!==1||o.children.length)return;
    const group=recordInstances(o);
    if(o.userData.classroomBounds&&!group)return;
    const g=o.geometry,bounds=new THREE.Box3();
    if(!g.boundingBox)g.computeBoundingBox();
    if(g.boundingBox.isEmpty())return;
    for(let k=0;k<o.count;k++){
      o.getMatrixAt(k,matrix);matrix.premultiply(o.matrixWorld);
      temp.copy(g.boundingBox).applyMatrix4(matrix);
      bounds.union(temp);
      if(group){
        // 预留八厘米覆盖浮点变换及裁剪边缘。六个分量的单位都是米。
        temp.expandByScalar(.08);
        temp.min.toArray(group.limits,k*6);temp.max.toArray(group.limits,k*6+3);
      }
    }
    if(o.userData.classroomBounds)return;
    bounds.expandByScalar(.06);
    batch.push({mesh:o,bounds,transform:o.matrixWorld.clone(),geometry:g,version:o.instanceMatrix.version,size:o.count});
  });
  buffers.clear();seen.clear();stats.instanceGroups=batch.length;
  const skipped=[],pv=new THREE.Matrix4(),frustum=new THREE.Frustum();
  function draw(){
    stats.mainFrames++;
    visibility.tested=visibility.removed=visibility.triangles=visibility.uploads=visibility.bytes=0;
    try{
      if(!renderer.shadowMap.needsUpdate&&!renderer.shadowMap.autoUpdate){
        pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
        frustum.setFromProjectionMatrix(pv);
        for(const item of batch){
          const b=item.mesh;
          if(b.layers.mask!==1||!b.visible||item.version!==b.instanceMatrix.version||item.size!==b.count||
             item.geometry!==b.geometry||!item.transform.equals(b.matrixWorld))continue;
          if(!frustum.intersectsBox(item.bounds)){skipped.push(b);b.layers.disable(0);}
        }
        compact();
      }
      stats.outside=skipped.length;
      renderer.render(scene,camera);
    }finally{
      for(const {o,n,source,color}of active){
        o.count=n;o.instanceMatrix=source;o.instanceColor=color;
      }
      for(const b of skipped)b.layers.enable(0);
      active.length=skipped.length=0;
    }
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
