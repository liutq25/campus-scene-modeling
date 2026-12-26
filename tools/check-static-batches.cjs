/* node --expose-gc tools/check-static-batches.cjs 旧目录 新目录 报告.json [轮数]
 * 在同一个内存场景交替调用旧版与新版合批逻辑。计时仅包括合批，不含建模、GPU 和校验。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const roots=process.argv.slice(2,4).map(d=>path.resolve(d)),file=process.argv[4],rounds=Number(process.argv[5]||8);
const read=(p,key)=>fs.readFileSync(path.join(p,key),'utf8').replace(/\r\n/g,'\n');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(roots.length,2);assert(Number.isInteger(rounds)&&rounds>=2);
const app=roots.map(p=>sha(fs.readFileSync(path.join(p,'dist/campus.js'))));
const src='core/optimization.js',main=roots[1];
const names=JSON.parse(read(main,'src/manifest.json')).scripts;
assert.deepEqual(names,JSON.parse(read(roots[0],'src/manifest.json')).scripts);
for(const k of names)if(k!==src)assert.equal(sha(read(roots[0],'src/'+k)),sha(read(main,'src/'+k)),k);
const {get,scene}=require('./load-scene.cjs')(path.join(main,JSON.parse(read(main,'src/manifest.json')).entry),'all');
assert.equal(get('campusDisplay'),null);
const run=roots.map(p=>get('(()=>{'+read(p,'src/'+src)+'\n;return optimizeStaticScene;})()'));
const report={app,rounds,node:process.version,gc:!!global.gc,times:[[],[]],complete:false};
const detach=()=>{
 const batch=scene.children.filter(o=>o.userData.renderBatch);assert.equal(batch.length,1);
 scene.remove(batch[0]);scene.matrixWorldAutoUpdate=true;
 scene.traverse(o=>{if(o.userData.batchedSource){assert.equal(o.layers.mask,2);o.layers.set(0);delete o.userData.batchedSource;}});
};
const fingerprint=()=>{
 const groups=scene.children.filter(o=>o.userData.renderBatch);assert.equal(groups.length,1);
 const h=crypto.createHash('sha256'),add=v=>h.update(JSON.stringify(v)+'\n');
 let instances=0,geometries=0;
 for(const b of groups[0].children){
   const g=b.geometry,s=b.userData.sources;
   assert(b.isInstancedMesh&&b.count===s.length);instances+=b.count;geometries++;
   add([b.name,b.count,b.castShadow,b.receiveShadow,b.renderOrder,b.userData.worldBounds,
     [].concat(b.material).map(m=>m.id),s.map(q=>[q.object.id,q.index]),g.type,g.groups,g.drawRange]);
   for(const [name,a]of [['#',g.index],...Object.entries(g.attributes),['matrix',b.instanceMatrix],['color',b.instanceColor]]){
     if(!a)continue;
     add([name,a.itemSize,a.array.constructor.name,a.normalized]);h.update(a.array);
   }
 }
 scene.traverse(o=>{if(!o.userData.renderBatch&&o.isMesh)add([o.id,o.layers.mask,!!o.userData.batchedSource]);});
 return {groups:geometries,instances,sha:h.digest('hex')};
};
const original=fingerprint();
assert(original.instances>1000);report.model=original;detach();
for(let pass=0;pass<=rounds;pass++){
 for(const i of pass%2?[1,0]:[0,1]){
   if(global.gc)global.gc();
   const t=performance.now(),b=run[i](),dt=performance.now()-t;
   assert.deepEqual(fingerprint(),original);
   assert.equal(b.stats.batches,original.groups);
   if(pass)report.times[i].push(dt);
   detach();
 }
}
const median=x=>{const a=x.slice().sort((u,v)=>u-v);return .5*(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)]);};
report.ms=report.times.map(median);
report.complete=true;
if(file)fs.writeFileSync(file,JSON.stringify(report,null,1)+'\n');
console.log(JSON.stringify(report));
