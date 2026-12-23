/* 新航拍补齐高三楼后院：前排主楼、等高中间楼、后方最高综合楼依次排列。 */
{
  const group = new THREE.Group(); group.name = '高三楼后院及综合楼';
  group.position.set(SENIOR_SCHOOL.x, 0, SENIOR_SCHOOL.z); group.rotation.y = SENIOR_SCHOOL.angle; scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xece9df });
  const red = new THREE.MeshLambertMaterial({ color: 0xa76e62 });
  const roof = new THREE.MeshLambertMaterial({ color: 0xa5a89f });
  const dark = new THREE.MeshLambertMaterial({ color: 0x52646b });
  // 前排高三楼之后还有一栋等高的七层楼，再后方才是红色梯塔最高楼。
  const R = SENIOR_REAR_LAYOUT, S = SENIOR_SCHOOL;
  const midX0 = -49.5, midX1 = 54.0, midW = midX1 - midX0, midCX = (midX0 + midX1) / 2;
  const middleFront = new THREE.MeshLambertMaterial({ map: campusWindows(S.floors-1,24) });
  const middleSide = new THREE.MeshLambertMaterial({ map: campusWindows(S.floors-1,5) });
  const midUpperH = R.middleHeight - 5.05;
  campusBox(group,'高三后排同高度七层中间楼',midCX,5.05+midUpperH/2,R.middleZ+1.1,midW,midUpperH,R.middleDepth-2.2,
    [middleSide,middleSide,white,white,middleFront,middleFront]);
  campusBox(group,'中间楼灰色平屋面',midCX,R.middleHeight+0.18,R.middleZ,midW+0.4,0.36,R.middleDepth+0.4,roof);
  [-1,1].forEach(sign=>{
    campusBox(group,'中间楼红褐色屋顶檐口',midCX,R.middleHeight+0.6,R.middleZ+sign*(R.middleDepth/2+0.15),midW+0.5,0.5,0.25,red);
  });
  [midX0-0.15,midX1+0.15].forEach(ex=>campusBox(group,'中间楼端头屋顶檐口',ex,R.middleHeight+0.6,R.middleZ,0.25,0.5,R.middleDepth+0.5,red));
  for(let f=1;f<S.floors;f++) {
    const wy=5.05+(f-1)*midUpperH/6;
    [-1,1].forEach(side=>campusBox(group,'中间楼楼层浅色腰线',midCX,wy,R.middleZ+side*(R.middleDepth/2+0.03),midW+0.1,0.14,0.1,white));
  }
  [[-32,R.middleZ+2],[29,R.middleZ+1]].forEach(([x,z])=>
    campusBox(group,'中间楼屋面设备间',x,R.middleHeight+1,z,6,1.8,3.2,white));
  const eastReturnLength=R.rearZ-R.middleZ;
  campusBox(group,'中后两栋楼东侧连接翼台基',54,SENIOR_ENTRY.landingY/2,(R.middleZ+R.rearZ)/2,12,SENIOR_ENTRY.landingY,eastReturnLength,roof);
  // 图三：二排走廊尽头右转进入东侧连接翼一楼架空通道（一楼敞开，二层 5.05m 起建楼体）
  campusBox(group,'中后两栋楼东侧同层连接翼',54,(5.05+R.middleHeight)/2,(R.middleZ+R.rearZ)/2,12,R.middleHeight-5.05,eastReturnLength,
    new THREE.MeshLambertMaterial({map:campusWindows(S.floors-1,9)}));
  campusBox(group,'东侧连接翼一楼白灰顶板',54,4.95,(R.middleZ+R.rearZ)/2,12,0.2,eastReturnLength,white);
  for(let wz=R.middleZ+2.2;wz<R.rearZ-11;wz+=6.2)for(const wx of [48.2,58.8])
    campusBox(group,'东侧连接翼一楼灰白方柱',wx,(SENIOR_ENTRY.landingY+5.05)/2,wz,0.54,5.05-SENIOR_ENTRY.landingY,0.58,white);
  campusBox(group,'东侧连接翼一楼外侧实墙',59.9,(SENIOR_ENTRY.landingY+5.05)/2,(R.middleZ+R.rearZ)/2,0.2,5.05-SENIOR_ENTRY.landingY,eastReturnLength,white);
  campusBox(group,'中后楼东侧连接翼屋面',54,R.middleHeight+0.18,(R.middleZ+R.rearZ)/2,12.4,0.36,eastReturnLength+0.4,roof);


  const bodyLower = new THREE.MeshLambertMaterial({ map: campusWindows(3, 28) });
  const bodyUpper = new THREE.MeshLambertMaterial({ map: campusWindows(9, 32) });
  const rearW = 114, rearX = 1.5;
  campusBox(group, '后综合楼三层基座', rearX, 5.4, R.rearZ, rearW, 10.8, R.rearDepth, bodyLower);
  campusBox(group, '后综合楼上部九层', rearX, 27, R.rearZ, rearW, 32.4, R.rearDepth, bodyUpper);
  campusBox(group, '后综合楼水平分界线', rearX, 10.9, R.rearZ, rearW + 0.6, 0.28, R.rearDepth + 0.6, white);
  campusBox(group, '后综合楼灰色平屋面', rearX, 43.38, R.rearZ, rearW + 0.7, 0.36, R.rearDepth + 0.7, roof);
  [-R.rearDepth / 2 - 0.2, R.rearDepth / 2 + 0.2].forEach(dz => campusBox(group, '后楼红褐色檐口', rearX, 43.9, R.rearZ + dz, rearW + 1, 0.55, 0.25, red));
  [-30, 32].forEach(x => {
    campusBox(group, '后楼红褐色竖向梯塔', x, 22.2, R.rearZ - 1.2, 5.2, 44.4, R.rearDepth + 2.4, red);
    campusBox(group, '后楼梯塔高出屋面部分', x, 45.0, R.rearZ - 1.2, 5.2, 2.4, 9.2, red);
    for (let f = 0; f < 12; f++) campusBox(group, '梯塔小窗', x, 1.9 + f * 3.6, R.rearZ - R.rearDepth / 2 - 2.43, 1.1, 0.85, 0.05, dark);
  });
  // 对齐卫星图后楼南半侧浅卡其光伏棚格网
  const solarMat = new THREE.MeshLambertMaterial({ color: 0xcab993 });
  for (let gx = -46; gx <= 48; gx += 4.2) campusBox(group, '后楼屋顶光伏桁架梁', gx, 43.78, R.rearZ + 6.4, 0.32, 0.36, 9.6, solarMat);
  for (let gz = 2.0; gz <= 10.8; gz += 2.2) campusBox(group, '后楼屋顶光伏横条', rearX, 43.92, R.rearZ + gz, 98, 0.14, 0.32, solarMat);
  [[-1.8,7.0],[13.8,69.0]].forEach(([z0,z1])=>{
    campusBox(group,'后楼西侧七层侧翼台基',-57.3,SENIOR_ENTRY.landingY/2,(z0+z1)/2,10.4,SENIOR_ENTRY.landingY,z1-z0,roof);
    campusBox(group,'后楼西侧七层侧翼',-57.3,(SENIOR_ENTRY.landingY+S.height)/2,(z0+z1)/2,10.4,S.height-SENIOR_ENTRY.landingY,z1-z0,
      new THREE.MeshLambertMaterial({map:campusWindows(6,Math.max(3,Math.round((z1-z0)/4)))}));
  });

  // 下部紧贴临街四层连楼；上部沿原外墙封边，不在实墙内重复放扶手。
  for(const z of [7.225,14.275])
    campusBox(group,'临街端廊白色实墙',-55.57,19.76,z,6.82,10.78,.164,white);
  campusBox(group,'临街端廊上段白墙',-58.99,19.76,10.75,.19,10.78,7.02,white);
  campusBox(group, '西侧连接翼灰色屋面', -56, S.height+0.2, 34.6, 13.4, 0.4, 72.8, roof);
  campusBox(group, '后楼屋顶长设备间', rearX, 44.9, R.rearZ - 1.2, 54, 2.8, 7.6, white);
  for (let x = -48; x <= 48; x += 12) campusBox(group, '后楼屋顶小机座', x, 43.8, R.rearZ - 6.5, 2.2, 0.6, 2.4, white);
  // 东侧远处可见低层白色大屋顶。
  campusBox(group, '后方白色大屋顶基座', 92, 3.2, 65, 50, 6.4, 35, white);
  const v = [67,6.4,47.5, 117,6.4,47.5, 117,6.4,82.5, 67,6.4,82.5, 82,14.5,65, 102,14.5,65];
  const idx = [0,4,1, 1,4,5, 1,5,2, 2,5,3, 3,5,4, 3,4,0];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v,3)); geo.setIndex(idx); geo.computeVertexNormals();
  const hip = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xe3e7e2, side: THREE.DoubleSide }));
  hip.name = '后方白色四坡大屋顶'; group.add(hip);
  batchStaticBoxes(group);
}

