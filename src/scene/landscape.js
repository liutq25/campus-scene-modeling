/* ==========================================================
   围栏与绿篱
   ========================================================== */
const chainTex = makeTex(64, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = 'rgba(47,95,74,0.92)';
  g.lineWidth = 1.6;
  for (let i = -h; i < w + h; i += 7) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke();
    g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke();
  }
}, [10, 2]);
const chainMat = new THREE.MeshLambertMaterial({
  map: chainTex,
  transparent: true,
  alphaTest: 0.25,
  side: THREE.DoubleSide
});
const postGeo = new THREE.BoxGeometry(0.12, 2.4, 0.12);
const postMat = new THREE.MeshLambertMaterial({ color: 0x2f6b4f });

function addFence(x1, z1, x2, z2, h) {
  const dx = x2 - x1, dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const yaw = -Math.atan2(dz, dx);
  const midX = (x1 + x2) / 2, midZ = (z1 + z2) / 2;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, h), chainMat);
  panel.position.set(midX, h / 2, midZ);
  panel.rotation.y = yaw;
  scene.add(panel);
  const railGeo = new THREE.BoxGeometry(len, 0.06, 0.06);
  [h - 0.06, 0.06].forEach(y => {
    const rail = new THREE.Mesh(railGeo, postMat);
    rail.position.set(midX, y, midZ);
    rail.rotation.y = yaw;
    scene.add(rail);
  });
  const count = Math.max(2, Math.round(len / 6));
  const posts = new THREE.InstancedMesh(postGeo, postMat, count + 1);
  const d = new THREE.Object3D();
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    d.position.set(x1 + dx * t, 1.2, z1 + dz * t);
    d.rotation.set(0, yaw, 0);
    d.scale.set(1, h / 2.4, 1);
    d.updateMatrix();
    posts.setMatrixAt(i, d.matrix);
  }
  posts.instanceMatrix.needsUpdate = true;
  scene.add(posts);
}
// 东侧为林坡与教学楼，原占入林坡的三段简化球场围栏取消。

/* 绿篱 */
{
  const hedgeMat = new THREE.MeshLambertMaterial({ color: 0x3f6a35 });
  const hedgeGeo = new THREE.BoxGeometry(1, 0.75, 0.8);
  const spots = [];
  // 第一段在延伸后的夹层廊口上方。只将占入通道的西端缩到既有楼外墙边。
  spots.push([-151.5, 36.5, 7, 0]);
  // 场角在红跑道和直梯之间，旧标高绿篱仅保留在西侧实土上，止于楼边 x=-137。
  spots.push([-140.5,36.5,7,0]);
  for (let i = 0; i < 4; i++) spots.push([-154 + i * 16, -80, 12, 0]);
  spots.push([-168, -12, 0.8, 10]);
  // 下沉场地内部不放原来占位的绿篱。
  spots.forEach(sp => {
    const m = new THREE.Mesh(hedgeGeo, hedgeMat);
    m.scale.set(sp[2], 1, sp[3] ? sp[3] / 0.8 : 1);
    m.position.set(sp[0], 0.37, sp[1]);
    scene.add(m);
  });
}

/* ==========================================================
   东侧连续林坡：山脚贴近礼台后缘，并绕开弧形教学楼的院落。
   ========================================================== */
