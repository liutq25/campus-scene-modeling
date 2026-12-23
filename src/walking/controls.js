/* ---------- 第一人称输入与视角生命周期 ---------- */
function createFirstPersonController() {
  const button=document.getElementById('walkButton'),status=document.getElementById('walkStatus');
  const keys=new Set();let world=null,body=null,active=false,locked=false,saved=null,yaw=Math.PI,pitch=0,lastTime=null;
  const instruction='WASD 行走 · 按住 Shift 加速 · 鼠标转向 · 沿台阶按 W 上下楼 · Esc 退出';
  function syncCamera(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);camera.position.copy(body.position);camera.position.y+=1.62;dirty=true;}
  function clearKeys(){keys.clear();lastTime=null;}
  function leave(restore=true) {
    if(!active)return;active=false;locked=false;clearKeys();dragMode=0;
    document.body.classList.remove('walking');button.textContent='进入第一人称';status.textContent='';
    if(document.pointerLockElement===el)document.exitPointerLock();
    camera.near=0.5;camera.fov=54;camera.updateProjectionMatrix();
    if(restore&&saved){view.target.copy(saved.target);view.radius=saved.radius;view.theta=saved.theta;view.phi=saved.phi;applyCamera();camera.position.copy(saved.position);camera.quaternion.copy(saved.quaternion);}
    dirty=true;
  }
  function lockMouse() {
    if(!active)return;
    try {const result=el.requestPointerLock();if(result&&result.catch)result.catch(()=>{if(active)status.textContent='鼠标锁定未成功，请点击场景重试；Esc 退出';});}
    catch(error){status.textContent='浏览器未锁定鼠标，请点击场景重试；Esc 退出';}
  }
  // 门厅中轴和主梯入口。其余位置仍可从上次退出处继续。
  const walkStart=document.getElementById('walkStart');
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const entryAt=id=>eastMarked.wells[id].paths[0].slice(0,2).map(a=>V(...a));
  const starts={
    'stair-g2n':entryAt('east-north'),
    'stair-g2s':entryAt('east-south'),
    'stair-g2w':entryAt('east-west'),
    'stair-vent':[V(70.645,3.64,43.73),V(70.994,5.44,37.43)],
    gate:[V(-62,-5.275,105),V(-49,-3.72,105)],
    road:[V(-82,-5.4,67),V(-82,-5.4,-20)],
    'stair-g3w':[seniorWorldPoint(-50.75,5.05,6.04),seniorWorldPoint(-50.75,5.05,18.11)],
    'stair-g3e':[seniorWorldPoint(42.15,5.05,12.57),seniorWorldPoint(36.02,5.05,12.57)],
    'stair-side':[seniorWorldPoint(42.15,2.035,12.57),seniorWorldPoint(36.06,2.035,12.57)],
    senior:[seniorWorldPoint(-18,.078,-29),seniorWorldPoint(-18,2.035,-14)],
    ...windSchoolWalk.starts,...eastDining.starts,
    ...primaryWalk.starts,...primaryLinks.starts,...primaryApproach.starts,
    'stair-center':[seniorWorldPoint(-17.15,SENIOR_ENTRY.landingY,11.53),seniorWorldPoint(-24.69,SENIOR_ENTRY.landingY,11.53)]
  };
  const levels=document.createElement('optgroup');levels.label='高三临街天台';
  for(const f of [3,4,5]){
    const y=5.05+(f-2)*SENIOR_COURTYARD.floorH;
    starts['stair-deck'+f]=[seniorWorldPoint(-37.98,y,.34),seniorWorldPoint(-47.62,y,1.21)];
    starts['stair-back'+f]=[seniorWorldPoint(-38.42,y,21.24),seniorWorldPoint(-48.33,y,20.59)];
    if(walkStart?.options){
      const label=f+'楼 · '+(f===5?'连通天台':'分侧挑台');
      levels.appendChild(new Option(label+'前排','stair-deck'+f));
      levels.appendChild(new Option(label+'后排','stair-back'+f));
    }
  }
  if(walkStart?.options){
    walkStart.appendChild(levels);
    const block=document.createElement('optgroup');block.label='小学部场边与夹层 · 尺寸推估';
    for(const [id,[label]]of Object.entries(primaryWalk.labels))block.appendChild(new Option(label,id));
    walkStart.appendChild(block);
  }
  if(walkStart?.options&&starts[location.hash.slice(1)])walkStart.value=location.hash.slice(1);
  function enter() {
    if(active){leave();return;}
    if(!world)world=createWalkingWorld();
    const route=starts[walkStart?.value];
    if(route){
      const [origin,look]=route;
      body=world.createBody(origin);
      const level=world.support(origin.x,origin.z,origin.y+.23,origin.y-.32);
      if(Number.isFinite(level))body.position.y=level;
      yaw=Math.atan2(origin.x-look.x,origin.z-look.z);
      pitch=({'wind-route':-.185,'wind-finish':-.067,'wind-lanes':-.01,'wind-court':.017,
        'primary-north':-.31,'primary-south':-.31,'primary-gate':-.41,'primary-ramp':-.10,'gym-gate':.032,'gym-steps':-.057,'stair-g2n':.117,'stair-g2w':.083,'stair-g2s':.082,'stair-vent':.12,'stair-side':.065,'stair-g3e':.065,'stair-center':.037})[walkStart.value]??primaryWalk.labels[walkStart.value]?.[1]??0;
      walkStart.value='resume';
      walkStart.options[0].textContent='继续上次位置';
    }else if(!body){body=world.createBody(new THREE.Vector3(16,0.14,20));body.position.y=world.support(16,20,1);}
    saved={target:view.target.clone(),radius:view.radius,theta:view.theta,phi:view.phi,position:camera.position.clone(),quaternion:camera.quaternion.clone()};
    active=true;locked=false;clearKeys();endDrag();document.body.classList.add('walking');
    button.textContent='退出第一人称（Esc）';status.textContent=instruction;
    camera.near=0.06;camera.fov=70;camera.updateProjectionMatrix();syncCamera();lockMouse();
  }
  button.addEventListener('click',enter);
  el.addEventListener('click',()=>{if(active&&!locked)lockMouse();});
  document.addEventListener('pointerlockchange',()=>{
    locked=document.pointerLockElement===el;clearKeys();
    if(active&&!locked)leave();else if(active)status.textContent=instruction;
  });
  document.addEventListener('pointerlockerror',()=>{if(active)status.textContent='请点击场景以启用鼠标转向；Esc 退出';});
  document.addEventListener('mousemove',e=>{if(!active||!locked)return;yaw-=e.movementX*0.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*0.0022,-1.48,1.48);syncCamera();});
  document.addEventListener('keydown',e=>{
    if(!active)return;if(e.code==='Escape'){e.preventDefault();leave();return;}
    if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();if(locked)keys.add(e.code);}
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',clearKeys);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys();});
  function tick(time) {
    if(!active||!locked){lastTime=null;return;}
    const dt=lastTime===null?0:Math.min(0.05,Math.max(0,(time-lastTime)/1000));lastTime=time;if(!dt)return;
    let forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),right=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    const magnitude=Math.hypot(forward,right);if(magnitude){forward/=magnitude;right/=magnitude;}
    const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?7.0:4.0;
    world.move(body,(-Math.sin(yaw)*forward+Math.cos(yaw)*right)*speed*dt,(-Math.cos(yaw)*forward-Math.sin(yaw)*right)*speed*dt,dt);syncCamera();
  }
  return {enter,leave,tick,starts,get active(){return active;},getWorld(){if(!world)world=createWalkingWorld();return world;},getBody(){return body;}};
}
firstPerson=createFirstPersonController();
