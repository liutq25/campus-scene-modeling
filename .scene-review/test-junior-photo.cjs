const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {ctx,scene,THREE}=require('./inspect-scene.cjs');const get=s=>vm.runInContext(s,ctx),world=get('firstPerson.getWorld()');
function walk(body,target){
  const steps=Math.ceil(Math.hypot(target.x-body.position.x,target.z-body.position.z)/.045)+100;
  for(let i=0;i<steps;i++){const dx=target.x-body.position.x,dz=target.z-body.position.z,d=Math.hypot(dx,dz);if(d<.012)break;world.move(body,dx/d*Math.min(d,.045),dz/d*Math.min(d,.045),.012);}
  const remain=Math.hypot(target.x-body.position.x,target.z-body.position.z);assert(remain<.10,JSON.stringify({target:target.toArray(),end:body.position.toArray(),remain}));return body.position.toArray();
}
const J=get('JUNIOR_SCHOOL'),junior=get('juniorWorldPoint'),inverse=get('juniorSite.matrix.clone().invert()');
const low=world.createBody(junior(-80,J.lowerCourtY,-104));
const colonnade=walk(low,junior(-80,J.lowerCourtY,-114));assert(Math.abs(low.position.y-J.lowerCourtY)<.04);
const link=world.createBody(junior(J.stair.x0-.8,J.lowerCourtY,J.stair.z));
const ascent=walk(link,junior(J.stair.x1+1,J.upperCourtY,J.stair.z));assert(Math.abs(link.position.y-J.upperCourtY)<.04);
const descent=walk(link,junior(J.stair.x0-.8,J.lowerCourtY,J.stair.z));assert(Math.abs(link.position.y-J.lowerCourtY)<.04);
const gallery=world.createBody(junior(J.stair.x1+.32,J.upperCourtY,-110));walk(gallery,junior(-23,J.upperCourtY,-110));
const galleryEntry=walk(gallery,junior(-23,J.upperCourtY,-119));assert(Math.abs(gallery.position.y-J.upperCourtY)<.04);
const bridge=scene.getObjectByName('高一楼上段带棚斜廊');
assert(bridge&&bridge.userData.crossing,'上端没有实际连通平台的廊道');
const [start,end]=bridge.userData.crossing;
const canopy=world.createBody(junior(J.stair.x0-1,J.lowerCourtY,J.stair.z));
walk(canopy,junior(...start));assert(Math.abs(canopy.position.y-J.upperCourtY)<.04);
walk(canopy,junior(...end));
const toRoof=walk(canopy,junior(-8,3.4,end[2]));assert(Math.abs(canopy.position.y-3.4)<.04);
walk(canopy,junior(...end));const toCourt=walk(canopy,junior(...start));assert(Math.abs(canopy.position.y-J.upperCourtY)<.04);
const backToGround=walk(canopy,junior(J.stair.x0-1,J.lowerCourtY,J.stair.z));assert(Math.abs(canopy.position.y-J.lowerCourtY)<.04);
// 卫星平台方案把旧中央入口移到东侧，按真实东阶上平台、后沿细阶回教学楼院坪。
const P=get('JUNIOR_PLATFORM'),fromField=world.createBody(junior(P.eastStair.x,P.floorY,P.eastStair.z0+.4));
const fieldAccess=walk(fromField,junior(P.eastStair.x,P.roofY,P.eastStair.z1-.6));assert(Math.abs(fromField.position.y-P.roofY)<.04);
walk(fromField,junior(68,P.roofY,P.eastStair.z1-2.5));walk(fromField,junior(P.rearStair.x,P.roofY,-107));
const upperCourtAccess=walk(fromField,junior(P.rearStair.x,J.upperCourtY,P.rearStair.z0-.33));assert(Math.abs(fromField.position.y-J.upperCourtY)<.04);
// 原花池已移至折角平台外侧。旧检查点应可穿行，另查上层院坪挡墙与实体梯侧。
const court=world.createBody(junior(-42,J.lowerCourtY,-95));
walk(court,junior(-31,J.lowerCourtY,-95));assert(Math.abs(court.position.y-J.lowerCourtY)<.04);
const upperBlock=world.createBody(junior(-41,J.lowerCourtY,-113.66));
for(let i=0;i<100;i++)world.move(upperBlock,.045,0,.012);
assert(upperBlock.position.clone().applyMatrix4(inverse).x< -38.2,'高差挡墙允许穿过');
const sideWall=world.createBody(junior(-26,J.lowerCourtY,-105));
for(let i=0;i<122;i++)world.move(sideWall,-.0044,-.045,.012);
assert(sideWall.position.clone().applyMatrix4(inverse).z> -108.1,'带棚梯侧墙允许穿过');
const parts=[];scene.getObjectByName('高一楼实拍红白教学楼').traverse(o=>{if(o.userData.parts)parts.push(...o.userData.parts);});
assert.equal(parts.filter(p=>p.name==='高一楼逐层外廊楼板').length,6);
assert(scene.getObjectByName('高一楼怀德从善博文知新题字墙'));
assert(scene.getObjectByName('高一教学楼蓝色楼名牌'));
assert(scene.getObjectByName('高一楼下浅蓝篮球架'));
assert(!scene.getObjectByName('高一楼前旧圆池积水'));
const pool=scene.getObjectByName('高一东侧平台椭圆浅水旧池');assert(pool);assert.equal(pool.userData.shallowPuddle,true);
const report={galleryFloors:6,motto:'怀德从善博文知新',lowerCourtY:J.lowerCourtY,upperCourtY:J.upperCourtY,coveredStairs:J.stair.steps,
  satelliteOvalBasin:true,eastPlatformStairs:P.eastStair.steps,rearPlatformStairs:P.rearStair.steps,basketballStand:true,toRoof,toCourt,backToGround,colonnade,ascent,descent,galleryEntry,fieldAccess,upperCourtAccess,retainingWallStopsWalking:upperBlock.position.clone().applyMatrix4(inverse).x< -38.2};
fs.writeFileSync(process.argv[4]||'.scene-review/junior-photo-checks.json',JSON.stringify(report,null,2));console.log('JUNIOR_PHOTO',JSON.stringify(report));
