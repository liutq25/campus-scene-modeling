/* ==========================================================
   小礼台两侧看台：北侧青蓝；南侧青蓝、通道、青蓝、黄台阶
   所有踏步共用一组标高，后方平台与教学楼转角相接。
   ========================================================== */
const EAST_STAND = {
  front: 53.8, rowDepth: 1.25, rows: 8, rowRise: 0.435, base: 0.14,
  back: 63.8, landingEnd: 66.8, height: 3.62
};
{
  const group = new THREE.Group();
  group.name = '礼台两侧彩色看台与通行楼梯';
  standSite.add(group);
  const cyan = new THREE.MeshLambertMaterial({ color: 0x229ecd });
  const cyanRiser = new THREE.MeshLambertMaterial({ color: 0x2788ad });
  const yellow = new THREE.MeshLambertMaterial({ color: 0xe9b529 });
  const yellowRiser = new THREE.MeshLambertMaterial({ color: 0xca8f19 });
  const red = new THREE.MeshLambertMaterial({ color: 0xb93b32 });
  const concrete = new THREE.MeshLambertMaterial({ color: 0xd8d3c6 });
  const tread = new THREE.MeshLambertMaterial({ color: 0xe8e3d6 });
  const wall = new THREE.MeshLambertMaterial({ color: 0xeee9dc });
  const shade = new THREE.MeshLambertMaterial({ color: 0x837b72 });
  const stoneNose = new THREE.MeshLambertMaterial({ color: 0xc1b8ac });
  const metal = new THREE.MeshLambertMaterial({ color: 0xafbdb9 });
  const S = EAST_STAND;
  // 外梯和黄色看台不动。1 号片 29.53、30.73 秒及 7 号片 42 秒，
  // 红色分界约占外梯右侧至黄区间距的 1/9。前沿色带宽度由跑道线间距推估。
  const blueStart=20.8, yellowStart=36.8, blueEnd=yellowStart-.98;
  const bandX=S.front-1.70/CAMPUS_PLAN.stand.sx;
  // 在原铺面上留出两片蓝区前方的浅色通道，保留原红色跑道曲线和通道标高。
  const apronPoints = [];
  for (let z = -69; z <= 57; z += 2) {
    const dz = Math.max(0, Math.abs(z) - TRACK.L / 2);
    const edgeX = Math.sqrt(Math.max(0, TRACK.RO * TRACK.RO - dz * dz));
    const localX=(edgeX-.04-CAMPUS_PLAN.stand.anchor[0])/CAMPUS_PLAN.stand.sx+S.front;
    apronPoints.push(new THREE.Vector2(localX, -z));
  }
  for(const [x,z] of [[S.front,57],[S.front,blueEnd],[bandX,blueEnd],
    [bandX,blueStart],[S.front,blueStart],[S.front,-69]]){
    apronPoints.push(new THREE.Vector2(x,-z));
  }
  const apronGeo = new THREE.ShapeGeometry(new THREE.Shape(apronPoints));
  apronGeo.rotateX(-Math.PI / 2);
  const apron = new THREE.Mesh(apronGeo, new THREE.MeshLambertMaterial({ map: trackTex }));
  apron.name = '礼台看台前红色塑胶衔接区';
  apron.position.y = 0.146;
  group.add(apron);
  // 1 号片 32.00 秒两侧均能看清明暗交界。只表达色调，铺装材料与构造未确认。
  const bandShape=new THREE.Shape([
    new THREE.Vector2(bandX,-blueStart),new THREE.Vector2(bandX,-blueEnd),
    new THREE.Vector2(S.front,-blueEnd),new THREE.Vector2(S.front,-blueStart)
  ]);
  const bandTex=makeTex(256,256,(g,w,h)=>{
    g.drawImage(trackTex.image,0,0,w,h);
    g.fillStyle='rgba(222,158,146,.58)';
    g.fillRect(0,0,w,h);
  },trackTex.repeat.toArray());
  const band=new THREE.Mesh(new THREE.ShapeGeometry(bandShape).rotateX(-Math.PI/2),
    new THREE.MeshLambertMaterial({map:bandTex}));
  band.name='南侧蓝色看台前沿平接通道';
  band.position.y=apron.position.y;
  group.add(band);
  function box(name, x, y, z, w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.name = name;
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }
  // 用端点构造扶手，保证斜率与楼梯的上升方向一致。
  function rail(a, b, radius = 0.032) {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b);
    const delta = q.clone().sub(p);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, delta.length(), 6), metal);
    m.position.copy(p.add(q).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    group.add(m);
  }
  function buildStand(name, z0, z1, seatMat, riserMat, section=group) {
    const len = z1 - z0, zc = (z0 + z1) / 2;
    for (let i = 0; i < S.rows; i++) {
      const top = S.base + (i + 1) * S.rowRise;
      const x = S.front + i * S.rowDepth;
      const step = box(`${name}第${i + 1}级`, x + S.rowDepth / 2, top / 2, zc,
        S.rowDepth, top, len, riserMat);
      step.userData = { kind: 'stand', row: i + 1, top };
      const seat=box('', x + S.rowDepth / 2, top - 0.025, zc, S.rowDepth, 0.05, len, seatMat);
      if(section!==group)section.add(step,seat);
    }
  }
  function landing(name, z0, z1) {
    box(name, (S.back + S.landingEnd) / 2, S.height / 2, (z0 + z1) / 2,
      S.landingEnd - S.back, S.height, z1 - z0, concrete);
    box('', (S.back + S.landingEnd) / 2, S.height - 0.025, (z0 + z1) / 2,
      S.landingEnd - S.back, 0.05, z1 - z0, tread);
  }
  function stairs(name, z0, z1, openBack = false) {
    const steps = 24, run = (S.back - S.front) / steps;
    const rise = (S.height - S.base) / steps, zc = (z0 + z1) / 2;
    for (let i = 0; i < steps; i++) {
      const top = S.base + (i + 1) * rise;
      const step = box(`${name}第${i + 1}级`, S.front + (i + 0.5) * run,
        top / 2, zc, run, top, z1 - z0, openBack?shade:concrete);
      step.userData = { kind: 'stair', row: i + 1, top, rise, run };
      // 浅色防滑踏面和前缘，通行楼梯与宽看台踏步清楚区分。
      box('', S.front + (i + 0.5) * run, top - 0.018, zc, run, 0.036, z1 - z0, openBack?stoneNose:tread);
      box('', S.front + i * run + 0.055, top + 0.004, zc,
        0.035, 0.008, z1 - z0 - 0.10, concrete);
    }
    for (const z of [z0 - 0.12, z1]) {
      // 靠登顶梯的这一侧退到台阶末端，原有后平台可从上段梯底通往转角。
      const end=openBack&&z===z1?S.back:S.landingEnd;
      const profile=new THREE.Shape();
      profile.moveTo(S.front,S.base);
      profile.lineTo(end,S.base);
      profile.lineTo(end,S.height+.12);
      if(end>S.back)profile.lineTo(S.back,S.height+.12);
      profile.lineTo(S.front,S.base+rise+.12);
      profile.closePath();
      const cheekGeo=new THREE.ExtrudeGeometry(profile,{depth:.12,bevelEnabled:false});
      const cheek = new THREE.Mesh(cheekGeo, wall);
      cheek.position.z = z;
      group.add(cheek);
    }
    [z0 - 0.06, z1 + 0.06].forEach((z,iSide) => {
      rail([S.front, S.base + rise + 0.88, z], [S.back, S.height + 0.88, z]);
      if(!openBack||!iSide){
        rail([S.back, S.height + 0.88, z], [S.landingEnd, S.height + 0.88, z]);
        rail([S.landingEnd, S.height, z], [S.landingEnd, S.height + 0.88, z], 0.024);
      }
      for (let i = 0; i <= 6; i++) {
        const x = S.front + (S.back - S.front) * i / 6;
        const y = S.base + rise + (S.height - S.base - rise) * i / 6;
        rail([x, y, z], [x, y + 0.88, z], 0.024);
      }
    });
  }

  buildStand('北侧黄色看台',-67.6,-37.4,yellow,yellowRiser);
  buildStand('北侧蓝黄分界踏步',-37.4,-36.6,red,red);
  buildStand('北侧青蓝看台',-36.6,-20.8,cyan,cyanRiser);
  stairs('礼台北侧楼梯', -20.8, -18.4);
  landing('北侧看台后平台',-67.6,-18.4);
  stairs('礼台南侧楼梯', 18.4, 20.8, true);
  const entrance=standAccess.layout;
  buildStand('南侧近礼台青蓝看台', blueStart, entrance.zLow, cyan, cyanRiser);
  const outerBay=new THREE.Group();
  outerBay.name='南侧外梯至黄区的连续座阶';
  group.add(outerBay);
  buildStand('南侧中段青蓝看台', entrance.zHigh, blueEnd, cyan, cyanRiser, outerBay);
  buildStand('蓝黄分界红色踏步', blueEnd, yellowStart, red, red, outerBay);
  batchStaticBoxes(outerBay);
  // 红色分界与蓝区同高。每一排由一个完整的碰撞体承载，去掉颜色交界处的内部碰撞面。
  // 合批后的单位盒以蓝色构件为中心，只向黄区方向延长，外梯一侧边线不变。
  const extra=(yellowStart-blueEnd)/(blueEnd-entrance.zHigh);
  for(const mesh of outerBay.children){
    if(mesh.material===cyanRiser){
      mesh.userData.collisionGeometry=new THREE.BoxGeometry(1,1,1+extra).translate(0,0,extra/2);
    }else{
      mesh.userData.noCollision=true; // 红色部分和贴面均在上面整排的实体范围内。
    }
  }
  buildStand('南侧黄色看台', yellowStart, 53, yellow, yellowRiser);
  buildStand('黄看台端部红色踏步', 53, 53.6, red, red);
  stairs('教学楼转角出入口楼梯', 53.6, 56.4);
  landing('南侧看台后平台', 18.4, 56.4);

  // 上平台后缘的矮墙：楼梯端部留口，避免封住教学楼通道。
  [[-67.6, -18.4], [18.4, 53.6]].forEach(([z0, z1]) => {
    box('看台后沿矮墙', 67.03, S.height + 0.47, (z0 + z1) / 2,
      0.42, 0.94, z1 - z0, wall);
    box('', 67.03, S.height + 0.97, (z0 + z1) / 2, 0.5, 0.06, z1 - z0, tread);
  });
  // 北端侧墙随踏步升高，不用整块高墙遮住蓝色看台。
  for (let i = 0; i < S.rows; i++) {
    const top = S.base + (i + 1) * S.rowRise;
    box('', S.front + (i + 0.5) * S.rowDepth, top / 2, -67.72,
      S.rowDepth, top, 0.24, wall);
  }
  // 1.mp4 第 922 帧能看到两块不同的红色横幅。
  for(const [key,zc,span] of [['northStand',-40.04,23.6],['southStand',39.87,23.8]]){
    const bg=makeTex(128,8,(g,w,h)=>{g.fillStyle='#af2632';g.fillRect(0,0,w,h);});
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(span,1.42),filmSurface(key,bg));
    banner.name=zc<0?'北侧看台后沿红色标语':'南侧看台后沿红色标语';
    banner.rotation.y=-Math.PI/2;banner.position.set(66.785,S.height+1.47,zc);group.add(banner);
    box('看台横幅背板',67.1,S.height+1.47,zc,.29,1.48,span+.05,red);
    for(const dz of [-.47,-.15,.15,.47])box('看台横幅支撑柱',67.1,S.height+.92,zc+span*dz,.15,1.95,.14,metal);
  }

  standAccess.build(standSite,S);
  // 主席台长桌与椅子。
  const cloth = new THREE.MeshLambertMaterial({ color: 0xb5322b });
  const wood = new THREE.MeshLambertMaterial({ color: 0x604637 });
  box('主席台长桌', 59, 1.307, 0, 0.9, 0.75, 12.5, cloth);
  box('', 59, 1.69, 0, 1, 0.08, 12.7, wood);
  [-4.5, -1.5, 1.5, 4.5].forEach(z => box('', 60.1, 1.15, z, 0.55, 0.5, 0.55, wood));

  // 北侧上平台的小红棚：矩形薄顶、白色细柱。
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 5.8), red);
  canopy.name = '北看台后红棚';
  canopy.position.set(65.1, S.height + 1.75, -33.8);
  canopy.rotation.z = 0.08;
  group.add(canopy);
  [63.8, 66.4].forEach(x => [-36.1, -31.5].forEach(z =>
    box('', x, S.height + 0.8, z, 0.07, 1.6, 0.07, wall)));
  batchStaticBoxes(group);
}

