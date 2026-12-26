// 二排靠路侧保持连续平廊。只有入口中轴 B 和东端梯，马路端 A 是平廊。
const seniorEndAxis={east:10.50,west:10.75};
function seniorBackDeck(group,name,x0,x1,z0,z1,y,h,m){
  campusBox(group,name,(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,m);
}
/* 新航拍补齐高三楼后院：前排主楼、等高中间楼、后方最高综合楼依次排列。 */
{
  const group = new THREE.Group(); group.name = '高三楼后院及综合楼';
  placeOnSite(group,CAMPUS_PLAN.senior); scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xece9df });
  const red = new THREE.MeshLambertMaterial({ color: 0xa76e62 });
  const roof = new THREE.MeshLambertMaterial({ color: 0xa5a89f });
  const dark = new THREE.MeshLambertMaterial({ color: 0x52646b });
  // 前排高三楼之后还有一栋等高的教学楼，再后方才是红色梯塔最高楼。
  const R = SENIOR_REAR_LAYOUT, S = SENIOR_SCHOOL;
  const midX0 = -49.5, midX1 = 54.0, midW = midX1 - midX0, midCX = (midX0 + midX1) / 2;
  // 中排上层按卫星图窄长灰顶退让。首层走廊和楼梯间后墙仍落在较宽的台基上。
  const midUpperH=R.middleHeight-5.05,midFront=R.middleZ-R.middleDepth/2;
  const upperBack=R.middleUpperBack,rearGallery=upperBack+1.62;
  const upperMid=(midFront+upperBack)/2,upperD=upperBack-midFront;
  // 图三左下红线到达后排第一个柱跨。只有落在天台内的一跨止于五层面。
  const upperStart=-39.75,topCX=(upperStart+midX1)*.5,topW=midX1-upperStart;
  classroomPlates(group,'高三同高度中间楼',classroomRect(upperStart,midX1,midFront+2.2,upperBack),
    5.05,S.floorH,S.floors-1);
  classroomPlates(group,'高三中排临街露台下层',classroomRect(midX0,upperStart,midFront+2.2,upperBack),
    5.05,S.floorH,3);
  campusBox(group,'中间楼灰色平屋面',topCX,R.middleHeight-.095,upperMid,topW+.4,.24,upperD+.4,campusRoofFinish());
  for(const z of [midFront-.15,rearGallery+.05]){
    campusBox(group,'中间楼红褐色屋顶檐口',topCX,R.middleHeight+.38,z,topW+.5,.72,.25,red);
    campusBox(group,'中间楼屋面白压顶',topCX,R.middleHeight+.79,z,topW+.56,.098,.31,white);
  }
  for(const ex of [upperStart-.15,midX1+.15])
    campusBox(group,'中间楼端头屋顶檐口',ex,R.middleHeight+.38,upperMid+.77,.25,.72,upperD+1.95,red);
  for(let f=1;f<S.floors;f++){
    const wy=5.05+(f-1)*midUpperH/(S.floors-1),high=f>=5;
    for(const z of [midFront-.03,upperBack+.03])campusBox(group,'中间楼楼层浅色腰线',high?topCX:midCX,wy-.072,z,(high?topW:midW)+.1,.14,.1,white);
  }
  const retreat=R.middleZ+R.middleDepth/2-upperBack;
  seniorBackDeck(group,'中排首层伸出平屋面',midX0,midX1,upperBack,upperBack+retreat,5.02,.06,campusRoofFinish('mid'));
  for(const [a,b] of rearTowers.gaps(midX0,midX1))campusBox(group,'中排首层屋面边沿',(a+b)/2,5.23,upperBack+retreat,b-a,.46,.18,white);
  for(const x of [-32,29])campusBox(group,'中间楼屋面设备间',x,R.middleHeight+.69,upperMid+.36,3.32,1.38,2.66,white);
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


  // 2 号片 00:52–54。上半部能逐排数出六道窗；底部向两侧加宽，
  // 临街端墙只见一列窄窗。六层分界以下被中排遮住的开间依其余楼层估算。
  const rearW=R.rearWidth,rearX=R.rearCenterX,rearFront=R.rearZ-R.rearDepth/2,midFloor=R.rearHeight/2;
  const blueGray=new THREE.MeshLambertMaterial({color:0x3e505c});
  const rose=new THREE.MeshLambertMaterial({color:0xba6667});
  const trim=new THREE.MeshLambertMaterial({color:0xe4e1dc});
  const bone=campusRoofFinish('pale'),weather=campusRoofFinish('mid');
  const part=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const rearSide=new THREE.MeshLambertMaterial({map:campusWindows(6,5)});
  const rearBack=new THREE.MeshLambertMaterial({map:campusWindows(6,26)});
  // 只后退双塔与连接走廊占用的前带。其余体块仍用原来的宽度、外墙位置与檐高。
  const galleryBack=rearTowers.back,bodyEnd=R.rearZ+R.rearDepth/2;
  const lower=part('后综合楼下部六层',rearX,midFloor/2,(bodyEnd+galleryBack)/2,rearW,midFloor,bodyEnd-galleryBack,[rearSide,white,bone,white,rearBack,white]);
  const upper=part('后综合楼上部六层',rearX,midFloor*1.5,(bodyEnd+galleryBack)/2,rearW,midFloor,bodyEnd-galleryBack,[rearSide,white,bone,white,rearBack,white]);
  upper.userData.windowRows=6;lower.userData.windowRows=6;
  // 这些窗和外机在 00:53 可区分为成对的小方窗及窗间白色窄盒。窗台略出墙。
  const pane=makeTex(256,176,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#232c36');sky.addColorStop(1,'#71818b');
    g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle='#acb5b9';
    for(const y of [0,52,h-6])g.fillRect(0,y,w,6);
    for(const x of [0,80,167,250])g.fillRect(x,0,6,h);
    g.fillStyle='rgba(208,213,207,.37)';g.fillRect(7,58,72,h-65);
  });
  const casement=new THREE.MeshLambertMaterial({map:pane});
  const intake=new THREE.MeshLambertMaterial({color:0x7d898c});
  function rearWindow(x,y,z,w,h,unit=false){
    part('后综合楼浅灰方窗',x,y,z-.038,w,h,.088,casement);
    part('后综合楼窄窗台',x,y-h/2-.03,z-.112,w+.13,.095,.254,trim);
    if(unit){
      part('后综合楼窗间外机',x+1.86,y+.18,z-.137,.81,.73,.29,trim);
      part('后楼外机深色格栅',x+1.9,y+.18,z-.302,.52,.51,.058,intake);
    }
  }
  const halfFloor=R.rearHeight/12;
  const westTower=rearX-R.rearTowerSpan/2,eastTower=rearX+R.rearTowerSpan/2;
  const rows=[[rearX-rearW/2,westTower-2.6,5],[westTower+2.6,eastTower-2.6,10],[eastTower+2.6,rearX+rearW/2,5]];
  rearTowers.build(group,{white,rose,trim,red,weather,blueGray});
  for(const [a,b,n] of rows){
    const mid=(a+b)/2,west=a<westTower,east=b>eastTower,projecting=west||east;
    const z=rearFront-(projecting?3.72:0);
    if(projecting){
      for(const y of [midFloor*.5,midFloor*1.5])
        part('后楼接廊两端保留翼墙',mid,y,(rearFront+galleryBack)/2,b-a,midFloor,galleryBack-rearFront,white);
      part('后楼下层外凸两翼',mid,midFloor/2,rearFront-1.85,b-a,midFloor,3.72,white);
      part('后楼两侧露台面',mid,midFloor+.045,rearFront-1.84,b-a,.09,3.78,weather);
      part('后楼露台栏板',mid,midFloor+.39,z,.16+b-a,.71,.13,white);
    }
    part('后楼中段红色分界线',mid,midFloor-.18,z-.085,b-a,.37,.25,rose);
    part('后楼中段白色线脚',mid,midFloor+.065,z-.135,b-a,.135,.37,white);
    for(let f=0;f<12;f++){
      const y=(f+.53)*halfFloor,high=f>=6,front=high?rearFront:z;
      if(f<6&&west){
        for(let j=0;j<3;j++)part('后楼西端架空暗廊',a+3.815+j*7.63,y,z-.052,7.42,1.92,.13,blueGray);
        part('后楼西端通廊横向白栏板',mid,y-1.36,z-.16,b-a,.99,.31,white);
      }else if(projecting){
        for(let k=0;k<n;k++){
          const adjacent=k===0&&!west;
          const x=a+(k+.5)*(b-a)/n;
          rearWindow(x,y,front,adjacent?3.32:high?2.02:2.44,high?1.49:1.69,high&&k%2===1&&k<n-1);
        }
      }
    }
    if(!east)for(const u of (west?[.36,.80]:[.088,.34,.75,.92])){
      part('后楼低层竖向红线条',a+(b-a)*u,midFloor/2,z-.31,.74,midFloor,.64,rose);
    }
  }
  for(let f=6;f<12;f++)part('后楼临街端面单列窄窗',rearX-rearW/2-.046,(f+.52)*halfFloor,R.rearZ+.83,.112,1.45,1.83,casement);
  part('后综合楼灰色平屋面',rearX,43.34,(galleryBack+bodyEnd+.18)*.5,rearW+.38,.31,bodyEnd+.18-galleryBack,bone);
  for(const [index,[a,b]] of rows.entries()){
    const lo=a-(index===0?.19:0),hi=b+(index===2?.19:0);
    part('后楼梯口两侧屋面板',(lo+hi)/2,43.34,(rearFront-.18+galleryBack)*.5,hi-lo,.31,galleryBack-rearFront+.18,bone);
  }
  for(const s of [-1,1]){
    const x=rearX+s*rearW/2,z=R.rearZ+s*R.rearDepth/2;
    for(const [y,h,m] of [[43.11,1.26,rose],[43.87,.22,trim]]){
      if(s===1)part('后楼红褐色檐口',rearX,y,z,rearW+.46,h,.38,m);
      else for(const [j,[a,b]] of rows.entries()){
        // 两间白色顶室嵌在原来贯穿整片的檐线内。保留窗前空隙。
        const edge=j<2?rearTowers.towers[j].room-2.56:b;
        part('后楼红褐色檐口',(a+edge)*.5,y,z,edge-a,h,.38,m);
      }
      part('后楼侧面红褐色檐线',x,y,R.rearZ,.38,h,R.rearDepth+.46,m);
    }
  }
  // 卫星图后楼南半侧浅卡其屋面格架。实际用途未确认。
  const solarMat = new THREE.MeshLambertMaterial({ color: 0xcab993 });
  for (let gx = rearX-48.3; gx <= rearX+48.32; gx += 4.2) campusBox(group, '后楼屋顶桁架梁', gx, 43.78, R.rearZ + 6.4, 0.32, 0.36, 9.6, solarMat);
  for (let gz = 2.0; gz <= 10.8; gz += 2.2) campusBox(group, '后楼屋顶格架横条', rearX, 43.92, R.rearZ + gz, 98, 0.14, 0.32, solarMat);
  // 1.mp4 00:18 及 2.mp4 00:52。临街六层端楼只在中排之后，前侧保留三级红檐。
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
  const galleryRed=new THREE.MeshLambertMaterial({color:0x8c3831});
  for(let j=0;j<5;j++){
    const y=5.05+j*S.floorH;
    const fronts=[[j>3?upperStart:midX0,midX1,rearGallery]];
    for(const [l,r,z] of fronts)for(const [a,b] of j<2?rearTowers.gaps(l,r):[[l,r]]){
      campusBox(group,'中排南面红砖廊沿',(a+b)/2,y+.49,z,b-a,.87,.16,galleryRed);
      campusBox(group,'中排南面廊沿白色压顶',(a+b)/2,y+.96,z,b-a,.11,.23,white);
    }
    campusBox(group,'中排南廊外挑楼板',j>3?topCX:midCX,y-.1,upperBack+.84,j>3?topW:midW,.19,1.83,white);
  }
  schoolStairs.rail(group,'中排高层临露台侧栏',[upperStart,18.49,upperBack],[upperStart,18.49,rearGallery]);
  for(let k=0;k<=23;k++){
    const x=midX0+.24+k*(midW-.48)/23,z=rearGallery;
    const top=x<upperStart?15.12:21.87;
    campusBox(group,'中排南面廊柱',x,(5.05+top)/2,z,.24,top-5.05,.26,white);
  }
  campusBox(group,'中排南廊顶檐',topCX,21.727,upperBack+.90,topW,.37,1.93,campusRoofFinish());
  // 后内院在首层台基上。原花池底贴在零标高，大半被二米高台基盖住。
  const gardenLevel=SENIOR_ENTRY.landingY;
  const greens=new THREE.MeshLambertMaterial({color:0x50723c});
  const bridgeTrees=new Map([[-15.5,-16.58],[-10.5,-9.94],[26.5,25.33],[31.5,31.92]]);
  for(const [i,x] of [-23,24].entries()){
    campusBox(group,'后内院条形花池',x,gardenLevel+.22,40.4,32,.42,2.84,white);
    campusBox(group,'后内院地被',x,gardenLevel+.41,40.4,31.63,.30,2.5,greens);
    for(let j=0;j<6;j++){
      const small=new THREE.Mesh(new THREE.IcosahedronGeometry(1.44,1),new THREE.MeshLambertMaterial({color:[0x5d8247,0x447237][(j+i)%2]}));
      // 接廊下树冠与纵向步道错开，保留碰撞和原花池边界。
      const oldX=x-12.5+j*5;
      const treeX=bridgeTrees.get(oldX)??oldX;
      const beside=oldX!==treeX;
      small.position.set(treeX,gardenLevel+3.06+.41*Math.sin(j*1.65),40.4);
      // 东侧沿花池背面走向塔门时，低垂的三处树冠收回花池上方。
      const alongDoor=i===1&&oldX<rearTowers.towers[1].link;
      small.scale.set(beside?.76:1.15,1.05+.28*Math.cos(j*5.71),beside?.77:alongDoor?1.04:1.21);
      small.name='后内院树冠';group.add(small);
      campusBox(group,'后院树干',treeX,gardenLevel+1.54,40.4,.22,2.29,.22,dark);
    }
  }
  campusBox(group, '后楼屋顶长设备间', rearX, 44.9, R.rearZ - 1.2, 40.74, 2.8, 7.6, white);
  part('屋面设备间下方深色通风格栅',rearX,44.08,R.rearZ-5.05,40.56,.72,.12,blueGray);
  for(let k=0;k<=12;k++)part('设备间短隔柱',rearX-20.28+k*3.38,44.04,R.rearZ-5.16,.16,.94,.24,white);
  for(let k=0;k<10;k++){
    const x=rearX-47.52+k*10.56,z=R.rearZ+9.39;
    const tank=new THREE.Mesh(new THREE.CylinderGeometry(.92,1,1.66,18),trim);
    tank.position.set(x,44.36,z);tank.name='后楼屋面圆形水箱';group.add(tank);
    part('后楼水箱底座',x,43.58,z,2.18,.26,2.14,roof);
    if(Math.abs(x-rearX)<21)part('后楼屋顶小机座',x,43.87,R.rearZ-9.76,1.97,.76,1.82,white);
  }
  batchStaticBoxes(group);
}

