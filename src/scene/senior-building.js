/* 南侧高三楼：架空柱廊与五排教室窗、偏西红白弧形窗厅和红色弧形门廊。 */
{
  const S = SENIOR_SCHOOL;
  const group = new THREE.Group(); group.name = '高三楼航拍细化';
  placeOnSite(group,CAMPUS_PLAN.senior); scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xedeae0 });
  const red = new THREE.MeshLambertMaterial({ color: 0xa94f3b });
  const gray = new THREE.MeshLambertMaterial({ color: 0x969c95 });
  const metal = new THREE.MeshLambertMaterial({ color: 0xc3cbc6 });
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
  const body=classroomPlates(group,'高三楼前排主体',
    [...SENIOR_FRONT_WALL.points,[eastX,-1.8],[westX,-1.8]],colonnadeCeiling,S.floorH,S.floors-1);
  body.userData.frontWall={windowRows:S.floors-1,continuous:true,curved:true,backZ:-1.8,westX,eastX};
  solidFootprint('高三楼柱廊下方实心台基',footprint(-1.8),0,SENIOR_ENTRY.landingY,gray);
  solidFootprint('高三楼随弧墙延伸灰色屋面',footprint(1.0),S.height-.18,.24,campusRoofFinish());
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
  const edge=SENIOR_FRONT_WALL.points,bandPoints=[];
  edge.forEach(([x,z])=>bandPoints.push(new THREE.Vector2(x,-z+0.1)));
  [...edge].reverse().forEach(([x,z])=>bandPoints.push(new THREE.Vector2(x,-z-0.12)));
  solidFootprint('高三楼弧墙连续白色檐带',new THREE.Shape(bandPoints),S.height,.86,white);
  campusBox(group,'高三楼院侧白色屋顶檐口',midX,S.height+.82,.95,spanX+.5,.14,.25,white);
  [westX-.15,eastX+.15].forEach(x=>campusBox(group,'高三楼屋顶端部檐口',x,S.height+.4,-4.0,.25,.8,10.3,white));
  const entryPodiumY=SENIOR_ENTRY.landingY;
  // 东端三层过渡连廊段（+50.0..+54.1），同设与主楼入口最上一阶等高的 2.035m 实体台基
  campusBox(group,'高三东端过渡段台基',(eastX+54.1)/2,entryPodiumY/2,-3.8,54.1-eastX,entryPodiumY,8.0,gray);
  // 外廊在东端向高三内院敞开，楼上两层保持完整。下部只设门框、侧墙及承托柱。
  campusBox(group,'高三东端三层连接过渡段',(eastX+54.1)/2,(5.05+10.8)/2,-3.8,54.1-eastX,10.8-5.05,8.0,white);
  campusBox(group,'东端换层通道贴砖侧墙',53.72,(entryPodiumY+5.05)/2,-3.8,.76,5.05-entryPodiumY,8.0,white);
  for(const z of [-7.58,-3.86,-.12]){
    campusBox(group,'东端换层通道白柱',50.13,(entryPodiumY+5.05)/2,z,.26,5.05-entryPodiumY,.31,white);
    campusBox(group,'东端通道顶梁',51.66,4.91,z,3.41,.29,.31,white);
  }
  campusBox(group,'东端过渡廊铺砖',51.78,entryPodiumY-.06,-3.83,3.22,.12,7.96,gray);
  campusBox(group,'高三东端过渡段平屋顶',(eastX+54.1)/2,10.92,-3.8,54.3-eastX,0.24,8.2,gray);
  for(let f=1;f<S.floors;f++){
    const y=colonnadeCeiling+f*S.floorH;
    wallFace('高三楼随弧墙弯转水平线',y-0.13,y+0.03,-0.04,white);
  }

  // 高三东端的三跨透空白框和竞赛楼共用折角，统一在 senior-forecourt.js 生成。
  const {stone:entryStone}=buildSeniorPhotoEntrance(group,white,gray);
  const E = SENIOR_ENTRY;
  // 入口每级只铺自己的弧面，内圈空出给上一级及中央平台，避免最上级与平台重叠。
  // 由椭圆与花池斜边求两端。每级的尾线就是上一级的前缘，侧面不穿到花池外。
  function entrySpan(rx,rz){
    const [[x0,z0],[x1,z1]]=E.cheek;
    const onEdge=t=>[x0+(x1-x0)*t,z0+(z1-z0)*t];
    let left=0,right=1;
    for(let n=0;n<32;n++){
      const t=(left+right)/2,[x,z]=onEdge(t);
      if(Math.hypot(x/rx,(z-E.centerZ)/rz)>1)right=t;else left=t;
    }
    return Math.acos(onEdge((left+right)/2)[0]/rx);
  }
  function entryArc(rx,rz,reverse=false){
    const angle=entrySpan(rx,rz),points=[];
    for(let j=0;j<=96;j++){
      const a=angle+(Math.PI-2*angle)*(reverse?j:96-j)/96;
      points.push(new THREE.Vector2(E.centerX+rx*Math.cos(a),-E.centerZ+rz*Math.sin(a)));
    }
    return points;
  }
  function entryShape(rx,rz,inner=false){
    const points=entryArc(rx,rz);
    if(inner)points.push(...entryArc(rx-E.widthTaper,rz-E.tread,true));
    else{
      const [x,z]=E.cheek[0];
      for(const sign of [1,-1]){
        const shoulder=[[x,z],[10.97,-15.61],[10.97,E.backZ]];
        for(const [u,d] of sign>0?shoulder:shoulder.reverse())
          points.push(new THREE.Vector2(E.centerX+sign*u,-d));
      }
    }
    return new THREE.Shape(points);
  }
  function finishGranite(geo){
    geo.rotateX(-Math.PI/2);
    const {position:p,normal:n,uv}=geo.attributes;
    for(let j=0;j<p.count;j++){
      const x=(p.getX(j)-E.centerX)*CAMPUS_PLAN.senior.sx,z=p.getZ(j)-E.centerZ,y=p.getY(j);
      // 侧面的原始 UV 把整块贴图压在每级立面上，按法线分别投影。
      const top=Math.abs(n.getY(j))>.6,alongX=Math.abs(n.getX(j))<Math.abs(n.getZ(j));
      uv.setXY(j,(top||alongX?x:z)/6.40+.27,(top?-z:y)/3.20+.38);
    }
    return geo;
  }
  const noseStone=new THREE.MeshLambertMaterial({color:0x424146});
  const pointing=new THREE.MeshLambertMaterial({color:0x777577});
  const stepsGroup=new THREE.Group();stepsGroup.name='高三楼弧形入口台阶';group.add(stepsGroup);
  for(let i=0;i<E.steps;i++){
    const rx=E.outerRX-i*E.widthTaper,rz=E.outerRZ-i*E.tread;
    const top=E.baseY+(i+1)*E.rise;
    const geometry=finishGranite(new THREE.ExtrudeGeometry(entryShape(rx,rz,true),{depth:top-E.baseY,bevelEnabled:false}));
    const step=new THREE.Mesh(geometry,entryStone); step.position.y=E.baseY;
    step.name='高三楼入口弧形踏步';
    step.userData.stair={index:i+1,topY:top,rx,rz,rise:E.rise,tread:E.tread}; stepsGroup.add(step);
    // 弧阶暗色防滑条沿石材边线连续布置。
    const edge=[...entryArc(rx,rz),...entryArc(rx-.042,rz-.044,true)];
    const edgeGeo=new THREE.ShapeGeometry(new THREE.Shape(edge));edgeGeo.rotateX(-Math.PI/2);
    const nosing=new THREE.Mesh(edgeGeo,noseStone);nosing.name='弧形灰石踏步深色防滑前缘';nosing.position.y=top+.004;stepsGroup.add(nosing);
    // 1 号片 39.6 秒。踏步沿弧分块，缝从前口折下，侧面收在花池边石内。
    // 板宽和错缝间距按原片的大致密度取值，窄缝不作为第二层踏面。
    const cut=entrySpan(rx,rz);
    for(let j=0;j<24;j++){
      const a=cut+(Math.PI-2*cut)*(j+.25+.5*(i%2))/24;
      const p=(u,h)=>[E.centerX+(rx-E.widthTaper*u)*Math.cos(a),top+h,E.centerZ-(rz-E.tread*u)*Math.sin(a)];
      campusBeam(stepsGroup,'正门弧阶灰石踏面接缝',p(.17,-.002),p(.996,-.002),.010,pointing).userData.noCollision=true;
      campusBeam(stepsGroup,'正门弧阶灰石立面接缝',p(-.002,-E.rise),p(-.002,-.004),.009,pointing).userData.noCollision=true;
    }
  }
  const landingGeo=new THREE.ExtrudeGeometry(entryShape(E.outerRX-E.steps*E.widthTaper,E.outerRZ-E.steps*E.tread),
    {depth:E.landingY-E.baseY,bevelEnabled:false,curveSegments:48});
  finishGranite(landingGeo);
  const landing=new THREE.Mesh(landingGeo,entryStone); landing.position.y=E.baseY;
  landing.name='高三楼入口弧形平台'; landing.userData.landingY=E.landingY; stepsGroup.add(landing);
  batchStaticBoxes(stepsGroup);


  // 前沿几处深色渍痕取自门头航拍。沿各级曲率贴合，避免用整幅图片盖住台阶。
  const wearTex=makeTex(512,128,(g,w,h)=>{
    const fog=(x,y,rx,ry,t)=>{
      g.save();g.translate(x,y);g.scale(rx,ry);
      const c=g.createRadialGradient(0,0,.02,0,0,1);
      c.addColorStop(0,'rgba(32,21,23,'+t+')');c.addColorStop(1,'rgba(34,22,33,0)');
      g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();
    };
    fog(w*.5,h*.54,230,65,.18);
    for(let i=0;i<68;i++)fog(w*(.19+Math.random()*.62),h*(.18+Math.random()*.64),15+Math.random()*61,4+Math.random()*24,.22);
  });
  const stain=new THREE.MeshBasicMaterial({map:wearTex,transparent:true,depthWrite:false,opacity:.60,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const stainGeo=new THREE.BufferGeometry(),xyz=[],uvs=[],indices=[];
  for(const [ax,half,start,count] of [[4.1,1.52,5,5],[-1.85,1.32,4,6],[-5.4,1.16,7,5],[8.3,.87,7,3]]){
    for(let j=start;j<Math.min(E.steps,start+count);j++){
      const top=E.baseY+E.rise*(j+1)+.001,rx=E.outerRX-j*E.widthTaper,rz=E.outerRZ-j*E.tread;
      for(let k=0;k<=12;k++){
        const f=k/12,a=Math.acos((ax+half*(f*2-1)+.19*Math.sin(j*9.1))/rx);
        const m=xyz.length/3;
        for(const t of [.06,.998]){
          xyz.push(E.centerX+(rx-t*E.widthTaper)*Math.cos(a),top,E.centerZ-(rz-t*E.tread)*Math.sin(a));
          uvs.push(f,(j-start+t)/count);
        }
        if(k<12)indices.push(m,m+1,m+2,m+1,m+3,m+2);
      }
    }
  }
  stainGeo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  stainGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));stainGeo.setIndex(indices);
  const wear=new THREE.Mesh(stainGeo,stain);wear.name='弧形踏步边缘磨痕';wear.userData.noCollision=true;wear.raycast=()=>{};group.add(wear);


  // 航拍显示东端仅有通往高二的折线连楼。山脚与东梯之间保留空地。

  // 临街外立面。台面、临空栏板及实走面全部由 makeSeniorRoadGallery 一次生成。
  const T=SENIOR_TERRACE;
  const terraceGroup=new THREE.Group();terraceGroup.name='高三楼双列外挑红檐与右端连楼平台';group.add(terraceGroup);
  const flatRoof=campusRoofFinish('dark');
  const shadowGlass=new THREE.MeshLambertMaterial({color:0x34434b});
  const inset=new THREE.MeshLambertMaterial({color:0x777f80});
  const stoneFrame=new THREE.MeshLambertMaterial({color:0xd4d3cb});
  const brickRed=new THREE.MeshLambertMaterial({color:0x943c36});
  const rows=[
    {id:'front',label:'前排',z0:T.front,z1:T.endOfFront,attachX:westX},
    {id:'middle',label:'中排',z0:T.startOfBack,z1:T.rear,attachX:T.rearCorner}
  ];
  const tierLevels=[1,2,3].map(n=>5.05+n*S.floorH),podiumY=SENIOR_ENTRY.landingY;
  const [lowEdge,,connectorWest]=T.edges;
  for(const row of rows){
    const {z0,z1,attachX}=row;
    const wing=new THREE.Group();wing.name='高三楼'+row.label+'端三层红檐外挑楼';terraceGroup.add(wing);
    wing.userData.parallelWing={row:row.id,attachX,axis:'-X',z0,z1};
    const front=row.id==='front',base=lowEdge+1.13,outer=front?z0+.36:z1-.36;
    const side=front?-1:1;
    const bay=(n,x0,x1,bottom,top,mat)=>
      campusBox(wing,n,(x0+x1)/2,(bottom+top)/2,(z0+z1)/2,x1-x0,top-bottom,z1-z0-.72,mat);
    bay('高三楼外挑楼台基',base,attachX,0,podiumY,gray);
    const windows=[2,3,4].map(n=>new THREE.MeshLambertMaterial({map:seniorClassroomFacade(1,n)}));
    // 侧面可见窗，朝马路的短墙为素白实墙，转角处有细雨水管和接头。
    for(let i=0;i<4;i++){
      const y=i?5.05+(i-1)*S.floorH:podiumY,top=i?tierLevels[i-1]-.213:5.05;
      const x0=i<2?base:T.edges[i-1]+1.12;
      bay('临街退台后退白墙',x0,attachX,y,top,white);
      // 沿街转角的素墙伸到外廊之前，暗开间仍能从两侧进光。下部给两层弧廊让位。
      const inner=front?z1-.36:z0+.36,end=front?2.21:19.29,back=i===3?-49.72:-52.42;
      campusBox(wing,'临街素墙转角收头',(x0+back)/2,(top+y)/2,(end+inner)/2,back-x0,top-y,Math.abs(end-inner),white);
      campusBox(wing,'临街凹角落水管',x0-.054,(top+y)/2,end+side*.36,.098,top-y,.10,stoneFrame);
      const width=attachX-x0-.82,height=Math.min(2.04,top-y-.5);
      const skin=new THREE.Mesh(new THREE.PlaneGeometry(width,height),windows[Math.min(2,Math.max(0,Math.round(width/4.9)-2))]);
      skin.name='退台侧向窗带';skin.position.set((attachX+x0)/2,(top+y)/2,outer+.018*side);
      skin.rotation.y=front?Math.PI:0;wing.add(skin);
      campusBox(wing,'退台侧向窗台',skin.position.x,skin.position.y-height*.5,outer+side*.068,width+.16,.103,.176,stoneFrame);
      for(const z of [z0+.74,z1-.74]){
        campusBox(wing,'退台白色雨水管',x0-.067,(y+top)/2,z,.116,top-y,.12,stoneFrame);
        for(const h of [.31,1.88])campusBox(wing,'退台管箍',x0-.08,y+h,z,.136,.036,.142,inset);
      }
    }
    batchStaticBoxes(wing);
  }
  // 中部只有一间白窗墙。两侧向里收出窄暗开间。原来跨满两翼的玻璃方盒和独立顶盖均撤掉。
  const connector=new THREE.Group();connector.name='高三楼平行两翼最右端连接楼';terraceGroup.add(connector);
  const gapZ0=T.north,gapZ1=T.south,central=(gapZ0+gapZ1)/2,width=gapZ1-gapZ0;
  const connectorEast=connectorWest+.84,high=tierLevels[2]-.213,canopy=7.36;
  connector.userData.endConnector={connects:['front','middle'],x0:connectorWest,x1:connectorEast,z0:gapZ0,z1:gapZ1,floors:4,topPlatformY:tierLevels[2]};
  const piece=(name,x0,x1,y0,y1,z0,z1,m)=>
    campusBox(connector,name,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m);
  // 首层和二楼保留弧廊净空，玻璃厅下部接至临街台基，上部两行双窗各自有横竖窗框。
  piece('街侧窗厅台基',-63.50,-58.79,0,podiumY,gapZ0,gapZ1,gray);
  piece('街侧窗厅底墙',-59.04,-58.79,podiumY,canopy,gapZ0,gapZ1,shadowGlass);
  piece('临街顶层窗间白墙',connectorWest,connectorEast,canopy,high,gapZ0,gapZ1,white);
  for(const z of [central-2.48,central+2.48])for(const y of [9.69,12.99]){
    const x=connectorWest,w=3.06,h=1.62;
    campusBox(connector,'临街白墙内嵌双窗',x-.013,y,z,.05,h,w,shadowGlass);
    for(let i=0;i<=5;i++)
      campusBox(connector,'临街窗框竖梃',x-.058,y,z+w*(i/5-.5),.081,h+.084,i%5===0?.111:.041,stoneFrame);
    for(const dy of [-h/2,.457,h/2])
      campusBox(connector,'临街窗框横梃',x-.063,y+dy,z,.091,.062,w+.14,stoneFrame);
    campusBox(connector,'临街双窗外挑窗台',x-.112,y-h*.5-.06,z,.264,.112,w+.38,white);
  }
  for(const sign of [-1,1]){
    const z=central+sign*(width*.5+.866);
    const lo=Math.min(z-sign*.866,z+sign*.866),hi=Math.max(z-sign*.866,z+sign*.866);
    piece('临街暗窗后衬',connectorWest+.375,connectorWest+.625,canopy,high,lo,hi,inset);
    piece('临街窗间侧暗壁',connectorWest+.06,connectorWest+.63,canopy,high,z+sign*.866-.10,z+sign*.866+.10,white);
    // 板后阴影区挂接在两翼内侧，不能横过三、四楼的平台。
    for(const y of tierLevels.slice(0,2)){
      const x=connectorWest+.36;
      campusBox(connector,'退台侧向暗窗',x,y+1.71,z,.09,1.97,1.73,shadowGlass);
      campusBox(connector,'退台窗间浅色挑梁',x-.035,y+2.98,z,.21,.352,1.745,white);
      campusBox(connector,'退台窗间红砖栏板',x-.051,y+.54,z,.18,.84,1.745,brickRed);
      campusBox(connector,'退台窗间压顶',x-.087,y+1.01,z,.25,.10,1.745,white);
    }
  }
  for(let i=0;i<=7;i++)campusBox(connector,'街侧窗厅细竖框',-59.09,(podiumY+canopy)/2,gapZ0+i*width/7,.094,canopy-podiumY,.087,metal);
  for(const h of [2.11,3.81,5.16,6.92])campusBox(connector,'街侧窗厅横框',-59.12,h,central,.19,.14,width,metal);
  piece('临街中部白色挑檐',-61.38,connectorEast,canopy-.132,canopy+.115,gapZ0-.23,gapZ1+.23,white);
  for(const z of [gapZ0+.13,gapZ1-.13]){
    campusBox(connector,'临街挑檐下细立柱',-61.13,(canopy+.17)/2,z,.15,canopy-.17,.16,inset);
    campusBeam(connector,'临街挑檐撑杆',[-61.13,canopy-.19,z],[-59.12,canopy-.92,z],.063,metal);
  }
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
  terraceGroup.userData.photoLayout={rows:rows.map(r=>({...r,tierRuns:T.edges.map(x=>r.attachX-x)})),tierLevels,
    connector:{x0:connectorWest,x1:connectorEast,z0:gapZ0,z1:gapZ1},continuousTopPlatform:true};

  // 弧形梯厅两侧在老照片中有透空的白框，给屋顶留出天光。
  for(const s of [-1,1]){
    const x=SENIOR_ENTRY.centerX+s*7.6;
    for(const dx of [-2,2])campusBox(group,'梯厅顶端白框立柱',x+dx,S.height+1.52,-8.45,.28,3.04,.28,white);
    campusBox(group,'梯厅顶端透空横梁',x,S.height+3.02,-8.45,4.28,.26,.32,white);
    for(const z of [-8.45,-6.25,-4.05])campusBox(group,'屋面透空格架',x,S.height+3.02,z,4.28,.22,.25,white);
    for(const dx of [-2,2])campusBox(group,'屋面透空格架侧梁',x+dx,S.height+3.02,-6.25,.25,.24,4.5,white);
  }
  [[-34, -4.2], [30, -4.2]].forEach(([x, z]) => campusBox(group, '高三楼屋面设备', x, S.height + 1, z, 6, 1.8, 3.2, white));
  batchStaticBoxes(group);
}

