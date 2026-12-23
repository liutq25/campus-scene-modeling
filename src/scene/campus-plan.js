/* 风雨操场和小学部二楼小路的场地坐标及屋面划线。 */
const campusRoofPalette=new Map();
function campusRoofFinish(type='dark'){
  if(!campusRoofPalette.has(type)){
    const m=new THREE.MeshLambertMaterial({color:type==='dark'?0x77736d:type==='pale'?0xbebbb1:0xa29a90});
    m.userData.campusSurfaceHint='weatheredRoof';
    campusRoofPalette.set(type,m);
  }
  return campusRoofPalette.get(type);
}

const CAMPUS_PLAN={
  street:{west:-97,east:-55,north:-320,south:415,y:-5.40},
  sideRoad:{end:-161,center:123.3,grade:.084,half:9.5},
  gate:{west:-55,east:-31,north:93,south:117,landing:-3.72,roof:5.34},
  // 南端通道下六级后缓降，尽端接教学楼二层。用 9 号片棚角、墙脚、篮板重新估计小场基准。
  // 通道与二楼的关系由校友确认。级数、标高均为推估，未作现场测量。
  primary:{courtX:-187.6,west:-149.25,east:-97.20,north:-47.65,northPocket:-51.9,pocketSide:-106.60,south:55.8,surface:-4.92,paving:-4.945},
  schoolPath:{start:-45.10,door:-49.86,exit:-96.34,z:46.69,north:44.83,south:48.55,
    first:-1.04,end:-1.52,steps:6,run:.305,clear:2.17},
  hall: { x0:-96, x1:-48, z0:-111, z1:49, h:8.5, mezzanineY:4.325, roofStairX:-47.7, stairWidth:2.94, northStairX:-51.0, northStairWidth:2.32 },
};
const FIELD_PLAN={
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

// 限制开挖到风雨场和下沉校舍所在的轮廓内。斜廊与下穿道路共用真实地表洞口。
function belowSportsDeck(x,z){
  if(PRIMARY_COURT.inside(x,z))return true;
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
    [p.west,p.south],...PRIMARY_COURT.frame,[p.west,p.north],[p.pocketSide,p.north],[p.pocketSide,p.northPocket],
    [p.east,p.northPocket],[p.east,v.north],[s.west,v.north]],THREE.Path));
  const geo=new THREE.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);geo.translate(0,y,0);
  const xyz=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<xyz.count;i++)uv.setXY(i,(xyz.getX(i)-cx)/width+.5,.5-xyz.getZ(i)/depth);
  return geo;
}