const FOREST_EDGE = [
  [-225, 140], [-170, 120], [-130, 112], [-100, 107], [-80, 104],
  [-60, 86], [-43, 78], [-22, 73], [-5, 72], [15, 75], [27, 85],
  [33, 128], [45, 133], [60, 136], [80, 134], [96, 128],
  [110, 145], [145, 150], [190, 161], [235, 177], [285, 198]
];
function forestEdgeX(z) {
  if (z <= FOREST_EDGE[0][0]) return FOREST_EDGE[0][1];
  for (let i = 1; i < FOREST_EDGE.length; i++) {
    const a = FOREST_EDGE[i - 1], b = FOREST_EDGE[i];
    if (z <= b[0]) return THREE.MathUtils.lerp(a[1], b[1], (z - a[0]) / (b[0] - a[0]));
  }
  return FOREST_EDGE[FOREST_EDGE.length - 1][1];
}
function forestHeight(x, z) {
  const d = x - forestEdgeX(z);
  if (d < 0) return 0;
  const fade = 1 - Math.exp(-d / 24);
  const rolling = 4.2 * Math.sin(x * 0.035 + z * 0.014)
    + 2.6 * Math.sin(z * 0.044 - x * 0.021) + 1.2 * Math.sin(x * 0.10 + z * 0.085);
  const ridge = 16 * Math.exp(-((x - 224) ** 2 / 15000 + (z + 35) ** 2 / 34000))
    + 10 * Math.exp(-((x - 315) ** 2 / 24000 + (z - 170) ** 2 / 18000));
  // 操场实拍中左后方山脊高于教学楼；只抬远侧山脊，山脚及楼旁标高仍连续。
  const distantPeak=27*Math.exp(-((x-205)**2/9000+(z+15)**2/23000));
  return 0.6 + 30 * (1 - Math.exp(-d / 58)) + fade * (ridge + rolling + distantPeak);
}
{
  const group = new THREE.Group();
  group.name = '礼台后侧连续山林';
  group.userData.edge = FOREST_EDGE;
  scene.add(group);
  const z0 = -225, z1 = 285, zSteps = 170, dSteps = 70, depth = 350;
  const vertices = [], colors = [], uvs = [], index = [];
  const groundColor = new THREE.Color();
  for (let iz = 0; iz <= zSteps; iz++) {
    const z = z0 + (z1 - z0) * iz / zSteps, edge = forestEdgeX(z);
    for (let ix = 0; ix <= dSteps; ix++) {
      const x = edge + depth * ix / dSteps, y = forestHeight(x, z);
      vertices.push(x, y, z); uvs.push(x / 48, z / 48);
      const light = 0.04 * Math.sin(x * 0.11 + z * 0.07) + 0.025 * Math.cos(z * 0.15);
      groundColor.setHex(0x284121).offsetHSL(0, 0.04, light * 0.7);
      colors.push(groundColor.r, groundColor.g, groundColor.b);
      if (iz < zSteps && ix < dSteps) {
        const a = iz * (dSteps + 1) + ix, b = a + dSteps + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  // 与坡面共用边界顶点，四周封壁并封底，组成闭合实体。
  const topVertexCount = vertices.length / 3, topIndexCount = index.length, baseY = -2;
  const boundary = [];
  for (let iz = 0; iz <= zSteps; iz++) boundary.push(iz * (dSteps + 1));
  for (let ix = 1; ix <= dSteps; ix++) boundary.push(zSteps * (dSteps + 1) + ix);
  for (let iz = zSteps - 1; iz >= 0; iz--) boundary.push(iz * (dSteps + 1) + dSteps);
  for (let ix = dSteps - 1; ix > 0; ix--) boundary.push(ix);
  const baseContour = [];
  boundary.forEach(top => {
    const x = vertices[top * 3], z = vertices[top * 3 + 2];
    vertices.push(x, baseY, z); uvs.push(x / 48, z / 48);
    const color = new THREE.Color(0x65523a); colors.push(color.r, color.g, color.b);
    baseContour.push(new THREE.Vector2(x, z));
  });
  boundary.forEach((top, i) => {
    const j = (i + 1) % boundary.length, next = boundary[j], bottom = topVertexCount + i, nextBottom = topVertexCount + j;
    index.push(top, bottom, next, next, bottom, nextBottom);
  });
  const wallIndexCount = index.length - topIndexCount;
  const capTriangles = THREE.ShapeUtils.triangulateShape(baseContour, []);
  capTriangles.forEach(triangle => {
    const [a,b,c] = triangle.map(i => topVertexCount + i);
    const ax=vertices[a*3],az=vertices[a*3+2],bx=vertices[b*3],bz=vertices[b*3+2],cx=vertices[c*3],cz=vertices[c*3+2];
    const normalY = (bz-az)*(cx-ax)-(bx-ax)*(cz-az);
    if (normalY < 0) index.push(a,b,c); else index.push(a,c,b);
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index); geometry.computeVertexNormals();
  geometry.clearGroups();
  geometry.addGroup(0, topIndexCount, 0);
  geometry.addGroup(topIndexCount, index.length - topIndexCount, 1);
  const forestFloorTex = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#334d29'; g.fillRect(0, 0, w, h);
    let fs = 41923; const fr = () => { fs = (Math.imul(fs, 1664525) + 1013904223) >>> 0; return fs / 4294967296; };
    for (let i = 0; i < 2200; i++) {
      g.fillStyle = ['#1f3619', '#2b4522', '#3d5a2e', '#4b5539', '#253d1e'][i % 5];
      g.beginPath(); g.ellipse(fr() * w, fr() * h, 2 + fr() * 7, 2 + fr() * 6, fr() * 3.14, 0, Math.PI * 2); g.fill();
    }
  }, [1, 1]);
  forestFloorTex.wrapS = forestFloorTex.wrapT = THREE.RepeatWrapping;
  const terrain = new THREE.Mesh(geometry, [new THREE.MeshLambertMaterial({ map: forestFloorTex, vertexColors: true }),
    new THREE.MeshLambertMaterial({ color: 0x574834 })]);
  terrain.name = '沿礼台与楼体退让的连续林坡';
  terrain.userData.solid = { closed: true, baseY, topVertexCount, topIndexCount,
    wallIndexCount, bottomIndexCount: index.length - topIndexCount - wallIndexCount };
  group.add(terrain);

  // 灰色窄路沿山脚经过礼台背面，低矮挡土墙界定场地与山坡。
  const pathV = [], pathI = [], wallV = [], wallI = [];
  for (let i = 0; i <= 46; i++) {
    const z = -65 + i * 2, edge = forestEdgeX(z);
    pathV.push(edge - 4.3, 0.06, z, edge - 1.7, 0.06, z);
    wallV.push(edge - 0.28, 0.02, z, edge - 0.28, 0.88, z);
    if (i < 46) {
      const j = i * 2;
      pathI.push(j, j + 2, j + 1, j + 1, j + 2, j + 3);
      wallI.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
    }
  }
  function ribbon(name, positions, indices, color, doubleSide) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, side: doubleSide ? THREE.DoubleSide : THREE.FrontSide }));
    m.name = name; group.add(m);
  }
  ribbon('礼台背面沿山窄路', pathV, pathI, 0xb8b6a5, false);
  const retaining = new THREE.Group(); retaining.name = '礼台后缘实体挡土墙'; group.add(retaining);
  const retainingMat = new THREE.MeshLambertMaterial({ color: 0xbbb7a4 });
  for (let i = 0; i < wallV.length / 6 - 1; i++) {
    const a = new THREE.Vector3(wallV[i*6], 0.45, wallV[i*6+2]);
    const b = new THREE.Vector3(wallV[(i+1)*6], 0.45, wallV[(i+1)*6+2]);
    const length = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
    const wall = campusBox(retaining, '沿山实体挡墙分段', mid.x, 0.45, mid.z, 0.34, 0.86, length+0.025, retainingMat);
    wall.rotation.y = Math.atan2(b.x-a.x,b.z-a.z);
  }
  batchStaticBoxes(retaining);

  // 单独固定的随机种子保证山林疏密稳定，不改变原有人物、球场等对象。
  let seed = 781631;
  const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const points = [];
  for (let z = -193; z <= 214; z += 6.1) {
    for (let d = 3.8; d <= 213; d += 6.2) {
      const zz = z + (rand() - 0.5) * 3.2;
      const x = forestEdgeX(zz) + d + (rand() - 0.5) * 2.8;
      const s = 3.2 + rand() * 1.8;
      const margin = s * 1.6;
      const buildings = [[67, 33.2, 125.2, 86.8], [98, -90, 124, -74], [117, 99, 139, 117]];
      const overBuilding = buildings.some(([x0, z0, x1, z1]) =>
        Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - zz, 0, zz - z1)) < margin);
      if (!overBuilding) points.push([x, zz, s]);
    }
  }
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat, points.length);
  const shoulders = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat, points.length);
  canopy.name = '连续林坡密集主树冠'; shoulders.name = '连续林坡错落次树冠';
  const palette = [0x264720, 0x315426, 0x3c612c, 0x496f32, 0x1f3d1c, 0x547938, 0x355828, 0x2b4c22];
  const dummy = new THREE.Object3D(), color = new THREE.Color();
  points.forEach(([x, z, s], i) => {
    const ground = forestHeight(x, z), sy = s * (0.76 + rand() * 0.24);
    const edgeBoost = x - forestEdgeX(z) > 10 ? 1.24 : 1.04;
    dummy.position.set(x, ground + sy * 0.72, z);
    dummy.scale.set(s * 1.18 * edgeBoost, sy * 1.06, s * (1.02 + rand() * 0.16) * edgeBoost);
    dummy.rotation.set(rand() * 0.12, rand() * Math.PI, rand() * 0.12); dummy.updateMatrix();
    canopy.setMatrixAt(i, dummy.matrix);
    color.setHex(palette[Math.floor(rand() * palette.length)]).offsetHSL((rand() - 0.5) * 0.025, 0.03, (rand() - 0.5) * 0.035);
    canopy.setColorAt(i, color);
    dummy.position.set(x + s * 0.43, ground + sy * 0.40, z - s * 0.36);
    dummy.scale.set(s * 0.88 * edgeBoost, sy * 0.78, s * 0.90 * edgeBoost); dummy.updateMatrix();
    shoulders.setMatrixAt(i, dummy.matrix);
    color.offsetHSL(0, 0, -0.04); shoulders.setColorAt(i, color);
  });
  [canopy, shoulders].forEach(m => {
    m.userData.noCastShadow = true;
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; group.add(m);
  });
  // 少量山脚露石，密林中不再铺大片规则圆斑。
  const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshLambertMaterial({ color: 0x8c917b, flatShading: true }), 16);
  rocks.name = '林坡山脚零星露石';
  for (let i = 0; i < 16; i++) {
    const z = -95 + rand() * 126, x = forestEdgeX(z) + 1.4 + rand() * 5;
    const s = 0.6 + rand() * 0.7;
    dummy.position.set(x, forestHeight(x, z) + s * 0.15, z);
    dummy.scale.set(s * 1.3, s * 0.5, s); dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.updateMatrix(); rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true; group.add(rocks);
}

