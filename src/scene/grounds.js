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
