/* 小学部小场西边的夹层。世界 Y 以大场为基准，平面沿原西场长边旋转。
 * 1.mp4 0 / 10.80 / 12.77 秒定外廓，14 / 18 的相对机位约束下场。
 * 上下两场、侧路和廊桥共用同一套边线，地形切口不能穿过架空球场。
 */
const PRIMARY_COURT=(()=>{
  const plan=CAMPUS_PLAN.primary;
  const cx=plan.courtX,cz=21.9,angle=5.2*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  const xmin=-28.24,edge=26.1,north=-16,south=16,upper=2.36,lower=-6.03,street=plan.paving;
  // 两处宽阶的柱间边界。侧路铺面、坡廊下端和既有西楼下的通行口共用同一位置。
  const mouths=[[-5.956,-3.660],[.234,2.664]],entryTop=28.62;
  const cutouts=mouths.map(([a,b])=>(a+b)*.5);
  const boundary=plan.west;
  const point=(u,v)=>[cx+u*c+v*s,cz-u*s+v*c];
  const outer=v=>(boundary-cx-v*s)/c;
  const east=v=>[boundary,point(outer(v),v)[1]];
  // 1.mp4 对面横廊跨出主场板两端，在南侧树冠和北侧白楼之间延伸。
  const roadN=-20.20,roadS=20.02;
  const frame=[east(roadS),point(edge,roadS),point(edge,south),point(xmin,south),
    point(xmin,north),point(edge,north),point(edge,roadN),east(roadN)];
  const inside=(x,z)=>{
    if(x>boundary||x<cx-32||z<cz-26||z>cz+26)return false;
    const u=(x-cx)*c-(z-cz)*s,v=(x-cx)*s+(z-cz)*c;
    return u>xmin&&v>north&&v<south||u>=edge&&v>roadN&&v<roadS;
  };
  return {cx,cz,angle,xmin,edge,north,south,roadN,roadS,upper,lower,street,frame,point,outer,inside,mouths,entryTop,cutouts};
})();
