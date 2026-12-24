/* 高二楼近景：两翼开放楼梯、入口双树与二三层跨院天桥。 */
function lakeRailSegments(a,b,openings=[]){
  const cuts=[0,1],dx=b[0]-a[0];
  if(Math.abs(dx)>1e-9)for(const gap of openings)for(const x of [gap.x0,gap.x1]){
    const t=(x-a[0])/dx;if(t>0&&t<1)cuts.push(t);
  }
  const dz=b[1]-a[1];
  if(Math.abs(dz)>1e-9)for(const gap of openings)for(const z of [gap.z0,gap.z1]){
    if(z===undefined)continue;const t=(z-a[1])/dz;if(t>0&&t<1)cuts.push(t);
  }
  cuts.sort((x,y)=>x-y);const result=[];
  for(let i=0;i<cuts.length-1;i++){
    const t0=cuts[i],t1=cuts[i+1],midX=a[0]+dx*(t0+t1)/2;
    const midZ=a[1]+dz*(t0+t1)/2;
    if(openings.some(g=>midX>g.x0-1e-8&&midX<g.x1+1e-8&&(g.z0===undefined||midZ>=g.z0)&&(g.z1===undefined||midZ<=g.z1)))continue;
    result.push([t0,t1].map(t=>[a[0]+dx*t,a[1]+(b[1]-a[1])*t]));
  }
  return result;
}

// 2 号片 30、31.5 秒可看到山墙前段是外廊尽头的开口，素墙后还有一级回折。
// 外廊端头和首层通往高三的穿楼通道分设，屋面跟随高出的那一层。
function buildEastWestEnd(parent,white,slab,blue,metal){
  const B=EAST_SCHOOL,x=B.southWest,H=B.southFloors*B.floorH,centerY=B.baseY+H/2;
  const group=new THREE.Group();group.name='高二南翼临场六层端楼';parent.add(group);
  group.userData.front={west:x,north:74.8,south:86.8,setback:84.18,passage:[69.26,71.80],floors:B.southFloors};
  const box=(name,...a)=>campusBox(group,name,...a);
  const gray=new THREE.MeshLambertMaterial({color:0x595f59}),glass=new THREE.MeshPhongMaterial({color:0x354344,specular:0x7b939f});
  const a=eastMarked.head.west,b=69.26;
  const plate={east:true,offset:.02,firstSkin:.02,thickness:.24};
  classroomPlates(group,'高二南楼西段端部教室',classroomRect(a,b,77.2,86.8),B.baseY,B.floorH,B.southFloors,plate);
  classroomPlates(group,'高二南楼西侧穿楼通道上层',classroomRect(b,71.8,77.2,86.8),
    B.baseY+B.floorH,B.floorH,B.southFloors-1,{...plate,firstSkin:.24});
  // 首层外侧穿楼通道接餐厅。只保留悬梁，过道两侧没有通长墙。
  box('穿楼通道东侧梁',71.84,B.baseY+3.275,82,.24,.242,9.6,white);
  box('食堂穿楼通道铺砖',(b+71.8)/2,B.baseY-.029,82,71.8-b,.098,9.6,slab);
  box('高二南楼通道门楣',(b+71.80)/2,6.84,77.28,71.8-b,.78,.22,white);
  box('高二南楼穿廊北端蓝带',(b+71.80)/2,6.94,77.12,71.8-b,.24,.12,blue);
  box('高二南楼西端白墙',x,centerY,80.69,.26,H,6.98,white);
  box('高二南楼西端后退墙垛',x+2.25,centerY,85.49,.30,H,2.62,white);
  for(const z of [74.91,77.20,83.92])
    box('南端通高白色角柱',x-.06,centerY,z,.41,H,.37,white);
  for(let f=0;f<B.southFloors;f++){
    const y=B.baseY+f*B.floorH;
    // 新西端梯的地面和洞边一次剖分，楼梯下不再叠加旧整块转角板。
    box('南翼开敞处楼层边梁',x,y-.13,76.0,.26,.26,2.4,white);
    if(f)box('南端敞廊尽头瓷砖矮墙',x,y+.57,76.0,.26,1.14,2.4,white);
    box('南楼端廊浅蓝檐带',x-.151,y+.03,79.5,.06,.21,9.4,blue);
    box('南楼小窗侧回折蓝线',x+1.16,y+.03,84.32,2.44,.21,.08,blue);
    box('南楼小窗外侧腰线',x+2.064,y+.03,85.52,.09,.21,2.59,blue);
    // 窄窗朝侧面，正对操场的端墙留白。
    for(const [xa,xb] of [[x,x+.57],[x+1.74,x+2.39]])
      box('南楼端墙小窗实心窗肩',(xa+xb)/2,y+1.80,84.18,xb-xa,3.6,.24,white);
    for(const [h,hgt] of [[.56,1.12],[3.08,1.04]])
      box('南楼端墙小窗窗台',x+1.155,y+h,84.18,1.17,hgt,.24,white);
    box('高二南楼端墙小窗玻璃',x+1.155,y+1.84,84.16,1.17,1.44,.054,glass);
    for(const u of [.585,1.155,1.725])box('高二端墙单窗竖框',x+u,y+1.84,84.24,.045,1.48,.07,metal);
    for(const h of [1.12,2.12,2.56])box('高二端墙单窗横框',x+1.155,y+h,84.25,1.21,.042,.07,metal);
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.135,.132,.053,12),metal);
    lamp.name='西端外廊吸顶灯';lamp.position.set(x+1.14,y+3.345,76.2);group.add(lamp);
  }
  box('南楼西梯与室内分隔',a-.052,centerY,82.0,.106,H,9.6,white);
  box('南楼西梯小窗后外墙',(a+x+2.40)/2,centerY,86.68,a-x-2.4,H,.19,white);
  box('南翼靠山退台边缘',B.southTopEnd+.20,22.18,80.78,.18,1.12,11.8,white);
  batchStaticBoxes(group);
}

