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

function buildEastWestEnd(parent,white,slab,blue,metal){
  const B=EAST_SCHOOL,x=B.southWest,H=B.southFloors*B.floorH,centerY=B.baseY+H/2;
  const group=new THREE.Group();group.name='高二南翼临场六层端楼';parent.add(group);
  group.userData.front={west:x,north:74.8,south:86.8,setback:84.18,passage:[69.26,71.80],floors:B.southFloors};
  const box=(name,...a)=>campusBox(group,name,...a);
  const gray=new THREE.MeshLambertMaterial({color:0x595f59}),glass=new THREE.MeshPhongMaterial({color:0x354344,specular:0x7b939f});
  const a=eastMarked.head.west,b=69.26;
  box('穿楼通道东侧墙',71.84,B.baseY+1.8,82,.08,3.6,9.60,white);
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
  for(const [vx,vz,vh] of [[68.2,32.5,1.94],[68.4,36.2,1.89],[68.4,36.8,1.96],[68.4,41.0,1.58]]){
    const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.069,.069,vh,8),white);
    pipe.position.set(vx,H+.33+vh/2,vz);pipe.name='楼梯间屋顶白色通气管';parent.add(pipe);
  }
}

function buildEastPhotoRoof(group,material){
  const B=EAST_SCHOOL;
  // 南楼高出一层，屋顶泛水随改位后的梯井终止，不保留原先孤立的两座顶房。
  for(const [a,b,z0,z1,h] of [[B.towerWest,105,31.6,45.2,21.62],[B.southWest,103.4,74.8,86.8,25.22]]){
    for(const z of [z0,z1])campusBox(group,'高二楼蓝色屋顶檐带',(a+b)/2,h+.19,z,b-a,.30,.35,material);
    campusBox(group,'高二楼山墙蓝色屋檐',a,h+.19,(z0+z1)/2,.35,.3,z1-z0,material);
  }
}

