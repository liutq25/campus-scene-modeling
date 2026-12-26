/* 高一楼西北侧白楼。1 号片 00:53–60 的五帧逆向航拍可以区分沿街翼和朝院坪的正面。 */
{
  buildJuniorSchool();
  const T=CAMPUS_PLAN.westTower,H=T.roof,D=T.depth,W=T.width;
  const wing=new THREE.Group();wing.name='高一白楼临街长翼与屋顶花园';
  wing.position.set(T.x,0,T.z);wing.userData.plan=T;scene.add(wing);
  const box=(name,x,y,z,w,h,d,m)=>campusBox(wing,name,x,y,z,w,h,d,m);
  const white=new THREE.MeshLambertMaterial({color:0xe7e7e0}),edge=new THREE.MeshLambertMaterial({color:0xc6cbc6});
  const shadow=new THREE.MeshLambertMaterial({color:0x3e5359}),concrete=campusRoofFinish('mid');
  const streetRoom=new THREE.MeshLambertMaterial({map:juniorWindowTexture(13,10)});
  const endTex=makeRecipe(768,2048,(c,w,h)=>{
    c.fillStyle='#e2e1da';c.fillRect(0,0,w,h);
    for(let i=0;i<13;i++){
      const rh=h/13;
      for(const [l,r,n] of [[.14,.47,6],[.71,.80,2],[.84,.92,2]]){
        if(i>9&&l>.53)continue;
        const x=l*w,y=(i+.18)*rh,sw=(r-l)*w,sh=rh*.52;
        c.fillStyle='#bcc5c2';c.fillRect(x-3,y-5,sw+6,sh+8);
        c.fillStyle='#35454e';c.fillRect(x,y,sw,sh);
        c.fillStyle='#8e9b9a';c.fillRect(x,y+sh*.18,sw,4);
        for(let j=1;j<n;j++)c.fillRect(x+sw*j/n-2,y,4,sh);
      }
      if(i>=9){c.fillStyle='#9eaaa9';c.fillRect(0,(i+.90)*rh,w,3);}
    }
  });
  const end=new THREE.MeshLambertMaterial({map:endTex});
  // 转翼前端和高一白楼错角相接，临街面保持与道路平行。
  const wallH=H-4.25;
  box('西北高层北向转翼',W/2,4.25+wallH/2,12.12,W,wallH,24.24,
    [streetRoom,white,concrete,white,white,end]);
  box('西北白楼转翼后部首层',W/2,2.125,12.12,W,4.25,24.24,
    [shadow,shadow,concrete,white,white,shadow]);
  box('白楼沿街柱廊端部实墙',1.34,2.125,D/2,2.68,4.25,D,white);
  box('白楼沿街侧窗后墙',1.48,4.25+wallH/2,D/2,2.66,wallH,D,white);
  const podiumTop=15.68;
  const glass=new THREE.MeshLambertMaterial({map:juniorWindowTexture(10,10,false,true)});
  box('白楼朝街十列廊窗',.008,podiumTop+(H-podiumTop)/2,D/2,.034,H-podiumTop,D,glass);
  const row=(H-podiumTop)/10;
  for(let j=0;j<10;j++){
    const y=podiumTop+j*row;
    box('白楼沿街外廊栏板',-.25,y+.47,D/2,.28,.95,D,white);
    box('白楼沿街外廊暗缝',-.225,y+1.06,D/2,.11,.055,D,shadow);
    box('白楼沿街层间压檐',-.25,y-.10,D/2,.54,.32,D,edge);
  }
  for(let j=0;j<=10;j++)box('沿街窗间立柱',-.18,(podiumTop+H)/2,.15+(D-.3)*j/10,.38,H-podiumTop,.30,white);
  const bottomGlass=new THREE.MeshLambertMaterial({map:juniorWindowTexture(1,10,false,true)});
  for(let i=0;i<3;i++){
    const y=4.25+i*(podiumTop-4.25)/3;
    box('白楼下段通长廊窗',-.026,y+1.89,D/2,.06,3.62,D,bottomGlass);
    box('白楼下段水平实墙',-.21,y+.74,D/2,.41,1.56,D,white);
    box('白楼下段水平过梁',-.21,y+3.56,D/2,.41,.62,D,white);
    for(const z of [.27,4.16,27.8,D-.30])box('白楼下段窗间墩',-.24,y+2.25,z,.48,2.63,.53,white);
  }
  box('高层转翼屋顶平台',W/2-.24,H+.073,D/2,W+.64,.24,D+.15,concrete);
  for(const z of [.15,D-.15])box('白楼转翼屋面横向女儿墙',W/2-.19,H+.57,z,W+.68,.94,.26,white);
  for(const x of [-.28,W-.1])box('白楼转翼屋面纵向女儿墙',x,H+.57,D/2,.25,.94,D,white);
  const soil=new THREE.MeshLambertMaterial({color:0x79713a}),plant=new THREE.MeshLambertMaterial({color:0x668038});
  const silver=new THREE.MeshLambertMaterial({color:0xc3cbd0});silver.userData.campusSurfaceHint='metal';
  const rootH=H+.19;
  box('转翼屋面草坪',5.4,rootH+.095,17.6,10.5,.18,33.9,soil);
  box('设备水管走线槽',13.03,rootH+.19,17.65,3.44,.44,31.55,concrete);
  box('转翼花园北角机房',18.14,rootH+1.66,2.30,3.20,3.33,3.89,white);
  box('转翼小机房屋盖',18.14,rootH+3.37,2.30,3.42,.16,4.12,concrete);
  box('转翼花园南端设备间',4.95,rootH+1.04,33.80,8.25,2.10,4.18,white);
  box('花园设备间屋面',4.95,rootH+2.13,33.80,8.4,.18,4.24,concrete);
  box('花园设备间暗色横窗',4.95,rootH+1.12,31.68,5.8,.70,.055,shadow);
  const tankGeo=new THREE.CylinderGeometry(1.06,1.06,2.48,24),lipGeo=new THREE.CylinderGeometry(1.09,1.09,.06,24);
  const shrubGeo=new THREE.IcosahedronGeometry(1,1);
  // 背面可辨八个银色顶盖，靠近北端的两个相距很近。
  for(const [i,zz] of [4.4,6.83,10.9,15.0,19.1,23.2,27.3,31.4].entries()){
    const tank=new THREE.Mesh(tankGeo,silver);tank.position.set(13.13,rootH+1.73,zz);tank.name='白楼屋顶圆柱形水罐';wing.add(tank);
    for(const dy of [.53,1.29,2.17,2.94]){
      const lip=new THREE.Mesh(lipGeo,edge);lip.position.set(13.13,rootH+dy,zz);lip.name='水罐金属箍';wing.add(lip);
    }
    box('水罐底座',13.13,rootH+.45,zz,2.39,.19,2.31,white);
    box('水罐横向接管',11.62,rootH+.67,zz,1.29,.13,.13,silver);
    for(let j=0;j<3;j++){
      const shrub=new THREE.Mesh(shrubGeo,plant);
      const s=1.12+.52*Math.sin(i*3.41+j*2.1);
      shrub.position.set(j===2?16.05:8.53-3.5*j,rootH+s*.77,zz+.31*j);
      shrub.scale.set(s*1.16,j===1?s*.5:s,s*.98);shrub.rotation.y=i;
      shrub.name='转翼屋顶小乔木树冠';wing.add(shrub);
    }
  }
  box('水罐通长管线',11.17,rootH+.66,18,.12,.12,30.5,silver);
  batchStaticBoxes(wing);
  // 高出半层的机房和两只横卧的不锈钢罐，位置以老视频屋顶为准。
  const upper=new THREE.Group();upper.name='高一白楼顶层机房与横罐';juniorSite.add(upper);
  const trim=(n,x,y,z,w,h,d,m)=>campusBox(upper,n,x,y,z,w,h,d,m);
  const roof1=H+3.84;
  trim('白楼顶开廊旁机房',-51.15,H+1.96,-125.63,23.9,3.71,11.78,white);
  trim('白楼顶机房窗阵',-51.15,H+1.83,-131.55,23.9,3.41,.12,new THREE.MeshLambertMaterial({map:juniorWindowTexture(1,5)}));
  trim('白楼顶机房压顶',-51.15,roof1,-125.63,24.23,.23,11.98,concrete);
  for(const z of [-131.54,-119.74])trim('机房天面挡水沿',-51.15,roof1+.29,z,24.4,.46,.24,edge);
  for(const x of [-63.14,-39.16])trim('机房天面挡水沿',x,roof1+.29,-125.64,.23,.46,11.89,edge);
  for(const z of [-126.66,-123.23]){
    const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.96,.96,5.44,24),silver);
    barrel.name='机房屋面横卧圆罐';barrel.rotation.z=Math.PI/2;barrel.position.set(-53.19,roof1+1.25,z);upper.add(barrel);
    for(const x of [-55.3,-51.1])trim('机房屋面横罐支座',x,roof1+.43,z,.39,.72,2.14,edge);
  }
  batchStaticBoxes(upper);
}

