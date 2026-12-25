/* ==========================================================
   树木（实例化）
   ========================================================== */
const treeList = [
  // 北端西侧一列树荫与平台前两株大树，留开屋顶外梯及跑道。
  [-31,-88,1.37],[-21,-91,1.40],[-11,-92,1.31],[-2,-93,1.25],
  [21,-86,1.55],[29,-83,1.42],[65,-78,1.17],
  [-101,-81.61,.45],[-103,-54.3,.35],[-102,-53.08,.40],[-108.6,49.71,.245,CAMPUS_PLAN.primary.paving],
  [65,-48,1.08],[65,-22,1.39],[64,21,1.26],[67,-50,1.18],
  [-40,84,1.14],[-34,89,1.18],[-54.6,91.2,1.40],[-54.4,118.6,1.44],
  [-147.53,-38.36,1.142,CAMPUS_PLAN.primary.paving],[-150,76,1.05],[-142.45,40.56,1.26,CAMPUS_PLAN.primary.paving],[-120,136,1.05],
  [64,98,1.17],[-103,160,1.25],[56,141,1.05],[-140,43,1.05,CAMPUS_PLAN.primary.paving],
  [-156,104,1.05],[82,96,1.19],[-110.91,-42.47,1.36,CAMPUS_PLAN.primary.paving],[-166,122,1.05],
  [55,111,1.26],[54,124,1.18],[56,149,1.13],[54,172,1.2],
  [-58.45,93.15,1.63,-5.28],[-58.61,115.36,1.78,-5.28],
  // 1 号片 46–49 秒，左侧树带退到图书馆一侧，露出馆面和球场入口。
  ...[[-17.54,75.79,1.26],[-17.92,70.28,1.128],[-18.15,65.8,1.19],[-18.23,60.41,1.139],
      [-17.44,31.158,.99],[-18.584,24.305,1.257],[-21.237,21.569,1.076],[-29.67,8.27,.964],[-30.45,3.96,.922]]
    .map(([u,v,s])=>[...PRIMARY_APPROACH.world(u,v),s,PRIMARY_APPROACH.grade(v)]),
  ...[[-18.468,1.449],[-12.32,.906],[-6.38,.97],[-1.49,.962],[3.811,1.04]]
    .map(([z,s])=>[...PRIMARY_APPROACH.smallPitch.point(16.731,z),s,CAMPUS_PLAN.primary.paving]),

  // 8 号片球门轴右侧为连续乔木带，左侧透过棕榈仍可看到贴墙球架。
  ...[[19.83,18.27,1.01],[25.71,21.74,1.28],[17.98,46.34,1.24],[-27.99,12.48,.882],
      ...[47.91,52.16,56.96,61.66,66.24,71.14,75.63,79.91].map((v,i)=>[17.05+i%2*1.45,v,1.17+.144*Math.cos(i)])]
    .map(([u,v,s])=>[...PRIMARY_APPROACH.world(u,v),s,PRIMARY_APPROACH.grade(v)]),
  ...Array.from({length:14},(_,i)=>[52+Math.cos(i)*3,207+i*4.5,1.33+.21*Math.cos(i)]),
  ...Array.from({length:22},(_,i)=>[29+Math.sin(i*.83)*5,283+i*5,1.41+.42*Math.cos(i*2.1)]),
  ...Array.from({length:18},(_,i)=>[-47+5.4*i,206+Math.sin(i)*1.5,1.22+.29*Math.cos(i*4.98)]),
  ...Array.from({length:15},(_,i)=>[-61.78,219+i*8.6,1.20+.21*Math.cos(i),-5.28]),
  ...[-162,-137,-123].map((z,i)=>[-61.45,z,1.23+.13*Math.sin(i*3.66),-5.28]),
  // 临街外挑檐与端楼沿街道略有转角，树池退到人行道外沿。天井和门廊前留空。
  ...[70.8,81.9,126.8,131.8,150,157,166.5,176,187.4,197,207].map((z,i)=>[-64.22,z,.91+.13*Math.sin(i*2.61),-5.28]),
  ...[61,71,81,95,101,138,151,159,167,175].map(z=>[-93.6,z,1.03,-5.28]),
  ...Array.from({length:20},(_,i)=>[-98.2-i*8.15,-172+i*.45,1.04+.21*Math.cos(i*.91)]),
  ...Array.from({length:16},(_,i)=>[-93.5,-138-i*8.55,1.24+.18*Math.cos(i*.51),-5.28]),
  ...Array.from({length:13},(_,i)=>[-61.78,-186-i*8.6,1.23+.22*Math.cos(i*.71),-5.28]),
  ...Array.from({length:12},(_,i)=>[-93.56,199+i*8.34,1.15+.29*Math.cos(i*.37),-5.28]),
  ...Array.from({length:13},(_,i)=>[-167-i*7.14,120.86-i*.63,1.04+.11*Math.sin(i)]),
  ...Array.from({length:18},(_,i)=>[57.8+3.64*Math.sin(i*.41),238+i*6,1.31+.26*Math.cos(i)]),
  ...Array.from({length:18},(_,i)=>[11+4.94*Math.sin(i*.41),285+i*6,1.26+.36*Math.cos(i*2.9)]),
  ...Array.from({length:20},(_,i)=>[-4+4.54*Math.cos(i*.89),289+i*6,1.74+.33*Math.sin(i*2.9)]),
  ...Array.from({length:14},(_,i)=>[120+2*Math.cos(i*.69),346+i*4.6,1.29+.29*Math.cos(i*.75)]),
  ...[[8.826,.956],[21.472,1.274],[-21.94,1.119]].map(([z,s])=>[
    ...PRIMARY_APPROACH.smallPitch.point(17.11,z),s,CAMPUS_PLAN.primary.paving])
];

