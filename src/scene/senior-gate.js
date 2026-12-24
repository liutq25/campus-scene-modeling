/* 下穿道路、圆形采光井和双侧台阶。视频 1 18.8–25.1 s、2 22–30 s。
 * 两段高差由台阶数及前庭齐平关系估计，绝对路面标高未测。
 */
{
  const g=CAMPUS_PLAN.gate,s=CAMPUS_PLAN.street,centerZ=(g.north+g.south)/2;
  const group=new THREE.Group();group.name='高中部下沉入口与圆形天井';scene.add(group);
  group.userData.plan={...g,roadLevel:s.y,centerZ,source:'vedio/1.mp4#t=19,25'};
  const mat=color=>new THREE.MeshLambertMaterial({color});
  const slab=mat(0xb8b4a8),white=mat(0xe3e2d8),gray=mat(0x868987),black=mat(0x343e43);
  const metal=mat(0xa7b0b0),brick=mat(0x87332c),marble=mat(0x626565),green=mat(0x536f3b);
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const beam=(name,a,b,r,m)=>campusBeam(group,name,a,b,r,m);
  const range=(name,x0,x1,z0,z1,low,top,m)=>box(name,(x0+x1)/2,(low+top)/2,(z0+z1)/2,x1-x0,top-low,z1-z0,m);
  const road=new THREE.Group();road.name='风雨操场下方道路';scene.add(road);
  const roadLen=s.south-s.north,midZ=(s.north+s.south)/2;
  const rb=(name,x,y,z,w,h,d,m)=>campusBox(road,name,x,y,z,w,h,d,m);
  const pavement=mat(0x545b61),line=mat(0xe2e0d8),light=new THREE.MeshBasicMaterial({color:0xfff4ce});
  rb('下穿通长路面',-76,s.y-.10,midZ,42,.2,roadLen,pavement);
  const side=CAMPUS_PLAN.sideRoad,nearZ=side.center-side.half,farZ=side.center+side.half;
  for(const [x,width,z0,z1] of [[-93.5,7,s.north,nearZ],[-93.5,7,farZ,s.south],[-60,10,s.north,s.south]]){
    rb('街边人行道',x,s.y-.025,(z0+z1)/2,width,.30,z1-z0,slab);
    rb('人行道路缘石',x+(x< -76?1:-1)*(width/2-.09),s.y+.08,(z0+z1)/2,.18,.18,z1-z0,white);
  }
  // 1.mp4 00:18，中央绿带在西侧横路口断开。横路在模型边缘接回周边标高，坡度为过渡估计。
  const rampPoint=(x,zOffset,yOffset=0)=>[x,s.y*(x-side.end)/(s.west-side.end)+yOffset,side.center+side.grade*(x-s.west)+zOffset];
  function verge(name,start,end,offset0,offset1,dy,m){
    const xyz=[rampPoint(start,offset0,dy),rampPoint(start,offset1,dy),rampPoint(end,offset0,dy),rampPoint(end,offset1,dy)];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(xyz.flat(),3));
    g.setIndex([0,1,2,2,1,3]);g.computeVertexNormals();
    const surface=new THREE.Mesh(g,m);surface.name=name;road.add(surface);
  }
  verge('街口衔接斜面',side.end,s.west,-side.half,side.half,0,pavement);
  for(let x=side.end+1;x<s.west-3.5;x+=7)verge('西侧横路中线',x,x+3.2,-.071,.071,.017,line);
  for(let x=-101.6;x<-97.4;x+=1.1)verge('横路口斑马线',x,x+.55,-7.5,7.5,.021,line);
  for(const sign of [-1,1]){
    const gap=side.half*sign;
    verge('横路行人带',side.end,s.west,gap-(sign>0?2:0),gap+(sign<0?2:0),.103,slab);
    const pts=[rampPoint(side.end,gap,0),rampPoint(s.west,gap),[s.west,.1,side.center+gap]];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x908f87,side:THREE.DoubleSide}));
    mesh.name='街口斜面侧壁';road.add(mesh);
    const a=rampPoint(side.end,gap),b=rampPoint(s.west,gap);
    campusBeam(road,'横路上沿浅色栏板',[a[0],.38,a[2]],[b[0],.38,b[2]],.77,white);
    campusBeam(road,'横路浅色路缘线',rampPoint(side.end,sign*7.32,.047),rampPoint(s.west,sign*7.32,.047),.10,line);
  }
  for(const x of [-86.2,-82.5,-73.65,-69.55])for(let z=s.north+5;z<s.south;z+=9){
    if(z>nearZ-3&&z<farZ+3)continue;
    rb('下穿车道标线',x,s.y+.013,z,.14,.024,3.6,line);
  }
  for(const x of [-89.6,-78.95,-77.05,-65.38])for(const [a,b] of [[s.north,nearZ-1],[farZ+1,s.south]])
    rb('下穿车道边线',x,s.y+.014,(a+b)/2,.10,.025,b-a,line);
  for(const [a,b] of [[s.north,-164],[-155,nearZ-2.5],[farZ+2.5,s.south]]){
    rb('下穿道路中央分隔带',-78,s.y+.13,(a+b)/2,1.36,.26,b-a,slab);
    for(let z=a+2;z<b-2;z+=3.6)rb('道路中央矮绿篱',-78,s.y+.58,z,1.13,.64,3.45,green);
  }
  for(const z of [-161,nearZ-2.7,farZ+2.7]){
    for(let x=-89.7;x<-65.3;x+=1.05)rb('下穿道路斑马线',x,s.y+.02,z,.49,.02,3.95,line);
  }
  for(const sign of [-1,1])for(const x of (sign>0?[-87.9,-84.3,-80.6]:[-75.6,-71.5,-67.4])){
    const z=sign>0?105:141;
    rb('路面直行指引',x,s.y+.02,z,.18,.02,3.2,line);
    for(const d of [-1,1])rb('路面箭头',x+d*.25,s.y+.02,z+sign*1.25,.16,.02,1.13,line).rotation.y=-sign*d*.56;
  }
  // 南端低廊从顶板穿过，不能让挡土墙和车道顶板横切步行空间。
  const pathCut=CAMPUS_PLAN.schoolPath,pathHeight=schoolWalkProfile(pathCut).level;
  for(const [x,z0,z1] of [[-97,s.north,nearZ],[-97,farZ,s.south],[-55,s.north,g.north],[-55,g.south,s.south]]){
    const cut=z0<pathCut.north&&z1>pathCut.south;
    for(const [a,b] of cut?[[z0,pathCut.north],[pathCut.south,z1]]:[[z0,z1]])
      rb('下沉道路侧挡墙',x,s.y/2,(a+b)/2,.40,-s.y,b-a,gray);
    if(cut){
      const end=pathHeight(x);
      rb('低廊梁下挡墙',x,(end-.24+s.y)/2,pathCut.z,.40,end-.24-s.y,pathCut.south-pathCut.north,gray);
    }
    // 风雨操场范围内压顶收在结构板下，避免一条白石沿穿过首层内跑道。
    for(const [a,b] of [[z0,Math.min(z1,-113)],[Math.max(z0,51),z1]])
      if(b>a)rb('挡墙浅色压顶',x,.015,(a+b)/2,.56,.20,b-a,white);
  }
  for(const z of [s.north,s.south])rb('街区远端路基',-76,s.y/2,z,42,-s.y,.48,gray);
  for(const x of [-55,-97]){
    for(const [za,zb] of (x===-55?[[s.north,-113],[52,92],[118,s.south]]:[[s.north,-113],[51,nearZ],[farZ,s.south]])){
      rb('临街栏板',x,.47,(za+zb)/2,.24,.9,zb-za,white);
      rb('临街扶手',x,1.03,(za+zb)/2,.10,.09,zb-za,metal);
    }
  }
  for(const [a,b] of [[-113,pathCut.north],[pathCut.south,51]])
    rb('风雨操场架空路顶板',-76,-.29,(a+b)/2,42,.48,b-a,white);
  for(let z=-110;z<51;z+=10){
    rb('下穿横梁',-76,-.7,z,42,.43,.67,slab);
    for(const x of [-90.3,-78,-64.75]){
      rb('下穿连续白色支柱',x,(s.y-.75)/2,z,.78,-s.y-.75,.94,white);
      rb('路柱底脚',x,s.y+.67,z,.92,1.33,1.06,gray);
    }
    for(const x of [-84,-71])rb('路顶灯',x,-.62,z+1,1.28,.10,.3,light);
  }
  for(let z=64;z<226;z+=15){
    if(z<116&&z>91)continue;
    for(const h of [.4,1.9])rb('临街底层白腰线',-55.31,s.y+h,z,.26,.14,14.96,white);
    for(let j=0;j<4;j++){
      rb('下层临街窗',-55.24,s.y+2.97,z+j*3.65-5.5,.12,1.48,2.86,black);
      rb('下层临街窗格',-55.32,s.y+2.97,z+j*3.65-5.5,.06,1.49,.08,white);
    }
  }
  // 视频中分隔带两侧停放的浅色小车。
  for(const [i,[x,z]] of [[-62.58,58],[-91.35,88],[-62.92,75.8],[-62.65,87.4],[-63.33,135.7],[-91.45,145],[-63.42,161.63],[-63.42,181.5],[-63.5,192.4],[-91.63,188],[-63.4,-127],[-91.85,-175]].entries()){
    const car=i%4===0?black:i%3?white:metal;
    rb('街边车辆下部',x,s.y+.62,z,1.85,.68,4.36,car);
    rb('街边车窗',x,s.y+1.08,z,1.72,.54,2.52,black);
    rb('车顶',x,s.y+1.38,z,1.74,.1,2.41,car);
    for(const sign of [-1,1]){
      rb('车身窗边',x+sign*.86,s.y+1.12,z,.054,.44,.074,car);
      for(const dz of [-2.18,2.18])rb('临街车辆灯罩',x+sign*.63,s.y+.68,z+dz,.46,.17,.045,dz<0?brick:white);
    }
    for(const side of [-1,1])for(const k of [-1,1]){
      const tire=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.21,12),black);
      tire.rotation.z=Math.PI/2;tire.position.set(x+side*.89,s.y+.4,z+k*1.28);road.add(tire);
    }
  }
  batchStaticBoxes(road);

  // 视频 1 00:19。宽阶两侧的挡墙、树池与左边几扇玻璃公告框。
  // 遮挡和压缩使字迹无法核清，保留版面色块。
  const stoneTrim=mat(0xa29d91),soil=mat(0x4c5432);
  const leafMat=mat(0x547837),crownGeo=new THREE.IcosahedronGeometry(1,1);
  for(const sign of [-1,1]){
    const z=105+sign*14.79;
    box('高中入口树池低挡墙',-60.54,s.y+.875,z,.28,1.52,10.20,stoneTrim);
    box('高中入口树池压边',-60.58,s.y+1.66,z,.39,.10,10.31,white);
    box('街边大树抬高花圃',-58.02,s.y+.79,z,4.94,1.42,10.06,soil);
    box('街边树池侧石',-58.02,s.y+.85,105+sign*19.8,5.24,1.49,.18,stoneTrim);
    for(let j=0;j<9;j++){
      if(sign>0)continue; // 石牌前实拍分株，原大灌木与铭文重叠
      const shrub=new THREE.Mesh(crownGeo,leafMat);
      shrub.name='临街入口花圃灌木';shrub.position.set(-59.1+.6*Math.sin(j*6.85),s.y+1.97,105+sign*(10.82+j*1.01));
      shrub.rotation.y=j*2.45;shrub.scale.set(1.64,.99+.16*Math.cos(j*4.9),1.14);group.add(shrub);
    }
  }
  // 两株大树的枝冠在檐前下垂，门洞中间和花圃间道留空。
  const clusters=[];
  for(const sign of [-1,1]){
    for(let i=0;i<28;i++){
      const a=2.4*i,t=i/27,h=sign<0?7.4:8.2;
      const r=(3.75+1.26*Math.sin(a*2.3))*(1-.58*t);
      const dx=r*Math.cos(a),dz=5.42*Math.sin(a)*(1-.42*t);
      clusters.push([-58.65+dx, (sign<0?-1.58:-1.21)+t*h+.51*Math.sin(i*4.1),
        105+sign*(10.88+dz),1.46+.37*Math.sin(i*4),1.38+.64*Math.cos(i*3.8),2.13+.57*Math.cos(i*5.4),sign]);
    }
  }
  const leaves=new THREE.InstancedMesh(crownGeo,new THREE.MeshLambertMaterial({color:0xffffff}),clusters.length);
  const lobe=new THREE.Object3D();
  leaves.name='高中入口临街树冠垂枝';
  for(const [i,[x,y,z,w,h,d,side]] of clusters.entries()){
    lobe.position.set(x,side>0&&z>114?Math.max(y,-.36+h):y,z);lobe.rotation.set(.31*Math.sin(i),i*.28,.34*Math.cos(i*.43));
    lobe.scale.set(w,h,d);lobe.updateMatrix();
    leaves.setMatrixAt(i,lobe.matrix);
    const c=new THREE.Color(side<0?0x406d31:0x355836).multiplyScalar(1+.16*Math.sin(i*5.43)+.22*(y/8));
    leaves.setColorAt(i,c);
  }
  group.add(leaves);
  for(let i=0;i<3;i++){
    const z=93.51-i*3.1;
    const panel=makeTex(384,258,(c,w,h)=>{
      c.fillStyle=i?'#b8d2da':'#d6c9a2';c.fillRect(0,0,w,h);
      c.fillStyle='#9b5652';c.fillRect(100,20,184,9);c.fillRect(14,39,356,3);
      for(let col=0;col<3;col++){
        c.fillStyle=i?'#dbe2e4':'#daceac';c.fillRect(12+col*121,50,114,197);
        c.fillStyle='#52666e';for(let j=0;j<23;j++)c.fillRect(22+col*121,56+j*8,57+(23*j+col)%41,2);
      }
      c.fillStyle='rgba(255,255,255,.27)';c.beginPath();c.moveTo(0,0);c.lineTo(290,0);c.lineTo(8,h);c.fill();
    });
    box('临街公告栏外框',-60.62,s.y+2.04,z,.23,1.87,2.94,metal);
    box('临街公告栏玻璃版面',-60.753,s.y+2.04,z,.041,1.74,2.82,new THREE.MeshLambertMaterial({map:panel}));
    for(const side of [-1,1])box('临街公告栏细柱',-60.65,s.y+.63,z+side*1.26,.1,1.26,.11,gray);
  }
  // 从街面上十级宽阶，走到天井下层，面对山石分左右两条楼梯上前庭。
  const top=.078, landing=g.landing, base=s.y+.125;
  const stepX0=-60,stepX1=-55.1,innerStart=-48,innerEnd=-35.7;
  const stairStone=new THREE.MeshLambertMaterial({map:makeTex(1024,128,(c,w,h)=>{
    c.fillStyle='#696968';c.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      c.fillStyle=i%3?'#676663':'#707070';
      c.fillRect(i*128+1,0,127,h);c.fillStyle='#494c49';c.fillRect(i*128,0,1,h);
    }
    const edge=c.createLinearGradient(0,0,w,0);
    edge.addColorStop(0,'rgba(52,48,41,.48)');edge.addColorStop(.08,'rgba(48,46,41,.02)');
    edge.addColorStop(.47,'rgba(218,217,209,.09)');edge.addColorStop(.9,'rgba(58,54,48,0)');edge.addColorStop(1,'rgba(37,34,31,.45)');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
    speckle(c,w,h,13000,.24,true);speckle(c,w,h,8000,.22,false);
  })});
  const nosing=mat(0x989993);
  function stair(name,x0,x1,z,width,y0,y1,n){
    const run=(x1-x0)/n;
    for(let i=0;i<n;i++){
      const h=y0+(y1-y0)*(i+1)/n;
      const step=range(name,x0+i*run,x0+(i+1)*run,z-width/2,z+width/2,y0-.1,h,stairStone);
      // 两种入口梯都是实踏面，下降时让后脚延迟到踏沿再落下。
      step.userData.flightTread=true;
      step.rotation.y=Math.PI/2;step.scale.set(width/run,1,run/width);
      box('石阶浅灰前沿',x0+i*run+.035,h-.014,z,.072,.029,width,nosing).userData.flightTread=true;
    }
    for(const sign of [-1,1]){
      const z0=z+sign*(width/2+.09);
      for(let i=0;i<n;i++){
        const h=y0+(y1-y0)*(i+.5)/n;
        box('入口台阶斜边侧墙',x0+(i+.5)*run,(h+y0+.73)/2,z0,run+.004,h-y0+.93,.19,slab);
      }
      beam('入口斜墙压顶',[x0,y0+.84,z0],[x1,y1+.84,z0],.21,white);
    }
  }
  stair('高中入口临街宽阶',stepX0,stepX1,centerZ,18.9,base,landing,10);
  range('天井下层门坪',stepX1,-47.95,93,117,s.y-.15,landing,slab);
  range('假山下沉石池',-48,-35.7,98,112,s.y-.2,landing-.53,marble);
  range('天井东侧上层平台',-35.7,-30.9,93,117,s.y-.20,top,gray);
  for(const z of [95.54,114.46]){
    stair('天井双侧登高石阶',innerStart,innerEnd,z,4.60,landing,top,27);
    range('台阶下方基础',innerStart,innerEnd,z-2.5,z+2.5,s.y-.2,landing-.08,slab);
    box('上层侧阶浅色铺地',-33.26,top+.005,z,4.83,.01,4.95,slab);
  }
  for(const z of [93,117])range('天井侧墙',-55,-31,z-.075,z+.075,s.y-.15,.045,marble);
  const stoneWall=new THREE.MeshLambertMaterial({map:makeTex(1024,384,(c,w,h)=>{
    c.fillStyle='#757974';c.fillRect(0,0,w,h);
    for(let j=0;j<7;j++)for(let i=0;i<13;i++){
      const x=(i-.5*(j%2))*86,y=j*55;
      c.fillStyle=['#949a98','#9da29f','#969a98','#a1a5a2'][(j*6+i*3+(j*i)%7)%4];
      c.fillRect(x+1,y+1,85,54);c.fillStyle='rgba(246,244,235,.24)';c.fillRect(x,y+1,85,1);
    }
    speckle(c,w,h,13500,.12,true);speckle(c,w,h,13500,.10,false);
  })});
  box('假山后墙',-35.78,(top+landing-.5)/2,105,.26,top-landing+.5,14.15,stoneWall);
  // 池南北两道石梁由后沿斜切到台阶边，保留梯下遮阴。
  for(const sign of [-1,1]){
    const z=105+sign*6.83;
    const angle=Math.atan2(-3.01*sign,3.85),run=Math.hypot(3.01,3.85);
    box('假山上沿斜折边',-37.675,-.54,105+sign*5.325,run+.1,1.12,.31,stoneWall).rotation.y=-angle;
    box('假山上沿石压顶',-37.675,.074,105+sign*5.325,run+.19,.14,.40,slab).rotation.y=-angle;
    for(let i=0;i<8;i++){
      const u=i/7;box('天井梯下深红踢脚线',-47.45+1.6*i,landing+.24+u*3.39,105+sign*11.62,1.66,.15,.07,brick).rotation.z=.296;
    }
  }
  for(const y of [.40,.92])box('天井池沿扶手',-48,landing+y,105,.10,.052,13.7,metal);
  for(let j=-6.72;j<6.86;j+=.56)box('天井池沿护栏',-48,landing+.46,105+j,.056,.92,.056,metal);
  box('假山上层后墙浅色压顶',-35.77,.074,105,.42,.14,7.87,slab);
  // 航拍中上层只见齐平压边。把步行边界附着在实体石梁上，避免行走时踩进池中。
  group.userData.walkEdge=[[-39.69,98.12],[-35.69,101.28],[-35.69,108.72],[-39.69,111.88]];
  // 上方为照片中的齐平石边，转角三角形平台与石梁贴合。
  for(const sign of [-1,1]){
    const z=105+sign*6.88;
    const rimShape=new THREE.Shape([[-39.69,z],[-35.65,z],[-35.65,105+sign*3.72]].map(([x,z])=>new THREE.Vector2(x,-z)));
    const rimGeo=new THREE.ExtrudeGeometry(rimShape,{depth:1.12,bevelEnabled:false});
    rimGeo.rotateX(-Math.PI/2);const m=new THREE.Mesh(rimGeo,gray);
    m.name='假山两侧折角石台';m.position.y=top-1.12;group.add(m);
  }
  // 圆天井是贯穿顶板的真实开孔。梁格在孔沿断开。
  const roofShape=new THREE.Shape();
  roofShape.moveTo(-55,-93);roofShape.lineTo(-30,-93);roofShape.lineTo(-30,-117);roofShape.lineTo(-55,-117);roofShape.closePath();
  const radius=5.31,cx=-41.2;
  const aperture=new THREE.Path();aperture.absarc(cx,-105,radius,0,Math.PI*2,true);
  roofShape.holes.push(aperture);
  const geo=new THREE.ExtrudeGeometry(roofShape,{depth:.36,bevelEnabled:false,curveSegments:64});
  geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+55)/25,(p.getZ(i)-93)/24);
  const concrete=makeTex(640,640,(c,w,h)=>{
    c.fillStyle='#77746f';c.fillRect(0,0,w,h);
    let state=23115;
    function rnd(){state=(Math.imul(48271,state)+1)>>>0;return state/4294967296;}
    for(let i=0;i<1600;i++){
      c.fillStyle=i%2?'rgba(49,44,39,.09)':'rgba(225,226,217,.12)';
      c.beginPath();c.ellipse(w*rnd(),h*rnd(),2+rnd()*22,2+rnd()*16,rnd()*3,0,2*Math.PI);c.fill();
    }
    speckle(c,w,h,15000,.21,true);speckle(c,w,h,13000,.19,false);
    c.fillStyle='#676561';for(let u=0;u<w;u+=110)c.fillRect(u,0,2,h);
  });
  // 顶面保留风化，天井下沿和天花板为白色抹灰。
  const topMaterial=new THREE.MeshLambertMaterial({map:concrete});
  const caps=geo.groups[0];
  const half=caps.count/2,sides=geo.groups[1];
  geo.clearGroups();geo.addGroup(0,half,1);geo.addGroup(half,half,0);geo.addGroup(sides.start,sides.count,1);
  const roof=new THREE.Mesh(geo,[topMaterial,white]);
  roof.position.y=g.roof-.36;roof.name='高中部入口圆形采光井屋面';group.add(roof);
  const lipTexture=makeTex(1536,128,(c,w,h)=>{
    c.fillStyle='#d8d7d2';c.fillRect(0,0,w,h);let state=31721;
    const rnd=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
    for(let i=0;i<800;i++){
      const x=w*rnd(),d=.92*h*rnd()**2,gradient=c.createLinearGradient(0,0,0,d+1);
      gradient.addColorStop(0,'rgba(60,56,53,.25)');gradient.addColorStop(1,'rgba(105,107,98,0)');
      c.fillStyle=gradient;c.fillRect(x,0,rnd()*9,d);
    }
    speckle(c,w,h,14000,.24,false);
  });
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,1.14,84,1,true),new THREE.MeshLambertMaterial({map:lipTexture,side:THREE.DoubleSide}));
  rim.position.set(cx,g.roof-.09,105);rim.name='圆形采光井内壁';group.add(rim);
  for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    const x=cx+Math.cos(angle)*(radius-.053),z=105+Math.sin(angle)*(radius-.053);
    box('采光井环壁灯座',x,5.56,z,.119,.24,.44,black).rotation.y=-angle;
    box('采光井环壁灯面',x-Math.cos(angle)*.062,5.56,z-Math.sin(angle)*.062,.026,.148,.36,light).rotation.y=-angle;
  }
  const ring=new THREE.Mesh(new THREE.RingGeometry(radius-.012,radius+.28,84),white);
  ring.rotation.x=-Math.PI/2;ring.position.set(cx,g.roof+.48,105);ring.name='天井白色环形顶沿';group.add(ring);
  for(const x of [-54.86,-30.14])box('天井屋顶挡边',x,g.roof+.28,105,.26,.57,24,white);
  for(const z of [93.12,116.88])box('天井屋顶侧挡边',-42.5,g.roof+.28,z,25,.57,.26,white);
  const aged=makeTex(960,128,(c,w,h)=>{
    c.fillStyle='#d2d1c6';c.fillRect(0,0,w,h);
    let seed=272;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    for(let i=0;i<4200;i++){
      c.fillStyle='rgba(70,68,63,'+(.014+rand()*.09)+')';
      c.fillRect(rand()*w,rand()*h,rand()*3,rand()*20);
    }
    for(let i=0;i<23;i++)c.fillRect(i*43,0,1,h);
    for(let i=0;i<420;i++){
      const x=rand()*w,dy=14+rand()*99;
      const shade=c.createLinearGradient(0,0,0,dy);
      shade.addColorStop(0,'rgba(74,66,56,.28)');shade.addColorStop(1,'rgba(88,90,82,0)');
      c.fillStyle=shade;c.fillRect(x,0,rand()*7,dy);
    }
    speckle(c,w,h,18000,.153,false);
  });
  box('入口临街厚檐',-54.86,g.roof-.04,105,.32,1.24,24.03,new THREE.MeshLambertMaterial({map:aged}));
  for(const x of [-53.25,-47.6,-35.1,-30.7]){
    box('天井檐下主梁',x,g.roof-.61,105,.42,.54,23.86,white);
    for(const z of [93.2,98.05,111.95,116.8]){
      const bottom=x< -40?landing:top;
      if(x!==-30.7||z===93.2||z===116.8)box('天井白瓷砖方柱',x,(g.roof-.35+bottom)/2,z,.54,g.roof-.35-bottom,x===-35.1?.78:.54,white);
    }
  }
  for(const z of [93.18,98.16,111.84,116.82])
    box('天井檐下次梁',-42.5,g.roof-.575,z,24.98,.46,.39,white);
  for(const z of [99.85,105,110.15]){
    const d=Math.sqrt(radius**2-(z-centerZ)**2)+.16;
    for(const [a,b] of [[-55,cx-d],[cx+d,-30]])box('天井孔边肋梁',(a+b)/2,g.roof-.50,z,b-a,.31,.26,white);
  }
  const plaque=(x,z,caption)=>{
    const tex=makeTex(256,896,(c,w,h)=>{
      c.fillStyle='#871728';c.fillRect(0,0,w,h);c.fillStyle='#f1d88c';c.textAlign='center';c.textBaseline='middle';
      c.font='bold 85px KaiTi,Microsoft YaHei,serif';c.strokeStyle='#d79d5a';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18);
      for(let i=0;i<caption.length;i++)c.fillText(caption[i],w/2,h*(i+.57)/caption.length);
    });
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(.69,2.09),filmSurface(z<105?'gateLeft':'gateRight',tex));
    banner.rotation.y=-Math.PI/2;banner.position.set(x-.28,2.92,z);banner.name='天井柱上红底金字联';group.add(banner);
  };
  plaque(-35.1,98.05,'成人成才');plaque(-35.1,111.95,'回报社会');
  // 街侧的伸缩栅处于收拢状态，保留上下阶的实际净宽。
  for(const sign of [-1,1]){
    const z0=centerZ+sign*9.25;
    for(let i=0;i<12;i++){
      const a=z0-sign*.18*i,b=a-sign*.18;
      beam('门旁折叠格栅',[-54.74,landing+.2,a],[-54.74,landing+1.44,b],.038,metal);
      beam('门旁折叠格栅',[-54.74,landing+1.44,a],[-54.74,landing+.2,b],.038,metal);
    }
    box('入口侧方门柱',-54.74,landing+.81,z0-sign*2.18,.49,1.62,.33,marble);
  }
  // 视频 1 的临街镜头中栅门展开。仅在这一对照机位显示中间的格栅。
  const gateSpan=new THREE.Group();gateSpan.name='校门影像中的展开格栅';gateSpan.visible=false;
  const gateMetal=mat(0x939997);
  for(let i=0;i<30;i++){
    const a=97.96+i*.4695,b=a+.4695;
    for(const h of [.17,.71]){
      campusBeam(gateSpan,'伸缩门交叉金属件',[-54.77,landing+h,a],[-54.77,landing+h+.58,b],.048,gateMetal);
      campusBeam(gateSpan,'伸缩门交叉金属件',[-54.77,landing+h+.58,a],[-54.77,landing+h,b],.048,gateMetal);
    }
    campusBox(gateSpan,'伸缩门方柱',-54.74,landing+.79,a,.082,1.42,.069,gateMetal);
    if(i%2===0)campusBox(gateSpan,'伸缩门底轮',-54.74,landing+.096,a,.15,.19,.16,black);
  }
  for(const z of [104.79,105.2])campusBox(gateSpan,'合拢端金属门架',-54.74,landing+.81,z,.42,1.62,.34,slab);
  batchStaticBoxes(gateSpan);gateSpan.userData.comparisonOnly=true;group.add(gateSpan);
  // 第 660 帧可见三组高低不一的山石。用不规则环带构成窄峰，向外凸出的岩脊更亮。
  let seed=52303;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const surface=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  surface.userData.campusSurfaceHint='stone';
  const foliage=new THREE.IcosahedronGeometry(.49,1);
  const leafMats=[mat(0x598c37),mat(0x7c9e3a),mat(0x638e42),mat(0x508832)];
  const tint=new THREE.Color(),color=new THREE.Color();
  const rockPoints=[],rockColor=[],indices=[];
  function pinnacle(x,z,y,h,width,depth,spec){
    const n=23,rows=19,phase=random()*Math.PI*2,b0=rockPoints.length/3;
    const offset=(random()-.5)*width*.65;
    const hue=random();
    tint.setHex(hue<.4?0x746c5d:hue<.7?0x5d5751:0x8d918a).convertSRGBToLinear();
    for(let row=0;row<=rows;row++){
      const t=row/rows;
      const cap=Math.min(1,Math.sqrt(1-t)*2.42);
      const base=(1.12-.49*t)*cap;
      for(let k=0;k<n;k++){
        const a=k*Math.PI*2/n;
        const groove=.30*Math.cos(5*a+phase+.79*Math.sin(t*6))+.18*Math.cos(9*a-.61*t)+.13*Math.cos(t*22+a*3)
          +.095*Math.sin(t*8.1*Math.PI+phase+a*5)+.072*Math.cos(a*11-3*t);
        const radius=base*Math.max(.36,1+groove+.15*random());
        const xx=x+width*(Math.cos(a)*radius+.16*Math.sin(t*5+phase)*(1-t))+offset*t;
        const zz=z+depth*(Math.sin(a)*radius+.11*Math.cos(t*7+phase)*(1-t));
        const yy=y+h*(t+(.065*random()-.032)*cap);
        rockPoints.push(xx,yy,zz);
        color.copy(tint).multiplyScalar((.58+groove*.66+.44*random())*(.62+.52*t));
        if(groove<-.13&&t<.59)color.lerp(new THREE.Color(0x46513c).convertSRGBToLinear(),.32);
        rockColor.push(color.r,color.g,color.b);
        if(row<rows){
          const a0=b0+row*n+k,a1=b0+row*n+(k+1)%n;
          indices.push(a0,a0+n,a1,a1,a0+n,a1+n);
        }
      }
    }
    if(!spec)return;
    for(let k=0;k<4;k++){
      const b=new THREE.Mesh(foliage,leafMats[(spec+k)%4]);
      b.position.set(x-width*.70+random()*.48,y+h*(.42+.094*k),z+depth*(random()-.5));
      b.scale.set(.92+random()*.76,.84+random()*.52,.94+random()*.85);b.rotation.y=phase+k*1.4;
      b.name='采光井石缝灌木';group.add(b);
    }
  }
  for(const [i,[x,z,h]] of [[-40.8,100.95,3.58],[-38.1,105.3,4.15],[-40.2,109.31,3.55]].entries()){
    pinnacle(x,z,landing-.76,h,1.38,1.24,i+1);
    for(let k=0;k<12;k++){
      const a=2*Math.PI*k/12,r=.69+random()*1.16;
      pinnacle(x+r*Math.sin(a),z+r*Math.cos(a),landing-.69,h*(.35+random()*.51),.51+random()*.5,.52+random()*.51,k%4===1?k:0);
    }
  }
  for(let i=0;i<15;i++)pinnacle(-45.7+1.33*random(),99.25+i*.83,landing-.78,.53+.65*random(),.39+random()*.46,.58,i%4?0:3);
  const stoneGeo=new THREE.BufferGeometry();
  stoneGeo.setAttribute('position',new THREE.Float32BufferAttribute(rockPoints,3));
  stoneGeo.setAttribute('color',new THREE.Float32BufferAttribute(rockColor,3));
  stoneGeo.setIndex(indices);stoneGeo.computeVertexNormals();
  const rock=new THREE.Mesh(stoneGeo,surface);rock.name='采光井下的庭院山石';group.add(rock);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(12.3,13.91),new THREE.MeshPhongMaterial({color:0x304e4b,shininess:48}));
  water.rotation.x=-Math.PI/2;water.position.set(-41.85,landing-.46,centerZ);water.name='入口假山浅池';group.add(water);

  // 1.mp4 14.40–18.00 秒临路侧，8.mp4 15.25 秒斜俯，尾号 17 的 0.45–0.64 秒反看。
  // 一条两跑梯下到跑道旁。其后顺着平檐往天井走，树旁没有第二座梯。
  const {foot,apron,base:floorY}=gateRun;
  for(const [a,b] of [[52,77.95],[78,92.7]]){
    range('下穿路东侧基座',-54.96,-47.9,a,b,s.y+.1,-.065,slab);
    for(let z=a+1.4;z<b;z+=3.9)box('下层临街门窗',-55.34,-2.38,z,.25,1.68,3.2,black);
  }
  const length=apron-foot,yaw=Math.atan2(top-floorY,length);
  const deck=box('校门侧通往前庭的平廊铺装',-50.48,(top+floorY)/2-.084*Math.cos(yaw),
    (foot+apron)/2+.084*Math.sin(yaw),8.24,.168,Math.hypot(length,top-floorY),slab);
  deck.rotation.x=-yaw;
  // 平廊侧面与跑道弯道旁的方砖、前坪分别齐接，避免垂直边把横向走过的人挤出。
  const walkVerge=new THREE.BufferGeometry(),sideVerts=[],sideUV=[],sideTris=[];
  const apronStart=apron-1.45;
  for(const [z,h] of [[foot,floorY],[78.05,floorY],[78.528,.012],[87.648,.012],
    [88.23,floorY],[apronStart,floorY],[apron,top]]){
    const i=sideVerts.length/3;
    sideVerts.push(-46.36,floorY+(z-foot)*Math.tan(yaw),z,-45.70,h,z);
    sideUV.push(0,z-foot,1,z-foot);
    if(i)sideTris.push(i-2,i,i-1,i,i+1,i-1);
  }
  walkVerge.setAttribute('position',new THREE.Float32BufferAttribute(sideVerts,3));
  walkVerge.setAttribute('uv',new THREE.Float32BufferAttribute(sideUV,2));
  walkVerge.setIndex(sideTris);walkVerge.computeVertexNormals();
  const joint=new THREE.Mesh(walkVerge,slab);joint.name='校门侧平廊外缘找坡';group.add(joint);
  const phi=Math.atan2(top-floorY,apron-apronStart);
  const bevel=box('校门侧前坪北口齐接石',-39.35,(top+floorY)/2-.06*Math.cos(phi),
    (apron+apronStart)/2+.06*Math.sin(phi),12.70,.12,Math.hypot(apron-apronStart,top-floorY),slab);
  bevel.rotation.x=-phi;
  // 下层挡边位于临路侧；保留路侧防坠与上层连廊之间的实体裙墙。
  range('风雨操场至前庭连廊侧带',-55,-53.5,52,foot,-.08,WF.mezzanineY-.045,white);
  range('校门侧平廊临路矮墙',-54.89,-54.55,foot,92.92,-.046,1.05,white);
  range('校门侧平廊栏墙压顶',-54.93,-54.51,foot,92.92,1.05,1.128,slab);
  // 影像仅能定出平廊与天井屋檐的关系。净宽及分跨按树池和屋檐估计。
  const roofY=g.roof;
  range('校门侧通行平檐',-54.98,-46.02,foot,93,roofY-.232,roofY,campusRoofFinish('dark'));
  for(const x of [-54.71,-46.25]){
    range('校门侧平檐白边',x-.124,x+.124,foot,93,roofY-.54,roofY-.04,white);
    for(let k=1;k<=4;k++){
      const z=foot+(92.82-foot)*k/4;
      box('校门侧平廊檐柱',x,(roofY-.32)*.5,z,.295,roofY-.22,.297,white);
    }
  }
  // 平廊在天井前坪转向场内。
  range('校门平廊转向前坪',-54.8,-33,apron,93,-.05,top,slab);
  box('天井北边矮墙',-45.5,.55,93,19,1.1,.20,slab);
  box('天井南边矮墙',-45.5,.55,117,19,1.1,.2,slab);
  buildSchoolInscription(group);
  batchStaticBoxes(group);
}