/* 校门侧单梯。上段从场顶到转台，转台侧口只向北接回风雨场，南侧由同一条梯下到地面。 */
const gateRun=(()=>{
  const {upper,lower,going,landing,base,apron}=WF.gateSteps;
  const head=WF.z1+2,join=head+upper*going,leave=join+landing;
  return {head,join,leave,foot:leave+lower*going,upper,lower,going,base,apron};
})();
const CAMPUS_LINK = {
  start: new THREE.Vector3(WF.x1 - 3, WF.mezzanineY, WF.z1),
  end: new THREE.Vector3(-51,WF.mezzanineY,gateRun.leave),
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
  // 楼梯和转台共用一个折坡顶，仅补齐风雨场屋檐到斜顶起点的一小段。
  const coverZ=gateRun.head-.48;
  campusBox(group,'夹层连廊平屋盖',mid.x,C.roofLevel-.12,(C.start.z+coverZ)/2,
    C.width+.6,.24,coverZ-C.start.z,gray);
  campusBox(group,'夹层转台南端收口',mid.x,C.level+.50,C.end.z-.023,C.width,.996,.15,white);
  campusBox(group,'夹层转台南端压顶',mid.x,C.level+1.025,C.end.z-.023,C.width+.035,.06,.18,metal);
  [-1, 1].forEach(side => {
    const a = C.start.clone().addScaledVector(right, side * C.width / 2);
    const b = C.end.clone().addScaledVector(right, side * C.width / 2);
    // 9.mp4 52.33 秒外梯斜段旁的水平接入处。靠临场一侧横杆在共用平台断开。
    for(const [from,to] of [[a.z,side<0?b.z:gateRun.join+.02]])
      for(const h of [.58,1.06])campusBeam(group,'连廊水平扶手',[a.x,C.level+h,from],[b.x,C.level+h,to],.055,metal);
    const posts=Math.ceil(length/1.45);
    for (let i = 0; i <= posts; i++) {
      const p = a.clone().lerp(b, i / posts);
      if(side>0&&p.z>gateRun.join+.01)continue;
      campusBox(group, '', p.x, C.level + 0.52, p.z, 0.055, 1.04, 0.055, metal);
      if (i % 4 === 0 || i===posts) {
        campusBox(group, '架空连廊落地柱', p.x, (C.level - 0.24) / 2, p.z, 0.28, C.level - 0.24, 0.28, white);
        if(p.z<coverZ)campusBox(group,'连廊上部白柱',p.x,(C.level+C.roofLevel)/2,p.z,.20,C.roofLevel-C.level-.18,.20,white);
      }
    }
  });
  campusBox(group, '风雨操场南端蓝色雨棚', WF.x1 - 2.3, 6.95, WF.z1 - 4.5, 5.4, 0.18, 11,
    new THREE.MeshLambertMaterial({ color: 0x5795b4 }));
  batchStaticBoxes(group);
}