function buildEastOpenJoin(parent,C,white,slab,blue,metal){
  const group=new THREE.Group();group.name=C.northWing?'高二北翼开放楼梯连接处':'高二南翼开放楼梯连接处';parent.add(group);
  const {x0,x1,z0,z1,floors}=C;
  group.userData.openConnection={classrooms:false,bounds:[x0,z0,x1,z1]};
  for(let f=0;f<floors;f++){
    const y=C.baseY+f*3.6+.02,end=C.northWing?x1:EAST_SCHOOL.southTopEnd;
    // 四、五楼直梯和南楼两处楼梯的井边板在平面变形后按最终轮廓一次剖分。
    for(const z of [z0,z1]){
      campusBox(group,'高二开放连接处白色横梁',(x0+end)/2,y-.18,z,end-x0,.35,.28,white);
      if(f>0 && z!==(C.northWing?z1:z0)){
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
  const stepD=(E.endX-E.startX)/E.steps;
  for(let i=0;i<E.steps;i++){
    const top=E.baseY+(E.topY-E.baseY)*(i+1)/E.steps;
    const step=campusBox(group,'高二正面入口石阶',E.startX+(i+.5)*stepD,(top+E.baseY)/2,E.z,stepD,top-E.baseY,E.width,stone);
    step.userData.eastEntranceStair={index:i+1,topY:top};
  }
  for(const side of [-1,1]){
    const z=E.z+side*(E.width/2+.13);
    campusBeam(group,'高二入口楼梯扶手',[E.startX,E.baseY+1.03,z],[E.endX,E.topY+1.03,z],.075,metal);
    for(let i=0;i<=6;i++){const x=E.startX+(E.endX-E.startX)*i/6,y=E.baseY+(E.topY-E.baseY)*i/6;
      campusBox(group,'高二入口扶手立柱',x,y+.5,z,.06,1.0,.06,metal);}
  }
  campusBox(group,'高二楼入口连续平台',72.05,3.50,E.z,5.3,.24,5.4,stone);
  // 蓝色薄雨棚；入口正中保持贯通，连接湖岸层而不是贴一个假门。
  const entrySheet=new THREE.MeshLambertMaterial({color:0x4d9fc2});
  eastRoofPatch(group,'高二入口蓝色薄雨棚',[[75.45,6.62,57.8],[75.45,6.62,64.2],[68.95,6.33,64.2],[68.95,6.33,57.8]],entrySheet);
  for(const z of [57.95,64.05])campusBox(group,'高二入口雨棚白柱',70.0,5.12,z,.22,3.0,.22,white);
  const labelTex=makeTex(512,128,(g,w,h)=>{g.fillStyle='#246c9a';g.fillRect(0,0,w,h);g.strokeStyle='#e2e7df';g.lineWidth=8;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 74px Microsoft YaHei';g.fillText('高二教学楼',w/2,h/2);});
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.85),new THREE.MeshLambertMaterial({map:labelTex}));
  sign.name='高二教学楼入口蓝牌';sign.rotation.y=-Math.PI/2;sign.position.set(66.95,7.9,43.5);group.add(sign);
  const bark=new THREE.MeshLambertMaterial({color:0x6c5940}),leaf=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true});
  const crownGeo=new THREE.IcosahedronGeometry(1,2);
  P.trees.forEach(([x,z,r,h],i)=>{
    const baseY=E.topY;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22+i*.07,.42+i*.08,h*.58,9),bark);
    trunk.name='高二入口实拍大树树干';trunk.position.set(x,baseY+h*.29,z);group.add(trunk);
    [[0,0,0,1],[-.48,-.2,.22,.73],[.45,-.13,-.18,.78],[.05,.45,.1,.72]].forEach(([dx,dy,dz,s],k)=>{
      const crown=new THREE.Mesh(crownGeo,leaf);crown.name='高二入口实拍双树树冠';crown.position.set(x+dx*r,baseY+h*.68+dy*r,z+dz*r);crown.scale.set(r*s,r*s*(i?.88:.68),r*s);crown.rotation.y=i+k*1.4;
      crown.material=leaf.clone();crown.material.color.setHex([0x345938,0x426b40,0x395e34,0x4b713e][(i+k)%4]);group.add(crown);
    });
    const bed=i?{x:64.5,z,w:9.4,d:8.6}:{x:63.6,z,w:11.4,d:1.8};
    campusBox(group,'高二入口树池挡墙',bed.x,baseY/2,bed.z,bed.w,baseY,bed.d,white);
    campusBox(group,'高二入口树池',bed.x,baseY+.04,bed.z,bed.w,.08,bed.d,new THREE.MeshLambertMaterial({color:0x567346}));
  });
  batchStaticBoxes(group);
}


