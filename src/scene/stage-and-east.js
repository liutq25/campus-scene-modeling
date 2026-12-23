/* ==========================================================
   小礼台两侧看台：北侧青蓝；南侧青蓝、通道、青蓝、黄台阶
   所有踏步共用一组标高，后方平台与教学楼转角相接。
   ========================================================== */
const EAST_STAND = {
  front: 53.8, rowDepth: 1.25, rows: 8, rowRise: 0.435, base: 0.14,
  back: 63.8, landingEnd: 66.8, height: 3.62
};
{
  const group = new THREE.Group();
  group.name = '礼台两侧彩色看台与通行楼梯';
  scene.add(group);
  const cyan = new THREE.MeshLambertMaterial({ color: 0x48bdce });
  const cyanRiser = new THREE.MeshLambertMaterial({ color: 0x2e9daf });
  const yellow = new THREE.MeshLambertMaterial({ color: 0xe9b529 });
  const yellowRiser = new THREE.MeshLambertMaterial({ color: 0xca8f19 });
  const red = new THREE.MeshLambertMaterial({ color: 0xb93b32 });
  const concrete = new THREE.MeshLambertMaterial({ color: 0xd8d3c6 });
  const tread = new THREE.MeshLambertMaterial({ color: 0xe8e3d6 });
  const wall = new THREE.MeshLambertMaterial({ color: 0xeee9dc });
  const metal = new THREE.MeshLambertMaterial({ color: 0xafbdb9 });
  const S = EAST_STAND;
  // 新照片中红色塑胶一直铺到看台和礼台脚下；内沿顺接原跑道弧线。
  const apronPoints = [];
  for (let z = -43; z <= 57; z += 2) {
    const dz = Math.max(0, Math.abs(z) - TRACK.L / 2);
    const edgeX = Math.sqrt(Math.max(0, TRACK.RO * TRACK.RO - dz * dz));
    apronPoints.push(new THREE.Vector2(edgeX - 0.16, -z));
  }
  apronPoints.push(new THREE.Vector2(S.front, -57), new THREE.Vector2(S.front, 43));
  const apronGeo = new THREE.ShapeGeometry(new THREE.Shape(apronPoints));
  apronGeo.rotateX(-Math.PI / 2);
  const apron = new THREE.Mesh(apronGeo, new THREE.MeshLambertMaterial({ map: trackTex }));
  apron.name = '礼台看台前红色塑胶衔接区';
  apron.position.y = 0.146;
  group.add(apron);
  function box(name, x, y, z, w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.name = name;
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }
  // 用端点构造扶手，保证斜率与楼梯的上升方向一致。
  function rail(a, b, radius = 0.032) {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b);
    const delta = q.clone().sub(p);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, delta.length(), 6), metal);
    m.position.copy(p.add(q).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    group.add(m);
  }
  function buildStand(name, z0, z1, seatMat, riserMat) {
    const len = z1 - z0, zc = (z0 + z1) / 2;
    for (let i = 0; i < S.rows; i++) {
      const top = S.base + (i + 1) * S.rowRise;
      const x = S.front + i * S.rowDepth;
      const step = box(`${name}第${i + 1}级`, x + S.rowDepth / 2, top / 2, zc,
        S.rowDepth, top, len, riserMat);
      step.userData = { kind: 'stand', row: i + 1, top };
      box('', x + S.rowDepth / 2, top - 0.025, zc, S.rowDepth, 0.05, len, seatMat);
    }
  }
  function landing(name, z0, z1) {
    box(name, (S.back + S.landingEnd) / 2, S.height / 2, (z0 + z1) / 2,
      S.landingEnd - S.back, S.height, z1 - z0, concrete);
    box('', (S.back + S.landingEnd) / 2, S.height - 0.025, (z0 + z1) / 2,
      S.landingEnd - S.back, 0.05, z1 - z0, tread);
  }
  function stairs(name, z0, z1, withRails = true) {
    const steps = 24, run = (S.back - S.front) / steps;
    const rise = (S.height - S.base) / steps, zc = (z0 + z1) / 2;
    for (let i = 0; i < steps; i++) {
      const top = S.base + (i + 1) * rise;
      const step = box(`${name}第${i + 1}级`, S.front + (i + 0.5) * run,
        top / 2, zc, run, top, z1 - z0, concrete);
      step.userData = { kind: 'stair', row: i + 1, top, rise, run };
      // 浅色防滑踏面和前缘，通行楼梯与宽看台踏步清楚区分。
      box('', S.front + (i + 0.5) * run, top - 0.018, zc, run, 0.036, z1 - z0, tread);
      box('', S.front + i * run + 0.055, top + 0.004, zc,
        0.035, 0.008, z1 - z0 - 0.10, concrete);
    }
    const profile = new THREE.Shape();
    profile.moveTo(S.front, S.base);
    profile.lineTo(S.landingEnd, S.base);
    profile.lineTo(S.landingEnd, S.height + 0.12);
    profile.lineTo(S.back, S.height + 0.12);
    profile.lineTo(S.front, S.base + rise + 0.12);
    profile.closePath();
    const cheekGeo = new THREE.ExtrudeGeometry(profile, { depth: 0.12, bevelEnabled: false });
    [z0 - 0.12, z1].forEach(z => {
      const cheek = new THREE.Mesh(cheekGeo, wall);
      cheek.position.z = z;
      group.add(cheek);
    });
    if (withRails) [z0 - 0.06, z1 + 0.06].forEach(z => {
      rail([S.front, S.base + rise + 0.88, z], [S.back, S.height + 0.88, z]);
      rail([S.back, S.height + 0.88, z], [S.landingEnd, S.height + 0.88, z]);
      for (let i = 0; i <= 6; i++) {
        const x = S.front + (S.back - S.front) * i / 6;
        const y = S.base + rise + (S.height - S.base - rise) * i / 6;
        rail([x, y, z], [x, y + 0.88, z], 0.024);
      }
      rail([S.landingEnd, S.height, z], [S.landingEnd, S.height + 0.88, z], 0.024);
    });
  }

  buildStand('北侧青蓝看台', -42, -20.8, cyan, cyanRiser);
  stairs('礼台北侧楼梯', -20.8, -18.4);
  landing('北侧看台后平台', -42, -18.4);
  stairs('礼台南侧楼梯', 18.4, 20.8);
  buildStand('南侧近礼台青蓝看台', 20.8, 26.8, cyan, cyanRiser);
  stairs('南侧看台中间通道', 26.8, 29.2);
  buildStand('南侧中段青蓝看台', 29.2, 36.2, cyan, cyanRiser);
  buildStand('蓝黄分界红色踏步', 36.2, 36.8, red, red);
  buildStand('南侧黄色看台', 36.8, 53, yellow, yellowRiser);
  buildStand('黄看台端部红色踏步', 53, 53.6, red, red);
  stairs('教学楼转角出入口楼梯', 53.6, 56.4);
  landing('南侧看台后平台', 18.4, 56.4);

  // 上平台后缘的矮墙：楼梯端部留口，避免封住教学楼通道。
  [[-42, -18.4], [18.4, 53.6]].forEach(([z0, z1]) => {
    box('看台后沿矮墙', 67.03, S.height + 0.47, (z0 + z1) / 2,
      0.42, 0.94, z1 - z0, wall);
    box('', 67.03, S.height + 0.97, (z0 + z1) / 2, 0.5, 0.06, z1 - z0, tread);
  });
  // 北端侧墙随踏步升高，不用整块高墙遮住蓝色看台。
  for (let i = 0; i < S.rows; i++) {
    const top = S.base + (i + 1) * S.rowRise;
    box('', S.front + (i + 0.5) * S.rowDepth, top / 2, -42.12,
      S.rowDepth, top, 0.24, wall);
  }
  const slogan = makeTex(2048, 128, (g, w, h) => {
    g.fillStyle = '#b62223'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe499'; g.font = 'bold 58px "Microsoft YaHei",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('团结进取  奋力拼搏    阳光体育  健康成长', w / 2, h / 2);
  });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(32.5, 0.88),
    new THREE.MeshLambertMaterial({ map: slogan }));
  banner.name = '南侧看台后沿红色标语';
  banner.rotation.y = -Math.PI / 2;
  banner.position.set(66.805, S.height + 0.48, 36);
  group.add(banner);

  // 主席台长桌与椅子。
  const cloth = new THREE.MeshLambertMaterial({ color: 0xbba383 });
  const wood = new THREE.MeshLambertMaterial({ color: 0x604637 });
  box('主席台长桌', 59, 1.28, 0, 0.9, 0.75, 12.5, cloth);
  box('', 59, 1.69, 0, 1, 0.08, 12.7, wood);
  [-4.5, -1.5, 1.5, 4.5].forEach(z => box('', 60.1, 1.15, z, 0.55, 0.5, 0.55, wood));

  // 北侧上平台的小红棚：矩形薄顶、白色细柱。
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 5.8), red);
  canopy.name = '北看台后红棚';
  canopy.position.set(65.1, S.height + 1.75, -33.8);
  canopy.rotation.z = 0.08;
  group.add(canopy);
  [63.8, 66.4].forEach(x => [-36.1, -31.5].forEach(z =>
    box('', x, S.height + 0.8, z, 0.07, 1.6, 0.07, wall)));
  batchStaticBoxes(group);
}