/* 东北侧高层（照片右侧的白色高楼）及连接楼 */
{
  // 西南屋角是两张俯视图与 2 号片 00:16、00:57 的共同参照。长边顺山脚向北。
  const T=CAMPUS_PLAN.eastTower,lift=2.6,rw=T.width,rd=T.depth,rh=T.roof-lift,rx=rw/2,rz=-rd/2;
  const eastWing=new THREE.Group();eastWing.name='高一东端依山高层与裙房';
  eastWing.position.set(T.x,0,T.z);eastWing.rotation.y=THREE.MathUtils.degToRad(T.degrees);
  eastWing.userData.plan=T;scene.add(eastWing);
  // 照片 02 右侧十二层白楼：左侧面为成对内凹结构窗网，右侧面为三跨深阴影开敞阳台外廊
  const gridGrain=prepareSpeckle(2400,.035,false);
  const neGridTex = makeRecipe(1024, 2048, (g, w, h) => {
    g.fillStyle = '#d4d6d0'; g.fillRect(0, 0, w, h);
    const cols = 11, rows = 12, padX = 62, padY = 34;
    const cw = (w - padX * 2) / cols, ch = (h - padY * 2) / rows;
    for (let r = 0; r < rows; r++) {
      const y = padY + r * ch;
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(padX, y + 6, w - padX * 2, 5);
      g.fillStyle = '#dfe1db'; g.fillRect(0, y + ch - 10, w, 10);
      for (let c = 0; c < cols; c++) {
        const x = padX + c * cw;
        g.fillStyle = '#b4b7b0'; g.fillRect(x + cw * 0.10, y + ch * 0.16, cw * 0.80, ch * 0.62);
        const darkGlass = (r + c) % 4 === 0 ? '#37484e' : '#25343a';
        g.fillStyle = darkGlass;
        g.fillRect(x + cw * 0.15, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.fillRect(x + cw * 0.54, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.strokeStyle = '#cfd4cf'; g.lineWidth = 2;
        g.strokeRect(x + cw * 0.15, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.strokeRect(x + cw * 0.54, y + ch * 0.22, cw * 0.31, ch * 0.50);
      }
    }
    gridGrain(g,w,h);
  });
  const loggiaGrain=prepareSpeckle(2200,.03,false);
  const neLoggiaTex = makeRecipe(1024, 2048, (g, w, h) => {
    g.fillStyle = '#dfe1db'; g.fillRect(0, 0, w, h);
    const rows = 12, padX = 52, padY = 34, ch = (h - padY * 2) / rows;
    const bays = [[0.14, 0.22], [0.41, 0.22], [0.68, 0.22]];
    for (let r = 0; r < rows; r++) {
      const y = padY + r * ch;
      // Side small stairwell window on far left pier (visible in photo 02)
      g.fillStyle = '#2c3b41'; g.fillRect(padX * 0.62, y + ch * 0.26, 32, ch * 0.40);
      g.strokeStyle = '#cfd4cf'; g.lineWidth = 2; g.strokeRect(padX * 0.62, y + ch * 0.26, 32, ch * 0.40);
      bays.forEach(([bx, bw], bIdx) => {
        const x = w * bx, ww = w * bw;
        const lg = g.createLinearGradient(0, y + ch * 0.14, 0, y + ch * 0.58);
        lg.addColorStop(0, '#222d31'); lg.addColorStop(0.55, '#354348'); lg.addColorStop(1, '#4b585c');
        g.fillStyle = lg; g.fillRect(x, y + ch * 0.14, ww, ch * 0.44);
        // Back wall door/window frames inside recessed balcony
        g.strokeStyle = 'rgba(195,204,200,0.45)'; g.lineWidth = 2;
        g.strokeRect(x + ww * 0.14, y + ch * 0.20, ww * 0.34, ch * 0.36);
        g.strokeRect(x + ww * 0.54, y + ch * 0.20, ww * 0.32, ch * 0.36);
        // Top guardrail bar + solid white balcony parapet & drip shadow
        g.fillStyle = '#9aa3a0'; g.fillRect(x, y + ch * 0.52, ww, 3);
        g.fillStyle = '#e7e9e3'; g.fillRect(x, y + ch * 0.58, ww, ch * 0.32);
        g.fillStyle = '#b4b9b3'; g.fillRect(x, y + ch * 0.90, ww, ch * 0.05);
      });
      g.fillStyle = '#e4e6e0'; g.fillRect(0, y + ch - 8, w, 8);
    }
    loggiaGrain(g,w,h);
  });
  const neGridMat = new THREE.MeshLambertMaterial({ map: neGridTex });
  const neLoggiaMat = new THREE.MeshLambertMaterial({ map: neLoggiaTex });
  const neCapMat = new THREE.MeshLambertMaterial({ color: 0xd4d5ce });
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(rw, rh, rd),
    [neLoggiaMat, neGridMat, neCapMat, neCapMat, neLoggiaMat, neGridMat]
  );
  tower.position.set(rx, lift + rh / 2, rz);
  eastWing.add(tower);
  const towerCap = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.6, 0.5, rd + 0.6), neCapMat);
  towerCap.position.set(rx, lift + rh + 0.25, rz);
  eastWing.add(towerCap);
  tower.name='高一楼东北侧十二层白色高楼';tower.userData.photoReference='操场看高一平台与矮房.png';tower.userData.floors=12;
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(rw + 2, 2.6, rd + 2),
    new THREE.MeshLambertMaterial({ color: 0xc8cac3 })
  );
  podium.position.set(rx, 1.3, rz);
  eastWing.add(podium);
  const pent = new THREE.Mesh(new THREE.BoxGeometry(11, 2.2, 8), new THREE.MeshLambertMaterial({ color: 0xdfe0d8 }));
  pent.position.set(rx + 2, lift + rh + 1.4, rz + 2);pent.name='东北白高楼低矮屋面机房';
  eastWing.add(pent);
  const parapet=new THREE.MeshLambertMaterial({color:0xdcdfd8});
  for(const z of [rz-rd/2,rz+rd/2])campusBox(eastWing,'东北白高楼平屋顶女儿墙',rx,lift+rh+.7,z,rw+.6,.45,.28,parapet);
  for(const x of [rx-rw/2,rx+rw/2])campusBox(eastWing,'东北白高楼平屋顶女儿墙',x,lift+rh+.7,rz,.28,.45,rd+.6,parapet);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 5), new THREE.MeshLambertMaterial({ color: 0x8e9498 }));
  ant.position.set(rx + 10, lift + rh + 1.6, rz - 3);
  eastWing.add(ant);
  const plantMat2 = new THREE.MeshLambertMaterial({ color: 0x3b632f, flatShading: true });
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 0), plantMat2);
    p.position.set(rx + 11 - i * 4, lift + rh + 0.9, rz + (i % 2 ? 5 : -4));
    p.scale.set(1, 0.8, 1);
    eastWing.add(p);
  }

  // 长楼与右侧高层之间的三层白色横窗连接裙楼（对照 02 实拍中央偏右低层裙房）
  const cx2=84.1,cz2=-126.95,w2=44.2,d2=18,h2=10.8;
  const podiumWinTex = makeRecipe(1024, 512, (g, w, h) => {
    g.fillStyle = '#dcded8'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++) {
      const fh = h / 3, y = r * fh;
      g.fillStyle = '#253338'; g.fillRect(36, y + fh * 0.22, w - 72, fh * 0.44);
      g.fillStyle = '#e4e6e0';
      for (let c = 1; c < 6; c++) g.fillRect(36 + c * (w - 72) / 6 - 5, y + fh * 0.20, 10, fh * 0.48);
      g.fillRect(0, y + fh * 0.68, w, fh * 0.28);
      g.fillStyle = '#adb2ac'; g.fillRect(0, y + fh - 6, w, 6);
    }
  });
  addBuilding(cx2, cz2, w2, d2, h2, podiumWinTex, 0xd4d6cf, lift,juniorSite);
  const pod2 = new THREE.Mesh(
    new THREE.BoxGeometry(w2 + 2, 2.6, d2 + 2),
    new THREE.MeshLambertMaterial({ color: 0xc8cac3 })
  );
  pod2.position.set(cx2, 1.3, cz2);
  juniorSite.add(pod2);
  // 端楼前三层水平窗列向右延续至转角，右侧贴山有低平台。
  for(const side of [-1,1])for(let f=0;f<3;f++){
    campusBox(juniorSite,'高一东翼连楼红檐',cx2,2.9+f*3.6,cz2+side*d2*.5,w2,.46,.48,
      new THREE.MeshLambertMaterial({color:0x994435}));
  }
  const annexWall=new THREE.MeshLambertMaterial({map:juniorWindowTexture(3,11)});
  campusBox(eastWing,'高一东北楼底层接廊',rw/2,6.71,2.33,rw,13.42,4.72,
    [annexWall,annexWall,neCapMat,neCapMat,annexWall,neCapMat]);
  for(let i=0;i<=3;i++){
    campusBox(eastWing,'高一东北底层浅白层线',rw/2,2.53+3.56*i,4.71,rw,.27,.37,neCapMat);
  }
  const rim=campusRoofFinish('pale');
  for(let k=0;k<12;k++){
    const y=lift+k*rh/12;
    campusBox(eastWing,'东侧高层阳台实心栏板',rw*.556,y+.68,.13,rw*.795,1.04,.38,neCapMat);
    campusBox(eastWing,'东侧高层阳台白色檐带',rw*.556,y+.05,.18,rw*.812,.31,.58,neCapMat);
  }
  for(const u of [.147,.385,.425,.657,.695,.927]){
    campusBox(eastWing,'东北白楼廊柱',rw*u,lift+rh/2,.118,.31,rh,.35,neCapMat);
  }
  campusBox(eastWing,'东翼设备屋面',rx,T.roof+.55,rz,rw+.18,.11,rd+.18,rim);
  const machine=new THREE.MeshLambertMaterial({color:0xa1a7a3});
  for(let i=0;i<9;i++){
    const u=1.86+i*(rw-3.72)/8;
    campusBox(eastWing,'高一东北楼顶灰色机组',u,T.roof+1.37,-2.58,2.65,1.5,1.53,machine);
    const fan=new THREE.Mesh(new THREE.CylinderGeometry(.59,.59,.12,14),neCapMat);
    fan.position.set(u,T.roof+2.14,-2.58);fan.name='东翼天面设备风口';eastWing.add(fan);
  }
  batchStaticBoxes(eastWing);
}

