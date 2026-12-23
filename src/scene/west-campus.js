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
  // 原西楼上层不动，地基只在宽阶对应的两处留通口。
  const opening=z=>PRIMARY_COURT.point(PRIMARY_COURT.outer(z),z)[1];
  const [z1,z2]=PRIMARY_COURT.cutouts.map(opening);
  for(const [i,j]of [[-44,z1-2.08],[z1+2.08,z2-2.08],[z2+2.08,55.80]]){
    box('既有西楼临场支承面',(p.west-137)/2,p.paving*.5,(i+j)/2,-137-p.west,-p.paving,j-i,stone);
  }
  for(const z of [z1,z2])
    box('小操场夹层对接过梁',-146,-.33,z,18,.66,4.16,stone);
  // 西南长楼朝向来自俯视图。临大场一面有浅色带窗和红色压顶，参考 2.jpg。
  function buildRow(name,x,z,w,d,n,angle,accent=false){
    const yaw=THREE.MathUtils.degToRad(angle),half=w/2;
    const g=blockAt(name,x+(62-half)*Math.cos(yaw),z-(62-half)*Math.sin(yaw),angle),fh=3.4,H=n*fh;
    if(name==='西南临场长楼')g.position.y=CAMPUS_PLAN.primary.surface;
    // 只接入原长楼至二楼小桥的这一段，保持世界坐标中的同一开间和转折。
    const offset=62-half;
    const elevations=new THREE.MeshLambertMaterial({map:campusWindows(n,Math.round(w/4.45))});
    const endMat=new THREE.MeshLambertMaterial({map:campusWindows(n,Math.max(3,Math.round(d/4.7)))});
    campusBox(g,name+'楼身',0,H/2,0,w,H,d,[endMat,endMat,roof,stone,elevations,elevations]);
    campusBox(g,'灰色平屋面',0,H+.10,0,w+.5,.22,d+.5,roof);
    const trim=accent?coping:white;
    for(const s of [-1,1]){
      campusBox(g,'长楼压顶',0,H+.42,s*(d/2+.18),w+.88,.64,.48,trim);
      campusBox(g,'端部压顶',s*(w/2+.18),H+.42,0,.48,.64,d,trim);
      for(let i=1;i<=n;i++)campusBox(g,'层间浅色遮阳带',0,i*fh-.23,s*(d/2+.13),w+.3,.23,.54,white);
      for(let i=0;i<4;i++){
        const u=w*(i/4-.375);
        // 避免用原来示意的外挂楼梯间堵住二楼实际接廊。
        if(name==='西南临场长楼'&&s<0&&u+offset>34)continue;
        campusBox(g,'长楼楼梯间',u,H/2+.82,s*(d/2-.23),2.6,H+1.64,2.36,white);
        campusBox(g,'楼梯间竖窗',u,H/2+.9,s*(d/2+.97),1.1,H-1.25,.075,shadow);
        for(let j=1;j<n;j++)campusBox(g,'梯间白色横格',u,fh*j,s*(d/2+1.02),1.14,.22,.12,white);
      }
    }
    if(name==='西南临场长楼'){
      const z=-d/2-.4;
      const opening=new THREE.MeshLambertMaterial({color:0x455159});
      for(let k=0;k<3;k++){
        const y=k*fh;
        const high=k===1?34-offset:w/2,mid=(high-w/2)/2,span=high+w/2;
        campusBox(g,'西侧长楼低三层内廊',mid,y+1.78,z+.16,span,2.85,.20,opening);
        campusBox(g,'西侧长楼暗红栏板',mid,y+.69,z-.05,span,.81,.35,coping);
        campusBox(g,'西侧长楼低层压边',mid,y+1.135,z-.09,span,.091,.4,white);
      }
      for(let k=0;k<=6;k++){
        const x=(k/6-.5)*(w-.34);
        if(x+offset>=34)continue;
        campusBox(g,'西侧长楼白色廊柱',x,5.08,z-.28,.34,10.16,.39,white);
      }
      // 9.mp4 57.53 秒。低层为红色栏板、浅色方柱。二层接桥段留出有进深的步行外廊。
      const y2=fh,front=-11.90,back=-8.52,lo=34-offset,hi=62-offset;
      const band=(label,l,r,y,a,b,h,m)=>campusBox(g,label,(l+r)/2,y,(a+b)/2,r-l,h,b-a,m);
      band('小学部二楼走廊承重板',lo,hi,y2-.12,front,back,.24,stone);
      band('小学部二楼走廊板底梁',lo,hi,y2-.28,front,front+.32,.27,white);
      band('小学部二楼走廊上盖',lo,hi,2*fh-.122,front,back,.244,white);
      band('二楼廊外三层实栏板',lo,hi,2*fh+.55,front,front+.202,1.11,coping);
      band('教学楼外廊压边',lo,hi,2*fh+1.14,front-.047,front+.243,.083,white);
      // 转角入口在 57.5 至 62 之间，桥面和廊板在局部 v=-11.90 共边。
      band('小学部二楼临场栏板',lo,46-offset,y2+.605,front,front+.173,.825,coping);
      band('小学部二楼实踢脚',lo,46-offset,y2+.106,front,front+.172,.219,white).userData.noSupport=true;
      band('小学部二楼临场栏板压顶',lo,46-offset,y2+1.076,front-.04,front+.214,.115,white);
      for(const u of [lo,hi]){
        band('接廊尽端实栏',u-.099,u+.099,y2+.549,front,back,1.1,coping);
        band('接廊尽端压边',u-.113,u+.113,y2+1.14,front,back,.091,white);
      }
      for(let j=0;j<=6;j++){
        const u=j===6?hi:lo+4.7*j;
        campusBox(g,'小学部连廊方柱',u,fh+.027,front+.06,.344,2*fh+.054,.321,white);
      }
      band('小学部走廊靠教室侧墙',lo,hi,1.5*fh,back-.18,back+.07,fh,white);
      for(let j=0;j<6;j++){
        const u=lo+2.35+4.65*j;
        band('小学部临廊内窗',u-1.36,u+1.36,fh+1.769,back-.215,back-.176,1.42,opening);
        for(let i=-2;i<=2;i++)band('小学部临廊窗框',u+i*.661-.022,u+i*.661+.022,fh+1.77,back-.25,back-.19,1.45,white);
        band('小学部廊内横窗格',u-1.36,u+1.36,fh+2.18,back-.25,back-.19,.053,white);
      }
      for(let i=0;i<3;i++)campusBox(g,'西侧长楼首层白梁',0,3.22+i*fh,z-.24,w,.39,.68,white);
    }
    for(let i=0;i<3;i++){
      const u=w*(i-1)/3.3;
      campusBox(g,'屋面设备',u,H+1.2,0,6.2,2.2,4,stone);
      campusBox(g,'屋面设备檐口',u,H+2.38,0,6.6,.2,4.4,white);
    }
    batchStaticBoxes(g);return g;
  }
  const school=buildRow('西南临场长楼',-164,56.8,32,17,8,-6.2,true);
  school.userData.galleryOffset=46;
  batchStaticBoxes(district);
}
