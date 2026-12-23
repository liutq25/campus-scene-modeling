function towerTexture(base, glass, trimColor) {
  return makeTex(512, 1024, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    const cols = 6, rows = 22, mx = 22, my = 20;
    const cw = (w - mx * 2) / cols, ch = (h - my * 2) / rows;
    // Vertical architectural recessed bays
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let c = 0; c < cols; c++) {
      g.fillRect(mx + c * cw + cw * 0.08, my, cw * 0.84, h - my * 2);
    }
    for (let r = 0; r < rows; r++) {
      const y = my + r * ch;
      g.fillStyle = trimColor || 'rgba(225,222,214,0.34)';
      g.fillRect(0, y + ch * 0.78, w, 5);
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.fillRect(0, y + ch * 0.88, w, 3);
      for (let c = 0; c < cols; c++) {
        const x = mx + c * cw;
        const rr = Math.random();
        g.fillStyle = rr > 0.86 ? '#6b7d85' : (rr > 0.45 ? glass : '#25333b');
        g.fillRect(x + cw * 0.14, y + ch * 0.16, cw * 0.72, ch * 0.56);
        g.strokeStyle = 'rgba(195,202,200,0.45)';
        g.lineWidth = 1.5;
        g.strokeRect(x + cw * 0.14, y + ch * 0.16, cw * 0.72, ch * 0.56);
        g.fillStyle = 'rgba(205,212,210,0.38)';
        g.fillRect(x + cw * 0.49, y + ch * 0.16, 2, ch * 0.56);
      }
    }
    speckle(g, w, h, 1400, 0.04, false);
  });
}
const cityTexA = towerTexture('#8c8881', '#2f404a', 'rgba(216,212,202,0.35)');
const cityTexB = towerTexture('#6f7274', '#263640', 'rgba(198,204,206,0.32)');
const cityTexC = towerTexture('#a89d8c', '#354650', 'rgba(228,220,204,0.36)');
const cityTexD = towerTexture('#5f6366', '#223039', 'rgba(186,192,196,0.30)');

function towerTexture2(base, glass, accent) {
  return makeTex(512, 1024, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    const cols = 8, rows = 26, mx = 22, my = 20;
    const cw = (w - mx * 2) / cols, ch = (h - my * 2) / rows;
    for (let r = 0; r < rows; r++) {
      const y = my + r * ch;
      for (let c = 0; c < cols; c++) {
        const x = mx + c * cw;
        g.fillStyle = Math.random() > 0.88 ? '#637983' : glass;
        g.fillRect(x + cw * 0.12, y + ch * 0.16, cw * 0.76, ch * 0.54);
        g.fillStyle = 'rgba(210,216,216,0.35)';
        g.fillRect(x + cw * 0.49, y + ch * 0.16, 1.5, ch * 0.54);
      }
      g.fillStyle = r % 3 === 0 ? 'rgba(224,222,214,0.42)' : 'rgba(0,0,0,0.15)';
      g.fillRect(0, y + ch * 0.78, w, r % 3 === 0 ? 5 : 3);
    }
    if (accent) {
      g.fillStyle = accent;
      g.fillRect(0, 0, 22, h);
      g.fillRect(w - 22, 0, 22, h);
      g.fillRect(w * 0.46, 0, 18, h);
    }
    speckle(g, w, h, 1200, 0.035, false);
  });
}
const glassTex = towerTexture2('#7b8589', '#2b3f4b', null);
const accentTex = towerTexture2('#ada395', '#31434d', '#8f4738');

const balconyTex = makeTex(2048, 512, (g, w, h) => {
  g.fillStyle = '#ddd9ce';
  g.fillRect(0, 0, w, h);
  const floors = 7, fh = h / floors, bays = 16, bw = w / bays;
  for (let f = 0; f < floors; f++) {
    const y = f * fh;
    // Deep recessed corridor shadow
    const sh = g.createLinearGradient(0, y + 6, 0, y + fh * 0.58);
    sh.addColorStop(0, '#283338');
    sh.addColorStop(1, '#4b5960');
    g.fillStyle = sh;
    g.fillRect(0, y + 8, w, fh * 0.50);
    // Classroom windows inside the recessed gallery
    for (let b = 0; b < bays; b++) {
      const bx = b * bw;
      g.fillStyle = '#1f2b30';
      g.fillRect(bx + bw * 0.14, y + fh * 0.18, bw * 0.54, fh * 0.34);
      g.strokeStyle = 'rgba(210,216,214,0.55)';
      g.lineWidth = 1.5;
      g.strokeRect(bx + bw * 0.14, y + fh * 0.18, bw * 0.54, fh * 0.34);
      g.fillStyle = '#4e3b2f';
      g.fillRect(bx + bw * 0.74, y + fh * 0.16, bw * 0.14, fh * 0.42);
      // White gallery column
      g.fillStyle = '#e5e2d7';
      g.fillRect(bx - 4, y, 8, fh);
    }
    // White ceramic parapet & terracotta waist line
    g.fillStyle = '#e9e6dc';
    g.fillRect(0, y + fh * 0.58, w, fh * 0.36);
    g.fillStyle = '#a84f3d';
    g.fillRect(0, y + fh * 0.90, w, fh * 0.10);
  }
  speckle(g, w, h, 1600, 0.03, false);
});