// 正面图 9、11、12。端楼各层均为两排五个方孔。横长的楼梯间开口
// 只出现在上面四层，最高一层的开口紧贴檐口，底层的方孔有几处是白封板。
function buildEastVentedCore(root,white,slab,blue,metal){
  const B=EAST_SCHOOL,z0=B.towerNorth,z1=45.2,w=z1-z0,y0=B.baseY,h=B.height,H=y0+h;
  const parent=new THREE.Group();parent.name='高二北翼通风孔楼梯间';root.add(parent);
  // 利用同一个变换把端墙、端楼后墙和办公室外的小平台置于看台后缘。
  parent.scale.x=(73.1-B.towerWest)/(73.1-67);
  parent.position.x=73.1*(1-parent.scale.x);
  const box=(name,...a)=>campusBox(parent,name,...a);
  const dark=new THREE.MeshLambertMaterial({color:0x233032});
  const recess=new THREE.MeshLambertMaterial({color:0x535f60});
  // 方孔里面是阴影中的砖口，四面收边，保留从梯间看向操场的视线。
  const vents=new THREE.Group();vents.name='方孔深色内壁与外沿';parent.add(vents);
  const lining=new THREE.MeshLambertMaterial({color:0x373934});
  lining.userData.campusSurfaceHint='paint';
  const border=new THREE.MeshLambertMaterial({color:0xf3efe6});
  border.userData.campusSurfaceHint='tile';
  function reveal(z,y,d,h){
    for(const side of [-1,1]){
      const zz=z+side*d/2,yy=y+side*h/2;
      campusBox(vents,'通风孔内侧竖沿',67.185,y,zz,.404,h,.018,lining);
      campusBox(vents,'通风孔内侧横沿',67.185,yy,z,.404,.018,d,lining);
      // 方孔背光的内口较深。窄小的内折边保留透空，长窗另有钢栏。
      if(d<1){
        campusBox(vents,'方孔内缘竖向收边',67.35,y,zz-side*.014,.076,h,.03,lining);
        campusBox(vents,'方孔内缘横向收边',67.35,yy-side*.014,z,.076,.03,d,lining);
      }
      campusBox(vents,'通风孔外侧立边',66.956,y,zz+side*.028,.095,h+.126,.056,border);
      campusBox(vents,'通风孔外侧横边',66.956,yy+side*.028,z,.095,.056,d,border);
    }
  }
  const shape=new THREE.Shape();
  shape.moveTo(0,0);shape.lineTo(w,0);shape.lineTo(w,h);shape.lineTo(0,h);shape.closePath();
  function hole(z,y,d,ht){
    const a=z-d/2,b=z+d/2,c=y-ht/2,e=y+ht/2;
    const path=new THREE.Path();
    path.moveTo(a,c);path.lineTo(a,e);path.lineTo(b,e);path.lineTo(b,c);path.closePath();
    shape.holes.push(path);
  }
  for(let f=0;f<B.floors;f++){
    const y=f*B.floorH;
    // 照片 12 的第一道孔距约为其余孔距的 1.37 倍。2、6、7 号片按四层首尾孔复核。
    for(const z of [4.24,5.70,6.76,7.80,8.91])for(const yy of [2.15,3.16]){
      hole(z,y+yy,.47,.49);
      reveal(z0+z,y0+y+yy,.47,.49);
      if(!f&&z>4.4)box('端墙底层方孔白色封板',67.23,y0+yy,z0+z,.09,.58,.56,slab);
      box('通风孔瓷砖窗沿',66.965,y0+y+yy-.266,z0+z,.28,.055,.60,white);
    }
    if(f){
      const cy=y0+y+(f===4?2.69:.95);
      hole(w-2.00,cy-y0,3.40,1.22);
      reveal(z1-2,cy,3.40,1.22);
      box('楼梯间开口瓷砖下沿',67.32,cy-.639,z1-2.0,.49,.065,3.56,slab);
      box('楼梯间开口上沿阴影',67.4,cy+.66,z1-2.0,.32,.09,3.46,dark);
      schoolStairs.rail(parent,'楼梯间长窗钢栏',[67.41,cy-.61,z1-3.66],[67.41,cy-.61,z1-.34],
        {height:.97,spacing:.158});
    }
    box('端墙临场蓝瓷砖层线',66.95,y0+y+.015,(z0+z1)/2,.10,.218,w+.07,blue);
    for(const z of [z0-.04,z1+.04])box('端墙转角蓝线',70.05,y0+y+.015,z,6.18,.218,.11,blue);
  }
  // 6、7 号片的端墙转角还有一列窄长的开口。与内梯侧墙相接，照明从方孔进入。
  for(let f=1;f<B.floors;f++){
    const y=y0+f*B.floorH;
    for(const z of [z0-.075,z1+.075])box('方孔端墙蓝线封角',67.14,y+.016,z,.42,.221,.061,blue);
  }
  batchStaticBoxes(vents);
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.30,bevelEnabled:false});
  geometry.rotateY(-Math.PI/2);
  const core=new THREE.Mesh(geometry,white);
  core.name='通风孔端墙';core.position.set(67.30,y0,z0);
  core.userData.openings={square:50,landing:4,north:z0,south:z1};parent.add(core);
  box('通风孔楼梯间实体地基',70.05,y0/2,(z0+z1)/2,6.1,y0,w,slab);
  // 2 号片 31 秒与 6、7 号片中的通风端墙。开口背后由落地的
  // 梯段和平台承托，沿 42.8..45.2 接入北廊，梯段方向按梯井剩余空间推估。
  box('黄色看台后通风孔楼梯间',72.99,y0+h/2,(z0+42.80)/2,.21,h,42.8-z0,white);
  box('楼梯间端部侧墙',70.13,y0+h/2,z1-.08,5.92,h,.16,white);
  // 看台一侧端墙的转角窄窗。原来一整块白墙封住了端部采光。
  for(const [a,b] of [[67.17,68.26],[69.71,73.09]])
    box('方孔楼北面窗肩',(a+b)/2,y0+h/2,z0+.08,b-a,h,.16,white);
  const pane=new THREE.MeshPhongMaterial({color:0x395362,transparent:true,opacity:.69,depthWrite:false});
  for(let f=0;f<B.floors;f++){
    const y=y0+f*B.floorH;
    box('方孔楼侧窗窗台',68.985,y+.51,z0+.08,1.45,1.02,.16,white);
    box('方孔楼侧窗过梁',68.985,y+3.19,z0+.08,1.45,.82,.16,white);
    box('方孔楼侧向窄窗玻璃',68.985,y+1.9,z0+.088,1.45,1.76,.051,pane);
    for(const x of [68.27,68.99,69.7])box('方孔侧窗窗框',x,y+1.9,z0+.022,.068,1.76,.094,metal);
    for(const h of [1.03,2.39,2.77])box('方孔侧窗上亮',68.985,y+h,z0+.022,1.45,.048,.094,metal);
  }
  box('北端梯井隔墙',70.15,y0+h/2,36.33,5.87,h,.13,white);
  const stairs=new THREE.Group();stairs.name='高二北翼通风孔梯段';parent.add(stairs);
  for(let level=0;level<B.floors;level++){
    const y=y0+level*B.floorH+.02;
    box('北端通风楼层地坪',70.13,y-.106,33.97,5.82,.212,4.65,slab);
    box('北端楼梯接北廊平台',70.13,y-.108,43.56,5.82,.216,3.20,slab);
    box('北端楼梯侧门上梁',72.99,y+3.03,44.0,.22,.69,2.40,white);
    box('梯口墙脚灰边',72.81,y+.078,42.37,.11,.156,.86,recess);
    if(level===B.floors-1)continue;
    const mid=y+1.8;
    box('楼梯间内侧休息平台',70.13,mid-.108,37.37,5.82,.216,1.94,slab);
    box('休息平台贴墙蓝色墙脚',70.13,mid+.102,36.418,5.70,.19,.04,blue);
    box('方孔转台入口白梁',70.13,mid-.242,38.24,5.73,.184,.213,white);
    const opts={id:'east-vent',space:'vent',floor:level+1,width:2.46,count:12,name:'通风孔梯间水磨石踏步'};
    schoolStairs.flight(stairs,{...opts,start:[68.76,y,41.96],end:[68.76,mid,38.34],outer:[1]});
    schoolStairs.flight(stairs,{...opts,lane:1,start:[71.44,mid,38.34],end:[71.44,y+3.6,41.96],outer:[1]});
    for(const [z,v] of level?[[38.34,mid],[41.96,y]]:[[38.34,mid]])
      schoolStairs.returnRail(stairs,'方孔梯转身扶手',[69.948,z],[70.252,z],v,.15);
    if(level===B.floors-2)schoolStairs.rail(stairs,'方孔楼顶层梯口栏杆',[67.38,y+3.6,41.96],[70.25,y+3.6,41.96]);
  }
  batchStaticBoxes(stairs);
  // 由图二左上两箭头合取坡向，局部横轴要扣除方孔塔楼的窄化。
  schoolStairs.align(stairs,'east-vent',2,40.15,-.142);
  box('楼梯间灰色平屋面',70.05,H+.15,(z0+z1)/2,6.4,.30,w+.3,slab);
  box('楼梯间檐口白色收边',66.54,H+.11,(z0+z1)/2,1.01,.18,w+.96,white);
  // 蓝瓦在 buildEastPhotoRoof 中与整段屋顶连续收边。
  // 瓷砖矮墙沿平台折向入口，北端办公室下仍可纵向穿行。
  const a=45.2,b=50.64;
  box('端楼下两层临场白瓷砖墙',67.03,7.22,(a+b)/2,.29,7.20,b-a,white);
  box('端楼小平台南侧墙',70.01,7.22,50.62,6.12,7.20,.19,white);
  for(const y of [3.64,7.22,10.82]){
    box('端楼转角瓷砖蓝腰线',66.85,y,(a+b)/2,.092,.22,b-a,blue);
    box('端楼入口侧小平台',69.94,y-.128,(a+b)/2,6.13,.24,b-a,slab);
  }
  for(const top of [.14,1.02])box('端楼小平台临场护栏',67.03,10.84+top,(a+b)/2,.05,.05,b-a,metal);
  for(let z=a;z<=b;z+=.22)box('端楼露台栏杆立柱',67.03,11.37,z,.036,1.06,.036,metal);
  for(let x=67;x<=73.1;x+=.22)box('端楼露台栏杆立柱',x,11.37,b,.036,1.06,.036,metal);
  for(const dy of [.14,1.02])box('端楼露台端部横栏',70.04,10.84+dy,b,6.16,.05,.054,metal);
  // 15 号实拍。小平台转折处的空调和落管与入口天桥隔着一道金属栏。
  const ivory=new THREE.MeshLambertMaterial({color:0xceccbf});
  for(const x of [69.58,70.90])box('三楼平台空调底脚',x,10.89,50.06,.19,.16,.53,slab);
  box('三楼天台转角空调外机',70.24,11.29,50.06,1.95,.68,.56,ivory);
  box('三楼天台转角空调格栅',70.24,11.29,50.36,1.52,.51,.05,dark);
  for(let k=0;k<7;k++)box('小平台空调机面罩',69.64+.20*k,11.29,50.398,.035,.51,.022,metal);
  for(const y of [7.22,10.70])box('小平台转角横向蓝线',70.02,y,50.743,6.17,.235,.086,blue);
  const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.071,.071,7.1,12),ivory);
  pipe.scale.x=1/parent.scale.x;
  pipe.position.set(70.85,7.17,50.92);pipe.name='天桥西侧立柱白色雨水落管';parent.add(pipe);
  for(const y of [4.04,6.98,9.96,10.72])box('西侧落水管管卡',70.85,y,50.86,.29,.049,.245,ivory);
  for(const [vx,vz,vh] of [[68.2,32.5,1.94],[68.4,36.2,1.89],[68.4,36.8,1.96],[68.4,41.0,1.58]]){
    const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.069,.069,vh,8),white);
    pipe.position.set(vx,H+.33+vh/2,vz);pipe.name='楼梯间屋顶白色通气管';parent.add(pipe);
  }
}