/* 高三楼两栋等高楼之间为露天银杏内院，内侧是红砖栏板的逐层外廊。 */
const SENIOR_COURTYARD = { x0:-49.5,x1:49.5,z0:1.0,z1:20.6,
  groundY:SENIOR_ENTRY.landingY,floorH:(SENIOR_SCHOOL.height-5.05)/6,floors:SENIOR_SCHOOL.floors,height:SENIOR_SCHOOL.height,
  bridgeX0:-22.6,bridgeX1:-13.4,stairX0:-29.2,stairX1:-22.6,
  trees:[[-41,6.4,14.5],[-34.5,6.4,16.5],[-7,6.4,15.5],[8,6.4,18.5],[24,6.4,16.5],[39,6.4,15],
    [-40.5,15.0,16],[-34,15.0,14.5],[-6,15.0,18],[10,15.0,16],[25,15.0,17],[39,15.0,14]] };
{
  const C=SENIOR_COURTYARD,S=SENIOR_SCHOOL,R=SENIOR_REAR_LAYOUT;
  const courtY=C.groundY;
  const courtFloorY=f=>f===0?courtY:5.05+(f-1)*C.floorH;
  const group=new THREE.Group();group.name='高三楼露天银杏内院';
  group.position.set(S.x,0,S.z);group.rotation.y=S.angle;
  group.userData.layout={...C,openToSky:true,centralBuildings:0,connectedEnds:2};scene.add(group);
  const white=new THREE.MeshLambertMaterial({color:0xe8e7df,emissive:0x3a3a36,emissiveIntensity:.36});
  white.userData.campusSurfaceHint='paint';
  const galleryTileTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#9c9b93';g.fillRect(0,0,w,h);
    for(let r=0;r<2;r++)for(let c=0;c<2;c++){
      g.fillStyle=['#c8c6bd','#c3c1b8','#cac8bf','#c5c3ba'][(r*2+c)%4];
      g.fillRect(c*128+2,r*128+2,124,124);
    }
    speckle(g,w,h,900,0.035,false);
  },[1/1.2,1/1.2]);
  galleryTileTex.wrapS=galleryTileTex.wrapT=THREE.RepeatWrapping;
  const floorMat=new THREE.MeshLambertMaterial({map:galleryTileTex,emissive:0x363632,emissiveIntensity:.34});
  floorMat.userData.campusSurfaceHint='tile';
  const courtPavingTex=(typeof window!=='undefined'&&window.SENIOR_STONE_PAVING)||(function(){
    const t=makeTex(1024,1024,(g,w,h)=>{
      g.fillStyle='#797d7b';g.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=64){
        for(let x=-256;x<w;x+=256){
          const offset=(y/64%2)*128;
          const baseCol=['#838785','#7f8381','#868a88','#818583'][(y/64+x/256+9)%4];
          g.fillStyle=baseCol;g.fillRect(x+offset+1.5,y+1.5,253.0,61.0);
          g.fillStyle='rgba(255,255,255,0.022)';g.fillRect(x+offset+8,y+14,238,10);
          g.fillStyle='rgba(0,0,0,0.024)';g.fillRect(x+offset+14,y+40,220,8);
        }
      }
      speckle(g,w,h,3200,0.032,false);
    });
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/2.8,1/2.8);
    if(typeof window!=='undefined')window.SENIOR_STONE_PAVING=t;
    return t;
  })();
  const courtPavingMat=new THREE.MeshLambertMaterial({map:courtPavingTex});
  courtPavingMat.userData.campusSurfaceHint='tile';
  const dark=new THREE.MeshLambertMaterial({color:0x516166});
  const rail=new THREE.MeshLambertMaterial({color:0xb8c2bc});
  function makeTerrazzoTex(rep){
    const t=makeTex(256,256,(g,w,h)=>{
      g.fillStyle='#c8c3b4';g.fillRect(0,0,w,h);
      let tSeed=91427;const tr=()=>{tSeed=(Math.imul(tSeed,1664525)+1013904223)>>>0;return tSeed/4294967296;};
      const chipCols=['#4b4f46','#666a5f','#878a7e','#f0ece0','#575b51','#dfdacf','#3b3e37'];
      for(let i=0;i<1500;i++){
        g.fillStyle=chipCols[i%chipCols.length];
        const cx=tr()*w,cy=tr()*h,rx=2.0+tr()*4.2,ry=1.8+tr()*3.6,ang=tr()*Math.PI;
        g.beginPath();g.ellipse(cx,cy,rx,ry,ang,0,Math.PI*2);g.fill();
      }
    },rep);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  }
  const terrazzoMat=new THREE.MeshLambertMaterial({map:makeTerrazzoTex([110,1]),emissive:0x66635b,emissiveIntensity:.58});
  const terrazzoMatZ=new THREE.MeshLambertMaterial({map:makeTerrazzoTex([1,42]),emissive:0x78756c,emissiveIntensity:.68});
  terrazzoMat.userData.campusSurfaceHint='concrete';terrazzoMatZ.userData.campusSurfaceHint='concrete';
  const copingGlassMat=new THREE.MeshLambertMaterial({color:0xd8e2e6,transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide});
  function addGlassRail(parent,name,x,y,z,w,h,d){
    const m=campusBox(parent,name,x,y,z,w,h,d,copingGlassMat);
    m.castShadow=false;m.receiveShadow=false;
    const bar=campusBox(parent,name+'顶丝',x,y+h*0.5+0.015,z,w>d?w:0.028,0.024,d>w?d:0.028,rail);
    bar.castShadow=false;
    return m;
  }
  const brickTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#782a25';g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++)for(let col=-1;col<9;col++){
      const x=col*32+(row%2)*16,y=row*16;
      g.fillStyle=['#7c2c27','#712621','#84312b','#6b231f'][(row*3+col+12)%4];g.fillRect(x+1,y+1,30,14);
      g.strokeStyle='rgba(205,186,174,0.42)';g.lineWidth=0.6;g.strokeRect(x,y,32,16);
    }
    g.fillStyle='rgba(235,232,226,0.22)';
    for(let vx=0;vx<w;vx+=64)g.fillRect(vx,0,2,h);
  });
  function bricks(w,h){const map=brickTex.clone();map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(w/3.2,h/1.28);map.needsUpdate=true;
    return new THREE.MeshLambertMaterial({map});}
  const longBrick=bricks(99,0.84),endBrick=bricks(6.1,0.84);
  const stairFlutedTex=makeTex(128,128,(g,w,h)=>{
    g.fillStyle='#6b2a22';g.fillRect(0,0,w,h);
    for(let sx=0;sx<w;sx+=8){
      g.fillStyle=sx%16===0?'#7d362c':'#58211a';g.fillRect(sx,0,6,h);
      g.fillStyle='rgba(218,212,205,0.28)';g.fillRect(sx+6,0,2,h);
    }
  });
  const stairFlutedMat=new THREE.MeshLambertMaterial({map:stairFlutedTex});
  const parapetInnerWhite=new THREE.MeshLambertMaterial({color:0xf0efe9,emissive:0x484843,emissiveIntensity:.58});
  parapetInnerWhite.userData.campusSurfaceHint='paint';
  const warmCourtWinTex=(rows,cols)=>makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#e5e4dc';g.fillRect(0,0,w,h);
    const cw=w/cols,ch=h/rows;
    for(let r=0;r<rows;r++){
      const y=r*ch;
      g.fillStyle='#d2d1c8';g.fillRect(0,y+ch*0.84,w,ch*0.16);
      for(let c=0;c<cols;c++){
        const x=c*cw;
        const lit=((r*7+c*5)%3)!==0;
        g.fillStyle=lit?'#d9d2be':'#4b595e';
        g.fillRect(x+cw*0.10,y+ch*0.14,cw*0.80,ch*0.62);
        g.strokeStyle='#f2f2ec';g.lineWidth=2.2;
        g.strokeRect(x+cw*0.10,y+ch*0.14,cw*0.80,ch*0.62);
        g.fillStyle='#f2f2ec';
        g.fillRect(x+cw*0.49,y+ch*0.14,2.0,ch*0.62);
        g.fillRect(x+cw*0.10,y+ch*0.36,cw*0.80,1.8);
      }
    }
  });
  const windowsFrontMain=new THREE.MeshLambertMaterial({map:warmCourtWinTex(C.floors-1,22),emissive:0x32302a,emissiveIntensity:.38});
  const windowsFrontLowW=new THREE.MeshLambertMaterial({map:campusWindows(3,3)});
  const windowsFrontLowE=new THREE.MeshLambertMaterial({map:campusWindows(2,2)});
  const windowsMiddle=new THREE.MeshLambertMaterial({map:warmCourtWinTex(C.floors-1,25),emissive:0x32302a,emissiveIntensity:.38});
  const midX0=-49.5,midX1=54.0,midW=midX1-midX0,midCX=(midX0+midX1)/2;
  // 教室墙从二层 5.05m 起建，一楼保留通透全联通架空走廊直通银杏内院。
  [
    [(S.westX+S.eastX)/2,(C.height+5.05)/2,-1.785,S.eastX-S.westX,C.height-5.05,windowsFrontMain,false],
    [(-49.5+S.westX)/2,(14.4+5.05)/2,-1.785,S.westX+49.5,14.4-5.05,windowsFrontLowW,false],
    [(S.eastX+54)/2,(10.8+5.05)/2,-1.785,54-S.eastX,10.8-5.05,windowsFrontLowE,false],
    [midCX,(C.height+5.05)/2,23.185,midW,C.height-5.05,windowsMiddle,true]
  ].forEach(([wx,wy,wz,ww,wh,wmat,reverse])=>{
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(ww,wh),wmat);
    mesh.position.set(wx,wy,wz);if(reverse)mesh.rotation.y=Math.PI;
    mesh.name='银杏内院教室窗门后墙';group.add(mesh);
  });
  for(let f=0;f<C.floors;f++){
    const y=courtFloorY(f);
    [[-0.45,0.85],[21.95,20.65]].forEach(([z,edge])=>{
      const inwardDz=edge<5?-0.095:0.095;
      const xW0=(z===-0.45&&f>=5)?S.westX:-49.5,xW1=C.bridgeX0,gwW=xW1-xW0,gxW=(xW0+xW1)/2;
      if(gwW>0.2){
        // 仅在临街端廊到中轴连廊一段对齐后排退台的内边，留出转入后排的净宽。
        const rear=edge>5,railZ=rear?19.05:edge;
        const deckZ=rear?(19.05+23.4)*.5:z,depth=rear?4.5:2.9;
        campusBox(group,'银杏内院西侧逐层外廊楼板',gxW,y-0.1,deckZ,gwW,0.2,depth,f===0?courtPavingMat:floorMat);
        if(f>0){
          campusBox(group,'银杏内院白色楼板边梁',gxW,y-0.02,railZ,gwW,0.24,0.24,white);
          campusBox(group,'银杏内院红砖外廊栏板',gxW,y+0.52,railZ,gwW,0.84,0.13,longBrick);
          campusBox(group,'银杏内院外廊内侧白墙',gxW,y+0.52,railZ+inwardDz,gwW,0.84,0.06,parapetInnerWhite);
          campusBox(group,'红砖栏板白色压顶',gxW,y+0.99,railZ+inwardDz*0.45,gwW,0.10,0.28,terrazzoMat);
        }
      }
      const xE0=C.bridgeX1,xE1=49.5,gwE=xE1-xE0,gxE=(xE0+xE1)/2;
      campusBox(group,'银杏内院逐层外廊楼板',gxE,y-0.1,z,gwE,0.2,2.9,f===0?courtPavingMat:floorMat);
      if(f>0){
        campusBox(group,'银杏内院白色楼板边梁',gxE,y-0.02,edge,gwE,0.24,0.24,white);
        campusBox(group,'银杏内院红砖外廊栏板',gxE,y+0.52,edge,gwE,0.84,0.13,longBrick);
        campusBox(group,'银杏内院外廊内侧白墙',gxE,y+0.52,edge+inwardDz,gwE,0.84,0.06,parapetInnerWhite);
        campusBox(group,'红砖栏板白色压顶',gxE,y+0.99,edge+inwardDz*0.45,gwE,0.10,0.28,terrazzoMat);
      }
    });
  }
  [-49.5,-40.5,-31.5,-22.35,-13.65,-9.2,-0.5,8.5,17.5,26.5,35.5,44.5,49.5].forEach(x=>{
    [0.85,x<=-31.5?19.05:20.65].forEach(z=>{
      const colH=(z===0.85&&x<S.westX)?15.5:C.height;
      const baseY=5.05;
      campusBox(group,'银杏内院通高白色立柱',x,(colH+baseY)/2,z,0.26,colH-baseY,0.24,white);
    });
  });
  // 东端折返梯有实拍，不能镜像到马路端。
  function eastCourtEnd(){
    const side=1;
    const label='东端',endX=49.45,zCenter=10.35;
    const end=new THREE.Group();end.name='高三楼'+label+'连接楼梯间';
    end.userData.connection={side:label,floors:C.floors,startZ:0.85,endZ:20.65,floorOffset:courtY,roofY:C.height};group.add(end);
    function curveProfile(rx,rz,ring){
      const points=[];
      for(let i=0;i<=40;i++){const a=-Math.PI/2+Math.PI*i/40;
        points.push(new THREE.Vector2(side*(49.45-rx*Math.cos(a)),-zCenter-rz*Math.sin(a)));}
      if(ring)for(let i=40;i>=0;i--){const a=-Math.PI/2+Math.PI*i/40;
        points.push(new THREE.Vector2(side*(49.45-(rx-0.17)*Math.cos(a)),-zCenter-(rz-0.17)*Math.sin(a)));}
      return new THREE.Shape(points);
    }
    function extruded(name,shape,base,depth,material){
      const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});geometry.rotateX(-Math.PI/2);
      const mesh=new THREE.Mesh(geometry,material);mesh.position.y=base;mesh.name=label+name;end.add(mesh);return mesh;
    }
    for(let f=0;f<=C.floors;f++){
      const y=courtFloorY(f),isRoof=f===C.floors;
      campusBox(end,isRoof?label+'连接楼平屋盖':'内院'+label+'楼梯走廊楼板',side*50.8,y-0.1,zCenter,2.6,0.2,25.4,f===0?courtPavingMat:floorMat);
      [3.85,17.25].forEach(z=>{
        campusBox(end,label+'白色横向边梁',endX,y-0.02,z,0.26,0.25,6.3,white);
        if(f>0){
          campusBox(end,label+'楼梯两侧红砖栏板',endX,y+0.52,z,0.17,0.84,6.3,endBrick);
          campusBox(end,label+'楼梯两侧白色压顶',endX,y+0.99,z,0.24,0.10,6.3,white);

        }
      });
      if(f>0)[[-1.8,6.85],[13.85,23.2]].forEach(([z0,z1])=>{
        campusBox(end,label+'连接楼外侧红砖栏板',side*52.0,y+0.52,(z0+z1)/2,0.17,0.84,z1-z0,endBrick);
        campusBox(end,label+'连接楼外侧栏板压顶',side*52.0,y+0.99,(z0+z1)/2,0.24,0.10,z1-z0,white);
      });
      extruded('楼梯弧形廊台楼板',curveProfile(1.15,3.5,false),y-0.2,0.2,f===0?courtPavingMat:floorMat);
      if(f>0){
        extruded('楼梯弧形红砖栏板',curveProfile(1.15,3.5,true),y+0.1,0.84,endBrick);
        extruded('楼梯弧形白色压顶',curveProfile(1.21,3.56,true),y+0.94,0.10,white);
      }
      if(side>0&&isRoof){
        campusBox(end,'东端楼梯间顶部屋盖',55.5,y-0.1,zCenter,6.8,0.2,7.2,floorMat);
        campusBox(end,'东端楼梯间外侧屋顶红砖栏板',58.85,y+0.52,zCenter,0.17,0.84,7.2,endBrick);
        campusBox(end,'东端楼梯间外侧屋顶白色压顶',58.85,y+0.99,zCenter,0.24,0.10,7.3,white);
      }
    }
    if(side>0){
      const louverMat=new THREE.MeshLambertMaterial({color:0x6d3927,emissive:0x1b0c07,emissiveIntensity:.28});
      for(let i=0;i<=18;i++){
        const a=-Math.PI/2+Math.PI*i/18,lx=49.45-1.15*Math.cos(a),lz=zCenter+3.5*Math.sin(a);
        campusBox(end,'东端弧形竖向红棕格栅',lx,courtY+3.0,lz,.055,6.0,.055,louverMat);
      }
    }
    [0.85,6.85,13.85,20.65].forEach(z=>{
      campusBox(end,label+'楼梯白色竖向框架',endX,(C.height+1.12)/2,z,0.32,C.height+1.12,0.32,white);
      if(side>0)campusBox(end,'东端连楼外侧白色竖柱',52.0,(C.height+1.12)/2,z,0.30,C.height+1.12,0.30,white);
    });
    // 东端外侧留成通透框架和栏板，楼梯外墙不封成整面实墙。
    if(side>0){
      [6.85,13.85].forEach(z=>campusBox(end,'东端外楼梯支撑柱',58.85,(C.height+1.12)/2,z,0.30,C.height+1.12,0.30,white));
      for(let f=0;f<C.floors;f++){
        const y=courtFloorY(f);
        campusBox(end,'东端外楼梯白色横梁',58.85,y-0.02,zCenter,0.26,0.24,7.2,white);
        if(f>0){
          campusBox(end,'东端外楼梯红砖栏板',58.85,y+0.52,zCenter,0.17,0.84,7.0,endBrick);
          campusBox(end,'东端外楼梯栏板压顶',58.85,y+0.99,zCenter,0.24,0.10,7.2,white);
        }
      }
    }
    // 双跑实体踏步在东端上下连通，从与首层齐平的 courtY=2.035 起步直通各楼层，底部加连续斜跑混凝土底板（图一实拍外观）。
    for(let f=0;f<C.floors-1;f++){
      const y=courtFloorY(f),nextY=courtFloorY(f+1),half=(nextY-y)/2,count=11,run=0.5;
      campusBox(end,'内院'+label+'楼梯半层休息平台',side*58.15,y+half-0.1,zCenter,1.1,0.2,6.8,floorMat);
      const runSpan=count*run,flightLen=Math.hypot(runSpan,half),pitch=Math.atan2(half,runSpan);
      const soffitLo=campusBox(end,'内院'+label+'楼梯斜跑底板',side*(52.1+runSpan/2),y+half/2-0.14,8.6,flightLen,0.22,2.46,white);
      soffitLo.rotation.z=side*pitch;
      const soffitHi=campusBox(end,'内院'+label+'楼梯斜跑底板',side*(57.6-runSpan/2),y+half*1.5-0.14,12.1,flightLen,0.22,2.46,white);
      soffitHi.rotation.z=-side*pitch;
      for(let i=0;i<count;i++){
        const rise=(i+1)*half/count,slabH=Math.min(rise,half/count+0.18);
        campusBox(end,'内院'+label+'下半跑实体踏步',side*(52.1+(i+0.5)*run),y+rise-slabH/2,8.6,run,slabH,2.5,white);
        campusBox(end,'内院'+label+'上半跑实体踏步',side*(57.6-(i+0.5)*run),y+half+rise-slabH/2,12.1,run,slabH,2.5,white);
      }
      campusBeam(end,label+'下半跑楼梯扶手',[side*52.1,y+1.0,9.95],[side*57.6,y+half+1.0,9.95],0.045,rail);
      campusBeam(end,label+'上半跑楼梯扶手',[side*57.6,y+half+1.0,10.75],[side*52.1,nextY+1.0,10.75],0.045,rail);
    }
    if(side>0){
      const broomStickMat=new THREE.MeshLambertMaterial({color:0xb89c72}),broomHeadMat=new THREE.MeshLambertMaterial({color:0x584635});
      for(const [bx,bz] of [[53.8,7.4],[54.25,7.5]]){
        campusBeam(end,'东端楼梯底清洁扫把杆',[bx,courtY+0.06,bz],[bx+0.25,courtY+1.25,bz],0.022,broomStickMat);
        campusBox(end,'东端楼梯底扫把头',bx,courtY+0.06,bz,0.16,0.10,0.28,broomHeadMat);
      }
    }
    batchStaticBoxes(end);
  }
  makeSeniorRoadGallery(group,{...C,z1:19.05},courtFloorY,floorMat,courtPavingMat,white,endBrick);
  eastCourtEnd();

  // 底层与前排走廊、二排教学楼一楼、临街连廊、东端楼梯及连接翼统一坐落在与入口最上一阶等高的 courtY=2.035m 台基之上，铺装采用中性石材灰地砖。
  const podiumGrayMat=new THREE.MeshLambertMaterial({color:0xb4b8b1});
  campusBox(group,'银杏内院底层台基实体',2.0,courtY/2-0.02,20.5,122.4,courtY-0.04,44.8,podiumGrayMat);
  const courtTileGeo=new THREE.PlaneGeometry(113.0,44.6);courtTileGeo.rotateX(-Math.PI/2);
  const ctp=courtTileGeo.attributes.position,ctuv=courtTileGeo.attributes.uv;
  for(let i=0;i<ctp.count;i++)ctuv.setXY(i,ctp.getX(i),ctp.getZ(i));
  const courtTileFloor=new THREE.Mesh(courtTileGeo,courtPavingMat);
  courtTileFloor.position.set(4.5,courtY+0.002,20.5);courtTileFloor.name='银杏内院地面铺装';group.add(courtTileFloor);

  const grass=new THREE.MeshLambertMaterial({color:0x687950});
  const curb=new THREE.MeshLambertMaterial({color:0xd4d2c4,emissive:0x3f3f3a,emissiveIntensity:.46});
  [[ -45.1, -30.5 ], [ -11.2, 45.1 ]].forEach(([bx0,bx1])=>{
    const bw=bx1-bx0,bx=(bx0+bx1)/2;
    [6.4,15.0].forEach(z=>{
      campusBox(group,'内院银杏种植带',bx,courtY+0.08,z,bw,0.16,5.6,grass);
      [-1,1].forEach(sign=>campusBox(group,'银杏种植带浅色边石',bx,courtY+0.11,z+sign*2.85,bw+0.3,0.22,0.16,curb));
      [bx0,bx1].forEach(ex=>campusBox(group,'银杏树池端部边石',ex,courtY+0.11,z,0.16,0.22,5.7,curb));
    });
  });
  // 独立种子维持其它场景部件的位置。枝条逐层上扬，叶簇呈银杏树的疏松锥形。
  let seed=157349;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const trees=C.trees,dummy=new THREE.Object3D(),color=new THREE.Color();
  const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.52,1,1,7),new THREE.MeshLambertMaterial({color:0x75664a}),trees.length);
  const branches=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.4,1,1,6),new THREE.MeshLambertMaterial({color:0x75664a}),trees.length*15);
  const crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),trees.length*15);
  trunks.name='银杏内院银杏主干';branches.name='银杏内院上扬分枝';crowns.name='银杏内院分层叶簇';
  const leavesGeometry=new THREE.BufferGeometry(),lv=[0,0,0],li=[];
  for(let i=0;i<=8;i++){const a=-1.07+2.14*i/8;lv.push(Math.sin(a)*0.45,(Math.cos(a)*0.55+0.12)*(i%2?0.98:1),0);if(i<8)li.push(0,i+1,i+2);}
  leavesGeometry.setAttribute('position',new THREE.Float32BufferAttribute(lv,3));leavesGeometry.setIndex(li);leavesGeometry.computeVertexNormals();
  const leaves=new THREE.InstancedMesh(leavesGeometry,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),trees.length*15*14);
  leaves.name='银杏内院扇形叶片';
  const palette=[0x537b3b,0x658b42,0x75974b,0x477133,0x82a152];let branchIndex=0,leafIndex=0;
  trees.forEach(([x,z,h],treeIndex)=>{
    dummy.position.set(x,courtY+0.10+h*0.43,z);dummy.rotation.set(0,0,0);dummy.scale.set(0.20,h*0.86,0.20);dummy.updateMatrix();trunks.setMatrixAt(treeIndex,dummy.matrix);
    for(let tier=0;tier<5;tier++)for(let arm=0;arm<3;arm++){
      const angle=arm*Math.PI*2/3+tier*1.19+treeIndex*0.6;
      const r=(2.4-tier*0.26)*(0.9+rand()*0.2),y=courtY+0.10+h*(0.42+tier*0.125);
      const a=new THREE.Vector3(x,y,z),b=new THREE.Vector3(x+Math.cos(angle)*r,y+h*0.09,z+Math.sin(angle)*r);
      const delta=b.clone().sub(a);dummy.position.copy(a.clone().add(b).multiplyScalar(0.5));
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());dummy.scale.set(0.08-tier*0.01,delta.length(),0.08-tier*0.01);dummy.updateMatrix();branches.setMatrixAt(branchIndex,dummy.matrix);
      const node=b.clone();dummy.position.copy(node);dummy.rotation.set(0,angle,0);dummy.scale.set(r*0.58,h*0.052,r*0.52);dummy.updateMatrix();crowns.setMatrixAt(branchIndex,dummy.matrix);
      color.setHex(palette[(treeIndex+tier+arm)%palette.length]);crowns.setColorAt(branchIndex,color);branchIndex++;
      for(let l=0;l<14;l++){
        dummy.position.set(node.x+(rand()-0.5)*r*1.4,node.y+(rand()-0.5)*h*0.15,node.z+(rand()-0.5)*r*1.3);
        dummy.rotation.set((rand()-0.5)*1.6,rand()*Math.PI*2,(rand()-0.5)*2);dummy.scale.setScalar(0.65+rand()*0.4);dummy.updateMatrix();
        leaves.setMatrixAt(leafIndex,dummy.matrix);leaves.setColorAt(leafIndex,color);leafIndex++;
      }
    }
  });
  [trunks,branches,crowns,leaves].forEach(mesh=>{mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;group.add(mesh);});
  // 照片中的球形矮灌木分布在树下，控制高度以保持底层步道可见。
  const stairBed=seniorStairBed(C);
  const shrubPoints=[];[-42,-36,-33,-7,0,8,21,33,42].forEach((x,i)=>[4.2,8.4,12.8,17.0].forEach((z,j)=>shrubPoints.push([x+(j%2?1.1:0),z,(i+j)%3])));
  // 种植点按灌木半径与楼梯边线复核，边界外原有植株保留。
  for(let j=shrubPoints.length-1;j>=0;j--){
    const [x,z]=shrubPoints[j];
    if(!stairBed.outside(x,z,1.34))shrubPoints.splice(j,1);
  }
  const shrubs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),shrubPoints.length);
  shrubs.name='银杏树下黄绿与紫叶矮灌木';
  shrubPoints.forEach(([x,z,k],i)=>{dummy.position.set(x,courtY+0.62,z);dummy.rotation.set(0,i,0);dummy.scale.set(1.15,0.65,1.0);dummy.updateMatrix();shrubs.setMatrixAt(i,dummy.matrix);
    color.setHex([0x718344,0x718344,0x51434b][k]);shrubs.setColorAt(i,color);});
  shrubs.instanceMatrix.needsUpdate=true;shrubs.instanceColor.needsUpdate=true;group.add(shrubs);

  // 医务室右侧内院花圃（图四实拍细节）：位于 courtY=2.035m，含腐殖土基床、密植麦冬绿草簇、深紫红檵木球、细干乔木与北侧平滑灰墙消防箱
  const soilMat=new THREE.MeshLambertMaterial({color:0x332b21});
  campusBox(group,'花圃深色腐殖土基床',38.2,courtY+0.155,6.4,13.6,0.015,5.4,soilMat);
  const cornerWallMat=new THREE.MeshLambertMaterial({color:0xcfcfc9,emissive:0x2e2f2c,emissiveIntensity:.38});
  const metalBoxMat=new THREE.MeshLambertMaterial({color:0xb8bebc,emissive:0x222524,emissiveIntensity:.28});
  campusBox(group,'花圃左侧内院实墙',44.95,courtY+1.50,0.88,4.20,3.02,0.22,cornerWallMat);
  campusBox(group,'花圃左侧墙嵌入式消防箱',45.20,courtY+1.38,1.01,0.44,0.58,0.06,metalBoxMat);
  const bladeVerts=[];
  for(let b=0;b<8;b++){
    const ang=b*Math.PI/4+(b%2?0.18:-0.12),c=Math.cos(ang),s=Math.sin(ang);
    const w=.024,rMid=.11,hMid=.21,rTip=.24,hTip=.26+(b%3)*.04;
    const px=-s*w,pz=c*w;
    bladeVerts.push(
      -px,0,-pz, px,0,pz, c*rMid+px*.6,hMid,s*rMid+pz*.6,
      -px,0,-pz, c*rMid+px*.6,hMid,s*rMid+pz*.6, c*rMid-px*.6,hMid,s*rMid-pz*.6,
      c*rMid-px*.6,hMid,s*rMid-pz*.6, c*rMid+px*.6,hMid,s*rMid+pz*.6, c*rTip,hTip,s*rTip
    );
  }
  const tuftGeo=new THREE.BufferGeometry();
  tuftGeo.setAttribute('position',new THREE.Float32BufferAttribute(bladeVerts,3));
  tuftGeo.computeVertexNormals();
  const tuftMat=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});
  const tuftCoords=[];
  for(let gx=31.8;gx<=44.8;gx+=0.34)for(let gz=3.75;gz<=9.05;gz+=0.34){
    tuftCoords.push([gx+(rand()-.5)*.20,gz+(rand()-.5)*.20,0.85+rand()*0.42,rand()*Math.PI*2]);
  }
  for(const [bx0,bx1] of [[-44.8,-30.8],[-10.8,31.4],[-10.8,44.8]]){
    const zBand=bx1===31.4?[3.85,8.95]:[12.45,17.55];
    for(let gx=bx0;gx<=bx1;gx+=0.62)for(let gz=zBand[0];gz<=zBand[1];gz+=0.62){
      tuftCoords.push([gx+(rand()-.5)*.28,gz+(rand()-.5)*.28,0.82+rand()*0.38,rand()*Math.PI*2]);
    }
  }
  for(let j=tuftCoords.length-1;j>=0;j--){
    const [x,z,sc]=tuftCoords[j];
    if(!stairBed.outside(x,z,.38*sc))tuftCoords.splice(j,1);
  }
  const mondoGrass=new THREE.InstancedMesh(tuftGeo,tuftMat,tuftCoords.length);
  mondoGrass.name='花圃密植麦冬草丛';
  const grassPalette=[0x2c5622,0x366729,0x25491c,0x427431];
  tuftCoords.forEach(([gx,gz,sc,rot],i)=>{
    dummy.position.set(gx,courtY+0.155,gz);dummy.rotation.set(0,rot,0);dummy.scale.set(sc,sc*(0.85+rand()*0.30),sc);dummy.updateMatrix();
    mondoGrass.setMatrixAt(i,dummy.matrix);color.setHex(grassPalette[i%grassPalette.length]);mondoGrass.setColorAt(i,color);
  });
  mondoGrass.instanceMatrix.needsUpdate=true;mondoGrass.instanceColor.needsUpdate=true;group.add(mondoGrass);
  const burgundyMat=new THREE.MeshLambertMaterial({color:0x523438,emissive:0x1b0e10,emissiveIntensity:.35,flatShading:true});
  for(const [sx,sz,rx,ry,rz] of [[40.0,7.3,1.25,0.68,1.05],[42.0,7.6,1.05,0.72,0.95],[43.8,7.3,1.05,0.65,0.95]]){
    const hMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),burgundyMat);
    hMesh.position.set(sx,courtY+0.58,sz);hMesh.scale.set(rx,ry,rz);hMesh.name='花圃深紫红檵木修剪灌木';group.add(hMesh);
  }
  const slenderBark=new THREE.MeshLambertMaterial({color:0x4c4033});
  const slenderTrunk=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.15,5.8,8),slenderBark);
  slenderTrunk.position.set(42.8,courtY+2.96,7.8);slenderTrunk.name='花圃细干乔木树干';group.add(slenderTrunk);
  const slenderCanopyMat=new THREE.MeshLambertMaterial({color:0x3f6b30,flatShading:true});
  for(const [dx,dy,dz,sr] of [[0,5.5,0,1.65],[-.9,4.9,.5,1.25],[.8,5.1,-.4,1.30]]){
    const cr=new THREE.Mesh(new THREE.IcosahedronGeometry(sr,1),slenderCanopyMat);
    cr.scale.set(1.1,.58,1.05);cr.position.set(42.8+dx,courtY+dy,7.8+dz);cr.name='花圃乔木树冠';group.add(cr);
  }

  // 高三第二排教学楼一楼敞开柱廊与前后排中央天桥连廊（对齐卫星俯视图与图一—图六）
  const midCeilY=5.05,midColMat=new THREE.MeshLambertMaterial({color:0xeeede8,emissive:0x4b4b47,emissiveIntensity:.68});
  const midCeilingMat=new THREE.MeshLambertMaterial({color:0xf8f8f3,emissive:0x62625d,emissiveIntensity:.85});
  midColMat.userData.campusSurfaceHint='paint';midCeilingMat.userData.campusSurfaceHint='paint';
  const midBaseMat=new THREE.MeshLambertMaterial({color:0x6d7470});
  const midRosewood=new THREE.MeshLambertMaterial({color:0x241512,emissive:0x0c0605,emissiveIntensity:.35});
  const midBenchTop=new THREE.MeshLambertMaterial({color:0xc2c6c0,emissive:0x2b2d2a,emissiveIntensity:.25});
  const midBenchLeg=new THREE.MeshLambertMaterial({color:0xa8aeaa,emissive:0x222523,emissiveIntensity:.22});
  midBenchTop.userData.campusSurfaceHint='polishedStone';midBenchLeg.userData.campusSurfaceHint='concrete';
  const midLedMat=new THREE.MeshBasicMaterial({color:0xfdfef8});
  const exitSignTex=makeTex(256,96,(g,w,h)=>{
    g.fillStyle='#136e3b';g.fillRect(0,0,w,h);g.strokeStyle='#e8f6ed';g.lineWidth=6;g.strokeRect(4,4,w-8,h-8);
    g.fillStyle='#ffffff';g.font='bold 38px "Microsoft YaHei"';g.textAlign='center';g.textBaseline='middle';
    g.fillText('安全出口',w/2,h/2+2);
  });
  const exitSignMat=new THREE.MeshBasicMaterial({map:exitSignTex});
  function makePillScreenMat(topChar,lines,plumCol){
    const tex=makeTex(384,1024,(g,w,h)=>{
      g.fillStyle='#221310';g.fillRect(0,0,w,h);
      g.fillStyle='#f7f6f0';g.fillRect(20,128,w-40,h-244);
      g.fillStyle='#ecece5';g.fillRect(20,18,w-40,96);g.fillRect(20,h-100,w-40,82);
      g.strokeStyle='#221310';g.lineWidth=6;
      for(let lx=20;lx<w-36;lx+=38){g.strokeRect(lx,18,34,48);g.strokeRect(lx,66,34,48);g.strokeRect(lx,h-100,34,41);g.strokeRect(lx,h-59,34,41);}
      if(topChar){
        g.fillStyle='#f2f1ea';g.fillRect(w/2-34,26,68,80);g.strokeRect(w/2-34,26,68,80);
        g.fillStyle='#20221f';g.font='bold 42px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
        g.fillText(topChar,w/2,67);
      }
      g.fillStyle='#1f2825';g.font='30px KaiTi, serif';g.textAlign='center';g.textBaseline='alphabetic';
      lines.forEach((s,c)=>Array.from(s).forEach((ch,r)=>g.fillText(ch,256-c*86,210+r*64)));
      g.strokeStyle=plumCol||'#2a5063';g.lineWidth=3.5;g.beginPath();g.moveTo(32,h-146);g.bezierCurveTo(120,h-232,200,h-152,334,h-220);g.stroke();
    });
    return new THREE.MeshLambertMaterial({map:tex,emissive:0x2a2a27,emissiveIntensity:.40});
  }
  const midScrollMats=[
    makePillScreenMat('仁',['子曰知之者不如好之者','好之者不如乐之者'],'#7a2626'),
    makePillScreenMat('智',['克己复礼为仁','厚德载物以润学子'],'#2a5063'),
    makePillScreenMat('信',['海阔凭鱼跃','天高任鸟飞'],'#2a5063'),
    makePillScreenMat('礼',['博学之审问之','慎思之明辨之'],'#7a2626')
  ];
  const midBoardTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#d2c7a4';g.fillRect(0,0,w,h);
    g.strokeStyle='#9ea6a8';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12);
    g.fillStyle='#f7f4ea';
    for(let c=0;c<4;c++)g.fillRect(22+c*120,26,104,204);
    g.fillStyle='#4a4c49';
    for(let c=0;c<4;c++)for(let r=0;r<8;r++)g.fillRect(32+c*120,44+r*22,82-(r%3)*12,7);
  });
  const redBoardTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#9b1e28';g.fillRect(0,0,w,h);
    g.strokeStyle='#c8cfd0';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12);
    g.fillStyle='#f6e088';g.font='bold 26px "Microsoft YaHei"';g.textAlign='center';
    g.fillText('高中部优秀学子光荣榜',w/2,42);
    g.fillStyle='#f6f3ea';
    for(let c=0;c<4;c++)g.fillRect(22+c*120,60,104,172);
    g.fillStyle='#3d474e';
    for(let c=0;c<4;c++)for(let r=0;r<6;r++)g.fillRect(32+c*120,76+r*24,84-(r%2)*14,9);
  });
  const midBoardMat=new THREE.MeshLambertMaterial({map:midBoardTex,emissive:0x2b2922,emissiveIntensity:.35});
  const redBoardMat=new THREE.MeshLambertMaterial({map:redBoardTex,emissive:0x2b1214,emissiveIntensity:.35});

  const brightShowTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#f8e38c';g.fillRect(0,0,w,h);
    g.strokeStyle='#b8222a';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);
    g.fillStyle='#b8222a';g.fillRect(20,18,w-40,42);
    g.fillStyle='#ffe898';g.font='bold 24px "Microsoft YaHei"';g.textAlign='center';
    g.fillText('细致精细创辉煌 · 优秀学子榜',w/2,46);
    g.fillStyle='#fffbe8';for(let c=0;c<4;c++)g.fillRect(24+c*118,74,104,158);
    g.fillStyle='#6b4c38';for(let c=0;c<4;c++)for(let r=0;r<6;r++)g.fillRect(34+c*118,90+r*22,82-(r%2)*14,9);
  });
  const brightShowMat=new THREE.MeshBasicMaterial({map:brightShowTex});

  // 1) 前后排中央贯通天桥连廊（x = -22.6..-13.4, z = -1.8..23.2，1F 全联通，2F..7F 真实全通透敞开连廊，内白外红砖水磨石压顶）
  const bridgeCenterX=(C.bridgeX0+C.bridgeX1)/2,bridgeW=C.bridgeX1-C.bridgeX0,bridgeZ0=-1.8,bridgeZ1=23.2,bridgeD=bridgeZ1-bridgeZ0,bridgeCZ=(bridgeZ0+bridgeZ1)/2;
  const bridgeGroup=new THREE.Group();bridgeGroup.name='高三前后排中央连廊天桥';group.add(bridgeGroup);
  const bridgeRoofMat=new THREE.MeshLambertMaterial({color:0x555b57}),bridgeRedMat=new THREE.MeshLambertMaterial({color:0xa76e62});
  const bridgeTopY=C.height;
  campusBox(bridgeGroup,'中央连廊天桥灰色平屋面',bridgeCenterX,bridgeTopY+0.18,bridgeCZ,bridgeW+0.4,0.36,bridgeD+0.4,bridgeRoofMat);
  [-1,1].forEach(sx=>campusBox(bridgeGroup,'中央连廊屋顶红檐边线',bridgeCenterX+sx*(bridgeW/2+0.12),bridgeTopY+0.52,bridgeCZ,0.22,0.44,bridgeD+0.4,bridgeRedMat));
  for(let f=1;f<C.floors;f++){
    const fy=courtFloorY(f),ceilF=f===C.floors-1?bridgeTopY:courtFloorY(f+1);
    campusBox(bridgeGroup,'中央连廊逐层侧廊楼板',bridgeCenterX,fy-0.10,bridgeCZ,bridgeW,0.20,bridgeD,floorMat);
    for(const sx of [-1,1]){
      const edgeX=sx<0?-22.52:-13.48,inwardDx=sx<0?0.095:-0.095;
      campusBox(bridgeGroup,'中央连廊上层纵梁',edgeX+inwardDx*0.5,ceilF-0.24,10.75,0.26,0.42,19.8,white);
      const zSegs=sx<0?[[0.85,11.80],[16.71,20.65]]:[[0.85,20.65]];
      for(const [zA,zB] of zSegs){
        campusBox(bridgeGroup,'中央连廊外缘边梁',edgeX,fy-0.02,(zA+zB)/2,0.24,0.24,zB-zA,white);
        campusBox(bridgeGroup,'中央连廊外缘红砖栏板',edgeX,fy+0.52,(zA+zB)/2,0.13,0.84,zB-zA,endBrick);
        campusBox(bridgeGroup,'中央连廊内侧白抹灰栏板',edgeX+inwardDx,fy+0.52,(zA+zB)/2,0.06,0.84,zB-zA,parapetInnerWhite);
        campusBox(bridgeGroup,'中央连廊外缘水磨石压顶',edgeX+inwardDx*0.45,fy+0.99,(zA+zB)/2,0.28,0.10,zB-zA,terrazzoMatZ);
      }
      if(sx<0){
        // 图二拐角：楼梯口右侧连接天桥的半高红褐砖上挂横楣与转角横梁（朝西与朝南双面对齐图二拐角）
        campusBox(bridgeGroup,'中央连廊拐角上挂红砖楣',edgeX,ceilF-0.46,18.6,0.18,0.68,3.9,stairFlutedMat);
        campusBox(bridgeGroup,'中央连廊拐角上挂白底梁',edgeX,ceilF-0.84,18.6,0.22,0.12,3.9,white);
        campusBox(bridgeGroup,'中央连廊南口上挂红砖楣',bridgeCenterX,ceilF-0.52,20.55,bridgeW-0.4,0.72,0.18,stairFlutedMat);
        campusBox(bridgeGroup,'中央连廊南口上挂白底梁',bridgeCenterX,ceilF-0.92,20.55,bridgeW-0.4,0.12,0.22,white);
      }
      for(const czCol of [0.85,6.8,13.6,20.65]){
        if(sx<0&&czCol>10&&czCol<20)continue;
        campusBox(bridgeGroup,'中央连廊上层立柱',edgeX+inwardDx*0.3,(fy+ceilF)/2,czCol,0.34,ceilF-fy,0.34,white);
      }
    }
    for(const bzBeam of [6.8,13.6])campusBox(bridgeGroup,'中央连廊上层横梁',bridgeCenterX,ceilF-0.22,bzBeam,bridgeW-0.3,0.36,0.34,white);
  }
  campusBox(bridgeGroup,'中央连廊一楼顶板',bridgeCenterX,midCeilY-0.10,bridgeCZ,bridgeW,0.20,bridgeD,midCeilingMat);
  [3.2,9.8,16.4].forEach((bz,bi)=>{
    for(const bx of [-22.35,-13.65]){
      campusBox(bridgeGroup,'中央连廊一楼方柱',bx,(courtY+midCeilY)/2,bz,0.54,midCeilY-courtY,0.58,midColMat);
      campusBox(bridgeGroup,'中央连廊方柱脚',bx,courtY+0.08,bz,0.57,0.16,0.61,midBaseMat);
      campusBox(bridgeGroup,'中央连廊方柱梁托',bx,midCeilY-0.24,bz,0.64,0.26,0.68,midColMat);
    }
    campusBox(bridgeGroup,'中央连廊一楼横向顶梁',bridgeCenterX,midCeilY-0.23,bz,bridgeW-0.3,0.46,0.44,midColMat);
    const scrMat=midScrollMats[(bi+1)%midScrollMats.length];
    const scr=new THREE.Mesh(new THREE.BoxGeometry(0.64,2.24,0.68),[scrMat,scrMat,midRosewood,midRosewood,scrMat,scrMat]);
    scr.position.set(-13.65,courtY+1.14,bz);scr.name='中央连廊贴柱书法画屏';bridgeGroup.add(scr);
    campusBox(bridgeGroup,'中央连廊画屏边框',-13.65,courtY+2.28,bz,0.67,0.045,0.71,midRosewood);
  });
  for(const [za,zb] of [[-2.35,3.2],[3.2,9.8],[9.8,16.4],[16.4,23.2]]){
    const zm=(za+zb)/2,len=zb-za-0.54;
    for(const bx of [-22.35,-13.65])campusBox(bridgeGroup,'中央连廊一楼纵向梁',bx,midCeilY-0.21,zm,0.40,0.42,len,midColMat);
    campusBox(bridgeGroup,'中央连廊中轴LED灯管',bridgeCenterX,midCeilY-0.16,zm,0.12,0.05,1.45,midLedMat);
    if(za>=3.2&&zb<=17.0){
      campusBox(bridgeGroup,'中央连廊东侧石条长凳座板',-13.65,courtY+0.34,zm,0.40,0.06,len-0.54,midBenchTop);
      for(const dz of [-len*0.26,len*0.26])campusBox(bridgeGroup,'中央连廊石条长凳支脚',-13.65,courtY+0.16,zm+dz,0.32,0.32,0.16,midBenchLeg);
    }
  }
  // 中央西侧主楼梯一楼标准单跑楼梯门洞（净宽 2.36m，z = 11.82..14.18，对齐下半跑踏步 z = 13.0，两侧封实墙并配紧贴门框的木雕对联）
  const wDoorZ0=11.82,wDoorZ1=14.18,wDoorZC=(wDoorZ0+wDoorZ1)/2,wDoorW=wDoorZ1-wDoorZ0,wDoorH=2.56;
  campusBox(bridgeGroup,'西主楼梯一楼门北侧实墙',-22.35,(courtY+midCeilY)/2,(9.8+wDoorZ0)/2,0.24,midCeilY-courtY,wDoorZ0-9.8,white);
  campusBox(bridgeGroup,'西主楼梯一楼门南侧实墙',-22.35,(courtY+midCeilY)/2,(wDoorZ1+20.55)/2,0.24,midCeilY-courtY,20.55-wDoorZ1,white);
  campusBox(bridgeGroup,'西主楼梯一楼门上过梁墙',-22.35,(courtY+wDoorH+midCeilY)/2,wDoorZC,0.24,midCeilY-courtY-wDoorH,wDoorW,white);
  const wSouthBoard=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.48),brightShowMat);
  wSouthBoard.position.set(-22.21,courtY+1.45,17.4);wSouthBoard.rotation.y=Math.PI/2;wSouthBoard.name='西主楼梯外墙宣传栏';bridgeGroup.add(wSouthBoard);
  const bridgeExitSign=new THREE.Mesh(new THREE.PlaneGeometry(0.68,0.26),exitSignMat);
  bridgeExitSign.position.set(-22.21,courtY+wDoorH+0.20,wDoorZC);bridgeExitSign.rotation.y=Math.PI/2;bridgeExitSign.name='中央连廊右侧楼梯安全出口牌';bridgeGroup.add(bridgeExitSign);
  // 一楼楼梯门框两侧紧贴门垛的木雕对联（门宽 2.36m，对联宽 0.38m 紧贴左右门框）
  function makeCarvedCoupletTex(text){
    return makeTex(160,768,(g,w,h)=>{
      g.fillStyle='#3d120e';g.fillRect(0,0,w,h);
      g.strokeStyle='#240806';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
      g.strokeStyle='#b8863b';g.lineWidth=3.5;g.strokeRect(15,15,w-30,h-30);
      for(const py of [24,h-68]){
        g.strokeStyle='#c99646';g.lineWidth=2;
        g.strokeRect(24,py,w-48,44);g.strokeRect(36,py+9,w-72,26);
      }
      g.fillStyle='#4e1814';g.fillRect(22,78,w-44,h-156);
      g.textAlign='center';g.textBaseline='middle';
      Array.from(text).forEach((ch,idx)=>{
        const cy=124+idx*74;
        g.fillStyle='rgba(20,5,3,0.75)';g.font='bold 48px KaiTi, serif';g.fillText(ch,w/2+2,cy+2);
        g.fillStyle='#eab95c';g.font='bold 48px KaiTi, serif';g.fillText(ch,w/2,cy);
      });
    });
  }
  const carvedWoodMat=new THREE.MeshLambertMaterial({color:0x3d120e,emissive:0x190604,emissiveIntensity:.38});
  const coupletUpperMat=new THREE.MeshLambertMaterial({map:makeCarvedCoupletTex('参天地化育博学笃行'),emissive:0x36140b,emissiveIntensity:.55});
  const coupletLowerMat=new THREE.MeshLambertMaterial({map:makeCarvedCoupletTex('继往圣绝学守正出新'),emissive:0x36140b,emissiveIntensity:.55});
  const lintelCarvedTex=makeTex(512,112,(g,w,h)=>{
    g.fillStyle='#3d120e';g.fillRect(0,0,w,h);
    g.strokeStyle='#c49242';g.lineWidth=5;g.strokeRect(8,8,w-16,h-16);
    g.fillStyle='#eab95c';g.font='bold 46px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText('崇德博学 · 笃行致远',w/2,h/2+2);
  });
  const lintelCarvedMat=new THREE.MeshLambertMaterial({map:lintelCarvedTex,emissive:0x36140b,emissiveIntensity:.55});
  for(const [czP,cMat] of [[wDoorZ0-0.23,coupletUpperMat],[wDoorZ1+0.23,coupletLowerMat]]){
    campusBox(bridgeGroup,'楼梯入口大型木雕对联木胎',-22.19,courtY+1.26,czP,0.08,2.46,0.40,carvedWoodMat);
    const cf=new THREE.Mesh(new THREE.PlaneGeometry(0.36,2.38),cMat);
    cf.position.set(-22.14,courtY+1.26,czP);cf.rotation.y=Math.PI/2;cf.name='楼梯入口大型木雕对联';bridgeGroup.add(cf);
  }
  campusBox(bridgeGroup,'楼梯入口木雕横批匾框',-22.19,courtY+wDoorH-0.16,wDoorZC,0.08,0.34,wDoorW,carvedWoodMat);
  const lf=new THREE.Mesh(new THREE.PlaneGeometry(wDoorW-0.10,0.28),lintelCarvedMat);
  lf.position.set(-22.14,courtY+wDoorH-0.16,wDoorZC);lf.rotation.y=Math.PI/2;lf.name='楼梯入口木雕横匾';bridgeGroup.add(lf);

  // 2) 中央连廊西侧主楼梯间（x = -29.2..-22.6, z = 9.8..20.55：止于二排外廊栏板前以保障 2F/3F 外廊直通；左敞开梯井+右平滑灰白转角实墙墩对齐图二）
  const stairCX=(C.stairX0+C.stairX1)/2,stairW=C.stairX1-C.stairX0,stairZ0=9.8,stairZ1=20.55,stairD=stairZ1-stairZ0,stairCZ=(stairZ0+stairZ1)/2;
  const westStairGroup=new THREE.Group();westStairGroup.name='高三中央连廊西侧主楼梯间';group.add(westStairGroup);
  const pierGrayMat=new THREE.MeshLambertMaterial({color:0xd8d7d0,emissive:0x3c3c38,emissiveIntensity:.45});
  pierGrayMat.userData.campusSurfaceHint='paint';
  const ribbedWallTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#ecebe4';g.fillRect(0,0,w,h);
    g.fillStyle='rgba(145,146,140,0.28)';
    for(let x=0;x<w;x+=16)g.fillRect(x,0,2,h);
  },[2,2]);
  const ribbedWallMat=new THREE.MeshLambertMaterial({map:ribbedWallTex,emissive:0x42423e,emissiveIntensity:.48});
  // 图二中间偏左：平滑灰白混凝土转角实墙墩（z = 16.55..20.55，带水平层间分缝）
  campusBox(westStairGroup,'西侧主楼梯间转角灰白墙墩',C.stairX0+0.14,(courtY+bridgeTopY)/2,18.55,0.28,bridgeTopY-courtY,4.0,pierGrayMat);
  campusBox(westStairGroup,'西侧主楼梯间南侧转角墙墩',stairCX,(5.05+bridgeTopY)/2,stairZ1-0.14,stairW,bridgeTopY-5.05,0.28,pierGrayMat);
  campusBox(westStairGroup,'西侧主楼梯间北端边柱',C.stairX0+0.16,(courtY+bridgeTopY)/2,stairZ0+0.16,0.32,bridgeTopY-courtY,0.32,pierGrayMat);
  // 沿连廊的栏板和梯间侧墙采用同一对洞口边线。原先正对入口的通高背景墙会封死上层。
  for(const [a,b] of [[9.8,11.80],[16.71,20.55]])
    campusBox(westStairGroup,'西侧主楼梯间内侧竖纹墙垛',-22.68,(5.05+bridgeTopY)/2,(a+b)/2,.18,bridgeTopY-5.05,b-a,ribbedWallMat);
  campusBox(westStairGroup,'西侧主楼梯间屋面',stairCX,bridgeTopY+0.18,stairCZ,stairW+0.4,0.36,stairD+0.4,bridgeRoofMat);
  campusBox(westStairGroup,'西侧主楼梯间红檐',C.stairX0-0.12,bridgeTopY+0.52,stairCZ,0.22,0.44,stairD+0.4,bridgeRedMat);
  campusBox(westStairGroup,'西侧主楼梯间北上过梁',stairCX,midCeilY-0.25,stairZ0+0.12,stairW,0.50,0.24,white);
  campusBox(westStairGroup,'西侧主楼梯间北侧边柱',C.stairX1-0.16,(courtY+bridgeTopY)/2,stairZ0+0.16,0.34,bridgeTopY-courtY,0.34,white);
  const seamGrayMat=new THREE.MeshLambertMaterial({color:0x9c9d96});
  for(let f=1;f<C.floors;f++){
    const fy=courtFloorY(f);
    // 转角灰白墙墩细腻水平分缝凹线（图二细节）
    campusBox(westStairGroup,'转角墙墩水平分缝',C.stairX0-0.005,fy+0.02,18.55,0.016,0.022,4.01,seamGrayMat);
    campusBox(westStairGroup,'转角南墙墩水平分缝',stairCX,fy+0.02,stairZ1+0.005,stairW+0.01,0.022,0.016,seamGrayMat);
    // 北口（z=9.92）与西口左半敞开段（x=-29.08, z=9.8..16.55）竖向红褐条砖栏板 + 敞开采光口
    campusBox(westStairGroup,'西侧楼梯间北口边梁',stairCX,fy-0.02,stairZ0+0.12,stairW,0.24,0.24,white);
    campusBox(westStairGroup,'西侧楼梯间竖向红棕格栅栏板',stairCX,fy+0.52,stairZ0+0.12,stairW-0.3,0.84,0.17,stairFlutedMat);
    campusBox(westStairGroup,'西侧楼梯间水磨石压顶',stairCX,fy+0.99,stairZ0+0.12,stairW-0.2,0.10,0.24,terrazzoMat);
    campusBox(westStairGroup,'西侧楼梯间上层梁',stairCX,fy+C.floorH-0.22,stairZ0+0.12,stairW,0.44,0.24,white);
    campusBox(westStairGroup,'西侧楼梯间西口边梁',C.stairX0+0.12,fy-0.02,13.18,0.24,0.24,6.75,white);
    campusBox(westStairGroup,'西侧楼梯间西口竖向红砖栏板',C.stairX0+0.12,fy+0.52,13.18,0.17,0.84,6.65,stairFlutedMat);
    campusBox(westStairGroup,'西侧楼梯间西口水磨石压顶',C.stairX0+0.12,fy+0.99,13.18,0.24,0.10,6.70,terrazzoMatZ);
    campusBox(westStairGroup,'西侧楼梯间西口上层梁',C.stairX0+0.12,fy+C.floorH-0.22,13.18,0.24,0.44,6.75,white);
  }
  const posterMatA=new THREE.MeshLambertMaterial({map:makeTex(128,96,(g,w,h)=>{g.fillStyle='#c4512c';g.fillRect(0,0,w,h);g.fillStyle='#e8efe9';g.fillRect(8,22,w-16,h-30);g.fillStyle='#1f6e3d';g.fillRect(14,52,w-28,28);})});
  const posterMatB=new THREE.MeshLambertMaterial({map:makeTex(128,96,(g,w,h)=>{g.fillStyle='#2b2e30';g.fillRect(0,0,w,h);g.fillStyle='#f4f4ef';g.fillRect(8,8,w-16,h-16);g.fillStyle='#686d70';g.fillRect(18,20,w-36,48);})});
  for(let f=0;f<C.floors-1;f++){
    const fy=courtFloorY(f),nextY=courtFloorY(f+1),mid=(fy+nextY)/2;
    const opts={id:'senior-center',floor:f+1,name:'中央连廊西侧梯踏步',width:2.236,count:10,outer:[-1]};
    const near=-24.01,far=-27.49;
    schoolStairs.flight(westStairGroup,{...opts,start:[near,fy,13.00],end:[far,mid,13.00]});
    schoolStairs.flight(westStairGroup,{...opts,lane:1,start:[far,mid,15.48],end:[near,nextY,15.48]});
    campusBox(westStairGroup,'西侧主楼梯层间平台',(near-22.49)/2,nextY-.10,14.23,-22.49-near,.2,5.28,floorMat);
    campusBox(westStairGroup,'西侧主楼梯半层休息平台',(far-29.03)/2,mid-.112,14.23,far+29.03,.224,5.28,floorMat);
    campusBox(westStairGroup,'主楼梯半层平台边梁',far-.092,mid-.186,14.23,.184,.368,5.28,white);
    campusBox(westStairGroup,'主楼梯整层平台边梁',near+.092,nextY-.178,14.23,.184,.352,5.28,white);
    schoolStairs.rail(westStairGroup,'西梯临空平台护栏',[-28.90,mid,11.64],[-28.90,mid,16.82]);
    for(const z of [11.655,16.805]){
      schoolStairs.rail(westStairGroup,'西梯半层转角栏杆',[-28.90,mid,z],[far,mid,z]);
      schoolStairs.rail(westStairGroup,'西梯层间平台边栏',[near,nextY,z],[-22.6,nextY,z]);
    }
    for(const [x,v] of f?[[far,mid],[near,fy]]:[[far,mid]])
      schoolStairs.returnRail(westStairGroup,'主梯内侧转角',[x,14.076],[x,14.404],v,(mid-fy)/10);
    for(const [z,a] of [[11.924,11.655],[16.556,16.805]]){
      for(const [x,v] of [[far,mid],[near,z<14?fy:nextY]]){
        const h=v+1.016+(mid-fy)/20;
        if(!f&&x===near&&z<14)continue;
        for(const d of [0,-.121])campusBeam(westStairGroup,'主梯端部侧扶手接头',
          [x,h+d,z],[x,v+1.035+d,a],d?.032:.056,schoolStairs.cap).userData.noSupport=true;
        campusBox(westStairGroup,'主梯侧扶手转角护柱',x,v+.518,(z+a)/2,.032,1.034,.032,schoolStairs.steel);
      }
    }
    if(f===C.floors-2)schoolStairs.rail(westStairGroup,'西梯到顶护栏',[near,nextY,11.64],[near,nextY,14.4]);
    for(const [pz,pm] of [[10.74,posterMatA],[17.65,posterMatB]]){
      const pst=new THREE.Mesh(new THREE.PlaneGeometry(.64,.48),pm);
      pst.position.set(-22.58,nextY+1.62,pz);pst.rotation.y=Math.PI/2;westStairGroup.add(pst);
    }
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.142,.151,.049,14),white);
    lamp.name='西主梯半层转台灯';lamp.position.set(-28.27,mid-.25,14.24);westStairGroup.add(lamp);
  }
  batchStaticBoxes(bridgeGroup);batchStaticBoxes(westStairGroup);

  // 3) 高三二排一楼敞开柱廊（图二/图三/图五：两侧列 cz=23.2 与 cz=29.4 均包覆红木书法画屏，内侧墙体退至 30.8 留出右侧方柱廊道）
  campusBox(group,'高三二排一楼白灰顶板',midCX,midCeilY-0.10,R.middleZ,midW,0.20,R.middleDepth,midCeilingMat);
  const camBody=new THREE.MeshLambertMaterial({color:0x222628});
  for(const camX of [39.5,46.8]){
    campusBox(group,'二排走廊监控支架',camX,midCeilY-.38,23.2,.05,.18,.05,camBody);
    const camObj=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.15,10),camBody);
    camObj.rotation.z=Math.PI/2+.25;camObj.position.set(camX+.08,midCeilY-.46,23.2);camObj.name='二排走廊监控摄像头';group.add(camObj);
  }
  const midColsX=[-45.0,-37.2,-29.8,-22.35,-13.65,-5.85,1.95,9.75,17.55,25.35,33.15,40.95,48.2];
  midColsX.forEach((cx,idx)=>{
    for(const cz of [23.2,29.4,35.6]){
      campusBox(group,'二排一楼灰白方柱',cx,(courtY+midCeilY)/2,cz,0.54,midCeilY-courtY,0.58,midColMat);
      campusBox(group,'二排方柱脚踢脚',cx,courtY+0.08,cz,0.57,0.16,0.61,midBaseMat);
      campusBox(group,'二排方柱顶梁托',cx,midCeilY-0.24,cz,0.64,0.26,0.68,midColMat);
    }
    campusBox(group,'二排一楼横向梁',cx,midCeilY-0.23,29.4,0.44,0.46,12.8,midColMat);
    for(const pcz of [23.2,29.4]){
      const scrMat=midScrollMats[(idx+(pcz>25?2:0))%midScrollMats.length];
      const scr=new THREE.Mesh(new THREE.BoxGeometry(0.62,2.24,0.66),[scrMat,scrMat,midRosewood,midRosewood,scrMat,scrMat]);
      scr.position.set(cx,courtY+1.14,pcz);scr.name='二排一楼贴柱书法画屏';group.add(scr);
      campusBox(group,'二排画屏上下边框',cx,courtY+2.28,pcz,0.65,0.045,0.69,midRosewood);
    }
    if(idx>0){
      const prev=midColsX[idx-1],xm=(prev+cx)/2,bw=cx-prev-0.54;
      for(const cz of [23.2,29.4,35.6])campusBox(group,'二排一楼纵向梁',xm,midCeilY-0.21,cz,bw,0.42,0.40,midColMat);
      campusBox(group,'二排走廊中轴LED灯管',xm,midCeilY-0.16,26.3,1.65,0.05,0.14,midLedMat);
      const isCentralBay=(xm>-22.2&&xm<-13.8);
      const isWestStairBay=(xm>-29.6&&xm<-22.5);
      if(!isCentralBay&&!isWestStairBay){
        const bz=23.2;
        campusBox(group,'二排柱间石条长凳座板',xm,courtY+0.34,bz,bw-0.46,0.06,0.42,midBenchTop);
        for(const dx of [-bw*0.28,bw*0.28])campusBox(group,'二排石条长凳支脚',xm+dx,courtY+0.16,bz,0.16,0.32,0.34,midBenchLeg);
      }
      if(isCentralBay){
        campusBox(group,'二排中轴透光后门过梁',xm,courtY+2.68,35.7,bw+0.54,0.68,0.22,white);
      }else{
        campusBox(group,'二排一楼内侧实墙',xm,(courtY+midCeilY)/2,30.8,bw+0.54,midCeilY-courtY,0.22,white);
        campusBox(group,'二排一楼后侧墙体',xm,(courtY+midCeilY)/2,35.7,bw+0.54,midCeilY-courtY,0.22,white);
        const brdMat=(idx%3===1)?brightShowMat:(idx%2===0?redBoardMat:midBoardMat);
        const brd=new THREE.Mesh(new THREE.PlaneGeometry(bw-0.7,1.58),brdMat);
        brd.position.set(xm,courtY+1.45,30.67);brd.rotation.y=Math.PI;brd.name='二排走廊浅金边框宣传栏';group.add(brd);
      }
    }
  });
  // 二排一楼走廊东端文化墙（图三实拍：退后至 x = 51.8，在 x = 48.2 末柱后留出 3.6m 宽敞左右通行拐角，左转经花坛东缘直达医务室）
  const mottoWallTex=makeTex(1024,512,(g,w,h)=>{
    g.fillStyle='#e5e6e0';g.fillRect(0,0,w,h);
    // 顶部天光漫射柔和渐变与底部干净灰白墙裙
    const grad=g.createLinearGradient(0,0,0,120);
    grad.addColorStop(0,'#f5f6f1');grad.addColorStop(1,'#e5e6e0');
    g.fillStyle=grad;g.fillRect(0,0,w,120);
    g.fillStyle='#dcded8';g.fillRect(0,h-104,w,104);
    g.strokeStyle='#c6c8c0';g.lineWidth=2;g.beginPath();g.moveTo(24,h-104);g.lineTo(w-24,h-104);g.stroke();
    // 校徽与「汕头市潮阳实验学校办学理念」标题
    g.fillStyle='#b8212b';g.beginPath();g.arc(w*.235,78,20,0,Math.PI*2);g.fill();
    g.fillStyle='#2f6f44';g.beginPath();g.arc(w*.235,81,13,0.15,Math.PI-0.15,false);g.fill();
    g.fillStyle='#f5f4ee';g.beginPath();g.arc(w*.235,72,5,0,Math.PI*2);g.fill();
    g.fillStyle='#2c2e2d';g.font='bold 42px KaiTi, "Microsoft YaHei", serif';g.textAlign='left';
    g.fillText('汕头市潮阳实验学校办学理念',w*.275,92);
    // 13 幅阶梯拱形竖排卷轴展板（含右上角扇形灰纹几何顶饰、圆印、左列副题框与竖排正文）
    const nPanels=13,pw=58,gap=14,startX=(w-(nPanels*pw+(nPanels-1)*gap))/2;
    for(let i=0;i<nPanels;i++){
      const sx=startX+i*(pw+gap),arch=Math.round((1-Math.pow((i-6)/6,2))*44);
      const sy=174-arch,ph=222+arch;
      g.fillStyle='#f4f3ed';g.fillRect(sx,sy,pw,ph);
      g.strokeStyle='#b2b1a8';g.lineWidth=2;g.strokeRect(sx,sy,pw,ph);
      // 顶部扇形几何装饰角与圆徽（对照图三每幅展板顶部的灰色四分之一圆弧扇饰）
      g.save();g.beginPath();g.rect(sx+1,sy+1,pw-2,48);g.clip();
      g.fillStyle='#9fa29c';g.beginPath();g.arc(sx+pw,sy+46,44,Math.PI,Math.PI*1.5);g.lineTo(sx+pw,sy+46);g.closePath();g.fill();
      g.strokeStyle='#e8e8e2';g.lineWidth=1.5;
      for(let r=14;r<=38;r+=8){g.beginPath();g.arc(sx+pw,sy+46,r,Math.PI,Math.PI*1.5);g.stroke();}
      g.restore();
      g.strokeStyle='#7a7d78';g.lineWidth=2;g.beginPath();g.arc(sx+pw-16,sy+26,7,0,Math.PI*2);g.stroke();
      // 左侧竖向主题小框
      g.fillStyle='#e7e4dc';g.fillRect(sx+5,sy+52,15,ph-62);
      g.strokeStyle='#9b6b65';g.lineWidth=1.4;g.strokeRect(sx+5,sy+52,15,ph-62);
      g.fillStyle='#723834';for(let r=0;r<5;r++)g.fillRect(sx+9,sy+60+r*22,7,14);
      // 右侧竖排正文墨迹
      g.fillStyle='#4b4d4a';
      for(let c=0;c<2;c++)for(let r=0;r<7;r++)g.fillRect(sx+26+c*13,sy+58+r*21,6,13);
    }
  });
  campusBox(group,'二排一楼尽端文化墙实体',51.8,(courtY+midCeilY)/2,26.3,0.24,midCeilY-courtY,6.4,white);
  const mottoFace=new THREE.Mesh(new THREE.PlaneGeometry(6.2,midCeilY-courtY-0.14),new THREE.MeshLambertMaterial({map:mottoWallTex,emissive:0x42423e,emissiveIntensity:.50}));
  mottoFace.position.set(51.66,(courtY+midCeilY)/2,26.3);mottoFace.rotation.y=-Math.PI/2;mottoFace.name='二排一楼尽端办学理念文化墙';group.add(mottoFace);
  campusBox(group,'二排尽端采光天井灯槽',50.4,midCeilY-0.06,26.3,2.0,0.08,6.2,midLedMat);
  // 银杏内院前后排走廊多楼层红色励志横幅与金「福」字红宫灯（图四/图五像素级对齐，无多余人物叠字）
  const cBannerMat=new THREE.MeshLambertMaterial({color:0xa31b26,emissive:0x2c070a,emissiveIntensity:.38});
  const lanternTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#b81828';g.fillRect(0,0,w,h);
    g.strokeStyle='#7a0e18';g.lineWidth=3;
    for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
    for(const cx of [w*0.25,w*0.5,w*0.75]){
      g.fillStyle='#e2b84a';g.beginPath();g.arc(cx,h*0.5,22,0,Math.PI*2);g.fill();
      g.fillStyle='#9e1522';g.font='bold 28px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
      g.fillText('福',cx,h*0.5+2);
    }
  });
  const lanternBody=new THREE.MeshLambertMaterial({map:lanternTex,emissive:0x38080c,emissiveIntensity:.45});
  const lanternGold=new THREE.MeshLambertMaterial({color:0xdab248,emissive:0x3a2c0c,emissiveIntensity:.35});
  const tasselRed=new THREE.MeshLambertMaterial({color:0xc41e2a,emissive:0x32060a,emissiveIntensity:.40});
  function addCourtBanner(bx,by,bz,bw,text,rotY){
    campusBox(group,'内院走廊上檐红色横幅',bx,by,bz,bw,0.62,0.05,cBannerMat);
    const bTex=makeTex(1024,128,(g,w,h)=>{
      g.fillStyle='#a31b26';g.fillRect(0,0,w,h);
      g.fillStyle='#f5db7e';g.font='bold 56px KaiTi, "Microsoft YaHei", serif';g.textAlign='center';g.textBaseline='middle';
      g.fillText(text,w/2,h/2+2);
    });
    const bm=new THREE.Mesh(new THREE.PlaneGeometry(bw-0.2,0.58),new THREE.MeshLambertMaterial({map:bTex,emissive:0x340a0d,emissiveIntensity:.42}));
    bm.position.set(bx,by,bz+(rotY? -0.035:0.035));bm.rotation.y=rotY;bm.name='内院走廊红色励志横幅';group.add(bm);
  }
  // 前排面向内院（z = 0.96, rotY = 0）逐层红底金字励志横幅（严格对齐图五从一楼上檐至五楼的层叠红横幅）
  for(const [by,txtL,txtR] of [
    [4.66,'一心逐梦晨昏惜寸阴　朝夕勤耕悟透典籍真谛','猛力拼搏铸就辉煌　砥砺前行追逐梦想'],
    [5.62,'浩然正气挥写行云　笃行致远英才乐题金榜','誓携壮志冲云汉　岭南文脉润学子'],
    [8.98,'惜时如金沉心苦研　寒窗数载厚积薄发','勤耕数载笃行处　清风明月映初心'],
    [12.34,'骏马踏春程朝夕勤勉　青春逢盛世金榜题名','志存高远踏实前行　百炼成钢百日竞渡']
  ]){
    addCourtBanner(1.5,by,0.96,23.5,txtL,0);
    addCourtBanner(28.5,by,0.96,22.0,txtR,0);
  }
  // 二排面向内院（z = 20.54, rotY = Math.PI）红色横幅（让出 x = -13.6..-5.5 楼梯入口开间以完全对齐图一二楼俯视构图）
  addCourtBanner(6.0,4.66,20.54,20.5,'博观约取厚积薄发　典籍真谛上下求索',Math.PI);
  addCourtBanner(31.5,4.66,20.54,20.5,'朝夕伏案揽阅群书　百日蓄势直上凌云',Math.PI);
  addCourtBanner(10.0,5.62,20.54,22.0,'笔落惊风雨墨浓成华章　凌云壮志不负韶华',Math.PI);
  addCourtBanner(10.0,8.98,20.54,22.0,'清风徐来朗朗书声　静水流深逐梦未来',Math.PI);
  // 图二右上角三楼走廊侧挂红绸标牌
  campusBox(group,'三楼外廊吊挂红标牌',-11.2,10.72,21.05,0.08,0.92,0.42,cBannerMat);
  const lanternCoords=[[-14.25,22.35],[-4.0,20.9],[10.0,20.9],[24.0,20.9],[38.0,20.9],[-8.0,0.6],[8.0,0.6],[24.0,0.6],[38.0,0.6]];
  for(const [lx,lz] of lanternCoords){
    const ly=lz>21?courtY+2.54:courtY+2.60;
    const lan=new THREE.Mesh(new THREE.SphereGeometry(0.38,16,12),lanternBody);
    lan.scale.set(1.02,0.86,1.02);lan.position.set(lx,ly,lz);lan.name='内院廊檐红灯笼';group.add(lan);
    campusBox(group,'内院灯笼上金箍',lx,ly+0.31,lz,0.24,0.05,0.24,lanternGold);
    campusBox(group,'内院灯笼下金箍',lx,ly-0.31,lz,0.22,0.05,0.22,lanternGold);
    for(const [tx,tz] of [[-0.07,-0.07],[0.07,-0.07],[-0.07,0.07],[0.07,0.07],[0,0]]){
      campusBox(group,'内院灯笼红金长穗',lx+tx,ly-0.52,lz+tz,0.024,0.38,0.024,tx===0?lanternGold:tasselRed);
    }
  }

  batchStaticBoxes(group);
}

