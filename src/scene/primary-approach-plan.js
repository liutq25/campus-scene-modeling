/* 体育馆正面为基准。局部 u 往四五六年级门厅，v 往小学部球冠校门。
   1.mp4 0、49.50 秒，2.mp4 1.70–5.73 秒，8.mp4 0、3.04、56.08 秒。
   1 号片首帧分开按大小场和风雨场定标。基于九个画面估测，未做现场测绘。 */
const PRIMARY_APPROACH=(()=>{
  const P=CAMPUS_PLAN.primary,a=THREE.MathUtils.degToRad(7.3),s=Math.sin(a),c=Math.cos(a);
  const x0=-163.81,z0=-65.94,y0=P.paving+.35;
  // v=0 位于门厅后方的主体墙脚，外檐前出 3.83，前排第一道踢面在 9.23。
  const gym={width:41.8,depth:55.68,eaves:16.90,face:3.83,stepY:1.55,foot:9.23,top:4.68,steps:10,stairWidth:20.79};
  const world=(u,v)=>[x0+s*u-c*v,z0+c*u+s*v];
  const local=(x,z)=>[(x-x0)*s+(z-z0)*c,(z-z0)*s-(x-x0)*c];
  // 面向馆右侧的红跑道。1 号片可见弧线，15、16 号片短边是平铺砖和矮绿带。
  // 级差符号不靠像素确定。按使用者确认的小斜坡取降 0.35 m，范围约 0–1.2 m。
  const bend=3.9,foot=-7.95,split=40,gate=85.46,rise=.27;
  const bands=[foot,bend,split,gate];
  const unit=t=>Math.max(0,Math.min(1,t));
  const grade=v=>P.paving+.35*unit((v-foot)/(bend-foot))+rise*unit((v-split)/(gate-split));
  const at=(u,v,h=0)=>{const [x,z]=world(u,v);return [x,grade(v)+h,z];};
  // 西侧三列窄窗楼的凹门厅。小场地坪止于真实门后，保留低廊两宽阶原边界。
  const westStop=-3.06;
  // 接缝藏在建筑基脚下。两个地面共用同一包络，保留小场北梯平台和夹层球场原边界。
  const seam=[[P.west,westStop],[-155.49,westStop],[-155.49,-31.25],world(32,106),world(14,106),world(12,118),
    world(-12,118),world(-21,106),world(-28,92),world(-36,76),world(-36,16),
    world(-45,14),world(-47,1.09),world(-86.79,.5),world(-86.79,-50.874),world(-36,-50.874),
    world(-36,-55.32),[P.pocketSide,P.northPocket]];
  const smallPitch={
    // 1 号片首帧分开以大小跑道定标。以相邻路口和球场角点约束到馆门原点。
    point:(x,z)=>world(z-50.87,-22.07-x),grass:.020,
    outlet:[18.678,21.761],stairGate:[12.488,16.524],
    stair:{start:15.726,step:.309,rise:.151,steps:18,axis:14.482,width:5.361}
  };
  const edge=[...seam,[P.pocketSide,P.north],[P.west,P.north]];
  function inside(x,z){
    if(x< -291||x> -99||z< -170||z> -5)return false;
    let on=false;
    for(let i=0,j=edge.length-1;i<edge.length;j=i++){
      const [u,v]=edge[i],[p,q]=edge[j];
      if((z<v)!==(z<q)&&x<(p-u)*(z-v)/(q-v)+u)on=!on;
    }
    return on;
  }
  return {a,c,s,x0,y0,z0,world,local,grade,at,inside,bend,foot,split,gate,rise,bands,seam,edge,westStop,
    gym,smallPitch,pool:28.36,radius:9.73,main:7.60,pillarAxis:5.08,door:[30.49165,29.42081],alley:25.02};
})();

/* 以体育馆侧的回形楼为局部坐标。原地面高于小场和校舍基脚，
   两层地形及步行基面均沿天井四周墙体内缩切除，保留临馆门厅脚下的旧铺装。 */
const PRIMARY_WELLS=(()=>{
  const cx=-201,cz=-14,angle=6.5,rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
  const spans=[[-49.5,-38.09],[-15.626,-9.461],[18.845,23.715],[40.78,49.5]];
  const wells=spans.slice(1).map(([b],i)=>[spans[i][1],b]);
  const at=(x,z)=>[cx+x*c+z*s,cz-x*s+z*c];
  const holes=wells.map(([a,b])=>[[a-.081,-7.956],[b+.081,-7.956],[b+.081,7.956],[a-.081,7.956]].map(p=>at(...p)));
  function inside(x,z){
    if(x<cx-40||x>cx+43||z<cz-13||z>cz+13)return false;
    const u=(x-cx)*c-(z-cz)*s,v=(x-cx)*s+(z-cz)*c;
    return Math.abs(v)<7.956&&wells.some(([a,b])=>a-.081<u&&u<b+.081);
  }
  return {cx,cz,angle,spans,wells,at,holes,inside};
})();
