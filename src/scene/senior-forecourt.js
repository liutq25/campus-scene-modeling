/* 高三楼前庭：斜向棋盘铺装、东侧成片绿化与采光井前的弧形树池。 */
const SENIOR_FORECOURT_FEATURES = {
  originX:6.5,originZ:-27,yaw:Math.PI/2-SENIOR_SCHOOL.angle,
  screen:{x:0,z:0,width:12.6,height:4.7,depth:0.85},
  statue:{x:8.1,z:0.65,baseY:0.22,scaleX:1.0,scaleY:1.30,scaleZ:1.0,minimumHeight:5.69894},
  apron:[[-7.8,-8.5],[10.8,-8.5],[10.8,0.55],[-7.8,0.55]]
};
function forecourtFeaturePoint(x,z){
  const F=SENIOR_FORECOURT_FEATURES,c=Math.cos(F.yaw),s=Math.sin(F.yaw);
  return [F.originX+x*c+z*s,F.originZ-x*s+z*c];
}
const SENIOR_FORECOURT = {
  plaza: [[-38, -24.75], [-5, -24.75], [-2, -43], [-13, -50], [-35, -43]],
  garden: new THREE.CatmullRomCurve3([[9,-18],[20,-18.3],[38,-18.1],[48,-17],[50,-26],[43,-36],[32,-41],[15,-41],[9,-36],[8.2,-28],[8.2,-20]]
    .map(([x,z]) => new THREE.Vector3(x,0,z)), true, 'centripetal').getPoints(80).slice(0,-1).map(p => [p.x,p.z]),
  landingLevel: SENIOR_ENTRY.landingY
};
{
  const group = new THREE.Group(); group.name = '高三楼前棋盘广场与树池';
  group.position.set(SENIOR_SCHOOL.x, 0, SENIOR_SCHOOL.z); group.rotation.y = SENIOR_SCHOOL.angle; group.scale.x=.90; scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xe1e0d4 });
  const gardenTurfTex = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#5c753a'; g.fillRect(0, 0, w, h);
    let ts = 31907; const tr = () => { ts = (Math.imul(ts, 1664525) + 1013904223) >>> 0; return ts / 4294967296; };
    for (let i = 0; i < 140; i++) {
      g.fillStyle = i % 3 === 0 ? 'rgba(136,128,74,0.34)' : (i % 3 === 1 ? 'rgba(66,94,40,0.32)' : 'rgba(112,130,62,0.26)');
      g.beginPath(); g.ellipse(tr() * w, tr() * h, 14 + tr() * 52, 10 + tr() * 38, tr() * 3.14, 0, Math.PI * 2); g.fill();
    }
    speckle(g, w, h, 4200, 0.09, false);
    speckle(g, w, h, 2200, 0.06, true);
  }, [3, 3]);
  const soil = new THREE.MeshLambertMaterial({ map: gardenTurfTex });
  const dark = new THREE.MeshLambertMaterial({ color: 0x425546 });
  function patch(name, points, y, material) {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 12, pos.getZ(i) / 12);
    const mesh = new THREE.Mesh(geo, material); mesh.position.y = y; mesh.name = name; group.add(mesh);
  }
  const pavingTex = makeTex(512, 512, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + y) / 32, v = (x - y) / 32;
      const joint = Math.abs(u - Math.round(u)) < 0.025 || Math.abs(v - Math.round(v)) < 0.025;
      const rgb = joint ? [123, 125, 118] : ((Math.floor(u) + Math.floor(v)) & 1) ? [157, 151, 138] : [225, 225, 214];
      const i = (y * w + x) * 4;
      img.data[i] = rgb[0]; img.data[i + 1] = rgb[1]; img.data[i + 2] = rgb[2]; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, [1, 1]);
  const paving = new THREE.MeshLambertMaterial({ map: pavingTex });
  patch('高三楼前斜向棋盘广场', SENIOR_FORECOURT.plaza, 0.075, paving);
  patch('高三楼入口近前棋盘地面',[[-39,-37],[-.8,-37],[-.8,-20],[-39,-20]],.078,paving);
  patch('高三楼东侧连续花坛', SENIOR_FORECOURT.garden, 0.22, soil);
  const g = SENIOR_FORECOURT.garden;
  g.forEach((a, i) => {
    const b = g[(i + 1) % g.length];
    campusBeam(group, '花坛浅色弧折边石', [a[0], 0.16, a[1]], [b[0], 0.16, b[1]], 0.24, white);
  });
  // 楼前与操场之间的步行联系，用斜向铺装收拢成清楚的入口方向。
  patch('操场至高三楼入口铺装', [[-35, -43], [-13, -50], [-3, -52], [-6, -55], [-28, -53], [-40, -45]], 0.065, paving);
  campusBox(group, '入口广场靠楼坐凳', 2, 0.30, -17.3, 8, 0.60, 0.65, white);
  const island = new THREE.Mesh(new THREE.CircleGeometry(3.5, 32), soil);
  island.rotation.x = -Math.PI / 2; island.position.set(-37.8, 0.2, -31); island.scale.y = 1.30;
  island.name = '采光井前独立弧形树池'; group.add(island);
  const islandRing = new THREE.Mesh(new THREE.RingGeometry(3.5, 3.85, 40), white);
  islandRing.rotation.x = -Math.PI / 2; islandRing.scale.y = 1.30;
  islandRing.position.set(-37.8, 0.22, -31); group.add(islandRing);
  // 分别对应楼前树带、跑道弧边树簇和采光井前独立大树，园路中心留空。
  const trees = [[11,-36.5,3.1],[17,-34.8,2.8],[22,-32.2,2.5],[39.7,-20.2,2.6],
    [45,-21,3.0],[46,-27,3.1],[43,-33.5,3.3],[37,-36.7,3.7],[30,-37,3.4],
    [22,-35.5,3.6],[16,-33,3.0],[11.8,-33.2,3.5],[-37.8,-31,3.8]];
  group.userData.planting={broadleaf:trees.map(t=>t.slice()),palms:[[38.8,-24.2],[39.6,-28],[27,-35.5]],
    basis:'aerial-clusters-and-museum-garden-photo',hiddenTreesEstimated:true};
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.25, 3.8, 6),
    new THREE.MeshLambertMaterial({ color: 0x6b5540 }), trees.length);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2),
    new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), trees.length * 3);
  trunks.name = '高三楼前庭树干'; crowns.name = '高三楼前庭密集树冠';
  const dummy = new THREE.Object3D(), color = new THREE.Color();
  const palette = [0x476536, 0x577342, 0x3d5d31, 0x6a8150];
  trees.forEach(([x, z, r], i) => {
    dummy.position.set(x, 2.1, z); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, i * 1.27, 0); dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    [[0, 5.1, 0, 1.0], [-0.45, 4.6, 0.22, 0.76], [0.42, 5.4, -0.2, 0.73]].forEach(([dx, y, dz, s], k) => {
      dummy.position.set(x + dx * r, y, z + dz * r); dummy.scale.set(r * s, r * s * 0.72, r * s);
      dummy.rotation.set(0, i + k, 0); dummy.updateMatrix(); crowns.setMatrixAt(i * 3 + k, dummy.matrix);
      color.setHex(palette[(i + k) % palette.length]); crowns.setColorAt(i * 3 + k, color);
    });
  });
  trunks.instanceMatrix.needsUpdate = true; crowns.instanceMatrix.needsUpdate = true; crowns.instanceColor.needsUpdate = true;
  group.add(trunks, crowns);
  // 用户近景确认此处为校史馆，替换原来的简化占位楼。
  buildHistoryMuseum(group);
  buildHistoryMuseumGarden(group);

  function gardenPath(name, controls, width, material, y = 0.245, edged = true) {
    const curve = new THREE.CatmullRomCurve3(controls.map(([x,z]) => new THREE.Vector3(x,y,z)), false, 'centripetal');
    const verts = [], indices = [], edgeL = [], edgeR = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, p = curve.getPoint(t), tangent = curve.getTangent(t);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize().multiplyScalar(width / 2);
      const l = p.clone().add(normal), r = p.clone().sub(normal);
      verts.push(l.x,l.y,l.z,r.x,r.y,r.z); edgeL.push(l); edgeR.push(r);
      if (i < 48) { const j = i * 2; indices.push(j,j+1,j+2,j+1,j+3,j+2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(verts,3));
    geo.setIndex(indices); geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo,material); mesh.name = name; group.add(mesh);
    if (edged) [edgeL,edgeR].forEach(points => {
      for (let i=0; i<points.length-1; i++) {
        const a=points[i],b=points[i+1];
        campusBeam(group,'前庭弯曲园路边石',[a.x,y+0.045,a.z],[b.x,y+0.045,b.z],0.12,white);
      }
    });
  }
  const pathMat = new THREE.MeshLambertMaterial({ color: 0xd8d5c5, side: THREE.DoubleSide });
  gardenPath('广场至前庭小楼弯曲步道', [[-1,-18.3],[5,-18],[9,-23],[10,-28],[10,-32.5]], 1.5,pathMat,.245,false);
  gardenPath('前庭绕楼园路', [[10,-29],[14,-27],[18,-25.5],[20.8,-22.2],[23,-17.2],[38,-17.2],[40,-23],[38,-31.5],[29,-32],[25,-30.7]], 1.15,pathMat,.245,false);
  gardenPath('通往高二楼连接处的小径', [[42,-26],[47,-24],[50,-19],[52,-14]], 1.55,pathMat);
  // 绿篱沿花坛曲线围合，中心保留园路和小楼入口。
  const hedgeMat = new THREE.MeshLambertMaterial({ color: 0x4d683e });
  gardenPath('前庭西侧弧形绿篱', [[9.5,-29],[10,-24],[12,-20],[16,-18]], 0.75,hedgeMat,0.85,false);
  gardenPath('前庭东侧弧形绿篱', [[34,-39],[44,-34],[49,-27],[49,-20]], 0.75,hedgeMat,0.85,false);
  [[11,-26.5],[20,-16],[44,-31]].forEach(([x,z]) => {
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.8,0.50,16),hedgeMat);
    bed.position.set(x,0.47,z); bed.scale.z=0.65; bed.name='前庭低矮灌木花坛'; group.add(bed);
  });

  // 大屏幕与孔子石像按卫星图正面朝西，屏幕长边沿地图南北方向。
  const F=SENIOR_FORECOURT_FEATURES;
  const features=new THREE.Group();features.name='高三楼门前大屏幕与孔子石像';features.position.set(F.originX,0,F.originZ);features.rotation.y=F.yaw;group.add(features);
  features.userData.layout={screen:F.screen,statue:F.statue,worldScreenNormal:[-1,0,0],mapExitDirection:[0,0,-1],facing:'west'};
  patch('大屏幕前连续棋盘铺装',F.apron.map(([x,z])=>forecourtFeaturePoint(x,z)),0.076,paving);
  patch('主入口至西向屏幕连接铺装',[[-12,-36],[3,-38],[5,-18],[-10,-22]],0.077,paving);
  const graniteTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#55595b';g.fillRect(0,0,w,h);
    let seed=198741;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<31000;i++){const v=Math.floor(65+random()*95);g.fillStyle='rgb('+v+','+(v+2)+','+(v+3)+')';
      const s=0.4+random()*1.6;g.fillRect(random()*w,random()*h,s,s);}
  },[3,2]);
  const granite=new THREE.MeshLambertMaterial({map:graniteTex});
  const lip=new THREE.MeshLambertMaterial({color:0x454e50});
  const screen=new THREE.Group();screen.name='高三楼门前大屏幕';screen.position.set(F.screen.x,0,F.screen.z);features.add(screen);
  const base=0.075,W=F.screen.width,H=F.screen.height,D=F.screen.depth;
  campusBox(screen,'大屏幕花岗岩实体背板',0,base+H/2,0,W,H,D,granite);
  campusBox(screen,'大屏幕花岗岩顶盖',0,base+H-0.02,-0.03,W+0.35,0.30,D+0.20,granite);
  campusBox(screen,'大屏幕浅石地脚',0,base+0.12,-0.04,W+0.12,0.24,D+0.12,white);
  campusBox(screen,'大屏幕内凹金属边框',0,base+2.70,-D/2-0.025,10.95,3.28,0.08,lip);
  const displayTex=makeTex(2048,640,(g,w,h)=>{
    const background=g.createLinearGradient(0,0,0,h);background.addColorStop(0,'#c5e1e7');background.addColorStop(0.65,'#edf3ed');background.addColorStop(1,'#f1d8dc');
    g.fillStyle=background;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(191,89,112,0.21)';g.beginPath();g.moveTo(0,h*0.76);g.bezierCurveTo(w*0.3,h*1.02,w*0.55,h*0.84,w,h*0.80);g.lineTo(w,h);g.lineTo(0,h);g.fill();
    g.fillStyle='#ae384a';g.textAlign='center';g.textBaseline='middle';g.font='bold 66px Microsoft YaHei, sans-serif';
    ['核','心','价','值','观'].forEach((c,i)=>g.fillText(c,120,110+i*90));
    const rows=[['国家层面','富强  民主  文明  和谐'],['社会层面','自由  平等  公正  法治'],['公民层面','爱国  敬业  诚信  友善']];
    rows.forEach(([label,values],i)=>{const y=155+i*155;
      g.fillStyle='#b34554';g.fillRect(270,y-43,270,86);g.fillStyle='#fff2e8';g.font='bold 54px Microsoft YaHei, sans-serif';g.fillText(label,405,y);
      g.fillStyle='#b54557';g.textAlign='left';g.font='bold 61px Microsoft YaHei, sans-serif';g.fillText(values,620,y,1330);g.textAlign='center';
    });
  });
  const display=new THREE.Mesh(new THREE.PlaneGeometry(10.6,2.96),new THREE.MeshPhongMaterial({map:displayTex,color:0xffffff,shininess:45,emissive:0x111717}));
  display.position.set(0,base+2.70,-D/2-0.071);display.rotation.y=Math.PI;
  display.name='门前大屏幕朝西显示面';screen.add(display);

  // 石像位于屏幕侧边草地，正面与大屏幕一致，保留长袍、拱手与长须轮廓。
  const statue=new THREE.Group();statue.name='高三楼前孔子石像';statue.position.set(F.statue.x,F.statue.baseY,F.statue.z);statue.scale.set(F.statue.scaleX,F.statue.scaleY,F.statue.scaleZ);features.add(statue);
  const stone=new THREE.MeshLambertMaterial({color:0xd7d7c9,flatShading:true});
  const relief=new THREE.MeshLambertMaterial({color:0x969c8e});
  const baseStone=new THREE.MeshLambertMaterial({color:0x8a9390});
  campusBox(features,'孔子像侧边草地',F.statue.x,0.14,F.statue.z,4.2,0.28,3.2,soil);
  const brick=new THREE.MeshLambertMaterial({color:0xad6447});
  campusBox(features,'孔子像草地红砖前缘',F.statue.x,0.16,F.statue.z-1.65,4.35,0.22,0.14,brick);
  campusBox(statue,'孔子石像底座下层',0,0.13,0,1.95,0.26,1.72,baseStone);
  campusBox(statue,'孔子石像铭文基座',0,0.60,0,1.74,0.68,1.50,baseStone);
  campusBox(statue,'孔子石像基座压顶',0,1.02,0,1.96,0.18,1.72,stone);
  campusBox(statue,'孔子石像足下石台',0,1.18,0,1.35,0.14,1.10,stone);
  function sculpt(name,geo,x,y,z,sx=1,sy=1,sz=1,material=stone){
    const mesh=new THREE.Mesh(geo,material);mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);statue.add(mesh);return mesh;
  }
  const robeProfile=[[0,0],[0.59,0],[0.65,0.10],[0.62,0.30],[0.52,0.90],[0.44,1.55],[0.47,2.08],[0.39,2.30],[0.25,2.43],[0,2.46]]
    .map(([r,y])=>new THREE.Vector2(r,y));
  sculpt('孔子像长袍主体',new THREE.LatheGeometry(robeProfile,24),0,1.25,0,1,1,0.73);
  [-1,1].forEach(side=>{
    const sleeve=sculpt('孔子像垂袖',new THREE.SphereGeometry(1,12,10),side*0.48,2.62,-0.05,0.25,0.92,0.29);
    sleeve.rotation.z=side*0.13;
    const upper=new THREE.Vector3(side*0.34,3.46,-0.02),lower=new THREE.Vector3(side*0.12,3.08,-0.49),delta=lower.clone().sub(upper);
    const arm=sculpt('孔子像拱袖手臂',new THREE.CylinderGeometry(0.24,0.30,delta.length(),12),0,0,0);
    arm.position.copy(upper.add(lower).multiplyScalar(0.5));arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    sculpt('孔子像拱手',new THREE.SphereGeometry(0.13,10,8),side*0.08,3.07,-0.57,1.15,0.75,0.8);
  });
  sculpt('孔子像颈部',new THREE.CylinderGeometry(0.14,0.19,0.28,12),0,3.69,0);
  sculpt('孔子像头部',new THREE.SphereGeometry(0.25,16,12),0,3.99,-0.01,0.88,1.13,0.84);
  sculpt('孔子像发冠',new THREE.SphereGeometry(0.235,12,8),0,4.15,0.015,0.96,0.47,0.89);
  sculpt('孔子像发髻',new THREE.SphereGeometry(0.11,12,8),0,4.32,0.05,1.0,0.58,0.88);
  sculpt('孔子像鼻梁',new THREE.SphereGeometry(0.05,8,6),0,3.99,-0.225,0.7,1.35,0.80);
  [-1,1].forEach(side=>{
    sculpt('孔子像眼部浅刻',new THREE.SphereGeometry(0.033,8,6),side*0.104,4.06,-0.215,1.2,0.35,0.45,relief);
    const brow=campusBox(statue,'孔子像眉弓',side*0.104,4.115,-0.215,0.15,0.035,0.045,stone);brow.rotation.z=side*0.12;
  });
  sculpt('孔子像长须',new THREE.CylinderGeometry(0.19,0.025,0.72,14),0,3.50,-0.29,1,1,0.68);
  sculpt('孔子像上唇胡须',new THREE.SphereGeometry(0.12,12,8),0,3.84,-0.22,1.25,0.38,0.48);
  // 袍褶沿衣襟垂落，使用细实体线条形成浅浮雕。
  for(let i=-2;i<=2;i++){
    const points=[new THREE.Vector3(i*0.07,3.1,-0.35),new THREE.Vector3(i*0.10,2.3,-0.36),new THREE.Vector3(i*0.15,1.45,-0.42)];
    sculpt('孔子像长袍衣褶',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),12,0.013,5,false),0,0,0,1,1,1,relief);
  }
  const inscriptionTex=makeTex(384,128,(g,w,h)=>{g.fillStyle='#8a9390';g.fillRect(0,0,w,h);g.fillStyle='#4b5954';g.font='bold 70px KaiTi, Microsoft YaHei, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('孔子像',w/2,h/2);});
  const inscription=new THREE.Mesh(new THREE.PlaneGeometry(1.22,0.39),new THREE.MeshLambertMaterial({map:inscriptionTex}));
  inscription.rotation.y=Math.PI;inscription.position.set(0,0.61,-0.756);inscription.name='孔子石像基座铭文';statue.add(inscription);
  batchStaticBoxes(statue);batchStaticBoxes(screen);

  // 显示屏两侧的陶盆与羽状绿植。
  const terracotta=new THREE.MeshLambertMaterial({color:0xa57b4a}),leafMat=new THREE.MeshLambertMaterial({color:0x6a883a});
  const pottedLeafGeometry=new THREE.SphereGeometry(1,6,4);
  [-1,1].forEach(side=>{
    const x=F.screen.x+side*4.65,z=F.screen.z-1.25;
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.48,0.35,0.58,16),terracotta);pot.position.set(x,0.365,z);pot.name='大屏幕前陶盆';features.add(pot);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(0.46,0.04,6,18),terracotta);rim.rotation.x=Math.PI/2;rim.position.set(x,0.66,z);features.add(rim);
    for(let k=0;k<9;k++){
      const a=k*Math.PI*2/9,p0=new THREE.Vector3(x,0.64,z),p1=new THREE.Vector3(x+Math.cos(a)*0.38,1.5,z+Math.sin(a)*0.38),p2=new THREE.Vector3(x+Math.cos(a)*0.95,1.05,z+Math.sin(a)*0.95);
      const curve=new THREE.QuadraticBezierCurve3(p0,p1,p2),stem=new THREE.Mesh(new THREE.TubeGeometry(curve,10,0.022,5,false),leafMat);features.add(stem);
      for(let j=2;j<=7;j++)[-1,1].forEach(s=>{
        const p=curve.getPoint(j/8),d=new THREE.Vector3(Math.cos(a+s*0.8),0.12,Math.sin(a+s*0.8));
        const leaflet=new THREE.Mesh(pottedLeafGeometry,leafMat);leaflet.position.copy(p.addScaledVector(d,0.14));leaflet.scale.set(0.10,0.035,0.30);leaflet.rotation.y=-a+s*0.8;features.add(leaflet);
      });
    }
  });
  const pottedLeaves=features.children.filter(o=>o.isMesh&&o.geometry===pottedLeafGeometry);
  const pottedBatch=new THREE.InstancedMesh(pottedLeafGeometry,leafMat,pottedLeaves.length);pottedBatch.name='大屏幕前盆栽细叶';
  pottedLeaves.forEach((mesh,i)=>{mesh.updateMatrix();pottedBatch.setMatrixAt(i,mesh.matrix);features.remove(mesh);});
  pottedBatch.instanceMatrix.needsUpdate=true;features.add(pottedBatch);
  batchStaticBoxes(features);


  // 小片棕榈和低绿篱补出照片里层次较低的绿化。
  const palmLeaf=new THREE.MeshLambertMaterial({color:0x52743d,side:THREE.DoubleSide});
  group.userData.planting.palms.forEach(([x,z],i)=>{
    const h=7.2+i*.45;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.15,.26,h,8),new THREE.MeshLambertMaterial({color:0x867157}));
    trunk.name='前庭棕榈树干';trunk.position.set(x,h/2,z);group.add(trunk);
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5+i*.4,points=[];
      for(let j=0;j<=8;j++){const t=j/8,r=3.1*t;
        const y=h+1.25*Math.sin(Math.PI*t)-1.0*t,w=.42*Math.sin(Math.PI*t);
        points.push(x+Math.cos(a)*r-Math.sin(a)*w,y,z+Math.sin(a)*r+Math.cos(a)*w,
          x+Math.cos(a)*r+Math.sin(a)*w,y,z+Math.sin(a)*r-Math.cos(a)*w);}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      const ids=[];for(let j=0;j<8;j++){const n=j*2;ids.push(n,n+1,n+2,n+1,n+3,n+2);}geo.setIndex(ids);geo.computeVertexNormals();
      const leaf=new THREE.Mesh(geo,palmLeaf);leaf.name='前庭棕榈下垂羽叶';group.add(leaf);
    }
  });
  batchStaticBoxes(group);
}

