/* ==========================================================
   细部增强：建筑构件、跑道设施、地面投影、人群
   ========================================================== */
const trimWhite = new THREE.MeshLambertMaterial({ color: 0xe7e2d6 });
const trimOrange = new THREE.MeshLambertMaterial({ color: 0xc05432 });
const metalGray = new THREE.MeshLambertMaterial({ color: 0x8b9195 });
const softShadowTex = makeTex(256, 256, (g, w, h) => {
  const grd = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
  grd.addColorStop(0, 'rgba(0,0,0,0.55)');
  grd.addColorStop(0.55, 'rgba(0,0,0,0.26)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
});
function addGroundShadow(x, z, w, d, opacity) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: softShadowTex, transparent: true, opacity: opacity, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.name='地面环境阴影';
  m.position.set(x, 0.009, z);
  scene.add(m);
}
addGroundShadow(-34, -139, 43, 23, 0.16);
addGroundShadow(26, -143, 85, 24, 0.16);
addGroundShadow(56, -12, 20, 62, 0.14);
addGroundShadow(78, 24, 32, 36, 0.13);

addGroundShadow(-171, 57, 147, 20, 0.12);
addGroundShadow(5, -112, 114, 12, 0.14);
addGroundShadow(0, 132, 118, 28, 0.16);
addGroundShadow(6, 118, 65, 12, 0.10);

/* 高一两端白楼见 junior-school.js / north-buildings.js。旧版按 44 米高层重复放置的腰线、
   水箱和空调外机已经移除，避免截断现有的窗格。 */

/* 跑道内 / 外路缘 */
{
  const curbMat = new THREE.MeshLambertMaterial({ color: 0xe9e6da });
  const innerShape = new THREE.Shape(stadiumPts(TRACK.L, TRACK.RI, 128));
  innerShape.holes.push(new THREE.Path(stadiumPts(TRACK.L, TRACK.RI - 0.10, 128).reverse()));
  const ig = new THREE.ExtrudeGeometry(innerShape, { depth: 0.06, bevelEnabled: false });
  ig.rotateX(-Math.PI / 2);
  const innerCurb = new THREE.Mesh(ig, curbMat);
  innerCurb.position.y = 0.14;
  trackGroup.add(innerCurb);
  const outerShape = new THREE.Shape(stadiumPts(TRACK.L, TRACK.RO + .12, 128));
  outerShape.holes.push(new THREE.Path(stadiumPts(TRACK.L, TRACK.RO, 128).reverse()));
  const og = new THREE.ExtrudeGeometry(outerShape, { depth: 0.04, bevelEnabled: false });
  og.rotateX(-Math.PI / 2);
  const outerCurb = new THREE.Mesh(og, curbMat);
  outerCurb.position.y = 0.13;
  trackGroup.add(outerCurb);
}

/* 道次数字 */
{
  for (let i = 0; i < TRACK.lanes; i++) {
    const numTex = makeTex(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f7f6ee';
      g.font = 'bold 46px Arial, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(i + 1), w / 2, h / 2 + 2);
    });
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 1.25),
      new THREE.MeshBasicMaterial({ map: numTex, transparent: true })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(TRACK.L/2-1.25, 0.19, TRACK.RI + (i + 0.5) * TRACK.lane);
    trackGroup.add(m);
  }
}

/* 泛光灯 */
{
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff6d8 });
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x9aa0a2 });
  [[57.7,-72.1],[-106.35,41.98]].forEach(p => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 15, 7), poleMat);
    const dy=p[0]<0?CAMPUS_PLAN.primary.paving:0;
    pole.position.set(p[0], 7.5+dy, p[1]);
    scene.add(pole);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(7, 0.28, 0.28), poleMat);
    bar.position.set(p[0], 15.1+dy, p[1]);
    scene.add(bar);
    for (let k = 0; k < 4; k++) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.3), lampMat);
      lamp.position.set(p[0] - 2.4 + k * 1.6, 15.5+dy, p[1]);
      scene.add(lamp);
    }
  });
}