/* 高二楼：两栋独立教学楼，中间为湖；后部由窄架空连廊联系。 */
const EAST_SCHOOL = {
  west: 69.4, joinX: 105, centerZ: 60, outerRX: 16.8, outerRZ: 26.8,
  innerRX: 8, innerRZ: 14.8, floors: 5, floorH: 3.6, height: 18,
  baseY: EAST_STAND.height, courtyardY: EAST_STAND.height
};
const EAST_SCHOOL_PHOTO={
  entrance:{startX:57.4,endX:69.4,z:61,width:5.4,steps:24,baseY:.02,topY:3.62},
  trees:[[59.6,57.1,3.2,6.3],[60.6,70.2,5.2,9.0]],
  openJoinX:96.2
};
{
  const B = EAST_SCHOOL, H = B.baseY + B.height;
  const group = new THREE.Group();
  group.name = '礼台后侧围合教学楼';
  group.userData.layout = { ...B, opening: 'west', courtyard: [76, 45.2, 105, 74.8], courtyardType: 'lake', firstFloorY:B.baseY, foundationType:'solid-raised-ground' };
  scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xebe6dc });
  white.userData.campusSurfaceHint = 'tile';
  const slab = new THREE.MeshLambertMaterial({ color: 0x9ea29a });
  const roof = new THREE.MeshLambertMaterial({ color: 0x8f948e });
  const blue = new THREE.MeshLambertMaterial({ color: 0x3172a3 });
  const roofBlue = new THREE.MeshLambertMaterial({ color: 0x2c5e86 });
  const metal = new THREE.MeshLambertMaterial({ color: 0x98a29e });
  const dark = new THREE.MeshLambertMaterial({ color: 0x2e4249 });
  const earth = new THREE.MeshLambertMaterial({ color: 0x989689 });
  function box(name, x, y, z, w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.name = name; m.position.set(x, y, z); group.add(m); return m;
  }
  const facadeTex = makeTex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#eae5db'; g.fillRect(0, 0, w, h);
    // Fine ceramic tile grid
    g.strokeStyle = 'rgba(135,132,124,0.28)'; g.lineWidth = 1;
    for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let f = 0; f < B.floors; f++) {
      const fh = h / B.floors, y = f * fh;
      // Cobalt-blue floor band
      g.fillStyle = '#3172a3'; g.fillRect(0, y + fh - 11, w, 11);
      g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, y, w, 6);
      for (let c = 0; c < 8; c++) {
        const cw = w / 8, x = (c + 0.12) * cw, ww = cw * 0.74, wy = y + fh * 0.22, wh = fh * 0.50;
        // Window recess shadow
        g.fillStyle = '#bab7ad'; g.fillRect(x - 4, wy - 4, ww + 8, wh + 8);
        const grd = g.createLinearGradient(0, wy, 0, wy + wh);
        grd.addColorStop(0, (f + c) % 3 === 0 ? '#374d54' : '#263940');
        grd.addColorStop(0.55, '#1d2d33');
        grd.addColorStop(1, '#31454b');
        g.fillStyle = grd; g.fillRect(x, wy, ww, wh);
        // Subtle indoor curtain on side panes
        if ((f + c) % 2 === 0) {
          g.fillStyle = 'rgba(188,194,184,0.42)';
          g.fillRect(x + 3, wy + wh * 0.24, ww * 0.24, wh * 0.74);
        }
        // Transom & 3-pane aluminum frame
        g.strokeStyle = '#cfd6d2'; g.lineWidth = 3.5;
        g.strokeRect(x, wy, ww, wh);
        g.beginPath();
        g.moveTo(x, wy + wh * 0.24); g.lineTo(x + ww, wy + wh * 0.24);
        g.moveTo(x + ww / 3, wy); g.lineTo(x + ww / 3, wy + wh);
        g.moveTo(x + ww * 2 / 3, wy); g.lineTo(x + ww * 2 / 3, wy + wh);
        g.stroke();
        // AC outdoor unit beside alternate windows
        if (c % 2 === 1 && f < B.floors - 1) {
          const ax = x + ww + 8, ay = wy + wh * 0.42;
          g.fillStyle = '#dad8ce'; g.fillRect(ax, ay, 22, 18);
          g.fillStyle = '#586260'; g.beginPath(); g.arc(ax + 9, ay + 9, 6, 0, Math.PI * 2); g.fill();
        }
      }
    }
  });
  facadeTex.wrapS = THREE.RepeatWrapping;
  const facade = new THREE.MeshLambertMaterial({ map: facadeTex });
  function wing(name, x0, x1, z0, z1, northWing) {
    const corridorD = 2.4, len = x1 - x0, xc = (x0 + x1) / 2;
    const bodyZ0 = northWing ? z0 : z0 + corridorD;
    const bodyZ1 = northWing ? z1 - corridorD : z1;
    const classroomEnd=EAST_SCHOOL_PHOTO.openJoinX,bodyStart=northWing?x0:x0+2.4;
    // 横翼后端是通透楼梯/连接空间，端墙为素墙，不能把六面都贴上教室窗。
    box('高二抬高地势实体地基',xc,B.baseY/2,(z0+z1)/2,len,B.baseY,z1-z0,earth);
    box(name,(bodyStart+classroomEnd)/2,B.baseY+B.height/2,(bodyZ0+bodyZ1)/2,classroomEnd-bodyStart,B.height,bodyZ1-bodyZ0,
      [white,white,roof,white,facade,facade]);
    const corridorZ = northWing ? z1 - corridorD / 2 : z0 + corridorD / 2;
    const railZ = northWing ? z1 : z0;
    for (let f = 0; f < B.floors; f++) {
      const y = B.baseY + f * B.floorH;
      box('内院外廊楼板', xc, y - 0.10, corridorZ, len, 0.24, corridorD, slab);
      box('楼翼外墙蓝色腰线', xc, y + 0.1, northWing ? z0 - 0.03 : z1 + 0.03,
        len, 0.13, 0.10, blue);
      const passageEnd=northWing?101.2:104.0;
      const entryGap=f===1||f===2;
      const passageRanges=entryGap?[[x0,73.1],[77.5,passageEnd]].filter(([a,b])=>b>a):[[x0,passageEnd]];
      passageRanges
        .forEach(([a,b])=>box('内院外廊蓝色腰线',(a+b)/2,y+.1,railZ,b-a,.13,.12,blue));
      if (f > 0 && !(!northWing&&f===1)) {
        const ranges=passageRanges;
        ranges.forEach(([a,b])=>{
          box('内院外廊栏板',(a+b)/2,y+.49,railZ,b-a,.68,.15,white);
          box('内院外廊扶手',(a+b)/2,y+1.05,railZ,b-a,.055,.055,metal);
        });
      }
      for (let x = x0 + 0.18; x <= x1; x += 4.1) {
        if(x>=passageEnd)continue;
        box('内院外廊白柱', x, y + B.floorH / 2, !northWing&&f===1?77.0:railZ, 0.25, B.floorH, 0.25, white);
        if (f > 0 && !(!northWing&&f===1)) for (let dx = 0.7; dx < 4; dx += 0.7) {
          if (x + dx < passageEnd && !(entryGap && x+dx>73.0 && x+dx<77.6)) box('', x + dx, y + 0.89, railZ, 0.035, 0.30, 0.035, metal);
        }
      }
    }
    if(!northWing){
      // 操场实拍中最右端为白瓷砖实体山墙，每层只有一个小窗。
      const recess=new THREE.MeshLambertMaterial({color:0x60716d});
      box('高二南楼端廊内侧阴影墙',x0+2.39,B.baseY+B.height/2,82,.10,B.height,9.3,recess);
      for(let f=0;f<B.floors;f++){
        const y=B.baseY+f*B.floorH;
        box('高二南楼西端转角走廊楼板',x0+1.2,y-.10,82,2.4,.24,9.6,slab);
        box('南楼端廊浅蓝檐带',x0,y+.02,82,.16,.18,9.6,blue);
        for(const [za,zb] of [[77.2,81.2],[82.5,86.8]])box('高二南楼西端实心窗肩',x0,y+1.8,(za+zb)/2,.24,3.6,zb-za,white);
        box('高二南楼西端小窗下墙',x0,y+.5,81.85,.24,1,1.3,white);
        box('高二南楼西端小窗上墙',x0,y+3.10,81.85,.24,1,1.3,white);
        box('高二南楼端墙小窗玻璃',x0-.025,y+1.80,81.85,.10,1.60,1.30,dark);
        for(const z of [81.2,81.85,82.5])box('高二端墙单窗竖框',x0-.15,y+1.8,z,.045,1.64,.045,metal);
        for(const dy of [1.0,2.6])box('高二端墙单窗横框',x0-.15,y+dy,81.85,.045,.045,1.34,metal);
      }
    }
    box(name + '灰色平屋顶', xc, H + 0.15, (z0 + z1) / 2, len + 0.2, 0.30, z1 - z0 + 0.2, roof);
    [z0, z1].forEach(z => box('楼翼屋顶女儿墙', xc, H + 0.22, z, len, 0.24, 0.16, white));
    box('楼翼端头女儿墙', x0, H + 0.22, (z0 + z1) / 2, 0.16, 0.24, z1 - z0, white);
    buildEastOpenJoin(group,{x0:classroomEnd,x1,z0:bodyZ0,z1:bodyZ1,height:B.height,baseY:B.baseY,northWing},white,slab,blue,metal);
  }
  wing('临礼台横向楼翼', 73.1, B.joinX, 33.2, 45.2, true);
  wing('南侧横向楼翼', B.west, 110.4, 74.8, 86.8, false);

  const fieldBannerTex=makeTex(1536,128,(g,w,h)=>{g.fillStyle='#bd2830';g.fillRect(0,0,w,h);g.fillStyle='#ffe49a';g.textAlign='center';g.textBaseline='middle';g.font='bold 67px Microsoft YaHei';g.fillText('志存高远  脚踏实地  凝心聚力  奋力拼搏',w/2,h/2,w-36);});
  const fieldBanner=new THREE.Mesh(new THREE.PlaneGeometry(23.5,.85),new THREE.MeshLambertMaterial({map:fieldBannerTex}));
  fieldBanner.rotation.y=Math.PI;fieldBanner.position.set(87.5,11.35,74.67);fieldBanner.name='高二右楼面向操场红色横幅';group.add(fieldBanner);

  // 折线仅保留为湖岸边界；此处不再生成环绕湖面的教室或连续屋顶。
  const segments = 6;
  group.userData.layout.planType='straight-north-wing-and-curved-south-wing';
  group.userData.layout.buildingCount=2;
  function arcPoint(rx,rz,a){
    // 保持湖岸、横翼接点不动，缩减原半椭圆过厚的教室进深。
    const radius=rx>15 ? rx-(20-B.outerRX) : rx;
    const t=Math.max(0,Math.min(segments,(a+Math.PI/2)/Math.PI*segments));
    const i=Math.min(segments-1,Math.floor(t)),f=t-i;
    const a0=-Math.PI/2+i*Math.PI/segments,a1=a0+Math.PI/segments;
    return [B.joinX+radius*(Math.cos(a0)*(1-f)+Math.cos(a1)*f),
      B.centerZ+rz*(Math.sin(a0)*(1-f)+Math.sin(a1)*f)];
  }
  buildEastInnerCourt(group,white,slab,blue,metal,facade);

  // 保留黄色看台后的通风孔端墙，端墙后接横向楼翼而非整块纵向长楼。
  const coreTex = makeTex(1024, 1536, (g, w, h) => {
    g.fillStyle = '#ebe6dc'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(130,128,120,0.30)'; g.lineWidth = 1;
    for (let x = 0; x <= w; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let f = 0; f < B.floors; f++) {
      const fh = h / B.floors, y = f * fh;
      // Bold cobalt-blue ceramic band at floor slab level (matching photo 09)
      g.fillStyle = '#2f6fa0'; g.fillRect(0, y + fh - 16, w, 16);
      // 2 rows x 5 columns of deep rectangular ventilation openings on left-center
      for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
        const vx = w * 0.27 + c * w * 0.072, vy = y + fh * (0.17 + r * 0.21);
        const vw = 34, vh = 40;
        g.fillStyle = '#b7b3a8'; g.fillRect(vx - 3, vy - 3, vw + 6, vh + 6);
        g.fillStyle = '#262f30'; g.fillRect(vx, vy, vw, vh);
        g.fillStyle = '#dcd8ce'; g.fillRect(vx - 2, vy + vh, vw + 4, 4);
      }
      // Wide open stairwell loggia opening on right side of end wall
      const ox = w * 0.69, oy = y + fh * 0.24, ow = w * 0.25, oh = fh * 0.44;
      const sg = g.createLinearGradient(0, oy, 0, oy + oh);
      sg.addColorStop(0, '#1e2729'); sg.addColorStop(0.65, '#333d3e'); sg.addColorStop(1, '#4c5553');
      g.fillStyle = sg; g.fillRect(ox, oy, ow, oh);
      // Inner stairwell diagonal stringer & metal handrail hint
      g.strokeStyle = 'rgba(185,192,188,0.55)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(ox + 8, oy + oh - 8); g.lineTo(ox + ow - 10, oy + oh * 0.45); g.stroke();
      g.fillStyle = '#e6e2d8'; g.fillRect(ox, oy + oh, ow, fh * 0.26);
    }
  });
  box('通风孔楼梯间实体地基',70.05,B.baseY/2,39.2,6.1,B.baseY,12,earth);
  // 天台门位于桥头横墙，不能在此侧墙另开可绕行的死端门厅。
  box('黄色看台后通风孔楼梯间',70.05,B.baseY+B.height/2,39.2,6.1,B.height,12,white);
  const coreFace = new THREE.Mesh(new THREE.PlaneGeometry(12, B.height), new THREE.MeshLambertMaterial({ map: coreTex }));
  coreFace.position.set(66.988, B.baseY+B.height/2, 39.2); coreFace.rotation.y = -Math.PI / 2;
  coreFace.name = '通风孔端墙'; group.add(coreFace);
  box('楼梯间灰色平屋面', 70.05, H + 0.15, 39.2, 6.4, 0.30, 12.3, roof);
  // Blue glazed-tile pitched eave & rooftop white PVC vent pipes visible in photo 09
  const coreTile = eastBlueTileMaterial();
  eastRoofPatch(group, '通风孔楼梯间西侧蓝瓦披檐', [[66.85, H + 0.32, 33.0], [66.85, H + 0.32, 45.4], [66.22, H - 0.32, 45.4], [66.22, H - 0.32, 33.0]], coreTile);
  eastRoofPatch(group, '通风孔楼梯间北侧蓝瓦披檐', [[66.85, H + 0.32, 33.0], [73.25, H + 0.32, 33.0], [73.25, H - 0.32, 32.42], [66.22, H - 0.32, 32.42]], coreTile);
  eastRoofPatch(group, '通风孔楼梯间南侧蓝瓦披檐', [[66.85, H + 0.32, 45.4], [73.25, H + 0.32, 45.4], [73.25, H - 0.32, 45.98], [66.22, H - 0.32, 45.98]], coreTile);
  for (const [vx, vz, vh] of [[68.2, 34.2, 1.35], [68.4, 37.8, 1.55], [68.4, 41.0, 1.25]]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, vh, 8), white);
    pipe.position.set(vx, H + 0.30 + vh / 2, vz); pipe.name = '楼梯间屋顶白色通气管'; group.add(pipe);
  }
  for (let f = 1; f <= B.floors; f++) [33.17, 45.23].forEach(z =>
    box('端墙转角蓝线', 70.05, B.baseY + f * B.floorH - 0.05, z, 6.2, 0.20, 0.12, blue));

  // 航拍可见高二楼围合的是湖：岸上标高接看台，水面低于外廊，基座真实挖空。
  const lakePath = new THREE.Shape();
  lakePath.moveTo(78, -51);
  lakePath.quadraticCurveTo(78, -48.7, 81, -48.7);
  lakePath.lineTo(99.5, -48.7);
  lakePath.bezierCurveTo(104.6, -48.7, 104.6, -71.3, 99.5, -71.3);
  lakePath.lineTo(81, -71.3);
  lakePath.quadraticCurveTo(78, -71.3, 78, -68.8);
  lakePath.closePath();
  const lakePoints = lakePath.getPoints(32);
  if (lakePoints[0].distanceTo(lakePoints[lakePoints.length - 1]) < 0.001) lakePoints.pop();
  const bankPath = new THREE.Shape();
  bankPath.moveTo(B.west, -45.2); for(let x=B.west+1;x<105;x+=1)bankPath.lineTo(x,-45.2);bankPath.lineTo(105,-45.2);
  for(let i=1;i<=segments;i++){
    const [x,z]=arcPoint(8,14.8,-Math.PI/2+i*Math.PI/segments);bankPath.lineTo(x,-z);
  }
  for(let x=104;x>B.west;x-=1)bankPath.lineTo(x,-74.8);
  bankPath.lineTo(B.west, -74.8); bankPath.closePath();
  bankPath.holes.push(new THREE.Path(lakePoints));
  const bankGeo = new THREE.ExtrudeGeometry(bankPath, { depth: B.courtyardY, bevelEnabled: false });
  bankGeo.rotateX(-Math.PI / 2);
  const bank = new THREE.Mesh(bankGeo, earth); bank.name = '高二湖岸带真实湖洞基座'; bank.userData.outerOutline=bankPath.getPoints(32).map(p=>[p.x,-p.y]); group.add(bank);
  const shoreGeo = new THREE.ShapeGeometry(bankPath); shoreGeo.rotateX(-Math.PI / 2);
  const shore = new THREE.Mesh(shoreGeo, slab); shore.position.y = B.courtyardY + 0.012;
  shore.name = '高二湖周连续步道'; group.add(shore);
  const waterY = B.courtyardY - 0.50, basinY = 0.65;
  const waterTex = _campusOriginalMode ? makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#324e42'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 360; i++) {
      const x = (i * 137.3) % w, y = (i * 73.7) % h;
      g.strokeStyle = i % 3 === 0 ? 'rgba(188,208,187,0.32)' : 'rgba(15,40,34,0.30)';
      g.lineWidth = 0.6 + i % 3 * 0.25;
      g.beginPath(); g.ellipse(x, y, 7 + i % 17, 0.7 + i % 4 * 0.3, -0.15, 0, Math.PI); g.stroke();
    }
    const reflection = g.createLinearGradient(0, 0, w, h);
    reflection.addColorStop(0, 'rgba(186,202,181,0.16)');
    reflection.addColorStop(0.55, 'rgba(27,55,35,0)');
    reflection.addColorStop(1, 'rgba(17,39,32,0.20)');
    g.fillStyle = reflection; g.fillRect(0, 0, w, h);
  }) : null;
  const waterGeo = new THREE.ShapeGeometry(lakePath,32); waterGeo.rotateX(-Math.PI / 2);
  const wp = waterGeo.attributes.position, wuv = waterGeo.attributes.uv;
  for (let i = 0; i < wp.count; i++) wuv.setXY(i, (wp.getX(i) - 78) / 34, (wp.getZ(i) - 48.7) / 22.6);
  const water = new THREE.Mesh(waterGeo, new THREE.MeshPhongMaterial({ map: waterTex, color: 0xffffff,
    shininess: 110, specular: 0x859e93,bumpMap:waterTex,bumpScale:.045 }));
  water.position.y = waterY; water.name = '高二楼内湖水面';
  water.userData.lake = { waterY, shoreY: B.courtyardY, basinY, outline: lakePoints.map(p => [p.x, -p.y]),railOpenings:[{x0:100.0,x1:106.3,z0:46.5,z1:53.0}] };
  group.add(water);
  const basinGeo = new THREE.ShapeGeometry(lakePath,32); basinGeo.rotateX(-Math.PI / 2);
  const basin = new THREE.Mesh(basinGeo, dark); basin.position.y = basinY; basin.name = '高二楼内湖池底'; group.add(basin);
  const lakeWallTex = makeTex(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#3a6670');
    grd.addColorStop(0.14, '#2f565f');
    grd.addColorStop(0.22, '#1f362c');
    grd.addColorStop(1, '#162820');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(20,38,34,0.32)'; g.lineWidth = 1;
    for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * 0.3); g.stroke(); }
    speckle(g, w, h, 900, 0.08, false);
  }, [2, 1]);
  const lakeBlue = new THREE.MeshLambertMaterial({ map: lakeWallTex });
  const capMat = new THREE.MeshLambertMaterial({ color: 0xbec2ba });
  lakePoints.forEach((p, i) => {
    const q = lakePoints[(i + 1) % lakePoints.length], len = p.distanceTo(q);
    if (len < 0.001) return;
    const x = (p.x + q.x) / 2, z = -(p.y + q.y) / 2, yaw = Math.atan2(q.x - p.x, p.y - q.y);
    const wall = box('湖内侧蓝色驳岸', x, (B.courtyardY + basinY) / 2, z, 0.22, B.courtyardY - basinY, len + 0.03, lakeBlue);
    wall.rotation.y = yaw;
    const cap = box('湖岸浅色压顶', x, B.courtyardY + 0.09, z, 0.38, 0.18, len + 0.03, capMat);
    cap.rotation.y = yaw;
  });
  // 细栏杆沿岸设置；水中央不放树池，也不铺跨湖地坪。
  const railPoints=[];
  lakePoints.forEach((p,i)=>{const q=lakePoints[(i+1)%lakePoints.length];
    for(const pair of lakeRailSegments([p.x,-p.y],[q.x,-q.y],water.userData.lake.railOpenings))
      pair.forEach(([x,z])=>railPoints.push(new THREE.Vector3(x,B.courtyardY+1.05,z)));
  });
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(railPoints), new THREE.LineBasicMaterial({ color: 0xd5dfdb })));
  let railDistance = 0;
  lakePoints.forEach((p, i) => {
    const q = lakePoints[(i + 1) % lakePoints.length]; railDistance += p.distanceTo(q);
    if(water.userData.lake.railOpenings.some(g=>p.x>=g.x0&&p.x<=g.x1&&-p.y>=g.z0&&-p.y<=g.z1))return;
    if (railDistance < 1.8) return; railDistance = 0;
    box('湖岸栏杆立柱', p.x, B.courtyardY + 0.53, -p.y, 0.045, 1.06, 0.045, metal);
  });
  box('看台至湖岸连接平台', 71.4, B.courtyardY - 0.12, 50.8, 9.2, 0.24, 11.2, slab);
  // 靠操场一侧为高地挡土基座，顶面接湖岸步道，二三层天桥在其上方架空。
  box('高二西侧高地实体挡土基座', 72.3, B.baseY/2, 66.1, 4.3, B.baseY, 17.4, earth);
  box('湖前高地步道铺面', 72.3, B.courtyardY - 0.12, 66.1, 4.7, 0.24, 17.4, slab);
  [70.1, 74.5].forEach(x => {
    box('湖前挡土墙蓝色压顶', x, 3.25, 66.1, 0.18, 0.44, 17.4, blue);
    for (let z = 57.6; z <= 74.7; z += 2.8) box('湖前实体挡土墙分缝', x, 1.6, z, 0.025, 3.2, 0.035, slab);
  });
  [[56.4, 58.2], [63.8, 74.8]].forEach(([z0, z1]) => {
    box('内院西侧护栏压顶', B.west, B.courtyardY + 0.92, (z0 + z1) / 2, 0.07, 0.07, z1 - z0, metal);
    for (let z = z0; z <= z1; z += 1.2) box('', B.west, B.courtyardY + 0.46, z, 0.045, 0.92, 0.045, metal);
  });
  buildEastPhotoEntrance(group,white,slab,blue,metal);
  buildEastEntryBridge(group,white,slab,blue,metal);
  buildEastFieldSideAnnex(group,white,slab,blue,metal);
  // 屋顶蓝色檐带对应照片中可辨认的高二楼轮廓。
  [[73.1, 33.2, 45.2], [B.west, 74.8, 86.8]].forEach(([x0, z0, z1]) => {
    [z0, z1].forEach(z => box('高二横翼屋顶蓝色檐带', (x0 + B.joinX) / 2, H + 0.42, z,
      B.joinX - x0, 0.4, 0.2, blue));
  });

  box('北翼屋顶楼梯间', 87, H + 1.15, 38, 4.6, 2.3, 4.2, white);
  box('南翼屋顶楼梯间', 88, H + 1.15, 81.2, 4.6, 2.3, 4.2, white);
  buildEastPhotoRoof(group,roofBlue);
  applyEastCourtPlan(group);
  buildEastCourtOuterStair(group,white,slab,metal);
  batchStaticBoxes(group);
}

