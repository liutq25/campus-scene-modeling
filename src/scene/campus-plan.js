/*
 * 老校区。以跑道中心为原点，米为单位。东北方向依跑道局部坐标命名。
 * 底图系数来自两张影像的地面控制点。屋顶有视差，单独估计楼脚。
 * 保留各楼已经校过的局部坐标系，使楼板、门洞、护栏、机位一起就位。
 */
// 公开版对构件使用场景自带的绘制材质，保留同一套材质投影和网格。
const campusFilmTextures=[];
function filmSurface(key,fallback,side=THREE.FrontSide){
  const texture=fallback;
  texture.source=new THREE.Source(fallback.image);
  texture.encoding=THREE.sRGBEncoding;
  texture.anisotropy=Math.min(8,maxAniso);
  texture.name='校园构件 · '+key;
  return new THREE.MeshBasicMaterial({map:texture,toneMapped:false,side});
}

// 楼面采用世界坐标的低频水渍和细砂层，曲线边缘、直段和设备基础处连续。
const campusRoofPalette=new Map();
function campusRoofFinish(type='dark'){
  if(!campusRoofPalette.has(type)){
    const m=new THREE.MeshLambertMaterial({color:type==='dark'?0x77736d:type==='pale'?0xbebbb1:0xa29a90});
    m.userData.campusSurfaceHint='weatheredRoof';
    campusRoofPalette.set(type,m);
  }
  return campusRoofPalette.get(type);
}

