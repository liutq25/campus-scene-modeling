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

/* ==========================================================
   东侧连续林坡：山脚贴近礼台后缘，并绕开弧形教学楼的院落。
   ========================================================== */
const FOREST_EDGE = [
  [-348,117],[-310,112],[-278,110],[-245,58],[-229,4],[-225,-4],[-240,14],[-223,64],[-217,88],[-210,139],[-192,141],[-162,148],[-146,149],[-140,147],[-135,122],
  [-128,113],[-115,106],[-99,99],[-84,94],[-78,81],[-74,63],[-56,58],[-44,60],[-21,64],
  [-5,64],[8,71],[13,78],[18,79],[26,81],[30,106],[33,122],[42,127],[64,125],[78,121],
  [85,98],[91,79],[107,61],[117,57],[130,59],[156,60],[179,61],[210,60],
  [222,73],[243,105],[261,146],[276,163],[302,164],[342,151],[380,140],[425,163]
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
  let d = x - forestEdgeX(z);
  if (d < 0) return 0;
  if(z< -180){
    // 山脊转向北侧时按最近坡脚的距离抬升，避免仅按东西方向计算而出现峭壁。
    for(let i=1;i<FOREST_EDGE.length;i++){
      const [az,ax]=FOREST_EDGE[i-1],[bz,bx]=FOREST_EDGE[i];
      if(az> -150)break;
      const u=bx-ax,v=bz-az,s=THREE.MathUtils.clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v),0,1);
      d=Math.min(d,Math.hypot(x-ax-u*s,z-az-v*s));
    }
  }
  const fade = 1 - Math.exp(-d / 24);
  const rolling = 4.2 * Math.sin(x * 0.035 + z * 0.014)
    + 2.6 * Math.sin(z * 0.044 - x * 0.021) + 1.2 * Math.sin(x * 0.10 + z * 0.085);
  const ridge = 16 * Math.exp(-((x - 224) ** 2 / 15000 + (z + 35) ** 2 / 34000))
    + 10 * Math.exp(-((x - 315) ** 2 / 24000 + (z - 170) ** 2 / 18000));
  // 操场实拍中左后方山脊高于教学楼；只抬远侧山脊，山脚及楼旁标高仍连续。
  const distantPeak=27*Math.exp(-((x-205)**2/9000+(z+15)**2/23000))
    +18*Math.exp(-((x-191)**2/3200+(z+123)**2/2400))
    +19*Math.exp(-((x-157)**2/1300+(z-31)**2/3200));
  return 0.6 + 30 * (1 - Math.exp(-d / 58)) + fade * (ridge + rolling + distantPeak);
}
{
  const group = new THREE.Group();
  group.name = '礼台后侧连续山林';
  group.userData.edge = FOREST_EDGE;
  scene.add(group);
  const z0=-348,z1=425,zSteps=258,dSteps=70,depth=350;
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
  const bottomByTop=new Map();
  boundary.forEach(top => {
    const x = vertices[top * 3], z = vertices[top * 3 + 2];
    vertices.push(x, baseY, z); uvs.push(x / 48, z / 48);
    const color = new THREE.Color(0x65523a); colors.push(color.r, color.g, color.b);
    bottomByTop.set(top,topVertexCount+bottomByTop.size);
  });
  boundary.forEach((top, i) => {
    const j = (i + 1) % boundary.length, next = boundary[j], bottom = topVertexCount + i, nextBottom = topVertexCount + j;
    index.push(top, bottom, next, next, bottom, nextBottom);
  });
  const wallIndexCount = index.length - topIndexCount;
  // 每行的两端同 Z 且宽度相等，直接跨行封底。边界上连续共线的点保持独立，
  // 避免多边形三角剖分在几百个共线采样点上生成近零面积的反向三角形。
  const bottom=(iz,ix)=>bottomByTop.get(iz*(dSteps+1)+ix);
  for(let iz=0;iz<zSteps;iz++){
    const a=bottom(iz,0),b=bottom(iz,dSteps),c=bottom(iz+1,0),d=bottom(iz+1,dSteps);
    if(iz===0){
      for(let j=0;j<dSteps;j++)index.push(bottom(0,j),bottom(0,j+1),c);
    }else index.push(a,b,c);
    if(iz===zSteps-1){
      for(let j=0;j<dSteps;j++)index.push(bottom(zSteps,j),b,bottom(zSteps,j+1));
    }else index.push(b,d,c);
  }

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

  // 1 号片 00:54–60、2 号片 00:57。高一背后的小山脊向西延伸，留下弯路和转翼后的停车坪。
  const northToe=[[-29,-194],[-18,-180],[-3,-167],[12,-165],[45,-171],[71,-175],[82,-184],[92,-204],[111,-212]];
  const spurTop=new THREE.CatmullRomCurve3(northToe.map(([x,z])=>new THREE.Vector3(x,0,z)));
  function northPoint(t,u){
    const v=spurTop.getPoint(t),deep=(46+14*Math.sin(Math.PI*t))*u;
    const rise=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.91)*Math.min(1,t*7,(1-t)*10);
    const h=.035+rise*(14+7*Math.cos(t*4.2)+2.1*Math.sin(v.x*.22+u*3.3)+3.7*Math.cos(t*15-u*2));
    return [v.x,h,v.z-deep];
  }
  const spurPositions=[],spurUv=[],spurIndices=[];
  for(let a=0;a<=64;a++)for(let b=0;b<=18;b++){
    const [x,h,z]=northPoint(a/64,b/18);
    spurPositions.push(x,h,z);spurUv.push(x/9,z/9);
    if(a<64&&b<18){
      const p=a*19+b;
      spurIndices.push(p,p+19,p+1,p+1,p+19,p+20);
    }
  }
  const spurGeo=new THREE.BufferGeometry();
  spurGeo.setAttribute('position',new THREE.Float32BufferAttribute(spurPositions,3));
  spurGeo.setAttribute('uv',new THREE.Float32BufferAttribute(spurUv,2));
  spurGeo.setIndex(spurIndices);spurGeo.computeVertexNormals();
  const spur=new THREE.Mesh(spurGeo,new THREE.MeshLambertMaterial({map:forestFloorTex,color:0x90a27b}));
  spur.name='高一楼背面林坡';group.add(spur);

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
  for (let z=-340;z<=417;z+=z>248||z< -215?10.8:6.25) {
    for (let d=3.8;d<=(z>240||z< -215?192:289);d+=d>145?9.4:6.22) {
      const zz = z + (rand() - 0.5) * 5.65;
      const x = forestEdgeX(zz) + d + (rand() - 0.5) * 4.6;
      const s = (2.87+rand()*2.77)*(d>145?1.45:1);
      const margin = s * 1.6;
      const buildings = [[54,33,119,80],[80,-202,139,-133],[76,-114,91,-83],[-58,120,53,212]];
      const overBuilding = buildings.some(([x0, z0, x1, z1]) =>
        Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - zz, 0, zz - z1)) < margin);
      if (!overBuilding) points.push([x, zz, s]);
    }
  }
  for(let a=0;a<26;a++)for(let b=0;b<11;b++){
    const t=(a+.5+.62*(rand()-.5))/26,u=(b+.54+.5*(rand()-.5))/11;
    const [x,h,z]=northPoint(t,u);
    if((z< -192&&x< -19)||(z< -215&&x< -5))continue;
    points.push([x,z,2.76+rand()*2.32,h]);
  }
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const canopy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat, points.length);
  const shoulders = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat, points.length);
  canopy.name = '连续林坡密集主树冠'; shoulders.name = '连续林坡错落次树冠';
  const palette = [0x335342, 0x375c47, 0x426547, 0x5e7b44, 0x355639, 0x67783e, 0x4b633e, 0x40573d];
  const dummy = new THREE.Object3D(), color = new THREE.Color();
  points.forEach(([x, z, s,localY], i) => {
    const ground = localY??forestHeight(x, z), sy = s * (0.70 + rand() * 0.58);
    const edgeBoost = x - forestEdgeX(z) > 10 ? 1.24 : 1.04;
    dummy.position.set(x, ground + sy * 0.72, z);
    dummy.scale.set(s * 1.18 * edgeBoost, sy * 1.06, s * (1.02 + rand() * 0.16) * edgeBoost);
    dummy.rotation.set(rand() * 0.12, rand() * Math.PI, rand() * 0.12); dummy.updateMatrix();
    canopy.setMatrixAt(i, dummy.matrix);
    const clump=Math.sin(x*.067+z*.079)*Math.cos(z*.025)+.56*Math.cos(x*.122-z*.014);
    const haze=THREE.MathUtils.smoothstep(x,96,294);
    color.setHex(palette[Math.floor(rand()*palette.length)]).offsetHSL(.026*clump,0,(rand()-.5)*.055+.043*clump);
    color.lerp(new THREE.Color(0x8ea4aa),.37*haze);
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
  pylon.position.set(69, forestHeight(69,-228), -228);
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
  // 菱形铁丝网按实长平铺。所有外网和门扇共用一张图，避免长边拉伸、边角错位。
  const wireTex=makeTex(256,128,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.strokeStyle='#1c2824';g.lineWidth=1.02;
    g.beginPath();
    for(let x=-h;x<=w+h;x+=16){
      g.moveTo(x,0);g.lineTo(x+h,h);g.moveTo(x,0);g.lineTo(x-h,h);
    }
    g.stroke();
  },[1,1]);
  const wireNet=new THREE.MeshLambertMaterial({map:wireTex,side:THREE.DoubleSide,transparent:true,opacity:.66,alphaTest:.008,depthWrite:false});
  const [[a,b],[c,d0]]=FIELD_PLAN.roofShelters;
  [[WF.x0 - 2, WF.z0 - 2, WF.northStairX-1.24, WF.z0 - 2],
   [WF.northStairX+1.24,WF.z0-2,WF.x1+2,WF.z0-2],
   [WF.x0 - 2, WF.z1 + 2, WF.roofStairX-1.53, WF.z1 + 2],
   [WF.x0-2,WF.z0-2,WF.x0-2,c],[WF.x0-2,d0,WF.x0-2,a],[WF.x0-2,b,WF.x0-2,WF.z1+2],
   [WF.x1 + 2, WF.z0 - 2, WF.x1 + 2, WF.z1 + 2]].forEach(([x0, z0, x1, z1]) => {
    const len=Math.hypot(x1-x0,z1-z0),height=4.65;
    chainLink('屋顶球场通透围网',[x0,z0],[x1,z1],0,height);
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
  const goalMat=netMat.clone();goalMat.alphaTest=.01;goalMat.depthWrite=false;
  function goalNet(w,h){
    const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/11.38,uv.getY(i)*h/.948);
    return new THREE.Mesh(geo,goalMat);
  }
  for(const sign of [-1,1]){
    const z=P.z+sign*P.depth/2;
    for(const dx of [-3,3]){
      campusBox(group,'屋顶足球门立柱',P.x+dx,floorY+1.1,z,.10,2.2,.10,white);
      campusBeam(group,'屋顶球门支撑',[P.x+dx,floorY+2.18,z],[P.x+dx,floorY,z+sign*1.1],.065,white);
    }
    campusBox(group,'屋顶足球门横梁',P.x,floorY+2.2,z,6.1,.10,.10,white);
    const net=goalNet(6,Math.hypot(2.18,1.10));
    net.position.set(P.x,floorY+1.1,z+sign*.55);net.rotation.x=-sign*Math.atan2(1.1,2.18);net.name='屋顶球门网';group.add(net);
  }
  const T=FIELD_PLAN.roofTennis;
  for(const s of [-1,1])campusBox(group,'屋顶网球场网柱',T.x,floorY+.54,T.z+s*6.4,.09,1.08,.09,metal);
  const tennisNet=new THREE.Mesh(new THREE.PlaneGeometry(12.8,.97),netMat);
  tennisNet.position.set(T.x,floorY+.49,T.z);tennisNet.rotation.y=Math.PI/2;tennisNet.name='屋顶网球场球网';group.add(tennisNet);
  campusBox(group,'网球网白色包边',T.x,floorY+.99,T.z,.05,.065,12.8,white);
  // 南隔网在靠大操场的一端开了双扇门。238–242 秒走进球场，
  // 252 秒回头还能看到角球弧和门后蓝黄桶。北隔网保留原两头绕行的间隙。
  function chainLink(name,p,q,base,height){
    const d=Math.hypot(q[0]-p[0],q[1]-p[1]),geometry=new THREE.PlaneGeometry(d,height),uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*d/1.647,uv.getY(i)*height/.814);
    const obj=new THREE.Mesh(geometry,wireNet);
    obj.position.set((q[0]+p[0])*.5,floorY+base+height/2,(q[1]+p[1])*.5);
    obj.rotation.y=-Math.atan2(q[1]-p[1],q[0]-p[0]);obj.name=name;group.add(obj);
  }
  const bar=(name,a,b,d,mat=darkFrame)=>{
    const o=campusBeam(group,name,[a[0],floorY+a[1],a[2]],[b[0],floorY+b[1],b[2]],d,mat);
    o.userData.noSupport=true;return o;
  };
  const zGate=-16,xA=-49.74,xB=-47.169,head=2.286;
  for(const [x0,x1,z,count] of [[-96.5,-47.5,-76.7,8],[-96.5,xA,zGate,8],[xB,-46.122,zGate,1]]){
    chainLink('屋顶球场分隔网',[x0,z],[x1,z],0,4.60);
    for(let i=0;i<=count;i++){
      const x=x0+(x1-x0)*i/count;
      campusBox(group,'球场分隔网柱',x,floorY+2.3,z,.088,4.60,.088,darkFrame);
    }
    for(const y of [.113,1.136,2.322,4.61])bar('隔网横向黑管',[x0,y,z],[x1,y,z],.064);
  }
  chainLink('笼门上亮网',[xA,zGate],[xB,zGate],head,4.60-head);
  for(const y of [head,4.61])bar('球场门框上梁',[xA,y,zGate],[xB,y,zGate],.081);
  for(const [x,x2,z2] of [[xA,-49.119,-14.911],[xB,-47.224,-17.253]]){
    chainLink('屋顶球场半开网门',[x,zGate],[x2,z2],.059,head-.113);
    for(const y of [.075,1.134,head-.072])bar('网门横框',[x,y,zGate],[x2,y,z2],.057);
    bar('网门拉手边立框',[x2,.047,z2],[x2,head-.045,z2],.066);
    for(const h of [.138,2.07])campusBox(group,'网门合页',x,floorY+h,zGate,.133,.153,.14,metal);
    bar('网门锁扣',[x2-.032,1.086,z2],[x2+.055,1.132,z2],.079,metal);
  }
  // 两副横向小场与纵场共用边线。门框的后撑留在侧线以外，距北梯棚口留缝。
  for(const s of [-1,1])for(const t of [-1,1]){
    const z=P.z+s*13.64,x=P.x+t*P.width*.5;
    for(const k of [-1,1]){
      const p=z+k*1.527;
      bar('屋顶横场门柱',[x,0,p],[x,1.965,p],.082,white);
      bar('横场短后撑',[x,1.945,p],[x+t*.781,.037,p],.055,white);
      bar('横场门框脚',[x,.049,p],[x+t*.78,.049,p],.059,white);
    }
    bar('屋顶横场横梁',[x,1.966,z-1.544],[x,1.966,z+1.544],.082,white);
    const net=goalNet(3.046,Math.hypot(.781,1.926));
    net.rotation.order='YXZ';net.rotation.y=Math.PI/2;net.rotation.x=-t*Math.atan2(.781,1.926);
    net.position.set(x+t*.389,floorY+.986,z);net.name='屋顶横向球网';group.add(net);
  }
  for(const z of [-14.283,-13.094]){
    const x=-46.647;
    bar('并列桶白脚架',[x,.012,z],[x,1.192,z],.051,white);
    bar('双桶脚架压条',[x-.21,.035,z],[x+.197,.035,z],.046,darkFrame);
  }
  bar('球场双桶底梁',[-46.647,.143,-14.279],[-46.647,.143,-13.086],.069);
  bar('双桶顶连杆',[-46.647,1.176,-14.279],[-46.647,1.176,-13.086],.051,white);
  for(const [z,hex]of [[-13.403,0x307aa3],[-13.976,0xe4a32e]]){
    const x=-46.647,blue=z> -13.7,paint=new THREE.MeshLambertMaterial({color:hex});
    // 238–239 秒可辨上行字样及边框。小字按类别排版，未把无法辨认的细字作为实测内容。
    const label=makeTex(512,512,g=>{
      const w=384,h=384;g.scale(4/3,4/3);
      g.fillStyle=blue?'#226692':'#cd8b2e';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='#182434';g.font='bold 34px "Microsoft YaHei",sans-serif';g.fillText(blue?'保护环境':'爱我家园',w/2,43);
      g.font='15px Arial';g.fillText(blue?'Environmental protection':'Love our homeland',w/2,75);
      g.lineWidth=4;g.strokeStyle='#f1f2e5';g.strokeRect(88,103,208,231);
      g.fillStyle='#f1f2e5';
      for(let i=0;i<3;i++){
        g.save();g.translate(192,185);g.rotate(i*2*Math.PI/3);
        g.beginPath();g.moveTo(-45,24);g.lineTo(13,24);g.lineTo(13,13);
        g.lineTo(45,32);g.lineTo(13,49);g.lineTo(13,38);g.lineTo(-35,38);
        g.closePath();g.fill();g.restore();
      }
      g.font='bold 29px "Microsoft YaHei",sans-serif';g.fillText(blue?'可回收物':'其他垃圾',192,268);
      g.font='bold 17px Arial';g.fillText(blue?'RECYCLABLE':'OTHER WASTE',192,304);
    });
    const bin=new THREE.Mesh(new THREE.CylinderGeometry(.255,.234,.678,40,1,true),paint);
    bin.position.set(x,floorY+.544,z);bin.name='屋顶球场双色圆桶';group.add(bin);
    const cover=new THREE.Mesh(new THREE.CylinderGeometry(.259,.238,.66,18,1,true,-Math.PI*.5-1.181,2.362),new THREE.MeshLambertMaterial({map:label}));
    cover.position.copy(bin.position);cover.name='双桶分类标志';cover.userData.noCollision=true;group.add(cover);
    const black=new THREE.Mesh(new THREE.CylinderGeometry(.253,.235,.49,40,1,true),new THREE.MeshLambertMaterial({color:0x263432,side:THREE.BackSide}));
    black.position.set(x,floorY+.641,z);black.name='双桶内口';black.userData.noCollision=true;group.add(black);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.238,.236,.043,40),darkFrame);
    cap.position.set(x,floorY+.233,z);cap.name='桶底深色包边';group.add(cap);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.252,.018,7,40),darkFrame);
    rim.rotation.x=Math.PI/2;rim.position.set(x,floorY+.886,z);rim.name='圆桶上沿';rim.userData.noCollision=true;group.add(rim);
    for(const sign of [-1,1]){
      const piece=campusBox(group,'双桶彩色挡雨顶',x+sign*.156,floorY+1.148,z,.327,.033,.569,paint);
      piece.rotation.z=-sign*.153;
    }
  }
  // 正面实拍为蓝色坡檐，移除旧航拍估算的南翼屋顶格架。
  const B = EAST_SCHOOL;
  [96, 100].forEach(x => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.3, 10), metal);
    tank.position.copy(eastWorldPoint(x, B.baseY + B.height + 2.10, 38)); group.add(tank);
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
