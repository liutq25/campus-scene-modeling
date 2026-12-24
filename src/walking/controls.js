/* ---------- 第一人称输入与视角生命周期 ---------- */
const campusUpdateStops={
  ...primaryWalk.labels,
  'junior-upper':['高一 · 二楼到圆形平台',-.43],
  'junior-return':['高一 · 平台回二楼',.10],
  'junior-lower':['高一 · 后沿六阶',-.18],
  'wind-route':['风雨操场 · 入小学部小路',-.185],
  'wind-finish':['小学部 · 二楼接廊回望',-.067],
  'wind-lanes':['风雨操场 · 西直道',-.01],
  'wind-court':['风雨操场 · 篮架下',.017],
  'primary-north':['小学部 · 北梯屋面入口',-.307],
  'primary-south':['风雨操场 · 南梯至室内直道',-.307],
  'primary-gate':['校门侧 · 外梯与夹层',-.405],
  'primary-ramp':['体育馆右侧 · 下行小坡',-.10],
  'gym-gate':['小学部 · 校门正对体育馆',.032],
  'gym-steps':['体育馆 · 宽阶看环池',-.057],
  'dining-north':['高二 · 北翼食堂',-.128],
  'dining-south':['高二 · 南翼食堂',-.128],
  'dining-round':['高二 · 弧形东厅',-.118],
  'dining-wash':['高二 · 高三侧湖岸洗碗池',-.328]
};
function createFirstPersonController() {
  const button=document.getElementById('walkButton'),status=document.getElementById('walkStatus');
  const keys=new Set();let world=null,body=null,active=false,locked=false,saved=null,yaw=Math.PI,pitch=0,lastTime=null;
  const pad=document.getElementById('walkPad');
  let padId=null,look=null,touchWalking=false,axisX=0,axisY=0;
  let touchButton=false,fast=false,helpTimer=0;
  const fastButton=document.getElementById('walkFast');
  const idleLabel=campusTouchDevice?'开始漫游':'进入第一人称';
  if(campusTouchDevice)button.textContent=idleLabel;
  function speedMode(value){
    fast=value;
    if(fastButton?.setAttribute){
      fastButton.setAttribute('aria-pressed',String(fast));
      fastButton.textContent=fast?'慢走':'快走';
      fastButton.setAttribute('aria-label',fast?'恢复步行':'切换为快走');
    }
  }
  fastButton?.addEventListener('click',()=>{if(touchWalking)speedMode(!fast);});
  document.getElementById('levelLook')?.addEventListener('click',()=>{
    if(active&&touchWalking){pitch=0;syncCamera();}
  });
  function neutralPad(){
    axisX=axisY=0;padId=null;look=null;
    if(pad.firstElementChild)pad.firstElementChild.style.transform='translate(0,0)';
  }
  const instruction='WASD 行走 · 按住 Shift 加速 · 鼠标转向 · 沿台阶按 W 上下楼 · Esc 退出';
  function syncCamera(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);camera.position.copy(body.position);camera.position.y+=1.62;dirty=true;}
  function clearKeys(){keys.clear();lastTime=null;neutralPad();}
  function leave(restore=true) {
    if(!active)return;active=false;locked=false;clearKeys();dragMode=0;
    document.body.classList.remove('walking');document.body.classList.remove('touch-walk');touchWalking=false;button.textContent=idleLabel;status.textContent='';
    speedMode(false);status.classList.remove('quiet');if(helpTimer)clearTimeout(helpTimer);
    if(document.pointerLockElement===el)document.exitPointerLock();
    camera.near=restore&&saved?saved.near:.16;camera.fov=restore&&saved?saved.fov:54;camera.updateProjectionMatrix();
    if(restore&&saved){view.target.copy(saved.target);view.radius=saved.radius;view.theta=saved.theta;view.phi=saved.phi;applyCamera();camera.position.copy(saved.position);camera.quaternion.copy(saved.quaternion);}
    if(restore&&saved?.home&&campusTouchDevice&&Math.abs(camera.aspect-saved.aspect)>.001)campusHome();
    dirty=true;
  }
  function lockMouse() {
    if(!active||touchWalking||campusTouchDevice)return;
    try {const result=el.requestPointerLock();if(result&&result.catch)result.catch(()=>{if(active)status.textContent='鼠标锁定未成功，请点击场景重试；Esc 退出';});}
    catch(error){status.textContent='浏览器未锁定鼠标，请点击场景重试；Esc 退出';}
  }
  const walkStart=document.getElementById('walkStart');
  // 出发点以脚下地面标高描述，楼群中的机位和建筑使用同一个坐标变换。
  const V=(...a)=>new THREE.Vector3(...a);
  const lake=(x,z)=>{const p=eastCourtPlanPoint(x,z);return V(p[0],3.62,p[1]);};
  const starts={
    field:[V(-20,.10,1),V(33,.1,1)],
    gate:[V(-62,-5.275,105),V(-49,-3.72,105)],
    'junior-upper':[juniorWorldPoint(JUNIOR_PLATFORM.link.x,JUNIOR_SCHOOL.base+JUNIOR_SCHOOL.floorH,-119.55),juniorWorldPoint(JUNIOR_PLATFORM.link.x,JUNIOR_PLATFORM.roofY,-106)],
    'junior-return':[juniorWorldPoint(JUNIOR_PLATFORM.link.x,JUNIOR_PLATFORM.roofY,-105.4),juniorWorldPoint(JUNIOR_PLATFORM.link.x,JUNIOR_SCHOOL.base+JUNIOR_SCHOOL.floorH,-119.55)],
    'junior-lower':[juniorWorldPoint(JUNIOR_PLATFORM.rearStair.x,JUNIOR_SCHOOL.base,-119.55),juniorWorldPoint(JUNIOR_PLATFORM.rearStair.x,JUNIOR_PLATFORM.roofY,-106)],
    junior:[juniorWorldPoint(-36.1,.14,-110),juniorWorldPoint(-22,2.60,-110)],
    lake:[lake(80,72.7),lake(100,72.7)],
    senior:[seniorWorldPoint(-18,.078,-29),seniorWorldPoint(-18,2.035,-14)],
    gallery:[seniorWorldPoint(6.25,5.05,0),seniorWorldPoint(32,5.05,0)],
    roof:[V(-72,9.02,9),V(-72,9.02,-24)],
    road:[V(-82,-5.4,67),V(-82,-5.4,-20)],
    ...classroomLayout.starts,...stairViews.starts,...rearTowers.starts,...standAccess.starts,
    ...primaryWalk.starts,...primaryLinks.starts,...primaryApproach.starts,...diningHall.starts,...windSchoolWalk.starts
  };
  if(walkStart?.options){
    const group=document.createElement('optgroup');group.label='楼梯与天桥';
    for(const key of Object.keys(stairViews.starts))group.appendChild(new Option(stairViews.views[key].label,key));
    walkStart.appendChild(group);
    const towers=document.createElement('optgroup');towers.label='后综合楼双塔 · 内部推估';
    for(const [key,{label}] of Object.entries(rearTowers.views))towers.appendChild(new Option(label,key));
    walkStart.appendChild(towers);
    const stand=document.createElement('optgroup');stand.label='主席台南侧外梯 · 尺寸推估';
    for(const [key,{label}] of Object.entries(standAccess.views))stand.appendChild(new Option(label,key));
    walkStart.appendChild(stand);
    const campus=document.createElement('optgroup');campus.label='场地衔接与食堂 · 尺寸推估';
    for(const [id,[label]] of Object.entries(campusUpdateStops))campus.appendChild(new Option(label,id));
    walkStart.appendChild(campus);
  }
  function enter(e) {
    if(active){leave();return;}
    if(!world)world=createWalkingWorld();
    const route=starts[walkStart?.value];
    if(route){
      const [origin,look]=route;
      body=world.createBody(origin);
      const y=world.support(origin.x,origin.z,origin.y+.23,origin.y-.32);
      if(Number.isFinite(y))body.position.y=y;
      yaw=Math.atan2(origin.x-look.x,origin.z-look.z);
      const stair=stairViews.views[walkStart.value]||rearTowers.views[walkStart.value]||standAccess.views[walkStart.value];
      pitch=campusUpdateStops[walkStart.value]?.[1]??stair?.pitch??stair?.walkPitch??(walkStart.value.startsWith('class-')?-.103:0);
    }else if(!body){body=world.createBody(V(16,.14,20));body.position.y=world.support(16,20,1);}
    if(walkStart?.options){walkStart.options[0].textContent='继续上次位置';walkStart.value='resume';}
    saved={home:view.home,aspect:camera.aspect,near:camera.near,fov:camera.fov,target:view.target.clone(),radius:view.radius,theta:view.theta,phi:view.phi,position:camera.position.clone(),quaternion:camera.quaternion.clone()};
    active=true;locked=false;clearKeys();endDrag();document.body.classList.add('walking');
    touchWalking=campusTouchDevice||touchButton||e?.pointerType==='touch'||e?.pointerType==='pen';
    if(touchWalking){
      document.body.classList.add('touch-walk');
      helpTimer=setTimeout(()=>status.classList.add('quiet'),4800);
    }
    button.textContent=touchWalking?'退出行走':'退出第一人称（Esc）';
    status.textContent=touchWalking?'左手移动 · 右手滑动转向':instruction;
    camera.near=0.06;camera.fov=70;camera.updateProjectionMatrix();syncCamera();if(!touchWalking)lockMouse();
  }
  button.addEventListener('click',enter);
  // 多点手势结束后，部分手机会省略下一次兼容 click。三个操作按钮都处理有效轻触，
  // 仅对自己的指尖响应。拖出按钮、滚动取消和多指重复开始不会产生点击。
  function walkTap(node){
    if(!node)return;
    let tap=null;
    node.addEventListener('touchstart',e=>{
      if(tap||e.changedTouches.length!==1){tap=null;return;}
      const p=e.changedTouches[0];tap={id:p.identifier,x:p.clientX,y:p.clientY};
    },{passive:true});
    node.addEventListener('touchend',e=>{
      // 滑离按钮会收到不可取消的 touchend，仍须先清理本次触点。
      const saved=tap;tap=null;
      if(!e.cancelable)return;
      e.preventDefault();
      if(!saved||e.changedTouches.length!==1)return;
      const p=e.changedTouches[0],r=node.getBoundingClientRect();
      if(p.identifier!==saved.id||Math.hypot(p.clientX-saved.x,p.clientY-saved.y)>15||
         p.clientX<r.left||p.clientX>r.right||p.clientY<r.top||p.clientY>r.bottom)return;
      touchButton=true;
      try{node.click();}finally{touchButton=false;}
    },{passive:false});
    for(const event of ['touchcancel','pointercancel'])node.addEventListener(event,()=>{tap=null;},{passive:true});
    window.addEventListener('blur',()=>{tap=null;});
    window.addEventListener('resize',()=>{tap=null;});
  }
  for(const node of [button,fastButton,document.getElementById('levelLook')])walkTap(node);
  el.addEventListener('click',()=>{if(active&&!locked&&!touchWalking)lockMouse();});
  function movePad(e){
    if(e.pointerId!==padId)return;
    const b=pad.getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height/2;
    const r=b.width*.32,d=Math.hypot(dx,dy);
    axisX=d<4?0:dx/Math.max(d,r);axisY=d<4?0:dy/Math.max(d,r);
    pad.firstElementChild.style.transform='translate('+(axisX*r)+'px,'+(axisY*r)+'px)';
  }
  pad.onpointerdown=e=>{
    if(!active||!touchWalking||padId!==null)return;
    padId=e.pointerId;
    try{pad.setPointerCapture(padId);}catch{neutralPad();return;}
    movePad(e);
  };
  pad.onpointermove=movePad;
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId!==padId)return;
    padId=null;axisX=axisY=0;pad.firstElementChild.style.transform='translate(0,0)';
  };
  el.addEventListener('pointerdown',e=>{
    if(!active||!touchWalking||look)return;
    try{el.setPointerCapture(e.pointerId);}catch{return;}
    look={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  el.addEventListener('pointermove',e=>{
    if(!active||!look||look.id!==e.pointerId)return;
    yaw-=(e.clientX-look.x)*.0058;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-look.y)*.0058,-1.48,1.48);
    look.x=e.clientX;look.y=e.clientY;syncCamera();
  });
  const finishLook=e=>{if(e.pointerId===look?.id)look=null;};
  for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,finishLook);
  document.addEventListener('pointerlockchange',()=>{
    locked=document.pointerLockElement===el;clearKeys();
    if(active&&!touchWalking){if(!locked)leave();else status.textContent=instruction;}
  });
  document.addEventListener('pointerlockerror',()=>{if(active&&!touchWalking)status.textContent='请点击场景以启用鼠标转向；Esc 退出';});
  document.addEventListener('mousemove',e=>{if(!active||!locked)return;yaw-=e.movementX*0.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*0.0022,-1.48,1.48);syncCamera();});
  document.addEventListener('keydown',e=>{
    if(!active)return;if(e.code==='Escape'){e.preventDefault();leave();return;}
    if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();if(locked||touchWalking)keys.add(e.code);}
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',clearKeys);
  window.addEventListener('pagehide',clearKeys);
  function resetTouch(){if(touchWalking)clearKeys();}
  window.addEventListener('resize',resetTouch);
  window.addEventListener('orientationchange',resetTouch);
  // 系统手势和切后台均可能中断两个触点中的一个。
  window.addEventListener('touchcancel',resetTouch,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys();});
  function tick(time) {
    if(!active||(!locked&&!touchWalking)){lastTime=null;return;}
    const dt=lastTime===null?0:Math.min(0.05,Math.max(0,(time-lastTime)/1000));lastTime=time;if(!dt)return;
    let forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),right=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    if(touchWalking){right+=axisX;forward-=axisY;}
    const magnitude=Math.hypot(forward,right);if(magnitude>1){forward/=magnitude;right/=magnitude;}
    if(!forward&&!right&&body.grounded)return;
    const speed=(touchWalking&&fast)||keys.has('ShiftLeft')||keys.has('ShiftRight')?7.0:4.0;
    world.move(body,(-Math.sin(yaw)*forward+Math.cos(yaw)*right)*speed*dt,(-Math.cos(yaw)*forward-Math.sin(yaw)*right)*speed*dt,dt);syncCamera();
  }
  return {enter,leave,tick,starts,get active(){return active;},getWorld(){if(!world)world=createWalkingWorld();return world;},getBody(){return body;}};
}
firstPerson=createFirstPersonController();
