/* 校方 2012 年开放周照片“班级家长会”。角度由线段拟合，距离为模型估值。
 * 机位以临廊墙、第一道隔墙与地坪为基准，绝不随桌子或外窗墙移动。
 * 旧版场景也由 tools/render-room-fit.cjs 载入本函数。 */
function classroomPhotoPose(rooms){
  const room=rooms.find(r=>r.id==='north'&&r.level===2&&r.index===1);
  const yaw=.5332438803841109,pitch=.07787501680764237,roll=-.0035839435877635965;
  const focal=484.0612553707162,width=640,height=428;
  const local=[1.82,1.40,.68],eye=room.point(...local);
  const target=room.point(local[0]+Math.sin(yaw)*Math.cos(pitch)*5,
    local[1]-Math.sin(pitch)*5,local[2]+Math.cos(yaw)*Math.cos(pitch)*5);
  const fov=2*Math.atan(height/(2*focal))*180/Math.PI;
  return {room,local,width,height,yaw,pitch,roll,focal,
    args:[eye.toArray(),target.toArray(),fov,roll*180/Math.PI]};
}
