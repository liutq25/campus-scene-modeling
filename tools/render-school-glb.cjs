/* 只读本项目导出的 GLB。空白页仅装入本机 Three.js 与用户选择的单个 GLB。
 * 不装入场景脚本，不读取外部纹理，不启动服务。仅支持校内导出的打包格式。
 * node tools/render-school-glb.cjs ROOT MODEL.glb NEW_FOLDER [--all|id,id,…]
 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {guard}=require('./walk-senior-main.cjs');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const presets=['roadfront','road-cut','side-court','b-inside','r-east0','left43','right54','stone','gate563','r-gate','r-verify','r-grade','t10big','reverse','r-track','r-slope'];
async function openGLB(expected){
  const ensure=(x,n)=>{if(!x)throw Error(n)};
  ensure(typeof campusFilmTextures==='undefined' && !window.scene,'必须在空页反读');
  const file=document.getElementById('model').files[0];
  const bytes=await file.arrayBuffer(),header=new DataView(bytes);
  const u=i=>header.getUint32(i,true);
  ensure(u(0)===0x46546c67&&u(4)===2&&u(8)===bytes.byteLength&&u(16)===0x4e4f534a,'GLB 文件头');
  const raw=new TextDecoder().decode(new Uint8Array(bytes,20,u(12))),doc=JSON.parse(raw);
  const origin=28+u(12),source=doc.asset.extras.sceneSHA256;
  ensure(source===expected && doc.asset.extras.metresPerUnit===1,'来源和米制比例');
  ensure(u(origin-4)===0x004e4942&&origin+u(origin-8)===bytes.byteLength,'GLB 二进制段');
  ensure(doc.buffers.length===1&&!doc.buffers[0].uri && !doc.animations && !doc.skins,'仅限项目静态文件');
  const T=THREE,scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(1);renderer.outputEncoding=T.sRGBEncoding;
  scene.background=new T.Color(0xcde3f4);
  scene.add(new T.HemisphereLight(0xfffcf5,0xdce5ed,.52));
  const sun=new T.DirectionalLight(0xfff6e5,.255);
  sun.position.set(-40,80,-30);scene.add(sun);
  const attr=[],images=[],maps=new Map(),materials=new Map(),loaded=new Set();
  function view(i){
    const b=doc.bufferViews[i];
    ensure(b.buffer===0&&!b.byteStride&&b.byteOffset>=0&&b.byteOffset+b.byteLength<=doc.buffers[0].byteLength,'非紧凑数据');
    return [origin+b.byteOffset,b.byteLength];
  }
  function accessor(i){
    if(attr[i])return attr[i];
    const a=doc.accessors[i],[offset,length]=view(a.bufferView),n=({VEC2:2,VEC3:3,VEC4:4,SCALAR:1})[a.type];
    const Type=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array})[a.componentType];
    ensure(Type&&n&&!a.sparse&&n*a.count*Type.BYTES_PER_ELEMENT+(a.byteOffset||0)<=length,'非法访问器');
    const data=new Type(bytes,offset+(a.byteOffset||0),n*a.count);
    return attr[i]=new T.BufferAttribute(data,n,!!a.normalized);
  }
  function texture(v){
    const ref=doc.textures[v.index],tr=v.extensions?.KHR_texture_transform||{};
    ensure(!v.texCoord&&!tr.texCoord,'仅限主 UV');
    const key=JSON.stringify(v);if(maps.has(key))return maps.get(key);
    const tex=new T.Texture(),sampler=doc.samplers[ref.sampler]||{};
    const wraps=n=>({10497:T.RepeatWrapping,33071:T.ClampToEdgeWrapping,33648:T.MirroredRepeatWrapping})[n];
    tex.flipY=false;tex.encoding=T.sRGBEncoding;tex.wrapS=wraps(sampler.wrapS)||T.RepeatWrapping;tex.wrapT=wraps(sampler.wrapT)||T.RepeatWrapping;
    tex.offset.fromArray(tr.offset||[0,0]);tex.repeat.fromArray(tr.scale||[1,1]);tex.rotation=tr.rotation||0;
    maps.set(key,tex);(images[ref.source]??=[]).push(tex);return tex;
  }
  function surface(i,vertex){
    const key=i+'/'+vertex;
    if(materials.has(key))return materials.get(key);
    const m=doc.materials[i],pbr=m.pbrMetallicRoughness,f=pbr.baseColorFactor||[1,1,1,1];
    const P=m.extensions?.KHR_materials_unlit?T.MeshBasicMaterial:T.MeshStandardMaterial;
    const material=new P({color:new T.Color().fromArray(f),side:m.doubleSided?T.DoubleSide:T.FrontSide,
      opacity:m.alphaMode==='BLEND'?f[3]:1,transparent:m.alphaMode==='BLEND',vertexColors:vertex,
      depthWrite:m.alphaMode!=='BLEND',alphaTest:m.alphaMode==='MASK'?(m.alphaCutoff??.5):0});
    if(material.emissive){material.emissive.fromArray(m.emissiveFactor||[0,0,0]);material.roughness=pbr.roughnessFactor??1;material.metalness=pbr.metallicFactor??1}
    if(pbr.baseColorTexture)material.map=texture(pbr.baseColorTexture);
    materials.set(key,material);return material;
  }
  const meshParts=[];
  function parts(index){
    if(meshParts[index])return meshParts[index];
    return meshParts[index]=doc.meshes[index].primitives.map(p=>{
      ensure((p.mode??4)===4&&!p.targets,'仅支持静态三角面');
      const g=new T.BufferGeometry();
      for(const [k,j]of Object.entries(p.attributes)){
        const attrName=({POSITION:'position',NORMAL:'normal',COLOR_0:'color',TEXCOORD_0:'uv',TANGENT:'tangent'})[k];
        ensure(attrName,'不支持的几何属性');g.setAttribute(attrName,accessor(j))
      }
      if(p.indices!=null)g.setIndex(accessor(p.indices));
      if(!g.attributes.normal)g.computeVertexNormals();
      return [g,surface(p.material,!!g.attributes.color)];
    });
  }
  let placedTriangles=0;
  function visit(i,parent){
    ensure(!loaded.has(i),'重复挂载节点');loaded.add(i);
    const node=doc.nodes[i],obj=new T.Group();obj.name=node.name||'';
    if(node.matrix)obj.matrix.fromArray(node.matrix);
    else{
      if(node.translation)obj.position.fromArray(node.translation);
      if(node.rotation)obj.quaternion.fromArray(node.rotation);
      if(node.scale)obj.scale.fromArray(node.scale);
      obj.updateMatrix();
    }
    obj.matrixAutoUpdate=false;parent.add(obj);
    if(node.mesh!=null)for(const [geometry,material]of parts(node.mesh)){
      const m=new T.Mesh(geometry,material);m.matrixAutoUpdate=false;obj.add(m);
      placedTriangles+=(geometry.index||geometry.attributes.position).count/3;
    }
    for(const q of node.children||[])visit(q,obj);
  }
  for(const i of doc.scenes[doc.scene||0].nodes)visit(i,scene);
  ensure(loaded.size===doc.nodes.length,'存在游离节点');
  for(const [index,group] of images.entries()){
    if(!group)continue;
    const img=doc.images[index];ensure(!img.uri&&img.mimeType==='image/png','只允许内嵌 PNG');
    const [offset,l]=view(img.bufferView),blob=new Blob([new Uint8Array(bytes,offset,l)],{type:img.mimeType});
    const bitmap=await createImageBitmap(blob,{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'});
    for(const tx of group){tx.image=bitmap;tx.needsUpdate=true}
  }
  scene.updateMatrixWorld(true);scene.matrixWorldAutoUpdate=false;
  window.reviewGLB={renderer,scene};
  return {bytes:bytes.byteLength,nodes:loaded.size,placedTriangles,images:images.filter(Boolean).length,app:source};
}
function render(view){
  const {scene,renderer}=window.reviewGLB;
  const {id,size=[896,504],near=.045,eye,look,roll=0,fov,crop}=view,[w,h]=size;
  const camera=new THREE.PerspectiveCamera(fov,w/h,near,3000);
  camera.position.fromArray(eye);camera.lookAt(...look);
  if(roll)camera.rotateZ(THREE.MathUtils.degToRad(roll));
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  renderer.setSize(w,h,false);renderer.render(scene,camera);
  const matrix=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray();
  let out=renderer.domElement;
  if(crop){
    const [x,y,cw,ch]=crop;out=document.createElement('canvas');out.width=cw;out.height=ch;
    out.getContext('2d').drawImage(renderer.domElement,x,y,cw,ch,0,0,cw,ch);
  }
  return {id,matrix,gl:renderer.getContext().getError(),drawn:renderer.info.render.triangles,png:out.toDataURL('image/png').split(',')[1]};
}
async function run(root,file,dest,select){
  const poses=['campus','west'].flatMap(s=>require('./routes-school/'+s+'-views.json'));
  const ids=select==='--all'?poses.map(p=>p.id):select?select.split(','):presets;
  assert(ids.length && new Set(ids).size===ids.length && ids.every(id=>poses.some(p=>p.id===id && !p.local)));
  assert(!fs.existsSync(dest),'请保留原有截图并指定新目录');fs.mkdirSync(dest,{recursive:true});
  const app=digest(path.join(root,'dist/campus.js')),sha256=digest(file);
  const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1}),issues=[];
    page.setDefaultTimeout(120000);
    page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/THREE|Shader Error/i.test(m.text()))issues.push(m.text().slice(0,160))});
    page.on('pageerror',e=>issues.push(e.message));
    page.on('request',req=>{if(!/^(data|blob):/.test(req.url()))issues.push('意外的模型外部请求')});
    await page.goto('data:text/html,<meta charset=utf-8><input id=model type=file>');await guard(page);
    await page.addScriptTag({path:path.join(root,'vendor/three-r147.min.js')});
    await page.setInputFiles('#model',path.resolve(file));
    const data=await page.evaluate(openGLB,app);assert.equal(data.bytes,fs.statSync(file).size);
    const rows=[];
    for(const id of ids){
      const view=poses.find(p=>p.id===id),{png,...r}=await page.evaluate(render,view);
      const f=path.join(dest,id+'.png');
      assert(r.gl===0 && r.drawn>0 && r.matrix.every(Number.isFinite),id);
      fs.writeFileSync(f,Buffer.from(png,'base64'),{flag:'wx'});rows.push({...r,sha256:digest(f)});
    }
    await guard(page);assert.deepEqual(issues,[]);assert.equal(sha256,digest(file));
    fs.writeFileSync(path.join(dest,'readback.json'),JSON.stringify({...data,sha256,guard:true,rows,issues},null,1)+'\n',{flag:'wx'});
    console.log(JSON.stringify({...data,views:rows.length}));
  }finally{await browser.close()}
}
if(require.main===module)run(...process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1});
