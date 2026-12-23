/* 可离线只读验证导出的实际顶点。node tools/check-primary-export.cjs [GLB] [JSON] */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const T=require('../vendor/three-r147.min.js');
const file=process.argv[2]||'campus-review/model/campus.glb';
const src=fs.readFileSync(file),sum=require('node:crypto').createHash('sha256').update(src).digest('hex');
const n=src.readUInt32LE(12),doc=JSON.parse(src.subarray(20,20+n)),bin=src.subarray(28+n);
assert(src.readUInt32LE(0)===0x46546c67&&doc.asset.extras.metresPerUnit===1);
const report={sha256:sum,flights:{},parts:{},floor:{},issues:[]};
const v=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),zero=new T.Vector3();
const round=x=>Math.round(x*100000)/100000;
function boxes(label,amount,vertex){
 const result=[];
 for(const node of doc.nodes){
  if(!node.name?.startsWith(label+'__'))continue;
  const b=new T.Box3();
  m.compose(v.fromArray(node.translation),q.fromArray(node.rotation),s.fromArray(node.scale));
  for(const part of doc.meshes[node.mesh].primitives){
   const a=doc.accessors[part.attributes.POSITION],bv=doc.bufferViews[a.bufferView];
   assert.equal(a.componentType,5126);assert.equal(a.type,'VEC3');
   for(let j=0;j<a.count;j++){
    const p=(bv.byteOffset||0)+(a.byteOffset||0)+j*(bv.byteStride||12);
    v.set(bin.readFloatLE(p),bin.readFloatLE(p+4),bin.readFloatLE(p+8)).applyMatrix4(m);
    if(vertex)vertex(v,node);
    b.expandByPoint(v);
   }
  }
  assert(!b.isEmpty());
  const pt=b.getCenter(zero);
  result.push([round(pt.x),round(b.max.y),round(pt.z)]);
 }
 assert.equal(result.length,amount,label);
 report.parts[label]=result.length;
 return result;
}
function near(u,h,tol=.0001){
 assert(Math.abs(u-h)<tol,'导出顶点偏差 '+u+' '+h);
}
function steps(label,count,axis,sign,expected,split=false,override){
 const bodies=(override||boxes(label,count)).sort((a,b)=>b[1]-a[1]);
 assert.equal(bodies.length,count);
 const rise=[],run=[];
 for(const [i,a]of bodies.entries()){
  if(!i)continue;
  const b=bodies[i-1];
  rise.push(round(b[1]-a[1]));
  const d=Math.hypot(a[0]-b[0],a[2]-b[2]);
  if(label==='小路转角直下操场踏步'){
   near(d,i===count-1?(.269+.46)/2:.269);
   near(rise.at(-1),3.425/27);
   run.push(d);
  }else if(split&&i===21)assert(d>2&&d<2.28);
  else{assert(d>.272&&d<.42,label+' '+d);run.push(d);}
  assert((a[axis]-b[axis])*sign>0,label+' 方向');
 }
 const high=bodies[0],last=bodies.at(-1);
 near(high[1],expected[0]);near(last[1],expected[1]);
 if(label==='下场北口'||label==='下场南口'){
  assert.equal(count,9);
  for(const h of rise)near(h,1.085/9);
  for(const d of run)near(d,.300);
 }else if(label==='小路转角直下操场踏步'){
   assert.equal(count,27);
   for(const h of rise)near(h,3.425/27);
 }else assert(Math.max(...rise)<.204&&Math.min(...rise)>.135);
 report.flights[label]={count,first:high,last,rise:[Math.min(...rise),Math.max(...rise)],run:[round(Math.min(...run)),round(Math.max(...run))]};
}
for(const [side,sign,a,mid,b]of [['北',-1,20,5.65,32],['南',1,21,5.26,31]]){
 steps('小学部'+side+'梯上段踏步',a,2,sign,[9.02,mid+(9.02-mid)/a]);
 steps('小学部'+side+'梯下段踏步',b,2,sign,[mid,.06+(mid-.06)/b]);
 if(sign<0)steps('小学部北梯落地段踏步',28,0,-1,[.06,-4.945+5.005/28]);
 else boxes('小学部南梯落地段踏步',0);
}
// 读实际踏面边界。中心间距 0.3645 米只出现在最后两级，最低级单独回读长度。
const redEdge=[];
const treads=boxes('小路转角直下操场踏步',27,p=>{
 if(Math.abs(p.y-(-4.945+3.425/27))<.0001)redEdge.push(p.x);
});
steps('小路转角直下操场踏步',27,0,-1,[-1.52,-4.945+3.425/27],false,treads);
const foot=Math.min(...redEdge),last=Math.max(...redEdge)-foot;
near(last,.46);near(foot,-112.014);
const railEnds=[];
boxes('小路直梯白色斜栏板',2,p=>railEnds.push(p.x));
near(Math.min(...railEnds),-110.993);
report.corner={foot:round(foot),last:round(last),wall:round(Math.min(...railEnds))};
steps('西场侧梯踏步',42,2,-1,[2.36,-4.945+7.305/42],true);
const entry=boxes('夹层入口宽阶',18).sort((a,b)=>a[2]-b[2]);
for(const [i,label]of ['北口','南口'].entries())steps('下场'+label,9,0,-1,[-4.945,-6.03+1.085/9],false,entry.slice(i*9,i*9+9));
// 直接反读宽阶实体，局部 v 轴已随球场旋转 5.2 度。横向宽度不能用世界包围盒估算。
const stairWidths=[],angle=5.2*Math.PI/180;
const edges=new Map();
boxes('夹层入口宽阶',18,(p,node)=>{
 if(!edges.has(node))edges.set(node,[]);
 edges.get(node).push(p.x*Math.sin(angle)+p.z*Math.cos(angle));
});
for(const cover of edges.values())stairWidths.push(round(Math.max(...cover)-Math.min(...cover)));
assert.equal(stairWidths.length,18);
stairWidths.sort((a,b)=>a-b);
stairWidths.forEach((w,i)=>near(w,i<9?2.296:2.430));
report.mouths={widths:stairWidths,landingSpacing:round(Math.abs(
 (entry[0][0]-entry[9][0])*Math.sin(angle)+(entry[0][2]-entry[9][2])*Math.cos(angle)))};