function buildEastPhotoRoof(group,material){
  const B=EAST_SCHOOL,tile=eastBlueTileMaterial();
  for(const [x0,x1,z0,z1,levels] of [[B.towerWest-.3,105.25,B.towerNorth-.25,45.45,B.floors],
    [B.southWest-.25,B.southTopEnd+.24,74.55,87.05,B.southFloors]]){
    const H=B.baseY+B.floorH*levels;
    // 2.mp4 00:30–32 及项目航拍均可见平屋顶，蓝色琉璃瓦只在外围。
    const eave=H+.24,ridge=H+1.06,border=1.07;
    const outer=[[x0,eave,z0],[x1,eave,z0],[x1,eave,z1],[x0,eave,z1]];
    const inner=[[x0+border,ridge,z0+border],[x1-border,ridge,z0+border],[x1-border,ridge,z1-border],[x0+border,ridge,z1-border]];
    const north=z0<50,finish=campusRoofFinish(north?'dark':'pale'),curb=new THREE.MeshLambertMaterial({color:0xd1d2cb});
    for(let i=0;i<4;i++){
      const next=(i+1)%4;
      eastRoofPatch(group,'高二楼蓝瓦周边披檐',[outer[i],outer[next],inner[next],inner[i]],tile);
      const [a,,c]=inner[i],[b,,d]=inner[next];
      campusBox(group,'披檐内侧浅色矮墙',(a+b)/2,H+.65,(c+d)/2,Math.abs(a-b)+.14,.80,Math.abs(c-d)+.14,curb);
    }
    const w=x1-x0-2*border,d=z1-z0-2*border;
    campusBox(group,north?'高二北翼风化平屋面':'高二南翼浅色平屋面',(x1+x0)/2,H+.37,(z1+z0)/2,w,.12,d,finish);
    for(let x=x0+3;x<x1-1.7;x+=6.33){
      for(const z of [z0+border+.82,z1-border-.82])campusBox(group,'屋面矮管座',x,H+.56,z,.53,.27,.55,curb);
    }
  }
  // 2 号片 30.5 至 32.5 秒可见两翼中段均是平屋面，保留外缘披檐与通气管。
}

