/* 以同一套测量同时读取根目录和独立构建，保留每一层的落脚读数。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {entry,digest}=require('./render-school-corrections.cjs');
function inspect(folder){
 const {scene,THREE:T,get}=require('./load-scene.cjs')(path.join(folder,entry));
 const at=get('seniorWorldPoint'),C=get('SENIOR_COURTYARD'),world=get('createWalkingWorld()');
 const counts={};
 for(const {id,count} of get('schoolStairs.flights'))counts[id]=(counts[id]||0)+count;
 const names={Aold:'高三楼西端连接楼梯间',A:'高三临街同层连廊',B:'高三中央连廊西侧主楼梯间',
   east:'高三楼东端连接楼梯间',bridge:'高三前后排中央连廊天桥',front:'高三楼弧形入口台阶'};
 const data={frontier:[],app:digest(path.join(folder,'dist/campus.js')),counts,groups:{},west:[],former:[],obstructions:[],barriers:[]};
 for(const [id,n]of Object.entries(names)){
   const a=[];
   scene.traverse(o=>{if(o.name===n)a.push(o)});
   if(!a.length)continue;
   assert.equal(a.length,1,n+' 重复生成');
   const h=crypto.createHash('sha256'),localHash=crypto.createHash('sha256');
   let meshes=0,instances=0;
   const feed=arr=>{const b=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength);h.update(b);localHash.update(b);};
   a[0].traverse(o=>{
     if(!o.isMesh||o.userData.renderBatch)return;
     meshes++;instances+=o.isInstancedMesh?o.count:1;
     h.update(o.name);h.update(JSON.stringify(o.matrixWorld.toArray()));
     localHash.update(o.name);
     for(let p=o;p;p=p.parent){localHash.update(JSON.stringify(p.matrix.toArray()));if(p===a[0])break;}feed(o.geometry.attributes.position.array);
     if(o.geometry.index)feed(o.geometry.index.array);
     if(o.isInstancedMesh)feed(o.instanceMatrix.array);
   });
   data.groups[id]={meshes,instances,relative:localHash.digest('hex'),geometry:h.digest('hex')};
 }
 // 逆变换后逐件扫旧梯井。即使残留物改了名、换了父级或已被合批也不能漏掉。
 const pos=at(0,0,0),inv=new T.Matrix4().makeBasis(at(1,0,0).sub(pos),at(0,1,0).sub(pos),at(0,0,1).sub(pos)).setPosition(pos).invert();
 const loc=v=>v.clone().applyMatrix4(inv);
 const matrix=new T.Matrix4(),im=new T.Matrix4(),box=new T.Box3(),c=new T.Vector3();
 const core=new T.Box3(new T.Vector3(-55.2,C.groundY+.05,8.51),new T.Vector3(-50.58,C.height-.31,12.98));
 scene.traverse(o=>{
   if(!o.isMesh||o.userData.renderBatch||!o.visible)return;
   const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
   for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
     matrix.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,im);matrix.multiply(im);}
     box.copy(g.boundingBox).applyMatrix4(matrix);
     if(!box.intersectsBox(core))continue;
     const p=o.userData.parts?.[k]||o.userData,n=p.name||o.name;
     if(p.stair||p.flightTread||p.stairSpine||p.halfLanding||/梯段|转角栏杆|半层|踏步|踢面|梯井|斜栏板|楼梯|扶手/.test(n))
       data.former.push(n);
   }
 });
 const planes=scene.getObjectByName(names.A)?.userData.levelGallery;
 if(!planes)return data;
 data.params=planes;
 const measure=(a,b)=>{
   const start=at(...a),end=at(...b),body=world.createBody(start),p=body.position;
   const n=Math.ceil(start.distanceTo(end)/.04),delta=end.clone().sub(start).multiplyScalar(1/n);
   let lost=0,vertical=0,peak=0,gaps=0;
   for(let i=1;i<=n;i++){
     const prev=p.clone();world.move(body,delta.x,delta.z,.01);
     lost=Math.max(lost,Math.abs(p.distanceTo(prev)-delta.length()));
     peak=Math.max(peak,Math.abs(prev.y-p.y));vertical=Math.max(vertical,Math.abs(start.y-p.y));
     if(!body.grounded||!Number.isFinite(world.support(p.x,p.z,p.y+.015,p.y-.03)))gaps++;
   }
   return {a,b,n,start:start.toArray(),end:loc(p).toArray(),distance:start.distanceTo(end),miss:p.distanceTo(end),lost,vertical,peak,gaps};
 };
 for(const [f,y]of planes.level.entries()){
   let edgeCells=0,edgeHits=0,cells=0,missing=0,collisions=0,treads=0,err=0;
   for(let j=-220;j<=-201;j++)for(let k=34;k<=52;k++){
     const p=at(j/4,y,k/4),q=p.clone(),s=world.support(p.x,p.z,y+.06,y-.06);
     cells++;
     if(!Number.isFinite(s))missing++;else err=Math.max(err,Math.abs(s-y));
     if(Number.isFinite(world.support(p.x,p.z,y+2.68,y-.03,true)))treads++;
     world.resolve(q);
     if(j>=-202&&(k<=35||k>=51)&&f){edgeCells++;if(q.distanceTo(p)>.005)edgeHits++;}
     else if(q.distanceTo(p)>.005){collisions++;if(data.obstructions.length<10)data.obstructions.push({p:[j/4,y,k/4],hit:loc(q).toArray()});}
   }
   const tests=[];
   for(const [a,b]of [[[-56.02,y,9.615],[-50.28,y,9.615]],[[-50.28,y,11.885],[-56.02,y,11.885]],[[-50.68,y,.50],[-50.68,y,19.90]]]){
     tests.push(measure(a,b),measure(b,a));
   }
   for(const z of [0,19.9,21.37])data.frontier.push(measure([-50.68,y,z],[-46.8,y,z]));
   data.west.push({floor:f+1,y,edgeCells,edgeHits,cells,missing,collisions,treads,err,tests});
   if(f)data.barriers.push(measure([-51,y,10.75],[-46.4,y,10.75]));
 }
 const marked=scene.getObjectByName('高三西侧两排延伸天台')?.userData.terrace;
 if(marked){
   const top=marked.levels;
   assert.equal(top.length,3);
   data.extensions=[];
   const support=(x,y,z)=>{
    const q=at(x,y,z);
    return world.support(q.x,q.z,y+.055,y-.055);
   };
   for(const t of top){
     const {floor,y,front,back,through}=t;
     const west=[-63.30,-58.40,-53.50][floor-3];
     assert(Math.abs(west-t.limits[0])<1e-6&&t.limits[1]===-38.92);
     assert(front===5.42&&back===16.2);
     if(through)assert.deepEqual(Array.from(marked.bridge),[west,-38.92]);
     const row={floor,y,through,samples:0,missing:0,unexpected:0,rails:[],paths:[]};
     for(const [xa,xb,za,zb]of [[west+.29,-39.27,2.69,front-.26],[west+.29,-39.27,back+.28,18.81],
       ...(through?[[west+.29,-39.22,-1.66,23],[west+.29,-41,-8.67,-1.83],[west+.29,-40.05,23,32.09],[west+.29,-48.55,-10.01,-8.44]]:[])]){
      for(let x=xa;x<xb;x+=.13)for(let z=za;z<zb;z+=.14){
       row.samples++;
       if(!(Math.abs(support(x,y,z)-y)<.027))row.missing++;
      }
     }
     if(!through){
       for(let x=west+.1;x<=-39.15;x+=.15)for(let z=6;z<=15.6;z+=.13){
        if(Number.isFinite(support(x,y,z)))row.unexpected++;
        row.samples++;
       }
       for(const x of [west+.61,-55,-48.4,-44,-40.25]){
        row.rails.push(measure([x,y,front-1],[x,y,front+1]),measure([x,y,back+1],[x,y,back-1]));
       }
     }else{
       // 旧槽、两翼及真正的新临街边。清除范围仅查本层地面，不误把下层退台当成残留。
       row.removed=0;
       for(let x=-63.45;x<west-.42;x+=.115)for(let z=-10.28;z<35.3;z+=.14){
         if(Number.isFinite(support(x,y,z)))row.unexpected++;
         row.removed++;
       }
       for(const x of [-52.08,-50.24,-48.44,-47.63,-46.5,-45,-43.5,-42,-40.87,-39.7]){
        row.paths.push(measure([x,y,.16],[x,y,20.36]),measure([x,y,20.36],[x,y,.16]));
       }
     }
     for(const z of [2.91,18.58]){
       row.paths.push(measure([-44,y,z],[west+.7,y,z]),measure([west+.7,y,z],[-44,y,z]));
     }
     data.extensions.push(row);
   }
   data.above=[];
   for(const f of [5,6]){
    const y=5.05+(f-1)*C.floorH;
    let samples=0,unexpected=0;
    for(let x=-57;x<=-40.97;x+=.24)for(let z=-8.7;z<=31.2;z+=.18){
     if(Number.isFinite(support(x,y,z)))unexpected++;
     samples++;
    }
    data.above.push({floor:f+1,samples,unexpected});
   }
 }
 return data;
}
function validate(s,old){
 assert(s.groups.A&&!s.groups.Aold&&s.groups.B&&s.groups.east);
 assert(!s.counts['senior-west']&&!s.counts['senior-south']);
 assert.equal(s.counts['senior-center'],120);
 if(s.extensions){
   assert.equal(s.west.length,2);
   assert.equal(s.counts['senior-east'],132);
   assert.deepEqual(s.extensions.map(k=>[k.floor,k.through]),[[3,false],[4,false],[5,true]]);
   assert.equal(s.above.length,2);
   for(const a of s.above)assert(a.samples>14000&&!a.unexpected,JSON.stringify(a));
   for(const q of s.extensions){
     assert(q.samples>12000&&!q.missing&&!q.unexpected,JSON.stringify([q.floor,q.samples,q.missing,q.unexpected]));
     if(q.through)assert(q.removed>26000);
     assert.equal(q.paths.length,q.through?24:4);assert.equal(q.rails.length,q.through?0:10);
     for(const m of q.paths)assert(!m.gaps&&m.miss<.008&&m.vertical<.004,JSON.stringify(m));
     for(const m of q.rails)assert(!m.gaps&&m.miss>1&&m.miss<1.6&&m.vertical<.004,JSON.stringify(m));
   }
 }else assert.equal(s.west.length,7);
 assert(!s.former.length,JSON.stringify([...new Set(s.former)]));
 for(const f of s.west){
   assert(f.edgeHits===f.edgeCells&&!f.missing&&!f.collisions&&!f.treads&&f.err<.004,JSON.stringify([f.floor,s.obstructions]));
   for(const t of f.tests)assert(!t.gaps&&t.miss<.008&&t.vertical<.004,JSON.stringify(t));
 }
 for(const [i,t]of s.frontier.entries()){
   if(i%3===2)continue; // z=21.37 是额外测读，低层在原退台实墙内，不能作为穿门路线。
   if(i%3===0&&i>=15)assert(!t.gaps&&t.miss>1.5,'退台板边未拦截');
   else assert(!t.gaps&&t.miss<.008&&t.vertical<.004,JSON.stringify(t));
 }
 for(const p of s.barriers)assert(!p.gaps&&p.miss>1&&p.end[0]<-47.85&&p.end[0]>-49.01,JSON.stringify(p));
 if(old){
   if(s.extensions){
     assert(old.groups.front&&s.groups.front);
     assert.equal(old.groups.front.relative,s.groups.front.relative,'保留原弧阶');
     for(const id of ['senior-center','senior-east','east-round','east-entry']){
       if(id in old.counts)assert.equal(s.counts[id],old.counts[id],id);
     }
     return;
   }
   assert(old.groups.Aold&&!old.groups.A);
   for(const n of ['B','east','bridge','front']){
     const a=old.groups[n],b=s.groups[n];
     if(!a&&!b)continue;
     assert(a&&b,n);
     if(old.counts['senior-west'])assert.equal(a.geometry,b.geometry,n+' world');
     else assert(a.relative&&a.relative===b.relative,n+' local');
   }
   for(const [k,c] of Object.entries(old.counts))if(k!=='senior-west')assert.equal(s.counts[k],c,k);
 }
}
if(require.main===module){
 const [folder,report,ref]=process.argv.slice(2);
 const data=inspect(path.resolve(folder));
 fs.writeFileSync(report,JSON.stringify(data,null,1)+'\n');
 if(ref!=='--baseline')assert(data.extensions,'三至五楼挑台数据缺失');
 if(ref!=='--baseline')validate(data,ref?JSON.parse(fs.readFileSync(ref,'utf8')):null);
 console.log(data.app.slice(0,10),data.west.length,data.counts['senior-center'],data.counts['senior-west']||0);
}
module.exports={inspect,validate};