near(report.mouths.landingSpacing,6.257);
for(const [name,count]of [['宽阶浅色鼻口',18],['宽阶浅灰踏面',18],['宽阶侧路收边墙',4],['西场栏杆分格',216],
 ['西场梯段斜扶手',12],['西场半层竖杆',15],['西场平台横杆',3],['共柱蓝色背座',6],['共柱背板包角',12],
 ['共柱朝宽阶红色标识',1],['共柱反向红色标识',1]])boxes(name,count);
for(const [label,top]of [['并列球场面层',2.36],['夹层下场绿色面层',-6.03],['西侧小运动场面层',-4.92],['西场侧梯半层接廊',-1.2925],['小路转角平台',-1.52],['小学部二楼走廊承重板',-1.52]]){
 const pts=boxes(label,1);near(pts[0][1],top);
 report.floor[label]=pts[0][1];
}
for(const [label,count]of [['下场承重圆柱',5],['夹层临场长廊柱',7],['上场篮圈',6],['下场共柱篮圈',6],['下场端线篮圈',4],
 ['中央连廊西侧梯踏步',120],['二排南侧楼梯踏步',0],['南端局部平台实体踏步',0],['小路转角正面挡墙',0],['小学部小路入口踏步',6],['南端平台北缘连续栏杆',2]])boxes(label,count);
// 从顶点分离坡廊两端和梯口两道折线，核对高差与跨长。无需知道校舍的绝对轴位。
function profile(label,stations,levels,bottom,top){
 const verts=[],a=5.2*Math.PI/180;
 boxes(label,1,p=>verts.push([p.x*Math.sin(a)+p.z*Math.cos(a),p.y]));
 const start=Math.min(...verts.map(p=>p[0]));
 const points=stations.map((z,j)=>{
   const ys=verts.filter(p=>Math.abs(p[0]-start-(z-stations[0]))<.0002).map(p=>p[1]);
   assert(ys.length>=2,label+' 轴位缺失 '+z);
   const a=Math.min(...ys),b=Math.max(...ys);
   near(a,levels[j]+bottom);near(b,levels[j]+top);
   return [round(z-stations[0]),round(a),round(b)];
 });
 return points;
}
const landings=[-19.96,-7.548,-5.676,19.70],slabs=[-1.97516,-1.2925,-1.2925,.10318];
report.gallery={
 deck:profile('夹层侧廊承重板',landings,slabs,-.274,0),
 rail:profile('夹层外廊白色整板',landings,slabs,-.285,1.08),
 eave:profile('夹层临路檐口白边',[-20.129,19.849],[1.463292,3.542148],-.142,.142)
};
report.total=Object.values(report.flights).reduce((n,r)=>n+r.count,0);
assert.equal(report.total,219);
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
console.log('导出实物复核',report.total,'级',report.floor);