// 北楼临院教室不是一块整栋窗贴图。窗门按外廊柱网逐层开洞，内侧保留真正的房间深度。
function buildEastNorthGalleryClassrooms(parent,white,stone,metal){
  const body=parent.getObjectByName('临礼台横向楼翼');
  if(!body||body.userData.openGalleryClassrooms)return;
  const old=body.geometry.toNonIndexed(),positions=[],normals=[],uvs=[],groups=[];
  let offset=0;
  // BoxGeometry 的 +Z 面朝向内院；只去掉这一面，保留另外五个面及主体原始外轮廓。
  for(const part of old.groups){
    if(part.materialIndex===4)continue;
    for(let i=part.start;i<part.start+part.count;i++){
      positions.push(old.attributes.position.getX(i),old.attributes.position.getY(i),old.attributes.position.getZ(i));
      normals.push(old.attributes.normal.getX(i),old.attributes.normal.getY(i),old.attributes.normal.getZ(i));
      uvs.push(old.attributes.uv.getX(i),old.attributes.uv.getY(i));
    }
    groups.push([offset,part.count,part.materialIndex]);offset+=part.count;
  }
  const shell=new THREE.BufferGeometry();shell.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  shell.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));shell.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  groups.forEach(g=>shell.addGroup(...g));shell.computeBoundingBox();shell.computeBoundingSphere();
  old.dispose();body.geometry.dispose();body.geometry=shell;
  body.userData.openGalleryClassrooms={frontFaceRemoved:true,frontZ:42.8,bayPitch:4.1,windowSill:.88,windowHead:3.08,doorWidth:.88};
  const group=new THREE.Group();group.name='高二北楼临院真实窗洞与教室纵深';parent.add(group);
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  // 没有烘焙间接光的实时画面中，为板底保留实拍的柔和灰调，避免白顶反射成一整片白板。
  const soffit=new THREE.MeshLambertMaterial({color:0x829084});
  const floorMaterials=[stone,stone,stone,soffit,stone,stone];
  parent.traverse(o=>{
    if(!o.isMesh||Array.isArray(o.material))return;
    if(o.name==='内院外廊楼板'&&o.position.z<50)o.material=floorMaterials;
    if(o.name==='高二开放连接处楼板'&&o.position.z<50)o.material=floorMaterials;
  });
  const plaster=new THREE.MeshLambertMaterial({color:0x7c897e});
  const reveal=new THREE.MeshLambertMaterial({color:0x79867d});
  const frame=new THREE.MeshPhongMaterial({color:0xb7c2ba,shininess:48});
  const doorMat=new THREE.MeshLambertMaterial({color:0x586a5f});
  const deskMat=new THREE.MeshLambertMaterial({color:0x9b7951});
  const boardMat=new THREE.MeshLambertMaterial({color:0x2f4a3c});
  const noticeMat=new THREE.MeshLambertMaterial({color:0xb8a46f});
  const windowTex=makeTex(768,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.fillStyle='rgba(43,67,59,.18)';g.fillRect(0,0,w,h);
    // 两侧帘子留出中间透视口，玻璃后面能看到实际后墙、课桌和楼板。
    for(const [x0,x1] of [[0,118],[w-112,w]]){
      const grad=g.createLinearGradient(x0,0,x1,0);grad.addColorStop(0,'rgba(174,185,169,.78)');grad.addColorStop(.5,'rgba(211,214,197,.84)');grad.addColorStop(1,'rgba(127,149,131,.7)');
      g.fillStyle=grad;g.fillRect(x0,110,x1-x0,h-110);
      g.strokeStyle='rgba(72,103,85,.3)';g.lineWidth=2;for(let x=x0+8;x<x1;x+=13){g.beginPath();g.moveTo(x,110);g.lineTo(x-4,h);g.stroke();}
    }
  });
  const glass=new THREE.MeshPhongMaterial({name:'北楼教室透明玻璃',map:windowTex,color:0xc8d9d1,transparent:true,opacity:.72,depthWrite:false,shininess:70,side:THREE.DoubleSide});
  const plainGlass=new THREE.MeshPhongMaterial({name:'北楼门上亮窗玻璃',color:0x526f61,transparent:true,opacity:.40,depthWrite:false,shininess:65,side:THREE.DoubleSide});
  const northX0=73.1,northX1=EAST_SCHOOL_PHOTO.openJoinX,frontZ=42.8;
  const bays=[];for(let x=northX0;x<northX1-.3;x+=4.1)bays.push([x,Math.min(x+4.1,northX1)]);
  for(let f=1;f<EAST_SCHOOL.floors;f++){
    const y=EAST_SCHOOL.baseY+f*EAST_SCHOOL.floorH;
    // 室内楼板与外廊同标高，门前没有台阶和隐形高墙。
    box('北楼教室内连续楼板',(northX0+northX1)/2,y-.10,38.0,northX1-northX0,.24,9.6,floorMaterials);
    box('北楼教室内阴影后墙',(northX0+northX1)/2,y+1.8,33.34,northX1-northX0,3.6,.16,plaster);
    bays.forEach(([a,b],i)=>{
      const door0=a+.22,door1=door0+.88,wx0=door1+.23,wx1=b-.18,wh=3.08-.88;
      const wall=(name,x0,x1,y0,y1)=>{if(x1>x0&&y1>y0)box(name,(x0+x1)/2,y+(y0+y1)/2,frontZ+.015,x1-x0,y1-y0,.18,white);};
      wall('北楼教室临廊门边白瓷砖墙墩',a,door0,0,3.6);
      wall('北楼教室门窗间白墙分格',door1,wx0,0,3.6);
      wall('北楼教室窗边白瓷砖墙墩',wx1,b,0,3.6);
      wall('北楼教室窗下白墙',wx0,wx1,0,.88);
      wall('北楼教室窗上白色过梁',wx0,wx1,3.08,3.6);
      wall('北楼教室门上白色过梁',door0,door1,2.78,3.6);
      if(wx1>wx0){
        // 浅洞口侧壁与实铝框分别有厚度，避免把暗色整板贴在外廊通路上。
        const ww=wx1-wx0,cx=(wx0+wx1)/2;
        box('北楼教室窗洞上沿阴影',cx,y+3.055,frontZ+.015,ww,.045,.22,reveal);
        box('北楼教室窗洞下沿',cx,y+.90,frontZ+.035,ww,.06,.25,frame);
        for(const x of [wx0,wx1])box('北楼教室窗洞铝合金边框',x,y+1.98,frontZ+.07,.045,2.22,.09,frame);
        for(const yy of [.91,2.48,3.055])box('北楼教室窗框横向分格',cx,y+yy,frontZ+.07,ww,.045,.09,frame);
        for(let k=1;k<4;k++)box('北楼教室窗框竖向分格',wx0+ww*k/4,y+1.98,frontZ+.07,.035,2.20,.08,frame);
        const pane=new THREE.Mesh(new THREE.PlaneGeometry(ww-.04,wh-.04),glass);pane.name='北楼教室窗洞内透明玻璃与半开窗帘';pane.position.set(cx,y+(.88+3.08)/2,frontZ+.015);group.add(pane);
      }
      for(const x of [door0,door1])box('北楼教室门洞灰绿门框',x,y+1.39,frontZ+.08,.045,2.78,.09,frame);
      box('北楼教室门洞上框',(door0+door1)/2,y+2.76,frontZ+.08,.92,.045,.09,frame);
      // 门扇向室内打开，外廊和门洞均可以真正通过。
      const hinge=new THREE.Group();hinge.name='北楼教室向室内开启门扇';hinge.position.set(door0+.035,y+.02,frontZ+.015);hinge.rotation.y=1.30;group.add(hinge);
      campusBox(hinge,'北楼教室灰绿门扇',.405,1.34,0,.81,2.68,.038,doorMat);
      campusBox(hinge,'北楼教室门扇上部玻璃',.405,1.95,.022,.51,.90,.008,plainGlass);
      campusBox(hinge,'北楼教室门扇金属拉手',.71,1.18,.045,.025,.15,.025,metal);
      box('北楼教室门侧小公告牌',door1+.12,y+1.84,frontZ+.125,.14,.28,.022,noticeMat);
      // 深处的板墙与桌面提供真实遮蔽和尺度，门后第一排保持两米以上通路。
      if(i>0)box('北楼教室间实体隔墙',a,y+1.8,38.0,.12,3.6,9.4,plaster);
      box('北楼教室后墙深绿黑板',(a+b)/2,y+1.85,33.47,Math.max(.8,b-a-.8),1.2,.04,boardMat);
      for(const z of [36.7,39.2])for(const x of [a+.78,b-.78]){
        box('北楼教室内木色课桌面',x,y+.74,z,.66,.055,.47,deskMat);
        for(const sx of [-.24,.24])box('北楼教室内课桌腿',x+sx,y+.39,z,.035,.68,.035,metal);
      }
    });
  }
  // 顶层有真实顶板，低机位透过窗口不会看到天空穿帮。
  box('北楼顶层教室天花板',(northX0+northX1)/2,EAST_SCHOOL.baseY+EAST_SCHOOL.height-.10,38.0,northX1-northX0,.18,9.6,floorMaterials);
  group.userData.classroomRebuild={floors:EAST_SCHOOL.floors,bays:bays.length,physicalWindowOpenings:true,physicalDoorOpenings:true,doorsOpenInward:true,corridorMaxZ:43.0};
  batchStaticBoxes(group);
}
