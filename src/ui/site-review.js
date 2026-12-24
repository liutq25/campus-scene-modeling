/* 对照时取当前场景的真实几何投影。浏览校园不需要读取视频或卫星图。 */
function captureCampusPlan(pixelsPerMetre=5) {
  const bounds={x:-170,z:-218,width:328,depth:449};
  const {x,z,width,depth}=bounds;
  const cam=new THREE.OrthographicCamera(x,x+width,-z,-z-depth,.1,1100);
  cam.position.set(0,305,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
  const canvas=document.createElement('canvas'),vis=[];
  canvas.width=Math.round(width*pixelsPerMetre);canvas.height=Math.round(depth*pixelsPerMetre);
  const ratio=renderer.getPixelRatio(),size=renderer.getSize(new THREE.Vector2());
  const batches=scene.getObjectByName('静态场景分区渲染批次');
  const fog=scene.fog,people=scene.getObjectByName('校园活动人群'),hadPeople=people.visible;
  try{
    for(const o of batches.children){vis.push(o.visible);o.visible=true;}
    scene.fog=null;people.visible=false;
    renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);
    renderer.render(scene,cam);
    canvas.getContext('2d').drawImage(renderer.domElement,0,0);
    return {bounds,canvas};
  }finally{
    batches.children.forEach((o,i)=>o.visible=vis[i]);people.visible=hadPeople;scene.fog=fog;
    renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y);
    dirty=true;
  }
}

