/* node tools/check-static-buffers.cjs 项目目录 结果.json
 * 对照合并前后各几何体的索引、属性、组、绘制范围及每一个字节。用独立底层数组统计实际引用量。
 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const {scene,get,THREE:T}=require('./load-scene.cjs')(path.join(root,require(path.join(root,'src/manifest.json')).entry),'all');
const hash=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const geometries=new Set(),app=hash(),classNames={};
scene.traverse(o=>{
 if(!o.isMesh)return;
 for(const g of [o.geometry,...(o.userData.deskDetail||[])])if(g)geometries.add(g);
});
for(const g of geometries)classNames[g.type]=(classNames[g.type]||0)+1;
assert.equal(get('campusDisplay'),null);
const stamps=new Map(),changes={};
function audit(){
 const digest=crypto.createHash('sha256'),payload=crypto.createHash('sha256'),backing=new Set(),attributes=new Set();
 let logical=0,bytes=0;
 const add=info=>digest.update(JSON.stringify(info)+'\n');
 for(const g of geometries){
   const m=stamps.get(g)||new Map();stamps.set(g,m);
   add([g.type,g.drawRange,g.groups]);
   for(const [key,a] of [['#',g.index],...Object.entries(g.attributes)]){
     if(!a)continue;
     const v=a.array;assert(ArrayBuffer.isView(v),key);
     add([key,a.constructor.name,a.name,a.usage,a.version,a.gpuType,a.itemSize,a.normalized,a.count,a.updateRange,
       a.isInterleavedBufferAttribute,a.isInstancedBufferAttribute,v.constructor.name,v.byteOffset,v.byteLength]);
     const tags={attribute:a.constructor.name,name:a.name,version:a.version,usage:a.usage,kind:v.constructor.name};
     if(m.has(key)){
       for(const k of Object.keys(tags))if(m.get(key)[k]!==tags[k])changes[k]=(changes[k]||0)+1;
     }else m.set(key,tags);
     const view=Buffer.from(v.buffer,v.byteOffset,v.byteLength);
     digest.update(view);payload.update(view);
     if(!backing.has(v.buffer)){bytes+=v.buffer.byteLength;backing.add(v.buffer);}
     logical+=v.byteLength;attributes.add(a);
   }
 }
 return {attributes:attributes.size,buffers:backing.size,bytes,logical,payload:payload.digest('hex'),signature:digest.digest('hex')};
}
const before=audit(),display=get('prepareDisplayCache()'),after=audit();
const {sharedAttributes,savedBytes}=display.stats;
assert.equal(before.payload,after.payload);
if(!process.argv.includes('--baseline'))assert.equal(before.signature,after.signature);
assert.equal(before.logical,after.logical);
assert(after.bytes<before.bytes&&geometries.size>1000);
const report={app,geometries:geometries.size,classes:classNames,changes,before,after,sharedAttributes,savedBytes,
  released:before.bytes-after.bytes,negative:[],complete:false};
// 当前场景不存在绘制中修改的建筑顶点。在同一内存场景中另加合成样例检查例外分支。
if(!process.argv.includes('--baseline')){
 const material=new T.MeshBasicMaterial(),sample=new Float32Array(96);
 for(let j=0;j<sample.length;j++)sample[j]=Math.sin(j+.39261);
 sample[1]=0;
 const pairs=[];
 function pair(key,modify,expect=false){
   const a=new T.BufferGeometry(),b=new T.BufferGeometry();
   for(const g of [a,b])g.setAttribute('position',new T.BufferAttribute(sample.slice(),3));
   const shape=modify(b,b.attributes.position)||b;
   scene.add(new T.Mesh(a,material),key==='skin'?new T.SkinnedMesh(shape,material):new T.Mesh(shape,material));pairs.push({key,a,b:shape,expect});
 }
 pair('equal',()=>{},true);
 pair('negative zero',b=>{b.attributes.position.array[1]=-0;});
 pair('one byte',(_,a)=>{new Uint8Array(a.array.buffer)[5]^=1;});
 pair('different constructor',g=>g.setAttribute('position',new T.Float32BufferAttribute(sample,3)));
 pair('name',(_,a)=>{a.name='custom';});
 pair('version',(_,a)=>{a.needsUpdate=true;});
 pair('normalized',(_,a)=>{a.normalized=true;});
 pair('size',(_,a)=>{a.itemSize=4;});
 pair('gpuType',(_,a)=>{a.gpuType=123;});
 pair('dynamic',(_,a)=>{a.setUsage(T.DynamicDrawUsage);});
 pair('morph',g=>{g.morphAttributes.normal=[new T.BufferAttribute(sample.slice(),3)];});
 pair('animated',g=>{g.userData.dynamic=true;});
 pair('partial update',(_,a)=>{a.updateRange.count=4;});
 pair('custom upload',(_,a)=>{a.onUpload(()=>{});});
 pair('instanced',g=>g.setAttribute('position',new T.InstancedBufferAttribute(sample.slice(),3)));
 pair('instanced geometry',b=>new T.InstancedBufferGeometry().setAttribute('position',b.attributes.position));
 pair('skin',()=>{});
 pair('interleaved',g=>g.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(sample.slice(),3),3,0)));
 pair('view',g=>{
   const a=new Float32Array(sample.length+1);a.set(sample);
   return g.setAttribute('position',new T.BufferAttribute(a.subarray(0,sample.length),3));
 });
 get('prepareDisplayCache()');
 for(const {key,a,b,expect} of pairs){
   assert.equal(a.attributes.position===b.attributes.position,expect,key);
   if(!expect)report.negative.push(key);
 }
 assert.deepEqual(after,audit());
 assert(report.released>8*1024*1024);
 assert.equal(report.released,savedBytes);
}
assert.equal(hash(),app);report.complete=true;
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
console.log(JSON.stringify({app,before,after,changes,released:report.released,sharedAttributes,savedBytes,negative:report.negative.length}));
