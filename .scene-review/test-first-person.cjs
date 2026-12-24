const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {ctx,THREE,sandbox,elements,events}=require('./inspect-scene.cjs');
const get=code=>vm.runInContext(code,ctx);
const controller=get('firstPerson');
const buildStart=Date.now(),world=controller.getWorld();
console.log('COLLISION',JSON.stringify({...world.stats,buildMs:Date.now()-buildStart}));
const senior=(x,y,z)=>get(`seniorWorldPoint(${x},${y},${z})`);
const junior=get('juniorWorldPoint'),stand=get('standWorldPoint'),WF=get('WF');
const results=[];
function record(name,fn){try{const detail=fn();results.push({name,pass:true,detail});console.log('PASS',name,JSON.stringify(detail));}catch(error){results.push({name,pass:false,error:error.message});console.log('FAIL',name,error.message);}}
function bodyAt(p,maxY=p.y+0.7){const b=world.createBody(p);const y=world.support(p.x,p.z,maxY,p.y-0.6);if(Number.isFinite(y))b.position.y=y;return b;}
function walkTo(body,target,maxDistance=0.048){
  const start=body.position.clone(),n=Math.ceil(Math.hypot(target.x-start.x,target.z-start.z)/maxDistance);
  let highest=body.position.y;const samples=[];
  for(let i=0;i<n+40;i++){const d=target.clone().sub(body.position);d.y=0;const l=d.length();if(l<.015)break;d.multiplyScalar(Math.min(maxDistance,l)/l);world.move(body,d.x,d.z,.012);highest=Math.max(highest,body.position.y);if(i%50===0)samples.push(body.position.toArray());}
  const remaining=Math.hypot(body.position.x-target.x,body.position.z-target.z);
  return {remaining,highest,end:body.position.toArray(),samples};
}
record('11级弧形台阶接入门厅并平齐通往银杏内院与二排走廊',()=>{
  const b=bodyAt(senior(-18,0.2,-29)),landing=walkTo(b,senior(-18,0,-17));
  assert(landing.remaining<.15,JSON.stringify(landing));assert(Math.abs(b.position.y-2.035)<.04,JSON.stringify(landing));
  const corridor=walkTo(b,senior(-18,0,2.0));assert(corridor.remaining<.18,JSON.stringify(corridor));
  assert(Math.abs(b.position.y-2.035)<.05,JSON.stringify(corridor));
  const east=walkTo(b,senior(46.8,0,2.0));assert(east.remaining<.20,JSON.stringify(east));
  const northSouth=walkTo(b,senior(46.8,0,26.3));assert(northSouth.remaining<.20,JSON.stringify(northSouth));
  const secondRow=walkTo(b,senior(-18,0,26.3));assert(secondRow.remaining<.20,JSON.stringify(secondRow));
  assert(Math.abs(b.position.y-2.035)<.05,JSON.stringify(secondRow));return {landing,corridor,secondRow};
});
record('高一平台东侧、后沿及原带棚楼梯可连续上下',()=>{
  const routes=[];
  for(const r of [{x:74.3,z0:-53,z1:-76,base:.14},{x:16,z0:-119.55,z1:-108.5,base:2.6}]){
    const b=bodyAt(junior(r.x,r.base,r.z0));const up=walkTo(b,junior(r.x,0,r.z1));
    assert(up.remaining<.2,JSON.stringify(up));assert(Math.abs(b.position.y-3.4)<.06,JSON.stringify(up));
    const down=walkTo(b,junior(r.x,0,r.z0));assert(down.remaining<.2,JSON.stringify(down));
    assert(r.base<1?b.position.y<.20:Math.abs(b.position.y-r.base)<.06,JSON.stringify(down));routes.push({x:r.x,up:up.end,down:down.end});
  }
  const flight=get('JUNIOR_SCHOOL.stair'),foot=junior(flight.x0-.6,.14,flight.z);
  const b=bodyAt(foot);const up=walkTo(b,junior(flight.x1+.72,0,flight.z));
  assert(up.remaining<.2,JSON.stringify(up));assert(Math.abs(b.position.y-2.605)<.05);const down=walkTo(b,foot);
  assert(down.remaining<.2,JSON.stringify(down));routes.push({covered:true,up:up.end,down:down.end});return routes;
});
record('高三首层柱廊与银杏内院全程平齐敞开联通',()=>{
  const b=bodyAt(senior(-27,2.035,-1.0),2.15);
  const cross=walkTo(b,senior(-27,0,2.0));
  assert(cross.remaining<.15,JSON.stringify(cross));
  assert(Math.abs(b.position.y-2.035)<.05,'穿过内院连接区时跌落楼层');
  return {cross};
});
record('风雨操场敞开侧可进入、实体墙不可穿过',()=>{
  const b=bodyAt(new THREE.Vector3(WF.x1+2,.14,0)),entry=walkTo(b,new THREE.Vector3(-70,0,0));assert(entry.remaining<.2,JSON.stringify(entry));
  const wall=walkTo(b,new THREE.Vector3(WF.x0-6,0,0));assert(b.position.x>WF.x0-.1,JSON.stringify(wall));return {entry,wall};
});
record('风雨操场校门侧分段外梯经中平台到屋顶',()=>{
  const b=bodyAt(get('primaryLinks.routes.gate[2]')),route=walkTo(b,new THREE.Vector3(WF.roofStairX,0,WF.z1-1));
  assert(route.remaining<.2,JSON.stringify(route));assert(Math.abs(b.position.y-9.02)<.12,JSON.stringify(route));return route;
});
record('高一白楼院坪折返梯上网球场并按原路下行',()=>{
  const {upperX,lowerX,midZ,topY,landingY}=get("scene.getObjectByName('网球场北端白楼折返梯').userData.stair");
  const b=bodyAt(new THREE.Vector3(lowerX,.14,-112.3)),list=[];
  const visit=(x,y,z)=>{
    const route=walkTo(b,new THREE.Vector3(x,y,z),.031);
    assert(route.remaining<.08&&Math.abs(b.position.y-y)<.10,JSON.stringify({x,y,z,route}));
    list.push(route.end);
  };
  visit(lowerX,landingY,midZ);visit(upperX,landingY,midZ);visit(upperX,topY,-110);
  visit(upperX,landingY,midZ);visit(lowerX,landingY,midZ);visit(lowerX,.14,-112.3);return list;
});
record('绿带平通、上层经校门梯平台接高三入口廊道',()=>{
  const r=get('primaryLinks.routes'),floor=bodyAt(r.apron[0]);
  for(const x of [...r.apron.slice(1),...r.apron.slice(0,-1).reverse()]){
    const q=walkTo(floor,x);assert(q.remaining<.04&&Math.abs(floor.position.y-.091)<.014,JSON.stringify(q));
  }
  const b=bodyAt(r.gate[2]),steps=walkTo(b,r.gate[1]);
  assert(steps.remaining<.04&&Math.abs(b.position.y-4.325)<.05,JSON.stringify(steps));
  for(const x of r.hall.slice(1)){
    const q=walkTo(b,x);assert(q.remaining<.04&&Math.abs(b.position.y-4.325)<.05,JSON.stringify(q));
  }
  const bridge=[];
  for(const x of r.hall.slice(0,-1).reverse()){
    const q=walkTo(b,x);assert(q.remaining<.04&&Math.abs(b.position.y-4.325)<.05,JSON.stringify(q));
    bridge.push(q.end);
  }
  for(const x of r.lobby.slice(2,-1)){
    const q=walkTo(b,x);assert(q.remaining<.04&&Math.abs(b.position.y-x.y)<.05,JSON.stringify(q));
  }
  const exit=b.position.toArray(),plaza=walkTo(b,r.lobby.at(-1));
  assert(plaza.remaining<.04&&Math.abs(b.position.y-.012)<.025,JSON.stringify(plaza));
  return {steps,bridge,exit,plaza};
});
for(const z of [95.54,114.46])record('高中部入口从下穿路到广场再返回 '+z,()=>{
  const start=new THREE.Vector3(-62,-5.275,105),b=bodyAt(start);
  const visit=(x,z,y)=>{
    const part=walkTo(b,new THREE.Vector3(x,y,z),.033);
    assert(part.remaining<.08 && Math.abs(b.position.y-y)<.06,JSON.stringify({x,z,y,...part}));
    return b.position.toArray();
  };
  const outer=visit(-51,105,-3.72);
  visit(-51,z,-3.72);
  const upper=visit(-33,z,.083);
  visit(-32.65,z,.078);visit(-32.65,101,.078);
  const entry=senior(-18,0,-29);
  visit(entry.x,entry.z,.078);
  const landing=senior(-18,0,-14);
  const lobby=visit(landing.x,landing.z,2.035);
  visit(entry.x,entry.z,.078);visit(-32.65,101,.078);visit(-32.65,z,.078);
  visit(-33,z,.083);visit(-51,z,-3.72);visit(-51,105,-3.72);visit(-62,105,-5.275);
  return {outer,upper,lobby,return:b.position.toArray()};
});
record('天井上层折角平台在假山池边止步',()=>{
  const ends=[];
  for(const z of [99,105,111]){
    const b=bodyAt(new THREE.Vector3(-33.55,.08,z));
    for(let i=0;i<128;i++)world.move(b,-.042,0,.012);
    assert(b.position.x> -39.7&&b.position.x< -35.2&&b.position.y>-.02,JSON.stringify(b.position.toArray()));
    ends.push(b.position.toArray());
  }
  return {ends};
});
record('下穿路通行、上下层分离和圆天井实体开孔',()=>{
  const b=bodyAt(new THREE.Vector3(-82,-5.4,67));
  const r=walkTo(b,new THREE.Vector3(-82,-5.4,-129));
  assert(r.remaining<.1&&r.highest< -5.10,JSON.stringify(r.end));
  assert(Math.abs(world.support(-82,0,.15)-.06)<.04);
  assert(world.support(-41.2,105,12)<.5,'天井上方没有真正开口');
  assert(world.support(-41.2,97,12)>5.15,'圆孔周围的屋面缺失');
  return {through:r.end};
});
record('礼台两侧细台阶可通行、看台高台阶不可直接攀爬',()=>{
  const flights=[];
  // 蓝看台间的下段由台口向外伸出，按这一处实际的入口中心测试。
  const access=get('standAccess'),center=access.centerZ;
  assert(Math.abs(center-26.78)<.001);
  for(const z of [-19.6,19.6,center,54.8]){
    const b=bodyAt(stand(z===center?49.28:52.8,.14,z));const route=walkTo(b,stand(65.8,0,z));
    assert(route.remaining<.2,JSON.stringify({z,route}));assert(Math.abs(b.position.y-3.62)<.05,JSON.stringify({z,route}));flights.push({z,y:b.position.y});
  }
  // 原先瞄准 Z=28 会抵达座阶，如今由前坪转到外梯，再走到原后平台。
  const via=bodyAt(stand(50,.14,28));
  for(const pt of [[50,.14,center],[access.centerX,3.62,center],[access.centerX,8.14,16.98],
    [access.centerX,3.62,center],[65.80,3.62,28],[65.80,3.62,19.60]]){
    const result=walkTo(via,stand(...pt));
    assert(result.remaining<.04&&Math.abs(via.position.y-pt[1])<.02,JSON.stringify({pt,result}));
  }
  const b=bodyAt(stand(53,.14,40)),blocked=walkTo(b,stand(59,0,40));
  assert(b.position.x<stand(53.7,0,40).x,JSON.stringify(blocked));return flights;
});
record('高三楼东端双跑楼梯连续到屋顶平台',()=>{
  const b=bodyAt(senior(42.15,2.035,12.57),2.2);const floors=[];
  const targets=[5.05,8.41,11.77,15.13,18.49,21.85];
  for(let f=0;f<6;f++){
    for(const [x,z] of [[40.35,12.57],[36.02,12.57],[36.02,10.3],[40.35,10.3],[42.15,10.3],[42.15,12.57]]){
      const route=walkTo(b,senior(x,0,z));assert(route.remaining<.3,JSON.stringify({f,x,z,route}));
    }
    assert(Math.abs(b.position.y-targets[f])<.08,JSON.stringify({f,y:b.position.y,expected:targets[f]}));floors.push(b.position.y);
  }return floors;
});
record('高二内湖护栏阻挡进入湖水',()=>{
  const lake=get("scene.getObjectByName('高二楼内湖水面')"),config=lake.userData.lake;
  const outline=config.outline;let index=0;for(let i=1;i<outline.length;i++)if(outline[i][0]<outline[index][0])index=i;
  const x=outline[index][0],z=outline[index][1];
  const p=new THREE.Vector3(x-1.5,config.shoreY,z).applyMatrix4(lake.parent.matrixWorld),target=new THREE.Vector3(x+2,config.shoreY,z).applyMatrix4(lake.parent.matrixWorld);
  const b=bodyAt(p,config.shoreY+.2),route=walkTo(b,target);assert(route.remaining>1,'可以走入湖水');return route;
});
record('高三楼内院外廊到东端楼梯无需穿墙',()=>{
  const b=bodyAt(senior(-18,2.035,2.0),2.2);const route=[];
  for(const [x,z] of [[-18,.52],[37.82,.52],[37.82,8.23],[42.15,8.23],[42.15,12.57]]){
    const part=walkTo(b,senior(x,0,z));assert(part.remaining<.25,JSON.stringify({x,z,part}));route.push(part.end);
  }return route;
});
record('高三楼东端楼梯可以下楼',()=>{
  const b=bodyAt(senior(42.15,21.85,10.30),22.0);
  const targets=[18.49,15.13,11.77,8.41,5.05,2.035];
  for(let f=5;f>=0;f--){
    for(const [x,z] of [[40.35,10.3],[36.02,10.3],[36.02,12.57],[40.35,12.57],[42.15,12.57],[42.15,10.3]]){
      const part=walkTo(b,senior(x,0,z));assert(part.remaining<.3,JSON.stringify({f,x,z,part}));
    }assert(Math.abs(b.position.y-targets[5-f])<.1,JSON.stringify({f,y:b.position.y,expected:targets[5-f]}));
  }return b.position.toArray();
});
record('高三楼中轴西侧主梯可逐层通行',()=>{
  const b=bodyAt(senior(-19.75,2.035,11.53),2.2);const floors=[];
  const targets=[5.05,8.41,11.77,15.13,18.49,21.85];
  for(let f=0;f<6;f++){
    for(const [x,z] of [[-20.56,11.53],[-24.78,11.53],[-24.78,9.05],[-20.56,9.05],[-19.75,9.05],[-19.75,11.53]]){
      const route=walkTo(b,senior(x,0,z));assert(route.remaining<.15,JSON.stringify({f,x,z,route}));
    }assert(Math.abs(b.position.y-targets[f])<.08,JSON.stringify({f,y:b.position.y,expected:targets[f]}));floors.push(b.position.y);
  }return floors;
});
record('下穿道路与西侧横路口的坡面双向连续',()=>{
  const r=get('CAMPUS_PLAN.sideRoad'),s=get('CAMPUS_PLAN.street');
  const top=new THREE.Vector3(r.end-2,0,r.center+(r.end-2-s.west)*r.grade);
  const bottom=new THREE.Vector3(s.west+4,s.y,r.center+4*r.grade);
  const b=bodyAt(top),down=walkTo(b,bottom);
  assert(down.remaining<.1&&Math.abs(b.position.y-s.y)<.18,JSON.stringify(down));
  const up=walkTo(b,top);
  assert(up.remaining<.1&&Math.abs(b.position.y)<.12,JSON.stringify(up));
  return {down:down.end,up:up.end};
});
record('外廊阅读区沿课桌和门窗通行',()=>{
  const b=bodyAt(senior(-7,5.05,0),5.18);
  const route=walkTo(b,senior(40,5.05,0));
  assert(route.remaining<.1&&Math.abs(b.position.y-5.05)<.06,JSON.stringify(route));
  return route.end;
});
record('高二内湖经折线连接楼换层至高三内院再原路返回',()=>{
  const map=get('eastCourtPlanPoint'),east=(x,z)=>{const p=map(x,z);return new THREE.Vector3(p[0],3.62,p[1]);};
  const route=get('EAST_SENIOR_LINK.route');
  const path=[east(75.2,61),east(70.5,61),east(70.5,75.7),east(70.5,84.7),...route,senior(51.4,2.035,-6.7),senior(51.4,2.035,4.5),senior(46,2.035,4.5),senior(46,2.035,2.08)];
  const b=bodyAt(path[0],3.78);
  for(const p of [...path.slice(1),...path.slice(0,-1).reverse()]){
    const r=walkTo(b,p,.032);
    assert(r.remaining<.135&&Math.abs(p.y-b.position.y)<.14,JSON.stringify({target:p.toArray(),end:r.end,remain:r.remaining}));
  }
  return {route:route.map(p=>p.toArray()),back:b.position.toArray()};
});
record('高三外廊经过敞开房门，进入两排课桌之间再返回',()=>{
  const b=bodyAt(senior(15.48,5.05,-.05),5.13);
  const there=walkTo(b,senior(15.48,5.05,-6.4),.025);
  assert(there.remaining<.06&&Math.abs(b.position.y-5.05)<.03,JSON.stringify(there));
  const back=walkTo(b,senior(15.48,5.05,-.05),.025);
  assert(back.remaining<.06&&Math.abs(b.position.y-5.05)<.03,JSON.stringify(back));
  const outside=bodyAt(senior(16.90,5.05,-.12));
  const wall=walkTo(outside,senior(16.90,5.05,-3.8));assert(wall.remaining>1.9,'窗与课桌未阻挡');
  return {inside:there.end,back:back.end,blocked:wall.end};
});
record('高速度移动不穿透墙体',()=>{
  const b=bodyAt(new THREE.Vector3(WF.x0+8,.06,0));world.move(b,-30,0,.05);assert(b.position.x>WF.x0-.1,JSON.stringify(b.position.toArray()));return b.position.toArray();
});
record('键鼠控制、对角速度、失焦清键、Esc恢复原视角',()=>{
  function emit(id,type,data={}){for(const fn of events.get(id+':'+type)||[])fn({preventDefault(){},...data});}
  const canvas=elements.get('renderer-canvas');
  canvas.requestPointerLock=()=>{sandbox.document.pointerLockElement=canvas;emit('document','pointerlockchange');};
  sandbox.document.exitPointerLock=()=>{sandbox.document.pointerLockElement=null;emit('document','pointerlockchange');};
  const before=get('camera.position.clone()');controller.enter();assert(controller.active);
  const b=controller.getBody(),start=b.position.clone();
  emit('document','keydown',{code:'KeyW'});emit('document','keydown',{code:'KeyD'});
  for(let i=0;i<=60;i++)controller.tick(i*1000/60);
  const distance=b.position.distanceTo(start);assert(Math.abs(distance-4)<.06,`distance=${distance}`);
  const sprintDistances=[];let clock=2000;
  for(const shift of ['ShiftLeft','ShiftRight']){
    emit('window','blur');b.position.set(-450,-.06,-450);b.velocityY=0;b.grounded=true;
    for(const code of ['KeyW','KeyD',shift])emit('document','keydown',{code});
    const from=b.position.clone();for(let i=0;i<=60;i++)controller.tick(clock+i*1000/60);clock+=1000;
    const fast=b.position.distanceTo(from);assert(Math.abs(fast-7)<.07,JSON.stringify({shift,fast}));
    emit('document','keyup',{code:shift});const release=b.position.clone();for(let i=1;i<=60;i++)controller.tick(clock+i*1000/60);clock+=1000;
    const normal=b.position.distanceTo(release);assert(Math.abs(normal-4)<.07,JSON.stringify({shift,normal}));sprintDistances.push({shift,fast,normal});clock+=1000;
  }
  const yaw0=get('camera.rotation.y');emit('document','mousemove',{movementX:100,movementY:30});assert(Math.abs(get('camera.rotation.y')-yaw0)>.1);
  emit('document','mousemove',{movementX:0,movementY:100000});assert(Math.abs(get('camera.rotation.x'))<=1.481);
  emit('window','blur');const paused=b.position.clone();for(let i=61;i<90;i++)controller.tick(i*1000/60);assert(b.position.distanceTo(paused)<.01);
  emit('document','keydown',{code:'Escape'});assert(!controller.active);assert(get('camera.position.clone()').distanceTo(before)<1e-6);
  controller.enter();assert(controller.getBody().position.distanceTo(paused)<.01,'重新进入应保留步行位置');
  sandbox.document.pointerLockElement=null;emit('document','pointerlockchange');assert(!controller.active,'浏览器释放鼠标时应退出');
  return {walkDistance:distance,sprintDistances,restored:true};
});
record('校园漫游选项逐项检验，含高一平台三个新入口',()=>{
  const results=[];
  const flights=get('schoolStairs'),entries={
    front:['east-entry',1],vent:['east-vent',1],g2n:['east-north',4],g2w:['east-west',1],g2s:['east-south',1],
    round:['east-round',1],landing:['east-round',2],g3e:['senior-east',2],
    center:['senior-center',1],side:['senior-east',1],link:['link',1]
  };
  for(const [name,[p,target]] of Object.entries(controller.starts)){
    const body=bodyAt(p,p.y+.23),direction=target.clone().sub(p);direction.y=0;direction.normalize();
    assert(Math.abs(body.position.y-p.y)<.15,name+' 缺失支撑');
    if(name.startsWith('junior-')){
      for(const dest of [target,p]){
        const r=walkTo(body,dest);
        assert(body.grounded&&r.remaining<.035&&Math.abs(body.position.y-dest.y)<.03,name+' '+JSON.stringify(r));
      }
      results.push(name);continue;
    }
    if(name.startsWith('stand-')){
      const view=get('standAccess.views')[name];
      const eye=new THREE.Vector3(...view.pose[0]);eye.y-=1.62;
      assert(eye.distanceTo(p)<.0001&&body.position.distanceTo(p)<.001,name);
      world.resolve(body.position);assert(body.position.distanceTo(p)<.001,name+' 起点被遮挡');
      const [destY,n]=({'stand-steps':[3.62,275],'stand-bend':[8.14,246],'stand-top':[3.62,245],'stand-track':[.14,48]})[name];
      for(const sign of [1,-1]){
        for(let j=0;j<n;j++){
          const pos=body.position.clone();
          world.move(body,direction.x*.04*sign,direction.z*.04*sign,.01);
          const d=body.position.clone().sub(pos);
          assert(body.grounded&&Math.abs(d.y)<.201&&Math.abs(d.dot(direction)*sign-.04)<.006,name+' '+j+' '+d.toArray());
        }
        assert(Math.abs(body.position.y-(sign===1?destY:p.y))<.012,name+' 高差');
      }
      assert(body.position.distanceTo(p)<.025,name+' 回程位置');
      results.push(name);continue;
    }
    if(name.startsWith('tower-')){
      const def=get('rearTowers.views')[name];
      const aim=new THREE.Vector3(...def.pose[0]);aim.y-=1.62;
      assert(aim.distanceTo(p)<.001,name);
      const before=body.position.clone();world.resolve(body.position);
      assert(body.position.distanceTo(before)<.002,name+' 起点穿插');
      const run=name==='tower-west'||name==='tower-east'||name==='tower-top';
      const steps=run?117:name==='tower-half'?13:33;
      for(const sign of [1,-1]){
        for(let i=0;i<steps;i++){
          const prior=body.position.clone();
          world.move(body,direction.x*sign*.04,direction.z*sign*.04,.01);
          const change=body.position.clone().sub(prior);
          assert(body.grounded&&Math.abs(change.y)<.185&&Math.abs(change.dot(direction)*sign-.04)<.006,name+' '+i+' '+change.toArray());
        }
        if(run&&sign===1)assert(Math.abs(body.position.y-(name==='tower-top'?41.4:2.035))<.01,name);
      }
      assert(body.position.distanceTo(p)<.035,name+' 返回偏差');
      results.push(name);continue;
    }
    if(name.startsWith('stair-')){
      const route=entries[name.slice(6)];
      let length=1.2,height=p.y;
      if(route){
        // 直接沿入口朝向前进至首个平台，检验实际梯段高差，再用相同时间退回。
        const run=flights.flights.find(f=>f.id===route[0]&&f.floor===route[1]&&!f.lane);
        const end=flights.point(run,run.id==='link'?0:1);
        length=end.clone().sub(p).dot(direction)+.46;height=end.y;
        assert(length>3&&Math.abs(height-p.y)>1.4,name);
      }
      const n=Math.ceil(length/.04);
      for(const sign of [1,-1]){
        for(let i=0;i<n;i++){
          const prev=body.position.clone();
          world.move(body,direction.x*sign*.04,direction.z*sign*.04,.01);
          const delta=body.position.clone().sub(prev);
          assert(body.grounded&&Math.abs(delta.y)<.205,name+' 脱离踏面或跨越多级 '+delta.y);
          assert(Math.abs(delta.dot(direction)*sign-.04)<.005,name+' 异常水平位移');
        }
        const expected=sign===1?p.clone().addScaledVector(direction,.04*n).setY(height):p;
        assert(body.position.distanceTo(expected)<.05,name+' '+JSON.stringify({expected,actual:body.position}));
      }
      results.push(name);continue;
    }
    if(name.startsWith('class-')){
      const row=get('classroomLayout.rooms').find(r=>r.start===name);
      const lip=row.point(row.W/2,0,0),normal=row.point(row.W/2+.02,0,0).sub(lip).normalize();
      const axis=new THREE.Vector3(-normal.z,0,normal.x);
      if(axis.dot(direction)<0)axis.negate();
      const before=p.clone().sub(lip).dot(axis);
      assert(before<-.45,name+' 不在窗外');
      for(let i=0;i<55;i++)world.move(body,axis.x*.04,axis.z*.04,.01);
      const after=body.position.clone().sub(lip).dot(axis);
      assert(after<-.12&&Math.abs(body.position.y-p.y)<.15,name+' 穿过窗台 '+after);
      results.push(name);
      continue;
    }
    const end=walkTo(body,p.clone().addScaledVector(direction,1.2));
    assert(end.remaining<.12&&Math.abs(body.position.y-p.y)<.35,name+' '+JSON.stringify(end));
    results.push(name);
  }
  assert.equal(results.filter(name=>!name.startsWith('class-')&&!name.startsWith('stair-')&&!name.startsWith('tower-')&&!name.startsWith('stand-')&&!name.startsWith('primary-')&&!name.startsWith('dining-')&&!name.startsWith('wind-')&&!name.startsWith('court-')&&!name.startsWith('junior-')&&!name.startsWith('gym-')).length,8);
  assert.equal(results.filter(name=>name.startsWith('gym-')).length,2);
  assert.equal(results.filter(name=>name.startsWith('junior-')).length,3);
  assert.equal(results.filter(name=>name.startsWith('court-')).length,6);
  assert.equal(results.filter(name=>name.startsWith('wind-')).length,4);
  assert.equal(results.filter(name=>name.startsWith('primary-')).length,4);
  assert.equal(results.filter(name=>name.startsWith('dining-')).length,4);
  assert.equal(results.filter(name=>name.startsWith('stand-')).length,4);
  assert.equal(results.filter(name=>name.startsWith('tower-')).length,8);
  assert.equal(results.filter(name=>name.startsWith('stair-')).length,24);
  assert.equal(results.filter(name=>name.startsWith('class-')).length,7);
  return results;
});
record('真实窄门洞可通过、过低门楣和侧墙阻挡人物',()=>{
  const scene=get('scene'),material=new THREE.MeshBasicMaterial();
  function box(x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.name='离线验证门墙';scene.add(m);}
  for(const [x,clearance] of [[-500,2.5],[-480,1.3]]){
    for(const side of [-1,1])box(x+side*3.1,1.94,500,5,4,.08);
    box(x,(clearance+3.94)/2,500,1.2,3.94-clearance,.08);
  }
  const fixtureWorld=get('createWalkingWorld()');
  function cross(x){const b=fixtureWorld.createBody(new THREE.Vector3(x,-.06,498));for(let i=0;i<150;i++)fixtureWorld.move(b,0,.04,.01);return b.position;}
  const open=cross(-500),low=cross(-480),wall=cross(-503);
  assert(open.z>503.8,JSON.stringify({open:open.toArray()}));
  assert(low.z<499.9&&low.y>=-.061,JSON.stringify({low:low.toArray()}));
  assert(wall.z<499.9,JSON.stringify({wall:wall.toArray()}));return {open:open.toArray(),low:low.toArray(),wall:wall.toArray()};
});
record('可跨越35厘米矮坎且60厘米障碍仍然阻挡',()=>{
  const scene=get('scene'),material=new THREE.MeshBasicMaterial();
  for(const [x,h] of [[-520,.35],[-540,.6]]){const m=new THREE.Mesh(new THREE.BoxGeometry(4,h,3),material);m.position.set(x,-.06+h/2,480);m.name='离线跨步高度验证';scene.add(m);}
  const fixtureWorld=get('createWalkingWorld()');const ends=[];
  for(const x of [-520,-540]){const b=fixtureWorld.createBody(new THREE.Vector3(x,-.06,477));for(let i=0;i<100;i++)fixtureWorld.move(b,0,.04,.01);ends.push(b.position.toArray());}
  assert(ends[0][2]>480.8&&Math.abs(ends[0][1]-.29)<.03,JSON.stringify(ends));assert(ends[1][2]<478.4&&ends[1][1]<.05,JSON.stringify(ends));return {stepHeight:fixtureWorld.stepHeight,ends};
});
fs.writeFileSync(process.argv[4]||'.scene-review/first-person-tests.json',JSON.stringify({collision:world.stats,results},null,2));
if(results.some(r=>!r.pass))process.exitCode=1;