/* 高三楼西侧服务道路与停车带，前庭中心留给行人。 */
{
  const group = new THREE.Group(); group.name = '高三楼西侧服务道路'; scene.add(group);
  const asphalt = new THREE.MeshLambertMaterial({ color: 0x747b7a });
  const white = new THREE.MeshLambertMaterial({ color: 0xe4e5d9 });
  const paver = new THREE.MeshLambertMaterial({ color: 0xbfc5bb });
  campusBox(group, '西侧南北服务道路', -77, 0.035, 155, 11, 0.07, 134, asphalt);
  campusBox(group, '西侧树池步道', -67.3, 0.075, 150, 7.4, 0.15, 124, paver);
  for (let z = 93; z <= 216; z += 12) campusBox(group, '西侧道路中线', -77, 0.078, z, 0.14, 0.012, 4.5, white);
  [99, 150].forEach(z => {
    for (let i = 0; i < 7; i++) campusBox(group, '西侧道路斑马线', -81.4 + i * 1.4, 0.08, z, 0.68, 0.012, 3.4, white);
  });
  const carPaint = new THREE.MeshLambertMaterial({ color: 0xbfc5c0 });
  const glass = new THREE.MeshLambertMaterial({ color: 0x47616b });
  [112, 126, 141, 161, 181, 202].forEach(z => {
    campusBox(group, '西侧停车带车辆', -69.3, 0.58, z, 1.75, 0.80, 4.2, carPaint);
    campusBox(group, '西侧停车带车窗', -69.3, 1.14, z, 1.62, 0.36, 2.2, glass);
    campusBox(group, '西侧停车位标线', -68.5, 0.16, z + 3.5, 3.2, 0.01, 0.10, white);
  });
  const green = new THREE.MeshLambertMaterial({ color: 0x527542, flatShading: true });
  [105, 120, 135, 155, 173, 192, 212].forEach(z => {
    campusBox(group, '西侧行道树树池', -65.1, 0.2, z, 2.3, 0.4, 2.3, white);
    campusBox(group, '西侧行道树树干', -65.1, 1.8, z, 0.18, 3.6, 0.18, white);
    const tree = new THREE.Mesh(new THREE.IcosahedronGeometry(2.35,1),green);
    tree.position.set(-65.1,4.4,z); tree.scale.y=0.78; group.add(tree);
  });
  batchStaticBoxes(group);
}

