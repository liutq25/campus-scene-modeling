/* ==========================================================
   树木（实例化）
   ========================================================== */
const treeList = [
  // 跑道北侧 / 圆形广场周边（加大树冠，接近照片中的大树）
  [-70, -80, 1.22], [-50, -80, 1.15], [-30, -79, 1.00],
  // 树木靠台阶侧边布置，让出东侧彩色通行台阶的净空。
  [-8, -78, 1.20], [58, -70, 1.10],
  [-30, -96, 1.05], [20, -96, 1.10], [-40, -112, 1.05],
  // 西侧绿色球场与道路
  [-114, -68, 1.05], [-114, 68, 1.05],
  [-118, -75, 1.10], [-118, 72, 1.05],
  // 东侧
  [70, -48, 1.10], [73, -22, 1.05], [70, 25, 1.10],
  [73, -45, 1.05], [100, -115, 1.05],
  // 南侧
  [-96, 80, 1.05],
  // 建筑与城市周边
  [-146.85, -37.32, 1.23, CAMPUS_PLAN.primary.paving], [-150, 76, 1.10], [-182, -6, 1.05],
  [-120, 132, 1.05], [120, 94, 1.05],
  [-90, 160, 1.05], [0, 191, 1.05], [133, 141, 1.05],
  // 补充层次
  [-30, -112, 1.05], [46, -112, 1.05], [-140, 48, 1.05],
  [-156, 104, 1.05], [84, 98, 1.05],
  [70, -66, 1.00], [106, -122, 1.05], [-64, 114, 1.15],
  [-186, -8, 1.05], [-166, 122, 1.05],
  // 高三教学楼前的大树
  [-72, 118, 1.20], [80, 110, 1.10],
  // 北侧抬高喷泉平台上的树
  [-32, -113, 1.10], [25, -113, 1.10], [-35, -88, 1.05],
  [30, -88, 1.05], [10, -86, 1.00], [48, -110, 1.05],
  ...[-236,-230,-224,-219].map((x,i)=>[x,-76.18-.83*i,1.16+.14*(i%2)]),
  ...[[-201,-78.37,1.11],[-195,-78.3,1.34],[-188.6,-80.07,1.21],[-182.37,-86.34,1.1],[-174.54,-86.71,1.39]],
  // 8 号片球门轴右侧为连续乔木带，左侧透过棕榈仍可看到贴墙球架。
  ...[[16.91,16.25,1.01],[22.61,22.44,1.39],[16.9,40.46,1.24],[-19.68,16.14,.99],
      ...[41.91,45.86,49.86,53.94,57.84,62.14,65.91,69.91].map((v,i)=>[15.75+i%2*1.45,v,1.17+.144*Math.cos(i)])]
    .map(([u,v,s])=>[...PRIMARY_APPROACH.world(u,v),s,PRIMARY_APPROACH.grade(v)]),
].filter(([x,z])=>!(x>=-90&&x<=70&&z>=-120&&z<=-82)&&!(x> -97&&x< -55&&z>51));

