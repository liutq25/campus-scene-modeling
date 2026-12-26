/* 实拍首层：灰白方柱、梁格、深灰半抛光地砖、中式花格书法屏风、石条凳与祈福牌长廊。展览屏风不是承重柱。 */
{
  const root=scene.getObjectByName('高三楼航拍细化'),E=SENIOR_ENTRY;
  const hall=new THREE.Group();hall.name='高三楼首层连续柱廊';root.add(hall);
  const floorY=E.landingY,ceilingY=5.05;
  hall.userData.colonnade={floorY,ceilingY,columnWidth:.52,columnPitch:4.4,centralPassage:5.6};
  const plasterTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#f0efe8';g.fillRect(0,0,w,h);
    for(let i=0;i<70;i++){
      g.fillStyle=i%2?'rgba(182,184,176,0.10)':'rgba(250,248,242,0.14)';
      g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*65,14+Math.random()*45,Math.random()*3,0,Math.PI*2);g.fill();
    }
    speckle(g,w,h,2200,0.03,false);
  },[4,4]);
  const white=new THREE.MeshLambertMaterial({map:plasterTex,color:0xf7f6f1,emissive:0x4e4e4a,emissiveIntensity:.72});
  const ceilingMat=new THREE.MeshLambertMaterial({map:plasterTex,color:0xfaf9f5,emissive:0x666560,emissiveIntensity:.86});
  const columnMat=new THREE.MeshLambertMaterial({map:plasterTex,color:0xf2f3ee,emissive:0x434440,emissiveIntensity:.62});
  const base=new THREE.MeshLambertMaterial({color:0x6d7470});
  const metal=new THREE.MeshLambertMaterial({color:0xc8ceca});
  const dark=new THREE.MeshLambertMaterial({color:0x2d3634});
  const rosewood=new THREE.MeshLambertMaterial({color:0x241512,emissive:0x0c0605,emissiveIntensity:.35});
  // The interior is painted plaster/concrete, not the small exterior ceramic tiles.
  white.userData.campusSurfaceHint=ceilingMat.userData.campusSurfaceHint=columnMat.userData.campusSurfaceHint='paint';
  base.userData.campusSurfaceHint='concrete';rosewood.userData.campusSurfaceHint='paint';
  const S=SENIOR_SCHOOL,westX=S.westX,eastX=S.eastX;
  const frontZ=x=>{
    const t=Math.max(0,Math.min(1,(x+4)/(eastX+4)));
    return -9-(x>-4?6.8*Math.pow(Math.sin(Math.PI*t),1.35):0);
  };
  function box(name,x,y,z,w,h,d,mat){
    const m=campusBox(hall,name,x,y,z,w,h,d,mat);m.userData.noDoorCut=true;return m;
  }
  function slabShape(stairOpening=false){
    const s=new THREE.Shape(SENIOR_FRONT_WALL.points.map(([x,z])=>new THREE.Vector2(x,-z)));
    s.lineTo(eastX,-1.0);
    if(stairOpening){s.lineTo(-15.2,-1.0);s.lineTo(-15.2,4);s.lineTo(-20.8,4);s.lineTo(-20.8,-1.0);}
    s.lineTo(westX,-1.0);s.closePath();return s;
  }
  const ceilingGeo=new THREE.ExtrudeGeometry(slabShape(),{depth:.20,bevelEnabled:false});ceilingGeo.rotateX(-Math.PI/2);
  const slab=new THREE.Mesh(ceilingGeo,ceilingMat);slab.position.y=ceilingY-.206;slab.name='柱廊连续浅灰顶板';slab.userData.noDoorCut=true;hall.add(slab);
  // 对照图四花圃与走廊实拍：复用中浅中性石材灰地砖（约 #868a88 - #949896，微哑半抛光）
  const pavingMap=(typeof window!=='undefined'&&window.SENIOR_STONE_PAVING)||makeTex(1024,1024,(g,w,h)=>{
    g.fillStyle='#787c7a';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64){
      for(let x=-256;x<w;x+=256){
        const offset=(y/64%2)*128;
        const baseCol=['#898d8b','#848886','#8f9391','#868a88'][(y/64+x/256+9)%4];
        g.fillStyle=baseCol;g.fillRect(x+offset+1.8,y+1.8,252.4,60.4);
        g.fillStyle='rgba(255,255,255,0.042)';g.fillRect(x+offset+8,y+14,238,10);
        g.fillStyle='rgba(0,0,0,0.045)';g.fillRect(x+offset+14,y+40,220,8);
      }
    }
    speckle(g,w,h,3200,0.04,false);
  });
  pavingMap.wrapS=pavingMap.wrapT=THREE.RepeatWrapping;pavingMap.repeat.set(1/2.8,1/2.8);
  const floorMat=new THREE.MeshLambertMaterial({map:pavingMap});
  floorMat.userData.campusSurfaceHint='tile';
  const floorGeo=new THREE.ShapeGeometry(slabShape(false));floorGeo.rotateX(-Math.PI/2);
  const p=floorGeo.attributes.position,uv=floorGeo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i),p.getZ(i));
  const floor=new THREE.Mesh(floorGeo,floorMat);
  floor.name='高三首层灰色条缝铺地';floor.position.y=floorY+.003;floor.userData.noDoorCut=true;hall.add(floor);
  // 中央通廊向入口红柱雨棚下延伸铺地，覆盖 z=-4..-18.4（消除原平台与主楼曲线间的裸灰断层）
  const portFloorShape=new THREE.Shape();
  portFloorShape.moveTo(-23.6,4.0);portFloorShape.lineTo(-12.4,4.0);
  portFloorShape.lineTo(-12.4,18.4);portFloorShape.lineTo(-23.6,18.4);portFloorShape.closePath();
  const portFloorGeo=new THREE.ShapeGeometry(portFloorShape);portFloorGeo.rotateX(-Math.PI/2);
  const pp=portFloorGeo.attributes.position,puv=portFloorGeo.attributes.uv;
  for(let i=0;i<pp.count;i++)puv.setXY(i,pp.getX(i),pp.getZ(i));
  const portFloor=new THREE.Mesh(portFloorGeo,floorMat);
  portFloor.name='高三中央通廊入口延伸铺地';portFloor.position.y=floorY+.006;portFloor.userData.noDoorCut=true;hall.add(portFloor);

  // 对照实拍柱距、柱数与直线透视走廊：西翼 3 跨柱，左转东翼柱廊共 6 对可见立柱，直通尽头医务室门墙
  const westCols=[-38.0,-31.4,-24.8];
  const eastCols=[-11.8,-0.6,7.4,15.2,23.0,31.2];
  const endX=42.85;
  const uniqueXs=[...westCols,...eastCols,endX];
  hall.userData.colonnade.columnPitch=8.0;
  hall.userData.colonnade.eastVisibleColumns=eastCols.length;
  hall.userData.colonnade.infirmaryX=endX;
  function rows(x){
    if(x<-15)return [frontZ(x)+.35,frontZ(x)+6.55];
    if(x>=endX-.1)return [frontZ(x)+.38,-2.35];
    // 东翼仅留单排内廊柱列（牛顿背后仅一条东西向柱廊直通医务室，柱后紧邻银杏内院）
    let z0;
    if(x<=-0.6)z0=-8.64-(x+11.8)*(.88/11.2);
    else if(x<=23.0)z0=-9.52-(x+0.6)*(3.48/23.6);
    else z0=-13.00-(x-23.0)*(.60/8.2);
    const z1=-3.45+(x+11.8)*.023;
    return [Math.max(frontZ(x)+.35,z0),z1];
  }
  uniqueXs.forEach((x,i)=>{
    const zs=rows(x);
    zs.forEach((z,row)=>{
      const support=box('高三首层灰白方柱',x,(floorY+ceilingY)/2,z,.54,ceilingY-floorY,.58,columnMat);
      support.userData.structuralColumn={x,z,row,width:.54};
      box('柱脚浅灰踢脚',x,floorY+.08,z,.57,.16,.61,base);
      box('方柱顶端梁托',x,ceilingY-.24,z,.64,.26,.68,columnMat);
    });
    const z0=Math.min(frontZ(x)+.38,zs[0]),z1=zs[1];
    box('柱廊横向下挂梁',x,ceilingY-.23,(z0+z1)/2,.44,.46,z1-z0+.6,columnMat);
    // 外弧挑台边柱（对照实拍左二、左三柱外侧可见的浅白外廊立柱与挑檐）
    if(x>2&&x<30&&zs[0]-frontZ(x)>1.35){
      const zOut=frontZ(x)+.38;
      box('外弧挑台边柱',x,(floorY+ceilingY)/2,zOut,.48,ceilingY-floorY,.48,columnMat);
      box('外弧挑台柱脚',x,floorY+.08,zOut,.52,.16,.52,base);
    }
    if(i&&!(prevIsWestEnd(i))){
      const prev=uniqueXs[i-1];
      for(let row=0;row<2;row++){
        const a=[prev,ceilingY-.21,rows(prev)[row]],b=[x,ceilingY-.21,zs[row]];
        const beam=campusBeam(hall,'柱廊纵向连续梁',a,b,.40,columnMat);beam.userData.noDoorCut=true;
      }
    }
  });
  function prevIsWestEnd(i){return uniqueXs[i-1]===-24.8&&uniqueXs[i]===-11.8;}
  // 第 2 根左侧方柱正面（朝向镜头 -X 面）张贴的蓝底黄标「温馨提示：小心高空坠物」（对照实拍左二柱）
  const warnTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#1d56a8';g.fillRect(0,0,w,h);g.strokeStyle='#f5f6f0';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);
    g.fillStyle='#f2cb30';g.beginPath();g.moveTo(42,28);g.lineTo(68,96);g.lineTo(16,96);g.closePath();g.fill();
    g.fillStyle='#1a1a1a';g.font='bold 38px sans-serif';g.fillText('!',36,88);
    g.fillStyle='#ffffff';g.font='bold 24px "Microsoft YaHei"';g.fillText('请勿高空抛物',82,52);g.font='21px "Microsoft YaHei"';g.fillText('小心高空坠物',82,88);
  });
  const warnSign=new THREE.Mesh(new THREE.PlaneGeometry(.50,.25),new THREE.MeshLambertMaterial({map:warnTex,emissive:0x16243a,emissiveIntensity:.42}));
  warnSign.position.set(-0.6-.28,floorY+1.52,rows(-0.6)[0]);warnSign.rotation.y=-Math.PI/2;warnSign.name='柱廊立柱蓝色温馨提示牌';warnSign.userData.noDoorCut=true;hall.add(warnSign);
  // 左二与左三柱外侧挑台上的彩色地理地球仪雕塑（对照实拍左列立柱间可见的大型地球仪）
  const globeTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#2c76b8';g.fillRect(0,0,w,h);
    g.fillStyle='#e5be52';
    [[38,44,42,26,.3],[118,38,56,30,-.2],[196,52,36,24,.4],[88,78,28,26,.1]].forEach(([x,y,rx,ry,r])=>{
      g.beginPath();g.ellipse(x,y,rx,ry,r,0,Math.PI*2);g.fill();
    });
    g.fillStyle='#6aa84f';
    [[48,40,22,14,.2],[132,34,30,16,-.1],[192,48,18,12,.3]].forEach(([x,y,rx,ry,r])=>{
      g.beginPath();g.ellipse(x,y,rx,ry,r,0,Math.PI*2);g.fill();
    });
  });
  box('外廊地球仪石质基座',4.2,floorY+.26,-11.05,.66,.52,.66,base);
  const globe=new THREE.Mesh(new THREE.SphereGeometry(.56,18,14),new THREE.MeshLambertMaterial({map:globeTex,emissive:0x222622,emissiveIntensity:.28}));
  globe.position.set(4.2,floorY+.98,-11.05);globe.rotation.z=.41;globe.name='柱廊外侧彩色地球仪';globe.userData.noDoorCut=true;hall.add(globe);
  // 第 6 根左侧白柱脚斜靠红色扫把及柱面浅蓝张贴页（对照实拍左端柱细节）
  const zCol6=rows(31.2)[0];
  const noticeSheet=new THREE.Mesh(new THREE.PlaneGeometry(.26,.36),new THREE.MeshLambertMaterial({color:0xb8cfe6,emissive:0x243240,emissiveIntensity:.42}));
  noticeSheet.position.set(31.2-.28,floorY+1.58,zCol6);noticeSheet.rotation.y=-Math.PI/2;noticeSheet.name='柱廊远端立柱张贴页';noticeSheet.userData.noDoorCut=true;hall.add(noticeSheet);
  const broomRed=new THREE.MeshLambertMaterial({color:0xd82924,emissive:0x380806,emissiveIntensity:.35}),broomRod=new THREE.MeshLambertMaterial({color:0xc2b69e});
  campusBeam(hall,'柱廊角落清洁扫把杆',[30.82,floorY+.08,zCol6+.08],[30.90,floorY+1.14,zCol6+.04],.026,broomRod).userData.noDoorCut=true;
  box('柱廊角落红色扫把头',30.82,floorY+.055,zCol6+.08,.14,.10,.32,broomRed);

  // The broad entry bay has its own beams, continuing the red canopy's supports.
  for(const z of [-8.65,-2.45])box('入口跨柱廊灰色大梁',-18,ceilingY-.27,z,13.6,.54,.48,columnMat);
  for(const x of [-22.5,-13.5]){
    const support=box('弧形窗厅下灰白方柱',x,(floorY+ceilingY)/2,-11.8,.52,ceilingY-floorY,.58,columnMat);
    support.userData.structuralColumn={x,z:-11.8,row:3,width:.52};
    box('窗厅支柱浅灰柱脚',x,floorY+.09,-11.8,.55,.18,.61,base);
    box('窗厅下延伸灰色横梁',x,ceilingY-.23,-10.1,.42,.46,3.8,columnMat);
  }
  // 高三首层前排柱廊（row 1 之后直接面向银杏内院，仅留院侧外廊顶梁 y=4.83，不再存在第二条走廊；补吸顶LED灯带对齐图四/图五）
  box('首层柱廊内侧连续顶梁',(westX+endX)/2,4.83,0.85,endX-westX,.44,.22,white);
  const frontLedMat=new THREE.MeshBasicMaterial({color:0xfdfef8});
  for(let i=1;i<eastCols.length;i++){
    const lx=(eastCols[i-1]+eastCols[i])/2,lz=(rows(lx)[0]+rows(lx)[1])/2;
    box('前排柱廊吸顶LED灯管',lx,ceilingY-.24,lz,1.65,.05,.14,frontLedMat);
  }

  // 柱廊尽头：医务室（明亮透视室内药柜、青绿地板、蓝色座椅、双扇透明玻璃门与四格铝框窗）、左侧三台银色安检门与右侧消防箱
  const endWallMat=new THREE.MeshLambertMaterial({color:0xd2d6d0,emissive:0x323431,emissiveIntensity:.45});
  endWallMat.userData.campusSurfaceHint='paint';
  const silverFrame=new THREE.MeshLambertMaterial({color:0xe0e5e2,emissive:0x2b302e,emissiveIntensity:.34});
  silverFrame.userData.campusSurfaceHint='metal';
  const clearGlass=new THREE.MeshLambertMaterial({color:0xdaf0ee,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  clearGlass.userData.campusSurfaceHint='glass';
  const doorKickMat=new THREE.MeshLambertMaterial({color:0xcad0ce,emissive:0x242827,emissiveIntensity:.28});
  doorKickMat.userData.campusSurfaceHint='metal';
  const matGreen=new THREE.MeshLambertMaterial({color:0x214836,emissive:0x0b1c14,emissiveIntensity:.32});
  matGreen.userData.campusSurfaceHint='paint';
  const ez0=frontZ(endX)+.22,ezMid=-2.35,ez1=1.05;
  // 医务室右侧内廊平滑灰墙与嵌入式不锈钢消防栓箱（收束于前排单廊外缘 z=1.05，衔接花圃拐角）
  box('医务室内廊右侧实墙',endX,(floorY+ceilingY)/2,(ezMid+ez1)/2,.22,ceilingY-floorY,ez1-ezMid,endWallMat);
  box('医务室内廊右侧墙消防箱',endX-.12,floorY+1.38,-0.65,.06,.56,.42,silverFrame);
  box('医务室内廊消防箱玻璃面',endX-.155,floorY+1.38,-0.65,.01,.28,.22,new THREE.MeshLambertMaterial({color:0x3c4446}));
  // 左侧三台并排拉丝银灰金属安检门（位于 z=-11.85，避让 [24,-12.2]->[42,-10.5] 通道并清晰呈现在图一左侧前景）
  const gateDark=new THREE.MeshLambertMaterial({color:0x2c3234});
  const gateLed=new THREE.MeshBasicMaterial({color:0x88f2c8});
  for(const gx of [36.6,38.0,39.4]){
    const gz=-11.85;
    for(const dx of [-.42,.42])box('安检门银灰立柱',gx+dx,floorY+1.12,gz,.10,2.24,.56,silverFrame);
    box('安检门顶部门楣',gx,floorY+2.18,gz,.94,.18,.58,silverFrame);
    box('安检门顶灯条',gx,floorY+2.21,gz+.30,.54,.045,.02,gateLed);
    box('安检门内侧探测条',gx,floorY+1.12,gz-.25,.70,2.0,.04,gateDark);
  }
  // 医务室左前外缘银框明亮小窗隔断（沿外廊北侧曲线 z=-12.35，连接安检门区与医务室左壁且不阻挡 [42,-10.5] 通行点）
  box('医务室左侧隔断矮墙',40.6,floorY+.48,-12.35,2.8,.96,.18,endWallMat);
  box('医务室左侧隔断铝框',40.6,floorY+1.65,-12.35,2.8,.06,.14,silverFrame);
  for(const bx of [39.25,40.6,41.95])box('医务室左侧隔断竖框',bx,floorY+1.70,-12.35,.07,1.54,.12,silverFrame);
  const partGlass=new THREE.Mesh(new THREE.PlaneGeometry(2.68,1.46),clearGlass);
  partGlass.position.set(40.6,floorY+1.70,-12.35);partGlass.name='医务室左侧透明隔断玻璃';partGlass.userData.noDoorCut=true;hall.add(partGlass);
  // 医务室内部明亮诊室空间（x = 42.9 .. 49.4，含白墙、青绿地胶、天花灯管、三排药架与蓝色座椅）
  const clinicWallMat=new THREE.MeshLambertMaterial({color:0xf3f6f4,emissive:0x6e7471,emissiveIntensity:.75});
  clinicWallMat.userData.campusSurfaceHint='paint';
  const clinicFloorMat=new THREE.MeshLambertMaterial({color:0x4ab2b5,emissive:0x1b4648,emissiveIntensity:.42});
  clinicFloorMat.userData.campusSurfaceHint='tile';
  const clinicLightMat=new THREE.MeshBasicMaterial({color:0xfdfef9});
  const clinicChairMat=new THREE.MeshLambertMaterial({color:0x2278b8,emissive:0x0a253a,emissiveIntensity:.35});
  const shelfBoxPalette=[0xf5f8f6,0xd4ece6,0xcce0f0,0xebe2d0,0xf0d6ce].map(c=>new THREE.MeshLambertMaterial({color:c,emissive:0x222625,emissiveIntensity:.25}));
  const roomZ0=ez0,roomZ1=ezMid,roomZc=(roomZ0+roomZ1)/2,roomZW=roomZ1-roomZ0;
  box('医务室尽端后封墙',eastX-.12,(floorY+ceilingY)/2,(ez0+ez1)/2,.22,ceilingY-floorY,ez1-ez0,clinicWallMat);
  box('医务室内部侧封墙',46.2,(floorY+ceilingY)/2,roomZ0-.10,6.8,ceilingY-floorY,.20,clinicWallMat);
  box('医务室内部南封墙',46.2,(floorY+ceilingY)/2,roomZ1+.10,6.8,ceilingY-floorY,.20,clinicWallMat);
  box('医务室青绿地胶地板',46.2,floorY+.01,roomZc,6.6,.02,roomZW,clinicFloorMat);
  box('医务室明亮白顶棚',46.2,ceilingY-.10,roomZc,6.6,.12,roomZW,clinicWallMat);
  for(const lx of [44.4,46.6,48.4])for(const lz of [roomZc-1.8,roomZc+1.6])box('医务室室内日光灯',lx,ceilingY-.18,lz,.16,.04,1.25,clinicLightMat);
  // 三组白色多层药品货架与医用箱盒
  for(const [rx,rz] of [[45.4,-7.5],[45.8,-4.2],[47.6,-6.2],[47.6,-3.6]]){
    for(const dz of [-.95,.95])for(const dx of [-.18,.18])box('医务室药架立柱',rx+dx,floorY+1.05,rz+dz,.04,2.10,.04,silverFrame);
    for(let lvl=0;lvl<4;lvl++){
      const sy=floorY+.36+lvl*.48;
      box('医务室药架层板',rx,sy,rz,.42,.03,1.94,clinicWallMat);
      for(let b=0;b<5;b++)box('医务室药品盒',rx,sy+.11,rz-.74+b*.36,.28,.19,.24,shelfBoxPalette[(lvl+b)%shelfBoxPalette.length]);
    }
  }
  // 门内左侧蓝色诊室座椅
  box('医务室蓝色座椅座面',44.2,floorY+.44,-5.4,.42,.06,.42,clinicChairMat);
  box('医务室蓝色座椅靠背',44.38,floorY+.68,-5.4,.06,.44,.40,clinicChairMat);
  box('医务室蓝色座椅底座',44.2,floorY+.22,-5.4,.08,.40,.08,silverFrame);
  // 1) 左侧墙面、暗红展板与转角明亮铝框边窗（ez0=-10.80 .. -7.65）
  const alcW=2.10,alcZ=ez0+alcW/2;
  box('医务室左侧整面背景暗墙',endX+.16,(floorY+ceilingY)/2,alcZ,.18,ceilingY-floorY,alcW,endWallMat);
  box('柱廊尽端红色展板',endX-.02,floorY+.74,ez0+1.05,.06,1.42,1.82,new THREE.MeshLambertMaterial({color:0x682426,emissive:0x240a0b,emissiveIntensity:.35}));
  // 展板与窄竖窗之间的明亮铝框边窗及立柱蓝牌（图一安检门右侧可见亮窗）
  const sideWinZ=ez0+2.62;
  box('医务室左翼亮窗下墙',endX,floorY+.48,sideWinZ,.18,.96,.98,endWallMat);
  box('医务室左翼亮窗铝框',endX-.04,floorY+1.74,sideWinZ,.06,1.60,.94,silverFrame);
  const sideWinGlass=new THREE.Mesh(new THREE.PlaneGeometry(.88,1.52),clearGlass);
  sideWinGlass.position.set(endX-.01,floorY+1.74,sideWinZ);sideWinGlass.rotation.y=-Math.PI/2;sideWinGlass.name='医务室左翼透明亮窗';sideWinGlass.userData.noDoorCut=true;hall.add(sideWinGlass);
  const leftSign=new THREE.Mesh(new THREE.PlaneGeometry(.24,.42),new THREE.MeshLambertMaterial({color:0x164486,emissive:0x10284e,emissiveIntensity:.45}));
  leftSign.position.set(endX-.10,floorY+1.84,ez0+2.06);leftSign.rotation.y=-Math.PI/2;leftSign.name='医务室左墙蓝色门牌';leftSign.userData.noDoorCut=true;hall.add(leftSign);
  // 2) 展板右侧与医务室门之间的窄竖窗（z = -7.42）
  const narrowZ=ez0+3.38;
  box('医务室门左窄窗下墙',endX,floorY+.48,narrowZ,.18,.96,.48,endWallMat);
  box('医务室门左窄窗铝框',endX-.04,floorY+1.74,narrowZ,.06,1.60,.46,silverFrame);
  const narrowGlass=new THREE.Mesh(new THREE.PlaneGeometry(.40,1.52),clearGlass);
  narrowGlass.position.set(endX-.01,floorY+1.74,narrowZ);narrowGlass.rotation.y=-Math.PI/2;narrowGlass.name='医务室门左窄窗透明玻璃';narrowGlass.userData.noDoorCut=true;hall.add(narrowGlass);
  // 3) 走廊正中：医务室双扇透明玻璃门 + 上亮窗 + 墨绿防滑地垫（透出明亮药柜与青绿地板）
  const doorW=1.68,doorZ=ez0+4.50,doorH=2.72;
  box('医务室门上过梁白墙',endX,(floorY+doorH+ceilingY)/2,(ez0+2.10+ezMid)/2,.20,ceilingY-floorY-doorH,ezMid-(ez0+2.10),endWallMat);
  for(const dz of [-doorW/2,0,doorW/2])box('医务室铝门竖框',endX-.03,floorY+doorH/2,doorZ+dz,.07,doorH,.058,silverFrame);
  for(const dy of [.05,2.14,doorH-.03])box('医务室铝门横框',endX-.03,floorY+dy,doorZ,.07,.058,doorW+.05,silverFrame);
  box('医务室双门底边框',endX-.02,floorY+.09,doorZ,.05,.12,doorW-.08,doorKickMat);
  const infDoorGlass=new THREE.Mesh(new THREE.PlaneGeometry(doorW-.10,doorH-.22),clearGlass);
  infDoorGlass.position.set(endX-.01,floorY+doorH/2+.02,doorZ);infDoorGlass.rotation.y=-Math.PI/2;infDoorGlass.name='医务室双扇透明玻璃门';infDoorGlass.userData.noDoorCut=true;hall.add(infDoorGlass);
  for(const dz of [-.10,.10])box('医务室门拉手',endX-.07,floorY+1.06,doorZ+dz,.035,.34,.026,silverFrame);
  box('医务室门口墨绿地垫',endX-.28,floorY+.014,doorZ,.46,.022,doorW-.04,matGreen);
  // 4) 门右侧：窗下灰白实墙 + 四扇银灰铝框透明长窗 + 蓝底「医务室」门牌（透视室内白色药柜与灯光）
  const winZ0=doorZ+doorW/2+.04,winZ1=ezMid-.74,winW=winZ1-winZ0,winZc=(winZ0+winZ1)/2;
  box('柱廊尽端窗下白墙',endX,floorY+.48,(winZ0+ezMid)/2,.20,.96,ezMid-winZ0,endWallMat);
  box('医务室右侧门牌实墙垛',endX,floorY+1.82,(winZ1+ezMid)/2,.20,1.76,ezMid-winZ1,endWallMat);
  const winGlass=new THREE.Mesh(new THREE.PlaneGeometry(winW,1.70),clearGlass);
  winGlass.position.set(endX-.01,floorY+1.82,winZc);winGlass.rotation.y=-Math.PI/2;winGlass.name='医务室透明玻璃长窗';winGlass.userData.noDoorCut=true;hall.add(winGlass);
  for(let k=0;k<=4;k++)box('柱廊尽端白色窗框',endX-.04,floorY+1.82,winZ0+winW*k/4,.07,1.76,.052,silverFrame);
  for(const dy of [.96,2.14,2.68])box('医务室四格窗横框',endX-.04,floorY+dy,winZc,.07,.052,winW+.05,silverFrame);
  const clinicSignTex=makeTex(160,256,(g,w,h)=>{
    g.fillStyle='#143d7a';g.fillRect(0,0,w,h);g.strokeStyle='#f0f4f7';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);
    g.fillStyle='#ffffff';g.beginPath();g.arc(w/2,54,26,0,Math.PI*2);g.fill();
    g.fillStyle='#d12424';g.fillRect(w/2-15,48,30,12);g.fillRect(w/2-6,39,12,30);
    g.fillStyle='#ffffff';g.font='bold 35px "Microsoft YaHei"';g.textAlign='center';
    ['医','务','室'].forEach((ch,idx)=>g.fillText(ch,w/2,126+idx*42));
  });
  const clinicSign=new THREE.Mesh(new THREE.PlaneGeometry(.30,.48),new THREE.MeshLambertMaterial({map:clinicSignTex,emissive:0x183054,emissiveIntensity:.48}));
  clinicSign.position.set(endX-.11,floorY+1.86,winZ1+.24);clinicSign.rotation.y=-Math.PI/2;clinicSign.name='柱廊尽头医务室门牌';clinicSign.userData.noDoorCut=true;hall.add(clinicSign);

  // 横向双管荧光灯与悬吊球型监控摄像头（首盏灯与球机位于前景顶棚左中位置，对齐实拍）
  for(const x of [-8.2,.8,9.6,18.2,26.8,35.6]){
    const [zL,zR]=rows(x),z=(zL+zR)/2-.45;
    box('柱廊荧光灯灰色底座',x,ceilingY-.10,z,.18,.07,1.82,metal);
    const lightMat=new THREE.MeshLambertMaterial({color:0xf8f5e2,emissive:0x8a8468,emissiveIntensity:.56});
    box('柱廊长条荧光灯管',x,ceilingY-.15,z,.08,.04,1.68,lightMat);
  }
  const camZ=(rows(-8.0)[0]+rows(-8.0)[1])/2-.82;
  box('柱廊监控吊杆',-8.0,4.82,camZ,.035,.32,.035,dark);
  box('柱廊悬吊监控机身',-8.0,4.58,camZ,.17,.23,.17,white);
  const lens=new THREE.Mesh(new THREE.SphereGeometry(.068,10,8),dark);lens.position.set(-8.09,4.55,camZ);lens.name='柱廊监控黑色镜头';lens.userData.noDoorCut=true;hall.add(lens);
  // 右侧前景梁下木质广播音箱（对照实拍右上角细节）
  box('柱廊右侧壁挂广播音箱',-11.2,4.34,rows(-11.2)[1]-.32,.22,.32,.18,new THREE.MeshLambertMaterial({color:0x8c683a,emissive:0x261b0e,emissiveIntensity:.32}));

  // 每一个立柱内侧紧贴一座中式红木雕花格书法画屏（0间隙贴柱，高 2.12m 露出上方白柱与梁托；正面单幅宽卷，侧面双联竖屏）
  function makeColumnScreenTex(verses,plumColor,branchColor,dualPane=false){
    return makeRecipe(384,1024,(g,w,h)=>{
      g.fillStyle='#221310';g.fillRect(0,0,w,h);
      const drawPane=(px,pw)=>{
        g.fillStyle='#f7f6f0';g.fillRect(px,128,pw,h-244);
        g.fillStyle='#ecece5';g.fillRect(px,18,pw,96);
        g.strokeStyle='#221310';g.lineWidth=6;
        for(let lx=px;lx<px+pw-18;lx+=38){
          g.strokeRect(lx,18,Math.min(38,px+pw-lx),48);g.strokeRect(lx+8,28,20,26);g.strokeRect(lx,66,Math.min(38,px+pw-lx),48);
        }
        g.fillStyle='#e6e8e1';g.fillRect(px,h-100,pw,82);
        for(let lx=px;lx<px+pw-18;lx+=42){
          g.strokeRect(lx,h-100,Math.min(42,px+pw-lx),41);g.strokeRect(lx+10,h-90,20,18);g.strokeRect(lx,h-59,Math.min(42,px+pw-lx),41);
        }
      };
      if(dualPane){
        drawPane(16,166);drawPane(202,166);
        g.fillStyle='#1f2825';g.font='26px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
        Array.from(verses[0]).forEach((ch,r)=>g.fillText(ch,100,208+r*62));
        Array.from(verses[1]||'厚德载物').forEach((ch,r)=>g.fillText(ch,284,208+r*62));
      }else{
        drawPane(20,w-40);
        g.fillStyle='#1f2825';g.font='32px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
        verses.forEach((s,col)=>Array.from(s).forEach((ch,r)=>g.fillText(ch,256-col*84,206+r*64)));
      }
      g.strokeStyle=branchColor;g.lineWidth=3.8;
      g.beginPath();g.moveTo(30,h-144);g.bezierCurveTo(118,h-244,198,h-152,334,h-228);g.stroke();
      g.lineWidth=2.3;g.beginPath();g.moveTo(148,h-186);g.quadraticCurveTo(212,h-252,282,h-244);g.stroke();
      for(let i=0;i<20;i++){
        g.fillStyle=i%4===0?branchColor:plumColor;
        g.beginPath();g.ellipse(42+i*15.5,h-162-Math.sin(i*1.8)*32,11,5.8,i*.6,0,Math.PI*2);g.fill();
      }
    });
  }
  const leftPairs=[['有备无患','惟事事乃其有备'],['云海之浩荡','沧海之阔远'],['天行健自强','君子厚德载物']].map(v=>({
    front:new THREE.MeshLambertMaterial({map:makeColumnScreenTex(v,'#2b6e8e','#234457',false),emissive:0x2c2c29,emissiveIntensity:.42}),
    side:new THREE.MeshLambertMaterial({map:makeColumnScreenTex(v,'#2b6e8e','#234457',true),emissive:0x2c2c29,emissiveIntensity:.42})
  }));
  const rightPairs=[['敏而好学','不耻下问是以谓文'],['学而不思则罔','思而不学则殆'],['博学之审问之','慎思之明辨之']].map(v=>({
    front:new THREE.MeshLambertMaterial({map:makeColumnScreenTex(v,'#ae2b33','#3e2421',false),emissive:0x2c2c29,emissiveIntensity:.42}),
    side:new THREE.MeshLambertMaterial({map:makeColumnScreenTex(v,'#ae2b33','#3e2421',true),emissive:0x2c2c29,emissiveIntensity:.42})
  }));
  [...leftPairs,...rightPairs].forEach(({front,side})=>{front.userData.campusSurfaceHint=side.userData.campusSurfaceHint='paint';});

  const screenD=.64,screenW=.68,screenH=2.24;
  eastCols.forEach((x,idx)=>{
    for(const row of [0,1]){
      // 实拍左列第6根远端白柱无展架（仅斜靠红色扫把）；row=1 临内院柱列采用四面合围包柱红木花格书法画屏（对齐图四/图五）
      if(row===0&&idx===eastCols.length-1)continue;
      const zCol=rows(x)[row];
      const nextX=eastCols[Math.min(idx+1,eastCols.length-1)],prevX=eastCols[Math.max(idx-1,0)];
      const slope=(rows(nextX)[row]-rows(prevX)[row])/((nextX-prevX)||1),yaw=row===0?-Math.atan2(slope,1):0;
      const z=row===0?zCol+.29+.33:zCol;
      const wD=row===0?.54:screenD,wW=row===0?.66:screenW;
      const pair=row===0?leftPairs[idx%leftPairs.length]:rightPairs[idx%rightPairs.length];
      const mats=row===0?[pair.front,pair.front,rosewood,rosewood,pair.side,pair.side]:[pair.front,pair.front,rosewood,rosewood,pair.front,pair.front];
      const bodyMesh=new THREE.Mesh(new THREE.BoxGeometry(wD,screenH,wW),mats);
      bodyMesh.position.set(x,floorY+screenH/2,z);bodyMesh.rotation.y=yaw;
      bodyMesh.name='柱间书法展架白色画心';bodyMesh.userData.noDoorCut=true;hall.add(bodyMesh);
      const cap=box('书法展架上下边框',x,floorY+screenH+.022,z,wD+.03,.045,wW+.03,rosewood);cap.rotation.y=yaw;
      const plinth=box('书法展架短支脚',x,floorY+.03,z,wD+.03,.06,wW+.03,rosewood);plinth.rotation.y=yaw;
    }
  });

  // 柱子与柱子之间由连续花岗岩石椅（石条长凳）首尾相接，row=1 居中连接四面包柱书法方柱（对齐图四/图五）
  // 高度设为 0.37m（<= 0.40m 跨步阈值），保证真实物理碰撞可踏上跨越，且不阻断绕柱检测
  const benchTopMat=new THREE.MeshLambertMaterial({color:0xc4c8c2,emissive:0x2b2c29,emissiveIntensity:.36});
  const benchLegMat=new THREE.MeshLambertMaterial({color:0xd4d7d1,emissive:0x30322e,emissiveIntensity:.38});
  benchTopMat.userData.campusSurfaceHint='polishedStone';
  benchLegMat.userData.campusSurfaceHint='concrete';
  const benchSpans=[[-13.65,eastCols[0],[0,1]],...eastCols.slice(0,-1).map((x,i)=>[x,eastCols[i+1],[0,1]])];
  benchSpans.forEach(([xa,xb,rowList])=>{
    rowList.forEach(row=>{
      const za=row===0?rows(xa)[0]+.26:rows(xa)[1];
      const zb=row===0?rows(xb)[0]+.26:rows(xb)[1];
      const xm=(xa+xb)/2,zm=(za+zb)/2,fullDist=Math.hypot(xb-xa,zb-za),len=fullDist-.66;
      if(len<=.4)return;
      const yaw=-Math.atan2(zb-za,xb-xa),tx=Math.cos(yaw),tz=-Math.sin(yaw);
      const seat=box('柱廊外侧石条长凳座板',xm,floorY+.34,zm,len,.06,.38,benchTopMat);seat.rotation.y=yaw;
      const legOffsets=len>4.5?[-len*.34,0,len*.34]:[-len*.30,len*.30];
      legOffsets.forEach(du=>{
        const lx=xm+tx*du,lz=zm+tz*du;
        // 弧腰厚实花岗岩石墩支脚（上下宽座、中部收腰）
        const footB=box('柱廊外侧石条长凳支脚',lx,floorY+.045,lz,.18,.09,.36,benchLegMat);footB.rotation.y=yaw;
        const waist=box('柱廊外侧石条长凳支脚',lx,floorY+.175,lz,.13,.17,.28,benchLegMat);waist.rotation.y=yaw;
        const footT=box('柱廊外侧石条长凳支脚',lx,floorY+.29,lz,.18,.06,.35,benchLegMat);footT.rotation.y=yaw;
      });
    });
  });

  // 上方多道细钢丝密集悬挂五彩高考祈福卡片、拍立得连串照片与长丝穗（单网格合批零碰撞阻塞）
  const cardAtlas=makeRecipe(1024,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    const palettes=[
      ['#cc2929','#fae094','#3a100e'],['#f4e5ca','#9e2f24','#2f1d15'],['#f7cad3','#8c283e','#361820'],['#d2ebd9','#2b6347','#1a3528'],
      ['#fde498','#a63622','#3d2112'],['#d2e2f6','#294f84','#1a2c46'],['#dc4333','#fff0ae','#3f1610'],['#f6f2e8','#6b2a25','#28201a']
    ];
    for(let i=0;i<8;i++){
      const x=i*128+18,cw=92;
      g.strokeStyle='#8e2620';g.lineWidth=3;g.beginPath();g.moveTo(x+cw/2,0);g.lineTo(x+cw/2,42);g.stroke();
      if(i===1||i===5){
        // 拍立得竖串连挂小照片（对照实拍右前与中路多串白边拍立得照片）
        for(let p=0;p<3;p++){
          const py=36+p*94;
          g.fillStyle='#fbfaf6';g.fillRect(x+8,py,cw-16,86);
          g.fillStyle=['#4c3d38','#384954','#5a433c'][(i+p)%3];g.fillRect(x+14,py+7,cw-28,58);
          g.fillStyle='#e8cbb8';g.beginPath();g.arc(x+cw/2+(p-1)*6,py+28,11,0,Math.PI*2);g.fill();
          g.fillStyle='#9c3430';g.fillRect(x+cw/2-12,py+40,24,22);
        }
      }else{
        const cardH=i%2===0?264:228;
        g.fillStyle=palettes[i][0];g.fillRect(x+4,38,cw-8,cardH);
        g.strokeStyle=palettes[i][1];g.lineWidth=3.5;g.strokeRect(x+9,44,cw-18,cardH-12);
        // 竖排手写毛笔字迹感细长笔触
        g.strokeStyle=palettes[i][2];g.lineWidth=2.6;
        for(let c=0;c<2;c++)for(let r=0;r<7;r++){
          const bx=x+30+c*28,by=62+r*28;if(by>34+cardH-22)continue;
          g.beginPath();g.moveTo(bx-5,by);g.lineTo(bx+6,by+(r%2)*3-1);g.moveTo(bx,by-4);g.lineTo(bx+(c-.5)*3,by+8);g.stroke();
        }
      }
      const knotY=i===1||i===5?326:(i%2===0?310:274);
      g.fillStyle='#e8cb62';g.beginPath();g.arc(x+cw/2,knotY,7,0,Math.PI*2);g.fill();
      g.strokeStyle=['#cf2424','#247864','#de9620','#c43456','#8e2b48'][i%5];g.lineWidth=6.5;
      g.beginPath();g.moveTo(x+cw/2,knotY+5);g.lineTo(x+cw/2-4,knotY+165);g.moveTo(x+cw/2,knotY+5);g.lineTo(x+cw/2+4,knotY+165);g.stroke();
    }
  });
  const wireMat=new THREE.LineBasicMaterial({color:0x585c57});
  const wirePts=[],cp=[],cn=[],cuv=[],cix=[];
  let cSeed=61823;const cRand=()=>{cSeed=(Math.imul(cSeed,1664525)+1013904223)>>>0;return cSeed/4294967296;};
  for(let wx=-10.74;wx<=39.4;wx+=1.11){
    const [zL,zR]=rows(wx),wz0=zL+.43,wz1=zR-.43,wy=4.33+((Math.round(wx*10)%3)*.031);
    const cord=t=>new THREE.Vector3(wx,wy+.23-Math.sin(Math.PI*t)*.105,wz0+(wz1-wz0)*t);
    for(let k=0;k<8;k++)wirePts.push(cord(k/8),cord((k+1)/8));
    for(let t=0.03;t<=0.97;t+=.027){
      const cz=wz0+(wz1-wz0)*t+(cRand()-.5)*.08;
      const sag=Math.sin(Math.PI*t)*.105;
      const cx=wx+(cRand()-.5)*.012,hh=.181*(.60+cRand()*.96),cy=wy+.23-sag-hh;
      const ry=(cRand()-.5)*2.35,hw=.060*(.80+cRand()*.44);
      const k=Math.floor(cRand()*8),u0=k/8,u1=(k+1)/8;
      const dx=Math.cos(ry)*hw,dz=-Math.sin(ry)*hw,nx=Math.sin(ry),nz=Math.cos(ry);
      const baseIdx=cp.length/3;
      cp.push(cx-dx,cy-hh,cz-dz, cx+dx,cy-hh,cz+dz, cx+dx,cy+hh,cz+dz, cx-dx,cy+hh,cz-dz);
      for(let q=0;q<4;q++)cn.push(nx,.18,nz);
      cuv.push(u0,0, u1,0, u1,1, u0,1);
      cix.push(baseIdx,baseIdx+1,baseIdx+2, baseIdx,baseIdx+2,baseIdx+3);
    }
  }
  const wires=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wirePts),wireMat);
  wires.name='高三柱廊祈福细钢丝';hall.add(wires);
  const cardGeo=new THREE.BufferGeometry();
  cardGeo.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));
  cardGeo.setAttribute('normal',new THREE.Float32BufferAttribute(cn,3));
  cardGeo.setAttribute('uv',new THREE.Float32BufferAttribute(cuv,2));
  cardGeo.setIndex(cix);cardGeo.computeBoundingBox();cardGeo.computeBoundingSphere();
  const cardMat=new THREE.MeshLambertMaterial({map:cardAtlas,alphaTest:.32,side:THREE.DoubleSide,emissive:0x48382e,emissiveIntensity:.60});
  cardMat.userData.campusSurfaceHint='paint';
  const cards=new THREE.Mesh(cardGeo,cardMat);
  cards.name='高三柱廊祈福挂牌扇形叶片';cards.userData.noDoorCut=true;hall.add(cards);

  // 高三首层中央通廊（面向操场方向）：左右两侧各 3 根对齐入口红柱的方柱与贴柱书法画屏、无拉伸白灰阶梯吊顶、双监控、LED灯带及 6 座写实青铜胸像
  const smoothCeilingMat=new THREE.MeshLambertMaterial({color:0xf4f4ef,emissive:0x60605b,emissiveIntensity:.84});
  smoothCeilingMat.userData.campusSurfaceHint='paint';
  const smoothBeamMat=new THREE.MeshLambertMaterial({color:0xeeede8,emissive:0x4e4e4a,emissiveIntensity:.72});
  smoothBeamMat.userData.campusSurfaceHint='paint';
  const hallLeftX=-22.35,hallRightX=-13.65;
  const hallLeftCols=[-6.8,-10.6,-14.4];
  const hallRightCols=[-3.45,-8.64,-12.8];
  function addHallColumnAndScreen(cx,cz,inwardSign,pair){
    const col=box('高三中央通廊方柱',cx,(floorY+ceilingY)/2,cz,.54,ceilingY-floorY,.58,smoothBeamMat);
    col.userData.structuralColumn={x:cx,z:cz,row:inwardSign>0?0:1,width:.54};
    box('柱脚浅灰踢脚',cx,floorY+.08,cz,.57,.16,.61,base);
    box('方柱顶端梁托',cx,ceilingY-.24,cz,.64,.26,.68,smoothBeamMat);
    const bodyMesh=new THREE.Mesh(new THREE.BoxGeometry(.64,screenH,.68),[pair.front,pair.front,rosewood,rosewood,pair.front,pair.front]);
    bodyMesh.position.set(cx,floorY+screenH/2,cz);
    bodyMesh.name='中央通廊贴柱书法画屏';bodyMesh.userData.noDoorCut=true;hall.add(bodyMesh);
    box('书法展架上下边框',cx,floorY+screenH+.022,cz,.67,.045,.71,rosewood);
    box('书法展架短支脚',cx,floorY+.03,cz,.67,.06,.71,rosewood);
  }
  hallLeftCols.forEach((cz,idx)=>addHallColumnAndScreen(hallLeftX,cz,+1,leftPairs[idx%leftPairs.length]));
  hallRightCols.forEach((cz,idx)=>addHallColumnAndScreen(hallRightX,cz,-1,rightPairs[idx%rightPairs.length]));
  for(const [cx,zList] of [[hallLeftX,[...hallLeftCols,-18.0]],[hallRightX,[...hallRightCols,-18.0]]]){
    for(let i=1;i<zList.length;i++){
      const beam=campusBeam(hall,'中央通廊纵向连续梁',[cx,ceilingY-.21,zList[i-1]],[cx,ceilingY-.21,zList[i]],.42,smoothBeamMat);
      beam.userData.noDoorCut=true;
    }
  }
  // 无拉伸白灰阶梯吊顶（中间内凹高区 + 两侧跌级压低顶板 + 横向纵梁 + 长条LED灯 + 双联监控）
  const ledStripMat=new THREE.MeshBasicMaterial({color:0xfdfef8});
  for(const sideX of [hallLeftX-.25,hallRightX+.25]){
    box('中央通廊侧翼跌级顶板',sideX,ceilingY-.12,-10.2,2.8,.16,14.8,smoothCeilingMat);
  }
  for(const bz of [-5.5,-9.5,-13.5,-16.8]){
    box('中央通廊阶梯横梁',E.centerX,ceilingY-.24,bz,9.4,.40,.42,smoothBeamMat);
  }
  for(const cz of [-7.5,-11.5,-15.1]){
    box('中央通廊阶梯中段顶板',E.centerX,ceilingY-.08,cz,4.2,.12,2.6,smoothCeilingMat);
  }
  for(const lx of [hallLeftX-1.15,hallRightX+1.15]){
    for(const lz of [-5.8,-10.8,-15.0])box('中央通廊侧翼LED灯管',lx,ceilingY-.22,lz,.12,.05,1.50,ledStripMat);
  }
  for(const lz of [-7.5,-12.5])box('中央通廊中轴LED灯管',E.centerX,ceilingY-.15,lz,1.25,.05,.12,ledStripMat);
  // 西翼走廊背景红白校园宣传展板（实拍图2/3左侧远端可见红底白框展板）
  const westBoardTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#962028';g.fillRect(0,0,w,h);
    g.strokeStyle='#e8ece8';g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);
    g.fillStyle='#f6f6f2';g.fillRect(26,56,140,168);g.fillRect(184,56,144,168);g.fillRect(346,56,140,168);
    g.fillStyle='#f4da88';g.font='bold 28px "Microsoft YaHei"';g.textAlign='center';g.fillText('光荣榜 · 卓越风采',w/2,36);
    g.fillStyle='#3b4a54';for(let c=0;c<3;c++)for(let r=0;r<4;r++)g.fillRect(42+c*158,74+r*36,108,22);
  });
  box('西翼走廊宣传展板背板',-27.5,floorY+1.35,-8.8,.16,1.65,3.8,rosewood);
  const westBoard=new THREE.Mesh(new THREE.PlaneGeometry(3.65,1.50),new THREE.MeshLambertMaterial({map:westBoardTex,emissive:0x2a0b0d,emissiveIntensity:.35}));
  westBoard.position.set(-27.41,floorY+1.35,-8.8);westBoard.rotation.y=Math.PI/2;westBoard.name='西翼走廊宣传展板';westBoard.userData.noDoorCut=true;hall.add(westBoard);
  // 入口中轴右侧（-X 侧 z=-2..+12）立式蓝屏电子导览屏与连排校园宣传栏（对照图二右前景、图三左侧与图一中景）
  const kioskTex=makeTex(192,384,(g,w,h)=>{
    g.fillStyle='#103362';g.fillRect(0,0,w,h);
    g.fillStyle='#2a78c4';g.fillRect(14,22,w-28,h-92);
    g.fillStyle='#dceeff';g.font='bold 24px "Microsoft YaHei"';g.textAlign='center';
    g.fillText('校园文化导览',w/2,64);
    for(let r=0;r<7;r++){g.fillStyle='rgba(240,248,255,0.72)';g.fillRect(28,96+r*32,w-56,14);}
  });
  box('中央通廊立式电子屏底座',-21.65,floorY+.18,-4.6,.46,.36,.68,dark);
  box('中央通廊立式电子屏机身',-21.65,floorY+1.16,-4.6,.14,1.60,.62,dark);
  const kioskScreen=new THREE.Mesh(new THREE.PlaneGeometry(.52,1.24),new THREE.MeshBasicMaterial({map:kioskTex}));
  kioskScreen.position.set(-21.57,floorY+1.26,-4.6);kioskScreen.rotation.y=Math.PI/2;kioskScreen.name='中央通廊电子显示屏';kioskScreen.userData.noDoorCut=true;hall.add(kioskScreen);
  const yellowBoardTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#e8dc9e';g.fillRect(0,0,w,h);
    g.strokeStyle='#b8c0c4';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
    g.fillStyle='#8c1f24';g.fillRect(16,14,w-32,40);
    g.fillStyle='#f6df8c';g.font='bold 24px "Microsoft YaHei"';g.textAlign='center';
    g.fillText('细致精细创辉煌 · 高三风采栏',w/2,42);
    g.fillStyle='#f6f2df';g.fillRect(24,68,220,162);g.fillRect(268,68,220,162);
    g.fillStyle='#2e4c6d';for(let r=0;r<5;r++)g.fillRect(40,86+r*26,184-(r%2)*28,12);
    g.fillStyle='#3c5a74';g.fillRect(288,88,180,76);g.fillRect(288,176,180,38);
  });
  const yellowBoardMat=new THREE.MeshLambertMaterial({map:yellowBoardTex,emissive:0x6e5a2a,emissiveIntensity:.65});
  // 梯厅门边的两跨展板由楼梯间生成。
  for(const bz of [-1.6,4.94]){
    box('中央连廊西侧宣传栏框',-22.15,floorY+1.36,bz,.14,1.66,3.4,metal);
    for(const dz of [-1.35,1.35])box('中央连廊宣传栏支脚',-22.15,floorY+.28,bz+dz,.10,.56,.08,metal);
    const yb=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.48),yellowBoardMat);
    yb.position.set(-22.07,floorY+1.36,bz);yb.rotation.y=Math.PI/2;yb.name='中央连廊西侧校园宣传栏';yb.userData.noDoorCut=true;hall.add(yb);
  }
  const camBodyMat=new THREE.MeshLambertMaterial({color:0x25282a});
  for(const dx of [-.18,.18]){
    const camMount=box('通廊监控支架',E.centerX-.95+dx,ceilingY-.52,-5.5,.05,.16,.05,camBodyMat);camMount.userData.noDoorCut=true;
    const camLens=new THREE.Mesh(new THREE.CylinderGeometry(.052,.064,.16,12),camBodyMat);
    camLens.rotation.x=Math.PI/2+.30;camLens.position.set(E.centerX-.95+dx,ceilingY-.60,-5.56);camLens.name='通廊监控摄像头';camLens.userData.noDoorCut=true;hall.add(camLens);
  }
  // 左右两侧 6 座写实名人青铜胸像与花岗岩铭文碑座（无外框直接刻字，多面体雕塑头部/衣领/发冠）
  const granitePedTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#c9c3b9';g.fillRect(0,0,w,h);
    speckle(g,w,h,3600,0.06,false);speckle(g,w,h,2400,0.05,true);
  });
  const pedestalStone=new THREE.MeshLambertMaterial({map:granitePedTex,emissive:0x22201d,emissiveIntensity:.24});
  pedestalStone.userData.campusSurfaceHint='concrete';
  const bronzeMat=new THREE.MeshLambertMaterial({color:0x4a4139,emissive:0x100d0b,emissiveIntensity:.24});
  bronzeMat.userData.campusSurfaceHint='metal';
  function makeBustPlaqueTex(cn,en,years,role){
    return makeTex(256,256,(g,w,h)=>{
      g.fillStyle='#c9c3b9';g.fillRect(0,0,w,h);
      speckle(g,w,h,2600,0.055,false);speckle(g,w,h,1800,0.045,true);
      g.textAlign='center';g.textBaseline='middle';
      for(const [ox,oy,col] of [[1.2,1.4,'rgba(255,252,245,0.28)'],[0,0,'#272421']]){
        g.fillStyle=col;
        g.font='bold 44px KaiTi, "Microsoft YaHei", serif';g.fillText(cn,w/2+ox,66+oy);
        g.font='bold 21px Georgia, serif';g.fillText(en,w/2+ox,118+oy);
        g.font='20px Georgia, serif';g.fillText(years,w/2+ox,152+oy);
        g.font='22px "Microsoft YaHei", SimHei, sans-serif';g.fillText(role,w/2+ox,194+oy);
      }
    });
  }
  const bustSoclePts=[[0,0],[.15,0],[.15,.03],[.125,.045],[.095,.075],[.115,.11],[.135,.135],[0,.135]].map(([r,y])=>new THREE.Vector2(r,y));
  const bustSocleGeo=new THREE.LatheGeometry(bustSoclePts,20);
  function makeSculptedHeadGeo(){
    const geo=new THREE.SphereGeometry(.122,22,18);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      let vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i);
      const ny=vy/.122,nz=vz/.122,nx=vx/.122;
      vy*=1.22;vx*=1.04;vz*=.94;
      if(nx>0.2){
        if(ny>.12&&ny<.42)vx+=.014*Math.cos(nz*2.4); // 眉弓与眼窝微雕
        if(ny>-.18&&ny<.20&&Math.abs(nz)<.22)vx+=.034*(1-Math.abs(nz)/.22)*Math.cos((ny-.01)*5.5); // 鼻梁与鼻尖
        if(ny>-.34&&ny<-.10&&Math.abs(nz)<.26)vx+=.011*(1-Math.abs(nz)/.26); // 唇部微隆
        if(ny<-.42){vx+=.016*(1-Math.abs(nz)*.9);vz*=.82;} // 下颌与下巴收束
      }
      pos.setXYZ(i,vx,vy,vz);
    }
    geo.computeVertexNormals();return geo;
  }
  const sharedHeadGeo=makeSculptedHeadGeo();
  function addBustStatue(x,z,facingSign,cn,en,years,role,style){
    const pedH=1.26,yaw=facingSign>0?Math.PI/2:-Math.PI/2;
    box('石像花岗岩底阶',x,floorY+.09,z,.84,.18,.84,pedestalStone);
    box('石像花岗岩二阶',x,floorY+.225,z,.74,.09,.74,pedestalStone);
    box('石像花岗岩斜腰台',x,floorY+.295,z,.68,.05,.68,pedestalStone);
    box('石像花岗岩碑身',x,floorY+.71,z,.64,.78,.64,pedestalStone);
    box('石像花岗岩颈檐',x,floorY+1.125,z,.71,.05,.71,pedestalStone);
    box('石像花岗岩顶檐',x,floorY+1.175,z,.78,.05,.78,pedestalStone);
    box('石像花岗岩冠台',x,floorY+1.23,z,.82,.06,.82,pedestalStone);
    const plaque=new THREE.Mesh(new THREE.PlaneGeometry(.62,.74),new THREE.MeshLambertMaterial({map:makeBustPlaqueTex(cn,en,years,role)}));
    plaque.position.set(x+facingSign*.322,floorY+.71,z);plaque.rotation.y=yaw;
    plaque.name='石像碑座铭文·'+cn;plaque.userData.noDoorCut=true;hall.add(plaque);
    const g=new THREE.Group();g.name='名人青铜胸像·'+cn;
    g.position.set(x,floorY+pedH,z);g.rotation.y=facingSign>0?0:Math.PI;
    const socle=new THREE.Mesh(bustSocleGeo,bronzeMat);g.add(socle);
    // 古典半身胸像轮廓：收敛腰身、圆润斜肩、衣领前襟与圆雕头部发冠
    const chest=new THREE.Mesh(new THREE.CylinderGeometry(.195,.115,.22,20),bronzeMat);chest.scale.set(.70,1,1.28);chest.position.set(0,.245,0);g.add(chest);
    const shoulders=new THREE.Mesh(new THREE.SphereGeometry(.205,20,14),bronzeMat);shoulders.scale.set(.68,.44,1.26);shoulders.position.set(-.005,.325,0);g.add(shoulders);
    const collar=new THREE.Mesh(new THREE.TorusGeometry(.082,.024,10,18),bronzeMat);collar.rotation.x=Math.PI/2;collar.scale.set(1.1,1.15,1);collar.position.set(.005,.385,0);g.add(collar);
    for(const sz of [-1,1]){
      const lapel=new THREE.Mesh(new THREE.BoxGeometry(.034,.155,.044),bronzeMat);
      lapel.position.set(.105,.29,sz*.052);lapel.rotation.set(sz*.32,.14,-.16);g.add(lapel);
    }
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.056,.074,.13,16),bronzeMat);neck.position.set(-.004,.435,0);neck.rotation.z=-.08;g.add(neck);
    const head=new THREE.Mesh(sharedHeadGeo,bronzeMat);head.position.set(.018,.565,0);g.add(head);
    for(const sz of [-1,1]){
      const ear=new THREE.Mesh(new THREE.SphereGeometry(.020,8,8),bronzeMat);ear.scale.set(.42,1.15,.60);ear.position.set(-.005,.56,sz*.114);g.add(ear);
    }
    const craniumHair=new THREE.Mesh(new THREE.SphereGeometry(.120,18,14),bronzeMat);
    craniumHair.scale.set(style==='wavy'?1.08:1.01,style==='bun'?1.02:.98,style==='wavy'?1.08:.98);
    craniumHair.position.set(-.006,.588,0);g.add(craniumHair);
    if(style==='wavy'){
      const backMane=new THREE.Mesh(new THREE.SphereGeometry(.115,16,12),bronzeMat);
      backMane.scale.set(.86,1.24,1.16);backMane.position.set(-.042,.525,0);g.add(backMane);
      for(const sz of [-1,1]){
        const sideWave=new THREE.Mesh(new THREE.SphereGeometry(.058,12,10),bronzeMat);
        sideWave.scale.set(.85,1.55,.72);sideWave.position.set(-.025,.50,sz*.096);g.add(sideWave);
      }
      if(cn.includes('爱因斯坦')){
        const stache=new THREE.Mesh(new THREE.BoxGeometry(.026,.018,.070),bronzeMat);stache.position.set(.136,.520,0);g.add(stache);
      }
    }else if(style==='bun'){
      const bun=new THREE.Mesh(new THREE.SphereGeometry(.052,12,10),bronzeMat);bun.position.set(-.126,.575,0);g.add(bun);
    }else if(style==='beard'){
      const beard=new THREE.Mesh(new THREE.ConeGeometry(.062,.145,14),bronzeMat);beard.rotation.set(0,0,Math.PI-.18);beard.position.set(.078,.445,0);g.add(beard);
      if(cn.includes('祖冲之')){
        const topknot=new THREE.Mesh(new THREE.CylinderGeometry(.032,.038,.070,12),bronzeMat);topknot.position.set(-.025,.720,0);g.add(topknot);
      }
    }
    g.traverse(c=>{if(c.isMesh)c.userData.noDoorCut=true;});
    hall.add(g);
  }
  const bustSpecs=[
    [-21.25,-5.9,+1,'钱学森','Qian Xuesen','1911-2009','中国航天之父','neat'],
    [-21.25,-9.7,+1,'爱因斯坦','Albert Einstein','1879-1955','理论物理学家','wavy'],
    [-21.25,-13.5,+1,'祖冲之','Zu Chongzhi','429-500','中国古代数学家','beard'],
    [-14.75,-7.3,-1,'牛  顿','Isaac Newton','1642-1727','英国物理学家','wavy'],
    [-14.75,-10.8,-1,'居里夫人','Marie Curie','1867-1934','物理学家、化学家','bun'],
    [-14.75,-14.3,-1,'达尔文','Charles Darwin','1809-1882','英国博物学家','beard']
  ];
  bustSpecs.forEach(s=>addBustStatue(...s));

  batchStaticBoxes(hall);
}
