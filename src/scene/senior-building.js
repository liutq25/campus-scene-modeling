/* 南侧高三楼：七层白色主楼、偏西红白弧形窗厅和红色弧形门廊。 */
{
  const S = SENIOR_SCHOOL;
  const group = new THREE.Group(); group.name = '高三楼航拍细化';
  group.position.set(S.x, 0, S.z); group.rotation.y = S.angle; group.scale.x=.90; scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xedeae0 });
  const red = new THREE.MeshLambertMaterial({ color: 0xa94f3b });
  const gray = new THREE.MeshLambertMaterial({ color: 0x969c95 });
  const metal = new THREE.MeshLambertMaterial({ color: 0xc3cbc6 });
  const front = new THREE.MeshLambertMaterial({ map: seniorFrontWallFacade(6) });
  const side = new THREE.MeshLambertMaterial({ map: seniorClassroomFacade(6, 2) });
  const westX = S.westX, eastX = S.eastX, spanX = eastX - westX, midX = (westX + eastX) / 2;
  // 面向广场的外墙从主楼连续弯出；左右两侧长度对照 2.jpg 与卫星图收束（西端 -40.5 接三层外挑红檐，东端 +50.0 接连廊）。
  function footprint(backZ){
    const points=SENIOR_FRONT_WALL.points.map(([x,z])=>new THREE.Vector2(x,-z));
    points.push(new THREE.Vector2(eastX,-backZ),new THREE.Vector2(westX,-backZ));
    return new THREE.Shape(points);
  }
  function solidFootprint(name,shape,y,h,material){
    const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);
    const mesh=new THREE.Mesh(geo,material);mesh.name=name;mesh.position.y=y;group.add(mesh);return mesh;
  }
  // The raised ground storey is an open, beam-supported colonnade. It is not
  // a solid classroom block with a single opening bored through its centre.
  const colonnadeCeiling=5.05;
  const body=solidFootprint('高三楼七层主体',footprint(-1.8),colonnadeCeiling,S.height-colonnadeCeiling,white);
  body.userData.frontWall={continuous:true,curved:true,backZ:-1.8,westX,eastX};
  solidFootprint('高三楼柱廊下方实心台基',footprint(-1.8),0,SENIOR_ENTRY.landingY,gray);
  solidFootprint('高三楼随弧墙延伸灰色屋面',footprint(1.0),S.height,0.36,gray);
  function wallFace(name,y0,y1,offset,material){
    const positions=[],uvs=[],indices=[],points=SENIOR_FRONT_WALL.points;
    let distance=0;const lengths=[0];
    for(let i=1;i<points.length;i++){distance+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(distance);}
    points.forEach(([x,z],i)=>{
      positions.push(x,y0,z+offset,x,y1,z+offset);uvs.push(lengths[i]/distance,0,lengths[i]/distance,1);
      if(i<points.length-1){const j=i*2;indices.push(j,j+1,j+2,j+2,j+1,j+3);}
    });
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,material);mesh.name=name;group.add(mesh);
  }
  wallFace('高三楼连续弧形窗墙',colonnadeCeiling,S.height,-0.018,front);
  [[westX-.02,-1],[eastX+.02,1]].forEach(([sx,sign])=>{
    const facade=new THREE.Mesh(new THREE.PlaneGeometry(7.2,S.height-colonnadeCeiling),side);
    facade.position.set(sx,(S.height+colonnadeCeiling)/2,-5.4);facade.rotation.y=sign*Math.PI/2;
    facade.name='高三楼主体侧立面';group.add(facade);
  });
  const edge=SENIOR_FRONT_WALL.points,bandPoints=[];
  edge.forEach(([x,z])=>bandPoints.push(new THREE.Vector2(x,-z+0.1)));
  [...edge].reverse().forEach(([x,z])=>bandPoints.push(new THREE.Vector2(x,-z-0.12)));
  solidFootprint('高三楼弧墙连续红色檐带',new THREE.Shape(bandPoints),S.height+0.35,0.5,red);
  campusBox(group,'高三楼院侧红色屋顶檐口',midX,S.height+0.6,0.95,spanX+0.5,0.5,0.25,red);
  [westX-.15,eastX+.15].forEach(x=>campusBox(group,'高三楼屋顶端部檐口',x,S.height+0.6,-4.0,0.25,0.5,10.3,red));
  const entryPodiumY=SENIOR_ENTRY.landingY;
  // 东端三层过渡连廊段（+50.0..+54.1），同设与主楼入口最上一阶等高的 2.035m 实体台基
  campusBox(group,'高三东端过渡段台基',(eastX+54.1)/2,entryPodiumY/2,-3.8,54.1-eastX,entryPodiumY,8.0,gray);
  campusBox(group,'高三东端三层连接过渡段',(eastX+54.1)/2,(entryPodiumY+10.8)/2,-3.8,54.1-eastX,10.8-entryPodiumY,8.0,white);
  campusBox(group,'高三东端过渡段平屋顶',(eastX+54.1)/2,10.92,-3.8,54.3-eastX,0.24,8.2,gray);
  for(let f=1;f<=6;f++){
    const y=colonnadeCeiling+f*(S.height-colonnadeCeiling)/6;
    wallFace('高三楼随弧墙弯转水平线',y-0.13,y+0.03,-0.04,white);
  }

  const {stone:entryStone}=buildSeniorPhotoEntrance(group,white,gray);
  const E = SENIOR_ENTRY;
  function entryShape(rx, rz) {
    const shape = new THREE.Shape();
    shape.moveTo(E.centerX-rx,-E.backZ);
    shape.lineTo(E.centerX-rx,-E.centerZ);
    shape.absellipse(E.centerX,-E.centerZ,rx,rz,Math.PI,0,true,0);
    shape.lineTo(E.centerX+rx,-E.backZ); shape.closePath();
    return shape;
  }
  const stepsGroup = new THREE.Group(); stepsGroup.name = '高三楼十四级弧形入口台阶'; group.add(stepsGroup);
  for (let i=0;i<E.steps;i++) {
    const rx=E.outerRX-i*E.widthTaper, rz=E.outerRZ-i*E.tread;
    const top=E.baseY+(i+1)*E.rise;
    const geometry=new THREE.ExtrudeGeometry(entryShape(rx,rz),{depth:top-E.baseY,bevelEnabled:false,curveSegments:48});
    geometry.rotateX(-Math.PI/2);
    const step=new THREE.Mesh(geometry,entryStone); step.position.y=E.baseY;
    step.name='高三楼入口弧形踏步';
    step.userData.stair={index:i+1,topY:top,rx,rz,rise:E.rise,tread:E.tread}; stepsGroup.add(step);
    // Thin dark stone nosings make all fourteen curved risers legible at ground level.
    const edge=[];
    for(let j=0;j<=96;j++){const a=Math.PI-Math.PI*j/96;edge.push(new THREE.Vector2(E.centerX+rx*Math.cos(a),-E.centerZ+rz*Math.sin(a)));}
    for(let j=96;j>=0;j--){const a=Math.PI-Math.PI*j/96;edge.push(new THREE.Vector2(E.centerX+(rx-.035)*Math.cos(a),-E.centerZ+(rz-.035)*Math.sin(a)));}
    const edgeGeo=new THREE.ShapeGeometry(new THREE.Shape(edge));edgeGeo.rotateX(-Math.PI/2);
    const nosing=new THREE.Mesh(edgeGeo,new THREE.MeshLambertMaterial({color:0x596360}));nosing.name='弧形灰石踏步深色防滑前缘';nosing.position.y=top+.004;stepsGroup.add(nosing);

  }
  const landingGeo=new THREE.ExtrudeGeometry(entryShape(E.outerRX-E.steps*E.widthTaper,E.outerRZ-E.steps*E.tread),
    {depth:E.landingY-E.baseY,bevelEnabled:false,curveSegments:48});
  landingGeo.rotateX(-Math.PI/2);
  const landing=new THREE.Mesh(landingGeo,entryStone); landing.position.y=E.baseY;
  landing.name='高三楼入口弧形平台'; landing.userData.landingY=E.landingY; stepsGroup.add(landing);


  // 圆形天井与入口实际共用一处，在校门模块中生成。
  // 东端错层附楼与红色薄压顶（统一置于 2.035m 台基上，与入口最上一阶等高）。
  [[63, -1.4, 20, 15, 10.8], [67, 7.3, 14, 8, 14.4]].forEach(([x, z, w, d, h]) => {
    campusBox(group, '高三东端附楼台基', x, entryPodiumY / 2, z, w, entryPodiumY, d, gray);
    campusBox(group, '高三楼东端阶梯附楼', x, (entryPodiumY + h) / 2, z, w, h - entryPodiumY, d,
      new THREE.MeshLambertMaterial({ map: campusWindows(Math.max(2, Math.round((h - entryPodiumY) / 3.2)), Math.round(w / 3)) }));
    campusBox(group, '高三楼附楼灰色屋面', x, h + 0.18, z, w + 0.3, 0.36, d + 0.3, gray);
    [-1, 1].forEach(k => campusBox(group, '', x, h + 0.48, z + k * d / 2, w + 0.5, 0.36, 0.2, red));
  });

  // 照片右侧两列平行的高三楼端部各向外挑出三层红檐；在最外端用
  // 多层连接楼封合两列，连接楼屋顶与最高一层檐顶连成同一块平台。
  const terraceGroup=new THREE.Group();terraceGroup.name='高三楼双列外挑红檐与右端连楼平台';group.add(terraceGroup);
  const brickRed=new THREE.MeshLambertMaterial({color:0x923337});
  const flatRoof=campusRoofFinish('dark');
  const wingWindowMat=new THREE.MeshLambertMaterial({map:seniorClassroomFacade(1,5)});
  const endWindowMat=new THREE.MeshLambertMaterial({map:seniorClassroomFacade(1,4)});
  const connectorWindowMat=new THREE.MeshLambertMaterial({map:seniorClassroomFacade(4,4)});
  // 航拍里两翼的临街外墙均高出红檐一截，前排的端头呈白色实墙。
  const returnWindow=new THREE.MeshLambertMaterial({map:seniorClassroomFacade(2,2)});
  campusBox(terraceGroup,'红檐上方前楼西端白色收头',-45.02,(S.height+14.4)/2,-5.40,9.04,S.height-14.4,7.19,
    [white,white,flatRoof,white,returnWindow,returnWindow]);
  campusBox(terraceGroup,'西端白墙灰顶',-45.02,S.height+.034,-5.39,9.02,.066,7.24,flatRoof);
  campusBox(terraceGroup,'西端后排收头白墙',-49.59,18.28,29.53,.245,7.13,12.67,white);
  const rows=[
    {id:'front',label:'前排',z0:-9,z1:-1.8,attachX:westX,tierRuns:[22.3,19.7,17.3]},
    {id:'middle',label:'中排',z0:SENIOR_REAR_LAYOUT.middleZ-SENIOR_REAR_LAYOUT.middleDepth/2,
      z1:SENIOR_REAR_LAYOUT.middleZ+SENIOR_REAR_LAYOUT.middleDepth/2,attachX:-49.5,tierRuns:[13.3,10.7,8.3]}
  ];
  const tierLevels=[7.2,10.8,14.4];
  const podiumY=SENIOR_ENTRY.landingY;
  rows.forEach(row=>{
    const {attachX,tierRuns}=row;
    const wing=new THREE.Group();wing.name='高三楼'+row.label+'端三层红檐外挑楼';terraceGroup.add(wing);
    wing.userData.parallelWing={row:row.id,attachX,axis:'-X',z0:row.z0,z1:row.z1};
    const baseX0=attachX-tierRuns[0],baseX1=attachX+.25,baseX=(baseX0+baseX1)/2,baseW=baseX1-baseX0,baseZ=(row.z0+row.z1)/2;
    const oneFH=5.05-podiumY;
    campusBox(wing,'高三楼外挑楼台基',baseX,podiumY/2,baseZ,baseW,podiumY,row.z1-row.z0-.5,gray);
    campusBox(wing,'高三楼外挑楼首层',baseX,podiumY+oneFH/2,baseZ,baseW,oneFH,row.z1-row.z0-.5,white);
    const baseFacade=new THREE.Mesh(new THREE.PlaneGeometry(baseW-2,2.05),wingWindowMat);
    baseFacade.position.set(baseX,podiumY+oneFH*.52,row.z0+.23);baseFacade.rotation.y=Math.PI;baseFacade.name='高三楼外挑楼首层窗带';wing.add(baseFacade);
    tierRuns.forEach((run,i)=>{
      const y=tierLevels[i],prevY=i===0?5.05:tierLevels[i-1],th=y-prevY,x1=attachX+.25,x0=attachX-run,x=(x0+x1)/2,w=x1-x0,z=(row.z0+row.z1)/2,d=row.z1-row.z0;
      campusBox(wing,'高三楼外挑檐下白色楼体',x,(prevY+y)/2,z,w,th,d-.5,white);
      campusBox(wing,'高三楼外挑檐灰色平台面',x,y+.10,z,w+.55,.20,d+.55,flatRoof);
      [[x,row.z0-.28,w+.65,.34],[x,row.z1+.28,w+.65,.34],[x0-.28,z,.34,d+.45],[x1+.28,z,.34,d+.45]].forEach(([px,pz,pw,pd])=>{
        campusBox(wing,'高三楼外挑红色屋檐',px,y-.44,pz,pw,.86,pd,brickRed);
        campusBox(wing,'高三楼外挑屋檐白色压顶',px,y+.075,pz,pw+.08,.12,pd+.08,white);
        campusBox(wing,'高三楼外挑屋檐白色下口',px,y-.92,pz,pw,.10,pd,white);
      });
      const facade=new THREE.Mesh(new THREE.PlaneGeometry(Math.max(2.4,w-2),Math.min(2.1,th-.4)),wingWindowMat);
      facade.position.set(x,(prevY+y)/2-.1,row.z0+.23);facade.rotation.y=Math.PI;facade.name='高三楼外挑楼横向窗带';wing.add(facade);
      const endFacade=new THREE.Mesh(new THREE.PlaneGeometry(d-1.6,Math.min(2.1,th-.4)),endWindowMat);
      endFacade.position.set(x0-.02,(prevY+y)/2-.1,z);endFacade.rotation.y=-Math.PI/2;endFacade.name='高三楼外挑楼端部窗带';wing.add(endFacade);
    });
    const frontZ=(row.z0+row.z1)/2,span=row.z1-row.z0;
    const firstFloor=new THREE.Mesh(new THREE.PlaneGeometry(span-1.44,2.04),endWindowMat);
    firstFloor.position.set(baseX0-.029,3.51,frontZ);firstFloor.rotation.y=-Math.PI/2;
    firstFloor.name='临街退台底部窗带';wing.add(firstFloor);
    for(let k=0;k<tierRuns.length;k++){
      const xo=attachX-tierRuns[k]-.26,y=tierLevels[k]+.21;
      const outside=k+1<tierRuns.length?2.82:Math.min(7,attachX-xo);
      for(const dz of [-1,1]){
        campusBox(wing,'退台两端矮白墙',xo+outside*.5,y+.26,frontZ+dz*(span*.5+.13),outside,.54,.15,white);
      }
      campusBox(wing,'临街退台白色压边',xo,y+.09,frontZ,.14,.21,span+.36,white);
      if(k===2)continue;
      for(const h of [.46,.91])campusBox(wing,'退台临街扶手',xo,y+h,frontZ,.046,.045,span+.19,metal);
      for(let j=0;j<=Math.ceil(span/.40);j++)campusBox(wing,'退台栏杆细柱',xo,y+.45,row.z0+j*span/Math.ceil(span/.40),.028,.91,.028,metal);
    }
    batchStaticBoxes(wing);
  });
  const connectorWidth=4.5,connectorEast=-59.0,connectorWest=connectorEast-connectorWidth,connectorCenterX=(connectorEast+connectorWest)/2;
  const gapZ0=rows[0].z1,gapZ1=rows[1].z0,gapDepth=gapZ1-gapZ0,gapCenterZ=(gapZ0+gapZ1)/2;
  const connector=new THREE.Group();connector.name='高三楼平行两翼最右端连接楼';terraceGroup.add(connector);
  connector.userData.endConnector={connects:['front','middle'],x0:connectorWest,x1:connectorEast,z0:gapZ0,z1:gapZ1,floors:4,topPlatformY:tierLevels[2]};
  campusBox(connector,'两翼端部连接楼台基',connectorCenterX,podiumY/2,gapCenterZ,connectorWidth,podiumY,gapDepth,gray);
  campusBox(connector,'两翼端部连接楼实体楼体',connectorCenterX,(podiumY+tierLevels[2])/2,gapCenterZ,connectorWidth,tierLevels[2]-podiumY,gapDepth,white);
  const endFront=new THREE.Mesh(new THREE.PlaneGeometry(connectorWidth-.45,tierLevels[2]-podiumY-.3),connectorWindowMat);
  endFront.position.set(connectorCenterX,(podiumY+tierLevels[2])/2,gapZ0-.02);endFront.rotation.y=Math.PI;endFront.name='端部连接楼南向连续窗带';connector.add(endFront);
  const endRear=new THREE.Mesh(new THREE.PlaneGeometry(connectorWidth-.45,tierLevels[2]-podiumY-.3),connectorWindowMat);
  endRear.position.set(connectorCenterX,(podiumY+tierLevels[2])/2,gapZ1+.02);endRear.rotation.y=Math.PI;endRear.name='端部连接楼北向连续窗带';connector.add(endRear);
  // 两排红檐中间是较窄的白色窗间，两侧均有暗红水平檐。下方有带白色雨篷的深色玻璃开间。
  const neutralGlass=new THREE.MeshLambertMaterial({color:0x34434b});
  const inset=new THREE.MeshLambertMaterial({color:0x777f80});
  const central=10.52;
  for(const side of [-1,1]){
    const z0=side<0?gapZ0:central+5.09,z1=side<0?central-5.09:gapZ1;
    campusBox(connector,'连楼侧面暗色廊窗',connectorWest-.066,7.76,(z0+z1)/2,.18,12.16,z1-z0,neutralGlass);
    for(const y of [2.44,5.19,8.29,11.53,14.12]){
      campusBox(connector,'连楼暗红色廊沿',connectorWest-.21,y-.45,(z0+z1)/2,.27,.73,z1-z0,brickRed);
      campusBox(connector,'连楼水平压顶',connectorWest-.24,y,(z0+z1)/2,.38,.17,z1-z0,white);
    }
  }
  campusBox(connector,'白色窗间中部双列窗',connectorWest-.09,10.76,central,.22,6.13,9.72,returnWindow);
  const curtainCenter=central-.02;
  campusBox(connector,'街侧雨棚下玻璃隔扇',connectorWest-.13,4.16,curtainCenter,.31,5.07,9.36,neutralGlass);
  for(let i=0;i<7;i++)campusBox(connector,'街侧窗厅细竖框',connectorWest-.33,4.12,curtainCenter-4.62+i*1.54,.094,5.28,.087,metal);
  for(const h of [1.54,3.51,5.76,6.72])campusBox(connector,'街侧窗厅横框',connectorWest-.32,h,curtainCenter,.19,.14,9.36,metal);
  campusBox(connector,'临街中部白色挑檐',connectorWest-1.57,6.87,curtainCenter,3.22,.21,10.53,white);
  for(const dz of [-4.78,4.78]){
    campusBox(connector,'临街挑檐下细立柱',connectorWest-2.89,3.82,curtainCenter+dz,.13,5.98,.16,inset);
    campusBeam(connector,'临街挑檐撑杆',[connectorWest-2.84,6.8,central+dz],[connectorWest,8.01,central+dz],.063,metal);
  }
  // 连接楼屋面向两侧压入最高红檐，严格保持在临街整层连廊（-58.7..-50.8）西侧以外
  const platEast=-58.85,platformX=(connectorWest+platEast)/2,platformWidth=platEast-connectorWest;
  campusBox(connector,'最高红檐与端部连楼一体化平台面',platformX,tierLevels[2]+.10,gapCenterZ,platformWidth,.20,gapDepth+.6,flatRoof);
  const frontTopX0=rows[0].attachX-rows[0].tierRuns[2],southBridgeW=frontTopX0-connectorWest+.6;
  campusBox(connector,'前排最高红檐连廊顶板',(connectorWest+frontTopX0)/2,tierLevels[2]+.10,gapZ0+.45,southBridgeW,.20,1.2,flatRoof);
  campusBox(connector,'临街连楼平屋面盖板',connectorWest+1.98,tierLevels[2]+.231,central,4.28,.113,10.29,campusRoofFinish('pale'));
  campusBox(connector,'平台外端白色压顶',(connectorWest+.15),tierLevels[2]+.075,gapCenterZ,.38,.12,gapDepth+.85,white);
  // 地势落至下穿道路，按临街立面补出低层窗带及端部白色雨篷。
  const low=CAMPUS_PLAN.street.y,flankWidth=7.4;
  // 右树池与低层台基原先相互穿插，石牌后的外墙沿校门原转角退出树池。
  // 只处理地下背衬，保留两翼全部楼板与上方退台。
  for(const [a,b,x] of [[-9,-5.58,-55.93],[-5.58,-1.8,-62.8],[-1.8,21,-63.5],[21,35.8,-62.8],[35.8,70.9,-62.25]]){
    const cx=x+flankWidth*.5,z=(a+b)/2;
    campusBox(connector,'高三临街下层立面',cx,low/2,z,flankWidth,-low,b-a,white);
    campusBox(connector,'高三临街腰线',x-.07,-.28,z,.26,.28,b-a,gray);
    campusBox(connector,'高三临街勒脚',x-.05,low+.57,z,.15,1.1,b-a,flatRoof);
    if(a===-9)continue;
    const n=Math.max(1,Math.floor((b-a)/4.2));
    for(let j=0;j<n;j++){
      const zz=a+(b-a)*(j+.5)/n;
      if(zz>5.6&&zz<14.8)continue;
      campusBox(connector,'临街下层深色方窗',x-.052,low+2.91,zz,.11,1.84,2.66,flatRoof);
      campusBox(connector,'深色方窗浅色窗框',x-.125,low+2.91,zz,.054,1.85,.08,white);
    }
  }
  const glazing=new THREE.MeshLambertMaterial({color:0x456678});
  campusBox(connector,'临街入口通高玻璃',-63.62,low+2.64,9.6,.15,4.93,8.9,glazing);
  for(let k=0;k<7;k++)campusBox(connector,'临街玻璃竖梃',-63.73,low+2.64,5.19+k*1.47,.12,4.98,.074,metal);
  campusBox(connector,'临街入口雨篷白檐',-64.64,.31,9.6,2.54,.35,10.40,white);
  for(const z of [4.72,14.48])campusBox(connector,'雨篷窄柱',-65.76,(low+.12)/2,z,.24,-low+.12,.25,metal);
  batchStaticBoxes(connector);
  terraceGroup.userData.photoLayout={rows:rows.map(({id,z0,z1,attachX,tierRuns})=>({id,z0,z1,attachX,tierRuns})),tierRuns:rows[0].tierRuns,tierLevels,
    connector:{x0:connectorWest,x1:connectorEast,z0:gapZ0,z1:gapZ1},continuousTopPlatform:true};

  [[-34, -4.2], [30, -4.2]].forEach(([x, z]) => campusBox(group, '高三楼屋面设备', x, S.height + 1, z, 6, 1.8, 3.2, white));
  batchStaticBoxes(group);
}

