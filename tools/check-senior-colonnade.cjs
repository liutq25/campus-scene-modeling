/* Physical route checks for the raised, open ground-floor colonnade. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=process.argv[2]||path.join(root,'校园运动场场景还原.html');
const {get,scene,THREE}=require('./load-scene.cjs')(html,'all');
const world=get('firstPerson.getWorld()');
const floorY=get('SENIOR_ENTRY.landingY'),senior=(x,y,z)=>get(`seniorWorldPoint(${x},${y},${z})`);
const inverse=scene.getObjectByName('高三楼航拍细化').matrixWorld.clone().invert();
const local=p=>p.clone().applyMatrix4(inverse).toArray();
const results=[];
function record(name,fn){try{const detail=fn();results.push({name,pass:true,detail});console.log('PASS',name,JSON.stringify(detail));}catch(error){results.push({name,pass:false,error:error.message});console.log('FAIL',name,error.message);}}
function bodyAt(x,y,z){const point=senior(x,y,z),body=world.createBody(point),support=world.support(point.x,point.z,y+.08,y-.15);assert(Number.isFinite(support),'Missing floor at '+[x,y,z]);body.position.y=support;return body;}
function walkTo(body,x,z,maxSteps=2400){
  const target=senior(x,0,z);let low=body.position.y,high=low;
  for(let i=0;i<maxSteps;i++){
    const dx=target.x-body.position.x,dz=target.z-body.position.z,d=Math.hypot(dx,dz);if(d<.012)break;
    world.move(body,dx/d*Math.min(.045,d),dz/d*Math.min(.045,d),.012);
    low=Math.min(low,body.position.y);high=Math.max(high,body.position.y);
  }
  return {remaining:Math.hypot(body.position.x-target.x,body.position.z-target.z),local:local(body.position),low,high};
}
function reaches(body,x,z){const route=walkTo(body,x,z);assert(route.remaining<.10,JSON.stringify({target:[x,z],...route}));return route;}
const columns=[];
scene.getObjectByName('高三楼首层连续柱廊').traverse(o=>{
  if(o.userData.renderBatch)return;
  if(o.userData.structuralColumn)columns.push(o.userData.structuralColumn);
  for(const part of o.userData.parts||[])if(part.structuralColumn)columns.push(part.structuralColumn);
});
record('入口三条路线经十四级台阶直通平齐联通的银杏内院与二排走廊',()=>{
  return [-2.2,0,2.2].map(offset=>{
    const body=bodyAt(-18+offset,.075,-29);
    const landing=reaches(body,-18+offset,-17);assert(Math.abs(body.position.y-floorY)<.05,JSON.stringify(landing));
    const court=reaches(body,-18+offset,2.0);assert(Math.abs(body.position.y-floorY)<.05,JSON.stringify(court));
    return {offset,landing,court};
  });
});
record('楼梯左转沿弧形柱廊行走并返回',()=>{
  const body=bodyAt(-18,.075,-29),samples=[];
  for(const [x,z] of [[-18,-17],[-18,-5.55],[-12,-5.55],[-6,-5.55],[0,-6.4],[12,-9],[24,-12.2],[42,-10.5]]){
    const route=reaches(body,x,z);assert(Math.abs(body.position.y-floorY)<.05,JSON.stringify(route));samples.push(route.local);
  }
  for(const [x,z] of [[24,-12.2],[12,-9],[0,-6.4],[-6,-5.55],[-12,-5.55],[-18,-5.55],[-18,-17]]){
    const route=reaches(body,x,z);assert(Math.abs(body.position.y-floorY)<.05,JSON.stringify(route));samples.push(route.local);
  }
  reaches(body,-18,-29);assert(body.position.y<.15,JSON.stringify(local(body.position)));return {samples,end:local(body.position)};
});
record('方柱阻挡人物且可从侧边绕过',()=>{
  const column=columns.filter(c=>c.row===1&&c.x>0&&c.x<20).sort((a,b)=>a.x-b.x)[0];assert(column,'Missing usable structural column');
  const body=bodyAt(column.x,floorY,column.z+1.5),hit=walkTo(body,column.x,column.z-1.5,120);
  assert(hit.remaining>1.5,'The player passed through the concrete column: '+JSON.stringify(hit));
  assert(body.position.y>=floorY-.05&&body.position.y<floorY+.25,'Column lifted player above its low skirting: '+JSON.stringify(hit));
  const clearX=column.x+1.3,samples=[];
  for(const [x,z] of [[clearX,column.z+1.5],[clearX,column.z-1.5],[column.x,column.z-1.5]])samples.push(reaches(body,x,z).local);
  assert(Math.abs(body.position.y-floorY)<.05,'Detour left the raised floor: '+JSON.stringify(local(body.position)));
  return {column,hit,detour:samples};
});
record('高三首层与二排走廊全联通且无下沉隧道侧墙阻挡',()=>{
  assert(!scene.getObjectByName('内院下行梯侧墙'),'Old sunken tunnel side walls still present');
  const body=bodyAt(-27,floorY,-1.0),cross=reaches(body,-27,2.0);
  assert(Math.abs(body.position.y-floorY)<.05,JSON.stringify(cross));
  const eastWalk=reaches(body,46.8,2.0),toSecondRow=reaches(body,46.8,26.3),corridor=reaches(body,-18,26.3);
  assert(Math.abs(body.position.y-floorY)<.05,JSON.stringify({eastWalk,toSecondRow,corridor}));
  const directBridge=bodyAt(-17.15,floorY,2.0),toCenterBridge=reaches(directBridge,-17.15,11.53);
  assert(Math.abs(directBridge.position.y-floorY)<.05,JSON.stringify(toCenterBridge));
  const westEdge=reaches(directBridge,-18,11.53);
  const alongEdge=reaches(directBridge,-18,8.50);
  const backToDoor=reaches(directBridge,-18,11.53);
  const door=reaches(directBridge,-19.78,11.53);
  for(const p of [westEdge,alongEdge,backToDoor,door])
    assert(Math.abs(p.high-floorY)<.05&&Math.abs(p.low-floorY)<.05,JSON.stringify(p));
  const rightIntoStair=reaches(directBridge,-22.55,11.53);
  assert(rightIntoStair.high>floorY+.8&&rightIntoStair.high<floorY+1.2,JSON.stringify(rightIntoStair));
  const backToBridge=reaches(directBridge,-17.15,11.53),toJunction=reaches(directBridge,-17.15,26.3);
  assert(Math.abs(directBridge.position.y-floorY)<.05,JSON.stringify({backToBridge,toJunction}));
  return {cross,eastWalk,toSecondRow,corridor,toCenterBridge,toJunction,rightIntoStair};
});
record('二排一楼走廊东端拐角可左右双向通行且左转经花坛边缘直达医务室',()=>{
  const body=bodyAt(30,floorY,26.3);
  const toEnd=reaches(body,50.2,26.3),rightTurn=reaches(body,50.5,33.5),backCenter=reaches(body,50.2,26.3);
  const leftTurn=reaches(body,50.0,21.5),alongGarden=reaches(body,46.8,9.5),toClinic=reaches(body,46.8,2.0),gardenExit=reaches(body,40.8,2.0),clinicHall=reaches(body,40.8,-4.6);
  assert(Math.abs(body.position.y-floorY)<.05,JSON.stringify(local(body.position)));
  return {toEnd,rightTurn,backCenter,leftTurn,alongGarden,toClinic,gardenExit,clinicHall};
});
const out=path.resolve(process.argv[3]||path.join(root,'.scene-review/senior-colonnade'));fs.mkdirSync(out,{recursive:true});
const report={allPassed:results.every(r=>r.pass),columnCount:columns.length,floorY,collision:world.stats,results};
fs.writeFileSync(path.join(out,'walking-checks.json'),JSON.stringify(report,null,2));
if(!report.allPassed)process.exitCode=1;
