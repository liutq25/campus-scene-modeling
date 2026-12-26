/* 西侧立面专项回归。用场景真实三角面投射梯井，另由 walk-school-corrections
 * 从同版入口按这里输出的路线实走。参数依次是项目目录、结构记录和可选路线文件。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const crypto=require('node:crypto'),root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const manifest=require(path.join(root,'src/manifest.json')),entry=path.join(root,manifest.entry);
const hash=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const {scene,get,THREE:T}=require('./load-scene.cjs')(entry);
scene.updateMatrixWorld(true);
const app=hash(),W=get('createWalkingWorld()'),L=get('primaryLinks'),E=get('WIND_EDGE'),P=get('CAMPUS_PLAN.primary');
const report={app,rays:0,daylight:[],guards:[],levels:[],contact:[],oldParts:[],layout:L.group.userData.layout.westFace};
const near=(a,b,eps=.0005)=>assert(Math.abs(a-b)<eps,a+' / '+b);
const n=x=>Number(x.toFixed(5)),V=(...p)=>new T.Vector3(...p);
const meshes=new Map(),m=new T.Matrix4();
const remnants=/^小学部南梯(落地段|小场转向平台|转角内衬墙|转角止步栏板|转角栏板压顶)|^(小场侧外廊白柱|小场侧廊下窗间柱|小学部侧长廊板梁|小场柱廊白檐|外侧略斜段托梁立柱|小学部[南北]梯(平台转角支柱|半层承托柱|底层封边))/;
scene.traverse(obj=>{
  if(!obj.isMesh||obj.userData.renderBatch)return;
  const parts=obj.userData.parts;
  for(let i=0;i<(obj.isInstancedMesh?obj.count:1);i++){
    const key=parts?.[i]?.name||obj.name;
    if(remnants.test(key))report.oldParts.push(key);
    if(!/^(小学部[南北]梯|小场|两梯间|风雨操场通长屋盖|风雨操场屋顶球场|风雨场结构夹层封底|小路转角直下操场踏步)/.test(key))continue;
    if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox();
    const matrix=obj.matrixWorld.clone();
    if(obj.isInstancedMesh){obj.getMatrixAt(i,m);matrix.multiply(m)}
    const box=obj.geometry.boundingBox.clone().applyMatrix4(matrix);
    if(!meshes.has(key))meshes.set(key,[]);
    meshes.get(key).push(box);
  }
});
const take=(k,i)=>{const rows=meshes.get(k)||[];if(i!==undefined)assert.equal(rows.length,i,k);return rows;};
assert.deepEqual(report.oldParts,[]);
assert.equal(L.stairs['小学部南梯落地段'],undefined);
const slab=take('风雨操场通长屋盖',1)[0],wall=take('小场临场白瓷砖墙',1)[0];
near(slab.min.x,-98);near(wall.min.y,P.paving-.035);near(wall.max.y,P.paving+3.70);
near(take('两梯间白色栏板压顶',1)[0].min.x,slab.min.x);
report.edge=n(slab.min.x);report.setback=n(wall.min.x-slab.min.x);
assert(report.setback>=0&&report.setback<.12);
take('小路转角直下操场踏步',26);take('小学部北梯落地段踏步',28);
const shells=['风雨操场通长屋盖','风雨操场屋顶球场','风雨场结构夹层封底'].map(k=>scene.getObjectByName(k));
const cast=(x,z,items,expected)=>{
  const ray=new T.Raycaster(V(x,10,z),V(0,-1,0),0,4.7);
  for(const obj of items){
    const hits=ray.intersectObject(obj,false);report.rays++;
    assert.equal(hits.length>0,expected,[obj.name,x,z].join(' '));
  }
};
for(const part of E.flights){
  const label='小学部'+part.label+'梯',roof=take(label+'薄顶',1)[0];
  near(roof.min.x,slab.min.x);near(take(label+'棚侧实栏板',1)[0].min.x,slab.min.x);
  for(const p of take(label+'棚柱',2*(part.bays+1)))assert(p.min.y>=8.999);
  // 屋盖厚度内的补板只在真实缺口，旧外栏板不能再次与整块屋面共享立面。
  const base=take(label+'棚侧实栏板',1)[0],lip=take(label+'梯井侧面补边',1)[0];
  near(base.min.y,slab.max.y);near(lip.min.y,slab.min.y);near(lip.max.y,slab.max.y);
  near(lip.min.z,part.cut[0]);near(lip.max.z,part.cut[1]);
  const sill=take(label+'梯亭窗底压边',1)[0],head=take(label+'梯亭白色额枋',1)[0];
  const posts=take(label+'棚柱').filter(p=>p.min.x<E.west+.2).sort((a,b)=>a.min.z-b.min.z);
  assert.equal(posts.length,part.bays+1);
  take(label+'梯亭横窗内口',part.bays);take(label+'白砖斜帮',2);
  const eye=V(E.west-.61,0,0),axis=V(1,0,0),ray=new T.Raycaster(eye,axis,0,.981);
  for(let i=1;i<posts.length;i++){
    const left=posts[i-1],right=posts[i];
    const width=right.min.z-left.max.z,height=head.min.y-sill.max.y;
    assert(width>3.66&&height>1.5&&height<1.67);
    const sample=(y,z,occupied)=>{
      ray.set(V(eye.x,y,z),axis);
      const count=ray.intersectObjects(L.group.children,false).length;
      assert.equal(count>0,occupied,[label,y,z,count].join(' '));
    };
    for(const u of [.12,.5,.88])for(const v of [.11,.5,.89])
      sample(sill.max.y+u*height,left.max.z+v*width,false);
    for(const post of [left,right])sample(sill.max.y+.41,(post.min.z+post.max.z)/2,true);
    for(const y of [sill.min.y-.32,head.min.y+.16])sample(y,left.max.z+width/2,true);
    report.daylight.push({id:part.id,index:i,width:n(width),height:n(height),rays:13});
  }
  for(const [segment,count] of [['上段',part.nUp],['下段',52-part.nUp]]){
    const t=take(label+segment+'踏步',count).sort((a,b)=>b.max.y-a.max.y);
    let contacts=0;
    for(const [i,b] of t.entries()){
      const p=b.getCenter(new T.Vector3());assert(b.min.x>slab.min.x&&b.max.x<-94.43);
      const surface=W.support(p.x,p.z,b.max.y+.01,b.max.y-.01);near(surface,b.max.y,.005);contacts++;
      if(i)assert((p.z-t[i-1].getCenter(new T.Vector3()).z)*part.dir>0);
    }
    report.contact.push({name:label+segment,contacts,width:n(t[0].max.x-t[0].min.x)});
  }
  const [a,b]=part.cut;
  for(let i=0;i<24;i++){
    const z=a+.067+(b-a-.134)*i/23;
    for(const x of [-96.91,-96.44,-95.39])cast(x,z,shells,false);
    cast(-94.15,z,shells,true);
  }
  for(const z of [a-.12,b+.12])cast(-96.41,z,shells.slice(0,2),true);
  report.levels.push({name:label,outer:n(roof.min.x),projection:n(slab.min.x-roof.min.x),opening:[a,b],half:part.half});
}
function block(key,from,to){
  const body=W.createBody(V(...from)),p=body.position,dir=V(...to).sub(p).setY(0),length=dir.length();dir.normalize();
  for(let j=0;j<Math.ceil(length/.04)+7;j++){
    W.move(body,dir.x*.04,dir.z*.04,.01);
    assert(body.grounded&&Math.abs(p.y-from[1])<.055,key);
  }
  const distance=p.clone().sub(V(...from)).dot(dir);
  assert(distance>.045&&distance<length-.19,key+' 未按预期被阻挡');
  report.guards.push({key,distance:n(distance),hit:p.toArray().map(n)});
}
for(const part of E.flights){
  const z=(part.turn+part.start)/2,end=part.dir>0?part.cut[1]:part.cut[0];
  block(part.id+' 梯井内侧',[-94.3,9.02,z],[-96,9.02,z]);
  block(part.id+' 梯井端头',[-96.46,9.02,end+part.dir*.91],[-96.46,9.02,end-part.dir*.7]);
  const middle=(part.turn+part.split)/2;
  block(part.id+' 半台外侧',[-96.31,part.half,middle],[-98.35,part.half,middle]);
}
block('南口末端',[-96.38,.06,33.47],[-96.38,.06,35.68]);
for(const z of [-39,-24,-9,6,21,36,41])block('实墙 '+z,[-100,P.paving,z],[-97.2,P.paving,z]);
assert.equal(hash(),app);
const write=(p,data)=>{if(p)fs.writeFileSync(p,JSON.stringify(data,null,1)+'\n')};
write(process.argv[3],report);
if(process.argv[4]){
  const routes=require('./wind-edge-walk.json');
  // 拐角的拍照停点要落在首级之前的平段。上口微调后不能继续在旧踏沿处停步。
  const corner=routes.find(v=>v.id==='corner'),spur=get('windSchoolWalk').group.userData.route.spur;
  near(corner.points[3][0][0],spur.topX+.09);near(corner.points[3][0][2],spur.z);
  assert.equal(corner.count,spur.count);
  for(const r of routes){
    const start=get('firstPerson.starts')[r.start][0];
    assert(start&&r.points[0][0]===null&&r.back&&r.checkFeet);
    if(r.id==='south'||r.id==='north')for(const [i,v]of L.routes[r.id].entries())
      assert(v.distanceTo(i?V(...r.points[i][0]):start)<.002);
  }
  write(process.argv[4],routes);
}
console.log(app.slice(0,16),report.rays,'条射线',report.guards.length,'处碰撞',report.levels.map(q=>q.projection));