function buildEastOpenJoin(parent,C,white,slab,blue,metal){
  const group=new THREE.Group();group.name=C.northWing?'高二北翼开放楼梯连接处':'高二南翼开放楼梯连接处';parent.add(group);
  const {x0,x1,z0,z1,floors}=C;
  group.userData.openConnection={classrooms:C.northWing,classroomLevels:C.northWing?[2,3,4,5]:[],bounds:[x0,z0,x1,z1]};
  for(let f=0;f<floors;f++){
    const y=C.baseY+f*3.6+.02,end=C.northWing?x1:EAST_SCHOOL.southTopEnd;
    // 四、五楼直梯和南楼两处楼梯的井边板在平面变形后按最终轮廓一次剖分。
    for(const z of [z0,z1]){
      campusBox(group,'高二开放连接处白色横梁',(x0+end)/2,y-.18,z,end-x0,.35,.28,white);
      if(!C.northWing&&f>0&&z!==z0){
        campusBox(group,'高二开放连接处实心矮栏板',(x0+end)/2,y+.46,z,end-x0,.88,.18,white);
        campusBox(group,'高二开放连接处蓝色腰线',(x0+end)/2,y+.03,z,end-x0,.17,.21,blue);
        campusBox(group,'高二开放连接处栏杆扶手',(x0+end)/2,y+1.06,z,end-x0,.06,.06,metal);
      }
    }
  }
  for(const x of [C.northWing?x0+.15:eastMarked.head.classEnd+.15,x1-.15])for(const z of [z0+.15,z1-.15]){
    const h=x>x0+.2?EAST_SCHOOL.height:C.height;
    campusBox(group,'高二开放连接处通高白柱',x,C.baseY+h/2,z,.32,h,.32,white);
  }
  if(C.northWing){
    // 林端最后一跨不在前段教室母板内。补齐五楼门窗上方的 24 cm 顶板，屋面蓝瓦及水箱另建。
    campusBox(group,'高二北楼林端顶板',(x0+x1)/2,C.baseY+C.height-.10,(z0+z1)/2,x1-x0,.24,z1-z0,slab);
  }
  if(!C.northWing){
    // 2 号片 00:31，六层长楼在向山一侧结束，收进到五层的露天平台。
    const end=EAST_SCHOOL.southTopEnd;
    campusBox(group,'高二南翼六层平台东墙',end,23.42,(z0+z1)/2,.21,3.6,z1-z0,white);
    for(const x of [end-1.2,end-.5])
      campusBox(group,'六楼平台窗棂',x,23.52,z1,.05,1.54,.08,metal);
  }
  batchStaticBoxes(group);
}