/* 高压输电塔 */
{
  const H = 42, baseW = 5.0, topW = 1.2;
  const levels = 7;
  const pts = [];
  const halfAt = y => baseW + (topW - baseW) * (y / H);
  const corners = (y) => {
    const hw = halfAt(y);
    return [[-hw, y, -hw], [hw, y, -hw], [hw, y, hw], [-hw, y, hw]];
  };
  for (let l = 0; l < levels; l++) {
    const y0 = H * l / levels, y1 = H * (l + 1) / levels;
    const c0 = corners(y0), c1 = corners(y1);
    for (let k = 0; k < 4; k++) {
      const a = c0[k], b = c1[k];
      pts.push(new THREE.Vector3(a[0], a[1], a[2]), new THREE.Vector3(b[0], b[1], b[2]));
      const c = c0[(k + 1) % 4];
      pts.push(new THREE.Vector3(a[0], a[1], a[2]), new THREE.Vector3(c[0], c[1], c[2]));
      const b2 = c1[(k + 1) % 4];
      pts.push(new THREE.Vector3(a[0], a[1], a[2]), new THREE.Vector3(b2[0], b2[1], b2[2]));
    }
  }
  [0.68, 0.80, 0.92].forEach(f => {
    const y = H * f;
    const hw = halfAt(y);
    for (let s = 0; s < 2; s++) {
      const dir = s === 0 ? -1 : 1;
      const tip = hw + 4.5;
      pts.push(new THREE.Vector3(dir * hw, y, 0), new THREE.Vector3(dir * tip, y, 0));
      pts.push(new THREE.Vector3(dir * tip, y, 0), new THREE.Vector3(dir * tip, y - 1.6, 0));
    }
  });
  pts.push(new THREE.Vector3(0, H, 0), new THREE.Vector3(0, H + 4, 0));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color: 0x3f4a55 });
  const pylon = new THREE.LineSegments(geo, mat);
  pylon.name = '山脊高压输电塔';
  pylon.position.set(149, forestHeight(149, -165), -165);
  scene.add(pylon);
}

