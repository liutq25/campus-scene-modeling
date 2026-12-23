/* 校门、环池和体育馆侧路。与北梯、转角直梯共用小场铺装基面。 */
const primaryApproach=(()=>{
  const A=PRIMARY_APPROACH,P=CAMPUS_PLAN.primary,{y0,grade,at,bands,world,local}=A;
  const group=new THREE.Group();group.name='小学部校门和场馆前坪';
  group.position.set(A.x0,0,A.z0);group.rotation.y=A.a-Math.PI/2;scene.add(group);
  const paint=color=>new THREE.MeshLambertMaterial({color});
  const chalk=paint(0xe3dfd0),edge=paint(0xb5b1a6),base=paint(0xafafa9),slate=paint(0x8c8e8f);
  const plaster=paint(0xe4e3d9),ivory=paint(0xd7d3c9),dark=paint(0x454746);
  const steel=paint(0x8a959a),brick=paint(0x9e4639),blue=paint(0x30678a);
  const box=(n,u,y,v,w,h,d,m)=>campusBox(group,n,u,y,v,w,h,d,m);
  const beam=(n,l,r,w,m)=>campusBeam(group,n,l,r,w,m);
  const face=(n,geo,m)=>{
    const o=new THREE.Mesh(geo,m);o.name=n;group.add(o);return o;
  };
  // 逐三角形在折坡点切分，桥口与场坪间不允许三角面跨过变坡线。
  function cut(pts,z,greater){
    const r=[];
    for(let i=0;i<pts.length;i++){
      const p=pts[i],q=pts[(i+1)%pts.length],a=greater?p[1]>=z:p[1]<=z,b=greater?q[1]>=z:q[1]<=z;
      if(a)r.push(p);
      if(a!==b)r.push([p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]),z]);
    }
    return r;
  }
  function paving(n,outline,m,d=0,fn=grade,lines=bands){
    const contour=outline.map(([u,v])=>new THREE.Vector2(u,v));
    const pos=[],uv=[];
    const tri=(a,b,c)=>{
      const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      if(Math.abs(area)<1e-8)return;
      for(const [u,v]of area>0?[a,c,b]:[a,b,c]){
        pos.push(u,fn(v)+d,v);uv.push(u/5.6,v/5.6);
      }
    };
    for(const ids of THREE.ShapeUtils.triangulateShape(contour,[])){
      let cell=ids.map(i=>outline[i]);
      for(const k of [...lines,300]){
        const left=cut(cell,k,false);
        for(let j=1;j+1<left.length;j++)tri(left[0],left[j],left[j+1]);
        cell=cut(cell,k,true);
        if(!cell.length)break;
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();return face(n,geo,m);
  }
  const border=A.edge.map(p=>local(...p));
  const yard=paving('校门至体育馆和红跑道连续铺地',border,base);
  // 收土仅到高地形切口。和跑道一侧同标高处不封边，不再出现沿小场的高挡墙。
  for(let i=1;i<A.seam.length;i++){
    const a=border[i-1],b=border[i],dv=b[1]-a[1],du=b[0]-a[0],length=Math.hypot(du,dv);
    const wall=box('小学部地坪外侧收边',(a[0]+b[0])/2,(P.paving-.08)/2,(a[1]+b[1])/2,length+.015,
      -P.paving+.06,.163,slate);
    wall.rotation.y=-Math.atan2(dv,du);
  }
  // 只配准直接落在前坪上的体量。各楼的平面、层高、朝向和构件局部位置不动。
  const anchor=(n,h)=>{
    const g=scene.getObjectByName(n);if(!g)throw Error('前坪缺少定位建筑 '+n);
    g.position.y=h;
    return g;
  };
  const hall=anchor('西北浅色大屋面场馆',y0);
  const annex=anchor('西侧内院回形楼',y0);
  const library=anchor('西侧图书馆',grade(46));
  const soccer=anchor('西北条纹小球场',P.paving);
  box('体育馆低侧基脚',0,y0-.215,-26.7,34.98,.43,53.39,edge);
  // 南面弯道看台基，16.mp4 14.97 秒所见的红瓦檐下不再高悬一层。
  box('馆右墙根石带',17.544,P.paving+.247,-27.56,.18,.494,49.02,edge);
  box('实验楼临路基脚',28.08,y0-.226,-1.36,2.66,.451,6.26,slate);
  // 入口和门厅的路面分区
  // 灌木及入口构件
  // 场馆侧墙根
  const vec=(u,v)=>new THREE.Vector3(...at(u,v));
  const routes={
    ramp:[vec(A.alley,7.6),vec(A.alley,A.bend),vec(A.alley,A.foot),vec(A.alley,-12.36),
      new THREE.Vector3(-141.18,P.paving,-41.6),new THREE.Vector3(-134.6,P.surface,-39.58)]
  };
  group.userData.layout={base:y0,apron:grade(A.gate),lower:P.paving,axis:[A.x0,A.z0],
    high:A.bend,low:A.foot,width:7.06,ramp:routes.ramp.map(v=>v.toArray()),estimated:true};
  batchStaticBoxes(group);
  return {group,routes};
})();