/* 高二—高三连接楼：顺两栋楼的转角折向，三层较低楼廊带连续平屋顶。 */
const EAST_SENIOR_LINK = {
  points: [new THREE.Vector3(73.5, 0, 86.8), new THREE.Vector3(72, 0, 93.5),
    new THREE.Vector3(61, 0, 102), seniorWorldPoint(54, 0, -4)],
  width: 7.4, floors: 3, floorH: 3.6, firstFloor: 3.62, height: 10.8
};
{
  const C = EAST_SENIOR_LINK, group = new THREE.Group(); group.name = '高二高三之间折线连接楼'; scene.add(group);
  group.userData.route = C.points.map(p => p.toArray());
  const white = new THREE.MeshLambertMaterial({ color: 0xe9e7dc });
  const gray = new THREE.MeshLambertMaterial({ color: 0xa4a99f });
  const metal = new THREE.MeshLambertMaterial({ color: 0xbec8bf });
  for (let seg = 0; seg < C.points.length - 1; seg++) {
    const a = C.points[seg], b = C.points[seg + 1], delta = b.clone().sub(a);
    const len = delta.length(), mid = a.clone().add(b).multiplyScalar(0.5), yaw = Math.atan2(delta.x, delta.z);
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const wallMat = new THREE.MeshLambertMaterial({ map: campusWindows(3, Math.max(2, Math.round(len / 3))) });
    const p = mid.clone().addScaledVector(right, 1.4);
    const body = campusBox(group, '连接楼教室体量', p.x, C.height / 2, p.z, 4.6, C.height, len + 0.35, wallMat);
    body.rotation.y = yaw;
    for (let f = 0; f <= C.floors; f++) {
      const y = f * C.floorH;
      const slab = campusBox(group, f === C.floors ? '连接楼连续平屋顶' : '连接楼连续楼板', mid.x,
        y - 0.10, mid.z, C.width, 0.24, len + 0.35, f === C.floors ? gray : white);
      slab.rotation.y = yaw;
      if (f > 0 && f < C.floors) {
        const ra = a.clone().addScaledVector(right, -C.width / 2), rb = b.clone().addScaledVector(right, -C.width / 2);
        campusBeam(group, '连接楼外廊浅色栏板', [ra.x, y + 0.42, ra.z], [rb.x, y + 0.42, rb.z], 0.55, white);
        campusBeam(group, '连接楼外廊扶手', [ra.x, y + 1.02, ra.z], [rb.x, y + 1.02, rb.z], 0.055, metal);
      }
    }
    const count = Math.max(2, Math.ceil(len / 3.5));
    for (let i = 0; i <= count; i++) {
      const p = a.clone().lerp(b, i / count).addScaledVector(right, -C.width / 2 + 0.1);
      campusBox(group, '连接楼外廊白柱', p.x, C.height / 2, p.z, 0.25, C.height, 0.25, white);
    }
    [-1, 1].forEach(side => {
      const ra = a.clone().addScaledVector(right, side * (C.width / 2 - 0.1));
      const rb = b.clone().addScaledVector(right, side * (C.width / 2 - 0.1));
      campusBeam(group, '连接楼屋顶女儿墙', [ra.x, C.height + 0.30, ra.z], [rb.x, C.height + 0.30, rb.z], 0.48, white);
    });
  }
  C.points.slice(1, -1).forEach(p => {
    for (let f = 0; f <= C.floors; f++) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 0.24, 24), f === C.floors ? gray : white);
      cap.position.set(p.x, f * C.floorH - 0.10, p.z); cap.name = '连接楼转角圆弧平台'; group.add(cap);
    }
  });
  const doorMat = new THREE.MeshLambertMaterial({ color: 0x506870 });
  const eastDoor = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), doorMat);
  eastDoor.position.set(73.5, C.firstFloor + 1.1, 86.818); eastDoor.name = '连接楼高二端入口'; group.add(eastDoor);
  const seniorDoor = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), doorMat);
  seniorDoor.position.copy(seniorWorldPoint(54.018, C.firstFloor + 1.1, -4));
  seniorDoor.rotation.y = SENIOR_SCHOOL.angle + Math.PI / 2; seniorDoor.name = '连接楼高三端入口'; group.add(seniorDoor);
  batchStaticBoxes(group);
}
