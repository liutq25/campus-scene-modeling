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
  m.position.set(x, 0.009, z);
  scene.add(m);
}
addGroundShadow(-70, -122, 46, 28, 0.16);
addGroundShadow(12, -130, 108, 28, 0.16);
addGroundShadow(56, -12, 20, 62, 0.14);
addGroundShadow(78, 24, 32, 36, 0.13);
addGroundShadow(111, -82, 36, 24, 0.12);
// 影子以西楼 -155 外墙为界，不让低于操场的夹层侧廊出现浮空平面。
addGroundShadow(-145, 15, 20, 96, 0.12);
addGroundShadow(5, -112, 114, 12, 0.14);
addGroundShadow(0, 132, 118, 28, 0.16);
addGroundShadow(6, 118, 65, 12, 0.10);

/* 高层建筑构件 */
{
  const bx = -70, bz = -122, bw = 36, bd = 18, bh = 44;
  const front = bz + bd / 2;
  const ledgeGeo = new THREE.BoxGeometry(bw + 0.55, 0.16, bd + 0.55);
  const ledges = new THREE.InstancedMesh(ledgeGeo, trimWhite, 11);
  const ld = new THREE.Object3D();
  for (let i = 0; i < 11; i++) {
    ld.position.set(bx, 3.8 * (i + 1), bz);
    ld.updateMatrix();
    ledges.setMatrixAt(i, ld.matrix);
  }
  ledges.instanceMatrix.needsUpdate = true;
  scene.add(ledges);
  const trimGeo = new THREE.BoxGeometry(0.55, bh, 0.55);
  const trims = new THREE.InstancedMesh(trimGeo, trimWhite, 4);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((c, i) => {
    ld.position.set(bx + c[0] * bw / 2, bh / 2, bz + c[1] * bd / 2);
    ld.updateMatrix();
    trims.setMatrixAt(i, ld.matrix);
  });
  trims.instanceMatrix.needsUpdate = true;
  scene.add(trims);
  // 屋顶栏杆、水箱、天线
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc2c6c7 });
  [[0, -bd / 2], [0, bd / 2]].forEach(p => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.9, 0.1), railMat);
    r.position.set(bx, bh + 0.9, bz + p[1]);
    scene.add(r);
  });
  [[-bw / 2, 0], [bw / 2, 0]].forEach(p => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, bd), railMat);
    r.position.set(bx + p[0], bh + 0.9, bz);
    scene.add(r);
  });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3.1, 10), new THREE.MeshLambertMaterial({ color: 0xc9c6bb }));
  tank.position.set(bx - 9, bh + 1.55, bz - 2);
  scene.add(tank);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 6, 5), railMat);
  antenna.position.set(bx + 10, bh + 3, bz + 2);
  scene.add(antenna);
  // 空调外机
  const acGeo = new THREE.BoxGeometry(0.8, 0.55, 0.45);
  const acMat = new THREE.MeshLambertMaterial({ color: 0xd8d3c8 });
  const acs = new THREE.InstancedMesh(acGeo, acMat, 30);
  let ai = 0;
  for (let f = 2; f < 12 && ai < 24; f += 2) {
    for (let c = 0; c < 4 && ai < 24; c++) {
      ld.position.set(bx - 13.5 + c * 9, 3.8 * f + 2.1, front + 0.36);
      ld.rotation.set(0, 0, 0);
      ld.scale.set(1, 1, 1);
      ld.updateMatrix();
      acs.setMatrixAt(ai++, ld.matrix);
    }
  }
  for (let k = 0; k < 6; k++) {
    ld.position.set(bx + bw / 2 + 0.36, 6 + k * 6.2, bz - 5 + (k % 3) * 5);
    ld.rotation.set(0, Math.PI / 2, 0);
    ld.updateMatrix();
    acs.setMatrixAt(ai++, ld.matrix);
  }
  acs.count=ai;
  acs.instanceMatrix.needsUpdate = true;
  scene.add(acs);
}

/* 高一楼构件与场地已统一在 junior-school.js 中按实拍创建。 */

