/* ---------- 地面 ---------- */
const grassTex = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#8d977b';
  g.fillRect(0, 0, w, h);
  speckle(g, w, h, 1200, 0.13, false);
  speckle(g, w, h, 900, 0.10, true);
  g.fillStyle = 'rgba(110,125,95,0.20)';
  for (let i = 0; i < 20; i++) {
    g.beginPath();
    g.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 26, 6 + Math.random() * 16, Math.random() * 3, 0, 6.3);
    g.fill();
  }
}, [30, 30]);
{
  const ground = new THREE.Mesh(
    campusGroundGeometry(1400,1400,0,-.06),
    new THREE.MeshLambertMaterial({ map: grassTex })
  );
  scene.add(ground);
}

const concreteTex = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#b8b4a7';
  g.fillRect(0, 0, w, h);
  speckle(g, w, h, 800, 0.08, false);
  speckle(g, w, h, 600, 0.10, true);
  g.strokeStyle = 'rgba(125,122,112,0.30)';
  g.lineWidth = 1.5;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke();
    g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke();
  }
}, [46, 28]);
{
  const apron = new THREE.Mesh(
    campusGroundGeometry(620,920,-20,-.02),
    new THREE.MeshLambertMaterial({ map: concreteTex })
  );
  scene.add(apron);
}

/* ---------- 道路（西侧与南侧） ---------- */
{
  const roadMat = new THREE.MeshLambertMaterial({ color: 0x757a7b });
  for(const [a,b] of [[-120,CAMPUS_PLAN.primary.north],[CAMPUS_PLAN.primary.south,106]]){
    const road1=new THREE.Mesh(new THREE.PlaneGeometry(12,b-a),roadMat);
    road1.rotation.x=-Math.PI/2;road1.position.set(-126,-.015,(a+b)*.5);scene.add(road1);
  }
  const road2 = new THREE.Mesh(new THREE.PlaneGeometry(69, 14), roadMat);
  road2.rotation.x = -Math.PI / 2;
  road2.position.set(-131.5, -0.015, 100);
  scene.add(road2);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xd8d5c8 });
  for (let z = -100; z <= 102; z += 12) {
    if(z+2.5>CAMPUS_PLAN.primary.north&&z-2.5<CAMPUS_PLAN.primary.south)continue;
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 5), lineMat);
    l.rotation.x = -Math.PI / 2;
    l.position.set(-126, -0.005, z);
    scene.add(l);
  }
  for (let x = -154; x <= -101; x += 14) {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.18), lineMat);
    l.rotation.x = -Math.PI / 2;
    l.position.set(x, -0.005, 100);
    scene.add(l);
  }
}

/* ==========================================================
   跑道（南北向）：局部 +X = 北，局部 +Z = 东
   ========================================================== */
const TRACK = { L: 60, RO: 44, RI: 36.68, lane: 1.22, lanes: 6 };
const INF = { x0: -66.68, x1: 66.68, z0: -36.68, z1: 36.68 };

function stadiumPts(L, R, seg) {
  const pts = [];
  const h = L / 2;
  pts.push(new THREE.Vector2(-h, R));
  pts.push(new THREE.Vector2(h, R));
  for (let i = 1; i <= seg; i++) {
    const a = Math.PI / 2 - Math.PI * i / seg;
    pts.push(new THREE.Vector2(h + R * Math.cos(a), R * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(-h, -R));
  for (let i = 1; i <= seg; i++) {
    const a = -Math.PI / 2 - Math.PI * i / seg;
    pts.push(new THREE.Vector2(-h + R * Math.cos(a), R * Math.sin(a)));
  }
  return pts;
}

const trackGroup = new THREE.Group();
trackGroup.rotation.y = Math.PI / 2;
scene.add(trackGroup);

const trackTex = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#aa3824';
  g.fillRect(0, 0, w, h);
  speckle(g, w, h, 2400, 0.18, false);
  speckle(g, w, h, 1400, 0.10, true);
  g.strokeStyle = 'rgba(92,28,16,0.28)';
  for (let i = 0; i < 18; i++) {
    g.beginPath();
    g.moveTo(Math.random() * w, Math.random() * h);
    g.lineTo(Math.random() * w, Math.random() * h);
    g.stroke();
  }
}, [0.09, 0.09]);