/* 高二楼：临主席台北翼五层，南翼长楼六层，内湖位于两楼之间；后部由窄架空连廊联系。 */
const EAST_SCHOOL = {
  // west 为入口平台边线。南楼临操场的山墙比北楼端墙更靠前，不能共用该边线。
  west: 69.4, towerWest:69.85, southWest:59.4, southTopEnd:103.4, southFloors:6, towerNorth:31.60, joinX: 105, centerZ: 60, outerRX: 16.8, outerRZ: 26.8,
  innerRX: 8, innerRZ: 14.8, floors: 5, floorH: 3.6, height: 18,
  baseY: EAST_STAND.height, courtyardY: EAST_STAND.height
};
const EAST_SCHOOL_PHOTO={
  entrance:{startX:57.4,endX:69.4,z:61,width:5.4,steps:20,baseY:.02,topY:3.62},
  trees:[[60.5,56.99,4.30,8.85],[55.85,68.38,6.72,11.48]],
  openJoinX:96.2
};
{
  const B = EAST_SCHOOL, H = B.baseY + B.height;
  const group = new THREE.Group();
  group.name = '礼台后侧围合教学楼';
  group.userData.layout = { ...B, opening: 'west', courtyard: [76, 45.2, 105, 74.8], courtyardType: 'lake', firstFloorY:B.baseY, foundationType:'solid-raised-ground' };
  eastSite.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xebe6dc });
  white.userData.campusSurfaceHint = 'tile';
  const slab = new THREE.MeshLambertMaterial({ color: 0x9ea29a });
  const roof = new THREE.MeshLambertMaterial({ color: 0x8f948e });
  const blue = new THREE.MeshLambertMaterial({ color: 0x5a90a5 });
  const roofBlue = new THREE.MeshLambertMaterial({ color: 0x2c5e86 });
  const metal = new THREE.MeshLambertMaterial({ color: 0x98a29e });
  const dark = new THREE.MeshLambertMaterial({ color: 0x2e4249 });
  const earth = new THREE.MeshLambertMaterial({ color: 0x989689 });
  function box(name, x, y, z, w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.name = name; m.position.set(x, y, z); group.add(m); return m;
  }
  // 内湖实拍 14、16。长楼从桥面再往上有三道外廊和屋檐。到东端降一层。
  function wing(name, x0, x1, z0, z1, northWing) {
    const floors=northWing?B.floors:B.southFloors,height=floors*B.floorH;
    const roofEnd=northWing?x1:B.southTopEnd,H=B.baseY+height;
    const corridorD=2.4,len=x1-x0,xc=(x0+x1)/2;
    const bodyZ0 = northWing ? z0 : z0 + corridorD;
    const bodyZ1 = northWing ? z1 - corridorD : z1;
    const classroomEnd=EAST_SCHOOL_PHOTO.openJoinX,bodyStart=northWing?x0:B.west+2.4;
    box('高二抬高地势实体地基',xc,B.baseY/2,(z0+z1)/2,len,B.baseY,z1-z0,earth);
    const body=classroomPlates(group,name,classroomRect(bodyStart,northWing?classroomEnd:eastMarked.head.bend,bodyZ0,bodyZ1),
      B.baseY,B.floorH,floors,{east:true,offset:.02,firstSkin:.02,thickness:.24});
    if(!northWing)classroomPlates(group,'南翼折角梯与东跨结构顶板',
      classroomRect(eastMarked.head.bend,B.southTopEnd,bodyZ0,bodyZ1),H,B.floorH,0,
      {east:true,firstSkin:.24});
    body.userData.wing={floors,height,west:x0,roofEnd};
    body.userData.openGalleryClassrooms={frontFaceRemoved:true,frontZ:northWing?bodyZ1:bodyZ0};
    const corridorZ=northWing?z1-corridorD/2:z0+corridorD/2;
    const railZ=northWing?z1:z0;
    for(let f=0;f<floors;f++){
      const y=B.baseY+f*B.floorH,upper=f>=B.floors;
      const end=upper?roofEnd:x1;
      const floor=northWing?box('内院外廊楼板',(x0+end)/2,y-.10,corridorZ,end-x0,.24,corridorD,slab)
        :eastMarked.southGallery(group,x0,end,y,slab);
      floor.userData.eastGallery={northWing,floor:f+1,topY:y+.02};
      const opening=!northWing&&f===0;
      for(const [a,b] of opening?[[x0+2.40,69.26],[71.80,end]]:[[x0,end]])
        box('楼翼外墙蓝色腰线',(a+b)/2,y+.1,northWing?z0-.03:z1+.03,b-a,.13,.10,blue);
      const passageEnd=northWing?101.2:Math.min(104.0,end);
      const entryGap=f===1||f===2;
      const passageRanges=opening?[[x0,69.26],[71.80,passageEnd]]:entryGap?[[x0,73.1],[77.5,passageEnd]].filter(([a,b])=>b>a):[[x0,passageEnd]];
      for(const [a,b] of passageRanges){
        // 二层临湖露台接到南楼。相接处的蓝色腰线贴在板边，不能凸到路面上。
        const terrace=!northWing&&f===1&&a>=77.5;
        box('内院外廊蓝色腰线',(a+b)/2,y+(terrace||opening?-.11:.04),railZ,b-a,.2,.19,blue);
        if(!f||terrace)continue;
        box('内院外廊栏板',(a+b)/2,y+.60,railZ,b-a,.98,.16,white);
        box('内院外廊扶手',(a+b)/2,y+1.11,railZ,b-a,.054,.19,white);
      }
      if(!northWing&&f>0){
        box('南岸外廊尽端白柱',99.76,y+B.floorH/2,74.92,.39,B.floorH,.44,white);
        box('南岸外廊转角梁',101.82,y-.165,74.9,4.33,.33,.36,white);
      }
      const pitch=northWing?4.1:(99.76-x0-.18)/11;
      for(let x=x0+.18;x<passageEnd-.08;x+=pitch){
        if(!northWing&&x>99.5)continue;
        // 二、三层用桥侧转角柱托住同一道过梁。不要在南楼内侧多放一根穿窗柱。
        if(!northWing&&entryGap&&x>73.10&&x<78.10)continue;
        const z=!northWing&&f===1&&x>=78.1?77.0:railZ;
        // 穿楼首层通道要接上高三连楼，通道中央不放柱。
        if(!northWing&&f===0&&x>69.3&&x<71.9)continue;
        box('内院外廊白柱',x,y+B.floorH/2,z,.31,B.floorH,.42,white);
      }
      if(!northWing){
        box('高二南楼临院水平白梁',(x0+passageEnd)/2,y-.17,railZ+.056,passageEnd-x0,.26,.30,white);
        if(upper)box('六层廊尾露台矮墙',end,y+.55,corridorZ,.19,1.1,corridorD,white);
      }
    }
    if(!northWing)buildEastWestEnd(group,white,slab,blue,metal);
    box(name+'灰色平屋顶',(x0+roofEnd)/2,H+.15,(z0+z1)/2,roofEnd-x0+.2,.30,z1-z0+.2,roof);
    [z0,z1].forEach(z=>box('楼翼屋顶女儿墙',(x0+roofEnd)/2,H+.22,z,roofEnd-x0,.24,.16,white));
    box('楼翼端头女儿墙',x0,H+.22,(z0+z1)/2,.16,.24,z1-z0,white);
    buildEastOpenJoin(group,{x0:classroomEnd,x1,z0:bodyZ0,z1:bodyZ1,floors,height,baseY:B.baseY,northWing},white,slab,blue,metal);
  }
  wing('临礼台横向楼翼',73.1,B.joinX,33.2,45.2,true);
  wing('南侧横向楼翼',B.southWest,110.4,74.8,86.8,false);

  // 从实拍 14 单独采样整条红布，沿南翼的实际折线展开。
  const fieldBannerTex=makeTex(64,8,(g,w,h)=>{g.fillStyle='#bd2830';g.fillRect(0,0,w,h);});
  const fieldBanner=new THREE.Mesh(new THREE.PlaneGeometry(23.55,1.12,38,1),filmSurface('eastSlogan',fieldBannerTex));
  fieldBanner.rotation.y=Math.PI;fieldBanner.position.set(82.02,15.04,74.464);fieldBanner.name='高二右楼面向操场红色横幅';group.add(fieldBanner);

  // 折线仅保留为湖岸边界；此处不再生成环绕湖面的教室或连续屋顶。
  const segments = 6;
  group.userData.layout.planType='straight-north-wing-and-curved-south-wing';
  group.userData.layout.buildingCount=2;
  function arcPoint(rx,rz,a){
    // 保持湖岸、横翼接点不动，缩减原半椭圆过厚的教室进深。
    const radius=rx>15 ? rx-(20-B.outerRX) : rx;
    const t=Math.max(0,Math.min(segments,(a+Math.PI/2)/Math.PI*segments));
    const i=Math.min(segments-1,Math.floor(t)),f=t-i;
    const a0=-Math.PI/2+i*Math.PI/segments,a1=a0+Math.PI/segments;
    return [B.joinX+radius*(Math.cos(a0)*(1-f)+Math.cos(a1)*f),
      B.centerZ+rz*(Math.sin(a0)*(1-f)+Math.sin(a1)*f)];
  }
  buildEastInnerCourt(group,white,slab,blue,metal);

  // 通风孔端墙有真孔洞和窗洞深度，北侧低附楼贴到端墙侧边。
  buildEastVentedCore(group,white,slab,blue,metal);

  // 航拍可见高二楼围合的是湖：岸上标高接看台，水面低于外廊，基座真实挖空。
  const lakePath = new THREE.Shape();
  // 7、14、22、23 号照片：北岸是贴着长窗的窄墙基。西北角与办公室下
  // 矮墙方接，南岸才是带顶步道。到东端梯口前在原梯井外折回。
  const lip=45.90,westEdge=77.72;
  lakePath.moveTo(westEdge,-lip);
  for(let j=1;j<=21;j++)lakePath.lineTo(westEdge+(96.8-westEdge)*j/21,-lip);
  lakePath.bezierCurveTo(99.20,-lip,98.95,-48.70,99.5,-48.7);
  // 20、21、23 号照片的长窗房一直伸到水边。东端包含梯前小湾，沿
  // 窗台和露台下沿斜接南侧转弯步道。拐角处不留一整片矩形空地。
  lakePath.bezierCurveTo(104.25,-48.7,104.32,-53.1,101.55,-55.55);
  for(let j=1;j<=16;j++)lakePath.lineTo(101.55-4.43*j/16,-55.55-12.62*j/16);
  lakePath.quadraticCurveTo(96.4,-71.3,95.7,-71.3);
  for(let j=1;j<=21;j++)lakePath.lineTo(95.7-14.7*j/21,-71.3);
  lakePath.lineTo(westEdge,-63.55);
  for(let i=1;i<=11;i++)lakePath.lineTo(westEdge,-63.55+(63.55-lip)*i/12);
  lakePath.closePath();
  const lakePoints = lakePath.getPoints(32);
  if (lakePoints[0].distanceTo(lakePoints[lakePoints.length - 1]) < 0.001) lakePoints.pop();
  const bankPath = new THREE.Shape();
  bankPath.moveTo(B.west, -45.2); for(let x=B.west+1;x<105;x+=1)bankPath.lineTo(x,-45.2);bankPath.lineTo(105,-45.2);
  for(let i=1;i<=segments;i++){
    const [x,z]=arcPoint(8,14.8,-Math.PI/2+i*Math.PI/segments);bankPath.lineTo(x,-z);
  }
  for(let x=104;x>B.west;x-=1)bankPath.lineTo(x,-74.8);
  bankPath.lineTo(B.west, -74.8); bankPath.closePath();
  bankPath.holes.push(new THREE.Path(lakePoints));
  const bankGeo = new THREE.ExtrudeGeometry(bankPath, { depth: B.courtyardY, bevelEnabled: false });
  bankGeo.rotateX(-Math.PI / 2);
  const bank = new THREE.Mesh(bankGeo, earth); bank.name = '高二湖岸带真实湖洞基座'; bank.userData.outerOutline=bankPath.getPoints(32).map(p=>[p.x,-p.y]); group.add(bank);
  const shoreGeo = new THREE.ShapeGeometry(bankPath); shoreGeo.rotateX(-Math.PI / 2);
  const shore = new THREE.Mesh(shoreGeo, slab); shore.position.y = B.courtyardY + 0.012;
  shore.name = '高二湖周连续步道'; group.add(shore);
  const waterY = B.courtyardY - 0.50, basinY = 0.65;
  const waterTex = _campusOriginalMode ? makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#324e42'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 360; i++) {
      const x = (i * 137.3) % w, y = (i * 73.7) % h;
      g.strokeStyle = i % 3 === 0 ? 'rgba(188,208,187,0.32)' : 'rgba(15,40,34,0.30)';
      g.lineWidth = 0.6 + i % 3 * 0.25;
      g.beginPath(); g.ellipse(x, y, 7 + i % 17, 0.7 + i % 4 * 0.3, -0.15, 0, Math.PI); g.stroke();
    }
    const reflection = g.createLinearGradient(0, 0, w, h);
    reflection.addColorStop(0, 'rgba(186,202,181,0.16)');
    reflection.addColorStop(0.55, 'rgba(27,55,35,0)');
    reflection.addColorStop(1, 'rgba(17,39,32,0.20)');
    g.fillStyle = reflection; g.fillRect(0, 0, w, h);
  }) : null;
  const waterGeo = new THREE.ShapeGeometry(lakePath,32); waterGeo.rotateX(-Math.PI / 2);
  const wp = waterGeo.attributes.position, wuv = waterGeo.attributes.uv;
  for (let i = 0; i < wp.count; i++) wuv.setXY(i, (wp.getX(i) - 78) / 34, (wp.getZ(i) - 48.7) / 22.6);
  const water = new THREE.Mesh(waterGeo, new THREE.MeshPhongMaterial({ map: waterTex, color: 0xffffff,
    shininess: 110, specular: 0x859e93,bumpMap:waterTex,bumpScale:.045 }));
  water.position.y = waterY; water.name = '高二楼内湖水面';
  water.userData.lake = { waterY, shoreY: B.courtyardY, basinY, outline: lakePoints.map(p => [p.x, -p.y]),railOpenings:[{x0:100.0,x1:106.3,z0:46.5,z1:53.0}] };
  group.add(water);
  const basinGeo = new THREE.ShapeGeometry(lakePath,32); basinGeo.rotateX(-Math.PI / 2);
  const basin = new THREE.Mesh(basinGeo, dark); basin.position.y = basinY; basin.name = '高二楼内湖池底'; group.add(basin);
  const lakeWallTex = makeTex(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#60a8af');
    grd.addColorStop(0.14, '#3e8586');
    grd.addColorStop(0.22, '#1f362c');
    grd.addColorStop(1, '#162820');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(20,38,34,0.32)'; g.lineWidth = 1;
    for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * 0.3); g.stroke(); }
    speckle(g, w, h, 900, 0.08, false);
  }, [2, 1]);
  const lakeBlue = new THREE.MeshLambertMaterial({ map: lakeWallTex,emissive:0x112725 });
  const capMat = new THREE.MeshLambertMaterial({ color: 0xbec2ba });
  lakePoints.forEach((p, i) => {
    const q = lakePoints[(i + 1) % lakePoints.length], len = p.distanceTo(q);
    if (len < 0.001) return;
    const x = (p.x + q.x) / 2, z = -(p.y + q.y) / 2, yaw = Math.atan2(q.x - p.x, p.y - q.y);
    const wall = box('湖内侧蓝色驳岸', x, (B.courtyardY + basinY) / 2, z, 0.22, B.courtyardY - basinY, len + 0.03, lakeBlue);
    wall.rotation.y = yaw;
    const sill=z<46.05;
    const cap=box('湖岸浅色压顶',x,B.courtyardY+(sill?.178:.09),z,.38,sill?.356:.18,len+.03,capMat);
    cap.rotation.y = yaw;
  });
  // 细栏杆沿岸设置；水中央不放树池，也不铺跨湖地坪。
  // 南岸球头栏杆及西侧桥下护栏各自单独建模。北翼按照片保留可见的压顶与长窗。
  // 东南转角的小段金属栏杆接到南岸。湖洞防跌落几何与分段的水线一致。
  const turning=new THREE.Group();turning.name='高二东南弯岸护栏';group.add(turning);
  let lastPost=-1;
  lakePoints.forEach((p,i)=>{
    const q=lakePoints[(i+1)%lakePoints.length],mz=-(p.y+q.y)/2;
    if((p.x+q.x)*.5<95.699||mz<67.4)return;
    for(const y of [3.81,4.15,4.64])
      campusBeam(turning,'弯岸短横杆',[p.x,y,-p.y],[q.x,y,-q.y],.047,metal);
    if(lastPost<0||p.distanceTo(lakePoints[lastPost])>.71||q.x<=95.71){
      campusBox(turning,'弯岸立柱',p.x,4.14,-p.y,.049,1.05,.049,metal);
      lastPost=i;
    }
  });
  batchStaticBoxes(turning);
  box('看台至湖岸连接平台', 72.52, B.courtyardY - 0.12, 50.8, 6.96, 0.24, 11.2, slab);
  // 靠操场一侧为高地挡土基座，顶面接湖岸步道，二三层天桥在其上方架空。
  box('高二西侧高地实体挡土基座', 72.3, B.baseY/2, 66.1, 4.3, B.baseY, 17.4, earth);
  box('湖前高地步道铺面', 72.3, B.courtyardY - 0.12, 66.1, 4.7, 0.24, 17.4, slab);
  [70.1, 74.5].forEach(x => {
    box('湖前挡土墙蓝色压顶', x, 3.25, 66.1, 0.18, 0.44, 17.4, blue);
    for (let z = 57.6; z <= 74.7; z += 2.8) box('湖前实体挡土墙分缝', x, 1.6, z, 0.025, 3.2, 0.035, slab);
  });
  [[56.4, 58.2], [63.8, 74.8]].forEach(([z0, z1]) => {
    box('内院西侧护栏压顶', B.west, B.courtyardY + 0.92, (z0 + z1) / 2, 0.07, 0.07, z1 - z0, metal);
    for (let z = z0; z <= z1; z += 1.2) box('', B.west, B.courtyardY + 0.46, z, 0.045, 0.92, 0.045, metal);
  });
  buildEastPhotoEntrance(group,white,slab,blue,metal);
  buildEastEntryBridge(group,white,slab,blue,metal);
  buildEastFieldSideAnnex(group,white,slab,blue,metal);
  // 屋顶蓝色檐带对应照片中可辨认的高二楼轮廓。
  const southH=B.baseY+B.southFloors*B.floorH;
  for(const [a,b,z0,z1,top] of [[73.1,B.joinX,33.2,45.2,H],[B.southWest,B.southTopEnd,74.8,86.8,southH]]){
    for(const z of [z0,z1])box('高二横翼屋顶蓝色檐带',(a+b)/2,top+.42,z,b-a,.40,.2,blue);
  }
  buildEastPhotoRoof(group,roofBlue);
  applyEastCourtPlan(group);
  buildEastAlignedStairs(group,white,slab,blue);
  buildEastCourtOuterStair(group,white,slab,metal);
  batchStaticBoxes(group);
}