/* 东侧白楼 / 武术馆 / 西侧阳台长楼细节 */
{
  // 武术馆招牌
  const hallSignTex = makeTex(512, 128, (g, w, h) => {
    g.fillStyle = '#8d2f24';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#f6e7bf';
    g.font = 'bold 84px "Microsoft YaHei","PingFang SC",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('武术馆', w / 2, h / 2 + 4);
  });
  const hallSign = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshLambertMaterial({ map: hallSignTex }));
  hallSign.position.set(97.9, 8.2, -82);
  hallSign.rotation.y = -Math.PI / 2;
  scene.add(hallSign);
  // 西侧阳台长楼：外挑阳台板
  const slabGeo = new THREE.BoxGeometry(1.4, 0.22, 124.2);
  const slabs = new THREE.InstancedMesh(slabGeo, trimWhite, 8);
  const sd = new THREE.Object3D();
  for (let i = 0; i < 8; i++) {
    sd.position.set(-136.5, 3.6 * (i + 1), 31.9);
    sd.updateMatrix();
    slabs.setMatrixAt(i, sd.matrix);
  }
  slabs.instanceMatrix.needsUpdate = true;
  scene.add(slabs);
}

/* 跑道内 / 外路缘 */
{
  const curbMat = new THREE.MeshLambertMaterial({ color: 0xe9e6da });
  const innerShape = new THREE.Shape(stadiumPts(TRACK.L, TRACK.RI + 0.14, 30));
  innerShape.holes.push(new THREE.Path(stadiumPts(TRACK.L, TRACK.RI - 0.22, 30).reverse()));
  const ig = new THREE.ExtrudeGeometry(innerShape, { depth: 0.18, bevelEnabled: false });
  ig.rotateX(-Math.PI / 2);
  const innerCurb = new THREE.Mesh(ig, curbMat);
  innerCurb.position.y = 0.14;
  trackGroup.add(innerCurb);
  // 保留其余外路缘的原折线，仅在小路同宽范围内切开一段，避免脚下多出 14 cm 高坎。
  function outsideArc(r){
    const pts=stadiumPts(TRACK.L,r,30),route=CAMPUS_PLAN.schoolPath;
    const row=[...pts.slice(0,-1)];
    const side=z=>{
      const i=row.findIndex((p,i)=>i>0&&p.y>0&&row[i-1].x<=-z&&p.x>=-z);
      if(i<1)throw Error('小路未与跑道外路缘相交');
      const a=row[i-1],b=row[i];
      return {i,q:a.clone().lerp(b,(-z-a.x)/(b.x-a.x))};
    };
    const a=side(route.north-.14),b=side(route.south+.14);
    return [a.q,...row.slice(a.i),...row.slice(0,b.i),b.q];
  }
  const outerShape=new THREE.Shape([...outsideArc(TRACK.RO+.3),...outsideArc(TRACK.RO-.06).reverse()]);
  const og = new THREE.ExtrudeGeometry(outerShape, { depth: 0.14, bevelEnabled: false });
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
    m.position.set(-6, 0.19, TRACK.RI + (i + 0.5) * TRACK.lane);
    trackGroup.add(m);
  }
}