/* 高二楼已迁至东南角小礼台后方，见前文 */

// 东南角原简化配楼已并入礼台后方的弧形围合教学楼。
// 此处原独立占位楼已由高二—高三折线连接楼替代。

/* 高二楼与高三楼前庭之间的连续树丛，留出看台出口及连接楼通道。 */
{
  const group = new THREE.Group(); group.name = '操场南端高二高三过渡绿地'; scene.add(group);
  const controls = [[49,70],[60,65],[65,69],[65,80],[59,90],[50,92],[45,86]];
  const curve = new THREE.CatmullRomCurve3(controls.map(([x,z]) => new THREE.Vector3(x,0,z)),true,'centripetal');
  const points = curve.getPoints(64).slice(0,-1);
  const shape = new THREE.Shape(points.map(p => new THREE.Vector2(p.x,-p.z)));
  const geometry = new THREE.ShapeGeometry(shape); geometry.rotateX(-Math.PI/2);
  const bed = new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:0x61764c}));
  bed.position.y=0.2; bed.name='高二楼南出口弧形绿地'; group.add(bed);
  const stone=new THREE.MeshLambertMaterial({color:0xd7d8cc});
  points.forEach((a,i)=>{ const b=points[(i+1)%points.length];
    campusBeam(group,'南侧过渡绿地弧形边石',[a.x,0.23,a.z],[b.x,0.23,b.z],0.32,stone);
  });
  const trees=[[53,74,3.3],[61,72,3.2],[61,80,3.8],[56,86,4.0],[49,86,3.0]];
  const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18,0.3,4,7),
    new THREE.MeshLambertMaterial({color:0x6c5942}),trees.length);
  const crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),
    new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),trees.length*3);
  trunks.name='南侧过渡绿地树干'; crowns.name='南侧连续树丛';
  const dummy=new THREE.Object3D(),color=new THREE.Color(),palette=[0x3c602f,0x50763b,0x60834b];
  trees.forEach(([x,z,r],i)=>{
    dummy.position.set(x,2.2,z); dummy.scale.set(1,1,1); dummy.updateMatrix(); trunks.setMatrixAt(i,dummy.matrix);
    [[0,5.4,0,1],[-0.4,5.0,0.3,0.76],[0.4,6.2,-0.2,0.7]].forEach(([dx,y,dz,k],j)=>{
      dummy.position.set(x+dx*r,y,z+dz*r); dummy.scale.set(r*k,r*k*0.85,r*k); dummy.updateMatrix();
      crowns.setMatrixAt(i*3+j,dummy.matrix); color.setHex(palette[(i+j)%3]); crowns.setColorAt(i*3+j,color);
    });
  });
  trunks.instanceMatrix.needsUpdate=true; crowns.instanceMatrix.needsUpdate=true; crowns.instanceColor.needsUpdate=true;
  group.add(trunks,crowns); batchStaticBoxes(group);
}
