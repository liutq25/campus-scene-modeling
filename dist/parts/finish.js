'use strict';

// ---------- src/scene/campus-plan.js ----------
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

// ---------- src/scene/primary-court-plan.js ----------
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
  // 图一面向负 u。既有西端开敞，地形洞与行走地面一并退到场外。
  // 净空确证，外坪延一柱跨为估计。远端用余下净距收至街坊地形，不改变屋顶边线。
  const apron=xmin-9,gradeEnd=xmin-21.24;
  const frame=[east(roadS),point(edge,roadS),point(edge,south),point(gradeEnd,south),
    point(gradeEnd,north),point(edge,north),point(edge,roadN),east(roadN)];
  // 18 号片的两处凹门厅在原球场北墙以外，门内仍在顶板下。
  const niches=[[3.174,7.618,1.635],[10.611,16.704,2.378]];
  const inside=(x,z)=>{
    if(x>boundary||x<cx+gradeEnd-3||z<cz-26||z>cz+26)return false;
    const u=(x-cx)*c-(z-cz)*s,v=(x-cx)*s+(z-cz)*c;
    if(v<=north&&u<edge)return niches.some(([l,r,d])=>u>l&&u<r&&v>north-d);
    return u>gradeEnd&&v>north&&v<south||u>=edge&&v>roadN&&v<roadS;
  };
  return {cx,cz,angle,xmin,apron,gradeEnd,edge,north,south,roadN,roadS,upper,lower,street,frame,point,outer,inside,niches,mouths,entryTop,cutouts};
})();

// ---------- src/scene/primary-approach-plan.js ----------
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