/* 泛光灯 */
{
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff6d8 });
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x9aa0a2 });
  [[58, -70], [58, 70], [-116, -70], [-116, 70]].forEach(p => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 15, 7), poleMat);
    pole.position.set(p[0], 7.5, p[1]);
    scene.add(pole);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(7, 0.28, 0.28), poleMat);
    bar.position.set(p[0], 15.1, p[1]);
    scene.add(bar);
    for (let k = 0; k < 4; k++) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.3), lampMat);
      lamp.position.set(p[0] - 2.4 + k * 1.6, 15.5, p[1]);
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
addBench(-22, -81, 0);
addBench(-4, -80, 0);
// 9.mp4 57.53、10.mp4 6.90，直梯前为下沉球场。原两张凳子在篮架前悬空。
addBench(44, 62, Math.PI);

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
addLampPost(-28, -80, 6);
addLampPost(58, -68, 6);
// 直梯后方为连廊，旧地面灯杆会从铺装上方约五米处起悬。
addLampPost(18, 70, 6);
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
    [-111, -40, CAMPUS_PLAN.primary.paving], [-111, -20], [-111, 0], [-111, 20], [-111, 40],
    [-25, -84], [-5, -77], [38, -69], [64, -70],
    [48, 66], [58, 66], [68, 66],
    [-60, 92], [-40, 92], [0, 92], [38, 74], [60, 92],
    // Keep legacy shrubs outside the reconstructed senior lobby and its gallery.
    [-136, -60], [-136, 60], [-90, 118], [-90, 125], [82, 108],
    [84, 44], [84, -20], [100, -60]
  ];
  for (const [spotIndex, s] of spots.entries()) {
    if (i >= n) break;
    const sc = 0.9 + Math.random() * 1.2;
    d.position.set(s[0] + Math.random() * 2 - 1, (s[2]||0)+0.45 * sc, s[1] + Math.random() * 2 - 1);
    d.scale.set(sc, sc * 0.7, sc);
    d.rotation.set(0, Math.random() * 3, 0);
    // 9 号片 57.53 秒和 10 号片 6.90 秒，直梯前为连续球场。
    // 旧地面上的四株悬在场地上空，另一株落在弯道。保留其随机抽样和后续植株色序。
    if (s[0] === -111) continue;
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
    col.setHex(greens[spotIndex % greens.length]);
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
  // 风雨操场：底层跑道与屋顶足球场（保留 z=0 东侧入口直行净空）
  for (let k = 0; k < 30; k++) {
    let pz = -36 + Math.random() * 72; if (Math.abs(pz) < 1.2) pz = pz < 0 ? -1.4 : 1.4;
    addP(-83 + Math.random() * 19, .06, pz, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }
  for (let k = 0; k < 14; k++) {
    addP(-91 + Math.random() * 38, WF.h + 0.52, -76 + Math.random() * 55, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }
  // 屋顶篮球场与足球区的活动人群。
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    for (let k = 0; k < 6; k++) addP(-93.5 + r * 16 + Math.random() * 10,
      WF.h + 0.52, -11 + c * 30.4 + Math.random() * 21, Math.random() * 6.283, 0xf1f2ee);
  }
  for (let k = 0; k < 18; k++) addP(-93 + Math.random() * 41, WF.h + 0.52,
    -72 + Math.random() * 47, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  // 风雨操场单层活动空间
  for (let k = 0; k < 8; k++) {
    let pz = -30 + Math.random() * 60; if (Math.abs(pz) < 1.2) pz = pz < 0 ? -1.4 : 1.4;
    addP(-77 + Math.random() * 10, .06, pz, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }
  // 跑道上的跑步者
  for (let k = 0; k < 24; k++) {
    const side = Math.random() < 0.5 ? 1 : -1;
    const lx = -24 + Math.random() * 48;
    const r = TRACK.RI + 1.2 + Math.random() * (TRACK.lane * 4);
    addP(side * r, 0.17, -lx, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }
  // 高一楼下两片水泥院坪，避免旧圆池里站人。
  [[-80,-102],[-68,-92],[-55,-106],[-45,-98],[-59,-86]].forEach(([x,z])=>addP(x,JUNIOR_SCHOOL.lowerCourtY+.015,z,Math.random()*6.283,shirts[2]));
  addP(-22,JUNIOR_SCHOOL.upperCourtY+.015,-116,Math.random()*6.283,shirts[2]);
  addP(-17,JUNIOR_SCHOOL.lowerCourtY+.015,-106,Math.random()*6.283,shirts[2]);
  [[32,-111],[41,-91]].forEach(([x,z])=>addP(x,JUNIOR_PLATFORM.roofY+.015,z,Math.random()*6.283,shirts[2]));
  // 小礼台前庭
  for (let k = 0; k < 8; k++) {
    addP(46 + Math.random() * 6, 0.15, -12 + Math.random() * 24, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }
  // 看台观众使用实际踏面标高，避免修改级数后悬空或陷入台阶。
  [[3, 23], [6, 32], [8, 45], [4, 50], [3, -25], [6, -31], [4, -38]].forEach(([row, z]) => {
    const S = EAST_STAND;
    addP(S.front + (row - 0.5) * S.rowDepth, S.base + row * S.rowRise + 0.02,
      z, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  });
  // 高三教学楼前广场
  for (let k = 0; k < 14; k++) {
    addP(-32 + Math.random() * 27, 0.09, 78 + Math.random() * 13, Math.random() * 6.283, shirts[Math.floor(Math.random() * shirts.length)]);
  }

  // 旧版场内随机占位人物会在每次启动时拦住不同的球区通道。
  // 只跳过场内地面上的这两批，屋顶及其他区域保留原坐标和随机序列。
  const inHall = p => p.y === WIND_GRID.base && p.x > WIND_GRID.west && p.x < WIND_GRID.east &&
    p.z >= WIND_GRID.axis.at(-1) && p.z <= WIND_GRID.axis[0];
  const n = people.filter(p => !inHall(p)).length;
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
  let index = 0;
  people.forEach(p => {
    const s = 0.92 + Math.random() * 0.16;
    if (inHall(p)) return;
    const i = index++;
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
  shadows.name='行人脚下阴影';
  [legsL, legsR, torsos, armsL, armsR, heads, shadows].forEach(m => {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    scene.add(m);
  });
}

/* 跳远助跑道与沙坑 */
{
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 30),
    new THREE.MeshLambertMaterial({ color: 0xa84831 })
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(-48, 0.03, -2);
  scene.add(runway);
  const sand = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 5),
    new THREE.MeshLambertMaterial({ color: 0xd9c18f })
  );
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(-48, 0.035, 15.5);
  scene.add(sand);
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.3),
    new THREE.MeshLambertMaterial({ color: 0xf0eee2 })
  );
  board.rotation.x = -Math.PI / 2;
  board.position.set(-48, 0.04, 10);
  scene.add(board);
  const curbMat = new THREE.MeshLambertMaterial({ color: 0xe9e6da });
  [[-48, 13], [-48, 18]].forEach(p => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 0.16), curbMat);
    c.position.set(p[0], 0.09, p[1]);
    scene.add(c);
  });
  [-49.7, -46.3].forEach(x => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 5.1), curbMat);
    c.position.set(x, 0.09, 15.5);
    scene.add(c);
  });
}