/* ---------- 白云 ---------- */
{
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const cloudGeo = new THREE.SphereGeometry(1, 8, 6);
  const clouds = [
    [-180, 210, -520, 70, 16, 36],
    [140, 230, -560, 90, 20, 42],
    [360, 200, -380, 60, 14, 30],
    [-320, 190, 300, 80, 18, 38],
    [220, 210, 420, 70, 16, 34]
  ];
  clouds.forEach(c => {
    const grp = new THREE.Group();
    grp.name='远空体积云占位';
    if(!/(?:\?|&)appearance=original(?:&|$)/.test(location.search||''))return;
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set((i - 1) * c[3] * 0.45, Math.random() * 6, Math.random() * 12 - 6);
      m.scale.set(c[3] * (0.55 + Math.random() * 0.3), c[4], c[5]);
      grp.add(m);
    }
    grp.position.set(c[0], c[1], c[2]);
    scene.add(grp);
  });
}

/* 太阳光晕 */
{
  const sunTex = makeTex(256, 256, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    grd.addColorStop(0, 'rgba(255,252,235,0.95)');
    grd.addColorStop(0.18, 'rgba(255,243,205,0.65)');
    grd.addColorStop(0.45, 'rgba(255,235,180,0.22)');
    grd.addColorStop(1, 'rgba(255,235,180,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  });
  const sm = new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false, opacity: 0.85 });
  const sunSprite = new THREE.Sprite(sm);
  sunSprite.position.set(560, 480, 520);
  sunSprite.scale.set(260, 260, 1);
  scene.add(sunSprite);
}