if(typeof document.querySelector==='function'){
  const byId=id=>document.getElementById(id);
  const quick=byId('quick'),menu=byId('views'),more=byId('moreViews');
  const film=byId('filmReview'),player=byId('referenceFilm'),shots=byId('shotList');
  const review=byId('planReview'),canvas=byId('planCanvas'),mix=byId('satMix');
  const people=scene.getObjectByName('校园活动人群');
  const photo=byId('referencePhoto');
  let photoMode=false,photoIndex=0,filmIndex=3;
  const filmGate=scene.getObjectByName('校门影像中的展开格栅');
  const filmDisplay=scene.getObjectByName('门前大屏幕朝西显示面');
  const courtBanners=scene.getObjectByName('内院倒计时横幅与挂带');
  const redFascia=scene.getObjectByName('高三楼入口红底金字弧形匾额');
  const examFascia=scene.getObjectByName('照片32高考横幅');
  const field=scene.getObjectByName('田径场八片篮球场与横向小球场');
  const today=field.material.map;
  const earlyNet=scene.getObjectByName('早期照片中的白色小球门');
  const earlyPole=scene.getObjectByName('早期照片中旗帜位置推算');
  const flagGroup=scene.getObjectByName('主场升旗台');
  const southTree=scene.getObjectByName('高二入口南树'),northTree=scene.getObjectByName('高二入口北树');
  const fieldMark=scene.getObjectByName('中央横向小场地面场徽');
  let pitchPhoto=0;
  function showFilmMoment(shot){
    const id=photoMode&&!film.hidden&&shot===null?CAMPUS_PHOTOS[shots.selectedIndex]?.[0]:0;
    const request=id===4||id===5?id:0;
    if(request!==pitchPhoto){
      if(pitchPhoto)field.material.map.dispose();
      field.material.map=request?makeInfieldTexture(request):today;
      field.material.map.encoding=today.encoding;field.material.map.anisotropy=today.anisotropy;
      fieldMark.visible=!request;earlyNet.visible=earlyPole.visible=id===4;flagGroup.visible=id!==4;
      if(id===4||pitchPhoto===4){
        // 旧照右下角只有树梢。保持树根不动，按旧照中推算的树高显示。
        southTree.scale.setScalar(id===4?.435:1);northTree.scale.setScalar(id===4?.585:1);
        southTree.updateMatrixWorld(true);northTree.updateMatrixWorld(true);
        renderer.shadowMap.needsUpdate=true;
      }
      pitchPhoto=request;
    }
    const exam=id===32;
    redFascia.visible=!exam;examFascia.visible=exam;
    const [file,t]=shot||[];
    courtBanners.visible=file!==5;
    const early=file===3&&t<1;
    filmGate.visible=file===1&&t===20;
    filmDisplay.visible=!(file===1&&t>=14&&t<=24);
    dirty=true;
    const late=scene.getObjectByName('2026高考倒计时影像复原'),first=scene.getObjectByName('2026高考倒计时三号视频');
    if(late.visible===early){late.visible=!early;first.visible=early;dirty=true;}
  }
  const cameraStops={
    viewHome:['home',campusHome],
    viewGate:['gate',()=>campusPose([-81.9,3.25,105.6],[-40,2.04,105],43.1)],
    viewGateAir:['gate-air',()=>campusPose([-126,61,98],[-24,1,103],46)],
    viewAtrium:['atrium',()=>campusPose([-53.35,2.616,105.35],[-22.77,1.61,104.1],53.15,-.42)],
    viewRoad:['road',()=>campusPose([-80,18.12,147],[-67.8,6.9,44],35.6)],
    viewRoof:['roof',()=>campusPose([56.97,124.59,-.07],[-23.186,71.07,-26.72],44.87,2.945)],
    viewJuniorStair:['junior-stair',()=>campusPose([-32,12,-106],[-50,4,-122],50)],
    viewJuniorRoof:['junior-roof',()=>campusPose([-89,73,-182.6],[-36.75,44.6,-141.6],42.5)],
    viewJuniorTower:['junior-tower',()=>campusPose([-65.73,47.90,-81.31],[31.67,35.89,-100.55],41.87)],
    viewWest:['west',()=>campusPose([-72,76,-8],[-132,0,-4],48)],
    viewAuxGym:['gym',()=>campusPose([-208.5,17.7,-60.5],[-163,8.66,-63.1],47.5)],
    viewAuxLibrary:['library',()=>campusPose([-211.4,23.55,-50.7],[-211,8.6,-83],41.75)],
    viewAuxPitch:['side-pitch',()=>campusPose([-174,23.8,-85.1],[-147,2,-120.8],49)],
    viewRearBlock:['rear',()=>campusPose([-66.84,79.2,74],[-1.82,38.22,143.8],48)],
    viewBackAir:['hill-view',()=>campusPose([305.29,279.7,26.43],[233.48,212.37,8.82],50.45,-.23)],
    viewCountdown:['countdown',()=>campusPose([-16.6,3.708,142.19],[-11.187,3.845,142.361],36.87,-1.22)],
    viewReading:['reading',()=>seniorPose([6.1,6.62,-.12],[24,6.28,1.08],58)],
    viewRoom:['room',()=>seniorPose([15.54,6.56,-1.58],[15.83,6.08,-6.4],65)],
    viewEastLink:['east-link',()=>campusPose([58.73,5.23,91.26],[42.63,5.06,114.37],56)]
  };
  const choose=id=>{
    for(const b of document.querySelectorAll('#views button,#quick button'))b.classList.toggle('selected',b.id===id);
  };
  const setMenu=open=>{
    menu.hidden=!open;more.setAttribute('aria-expanded',String(open));
    if(open){menu.scrollTop=0;}
  };
  if(campusTouchDevice){
    const help=byId('touchHelp'),guide=byId('touchGuide'),compare=byId('phoneCompare');
    help.hidden=false;
    help.addEventListener('click',()=>{
      setMenu(false);endDrag();guide.showModal();
    });
    guide.addEventListener('click',e=>{if(e.target===guide&&e.clientX<guide.getBoundingClientRect().left)guide.close();});
    // 保留原按钮和事件，窄屏将对照操作放入可滚动菜单，腾出触控空间。
    compare.hidden=false;compare.append(byId('comparePlan'));
    if(document.body.hasAttribute('data-model-only'))compare.querySelector('b').textContent='导览';
    else compare.append(byId('compareFilm'),byId('comparePhoto'));
    more.textContent='更多';
  }
  let prefersSplit=true,wipe=false,filmAspect=1016/576;
  const wipeControl=byId('wipeMode'),wipeTools=byId('wipeTools'),cut=byId('wipePosition');
  const placeCut=()=>document.body.style.setProperty('--cut',cut.value+'%');
  cut.oninput=placeCut;placeCut();
  const divider=wipeTools.querySelector('.wipeLine');
  const slide=e=>{
    const b=wipeTools.getBoundingClientRect();
    cut.value=Math.round(100*(e.clientX-b.x)/b.width);placeCut();
  };
  divider.onpointerdown=e=>{divider.setPointerCapture(e.pointerId);slide(e);};
  divider.onpointermove=e=>{if(divider.hasPointerCapture(e.pointerId))slide(e);};
  function filmLayout(){
    const w=innerWidth,h=innerHeight,stacked=w<810;
    const fits=h>=(stacked?570:485);
    const split=prefersSplit&&!film.hidden&&fits,sliding=split&&wipe;
    wipeControl.hidden=!fits;wipeTools.hidden=!sliding;
    wipeControl.setAttribute('aria-pressed',String(sliding));
    wipeControl.textContent=sliding?(stacked?'上下对照':'并排对照'):'滑动对照';
    player.controls=!sliding;
    if(sliding)player.pause();
    const body=document.body;
    const wasSplit=body.classList.contains('film-split');
    body.classList.toggle('film-split',split);
    body.classList.toggle('film-small',split&&((h-284)*filmAspect<356||w<920));
    body.classList.toggle('film-wipe',sliding);
    byId('filmMode').hidden=!fits;
    byId('filmMode').setAttribute('aria-pressed',String(split));
    byId('filmMode').textContent=split?'切到浮窗':stacked?'上下对照':'并排对照';
    if(!split&&!wasSplit)return;
    const viewW=!split?w:Math.floor(sliding?
      Math.min(w-(stacked?24:56),(h-(stacked?232:252))*filmAspect):
      Math.min(stacked?w-24:w*.5-26,(stacked?(h-238)*.5:h-284)*filmAspect));
    const viewH=split?Math.round(viewW/filmAspect):h;
    if(split){
      const y=sliding?Math.round((h-viewH)/2)-(stacked?19:-7):
        stacked?Math.round((h-viewH*2)/2)-10:Math.round((h-viewH)/2)+6;
      body.style.setProperty('--film-width',viewW+'px');
      body.style.setProperty('--film-height',viewH+'px');
      body.style.setProperty('--film-top',y+'px');
    }
    camera.aspect=viewW/viewH;camera.updateProjectionMatrix();renderer.setSize(viewW,viewH);dirty=true;
  }
  byId('filmMode').onclick=()=>{prefersSplit=!prefersSplit;wipe=false;filmLayout();};
  wipeControl.onclick=()=>{wipe=!wipe;prefersSplit=true;filmLayout();};
  window.addEventListener('resize',filmLayout);
  const closeFilm=()=>{
    if(film.hidden)return;
    player.pause();showFilmMoment();wipe=false;film.hidden=true;byId('compareFilm').setAttribute('aria-pressed','false');filmLayout();
    byId('compareFilm').classList.remove('selected');
    byId('comparePhoto').setAttribute('aria-pressed','false');byId('comparePhoto').classList.remove('selected');
  };
  for(const [id,[hash,fn]] of Object.entries(cameraStops)){
    byId(id).addEventListener('click',fn);
    if(location.hash==='#'+hash&&!location.search.includes('compareCamera=')){choose(id);fn();}
  }
  for(const panel of [quick,menu])panel.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button||button===more)return;
    setMenu(false);
    if(['compareFilm','comparePhoto','viewPeople'].includes(button.id))return;
    if(button.id!=='comparePlan'&&button.id!=='appearanceToggle')choose(button.id);
    closeFilm();
  });
  // 局部照片机位的 FOV 不能泄漏给下一次切换。
  for(const panel of [quick,menu])panel.addEventListener('click',e=>{
    const id=e.target.closest('button')?.id;
    if(!id||!id.startsWith('view')||id==='viewPeople')return;
    camera.fov=54;camera.near=.16;camera.updateProjectionMatrix();
  },true);
  more.addEventListener('click',()=>setMenu(menu.hidden));
  el.addEventListener('pointerdown',()=>setMenu(false));
  byId('walkButton').addEventListener('click',()=>{setMenu(false);closeFilm();});
  byId('viewPeople').addEventListener('click',event=>{
    people.visible=!people.visible;
    event.target.textContent=people.visible?'隐藏人群':'显示人群';
    event.target.setAttribute('aria-pressed',String(people.visible));renderer.shadowMap.needsUpdate=true;dirty=true;
  });
  // 每个视频时间点对应独立的近似透视相机。视频只在对照面板里显示。
  const siteShots=[
    [1,0,'航拍 · 操场总平面',()=>campusPose([-85.59,355,-37.06],[-85.58999,0,-37.07],52.88,4.34),'对照主场、屋顶三段球场和西侧小场。要测量平面距离，请用卫星叠图。'],
    [1,7.95,'风雨操场屋顶',cameraStops.viewRoof[1],'网球场、条纹足球场、两排篮球场依次相接。'],
    [1,14,'高中部西侧全景',()=>campusPose([-228,158.6,80.6],[-151.3,94.3,86.6],49.5),'近处是风雨操场，远处从高一前平台延伸到高三前庭。'],
    [1,18,'高二、高三与天井',()=>campusPose([-153.7,108.72,98.53],[-76.236,45.5,99.8],49.6),'观察内湖、折线翼、前庭和街道高差。视频和模型有少量机位及镜头倾斜差异。'],
    [1,20,'高中部临街入口',cameraStops.viewGate[1],'对照画面中的伸缩门和假山。关闭对照后门会收起，可走两侧石阶上到广场。'],
    [1,22.2,'圆形天井与假山',cameraStops.viewAtrium[1],'可从圆孔看到上方天空。假山轮廓和台阶标高依影像估计。'],
    [1,24,'从天井望向高三前庭',()=>campusPose([-44.58,2.605,104.90],[-21,2.67,104.04],51.61,-.60),'比较石像、屏幕、门廊和棋盘铺装的方向。'],
    [1,26,'风雨操场柱廊',()=>campusPose([-35.863,7.415,11.963],[-53.704,6.051,20.898],47.165,-.43),'对照粗细交替的白柱、浅砖檐带和近场三片白线。金字依画面重排。'],
    [1,30,'主席台与中央球场',()=>campusPose([-26.844,12.825,2.462],[36.18,-9.839,-1.267],48.615,-.336),'对照中央场徽、两翼蓝黄座阶、跑道内侧旗台。'],
    [1,34,'主席台正面',()=>campusPose([24.717,6.699,5.478],[45.735,-.109,1.472],56.834,-.481),'浮雕与两侧竖匾取自原片，低清字迹未自行补写。'],
    [1,40,'高三门头与弧阶',()=>seniorPose([-17.916,6.066,-45.58],[-18.201,4.507,-16],30.894,1.85),'门头直接使用这段航拍中的弧形匾额。其他实拍能看到不同时期的横幅。'],
    [1,51,'高一题字墙和雨棚梯',()=>campusPose([20.871,20.313,-85.662],[-4.811,9.449,-126],40.736,.301),'核对通廊、白楼底层、楼前的浅池和高差。'],
    [1,56,'高一楼背面与屋顶球场',()=>campusPose([-104.94,126.54,-217.73],[-81.17,57.95,-148.96],51.89,12.1),'核对沿街翼、花园、两级屋面和水罐。卫星图中亮色格架与航拍时间不同，屋顶采用航拍的样子。'],
    [2,22.25,'下穿道路',cameraStops.viewRoad[1],'下层路面从风雨操场下穿，上层为运动空间。'],
    [2,27.9,'孔子像和校史馆花园',()=>campusPose([-46.22,34.8,105.48],[38.32,-17.33,100.82],48.76,-2.21),'观察绿地、校史馆、跑道和弧墙。'],
    [2,31.2,'高二内湖和竞赛楼',()=>campusPose([-13.9136,45.2081,108.4064],[58.9825,15.1415,94.9097],43.7119,-2.2794),'对照高二蓝檐、竞赛楼低接段和主屋面的高差。入口天桥的门垛与栏杆细部另参照照片 14、15、17。'],
    [2,52,'高三前后楼群',()=>campusPose([-67.65,86.5,72.6],[-3.3,38.85,130.8],52.4),'前排、中排与后综合楼之间有两道不同宽度的空间。'],
    [3,8.3,'高三外廊阅读区',()=>seniorPose([6.27,6.55,.86],[29.7,6.4,1.1],37.9),'对照水磨石栏板、课桌、金属椅和灯笼。实际楼层未确认。'],
    [3,18.1,'高三办公室外墙',()=>seniorPose([15.87,6.53,.49],[15.78,6.46,-1.94],76),'门联和横批来自视频画面。门号与实际楼层未知。'],
    [4,.3,'高三内院倒计时牌',cameraStops.viewCountdown[1],'复现片中 2026 年高考倒计时 64 天这一画面。数字固定。'],
    [4,11.5,'首层柱廊',()=>seniorPose([-17,3.59,25.4],[26,3.57,26.3],56),'对照白梁、立柱书法屏风和走廊两边的绿化。'],
    [1,12,'西侧小场与架空篮球场',()=>campusPose([-55.58,29.82,5.59],[-153.62,10.26,8.03],34.58,3.25),'确认小场朝向、外围跑道、蓝色篮球区及与西侧架空场的高差。'],
    [1,28,'风雨操场南端与外梯',()=>campusPose([-35.59,7.415,12.352],[-47.533,6.256,28.353],47.379,-1.28),'可见外梯、低栏杆和落地柱列。檐面保留视频可读的四个字。'],
    [2,14,'高一楼与旧池',()=>campusPose([-78.33,41.15,-80.33],[16,33.3,-103],42),'池面在两段视频中的反光和积水状态不同，保留圆角椭圆轮廓。'],
    [2,50,'高二、竞赛楼与高三',()=>campusPose([-88.65,89.94,42.62],[-27.58,39.61,103.75],53.86),'可见竞赛楼三排外廊开口和高三端的透空白框。屋面标高、架空范围和换层踏步按画面与两端接口推估。'],
    [3,.35,'高三内院 · 94 天',()=>campusPose([-16.76,3.71,142.167],[-11.33,3.89,142.39],36.58,-.52),'仅在此机位切换到 3 号视频的 94 天版本。回到校园后展示 4 号视频中的 64 天。'],
    [3,22,'从门口看室内',cameraStops.viewRoom[1],'参考门内两排课桌、书堆、后窗和窗帘建模。房间位置与进深为估计。'],
    [3,24.83,'办公桌与资料架',()=>seniorPose([15.44,6.61,-3.06],[16.23,5.78,-4.78],65),'按画面关系布置书本、柜子、书包和椅子，未记录个人资料。'],
    [2,30,'校史馆蓝顶与弧墙',()=>campusPose([-4.98,19.1,102.6],[32.2,3.56,103],43.97),'对照蓝色后翼、灰色主屋面、弧墙东端的白框与前庭棕榈。'],
    [2,53,'后综合楼近景',()=>campusPose([-45.82,83.69,96.27],[18.35,38.08,157.92],51.54),'上部六排窗和红色梯塔清晰可见，低层受到中排遮挡。'],
    [2,57.33,'从山侧看高中部',cameraStops.viewBackAir[1],'从山侧复核操场、风雨操场、高一平台与高二内湖的相对位置。远处街区只保留概略体量。'],
    [1,42.5,'西侧图书馆',cameraStops.viewAuxLibrary[1],'西侧相邻校舍。可对照图书馆匾额、顶部三角白架和右上方红顶小亭。'],
    [1,44,'西北条纹小球场',cameraStops.viewAuxPitch[1],'参照场边树列、临路楼、上方的红色屋顶小跑道和背后的白色高楼。'],
    [1,48.1,'西侧体育馆及圆花圃',cameraStops.viewAuxGym[1],'观察西侧广场、门廊、题字、三角架与花圃的关系。相邻校舍为外观示意。'],
    [1,37.5,'从广场正对高三教学楼',()=>seniorPose([-18.56,6.202,-57.009],[-19.651,4.385,-16],28.706,1.876),'参考弧形匾额、高中部金字、顶部风化和十一级台阶。'],
    [1,52.27,'西北白楼低层与拱棚',()=>campusPose([17.949,21.166,-92.138],[-14.09,10.311,-126],39.944,-.623),'核对西侧白楼三层宽窗、首层柱列与题字墙旁的两段带棚通道。'],
    [1,6,'南侧沿路看全校',()=>campusPose([-87.13,175.01,316.68],[-79.98,124.43,230.71],41.72,6.24),'对照长条风雨操场、高一两端白楼与前景高三楼群。片中的主场面层颜色与旧照不同。'],
    [1,10,'屋顶篮球场西沿两组低棚',()=>campusPose([-42.96,30.35,5.25],[-140.76,9.49,5.41],40.78,2.1),'近处白色短廊在屋顶西沿，后方依次为小运动场和架空球场。'],
    [2,10,'西北白楼沿街一侧',()=>campusPose([-151.52,29.57,-62.76],[-53.33,24.91,-81.1],43.67,.77),'观察白楼临街长面和首层柱廊。2 号片的旧屋顶球场划线与 1 号片不同。'],
    [2,16,'高一楼东侧白楼和山脚低院',cameraStops.viewJuniorTower[1],'东楼长边顺山坡延伸。低院边界与背后的路面部分被遮挡，体量为估算。'],
    [1,59.9,'高一白楼屋顶花园与接送车',()=>campusPose([-144.15,131.45,-196.91],[-105.12,57.8,-141.67],51.65,12.9),'长翼与街道近似平行，花园一侧是立式圆罐，旁边的较高机房上另有两只卧罐。'],
    [1,52.73,'白楼檐面与北端楼梯',()=>campusPose([11.565,20.353,-96.137],[-18.666,10.027,-126],44.231,.003),'左侧可见网球场通往白楼的楼梯和平台。下段被遮挡，折返方向和踏步数按高差估算。'],
    [5,4.4,'高三 · 银杏树旁的半层弧台',()=>seniorPose([38.2733,3.655,2.8826],[48.2322,9.1133,13.6009],53.7373,-.8859),'弧台低于两侧外廊。核对红色竖纹栏板、白梁与斜梯底板。视频未显示完整梯间。'],
    [6,3.2,'高二 · 从主场辨认方孔端楼',()=>campusPose([-25.6146,2.7856,-9.8134],[51.8306,10.2462,8.8033],67.5135,3.4373),'看台后可以辨认高二北端方孔和南翼的长廊。场上活动不在复原范围。'],
    [7,31.3,'高二 · 看台后的入口和北楼',()=>campusPose([-28.0231,29.8413,-19.1409],[42.5491,7.6361,11.2974],49.9438,.7128),'观察方孔端楼的长窗、楼梯前的两棵树和桥头。树冠遮挡石阶，级数参考正面近照推算。'],
    [8,11.24,'高三 · 上空看入口转角和弧阶',()=>seniorPose([-24.218,57.059,-105.662],[-14.788,11.646,-16.974],54.354,.605),'鸟瞰入口平台、两侧花池和广场，弧阶级数结合 1 号片 38 至 41 秒估计。']
  ];
  function setChoices(){
    shots.replaceChildren();
    if(photoMode){
      for(const [i,[id,path]] of CAMPUS_PHOTOS.entries()){
        const label=path==='1.jpg'?'从南端看高一教学区':path==='2.jpg'?'从北端看高三教学区':path.split('/').pop().replace(/\.[^.]+$/,'');
        shots.add(new Option(String(id).padStart(2,'0')+'  ·  '+label,String(i)));
      }
    }else siteShots.forEach(([file,t,title],i)=>{
      const stamp=String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0').replace(/\.00$/,'');
      const text=file+'  ·  '+stamp+'    '+title;
      shots.add(new Option(text,String(i)));
    });
  }
  function goShot(i){
    const total=shots.options.length;
    shots.selectedIndex=(i+total)%total;
    showFilmMoment(photoMode?null:siteShots[shots.selectedIndex]);
    if(photoMode){
      photoIndex=shots.selectedIndex;
      const row=CAMPUS_PHOTOS[photoIndex],[id,path,aspect]=row;
      choose('comparePhoto');filmAspect=aspect;filmLayout();campusPhotoPose(row);
      photo.alt=shots.selectedOptions[0].text;photo.src=path;
      const note=id===31?'对照院落上方的轮廓。模型相机为近似俯视，屋檐与实际地面位置有视差。':
        id===4?'切换到旧照的蓝绿地胶、红色篮下和小球门。树高和旗杆位置由图像估算。退出后恢复航拍状态。':
        id===5?'按这张旧照显示深绿场地、蓝色篮下和北端草坪。远处住宅与礼台年代可能不同。':
        id===3?'参考照片与视频时间不同，礼台、球场的颜色和屋面设备可能不同。':
        id===11||id===12?'对照通风孔端楼、两侧树冠和较靠近跑道的六层楼。横幅和指示牌年代不同。':
        id===14||id===17?'外廊横幅采自 14 号照片。核对桥下两块公告栏、蓝瓦和北端办公室。':
        id===32?'按照片可读内容重排 2024 年的横幅，退出后恢复 1 号视频版本。':
        id===33?'照片中横幅文字被截断。模型保留 1 号视频的匾额，核对窗厅、柱联和彩绘顶棚。':
        id===34?'对照首层左转后的柱廊、条石座椅与悬挂的祈福牌。':
        id===16||id===18?'本图为傍晚光线，模型保留白天光照，便于观察连廊关系。':
        '对照同一地点的建筑轮廓和层间关系。照片机位、裁切和透视为近似匹配。';
      byId('shotNote').textContent=note;return;
    }
    filmIndex=shots.selectedIndex;
    const [file,t,,pose,description]=siteShots[shots.selectedIndex];
    // 8 号为竖片，其余横片的实际宽度也有差异。
    filmAspect=file===8?576/1016:[1016,1024,768,768,1024,1024,1024][file-1]/576;
    choose('compareFilm');player.pause();filmLayout();pose();
    const url='vedio/'+file+'.mp4';
    byId('shotNote').textContent=description;
    const seek=()=>{player.currentTime=t;};
    player.onloadedmetadata=null;
    if(player.getAttribute('src')!==url){player.onloadedmetadata=seek;player.src=url;player.load();}
    else if(player.readyState>=1)seek();else player.onloadedmetadata=seek;
  }
  function openFilm(i,asPhoto=false){
    photoMode=asPhoto;player.pause();photo.hidden=!photoMode;player.hidden=photoMode;
    film.hidden=false;setMenu(false);setChoices();
    byId('comparisonTitle').textContent=photoMode?'照片对照':'视频对照';
    byId('comparePhoto').setAttribute('aria-pressed',String(photoMode));
    byId('compareFilm').setAttribute('aria-pressed',String(!photoMode));
    goShot(i);
  }
  photo.onerror=()=>{if(photoMode)byId('shotNote').textContent='照片未找到，请保留根目录的照片与 references 文件夹。';};
  player.addEventListener('error',()=>{if(!photoMode)byId('shotNote').textContent='原视频暂不可用，请保留项目中的 vedio 文件夹。';});
  for(const [id,asPhoto] of [['compareFilm',false],['comparePhoto',true]]){
    byId(id).addEventListener('click',()=>{
      if(!film.hidden&&photoMode===asPhoto){closeFilm();choose(null);}
      else openFilm(asPhoto?photoIndex:filmIndex,asPhoto);
    });
  }
  shots.onchange=()=>goShot(shots.selectedIndex);
  byId('nextShot').onclick=()=>goShot(shots.selectedIndex+1);
  byId('prevShot').onclick=()=>goShot(shots.selectedIndex-1);
  byId('syncShot').onclick=()=>goShot(shots.selectedIndex);
  byId('closeFilm').onclick=()=>{closeFilm();choose(null);};
  document.addEventListener('keydown',e=>{
    if(!film.hidden&&!review.open&&e.target!==shots&&e.target!==player&&e.target!==cut){
      if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();goShot(shots.selectedIndex+(e.code==='ArrowLeft'?-1:1));}
    }
    if(e.code==='Escape'&&!review.open){setMenu(false);if(!film.hidden){closeFilm();choose(null);}}
  });

  // 独立解码首帧，切换叠图不能改变旁边视频对照的播放位置。
  const flight=document.createElement('video');
  flight.playsInline=true;flight.muted=true;flight.preload='none';
  const layers={
    // 这两张新图中高三楼在下方。旧版像素坐标仍保留给历史标定和三维控制点。
    // 按原底图地面基准做相似变换，两个方位向量的模相同。只在打开叠图时读文件。
    sat:{source:new Image(),file:'卫星俯视图.png?rev=6eebe6af',label:'卫星图 1',
      raster:{width:716,height:1154,center:[300.342873,602.479184],
        axisX:[2.610902,-.628014],axisZ:[.628014,2.610902]}},
    sat2:{source:new Image(),file:'卫星俯视图2.png?rev=db5e169d',label:'卫星图 2',
      raster:{width:988,height:1592,center:[415.439863,831.934055],
        axisX:[3.605158,-.865856],axisZ:[.865856,3.605158]}},
    video:{source:flight,raster:CAMPUS_PLAN.frame0,label:'航拍图'}
  };
  let layer=layers.sat,model=null,cx=0,cz=0,zoom=1,pan=null,points=[],hover=null;
  if(document.body.hasAttribute('data-model-only')){
    // 随身文件没有外置底图、原片及历史图册。平面图从同一份三维几何生成。
    byId('comparePlan').textContent='校园地图';
    for(const e of document.querySelectorAll('#compareFilm,#comparePhoto,#views button[onclick],.planLayers,.slideLabels,#satMix'))e.hidden=true;
    review.setAttribute('aria-label','校园平面地图');
    review.querySelector('h2').textContent='校园地图';
    review.querySelector('.planTools>p').textContent='上方朝高一楼，右侧靠山。';
    byId('planFoot').textContent='双指缩放，单指拖动，点两个位置测距。';
    mix.value=0;
  }
  function selectLayer(key){
    if(document.body.hasAttribute('data-model-only'))return;
    layer=layers[key];
    const {source,raster}=layer,video=source===flight;
    byId('fullSat').textContent=layer.label;
    byId('layerSat').setAttribute('aria-pressed',String(key==='sat'));
    byId('layerSat2').setAttribute('aria-pressed',String(key==='sat2'));
    byId('layerFlight').setAttribute('aria-pressed',String(video));
    byId('planFoot').textContent=video?'首帧按主场 13 个点配准。画面边缘与屋顶有视差，未覆盖处保留模型。测距为估计值。':'拖动平移，滚轮缩放。按操场地面配准，屋顶有视差。模型距离为估计值。';
    if(!source.getAttribute('src')){
      const entry=layer;
      const loaded=()=>{
        const w=video?source.videoWidth:source.naturalWidth,h=video?source.videoHeight:source.naturalHeight;
        if(w!==raster.width||h!==raster.height)entry.error='底图尺寸不符';
        else entry.ready=true;
        redraw();
      };
      source.onerror=()=>{entry.error='找不到底图';redraw();};
      if(video){
        source.onloadeddata=loaded;source.preload='auto';source.src='vedio/1.mp4';source.load();
      }else{source.onload=loaded;source.src=entry.file;}
    }
    redraw();
  }
  byId('layerSat').onclick=()=>selectLayer('sat');
  byId('layerSat2').onclick=()=>selectLayer('sat2');
  byId('layerFlight').onclick=()=>selectLayer('video');
  const controls={
    '高一楼': [23,-147],'前平台':[46,-112],'风雨操场':[-74,-29],
    '沿街白楼':[-42,-143],'东白楼':[115,-172],
    '小运动场':[-124,0],'主席台':[52,0],'高二楼':[85,38],
    '内湖':[79,57],'天井':[-41,105],'校史馆':[24,108],
    '高三楼':[-9,125],'后综合楼':[0,191],'教学内院':[8,143]
  };
  const ratio=()=>Math.min(canvas.clientWidth/310,canvas.clientHeight/440)*zoom;
  const pointOf=e=>{
    const rect=canvas.getBoundingClientRect(),s=ratio();
    return [cx+(e.clientX-rect.x-rect.width/2)/s,cz+(e.clientY-rect.y-rect.height/2)/s];
  };
  function redraw(){
    if(!review.open||!model)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,k=Math.min(devicePixelRatio||1,2);
    if(!w||!h)return;
    canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);
    const g=canvas.getContext('2d'),s=ratio(),ox=w*.5-s*cx,oy=h*.5-s*cz;
    const xScreen=x=>ox+x*s,zScreen=z=>oy+z*s;
    g.scale(k,k);g.save();g.translate(ox,oy);g.scale(s,s);
    const b=model.bounds;g.drawImage(model.canvas,b.x,b.z,b.width,b.depth);
    const opacity=Number(mix.value)/100;
    byId('opacityNote').textContent=layer.error||(layer.ready?Math.round(opacity*100)+'%':'载入中');
    if(layer.ready){
      const {raster,source}=layer;
      const [a,l]=raster.axisX,[c,d]=raster.axisZ,det=a*d-l*c;
      g.save();g.globalAlpha=opacity;
      g.transform(d/det,-l/det,-c/det,a/det,0,0);
      g.drawImage(source,-raster.center[0],-raster.center[1]);
      g.restore();
    }
    if(byId('planGrid').checked){
      g.lineWidth=1/s;
      for(let j=-220;j<=220;j+=10){
        g.strokeStyle=j%50===0?'#ffe691aa':'#e8f4ff4f';g.beginPath();
        g.moveTo(b.x,j);g.lineTo(b.x+b.width,j);g.moveTo(j,b.z);g.lineTo(j,b.z+b.depth);g.stroke();
      }
    }
    g.restore();
    g.textAlign='center';g.textBaseline='middle';g.font='600 12px Microsoft YaHei,sans-serif';
    function tag(x,y,label,primary=false){
      const len=g.measureText(label).width+16;
      g.fillStyle=primary?'#ffdc86':'#103139e6';
      g.beginPath();g.roundRect(x-len/2,y-11,len,22,6);g.fill();
      g.fillStyle=primary?'#283c36':'#f2faf4';g.fillText(label,x,y+.5);
    }
    if(byId('planLabels').checked){
      for(const [label,[x,z]] of Object.entries(controls)){
        if(s<2.1&&['内湖','教学内院','前平台','小运动场','沿街白楼','东白楼'].includes(label))continue;
        tag(xScreen(x),zScreen(z),label);
      }
    }
    const line=points.length===1&&hover?[points[0],hover]:points;
    if(line.length){
      const [[a,b],[c,d]=[a,b]]=line;
      g.beginPath();g.moveTo(xScreen(a),zScreen(b));g.lineTo(xScreen(c),zScreen(d));
      g.strokeStyle='#102025';g.lineWidth=4;g.stroke();g.strokeStyle='#ffdc86';g.lineWidth=2;g.stroke();
      for(const [x,z] of line){g.beginPath();g.arc(xScreen(x),zScreen(z),5,0,Math.PI*2);g.fillStyle='#ffdc86';g.fill();g.strokeStyle='#2c251e';g.stroke();}
      if(line.length===2){
        const label=Math.hypot(c-a,d-b).toFixed(1)+' 米';
        tag(xScreen((a+c)/2),zScreen((b+d)/2)-17,label,true);
        byId('measureValue').textContent=label;
      }else byId('measureValue').textContent='再选一个点';
    }else byId('measureValue').textContent='在图上选择两点';
    const step=[100,50,25,10,5,2,1].find(v=>v*s<164)||1;
    const ruler=byId('scaleBar');ruler.style.width=(step*s)+'px';ruler.textContent=step+' 米';
  }
  const reset=()=>{cx=-6;cz=6;zoom=1;redraw();};
  function openPlan(){
    closeFilm();setMenu(false);
    if(!model)model=captureCampusPlan();
    selectLayer(layer===layers.video?'video':layer===layers.sat2?'sat2':'sat');
    review.showModal();reset();
  }
  function zoomBy(factor){
    zoom=Math.max(.85,Math.min(9,zoom*factor));redraw();
  }
  const fingers=new Map();
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    if(fingers.size>=2)return;
    canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size===2){pan=null;hover=null;return;}
    pan={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cz,dragged:false};
  };
  canvas.onpointermove=e=>{
    if(fingers.has(e.pointerId)){
      const before=twoFingerPose(fingers);
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const after=twoFingerPose(fingers);
      if(before&&after){
        const [x,z]=pointOf(before);
        zoom=THREE.MathUtils.clamp(zoom*after.distance/before.distance,.85,9);
        const [a,b]=pointOf(after);cx+=x-a;cz+=z-b;redraw();return;
      }
    }
    if(pan&&e.pointerId===pan.id){
      const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
      if(Math.hypot(dx,dy)>3)pan.dragged=true;
      if(pan.dragged){cx=THREE.MathUtils.clamp(pan.cx-dx/ratio(),-150,135);cz=THREE.MathUtils.clamp(pan.cz-dy/ratio(),-190,218);}
    }else if(points.length===1)hover=pointOf(e);
    else return;
    redraw();
  };
  canvas.onpointerup=e=>{
    fingers.delete(e.pointerId);
    if(!pan||pan.id!==e.pointerId)return;
    if(!pan.dragged){if(points.length>1)points=[];points.push(pointOf(e));}
    pan=null;hover=null;redraw();
  };
  canvas.onpointercancel=e=>{fingers.delete(e.pointerId);pan=null;};
  canvas.addEventListener('lostpointercapture',e=>{fingers.delete(e.pointerId);if(pan?.id===e.pointerId)pan=null;});
  window.addEventListener('resize',()=>{fingers.clear();pan=null;hover=null;});
  review.addEventListener('close',()=>{
    fingers.clear();pan=null;hover=null;
    if(campusTouchDevice&&model){model.canvas.width=model.canvas.height=1;model=null;canvas.width=canvas.height=1;}
  });
  canvas.onpointerleave=()=>{hover=null;redraw();};
  canvas.onwheel=e=>{
    e.preventDefault();const before=pointOf(e);
    zoom=Math.max(.85,Math.min(9,zoom*Math.exp(-e.deltaY*.0014)));
    const after=pointOf(e);cx+=before[0]-after[0];cz+=before[1]-after[1];redraw();
  };
  byId('comparePlan').onclick=openPlan;
  byId('closePlan').onclick=()=>review.close();
  byId('fullModel').onclick=()=>{mix.value=0;redraw();};
  byId('fullSat').onclick=()=>{mix.value=100;redraw();};
  byId('planLess').onclick=()=>zoomBy(1/1.45);
  byId('planMore').onclick=()=>zoomBy(1.45);
  byId('planReset').onclick=reset;
  byId('clearMeasure').onclick=()=>{points=[];hover=null;redraw();};
  byId('planGrid').onchange=byId('planLabels').onchange=mix.oninput=redraw;
  review.onclose=()=>{dirty=true;pan=null;fingers.clear();};
  window.addEventListener('resize',redraw);
  // 直接从文件打开也可以通过锚点切到对照画面。
  if(['#plan','#plan-video'].includes(location.hash)&&!location.search.includes('compareCamera=')){
    if(location.hash==='#plan-video')layer=layers.video;
    requestAnimationFrame(()=>requestAnimationFrame(openPlan));
  }
  if(location.hash.startsWith('#wipe-'))wipe=true;
  const photoMatch=/^#(?:wipe-)?photo-(\d+)$/.exec(location.hash);
  if(!document.body.hasAttribute('data-model-only')&&photoMatch&&!location.search.includes('compareCamera=')){
    const num=Number(photoMatch[1]);
    const index=CAMPUS_PHOTOS.findIndex(([id])=>id===({10:9,13:7,19:17,24:23,25:23}[num]||num));
    if(index!==-1)openFilm(index,true);
    else if(num===6)requestAnimationFrame(()=>requestAnimationFrame(openPlan));
  }
  const videoMatch=/^#(?:video|wipe)-(\d+)$/.exec(location.hash);
  if(!document.body.hasAttribute('data-model-only')&&videoMatch&&!location.search.includes('compareCamera='))openFilm(Math.max(0,Number(videoMatch[1])-1)%siteShots.length);
  // 先显示与步行相同的眼高。只有点击“进入第一人称”才请求锁定鼠标。
  const roomKey=location.hash.slice(1);
  if(Object.hasOwn(campusUpdateStops,roomKey)&&!location.search.includes('compareCamera=')){
    const [p,q]=firstPerson.starts[roomKey],tilt=campusUpdateStops[roomKey][1];
    byId('walkStart').value=roomKey;
    campusPose([p.x,p.y+1.62,p.z],[q.x,p.y+1.62+Math.hypot(q.x-p.x,q.z-p.z)*Math.tan(tilt),q.z],70);
  }
  if(Object.hasOwn(standAccess.views,roomKey)&&!location.search.includes('compareCamera=')){
    byId('walkStart').value=roomKey;
    campusPose(...standAccess.views[roomKey].pose);
  }
  if(Object.hasOwn(rearTowers.views,roomKey)&&!location.search.includes('compareCamera=')){
    byId('walkStart').value=roomKey;
    campusPose(...rearTowers.views[roomKey].pose);
  }
  if(Object.hasOwn(stairViews.views,roomKey)&&!location.search.includes('compareCamera=')){
    const stair=stairViews.views[roomKey];
    byId('walkStart').value=stair.walk||roomKey;
    campusPose(...stair.pose);
  }
  if(roomKey==='room-fit'&&!location.search.includes('compareCamera=')){
    byId('walkStart').value='class-north';
    campusPose(...classroomPhotoPose(classroomLayout.rooms).args);
  }
  if(Object.hasOwn(classroomLayout.starts,roomKey)&&!location.search.includes('compareCamera=')){
    const [origin,target]=classroomLayout.starts[roomKey];
    byId('walkStart').value=roomKey;
    campusPose([origin.x,origin.y+1.62,origin.z],
      [target.x,origin.y+1.62-origin.distanceTo(target)*Math.tan(.103),target.z],70);
  }
}