/* 高一楼背面、错层屋顶和附属楼。 */
{
  const group = new THREE.Group(); group.name = '高一楼背面及屋顶细节'; juniorSite.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xece9df });
  const gray = new THREE.MeshLambertMaterial({ color: 0x88948f });
  const red = new THREE.MeshLambertMaterial({ color: 0xa94e3c });
  const metal = new THREE.MeshLambertMaterial({ color: 0xc4ccc8 });
  // 仅梯间保留原立面，教室背窗与临廊窗均为贯通开口。
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(12, 21.6),
    new THREE.MeshLambertMaterial({ map: campusWindows(6, 3, '#a54d3d') }));
  rear.name = '高一西梯北向背立面'; rear.rotation.y = Math.PI; rear.position.set(-32, 13.4, -139.025); group.add(rear);
  campusBox(group, '高一楼西端楼梯间', -44.5, 14.7, -136, 13, 24.2, 9, white);
  campusBox(group, '西端楼梯间平屋面', -44.5, 26.96, -136, 13.5, 0.3, 9.5, gray);
  [-140.5, -131.5].forEach(z => campusBox(group, '', -44.5, 27.35, z, 13.5, 0.5, 0.22, red));
  const stairWin = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 21),
    new THREE.MeshLambertMaterial({ map: campusWindows(6, 3) }));
  stairWin.rotation.y = Math.PI; stairWin.position.set(-44.5, 14.1, -140.515); group.add(stairWin);
  const southStairWin=new THREE.Mesh(new THREE.PlaneGeometry(13,24.2),new THREE.MeshLambertMaterial({map:juniorWindowTexture(6,3)}));
  southStairWin.position.set(-44.5,14.7,-131.48);southStairWin.name='高一楼白色转角楼南窗墙';group.add(southStairWin);
  for (let f = 0; f < 6; f++) for (let c = 0; c < 8; c++) {
    campusBox(group, '高一楼背面空调', -31 + c * 12, 4.1 + f * 3.6, -139.28, 0.70, 0.46, 0.42, metal);
  }

  // 高一楼北向低院接临山侧白楼，背面和楼前高差由裙房过渡。
  const roof=campusRoofFinish('mid');
  campusBox(group,'高一楼东端后附属楼',88.45,6.67,-142.55,33.21,13.34,13.13,
    [white,white,roof,white,white,new THREE.MeshLambertMaterial({map:juniorWindowTexture(3,8)})]);
  campusBox(group,'附属楼设备屋面',88.45,13.48,-142.55,33.49,.27,13.2,roof);
  // 项目卫星图中出现的大面积亮色格架与两段航拍的时代不同，本体以航拍露天屋面为准。
  for(let i=0;i<4;i++){
    const tank=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,1.8,12),metal);
    tank.position.set(83+i*5.8,14.65,-143);tank.name='连接楼屋顶小罐';group.add(tank);
    campusBox(group,'屋顶设备机座',83+i*5.8,13.73,-143,2.3,.3,2.3,white);
  }
  batchStaticBoxes(group);
}