/* 东侧武术馆（依山） */
{
  // 原占位武术馆侵入卫星确定的平台东梯，移到平台以东的林缘。
  const x = 111, z = -82, w = 26, d = 16, h = 11;
  addBuilding(x, z, w, d, h, lowTex, 0xbfc2ba);
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2 - 1, 0);
  shape.lineTo(d / 2 + 1, 0);
  shape.lineTo(0, 2.8);
  shape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: w + 2, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-(w + 2) / 2, h + 0.4, 0);
  const roof = new THREE.Mesh(roofGeo, new THREE.MeshLambertMaterial({ color: 0x5c6362 }));
  roof.position.set(x, 0, z);
  scene.add(roof);
}

/* ==========================================================
   西侧 / 西南建筑
   ========================================================== */
// 原体量北端越过跑道弯道。保留南部及其原有的远端界线。
addBuilding(-146, 31.9, 18, 124.2, 30, balconyTex, 0xc7c2b6);
// 体育馆前的入口和右侧门厅用 west-campus.js 内的定位体量，避免临时楼块挡住支路。
addBuilding(-170, 78, 30, 18, 12, lowTex, 0xccc7ba);
// 左路尽头为实拍可见的笼式球场入口。

/* 在建楼 + 塔吊（照片1左后方绿色围网） */
{
  const bx = -190, bz = -108, bw = 26, bd = 22, bh = 30;
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(bw - 2, bh, bd - 2),
    new THREE.MeshLambertMaterial({ color: 0xb6b3a9 })
  );
  core.position.set(bx, bh / 2, bz);
  scene.add(core);
  const net = new THREE.Mesh(
    new THREE.BoxGeometry(bw, bh + 2, bd),
    new THREE.MeshLambertMaterial({ map: netTex, transparent: true, opacity: 0.95 })
  );
  net.position.set(bx, bh / 2 + 1, bz);
  scene.add(net);
  const top = new THREE.Mesh(new THREE.BoxGeometry(bw + 1, 0.6, bd + 1), roofMat);
  top.position.set(bx, bh + 2, bz);
  scene.add(top);
  const yMat = new THREE.MeshLambertMaterial({ color: 0xd6b53e });
  const gMat = new THREE.MeshLambertMaterial({ color: 0x8f958f });
  const cn = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.BoxGeometry(1.4, 38, 1.4), yMat);
  mast.position.y = 19;
  cn.add(mast);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(34, 0.5, 0.5), yMat);
  jib.position.set(12, 38.6, 0);
  cn.add(jib);
  const cjib = new THREE.Mesh(new THREE.BoxGeometry(11, 0.5, 0.5), yMat);
  cjib.position.set(-10, 38.6, 0);
  cn.add(cjib);
  const cable = new THREE.Mesh(new THREE.BoxGeometry(0.06, 13, 0.06), gMat);
  cable.position.set(26, 31.8, 0);
  cn.add(cable);
  cn.position.set(-216, 0, -140);
  cn.rotation.y = 0.5;
  scene.add(cn);
}