/* 风雨操场南端夹层至高三楼西侧厅的有顶架空连廊。 */
const CAMPUS_LINK = {
  start: new THREE.Vector3(WF.x1 - 3, WF.mezzanineY, WF.z1),
  end: new THREE.Vector3(-51,WF.mezzanineY,78),
  level: WF.mezzanineY, roofLevel: WF.h + 0.02, width: 3.6
};
{
  const C = CAMPUS_LINK, group = new THREE.Group(); group.name = '风雨操场夹层至高三楼连廊'; scene.add(group);
  group.userData.link = { start: C.start.toArray(), end: C.end.toArray(), level: C.level };
  const white = new THREE.MeshLambertMaterial({ color: 0xe7e4d9 });
  const gray = new THREE.MeshLambertMaterial({ color: 0x909b94 });
  const metal = new THREE.MeshLambertMaterial({ color: 0xbfcac4 });
  const delta = C.end.clone().sub(C.start), length = delta.length(), yaw = Math.atan2(delta.x, delta.z);
  const mid = C.start.clone().add(C.end).multiplyScalar(0.5), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const deck = campusBox(group, '夹层连廊结构板', mid.x, C.level - 0.12, mid.z, C.width, 0.24, length, white);
  deck.rotation.y = yaw;
  const roof = campusBox(group, '夹层连廊平屋盖', mid.x, C.roofLevel - 0.12, mid.z, C.width + 0.6, 0.24, length + 0.2, gray);
  roof.rotation.y = yaw;
  [-1, 1].forEach(side => {
    const a = C.start.clone().addScaledVector(right, side * C.width / 2);
    const b = C.end.clone().addScaledVector(right, side * C.width / 2);
    // 9.mp4 52.33 秒外梯斜段旁的水平接入处。靠临场一侧横杆在共用平台断开。
    for(const [from,to] of side<0?[[a.z,b.z]]:[[a.z,58.82],[61.14,b.z]])
      for(const h of [.58,1.06])campusBeam(group,'连廊水平扶手',[a.x,C.level+h,from],[b.x,C.level+h,to],.055,metal);
    const posts=Math.ceil(length/1.45);
    for (let i = 0; i <= posts; i++) {
      const p = a.clone().lerp(b, i / posts);
      if(side>0&&p.z>58.81&&p.z<61.15)continue;
      campusBox(group, '', p.x, C.level + 0.52, p.z, 0.055, 1.04, 0.055, metal);
      if (i % 4 === 0 || i===posts) {
        campusBox(group, '架空连廊落地柱', p.x, (C.level - 0.24) / 2, p.z, 0.28, C.level - 0.24, 0.28, white);
        campusBox(group, '连廊上部白柱', p.x, (C.level + C.roofLevel) / 2, p.z, 0.20, C.roofLevel - C.level - 0.1, 0.20, white);
      }
    }
  });
  campusBox(group, '风雨操场南端蓝色雨棚', WF.x1 - 2.3, 6.95, WF.z1 - 4.5, 5.4, 0.18, 11,
    new THREE.MeshLambertMaterial({ color: 0x5795b4 }));
  batchStaticBoxes(group);
}
