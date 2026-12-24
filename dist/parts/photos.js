'use strict';

// ---------- src/ui/photo-poses.js ----------
/* 公开版不分发本机参考照片和图册。 */
const CAMPUS_PHOTOS=[];
function campusPhotoPose([,,,space,a,b,fov,roll=0]){
  const world=([x,y,z])=>{
    if(space==='s')return seniorWorldPoint(x,y,z).toArray();
    if(space==='l')return eastWorldPoint(x,y,z).toArray();
    if(space==='e'){
      const [u,v]=eastCourtPlanPoint(x,z);return [u,y,v];
    }
    return [x,y,z];
  };
  campusPose(world(a),world(b),fov,roll);
}
