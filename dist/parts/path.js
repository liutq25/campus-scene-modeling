'use strict';

// ---------- src/scene/details.js ----------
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

// ---------- src/scene/west-campus.js ----------
/* 老校区西侧校舍。定位清楚的场馆按外立面和室内正反视角对应，其他按可见轮廓建模。 */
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
  // 对照视频只取各自牌面的局部，楼身、窗口和屋顶使用独立几何。
// 9 号片 59.20 秒，体育馆三字与墙面有空隙。按实拍位置制作字背，
  // 保留本地原片 UV。正面用高分辨率文字遮罩，不将背景窗带印到字与字之间。
  function facadePrint(parent,key,title,x,y,z,w,h,yaw=0){
    const vertical=key==='hallL'||key==='hallR',name=key==='hallName'||key==='library',library=key==='library';
    const labels={hallL:'人人追求成功',hallR:'天天探究学习',hallBand:'富强 民主 文明 和谐 自由 平等 公正 法治 爱国 敬业 诚信 友善',hallName:'体育馆',library:'图书馆'};
    const letters=Array.from(labels[key]),band=key==='hallBand';
    const size=vertical?[256,960]:band?[2048,128]:[896,192];
    const fallback=makeTex(library?768:16,library?256:16,(c,a,b)=>{
      c.fillStyle=library?'#993728':name?'#996131':'#7e292b';c.fillRect(0,0,a,b);
      if(library){
        c.font='bold 151px "KaiTi",serif';c.fillStyle='#e7bc6d';c.textAlign='center';c.textBaseline='middle';
        letters.forEach((k,i)=>c.fillText(k,a*(i+.5)/3,b*.5));
      }
    });
    const photo=filmSurface(key,fallback);
    const ink=makeTex(...size,(c,a,b)=>{
      c.clearRect(0,0,a,b);c.textAlign='center';c.textBaseline='middle';
      const fg=c.createLinearGradient(0,0,0,b);
      for(const [k,col] of (name?[[0,'#fff1b0'],[.4,'#f2c66e'],[.57,'#ffe8a7'],[1,'#bd8235']]:
        [[0,'#ac3238'],[1,'#882127']]))fg.addColorStop(k,col);
      c.fillStyle=fg;c.strokeStyle=name?'#95622d':'#681920';
      c.lineWidth=name?5:2;c.lineJoin='round';
      c.font='bold '+(vertical?139:band?54:library?142:175)+'px "Microsoft YaHei","SimHei",sans-serif';
      letters.forEach((k,i)=>{
        const u=vertical?a/2:a*(i+.5)/letters.length,v=vertical?b*(i+.538)/letters.length:b*.539;
        c.save();c.translate(u,v);
        c.scale(vertical?1.132:library?1.267:name?1.16:1,band?1.71:1);
        c.strokeText(k,0,0);c.fillText(k,0,0);c.restore();
      });
    });
    ink.name='前坪立体字正面·'+key;ink.anisotropy=Math.min(8,maxAniso);
    const coat=new THREE.MeshBasicMaterial({map:ink,alphaTest:.327,side:THREE.DoubleSide,toneMapped:false});
    const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),coat);
    face.name=title+'正面';face.position.set(x,y,z+(name?.095:.059));face.userData.noCollision=true;
    // 只在字的笔画内保留背衬，按扫描线合并连续区段。每个题字只提交一张网格。
    const scan=document.createElement('canvas');
    const nx=scan.width=vertical?54:band?1116:284,ny=scan.height=vertical?256:band?54:61;
    const ctx=scan.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(ink.image,0,0,nx,ny);
    const a=ctx.getImageData(0,0,nx,ny).data;
    const pos=[],tex=[],ix=[];
    function rect(left,right,j){
      const o=pos.length/3;
      for(const [u,v] of [[left,j+1],[right,j+1],[right,j],[left,j]]){
        pos.push(w*(u/nx-.5),h*(.5-v/ny),0);tex.push(u/nx,1-v/ny);
      }
      ix.push(o,o+1,o+2,o+2,o+3,o);
    }
    for(let j=0;j<ny;j++){
      let start=-1;
      for(let i=0;i<=nx;i++){
        if(i<nx&&a[4*(i+j*nx)+3]>95){if(start<0)start=i;}
        else if(start>=0){rect(start,i,j);start=-1;}
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
    g.setIndex(ix);g.computeVertexNormals();
    const backing=new THREE.Mesh(g,photo);photo.side=THREE.DoubleSide;photo.color.setHex(0x9f887c);
    backing.position.set(x,y,z);backing.name=title;backing.userData.noCollision=true;parent.add(backing,face);
  }
// 1 号片 12.77、11 号片 3.47 秒。两端各一片蓝色羽毛球场，中央横排三个篮球场。
  {
    const g=blockAt('西侧小运动场',-124,0,0);
    g.position.y=CAMPUS_PLAN.primary.surface-.09;
    const field=makeRecipe(1280,2304,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/48,h/88);
      c.fillStyle='#a44340';c.fillRect(-24,-44,48,88);
      const oval=r=>{
        c.beginPath();c.moveTo(-r,-20);c.arc(0,-20,r,Math.PI,2*Math.PI);
        c.lineTo(r,20);c.arc(0,20,r,0,Math.PI);c.closePath();
      };
      const color=c.createLinearGradient(-22,-41,24,43);
      color.addColorStop(0,'#2c986f');color.addColorStop(.46,'#279467');color.addColorStop(1,'#25836b');
      c.fillStyle=color;oval(18);c.fill();
      c.strokeStyle='rgba(243,225,203,.78)';c.lineWidth=.053;
      for(let k=0;k<=5;k++){oval(18+k*1.16);c.stroke();}
      for(const z of [-17,0,17]){
        c.save();c.translate(0,z);c.rotate(Math.PI/2);
        paintBasketCourt(c,0,0,14.76,28,'#235b9f');
        c.fillStyle='#b83440';c.beginPath();c.arc(0,0,1.749,0,Math.PI*2);c.fill();
        c.fillStyle='rgba(249,244,232,.85)';c.fillRect(-1.762,-.028,3.524,.056);
        c.restore();
      }
      for(const z of [-29.56,29.56]){
        c.save();c.translate(0,z);
        c.fillStyle='#245d99';c.fillRect(-7.05,-3.49,14.10,6.98);
        c.strokeStyle='#e5e8e3';c.lineWidth=.045;
        c.strokeRect(-6.7,-3.05,13.4,6.10);
        c.strokeRect(-6.7,-2.59,13.4,5.18);
        c.beginPath();c.moveTo(0,-3.05);c.lineTo(0,3.05);
        for(const s of [-1,1]){
          for(const x of [1.98,5.94]){c.moveTo(s*x,-3.05);c.lineTo(s*x,3.05);}
          c.moveTo(s*1.98,0);c.lineTo(s*6.7,0);
        }
        c.stroke();c.restore();
      }
      // 接缝和刷漆的轻微色差。局部种子保持校园其他部分的随机序列。
      let state=381531;
      const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
      c.fillStyle='rgba(32,42,51,.072)';
      for(let x=-21.5;x<23;x+=3.58)c.fillRect(x,-43,.027,86);
      for(let i=0;i<11555;i++){
        c.fillStyle=i%4?'rgba(18,37,22,.061)':'rgba(231,219,211,.072)';
        c.fillRect(48*next()-24,88*next()-44,.026+.034*next(),.064);
      }
      for(const z of [-17,0,17])for(const s of [-1,1]){
        const x=s*14.7,d=c.createRadialGradient(x,z,.041,x,z,.56);
        d.addColorStop(0,'rgba(17,24,33,.46)');d.addColorStop(1,'rgba(22,32,42,0)');
        c.fillStyle=d;c.fillRect(x-.56,z-.56,1.12,1.12);
      }
    });
    const geo=new THREE.ShapeGeometry(new THREE.Shape(stadiumPts(40,24,64)));
    geo.rotateX(-Math.PI/2);geo.rotateY(Math.PI/2);
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/48,.5-p.getZ(i)/88);
    const finish=new THREE.MeshPhongMaterial({map:field,shininess:13,specular:0x292822});
    finish.userData.campusSurfaceHint='paint';
    const court=new THREE.Mesh(geo,finish);
    court.position.y=.09;court.name='西侧小运动场面层';g.add(court);
    const blue=paint(0x247a9b),edge=paint(0x275958),plastic=paint(0x297e78);
    const acrylic=new THREE.MeshLambertMaterial({color:0x9abbc3,transparent:true,opacity:.26,depthWrite:false});
    acrylic.userData.campusSurfaceHint='glass';
    const hoop=new THREE.TorusGeometry(.225,.019,7,28);
    const base=new THREE.CylinderGeometry(.166,.199,.142,16);
    const cloth=courtNet.mat.clone();cloth.color.setHex(0xe3ddc7);
    const thin=(name,x,y,z,w,h,d,m)=>campusBox(g,name,x,y,z,w,h,d,m);
    for(const z of [-17,0,17])for(const s of [-1,1]){
      // 板面朝场内，拉索在背面。10 号片和 11 号片均能看见蓝色弯头和绿色软包。
      const mount=new THREE.Mesh(base,blue);mount.name='小场篮架地脚';mount.position.set(s*14.7,.161,z);g.add(mount);
      thin('小场篮架立柱',s*14.7,1.582,z,.186,3.007,.186,blue);
      campusBeam(g,'小场篮架蓝弯头',[s*14.70,3.015,z],[s*14.37,3.341,z],.19,blue);
      thin('小场篮架横臂',s*13.628,3.34,z,1.638,.14,.14,blue);
      thin('小场篮板',s*12.8,3.51,z,.046,1.05,1.8,acrylic);
      thin('小场背板青绿底边',s*12.8,3.011,z,.091,.091,1.819,plastic);
      thin('小场背板顶框',s*12.8,4.037,z,.052,.032,1.827,edge);
      for(const side of [-1,1]){
        campusBeam(g,'小场蓝架背索',[s*13.95,3.356,z],[s*12.86,4.013,z+side*.863],.038,edge);
        thin('小场背板侧框',s*12.8,3.516,z+side*.887,.054,1.058,.034,edge);
        thin('小场篮板内竖线',s*12.77,3.399,z+side*.286,.018,.435,.035,white);
        thin('小场篮板内横线',s*12.77,3.399+side*.204,z,.018,.036,.604,white);
      }
      thin('小场篮圈钢托',s*12.72,3.134,z,.183,.071,.162,coping);
      const rim=new THREE.Mesh(hoop,coping);rim.name='小场红色篮圈';rim.position.set(s*12.44,3.14,z);rim.rotation.x=Math.PI/2;g.add(rim);
      const net=new THREE.Mesh(courtNet.geo,cloth);net.name='小场篮网';net.position.copy(rim.position);net.position.y-=.208;net.userData.noCollision=true;g.add(net);
    }
    batchStaticBoxes(g);
  }
  // 1 号片 0、47.77–49.50 秒和 8 号片 42.08、56.08 秒。正面和屋面共用标尺。
  {
    const A=PRIMARY_APPROACH,H=A.gym,mid=H.depth/2;
    const [gx,gz]=A.world(0,-mid);
    const g=blockAt('西北浅色大屋面场馆',gx,gz,7.3);
    g.userData.measurement={...H,estimated:true};
    const sides=new THREE.MeshLambertMaterial({map:campusWindows(3,12)});
    const ends=new THREE.MeshLambertMaterial({map:campusWindows(3,6)});
    const tile=paint(0xbc664d),face=paint(0xe2d4bc),beam=paint(0xcbb8a3),windowBar=paint(0xc4c3b6);
    const dark=paint(0x302d2e),recess=paint(0x5b5956),glass=paint(0x58717b),brass=paint(0xca9d54);
    const body=(n,x,y,z,w,h,d,m)=>campusBox(g,n,x,y,z,w,h,d,m);
    body('场馆后端窗墙',mid-.137,6.74,0,.274,13.48,41.08,[ends,stone,roof,stone,stone,stone]);
    for(const s of [-1,1]){
      body('场馆侧面长窗墙',0,6.74,s*20.393,H.depth,13.48,.294,[stone,stone,roof,stone,sides,sides]);
    }
    body('场馆围边檐口',0,13.48,0,H.depth+.55,.57,41.76,white);
    campusGable(g,'场馆通长双坡屋面',.17,0,44.1,40.98,13.76,3.12,paint(0xb6c0c3));
    for(const s of [-1,1]){
      body('大屋面场馆朱红色端部平台',s*25.08,13.87,0,5.79,.17,40.94,tile);
      body('大屋面场馆红瓦短檐',0,12.98,s*20.48,44.45,.48,1.46,tile);
      body('屋脊端头防水边',s*22.18,13.93,0,.17,.27,41.32,stone);
      body('长窗上沿遮阳板',0,9.42,s*20.64,51,.33,1.44,stone);
      // 靠门一端的隐蔽构件只留屋顶出挑，避免窗塔实体穿入门廊。
      for(const z of [-17.89,-5.97,5.97,17.89])body('两翼竖向窗塔',s*26.08,s<0?13.776:7.18,z,3.36,s<0?1.168:14.36,4.33,white);
      for(let x=-21;x<=21;x+=6)body('场馆外墙竖肋',x,6.54,s*20.54,.51,13.08,.5,white);
      for(let i=0;i<=40;i++){
        const x=-21.85+i*1.10;
        campusBeam(g,'场馆采光顶压条',[x,13.785,20.49*s],[x,16.91,0],.059,white);
      }
    }
    body('场馆屋脊防水瓦',.17,16.92,0,44.24,.11,.46,stone);
    const front=new THREE.Group();front.name='西侧体育馆临广场立面';
    front.position.set(-mid,0,0);front.rotation.y=-Math.PI/2;g.add(front);
    const wall=(name,x,y,z,w,h,d,m)=>campusBox(front,name,x,y,z,w,h,d,m);
    const trim=(name,x,y,z,w,h,d,m)=>{
      const o=wall(name,x,y,z,w,h,d,m);o.userData.noCollision=true;return o;
    };
    const stoneTop=paint(0xb7a995),ledge=paint(0x484649),earth=paint(0x625646);
    const darkGlass=paint(0x29383b);
    const w=H.width/2,h=H.eaves,f=H.face,t=H.stepY,b=H.foot,d=H.top;
    const half=H.stairWidth/2,run=(b-d)/H.steps;
    // 校庆正面和从舞台回拍的镜头。楼梯、侧看台和台口按同一馆宽估算，活动席不常设。
    // 入口到内场之间是浅色门厅，双柱后能看到宣传栏，门扇退在开口两侧。
    const oak=paint(0x8c5041),mahogany=paint(0x643933),soffit=paint(0xb6aba7);
    const wine=paint(0x842837),plum=paint(0x51192c),leather=paint(0x9a353a),silverRail=paint(0xb8b9b6);
    const coal=paint(0x242123),off=paint(0x343033),canvas=paint(0xbec3c3);
    const shade=new THREE.MeshLambertMaterial({color:0xf5eddc,emissive:0x807c72});
    // 室内浅色反射与座椅色分开处理，窗外和原有广场共用材质保持不变。
    const insideLight=(m,color,k,kind='paint')=>{
      m.emissive.setHex(color);m.emissiveIntensity=k;m.userData.campusSurfaceHint=kind;
      return m;
    };
    for(const [m,e,k]of [[wine,0x801f27,.38],[leather,0x9b3c41,.42],[plum,0x5c1528,.25],
        [mahogany,0x5a2c24,.42],[oak,0x855139,.41],[canvas,0x807976,.53],
        [soffit,0x615f5d,.46],[silverRail,0x797a7b,.55],[coal,0x231f1f,.65],[off,0x2b2929,.49]]){
      insideLight(m,e,k,m===silverRail?'metal':'paint');
    }
    const tread=insideLight(paint(0xb8b6ac),0x756963,.38,'concrete');
    const pane=insideLight(paint(0xe6dac6),0x756e60,.42);
    insideLight(shade,0xe4d6c1,.72);
    const beamIn=(n,a,b,d,m)=>{const o=campusBeam(front,n,a,b,d,m);o.userData.noCollision=true;};
    wall('体育馆背衬墙',0,(h+5.8)/2,.214,H.width-.32,h-5.8,.424,face);
    wall('馆内前廊压顶',0,5.92,-1.72,15.86,.258,4.89,face);
    wall('馆内展廊上楣',0,4.824,-3.944,15.82,2.026,.398,face);
    wall('体育馆首层基台',0,t*.5,-27.615,40.90,t,55.89,stoneTop);
    wall('馆门深色门头',0,3.943,-3.84,5.82,.283,.521,mahogany);
    wall('馆门上方采光带',0,4.739,-3.663,5.559,1.182,.20,darkGlass);
    for(let k=-4;k<=4;k++)trim('馆门上方银色分格',k*.681,4.727,-3.523,.043,1.18,.058,white);
    for(let j=-8;j<=8;j++)trim('馆前挑檐纵向线脚',j*1.218,5.72,2.376,.082,.116,3.413,white);
    // 展板仅画版式，不移植照片、学生姓名或活动日期。
    const notice=new THREE.MeshLambertMaterial({map:makeRecipe(1024,448,(ctx,W,H)=>{
      ctx.fillStyle='#e0dfd8';ctx.fillRect(0,0,W,H);
      for(let i=0;i<3;i++){
        const x=23+i*331;
        ctx.strokeStyle='#a99e8f';ctx.lineWidth=2;ctx.strokeRect(x,21,311,404);
        ctx.fillStyle='#782b22';ctx.fillRect(x+24,50,164,8);
        for(let j=0;j<20;j++){
          ctx.fillStyle='#85847e';
          const w=(j%5===4?155:242)+(i*15+j*47)%36;
          ctx.fillRect(x+24,85+j*16,w,3.3);
          if(i===1&&j%5===4){ctx.fillStyle='#657883';ctx.fillRect(x+185,28+j*16,107,62);}
        }
      }
    })});
    insideLight(notice,0x6e6c67,.40);
    for(const s of [-1,1]){
      wall('馆口两侧实墙',s*14.285,2.90,.214,12.91,5.8,.424,face);
      wall('展廊侧墙',s*7.929,(t+5.80)/2,-2.106,.212,5.80-t,4.349,face);
      wall('展廊门侧墙',s*11.49,(t+5.80)/2,-3.944,17.57,5.80-t,.398,face);
      wall('展廊红框布告栏',s*5.38,t+1.633,-3.681,4.203,1.92,.204,coping);
      trim('馆前展板金属边',s*5.38,t+1.633,-3.563,4.032,1.814,.071,brass);
      const sheet=new THREE.Mesh(new THREE.PlaneGeometry(3.965,1.73),notice);
      sheet.name='馆前展板分栏';sheet.position.set(s*5.38,t+1.633,-3.52);sheet.userData.noCollision=true;front.add(sheet);
      wall('馆门门套',s*2.689,t+1.196,-3.951,.144,2.392,.565,mahogany);
      wall('体育馆内开双门',s*2.607,t+1.125,-5.014,.096,2.25,1.661,oak);
      trim('门内通长玻璃',s*2.547,t+1.407,-5.026,.042,1.197,1.367,darkGlass);
      trim('馆门黄铜拉手',s*2.474,t+1.07,-5.67,.069,.511,.061,brass);
      for(const x of [1.7,5.978])for(const z of [-2.73,-.836])trim('展廊嵌灯',s*x,5.785,z,.296,.043,.295,shade);
    }
    // 从浅灰条形通道过渡到拼木地面。两侧通道与木地面等高。
    function hallSurface(name,wood,scaleX,scaleY){
      const map=makeRecipe(768,768,(ctx,w,h)=>{
        let seed=7395;
        const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
        const cols=wood?22:6,rows=wood?4:6,cw=w/cols,rh=h/rows;
        ctx.fillStyle=wood?'#7e4c32':'#9c9086';ctx.fillRect(0,0,w,h);
        const c=wood?[177,116,72]:[187,178,164];
        for(let i=0;i<cols;i++)for(let j=-1;j<rows;j++){
          const x=cw*i,y=rh*(j+(i*7%4)/4),m=(rand()-.5)*(wood?32:11);
          ctx.fillStyle='rgb('+c.map(k=>Math.round(k+m)).join(',')+')';
          ctx.fillRect(x+.484,y+.441,cw-.968,rh-.882);
          for(let k=0;k<46;k++){
            ctx.fillStyle=k%3?'rgba(65,42,32,.053)':'rgba(255,232,196,.068)';
            ctx.fillRect(x+cw*rand(),y+rh*rand(),1.33,wood?48*rand():1.56);
          }
        }
      });
      map.name=name;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(scaleX,scaleY);
      const mat=new THREE.MeshPhongMaterial({map,shininess:wood?29:13,specular:wood?0x35251b:0x151715});
      mat.userData.campusSurfaceHint=wood?'wood':'tile';
      return mat;
    }
    const paving=hallSurface('馆内浅灰大砖',false,10,11);
    const parquet=hallSurface('馆内拼木板',true,6,6);
    insideLight(paving,0x786e62,.38);insideLight(parquet,0x885938,.25,'wood');
    trim('内场浅灰横纵通道',0,t-.009,-21.989,40.38,.023,39.22,paving);
    trim('中央拼木地面',0,t-.005,-25.864,17.741,.024,25.183,parquet);
    // 2019 年元旦花絮 30–33、60–70 秒，2021 年演讲片 194 秒。
    // 两翼各十排通长木座，两个小踏步对应一排。馆门侧收口在部分镜头中被遮挡，按台侧估算。
    const rose=insideLight(paint(0xc48e92),0xb58789,.52);
    const stairStone=insideLight(paint(0xe6e4de),0xd4d5d1,.55,'concrete');
    const brassPlate=insideLight(paint(0xe8be68),0xe6bd6a,.61,'metal');
    const lip=insideLight(paint(0xb1623d),0x9f522f,.49,'wood');
    const arm=insideLight(paint(0xe2d4ba),0xe2c599,.59,'metal');
    const benchMap=makeRecipe(2048,128,(ctx,w,h)=>{
      const gradient=ctx.createLinearGradient(0,0,0,h);
      gradient.addColorStop(0,'#512321');gradient.addColorStop(.37,'#743025');
      gradient.addColorStop(1,'#8b4232');ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
      let seed=791;
      const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      for(let i=0;i<840;i++){
        const x=rand()*w-149,y=rand()*h;
        ctx.lineWidth=.48+rand();ctx.beginPath();ctx.moveTo(x,y);
        ctx.bezierCurveTo(x+67,y+rand()*4,x+114,y-rand()*4,x+38+rand()*220,y);
        ctx.strokeStyle=i%3?'rgba(40,10,8,.086)':'rgba(237,173,111,.095)';ctx.stroke();
      }
      for(let i=0;i<8;i++){
        ctx.fillStyle='#3d1914';ctx.fillRect(i*w/8,0,1.07,h);
        ctx.fillStyle='rgba(255,230,202,.15)';ctx.fillRect(i*w/8+1.1,0,1.17,h);
      }
    });
    benchMap.name='长座纵向木纹';
    const benchWood=insideLight(new THREE.MeshPhongMaterial({map:benchMap,specular:0x6e4235,shininess:32}),0x8c382e,.49,'wood');
    const rows=10,runSeat=.668,stepY=.18,topSeat=2*rows*stepY;
    const seatFront=11.97,seatBack=seatFront+rows*runSeat;
    const zHead=-14.37,zTail=-37.51,spanSeat=zHead-zTail-1.84,seatZ=(zHead+zTail)/2;
    // 舞台回望时，两边浅墙上各有一处弧形外挑小台，底面带短肋。
    function sideGallery(s){
      const z=-24.188,y=10.578,r=1.333,x=s*20.023;
      const floor=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.116,32,1,false,s>0?Math.PI:0,Math.PI),arm);
      floor.name='馆内高位半圆小台';floor.position.set(x,y,z);floor.userData.noCollision=true;front.add(floor);
      trim('小台内侧浅门框',s*19.937,y+1.142,z,.171,2.262,1.481,soffit);
      trim('小台浅色门面',s*19.829,y+1.083,z,.054,2.10,1.278,pane);
      const arc=(j,h)=>[x-s*r*Math.sin(Math.PI*j/20),y+h,z+r*Math.cos(Math.PI*j/20)];
      for(let j=0;j<20;j++){
        for(const h of [.092,.41,1.102])beamIn('高位小台弧扶手',arc(j,h),arc(j+1,h),.045,arm);
      }
      for(let j=0;j<=20;j++)beamIn('高位小台竖杆',arc(j,0),arc(j,1.104),j%5?.026:.057,arm);
      for(let j=2;j<20;j+=4)beamIn('高位小台底面短肋',[x,y-.079,z],arc(j,-.079),.059,arm);
    }
    for(const s of [-1,1]){
      const lower=s*20.134;
      wall('馆内藕色吸音墙',lower,5.114,-23.09,.224,8.30,37.659,rose);
      wall('馆内上部浅色墙',lower,11.181,-23.09,.222,3.995,37.659,face);
      trim('馆内侧墙分色线',s*19.963,9.183,-23.092,.151,.092,37.67,oak);
      trim('馆内侧墙腰线',s*19.921,8.078,-23.093,.222,.106,37.67,mahogany);
      sideGallery(s);
      // 台边两扇门分属垂直的两面墙，后看台的门落在上层平台内。
      for(const [z,y,wide] of [[-39.887,t,1.85],[-12.602,7.011,1.174]]){
        trim('侧看台尽端木门框',s*19.936,y+1.227,z,.197,2.454,wide+.197,mahogany);
        trim('侧看台尽端木门',s*19.812,y+1.157,z,.065,2.314,wide,z<-30?mahogany:oak);
        trim('侧看台尽端门把',s*19.736,y+1.019,z+wide*.379,.086,.231,.043,brass);
      }
      for(let j=0;j<4;j++){
        const z=-16.841-5.886*j;
        trim('馆内侧墙深红肋',s*19.926,7.086,z,.205,4.203,.828,mahogany);
        trim('馆内侧肋浅金面',s*19.812,7.08,z,.041,2.263,.646,brassPlate);
        for(const ht of [5.601,8.708])for(let i=-4;i<=4;i++)
          trim('看台侧肋细木格',s*19.818,ht+i*.065,z,.029,.029,.763,oak);
        for(let j=-1;j<=1;j++){
          const v=z+.236*j;
          trim('看台竖牌栏线',s*19.788,6.918,v,.012,1.329,.018,brass);
        }
        trim('看台竖牌上栏',s*19.784,7.773,z,.014,.225,.439,oak);
      }
      for(const z of [-18.186,-31.464]){
        trim('侧墙射灯挂轨',s*19.633,10.836,z,.087,.063,2.859,arm);
        for(const k of [-1,1])trim('侧墙射灯支架',s*19.838,10.852,z+k*1.247,.414,.065,.077,arm);
        for(let i=-1.5;i<2;i++){
          const v=z+.72*i;
          trim('侧墙斜照灯',s*19.571,10.577,v,.236,.436,.258,coal).rotation.z=-s*.66;
          trim('侧墙斜照灯罩',s*19.422,10.39,v,.217,.061,.217,shade).rotation.z=-s*.66;
        }
      }
      for(let i=0;i<rows;i++){
        const x=seatFront+i*runSeat,rise=(i+1)*stepY*2;
        // 木包面比毗邻的白色阶道高一层板厚。坐面与台基均按实体参加碰撞。
        const ht=rise+.055;
        wall('内场阶梯看台',s*(x+runSeat/2),t+ht/2,seatZ,runSeat,ht,spanSeat,benchWood);
        trim('看台长木座板',s*(x+runSeat/2-.009),t+ht-.022,seatZ,runSeat+.021,.048,spanSeat+.012,mahogany);
        const edge=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,spanSeat+.019,12),lip);
        edge.rotation.x=Math.PI/2;edge.name='长座磨圆前沿';edge.userData.noCollision=true;
        edge.position.set(s*(x-.018),t+ht-.013,seatZ);front.add(edge);
        for(const z of [zHead,zTail])for(let j=0;j<2;j++){
          const high=rise-(1-j)*stepY,u=s*(x+(.25+.5*j)*runSeat);
          wall('内场看台短阶',u,t+high/2,z,runSeat*.5+.001,high,1.84,stairStone).userData.flightTread=true;
          trim('看台短阶防滑线',u-s*.135,t+high+.001,z,.022,.003,1.827,tread);
        }
      }
      wall('两翼看台高位通道',s*(seatBack+.704),t+topSeat/2,seatZ,1.409,topSeat,zHead-zTail+1.84,stairStone);
      for(const z of [-13.491,-38.409]){
        for(let i=0;i<rows;i++){
          const u=s*(seatFront+(i+.5)*runSeat),rise=(i+1)*stepY*2;
          wall('看台端部竖栏',u,t+rise+.501,z,.044,1.012,.047,silverRail);
        }
        for(const dy of [.46,.753,1.047]){
          beamIn('看台端部斜栏',[seatFront*s,t+dy+stepY,z],[(seatBack-runSeat/2)*s,t+dy+topSeat,z],.053,silverRail);
          wall('看台端部水平栏',s*19.125,t+topSeat+dy,z,1.698,.052,.063,silverRail);
        }
        wall('看台端部护角',19.928*s,t+topSeat+.527,z,.068,1.078,.083,silverRail);
      }
    }
    // 2019 年元旦花絮 125 秒、2021 年演讲赛 194 秒、2025 年大会 48 秒。
    // 中部是一整条台沿。两端的深色小梯从侧面向内上行，卷幕收在音箱外的横盒中。
    // 阶数和层高按约一米的台基估算。活动桌椅、会标与横幅不常设。
    const stage=t+.99;
    const liner=insideLight(paint(0xb4848c),0xb1848c,.51);
    const casing=insideLight(paint(0xe4d8c8),0xa89b8a,.48,'metal');
    const darkTimber=insideLight(paint(0x5c3a33),0x5a3730,.39,'wood');
    wall('舞台主台面',0,(t+stage)*.5,-45.781,22.08,.99,9.333,oak);
    wall('台口整幅前台',0,(t+stage)*.5,-40.291,19.90,.99,1.652,darkTimber);
    trim('前台木质包边',0,stage-.06,-39.45,19.917,.113,.041,mahogany);
    trim('前台磨亮圆口',0,stage-.019,-39.425,19.93,.039,.023,oak);
    trim('前台底边踢脚',0,t+.071,-39.448,19.917,.142,.042,darkTimber);
    trim('前台连铺木板',0,stage-.013,-40.281,19.891,.034,1.634,parquet);
    wall('舞台背面',0,7.319,-50.421,40.56,11.732,.292,coal);
    trim('舞台浅木面',0,stage-.012,-45.776,21.971,.032,9.337,parquet);
    trim('台口上方深色墙',0,11.912,-41.921,40.35,2.611,.456,liner);
    trim('台口上方横框',0,10.911,-41.522,22.104,.941,.787,mahogany);
    for(let i=-39;i<=39;i++){
      trim('台口横幔褶边',i*.255,9.779,-42.169,.149,1.41,.102,wine);
    }
    trim('台内红帷横幔',0,9.778,-42.365,20.683,1.425,.291,plum);
    trim('台内灯屏外沿',0,5.909,-49.044,16.152,6.451,.19,off);
    wall('台内空白主屏',0,5.919,-48.911,15.836,6.079,.161,canvas);
    for(const s of [-1,1]){
      const z=-40.291;
      for(let i=0;i<6;i++){
        const height=(i+1)*.165,x=s*(9.95+.348*(5.5-i));
        const step=wall('台口两端木短阶',x,t+height*.5,z,.349,height,1.652,darkTimber);
        step.userData.flightTread=true;
        trim('台侧短阶深色木盖',x,t+height-.012,z,.362,.029,1.652,mahogany);
        trim('短阶前缘铜条',x+s*.144,t+height+.003,z,.023,.004,1.633,oak);
      }
      // 三角形侧帮顺着真实六级台阶收头，不越过最上一级。
      const edge=new THREE.Shape();
      edge.moveTo(s*9.95,t+.002);edge.lineTo(s*12.035,t+.002);
      edge.lineTo(s*9.95,t+.961);edge.closePath();
      const fascia=new THREE.Mesh(new THREE.ExtrudeGeometry(edge,{depth:.033,bevelEnabled:false}),darkTimber);
      fascia.name='台侧短阶三角帮';fascia.position.z=-39.467;
      fascia.userData.noCollision=true;front.add(fascia);
    }
    for(const s of [-1,1]){
      wall('舞台侧内隔墙',s*11.026,7.139,-45.963,.29,11.44,8.692,mahogany);
      wall('舞台两侧木墙',s*15.593,7.2,-41.932,9.257,11.93,.486,oak);
      wall('舞台两侧深色竖框',s*10.425,6.303,-41.507,1.339,9.521,.79,mahogany);
      const x=s*15.148;
      trim('台口侧墙卷幕盒',x,7.374,-41.556,4.031,.162,.203,casing);
      trim('台口卷幕下口',x,7.284,-41.582,3.924,.058,.119,ledge);
      for(const z of [-1,1])trim('台口卷幕托耳',x+z*2.003,7.389,-41.601,.094,.212,.301,silverRail);
      for(let i=0;i<7;i++){
        const u=s*(11.79+i*1.267);
        for(const [a,b] of [[1.54,3.498],[3.498,4.041],[4.041,6.108],[6.108,8.836],[8.836,10.84]]){
          trim('台口墙面拼板',u,(a+b)/2,-41.675,1.256,b-a-.019,.069,liner);
        }
      }
      // 舞台侧门的室内空间在镜头外。本侧只留闭合门扇及内侧门框。
      trim('台口墙侧木门外框',s*18.946,t+1.227,-41.594,1.459,2.454,.143,mahogany);
      trim('台口墙侧深色木门',s*18.946,t+1.131,-41.509,1.247,2.262,.069,darkTimber);
      trim('台口墙侧门把',s*18.52,t+.945,-41.445,.173,.048,.082,brass);
      for(let i=0;i<5;i++){
        const u=s*(11.648-.017*i),y=9.549-.615*i,z=-41.213-.019*i+.014*i*i;
        trim('台口扩音箱',u,y,z,.777,.608,.747,coal).rotation.x=i*.06;
        trim('台口音箱面网',u,y-.029*i,z+.375,.713,.571,.025,off).rotation.x=i*.06;
      }
      for(let i=0;i<14;i++){
        const x=7.968+.203*i;
        wall('舞台侧绒幕',s*x,6.49,-42.62+.127*Math.sin(i*1.891),.256,7.973,.473,i%2?plum:wine).rotation.z=s*.041;
      }
      for(let j=0;j<3;j++)wall('舞台侧翼黑幕',s*9.487,6.12,-44.09-j*2.006,3.387,7.357,.274,coal);
    }
    // 屏幕和两翼外不留穿出建筑的窄缝。
    wall('台内后壁',0,6.692,-49.447,20.889,8.358,.436,coal);
    // 主席台回看有两层看台。下层中部和两侧均有通道，保留灰色走道和三角形梁托。
    wall('后看台楼板',0,6.687,-8.574,40.37,.648,9.154,mahogany);
    wall('后看台内侧墙',0,9.622,-3.976,40.42,6.856,.349,oak);
    trim('后看台白格天花',0,6.294,-8.594,40.29,.139,9.047,soffit);
    for(let i=-16;i<=16;i++)for(let j=0;j<7;j++)if((i+j)%2===0)
      trim('后看台天花光格',i*1.187,6.213,-4.945-j*1.177,.777,.039,.777,pane);
    for(const side of [-1,1]){
      for(const x of [7.746,15.696]){
        wall('内场后看台支柱',side*x,3.938,-12.262,.553,4.887,.583,oak);
        for(const dir of [-1,1])beamIn('后看台柱头斜撑',[side*x,5.32,-12.26],[side*x+dir*1.081,6.34,-12.26],.373,white);
      }
      for(const [x,wid]of [[5.771,5.898],[14.87,10.113]])for(let i=0;i<7;i++){
        const ht=.347*(i+1),z=-9.913+.835*i;
        wall('门洞两侧后看台',side*x,t+.5*ht,z,wid,ht,.835,mahogany);
        wall('后看台酒红色椅背',side*x,t+ht+.605,z+.249,wid-.068,.583,.11,wine);
        wall('后看台酒红色座垫',side*x,t+ht+.365,z-.045,wid-.092,.11,.482,leather);
      }
    }
    for(let i=0;i<8;i++){
      const ht=.371*(i+1),z=-11.594+i*.936;
      wall('后看台上层梯座',0,7.011+.5*ht,z,40.118,ht,.936,mahogany);
      trim('后看台上层酒红座',0,7.011+ht+.375,z,39.838,.103,.553,leather);
      trim('后看台上层椅背',0,7.011+ht+.571,z+.317,39.839,.666,.123,wine);
      for(let k=-33;k<=33;k++)
        trim('上层椅背分格',k*.586,7.011+ht+.615,z+.243,.019,.54,.057,plum);
    }
    for(let k=-96;k<=96;k++)trim('后看台钢栏竖杆',k*.208,7.536,-13.05,.031,1.035,.034,silverRail);
    for(const y of [7.102,7.346,8.028])wall('后看台不锈钢横栏',0,y,-13.059,40.174,.044,.061,silverRail);
    // 浅灰三角钢桁架和台口灯排，保持场内净高。
    for(let j=0;j<6;j++){
      const z=-14.35-j*5.412;
      for(const y of [11.763,13.034])trim('馆内钢桁架横梁',0,y,z,40.312,.106,.128,white);
      for(let k=0;k<30;k++){
        const y=k%2?13.031:11.77;
        beamIn('馆内三角桁架',[-19.96+1.33*k,y,z],[-19.96+1.33*(k+1),24.801-y,z],.081,white);
      }
      for(let k=-4;k<=4;k++){
        const x=4.287*k;
        if(j<5)trim('场馆屋架系杆',x,13.034,z-2.706,.092,.082,5.43,white);
        trim('馆内吊灯背板',x,11.609,z,.523,.214,.654,soffit);
        trim('馆内吊灯散光面',x,11.494,z,.468,.041,.615,shade);
      }
    }
    // 从内场望向台口可见八只中灯和两翼各三只斜灯。台内另有一排。
    trim('台口灯排吊轨',0,11.285,-38.89,21.387,.084,.089,arm);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*6.144;
      trim('台灯吊杆',x,11.54,-38.89,.048,.58,.048,arm);
      beamIn('台灯吊架',[x,11.763,-36.00],[x,11.283,-38.884],.055,arm);
    }
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*(11.133+j*.585),y=11.073-.395*j;
        beamIn('台口斜灯轨',[x-s*.447,y+.203,-38.889],[x+s*.313,y-.25,-38.889],.081,coal);
        trim('台口斜射灯',x,y-.232,-38.901,.432,.591,.471,coal).rotation.z=-s*.566;
        trim('台口斜灯镜面',x-s*.163,y-.487,-38.901,.345,.041,.349,shade).rotation.z=-s*.566;
      }
    }
    for(let k=-3.5;k<4;k++){
      const x=2.441*k;
      trim('台口射灯吊架',x,11.139,-38.89,.068,.312,.07,coal);
      trim('台口射灯',x,10.941,-38.888,.421,.455,.571,coal).rotation.x=.86;
      trim('台口聚光镜',x,10.754,-39.102,.357,.063,.355,shade).rotation.x=.86;
    }
    trim('舞台灯排吊轨',0,8.861,-44.21,18.132,.102,.103,coal);
    for(let k=-8;k<=8;k++){
      const x=1.069*k;
      trim('舞台灯排射灯',x,8.607,-44.21,.271,.445,.323,coal).rotation.x=-.29;
      trim('舞台聚光镜',x,8.372,-44.14,.229,.061,.264,shade).rotation.x=-.29;
    }
    wall('体育馆横向浅石门楣',0,6.437,2.93,21.82,1.33,4.43,face);
    wall('体育馆暗底长屏',0,6.558,5.19,21.61,.88,.155,dark);
    trim('长屏细银框',0,6.067,5.21,21.77,.086,.207,white);
    wall('体育馆双层入口平台',0,t-.115,(.33+d)/2,H.stairWidth+.31,.23,d-.33+.019,stoneTop).userData.flightTread=true;
    wall('体育馆台基',0,(t-.24)/2,(.33+d)/2,H.stairWidth+.31,t-.24,d-.33,beam);
    for(let i=0;i<H.steps;i++){
      const y=t*(i+1)/H.steps,z=b-(i+.5)*run;
      wall('体育馆广场宽阶',0,y*.5,z,H.stairWidth,y,run+.002,stone).userData.flightTread=true;
      trim('宽阶磨光浅石前缘',0,y-.012,z+run*.5+.006,H.stairWidth,.023,.015,white);
      trim('宽阶防滑槽',0,y+.001,z+run*.5-.047,H.stairWidth-.18,.003,.021,recess);
    }
    for(let i=-6;i<=6;i++)trim('门廊深浅铺地图案',i*1.114,t+.002,2.71,i===0||Math.abs(i)===5?1.045:.683,.004,.893,dark);
    for(const x of [-7.48,-2.59,2.59,7.48])trim('檐下磨砂顶灯',x,5.687,3.11,.755,.061,.48,shade);
    // 外花池比内圈高，角部为弧边。分散树冠背后仍能看到两翼窗格。
    const leaves=[],bark=paint(0x756051);
    const bud=(u,y,v,rx,ry,rz,color)=>leaves.push([u,y,v,rx,ry,rz,color]);
    function bed(ps,z0,z1,n,m){
      const a=new THREE.Shape(ps.map(([x,z])=>new THREE.Vector2(x,-z)));
      const geo=new THREE.ExtrudeGeometry(a,{depth:z1-z0,bevelEnabled:false});geo.rotateX(-Math.PI/2);
      const obj=new THREE.Mesh(geo,m);obj.name=n;obj.position.y=z0;front.add(obj);
    }
    for(const s of [-1,1]){
      wall('体育馆正面两侧墙垛',s*18.67,h/2,1.91,4.46,h,3.84,face);
      wall('体育馆檐下双柱',s*3.748,(t+5.8)/2,3.937,.716,5.8-t,.74,face);
      trim('檐柱暗红竖联',s*3.748,(t+5.8)/2,4.322,.553,5.8-t-.195,.05,coping);
      for(const j of [-1,1])trim('檐柱竖联细边',s*3.748+j*.278,(t+5.8)/2,4.354,.027,5.8-t-.18,.018,brass);
      wall('体育馆入口方墩',s*9.368,3.374,2.63,2.97,6.748,3.621,face);
      // 浅色抹灰圆角。宣传栏与前排立柱之间保留门廊通行区。
      const curve=new THREE.Mesh(new THREE.CylinderGeometry(1.13,1.13,4.37,32),face);
      curve.name='门廊石柱圆肩';curve.position.set(s*8.86,3.682,3.32);front.add(curve);
      wall('体育馆窗间素墙',s*13.667,5.46,1.02,5.67,10.92,1.279,face);
      for(let i=0;i<3;i++){
        const y=2.279+i*3.29,x=s*14.44;
        wall('体育馆侧窗玻璃',x,y,1.702,2.535,2.651,.093,darkGlass);
        for(const dx of [-1.272,-.413,.413,1.272])trim('体育馆侧窗框',x+dx,y,1.795,.062,2.694,.115,windowBar);
        for(const dy of [-1.302,.13,1.302])trim('体育馆侧窗横格',x,y+dy,1.793,2.55,.067,.088,windowBar);
        trim('体育馆侧窗石台',x,y-1.394,1.79,2.824,.131,.393,beam);
      }
      // 黑石收边随梯段下降。护坎只在两边，不在中央加高。
      const stringer=new THREE.Shape([new THREE.Vector2(d,0),new THREE.Vector2(b+.07,0),
        new THREE.Vector2(b+.07,.35),new THREE.Vector2(d,t+.336)]);
      const side=new THREE.Mesh(new THREE.ExtrudeGeometry(stringer,{depth:.302,bevelEnabled:false}),ledge);
      side.name='馆前宽阶两侧墨色边石';side.rotation.y=-Math.PI/2;
      side.position.x=s*(half+.155)+.151;front.add(side);
      const inner=Array.from({length:11},(_,j)=>[14.58+1.54*Math.sin(j*Math.PI/20),7.601+1.37*Math.cos(j*Math.PI/20)]);
      const outer=Array.from({length:13},(_,j)=>[19.77+1.944*Math.sin(j*Math.PI/24),6.84+1.76*Math.cos(j*Math.PI/24)]);
      for(const [id,points,top] of [[0,[[half+.29,2.98],[half+.29,8.97],...inner,[16.12,2.98]],.784],
          [1,[[16.08,3.18],[16.08,8.6],...outer,[21.714,3.18]],1.255]]){
        const p=points.map(([x,z])=>[x*s,z]);
        bed(p,0,top-.109,'体育馆侧花池',id?coping:stone);
        bed(p,top-.11,top,'体育馆侧花池压边',white);
        const cx=id?18.86:13.33;
        bed(points.map(([x,z])=>[s*(cx+(x-cx)*.933),5.97+(z-5.97)*.923]),top,top+.037,'体育馆侧花池表土',earth);
        for(let k=0;k<8;k++){
          const x=cx-2.20+.62*k;
          bud(s*x,top+.42,8.026-.192*Math.max(k-5,0),.748,.58+.041*Math.cos(k),.672,k%2?0x446622:0x587332);
        }
      }
      for(let i=0;i<4;i++){
        const x=[11.71,13.88,17.253,19.428][i],z=[5.22,6.35,5.92,5.36][i];
        const y=[2.41,3.57,3.09,3.24][i];
        trim('入口造型树干',s*x,(y+1)/2,z,.21,y-1,.197,bark);
        if(i===1)for(let k=0;k<3;k++){
          const dir=k%2?1:-1;
          trim('罗汉松层枝',s*x+dir*.43,1.67+.56*k,z,.934,.129,.142,bark).rotation.z=dir*.21;
          bud(s*x+dir*.739,1.87+.57*k,z,1.14,.413,.924,0x447333);
        }
        for(let j=0;j<8;j++){
          const a=j*2.39996+s*.6,r=i<2?.669:1.10;
          bud(s*x+r*.76*Math.cos(a),y+.521*Math.sin(j*1.43),z+r*.83*Math.sin(a),
            r*(1.28+.07*(j%4)),(i<2?.382:1.165)+.039*j,r*1.27,[0x568139,0x416a33,0x6c9941,0x56763f][(i+j)%4]);
        }
      }
      for(const x of [16.57,20.52])for(const z of [-2.04,3.581])
        wall('体育馆屋顶白框立柱',s*x,18.418,z,.318,3.241,.333,white);
      for(const x of [16.57,20.52])wall('体育馆屋顶白框侧梁',s*x,19.912,.77,.325,.348,5.94,white);
      for(const z of [-2.04,3.581])wall('体育馆屋顶白框横梁',s*18.545,19.917,z,4.28,.337,.326,white);
      wall('体育馆浅红侧瓦檐',s*18.67,17.37,1.19,4.48,.215,5.64,tile).rotation.x=.199;
      for(const z of [3.46,-6.47])campusBeam(front,'体育馆屋顶白色三角架',[s*5.85,17.829,z],[0,22.39,-1.505],.51,white);
      if(s>0)for(const z of [3.46,-6.47])wall('体育馆白架底梁',0,17.816,z,11.97,.389,.39,white);
      trim('体育馆屋架横向系梁',s*5.83,17.817,-1.505,.4,.39,10.27,white);
    }
    const plants=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),
      new THREE.MeshLambertMaterial({color:0xffffff}),leaves.length);
    plants.name='体育馆入口灌木';plants.userData.noCollision=true;
    const twig=new THREE.Object3D();
    leaves.forEach(([x,y,z,rx,ry,rz,color],i)=>{
      twig.position.set(x,y,z);twig.rotation.set(.062*i,i*1.336,.18*Math.sin(i));
      twig.scale.set(rx,ry,rz);twig.updateMatrix();plants.setMatrixAt(i,twig.matrix);plants.setColorAt(i,new THREE.Color(color));
    });
    front.add(plants);
    wall('体育馆白架顶节点',0,22.335,-1.505,.49,.422,.496,white);
    wall('体育馆屋脊旗杆',0,23.44,-1.505,.056,2.41,.056,stone);
    wall('体育馆浅红色通长瓦檐',0,17.434,1.142,33.247,.267,5.71,tile).rotation.x=.193;
    for(let i=-29;i<=29;i++)trim('门楣红瓦垄',i*.557,17.605,1.137,.056,.089,5.713,tile).rotation.x=.193;
    wall('体育馆上层中间墙',0,8.721,1.527,26.25,4.039,2.14,face);
    for(let i=-4;i<=4;i++){
      const x=i*2.827;
      wall('体育馆二层通窗',x,9.133,2.638,i%4?2.384:1.51,1.678,.078,i%3?glass:recess);
      for(const dx of [-.59,0,.59])trim('体育馆二层窗框',x+dx,9.133,2.705,.047,1.72,.076,white);
      trim('二层窗石眉',x,10.032,2.756,2.54,.098,.36,beam);
    }
    wall('体育馆上层挑出层',0,13.701,1.86,33.15,6.386,3.55,face);
    // 2 号片约 7 秒，十处窄窗均能看到凹口和窗洞一侧的阴影。
    for(let i=0;i<10;i++){
      const x=(i-4.5)*3.09;
      wall('体育馆上层竖向窄窗',x,14.52,3.676,.903,2.453,.074,recess);
      trim('窄窗玻璃内边',x-.321,14.52,3.724,.212,2.451,.046,dark);
      trim('窄窗中部横框',x,14.69,3.736,.906,.064,.062,windowBar);
      trim('窄窗浅色窗台',x,13.228,3.824,1.189,.13,.451,beam);
      for(const s of [-1,1])trim('窄窗侧壁',x+s*.508,14.52,3.758,.158,2.506,.331,face);
    }
    facadePrint(front,'hallL','体育馆左侧题字',-18.671,11.405,f+.015,3.147,9.882);
    facadePrint(front,'hallR','体育馆右侧题字',18.671,11.405,f+.015,3.147,9.882);
    facadePrint(front,'hallBand','体育馆横向题字',0,11.783,3.651,30.22,1.303);
    for(const x of [-3.27,0,3.27])for(const z of [2.75,4.19])trim('体育馆金字支架',x,7.85,z,.104,1.52,.112,ledge);
    for(const x of [-3.27,0,3.27])trim('体育馆金字斜撑',x,7.298,3.425,.095,.089,1.59,ledge);
    facadePrint(front,'hallName','体育馆门楣匾额',0,8.091,4.296,10.236,1.984);
    // 16 号片 15.00 秒从小场望北。瓦檐下通长窗带，上层有窄塔，低层柱间为彩绘墙。
    // x 沿馆长，场地正对 +z。窗框留在涂绘墙上方，不侵入墙根排水和北梯。
    const darkPane=paint(0x454848),silver=paint(0xafb0a7);
    body('小场侧体育馆红瓦带',-2.06,12.745,20.964,43.11,1.58,.291,tile).rotation.x=-.49;
    body('小场侧通窗灰下沿',-2.082,9.667,21.191,42.89,.303,.711,white);
    body('场馆侧白色长窗裙边',-1.17,8.357,21.031,43.48,2.40,.469,white);
    for(let i=0;i<11;i++){
      const x=-21.588+i*3.904;
      for(const [y,h]of [[5.779,2.038],[10.997,1.956]]){
        body('馆侧通窗暗底',x,y,21.006,3.866,h,.212,darkPane);
        body('馆侧窗上亮',x,y+h*.218,21.164,3.882,.044,.072,silver);
        for(let j=-2;j<=2;j++)body('馆侧金属窗棂',x+.747*j,y,21.166,.049,h,.063,silver);
        body('馆侧窗间白边',x+1.917,y,21.173,.102,h,.118,white);
      }
    }
    for(let i=0;i<5;i++){
      const x=12.592-i*5.424;
      body('画墙上深色气窗',x,3.16,21.151,5.21,1.02,.155,darkPane);
      body('画墙外挑直柱',x+2.707,5.43,21.276,.366,4.713,.571,white);
      body('画墙下挂短梁',x,3.584,21.28,.32,.399,.526,stone);
    }
    // 窗塔贴近小场东北角的树后，和有顶下行梯之间留夹道。
    body('弧道小白塔',20.87,7.591,20.992,4.85,15.126,1.379,white);
    for(let i=0;i<4;i++){
      const y=1.774+3.466*i;
      for(const x of [19.883,21.928]){
        body('弧道白塔方窗',x,y,21.737,1.232,1.704,.114,darkPane);
        body('弧道白塔窗框',x,y,21.817,.047,1.736,.067,silver);
        body('弧道白塔窗楣',x,y+.525,21.817,1.269,.048,.067,silver);
      }
    }
    body('弧道白塔顶格栅',20.993,13.818,21.746,3.223,1.137,.131,dark);
    for(let i=0;i<7;i++)body('白塔浅色百叶',20.993,13.372+.146*i,21.855,3.23,.048,.104,stone);
    for(const y of [3.64,8.11,12.85,15.13])body('白塔细檐',20.872,y,21.293,5.042,.16,1.426,white);
    for(const s of [-1,1]){
      body('白塔人字盖',20.89+1.177*s,15.493,21.271,2.627,.126,1.763,tile).rotation.z=-s*.296;
      body('小场弧道侧门柱',20.887+s*1.146,.966,21.923,.257,2.619,.468,white);
      body('塔下门口人字楣',20.89+s*.627,2.478,21.922,1.474,.145,.689,stone).rotation.z=-s*.476;
    }
    body('塔下深色入口',20.888,.79,21.767,2.24,2.301,.206,darkPane);

    batchStaticBoxes(front);batchStaticBoxes(g);
  }
  // 西南长楼朝向来自俯视图。临大场一面有浅色带窗和红色压顶，参考 2.jpg。
  function buildRow(name,x,z,w,d,n,angle,accent=false){
    const g=blockAt(name,x,z,angle),fh=3.4,H=n*fh;
    if(name==='西南临场长楼')g.position.y=CAMPUS_PLAN.primary.surface;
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
        if(name==='西南临场长楼'&&s<0&&u>34)continue;
        campusBox(g,'长楼楼梯间',u,H/2+.82,s*(d/2-.23),2.6,H+1.64,2.36,white);
        campusBox(g,'楼梯间竖窗',u,H/2+.9,s*(d/2+.97),1.1,H-1.25,.075,shadow);
        for(let j=1;j<n;j++)campusBox(g,'梯间白色横格',u,fh*j,s*(d/2+1.02),1.14,.22,.12,white);
      }
    }
    if(name==='西南临场长楼'){
      const z=-d/2-.4;
// 9 号片 56.80 和 11 号片 3.47。高层窄红线、窗外格栅及窗下空调。
      // 锁定下三层原来的柱距、二楼廊口及走廊标高，外装全部止于其上。
      const accentRed=paint(0x833332),rail=paint(0x88857d),pale=paint(0xdad9cc);
      const recessed=paint(0x424649),air=paint(0xbab9ad);
      const skin=(title,x,y,v,length,height,depth,mat)=>{
        const o=campusBox(g,title,x,y,z+v,length,height,depth,mat);
        o.userData.noCollision=true;return o;
      };
      const vent=makeTex(256,128,(a,w,h)=>{
        a.fillStyle='#c2bfb1';a.fillRect(0,0,w,h);a.fillStyle='#626761';
        a.beginPath();a.arc(168,64,54,0,2*Math.PI);a.fill();
        a.strokeStyle='#989d95';a.lineWidth=3;
        for(let i=0;i<=7;i++){a.beginPath();a.arc(168,64,6+6*i,0,2*Math.PI);a.stroke();}
        for(let j=0;j<13;j++)a.fillRect(15,11+8.6*j,70,2);
      });
      const unit=new THREE.MeshLambertMaterial({map:vent});
      const dx=w/28;
      for(let floor=3;floor<n;floor++){
        const y=fh*floor;
        skin('小学部长楼红色腰线',0,y+3.137,.073,w+.05,.169,.107,accentRed);
        for(let j=0;j<28;j++){
          const x=dx*(j-13.5);
          if([-.375,-.125,.125].some(q=>Math.abs(q*w-x)<1.75))continue;
          const darkSlot=j===22||j===23;
          skin(darkSlot?'长楼上部通风格':'长楼上部深窗',x,y+1.79,.315,2.236,1.529,.195,recessed);
          if(darkSlot)continue;
          skin('长楼上部窗格顶框',x,y+2.567,.113,2.508,.074,.526,pale);
          skin('长楼防护窗槛',x,y+1.006,.124,2.516,.083,.539,stone);
          for(const h of [1.32,2.198])skin('防护窗暗横杆',x,y+h,-.135,2.478,.038,.036,rail);
          for(let i=-5;i<=5;i++)skin('长楼窗外防护杆',x+.239*i,y+1.771,-.147,.022,1.535,.035,rail);
          for(const dir of [-1,1])skin('长楼窗框',x+dir*.424,y+1.771,.171,.058,1.531,.067,pale);
          if(j%3!==0){
            skin('窗下空调底托',x+.673,y+.935,-.186,1.021,.072,.732,rail);
            skin('窗下空调机',x+.673,y+1.29,-.19,.894,.638,.421,air);
            skin('外机叶栅',x+.673,y+1.29,-.414,.855,.597,.028,unit);
          }
        }
      }
      for(let j=0;j<=18;j++){
        const u=-55.91+6.27*j;
        if(u>32){
          for(const step of [.162,.66,2.31])skin('长楼近梯横窗',u,step,.037,5.4,.064,.073,pale);
        }
      }

      const opening=new THREE.MeshLambertMaterial({color:0x455159});
      for(let k=0;k<3;k++){
        const y=k*fh;
        const high=k===1?34:w/2,mid=(high-w/2)/2,span=high+w/2;
        campusBox(g,'西侧长楼低三层内廊',mid,y+1.78,z+.16,span,2.85,.20,opening);
        campusBox(g,'西侧长楼暗红栏板',mid,y+.69,z-.05,span,.81,.35,coping);
        campusBox(g,'西侧长楼低层压边',mid,y+1.135,z-.09,span,.091,.4,white);
      }
      for(let k=0;k<=24;k++){
        const x=(k/24-.5)*(w-.34);
        if(x>=34)continue;
        campusBox(g,'西侧长楼白色廊柱',x,5.08,z-.28,.34,10.16,.39,white);
      }
      // 9.mp4 57.53 秒。低层为红色栏板、浅色方柱。二层接桥段留出有进深的步行外廊。
      const y2=fh,front=-11.90,back=-8.52,lo=34,hi=62;
      const band=(label,l,r,y,a,b,h,m)=>campusBox(g,label,(l+r)/2,y,(a+b)/2,r-l,h,b-a,m);
      band('小学部二楼走廊承重板',lo,hi,y2-.12,front,back,.24,stone);
      band('小学部二楼走廊板底梁',lo,hi,y2-.28,front,front+.32,.27,white);
      band('小学部二楼走廊上盖',lo,hi,2*fh-.122,front,back,.244,white);
      band('二楼廊外三层实栏板',lo,hi,2*fh+.55,front,front+.202,1.11,coping);
      band('教学楼外廊压边',lo,hi,2*fh+1.14,front-.047,front+.243,.083,white);
      // 转角入口在 57.5 至 62 之间，桥面和廊板在局部 v=-11.90 共边。
      band('小学部二楼临场栏板',lo,46,y2+.605,front,front+.173,.825,coping);
      band('小学部二楼实踢脚',lo,46,y2+.106,front,front+.172,.219,white).userData.noSupport=true;
      band('小学部二楼临场栏板压顶',lo,46,y2+1.076,front-.04,front+.214,.115,white);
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
  buildRow('西南临场长楼',-164,56.8,124,17,8,-6.2,true);
  buildRow('西南后排楼',-172,101,141,15.8,5,-6.2);
  buildRow('西南短翼',-108,86,20,16,5,-6.2);
  // 1.mp4 首帧和 00:08–12 的院落有成对纵楼和三处采光井。
  for(const [name,x,z,len,depth,angle,count] of [['西侧内院',PRIMARY_WELLS.cx,PRIMARY_WELLS.cz,99,33,PRIMARY_WELLS.angle,3],['西北内院',-209,-124,71,35,5,2]]){
    const g=blockAt(name+'回形楼',x,z,angle);
    const facade=new THREE.MeshLambertMaterial({map:campusWindows(5,Math.round(len/4))});
    const endMat=new THREE.MeshLambertMaterial({map:campusWindows(5,4)});
// 1 号片 12.77 秒、11 号片 3.47 秒。两翼之间的白楼三列窄窗，楼下为彩墙及门廊。
    // 场边端墙后退到建筑线，原来截断小场的五米高直挡墙不再挡在门前。
    const fieldEnd=name==='西侧内院';
    const ochre=paint(0xc79636),grayFrame=paint(0x999c98),dark=paint(0x394047),red=paint(0x904045);
    const pane=paint(0x4d585c),pale=paint(0xe3dfd5);
    // 竖窗和门洞紧邻斜廊的最低一跨。用同一轴线布置首层门口、四层墙身和屋面。
    const towerOffset=8.74;
    const box=(n,x,y,z,w,h,d,m)=>campusBox(g,n,x,y,z,w,h,d,m);
    function endOfWing(){
      const face=49.5,depth=7.3;
      const box=(n,x,y,z,w,h,d,m)=>campusBox(g,n,x,y,z+towerOffset,w,h,d,m);
      const finish=(n,x,y,z,w,h,d,m)=>{const o=box(n,x,y,z,w,h,d,m);o.userData.noCollision=true;return o;};
      // 台阶落在真实门廊内。暗处只做镜头可辨的入口深度，不自行延伸校舍内部。
      box('小场白楼临场上墙',face-depth/2,10.154,0,depth,13.692,15.48,white);
      box('小场白楼内侧收墙',44.13,1.458,0,3.86,3.885,15.48,dark);
      box('小场白楼门口顶梁',48.27,3.097,0,2.57,.494,15.52,pale);
      for(const z of [-7.661,-5.64,.23,7.61])box('小场白楼门边方柱',48.266,1.27,z,2.61,3.624,.258,pale);
      box('小场白楼门廊平台',47.311,-.175,-3.064,2.554,.35,9.32,stone).userData.flightTread=true;
      box('白楼两级踏台内级',48.841,-.165,-3.064,.511,.33,9.32,stone).userData.flightTread=true;
      box('白楼两级踏台外级',49.305,-.255,-3.064,.42,.238,9.32,stone).userData.flightTread=true;
      box('白楼门前浅石侧墙',47.81,1.313,1.881,3.67,3.179,.273,ochre);
      for(const z of [-5.94,1.58]){
        box('白楼门廊明黄侧板',47.777,1.346,z,3.343,2.756,.111,ochre);
        for(const h of [.27,1.928,2.544])box('白楼门廊侧板腰线',48.47,h,z,2.011,.063,.123,pale);
      }
      box('白楼门洞金色折边',48.76,1.293,-5.44,1.648,3.109,.192,ochre);
      box('小场白楼深色门扇',46.188,1.363,-2.576,.065,2.732,4.26,shadow);
      for(let i=0;i<=4;i++)box('白楼门洞推拉框',46.23,1.36,-4.67+1.042*i,.06,2.709,.043,grayFrame);
      for(const y of [.17,2.26,2.70])box('白楼门洞横框',46.23,y,-2.576,.06,.061,4.246,grayFrame);
      box('白楼门楣浅底',49.59,3.253,-.42,.262,.427,12.217,pale);
      for(let i=0;i<3;i++)finish('白楼门楣短色块',49.734,3.24,4.57-3.154*i,.036,.199,2.831,[red,blueInk,paint(0x66845f)][i]);
      for(let j=0;j<4;j++)for(let k=-1;k<=1;k++){
        const y=4.955+j*3.35,z=k*4.64;
        finish('白楼竖窗深槽',49.529,y,z,.082,2.153,1.441,recess);
        finish('白楼竖窗玻璃',49.58,y,z,.043,1.985,1.238,pane);
        for(const offset of [-.977,.436,.98])finish('白楼窄窗亮框',49.624,y+offset,z,.058,.043,1.314,grayFrame);
        for(const offset of [-.642,0,.642])finish('白楼窄窗竖框',49.64,y,z+offset,.054,2.037,.042,grayFrame);
        finish('白楼窄窗沿',49.648,y-1.126,z,.336,.103,1.634,stone);
      }
      const mural=makeRecipe(768,352,(c,w,h)=>{
        c.fillStyle='#3b9cc4';c.fillRect(0,0,w,h);
        for(const [x,y,r,shade]of [[60,83,217,'#125c8a'],[153,92,71,'#d54c63'],[75,220,73,'#ffc64b'],[314,349,146,'#ef793c'],[518,163,172,'#27458b'],[628,103,102,'#51b486'],[711,312,133,'#327ea0']]){
          c.fillStyle=shade;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
        }
        const star=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){
          const a=-.81+i*Math.PI*.2,m=i%2?r:r*.47;c.lineTo(x+m*Math.cos(a),y+m*Math.sin(a));
        }c.closePath();c.fill();};
        star(592,190,85,'#fee098');star(388,99,109,'#83dccf');star(102,199,56,'#fff2d2');
        c.lineWidth=1;c.strokeStyle='rgba(52,33,20,.19)';
        for(let j=0;j<=60;j++){c.beginPath();c.moveTo(j*13,0);c.lineTo(j*13,h);c.stroke();}
        for(let i=0;i<=29;i++){c.beginPath();c.moveTo(0,i*12);c.lineTo(w,i*12);c.stroke();}
      });
      box('白楼首层侧墙',47.77,1.282,4.803,3.54,3.563,5.877,pale);
      const poster=new THREE.Mesh(new THREE.PlaneGeometry(5.709,2.83),new THREE.MeshLambertMaterial({map:mural}));
      poster.rotation.y=Math.PI*.5;poster.position.set(49.56,1.282,4.801+towerOffset);poster.name='小场白楼下彩绘';g.add(poster);
      box('白楼屋檐灰边',45.86,17.078,0,7.651,.166,15.627,roof);
      box('白楼近场转角封边',42.055,8.334,-3.294,.326,17.267,8.923,white);
      for(let j=0;j<5;j++){
        const y=j*3.4+1.726;
        for(let k=0;k<2;k++){
          const x=43.86+k*2.90;
          finish('白楼夹层侧成组窗',x,y,7.787,2.224,1.909,.125,pane);
          finish('白楼夹层侧横档',x,y+.428,7.861,2.267,.06,.066,pale);
          for(const dx of [-.495,.461])finish('白楼成组窗细竖梃',x+dx,y,7.874,.061,1.917,.086,pale);
        }
        finish('白楼端面窄窗',48.524,y,7.809,.775,1.93,.141,pane);
        finish('白楼通风窗小帽',48.524,y+.954,7.878,1.025,.107,.346,pale);
      }
      box('小场后楼梯间天面房',44.87,17.892,2.05,5.18,1.784,5.536,white);
      finish('白楼顶层侧百叶',44.843,17.84,-.737,2.51,1.079,.054,dark);
      for(let j=0;j<13;j++)finish('白楼顶层百叶格',44.845,17.357+j*.08,-.785,2.504,.037,.068,grayFrame);
      box('小场后楼梯间天面灰顶',44.87,18.835,2.05,5.49,.142,5.866,roof);
      for(const z of [-6.75,6.75])finish('白楼屋面泄水口',49.643,16.76,z,.261,.117,.148,dark);
    }
    const recess=paint(0x34343a),blueInk=paint(0x3b6783);
function roundedReturn(){
      const plate=(n,list,y,h,m)=>{
        const geo=new THREE.ExtrudeGeometry(new THREE.Shape(list.map(([a,b])=>new THREE.Vector2(a,-b))),{depth:h,bevelEnabled:false,steps:1});
        geo.rotateX(-Math.PI/2);
        const o=new THREE.Mesh(geo,m);o.position.y=y;o.name=n;g.add(o);
      };
      // 1 号片 10.96、12.77、11 号片 3.47 秒。窄窗右侧是四层短挑廊，另一翼圆角转回。
      // 用共享的内外弧线挤出楼板及栏板，首层通道退到上方连廊后，场侧形成凹入的梯口。
      const edge=d=>[[49.5-d,.98],[49.5-d,-3.13+d],[44.18,-3.13+d],
        ...Array.from({length:17},(_,i)=>{
          const t=Math.PI*i/32;return [44.18-(1.68+d)*Math.sin(t),-4.81+(1.68+d)*Math.cos(t)];
        }).slice(1),[42.50-d,-5.32],
        ...Array.from({length:17},(_,i)=>{
          const t=Math.PI*i/32;return [44.64-(2.14+d)*Math.cos(t),-5.32-(2.14+d)*Math.sin(t)];
        }).slice(1),[47.12,-7.46-d],
        ...Array.from({length:17},(_,i)=>{
          const t=Math.PI*i/32;return [47.12+(2.38-d)*Math.sin(t),-9.84+(2.38-d)*Math.cos(t)];
        }).slice(1),[49.5-d,-12.37]];
      const slab=edge(0).concat([[40.78,-12.37],[40.78,.98]]);
      box('临场折廊实心端墙',47.33,8.358,-14.35,4.34,17.413,4.30,white);
      box('折廊背后墙面',40.705,8.326,-3.29,.188,17.336,8.58,pale);
      box('白楼首层回折外廊基座',45.39,.152,-1.211,9.262,1.281,4.342,grayFrame).userData.flightTread=true;
      for(let j=1;j<=5;j++){
        const y=j*3.4;
        plate('临场转角弧形板',slab,y-.219,.223,j===5?roof:stone);
        plate('临场白色弧栏',edge(0).concat(edge(.174).reverse()),y-.21,j===5?.582:1.268,white);
        plate('临场廊灰色压顶',edge(-.017).concat(edge(.197).reverse()),y+(j===5?.372:1.058),.054,pale);
        if(j===5)break;
        box('临场短廊白边柱',47.83,y+1.611,-2.884,.268,3.233,.234,pale);
        box('转角廊细立柱',46.17,y+1.61,-8.002,.268,3.225,.243,pale);
        box('白楼转廊背窗',40.816,y+1.657,-3.348,.082,2.256,7.748,pane);
        for(let k=0;k<=7;k++)box('折廊背后白窗框',40.885,y+1.657,-7.216+k*1.103,.089,2.313,.066,grayFrame);
        for(let k=0;k<2;k++){
          const z=-9.286-1.632*k;
          box('折廊后墙立窗',45.332,y+1.585,z,.093,2.42,1.37,pane);
          box('折廊背后白窗框',45.403,y+2.219,z,.06,.078,1.377,grayFrame);
          box('折廊背后竖框',45.403,y+1.582,z,.061,2.39,.063,grayFrame);
        }
      }
      box('折廊底层白色工作间',47.30,1.369,-7.851,4.388,3.635,8.984,pale);
      box('折廊下窗',49.52,1.119,-8.442,.103,1.802,5.713,dark);
      for(let i=0;i<7;i++)box('折廊下窗分格',49.595,1.119,-11.272+i*.948,.056,1.835,.068,grayFrame);
      box('折廊下窗窗裙',49.614,.15,-8.442,.242,.197,5.84,stone);
      box('白楼入口窄雨篷',49.13,2.788,-1.123,2.98,.146,4.335,white);
      box('首层廊下暗红门楣',49.591,2.437,-8.443,.102,.381,4.84,red);
      box('白楼廊口蓝色边柱',49.46,1.324,-3.416,.34,3.265,.302,blueInk);
      box('临场墙根窗',49.525,1.006,-14.67,.104,1.476,2.211,pane);
      for(let k=-1;k<=1;k++)box('临场墙根窗框',49.603,1.006,-14.67+k*.738,.055,1.486,.04,grayFrame);
      // 台阶数量由正面可见明暗带估计，最外一级与小场路面衔接。
      for(let i=0;i<6;i++){
        const h=.793-i*.189;
        box('白楼右廊六级踏面',50.167+i*.326,(h-.385)*.5,-1.197,.327,h+.385,4.096,stone).userData.flightTread=true;
      }
      box('右廊上沿门窗',40.856,1.973,-1.17,.073,2.335,3.62,shadow);
      for(let i=0;i<=4;i++)box('右廊深处竖框',40.922,1.972,-2.952+i*.89,.069,2.34,.067,grayFrame);
      box('右廊上沿门楣',40.924,2.736,-1.17,.079,.092,3.641,pale);
      box('右廊通道侧墙',42.98,1.456,-3.434,4.451,3.661,.196,white);
      for(const x of [42.33,44.17])box('右廊门口侧窗',x,1.981,-3.313,1.328,1.813,.063,pane);
      for(const z of [-2.33,-1.52,-.68,.02])box('右廊篷底拼缝',49.13,2.708,z,2.935,.023,.026,grayFrame);
      for(const z of [-3.164,.811])box('右廊梯边墙',50.95,.313,z,1.956,1.384,.102,pale);
      // 靠弯道的上部收边和转角处小平台。楼梯间屋面不再盖住右廊转折。
      box('折廊上方白墙帽',47.42,17.258,-14.35,4.49,.438,4.391,white);
    }

    // 1 号首帧，8 号 51.8 秒斜俯拍，以及从三口天井向小操场推进的反拍。
    // 用实拍的横翼边线分开大小天井，端头白楼、临馆门厅和场边外廊共用原定位。
    const {spans,wells}=PRIMARY_WELLS;
    if(fieldEnd)g.userData.lightWells={spans,wells,opening:[-7.7,7.7],estimated:true};
    function patios(){
      const facade=paint(0xf2eee0),cap=paint(0xc2c4bc),rail=paint(0x9f433a);
      const porcelain=paint(0xe6e7df),plinth=paint(0x887967),flat=paint(0x797366);
      const faded=paint(0xb7afa4),seal=paint(0x696356),aluminium=paint(0xd4d4c9);
      const finish=(n,...args)=>{const o=box(n,...args);o.userData.noCollision=true;return o;};
      const leaf=paint(0x628442),bush=paint(0x4b693a);
      const timber=paint(0x745c48),carbon=paint(0x383539);
      for(const m of [facade,cap,rail,porcelain,carbon,plinth,flat,seal,faded,leaf,bush])m.userData.campusSurfaceHint='paint';
      const paving=makeRecipe(1024,1024,(c,w,h)=>{
        const random=(()=>{let s=79541;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);})();
        const tile=w/26;
        c.fillStyle='#a29d91';c.fillRect(0,0,w,h);
        const colors=['#716d67','#79736a','#756e64','#6a6660','#7b746d'];
        for(let x=0;x<26;x++)for(let y=0;y<26;y++){
          c.fillStyle=colors[Math.floor(5*random())];c.fillRect(x*tile,y*tile,tile-.89,tile-.89);
        }
        for(let i=0;i<1536;i++){
          const xx=w*random(),yy=h*random(),radius=4+54*random();
          const stain=c.createRadialGradient(xx,yy,0,xx,yy,radius);
          stain.addColorStop(0,i%2?'rgba(66,57,44,.083)':'rgba(251,244,225,.11)');
          stain.addColorStop(1,'rgba(152,133,100,0)');
          c.fillStyle=stain;c.fillRect(xx-radius,yy-radius,2*radius,2*radius);
        }
      },[1,1]);
      const coverMat=new THREE.MeshLambertMaterial({map:paving,color:0xaca7a1});
      coverMat.userData.campusSurfaceHint='concrete';
      function surface(x1,x2,z1,z2,y,name='小学内院细方砖屋面',m=coverMat){
        const geo=new THREE.PlaneGeometry(x2-x1,z2-z1);
        const pos=geo.attributes.position,uv=geo.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setXY(i,((x1+x2)*.5+pos.getX(i))/11.36,((z1+z2)*.5-pos.getY(i))/11.36);
        const o=new THREE.Mesh(geo,m);o.name=name;o.position.set((x1+x2)/2,y,(z1+z2)/2);
        o.rotation.x=-Math.PI/2;o.userData.noCollision=true;g.add(o);
      }
      // 屋面两面内退，白色压顶和竖向排水口分开建，不在天井上方加盖。
      for(const sign of [-1,1]){
        const far=sign<0?45.29:42.2,z=12.1*sign;
        surface(-49.5,far,z-4.425,z+4.425,17.184);
        const x=(far-49.5)*.5;
        box('小学内院外墙顶短女儿墙',x,17.395,16.461*sign,far+49.5,.465,.166,porcelain);
        box('小学内院外墙灰压边',x,17.634,16.461*sign,far+49.5,.062,.231,cap);
        for(const [a,b] of wells){
          const u=(a+b)*.5;
          box('天井内沿泛水',u,17.443,7.688*sign,b-a,.573,.178,faded);
          box('天井压顶白线',u,17.734,7.688*sign,b-a+.163,.065,.231,facade);
          for(let j=0;j<=4;j++){
            const k=a+(b-a)*(.071+.215*j);
            finish('内沿压条',k,17.428,7.795*sign,.119,.506,.085,porcelain);
            if(!(j%2))finish('天井檐口水眼',k+.356,17.248,7.791*sign,.207,.093,.051,carbon);
          }
        }
      }
      for(const [i,[a,b]]of spans.slice(0,3).entries()){
        surface(a,b,-7.67,7.67,17.015);
        for(const edge of [a,b]){
          if(i===2&&edge===a)continue;
          box('内院横廊屋顶低墙',edge,17.278,0,.167,.573,15.46,faded);
          box('内院横廊屋顶压条',edge,17.581,0,.224,.06,15.46,cap);
        }
      }
      const pavement=coverMat.clone();
      pavement.color.setHex(0xe1e0d5);
      for(const [j,[a,b]] of wells.entries()){
        const x=(a+b)*.5,w=b-a;
        box('小学天井铺地',x,.021,0,w+.021,.092,15.482,plinth);
        surface(a,b,-7.728,7.728,.071,'天井灰色方格铺面',pavement);
        const balA=a+1.206,balB=b-1.206,n=j===2?4:5;
        const width=(balB-balA)/n;
        for(const sign of [-1,1]){
          const z=sign*7.572;
          for(let i=0;i<=n;i++){
            const u=balA+i*width;
            const deep=j===0&&sign===-1?.88:.32;
            box('天井外廊白柱',u,8.54,sign*(7.61-deep*.48),.237,17.03,deep,facade);
          }
          for(let k=0;k<5;k++){
            const y=k*3.4;
            box('小学内院层间横梁',x,y+.08,z,w,.245,.317,facade);
            if(j===0&&sign<0){
              box('内院临树花槽座板',x,y+.039,z+.373,w,.217,.761,facade);
              if(k>0)box('内院临树花槽红栏',x,y+.54,z+.74,w,.862,.176,rail);
            }else{
              box('天井格窗下侧红线',x,y+.904,z+.034*sign,w,.197,.219,rail);
              box('天井窗台压边',x,y+1.024,z,w,.087,.31,cap);
            }
          }
        }
        for(const [s,edge]of [[1,a],[-1,b]]){
          if(j===1&&s===-1)continue;
          for(let k=0;k<5;k++){
            const y=k*3.4;
            box('天井端廊护墙',edge+s*.142,y+.493,0,.29,.975,15.43,facade);
            box('天井端廊深色压边',edge+s*.181,y+1.017,0,.34,.073,15.405,cap);
            for(const z of [-5.82,-2.09,1.948,5.815]){
              finish('端廊窗下阴影',edge+s*.091,y+2.068,z,.132,1.75,3.532,pane);
              finish('端廊竖格',edge+s*.16,y+2.068,z,.077,1.76,.046,aluminium);
            }
          }
          for(const z of [-7.65,-4.01,0,4.016,7.65])box('天井端廊通柱',edge+s*.208,8.558,z,.233,17.004,.255,porcelain);
        }
      }
// 运动会航拍 189 秒逐帧可辨弧栏后靠右一跑升向连廊。中轴梯的方向与此独立。
      // 楼层依两侧走廊，单跑十级、进深、背廊和下层重复部分为估算。
      const neck=10.44,rootX=13.44,radius=2.09,mid=.344;
      const side=(r,x)=>[[x,mid-r],...Array.from({length:49},(_,i)=>{
        const a=i*Math.PI/48;return [neck-r*Math.sin(a),mid-r*Math.cos(a)];
      }),[x,mid+r]];
      const edge=(n,list,y,h,m)=>{
        const geo=new THREE.ExtrudeGeometry(new THREE.Shape(list.map(([a,b])=>new THREE.Vector2(a,-b))),{depth:h,bevelEnabled:false,steps:1});
        geo.rotateX(-Math.PI/2);
        const o=new THREE.Mesh(geo,m);o.name=n;o.position.y=y;g.add(o);return o;
      };
      const arc=(n,r0,r1,x,y,h,m)=>edge(n,side(r0,x).concat(side(r1,x).reverse()),y,h,m);
      const steps=paint(0xceaf90),nose=paint(0x957961),wall=paint(0xe3dbca),door=paint(0x5c4b3f);
      const flight=(x1,x2,z,y,s)=>{
        const a=(x2-x1)/10;
        for(let i=0;i<10;i++){
          const u=x1+(i+.5)*a,h=y+(i+1)*.17;
          box('中井浅色梯级',u,h-.154,z,.3001,.308,1.858,steps).userData.flightTread=true;
          finish('中井磨石止滑边',u-a*.407,h+.001,z,.032,.007,1.818,nose);
        }
        const run=Math.hypot(x2-x1,1.7);
        box('中井梯底斜托',(x1+x2)/2,y+.627,z,run,.141,1.832,facade).rotation.z=Math.atan(1.7/(x2-x1));
        // 侧板沿真实坡度走。向下的余量遮住踏步底部，弧形半平台中间不放柱。
        for(const zz of [mid+s*.083,mid+s*1.977]){
          const outside=Math.abs(zz-mid)>1;
          const shape=new THREE.Shape([new THREE.Vector2(x1,y-.312),new THREE.Vector2(x2,y+1.388),
            new THREE.Vector2(x2,y+2.732),new THREE.Vector2(x1,y+1.032)]);
          const panel=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.153,bevelEnabled:false}),porcelain);
          panel.position.z=zz-.0765;panel.name='中井楼梯侧挡';g.add(panel);
          campusBeam(g,'中井斜扶手',[x1,y+1.048,zz],[x2,y+2.748,zz],.11,cap);
          if(outside)campusBeam(g,'中井梯侧红线',[x1,y+.526,zz+s*.072],[x2,y+2.226,zz+s*.072],.117,rail).userData.noCollision=true;
        }
      };
      const lip=(x1,x2,z,y)=>{
        const w=x2-x1,x=(x1+x2)/2;
        box('中井走廊外挡',x,y+.52,z,w,1.043,.179,porcelain);
        box('中井走廊压顶',x,y+1.061,z,w+.016,.073,.216,cap);
      };
      function fascia(x,z1,z2,y){
        const z=(z1+z2)*.5,d=z2-z1;
        box('中井横廊栏板',x,y+.515,z,.2,1.059,d,porcelain);
        finish('中井横廊红砖',x-.104,y+.53,z,.031,.735,d,rail);
        for(let i=0;i<7;i++)finish('横廊红砖横棱',x-.122,y+.202+i*.103,z,.024,.023,d,red);
        box('中井横廊压边',x,y+1.06,z,.254,.065,d,cap);
      }
      for(let k=0;k<5;k++){
        const y=.067+3.4*k;
        // 走廊由南到北通长，底层保留通往内院的敞口。封闭处仅还原影像能辨认的门窗。
        if(k){
          box('中井通长外廊',16.83,y-.114,0,4.14,.228,15.493,wall);
          box('中井正层梯口',14.11,y-.114,mid,1.351,.228,4.185,wall);
          for(const s of [-1,1])lip(13.44,14.85,mid+s*1.984,y);
          fascia(14.863,-7.704,mid-1.968,y);
          fascia(14.863,mid+1.968,7.704,y);
        }
        for(const z of [-6.312,-2.723,3.196,6.684]){
          finish('圆头两翼内窗',18.793,y+1.871,z,.118,1.66,1.473,pane);
          finish('内窗灰框',18.72,y+2.237,z,.065,.064,1.536,aluminium);
          finish('内窗竖框',18.711,y+1.599,z,.057,1.216,.059,aluminium);
          finish('内窗窗台',18.753,y+1.028,z,.186,.083,1.537,cap);
        }
        for(const z of [-4.561,4.997]){
          box('圆廊内门门套',18.801,y+1.174,z,.137,2.35,1.394,wall);
          box('圆廊内门',18.709,y+1.129,z,.069,2.254,1.234,door);
          finish('内门上气窗',18.669,y+1.819,z,.024,.625,.927,carbon);
          finish('内门横档',18.652,y+1.879,z,.024,.033,.914,door);
          finish('内门把手',18.621,y+.973,z-.47,.082,.04,.163,aluminium);
          finish('中井门边小牌',18.787,y+1.629,z-.931,.135,.417,.292,leaf);
        }
        if(k===4){
          box('顶层封闭梯口',13.517,y+.517,mid-.989,.16,1.051,2.094,porcelain);
          box('顶层梯口压顶',13.517,y+1.065,mid-.989,.23,.078,2.09,cap);
          break;
        }
        const h=y+1.7;
        edge('小学中井圆头廊板',side(radius,neck+.004),h-.217,.217,facade);
        arc('小学中井圆弧栏板',radius-.03,radius-.184,neck+.081,h-.014,1.049,porcelain);
        arc('小学中井外弧红砖',radius-.01,radius-.036,neck+.081,h+.132,.711,rail);
        arc('中井弧形石压顶',radius+.022,radius-.219,neck+.096,h+1.034,.066,cap);
        for(let n=0;n<47;n++){
          const a=(n+1)*Math.PI/48;
          finish('圆弧红砖竖肋',neck-radius*Math.sin(a),h+.478,mid-radius*Math.cos(a),.022,.704,.022,red);
        }
        flight(rootX,neck,mid-.993,y,-1);
        flight(neck,rootX,mid+.993,h,1);
      }
      // 首层靠楼梯的低净高部分收口，通行从敞开侧廊绕到整层落脚台。
      edge('中井梯脚弧座',side(radius,neck+.003),.061,1.496,wall);
      for(let i=1;i<10;i++)box('中井梯脚内侧',rootX-(i+.5)*.3,.059+i*.085,mid-.996,.302,i*.17,2.053,wall);
      for(let i=0;i<10;i++){
        const h=1.53+i*.1698;
        box('中井梯脚矮墙',neck+.15+i*.3,.062+h*.5,mid+1.005,.301,h,2.096,wall);
      }
      box('中井梯脚封边',13.52,.56,mid+1.01,.16,1.001,2.084,porcelain);
      for(const s of [-1,1]){
        const z=mid+s*1.985;
        for(const x of [10.477,13.51,14.862])box('天井圆头细立柱',x,8.48,z,.223,16.96,.214,facade);
        box('横廊端柱',14.863,8.5,7.457*s,.235,17,.229,facade);
      }
      edge('中井圆廊顶板',side(radius,18.887),16.776,.235,flat);
      arc('中井圆廊屋面压边',radius,radius-.153,18.886,17,.262,cap);
      box('中井横廊平屋面',16.826,16.858,0,4.141,.271,15.462,facade);
      for(const [a,b]of [[-7.717,mid-radius],[mid+radius,7.717]]){
        box('横廊白檐',14.862,17.059,(a+b)/2,.204,.592,b-a,porcelain);
        box('横廊压边',14.862,17.38,(a+b)/2,.225,.067,b-a,cap);
        surface(14.761,18.845,a,b,17.014);
      }
      // 航拍西井有一处圆形绿化。树种、冠幅、墙凹深度取示意值。
      box('西井绿化台基',-25.52,.111,-.68,17.93,.142,10.952,bush);
      for(const z of [-6.202,4.838])box('西井白色花坛石',-25.52,.221,z,18.08,.271,.153,cap);
      for(const x of [-34.521,-16.519])box('西井白色花坛短石',x,.221,-.68,.141,.271,11.04,cap);
      const planter=(n,x,y,z,r,h,m)=>{
        const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,40),m);
        o.position.set(x,y,z);o.name=n;g.add(o);return o;
      };
      planter('西井圆台',-23.113,.271,-1.01,3.229,.237,facade);
      planter('西井圆台内绿地',-23.113,.401,-1.01,2.884,.121,leaf);
      planter('西井庭树',-23.113,3.334,-1.01,.154,5.76,timber);
      for(let i=0;i<9;i++){
        const a=2.3*i,o=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),[leaf,bush][i%2]);
        o.name='西井庭树冠';o.userData.noCollision=true;
        o.position.set(-23.113+1.35*Math.sin(a),5.213+Math.cos(i*1.73),-1.01+1.512*Math.cos(a));
        o.scale.set(1.58,1.326,1.499);o.rotation.y=a;g.add(o);
      }
      // 小场白楼后侧的橙色短檐、浅色遮雨板，按 1 号 12–13 秒和反拍中的白带定位。
      const sienna=paint(0xaa503d);
      for(const x of [25.24,31.903,38.313]){
        for(const z of [-6.076,-2.135])box('东井空廊细柱',x,8.51,z,.215,16.975,.216,facade);
        box('短檐下白立柱',x,7.476,2.756,.27,14.909,.29,porcelain);
        box('东井檐下纵梁',x,14.839,.924,.199,.267,4.356,porcelain);
        box('东井短檐脊托',x,15.025,.924,.183,.461,.184,porcelain);
      }
      box('东井内侧檐板',32.23,16.896,-4.42,17.08,.255,5.718,facade);
      for(let k=1;k<=4;k++){
        const y=3.17*k;
        box('东井内廊窄板',32.237,y,-1.776,17.092,.26,10.785,cap);
        box('东井层间横梁',32.237,y-.187,2.755,17.09,.308,.204,facade);
        box('东井廊下横过板',32.237,y+.574,3.484,17.064,.923,.182,facade);
        box('东井低栏灰边',32.237,y+1.044,3.484,17.073,.055,.215,cap);
      }
      for(const sign of [-1,1]){
        box('东井廊口短挑檐',32.233,15.214,.925+1.343*sign,17.058,.16,2.722,sienna).rotation.x=.144*sign;
        box('东井檐口白线',32.233,15.016,.925+2.68*sign,17.081,.17,.138,facade);
      }
      // 屋顶设备及检修水管。原设施所在楼层在近景中看不见，不改动脚下通路。
      const cabin=(x,z,w,d,h)=>{
        box('内院屋面小间',x,17.174+h/2,z,w,h,d,faded);
        box('内院小间顶盖',x,17.189+h,z,w+.166,.134,d+.17,flat);
        finish('屋面小间通风板',x,z>0?18.189:17.956,z-d/2-.016,w*.56,.615,.045,pane);
        for(let i=0;i<6;i++)finish('矮百叶灰片',x,z>0?17.962+.077*i:17.729+.077*i,z-d/2-.062,w*.551,.029,.041,aluminium);
      };
      cabin(-13.192,-10.066,3.12,4.047,1.485);
      cabin(18.8,9.945,3.261,3.636,1.734);
      const pipe=(a,b)=>{campusBeam(g,'天井屋面明管',a,b,.061,aluminium).userData.noCollision=true;};
      for(const z of [7.969,8.285]){
        pipe([-46.451,17.498,z],[41.747,17.498,z]);
        for(let i=0;i<16;i++)finish('屋面管托',-45.635+i*5.73,17.331,z,.104,.302,.119,cap);
      }
      pipe([37.696,17.49,8.285],[37.696,17.49,15.811]);
      pipe([37.696,17.49,15.818],[18.864,17.49,15.818]);
      pipe([18.864,17.49,15.818],[18.864,17.49,10.227]);
      for(const x of [21.887,40.591]){
        for(const z of [9.993,10.355])for(const k of [0,1])pipe([x+.344*k,17.15,z],[x+.344*k,18.61,z]);
        box('屋顶小弯管红帽',x+.14,18.641,10.174,1.358,.107,1.897,red);
      }
    }
    for(const side of [-1,1]){
      const zz=side*(depth/2-4.4);
      const balcony=name==='西侧内院'&&side<0;
      const depthEnd=fieldEnd?len-(balcony?4.2:7.3):len;
      const frontBox=[balcony?shadow:endMat,endMat,roof,stone,facade,facade];
      if(!balcony){
        campusBox(g,'回形楼南北两翼',(depthEnd-len)/2,8.5,zz,depthEnd,17,8.8,frontBox);
      }else{
        // 按 10.mp4 9.47 秒门厅与竖向白缝分段。只在朝馆首层掏出约 3 m 深的门廊，
        // 保留上层原轮廓和窗材质坐标，后方看不清的室内在深色内墙处截止。
        const left=-len/2,right=left+depthEnd,axis=13.84;
        const segment=(x0,x1,y0,y1,z1,z2,materials=frontBox)=>{
          const m=campusBox(g,'回形楼临路保留墙体',(x0+x1)/2,(y0+y1)/2,(z1+z2)/2,x1-x0,y1-y0,z2-z1,materials);
          const uv=m.geometry.attributes.uv,pt=m.geometry.attributes.position;
          for(let i=0;i<uv.count;i++){
            const f=i>>2;
            const coord=pt.getX(i)+m.position.x;
            const u=f===5?(right-coord)/depthEnd:f===4?(coord-left)/depthEnd:uv.getX(i);
            uv.setXY(i,u,(pt.getY(i)+m.position.y)/17);
          }
        };
        segment(left,right,3.36,17,zz-4.4,zz+4.4);
        segment(left,axis-6.02,0,3.36,zz-4.4,zz+4.4);
        segment(axis+6.02,right,0,3.36,zz-4.4,zz+4.4);
        const returnFace=frontBox.slice();
        returnFace[5]=shadow;
        segment(axis-6.02,axis+6.02,0,3.36,zz-1.46,zz+4.4,returnFace);
      }
      if(balcony)roundedReturn();
      const head=fieldEnd?depthEnd:len,xc=(head-len)*.5;
      campusBox(g,'回形楼平檐',xc,17.03,zz,head+.5,.28,9.12,roof);
      campusBox(g,'回形楼红褐色檐边',xc,16.74,side*(depth/2+.15),head+.6,.57,.3,coping);
      for(let i=1;i<=5;i++)campusBox(g,'内院浅色遮阳带',xc,i*3.37,side*(depth/2-8.7),head,.25,1.46,white);
    }
    for(let k=0;k<=count;k++){
      const xx=fieldEnd?(spans[k][0]+spans[k][1])/2:(len-7.3)*(k/count-.5);
      const width=fieldEnd?spans[k][1]-spans[k][0]:7.3;
      if(fieldEnd&&k===count){endOfWing();continue;}
      if(fieldEnd&&k===2){
        box('中井横廊背墙',21.28,8.5,0,4.87,17,15.48,white);
        continue;
      }
      const ends=fieldEnd?[white,white,roof,stone,white,white]:[endMat,endMat,roof,stone,white,white];
      campusBox(g,'回形楼横向连廊楼板',xx,8.5,0,width,17,depth-17.52,ends);
      for(let j=0;j<5;j++)campusBox(g,'回形楼梯间白腰线',xx,j*3.4+.18,0,width+.44,.31,depth-17.50,white);
    }
    if(fieldEnd)patios();
    batchStaticBoxes(g);
  }
  // 西北回形楼南边的图书馆，1.mp4 00:41–43。门厅白架、东侧的红瓦小亭和旁侧花树可作方位参照。
  {
    const g=blockAt('西侧图书馆',-212,-91,5);
    const wall=(name,x,y,z,w,h,d,m)=>campusBox(g,name,x,y,z,w,h,d,m);
    const dark=paint(0x344746),red=paint(0x9e4235),warm=paint(0xe5d3ae),brown=paint(0x714029);
    const roofM=campusRoofFinish();
    const rows=new THREE.MeshLambertMaterial({map:campusWindows(4,8)});
    const short=new THREE.MeshLambertMaterial({map:campusWindows(4,4)});
    wall('图书馆四层主体',-12,7.4,0,31.5,14.8,16.5,[short,white,roofM,white,white,rows]);
    wall('图书馆西翼灰顶',-12,14.91,0,31.71,.25,16.75,roofM);
    wall('图书馆东翼低楼',14.91,5.62,-1.95,22.4,11.24,12.84,[short,white,roofM,white,white,short]);
    wall('图书馆低楼设备平台',14.91,11.29,-1.93,22.66,.19,12.97,roofM);
    wall('图书馆东翼露台上层',7.82,13.01,-2.1,8.34,3.72,12.47,[white,white,roofM,white,white,white]);
    for(const s of [-1,1]){
      wall('图书馆立面白色柱',s*4.26,7.82,8.68,.46,15.64,.64,white);
      campusBeam(g,'图书馆屋面三角挑架',[s*4.26,15.54,8.68],[0,19.42,3.78],.46,white);
      campusBeam(g,'图书馆屋面三角侧梁',[s*4.26,15.54,-.38],[0,19.42,3.78],.46,white);
      wall('图书馆中轴红砖腰线',0,12.55+s*1.82,8.56,8.4,.32,.53,red);
      wall('图书馆楼顶白色栏板',-12,15.23,s*8.04,31.62,.53,.21,white);
    }
    wall('图书馆门头白色托板',0,12.44,8.47,8.53,4.98,.35,white);
    facadePrint(g,'library','图书馆门头原片匾额',0,12.54,8.847,7.54,2.97);
    for(const f of [0,1,2]){
      const y=f*3.42+1.69;
      wall('图书馆正面玻璃窗',0,y,8.39,8.19,3.21,.105,dark);
      for(let j=0;j<=8;j++)wall('图书馆正面铝框',j-4,y,8.49,.058,3.24,.078,white);
      wall('图书馆正面横档',0,y+.53,8.475,8.12,.079,.096,stone);
      wall('图书馆层间边梁',0,y+1.63,8.50,8.18,.25,.72,white);
    }
    wall('图书馆红色门楣',0,3.49,10.231,8.57,.503,.246,red);
    wall('图书馆入门雨檐',0,3.222,9.21,8.72,.22,2.248,white);
    for(const sign of [-1,1])wall('图书馆侧廊米色棚',6.74+sign*1.42,4.23,7.53,3.09,.16,7.17,warm).rotation.z=-sign*.33;
    for(const t of [2.47,6.2,9.57])for(const sign of [-1,1])wall('图书馆侧廊立柱',6.74+sign*2.44,1.97,t,.15,3.94,.15,white);
    for(const dx of [-2,2])for(const dz of [-1.98,1.98])wall('图书馆东侧屋面小亭柱',20.5+dx,12.78,-.7+dz,.31,2.96,.31,white);
    wall('图书馆小亭白檐',20.5,14.27,-.7,5.1,.19,5.1,white);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(3.86,1.84,4),red);
    roof.name='图书馆东侧红瓦四角亭';roof.position.set(20.5,15.21,-.7);roof.rotation.y=Math.PI*.25;g.add(roof);
// 1 号片 41.86、42.97 秒与 8 号片 42.21、44.51 秒。左翼宽窗、右翼窄窗及屋顶平台。
    const iron=paint(0x77817f),pale=paint(0xdcdad1),steel=paint(0x959b95),ink=paint(0x374046);
    const glass=paint(0x516064),dusk=paint(0x3d494d),accent=paint(0x772f32);
    const trim=(...a)=>{const o=wall(...a);o.userData.noCollision=true;return o;};
    function libraryWindow(x,y,z,w,h,n,grille,tint){
      trim('图书馆分组窗洞',x,y,z,w+.15,h+.115,.076,ink);
      trim('图书馆窗片',x,y,z+.042,w,h,.046,tint);
      for(let i=0;i<=n;i++)trim('图书馆钢窗立梃',x+w*(i/n-.5),y,z+.093,.047,h+.06,.052,iron);
      for(const t of [-.5,.196,.5])trim('图书馆钢窗横梃',x,y+t*h,z+.093,w+.075,.047,.064,pale);
      if(grille){
        for(let i=0;i<=n*3;i++)trim('图书馆窗外防护条',x+w*(i/(n*3)-.5),y-h*.148,z+.184,.021,h*.673,.028,steel);
        for(const t of [-.485,-.207,.177])trim('图书馆窗外钢管',x,y+t*h,z+.187,w+.087,.028,.037,steel);
      }
      trim('图书馆浅色窗台',x,y-h*.5-.092,z+.113,w+.266,.121,.359,pale);
    }
    // 保留背面原窗材质。实拍方向用嵌套窗片而不把两层窗线叠在一起。
    for(let i=0;i<4;i++){
      const x=-24.70+i*5.615;
      for(const j of [0,1,2]){
        const y=5.182+j*3.722;
        libraryWindow(x,y,8.269,j===2?5.119:3.701,j===2?2.282:1.723,6,j!==2,j===2?dusk:glass);
      }
      trim('图书馆高窗外侧钢栏',x,12.434,8.69,5.572,.069,.073,iron);
      trim('图书馆高窗下方遮阳带',x,11.394,8.49,5.693,.202,.646,white);
    }
    wall('图书馆空调机位',-6.278,7.119,8.693,1.195,.71,.607,pale);
    for(let i=0;i<7;i++)trim('图书馆外机栅',-6.477+.102*i,7.117,9.006,.056,.525,.041,iron);
    trim('图书馆检修管',-5.479,8.027,8.529,.091,6.56,.084,steel);
    wall('图书馆东翼顶层前墙',15.041,9.542,5.19,22.353,3.406,1.664,white);
    for(let j=0;j<7;j++){
      const x=5.517+3.134*j;
      libraryWindow(x,9.693,6.039,j===0?2.027:1.473,1.948,j===0?4:3,true,j%2?glass:dusk);
      for(const y of [1.897,5.48])libraryWindow(x,y,4.501,2.686,1.876,4,true,j%3?glass:dusk);
    }
    for(let j=0;j<3;j++)trim('图书馆东翼红砖裙',5.959,j*3.755+.682,4.629,4.114,1.296,.075,red);
    trim('图书馆东侧顶层白板梁',15.151,7.855,5.65,22.505,.266,.971,pale);
    wall('图书馆东翼侧栏',25.967,11.633,-1.151,.289,.709,14.451,pale);
    wall('图书馆东翼平台外栏',15.003,11.619,5.92,22.389,.627,.21,white);
    wall('图书馆东翼栏帽',15.003,11.964,5.92,22.553,.106,.267,steel);
    wall('图书馆东翼平台收边',15.157,11.301,5.266,22.653,.176,1.752,roofM);
    wall('图书馆平台花架',4.479,15.088,3.699,.791,.687,9.535,pale);
    for(let k=0;k<2;k++)libraryWindow(6.158+3.562*k,13.379,4.172,3.274,1.892,5,false,dusk);
    // 中央门洞后是透暗的内墙。顶棚外沿向前伸到玻璃外侧。
    wall('图书馆正门左侧瓷墙',-4.121,1.876,8.966,.461,3.864,1.596,red);
    wall('图书馆正门右侧瓷墙',4.104,1.876,8.966,.448,3.864,1.596,red);
    for(const x of [-3.661,3.655]){
      wall('图书馆门框方柱',x,1.727,8.625,.31,3.542,.391,stone);
      wall('图书馆柱外白边',x,1.727,8.853,.105,3.542,.08,white);
    }
    for(const x of [-1.407,-.08,.08,1.407]){
      trim('图书馆入口玻璃竖边',x,1.423,8.578,.057,2.891,.063,steel);
      trim('图书馆推门扶手',x,1.067,8.649,.036,.403,.08,warm);
    }
    trim('图书馆红色上亮窗',0,9.771,8.587,7.828,.676,.094,accent);
    for(let i=0;i<8;i++)trim('图书馆上亮竖框',i*1.013-3.546,9.784,8.652,.053,.734,.058,iron);
    for(const y of [3.524,6.846]){
      trim('图书馆窗前浅色栏板底',0,y+.021,8.804,7.916,.189,.702,white);
      for(let j=0;j<=16;j++)trim('图书馆窗前栏杆',j*.465-3.72,y+.583,9.089,.035,1.02,.035,iron);
      for(const t of [.111,.518,1.098])trim('图书馆窗前横栏',0,y+t,9.089,7.574,.051,.057,steel);
    }
    // 图书馆匾额背板、上檐及穿过三角架的细拉杆。
    for(let j=0;j<17;j++)trim('图书馆门头红色分层',0,10.731+j*.221,8.716,7.964,.217,.139,red);
    trim('图书馆三角额顶横杆',0,15.56,8.543,8.566,.329,.527,pale);
    wall('图书馆挑架金属竖撑',0,17.293,3.77,.071,4.246,.075,steel);
    for(const s of [-1,1])campusBeam(g,'图书馆白架横撑',[s*4.25,15.544,-.38],[s*4.25,15.544,8.7],.219,white);
    // 画面右侧为草灰色双坡棚、露台和砖红小亭。棚下留出整条横向通道。
    wall('图书馆侧厅低檐平台',13.386,3.557,7.477,7.94,.334,6.107,white);
    wall('图书馆侧厅红檐带',13.384,3.581,10.567,7.986,.587,.291,red);
    for(const x of [9.756,16.932])wall('图书馆侧厅细柱',x,1.704,10.071,.226,3.508,.238,pale);
    const lamp=paint(0xa18669);
    for(const x of [5.047,6.742,8.441]){
      const y=x<6||x>8?3.84:4.227;
      trim('图书馆侧棚头铜色饰框',x,y,11.22,.761,.566,.094,brown);
      trim('侧棚头浅色内格',x,y,11.279,.595,.424,.04,lamp);
      for(let i=0;i<4;i++)trim('棚檐铜格',x-.216+.144*i,y,11.324,.025,.38,.024,brown);
    }
    for(const s of [-1,1]){
      campusBeam(g,'图书馆侧廊前挑白边',[6.74,4.732,11.197],[6.74+s*2.896,3.751,11.197],.126,white);
      for(let i=0;i<10;i++)campusBeam(g,'图书馆侧棚压条',[6.74,4.791,4.289+i*.746],[6.74+s*2.83,3.817,4.289+i*.746],.051,pale);
    }
    // 屋顶深色区域在两帧中轮廓不规则。只表现边线和深色平面，不推定水深或用途。
    const outline=new THREE.Shape();
    outline.moveTo(-3.511,-1.813);
    outline.bezierCurveTo(-3.791,-3.114,-.974,-2.29,1.383,-2.456);
    outline.bezierCurveTo(3.914,-2.71,3.974,-.317,3.676,1.654);
    outline.bezierCurveTo(1.942,3.097,-2.97,1.647,-3.394,.918);
    outline.closePath();
    for(const k of [0,1]){
      const bed=new THREE.Mesh(new THREE.ShapeGeometry(outline,40),k?ink:red);
      bed.name=k?'图书馆低屋面深色区域':'低屋面不规则砖边';
      bed.position.set(14.87,11.434+.016*k,-.639);bed.rotation.x=-Math.PI/2;bed.scale.setScalar(k?.947:1.033);g.add(bed);
    }
    for(const s of [-1,1]){
      wall('低屋面小亭矮座',20.5,11.722,-.7+s*1.993,4.218,.658,.29,white);
      campusBeam(g,'小亭屋脊瓦',[20.5,16.104,-.70],[20.5+2.629*s,14.372,-3.296],.107,red);
      campusBeam(g,'小亭屋脊瓦',[20.5,16.104,-.70],[20.5+2.629*s,14.372,1.896],.107,red);
    }
    batchStaticBoxes(g);
  }
// 1 号片 43.75–46.49 秒、8 号片 49.76 秒和 16 号片 19.23 秒。
  // 临路白楼、彩阶和两侧围网使用同一套场心坐标。没有为屋顶红道推定看不见的楼梯。
  {
    const A=PRIMARY_APPROACH,F=A.smallPitch;
    const makeBlock=(name,x,z)=>{
      const g=blockAt(name,...F.point(x,z),7.3);
      g.position.y=CAMPUS_PLAN.primary.paving;return g;
    };
    const tile=paint(0xeae7dc),cream=paint(0xdedccb),oxide=paint(0x93423d);
    const iron=paint(0x244e44),shade=paint(0x384143),ink=paint(0x566666),pewter=paint(0x818986);
    const concrete=paint(0xada995),dark=paint(0x283038);
    const color=[0xb42143,0x2789bf,0x2aa58a,0xefae36].map(paint);
    const trim=(q,n,x,y,z,w,h,d,m)=>{
      const o=campusBox(q,n,x,y,z,w,h,d,m);o.userData.noCollision=true;return o;
    };
    const screened=(c,f)=>{
      const map=makeTex(256,256,(b,w,h)=>{
        b.clearRect(0,0,w,h);b.fillStyle='#ffffff';
        for(let i=0;i<16;i++){
          b.fillRect(i*16,0,f,h);b.fillRect(0,i*16,w,f);
        }
      });
      map.wrapS=map.wrapT=THREE.RepeatWrapping;
      const m=new THREE.MeshLambertMaterial({map,color:c,side:THREE.DoubleSide,transparent:true,opacity:.79,depthWrite:false});
      m.userData.campusSurfaceHint='metal';return m;
    };
    const grill=screened(0x1d4436,.86),netting=screened(0xedece1,.71);
    function net(g,name,x,y,z,w,h,yaw,m,pitch=.102){
      const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/(16*pitch),uv.getY(i)*h/(16*pitch));
      const s=new THREE.Mesh(geo,m);s.position.set(x,y,z);s.rotation.y=yaw;
      s.name=name;s.userData.noSupport=true;g.add(s);return s;
    }
    const g=makeBlock('西北条纹小球场',0,0);
    const B=(...a)=>campusBox(g,...a),T=(...a)=>trim(g,...a);
    const turf=makeRecipe(1344,2240,(ctx,w,h)=>{
      ctx.fillStyle='#173820';ctx.fillRect(0,0,w,h);
      ctx.save();ctx.translate(w/2,h/2);ctx.scale(w/28.5,h/47);
      // 深浅交错草带共十二条。两对黄色弧线不附加虚构的篮板。
      for(let i=0;i<12;i++){
        const x=-14.26,z=-23.5+47*i/12,top=i%2?'#418f2d':'#1e5728',bottom=i%2?'#479431':'#1a5629';
        const d=ctx.createLinearGradient(x,z,14.25,z+3.92);
        d.addColorStop(0,top);d.addColorStop(.46,bottom);d.addColorStop(1,top);
        ctx.fillStyle=d;ctx.fillRect(x,z,28.53,47/12+.026);
      }
      ctx.strokeStyle='#f6f3dc';ctx.lineWidth=.095;
      ctx.strokeRect(-12.72,-21.75,25.44,43.5);
      const arc=(x,z,r,a,b)=>{ctx.beginPath();ctx.arc(x,z,r,a,b);ctx.stroke();};
      arc(0,0,3.492,0,Math.PI*2);
      ctx.beginPath();ctx.moveTo(-12.72,0);ctx.lineTo(12.72,0);ctx.stroke();
      for(const s of [-1,1]){
        ctx.strokeRect(-7.58,s*21.75,15.16,-s*5.86);
        ctx.strokeRect(-3.175,s*21.75,6.35,-s*2.21);
        arc(0,s*17.12,2.735,s>0?Math.PI+.46:.46,s>0?2*Math.PI-.46:Math.PI-.46);
        arc(0,s*17.12,.058,0,2*Math.PI);
        for(const a of [-1,1]){
          const start=s>0?(a>0?Math.PI:1.5*Math.PI):(a>0?.5*Math.PI:0);
          arc(a*12.72,s*21.75,.467,start,start+Math.PI/2);
        }
      }
      ctx.strokeStyle='#e5d53c';ctx.lineWidth=.141;
      for(const z of [-11.15,11.15])for(const s of [-1,1]){
        const a=s>0?Math.PI*.5:-Math.PI*.5;
        arc(12.59*s,z,6.915,a,a+Math.PI);
      }
      ctx.restore();
      let seed=7283;
      for(let z=0;z<h;z+=64){
        const pix=ctx.getImageData(0,z,w,Math.min(64,h-z)),texels=pix.data;
        for(let i=0;i<texels.length;i+=4){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const fleck=((seed>>>24)-128)*.119;
          texels[i]+=fleck;texels[i+1]+=fleck;texels[i+2]+=fleck*.89;
        }
        ctx.putImageData(pix,0,z);
      }
    });
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(28.5,47),new THREE.MeshLambertMaterial({map:turf}));
    mesh.name='西北小足球场';mesh.rotation.x=-Math.PI/2;mesh.position.y=F.grass;g.add(mesh);
    B('条纹小场草毯基层',0,-.094,0,28.49,2*(.092+F.grass),46.995,iron);
    for(const s of [-1,1]){
      const z=s*21.80;
      for(const x of [-2.46,2.46]){
        B('西北小场门柱',x,1.084,z,.082,2.143,.082,white);
        B('小球门底脚',x,.124,z+.751*s,.066,.079,1.532,white);
        B('小球门顶回折',x,2.124,z+.282*s,.068,.066,.581,white);
        campusBeam(g,'球门倾斜后撑',[x,2.124,z+.543*s],[x,.123,z+1.5*s],.064,white);
      }
      B('西北小场横梁',0,2.135,z,5.03,.086,.086,white);
      B('小球门后横管',0,.117,z+1.49*s,4.962,.069,.057,white);
      const mesh=net(g,'小足球门拦网',0,1.113,z+1.022*s,4.85,2.174,0,netting,.123);
      mesh.rotation.x=-s*.448;
    }
// 10 号片 8.67 秒、8 号片 49.76 秒为两个方向的围网。入口位置在树和门板间估定。
    // 围网和框杆使用同一条开口边线，禁止越过栏网，也不在球员通过的高度叠第二道透明墙。
    const netH=4.29;
    for(const s of [-1,1]){
      const x=s*14.24,[a,b]=s<0?F.outlet:F.stairGate;
      for(const [p,q] of [[-23.5,a],[b,23.5]]){
        const n=Math.ceil((q-p)/3.8);
        for(let j=0;j<=n;j++)B('小场围网立杆',x,netH/2,p+(q-p)*j/n,.081,netH,.081,iron);
        for(const y of [.157,2.18])B('小场围网横杆',x,y,(p+q)/2,.057,.055,q-p,iron);
        net(g,'条纹球场长边铁网',x,netH/2+.03,(p+q)/2,q-p,netH-.06,Math.PI/2,grill);
      }
      B('小场围网通顶横杆',x,netH,0,.073,.076,47,iron);
      B('小场铁网门框',x,2.581,(a+b)/2,.098,.096,b-a,iron);
      net(g,'小场门梁上方铁网',x,(2.58+netH)/2,(a+b)/2,b-a,netH-2.58,Math.PI/2,grill);
      const z=s*23.5;
      for(let j=1;j<8;j++)B('球网端柱',-14.24+j*3.56,netH/2,z,.074,netH,.074,iron);
      for(const y of [.135,2.43,netH])B('小场端部护边',0,y,z,28.49,.072,.073,iron);
      net(g,'条纹球场端部拦网',0,netH/2+.034,z,28.49,netH-.07,0,grill);
      // 边线中部的两只小门框，前方不插立柱。
      const u=s*12.97;
      for(const v of [-.833,.833]){
        B('条纹球场训练门侧杆',u,.641,v,.049,1.111,.05,tile);
        campusBeam(g,'训练门边撑',[u,1.161,v],[u+s*.842,.134,v],.04,tile);
        B('训练门地脚',u+s*.431,.109,v,.885,.046,.052,tile);
      }
      B('条纹球场训练门上杆',u,1.191,0,.046,.046,1.708,tile);
    }
    for(let k=0;k<4;k++)T('西网小挂板',-14.306,2.862,2.38+k*3.813,.046,.949,1.24,k%2?cream:white);
    for(let k=0;k<2;k++)T('围网门外长横牌',-14.303,3.129,-6.24+4.975*k,.051,1.69,4.845,tile);
    // 16 号片 19.23 秒。背向球场的体育馆下沿是低窗、立带和连续砖台。
    B('球门后贴砖裙墙',2.62,2.637,29.321,35.77,5.409,1.472,cream);
    const leaf=[paint(0x395b32),paint(0x436336)];
    for(let k=-2;k<3;k++){
      const x=1.379+k*6.79;
      T('西北球门对面下窗',x,2.181,28.537,5.79,1.731,.142,shade);
      T('球门外侧高窗',x,4.379,28.533,6.091,1.493,.149,ink);
      for(let i=-4;i<=4;i++)T('球门后窗钢条',x+i*.614,2.177,28.451,.063,1.747,.069,pewter);
      B('条纹球场端部矮花台',x,.394,27.972,5.034,.787,1.213,oxide);
      T('端部花台压顶',x,.81,27.952,5.149,.093,1.31,stone);
      T('端部矮灌木',x,1.092,28.019,4.586,.5,.923,leaf[k&1]);
    }
    T('球门上沿连续挑板',2.62,5.359,28.36,35.9,.271,1.692,stone);
    // 蓝色和铁锈红两段低檐。低墙彩绘只重现可辨的连续色块。
    const redTin=paint(0x914836),skyTin=paint(0x74acc6);
    B('北场浅色端墙',-5.36,2.286,-26.924,18.4,4.76,3.796,white);
    B('北场背靠横向校舍',1.16,2.373,-33.22,41.19,5.154,8.9,[tile,tile,roof,stone,ink,ink]);
    B('北场蓝棚后深色门窗',11.441,1.956,-28.742,15.54,4.073,.189,dark);
    for(let i=0;i<=4;i++)B('北场蓝檐立柱',4.118+3.581*i,2.226,-25.085,.157,4.579,.162,iron);
    for(const [x,w,m]of [[-5.37,18.685,redTin],[11.62,15.305,skyTin]]){
      B('球场北侧彩钢瓦',x,4.7,-26.701,w,.205,5.342,m).rotation.x=.085;
      for(let j=0;j<w;j+=.674)T('球场北檐凸筋',x-w*.5+j,4.822,-26.69,.064,.077,5.341,cream).rotation.x=.085;
    }
    const paintBand=makeTex(1024,96,(ctx,w,h)=>{
      ctx.fillStyle='#338dcc';ctx.fillRect(0,0,w,h);
      const stripes=['#ffb32f','#e34150','#57b64f','#1a68bd','#ffed34'];
      for(let i=0;i<28;i++){
        ctx.fillStyle=stripes[(i*3+1)%5];ctx.fillRect(i*39,0,39,h);
        ctx.fillStyle=stripes[i%5];ctx.beginPath();ctx.moveTo(i*39,h);
        ctx.lineTo((i+1)*39,0);ctx.lineTo((i+1)*39,h);ctx.closePath();ctx.fill();
      }
    });
    const band=new THREE.Mesh(new THREE.PlaneGeometry(18.29,1.27),new THREE.MeshLambertMaterial({map:paintBand}));
    band.position.set(-5.35,.706,-24.984);band.name='球门对面三角形彩墙';band.userData.noCollision=true;g.add(band);
    for(let i=0;i<=8;i++)T('北侧墙面竖缝',-14.43+i*2.267,2.92,-24.971,.046,3.204,.058,pewter);
    // 8、10 号片能看到北侧后排楼廊。下方遮挡区域用墙面收口。
    const banded=new THREE.MeshLambertMaterial({map:campusWindows(5,12)});
    B('条纹球场背后横楼',.09,9.507,-38.57,46.98,19.054,8.884,[banded,banded,roof,stone,banded,white]);
    B('条纹球场背后砖红梯间',-19.76,9.643,-33.508,3.94,19.383,2.074,oxide);
    for(let j=1;j<5;j++){
      const y=3.834*j;
      B('北侧后排红砖栏板',.16,y+.414,-32.25,36.82,1.055,.21,oxide);
      B('后排白色层间挑板',.16,y-.086,-33.18,36.91,.226,2.418,tile);
      T('后排栏板压顶',.16,y+.981,-32.235,36.82,.085,.311,white);
    }
    B('北侧临场后楼挑檐',.16,18.828,-33.18,36.98,.98,2.41,tile);
    B('北场低楼窗口',8.68,5.73,-30.64,18.74,2.093,5.65,ink);
    B('北场低楼红顶',8.672,6.799,-30.54,19.045,.294,6.079,redTin);
    B('北场低楼白檐',8.672,6.603,-27.58,19.065,.343,.154,tile);
    for(let j=0;j<13;j++)T('低楼亮窗框',-.496+j*1.521,5.6,-27.765,.088,1.95,.123,white);
    batchStaticBoxes(g);
// 球场台阶通向临路楼的架空门廊。16 号片 19.23、20.75 秒可见成对色带，
    // 结合 1 号片 46.2 秒的梯口比例。最下两道、踢面高度和门后进深为估计。
    const b=makeBlock('西北临路楼与屋顶小跑道',0,0);
    const box=(...a)=>campusBox(b,...a),trimBox=(...a)=>trim(b,...a);
    const {start,step,rise,steps,axis,width}=F.stair;
    const end=start+steps*step,top=rise*steps;
    const shades=[color[3],color[2],color[1],color[0]];
    for(let i=0;i<steps;i++){
      const u=start+(i+.5)*step,h=(i+1)*rise;
      box('临场彩梯石踏面',u,(h-.09)/2,axis,step+.001,h+.09,width,stone).userData.flightTread=true;
      trimBox('临场彩梯踢面',u-.5*step-.006,h-.5*rise,axis,.014,rise-.012,width-.015,shades[Math.floor(i/2)%4]);
      if(i%4<2)trimBox('彩色梯右侧琴键',u-.5*step-.015,h-.5*rise,axis+width*.279,.018,rise-.022,1.228,dark);
    }
    box('临路楼梯口进深平台',(end+26.67)/2,(top-.09)/2,axis,26.67-end+.003,top+.09,width+.42,stone).userData.flightTread=true;
    const landingY=top+2.992;
    for(const s of [-1,1]){
      const z=axis+s*(width+.175)/2;
      const shape=new THREE.Shape([[start-.118,-.07],[end+.22,-.07],[end+.22,top+1.061],[start-.118,1.005]].map(([x,y])=>new THREE.Vector2(x,y)));
      const flank=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:false,steps:1}),white);
      flank.position.z=z-.09;flank.name='彩阶两边浅砖墙';b.add(flank);
      campusBeam(b,'彩梯墙头防滑沿',[start-.116,1.019,z],[end+.242,top+1.068,z],.117,pewter);
      box('彩梯平台边墙',23.107,top+.176,z,6.91,1.757,.207,cream);
      box('彩阶门廊方柱',end+.54,(top+landingY)/2,z,.536,landingY-top+.186,.373,cream);
    }
    box('临场彩梯门楣',end+.42,landingY-.123,axis,.62,.441,width+.79,cream);
    box('彩阶后墙暗门',26.35,top+1.402,axis,.204,2.95,width,shade);
    for(let j=0;j<=6;j++)box('彩色梯后窗分格',26.22,top+1.402,axis+width*(j/6-.5),.067,2.86,.054,pewter);
    box('彩色梯后窗横档',26.236,top+2.149,axis,.065,.082,width,cream);
    const shadowRoof=paint(0x777774);
    for(const i of [1,2]){
      box('临场楼门灯',end+1.94*i,landingY-.189,axis,.404,.078,1.28,white);
      box('临场廊顶浅梁',end+2.01*i+.54,landingY-.169,axis,.248,.239,width+.5,shadowRoof);
    }
    box('彩阶廊后楼体',35.09,2.914,-1.232,17.12,5.937,45.646,ink);
    const north=-24.05,south=21.68;
    const u=31.81,len=south-north,cz=(north+south)/2;
    const siding=new THREE.MeshLambertMaterial({map:campusWindows(4,9)});
    const sideface=new THREE.MeshLambertMaterial({map:campusWindows(4,6)});
    box('临路楼五层楼体',u,10.709,cz,23.18,9.882,len,[siding,white,roof,stone,sideface,sideface]);
    for(const [a,p]of [[north,axis-width*.5-.138],[axis+width*.5+.138,south]]){
      const depth=p-a,Z=(a+p)/2;
      box('彩梯两侧校舍底层',23.676,2.877,Z,6.833,5.87,depth,white);
      box('临场首层砖墙基脚',20.138,.438,Z,.28,.924,depth,cream);
      const count=Math.max(1,Math.round(depth/4.321));
      for(let i=0;i<count;i++){
        const z=a+depth/count*(i+.5),d=depth/count-.371;
        for(const [y,h]of [[1.878,1.779],[4.528,1.72]]){
          trimBox('条纹场边上下窗带',20.225,y,z,.134,h,d,shade);
          for(let k=0;k<=6;k++)trimBox('条纹场边细窗框',20.118,y,z-d/2+k*d/6,.066,h+.032,.046,pewter);
          trimBox('树后首层横档',20.103,y+.354,z,.071,.058,d,cream);
        }
        trimBox('条纹场边瓷片画底色',19.959,.54,z,.102,.775,d+.29,[tile,ink,cream][i%3]);
        for(let k=0;k<=5;k++){
          const y=.53+.072*Math.sin(k*1.28);
          trimBox('条纹场边斜方彩砖',19.893,y,z-d*.435+k*d*.172,.063,.412,.423,color[(i+k)%4]).rotation.x=.765;
        }
      }
    }
    // 天台下方一层是开敞外廊。三层窄红线、窗带和两组百叶按正视画面定位。
    for(let j=0;j<3;j++){
      const h=5.801+j*3.298;
      box('临路楼红色瓷砖腰线',20.118,h,cz,.281,.295,len+.131,oxide);
      for(let i=0;i<4;i++){
        const z=-18.35+i*11.421;
        for(const s of [-1,1]){
          const m=z+s*2.339,glass=((i+j)%2===1?shade:ink);
          trimBox('临路楼教室深色窗',20.121,h+1.993,m,.208,1.924,4.317,glass);
          for(let k=0;k<6;k++)trimBox('临路楼银灰竖框',19.978,h+1.993,m-2.15+k*.86,.071,1.99,.047,cream);
          for(const dh of [1.021,2.35,2.976])trimBox('临路楼银灰横档',19.966,h+dh,m,.073,.053,4.344,cream);
        }
        if(i===3)continue;
        for(const s of [-1,1]){
          const mid=z+5.706+s*.456;
          trimBox('临路楼通风小百叶',20.162,h+2.353,mid,.111,.616,.706,pewter);
          for(let k=0;k<5;k++)trimBox('临路楼百叶横片',20.073,h+2.088+k*.133,mid,.105,.058,.722,cream);
          trimBox('临路楼方孔',20.121,h+1.531,mid,.149,.234,.236,dark);
        }
      }
    }
    for(const z of [-18.91,-11.85,2.26,6.8]){
      box('树后外机白壳',19.89,3.185,z,.595,.667,.961,cream);
      trimBox('树后外机圆扇',19.579,3.19,z-.095,.056,.537,.563,pewter);
    }
    box('屋顶跑道下退进白楼',33.69,17.06,cz,19.416,3.14,len,[sideface,shade,roof,stone,white,white]);
    box('屋顶红道下方廊板',u,15.582,cz,23.364,.234,len,tile);
    box('屋顶红道下方长栏板',20.027,15.794,cz,.448,1.187,len,white);
    box('屋顶走廊赭红线',19.781,15.357,cz,.099,.194,len+.057,oxide);
    const height=18.866;
    box('小跑道屋面板',u,height-.217,cz,23.911,.411,len+.296,cream);
    trimBox('上层外廊暗顶',21.94,height-.452,cz,4.076,.066,len,shade);
    for(let i=0;i<8;i++)trimBox('上层外廊暗横梁',21.91,height-.603,cz+(i-3.5)*len/8,4.137,.37,.286,ink);
    box('临路红道下挑檐',19.85,height-.187,cz,.442,.337,len+.389,oxide);
    for(let j=0;j<=8;j++)box('临路楼上廊口白色柱',20.038,17.478,north+.22+(len-.44)*j/8,.377,2.231,.296,white);
    for(let j=0;j<12;j++)trimBox('临路楼上廊后窗',23.966,17.052,north+1.836+j*len/12,.118,2.32,2.794,ink);
    const track=makeRecipe(768,1536,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/23.52,h/45.68);
      c.fillStyle='#ae4042';c.fillRect(-12,-23,24,46);
      c.strokeStyle='#e9c3a8';c.lineWidth=.071;
      for(let r=6.4;r<11;r+=1.08){
        c.beginPath();c.moveTo(-r,-10);c.arc(0,-10,r,Math.PI,2*Math.PI);
        c.lineTo(r,10);c.arc(0,10,r,0,Math.PI);c.closePath();c.stroke();
      }
      c.strokeRect(-6.12,-11.45,12.24,22.9);
      c.beginPath();c.arc(0,0,1.56,0,Math.PI*2);c.stroke();
      c.beginPath();c.moveTo(-6.1,0);c.lineTo(6.1,0);c.stroke();
      for(const s of [-1,1]){
        c.strokeRect(-2.2,s*11.4,4.4,-s*4.4);
        c.beginPath();c.arc(0,7*s,1.953,0,2*Math.PI);c.stroke();
      }
      c.lineWidth=.053;
      for(let i=0;i<5;i++){
        c.beginPath();c.moveTo(6.4+i,-10+.092*i);c.lineTo(7.387+i,-10+.092*i);c.stroke();
      }
    });
    const surface=new THREE.Mesh(new THREE.PlaneGeometry(23.52,len),new THREE.MeshLambertMaterial({map:track}));
    surface.rotation.x=-Math.PI/2;surface.position.set(u,height,cz);surface.name='西北屋顶红色环形跑道';b.add(surface);
    for(const s of [-1,1]){
      const xx=u+s*11.793,z=cz+s*len/2;
      for(let j=0;j<17;j++)box('小跑道长边立杆',xx,height+1.234,north+len*j/16,.263,2.51,.24,white);
      for(let j=1;j<=7;j++)box('小跑道端部立杆',u-11.792+j*2.948,height+1.234,z,.214,2.51,.249,white);
      for(const [dy,h] of [[.232,.512],[2.399,.172]]){
        box('小跑道围网压梁',xx,height+dy,cz,.267,h,len+.216,white);
        box('小跑道端部压梁',u,height+dy,z,23.683,h,.258,white);
      }
      net(b,'楼顶红道长边网',xx,height+1.342,cz,len,2.023,Math.PI/2,grill,.134);
      net(b,'楼顶红道端网',u,height+1.342,z,23.52,2.023,0,grill,.134);
    }
    batchStaticBoxes(b);
  }
  // 小学部操场对面的上下球场、廊梯和通路由 primary-court.js 生成。

  // 南侧道路依次连接临街低楼和高三西侧的南北路，保留临路绿化。
  function street(name,a,b,width){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const g=blockAt(name,(a[0]+b[0])/2,(a[1]+b[1])/2,-Math.atan2(dz,dx)*180/Math.PI);
    campusBox(g,name+'车道',0,0,0,len,.06,width,asphalt);
    for(const s of [-1,1]){
      campusBox(g,'路缘石',0,.08,s*(width/2+.1),len,.14,.2,stone);
      campusBox(g,'路边行走带',0,.035,s*(width/2+1.6),len,.09,2.8,block);
      campusBox(g,'浅色路缘线',0,.039,s*(width/2-.45),len,.016,.12,mark);
    }
    for(let k=-len/2+4;k<len/2-1;k+=8)campusBox(g,'道路中分线',k,.039,0,3.2,.016,.135,mark);
    batchStaticBoxes(g);
  }
  const r=CAMPUS_PLAN.sideRoad;
  const zSouth=x=>r.center+(x-CAMPUS_PLAN.street.west)*r.grade;
  street('南侧横路',[-293,zSouth(-293)],[r.end,zSouth(r.end)],14.91);
  street('北侧校园道路',[-290,-172],[-98,-183],13);
  // 西侧进校轴、树列与水池在 primary-approach.js 中按门柱和体育馆定位。
  // 北侧白楼后沿有车道通向下穿路，统一取下层路面标高。
  {
    const g=blockAt('白楼背面临路小平台',-54,-147,0);
    for(let j=0;j<4;j++){
      campusBox(g,'临路下层窗带',-.95,-2.32,-14+j*8,.19,1.97,6.92,shadow);
      for(const dz of [-2,0,2])campusBox(g,'临路窗间细柱',-1.12,-2.30,-14+j*8+dz,.08,2.13,.1,white);
    }
    batchStaticBoxes(g);
  }
  const carBay=blockAt('路边停车带',-217,zSouth(-217)+10.84,-4.8);
  campusBox(carBay,'临路停车面层',0,.02,0,109,.10,4.8,stone);
  for(let x=-54;x<55;x+=5.4)campusBox(carBay,'停车位分界',x,.08,0,.085,.015,4.45,mark);
  batchStaticBoxes(carBay);
  // 靠城市的背景体块只衬托真实校舍高度，避免用远景高楼填充校园内部。
  for(const [x,z,w,d,n] of [[-227,159,53,24,5],[-169,161,34,22,15],[-123,164,35,36,18],
    [-157,213,54,18,4],[-213,211,41,22,8],[-252,225,25,36,5],[-273,6,23,64,6]]){
    const mass=addBuilding(x,z,w,d,n*3.3,campusWindows(n,Math.round(w/4.6)),0xbabbb3,0,district);
    mass.name='临街远景低楼';
  }
  // 2.mp4 00:50–54 和西侧俯拍均能看到屋顶逐排降低的街区。
  // 远景采用简化体量，它们不属于已定位的教学楼。
  const cityFrame=new THREE.MeshLambertMaterial({color:0x63666b});
  const glazing=new THREE.MeshLambertMaterial({color:0x475763});
  const concrete=new THREE.MeshLambertMaterial({color:0xbeb7a9});
  for(const [x,z,w,d,h] of [[-123,164,35,36,59.4],[-169,161,34,22,49.5],[-45,311,42,28,72],[-47,361,42,31,68]]){
    for(const s of [-1,1]){
      for(const u of [-.37,-.25,-.12,.12,.25,.37]){
        box('街景塔楼竖窗',x+w*u,h*.51,z+s*(d/2+.06),w*.085,h*.94,.16,glazing);
        box('街景塔楼竖向白框',x+w*(u+.051),h*.51,z+s*(d/2+.22),.49,h*.95,.43,concrete);
        box('街景塔楼侧窗',x+s*(w/2+.06),h*.51,z+u*d,.16,h*.94,d*.093,glazing);
      }
      for(let y=3.3;y<h;y+=3.3){
        box('塔楼阳台栏板',x,y,z+s*(d/2+.20),w+.23,.51,.48,cityFrame);
        box('塔楼侧面栏板',x+s*(w/2+.22),y,z,.51,.49,d+.4,cityFrame);
      }
      box('塔楼屋顶小机房',x+s*w*.31,h+1.65,z,w*.24,3.4,d*.43,white);
      box('塔楼屋顶护墙',x,h+.79,z+s*(d/2-.2),w,.99,.38,white);
      box('塔楼屋顶侧护墙',x+s*(w/2-.2),h+.79,z,.38,.99,d,white);
    }
  }
  for(const [x,z,w,d,n] of [[-6,215,88,10,4],[-10,231,81,9.6,5],[-21,246,55,12,4],
    [35,236,19.8,9.83,4],[37,260,23.5,12.3,4],[-32,275,32,15,3]]){
    const g=blockAt('后综合楼以南邻近街坊',x,z,-5.4);
    const facade=new THREE.MeshLambertMaterial({map:campusWindows(n,Math.round(w/4))});
    const side=new THREE.MeshLambertMaterial({map:campusWindows(n,3)});
    const H=n*3.2;
    campusBox(g,'南侧街坊条形楼',0,H/2,0,w,H,d,[side,side,roof,white,facade,facade]);
    for(const s of [-1,1]){
      campusBox(g,'街坊楼顶红瓦压边',0,H+.21,d*.5*s,w+.4,.42,.33,coping);
      for(let level=1;level<n;level++)campusBox(g,'邻近街坊白色檐带',0,level*3.2,s*d*.5,w+.52,.24,.97,white);
    }
    batchStaticBoxes(g);
  }
  street('后街车道',[-54,258],[57,267],7.2);
  street('山脚窄路',[89,233],[15,332],5.3);
  street('南侧街坊通道',[-51,252],[-51,206],5.6);
  // 画面右上方的大白顶位于树林之后，和高三楼之间隔着街区及水面。
  {
    const g=blockAt('东南远处的浅色大屋顶',105,306,-19.6);
    const face=new THREE.MeshLambertMaterial({map:campusWindows(2,12)});
    campusBox(g,'远处大跨度楼体',0,4.15,0,72,8.3,72,[face,face,white,white,face,face]);
    const topM=new THREE.MeshLambertMaterial({color:0xeae9e2});
    const p=[-37,8.31,-37,-37,8.31,37,37,8.31,37,37,8.31,-37,0,13.35,0];
    const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geom.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);geom.computeVertexNormals();
    const hip=new THREE.Mesh(geom,topM);hip.name='远景白色四坡顶';g.add(hip);
    const shape=new THREE.Shape();
    shape.moveTo(-33,-34);shape.bezierCurveTo(-48,-41,-36,-72,-18,-84);
    shape.bezierCurveTo(12,-94,38,-78,32,-45);shape.lineTo(29,-34);shape.closePath();
    const water=new THREE.Mesh(new THREE.ShapeGeometry(shape),paint(0x566d4d));
    water.rotation.x=-Math.PI/2;water.position.y=.06;water.name='东南街区远处水塘';g.add(water);
    batchStaticBoxes(g);
  }
  // 航拍可见的街坊仅保留轮廓与屋顶，不指定楼名和楼层用途。
  const terraces=new THREE.Group();terraces.name='西侧街坊远景';district.add(terraces);
  const stucco=[paint(0xaba79d),paint(0xcac3b7),paint(0xc0b6a3)];
  const tops=[paint(0xa76252),campusRoofFinish(),campusRoofFinish('mid'),paint(0x88534c),campusRoofFinish('pale')];
  const elevation=new THREE.MeshLambertMaterial({map:campusWindows(5,6)});
  const building=(x,z,w,d,h,i)=>{
    const a=Math.sin(i*7)*.04-.06;
    const m=i%7===1||i%7===4?tops[0]:tops[1+i%2];
    const place=(dx,dy,dz,ww,hh,dd,mat)=>{
      campusBox(terraces,'街坊楼身与屋面',x+dx*Math.cos(a)+dz*Math.sin(a),dy,z+dz*Math.cos(a)-dx*Math.sin(a),
        ww,hh,dd,mat).rotation.y=a;
    };
    place(0,h/2-.10,0,w,h+.2,d,elevation);
    place(0,h+.07,0,w+.36,.23,d+.33,m);
    place(w*(i%3-1)*.27,h+1.13,d*.14,w*.28,2,d*.42,stucco[i%3]);
    place(w*.29,h+.81,-d*.29,1.67,1.45,1.81,stucco[(i+1)%3]);
    place(-w*.28,h+.43,-d*.28,w*.25,.56,d*.245,tops[3+i%2]);
    if(h>22)for(const sign of [-1,1])place(0,h-.51,sign*d/2,w+.16,.72,.25,tops[0]);
  };
  let i=0;
  for(const x of [-400,-368,-332,-301,-271]){
    for(const z of [-196,-162,-133,-103,-75,-48,-13,18,52,82,116,151,180,211]){
      if(x===-271&&z>-175&&z<48||cityData.some(([u,v,w,d])=>Math.abs(x-u)<w/2+11&&Math.abs(z-v)<d/2+10))continue;
      i++;building(x+2*Math.sin(2*i),z,17+3*Math.cos(i),14+3*Math.sin(i),13+7*Math.sin(i*17.5),i);
    }
  }
  for(const x of [-235,-199,-167,-133,-110])for(const z of [-242,-207]){
    i++;building(x,z,18+i%10,13+i%5,13+i%8,i);
  }
  // 2.mp4 00:57 反向航拍，白楼以北是沿街楼群，西侧小场之后是红灰屋面密集的街坊。
  // 只概括街坊的方向、间距与高低，不把画面以外的街道或楼名当作校内信息。
  const arg=(x,z)=>Math.sin(x*46.42+z*17.293);
  const cityPocket=(x,z,w,d,h)=>{
    if(cityData.some(([u,v,s,t])=>Math.abs(x-u)<(s+w)/2+2&&Math.abs(z-v)<(t+d)/2+2))return;
    building(x,z,w,d,h,++i);
  };
  for(let x=-413;x<=-108;x+=29)for(let z=-426;z<=-275;z+=29)
    cityPocket(x+2*arg(x,z),z+arg(z,x),20+3*arg(5,x+z),18+2*arg(z,x-z),13+(i%5)*3.05);
  for(let x=-455;x<=-431;x+=24)for(let z=-238;z<=254;z+=28)
    cityPocket(x,z,20,18+3*arg(z,x),12.6+(i%4)*3.15);
  for(let x=-395;x<=-216;x+=35)for(let z=-257;z<=-236;z+=26){
    if(x> -265)continue;
    cityPocket(x,z,25.4,15,11.7+i%3*3.2);
  }
  for(const [x,z,w,d,h] of [[-48,-205,12,23,18],[-29,-211,15.5,33,13.6],[-12,-224,13.4,18,16.4],
    [-166,-157,17,11.6,17],[-201,-159,37,11.6,18.7],[-235,-154,17.8,15,16.1],
    [-278,-103,15.5,37.7,16],[-262,-148,16,33.5,15.6],[-117,209,20,33.5,46.3],
    [-156,250,66,19,24],[-110,251,18.5,20,31.5],[-117,395,24,20,37],[-204,249,24,16,21]])
    cityPocket(x,z,w,d,h);
  for(let z=-412;z<=-248;z+=26.5)for(const x of [-43,-16,12,37,63,89])
    cityPocket(x+arg(x,z)*1.4,z,18+3*arg(z,x),18.34,14.5+(i%6)*3.1);
  for(const x of [-445,-413,-376,-343,-310,-278,-243,-207,-163,-126]){
    for(let z=256;z<461;z+=32.9)cityPocket(x,z,23.4,20.4,13.6+3.3*(i%5));
  }
  // 沿街住宅的窄天井及暖灰楼顶，补齐最靠西侧小场的两排楼间空隙。
  for(const x of [-318,-286])for(const z of [-195,-165,-134,-104,-77,-47,-13,18,52,82])
    cityPocket(x,z,6.52,18.45,10.3+(i%3)*3.3);
  // 校门前有真实路口，旧街景占位块穿过了两枚门柱和黄网格。
  for(const z of [-117,-92,-20,2,24]){
    // -20 和 2 两处旧街坊落在小学部西翼和天井内。后续街景的序号保持不变。
    if(z===-20||z===2){i++;continue;}
    cityPocket(-241,z,14.7,17.45,14.6+(i%3)*3.16);
  }
  // 北侧与山脚相接的弯道，蓝棚和几辆黄色接送车在 1 号片约 00:56 可辨。
  {
    const path=new THREE.CatmullRomCurve3([[-31.8,-196],[-32,-182],[-30.6,-174.3],[-23,-169.8],
      [-7,-161.2],[11,-159.6],[37,-161],[59,-163.56],[73,-165],[83.4,-175],[86,-183]].map(([x,z])=>new THREE.Vector3(x,.064,z)));
    const p=[],ix=[],curb=paint(0xbab7aa);
    for(let j=0;j<=88;j++){
      const v=path.getPoint(j/88),d=path.getTangent(j/88);
      for(const s of [-1,1])p.push(v.x+3.22*s*d.z,v.y,v.z-3.22*s*d.x);
      const a=j*2;
      if(j<88)ix.push(a,a+1,a+2,a+1,a+3,a+2);
      if(j>0){
        const prev=p.slice(-9,-6);
        campusBeam(district,'白楼背后弯路外沿',[prev[0],.19,prev[2]],[p.at(-3),.19,p.at(-1)],.31,curb);
      }
    }
    const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geom.setIndex(ix);geom.computeVertexNormals();
    const road=new THREE.Mesh(geom,new THREE.MeshLambertMaterial({color:0x9c9a91,side:THREE.DoubleSide}));
    road.name='西北白楼背后弯道';district.add(road);
    const blue=paint(0x306998),schoolBus=paint(0xe7ac35);
    const slab=campusRoofFinish('mid');
    // 入口附近的低层墙体、花砖小平台和蓝色棚。保留弯道与楼背之间的空地。
    box('白楼背后低层连通平台',-45.45,1.05,-175.24,17.98,2.1,25.7,stone);
    box('临街小平台侧墙',-54.87,1.15,-174.64,.68,2.39,24.11,white);
    box('临街架空窗格',-55.38,-1.36,-176.92,.21,2.48,24.37,glazing);
    for(let j=0;j<8;j++)box('沿街小平台窗梃',-55.54,-1.28,-187.11+j*3.12,.34,2.72,.28,white);
    const tile=makeTex(384,512,(g,w,h)=>{
      g.fillStyle='#c99187';g.fillRect(0,0,w,h);g.fillStyle='#e9d6bb';
      for(let i=0;i<16;i++)for(let j=0;j<20;j++)if((i+j)%2===0)g.fillRect(i*24,j*25.6,24,25.6);
    });
    box('北侧小坪浅色方砖',-45.45,2.115,-175.24,17.93,.054,25.7,new THREE.MeshLambertMaterial({map:tile}));
    for(const x of [-54.13,-36.65])box('北侧小坪栏墙',x,2.52,-175.24,.25,.91,25.6,white);
    box('白楼北侧蓝色长雨篷',-46.05,5.45,-175.52,3.26,.18,20.7,blue);
    for(let k=0;k<6;k++)for(const s of [-1,1])box('北侧蓝雨篷细柱',-46.05+s*1.5,3.90,-185.56+k*4.0,.116,3.39,.116,white);
    box('白楼后院屋面机房',-40.82,3.81,-168.5,6.55,3.43,9.21,ivory);
    box('北侧小机房天面',-40.82,5.58,-168.5,6.84,.18,9.46,slab);
    for(let i=0;i<3;i++){
      box('白楼后院顶面通风机',-40.86,6.11,-171.01+i*2.52,2.66,1.0,2.37,stone);
      const grille=new THREE.Mesh(new THREE.CylinderGeometry(.91,.91,.082,16),shadow);
      grille.name='白楼后院风机口';grille.position.set(-40.86,6.65,-171.01+i*2.52);district.add(grille);
    }
    for(const z of [-151.32,-147.5]){
      const x=-59.97,y=CAMPUS_PLAN.street.y+.14;
      box('白楼旁黄色车辆',x,y+1.32,z,8.17,2.05,2.51,schoolBus);
      box('黄色车辆前窗',x-4.09,y+1.72,z,.08,1.17,2.26,glazing);
      box('黄色车辆顶盖',x,y+2.39,z,8.08,.14,2.54,schoolBus);
      for(const sign of [-1,1]){
        for(let j=0;j<6;j++)box('接送车侧窗',x-3.37+j*1.29,y+1.72,z+sign*1.26,1.15,.94,.076,glazing);
        for(const dx of [-2.58,2.58]){
          const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.438,.438,.24,14),shadow);
          wheel.rotation.x=Math.PI/2;wheel.position.set(x+dx,y+.46,z+sign*1.18);wheel.name='接送车车轮';district.add(wheel);
        }
      }
    }
    // 山脚弯道旁的停车和树带。从 1 号片北侧视角可见低墙和条状绿化。
    const parking=paint(0xaca99d),shrub=paint(0x557440),greenGeo=new THREE.IcosahedronGeometry(1,1);
    box('山脚转弯处停车面层',-28.44,.015,-184.5,15.2,.09,18.92,parking);
    box('白楼后院停车位',-23.35,.015,-152.75,15.24,.09,11.87,parking);
    const whiteMark=paint(0xdedbcd);
    for(let n=0;n<=6;n++)box('山脚车位浅色分界',-25.71,.075,-193.21+n*2.7,5.28,.023,.073,whiteMark);
    for(let n=0;n<=5;n++)box('白楼车位浅色分界',-30.58+n*2.81,.086,-153.80,.073,.021,5.28,whiteMark);
    for(let n=0;n<17;n++){
      const x=-10.6+5.12*n,z=-151.60-5.50*n/16;
      if(x>49)continue;
      const m=new THREE.Mesh(greenGeo,shrub);m.name='白楼背后花圃灌木';
      m.position.set(x,.72,z);m.rotation.y=.08;
      m.scale.set(2.72,.85+.18*Math.sin(n*1.35),.94);district.add(m);
    }
    // 2 号视频约 00:16，浅池东边的低层矩形庭院、贴墙短棚和临山花圃。
    const small=blockAt('高一楼东端临山低院',91.36,-121.44,6.18);
    const lip=(name,x,y,z,w,h,d,m)=>campusBox(small,name,x,y,z,w,h,d,m);
    const darkRoof=campusRoofFinish('dark');
    lip('高一东院水泥平台',0,1.62,0,20.7,3.24,34.54,stone);
    lip('高一东院旧水泥顶面',0,3.26,0,20.78,.09,34.53,darkRoof);
    for(const s of [-1,1]){
      lip('浅池东侧矮墙',s*10.43,3.76,0,.34,1.13,34.79,ivory);
      lip('浅池东侧矮墙',0,3.76,s*17.18,20.76,1.13,.35,ivory);
      lip('低院边浅色小棚',s*7.53,5.49,5.67,5.44,.14,22.94,curb).rotation.z=s*.045;
      for(let j=0;j<7;j++)lip('高一低院棚下细柱',s*4.99,4.39,-5.74+j*3.76,.13,2.2,.14,ivory);
    }
    for(let j=0;j<5;j++){
      lip('临山花园种植边槽',9.32,4.22,-13.43+j*5.18,1.72,1.55,4.84,shrub);
    }
    batchStaticBoxes(small);
  }
  // 后综合楼远侧的白色大屋顶和水面之间，有几排绿地和沿山小屋。
  for(const [x,z,w,d,h] of [[25,305,13,31,6],[13,341,12,21,7.6],[26,390,17,9,6.9],[47,408,23,13,7.4],
    [75,417,21,17,9],[104,422,22,16,5.4],[134,404,23,14,6.3],[139,369,18,13,6.5],[139,251,28,10,5.8]])cityPocket(x,z,w,d,h);
  for(let j=0;j<10;j++){
    const bed=box('远处水塘西侧条田',26.2+j*2.82,.10,363.5,2.44,.1,39+4*arg(j,3),j%3?turf:paint(0x818947));bed.rotation.y=.225;
  }
  const distantGround=makeTex(512,512,(c,w,h)=>{
    c.fillStyle='#68804e';c.fillRect(0,0,w,h);
    for(let k=0;k<400;k++){
      c.fillStyle=k%3?'rgba(135,147,93,.11)':'rgba(46,99,77,.20)';c.beginPath();c.arc(512*((k*.6180)%1),256+253*Math.cos(k*3.15),10+k%40,0,6.283);c.fill();
    }
  },[4,3]);
  const garden=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.MeshLambertMaterial({map:distantGround}));
  garden.name='水塘与远山之间的绿地';garden.rotation.x=-Math.PI/2;garden.position.set(83.8,.009,352.24);district.add(garden);
  batchStaticBoxes(terraces);
  batchStaticBoxes(district);
}

// ---------- src/scene/primary-approach.js ----------
/* 校门、环池和体育馆侧路。与北梯、转角直梯共用小场铺装基面。 */
const primaryApproach=(()=>{
  const A=PRIMARY_APPROACH,P=CAMPUS_PLAN.primary,{y0,grade,at,bands,world,local}=A;
  const group=new THREE.Group();group.name='小学部校门和场馆前坪';
  group.position.set(A.x0,0,A.z0);group.rotation.y=A.a-Math.PI/2;scene.add(group);
  const paint=color=>new THREE.MeshLambertMaterial({color});
  const chalk=paint(0xe3dfd0),edge=paint(0xb5b1a6),base=paint(0xafafa9),slate=paint(0x8c8e8f);
  const plaster=paint(0xe4e3d9),ivory=paint(0xd7d3c9),dark=paint(0x454746);
  const steel=paint(0x8a959a),brick=paint(0x9e4639),blue=paint(0x30678a);
  const box=(n,u,y,v,w,h,d,m)=>campusBox(group,n,u,y,v,w,h,d,m);
  const beam=(n,l,r,w,m)=>campusBeam(group,n,l,r,w,m);
  const face=(n,geo,m)=>{
    const o=new THREE.Mesh(geo,m);o.name=n;group.add(o);return o;
  };
  // 逐三角形在折坡点切分，桥口与场坪间不允许三角面跨过变坡线。
  function cut(pts,z,greater){
    const r=[];
    for(let i=0;i<pts.length;i++){
      const p=pts[i],q=pts[(i+1)%pts.length],a=greater?p[1]>=z:p[1]<=z,b=greater?q[1]>=z:q[1]<=z;
      if(a)r.push(p);
      if(a!==b)r.push([p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]),z]);
    }
    return r;
  }
  function paving(n,outline,m,d=0,fn=grade,lines=bands,hole=[]){
    const contour=outline.map(([u,v])=>new THREE.Vector2(u,v));
    const pos=[],uv=[];
    const tri=(a,b,c)=>{
      const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      if(Math.abs(area)<1e-8)return;
      for(const [u,v]of area>0?[a,c,b]:[a,b,c]){
        pos.push(u,fn(v)+d,v);uv.push(u/5.6,v/5.6);
      }
    };
    const loops=hole.length?[hole.map(([u,v])=>new THREE.Vector2(u,v))]:[];
    const all=outline.concat(hole);
    for(const ids of THREE.ShapeUtils.triangulateShape(contour,loops)){
      let cell=ids.map(i=>all[i]);
      for(const k of [...lines,300]){
        const left=cut(cell,k,false);
        for(let j=1;j+1<left.length;j++)tri(left[0],left[j],left[j+1]);
        cell=cut(cell,k,true);
        if(!cell.length)break;
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();return face(n,geo,m);
  }
  const border=A.edge.map(p=>local(...p));
  const lakeHole=Array.from({length:144},(_,i)=>[7.164*Math.sin(i*Math.PI/72),A.pool+7.164*Math.cos(i*Math.PI/72)]);
  const yard=paving('校门至体育馆和红跑道连续铺地',border,base,0,grade,bands,lakeHole);
  // 收土仅到高地形切口。和跑道一侧同标高处不封边，不再出现沿小场的高挡墙。
  for(let i=1;i<A.seam.length;i++){
    const a=border[i-1],b=border[i],dv=b[1]-a[1],du=b[0]-a[0],length=Math.hypot(du,dv);
    const wall=box('小学部地坪外侧收边',(a[0]+b[0])/2,(P.paving-.08)/2,(a[1]+b[1])/2,length+.015,
      -P.paving+.06,.163,slate);
    wall.rotation.y=-Math.atan2(dv,du);
  }
  // 台基和相邻校园路共用高程。建筑平面由 west-campus.js 定位。
  const anchor=(n,h)=>{
    const g=scene.getObjectByName(n);if(!g)throw Error('前坪缺少定位建筑 '+n);
    g.position.y=h;
    return g;
  };
  anchor('西北浅色大屋面场馆',y0);
  anchor('西侧内院回形楼',y0);
  anchor('西侧图书馆',grade(46));
  box('体育馆低侧基脚',0,y0-.215,-A.gym.depth/2,41.05,.43,A.gym.depth,edge);
  // 南面弯道看台基，16.mp4 14.97 秒所见的红瓦檐下不再高悬一层。
  box('馆右墙根石带',20.607,P.paving+.247,-27.88,.18,.494,51.20,edge);
  box('实验楼临路基脚',A.door[0]+1.626,y0-.226,A.door[1]-32.579,2.66,.451,6.26,slate);
  // 8.mp4 0.00、3.04，16.mp4 15.17。灰色长方大板的铺法和明暗来自画面，
  // 砖模数与磨耗是纹理推估。所有噪点独立设种，避免移动其他区域的随机树或行人。
  let seed=950601;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const pavement=(name,color,cols,rows,shift,depth=1)=>{
    const map=makeTex(512,512,(ctx,w,h)=>{
      const dx=w/cols,dy=h/rows;
      ctx.fillStyle='#726e6c';ctx.fillRect(0,0,w,h);
      const lighten=k=>'rgb('+color.map(v=>Math.round(v+k)).join(',')+')';
      for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
        const a=(j+(i%2)*shift)*dx,b=i*dy,t=(rnd()-.5)*15;
        ctx.fillStyle=lighten(t);
        ctx.fillRect(a+.39,b+.3,dx-.75,dy-.61);
        ctx.fillStyle=lighten(t+11);ctx.fillRect(a,b+.3,dx,.8);
        ctx.fillStyle=lighten(t-9);ctx.fillRect(a+.5,b+dy-1.3,dx,.81);
      }
      for(let i=0;i<5200;i++){
        ctx.fillStyle=i%3?'rgba(53,45,39,.065)':'rgba(248,251,235,.15)';
        ctx.fillRect(rnd()*w,rnd()*h,.35+rnd()*1.75,.35+rnd()*1.6);
      }
    },[1,1]);
    const m=new THREE.MeshLambertMaterial({map,polygonOffset:depth>1,polygonOffsetFactor:0,polygonOffsetUnits:1-depth});
    m.name=name;m.userData.campusSurfaceHint='concrete';return m;
  };
  const spare=(o)=>{o.userData.noCollision=true;return o;};
  const tr=(n,r,b,h,u,y,v,m,N=24)=>{
    const f=face(n,new THREE.CylinderGeometry(r,b,h,N),m);f.position.set(u,y,v);return f;
  };
  const smooth=(a,b,c,d,k=12)=>Array.from({length:k+1},(_,i)=>{
    const t=i/k,s=1-t;
    return [0,1].map(j=>a[j]*s*s*s+3*b[j]*s*s*t+3*c[j]*t*t*s+d[j]*t*t*t);
  });
  // 挤出平面多边形后将顶、底和侧壁一起落到分段地面，不以平盒代替斜路缘。
  const raised=(name,pts,low,high,m)=>{
    const poly=new THREE.Shape(pts.map(([u,v])=>new THREE.Vector2(u,-v)));
    const g=new THREE.ExtrudeGeometry(poly,{depth:high-low,bevelEnabled:false,steps:1});
    g.rotateX(-Math.PI*.5);
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+grade(pos.getZ(i))+low);
    g.computeVertexNormals();return face(name,g,m);
  };
  const band=(n,list,w,low,high,m,closed=false)=>{
    for(let i=1;i<list.length+(closed?1:0);i++){
      const [u,v]=list[i-1],[p,q]=list[i%list.length],du=p-u,dv=q-v;
      const c=box(n,(u+p)/2,(grade(v)+grade(q)+low+high)/2,(v+q)/2,Math.hypot(du,dv)+.01,high-low,w,m);
      c.rotation.y=-Math.atan2(dv,du);c.rotation.z=Math.atan2(grade(q)-grade(v),Math.hypot(du,dv));
    }
  };
  // 植物按同材质合批。石缘参与阻挡，蓬松树叶不替代石缘。
  const shrubGeo=new THREE.IcosahedronGeometry(1,1),finishes=new Map();
  const bud=(n,u,y,v,x,h,z,color)=>{
    if(!finishes.has(n))finishes.set(n,[]);
    finishes.get(n).push([u,y,v,x,h,z,color,rnd()*Math.PI]);
  };
  function finishPlants(){
    for(const [name,list]of finishes){
      const g=new THREE.InstancedMesh(shrubGeo,new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),list.length);
      g.name=name;
      const a=new THREE.Object3D();
      list.forEach(([u,y,v,x,h,z,color,t],i)=>{
        a.position.set(u,y,v);a.rotation.set(.05*Math.sin(i),t,.081*Math.cos(i));a.scale.set(x,h,z);a.updateMatrix();
        g.setMatrixAt(i,a.matrix);g.setColorAt(i,new THREE.Color(color));
      });
      group.add(spare(g));
    }
  }
  const cap=paint(0xe7e3d2),loam=paint(0x604b36),sod=paint(0x566937),verdant=paint(0x869548);
  const shortHedge=[0x657b37,0x677d31,0x74843c,0x53682e,0x4d692c];
  const honey=[0xb0b642,0xb6b650,0x9da944,0xc0bc61,0x9ba138];
  const PI=Math.PI;
  const orbit=(r,t)=>[Math.sin(t)*r,A.pool+Math.cos(t)*r];
  const arc=(r,a,b,k=28)=>Array.from({length:k+1},(_,j)=>orbit(r,a+(b-a)*j/k));
  const fieldSurface=pavement('馆前深灰砖及接缝',[147,145,142],5,9,.5);
  const spine=pavement('校门通长石板',[115,115,117],5,8,.5,3);
  const trackside=pavement('馆侧与红跑道衔接灰板',[144,141,137],6,8,0,3);
  const drives=pavement('校门外缘停车带',[102,101,99],2,2,0,3);
  yard.material=fieldSurface;
  // 门内轴线无车道虚线。沿两列花箱向环池敞开，前坪绕行后分到馆前和右门厅。
  const inner=smooth([5.76,41.69],[4.45,44.99],[3.89,47.57],[A.main/2,51.14],14);
  inner.push([A.main/2,79.39],[3.97,81.49],[4.29,82.21],[4.72,83.36],[4.81,85.68]);
  const carpet=(n,ps,m,h=.005)=>spare(paving(n,ps,m,h));
  carpet('校门中轴铺石',inner.concat(inner.slice().reverse().map(([u,v])=>[-u,v])),spine);
  carpet('校门前黄格底面',[[-14.5,85.68],[14.5,85.68],[12,113],[-12,113]],drives);
  // 1 号片 49.5 秒右侧花池外的浅色斜收边，2 号 5.73 秒从正面可辨。
  carpet('馆右下行短坡铺装',[[21.97,9.1],[24.17,12.57],[29.49,11.34],[29.47,-5.7],[27.73,-7.97],[21.61,-9.35]],trackside);
  carpet('体育馆左侧球场支路',[[-21.96,8.97],[-24.3,13.02],[-28.77,11.67],[-30.71,.8],[-31.48,-9],[-21.34,-7.97]],trackside);
  const wedge=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([
    new THREE.Vector2(7.57,0),new THREE.Vector2(12.38,0),new THREE.Vector2(12.38,.05),
    new THREE.Vector2(7.57,1.19)]),{depth:.135,bevelEnabled:false}),edge);
  wedge.name='侧花台短斜收边';wedge.position.set(21.92,y0,0);wedge.rotation.y=-PI/2;group.add(wedge);
  beam('馆右斜边白石压条',[21.86,y0+1.22,7.56],[21.86,y0+.076,12.38],.146,cap);
  // 校门外一圈黄网格线。在柱间留伸缩门开启后的净口，避免在地上放置碰撞薄片。
  const yellow=paint(0xd6af62);
  yellow.polygonOffset=true;yellow.polygonOffsetFactor=-.14;yellow.polygonOffsetUnits=-5;
  const glaze=(n,u,v,p,q,w,m)=>{
    const l=Math.hypot(p-u,q-v),o=box(n,(u+p)/2,grade((v+q)*.5)+.016,(v+q)/2,l,.009,w,m);
    o.rotation.y=-Math.atan2(q-v,p-u);return spare(o);
  };
  for(const u of [-4.35,4.35])glaze('校门黄格纵边',u,86.22,u,94.54,.091,yellow);
  for(const z of [86.22,94.54])glaze('校门黄格横边',-4.35,z,4.35,z,.091,yellow);
  for(const s of [-1,1])for(let i=-2;i<=2;i++){
    const t=i*2.90,l=Math.max(-4.35,-4.35+t),r=Math.min(4.35,4.35+t);
    glaze('校门黄色斜网格',s*l,90.38+(l-t)*.963,s*r,90.38+(r-t)*.963,.063,yellow);
  }
// 8 号片 26.64–31.40 秒与侧面俯拍的池边台阶。半径取项目标尺，内圈约占外径的 74%。
  // 门前一侧有双扶手，左右是短弧花槽。侧面长槽内侧可见石凳。石板和级差按相对比例估计。
  const pool=A.pool,iron=paint(0x575953),sand=paint(0xcac5b9);
  const copper=paint(0x464738),pipeTone=paint(0x696653);
  const innerR=7.18,bedR=8.88,mainH=.311,lowH=.015;
  const angleIn=PI-.124,shoulder=2.34,lowArc=2.125,corner=.287;
  const shelfBand=(name,ri,ro,start,end,l,h,mat,n=24)=>{
    const loop=arc(ro,start,end,n).concat(arc(ri,end,start,n));
    return raised(name,loop,l,h,mat);
  };
  const tack=(name,r,t,lo,hi,w,m)=>{
    const [x,z]=orbit(r,t);
    return box(name,x,y0+(lo+hi)*.5,z,w,hi-lo,w,m);
  };
  tr('圆池白石基座',A.radius,A.radius,.155,0,y0-.152,pool,edge,144);
  // 顶面在水池处有实洞。水面、收边和人行区不会在同一高度发生深度冲突。
  tr('圆池内壁',innerR,innerR,.062,0,y0-.047,pool,slate,144);
  const pond=tr('浅绿圆池水面',innerR-.037,innerR-.037,.018,0,y0-.006,pool,
    new THREE.MeshPhongMaterial({map:makeRecipe(512,512,(c,w,h)=>{
      let state=10165;
      const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
      const hue=c.createRadialGradient(w*.51,h*.27,0,w*.51,h*.51,w*.53);
      hue.addColorStop(0,'#546141');hue.addColorStop(.46,'#485333');hue.addColorStop(1,'#29361e');
      c.fillStyle=hue;c.fillRect(0,0,w,h);
      for(let i=0;i<6400;i++){
        const radius=.41+next()**5*2.44;
        const x=next()*w,y=next()*h;
        c.fillStyle=i%8?'rgba(23,33,18,.186)':'rgba(189,203,145,.14)';
        c.fillRect(x,y,radius,.74*radius);
        if(i%9===2){
          c.fillStyle=i%4?'rgba(42,53,23,.084)':'rgba(147,147,88,.056)';
          for(let j=0;j<24;j++)c.fillRect(x+next()*16,y+next()*9,radius*4,radius*2.4);
        }
      }
    }),shininess:53,specular:0x8b8f81}),144);
  pond.material.name='体育馆环池水面';
  const lowWalk=shelfBand('池沿环形步面',innerR-.05,A.radius,-lowArc,lowArc,-.10,lowH,sand,112);
  lowWalk.userData.flightTread=true;
  const behind=shelfBand('池后高段步道',innerR-.05,9.266,shoulder,2*PI-shoulder,-.109,mainH,sand,56);
  behind.userData.flightTread=true;
  shelfBand('馆侧池口第一步',9.263,A.radius,angleIn,2*PI-angleIn,-.123,.155,edge,12).userData.flightTread=true;
  for(const side of [-1,1]){
    // 平的两级在弧线上按径向分缝，走线顺弧转入低段。
    for(let j=0;j<2;j++){
      const a=side*(lowArc+j*.1075),b=side*(lowArc+(j+1)*.1075);
      shelfBand('环道侧边短阶',innerR-.04,A.radius,a,b,-.104,j?mainH:.163,ivory,6).userData.flightTread=true;
      const l=orbit(innerR+.02,a),r=orbit(A.radius-.10,a);
      spare(beam('环道踏步收边',[l[0],y0+(j?.30:.152),l[1]],[r[0],y0+(j?.30:.152),r[1]],.022,slate));
    }
    const pieces=[[corner,lowArc,lowH,6],[shoulder,angleIn,mainH,2]];
    for(const [a,b,h,N] of pieces){
      const lo=side*a,hi=side*b,K=N*7;
      const segment=(name,r,R,l,t,m)=>shelfBand(name,r,R,lo,hi,l,t,m,K);
      segment('水池外弧白石花槽',bedR,A.radius,-.105,h+.674,ivory);
      segment('水池弧形压顶',bedR-.037,A.radius+.019,h+.67,h+.737,cap);
      segment('水池花槽种植土',bedR+.078,A.radius-.078,h+.736,h+.771,loam);
      for(let j=0;j<K;j++){
        const u=lo+(hi-lo)*(j+.5)/K,[x,z]=orbit(9.291,u);
        const w=.344+rnd()*.055;
        bud('外圈修剪灌木',x,y0+h+.891+.025*Math.cos(j),z,w,.295,w,honey[j%5]);
      }
      for(let i=0;i<N;i++){
        const t=lo+(hi-lo)*(i+.45)/N,[x,z]=orbit(9.22,t);
        const top=1.666+h+.138*Math.cos(i+side);
        spare(tack('水池修剪小树干',9.22,t,h+.744,top-.232,.099,iron));
        for(let k=0;k<4;k++)bud('水池丛生矮球',x+.178*Math.sin(1.56*k),y0+top-.125*k,
          z+.144*Math.cos(1.56*k),.294-.023*k,.216,.307,shortHedge[(i+k)%5]);
      }
      if(N===6){
        segment('内圈长弧石凳',8.425,8.922,.412,.504,edge);
        for(let j=0;j<=11;j++){
          const t=lo+(hi-lo)*(.015+j*.0883);
          const [x,z]=orbit(8.678,t);
          box('弧凳石脚',x,y0+.207,z,.117,.417,.395,ivory).rotation.y=t;
        }
      }
    }
    {
      const t=side*angleIn;
      for(const r of [8.81,9.245,9.712])tack('馆侧池口扶手柱',r,t,r>9.3?.071:mainH,1.246-(r-8.81)*.13,.051,steel);
      for(let i=1;i<=5;i++)tack('馆侧扶栏细档',8.81+i*.147,t,.686-i*.019,1.25-i*.019,.026,steel);
      for(const y of [.714,1.231]){
        const [x,z]=orbit(8.776,t),[u,v]=orbit(9.729,t);
        beam('馆侧池口扶手',[x,y0+y,z],[u,y0+y-.117,v],.052,steel);
      }
    }
    for(let i=0;i<=13;i++){
      const t=side*(lowArc+(shoulder-lowArc)*i/13);
      const h=.17+.146*Math.min(1,i/8);
      tack('弧池外短栏竖杆',9.609,t,i<7?.158:mainH,.969+h,i%13?.028:.058,steel);
    }
    for(const y of [.58,1.126]){
      const [x,z]=orbit(9.609,side*lowArc),[u,v]=orbit(9.609,side*shoulder);
      beam('弧池短栏顶管',[x,y0+y,z],[u,y0+y+.153,v],.044,steel);
    }
  }
  // 合影牌后沿外弧封边。内侧窄栏只包围水和绿化，侧阶与内圈步道相通。
  const metalArc=(a,b,r,h,n,low)=>{
    for(let i=0;i<=n;i++)tack('池边细杆',r,a+(b-a)*i/n,low,h,i%8?.027:.049,steel);
    for(const y of [low+.083,h-.128,h]){
      band('池边深色横栏',arc(r,a,b,Math.ceil(n/2)),.036,y-.025,y+.021,steel);
    }
  };
  metalArc(-corner,corner,9.614,1.074,32,lowH);
  metalArc(-2.087,2.087,7.241,.931,168,.01);
  metalArc(2.087,2*PI-2.087,7.241,1.147,80,.275);
  for(const side of [-1,1]){
    const [a,b]=orbit(7.241,side*2.087),[c,d]=orbit(7.241,side*1.912);
    const y=y0+.931;
    const near=[6.614*side,y0+1.11,pool-2.41];
    beam('弧台扶手端折角',[c,y,d],near,.061,steel);
    beam('弧台扶手台阶收口',[a,y,b],[a,y0+1.169,b],.063,steel);
  }
  shelfBand('水池侧缘压石',7.104,7.299,-2.087,2.087,-.02,.112,slate,96);
  shelfBand('池后护边',7.104,7.299,2.087,2*PI-2.087,-.09,.369,ivory,48);
  for(let i=0;i<80;i++){
    const t=i*PI/40;
    const [x,z]=orbit(7.31,t),[u,v]=orbit(Math.abs(Math.cos(t))>.959?9.226:8.853,t);
    const h=t>=shoulder&&t<=2*PI-shoulder?mainH:lowH;
    if(t>lowArc&&t<shoulder||t>2*PI-shoulder&&t<2*PI-lowArc)continue;
    spare(beam('弧道铺石分缝',[x,y0+h,z],[u,y0+h,v],.009,slate));
  }
  const jetV=pool+3.281;
  for(const [r,n]of [[.934,8],[2.481,24]]){
    const f=face('环形喷管',new THREE.TorusGeometry(r,.025,7,72),pipeTone);
    f.rotation.x=PI/2;f.position.set(0,y0+.022,jetV);spare(f);
    for(let j=0;j<n;j++){
      const t=j*2*PI/n;
      spare(tr('环管短喷嘴',.029,.057,.088,Math.sin(t)*r,y0+.057,jetV+r*Math.cos(t),pipeTone,8));
    }
  }
  for(let j=0;j<8;j++){
    const t=j*PI/4+.11;
    const o=spare(box('喷泉放射分支',Math.sin(t)*1.482,y0+.006,jetV+Math.cos(t)*1.482,.074,.059,2.98,copper));
    o.rotation.y=t;
    const jet=spare(tr('池底短扩管',.111,.124,.507,Math.sin(t)*2.854,y0+.028,jetV+Math.cos(t)*2.854,copper,12));
    jet.rotation.order='YXZ';jet.rotation.y=t;jet.rotation.x=PI/2-.14;
    spare(tr('环管小支座',.057,.073,.138,Math.sin(t)*2.481,y0-.052,jetV+Math.cos(t)*2.481,copper,10));
  }
  spare(tr('喷泉中心喷嘴',.052,.112,.243,0,y0+.093,jetV,pipeTone,12));
  spare(box('池底横向配水管',0,y0+.025,pool+.69,11.417,.049,.046,pipeTone));
  // 石牌后侧六扇植床及两边矮绿篱在金属栏板以内，中央留出检修口。
  const bank=smooth([-6.614,pool-2.41],[-4.682,pool-2.383],[-2.922,pool-.834],[0,pool-.365],20);
  const shelf=bank.concat(bank.slice(0,-1).reverse().map(([u,v])=>[-u,v]));
  const ends=Math.acos(-2.41/7.041);
  raised('池后半月花圃',shelf.concat(arc(7.041,ends,2*PI-ends,47)),.001,.356,loam);
  band('月牙花池内沿',shelf,.097,.156,.406,cap);
  const brown=paint(0x633f30);
  for(let i=0;i<6;i++){
    const a=2.118+i*.3412,b=a+.319;
    raised('池后放射花床',arc(6.967,a,b,10).concat(arc(2.974,b,a,7)),.351,.635,i%2?brown:loam);
    for(let r=3.21;r<6.81;r+=.476){
      const n=Math.ceil(r*.341/.46);
      for(let j=0;j<n;j++){
        const [x,z]=orbit(r,a+(b-a)*(j+.5)/n);
        bud('池后细叶扇带',x,y0+.638+rnd()*.055,z,.359,.296,.341,
            (i%2?[0x744540,0x683939,0x693935]:[0x715645,0x695442,0x664938])[j%3]);
      }
    }
  }
  for(const side of [-1,1]){
    const ray=shelf.slice(0,16).map(([x,z])=>[-side*x,z]);
    for(const y of [.461,.942,1.088])band('月牙形花圃内圈栏顶',ray,.036,y,y+.043,steel);
    for(let j=0;j<ray.length;j++){
      const [x,z]=ray[j];
      for(const f of (j?[0,.5]:[0])){
        const [px,pz]=ray[j?j-1:j];
        spare(box('月牙内栏细格',x+(px-x)*f,y0+.749,z+(pz-z)*f,.032,.721,.032,steel));
      }
      bud('池后弧线矮篱',x*.963,y0+.73,z-.487,.523,.345,.513,shortHedge[j%5]);
    }
    for(const dz of [2.556,3.758]){
      const x=side*(dz<3?1.54:1.765);
      for(let k=0;k<7;k++)bud('池后黄绿矮球',x+.255*Math.cos(k*2.4),y0+1.244+.26*Math.sin(k*2.2),
        pool-dz+.255*Math.sin(k*2.4),.479,.486,.469,honey[(k+3)%5]);
    }
  }
  const redStone=paint(0x854240),shadeStone=paint(0x5c3535);
  for(const side of [-1,1]){
    box('养德迪智双石基',1.518*side,y0+.118,pool,1.122,.405,.818,slate);
    box('养德迪智石腿',1.518*side,y0+1.632,pool,1.037,2.658,.768,redStone);
    box('养德迪智双牌额',side*1.14,y0+3.218,pool,1.819,1.644,.808,redStone);
    box('双石上浅灰压边',side*1.14,y0+4.044,pool,1.838,.055,.825,edge);
    const tex=makeTex(320,190,(c,w,h)=>{
      c.clearRect(0,0,w,h);c.font='bold 124px KaiTi,serif';c.fillStyle='#edce8e';
      c.textAlign='center';c.textBaseline='middle';
      c.fillText(side<0?'养':'迪',w*.267,h*.5);c.fillText(side<0?'德':'智',w*.733,h*.5);
    });
    const board=face('圆池金字',new THREE.PlaneGeometry(1.799,1.388),new THREE.MeshLambertMaterial({map:tex,alphaTest:.36}));
    board.position.set(side*1.14,y0+3.235,pool+.413);spare(board);
    spare(box('石牌浅色内框',side*.972,y0+1.42,pool+.354,.042,1.943,.045,edge));
    spare(box('石牌后浅色托座',side*.844,y0+1.373,pool-2.187,.187,2.084,2.838,slate));
    for(let j=1;j<4;j++)spare(box('石牌正面分板线',side*1.516,y0+.35+j*.67,pool+.386,1.035,.021,.012,shadeStone));
    for(const y of [2.416,3.99])spare(box('题字下浅色嵌线',side*1.141,y0+y,pool+.409,1.814,.022,.012,sand));
  }
  const arch=new THREE.Shape();
  arch.absarc(0,0,1.173,0,PI,false);arch.absarc(0,0,1.006,PI,0,true);arch.closePath();
  const hoop=face('池心石牌拱券',new THREE.ExtrudeGeometry(arch,{depth:.91,bevelEnabled:false,curveSegments:24}),edge);
  hoop.position.set(0,y0+.081,pool-.464);
  spare(box('双石后方检修墙',0,y0+1.283,pool-3.788,1.898,1.994,.211,ivory));
  for(let i=0;i<5;i++)spare(box('双石拱后检修小级',0,y0+.357+i*.174,pool-2.944+i*.326,1.484,.177,.337,slate));
  // 后续校门绿植沿用原独立序列，池内灌木数量不影响其他区域。
  seed=3640714338;

  const paintBrass=paint(0xac894a),paintPalm=paint(0x958276),leafBase=paint(0x506b37);
  const shade=paint(0xefe5cd),bulb=new THREE.SphereGeometry(.159,10,7);
  // 16.mp4 14.50、10.mp4 11.00 和 8.mp4 正视。叶片受重力下垂，羽状小叶绕主轴分生。
  const palmPos=[],palmRGB=[];
  function palm(u,y,v,phase){
    const addFace=(a,b,c,color)=>{
      for(const p of [a,b,c]){
        palmPos.push(...p);
        palmRGB.push(color.r,color.g,color.b);
      }
    };
    for(let i=0;i<15;i++){
      const ang=phase+i*2.39996,r=2.7+.8*rnd(),c=Math.cos(ang),s=Math.sin(ang);
      const lift=i<9?.53+i*.047:1.21+(i-9)*.193,drop=i<9?2.9-rnd()*.58:1.89;
      const along=(t,a=0,h=0)=>[u+r*t*c-s*a,y+lift*Math.sin(t*2.56)+t*(.65-drop*t)+h,v+r*t*s+c*a];
      const col=new THREE.Color([0x38622d,0x446c31,0x5d803e,0x396535,0x416d42][(i+phase+10)%5]).convertSRGBToLinear();
      for(let j=0;j<11;j++){
        const t0=j/11,t1=(j+1)/11,w=.027*(1-t0*.67);
        addFace(along(t0,w),along(t1,w),along(t0,-w),col);
        addFace(along(t0,-w),along(t1,w),along(t1,-w),col);
        if(j===0)continue;
        const len=.549*Math.sin(t0*2.92)+.08;
        for(const side of [-1,1]){
          const mid=along(t0+.074,side*len*.716,-len*.26);
          const tip=along(t0+.165,side*len,-len*(.83+.3*rnd()));
          addFace(along(t0),mid,along(t1),col);
          addFace(mid,tip,along(t1),col);
        }
      }
    }
  }
  function finishPalm(){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(palmPos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(palmRGB,3));
    geo.computeVertexNormals();
    spare(face('棕榈长羽叶',geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  }
  // 主路两边是分段的黄色绿篱，后方是棕榈及树荫通道。沿照片可辨的弧头逐渐收窄。
  // 远景花箱被树盖住，按 8.mp4 56.08 秒可见间距连续布置，盆数并非实测。
  for(const s of [-1,1]){
    const endX=v=>A.main/2+1.778*Math.pow(Math.max(0,Math.min(1,(51.28-v)/9.05)),2.04);
    for(let i=0;i<14;i++){
      const v1=42.9+i*2.704,v2=v1+2.46;
      const row=[[s*endX(v1),v1],[s*endX(v2),v2],[s*(endX(v2)+1.42),v2],[s*(endX(v1)+1.42),v1]];
      raised('校门主路花箱座',row,-.024,.552,iron);
      const capLine=row.map(([u,v])=>[u-.026*s,v]);
      band('深色花箱黄铜上沿',capLine,.063,.45,.51,paintBrass,true);
      for(let j=0;j<9;j++){
        const r=v1+.21+j*.25;
        const u=s*(endX(r)+.52+j%2*.36);
        bud('校门两行金叶篱',u,grade(r)+.987+.089*rnd(),r,.614,.639,.536,honey[(j+i)%5]);
      }
    }
    const bed=[[s*9.27,43.48],[s*10.08,42.511],[s*12.30,43.55],[s*12.86,44.66],
      [s*12.86,76.64],[s*12.29,77.77],[s*11.63,78.2],[s*9.36,77.96],[s*8.98,76.61],[s*8.98,44.613]];
    raised('校门棕榈绿带',bed,-.042,.131,sod);
    band('树带齐平码边',bed,.156,-.053,.166,edge,true);
    for(let j=0;j<84;j++){
      const v=43.89+j*.405;
      bud('树下高低色带',s*(j%2?10.729:9.92),grade(v)+.303,v,.66,.31+rnd()*.17,.643,
        (j%18<9?shortHedge:[0x653738,0x884b44,0x773e40,0x743732,0x6b3a40])[j%5]);
    }
    for(let i=0;i<7;i++){
      const z=45.18+i*5.033,u=11.217*s,h=8.77+(i%3)*.44+.28*rnd();
      const y=grade(z);
      tr('校道棕榈灰干',.215,.325,h,u,y+h/2,z,paintPalm,12);
      tr('棕榈根座',.329,.404,.62,u,y+.383,z,paintPalm,12);
      tr('棕榈葱绿叶鞘',.292,.231,.91,u,y+h+.297,z,leafBase,10);
      for(let k=0;k<3;k++){
        const t=h-.42-k*.355;
        tr('棕榈叶痕',.247,.249,.039,u,y+t,z,edge,10).userData.noCollision=true;
      }
      palm(u,y+h+.67,z,i+s);
    }
    for(const v of [43.84,53.15,63.62,74.4]){
      const u=s*(endX(v)+.822),y=grade(v);
      box('校道矮灯竖管',u,y+1.053,v,.051,2.14,.051,iron);
      for(const a of [-1,1]){
        beam('双头灯短臂',[u,y+1.82,v],[u+.22*a,y+2.16,v],.035,iron);
        const ball=face('校道双头灯乳白玻璃',bulb,shade);
        ball.position.set(u+.22*a,y+2.21,v);spare(ball);
      }
    }
  }
  // 1 号片 47.77 和 16 号片 15.17 的馆前右侧分流岛。朝门厅一侧留通口。
  const curve=smooth([18.14,22.83],[15.97,21.42],[16.81,17.039],[19.17,16.21],16);
  const edging=curve.concat([[21.41,14.77],[21.99,14.93],[22.165,15.725],[21.941,22.64],[20.885,23.387]]);
  raised('实验楼门前分流绿岛',edging,-.035,.34,brick);
  band('分流岛浅色缘石',edging,.12,.33,.403,cap,true);
  raised('分流岛草皮',edging,.35,.407,sod);
  for(let i=0;i<21;i++){
    const [u,v]=edging[i];
    bud('分流岛低绿篱',u*.82+3.451,.74+y0,v*.82+3.432,.612,.502,.583,shortHedge[i%5]);
  }
  const trib=[[14.76,38.26],[15.17,36.928],[16.447,36.52],[18.86,38.65],[20.17,40.61],
     [20.428,80.62],[18.92,82.35],[15.625,82.72],[14.647,80.639]];
  raised('右侧校道连续树池',trib,-.048,.125,sod);
  band('门厅外树池路缘',trib,.131,.009,.175,edge,true);
  finishPalm();
  // 入口和门厅的路面分区
  // 8.mp4 开场球冠正面，2.mp4 0.9–3.4 秒斜上方。球冠和黄格在同一轴线上。
  // 实拍伸缩门是闭合的。场景采用收拢状态，保留门箱、折片和轮脚，并留出可走的中轴。
  const atGate=grade(A.gate),postTone=paint(0xb5b5ad),ashlar=paint(0x646771);
  const brass=paint(0xaa8557),cast=paint(0x4c4641),pearl=paint(0xe7d3ac);
  for(const s of [-1,1]){
    const u=s*A.pillarAxis,v=A.gate;
    const postStart=group.children.length;
    const sh=(n,b,t,l,h,m)=>tr(n,t,b,h-l,u,atGate+(l+h)/2,v,m,36);
    sh('小学部球冠门柱基脚',.68,.65,-.04,.265,ashlar);
    sh('门柱基座圆边',.687,.70,.266,.34,slate);
    sh('校门柱脚斜收口',.657,.52,.34,.477,postTone);
    sh('小学部门柱圆身',.518,.51,.477,5.019,ivory);
    for(const h of [.56,.64,4.926,5.04])sh('门柱束腰线脚',.538,.538,h,h+.032,edge);
    sh('门柱鼓形柱头',.51,.708,5,5.433,slate);
    sh('门柱鼓形柱头',.708,.586,5.433,5.609,ashlar);
    box('球冠下深色方石',u,atGate+5.718,v,1.772,.237,1.735,ashlar);
    box('门柱浅色挑边',u,atGate+5.858,v,1.844,.063,1.805,postTone);
    sh('铜球基托',.349,.314,5.87,5.962,cast);
    sh('铜球颈圈',.144,.231,5.963,6.09,brass);
    const y=atGate+6.55;
    const globe=face('校门铜质雕花球芯',new THREE.SphereGeometry(.492,28,18),pearl);
    globe.position.set(u,y,v);
    for(let i=0;i<5;i++){
      const hoop=face('球面铜带经线',new THREE.TorusGeometry(.505,.019,5,42),cast);
      hoop.position.set(u,y,v);hoop.rotation.order='YXZ';hoop.rotation.set(.394,i*PI/5,0);spare(hoop);
    }
    for(let r=0;r<3;r++)for(let i=0;i<7;i++){
      const t=2*PI*(i+(r%2)*.5)/7,a=(r-1)*.72;
      const ring=spare(face('铜球花孔',new THREE.TorusGeometry(.146,.025,5,16),r===1?cast:brass));
      ring.rotation.order='YXZ';ring.rotation.set(-a,t,.47);
      ring.position.set(u+Math.sin(t)*Math.cos(a)*.489,y+Math.sin(a)*.489,v+Math.cos(t)*Math.cos(a)*.489);
    }
    // 严守原片可辨字，门联后半段被强光和遮挡影响，保留留白。
    const film=makeRecipe(256,1280,(c,w,h)=>{
      c.fillStyle='#b63851';c.fillRect(0,0,w,h);c.strokeStyle='#d69786';c.lineWidth=4;c.strokeRect(7,7,w-14,h-14);
      c.fillStyle='#f9edc5';c.font='bold 74px SimSun,serif';c.textBaseline='middle';c.textAlign='center';
      const letters=s<0?'平心育才':'立志树人';
      Array.from(letters).forEach((t,i)=>c.fillText(t,w*.5,79+i*82));
    });
    const poster=face('小学部门柱竖联可辨段',new THREE.CylinderGeometry(.523,.528,4.038,22,1,true,-.944,1.888),
      new THREE.MeshLambertMaterial({map:film,side:THREE.DoubleSide}));
    poster.position.set(u,atGate+2.729,v);spare(poster);
    // 按 8 号片正面与侧面联合拟合球心距柱脚。只放大本柱的座、线脚、球冠及竖联。
    const factor=7.67/6.55;
    for(const part of group.children.slice(postStart)){
      const p=part.position;
      p.set(u+(p.x-u)*factor,atGate+(p.y-atGate)*factor,v+(p.z-v)*factor);
      part.scale.multiplyScalar(factor);
    }
    const q=83.056;
    box('校门伸缩门箱',s*3.891,grade(q)+.652,q,.379,1.304,.529,ashlar);
    box('门箱迎面金属板',s*3.891,grade(q)+.65,q+.274,.307,1.192,.027,ivory);
    box('门箱上深色小窗',s*3.891,grade(q)+1.005,q+.291,.217,.156,.016,dark);
    for(let j=0;j<9;j++){
      const x=s*(4.136+.118*j),h=grade(q);
      for(const sign of [-1,1]){
        const b=q+sign*.159;
        beam('收合伸缩门折臂',[x,h+.129,b],[x+s*.122,h+1.135,b],.027,steel);
        beam('收合伸缩门折臂',[x,h+1.135,b],[x+s*.122,h+.129,b],.027,chalk);
      }
      if(j%3===0)box('伸缩门轮脚',x,h+.099,q,.077,.196,.37,dark);
    }
    // 立柱两边有固定铁格和端部开口，门外临时路锥与车辆不固定入模。
    for(const h of [.18,1.21])
      box('门外侧铁格短栏',s*6.704,atGate+h,84.61,3.09,.052,.07,iron);
    for(let i=0;i<=16;i++)
      box('门侧铁格竖杆',s*(5.126+i*.195),atGate+.716,84.61,.037,1.43,.037,iron);
  }
  // 航拍从校外朝馆看，门右的浅棚不能挡住门内环行侧道。
  box('校门右值守棚台基',8.409,atGate+.033,84.876,3.65,.135,2.66,edge);
  for(const u of [6.894,9.924])for(const v of [83.89,85.95])
    box('侧棚细白柱',u,atGate+1.21,v,.077,2.42,.077,ivory);
  box('校门小棚浅檐',8.409,atGate+2.462,84.92,3.998,.115,2.758,cap);
  box('门棚侧挡板',9.923,atGate+.935,84.92,.08,1.831,2.112,postTone);
  // 10 号片 9.47，入口正面是通路。中间孤植树与成排树不连成一堵墙。
  tr('年级厅左手植树穴',1.26,1.26,.157,25.71,y0+.066,21.74,edge);
  tr('年级厅左手绿岛树圈',1.14,1.14,.156,25.71,y0+.138,21.74,sod);
  // 朝向体育馆的年级门厅。10.mp4 9.03–10.13 秒可辨四五六年级门廊、短阶与三角门楣。
  // 相机与馆宽联合反投，保留原门洞的世界位置。阶数据浅色平行边估 2 级，室内未知。
  const [doorU,doorV]=A.door;
  const entrance=new THREE.Group();entrance.name='四五六年级临馆入口';
  entrance.position.set(doorU,y0,doorV);entrance.rotation.y=-PI/2-.8*PI/180;group.add(entrance);
  const vestibule=(n,x,y,z,w,h,d,m)=>campusBox(entrance,n,x,y,z,w,h,d,m);
  const kicker=(n,a,b,size,m)=>campusBeam(entrance,n,a,b,size,m);
  const umber=paint(0x86483d),charcoal=paint(0x3a4047),redSkirt=paint(0x9e5d50);
  // 两级踏台一直延伸至可见内墙，保留侧柱之间的通行缝。
  vestibule('年级门厅低阶',0,.073,1.836,8.732,.146,.485,slate).userData.flightTread=true;
  vestibule('年级门厅高阶',0,.145,1.371,8.498,.29,.47,base).userData.flightTread=true;
  vestibule('年级门厅进深平台',0,.145,-.89,11.98,.29,4.08,edge).userData.flightTread=true;
  vestibule('门厅顶层低梁',0,3.121,.267,12.21,.469,.82,plaster);
  vestibule('门厅檐下吊顶',0,3.209,.438,7.431,.218,1.862,plaster);
  for(const s of [-1,1]){
    vestibule('年级门厅对联方柱',s*3.472,1.686,1.06,.492,2.893,.56,ivory);
    vestibule('年级入口方柱脚',s*3.472,.358,1.06,.539,.289,.602,ashlar);
    vestibule('年级门廊侧柱',s*5.881,1.649,.35,.382,3.29,.484,plaster);
    vestibule('年级檐下侧面墙',s*5.971,1.712,-1.115,.136,3.19,2.411,slate);
    kicker('白石三角檐斜边',[s*3.79,3.275,1.516],[0,4.662,1.516],.191,ivory);
    kicker('门头石线脚内沿',[s*3.61,3.241,1.522],[0,4.512,1.522],.066,edge);
  }
  const monogram=new THREE.Shape([new THREE.Vector2(-3.83,3.21),new THREE.Vector2(0,4.63),new THREE.Vector2(3.83,3.21)]);
  const capstone=new THREE.Mesh(new THREE.ExtrudeGeometry(monogram,{bevelEnabled:false,depth:1.46}),plaster);
  capstone.position.z=.014;capstone.name='四五六年级人字门额';entrance.add(capstone);
  vestibule('年级入口檐边石',0,3.121,1.429,7.812,.187,.223,cap);
  const words=(parent,n,str,u,y,v,w,h,rot,ink,vertical=false)=>{
    const tex=makeTex(vertical?128:768,vertical?768:128,(g,a,b)=>{
      g.clearRect(0,0,a,b);g.font='bold '+(vertical&&str.length>3?124:100)+'px "KaiTi","SimSun",serif';
      g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
      [...str].forEach((c,i)=>g.fillText(c,vertical?a/2:a*(i+.5)/str.length,vertical?b*(i+.5)/str.length:b/2));
    });
    const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,alphaTest:.28}));
    o.name=n;o.position.set(u,y,v);o.rotation.y=rot;parent.add(spare(o));
  };
  words(entrance,'门楣年级字','四五六年级',0,3.539,1.552,4.284,.498,0,'#3f352f');
  // 门厅背景为深色同心弧线板，保留弧形分格与浅边，海报及具体小字无可靠读数。
  vestibule('门厅深处展板墙',0,1.518,-2.845,5.96,2.578,.145,blue);
  for(const s of [-1,1]){
    vestibule('入口深处玻璃分格',4.34*s,1.53,-2.798,2.54,2.478,.081,charcoal);
    vestibule('入口深处推拉框',4.34*s,1.53,-2.739,.061,2.478,.054,ivory);
  }
  for(const r of [1.14,1.69,1.802,2.12,2.37]){
    const m=new THREE.Mesh(new THREE.TorusGeometry(r,r===1.69?.103:.046,5,40,PI),r===1.14?ashlar:chalk);
    m.name='年级门厅同心半弧';m.position.set(0,.294,-2.717);entrance.add(m);
  }
  // 台阶外侧临路窗裙和白缝。覆盖范围限于入口旁三个面宽。
  for(let j=1;j<=3;j++){
    vestibule('临校道红砖窗裙',7.22,j*3.4+.343,.062,27.33,.761,.123,redSkirt);
    vestibule('临校道白色分层线',7.22,j*3.4-.062,.094,27.33,.09,.118,cap);
  }
  for(let j=0;j<=6;j++){
    const x=-6.2+j*4.469,baseY=Math.abs(x)<5.98?3.31:.03;
     vestibule('靠门厅竖向分格',x,(16.93+baseY)*.5,.108,.334,16.93-baseY,.291,plaster);
  }
  vestibule('实验楼白色竖带',-12.158,8.45,.167,4.388,16.93,.526,plaster);
  words(entrance,'实验楼竖题','实验楼',-12.158,11.015,.434,1.3,4.176,0,'#5d412d',true);
// 10 号片 9.43–9.75 秒。三角门额有三道内线，正面蓝白弧形展板凹进门柱后。
  // 左柱首字暂读作“诵”，其余依据 10 号片 9.72 及 16 号片 16.72 两帧。展板小字不推定。
  const inkTone=paint(0x434340);
  const vtrim=(...args)=>spare(vestibule(...args));
  const rimTone=paint(0xb9b6ac),letter=paint(0x85353b),panel=paint(0x26577b);
  for(const s of [-1,1]){
    for(const d of [0,.18,.36]){
      const y=4.287-d;
      kicker('实验楼门头细线',[s*(2.743-d*2.634),3.762,1.513],[0,y,1.513],.037,rimTone);
    }
    vtrim('年级门廊柱外框',s*3.483,1.684,1.367,.497,2.673,.081,plaster);
    vtrim('年级门廊柱红底座',s*3.484,.41,1.421,.521,.191,.031,letter);
    vtrim('年级门厅边台面',s*4.683,2.804,.837,1.744,.072,.519,ivory);
    vtrim('年级门廊上色边柱',s*3.901,1.689,.211,.384,2.893,.428,umber);
    vtrim('檐下深色小窗',s*5.111,1.882,-2.681,.643,1.705,.068,inkTone);
    for(let k=-1;k<=1;k++)vtrim('年级门楣圆灯',2.787*s,3.014,.287+k*.506,.257,.068,.151,ivory);
    words(entrance,'年级入口竖联',s<0?'诵千古美文':'做少年君子',s*3.476,1.689,1.443,.434,2.366,0,'#862034',true);
    for(let k=0;k<2;k++){
      const x=s*(4.074+k*.816);
      vtrim('展板旁铝框',x,1.577,-2.661,.066,2.448,.13,edge);
      for(let j=0;j<3;j++)vtrim('年级门厅通知单',x+.298*s,1.748-j*.352,-2.643,.364,.229,.016,j===0?ivory:plaster);
    }
  }
  // 使用简化圆弧和色带，中心只留可辨认的浅色轮廓。
  const scarlet=new THREE.Shape([new THREE.Vector2(-.341,3.849),new THREE.Vector2(.885,4.132),new THREE.Vector2(1.62,3.852)]);
  const flare=new THREE.Mesh(new THREE.ShapeGeometry(scarlet),letter);
  flare.position.z=1.574;flare.name='年级门额红色三角嵌片';entrance.add(spare(flare));
  const hallFace=makeRecipe(1024,448,(c,w,h)=>{
    c.fillStyle='#316280';c.fillRect(0,0,w,h);
    const arc=(r,color,width,a=Math.PI,b=2*Math.PI)=>{
      c.beginPath();c.arc(518,373,r,a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke();
    };
    for(const [r,shade,q]of [[352,'#2e4364',34],[310,'#b7d4d9',37],[293,'#477b96',9],[251,'#162c51',72],[180,'#9ec7cd',32],[132,'#3c5a80',56]]){
      arc(r,shade,q);
    }
    for(let i=0;i<34;i++){
      const t=Math.PI+i*Math.PI/34;
      arc(252,i%3===0?'#f2f0d3':'#aac5d0',13,t,t+.052);
    }
    for(const [x,color]of [[44,'#7f332e'],[123,'#48988f'],[878,'#a89a72'],[954,'#345784']]){
      c.fillStyle='#d6ddcf';c.fillRect(x-32,161,67,208);
      c.fillStyle=color;c.fillRect(x-24,176,48,64);
      for(let j=0;j<8;j++)c.fillRect(x-24,263+j*11,48-(j%3)*4,4);
    }
    c.lineWidth=21;c.strokeStyle='#dfdfcc';
    c.beginPath();c.moveTo(521,302);c.bezierCurveTo(412,229,354,349,511,383);
    c.bezierCurveTo(695,321,627,236,521,302);c.stroke();
    c.beginPath();c.arc(518,224,32,0,2*Math.PI);c.stroke();
  });
  const poster=new THREE.Mesh(new THREE.PlaneGeometry(5.9,2.543),new THREE.MeshLambertMaterial({map:hallFace}));
  poster.name='年级门厅蓝白弧面宣传板';poster.position.set(0,1.577,-2.59);entrance.add(spare(poster));
  for(const s of [-1,1]){
    vestibule('门额上方深色方框',s*1.478,5.171,.445,1.021,1.007,.11,umber);
    vtrim('门额上方浅嵌框',s*1.478,5.171,.509,.942,.906,.063,charcoal);
    for(let k=0;k<3;k++)vtrim('门额铜色方框条',s*1.478,5.487-k*.316,.566,.848,.061,.052,brass);
  }
  vtrim('门顶小圆座',0,5.841,.421,.103,1.116,.182,umber);
  for(let k=-2;k<=2;k++)vtrim('门顶小金属片',k*.204,6.107-.097*Math.abs(k),.547,.196,.298,.07,brass).rotation.z=-k*.413;
  // 窗面细分一直延续到靠馆的窄窗，单独保留实验楼题字白带。
  // 仅覆盖本次细分的正立面，透视变化时旧的宽窗底色不会从窄窗之间露出。
  vtrim('实验楼竖格窗后上墙',-5.604,10.129,.021,47.672,13.495,.042,plaster);
  for(const [a,b]of [[-29.44,-6.047],[6.047,18.235]])vtrim('实验楼首层原墙面',(a+b)/2,1.661,.022,b-a,3.392,.043,plaster);
  const stainless=paint(0xa6a8a3),blinds=paint(0x857d6f);
  for(let j=0;j<5;j++){
    const y=1.783+j*3.4;
    for(let k=0;k<20;k++){
      const x=-28.166+k*2.373;
      if(Math.abs(x+12.158)<2.919||(!j&&Math.abs(x)<7.031))continue;
      const wide=x> -10,span=wide?2.138:1.93,h=wide?1.871:1.804;
      vtrim('实验楼分组长窗',x,y,.075,span,h,.146,charcoal);
      vtrim('实验楼窗内百叶',x,y,.145,span-.117,h-.074,.064,(k+j)%4?blinds:inkTone);
      for(let a=0;a<=6;a++)vtrim('实验楼钢格栅',x+span*(a/6-.5),y,.201,.033,h+.034,.054,stainless);
      for(const v of [-.491,.03,.183,.487])vtrim('实验楼格栅横杆',x,y+h*v,.214,span,.035,.047,stainless);
      for(const s of [-1,1])vtrim('实验楼窗框立柱',x+s*span*.498,y,.226,.069,h,.123,ivory);
      vtrim('实验楼白色窗台',x,y-h*.5-.024,.203,span+.138,.092,.375,ivory);
      if(wide&&j>0)vtrim('实验楼红瓷窗裙',x,y-h*.5-.503,.133,span+.161,.877,.057,redSkirt);
    }
  }
  batchStaticBoxes(entrance);
  // 左侧红砖校道与贴墙篮球架。10.mp4 10.17–11.27，16.mp4 14.73、22.87。
  // 16 号片 14.73 秒两组蓝架同时可见，间距用墙面三跨窗与两棵树定位。
  const wing=new THREE.Group();wing.name='图书馆外侧红砖校道';
  wing.position.set(A.local(-212,-91)[0],grade(46),A.local(-212,-91)[1]);
  wing.rotation.y=PI/2-2.30*PI/180;group.add(wing);
  const wbox=(n,x,y,z,w,h,d,m)=>campusBox(wing,n,x,y,z,w,h,d,m);
  const brickBase=paint(0x894238),pewter=paint(0x879399);
  wbox('校道红墙饰面',-15.9,2.03,8.311,21.68,4.26,.122,brickBase);
  for(let j=0;j<22;j++)wbox('红墙砖缝',-15.9,.045+.192*j,8.389,21.68,.013,.041,redSkirt);
  for(const k of [-25.02,-20.56,-16.1,-11.64,-7.18]){
    wbox('红墙球架后格窗',k,1.623,8.423,2.56,1.788,.106,charcoal);
    for(const j of [-1,0,1])wbox('球架后格窗横框',k,1.623+.884*j,8.484,2.62,.041,.044,ivory);
    for(let j=0;j<12;j++)wbox('球架后格窗竖框',k-1.27+.23*j,1.623,8.502,.038,1.804,.039,pewter);
    wbox('砖墙深色竖缝',k-1.647,2.096,8.428,.118,4.303,.118,umber);
  }
  const backboard=new THREE.MeshPhongMaterial({color:0x52716a,transparent:true,opacity:.52,depthWrite:false});
  backboard.userData.campusSurfaceHint='glass';
  for(const poleX of [-9.41,-23.14]){
    wbox('侧道蓝色篮球架立管',poleX,1.692,9.42,.233,3.216,.242,blue);
    wbox('侧道蓝色篮球架挑臂',poleX,3.306,10.634,.204,.179,2.612,blue);
    for(const s of [-1,1])campusBeam(wing,'侧道篮架斜撑',[poleX,2.65,9.42],[poleX+s*.633,3.324,11.78],.093,blue);
    wbox('红墙篮板',poleX,3.557,11.949,1.803,1.059,.079,backboard);
    for(const s of [-1,1]){
      wbox('侧篮板竖边',poleX+s*.874,3.557,11.996,.036,1.079,.034,chalk);
      wbox('侧篮板横边',poleX,3.557+s*.518,11.996,1.798,.04,.034,chalk);
      wbox('侧篮板内线',poleX+.292*s,3.376,12.012,.046,.468,.025,ivory);
      wbox('侧篮板内线',poleX,3.376+.234*s,12.012,.606,.046,.025,ivory);
    }
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.229,.024,7,18),brick);
    rim.name='侧道篮圈';rim.rotation.x=-PI/2;rim.position.set(poleX,3.05,12.253);wing.add(rim);
    for(const side of [-1,1]){
      campusBeam(wing,'贴墙球架三角撑',[poleX,2.087,9.42],[poleX+side*.276,3.27,10.44],.129,blue);
      wbox('红墙球架浅绿篮板边',poleX+side*.892,3.557,12.003,.046,1.09,.045,blue);
    }
    wbox('篮架深色底座',poleX,.042,9.42,.558,.085,.585,ashlar);
  }
// 1 号片 41.77–43.13 和 8 号片 42.21 秒。门廊前铺地连贯，仅左边缘呈锯齿状。
  // 沿用真实场坪的微坡，不把斜向收边挤成横挡两处入口的七级大台阶。
  const lib=(x,z)=>[wing.position.x+Math.cos(wing.rotation.y)*x+Math.sin(wing.rotation.y)*z,
    wing.position.z-Math.sin(wing.rotation.y)*x+Math.cos(wing.rotation.y)*z];
  const tilePath=([x,z])=>lib(x,z);
  const frow=[[-4.13,8.287],[9.535,8.287],[9.535,4.33],[17.181,4.33],[17.181,11.393],
    [9.46,11.393],[9.534,16.68],[1.032,16.68]];
  const rimline=[[1.039,16.68]];
  for(let j=0;j<6;j++){
    const x=1.039-(j+1)*.885,z=16.68-j*.827;
    rimline.push([x,z],[x,z-.827]);
  }
  frow.push(...rimline.slice(1),[-4.17,10.421]);
  carpet('图书馆连贯门前石板',frow.map(tilePath),trackside,.009);
  for(let i=1;i<rimline.length;i++){
    const [x,z]=rimline[i-1],[s,t]=rimline[i];
    const v=lib((x+s)*.5,(z+t)*.5)[1];
    spare(wbox('图书馆地面折线拼缝',(x+s)/2,grade(v)-grade(46)+.012,(z+t)/2,Math.abs(x-s)+.043,.011,Math.abs(z-t)+.043,dark));
  }
  // 树列在宽檐外，蓝色低座在花圃前。避开侧门和球架下的通道。
  const plan=[[11.04,11.5],[16.56,10.884],[17.84,6.726],[24.26,6.438],[25.68,10.037],[24.269,12.067],
    [20.222,13.191],[15.46,13.77],[11.096,13.392]].map(tilePath);
  raised('图书馆东花台砖座',plan,-.033,.356,brick);
  raised('图书馆花树下土层',plan,.358,.404,loam);
  band('图书馆东花台白色压边',plan,.143,.357,.497,cap,true);
  for(let i=0;i<63;i++){
    const [u,v]=lib(12.038+11.3*rnd(),11.833+.903*rnd());
    bud('馆东绿篱',u,grade(v)+.642,v,.387+.454*rnd(),.358,.542,shortHedge[i%5]);
  }
  // 16 号片 20.01 秒贴近花带可见紫红色花簇。
  const petals=[0xad2152,0xdf487f,0xaa325c,0xe16883];
  for(let j=0;j<3;j++){
    const start=[14.5,19.63,23.68][j],z=[13.05,12.27,11.32][j];
    for(let k=0;k<34;k++){
      const [x,y]=lib(start-.986+1.932*rnd(),z+rnd()*.376);
      bud('图书馆花木',x,grade(y)+1.021+rnd()*.261,y,.347,.458,.29,shortHedge[(k+j)%4]);
      bud('图书馆紫红色花簇',x+.051,grade(y)+1.224+rnd()*.32,y,.172,.136,.195,petals[k%4]);
    }
  }
  const benchBlue=paint(0x3f688e);
  const hy=grade(lib(17.974,13.693)[1])-grade(46);
  for(let i=0;i<4;i++)wbox('图书馆树前蓝长座',17.974,hy+.454,13.693+.131*i,3.414,.097,.111,benchBlue);
  for(const s of [-1,1]){
    wbox('图书馆蓝椅钢架',17.974+s*1.362,hy+.236,13.894,.104,.562,.449,pewter);
    wbox('图书馆蓝椅后撑',17.974+s*1.362,hy+.518,13.615,.104,1.061,.087,pewter);
  }
  for(let k=0;k<3;k++)wbox('图书馆蓝椅背面条板',17.974,hy+.674+k*.144,13.686,3.41,.117,.092,benchBlue);
  const ringMat=courtNet.mat.clone();ringMat.color.setHex(0xe1decd);
  for(const x of [-9.41,-23.14]){
    const cloth=new THREE.Mesh(courtNet.geo,ringMat);
    cloth.name='图书馆侧面篮网';cloth.position.set(x,3.05-.208,12.253);cloth.userData.noCollision=true;wing.add(cloth);
    wbox('贴墙篮架底部海绵',x,1.009,9.424,.34,1.855,.362,blue);
    wbox('侧道篮球架短红护脚',x,.184,9.424,.384,.19,.391,brick);
  }
  batchStaticBoxes(wing);
  // 灌木及入口构件
// 独立控制点留在本地相机记录。前景横道取 1 号首帧与 8 号 56.08 秒交会处，
// 黄格前为灰砖候车区，外侧柏油横向通过。走向和路口圆角均按远景估算。
  const road=v=>97.42+.076*v;
  const paveOut=pavement('小学部门前横向支路沥青',[80,82,83],1,1,0,4);
  const sq=(a,b,r,t)=>[[a,road(a)+r],[b,road(b)+r],[b,road(b)+t],[a,road(a)+t]];
  const avOut=(n,ps,m,h)=>spare(paving(n,ps,m,h));
  avOut('小学部校门外横向街面',sq(-25.35,24.54,-4.16,4.16),paveOut,.019);
  avOut('校门对街短车行接点',[[-6.84,99.4],[4.53,99.84],[5.91,117.57],[-6.55,117.57]],paveOut,.0195);
  // 按约 3 m 半径从路缘折入门前，主轴不再穿花箱或门柱。近行人道按灰砖连续。
  for(const s of [-1,1]){
    const curve=(r,side=0)=>Array.from({length:13},(_,i)=>{
      const t=i*PI/24;
      const u=s*((side?9.16:9.5)-r*Math.cos(t))+(side?-1:0);
      return [u,road(u)+(side?1:-1)*(7.25-r*Math.sin(t))];
    });
    const bx=curve(3.09),end=bx.at(-1);
    avOut('校门黄格口圆弧铺地',bx.concat([[end[0],85.73],[s*6.41,85.73]]),drives,.021);
    const left=curve(3.09,1);
    const lim=s<0?-25.35:24.54;
    band('校外步行区弯道浅边',[...bx,[lim,road(lim)-4.16]],.164,.015,.144,edge);
    band('校门对面圆角路牙',[...left,[lim,road(lim)+4.16]],.176,.011,.158,edge);
    const [u,z]=left[0];
    band('校外路直边',[[u,z],[s<0?-6.63:5.48,117.66]],.176,.015,.154,edge);
  }
  // 门外少量临时护栏和停放车辆不固定到通行线上。
  // 9.mp4 57.63–58.83 秒与 15.mp4 12.97 秒同一段彩绘白墙，后续转到场边树下。
  // 只画出可辨的色团、星形和线条，遮住的图案不作精确临摹。
  const grassY=P.paving;
  const greenStart=-43.12,greenLength=27.12,greenV=greenStart+greenLength/2;
  const tiles=makeTex(2048,196,(ctx,w,h)=>{
    const ink=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();};
    const patch=(path,c)=>{ctx.fillStyle=c;ctx.beginPath();for(const [x,y]of path)ctx.lineTo(x,y);ctx.closePath();ctx.fill();};
    ctx.fillStyle='#e8e7df';ctx.fillRect(0,0,w,h);
    patch([[0,197],[0,162],[142,75],[179,56],[233,5],[283,48],[357,22],[432,163],[576,97],[667,130],[733,60],[984,68],[1065,10],[1215,0],[1357,97],[1540,65],[1735,82],[1862,31],[1911,66],[2010,18],[2048,61],[2048,194]],'#1e8fc0');
    ink(144,78,117,'#acd4bf');ink(140,108,83,'#bb1234');
    ink(319,74,59,'#ebc11f');ink(426,111,128,'#179db5');ink(398,49,46,'#fab940');
    ink(564,183,153,'#db79a5');ink(566,179,66,'#ebbf2b');
    ink(750,48,76,'#191341');ink(871,153,86,'#0b918d');ink(908,21,64,'#f8d357');
    ink(1204,106,91,'#185693');ink(1130,171,76,'#381e69');ink(1129,102,24,'#d5235b');
    patch([[1433,2],[1512,72],[1580,10],[1661,102],[1761,56],[1702,138],[1709,196],[1420,196]],'#e6e2c7');
    ink(1448,132,65,'#ac0d27');
    patch([[1496,194],[1514,118],[1494,78],[1536,103],[1565,21],[1597,53],[1643,0],[1687,94],[1734,102],[1789,196]],'#37bd89');
    for(const [x,y,r]of [[1576,127,42],[1909,101,31],[922,49,24]]){
      ink(x,y,r,'#1d65a1');ink(x-r*.38,y-7,3.3,'#ffecda');ink(x+r*.38,y-7,3.3,'#ffecda');
      ctx.beginPath();ctx.arc(x,y,r*.51,.35,2.73);ctx.strokeStyle='#fff0cf';ctx.lineWidth=3.11;ctx.stroke();
    }
    patch([[1525,197],[1487,156],[1475,132],[1529,137],[1582,190],[1674,196]],'#e9b931');
    patch([[1737,197],[1794,59],[1831,8],[1862,37],[1920,26],[1903,70],[2017,11],[2008,52],[2048,48],[2048,151]],'#42b87b');
    ink(1792,112,84,'#c61a39');ink(1798,71,39,'#f8ce49');ink(1806,72,27,'#246094');ink(1915,112,51,'#176fae');
    for(let i=0;i<72;i++){
      const x=70+rnd()*1914,y=9+rnd()*170,d=1.5+rnd()*6.5;
      ink(x,y,d,['#f6c138','#116099','#f9e5d1','#ea6f90'][i%4]);
    }
    for(const x of [185,620,758,1005,1299,1600,1844]){
      const r=18+x%31,t=Array.from({length:10},(_,i)=>{
        const a=i*PI/5-1.18;return [x+r*(i%2?.36:1)*Math.cos(a),h*.42+r*(i%2?.36:1)*Math.sin(a)];
      });
      patch(t,x%3?'#eee6c8':'#36164b');
    }
    ctx.fillStyle='rgba(66,70,83,.17)';
    for(let j=0;j<h;j+=11)ctx.fillRect(0,j,w,.7);
    for(let i=0;i<w;i+=8)ctx.fillRect(i,0,.66,h);
  });
  // 让平墙上的画面留在真实路缘以内。原纵窗带独立保留，梁底留完整暗口。
  const muralMat=new THREE.MeshLambertMaterial({map:tiles});
  box('体育馆弧道侧画墙基脚',21.058,grassY+1.488,greenV,.266,2.976,greenLength,ivory);
  const tag=face('体育馆侧彩绘',new THREE.PlaneGeometry(greenLength-.044,2.191),muralMat);
  tag.rotation.y=PI/2;tag.position.set(21.201,grassY+1.852,greenV);spare(tag);
  box('小场墙根红瓷花池',21.766,grassY+.218,greenV,.971,.443,greenLength+.28,brick);
  box('绿篱低矮压沿',21.766,grassY+.454,greenV,1.044,.084,greenLength+.34,cap);
  box('体育馆侧种植土',21.766,grassY+.50,greenV,.907,.06,greenLength+.154,loam);
  for(let j=0;j<112;j++)bud('彩绘墙脚密绿篱',21.78+.17*(j%2-.5),grassY+.732+rnd()*.089,
    greenStart+j*.242,.545,.359,.408,shortHedge[j%5]);
  for(let j=0;j<5;j++){
    const v=greenStart+2.688+5.424*j;
    box('彩绘墙上暗窗',21.018,grassY+3.455,v,.042,1.044,5.42,charcoal);
    box('彩绘外挑窗眉',20.991,grassY+4.168,v,.763,.308,5.606,plaster);
    box('墙脚排水篦',22.77,grassY+.012,v,.327,.02,.529,ashlar).userData.noCollision=true;
    for(let a=-3;a<=3;a++)spare(box('篦子深槽',22.77,grassY+.026,v+a*.059,.242,.01,.028,dark));
  }
  const verge=smooth([-32.32,-1.86],[-29.532,-1.25],[-26.91,4.96],[-27.09,12.4],19);
  raised('左侧弧形树池',verge.concat([[-29.24,14.38],[-31.882,10.36],[-32.719,6.61],[-33.57,-1.1]]),-.034,.238,brick);
  band('球场侧人行路缘',verge,.165,.226,.291,ivory);
  for(let j=0;j<verge.length;j++){
    const [u,v]=verge[j];
    bud('馆侧弧头树篱',u-.782,grade(v)+.817,v,1.04,.78,.931,shortHedge[j%5]);
  }
  // 9.mp4 59.20 与 10.mp4 9.47，右侧蓝牌为诚信广场。展牌参照前者的固定位置。
  const targetV=A.pool+9.01;
  box('诚信广场蓝牌立柱',4.426,y0+1.047,targetV,.093,2.113,.093,steel);
  box('诚信广场蓝牌',4.426,y0+2.064,targetV,1.243,.357,.058,blue);
  words(group,'诚信广场路名','诚信广场',4.426,y0+2.064,targetV+.034,1.097,.239,0,'#eee9db');
  box('广场指路牌下白边',4.426,y0+1.808,targetV,1.245,.158,.058,ivory);
  const panelV=A.pool+A.radius+.39;
  box('诚信广场合影牌台座',.048,y0+.117,panelV,6.325,.249,.474,paint(0x76af3d));
  // 独立构件按正面可辨的彩色叶片、心形和白字布置。不复制临时卡通人偶。
  const colors=[0xa6193b,0xd78749,0xddb433,0x95bf38,0x339552,0x087ba3,0x9b3573];
  for(let i=0;i<7;i++){
    const a=(i-3)*.433,u=-2.071+.587*Math.sin(a),y=y0+.359+.559*Math.cos(a);
    const o=face('诚信广场彩叶',new THREE.SphereGeometry(1,14,9),paint(colors[i]));
    o.scale.set(.221,.587,.089);o.rotation.z=-a;o.position.set(u,y,panelV);
  }
  const heart=new THREE.Shape();
  heart.moveTo(.47,.295);heart.bezierCurveTo(.072,.324,-.494,.507,-.45,.991);
  heart.bezierCurveTo(-.44,1.232,-.202,1.418,.017,1.265);
  heart.bezierCurveTo(.16,1.787,.779,1.571,.748,1.023);heart.lineTo(.595,.296);heart.closePath();
  const heartFace=face('池前心形展牌',new THREE.ExtrudeGeometry(heart,{depth:.156,bevelEnabled:false}),paint(0xa31123));
  heartFace.position.set(.288,y0-.036,panelV-.078);
  for(const [x,c] of [[-.519,'我'],[1.518,'潮'],[2.468,'实']]){
    const draw=makeTex(256,256,(g,w,h)=>{
      g.clearRect(0,0,w,h);g.fillStyle='#fff';g.lineWidth=4;g.strokeStyle='#fff';
      g.font='bold 226px KaiTi,"Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
      g.fillText(c,w*.5,h*.52);g.strokeText(c,w*.5,h*.52);
    });
    const sign=face('池前白色合影展字',new THREE.PlaneGeometry(1.073,1.151),
      new THREE.MeshLambertMaterial({map:draw,alphaTest:.32,side:THREE.DoubleSide}));
    sign.position.set(x,y0+.863,panelV+.056);spare(sign);
    box('合影展字背面小撑',x,y0+.54,panelV-.006,.047,.68,.071,postTone);
  }
  // 合影牌背后的栏杆随环池弯折。
  // 场馆侧墙根
  const vec=(u,v)=>new THREE.Vector3(...at(u,v));
  const routes={
    ramp:[vec(A.alley,7.6),vec(A.alley,A.bend),vec(A.alley,A.foot),vec(A.alley,-12.36),
      new THREE.Vector3(-141.18,P.paving,-41.6),new THREE.Vector3(-134.6,P.surface,-39.58)]
  };
  group.userData.layout={base:y0,apron:grade(A.gate),lower:P.paving,axis:[A.x0,A.z0],
    high:A.bend,low:A.foot,width:7.06,ramp:routes.ramp.map(v=>v.toArray()),estimated:true};
  finishPlants();
  batchStaticBoxes(group);
  const starts={'gym-gate':[vec(0,90.73),vec(0,38.41)],'gym-steps':[vec(0,13.57),vec(0,58.94)]};
  const inHall=(u,v,h=0)=>{
    const [x,z]=A.world(u,v);
    return new THREE.Vector3(x,y0+A.gym.stepY+h,z);
  };
  starts['gym-hall']=[inHall(0,-14.37),inHall(0,-44.89)];
  starts['gym-stage']=[inHall(.09,-43.606,.99),inHall(0,-13.34)];
  const libPt=(x,z)=>vec(...lib(x,z));
  starts['school-library']=[libPt(.063,16.317),libPt(.063,8.97)];
  starts['school-arcade']=[libPt(6.536,15.36),libPt(6.536,5.831)];
  return {group,routes,starts};
})();

// ---------- src/scene/primary-court.js ----------
/* 小学部操场西侧夹层，与东面的风雨操场分开生成。 */
const primaryCourt=(()=>{
  const C=PRIMARY_COURT,{xmin,edge,upper,lower,street,north,south,outer}=C;
  const g=new THREE.Group();
  g.name='西侧三片并列篮球场';
  g.position.set(C.cx,0,C.cz);
  g.rotation.y=C.angle;
  scene.add(g);
  const paint=(c,h='tile')=>windPaint(c,h);
  const tile=paint(0xe5e1d7),white=paint(0xebeae4),gray=paint(0xbebbb5,'concrete');
  const porcelain=paint(0xcbc6bb),concrete=paint(0xa7a497,'concrete'),rim=paint(0xb7b4ac);
  const floor=paint(0x326548,'paint'),iron=paint(0x576364,'metal'),steel=paint(0x979c99,'metal');
  const red=paint(0x923d44,'paint'),glass=paint(0x46555f,'paint');
  const H=(label,p,q,d,mat=steel)=>campusBeam(g,label,p,q,d,mat);
  const B=(label,x,y,z,w,h,d,m)=>campusBox(g,label,x,y,z,w,h,d,m);
  const wall=(label,a,b,y0,y1,u,v,m=tile)=>B(label,(a+b)/2,(y0+y1)/2,(u+v)/2,Math.abs(a-b),Math.abs(y1-y0),Math.abs(u-v),m);
  const post=(label,x,z,w,d,y0,y1,m=tile)=>B(label,x,(y0+y1)/2,z,w,y1-y0,d,m);
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  const world=(x,y,z)=>{const [px,pz]=C.point(x,z);return vec(px,y,pz);};
  const routes={},limits=[],up={},levels={};
  const mark=(id,n,pts)=>{routes[id]=pts.map(p=>world(...p));levels[id]=n;};
  const test=(id,p,q)=>limits.push({id,from:world(...p),to:world(...q)});
  function slab(name,points,y,thickness,mat){
    const profile=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));
    const a=new THREE.ExtrudeGeometry(profile,{depth:thickness,steps:1,bevelEnabled:false});
    a.rotateX(-Math.PI/2);
    const mesh=new THREE.Mesh(a,mat);
    mesh.position.y=y-thickness;mesh.name=name;g.add(mesh);
  }
  // 俯视时红道与三片绿场之间是一条窄路，朝向与主场并非正交。
  // 避免西端长楼的影子或整张地面穿过夹层。东侧路面与小操场基层严格共边。
  wall('夹层下场承重板',xmin,edge,lower-.34,lower-.008,north,south,concrete);
  wall('西场架空层顶板',xmin,edge,upper-.47,upper-.008,north,south,gray);
  const {roadN,roadS}=C;
  // 14 号 12.467 秒从两口的踏边读到 9 个主要高差。18 号从另一侧看，
  // 最低一级和临场柱脚几乎齐平。楼梯嵌在侧路下方，不向场地内伸出两米多。
  // 在斜交的路面上给两个梯口分别退让，不用隐藏贴面遮住原平板。
  const {mouths,entryTop,cutouts}=C,rises=9,tread=.300;
  const streetPlan=[[edge,roadN],[outer(roadN),roadN],[outer(roadS),roadS],[edge,roadS]];
  for(const [a,b] of mouths.slice().reverse())
    streetPlan.push([edge,b+.126],[entryTop-tread,b+.126],[entryTop-tread,b],
      [entryTop,b],[entryTop,a],[entryTop-tread,a],[entryTop-tread,a-.126],[edge,a-.126]);
  slab('夹层与小学部跑道侧路',streetPlan,street,.26,gray);
  // 梁和对面两根方柱不动。西廊整跨可穿行，下场地板与门外横向通路没有坎。
  const {apron,gradeEnd}=C;
  wall('夹层西口通坪',apron,xmin,lower-.31,lower,north,south,gray);
  // 18.mp4 10.23 s 左缘可见后退的廊柱和较低的灰梁，柱间透光。
  // 横廊落在球场以外，柱距按相邻方柱的两跨估算，柱脚避开正对的通行带。
  const westRow=apron+4.38;
  wall('西口横廊顶板',apron,westRow+.17,-.25,-.022,north,south,gray);
  for(const u of [westRow,apron+.22]){
    wall('西口透空廊横梁',u-.175,u+.175,-1.478,-.25,north,south,porcelain);
    for(const z of [-15.5,-9.30,-3.10,3.10,9.30,15.50])
      post('西口横廊方柱',u,z,.404,.414,lower,-1.471,tile);
  }
  for(const z of [-15.5,-9.30,-3.10,3.10,9.30,15.50])
    wall('西口横廊侧撑',apron,westRow,-1.135,-.25,z-.14,z+.14,white);
  // 仅把场地边界接回原地表。场外过渡是估计，不作为实拍道路或新入口。
  {
    const rimY=-.02;
    // 西口之外没有实测断面。按相邻地形做缓起、缓收，侧带顺接，不在正面另设墙或高坎。
    const height=t=>lower+(rimY-lower)*(t*t*(3-2*t));
    const toe=t=>apron+(gradeEnd-apron)*t;
    const groundMap=makeRecipe(1024,1024,(ctx,w,h)=>{
      ctx.fillStyle='#adb0a9';ctx.fillRect(0,0,w,h);
      for(let i=0;i<16;i++)for(let j=0;j<24;j++){
        const c=154+Math.round(8*Math.sin(i*371+j*54));
        ctx.fillStyle='rgb('+c+','+(c+3)+','+c+')';
        ctx.fillRect(64*i,j*h/24,64,h/24);
      }
      ctx.fillStyle='rgba(52,59,61,.28)';
      for(let i=0;i<16;i++)ctx.fillRect(64*i,0,1.5,h);
      for(let j=0;j<24;j++)ctx.fillRect(0,h*j/24,w,1.1);
      for(const z of [0,h-96]){
        ctx.fillStyle='#6f835b';ctx.fillRect(0,z,w,96);
        ctx.fillStyle='#8e916e';ctx.fillRect(0,z?z:z+92,w,4);
        for(let j=0;j<6690;j++){
          ctx.fillStyle=j%2?'rgba(44,68,41,.4)':'rgba(174,185,97,.28)';
          ctx.fillRect((j*337)%1024,z+4+Math.round(43+43*Math.sin(j*4.71)),2,2);
        }
      }
    });
    const a=new THREE.BufferGeometry(),p=[],uv=[],idx=[],n=22;
    for(let i=0;i<=n;i++){
      const t=i/n;
      for(const z of [north,south])p.push(toe(t),height(t),z);
      uv.push(t,0,t,1);
      if(i){const k=2*i;idx.push(k-2,k,k+1,k-2,k+1,k-1);}
    }
    a.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    a.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    a.setIndex(idx);a.computeVertexNormals();
    const skin=new THREE.Mesh(a,new THREE.MeshLambertMaterial({map:groundMap,side:THREE.DoubleSide}));
    skin.name='西口场外地形顺接';g.add(skin);
    for(const z of [north+.08,south-.08]){
      wall('西口横廊侧向收边',apron,xmin,lower-.31,rimY,z-.08,z+.08,gray);
      const f=new THREE.BufferGeometry(),ring=[];
      for(let i=1;i<=n;i++){
        const lo=toe((i-1)/n),hi=toe(i/n),v=height(i/n),u=height((i-1)/n);
        ring.push(vec(lo,u,z),vec(hi,v,z),vec(lo,rimY,z));
        if(i<n)ring.push(vec(hi,v,z),vec(hi,rimY,z),vec(lo,rimY,z));
      }
      f.setFromPoints(ring);f.computeVertexNormals();
      const tip=new THREE.Mesh(f,new THREE.MeshLambertMaterial({color:0xa7a497,side:THREE.DoubleSide}));
      tip.name='西口两边地形收边';g.add(tip);
    }
  }
  const {niches}=C;
  for(const v of [north+.11,south-.11]){
    if(v>0)wall('夹层两侧挡墙',xmin,edge,lower-.33,.06,v-.11,v+.11,porcelain);
    else{
      const head=lower+2.575;
      wall('下场北侧高窗墙',xmin,edge,head,.06,v-.11,v+.11,porcelain);
      let x=xmin;
      for(const [l,r]of niches){
        wall('下场北侧门间墙',x,l,lower-.33,head,v-.11,v+.11,porcelain);
        x=r;
      }
      wall('下场北侧门间墙',x,edge,lower-.33,head,v-.11,v+.11,porcelain);
    }
    const h=v<0?roadN+.11:roadS-.11;
    wall('小场侧路外端挡墙',edge,outer(h)-.002,street-.30,.08,h-.11,h+.11,gray);
    wall('夹层廊端基础收边',edge-.02,edge+.192,street-.27,.05,v,h,gray);
    for(const y of [.56,1.12]){
      B('廊端场外护管',(edge+outer(h))/2,y,h,outer(h)-edge,.054,.054,steel);
      B('廊端回转护管',edge+.065,y,(v+h)/2,.054,.054,Math.abs(h-v),steel);
    }
    for(const r of [edge+.065,outer(h)-.064])post('廊角护栏支柱',r,h,.055,.055,.04,1.14,steel);
    for(const y of [.57,1.12])
      B('挡墙顶护管',(xmin+edge)*.5,y,v,edge-xmin,.059,.054,steel);
    for(let k=xmin;k<edge;k+=2.72)post('场边护栏支柱',k,v,.059,.059,0,1.14,steel);
  }
  // 圆柱和周圈方柱在不同的轴线上。中排间距按 14 与 18 号相反方向的篮板和柱脚估计。
  const axes=[-18,-9,0,9,18],posts=[-15.5,-12.4,-9.3,-6.2,-3.1,0,3.1,6.2,9.3,12.4,15.5];
  const columnTop=upper-.45;
  // 临跑道的柱脚和半墙位于外廊下，内脸只收到开口的散射光。
  const sheltered=paint(0xd5d0c6,'tile');
  sheltered.userData.windBounce='primaryJamb';
  const roundMat=paint(0xe4e3dd,'paint');
  const circle=new THREE.CylinderGeometry(.392,.4,columnTop-lower,28);
  for(const u of axes){
    const o=new THREE.Mesh(circle,roundMat);
    o.name='下场承重圆柱';o.position.set(u,(lower+columnTop)/2,0);g.add(o);
  }
  for(const u of [-27,...axes,edge-.09]){
    if(u!==edge-.09)for(const v of [-15.5,15.5])post('下场端线方柱',u,v,.47,.50,lower-.02,columnTop);
    // 最东侧梁柱外脸收齐上场边界，梁顶纳入板内而不外露成一级窄坎。
    wall('夹层横向承重梁',u-.225,Math.min(u+.225,edge),upper-1.27,columnTop,-15.74,15.74,tile).userData.noSupport=true;
  }
  for(const v of posts){
    post('夹层临跑道小砖方柱',edge-.21,v,.42,.424,lower-.03,columnTop,sheltered).userData.noSupport=true;
    const major=Math.abs(v)>14||v===0;
    const down=major?1.31:.90;
    wall(major?'下场纵向主梁':'下场小横肋',xmin,edge,upper-down,columnTop,v-(major?.24:.132),v+(major?.24:.132),white);
  }
  for(let i=-5;i<6;i+=2){
    const u=i*4.5;
    wall('下场井格次梁',u-.106,u+.106,upper-.86,columnTop,-15.74,15.74,tile);
  }
  for(const v of [-7.75,7.75])post('下场尽端柱',xmin+.42,v,.48,.48,lower,columnTop);
  // 14 号朝红色横带，18 号回看白窗墙。墙体在场地以内退进窗厚，保留上方通光空隙。
  // 只对场中能看到的两面建窗台与窗格，后方房间、不可见门洞和牌面文字没有定论。
  const reveal=paint(0x30393e,'paint'),pane=paint(0x59646a,'paint'),stripe=paint(0xa94840,'paint');
  for(const sign of [-1,1]){
    const lat=(label,l,r,y0,y1,m,off=.05,d=.071)=>{
      const z=sign*(15.78-off);
      return wall(label,l,r,y0,y1,z-d/2,z+d/2,m);
    };
    const faced=sign>0;
    const win=(l,r,base,top,count)=>{
      lat('夹层边墙窗洞暗底',l,r,base,top,reveal,.020,.044);
      lat('夹层边窗玻璃',l+.053,r-.053,base+.074,top-.084,pane,.050,.019);
      const y=top-.392;
      lat('下场长窗上亮横框',l,r,y-.013,y+.013,white,.076,.046);
      for(let j=0;j<=count;j++){
        const x=l+(r-l)*j/count;
        lat('夹层边窗细格',x-.016,x+.016,base,top,rim,.089,.046);
      }
      lat('下场窗台贴边',l-.055,r+.055,base-.118,base+.016,white,.125,.235);
      lat('下场外窗滴水沿',l-.07,r+.07,top,top+.069,tile,.143,.246);
    };
    for(let i=0;i<6;i++){
      const lo=-27+9*i,hi=Math.min(lo+9,edge),mi=(lo+hi)*.5;
      lat('下场白色横梁',lo,hi,-1.339,-1.062,white,.124,.245);
      if(faced){
        lat('临长楼红色带板',lo+.08,hi-.08,-4.005,-3.235,stripe);
        lat('临长楼上部红带',lo+.08,hi-.08,-.865,-.159,stripe);
        lat('临长楼水平腰线',lo,hi,-4.197,-4.015,tile,.106,.18);
        if(i===5){
          lat('下场端头白色矮房',lo+.1,hi,-5.95,-3.10,porcelain,.326,.67);
          lat('下场端头边檐',lo+.1,hi,-3.10,-3.02,gray,.41,.855);
          lat('端头小铁门内框',21.78,23.95,-6,-3.89,reveal,.676,.04);
          for(let j=0;j<=11;j++){
            const x=21.81+j*.19;
            lat('端头小铁门竖杆',x,x+.028,-6,-3.87,rim,.706,.051);
          }
          lat('端头小铁门横档',21.78,23.95,-4.88,-4.834,rim,.715,.045);
          continue;
        }
        for(const [l,r]of [[lo+.65,mi-.29],[mi+.24,hi-.48]]){
          win(l,r,-3.107,-1.644,5);
          win(l,r,-4.855,-4.352,4);
        }
      }else{
        for(const [l,r]of [[lo+.41,mi-.24],[mi+.16,hi-.46]]){
          win(l,r,-2.5,-.352,6);
          if(i!==3&&i!==4)win(l,r,-5.013,-3.743,4);
          else if(i===3&&l<2){
            win(l,2.73,-4.55,-3.787,4);
          }
        }
        lat('下场浅色腰带',lo+.09,hi-.08,-3.47,-3.32,white,.133,.19);
      }
      lat('夹层后墙竖向间柱',mi-.152,mi+.152,!faced&&(i===3||i===4)?lower+2.575:lower,.087,white,.086,.18);
    }
    for(const end of [xmin,edge])lat('下场角部立边',end,end+.19,lower,.17,tile,.234,.368);
  }
// 18 号片 9.40、10.35 秒能同时看到两处向内退的门厅、两只废纸篓和一段浅色高窗。
  // 门后的空间看不到，以玻璃门和小窗为界。门前地面与下场接平。
  const milkGlass=paint(0xbdb6a8,'paint');
  for(const [i,[l,r,d]]of niches.entries()){
    const m=(l+r)*.5,back=north-d,top=lower+2.575;
    wall('夹层下场门廊地坪',l-.057,r+.057,lower-.253,lower,back-.094,north+.031,concrete);
    wall('夹层下场门洞顶板',l-.11,r+.11,top,top+.177,back-.182,north+.208,white);
    wall('夹层门廊背墙',l-.07,r+.07,lower-.053,top,back-.173,back,reveal);
    for(const x of [l,r]){
      wall('夹层门洞进深侧墙',x-.097,x+.097,lower-.087,top,back,north+.226,porcelain);
      post('下场门洞浅框',x,north+.331,.215,.235,lower,top+.119,white);
    }
    wall('夹层门廊后窗深玻璃',l+.083,r-.083,lower+.113,top-.177,back,back+.077,reveal);
    for(let k=0;k<=(i?6:4);k++){
      const x=l+.159+(r-l-.318)*k/(i?6:4);
      post('夹层廊末端玻璃竖框',x,back+.101,.064,.072,lower,top-.083,steel);
    }
    for(const y of [.226,1.956,2.291])B('夹层后窗横框',m,lower+y,back+.096,r-l,.063,.083,iron);
    B('门厅上缘书报栏',m,top-.092,north+.18,r-l,.265,.251,rim);
    for(const x of [m-.88,m+.88])B('廊下灯管',x,top-.057,north-d*.51,.079,.048,.773,milkGlass).userData.noCollision=true;
    mark('sideRecess'+i,0,[[m,lower,-7.473],[m,lower,-14.41],[m,lower,back+.883]]);
    test('廊内玻璃 '+i,[m,lower,back+1.363],[m,lower,back-.63]);
  }
  const paperBlue=paint(0x245685,'paint'),dust=paint(0x37414b,'metal');
  for(let i=0;i<2;i++){
    const x=1.824+i*.678,bin=i?paperBlue:dust;
    B('下场靠墙双桶',x,lower+.437,north+.885,.558,.874,.574,bin);
    B('双桶翻盖',x,lower+.914,north+.869,.606,.129,.647,bin);
    B('双桶把手',x,lower+.844,north+1.208,.316,.051,.052,iron);
  }
  for(let k=0;k<3;k++){
    const x=.899+.556*k;
    B('下场墙前小箱',x,lower+1.405,north+.341,.414,.45,.168,rim);
    B('下场墙前暗口',x,lower+1.421,north+.434,.236,.138,.029,reveal);
  }
  for(const x of [19.47,21.136,22.804,24.464]){
    B('场边长台浅石面',x,lower+1.179,north+.651,1.683,.146,.846,porcelain);
    B('场边长台竖板',x-.711,lower+.561,north+.662,.169,1.122,.678,gray);
    B('场边长台下沿',x,lower+1.074,north+.977,1.663,.209,.171,white);
  }
  // 14、15 号片 12.46 秒。端头小门有防雨薄檐，窗下两台外机；百叶下接红色瓷带。
  B('下场角部薄雨顶',21.924,lower+3.158,14.906,6.591,.118,.942,iron).rotation.x=-.118;
  for(let i=0;i<14;i++)B('下场角部门楣压条',18.86+i*.459,lower+3.231,14.859,.038,.056,.924,steel).rotation.x=-.118;
  for(const x of [6.011,15.404]){
    B('下场窗下空调壳',x,lower+2.349,15.244,1.017,.963,.552,porcelain);
    const fan=new THREE.Mesh(new THREE.CylinderGeometry(.364,.364,.078,20),steel);
    fan.name='下场外机风扇';fan.rotation.x=Math.PI/2;fan.position.set(x+.071,lower+2.365,14.94);g.add(fan);
    for(let i=0;i<12;i++)B('下场空调细网',x-.371+.069*i,lower+2.389,14.881,.022,.794,.027,white);
    for(const d of [-.294,.294])B('下场空调托架',x+d,lower+1.815,15.34,.088,.133,.852,iron);
  }
  // 面对小场的两个宽阶之间能看到低位门框、窗下的窄砖贴边和壁角小管。
  for(const x of [-5.228,.723,7.876,12.682,17.519,22.743]){
    B('下场临窗防护横档',x,lower+4.966,north+.373,3.141,.056,.065,iron);
    for(let i=0;i<9;i++)B('下场临窗防护栅',x-1.433+i*.356,lower+4.215,north+.349,.026,1.681,.059,steel);
  }
  for(let i=0;i<13;i++){
    const x=-25.06+4.08*i;
    for(let k=0;k<6;k++)B('下场临长楼砖面线',x,-3.955+.124*k,south-.324,3.996,.013,.023,red).userData.noCollision=true;
  }
  // 上场对面白楼采用楼体自己的矩阵，窗框始终贴在对应的整面墙上。
  const wing=scene.getObjectByName('西侧内院回形楼');
  const facade=new THREE.Group();facade.name='上场白楼临外场排窗';wing.add(facade);
  for(let i=0;i<10;i++){
    const u=-10.081+i*5.193;
    for(let j=0;j<5;j++){
      const y=1.723+j*3.399;
      const strip=(name,x,h,w,t,d,m)=>{
        const slab=campusBox(facade,name,x,h,16.502+d,w,t,.076,m);
        slab.userData.noCollision=true;
      };
      strip('上场条窗后白墙',u,y,5.195,3.403,0,tile);
      strip('上场灰绿窗组',u,y,4.083,1.854,.087,pane);
      strip('上场白色窗裙',u,y-.989,4.312,.139,.191,porcelain);
      for(let k=0;k<8;k++)strip('上场侧立面窗格',u-2.041+.583*k,y,.035,1.872,.158,rim);
      strip('上场侧立面横档',u,y+.238,4.128,.044,.181,steel);
    }
  }
  batchStaticBoxes(facade);
  // 120 盏灯共享灯座、灯罩与内胆。灯口向下，敞口不再用整张亮圆片封死。
  const lamp=paint(0x33312f,'metal'),milk=paint(0x87817b,'metal'),ring=paint(0x716b65,'metal');
  const lampBatch=(shape,label,h,mat)=>{
    const inst=new THREE.InstancedMesh(shape,mat,120),tr=new THREE.Matrix4();
    inst.name=label;inst.userData.noCollision=true;
    inst.userData.parts=Array.from({length:120},()=>({name:label,noCollision:true}));
    for(let i=0;i<12;i++)for(let j=0;j<10;j++)
      inst.setMatrixAt(i*10+j,tr.makeTranslation(-24.75+4.5*i,upper-h,-13.95+3.1*j));
    inst.instanceMatrix.needsUpdate=true;g.add(inst);
  };
  lampBatch(new THREE.CylinderGeometry(.018,.016,.187,8),'下场圆灯短吊杆',.559,lamp);
  lampBatch(new THREE.CylinderGeometry(.067,.091,.089,16),'下场圆灯灯头',.677,lamp);
  lampBatch(new THREE.CylinderGeometry(.087,.167,.139,24,1,true),'夹层深色圆灯罩',.779,lamp);
  const liner=new THREE.CylinderGeometry(.080,.159,.133,24,1,true);
  milk.side=THREE.BackSide;
  lampBatch(liner,'夹层圆灯底面',.779,milk);
  lampBatch(new THREE.CylinderGeometry(.169,.169,.017,24,1,true),'下场圆灯薄圈',.841,ring);
  lampBatch(new THREE.SphereGeometry(.052,10,7),'夹层圆灯内胆',.755,milkGlass);
  // 绿面由独立网格承接，铺装顶标高即脚下标高，后续场线和篮架读取同一尺寸。
  const deck=(name,y,mat)=>{
    const a=new THREE.PlaneGeometry(edge-xmin,south-north);
    const f=new THREE.Mesh(a,mat);
    f.rotation.x=-Math.PI/2;f.position.set((edge+xmin)/2,y,0);f.name=name;g.add(f);
    return f;
  };
  for(const m of [tile,white,gray,concrete,porcelain,rim,roundMat,glass,reveal,pane,stripe])
    m.userData.windBounce='primaryFrame';
  const lowerFloor=deck('夹层下场绿色面层',lower,floor);
  const roofFloor=deck('并列球场面层',upper,paint(0x379f72,'paint'));
  // 两次反向拍摄可见不同的柱距和墙垛。台阶宽度按各自折角与柱脚推估。
  for(const [a,b] of [[posts[0],mouths[0][0]],[mouths[0][1],mouths[1][0]],[mouths[1][1],posts.at(-1)]]){
    wall('下场东边半墙',edge-.25,edge,lower-.07,street+.12,a,b,sheltered);
    wall('下场东边墙帽',edge-.28,edge+.022,street+.12,street+.183,a,b,gray);
  }
  // 14 号近口连续九道浅色前沿，18 号另一边可见整片灰踏面和较深踢面。
  // 踏面本体是唯一承重面。收边层顶不越过 1 mm，防止碰撞读取装饰板。
  const kick=paint(0x675558,'concrete'),capStone=paint(0x78747a,'concrete'),nose=paint(0xe0d9ca,'concrete',0x1b1917);
  for(const m of [kick,capStone,nose])m.userData.windBounce='primaryFrame';
  const approach=entryTop+.69,foot=entryTop-rises*tread;
  for(const [j,[a,b]] of mouths.entries()){
    const v=cutouts[j],width=b-a;
    for(const [l,r] of [[a-.126,a],[b,b+.126]]){
      // 整块侧墙占用的宽度也要从路板扣除，内部不能残留可站立的暗台阶。
      // 入口贴砖矮墙在阶口转入，外缘与侧路压顶留平，邻接第一步处截止。
      wall('宽阶侧路收边墙',edge,entryTop-tread,lower-.02,street+.12,l,r,sheltered).userData.noSupport=true;
      wall('宽阶侧墙沿边',edge+.022,entryTop-tread,street+.12,street+.183,l-.012,r+.012,gray);
    }
    for(let i=0;i<rises;i++){
      const top=street-i*(street-lower)/rises,x=entryTop-(i+.5)*tread;
      const f=B('夹层入口宽阶',x,(top+lower)/2-.011,v,tread,top-lower+.022,width,kick);
      f.userData.stair={index:rises-i,topY:top};
      B('宽阶浅灰踏面',x+.015,top-.008,v,tread-.030,.018,width-.006,capStone).userData.noSupport=true;
      B('宽阶浅色鼻口',x-tread*.5+.015,top-.010,v,.030,.022,width-.006,nose).userData.noSupport=true;
    }
    const key=j===0?'northEntry':'southEntry',s=j===0?-1:1;
    mark(key,rises,[[outer(v)+.723,street,v],[approach,street,v],[foot-.75,lower,v],[13,lower,v],[5.4,lower,v]]);
    test(key+' 邻跨矮墙',[23.6,lower,v+s*3.1],[27,lower,v+s*3.1]);
  }
  const [inN,inS]=cutouts;
  mark('crossFloor',2*rises,[[outer(inN)+.723,street,inN],[approach,street,inN],[22.4,lower,inN],
    [22.4,lower,inS],[approach,street,inS],[outer(inS)+.723,street,inS]]);
  mark('lowerLong',0,[[21,lower,-8.61],[-25.26,lower,-8.61],[-25.26,lower,8.61],[21,lower,8.61]]);
  mark('openWest',0,[[2.65,lower,-4.79],[-25,lower,-4.79],[apron+1.8,lower,-4.79],
    [apron+1.8,lower,10.8],[-22,lower,10.8]]);
  for(const v of [-12.2,-4.79,0,4.79,12.2])
    mark('westBay'+v,0,[[xmin+4.2,lower,v],[apron+.8,lower,v]]);
  for(const v of [-7.75,7.75])test('西口原方柱 '+v,[xmin+2,lower,v],[xmin-1,lower,v]);
  for(const u of axes)test('圆柱 '+u,[u,lower,-1.92],[u,lower,.52]);
  // 1 号 8.20 与 12.77 秒的三片球场沿夹层长轴排开，长边横在两栋校舍之间。
  const upperAxes=[-18.5,-1,16.5];
  const paintArea=(target,w,h,draw)=>{
    const map=makeRecipe(w,h,(ctx,tw,th)=>{
      ctx.save();
      ctx.scale(tw/(edge-xmin),th/(south-north));
      ctx.translate(-xmin,-north);
      draw(ctx);
      ctx.restore();
    });
    const mat=new THREE.MeshLambertMaterial({map});
    mat.userData.campusSurfaceHint='paint';target.material=mat;
  };
  paintArea(roofFloor,1792,1024,c=>{
    c.fillStyle='#328761';c.fillRect(xmin,north,edge-xmin,south-north);
    for(const u of upperAxes){
      c.fillStyle='#389869';c.fillRect(u-7.52,-14.2,15.04,28.4);
      paintBasketCourt(c,u,0,14.8,28,'#a44548');
    }
  });
  // 14、18 号从相反方向看见同一类双向篮板，端部另有单面架。柱号和总数按重复开间推估。
  const paired=[-18,0,18],ends=[-9,9];
  // 只限定 14 号和 18 号正反拍到的宽阶旁一组球架。弧线和边线独立定位。
  const nearEntrance={axis:18,radius:6.42,side:6.98,offset:1.89,join:.169};
  paintArea(lowerFloor,2048,1280,c=>{
    const tint=c.createLinearGradient(xmin,0,edge,0);
    tint.addColorStop(0,'#294734');tint.addColorStop(.42,'#37583c');tint.addColorStop(1,'#436446');
    c.fillStyle=tint;c.fillRect(xmin,north,edge-xmin,south-north);
    c.save();c.beginPath();c.rect(xmin+.15,north+.28,edge-xmin-.56,31.44);c.clip();
    function halfCourt(u,z,s){
      c.save();c.translate(u,z);c.scale(1,s);
      const bySteps=u===nearEntrance.axis;
      // 下场东端 14 号及 18 号的白漆磨损，留出浅灰绿底。其余场地没有同光照近景。
      c.lineWidth=bySteps ? .050 : .055;c.strokeStyle=bySteps?'#919989':'#dfdbcd';
      c.fillStyle='#8b3f42';c.fillRect(-2.45,0,4.9,5.82);c.strokeRect(-2.45,0,4.9,5.82);
      c.beginPath();c.arc(0,5.82,1.8,0,Math.PI);c.stroke();
      c.beginPath();
      if(bySteps){
        const {radius,side,offset,join}=nearEntrance;
        const lateral=radius*Math.cos(join);
        c.moveTo(lateral,0);
        c.arc(0,offset,radius,join,Math.PI-join);
        c.lineTo(-lateral,0);
        // 东侧一条独立直线延伸到柱间，两面在柱轴相接。
        c.moveTo(side,0);c.lineTo(side,13.90);
      }else c.arc(0,1.89,6.75,.169,Math.PI-.169);
      c.stroke();
      c.beginPath();c.arc(0,1.89,1.22,0,Math.PI);c.stroke();
      c.restore();
    }
    for(const s of [-1,1]){
      for(const u of paired)halfCourt(u,0,s);
      for(const u of ends)halfCourt(u,-15.5*s,s);
    }
    c.restore();
    // 14 号低角度可辨地面窄板缝和不均匀磨痕，局部明暗随门洞分布。
    // 使用独立种子留下细小擦痕和局部接缝，实际碰撞与两边球场线均不变。
    let seed=913122;
    const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let u=-27.95;u<26;u+=1.18){
      c.fillStyle='rgba(18,22,20,.076)';c.fillRect(u,-16,.036,32);
      c.fillStyle='rgba(215,199,187,.037)';c.fillRect(u+.048,-16,.041,32);
      for(let j=0;j<4;j++){
        const y=-16+7.8*j+rnd()*4.3;
        c.fillStyle='rgba(15,34,19,.12)';c.fillRect(u,y,1.18,.021);
      }
    }
    for(let i=0;i<1856;i++){
      const x=xmin+rnd()*(edge-xmin),z=-16+32*rnd();
      c.fillStyle=(i%3?'rgba(23,31,28,.13)':'rgba(228,213,198,.12)');
      c.save();c.translate(x,z);c.rotate(-.54+rnd()*1.32);
      c.fillRect(0,0,.043+rnd()*.369,.012+rnd()*.034);c.restore();
    }
    for(const x of axes){
      const v=c.createRadialGradient(x,0,.31,x,0,1.17);
      v.addColorStop(0,'rgba(17,17,15,.49)');v.addColorStop(1,'rgba(23,26,21,0)');
      c.fillStyle=v;c.fillRect(x-1.22,-1.22,2.44,2.44);
    }
  });
  lowerFloor.material.userData.windBounce='primaryFloor';
  const back=paint(0x246566,'metal'),arm=paint(0x2b6793,'metal'),ringColor=paint(0xc43d2e,'paint');
  const acrylic=new THREE.MeshLambertMaterial({color:0xc2dfdf,transparent:true,opacity:.18,depthWrite:false});
  const rimTube=new THREE.TorusGeometry(.226,.017,6,28),cord=courtNet.mat.clone();cord.color.setHex(0xc4b39e);
  // 14 和 18 号可见透明板的窄深框、下沿青绿软包、细拉撑和低位蓝托座。
  // 上场独立架和远处端架没有近景，不沿用共柱的断面。
  const band=paint(0x29766d,'metal'),thin=paint(0x4c5455,'metal'),brace=paint(0x35434b,'metal');
  const linePaint=paint(0x767979,'paint'),blue=paint(0x1c5180,'metal');
  function goal(label,x,baseY,bz,sign,bracketZ,shared=false){
    const y=baseY+3.05,rz=bz+sign*.389,front=bz+sign*.044;
    B(label+'透明背板',x,y+.366,bz,1.80,1.048,.042,acrylic);
    const edgeMat=shared?thin:back,painted=shared?linePaint:rim;
    B(label+'底部包边',x,y-.13,bz,1.82,shared ? .082 : .071,.094,shared?band:back);
    B(label+'边框',x,y+.887,bz,1.82,shared ? .021 : .036,shared ? .037 : .064,edgeMat);
    for(const side of [-1,1]){
      B(label+'边框',x+side*.89,y+.38,bz,shared ? .022 : .036,1.035,shared ? .037 : .062,edgeMat);
      if(shared)B('共柱背板包角',x+side*.89,y+.009,bz,.061,.231,.091,band);
      B(label+'板上矩形',x+side*.286,y+.259,front,.028,.418,.013,painted);
      B(label+'板上矩形',x,y+.26+side*.198,front,.586,.028,.013,painted);
      H(label+'背板拉撑',[x,y+(shared ? .016 : .239),bracketZ],[x+side*.866,y+.838,bz-sign*.039],shared ? .023 : .043,shared?brace:back);
    }
    B(label+'篮圈支座',x,y-.018,bz+sign*.114,.162,.082,.235,ringColor);
    const hoop=new THREE.Mesh(rimTube,ringColor);hoop.name=label+'篮圈';
    hoop.rotation.x=-Math.PI/2;hoop.position.set(x,y,rz);g.add(hoop);
    const net=new THREE.Mesh(courtNet.geo,cord);net.name=label+'篮网';
    net.position.set(x,y-.208,rz);g.add(net);
  }
  for(const x of paired)for(const sign of [-1,1]){
    const mount=.37*sign;
    B('共柱蓝色背座',x,lower+2.865,mount,.216,.525,.155,blue);
    H('共柱三角支臂',[x,lower+2.565,mount],[x,lower+3.018,sign*1.34],.054,blue);
    H('共柱篮架横臂',[x,lower+3.036,mount],[x,lower+3.036,1.5*sign],.108,arm);
    B('共柱背板连接板',x,lower+3.053,1.401*sign,.218,.196,.12,blue);
    goal('下场共柱',x,lower,1.5*sign,sign,mount,true);
  }
  // 仅近宽阶的圆柱在两个方向上均能读到红色小块。沿柱面贴合，不杜撰文字。
  // 柱体本身承接碰撞，红块仅高出饰面约两毫米。
  for(const [side,dir,h,color] of [[-1,Math.PI-.035,1.992,0xbd7970],[1,.195,1.956,0xc75e68]]){
    const arc=.668,patch=new THREE.CylinderGeometry(.4,.4,.18,10,1,true,dir-arc/2,arc);
    const m=paint(color,'paint');
    const label=new THREE.Mesh(patch,m);
    label.name=side<0?'共柱朝宽阶红色标识':'共柱反向红色标识';
    label.position.set(nearEntrance.axis,lower+h,0);
    label.userData.noCollision=true;
    g.add(label);
  }
  for(const x of ends)for(const sign of [-1,1]){
    H('下场端架横臂',[x,lower+3.278,-15.34*sign],[x,lower+3.278,-14.08*sign],.112,back);
    H('下场端架支撑',[x,lower+2.46,-15.34*sign],[x,lower+3.273,-14.12*sign],.091,iron);
    goal('下场端线',x,lower,-14.08*sign,sign,-15.34*sign);
  }
  for(const x of upperAxes)for(const s of [-1,1]){
    post('侧场球架',x,s*14.62,.153,.173,upper,upper+3.38,arm);
    B('侧场球架底座',x,upper+.14,s*14.62,.55,.28,1.05,back).userData.noSupport=true;
    B('侧场球架伸臂',x,upper+3.29,s*13.65,.14,.12,2.03,arm);
    H('侧场球架撑臂',[x,upper+2.33,s*14.62],[x,upper+3.3,s*13.28],.095,arm);
    goal('上场',x,upper,12.8*s,-s,14.62*s);
    test('上层篮架 '+x+' '+s,[x-1.48,upper,14.62*s],[x+.6,upper,14.62*s]);
  }
  // 跑道边的楼梯。1 号 12.77 秒，长白栏板后另有斜段。18 号 9.4 秒从下场望向白窗墙，梯在右侧。
  // 级数按 7.305 米高差均分，不把单张外景中看不见的楼层延伸到校舍内部。
  const stepX=27.29,half=(street+upper)/2,flight=21,run=.302,rise=(upper-street)/(2*flight);
  const lo=-13.89,meet=lo+flight*run,leave=meet+1.872,arrive=leave+flight*run,capZ=arrive+2.12;
  const west=26.22,east=28.36,mid=(meet+leave)/2;
  function railLine(a,b,y){
    const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/1.25);
    for(const h of [.53,1.096])
      H('西场白栏上沿横管',[a[0],y+h,a[1]],[b[0],y+h,b[1]],.054,steel);
    for(let j=0;j<=n;j++)post('夹层廊栏竖杆',a[0]+dx*j/n,a[1]+dz*j/n,.054,.054,y,y+1.10,steel);
  }
  // 14 号第 374 帧见栏格约每 0.12 米一根，18 号反向可辨低扶管和细杆。
  // 斜跑的中缝按全长均分，最后一根正落在平台，接廊的出入口不加连续横管。
  const railBar=paint(0x46434a,'metal'),hand=paint(0x5b5760,'metal');
  const fillCount=Math.ceil(run*flight/.12);
  function flightToRoof(z,y){
    const end=z+run*flight,top=y+rise*flight;
    for(let i=0;i<flight;i++){
      const level=y+rise*(i+1),pos=z+(i+.5)*run;
      const st=B('西场侧梯踏步',stepX,level-.12,pos,east-west,.24,run,gray);
      st.userData.stair={index:(z===lo?0:flight)+i+1,topY:level};
      B('西场侧梯防滑线',stepX,level-.004,pos-run/2+.046,east-west-.13,.011,.044,iron).userData.noSupport=true;
    }
    const length=Math.hypot(run*flight,top-y),angle=-Math.atan2(top-y,run*flight);
    B('西场梯板',stepX,(y+top)/2-.227,(z+end)/2,east-west+.12,.303,length,concrete).rotation.x=angle;
    for(const u of [west,east]){
      const cheek=B('西场梯侧斜梁',u,(y+top)/2-.142,(z+end)/2,.148,.468,length,white);
      cheek.rotation.x=angle;cheek.userData.noSupport=true;
      // 内侧实梁很低，踩压会沿梁面滑动。碰撞包络从斜梁竖直到上扶手以下，不改变可见栏格。
      cheek.userData.guardFill=.904;
      for(const [h,gauge] of [[.24,.028],[.894,.024],[1.096,.049]])
        H('西场梯段斜扶手',[u,y+h,z],[u,top+h,end],gauge,hand).userData.noSupport=true;
      for(let i=0;i<=fillCount;i++){
        const t=i/fillCount,foot=y+(top-y)*t;
        const w=i%9===0||i===fillCount ? .041 : .019;
        post('西场栏杆分格',u,z+(end-z)*t,w,w,foot+.036,foot+1.10,railBar).userData.noSupport=true;
      }
    }
  }
  flightToRoof(lo,street);flightToRoof(leave,half);
  wall('西场侧梯半层接廊',west-.15,east+.098,half-.24,half,meet,leave,gray);
  // 只在半平台的临场一侧沿接续同型栏格，另一面通向坡廊。
  for(const h of [.24,.894,1.096])
    H('西场平台横杆',[west,half+h,meet],[west,half+h,leave],h>1 ? .049 : .027,hand).userData.noSupport=true;
  for(let i=1;i<16;i++)
    post('西场半层竖杆',west,meet+(leave-meet)*i/16,.02,.02,half,half+1.096,railBar).userData.noSupport=true;
  wall('西场上部球场入口台',edge-.008,east+.08,upper-.32,upper,arrive,capZ,gray);
  railLine([east,arrive],[east,capZ],upper);
  railLine([edge,capZ],[east,capZ],upper);
  // 11 号 3.47 秒的低视角和 1 号 10.80、12.77 秒显示柱脚接近同高，白栏及檐口向白楼下倾。
  // 坡度为多帧投影的估计值。中间一跨与 21 级的梯台同高，支路与主坡面共线，没有独立碰撞坡。
  const inner=28.438,outerX=29.77,fa=-19.96,fb=19.70;
  const deckGrade=.055,eaveGrade=.052,eaveCenter=2.51;
  const level=z=>half+deckGrade*(z<meet?z-meet:z>leave?z-leave:0);
  const lip=z=>eaveCenter+eaveGrade*z;
  const spans=[fa,meet,leave,fb],columns=[fa+.31,-15.02,-8.48,-1.96,5.61,11.42,fb-.31];
  function section(label,x0,x1,stops,height,base,top,mat){
    // 在同一个断面挤出斜板和压顶，转折处用共用的竖边，禁止斜盒相交形成小台阶。
    const points=[];
    for(const z of stops)points.push(new THREE.Vector2(-z,height(z)+base));
    for(const z of stops.slice().reverse())points.push(new THREE.Vector2(-z,height(z)+top));
    const section=new THREE.Shape(points);
    const geo=new THREE.ExtrudeGeometry(section,{depth:x1-x0,bevelEnabled:false,steps:1});
    geo.rotateY(Math.PI/2);
    const part=new THREE.Mesh(geo,mat);
    part.position.x=x0;part.name=label;g.add(part);
  }
  section('夹层侧廊承重板',inner,outerX,spans,level,-.274,0,gray);
  section('夹层外廊白色整板',outerX-.174,outerX,spans,level,-.285,1.08,white);
  section('夹层廊沿浅压顶',outerX-.204,outerX+.036,spans,level,1.08,1.152,rim);
  for(const v of columns)post('夹层临场长廊柱',outerX-.08,v,.38,.416,street,lip(v)+.077,tile);
  for(const [a,b]of [[fa,meet],[leave,fb]]){
    for(const h of [.53,1.096])H('西场白栏上沿横管',[inner,level(a)+h,a],[inner,level(b)+h,b],.054,steel);
    const n=Math.ceil((b-a)/1.25);
    for(let j=0;j<=n;j++){
      const z=a+(b-a)*j/n;
      post('夹层廊栏竖杆',inner,z,.054,.054,level(z),level(z)+1.1,steel);
    }
  }
  for(const z of [fa,fb])railLine([inner,z],[outerX,z],level(z));
  section('夹层临路薄檐',inner+.06,outerX+.193,[fa-.154,fb+.13],lip,-.028,.225,campusRoofFinish('dark'));
  section('夹层临路檐口白边',outerX+.122,outerX+.232,[fa-.169,fb+.149],lip,-.142,.142,tile);
  for(const z of columns)wall('夹层檐口横托',inner+.06,outerX+.014,lip(z)-.4,lip(z)-.015,z-.123,z+.123,tile);
  // 两条贯通路线分别从檐下、坡廊走到另一端。中间接入的梯厅留平段。
  mark('sidewalk',0,[[28.94,street,18.85],[28.94,street,9.6],[28.94,street,-11.14],[28.94,street,-19.27]]);
  mark('galleryEnds',0,[18.86,leave,meet,-18.95].map(z=>[29.028,level(z),z]));
  // 21+21 级只开放平台的衔接边，其余每个临空边都设实碰撞。
  for(const [u,v] of [[north,arrive],[capZ,south]])railLine([edge-.012,u],[edge-.012,v],upper);
  railLine([xmin+.035,north],[xmin+.035,south],upper);
  for(const z of [north+.05,south-.05])railLine([xmin,z],[edge,z],upper);
  const turn=arrive+.99,plaza=[outer(inN)+.723,street,inN];
  const streetRoute=[plaza,[29.18,street,inN],[29.18,street,lo-.87],[stepX,street,lo-.87],[stepX,half,mid]];
  mark('toRoof',flight*2,[...streetRoute,[stepX,upper,turn],[22,upper,turn],[9,upper,turn],[-22,upper,turn]]);
  mark('toGallery',flight,[...streetRoute,[29.028,half,mid],
    ...[meet,-18.95,meet,leave,18.86].map(z=>[29.028,level(z),z])]);
  test('平台上端防护',[stepX,upper,turn],[stepX,upper,capZ+.56]);
  test('中层白栏',[stepX,half,mid],[outerX+.3,half,mid]);
  test('上层临空边',[edge-1.4,upper,-4.35],[edge+1,upper,-4.35]);
  // 1 号 10.80 和 12.77 秒，靠跑道的球场近边有浅顶小棚和细网柱。
  // 棚只覆盖楼梯出口，围网在通行缝终止。棚顶跨度、网孔直径和泛水宽度未实测。
  const darkRoof=campusRoofFinish('pale');
  wall('上场梯头浅色雨棚',24.92,28.56,4.91,5.056,-3.88,capZ+.41,darkRoof);
  for(const v of [-3.61,capZ+.19]){
    post('上场梯头支柱',25.65,v,.218,.248,upper,4.95,tile);
    wall('梯头雨棚横枋',25.24,28.45,4.722,4.943,v-.113,v+.113,white);
  }
  const netMap=makeTex(64,64,(ctx,w,h)=>{
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#6a7975';
    ctx.fillRect(0,0,2.1,h);ctx.fillRect(0,0,w,2.1);
  });
  const netMat=new THREE.MeshLambertMaterial({map:netMap,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
  const boundaryNet=(l,r)=>{
    const midZ=(l+r)*.5,n=Math.ceil((r-l)/4.8);
    const geo=new THREE.PlaneGeometry(r-l,2.53),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(r-l)/.072,uv.getY(i)*2.53/.076);
    const pane=new THREE.Mesh(geo,netMat);
    pane.name='上场临小场细格网';pane.rotation.y=Math.PI*.5;pane.position.set(edge-.05,upper+1.28,midZ);g.add(pane);
    for(let j=0;j<=n;j++)post('上场细网立杆',edge-.045,l+(r-l)*j/n,.062,.062,upper,upper+2.584,steel);
    B('上场细网顶杆',edge-.04,upper+2.553,midZ,.053,.049,r-l,steel);
  };
  boundaryNet(north+.05,arrive);boundaryNet(capZ,south-.05);
  g.userData.layout={estimated:true,upper,lower,street,xmin,apron,gradeEnd,edge,axes,upperAxes,paired,ends,posts,cutouts,mouths,entryTop,rises,tread,levels,flight,run,rise,half,columns,corridor:[fa,fb,outerX],stairX:stepX,
    nearEntrance,fillCount,gallery:{deckGrade,eaveGrade,eaveCenter,spans,deck:spans.map(level),lip:spans.map(lip)}};
  batchStaticBoxes(g);
  return {group:g,routes,levels,limits,world,starts:up};
})();

// 只用于小学部西场的局部遮光。下场的地面反光按视线与三排洞口的交点估计，
// 不存储现场影像，也不开额外渲染通道。室外上场和周边建筑不调用这段着色。
function primaryCourtLight(type){
  const c=PRIMARY_COURT,co=Math.cos(c.angle).toFixed(8),si=Math.sin(c.angle).toFixed(8);
  const shader=`
  {
    mat2 localAxis=mat2(${co},${si},-${si},${co});
    vec2 courtXY=localAxis*(vCampusSurface.xz-vec2(${c.cx.toFixed(3)},${c.cz.toFixed(3)}));
    float above=vCampusSurface.y+${(-c.lower).toFixed(3)};
    float edgeLight=smoothstep(10.,26.1,courtXY.x)*.65+smoothstep(6.,15.5,abs(courtXY.y))*.42;
    float covered=1.-smoothstep(7.85,8.32,above);
    float ceiling=smoothstep(5.82,8.45,above);
    float blocked=covered*(1.-min(.69,edgeLight*.55));
    reflectedLight.directDiffuse*=1.-.89*blocked;
    reflectedLight.directSpecular*=1.-.96*blocked;
    reflectedLight.indirectDiffuse*=1.-.55*blocked;
    reflectedLight.indirectSpecular*=1.-.61*blocked;
    float shadeRoof=1.-.397*ceiling*covered;
    reflectedLight.indirectDiffuse*=shadeRoof;
    reflectedLight.directDiffuse*=shadeRoof;
    reflectedLight.indirectSpecular*=shadeRoof;
    reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(1.,.982,1.015)*covered*
      (.051+.426*edgeLight)*(1.-ceiling*.657);
  `;
  if(type==='primaryJamb')return shader+`
    vec2 wallFacing=localAxis*normalize(vCampusWNormal).xz;
    float insideFace=smoothstep(-.28,.79,-wallFacing.x);
    float pierEnd=smoothstep(.25,.80,wallFacing.y);
    float nearFloor=1.-smoothstep(.08,1.75,above);
    float rebound=1.-(.13+.44*insideFace+.31*pierEnd+.083*nearFloor)*covered;
    reflectedLight.directDiffuse*=max(.15,rebound*.75);
    reflectedLight.directSpecular*=.22;
    reflectedLight.indirectSpecular*=.43;
    reflectedLight.indirectDiffuse*=max(.16,rebound);
  }`;
  if(type!=='primaryFloor')return shader+'}';
  return shader+`
    vec3 ray=normalize(vCampusSurface-cameraPosition);
    vec2 axis=localAxis*ray.xz;
    vec2 distances=(mix(vec2(-28.24,-15.7),vec2(26.10,15.7),step(vec2(0.),axis))-courtXY)
       / (axis+vec2(.00001));
    float tx=distances.x, tz=distances.y, travel=min(tx,tz);
    vec2 opening=courtXY+travel*axis;
    float elevation=-ray.y*travel;
    float scaleBlur=.14+clamp(travel*.018,.0,.65);
    float ledge=smoothstep(.8-scaleBlur,1.7+scaleBlur,elevation)*(1.-smoothstep(6.2,9.4,elevation));
    float band=abs(fract((opening.x+4.5)/9.)-.5)*9.;
    float strip=abs(fract(opening.y/3.1+.5)-.5)*3.1;
    float east=smoothstep(-.9,.9,tz-tx)*step(.0,axis.x);
    float openSky=east*mix(.08,.38,smoothstep(.16,.34+scaleBlur,strip));
    float ends=smoothstep(-.9,.9,tx-tz)*mix(.031,.19,smoothstep(.13,.73+scaleBlur,band));
    // 落在梁格下的反射由入射方向、柱间距和开口高度共同决定。
    vec2 basePt=floor(courtXY*vec2(12.,26.));
    float rough=fract(sin(dot(basePt,vec2(26.7,59.47)))*3812.17);
    float scuff=sin(courtXY.x*13.21+sin(courtXY.y*.73)+.35*sin(dot(courtXY,vec2(5.33,12.17))));
    float uneven=.032*scuff+.019*sin(dot(courtXY,vec2(7.12,9.47)));
    float fres=pow(1.-clamp(abs(ray.y),.0,1.),3.);
    float wear=.884+.147*rough+uneven;
    float backLight=smoothstep(-.3,.5,axis.y);
    // 北向窗外是白色近墙，南向和东向开口可见天空，反射亮度因立面而异。
    float gloss=.256+.673*backLight;
    reflectedLight.indirectSpecular+=vec3(1.04,.963,1.05)*wear*gloss*(openSky+ends)*fres*ledge;
    reflectedLight.indirectDiffuse*=.69;
    reflectedLight.directDiffuse*=.38;
    reflectedLight.indirectDiffuse+=material.diffuseColor*(.11+.14*edgeLight);
    float openness=.59+.41*smoothstep(3.4,24.,courtXY.x);
    reflectedLight.indirectSpecular*=(.85+.146*wear)*openness;
    reflectedLight.indirectDiffuse*=openness;
    reflectedLight.indirectDiffuse*=wear;
  }`;
}

// ---------- src/scene/primary-links.js ----------
/* 小学部与风雨操场。8.mp4 15.40 / 52.64 s，9.mp4 52.33 / 56.80 s。
 * 10.mp4 6.83 秒及本轮两张标注限定白墙、西边线与南梯终点。级数、净宽和构造尺寸为估计。 */
const primaryLinks=(()=>{
  const P=CAMPUS_PLAN.primary,ground=P.paving,hall=.06,roof=9.02;
  const group=new THREE.Group();group.name='小学部操场与夹层两侧连接';scene.add(group);
  const mat=(color,hint='tile')=>{
    const m=new THREE.MeshLambertMaterial({color});m.userData.campusSurfaceHint=hint;return m;
  };
  const tile=mat(0xeee9dc),wall=mat(0xd7d5c9),concrete=mat(0xadaca1,'concrete');
  const rubber=mat(0x98534a,'paint'),steel=mat(0x83989e,'metal'),stone=mat(0xb9b9ae,'concrete');
  const top=mat(0xe7e4d6),gray=mat(0x6c7476,'paint');
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),routes={},stairs={},starts={};
  function box(n,x0,x1,y0,y1,z0,z1,m=tile){
    return campusBox(group,n,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0),m);
  }
  function runMember(n,x,z0,z1,lo,hi,w,h,m){
    const p=campusBox(group,n,x,(lo+hi)/2,(z0+z1)/2,w,h,Math.hypot(z1-z0,hi-lo),m);
    p.rotation.x=-Math.atan((hi-lo)/(z1-z0));return p;
  }
  function rail(n,a,b,y){
    const len=Math.hypot(a[0]-b[0],a[1]-b[1]),posts=Math.ceil(len/1.68);
    for(const h of [.51,1.065])campusBeam(group,n+'横管',[a[0],y+h,a[1]],[b[0],y+h,b[1]],.055,steel);
    for(let j=0;j<=posts;j++){
      const t=j/posts;
      campusBox(group,n+'栏柱',THREE.MathUtils.lerp(a[0],b[0],t),y+.534,THREE.MathUtils.lerp(a[1],b[1],t),.059,1.068,.059,steel);
    }
  }
  function descent(id,x,z,a,e,b,width,count,red=false){
    const step=(a-b)/count,dz=(e-z)/count,dir=Math.sign(dz);
    stairs[id]={x,z0:z,z1:e,high:a,low:b,width,count,rise:step,run:Math.abs(dz)};
    for(let i=0;i<count;i++){
      const v=a-i*step,t=z+dz*i;
      const block=box(id+'踏步',x-width/2,x+width/2,v-step-.057,v,t,t+dz,red?rubber:stone);
      block.userData.primaryTread={id,i,top:v};block.userData.stair={index:count-i,topY:v};
      box(id+'踏步防滑条',x-width/2+.055,x+width/2-.055,v-.009,v+.003,t+dz-.064*dir,t+dz-.025*dir,gray).userData.noSupport=true;
    }
    // 小学部两梯的斜托板比实体踏面低。限制脚下支撑，避免胶囊对斜面法向的补偿抬起脚跟。
    // 保留板底及四周的碰撞，踩踏仍由每一级的水平实体承担。
    const slab=runMember(id+'下托板',x,z,e,a-.17,b-.17,width+.06,.23,concrete);
    if(id.startsWith('小学部'))slab.userData.noSupport=true;
    for(const side of [-1,1]){
      const u=x+side*width/2;
      runMember(id+'瓷砖栏板',u,z,e,a+.314,b+.314,.156,1.30,tile);
      runMember(id+'扶手压顶',u,z,e,a+1.038,b+1.038,.197,.087,wall);
      runMember(id+'不锈钢斜扶手',u-.105*side,z,e,a+1.166,b+1.166,.05,.05,steel);
      for(let j=0;j<=count;j+=2){
        const y=a-j*step;
        campusBox(group,id+'金属短立柱',u-.083*side,y+1.016,z+j*dz,.042,.286,.042,steel);
      }
    }
  }
  function northTurn(name,inside,c){
    // 31 号 9.93–15.83 和 34 开头：斜棚在下一跨开口内，棚脊垂直于跑道。
    // 8 号 7.28 / 15.40 确定向西下，灰棚下口被树遮蔽。阶数与坡比为估计。
    const z=-45.13,x=-98.39,run=.311,count=28,foot=x-run*count,width=2.68;
    const rise=(hall-ground)/count,a=z-width*.5,b=z+width*.5,id=name+'落地段';
    const corner=[inside,hall,z],toe=[foot-.65,ground,z];
    box(name+'转西平台',x,-95.45,hall-.23,hall-.001,a-.08,c-1.368,stone);
    box(name+'灰棚洞口地坪',-95.46,-94.20,hall-.22,hall-.001,a,b,stone);
    box(name+'转西平台外缘',edge,edge+.16,hall-.18,hall+1.04,b,c-1.37);
    box(name+'转西平台北栏',x,-95.67,hall-.21,hall+1.04,a-.085,a+.085);
    for(const post of [a,b]){
      box(name+'灰棚门边立柱',-95.81,-95.39,hall,3.51,post-.084,post+.084);
    }
    stairs[id]={axis:'x',z,x0:x,x1:foot,high:hall,low:ground,width,count,rise,run};
    for(let i=0;i<count;i++){
      const y=hall-rise*i,u=x-run*i;
      const block=box(id+'踏步',u-run,u,y-rise-.056,y,a,b,stone);
      block.userData.primaryTread={id,i,top:y};block.userData.stair={index:count-i,topY:y};
      box(id+'踏步防滑条',u-run+.031,u-run+.069,y-.01,y+.002,a+.08,b-.08,gray).userData.noSupport=true;
    }
    const pitch=Math.atan2(hall-ground,x-foot),length=Math.hypot(x-foot,hall-ground);
    function slope(label,v,w,y,d,m){
      const part=campusBox(group,label,(x+foot)/2,(ground+hall)*.5+y,v,length,d,w,m);
      part.rotation.z=pitch;return part;
    }
    slope(id+'下托板',z,width+.06,-.172,.265,concrete).userData.noSupport=true;
    for(const sign of [-1,1]){
      const side=z+sign*width*.5;
      slope(id+'瓷砖栏板',side,.151,.32,1.25,tile);
      slope(id+'扶手压顶',side,.178,1.008,.076,wall);
      slope(id+'金属斜扶手',side-.085*sign,.045,1.192,.052,steel);
      for(let i=0;i<=count;i+=2){
        const u=x-i*run,y=hall-rise*i;
        box(id+'金属短立柱',u-.021,u+.021,y+.969,y+1.18,side-.086*sign-.021,side-.086*sign+.021,steel);
      }
    }
    const h=3.34,blue=windPaint(0x94b7c7,'metal'),rod=windPaint(0x78858b,'metal');
    // 浅弧形板、窄边和洞口桁架。固定白墙上的小雨棚不能与梯口的长棚混用。
    const crown=offset=>h-.22*(offset/1.66)**2;
    // 用同一断面沿斜坡挤出完整弧板。横断面相邻条带共享顶点，入口平段接到临跑道门架。
    const contour=[];
    for(let i=0;i<=16;i++){
      const off=-1.66+i*3.32/16;
      contour.push(new THREE.Vector2(off,crown(off)));
    }
    const outline=contour.concat([...contour].reverse().map(p=>new THREE.Vector2(p.x,p.y-.063)));
    function awning(n,u,v,y1,y2){
      const geo=new THREE.ExtrudeGeometry(new THREE.Shape(outline),{depth:1,bevelEnabled:false});
      const attr=geo.attributes.position;
      for(let i=0;i<attr.count;i++){
        const t=attr.getZ(i);
        attr.setXYZ(i,u+(v-u)*t,y1+(y2-y1)*t+attr.getY(i),z+attr.getX(i));
      }
      geo.computeVertexNormals();
      const plate=new THREE.Mesh(geo,blue);
      plate.name=n;group.add(plate);
    }
    awning('小学部北梯外侧薄雨棚',x,foot,hall,ground);
    awning('北梯洞口雨棚平段',-95.80,x,hall,hall);
    for(const v of [z-1.54,z+1.54]){
      for(const y of [.077,.341])slope('北梯棚纵向边杆',v,.065,crown(1.54)-y,.061,rod);
      for(let j=0;j<14;j++){
        const start=x-2*run*j,level=hall-2*rise*j+crown(1.54);
        campusBeam(group,'北梯雨棚斜腹杆',[start,level-(j%2?.341:.077),v],
          [start-2*run,level-2*rise-(j%2?.077:.341),v],.042,rod);
      }
      for(const i of [0,14,28]){
        const u=x-i*run,y=hall-i*rise;
        box('小学部北梯檐下短柱',u-.053,u+.053,ground,y+crown(1.54)-.046,v-.054,v+.054,rod);
      }
    }
    for(const i of [-1,0,14,28]){
      const u=i<0?-95.86:x-i*run,y=i<0?hall:hall-i*rise;
      box('北梯棚口横弦',u-.038,u+.038,y+2.81,y+2.88,z-1.54,z+1.54,rod);
      for(let j=0;j<8;j++){
        const from=-1.54+j*.385,to=from+.385;
        campusBeam(group,'北梯棚口弧架',[u,y+crown(from)-.063,z+from],[u,y+crown(to)-.063,z+to],.046,rod);
        campusBeam(group,'北梯棚口斜杆',[u,y+(j%2?2.85:crown(from)-.083),z+from],
          [u,y+(j%2?crown(to)-.083:2.85),z+to],.032,rod);
      }
    }
    return [corner,toe,[foot-.65,ground,z+4.96]];
  }
  // 两张地形均有真洞，场地以实体铺面接住；不在原地坪上叠一张下沉贴图。
  const {west:W,east:E,north:N,south:S}=P;
  box('小学部场下基层',W,E,ground-.29,ground,N,S,concrete);
  // 校舍后方与北梯只在落地端扩出小块平台，避免削去北侧原建筑地基。
  const J=P.pocketSide,K=P.northPocket;
  box('北梯落脚平台',J,E,ground-.29,ground,K,N);
  box('小学部北梯平台外墙',J,E,ground-.08,.08,K,K+.16);
  box('小学部南侧挡土墙',W,E,ground-.08,.08,S-.17,S);
  // 下场两条宽阶接入侧路的区间不能留原来的五米挡墙。
  const topGap=PRIMARY_COURT.frame[0],lowGap=PRIMARY_COURT.frame.at(-1);
  for(const [a,b]of [[PRIMARY_APPROACH.westStop,lowGap[1]],[topGap[1],S]]){
    box('小学部西侧挡土墙',W,W+.15,ground-.08,.08,a,b);
    rail('小学部西侧护栏',[W,a],[W,b],.08);
  }
  rail('小学部北侧护栏',[J,K],[E,K],.08);
  rail('小学部南侧护栏',[W,S],[E,S],.08);
  // 通往体育馆的短坡在侧巷中。北面是球场边的平铺通道，不沿整条弧线架长坡。
  routes.ramp=primaryApproach.routes.ramp.map(p=>p.toArray());
  // 西沿在球场轮廓内：顶板开口与上跑使用同一组数值。两梯各自向外端下行。
  // 31 和 34 号中的北梯再向西下灰棚。南梯只接 21、24 号的双桶直道。
  const {west:edge,lip,flights}=WIND_EDGE;
  const ledge=edge+.37,inner=lip-.23,x=(inner+ledge)/2,width=inner-ledge;
  // 9 号 56.83 和 10 号 6.83，同一立面以墙脚和屋沿作高差参照。
  // 字带底、顶估值各约有 0.35 m 不确定度。上沿的单管绕到南端斜边。
  const bandBottom=1.63,bandTop=4.10;
  for(const stair of flights){
    const {id,label,c,dir,lo,hi,bays,start,turn,split,half,nUp,east}=stair;
    const name='小学部'+label+'梯',deck=c-dir*1.31,north=id==='north',cross=c+dir*1.31;
    const west=ledge,center=(west+east)/2,span=east-west;
    const lane=north?-96.64:center,entry=north?-45.13:c;
    const startZ=start-dir*(north?.66:.84),end=north?stair.cut[0]:stair.cut[1];
    const railSide=(u,v,y,side)=>box(name+'平台矮栏',side-.072,side+.072,y,y+1.05,u,v,tile);
    // 场地一侧平进；顶棚压在女儿墙上。井口留在边线与球场外线之间。
    const far=north?hi:lo;
    box(name+'屋面接入板',edge+.15,edge+1,roof-.02,roof,far,start,stone);
    box(name+'梯井内护栏板',lip,lip+.128,roof-.10,roof+.99,start,end);
    box(name+'梯井内压顶',lip-.01,lip+.138,roof+.99,roof+1.07,start,end,top);
    box(name+'梯井端栏板',edge+.15,lip+.123,roof-.13,roof+.99,end,end+dir*.151);
    box(name+'梯井端压顶',edge+.14,lip+.138,roof+.99,roof+1.07,end,end+dir*.161,top);
    descent(name+'上段',x,start,roof,turn,half,width,nUp);
    box(name+'横接半层平台',west-.08,east+.08,half-.24,half,turn,split,stone);
    for(const side of [west,east]){
      railSide(turn,split,half,side);
      const u=side+(side===west?.105:-.105);
      campusBeam(group,name+'平台上扶管',[u,half+1.166,turn],[u,half+1.166,split],.05,steel);
    }
    // 上窄下宽，围护只封内侧台阶差。通往下跑的整块平台无横墙。
    box(name+'半平台内侧栏墙',inner-.06,east+.067,half-.18,half+1.04,turn-.078,turn+.078);
    campusBeam(group,name+'平台扶管转角',[inner-.105,half+1.166,turn],[east-.105,half+1.166,turn],.05,steel);
    descent(name+'下段',center,split,half,deck,hall,span,52-nUp);
    box(name+'场内侧端墙',west,east,-.10,half-.23,turn-.079,turn+.079,wall);
    box(name+'承台底部白边',west-.07,east+.07,half-.37,half-.24,turn,split,tile);
    // 31 号 3.8 秒可见斜底，墙头收在坡底以内。
    box(name+'梯下铺装',edge+.29,-95.86,hall-.146,hall-.003,turn,deck,windPaint(0x92b1ad,'concrete'));
    const pitch=(half-hall)/(deck-split),height=1.79;
    const cut=split+(half-height-.34)/pitch,tip=deck-.34/pitch;
    const skirt=new THREE.ExtrudeGeometry(new THREE.Shape([[split,hall],[tip,hall],[cut,height],[split,height]]
      .map(([z,h])=>new THREE.Vector2(-z,h))),{depth:.12,steps:1,bevelEnabled:false});
    skirt.rotateY(Math.PI/2);
    const panel=new THREE.Mesh(skirt,tile);panel.name=name+'梯下封边';panel.position.x=west+.01;
    panel.userData.noSupport=true;group.add(panel);
    box(name+'梯底踢脚',east-.055,east+.066,hall,hall+.19,split,deck,tile).userData.noSupport=true;
    box(name+'梯底端柱',east-.17,east+.08,hall,half,split-.124,split+.124,tile);
    runMember(name+'深色斜底',center,split,deck,half-.341,hall-.341,span-.09,.11,concrete);
    if(north)for(const offset of [-1,1]){
      const uz=entry+offset*1.125;
      box(name+'敞开门端',-95.81,-95.69,hall,hall+2.18,uz-.022,uz+.022,steel);
      for(const y of [.19,.71,1.82,2.15])
        box(name+'敞开门横档',-95.78,-94.59,y,y+.029,uz-.021,uz+.021,steel);
      for(let j=0;j<=10;j++){
        const ux=-95.78+j*.118;
        box(name+'敞开门竖管',ux,ux+.018,hall+.126,2.19,uz-.013,uz+.013,steel);
      }
    }
    box(name+'穿墙平台',edge+.29,-95.87,hall-.242,hall-.001,c-1.37,c+1.37,stone);
    railSide(deck,cross,hall,ledge);
    let tail;
    if(north)tail=northTurn(name,lane,c);
    else{
      // 在双桶一侧的直道结束。远处的彩色直梯属于小学部连廊。
      box(name+'场内端栏板',ledge,-95.58,hall-.09,hall+1.03,cross-.09,cross+.084,tile);
      box(name+'场内端压顶',ledge,-95.58,hall+1.03,hall+1.106,cross-.115,cross+.117,top);
      tail=[[-93.18,hall,entry]];
    }
    for(const side of [-1,1]){
      const z=entry+side*1.307;
      // 入口侧门垛跟随下跑内侧，不能把门边留在最后一级的走线上。
      const postX=north||side>0?-95.705:east;
      box(name+'门洞白边',postX-.126,postX+.126,hall,2.8,z-.06,z+.06);
    }
    // 8 号 15.40、52.64 的两座顶棚。棚柱落在屋面或井边实栏上，场外没有一列支脚。
    // 正反斜拍及运动会由西向东推进的 189–190 秒。北侧两格、南侧四格。
    // 只有屋板挖空处补至板底。原来整条侧墙与厚屋板共面，远看闪成一条灰边。
    const [openA,openB]=stair.cut;
    const head=roof+2.719,ledgeY=roof+1.142;
    box(name+'薄顶',edge,lip+.21,roof+3.051,roof+3.19,lo-.16,hi+.16,campusRoofFinish('dark'));
    box(name+'棚侧实栏板',edge,edge+.219,roof-.02,ledgeY-.113,lo,hi);
    box(name+'梯井侧面补边',edge,edge+.219,8.5,roof-.02,openA,openB);
    box(name+'梯亭窗底压边',edge,edge+.291,ledgeY-.113,ledgeY,lo,hi,top);
    box(name+'梯亭白色额枋',edge,edge+.062,head,roof+3.051,lo-.067,hi+.067);
    box(name+'薄顶滴水线',edge,edge+.198,roof+3.19,roof+3.254,lo-.19,hi+.19,wall);
    for(const side of [edge+.135,lip+.109]){
      const outer=side<ledge;
      box(name+'顶棚白檐',side-.122,side+.122,head,roof+3.051,lo,hi);
      // 前柱增厚，后柱停在原轴线上，靠球场的平进通道净宽不变。
      for(let i=0;i<=bays;i++){
        const z=lo+(hi-lo)*i/bays,w=outer?(i===0||i===bays ? .438 : .262):.121;
        const z0=outer?Math.max(lo,z-w):z-w,z1=outer?Math.min(hi,z+w):z+w;
        if(outer){
          box(name+'棚柱',edge,edge+.25,ledgeY,head,z0,z1);
          if(i){
            const prev=lo+(hi-lo)*(i-1)/bays+(i===1?.438:.262);
            const sillEdge=box(name+'梯亭横窗内口',edge+.246,edge+.34,ledgeY-.067,ledgeY-.014,prev,z0,wall);
            sillEdge.userData.noSupport=true;
          }
        }else box(name+'棚柱',side-.103,side+.103,roof-.02,roof+3.051,z0,z1);
      }
    }
    for(const z of [lo-.085,hi+.085])
      box(name+'梯亭端檐',edge+.018,lip+.213,head+.022,roof+3.051,z-.083,z+.083);
    // 弧道上方两道斜栏按各自真实踏步的起止点对齐。侧墙在屋面外缘之内。
    for(const [a,b,y0,y1] of [[start,turn,roof,half],[split,deck,half,hall]]){
      runMember(name+'白砖斜帮',ledge-.118,a,b,y0+.343,y1+.343,.092,1.315,top).userData.noSupport=true;
      runMember(name+'梯帮上缘',ledge-.121,a,b,y0+1.017,y1+1.017,.115,.073,wall).userData.noSupport=true;
    }
    box(name+'转向平台外沿',ledge-.162,ledge-.03,half-.225,half+1.035,turn,split,top).userData.noSupport=true;
    const sill=north?7.85:7.16;
    box(name+'梯亭下挂白梁',edge+.008,edge+.172,sill,8.5,lo,hi,tile);
    for(let i=0;i<=bays*2;i++){
      const z=lo+(hi-lo)*i/(2*bays);
      box(name+'外侧梯窗立梃',edge+.014,edge+.195,bandTop+.07,sill,z-.145,z+.145,tile);
    }
    const a1=[-93.18,hall,entry],low=[lane,hall,c],m=(turn+split)/2;
    routes[id]=[[-94.20,roof,startZ],[x,roof,startZ],[x,half,m],[lane,half,m],low,...tail];
    routes[id+'Door']=north?[a1,...tail]:[a1,low];
    starts['primary-'+id]=[V(...routes[id][0]),V(...routes[id][1])];
  }
  // 字带与井口都以西沿实面定位。与球场之间保留内凹的高窗。
  const guardY=bandTop+1.03;
  box('字带上沿横扶管',edge+.092,edge+.146,guardY,guardY+.054,-36.1,31.70,steel);
  for(let i=0;i<=21;i++){
    const z=-36.1+i*67.8/21;
    box('字带扶管支杆',edge+.095,edge+.144,bandTop+.04,guardY,z-.024,z+.024,steel);
  }
  const fasciaX=edge+.028;
  box('两梯间通长栏板',fasciaX,fasciaX+.164,bandBottom,bandTop,-36.1,31.70);
  box('两梯间白色栏板压顶',edge,edge+.209,bandTop,bandTop+.07,-36.1,31.70,top);
  const frontA=WIND_EDGE.north.hi,frontB=WIND_EDGE.south.lo;
  for(let i=0;i<=9;i++){
    const z=frontA+(frontB-frontA)*i/9;
    if(i&&i<9)box('两梯间上层窗梃',edge+.038,edge+.207,bandTop+.07,8.51,z-.15,z+.15);
  }
  // 10.mp4 06.84 近景：下段是白色实墙，窗洞在墙头与字带之间。
  // 9.mp4 56.83 反看也有整排展板。按 10 号片浅蓝版取色，不抄无法辨认的小字。
  // 装饰层位于球场内，后方下穿公路仍沿用原来的灰色挡墙和路侧净空。
  const enamel=windPaint(0xfdfcf9,'tile',0x75777b),trim=windPaint(0xe7e8e5,'tile',0x565a5e);
  const recessShade=windPaint(0x474449,'paint',0x1d1b1f),frame=windPaint(0xb4bfc1,'metal');
  const bottom=ground-.035,sill=ground+3.70,lintelY=bandBottom-.21;
  const front0=-42.85,front1=39.12,back=E-.006;
  // 9 号 56.37–57.25 秒的左半面和 10 号 6.87–7.09 秒的右半面
  // 以“关爱学生”、三块篮板和横字相互对位。窗距按透视估算，不改上方两梯的定位。
  box('小场临场白瓷砖墙',edge+.083,back,bottom,sill,front0,front1,enamel);
  box('小场白墙北端收口',edge+.083,back,bottom,hall,-43.70,front0,enamel);
  box('小场南端转角内梁',edge+.225,back,sill,hall,34.93,front1,enamel);
  box('小场白墙南端转角',edge+.083,back,bottom,hall,front1,CAMPUS_PLAN.schoolPath.north-.02,enamel);
  box('小场白墙窗台挑边',edge+.025,back,sill,sill+.102,front0,front1,trim);
  // 窗台往里是一段暗色凹口。下穿挡墙与室内铺面在此换层，内衬避免亮楼板切过窗洞。
  // 梯脚附近缩短凹口，不伸进现有梯帮。可见灯点仅用发光面，不加全场灯光。
  const lamp=windPaint(0xeee6cd,'paint',0xc2b58a);
  box('小场下层窗顶白梁',edge+.036,edge+.222,lintelY,bandBottom,front0,front1,trim);
  // 两侧靠近梯段的凹窗缩浅，避免窗背、平台边和栏板互相穿出。
  // 地面至展板的净高、墙厚、窗台和分格为照片比例推估。窗间墙从砖墙起，不向跑道另立小柱。
  const spans=[[front0,-32.24,2],[-32.24,1.04,6],[1.04,front1,8]];
  const art=[0,1,2,3].map(k=>{
    const paper=makeRecipe(512,208,(c,w,h)=>{
      c.fillStyle=['#ebf5f7','#f1f6ef','#eaf2f6','#eef6f4'][k];c.fillRect(0,0,w,h);
      c.fillStyle='#94c4ce';c.fillRect(0,0,w,8);c.fillRect(0,h-10,w,10);
      const palette=['#849da9','#afc9c0','#aac4cf','#d9b997','#89998d','#e1cd9f'];
      for(let i=0;i<4;i++){
        const u=14+i*124,dy=(i+k)%2?0:59;
        c.fillStyle=i%2?'#aa5653':'#466f80';c.fillRect(u,19,54+6*((k+i)%6),7);
        c.fillStyle=palette[(k+i)%6];c.fillRect(u,38+dy,105,71);
        c.fillStyle=palette[(k+i+2)%6];c.fillRect(u+9,75+dy,64,30);
        c.fillStyle='rgba(64,91,94,.44)';
        for(let j=0;j<5;j++)c.fillRect(u,54+11*j+(dy===0?75:-13),100-(i+j+k)%4*6,3);
      }
    });
    return new THREE.MeshLambertMaterial({map:paper,emissive:0x575a58});
  });
  // 暗处及被球架遮挡的三个字组按相邻帧补读，最北端没有可读字的地方留白。
  const headings=['举止文明','严于律己','知荣明耻','终身学习','为人师表','教书育人',
    '关爱学生','爱岗敬业','爱国守法','富强民主','文明和谐','自由平等','公正法治','爱国敬业','诚信友善'];
  const ink=makeRecipe(1920,512,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.font='bold 107px "Microsoft YaHei",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#a62631';
    headings.forEach((str,i)=>Array.from(str).forEach((ch,j)=>c.fillText(ch,(i+.5)*128,(j+.53)*128)));
  });
  const glyphs=new THREE.MeshLambertMaterial({map:ink,alphaTest:.39,emissive:0x421821});
  function caption(id,z){
    const geometry=new THREE.PlaneGeometry(.435,1.881),uv=geometry.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setX(k,(id+uv.getX(k))/headings.length);
    const label=new THREE.Mesh(geometry,glyphs);
    label.position.set(edge+.027,ground+2.459,z);
    label.rotation.y=-Math.PI/2;label.name='小场竖字 · '+headings[id];label.userData.noCollision=true;group.add(label);
  }
  // 彩面在末块公告板之后，斜梯的内侧。不加横跨跑道的撞墙。
  const arc=makeRecipe(672,576,(c,w,h)=>{
    c.fillStyle='#7d2d31';c.fillRect(0,0,w,h);
    for(const [r,col]of [[1.03,'#da4c53'],[.84,'#72ce79'],[.592,'#44c1cb'],[.377,'#319bd4']]){
      c.fillStyle=col;c.beginPath();c.ellipse(-w*.37,h*1.13,w*.994*r,h*1.41*r,-.29,0,Math.PI*2);c.fill();
    }
  });
  const wrap=new THREE.Mesh(new THREE.PlaneGeometry(4.774,3.588),
    new THREE.MeshLambertMaterial({map:arc,emissive:0x25201d}));
  wrap.name='小场梯下彩色弧墙';wrap.rotation.y=-Math.PI/2;
  wrap.position.set(edge+.051,ground+1.813,front1+2.677);wrap.userData.noCollision=true;group.add(wrap);
  box('彩墙末端贴墙方垛',edge-.048,edge+.206,ground,hall,front1+5.074,front1+5.547,enamel);
  const lastPage=makeRecipe(768,288,(c,w,h)=>{
    c.fillStyle='#ffefcd';c.fillRect(0,0,w,h);
    c.fillStyle='#a24931';c.font='bold 29px "Microsoft YaHei",sans-serif';
    c.fillRect(0,0,w,6);c.fillRect(0,h-8,w,8);
    // 末栏三行，仅排能从相邻柱面相互核对的字组。
    for(let i=0;i<3;i++){
      c.fillStyle='#ac442d';c.fillRect(28,37+i*77,142,41);
      c.fillStyle='#fff6dd';c.fillText(['国家层面','社会层面','个人层面'][i],40,68+i*77);
      c.fillStyle='#934231';const text=headings.slice(9+2*i,11+2*i).join('');
      c.fillText(text.match(/../g).join('    '),196,68+i*77);
    }
    for(let i=0;i<4;i++){
      c.fillStyle=['#dd9c43','#c6352b'][i%2];c.beginPath();
      c.moveTo(619+i*23,255);c.bezierCurveTo(536+i*33,184,672+i*14,181,637+i*22,102-7*i);
      c.bezierCurveTo(717+i*7,190,566+i*40,203,646+i*21,255);c.fill();
    }
    c.fillStyle='#8e3631';c.fillRect(597,254,130,10);
  });
  const bulletin=new THREE.MeshLambertMaterial({map:lastPage,emissive:0x634e39});
  let number=0;
  for(const [a,b,n] of spans){
    const bay=(b-a)/n;
    for(let j=0;j<n;j++){
      const z=a+bay*j,mid=z+bay/2,panelWidth=bay-.76;
      const returnX=(z<WIND_EDGE.north.turn||z+bay>WIND_EDGE.south.turn)?edge+.224:back-.037;
      box('小场嵌墙窗垛',edge+.041,edge+.202,sill+.095,lintelY,z-.222,z+.222,enamel);
      box('小场凹窗侧壁',edge+.202,Math.min(back,returnX+.026),sill+.102,lintelY,z-.222,z+.222,trim);
      box('小场下层凹窗后衬',returnX,returnX+.026,sill+.102,lintelY,z,z+bay,recessShade);
      if(returnX>edge+.6){
        box('小场下层窗上口',edge+.212,back,lintelY-.07,lintelY+.04,z,z+bay,recessShade);
        box('小场凹窗内梁',returnX-.18,returnX,lintelY-.40,lintelY-.068,z,z+bay,recessShade);
        box('小场凹窗内灯',returnX-.144,returnX-.044,lintelY-.445,lintelY-.399,mid-.088,mid+.088,lamp);
      }
      if(number>=2)caption(number-2,z);
      const y=ground+2.45;
      box('小学部临场展板边框',edge+.040,edge+.094,y-.932,y+.932,mid-panelWidth/2,mid+panelWidth/2,frame);
      const ad=new THREE.Mesh(new THREE.PlaneGeometry(panelWidth-.078,1.778),number===15?bulletin:art[number%art.length]);
      number++;ad.userData.noCollision=true;
      ad.name='小学部临场浅色展板';ad.rotation.y=-Math.PI/2;
      ad.position.set(edge+.033,y,mid);group.add(ad);
    }
  }
  caption(headings.length-1,front1);
  box('小场嵌墙窗垛',edge+.041,edge+.202,sill+.095,lintelY,front1-.222,front1+.222,enamel);
  // 9 号 56.83 的两亭外角作同面参照，左六字中心距约 5.2±0.3 m。
  // 10 号只有右半句，保留它原来的间距。外沿后退时不能把两行等比例缩放。
  for(const [str,start,pitch]of [['发展体育运动',-33.24,5.18],['增强人民体质',2.16,4.67]]){
    const board=makeRecipe(3072,256,(g,w,h)=>{
      g.fillStyle='#eee9dc';g.fillRect(0,0,w,h);
      g.fillStyle='#9f2b39';g.font='bold 209px "Microsoft YaHei",sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      Array.from(str).forEach((letter,i)=>g.fillText(letter,w*(i+.5)/6,h*.52));
    });
    const line=new THREE.Mesh(new THREE.PlaneGeometry(6*pitch,bandTop-bandBottom-.11),new THREE.MeshLambertMaterial({map:board}));
    line.rotation.y=-Math.PI/2;line.position.set(fasciaX-.009,(bandTop+bandBottom)/2,start+pitch*2.5);
    line.name='小场两梯间红字 · '+str;line.userData.noCollision=true;group.add(line);
  }
  // 只保留跑道侧这一座连续梯；树侧接前庭的路径在地面平廊内。
  const gate=WF.roofStairX,mid=WF.mezzanineY,{head,join,leave,foot,upper,lower,base}=gateRun;
  descent('校门侧外梯上段',gate,head,roof,join,mid,WF.stairWidth,upper);
  box('校门侧外梯转入平台',-49.24,gate+1.47,mid-.23,mid,join,leave,stone);
  box('校门侧平台侧栏板',gate+1.39,gate+1.55,mid-.22,mid+1.04,join,leave);
  for(const z of [join+.19,leave-.19])for(const dx of [-1.33,1.33])
    box('校门侧梯台柱',gate+dx-.13,gate+dx+.13,-.02,mid-.20,z-.13,z+.13);
  descent('校门侧外梯下段',gate,leave,mid,foot,base,WF.stairWidth,lower);
  // 2.mp4 23.77 秒、8.mp4 15.40 秒，深色折坡顶横跨内廊及外段，在脚部接续平檐。
  // 1 号片临街一面，斜屋面深于平廊，转折处白色压边连续。
  const shade=mat(0x494244,'weatheredRoof'),rim=mat(0xe6e4db),gateTop=[
    [head-.48,12.30],[head+1.12,12.30],[join,8.31],[leave,8.31],[foot,CAMPUS_PLAN.gate.roof-.1085]
  ];
  const xLeft=-54.98,xRight=-46.02;
  for(let i=1;i<gateTop.length;i++){
    const [a,u]=gateTop[i-1],[b,v]=gateTop[i];
    runMember('校门连廊分坡深色屋面',(xLeft+xRight)*.5,a,b,u,v,xRight-xLeft,.217,shade);
    for(const x of [xLeft,xRight]){
      runMember('校门梯折线白色封檐',x,a,b,u-.105,v-.105,.19,.409,rim);
      runMember('校门梯屋面边条',x,a,b,u+.139,v+.139,.109,.094,concrete);
      box('校门梯口白框',x-.101,x+.101,-.02,v-.124,b-.124,b+.124);
    }
  }
  const midZ=(join+leave)/2,groundY=z=>base+(.078-base)*(z-foot)/(gateRun.apron-foot);
  routes.gate=[[gate,roof,head-1],[gate,mid,midZ],[gate,groundY(foot+1),foot+1]];
  // 坡脚对齐高度为 -0.02 的实体校园地面。树下投影不计入落脚高度。
  const footY=-.02,topY=.078,drop=topY-footY;
  const footSlope=Math.atan2(drop,1.45);
  const landingApron=campusBox(group,'校门侧平廊与门前铺地短斜接',-32.275-.052*Math.sin(footSlope),
    (footY+topY)/2-.052*Math.cos(footSlope),91.58,Math.hypot(1.45,drop),.104,2.76,stone);
  landingApron.rotation.z=-footSlope;
  routes.lobby=[...routes.gate,[-51,groundY(foot+2.8),foot+2.8],[-51,groundY(79),79],
    [-51,.078,91.3],[-31.12,footY,91.3]];
  // 校门上层通廊在横栏前结束。场内绿带与之分层，分别可步行。
  routes.hall=[routes.gate[1],[-51,mid,midZ],[-51,mid,45.5],[-51,mid,43.75]];
  routes.apron=[[-51,.092,33.60],[-51,.092,39.81],[-51,.092,42.52],[-49.73,.092,42.52]];
  starts['primary-gate']=[V(...routes.gate[0]),V(...routes.gate[2])];
  for(const [id,r]of Object.entries(routes))routes[id]=r.map(p=>V(...p));
  starts['primary-ramp']=[routes.ramp[0],routes.ramp[2]];
  group.userData.layout={estimated:true,primary:P,stairs,gateTop,
    westFace:{edge,lip,bandBottom,bandTop,sill,front0,front1,bays:spans,panels:number}};
  batchStaticBoxes(group);
  return {routes,starts,stairs,group,gateTop};
})();

// ---------- src/scene/wind-school-path.js ----------
/* 微信图片_20261222161459：视线从大操场往西，右手为风雨操场。
 * 入口两级、无双侧护栏，转角只留左右栏。纵断面按已知两端和入口约 10° 分段推估。
 * 9.mp4 57.53 的小学部外景可分辨斜梯和上面直通二楼的栏板。两者不共用地面。 */
// 阴影平面沿校园原地坪铺设。低廊下沉后，旧平面可能切过外廊的眼高。
// 逐边裁掉与走廊和折桥重叠的部分。裁完沿用原世界坐标到 UV 的映射，不移动场外阴影。
function clipSchoolPathShadow(mesh,footprints,walkingY){
  const {width:w,height:h}=mesh.geometry.parameters;
  const {x,y,z}=mesh.position;
  if(y<=walkingY||y>=walkingY+1.74)return false;
  const rect=[[x-w/2,z-h/2],[x+w/2,z-h/2],[x+w/2,z+h/2],[x-w/2,z+h/2]];
  let pieces=[rect],changed=false;
  const signed=(p,q,a)=>(q[0]-p[0])*(a[1]-p[1])-(q[1]-p[1])*(a[0]-p[0]);
  for(const mask of footprints){
    if(mask.every(a=>a[0]<=x-w/2)||mask.every(a=>a[0]>=x+w/2)||
       mask.every(a=>a[1]<=z-h/2)||mask.every(a=>a[1]>=z+h/2))continue;
    const next=[];
    // 每个遮罩都是按校园 X、Z 正向绕行的凸四边形。每次保留边线外部，内部交给下一边。
    for(const poly of pieces){
      let inside=poly;
      const fragments=[];
      for(let i=0;i<mask.length&&inside.length>=3;i++){
        const a=mask[i],b=mask[(i+1)%mask.length],keep=[],rest=[];
        for(let j=0;j<inside.length;j++){
          const p=inside[j],q=inside[(j+1)%inside.length],dp=signed(a,b,p),dq=signed(a,b,q);
          if(dp>=0)rest.push(p);
          if(dp<=0)keep.push(p);
          if(dp*dq<0){
            const t=dp/(dp-dq),cut=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
            rest.push(cut);keep.push(cut);
          }
        }
        if(keep.length>=3)fragments.push(keep);
        inside=rest;
      }
      if(inside.length>=3){changed=true;next.push(...fragments);}
      else next.push(poly);
    }
    pieces=next;
  }
  if(!changed)return false;
  const uv=[],pos=[];
  for(const poly of pieces){
    for(let j=1;j<poly.length-1;j++){
      const a=poly[0],b=poly[j],c=poly[j+1];
      if(signed(a,b,c)<1e-8)continue;
      for(const [u,v]of [a,c,b]){
        pos.push(u-x,z-v,0);
        uv.push(.5+(u-x)/w,.5+(z-v)/h);
      }
    }
  }
  if(!pos.length){mesh.removeFromParent();return true;}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  mesh.geometry=geo;
  return true;
}

const windSchoolWalk=(()=>{
  const p=CAMPUS_PLAN.schoolPath,P=CAMPUS_PLAN.primary,Y=p.end;
  const g=new THREE.Group();g.name='高中部大场至小学部二楼通道';scene.add(g);
  const wall=windPaint(0xe7d5b9,'paint',0x443422),post=windPaint(0xefeadc,'tile',0x383125);
  const cold=windPaint(0xd8d7cc,'tile',0x302d26),plaster=windPaint(0xe1ddd5,'paint',0x392f24);
  const cover=windPaint(0xb7a99a,'concrete',0x2c2720),stair=windPaint(0xc8c2b6,'concrete',0x31302c);
  const rail=windPaint(0x797770,'metal'),iron=windPaint(0x4a4c4b,'metal');
  const edge=windPaint(0xc9b897,'polishedStone',0x463327),tread=windPaint(0x8d8675,'paint');
  const warm=windPaint(0xf7f1eb,'paint',0x8b837a),red=windPaint(0x8d4341,'paint');
  const box=(name,...a)=>campusBox(g,name,...a);
  const {north:n,south:s,z,door,exit,trackY,rise:drop,breakX}=p,W=s-n;
  const {landing,ramp,low,first,knee,pitchIn,slope,level}=schoolWalkProfile(p);
  function pitchBox(name,x1,x2,y1,y2,depth,center,height,m){
    const a=Math.atan((y2-y1)/(x2-x1));
    const f=box(name,(x1+x2)/2+Math.sin(a)*height/2,(y1+y2)/2-Math.cos(a)*height/2,
      center,Math.hypot(x1-x2,y1-y2),height,depth,m);
    f.rotation.z=a;return f;
  }
  function deck(name,x1,x2,width,center,mat){
    return pitchBox(name,x1,x2,level(x1),level(x2),width,center,.26,mat);
  }
  // 半墙与入口两侧的挡墙直接夹住结构板，前坪和原地形在这里都已开洞。
  // 交接石沿跑道实际折线裁切。局部地坪若低于外沿，不能用固定宽度代替弧形接缝。
  const line=stadiumPts(TRACK.L,TRACK.RO+.12,128)
    .map(pt=>new THREE.Vector2(-pt.y,-pt.x))
    .filter(a=>a.x<0&&a.y>0).sort((a,b)=>a.y-b.y);
  function edgeAt(v){
    const j=line.findIndex(pt=>pt.y>=v),a=line[j-1],b=line[j];
    if(!a||!b)throw Error('小路接缝超出跑道弧段');
    return a.x+(b.x-a.x)*(v-a.y)/(b.y-a.y);
  }
  const section=[n,...line.filter(pt=>pt.y>n&&pt.y<s).map(pt=>pt.y),s];
  const fan=[new THREE.Vector2(p.start,-n),
    ...section.map(v=>new THREE.Vector2(edgeAt(v)+.003,-v)),
    new THREE.Vector2(p.start,-s)];
  const apronGeo=new THREE.ExtrudeGeometry(new THREE.Shape(fan),{depth:.171,bevelEnabled:false});
  apronGeo.rotateX(-Math.PI*.5);
  const apron=new THREE.Mesh(apronGeo,stair);apron.name='跑道与小路踏步交接石';
  apron.position.y=trackY-.172;g.add(apron);
  for(let i=0;i<p.steps;i++){
    const x=p.start-(i+.5)*p.run,y=trackY-drop*i;
    const st=box('小学部小路入口踏步',x,y-.126,z,p.run+.001,.252,W,stair);
    st.userData.stair={index:p.steps-i,topY:y};
    for(const k of [0,1,2])box('小路踏步防滑刻槽',x-.111+k*.024,y-.002,z,.009,.006,W-.06,tread).userData.noSupport=true;
  }
  deck('低廊门前缓步台',landing,ramp,W,z,stair);
  deck('两级下方入口坡面',ramp,door,W,z,stair).userData.grade=pitchIn;
  deck('低廊门内接坡',door,breakX,W,z,cover).userData.grade=pitchIn;
  deck('低廊连续缓坡',breakX,exit,W,z,cover).userData.grade=slope;
  const length=door-exit;
  // 视轴内看得见浅灰方砖和两条收边，按净宽估计横向分格。坡面只有一个碰撞层。
  const fleck=makeRecipe(448,4096,(c,w,h)=>{
    c.fillStyle='#c8bfb2';c.fillRect(0,0,w,h);
    const inset=w*.047;
    for(const u of [0,w-inset]){c.fillStyle='#ae9077';c.fillRect(u,0,inset,h);}
    const step=h/79;
    for(let j=0;j<79;j++)for(let k=0;k<6;k++){
      const x=inset+k*(w-2*inset)/6,sw=(w-inset*2)/6;
      const fade=((j*7+k*11)%17)*.003;
      c.fillStyle='rgba(77,58,51,'+fade+')';c.fillRect(x,j*step,sw,step);
      c.strokeStyle='rgba(78,65,61,.39)';c.lineWidth=.75;c.strokeRect(x,j*step,sw,step);
    }
    const b=c.getImageData(0,0,w,h);
    let key=5744;
    for(let i=0;i<b.data.length;i+=4){
      key=(Math.imul(key,1664525)+1013904223)>>>0;
      const sand=((key>>>24)-128)*.22;
      for(let d=0;d<3;d++)b.data[i+d]+=sand;
    }
    c.putImageData(b,0,0);
    // 北面开口低，直段只有两端正面采光，中心按遮蔽渐暗。
    const dim=c.createLinearGradient(0,0,0,h);
    for(const [a,v]of [[0,.01],[.085,.103],[.26,.195],[.76,.239],[.97,.15],[1,.104]])
      dim.addColorStop(a,'rgba(24,20,19,'+v+')');
    c.fillStyle=dim;c.fillRect(0,0,w,h);
  });
  const stone=new THREE.MeshLambertMaterial({map:fleck,emissive:0x372d26});
  // 单独标记本通道。入口、窗洞和踏板以外的楼体不使用这组遮蔽参数。
  const jamb=windPaint(0xece0c9,'paint',0x301e0d),beamFinish=windPaint(0xf6eddf,'paint',0x443730);
  for(const m of [wall,post,cold,plaster,jamb,beamFinish,edge,stone,cover])m.userData.windBounce='passage';
  // 面砖在纵坡转点处共边，纹理按同一里程展开。碰撞只用下方结构板。
  const strip=new THREE.BufferGeometry(),xyz=[],uv=[];
  for(const x of [door,breakX,exit]){
    for(const [side,u] of [[n,1],[s,0]]){
      xyz.push(x,level(x)+.003,side);uv.push(u,(door-x)/length);
    }
  }
  strip.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  strip.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  strip.setIndex([0,2,1,1,2,3,2,4,3,3,4,5]);strip.computeVertexNormals();
  const floorTex=new THREE.Mesh(strip,stone);floorTex.name='小路坡面石砖与两侧褐边';
  floorTex.userData.noCollision=true;g.add(floorTex);
  for(const side of [-1,1]){
    const sideZ=side<0?n-.10:s+.10;
    // 两级台阶和入口斜坡侧面只收住铺装与场坪的高差，侧沿齐地，没有扶手或立杆。
    const edgeY=side<0?.092:.014;
    const sideShape=new THREE.Shape([[p.start,edgeY],[door,edgeY],[door,first-.24],
      [ramp,low-.24],[p.start,low-.24]].map(([x,y])=>new THREE.Vector2(x,y)));
    const face=new THREE.Mesh(new THREE.ExtrudeGeometry(sideShape,{depth:.20,bevelEnabled:false}),post);
    face.name='入口两侧齐地收面';face.position.z=sideZ-.10;g.add(face);
    const topA=.352,topB=side<0?.268:Y+1.392;
    // 墙脚沿缓坡板底收齐，不让薄饰缝或墙体垂出下方车道。
    const profile=new THREE.Shape([new THREE.Vector2(door,first-.258),new THREE.Vector2(breakX,knee-.258),new THREE.Vector2(exit,Y-.258),
      new THREE.Vector2(exit,topB),new THREE.Vector2(door,topA)]);
    const geo=new THREE.ExtrudeGeometry(profile,{depth:.203,steps:1,bevelEnabled:false});
    const panel=new THREE.Mesh(geo,wall);panel.position.z=sideZ-.1015;
    panel.name='小路浅色半墙';panel.userData.noSupport=true;g.add(panel);
    pitchBox('小路石质窗台压顶',door,exit,topA+.036,topB+.036,.232,sideZ,.047,edge);
    for(let j=1;j<=6;j++){
      const ofs=j*.193;
      pitchBox('低廊横缝',door,exit,topA-ofs,topB-ofs,.204,sideZ,.0035,cover).userData.noCollision=true;
    }
  }
  // 左侧金属方格网，深处为贴砖墙。右侧留贯通长孔，可以从低廊向上看红跑道和西侧立柱。
  box('南端长孔外红胶收边',-51.38,.043,44.203,2.95,.095,1.21,windPaint(0x994939));
  box('南端长孔口上沿',-75.55,1.221,n-.246,41.3,.087,.112,cold);
  box('南端长孔口下沿',-75.55,.343,n-.188,41.3,.135,.241,cold);
  const wireTex=makeTex(48,48,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.fillStyle='#60584d';c.fillRect(0,0,2.24,h);c.fillRect(0,0,w,2.24);
  },[length/.067,1.03/.067]);
  const lattice=new THREE.Mesh(new THREE.PlaneGeometry(length,1.03),
    new THREE.MeshLambertMaterial({map:wireTex,side:THREE.DoubleSide,transparent:true,depthWrite:false}));
  lattice.position.set((door+exit)/2,.877,s+.062);lattice.name='小路南侧金属防护网';g.add(lattice);
  const netBacking=windPaint(0xdfd4bc,'paint',0x332f24);
  netBacking.userData.windBounce='passage';
  box('小路南侧网后贴砖墙',(door+exit)/2,1.03,s+.315,length,2.41,.14,netBacking);
  // 照片中网格位于浅色上楣和窗台之间，第一跨中段有一根深色竖框。
  for(const h of [.399,1.092])box('小路网片边框',(door+exit)/2,h,s+.05,length,.025,.024,iron);
  box('低通道白色天花',(door+exit)/2,1.61,z,length,.236,W+.49,plaster);
  // 上方与室内南端低长孔、护栏及路侧实墙是一组实体，留出光带。
  for(const sideZ of [n-.125,s+.125]){
    box('低廊窗上纵梁',(door+exit)/2,1.409,sideZ,length,.395,.525,plaster);
    box('南端带窗上方压梁',(door+exit)/2,1.813,sideZ,length,.248,.318,post);
  }
  box('南端蓝灰挑檐',(door+exit)/2,1.715,s+.97,length,.129,1.65,windPaint(0x939998,'concrete'));
  // 外立面在低通道后侧继续封到窗台，保持路上连续带窗。
  box('外路端部白色墙体',(-96.35-54.08)/2,2.02,49.12,42.27,4.38,.36,post);
  box('外路带窗顶梁',(-96.35-54.08)/2,7.74,49.12,42.27,1.52,.54,plaster);
  for(let k=0;k<=8;k++){
    const x=-54.08-k*42.27/8;
    box('南面顶梁下白窗间柱',x,5.585,49.12,.535,2.87,.539,post);
  }
  const pitch=length/11;
  for(let j=0;j<=11;j++){
    const x=door-j*pitch,y=level(x);
    for(const sideZ of [n-.11,s+.11]){
      box('低廊方柱',j===0?x-.132:x,(y+1.55)/2,sideZ,j===0?.33:.275,1.55-y,.221,post);
      if(sideZ<n&&j>0){
        box('小路上部托梁短柱',x,2.121,sideZ,.25,.742,.21,plaster);
        box('南端低带横栏',x+pitch/2,2.365,sideZ,pitch,.055,.075,rail);
      }
    }
    if(j<11)box('小路网片中竖框',x-pitch*.5,.741,s+.039,.029,.711,.03,iron);
    if(j>0&&j<11)for(const side of [-1,1]){
      const q=z+side*(W/2-.01);
      box('小路挂梁下柱肚',x,.775,q,.34,.85,.19,jamb);
      box('低廊横梁转角压条',x-.003,1.271,z+side*(W/2-.128),.343,.402,.064,jamb);
    }
    const bottom=j===0?first+p.clear:1.069;
    const top=j===0?first+p.clear+.53:1.662;
    box(j===0?'通道入口贴砖门楣':'小路横梁',j===0?x-.132:x,(top+bottom)/2,z,j===0?.334:.311,top-bottom,W+.93,j===0?post:beamFinish);
    if(j<11&&j%2===0){
      // 入口原图缩至 1008 像素，第一盏横条灯约在 x=455–586、y=97–105。
      const u=x-pitch*.50;
      box('通道细长灯具背板',u,1.447,z-.086,.139,.065,1.038,stair);
      box('通道条灯',u,1.404,z-.086,.082,.029,.995,warm);
    }
  }
  const cornice=first+p.clear+.53;
  for(const sign of [-1,1]){
    box('小路贴砖入口门框',door-.132,(first+cornice)/2,z+sign*(W/2+.207),.337,cornice-first,.414,post);
    box('小路门框内角瓷条',door-.119,first+p.clear/2,z+sign*(W/2+.018),.40,2.18,.043,cold);
    // 门边从腰墙压顶收到第一道纵梁下，内缘在浅色门套之后缩窄约 6 cm。
    box('低梁入口窗边竖框',door-.241,.775,z+sign*(W/2-.004),.279,.781,.121,jamb);
    box('门框入墙包角',door+.027,first+p.clear/2,z+sign*(W/2+.175),.063,2.18,.353,post);
  }
  box('入口侧小开关盒',door-.049,.361,s-.022,.088,.089,.138,edge);
  box('入口开关盒浅面板',door-.002,.362,s-.017,.014,.071,.104,jamb);
  // 文字逐字照录门楣，没有把照片本身做成门洞。
  const sign=makeTex(1024,128,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.fillStyle='#b71418';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 84px "Microsoft YaHei", sans-serif';
    for(const [i,ch] of [...'禁止跳跃小心碰头'].entries())c.fillText(ch,w*.09+i*112+(i>=4?64:0),h*.51);
  });
  const label=new THREE.Mesh(new THREE.PlaneGeometry(2.583,.288),new THREE.MeshLambertMaterial({map:sign,emissive:0x690000,alphaTest:.35,side:THREE.FrontSide}));
  label.name='禁止跳跃 小心碰头';label.position.set(door+.048,first+p.clear+.17,z-.037);label.rotation.y=Math.PI/2;
  label.userData.noCollision=true;g.add(label);

  // 西南转角。9 号 57.53 秒能区分架空连廊、栏板和从下面穿出的落地梯。
  // 进院的方向取 8 号 52.64 秒。端点由临小场长楼自身局部坐标变换而来。
  const school=scene.getObjectByName('西南临场长楼');
  school.updateWorldMatrix(true,false);
  const at=(u,v)=>{
    const q=school.localToWorld(new THREE.Vector3(u,3.4,v));
    return [q.x,q.z];
  };
  const A=[-101.90,s],B=[-98.41,s],C=at(62,-11.90),D=at(57.5,-11.90);
  const shadowMasks=[
    [[A[0],n],[exit,n],[exit,s],A],
    [A,B,C,D],
    [at(34,-11.90),C,at(62,-8.52),at(34,-8.52)]
  ];
  for(const layer of scene.children.slice()){
    if(layer.isMesh&&!layer.isInstancedMesh&&layer.geometry.type==='PlaneGeometry'&&
       layer.material.map===softShadowTex&&Math.abs(layer.rotation.x+Math.PI/2)<1e-6)
      clipSchoolPathShadow(layer,shadowMasks,Y);
  }
  const slab=(id,points,top,h,m)=>{
    const profile=new THREE.Shape(points.map(([x,v])=>new THREE.Vector2(x,-v)));
    const geom=new THREE.ExtrudeGeometry(profile,{depth:h,steps:1,bevelEnabled:false});
    geom.rotateX(-Math.PI/2);
    const f=new THREE.Mesh(geom,m);f.name=id;f.position.y=top-h;g.add(f);
  };
  const segment=(id,p,q,low,high,t,m)=>{
    const dx=q[0]-p[0],dz=q[1]-p[1];
    const f=box(id,(p[0]+q[0])/2,(low+high)/2,(p[1]+q[1])/2,Math.hypot(dx,dz)+.009,high-low,t,m);
    f.rotation.y=-Math.atan2(dz,dx);return f;
  };
  const parapet=(a,b)=>{
    segment('小学部二楼接桥实栏板',a,b,Y-.255,Y+1.03,.175,post);
    segment('白色栏板压顶',a,b,Y+1.03,Y+1.092,.215,cold);
    segment('桥上圆扶手',a,b,Y+1.53,Y+1.584,.05,rail);
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.57);
    for(let i=0;i<=count;i++){
      const t=i/count;
      box('短廊栏板支托',a[0]+(b[0]-a[0])*t,Y+1.28,a[1]+(b[1]-a[1])*t,.056,.55,.056,rail);
    }
  };
  deck('小路转角平台',exit,A[0],W,z,stair);
  slab('转向二楼斜接板',[A,B,C,D],Y,.26,stair);
  parapet(A,D);parapet(B,C);
  // 压顶外移半个厚度，直通一侧全程与两边栏板内沿齐平。
  parapet([exit,n-.1075],[A[0],n-.1075]);parapet([B[0],s+.1075],[exit,s+.1075]);
  const endX=A[0];
  // 9.mp4 57.53 秒的底部斜栏由小学部望向东。转弯进二楼，直行继续沿 −X 下场。
  // 10.mp4 f203–214 和 9.mp4 f1726。可辨末段色阶，部分踏沿之间有暗色短条。
  // 遮挡段按现有二楼接点和小场高差反推。用原 9、10 号片可见踏鼻复算，
  // 固定原上下口复算，贯通全廊宽后 26 级的踏缘均差最小，推估 ±3 级。
  // 只有两侧设栏，压顶内边与走廊对齐。宽度由门前廊宽约束，而非由栏杆端头反算。
  // 对照可见级距复核，保留场坪端，上口向二楼收 0.406 m，让脚掌在单级内有足够落点。
  const cap=.192,stepsDown=26,going=.296,fieldEdge=-112.014,lastRun=.46;
  const landingNose=fieldEdge+lastRun+(stepsDown-1)*going;
  const spur={z,width:W+cap,topX:landingNose,run:going,count:stepsDown,top:Y,bottom:P.paving,
    toeRun:.83,drop:.92,lastRun,railHeight:.97,capWidth:cap,wallWidth:.155};
  // 普通步距沿可见色阶取比。最下方与红道交界未露完整，按 0.46 m 收口，
  // 让侧向进入末级的人物脚下仍有单一承重面。该落脚段为通行推估。
  const {z:az,width:sw,topX,run,count}=spur;
  spur.clearWidth=sw-spur.capWidth;spur.totalWidth=sw+spur.capWidth;
  const rampEnd=topX-count*run,footX=rampEnd-(spur.lastRun-run),stepH=(Y-P.paving)/count;
  const painted=[0x95423a,0x438699,0xb84435,0xc54d37,0xe1a744,0xe2b449,0x8aad59,0x76ad69,0x7ca776]
    .map(c=>windPaint(c,'paint',0x261a15));
  const a=az-sw*.5,b=az+sw*.5;
  for(const side of [a,b])box('小路转角短墙垛',endX,Y+1.23,side,.20,2.79,cap,plaster);
  box('小路直梯口白色过梁',endX,Y+2.50,az,.26,.425,sw+cap,plaster);
  // 真实前沿和顶级同高，脚跟在起步处仍由这块板承托。
  deck('直梯第一步前沿',endX,topX,sw+.09,az,stair).userData.flightTread=true;
  for(let i=0;i<count;i++){
    const index=count-i,length=index===1?spur.lastRun:run;
    const x=topX-i*run-length*.5,y=Y-i*stepH;
    const part=box('小路转角直下操场踏步',x,y-stepH*.5-.043,az,length,stepH+.086,sw,painted[index-1]||stair);
    part.userData.stair={index,topY:y};
    box('转角下梯踏面止滑带',x-length*.5+.042,y-.003,az,.034,.009,sw-.18,tread).userData.noSupport=true;
  }
  const H=spur.railHeight;
  // 斜面侧边使用竖向端截面，首末端不伸入上层通道或场坪。
  function incline(id,z0,w,lo,hi,m,cut=0){
    const x1=rampEnd+cut,y1=P.paving+cut*stepH/run;
    const outline=[[topX,Y+lo]];
    // 以场坪截断低端，最后一段不让下挂梁穿到铺面以下。
    if(y1+lo<P.paving)outline.push([topX-(Y+lo-P.paving)*run/stepH,P.paving]);
    outline.push([x1,Math.max(y1+lo,P.paving)],[x1,y1+hi],[topX,Y+hi]);
    const shape=new THREE.Shape(outline.map(v=>new THREE.Vector2(...v)));
    const f=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:w,steps:1,bevelEnabled:false}),m);
    f.name=id;f.position.z=z0-w/2;g.add(f);return f;
  }
  // 楼梯底板在最后一踏步的踢面内结束，外侧红踏面仍然可见。
  incline('转角直梯底板',az,sw+.09,-.26,-.04,cover,run);
  // 白栏近端提前约三级收住，前侧与压顶折角不跨过末级。
  const toe=rampEnd+spur.toeRun;
  for(const side of [a,b]){
    incline('小路直梯白色斜栏板',side,spur.wallWidth,-spur.drop,H-.066,post,spur.toeRun);
    incline('转角斜栏板浅色压顶',side,spur.capWidth,H-.066,H,cold,spur.toeRun);
    box('转角斜栏板平头',(endX+topX)/2,Y+H*.5-.108,side,endX-topX,H+.216,.159,post);
    // 图三确认扶手只沿左右两边。管径和高度参照本场其他梯，整套收在压顶投影内。
    // 下口停在架空梁方柱前，给侧向进出末级的人留空。
    const railZ=side+(side===a?.042:-.042),start=endX-.137,stop=toe+.365;
    const heightAt=x=>Y+H+.192+Math.min(0,x-topX)*stepH/run;
    const axis=x=>[x,heightAt(x),railZ];
    const metal=(id,from,to,w)=>{campusBeam(g,id,from,to,w,rail).userData.noSupport=true;};
    metal('直梯两侧平台扶手',axis(start),axis(topX),.05);
    metal('直梯两侧随坡扶手',axis(topX),axis(stop),.05);
    for(const [from,to,divisions]of [[start,topX,2],[topX,stop,6]]){
      for(let j=from===start?0:1;j<=divisions;j++){
        const x=from+(to-from)*j/divisions,h=heightAt(x);
        metal('直梯两侧扶手支杆',[x,h-.214,railZ],[x,h-.008,railZ],.04);
      }
    }
  }
  // 小场回望，斜板下面透空，靠地一小段有红色脚边。保留上端的净空。
  const leg=topX-2.97,legTop=Y-2.97*stepH/run-.213;
  for(const edgeZ of [a+.148,b-.148])
    box('小路直梯板底短撑',leg,(legTop+P.paving)/2,edgeZ,.286,legTop-P.paving,.215,cold);
  const cheekShape=new THREE.Shape([[leg,P.paving-.04],[rampEnd,P.paving-.04],[leg,legTop]].map(v=>new THREE.Vector2(...v)));
  const base=new THREE.Mesh(new THREE.ExtrudeGeometry(cheekShape,{depth:.245,steps:1,bevelEnabled:false}),
    windPaint(0x736964,'concrete'));
  base.name='小路直梯内收支承';base.position.z=az-.122;g.add(base);
  for(const edgeZ of [a-.032,b+.032]){
    box('直梯末端红色踢脚',toe+.59,P.paving+.094,edgeZ,1.26,.188,.109,red);
    box('直梯坡脚短立面',toe+.056,P.paving+(H+spur.toeRun*stepH/run)/2,edgeZ,.126,H+spur.toeRun*stepH/run,.086,cold);
  }
  box('转角顶板',(exit+endX)/2,1.36,z,exit-endX,.208,W+.05,plaster);
  for(const [x,z0]of [A,B,C,D,[A[0],n]]){
    box('转角下部实体撑柱',x,(Y-.26+P.paving)/2,z0,.303,Y-.26-P.paving,.33,cold);
  }
  // 连廊跨过小场，墙端停在局部格网 57.5。面向小场的原二层暗色贴面在 west-campus.js 已改为真外廊。
  // 8 号 52.64 秒和 9 号 57.53 秒，白色字带在屋梯右端下折再转向红栏。
  // 补可见边梁和扶手。后方遮挡，不据此另建有入口的通道。
  const lip0=[WIND_EDGE.west+.121,31.69],lip1=[-102.06,a-.09],lip2=[-102.06,b+.24];
  function cheek(a,b,low,high,startHeight=1.68){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),delta=high-low;
    const strip=(label,l,h,depth,mat)=>{
      const shape=new THREE.Shape([new THREE.Vector2(-len/2,low+l+(l>0?startHeight-1.68:0)),new THREE.Vector2(len/2,high+l),
        new THREE.Vector2(len/2,high+h),new THREE.Vector2(-len/2,low+h+(h>0?startHeight-1.68:0))]);
      const geo=new THREE.ExtrudeGeometry(shape,{bevelEnabled:false,depth});
      geo.translate(0,0,-depth/2);
      const obj=new THREE.Mesh(geo,mat);obj.name=label;
      obj.rotation.y=-Math.atan2(dz,dx);obj.position.set(a[0]+dx/2,0,a[1]+dz/2);g.add(obj);
    };
    strip('小学部白栏板折坡段',0,1.68,.192,post);
    strip('小学部斜连廊下挂边梁',-.165,0,.241,cold);
    strip('小学部斜连廊压顶',1.68,1.755,.231,cold);
    campusBeam(g,'折廊护栏横管',[a[0],low+startHeight+.835,a[1]],[b[0],high+2.515,b[1]],.049,rail);
    const count=Math.ceil(len/2.34);
    for(let i=0;i<count;i++){
      const t=i/count;
      box('斜廊栏杆竖杆',a[0]+dx*t,low+t*delta+2.119+(1-t)*(startHeight-1.68),a[1]+dz*t,.065,.813,.065,rail);
    }
  }
  const face=primaryLinks.group.userData.layout.westFace;
  cheek(lip0,lip1,face.bandBottom,.865,face.bandTop-face.bandBottom);
  // 10.mp4 6.90 秒能看到斜板前的两根柱及交接的白梁。9.mp4 57.53 秒
  // 从另一侧确认梁在踏面之前转折，向蓝牌一侧收头。只补可辨的外缘，不虚构上层通路。
  // 柱脚由场地反投，东北柱外移至斜板外，坐标误差约 0.6–1 m。
  const elbow=[-111.035,44.21],postA=[-106.435,44.51],postB=[elbow[0],48.776];
  const lowA=.865+(-.47-.865)*(postA[0]-lip1[0])/(elbow[0]-lip1[0]);
  cheek(lip1,elbow,.865,-.47);
  cheek(elbow,postB,-.47,-.41);
  for(const [p,h] of [[postA,lowA],[elbow,-.47],[postB,-.41]]){
    const [x,v]=p,head=h-.125;
    box('直梯前架空折梁方柱',x,(P.paving+head)*.5,v,.478,head-P.paving,.462,post);
  }
  box('直梯折梁端头立杆',postB[0],1.709,postB[1],.065,.813,.065,rail);
  // 顶板以下的跨口底缘不能切断新直梯，折坡段沿两侧墙垛收头。
  cheek(lip1,[lip1[0],b+.10],.865,.865);
  // 在洞口外垛竖直收边，不能用一块陡斜板压进过梁。
  box('小路外侧转角竖向收边',lip2[0],.811,(b+.10+lip2[1])/2,.221,3.655,lip2[1]-b-.10,post);
  box('立面上缘转角短横管',lip2[0],3.38,(b+.10+lip2[1])/2,.049,.049,lip2[1]-b-.10,rail);
  box('斜廊栏杆尽端竖杆',lip2[0],3.0,lip2[1],.065,.82,.065,rail);
  // 9.mp4 57.53 s 转角后仍沿教学楼外廊延伸至蓝牌立柱，位置由牌尾 X 反推。
  // 在 8 号远景无法分辨栏板拼缝，转角后的白色包边长度仍为推估。
  const faceEnd=at(46,-11.99),panelStart=at(49.39,-12.154),panelEnd=at(46.66,-12.154);
  cheek([lip2[0]-.121,lip2[1]+.041],[D[0]-.02,D[1]-.08],Y+.51,Y-.246);
  segment('二楼桥头外包白边',D,faceEnd,Y-.364,Y+1.175,.255,post);
  segment('二楼桥头白色压边',D,faceEnd,Y+1.175,Y+1.221,.285,cold);
  segment('二楼转角外侧深蓝牌',panelStart,panelEnd,Y+.156,Y+.842,.041,windPaint(0x28385f));
  box('二楼通道末端托柱',faceEnd[0],(P.paving+Y)/2,faceEnd[1],.404,Y-P.paving,.36,post);
  segment('接廊转角加高护栏',D,faceEnd,Y+1.835,Y+1.896,.047,rail);
  for(let i=0;i<=6;i++){
    const x=D[0]+(faceEnd[0]-D[0])*i/6,vz=D[1]+(faceEnd[1]-D[1])*i/6;
    box('接廊护栏短柱',x,Y+1.517,vz,.055,.681,.053,rail);
  }
  // 照片的窄窗位于右手。24 的室内反向画面，长孔有低腰挡边和横向双管。
  box('低窗外侧双管上沿',-75.55,2.05,n-.237,41.3,.102,.12,rail);
  box('低窗外侧双管下沿',-75.55,1.874,n-.237,41.3,.083,.092,rail);
  for(let j=1;j<=11;j++){
    const x=door-j*pitch;
    box('小路临跑道窗下砖收口',x+.1,.735,n-.139,.175,1.11,.323,post);
  }
  const steps=[];
  for(let i=0;i<p.steps;i++)steps.push([p.start-(i+.5)*p.run,trackY-i*drop,z]);
  const route=[
    [-43.72,trackY,z],[p.start+.115,trackY,z],[landing-.333,low,z],[breakX-.406,level(breakX-.406),z],
    [-68,level(-68),z],[-93.74,level(-93.74),z],[-99.91,Y,z],
    [-100.25,Y,48.53],[-103.19,Y,51.58],
    ...[59.20,55.32,49.32,40.7].map(u=>{const [x,pz]=at(u,-10.417);return [x,Y,pz];})];
  const direct=[...route.slice(0,7),[endX+.40,Y,az],[topX+.09,Y,az],[footX-.66,P.paving,az],
    [footX-2,P.paving,az],[footX-2,P.paving,44.26],[-116.38,P.surface,40.65]];
  g.userData.route={route,steps,bridge:[A,B,C,D],faceEnd,corridor:[at(34,-10.4),at(62,-10.4)],slope,width:W,
    profile:{trackY,landing,ramp,low,door,first,breakX,knee,exit,exitY:Y,approachAngle:p.approachAngle,
      gradeAngle:THREE.MathUtils.radToDeg(Math.atan(slope))},
    headroom:p.clear,estimate:true,spur:{...spur,rampEnd,footX,stepH,direct}};
  const vec=a=>new THREE.Vector3(...a),pts=route.map(vec);
  const starts={
    'wind-route':[pts[0],pts[3]],'wind-finish':[pts.at(-1),pts.at(-2)],
    'wind-lanes':[vec([-88.91,.06,-94.15]),vec([-88.91,.06,-12])],
    'wind-court':[vec([-83.41,.06,20.85]),vec([-59.62,.06,22.5])]
  };
  batchStaticBoxes(g);
  // 仅在本次重做的梯段、接坡和落脚区检查停步支撑，不改变其他楼层的落地方式。
  function nearAccess({x,y,z:v}){
    if(v>=n&&v<=s&&x>=footX-.55&&x<=p.start+1.6&&y>=P.paving-.02&&y<=trackY+.05)
      return x<=topX+.4||y>=Y-.05;
    // 最下级走到红跑道还要跨过铺石和小场面层间的 25 mm 接缝。
    const [fx,,fz]=direct[direct.length-1];
    if(x>=fx-.35&&x<=footX&&v>=fz-.35&&v<=s&&y>=P.paving-.01&&y<=P.surface+.01)return true;
    const {gate,hall}=CAMPUS_PLAN;
    if(y<gateRun.base-.03||v<gateRun.head-1.1||v>=gate.north)return false;
    if(v<=gateRun.foot+.5)return x>=gate.west&&x<=hall.roofStairX+hall.stairWidth/2+.1;
    return x>=gate.west&&x<=gate.east&&y<.12;
  }
  return {group:g,route:pts,direct:direct.map(vec),starts,level,shadowMasks,nearAccess};
})();

// 下沉小路的侧窗在半墙上。以实际开口、墙间距和进深估计遮蔽，门外和二楼走廊沿用室外采光。
function windPassageLight(){
  const p=CAMPUS_PLAN.schoolPath;
  return `
    vec3 loc=vCampusSurface;
    float insideX=${p.door.toFixed(3)}-loc.x;
    float lateral=loc.z-${p.z.toFixed(3)};
    float facing=smoothstep(0.,.82,vCampusWNormal.x);
    float insideRoof=(1.-smoothstep(1.5,2.,loc.y))*(1.-smoothstep(1.91,2.13,abs(lateral)));
    float well=insideRoof*smoothstep(-.23,.36,insideX)*(1.-smoothstep(51.93,52.33,insideX));
    // 入口敞开，右侧窗位较高。门楣和直段横梁形成的反射亮度向内递减。
    float depth=max(0.,insideX);
    float sideLit=(1.-smoothstep(-1.88,-.75,lateral))*smoothstep(-.25,.6,loc.y);
    float shade=exp(-depth*.266);
    float slot=.31*sideLit+.06*(1.-smoothstep(.81,1.9,lateral));
    float topBeam=smoothstep(.96,1.13,loc.y)*facing;
    vec3 reflected=vec3(1.,.88,.75)*material.diffuseColor;
    float innerLight=.019+(.019+.062*topBeam)*exp(-depth*.17)+slot*.078;
    float ceilingFace=smoothstep(.48,.94,-vCampusWNormal.y);
    float inletLight=.44*exp(-depth*.51)+ .167*topBeam*shade;
    inletLight*=1.-.36*ceilingFace;
    // 两端的天光在地砖和浅色侧墙间反射，坡面本身还保留铺装图里的明暗。
    float groundFacing=smoothstep(.71,.98,vCampusWNormal.y);
    innerLight+=smoothstep(1.,9.,depth)*(.016+.058*groundFacing);
    inletLight+=.17*exp(-depth*1.62)*(1.-groundFacing);
    float exposed=clamp(.103+.48*shade+slot,.08,1.)*(1.-.22*ceilingFace);
    reflectedLight.directDiffuse*=mix(1.,exposed*.46,well);
    reflectedLight.directSpecular*=mix(1.,exposed*.48,well);
    reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,
      reflectedLight.indirectDiffuse*exposed+reflected*(innerLight+inletLight),well);
    totalEmissiveRadiance*=mix(1.,exposed,well);
    reflectedLight.indirectSpecular*=mix(1.,exposed,well);
  `;
}

// ---------- src/scene/primary-walk.js ----------
/* 小学部实走起点与折点。向西的两处入口从各自廊外开始，不跳过楼梯或传送。 */
const primaryWalk=(()=>{
  const W=windSchoolWalk,L=primaryLinks,C=primaryCourt,Q=PRIMARY_COURT;
  const v=(...p)=>new THREE.Vector3(...p);
  const spur=W.direct,lower=Q.lower,entry=C.routes.northEntry;
  const {cutouts,rises}=C.group.userData.layout;
  const school=scene.getObjectByName('西侧内院回形楼');
  // 直接采用临场校舍坐标，落脚在门前及门廊内，最深至画面可辨的内墙。
  const walkIn=(x,y,z)=>v(x,y,z).applyQuaternion(school.quaternion).add(school.position);
  const F=PRIMARY_APPROACH.smallPitch,base=CAMPUS_PLAN.primary.paving;
  const pitch=(x,z,h=F.grass)=>{const [u,w]=F.point(x,z);return v(u,base+h,w);};
  const {axis,rise,steps:colors}=F.stair;
  const middle=[walkIn(4.51,.067,4.997),walkIn(16.08,.067,4.997),walkIn(16.08,.067,-.649)];
  for(let k=0;k<4;k++){
    const y=k*3.4+.067;
    middle.push(walkIn(9.428,y+1.7,-.649),walkIn(9.428,y+1.7,1.337),walkIn(16.08,y+3.4,1.337));
    if(k<3)middle.push(walkIn(16.08,y+3.4,-.649));
  }
  middle.push(walkIn(16.08,13.667,-5.992));
  const paths={
    'school-middle':middle,
    'school-pitch':[pitch(-11.4,17.577),pitch(-.23,2.48),pitch(.31,-13.95),pitch(0,-20.437)],
    'school-color':[pitch(8.22,axis),pitch(15.068,axis,0),pitch(23.77,axis,rise*colors)],
    'school-white':[walkIn(60,-.325,6.33),walkIn(52.18,-.35,6.33),walkIn(47.384,0,6.33)],
    'school-bend':[walkIn(59,-.325,-1.18),walkIn(52.5,-.35,-1.18),walkIn(47,.7925,-1.18)],
    'court-apron':L.routes.apron,
    'court-corner':[v(-97.55,-1.52,46.69),...spur.slice(6)],
    'court-field':spur.slice(6,11).reverse(),
    'court-side':entry,
    'court-lower':[C.world(14.97,lower,-10.35),C.world(17.9,lower,-1.63),
      C.world(20.84,lower,-1.63),C.world(20.84,lower,cutouts[1]),...C.routes.southEntry.slice(0,3).reverse()],
    'court-upper':C.routes.toRoof.slice(5).reverse()
  };
  const labels={
    'school-middle':['小学部 · 中庭圆头楼梯',.082],
    'gym-hall':['体育馆 · 馆内看台',.092],
    'gym-stage':['体育馆 · 台口回望',.055],
    'school-library':['小学部 · 图书馆正门',.154],
    'school-arcade':['小学部 · 侧廊连棚',.015],
    'school-pitch':['小学部 · 条纹球场',.024],
    'school-color':['小学部 · 球场彩阶',.162],
    'school-white':['小学部操场 · 白楼门廊',.054],
    'school-bend':['小学部操场 · 转角廊下',.045],
    'court-apron':['小路口 · 绿带通行',-.12],
    'court-corner':['小路转角 · 直梯及二楼',-.24],
    'court-field':['小学部操场 · 回看直梯',.14],
    'court-side':['小学部夹层 · 宽阶入口',-.19],
    'court-lower':['小学部夹层 · 下场篮板',.079],
    'court-upper':['小学部夹层 · 上场',-.08]
  };
  const starts={};
  for(const [id,list]of Object.entries(paths))starts[id]=[list[0],list[1]];
  // 沿小场红道侧缘到对面宽阶，再经下场抵达另一宽阶。保持在现有校舍轴线外。
  const field=scene.getObjectByName('西侧小运动场'),ground=CAMPUS_PLAN.primary.surface;
  const along=(u,z)=>v(field.position.x+field.scale.x*u,ground,z);
  const south=C.routes.southEntry,q=south[0],wall=v(-136.18,ground,q.z);
  const lane=along(-21.04,q.z),sidewalk=lane.x;
  // 弧道上按现有场宽转向，避开沿 25 mm 场地边缘近切线行走。
  const reach=[...spur,along(-7,40.65),along(-17.05,32.14),lane];
  if(wall.x<sidewalk)reach.push(wall);
  reach.push(q,...C.routes.crossFloor.slice().reverse().slice(1));
  const {steps,spur:{count:branchSteps}}=W.group.userData.route,approachSteps=steps.length;
  const walks={
    direct:{start:'wind-route',list:spur,levels:approachSteps+branchSteps},
    gallery:{start:'wind-route',list:W.route,levels:approachSteps},
    fieldToCourt:{start:'wind-route',list:reach,levels:approachSteps+branchSteps+2*rises},
    roof:{start:'court-side',list:C.routes.toRoof,levels:42},
    hall:{start:'court-side',list:C.routes.toGallery,levels:21}
  };
  for(const [key,list]of Object.entries(paths)){
    const levels=({'school-middle':80,'school-color':colors,'school-white':2,'school-bend':6,'court-corner':branchSteps,'court-field':branchSteps,'court-side':rises,'court-lower':rises})[key]||0;
    walks[key]={start:key,list,levels};
  }
  for(const key of ['north','south']){
    const list=L.routes[key],door=L.routes[key+'Door'];
    walks[key]={start:'primary-'+key,list,levels:key==='north'?80:52};
    // 经过两条侧梯的场内入口，直道边折回，验证没有将侧门堵死。
    const joint=key==='north'?5:4;
    walks[key+'Gate']={start:'primary-'+key,list:[...list.slice(0,joint+1),door[0]],levels:52};
  }
  return {starts,labels,walks};
})();