/* 风雨操场屋顶围网、篮球架与足球门；礼台旁教学楼的屋面设备。 */
{
  const group = new THREE.Group(); group.name = '屋顶球场与教学楼屋面设备'; scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xe7ece6 });
  const blue = new THREE.MeshLambertMaterial({ color: 0x4b879e });
  const metal = new THREE.MeshLambertMaterial({ color: 0xb8c6c0 });
  const red = new THREE.MeshLambertMaterial({ color: 0xb55b42 });
  const darkFrame=new THREE.MeshLambertMaterial({color:0x414c47});
  const floorY = WF.h + 0.52;
  const netTex = makeTex(128, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#323e35'; g.lineWidth = .74;
    for (let x = 0; x <= w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, [6, 1]);
  const netMat = new THREE.MeshLambertMaterial({ map: netTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
  const [[a,b],[c,d0]]=FIELD_PLAN.roofShelters;
  [[WF.x0 - 2, WF.z0 - 2, WF.northStairX-1.24, WF.z0 - 2],
   [WF.northStairX+1.24,WF.z0-2,WF.x1+2,WF.z0-2],
   [WF.x0 - 2, WF.z1 + 2, WF.roofStairX-1.53, WF.z1 + 2],
   [WF.x0-2,WF.z0-2,WF.x0-2,c],[WF.x0-2,d0,WF.x0-2,a],[WF.x0-2,b,WF.x0-2,WF.z1+2],
   [WF.x1 + 2, WF.z0 - 2, WF.x1 + 2, WF.z1 + 2]].forEach(([x0, z0, x1, z1]) => {
    const len = Math.hypot(x1 - x0, z1 - z0), yaw = -Math.atan2(z1 - z0, x1 - x0);
    const height=4.65;
    const net=netMat.clone();net.map=netTex.clone();net.map.repeat.set(len/1.83,height/.90);net.map.center.set(.5,.5);net.map.rotation=Math.PI/4;net.map.needsUpdate=true;
    net.opacity=.49;net.alphaTest=.019;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(len,height),net);
    panel.position.set((x0 + x1) / 2, floorY + height*.5, (z0 + z1) / 2); panel.rotation.y = yaw;
    panel.name = '屋顶球场通透围网'; group.add(panel);
    const count = Math.ceil(len / 5);
    for (let i = 0; i <= count; i++) campusBox(group, '', x0 + (x1 - x0) * i / count,
      floorY + height*.5, z0 + (z1 - z0) * i / count, 0.08, height, 0.08, darkFrame);
    campusBeam(group, '屋顶围网水平压杆', [x0, floorY + height, z0], [x1, floorY + height, z1], 0.06, darkFrame);
  });
  const backboard=new THREE.MeshLambertMaterial({color:0x95cfcf,transparent:true,opacity:.36,depthWrite:false});
  const frameTurquoise=new THREE.MeshLambertMaterial({color:0x268fa1});
  for(const c of FIELD_PLAN.roofBasket){
    for(const sign of [-1,1]){
      const z=c.z+sign*c.d/2;
      campusBox(group,'屋顶篮球架立柱',c.x,floorY+1.50,z+sign*.69,.16,3.0,.16,frameTurquoise);
      const zBoard=z-sign*1.20;
      campusBeam(group,'屋顶篮架斜臂',[c.x,floorY+2.70,z+sign*.69],[c.x,floorY+3.23,z-sign*.06],.156,frameTurquoise);
      campusBox(group,'屋顶篮球架横臂',c.x,floorY+3.23,z-sign*.62,.154,.15,1.16,frameTurquoise);
      campusBox(group,'屋顶篮球板',c.x,floorY+3.45,zBoard,1.80,1.05,.03,backboard);
      for(const h of [2.93,3.97])campusBox(group,'屋顶球板边框',c.x,floorY+h,zBoard,1.82,.049,.065,frameTurquoise);
      for(const s of [-1,1]){
        campusBox(group,'屋顶球板竖边',c.x+s*.88,floorY+3.45,zBoard,.049,1.05,.066,frameTurquoise);
        campusBeam(group,'篮球板背面斜撑',[c.x+s*.79,floorY+3.9,zBoard],[c.x,floorY+3.27,z-sign*.04],.031,frameTurquoise);
      }
      for(const d of [-1,1]){
        campusBox(group,'屋顶篮板投篮框横边',c.x,floorY+3.265+.212*d,zBoard-.022*sign,.60,.039,.022,white);
        campusBox(group,'屋顶篮板投篮框竖边',c.x+d*.28,floorY+3.265,zBoard-.022*sign,.039,.45,.022,white);
      }
      campusBox(group,'屋顶篮圈底座',c.x,floorY+3.038,zBoard-.087*sign,.15,.054,.188,red);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.226,.018,7,24),red);
      rim.rotation.x=Math.PI/2;rim.position.set(c.x,floorY+3.05,z-sign*1.575);rim.name='屋顶红色篮圈';group.add(rim);
      const net=new THREE.Mesh(courtNet.geo,courtNet.mat);
      net.name='屋顶网眼篮网';net.position.copy(rim.position);net.position.y-=.209;group.add(net);
    }
  }
  for(const x of [-56,-72,-88]){
    const a=FIELD_PLAN.roofBasket[0].z+14+.69,b=FIELD_PLAN.roofBasket[1].z-14-.69;
    campusBox(group,'屋顶共用篮架联结',x,floorY+2.64,(a+b)/2,.16,.27,b-a+.12,frameTurquoise);
  }
  const P=FIELD_PLAN.roofPitch;
  for(const sign of [-1,1]){
    const z=P.z+sign*P.depth/2;
    for(const dx of [-3,3]){
      campusBox(group,'屋顶足球门立柱',P.x+dx,floorY+1.1,z,.10,2.2,.10,white);
      campusBeam(group,'屋顶球门支撑',[P.x+dx,floorY+2.18,z],[P.x+dx,floorY,z+sign*1.1],.065,white);
    }
    campusBox(group,'屋顶足球门横梁',P.x,floorY+2.2,z,6.1,.10,.10,white);
    const net=new THREE.Mesh(new THREE.PlaneGeometry(6,2.2),netMat);
    net.position.set(P.x,floorY+1.1,z+sign*.5);net.rotation.x=-sign*.42;net.name='屋顶球门网';group.add(net);
  }
  // 正面实拍为蓝色坡檐，移除旧航拍估算的南翼屋顶格架。
  const B = EAST_SCHOOL;
  [96, 100].forEach(x => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.3, 10), metal);
    tank.position.set(x, B.baseY + B.height + 2.10, 38); group.add(tank);
  });
  batchStaticBoxes(group);
}

