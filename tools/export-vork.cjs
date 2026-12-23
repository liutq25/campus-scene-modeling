/* Export the logical Three.js meshes once, including instanced transforms and Canvas textures. */
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const {createCanvas,loadImage}=require('./review-dependencies.cjs').reviewModule('@napi-rs/canvas');
const standalone=process.argv.includes('--glb');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||'vork-campus/pilot');
const profile=process.argv[3]||'pilot',html=path.resolve(process.argv[4]||'校园运动场场景还原.html');
const runtime=process.env.VORK_EXE||'vork.exe';
fs.mkdirSync(out,{recursive:true});
async function exportCampus(){
const bundle=path.join(path.dirname(html),'dist','campus.js');
const fingerprint=()=>crypto.createHash('sha256').update(fs.readFileSync(bundle)).digest('hex');
const sceneSHA256=standalone?fingerprint():null;
const {THREE,scene,get}=require('./load-scene.cjs')(html,profile);
// 静态交付保留完整桌椅和书本。浏览器启动时的远景简化只用于实时漫游。
scene.traverse(o=>{
 if(o.userData.deskDetail){
   o.geometry=o.userData.deskDetail[0];
   o.visible=true;
 }
});
// Node VM 不使用浏览器的 Image。将相同的内嵌 WebP 贴图解码后交给导出器。
const film=get('typeof campusFilmTextures==="undefined"?[]:campusFilmTextures');
if(film.length){
 const sources=get('CAMPUS_FILM_FRAGMENTS');
 for(const texture of film){
  const key=texture.name.split(' · ')[1];
  texture.image=await loadImage(Buffer.from(sources[key].split(',')[1],'base64'));
  if(!texture.image.width)throw Error('无法解码 '+key);
 }
}
const doc={asset:{version:'2.0',generator:'Campus logical-mesh exporter'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[],images:[],textures:[],samplers:[],extensionsUsed:['KHR_texture_transform']};
const blocks=[];let offset=0;const geometries=new Map(),textures=new Map(),materials=new Map(),normalTextures=new Map();
const stats={profile,source:html,nodes:0,sharedMeshes:0,materials:0,textures:0,triangles:0,mirroredNodes:0,skippedShaderMeshes:0,skippedRenderBatches:0,bounds:{min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]},approximations:['Lambert/Phong surfaces translated to metallic-roughness PBR','Procedural browser sky replaced by a Vork Nishita sky','Browser controls and collision stay in the HTML application']};
const grouped=new Map();
function addNode(node,o){
 const index=doc.nodes.push(node)-1;
 if(!standalone){doc.scenes[0].nodes.push(index);return;}
 // 各构件保留世界坐标，以无变换父节点分组，方便在建模软件中单独选中。
 let top=o;
 while(top.parent&&top.parent!==scene)top=top.parent;
 const label=top.name||'';
 const region=label.includes('风雨操场以西')?'08 西侧相邻校舍':
   /下沉入口|下方道路/.test(label)?'01 下穿路与天井':
   /高中部田径场|主场|升旗|礼台与看台|国旗/.test(label)?'02 主场与主席台':
   /风雨|屋顶球场|屋顶篮球|网球场|矮槛/.test(label)?'03 风雨操场':
   /高一/.test(label)?'04 高一教学区':
   /高二高三|校史馆|过渡绿地|前棋盘/.test(label)?'06 连廊与前庭':
   /高二/.test(label)?'05 高二教学区':
   /高三/.test(label)?'07 高三教学区':
   /山林|树冠|树干|灌木|山脊/.test(label)||o.userData.botanicalDetail?'09 植被与山地':'10 环境与其他构件';
 if(!grouped.has(region))grouped.set(region,new Map());
 const family=[];
 for(let t=o.parent;t&&t!==scene;t=t.parent){
   if(t.name&&t.children.length>1&&!t.name.includes('静态构件'))family.unshift(t.name);
 }
 const section=family.slice(0,3).join(' / ')||label||'场地散件';
 const part=grouped.get(region);
 if(!part.has(section))part.set(section,[]);
 part.get(section).push(index);
}
function finishGroups(){
 if(!standalone)return;
 for(const [name,pieces] of [...grouped].sort(([a],[b])=>a.localeCompare(b))){
  const children=[];
  for(const [key,ids] of pieces)children.push(doc.nodes.push({name:key,children:ids})-1);
  doc.scenes[0].nodes.push(doc.nodes.push({name,children})-1);
 }
 doc.scenes[0].name='汕头市潮阳实验学校高中部 · 影像估算';
 doc.asset.extras={metresPerUnit:1,sceneSHA256,origin:'跑道中心',up:'+Y',north:'近似 -Z',description:'全校高度与楼脚含影像估计。'};
}
function block(bytes){const b=Buffer.from(bytes);const index=doc.bufferViews.length;doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:b.length});blocks.push(b);const pad=(4-b.length%4)%4;if(pad)blocks.push(Buffer.alloc(pad));offset+=b.length+pad;return index;}
const sharedAccessors=new Map();
function accessor(values,size,type=5126){
 const array=type===5125?new Uint32Array(values):new Float32Array(values);
 const signature=size+':'+type+':'+crypto.createHash('sha256').update(array).digest('hex');
 if(sharedAccessors.has(signature))return sharedAccessors.get(signature);
 const a={bufferView:block(Buffer.from(array.buffer,array.byteOffset,array.byteLength)),componentType:type,count:values.length/size,type:{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}[size]};
 if(size===3&&type===5126){a.min=[Infinity,Infinity,Infinity];a.max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<values.length;i++) {const k=i%3;a.min[k]=Math.min(a.min[k],values[i]);a.max[k]=Math.max(a.max[k],values[i]);}}
 doc.bufferViews[a.bufferView].target=size===1?34963:34962;
 doc.accessors.push(a);sharedAccessors.set(signature,doc.accessors.length-1);return doc.accessors.length-1;}