{
  const n = treeList.length;
  const trunkGeo = new THREE.CylinderGeometry(0.20, 0.34, 3.0, 6);
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, new THREE.MeshLambertMaterial({ color: 0x66482f }), n);
  trunkMesh.name='校园乔木树干';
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
  for(const m of canopyLayers)m.name='校园乔木树冠';
  const palette = [0x507d37, 0x56893e, 0x466b31, 0x659249, 0x3c6e33, 0x558349];
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const blobOffsets = [
    [0, 5.0, 0, 1.15, 1.0, 1.15],
    [-1.15, 4.5, 0.35, 0.84, 0.78, 0.84],
    [1.15, 4.7, -0.35, 0.86, 0.80, 0.86],
    [0.25, 5.9, 0.95, 0.72, 0.66, 0.72],
    [-0.35, 6.2, -0.70, 0.68, 0.62, 0.68]
  ];
  let treeSeed=19461;
  const branchRand=()=>{treeSeed=(Math.imul(treeSeed,1664525)+1013904223)>>>0;return treeSeed/4294967296;};
  for (let i = 0; i < n; i++) {
    const [x, z, baseS] = treeList[i];
    const s = baseS * 1.06;
    const baseY = PRIMARY_APPROACH.inside(x,z)?PRIMARY_APPROACH.grade(PRIMARY_APPROACH.local(x,z)[1]):(treeList[i][3]||0);
    const ry = branchRand() * Math.PI * 2;
    const gateTree=baseY<0&&x> -59&&x< -58;
    const row=baseY<0&&x< -125&&x> -138&&z> -147&&z< -98;
    const broad=row?.85:gateTree?1.42:baseY<0?(x< -63&&x> -65?1.04:1.26):1.12;
    // 树干
    dummy.position.set(x, baseY + 1.5 * s, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(s*(row?.631:1), s, s*(row?.631:1));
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
    col.setHex(gateTree?(z<105?0x457333:0x305636):palette[i % palette.length]);
    for (let l = 0; l < 5; l++) {
      const o = blobOffsets[l];
      const jx = (branchRand() - 0.5) * 0.35;
      const jz = (branchRand() - 0.5) * 0.35;
      const jy = (branchRand() - 0.5) * 0.30;
      const js = 0.9 + branchRand() * 0.2;
      dummy.position.set(x + (o[0] + jx) * s, baseY + (o[1] + jy) * s-(gateTree?.96:0), z + (o[2] + jz) * s);
      dummy.rotation.set(0, ry + l * 1.3, 0);
      dummy.scale.set(o[3]*s*js*broad, o[4]*s*js*.91, o[5]*s*js*broad);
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
    const baseY = PRIMARY_APPROACH.inside(x,z)?PRIMARY_APPROACH.grade(PRIMARY_APPROACH.local(x,z)[1]):(treeList[i][3]||0);
    dummy.position.set(x - 1.0 * s, baseY + 0.012, z - 0.8 * s);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(s, 1, s);
    dummy.updateMatrix();
    shMesh.setMatrixAt(i, dummy.matrix);
  }
  // 投在地板上的透明圆片无厚度，不作为高 12 mm 的实体路面。
  shMesh.name='树荫投影';shMesh.userData.noCollision=true;
  shMesh.instanceMatrix.needsUpdate = true;
  scene.add(shMesh);
}