/* 高三楼两栋等高楼之间为露天银杏内院，内侧是红砖栏板的逐层外廊。 */
// 4 号片首帧，外廊两边的红布与东端白框共同约束院宽。沿用首层柱网，
// 上层两侧向内各挑 1.60 米。两道外廊栏板中心相距 16.60 米。
const SENIOR_COURTYARD = { x0:-49.5,x1:49.5,z0:2.45,z1:19.05,
  // 主通廊中线、前排圆厅和二排柱网同轴。9 号片 10.47–12.30 可见西侧入口与东边画屏柱列。
  groundY:SENIOR_ENTRY.landingY, floorH:SENIOR_SCHOOL.floorH, floors:SENIOR_SCHOOL.floors+1,
  height:SENIOR_SCHOOL.height+SENIOR_SCHOOL.floorH, roofLevel:SENIOR_SCHOOL.height,
  bridgeX0:-22.6,bridgeX1:-13.4,stairX0:-29.2,stairX1:-22.6,
  // 9 号片 29.2、46.55 秒和 A039。保留院内两列，树高、密度和间距按层线推算。
  // 只将临街两株移到会议室挑檐外，树冠不穿过通廊与天台。
  trees:[[-36.45,6.17,10.1],[-30.8,6.32,11.48],[-4.3,6.40,9.36],[8.1,6.33,10.2],[24.4,6.35,12.15],[43.85,5.99,9.64],
    [-36.48,15.0,10.54],[-30.6,15.2,9.30],[-5,15.09,11.86],[9.76,15.3,10.15],[25.43,15.15,10.94],[35.86,14.96,9.36]] };
{
  const C=SENIOR_COURTYARD,S=SENIOR_SCHOOL,R=SENIOR_REAR_LAYOUT;
  const courtY=C.groundY;
  const courtFloorY=f=>f===0?courtY:5.05+(f-1)*C.floorH;
  const group=new THREE.Group();group.name='高三楼露天银杏内院';
  placeOnSite(group,CAMPUS_PLAN.senior);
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
  // 院侧不再叠整面门窗图。两端是独立的红檐楼和换层通道。
  const midW=103.5,midCX=2.25;
  for(let f=0;f<C.floors;f++){
    const y=courtFloorY(f);
    [[-1.9,C.z0],[23.4,C.z1]].forEach(([back,edge])=>{
      const z=(back+edge)/2,depth=Math.abs(edge-back)+.15;
      const inwardDz=edge<5?-0.095:0.095;
      const xW0=f>=5?(edge===C.z0?S.westX:-39.75):-49.5,xW1=C.bridgeX0,gwW=xW1-xW0,gxW=(xW0+xW1)/2;
      if(gwW>0.2){
        campusBox(group,'银杏内院西侧逐层外廊楼板',gxW,y-0.1,z,gwW,0.2,depth,f===0?courtPavingMat:floorMat);
        if(f>0){
          // 直线栏板止于各层连通面。二楼整片通厅上不再叠加长栏。
          const railStart=f===1?SENIOR_TERRACE.meeting.second:f<=4?SENIOR_TERRACE.inside:xW0;
          const gxW=(railStart+xW1)*.5,gwW=xW1-railStart;
          campusBox(group,'银杏内院白色楼板边梁',gxW,y-0.02,edge,gwW,0.24,0.24,white);
          campusBox(group,'银杏内院红砖外廊栏板',gxW,y+0.52,edge,gwW,0.84,0.13,longBrick);
          campusBox(group,'银杏内院外廊内侧白墙',gxW,y+0.52,edge+inwardDz,gwW,0.84,0.06,parapetInnerWhite);
          campusBox(group,'红砖栏板白色压顶',gxW,y+0.99,edge+inwardDz*0.45,gwW,0.10,0.28,terrazzoMat);
        }
      }
      const xE0=C.bridgeX1,xE1=49.5,gwE=xE1-xE0,gxE=(xE0+xE1)/2;
      campusBox(group,'银杏内院逐层外廊楼板',gxE,y-0.1,z,gwE,0.2,depth,f===0?courtPavingMat:floorMat);
      if(f>0){
        campusBox(group,'银杏内院白色楼板边梁',gxE,y-0.02,edge,gwE,0.24,0.24,white);
        campusBox(group,'银杏内院红砖外廊栏板',gxE,y+0.52,edge,gwE,0.84,0.13,longBrick);
        campusBox(group,'银杏内院外廊内侧白墙',gxE,y+0.52,edge+inwardDz,gwE,0.84,0.06,parapetInnerWhite);
        campusBox(group,'红砖栏板白色压顶',gxE,y+0.99,edge+inwardDz*0.45,gwE,0.10,0.28,terrazzoMat);
      }
    });
  }
  [-31.5,-22.35,-13.65,-9.2,-0.5,8.5,17.5,26.5,35.5,44.5,49.5].forEach(x=>{
    [C.z0,C.z1].forEach(z=>{
      const colH=S.height;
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
    // 4、5 号片及 9 号片 65.91。弧台在最后一跨，东梯两侧通向前后廊。
    const side=1;
    const label='东端',endX=49.45,zCenter=seniorEndAxis.east;
    // 纵向轴由端墙开间取比，半层平台、上跑、梯口梁、侧窗和栏板共用一条轴。
    const arcZ=2.52,left=zCenter-arcZ,right=zCenter+arcZ;
    // 5 号片 4.40 秒。直肩出柱面后转弧，抵消校区横向缩放，半层落在实跑的板边。
    // 最低一座弧台板底低于人高，外圈要避开树池东侧直通医务室的通路。
    // 挑出部分起于两柱后方，转台与上方各层共用轴线。
    const shoulder=50.20,radius=2.24,rx=radius/CAMPUS_PLAN.senior.sx;
    const full=54.16,turn=50.76,lane=1.135;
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
    const stop=(a,b,z,y)=>schoolStairs.rail(end,label+'转角栏杆',[side*a,y,z],[side*b,y,z],{top:cap});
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
        const bar=campusBox(bays,label+'端廊防护细栅',side*49.451,y+2.055,z,.014,2.048,.014,wire);
        bar.userData.noCollision=true;
      }
      for(const h of [1.08,2.12,3.064]){
        const bar=campusBox(bays,label+'端廊防护横档',side*49.45,y+h,(a+b)/2,.022,.019,b-a,wire);
        bar.userData.noCollision=true;
      }
      for(let i=0;i<10;i++){
        const seam=campusBox(bays,label+'侧廊横条砖缝',side*49.362,y+.134+i*.084,(a+b)/2,.01,.012,b-a,slat);
        seam.userData.noCollision=true;
      }
    }
    end.userData.connection={side:label,floors:C.floors,startZ:C.z0,endZ:C.z1,floorOffset:courtY,roofY:C.height};group.add(end);
    const arcN=64;
    function curveProfile(rx,rz,ring,thick=.17){
      const border=(i,t)=>{
        const a=-Math.PI/2+Math.PI*i/arcN;
        return new THREE.Vector2(side*(shoulder-(rx-t/CAMPUS_PLAN.senior.sx)*Math.cos(a)),-zCenter-(rz-t)*Math.sin(a));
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
        curveProfile(rx+d/CAMPUS_PLAN.senior.sx,radius+d,true,thick),y+lo,hi-lo,m);
      arc('弧台外圈白梁',.009,-band,-.249,tile,.208);
      arc('弧台白砖下槛',.004,0,baseTrim,white);
      // 9 号片 65.91 秒，弧台朝院外一面为红砖，朝向行人的内面为浅色瓷砖。
      const body=arc('楼梯弧形红砖栏板',0,baseTrim,wall,redFlute);
      const geo=body.geometry,normal=geo.attributes.normal,position=geo.attributes.position;
      geo.clearGroups();body.material=[redFlute,tile];
      for(let i=0;i<position.count;i+=3){
        const inward=(position.getX(i)-shoulder)*normal.getX(i)+(position.getZ(i)-zCenter)*normal.getZ(i)<-.1;
        const mat=inward?1:0,last=geo.groups.at(-1);
        if(last&&last.materialIndex===mat)last.count+=3;
        else geo.addGroup(i,3,mat);
      }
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
        const inside=z-sign*.093;
        piece('弧台直肩浅色内衬',shoulder,turn,inside-.011,inside+.011,y+(wall+baseTrim)/2,wall-baseTrim,tile);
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
      piece('梯口侧竖向白色构造柱',51.22,51.48,z-.134,z+.134,(courtY+C.height)/2,C.height-courtY,tile);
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
    // 除休息平台外，端廊只沿梯井两边和后侧通过。转角按楼板实高对齐。
    for(let f=0;f<=C.floors;f++){
      const y=courtFloorY(f),roof=f===C.floors,finish=!f?courtPavingMat:floorMat;
      if(roof){
        cover('连接楼平屋盖',shoulder,58.98,zCenter-3.59,zCenter+3.59,y);
        for(const [a,b] of [[zCenter-3.59,zCenter-radius],[zCenter+radius,zCenter+3.59]])
          cover('梯顶出挑直段',49.43,shoulder,a,b,y,white);
        extruded('梯间弧形顶板',curveProfile(rx,radius,false),y-.22,.22,white);
        piece('楼梯间外侧屋顶红砖栏板',58.76,58.94,zCenter-3.6,zCenter+3.6,y+.52,.84,endBrick);
        continue;
      }
      for(const [a,b] of [[-2.35,zCenter-2.285],[zCenter+2.285,23.25]])
        cover('楼梯走廊楼板',49.43,52.13,a,b,y,finish);
      cover('楼梯整层后平台',full,58.90,zCenter-3.56,zCenter+3.56,y,finish);
      for(const [a,b,z] of [[zCenter-3.51,zCenter-2.285,zCenter-2.338],[zCenter+2.285,zCenter+3.51,zCenter+2.338]]){
        cover('廊侧绕行楼板',52.11,full+.008,a,b,y,finish);
        // 临空边的实心矮板接到侧柱，阶梯在其内侧回折，栏板不越过端平台。
        piece('端廊梯井侧矮板',49.54,full,z-.072,z+.072,y+.478,.956,tile);
        piece('端廊梯井侧压顶',49.54,full,z-.09,z+.09,y+.996,.078,white);
        if(f)piece('绕行楼板边梁',49.49,full,z-.076,z+.076,y-.174,.338,white);
      }
      for(const [a,b] of [[C.z0,left],[right,C.z1]]){
        const z=(a+b)*.5,span=b-a+.05;
        campusBox(end,label+'白色横向边梁',endX,y-(f?.02:.128),z,.26,.25,span,white);
        if(f){
          campusBox(end,label+'楼梯两侧红砖栏板',endX,y+.52,z,.17,.84,span,lengthwise);
          campusBox(end,label+'楼梯两侧白色压顶',endX,y+.99,z,.24,.10,span,white);
          if(f<floors.length-1)grille(y,a,b);
        }
      }
      if(f)for(const [za,zb] of [[-1.8,zCenter-3.59],[zCenter+3.59,23.2]]){
        piece('连接楼外侧红砖栏板',51.915,52.085,za,zb,y+.52,.84,endBrick);
        piece('连接楼外侧栏板压顶',51.88,52.12,za,zb,y+.99,.1,white);
      }
      if(f){
        for(const z of [zCenter-3.47,zCenter+3.47])stop(52.04,58.77,z,y);
      }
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
    const uprights=[C.z0,5.14,left,right,16.13,C.z1];
    for(const z of uprights){
      const central=z===left||z===right;
      const h=central?C.height+.02:C.roofLevel+1.07;
      const bottom=central?courtY:5.05;
      campusBox(end,label+'楼梯白色竖向框架',endX,(h+bottom)/2,z,.33,h-bottom,.326,tile);
      if(central||z===C.z0||z===C.z1)
        campusBox(end,label+'连楼外侧白色竖柱',side*52.0,(h+bottom)/2,z,.292,h-bottom,.285,white);
    }
    for(let f=1;f<C.floors;f++){
      const y=courtFloorY(f);
      for(const z of uprights)
        campusBox(end,label+'廊下横向梁',side*50.79,y-.19,z,2.64,.32,.25,white);
      for(const [x,z] of [[50.58,zCenter-4.46],[55.31,zCenter],[50.58,zCenter+4.26]]){
        const light=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.034,14),white);
        light.name='高三内院'+label+'廊吸顶灯';light.position.set(side*x,y-.224,z);end.add(light);
      }
    }
    // 3、4 号片的东侧尽端，弧台两边可见后退的窗和阑墙，中间给双跑楼梯留口。
    {
      const glass=new THREE.MeshLambertMaterial({color:0x3d4c52});
      const reveal=new THREE.MeshLambertMaterial({color:0x928e81});
      for(let f=1;f<C.floors-1;f++){
        const y=courtFloorY(f);
        for(const [a,b] of [[-.30,zCenter-3.53],[zCenter+3.53,22.23]]){
          const width=b-a,cz=(a+b)*.5;
          campusBox(end,'端廊后窗下墙',52.16,y+.56,cz,.23,1.12,width,white);
          campusBox(end,'端廊后窗上梁',52.16,y+2.994,cz,.24,.73,width,white);
          campusBox(end,'端廊窗台',52.035,y+1.16,cz,.31,.09,width,reveal);
          campusBox(end,'端廊上层暗窗',52.19,y+1.87,cz,.074,1.53,width,glass);
          for(let n=0;n<=6;n++)
            campusBox(end,'内院端廊白色窗梃',52.13,y+1.87,a+width*n/6,.17,1.55,n%3?.064:.34,white);
          campusBox(end,'端廊后窗横框',52.13,y+2.14,cz,.17,.065,width,white);
        }
      }
    }
    // 东端外侧留成通透框架和栏板，楼梯外墙不封成整面实墙。
    {
      [zCenter-3.5,zCenter+3.5].forEach(z=>campusBox(end,'东端外楼梯支撑柱',58.85,(C.height+1.12)/2,z,0.30,C.height+1.12,0.30,white));
      for(let f=0;f<C.floors;f++){
        const y=courtFloorY(f);
        campusBox(end,'东端外楼梯白色横梁',58.85,y-0.02,zCenter,0.26,0.24,7.2,white);
        if(f>0){
          campusBox(end,'东端外楼梯红砖栏板',58.85,y+0.52,zCenter,0.17,0.84,7.0,endBrick);
          campusBox(end,'东端外楼梯栏板压顶',58.85,y+0.99,zCenter,0.24,0.10,7.2,white);
        }
      }
    }
    {
      const broomStickMat=new THREE.MeshLambertMaterial({color:0xb89c72}),broomHeadMat=new THREE.MeshLambertMaterial({color:0x584635});
      for(const [bx,bz] of [[57.81,zCenter-3.14],[58.14,zCenter-3.1]]){
        campusBeam(end,'东端楼梯底清洁扫把杆',[bx,courtY+0.06,bz],[bx+0.25,courtY+1.25,bz],0.022,broomStickMat);
        campusBox(end,'东端楼梯底扫把头',bx,courtY+0.06,bz,0.16,0.10,0.28,broomHeadMat);
      }
    }
    // 9 号片反看挑台，转身位的一侧有竖格栅，杆件止于侧墙，不能横跨梯段。
    for(let f=1;f<floors.length;f++){
      const y=(floors[f-1]+floors[f])*.5;
      const h=floors[f]-floors[f-1]-band-wall-coping;
      for(const z of [left+.06,right-.06]){
        for(let i=0;i<5;i++)
          piece('半层侧格竖杆',shoulder+i*.126,shoulder+i*.126+.018,z-.017,z+.017,
            y+wall+coping+h*.5,h,wire).userData.noCollision=true;
        for(const dh of [.35,1.12])piece('半层侧格横杆',shoulder,turn,z-.014,z+.014,y+wall+coping+dh,.022,wire).userData.noCollision=true;
      }
    }
    batchStaticBoxes(bays);batchStaticBoxes(end);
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

  plantSeniorGarden(group,C);
  const cornerWallMat=new THREE.MeshLambertMaterial({color:0xcfcfc9,emissive:0x2e2f2c,emissiveIntensity:.38});
  const metalBoxMat=new THREE.MeshLambertMaterial({color:0xb8bebc,emissive:0x222524,emissiveIntensity:.28});
  campusBox(group,'花圃左侧内院实墙',44.95,courtY+1.50,0.88,4.20,3.02,0.22,cornerWallMat);
  campusBox(group,'花圃左侧墙嵌入式消防箱',45.20,courtY+1.38,1.01,0.44,0.58,0.06,metalBoxMat);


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
    const tex=makeRecipe(384,1024,(g,w,h)=>{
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
  // 连廊是深灰方格磨石，坡口是浅磨石。纹理重复以实物比例控制，避免一块瓷砖铺满半层。
  const slabMap=makeRecipe(768,768,(c,w,h)=>{
    c.fillStyle='#96928b';c.fillRect(0,0,w,h);
    let seed=59097;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const colors=['#5e5954','#665d51','#4d4c4c','#eae6da','#c4b7a9','#a7a699'];
    for(let i=0;i<38500;i++){
      c.globalAlpha=.26+random()*.42;c.fillStyle=colors[i%colors.length];
      c.fillRect(random()*w,random()*h,.4+random()*2.62,.55+random()*2.43);
    }
    c.globalAlpha=1;c.fillStyle='#57554f';
    for(const k of [0,384]){c.fillRect(k,0,1.8,h);c.fillRect(0,k,w,1.8);}
  },[4,12]);
  slabMap.wrapS=slabMap.wrapT=THREE.RepeatWrapping;
  const bridgeStone=new THREE.MeshLambertMaterial({map:slabMap,emissive:0x403d36,emissiveIntensity:.41});
  bridgeStone.userData.campusSurfaceHint='polishedStone';
  campusBox(bridgeGroup,'中央连廊天桥灰色平屋面',bridgeCenterX,bridgeTopY+0.18,bridgeCZ,bridgeW+0.4,0.36,bridgeD+0.4,bridgeRoofMat);
  [-1,1].forEach(sx=>campusBox(bridgeGroup,'中央连廊屋顶红檐边线',bridgeCenterX+sx*(bridgeW/2+0.12),bridgeTopY+0.52,bridgeCZ,0.22,0.44,bridgeD+0.4,bridgeRedMat));
  for(let f=1;f<C.floors;f++){
    const fy=courtFloorY(f),ceilF=f===C.floors-1?bridgeTopY:courtFloorY(f+1);
    campusBox(bridgeGroup,'中央连廊逐层侧廊楼板',bridgeCenterX,fy-0.10,bridgeCZ,bridgeW,0.20,bridgeD,bridgeStone);
    campusBox(bridgeGroup,'中央连廊浅色吊底',bridgeCenterX,fy-.208,bridgeCZ,bridgeW,.016,bridgeD,white).userData.noCollision=true;
    for(const sx of [-1,1]){
      const edgeX=sx<0?C.bridgeX0+.08:C.bridgeX1-.08,inwardDx=sx<0?0.095:-0.095;
      campusBox(bridgeGroup,'中央连廊上层纵梁',edgeX+inwardDx*0.5,ceilF-0.24,10.75,0.26,0.42,19.8,white);
      const zSegs=sx<0?[[C.z0,9.32],[14.23,C.z1]]:[[C.z0,C.z1]];
      for(const [zA,zB] of zSegs){
        campusBox(bridgeGroup,'中央连廊外缘边梁',edgeX,fy-0.02,(zA+zB)/2,0.24,0.24,zB-zA,white);
        campusBox(bridgeGroup,'中央连廊外缘红砖栏板',edgeX,fy+0.52,(zA+zB)/2,0.13,0.84,zB-zA,endBrick);
        campusBox(bridgeGroup,'中央连廊内侧白抹灰栏板',edgeX+inwardDx,fy+0.52,(zA+zB)/2,0.06,0.84,zB-zA,parapetInnerWhite);
        campusBox(bridgeGroup,'中央连廊外缘水磨石压顶',edgeX+inwardDx*0.45,fy+0.99,(zA+zB)/2,0.28,0.10,zB-zA,terrazzoMatZ);
      }
      if(sx<0){
        // 图二拐角：楼梯口右侧连接天桥的半高红褐砖上挂横楣与转角横梁（朝西与朝南双面对齐图二拐角）
        campusBox(bridgeGroup,'中央连廊拐角上挂红砖楣',edgeX,ceilF-0.46,16.18,0.18,0.68,3.9,stairFlutedMat);
        campusBox(bridgeGroup,'中央连廊拐角上挂白底梁',edgeX,ceilF-0.84,16.18,0.22,0.12,3.9,white);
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
    for(const bx of [-22.35,-13.65]){
      if(bx===-22.35&&bi===2)continue; // 同一位置由枣红门垛收口
      const postZ=bx===-22.35&&bi===1?6.561:bz;
      campusBox(bridgeGroup,'中央连廊一楼方柱',bx,(courtY+midCeilY)/2,postZ,0.54,midCeilY-courtY,0.58,midColMat);
      campusBox(bridgeGroup,'中央连廊方柱脚',bx,courtY+0.08,postZ,0.57,0.16,0.61,midBaseMat);
      campusBox(bridgeGroup,'中央连廊方柱梁托',bx,midCeilY-0.24,postZ,0.64,0.26,0.68,midColMat);
    }
    campusBox(bridgeGroup,'中央连廊一楼横向顶梁',bridgeCenterX,midCeilY-0.23,bz,bridgeW-0.3,0.46,0.44,midColMat);
    const scrMat=midScrollMats[(bi+1)%midScrollMats.length];
    const scr=new THREE.Mesh(new THREE.BoxGeometry(0.64,2.24,0.68),[scrMat,scrMat,midRosewood,midRosewood,scrMat,scrMat]);
    scr.position.set(-13.65,courtY+1.14,bz);scr.name='中央连廊贴柱书法画屏';bridgeGroup.add(scr);
    campusBox(bridgeGroup,'中央连廊画屏边框',-13.65,courtY+2.28,bz,0.67,0.045,0.71,midRosewood);
  });
  for(const [za,zb] of [[-2.35,3.2],[3.2,6.84],[6.84,14.6],[14.6,23.2]]){
    const zm=(za+zb)/2,len=zb-za-0.54;
    for(const bx of [-22.35,-13.65])campusBox(bridgeGroup,'中央连廊一楼纵向梁',bx,midCeilY-0.21,zm,0.40,0.42,len,midColMat);
    campusBox(bridgeGroup,'中央连廊中轴LED灯管',bridgeCenterX,midCeilY-0.16,zm,0.12,0.05,1.45,midLedMat);
    if(za>=3.2&&zb<=17.0){
      campusBox(bridgeGroup,'中央连廊东侧石条长凳座板',-13.65,courtY+0.34,zm,0.40,0.06,len-0.54,midBenchTop);
      for(const dz of [-len*0.26,len*0.26])campusBox(bridgeGroup,'中央连廊石条长凳支脚',-13.65,courtY+0.16,zm+dz,0.32,0.32,0.16,midBenchLeg);
    }
  }
  // 首层近景同时可见金字、胸像和展板。两门垛各在一跑外侧，左侧回跑的斜板下可见院树。
  const doorX=C.bridgeX0+.262,wDoorZ0=9.386,wDoorZ1=14.178;
  const opening=wDoorZ1-wDoorZ0,doorCenter=(wDoorZ0+wDoorZ1)*.5;
  const timber=new THREE.MeshLambertMaterial({color:0x6b4142,emissive:0x5b3940,emissiveIntensity:.75});
  const foyer=(name,x,y,z,w,h,d,m)=>campusBox(bridgeGroup,name,x,courtY+y,z,w,h,d,m);
  function facing(name,x,y,z,w,h,map){
    const m=new THREE.MeshLambertMaterial({map,emissive:0x29221b,emissiveIntensity:.25});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);
    o.position.set(x,courtY+y,z);o.rotation.y=Math.PI/2;o.name=name;bridgeGroup.add(o);o.userData.noCollision=true;
    return o;
  }
  const beamH=midCeilY-courtY-2.571;
  foyer('西主楼梯一楼门上过梁墙',doorX,2.571+beamH/2,doorCenter,.784,beamH,opening,timber);
  for(const [z,text]of [[wDoorZ0-.25,'养天地正气'],[wDoorZ1+.25,'法古今完人']]){
    // 两段同断面。把长对角拼缝分开，避免沿正面持续推行时胶囊在对角线处侧滑。
    const lower=.904;
    foyer('梯口门垛下段',doorX,.5*lower,z,.784,lower,.50,timber);
    foyer('楼梯入口枣红门垛',doorX,(midCeilY-courtY+lower)/2,z,.784,midCeilY-courtY-lower,.50,timber);
    const tex=makeRecipe(320,1536,(g,w,h)=>{
      g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
      g.font='bold 207px KaiTi,STKaiti,serif';
      Array.from(text).forEach((c,i)=>{
        const v=200+i*273;
        g.shadowColor='#563124';g.shadowBlur=5;g.shadowOffsetY=4;g.shadowOffsetX=-3;
        g.fillStyle='#9f6d37';g.fillText(c,156,v+4);
        g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0;g.fillStyle='#efd7a0';g.fillText(c,160,v);
      });
    });
    facing('金字 · '+text,doorX+.398,1.453,z,.488,2.357,tex).material.alphaTest=.32;
  }
  const matEdge=new THREE.MeshLambertMaterial({color:0xab8030,emissive:0x553014,emissiveIntensity:.45});
  const felt=new THREE.MeshLambertMaterial({color:0x872e31,emissive:0x762629,emissiveIntensity:.37});
  foyer('主梯首级地垫包边',-21.764,.004,10.531,1.551,.007,2.276,matEdge).userData.noCollision=true;
  foyer('主梯首级枣红垫',-21.762,.009,10.531,1.51,.004,2.211,felt).userData.noCollision=true;
  // 2020 届影片里两旁为落地银框，展板下方透光。只复现版式，省去人像与个人信息。
  function foyerPanel(k){
    return makeRecipe(1024,512,(g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#ad2b21');sky.addColorStop(.22,'#f1c254');
      sky.addColorStop(.6,'#f3da87');sky.addColorStop(1,'#b73925');
      g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle='#8c2017';g.fillRect(0,0,w,72);
      g.textAlign='center';g.textBaseline='middle';g.font='bold 39px "Microsoft YaHei"';
      g.fillStyle='#ffe09a';g.fillText(['文理并进　再创高考新高','高考风采　铸就辉煌','校园风采'][k],w/2,37);
      g.fillStyle='#9e3726';
      for(const s of [-1,1]){
        g.save();g.translate(s>0?0:w,0);g.scale(s,1);
        g.beginPath();g.moveTo(0,0);g.lineTo(78,0);g.quadraticCurveTo(33,128,22,175);g.lineTo(42,h);g.lineTo(0,h);g.fill();
        g.fillStyle='#e9954a';g.strokeStyle='#ffdc69';g.lineWidth=3;
        for(let j=0;j<10;j++){g.beginPath();g.arc(90+43*j,505,33,Math.PI,Math.PI*2);g.stroke();}
        g.restore();
      }
      for(let i=0;i<(k?5:3);i++){
        const x=61+i*(k?183:310),span=k?166:274;
        g.fillStyle='#a33422';g.fillRect(x,102,span*.65,12);
        for(let j=0;j<3;j++){
          const y=128+j*111;
          g.fillStyle=(i+j)%2?'#deceaa':'#ebe5d3';g.fillRect(x,y,span,83);
          if(!k&&i===2&&j<2){
            for(let m=0;m<12;m++){
              const height=7+4.76*m+(m%3)*5;
              g.fillStyle=m%2?'#b93823':'#c5531b';g.fillRect(x+11+m*21,y+78-height,15,height);
            }
          }else if(k||i===2){
            g.fillStyle='#88a6af';g.fillRect(x+3,y+3,span-6,26);
            g.fillStyle='#90836d';g.fillRect(x+3,y+28,span-6,48);
            for(let m=0;m<4;m++)for(let n=0;n<11;n++){
              g.fillStyle=['#e5e0d2','#669083','#efe8de','#7a5651'][(m+2*n+i+j)%4];
              g.fillRect(x+6+n*(span-8)/11,y+26+m*12,(span-13)/12,9);
            }
          }else{
            g.fillStyle='#855844';
            for(let m=0;m<6;m++)g.fillRect(x+9,y+9+11*m,span-22-(i+m+j)%4*18,4);
          }
          g.fillStyle='#8e3825';g.fillRect(x+14,y+88,span-36,4);
        }
      }
    });
  }
  const polish=new THREE.MeshPhongMaterial({color:0xbeb9af,specular:0xc5c8ce,shininess:66,emissive:0x605956,emissiveIntensity:.48});
  const rim=new THREE.MeshLambertMaterial({color:0x777675,emissive:0x524944,emissiveIntensity:.41});
  for(const [id,[lo,hi]]of [[6.671,8.937],[14.641,17.624],[17.66,20.626]].entries()){
    const z=(lo+hi)/2,w=hi-lo;
    foyer('梯厅宣传栏深色背板',-22.24,1.464,z,.12,1.56,w,rim);
    facing('西主楼梯外墙宣传栏',-22.158,1.47,z,w-.13,1.402,foyerPanel(id));
    for(const s of [-1,1]){
      foyer('首层展板银灰边框',-22.211,1.467+s*.748,z,.169,.071,w,polish);
      foyer('展板内缘压条',-22.136,1.467+s*.702,z,.043,.018,w-.054,rim).userData.noCollision=true;
      foyer('展板落地窄脚',-22.21,1.109,z+s*(w/2-.034),.147,2.216,.073,polish);
    }
  }
  const chips=makeTex(512,512,(g,w,h)=>{
    let value=84251;
    const next=()=>((value=(Math.imul(value,1664525)+1013904223)>>>0)/4294967296);
    g.fillStyle='#e0d5c7';g.fillRect(0,0,w,h);g.globalAlpha=.54;
    const colors=['#847662','#eee8df','#938573','#a5987d','#fffbf7'];
    for(let j=0;j<9400;j++){
      g.fillStyle=colors[j%colors.length];
      g.fillRect(w*next(),h*next(),1+next()*2.92,1+next()*2.79);
    }
  },[5.86,1.002]);
  const treadCap=new THREE.MeshLambertMaterial({map:chips,emissive:0x968272,emissiveIntensity:.49});
  const faceMarble=treadCap.clone();faceMarble.map=chips.clone();faceMarble.map.repeat.set(5.86,.34);
  faceMarble.map.needsUpdate=true;faceMarble.userData.campusSurfaceHint='polishedStone';
  const plaster=new THREE.MeshLambertMaterial({color:0xf1e9db,emissive:0x665949,emissiveIntensity:.52});
  plaster.userData.campusSurfaceHint='paint';
  polish.userData.campusSurfaceHint='metal';
  treadCap.userData.campusSurfaceHint='polishedStone';
  const china=new THREE.MeshLambertMaterial({color:0xece4d7,emissive:0x71645a,emissiveIntensity:.42});
  china.userData.campusSurfaceHint='paint';

  // 2) 主梯东侧为正门连廊。正对楼梯时右侧上行，半层折回左侧，屋顶按实际开间封板。
  const stairCX=(C.stairX0+C.stairX1)/2,stairW=C.stairX1-C.stairX0,stairZ0=8.61,stairZ1=14.93,stairD=stairZ1-stairZ0,stairCZ=(stairZ0+stairZ1)/2;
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
  campusBox(westStairGroup,'西侧主楼梯间转角灰白墙墩',C.stairX0+0.14,(courtY+bridgeTopY)/2,14.50,0.28,bridgeTopY-courtY,.86,pierGrayMat);
  campusBox(westStairGroup,'西侧主楼梯间南侧转角墙墩',stairCX,(5.05+bridgeTopY)/2,stairZ1-0.14,stairW,bridgeTopY-5.05,0.28,pierGrayMat);
  campusBox(westStairGroup,'西侧主楼梯间北端边柱',C.stairX0+0.16,(courtY+bridgeTopY)/2,stairZ0+0.16,0.32,bridgeTopY-courtY,0.32,pierGrayMat);
  // 沿连廊的栏板和梯间侧墙采用同一对洞口边线。原先正对入口的通高背景墙会封死上层。
  for(const [a,b] of [[stairZ0,9.32],[14.23,stairZ1]])
    campusBox(westStairGroup,'西侧主楼梯间内侧竖纹墙垛',C.stairX1-.08,(5.05+bridgeTopY)/2,(a+b)/2,.18,bridgeTopY-5.05,b-a,ribbedWallMat);
  campusBox(westStairGroup,'西侧主楼梯间屋面',stairCX,bridgeTopY+0.18,stairCZ,stairW+0.4,0.36,stairD+0.4,bridgeRoofMat);
  campusBox(westStairGroup,'西侧主楼梯间红檐',C.stairX0-0.12,bridgeTopY+0.52,stairCZ,0.22,0.44,stairD+0.4,bridgeRedMat);
  campusBox(westStairGroup,'西侧主楼梯间北上过梁',stairCX,midCeilY-0.25,stairZ0+0.12,stairW,0.50,0.24,white);
  campusBox(westStairGroup,'西侧主楼梯间北侧边柱',C.stairX1-0.16,(courtY+bridgeTopY)/2,stairZ0+0.16,0.34,bridgeTopY-courtY,0.34,white);
  const seamGrayMat=new THREE.MeshLambertMaterial({color:0x9c9d96});
  for(let f=1;f<C.floors;f++){
    const fy=courtFloorY(f);
    // 转角灰白墙墩细腻水平分缝凹线（图二细节）
    campusBox(westStairGroup,'转角墙墩水平分缝',C.stairX0-0.005,fy+0.02,14.50,0.016,0.022,.86,seamGrayMat);
    campusBox(westStairGroup,'转角南墙墩水平分缝',stairCX,fy+0.02,stairZ1+0.005,stairW+0.01,0.022,0.016,seamGrayMat);
    // 横向栏板止于侧柱。
    campusBox(westStairGroup,'西侧楼梯间北口边梁',stairCX,fy-0.02,stairZ0+0.12,stairW,0.24,0.24,white);
    campusBox(westStairGroup,'西侧楼梯间竖向红棕格栅栏板',stairCX,fy+0.52,stairZ0+0.12,stairW-0.3,0.84,0.17,stairFlutedMat);
    campusBox(westStairGroup,'西侧楼梯间水磨石压顶',stairCX,fy+0.99,stairZ0+0.12,stairW-0.2,0.10,0.24,terrazzoMat);
    campusBox(westStairGroup,'西侧楼梯间上层梁',stairCX,fy+C.floorH-0.22,stairZ0+0.12,stairW,0.44,0.24,white);
  }
  // 五楼回拍可见中央折返梯有浅弧形半层，压顶随弧线展开。位于原中轴梯间，
  // 不占临街通厅。弧度和压顶厚度按投影估算，内边逐段与板面同轴。
  const stairWall=new THREE.MeshLambertMaterial({color:0xf2eee8,emissive:0x64625e,emissiveIntensity:.47});
  stairWall.userData.campusSurfaceHint='tile';
  const stepTrim=new THREE.MeshLambertMaterial({map:makeTerrazzoTex([1,4]),color:0xb4afa4,emissive:0x403a31,emissiveIntensity:.47});
  stepTrim.userData.campusSurfaceHint='polishedStone';
  function mainLanding(y,far){
    const steps=42;
    const side=dx=>Array.from({length:steps+1},(_,i)=>{
      const t=2*i/steps-1;
      return [-29.086-.49*(1-t*t)+dx,11.75+t*2.64];
    });
    function shell(name,rim,h,base,material){
      const shape=new THREE.Shape(rim.map(([x,z])=>new THREE.Vector2(x,-z)));
      const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});
      geo.rotateX(-Math.PI/2);
      const part=new THREE.Mesh(geo,material);part.name=name;part.position.y=base;westStairGroup.add(part);
      return part;
    }
    shell('西侧主楼梯半层休息平台',[...side(0),[far,14.39],[far,9.11]],.224,y-.224,floorMat);
    const arc=(label,lo,hi,dy,h,m)=>shell(label,[...side(lo),...side(hi).reverse()],h,y+dy,m).userData.noSupport=true;
    arc('主梯半层弧台白边梁',-.025,.214,-.423,.423,white);
    arc('主梯半层瓷面矮栏',.013,.186,0,.999,stairWall);
    arc('主梯半层外弧砖带',-.016,.017,.085,.899,stairFlutedMat);
    arc('主梯半层磨石压顶',-.023,.219,.989,.084,stepTrim);
    for(const z of [9.175,14.325]){
      campusBox(westStairGroup,'主梯转台侧收口',(-29.019+far)/2,y+.499,z,29.019+far,.998,.149,stairWall);
      campusBox(westStairGroup,'主梯转台侧压顶',(-29.019+far)/2,y+1.031,z,29.019+far,.084,.186,stepTrim);
    }
  }
  // 首层两边柱间是整跨开口。楼上两边的短墙落在开间边界上。
  // 第一段右手是大块暖白墙砖，内侧是带磨石压顶的实体斜栏板。
  const firstWall=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#e4dcd4';g.fillRect(0,0,w,h);
    g.fillStyle='#c4b9af';
    for(let i=0;i<4;i++){g.fillRect(128*i,0,.91,h);g.fillRect(0,128*i,w,1);}
    g.fillStyle='#fdf8f2';
    for(let i=0;i<4;i++)g.fillRect(0,128*i+1,w,.9);
  },[3.86,1.861]);
  const firstTile=new THREE.MeshLambertMaterial({map:firstWall,emissive:0x8b7e72,emissiveIntensity:.415});
  firstTile.userData.campusSurfaceHint='paint';
  campusBox(westStairGroup,'主梯首层右侧实墙',-25.108,(courtY+5.05)/2,9.237,5.116,5.05-courtY,.302,firstTile);
  const site=(n,x,y,z,w,h,d,m)=>{
    const piece=campusBox(westStairGroup,n,x,courtY+y,z,w,h,d,m);piece.userData.noCollision=true;return piece;
  };
  site('首层主梯明线',-22.938,1.971,9.406,.019,1.331,.021,polish);
  site('首层主梯方开关',-22.938,1.376,9.428,.103,.108,.049,polish);
  site('首层梯间开关面',-22.938,1.381,9.456,.056,.071,.014,china);
  for(const j of [0,1]){
    const x=-23.78-1.665*j,y=2.134+.65*j;
    site('主梯首层木画框',x,y,9.407,.718,.491,.053,timber);
    const ink=makeTex(512,344,(g,w,h)=>{
      g.fillStyle='#f2dec0';g.fillRect(0,0,w,h);
      g.fillStyle='#44382f';g.textAlign='center';g.textBaseline='middle';
      // 画框位置有近景，原文部分被遮，采用入口所见楹联作示意。
      g.font='45px KaiTi,serif';
      const lines=j?['法古今完人','养天地正气']:['养天地正气','法古今完人'];
      lines.forEach((a,i)=>Array.from(a).forEach((c,r)=>g.fillText(c,w*.61-i*112,66+52*r)));
      g.fillStyle='#ae4432';g.fillRect(76,245,33,34);
    });
    const sheet=new THREE.Mesh(new THREE.PlaneGeometry(.662,.437),new THREE.MeshLambertMaterial({map:ink,emissive:0x302015}));
    sheet.position.set(x,courtY+y,9.439);sheet.name='首层小幅字画';sheet.userData.noCollision=true;westStairGroup.add(sheet);
  }
  // 4F 向下的镜头中，两侧是到踏面的暖白色大砖。靠墙一侧不用第二道斜栏挡住字画。
  const landingTile=firstTile.clone();
  landingTile.map=firstWall.clone();landingTile.map.repeat.set(3.69,12.18);landingTile.map.needsUpdate=true;
  for(const [z,name]of [[9.161,'主梯北侧瓷面墙'],[14.359,'主梯南侧瓷面墙']])
    campusBox(westStairGroup,name,stairCX,(5.05+bridgeTopY)/2,z,stairW,bridgeTopY-5.05,.45,landingTile);
  // 毕业片 503–530 秒沿四楼左跑下楼。横幅与扇面画框随坡递降。
  // 画心为按镜头色块绘制的枝叶示意，不复刻原作或署名。
  const galleryImages=[0,1,2].map(id=>{
    const map=makeTex(512,360,(c,w,h)=>{
      c.fillStyle='#f2e6cf';c.fillRect(0,0,w,h);
      c.save();
      if(id===2){
        c.beginPath();c.arc(256,380,327,3.91,5.52);c.arc(256,380,176,5.52,3.91,true);c.closePath();
        c.fillStyle='#fff6e4';c.fill();c.strokeStyle='#cdba92';c.stroke();c.clip();
        for(let i=0;i<16;i++){
          const phi=3.9+i*.108;c.beginPath();c.moveTo(256,380);c.lineTo(256+334*Math.cos(phi),380+334*Math.sin(phi));c.stroke();
        }
      }
      let seed=6184+id;
      const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      c.lineCap='round';
      function branch(x,y,theta,length,n){
        const u=x+length*Math.cos(theta),v=y+length*Math.sin(theta);
        c.lineWidth=n*1.27+1;c.strokeStyle='#50443b';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
        if(n<1){
          for(let j=0;j<7;j++){
            c.fillStyle=['#7a8975','#57606a','#b77b50','#625843','#a54527'][Math.floor(5*rand())];
            c.globalAlpha=.36+.38*rand();c.beginPath();c.ellipse(u+34*rand()-17,v+24*rand()-12,3+8*rand(),3+5*rand(),3*rand(),0,2*Math.PI);c.fill();
          }
          c.globalAlpha=1;return;
        }
        branch(u,v,theta-.27-rand()*.44,length*.765,n-1);
        branch(u,v,theta+.50+rand()*.39,length*.747,n-1);
      }
      branch(237+id*17,301,-1.43-id*.119,76,5);branch(170,284,-1.36-id*.15,59,4);
      c.restore();c.fillStyle='#a5402c';c.fillRect(49,251,20,23);
    });
    return new THREE.MeshLambertMaterial({map,emissive:0x38281a,emissiveIntensity:.34});
  });
  const stairNotice=makeTex(336,288,(g,w,h)=>{
    g.fillStyle='#b52722';g.fillRect(0,0,w,h*.52);
    g.fillStyle='#08754b';g.fillRect(0,h*.52,w,h*.48);
    g.textAlign='center';g.textBaseline='middle';g.font='bold 40px "Microsoft YaHei"';
    g.fillStyle='#f7d779';g.fillText('上下楼梯',168,47);g.fillText('靠右慢行',168,103);
    g.fillStyle='#faf5e5';g.font='bold 32px "Microsoft YaHei"';g.fillText('注意脚下',210,198);
    g.font='22px "Microsoft YaHei"';g.fillText('有序通行',210,246);
    g.fillRect(29,242,78,6);g.fillRect(29,227,55,15);g.fillRect(29,212,33,15);
    g.beginPath();g.arc(61,179,8,0,Math.PI*2);g.fill();
    g.strokeStyle='#faf5e5';g.lineWidth=6;g.beginPath();g.moveTo(59,189);g.lineTo(70,207);g.lineTo(90,215);g.lineTo(97,234);g.moveTo(61,194);g.lineTo(53,207);g.stroke();
  });
  const caution=new THREE.MeshLambertMaterial({map:stairNotice,emissive:0x39291f,emissiveIntensity:.31});
  // 4F 依据 503–530 秒下楼近景，5F 依据另一条 218–221 秒转向片段。
  function fixtures(n,y,below,mid,near,far){
    const fixture=(k,x,v,z,w,h,d,m)=>{
      const p=campusBox(bridgeGroup,k,x,y+v,z,w,h,d,m);
      return p;
    };
    const skin=(...a)=>{const p=fixture(...a);p.userData.noCollision=true;return p;};
    const sign=makeTex(192,224,(c,w,h)=>{
      c.fillStyle='#98232a';c.fillRect(0,0,w,h);c.fillStyle='#fff4e4';
      c.font='bold 132px Arial';c.fillText(n,31,144);c.font='bold 65px Arial';c.fillText('F',111,144);
      c.fillStyle='#343c3d';c.fillRect(0,176,w,48);c.fillStyle='#ede5d0';c.font='26px "Microsoft YaHei"';
      c.fillText('教学楼',52,209);
    });
    const floorLabel=new THREE.Mesh(new THREE.PlaneGeometry(.311,.365),new THREE.MeshLambertMaterial({map:sign}));
    floorLabel.name='中轴梯层号 '+n+'F';floorLabel.rotation.y=Math.PI;
    floorLabel.position.set(-23.029,y+1.955,14.114);floorLabel.userData.noCollision=true;bridgeGroup.add(floorLabel);
    function frame(key,x,v,z,w,h,angle,m){
      const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);
      o.name=key;o.position.set(x,y+v,z);o.rotation.y=angle;o.userData.noCollision=true;bridgeGroup.add(o);
    }
    for(const j of [0,1]){
      const x=-24.051-1.731*j,v=1.524-.795*j;
      skin('中轴梯左墙画框',x,v,14.114,.798,.535,.042,timber);
      frame('中轴梯左墙枝叶画心',x,v,14.088,.742,.49,Math.PI,galleryImages[j]);
      if(n===2)continue; // 首层右墙已有门边字画
      // 511–513 秒从半层回看，右墙两画朝下一层门口降低。按右跑的踏面标高定位，
      // 不套用左跑的降序，避免下方画框在整层楼板和梯口边梁中露头。
      const step=j?8:3,px=near+(far-near)*(step-.5)/10;
      const h=below+(mid-below)*step/10+1.584-y;
      skin('中轴梯转角画框',px,h,9.406,.794,.536,.042,timber);
      frame('中轴梯转角扇面',px,h,9.431,.741,.49,0,galleryImages[j?2:1]);
    }
    if(n>2)frame('半层梯转角红绿提示',far-.544,mid+1.592-y,9.391,.59,.514,0,caution);
    if(n!==4&&n!==5)return;
    const sat=(color,emissive,kind='paint')=>{
      const m=new THREE.MeshPhongMaterial({color,emissive,emissiveIntensity:.42,shininess:56,specular:0xbbc2c4});
      m.userData.campusSurfaceHint=kind;return m;
    };
    const steel=sat(0xbac2c4,0x706e6b,'metal'),steel2=sat(0x8b9498,0x4b494b,'metal');
    const graphite=sat(0x35383a,0x171b1c),red=sat(0xb32c27,0x65201b),pipe=sat(0x34393d,0x171917);
    const post=(name,a,b,r,m)=>{
      const q=new THREE.Vector3(a[0],y+a[1],a[2]),v=new THREE.Vector3(b[0],y+b[1],b[2]).sub(q);
      const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),12),m);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
      o.position.copy(q.addScaledVector(v,.5));o.name=name;o.userData.noCollision=true;bridgeGroup.add(o);
    };
    post('中轴梯廊明管',[-20.994,2.829,2.241],[-20.994,2.829,19.75],.077,pipe);
    post('中轴梯过廊明管',[-22.22,2.866,2.366],[-13.65,2.866,2.366],.085,pipe);
    post('中轴梯靠墙立管',[-22.175,.074,8.33],[-22.175,2.82,8.33],.082,n===4?plaster:steel);
    post('中轴梯连接短管',[-22.175,2.82,8.33],[-21.014,2.82,8.33],.069,pipe);
    for(const z of [3.25,5.92,8.18,10.66,13.07,16.01,18.71])
      skin('中轴梯明管吊架',-20.994,3.006,z,.028,.372,.04,graphite);
    if(n===5){
      fixture('五楼梯侧红色灭火器箱',-22.112,.344,8.901,.389,.688,.504,red);
      skin('灭火器箱门边',-21.915,.328,8.901,.013,.572,.458,graphite);
      skin('灭火器箱门',-21.901,.328,8.901,.013,.55,.432,red);
      const label=makeTex(256,124,(c,w,h)=>{
        c.fillStyle='#b72e27';c.fillRect(0,0,w,h);c.fillStyle='#fff3d6';c.textAlign='center';
        c.font='bold 46px "Microsoft YaHei"';c.fillText('灭火器箱',128,59);
        c.font='bold 23px Arial';c.fillText('FIRE',128,97);
      });
      const plate=new THREE.Mesh(new THREE.PlaneGeometry(.412,.199),new THREE.MeshLambertMaterial({map:label}));
      plate.name='灭火器箱白字';plate.rotation.y=Math.PI/2;plate.position.set(-21.892,y+.457,8.901);
      plate.userData.noCollision=true;bridgeGroup.add(plate);
    }
    const prefix=n===5?'五楼':'四楼';
    for(const [id,z]of [15.881,17.975].entries()){
      fixture(prefix+'饮水柜柜身',-21.995,.458,z,.783,.797,1.812,steel2);
      fixture(prefix+'饮水柜背板',-22.308,1.086,z,.175,.66,1.812,steel);
      skin(prefix+'饮水槽内壁',-21.935,.866,z,.648,.053,1.713,graphite);
      skin(prefix+'饮水槽底',-21.939,.893,z,.521,.024,1.63,steel2);
      fixture(prefix+'饮水槽卷边',-21.59,.881,z,.092,.146,1.819,steel);
      skin(prefix+'饮水柜上沿',-22.294,1.421,z,.229,.058,1.856,steel);
      for(const side of [-1,1]){
        fixture(prefix+'饮水柜侧沿',-21.918,.886,z+side*.869,.752,.148,.081,steel);
        skin('饮水柜门缝',-21.582,.441,z+side*.444,.061,.739,.876,graphite);
        skin('饮水柜双开门',-21.545,.441,z+side*.444,.039,.704,.821,steel);
        skin('饮水柜下脚',-22.008,.059,z+side*.741,.663,.118,.103,graphite);
        for(let j=0;j<4;j++)skin('饮水柜散热窗',-21.522,.199+.039*j,z+side*.448,.017,.014,.43,steel2);
      }
      for(let j=-2;j<=2;j++){
        const u=z+.326*j;
        post('饮水柜水嘴',[-22.223,1.211,u],[-22.043,1.211,u],.029,steel2);
        post('饮水柜出水管',[-22.056,1.212,u],[-22.056,1.141,u],.023,steel);
        skin('饮水柜开关',-22.105,1.255,u,.105,.039,.063,j===-2?red:steel2);
      }
      skin('饮水柜温控面板',-21.511,.701,z-.661,.021,.098,.212,graphite);
      skin('饮水柜状态灯',-21.499,.709,z-.602,.018,.028,.048,red);
      skin('饮水柜排水孔',-21.813,.911,z+.616,.093,.014,.091,graphite);
      if(!id){
        post('饮水柜接地管',[-22.303,.121,14.923],[-22.303,1.824,14.923],.033,white);
        skin('饮水柜墙侧开关盒',-22.326,1.889,14.801,.143,.174,.258,white);
        skin('饮水柜开关',-22.231,1.876,14.801,.072,.08,.139,steel2);
      }
    }
    skin('梯口灯开关',-22.816,1.561,14.097,.167,.161,.051,stepTrim);
    post('梯口灯开关明线',[-22.816,1.59,14.113],[-22.816,3.144,14.113],.017,steel2);
    if(n===4)return;
    fixture('饮水柜旁小桌',-21.995,.836,19.296,.706,.076,.742,stepTrim);
    for(const x of [-22.278,-21.719])for(const z of [19.006,19.59])
      fixture('饮水柜小桌钢脚',x,.395,z,.054,.806,.049,steel2);
    for(const [z,m]of [[19.127,red],[19.386,white],[19.533,steel2]]){
      post('饮水柜随手杯',[-21.823,.883,z],[-21.823,1.028,z],.049,m);
      post('饮水柜杯口',[-21.823,1.028,z],[-21.823,1.033,z],.04,graphite);
    }
    post('五楼饮水柜旁扫帚杆',[-21.749,.089,14.848],[-22.307,1.394,14.985],.022,red);
    skin(prefix+'饮水柜旁扫帚头',-21.749,.056,14.847,.124,.093,.247,graphite);
  }
  const posterMatA=new THREE.MeshLambertMaterial({map:makeTex(128,96,(g,w,h)=>{g.fillStyle='#c4512c';g.fillRect(0,0,w,h);g.fillStyle='#e8efe9';g.fillRect(8,22,w-16,h-30);g.fillStyle='#1f6e3d';g.fillRect(14,52,w-28,28);})});
  for(let f=0;f<C.floors-1;f++){
    const fy=courtFloorY(f),nextY=courtFloorY(f+1),mid=(fy+nextY)/2;
    // 下半层平台时，斜托板的胶囊支撑会高于最后一级约 7 mm。
    // 只由既有实体踏面承重；踏面、平台、扶手和托板仍按原坐标渲染并阻挡。
    const opts={solidCoping:stepTrim,id:'senior-center',floor:f+1,name:'中央连廊西侧梯踏步',width:2.236,count:10,outer:[-1,1],parapet:.975,treadsOnly:true};
    const near=-24.01,far=-27.49;
    // 122 秒正侧近景能沿右墙数出十二道踏步前缘。第一段贴门垛起步，
    // 原半层转台、二层以上和回跑的轴线及高程不变。长度按开间近似。
    const trim={top:treadCap,face:faceMarble,side:plaster,nose:plaster};
    const approach={count:f?10:12,wallSkirt:f?china:null,railSides:[1],finish:trim};
    schoolStairs.flight(westStairGroup,{...opts,...approach,start:[f?near:-22.54,fy,10.52],end:[far,mid,10.52]});
    schoolStairs.flight(westStairGroup,{...opts,lane:1,railSides:f?[1]:[-1,1],wallSkirt:f?china:null,finish:trim,start:[far,mid,13.00],end:[near,nextY,13.00]});
    campusBox(westStairGroup,'西侧主楼梯层间平台',(near-22.49)/2,nextY-.10,11.75,-22.49-near,.2,5.28,floorMat);
    mainLanding(mid,far);
    campusBox(westStairGroup,'主楼梯半层平台边梁',far-.092,mid-.186,11.75,.184,.368,5.28,white);
    campusBox(westStairGroup,'主楼梯整层平台边梁',near+.092,nextY-.178,11.75,.184,.352,5.28,white);
    for(const [x,v] of f?[[far,mid],[near,fy]]:[[far,mid]]){
      const top=1.016+(mid-fy)/20;
      campusBox(westStairGroup,'主梯白色中栏收口',x,v+top*.5,11.76,.118,top,.338,stairWall).userData.noSupport=true;
      campusBox(westStairGroup,'主梯中栏磨石顶',x,v+top,11.76,.144,.067,.375,stepTrim).userData.noSupport=true;
    }
    if(f===C.floors-2)schoolStairs.rail(westStairGroup,'西梯到顶护栏',[near,nextY,9.16],[near,nextY,11.92]);
    {
      const pst=new THREE.Mesh(new THREE.PlaneGeometry(.582,.485),posterMatA);
      pst.position.set(C.stairX1+.029,nextY+1.62,14.58);pst.rotation.y=Math.PI/2;westStairGroup.add(pst);
    }
    fixtures(f+2,nextY,fy,mid,near,far);
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.142,.151,.049,14),white);
    lamp.name='西主梯半层转台灯';lamp.position.set(-28.27,mid-.25,11.76);westStairGroup.add(lamp);
  }
  batchStaticBoxes(bridgeGroup);batchStaticBoxes(westStairGroup);

  // 3) 高三二排一楼敞开柱廊（图二/图三/图五：两侧列 cz=23.2 与 cz=29.4 均包覆红木书法画屏，内侧墙体退至 30.8 留出右侧方柱廊道）
  seniorBackDeck(group,'高三二排一楼白灰顶板',midCX-midW/2,midCX+midW/2,
    R.middleZ-R.middleDepth/2,R.middleZ+R.middleDepth/2,midCeilY-.106,.188,midCeilingMat);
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
      for(const cz of [23.2,29.4,35.6]){
        const south=cz===35.6&&xm>-13.5&&xm<-6;
        campusBox(group,'二排一楼纵向梁',xm,midCeilY-.21,south?35.746:cz,bw,.42,south?.30:.40,midColMat);
      }
      campusBox(group,'二排走廊中轴LED灯管',xm,midCeilY-0.16,26.3,1.65,0.05,0.14,midLedMat);
      const isCentralBay=(xm>-22.2&&xm<-13.8);
      if(!isCentralBay){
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
  const mottoWallTex=makeRecipe(1024,512,(g,w,h)=>{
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
  // 3、4 号片里可见两侧栏板外的绛色横幅和走廊内的红灯笼。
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


/* 高二楼与高三楼前庭之间的连续树丛，留出看台出口及连接楼通道。 */
{
  const group = new THREE.Group(); group.name = '操场南端高二高三过渡绿地'; scene.add(group);
  const controls = [[42,70],[49,69],[53,73],[54,82],[49,95],[43,102],[35,96],[39,84]];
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
  const trees=[[45,73,3.3],[45.47,78.1,3.2],[50,84,3.8],[44,92,4.0],[40,96,3.0]];
  const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18,0.3,4,7),
    new THREE.MeshLambertMaterial({color:0x6c5942}),trees.length);
  const crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),
    new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),trees.length*3);
  trunks.name='南侧过渡绿地树干'; crowns.name='南侧连续树丛';
  const dummy=new THREE.Object3D(),color=new THREE.Color(),palette=[0x3c602f,0x50763b,0x60834b];
  trees.forEach(([x,z,r],i)=>{
    dummy.position.set(x,2.2,z); dummy.scale.set(1,1,1); dummy.updateMatrix(); trunks.setMatrixAt(i,dummy.matrix);
    [[0,5.4,0,1],[-0.4,5.0,0.3,0.76],[0.4,6.2,-0.2,0.7]].forEach(([dx,y,dz,k],j)=>{
      dummy.position.set(x+dx*r,y,z+dz*r); dummy.scale.set(r*k,r*k*0.85,r*k);
      // 两棵树从场侧伸入高二西梯。保持树干和西缘，按山墙外皮收回冠幅。
      if(i<2){
        const west=dummy.position.x-dummy.scale.x,east=Math.min(46.37,dummy.position.x+dummy.scale.x);
        dummy.position.x=(west+east)/2;dummy.scale.x=(east-west)/2;
      }
      dummy.updateMatrix();
      crowns.setMatrixAt(i*3+j,dummy.matrix); color.setHex(palette[(i+j)%3]); crowns.setColorAt(i*3+j,color);
    });
  });
  trunks.instanceMatrix.needsUpdate=true; crowns.instanceMatrix.needsUpdate=true; crowns.instanceColor.needsUpdate=true;
  group.add(trunks,crowns); batchStaticBoxes(group);
}