{
  const n = treeList.length;
  const trunkGeo = new THREE.CylinderGeometry(0.20, 0.34, 3.0, 6);
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, new THREE.MeshLambertMaterial({ color: 0x66482f }), n);
  const branchGeo = new THREE.CylinderGeometry(0.06, 0.13, 2.1, 5);
  const branches = new THREE.InstancedMesh(branchGeo, new THREE.MeshLambertMaterial({ color: 0x5b402b }), n * 2);
  const foliageTex = _campusOriginalMode ? makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f0f0ec';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const a = 0.04 + Math.random() * 0.12;
      g.fillStyle = Math.random() > 0.55 ? 'rgba(35,65,28,' + a + ')' : 'rgba(255,255,225,' + a * 0.7 + ')';
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3.2, 0, 6.283);
      g.fill();
    }
  }, [2, 2]) : null;
  const canopyGeo = new THREE.IcosahedronGeometry(2.3, 2);
  const canopyMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: foliageTex });
  const canopyLayers = [];
  for (let l = 0; l < 5; l++) canopyLayers.push(new THREE.InstancedMesh(canopyGeo, canopyMat, n));
  const palette = [0x3f6b2f, 0x4a7a38, 0x355c27, 0x568741, 0x2f5223, 0x4f7c3a];
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const blobOffsets = [
    [0, 5.0, 0, 1.15, 1.0, 1.15],
    [-1.15, 4.5, 0.35, 0.84, 0.78, 0.84],
    [1.15, 4.7, -0.35, 0.86, 0.80, 0.86],
    [0.25, 5.9, 0.95, 0.72, 0.66, 0.72],
    [-0.35, 6.2, -0.70, 0.68, 0.62, 0.68]
  ];
  for (let i = 0; i < n; i++) {
    const [x, z, baseS] = treeList[i];
    const s = baseS * 1.06;
    const baseY = treeList[i][3]??(PRIMARY_APPROACH.inside(x,z)?PRIMARY_APPROACH.grade(PRIMARY_APPROACH.local(x,z)[1]):(x > -48 && x < 70 && z > -120 && z < -82) ? 2.6 : 0);
    const ry = Math.random() * Math.PI * 2;
    // 树干
    dummy.position.set(x, baseY + 1.5 * s, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(i, dummy.matrix);
    // 两根斜枝
    for (let b = 0; b < 2; b++) {
      dummy.position.set(x + (b ? 0.35 : -0.35) * s, baseY + 3.0 * s, z + (b ? -0.2 : 0.2) * s);
      dummy.rotation.set(0, ry + (b ? 1.2 : -1.2), b ? -0.55 : 0.55);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      branches.setMatrixAt(i * 2 + b, dummy.matrix);
    }
    // 多团树冠
    col.setHex(palette[i % palette.length]);
    for (let l = 0; l < 5; l++) {
      const o = blobOffsets[l];
      const jx = (Math.random() - 0.5) * 0.35;
      const jz = (Math.random() - 0.5) * 0.35;
      const jy = (Math.random() - 0.5) * 0.30;
      const js = 0.9 + Math.random() * 0.2;
      dummy.position.set(x + (o[0] + jx) * s, baseY + (o[1] + jy) * s, z + (o[2] + jz) * s);
      dummy.rotation.set(0, ry + l * 1.3, 0);
      dummy.scale.set(o[3] * s * js, o[4] * s * js, o[5] * s * js);
      dummy.updateMatrix();
      canopyLayers[l].setMatrixAt(i, dummy.matrix);
      col.offsetHSL((Math.random() - 0.5) * 0.015, 0.02, (Math.random() - 0.5) * 0.05);
      canopyLayers[l].setColorAt(i, col);
    }
  }
  [trunkMesh, branches, ...canopyLayers].forEach(m => {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    scene.add(m);
  });

  const shadowTex = makeTex(128, 128, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    grd.addColorStop(0, 'rgba(0,0,0,0.40)');
    grd.addColorStop(0.55, 'rgba(0,0,0,0.18)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  });
  const shGeo = new THREE.PlaneGeometry(8, 8);
  shGeo.rotateX(-Math.PI / 2);
  const shMesh = new THREE.InstancedMesh(
    shGeo,
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.55, depthWrite: false }),
    n
  );
  for (let i = 0; i < n; i++) {
    const [x, z, s] = treeList[i];
    const baseY = treeList[i][3]??(PRIMARY_APPROACH.inside(x,z)?PRIMARY_APPROACH.grade(PRIMARY_APPROACH.local(x,z)[1]):(x > -48 && x < 70 && z > -120 && z < -82) ? 2.6 : 0);
    dummy.position.set(x - 1.0 * s, baseY + 0.012, z - 0.8 * s);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(s, 1, s);
    dummy.updateMatrix();
    shMesh.setMatrixAt(i, dummy.matrix);
  }
  shMesh.instanceMatrix.needsUpdate = true;
  scene.add(shMesh);
}
