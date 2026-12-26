if(typeof document.querySelector==='function'){
  const byId=id=>document.getElementById(id);
  const sceneOnly=!!window.campusPortable||document.body.hasAttribute('data-model-only');
  const quick=byId('quick'),menu=byId('views'),more=byId('moreViews');
  const film=byId('filmReview'),player=byId('referenceFilm'),shots=byId('shotList');
  const review=byId('planReview'),mix=byId('satMix');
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
    document.body.classList.toggle('views-open',open);
    if(campusTouchDevice)more.textContent=open?'收起':'更多';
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
    if(sceneOnly)compare.querySelector('b').textContent='导览';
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
    if(button.id!=='comparePlan')request++;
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
  let siteShots;
  function openVideo(index){
    whenReady('film',()=>{
      if(!siteShots)siteShots=campusFilmPoses(cameraStops);
      openFilm(index%siteShots.length);
    });
  }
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
      if(!film.hidden&&photoMode===asPhoto){request++;closeFilm();choose(null);}
      else if(asPhoto)whenReady('photos',()=>openFilm(photoIndex,true));
      else openVideo(filmIndex);
    });
  }
  shots.onchange=()=>goShot(shots.selectedIndex);
  byId('nextShot').onclick=()=>goShot(shots.selectedIndex+1);
  byId('prevShot').onclick=()=>goShot(shots.selectedIndex-1);
  byId('syncShot').onclick=()=>goShot(shots.selectedIndex);
  byId('closeFilm').onclick=()=>{request++;closeFilm();choose(null);};
  document.addEventListener('keydown',e=>{
    if(!film.hidden&&!review.open&&e.target!==shots&&e.target!==player&&e.target!==cut){
      if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();goShot(shots.selectedIndex+(e.code==='ArrowLeft'?-1:1));}
    }
    if(e.code==='Escape'&&!review.open){request++;setMenu(false);if(!film.hidden){closeFilm();choose(null);}}
  });

  if(sceneOnly){
    // 随身文件没有外置底图、原片及历史图册。平面图从同一份三维几何生成。
    byId('comparePlan').textContent='校园地图';
    for(const e of document.querySelectorAll('#compareFilm,#comparePhoto,#views button[onclick],.planLayers,.slideLabels,#satMix'))e.hidden=true;
    review.setAttribute('aria-label','校园平面地图');
    review.querySelector('h2').textContent='校园地图';
    review.querySelector('.planTools>p').textContent='上方朝高一楼，右侧靠山。';
    byId('planFoot').textContent='双指缩放，单指拖动，点两个位置测距。';
    mix.value=0;
  }
  // 浏览、漫游不加载测距工具、照片和视频机位。离线合并脚本也走同一套初始化。
  let openMap=null,request=0;
  function whenReady(part,action){
    const id=++request;
    const run=()=>{if(id===request&&!firstPerson.active)action();};
    if(!window.campusLoadPart){run();return;}
    window.campusLoadPart(part).then(run).catch(()=>{
      if(id!==request)return;
      const msg=byId('campusNotice');
      msg.textContent='工具未能打开，请完整解压后重试。';msg.hidden=false;
      setTimeout(()=>{msg.hidden=true;},4200);
    });
  }
  function openPlan(video=false){
    whenReady('plan',()=>{
      if(!openMap)openMap=createCampusPlanPanel({byId,closeFilm,setMenu,sceneOnly});
      openMap(video);
    });
  }
  byId('comparePlan').onclick=()=>openPlan();
  byId('walkButton').addEventListener('click',()=>{request++;});
  // 直接从文件打开也可以通过锚点切到对照画面。
  if(['#plan','#plan-video'].includes(location.hash)&&!location.search.includes('compareCamera=')){
    requestAnimationFrame(()=>requestAnimationFrame(()=>openPlan(location.hash==='#plan-video')));
  }
  if(location.hash.startsWith('#wipe-'))wipe=true;
  const photoMatch=/^#(?:wipe-)?photo-(\d+)$/.exec(location.hash);
  if(!sceneOnly&&photoMatch&&!location.search.includes('compareCamera=')){
    whenReady('photos',()=>{
      const num=Number(photoMatch[1]);
      const index=CAMPUS_PHOTOS.findIndex(([id])=>id===({10:9,13:7,19:17,24:23,25:23}[num]||num));
      if(index!==-1)openFilm(index,true);
      else if(num===6)openPlan();
    });
  }
  const videoMatch=/^#(?:video|wipe)-(\d+)$/.exec(location.hash);
  if(!sceneOnly&&videoMatch&&!location.search.includes('compareCamera='))openVideo(Math.max(0,Number(videoMatch[1])-1));
  // 旧的 #gate、#lake 等已有全景镜头。只同步对应的下拉框，不改取景，也不自动进入行走。
  // 在同一文件切换短键时，保留当前相机。行走中收到短键不改变人物和“继续上次位置”。
  function selectWalkAnchor(){
    const key=location.hash.slice(1);
    if(!firstPerson.active&&Object.hasOwn(firstPerson.starts,key))byId('walkStart').value=key;
  }
  window.addEventListener('hashchange',selectWalkAnchor);
  if(!location.search.includes('compareCamera='))selectWalkAnchor();
  // 专用机位显示相应的入口或剖视。只有点击进入后才开始行走。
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