/* ==========================================================
   南侧城市（照片2背景）
   ========================================================== */
const cityData = [
  [-100, 176, 26, 24, 56, accentTex],
  [-80, 202, 24, 22, 82, cityTexB],
  [-4, 222, 30, 24, 84, cityTexC],
  [46, 234, 26, 24, 66, glassTex],
  [142, 244, 22, 22, 48, cityTexD],
  [142, 206, 26, 26, 62, cityTexB],
  [-140, 168, 24, 22, 46, accentTex],
  [-176, 120, 26, 24, 58, cityTexD],
  [-196, 54, 30, 26, 40, cityTexB],
  [-210, -10, 26, 24, 52, cityTexA],
  [-226, 82, 22, 20, 34, cityTexC],
  [95, 210, 28, 24, 44, cityTexB],
  [72, 262, 32, 28, 92, glassTex],
  [12, 292, 26, 24, 76, cityTexD],
  [-70, 282, 30, 24, 60, accentTex],
  [-150, 250, 26, 24, 70, cityTexC],
  [100, 292, 30, 28, 82, cityTexA],
  [-220, 220, 24, 22, 52, glassTex]
];
// 更远的一排城市体量，增加天际线层次
const farCity = [
  [-90, 350, 30, 26, 72, cityTexB],
  [-20, 382, 26, 24, 96, glassTex],
  [50, 360, 34, 28, 82, cityTexC],
  [130, 350, 28, 26, 66, accentTex],
  [-160, 330, 26, 24, 58, cityTexA],
  [190, 330, 30, 28, 90, cityTexD],
  [270, 340, 26, 24, 74, cityTexB],
  [-240, 330, 26, 24, 50, cityTexC]
];
cityData.push(...farCity);
cityData.forEach(c => {
  addBuilding(c[0], c[1], c[2], c[3], c[4], c[5], 0xbdb9ad);
});
/* 城市塔楼屋顶构件 */
{
  const antMat = new THREE.MeshLambertMaterial({ color: 0x8e9498 });
  [0, 3, 6, 10, 13].forEach(idx => {
    const c = cityData[idx];
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 7, 5), antMat);
    ant.position.set(c[0], c[4] + 3.5, c[1]);
    scene.add(ant);
    const box = new THREE.Mesh(new THREE.BoxGeometry(c[2] * 0.35, 2.2, c[3] * 0.35), new THREE.MeshLambertMaterial({ color: 0xb2aea3 }));
    box.position.set(c[0] - c[2] * 0.2, c[4] + 1.1, c[1] + c[3] * 0.15);
    scene.add(box);
  });
}