/* 红色跑道 */
{
  const shape = new THREE.Shape(stadiumPts(TRACK.L, TRACK.RO, 30));
  shape.holes.push(new THREE.Path(stadiumPts(TRACK.L, TRACK.RI, 30).reverse()));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const track = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: trackTex }));
  track.position.y = 0.02;
  trackGroup.add(track);
}

/* 分道线 */
{
  const mat = new THREE.LineBasicMaterial({ color: 0xf3f2e8, transparent: true, opacity: 0.88 });
  for (let i = 0; i <= TRACK.lanes; i++) {
    const r = TRACK.RI + i * TRACK.lane;
    const pts = stadiumPts(TRACK.L, r, 46).map(p => new THREE.Vector3(p.x, 0.175, -p.y));
    trackGroup.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat));
  }
  // 终点线位于东侧直道（照片1拍摄处附近）
  const finish = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, TRACK.lane * TRACK.lanes - 0.2),
    new THREE.MeshBasicMaterial({ color: 0xf5f4ea })
  );
  finish.rotation.x = -Math.PI / 2;
  finish.position.set(-12, 0.168, (TRACK.RI + TRACK.RO) / 2);
  trackGroup.add(finish);
  const markMat = new THREE.MeshBasicMaterial({ color: 0xf5f4ea });
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.1), markMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(-16 + i * 1.2, 0.169, TRACK.RI + 1.2);
    trackGroup.add(m);
  }
}

/* 内场：4×4 篮球场 + 北端绿地 */
const COURT_ROWS = [
  [46.68, 22.68],
  [19.68, -4.32],
  [-7.32, -31.32]
];
const COURT_COLS = [
  [-31, -17],
  [-15, -1],
  [1, 15],
  [17, 31]
];