const lowTex = makeTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#eeeae1';
  g.fillRect(0, 0, w, h);
  const cols = 10, rows = 4, pad = 18;
  const cw = (w - pad * 2) / cols, ch = (h - pad * 2) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      g.fillStyle = '#6f8590';
      g.fillRect(pad + c * cw + cw * 0.2, pad + r * ch + ch * 0.24, cw * 0.6, ch * 0.46);
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.fillRect(pad + c * cw + cw * 0.2, pad + r * ch + ch * 0.24, cw * 0.6, 4);
    }
  }
  g.fillStyle = 'rgba(190,185,170,0.35)';
  for (let r = 0; r <= rows; r++) g.fillRect(0, pad + r * ch - 4, w, 6);
});

const signTex = null;

const bannerTex = makeTex(2048, 256, (g, w, h) => {
  g.fillStyle = '#b52a22';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,214,120,0.5)';
  g.lineWidth = 8;
  g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = '#ffe7a8';
  g.font = 'bold 130px "Microsoft YaHei","PingFang SC",sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('阳光体育  健康成长', w / 2, h / 2 + 8);
});

const flagTex = makeTex(512, 340, (g, w, h) => {
  g.fillStyle = '#d8271f';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffdf4f';
  starPath(g, w * 0.22, h * 0.30, w * 0.085);
  [[0.36, 0.16], [0.40, 0.27], [0.37, 0.38], [0.30, 0.44]].forEach(p => {
    starPath(g, w * p[0], h * p[1], w * 0.030);
  });
});

const netTex = makeTex(128, 128, (g, w, h) => {
  g.fillStyle = 'rgba(54,132,88,0.62)';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(205,240,212,0.55)';
  g.lineWidth = 1;
  for (let i = 0; i < w; i += 8) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
  }
}, [4, 4]);

const roofMat = new THREE.MeshLambertMaterial({ color: 0xd4cfc3 });

function addBuilding(x, z, w, d, h, map, capColor, yBase) {
  const base = yBase || 0;
  const mat = new THREE.MeshLambertMaterial({ map: map });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  body.position.set(x, base + h / 2, z);
  scene.add(body);
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6),
    new THREE.MeshLambertMaterial({ color: capColor || 0xcfcbc0 })
  );
  cap.position.set(x, base + h + 0.25, z);
  scene.add(cap);
  return body;
}

// 新补的静态立方体按材质实例化，细化踏步和栏杆后仍保持较少的绘制调用。
function batchStaticBoxes(group) {
  const buckets = new Map();
  group.children.slice().forEach(o => {
    if (!o.isMesh || o.isInstancedMesh || o.geometry.type !== 'BoxGeometry' || Array.isArray(o.material)) return;
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material).push(o);
  });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  buckets.forEach((parts, material) => {
    const mesh = new THREE.InstancedMesh(unit, material, parts.length);
    mesh.name = group.name + ' · 静态构件';
    mesh.userData.parts = [];
    parts.forEach((part, i) => {
      if(part.matrixAutoUpdate)part.updateMatrix();
      const p = part.geometry.parameters;
      const matrix = part.matrix.clone().multiply(new THREE.Matrix4().makeScale(p.width, p.height, p.depth));
      mesh.setMatrixAt(i, matrix);
      mesh.userData.parts.push({ name: part.name, ...part.userData });
      group.remove(part);
      part.geometry.dispose();
    });
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  });
}

