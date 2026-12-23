/* 新航拍补齐高三楼后院：前排主楼、等高中间楼、后方最高综合楼依次排列。 */
{
  const group = new THREE.Group(); group.name = '高三楼后院及综合楼';
  group.position.set(SENIOR_SCHOOL.x, 0, SENIOR_SCHOOL.z); group.rotation.y = SENIOR_SCHOOL.angle; group.scale.x=.90; scene.add(group);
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
  const cutX=-39.75,topCX=(cutX+midX1)/2,topW=midX1-cutX;
  const terraceY=5.05+midUpperH*.5;
  campusBox(group,'高三后排同高度七层中间楼',topCX,5.05+midUpperH/2,R.middleZ+1.1,topW,midUpperH,R.middleDepth-2.2,
    [middleSide,middleSide,white,white,middleFront,middleFront]);
  const half=new THREE.MeshLambertMaterial({map:campusWindows(3,3)});
  campusBox(group,'后排临街五楼退台下层',(midX0+cutX)/2,(5.05+terraceY)/2,R.middleZ+1.1,cutX-midX0,terraceY-5.05-.03,R.middleDepth-2.2,
    [half,half,white,white,half,half]);
  campusBox(group,'中间楼灰色平屋面',topCX,R.middleHeight+0.18,R.middleZ,topW+0.4,0.36,R.middleDepth+0.4,roof);
  [-1,1].forEach(sign=>{
    campusBox(group,'中间楼红褐色屋顶檐口',topCX,R.middleHeight+0.6,R.middleZ+sign*(R.middleDepth/2+0.15),topW+0.5,0.5,0.25,red);
  });
  [cutX-0.15,midX1+0.15].forEach(ex=>campusBox(group,'中间楼端头屋顶檐口',ex,R.middleHeight+0.6,R.middleZ,0.25,0.5,R.middleDepth+0.5,red));
  for(let f=1;f<S.floors;f++) {
    const wy=5.05+(f-1)*midUpperH/6;
    [-1,1].forEach(side=>campusBox(group,'中间楼楼层浅色腰线',f>3?topCX:midCX,wy-(side<0?.07:0),R.middleZ+side*(R.middleDepth/2+0.03),(f>3?topW:midW)+0.1,0.14,0.1,white));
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
  // 街侧退台、端墙和双窗与街面同处一个测量坐标系。后楼内部沿用原状。
  {
  const part=(...args)=>campusBox(group,...args);
  const weather=roof,casement=dark,bone=white;
  const streetWing={x:(rearX-rearW/2-62.25)/2,depth:35.4,z:53.1,width:rearX-rearW/2+62.25};
  const {x:wx,z:wz,depth:wd,width:ww}=streetWing,wallX=wx-ww/2,wingH=S.height;
  part('后楼西侧连接翼台基',wx,SENIOR_ENTRY.landingY/2,wz,ww,SENIOR_ENTRY.landingY,wd,white);
  part('后楼西侧连接翼',wx,(SENIOR_ENTRY.landingY+wingH)/2,wz,ww,wingH-SENIOR_ENTRY.landingY,wd,white);
  part('西侧连接翼灰色屋面',wx,wingH+.07,wz,ww+.29,.14,wd+.26,weather);
  for(const sign of [-1,1]){
    part('后翼女儿墙',wx+sign*ww/2,wingH+.46,wz,.26,.88,wd,white);
    part('后翼女儿墙',wx,wingH+.46,wz+sign*wd/2,ww,.88,.27,white);
  }
  // 1 号片 00:16，西侧墙靠中排一端无窗，后侧为成排小窗与顶层开口。
  for(let f=0;f<6;f++){
    const y=1.92+f*3.36;
    for(let j=0;j<8;j++){
      if(f>1&&j===0||f===5&&j>5)continue;
      const z=41.12+j*3.67;
      part('后翼临街深窄窗',wallX-.036,y,z,.086,1.51,1.22,casement);
      part('后翼临街白窗台',wallX-.111,y-.78,z,.245,.13,1.37,white);
    }
    for(const z of [wz-wd/2-.03,wz+wd/2+.03])
      for(const dx of [-7.2,-3.6,0,3.6,7.2])part('后翼短边窗',wx+dx,y,z,1.74,1.56,.085,casement);
  }
  part('西端楼设备间贴墙基座',wx+1.36,wingH+.56,wz+3.33,ww-4.13,1.03,18.14,white);
  part('西端楼设备间平台',wx+1.36,wingH+1.09,wz+3.33,ww-4.01,.095,18.25,bone);
  part('临街屋面透空檐',wallX,wingH+1.28,wz-2.38,.42,.21,17.78,white);
  for(let i=0;i<7;i++)part('临街檐下透空小柱',wallX,wingH+.84,wz-11.11+i*2.91,.35,1.05,.31,white);
  // 临街端旧楼梯的屋顶间、窗带和外框全部取消。五楼平台另与两排门前廊连续生成。
  }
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
const seniorEndAxis={east:11.435,west:10.75};
const SENIOR_COURTYARD = { x0:-49.5,x1:49.5,z0:2.45,z1:19.05,
  groundY:SENIOR_ENTRY.landingY,floorH:(SENIOR_SCHOOL.height-5.05)/6,floors:SENIOR_SCHOOL.floors,height:SENIOR_SCHOOL.height,
  bridgeX0:-19.15,bridgeX1:-13.4,stairX0:-25.75,stairX1:-19.15,
  trees:[[-37.05,7.14,10.10],[-34.5,6.4,16.5],[-7,6.4,15.5],[8,6.4,18.5],[24,6.4,16.5],[27.10,6.4,15],
    [-37.05,14.55,10.08],[-34,15.0,14.5],[-6,15.0,18],[10,15.0,16],[25,15.0,17],[27.32,15.0,14]] };
{
  const C=SENIOR_COURTYARD,S=SENIOR_SCHOOL,R=SENIOR_REAR_LAYOUT;
  const courtY=C.groundY;
  const courtFloorY=f=>f===0?courtY:5.05+(f-1)*C.floorH;
  const group=new THREE.Group();group.name='高三楼露天银杏内院';
  group.position.set(S.x,0,S.z);group.rotation.y=S.angle; group.scale.x=.90;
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
    [(-39.75+midX1)/2,(C.height+5.05)/2,23.185,midX1+39.75,C.height-5.05,windowsMiddle,true],
    [(-39.75+midX0)/2,(courtFloorY(4)+5.05)/2,23.185,-39.75-midX0,courtFloorY(4)-5.05,windowsFrontLowW,true]
  ].forEach(([wx,wy,wz,ww,wh,wmat,reverse])=>{
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(ww,wh),wmat);
    mesh.position.set(wx,wy,wz);if(reverse)mesh.rotation.y=Math.PI;
    mesh.name='银杏内院教室窗门后墙';group.add(mesh);
  });
  for(let f=0;f<C.floors;f++){
    const y=courtFloorY(f);
    [[-1.9,C.z0],[23.4,C.z1]].forEach(([back,edge])=>{
      const z=(back+edge)/2,depth=Math.abs(edge-back)+.15;
      const inwardDz=edge<5?-0.095:0.095;
      const xW0=f>=5?(edge===C.z0?S.westX:-39.75):-49.5,xW1=C.bridgeX0,gwW=xW1-xW0,gxW=(xW0+xW1)/2;
      if(gwW>0.2){
        campusBox(group,'银杏内院西侧逐层外廊楼板',gxW,y-0.1,z,gwW,0.2,depth,f===0?courtPavingMat:floorMat);
        if(f>0){
          // 3/4 层分别通向同排挑台，5 层西口完全敞开。
          const railStart=f>=2&&f<=4?-38.92:xW0;
          const gxW=(railStart+xW1)*.5,gwW=xW1-railStart;
          campusBox(group,'银杏内院白色楼板边梁',gxW,y-0.02,edge,gwW,0.24,0.24,white);
          campusBox(group,'银杏内院红砖外廊栏板',gxW,y+0.52,edge,gwW,0.84,0.13,longBrick);
          campusBox(group,'银杏内院外廊内侧白墙',gxW,y+0.52,edge+inwardDz,gwW,0.84,0.06,parapetInnerWhite);
          campusBox(group,'红砖栏板白色压顶',gxW,y+0.99,edge+inwardDz*0.45,gwW,0.10,0.28,terrazzoMat);
        }
      }
      const xE0=C.bridgeX1,xE1=49.5,gwE=xE1-xE0,gxE=(xE0+xE1)/2;
      campusBox(group,'银杏内院逐层外廊楼板',gxE,y-0.1,z,gwE,0.2,depth,f===0?courtPavingMat:floorMat);
      if(f>0)for(const [l,r] of [[xE0,35.57],[39.34,xE1]]){
        const gxE=(l+r)*.5,gwE=r-l;
        campusBox(group,'银杏内院白色楼板边梁',gxE,y-0.02,edge,gwE,0.24,0.24,white);
        campusBox(group,'银杏内院红砖外廊栏板',gxE,y+0.52,edge,gwE,0.84,0.13,longBrick);
        campusBox(group,'银杏内院外廊内侧白墙',gxE,y+0.52,edge+inwardDz,gwE,0.84,0.06,parapetInnerWhite);
        campusBox(group,'红砖栏板白色压顶',gxE,y+0.99,edge+inwardDz*0.45,gwE,0.10,0.28,terrazzoMat);
      }
    });
  }
  [-49.5,-40.5,-31.5,-18.90,-13.65,-9.2,-0.5,8.5,17.5,26.5,35.5,44.5,49.5].forEach(x=>{
    [C.z0,C.z1].forEach(z=>{
      const colH=x<-39.75?courtFloorY(4):S.height;
      const baseY=5.05;
      campusBox(group,'银杏内院通高白色立柱',x,(colH+baseY)/2,z,0.26,colH-baseY,0.24,white);
    });
  });
  // 六楼和屋顶向临街一侧退回教学楼端面。
  for(const f of [5,6]){
    const y=courtFloorY(f);
    schoolStairs.rail(group,'前排高层尽端护栏',[S.westX,y,-1.86],[S.westX,y,C.z0]);
    schoolStairs.rail(group,'后排高层尽端护栏',[-39.75,y,C.z1],[-39.75,y,23.32]);
  }
  // 东端折返梯有实拍，不能镜像到马路端。
  function eastCourtEnd(){
    const side=1;
    const label='东端',zCenter=seniorEndAxis.east,bridgeFinish=campusRoofFinish('dark');
    // 纵向轴由端墙开间取比，半层平台、上跑、梯口梁、侧窗和栏板共用一条轴。
    const arcZ=2.52,left=zCenter-arcZ,right=zCenter+arcZ;
    // 5 号片 4.40 秒。直肩出柱面后转弧，抵消校区横向缩放，半层落在实跑的板边。
    // 最低一座弧台板底低于人高，外圈要避开树池东侧直通医务室的通路。
    // 挑出部分起于两柱后方，转台与上方各层共用轴线。
    const shoulder=32.35,radius=2.24,rx=radius/.90;
    const full=40.35,turn=36.75,lane=1.135;
    const coping=.135,wall=.86,baseTrim=.071,band=.482;
    const lower=zCenter+lane,upper=zCenter-lane;
    const stone=schoolStairs.stone;
    const cap=schoolStairs.cap;
    const tile=new THREE.MeshLambertMaterial({color:0xece9df,emissive:0x37332c,emissiveIntensity:.43});
    tile.userData.campusSurfaceHint='tile';
    const redFlute=new THREE.MeshLambertMaterial({color:0x87464a,emissive:0x2b1214,emissiveIntensity:.45});
    redFlute.userData.campusSurfaceHint='paint';
    const slat=new THREE.MeshLambertMaterial({color:0x6f393c});
    const grout=new THREE.MeshLambertMaterial({color:0xc79b91});
    const shadow=new THREE.MeshLambertMaterial({color:0x6b5453});
    // 5.mp4 4.20–5.03 秒。弧台边梁低于两侧走廊，后方可辨上行梯板。
    // 在内院一侧转半层，另一跑返回外侧整层平台。中间不穿入走廊板。
    const piece=(name,a,b,z0,z1,y,h,m)=>campusBox(end,label+name,side*(a+b)/2,y,(z0+z1)/2,b-a,h,z1-z0,m);
    const cover=(name,a,b,z0,z1,y,m=floorMat)=>piece(name,a,b,z0,z1,y-.105,.21,m);
    const floors=Array.from({length:C.floors},(_,n)=>courtFloorY(n));
    const end=new THREE.Group();end.name='高三楼'+label+'连接楼梯间';
    end.userData.stairFloors=floors;
    const bays=new THREE.Group();bays.name=label+'梯间侧廊竖向细格';end.add(bays);
    // 5 号片可辨两侧通高的细金属栅和横条砖，弧台自身保留竖向错缝。
    const wire=new THREE.MeshLambertMaterial({color:0xa3a59d});
    const lengthwise=new THREE.MeshLambertMaterial({color:0xa4615c,emissive:0x310e0c,emissiveIntensity:.36});
    function grille(y,a,b){
      const count=Math.ceil((b-a)/.061);
      for(let i=1;i<count;i++){
        const z=a+(b-a)*i/count;
        const bar=campusBox(bays,label+'端廊防护细栅',portA-.005,y+2.055,z,.014,2.048,.014,wire);
        bar.userData.noCollision=true;
      }
      for(const h of [1.08,2.12,3.064]){
        const bar=campusBox(bays,label+'端廊防护横档',portA,y+h,(a+b)/2,.022,.019,b-a,wire);
        bar.userData.noCollision=true;
      }
      for(let i=0;i<10;i++){
        const seam=campusBox(bays,label+'侧廊横条砖缝',portA-.09,y+.134+i*.084,(a+b)/2,.01,.012,b-a,slat);
        seam.userData.noCollision=true;
      }
    }
    end.userData.connection={side:label,floors:C.floors,startZ:C.z0,endZ:C.z1,floorOffset:courtY,roofY:C.height};group.add(end);
    const arcN=64;
    function curveProfile(rx,rz,ring,thick=.17){
      const border=(i,t)=>{
        const a=-Math.PI/2+Math.PI*i/arcN;
        return new THREE.Vector2(side*(shoulder-(rx-t/.90)*Math.cos(a)),-zCenter-(rz-t)*Math.sin(a));
      };
      const points=Array.from({length:arcN+1},(_,i)=>border(i,0));
      if(ring)for(let i=arcN;i>=0;i--)points.push(border(i,thick));
      return new THREE.Shape(points);
    }
    function extruded(name,shape,base,depth,material){
      const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});geometry.rotateX(-Math.PI/2);
      const mesh=new THREE.Mesh(geometry,material);mesh.position.y=base;mesh.name=label+name;end.add(mesh);return mesh;
    }
    function rounded(y){
      const fascia=extruded('楼梯弧形廊台楼板',curveProfile(rx,radius,false),y-.25,.25,tile);
      fascia.userData.halfLanding=y;
      // 片中白梁约为红栏板高的六成。边梁、压顶和背面的直肩均有厚度。
      const arc=(name,d,lo,hi,m,thick=.17)=>extruded(name,
        curveProfile(rx+d/.90,radius+d,true,thick),y+lo,hi-lo,m);
      arc('弧台外圈白梁',.009,-band,-.249,tile,.208);
      arc('弧台白砖下槛',.004,0,baseTrim,white);
      arc('楼梯弧形红砖栏板',0,baseTrim,wall,redFlute);
      arc('弧形压顶暗缝',.012,wall-.036,wall,shadow,.19);
      arc('楼梯弧形白色压顶',.041,wall,wall+coping,white,.246);
      // 按弧长均分竖缝。浅缝收在压顶下，两侧外廊的横缝独立布置。
      for(let j=0;j<=116;j++){
        const a=-Math.PI/2+j*Math.PI/116;
        const x=side*(shoulder-(rx+.006)*Math.cos(a)),z=zCenter+(radius+.005)*Math.sin(a);
        const rib=campusBox(end,label+'外弧红砖竖向分缝',x,y+(wall+baseTrim-.04)/2,z,.015,wall-baseTrim-.043,.014,grout);
        rib.userData.noCollision=true;
      }
      cover('弧台转身板',shoulder,turn,left,right,y,stone);
      piece('弧台白色底梁',shoulder,turn,left,right,y-.286,.17,tile);
      for(const sign of [-1,1]){
        const z=zCenter+sign*(arcZ-.085);
        const edge=zCenter+sign*(radius-.085);
        const short=(name,w,vy,h,m)=>piece(name,shoulder-w*.5,shoulder+w*.5,
          Math.min(z,edge)-.084,Math.max(z,edge)+.084,vy,h,m);
        short('弧台内折白色封梁',.175,y-band/2,band,tile);
        short('弧台内折白砖下槛',.17,y+baseTrim/2,baseTrim,tile);
        short('弧台内折红色栏板',.162,y+(wall+baseTrim)/2,wall-baseTrim,redFlute);
        short('弧台内折白色压顶',.239,y+wall+coping*.5,coping,white);
        piece('弧台直段边梁',shoulder,turn,z-.094,z+.094,y-(band+.355)*.5,band-.355,tile);
        piece('弧台直段白砖下槛',shoulder,turn,z-.089,z+.089,y+baseTrim/2,baseTrim,tile);
        piece('弧台直段红砖栏板',shoulder,turn,z-.085,z+.085,y+(wall+baseTrim)/2,wall-baseTrim,redFlute);
        piece('弧台白色压顶',shoulder,turn,z-.126,z+.126,y+wall+coping*.5,coping,white);
        const outer=zCenter+sign*(lane+2.09/2-.042);
        piece('弧台转入梯段短挡墙',turn-.081,turn+.066,Math.min(outer,z),Math.max(outer,z),y+wall/2,wall,tile);
        piece('弧台转角压顶',turn-.094,turn+.081,Math.min(outer,z),Math.max(outer,z),y+wall+coping*.5,coping,white);
        for(let j=1;j<6;j++){
          const seam=campusBox(end,label+'弧台直肩竖向砖缝',side*(shoulder+(turn-shoulder)*j/6),y+(wall+baseTrim-.045)/2,z+sign*.09,.015,wall-baseTrim-.047,.012,grout);
          seam.userData.noCollision=true;
        }
      }
      const light=new THREE.Mesh(new THREE.CylinderGeometry(.13,.14,.039,14),white);
      light.name=label+'半层吸顶灯';light.position.set(side*(shoulder-.30),y-.267,zCenter);end.add(light);
    }
    // 5 号片的斜栏板后面是灰白面。两跑之间留薄墙，端面收进扶手回转线，
    // 既不填死上部出入口，也不把首层沿廊通行带封掉。墙长和背侧构造按楼板反推。
    const spine=piece('两跑之间的梯井隔墙',turn+.08,full-.08,zCenter-.077,zCenter+.077,
      (courtY+C.height-.21)/2,C.height-.21-courtY,white);
    spine.userData.stairSpine=true;
    for(const z of [zCenter-2.44,zCenter+2.44])
      piece('梯口侧竖向白色构造柱',turn+.40,turn+.66,z-.134,z+.134,(courtY+C.height)/2,C.height-courtY,tile);
    // 5 号片右侧白立边从下层压顶一直顶到上层挑梁。沿弧与直肩交接处落柱。
    for(const sign of [-1,1]){
      const z=zCenter+sign*(radius+.135);
      const support=(a,b)=>piece('弧台折角白柱',shoulder-.122,shoulder+.126,z-.118,z+.118,(a+b)/2,b-a,tile);
      let bottom=courtY;
      for(let f=1;f<floors.length;f++){
        const y=(floors[f-1]+floors[f])/2;
        support(bottom,y-band);bottom=y+wall+coping;
      }
      support(bottom,C.height-.21);
    }
    // 图三右组在第二条穿院连廊上。廊身的两条支臂仅落在整层平台，
    // 不把穿行板伸进半层弧台。左边是弧台、右边是梯厅，两跑各在自己的箭头一侧。
    const portA=35.57,portB=39.34,farEdge=50.94;
    const sideA=zCenter-4.04,sideB=zCenter+4.04,lo=zCenter-2.285,hi=zCenter+2.285;
    const sideWall=(n,x,a,b,y)=>{
      piece(n+'红砖栏板',x-.081,x+.081,a,b,y+.518,.845,lengthwise);
      piece(n+'白色压顶',x-.123,x+.123,a,b,y+.99,.099,white);
      piece(n+'托梁',x-.12,x+.12,a,b,y-.17,.34,white);
    };
    const boundary=(a,b,z,y)=>{
      piece('端廊红砖栏板',a,b,z-.079,z+.079,y+.515,.85,lengthwise);
      piece('端廊水磨石压顶',a,b,z-.12,z+.12,y+.99,.10,white);
      piece('端廊纵梁',a,b,z-.15,z+.15,y-.168,.328,white);
    };
    for(let f=0;f<=C.floors;f++){
      const y=courtFloorY(f),roof=f===C.floors,finish=f?floorMat:courtPavingMat;
      const arms=[[C.z0,sideA],[sideB,C.z1]];
      if(roof){
        // 折返梯上盖在航拍中为一段横向窄顶，纵向接廊窄于梯厅挑檐。
        cover('连接楼平屋盖',shoulder,farEdge,zCenter-2.86,zCenter+2.86,y,bridgeFinish);
        extruded('梯间弧形顶板',curveProfile(rx,radius,false),y-.22,.22,white);
        for(const z of [zCenter-2.83,zCenter+2.83])
          piece('楼梯屋面压边',shoulder,farEdge,z-.093,z+.093,y+.148,.296,white);
        for(const [a,b]of [[C.z0-.94,zCenter-2.86],[zCenter+2.86,C.z1+.94]])
          cover('顶部穿院小廊',portA,portB,a,b,y+.32,bridgeFinish);
        cover('顶盖纵向交口',portA,portB,zCenter-2.86,zCenter+2.86,y+.32,bridgeFinish);
        continue;
      }
      cover('楼梯整层后平台',full,farEdge,sideA,sideB,y,finish);
      for(const [a,b] of arms){
        cover('穿院廊板',portA,portB,a,b,y,finish);
        if(f){
          sideWall('东侧臂',portB,a,b,y);
          sideWall('庭院侧臂',portA,a,b,y);
          if(f<C.floors-1)grille(y,a,b);
        }
      }
      for(const [a,b,z,external] of [[sideA,lo,lo-.056,sideA],[hi,sideB,hi+.056,sideB]]){
        cover('廊侧绕行楼板',portA,full,a,b,y,finish);
        piece('端廊梯井侧矮板',portA,full,z-.072,z+.072,y+.478,.956,tile);
        piece('端廊梯井侧压顶',portA,full,z-.09,z+.09,y+.996,.078,white);
        if(f){
          piece('绕行楼板边梁',portA,full,z-.076,z+.076,y-.174,.338,white);
          sideWall('绕行臂',portA,a,b,y);
          boundary(portB,farEdge,external,y);
        }
      }
      if(f)sideWall('外缘',farEdge,sideA,sideB,y);
      if(f<floors.length-1){
        const mid=(y+floors[f+1])/2;
        rounded(mid);
        const opts={id:'senior-east',width:2.09,count:11,floor:f+1,outer:[side],parapet:.986,spine:true,treadsOnly:true};
        schoolStairs.flight(end,{...opts,name:'内院'+label+'下半跑实体踏步',
          start:[side*full,y,lower],end:[side*turn,mid,lower]});
        schoolStairs.flight(end,{...opts,name:'内院'+label+'上半跑实体踏步',lane:1,
          start:[side*turn,mid,upper],end:[side*full,floors[f+1],upper]});
        const hand=lower-opts.width*.5+.042;
        for(const [x,v] of f?[[turn,mid],[full,y]]:[[turn,mid]])
          schoolStairs.returnRail(end,label+'梯井回折扶手',[side*x,hand],[side*x,2*zCenter-hand],v,(mid-y)/11);
        for(const [z,a] of [[upper-.5*opts.width+.042,zCenter-2.338],[lower+.5*opts.width-.042,zCenter+2.338]]){
          for(const [x,v] of [[turn,mid],[full,z>zCenter?y:floors[f+1]]]){
            const target=x===turn?(z<zCenter?left+.08:right-.08):a;
            campusBeam(end,label+'梯段侧扶手接头',[side*x,v+1.016+(mid-y)/22,z],[side*x,v+1.035,target],.059,cap).userData.noSupport=true;
          }
        }
      }else{
        schoolStairs.rail(end,label+'顶层梯口护栏',[side*full,y,zCenter-.115],[side*full,y,zCenter+2.338]);
      }
    }
    // 梯厅外缘与临院连廊分开落柱，防止把旧东端梯井外框留在原地。
    for(const [x,z]of [[portA,C.z0],[portB,C.z0],[portA,C.z1],[portB,C.z1],
        [portA,sideA],[portB,sideA],[portA,sideB],[portB,sideB],
        [farEdge-.15,sideA+.14],[farEdge-.15,sideB-.14]]){
      campusBox(end,label+'楼梯白色竖向框架',x,(courtY+C.height)/2,z,.28,C.height-courtY,.28,tile);
    }
    for(let f=1;f<C.floors;f++){
      const y=courtFloorY(f);
      for(const z of [C.z0,sideA,sideB,C.z1])piece('廊下横向梁',portA,portB,z-.119,z+.119,y-.19,.32,white);
      for(const [x,z] of [[37.47,5.14],[43.7,zCenter],[37.47,17.17]]){
        const light=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.034,14),white);
        light.name=label+'廊吸顶灯';light.position.set(x,y-.224,z);end.add(light);
      }
    }
    batchStaticBoxes(bays);batchStaticBoxes(end);
    schoolStairs.align(end,'senior-east',0,37.455,.025);
  }
  makeSeniorRoadGallery(group,C,courtFloorY,floorMat,courtPavingMat,white,endBrick);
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
  [[ -45.1, -30.5 ], [ -11.2, 28.54 ]].forEach(([bx0,bx1])=>{
    const bw=bx1-bx0,bx=(bx0+bx1)/2;
    [6.4,15.0].forEach(z=>{
      campusBox(group,'内院银杏种植带',bx,courtY+0.08,z,bw,0.16,5.6,grass);
      [-1,1].forEach(sign=>campusBox(group,'银杏种植带浅色边石',bx,courtY+0.11,z+sign*2.85,bw+0.3,0.22,0.16,curb));
      [bx0,bx1].forEach(ex=>campusBox(group,'银杏树池端部边石',ex,courtY+0.11,z,0.16,0.22,5.7,curb));
    });
  });
  // 独立种子维持其它场景部件的位置。枝条逐层上扬，叶簇呈银杏树的疏松锥形。
  let seed=157349;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  // 临街两株移到挑台外的树池里，避免枝叶进入栏板和五楼通道。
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
      const r=(2.4-tier*0.26)*(0.9+rand()*0.2)*(x===-37.05?.36:1),y=courtY+0.10+h*(0.42+tier*0.125);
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
    if(x>28.35||!stairBed.outside(x,z,1.34))shrubPoints.splice(j,1);
  }
  const shrubs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),shrubPoints.length);
  shrubs.name='银杏树下黄绿与紫叶矮灌木';
  shrubPoints.forEach(([x,z,k],i)=>{dummy.position.set(x,courtY+0.62,z);dummy.rotation.set(0,i,0);dummy.scale.set(1.15,0.65,1.0);dummy.updateMatrix();shrubs.setMatrixAt(i,dummy.matrix);
    color.setHex([0x718344,0x718344,0x51434b][k]);shrubs.setColorAt(i,color);});
  shrubs.instanceMatrix.needsUpdate=true;shrubs.instanceColor.needsUpdate=true;group.add(shrubs);

  // 让出东侧穿院廊，乔灌移至其西侧花圃，医务室墙与消防箱原位保留。
  const soilMat=new THREE.MeshLambertMaterial({color:0x332b21});
  campusBox(group,'花圃深色腐殖土基床',21.65,courtY+0.155,6.4,13.6,0.015,5.4,soilMat);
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
    if(x>28.21||!stairBed.outside(x,z,.38*sc))tuftCoords.splice(j,1);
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
    hMesh.position.set(sx-18.8,courtY+0.58,sz);hMesh.scale.set(rx,ry,rz);hMesh.name='花圃深紫红檵木修剪灌木';group.add(hMesh);
  }
  const slenderBark=new THREE.MeshLambertMaterial({color:0x4c4033});
  const slenderTrunk=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.15,5.8,8),slenderBark);
  slenderTrunk.position.set(18.62,courtY+2.96,7.8);slenderTrunk.name='花圃细干乔木树干';group.add(slenderTrunk);
  const slenderCanopyMat=new THREE.MeshLambertMaterial({color:0x3f6b30,flatShading:true});
  for(const [dx,dy,dz,sr] of [[0,5.5,0,1.65],[-.9,4.9,.5,1.25],[.8,5.1,-.4,1.30]]){
    const cr=new THREE.Mesh(new THREE.IcosahedronGeometry(sr,1),slenderCanopyMat);
    cr.scale.set(1.1,.58,1.05);cr.position.set(18.62+dx,courtY+dy,7.8+dz);cr.name='花圃乔木树冠';group.add(cr);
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

  // 1) 入口轴线上的连廊，两排外廊都保持直通。
  const bridgeCenterX=(C.bridgeX0+C.bridgeX1)/2,bridgeW=C.bridgeX1-C.bridgeX0,bridgeZ0=-1.8,bridgeZ1=23.2,bridgeD=bridgeZ1-bridgeZ0,bridgeCZ=(bridgeZ0+bridgeZ1)/2;
  const bridgeGroup=new THREE.Group();bridgeGroup.name='高三前后排中央连廊天桥';group.add(bridgeGroup);
  const bridgeRoofMat=campusRoofFinish('dark'),bridgeRedMat=new THREE.MeshLambertMaterial({color:0xa76e62});
  const bridgeTopY=C.height;
  campusBox(bridgeGroup,'中央连廊天桥灰色平屋面',bridgeCenterX,bridgeTopY+0.18,bridgeCZ,bridgeW+0.4,0.36,bridgeD+0.4,bridgeRoofMat);
  [-1,1].forEach(sx=>campusBox(bridgeGroup,'中央连廊屋顶红檐边线',bridgeCenterX+sx*(bridgeW/2+0.12),bridgeTopY+0.52,bridgeCZ,0.22,0.44,bridgeD+0.4,bridgeRedMat));
  for(let f=1;f<C.floors;f++){
    const fy=courtFloorY(f),ceilF=f===C.floors-1?bridgeTopY:courtFloorY(f+1);
    campusBox(bridgeGroup,'中央连廊逐层侧廊楼板',bridgeCenterX,fy-0.10,bridgeCZ,bridgeW,0.20,bridgeD,floorMat);
    for(const sx of [-1,1]){
      const edgeX=sx<0?-19.07:-13.48,inwardDx=sx<0?0.095:-0.095;
      campusBox(bridgeGroup,'中央连廊上层纵梁',edgeX+inwardDx*0.5,ceilF-0.24,10.75,0.26,0.42,19.8,white);
      const zSegs=sx<0?[[C.z0,7.85],[12.76,C.z1]]:[[C.z0,C.z1]];
      for(const [zA,zB] of zSegs){
        campusBox(bridgeGroup,'中央连廊外缘边梁',edgeX,fy-0.02,(zA+zB)/2,0.24,0.24,zB-zA,white);
        campusBox(bridgeGroup,'中央连廊外缘红砖栏板',edgeX,fy+0.52,(zA+zB)/2,0.13,0.84,zB-zA,endBrick);
        campusBox(bridgeGroup,'中央连廊内侧白抹灰栏板',edgeX+inwardDx,fy+0.52,(zA+zB)/2,0.06,0.84,zB-zA,parapetInnerWhite);
        campusBox(bridgeGroup,'中央连廊外缘水磨石压顶',edgeX+inwardDx*0.45,fy+0.99,(zA+zB)/2,0.28,0.10,zB-zA,terrazzoMatZ);
      }
      if(sx<0){
        // 图二拐角：楼梯口右侧连接天桥的半高红褐砖上挂横楣与转角横梁（朝西与朝南双面对齐图二拐角）
        campusBox(bridgeGroup,'中央连廊拐角上挂红砖楣',edgeX,ceilF-0.46,14.65,0.18,0.68,3.9,stairFlutedMat);
        campusBox(bridgeGroup,'中央连廊拐角上挂白底梁',edgeX,ceilF-0.84,14.65,0.22,0.12,3.9,white);
        campusBox(bridgeGroup,'中央连廊南口上挂红砖楣',bridgeCenterX,ceilF-0.52,20.55,bridgeW-0.4,0.72,0.18,stairFlutedMat);
        campusBox(bridgeGroup,'中央连廊南口上挂白底梁',bridgeCenterX,ceilF-0.92,20.55,bridgeW-0.4,0.12,0.22,white);
      }
      for(const czCol of [C.z0,6.8,13.6,C.z1]){
        if(sx<0&&czCol===13.6)continue;
        campusBox(bridgeGroup,'中央连廊上层立柱',edgeX+inwardDx*0.3,(fy+ceilF)/2,czCol,0.34,ceilF-fy,0.34,white);
      }
    }
    for(const bzBeam of [6.8,13.6])campusBox(bridgeGroup,'中央连廊上层横梁',bridgeCenterX,ceilF-0.22,bzBeam,bridgeW-0.3,0.36,0.34,white);
  }
  campusBox(bridgeGroup,'中央连廊一楼顶板',bridgeCenterX,midCeilY-0.10,bridgeCZ,bridgeW,0.20,bridgeD,midCeilingMat);
  [3.2,6.84,14.60].forEach((bz,bi)=>{
    for(const bx of [-18.9,-13.65]){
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
  for(const [za,zb] of [[-2.35,3.2],[3.2,6.84],[6.84,14.6],[14.6,23.2]]){
    const zm=(za+zb)/2,len=zb-za-0.54;
    for(const bx of [-18.9,-13.65])campusBox(bridgeGroup,'中央连廊一楼纵向梁',bx,midCeilY-0.21,zm,0.40,0.42,len,midColMat);
    campusBox(bridgeGroup,'中央连廊中轴LED灯管',bridgeCenterX,midCeilY-0.16,zm,0.12,0.05,1.45,midLedMat);
    if(za>=3.2&&zb<=17.0){
      campusBox(bridgeGroup,'中央连廊东侧石条长凳座板',-13.65,courtY+0.34,zm,0.40,0.06,len-0.54,midBenchTop);
      for(const dz of [-len*0.26,len*0.26])campusBox(bridgeGroup,'中央连廊石条长凳支脚',-13.65,courtY+0.16,zm+dz,0.32,0.32,0.16,midBenchLeg);
    }
  }
  // 图三左组下方箭头从右向左。首层门心对准下方一跑，对联、门楣、门口屏风随动。
  const wDoorZ0=10.43,wDoorZ1=12.79,wDoorZC=(wDoorZ0+wDoorZ1)/2,wDoorW=wDoorZ1-wDoorZ0,wDoorH=2.56;
  campusBox(bridgeGroup,'西主楼梯一楼门北侧实墙',-18.9,(courtY+midCeilY)/2,(5.85+wDoorZ0)/2,0.24,midCeilY-courtY,wDoorZ0-5.85,white);
  campusBox(bridgeGroup,'西主楼梯一楼门南侧实墙',-18.9,(courtY+midCeilY)/2,(wDoorZ1+16.6)/2,0.24,midCeilY-courtY,16.6-wDoorZ1,white);
  campusBox(bridgeGroup,'西主楼梯一楼门上过梁墙',-18.9,(courtY+wDoorH+midCeilY)/2,wDoorZC,0.24,midCeilY-courtY-wDoorH,wDoorW,white);
  const wSouthBoard=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.48),brightShowMat);
  wSouthBoard.position.set(-18.706,courtY+1.45,14.72);wSouthBoard.rotation.y=Math.PI/2;wSouthBoard.name='西主楼梯外墙宣传栏';bridgeGroup.add(wSouthBoard);
  const bridgeExitSign=new THREE.Mesh(new THREE.PlaneGeometry(0.68,0.26),exitSignMat);
  bridgeExitSign.position.set(-18.76,courtY+wDoorH+0.20,wDoorZC);bridgeExitSign.rotation.y=Math.PI/2;bridgeExitSign.name='中央连廊右侧楼梯安全出口牌';bridgeGroup.add(bridgeExitSign);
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
    campusBox(bridgeGroup,'楼梯入口大型木雕对联木胎',-18.74,courtY+1.26,czP,0.08,2.46,0.40,carvedWoodMat);
    const cf=new THREE.Mesh(new THREE.PlaneGeometry(0.36,2.38),cMat);
    cf.position.set(-18.69,courtY+1.26,czP);cf.rotation.y=Math.PI/2;cf.name='楼梯入口大型木雕对联';bridgeGroup.add(cf);
  }
  campusBox(bridgeGroup,'楼梯入口木雕横批匾框',-18.74,courtY+wDoorH-0.16,wDoorZC,0.08,0.34,wDoorW,carvedWoodMat);
  const lf=new THREE.Mesh(new THREE.PlaneGeometry(wDoorW-0.10,0.28),lintelCarvedMat);
  lf.position.set(-18.69,courtY+wDoorH-0.16,wDoorZC);lf.rotation.y=Math.PI/2;lf.name='楼梯入口木雕横匾';bridgeGroup.add(lf);

  // 2) 主梯东侧为正门连廊。半层从临后排一跑折向临前排一跑，屋顶按实际开间封板。
  const stairCX=(C.stairX0+C.stairX1)/2,stairW=C.stairX1-C.stairX0,stairZ0=7.14,stairZ1=13.46,stairD=stairZ1-stairZ0,stairCZ=(stairZ0+stairZ1)/2;
  const westStairGroup=new THREE.Group();westStairGroup.name='高三中央连廊西侧主楼梯间';group.add(westStairGroup);
  const pierGrayMat=new THREE.MeshLambertMaterial({color:0xd8d7d0,emissive:0x3c3c38,emissiveIntensity:.45});
  pierGrayMat.userData.campusSurfaceHint='paint';
  const ribbedWallTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#ecebe4';g.fillRect(0,0,w,h);
    g.fillStyle='rgba(145,146,140,0.28)';
    for(let x=0;x<w;x+=16)g.fillRect(x,0,2,h);
  },[2,2]);
  const ribbedWallMat=new THREE.MeshLambertMaterial({map:ribbedWallTex,emissive:0x42423e,emissiveIntensity:.48});
  // 两端灰白收边与平台同轴。
  campusBox(westStairGroup,'西侧主楼梯间转角灰白墙墩',C.stairX0+0.14,(courtY+bridgeTopY)/2,13.03,0.28,bridgeTopY-courtY,.86,pierGrayMat);
  campusBox(westStairGroup,'西侧主楼梯间南侧转角墙墩',stairCX,(5.05+bridgeTopY)/2,stairZ1-0.14,stairW,bridgeTopY-5.05,0.28,pierGrayMat);
  campusBox(westStairGroup,'西侧主楼梯间北端边柱',C.stairX0+0.16,(courtY+bridgeTopY)/2,stairZ0+0.16,0.32,bridgeTopY-courtY,0.32,pierGrayMat);
  // 沿连廊的栏板和梯间侧墙采用同一对洞口边线。原先正对入口的通高背景墙会封死上层。
  for(const [a,b] of [[stairZ0,7.85],[12.76,stairZ1]])
    campusBox(westStairGroup,'西侧主楼梯间内侧竖纹墙垛',-19.23,(5.05+bridgeTopY)/2,(a+b)/2,.18,bridgeTopY-5.05,b-a,ribbedWallMat);
  campusBox(westStairGroup,'西侧主楼梯间屋面',stairCX,bridgeTopY+0.18,stairCZ,stairW+0.4,0.36,stairD+0.4,bridgeRoofMat);
  campusBox(westStairGroup,'西侧主楼梯间红檐',C.stairX0-0.12,bridgeTopY+0.52,stairCZ,0.22,0.44,stairD+0.4,bridgeRedMat);
  campusBox(westStairGroup,'西侧主楼梯间北上过梁',stairCX,midCeilY-0.25,stairZ0+0.12,stairW,0.50,0.24,white);
  campusBox(westStairGroup,'西侧主楼梯间北侧边柱',C.stairX1-0.16,(courtY+bridgeTopY)/2,stairZ0+0.16,0.34,bridgeTopY-courtY,0.34,white);
  const seamGrayMat=new THREE.MeshLambertMaterial({color:0x9c9d96});
  for(let f=1;f<C.floors;f++){
    const fy=courtFloorY(f);
    // 转角灰白墙墩细腻水平分缝凹线（图二细节）
    campusBox(westStairGroup,'转角墙墩水平分缝',C.stairX0-0.005,fy+0.02,13.03,0.016,0.022,.86,seamGrayMat);
    campusBox(westStairGroup,'转角南墙墩水平分缝',stairCX,fy+0.02,stairZ1+0.005,stairW+0.01,0.022,0.016,seamGrayMat);
    // 横向栏板止于侧柱。
    campusBox(westStairGroup,'西侧楼梯间北口边梁',stairCX,fy-0.02,stairZ0+0.12,stairW,0.24,0.24,white);
    campusBox(westStairGroup,'西侧楼梯间竖向红棕格栅栏板',stairCX,fy+0.52,stairZ0+0.12,stairW-0.3,0.84,0.17,stairFlutedMat);
    campusBox(westStairGroup,'西侧楼梯间水磨石压顶',stairCX,fy+0.99,stairZ0+0.12,stairW-0.2,0.10,0.24,terrazzoMat);
    campusBox(westStairGroup,'西侧楼梯间上层梁',stairCX,fy+C.floorH-0.22,stairZ0+0.12,stairW,0.44,0.24,white);
    campusBox(westStairGroup,'西侧楼梯间西口边梁',C.stairX0+0.12,fy-0.02,9.88,0.24,0.24,5.46,white);
    campusBox(westStairGroup,'西侧楼梯间西口竖向红砖栏板',C.stairX0+0.12,fy+0.52,9.88,0.17,0.84,5.36,stairFlutedMat);
    campusBox(westStairGroup,'西侧楼梯间西口水磨石压顶',C.stairX0+0.12,fy+0.99,9.88,0.24,0.10,5.40,terrazzoMatZ);
    campusBox(westStairGroup,'西侧楼梯间西口上层梁',C.stairX0+0.12,fy+C.floorH-0.22,9.88,0.24,0.44,5.46,white);
  }
  const posterMatA=new THREE.MeshLambertMaterial({map:makeTex(128,96,(g,w,h)=>{g.fillStyle='#c4512c';g.fillRect(0,0,w,h);g.fillStyle='#e8efe9';g.fillRect(8,22,w-16,h-30);g.fillStyle='#1f6e3d';g.fillRect(14,52,w-28,28);})});
  const posterMatB=new THREE.MeshLambertMaterial({map:makeTex(128,96,(g,w,h)=>{g.fillStyle='#2b2e30';g.fillRect(0,0,w,h);g.fillStyle='#f4f4ef';g.fillRect(8,8,w-16,h-16);g.fillStyle='#686d70';g.fillRect(18,20,w-36,48);})});
  for(let f=0;f<C.floors-1;f++){
    const fy=courtFloorY(f),nextY=courtFloorY(f+1),mid=(fy+nextY)/2;
    // 下半层平台时，斜托板的胶囊支撑会高于最后一级约 7 mm。
    // 只由既有实体踏面承重；踏面、平台、扶手和托板仍按原坐标渲染并阻挡。
    const opts={id:'senior-center',floor:f+1,name:'中央连廊西侧梯踏步',width:2.236,count:10,outer:[1],treadsOnly:true};
    const near=-20.56,far=-24.04;
    schoolStairs.flight(westStairGroup,{...opts,start:[near,fy,11.53],end:[far,mid,11.53]});
    schoolStairs.flight(westStairGroup,{...opts,lane:1,start:[far,mid,9.05],end:[near,nextY,9.05]});
    campusBox(westStairGroup,'西侧主楼梯层间平台',(near-19.04)/2,nextY-.10,10.28,-19.04-near,.2,5.28,floorMat);
    campusBox(westStairGroup,'西侧主楼梯半层休息平台',(far-25.58)/2,mid-.112,10.28,far+25.58,.224,5.28,floorMat);
    campusBox(westStairGroup,'主楼梯半层平台边梁',far-.092,mid-.186,10.28,.184,.368,5.28,white);
    campusBox(westStairGroup,'主楼梯整层平台边梁',near+.092,nextY-.178,10.28,.184,.352,5.28,white);
    schoolStairs.rail(westStairGroup,'西梯临空平台护栏',[-25.45,mid,7.69],[-25.45,mid,12.87]);
    for(const z of [7.705,12.855]){
      schoolStairs.rail(westStairGroup,'西梯半层转角栏杆',[-25.45,mid,z],[far,mid,z]);
      schoolStairs.rail(westStairGroup,'西梯层间平台边栏',[near,nextY,z],[-19.15,nextY,z]);
    }
    for(const [x,v] of f?[[far,mid],[near,fy]]:[[far,mid]])
      schoolStairs.returnRail(westStairGroup,'主梯内侧转角',[x,10.126],[x,10.454],v,(mid-fy)/10);
    for(const [z,a] of [[7.974,7.705],[12.606,12.855]]){
      for(const [x,v] of [[far,mid],[near,z>10?fy:nextY]]){
        const h=v+1.016+(mid-fy)/20;
        if(!f&&x===near&&z>10)continue;
        for(const d of [0,-.121])campusBeam(westStairGroup,'主梯端部侧扶手接头',
          [x,h+d,z],[x,v+1.035+d,a],d?.032:.056,schoolStairs.cap).userData.noSupport=true;
        campusBox(westStairGroup,'主梯侧扶手转角护柱',x,v+.518,(z+a)/2,.032,1.034,.032,schoolStairs.steel);
      }
    }
    if(f===C.floors-2)schoolStairs.rail(westStairGroup,'西梯到顶护栏',[near,nextY,10.14],[near,nextY,12.87]);
    for(const [pz,pm] of [[7.475,posterMatA],[13.13,posterMatB]]){
      const pst=new THREE.Mesh(new THREE.PlaneGeometry(.64,.48),pm);
      pst.position.set(-19.13,nextY+1.62,pz);pst.rotation.y=Math.PI/2;westStairGroup.add(pst);
    }
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.142,.151,.049,14),white);
    lamp.name='西主梯半层转台灯';lamp.position.set(-24.82,mid-.25,10.29);westStairGroup.add(lamp);
  }
  batchStaticBoxes(bridgeGroup);batchStaticBoxes(westStairGroup);
  schoolStairs.align(westStairGroup,'senior-center',0,C.stairX1,-.056);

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
  makeSeniorCourtCloth(group,C,courtFloorY);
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

// 临街车道、停车与树池由下沉校门断面统一提供。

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
  const trees=[[53,74,3.3],[55.2,76,3.2],[59.5,82.8,3.8],[56,86,4.0],[49,86,3.0]];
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