const infieldTex = makeTex(2048, 1280, (g, w, h) => {
  const px = x => (x - INF.x0) / (INF.x1 - INF.x0) * w;
  const pz = z => (z - INF.z0) / (INF.z1 - INF.z0) * h;
  const S = w / (INF.x1 - INF.x0);
  // 北端草坪（自然深浅草色与轻微斑驳，对照 04/05 实拍）
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? '#3f7630' : '#477e36';
    g.fillRect(i * w / 16, 0, w / 16 + 1, h);
  }
  for (let i = 0; i < 90; i++) {
    g.fillStyle = i % 3 === 0 ? 'rgba(42,75,30,0.28)' : 'rgba(104,132,68,0.18)';
    g.beginPath();
    g.ellipse(px(46 + Math.random() * 20), Math.random() * h, 18 + Math.random() * 55, 14 + Math.random() * 45, Math.random() * 3, 0, Math.PI * 2);
    g.fill();
  }
  speckle(g, w, h, 3600, 0.11, false);
  speckle(g, w, h, 1800, 0.07, true);

  // 硅PU球场及南半圆排球/羽毛球活动区（对照 03/06/14/17 四图：南半圆为青绿硅PU地面配蓝色排球/羽毛球场，而非黄泥地）
  g.fillStyle = '#a83c29';
  g.fillRect(px(-67), pz(-36.8), px(48.2) - px(-67), pz(36.8) - pz(-36.8));
  g.fillStyle = '#1f8c90';
  g.fillRect(px(-66.8), pz(-36.2), px(46.8) - px(-66.8), pz(36.2) - pz(-36.2));
  // 篮球场列间砖红分隔走道（对照 03 航拍与 06 卫星图）
  g.fillStyle = '#ad4331';
  g.fillRect(px(-33.0), pz(-36.2), px(-31.32) - px(-33.0), pz(36.2) - pz(-36.2));
  g.fillRect(px(-7.32), pz(-36.2), px(-4.32) - px(-7.32), pz(36.2) - pz(-36.2));
  g.fillRect(px(19.68), pz(-36.2), px(22.68) - px(19.68), pz(36.2) - pz(-36.2));
  // 真实球场雨后水迹/磨损微变化
  for (let i = 0; i < 75; i++) {
    g.fillStyle = i % 2 ? 'rgba(16,95,104,0.22)' : 'rgba(82,168,166,0.14)';
    g.beginPath();
    g.ellipse(px(-62 + Math.random() * 106), Math.random() * h, 14 + Math.random() * 44, 10 + Math.random() * 32, Math.random() * 3, 0, Math.PI * 2);
    g.fill();
  }
  speckle(g, w, h, 2200, 0.05, true);
  speckle(g, w, h, 1800, 0.06, false);

  // 南半圆内的三片蓝色排球/羽毛球场（对照 03/06/14/17）
  const southCourts = [
    [-51.5, -36.5, -18, -5],
    [-51.5, -36.5, 4, 17],
    [-61.5, -53.5, -9, 9]
  ];
  southCourts.forEach(([sx0, sx1, sz0, sz1]) => {
    g.fillStyle = 'rgba(28,96,192,0.92)';
    g.fillRect(px(sx0), pz(sz0), px(sx1) - px(sx0), pz(sz1) - pz(sz0));
    g.strokeStyle = 'rgba(244,248,244,0.90)';
    g.lineWidth = 2.8;
    g.strokeRect(px(sx0), pz(sz0), px(sx1) - px(sx0), pz(sz1) - pz(sz0));
    const smx = (sx0 + sx1) / 2;
    g.beginPath();
    g.moveTo(px(smx), pz(sz0)); g.lineTo(px(smx), pz(sz1));
    g.moveTo(px(smx - 2.5), pz(sz0)); g.lineTo(px(smx - 2.5), pz(sz1));
    g.moveTo(px(smx + 2.5), pz(sz0)); g.lineTo(px(smx + 2.5), pz(sz1));
    g.stroke();
  });

  g.lineWidth = 3.4;
  g.strokeStyle = 'rgba(244,248,242,0.92)';

  COURT_ROWS.forEach((row, rIdx) => {
    // 对照 04/05 实拍与 03/17 实拍：紧邻北侧草坪的第一排球场三秒区与中圈为砖红色，中南排球场为宝蓝色
    g.fillStyle = rIdx === 0 ? 'rgba(182,88,80,0.94)' : 'rgba(29,91,194,0.94)';
    COURT_COLS.forEach(col => {
      const x0 = Math.min(row[0], row[1]);
      const x1 = Math.max(row[0], row[1]);
      const z0 = Math.min(col[0], col[1]);
      const z1 = Math.max(col[0], col[1]);
      const zc = (z0 + z1) / 2;
      // 边线
      g.strokeRect(px(x0), pz(z0), px(x1) - px(x0), pz(z1) - pz(z0));
      // 中线（垂直于长轴 x）
      g.beginPath();
      g.moveTo(px((x0 + x1) / 2), pz(z0));
      g.lineTo(px((x0 + x1) / 2), pz(z1));
      g.stroke();
      // 主操场中圈与三秒区按航拍使用蓝色，区别于屋顶球场的红色。
      g.beginPath();
      g.arc(px((x0 + x1) / 2), pz(zc), 1.8 * S, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      // 两端三秒区及三分弧线
      [[x0, 1], [x1, -1]].forEach(side => {
        const base = side[0];
        const dir = side[1];
        const kx = base + dir * 5.8;
        g.fillRect(px(Math.min(base, kx)), pz(zc - 2.45), Math.abs(px(kx) - px(base)), pz(zc + 2.45) - pz(zc - 2.45));
        g.strokeRect(px(Math.min(base, kx)), pz(zc - 2.45), Math.abs(px(kx) - px(base)), pz(zc + 2.45) - pz(zc - 2.45));
        g.beginPath();
        g.arc(px(kx), pz(zc), 1.8 * S, 0, Math.PI * 2);
        g.stroke();
        // 三分线圆弧
        g.beginPath();
        g.arc(px(base + dir * 1.575), pz(zc), 6.2 * S, dir > 0 ? -1.22 : Math.PI - 1.22, dir > 0 ? 1.22 : Math.PI + 1.22);
        g.stroke();
      });
    });
  });

  // 北端绿地分界线
  g.strokeStyle = 'rgba(244,248,242,0.86)';
  g.lineWidth = 3.0;
  const dCross = 35.8;
  g.beginPath();
  g.moveTo(px(46.8), pz(-dCross));
  g.lineTo(px(46.8), pz(dCross));
  g.stroke();
});