function campusBox(group, name, x, y, z, w, h, d, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.name = name; m.position.set(x, y, z); group.add(m); return m;
}
function campusBeam(group, name, a, b, size, material) {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), delta = q.clone().sub(p);
  const m = new THREE.Mesh(new THREE.BoxGeometry(size, delta.length(), size), material);
  m.position.copy(p.add(q).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  m.name = name; group.add(m); return m;
}
function campusGable(group, name, x, z, w, d, base, rise, material) {
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2, 0); shape.lineTo(d / 2, 0); shape.lineTo(0, rise); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
  geo.rotateY(Math.PI / 2); geo.translate(-w / 2, base, 0);
  const m = new THREE.Mesh(geo, material); m.name = name; m.position.set(x, 0, z); group.add(m);
}
const _campusWindowsCache = new Map();
function campusWindows(floors, columns, band) {
  const key = floors + '|' + columns + '|' + (band || '');
  if (_campusWindowsCache.has(key)) return _campusWindowsCache.get(key);
  const tw = columns >= 12 ? 1024 : (columns >= 5 ? 512 : 256);
  const th = floors >= 5 ? 512 : 256;
  const tex = makeTex(tw, th, (g, w, h) => {
    g.fillStyle = '#eeece4'; g.fillRect(0, 0, w, h);
    for (let f = 0; f < floors; f++) {
      const fh = h / floors, y = f * fh;
      g.fillStyle = '#d1d0c7'; g.fillRect(0, y + fh - 3, w, 3);
      if (band && f === 0) { g.fillStyle = band; g.fillRect(0, y + fh - 7, w, 7); }
      for (let c = 0; c < columns; c++) {
        const cw = w / columns, x = (c + 0.16) * cw, ww = cw * 0.68;
        g.fillStyle = '#52626b'; g.fillRect(x, y + fh * 0.28, ww, fh * 0.42);
        g.strokeStyle = '#e0e2da'; g.lineWidth = Math.max(1.2, tw / 512); g.strokeRect(x, y + fh * 0.28, ww, fh * 0.42);
        g.fillStyle = '#c2cbc8'; g.fillRect(x + ww / 2, y + fh * 0.28, Math.max(1.2, tw / 512), fh * 0.42);
      }
    }
  });
  _campusWindowsCache.set(key, tex);
  return tex;
}
const SENIOR_SCHOOL = { x: -3.2, z: 132, angle: THREE.MathUtils.degToRad(-2.8), floorH: 3.6, floors: 7, height: 25.2, westX: -40.5, eastX: 50.0 };
const SENIOR_FRONT_WALL = { points:Array.from({length:92},(_,i)=>{
  const x=SENIOR_SCHOOL.westX+i*(SENIOR_SCHOOL.eastX-SENIOR_SCHOOL.westX)/91,t=Math.max(0,Math.min(1,(x+4)/(SENIOR_SCHOOL.eastX+4)));
  return [x,-9-(x>-4?6.8*Math.pow(Math.sin(Math.PI*t),1.35):0)];}) };
const SENIOR_ENTRY = { steps:14, rise:0.14, baseY:0.075, tread:0.30,
  centerX:-18, centerZ:-11, backZ:-8.9, outerRX:16.2, outerRZ:15.2, widthTaper:0.23,
  landingY:0.075+14*0.14 };
const SENIOR_REAR_LAYOUT = { middleZ:28.4, middleHeight:SENIOR_SCHOOL.height, middleDepth:14.8,
  rearZ:59.0, rearHeight:43.2, rearDepth:24.0 };
function seniorWorldPoint(x, y, z) {
  return new THREE.Vector3(x*.90, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), SENIOR_SCHOOL.angle)
    .add(new THREE.Vector3(SENIOR_SCHOOL.x, 0, SENIOR_SCHOOL.z));
}

/* 让整栋建筑（含实例化构件）绕自身中心轻微转向 */
function rotateBuildingParts(parts, cx, cz, angle) {
  const m = new THREE.Matrix4()
    .makeTranslation(cx, 0, cz)
    .multiply(new THREE.Matrix4().makeRotationY(angle))
    .multiply(new THREE.Matrix4().makeTranslation(-cx, 0, -cz));
  const im = new THREE.Matrix4();
  parts.forEach(o => {
    if (o.isInstancedMesh) {
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, im);
        im.premultiply(m);
        o.setMatrixAt(i, im);
      }
      o.instanceMatrix.needsUpdate = true;
    } else if (o.isMesh || o.isGroup || o.isLineSegments || o.isLine) {
      o.position.applyMatrix4(m);
      o.rotation.y += angle;
    }
  });
}

/* ==========================================================
   北侧校舍
   ========================================================== */