/* 长椅 / 路灯 */
function addBench(x, z, ry) {
  const g = new THREE.Group();
  const seatMat = new THREE.MeshLambertMaterial({ color: 0x9c6a44 });
  const legMat = new THREE.MeshLambertMaterial({ color: 0x6a6f6d });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.55), seatMat);
  seat.position.y = 0.55;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.1), seatMat);
  back.position.set(0, 0.88, -0.22);
  g.add(back);
  [-0.9, 0.9].forEach(dx => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.45), legMat);
    l.position.set(dx, 0.27, 0);
    g.add(l);
  });
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  scene.add(g);
}
addBench(-22, -95, 0);
addBench(-4, -93, 0);
// 小学部墙边旧长椅占用梯口。
addBench(47.5, 65.2, Math.PI);

function addLampPost(x, z, h) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, h, 6), metalGray);
  pole.position.set(x, h / 2, z);
  scene.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.07), metalGray);
  arm.position.set(x + 0.5, h, z);
  scene.add(arm);
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.14, 0.28),
    new THREE.MeshBasicMaterial({ color: 0xfff1c9 })
  );
  head.position.set(x + 1.0, h - 0.08, z);
  scene.add(head);
}
addLampPost(-28, -90, 6);
addLampPost(58, -68, 6);
// 直梯后方为连廊，旧地面灯杆会从铺装上方约五米处起悬。
addLampPost(25, 89, 6);
addLampPost(70, -40, 6);

/* 灌木丛 */
{
  const n = 64;
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  const d = new THREE.Object3D();
  const col = new THREE.Color();
  const greens = [0x4a7238, 0x568041, 0x3f6531];
  let i = 0;
  const spots = [
    [-101, -41], [-101, -12], [-101, 0], [-101, 37], [-101, 42],
    [-25, -87], [-5, -92], [64, -70],
    [48, 74], [51, 82], [47, 93],
    [-54.12, 87.8], [-40, 87], [1, 92], [38, 74], [60, 92],
    // Keep legacy shrubs outside the reconstructed senior lobby and its gallery.
    [-148.15,-36.9], [-143,41], [-100,118], [-103,125], [62,107],
    [53, 70], [84, -20], [100, -60]
  ];
  mesh.name='场边定植灌木';
  let shrubSeed=60131;
  const siteRand=()=>{shrubSeed=(Math.imul(shrubSeed,1664525)+1013904223)>>>0;return shrubSeed/4294967296;};
  for (const [index,s] of spots.entries()) {
    if (i >= n) break;
    // 台阶侧带宽约 1.4 m，树篱不能随机跨入通道。其余位置也沿用固定种子。
    const side=s[0]===-54.12;
    const sc=side?.56:.92+siteRand()*.98;
    const jitter=side?0:.61;
    const apron=s[0]===-148.15?CAMPUS_PLAN.primary.paving:0;
    d.position.set(s[0]+(siteRand()-.5)*jitter,apron+.45*sc,s[1]+(siteRand()-.5)*jitter);
    d.scale.set(sc, sc * 0.7, sc);
    d.rotation.set(0,siteRand()*3,0);
    // 旧楼体掩住了这株实际落在连楼教室门内的灌木。消耗同样的随机数，其他植株保持原位。
    if(s[0]===60&&s[1]===92)continue;
    if(s[0]===-101)continue; // 实拍为通长柱廊与梯口
    if(s[0]===-143&&s[1]===41)d.position.y+=CAMPUS_PLAN.primary.paving;
    d.updateMatrix();
    mesh.setMatrixAt(i,d.matrix);
    col.setHex(greens[index % greens.length]);
    mesh.setColorAt(i, col);
    i++;
  }
  mesh.count = i;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  scene.add(mesh);
}

