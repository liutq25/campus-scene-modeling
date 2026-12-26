'use strict';

// ---------- src/scene/trees.js ----------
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

// ---------- src/scene/landscape.js ----------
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

// ---------- src/scene/botanical-detail.js ----------
/* Leaf sprays replace the solid polygonal crown skin. Their original envelope remains
 * the collision proxy, so a visual leaf never becomes an invisible wall in a walkway. */
const campusBotanicalDetail=(()=>{
 const mode=/(?:\?|&)appearance=(original|pilot|all)(?:&|$)/.exec(location.search||'')?.[1]||'all';
 const report={enabled:mode!=='original',crowns:0,spraysPerCrown:[],collisionEnvelopesPreserved:true};
 if(mode==='original')return report;
 let seed=970331;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d',{willReadFrequently:true});
 g.clearRect(0,0,256,256);
 // 航拍中山坡的树冠边缘是细密的叶簇。贴片内同时画斜枝和多组小叶，
 // 保留单棵树的体积，避免近镜头看成一片片与窗户同宽的叶子。
 g.save();
 g.beginPath();g.rect(0,0,188,256);g.clip();g.lineCap='round';
 function leaf(x,y,angle,l,w,tint){
   g.save();g.translate(x,y);g.rotate(angle);
   const grad=g.createLinearGradient(-w,-l,w,l);
   grad.addColorStop(0,['#cad79d','#f5f2e7','#edf2cb','#eef0be'][tint]);
   grad.addColorStop(.37,['#a4ac86','#e9edb4','#dce5b4','#dfe6cf'][tint]);
   grad.addColorStop(.55,['#808e6b','#b2c98e','#9fae87','#adbe97'][tint]);
   grad.addColorStop(1,['#657551','#90a072','#7b946e','#758769'][tint]);
   g.fillStyle=grad;g.beginPath();g.moveTo(0,-l);
   g.bezierCurveTo(w*1.24,-l*.48,w*1.14,l*.54,0,l);
   g.bezierCurveTo(-w*1.26,l*.47,-w*1.27,-l*.39,0,-l);g.fill();
   g.strokeStyle='rgba(231,231,190,.49)';g.lineWidth=.6;
   g.beginPath();g.moveTo(0,-l*.74);g.lineTo(0,l);g.stroke();g.restore();
 }
 for(let layer=0;layer<2;layer++){
   const color=layer?'#847b61':'#5f583f';
   const start=94+16*layer;
   g.lineWidth=layer?1.85:3.1;g.strokeStyle=color;
   g.beginPath();g.moveTo(94,246);g.quadraticCurveTo(77,149,start,23);g.stroke();
   for(let j=0;j<16;j++){
     const y=229-j*12.65,dir=(j+layer)%2?-1:1,u=(94-start)*j/18;
     const bx=87-u,by=y+9,tx=bx+dir*(38+rand()*43)*(.45+.60*Math.sin(.59+Math.PI*j/22)),ty=y-12-rand()*22;
     g.strokeStyle=color;g.lineWidth=1.05;
     g.beginPath();g.moveTo(bx,by);g.lineTo(tx,ty);g.stroke();
     for(let k=0;k<7;k++){
       const t=(k+.25+rand()*.7)/7,dx=bx+(tx-bx)*t,dz=by+(ty-by)*t;
       const a=dir*(.52+rand()*1.38)+(k%2?-.52:.4),size=(.64+rand()*.76)*(layer?.90:1.18);
       const l=(6+rand()*6.7)*size,w=(2.9+rand()*3.3)*size;
       leaf(dx+Math.sin(a)*l,dz-Math.cos(a)*l,a,l,w,layer?1+Math.floor(rand()*3):0);
     }
   }
 }
 g.restore();
 // Right-hand atlas strip is a dense, shaded opaque inner crown; the sprays use only the left [0..0.74].
 g.fillStyle='#6d8058';g.fillRect(194,0,62,256);
 g.save();g.beginPath();g.rect(194,0,62,256);g.clip();
 for(let i=0;i<1400;i++){
  const ex=194+rand()*62,ey=rand()*256,erot=rand()*Math.PI,erx=1.4+rand()*2.8,ery=2.4+rand()*4.5;
  g.fillStyle=['#c2cea8','#bac29c','#91a478','#c5cda4','#828e71'][i%5];
  g.beginPath();g.ellipse(ex,ey,erx,ery,erot,0,Math.PI*2);g.fill();
 }
 g.restore();
 const texture=new THREE.CanvasTexture(cv);texture.encoding=THREE.sRGBEncoding;texture.anisotropy=4;
 const geometries=new Map(),materials=new Map(),items=[];
 scene.traverse(o=>{
  if(!o.isMesh||/草土地|土壤|地面|花池|树池|投影|阴影/.test(o.name))return;
  if(/IcosahedronGeometry|SphereGeometry/.test(o.geometry.type)||o.geometry.type==='BufferGeometry'&&/树冠|灌木/.test(o.name))items.push(o);
 });
 function leafGeometry(source,forest){
  const key=source.uuid+'|'+forest;if(geometries.has(key))return geometries.get(key);
  source.computeBoundingSphere();const radius=source.boundingSphere.radius,center=source.boundingSphere.center;
  const count=forest?96:232,p=[],n=[],uv=[],colors=[],ix=[];
  for(let i=0;i<count;i++){
   const y=1-2*rand(),angle=rand()*Math.PI*2,r=Math.sqrt(1-y*y);
   const innerShell=i%5===0;
   const bulge=.092*Math.sin(3*angle+y*2.3)+.063*Math.cos(angle*5.8-y*1.7);
   const radRatio=innerShell?.54:.70+rand()*.24+bulge,rad=radius*radRatio;
   const normal=new THREE.Vector3(r*Math.cos(angle),y,r*Math.sin(angle));
   const origin=normal.clone().multiplyScalar(rad).add(center),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
   q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),rand()*Math.PI*2));
   const size=radius*(forest?.52:.38)*(.76+rand()*.44);
   // Volumetric self-shadowing: upper/outer leaves catch sun, lower/inner foliage sits in natural canopy shadow without crushing to black.
   const hemiAO=.69+.31*THREE.MathUtils.clamp(y*.5+.5,0,1);
   const sunBias=.90+.14*Math.max(0,normal.x*.42+normal.y*.74+normal.z*.52);
   const depthAO=innerShell?.76:.90+rand()*.14;
   const shade=hemiAO*sunBias*depthAO*(.86+rand()*.36);
   const start=p.length/3;
   const corners=[[-.50,-.58],[.50,-.58],[.50,.58],[-.50,.58]];
   for(let j=0;j<4;j++){
    const point=new THREE.Vector3(corners[j][0]*size,corners[j][1]*size,0).applyQuaternion(q).add(origin);
    p.push(point.x,point.y,point.z);
    // Blend leaf card normal with spherical crown normal for smooth volumetric lighting
    const bn=normal.clone().multiplyScalar(.65).add(new THREE.Vector3(.18*corners[j][0],.27+.27*corners[j][1],.10*corners[j][1])).normalize();
    n.push(bn.x,bn.y,bn.z);
    uv.push(j===0||j===3?0:.735,j<2?0:1);
    colors.push(shade*(.945+rand()*.13),shade,shade*(.91+rand()*.14));
   }
   ix.push(start,start+1,start+2,start,start+2,start+3);
  }
  // Dense shaded interior core prevents sky holes through the canopy while preserving deep foliage shadow.
  const sp=source.attributes.position,base=p.length/3;
  for(let i=0;i<sp.count;i++){
   const vx=sp.getX(i)-center.x,vy=sp.getY(i)-center.y,vz=sp.getZ(i)-center.z;
   p.push(center.x+vx*.68,center.y+vy*.68,center.z+vz*.68);
   const radial=new THREE.Vector3(vx,vy,vz).normalize();
   n.push(radial.x,radial.y,radial.z);const sourceUV=source.attributes.uv;
   uv.push(.765+(sourceUV?sourceUV.getX(i):i%13/13)*.225,sourceUV?sourceUV.getY(i):i%17/17);
   const coreShade=.60+.34*THREE.MathUtils.clamp(radial.y*.5+.5,0,1);
   colors.push(coreShade*.94,coreShade,coreShade*.90);
  }
  const sourceIx=source.index?Array.from(source.index.array):Array.from({length:sp.count},(_,i)=>i);ix.push(...sourceIx.map(i=>i+base));
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(ix);geo.computeBoundingBox();geo.computeBoundingSphere();
  geo.userData={leafSprays:count};geometries.set(key,geo);return geo;
 }
 for(const o of items){
  if(mode==='pilot'){let match=false;for(let p=o;p;p=p.parent)if(/高二|东侧教学|湖岸/.test(p.name))match=true;if(!match)continue;}
  const mats=Array.isArray(o.material)?o.material:[o.material],m=mats[0],c=m.color;
  if(mats.length!==1||!c||!/树冠|树叶|灌木/.test(o.name)&&!(c.g>c.r*1.17&&c.g>c.b*1.12)&&!(o.isInstancedMesh&&o.instanceColor&&o.geometry.type==='IcosahedronGeometry'&&!/石|岩|人|学生/.test(o.name)))continue;
  const forest=/林坡.*树冠/.test(o.name);
  o.userData.foliageCollisionGeometry=o.geometry;
  o.geometry=leafGeometry(o.geometry,forest);
  if(!materials.has(m)){
   const leaf=new THREE.MeshLambertMaterial({color:m.color,map:texture,alphaTest:.37,side:THREE.DoubleSide,vertexColors:true});
   leaf.name='真实叶簇与透空枝叶';leaf.userData.botanical=true;materials.set(m,leaf);
  }
  o.material=materials.get(m);o.castShadow=!o.userData.noCastShadow;o.receiveShadow=true;
  o.userData.botanicalDetail={sourceEnvelope:true,sprays:o.geometry.userData.leafSprays};
  report.crowns+=o.isInstancedMesh?o.count:1;
 }
 report.spraysPerCrown=[96,232];return report;
})();

