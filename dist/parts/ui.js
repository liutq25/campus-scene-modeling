'use strict';

// ---------- src/ui/site-review.js ----------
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

// ---------- src/core/optimization.js ----------
/* Static render batches preserve logical meshes for collision and named-object editing.
 * Layer 0: rendered scene. Layer 1: source meshes replaced by equivalent render batches.
 * Small spatial batches allow camera culling without discarding distant buildings or details.
 */
function optimizeStaticScene() {
  scene.updateMatrixWorld(true);
  const tileSize=120,minInstances=2,buckets=new Map(),materialKeys=new Map(),geometryKeys=new Map();
  const sourceRecords=[],batches=[],unit=new THREE.BoxGeometry(1,1,1),matrix=new THREE.Matrix4(),instance=new THREE.Matrix4();
  const geometryIds=new Map();
  const allowed=new Set(['BoxGeometry','CylinderGeometry','SphereGeometry','IcosahedronGeometry','PlaneGeometry','TorusGeometry']);
  // 同一组材质参数在数千件构件间反复出现。先用完整字符串判等，再把序号写入分组键。
  // 只在本次建模期间使用，保留多材质的次序和纹理身份，不量化任何数值。
  const materialIds=new Map();
  const keyForMaterial=m=>{
    if(materialKeys.has(m))return materialKeys.get(m);
    // Include every primitive material setting, plus color/vector/texture identities.
    const values={};
    for(const name of Object.keys(m).sort()) {
      if(['uuid','id','name','version','userData','_listeners'].includes(name))continue;
      const value=m[name];
      if(value===null||['string','number','boolean'].includes(typeof value))values[name]=value;
      else if(value.isTexture)values[name]=value.uuid;
      else if(value.isColor||value.isVector2||value.isVector3)values[name]=value.toArray();
      else if(Array.isArray(value))values[name]=value;
    }
    if(m.customProgramCacheKey)values._customKey=m.customProgramCacheKey();
    if(m.userData&&m.userData.campusMode!==undefined)values._campusMode=m.userData.campusMode;
    const key=JSON.stringify(values);
    if(!materialIds.has(key))materialIds.set(key,materialIds.size);
    const id=materialIds.get(key);
    materialKeys.set(m,id);return id;
  };
  function hashTypedArray(arr){
    const bytes=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength);
    let h1=0x811c9dc5>>>0,h2=0x9e3779b9>>>0,done=0;
    if((arr.byteOffset&3)===0){
      const words=new Uint32Array(arr.buffer,arr.byteOffset,arr.byteLength>>>2);
      for(let i=0;i<words.length;i++){
        const w=words[i];
        h1=Math.imul(h1^w,0x01000193)>>>0;
        h2=Math.imul(h2^(w+i),0x85ebca6b)>>>0;
      }
      done=words.length<<2;
    }
    for(let i=done;i<bytes.length;i++){h1=Math.imul(h1^bytes[i],0x01000193)>>>0;h2=Math.imul(h2^(bytes[i]+i),0x85ebca6b)>>>0;}
    return arr.length+':'+h1.toString(36)+':'+h2.toString(36);
  }
  function geometryInfo(geometry){
    if(geometryKeys.has(geometry))return geometryKeys.get(geometry);
    let g=geometry,scale=new THREE.Vector3(1,1,1);
    if(geometry.type==='BoxGeometry') {
      const p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv;
      const u=unit.attributes.position,un=unit.attributes.normal,ut=unit.attributes.uv;
      const {width,height,depth}=geometry.parameters;let canonical=p.count===u.count&&n&&uv&&width>0&&height>0&&depth>0;
      for(let i=0;canonical&&i<p.count;i++)canonical=Math.abs(p.getX(i)/width-u.getX(i))<1e-6&&Math.abs(p.getY(i)/height-u.getY(i))<1e-6&&Math.abs(p.getZ(i)/depth-u.getZ(i))<1e-6&&n.getX(i)===un.getX(i)&&n.getY(i)===un.getY(i)&&n.getZ(i)===un.getZ(i)&&uv.getX(i)===ut.getX(i)&&uv.getY(i)===ut.getY(i);
      if(canonical){g=unit;scale.set(width,height,depth);}
    }
    // Exact binary buffer fingerprints avoid grouping baked rotations/UV edits without allocating large JS arrays.
    if(g===unit&&geometryKeys.has(unit)){
      const info={key:geometryKeys.get(unit).key,geometry:g,scale};
      geometryKeys.set(geometry,info);return info;
    }
    const parts=[g.index?hashTypedArray(g.index.array):'no-ix',JSON.stringify(g.groups),g.drawRange.start+','+g.drawRange.count];
    for(const name of Object.keys(g.attributes).sort()){const a=g.attributes[name];parts.push(name,a.itemSize,a.normalized?1:0,hashTypedArray(a.array));}
    const key=parts.join('|');
    if(!geometryIds.has(key))geometryIds.set(key,geometryIds.size);
    const info={key:geometryIds.get(key),geometry:g,scale};
    if(g===unit)geometryKeys.set(unit,{...info,scale:new THREE.Vector3(1,1,1)});
    geometryKeys.set(geometry,info);return info;
  }
  let beforeCalls=0;
  const classroomBatches=[];
  scene.traverse(o=>{
    if(o.userData.classroomBounds)classroomBatches.push(o);
    if(o.isInstancedMesh&&o.count===0)return;
    if(o.isMesh||o.isLine||o.isSprite)beforeCalls+=Array.isArray(o.material)?o.geometry.groups.length:1;
    if(!o.isMesh||!o.visible||!allowed.has(o.geometry.type)||o.morphTargetInfluences||o.userData.noBatch)return;
    if(o.isInstancedMesh&&o.count>6)return;
    if(o.matrixWorld.determinant()<=0)return;
    for(let p=o.parent;p;p=p.parent)if(!p.visible)return;
    const materials=Array.isArray(o.material)?o.material:[o.material];
    if(materials.some(m=>m.transparent||m.isShaderMaterial||m.clippingPlanes||(m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile&&!(m.userData&&m.userData.physicallyLinear&&m.userData.campusSurface!=='water'))))return;
    const info=geometryInfo(o.geometry),mk=materials.map(keyForMaterial).join(',');
    const record={object:o,count:o.isInstancedMesh?o.count:1,buckets:new Set(),originalLayerMask:o.layers.mask};sourceRecords.push(record);
    for(let i=0;i<record.count;i++){
      matrix.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,instance);matrix.multiply(instance);}matrix.scale(info.scale);
      const x=Math.floor(matrix.elements[12]/tileSize),z=Math.floor(matrix.elements[14]/tileSize);
      const key=info.key+'|'+mk+'|'+x+','+z+'|'+o.castShadow+'|'+o.receiveShadow+'|'+o.renderOrder;
      let bucket=buckets.get(key);if(!bucket)buckets.set(key,bucket={geometry:info.geometry,material:o.material,castShadow:o.castShadow,receiveShadow:o.receiveShadow,renderOrder:o.renderOrder,entries:[],sources:new Set(),x,z});
      const color=new THREE.Color(0xffffff);if(o.isInstancedMesh&&o.instanceColor)o.getColorAt(i,color);
      const entry={matrix:matrix.clone(),color,record,index:i};bucket.entries.push(entry);bucket.sources.add(record);record.buckets.add(bucket);
    }
  });
  geometryKeys.clear();geometryIds.clear();materialKeys.clear();materialIds.clear();
  // Do not partially hide an existing InstancedMesh: retain all of its instances or replace all.
  const eligible=new Set(sourceRecords.filter(r=>{for(const b of r.buckets)if(b.entries.length<minInstances)return false;return true;}));
  let changed=true;
  while(changed){changed=false;for(const record of eligible){for(const b of record.buckets){let c=0;for(let k=0;k<b.entries.length;k++)if(eligible.has(b.entries[k].record)&&++c>=minInstances)break;if(c<minInstances){eligible.delete(record);changed=true;break;}}}}
  const renderGroup=new THREE.Group();renderGroup.name='静态场景分区渲染批次';renderGroup.userData.renderBatch=true;scene.add(renderGroup);
  const tempBox=new THREE.Box3();
  for(const bucket of buckets.values()) {
    const entries=bucket.entries.filter(e=>eligible.has(e.record));if(entries.length<minInstances)continue;
    const mesh=new THREE.InstancedMesh(bucket.geometry,bucket.material,entries.length);
    mesh.name=`渲染区块 ${bucket.x},${bucket.z}`;mesh.castShadow=bucket.castShadow;mesh.receiveShadow=bucket.receiveShadow;mesh.renderOrder=bucket.renderOrder;mesh.frustumCulled=false;
    mesh.userData.renderBatch=true;mesh.userData.sources=[];
    const bounds=new THREE.Box3();bucket.geometry.computeBoundingBox();
    entries.forEach((e,i)=>{mesh.setMatrixAt(i,e.matrix);mesh.setColorAt(i,e.color);bounds.union(tempBox.copy(bucket.geometry.boundingBox).applyMatrix4(e.matrix));mesh.userData.sources.push({object:e.record.object,index:e.index});});
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.userData.worldBounds=bounds;
    mesh.matrixAutoUpdate=false;renderGroup.add(mesh);batches.push(mesh);
  }
  let replacedCalls=0;
  for(const record of eligible){record.object.layers.set(1);record.object.userData.batchedSource=true;replacedCalls+=Array.isArray(record.object.material)?record.object.geometry.groups.length:1;}
  // r147 复用同一材质的实例化程序时不会重新检查 instanceColor。
  // 若合批后的带色网格先画，未带色的同材质楼梯塔会被乘以黑色。
  const colored=new Set(),uncolored=[];
  scene.traverse(o=>{
    if(!o.isInstancedMesh||o.userData.batchedSource)return;
    if(o.instanceColor)for(const m of [].concat(o.material))colored.add(m);
    else uncolored.push(o);
  });
  for(const o of uncolored){
    if(![].concat(o.material).some(m=>colored.has(m)))continue;
    o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(o.count*3).fill(1),3);
  }
  const batchCalls=batches.reduce((sum,b)=>sum+(Array.isArray(b.material)?b.geometry.groups.length:1),0);
  scene.updateMatrixWorld(true);
  // 静态建筑无需逐帧更新，水下游鱼等活动网格单独刷新自己的子树。
  scene.matrixWorldAutoUpdate=false;
  const frustum=new THREE.Frustum(),projection=new THREE.Matrix4();
  const stats={beforeCalls,afterCalls:beforeCalls-replacedCalls+batchCalls,replacedObjects:eligible.size,batches:batches.length,visibleBatches:batches.length};
  function update(){
    camera.updateMatrixWorld();projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection);
    let visible=0;
    for(const batch of batches){
      // The first shadow pass needs off-screen casters. Later frames reuse its cached shadow map.
      batch.visible=renderer.shadowMap.needsUpdate||frustum.intersectsBox(batch.userData.worldBounds);if(batch.visible)visible++;
    }
    for(const desks of classroomBatches){
      const bounds=desks.userData.classroomBounds;
      desks.visible=renderer.shadowMap.needsUpdate||frustum.intersectsBox(bounds);
      const near=bounds.distanceToPoint(camera.position)<48;
      desks.geometry=desks.userData.deskDetail[near?0:1];
    }
    stats.visibleBatches=visible;
  }
  return {stats,update};
}