/* 人群 */
{
  const people = [];
  const shirts = [0xf1f2ee, 0xf1f2ee, 0x9ebbd8, 0x355274, 0xd8dadd, 0xc3564d];
  const addP = (x, y, z, ry, shirt) => people.push({ x, y, z, ry, shirt });
  // 内场篮球场（局部坐标转世界：world x = local z, world z = -local x）
  COURT_ROWS.forEach(row => {
    const x0 = Math.min(row[0], row[1]);
    const x1 = Math.max(row[0], row[1]);
    COURT_COLS.forEach(col => {
      const z0 = Math.min(col[0], col[1]);
      const z1 = Math.max(col[0], col[1]);
      for (let k = 0; k < 6; k++) {
        const lx = x0 + 2.2 + Math.random() * (x1 - x0 - 4.4);
        const lz = z0 + 2.0 + Math.random() * (z1 - z0 - 4.0);
        addP(lz, 0.10, -lx, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
      }
    });
  });
  // 活动区随场地边界变化，避开屋顶分隔网和篮架。
  for(let k=0;k<35;k++){
    let pz=WF.z0+5+Math.random()*(WF.z1-WF.z0-23);
    if(Math.abs(pz)<1.2)pz=pz<0?-1.4:1.4;
    addP(WF.x0+3+Math.random()*(WF.x1-WF.x0-7),.07,pz,Math.random()*6.283,shirts[k%shirts.length]);
  }
  for(const c of FIELD_PLAN.roofBasket)for(let i=0;i<5;i++){
    addP(c.x+(Math.random()-.5)*(c.w-2.5),WF.h+.535,c.z+(Math.random()-.5)*(c.d-4.5),Math.random()*6.283,shirts[i]);
  }
  const pitch=FIELD_PLAN.roofPitch;
  for(let k=0;k<18;k++)addP(pitch.x+(Math.random()-.5)*(pitch.width-3),WF.h+.535,
    pitch.z+(Math.random()-.5)*(pitch.depth-4),Math.random()*6.283,shirts[k%shirts.length]);
  for(const s of [-1,1])addP(FIELD_PLAN.roofTennis.x+s*10.8,WF.h+.535,FIELD_PLAN.roofTennis.z,0,shirts[0]);
  // 跑道上的跑步者
  for (let k = 0; k < 24; k++) {
    const side = Math.random() < 0.5 ? 1 : -1;
    const lx = -TRACK.L/2 + Math.random() * TRACK.L;
    const r = TRACK.RI + 1.2 + Math.random() * (TRACK.lane * 4);
    addP(side * r, 0.17, -lx, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }
  const juniorPerson=(x,z,y)=>{
    const p=juniorWorldPoint(x,y+.015,z);
    addP(p.x,p.y,p.z,Math.random()*6.283,shirts[2]);
  };
  for(const [x,z] of [[-80,-102],[-68,-92],[-55,-106],[-45,-98],[-59,-86],[-17,-106]])
    juniorPerson(x,z,JUNIOR_SCHOOL.lowerCourtY);
  juniorPerson(-22,-116,JUNIOR_SCHOOL.upperCourtY);
  for(const [x,z] of [[32,-111],[51,-72]])juniorPerson(x,z,JUNIOR_PLATFORM.roofY);
  // 小礼台前庭
  for (let k = 0; k < 8; k++) {
    addP(45 + Math.random() * 1.1, 0.15, -12 + Math.random() * 24, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }
  // 看台观众使用实际踏面标高，避免修改级数后悬空或陷入台阶。
  [[3, 23], [6, 32], [8, 45], [4, 50], [3, -25], [6, -31], [4, -38]].forEach(([row, z]) => {
    const S = EAST_STAND;
    addP(standWorldPoint(S.front+(row-.5)*S.rowDepth,0,0).x, S.base + row * S.rowRise + 0.02,
      z, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  });
  // 高三教学楼前广场
  for (let k = 0; k < 14; k++) {
    addP(-28 + Math.random() * 20, 0.09, 94 + Math.random() * 8, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }

  const n = people.length;
  const dm = new THREE.Object3D();
  // 双腿
  const legGeo = new THREE.CylinderGeometry(0.062, 0.075, 0.76, 5);
  const legMat = new THREE.MeshLambertMaterial({ color: 0x2b3440 });
  const legsL = new THREE.InstancedMesh(legGeo, legMat, n);
  const legsR = new THREE.InstancedMesh(legGeo, legMat, n);
  // 上身
  const torsoGeo = new THREE.CylinderGeometry(0.15, 0.21, 0.70, 6);
  const torsos = new THREE.InstancedMesh(torsoGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), n);
  // 双臂
  const armGeo = new THREE.CylinderGeometry(0.045, 0.06, 0.55, 5);
  const armsL = new THREE.InstancedMesh(armGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), n);
  const armsR = new THREE.InstancedMesh(armGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), n);
  // 头
  const headGeo = new THREE.SphereGeometry(0.15, 6, 4);
  const heads = new THREE.InstancedMesh(headGeo, new THREE.MeshLambertMaterial({ color: 0xe0b090 }), n);
  // 阴影
  const shGeo = new THREE.PlaneGeometry(1.25, 1.25);
  shGeo.rotateX(-Math.PI / 2);
  const shadows = new THREE.InstancedMesh(
    shGeo,
    new THREE.MeshBasicMaterial({ map: softShadowTex, transparent: true, opacity: 0.30, depthWrite: false }),
    n
  );
  const col = new THREE.Color();
  people.forEach((p, i) => {
    const s = 0.92 + Math.random() * 0.16;
    const ca = Math.cos(p.ry), sa = Math.sin(p.ry);
    // 左右腿
    dm.rotation.set(0, p.ry, 0);
    dm.scale.set(s, s, s);
    dm.position.set(p.x + ca * 0.105, p.y + 0.37 * s, p.z - sa * 0.105);
    dm.updateMatrix();
    legsL.setMatrixAt(i, dm.matrix);
    dm.position.set(p.x - ca * 0.105, p.y + 0.37 * s, p.z + sa * 0.105);
    dm.updateMatrix();
    legsR.setMatrixAt(i, dm.matrix);
    // 躯干
    dm.position.set(p.x, p.y + 1.07 * s, p.z);
    dm.updateMatrix();
    torsos.setMatrixAt(i, dm.matrix);
    col.setHex(p.shirt);
    torsos.setColorAt(i, col);
    // 左右臂
    dm.rotation.set(0, p.ry, 0.22);
    dm.position.set(p.x + ca * 0.20, p.y + 1.16 * s, p.z - sa * 0.20);
    dm.updateMatrix();
    armsL.setMatrixAt(i, dm.matrix);
    armsL.setColorAt(i, col);
    dm.rotation.set(0, p.ry, -0.22);
    dm.position.set(p.x - ca * 0.20, p.y + 1.16 * s, p.z + sa * 0.20);
    dm.updateMatrix();
    armsR.setMatrixAt(i, dm.matrix);
    armsR.setColorAt(i, col);
    // 头
    dm.rotation.set(0, p.ry, 0);
    dm.position.set(p.x, p.y + 1.57 * s, p.z);
    dm.updateMatrix();
    heads.setMatrixAt(i, dm.matrix);
    // 阴影
    dm.position.set(p.x, p.y + 0.012, p.z);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    shadows.setMatrixAt(i, dm.matrix);
  });
  const crowd=new THREE.Group();crowd.name='校园活动人群';crowd.visible=false;scene.add(crowd);
  [legsL, legsR, torsos, armsL, armsR, heads, shadows].forEach(m => {
    m.name='校园人群示意';m.userData.noBatch=true;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    crowd.add(m);
  });
}

/* 路边停车 */
{
  const cars = [
    [-99,82,1],[-99,90,1],[-99,102,1],[-99,112,1],
    [-101,126,0],[-122,124,0],[-150,121,0],[-186,117,0],
    ...[-191.86,-189.16,-186.46,-181.06,-178.36].map(z=>[-25.72,z,0]),
    ...[-29.18,-26.36,-20.74,-17.94].map(x=>[x,-153.81,1])
  ];
  const bodyGeo = new THREE.BoxGeometry(4.2, 0.65, 1.7);
  const cabinGeo = new THREE.BoxGeometry(2.15, 0.55, 1.55);
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8);
  wheelGeo.rotateX(Math.PI / 2);
  const bodies = new THREE.InstancedMesh(bodyGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), cars.length);
  const cabins = new THREE.InstancedMesh(cabinGeo, new THREE.MeshLambertMaterial({ color: 0x3c4a55 }), cars.length);
  const wheels = new THREE.InstancedMesh(wheelGeo, new THREE.MeshLambertMaterial({ color: 0x252a2d }), cars.length * 4);
  const shGeo = new THREE.PlaneGeometry(5.2, 2.6);
  shGeo.rotateX(-Math.PI / 2);
  const carShadows = new THREE.InstancedMesh(
    shGeo,
    new THREE.MeshBasicMaterial({ map: softShadowTex, transparent: true, opacity: 0.3, depthWrite: false }),
    cars.length
  );
  const colors = [0xd8d8d2, 0x3d4a5a, 0x9a3d38, 0x6d7c86, 0xcfc2a0, 0x2f3a45, 0xb8b4aa, 0x4b5d6b];
  const cd = new THREE.Object3D();
  const col = new THREE.Color();
  let wi = 0;
  cars.forEach((c, i) => {
    const ry = c[2] ? Math.PI / 2 : 0;
    cd.position.set(c[0], 0.72, c[1]);
    cd.rotation.set(0, ry, 0);
    cd.scale.set(1, 1, 1);
    cd.updateMatrix();
    bodies.setMatrixAt(i, cd.matrix);
    col.setHex(colors[i % colors.length]);
    bodies.setColorAt(i, col);
    cd.position.set(c[0] - (c[2] ? 0 : 0.25), 1.18, c[1] - (c[2] ? 0.25 : 0));
    cd.updateMatrix();
    cabins.setMatrixAt(i, cd.matrix);
    [[-1.35, -0.82], [1.35, -0.82], [-1.35, 0.82], [1.35, 0.82]].forEach(w => {
      const wx = c[2] ? w[1] : w[0];
      const wz = c[2] ? w[0] : w[1];
      cd.position.set(c[0] + wx, 0.34, c[1] + wz);
      cd.rotation.set(0, ry, 0);
      cd.updateMatrix();
      wheels.setMatrixAt(wi++, cd.matrix);
    });
    cd.position.set(c[0], 0.014, c[1]);
    cd.rotation.set(0, 0, 0);
    cd.updateMatrix();
    carShadows.setMatrixAt(i, cd.matrix);
  });
  [bodies, cabins, wheels, carShadows].forEach(m => {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    scene.add(m);
  });
}