function texture(map,isNormal=false){
 const key=map.uuid+(isNormal?'n':'');if(textures.has(key))return textures.get(key);
 const image=map.image;if(!image||!image.width||!image.height)throw Error('Texture without a decoded image');
 const canvas=createCanvas(image.width,image.height),g=canvas.getContext('2d');
 if(map.flipY){g.translate(0,canvas.height);g.scale(1,-1);}g.drawImage(image,0,0);
 const imageIndex=doc.images.length;doc.images.push({bufferView:block(canvas.toBuffer('image/png')),mimeType:'image/png',name:map.name||'canvas-'+imageIndex});
 const sampler={wrapS:map.wrapS===THREE.RepeatWrapping?10497:33071,wrapT:map.wrapT===THREE.RepeatWrapping?10497:33071,magFilter:9729,minFilter:9987};
 const si=doc.samplers.findIndex(s=>JSON.stringify(s)===JSON.stringify(sampler));const samplerIndex=si<0?doc.samplers.push(sampler)-1:si;
 const index=doc.textures.push({source:imageIndex,sampler:samplerIndex})-1;textures.set(key,index);return index;
}
function binding(map,isNormal=false){
 const index=texture(map,isNormal);
 const a=map.rotation||0,c=Math.cos(a),s=Math.sin(a),{x,y}=map.center,rx=map.repeat.x,ry=map.repeat.y;
 return {index,extensions:{KHR_texture_transform:{scale:[rx,ry],offset:[map.offset.x+x-rx*(c*x+s*y),map.offset.y+y-ry*(c*y-s*x)],rotation:-a}}};
}
function bumpNormal(m){
 const map=m.bumpMap;if(!map)return null;const key=map.uuid+'|'+m.bumpScale;if(normalTextures.has(key))return normalTextures.get(key);
 const image=map.image,w=image.width,h=image.height,cv=createCanvas(w,h),g=cv.getContext('2d');g.drawImage(image,0,0);
 const data=g.getImageData(0,0,w,h),rgb=data.data,result=g.createImageData(w,h),sample=(x,y)=>{const p=((y+h)%h*w+(x+w)%w)*4;return(.2126*rgb[p]+.7152*rgb[p+1]+.0722*rgb[p+2])/255;};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(sample(x+1,y)-sample(x-1,y))*(m.bumpScale||.03)*64,dy=(sample(x,y+1)-sample(x,y-1))*(m.bumpScale||.03)*64,n=new THREE.Vector3(-dx,dy,1).normalize(),p=(y*w+x)*4;result.data[p]=(n.x*.5+.5)*255;result.data[p+1]=(n.y*.5+.5)*255;result.data[p+2]=(n.z*.5+.5)*255;result.data[p+3]=255;}
 g.putImageData(result,0,0);const t=new THREE.CanvasTexture(cv);t.flipY=map.flipY;t.repeat.copy(map.repeat);t.offset.copy(map.offset);t.wrapS=map.wrapS;t.wrapT=map.wrapT;normalTextures.set(key,t);return t;
}
function material(m,tint){
 const key=m.uuid+'|'+tint.toArray().map(v=>v.toFixed(5)).join(',');if(materials.has(key))return materials.get(key);
 const color=m.color?m.color.clone():new THREE.Color(0xffffff);if(!m.userData.physicallyLinear)color.convertSRGBToLinear();color.multiply(tint);color.r=Math.min(1,Math.max(0,color.r));color.g=Math.min(1,Math.max(0,color.g));color.b=Math.min(1,Math.max(0,color.b));
 const n={name:'campus_material_'+doc.materials.length,pbrMetallicRoughness:{baseColorFactor:[...color.toArray(),m.opacity===undefined?1:m.opacity],metallicFactor:m.metalness||0,roughnessFactor:m.roughness===undefined?.80:m.roughness},doubleSided:true};
 if(m.map)n.pbrMetallicRoughness.baseColorTexture=binding(m.map);
 if(standalone&&m.isMeshBasicMaterial&&m.map?.name?.startsWith('视频局部')){
   if(!doc.extensionsUsed.includes('KHR_materials_unlit'))doc.extensionsUsed.push('KHR_materials_unlit');
   n.name=m.map.name;n.extensions={KHR_materials_unlit:{}};
 }
 const normal=m.normalMap||bumpNormal(m);if(normal)n.normalTexture=binding(normal,true);
 if(m.alphaTest){n.alphaMode='MASK';n.alphaCutoff=m.alphaTest;}else if(m.transparent)n.alphaMode='BLEND';
 // Browser-unlit values have display brightness, while Vork exposes physical radiance.
 // Relight these signs, clouds and markings as diffuse surfaces instead of delivering near-black unlit paint.
 if(m.isMeshBasicMaterial||m.isLineBasicMaterial)n.pbrMetallicRoughness.roughnessFactor=.90;
 if(m.emissive&&m.emissive.getHex()!==0){const e=m.emissive.clone();if(!m.userData.physicallyLinear)e.convertSRGBToLinear();n.emissiveFactor=e.multiplyScalar(m.emissiveIntensity||1).toArray().map(v=>Math.min(1,v));}
 const index=doc.materials.push(n)-1;materials.set(key,index);return index;
}
function mesh(geometry,mats,tint){
 const ids=mats.map(m=>material(m,tint)),key=geometry.uuid+'|'+ids.join(',');if(geometries.has(key))return geometries.get(key);
 const p=geometry.attributes.position;if(!geometry.attributes.normal||geometry.attributes.normal.count!==p.count)geometry.computeVertexNormals();const normal=geometry.attributes.normal,uv=geometry.attributes.uv,col=geometry.attributes.color;
 // 退化三角形、薄片和斜交实例偶有零法线，导出前统一为有限的单位向量。
 const nrm=normal.array.slice();
 for(let k=0;k<nrm.length;k+=3){
   const d=Math.hypot(nrm[k],nrm[k+1],nrm[k+2]);
   if(d>1e-10){nrm[k]/=d;nrm[k+1]/=d;nrm[k+2]/=d;}
   else{nrm[k]=0;nrm[k+1]=1;nrm[k+2]=0;}
 }
 const data={POSITION:accessor(p.array,3),NORMAL:accessor(nrm,3)};
 if(uv&&uv.count===p.count&&ids.some(id=>doc.materials[id].normalTexture||doc.materials[id].pbrMetallicRoughness.baseColorTexture)){
   data.TEXCOORD_0=accessor(uv.array,2);
 }
 if(ids.some(id=>doc.materials[id].normalTexture)){
   const surface=geometry.clone();
   if(!surface.index)surface.setIndex(Array.from({length:p.count},(_,k)=>k));
   surface.computeTangents();
   const t=surface.attributes.tangent.array.slice(),axis=new THREE.Vector3(),n=new THREE.Vector3();
   for(let k=0;k<t.length;k+=4){
     axis.fromArray(t,k);n.fromArray(nrm,k*.75);
     axis.addScaledVector(n,-axis.dot(n));
     if(!(axis.lengthSq()>1e-10))axis.set(0,Math.abs(n.z)>.7?1:0,Math.abs(n.z)>.7?0:1).cross(n);
     axis.normalize().toArray(t,k);t[k+3]=t[k+3]<0?-1:1;
   }
   data.TANGENT=accessor(t,4);surface.dispose();
 }
 if(col&&col.count===p.count&&mats.some(m=>m.vertexColors))data.COLOR_0=accessor(Array.from(col.array,c=>Math.max(0,Math.min(1,c))),col.itemSize);
 const indices=geometry.index?Array.from(geometry.index.array):Array.from({length:p.count},(_,i)=>i),groups=mats.length>1?geometry.groups:[{start:0,count:indices.length,materialIndex:0}],primitives=[];
 for(const g of groups){
   const index=indices.slice(g.start,g.start+g.count);if(!index.length)continue;
   const id=ids[g.materialIndex||0],m=doc.materials[id],attrs={...data};
   if(!m.normalTexture&&!m.pbrMetallicRoughness.baseColorTexture)delete attrs.TEXCOORD_0;
   if(!m.normalTexture)delete attrs.TANGENT;
   primitives.push({attributes:attrs,indices:accessor(index,1,5125),material:id,mode:4});
   stats.triangles+=index.length/3;
 }
 const index=doc.meshes.push({primitives})-1;geometries.set(key,index);return index;
}
const matrix=new THREE.Matrix4(),im=new THREE.Matrix4(),position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3(),tint=new THREE.Color();
scene.traverse(o=>{
 if(!o.isMesh||!o.visible)return;
 if(o.userData.renderBatch){stats.skippedRenderBatches++;return;}
 for(let p=o.parent;p;p=p.parent)if(!p.visible)return;
 const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.some(m=>m.isShaderMaterial)){stats.skippedShaderMeshes++;return;}
 if(!o.geometry.attributes.position?.count||o.geometry.index&&o.geometry.index.count===0){stats.emptyMeshes=(stats.emptyMeshes||0)+1;return;}o.geometry.computeBoundingBox();
 const count=o.isInstancedMesh?o.count:1;
 for(let i=0;i<count;i++){
  matrix.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,im);matrix.multiply(im);}if(matrix.determinant()===0)continue;
  matrix.decompose(position,rotation,scale);const reconstructed=new THREE.Matrix4().compose(position,rotation,scale);let exportGeometry=o.geometry;
  if(matrix.elements.some((v,j)=>Math.abs(v-reconstructed.elements[j])>1e-4)){
   // The oblique courtyard has genuine sheared instances. Bake their exact matrix, never approximate it as TRS.
   exportGeometry=o.geometry.clone();exportGeometry.applyMatrix4(matrix);position.set(0,0,0);rotation.identity();scale.set(1,1,1);stats.bakedShearNodes=(stats.bakedShearNodes||0)+1;
  }
  tint.setRGB(1,1,1);if(o.isInstancedMesh&&o.instanceColor){o.getColorAt(i,tint);if(!o.userData.campusInstanceLinear)tint.convertSRGBToLinear();}
  const name=(o.userData.parts?.[i]?.name||o.name||'mesh').replace(/\//g,'_')+'__'+doc.nodes.length;
  const node={name,mesh:mesh(exportGeometry,mats,tint),translation:position.toArray(),rotation:rotation.normalize().toArray(),scale:scale.toArray()};addNode(node,o);
  const b=o.geometry.boundingBox.clone().applyMatrix4(matrix);for(let k=0;k<3;k++){stats.bounds.min[k]=Math.min(stats.bounds.min[k],b.min.getComponent(k));stats.bounds.max[k]=Math.max(stats.bounds.max[k],b.max.getComponent(k));}
  if(matrix.determinant()<0)stats.mirroredNodes++;
 }
});
// glTF line modes are not a ray-traced surface. Retain track markings, wires and tower bars as thin prisms.
const lineUnit=new THREE.BoxGeometry(1,1,1),axisY=new THREE.Vector3(0,1,0);
scene.traverse(o=>{
 if(o.isSprite){stats.replacedSunSprites=(stats.replacedSunSprites||0)+1;return;}
 if(!o.isLine||!o.visible)return;for(let p=o.parent;p;p=p.parent)if(!p.visible)return;
 const p=o.geometry.attributes.position;if(!p?.count)return;const ix=o.geometry.index?Array.from(o.geometry.index.array):Array.from({length:p.count},(_,i)=>i);
 const count=o.isLineSegments?Math.floor(ix.length/2):ix.length-(o.isLineLoop?0:1);
 for(let i=0;i<count;i++){
  const a=new THREE.Vector3().fromBufferAttribute(p,ix[o.isLineSegments?i*2:i]).applyMatrix4(o.matrixWorld),b=new THREE.Vector3().fromBufferAttribute(p,ix[o.isLineSegments?i*2+1:(i+1)%ix.length]).applyMatrix4(o.matrixWorld);
  const direction=b.clone().sub(a),length=direction.length();if(length<1e-6)continue;direction.normalize();
  const up=Math.abs(direction.y)>.99?new THREE.Vector3(0,0,1):axisY,right=new THREE.Vector3().crossVectors(direction,up).normalize(),third=new THREE.Vector3().crossVectors(right,direction).normalize();
  const basis=new THREE.Matrix4().makeBasis(right,direction,third),quat=new THREE.Quaternion().setFromRotationMatrix(basis),center=a.clone().add(b).multiplyScalar(.5),width=o.isLineLoop?.055:.014;
  const node={name:(o.name||'线段').replace(/\//g,'_')+'__'+doc.nodes.length,mesh:mesh(lineUnit,[o.material],new THREE.Color(0xffffff)),translation:center.toArray(),rotation:quat.toArray(),scale:[width,length,o.isLineLoop?.006:width]};
  addNode(node,o);stats.lineSegmentsPreserved=(stats.lineSegmentsPreserved||0)+1;
 }
});
finishGroups();
stats.approximations.push('WebGL line primitives converted to narrow physical prisms for ray tracing; decorative sun sprite replaced by physical sky/sun');
stats.approximations.push('Browser-unlit signs, cloud meshes and line paint receive diffuse physical lighting in Vork');
doc.buffers.push({byteLength:offset});const json=Buffer.from(JSON.stringify(doc));const jsonPad=Buffer.alloc((4-json.length%4)%4,32),bin=Buffer.concat(blocks),header=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);
header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(12+8+json.length+jsonPad.length+8+bin.length,8);jh.writeUInt32LE(json.length+jsonPad.length,0);jh.writeUInt32LE(0x4e4f534a,4);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);
if(standalone&&fingerprint()!==sceneSHA256)throw Error('导出期间页面版本发生变化');
const file=path.join(out,'campus.glb');fs.writeFileSync(file,Buffer.concat([header,jh,json,jsonPad,bh,bin]));
stats.nodes=doc.nodes.length;stats.sharedMeshes=doc.meshes.length;stats.materials=doc.materials.length;stats.textures=doc.textures.length;stats.bytes=fs.statSync(file).size;stats.sha256=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
if(standalone){
 stats.source=path.relative(root,html);stats.sceneSHA256=sceneSHA256;
 stats.areas=grouped.size;stats.embeddedFilmImages=doc.images.filter(t=>t.name.startsWith('视频局部')).length;
 stats.approximations=[
  '米制几何，建筑高度、内装、道路标高按影像估计。',
  '保留正常浏览时的门头和倒计时牌，隐藏备用画面及可选的人群。',
  '静态模型不包含第一人称、对照界面、浏览器天空、水面反射和动画。线条转为细棱柱。'
 ];
 fs.writeFileSync(path.join(out,'export-report.json'),JSON.stringify(stats,null,2)+'\n');
 console.log(JSON.stringify(stats));return;
}
const env={...process.env,VORK_NO_UPDATE_NOTIFIER:'1',VORK_CACHE_DIR:path.join(root,'.scene-review/vork-cache')};
const sky=JSON.parse(cp.execFileSync(runtime,['std','sky',JSON.stringify({sun_elevation:.95,sun_rotation:-1.0,aerosol_density:1.5})],{env,encoding:'utf8',windowsHide:true}));
sky.nodes.find(n=>n.shape==='sun').angle=.035;
const cameras=[{name:'bridge',eye:[98,18.3,47],target:[76.5,7.4,57],fov:35,space:'east'},{name:'lake',eye:[87,6.5,67.7],target:[104.1,10.5,48.5],fov:54,space:'east'},{name:'field',eye:[25,9,-24],target:[96,10,40],fov:54},{name:'senior',eye:[35,35,15],target:[0,15,116],fov:54}];
for(const c of cameras){const map=p=>{if(c.space==='east'){const q=get(`eastCourtPlanPoint(${p[0]},${p[2]})`);return[q[0],p[1],q[1]];}return p;};c.eye=map(c.eye);c.target=map(c.target);
 const world={version:2,materials:sky.materials,nodes:[{type:'asset',name:'Campus',file:'campus.glb'},...sky.nodes,{type:'camera',name:'PhotoCamera',translation:c.eye,target:c.target,material:{program:'std/camera',inputs:{fit:'vertical',sensor_height:24,lens:12/Math.tan(c.fov*Math.PI/360),clip_start:.1,clip_end:3000}}}],composition:{space:'3d',view:{program:'std/agx',inputs:{look:'medium_high_contrast',exposure:-4}}},render:{camera:'PhotoCamera',resolution:[1200,800],duration:1}};
 fs.writeFileSync(path.join(out,c.name+'.json'),JSON.stringify(world,null,2));}
fs.writeFileSync(path.join(out,'export-report.json'),JSON.stringify({...stats,cameras},null,2));
fs.writeFileSync(path.join(out,'CREDITS.md'),'Geometry and existing procedural textures: campus project, retained and converted to glTF.\nNew water-wave normal texture: generated mathematically by src/scene/appearance.js.\nNo new third-party model or texture was downloaded.\nSky and sunlight: Vork std/sky; browser fog and glow are not exported as volumes.\nBrowser-unlit signs and markings are relit as diffuse surfaces for physical exposure; alpha masks remain transparent.\nReference photos are used for checking; they are not embedded in the GLB.\n');
console.log(JSON.stringify(stats));
}
exportCampus().catch(error=>{console.error(error);process.exitCode=1;});
