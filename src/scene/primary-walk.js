/* 小学部实走起点与折点。向西的两处入口从各自廊外开始，不跳过楼梯或传送。 */
const primaryWalk=(()=>{
  const W=windSchoolWalk,L=primaryLinks,C=primaryCourt,Q=PRIMARY_COURT;
  const v=(...p)=>new THREE.Vector3(...p);
  const spur=W.direct,lower=Q.lower,entry=C.routes.northEntry;
  const {cutouts,rises}=C.group.userData.layout;
  const school=scene.getObjectByName('西侧内院回形楼');
  // 直接采用临场校舍坐标，落脚在门前及门廊内，最深至画面可辨的内墙。
  const walkIn=(x,y,z)=>v(x,y,z).applyQuaternion(school.quaternion).add(school.position);
  const F=PRIMARY_APPROACH.smallPitch,base=CAMPUS_PLAN.primary.paving;
  const pitch=(x,z,h=F.grass)=>{const [u,w]=F.point(x,z);return v(u,base+h,w);};
  const {axis,rise,steps:colors}=F.stair;
  const middle=[walkIn(4.51,.067,4.997),walkIn(16.08,.067,4.997),walkIn(16.08,.067,-.649)];
  for(let k=0;k<4;k++){
    const y=k*3.4+.067;
    middle.push(walkIn(9.428,y+1.7,-.649),walkIn(9.428,y+1.7,1.337),walkIn(16.08,y+3.4,1.337));
    if(k<3)middle.push(walkIn(16.08,y+3.4,-.649));
  }
  middle.push(walkIn(16.08,13.667,-5.992));
  const paths={
    'school-middle':middle,
    'school-pitch':[pitch(-11.4,17.577),pitch(-.23,2.48),pitch(.31,-13.95),pitch(0,-20.437)],
    'school-color':[pitch(8.22,axis),pitch(15.068,axis,0),pitch(23.77,axis,rise*colors)],
    'school-white':[walkIn(60,-.325,6.33),walkIn(52.18,-.35,6.33),walkIn(47.384,0,6.33)],
    'school-bend':[walkIn(59,-.325,-1.18),walkIn(52.5,-.35,-1.18),walkIn(47,.7925,-1.18)],
    'court-apron':L.routes.apron,
    'court-corner':[v(-97.55,-1.52,46.69),...spur.slice(6)],
    'court-field':spur.slice(6,11).reverse(),
    'court-side':entry,
    'court-lower':[C.world(14.97,lower,-10.35),C.world(17.9,lower,-1.63),
      C.world(20.84,lower,-1.63),C.world(20.84,lower,cutouts[1]),...C.routes.southEntry.slice(0,3).reverse()],
    'court-upper':C.routes.toRoof.slice(5).reverse()
  };
  const labels={
    'school-middle':['小学部 · 中庭圆头楼梯',.082],
    'gym-hall':['体育馆 · 馆内看台',.092],
    'gym-stage':['体育馆 · 台口回望',.055],
    'school-library':['小学部 · 图书馆正门',.154],
    'school-arcade':['小学部 · 侧廊连棚',.015],
    'school-pitch':['小学部 · 条纹球场',.024],
    'school-color':['小学部 · 球场彩阶',.162],
    'school-white':['小学部操场 · 白楼门廊',.054],
    'school-bend':['小学部操场 · 转角廊下',.045],
    'court-apron':['小路口 · 绿带通行',-.12],
    'court-corner':['小路转角 · 直梯及二楼',-.24],
    'court-field':['小学部操场 · 回看直梯',.14],
    'court-side':['小学部夹层 · 宽阶入口',-.19],
    'court-lower':['小学部夹层 · 下场篮板',.079],
    'court-upper':['小学部夹层 · 上场',-.08]
  };
  const starts={};
  for(const [id,list]of Object.entries(paths))starts[id]=[list[0],list[1]];
  // 沿小场红道侧缘到对面宽阶，再经下场抵达另一宽阶。保持在现有校舍轴线外。
  const field=scene.getObjectByName('西侧小运动场'),ground=CAMPUS_PLAN.primary.surface;
  const along=(u,z)=>v(field.position.x+field.scale.x*u,ground,z);
  const south=C.routes.southEntry,q=south[0],wall=v(-136.18,ground,q.z);
  const lane=along(-21.04,q.z),sidewalk=lane.x;
  // 弧道上按现有场宽转向，避开沿 25 mm 场地边缘近切线行走。
  const reach=[...spur,along(-7,40.65),along(-17.05,32.14),lane];
  if(wall.x<sidewalk)reach.push(wall);
  reach.push(q,...C.routes.crossFloor.slice().reverse().slice(1));
  const {steps,spur:{count:branchSteps}}=W.group.userData.route,approachSteps=steps.length;
  const walks={
    direct:{start:'wind-route',list:spur,levels:approachSteps+branchSteps},
    gallery:{start:'wind-route',list:W.route,levels:approachSteps},
    fieldToCourt:{start:'wind-route',list:reach,levels:approachSteps+branchSteps+2*rises},
    roof:{start:'court-side',list:C.routes.toRoof,levels:42},
    hall:{start:'court-side',list:C.routes.toGallery,levels:21}
  };
  for(const [key,list]of Object.entries(paths)){
    const levels=({'school-middle':80,'school-color':colors,'school-white':2,'school-bend':6,'court-corner':branchSteps,'court-field':branchSteps,'court-side':rises,'court-lower':rises})[key]||0;
    walks[key]={start:key,list,levels};
  }
  for(const key of ['north','south']){
    const list=L.routes[key],door=L.routes[key+'Door'];
    walks[key]={start:'primary-'+key,list,levels:key==='north'?80:52};
    // 经过两条侧梯的场内入口，直道边折回，验证没有将侧门堵死。
    const joint=key==='north'?5:4;
    walks[key+'Gate']={start:'primary-'+key,list:[...list.slice(0,joint+1),door[0]],levels:52};
  }
  return {starts,labels,walks};
})();
