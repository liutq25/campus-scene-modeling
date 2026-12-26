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
 const center=get('schoolStairs.flights').filter(f=>f.id==='senior-center');
 const data={center: center.map(f=>[f.floor,f.lane,...f.start,...f.end]),frontier:[],app:digest(path.join(folder,'dist/campus.js')),counts,groups:{},west:[],former:[],obstructions:[],barriers:[]};
 for(const [id,n]of Object.entries(names)){
   const a=[];
   scene.traverse(o=>{if(o.name===n)a.push(o)});
   if(!a.length)continue;
   assert.equal(a.length,1,n+' 重复生成');
   const h=crypto.createHash('sha256'),localHash=crypto.createHash('sha256');
   let meshes=0,instances=0,innerLining=0;
   const feed=arr=>{const b=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength);h.update(b);localHash.update(b);};
   a[0].traverse(o=>{
     if(!o.isMesh||o.userData.renderBatch)return;
     meshes++;instances+=o.isInstancedMesh?o.count:1;
     h.update(o.name);h.update(JSON.stringify(o.matrixWorld.toArray()));
     localHash.update(o.name);
     for(let p=o;p;p=p.parent){localHash.update(JSON.stringify(p.matrix.toArray()));if(p===a[0])break;}feed(o.geometry.attributes.position.array);
     if(o.geometry.index)feed(o.geometry.index.array);
     // 仅新加的弧台直肩白内衬不属于旧版指纹。梯级、斜板和弧台逐顶点、逐实例核对。
     if(o.isInstancedMesh){
       const a=o.instanceMatrix.array;
       for(let k=0;k<o.count;k++){
         if(id==='east'&&o.userData.parts?.[k]?.name==='东端弧台直肩浅色内衬'){innerLining++;continue;}
         feed(a.subarray(16*k,16*k+16));
       }
     }
   });
   data.groups[id]={meshes,instances,innerLining,relative:localHash.digest('hex'),geometry:h.digest('hex')};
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
 const hall=scene.getObjectByName('高三临街会议室')?.userData.meeting;
 if(!hall)return data;
 data.room=hall;
 assert.equal(planes.inner,-45.35);
 assert.deepEqual(Array.from(hall.doors),[-51.66,-43.53]);
 for(const [f,y]of planes.level.entries()){
   let cells=0,missing=0,collisions=0,treads=0,err=0;
   for(let j=-582;j<=-459;j++)for(let k=27;k<=188;k++){
     const p=at(j/10,y,k/10),q=p.clone(),s=world.support(p.x,p.z,y+.06,y-.06);
     cells++;
     if(!Number.isFinite(s))missing++;else err=Math.max(err,Math.abs(s-y));
     if(Number.isFinite(world.support(p.x,p.z,y+2.68,y-.03,true)))treads++;
     world.resolve(q);
     if(q.distanceTo(p)>.005){collisions++;if(data.obstructions.length<10)data.obstructions.push({p:[j/10,y,k/10],hit:loc(q).toArray()});}
   }
   const tests=[],both=(a,b)=>tests.push(measure(a,b),measure(b,a));
   for(const x of [-57.5,-55.3,-52,-50.68,-48,-46.4]){
     const inset=x<-52.3;
     both([x,y,inset?2.85:.5],[x,y,inset?18.66:20.17]);
   }
   for(const z of [3.25,6.6,9.615,10.75,11.885,15.44,18.31]){
     both([-58.23,y,z],[-45.97,y,z]);
     if(f)data.barriers.push(measure([-47.22,y,z],[-44.1,y,z]));
     data.barriers.push(measure([-56,y,z],[-60,y,z]));
   }
   for(const z of [0,19.9,21.37])data.frontier.push(measure([-50.68,y,z],[-46.8,y,z]));
   data.west.push({floor:f+1,y,cells,missing,collisions,treads,err,tests});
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
     assert(through);
     assert.deepEqual(Array.from(marked.bridge),[-53.5,-38.92]);
     assert.deepEqual(Array.from(t.openSpan),[floor===5?-53.5:-41.68,-38.92]);
     const row={floor,y,through,samples:0,missing:0,unexpected:0,rails:[],paths:[]};
     for(const [xa,xb,za,zb]of [[west+.29,-39.27,2.69,front-.26],[west+.29,-39.27,back+.28,18.81],
       ...(floor===5?[[west+.29,-39.22,-1.66,23],[west+.29,-41,-8.67,-1.83],[west+.29,-40.05,23,32.09],[west+.29,-48.55,-10.01,-8.44]]:
       [[floor===3?-53.31:-41.64,-39.16,front-.01,back+.03]])]){
      for(let x=xa;x<xb;x+=.13)for(let z=za;z<zb;z+=.14){
       row.samples++;
       if(!(Math.abs(support(x,y,z)-y)<.027))row.missing++;
      }
     }
     if(floor<5){
       // 排查四楼横板切穿挑空厅和旧空中栏杆。三楼有街侧窗下挑檐，只查挑檐以外。
       const limit=floor===3?-58.99:-41.87;
       for(let x=west+.1;x<=limit;x+=.15)for(let z=6;z<=15.6;z+=.13){
        if(Number.isFinite(support(x,y,z)))row.unexpected++;
        row.samples++;
       }
       for(const x of [west+.61,-55,-48.4,-44.98]){
        row.rails.push(measure([x,y,front-1],[x,y,front+1]),measure([x,y,back+1],[x,y,back-1]));
       }
       // 经过同一座楼梯的两翼走廊，整段前后通行，不在门内复位。
       for(const x of floor===3?[-40.09,-51.66,-43.53]:[-40.09]){
         row.paths.push(measure([x,y,.34],[x,y,21.24]),measure([x,y,21.24],[x,y,.34]));
       }
       for(const z of [7.51,10.72,13.47]){
         row.rails.push(measure([-40.34,y,z],[-37.92,y,z]),measure([-40.34,y,z],[-42.68,y,z]));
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
 assert.equal(s.center.length,12);
 s.center.forEach(([floor,lane,x,y,z,toX,toY,toZ],i)=>{
   assert.equal(floor,1+Math.floor(i/2));assert.equal(lane,i%2);
   assert.equal(z,lane?13:10.52);assert.equal(z,toZ);
   assert.equal(x,i===0?-22.54:lane?-27.49:-24.01);assert.equal(toX,lane?-24.01:-27.49);assert(toY>y);
 });
 assert(!s.counts['senior-west']&&!s.counts['senior-south']);
 assert.equal(s.counts['senior-center'],122);
 assert(s.extensions&&s.room);
 assert.equal(s.groups.east.innerLining,12);
 assert.equal(s.west.length,2);
 assert.equal(s.counts['senior-east'],132);
 assert.deepEqual(s.extensions.map(k=>[k.floor,k.through]),[[3,true],[4,true],[5,true]]);
 assert.equal(s.above.length,2);
 for(const a of s.above)assert(a.samples>14000&&!a.unexpected,JSON.stringify(a));
 const open=m=>assert(!m.gaps&&m.miss<.008&&m.vertical<.004,JSON.stringify(m));
 for(const q of s.extensions){
   assert(q.samples>11000&&!q.missing&&!q.unexpected,JSON.stringify([q.floor,q.samples,q.missing,q.unexpected]));
   if(q.floor===5)assert(q.removed>26000);
   assert.equal(q.paths.length,[10,6,24][q.floor-3]);assert.equal(q.rails.length,q.floor===5?0:14);
   for(const m of q.paths)open(m);
   for(const m of q.rails)assert(!m.gaps&&m.miss>1&&m.miss<1.68&&m.vertical<.004,JSON.stringify(m));
 }
 assert(!s.former.length,JSON.stringify([...new Set(s.former)]));
 for(const f of s.west){
   assert(f.cells>20000&&!f.missing&&!f.collisions&&!f.treads&&f.err<.004,JSON.stringify([f.floor,s.obstructions]));
   assert.equal(f.tests.length,26);
   for(const t of f.tests)open(t);
 }
 for(const t of s.frontier)open(t);
 assert.equal(s.barriers.length,21);
 for(const p of s.barriers){
   const edge=p.b[0]===-60?-58.79:-45.35;
   assert(!p.gaps&&p.miss>1&&Math.abs(p.end[0]-edge)<.69&&p.vertical<.004,JSON.stringify(p));
 }
 if(old){
   // 对照换向前的旧记录时，中轴和邻接门洞为本次修改目标。东端梯和正门弧阶必须逐顶点相同。
   const beforeTurn=!old.center||old.center[0][4]===13;
   const beforePortal=old.counts['senior-center']===120;
   if(beforePortal&&!beforeTurn)assert.deepEqual(Array.from(s.center.slice(1),v=>Array.from(v)),old.center.slice(1),'只延长首层第一跑');
   if(beforePortal)assert.equal(s.counts['senior-center'],old.counts['senior-center']+2);
   for(const id of (beforeTurn?['front','east']:beforePortal?['front','east','A']:['front','B','east','bridge'])){
     assert(old.groups[id]&&s.groups[id],id);
     assert.equal(old.groups[id].relative,s.groups[id].relative,'保留原网格 '+id);
   }
   for(const id of ['senior-center','senior-east','east-round','east-entry']){
     if(id in old.counts&&!(id==='senior-center'&&beforePortal))assert.equal(s.counts[id],old.counts[id],id);
   }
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