/* 西侧长楼与远处城市补充：白色层间框架、深色阳台凹槽与屋顶设备。 */
{
  const group = new THREE.Group(); group.name = '西侧及远处楼群细节'; scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xe5e4dc });
  const red = new THREE.MeshLambertMaterial({ color: 0xab5947 });
  const dark = new THREE.MeshLambertMaterial({ color: 0x657679 });
  const gray = new THREE.MeshLambertMaterial({ color: 0x9ca29b });
  campusBox(group, '西侧长楼红色屋顶线', -146, 30.35, 25, 18.6, 0.42, 138.6, red);
  // 西楼墙面起于 z=-30.20，z=-40 的旧装饰条会从馆侧通往跑道的路面上方悬下。
  // 9.mp4 58.00、15.mp4 12.97 的弯道与画墙之间连通，保持原楼体及其余柱距。
  for (let z = -27; z <= 90; z += 13) {
    campusBox(group, '西侧长楼竖向外廊柱', -136.65, 15, z, 0.3, 30, 0.3, white);
  }
  [-32, -6, 20, 46, 72].forEach(z => {
    campusBox(group, '西侧长楼屋顶机房', -146, 31.6, z, 8, 2.6, 5, white);
    campusBox(group, '', -146, 33.0, z, 8.6, 0.18, 5.6, gray);
  });
  // 已有远景体量上补出框架与阳台，位置沿用原校园布局。
  [0, 1, 2, 3, 6, 7, 8, 9, 11].forEach(idx => {
    const c = cityData[idx], [x, z, w, d, h] = c;
    const faceZ = z - d / 2 - 0.05;
    [-0.36, 0, 0.36].forEach(t => {
      campusBox(group, '远景楼竖向深色窗槽', x + w * t, h / 2, faceZ, w * 0.15, h - 1, 0.10, dark);
      campusBox(group, '远景楼白色竖框', x + w * t - w * 0.09, h / 2, faceZ - 0.06, 0.28, h, 0.12, white);
    });
    const floors = Math.floor(h / 3.4);
    for (let f = 1; f < floors; f++) campusBox(group, '远景楼阳台楼板线', x,
      f * h / floors, faceZ - 0.10, w + 0.35, 0.14, 0.24, white);
    campusBox(group, '远景楼屋顶设备间', x, h + 1.1, z, w * 0.32, 2.2, d * 0.35, gray);
  });
  batchStaticBoxes(group);
}
