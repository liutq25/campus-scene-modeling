/* 小学部三天井。比对地形网格和脚下的碰撞面，逐级检测净空、护栏与实走。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const hash=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const report={app:hash(),issues:[],ground:0,outline:0,tiles:0,steps:0,headroom:99,barriers:0,clear:0,level:0,walks:[]};
const {scene,get,THREE:T}=require('./load-scene.cjs')(path.join(root,require(path.join(root,'src/manifest.json')).entry));
scene.updateMatrixWorld(true);
const P=get('PRIMARY_WELLS'),W=get('createWalkingWorld()'),g=scene.getObjectByName('西侧内院回形楼');
const terrain=['校区周边地形','沿下穿路开口的操场层地面'].map(k=>scene.getObjectByName(k));
const v=(...a)=>new T.Vector3(...a),at=(...a)=>v(...a).applyMatrix4(g.matrixWorld);
const vec=(x,z)=>v(x,0,z).applyQuaternion(g.quaternion);
const fail=(condition,...args)=>{if(!condition)report.issues.push(args);};
const ray=new T.Raycaster(),up=v(0,1,0),down=v(0,-1,0);
const support=(p,hi=.023,lo=.04)=>W.support(p.x,p.z,p.y+hi,p.y-lo);
assert.equal(P.wells.length,3);
for(const [index,[a,b]]of P.wells.entries()){
  for(let i=-1;i<=16;i++)for(let j=-1;j<=12;j++){
    // 外圈点穿过四面边墙检验地形空洞是否仅限于井内。
    const x=i<0?a-.21:i===16?b+.21:a+(i+.5)*(b-a)/16,z=j<0?-8.113:j===12?8.113:(j-5.5)*1.22;
    const p=at(x,.067,z),hole=i>=0&&i<16&&j>=0&&j<12;
    ray.set(v(p.x,1,p.z),down);
    const mesh=terrain.map(o=>ray.intersectObject(o,false).length>0);
    fail(P.inside(p.x,p.z)===hole&&mesh.every(h=>h!==hole),'两层地形',index,x,z,mesh);
    if(!hole){report.outline++;continue;}
    const old=W.support(p.x,p.z,.016,-.086);
    fail(old===-Infinity,'旧地面支撑残留',index,x,z,old);
    fail(Math.abs(support(p)-p.y)<.0001,'首层',index,x,z,support(p));
    report.ground++;
  }
}
const excluded=/^(?:天井屋面明管|屋面管托|屋顶小弯管红帽|内院屋面小间|内院小间顶盖)/;
const overhead=[];
g.traverse(o=>{if(o.isMesh&&!o.userData.renderBatch&&!excluded.test(o.name))overhead.push(o);});
function verify(p,which,head=false){
 const y=support(p),e=Math.abs(p.y-y);
 fail(e<.0003,which,p.toArray(),y);report.level=Math.max(e,report.level);
 if(head){
  // 从落脚处略上方向上检测梁板下表面，避开脚边的止滑条。
  const q=p.clone();q.y+=.085;ray.set(q,up);
  const hit=ray.intersectObjects(overhead,false)[0],height=(hit?.distance??0)+.085;
  report.headroom=Math.min(report.headroom,height);
  fail(hit&&height>2.025,'净空',which,p.toArray(),height,hit?.object.name);
  report.clear++;
 }
}
for(const z of [8.692,-9.23,13.35,-14.331])for(let j=0;j<72;j++){
  const p=at(-48.79+j*1.259,17.17,z);verify(p,'两翼屋面');report.tiles++;
}
for(let k=0;k<5;k++){
 const y=.067+3.4*k;
 for(let j=0;j<23;j++)for(let i=0;i<9;i++){
  verify(at(15.18+.388*i,y,-6.9+j*.627),'通长横廊',i===5&&j%4===1);report.tiles++;
 }
 if(k===4)continue;
 for(const s of [-1,1])for(let i=0;i<10;i++){
  const z=.344+s*.993,x=(s<0?13.44:10.44)+s*(i+.5)*.3,h=y+(s>0?1.7:0)+(i+1)*.17;
  for(const dx of [-.145,0,.145])for(const dz of [-.559,0,.559]){
   verify(at(x+dx,h,z+dz),'中井踏面',!dx);report.steps++;
  }
  for(const side of [-1,1]){
   const p=at(x,h,z),b=W.createBody(p),d=vec(0,side);
   for(let j=0;j<30;j++)W.move(b,d.x*.04,d.z*.04,.01);
   const offset=b.position.clone().sub(p),along=offset.dot(d);
   fail(b.grounded&&along>.22&&along<.83&&Math.abs(offset.y)<.03,'护墙',s,i,side,p.toArray(),offset.toArray());
   report.barriers++;
  }
 }
 for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++){
   const p=at(9.53+j*.139,y+1.7,.344+i*.182);
   verify(p,'圆台');report.tiles++;
 }
}
const route=get('primaryWalk.walks["school-middle"]');
assert.equal(route.levels,80);
for(const hz of [30,60])for(const speed of [2.25,4,6.24]){
 const list=route.list,p=list[0],b=W.createBody(p),step=speed/hz;
 const row={hz,speed,frames:0,air:0,up:0,down:0,max:0,side:0,error:0};
 for(const goal of [...list.slice(1),...list.slice(0,-1).reverse()]){
  const q=b.position,d=goal.clone().sub(q).setY(0),length=d.length();d.normalize();
  for(let t=0;t<length-1e-8;t+=step){
   const amount=Math.min(step,length-t),prev=q.clone();W.move(b,d.x*amount,d.z*amount,amount/speed);
   const delta=q.clone().sub(prev),dy=delta.y;
   row.frames++;if(!b.grounded)row.air++;
   if(dy>.111)row.up++;if(dy<-.111)row.down++;
   row.max=Math.max(row.max,Math.abs(dy));row.side=Math.max(row.side,delta.setY(0).addScaledVector(d,-amount).length());
  }
  row.error=Math.max(row.error,q.distanceTo(goal));
 }
 row.closure=b.position.distanceTo(p);report.walks.push(row);
 fail(!row.air&&row.up===80&&row.down===80&&row.error<.03&&row.side<.01&&row.max<.18,'连续往返',row);
}
assert.equal(hash(),report.app);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
console.log(JSON.stringify({...report,walks:report.walks.length,issues:report.issues.length}));
if(report.issues.length){console.error(report.issues.slice(0,6));process.exitCode=1;}