/* 林缘地名不等于屋面轮廓。西侧校舍另由 west-campus.js 按俯视图布置。 */

/* ==========================================================
   南侧城市（照片2背景）
   ========================================================== */
// 城市作为远景。保留照片南偏西的住宅群，校舍前后间隔由校区道路留出。
const cityData = [
  [-150,357,34,25,69,accentTex],[-113,360,29,26,73,cityTexB],
  [-45,311,42,28,72,cityTexC],[-47,361,42,31,68,glassTex],
  [-132,299,27,31,69,accentTex],[-176,296,41,30,56,cityTexC],
  [-195,341,38,21,58,cityTexA],[-233,329,32,24,55,cityTexD],
  [-301,258,28,29,36,cityTexB],[-337,170,31,26,42,cityTexA],
  [-357,45,38,22,40,cityTexC],[-230,286,32,27,37,cityTexB],
  [-100,410,43,27,43,glassTex],[13,430,45,24,34,cityTexD],
  [-163,427,36,24,72,cityTexA],[-240,430,38,25,54,cityTexC],
  [-293,348,36,28,56,cityTexA],[-347,318,33,22,40,glassTex]
];
const farCity = [
  [-97,448,58,26,80,cityTexB],[-21,468,26,24,86,glassTex],
  [65,475,48,28,32,cityTexC],[120,460,46,26,30,accentTex],
  [-194,475,26,24,56,cityTexA],[-305,210,32,28,34,cityTexD],
  [-293,428,26,24,46,cityTexB],[-361,392,26,24,48,cityTexC]
];
cityData.push(...farCity);
cityData.forEach(c => {
  addBuilding(c[0], c[1], c[2], c[3], c[4], c[5], 0xbdb9ad);
});
/* 城市塔楼屋顶构件 */
{
  const antMat = new THREE.MeshLambertMaterial({ color: 0x8e9498 });
  [0, 3, 6, 10, 13].forEach(idx => {
    const c = cityData[idx];
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 7, 5), antMat);
    ant.position.set(c[0], c[4] + 3.5, c[1]);
    scene.add(ant);
    const box = new THREE.Mesh(new THREE.BoxGeometry(c[2] * 0.35, 2.2, c[3] * 0.35), new THREE.MeshLambertMaterial({ color: 0xb2aea3 }));
    box.position.set(c[0] - c[2] * 0.2, c[4] + 1.1, c[1] + c[3] * 0.15);
    scene.add(box);
  });
}
