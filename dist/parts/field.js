'use strict';

// ---------- src/scene/grounds.js ----------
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
  ground.name='校区周边地形';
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
  apron.name='沿下穿路开口的操场层地面';
  scene.add(apron);
}

/* ==========================================================
   跑道（南北向）：局部 +X = 北，局部 +Z = 东
   ========================================================== */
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
trackGroup.name = '高中部田径场';
trackGroup.userData.plan = TRACK;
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
  const shape = new THREE.Shape(stadiumPts(TRACK.L, TRACK.RO, 128));
  shape.holes.push(new THREE.Path(stadiumPts(TRACK.L, TRACK.RI, 128).reverse()));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const track = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: trackTex }));
  track.name = '八道红色塑胶跑道';
  track.position.y = 0.02;
  trackGroup.add(track);
}

/* 分道线 */
{
  // 用有实际宽度的细带，避免靠近时变成单像素粗细。
  const mat = new THREE.MeshBasicMaterial({ color: 0xf3f2e8 });
  for (let i = 0; i <= TRACK.lanes; i++) {
    const r = TRACK.RI + i * TRACK.lane;
    const shape=new THREE.Shape(stadiumPts(TRACK.L,r+.025,128));
    shape.holes.push(new THREE.Path(stadiumPts(TRACK.L,r-.025,128).reverse()));
    const stripe=new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2),mat);
    stripe.name='田径场分道线';
    stripe.position.y=.151;
    trackGroup.add(stripe);
  }
  // 终点线位于东侧直道（照片1拍摄处附近）
  const finish = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, TRACK.lane * TRACK.lanes - 0.2),
    new THREE.MeshBasicMaterial({ color: 0xf5f4ea })
  );
  finish.rotation.x = -Math.PI / 2;
  finish.position.set(TRACK.L/2, 0.16, (TRACK.RI + TRACK.RO) / 2);
  trackGroup.add(finish);
  const markMat = new THREE.MeshBasicMaterial({ color: 0xf5f4ea });
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.1), markMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(TRACK.L/2-8+i*1.2, 0.169, TRACK.RI + 1.2);
    trackGroup.add(m);
  }
}

// 1.mp4 00:34.3 旗台前贴跑道内缘的红色排水箅，直线段与弧段等距排孔。
{
  const radius=TRACK.RI-.16,edgeLength=2*TRACK.L+2*Math.PI*radius;
  const tex=makeTex(512,96,(g,w,h)=>{
    g.fillStyle='#942f30';g.fillRect(0,0,w,h);
    g.fillStyle='#652325';g.fillRect(0,0,4,h);
    for(let i=0;i<18;i++)for(let j=0;j<2;j++){
      const x=i*28+13,y=j*42+9;
      g.fillStyle='#bc5450';g.fillRect(x+1,y+2,11,33);
      g.fillStyle='#461e22';g.fillRect(x,y,10,31);
    }
  },[Math.round(edgeLength/1.02),1]);
  const points=stadiumPts(TRACK.L,radius,144),verts=[],uv=[],ix=[];
  let d=0;
  points.forEach((p,i)=>{
    if(i)d+=p.distanceTo(points[i-1]);
    const n=new THREE.Vector2(p.x-THREE.MathUtils.clamp(p.x,-TRACK.L/2,TRACK.L/2),p.y).normalize();
    for(const s of [-1,1]){
      verts.push(p.x+s*.14*n.x,.138,-p.y-s*.14*n.y);
      uv.push(d/edgeLength,(s+1)/2);
    }
    if(i){const j=i*2;ix.push(j-2,j-1,j,j,j-1,j+1);}
  });
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(ix);geo.computeVertexNormals();
  const drain=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide}));
  drain.name='场内环形红色排水箅';drain.userData.noCastShadow=true;trackGroup.add(drain);
}

/* 两列四联篮球场之间为横向小场，南半圆三片蓝场，北半圆为草坪。 */
function makeInfieldTexture(photo=0){
  // 04、05 是旧涂装。只在用户打开该照片时生成较小的贴图，场线沿用同一米制平面。
  const early=photo===4,old=early||photo===5;
  // 草坪和两层颗粒在同一时刻取样。重绘或从旧照片切回时，场线和磨损位置保持不变。
  const grass=new Float64Array(350*3);
  for(let i=0;i<grass.length;i++)grass[i]=Math.random();
  if(campusRenderCache)proceduralMaps.sampleBytes+=grass.byteLength;
  const pale=prepareSpeckle(old?10800:24000,.095,true),dark=prepareSpeckle(old?10800:24000,.10,false);
  return makeRecipe(old?1024:1536,old?2304:3456,(g,w,h)=>{
  const width=TRACK.RI*2,depth=TRACK.L+width;
  g.save();
  g.translate(w/2,h/2);g.scale(w/width,h/depth);
  const surface=early?'#268fa1':photo===5?'#178d72':'#22a97d',walk=early?surface:photo===5?'#8d3e40':'#c23344';
  g.fillStyle=surface;g.fillRect(-width/2,-depth/2,width,depth);
  g.fillStyle=early?'#93a73d':old?'#536e31':'#80774c';g.fillRect(-35,-depth/2,70,depth/2-45);
  for(let i=0;i<350;i++){
    const r=1+grass[i*3]*4;
    g.fillStyle=i%2?'rgba(27,65,29,.070)':'rgba(175,171,100,.072)';
    g.beginPath();g.ellipse(grass[i*3+1]*70-35,-46-r-grass[i*3+2]*33,r*1.7,r,0,0,Math.PI*2);g.fill();
  }
  // 草坪内依照俯视图保留一条窄的横向跑道和两端沙坑。
  if(!old){
    g.fillStyle='#94735a';g.fillRect(-30,-54.9,60,1.55);
    g.fillStyle='#c4af83';for(const x of [-30,24])g.fillRect(x,-55.8,6,3.25);
  }
  g.fillStyle=walk;g.fillRect(-35,-45,70,90);
  for(const [a,b] of COURT_ROWS) for(const [x0,x1] of COURT_COLS){
    const x=(x0+x1)/2,z=-(a+b)/2;
    g.fillStyle=surface;g.fillRect(x0-.4,z-14.55,x1-x0+.8,29.1);
    paintBasketCourt(g,x,z,x1-x0,a-b,early?'#c55961':'#12649c');
  }
  const C=FIELD_PLAN.cross;
  g.save();g.translate(C.x,C.z);
  g.fillStyle=old?surface:'#28ab7e';g.fillRect(-C.width/2,-C.depth/2,C.width,C.depth);
  const hx=early?29.4:C.width/2-5.2,hz=early?10.75:C.depth/2-.65;
  g.strokeStyle='#e0dfcb';g.lineWidth=.10;
  g.strokeRect(-hx,-hz,hx*2,hz*2);
  for(const s of [-1,1]){g.beginPath();g.moveTo(0,s*3);g.lineTo(0,s*hz);g.stroke();}
  g.beginPath();g.arc(0,0,3,0,Math.PI*2);g.stroke();
  // 中圆内为单独的场徽平面。场线不穿过校名。
  for(const s of [-1,1]){
    g.save();g.scale(s,1);g.translate(-hx,0);
    g.beginPath();g.arc(0,0,7.6,-Math.PI/2,Math.PI/2);g.stroke();
    g.fillStyle='#e0dfcb';g.fillRect(5.95,-.10,.2,.2);
    g.restore();
  }
  g.restore();
  FIELD_PLAN.volleyball.forEach(([x,z])=>{
    g.fillStyle='#2d68ad';g.fillRect(x-9,z-4.5,18,9);
    g.strokeStyle='#dfebec';g.lineWidth=.085;g.strokeRect(x-9,z-4.5,18,9);
    for(const dx of [-3,0,3]){g.beginPath();g.moveTo(x+dx,z-4.5);g.lineTo(x+dx,z+4.5);g.stroke();}
  });
  g.restore();
  // 南侧实景有少量褪色和修补斑，保留新面层清楚的分界。
  let seed=937;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<440;i++){
    const x=rnd()*w,y=rnd()*h,r=15+50*rnd();
    const mark=g.createRadialGradient(x,y,0,x,y,r);
    mark.addColorStop(0,i%2?'rgba(242,212,160,.128)':'rgba(29,42,29,.09)');
    mark.addColorStop(1,i%2?'rgba(242,212,160,0)':'rgba(29,42,29,0)');
    g.fillStyle=mark;g.fillRect(x-r,y-r,r*2,r*2);
  }
  pale(g,w,h);dark(g,w,h);
  });
}
const infieldTex=makeInfieldTexture();
{
  const geo=new THREE.ShapeGeometry(new THREE.Shape(stadiumPts(TRACK.L,TRACK.RI,128)));
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  // trackGroup 的平面坐标映到世界 X = localZ，Z = -localX。
  for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getZ(i)/(2*TRACK.RI),.5+pos.getX(i)/(TRACK.L+2*TRACK.RI));
  const field=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:infieldTex}));
  field.name='田径场八片篮球场与横向小球场';
  field.userData.noBatch=true;field.position.y=.10;trackGroup.add(field);
  const badge=makeTex(480,480,(g,w,h)=>{
    g.translate(w/2,h/2);g.rotate(Math.PI);g.scale(80,80);
    g.strokeStyle='#faf4e6';g.lineWidth=.043;
    g.beginPath();g.moveTo(-1.04,-.67);g.bezierCurveTo(-2.96,-.13,-1.54,.99,-.72,.66);
    g.bezierCurveTo(-.09,1.41,2.69,.85,1.79,.36);g.bezierCurveTo(1.38,.11,.86,.26,.68,.49);g.stroke();
    g.fillStyle='#cc3347';g.beginPath();g.arc(0,-.57,1.08,0,Math.PI*2);g.fill();g.stroke();
    g.scale(.025,.025);g.fillStyle='#f6f6e8';g.textAlign='center';g.font='bold 14px Arial,sans-serif';
    g.fillText('CHAOYANGSHIXIAO',0,61,123);
    g.font='bold 14px Microsoft YaHei,sans-serif';g.fillText('汕头市潮阳实验学校',0,77,130);
  });
  const print=filmSurface('emblem',badge);
  print.transparent=true;print.depthWrite=false;print.polygonOffset=true;print.polygonOffsetFactor=-1;
  const emblem=new THREE.Mesh(new THREE.PlaneGeometry(6,6).rotateX(-Math.PI/2).rotateY(Math.PI),print);
  emblem.name='中央横向小场地面场徽';emblem.position.set(-FIELD_PLAN.cross.z,.113,FIELD_PLAN.cross.x);
  emblem.userData.noBatch=true;trackGroup.add(emblem);
}

/* 活动区器材均按米定位，避免场线转向之后球网还停在老坐标。 */
{
  const fittings=new THREE.Group();fittings.name='主场小球门和蓝场球网';scene.add(fittings);
  const white=new THREE.MeshLambertMaterial({color:0xefeee5}),blue=new THREE.MeshLambertMaterial({color:0x326589});
  const net=makeTex(64,64,(g,w,h)=>{
    g.strokeStyle='rgba(234,242,234,.75)';g.lineWidth=1.3;
    for(let i=0;i<64;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke();}
  },[10,1]);
  const meshMat=new THREE.MeshLambertMaterial({map:net,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  for(const [x,z] of FIELD_PLAN.volleyball){
    for(const s of [-1,1])campusBox(fittings,'排球网蓝柱',x,1.35,z+s*5,.085,2.5,.085,blue);
    campusBox(fittings,'排球网白色包边',x,2.47,z,.05,.08,10,white);
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(10,1),meshMat);panel.rotation.y=Math.PI/2;
    panel.position.set(x,1.96,z);panel.name='排球网';fittings.add(panel);
  }
  batchStaticBoxes(fittings);
  // 1.jpg 中央小场右侧能看到薄白门框和向后收斜的网兜。
  const goals=new THREE.Group();goals.name='早期照片中的白色小球门';goals.visible=false;
  goals.userData.comparisonOnly=true;scene.add(goals);
  const meshMap=net.clone();meshMap.repeat.set(3,2);
  const meshSide=new THREE.MeshLambertMaterial({map:meshMap,alphaTest:.20,side:THREE.DoubleSide});
  for(const s of [-1,1]){
    const x=s*29.4,z=FIELD_PLAN.cross.z;
    for(const d of [-1,1]){
      const side=z+1.5*d;
      campusBeam(goals,'小场球门立柱',[x,.11,side],[x,2.12,side],.072,white);
      campusBeam(goals,'小场球门底杆',[x,.15,side],[x+.99*s,.15,side],.058,white);
      campusBeam(goals,'小场球门斜撑',[x+.50*s,2.12,side],[x+.99*s,.15,side],.05,white);
      campusBeam(goals,'小场球门顶撑',[x,2.12,side],[x+.50*s,2.12,side],.051,white);
    }
    for(const [u,y] of [[0,2.12],[.50,2.12],[.99,.15]])
      campusBeam(goals,'小场球门横梁',[x+u*s,y,z-1.5],[x+u*s,y,z+1.5],.068,white);
    const rear=new THREE.Mesh(new THREE.PlaneGeometry(2.04,3),meshSide);
    rear.name='小球门后斜网';rear.rotation.order='ZXY';rear.rotation.x=-Math.PI/2;
    rear.rotation.z=-s*Math.atan2(1.97,.49);rear.position.set(x+.745*s,1.135,z);goals.add(rear);
  }
}

// 有厚度的篮板与白色中框。篮网使用菱形网眼，浏览器与 GLB 均不依赖 wireframe。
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

/* 内场篮球架（八片场地，共十六架） */
{
  const g=new THREE.Group();g.name='主场十六副篮球架';trackGroup.add(g);
  const frame=new THREE.MeshLambertMaterial({color:0xf0f2ed});
  const glass=new THREE.MeshPhongMaterial({color:0xb5d5d5,transparent:true,opacity:.24,depthWrite:false,shininess:76});
  const tube=new THREE.MeshLambertMaterial({color:0x2188b9});
  const post=new THREE.MeshLambertMaterial({color:0x177bb3});
  const netPost=new THREE.MeshLambertMaterial({color:0xb8421e});
  const ringGeo=new THREE.TorusGeometry(.226,.018,7,24);
  const box=(name,...a)=>campusBox(g,name,...a);
  for(const [a,b] of COURT_ROWS)for(const [l,r] of COURT_COLS){
    const z=(l+r)/2;
    for(const [base,s] of [[a,-1],[b,1]]){
      const x=base-s*.70,j=base+s*.03,bx=base+s*1.20;
      box('主场篮球架蓝色立柱',x,1.445,z,.170,2.69,.18,post);
      box('主场篮架立柱护套',x,.72,z,.29,1.24,.29,tube);
      box('主场篮架落地钢座',x,.161,z,.44,.12,.42,post);
      // 1 号片 00:30 的蓝色斜臂与两根细斜撑，篮板朝场内。
      campusBeam(g,'主场篮架上挑斜臂',[x,2.71,z],[j,3.34,z],.175,tube);
      box('主场篮球架横臂',(j+bx)/2,3.34,z,Math.abs(j-bx)+.13,.167,.155,tube);
      box('主场透明篮板玻璃',bx,3.525,z,.038,1.05,1.80,glass);
      for(const sign of [-1,1]){
        box('主场篮板白色横框',bx,3.525+sign*.507,z,.060,.048,1.81,frame);
        box('主场篮板白色竖框',bx,3.525,z+sign*.881,.060,1.05,.048,frame);
        box('主场篮板投篮框上沿和下沿',bx+.024*s,3.365+sign*.212,z,.022,.038,.600,frame);
        box('主场篮板投篮框竖边',bx+.024*s,3.365,z+sign*.281,.022,.452,.038,frame);
        campusBeam(g,'主场篮板背侧斜撑',[j,3.35,z],[bx-.02*s,4.01,z+sign*.83],.028,tube);
      }
      box('主场篮圈连接底座',bx+.085*s,3.133,z,.208,.066,.15,netPost);
      const rim=new THREE.Mesh(ringGeo,netPost);
      rim.name='主场橙色篮圈';rim.rotation.x=-Math.PI/2;
      rim.position.set(base+s*1.575,3.15,z);g.add(rim);
      const net=new THREE.Mesh(courtNet.geo,courtNet.mat);
      net.name='主场菱形网眼篮网';net.position.copy(rim.position);net.position.y-=.209;g.add(net);
    }
  }
  batchStaticBoxes(g);
  // 北端草坪单双杠与小型白色球门
  const fitGroup = new THREE.Group(); fitGroup.name = '操场北草坪单双杠和球门'; trackGroup.add(fitGroup);
  const barBlue = new THREE.MeshLambertMaterial({ color: 0x2379bd });
  const barYellow = new THREE.MeshLambertMaterial({ color: 0xdca82e });
  const goalWhite = new THREE.MeshLambertMaterial({ color: 0xebeee8 });
  [-22, -14, -6, 2, 10, 18].forEach((fz, idx) => {
    const mMat = idx % 3 === 2 ? barYellow : barBlue;
    const hBar = idx % 2 === 0 ? 2.25 : 1.75;
    [-1.1, 1.1].forEach(dz => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, hBar, 6), mMat);
      p.position.set(48.9, hBar / 2 + 0.1, fz + dz); fitGroup.add(p);
    });
    const topB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.26), goalWhite);
    topB.position.set(48.9, hBar + 0.1, fz); fitGroup.add(topB);
  });
  [26, -26].forEach(gz => {
    [-1.8, 1.8].forEach(dz => {
      const gp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.1, 6), goalWhite);
      gp.position.set(47.2, 1.15, gz + dz); fitGroup.add(gp);
    });
    const gb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.68), goalWhite);
    gb.position.set(47.2, 2.2, gz); fitGroup.add(gb);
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

// ---------- src/scene/wind-structure.js ----------
/* 风雨操场。内部以 2026-12-22 西道连续转身和横向篮架为准。
 * 长轴为 Z，向高一是负方向。柱距、分道宽和场数按透视估计，详见实拍路线.md。
 * 东侧柱线和屋面板仍取已有航测控制网。夹层是端部接廊，不是全层。 */
// 8 号 07.28、15.40、52.64 和 9 号 56.83。以球场屋面板西边为共同控制线。
// 屋面、场地涂层与下部封底共用梯口轴线。梯长、净宽和内缩量为建模估值。
const WIND_EDGE=(()=>{
  const west=CAMPUS_PLAN.hall.x0-2,lip=west+2.78;
  const flight=(id,label,zone,c,dir,start,turn,split,half,nUp,east)=>{
    const [lo,hi,bays]=FIELD_PLAN.roofShelters[zone];
    const range=(a,b)=>a<b?[a,b]:[b,a];
    return {id,label,c,dir,start,turn,split,half,nUp,east,lo,hi,bays,
      cut:range(start,split+dir*.16),voidBelow:range(start-dir*.24,split+dir*4.95)};
  };
  const north=flight('north','北',1,-41.48,-1,-21.634,-27.90,-30.10,5.65,20,-94.79);
  const south=flight('south','南',0,33.56,1,14.574,20.874,22.27,5.26,21,-94.65);
  const flights=[north,south];
  // 单一带凹口的外轮廓，避免用透明贴片遮挡水平碰撞面。局部坐标保留原屋面 UV。
  function deck(x0,x1,z0,z1,depth=0,below=false){
    const cx=(x0+x1)*.5,cz=(z0+z1)*.5,inner=below?-94.48:lip;
    const outline=[[x0,z0]];
    for(const f of flights){
      const [a,b]=below?f.voidBelow:f.cut;
      outline.push([x0,a],[inner,a],[inner,b],[x0,b]);
    }
    outline.push([x0,z1],[x1,z1],[x1,z0]);
    const shape=new THREE.Shape(outline.map(([x,z])=>new THREE.Vector2(x-cx,cz-z)));
    if(depth){
      const body=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
      return body.rotateX(-Math.PI/2).translate(0,-depth*.5,0);
    }
    const geo=new THREE.ShapeGeometry(shape),{position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/(x1-x0)+.5,p.getY(i)/(z1-z0)+.5);
    return geo;
  }
  return Object.freeze({west,lip,north,south,flights,deck});
})();

const WIND_GRID=(()=>{
  const step=6.79*2/3,axis=Array.from({length:35},(_,i)=>44.14-i*step);
  const west=-94,east=-52.48,back=-85.27,front=-59.61;
  return {axis,step,west,east,back,front,edge:-95.4,cap:1.115,lip:2.53,
    top:6.80,bottom:5.87,major:5.58,base:.06,
    // 36 末段北往南可分四个相邻底座。24 正向和 27 回望在南段还能见到两组。
    // 开间的重复距离取四个边跨。场地个数与两端余地保留为估计。
    courts:Array.from({length:6},(_,i)=>22.5-4*step*i),
    singles:[[-79.35,-84.52],[-71.80,-84.52],[-64.25,-84.52]],
    tracks:[[-93.56,-85.58,-93.20,1.155],[-59.26,-52.68,-58.24,1.028]],
    lines:[-96.22,20.83],openings:[[-104.65,-102.14],[-46.47,-43.79],[WIND_EDGE.north.c-1.37,WIND_EDGE.north.turn],[WIND_EDGE.south.turn,WIND_EDGE.south.c+1.37]]};
})();

function windPaint(color,hint='paint',emissive=0){
  const m=new THREE.MeshLambertMaterial({color,emissive});
  m.userData.campusSurfaceHint=hint;return m;
}
function windFloor(group,H){
  const x0=-95.88,x1=-52.29,z0=-110.85,z1=CAMPUS_PLAN.schoolPath.north;
  const w=x1-x0,d=z1-z0;
  const grain=prepareSpeckle(15000,.08,true);
  const indoorTex=makeRecipe(1344,4096,(c,tw,th)=>{
    c.save();c.scale(tw/w,th/d);c.translate(-x0,-z0);
    c.fillStyle='#308067';c.fillRect(x0,z0,w,d);
    c.fillStyle='#8faeac';c.fillRect(x0,z0,2.36,d);
    for(const [a,b,first,lane]of H.tracks){
      // 两道红胶边带均为直线。西道篮架座沿走道伸出，五条号码道在底座外。
      const mat=c.createLinearGradient(a,0,b,0);
      mat.addColorStop(0,'#a46f5e');mat.addColorStop(.37,'#926055');mat.addColorStop(1,'#844e42');
      c.fillStyle=mat;c.fillRect(a,z0,b-a,d);
      c.fillStyle='rgba(39,26,22,.48)';c.fillRect(a,z0,.054,d);c.fillRect(b-.04,z0,.04,d);
      for(let j=0;j<=5;j++){
        const x=first+j*lane;
        c.fillStyle='rgba(253,232,204,.42)';c.fillRect(x-.023,z0,.046,d);
      }
      for(const z of H.lines){
        c.save();c.translate(first,z);c.fillStyle='rgba(243,222,194,.54)';
        for(const t of [-.034,1.05])c.fillRect(0,t,lane*5,.05);
        c.font='bold 0.94px Arial';c.textAlign='center';c.textBaseline='middle';
        // 号码朝北端起跑线观察者。反向拍摄时 5 号靠篮架。
        for(let i=0;i<5;i++)c.fillText(String(i+1),lane*(i+.5),.55);
        c.restore();
      }
      // 接缝、颗粒与旧线上的磨点。局部随机序列不会影响其它区域的植被。
      for(let z=z0+2.6;z<z1;z+=3.55){
        c.fillStyle='rgba(51,27,22,.095)';c.fillRect(a,z,b-a,.019);
      }
    }
    for(const z of H.courts){
      c.save();c.translate((H.back+H.front)/2,z);c.rotate(Math.PI/2);
      paintBasketCourt(c,0,0,14.25,24.18,'#cd4735');
      for(const s of [-1,1])for(const r of [-1,1])for(const t of [1.75,2.72,3.68,4.60]){
        c.fillStyle='#e5e2cf';c.fillRect(2.45*s,r*(12.09-t),.12*s,.062);
      }
      c.restore();
    }
    // 近北端留出未证实有篮架的空跨。小场只复原地线，未看清的位置不设置常驻球网。
    for(const [x,z] of H.singles){
      c.save();c.translate(x,z);c.strokeStyle='rgba(238,238,217,.84)';c.lineWidth=.055;
      for(const a of [3.05,2.59])c.strokeRect(-a,-6.7,a*2,13.4);
      for(const k of [-5.94,-1.98,0,1.98,5.94]){
        c.beginPath();c.moveTo(-3.05,k);c.lineTo(3.05,k);c.stroke();
      }
      for(const k of [-1,1]){c.beginPath();c.moveTo(0,k*1.98);c.lineTo(0,k*6.7);c.stroke();}
      c.restore();
    }
    c.fillStyle='#8d594d';c.fillRect(-85.59,34,25.98,z1-34);
    for(const z of H.axis)for(const x of [H.west,H.back,H.front]){
      const halo=c.createRadialGradient(x,z,.22,x,z,1.25);
      halo.addColorStop(0,'rgba(28,21,17,.25)');halo.addColorStop(1,'rgba(38,31,25,0)');
      c.fillStyle=halo;c.fillRect(x-1.25,z-1.25,2.50,2.50);
    }
    c.restore();grain(c,tw,th);
    // 逐行保持同一个噪声序列，只暂存一条像素带，避免额外复制完整的 21 MiB 胶场。
    const strip=campusRenderCache?128:th;
    let seed=32097;
    for(let start=0;start<th;start+=strip){
      const end=Math.min(th,start+strip),data=c.getImageData(0,start,tw,end-start),p=data.data;
      for(let j=start;j<end;j++)for(let i=0;i<tw;i++){
        const k=((j-start)*tw+i)*4;
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        const grit=((seed>>>22)/1024-.5)*(i>316&&i<1112?8:24);
        const tone=grit+Math.sin(i*.22+j*.09)*2;
        p[k]+=tone;p[k+1]+=tone;p[k+2]+=tone;
      }
      c.putImageData(data,0,start);
    }
  });
  const surface=new THREE.MeshLambertMaterial({map:indoorTex,emissive:0x261b14});
  surface.userData.campusSurfaceHint='paint';surface.userData.windBounce='floor';
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d),surface);
  f.rotation.x=-Math.PI/2;f.position.set((x0+x1)/2,H.base,(z0+z1)/2);
  f.name='风雨操场双直道与球场标线';group.add(f);
  campusBox(group,'风雨操场室内弹性层',(x0+x1)/2,-.012,(z0+z1)/2,w,.138,d,windPaint(0x6a706a,'concrete'));
}

function buildWindStructure(){
  const h=WIND_GRID,g=new THREE.Group();g.name='风雨场实拍柱网与梁板';scene.add(g);
  g.userData.model=h;windFloor(g,h);
  const face=windPaint(0xf3e6d7,'tile',0x443a32),post=windPaint(0xeae2d8,'tile',0x453b31);
  const ceiling=windPaint(0xe9e5d8,'paint',0x52493e),concrete=windPaint(0xddd7cd,'concrete',0x413d34);
  const beam=windPaint(0xfaf7f0,'paint',0x564d44),tile=windPaint(0xe5dac8,'tile',0x372f28);
  const rim=windPaint(0x858784,'metal'),wire=windPaint(0x66655c,'metal'),pipe=windPaint(0xa99d8f,'paint');
  const metal=windPaint(0x566369,'metal');
  const placard=windPaint(0xaa2e2b);
  // 朝东一面有入口天光。补偿梁下偏暗，只作用于这两块牌，不改全场曝光。
  const eastNotice=windPaint(0xaa2e2b,'paint',0xb97a7f);
  const box=(name,...args)=>campusBox(g,name,...args);
  const prism=(name,x,y,z,w,top,d,m)=>box(name,x,(y+top)/2,z,w,top-y,d,m);
  const north=-110.78,south=44.74,length=south-north,mid=(south+north)/2;
  // 东长檐有独立外梁。胶场上方为正交井格板，主梁下挂，胶道按短跨排梁。
  const soffit=new THREE.Mesh(WIND_EDGE.deck(-95.93,-51.82,north,south,8.50-h.top,true),ceiling);
  soffit.name='风雨场结构夹层封底';soffit.position.set(-73.875,(h.top+8.50)*.5,mid);g.add(soffit);
  const [na,nb]=WIND_EDGE.north.voidBelow,[sa,sb]=WIND_EDGE.south.voidBelow;
  const atOpening=z=>(z>=na-.25&&z<=nb+.25)||(z>=sa-.25&&z<=sb+.25);
  for(const x of [h.west,h.back,h.front]){
    const y=x===h.west?6.04:h.major;
    prism('风雨场纵向承重深梁',x,y,mid,x===h.west?.47:.76,h.top,length,beam);
  }
  for(let i=1;i<7;i++){
    const x=h.back+(h.front-h.back)*i/7;
    prism('球区井格纵肋',x,6.38,mid,.23,h.top,length,beam);
  }
  const xw=(h.west+h.back)/2,xe=(h.east+h.front)/2;
  for(const x of [xw,xe])prism('直道上空短跨中肋',x,6.45,mid,.21,h.top,length,beam);
  // 长边半墙、细铁网和横管在两个梯口确实断开，走道地面伸到外墙以内。
  const grid=makeTex(48,48,(c,w,d)=>{
    c.clearRect(0,0,w,d);c.fillStyle='#383a34';c.fillRect(0,0,1.62,d);c.fillRect(0,0,w,1.62);
  },[1,1]);
  const meshMat=new THREE.MeshLambertMaterial({map:grid,side:THREE.DoubleSide,alphaTest:.29});
  function screen(name,x,y,z,height,span,alongZ,m=meshMat){
    const p=new THREE.PlaneGeometry(span,height),uv=p.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*span/.063,uv.getY(k)*height/.073);
    const f=new THREE.Mesh(p,m);if(alongZ)f.rotation.y=Math.PI/2;f.name=name;f.position.set(x,y,z);g.add(f);
    return f;
  }
  let begin=north;
  for(const [a,b]of [...h.openings,[south,south]]){
    const z=(a+begin)*.5;
    prism('西侧临场小砖半墙',-95.61,.01,z,.42,h.cap-.047,a-begin,tile);
    box('西侧半墙深色压边',-95.615,h.cap-.022,z,.48,.044,a-begin,rim);
    box('西侧防护网中横管',-95.59,h.lip,z,.045,.044,a-begin,wire);
    const cuts=[begin,nb,sa,a].filter(q=>q>=begin&&q<=a);
    for(let j=1;j<cuts.length;j++){
      const center=(cuts[j-1]+cuts[j])/2,head=atOpening(center)?4.68:5.98;
      screen('西侧半墙上防球网',-95.603,(h.cap+head)*.5,center,head-h.cap,cuts[j]-cuts[j-1],true);
    }
    if(b>a){
      if(b-a<3)prism('西侧梯口白过梁',-95.63,3.21,(a+b)*.5,.55,3.57,b-a,beam);
      for(const t of [a,b])prism('西侧梯口壁柱',-95.66,0,t,.54,atOpening(t)?4.68:6.4,.19,face);
    }
    begin=b;
  }
  // 两处上跑在屋盖内，原边梁与楼板同步断开，梯口外的长窗和纵梁不移位。
  for(const [a,b] of [[north,na],[nb,sa],[sb,south]])
    prism('西侧高窗边梁',-95.61,5.96,(a+b)/2,.53,h.top,b-a,beam);
  // 34 号末、36 号开头，近校舍侧的边门。墙外未拍全，只接回现有地坪。
  box('西北角侧口踏板',-96.44,-.008,-103.395,1.72,.133,2.52,concrete);
  const endRamp=Math.atan2(.0785,1.42);
  box('西北门外短坡',-98.01+.052*Math.sin(endRamp),.01925-.052*Math.cos(endRamp),-103.395,
      Math.hypot(1.42,.0785),.104,2.52,concrete).rotation.z=endRamp;
  // 36 起始处可辨别贴边打开的格栅门扇，保留门中间的可走空间。
  for(const sign of [-1,1]){
    const z=-103.395+sign*1.163;
    for(const y of [.22,.9,1.86,2.20])box('西北角栅门横框',-95.061,y,z,1.118,.035,.036,rim);
    for(let i=0;i<=10;i++)box('西北角栅门竖杆',-95.61+i*.11,1.21,z,i===10?.042:.021,2.056,.026,rim);
    box('边门支脚',-94.57,.143,z,.18,.17,.126,metal);
  }
  // 34 的红窗和白色竖缝板贴在半墙之外。只补看得到的短立面，未向墙后扩建房间。
  const sheet=windPaint(0xe8e5dd,'paint'),red=windPaint(0x97604f,'paint',0x4a3026);
  const grey=windPaint(0x898783,'paint',0x323036),reveal=windPaint(0x413f38,'paint');
  const rose=windPaint(0xc99187,'paint',0x8c554f),pale=windPaint(0xc9c5bf,'paint',0x696563);
  const first=-82.78,last=-53.8,dim=last-first;
  box('西侧临近白色短墙',-100.68,1.82,(first+last)/2,.18,3.68,dim,sheet);
  box('西沿白墙窄压檐',-100.61,3.687,(first+last)*.5,.32,.086,dim+.19,windPaint(0xd9d5ca,'metal'));
  for(let j=0;j<=140;j++){
    const z=first+j*dim/140;
    box('短墙浅色竖缝',-100.574,1.81,z,.038,3.62,.022,sheet);
  }
  // 微信视频尾号 34，1.47 秒一根柱子左右同时见红窗。3.60 秒灰窗另在北段。
  // 用柱脚与铺装边复原机位，墙面距离沿用原值。窗宽和纵向位置为投影估值。
  for(const [z,cy,w,d,greyEnd] of [[-62.58,1.43,1.07,1.55,false],
      [-68.49,1.46,1.07,1.55,false],[-78.55,1.649,.78,1.286,true]]){
    const frame=greyEnd?grey:red,face=greyEnd?pale:rose,top=cy+d/2;
    box(greyEnd?'近墙灰色窗框':'近墙红褐窗框',-100.51,cy,z,.105,d,w,frame);
    box('近墙窄窗凹入面',-100.451,cy,z,.015,d-.096,w-.084,reveal);
    for(const side of [-1,1]){
      box('近墙窄窗分扇',-100.438,cy-.071,z+side*(w-.069)/4,.017,d-.245,(w-.14)/2,face);
    }
    for(let i=-3;i<=3;i++)box(greyEnd?'近墙灰色窗棂':'近墙红色窗棂',
      -100.398,cy-.015,z+(w-.1)*i/8,.031,d-.127,i?.016:.042,frame);
    for(const h of [top-.177,top-.426])box('近墙横格',-100.384,h,z,.026,.038,w-.046,frame);
    box('近墙外窗下槛',-100.422,cy-d/2+.02,z,.145,.061,w+.04,sheet);
  }
  // 北端高窗和角部活动空间，低处实墙。西北角外侧口对应 34、36 号片末、首的校舍。
  for(const [a,b]of [[-95.94,-87.7],[-87.7,-60.1],[-60.1,-48]]){
    const x=(a+b)/2;
    prism('风雨场北端窗下实体墙',x,-.04,-110.81,b-a,3.04,.53,concrete);
    prism('风雨场北窗梁',x,5.9,-110.81,b-a,8.5,.58,beam);
    const count=Math.round((b-a)/4.45);
    for(let i=0;i<=count;i++)prism('风雨场北端高窗间柱',a+(b-a)*i/count,2.99,-110.81,.38,6.1,.6,face);
    screen('北端高窗防球网',x,4.47,-110.77,2.86,b-a,false);
  }
  // 南端临小路的高带窗另由通道顶部与栏板围出，避免整面实墙穿过低廊。
  const bell=new THREE.CylinderGeometry(.092,.214,.174,10);
  const bulb=windPaint(0xfff4dc,'paint',0xb4ae9a);
  const lampAt=(x,z)=>{
    box('风雨场灯座横杆',x,6.66,z,.034,.32,.032,pipe);
    const f=new THREE.Mesh(bell,metal);f.name='梁格内小吊罩';f.position.set(x,6.45,z);g.add(f);
    box('小吊灯乳白灯芯',x,6.349,z,.246,.037,.246,bulb);
  };
  for(const [j,z]of h.axis.entries()){
    if(j===7)prism('西道双柱副柱',h.west,-.04,z+1.54,.61,6.42,.511,post);
    prism('西道贴砖边柱',h.west,-.04,z,.73,6.42,.714,post);
    if(h.openings.every(([a,b])=>z<a-.2||z>b+.2)){
      // 34 号 2.03～4.50 秒。红窗到灰窗间连续可见两根贴墙细柱，
      // 柱脚伸到铺装，略凸出半墙，不与跑道主柱共轴。位置约有半米误差。
      // 12 号贴地朝北和 15 号反向跑步画面共定邻跨。此柱在半墙后沿，窗前留出视线。
      if(j===24)prism('贴墙窄窗间柱',-95.728,h.cap,-64.10,.242,6.64,.224,tile);
      else if(j===25||j===26)prism('贴墙窄窗间柱',-95.52,.01,j===25?-68.12:-72.12,.33,6.64,.25,tile);
      else prism('贴墙窄窗间柱',-95.67,h.cap,z,.45,atOpening(z)?4.68:6.64,.362,tile);
    }
    for(const [x,w] of [[-90.52,10.69],[xe,7.39]]){
      const setback=x<h.back&&atOpening(z)?1.50:0;
      prism('直道上方白色横梁',x+setback*.5,h.bottom,z,w-setback,h.top,.315,beam);
    }
    prism(j%2?'球区井格横肋':'球区横向主梁',(h.back+h.front)/2,j%2?6.23:5.75,z,h.front-h.back,h.top,j%2?.243:.41,beam);
    if(j%2===0){
      // 承重柱落在相邻篮架之间的柱跨，不放在篮架背面。
      const line=z;
      for(const x of [h.back,h.front]){
        prism('篮球区贴砖主柱',x,-.04,line,.94,6.25,.934,face);
        prism('篮球场柱头托梁',x,5.38,line,1.14,5.705,1.17,beam);
        // 红底小牌，文字不可辨，不填虚构内容。
        if(x===h.front){
          box('内柱红底小牌',x-.486,2.32,line,.024,.78,.77,placard);
          box('小牌白色横条',x-.501,2.09,line,.014,.063,.51,ceiling);
          // 16.mp4 23.53 秒从东直道朝北，球场侧原牌保留。只补能对上的近侧两跨。
          // 牌面宽高用柱边标定，沿长轴按远处侧梯和蓝色架座估计，字样未辨清。
          if(j===6||j===8){
            const cx=x+.481,cy=2.39,cz=line+.012;
            box('东侧直道近柱红牌',cx,cy,cz,.019,.758,.902,eastNotice).userData.noCollision=true;
            const disc=new THREE.Mesh(new THREE.CircleGeometry(.134,24),ceiling);
            disc.name='直道红牌浅色圆标';disc.rotation.y=Math.PI/2;
            disc.position.set(cx+.012,cy+.104,cz);disc.userData.noCollision=true;g.add(disc);
            box('直道圆标深色内带',cx+.015,cy+.095,cz,.004,.081,.218,metal).userData.noCollision=true;
            // 可见四处浅色笔画间隙，无法读出全称。
            for(const k of [-1.5,-.5,.5,1.5])
              box('直道牌面浅字色带',cx+.013,cy-.161,cz+k*.103,.004,.066,.064,ceiling).userData.noCollision=true;
          }
        }
      }
    }
    if(j>0&&j%2===0 && j!==34){
      for(const x of [xw,-78.65,-67.8,xe])lampAt(x+.85,z+h.step*.5);
      box('柱头双路线管',-93.56,5.54,z,.158,.092,.14,pipe);
    }
  }
  // 同一根外露线管连续穿过转身画面。局部开关、喇叭参考 21、36，不在全场平铺。
  for(const x of [-93.593,-85.793])for(const dh of [0,.061])
    box('直道边柱明敷管线',x,5.35+dh,mid,.046,.044,length,pipe);
  for(const z of [h.axis[6],h.axis[8],h.axis[31]]){
    const x=z<0?-93.56:-84.752;
    box('场内配线盒',x,1.96,z,.138,.27,.18,concrete);
    box('场内配线管',x,3.71,z,.032,3.39,.028,pipe);
  }
  for(const j of [23,31]){
    const horn=new THREE.Mesh(new THREE.CylinderGeometry(.189,.05,.315,10,1,true),wire);
    horn.rotation.x=1.97;horn.position.set(-93.4,4.74,h.axis[j]+.27);horn.name='西侧柱挂扩音器';g.add(horn);
    box('扩音器支托',-93.48,4.76,h.axis[j],.42,.087,.091,metal);
  }
  for(const z of [29.55,27.25]){
    const bin=windPaint(0x365747);
    box('南梯旁垃圾桶',-93.66,.53,z,.74,.86,.81,bin);
    box('南梯旁垃圾桶盖',-93.66,.98,z,.785,.094,.89,metal);
    for(const side of [-1,1])box('南梯旁桶轮',-93.94,.14,z+side*.31,.148,.16,.079,metal);
  }
  for(const m of [post,face,ceiling,concrete,beam,tile,metal])m.userData.windBounce='frame';
  batchStaticBoxes(g);
  makeWindBaskets(h);
}

function makeWindBaskets(H){
  // 21、27、36 的蓝色折臂，41 的透明板、红圈与红白网兜。
  const g=new THREE.Group();g.name='风雨场横向篮球组';scene.add(g);
  const blue=windPaint(0x218ec7,'metal',0x103553),trim=windPaint(0x1f6595,'paint',0x102236);
  const pad=windPaint(0x454c3b,'paint',0x12140c),seam=windPaint(0x292f2a,'paint');
  const red=windPaint(0xdc3921,'metal',0x572010),white=windPaint(0xf2f1df,'paint',0x43403a);
  const board=new THREE.MeshLambertMaterial({color:0xc3d7df,transparent:true,opacity:.218,depthWrite:false});
  for(const m of [blue,trim,pad,red,white])m.userData.windBounce='frame';
  const ring=new THREE.TorusGeometry(.226,.018,6,28);
  const tubeGeo=new THREE.CylinderGeometry(.118,.118,2.52,16);
  const netMat=courtNet.mat.clone();netMat.color.setHex(0xf4aa88);
  const box=(name,...args)=>campusBox(g,name,...args);
  for(const z of H.courts) for(const r of [1,-1]){
    const pole=r===1?H.back-.405:H.front+.20,bx=pole+r*2.26;
    const len=r===1?2.11:1.63,base=pole+(r===1?-.664:.277);
    box('室内篮球架包覆配重底座',base,.282,z,len,.444,1.04,pad);
    for(const s of [-1,1]){
      box('篮架压边',base,.496,z+s*.492,len,.047,.045,seam);
      box('篮架护垫包角',base+s*(len*.5-.026),.275,z,.039,.422,1.032,seam);
    }
    const tube=new THREE.Mesh(tubeGeo,blue);
    tube.position.set(pole,1.74,z);tube.name='风雨场圆管蓝立柱';g.add(tube);
    const axes=[[pole,2.88,z],[pole+r*.876,3.55,z],[bx,3.55,z]];
    for(let j=0;j<2;j++)campusBeam(g,'室内篮架蓝折臂',axes[j],axes[j+1],.19,blue);
    campusBeam(g,'室内篮架斜撑',[pole,2.35,z],[pole+1.1*r,3.5,z],.054,trim);
    box('室内篮球透明有机板',bx,3.59,z,.054,1.06,1.82,board);
    for(const d of [-1,1]){
      box('室内篮板边纵框',bx,3.59,z+d*.88,.09,1.08,.046,trim);
      box('室内篮板蓝包边',bx,3.59+d*.50,z,.09,.055,1.82,trim);
      box('篮板瞄准框竖线',bx+.033*r,3.39,z+d*.287,.014,.444,.036,white);
      box('篮板瞄准框横线',bx+.033*r,3.39+d*.205,z,.014,.034,.607,white);
      campusBeam(g,'场内篮板背杆',axes[1],[bx-r*.024,4.061,z+d*.881],.045,blue);
    }
    box('室内篮圈托板',bx+r*.1,3.096,z,.225,.064,.166,red);
    const rim=new THREE.Mesh(ring,red);rim.name='室内篮圈';rim.rotation.x=-Math.PI/2;
    rim.position.set(bx+r*.387,3.11,z);g.add(rim);
    const net=new THREE.Mesh(courtNet.geo,netMat);net.name='室内红白篮网';
    net.position.set(bx+r*.387,2.902,z);g.add(net);
  }
  batchStaticBoxes(g);
}
// 原有遮蔽图只按正上方是否有楼板取样。场馆两侧是通高开口，补入侧向天空漫射。
// 仅标记本馆材质。按 24、27 号柱影估入射方向，不作为日照时刻或辐照度的测量。
function windHallBounce(floor){
  const h=WIND_GRID;
  const daylight=[
    ' vec3 W=vCampusSurface;',
    ' float westGap=clamp(W.x+95.4,0.,43.);',
    ' float eastGap=clamp(-52.48-W.x,0.,43.);',
    ' float opening=max(exp(-westGap*.116),exp(-eastGap*.097));',
    ' float wd=0.14+0.23*opening;',
    ' reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(1.,.96,.91)*wd;'
  ];
  if(floor)daylight.push(
    ' float trans=W.z+.19*(W.x+94.);',
    ' float shade=abs(fract((trans-44.14)/'+h.step.toFixed(5)+'+.5)-.5)*'+h.step.toFixed(5)+';',
    ' float blur=.025+westGap*.012;',
    ' float lightGate=smoothstep(.39-blur,.39+blur,shade);',
    ' float fromWall=westGap*.54;',
    ' lightGate*=smoothstep(1.05,1.16,fromWall)*(1.-smoothstep(5.72,6.25,fromWall));',
    ' lightGate*=smoothstep(-55.,-44.,trans)*(1.-smoothstep(33.,43.,trans));',
    ' lightGate*=1.-.77*(1.-smoothstep(1.20,1.8,abs(trans+40.20)));',
    ' lightGate*=1.-.92*smoothstep(17.2,22.6,W.z);',
    ' reflectedLight.indirectDiffuse+=material.diffuseColor*(vec3(.06,.063,.08)+vec3(1.02,.80,.61)*lightGate);',
    // 12.mp4 8.53 s 低机位近景可分出不规则胶粒。毫米尺度为柱线反算的估计值。
    // 只在两条跑道采样。用世界坐标固定颗粒，屏幕足迹大于胶粒后退回原漫反射贴图。
    ' float toe=1.-smoothstep(.18,1.26,westGap);',
    ' float shadowOnStrip=mix(.35,.76,1.-toe);',
    ' shadowOnStrip=mix(shadowOnStrip,1.,smoothstep(1.79,1.88,westGap));',
    ' reflectedLight.indirectDiffuse*=shadowOnStrip;',
    ' reflectedLight.indirectSpecular*=shadowOnStrip;',
    ' vec2 rubberUV=mat2(.8,.6,-.6,.8)*(W.xz+vec2(73.,29.));',
    ' float footprint=max(length(dFdx(rubberUV)),length(dFdy(rubberUV)));',
    ' float narrow=min(length(dFdx(rubberUV)),length(dFdy(rubberUV)));',
    ' float clarity=(1.-smoothstep(.005,.025,footprint))*(1.-smoothstep(.00061,.0036,narrow));',
    ' float rubber=step(-93.56,W.x)*(1.-step(-85.58,W.x))+step(-59.26,W.x)*(1.-step(-52.68,W.x));',
    ' if(clarity*rubber>.001){',
    '  vec2 cr=rubberUV*279.;',
    '  cr+=.115*vec2(sin(cr.y*3.82+cr.x*.7),sin(cr.x*3.43+cr.y*.3));',
    '  cr+=.034*vec2(sin(cr.y*12.82-cr.x*2.7),cos(cr.x*13.73-cr.y*1.3));',
    '  vec2 cell=floor(cr);',
    '  vec2 local=fract(cr);',
    '  float grainTone=.0,glint=.0;',
    '  for(int gx=-1;gx<=1;gx++)for(int gz=-1;gz<=1;gz++){',
    '   vec2 off=vec2(float(gx),float(gz));',
    '   vec3 seed=fract((cell+off).xyx*vec3(.1031,.1030,.0973));',
    '   seed+=dot(seed,seed.yxz+33.33);',
    '   vec3 jitter=fract((seed.xxy+seed.yzz)*seed.zyx);',
    '   vec2 uv=local-off-mix(vec2(.055),vec2(.945),jitter.xy);',
    '   float r2=dot(uv,uv);',
    '   float pressure=1.-smoothstep(.015,.49+.3*jitter.x,r2);',
    '   float shade=clamp(.93-.96*uv.y+uv.x*.53,0.,1.51);',
    '   pressure*=pressure;',
    '   grainTone+=pressure*shade*(.44+1.07*jitter.z);',
    '   glint+=pressure*smoothstep(.63,.98,jitter.z)*smoothstep(.001,.335,uv.y-.51*uv.x);',
    '  }',
    '  float chip=campusNoise(vec3(floor(rubberUV*540.),2.));',
    '  float micro=.46+grainTone*.68+.13*chip;',
    '  glint*=4.57;',
    '  vec3 grainShade=mix(vec3(1.),vec3(.74,.89,1.0)*micro+vec3(.30,.66,.75)*glint,clarity);',
    '  reflectedLight.indirectDiffuse*=grainShade;reflectedLight.directDiffuse*=grainShade;',
    '  totalEmissiveRadiance*=grainShade;',
    ' }'
  );
  // 侧光来自两条长边，屋面下的开口越窄，顶板底面和交角受光越少。
  // 按 12、16 号和微信 27、41 号的明暗关系约束，只调馆内结构的漫射和反光。
  if(!floor)daylight.push(
    ' float soffit=1.-smoothstep(-.94,-.17,vCampusWNormal.y);',
    ' float ribSpace=abs(fract((W.z-44.14)/'+h.step.toFixed(5)+'+.5)-.5)*'+h.step.toFixed(5)+';',
    ' float ceilingBand=smoothstep(5.15,6.35,W.y);',
    ' float recess=1.-smoothstep(.12,.72,ribSpace);',
    ' float receiving=mix(.148+.29*opening,.235+.44*opening,1.-soffit);',
    ' float innerFace=max(0.,vCampusWNormal.x)*exp(-westGap*.34)+max(0.,-vCampusWNormal.x)*exp(-eastGap*.34);',
    ' receiving+=.095*(1.-ceilingBand);',
    ' receiving*=1.-.275*recess*ceilingBand;',
    ' float lowWall=(1.-smoothstep(.32,.84,westGap))*(1.-smoothstep(1.05,1.23,W.y));',
    ' innerFace*=1.-.68*lowWall;',
    ' receiving*=1.-.79*innerFace;',
    ' receiving*=.75+.25*smoothstep(.055,.64,W.y);',
    ' reflectedLight.indirectDiffuse*=receiving*mix(vec3(1.,.98,.965),vec3(.95,1.03,1.08),ceilingBand);',
    ' reflectedLight.directDiffuse*=1.-.63*innerFace;',
    ' reflectedLight.directSpecular*=1.-.63*innerFace;',
    ' reflectedLight.indirectSpecular*=receiving;',
    ' totalEmissiveRadiance*=mix(1.,receiving,.92);'
  );
  return daylight.join('\n');
}

// ---------- src/scene/wind-rain-hall.js ----------
/* ==========================================================
   西侧风雨操场：单层通高活动空间 + 屋顶球场
   ========================================================== */
const WF = CAMPUS_PLAN.hall;
{
  const cx = (WF.x0 + WF.x1) / 2;
  const cz = (WF.z0 + WF.z1) / 2;
  const w = WF.x1 - WF.x0;
  const d = WF.z1 - WF.z0;
  const whiteMat2 = new THREE.MeshLambertMaterial({ color: 0xece8dc });

  buildWindStructure();
  const bridgeLintel = new THREE.Mesh(new THREE.BoxGeometry(6, 1.1, 0.6), whiteMat2);
  bridgeLintel.name = '风雨操场南端连廊洞口过梁';
  bridgeLintel.position.set(WF.x1 - 3, WF.h - 0.55, WF.z1 - 0.3);
  scene.add(bridgeLintel);
  // 屋顶球场下方只有一个通高使用空间，不设置贯穿操场的中间楼板。
  const interior = new THREE.Group(); interior.name = '风雨操场单层空间与南端入口平台';
  interior.userData.layout = { indoorLevels: 1, mainFloorY: 0.06, roofY: WF.h,
    localLandingY: WF.mezzanineY, localLandingSize: [6, 6] }; scene.add(interior);
  // 1 号片 00:25–28。保留临主场粗细柱、旧牌位，端柱在小路北缘落脚。
  const colMat=new THREE.MeshLambertMaterial({color:0xd4ddd4});
  const colX=-52.48,outerEdge=WF.x1+2,underY=7.46;
  const columnZ=Array.from({length:24},(_,k)=>k===0?43.39:46.3-k*6.79);
  const cols=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),colMat,columnZ.length);
  cols.name='风雨操场单层通高柱';
  const cd=new THREE.Object3D();
  columnZ.forEach((z,i)=>{
    const main=i%2===0;
    cd.position.set(colX,WF.h/2,z);
    cd.scale.set(main?1.06:.61,WF.h,main?1.04:.54);
    cd.updateMatrix();cols.setMatrixAt(i,cd.matrix);
  });
  cols.instanceMatrix.needsUpdate=true;interior.add(cols);
  campusBox(interior,'风雨操场屋顶边梁',colX,WF.h-.5,cz,1.07,1.0,d,whiteMat2);
  // 檐带是贴砖的深梁，檐下白底板一直连到柱线。
  campusBox(interior,'运动场长边外挑梁',outerEdge-.24,(WF.h+underY)/2,cz,.48,WF.h-underY,d+4,colMat);
  campusBox(interior,'风雨操场外挑檐底',(outerEdge+colX)/2,underY+.12,cz,outerEdge-colX,.24,d+4,colMat);
  const mezMat = new THREE.MeshLambertMaterial({ color: 0xcdc8bb });
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc4c8c4 });
  // 1.mp4 28.00 秒。小路口北侧是连续绿胶，校门侧外梯保留在另一面。
  const landingZ = WF.z1 - 3, landingX = WF.x1 - 3;
  campusBox(interior, '风雨操场南端局部入口平台', landingX, WF.mezzanineY - 0.12, landingZ, 6, 0.24, 6, mezMat);
  [WF.x1 - 5.7, WF.x1 - 0.3].forEach(x => [WF.z1 - 5.7, WF.z1 - 0.3].forEach(z =>
    campusBox(interior, '南端局部平台落地柱', x, (WF.mezzanineY - 0.24) / 2, z,
      0.28, WF.mezzanineY - 0.24, 0.28, colMat)));
  const stairTopZ=WF.z1-6;
  // 原多设梯段处靠走道有完整边栏，不能从悬空平台再走入场地。
  for(const h of [.55,1.06])campusBeam(interior,'南端平台北缘连续栏杆',
    [landingX-2.9,WF.mezzanineY+h,stairTopZ],[landingX+2.9,WF.mezzanineY+h,stairTopZ],.055,railMat);
  for(const dx of [-1.45,0,1.45])
    campusBox(interior,'南端平台北缘栏柱',landingX+dx,WF.mezzanineY+.53,stairTopZ,.046,1.06,.046,railMat);
  [-1,1].forEach(side=>{
    const edgeX = landingX + side * 2.9;
    [0.55, 1.06].forEach(h => campusBeam(interior, '局部平台侧栏杆',
      [edgeX, WF.mezzanineY + h, WF.z1 - 6], [edgeX, WF.mezzanineY + h, WF.z1], 0.055, railMat));
    for (let z = WF.z1 - 6; z <= WF.z1; z += 1.5)
      campusBox(interior, '', edgeX, WF.mezzanineY + 0.53, z, 0.045, 1.06, 0.045, railMat);
  });
  campusBox(interior,'端部平台短白栏板',-48.19,4.72,46,.23,.78,5.98,whiteMat2);
  // 绿胶一侧保留整片场地，撤去和视频中的边线、柱脚重叠的木长椅。
  batchStaticBoxes(interior);

  const ribs=new THREE.Group();ribs.name='风雨操场东面柱牌';scene.add(ribs);
  const poster=makeTex(160,260,(g,w,h)=>{
    g.fillStyle='#dbece9';g.fillRect(0,0,w,h);
    g.fillStyle='#95d9e8';g.fillRect(0,0,w,91);
    g.fillStyle='#277e92';g.fillRect(39,21,78,66);
    g.fillStyle='#a7d0d1';g.beginPath();g.arc(80,38,10,0,Math.PI*2);g.fill();g.fillRect(60,53,40,34);
    g.fillStyle='#51adc2';g.fillRect(0,230,w,18);
    g.fillStyle='#427b8e';for(let y=121;y<200;y+=10)g.fillRect(13,y,w-26-(y%3)*15,2);
  });
  const ad=new THREE.MeshLambertMaterial({map:poster});
  for(let i=0;i<columnZ.length;i+=2){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.98,1.51),ad);
    m.rotation.y=Math.PI/2;m.position.set(colX+.544,2.58,columnZ[i]);m.name='白柱浅蓝色小海报';ribs.add(m);
  }
  batchStaticBoxes(ribs);

  // 屋顶结构板
  const roofSlab = new THREE.Mesh(
    WIND_EDGE.deck(WIND_EDGE.west,WF.x1+2,WF.z0-2,WF.z1+2,.5),
    new THREE.MeshLambertMaterial({ color: 0x91988e })
  );
  roofSlab.position.set(cx, WF.h + 0.25, cz);
  scene.add(roofSlab);

  // 俯视图由北至南依次是网球、条纹草皮和两排纵向篮球场。
  roofSlab.name='风雨操场通长屋盖';
  const roofPale=prepareSpeckle(24500,.095,true),roofDark=prepareSpeckle(24500,.1,false);
  const roofTex=makeRecipe(1152,3456,(g,cw,ch)=>{
    g.save();g.scale(cw/(w+2),ch/(d+2));g.translate(-WF.x0+1,-WF.z0+1);
    g.fillStyle='#17816e';g.fillRect(WF.x0-1,WF.z0-1,w+2,d+2);
    const T=FIELD_PLAN.roofTennis;
    g.save();g.translate(T.x,T.z);
    g.fillStyle='#31a56d';g.fillRect(-25,-17.6,50,35.2);
    g.strokeStyle='#e2eddb';g.lineWidth=.085;
    g.strokeRect(-T.width/2,-T.depth/2,T.width,T.depth);
    g.strokeRect(-T.width/2,-4.115,T.width,8.23);
    g.strokeRect(-6.4,-4.115,12.8,8.23);
    g.beginPath();g.moveTo(-6.4,0);g.lineTo(6.4,0);g.stroke();
    g.restore();
    const P=FIELD_PLAN.roofPitch;
    g.save();g.translate(P.x,P.z);
    const half=P.depth/2,edge=P.width/2;
    for(let i=0;i<12;i++){
      g.fillStyle=i%2?'#123d24':'#278332';
      g.fillRect(-25,-30.30+i*5.061,50,5.087);
    }
    g.strokeStyle='#e5efcf';g.lineWidth=.115;
    g.strokeRect(-edge,-half,P.width,P.depth);
    g.beginPath();g.moveTo(-edge,0);g.lineTo(edge,0);g.stroke();
    // 纵向大场叠两块横场。按斜俯拍同时核对三个中圈和两侧四个禁区。
    g.beginPath();g.arc(0,0,6.1,0,Math.PI*2);g.stroke();
    g.beginPath();g.moveTo(0,-half);g.lineTo(0,half);g.stroke();
    for(const sign of [-1,1]){
      g.beginPath();g.arc(0,sign*13.64,2.93,0,Math.PI*2);g.stroke();
      for(const side of [-1,1]){
        g.save();g.scale(side,sign);
        g.beginPath();g.arc(-edge,-half,.834,0,Math.PI/2);g.stroke();
        g.beginPath();g.arc(-edge,-13.64,5.78,-Math.PI/2,Math.PI/2);g.stroke();
        g.fillStyle='#eef5da';g.fillRect(-edge+5.91,-13.73,.18,.18);
        g.restore();
      }
    }
    for(const sign of [-1,1]){
      g.save();g.scale(1,sign);g.translate(0,-half);
      g.strokeRect(-12.4,0,24.8,9.6);g.strokeRect(-6.2,0,12.4,3.3);
      g.beginPath();g.arc(0,7.2,5,.5,Math.PI-.5);g.stroke();
      g.fillStyle='#edf2d5';g.fillRect(-.1,7.1,.2,.2);
      g.restore();
    }
    g.restore();
    for(const c of FIELD_PLAN.roofBasket){
      g.fillStyle='#16827b';g.fillRect(c.x-7.94,c.z-15.17,15.88,30.34);
      paintBasketCourt(g,c.x,c.z,c.w,c.d,'#bb2836');
    }
    g.restore();
    roofPale(g,cw,ch);roofDark(g,cw,ch);
  });
  const pitch = new THREE.Mesh(WIND_EDGE.deck(WF.x0-1,WF.x1+1,WF.z0-1,WF.z1+1),new THREE.MeshLambertMaterial({map:roofTex,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  pitch.rotation.x=-Math.PI/2;
  pitch.position.set(cx, WF.h+.52, cz);
  pitch.name='风雨操场屋顶球场';
  pitch.userData.courts={basketball:FIELD_PLAN.roofBasket,football:FIELD_PLAN.roofPitch,tennis:FIELD_PLAN.roofTennis};
  scene.add(pitch);

  // 屋顶低矮压顶；上方另接通透球场围网。
  const parapetMat = new THREE.MeshLambertMaterial({ color: 0xe8e4d8 });
  [WF.z1 + 2, WF.z0 - 2].forEach(z => {
    const spans=z>0?[[WF.x0-2,WF.roofStairX-1.53]]:[[WF.x0-2,WF.northStairX-1.24],[WF.northStairX+1.24,WF.x1+2]];
    spans.forEach(([a,b])=>{const r=new THREE.Mesh(new THREE.BoxGeometry(b-a,0.34,0.2),parapetMat);
      r.position.set((a+b)/2,WF.h+0.65,z);scene.add(r);});
  });
  // 西沿的矮槛、围网留出两处屋内梯口，由亭侧栏板接续。
  const [[a,b],[c,d0]]=FIELD_PLAN.roofShelters;
  for(const [x,lo,hi] of [[WF.x0-2,WF.z0-2,c],[WF.x0-2,d0,a],[WF.x0-2,b,WF.z1+2],[WF.x1+2,WF.z0-2,WF.z1+2]]){
    const r=new THREE.Mesh(new THREE.BoxGeometry(.2,.34,hi-lo),parapetMat);
    r.name='球场边沿矮槛';r.position.set(x===WIND_EDGE.west?x+.1:x,WF.h+.65,(lo+hi)/2);scene.add(r);
  }

  // 外梯实拍中白色实心侧墙略高于踏步。
  // 00:27 从球场向檐口看，矩形投光灯固定在围网顶部，仅南端外梯留短灯杆。
  const poleMat2=new THREE.MeshLambertMaterial({color:0x929c9d});
  const fittings=new THREE.Group();fittings.name='风雨场长边围网灯';scene.add(fittings);
  const casing=new THREE.MeshLambertMaterial({color:0x343b3e});
  const lens=makeTex(132,70,(g,w,h)=>{
    g.fillStyle='#251e23';g.fillRect(0,0,w,h);
    g.fillStyle='#d2ac89';
    for(let i=0;i<6;i++)for(let j=0;j<3;j++)g.fillRect(8+i*20,7+j*20,16,16);
  });
  const lampFace=new THREE.MeshLambertMaterial({map:lens,side:THREE.DoubleSide});
  const fencePitch=(d+4)/Math.ceil((d+4)/5);
  for(let i=0;i<=30;i+=5){
    const z=WF.z1+2-i*fencePitch;
    campusBox(fittings,'投光灯夹具',outerEdge+.08,13.21,z,.17,.61,.16,casing);
    const lamp=campusBox(fittings,'围网顶部小灯',outerEdge+.22,13.12,z,.16,.50,.92,casing);
    lamp.rotation.z=-.53;
    const face=new THREE.Mesh(new THREE.PlaneGeometry(.82,.42),lampFace);
    face.position.set(outerEdge+.298,13.072,z);face.rotation.order='ZYX';face.rotation.y=Math.PI/2;face.rotation.z=-.53;
    face.name='场边投光灯格栅';fittings.add(face);
  }
  for(const x of [-46.34,-49.45]){
    campusBox(fittings,'上屋面梯口短灯杆',x,10.81,50.35,.12,3.57,.12,casing);
    campusBox(fittings,'梯口小灯',x,12.60,50.35,.34,.21,.64,casing);
  }
  batchStaticBoxes(fittings);

  // 原45级实心长梯在实拍中的断坡处留共用平台，平接靠门侧内廊。
  const stairMat=new THREE.MeshLambertMaterial({color:0xd6d1c4});
  const stairTop=WF.h+.52;

  // 1 号视频 00:52.7、1.jpg。网球场北端沿白楼有折返梯与横向平台。
  // 上一跑及平台可直接辨认。下跑有遮挡，按上下标高与落点估算。
  const turn=new THREE.Group();turn.name='网球场北端白楼折返梯';scene.add(turn);
  const xTop=WF.northStairX,xBottom=xTop+2.61,landingEdge=WF.z0-8.48;
  const landingY=4.25,wFlight=WF.northStairWidth;
  const stairPart=(n,x,y,z,w,h,d,mat=whiteMat2)=>campusBox(turn,n,x,y,z,w,h,d,mat);
  function flight(name,x,a,b,start,end,count){
    const dz=(b-a)/count,rise=(end-start)/count;
    const run=Math.abs(b-a),base=(start+end)/2;
    for(let i=0;i<count;i++){
      const y=start+(i+1)*rise,z=a+(i+.5)*dz;
      stairPart(name+'踏步',x,y-.099,z,wFlight,.198,Math.abs(dz)+.002,stairMat);
      stairPart(name+'防滑压条',x,y-.012,z-.37*dz,wFlight,.023,.042,mezMat);
    }
    const mid=(a+b)/2,angle=-Math.atan((end-start)/(b-a));
    stairPart(name+'下托斜板',x,base-.2,mid,wFlight,.26,Math.hypot(run,end-start)).rotation.x=angle;
    for(const sign of [-1,1]){
      const sx=x+sign*wFlight*.5;
      stairPart(name+'外侧梁',sx,base+.025,mid,.15,.54,Math.hypot(run,end-start)).rotation.x=angle;
      for(const y of [.5,1.19])campusBeam(turn,name+'斜扶手',[sx,start+y,a],[sx,end+y,b],.069,railMat);
      for(let i=0;i<=count;i+=3)stairPart(name+'栏杆',sx,start+rise*i+.63,a+dz*i,.057,1.16,.062,railMat);
    }
  }
  flight('高一侧下跑',xBottom,-113.38,landingEdge,.14,landingY,23);
  flight('网球场上跑',xTop,landingEdge,-113,landingY,stairTop,26);
  const ax=xTop-wFlight*.5,bx=xBottom+wFlight*.5;
  stairPart('北梯转身平台',(ax+bx)/2,landingY-.18,landingEdge-.97,bx-ax+.14,.36,1.94);
  for(const x of [ax,bx]){
    stairPart('北梯平台底柱',x,2.06,landingEdge-1.55,.27,4.12,.27);
    for(const y of [.36,.84,1.13])stairPart('北梯横台侧栏杆',x,landingY+y,landingEdge-.97,.065,.05,1.97,railMat);
    stairPart('北梯横台栏角',x,landingY+.56,landingEdge-1.93,.057,1.12,.057,railMat);
  }
  for(const y of [.36,.84,1.13])stairPart('北梯横台外栏杆',(ax+bx)/2,landingY+y,landingEdge-1.93,bx-ax,.055,.055,railMat);
  for(let i=1;i<12;i++)stairPart('北梯横台栏杆竖管',ax+(bx-ax)*i/12,landingY+.55,landingEdge-1.93,.038,1.12,.038,railMat);
  stairPart('北梯接院坪铺地',xBottom,.05,-113.125,wFlight,.18,1.14,mezMat);
  turn.userData.stair={upperX:xTop,lowerX:xBottom,midZ:landingEdge-.97,landingY,topY:stairTop,steps:[23,26]};
  batchStaticBoxes(turn);

  // 9 号片 56.8 秒显示两处顶棚为楼梯头，见 primary-links.js。

  // 1.mp4 25–28 秒。浅色马赛克檐带、金色间隔字、柱脚海报及临场绿色地胶。
  const strip=makeTex(1536,192,(g,w,h)=>{
    g.fillStyle='#e4d9cb';g.fillRect(0,0,w,h);
    g.fillStyle='#d1c0a6';g.fillRect(0,0,w,10);
    for(let j=0;j<12;j++){
      const x=j*128+27+6*Math.sin(j*4);
      const streak=g.createLinearGradient(x-12,0,x+19,0);
      streak.addColorStop(0,'rgba(122,67,34,0)');streak.addColorStop(.4,'rgba(149,85,43,.60)');streak.addColorStop(.49,'rgba(104,68,38,.71)');
      streak.addColorStop(.67,'rgba(172,97,46,.32)');streak.addColorStop(1,'rgba(152,97,54,0)');
      g.fillStyle=streak;g.fillRect(x-12,0,31,h*(j%3?.91:1));
    }
    g.strokeStyle='#9e8f80';g.lineWidth=1.05;
    g.beginPath();for(let x=0;x<=w;x+=12){g.moveTo(x,0);g.lineTo(x,h);}
    for(let y=0;y<=h;y+=12){g.moveTo(0,y);g.lineTo(w,y);}g.stroke();
    speckle(g,w,h,10600,.063,false);
  },[12,1]);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(d+4,9.09-underY),new THREE.MeshLambertMaterial({map:strip}));
  face.position.set(outerEdge+.104,(9.09+underY)/2,cz);face.rotation.y=Math.PI/2;face.name='风雨操场浅色砖檐';scene.add(face);
  const courtGrain=prepareSpeckle(14000,.065,true);
  const pavement=makeRecipe(320,4096,(g,tw,th)=>{
    g.fillStyle='#179462';g.fillRect(0,0,tw,th);
    g.save();g.translate(tw/2,th/2);g.scale(tw/7.68,th/153.6);
    g.strokeStyle='#dcecd6';g.lineWidth=.049;
    // 第 240 帧的三片白线分别落在 z 约 26、−11、−48 米的位置。
    for(const z of [-48.2,-11.3,25.93]){
      g.save();g.translate(.32,z+33);
      for(const dx of [3.05,2.59])g.strokeRect(-dx,-6.70,2*dx,13.40);
      for(const dy of [-5.94,-1.98,0,1.98,5.94]){
        g.beginPath();g.moveTo(-3.05,dy);g.lineTo(3.05,dy);g.stroke();
      }
      for(const s of [-1,1]){g.beginPath();g.moveTo(0,1.98*s);g.lineTo(0,6.7*s);g.stroke();}
      g.restore();
    }
    g.restore();courtGrain(g,tw,th);
  });
  const green=new THREE.Mesh(new THREE.PlaneGeometry(7.68,153.6),new THREE.MeshLambertMaterial({map:pavement}));
  green.rotation.x=-Math.PI/2;green.position.set(-48.98,.091,-33);green.name='风雨操场柱外绿色球带';scene.add(green);
  // 1.mp4 00:28，长边外露一段贴砖矮槛和不锈钢栏杆。出入口留空。
  const barrier=new THREE.Group();barrier.name='风雨操场绿色边场临跑道栏杆';scene.add(barrier);
  const steel=new THREE.MeshLambertMaterial({color:0x988e76});
  for(const [a,b] of [[-94,-63],[-58,-30],[-26,-3],[3,43.8]]){
    const x=-45.26,mid=(a+b)/2,length=b-a;
    campusBox(barrier,'边场沿线瓷砖挡沿',x,.303,mid,.22,.42,length,whiteMat2);
    for(const y of [.62,1.17,1.29])campusBox(barrier,'边场栏杆横向圆管',x,y,mid,.049,.047,length,steel);
    const spans=Math.ceil(length/3.08);
    for(let i=0;i<=spans*11;i++){
      const width=i%11===0?.075:.023;
      campusBox(barrier,'边场栏杆竖杆',x,.89,a+length*i/(spans*11),width,.80,width,steel);
    }
  }
  // 两处直道口和一处弯道口。顺着跑道白边逐截取样，垫坡平接柱外绿带。
  const lip=new THREE.MeshLambertMaterial({color:0xbdbab0});
  for(const [a,b] of [[-63,-58],[-30,-26],[-3,3]]){
    const points=[],faces=[],t=TRACK.RO+.095;
    for(let j=0;j<=18;j++){
      const z=a+(b-a)*j/18,dz=Math.max(Math.abs(z)-TRACK.L/2,0);
      const x=-Math.sqrt(t*t-dz*dz);
      points.push(x,.1703,z,-45.85,.091,z,x,-.044,z,-45.85,-.044,z);
      if(!j)continue;
      const i=j*4,k=i-4;
      faces.push(k,k+1,i,i,k+1,i+1,k+2,i+2,k+3,i+2,i+3,k+3,
        k,i,k+2,i,i+2,k+2,k+1,k+3,i+1,i+1,k+3,i+3);
      if(j===1)faces.push(0,2,1,1,2,3);
      if(j===18)faces.push(i,i+1,i+2,i+1,i+3,i+2);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,lip);m.name='大操场进风雨场门口坡石';barrier.add(m);
  }
  // 2022 运动会接力横移 797.6–801.8 秒。门楣右侧为风雨场，左侧为成绩墙。
  // 两条管线在楼梯转角以南向上折。背后的隐蔽管路、展板文字和端点不据此推断。
  // 公告栏前的浅色方砖沿白色外沿铺至侧廊。照跑道原来的折线接缝，往外缓落至门前地坪。
  // 视频可辨铺砖和相对高低。下方找坡和缝宽按两端现有标高估算。
  {
    const v=[],uv=[],ix=[],start=CAMPUS_PLAN.schoolPath.south,end=69.32;
    const rim=stadiumPts(TRACK.L,TRACK.RO+.12,128).map(p=>[-p.y,-p.x])
      .filter(([x,z])=>x<0&&z>0).sort((a,b)=>a[1]-b[1]);
    const rimAt=z=>{
      const i=rim.findIndex(p=>p[1]>=z),[a,u]=rim[i-1],[b,w]=rim[i];
      return a+(b-a)*(z-u)/(w-u);
    };
    const cuts=[start,start+.45,start+1.15,64.3,67.3,end,
      ...rim.map(p=>p[1]).filter(z=>z>start&&z<end)].sort((a,b)=>a-b);
    for(const z of cuts){
      const x=rimAt(z),f=THREE.MathUtils.clamp((z-start)/1.15,0,1);
      const outer=Math.max(x-3.87,-45.10-.73*f);
      const left=THREE.MathUtils.lerp(outer,x-1.42,THREE.MathUtils.smoothstep(z,64.3,end));
      const tail=1-THREE.MathUtils.smoothstep(z,67.3,end);
      const i=v.length/3;
      v.push(x+.002,.19215*tail-.022,z,left,.139-.161*f,z);
      uv.push(x/2.42,z/2.42,left/2.42,z/2.42);
      if(i)ix.push(i-2,i-1,i,i,i-1,i+1);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(ix);geo.computeVertexNormals();
    const brick=makeRecipe(384,384,(c,w,h)=>{
      c.fillStyle='#a69b8b';c.fillRect(0,0,w,h);
      const colors=['#c5b9a3','#c8bda9','#cbbfa9','#cbc1af','#c9bea7'];
      for(let j=0;j<8;j++)for(let k=0;k<8;k++){
        c.fillStyle=colors[(j*9+j*k+3*k)%5];c.fillRect(j*48+1,k*48+1,46,46);
      }
    },[1,1]);
    const cover=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:brick}));
    cover.name='公告棚下弧形方砖找坡';barrier.add(cover);
  }
  const shade=new THREE.MeshLambertMaterial({color:0xb7c8ca}),pipe=new THREE.MeshLambertMaterial({color:0xbebfbb});
  const joint=new THREE.MeshLambertMaterial({color:0xd2d4cc}),clips=new THREE.MeshLambertMaterial({color:0x656867});
  for(const m of [pipe,joint,shade,clips])m.userData.campusSurfaceHint='metal';
  const lowSheet=3.329,backX=-45.584,frontX=-43.989;
  const board=(n,x,y,z,w,h,d,m=steel)=>campusBox(barrier,n,x,y,z,w,h,d,m);
  const deco=(n,...a)=>{const o=board(n,...a);o.userData.noCollision=true;return o;};
  // 顶棚在外拐角收成缓弧，柱脚和横托共用同一条轴线。留出靠门楣的通道。
  const section=[[-46.046,3.341],[-44.382,3.341]];
  for(let i=1;i<=9;i++){
    const t=i*Math.PI/18;
    section.push([-44.382+.393*Math.sin(t),3.114+.227*Math.cos(t)]);
  }
  const edges=[...section,...section.slice().reverse().map(([x,y])=>[x-.015,y-.052])];
  const roofGeo=new THREE.ExtrudeGeometry(new THREE.Shape(edges.map(a=>new THREE.Vector2(...a))),
    {depth:15.08,bevelEnabled:false,steps:1});
  const smallRoof=new THREE.Mesh(roofGeo,shade);
  smallRoof.name='外梯旁小蓝棚';smallRoof.position.z=49.527;barrier.add(smallRoof);
  deco('成绩栏雨檐前口',frontX-.006,3.08,57.067,.053,.096,15.106,joint);
  deco('成绩栏背面横梁',backX,3.226,57.067,.093,.135,15.034,clips);
  for(const z of [49.72,53.885,58.05,62.215,64.436]){
    board('楼梯旁雨篷撑柱',backX,1.625,z,.092,3.29,.091);
    board('公告柱脚垫',backX,.055,z,.146,.143,.157,clips);
    deco('轻棚镀锌横托',-45.106,3.236,z,1.654,.096,.069,steel);
    campusBeam(barrier,'雨棚镀锌斜撑',[backX,2.974,z],[-44.87,3.221,z],.035,steel).userData.noCollision=true;
  }
  // 不生成名单和成绩。只留上方暗红标题带、浅色分格纸、包边、双排细横框。
  const page=new THREE.MeshLambertMaterial({map:makeRecipe(1280,448,(c,w,h)=>{
    c.fillStyle='#dcd8cc';c.fillRect(0,0,w,h);
    c.fillStyle='#8d4943';c.fillRect(0,4,w,7);c.fillRect(0,h-8,w,4);
    c.fillStyle='#a05a55';c.fillRect(269,27,742,8);
    for(let i=0;i<8;i++){
      c.fillStyle=i%2?'#e8e4d9':'#ebe7dc';c.fillRect(12+i*157,55,149,379);
      c.fillStyle='#b7b6a9';
      for(let j=0;j<3;j++)c.fillRect(17+i*157+48*j,62,1,361);
      for(let j=0;j<25;j++)c.fillRect(17+i*157,62+j*15,136,1);
    }
  })});
  page.polygonOffset=true;page.polygonOffsetFactor=-1;page.polygonOffsetUnits=-1;
  page.userData.campusSurfaceHint='paint';
  for(let i=0;i<3;i++){
    const z=51.8025+4.165*i;
    board('小路侧横向成绩栏',backX-.049,1.998,z,.037,1.421,4.049,clips);
    const card=new THREE.Mesh(new THREE.PlaneGeometry(3.947,1.313),page);
    card.position.set(backX+.039,2,z);card.rotation.y=Math.PI/2;card.name='成绩栏浅色分格纸';
    card.userData.noCollision=true;barrier.add(card);
    for(const s of [-1,1]){
      deco('成绩栏横框',backX+.047,1.998+s*.689,z,.069,.052,4.048,steel);
      deco('成绩栏竖框',backX+.047,1.998,z+1.992*s,.069,1.387,.063,steel);
      deco('公告板挂件',backX+.012,2.957,z+s*1.589,.045,.53,.037,steel);
    }
  }
  // 双管为独立圆截面。斜梯的上、下跑、转台和室外台阶仍沿原轴线。
  const pipeParts=[];
  const sleeve=new THREE.CylinderGeometry(1,1,1,20),axis=new THREE.Vector3(0,1,0);
  function tube(n,a,b,r,material){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),d=end.clone().sub(start);
    const o=new THREE.Mesh(sleeve,material);o.name=n;
    o.position.copy(start.add(end).multiplyScalar(.5));o.scale.set(r,d.length(),r);
    o.quaternion.setFromUnitVectors(axis,d.normalize());o.userData.noCollision=true;pipeParts.push(o);
  }
  const rise=5.013;
  for(let k=0;k<2;k++){
    const x=-45.67+k*.474,z=60.981+k*.714,y=3.655+k*.146,r=.163;
    // 两个四分圆用切向连续的弯头过渡，无折断的管口。俯看较远一根退进约半米。
    const elbow=(name,cy,side)=>{
      const o=new THREE.Mesh(new THREE.TorusGeometry(.283,r,14,20,Math.PI*.5),joint);
      o.name=name;o.position.set(x,cy,z+side*.283);
      o.rotation.y=side*Math.PI/2;
      if(side<0)o.rotation.z=-Math.PI*.5;
      o.userData.noCollision=true;barrier.add(o);
    };
    tube('棚上白色长管',[x,y,49.027+k*.411],[x,y,z-.283],r,pipe);
    elbow('棚上保温管下弯头',y+.283,-1);
    tube('棚外竖直短管',[x,y+.283,z],[x,rise-.283,z],r,pipe);
    elbow('棚上保温管上弯头',rise-.283,1);
    tube('平廊檐上白管',[x,rise,z+.283],[x,rise,72.391],r,pipe);
    tube('棚上管线向内收口',[x,y,49.043+k*.411],[-46.759,y,49.043+k*.411],r,pipe);
    tube('平廊管线向内收口',[x,rise,72.356],[-46.232,rise,72.356],r,pipe);
    for(const t of [49.532,51.431,54.497,57.546,z-.465])
      tube('雨棚白管接缝',[x,y,t-.026],[x,y,t+.026],r+.013,joint);
    for(const t of [z+.437,64.375,67.395,70.415,72.223])
      tube('平廊管卡',[x,rise,t-.036],[x,rise,t+.036],r+.015,clips);
    for(const t of [y+.344,rise-.344])
      tube('保温管竖向接箍',[x,t-.044,z],[x,t+.044,z],r+.014,joint);
    for(const t of [49.793,51.997,54.279,56.552,58.831,60.247]){
      const h=y-r-lowSheet;
      deco('檐上短管墩',x,lowSheet+h*.5,t,.115,h+.015,.091,clips);
    }
  }
  // 外梯侧沿延续至平廊。高管托架落在横梁上，预留两根竖管之间的错口。
  board('高管下贴面横梁',-45.609,4.522,67.739,1.059,.394,10.168,whiteMat2);
  for(const z of [63.021,67.395,72.189]){
    board('高管侧廊白垛',-45.874,2.155,z,.242,4.381,.264,whiteMat2);
    deco('横梁上短托',-45.509,4.779,z,.968,.149,.162,clips);
  }
  for(const m of [pipe,joint,clips]){
    const parts=pipeParts.filter(o=>o.material===m);
    const set=new THREE.InstancedMesh(sleeve,m,parts.length);
    set.name='雨棚外双管与管箍';set.userData.noCollision=true;
    set.userData.parts=parts.map((o,i)=>{
      o.updateMatrix();set.setMatrixAt(i,o.matrix);return {name:o.name,noCollision:true};
    });
    set.instanceMatrix.needsUpdate=true;barrier.add(set);
  }
  batchStaticBoxes(barrier);
  const words=Array.from('健全人格');
  words.forEach((ch,i)=>{
    const tex=makeTex(160,160,(c,w,h)=>{
      c.textAlign='center';c.textBaseline='middle';c.font='bold 140px KaiTi,Microsoft YaHei';
      c.fillStyle='#483727';c.fillText(ch,w/2+6,h/2+7);
      const gold=c.createLinearGradient(0,15,76,135);
      gold.addColorStop(0,'#d9b46a');gold.addColorStop(.45,'#655023');gold.addColorStop(.7,'#987438');gold.addColorStop(1,'#544923');
      c.fillStyle=gold;c.fillText(ch,w/2,h/2);
    });
    const letter=new THREE.Mesh(new THREE.PlaneGeometry(1.43,1.36),new THREE.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false}));
    letter.position.set(outerEdge+.158,8.10,33.46-7.63*i);letter.rotation.y=Math.PI/2;
    letter.name='风雨操场檐面金色题字示意';scene.add(letter);
  });

}

// ---------- src/scene/junior-school.js ----------
/* 高一楼实拍：西侧白楼柱廊、红白外廊、分层水泥院坪与带棚连接楼梯。 */
const JUNIOR_SCHOOL={base:2.6,floorH:3.6,floors:6,x0:-38,x1:62,backZ:-139,wallZ:-121,galleryZ:-118,
  mottoX:-32,lowerCourtY:.14,upperCourtY:2.6,
  stair:{x0:-30.72,x1:-23.85,z:-110,width:3.6,steps:18}};

function juniorConcreteTexture(width,depth,seed=2719) {
  return makeRecipe(1024,1024,(g,w,h)=>{
    let state=seed;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
    const image=g.createImageData(w,h);
    for(let i=0;i<w*h;i++){const value=(rand()-.5)*18;image.data[i*4]=177+value;image.data[i*4+1]=171+value;image.data[i*4+2]=153+value;image.data[i*4+3]=255;}
    g.putImageData(image,0,0);
    if(seed===91){
      for(let j=0;j<760;j++){
        const x=rand()*w,y=rand()*h,r=7+rand()*79;
        const g0=g.createRadialGradient(x,y,0,x,y,r);
        g0.addColorStop(0,j%4?'rgba(83,72,53,.22)':'rgba(236,230,216,.4)');
        g0.addColorStop(1,'rgba(133,121,100,0)');g.fillStyle=g0;g.fillRect(x-r,y-r,2*r,2*r);
      }
    }
    for(let i=0;i<90;i++){
      g.fillStyle=i%3?'rgba(91,87,68,.045)':'rgba(218,214,194,.13)';g.beginPath();
      g.ellipse(rand()*w,rand()*h,15+rand()*130,8+rand()*65,rand()*6.28,0,6.283);g.fill();
    }
    g.strokeStyle='rgba(94,92,78,.25)';g.lineWidth=1.2;
    for(let x=0;x<=width;x+=6){g.beginPath();g.moveTo(x/width*w,0);g.lineTo(x/width*w,h);g.stroke();}
    for(let z=0;z<=depth;z+=6){g.beginPath();g.moveTo(0,z/depth*h);g.lineTo(w,z/depth*h);g.stroke();}
    for(let i=0;i<13;i++){
      let x=rand()*w,y=rand()*h;g.strokeStyle='rgba(73,73,64,.28)';g.lineWidth=.7;g.beginPath();g.moveTo(x,y);
      for(let j=0;j<5;j++){x+=(rand()-.5)*60;y+=15+rand()*30;g.lineTo(x,y);}g.stroke();
    }
    if(seed===91){
      // Larger worn patches and faded paint in the photographed bare concrete court.
      for(let i=0;i<20;i++){
        const cx=w*(.14+rand()*.72),cy=h*(.18+rand()*.66),rx=24+rand()*60,ry=12+rand()*40;
        g.beginPath();for(let j=0;j<20;j++){const a=j/20*Math.PI*2,r=.65+rand()*.40,x=cx+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r;if(j)g.lineTo(x,y);else g.moveTo(x,y);}g.closePath();
        g.fillStyle=i%2?'rgba(215,211,188,.35)':'rgba(116,106,83,.17)';g.fill();g.strokeStyle='rgba(193,187,163,.30)';g.lineWidth=2;g.stroke();
      }
      const sx=seed===91&&width<40?-38:-88,sz=width<40?-108:-113;
      const px=x=>(x-sx)/width*w,pz=z=>(z-sz)/depth*h;
      g.strokeStyle='rgba(231,229,205,.30)';g.lineWidth=2.25;g.setLineDash([10,6,3,9]);
      g.strokeRect(px(-35.23),pz(-99),4.9/width*w,5.5/depth*h);
      g.beginPath();g.ellipse(px(-32.78),pz(-93.5),2.3/width*w,2.3/depth*h,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
    }
  });
}

function juniorWindowTexture(rows,cols,upper=false,shadedGallery=false) {
  return makeRecipe(1024,1024,(g,w,h)=>{
    g.fillStyle=shadedGallery?'#b9bdb6':'#e6e9e3';g.fillRect(0,0,w,h);
    for(let row=0;row<rows;row++){
      const fh=h/rows,fy=row*fh;
      if(shadedGallery){
        const sg=g.createLinearGradient(0,fy,0,fy+fh);
        sg.addColorStop(0,'rgba(22,30,30,0.52)');
        sg.addColorStop(0.45,'rgba(36,46,45,0.28)');
        sg.addColorStop(1,'rgba(48,56,54,0.12)');
        g.fillStyle=sg;g.fillRect(0,fy,w,fh);
      }
      for(let col=0;col<cols;col++){
        const cw=w/cols,x=(col+.18)*cw,y=fy+.20*fh,ww=cw*(upper&&col%3===1?.34:.64),hh=fh*.56;
        g.fillStyle=shadedGallery?((row+col)%3===0?'#223133':'#1a2628'):((row+col)%4===0?'#3b4f52':'#293b3e');
        g.fillRect(x,y,ww,hh);
        if(!shadedGallery){
          // 1 号片 00:52。低楼的宽窗有浅色帘布，高层窄窗有深浅不同的上亮。
          const sign=((col*7+row*5)%4)<2;
          const extent=rows===3?.38+.47*Math.abs(Math.sin(col+2.13*row)):.15+.23*Math.sin(col*1.7+row*.9);
          if(extent>.1){
            const sx=sign?x:x+ww*(1-extent);
            const grad=g.createLinearGradient(0,y,0,y+hh);
            grad.addColorStop(0,'rgba(119,141,133,.29)');grad.addColorStop(1,'rgba(209,203,181,.71)');
            g.fillStyle=grad;g.fillRect(sx,y+hh*.25,ww*extent,hh*.74);
            g.fillStyle='rgba(45,46,42,.28)';
            for(let a=sx+1;a<sx+ww*extent-1;a+=5)g.fillRect(a,y+hh*.25,1,hh*.74);
          }
          g.fillStyle='rgba(132,161,165,.32)';g.fillRect(x,y,ww,hh*.24);
          g.fillStyle='rgba(34,42,39,.35)';g.fillRect(x,y,ww,hh*.074);
          g.strokeStyle='rgba(91,96,95,.42)';g.lineWidth=4;g.strokeRect(x,y,ww,hh);
        }
        g.strokeStyle=shadedGallery?'#b8c0ba':'#d8e0d6';g.lineWidth=2.2;g.strokeRect(x,y,ww,hh);
        for(let k=1;k<4;k++){const bx=x+k*ww/4;g.beginPath();g.moveTo(bx,y);g.lineTo(bx,y+hh);g.stroke();}
        g.beginPath();g.moveTo(x,y+hh*.24);g.lineTo(x+ww,y+hh*.24);g.stroke();
        if(shadedGallery&&col%2===0){
          g.fillStyle='#3c2820';g.fillRect(col*cw+2,fy+fh*.22,cw*.13,fh*.76);
        }
        g.fillStyle=shadedGallery?'#cfd2ca':'#f0f0e6';g.fillRect(x-2,y+hh,ww+4,3);
      }
      g.fillStyle='#aeb5ad';g.fillRect(0,fy+fh-2,w,2);
    }
  });
}

function juniorRail(group,name,a,b,baseY,height=1.05) {
  const metal=new THREE.MeshLambertMaterial({color:0xb7c0b7});
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(const h of [.15,.55,height])campusBeam(group,name,[a[0],baseY+h,a[1]],[b[0],baseY+h,b[1]],.055,metal);
  const count=Math.ceil(length/.8);
  for(let i=0;i<=count;i++){
    const t=i/count;campusBox(group,name+'竖杆',a[0]+(b[0]-a[0])*t,baseY+height/2,a[1]+(b[1]-a[1])*t,.045,height,.045,metal);
  }
}

function buildJuniorGrounds() {
  const J=JUNIOR_SCHOOL,group=new THREE.Group();group.name='高一楼下分层水泥场地';group.userData.levels={lower:J.lowerCourtY,upper:J.upperCourtY};juniorSite.add(group);
  const slab=new THREE.MeshLambertMaterial({color:0xb9b6aa}),white=new THREE.MeshLambertMaterial({color:0xd7dbcf});
  function rectangle(name,x0,x1,z0,z1,y,material){
    const floor=campusBox(group,name,(x0+x1)/2,y/2,(z0+z1)/2,x1-x0,y,z1-z0,slab);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),material);mesh.rotation.x=-Math.PI/2;mesh.position.set((x0+x1)/2,y+.005,(z0+z1)/2);mesh.name=name+'磨损面层';group.add(mesh);return floor;
  }
  const lowMat=new THREE.MeshLambertMaterial({map:juniorConcreteTexture(50,31,91),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  rectangle('白楼前低位水泥篮球场',-88,-38,-113,-82,J.lowerCourtY,lowMat);
  const topMat=new THREE.MeshLambertMaterial({map:juniorConcreteTexture(108,38,74)});
  // The notch is real geometry; its retaining wall must not close the covered stair flight.
  rectangle('高一楼前保留后侧连通院坪',-38,70,-121,-116,2.6,topMat);
  rectangle('带棚楼梯上端连通走道',J.stair.x1,JUNIOR_PLATFORM.canopy.x0,-116,-108,2.6,topMat);
  rectangle('带棚楼梯北侧接廊',-38,J.stair.x1,-116,-112,2.6,topMat);
  rectangle('高一柱廊东端接楼梯的低院',-38,J.stair.x0,-112,-108,J.lowerCourtY,lowMat);
  const nearLow=lowMat.clone();nearLow.map=juniorConcreteTexture(36,29,91);
  rectangle('高一西侧下沉水泥院坪',-38,-2,-108,-79,J.lowerCourtY,nearLow);
  buildJuniorSatellitePlatform(group,slab,white);
  const stairMat=new THREE.MeshLambertMaterial({color:0xb1b4a9});
  const stairs=new THREE.Group();stairs.name='高一楼下带棚高差连接楼梯';stairs.userData.stair={...J.stair,lower:J.lowerCourtY,upper:J.upperCourtY};group.add(stairs);
  const A=J.stair,run=(A.x1-A.x0)/A.steps,rise=(J.upperCourtY-J.lowerCourtY)/A.steps;
  for(let i=0;i<A.steps;i++){
    const top=J.lowerCourtY+(i+1)*rise;
    campusBox(stairs,'高一楼下有顶通道实体踏步',A.x0+(i+.5)*run,(top+J.lowerCourtY)/2,A.z,run,top-J.lowerCourtY,A.width,stairMat);
  }
  // 1.mp4 第 1530、1568、1582 帧。下跑为白色实腹斜墙，转角上方是加厚的混凝土挑檐。
  // 上层铁皮棚在平台入口接入，跨越梯顶和走道，中间保留通往外廊的开口。
  const metal=new THREE.MeshLambertMaterial({color:0x909f99});
  const post=new THREE.MeshLambertMaterial({color:0x874338});
  const crest=new THREE.MeshLambertMaterial({color:0xd5cfb9});
  const lowerEdge=A.z+A.width/2+.045,upperEdge=A.z+2;
  const parapetShape=new THREE.Shape([
    [A.x0,.14],[A.x1,.14],[A.x1,J.upperCourtY+.69],[A.x0,J.lowerCourtY+.69]
  ].map(([x,y])=>new THREE.Vector2(x,y)));
  const parapet=new THREE.Mesh(new THREE.ExtrudeGeometry(parapetShape,{depth:.24,bevelEnabled:false}),white);
  parapet.position.z=lowerEdge-.12;parapet.name='高一连廊下跑三角白色侧墙';stairs.add(parapet);
  for(const s of [-1,1]){
    const z=A.z+s*1.85;
    for(const h of [.70,.993])campusBeam(stairs,'连接楼梯斜扶手',[A.x0,J.lowerCourtY+h,z],[A.x1,J.upperCourtY+h,z],.068,h>.9?metal:crest);
    for(let i=0;i<=9;i++){
      const t=i/9;campusBox(stairs,'连接楼梯竖向栏杆',A.x0+(A.x1-A.x0)*t,J.lowerCourtY+(J.upperCourtY-J.lowerCourtY)*t+.50,z,.053,1,.053,metal);
    }
  }
  const ridgeX=A.x1,x1=JUNIOR_PLATFORM.canopy.x0,landing=J.upperCourtY;
  const roofRise=(a,y0,b,y1)=>{
    const midX=(a+b)/2,midY=(y0+y1)/2,len=Math.hypot(b-a,y1-y0),tilt=Math.atan2(y1-y0,b-a);
    const plate=campusBox(stairs,'高一题字墙前连通顶板',midX,midY,A.z,len+.022,.23,4.32,campusRoofFinish('mid'));
    plate.rotation.z=tilt;
    for(const z of [A.z-2.15,A.z+2.15]){
      const eave=campusBox(stairs,'高一斜廊白色厚檐',midX,midY-.22,z,len+.055,.80,.20,white);eave.rotation.z=tilt;
      campusBeam(stairs,'斜廊白色挡水上沿',[a,y0+.18,z],[b,y1+.18,z],.083,crest);
    }
  };
  // 前段沿用白楼檐口，接高段在柱廊东端。
  roofRise(A.x0,4.17,ridgeX,5.86);
  roofRise(ridgeX,5.86,x1,5.36);
  for(const z of [A.z-1.97,A.z+1.97]){
    campusBox(stairs,'雨棚转角细红柱',ridgeX,(landing+5.71)/2,z,.18,5.71-landing,.17,post);
    campusBox(stairs,'下跑接白楼方柱',A.x0,2.08,z,.28,3.94,.32,white);
  }
  campusBox(stairs,'转角平台临院矮墙',(A.x1+x1)/2,landing+.32,upperEdge,x1-A.x1,.64,.22,white);
  for(const y of [.68,.99])campusBox(stairs,'转角平台上沿扶手',(A.x1+x1)/2,landing+y,upperEdge,x1-A.x1,.069,.064,y>.9?metal:crest);
  for(let i=0;i<=7;i++)campusBox(stairs,'转角平台短立管',A.x1+(x1-A.x1)*i/7,landing+.828,upperEdge,.057,.36,.057,metal);
  juniorRail(group,'后侧连通走道侧护栏',[-21.8,-115.8],[-21.8,-111.97],J.upperCourtY);
  juniorRail(group,'院坪高差分隔北护栏',[-38,-120],[-38,-112.1],J.upperCourtY);
  const hedgeMat=new THREE.MeshLambertMaterial({color:0x557343,flatShading:true});
  // 登高处的整片白墙
  for(const z of [-109.7,-111.53])campusBox(stairs,'转角平台边沿下托小柱',x1-.13,landing/2,z,.24,landing,.24,white);
  // 花池顺着折角平台外缘，保留下沉院坪的整片水泥球场。
  const border=juniorPlatformOutline(),corner=border[0],end=border.at(-1);
  const planterX=z=>corner[0]+(end[0]-corner[0])*(z-corner[1])/(end[1]-corner[1])-1.03;
  const z0=-103.08,z1=-80.11;
  const planter=campusBox(group,'场地分隔狭长花池',planterX((z0+z1)*.5),.31,(z0+z1)*.5,1.45,.34,z1-z0,white);
  planter.rotation.y=Math.atan((end[0]-corner[0])/(end[1]-corner[1]));
  for(let i=0;i<18;i++){
    const z=z0+.63+i*1.28;
    const hedge=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),hedgeMat);hedge.scale.set(.74,.68,.94);hedge.position.set(planterX(z),.89,z);hedge.name='院坪边沿低绿篱';group.add(hedge);
  }
  campusBox(group,'高一院坪黑色排水槽',-69.3,.153,-94.9,.14,.015,26.7,new THREE.MeshLambertMaterial({color:0x574d40}));
  // A single pale turquoise basketball stand on the lower concrete court.
  const hoop=new THREE.Group();hoop.name='高一楼下浅蓝篮球架';hoop.position.set(-32.78,J.lowerCourtY,-100.85);hoop.rotation.y=-1.18;group.add(hoop);
  const blue=new THREE.MeshLambertMaterial({color:0x478994}),red=new THREE.MeshLambertMaterial({color:0xa55f48});
  campusBox(hoop,'篮球架浅蓝色立柱',0,1.8,0,.18,3.6,.18,blue);
  campusBeam(hoop,'篮球架前伸支臂',[0,2.65,0],[0,3.35,1.5],.12,blue);
  const acrylic=new THREE.MeshLambertMaterial({color:0x79a3a0,opacity:.37,transparent:true,depthWrite:false});
  campusBox(hoop,'水泥场篮球架背板',0,3.35,1.6,1.8,1.06,.054,acrylic);
  for(const s of [-1,1]){
    campusBox(hoop,'高一篮板竖边',s*.89,3.35,1.60,.036,1.07,.052,blue);
    campusBox(hoop,'高一篮板横边',0,3.35+s*.519,1.60,1.80,.039,.052,blue);
    campusBeam(hoop,'高一篮板斜撑',[0,3.4,0],[s*.68,3.73,1.56],.04,blue);
  }
  const square=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.3,3.05,1.65),new THREE.Vector3(.3,3.05,1.65),new THREE.Vector3(.3,3.5,1.65),new THREE.Vector3(-.3,3.5,1.65)]),new THREE.LineBasicMaterial({color:0x5e8d86}));hoop.add(square);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.23,.025,6,16),red);rim.rotation.x=Math.PI/2;rim.position.set(0,3.02,1.98);hoop.add(rim);
  campusBox(hoop,'篮球架水泥基座',0,.09,0,.85,.18,1.15,slab);
  const drainMat=new THREE.MeshLambertMaterial({color:0x62695e});
  for(const [x,z] of [[-46,-102],[-29,-103.8],[-26.8,-105.02],[-74,-109]]){
    campusBox(group,'水泥院坪矩形排水口',x,J.lowerCourtY+.011,z,.7,.02,.42,drainMat);
    for(let i=0;i<6;i++)campusBox(group,'排水口金属篦条',x-.30+i*.12,J.lowerCourtY+.027,z,.025,.015,.39,white);
  }
  batchStaticBoxes(stairs);batchStaticBoxes(hoop);batchStaticBoxes(group);
}

function buildJuniorSchool() {
  const J=JUNIOR_SCHOOL,group=new THREE.Group();group.name='高一楼实拍红白教学楼';juniorSite.add(group);
  const white=new THREE.MeshLambertMaterial({color:0xe9ece5}),gray=new THREE.MeshLambertMaterial({color:0xa8afa5}),dark=new THREE.MeshLambertMaterial({color:0x3d504d}),metal=new THREE.MeshLambertMaterial({color:0xbfc7bd});
  const brickTex=makeTex(256,128,(g,w,h)=>{g.fillStyle='#823334';g.fillRect(0,0,w,h);g.strokeStyle='#9e5d50';g.lineWidth=1;for(let y=0;y<h;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/16%2)*16;x<w;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+16);g.stroke();}}},[3,1]);
  const brick=new THREE.MeshLambertMaterial({map:brickTex});
  const tileTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#993026';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){
      const gr=g.createLinearGradient(x,0,x+16,0);
      gr.addColorStop(0,'#762419');gr.addColorStop(0.48,'#d1573e');gr.addColorStop(1,'#6e2117');
      g.fillStyle=gr;g.fillRect(x,0,16,h);
    }
    for(let y=0;y<h;y+=32){g.fillStyle='rgba(58,16,10,0.45)';g.fillRect(0,y+29,w,3);}
  },[4,1]);
  const tile=new THREE.MeshLambertMaterial({map:tileTex});
  classroomPlates(group,'高一楼六层教室主体',classroomRect(-26,J.x1,J.backZ,J.wallZ),J.base,J.floorH,J.floors);
  // 题字墙后的梯间独立收口，不横穿相邻教室。
  campusBox(group,'高一西梯后侧围护',-32,13.4,-133.4,12,21.6,11.2,white);
  // Keep a real 3-metre gallery between the classroom wall and the red parapets.
  campusBox(group,'高一楼西端红砖楼梯核心',-32,13.4,-122.9,12,21.6,9.8,brick);
  const floorX0=-25.8,floorX1=62,frontZ=-117.7;
  for(let f=0;f<J.floors;f++){
    const y=J.base+f*J.floorH;
    campusBox(group,'高一楼逐层外廊楼板',(floorX0+floorX1)/2,y-.1,-119.35,floorX1-floorX0,.2,3.3,white);
    // 栏板、压顶和细扶手共用开口。保留西端原白棚通道及所有承重柱。
    const {x,width}=JUNIOR_PLATFORM.link;
    const spans=f===0?[[floorX0,-24.6],[-21.8,13.65],[18,floorX1]]:
      f===1?[[floorX0,x-width/2],[x+width/2,floorX1]]:[[floorX0,floorX1]];
    for(const [a,b] of spans){
      campusBox(group,'高一楼红砖外廊栏板',(a+b)/2,y+.47,frontZ,b-a,.83,.18,brick);
      campusBox(group,'外廊白色栏板压顶',(a+b)/2,y+.93,frontZ,b-a,.10,.24,white);
      campusBox(group,'外廊细金属扶手',(a+b)/2,y+1.07,frontZ,b-a,.045,.045,metal);
    }
  }
  for(let x=-25.5;x<=62;x+=4.35){
    campusBox(group,'高一楼连续白色廊柱',x,13.4,frontZ,.34,21.6,.38,white);
    campusBox(group,'外廊底层方柱基座',x,2.78,frontZ,.49,.36,.49,white);
    campusBox(group,'高一楼屋檐柱头',x,24.05,frontZ,.68,.22,.64,white);
  }
  campusBox(group,'高一楼白色平屋檐',12,24.38,-129,101,.35,22.7,white);
  campusGable(group,'高一楼中央层叠红瓦坡顶',-16,-127.2,20,15.2,24.6,1.8,tile);
  campusBox(group,'题字墙上方挑高屋顶',-32,25.25,-127.2,9,2.1,16,white);
  campusBox(group,'题字墙上方深色通风口',-32,25.25,-119.14,5.8,.72,.04,dark);
  campusGable(group,'高一楼题字墙上方红瓦坡顶',-32,-127.2,9.4,17.2,26.3,1.6,tile);
  // 两张操场实拍都能辨认东侧窄红砖梯塔及高出长檐的小红瓦顶。
  campusBox(group,'高一楼东段红砖窄梯塔',45,13.4,-117.50,4.6,21.6,.24,brick);
  for(const x of [42.55,47.45])campusBox(group,'高一楼东段梯塔白色立边',x,13.4,-117.31,.24,21.6,.18,white);
  for(let f=0;f<J.floors;f++){
    const y=J.base+f*J.floorH;
    campusBox(group,'高一楼东段梯塔白色腰线',45,y+.10,-117.29,5.1,.18,.22,white);
    if(f===5)campusBox(group,'高一楼东段梯塔顶层小窗',45,y+2.1,-117.35,1.15,.9,.045,dark);
  }
  campusBox(group,'高一楼东段梯塔挑高小屋',45,25.15,-122.4,5,1.5,8.4,white);
  campusGable(group,'高一楼东段梯塔红瓦小顶',45,-122.4,6,9,25.9,1.4,tile);
  // 1.mp4 00:50，挑檐坐在栏板外。内缘止于栏板，不能横贯六楼门前的走廊。
  const eave=campusBox(group,'高一楼外廊长条红瓦挑檐',18,20.778,-117.13,89,.28,1.22,tile);eave.rotation.x=-.43;
  campusBox(group,'红瓦挑檐白色下沿',18,20.68,-116.7,89,.20,.42,white);
  const deckRoof=campusRoofFinish('mid');
  campusBox(group,'高一楼浅灰设备屋面',12,24.58,-130.1,99,.08,18,deckRoof);
  for(const x of [-37.8,61.7])campusBox(group,'高一侧屋面女儿墙',x,24.89,-129,.25,.76,21.2,white);
  campusBox(group,'高一北檐浅色女儿墙',12,24.9,-139.1,100,.68,.27,white);
  const motto='怀德从善博文知新';
  const mottoTex=makeTex(384,1536,(g,w,h)=>{
    g.fillStyle='#e5e0ce';g.fillRect(0,0,w,h);g.strokeStyle='#b8b6a6';g.lineWidth=5;g.strokeRect(12,12,w-24,h-24);
    g.fillStyle='#514d3a';g.font='bold 147px KaiTi, Microsoft YaHei, serif';g.textAlign='center';g.textBaseline='middle';
    Array.from(motto).forEach((char,i)=>g.fillText(char,w/2,130+i*175));
  });
  const mottoPanel=new THREE.Mesh(new THREE.PlaneGeometry(6.58,15.65),filmSurface('juniorMotto',mottoTex));mottoPanel.position.set(-31.85,12.35,-117.58);mottoPanel.name='高一楼怀德从善博文知新题字墙';mottoPanel.userData.photoText=motto;group.add(mottoPanel);
  for(const x of [-35.23,-28.47])campusBox(group,'题字墙白色立边',x,12.36,-117.67,.22,15.91,.28,white);
  // 1 号片 00:50–52，题字石板两侧各一列窄窗，整面梯间顶部为三扇竖长窗。
  for(const s of [-1,1]){
    const x=-31.85+s*4.03;
    campusBox(group,'题字墙外侧白瓷砖竖带',x,12.36,-117.91,1.4,16.05,.19,white);
    for(let i=0;i<5;i++){
      const y=5.98+3.17*i;
      campusBox(group,'题字墙旁深色窄窗',x,y,-117.797,1.02,2.83,.088,dark);
      campusBox(group,'题字墙窄窗立梃',x,y,-117.73,.053,2.83,.045,metal);
      for(const dy of [-.18,.81])campusBox(group,'题字墙窄窗横框',x,y+dy,-117.731,1.03,.051,.054,metal);
    }
    campusBox(group,'高一梯间贴墙白边',-32+s*5.13,13.52,-117.927,1.93,21.62,.196,white);
  }
  for(const x of [-34.16,-32,-29.84]){
    campusBox(group,'题字墙上方三扇气窗',x,21.96,-117.918,1.26,2.20,.23,dark);
    campusBox(group,'题字墙顶窗横格',x,21.96,-117.778,1.29,.065,.072,metal);
  }
  for(const y of [4.45,20.31])campusBox(group,'题字墙上下白色叠檐',-31.85,y,-117.76,7.12,.24,.46,white);
  function plaque(name,text,w,h,x,y,z,background,color,font){
    const texture=makeTex(Math.max(512,Math.min(4096,Math.round(w/h*128))),128,(g,tw,th)=>{g.fillStyle=background;g.fillRect(0,0,tw,th);g.strokeStyle='#e3e9d9';g.lineWidth=5;g.strokeRect(5,5,tw-10,th-10);g.fillStyle=color;g.font='bold '+font+'px Microsoft YaHei, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,tw/2,th/2);});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:texture}));mesh.position.set(x,y,z);mesh.name=name;mesh.userData.photoText=text;group.add(mesh);
  }
  plaque('高一教学楼蓝色楼名牌','高一教学楼',4.22,.95,-17.81,17.46,-117.44,'#175f9a','#ffffff',104);
  // 1 号片 00:49.8–52，镜头只覆盖横幅开头。无法识读的后半幅不补字。
  const bannerTex=makeTex(640,42,(c,w,h)=>{c.fillStyle='#ad2030';c.fillRect(0,0,w,h);});
  const firstClause=new THREE.Mesh(new THREE.PlaneGeometry(25.3,1.24),filmSurface('juniorBanner',bannerTex));
  firstClause.name='高一楼外廊红底黄字横幅';firstClause.position.set(-5.48,13.85,-117.24);group.add(firstClause);

  const west=new THREE.Group();west.name='高一楼西侧白楼底层柱廊';group.add(west);
  const windowBand=(rows,cols,upper=false)=>new THREE.MeshLambertMaterial({map:juniorWindowTexture(rows,cols,upper)});
  // 直接把各立面的窗阵赋给墙体，解决远景窗墙与底层贴面深度冲突。
  // 1 号视频 00:50–52，低三层宽窗，向上转为宽窄交替的竖向窗列。
  const podiumTop=15.68;
  const lower=campusBox(west,'白楼下部三层宽窗楼体',-63,(4.25+podiumTop)/2,-122.5,50,podiumTop-4.25,19,
    [windowBand(3,4),windowBand(3,5),white,white,windowBand(3,11),windowBand(3,11)]);
  const h=CAMPUS_PLAN.westTower.roof;
  const upper=campusBox(west,'白楼上部高层主体',-63.5,(h+podiumTop)/2,-122,49,h-podiumTop,18,
    [windowBand(10,4),windowBand(10,5),white,white,windowBand(10,10,true),windowBand(10,11)]);
  lower.userData.windowRows=3;upper.userData.windowRows=10;
  const westRoof=campusRoofFinish('mid');
  for(let x=-86.4;x< -40;x+=7.7){
    for(const dx of [-.2,.21])campusBox(west,'白楼下层窗间贴面竖线',x+dx,(4.25+podiumTop)/2,-112.899,.094,podiumTop-4.25,.25,white);
  }
  const sill=campusRoofFinish('dark');
  for(let j=0;j<10;j++){
    const x=-85.6+j*4.87;
    campusBox(west,'白楼窗下小滴水沿',x,podiumTop+.27,-112.854,3.3,.10,.34,gray);
    for(let i=0;i<10;i++)campusBox(west,'白楼上层小透气孔',x-1.68,podiumTop+1.78+i*(h-podiumTop)/10,-112.93,.145,.151,.10,sill);
  }
  campusBox(west,'西侧白楼浅色平屋面',-63.5,h+.05,-122,49.5,.22,18.5,westRoof);
  campusBox(west,'西侧白楼屋顶浅色叠檐',-63.5,h+.35,-112.9,49.7,.30,.46,white);
  // 1.jpg 顶层开廊和 1 号视频 00:54–60 所见的两级设备屋面。
  for(let k=0;k<=7;k++)campusBox(west,'白楼顶层开廊柱',-73+k*4.75,h+1.38,-114.4,.44,2.59,.42,white);
  campusBox(west,'白楼顶层开廊遮板',-56.4,h+2.72,-116.9,34.12,.26,5.9,white);
  campusBox(west,'白楼顶层内墙',-56.4,h+1.39,-119.7,33.6,2.63,.2,gray);
  campusBox(west,'白楼层间浅色腰线',-63,podiumTop,-112.8,50,.20,.20,white);
  const floorY=J.lowerCourtY;
  campusBox(west,'白楼底层柱廊地面',-63,floorY-.10,-113.1,50,.20,7.8,gray);
  campusBox(west,'白楼首层后墙',-63,2.1,-116.8,50,3.92,.25,dark);
  campusBox(west,'白楼通长柱廊平檐',-63,4.13,-111.8,50.5,.24,4.9,white);
  for(let x=-87.5;x<=-42;x+=4.9){
    campusBox(west,'白楼首层通透方柱',x,2.1,-110.05,.52,3.92,.55,white);
    campusBox(west,'白楼方柱浅色柱脚',x,.28,-110.05,.68,.28,.70,white);
  }
  // 白楼檐口延伸到题字墙正前方。最后两格灰褐色托盘的末端紧接带棚梯。
  const lipX=J.stair.x0,baseX=-37.8;
  campusBox(west,'带棚楼梯接白楼东端加宽挑檐',(baseX+lipX)/2,4.11,-111.95,lipX-baseX,.29,7.21,white);
  campusBox(west,'接梯开间白色外沿',(baseX+lipX)/2,4.11,-108.3,lipX-baseX,.54,.24,white);
  for(let i=0;i<=2;i++){
    const x=baseX+i*(lipX-baseX)/2;
    campusBox(west,'接梯开间横肋',x,4.31,-111.95,.18,.22,7.29,white);
    if(i<2)campusBox(west,'接梯开间浅褐透水面',x+(lipX-baseX)/4,4.272,-111.95,(lipX-baseX)/2-.20,.027,6.94,campusRoofFinish());
  }
  campusBox(west,'白楼末端方柱',-37.4,2.05,-108.39,.52,4.1,.56,white);
  // 低院后墙在檐下退入，避免明亮的整面灰底。
  const recess=new THREE.MeshLambertMaterial({color:0x415050});
  campusBox(west,'柱廊深处灰色凹间',-34.47,1.38,-111.97,6.97,2.46,.042,recess);
  const posterTex=makeTex(256,512,(g,w,h)=>{
    g.fillStyle='#e6e9dc';g.fillRect(0,0,w,h);g.fillStyle='#5984a0';g.fillRect(14,14,w-28,59);g.fillStyle='#835956';
    for(let y=110;y<424;y+=38)g.fillRect(26,y,w-51,7);
  });
  const display=new THREE.MeshLambertMaterial({map:posterTex});
  for(const x of [-77.7,-63,-48.3]){
    campusBox(west,'白楼柱廊宽柱',x,2.11,-110.03,2.08,3.94,.76,white);
    const poster=new THREE.Mesh(new THREE.PlaneGeometry(1.18,1.65),display);
    poster.position.set(x,1.991,-109.635);poster.name='白楼柱廊宣传栏';west.add(poster);
  }
  const trayMoss=[0x6e7552,0x626448,0x5c5346].map(color=>{
    const m=new THREE.MeshLambertMaterial({color});m.userData.campusSurfaceHint='weatheredRoof';return m;
  });
  for(let x=-86.8;x<-40;x+=4.9){
    const index=Math.round((x+86.8)/4.9);
    campusBox(west,'柱廊檐顶旧灰色矩形嵌板',x+2.1,4.277,-111.5,4.1,.031,3.4,trayMoss[index%3]);
    campusBox(west,'白楼柱廊檐顶挡水沿',x+2.12,4.36,-109.48,4.9,.22,.20,white);
    for(const dx of [0,2.45])campusBox(west,'白楼柱廊檐顶横肋',x+dx,4.37,-111.5,.14,.25,4.03,white);
  }
  // 衔接长廊底部，封住原来悬空的教室台基，楼梯口的走廊仍保持畅通。
  campusBox(group,'高一教学楼实体台基',12,(J.base-.012)/2,-130,100,J.base-.012,18,gray);
  batchStaticBoxes(west);batchStaticBoxes(group);
}

// ---------- src/scene/north-platform.js ----------
/* 项目原图为716×1154，文字倒置。取原图像素，先配准跑道再转高一局部坐标。 */
const JUNIOR_PLATFORM={
  pixels:[[475,905],[441,915],[308,961],[282,937],[266,876],[284,836],[330,808],[362,801],[399,801],[441,814]],
  poolPixel:[363,875],floorY:.14,roofY:3.4,
  canopy:{x0:-21.8,startZ:-110,z:-106.62,width:3.75},
  eastStair:{x:74.3,z0:-53.8,z1:-74.2,width:5.2,steps:24},
  link:{x:10.89,width:2.74,lip:-117.7,first:-116.08,last:-110.36,rises:17},
  rearStair:{x:16,z0:-117,z1:-109.5,width:7.2,steps:6}
};
// 平台背缘两条连接共用柱网。低位通路保留原六阶。二楼根据模型标高补接，
// 位置在既有梯口西侧的相邻柱跨。净宽和级数为通行推估，并非照片实测。
function buildJuniorLanding(group,P,slab,white,metal){
  const A=P.link,R=P.rearStair,J=JUNIOR_SCHOOL;
  const high=J.base+J.floorH,low=P.roofY,d=(high-low)/A.rises;
  const panel=new THREE.Group();panel.name='高一二楼至圆形平台连接段';group.add(panel);
  const {x,width,lip,first,last}=A,len=last-first,going=len/(A.rises-1);
  panel.userData.juniorLink={...A,high,low,rise:d,going,estimated:true};
  const box=(name,x,y,z,w,h,t,m)=>campusBox(panel,name,x,y,z,w,h,t,m);
  function pier(a,b,name){
    // 修补原梯槽两边的窄通缝。台面止于六阶两侧，不把凹口重新封满。
    const z=-116.10;
    box(name,(a+b)*.5,(low+P.floorY)*.5,(z+R.z1)*.5,b-a,low-P.floorY,R.z1-z,slab);
  }
  pier(12,R.x-R.width/2,'平台后沿西侧收边');
  pier(R.x+R.width/2,20,'平台后沿东侧收边');
  box('高一二楼廊口齐平休息板',x,high-.105,(lip+first)*.5,width,.21,first-lip,white).userData.flightTread=true;
  // 顶板与末级分别落在既有楼面和屋面，两个水平面不重复铺面。
  const nose=new THREE.MeshLambertMaterial({color:0x736f63});
  for(let i=0;i<A.rises-1;i++){
    const y=high-d*(i+1),z=first+i*going;
    const step=box('高一二楼至平台实体踏步',x,(y+low-.006)*.5,z+going/2,width,y-low+.006,going,slab);
    step.userData.juniorLinkStep={index:i+1,y};
    step.userData.flightTread=true;
    box('高一平台梯浅色石材前缘',x,y-.021,z+going-.008,width,.037,.018,white);
    box('高一平台梯嵌入防滑条',x,y+.001,z+going-.067,width-.19,.002,.034,nose).userData.noCollision=true;
  }
  // 扶手和立管在平台收住，不横穿原六阶及上层门前走廊。
  for(const sign of [-1,1]){
    const u=x+sign*(width*.5-.055);
    const edge=(t,h)=>[u,high-(high-low)*t+h,first+len*t];
    for(const h of [.17,.55,1.055]){
      campusBeam(panel,'二楼短平台侧扶手',[u,high+h,lip],edge(0,h),.056,metal);
      campusBeam(panel,'二楼平台梯斜扶手',edge(0,h),edge(1,h),.056,metal);
    }
    for(const z of [lip,(lip+first)/2,first]){
      box('二楼平台廊口短立柱',u,high+.53,z,.058,1.06,.058,metal);
    }
    for(let i=1;i<A.rises;i++){
      const t=i/(A.rises-1);
      const [a,,z]=edge(t,0),bottom=i===A.rises-1?low:high-d*(i+1);
      const y=edge(t,1.055)[1];
      box('二楼平台梯立管',a,(bottom+y)*.5,z,.055,y-bottom,.055,metal);
    }
  }
  // 低位口保留柱间开间，栏杆从前缘接到原六阶的侧扶手。
  for(const sign of [-1,1]){
    const a=R.x+sign*(R.width/2+.09);
    juniorRail(panel,'后沿细阶侧接护栏',[a,lip],[a,R.z0],J.upperCourtY,1.04);
  }
  batchStaticBoxes(panel);
}
function juniorSatellitePoint(px,py){
  const [x,z]=satelliteGround(px,py);
  const local= new THREE.Vector3(x,0,z).applyMatrix4(juniorSite.matrix.clone().invert());
  return [local.x,local.z];
}
function juniorPlatformOutline(){
  const p=JUNIOR_PLATFORM.pixels.map(v=>juniorSatellitePoint(...v));
  // 背侧及东侧踏步口留出真实凹槽。南缘由航拍控制点之间的圆顺曲线连接。
  const curve=new THREE.CatmullRomCurve3(p.slice(5).map(([x,z])=>new THREE.Vector3(x,0,z)));
  const arc=curve.getPoints(24).map(v=>[v.x,v.z]);
  return [p[0],p[1],[12,-116.1],[12,-109.5],[20,-109.5],[20,-116.15],p[2],p[3],p[4],
    [71.55,-74.2],[71.55,-65],...arc];
}
function buildJuniorSatellitePlatform(parent,slab,white){
  const P=JUNIOR_PLATFORM,group=new THREE.Group();group.name='高一楼前卫星校准折角平台';parent.add(group);
  const outline=juniorPlatformOutline(),pool=juniorSatellitePoint(...P.poolPixel);
  group.userData.platform={outline,sourceOutline:P.pixels.map(v=>juniorSatellitePoint(...v)),poolCenter:pool,
    floorY:P.floorY,roofY:P.roofY,satellite:'卫星俯视图.png',eastStair:P.eastStair,rearStair:P.rearStair};
  const shape=new THREE.Shape(outline.map(([x,z])=>new THREE.Vector2(x,-z)));shape.closePath();
  const roofMat=new THREE.MeshLambertMaterial({map:juniorConcreteTexture(77,52,74)});
  const metal=new THREE.MeshLambertMaterial({color:0xaeb8b4}),gray=new THREE.MeshLambertMaterial({color:0x868e88});
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const roofGeo=new THREE.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false});roofGeo.rotateX(-Math.PI/2);
  const pos=roofGeo.attributes.position,uv=roofGeo.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+15)/97,(pos.getZ(i)+118)/65);
  const roof=new THREE.Mesh(roofGeo,roofMat);roof.position.y=P.roofY-.24;roof.name='卫星轮廓平台连续屋面';group.add(roof);
  const groundGeo=new THREE.ExtrudeGeometry(shape,{depth:P.floorY+.06,bevelEnabled:false});groundGeo.rotateX(-Math.PI/2);
  const floor=new THREE.Mesh(groundGeo,slab);floor.position.y=-.06;floor.name='平台矮房实体基础地坪';group.add(floor);
  const facadeTex=makeTex(1024,256,(g,w,h)=>{
    g.fillStyle='#8c908a';g.fillRect(0,0,w,h);
    // Overhang shadow & weathering streaks under concrete platform coping (photo 02)
    const topSh=g.createLinearGradient(0,0,0,64);
    topSh.addColorStop(0,'rgba(24,28,26,0.48)');topSh.addColorStop(1,'rgba(24,28,26,0)');
    g.fillStyle=topSh;g.fillRect(0,0,w,64);
    const botSh=g.createLinearGradient(0,h-44,0,h);
    botSh.addColorStop(0,'rgba(30,32,28,0)');botSh.addColorStop(1,'rgba(30,32,28,0.34)');
    g.fillStyle=botSh;g.fillRect(0,h-44,w,44);
    speckle(g,w,h,1800,0.08,false);
    g.strokeStyle='rgba(70,74,68,0.35)';g.lineWidth=1;
    for(let y=0;y<h;y+=24){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    for(let i=0;i<8;i++){
      const x=i*w/8+26;
      g.fillStyle='#686c66';g.fillRect(x-3,52,74,121);
      g.fillStyle='#1f2c2c';g.fillRect(x,55,68,115);
      g.strokeStyle='#bec4bc';g.lineWidth=4;g.strokeRect(x,55,68,115);
      g.beginPath();g.moveTo(x+34,55);g.lineTo(x+34,170);g.moveTo(x,84);g.lineTo(x+68,84);g.stroke();
    }
  });
  const facade=new THREE.MeshLambertMaterial({map:facadeTex});
  function wall(a,b,name,mat=facade,bottom=P.floorY,top=P.roofY-.24){
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(mat===facade){
      const map=facadeTex.clone();map.repeat.set(len/68,1);map.needsUpdate=true;
      mat=new THREE.MeshLambertMaterial({map});
    }
    const w=box(name,(a[0]+b[0])/2,(bottom+top)/2,(a[1]+b[1])/2,len,top-bottom,.20,mat);
    w.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);return w;
  }
  outline.forEach((a,i)=>{
    const b=outline[(i+1)%outline.length];
    if(i===2||i===3||i===4||i===8||i===9)return;
    if(i===outline.length-1){
      // 1.mp4 00:50–52，带棚上段接入平台西缘。侧墙继续承托挑板，栏杆分两段留口。
      const notch=P.canopy;
      const at=z=>[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z];
      const edge1=at(notch.z+notch.width/2),edge2=at(notch.z-notch.width/2);
      wall(a,b,'平台下西侧矮房窗墙');
      // 斜廊落在屋面时，原来连续的压顶会在实际入口形成一道横坎。
      for(const [c,d] of [[a,edge1],[edge2,b]])wall(c,d,'平台屋面灰白叠檐',white,P.roofY-.12,P.roofY+.07);
      juniorRail(group,'上层雨棚入口东侧栏杆',a,edge1,P.roofY+.07);
      juniorRail(group,'上层雨棚入口西侧栏杆',edge2,b,P.roofY+.07);
      const x0=notch.x0,x1=at(notch.z)[0]+.28,len=x1-x0,y0=JUNIOR_SCHOOL.upperCourtY,dy=P.roofY-y0;
      const rail=(x,v,h=0)=>[x,y0+(x-x0)/len*dy+h,notch.startZ+(x-x0)/len*(notch.z-notch.startZ)+v];
      const route=new THREE.Group();route.name='高一楼上段带棚斜廊';group.add(route);
      route.userData.crossing=[rail(x0,0),rail(x1,0)];
      // 斜接而非正对，楼板两端保持与接入平台的边界平行。
      const dz=notch.z-notch.startZ;
      const run=campusBox(route,'高一雨棚下连续斜廊',(x0+x1)/2,(P.roofY+y0)/2-.119,(notch.z+notch.startZ)/2,
        len,.241,notch.width,slab);
      // 将斜接存入实例矩阵，使合批后的实体、可见表面、碰撞三者一致。
      run.matrixAutoUpdate=false;
      run.matrix.set(1,0,0,run.position.x,dy/len,1,0,run.position.y,dz/len,0,1,run.position.z,0,0,0,1);
      const panels=makeTex(256,512,(c,w,h)=>{
        c.fillStyle='#bdd0cf';c.fillRect(0,0,w,h);
        for(let j=0;j<h;j+=8){
          c.fillStyle='#9faeaf';c.fillRect(0,j,w,2);c.fillStyle='#d4dcca';c.fillRect(0,j+4,w,2);
        }
        speckle(c,w,h,980,.14,false);
      });
      const cladding=new THREE.MeshLambertMaterial({map:panels,side:THREE.DoubleSide});
      const rib=new THREE.MeshLambertMaterial({color:0x687474});
      const roofPt=(u,v)=>rail(x0+len*u,2.29*v,2.71+.37*(1-v*v)-.56*u);
      // 平台一端略低，拱顶中间保留通行净高。
      const dark=new THREE.MeshLambertMaterial({color:0x787e81});
      for(const s of [-1,1]){
        campusBeam(route,'外挑斜廊灰色托边',rail(x0,s*1.89,-.05),rail(x1,s*1.89,-.05),.34,dark);
        campusBeam(route,'拱棚两沿扁铁',roofPt(0,s),roofPt(1,s),.094,rib);
      }
      const pts=[],uvs=[],index=[];
      for(let t=0;t<=12;t++)for(let k=0;k<=10;k++){
        const v=k/5-1;pts.push(...roofPt(t/12,v));uvs.push(t/12,k/10);
        if(k===10||t===12)continue;
        const p=t*11+k;index.push(p,p+1,p+11,p+1,p+12,p+11);
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(index);g.computeVertexNormals();
      const canopy=new THREE.Mesh(g,cladding);canopy.name='高一西侧雨棚浅青弧顶';route.add(canopy);
      for(let j=0;j<=8;j++){
        for(let k=0;k<8;k++)campusBeam(route,'西侧钢棚外露弧肋',roofPt(j/8,k/4-1),roofPt(j/8,(k+1)/4-1),.057,rib);
        for(const s of [-1,1]){
          const x=x0+len*j/8,v=s*(notch.width*.5-.044);
          campusBeam(route,'带棚斜廊栏杆',rail(x,v),j%4===0?roofPt(j/8,v/2.29):rail(x,v,1.04),j%4===0?.109:.051,rib);
          if(j===0)for(const h of [.12,.62,1.03])campusBeam(route,'带棚斜廊浅色扶手',rail(x0,v,h),rail(x1,v,h),.073,white);
        }
      }
      for(const u of [.055,.97]){
        const x=x0+u*len;
        for(const side of [-1,1]){
          const y=rail(x,0)[1];
          campusBox(route,'高一带棚斜廊下托柱',x,y/2-.01,rail(x,side*1.76)[2],.25,y-.18,.22,white);
        }
      }
      batchStaticBoxes(route);
      return;
    }
    if(i===20){
      const t0=.12,t1=.86,at=t=>a.map((v,k)=>v+(b[k]-v)*t);
      wall(a,at(t0),'平台下矮房窗墙');wall(at(t1),b,'平台下矮房窗墙');
      wall(at(t0),at(t1),'平台矮房门洞过梁',white,2.42,P.roofY-.24);
      group.userData.platform.door={a:at(t0),b:at(t1),bottom:P.floorY,top:2.42};
    }else wall(a,b,'平台下折角矮房窗墙');
    wall(a,b,'平台屋面灰白叠檐',white,P.roofY-.12,P.roofY+.07);
    if(i>=10||i===7||i===0)juniorRail(group,'高一折角平台金属护栏',a,b,P.roofY+.07,1.02);
  });
  for(const x of [-3,19,45,66])for(const z of [-104,-87,-72]){
    if((x===66||x===-3)&&z===-72)continue;box('平台下矮房承托方柱',x,1.64,z,.30,3.0,.30,white);
  }
  function stairs(A,base,top,label){
    const d=(A.z1-A.z0)/A.steps,dy=(top-base)/A.steps;
    for(let i=0;i<A.steps;i++){
      const y=base+(i+1)*dy,step=box(label+'踏步',A.x,(base+y)/2,A.z0+(i+.5)*d,A.width,y-base,Math.abs(d),slab);
      step.userData.juniorPlatformStep={route:label,index:i+1,topY:y};
      step.userData.flightTread=true;
      box(label+'防滑踏面',A.x,y-.012,A.z0+(i+.5)*d,A.width,.024,Math.abs(d),i%5===0?white:slab).userData.flightTread=true;
    }
    for(const sign of [-1,1]){
      const x=A.x+sign*(A.width/2+.09);
      campusBeam(group,label+'斜扶手',[x,base+1.04,A.z0],[x,top+1.04,A.z1],.06,metal);
      for(let i=0;i<=8;i++){const t=i/8;box(label+'栏杆立柱',x,base+(top-base)*t+.52,A.z0+(A.z1-A.z0)*t,.05,1.04,.05,metal);}
    }
  }
  stairs(P.eastStair,P.floorY,P.roofY,'高一平台东侧贴边石阶');
  stairs(P.rearStair,JUNIOR_SCHOOL.upperCourtY,P.roofY,'高一平台后沿连接细阶');
  buildJuniorLanding(group,P,slab,white,metal);
  const yellow=new THREE.MeshLambertMaterial({color:0xd3a338});
  for(let i=0;i<8;i++){const top=P.floorY+(P.roofY-P.floorY)*(i+1)/8;
    box('高一平台东侧黄色宽座阶',80.9,top/2,-53.8-(i+.5)*20.4/8,7.2,top,20.4/8,yellow);}
  const blue=new THREE.MeshLambertMaterial({color:0x526d91}),rimMat=new THREE.MeshLambertMaterial({color:0xc7cec2});
  // 俯视图中的池沿为两端圆弧、中央短直段。保持在本楼坐标系内，按米补偿轴向缩放。
  const boundary=(r)=>stadiumPts(10.3,r,48).map(v=>new THREE.Vector2(v.x/.79,v.y/.84));
  const poolGroup=new THREE.Group();poolGroup.name='浅池与环形池沿';
  poolGroup.position.set(pool[0],P.roofY,pool[1]);group.add(poolGroup);
  const basinShape=new THREE.ShapeGeometry(new THREE.Shape(boundary(10.0)));
  const poolP=basinShape.attributes.position,poolUV=basinShape.attributes.uv;
  for(let k=0;k<poolP.count;k++)poolUV.setXY(k,.5+poolP.getX(k)*.79/30.3,.5+poolP.getY(k)*.84/20);
  const poolTex=makeTex(1024,680,(g,w,h)=>{
    const depth=g.createLinearGradient(0,0,w,h);
    depth.addColorStop(0,'#303b50');depth.addColorStop(.46,'#4c5666');depth.addColorStop(1,'#6f8da2');
    g.fillStyle=depth;g.fillRect(0,0,w,h);
    for(let i=0;i<350;i++){
      const x=w*(.5+.53*Math.cos(i*13.819)),y=h*(.5+.49*Math.sin(i*9.595));
      g.beginPath();g.ellipse(x,y,13+i%32,1+i%6,.19,0,Math.PI*2);g.fillStyle='rgba(153,185,190,.08)';g.fill();
    }
    speckle(g,w,h,12000,.13,true);
  });
  const basin=new THREE.Mesh(basinShape,new THREE.MeshPhongMaterial({map:poolTex,shininess:38}));
  basin.rotation.x=-Math.PI/2;basin.position.y=.018;basin.name='高一东侧平台椭圆浅水旧池';
  basin.userData.shallowPuddle=true;poolGroup.add(basin);
  for(const [r,w,material,y] of [[10.72,.75,rimMat,.068],[10.13,.21,blue,.074],[9.35,.09,rimMat,.024],[8.5,.06,rimMat,.024],[7.51,.072,blue,.033],[6.49,.086,rimMat,.032],[5.45,.068,blue,.032]]){
    const shape=new THREE.Shape(boundary(r));
    shape.holes.push(new THREE.Path(boundary(r-w).reverse()));
    const ring=new THREE.Mesh(new THREE.ShapeGeometry(shape),material);ring.rotation.x=-Math.PI/2;
    ring.position.y=y;ring.name='旧池环形池沿';poolGroup.add(ring);
  }
  // 1 号片 00:53 与 2 号片 00:14 可见数道环管和两个圆形喷口，未见喷水。
  const bronze=new THREE.MeshLambertMaterial({color:0x6c706a});
  for(const x of [-5.15,5.15]){
    for(const r of [1.04,1.88]){
      const geo=new THREE.TorusGeometry(r,.056,6,46).rotateX(-Math.PI/2);
      const pipe=new THREE.Mesh(geo,bronze);
      pipe.name='浅池小圆环管';pipe.position.set(x/.79,.091,0);pipe.scale.set(1/.79,1,1/.84);poolGroup.add(pipe);
      for(let k=0;k<10;k++){
        const a=k/10*Math.PI*2;
        campusBox(poolGroup,'池中短喷口',(x+Math.cos(a)*r)/.79,.146,Math.sin(a)*r/.84,.08,.16,.079,metal);
      }
    }
  }
  batchStaticBoxes(poolGroup);
  // 两段航拍里在椭圆池西面均有一小片形状不规则的褐色积水痕。
  const stain=makeTex(512,512,(c,w,h)=>{
    c.translate(w*.5,h*.5);
    const region=(r,colour)=>{
      c.beginPath();
      for(let i=0;i<100;i++){
        const a=i*Math.PI/50,f=r*(.92+.14*Math.cos(3*a)+.056*Math.sin(a*7)+.04*Math.cos(23*a));
        c.lineTo(f*Math.cos(a),f*Math.sin(a));
      }
      c.closePath();c.fillStyle=colour;c.fill();
    };
    region(233,'rgba(66,55,30,.27)');region(215,'rgba(85,54,35,.51)');region(202,'rgba(83,52,27,.78)');
    c.clip();
    for(let i=0;i<6;i++){c.fillStyle='rgba(234,223,208,.17)';c.fillRect(-214+i*78,-240,10,430);}
    for(let i=0;i<420;i++){
      c.fillStyle=i%4?'rgba(222,213,188,.16)':'rgba(55,42,21,.21)';c.fillRect(231*Math.cos(i*63.17),237*Math.sin(i*12.41),2+i%6,.9+i%3);
    }
  });
  const damp=new THREE.Mesh(new THREE.PlaneGeometry(18.81,16.73),new THREE.MeshLambertMaterial({map:stain,transparent:true,depthWrite:false}));
  damp.rotation.x=-Math.PI/2;damp.position.set(4.48,P.roofY+.016,-99.8);damp.name='平台西侧褐色积水痕';damp.userData.noCollision=true;group.add(damp);
  for(const x of [8,65])box('平台屋面齐平排水篦子',x,P.roofY+.015,-99,.45,.02,.70,gray);
  batchStaticBoxes(group);
}
buildJuniorGrounds();

// ---------- src/scene/building-textures.js ----------
/* ==========================================================
   建筑纹理（早期占位贴图已由各分栋实拍立面模块接管，保留空引用零开销）
   ========================================================== */
const dormTex = null, teachTex = null, seniorTex = null, sloganTex = null, entranceScreenTex = null;

// ---------- src/scene/building-tools.js ----------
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

const lowTex = makeRecipe(1024, 512, (g, w, h) => {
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

const bannerTex = makeRecipe(2048, 256, (g, w, h) => {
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

function addBuilding(x, z, w, d, h, map, capColor, yBase, parent=scene) {
  const base = yBase || 0;
  const mat = new THREE.MeshLambertMaterial({ map: map });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  body.position.set(x, base + h / 2, z);
  parent.add(body);
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6),
    new THREE.MeshLambertMaterial({ color: capColor || 0xcfcbc0 })
  );
  cap.position.set(x, base + h + 0.25, z);
  parent.add(cap);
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
const seniorPlacement = siteMatrix(CAMPUS_PLAN.senior);
// 校方高中教学楼照片和 2.jpg 均能辨认 5 道教室窗。首层架空，最上一段楼梯接屋面。
const SENIOR_SCHOOL = { x: CAMPUS_PLAN.senior.anchor[0], z: CAMPUS_PLAN.senior.anchor[1],
  angle: THREE.MathUtils.degToRad(CAMPUS_PLAN.senior.degrees), floorH: 3.36, floors: 6, height: 5.05+5*3.36, westX: -40.5, eastX: 50.0 };
// 1 号片 14–18 秒的楼端天台。三道外缘与中间窗间墙、走道共用收边，避免屋面从中间断开。
// 进深是从 2 号片 24.4–26.0 秒和 8 号片 9.12 秒的退级比估计。
const SENIOR_TERRACE={
  meeting:{second:-45.35,glass:-58.79,canopy:7.36,east:-41.68,doors:[-51.66,-43.53],doorWidth:1.95},
  edges:[-63.3,-58.4,-53.5], inside:-38.92, north:5.42, south:16.20,
  front:-9, rear:35.34, endOfFront:-1.8, startOfBack:23.20, rearCorner:-49.5
};
const SENIOR_FRONT_WALL = { points:Array.from({length:92},(_,i)=>{
  const x=SENIOR_SCHOOL.westX+i*(SENIOR_SCHOOL.eastX-SENIOR_SCHOOL.westX)/91,t=Math.max(0,Math.min(1,(x+4)/(SENIOR_SCHOOL.eastX+4)));
  return [x,-9-(x>-4?6.8*Math.pow(Math.sin(Math.PI*t),1.35):0)];}) };
// 1.mp4 第 1160、1188、1217 帧在中轴处可辨约 11 道踏步前缘。
// 1 号片 40.00 秒的下口圆弧接到花池斜边，两侧退台。8 号片作平面复核。
const SENIOR_ENTRY = { steps:11, rise:1.96/11, baseY:0.075, tread:3.41/11,
  centerX:-18, centerZ:-11, backZ:-8.9, outerRX:14.04, outerRZ:14.50, widthTaper:2.50/11,
  cheek:[[9.61,-16.52],[11.74,-20.57]],landingY:2.035 };
const SENIOR_REAR_LAYOUT = { middleZ:28.4, middleHeight:SENIOR_SCHOOL.height, middleDepth:14.8,
  // 首层后墙至 35.8，上部房间后退。两幅俯视影像上后楼面宽约 92 m、梯塔心距约 43 m。
  middleUpperBack:30.85, rearZ:59.0, rearHeight:43.2, rearDepth:24.0,
  rearCenterX:8.1, rearWidth:102.6, rearTowerSpan:47.6 };
function seniorWorldPoint(x, y, z) {
  return new THREE.Vector3(x,y,z).applyMatrix4(seniorPlacement);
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

// ---------- src/scene/school-stairs.js ----------
/* 高二、高三楼梯。每跑由起点、半层平台的板边和实际楼层标高确定。
 * 单一梯段记录同时供楼梯网格、步行起点及连续上下楼检查使用。
 */
const schoolStairs=(()=>{
  const flights=[];
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function surface(hex,hint,emission=0x383730){
    const m=new THREE.MeshLambertMaterial({color:hex,emissive:emission,emissiveIntensity:.34});
    m.userData.campusSurfaceHint=hint;return m;
  }
  const stone=surface(0xb5b3ab,'concrete'),white=surface(0xebeae3,'paint');
  const steel=surface(0xa2aba8,'paint'),edge=surface(0x5f5d58,'paint');
  const polished=new THREE.MeshPhongMaterial({color:0xc9cece,specular:0x889294,shininess:73});
  const cap=surface(0x8a8f87,'paint'),ash=surface(0x827d77,'concrete');
  const panel=surface(0xbabbb7,'tile'),joint=surface(0x716e67,'paint');
  const amber=surface(0xb5885b,'concrete'),bronze=surface(0x79533e,'paint');
  function placement(space,p){
    const [x,y,z]=p;
    if(space==='senior')return seniorWorldPoint(x,y,z);
    if(space==='round')return eastWorldPoint(x,y,z);
    if(space==='vent')return eastWorldPoint(73.1+(x-73.1)*(73.1-EAST_SCHOOL.towerWest)/6.1,y,z);
    if(space==='east'){
      const q=eastCourtPlanPoint(x,z);return V(q[0],y,q[1]);
    }
    return V(x,y,z);
  }
  function rail(group,name,A,B,{post=1,spacing=.16,height=1.035,width=.054,top=steel}={}){
    const a=V(...A),b=V(...B),span=Math.hypot(b.x-a.x,b.z-a.z);
    const intervals=Math.max(1,Math.ceil(span/post));
    const divisions=intervals*Math.ceil(span/intervals/spacing);
    for(const y of [.101,height-.121,height]){
      const path=[a,b].map(v=>[v.x,v.y+y,v.z]);
      campusBeam(group,name+'横杆',...path,y===height?width:.028,y===height?top:steel).userData.noSupport=true;
    }
    for(let i=0;i<=divisions;i++){
      const p=a.clone().lerp(b,i/divisions),main=i%(divisions/intervals)===0;
      const d=main?.049:.021,h=main?height:height-.218;
      campusBox(group,name+'竖杆',p.x,p.y+height*.5,p.z,d,h,d,steel).userData.noSupport=true;
      if(main)campusBox(group,name+'连接底座',p.x,p.y+.022,p.z,.087,.044,.087,cap).userData.noSupport=true;
    }
  }
  function flight(group,config){
    const {id,floor=1,lane=0,space='senior',start,end,name,width,count,kind,
      outer=[],solidBase,style='inside',railSides=[-1,1],parapet=0,spine=false}=config;
    const a=V(...start),b=V(...end),delta=b.clone().sub(a);
    const run=Math.hypot(delta.x,delta.z),rise=delta.y/count,tread=run/count;
    const yaw=Math.atan2(delta.x,delta.z);
    if(!(rise>0&&tread>0&&width>0))throw Error('无效梯段 '+id);
    const side=V(Math.cos(yaw),0,-Math.sin(yaw)),section=(u,x=0)=>a.clone().lerp(b,u).addScaledVector(side,x);
    const shape=(label,p,w,h,d,m)=>{
      const part=campusBox(group,label,p.x,p.y,p.z,w,h,d,m);
      part.rotation.y=yaw;return part;
    };
    const addY=(p,h)=>p.clone().setY(p.y+h);
    const exterior=style==='entry',senior=space==='senior';
    const trim=config.finish;
    const topColor=trim?.top||(exterior?amber:stone);
    const info={id,floor,lane,space,start,end,count,width,name,outer,parapet};
    // 后综合楼采用自己的标高表和路线记录，同样生成逐级踏面、斜板和可碰撞扶手。
    (config.registry||flights).push(info);
    for(let i=0;i<count;i++){
      const topY=a.y+(i+1)*rise,p=section((i+.5)/count);
      const h=solidBase===undefined?rise+.074:topY-solidBase;
      const step=shape(name,p.setY(topY-h/2),width,h,tread+.002,topColor);
      const data={floor,lane,index:i+1,topY};
      step.userData.flightTread={id,...data};
      if(kind)step.userData[kind]=kind==='courtStair'?{...data,flight:lane}:data;
      // 前缘与立面压在真踏步上，侧视可见板厚。细条不改变人物落脚高度。
      const lip=section((i+.14)/count).setY(topY+.0018);
      const band=shape('水磨石踏步防滑条',lip,width-.052,.003,.032,trim?.nose||(exterior?bronze:edge));
      band.userData.noCollision=true;
      const riser=section(i/count).setY(topY-rise*.54);
      shape('楼梯踢面',riser,width-.034,rise*.9,.009,trim?.face||(exterior?bronze:ash)).userData.noCollision=true;
    }
    // 只剪切沿坡一轴，两个端面保持铅垂，落在转台板边。旋转厚长方体会穿过平台。
    function rake(label,x,w,lo,hi,mat){
      const o=shape(label,addY(section(.5,x),(lo+hi)/2),w,hi-lo,run,mat);
      o.updateMatrix();o.matrix.elements[9]=delta.y/run;o.matrixAutoUpdate=false;
      return o;
    }
    if(solidBase===undefined){
      const underside=rake('连续白色钢筋混凝土梯底',0,width+.006,-rise-.094,-.029,white);
      // 较陡的梯段由踏面承重，斜板仍参与碰头、靠边和梯下碰撞。
      if(config.treadsOnly)underside.userData.noSupport=true;
    }
    // 贴墙的一侧沿坡嵌一条同向的瓷面墙裙。长墙的斜拼缝留在墙裙背面，
    // 避免持续侧推时胶囊顺拼缝滑向下一级。墙裙只挡侧面，不承重。
    if(config.wallSkirt){
      rake('中轴梯贴墙裙板',-width/2+.005,.131,-.152,.779,config.wallSkirt).userData.noSupport=true;
    }
    for(const sign of railSides){
      const flank=outer.includes(sign),x=sign*(width/2-.042);
      const beam=(offset,thickness,material,title)=>{
        const pts=[0,1].map(t=>addY(section(t,x),offset).toArray());
        campusBeam(group,title,...pts,thickness,material).userData.noSupport=true;
      };
      const wall=flank?(parapet||(exterior?.86:.234)):0;
      if(flank){
        const w=parapet?.145:.119;
        const m=rake(parapet?'梯段连续斜栏板':'楼梯斜侧瓷砖挡板',x,w,-.086,wall-.04,trim?.side||(parapet?panel:white));
        if(parapet)m.userData.stairPanel={id,floor,lane};
        const coping=rake('楼梯侧边压顶',x,w+.035,wall-.043,wall+.006,exterior?cap:white);
        // 斜栏板自身参加碰撞，只有下部矮挡板与横杆之间的细栅需要补足间隙。
        if(parapet||config.closedGuard){
          m.userData.noSupport=coping.userData.noSupport=true;
          if(!parapet)coping.userData.guardFill=.895+rise*.5-(wall+.006);
        }
        if(parapet){
          rake('梯段斜栏板内侧踢脚',x-sign*(w/2+.005),.012,.04,.211,ash);
          rake('白压顶下缘滴水线',x+sign*(w/2+.004),.011,wall-.068,wall-.044,joint);
        }
      }
      if(solidBase===undefined)
        rake('梯段两侧封边梁',sign*(width/2-.047),.105,-rise-.118,.012,white);
      // 有整幅磨石扶手的实心栏板，在同一斜率上做压顶，不另叠管扶手。
      if(config.solidCoping&&parapet){
        rake('主梯磨石斜压顶',x,.198,parapet-.003,1.016+rise*.5,config.solidCoping).userData.noSupport=true;
        continue;
      }
      if(config.polished){
        const tube=new THREE.Mesh(new THREE.CylinderGeometry(.031,.031,delta.length(),12),polished);
        tube.name='临湖斜梯不锈钢圆扶手';
        tube.quaternion.setFromUnitVectors(V(0,1,0),delta.clone().normalize());
        tube.position.copy(addY(section(.5,x),1.016+rise*.5));
        tube.userData.noSupport=true;group.add(tube);
      }else beam(1.016+rise*.5,.058,senior?cap:steel,'楼梯上扶手');
      for(const t of [0,1]){
        const v=section(t,x);
        const base=wall||(t===0?rise:0);
        const length=1.016+rise*.5-base;
        shape('梯段端部扶手立柱',addY(v,base+length/2),.056,length,.056,steel);
        shape('端柱不锈钢脚座',addY(v,base+.023),.084,.046,.084,cap).userData.noSupport=true;
        shape('扶手转角封头',addY(v,1.016+rise*.5),.064,.061,.065,senior?cap:steel);
      }
      // 梯井隔墙一侧是安装在墙上的斜扶手，支座在墙面与横杆之间。
      if(spine&&!flank){
        for(const t of [.08,.34,.66,.92]){
          const p=addY(section(t,x),.935+rise*.5);
          const q=p.clone().addScaledVector(side,.067*sign);
          campusBeam(group,'墙侧扶手水平支座',p.toArray(),q.toArray(),.032,cap).userData.noSupport=true;
          shape('墙侧扶手托架',addY(p,.039),.033,.09,.033,cap).userData.noSupport=true;
        }
        continue;
      }
      if(!exterior&&!(flank&&parapet)){
        beam(.895+rise*.5,.032,steel,'楼梯扶手下横档');
        if(!flank)beam(.15+rise*.5,.031,steel,'楼梯扶手下弦');
      }
      const closed=exterior||parapet&&flank,parts=closed?count:count*2;
      for(let i=0;i<parts;i++){
        const t=(i+.5)/parts,j=Math.floor(t*count),u=section(t,x);
        const primary=(i+1)%(closed?3:5)===0&&i<parts-2;
        if(closed&&!primary)continue;
        const base=flank?u.y+wall:a.y+(j+1)*rise-.004;
        const top=u.y+(primary?1.016:.895)+rise*.5;
        const size=primary?.044:.022;
        shape(primary?'楼梯扶手立柱':'楼梯栏杆细分格',u.clone().setY((base+top)*.5),size,top-base,size,steel);
        if(primary)shape('斜扶手柱脚套筒',u.clone().setY(base+.034),.072,.069,.072,cap).userData.noSupport=true;
      }
    }
    return info;
  }
  // 将两跑的内侧扶手绕到同一平台，回折处栏杆不挡住转身。
  function returnRail(group,name,a,b,y,rise){
    const h=y+1.016+rise/2;
    const span=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(span/.145));
    for(const d of [0,-.121,-.846])
      campusBeam(group,name,[a[0],h+d,a[1]],[b[0],h+d,b[1]],d===0?.059:.033,d===0?cap:steel).userData.noSupport=true;
    for(let i=1;i<n;i++){
      const t=i/n;
      campusBox(group,name+'中柱',a[0]+(b[0]-a[0])*t,h-.484,a[1]+(b[1]-a[1])*t,.026,.725,.026,steel).userData.noSupport=true;
    }
  }
  function point(f,t,offset=0){
    const p=V(...f.start).lerp(V(...f.end),t);
    const a=f.start,b=f.end,yaw=Math.atan2(b[0]-a[0],b[2]-a[2]);
    return placement(f.space,[p.x+offset*Math.cos(yaw),p.y,p.z-offset*Math.sin(yaw)]);
  }
  // 成对手绘箭头有轻微夹角。按共同中线微调，整组平台、栏杆、碰撞和步行落点一起变换。
  // 横向不缩放，不移动层高，不在接缝产生倾斜高坎。
  function align(group,id,axis,pivot,slope){
    const M=new THREE.Matrix4(),cross=axis===0?2:0;
    M.elements[axis*4+cross]=slope;
    M.elements[12+cross]=-pivot*slope;
    group.matrix.copy(M);group.matrixAutoUpdate=false;
    for(const f of flights.filter(item=>item.id===id)){
      for(const p of [f.start,f.end])p[cross]+=(p[axis]-pivot)*slope;
    }
  }
  return {flight,flights,point,rail,returnRail,placement,stone,white,steel,cap,align};
})();

// 正门侧主梯只占西花带靠第二排的一角，先确定退边，再排灌木、修剪临梯枝梢。
function seniorStairBed(C){
  const cutX=C.stairX0-.71,cutZ=9.20;
  const outside=(x,z,r)=>x>C.bridgeX1||x+r<=cutX+.18||z+r<=cutZ+.18;
  function trimBranches(tree){
    const x=tree.position.x;
    if(x>=C.stairX0||x<=C.stairX0-4.2)return;
    tree.updateMatrix();
    const inv=tree.matrix.clone().invert(),pos=tree.geometry.attributes.position;
    const q=new THREE.Vector3(),edge=C.stairX0-.5;
    let trim=null;
    for(let k=0;k<pos.count;k++){
      q.fromBufferAttribute(pos,k).applyMatrix4(tree.matrix);
      if(q.z<cutZ+.26||q.x<edge)continue;
      if(!trim)trim=tree.geometry.clone();
      q.x=edge+.242*Math.tanh((q.x-edge)/.242);
      q.applyMatrix4(inv);trim.attributes.position.setXYZ(k,q.x,q.y,q.z);
    }
    if(trim){trim.computeVertexNormals();trim.computeBoundingSphere();tree.geometry=trim;}
  }
  return {cutX,cutZ,outside,trimBranches};
}

// ---------- src/scene/classroom-structure.js ----------
/* 教学楼层板。平面先按实际楼体轮廓（包括弧面和内湖的折线）剖分。
 * 首层落在已有台基/架空层顶板上，其余层共用同一块板的上、下两面。
 * 不生成跨层外壳。外墙本身由 classroom-layout 中的窗台、窗间墙和过梁组成。
 */
function classroomPlates(parent,name,outline,base,floorH,count,options={}){
  const {offset=0,thickness=.2,firstSkin=.012,east=false}=options;
  const points=[];
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[x1,z1]=outline[(i+1)%outline.length];
    const n=east?Math.max(1,Math.ceil(Math.hypot(x1-x,z1-z)/.48)):1;
    for(let j=0;j<n;j++){
      const p=east?eastLocalCourtPoint(x+(x1-x)*j/n,z+(z1-z)*j/n):[x,z];
      points.push(new THREE.Vector2(p[0],-p[1]));
    }
  }
  const shape=new THREE.Shape(points);shape.closePath();
  const plate=new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
  plate.rotateX(-Math.PI/2);
  const {position:p,normal:n}=plate.attributes;
  const xyz=[],normal=[],uv=[],colors=[],levels=[];
  for(let f=0;f<=count;f++){
    const y=f*floorH+(f===count?0:offset),h=f?thickness:firstSkin;
    levels.push(base+y);
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),z=p.getZ(k),ny=n.getY(k);
      xyz.push(x,y-h+p.getY(k)*h,z);
      normal.push(n.getX(k),ny,n.getZ(k));
      // 板底刷白，不把水磨石伸缩缝包到教室天花和梁侧。
      if(ny>.6)uv.push(x/2,-z/2);
      else uv.push(.303,.713);
      if(ny>.6)colors.push(.61,.59,.53);
      else if(ny<-.6)colors.push(.93,.93,.90);
      else colors.push(.79,.78,.72);
    }
  }
  plate.dispose();
  const geometry=new THREE.BufferGeometry();
  for(const [key,a,size] of [['position',xyz,3],['normal',normal,3],['uv',uv,2],['color',colors,3]])
    geometry.setAttribute(key,new THREE.Float32BufferAttribute(a,size));
  if(!classroomPlates.terrazzo){
    // 地面只有石粒和分仓缝，空间、光照遮挡和陈设全部由几何产生。
    const surface=makeTex(512,512,(g,w,h)=>{
      g.fillStyle='#ecece9';g.fillRect(0,0,w,h);
      let seed=1103;
      const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      for(let i=0;i<5700;i++){
        g.fillStyle=['#c3c2be','#d1d0c8','#fafaf4','#a19e98','#f6f5ef'][i%5];
        const x=r()*w,y=r()*h,size=.67+2*r();
        g.fillRect(x,y,size,size*(.55+r()));
      }
      g.fillStyle='#b4b1a8';g.fillRect(0,0,w,1.8);g.fillRect(0,0,1.8,h);
    },[1,1]);
    classroomPlates.terrazzo=surface;
  }
  const material=new THREE.MeshLambertMaterial({map:classroomPlates.terrazzo,vertexColors:true,emissive:0x6f6b62,emissiveIntensity:.31});
  material.userData.campusSurfaceHint='concrete';
  const obj=new THREE.Mesh(geometry,material);
  obj.name=name;obj.position.y=base;
  obj.userData.classroomPlates={levels,thickness};
  if(east)obj.userData.eastMappedClassroom=true;
  obj.userData.noDoorCut=true;
  parent.add(obj);
  return obj;
}
function classroomRect(x0,x1,z0,z1){return [[x0,z0],[x1,z0],[x1,z1],[x0,z1]];}

// ---------- src/scene/stand-access.js ----------
/* 主席台南侧登顶外梯。1 号片 31.40–33.13 秒的近景能分辨下段约 18 道边线；
 * 2、6、7 号片从远处核对转折和台侧位置。上段受檐口遮挡，几何尺寸与级数为推估。
 * 与原看台共用局部坐标。沿 X 的构件在总平面上缩放 0.76，Z 方向不缩放。
 */
const standAccess=(()=>{
  const layout={
    foot:52.05,knee:62.36,zLow:25.67,zHigh:27.89,upper:65.12,topZ:18.5,
    lowerN:18,upperN:25,ground:.146,deck:3.62,top:8.14
  };
  const {foot,knee,zLow,zHigh,upper,topZ,ground,deck,top,lowerN,upperN}=layout;
  const centerZ=(zLow+zHigh)/2,centerX=(knee+upper)/2;
  const sx=CAMPUS_PLAN.stand.sx;
  const flights=[
    {key:'lower',count:lowerN,start:[foot,ground,centerZ],end:[knee,deck,centerZ],width:zHigh-zLow},
    {key:'upper',count:upperN,start:[centerX,deck,zLow],end:[centerX,top,topZ],width:(upper-knee)*sx}
  ];
  const starts={},views={};
  function station(id,label,a,b,pitch){
    const eye=standWorldPoint(...a),dir=standWorldPoint(...b).setY(eye.y);
    const key='stand-'+id;
    starts[key]=[eye.clone(),dir.clone()];
    dir.y+=1.62+eye.distanceTo(dir)*Math.tan(pitch);eye.y+=1.62;
    views[key]={label,pitch,pose:[eye.toArray(),dir.toArray(),70,0]};
  }
  station('steps','跑道边 · 上看台',[49.28,.14,centerZ],[knee,deck,centerZ],.146);
  station('bend','转台 · 向主席台屋顶',[centerX,deck,centerZ],[centerX,top,topZ],.185);
  station('top','主席台屋面 · 下楼',[centerX,top,16.98],[centerX,deck,zLow],-.514);
  station('track','南侧看台 · 侧望外梯',[43.36,.14,31.24],[knee,deck,24.28],.155);
  function build(parent,S){
    const g=new THREE.Group();g.name='主席台南侧登顶外梯与转角平台';parent.add(g);
    g.userData.access={layout,estimated:true,frames:['1.mp4 31.40 / 32.00 / 32.57','7.mp4 42.00']};
    if(Math.abs(S.height-deck)>.001||upper>=S.landingEnd||S.back<=knee)
      throw Error('主席台转台边线与看台标高不一致');
    const mat=(color,kind,light=0x313534)=>{
      const m=new THREE.MeshLambertMaterial({color,emissive:light,emissiveIntensity:.45});
      m.userData.campusSurfaceHint=kind;return m;
    };
    const tread=mat(0x928f8c,'concrete'),riser=mat(0x685956,'paint');
    const slab=mat(0xd9dad6,'paint'),edge=mat(0xaaa69e,'polishedStone');
    const under=mat(0x989796,'paint',0x171919);
    const grain=makeTex(320,128,(c,w,h)=>{
      let seed=920;
      const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      c.fillStyle='#f0f0ed';c.fillRect(0,0,w,h);
      for(let k=0;k<8500;k++){
        c.fillStyle=k%3?'rgba(78,73,65,.15)':'rgba(255,255,246,.61)';
        c.fillRect(rnd()*w,rnd()*h,.36+rnd()*1.59,.55+rnd()*.9);
      }
    });
    tread.map=grain;riser.map=grain;
    const bright=mat(0xe9e7d8,'paint',0x757778),dark=mat(0x5d5e58,'paint');
    const steel=mat(0xa1aaa9,'metal'),cap=mat(0xc8d0ce,'metal',0x737774);
    const glazing=new THREE.MeshPhongMaterial({color:0x273341,transparent:true,opacity:.72,
      specular:0x64747a,shininess:48,depthWrite:false,side:THREE.DoubleSide});
    glazing.userData.campusSurfaceHint='glass';
    const label='南侧登顶梯';
    function box(name,x0,x1,y0,y1,z0,z1,m){
      if(!(x1>x0&&y1>y0&&z1>z0))throw Error(label+' 无效边界 '+name);
      return campusBox(g,label+name,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m);
    }
    const finish=o=>{o.userData.noCollision=true;return o;};
    const barrier=o=>{o.userData.noSupport=true;return o;};
    function rake(name,x0,x1,z0,z1,base0,base1,lo,hi,m){
      const middle=(base0+base1)*.5;
      const b=box(name,x0,x1,middle+lo,middle+hi,z0,z1,m);
      b.updateMatrix();b.matrix.elements[9]=(base1-base0)/(z1-z0);b.matrixAutoUpdate=false;
      return barrier(b);
    }
    // 斜梯梯底跨过蓝色座阶。外缘做连续的白色腰梁，墙在低净空一端托住梯段。
    const depth=zLow-topZ;
    const dz=depth/upperN,dy=(top-deck)/upperN;
    rake('连续斜板',knee,upper,topZ,zLow,top,deck,-.269,-.028,slab);
    for(const x of [knee+.063,upper-.063]){
      rake('上段斜边梁',x-.069,x+.069,topZ,zLow,top,deck,-.291,.01,slab);
      rake('上段白色外沿',x-.074,x+.074,topZ,zLow,top,deck,-.067,.015,bright);
    }
    const slope=z=>deck+(zLow-z)*(top-deck)/depth;
    // 低矮处封至梯底，较高处保留靠主席台一侧的原有通道。避免斜面伸到楼梯出口。
    function support(name,x0,x1,z0,z1,y,trim){
      const h0=slope(z0)-.16-y,h1=slope(z1)-.16-y;
      const base=box(name,x0,x1,y,y+Math.min(h0,h1),z0,z1,trim);
      if(Math.abs(h0-h1)<1e-4)return base;
      const shape=new THREE.Shape();
      shape.moveTo(0,y+Math.min(h0,h1));shape.lineTo(0,y+h0);shape.lineTo(z1-z0,y+h1);shape.closePath();
      const geo=new THREE.ExtrudeGeometry(shape,{depth:x1-x0,bevelEnabled:false});
      const fill=new THREE.Mesh(geo,trim);fill.rotation.y=-Math.PI/2;fill.position.set(x1,0,z0);
      fill.name=label+name+'三角顶';g.add(fill);
    }
    support('上段梯下端墙',S.back,upper,21.72,21.87,deck,under);
    support('上段支撑侧墙',upper-.174,upper,21.87,zLow-.34,deck,under);
    support('上段靠座阶侧墙',S.back,S.back+.18,21.87,zLow-.34,deck,under);
    box('梯侧转角收边',upper,upper+.015,deck,deck+.11,21.72,zLow-.14,dark);
    box('斜板下口承台',knee,upper,S.height-S.rowRise-.19,deck-.074,zLow-.36,zLow,slab);
    box('转角支承侧面',knee+.075,knee+.294,deck-S.rowRise-.1,deck-.026,zLow-.415,zLow,slab);
    // 1 号片 32.00 秒、7 号片 42 秒，转台后有深色竖向分格与浅色水平边。
    // 只做栏墙上的窄窗与檐下收边。未把后方附楼推断成新的室内房间。
    const glassZ0=21.08,glassZ1=27.93,head=6.886,sill=deck+1.004;
    box('转台后侧浅色窗台',66.84,67.31,sill-.012,sill+.092,glassZ0-.084,glassZ1+.084,edge);
    box('转台后沿白色上楣',66.99,67.37,head,7.02,glassZ0-.09,glassZ1+.09,slab);
    for(let j=0;j<=6;j++){
      const a=glassZ0+(glassZ1-glassZ0)*j/6;
      box('转台后沿窗框',67.02,67.16,sill+.092,head,a-.038,a+.038,steel);
      if(j<6)box('转台后沿深色玻璃',67.094,67.112,sill+.092,head,a+.032,a+(glassZ1-glassZ0)/6-.032,glazing);
    }
    for(const y of [sill+.126,head-.06])
      box('转台后沿横挡',67.014,67.16,y-.032,y+.032,glassZ0,glassZ1,steel);
    box('转台后沿短墙',67.04,67.24,sill,7.0,18.86,glassZ0-.039,slab);
    // 下段左扶手与上段外侧扶手在平台内角交汇，不让扶手穿过上段第一阶。
    const dx=(knee-foot)/lowerN,rise=(deck-ground)/lowerN;
    function treadInfo(o,key,index,height){
      o.userData.stair={topY:height};
      o.userData.standTread={key,index,topY:height};
    }
    for(let i=0;i<lowerN;i++){
      const x=foot+i*dx,y=ground+rise*(i+1);
      box('下段石阶基座',x,x+dx,-.031,y-.055,zLow,zHigh,riser);
      const face=box('下段踏面',x,x+dx,y-.055,y,zLow,zHigh,tread);
      treadInfo(face,'lower',i+1,y);
      finish(box('下段浅色踏步前缘',x-.004,x+.071,y-.037,y+.001,zLow+.016,zHigh-.016,bright));
      finish(box('下段防滑槽',x+.083,x+.115,y,y+.002,zLow+.086,zHigh-.086,dark));
      for(const z of [zLow,zHigh]){
        const off=z===zLow?-.066:0;
        box('下段贴面侧板',x,x+dx,-.021,y+.004,z+off,z+off+.066,edge);
      }
    }
    box('转角平台支座',knee,S.back,-.034,deck-.176,zLow,zHigh,slab);
    box('转角平台板',knee,S.back,deck-.176,deck,zLow,zHigh,tread).userData.standTurn=true;
    finish(box('转台贴面接缝',S.back-.035,S.back,deck,deck+.002,zLow,zHigh,dark));
    for(const z of [zLow+.12,zHigh-.12])
      finish(box('平台石面勾缝',knee,S.back,deck,deck+.001,z,z+.012,dark));
    for(let i=0;i<upperN;i++){
      const z=zLow-i*dz,y=deck+(i+1)*dy;
      const step=box('上段踏面',knee,upper,y-dy-.051,y,z-dz,z,tread);
      treadInfo(step,'upper',i+1,y);
      finish(box('上段石质踢面',knee+.065,upper-.065,y-dy+.002,y-.032,z,z+.005,riser));
      finish(box('上段浅色踏步前缘',knee+.006,upper-.006,y-.032,y+.001,z-.055,z+.006,bright));
      finish(box('上段防滑槽',knee+.09,upper-.09,y,y+.002,z-.094,z-.069,dark));
    }

    // 上下段均有高低双扶手。竖向密杆只用在侧向能辨认的上段和屋面入口。
    const tube=new THREE.CylinderGeometry(1,1,1,12);
    function metal(name,a,b,d,m=steel){
      // 扶手使用圆管。标高和粗细在 X 比例修正后计算，避免拐角处圆管变扁。
      if(d<.045)return barrier(campusBeam(g,label+name,a,b,d,m));
      const p=new THREE.Vector3(...a),v=new THREE.Vector3(...b).sub(p);
      const obj=new THREE.Mesh(tube,m);obj.name=label+name;
      obj.position.copy(p).addScaledVector(v,.5);v.x*=sx;
      obj.scale.set(d/2,v.length()+.013,d/2);
      obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
      obj.updateMatrix();
      for(const i of [0,4,8])obj.matrix.elements[i]/=sx;
      obj.matrixAutoUpdate=false;
      g.add(obj);return barrier(obj);
    }
    function joint(x,y,z,side=.048){
      const d=side/sx;
      barrier(box('扶手柱脚',x-d,x+d,y,y+.051,z-side,z+side,steel));
    }
    const h=1.055,left=zLow+.066,right=zHigh-.066,near=knee+.066/sx,far=upper-.066/sx;
    for(const z of [left,right]){
      const x0=foot+.053,x1=z===left?near:knee;
      for(const off of [0,-.161]){
        metal('下段双横扶手',[x0,ground+h+off,z],[x1,deck+h+off,z],off?.036:.059,off?steel:cap);
      }
      // 下段用疏柱和两道腰杆，不横跨转台。最下端向下回收。
      for(const off of [.25,.56])
        metal('下段通长护杆',[x0,ground+rise*.46+off,z],[x1,deck+rise*.46+off,z],.028);
      for(let i=0;i<=6;i++){
        const f=i/6,x=x0+(x1-x0)*f;
        const y=i===6?deck:ground+(1+3*i)*rise;
        metal('下段立柱',[x,y,z],[x,ground+(deck-ground)*f+h,z],.055);
        joint(x,y,z);
      }
    }
    for(const x of [near,far]){
      const z0=x===near?left:zLow-.037,z1=topZ;
      for(const off of [0,-.161,-.82]){
        metal('上段连续扶手',[x,deck+h+off,z0],[x,top+h+off,z1],off?.036:.059,off?steel:cap);
      }
      if(x===far){
        metal('上段起步端柱',[x,deck+dy,z0],[x,deck+h,z0],.056);joint(x,deck+dy,z0);
      }
      for(let i=0;i<upperN;i++)for(const u of [.235,.735]){
        const z=zLow-(i+u)*dz,y=deck+(i+1)*dy;
        const main=i%5===2&&u===.235;
        const level=deck+h+(z0-z)/(z0-z1)*(top-deck);
        metal('上段栏杆竖格',[x,y,z],[x,level-(main?0:.16),z],main?.051:.024);
        if(main)joint(x,y,z);
      }
    }
    // 栏杆一直包到屋面。两端的短折线连接梯段与边栏，楼梯净口保留。
    for(const [a,b] of [[54.30,near],[far,66.50]]){
      const z=18.25,n=Math.ceil((b-a)*sx/.15);
      for(const dir of [0,-.161,-.86]){
        metal('屋面南侧边栏',[a,top+h+dir,z],[b,top+h+dir,z],dir?.036:.059,dir?steel:cap);
      }
      for(let i=0;i<=n;i++){
        const x=a+(b-a)*i/n,post=i%7===0||i===n;
        metal('屋面收口立柱',[x,top,z],[x,top+h-(post?0:.16),z],post?.057:.027);
        if(post)joint(x,top,z);
      }
      const x=a===far?a:b;
      for(const off of [0,-.161,-.82])
        metal('屋面扶手转角',[x,top+h+off,topZ],[x,top+h+(off===-.82?-.86:off),z],off?.036:.059,off?steel:cap);
      metal('屋面收口端柱',[x,top,topZ],[x,top+h,topZ],.057);
    }
    finish(box('屋面入口拼接带',knee,upper,top,top+.002,18.23,18.29,dark));
    batchStaticBoxes(g);
  }
  return {layout,flights,centerZ,centerX,views,starts,build};
})();

// ---------- src/scene/north-buildings.js ----------
/* 高一楼西北侧白楼。1 号片 00:53–60 的五帧逆向航拍可以区分沿街翼和朝院坪的正面。 */
{
  buildJuniorSchool();
  const T=CAMPUS_PLAN.westTower,H=T.roof,D=T.depth,W=T.width;
  const wing=new THREE.Group();wing.name='高一白楼临街长翼与屋顶花园';
  wing.position.set(T.x,0,T.z);wing.userData.plan=T;scene.add(wing);
  const box=(name,x,y,z,w,h,d,m)=>campusBox(wing,name,x,y,z,w,h,d,m);
  const white=new THREE.MeshLambertMaterial({color:0xe7e7e0}),edge=new THREE.MeshLambertMaterial({color:0xc6cbc6});
  const shadow=new THREE.MeshLambertMaterial({color:0x3e5359}),concrete=campusRoofFinish('mid');
  const streetRoom=new THREE.MeshLambertMaterial({map:juniorWindowTexture(13,10)});
  const endTex=makeRecipe(768,2048,(c,w,h)=>{
    c.fillStyle='#e2e1da';c.fillRect(0,0,w,h);
    for(let i=0;i<13;i++){
      const rh=h/13;
      for(const [l,r,n] of [[.14,.47,6],[.71,.80,2],[.84,.92,2]]){
        if(i>9&&l>.53)continue;
        const x=l*w,y=(i+.18)*rh,sw=(r-l)*w,sh=rh*.52;
        c.fillStyle='#bcc5c2';c.fillRect(x-3,y-5,sw+6,sh+8);
        c.fillStyle='#35454e';c.fillRect(x,y,sw,sh);
        c.fillStyle='#8e9b9a';c.fillRect(x,y+sh*.18,sw,4);
        for(let j=1;j<n;j++)c.fillRect(x+sw*j/n-2,y,4,sh);
      }
      if(i>=9){c.fillStyle='#9eaaa9';c.fillRect(0,(i+.90)*rh,w,3);}
    }
  });
  const end=new THREE.MeshLambertMaterial({map:endTex});
  // 转翼前端和高一白楼错角相接，临街面保持与道路平行。
  const wallH=H-4.25;
  box('西北高层北向转翼',W/2,4.25+wallH/2,12.12,W,wallH,24.24,
    [streetRoom,white,concrete,white,white,end]);
  box('西北白楼转翼后部首层',W/2,2.125,12.12,W,4.25,24.24,
    [shadow,shadow,concrete,white,white,shadow]);
  box('白楼沿街柱廊端部实墙',1.34,2.125,D/2,2.68,4.25,D,white);
  box('白楼沿街侧窗后墙',1.48,4.25+wallH/2,D/2,2.66,wallH,D,white);
  const podiumTop=15.68;
  const glass=new THREE.MeshLambertMaterial({map:juniorWindowTexture(10,10,false,true)});
  box('白楼朝街十列廊窗',.008,podiumTop+(H-podiumTop)/2,D/2,.034,H-podiumTop,D,glass);
  const row=(H-podiumTop)/10;
  for(let j=0;j<10;j++){
    const y=podiumTop+j*row;
    box('白楼沿街外廊栏板',-.25,y+.47,D/2,.28,.95,D,white);
    box('白楼沿街外廊暗缝',-.225,y+1.06,D/2,.11,.055,D,shadow);
    box('白楼沿街层间压檐',-.25,y-.10,D/2,.54,.32,D,edge);
  }
  for(let j=0;j<=10;j++)box('沿街窗间立柱',-.18,(podiumTop+H)/2,.15+(D-.3)*j/10,.38,H-podiumTop,.30,white);
  const bottomGlass=new THREE.MeshLambertMaterial({map:juniorWindowTexture(1,10,false,true)});
  for(let i=0;i<3;i++){
    const y=4.25+i*(podiumTop-4.25)/3;
    box('白楼下段通长廊窗',-.026,y+1.89,D/2,.06,3.62,D,bottomGlass);
    box('白楼下段水平实墙',-.21,y+.74,D/2,.41,1.56,D,white);
    box('白楼下段水平过梁',-.21,y+3.56,D/2,.41,.62,D,white);
    for(const z of [.27,4.16,27.8,D-.30])box('白楼下段窗间墩',-.24,y+2.25,z,.48,2.63,.53,white);
  }
  box('高层转翼屋顶平台',W/2-.24,H+.073,D/2,W+.64,.24,D+.15,concrete);
  for(const z of [.15,D-.15])box('白楼转翼屋面横向女儿墙',W/2-.19,H+.57,z,W+.68,.94,.26,white);
  for(const x of [-.28,W-.1])box('白楼转翼屋面纵向女儿墙',x,H+.57,D/2,.25,.94,D,white);
  const soil=new THREE.MeshLambertMaterial({color:0x79713a}),plant=new THREE.MeshLambertMaterial({color:0x668038});
  const silver=new THREE.MeshLambertMaterial({color:0xc3cbd0});silver.userData.campusSurfaceHint='metal';
  const rootH=H+.19;
  box('转翼屋面草坪',5.4,rootH+.095,17.6,10.5,.18,33.9,soil);
  box('设备水管走线槽',13.03,rootH+.19,17.65,3.44,.44,31.55,concrete);
  box('转翼花园北角机房',18.14,rootH+1.66,2.30,3.20,3.33,3.89,white);
  box('转翼小机房屋盖',18.14,rootH+3.37,2.30,3.42,.16,4.12,concrete);
  box('转翼花园南端设备间',4.95,rootH+1.04,33.80,8.25,2.10,4.18,white);
  box('花园设备间屋面',4.95,rootH+2.13,33.80,8.4,.18,4.24,concrete);
  box('花园设备间暗色横窗',4.95,rootH+1.12,31.68,5.8,.70,.055,shadow);
  const tankGeo=new THREE.CylinderGeometry(1.06,1.06,2.48,24),lipGeo=new THREE.CylinderGeometry(1.09,1.09,.06,24);
  const shrubGeo=new THREE.IcosahedronGeometry(1,1);
  // 背面可辨八个银色顶盖，靠近北端的两个相距很近。
  for(const [i,zz] of [4.4,6.83,10.9,15.0,19.1,23.2,27.3,31.4].entries()){
    const tank=new THREE.Mesh(tankGeo,silver);tank.position.set(13.13,rootH+1.73,zz);tank.name='白楼屋顶圆柱形水罐';wing.add(tank);
    for(const dy of [.53,1.29,2.17,2.94]){
      const lip=new THREE.Mesh(lipGeo,edge);lip.position.set(13.13,rootH+dy,zz);lip.name='水罐金属箍';wing.add(lip);
    }
    box('水罐底座',13.13,rootH+.45,zz,2.39,.19,2.31,white);
    box('水罐横向接管',11.62,rootH+.67,zz,1.29,.13,.13,silver);
    for(let j=0;j<3;j++){
      const shrub=new THREE.Mesh(shrubGeo,plant);
      const s=1.12+.52*Math.sin(i*3.41+j*2.1);
      shrub.position.set(j===2?16.05:8.53-3.5*j,rootH+s*.77,zz+.31*j);
      shrub.scale.set(s*1.16,j===1?s*.5:s,s*.98);shrub.rotation.y=i;
      shrub.name='转翼屋顶小乔木树冠';wing.add(shrub);
    }
  }
  box('水罐通长管线',11.17,rootH+.66,18,.12,.12,30.5,silver);
  batchStaticBoxes(wing);
  // 高出半层的机房和两只横卧的不锈钢罐，位置以老视频屋顶为准。
  const upper=new THREE.Group();upper.name='高一白楼顶层机房与横罐';juniorSite.add(upper);
  const trim=(n,x,y,z,w,h,d,m)=>campusBox(upper,n,x,y,z,w,h,d,m);
  const roof1=H+3.84;
  trim('白楼顶开廊旁机房',-51.15,H+1.96,-125.63,23.9,3.71,11.78,white);
  trim('白楼顶机房窗阵',-51.15,H+1.83,-131.55,23.9,3.41,.12,new THREE.MeshLambertMaterial({map:juniorWindowTexture(1,5)}));
  trim('白楼顶机房压顶',-51.15,roof1,-125.63,24.23,.23,11.98,concrete);
  for(const z of [-131.54,-119.74])trim('机房天面挡水沿',-51.15,roof1+.29,z,24.4,.46,.24,edge);
  for(const x of [-63.14,-39.16])trim('机房天面挡水沿',x,roof1+.29,-125.64,.23,.46,11.89,edge);
  for(const z of [-126.66,-123.23]){
    const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.96,.96,5.44,24),silver);
    barrel.name='机房屋面横卧圆罐';barrel.rotation.z=Math.PI/2;barrel.position.set(-53.19,roof1+1.25,z);upper.add(barrel);
    for(const x of [-55.3,-51.1])trim('机房屋面横罐支座',x,roof1+.43,z,.39,.72,2.14,edge);
  }
  batchStaticBoxes(upper);
}

/* 东北侧高层（照片右侧的白色高楼）及连接楼 */
{
  // 西南屋角是两张俯视图与 2 号片 00:16、00:57 的共同参照。长边顺山脚向北。
  const T=CAMPUS_PLAN.eastTower,lift=2.6,rw=T.width,rd=T.depth,rh=T.roof-lift,rx=rw/2,rz=-rd/2;
  const eastWing=new THREE.Group();eastWing.name='高一东端依山高层与裙房';
  eastWing.position.set(T.x,0,T.z);eastWing.rotation.y=THREE.MathUtils.degToRad(T.degrees);
  eastWing.userData.plan=T;scene.add(eastWing);
  // 照片 02 右侧十二层白楼：左侧面为成对内凹结构窗网，右侧面为三跨深阴影开敞阳台外廊
  const gridGrain=prepareSpeckle(2400,.035,false);
  const neGridTex = makeRecipe(1024, 2048, (g, w, h) => {
    g.fillStyle = '#d4d6d0'; g.fillRect(0, 0, w, h);
    const cols = 11, rows = 12, padX = 62, padY = 34;
    const cw = (w - padX * 2) / cols, ch = (h - padY * 2) / rows;
    for (let r = 0; r < rows; r++) {
      const y = padY + r * ch;
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(padX, y + 6, w - padX * 2, 5);
      g.fillStyle = '#dfe1db'; g.fillRect(0, y + ch - 10, w, 10);
      for (let c = 0; c < cols; c++) {
        const x = padX + c * cw;
        g.fillStyle = '#b4b7b0'; g.fillRect(x + cw * 0.10, y + ch * 0.16, cw * 0.80, ch * 0.62);
        const darkGlass = (r + c) % 4 === 0 ? '#37484e' : '#25343a';
        g.fillStyle = darkGlass;
        g.fillRect(x + cw * 0.15, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.fillRect(x + cw * 0.54, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.strokeStyle = '#cfd4cf'; g.lineWidth = 2;
        g.strokeRect(x + cw * 0.15, y + ch * 0.22, cw * 0.31, ch * 0.50);
        g.strokeRect(x + cw * 0.54, y + ch * 0.22, cw * 0.31, ch * 0.50);
      }
    }
    gridGrain(g,w,h);
  });
  const loggiaGrain=prepareSpeckle(2200,.03,false);
  const neLoggiaTex = makeRecipe(1024, 2048, (g, w, h) => {
    g.fillStyle = '#dfe1db'; g.fillRect(0, 0, w, h);
    const rows = 12, padX = 52, padY = 34, ch = (h - padY * 2) / rows;
    const bays = [[0.14, 0.22], [0.41, 0.22], [0.68, 0.22]];
    for (let r = 0; r < rows; r++) {
      const y = padY + r * ch;
      // Side small stairwell window on far left pier (visible in photo 02)
      g.fillStyle = '#2c3b41'; g.fillRect(padX * 0.62, y + ch * 0.26, 32, ch * 0.40);
      g.strokeStyle = '#cfd4cf'; g.lineWidth = 2; g.strokeRect(padX * 0.62, y + ch * 0.26, 32, ch * 0.40);
      bays.forEach(([bx, bw], bIdx) => {
        const x = w * bx, ww = w * bw;
        const lg = g.createLinearGradient(0, y + ch * 0.14, 0, y + ch * 0.58);
        lg.addColorStop(0, '#222d31'); lg.addColorStop(0.55, '#354348'); lg.addColorStop(1, '#4b585c');
        g.fillStyle = lg; g.fillRect(x, y + ch * 0.14, ww, ch * 0.44);
        // Back wall door/window frames inside recessed balcony
        g.strokeStyle = 'rgba(195,204,200,0.45)'; g.lineWidth = 2;
        g.strokeRect(x + ww * 0.14, y + ch * 0.20, ww * 0.34, ch * 0.36);
        g.strokeRect(x + ww * 0.54, y + ch * 0.20, ww * 0.32, ch * 0.36);
        // Top guardrail bar + solid white balcony parapet & drip shadow
        g.fillStyle = '#9aa3a0'; g.fillRect(x, y + ch * 0.52, ww, 3);
        g.fillStyle = '#e7e9e3'; g.fillRect(x, y + ch * 0.58, ww, ch * 0.32);
        g.fillStyle = '#b4b9b3'; g.fillRect(x, y + ch * 0.90, ww, ch * 0.05);
      });
      g.fillStyle = '#e4e6e0'; g.fillRect(0, y + ch - 8, w, 8);
    }
    loggiaGrain(g,w,h);
  });
  const neGridMat = new THREE.MeshLambertMaterial({ map: neGridTex });
  const neLoggiaMat = new THREE.MeshLambertMaterial({ map: neLoggiaTex });
  const neCapMat = new THREE.MeshLambertMaterial({ color: 0xd4d5ce });
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(rw, rh, rd),
    [neLoggiaMat, neGridMat, neCapMat, neCapMat, neLoggiaMat, neGridMat]
  );
  tower.position.set(rx, lift + rh / 2, rz);
  eastWing.add(tower);
  const towerCap = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.6, 0.5, rd + 0.6), neCapMat);
  towerCap.position.set(rx, lift + rh + 0.25, rz);
  eastWing.add(towerCap);
  tower.name='高一楼东北侧十二层白色高楼';tower.userData.photoReference='操场看高一平台与矮房.png';tower.userData.floors=12;
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(rw + 2, 2.6, rd + 2),
    new THREE.MeshLambertMaterial({ color: 0xc8cac3 })
  );
  podium.position.set(rx, 1.3, rz);
  eastWing.add(podium);
  const pent = new THREE.Mesh(new THREE.BoxGeometry(11, 2.2, 8), new THREE.MeshLambertMaterial({ color: 0xdfe0d8 }));
  pent.position.set(rx + 2, lift + rh + 1.4, rz + 2);pent.name='东北白高楼低矮屋面机房';
  eastWing.add(pent);
  const parapet=new THREE.MeshLambertMaterial({color:0xdcdfd8});
  for(const z of [rz-rd/2,rz+rd/2])campusBox(eastWing,'东北白高楼平屋顶女儿墙',rx,lift+rh+.7,z,rw+.6,.45,.28,parapet);
  for(const x of [rx-rw/2,rx+rw/2])campusBox(eastWing,'东北白高楼平屋顶女儿墙',x,lift+rh+.7,rz,.28,.45,rd+.6,parapet);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 5), new THREE.MeshLambertMaterial({ color: 0x8e9498 }));
  ant.position.set(rx + 10, lift + rh + 1.6, rz - 3);
  eastWing.add(ant);
  const plantMat2 = new THREE.MeshLambertMaterial({ color: 0x3b632f, flatShading: true });
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 0), plantMat2);
    p.position.set(rx + 11 - i * 4, lift + rh + 0.9, rz + (i % 2 ? 5 : -4));
    p.scale.set(1, 0.8, 1);
    eastWing.add(p);
  }

  // 长楼与右侧高层之间的三层白色横窗连接裙楼（对照 02 实拍中央偏右低层裙房）
  const cx2=84.1,cz2=-126.95,w2=44.2,d2=18,h2=10.8;
  const podiumWinTex = makeRecipe(1024, 512, (g, w, h) => {
    g.fillStyle = '#dcded8'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++) {
      const fh = h / 3, y = r * fh;
      g.fillStyle = '#253338'; g.fillRect(36, y + fh * 0.22, w - 72, fh * 0.44);
      g.fillStyle = '#e4e6e0';
      for (let c = 1; c < 6; c++) g.fillRect(36 + c * (w - 72) / 6 - 5, y + fh * 0.20, 10, fh * 0.48);
      g.fillRect(0, y + fh * 0.68, w, fh * 0.28);
      g.fillStyle = '#adb2ac'; g.fillRect(0, y + fh - 6, w, 6);
    }
  });
  addBuilding(cx2, cz2, w2, d2, h2, podiumWinTex, 0xd4d6cf, lift,juniorSite);
  const pod2 = new THREE.Mesh(
    new THREE.BoxGeometry(w2 + 2, 2.6, d2 + 2),
    new THREE.MeshLambertMaterial({ color: 0xc8cac3 })
  );
  pod2.position.set(cx2, 1.3, cz2);
  juniorSite.add(pod2);
  // 端楼前三层水平窗列向右延续至转角，右侧贴山有低平台。
  for(const side of [-1,1])for(let f=0;f<3;f++){
    campusBox(juniorSite,'高一东翼连楼红檐',cx2,2.9+f*3.6,cz2+side*d2*.5,w2,.46,.48,
      new THREE.MeshLambertMaterial({color:0x994435}));
  }
  const annexWall=new THREE.MeshLambertMaterial({map:juniorWindowTexture(3,11)});
  campusBox(eastWing,'高一东北楼底层接廊',rw/2,6.71,2.33,rw,13.42,4.72,
    [annexWall,annexWall,neCapMat,neCapMat,annexWall,neCapMat]);
  for(let i=0;i<=3;i++){
    campusBox(eastWing,'高一东北底层浅白层线',rw/2,2.53+3.56*i,4.71,rw,.27,.37,neCapMat);
  }
  const rim=campusRoofFinish('pale');
  for(let k=0;k<12;k++){
    const y=lift+k*rh/12;
    campusBox(eastWing,'东侧高层阳台实心栏板',rw*.556,y+.68,.13,rw*.795,1.04,.38,neCapMat);
    campusBox(eastWing,'东侧高层阳台白色檐带',rw*.556,y+.05,.18,rw*.812,.31,.58,neCapMat);
  }
  for(const u of [.147,.385,.425,.657,.695,.927]){
    campusBox(eastWing,'东北白楼廊柱',rw*u,lift+rh/2,.118,.31,rh,.35,neCapMat);
  }
  campusBox(eastWing,'东翼设备屋面',rx,T.roof+.55,rz,rw+.18,.11,rd+.18,rim);
  const machine=new THREE.MeshLambertMaterial({color:0xa1a7a3});
  for(let i=0;i<9;i++){
    const u=1.86+i*(rw-3.72)/8;
    campusBox(eastWing,'高一东北楼顶灰色机组',u,T.roof+1.37,-2.58,2.65,1.5,1.53,machine);
    const fan=new THREE.Mesh(new THREE.CylinderGeometry(.59,.59,.12,14),neCapMat);
    fan.position.set(u,T.roof+2.14,-2.58);fan.name='东翼天面设备风口';eastWing.add(fan);
  }
  batchStaticBoxes(eastWing);
}

/* 高一楼背面、错层屋顶和附属楼。 */
{
  const group = new THREE.Group(); group.name = '高一楼背面及屋顶细节'; juniorSite.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xece9df });
  const gray = new THREE.MeshLambertMaterial({ color: 0x88948f });
  const red = new THREE.MeshLambertMaterial({ color: 0xa94e3c });
  const metal = new THREE.MeshLambertMaterial({ color: 0xc4ccc8 });
  // 仅梯间保留原立面，教室背窗与临廊窗均为贯通开口。
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(12, 21.6),
    new THREE.MeshLambertMaterial({ map: campusWindows(6, 3, '#a54d3d') }));
  rear.name = '高一西梯北向背立面'; rear.rotation.y = Math.PI; rear.position.set(-32, 13.4, -139.025); group.add(rear);
  campusBox(group, '高一楼西端楼梯间', -44.5, 14.7, -136, 13, 24.2, 9, white);
  campusBox(group, '西端楼梯间平屋面', -44.5, 26.96, -136, 13.5, 0.3, 9.5, gray);
  [-140.5, -131.5].forEach(z => campusBox(group, '', -44.5, 27.35, z, 13.5, 0.5, 0.22, red));
  const stairWin = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 21),
    new THREE.MeshLambertMaterial({ map: campusWindows(6, 3) }));
  stairWin.rotation.y = Math.PI; stairWin.position.set(-44.5, 14.1, -140.515); group.add(stairWin);
  const southStairWin=new THREE.Mesh(new THREE.PlaneGeometry(13,24.2),new THREE.MeshLambertMaterial({map:juniorWindowTexture(6,3)}));
  southStairWin.position.set(-44.5,14.7,-131.48);southStairWin.name='高一楼白色转角楼南窗墙';group.add(southStairWin);
  for (let f = 0; f < 6; f++) for (let c = 0; c < 8; c++) {
    campusBox(group, '高一楼背面空调', -31 + c * 12, 4.1 + f * 3.6, -139.28, 0.70, 0.46, 0.42, metal);
  }

  // 高一楼北向低院接临山侧白楼，背面和楼前高差由裙房过渡。
  const roof=campusRoofFinish('mid');
  campusBox(group,'高一楼东端后附属楼',88.45,6.67,-142.55,33.21,13.34,13.13,
    [white,white,roof,white,white,new THREE.MeshLambertMaterial({map:juniorWindowTexture(3,8)})]);
  campusBox(group,'附属楼设备屋面',88.45,13.48,-142.55,33.49,.27,13.2,roof);
  // 项目卫星图中出现的大面积亮色格架与两段航拍的时代不同，本体以航拍露天屋面为准。
  for(let i=0;i<4;i++){
    const tank=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,1.8,12),metal);
    tank.position.set(83+i*5.8,14.65,-143);tank.name='连接楼屋顶小罐';group.add(tank);
    campusBox(group,'屋顶设备机座',83+i*5.8,13.73,-143,2.3,.3,2.3,white);
  }
  batchStaticBoxes(group);
}

// 2 号片 00:16 的浅池边有竖杆。旗帜位于场内主席台前。
{
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.062,.115,13.7,10),new THREE.MeshLambertMaterial({color:0xb2babe}));
  pole.name='高一浅池旁细杆';pole.position.set(32,10.25,-108);juniorSite.add(pole);
}

/* ==========================================================
   东侧小礼台（升旗台，约一层半高）
   ========================================================== */
{
  const cz = 0;
  const stoneDark = new THREE.MeshLambertMaterial({ color: 0xb8a087 });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0xe9d8bd });

  // vedio/1.mp4 00:30–00:36，已改造为红褐色壁龛与两翼双窗。旧照中的敞开式台后看台已撤。
  const pavilion=new THREE.Group();pavilion.name='东侧红石浮雕主席台';standSite.add(pavilion);
  const box=(name,x,y,z,w,h,d,m)=>campusBox(pavilion,name,x,y,z,w,h,d,m);
  const redStone=new THREE.MeshLambertMaterial({color:0x995953});
  const ledge=new THREE.MeshLambertMaterial({color:0x763e38});
  const pallid=new THREE.MeshLambertMaterial({color:0xc1b3a3});
  const dark=new THREE.MeshLambertMaterial({color:0x202326});
  const glass=new THREE.MeshLambertMaterial({color:0x425559});
  const rose=new THREE.MeshLambertMaterial({color:0xb77870});
  box('礼台整块石台',59.5,.45,0,13.8,.90,36.6,stoneDark);
  box('礼台灰色台面',59.5,.914,0,13.8,.028,36.6,pallid);
  for(let i=0;i<4;i++){
    const top=.14+.197*(i+1);
    box('主席台正面宽石阶',50.5+.6*i,top/2,0,.6,top,36.6,ledge);
    box('主席台石阶踏面',50.5+.6*i,top-.024,0,.60,.048,36.61,redStone);
  }
  box('主席台浮雕后墙',65,4.27,0,2,7.3,23,ledge);
  // 南侧登顶梯穿过顶檐后侧，短檐只保留在洞口两边。
  const {knee,upper,topZ}=standAccess.layout;
  box('主席台顶檐砖红横梁',60,7.33,(topZ-18.8)/2,13.4,1.35,18.8+topZ,redStone);
  for(const [a,b] of [[53.30,knee],[upper,66.70]])
    box('主席台南侧梯井檐边',(a+b)/2,7.33,(18.8+topZ)/2,b-a,1.35,18.8-topZ,redStone);
  box('上檐暗色电子屏',53.23,7.39,0,.16,.86,26.3,dark);
  for(const sign of [-1,1]){
    box('礼台侧厅',60,4.15,sign*14.10,12.1,6.95,8.3,redStone);
    box('礼台侧厅暗红勒脚',53.83,1.09,sign*14.10,.28,.55,8.3,ledge);
    for(let y=1.7;y<7.1;y+=.69)box('石面横向分缝',53.937,y,sign*14.1,.032,.023,8.22,ledge);
    box('两翼竖向浅色装饰带',53.74,4.13,sign*17.31,.46,5.79,1.34,rose);
    for(const [z,y,h,w] of [[15.68,4.3,4.96,1.28],[11.98,3.13,1.66,1.38]]){
      box('竖窗浅框',53.84,y,z*sign,.25,h+.24,w+.22,pallid);
      box('竖窗玻璃',53.69,y,z*sign,.045,h,w,glass);
      box('竖窗中梃',53.64,y,z*sign,.05,h,.055,pallid);
      for(let j=1;j<=Math.floor(h);j++)box('竖窗横格',53.64,y-h/2+h*j/(1+Math.floor(h)),z*sign,.06,.045,w,pallid);
    }
    box('两翼门柱外框',53.86,4.08,sign*10.02,.56,6.42,.39,ledge);
    box('壁龛侧厚墙',58.4,3.94,sign*9.93,9.1,6.24,.28,redStone);
    const t=makeTex(128,640,(g,w,h)=>{
      g.fillStyle='#a76760';g.fillRect(0,0,w,h);g.font='bold 78px KaiTi,serif';g.textAlign='center';g.textBaseline='middle';
      // 航拍无法逐字确认原文，仅作水磨石刻面与分隔线。
      g.strokeStyle='#95534d';g.lineWidth=2;g.strokeRect(6,6,w-12,h-12);speckle(g,w,h,1000,.11,false);
    });
    const scroll=new THREE.Mesh(new THREE.PlaneGeometry(1.14,5.56),filmSurface(sign<0?'leftTablet':'rightTablet',t));
    scroll.rotation.y=-Math.PI/2;scroll.position.set(53.48,4.14,sign*17.31);scroll.name='主席台竖匾原片裁片';pavilion.add(scroll);
  }
  // 1.mp4 第 1030 帧的整块壁龛浮雕。离线检查器没有图片解码时沿用绘制的剪影。
  const relief=makeTex(1536,400,(g,w,h)=>{
    g.fillStyle='#a86d5e';g.fillRect(0,0,w,h);speckle(g,w,h,6200,.11,false);
    function stroke(points,width){
      g.lineWidth=width;g.lineCap=g.lineJoin='round';
      g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
    }
    for(const pass of [1,0]){
      g.save();g.translate(pass*3,pass*5);g.strokeStyle=g.fillStyle=pass?'#d09b85':'#854f44';
      for(let j=0;j<3;j++)stroke([[56,335+j*10],[534,329+j*10],[651,296+j*10],[1020,296+j*10],[1142,330+j*10],[1460,330+j*10]],4);
      for(const [x,y,k] of [[154,123,1.12],[267,143,1.03],[407,177,.87],[633,183,.73],[783,132,1.14],[1013,173,.82],[1234,123,.94],[1381,159,.82]]){
        g.save();g.translate(x,y);g.scale(k,k);g.rotate(Math.sin(x)*.28);
        g.beginPath();g.arc(16,-32,16,0,2*Math.PI);g.fill();
        stroke([[12,-7],[-9,62]],32);stroke([[6,8],[48,38],[80,10]],13);stroke([[6,8],[-30,5],[-67,44]],13);
        stroke([[-9,60],[39,82],[50,152]],19);stroke([[-9,60],[-46,120],[-110,114]],17);g.restore();
      }
      g.strokeRect(12,12,w-24,h-24);g.restore();
    }
  });
  const art=new THREE.Mesh(new THREE.PlaneGeometry(19.28,4.83),filmSurface('relief',relief));
  art.position.set(63.91,4.1,0);art.rotation.y=-Math.PI/2;art.name='主席台体育主题浮雕';pavilion.add(art);
  box('浮雕下通长陈列台',62.2,1.32,0,1.18,.79,18.7,redStone);
  box('陈列台深色石材上沿',62.2,1.75,0,1.34,.09,18.84,ledge);
  const steel=new THREE.MeshLambertMaterial({color:0xc8ccca});
  for(let k=0;k<11;k++){
    const z=-17.6+3.52*k;
    box('屋顶彩旗杆',54.4,9,z,.044,1.96,.044,steel);
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(.56,1.30),new THREE.MeshLambertMaterial({
      side:THREE.DoubleSide,color:[0xce253b,0xe5a1ab,0x46b585,0xefc34e,0x3ab5c4][k%5]}));
    banner.rotation.y=-1.20;banner.position.set(54.47,9.28,z+.27);banner.name='主席台屋面彩旗';pavilion.add(banner);
  }
  batchStaticBoxes(pavilion);

  // 新航拍中为可上人的灰色平屋顶，米白檐口和前后金属护栏。
  const canopyMat = new THREE.MeshLambertMaterial({ color: 0xa7c0b8 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(13, 0.32, 37), canopyMat);
  roof.position.set(60.2, 7.98, cz);
  roof.name = '礼台屋顶平台';
  standSite.add(roof);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 37.3), redStone);
  fascia.position.set(53.61, 7.93, cz);
  standSite.add(fascia);
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc4c8c4 });
  for(let i=0;i<=30;i++)campusBox(standSite,'礼台顶栏立杆',54.3,8.57,-18+i*1.2,.045,.86,.045,railMat);
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 36), railMat);
  topRail.position.set(54.3, 9.0, cz);
  standSite.add(topRail);
  const rearRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 36.8), railMat);
  rearRail.position.set(66.5, 9.5, cz);
  standSite.add(rearRail);
  for (let z = -18.2; z <= 18.2; z += 0.38) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.36, 0.035), railMat);
    bar.position.set(66.5, 8.82, z);
    standSite.add(bar);
  }
  // 南侧护栏随上段外梯统一收口。
  {
    const z=-18.25,stop=66.5;
    const endRail = new THREE.Mesh(new THREE.BoxGeometry(stop-54.3, 0.07, 0.07), railMat);
    endRail.position.set((stop+54.3)/2, 9.0, z);
    standSite.add(endRail);
    for (let x = 54.4; x <= stop; x += 1.2) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.86, 0.045), railMat);
      post.position.set(x, 8.57, z);
      standSite.add(post);
    }
  }

  // 前置国旗杆。04 号旧照中的旗帜投影在靠礼台的一侧，旧旗台底部被遮住。
  const flagGroup=new THREE.Group();flagGroup.name='主场升旗台';scene.add(flagGroup);
  const poleMat2 = new THREE.MeshLambertMaterial({ color: 0xc8c8c4 });
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(.067,.093,16.3,10),poleMat2);
  fp.position.set(32.95,8.4,cz);fp.name='田径场内侧国旗杆';flagGroup.add(fp);
  const flagBase=new THREE.MeshLambertMaterial({color:0x996755});
  campusBox(flagGroup,'升旗台浅色石座',32.95,.20,0,3.4,.20,4.32,flagBase);
  campusBox(flagGroup,'升旗台石座第二阶',32.95,.35,0,2.96,.10,3.92,new THREE.MeshLambertMaterial({color:0xb4816b}));
  const fpTop=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshLambertMaterial({color:0xd8b04a}));
  fpTop.position.set(32.95,16.55,cz);flagGroup.add(fpTop);
  // 固定边落在旗杆上，旗面沿 Z 轴展开。
  const fg2=new THREE.PlaneGeometry(3.4,2.24,18,8).translate(1.7,-1.12,0);
  const fp2 = fg2.attributes.position;
  for (let i = 0; i < fp2.count; i++) {
    const x = fp2.getX(i);
    const w=fp2.getY(i);
    fp2.setY(i,w-.072*x*x+.07*Math.sin(x*3.12)*x);
    fp2.setZ(i,(.15+.07*x)*Math.sin(x*2.27+w*.57)*Math.min(1,x*1.8));
  }
  fg2.computeVertexNormals();
  const flag2 = new THREE.Mesh(fg2, new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide }));
  flag2.position.set(32.95,16.34,cz);
  flag2.rotation.y=-1.345;
  flag2.name='主场国旗';flagGroup.add(flag2);
  flagGroup.children.forEach(o=>o.userData.noBatch=true);
  const oldPole=new THREE.Group();oldPole.name='早期照片中旗帜位置推算';oldPole.visible=false;
  oldPole.userData.comparisonOnly=true;scene.add(oldPole);
  for(const o of [fp,fpTop,flag2])oldPole.add(o.clone());
  oldPole.children[2].rotation.y=-.48;
  oldPole.position.set(13.18,.065,0);oldPole.scale.y=.75;
  // 台前已由连接跑道的红色塑胶面统一铺装。

}

// ---------- src/scene/marked-east.js ----------
/* 五个楼内梯位。端墙方孔梯沿用原踏面。其余四处在内湖折线变换完成后，
 * 直接按世界坐标开楼板洞，避免楼板和扶手在折角处受到不同的非线性挤压。
 * 方向取箭尾至箭尖的上行方向。宽、级数和转台与层高适配，非实测。 */
const eastMarked=(()=>{
  const wells={},head={west:63.52,bend:88.2,beyond:91.92,classEnd:99.86};
  // 蓝棚南端的两根斜箭头落在临湖无窗墙后。两跑沿回折楼的斜向布置，从三楼开始。
  // 与原林端 4→5 单跑分开，楼板洞和逐级实体用同一坐标，免去第二次平面扭曲。
  const upper={id:'east-upper',name:'短桥南端三至五层折返梯',origin:[104.98,51.46],angle:.518,
    from:3,storeys:5,stepCount:12,going:3.38,span:1.49,landing:1.44,rightFirst:true,offset:0};
  function plan(p){
    const {straight,span,going,landing,angle,origin}=p;
    const lane=straight?0:span/2+.085,edge=lane+span/2+.028,last=going+landing;
    const X=Math.cos(angle),Z=Math.sin(angle);
    const at=(s,y,t)=>[origin[0]+X*s+Z*t,y,origin[1]-Z*s+X*t];
    const xy=(s,t)=>{const [x,,z]=at(s,0,t);return [x,z];};
    const hole=[xy(-edge,0),xy(edge,0),xy(edge,last),xy(-edge,last)];
    return {lane,edge,last,at,xy,hole};
  }
  function cutUpper(shape,floor){
    if(floor<=upper.from||floor>upper.storeys)return;
    const inv=eastSite.matrix.clone().invert();
    const points=plan(upper).hole.map(([x,z])=>{
      const p=new THREE.Vector3(x,0,z).applyMatrix4(inv);
      return new THREE.Vector2(p.x,-p.z);
    });
    const aperture=new THREE.Path(points);aperture.closePath();shape.holes.push(aperture);
  }
  function create(parent,p,white,slab,blue){
    const {id,name,origin,angle,planks,storeys,stepCount,going,span,landing}=p;
    const straight=p.straight===true,from=p.from??(straight?4:1);
    const {lane,edge,last,at,xy,hole}=plan(p),first=p.rightFirst?lane:-lane;
    const well=new THREE.Group();well.name=name;parent.add(well);
    const box=(title,a,b,y,h,z0,z1,m)=>{
      const [x,,z]=at((a+b)/2,y,(z0+z1)/2);
      const o=campusBox(well,title,x,y,z,b-a,h,z1-z0,m);o.rotation.y=angle;return o;
    };
    const rail=(key,a,b,y,c,d)=>schoolStairs.rail(well,key,at(a,y,b),at(c,y,d));
    const pl=arr=>arr.map(([x,z])=>new THREE.Vector2(x,-z));
    const landingAt=k=>+(EAST_SCHOOL.baseY+(p.offset??.02)+k*EAST_SCHOOL.floorH).toFixed(6);
    const mark=wells[id]={id,name,origin,angle,storeys,stepCount,going,span,landing,lane,edge,straight,hole,
      vacancies:[],paths:[],halfLevels:[],from,until:storeys,estimated:true};
    well.userData.markedStair=mark;
    const near=straight?1.067:.79,inner=lane-span/2+.042;
    for(let f=1;f<=storeys;f++){
      const y=landingAt(f-1),open=f>from;
      if(open)mark.vacancies.push(f);
      // 弧形东翼的三至五楼已在连续走廊剖分时开洞，保留桥头的原板厚和原轮廓。
      if(planks){
        const surface=new THREE.Shape(pl(planks));surface.closePath();
        if(open){
          const aperture=new THREE.Path(pl(hole));aperture.closePath();surface.holes.push(aperture);
        }
        const geometry=new THREE.ExtrudeGeometry(surface,{depth:.24,bevelEnabled:false});
        geometry.rotateX(-Math.PI/2);
        const slabPart=new THREE.Mesh(geometry,slab);
        slabPart.position.y=y-.24;slabPart.name=name+(open?'梯洞周边楼板':'通行楼板');
        slabPart.userData.landingLevel=f;well.add(slabPart);
      }
      if(f<from)continue;
      if(straight){
        if(f===5){
          // 出口在图上端。五楼沿洞两长边及四楼起步上方收边，抵达端不横栏。
          for(const side of [-1,1])rail('四五层直梯五楼侧护栏',side*edge,0,y,side*edge,going);
          rail('直梯低端上方洞边栏',-edge,0,y,edge,0);
        }
        if(f!==4)continue;
        const over=landingAt(4);
        schoolStairs.flight(well,{id,floor:4,lane:0,space:'world',width:span,count:stepCount,
          start:at(0,y,0),end:at(0,over,going),name:'高二四至五层单向直跑踏步',kind:'eastStair',outer:[-1,1],closedGuard:true,treadsOnly:true});
        mark.paths.push([at(0,y,-near),at(0,over,going+near)]);
        continue;
      }
      if(open){
        rail('整层后缘通长栏',-edge,last,y,edge,last);
        for(const v of [-edge,edge])rail('整层梯井侧栏',v,0,y,v,last);
      }
      if(f===storeys){
        rail('最高层梯口防护',Math.sign(first)*edge,0,y,-Math.sign(first)*inner,0);continue;
      }
      const half=landingAt(f-1)+1.8,over=landingAt(f);
      mark.halfLevels.push(half);
      const cfg={id,floor:f,space:'world',width:span,count:stepCount,outer:[Math.sign(first)],treadsOnly:true,closedGuard:true,
        parapet:p.rightFirst?.92:0,
        name:id==='east-upper'?'短桥三至五楼折返梯踏步':'高二连接处双跑楼梯踏步',kind:'eastStair'};
      schoolStairs.flight(well,{...cfg,lane:0,start:at(first,y,0),end:at(first,half,going)});
      schoolStairs.flight(well,{...cfg,lane:1,start:at(-first,half,going),end:at(-first,over,0)});
      box('高二双跑楼梯中间平台',-edge,edge,half-.114,.228,going,last,slab);
      box('半层白色托梁',-edge,edge,half-.28,.22,last-.21,last,white);
      box('半层浅蓝瓷带',-edge,edge,half-.166,.135,last,last+.017,blue);
      rail('半层平台回身栏',-edge,last-.056,half,edge,last-.056);
      for(const v of [-edge+.061,edge-.061])
        rail('半层侧护栏',v,going,half,v,last-.056);
      for(const [t,h] of f>from?[[going,half],[0,y]]:[[going,half]])
        schoolStairs.returnRail(well,'转台内圈扶手',xy(-inner,t),xy(inner,t),h,.15);
      const turn=going+landing*.5;
      mark.paths.push([at(first,y,-near),at(first,half,turn),at(-first,half,turn),at(-first,over,-near)]);
    }
    batchStaticBoxes(well);
    return mark;
  }
  function perimeter(fn,x0,x1,z0,z1){
    const arc=[],ends=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
    for(let i=0;i<4;i++){
      const [x,z]=ends[i],[xx,zz]=ends[(i+1)%4],n=Math.ceil(Math.hypot(xx-x,zz-z)/.18);
      for(let j=0;j<n;j++)arc.push(fn(x+(xx-x)*j/n,z+(zz-z)*j/n));
    }
    return arc;
  }
  // 南楼外廊内边和各段相邻楼板共用折点。旧长条盒体只分 32 段，
  // 其弦线与独立三角化后的梯口在折角处最多差 40 mm。
  function southGallery(parent,start,end,y,stone){
    const knots=[];
    const part=(a,b,spacing)=>{
      if(b<=a)return;
      const n=Math.ceil((b-a)/spacing);
      for(let j=0;j<n;j++)knots.push(a+(b-a)*j/n);
    };
    part(start,head.west,.18);part(head.west,69.26,.48);part(69.26,71.8,.48);
    part(71.8,head.bend,.48);part(head.bend,103.40,.18);part(103.4,end,.48);
    knots.push(end);
    const n=knots.length-1,geo=new THREE.BoxGeometry(1,.24,1,n,1,1),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=knots[Math.round((p.getX(i)+.5)*n)],z=p.getZ(i)>0?77.2:74.8;
      const [u,v]=eastLocalCourtPoint(x,z);
      p.setXYZ(i,u,p.getY(i),v);
    }
    geo.type='BufferGeometry';geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
    const tile=new THREE.Mesh(geo,stone);tile.name='内院外廊楼板';tile.position.y=y-.10;
    tile.userData.eastMappedDeck=true;parent.add(tile);return tile;
  }
  return {create,perimeter,wells,head,southGallery,upper,cutUpper};
})();

function buildEastAlignedStairs(root,white,slab,blue){
  const {head,create,perimeter}=eastMarked,raw=(x,z)=>eastCourtPlanPoint(x,z);
  const add=(holder,p)=>{
    const g=new THREE.Group();g.name=p.name+'定位';g.matrix.copy(eastSite.matrix).invert();g.matrixAutoUpdate=false;holder.add(g);
    const mark=create(g,p,white,slab,blue);
    const open=holder.userData.openConnection||{};
    holder.userData.openConnection={...open,plan:'worldXZ',stairHole:mark.hole,stairAxis:[Math.sin(p.angle),0,Math.cos(p.angle)],
      halfLevels:mark.halfLevels,paths:mark.paths[0],openFloors:mark.vacancies,from:mark.from,until:mark.until};
    return g;
  };
  const north=root.getObjectByName('高二北翼开放楼梯连接处');
  // 唯一的直跑接 4→5。北翼 1 至 4 楼平台完整，四楼底端接短桥方向走廊。
  const one=add(north,{id:'east-north',name:'北翼林端四五楼单跑',straight:true,storeys:5,
    origin:[103.52,41.44],angle:Math.PI-.061,stepCount:22,going:6.49,span:1.82,landing:0,
    planks:perimeter(raw,96.2,105,33.2,42.8)});
  // 林边留同层走道，楼面端部防护不延伸到短桥。
  for(let i=3;i<5;i++){
    const y=3.64+3.6*i,x=raw(105,33.2)[0]-.036;
    schoolStairs.rail(one,'林端栏板内护栏',[x,y,33.34],[x,y,42.61]);
    schoolStairs.rail(one,'林端梯厅后沿护栏',[raw(101.91,33.34)[0],y,33.34],[x,y,33.34]);
  }
  const hinge=new THREE.Group();hinge.name='高二短桥端梯厅';root.add(hinge);
  add(hinge,eastMarked.upper);
  const west=root.getObjectByName('高二南翼临场六层端楼');
  const wg=add(west,{id:'east-west',name:'南翼临操场折返梯',storeys:6,
    origin:[49.493,71.31],angle:-.195,stepCount:12,going:3.315,span:1.54,landing:1.39,
    planks:perimeter(raw,59.4,head.west,77.2,86.8)});
  const bend=root.getObjectByName('高二南翼开放楼梯连接处');
  const sg=add(bend,{id:'east-south',name:'南楼折角正交梯井',storeys:6,
    origin:[84.69,71.18],angle:.0007,stepCount:12,going:3.36,span:1.947,landing:1.49,
    planks:perimeter(raw,head.bend,103.40,77.2,86.8)});
  // 航拍中只有折角梯有连续窄条压顶。下方仍是六层楼板，不设上屋面的额外一跑。
  const rim=campusRoofFinish('weathered');
  function parapet(g,x0,x1,z0,z1,y,h){
    const xx=(x0+x1)/2,zz=(z0+z1)/2;
    campusBox(g,'楼梯间平顶泛水',xx,y+.045,zz,x1-x0,.09,z1-z0,rim);
    for(const x of [x0,x1])campusBox(g,'楼梯间侧边白压顶',x,y+h/2,zz,.16,h,z1-z0+.12,white);
    for(const z of [z0,z1])campusBox(g,'楼梯间端头白压顶',xx,y+h/2,z,x1-x0,h,.16,white);
  }
  parapet(sg,82.41,87.04,68.42,76.92,25.78,.56);
  parapet(wg,46.78,50.8,74.84,78.38,25.78,.34);
}

// ---------- src/scene/stage-and-east.js ----------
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
  standSite.add(group);
  const cyan = new THREE.MeshLambertMaterial({ color: 0x229ecd });
  const cyanRiser = new THREE.MeshLambertMaterial({ color: 0x2788ad });
  const yellow = new THREE.MeshLambertMaterial({ color: 0xe9b529 });
  const yellowRiser = new THREE.MeshLambertMaterial({ color: 0xca8f19 });
  const red = new THREE.MeshLambertMaterial({ color: 0xb93b32 });
  const concrete = new THREE.MeshLambertMaterial({ color: 0xd8d3c6 });
  const tread = new THREE.MeshLambertMaterial({ color: 0xe8e3d6 });
  const wall = new THREE.MeshLambertMaterial({ color: 0xeee9dc });
  const shade = new THREE.MeshLambertMaterial({ color: 0x837b72 });
  const stoneNose = new THREE.MeshLambertMaterial({ color: 0xc1b8ac });
  const metal = new THREE.MeshLambertMaterial({ color: 0xafbdb9 });
  const S = EAST_STAND;
  // 外梯和黄色看台不动。1 号片 29.53、30.73 秒及 7 号片 42 秒，
  // 红色分界约占外梯右侧至黄区间距的 1/9。前沿色带宽度由跑道线间距推估。
  const blueStart=20.8, yellowStart=36.8, blueEnd=yellowStart-.98;
  const bandX=S.front-1.70/CAMPUS_PLAN.stand.sx;
  // 在原铺面上留出两片蓝区前方的浅色通道，保留原红色跑道曲线和通道标高。
  const apronPoints = [];
  for (let z = -69; z <= 57; z += 2) {
    const dz = Math.max(0, Math.abs(z) - TRACK.L / 2);
    const edgeX = Math.sqrt(Math.max(0, TRACK.RO * TRACK.RO - dz * dz));
    const localX=(edgeX-.04-CAMPUS_PLAN.stand.anchor[0])/CAMPUS_PLAN.stand.sx+S.front;
    apronPoints.push(new THREE.Vector2(localX, -z));
  }
  for(const [x,z] of [[S.front,57],[S.front,blueEnd],[bandX,blueEnd],
    [bandX,blueStart],[S.front,blueStart],[S.front,-69]]){
    apronPoints.push(new THREE.Vector2(x,-z));
  }
  const apronGeo = new THREE.ShapeGeometry(new THREE.Shape(apronPoints));
  apronGeo.rotateX(-Math.PI / 2);
  const apron = new THREE.Mesh(apronGeo, new THREE.MeshLambertMaterial({ map: trackTex }));
  apron.name = '礼台看台前红色塑胶衔接区';
  apron.position.y = 0.146;
  group.add(apron);
  // 1 号片 32.00 秒两侧均能看清明暗交界。只表达色调，铺装材料与构造未确认。
  const bandShape=new THREE.Shape([
    new THREE.Vector2(bandX,-blueStart),new THREE.Vector2(bandX,-blueEnd),
    new THREE.Vector2(S.front,-blueEnd),new THREE.Vector2(S.front,-blueStart)
  ]);
  const bandTex=makeTex(256,256,(g,w,h)=>{
    g.drawImage(trackTex.image,0,0,w,h);
    g.fillStyle='rgba(222,158,146,.58)';
    g.fillRect(0,0,w,h);
  },trackTex.repeat.toArray());
  const band=new THREE.Mesh(new THREE.ShapeGeometry(bandShape).rotateX(-Math.PI/2),
    new THREE.MeshLambertMaterial({map:bandTex}));
  band.name='南侧蓝色看台前沿平接通道';
  band.position.y=apron.position.y;
  group.add(band);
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
  function buildStand(name, z0, z1, seatMat, riserMat, section=group) {
    const len = z1 - z0, zc = (z0 + z1) / 2;
    for (let i = 0; i < S.rows; i++) {
      const top = S.base + (i + 1) * S.rowRise;
      const x = S.front + i * S.rowDepth;
      const step = box(`${name}第${i + 1}级`, x + S.rowDepth / 2, top / 2, zc,
        S.rowDepth, top, len, riserMat);
      step.userData = { kind: 'stand', row: i + 1, top };
      const seat=box('', x + S.rowDepth / 2, top - 0.025, zc, S.rowDepth, 0.05, len, seatMat);
      if(section!==group)section.add(step,seat);
    }
  }
  function landing(name, z0, z1) {
    box(name, (S.back + S.landingEnd) / 2, S.height / 2, (z0 + z1) / 2,
      S.landingEnd - S.back, S.height, z1 - z0, concrete);
    box('', (S.back + S.landingEnd) / 2, S.height - 0.025, (z0 + z1) / 2,
      S.landingEnd - S.back, 0.05, z1 - z0, tread);
  }
  function stairs(name, z0, z1, openBack = false) {
    const steps = 24, run = (S.back - S.front) / steps;
    const rise = (S.height - S.base) / steps, zc = (z0 + z1) / 2;
    for (let i = 0; i < steps; i++) {
      const top = S.base + (i + 1) * rise;
      const step = box(`${name}第${i + 1}级`, S.front + (i + 0.5) * run,
        top / 2, zc, run, top, z1 - z0, openBack?shade:concrete);
      step.userData = { kind: 'stair', row: i + 1, top, rise, run };
      // 浅色防滑踏面和前缘，通行楼梯与宽看台踏步清楚区分。
      box('', S.front + (i + 0.5) * run, top - 0.018, zc, run, 0.036, z1 - z0, openBack?stoneNose:tread);
      box('', S.front + i * run + 0.055, top + 0.004, zc,
        0.035, 0.008, z1 - z0 - 0.10, concrete);
    }
    for (const z of [z0 - 0.12, z1]) {
      // 靠登顶梯的这一侧退到台阶末端，原有后平台可从上段梯底通往转角。
      const end=openBack&&z===z1?S.back:S.landingEnd;
      const profile=new THREE.Shape();
      profile.moveTo(S.front,S.base);
      profile.lineTo(end,S.base);
      profile.lineTo(end,S.height+.12);
      if(end>S.back)profile.lineTo(S.back,S.height+.12);
      profile.lineTo(S.front,S.base+rise+.12);
      profile.closePath();
      const cheekGeo=new THREE.ExtrudeGeometry(profile,{depth:.12,bevelEnabled:false});
      const cheek = new THREE.Mesh(cheekGeo, wall);
      cheek.position.z = z;
      group.add(cheek);
    }
    [z0 - 0.06, z1 + 0.06].forEach((z,iSide) => {
      rail([S.front, S.base + rise + 0.88, z], [S.back, S.height + 0.88, z]);
      if(!openBack||!iSide){
        rail([S.back, S.height + 0.88, z], [S.landingEnd, S.height + 0.88, z]);
        rail([S.landingEnd, S.height, z], [S.landingEnd, S.height + 0.88, z], 0.024);
      }
      for (let i = 0; i <= 6; i++) {
        const x = S.front + (S.back - S.front) * i / 6;
        const y = S.base + rise + (S.height - S.base - rise) * i / 6;
        rail([x, y, z], [x, y + 0.88, z], 0.024);
      }
    });
  }

  buildStand('北侧黄色看台',-67.6,-37.4,yellow,yellowRiser);
  buildStand('北侧蓝黄分界踏步',-37.4,-36.6,red,red);
  buildStand('北侧青蓝看台',-36.6,-20.8,cyan,cyanRiser);
  stairs('礼台北侧楼梯', -20.8, -18.4);
  landing('北侧看台后平台',-67.6,-18.4);
  stairs('礼台南侧楼梯', 18.4, 20.8, true);
  const entrance=standAccess.layout;
  buildStand('南侧近礼台青蓝看台', blueStart, entrance.zLow, cyan, cyanRiser);
  const outerBay=new THREE.Group();
  outerBay.name='南侧外梯至黄区的连续座阶';
  group.add(outerBay);
  buildStand('南侧中段青蓝看台', entrance.zHigh, blueEnd, cyan, cyanRiser, outerBay);
  buildStand('蓝黄分界红色踏步', blueEnd, yellowStart, red, red, outerBay);
  batchStaticBoxes(outerBay);
  // 红色分界与蓝区同高。每一排由一个完整的碰撞体承载，去掉颜色交界处的内部碰撞面。
  // 合批后的单位盒以蓝色构件为中心，只向黄区方向延长，外梯一侧边线不变。
  const extra=(yellowStart-blueEnd)/(blueEnd-entrance.zHigh);
  for(const mesh of outerBay.children){
    if(mesh.material===cyanRiser){
      mesh.userData.collisionGeometry=new THREE.BoxGeometry(1,1,1+extra).translate(0,0,extra/2);
    }else{
      mesh.userData.noCollision=true; // 红色部分和贴面均在上面整排的实体范围内。
    }
  }
  buildStand('南侧黄色看台', yellowStart, 53, yellow, yellowRiser);
  buildStand('黄看台端部红色踏步', 53, 53.6, red, red);
  stairs('教学楼转角出入口楼梯', 53.6, 56.4);
  landing('南侧看台后平台', 18.4, 56.4);

  // 上平台后缘的矮墙：楼梯端部留口，避免封住教学楼通道。
  [[-67.6, -18.4], [18.4, 53.6]].forEach(([z0, z1]) => {
    box('看台后沿矮墙', 67.03, S.height + 0.47, (z0 + z1) / 2,
      0.42, 0.94, z1 - z0, wall);
    box('', 67.03, S.height + 0.97, (z0 + z1) / 2, 0.5, 0.06, z1 - z0, tread);
  });
  // 北端侧墙随踏步升高，不用整块高墙遮住蓝色看台。
  for (let i = 0; i < S.rows; i++) {
    const top = S.base + (i + 1) * S.rowRise;
    box('', S.front + (i + 0.5) * S.rowDepth, top / 2, -67.72,
      S.rowDepth, top, 0.24, wall);
  }
  // 1.mp4 第 922 帧能看到两块不同的红色横幅。
  for(const [key,zc,span] of [['northStand',-40.04,23.6],['southStand',39.87,23.8]]){
    const bg=makeTex(128,8,(g,w,h)=>{g.fillStyle='#af2632';g.fillRect(0,0,w,h);});
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(span,1.42),filmSurface(key,bg));
    banner.name=zc<0?'北侧看台后沿红色标语':'南侧看台后沿红色标语';
    banner.rotation.y=-Math.PI/2;banner.position.set(66.785,S.height+1.47,zc);group.add(banner);
    box('看台横幅背板',67.1,S.height+1.47,zc,.29,1.48,span+.05,red);
    for(const dz of [-.47,-.15,.15,.47])box('看台横幅支撑柱',67.1,S.height+.92,zc+span*dz,.15,1.95,.14,metal);
  }

  standAccess.build(standSite,S);
  // 主席台长桌与椅子。
  const cloth = new THREE.MeshLambertMaterial({ color: 0xb5322b });
  const wood = new THREE.MeshLambertMaterial({ color: 0x604637 });
  box('主席台长桌', 59, 1.307, 0, 0.9, 0.75, 12.5, cloth);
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

/* 高二楼：临主席台北翼五层，南翼长楼六层，内湖位于两楼之间；后部由窄架空连廊联系。 */
const EAST_SCHOOL = {
  // west 为入口平台边线。南楼临操场的山墙比北楼端墙更靠前，不能共用该边线。
  west: 69.4, towerWest:69.85, southWest:59.4, southTopEnd:103.4, southFloors:6, towerNorth:31.60, joinX: 105, centerZ: 60, outerRX: 16.8, outerRZ: 26.8,
  innerRX: 8, innerRZ: 14.8, floors: 5, floorH: 3.6, height: 18,
  baseY: EAST_STAND.height, courtyardY: EAST_STAND.height
};
const EAST_SCHOOL_PHOTO={
  entrance:{startX:57.4,endX:69.4,z:61,width:5.4,steps:20,baseY:.02,topY:3.62},
  trees:[[60.5,56.99,4.30,8.85],[55.85,68.38,6.72,11.48]],
  openJoinX:96.2
};
{
  const B = EAST_SCHOOL, H = B.baseY + B.height;
  const group = new THREE.Group();
  group.name = '礼台后侧围合教学楼';
  group.userData.layout = { ...B, opening: 'west', courtyard: [76, 45.2, 105, 74.8], courtyardType: 'lake', firstFloorY:B.baseY, foundationType:'solid-raised-ground' };
  eastSite.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xebe6dc });
  white.userData.campusSurfaceHint = 'tile';
  const slab = new THREE.MeshLambertMaterial({ color: 0x9ea29a });
  const roof = new THREE.MeshLambertMaterial({ color: 0x8f948e });
  const blue = new THREE.MeshLambertMaterial({ color: 0x5a90a5 });
  const roofBlue = new THREE.MeshLambertMaterial({ color: 0x2c5e86 });
  const metal = new THREE.MeshLambertMaterial({ color: 0x98a29e });
  const dark = new THREE.MeshLambertMaterial({ color: 0x2e4249 });
  const earth = new THREE.MeshLambertMaterial({ color: 0x989689 });
  function box(name, x, y, z, w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.name = name; m.position.set(x, y, z); group.add(m); return m;
  }
  // 内湖实拍 14、16。长楼从桥面再往上有三道外廊和屋檐。到东端降一层。
  function wing(name, x0, x1, z0, z1, northWing) {
    const floors=northWing?B.floors:B.southFloors,height=floors*B.floorH;
    const roofEnd=northWing?x1:B.southTopEnd,H=B.baseY+height;
    const corridorD=2.4,len=x1-x0,xc=(x0+x1)/2;
    const bodyZ0 = northWing ? z0 : z0 + corridorD;
    const bodyZ1 = northWing ? z1 - corridorD : z1;
    const classroomEnd=EAST_SCHOOL_PHOTO.openJoinX,bodyStart=northWing?x0:B.west+2.4;
    box('高二抬高地势实体地基',xc,B.baseY/2,(z0+z1)/2,len,B.baseY,z1-z0,earth);
    const body=classroomPlates(group,name,classroomRect(bodyStart,northWing?classroomEnd:eastMarked.head.bend,bodyZ0,bodyZ1),
      B.baseY,B.floorH,floors,{east:true,offset:.02,firstSkin:.02,thickness:.24});
    if(!northWing)classroomPlates(group,'南翼折角梯与东跨结构顶板',
      classroomRect(eastMarked.head.bend,B.southTopEnd,bodyZ0,bodyZ1),H,B.floorH,0,
      {east:true,firstSkin:.24});
    body.userData.wing={floors,height,west:x0,roofEnd};
    body.userData.openGalleryClassrooms={frontFaceRemoved:true,frontZ:northWing?bodyZ1:bodyZ0};
    const corridorZ=northWing?z1-corridorD/2:z0+corridorD/2;
    const railZ=northWing?z1:z0;
    for(let f=0;f<floors;f++){
      const y=B.baseY+f*B.floorH,upper=f>=B.floors;
      const end=upper?roofEnd:x1;
      const floor=northWing?box('内院外廊楼板',(x0+end)/2,y-.10,corridorZ,end-x0,.24,corridorD,slab)
        :eastMarked.southGallery(group,x0,end,y,slab);
      floor.userData.eastGallery={northWing,floor:f+1,topY:y+.02};
      const opening=!northWing&&f===0;
      for(const [a,b] of opening?[[x0+2.40,69.26],[71.80,end]]:[[x0,end]])
        box('楼翼外墙蓝色腰线',(a+b)/2,y+.1,northWing?z0-.03:z1+.03,b-a,.13,.10,blue);
      const passageEnd=northWing?101.2:Math.min(104.0,end);
      const entryGap=f===1||f===2;
      const passageRanges=opening?[[x0,69.26],[71.80,passageEnd]]:entryGap?[[x0,73.1],[77.5,passageEnd]].filter(([a,b])=>b>a):[[x0,passageEnd]];
      for(const [a,b] of passageRanges){
        // 二层临湖露台接到南楼。相接处的蓝色腰线贴在板边，不能凸到路面上。
        const terrace=!northWing&&f===1&&a>=77.5;
        box('内院外廊蓝色腰线',(a+b)/2,y+(terrace||opening?-.11:.04),railZ,b-a,.2,.19,blue);
        if(!f||terrace)continue;
        box('内院外廊栏板',(a+b)/2,y+.60,railZ,b-a,.98,.16,white);
        box('内院外廊扶手',(a+b)/2,y+1.11,railZ,b-a,.054,.19,white);
      }
      if(!northWing&&f>0){
        box('南岸外廊尽端白柱',99.76,y+B.floorH/2,74.92,.39,B.floorH,.44,white);
        box('南岸外廊转角梁',101.82,y-.165,74.9,4.33,.33,.36,white);
      }
      const pitch=northWing?4.1:(99.76-x0-.18)/11;
      for(let x=x0+.18;x<passageEnd-.08;x+=pitch){
        if(!northWing&&x>99.5)continue;
        // 二、三层用桥侧转角柱托住同一道过梁。不要在南楼内侧多放一根穿窗柱。
        if(!northWing&&entryGap&&x>73.10&&x<78.10)continue;
        const z=!northWing&&f===1&&x>=78.1?77.0:railZ;
        // 穿楼首层通道要接上高三连楼，通道中央不放柱。
        if(!northWing&&f===0&&x>69.3&&x<71.9)continue;
        box('内院外廊白柱',x,y+B.floorH/2,z,.31,B.floorH,.42,white);
      }
      if(!northWing){
        box('高二南楼临院水平白梁',(x0+passageEnd)/2,y-.17,railZ+.056,passageEnd-x0,.26,.30,white);
        if(upper)box('六层廊尾露台矮墙',end,y+.55,corridorZ,.19,1.1,corridorD,white);
      }
    }
    if(!northWing)buildEastWestEnd(group,white,slab,blue,metal);
    box(name+'灰色平屋顶',(x0+roofEnd)/2,H+.15,(z0+z1)/2,roofEnd-x0+.2,.30,z1-z0+.2,roof);
    [z0,z1].forEach(z=>box('楼翼屋顶女儿墙',(x0+roofEnd)/2,H+.22,z,roofEnd-x0,.24,.16,white));
    box('楼翼端头女儿墙',x0,H+.22,(z0+z1)/2,.16,.24,z1-z0,white);
    buildEastOpenJoin(group,{x0:classroomEnd,x1,z0:bodyZ0,z1:bodyZ1,floors,height,baseY:B.baseY,northWing},white,slab,blue,metal);
  }
  wing('临礼台横向楼翼',73.1,B.joinX,33.2,45.2,true);
  wing('南侧横向楼翼',B.southWest,110.4,74.8,86.8,false);

  // 从实拍 14 单独采样整条红布，沿南翼的实际折线展开。
  const fieldBannerTex=makeTex(64,8,(g,w,h)=>{g.fillStyle='#bd2830';g.fillRect(0,0,w,h);});
  const fieldBanner=new THREE.Mesh(new THREE.PlaneGeometry(23.55,1.12,38,1),filmSurface('eastSlogan',fieldBannerTex));
  fieldBanner.rotation.y=Math.PI;fieldBanner.position.set(82.02,15.04,74.464);fieldBanner.name='高二右楼面向操场红色横幅';group.add(fieldBanner);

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
  buildEastInnerCourt(group,white,slab,blue,metal);

  // 通风孔端墙有真孔洞和窗洞深度，北侧低附楼贴到端墙侧边。
  buildEastVentedCore(group,white,slab,blue,metal);

  // 航拍可见高二楼围合的是湖：岸上标高接看台，水面低于外廊，基座真实挖空。
  const lakePath = new THREE.Shape();
  // 7、14、22、23 号照片：北岸是贴着长窗的窄墙基。西北角与办公室下
  // 矮墙方接，南岸才是带顶步道。到东端梯口前在原梯井外折回。
  const lip=45.90,westEdge=77.72;
  lakePath.moveTo(westEdge,-lip);
  for(let j=1;j<=21;j++)lakePath.lineTo(westEdge+(96.8-westEdge)*j/21,-lip);
  lakePath.bezierCurveTo(99.20,-lip,98.95,-48.70,99.5,-48.7);
  // 20、21、23 号照片的长窗房一直伸到水边。东端包含梯前小湾，沿
  // 窗台和露台下沿斜接南侧转弯步道。拐角处不留一整片矩形空地。
  lakePath.bezierCurveTo(104.25,-48.7,104.32,-53.1,101.55,-55.55);
  for(let j=1;j<=16;j++)lakePath.lineTo(101.55-4.43*j/16,-55.55-12.62*j/16);
  lakePath.quadraticCurveTo(96.4,-71.3,95.7,-71.3);
  for(let j=1;j<=21;j++)lakePath.lineTo(95.7-14.7*j/21,-71.3);
  lakePath.lineTo(westEdge,-63.55);
  for(let i=1;i<=11;i++)lakePath.lineTo(westEdge,-63.55+(63.55-lip)*i/12);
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
    grd.addColorStop(0, '#60a8af');
    grd.addColorStop(0.14, '#3e8586');
    grd.addColorStop(0.22, '#1f362c');
    grd.addColorStop(1, '#162820');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(20,38,34,0.32)'; g.lineWidth = 1;
    for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * 0.3); g.stroke(); }
    speckle(g, w, h, 900, 0.08, false);
  }, [2, 1]);
  const lakeBlue = new THREE.MeshLambertMaterial({ map: lakeWallTex,emissive:0x112725 });
  const capMat = new THREE.MeshLambertMaterial({ color: 0xbec2ba });
  lakePoints.forEach((p, i) => {
    const q = lakePoints[(i + 1) % lakePoints.length], len = p.distanceTo(q);
    if (len < 0.001) return;
    const x = (p.x + q.x) / 2, z = -(p.y + q.y) / 2, yaw = Math.atan2(q.x - p.x, p.y - q.y);
    const wall = box('湖内侧蓝色驳岸', x, (B.courtyardY + basinY) / 2, z, 0.22, B.courtyardY - basinY, len + 0.03, lakeBlue);
    wall.rotation.y = yaw;
    const sill=z<46.05;
    const cap=box('湖岸浅色压顶',x,B.courtyardY+(sill?.178:.09),z,.38,sill?.356:.18,len+.03,capMat);
    cap.rotation.y = yaw;
  });
  // 细栏杆沿岸设置；水中央不放树池，也不铺跨湖地坪。
  // 南岸球头栏杆及西侧桥下护栏各自单独建模。北翼按照片保留可见的压顶与长窗。
  // 东南转角的小段金属栏杆接到南岸。湖洞防跌落几何与分段的水线一致。
  const turning=new THREE.Group();turning.name='高二东南弯岸护栏';group.add(turning);
  let lastPost=-1;
  lakePoints.forEach((p,i)=>{
    const q=lakePoints[(i+1)%lakePoints.length],mz=-(p.y+q.y)/2;
    if((p.x+q.x)*.5<95.699||mz<67.4)return;
    for(const y of [3.81,4.15,4.64])
      campusBeam(turning,'弯岸短横杆',[p.x,y,-p.y],[q.x,y,-q.y],.047,metal);
    if(lastPost<0||p.distanceTo(lakePoints[lastPost])>.71||q.x<=95.71){
      campusBox(turning,'弯岸立柱',p.x,4.14,-p.y,.049,1.05,.049,metal);
      lastPost=i;
    }
  });
  batchStaticBoxes(turning);
  box('看台至湖岸连接平台', 72.52, B.courtyardY - 0.12, 50.8, 6.96, 0.24, 11.2, slab);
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
  const southH=B.baseY+B.southFloors*B.floorH;
  for(const [a,b,z0,z1,top] of [[73.1,B.joinX,33.2,45.2,H],[B.southWest,B.southTopEnd,74.8,86.8,southH]]){
    for(const z of [z0,z1])box('高二横翼屋顶蓝色檐带',(a+b)/2,top+.42,z,b-a,.40,.2,blue);
  }
  buildEastPhotoRoof(group,roofBlue);
  applyEastCourtPlan(group);
  buildEastAlignedStairs(group,white,slab,blue);
  buildEastCourtOuterStair(group,white,slab,metal);
  batchStaticBoxes(group);
}

/* 林缘地名不等于屋面轮廓。西侧校舍另由 west-campus.js 按俯视图布置。 */

/* ==========================================================
   南侧城市（照片2背景）
   ========================================================== */
// 城市作为远景。保留照片南偏西的住宅群，校舍前后间隔由校区道路留出。
const cityData = [
  [-150,357,34,25,69,accentTex],[-113,360,29,26,73,cityTexB],
  [-45,311,42,28,72,cityTexC],[-47,361,42,31,68,glassTex],
  [-132,299,27,31,69,accentTex],[-176,296,41,30,56,cityTexC],
  [-195,341,38,21,58,cityTexA],[-233,329,32,24,55,cityTexD],
  [-301,258,28,29,36,cityTexB],[-337,170,31,26,42,cityTexA],
  [-357,45,38,22,40,cityTexC],[-230,286,32,27,37,cityTexB],
  [-100,410,43,27,43,glassTex],[13,430,45,24,34,cityTexD],
  [-163,427,36,24,72,cityTexA],[-240,430,38,25,54,cityTexC],
  [-293,348,36,28,56,cityTexA],[-347,318,33,22,40,glassTex]
];
const farCity = [
  [-97,448,58,26,80,cityTexB],[-21,468,26,24,86,glassTex],
  [65,475,48,28,32,cityTexC],[120,460,46,26,30,accentTex],
  [-194,475,26,24,56,cityTexA],[-305,210,32,28,34,cityTexD],
  [-293,428,26,24,46,cityTexB],[-361,392,26,24,48,cityTexC]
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

// ---------- src/scene/east-school-photo.js ----------
/* 高二楼近景：两翼开放楼梯、入口双树与二三层跨院天桥。 */
function lakeRailSegments(a,b,openings=[]){
  const cuts=[0,1],dx=b[0]-a[0];
  if(Math.abs(dx)>1e-9)for(const gap of openings)for(const x of [gap.x0,gap.x1]){
    const t=(x-a[0])/dx;if(t>0&&t<1)cuts.push(t);
  }
  const dz=b[1]-a[1];
  if(Math.abs(dz)>1e-9)for(const gap of openings)for(const z of [gap.z0,gap.z1]){
    if(z===undefined)continue;const t=(z-a[1])/dz;if(t>0&&t<1)cuts.push(t);
  }
  cuts.sort((x,y)=>x-y);const result=[];
  for(let i=0;i<cuts.length-1;i++){
    const t0=cuts[i],t1=cuts[i+1],midX=a[0]+dx*(t0+t1)/2;
    const midZ=a[1]+dz*(t0+t1)/2;
    if(openings.some(g=>midX>g.x0-1e-8&&midX<g.x1+1e-8&&(g.z0===undefined||midZ>=g.z0)&&(g.z1===undefined||midZ<=g.z1)))continue;
    result.push([t0,t1].map(t=>[a[0]+dx*t,a[1]+(b[1]-a[1])*t]));
  }
  return result;
}

// 2 号片 30、31.5 秒可看到山墙前段是外廊尽头的开口，素墙后还有一级回折。
// 外廊端头和首层通往高三的穿楼通道分设，屋面跟随高出的那一层。
function buildEastWestEnd(parent,white,slab,blue,metal){
  const B=EAST_SCHOOL,x=B.southWest,H=B.southFloors*B.floorH,centerY=B.baseY+H/2;
  const group=new THREE.Group();group.name='高二南翼临场六层端楼';parent.add(group);
  group.userData.front={west:x,north:74.8,south:86.8,setback:84.18,passage:[69.26,71.80],floors:B.southFloors};
  const box=(name,...a)=>campusBox(group,name,...a);
  const gray=new THREE.MeshLambertMaterial({color:0x595f59}),glass=new THREE.MeshPhongMaterial({color:0x354344,specular:0x7b939f});
  const a=eastMarked.head.west,b=69.26;
  const plate={east:true,offset:.02,firstSkin:.02,thickness:.24};
  classroomPlates(group,'高二南楼西段端部教室',classroomRect(a,b,77.2,86.8),B.baseY,B.floorH,B.southFloors,plate);
  classroomPlates(group,'高二南楼西侧穿楼通道上层',classroomRect(b,71.8,77.2,86.8),
    B.baseY+B.floorH,B.floorH,B.southFloors-1,{...plate,firstSkin:.24});
  // 首层外侧穿楼通道接餐厅。只保留悬梁，过道两侧没有通长墙。
  box('穿楼通道东侧梁',71.84,B.baseY+3.275,82,.24,.242,9.6,white);
  box('食堂穿楼通道铺砖',(b+71.8)/2,B.baseY-.029,82,71.8-b,.098,9.6,slab);
  box('高二南楼通道门楣',(b+71.80)/2,6.84,77.28,71.8-b,.78,.22,white);
  box('高二南楼穿廊北端蓝带',(b+71.80)/2,6.94,77.12,71.8-b,.24,.12,blue);
  box('高二南楼西端白墙',x,centerY,80.69,.26,H,6.98,white);
  box('高二南楼西端后退墙垛',x+2.25,centerY,85.49,.30,H,2.62,white);
  for(const z of [74.91,77.20,83.92])
    box('南端通高白色角柱',x-.06,centerY,z,.41,H,.37,white);
  for(let f=0;f<B.southFloors;f++){
    const y=B.baseY+f*B.floorH;
    // 新西端梯的地面和洞边一次剖分，楼梯下不再叠加旧整块转角板。
    box('南翼开敞处楼层边梁',x,y-.13,76.0,.26,.26,2.4,white);
    if(f)box('南端敞廊尽头瓷砖矮墙',x,y+.57,76.0,.26,1.14,2.4,white);
    box('南楼端廊浅蓝檐带',x-.151,y+.03,79.5,.06,.21,9.4,blue);
    box('南楼小窗侧回折蓝线',x+1.16,y+.03,84.32,2.44,.21,.08,blue);
    box('南楼小窗外侧腰线',x+2.064,y+.03,85.52,.09,.21,2.59,blue);
    // 窄窗朝侧面，正对操场的端墙留白。
    for(const [xa,xb] of [[x,x+.57],[x+1.74,x+2.39]])
      box('南楼端墙小窗实心窗肩',(xa+xb)/2,y+1.80,84.18,xb-xa,3.6,.24,white);
    for(const [h,hgt] of [[.56,1.12],[3.08,1.04]])
      box('南楼端墙小窗窗台',x+1.155,y+h,84.18,1.17,hgt,.24,white);
    box('高二南楼端墙小窗玻璃',x+1.155,y+1.84,84.16,1.17,1.44,.054,glass);
    for(const u of [.585,1.155,1.725])box('高二端墙单窗竖框',x+u,y+1.84,84.24,.045,1.48,.07,metal);
    for(const h of [1.12,2.12,2.56])box('高二端墙单窗横框',x+1.155,y+h,84.25,1.21,.042,.07,metal);
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.135,.132,.053,12),metal);
    lamp.name='西端外廊吸顶灯';lamp.position.set(x+1.14,y+3.345,76.2);group.add(lamp);
  }
  box('南楼西梯与室内分隔',a-.052,centerY,82.0,.106,H,9.6,white);
  box('南楼西梯小窗后外墙',(a+x+2.40)/2,centerY,86.68,a-x-2.4,H,.19,white);
  box('南翼靠山退台边缘',B.southTopEnd+.20,22.18,80.78,.18,1.12,11.8,white);
  batchStaticBoxes(group);
}

// 正面图 9、11、12。端楼各层均为两排五个方孔。横长的楼梯间开口
// 只出现在上面四层，最高一层的开口紧贴檐口，底层的方孔有几处是白封板。
function buildEastVentedCore(root,white,slab,blue,metal){
  const B=EAST_SCHOOL,z0=B.towerNorth,z1=45.2,w=z1-z0,y0=B.baseY,h=B.height,H=y0+h;
  const parent=new THREE.Group();parent.name='高二北翼通风孔楼梯间';root.add(parent);
  // 利用同一个变换把端墙、端楼后墙和办公室外的小平台置于看台后缘。
  parent.scale.x=(73.1-B.towerWest)/(73.1-67);
  parent.position.x=73.1*(1-parent.scale.x);
  const box=(name,...a)=>campusBox(parent,name,...a);
  const dark=new THREE.MeshLambertMaterial({color:0x233032});
  const recess=new THREE.MeshLambertMaterial({color:0x535f60});
  // 方孔里面是阴影中的砖口，四面收边，保留从梯间看向操场的视线。
  const vents=new THREE.Group();vents.name='方孔深色内壁与外沿';parent.add(vents);
  const lining=new THREE.MeshLambertMaterial({color:0x373934});
  lining.userData.campusSurfaceHint='paint';
  const border=new THREE.MeshLambertMaterial({color:0xf3efe6});
  border.userData.campusSurfaceHint='tile';
  function reveal(z,y,d,h){
    for(const side of [-1,1]){
      const zz=z+side*d/2,yy=y+side*h/2;
      campusBox(vents,'通风孔内侧竖沿',67.185,y,zz,.404,h,.018,lining);
      campusBox(vents,'通风孔内侧横沿',67.185,yy,z,.404,.018,d,lining);
      // 方孔背光的内口较深。窄小的内折边保留透空，长窗另有钢栏。
      if(d<1){
        campusBox(vents,'方孔内缘竖向收边',67.35,y,zz-side*.014,.076,h,.03,lining);
        campusBox(vents,'方孔内缘横向收边',67.35,yy-side*.014,z,.076,.03,d,lining);
      }
      campusBox(vents,'通风孔外侧立边',66.956,y,zz+side*.028,.095,h+.126,.056,border);
      campusBox(vents,'通风孔外侧横边',66.956,yy+side*.028,z,.095,.056,d,border);
    }
  }
  const shape=new THREE.Shape();
  shape.moveTo(0,0);shape.lineTo(w,0);shape.lineTo(w,h);shape.lineTo(0,h);shape.closePath();
  function hole(z,y,d,ht){
    const a=z-d/2,b=z+d/2,c=y-ht/2,e=y+ht/2;
    const path=new THREE.Path();
    path.moveTo(a,c);path.lineTo(a,e);path.lineTo(b,e);path.lineTo(b,c);path.closePath();
    shape.holes.push(path);
  }
  for(let f=0;f<B.floors;f++){
    const y=f*B.floorH;
    // 照片 12 的第一道孔距约为其余孔距的 1.37 倍。2、6、7 号片按四层首尾孔复核。
    for(const z of [4.24,5.70,6.76,7.80,8.91])for(const yy of [2.15,3.16]){
      hole(z,y+yy,.47,.49);
      reveal(z0+z,y0+y+yy,.47,.49);
      if(!f&&z>4.4)box('端墙底层方孔白色封板',67.23,y0+yy,z0+z,.09,.58,.56,slab);
      box('通风孔瓷砖窗沿',66.965,y0+y+yy-.266,z0+z,.28,.055,.60,white);
    }
    if(f){
      const cy=y0+y+(f===4?2.69:.95);
      hole(w-2.00,cy-y0,3.40,1.22);
      reveal(z1-2,cy,3.40,1.22);
      box('楼梯间开口瓷砖下沿',67.32,cy-.639,z1-2.0,.49,.065,3.56,slab);
      box('楼梯间开口上沿阴影',67.4,cy+.66,z1-2.0,.32,.09,3.46,dark);
      schoolStairs.rail(parent,'楼梯间长窗钢栏',[67.41,cy-.61,z1-3.66],[67.41,cy-.61,z1-.34],
        {height:.97,spacing:.158});
    }
    box('端墙临场蓝瓷砖层线',66.95,y0+y+.015,(z0+z1)/2,.10,.218,w+.07,blue);
    for(const z of [z0-.04,z1+.04])box('端墙转角蓝线',70.05,y0+y+.015,z,6.18,.218,.11,blue);
  }
  // 6、7 号片的端墙转角还有一列窄长的开口。与内梯侧墙相接，照明从方孔进入。
  for(let f=1;f<B.floors;f++){
    const y=y0+f*B.floorH;
    for(const z of [z0-.075,z1+.075])box('方孔端墙蓝线封角',67.14,y+.016,z,.42,.221,.061,blue);
  }
  batchStaticBoxes(vents);
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.30,bevelEnabled:false});
  geometry.rotateY(-Math.PI/2);
  const core=new THREE.Mesh(geometry,white);
  core.name='通风孔端墙';core.position.set(67.30,y0,z0);
  core.userData.openings={square:50,landing:4,north:z0,south:z1};parent.add(core);
  box('通风孔楼梯间实体地基',70.05,y0/2,(z0+z1)/2,6.1,y0,w,slab);
  // 2 号片 31 秒与 6、7 号片中的通风端墙。开口背后由落地的
  // 梯段和平台承托，沿 42.8..45.2 接入北廊，梯段方向按梯井剩余空间推估。
  box('黄色看台后通风孔楼梯间',72.99,y0+h/2,(z0+42.80)/2,.21,h,42.8-z0,white);
  box('楼梯间端部侧墙',70.13,y0+h/2,z1-.08,5.92,h,.16,white);
  // 看台一侧端墙的转角窄窗。原来一整块白墙封住了端部采光。
  for(const [a,b] of [[67.17,68.26],[69.71,73.09]])
    box('方孔楼北面窗肩',(a+b)/2,y0+h/2,z0+.08,b-a,h,.16,white);
  const pane=new THREE.MeshPhongMaterial({color:0x395362,transparent:true,opacity:.69,depthWrite:false});
  for(let f=0;f<B.floors;f++){
    const y=y0+f*B.floorH;
    box('方孔楼侧窗窗台',68.985,y+.51,z0+.08,1.45,1.02,.16,white);
    box('方孔楼侧窗过梁',68.985,y+3.19,z0+.08,1.45,.82,.16,white);
    box('方孔楼侧向窄窗玻璃',68.985,y+1.9,z0+.088,1.45,1.76,.051,pane);
    for(const x of [68.27,68.99,69.7])box('方孔侧窗窗框',x,y+1.9,z0+.022,.068,1.76,.094,metal);
    for(const h of [1.03,2.39,2.77])box('方孔侧窗上亮',68.985,y+h,z0+.022,1.45,.048,.094,metal);
  }
  box('北端梯井隔墙',70.15,y0+h/2,36.33,5.87,h,.13,white);
  const stairs=new THREE.Group();stairs.name='高二北翼通风孔梯段';parent.add(stairs);
  for(let level=0;level<B.floors;level++){
    const y=y0+level*B.floorH+.02;
    box('北端通风楼层地坪',70.13,y-.106,33.97,5.82,.212,4.65,slab);
    box('北端楼梯接北廊平台',70.13,y-.108,43.56,5.82,.216,3.20,slab);
    box('北端楼梯侧门上梁',72.99,y+3.03,44.0,.22,.69,2.40,white);
    box('梯口墙脚灰边',72.81,y+.078,42.37,.11,.156,.86,recess);
    if(level===B.floors-1)continue;
    const mid=y+1.8;
    box('楼梯间内侧休息平台',70.13,mid-.108,37.37,5.82,.216,1.94,slab);
    box('休息平台贴墙蓝色墙脚',70.13,mid+.102,36.418,5.70,.19,.04,blue);
    box('方孔转台入口白梁',70.13,mid-.242,38.24,5.73,.184,.213,white);
    const opts={id:'east-vent',space:'vent',floor:level+1,width:2.46,count:12,name:'通风孔梯间水磨石踏步'};
    schoolStairs.flight(stairs,{...opts,start:[68.76,y,41.96],end:[68.76,mid,38.34],outer:[1]});
    schoolStairs.flight(stairs,{...opts,lane:1,start:[71.44,mid,38.34],end:[71.44,y+3.6,41.96],outer:[1]});
    for(const [z,v] of level?[[38.34,mid],[41.96,y]]:[[38.34,mid]])
      schoolStairs.returnRail(stairs,'方孔梯转身扶手',[69.948,z],[70.252,z],v,.15);
    if(level===B.floors-2)schoolStairs.rail(stairs,'方孔楼顶层梯口栏杆',[67.38,y+3.6,41.96],[70.25,y+3.6,41.96]);
  }
  batchStaticBoxes(stairs);
  // 由图二左上两箭头合取坡向，局部横轴要扣除方孔塔楼的窄化。
  schoolStairs.align(stairs,'east-vent',2,40.15,-.142);
  box('楼梯间灰色平屋面',70.05,H+.15,(z0+z1)/2,6.4,.30,w+.3,slab);
  box('楼梯间檐口白色收边',66.54,H+.11,(z0+z1)/2,1.01,.18,w+.96,white);
  // 蓝瓦在 buildEastPhotoRoof 中与整段屋顶连续收边。
  // 瓷砖矮墙沿平台折向入口，北端办公室下仍可纵向穿行。
  const a=45.2,b=50.64;
  box('端楼下两层临场白瓷砖墙',67.03,7.22,(a+b)/2,.29,7.20,b-a,white);
  box('端楼小平台南侧墙',70.01,7.22,50.62,6.12,7.20,.19,white);
  for(const y of [3.64,7.22,10.82]){
    box('端楼转角瓷砖蓝腰线',66.85,y,(a+b)/2,.092,.22,b-a,blue);
    box('端楼入口侧小平台',69.94,y-.128,(a+b)/2,6.13,.24,b-a,slab);
  }
  for(const top of [.14,1.02])box('端楼小平台临场护栏',67.03,10.84+top,(a+b)/2,.05,.05,b-a,metal);
  for(let z=a;z<=b;z+=.22)box('端楼露台栏杆立柱',67.03,11.37,z,.036,1.06,.036,metal);
  for(let x=67;x<=73.1;x+=.22)box('端楼露台栏杆立柱',x,11.37,b,.036,1.06,.036,metal);
  for(const dy of [.14,1.02])box('端楼露台端部横栏',70.04,10.84+dy,b,6.16,.05,.054,metal);
  // 15 号实拍。小平台转折处的空调和落管与入口天桥隔着一道金属栏。
  const ivory=new THREE.MeshLambertMaterial({color:0xceccbf});
  for(const x of [69.58,70.90])box('三楼平台空调底脚',x,10.89,50.06,.19,.16,.53,slab);
  box('三楼天台转角空调外机',70.24,11.29,50.06,1.95,.68,.56,ivory);
  box('三楼天台转角空调格栅',70.24,11.29,50.36,1.52,.51,.05,dark);
  for(let k=0;k<7;k++)box('小平台空调机面罩',69.64+.20*k,11.29,50.398,.035,.51,.022,metal);
  for(const y of [7.22,10.70])box('小平台转角横向蓝线',70.02,y,50.743,6.17,.235,.086,blue);
  const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.071,.071,7.1,12),ivory);
  pipe.scale.x=1/parent.scale.x;
  pipe.position.set(70.85,7.17,50.92);pipe.name='天桥西侧立柱白色雨水落管';parent.add(pipe);
  for(const y of [4.04,6.98,9.96,10.72])box('西侧落水管管卡',70.85,y,50.86,.29,.049,.245,ivory);
  for(const [vx,vz,vh] of [[68.2,32.5,1.94],[68.4,36.2,1.89],[68.4,36.8,1.96],[68.4,41.0,1.58]]){
    const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.069,.069,vh,8),white);
    pipe.position.set(vx,H+.33+vh/2,vz);pipe.name='楼梯间屋顶白色通气管';parent.add(pipe);
  }
}

function buildEastPhotoRoof(group,material){
  const B=EAST_SCHOOL,tile=eastBlueTileMaterial();
  for(const [x0,x1,z0,z1,levels] of [[B.towerWest-.3,105.25,B.towerNorth-.25,45.45,B.floors],
    [B.southWest-.25,B.southTopEnd+.24,74.55,87.05,B.southFloors]]){
    const H=B.baseY+B.floorH*levels;
    // 2.mp4 00:30–32 及项目航拍均可见平屋顶，蓝色琉璃瓦只在外围。
    const eave=H+.24,ridge=H+1.06,border=1.07;
    const outer=[[x0,eave,z0],[x1,eave,z0],[x1,eave,z1],[x0,eave,z1]];
    const inner=[[x0+border,ridge,z0+border],[x1-border,ridge,z0+border],[x1-border,ridge,z1-border],[x0+border,ridge,z1-border]];
    const north=z0<50,finish=campusRoofFinish(north?'dark':'pale'),curb=new THREE.MeshLambertMaterial({color:0xd1d2cb});
    for(let i=0;i<4;i++){
      const next=(i+1)%4;
      eastRoofPatch(group,'高二楼蓝瓦周边披檐',[outer[i],outer[next],inner[next],inner[i]],tile);
      const [a,,c]=inner[i],[b,,d]=inner[next];
      campusBox(group,'披檐内侧浅色矮墙',(a+b)/2,H+.65,(c+d)/2,Math.abs(a-b)+.14,.80,Math.abs(c-d)+.14,curb);
    }
    const w=x1-x0-2*border,d=z1-z0-2*border;
    campusBox(group,north?'高二北翼风化平屋面':'高二南翼浅色平屋面',(x1+x0)/2,H+.37,(z1+z0)/2,w,.12,d,finish);
    for(let x=x0+3;x<x1-1.7;x+=6.33){
      for(const z of [z0+border+.82,z1-border-.82])campusBox(group,'屋面矮管座',x,H+.56,z,.53,.27,.55,curb);
    }
  }
  // 2 号片 30.5 至 32.5 秒可见两翼中段均是平屋面，保留外缘披檐与通气管。
}

function buildEastOpenJoin(parent,C,white,slab,blue,metal){
  const group=new THREE.Group();group.name=C.northWing?'高二北翼开放楼梯连接处':'高二南翼开放楼梯连接处';parent.add(group);
  const {x0,x1,z0,z1,floors}=C;
  group.userData.openConnection={classrooms:C.northWing,classroomLevels:C.northWing?[2,3,4,5]:[],bounds:[x0,z0,x1,z1]};
  for(let f=0;f<floors;f++){
    const y=C.baseY+f*3.6+.02,end=C.northWing?x1:EAST_SCHOOL.southTopEnd;
    // 四、五楼直梯和南楼两处楼梯的井边板在平面变形后按最终轮廓一次剖分。
    for(const z of [z0,z1]){
      campusBox(group,'高二开放连接处白色横梁',(x0+end)/2,y-.18,z,end-x0,.35,.28,white);
      if(!C.northWing&&f>0&&z!==z0){
        campusBox(group,'高二开放连接处实心矮栏板',(x0+end)/2,y+.46,z,end-x0,.88,.18,white);
        campusBox(group,'高二开放连接处蓝色腰线',(x0+end)/2,y+.03,z,end-x0,.17,.21,blue);
        campusBox(group,'高二开放连接处栏杆扶手',(x0+end)/2,y+1.06,z,end-x0,.06,.06,metal);
      }
    }
  }
  for(const x of [C.northWing?x0+.15:eastMarked.head.classEnd+.15,x1-.15])for(const z of [z0+.15,z1-.15]){
    const h=x>x0+.2?EAST_SCHOOL.height:C.height;
    campusBox(group,'高二开放连接处通高白柱',x,C.baseY+h/2,z,.32,h,.32,white);
  }
  if(C.northWing){
    // 林端最后一跨不在前段教室母板内。补齐五楼门窗上方的 24 cm 顶板，屋面蓝瓦及水箱另建。
    campusBox(group,'高二北楼林端顶板',(x0+x1)/2,C.baseY+C.height-.10,(z0+z1)/2,x1-x0,.24,z1-z0,slab);
  }
  if(!C.northWing){
    // 2 号片 00:31，六层长楼在向山一侧结束，收进到五层的露天平台。
    const end=EAST_SCHOOL.southTopEnd;
    campusBox(group,'高二南翼六层平台东墙',end,23.42,(z0+z1)/2,.21,3.6,z1-z0,white);
    for(const x of [end-1.2,end-.5])
      campusBox(group,'六楼平台窗棂',x,23.52,z1,.05,1.54,.08,metal);
  }
  batchStaticBoxes(group);
}

function buildEastPhotoEntrance(parent,white,stone,blue,metal){
  const P=EAST_SCHOOL_PHOTO,E=P.entrance;
  const group=new THREE.Group();group.name='高二实拍入口楼梯与两棵树';group.userData.photoLayout=P;parent.add(group);
  // 正面全景能数到约 19 个踏面，最底一级紧贴画面下缘。按 20 级接上高地。
  const foot=E.endX-E.steps*.36;
  campusBox(group,'高二正面接场缓步台',(foot+E.startX)/2,E.baseY-.027,E.z,foot-E.startX,.054,E.width,stone);
  schoolStairs.flight(group,{id:'east-entry',space:'east',kind:'eastEntranceStair',name:'高二正面入口石阶',
    start:[foot,E.baseY,E.z],end:[E.endX,E.topY,E.z],count:E.steps,width:E.width,
    solidBase:0,outer:[-1,1],style:'entry'});
  campusBox(group,'高二楼入口连续平台',72.05,3.50,E.z,5.3,.24,5.4,stone);
  // 入口西侧与湖岸分属两个轴网，雨棚取直。檐口投影略超过最上两级。
  // 直接在变形后的局部空间建造，避免屋檐在入口右侧被弯成一条曲线。
  const entrySheet=new THREE.MeshLambertMaterial({color:0x528fb0});
  const shelter=new THREE.Group();shelter.name='高二梯顶雨棚与构架';group.add(shelter);
  eastRoofPatch(shelter,'高二入口蓝色薄雨棚',
    [[74.8,6.52,57.80],[74.8,6.52,63.86],[68.72,6.30,63.86],[68.72,6.30,57.80]],entrySheet);
  for(const z of [57.925,63.735]){
    campusBox(shelter,'高二入口雨棚白柱',70.0,4.91,z,.20,2.58,.20,white);
    campusBeam(shelter,'入口雨棚两侧托梁',[68.73,6.149,z],[74.74,6.365,z],.122,white);
    campusBeam(shelter,'雨棚悬挑角撑',[70,5.58,z],[69,6.15,z],.065,metal);
  }
  campusBox(shelter,'入口雨棚前侧深蓝包边',68.728,6.233,60.83,.074,.152,6.10,blue);
  for(let i=0;i<=22;i++){
    const z=57.84+i*5.98/22;
    campusBeam(shelter,'蓝棚顺坡金属立缝',[68.73,6.306,z],[74.79,6.526,z],.021,blue).userData.noCollision=true;
  }
  batchStaticBoxes(shelter);
  for(const o of shelter.children)o.userData.eastRigidEntry=true;
  // 正面全景与 7 号片树冠下可辨两边白色短墙，梯顶与入口缓步台之间留出完整宽度。
  for(const d of [-1,1]){
    const z=E.z+d*(E.width*.5-.042),end=70.03;
    campusBox(group,'高二入口石阶顶部收边',(E.endX+end)/2,E.topY+.415,z,end-E.endX,.83,.119,white);
    campusBox(group,'高二入口上平台灰石压顶',(E.endX+end)/2,E.topY+.845,z,end-E.endX,.048,.158,stone);
    campusBeam(group,'高二入口扶手平段',[E.endX,E.topY+1.106,z],[end,E.topY+1.106,z],.058,schoolStairs.steel).userData.noSupport=true;
    campusBox(group,'高二入口扶手落头',end,E.topY+.969,z,.055,.273,.055,schoolStairs.steel);
  }
  const labelTex=makeTex(512,128,(g,w,h)=>{g.fillStyle='#246c9a';g.fillRect(0,0,w,h);g.strokeStyle='#e2e7df';g.lineWidth=8;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 74px Microsoft YaHei';g.fillText('高二教学楼',w/2,h/2);});
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.23,.58),new THREE.MeshLambertMaterial({map:labelTex}));
  sign.name='高二教学楼入口蓝牌';sign.rotation.y=-Math.PI/2;sign.position.set(EAST_SCHOOL.towerWest-.16,14.41,43.12);group.add(sign);
  const bark=new THREE.MeshLambertMaterial({color:0x6c5940});
  const crownGeo=new THREE.IcosahedronGeometry(1,1);
  const leaves=[0x486537,0x53743e,0x3a5537,0x446137,0x5b7941,0x668043]
    .map(color=>new THREE.MeshLambertMaterial({color,flatShading:true}));
  const groundCover=new THREE.MeshLambertMaterial({color:0x567346});
  P.trees.forEach(([x,z,r,h],i)=>{
    const baseY=E.topY;
    const plant=new THREE.Group();plant.name=i?'高二入口南树':'高二入口北树';
    plant.position.set(x,baseY,z);group.add(plant);
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22+i*.07,.42+i*.08,h*.58,9),bark);
    trunk.name='高二入口实拍大树树干';trunk.position.set(0,h*.29,0);plant.add(trunk);
    // 大树分叉较低，冠幅向场边展开，树梢与入口留出间隙。
    const clusters=i?[[0,.69,0,.65],[-.42,.54,.28,.62],[-.40,.89,-.30,.49],[.14,.82,.60,.48],[.19,.61,-.46,.50],
      [-.15,1.01,.24,.4],[.27,.93,-.14,.43],[-.62,.58,-.47,.42],[.05,.45,.58,.61],[-.33,.40,.20,.48]]:
      [[.13,.68,0,.73],[-.38,.76,.17,.64],[.48,.52,.03,.68],[.09,.59,.54,.57],[.13,.59,-.61,.60],[-.2,.92,-.31,.41],[.30,.81,.39,.53]];
    clusters.forEach(([dx,dy,dz,s],k)=>{
      const crown=new THREE.Mesh(crownGeo,leaves[(k+3*i)%leaves.length]);
      crown.name='高二入口实拍双树树冠';
      crown.position.set(dx*r,h*dy,dz*r);
      crown.scale.set(r*s,r*s*(i?.98:.94),r*s);
      crown.rotation.y=i+k*1.4;plant.add(crown);
      if(i===1){
        // 只收向南端墙的几枝，保留树池位置和树高。
        const b=1.04*r*s;
        if(z+dz*r+b>74.43&&x+dx*r+b>59.0)crown.position.z=Math.min(crown.position.z,74.43-z-b);
      }
      if(k>0)campusBeam(plant,'高二入口树冠分枝',[0,h*.27,0],crown.position.toArray(),.11+.025*i,bark);
    });
    plant.children.forEach(o=>o.userData.noBatch=true);
    const bed=i?{x:61.7,z:66.45,w:14.05,d:5.16}:{x:64.4,z:57.32,w:9.8,d:1.72};
    const soil=(name,w,d,y,h,m)=>campusBox(group,name,bed.x,y,bed.z,w,h,d,m);
    soil('高二入口树池挡墙',bed.w,bed.d,baseY/2,baseY,white);
    soil('高二入口树池踏面压顶',bed.w+.08,bed.d+.08,baseY-.012,.08,stone);
    soil('高二入口树池',bed.w-.22,bed.d-.21,baseY+.041,.067,groundCover);
  });
  batchStaticBoxes(group);
}

// ---------- src/scene/east-entry-bridge.js ----------
/* 西侧入口的二、三层天桥，与东端短桥分别建模。全部先按原始平面生成，统一随湖岸变形。 */
function eastBlueTileMaterial(){
  if(eastBlueTileMaterial._cached)return eastBlueTileMaterial._cached;
  const map=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#2a486b';g.fillRect(0,0,w,h);
    const cols=18,rows=6,cw=w/cols,rh=h/rows;
    for(let r=0;r<rows;r++){
      const y=r*rh;
      for(let c=0;c<cols;c++){
        const x=c*cw;
        // Cylindrical barrel-tile ridge & valley shading (琉璃筒瓦)
        const grd=g.createLinearGradient(x,0,x+cw,0);
        grd.addColorStop(0,'#172b44');
        grd.addColorStop(0.22,'#2c4e75');
        grd.addColorStop(0.48,'#567ca6');
        grd.addColorStop(0.68,'#355a84');
        grd.addColorStop(1,'#15273e');
        g.fillStyle=grd;g.fillRect(x,y,cw+.5,rh);
        // Overlapping curved barrel tile lip shadow at course bottom
        g.strokeStyle='rgba(10,20,34,0.68)';g.lineWidth=2.2;
        g.beginPath();g.moveTo(x+1,y+rh-2);g.quadraticCurveTo(x+cw*.5,y+rh+2.5,x+cw-1,y+rh-2);g.stroke();
        g.strokeStyle='rgba(130,164,198,0.25)';g.lineWidth=1;
        g.beginPath();g.moveTo(x+2,y+rh-4);g.quadraticCurveTo(x+cw*.5,y+rh,x+cw-2,y+rh-4);g.stroke();
      }
    }
    speckle(g,w,h,1200,0.035,false);
  },[1,1]);
  const bump=makeTex(256,256,(g,w,h)=>{
    const cols=18,cw=w/cols;
    for(let c=0;c<cols;c++){
      const x=c*cw,grd=g.createLinearGradient(x,0,x+cw,0);
      grd.addColorStop(0,'#202020');grd.addColorStop(0.5,'#e8e8e8');grd.addColorStop(1,'#202020');
      g.fillStyle=grd;g.fillRect(x,0,cw+.5,h);
    }
    g.fillStyle='rgba(0,0,0,0.35)';
    for(let r=1;r<=6;r++)g.fillRect(0,r*h/6-2,w,3);
  },[1,1]);
  const material=new THREE.MeshLambertMaterial({map,bumpMap:bump,bumpScale:0.035,color:0xffffff});
  material.name='实拍蓝灰陶瓦';eastBlueTileMaterial._cached=material;return material;
}

// 有厚度的斜檐，坐标、UV 一起细分，以免卫星轮廓变形后出现直线跨过弯曲屋面。
function eastRoofPatch(parent,name,points,material){
  const vertices=[],uvs=[],indices=[];
  // 顶面、底面和封边共用分段数。连续长檐随湖岸弯折时不留穿出直边。
  // 筒瓦顺坡排水，不能把沿 Z 延伸的两条天桥披檐横着铺。
  const tiled=material.name==='实拍蓝灰陶瓦';
  const alongZ=tiled&&Math.abs(points[1][2]-points[0][2])>Math.abs(points[1][0]-points[0][0]);
  const tileU=(alongZ?points[1][2]-points[0][2]:points[1][0]-points[0][0])<0?-1:1;
  let n=1;
  for(const p of points)for(const q of points)
    n=Math.max(n,Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/1.20));
  for(let triangle=1;triangle<points.length-1;triangle++){
    const a=new THREE.Vector3(...points[0]),b=new THREE.Vector3(...points[triangle]),c=new THREE.Vector3(...points[triangle+1]);
    const rows=[];
    for(let i=0;i<=n;i++){const row=[];
      for(let j=0;j<=n-i;j++){
        const p=a.clone().addScaledVector(b.clone().sub(a),i/n).addScaledVector(c.clone().sub(a),j/n);
        row.push(vertices.length/3);vertices.push(p.x,p.y,p.z);uvs.push((alongZ?p.z:p.x)*(tiled?tileU:1)/2.4,tiled?p.y/.81:p.z/1.6);
      }rows.push(row);
    }
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
      indices.push(rows[i][j],rows[i+1][j],rows[i][j+1]);
      if(j<n-i-1)indices.push(rows[i+1][j],rows[i+1][j+1],rows[i][j+1]);
    }
  }
  // 统一顶面朝上，底面和边框封口，避免俯视与仰视时消失。
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
    if((vertices[b+2]-vertices[a+2])*(vertices[c]-vertices[a])-(vertices[b]-vertices[a])*(vertices[c+2]-vertices[a+2])<0)
      [indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
  }
  const count=vertices.length/3,topIndices=indices.slice();
  for(let i=0;i<count;i++){vertices.push(vertices[i*3],vertices[i*3+1]-.10,vertices[i*3+2]);uvs.push(uvs[i*2],uvs[i*2+1]);}
  for(let i=0;i<topIndices.length;i+=3)indices.push(topIndices[i]+count,topIndices[i+2]+count,topIndices[i+1]+count);
  const winding=points.reduce((area,p,i)=>{
    const q=points[(i+1)%points.length];return area+p[0]*q[2]-p[2]*q[0];
  },0);
  points.forEach((a,i)=>{
    const b=points[(i+1)%points.length],start=vertices.length/3;
    for(let j=0;j<=n;j++){
      const t=j/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;
      vertices.push(x,y,z,x,y-.10,z);uvs.push(t,0,t,1);
      if(j<n){
        const p=start+j*2;
        if(winding>0)indices.push(p,p+2,p+1,p+1,p+2,p+3);
        else indices.push(p,p+1,p+2,p+1,p+3,p+2);
      }
    }
  });
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material);mesh.name=name;parent.add(mesh);return mesh;
}

// 「高二入口天桥平台近景.jpg」：门横在北楼走廊与天桥之间，穿门才到桥上。
function buildEastTerraceEntrance(parent,D,white,stone,blue,metal){
  const group=new THREE.Group();group.name='高二三楼天台入口门';parent.add(group);
  const centerX=(D.x0+D.x1)/2,width=D.x1-D.x0,H=EAST_SCHOOL.baseY+EAST_SCHOOL.height;
  group.userData.terraceDoor={floor:3,baseY:D.baseY,topY:D.topY,wallZ:D.z,x0:D.x0,x1:D.x1,wallEnds:[73.1,77.3],passageAxis:'north-south',from:'north-wing-gallery',to:'entrance-bridge',openDegrees:140,opens:'south-to-bridge',source:'高二入口天桥平台近景.jpg'};
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const frame=new THREE.MeshLambertMaterial({color:0x879087});
  const leafMat=new THREE.MeshLambertMaterial({color:0x63736a});
  const panel=new THREE.MeshLambertMaterial({color:0x758078});
  const hoodMat=new THREE.MeshLambertMaterial({color:0x77766b});
  // 门两边封到楼体和桥侧栏杆；不存在门旁的第二条通道。
  for(const [a,b] of [[73.1,D.x0],[D.x1,77.3]])
    box('天台桥头入口门侧瓷砖实墙',(a+b)/2,(D.baseY+H)/2,D.z,b-a,H-D.baseY,.22,white);
  box('天台桥头入口门上方实墙',centerX,(D.topY+H)/2,D.z,width,H-D.topY,.22,white);
  for(const x of [D.x0-.025,D.x1+.025])box('天台入口灰色金属门框',x,D.baseY+1.30,D.z+.10,.07,2.60,.12,frame);
  box('天台入口门框上沿',centerX,D.topY,D.z+.10,width+.14,.09,.12,frame);
  box('天台门洞齐平门槛',centerX,D.baseY-.025,D.z,width+.02,.05,.30,stone);
  // 从桥上看铰链在左，门扇向桥侧打开，不能把入口朝向侧面的楼梯间。
  const leaf=new THREE.Group();leaf.name='天台向天桥开启门扇';leaf.position.set(D.x0+.015,D.baseY+.025,D.z+.145);
  leaf.rotation.y=THREE.MathUtils.degToRad(-140);group.add(leaf);
  const lb=(name,u,v,w,h,d,m,z=0)=>campusBox(leaf,name,u,v,z,w,h,d,m);
  const leafWidth=width-.06,leafHeight=2.30;
  for(const u of [.045,leafWidth-.045])lb('天台门扇竖边框',u,leafHeight/2,.09,leafHeight,.065,leafMat);
  for(const y of [.045,1.05,leafHeight-.045])lb('天台门扇横框',leafWidth/2,y,leafWidth,.09,.065,leafMat);
  lb('天台门扇下部钢板',leafWidth/2,.55,leafWidth-.16,.93,.055,panel);
  lb('天台门扇下部内凹面板',leafWidth/2,.55,leafWidth-.30,.74,.018,leafMat,.036);
  const wire=makeTex(128,128,(g,w,h)=>{g.fillStyle='#64766f';g.fillRect(0,0,w,h);g.strokeStyle='#364b45';g.lineWidth=1;g.beginPath();for(let i=0;i<=128;i+=12){g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);}g.stroke();},[1,1]);
  const glass=new THREE.MeshPhongMaterial({map:wire,color:0xb7c2b9,transparent:true,opacity:.72,shininess:35});
  lb('天台门上半部网格玻璃',leafWidth/2,1.67,leafWidth-.16,1.10,.025,glass);
  box('天台门固定上亮横框',centerX,D.baseY+2.37,D.z+.10,width,.055,.10,frame);
  box('天台门固定上亮玻璃',centerX,D.baseY+2.49,D.z+.10,width-.08,.18,.025,glass);
  for(const side of [-1,1])lb('天台门旧金属把手',leafWidth-.17,1.10,.055,.21,.08,metal,side*.07);
  for(const y of [.35,1.15,2.00])box('天台门开启铰链',D.x0,D.baseY+y,D.z+.145,.07,.14,.09,frame);
  // 照片门顶是一块短金属挑檐，带斜撑，不把整段天桥封成雨棚。
  eastRoofPatch(group,'天台入口门顶短金属挑檐',[[D.x0-.05,D.topY+.34,D.z+.08],[D.x1+.05,D.topY+.34,D.z+.08],[D.x1+.05,D.topY+.24,D.z+.46],[D.x0-.05,D.topY+.24,D.z+.46]],hoodMat);
  for(const x of [D.x0-.03,D.x1+.03])campusBeam(group,'天台门顶挑檐细斜撑',[x,D.topY-.08,D.z+.14],[x,D.topY+.22,D.z+.43],.035,frame);
  // 门内的瓷砖墙是北楼三层第一间的加宽窗间墙，与两侧门窗一起生成。
  for(let f=3;f<=5;f++)box('天台桥头横墙浅蓝楼层线',75.2,EAST_SCHOOL.baseY+f*3.6-.05,D.z+.135,4.2,.22,.08,blue);
  batchStaticBoxes(group);batchStaticBoxes(leaf);
}

function buildEastEntryBridge(parent,white,stone,blue,metal){
  const group=new THREE.Group();group.name='高二西侧入口二三层天桥';parent.add(group);
  // 2.mp4 31.1–32.4 秒的两翼走廊与天桥是相交的。相片 14、15、17
  // 显示钢栏在北端贴门垛收口，蓝檐和南端栏板止于连楼的外柱。
  const x0=73.1,x1=77.3,levels=[7.24,10.84],tile=eastBlueTileMaterial();
  // 2 号片第 936 帧蓝檐起点紧邻端楼小平台。照片 15 中平台钢栏与实心栏板在此交接。
  const north=45.2,south=74.8,westEave=51.20;
  group.userData.entryBridge={location:'west-entrance',levels,roofTerraceY:10.84,bounds:[x0,north,x1,south],groundPassage:true};
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  const guardSteel=new THREE.MeshPhongMaterial({color:0x68726d,specular:0xd7ddd8,shininess:75});
  function rail(x,y,a,b,name='入口平台不锈钢护栏'){
    // 近照 15、17 可见细竖杆和外挑双横杆，端头与门垛相接，均留在天桥一侧。
    for(const h of [.075,.913,1.052])campusBeam(group,name+'横杆',[x,y+h,a],[x,y+h,b],h>1?.048:.027,guardSteel).userData.noSupport=true;
    const bays=Math.ceil((b-a)*.80/1.3),sub=Math.ceil((b-a)*.8/bays/.136),count=bays*sub;
    for(let i=0;i<=count;i++){
      const post=i%sub===0,z=a+(b-a)*i/count,d=post?.047:.018;
      box(name+'立杆',x,y+(post?.53:.494),z,d,post?1.06:.851,d,guardSteel);
      if(post){
        box(name+'地脚',x,y+.022,z,.083,.044,.102,guardSteel).userData.noSupport=true;
        const knob=new THREE.Mesh(new THREE.SphereGeometry(.048,10,6),guardSteel);
        knob.position.set(x,y+1.087,z);knob.name=name+'柱头';group.add(knob);
      }
    }
  }
  // 原始平面统一使用北负南正的 Z 坐标，窗门和通道不再经过照片左右镜像。
  levels.forEach((y,i)=>{
    const floor=box('高二入口天桥可行走楼板',75.2,y-.12,(north+south)/2,4.2,.24,south-north,stone);
    floor.userData.entryBridgeFloor={floor:i+2,topY:y};
    // 南口二层靠湖侧在外挑露台转角提前收檐，三层抵达走廊边柱，压顶与檐梁共用端线。
    const rightEdge=i===0?73.90:74.71,leftEdge=74.71;
    for(const x of [x0,x1])box('入口天桥浅蓝楼板边线',x,y-.10,(57.7+south)/2,.18,.20,south-57.7,blue);
    // 长桥的湖侧实墙在小折角处终止，北端平台接不锈钢，不能一路铺蓝瓦。
    box('入口长桥临湖白瓷砖栏板',x1,y+.54,(57.7+south)/2,.18,1.08,south-57.7,white);
    box('入口长桥瓷砖滴水压顶',x1,y+1.09,(57.7+south)/2,.26,.06,south-57.7,white);
    // 二层从办公室后墙起，三层与钢栏最后一柱齐平。
    const westWall=i===0?52:westEave;
    box('入口长桥西侧白瓷砖栏板',x0,y+.53,(westWall+south)/2,.18,1.06,south-westWall,white);
    eastRoofPatch(group,'入口天桥临湖蓝瓦披檐',[[77.39,y+.62,57.7],[77.39,y+.62,rightEdge],[77.89,y-.04,rightEdge],[77.89,y-.04,57.7]],tile);
    // 15 号近照里西檐从栏杆转角就开始，直到南翼。湖侧比西侧少跨一段。
    eastRoofPatch(group,'入口天桥西侧蓝瓦披檐',[[73.01,y+.84,westEave],[73.01,y+.84,leftEdge],[72.17,y-.035,leftEdge],[72.17,y-.035,westEave]],tile);
    box('天桥西侧栏板压顶',x0,y+1.086,(westWall+south)/2,.26,.065,south-westWall,white);
    if(i===1){
      box('桥北端钢栏瓷砖接头',x0,y+.534,westWall+.081,.23,1.07,.17,white);
      box('桥北端实心栏板端盖',x0,y+1.088,westWall+.095,.278,.074,.19,white);
    }
    for(const x of [x0,x1]){
      box('天桥南口栏板收头',x,y+.546,south-.102,.256,1.092,.204,white);
      box('天桥南口压顶端盖',x,y+1.097,south-.118,.266,.065,.236,white);
    }
    // 东侧在二层接露台斜栏，在三层接回廊沿。只补板边转角，不跨走道。
    const joint=i===0?73.9:south,end=i===0?78:77.5;
    box('桥头外角瓷砖回折',.5*(x1+end),y+.54,joint,end-x1,.98,.16,white);
    box('桥头外角石压顶',.5*(x1+end),y+1.064,joint,end-x1,.078,.188,white);
    for(const [x,d,start,stop] of [[77.81,1,57.7,rightEdge],[72.25,-1,westEave,leftEdge]]){
      const span=stop-start,z=(stop+start)/2;
      box('天桥蓝瓦檐底灰色滴水收口',x,y-.087,z,.25,.10,span,stone);
      box('天桥蓝瓦下沿蓝瓷砖檐带',x-.08*d,y-.23,z,.26,.19,span,blue);
      box('天桥内外两侧檐下承梁',x-(d>0?.36:.53)*d,y-.22,z,d>0?.52:.86,.24,span,white);
      const a=d>0?[77.40,y+.60]:[73.005,y+.82];
      campusBeam(group,'披檐靠桥头的白色封边',[a[0],a[1],stop],[x+.071*d,y-.048,stop],.063,white);
      campusBeam(group,'披檐北端瓷砖包边',[a[0],a[1],start],[x+.071*d,y-.048,start],.067,white);
    }
    // 小折角的南端与首根立柱齐平，不能在立柱前方悬空提早收口。
    box('入口连接层局部凸出平台',77.43,y-.12,54.95,.44,.24,5.5,stone);
    box('入口连接层凸出白色实心栏板',77.65,y+.53,54.95,.18,1.06,5.5,white);
    box('入口连接层凸出栏板加深檐梁',77.50,y-.31,54.95,.48,.62,5.5,white);
    box('入口连接层凸出栏板浅蓝底带',77.75,y-.51,54.95,.06,.23,5.5,blue);
    for(const z of [52.2,57.7])box('入口小折角短横墙',77.475,y+.53,z,.53,1.06,.20,white);
  });
  for(const x of [x0,x1])for(const z of [57.7,63.3,68.9,74.5]){
    box('入口二层天桥白色立柱',x,9.04,z,.37,3.60,.37,white);
    if(z===74.5)box('天桥南口上部转角柱',x,12.64,z,.37,3.60,.37,white);
  }
  // 南翼上层柱网与桥侧柱错位，楼板底设转接梁，柱与栏板停在走廊边。
  for(const y of [7.24,10.84,14.44]){
    box('南楼桥口跨柱白梁',75.45,y-.223,74.655,5.22,.437,.565,white);
    box('南楼桥口转角滴水线',75.45,y-.371,74.35,5.23,.095,.055,blue);
  }
  // 照片 7、17 中凸栏板的北边是一根连续的瓷砖墙垛，天台端头有细白管。
  box('入口桥梁北端通高墙垛',77.50,7.24,52.09,.41,7.28,.50,white);
  for(const z of [45.5,52.05]){
    box('入口桥办公室檐下横梁',77.37,8.85,z,.36,3.59,.36,white);
    const downpipe=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,7.15,10),white);
    downpipe.name='入口桥北端雨水管';downpipe.position.set(77.71,7.24,z-.15);group.add(downpipe);
    for(let y=4.27;y<10.73;y+=1.64)box('入口桥落管管箍',77.64,y,z-.15,.31,.047,.16,metal);
  }
  for(const y of levels){
    box('入口桥办公室临湖檐梁',77.25,y-.284,48.73,.30,.52,6.86,white);
    box('入口桥办公室檐梁下口蓝带',77.41,y-.49,48.73,.071,.207,6.86,blue);
  }
  // 三层北端是办公室顶上的露天平台，前后均用透空钢栏杆。
  // 桥侧钢栏杆封到横向门墙；门洞是北端进入天桥的唯一开口。
  rail(x0,10.84,north+.085,westEave-.015);rail(x1,10.84,north+.085,52.19);
  buildEastTerraceEntrance(group,{baseY:10.84,topY:13.44,z:north,x0:75.55,x1:76.95},white,stone,blue,metal);
  box('办公室门前临湖白瓷砖矮墙',x1,7.77,(north+52.25)/2,.18,1.06,52.25-north,white);
  box('办公室门前矮墙收边',x1,8.32,(north+52.25)/2,.255,.063,52.25-north,white);
  for(const y of levels)box('天桥北端接廊小墙垛',77.395,y+.536,north+.073,.224,1.074,.176,white);
  box('办公室下架空层临湖矮墙',77.42,3.92,48.75,.32,.61,6.91,white);
  box('办公室后墙北端接楼栏板',x0,7.77,(north+45.60)/2,.22,1.06,45.60-north,white);

  // 办公室靠西封闭，门窗朝湖；北侧门前走廊是唯一绕行路线。
  const office=new THREE.Group();office.name='高二北端二楼天桥小办公室';group.add(office);
  office.userData.office={floor:2,baseY:7.24,bounds:[73.1,45.4,75.75,52.0],door:{x:75.75,z:46.6,width:1.5},corridorX:76.5,passageSide:'lake-front-only'};
  const ob=(name,x,y,z,w,h,d,m)=>campusBox(office,name,x,y,z,w,h,d,m);
  ob('办公室封闭西后墙',73.13,8.97,48.7,.22,3.46,6.6,white);
  for(const z of [45.4,52.0])ob('办公室端部隔墙',74.42,8.97,z,2.65,3.46,.16,white);
  // 门在向西照片的右边（北边），窗在左边；门洞是真实空洞。
  ob('办公室临湖门边墙',75.75,8.97,45.625,.18,3.46,.45,white);
  ob('办公室窗下白瓷砖墙',75.75,7.77,49.75,.18,1.06,4.5,white);
  ob('办公室窗顶过梁',75.75,10.42,49.75,.18,.60,4.5,white);
  ob('办公室门窗间白柱',75.75,8.97,47.49,.22,3.46,.28,white);
  ob('办公室南侧窗边墙',75.75,8.97,51.54,.18,3.46,.92,white);
  ob('办公室门洞上梁',75.75,10.25,46.6,.18,.94,1.5,white);
  const glass=new THREE.MeshPhongMaterial({color:0x284039,transparent:true,opacity:.76,shininess:65,depthWrite:false});
  // 清晰近景中是四格铝窗，窗上部一道横档；南侧留出较宽的瓷砖窗肩。
  ob('办公室临湖铝框窗玻璃',75.76,9.19,49.34,.035,1.78,3.28,glass);
  const frame=new THREE.MeshLambertMaterial({color:0xb5c3bb});
  for(const z of [47.70,48.52,49.34,50.16,50.98])ob('办公室窗竖框',75.82,9.19,z,.06,1.84,.055,frame);
  for(const y of [8.28,9.57,10.10])ob('办公室窗横框',75.82,y,49.34,.06,.055,3.34,frame);
  for(const z of [45.85,47.35])ob('办公室浅灰门框',75.84,8.51,z,.07,2.54,.07,frame);
  ob('办公室门框上沿',75.84,9.78,46.6,.07,.07,1.57,frame);
  // 门扇贴着北端内墙敞开，门口保留足够净宽。
  const doorMat=new THREE.MeshLambertMaterial({color:0x687b72});
  ob('办公室向内开启的灰绿门扇',75.04,8.48,45.98,1.36,2.42,.055,doorMat);
  ob('办公室门扇上部玻璃',75.04,8.99,46.015,.98,.91,.025,glass);
  ob('办公室门扇下部嵌板',75.04,7.91,46.015,1.08,.68,.025,frame);
  ob('办公室门把手',75.54,8.39,46.05,.06,.18,.04,metal);
  const wood=new THREE.MeshLambertMaterial({color:0xb1a17f});
  ob('小办公室办公桌面',74.25,8.02,50.4,1.32,.08,.68,wood);
  for(const x of [73.73,74.77])for(const z of [50.17,50.63])ob('办公室桌脚',x,7.62,z,.045,.70,.045,metal);
  ob('办公室北侧矮文件柜',73.52,7.92,48.6,.48,1.36,1.3,wood);
  ob('办公室平顶灯盘',74.4,10.57,49.3,.72,.045,1.15,new THREE.MeshBasicMaterial({color:0xfff1cb}));

  // 一楼纵向架空，两块橱窗后留有实际走道。北端侧面有砖墙和背光的窗格。
  const shadow=new THREE.MeshLambertMaterial({color:0x545650});
  box('办公室下北端后墙贴砖',73.16,5.31,48.63,.17,3.36,6.65,shadow);
  const dim=new THREE.MeshLambertMaterial({color:0x353e41});
  for(const z of [47.01,50.34]){
    box('办公室下沿廊深色玻璃',73.255,5.29,z,.033,1.68,2.94,dim);
    for(let j=-2;j<=2;j++)box('架空层后墙窗竖框',73.29,5.29,z+j*.73,.047,1.74,.047,shadow);
    box('架空层后墙窗上框',73.29,5.74,z,.041,.049,2.95,shadow);
  }
  for(const z of [45.5,52.2,57.85,63.5,68.9,74.5])for(const x of [73.26,77.14])
    box('入口天桥首层承托柱',x,5.32,z,.40,3.40,.40,white);
  // 西南转角之外的外机与白管属于端楼小平台，跟随通风孔端楼的平面变换。
  const pipeYellow=new THREE.MeshLambertMaterial({color:0xc9a13b});
  campusBeam(group,'二层桥檐下黄色管线',[77.18,6.52,52.2],[77.18,6.52,63.6],.045,pipeYellow);
  const noticeTex=makeRecipe(1024,384,(g,w,h)=>{
    g.fillStyle='#5c5b55';g.fillRect(0,0,w,h);
    // Warm cream interior backing
    g.fillStyle='#cbc8bd';g.fillRect(10,12,w-20,h-24);
    // Red school honor-roll header strip visible in photo 17
    g.fillStyle='#a8382f';g.fillRect(26,18,w-52,18);
    g.fillStyle='#f2deb0';
    for(let k=0;k<18;k++)g.fillRect(160+k*38,23,24,7);
    for(let i=0;i<12;i++){
      const x=22+i*(w-44)/12,cw=(w-44)/12-5;
      g.fillStyle=i%3===0?'#dfe2d6':'#d7dcd0';g.fillRect(x,42,cw,h-62);
      g.fillStyle='#b57c68';g.fillRect(x+4,47,cw-8,6);
      for(let row=0;row<26;row++)for(let col=0;col<4;col++){
        g.fillStyle=row%6===0?'#7c857d':'#9da49c';
        g.fillRect(x+5+col*(cw-10)/4,58+row*10.5,Math.max(4,(cw-16)/4),1.5);
      }
    }
    // Subtle glass case diagonal reflection
    const gl=g.createLinearGradient(0,0,w*.6,h);
    gl.addColorStop(0,'rgba(255,255,255,0.10)');gl.addColorStop(0.45,'rgba(255,255,255,0.02)');gl.addColorStop(1,'rgba(0,0,0,0.08)');
    g.fillStyle=gl;g.fillRect(0,0,w,h);
  });
  const notice=new THREE.MeshLambertMaterial({map:noticeTex});
  const noticeFrame=new THREE.MeshLambertMaterial({color:0x9c9d8f});
  const noticeTrim=new THREE.MeshLambertMaterial({color:0xa89280});
  for(const [a,b] of [[52.45,57.60],[58.10,63.25]]){
    const z=(a+b)/2,d=b-a;
    box('一楼柱间成绩公告栏',76.30,5.2,z,.12,1.48,d,[notice,noticeFrame,noticeFrame,noticeFrame,noticeFrame,noticeFrame]);
    for(const end of [a,b]){box('成绩公告栏金属边框',76.39,5.2,end,.08,1.60,.075,noticeFrame);box('成绩公告栏支脚',76.30,4.02,end,.07,.80,.07,noticeFrame);}
    for(const y of [4.42,5.98])box('成绩公告栏横框',76.39,y,z,.08,.055,d+.08,noticeTrim);
    box('成绩公告栏浅灰雨帽',76.30,6.04,z,.30,.075,d+.18,noticeFrame);
  }
  const groundGray=new THREE.MeshLambertMaterial({color:0x90968a});
  box('桥下湖边齐平排水沟',76.82,3.645,60,.16,.018,13.6,groundGray);
  for(let z=53.4;z<66.7;z+=.32)box('桥下排水沟金属格栅',76.82,3.658,z,.16,.012,.026,metal);
  // 首层只在两块公告栏对应的临湖段设栏杆，不延伸至办公室下方或入口。
  const noticeRailStart=52.2,noticeRailEnd=63.5;
  group.userData.noticeRail={rawStart:noticeRailStart,rawEnd:noticeRailEnd};
  for(const h of [.17,.54,1.04])campusBeam(group,'桥下一楼水岸护栏横杆',[77.05,3.62+h,noticeRailStart],[77.05,3.62+h,noticeRailEnd],.045,guardSteel);
  const noticeRailPosts=Math.ceil((noticeRailEnd-noticeRailStart)/1.25);
  for(let i=0;i<=noticeRailPosts;i++)box('桥下一楼水岸护栏立柱',77.05,4.15,noticeRailStart+(noticeRailEnd-noticeRailStart)*i/noticeRailPosts,.055,1.06,.055,guardSteel);
  // 北楼首层仅有一条贴窗窄滴水蓝檐（对照 14/22/23 实拍北翼无宽大铁皮棚遮挡空调机）；南岸步道上方为连续蓝铁皮顶雨棚。
  const sheetMap=makeTex(128,128,(g,w,h)=>{g.fillStyle='#347eb0';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){g.fillStyle='#6aa8cf';g.fillRect(x,0,2,h);g.fillStyle='#1f5a82';g.fillRect(x+13,0,3,h);}},[1,1]);
  const sheet=new THREE.MeshLambertMaterial({map:sheetMap});
  eastRoofPatch(group,'高二北楼首层连续蓝色雨棚',[[77.5,6.54,45.24],[100.5,6.54,45.24],[100.5,6.42,45.74],[77.5,6.42,45.74]],sheet);
  // 檐口退进步道，照片 23 的钢棚只覆盖南岸，折至长窗房一侧收口。
  eastRoofPatch(group,'高二入口内侧首层蓝色雨棚',[[78.1,6.48,74.12],[100.85,6.48,74.12],[100.85,6.34,71.85],[78.1,6.34,71.85]],sheet);
  eastRoofPatch(group,'高二南岸蓝棚转折段',[[97.84,6.44,68.27],[100.85,6.44,69.19],
    [100.85,6.34,71.85],[97.84,6.34,71.85]],sheet);
  batchStaticBoxes(group);
}

// 操场正面左侧的低层附楼接到通风孔端楼，不能留一条露出山坡的空缝。
function buildEastFieldSideAnnex(parent,white,stone,blue,metal){
  const group=new THREE.Group();group.name='高二操场侧低楼与端楼衔接';group.position.set(2.54,0,EAST_SCHOOL.towerNorth-33.2);parent.add(group);
  group.userData.annex={touchesCoreZ:EAST_SCHOOL.towerNorth,baseY:3.62,terraceY:7.24,backRoofY:10.84};
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  box('左侧附楼实体高地基座',72.5,1.81,23.2,11.0,3.62,20.0,stone);
  box('左侧低楼后部素墙',77.2,5.32,23.2,.28,3.4,20,white);
  box('左侧低楼前廊楼板',72.5,7.12,23.2,11.0,.24,20.0,stone);
  box('左侧低楼前廊蓝色檐线',66.97,7.14,23.2,.14,.22,20,blue);
  for(const z of [13.3,18.2,23.2,28.2,33.0])box('左侧低楼架空廊白柱',67.12,5.34,z,.28,3.44,.28,white);
  // 上部房间退后，下层前廊和屋顶平台保持通透。
  box('左侧附楼退后上层房间',74.8,9.04,23.2,6.0,3.6,20.0,white);
  box('左侧附楼平屋面',74.8,10.91,23.2,6.3,.14,20.2,stone);
  box('左侧附楼上部浅蓝收边',71.72,10.81,23.2,.16,.22,20.0,blue);
  for(const h of [.16,.56,1.04])campusBeam(group,'左侧附楼平台金属横栏',[66.95,7.24+h,13.2],[66.95,7.24+h,33.2],.045,metal);
  for(let z=13.2;z<=33.2;z+=.3)box('左侧附楼平台金属细栏',66.95,7.76,z,.035,1.04,.035,metal);
  const tank=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,1.55,12),metal);tank.name='操场左侧低楼屋顶水箱';tank.position.set(74.8,11.76,22.4);group.add(tank);
  for(let i=0;i<4;i++){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.66,.025,4,12),metal);ring.rotation.x=Math.PI/2;ring.position.set(74.8,11.2+i*.34,22.4);group.add(ring);
  }
  batchStaticBoxes(group);
}

// ---------- src/scene/east-inner-court.js ----------
// 卫星轮廓：北楼保持直线，南楼先直后弯，东端收成明显窄口。
// 西侧入口为锚点。平面比例按俯视参考估计，所有岸线与楼体共用此映射。
function eastCourtPlanPoint(x,z){
  const [lx,lz]=eastLocalCourtPoint(x,z),p=eastWorldPoint(lx,0,lz);
  return [p.x,p.z];
}
function eastLocalCourtPoint(x,z){
  const u=Math.max(0,x-76),t=THREE.MathUtils.clamp((x-87)/27,0,1);
  const bend=t*t*(3-2*t),d=Math.max(0,z-45.2);
  const joinRelief=1.6*THREE.MathUtils.smoothstep(x,98,102)*(1-THREE.MathUtils.smoothstep(x,107,114))*THREE.MathUtils.smoothstep(z,45.2,51.6)*(1-THREE.MathUtils.smoothstep(z,61,95));
  // 西南端的收拢必须缓慢完成；4.5m内压缩整段26m岸线会出现负导数和反向护栏。
  const wingScale=z>45.2?1-.20*Math.max(THREE.MathUtils.smoothstep(x,69.4,73.1),THREE.MathUtils.smoothstep(z,60,74.8)):1;
  // 收窄的是内院；南楼内墙之外的教室进深不能被一起挤扁。
  const taperDepth=Math.min(d,74.8-45.2);
  // 东端长窗正面约三层楼高的宽度。湖岸转弯后给走廊和长窗房留足进深，
  // 保持短桥的起止位置与北侧直楼不动。继续向外的教室采用平移。
  const terraceRelief=.28*THREE.MathUtils.smoothstep(x,100,109)*THREE.MathUtils.clamp(z-51.6,0,23.2);
  return [x+.25*u-.65*Math.max(0,x-105)+.06*bend*d,45.2+(z-45.2-.76*bend*taperDepth)*wingScale+joinRelief+terraceRelief];
}

function applyEastCourtPlan(root){
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(),items=[];
  root.traverse(o=>{if((o.isMesh||o.isLine)&&o.geometry)items.push(o);});
  const p=new THREE.Vector3(),instance=new THREE.Matrix4();
  function deform(geometry,matrix){
    let g=geometry.clone();
    if(geometry.type==='BoxGeometry'){
      const b=geometry.parameters,e=matrix.elements;
      const nx=Math.min(32,Math.max(1,Math.ceil(b.width*Math.hypot(e[0],e[2])/1.5)));
      const nz=Math.min(32,Math.max(1,Math.ceil(b.depth*Math.hypot(e[8],e[10])/1.5)));
      const ny=Math.min(32,Math.max(1,Math.ceil(b.height*Math.hypot(e[4],e[6])/1.5)));
      g.dispose();g=new THREE.BoxGeometry(b.width,b.height,b.depth,nx,ny,nz);
    }
    const back=matrix.clone().invert(),a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i).applyMatrix4(matrix);const q=eastLocalCourtPoint(p.x,p.z);
      p.x=q[0];p.z=q[1];p.applyMatrix4(back);a.setXYZ(i,p.x,p.y,p.z);
    }
    // Large quads become tapered prisms, so they must not enter the unit-box batching path.
    g.type='BufferGeometry';a.needsUpdate=true;
    if(g.attributes.normal)g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
  }
  function canUseAffine(size,bounds){
    // 前后跨越转弯的长构件，不能仅用中心切线作近似。细横杆与檐边同样细分。
    if(size.x*size.z>4)return false;
    if(size.x>2&&bounds.max.x>87)return false;
    if(size.z>2&&bounds.max.z>45.2&&(bounds.max.x>97||bounds.min.x<74.1))return false;
    return true;
  }
  function localAffine(center){
    const e=.001,[x,z]=eastLocalCourtPoint(center.x,center.z);
    const dx=eastLocalCourtPoint(center.x+e,center.z),dz=eastLocalCourtPoint(center.x,center.z+e);
    const xx=(dx[0]-x)/e,xz=(dz[0]-x)/e,zx=(dx[1]-z)/e,zz=(dz[1]-z)/e;
    return new THREE.Matrix4().set(xx,0,xz,x-xx*center.x-xz*center.z,0,1,0,0,zx,0,zz,z-zx*center.x-zz*center.z,0,0,0,1);
  }
  for(const o of items){
    // 凹形楼板先弯折轮廓再三角化。它已在最终平面，不能再变形一次。
    if(o.userData.eastMappedDeck||o.userData.eastMappedClassroom||o.userData.eastRigidEntry)continue;
    const base=inverse.clone().multiply(o.matrixWorld);o.geometry.computeBoundingBox();
    if(o.isInstancedMesh){
      const parts=o.userData.parts,kept=[];let count=0;
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,instance);const matrix=base.clone().multiply(instance);
        const bounds=o.geometry.boundingBox.clone().applyMatrix4(matrix),size=bounds.getSize(new THREE.Vector3());
        if(bounds.max.x<=76&&bounds.max.z<=45.2){o.setMatrixAt(count++,instance);if(parts)kept.push(parts[i]);continue;}
        if(!canUseAffine(size,bounds)){
          const geometry=deform(o.geometry,matrix);geometry.applyMatrix4(matrix);
          const mesh=new THREE.Mesh(geometry,o.material);mesh.name=parts?parts[i].name:o.name;
          mesh.userData=parts?{...parts[i]}:{...o.userData};mesh.castShadow=o.castShadow;mesh.receiveShadow=o.receiveShadow;root.add(mesh);
        }else{
          const affine=localAffine(bounds.getCenter(new THREE.Vector3()));
          o.setMatrixAt(count++,base.clone().invert().multiply(affine).multiply(matrix));if(parts)kept.push(parts[i]);
        }
      }
      o.count=count;if(parts)o.userData.parts=kept;o.instanceMatrix.needsUpdate=true;
    }else{
      const bounds=o.geometry.boundingBox.clone().applyMatrix4(base),size=bounds.getSize(new THREE.Vector3());
      if(bounds.max.x<=76&&bounds.max.z<=45.2)continue;
      if(o.geometry.type==='BoxGeometry'&&canUseAffine(size,bounds)){
        const affine=localAffine(bounds.getCenter(new THREE.Vector3())),parent=inverse.clone().multiply(o.parent.matrixWorld).invert();
        o.matrix.copy(parent.multiply(affine).multiply(base));o.matrixAutoUpdate=false;
      }else o.geometry=deform(o.geometry,base);
    }
    if(o.userData.lake){
      const lake=o.userData.lake,outline=lake.outline;
      lake.guardSegments=outline.flatMap((a,i)=>lakeRailSegments(a,outline[(i+1)%outline.length],lake.railOpenings))
        .map(pair=>pair.map(([x,z])=>eastLocalCourtPoint(x,z)));
      o.userData.lake.outline=o.userData.lake.outline.map(([x,z])=>eastLocalCourtPoint(x,z));
      o.userData.lake.plan='satellite-curved-wedge';
    }
  }
  // 收成凹曲线后必须重新三角剖分湖洞，不能沿用原矩形的内部三角形。
  function subdivideLakeGeo(shape,maxEdge=.80,passes=3){
    let geo=new THREE.ShapeGeometry(shape).toNonIndexed();
    for(let pass=0;pass<passes;pass++){
      const pos=geo.attributes.position.array,next=[];
      for(let i=0;i<pos.length;i+=9){
        const ax=pos[i],ay=pos[i+1],az=pos[i+2],bx=pos[i+3],by=pos[i+4],bz=pos[i+5],cx=pos[i+6],cy=pos[i+7],cz=pos[i+8];
        const dab=Math.hypot(bx-ax,by-ay),dbc=Math.hypot(cx-bx,cy-by),dca=Math.hypot(ax-cx,ay-cy);
        if(Math.max(dab,dbc,dca)<=maxEdge){next.push(ax,ay,az,bx,by,bz,cx,cy,cz);continue;}
        const mx=(ax+bx)/2,my=(ay+by)/2,mz=(az+bz)/2,nx=(bx+cx)/2,ny=(by+cy)/2,nz=(bz+cz)/2,ox=(cx+ax)/2,oy=(cy+ay)/2,oz=(cz+az)/2;
        next.push(ax,ay,az,mx,my,mz,ox,oy,oz, mx,my,mz,bx,by,bz,nx,ny,nz, ox,oy,oz,nx,ny,nz,cx,cy,cz, mx,my,mz,nx,ny,nz,ox,oy,oz);
      }
      const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(next,3));
      geo.dispose();geo=out;
    }
    geo.rotateX(-Math.PI/2);
    const p=geo.attributes.position,uvs=[];
    for(let i=0;i<p.count;i++)uvs.push((p.getX(i)-78)/37,(p.getZ(i)-45.2)/26);
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
    return geo;
  }
  const water=root.getObjectByName('高二楼内湖水面'),bank=root.getObjectByName('高二湖岸带真实湖洞基座');
  if(water&&bank){
    const points=water.userData.lake.outline.map(([x,z])=>new THREE.Vector2(x,-z));
    const lakeShape=new THREE.Shape(points),bankShape=new THREE.Shape(bank.userData.outerOutline.map(([x,z])=>{const p=eastLocalCourtPoint(x,z);return new THREE.Vector2(p[0],-p[1]);}));
    bankShape.holes.push(new THREE.Path(points));
    for(const [name,shape,depth] of [['高二湖岸带真实湖洞基座',bankShape,3.62],['高二湖周连续步道',bankShape,0],['高二楼内湖水面',lakeShape,0],['高二楼内湖池底',lakeShape,0]]){
      const mesh=root.getObjectByName(name);
      const geo=name==='高二楼内湖水面'?subdivideLakeGeo(shape,.85,3):(depth?new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}):new THREE.ShapeGeometry(shape));
      if(name!=='高二楼内湖水面')geo.rotateX(-Math.PI/2);
      if(name==='高二楼内湖池底'){const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-78)/37,(p.getZ(i)-45.2)/26);}
      mesh.geometry.dispose();mesh.geometry=geo;
    }
    // 真实池底河床鹅卵石纹理 + 水体厚度吸收层 + 立体水下卵石 + 10 尾游动锦鲤
    const basinMesh=root.getObjectByName('高二楼内湖池底');
    if(basinMesh){
      const bedTex=makeTex(512,512,(g,w,h)=>{
        g.fillStyle='#1d332a';g.fillRect(0,0,w,h);
        for(let i=0;i<160;i++){
          const x=(i*173)%w,y=(i*97)%h,rx=6+(i%14),ry=4+(i%9);
          g.fillStyle=['#284237','#1a2c24','#324d40','#233a2f'][i%4];
          g.beginPath();g.ellipse(x,y,rx,ry,(i*.5)%3,0,Math.PI*2);g.fill();
        }
        speckle(g,w,h,1600,0.06,false);
      },[5,3]);
      basinMesh.material=new THREE.MeshLambertMaterial({map:bedTex});
    }
    const volGeo=new THREE.ShapeGeometry(lakeShape);volGeo.rotateX(-Math.PI/2);
    const volMat=new THREE.MeshBasicMaterial({color:0x1b4c3d,transparent:true,opacity:.36,depthWrite:false});
    const volMesh=new THREE.Mesh(volGeo,volMat);volMesh.position.y=water.position.y-.72;volMesh.name='高二楼内湖水体深层折射层';volMesh.userData.noBatch=true;water.parent.add(volMesh);
    const rockMat=new THREE.MeshLambertMaterial({color:0x3c4b43,flatShading:true});
    const rockGeo=new THREE.IcosahedronGeometry(.48,1);
    const rocks=new THREE.InstancedMesh(rockGeo,rockMat,18),rDummy=new THREE.Object3D();
    for(let i=0;i<18;i++){
      const rx=81.5+(i%6)*3.6+Math.sin(i*2.1)*.8,rz=51.5+Math.floor(i/6)*5.8+Math.cos(i*1.7)*.9;
      rDummy.position.set(rx,.74+(i%3)*.12,rz);rDummy.rotation.set(i*.3,i*.7,0);rDummy.scale.set(1.2+(i%3)*.4,.55+(i%2)*.2,1.0+(i%4)*.2);rDummy.updateMatrix();
      rocks.setMatrixAt(i,rDummy.matrix);
    }
    rocks.instanceMatrix.needsUpdate=true;rocks.name='高二楼内湖水底天然卵石';rocks.userData.noBatch=true;water.parent.add(rocks);
    const koiList=[];
    const koiCols=[0xd4421a,0xe87a24,0xf0ece0,0xc62d18,0xd99e28];
    for(let k=0;k<10;k++){
      const fg=new THREE.Group();fg.name='高二楼内湖游动锦鲤';
      const kMat=new THREE.MeshLambertMaterial({color:koiCols[k%koiCols.length],emissive:0x220d05,emissiveIntensity:.28});
      const body=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),kMat);body.scale.set(2.4,.55,.85);body.userData.noBatch=true;fg.add(body);
      const tail=new THREE.Mesh(new THREE.ConeGeometry(.075,.18,6),kMat);tail.rotation.z=-Math.PI/2;tail.scale.set(.35,1,1.1);tail.position.x=-.26;tail.userData.noBatch=true;fg.add(tail);
      const [cx,cz]=eastLocalCourtPoint(82.1+(k%5)*3.32,54.72+Math.floor(k/5)*8.10);
      const rx=1.28+(k%3)*.28,rz=(1.08+((k+1)%3)*.28)*(k%5===4?.68:1);
      const spd=.28+(k%4)*.083,ph=k*.78;
      fg.position.set(cx+rx,2.72+(k%3)*.06,cz);water.parent.add(fg);
      koiList.push({group:fg,tail,cx,cz,baseY:2.72+(k%3)*.06,rx,rz,speed:spd*(k%2?1:-1),phase:ph});
    }
    water.userData.koiFish=koiList;
  }
  const link=root.getObjectByName('高二东端短跨架空连接');
  if(link){const a=eastLocalCourtPoint(104.3,45.2),b=eastLocalCourtPoint(104.3,51.6);link.userData.shortOpenLink.span=Math.hypot(b[0]-a[0],b[1]-a[1]);}
  root.userData.layout.courtPlan={wingGapScale:.80,westAnchor:76,northAnchor:45.2,eastTaper:.76,obliqueOffset:.06,eastLengthScale:1.25,endLengthScale:.60,bendStart:87,bendEnd:114,eastJoinRelief:1.6,reliefFadeZ:[61,95],terraceRelief:[100,109,.28]};
  root.updateMatrixWorld(true);
}

/* 四张向东内院照片：北侧直楼、右侧回折楼、东端短桥和弧形楼梯。 */
function buildEastInnerCourt(parent,white,stone,blue,metal){
  // 走廊下表面的颜色与原来的灰绿板底一致。教室本身等楼翼变形后再建。
  const soffit=new THREE.MeshLambertMaterial({color:0x829084});
  parent.traverse(o=>{
    if(o.isMesh&&(o.name==='内院外廊楼板'||o.name==='高二开放连接处楼板'))
      o.material=[stone,stone,stone,soffit,stone,stone];
  });
  const group=new THREE.Group();group.name='高二内院四图校准结构';parent.add(group);
  group.userData.layout={northBlock:'straight',rightBlock:'curved-south-wing-with-rounded-end',
    shortLink:{x0:101.4,x1:107.2,z0:43.8,z1:51.8,levels:[7.22,10.82,14.42,18.02]},
    terraceY:7.22,roundLanding:{type:'world-space-switchback-half-landings',levels:[5.42,9.02]},
    waterClearX:103.325,groundWalkX:[103.9,105.2],oldFullCourtSpansRemoved:true};
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  // 东端与长翼共用楼板标高。原折角井已补回，湖侧弧梯仍保留独立洞口。
  buildEastSatelliteRoundEnd(group,stone);
  box('高二右楼南端实体地基',107.05,EAST_SCHOOL.baseY/2,82,7.3,EAST_SCHOOL.baseY,9.6,stone);
  // 折角间楼板铺到 103.4，沿原边接到圆头。
  classroomPlates(group,'高二右楼南端转角教室',classroomRect(103.40,110.4,77.2,86.8),
    EAST_SCHOOL.baseY,3.6,5,{east:true,offset:.02,firstSkin:.02,thickness:.24});

  // 水边斜面长窗。先在原始局部平面按两端点放置，后续楼板、窗框和栏杆一起随湖岸弯折。
  function face(name,a,b,y,thickness,height,material){
    const [dx,dz]=[b[0]-a[0],b[1]-a[1]];
    const m=box(name,(a[0]+b[0])/2,y,(a[1]+b[1])/2,thickness,height,Math.hypot(dx,dz)+.012,material);
    m.rotation.y=Math.atan2(dx,dz);return m;
  }
  const glassStart=[101.43,51.78],glassCorner=[97.56,65.95];
  // 窗房向北伸到梯旁。靠水一侧的悬挑窗台下设浅色基梁和蓝砖驳岸。
  face('东端长窗下贴水白梁',glassStart,glassCorner,3.65,.51,.34,white);
  face('东端长窗下蓝砖墙基',glassStart,glassCorner,3.28,.44,.46,blue);
  face('右楼水边长窗下墙',glassStart,glassCorner,4.08,.30,.92,white);
  face('长窗底部浅色窗台',glassStart,glassCorner,4.56,.39,.1,white);
  face('右楼长窗房顶梁',glassStart,glassCorner,6.75,.35,.54,white);
  face('长窗房左侧实墙',glassStart,[103.55,51.78],5.32,.24,3.4,white);
  const blankCorner=[97.62,70.51];
  face('长窗房尽端白墙',glassCorner,blankCorner,5.32,.24,3.4,white);
  face('长窗房转角白墙',blankCorner,[103.55,70.18],5.32,.24,3.4,white);
  face('长窗房转角蓝色驳岸',glassCorner,blankCorner,3.32,.43,.59,blue);
  face('长窗房转角窗台收口',glassCorner,blankCorner,3.73,.45,.31,white);
  // 从弧形用餐区可直接进到临水长窗。原通长步道墙和卷闸改为两根承重柱及同一根顶梁。
  box('长窗房临廊连续顶梁',103.55,6.79,60.98,.26,.46,18.4,white);
  for(const z of [54.6,66.15])box('临湖配餐柱',103.55,5.275,z,.27,3.27,.28,white);
  // 完成面接到走廊，原侧墙拆除后不能留下窄缝或露水。
  deck([[103.52,51.78],[104.52,51.78],[104.52,70.18],[103.52,70.18]],3.638,'东厅临廊补齐地坪',true);
  const silver=new THREE.MeshPhongMaterial({color:0xb5bfbc,shininess:62});
  const tileBase=new THREE.MeshLambertMaterial({color:0xdddcd5});
  // 长窗末端的蓝棚斜撑原先伸入室内。仅封闭配餐区梁下，室外雨棚、岸线及弧梯均不调整。
  // 在压型板、花梁投影下方包边，净高按最低弦杆预留。
  const soffitEdge=[[97.78,67.86],[101.12,68.76],[101.12,70.31],[97.78,70.48]];
  deck(soffitEdge,6.13,'东厅配餐区末端吊顶',true);
  for(let j=0;j<2;j++)face('东厅室内收边梁',soffitEdge[j],soffitEdge[j+1],6.45,.094,1.11,tileBase);
  for(const [a,b]of [[54.88,61.1],[66.33,69.5]]){
    const z=(a+b)*.5;
    box('弧形东厅配餐柜',102.79,4.084,z,.77,.86,b-a,tileBase);
    box('东厅不锈钢工作台',102.79,4.56,z,.911,.092,b-a+.08,silver);
    box('配餐柜贴墙挡边',103.198,4.735,z,.066,.286,b-a,silver);
    for(let u=a+.23;u<b;u+=.98)box('配餐柜立边',102.39,4.06,u,.03,.80,.014,silver);
    box('东厅取餐灯管',101.13,6.71,z,.16,.055,1.88,white);
  }
  // 三段临水外窗与东厅取餐通道在同一平面映射中开洞。
  deck([glassStart,glassCorner,blankCorner,[103.55,70.18],[103.55,51.78]],3.64,'临湖首层长窗房地坪',true);
  box('南侧长窗房上方二层露台',91.2,7.10,75.55,26.4,.24,3.3,stone);
  // 照片 20、21。上层瓷砖栏板和立柱共用走廊外沿。二层临湖露台更宽，
  // 转角另外挑出一小段。下方长窗后退，首层走道从挑板下方穿过。
  const galleryX=104.55,terraceX=101.02,projectX=96.98;
  const blindStart=[102.06,52.16],blindEnd=[103.16,62.03];
  // 楼翼从短桥的无窗山墙朝湖面方向斜出，再绕圆角转向南翼。位于
  // 下层的露台更宽。正对短桥时应当能看见右侧这整段的水平腰线。
  const turn=new THREE.QuadraticBezierCurve3(new THREE.Vector3(98.66,0,71.05),
    new THREE.Vector3(98.16,0,72.43),new THREE.Vector3(99.10,0,73.41));
  const corner=[blindEnd,...turn.getPoints(10).map(p=>[p.x,p.z]),[99.76,74.8]];
  // 这条回廊向南接在长楼最后一根白柱上。内侧留出实拍二层露台上方的小天井，
  // 不把内凹的板边直接当成正面栏板，也不让曲线与后方楼板之间露出窄缝。
  const recess=[[galleryX,74.8],[galleryX,71.28],[102.05,71.02],[102.05,74.80]];
  function deck(points,y,name,indoor=false,level=0){
    const path=[];
    // 必须在弯折后剖分，长对角线穿过拐点时会使预先生成的三角形翻面。
    points.forEach(([x,z],i)=>{
      const [a,b]=points[(i+1)%points.length];
      const n=Math.ceil(Math.hypot(x-a,z-b)/.48);
      for(let j=0;j<n;j++){
        const [u,v]=eastLocalCourtPoint(x+(a-x)*j/n,z+(b-z)*j/n);
        path.push(new THREE.Vector2(u,-v));
      }
    });
    const shape=new THREE.Shape(path);shape.closePath();
    if(level)eastMarked.cutUpper(shape,level);
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false});geo.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(geo,stone);m.position.y=y-.24;m.name=name;
    if(indoor)m.userData.eastMappedClassroom=true;
    else m.userData.eastMappedDeck=true;
    group.add(m);return m;
  }
  box('高二右楼东翼走廊楼板',107.4,3.50,64.4,6,.24,25.6,stone);
  // 楼板顺着弧墙转折后，桥后侧到外廊之间还需要一段斜接平台。
  for(const y of [7.22,10.82])
    box('高二短桥右侧入楼转角平台',108.35,y-.13,50.52,3.90,.26,3.96,stone);
  for(let f=3;f<=6;f++){
    const y=f*3.6+.02;
    deck([blindStart,[110.4,51.6],[110.4,77.2],[galleryX,77.2],...recess,...corner.slice().reverse()],y,'高二右楼圆角连续走廊楼板',false,f);
    for(let i=1;i<corner.length;i++){
      const a=corner[i-1],b=corner[i];
      if(f<6)face('右楼回折圆角白瓷砖护壁',a,b,y+.56,.20,1.02,white);
      face('右楼回折圆角浅蓝檐带',a,b,y-.034,.246,.24,blue);
      face('高二回折廊瓷砖封边梁',a,b,y-.201,.22,.116,white);
    }
    for(let i=1;i<recess.length;i++){
      const a=recess[i-1],b=recess[i];
      face('回折廊内天井封边梁',a,b,y-.18,.26,.34,white);
      if(f===6)rail([a[0],y,a[1]],[b[0],y,b[1]],'东端天井屋面细栏杆');
    }
    if(f<6){
      box('高二右楼回折走廊白柱',galleryX+.12,y+1.8,74.65,.28,3.6,.36,white);
    }else{
      for(let i=1;i<corner.length;i++){
        const [a,b]=[corner[i-1],corner[i]];
        rail([a[0],y,a[1]],[b[0],y,b[1]],'回折廊顶部细金属栏杆');
      }
    }
  }
  const frontEdge=[[104.4,52.8],[terraceX,50.80],[projectX,65.90],
    [97.06,71.35],[99.32,73.9],[104.4,73.9]];
  const terrace=deck([[104.4,51.6],[110.4,51.6],[110.4,77.2],[104.4,77.2],...frontEdge.slice().reverse()],7.22,'高二二楼桥口额外外挑小平台');
  terrace.userData.projectedTerrace={topY:7.22,upperEdgeX:galleryX,projectedEdgeX:projectX};
  const railNames=['二楼桥口斜接护栏','高二二层露台金属护栏','二楼桥口小平台斜边护栏','二楼桥口小平台临湖护栏'];
  for(let i=0;i<railNames.length;i++){
    const a=frontEdge[i],b=frontEdge[i+1];
    rail([a[0],7.22,a[1]],[b[0],7.22,b[1]],railNames[i]);
    face('二层外挑平台白瓷砖厚边',a,b,7.02,.38,.46,white);
    face('二层外挑平台浅蓝底边',a,b,6.72,.39,.19,blue);
  }
  // 二层露台后的斜窗及三至五层回折窗均由教室分间生成。
  // 照片 20/21 清晰可见二层露台白瓷砖栏板外伸出的 PVC 排水短管及端墙竖向白色雨水管
  const pvcWhite=new THREE.MeshLambertMaterial({color:0xe4e4de});
  for(const sz of [56.4,59.8,63.2,66.6]){
    const x=THREE.MathUtils.lerp(terraceX,projectX,(sz-50.80)/15.10);
    box('二层露台外沿排水短管',x-.25,7.02,sz,.34,.055,.055,pvcWhite).rotation.z=.13;
  }
  for(const z of [58.46,63.28]){
    const x=THREE.MathUtils.lerp(terraceX,projectX,(z-50.80)/15.10);
    const tip=box('露台排水管外伸端',x-.37,6.994,z,.46,.082,.085,pvcWhite);
    tip.rotation.z=.16;
  }
  // 照片 20 中东梯贴近白墙的一侧有贯穿两层的雨水管。
  const rainX=glassStart[0]-.45,rainZ=glassStart[1]+.42;
  const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.073,.073,6.41,12),pvcWhite);
  pipe.position.set(rainX,6.956,rainZ);pipe.name='露台外缘白色落水管';group.add(pipe);
  for(const [y,z] of [[3.83,rainZ+.23],[10.13,rainZ-.22]])
    campusBeam(group,'外挑平台落水管弯头',[rainX,y,rainZ],[rainX+.31,y,z],.118,pvcWhite);
  const cornerDownpipe=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,10.8,10),pvcWhite);
  cornerDownpipe.position.set(blindStart[0]-.16,16.22,blindStart[1]);cornerDownpipe.name='东端无窗墙转角白色雨水总管';group.add(cornerDownpipe);
  const seat=new THREE.MeshLambertMaterial({color:0xc3aa54});
  const upperBack=[[104.3,61.78],[101.45,70.25]];
  // 21 号近照的转角内墙有一扇黄框侧门。门套和过梁与瓷砖铺面分别成形。
  const ochre=new THREE.MeshLambertMaterial({color:0xb69d51});
  const darkReveal=new THREE.MeshLambertMaterial({color:0x433930});
  function terraceReturn(y,start){
    const a=[101.66,71.05],b=[101.66,72.13],c=[101.66,73.94],d=[101.66,74.86];
    for(const [u,v] of [[start,a],[a,b],[c,d],[d,[102.22,74.86]]])
      face('高二回折廊转角实墙',u,v,y+1.70,.24,3.40,white);
    face('折角黄框门上白瓷砖梁',b,c,y+2.97,.24,.86,white);
    face('折角门洞阴影',[101.80,b[1]],[101.80,c[1]],y+1.28,.06,2.56,darkReveal);
    for(const z of [b[1],c[1]]){
      box('折角门洞侧边',101.67,y+1.29,z,.35,2.58,.12,white);
      box('折角侧门黄色外框',101.48,y+1.29,z,.06,2.58,.09,ochre);
    }
    box('折角侧门上框',101.48,y+2.56,73.035,.06,.085,1.9,ochre);
    box('折角侧门小班牌',101.52,y+1.91,71.55,.06,.27,.29,metal);
    face('折角外廊门楣',a,d,y+3.26,.37,.32,white);
    // 折角梯移回直翼末跨。东端转角只保留通道梁和外侧短墙，前面接教室外廊。
    box('折角门旁南向瓷砖墙',101.24,y+1.68,74.79,1.24,3.36,.25,white);
    box('南翼折角走廊过梁',101.6,y+3.10,77.22,3.62,.62,.30,white);
    box('南楼转角收边短墙',102.46,y+1.26,77.22,2.88,2.52,.22,white);
    const light=new THREE.Mesh(new THREE.CylinderGeometry(.107,.107,.046,16),pvcWhite);
    light.name='折角外廊吸顶圆灯';light.position.set(100.31,y+3.342,72.25);group.add(light);
  }
  // 露台靠内是窗、木门和一排椅子，门外留出到原有通道的折返空间。
  const windowStart=[103.76,58.35],windowEnd=[101.76,68.72];
  const windowX=z=>THREE.MathUtils.lerp(windowStart[0],windowEnd[0],(z-windowStart[1])/(windowEnd[1]-windowStart[1]));
  terraceReturn(7.22,[101.31,70.56]);
  const roomPlaque=new THREE.MeshLambertMaterial({color:0xac772a});
  box('露台侧门班牌',101.64,9.17,68.32,.09,.48,.51,roomPlaque);
  box('露台班牌白色内芯',101.58,9.17,68.32,.036,.32,.37,white);
  box('露台班牌上沿',101.57,9.39,68.32,.038,.11,.43,new THREE.MeshLambertMaterial({color:0xa72723}));
  for(let f=1;f<5;f++){
    const y=f*3.60+3.62;
    const a=[105.20,61.0],b=[103.31,69.34];
    for(const k of f===1?[.14,.64]:[.78]){
      const x=a[0]+k*(b[0]-a[0]),z=a[1]+k*(b[1]-a[1]);
      box('露台外廊板底灯',x,y+3.29,z,.21,.062,.88,new THREE.MeshLambertMaterial({color:0xccc7bb}));
    }
  }
  for(let i=0;i<5;i++){
    const z=64.78+i*.69,x=windowX(z)-.42;
    box('二层平台等候椅座',x,7.67,z,.39,.09,.62,seat).rotation.y=-.24;
    box('二层平台等候椅背',x+.18,7.94,z,.06,.36,.62,seat).rotation.y=-.24;
    for(const dz of [-.21,.21])for(const dir of [-1,1])box('二层平台椅脚',x+dir*.13,7.43,z+dz,.035,.43,.038,metal);
  }
  for(const [postX,z] of [[102.33,56.4],[galleryX+.12,74.65]]){
    const end=107.2;
    box('露台白瓷砖矩形承托柱',postX,8.91,z,.30,3.38,.41,white);
    box('高二外廊柱头横梁',(postX+end)/2,10.46,z,end-postX+.31,.34,.36,white);
  }
  face('短桥东侧端墙底梁',blindStart,blindEnd,10.65,.29,.26,white);
  for(const [x,z] of [glassStart,glassCorner])box('沿湖长窗房转角墙垛',x,5.32,z,.54,3.39,.57,white);
  // 三至五层是斜向楼梯。沿外廊保留端墙和回折至南翼的通路，撤掉梯洞内的窗柱。
  for(let f=2;f<5;f++){
    const y=3.62+f*3.6;
    const b=upperBack[1];
    terraceReturn(y,b);
    face('天井内侧白墙',recess[1],recess[2],y+1.69,.18,3.38,white);
    for(const [p,z] of [[101.48,70.25]]){
      box('临廊窗带角柱',p,y+1.69,z,.28,3.38,.38,white);
    }
  }
  // 照片中桥右侧的无窗端墙，上部为露天平台护栏，底层架空。
  face('短桥右侧无窗端墙',blindStart,blindEnd,16.22,.22,10.8,white);
  for(const y of [10.82,14.42,18.02,21.62])
    face('无窗端墙蓝色横线',blindStart,blindEnd,y-.02,.25,.20,blue);
  rail([blindStart[0],21.62,blindStart[1]],[blindEnd[0],21.62,blindEnd[1]],'端墙屋顶露台金属栏杆');
  // 东端连接只有短跨，楼层之间开敞，用金属栏杆而非整面实墙。
  const short=new THREE.Group();short.name='高二东端短跨架空连接';group.add(short);
  short.userData.shortOpenLink={bounds:[101.4,43.8,107.2,51.8],levels:[7.22,10.82,14.42,18.02],span:6.4,upperDeckDepth:2.6,upperOpenRear:true};
  for(const y of [7.22,10.82,14.42,18.02]){
    // 上两层是靠湖一侧的窄桥，后侧透空；原来的整块深板会把照片中的林坡遮成板底。
    // 低两层仅保留直通的桥面。梯口的斜边在折返梯完成变换后按踏步边线拼入。
    if(y>=14){
      // 接桥与回折翼的板缝以同一条斜线相接，桥背两侧只在临空处转折。
      // 同一片轮廓一直伸到无窗墙首柱，避免在原来两块方板相接处踩空。
      const surface=deck([[101.4,45.2],[104,45.2],[104,51.4],[107.03,51.4],[110.05,51.64],[110.05,52.24],
        [104.6,52.54],[102.06,52.54],[102.06,52.16],[101.4,52.16]],y,'高二东端短桥楼板');
      surface.userData.eastShortBridge={topY:y};
      short.add(surface);
      rail([104.0,y,45.2],[104.0,y,51.4],'短桥后侧通透金属栏杆',short);
      rail([104.0,y,45.2],[105.0,y,45.2],'短桥后侧接北廊折栏',short);
      rail([105.0,y,42.74],[105.0,y,45.2],'短桥北楼端护栏',short);
      rail([104.0,y,51.4],[107.03,y,51.4],'短桥后侧接弧翼折栏',short);
      rail([107.03,y,51.4],[110.05,y,51.64],'短桥后侧接弧翼折栏',short);
      rail([101.5,y,51.4],[102.06,y,52.16],'短桥湖侧转角收栏',short);
    }else{
      const surface=campusBox(short,'高二东端短桥楼板',106.62,y-.12,47.8,1.16,.24,8,stone);
      surface.userData.eastShortBridge={topY:y};
    }
    // 14 号片 8.53–9.20 秒和临湖正照。三层的前缘退到踏步顶端，
    // 不能把上两层的窄桥、蓝檐、格栅或横栏投到下方半层的正上空。
    if(y>=14){
      campusBox(short,'高二短桥蓝色檐口',101.38,y-.08,48.44,.20,.24,6.96,blue);
      rail([101.5,y,45.2],[101.5,y,51.4],'短桥通透金属栏杆',short);
    }
  }
  for(const [x,z] of [[101.55,45.0],[107.05,52.0]])box('短跨连接通高白柱',x,12.62,z,.30,18,.30,white);
  // 圆台下沿的窗带末端和通高柱之间仍有一扇深色侧窗。
  box('北楼长窗房东端窗肩',101.08,5.33,45.11,1.08,3.42,.19,white);
  box('北楼梯后窗下墙',102.94,4.00,45.11,2.74,.76,.19,white);
  // 楼梯后方是开敞连接层，采用通透侧窗。
  const stairGlass=new THREE.MeshPhongMaterial({color:0xb1ccd1,transparent:true,opacity:.2,depthWrite:false});
  box('北楼梯后侧向深窗',102.94,5.47,45.11,2.74,2.21,.045,stairGlass);
  for(const dx of [-1.37,-.68,0,.68,1.37])box('梯旁侧窗铝梃',102.94+dx,5.47,45.11,.05,2.21,.10,metal);
  box('北楼梯后窗贴顶过梁',102.94,6.79,45.11,2.74,.49,.19,white);
  // 餐厅内侧连续通向楼梯后廊，外墙退到真正的山侧边线。保留原窗肩和梁底。
  box('北楼首层林侧端墙',104.95,5.31,38.11,.15,3.38,9.82,white);
  box('餐厅转角窗肩',104.51,5.31,45.11,.4,3.38,.19,white);
  box('北厅至东厅过梁',106.81,6.79,45.11,4.26,.49,.245,white);
  deck([[104.9,42.8],[110.03,42.8],[110.03,51.76],[104.35,51.76],[104.35,45.14],[104.9,45.14]],3.64,'北厅至东厅连续地坪',true);
  deck([[104.9,42.8],[110.03,42.8],[110.03,51.76],[106.42,51.76],[106.42,45.14],[104.9,45.14]],7.218,'北厅转角廊下顶板',true);
  box('北厅靠山侧外墙',107.44,5.31,42.82,5.08,3.38,.18,white);
  // 梯后为楼层侧墙。低层把室内遮住，高处短桥之间仍可望见山林。
  box('高二折返梯后侧窗下墙',110.03,5.3,47.2,.19,3.36,8.79,white);
  box('高二折返梯后墙上窗',110.03,8.88,47.96,.19,3.36,8.12,new THREE.MeshLambertMaterial({map:campusWindows(1,3)}));
  box('折返梯后墙层间横梁',110.02,7.12,47.96,.31,.34,8.2,white);
  for(const y of [7.22,10.82]){
    box('临桥窗肩竖边',101.88,y+1.74,51.93,.30,3.55,.50,white);
  }
  const sheetMap=makeTex(128,128,(g,w,h)=>{g.fillStyle='#536f80';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=12){g.fillStyle='#8ca0a7';g.fillRect(i,0,2,h);g.fillStyle='#354e60';g.fillRect(i+9,0,2,h);}},[1,1]);
  const sheet=new THREE.MeshPhongMaterial({map:sheetMap,color:0xc2d4df,shininess:28});
  eastRoofPatch(group,'高二东端连接蓝色压型铁皮顶',[[101.1,21.72,43.6],[107.5,21.94,43.6],[107.5,21.94,52.1],[101.1,21.72,52.1]],sheet);
  for(const z of [44.0,47.8,51.7])campusBeam(group,'东端铁皮棚底细钢梁',[101.2,21.60,z],[107.3,21.82,z],.085,metal);
  // 半层圆弧平台和折返梯在整体平面变形后生成，保持真实通行净宽。
  // 沿水边的窄走道、球头金属栏杆和贴右楼的灰色雨棚。
  rail([103.2,3.62,53.25],[102.2,3.62,55.4],'高二湖边球头金属护栏',group,true);
  // 护栏在斜接的拐角结束，南翼前缘和二楼平台接缝可正常通过。
  rail([78,7.22,73.9],[frontEdge[4][0],7.22,73.9],'高二南侧二层露台金属护栏');
  rail([77.70,3.62,63.54],[80.90,3.62,71.50],'桥角斜岸球头金属护栏',group,true);
  rail([80.9,3.62,71.5],[95.7,3.62,71.5],'高二南岸球头金属护栏',group,true);
  const canopyUndersideTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#b6b7ae';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=16){g.fillStyle='#d2d1c8';g.fillRect(0,y,w,4);g.fillStyle='#858681';g.fillRect(0,y+11,w,3);}
  },[8,2]);
  const canopy=new THREE.MeshLambertMaterial({map:canopyUndersideTex,color:0xc8c8c5,emissive:0x5b5c59,emissiveIntensity:.57});
  box('高二沿湖步道薄钢雨棚',103.85,6.26,75.5,2.3,.06,2.2,canopy);
  for(const z of [74.6,76.3]){
    box('沿湖雨棚细钢柱',104.65,4.9,z,.065,2.56,.065,metal);
    campusBeam(group,'沿湖雨棚三角钢撑',[102.75,6.18,z],[104.9,5.78,z],.06,canopy);
  }
  // 蓝棚的实体上面见 east-entry-bridge.js。下表面与其同坡、同进深。
  const southCanopy=box('高二南岸沿湖连续钢雨棚',89.475,6.273,72.985,22.75,.056,2.27,canopy);
  southCanopy.rotation.x=-Math.atan2(.14,2.27);
  // 实拍沿湖窗口方向，雨棚背面为浅灰波纹板。边柱在靠湖一侧，三角花梁穿插在上下弦杆之间。留出两米以上净空。
  const steelShade=new THREE.MeshLambertMaterial({color:0xa9aaa5,emissive:0x434848,emissiveIntensity:.48});
  steelShade.userData.campusSurfaceHint='paint';
  const truss=(x0,x1,z,y)=>{
    for(const yy of [y,y-.23])campusBeam(group,'南岸雨棚通长弦杆',[x0,yy,z],[x1,yy,z],.045,steelShade);
    const n=Math.ceil((x1-x0)/.21);
    for(let j=0;j<n;j++){
      const xx=k=>x0+(x1-x0)*k/n;
      campusBeam(group,'南岸蓝棚花梁',[xx(j),j%2?y:y-.23,z],[xx(j+1),j%2?y-.23:y,z],.028,steelShade);
    }
  };
  truss(78.12,100.82,71.91,6.18);
  truss(78.12,100.82,73.59,6.27);
  for(const x of [78.20,81.22,84.26,87.31,90.36,93.4,96.44,99.48,100.75]){
    box('南岸雨棚细钢柱',x,4.917,71.91,.078,2.589,.078,steelShade);
    campusBeam(group,'南岸雨棚横拉杆',[x,6.18,71.88],[x,6.30,74.07],.064,steelShade);
    campusBeam(group,'南岸雨棚三角钢撑',[x,5.64,71.91],[x,6.20,72.51],.045,steelShade);
    // 86–88 为门洞，该段背撑落在上梁，避免在开口内悬空。
    if(x<85.9||x>88.1)campusBeam(group,'南岸雨棚后支架',[x,6.25,73.54],[x,5.84,73.96],.05,steelShade);
  }
  for(const x of [97.87,99.34,100.75]){
    const z=68.25+(x-97.84)*.31;
    campusBeam(group,'转折铁皮棚上弦杆',[x,6.32,z],[x,6.18,71.91],.051,steelShade);
    campusBeam(group,'转折铁皮棚下弦杆',[x,6.10,z],[x,5.95,71.91],.048,steelShade);
    for(let k=0;k<11;k++){
      const v=i=>[x,6.32-.138*i/11-(i%2?.23:0),z+(71.91-z)*i/11];
      campusBeam(group,'转折铁皮棚花梁',v(k),v(k+1),.034,steelShade);
    }
  }
  // 南岸长窗、窗台、立柱与门口同段生成，门洞下方不另加连续矮墙。
  // 湖岸首层与水面共用抬高后的地势；长窗位于首层，不在水面以下贴窗。
  for(let x0=73.4;x0<100.6;x0+=4.1){
    const width=Math.min(3.80,100.6-x0);
    // 玻璃和竖梃与临湖教室一起放置，窗下保留原有基脚。
    box('北楼临湖首层白色窗台',x0+width/2,3.91,45.23,width,.17,.20,white);
  }
  // 细窗台直接落在蓝绿色驳岸上，压顶下留一道水痕与竖缝。
  box('北楼临水实体基脚蓝色带',87.25,3.40,45.926,18.81,.66,.154,blue);
  box('北楼通长窗下白瓷砖压顶',87.25,3.95,45.592,18.82,.285,.81,white);
  const waterline=new THREE.MeshLambertMaterial({color:0x627e70});
  box('北楼基脚水线旧痕',87.25,3.175,46.028,18.81,.104,.028,waterline);
  for(let x=78;x<96.66;x+=2.05)box('临水墙基伸缩缝',x,3.41,46.038,.046,.61,.02,waterline);
  const acMat=new THREE.MeshLambertMaterial({color:0xd5d8cc});
  const fanMat=new THREE.MeshLambertMaterial({color:0x8d9994});
  for(let x=77;x<100;x+=3.7){
    box('高二湖边一层空调外机',x,4.65,45.57,.85,.76,.48,acMat);
    for(let k=0;k<5;k++)box('首层空调外机侧部散热格栅',x+.14+k*.045,4.65,45.82,.014,.50,.015,fanMat);
    const fan=new THREE.Mesh(new THREE.CircleGeometry(.235,28),fanMat);fan.name='首层空调外机圆形风扇';fan.position.set(x-.12,4.65,45.825);group.add(fan);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.214,.233,28),white);ring.name='首层空调风扇白色外圈';ring.position.set(x-.12,4.65,45.835);group.add(ring);
    for(let k=0;k<5;k++){
      const a=k*Math.PI*2/5,blade=box('首层空调风扇叶片',x-.12+Math.cos(a)*.10,4.65+Math.sin(a)*.10,45.84,.16,.055,.007,acMat);blade.rotation.z=a+.5;
    }
    for(const yy of [4.50,4.58,4.66,4.74,4.82])box('首层空调风扇面罩横格栅',x-.12,yy,45.85,.40,.009,.006,white);
    campusBeam(group,'空调连接管',[x+.25,5.02,45.36],[x+.55,6.20,45.36],.04,white);
  }
  // 外廊顶面的圆灯贴着板底，和实拍中的小白圆盘相同，不悬到人物净空内。
  const ceilingLamp=new THREE.MeshLambertMaterial({color:0xe7e6d9,emissive:0x191910});
  for(let f=0;f<5;f++)for(let x=77.8;x<99.9;x+=8.2){
    const fixture=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.035,12),ceilingLamp);
    fixture.name='高二北楼外廊板底圆灯';fixture.position.set(x,3.62+(f+1)*3.6-.28,44.1);group.add(fixture);
  }
  // 排水沟在通路边缘，顶面齐平，避免额外绊住第一人称行走。
  const grateTex=makeTex(256,96,(c,w,h)=>{
    c.fillStyle='#695e55';c.fillRect(0,0,w,h);c.fillStyle='#27292c';
    for(let i=0;i<20;i++)for(let j=0;j<3;j++)c.fillRect(i*12.8+3,j*32+3,8,27);
    c.fillStyle='#917d71';c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3);c.fillRect(0,0,2,h);
  },[23,1]);
  const grate=new THREE.MeshLambertMaterial({map:grateTex});
  const trench=box('高二南岸步道排水沟',87.06,3.645,71.68,17.51,.021,.40,grate);
  trench.userData.noCollision=true;
  const channelColor=new THREE.MeshLambertMaterial({color:0x3a3c3c});
  for(let j=0;j<22;j++){
    const a=j/22*Math.PI/2,b=(j+1)/22*Math.PI/2;
    const p=t=>[95.81+1.55*Math.sin(t),3.650,71.68-2.53*(1-Math.cos(t))];
    const u=p(a),v=p(b);
    const channel=face('弯岸排水箅子',[u[0],u[2]],[v[0],v[2]],3.642,.377,.021,channelColor);
    channel.userData.noCollision=true;
    const cross=box('高二步道排水格栅',u[0],3.655,u[2],.38,.012,.029,metal);
    cross.rotation.y=channel.rotation.y;cross.userData.noCollision=true;
  }
  const bannerTex=makeTex(1536,160,(g,w,h)=>{g.fillStyle='#bb2430';g.fillRect(0,0,w,h);g.fillStyle='#f2d678';g.textAlign='center';g.textBaseline='middle';g.font='bold 84px KaiTi, Microsoft YaHei';g.fillText('守住心中的一点光，不灭；坚信心中的期盼，不错；执着最后的努力，不败！',w/2,h/2,w-40);});
  const bannerStart=77.5,bannerEnd=100.5;
  const banner=new THREE.Mesh(new THREE.PlaneGeometry(bannerEnd-bannerStart,1.0),new THREE.MeshLambertMaterial({map:bannerTex}));
  banner.position.set((bannerStart+bannerEnd)/2,15.0,45.34);banner.name='高二内院红底金字横幅';group.add(banner);
  const grilleTex=makeTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#a0aaa5';g.lineWidth=.8;
    g.beginPath();for(let x=0;x<w;x+=8){g.moveTo(x,0);g.lineTo(x,h);}g.moveTo(0,64);g.lineTo(w,64);g.stroke();},[14,1]);
  const grilleMat=new THREE.MeshLambertMaterial({map:grilleTex,transparent:true,opacity:.48,depthWrite:false,side:THREE.DoubleSide});
  for(const y of [14.42,18.02]){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.16),grilleMat);mesh.rotation.y=-Math.PI/2;
    mesh.position.set(101.36,y+2.17,48.3);mesh.name='东端短桥竖向细安全网';group.add(mesh);
  }
  for(let f=1;f<5;f++){
    const start=f<=2?77.55:73.1;
    const grille=new THREE.Mesh(new THREE.PlaneGeometry(100.9-start,2.18),grilleMat);
    grille.name='高二北楼外廊细安全网';grille.position.set((start+100.9)/2,EAST_SCHOOL.baseY+3.6*f+2.27,45.30);group.add(grille);
    if(f>=2)for(const [a,b] of [[corner[0],corner[1]],[corner.at(-2),corner.at(-1)]]){
      const dx=b[0]-a[0],dz=b[1]-a[1];
      const sideGrille=new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx,dz),2.19,12,1),grilleMat);
      sideGrille.rotation.y=Math.atan2(dx,dz)-Math.PI/2;
      sideGrille.name='高二右楼回折外廊细安全网';
      sideGrille.position.set((a[0]+b[0])/2,EAST_SCHOOL.baseY+3.6*f+2.20,(a[1]+b[1])/2);group.add(sideGrille);
    }
  }
  batchStaticBoxes(group);batchStaticBoxes(short);

  function rail(a,b,name,target=group,balls=false){
    const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),len=av.distanceTo(bv),count=Math.ceil(len/(balls?.86:/短桥|露台/.test(name)?.19:.49));
    const railMat=balls?new THREE.MeshLambertMaterial({color:0x4f514f}):metal;
    for(const h of (balls?[.12,.41,.71,1.02]:[.18,.52,1.02]))campusBeam(target,name+'横杆',[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],balls?.035:.042,railMat);
    for(let i=0;i<=count;i++){
      const p=av.clone().lerp(bv,i/count);campusBox(target,name+'立杆',p.x,p.y+.52,p.z,.042,1.04,.042,railMat);
      if(balls&&i%2===0){const sphere=new THREE.Mesh(new THREE.SphereGeometry(.054,12,8),railMat);sphere.name=name+'球头';sphere.position.copy(p).y+=1.08;target.add(sphere);}
    }
  }
}

// 实拍东端为向湖面伸出的半层折返梯，不是沿岸延伸的长直梯。
function buildEastCourtOuterStair(parent,white,stone,metal){
  const group=new THREE.Group();group.name='高二实拍外露斜梯';parent.add(group);
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  const rear=eastLocalCourtPoint(105.2,49.0),rearX=rear[0],cz=rear[1],lane=.633,width=1.156;
  const angle=THREE.MathUtils.degToRad(16),axis=new THREE.Vector3(Math.cos(angle),0,Math.sin(angle)),across=new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
  const front=new THREE.Vector3(rearX,0,cz).addScaledVector(axis,-3.6);
  const cornerPoint=(u,v)=>front.clone().addScaledVector(axis,u).addScaledVector(across,v);
  const blue=new THREE.MeshLambertMaterial({color:0x75b0c5});
  const trim=schoolStairs.white,shade=new THREE.MeshLambertMaterial({color:0x939b99});
  const routes=[];
  // 两层梯均先向西上半层，在圆弧平台折返后向东到下一层短桥。
  for(let floor=0;floor<2;floor++){
    const y=3.62+floor*3.6,mid=y+1.8;
    const a=new THREE.Vector3(rearX,y,cz).addScaledVector(across,-lane),b=cornerPoint(0,-lane);b.y=mid;
    const c=cornerPoint(0,lane);c.y=mid;const d=new THREE.Vector3(rearX,y+3.6,cz).addScaledVector(across,lane);
    const turn=cornerPoint(-.55,0);turn.y=mid;
    routes.push({floor:floor+1,start:a.toArray(),turnIn:b.toArray(),turnOut:c.toArray(),end:d.toArray(),turn:turn.toArray()});
    for(const [flight,[from,to]] of [[a,b],[c,d]].entries()){
      schoolStairs.flight(group,{id:'east-round',floor:floor+1,lane:flight,space:'round',
        name:'高二圆弧平台折返楼梯踏步',kind:'courtStair',count:12,width,
        start:from.toArray(),end:to.toArray(),outer:[-1],closedGuard:true,treadsOnly:true,polished:true});
    }
    const inner=lane-width/2+.044;
    for(const [u,v] of [[0,mid],[3.6,y]]){
      if(!floor&&u>0)continue;
      const first=cornerPoint(u,-inner),last=cornerPoint(u,inner);
      schoolStairs.returnRail(group,'东梯内角连续短栏',[first.x,first.z],[last.x,last.z],v,.15);
    }
    // 真实外缘正面微凸，侧面回收接到两跑。每段法线连续，蓝腰、白压顶共用同一条轮廓。
    const arc=[],anchor=cornerPoint(0,0),landingCorner=(u,v)=>[anchor.x+u,anchor.z+v];
    const side=(u,v)=>{const p=cornerPoint(u,v);return [p.x,p.z];};
    const half=1.68,czOffset=.15,reach=2.36;
    for(let j=0;j<=40;j++){
      const t=Math.PI*j/40;
      const pow=v=>Math.sign(v)*Math.pow(Math.abs(v),.69);
      arc.push(landingCorner(-1.10-(reach-1.10)*pow(Math.sin(t)),czOffset-half*pow(Math.cos(t))));
    }
    const edges=[side(0,-1.31),...arc,side(0,1.31)];
    const flank=lane+width/2-.042;
    // 分别接到两跑的外侧边梁，斜扶手在瓷砖墙内侧落在固定座上。
    for(const k of [-1,1]){
      const q=cornerPoint(0,k*flank),p=cornerPoint(0,k*1.31);
      const at=(v,h)=>[v.x,mid+h,v.z];
      campusBeam(group,'东梯斜扶手圆台收头',at(q,1.091),at(p,1.091),.057,metal).userData.noSupport=true;
      const block=box('东梯圆台栏端封口',(q.x+p.x)/2,mid+.538,(q.z+p.z)/2,.155,1.076,p.distanceTo(q)+.065,white);
      block.rotation.y=-angle;
      const shoe=box('东梯半层接缝角钢',q.x,mid+1.091,q.z,.12,.11,.026,shade);shoe.rotation.y=-angle;
    }
    const shape=new THREE.Shape(edges.map(([x,z])=>new THREE.Vector2(x,-z)));shape.closePath();
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.31,bevelEnabled:false});geo.rotateX(-Math.PI/2);
    const landing=new THREE.Mesh(geo,stone);landing.position.y=mid-.31;landing.name='高二东端圆弧楼梯平台';
    landing.userData.roundLandingY=mid;group.add(landing);
    for(let i=0;i<edges.length-1;i++){
      const a=edges[i],b=edges[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
      const panel=(name,y,w,h,material)=>box(name,(a[0]+b[0])/2,y,(a[1]+b[1])/2,w,h,len+.014,material).rotation.y=yaw;
      panel('东梯圆弧白瓷砖半层护壁',mid+.506,.18,1.012,white);
      panel('圆台白砖下腰',mid+.025,.194,.05,trim);
      panel('东梯弧形瓷砖压边',mid+1.044,.224,.065,trim);
      panel('圆弧楼梯平台浅蓝檐带',mid-.13,.20,.265,blue);
      panel('东梯圆弧下白色收边',mid-.296,.204,.068,white);
    }
    for(const [u,v] of [[-.47,.44],[-1.89,.54]]){
      const [x,z]=landingCorner(u,v);
      const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.085,.105,.046,12),white);
      lamp.position.set(x,mid-.33,z);lamp.name='东梯圆台底部吸顶灯';group.add(lamp);
    }
    // 转身处靠两侧的瓷砖墩连续承托平台，柱子留在扶手外侧。
    if(!floor){
      for(const [u,v] of [[-1.1,-1.53],[-1.1,1.83]]){
        const [x,z]=landingCorner(u,v);
        box('高二东梯圆台两侧瓷砖方柱',x,6.133,z,.30,5.872,.33,white);
        box('圆台方柱下部蓝色柱脚',x,3.435,z,.342,.463,.38,blue);
      }
      const [x,z]=landingCorner(-1.1,-1.1),[,s]=eastLocalCourtPoint(101.43,51.78);
      box('东梯架空地梁',x,3.695,(z+s)/2,.71,.304,s-z+.16,white);
      box('东梯压梁背后蓝瓷砖基座',x,3.30,(z+s)/2,.62,.59,s-z+.16,blue);
      box('东梯接长窗房下部白梁',x,3.82,s-.83,.44,.40,1.73,white);
    }
  }
  // 平台顺着斜梯端线转折，沿侧廊只在能进入梯段的位置断栏。
  // 照片 20 和 26 可见台阶两侧的矮栏。后沿的进退量按梯宽估计。
  box('东梯后端入楼平台',rearX+.70,3.50,cz,2.2,.24,3.1,stone);
  // 北楼完成面高出桥面 20 mm。用有厚度的缓坡收口，避免下行时鞋跟被直角板边推出。
  const join=(x,z,y,w,d)=> {
    const t=new THREE.BoxGeometry(w,.056,d);
    const p=t.getAttribute('position');
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.020*(w<d?p.getX(i)/w:p.getZ(i)/d));
    t.computeVertexNormals();
    const wedge=new THREE.Mesh(t,stone);wedge.name='短桥接北楼找坡铺砖';
    wedge.position.set(x,y-.018,z);group.add(wedge);
  };
  const northEnd=eastLocalCourtPoint(105,44)[0];
  for(const y of [7.22,10.82])join(northEnd+.31,44.50,y,.62,1.35);
  for(const y of [14.42,18.02]){
    const a=eastLocalCourtPoint(101.4,45.2),b=eastLocalCourtPoint(104,45.2);
    join((a[0]+b[0])*.5,45.51,y,b[0]-a[0],.62);
  }
  const bright=new THREE.MeshPhongMaterial({color:0xc5cbc9,specular:0x848e93,shininess:78});
  let ornament;
  for(const y of [7.22,10.82]){
    const last=y>10;
    // 16 号片 26.20 秒和 17 号片 13.53 秒。矮瓷砖座上竖向钢管，两根圆扶手之间夹一对小球。
    const guard=(a,b,label='短桥临空侧转角护栏')=>{
      const vec=new THREE.Vector3(b[0]-a[0],0,b[1]-a[1]),len=vec.length();
      if(len<.01)return;
      const center=(t,h)=>[a[0]+t*vec.x,y+h,a[1]+t*vec.z];
      const bar=(name,t,h,w,m)=>box(label+name,...center(t,h*.5+.129),w,h,w,m);
      const postCount=Math.max(1,Math.ceil(len/1.24)),n=postCount*Math.ceil(len/postCount/.169);
      const curbing=box(label+'白瓷砖矮座',...center(.5,.066),.142,.132,len+.022,white);
      curbing.rotation.y=Math.atan2(vec.x,vec.z);curbing.userData.noSupport=true;
      for(let i=0;i<=n;i++){
        const main=i%(n/postCount)===0;
        bar(main?'立柱':'细杆',i/n,main?.94:.798,main?.039:.019,bright).userData.noSupport=true;
      }
      for(const [h,r] of [[.192,.012],[.933,.018],[1.064,.032]]){
        const tube=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,12),bright);
        tube.position.set(...center(.5,h));tube.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vec.clone().normalize());
        tube.name=label+'圆管横杆';tube.userData.noSupport=true;group.add(tube);
      }
      if(len>.53){
        ornament??=new THREE.SphereGeometry(.041,12,8);
        for(let k=0;k<postCount;k++)for(const sign of [-1,1]){
          const ball=new THREE.Mesh(ornament,bright);ball.position.set(...center((k+.5)/postCount+sign*.042/len,.995));
          ball.name=label+'双球装饰';ball.userData.noCollision=true;group.add(ball);
        }
      }
    };
    const end=v=>{const t=cornerPoint(3.6,v);return [t.x,t.z];};
    const edge=lane+width/2-.042,a=end(-edge),b=end(edge);
    const north=eastLocalCourtPoint(104.6,45.16);
    const south=last?eastLocalCourtPoint(104.6,51.72):eastLocalCourtPoint(104.4,52.8);
    const inside=[rearX+1.8,43.83],corner=[rearX+1.8,cz+.17];
    const northTurn=[a[0],north[1]],southTurn=[b[0],south[1]];
    const outline=[[north[0],43.83],north,northTurn,a,b,southTurn,south,[south[0],50.01],[inside[0],50.01],inside];
    const shape=new THREE.Shape(outline.map(([x,z])=>new THREE.Vector2(x,-z)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false});
    geo.rotateX(-Math.PI/2);
    const floor=new THREE.Mesh(geo,stone);floor.name='东梯后端斜接楼板';floor.position.y=y-.24;group.add(floor);
    guard(eastLocalCourtPoint(101.2,45.16),northTurn);
    // 从转角收回到北楼尽端，堵住桥背和林侧的临空小缺口。
    const highEdge=eastLocalCourtPoint(105,42.8);
    guard(highEdge,[highEdge[0],inside[1]],'短桥北端收口栏杆');
    guard([highEdge[0],inside[1]],inside,'短桥北端收口栏杆');
    guard(northTurn,a);guard(b,southTurn);guard(southTurn,south);
    guard(inside,corner,'短桥靠山后沿护栏');
    {
      const a=eastLocalCourtPoint(110.05,51.60);
      guard(corner,[corner[0],a[1]],'短桥靠山后沿护栏');
      guard([corner[0],a[1]],a,'短桥靠山后沿护栏');
    }
    for(const [start,end] of [[northTurn,a],[b,southTurn]]){
      const len=Math.hypot(end[0]-start[0],end[1]-start[1]);
      const edge=box('东梯短桥后沿白砖封梁',(start[0]+end[0])/2,y-.16,(start[1]+end[1])/2,.155,.32,len,white);
      edge.rotation.y=Math.atan2(end[0]-start[0],end[1]-start[1]);
    }
    if(last){
      guard(a,end(lane-width/2+.042),'圆弧梯顶层梯口护栏');
      const shoulder=eastLocalCourtPoint(102.06,52.16);
      const edgeA=eastLocalCourtPoint(104.6,52.88);
      const triangle=new THREE.Shape([shoulder,south,edgeA].map(([x,z])=>new THREE.Vector2(x,-z)));
      const wedge=new THREE.ExtrudeGeometry(triangle,{depth:.238,bevelEnabled:false});
      wedge.rotateX(-Math.PI/2);
      const lip=new THREE.Mesh(wedge,stone);lip.name='短桥南端斜接补板';lip.position.y=y-.241;group.add(lip);
      guard(south,shoulder,'短桥梯井侧向护栏');
    }
  }
  for(const z of [cz-1.45,cz+1.45])box('东梯后侧承托白柱',rearX+1.75,7.22,z,.20,7.2,.20,white);
  // 记录给行走与导览的是变换后的实际梯口坐标。
  for(const r of routes)for(const point of ['start','turnIn','turn','turnOut','end']){
    r[point]=eastWorldPoint(...r[point]).toArray();
  }
  group.userData.stairRoute={start:routes[0].start,end:routes[0].end};
  group.userData.switchback={direction:'west-up-east-up',handedness:'inner-first-outer-second',planAngleDegrees:THREE.MathUtils.radToDeg(angle),routes,landingLevels:[5.42,9.02],treads:48};
  batchStaticBoxes(group);
}

// 俯视图右端的圆头，不能用一块矩形端楼替代。
function buildEastSatelliteRoundEnd(parent,stone){
  const points=[[110.4,51.6],[116.1,51.6]];
  for(let i=1;i<=40;i++){const a=-Math.PI/2+Math.PI*i/40;points.push([116.1+5.7*Math.cos(a),69.2+17.6*Math.sin(a)]);}
  points.push([110.4,86.8]);
  const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));shape.closePath();
  classroomPlates(parent,'高二右楼东向回折教室体量',points,EAST_SCHOOL.baseY,EAST_SCHOOL.floorH,EAST_SCHOOL.floors,
    {east:true,offset:.02,firstSkin:.02,thickness:.24});
  const foundationGeo=new THREE.ExtrudeGeometry(shape,{depth:EAST_SCHOOL.baseY,bevelEnabled:false});foundationGeo.rotateX(-Math.PI/2);
  const foundation=new THREE.Mesh(foundationGeo,new THREE.MeshLambertMaterial({color:0xa6a495}));foundation.name='高二圆头楼抬高地势实体地基';parent.add(foundation);
  const roofShape=new THREE.Shape();roofShape.moveTo(104.4,-51.6);roofShape.lineTo(116.1,-51.6);
  for(let i=1;i<=40;i++){const a=-Math.PI/2+Math.PI*i/40;roofShape.lineTo(116.1+5.7*Math.cos(a),-(69.2+17.6*Math.sin(a)));}
  roofShape.lineTo(104.4,-86.8);roofShape.closePath();
  const roofGeo=new THREE.ExtrudeGeometry(roofShape,{depth:.3,bevelEnabled:false});roofGeo.rotateX(-Math.PI/2);
  const roof=new THREE.Mesh(roofGeo,stone);roof.position.y=EAST_SCHOOL.baseY+18.0;roof.name='高二右楼圆头曲线平屋面';parent.add(roof);
}