const CAMPUS_PLAN = {
  raster: { width:716, height:1154, center:[415.15673,551.02154],
    axisX:[-2.610903,.628008], axisZ:[-.628008,-2.610903] },
  // 1 号视频 00:00 的地面像素坐标，与 tools/check-campus-scale.cjs 中的场线一致。
  frame0:{width:1016,height:576,center:[642.661784,358.835],
    axisX:[1.626539,.123322],axisZ:[-.123322,1.626539]},
  northAngle:14.12,
  // 学校称高中部为400米运动场。由内场宽度选半径，按第一道计量线反算直段。
  track: { lap:400, RI:35, measureOffset:.30, lanes:8, lane:1.22 },
  // 南端通道下两级后先陡再缓，尽端接教学楼二层。用 9 号片棚角、墙脚、篮板重新估计小场基准。
  // 通道与二楼的关系由校友确认。入口级数已确认，直梯级数与标高为推估，未作现场测量。
  primary:{courtX:-180,west:-149.25,east:-97.20,north:-47.65,northPocket:-51.9,pocketSide:-106.60,south:55.8,surface:-4.92,paving:-4.945},
  schoolPath:{start:-45.10,door:-49.86,exit:-96.34,z:46.69,north:44.83,south:48.55,
    // 入口两级来自用户说明。坡度为度数。斜段的长度受二楼接点和下穿街道约束。
    trackY:.14,steps:2,run:.325,rise:.17,apron:.38,approachAngle:10,breakX:-51.16,end:-1.52,clear:2.17},
  hall: { x0:-96, x1:-48, z0:-111, z1:49, h:8.5, mezzanineY:4.325, roofStairX:-47.7,
    // 1 号 18.00 秒，台阶止于折坡顶末端，平廊向天井延伸。标高和级数按旧控制点估算。
    gateSteps:{upper:26,lower:24,going:.30,landing:2.36,base:-.02,apron:90.2}, stairWidth:2.94, northStairX:-51.0, northStairWidth:2.32 },
  junior: { local:[-38,-117.7], anchor:[-12,-132], degrees:5.6, sx:.79, sz:.84 },
  // 高一楼两头的高层朝向各异。分别以白楼西北角、东侧楼西南角为基准，尺寸为多帧估计。
  westTower: {x:-52.85,z:-162.2,width:20.14,depth:38.05,roof:49.60},
  eastTower: {x:102.25,z:-146.6,width:35.8,depth:48.4,roof:51.40,degrees:10.65},
  street:{west:-97,east:-55,north:-320,south:415,y:-5.40},
  sideRoad:{end:-161,center:123.3,grade:.084,half:9.5},
  gate:{west:-55,east:-31,north:93,south:117,landing:-3.72,roof:5.34},
  senior: { local:[0,0], anchor:[-3.2,132], degrees:-2.8, sx:.90, sz:1 },
  east: { local:[69.4,61], anchor:[57.8,61], degrees:0, sx:1.105, sz:1 },
  stand: { local:[53.8,0], anchor:[47.45,0], degrees:0, sx:.76, sz:1 }
};
window.campusTerrainReady=true;
// 下穿挡墙、步行所在的结构板、铺装共用纵断面，两处洞口的标高由同一函数计算。
function schoolWalkProfile(p=CAMPUS_PLAN.schoolPath){
  const {door,exit,trackY,rise:drop,breakX,end:Y}=p;
  const landing=p.start-p.steps*p.run,ramp=landing-p.apron,low=trackY-drop*p.steps;
  // 入口有一段约 10° 的下降，越过门楣后逐渐接二楼。若取全长 10°，
  // 单是门楣到另一端就会下降 8.20 m，越过小场并穿进下方车道。
  const pitchIn=Math.tan(THREE.MathUtils.degToRad(p.approachAngle));
  const first=low+(door-ramp)*pitchIn,knee=low+(breakX-ramp)*pitchIn;
  const slope=(Y-knee)/(exit-breakX);
  function level(x){
    if(x>=ramp)return low;
    if(x>=breakX)return low+(x-ramp)*pitchIn;
    return x<exit?Y:knee+(x-breakX)*slope;
  }
  return {landing,ramp,low,first,knee,pitchIn,slope,level};
}
function siteMatrix(site) {
  const [ax,az]=site.anchor,[lx,lz]=site.local;
  return new THREE.Matrix4().makeTranslation(ax,0,az)
    .multiply(new THREE.Matrix4().makeRotationY(THREE.MathUtils.degToRad(site.degrees)))
    .multiply(new THREE.Matrix4().makeScale(site.sx,1,site.sz))
    .multiply(new THREE.Matrix4().makeTranslation(-lx,0,-lz));
}
function placeOnSite(group,site) {
  siteMatrix(site).decompose(group.position,group.quaternion,group.scale);
  group.updateMatrix();
  return group;
}
function siteRoot(name,site) {
  const group=placeOnSite(new THREE.Group(),site);
  group.name=name;
  scene.add(group);
  return group;
}
const juniorSite=siteRoot('高一教学区与楼前院坪',CAMPUS_PLAN.junior);
const standSite=siteRoot('沿跑道东侧的礼台与看台',CAMPUS_PLAN.stand);
const eastSite=siteRoot('高二教学区及内湖',CAMPUS_PLAN.east);
function juniorWorldPoint(x,y,z) { return new THREE.Vector3(x,y,z).applyMatrix4(juniorSite.matrix); }
function eastWorldPoint(x,y,z) { return new THREE.Vector3(x,y,z).applyMatrix4(eastSite.matrix); }
function standWorldPoint(x,y,z) { return new THREE.Vector3(x,y,z).applyMatrix4(standSite.matrix); }
// 1.mp4 00:20–00:24 及 2.mp4 00:22：路面与天井在运动场之下。
function belowSportsDeck(x,z){
  if(PRIMARY_COURT.inside(x,z)||PRIMARY_APPROACH.inside(x,z)||PRIMARY_WELLS.inside(x,z))return true;
  const {street:s,gate:g,primary:p}=CAMPUS_PLAN;
  const route=CAMPUS_PLAN.schoolPath;
  if(x>p.west&&x<p.east&&z>p.north&&z<p.south)return true;
  if(x>p.pocketSide&&x<p.east&&z>p.northPocket&&z<=p.north)return true;
  if(x>=p.east&&x<route.start&&z>route.north&&z<route.south)return true;
  const r=CAMPUS_PLAN.sideRoad;
  return (x>r.end&&x<=s.west&&Math.abs(z-r.center-(x-s.west)*r.grade)<r.half)||
    (x>s.west&&x<s.east&&z>s.north&&z<s.south)||
    (x>=g.west&&x<g.east&&z>g.north&&z<g.south);
}
function campusGroundGeometry(width,depth,cx,y){
  const {street:s,gate:g}=CAMPUS_PLAN;
  const hz=depth/2,r=CAMPUS_PLAN.sideRoad,endZ=r.center+(r.end-s.west)*r.grade;
  const pointsToPath=(points,ctor)=>new ctor(points.map(([x,z])=>new THREE.Vector2(x,-z)));
  const shape=pointsToPath([[cx-width/2,-hz],[cx+width/2,-hz],[cx+width/2,hz],[cx-width/2,hz]],THREE.Shape);
  // 台阶口和二楼转角贯穿两张地形，原来分开的街道与小场洞口在这里连成一个轮廓。
  const p=CAMPUS_PLAN.primary,v=CAMPUS_PLAN.schoolPath;
  shape.holes.push(pointsToPath([[s.west,s.north],[s.east,s.north],[s.east,v.north],[v.start,v.north],
    [v.start,v.south],[s.east,v.south],[s.east,g.north],[g.east,g.north],[g.east,g.south],[s.east,g.south],
    [s.east,s.south],[s.west,s.south],[s.west,r.center+r.half],[r.end,endZ+r.half],
    [r.end,endZ-r.half],[s.west,r.center-r.half],[s.west,v.south],[p.east,v.south],[p.east,p.south],
    [p.west,p.south],...PRIMARY_COURT.frame,...PRIMARY_APPROACH.seam,
    [p.east,p.northPocket],[p.east,v.north],[s.west,v.north]],THREE.Path));
  for(const hole of PRIMARY_WELLS.holes)shape.holes.push(pointsToPath(hole,THREE.Path));
  const geo=new THREE.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);geo.translate(0,y,0);
  const xyz=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<xyz.count;i++)uv.setXY(i,(xyz.getX(i)-cx)/width+.5,.5-xyz.getZ(i)/depth);
  return geo;
}
function satellitePixel(x,z) {
  const {center,axisX,axisZ}=CAMPUS_PLAN.raster;
  return [center[0]+axisX[0]*x+axisZ[0]*z,center[1]+axisX[1]*x+axisZ[1]*z];
}
function satelliteGround(u,v) {
  const {center,axisX:a,axisZ:b}=CAMPUS_PLAN.raster;
  const det=a[0]*b[1]-b[0]*a[1],du=u-center[0],dv=v-center[1];
  return [(b[1]*du-b[0]*dv)/det, (a[0]*dv-a[1]*du)/det];
}
const TRACK=(()=>{
  const t=CAMPUS_PLAN.track,L=t.lap/2-Math.PI*(t.RI+t.measureOffset),RO=t.RI+t.lanes*t.lane;
  return {...t,L,RO,outerLength:L+2*RO,outerWidth:2*RO};
})();