// ---------- src/core/handheld.js ----------
/* 所有浏览器采用既有材质和全尺寸贴图。只复用逐字节相同的只读属性。
 * r147 不为 InstancedMesh 做逐组视锥判断。主相机绘制时按所有实例的世界包围盒剔除。
 * 只在实际渲染期间临时屏蔽，反射、平面图、物理及导出仍可访问完整场景。
 */
function prepareDisplayCache(){
  const stats={sharedAttributes:0,savedBytes:0,instanceGroups:0,outside:0,mainFrames:0};
  // 浏览器支持并行编译时，待首个主相机列表确定后再预备程序。
  // 定制材质仅纳入此项目已有的纯着色器替换。使用原版引擎仍可正常渲染。
  const programBatch=stats.programBatch={queued:0,checked:0};
  if(renderer.capabilities?.isWebGL2&&renderer.extensions?.has?.('KHR_parallel_shader_compile')&&
     !/[?&]compile=serial(?:&|$)/.test(location.search)){
    const basic=THREE.Material.prototype;
    renderer.campusFirstView={scene,camera,stats:programBatch,accepts(material,object){
      if(material.envMap||!material.visible||material.isShaderMaterial||material.precision||material.onBuild!==basic.onBuild||
          object.isSkinnedMesh||object.geometry?.morphAttributes?.position||material.clippingPlanes)return false;
      if(material.onBeforeCompile===basic.onBeforeCompile)return true;
      if(typeof material.customProgramCacheKey!=='function')return false;
      const key=material.customProgramCacheKey();
      return key==='campus-planar-water-v3'||key==='campus-foliage-v4'||key.startsWith('campus-pbr-v4');
    }};
  }
  const seen=new Set(),buffers=new Map();
  function share(geo,key,attr){
    if(!attr||!attr.isBufferAttribute||attr.isInterleavedBufferAttribute||attr.isInstancedBufferAttribute||attr.usage!==THREE.StaticDrawUsage||
       attr.onUploadCallback!==THREE.BufferAttribute.prototype.onUploadCallback||
       attr.updateRange?.count!==-1||attr.updateRange?.offset!==0)return;
    const a=attr.array;
    if(!a||a.byteLength<32||a.byteOffset||a.byteLength!==a.buffer.byteLength||a.byteLength%4)return;
    const bytes=new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4);
    // 快速筛选之后仍逐字比较，禁止以近似值、量化或散列冲突替换几何。
    let h=0;
    for(let j=0;j<bytes.length;j+=Math.ceil(bytes.length/29))h=Math.imul(h^bytes[j],16777619);
    const id=[key,a.constructor.name,attr.itemSize,attr.normalized,bytes.length,h].join('/');
    let variants=buffers.get(id);
    if(!variants)buffers.set(id,variants=[]);
    compare:for(const record of variants){
      if(record.attr===attr)return;
      if(record.attr.constructor!==attr.constructor||record.attr.name!==attr.name||
         record.attr.version!==attr.version||record.attr.gpuType!==attr.gpuType||
         record.attr.array.constructor!==a.constructor)continue;
      for(let i=0;i<bytes.length;i++)if(record.bytes[i]!==bytes[i])continue compare;
      if(key==='index')geo.setIndex(record.attr);
      else geo.setAttribute(key,record.attr);
      stats.sharedAttributes++;stats.savedBytes+=bytes.byteLength;return;
    }
    variants.push({attr,bytes});
  }
  const batch=[],matrix=new THREE.Matrix4(),temp=new THREE.Box3();
  // r147 的实例组即使只有一棵树出现在屏幕上，也会提交同组的整座山。
  // 给静态大组和近景桌椅逐件保守包围。仅在主相机提交时临时切换到可见子序列。
  // 原实例数组、顺序和版本保持不动，供阴影、水中倒影、碰撞、导出和下次换色使用。
  const groups=[],active=[];
  const visibility={tested:0,removed:0,triangles:0,uploads:0,bytes:0,retained:0};
  stats.instances=visibility;
  function recordInstances(o){
    const g=o.geometry,m=o.material,source=o.instanceMatrix,color=o.instanceColor;
    if(!(m?.isMeshLambertMaterial||m?.isMeshStandardMaterial&&m.userData.physicallyLinear)||m.transparent||m.opacity<1||m.displacementMap||
       g.morphAttributes.position||source.usage!==THREE.StaticDrawUsage||
       !(source.array instanceof Float32Array)||source.itemSize!==16||source.meshPerAttribute!==1||
       color&&(!(color.array instanceof Float32Array)||color.itemSize!==3||color.meshPerAttribute!==1))return;
    const n=o.count,triangles=(g.index?.count||g.attributes.position.count)/3;
    if(n<12||n*triangles<25000||n>65535)return;
    const limits=new Float32Array(6*n),indices=new Uint16Array(n);
    visibility.retained+=limits.byteLength+indices.byteLength;
    const item={o,n,m,limits,indices,triangles,g,position:g.attributes.position,gv:g.attributes.position.version,
      source,v:source.version,color,cv:color?.version,transform:o.matrixWorld.clone(),count:-1};
    groups.push(item);return item;
  }
  const compactAttribute=(src,n)=>{
    const a=new Float32Array(n*src.itemSize);
    visibility.retained+=a.byteLength;
    return new THREE.InstancedBufferAttribute(a,src.itemSize,src.normalized).setUsage(THREE.DynamicDrawUsage);
  };
  function gather(src,out,indices,n){
    const input=src.array,target=out.array,stride=src.itemSize;
    for(let i=0,w=0;i<n;i++){
      const offset=indices[i]*stride;
      for(let j=offset;j<offset+stride;j++)target[w++]=input[j];
    }
    out.updateRange.offset=0;out.updateRange.count=n*stride;out.needsUpdate=true;
    visibility.bytes+=n*stride*target.BYTES_PER_ELEMENT;visibility.uploads++;
  }
  function compact(){
    const planes=frustum.planes;
    for(const item of groups){
      const {o,n,g,source,color,limits,indices}=item;
      // 课桌离开原来的高精度层、外部修改矩阵或几何、材质改为透明时沿用常规路径。
      if(!o.visible||o.layers.mask!==1||o.count!==n||o.geometry!==g||o.material!==item.m||o.material.transparent||o.material.opacity<1||o.material.displacementMap||
         source!==o.instanceMatrix||item.v!==source.version||color!==o.instanceColor||
         item.position!==g.attributes.position||item.gv!==item.position.version||!item.transform.equals(o.matrixWorld))continue;
      let count=0,changed=false;
      visibility.tested+=n;
      instance:for(let i=0,j=0;i<n;i++,j+=6){
        for(let k=0;k<6;k++){
          const p=planes[k],a=p.normal;
          if(a.x*limits[j+(a.x<0?0:3)]+a.y*limits[j+(a.y<0?1:4)]+a.z*limits[j+(a.z<0?2:5)]+p.constant<0)continue instance;
        }
        if(indices[count]!==i)changed=true;
        indices[count++]=i;
      }
      if(count===n||!count){
        // 索引可能已变，即使下次可见数相同也要重传。
        if(changed)item.count=-1;
        if(count===n)continue;
        skipped.push(o);o.layers.disable(0);
      }else{
        if(!item.matrices){
          item.matrices=compactAttribute(source,n);
          if(color)item.colors=compactAttribute(color,n);
        }
        const refresh=changed||item.count!==count;
        if(refresh)gather(source,item.matrices,indices,count);
        if(color&&(refresh||item.cv!==color.version)){
          gather(color,item.colors,indices,count);item.cv=color.version;
        }
        item.count=count;
        active.push(item);o.count=count;o.instanceMatrix=item.matrices;
        if(color)o.instanceColor=item.colors;
      }
      visibility.removed+=n-count;visibility.triangles+=(n-count)*item.triangles;
    }
  }
  scene.traverse(o=>{
    if(!o.isMesh)return;
    for(const geo of [o.geometry,...(o.userData.deskDetail||[])]){
      if(!geo||seen.has(geo))continue;
      seen.add(geo);
      // 挤出楼板和重复扶手的轮廓不同，法线、索引、纹理坐标仍可能逐位相同。
      // 仅在建模结束后处理不可变顶点，排除形变、骨骼、实例属性和动态缓冲。
      if(!geo.isBufferGeometry||o.isSkinnedMesh||geo.isInstancedBufferGeometry||
         Object.keys(geo.morphAttributes).length||geo.userData.dynamic)continue;
      share(geo,'index',geo.index);
      for(const key of ['position','color','normal','uv'])share(geo,key,geo.attributes[key]);
    }
    if(!o.isInstancedMesh||o.count<1||o.userData.renderBatch||o.userData.batchedSource||
       o.layers.mask!==1||o.children.length)return;
    const group=recordInstances(o);
    if(o.userData.classroomBounds&&!group)return;
    const g=o.geometry,bounds=new THREE.Box3();
    if(!g.boundingBox)g.computeBoundingBox();
    if(g.boundingBox.isEmpty())return;
    for(let k=0;k<o.count;k++){
      o.getMatrixAt(k,matrix);matrix.premultiply(o.matrixWorld);
      temp.copy(g.boundingBox).applyMatrix4(matrix);
      bounds.union(temp);
      if(group){
        // 预留八厘米覆盖浮点变换及裁剪边缘。六个分量的单位都是米。
        temp.expandByScalar(.08);
        temp.min.toArray(group.limits,k*6);temp.max.toArray(group.limits,k*6+3);
      }
    }
    if(o.userData.classroomBounds)return;
    bounds.expandByScalar(.06);
    batch.push({mesh:o,bounds,transform:o.matrixWorld.clone(),geometry:g,version:o.instanceMatrix.version,size:o.count});
  });
  buffers.clear();seen.clear();stats.instanceGroups=batch.length;
  const skipped=[],pv=new THREE.Matrix4(),frustum=new THREE.Frustum();
  function draw(){
    stats.mainFrames++;
    visibility.tested=visibility.removed=visibility.triangles=visibility.uploads=visibility.bytes=0;
    try{
      if(!renderer.shadowMap.needsUpdate&&!renderer.shadowMap.autoUpdate){
        pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
        frustum.setFromProjectionMatrix(pv);
        for(const item of batch){
          const b=item.mesh;
          if(b.layers.mask!==1||!b.visible||item.version!==b.instanceMatrix.version||item.size!==b.count||
             item.geometry!==b.geometry||!item.transform.equals(b.matrixWorld))continue;
          if(!frustum.intersectsBox(item.bounds)){skipped.push(b);b.layers.disable(0);}
        }
        compact();
      }
      stats.outside=skipped.length;
      renderer.render(scene,camera);
    }finally{
      for(const {o,n,source,color}of active){
        o.count=n;o.instanceMatrix=source;o.instanceColor=color;
      }
      for(const b of skipped)b.layers.enable(0);
      active.length=skipped.length=0;
    }
  }
  return {draw,stats};
}

