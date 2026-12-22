/* 老校区西侧的相邻校舍。仅按可见轮廓建外部体量，不据此推定年级或房间用途。 */
{
  const district=new THREE.Group();district.name='风雨操场以西的校舍与场地';scene.add(district);
  const paint=color=>new THREE.MeshLambertMaterial({color});
  const stone=paint(0xb5b6aa),white=paint(0xe6e6dc),coping=paint(0x903f34);
  const roof=paint(0x8e928a),shadow=paint(0x44504d),ivory=paint(0xdfdac4);
  const asphalt=paint(0x626969),mark=paint(0xe2e0cd),turf=paint(0x627849),block=paint(0xaaa79d);
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(district,name,x,y,z,w,h,d,mat);

  function blockAt(name,x,z,degrees) {
    const group=new THREE.Group();group.name=name;
    group.position.set(x,0,z);group.rotation.y=THREE.MathUtils.degToRad(degrees);
    district.add(group);return group;
  }
  // 西侧的辅助操场，长轴和大场近似平行，三片蓝色篮球场横置。
  {
    const g=blockAt('西侧小运动场',-119.18,0,0);
    g.scale.x=35.36/48; // 初始版西楼轴位不同。按现有球场两侧净距放置，保留原长楼。
    g.position.y=CAMPUS_PLAN.primary.surface-.09;
    const field=makeTex(768,1536,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/48,h/88);
      c.fillStyle='#b1543f';c.fillRect(-24,-44,48,88);
      c.fillStyle='#27877a';c.beginPath();
      c.moveTo(-18,-20);c.arc(0,-20,18,Math.PI,2*Math.PI);
      c.lineTo(18,20);c.arc(0,20,18,0,Math.PI);c.fill();
      c.strokeStyle='rgba(235,220,199,.68)';c.lineWidth=.064;
      for(let k=0;k<=5;k++){
        const r=18+k*1.16;
        c.beginPath();c.moveTo(-r,-20);c.arc(0,-20,r,Math.PI,2*Math.PI);
        c.lineTo(r,20);c.arc(0,20,r,0,Math.PI);c.closePath();c.stroke();
      }
      for(const z of [-17,0,17]){
        c.save();c.translate(0,z);c.rotate(Math.PI/2);
        paintBasketCourt(c,0,0,14.4,28,'#22619e');c.fillStyle='#bc313c';c.beginPath();c.arc(0,0,1.78,0,Math.PI*2);c.fill();c.restore();
      }
      for(const z of [-29.6,29.6]){
        c.fillStyle='#326ea1';c.fillRect(-9,z-4.5,18,9);
        c.strokeStyle='#e5e8e3';c.strokeRect(-9,z-4.5,18,9);
        c.beginPath();c.moveTo(0,z-4.5);c.lineTo(0,z+4.5);c.stroke();
      }
    });
    const geo=new THREE.ShapeGeometry(new THREE.Shape(stadiumPts(40,24,64)));
    geo.rotateX(-Math.PI/2);geo.rotateY(Math.PI/2);
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/48,.5-p.getZ(i)/88);
    const court=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:field}));
    court.position.y=.09;court.name='西侧小运动场面层';g.add(court);
    const blue=paint(0x267ab1);
    for(const z of [-17,0,17])for(const s of [-1,1]){
      campusBox(g,'小场篮架立柱',s*14.7,1.73,z,.17,3.3,.17,blue);
      campusBox(g,'小场篮架横臂',s*13.8,3.34,z,1.93,.14,.14,blue);
      campusBox(g,'小场篮板',s*12.8,3.51,z,.09,1.05,1.8,white);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.225,.022,5,15),coping);
      rim.position.set(s*12.44,3.14,z);rim.rotation.x=Math.PI/2;g.add(rim);
    }
    // 9 号片证实西沿两个棚下有通向小场的斜梯。梯段和支柱统一在 primary-links.js 中生成。
    batchStaticBoxes(g);
  }
  // 保留已有西侧长楼。场坪下降后补足其靠场一侧的基础，止于原外墙。
  const p=CAMPUS_PLAN.primary;
  box('既有西楼临场支承面',(p.west-137)/2,p.paving*.5,5.90,-137-p.west,-p.paving,99.80,stone);
  batchStaticBoxes(district);
}