// 所有球场以世界坐标给出，划线、篮架、球门和活动人群使用同一组尺寸。
const COURT_ROWS=[[41,13],[-15,-43]];
const COURT_COLS=[-25.2,-8.4,8.4,25.2].map(x=>[x-7.2,x+7.2]);
const FIELD_PLAN={
  cross:{x:0,z:1,width:69.6,depth:23.6},
  volleyball:[[-14.8,54.8],[14.8,54.8],[0,67.2]],
  roofBasket:[-88,-72,-56].flatMap(x=>[-.8,29.6].map(z=>({x,z,w:14.3,d:28}))),
  roofPitch:{x:-72,z:-46.4,width:46,depth:57.6},
  roofTennis:{x:-72,z:-94.4,width:23.77,depth:10.97},
  roofShelters:[[12.1,30.3,4],[-30.8,-20.4,2]]
};
function paintBasketCourt(g,x,z,w,d,key) {
  g.save();
  g.translate(x,z);
  g.strokeStyle='rgba(244,246,232,.92)';
  g.lineWidth=.085;
  g.fillStyle=key;
  const circle=(cz,r,fill)=>{
    g.beginPath();g.arc(0,cz,r,0,Math.PI*2);if(fill)g.fill();g.stroke();
  };
  g.strokeRect(-w/2,-d/2,w,d);
  g.beginPath();g.moveTo(-w/2,0);g.lineTo(w/2,0);g.stroke();
  circle(0,1.8,true);
  for(const angle of [0,Math.PI]){
    g.save();g.rotate(angle);g.translate(0,-d/2);
    g.fillRect(-2.45,0,4.9,5.8);
    g.strokeRect(-2.45,0,4.9,5.8);
    circle(5.8,1.8,false);
    const edge=w/2-.82,r=6.75,theta=Math.acos(edge/r),side=1.575+r*Math.sin(theta);
    g.beginPath();g.moveTo(edge,0);g.lineTo(edge,side);
    g.arc(0,1.575,r,theta,Math.PI-theta);g.lineTo(-edge,0);g.stroke();
    g.beginPath();g.arc(0,1.575,1.25,0,Math.PI);g.stroke();
    g.restore();
  }
  g.restore();
}
