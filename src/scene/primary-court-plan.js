/* 小学部小场西边的夹层。世界 Y 以大场为基准，平面沿原西场长边旋转。
 * 1.mp4 0 / 10.80 / 12.77 秒定外廓，14 / 18 的相对机位约束下场。
 * 上下两场、侧路和廊桥共用同一套边线，地形切口不能穿过架空球场。
 */
const PRIMARY_COURT=(()=>{
  const plan=CAMPUS_PLAN.primary;
  const cx=plan.courtX,cz=21.9,angle=5.2*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  const xmin=-28.24,edge=26.1,north=-16,south=16,upper=2.36,lower=-6.03,street=plan.paving;
  const boundary=plan.west;
  const point=(u,v)=>[cx+u*c+v*s,cz-u*s+v*c];
  const outer=v=>(boundary-cx-v*s)/c;
  const east=v=>[boundary,point(outer(v),v)[1]];
  const frame=[east(south),point(xmin,south),point(xmin,north),east(north)];
  const inside=(x,z)=>{
    if(x>boundary||x<cx-32||z<cz-22||z>cz+22)return false;
    const u=(x-cx)*c-(z-cz)*s,v=(x-cx)*s+(z-cz)*c;
    return u>xmin&&v>north&&v<south;
  };
  return {cx,cz,angle,xmin,edge,north,south,upper,lower,street,frame,point,outer,inside};
})();