function buildEastPhotoEntrance(parent,white,stone,blue,metal){
  const P=EAST_SCHOOL_PHOTO,E=P.entrance;
  const group=new THREE.Group();group.name='高二实拍入口楼梯与两棵树';group.userData.photoLayout=P;parent.add(group);
  // 正面全景能数到约 19 个踏面，最底一级紧贴画面下缘。按 20 级接上高地。
  const foot=E.endX-E.steps*.36;
  campusBox(group,'高二正面接场缓步台',(foot+E.startX)/2,E.baseY-.027,E.z,foot-E.startX,.054,E.width,stone);
  schoolStairs.flight(group,{id:'east-entry',space:'east',kind:'eastEntranceStair',name:'高二正面入口石阶',
    start:[foot,E.baseY,E.z],end:[E.endX,E.topY,E.z],count:E.steps,width:E.width,
    solidBase:0,outer:[-1,1],style:'entry'});
  campusBox(group,'高二楼入口连续平台',72.05,3.50,E.z,5.3,.24,5.4,stone);
  // 入口西侧与湖岸分属两个轴网，雨棚取直。檐口投影略超过最上两级。
  // 直接在变形后的局部空间建造，避免屋檐在入口右侧被弯成一条曲线。
  const entrySheet=new THREE.MeshLambertMaterial({color:0x528fb0});
  const shelter=new THREE.Group();shelter.name='高二梯顶雨棚与构架';group.add(shelter);
  eastRoofPatch(shelter,'高二入口蓝色薄雨棚',
    [[74.8,6.52,57.80],[74.8,6.52,63.86],[68.72,6.30,63.86],[68.72,6.30,57.80]],entrySheet);
  for(const z of [57.925,63.735]){
    campusBox(shelter,'高二入口雨棚白柱',70.0,4.91,z,.20,2.58,.20,white);
    campusBeam(shelter,'入口雨棚两侧托梁',[68.73,6.149,z],[74.74,6.365,z],.122,white);
    campusBeam(shelter,'雨棚悬挑角撑',[70,5.58,z],[69,6.15,z],.065,metal);
  }
  campusBox(shelter,'入口雨棚前侧深蓝包边',68.728,6.233,60.83,.074,.152,6.10,blue);
  for(let i=0;i<=22;i++){
    const z=57.84+i*5.98/22;
    campusBeam(shelter,'蓝棚顺坡金属立缝',[68.73,6.306,z],[74.79,6.526,z],.021,blue).userData.noCollision=true;
  }
  batchStaticBoxes(shelter);
  for(const o of shelter.children)o.userData.eastRigidEntry=true;
  // 正面全景与 7 号片树冠下可辨两边白色短墙，梯顶与入口缓步台之间留出完整宽度。
  for(const d of [-1,1]){
    const z=E.z+d*(E.width*.5-.042),end=70.03;
    campusBox(group,'高二入口石阶顶部收边',(E.endX+end)/2,E.topY+.415,z,end-E.endX,.83,.119,white);
    campusBox(group,'高二入口上平台灰石压顶',(E.endX+end)/2,E.topY+.845,z,end-E.endX,.048,.158,stone);
    campusBeam(group,'高二入口扶手平段',[E.endX,E.topY+1.106,z],[end,E.topY+1.106,z],.058,schoolStairs.steel).userData.noSupport=true;
    campusBox(group,'高二入口扶手落头',end,E.topY+.969,z,.055,.273,.055,schoolStairs.steel);
  }
  const labelTex=makeTex(512,128,(g,w,h)=>{g.fillStyle='#246c9a';g.fillRect(0,0,w,h);g.strokeStyle='#e2e7df';g.lineWidth=8;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 74px Microsoft YaHei';g.fillText('高二教学楼',w/2,h/2);});
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.23,.58),new THREE.MeshLambertMaterial({map:labelTex}));
  sign.name='高二教学楼入口蓝牌';sign.rotation.y=-Math.PI/2;sign.position.set(EAST_SCHOOL.towerWest-.16,14.41,43.12);group.add(sign);
  const bark=new THREE.MeshLambertMaterial({color:0x6c5940});
  const crownGeo=new THREE.IcosahedronGeometry(1,1);
  const leaves=[0x486537,0x53743e,0x3a5537,0x446137,0x5b7941,0x668043]
    .map(color=>new THREE.MeshLambertMaterial({color,flatShading:true}));
  const groundCover=new THREE.MeshLambertMaterial({color:0x567346});
  P.trees.forEach(([x,z,r,h],i)=>{
    const baseY=E.topY;
    const plant=new THREE.Group();plant.name=i?'高二入口南树':'高二入口北树';
    plant.position.set(x,baseY,z);group.add(plant);
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22+i*.07,.42+i*.08,h*.58,9),bark);
    trunk.name='高二入口实拍大树树干';trunk.position.set(0,h*.29,0);plant.add(trunk);
    // 大树分叉较低，冠幅向场边展开，树梢与入口留出间隙。
    const clusters=i?[[0,.69,0,.65],[-.42,.54,.28,.62],[-.40,.89,-.30,.49],[.14,.82,.60,.48],[.19,.61,-.46,.50],
      [-.15,1.01,.24,.4],[.27,.93,-.14,.43],[-.62,.58,-.47,.42],[.05,.45,.58,.61],[-.33,.40,.20,.48]]:
      [[.13,.68,0,.73],[-.38,.76,.17,.64],[.48,.52,.03,.68],[.09,.59,.54,.57],[.13,.59,-.61,.60],[-.2,.92,-.31,.41],[.30,.81,.39,.53]];
    clusters.forEach(([dx,dy,dz,s],k)=>{
      const crown=new THREE.Mesh(crownGeo,leaves[(k+3*i)%leaves.length]);
      crown.name='高二入口实拍双树树冠';
      crown.position.set(dx*r,h*dy,dz*r);
      crown.scale.set(r*s,r*s*(i?.98:.94),r*s);
      crown.rotation.y=i+k*1.4;plant.add(crown);
      if(i===1){
        // 只收向南端墙的几枝，保留树池位置和树高。
        const b=1.04*r*s;
        if(z+dz*r+b>74.43&&x+dx*r+b>59.0)crown.position.z=Math.min(crown.position.z,74.43-z-b);
      }
      if(k>0)campusBeam(plant,'高二入口树冠分枝',[0,h*.27,0],crown.position.toArray(),.11+.025*i,bark);
    });
    plant.children.forEach(o=>o.userData.noBatch=true);
    const bed=i?{x:61.7,z:66.45,w:14.05,d:5.16}:{x:64.4,z:57.32,w:9.8,d:1.72};
    const soil=(name,w,d,y,h,m)=>campusBox(group,name,bed.x,y,bed.z,w,h,d,m);
    soil('高二入口树池挡墙',bed.w,bed.d,baseY/2,baseY,white);
    soil('高二入口树池踏面压顶',bed.w+.08,bed.d+.08,baseY-.012,.08,stone);
    soil('高二入口树池',bed.w-.22,bed.d-.21,baseY+.041,.067,groundCover);
  });
  batchStaticBoxes(group);
}