/* 周边常绿树带 */
{
  const spots = [
    // 1 号片 46 秒，笼式球场外的乔木位于弧形树池内，侧路留出净空。
    PRIMARY_APPROACH.world(-30.97,6.31),[-150,42],[-118,44],[71,96],
    [-105,110],[55,140],PRIMARY_APPROACH.smallPitch.point(-21.81,-15.97),[99.7,-96]
  ];
  const n = spots.length;
  const trunk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.18, 0.28, 2.4, 6),
    new THREE.MeshLambertMaterial({ color: 0x5c4632 }),
    n
  );
  trunk.name = '校园周边常绿乔木树干';
  const crownGeo = new THREE.IcosahedronGeometry(1.0, 1);
  const crownMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const cone = new THREE.InstancedMesh(crownGeo, crownMat, n * 2);
  cone.name = '校园周边常绿乔木自然树冠';
  const td = new THREE.Object3D(), tCol = new THREE.Color();
  const cPal = [0x2d5126, 0x385e2e, 0x264620, 0x416834];
  let planted = 0;
  spots.forEach((p, i) => {
    const s = 0.85 + Math.random() * 0.30;
    const dy=PRIMARY_APPROACH.inside(...p)?PRIMARY_APPROACH.grade(PRIMARY_APPROACH.local(...p)[1]):0;
    td.position.set(p[0], 1.2 * s+dy, p[1]);
    td.scale.set(s, s, s);
    td.rotation.set(0, Math.random() * 3, 0);
    td.updateMatrix();
    // 9.mp4 57.53，篮板后能直视底层门窗。这里是直梯落点旁的弯道，原树位会占用跑道。
    // 零件重新连续排号，保留其余树的随机取样和色序。
    if (p[0] === -118 && p[1] === 44) return;
    const slot=planted++;
    trunk.setMatrixAt(slot, td.matrix);
    [[0, 3.7, 0, 2.05, 1.95, 2.05], [-0.35, 5.2, 0.25, 1.50, 1.65, 1.50]].forEach((tier, k) => {
      td.position.set(p[0] + tier[0] * s, tier[1] * s+dy, p[1] + tier[2] * s);
      td.scale.set(tier[3] * s, tier[4] * s, tier[5] * s);
      td.rotation.set(0, i * 1.1 + k, 0);
      td.updateMatrix();
      cone.setMatrixAt(slot * 2 + k, td.matrix);
      tCol.setHex(cPal[(i + k) % cPal.length]);
      cone.setColorAt(slot * 2 + k, tCol);
    });
  });
  trunk.count=planted;cone.count=planted*2;
  [trunk, cone].forEach(m => {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    scene.add(m);
  });
}