/* 记分牌 */
{
  const sx = -38, sz = -80;
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x8f9496 });
  [-42, -34].forEach(x => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.2, 6), poleMat);
    p.position.set(x, 2.1, sz);
    scene.add(p);
  });
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(10, 3, 0.4),
    new THREE.MeshLambertMaterial({ color: 0xd8d4c9 })
  );
  board.position.set(sx, 4.9, sz);
  scene.add(board);
  const screenTex = makeTex(512, 160, (g, w, h) => {
    g.fillStyle = '#1c2b2d';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.lineWidth = 4;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffd977';
    g.font = 'bold 92px Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('0 : 0', w / 2, h / 2 + 8);
  });
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 2.4),
    new THREE.MeshLambertMaterial({ map: screenTex })
  );
  screen.position.set(sx, 4.9, sz + 0.22);
  scene.add(screen);
}

/* 路边停车 */
{
  const cars = [
    // 原 x=-130 的三个车位和车底阴影浮在通道前，保留实际校外一排。
    [-92, 100, 0], [-112, 100, 0], [-134, 100, 0], [-156, 100, 0]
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
  const colors = [0x3d4a5a, 0x9a3d38, 0x6d7c86, 0xcfc2a0, 0x2f3a45, 0xb8b4aa, 0x4b5d6b];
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
    col.setHex(colors[(i+3) % colors.length]); // 沿用原四辆车的颜色。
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

/* 铅球区 / 塔形树 */
{
  const circle = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 24),
    new THREE.MeshLambertMaterial({ color: 0xc8c3b5 })
  );
  circle.rotation.x = -Math.PI / 2;
  circle.position.set(20, 0.115, -58);
  scene.add(circle);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 2.35, 24),
    new THREE.MeshBasicMaterial({ color: 0xf2efe4 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(20, 0.12, -58);
  scene.add(ring);

  const spots = [
    [-169.16, -88.81, PRIMARY_APPROACH.y0], [-150, 60], [-118, 44], [60, -64], [87, 96],
    [-64.22, 131.8, -5.28], [118, 132], [82, -130], [-132, -114], [104, -132]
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
    td.position.set(p[0], (p[2]||0)+1.2 * s, p[1]);
    td.scale.set(s, s, s);
    td.rotation.set(0, Math.random() * 3, 0);
    td.updateMatrix();
    // 9.mp4 57.53，篮板后能直视底层门窗。这里是直梯落点旁的弯道，原树位会占用跑道。
    // 零件重新连续排号，保留其余树的随机取样和色序。
    if (p[0] === -118 && p[1] === 44) return;
    const slot=planted++;
    trunk.setMatrixAt(slot, td.matrix);
    [[0, 3.7, 0, 2.05, 1.95, 2.05], [-0.35, 5.2, 0.25, 1.50, 1.65, 1.50]].forEach((tier, k) => {
      td.position.set(p[0] + tier[0] * s, (p[2]||0)+tier[1] * s, p[1] + tier[2] * s);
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