/* 内场网格 */
{
  const shape = new THREE.Shape(stadiumPts(TRACK.L, TRACK.RI - 0.06, 30));
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const w = maxX - minX, d = maxZ - minZ;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - minX) / w, (pos.getZ(i) - minZ) / d);
  }
  uv.needsUpdate = true;
  const infield = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: infieldTex }));
  infield.position.y = 0.10;
  trackGroup.add(infield);
}

/* 内场篮球架（32 个，实例化） */
{
  const defs = [];
  COURT_ROWS.forEach(row => {
    const x0 = Math.min(row[0], row[1]);
    const x1 = Math.max(row[0], row[1]);
    COURT_COLS.forEach(col => {
      const zc = (col[0] + col[1]) / 2;
      defs.push({ xb: x0, z: zc, dir: 1 });
      defs.push({ xb: x1, z: zc, dir: -1 });
    });
  });
  const n = defs.length;
  const poleGeo = new THREE.BoxGeometry(0.20, 3.35, 0.20);
  const armGeo = new THREE.BoxGeometry(2.05, 0.16, 0.18);
  const boardGeo = new THREE.BoxGeometry(0.045, 1.05, 1.80);
  const frameGeo = new THREE.BoxGeometry(0.065, 1.10, 1.86);
  const padGeo = new THREE.BoxGeometry(0.34, 1.35, 0.34);
  const rimGeo = new THREE.TorusGeometry(0.23, 0.025, 6, 12);
  rimGeo.rotateX(-Math.PI / 2);
  const netGeo = new THREE.CylinderGeometry(0.22, 0.13, 0.4, 8, 1, true);
  const backboardTex = makeTex(256, 160, (g, w, h) => {
    g.fillStyle = 'rgba(188,214,224,0.34)';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f3f6f4';
    g.lineWidth = 10;
    g.strokeRect(5, 5, w - 10, h - 10);
    g.lineWidth = 7;
    g.strokeRect(w * 0.34, h * 0.46, w * 0.32, h * 0.38);
  });
  const poleMesh = new THREE.InstancedMesh(poleGeo, new THREE.MeshLambertMaterial({ color: 0x1e80c8 }), n);
  const armMesh = new THREE.InstancedMesh(armGeo, new THREE.MeshLambertMaterial({ color: 0x2488d2 }), n);
  const frameMesh = new THREE.InstancedMesh(frameGeo, new THREE.MeshLambertMaterial({ color: 0xe8edea, wireframe: true }), n);
  const boardMesh = new THREE.InstancedMesh(boardGeo, new THREE.MeshLambertMaterial({ map: backboardTex, transparent: true, opacity: 0.82, depthWrite: false }), n);
  const padMesh = new THREE.InstancedMesh(padGeo, new THREE.MeshLambertMaterial({ color: 0x186bb0 }), n);
  const rimMesh = new THREE.InstancedMesh(rimGeo, new THREE.MeshLambertMaterial({ color: 0xd05828 }), n);
  const netMesh = new THREE.InstancedMesh(
    netGeo,
    new THREE.MeshBasicMaterial({ color: 0xf2f2e8, wireframe: true, transparent: true, opacity: 0.55 }),
    n
  );
  const dummy = new THREE.Object3D();
  defs.forEach((d, i) => {
    dummy.position.set(d.xb - d.dir * 0.7, 1.7, d.z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poleMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(d.xb - d.dir * 0.7, 0.43, d.z);
    dummy.updateMatrix();
    padMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(d.xb + d.dir * 0.25, 3.30, d.z);
    dummy.updateMatrix();
    armMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(d.xb + d.dir * 1.27, 3.45, d.z);
    dummy.updateMatrix();
    frameMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(d.xb + d.dir * 1.30, 3.45, d.z);
    dummy.updateMatrix();
    boardMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(d.xb + d.dir * 1.62, 3.05, d.z);
    dummy.updateMatrix();
    rimMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(d.xb + d.dir * 1.62, 2.86, d.z);
    dummy.updateMatrix();
    netMesh.setMatrixAt(i, dummy.matrix);
  });
  [poleMesh, armMesh, frameMesh, boardMesh, padMesh, rimMesh, netMesh].forEach(m => {
    m.instanceMatrix.needsUpdate = true;
    trackGroup.add(m);
  });
  // 照片 04 北端草坪可见单双杠/肋木架及小型白色球门；南端排球场补白网（对照 14/17）
  const fitGroup = new THREE.Group(); fitGroup.name = '操场北草坪单双杠与南场排球网'; trackGroup.add(fitGroup);
  const barBlue = new THREE.MeshLambertMaterial({ color: 0x2379bd });
  const barYellow = new THREE.MeshLambertMaterial({ color: 0xdca82e });
  const goalWhite = new THREE.MeshLambertMaterial({ color: 0xebeee8 });
  [-22, -14, -6, 2, 10, 18].forEach((fz, idx) => {
    const mMat = idx % 3 === 2 ? barYellow : barBlue;
    const hBar = idx % 2 === 0 ? 2.25 : 1.75;
    [-1.1, 1.1].forEach(dz => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, hBar, 6), mMat);
      p.position.set(53.5, hBar / 2 + 0.1, fz + dz); fitGroup.add(p);
    });
    const topB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.26), goalWhite);
    topB.position.set(53.5, hBar + 0.1, fz); fitGroup.add(topB);
  });
  [27, -27].forEach(gz => {
    [-1.8, 1.8].forEach(dz => {
      const gp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.1, 6), goalWhite);
      gp.position.set(51.0, 1.15, gz + dz); fitGroup.add(gp);
    });
    const gb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.68), goalWhite);
    gb.position.set(51.0, 2.2, gz); fitGroup.add(gb);
  });
  // 南半圆排球网（对应 14/17 远景中的排球场白网）
  [[-44, -11.5], [-44, 10.5]].forEach(([vx, vz]) => {
    [-6.6, 6.6].forEach(dz => {
      const vp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.45, 6), barBlue);
      vp.position.set(vx, 1.32, vz + dz); fitGroup.add(vp);
    });
    const vband = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.10, 13.2), goalWhite);
    vband.position.set(vx, 2.42, vz); fitGroup.add(vband);
  });
}