// WebGL 1 的非二次幂纹理不能使用 mipmap 和硬件重复。r147 会在上传前向下缩图。
// 在第一次渲染前选择合法的原尺寸采样，WebGL 2 沿用原有过滤与平铺。
function prepareWebGL1Maps(root){
  const seen=new Set(),tiles=new Map(),pending=new Set(campusFilmTextures);
  const stats={linear:0,tiled:0,materials:0};
  function prepare(map){
    if(seen.has(map))return;
    seen.add(map);
    const size=legacyMapSizes.get(map.source)||map.image;
    if(!size)return;
    const {width:w,height:h}=size;
    // 本地裁片可能要在首帧后才解码，不能仅根据临时底图的宽高判断。
    if(!(w&(w-1))&&!(h&(h-1))&&!(pending.has(map)&&!map.userData.decoded))return;
    if(map.wrapS===THREE.RepeatWrapping&&map.wrapT===THREE.RepeatWrapping){
      tiles.set(map,new THREE.Vector2(w,h));
      map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;
      stats.tiled++;
    }
    map.generateMipmaps=false;
    map.minFilter=THREE.LinearFilter;
    stats.linear++;
  }
  // 保留原先的 UV 矩阵与材质着色。越过边界的半个纹素按原权重取相邻一份的颜色与透明度。
  const sample=[
    'uniform vec2 campusTileSize;',
    'vec4 campusTile(sampler2D imageMap, vec2 uv){',
    ' vec2 f=fract(uv);',
    ' vec2 edge=max(vec2(0.5)-min(f,1.0-f)*campusTileSize,vec2(0.0));',
    ' vec4 color=texture2D(imageMap,f);',
    ' if(edge.x>0.0) color=mix(color,texture2D(imageMap,vec2(1.0-f.x,f.y)),edge.x);',
    ' if(edge.y>0.0){',
    '  vec4 other=texture2D(imageMap,vec2(f.x,1.0-f.y));',
    '  if(edge.x>0.0) other=mix(other,texture2D(imageMap,1.0-f),edge.x);',
    '  color=mix(color,other,edge.y);',
    ' }',
    ' return color;',
    '}'
  ].join('\n');
  const chunk=THREE.ShaderChunk.map_fragment.replace('texture2D( map, vUv )','campusTile( map, vUv )');
  const materials=new Set();
  function apply(m){
    if(!m?.map||materials.has(m))return;
    materials.add(m);
    prepare(m.map);
    const size=tiles.get(m.map);
    if(!size)return;
    const compile=m.onBeforeCompile,cacheKey=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>cacheKey+'|campusTile';
    m.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.uniforms.campusTileSize={value:size};
      shader.fragmentShader=sample+'\n'+shader.fragmentShader.replace('#include <map_fragment>',chunk);
    };
    stats.materials++;
  }
  root.traverse(o=>{
    if(Array.isArray(o.material))o.material.forEach(apply);
    else apply(o.material);
  });
  return stats;
}