// 2 号片 00:16 的浅池边有竖杆。旗帜位于场内主席台前。
{
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.062,.115,13.7,10),new THREE.MeshLambertMaterial({color:0xb2babe}));
  pole.name='高一浅池旁细杆';pole.position.set(32,10.25,-108);juniorSite.add(pole);
}

/* ==========================================================
   东侧小礼台（升旗台，约一层半高）
   ========================================================== */
{
  const cz = 0;
  const stoneDark = new THREE.MeshLambertMaterial({ color: 0xb8a087 });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0xe9d8bd });

  // vedio/1.mp4 00:30–00:36，已改造为红褐色壁龛与两翼双窗。旧照中的敞开式台后看台已撤。
  const pavilion=new THREE.Group();pavilion.name='东侧红石浮雕主席台';standSite.add(pavilion);
  const box=(name,x,y,z,w,h,d,m)=>campusBox(pavilion,name,x,y,z,w,h,d,m);
  const redStone=new THREE.MeshLambertMaterial({color:0x995953});
  const ledge=new THREE.MeshLambertMaterial({color:0x763e38});
  const pallid=new THREE.MeshLambertMaterial({color:0xc1b3a3});
  const dark=new THREE.MeshLambertMaterial({color:0x202326});
  const glass=new THREE.MeshLambertMaterial({color:0x425559});
  const rose=new THREE.MeshLambertMaterial({color:0xb77870});
  box('礼台整块石台',59.5,.45,0,13.8,.90,36.6,stoneDark);
  box('礼台灰色台面',59.5,.914,0,13.8,.028,36.6,pallid);
  for(let i=0;i<4;i++){
    const top=.14+.197*(i+1);
    box('主席台正面宽石阶',50.5+.6*i,top/2,0,.6,top,36.6,ledge);
    box('主席台石阶踏面',50.5+.6*i,top-.024,0,.60,.048,36.61,redStone);
  }
  box('主席台浮雕后墙',65,4.27,0,2,7.3,23,ledge);
  // 南侧登顶梯穿过顶檐后侧，短檐只保留在洞口两边。
  const {knee,upper,topZ}=standAccess.layout;
  box('主席台顶檐砖红横梁',60,7.33,(topZ-18.8)/2,13.4,1.35,18.8+topZ,redStone);
  for(const [a,b] of [[53.30,knee],[upper,66.70]])
    box('主席台南侧梯井檐边',(a+b)/2,7.33,(18.8+topZ)/2,b-a,1.35,18.8-topZ,redStone);
  box('上檐暗色电子屏',53.23,7.39,0,.16,.86,26.3,dark);
  for(const sign of [-1,1]){
    box('礼台侧厅',60,4.15,sign*14.10,12.1,6.95,8.3,redStone);
    box('礼台侧厅暗红勒脚',53.83,1.09,sign*14.10,.28,.55,8.3,ledge);
    for(let y=1.7;y<7.1;y+=.69)box('石面横向分缝',53.937,y,sign*14.1,.032,.023,8.22,ledge);
    box('两翼竖向浅色装饰带',53.74,4.13,sign*17.31,.46,5.79,1.34,rose);
    for(const [z,y,h,w] of [[15.68,4.3,4.96,1.28],[11.98,3.13,1.66,1.38]]){
      box('竖窗浅框',53.84,y,z*sign,.25,h+.24,w+.22,pallid);
      box('竖窗玻璃',53.69,y,z*sign,.045,h,w,glass);
      box('竖窗中梃',53.64,y,z*sign,.05,h,.055,pallid);
      for(let j=1;j<=Math.floor(h);j++)box('竖窗横格',53.64,y-h/2+h*j/(1+Math.floor(h)),z*sign,.06,.045,w,pallid);
    }
    box('两翼门柱外框',53.86,4.08,sign*10.02,.56,6.42,.39,ledge);
    box('壁龛侧厚墙',58.4,3.94,sign*9.93,9.1,6.24,.28,redStone);
    const t=makeTex(128,640,(g,w,h)=>{
      g.fillStyle='#a76760';g.fillRect(0,0,w,h);g.font='bold 78px KaiTi,serif';g.textAlign='center';g.textBaseline='middle';
      // 航拍无法逐字确认原文，仅作水磨石刻面与分隔线。
      g.strokeStyle='#95534d';g.lineWidth=2;g.strokeRect(6,6,w-12,h-12);speckle(g,w,h,1000,.11,false);
    });
    const scroll=new THREE.Mesh(new THREE.PlaneGeometry(1.14,5.56),filmSurface(sign<0?'leftTablet':'rightTablet',t));
    scroll.rotation.y=-Math.PI/2;scroll.position.set(53.48,4.14,sign*17.31);scroll.name='主席台竖匾原片裁片';pavilion.add(scroll);
  }
  // 1.mp4 第 1030 帧的整块壁龛浮雕。离线检查器没有图片解码时沿用绘制的剪影。
  const relief=makeTex(1536,400,(g,w,h)=>{
    g.fillStyle='#a86d5e';g.fillRect(0,0,w,h);speckle(g,w,h,6200,.11,false);
    function stroke(points,width){
      g.lineWidth=width;g.lineCap=g.lineJoin='round';
      g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
    }
    for(const pass of [1,0]){
      g.save();g.translate(pass*3,pass*5);g.strokeStyle=g.fillStyle=pass?'#d09b85':'#854f44';
      for(let j=0;j<3;j++)stroke([[56,335+j*10],[534,329+j*10],[651,296+j*10],[1020,296+j*10],[1142,330+j*10],[1460,330+j*10]],4);
      for(const [x,y,k] of [[154,123,1.12],[267,143,1.03],[407,177,.87],[633,183,.73],[783,132,1.14],[1013,173,.82],[1234,123,.94],[1381,159,.82]]){
        g.save();g.translate(x,y);g.scale(k,k);g.rotate(Math.sin(x)*.28);
        g.beginPath();g.arc(16,-32,16,0,2*Math.PI);g.fill();
        stroke([[12,-7],[-9,62]],32);stroke([[6,8],[48,38],[80,10]],13);stroke([[6,8],[-30,5],[-67,44]],13);
        stroke([[-9,60],[39,82],[50,152]],19);stroke([[-9,60],[-46,120],[-110,114]],17);g.restore();
      }
      g.strokeRect(12,12,w-24,h-24);g.restore();
    }
  });
  const art=new THREE.Mesh(new THREE.PlaneGeometry(19.28,4.83),filmSurface('relief',relief));
  art.position.set(63.91,4.1,0);art.rotation.y=-Math.PI/2;art.name='主席台体育主题浮雕';pavilion.add(art);
  box('浮雕下通长陈列台',62.2,1.32,0,1.18,.79,18.7,redStone);
  box('陈列台深色石材上沿',62.2,1.75,0,1.34,.09,18.84,ledge);
  const steel=new THREE.MeshLambertMaterial({color:0xc8ccca});
  for(let k=0;k<11;k++){
    const z=-17.6+3.52*k;
    box('屋顶彩旗杆',54.4,9,z,.044,1.96,.044,steel);
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(.56,1.30),new THREE.MeshLambertMaterial({
      side:THREE.DoubleSide,color:[0xce253b,0xe5a1ab,0x46b585,0xefc34e,0x3ab5c4][k%5]}));
    banner.rotation.y=-1.20;banner.position.set(54.47,9.28,z+.27);banner.name='主席台屋面彩旗';pavilion.add(banner);
  }
  batchStaticBoxes(pavilion);

  // 新航拍中为可上人的灰色平屋顶，米白檐口和前后金属护栏。
  const canopyMat = new THREE.MeshLambertMaterial({ color: 0xa7c0b8 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(13, 0.32, 37), canopyMat);
  roof.position.set(60.2, 7.98, cz);
  roof.name = '礼台屋顶平台';
  standSite.add(roof);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 37.3), redStone);
  fascia.position.set(53.61, 7.93, cz);
  standSite.add(fascia);
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc4c8c4 });
  for(let i=0;i<=30;i++)campusBox(standSite,'礼台顶栏立杆',54.3,8.57,-18+i*1.2,.045,.86,.045,railMat);
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 36), railMat);
  topRail.position.set(54.3, 9.0, cz);
  standSite.add(topRail);
  const rearRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 36.8), railMat);
  rearRail.position.set(66.5, 9.5, cz);
  standSite.add(rearRail);
  for (let z = -18.2; z <= 18.2; z += 0.38) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.36, 0.035), railMat);
    bar.position.set(66.5, 8.82, z);
    standSite.add(bar);
  }
  // 南侧护栏随上段外梯统一收口。
  {
    const z=-18.25,stop=66.5;
    const endRail = new THREE.Mesh(new THREE.BoxGeometry(stop-54.3, 0.07, 0.07), railMat);
    endRail.position.set((stop+54.3)/2, 9.0, z);
    standSite.add(endRail);
    for (let x = 54.4; x <= stop; x += 1.2) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.86, 0.045), railMat);
      post.position.set(x, 8.57, z);
      standSite.add(post);
    }
  }

  // 前置国旗杆。04 号旧照中的旗帜投影在靠礼台的一侧，旧旗台底部被遮住。
  const flagGroup=new THREE.Group();flagGroup.name='主场升旗台';scene.add(flagGroup);
  const poleMat2 = new THREE.MeshLambertMaterial({ color: 0xc8c8c4 });
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(.067,.093,16.3,10),poleMat2);
  fp.position.set(32.95,8.4,cz);fp.name='田径场内侧国旗杆';flagGroup.add(fp);
  const flagBase=new THREE.MeshLambertMaterial({color:0x996755});
  campusBox(flagGroup,'升旗台浅色石座',32.95,.20,0,3.4,.20,4.32,flagBase);
  campusBox(flagGroup,'升旗台石座第二阶',32.95,.35,0,2.96,.10,3.92,new THREE.MeshLambertMaterial({color:0xb4816b}));
  const fpTop=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshLambertMaterial({color:0xd8b04a}));
  fpTop.position.set(32.95,16.55,cz);flagGroup.add(fpTop);
  // 固定边落在旗杆上，旗面沿 Z 轴展开。
  const fg2=new THREE.PlaneGeometry(3.4,2.24,18,8).translate(1.7,-1.12,0);
  const fp2 = fg2.attributes.position;
  for (let i = 0; i < fp2.count; i++) {
    const x = fp2.getX(i);
    const w=fp2.getY(i);
    fp2.setY(i,w-.072*x*x+.07*Math.sin(x*3.12)*x);
    fp2.setZ(i,(.15+.07*x)*Math.sin(x*2.27+w*.57)*Math.min(1,x*1.8));
  }
  fg2.computeVertexNormals();
  const flag2 = new THREE.Mesh(fg2, new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide }));
  flag2.position.set(32.95,16.34,cz);
  flag2.rotation.y=-1.345;
  flag2.name='主场国旗';flagGroup.add(flag2);
  flagGroup.children.forEach(o=>o.userData.noBatch=true);
  const oldPole=new THREE.Group();oldPole.name='早期照片中旗帜位置推算';oldPole.visible=false;
  oldPole.userData.comparisonOnly=true;scene.add(oldPole);
  for(const o of [fp,fpTop,flag2])oldPole.add(o.clone());
  oldPole.children[2].rotation.y=-.48;
  oldPole.position.set(13.18,.065,0);oldPole.scale.y=.75;
  // 台前已由连接跑道的红色塑胶面统一铺装。

}
