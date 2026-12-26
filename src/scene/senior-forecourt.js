/* 高三楼前庭：斜向棋盘铺装、东侧成片绿化与采光井前的弧形树池。 */
const SENIOR_FORECOURT_FEATURES = {
  originX:6.5,originZ:-27,yaw:Math.PI/2-SENIOR_SCHOOL.angle,
  screen:{x:0,z:0,width:12.6,height:4.7,depth:0.85},
  statue:{x:8.1,z:0.65,baseY:0.22,scaleX:1.0,scaleY:1.30,scaleZ:1.0,minimumHeight:5.69894},
  apron:[[-7.8,-8.5],[10.8,-8.5],[10.8,0.55],[-7.8,0.55]]
};
function forecourtFeaturePoint(x,z){
  const F=SENIOR_FORECOURT_FEATURES,c=Math.cos(F.yaw),s=Math.sin(F.yaw);
  return [F.originX+(x*c+z*s)/CAMPUS_PLAN.senior.sx,F.originZ+(-x*s+z*c)/CAMPUS_PLAN.senior.sz];
}
const SENIOR_FORECOURT = {
  plaza: [[-32,-18.5],[6,-18.5],[6,-42],[-8,-42],[-22,-47],[-32,-44]],
  garden: new THREE.CatmullRomCurve3([[9,-18],[20,-18.3],[38,-18.1],[48,-17],[50,-26],[43,-39.5],[32,-46.4],[15,-44.2],[9,-38],[8.2,-28],[8.2,-20]]
    .map(([x,z]) => new THREE.Vector3(x,0,z)), true, 'centripetal').getPoints(80).slice(0,-1).map(p => [p.x,p.z]),
  landingLevel: SENIOR_ENTRY.landingY
};
{
  const group = new THREE.Group(); group.name = '高三楼前棋盘广场与树池';
  placeOnSite(group,CAMPUS_PLAN.senior); scene.add(group);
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
  patch('高三楼入口近前棋盘地面',[[-32,-37],[-.8,-37],[-.8,-20],[-32,-20]],.078,paving);
  patch('高三楼东侧连续花坛', SENIOR_FORECOURT.garden, 0.22, soil);
  const g = SENIOR_FORECOURT.garden;
  g.forEach((a, i) => {
    const b = g[(i + 1) % g.length];
    campusBeam(group, '花坛浅色弧折边石', [a[0], 0.16, a[1]], [b[0], 0.16, b[1]], 0.24, white);
  });
  // 楼前与操场之间的步行联系，用斜向铺装收拢成清楚的入口方向。
  patch('操场至高三楼入口铺装', [[-32,-43],[-17,-43],[-9,-42],[-26,-49],[-39,-52],[-41,-43]], 0.065, paving);
  campusBox(group, '入口广场靠楼坐凳', 2, 0.30, -17.3, 8, 0.60, 0.65, white);
  // 分别对应楼前树带、跑道弧边树簇和采光井前独立大树，园路中心留空。
  const trees = [[10.8,-39.5,4.6],[16,-40.1,4.06],[22,-33.7,2.76],[39.7,-20.2,3.1],
    [45,-21,3.2],[46,-27,3.7],[43,-33.5,4.6],[37,-38.5,4.36],[30,-41,4.74],
    [22,-41.7,4.51],[16,-33,4.1],[11.8,-33.2,4.0],[-41.8,-43.3,4.1]];
  group.userData.planting={broadleaf:trees.map(t=>t.slice()),palms:[[20.1,-29.46],[22.37,-26.82],[27,-35.5]],
    basis:'aerial-clusters-and-museum-garden-photo',hiddenTreesEstimated:true};
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.25, 3.8, 6),
    new THREE.MeshLambertMaterial({ color: 0x6b5540 }), trees.length);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2),
    new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), trees.length * 3);
  trunks.name = '高三楼前庭树干'; crowns.name = '高三楼前庭密集树冠';
  const dummy = new THREE.Object3D(), color = new THREE.Color();
  const palette = [0x7f9742,0x8da951,0x425d3e,0x85973f];
  trees.forEach(([x, z, r], i) => {
    dummy.position.set(x, 2.1, z); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, i * 1.27, 0); dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    [[0, 5.1, 0, 1.0], [-0.45, 4.6, 0.22, 0.76], [0.42, 5.4, -0.2, 0.73]].forEach(([dx, y, dz, s], k) => {
      dummy.position.set(x+dx*r,y+.33*Math.cos(i)+(i>5&&i<9?1.32:.25),z+dz*r);dummy.scale.set(r*s,r*s*.88,r*s);
      dummy.rotation.set(0, i + k, 0); dummy.updateMatrix(); crowns.setMatrixAt(i * 3 + k, dummy.matrix);
      color.setHex(palette[(i + k) % palette.length]); crowns.setColorAt(i * 3 + k, color);
    });
  });
  trunks.instanceMatrix.needsUpdate = true; crowns.instanceMatrix.needsUpdate = true; crowns.instanceColor.needsUpdate = true;
  group.add(trunks, crowns);
  // 2 号片 00:27–31，白楼架空层脚下有一条暗绿树带，避开门廊和校史馆园路。
  const edging=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),
    new THREE.MeshLambertMaterial({color:0xffffff}),27);
  const leafColors=[0x476334,0x5a7841,0x47693b,0x3d6c31];
  let hedgeCount=0;
  for(let j=0;j<27;j++){
    const x=1.35+j*1.46,t=(x+4)/54,z=-11.17-6.8*Math.pow(Math.sin(Math.PI*t),1.35);
    if(x>9.6&&x<19.8)continue; // 让出通往校史馆的弯曲园路
    const h=1.51+.32*Math.sin(j*4.12);
    dummy.position.set(x,1.13+h*.59,z);dummy.rotation.set(.1,j*3.53,.08);
    dummy.scale.set(1.45,h*1.42,1.06);dummy.updateMatrix();edging.setMatrixAt(hedgeCount,dummy.matrix);
    edging.setColorAt(hedgeCount++,color.setHex(leafColors[j%4]));
    campusBox(group,'弧墙树带矮干',x,.50,z,.11,.98,.12,dark);
  }
  edging.count=hedgeCount;edging.name='弧墙下连续常绿灌木';group.add(edging);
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
  gardenPath('前庭绕楼园路', [[10,-29],[14,-27],[18,-25.5],[20.8,-22.2],[23,-17.2],[38,-17.2],[40,-23],[39,-32.7],[36,-34.8],[28,-34.9],[24.5,-34.2],[24,-30.7]], 1.15,pathMat,.245,false);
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
  const features=new THREE.Group();features.name='高三楼门前大屏幕与孔子石像';
  // 楼群校准了面宽，独立雕塑、显示屏仍保持自身的原始比例与正西朝向。
  features.matrixAutoUpdate=false;
  features.matrix.makeTranslation(F.originX,0,F.originZ)
    .multiply(new THREE.Matrix4().makeScale(1/CAMPUS_PLAN.senior.sx,1,1/CAMPUS_PLAN.senior.sz))
    .multiply(new THREE.Matrix4().makeRotationY(F.yaw));
  group.add(features);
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
  const displayTex=makeRecipe(2048,640,(g,w,h)=>{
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
  display.name='门前大屏幕朝西显示面';display.userData.noBatch=true;screen.add(display);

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


  // 2 号片 00:27–31。三棵棕榈的叶轴向上弯起，细羽片沿叶轴向两侧自然下垂。
  const leafMatPalm=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  leafMatPalm.userData.campusSurfaceHint='vegetation';
  const barkTex=makeTex(128,512,(c,w,h)=>{
    c.fillStyle='#96836a';c.fillRect(0,0,w,h);
    for(let j=0;j<35;j++){
      const y=j*h/35;
      c.fillStyle=j%2?'#b6a18a':'#aa9783';c.fillRect(0,y,w,2+j%3);
      c.fillStyle='#665746';c.fillRect(0,y+3,w,1.8);
    }
    speckle(c,w,h,1800,.22,false);
  });
  const barkPalm=new THREE.MeshLambertMaterial({map:barkTex});
  group.userData.planting.palms.forEach(([x,z],i)=>{
    const h=8.35+i*.72;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.157,.255,h,12),barkPalm);
    trunk.name='前庭棕榈树干';trunk.position.set(x,h/2,z);group.add(trunk);
    const pts=[],cols=[],indices=[];
    const add=(p,rgb,s)=>{pts.push(...p);cols.push(rgb.r*s,rgb.g*s,rgb.b*s);};
    // 每叶使用细分的中央叶轴和一对一对窄长的羽片，树冠共享同一个材质。
    const panel=(p0,p1,p2,p3,c,l)=>{
      const n=pts.length/3;
      add(p0,c,l*.75);add(p1,c,l);add(p2,c,l*.84);add(p3,c,l*1.15);
      indices.push(n,n+1,n+2,n+1,n+3,n+2);
    };
    for(let k=0;k<21;k++){
      const a=k*2.399+i*.4,ca=Math.cos(a),sa=Math.sin(a),rise=(k%4)/3;
      const length=3.08-.89*rise+.25*Math.sin(k*4.21);
      const hue=new THREE.Color([0x748c38,0x86a540,0x9fb236,0x91ae49][k%4]).convertSRGBToLinear();
      const at=(t,w=0,d=0)=>{
        const r=length*t,side=w+.25*Math.sin(t*3.62+k)*t;
        const y=h+(1.23+.62*rise)*Math.sin(Math.PI*t*.9)-(2.22-3.57*rise)*t-d;
        return [x+ca*r-sa*side,y,z+sa*r+ca*side];
      };
      for(let j=0;j<30;j++){
        const t=j/30,b=(j+1)/30;
        panel(at(t,-.026),at(t,.026),at(b,-.026),at(b,.026),hue,1.16);
        if(j<3)continue;
        for(const dir of [-1,1]){
          const w=dir*(.12+.55*Math.sin(Math.PI*t))*(1+.13*Math.sin(j*2.23+k*9.2));
          const q=.055+.083*t,drop=.51*Math.abs(w)+.04*Math.cos(k+j*.91),l=.8+.35*Math.sin(j*5.11+k*1.27+dir);
          const p=at(t+q,w*.62,drop*.31),m=at(t+q+.034,w*.62,drop*.31+.018);
          panel(at(t),at(t+.036),p,m,hue,l);
          panel(p,m,at(t+q*1.78,w,drop),at(t+q*1.78+.008,w,drop+.02),hue,l);
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
    const plant=new THREE.Mesh(geo,leafMatPalm);plant.userData.noCollision=true;
    plant.name='前庭棕榈下垂羽叶';group.add(plant);
  });
  batchStaticBoxes(group);
}

/* 竞赛楼。2 号片 30.20/51.30/58.47 秒。下层步行折线与上部天面分开定位。
 * 17.30 m 来自同帧高三端框比值，误差约 ±1.2 m。绝对层高、柱距、房间和背坡端均非实测。
 * 高二端的低顶保留原 10.82 m。上部浅色平顶沿一处主折角转向，贴高三端墙收平。
 */
const EAST_SENIOR_LINK = {
  points: [eastWorldPoint(73.5,0,eastLocalCourtPoint(73.5,86.8)[1]),new THREE.Vector3(61,0,91.5),
    new THREE.Vector3(44.8,0,115),seniorWorldPoint(54,0,-7.8)],
  firstFloor:3.62,walkwayOffset:-2.28,entrySteps:10,route:[],
  floors:3,floorH:3.60,lowBase:.02,base:6.50,slab:.24,parapet:.83,rail:.65,
  // 由卫星屋顶轮廓取两条长边。末端裁到现有高三东墙，不移动相邻楼及其梯厅。
  front:[[56.84,90.20],[40.95,112.95]].map(([x,z])=>new THREE.Vector3(x,0,z)),
  rear:[[67.1,93.92],[51.85,116.24]].map(([x,z])=>new THREE.Vector3(x,0,z))
};
{
  const C = EAST_SENIOR_LINK, group = new THREE.Group(); group.name = '高二高三之间折线连接楼'; scene.add(group);
  group.userData.route = C.points.map(p => p.toArray());
  const white = new THREE.MeshLambertMaterial({color:0xeeeae1}),gray=new THREE.MeshLambertMaterial({color:0xa4a99f});
  const metal=new THREE.MeshLambertMaterial({color:0x888e8b}),trim=new THREE.MeshLambertMaterial({color:0xceccc3});
  const paint=new THREE.MeshLambertMaterial({color:0xdddcd4}),shade=new THREE.MeshPhongMaterial({color:0x46545b,opacity:.57,transparent:true,depthWrite:false});
  white.userData.campusSurfaceHint='tile';paint.userData.campusSurfaceHint='paint';
  const B=C.points.length-1;
  const normals=C.points.slice(1).map((p,i)=>{
    const d=p.clone().sub(C.points[i]).normalize();return new THREE.Vector3(d.z,0,-d.x);
  });
  for(let i=0;i<=B;i++){
    const incoming=normals[Math.max(0,i-1)],outgoing=normals[Math.min(B-1,i)];
    const side=incoming.clone().add(outgoing).normalize();
    C.route.push(C.points[i].clone().addScaledVector(side,C.walkwayOffset/side.dot(incoming)));
  }
  const eastEnd=(x,z)=>seniorWorldPoint(x,0,z);
  const F=C.front,R=C.rear;
  F.push(eastEnd(50.19,-9.59),eastEnd(50.19,-.44));
  R.push(eastEnd(61.47,-9.59),eastEnd(61.47,-.44));
  // 贴东墙的一截仍属同一屋面。高三已有过渡块在下两排内部，板边依其占位退让。
  const lowP=C.points[0],LF=C.lowFront=[lowP.clone().setX(lowP.x-3.72),F[0].clone().lerp(R[0],.044)];
  const LR=C.lowRear=[lowP.clone().setX(lowP.x+3.72),F[0].clone().lerp(R[0],.729)];
  const roof=C.height=C.base+C.floors*C.floorH,lowRoof=C.lowBase+C.floors*C.floorH;
  const outline=C.outline=[...F,...R.slice().reverse()];
  group.userData.competition={outline: outline.map(p=>[p.x,p.z]),windowRows:C.floors,
    floorLevels:[0,1,2,3].map(f=>C.base+f*C.floorH),lowRoof,estimated:true};
  const lerp=(a,b,t)=>a.clone().lerp(b,t);
  function plate(name,path,y,thickness,material=white){
    const shape=new THREE.Shape(path.map(p=>new THREE.Vector2(p.x,-p.z)));
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false});
    g.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(g,material);m.name=name;m.position.y=y-thickness;group.add(m);return m;
  }
  function edge(name,a,b,lo,hi,width,mat=white){
    const p=lerp(a,b,.5),d=b.clone().sub(a);
    const m=campusBox(group,name,p.x,(lo+hi)/2,p.z,width,hi-lo,d.length()+.012,mat);
    m.rotation.y=Math.atan2(d.x,d.z);return m;
  }
  function postAt(name,p,lo,hi,size,mat=white){
    return campusBox(group,name,p.x,(lo+hi)/2,p.z,size,hi-lo,size,mat);
  }
  function border(name,a,b,y,high){
    const h=high?C.parapet:.55;
    edge(name+'女儿墙',a,b,y-.04,y+h-.052,.17);
    edge(name+'压顶',a,b,y+h-.052,y+h,.204,trim);
    if(!high)return;
    // 高二楼正面全景右缘可辨浅色栏板上方的细竖杆。分格、粗细按照片估算。
    const top=y+h+C.rail,count=Math.ceil(a.distanceTo(b)/.178);
    for(const v of [y+h+.082,top-.106,top-.018])
      edge('竞赛楼屋面金属横杆',a,b,v-.018,v+.018,.04,metal);
    for(let i=0;i<count;i++)
      postAt('竞赛楼屋面细栏杆',lerp(a,b,i/count),y+h,top-.022,i%9?.024:.044,metal);
  }
  function band(a,b,y){
    edge('竞赛楼凹廊外沿白梁',a,b,y-.65,y,.205);
    edge('竞赛楼白色廊栏板',a,b,y,y+.996,.155);
    edge('竞赛楼廊栏压顶',a,b,y+.996,y+1.05,.185,trim);
  }
  // 对角拼接处共用边界。室内门窗和背墙使用同一组端点。
  C.cross=(j,t,d)=>{
    const front=j<0?LF:F,rear=j<0?LR:R,i=Math.max(0,j);
    return lerp(lerp(front[i],rear[i],d),lerp(front[i+1],rear[i+1],d),t);
  };
  C.gallery=[.373,.254,.256,.256];
  function joists(j,y,count){
    const frac=C.gallery[j+1];
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,a=C.cross(j,t,.015),b=C.cross(j,t,frac);
      edge('竞赛楼廊内横梁',a,b,y-.46,y-.23,.18,paint);
      const p=C.cross(j,t-.082,frac*.5),q=C.cross(j,t-.043,frac*.5);
      edge('连楼廊下灯座',p,q,y-.317,y-.235,.21,trim);
      edge('连楼廊下灯管',p,q,y-.34,y-.317,.142,white);
    }
  }
  // 低段的台基、旧入口与 3.62 m 通道沿用原标高。靠高二蓝檐处的屋面不随主体抬升。
  const lowPath=[LF[0],LF[1],LR[1],LR[0]];
  for(let f=0;f<=C.floors;f++){
    const y=C.lowBase+C.floorH*f;
    plate(f===C.floors?'竞赛楼高二端低平屋面':'竞赛楼低段楼板',lowPath,y,C.slab,f===C.floors?campusRoofFinish('mid'):white);
    if(f===C.floors)break;
    if(f)band(...LF,y);
    joists(-1,y+C.floorH,2);
    if(f!==1){
      edge('竞赛楼低段高二封边',LF[0],C.cross(-1,0,C.gallery[0]),y,y+3.36,.155);
      edge('竞赛楼低段廊端封边',LF[1],C.cross(-1,1,C.gallery[0]),y,y+3.36,.155);
    }
  }
  for(let i=0;i<=3;i++)postAt('竞赛楼低段外廊柱',lerp(...LF,i/3),.02,lowRoof,.24);
  for(const e of [LF,LR])border('竞赛楼低段',...e,lowRoof,false);
  edge('竞赛楼低段边梁',...LF,lowRoof-.51,lowRoof,.20);
  // 有窗主体。最下排廊板下面仍有独立可走的高二至高三换层路线。
  const core=[eastEnd(50.19,-7.92),eastEnd(54.29,-7.92),eastEnd(54.29,-.44)];
  for(let f=0;f<=C.floors;f++){
    const y=C.base+f*C.floorH,top=f===C.floors;
    const path=f<2?[F[0],F[1],F[2],...core,R[3],R[2],R[1],R[0]]:outline;
    plate(top?'竞赛楼折角平屋面':'竞赛楼分层楼板',path,y,C.slab,top?campusRoofFinish('pale'):white);
    for(let j=0;j<2;j++){
      const a=F[j],b=F[j+1];
      if(top){
        edge('竞赛楼屋檐下挂梁',a,b,y-.67,y,.214);
        border('竞赛楼前檐',a,b,y,true);
      }else{
        band(a,b,y);
        joists(j,y+C.floorH,j?2:4);
      }
    }
    if(top)break;
    edge('竞赛楼高二端廊侧封边',F[0],C.cross(0,0,C.gallery[1]),y,y+3.36,.162);
    // 画面只确认靠高三端的延伸轮廓和山侧横向分带。原有末端小室以外只留采光过渡区。
    for(let j=f===2?2:1;j<=2;j++){
      const a=R[j],b=R[j+1];
      edge('竞赛楼山侧窗槛',a,b,y,y+.96,.164);
      edge('竞赛楼山侧上梁',a,b,y+2.65,y+3.36,.164);
      edge('竞赛楼山侧深色窗带',a,b,y+.96,y+2.65,.04,shade);
      const n=Math.ceil(a.distanceTo(b)/1.43);
      for(let k=0;k<=n;k++)postAt('竞赛楼山侧窗梃',lerp(a,b,k/n),y+.94,y+2.67,.092,trim);
    }
    const v=f<2?core[2]:F[3];
    edge('竞赛楼高三端山墙',v,R[3],y,y+3.36,.18);
    edge('竞赛楼高三接缝墙',F[2],f<2?core[0]:F[3],y,y+3.36,.16);
    if(f<2){
      edge('竞赛楼贴原过渡块前墙',core[0],core[1],y,y+3.36,.128);
      edge('竞赛楼贴原过渡块侧墙',core[1],core[2],y,y+3.36,.128);
    }
  }
  for(const [a,b] of [[F[3],R[3]],[R[3],R[2]],[R[2],R[1]],[R[1],R[0]],[R[0],F[0]]])
    border('竞赛楼背坡',a,b,roof,true);
  // 屋面近似为水平，不添未获证实的楼梯间。直边分仓线止在女儿墙内侧。
  for(const [j,n] of [[0,4],[1,2],[2,2]])for(let k=1;k<n;k++)
    edge('竞赛楼天面分仓缝',C.cross(j,k/n,.015),C.cross(j,k/n,.985),roof,roof+.008,.038,gray);
  for(const p of [F[0],F[2]])postAt('竞赛楼凹廊端部细柱',p,C.base-.17,roof,.206);
  for(let j=0;j<3;j++){
    const n=[4,2,2][j];
    for(let i=0;i<n;i++){
      const t=i/n,p=C.cross(j,t,.978);
      postAt('竞赛楼山侧架空柱',p,0,C.base-C.slab,.37);
      if(j<2){
        const q=C.cross(j,t,.008);
        postAt('竞赛楼外沿架空白柱',q,0,C.base-.54,.284);
        edge('竞赛楼架空层托梁',q,p,C.base-.50,C.base-C.slab,.29);
      }
    }
  }
  postAt('竞赛楼山侧端柱',C.cross(2,1,.978),0,C.base-C.slab,.37);
  // 卫星图 (265,294) 到 (301,273) 的白边斜接高三。2 号片 30.20 和 51.30 秒
  // 可见下部两排洞口及上部透空收边。沿用高三的结构层线，梁厚和遮挡区构造为推估。
  const frameStart=F[1],wallX=38.30;
  const wallZ=x=>-9-6.8*Math.pow(Math.sin(Math.PI*(x+4)/54),1.35);
  const frameEnd=eastEnd(wallX,wallZ(wallX)-.11);
  const frame=Array.from({length:4},(_,i)=>lerp(frameStart,frameEnd,i/3));
  const ties=frame.map((p,i)=>i===0?F[2]:eastEnd(wallX+(3-i)*3.90,wallZ(wallX+(3-i)*3.90)));
  const sRoof=SENIOR_SCHOOL.height,sBase=sRoof-5*SENIOR_SCHOOL.floorH,top=sRoof+2.235;
  const topBeam=sRoof+.53,frameYaw=Math.atan2(frameEnd.x-frameStart.x,frameEnd.z-frameStart.z);
  group.userData.competition.frame=frame.map(p=>[p.x,p.z]);
  frame.forEach((p,i)=>{
    if(i<3)postAt('竞赛楼接缝架空柱',p,0,sBase-.12,.33);
    const high=i===3?sRoof+.86:top;
    const m=campusBox(group,'高三弧墙端部格栅竖框',p.x,(high+sBase)/2,p.z,.44,high-sBase,.46,white);
    m.rotation.y=frameYaw;
    if(i<3){
      edge('端部透空回梁',p,ties[i],i===1?top-.35:topBeam,top,.33);
      postAt('端头天面透空柱',ties[i],sRoof,top,.36);
    }
  });
  // 只做画面可辨的框、梁和斜边。上部留空，不延伸教室、不建立假楼梯。
  for(let j=0;j<3;j++){
    const a=frame[j],b=frame[j+1];
    for(let k=0;k<3;k++){
      const y=sBase+k*SENIOR_SCHOOL.floorH;
      edge('走廊端头灰白横梁',a,b,y-.36,y,.44);
      edge('走廊端头白栏板',a,b,y,k===2?C.base+2*C.floorH+.67:y+1.02,.24);
      if(k<2)edge('端框内侧挑檐',a,b,y-.24,y,.93,paint);
    }
    edge('竞赛楼接缝透空层横梁',a,b,roof-.39,roof+.51,.29);
    if(j===0)edge('端框中竖板',lerp(a,b,.65),lerp(a,b,1.34),roof-.75,roof+2.85,.40);
    if(j===2){
      edge('竞赛楼接高三端梁',a,b,roof+.51,sRoof+.86,.32);
    }else edge('端头透空白檐梁',a,b,topBeam,top,.39);
  }
  for(let j=0;j<3;j++){
    for(const y of [sBase+2*SENIOR_SCHOOL.floorH,roof])
      edge('端框侧向拉梁',frame[j],ties[j],y-.36,y+.08,.31);
  }
  // 换层口只改与斜板搭接的上平台边线。保留原入口、下口、10 级踏步及两侧扶手的坐标。
  const a=C.points[B-1],b=C.points[B],axis=b.clone().sub(a),len=axis.length(),endY=SENIOR_ENTRY.landingY;
  axis.normalize();
  const yaw=Math.atan2(axis.x,axis.z),side=normals[B-1];
  const edgeOfWalk=(x,u=0)=>a.clone().addScaledVector(side,x).addScaledVector(axis,u);
  const offset=C.route[2].clone().sub(a).divideScalar(C.walkwayOffset);
  const banks=[[LF[1],a.clone().addScaledVector(offset,-3.655),edgeOfWalk(-3.655,.12)],
    [C.cross(-1,1,C.gallery[0]),a.clone().addScaledVector(offset,-.865),edgeOfWalk(-.865,.12)]];
  banks.forEach(bank=>{
    edge('竞赛楼通行层承边梁',bank[0],bank[1],C.firstFloor-.47,C.firstFloor-.14,.244,gray);
    for(let j=0;j<2;j++){
      const p=bank[j],q=bank[j+1];
      edge('竞赛楼通行层实栏板',p,q,C.firstFloor-.21,C.firstFloor+.91,.154);
      edge('竞赛楼通行层扶手',p,q,C.firstFloor+.91,C.firstFloor+1.035,.176,metal);
    }
    for(const t of [.2,.4,.6,.8,1])
      postAt('竞赛楼通行层桥下柱',lerp(bank[0],bank[1],t),0,C.firstFloor-.22,.32,gray);
  });
  plate('竞赛楼通行层折角平台',[...banks[0],...banks[1].slice().reverse()],C.firstFloor,.24,gray);
  function along(name,u0,u1,x,w,y0,y1,m){
    const p=a.clone().addScaledVector(axis,(u0+u1)/2).addScaledVector(side,x);
    const part=campusBox(group,name,p.x,(y0+y1)/2,p.z,w,y1-y0,u1-u0,m);
    part.rotation.y=yaw;return part;
  }
  const head=3.9,run=.315,tail=head+run*C.entrySteps;
  along('连楼下行梯上平台',.12,head,-2.26,2.87,0,C.firstFloor,gray);
  along('高三连楼东端下平台',tail,len+.16,-2.26,2.87,0,endY,gray);
  const post=(u,h,dx)=>a.clone().addScaledVector(axis,u).addScaledVector(side,dx).setY(h).toArray();
  schoolStairs.flight(group,{id:'link',floor:1,space:'world',name:'折线连楼换层踏步',
    start:post(tail,endY,-2.26),end:post(head,C.firstFloor,-2.26),width:2.87,
    count:C.entrySteps,solidBase:0,outer:[-1,1]});
  for(const x of [-3.655,-.865]){
    schoolStairs.rail(group,'连楼换层上平台',post(.12,C.firstFloor,x),post(head,C.firstFloor,x));
    schoolStairs.rail(group,'连楼换层下平台',post(tail,endY,x),post(len,endY,x));
    for(const [u,y,d] of [[head,C.firstFloor,-1],[tail,endY,1]]){
      along('连楼换层梯挡板平收',Math.min(u,u+.32*d),Math.max(u,u+.32*d),x,.116,y-.024,y+.232,white);
      campusBeam(group,'连楼换层斜扶手落头',post(u,y+1.016+(C.firstFloor-endY)/C.entrySteps/2,x),
        post(u+.32*d,y+1.035,x),.059,schoolStairs.cap).userData.noSupport=true;
    }
  }
  for(let i=0;i<C.route.length;i++)C.route[i].y=i<B?C.firstFloor:endY;
  group.userData.walkway=C.route.map(p=>p.toArray());
  const inset=new THREE.MeshLambertMaterial({color:0x62757b});
  for(const [i,label] of [[0,'高二'],[B,'高三']]){
    const p=C.route[i],dir=normals[i===0?0:B-1];
    const angle=Math.atan2(-dir.z,dir.x);
    for(const s of [-1,1]){
      const m=campusBox(group,'连接楼'+label+'端入口门框',p.x+dir.x*s*1.01,p.y+1.25,p.z+dir.z*s*1.01,.12,2.5,.19,white);
      m.rotation.y=angle;
    }
    const lintel=campusBox(group,'连接楼'+label+'端入口',p.x,p.y+2.56,p.z,2.15,.18,.21,inset);
    lintel.rotation.y=angle;
  }
  batchStaticBoxes(group);
}