/* 场上的篮球 */
{
  const balls = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.13, 7, 5),
    new THREE.MeshLambertMaterial({ color: 0xd2692f }),
    14
  );
  const bd = new THREE.Object3D();
  for (let i = 0; i < 14; i++) {
    const row = COURT_ROWS[i % COURT_ROWS.length];
    const col = COURT_COLS[(i * 3) % COURT_COLS.length];
    const lx = Math.min(row[0], row[1]) + 4 + Math.random() * 14;
    const lz = Math.min(col[0], col[1]) + 3 + Math.random() * 8;
    bd.position.set(lz, 0.23, -lx);
    bd.rotation.set(0, 0, 0);
    bd.updateMatrix();
    balls.setMatrixAt(i, bd.matrix);
  }
  balls.instanceMatrix.needsUpdate = true;
  scene.add(balls);
}

// 篮网采用实际网眼，供雨棚下和屋面球场共用。
function basketNet(){
  const map=makeTex(256,96,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.strokeStyle='#f9f8e8';c.lineWidth=2.2;
    for(let i=-8;i<=24;i++){
      c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16+64,h);
      c.moveTo(i*16,0);c.lineTo(i*16-64,h);c.stroke();
    }
    c.fillStyle='#f5f4e8';c.fillRect(0,0,w,3);
  });
  const geo=new THREE.CylinderGeometry(.22,.136,.405,16,1,true);
  const mat=new THREE.MeshLambertMaterial({map,alphaTest:.32,side:THREE.DoubleSide});
  return {geo,mat};
}
const courtNet=basketNet();