// ---------- src/scene/skylight.js ----------
/* 按模型中楼板、屋面和挑檐的实际投影，估计廊下可接收到的天空光。
 * 场景静态，首次载入时生成 4 个高度的遮蔽图，之后共用同一张线性纹理。
 * 不采集屏幕颜色，不改碰撞几何。直射光仍由原有的方向光阴影决定。
 */
function campusSkyCover(){
  const width=768,height=864,left=-240,top=-195,ppm=2;
  const heights=new Float32Array(width*height);
  const matrix=new THREE.Matrix4(),inst=new THREE.Matrix4(),p=new THREE.Vector3();
  const bounds=new THREE.Box3();
  let plates=0,triangles=0;
  const capture=(geometry,m)=>{
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    bounds.copy(geometry.boundingBox).applyMatrix4(m);
    const {min,max}=bounds;
    if(max.y<4.1||max.x<left||min.x>left+width/ppm||max.z<top||min.z>top+height/ppm||
      max.x-min.x<.63||max.z-min.z<.63||(max.x-min.x)*(max.z-min.z)<2.1)return;
    const pos=geometry.attributes.position,ix=geometry.index,n=ix?ix.count:pos.count;
    if(n>18000)return;
    plates++;
    const vertex=i=>p.fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(m);
    for(let k=0;k<n;k+=3){
      vertex(k);const x0=(p.x-left)*ppm-.5,z0=(p.z-top)*ppm-.5,y0=p.y;
      vertex(k+1);const x1=(p.x-left)*ppm-.5,z1=(p.z-top)*ppm-.5,y1=p.y;
      vertex(k+2);const x2=(p.x-left)*ppm-.5,z2=(p.z-top)*ppm-.5,y2=p.y;
      if(Math.min(y0,y1,y2)<3.81||Math.max(y0,y1,y2)-Math.min(y0,y1,y2)>4.0)continue;
      const ux=x1-x0,uz=z1-z0,vx=x2-x0,vz=z2-z0,det=ux*vz-uz*vx;
      if(Math.abs(det)<.02)continue;
      const a=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),b=Math.min(width-1,Math.floor(Math.max(x0,x1,x2)));
      const c=Math.max(0,Math.ceil(Math.min(z0,z1,z2))),d=Math.min(height-1,Math.floor(Math.max(z0,z1,z2)));
      triangles++;
      for(let z=c;z<=d;z++)for(let x=a;x<=b;x++){
        const dx=x-x0,dz=z-z0,u=(vz*dx-vx*dz)/det,v=(ux*dz-uz*dx)/det;
        if(u<-.000001||v<-.000001||u+v>1.000001)continue;
        const i=z*width+x;
        heights[i]=Math.max(heights[i],y0+u*(y1-y0)+v*(y2-y0));
      }
    }
  };
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    if(!o.isMesh||!o.visible||o.userData.noCastShadow||o.userData.botanicalDetail||
      !['BoxGeometry','ExtrudeGeometry','BufferGeometry','ShapeGeometry','PlaneGeometry'].includes(o.geometry.type))return;
    if((Array.isArray(o.material)?o.material:[o.material]).every(m=>m.transparent||m.isShaderMaterial))return;
    if(o.isInstancedMesh){
      for(let i=0;i<o.count;i++){o.getMatrixAt(i,inst);capture(o.geometry,matrix.multiplyMatrices(o.matrixWorld,inst));}
    }else capture(o.geometry,o.matrixWorld);
  });
  // 两个采样半径分别给出近处遮挡和更大范围的漫射衰减。
  const pitch=width+1,integral=new Uint32Array(pitch*(height+1));
  const rgba=new Uint8Array(width*height*4);
  const sample=(x,z,r)=>{
    const a=Math.max(0,x-r),b=Math.min(width,x+r+1);
    const c=Math.max(0,z-r)*pitch,d=Math.min(height,z+r+1)*pitch;
    return (integral[d+b]-integral[d+a]-integral[c+b]+integral[c+a])/((2*r+1)**2);
  };
  const levels=[4.10,6.45,11.74,20.38];
  for(const [channel,y] of levels.entries()){
    for(let z=0;z<height;z++){
      let sum=0;
      for(let x=0;x<width;x++){
        sum+=heights[z*width+x]>=y?1:0;
        const id=(z+1)*pitch+x+1;
        integral[id]=integral[id-pitch]+sum;
      }
    }
    for(let z=0;z<height;z++)for(let x=0;x<width;x++){
      const i=z*width+x;
      const o=.32*sample(x,z,2)+.46*sample(x,z,7)+.22*sample(x,z,16);
      rgba[i*4+channel]=Math.round(255*o);
    }
  }
  const map=new THREE.DataTexture(rgba,width,height,THREE.RGBAFormat);
  map.name='架空层与檐下天空光遮蔽';map.magFilter=map.minFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return {map,transform:new THREE.Vector4(-left,-top,ppm/width,ppm/height),stats:{plates,triangles,width,height,levels}};
}
