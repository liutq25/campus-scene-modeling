/* 孔子像后方校史馆：位置沿用前庭小楼，正立面与园林依据近景校准。 */
const HISTORY_MUSEUM={x:25.3,z:-24,doorU:2.0,floorY:.27,depth:9.8,height:5.9,
  path:[[12.7,-16.6],[16,-17.5],[17.8,-18.55],[18.5,-19.1],[20,-19.69],[23.25,-21.43],[25.5,-22.0]]};
function historyMuseumPoint(u,y,depth=0){
  return seniorWorldPoint(HISTORY_MUSEUM.x+depth,y,HISTORY_MUSEUM.z+u);
}
function buildHistoryMuseum(parent){
  const M=HISTORY_MUSEUM,group=new THREE.Group();group.name='孔子像后方校史馆';
  group.position.set(M.x,0,M.z);group.rotation.y=-Math.PI/2;parent.add(group);
  group.userData.layout={front:'west',doorWidth:1.44,doorHeight:2.38,floorY:M.floorY,photoReference:'孔子像后方校史馆与园林.jpg'};
  const tileTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#edeae2';g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(145,142,134,0.42)';g.lineWidth=1;
    g.beginPath();for(let i=0;i<=512;i+=8){g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);}g.stroke();
    speckle(g,w,h,1600,0.03,false);
  });
  const white=new THREE.MeshLambertMaterial({map:tileTex}),cream=new THREE.MeshLambertMaterial({color:0xdcd0b4});
  const plinthRed=new THREE.MeshLambertMaterial({color:0x98483c});
  const royalBlue=new THREE.MeshLambertMaterial({color:0x2b508a});
  const roofTile=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#4a6182';g.fillRect(0,0,w,h);
    for(let c=0;c<32;c++)for(let r=0;r<6;r++){
      const x=c*w/32,y=r*h/6,gr=g.createLinearGradient(x,0,x+w/32,0);
      gr.addColorStop(0,'#2c3f59');gr.addColorStop(.45,'#7d91ac');gr.addColorStop(1,'#364b68');
      g.fillStyle=gr;g.fillRect(x,y,w/32+.5,h/6);
      g.strokeStyle='rgba(22,32,46,.68)';g.lineWidth=1.8;
      g.beginPath();g.moveTo(x,y+h/6-2);g.quadraticCurveTo(x+w/64,y+h/6+2.5,x+w/32,y+h/6-2);g.stroke();
    }
  });
  const roof=new THREE.MeshLambertMaterial({color:0x62717d}),porchRoof=new THREE.MeshLambertMaterial({map:roofTile}),metal=new THREE.MeshLambertMaterial({color:0x282d2f});
  const silverBar=new THREE.MeshLambertMaterial({color:0xadb4b0});
  const dark=new THREE.MeshLambertMaterial({color:0x1b1e1c}),floor=new THREE.MeshLambertMaterial({color:0x969383});
  // Rusticated bush-hammered grey granite ashlar blocks (photo 01 left wing)
  const stoneTex=makeTex(1024,1024,(g,w,h)=>{
    g.fillStyle='#a6ada7';g.fillRect(0,0,w,h);
    for(let r=0;r<26;r++)for(let c=-1;c<14;c++){
      const x=c*76+(r%2)*38,y=r*39.4;
      g.fillStyle=['#adb4ae','#a1a9a3','#b4bbb4','#9ba39d'][(r*3+c+9)%4];
      g.fillRect(x+2,y+2,72,35.4);
      g.fillStyle='rgba(255,255,255,0.09)';g.fillRect(x+3,y+3,70,4);
      g.strokeStyle='#7c847e';g.lineWidth=1.8;g.strokeRect(x+1,y+1,74,37.4);
    }
    // Rainwater weathering below coping
    const topStain=g.createLinearGradient(0,0,0,140);
    topStain.addColorStop(0,'rgba(44,48,44,0.34)');topStain.addColorStop(1,'rgba(44,48,44,0)');
    g.fillStyle=topStain;g.fillRect(0,0,w,140);
    speckle(g,w,h,8500,0.08,false);speckle(g,w,h,4000,0.06,true);
  },[1,1]);
  const stone=new THREE.MeshLambertMaterial({map:stoneTex,bumpMap:stoneTex,bumpScale:0.018});
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  box('校史馆连续室内地坪',0,.135,-4.8,10.8,.27,10.2,floor);
  box('校史馆入口暗色室内地坪',2,.275,-4.0,1.44,.01,7.8,dark);
  box('校史馆后墙',0,2.95,-9.8,10.8,5.9,.24,dark);
  box('校史馆右侧白瓷砖墙',5.3,2.95,-4.8,.24,5.9,10,white);
  box('校史馆左侧灰石墙',-5.3,2.55,-4.8,.24,5.1,10,stone);
  box('校史馆灰石附翼正墙',-3.25,2.55,.06,4.1,5.1,.24,stone);
  // 2 号片 00:29–31 可见白框主屋面为灰色，左侧蓝屋面向后伸出一段。
  // 蓝顶背后被树冠遮挡，保留前墙和原有的门洞，后翼长度按画面估算。
  box('校史馆白框主屋面',2.0,5.85,-4.8,6.7,.22,10.1,campusRoofFinish('mid'));
  box('校史馆主屋面前沿',2,5.99,.13,6.77,.33,.22,white);
  box('校史馆主屋面后沿',2,5.99,-9.74,6.77,.33,.22,white);
  for(const x of [-1.25,5.30])box('校史馆主屋面侧挡边',x,5.99,-4.8,.21,.33,10.1,white);
  const blueSheet=new THREE.MeshLambertMaterial({color:0x456da0});
  const seam=new THREE.MeshLambertMaterial({color:0x7393b1});
  box('校史馆灰石附翼左侧扩展',-7.54,2.55,-3.06,4.23,5.10,6.32,stone);
  box('校史馆蓝顶后侧短翼',-5.15,2.535,-9.29,3.91,5.07,6.53,stone);
  box('校史馆灰石附翼低平屋顶',-5.43,5.15,-3.1,8.49,.22,6.53,roof);
  const sheet=(x0,x1,z0,z1,y,slope)=>{
    const w=x1-x0,d=z1-z0;
    const beam=(label,x,z,len,dy,depth,h,m)=>{
      const panel=box(label,x,y+dy+(z-z0)*slope,z,len,h,depth,m);panel.rotation.x=-Math.atan(slope);
    };
    beam('校史馆蓝色浅坡屋面',(x0+x1)/2,(z0+z1)/2,w,0,d,.154,blueSheet);
    for(let x=x0+.14;x<x1;x+=.268)beam('校史馆蓝顶压型棱',x,(z0+z1)/2,.028,.087,d,.034,seam);
    for(const x of [x0,x1])beam('校史馆蓝顶白色包边',x,(z0+z1)/2,.145,.03,d,.29,white);
    for(const z of [z0,z1])beam('校史馆蓝顶白色端边',(x0+x1)/2,z,w,.03,.14,.29,white);
  };
  sheet(-9.63,-1.28,-6.14,.123,5.65,-.045);
  sheet(-7.08,-3.20,-12.58,-6.16,5.39,.041);
  // 弧顶大窗开在完整矩形白框中；门洞与真实室内相通。
  const opening=new THREE.Path();opening.moveTo(-.8,.27);opening.lineTo(4.8,.27);opening.lineTo(4.8,3.65);
  opening.bezierCurveTo(3.5,3.8,2.45,4.25,2,5.05);opening.bezierCurveTo(1.55,4.25,.5,3.8,-.8,3.65);opening.closePath();
  const frame=new THREE.Shape();frame.moveTo(-1.25,0);frame.lineTo(5.3,0);frame.lineTo(5.3,5.9);frame.lineTo(-1.25,5.9);frame.closePath();frame.holes.push(opening);
  const frameGeo=new THREE.ExtrudeGeometry(frame,{depth:.24,bevelEnabled:false,curveSegments:36});
  for(let i=0;i<frameGeo.attributes.position.count;i++)frameGeo.attributes.uv.setXY(i,(frameGeo.attributes.position.getX(i)+1.25)/6.55,frameGeo.attributes.position.getY(i)/5.9);
  const front=new THREE.Mesh(frameGeo,white);front.name='校史馆白瓷砖矩形框与传统弧顶开口';group.add(front);
  // Upper ogee arch: soft luminous white vertical pleated sheer curtains (photo 01)
  const curtainTex=makeTex(512,512,(g,w,h)=>{
    const bg=g.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#b8c2be');bg.addColorStop(0.5,'#dadfd9');bg.addColorStop(1,'#c7ceca');
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=12){
      const pg=g.createLinearGradient(x,0,x+12,0);
      pg.addColorStop(0,'rgba(95,108,106,0.28)');pg.addColorStop(0.5,'rgba(246,248,244,0.45)');pg.addColorStop(1,'rgba(95,108,106,0.28)');
      g.fillStyle=pg;g.fillRect(x,0,12,h);
    }
  });
  const upperGlass=new THREE.MeshLambertMaterial({map:curtainTex,side:THREE.DoubleSide});
  const lowerGlassTex=makeTex(256,256,(g,w,h)=>{
    const lg=g.createLinearGradient(0,0,0,h);
    lg.addColorStop(0,'#8c9692');lg.addColorStop(0.38,'#26302d');lg.addColorStop(1,'#171e1c');
    g.fillStyle=lg;g.fillRect(0,0,w,h);
  });
  const lowerGlass=new THREE.MeshLambertMaterial({map:lowerGlassTex,side:THREE.DoubleSide});
  const upper=new THREE.Shape();upper.moveTo(-.8,2.65);upper.lineTo(4.8,2.65);upper.lineTo(4.8,3.65);
  upper.bezierCurveTo(3.5,3.8,2.45,4.25,2,5.05);upper.bezierCurveTo(1.55,4.25,.5,3.8,-.8,3.65);upper.closePath();
  const upperGeo=new THREE.ShapeGeometry(upper,36);for(let i=0;i<upperGeo.attributes.position.count;i++)upperGeo.attributes.uv.setXY(i,(upperGeo.attributes.position.getX(i)+.8)/5.6,upperGeo.attributes.position.getY(i)/5.1);
  const upperMesh=new THREE.Mesh(upperGeo,upperGlass);upperMesh.position.z=.10;upperMesh.name='校史馆曲线顶玻璃窗及竖向窗帘';group.add(upperMesh);
  for(const [a,b] of [[-.8,1.28],[2.72,4.8]])box('校史馆入口侧玻璃窗',(a+b)/2,1.46,.10,b-a,2.38,.045,lowerGlass);
  for(const x of [-.8,-.15,.55,1.28,2,2.72,3.45,4.15,4.8]){
    const top=3.65+1.4*Math.pow(Math.max(0,1-Math.abs(x-2)/2.8),2);
    box('校史馆大窗深灰竖梃',x,(top+2.65)/2,.15,.042,top-2.65,.045,metal);
  }
  for(const y of [2.65,3.26,3.72])box('校史馆大窗深灰横梃',2,y,.15,5.6,.042,.045,metal);
  box('校史馆弧顶中央竖向收头',2,5.08,.12,.28,.34,.20,metal);
  box('校史馆敞开入口门框左柱',1.24,1.46,.18,.12,2.38,.18,cream);
  box('校史馆敞开入口门框右柱',2.76,1.46,.18,.12,2.38,.18,cream);
  box('校史馆入口平台',2,.135,.85,4.65,.27,1.7,cream);
  for(const x of [.24,3.76]){
    box('校史馆门廊柱红褐石础',x,.40,1.10,.36,.28,.36,plinthRed);
    box('校史馆门廊米色方柱',x,1.50,1.10,.32,2.04,.32,cream);
    box('校史馆门廊方柱柱头',x,2.56,1.10,.44,.18,.44,white);
  }
  // White projecting bracket corbels (梁头挑托) visible under the porch eave in photo 01
  for(const bx of [.24,1.38,2.62,3.76])box('校史馆门廊白色挑梁头',bx,2.62,1.36,.18,.16,.52,white);
  box('校史馆门廊浅色横梁',2,2.54,.92,4.1,.28,1.15,cream);
  // Three-sided hipped blue glazed-tile porch eave + royal-blue top fascia band (photo 01)
  box('校史馆门廊顶部宝蓝压檐带',2,3.12,.72,3.7,.22,1.26,royalBlue);
  eastRoofPatch(group,'校史馆蓝灰小瓦门廊顶',[[.15,3.06,1.34],[3.85,3.06,1.34],[4.35,2.70,1.82],[-.35,2.70,1.82]],porchRoof);
  eastRoofPatch(group,'校史馆门廊左侧斜坡瓦檐',[[.15,3.06,.10],[.15,3.06,1.34],[-.35,2.70,1.82],[-.35,2.70,.10]],porchRoof);
  eastRoofPatch(group,'校史馆门廊右侧斜坡瓦檐',[[3.85,3.06,1.34],[3.85,3.06,.10],[4.35,2.70,.10],[4.35,2.70,1.82]],porchRoof);
  box('校史馆门廊瓦檐白底边',2,2.68,1.80,4.7,.06,.08,white);
  const plaqueTex=makeTex(512,128,(g,w,h)=>{
    g.fillStyle='#c9bf9f';g.fillRect(0,0,w,h);
    g.fillStyle='#4f3e24';g.textAlign='center';g.textBaseline='middle';g.font='bold 84px KaiTi, "Microsoft YaHei", serif';
    g.fillText('校 史 馆',w/2+2,h/2+3);
    g.fillStyle='#8c6b2f';g.fillText('校 史 馆',w/2,h/2);
  });
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(1.52,.34),new THREE.MeshLambertMaterial({map:plaqueTex}));plaque.position.set(2,2.51,1.51);plaque.name='校史馆入口匾额';group.add(plaque);
  // Sculpted warm sandstone historical bas-relief (浅砂岩浮雕, photo 01 left wing)
  const reliefTex=makeTex(1024,512,(g,w,h)=>{
    g.fillStyle='#c3ab82';g.fillRect(0,0,w,h);
    // Sandstone grain & weathered border recess
    g.strokeStyle='#7a6342';g.lineWidth=12;g.strokeRect(8,8,w-16,h-16);
    g.strokeStyle='#dec8a0';g.lineWidth=4;g.strokeRect(16,16,w-32,h-32);
    // Layered classical clouds, mountains, books, scholars & pine motifs in warm sandstone relief
    let rs=88417;const rr=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296;};
    for(let layer=0;layer<3;layer++){
      g.fillStyle=['#b39970','#cfb78e','#9e835b'][layer];
      g.beginPath();g.moveTo(20,h-20);
      for(let x=20;x<=w-20;x+=32)g.lineTo(x,140+layer*75+Math.sin(x*.012+layer*1.8)*42+Math.cos(x*.027)*22);
      g.lineTo(w-20,h-20);g.closePath();g.fill();
    }
    // Organic classical bas-relief landscape, pines, clouds & scholar groups (photo 01 left wing)
    for(let i=0;i<14;i++){
      const fx=72+i*66+(rr()-.5)*18,fy=205+Math.sin(i*1.7)*32,fh=95+(i%3)*26,fw=34+(i%4)*10;
      g.fillStyle='rgba(88,68,42,0.42)';
      g.beginPath();g.ellipse(fx+4,fy+fh*.45+4,fw*.58,fh*.52,(rr()-.5)*.28,0,Math.PI*2);g.fill();
      g.fillStyle=i%2?'#d6bf97':'#ccb38a';
      g.beginPath();g.ellipse(fx,fy+fh*.45,fw*.55,fh*.50,(rr()-.5)*.28,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(116,92,58,0.52)';g.lineWidth=2.2;
      g.beginPath();g.arc(fx,fy+fh*.22,fw*.35,0.2,Math.PI-.2);g.stroke();
    }
    // Pine boughs & cloud scrolls across upper relief
    g.strokeStyle='#8e734e';g.lineWidth=3.5;
    for(let c=0;c<7;c++){
      const cx=95+c*135,cy=105+(c%2)*28;
      g.beginPath();g.arc(cx,cy,32,Math.PI*.9,Math.PI*2.1);g.stroke();
      g.fillStyle='rgba(224,204,168,0.55)';g.beginPath();g.ellipse(cx,cy-4,28,12,0,0,Math.PI*2);g.fill();
    }
    speckle(g,w,h,6500,0.08,false);speckle(g,w,h,3500,0.06,true);
  });
  const relief=new THREE.Mesh(new THREE.PlaneGeometry(3.62,1.64),new THREE.MeshLambertMaterial({map:reliefTex,bumpMap:reliefTex,bumpScale:.045}));
  relief.position.set(-3.25,1.38,.20);relief.name='校史馆灰石墙浅砂岩浮雕';group.add(relief);
  box('校史馆浮雕上沿',-3.25,2.23,.24,3.78,.08,.12,stone);
  for(const x of [-5.08,-1.42])box('校史馆浮雕边框',x,1.38,.24,.08,1.72,.14,cream);
  for(const [a,b] of [[-.75,1.10],[2.9,4.7]])for(let i=0;i<6;i++)box('校史馆低窗水平防护栏',(a+b)/2,.62+i*.19,.24,b-a,.028,.028,silverBar);
  batchStaticBoxes(group);
}

function buildHistoryMuseumGarden(parent){
  const group=new THREE.Group();group.name='校史馆门前分层花园';parent.add(group);
  const path=new THREE.CatmullRomCurve3(HISTORY_MUSEUM.path.map(([x,z])=>new THREE.Vector3(x,.25,z)),false,'centripetal');
  group.userData.path=path.getPoints(100).map(p=>p.toArray());
  // Alternating warm pinkish-taupe & cream square stone pavers with sandy grass mortar (photo 01 bottom-right)
  const pavingTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#918b6e';g.fillRect(0,0,w,h);
    const n=2,s=w/n;
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){
      g.fillStyle=(r+c)%2?'#bfa89c':'#e4dfd2';
      g.fillRect(c*s+10,r*s+10,s-20,s-20);
    }
    speckle(g,w,h,2600,0.07,false);speckle(g,w,h,1200,0.05,true);
  },[1,1]);
  const pv=[],uv=[],ix=[];
  for(let i=0;i<=100;i++){const t=i/100,p=path.getPoint(t),d=path.getTangent(t),n=new THREE.Vector3(-d.z,0,d.x).normalize().multiplyScalar(.77);
    for(const sign of [-1,1]){const a=p.clone().addScaledVector(n,sign);pv.push(a.x,a.y,a.z);uv.push(sign===-1?0:1.5,t*12.5);}
    if(i<100){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pv,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  const walk=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:pavingTex,side:THREE.DoubleSide}));walk.name='校史馆门前弯曲棋盘砖步道';group.add(walk);
  // 灌木位置避让步道，门前保留清楚的视线和通行宽度。
  const beds=[[11.5,-23.2,1.2],[13,-25.5,1.6],[15.2,-24.5,1.4],[16.3,-23.3,1.8],[18,-21.5,1.2],
    [18,-27.8,1.5],[21,-25.3,1.8],[23,-25.4,1.5],[24.3,-25.3,1.1],[23.2,-19.3,1.15],
    [16.2,-21.5,.8],[12,-20.1,1.2],[11,-26.4,1.3],[19,-24,.8],
    [14.2,-18.1,1.0],[18,-16.4,1.1],[21.4,-17.6,1.2]];
  const shrubs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshLambertMaterial({color:0xffffff}),beds.length*3);
  const dummy=new THREE.Object3D(),color=new THREE.Color();let index=0;
  beds.forEach(([x,z,r],i)=>{for(let j=0;j<3;j++){
    const px=x+(j-1)*r*.35,pz=z+(j%2)*r*.35;
    if(group.userData.path.some(p=>Math.hypot(px-p[0],pz-p[2])<r*.65+1.0))continue;
    dummy.position.set(px,.65+(i%3)*.12,pz);dummy.scale.set(r*.84,.58+(i%3)*.12,r*.74);
    dummy.rotation.set(0,i*.7+j,0);dummy.updateMatrix();shrubs.setMatrixAt(index,dummy.matrix);
    // Bright sunlit lime-olive boxwood/duranta + dark purple-grey loropetalum behind the globe (photo 01)
    const isPurple=i===2||i===10;
    color.setHex(isPurple?0xb09ca4:[0x84b542,0xa2cc4e,0x6fa038][i%3]);shrubs.setColorAt(index++,color);
  }});
  shrubs.count=index;shrubs.name='校史馆黄绿与紫叶球形灌木';shrubs.instanceMatrix.needsUpdate=true;shrubs.instanceColor.needsUpdate=true;group.add(shrubs);
  const soilTexture=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#6d6c4d';g.fillRect(0,0,w,h);
    for(let i=0;i<2500;i++){const x=(i*73.17)%w,y=(i*47.83)%h;g.fillStyle=i%3?'rgba(128,124,78,.28)':'rgba(68,72,46,.24)';g.fillRect(x,y,2+(i%3),1+(i%2));}
  });
  const soilMat=new THREE.MeshLambertMaterial({map:soilTexture});
  beds.forEach(([x,z,r],i)=>{
    const patch=new THREE.Mesh(new THREE.CircleGeometry(r*1.05,24),soilMat);patch.name='校史馆灌木下浅褐色草土地';patch.rotation.x=-Math.PI/2;patch.rotation.z=i*.77;patch.scale.y=.85;patch.position.set(x,.232,z);group.add(patch);
  });
  const bark=new THREE.MeshLambertMaterial({color:0x62553f}),leaf=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide});
  // 右侧多头剑叶植物（朱蕉/千年木），下部叶片微垂偏黄绿，上部浓绿放射（photo 01 右侧）。
  const leafGeo=new THREE.BufferGeometry();
  leafGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.09,.48,0,0,1.65,-.22,.09,.48,0],3));
  leafGeo.setAttribute('color',new THREE.Float32BufferAttribute([.55,.68,.38, .72,.86,.48, .88,.96,.58, .72,.86,.48],3));
  leafGeo.setIndex([0,1,2,0,2,3]);leafGeo.computeVertexNormals();
  const rosettes=[[21.5,-17.7,4.5],[22.15,-16.95,2.9],[20.75,-16.35,1.85],[22.4,-16.2,1.25]];
  const leafCount=68,leaves=new THREE.InstancedMesh(leafGeo,leaf,rosettes.length*leafCount);
  const yCol=new THREE.Color();
  rosettes.forEach(([x,z,h],i)=>{
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.08,.16,h,7),bark);trunk.position.set(x,h/2+.22,z);trunk.name='校史馆右侧剑叶植物树干';group.add(trunk);
    for(let j=0;j<leafCount;j++){
      const azimuth=j*2.399,polar=.24+2.10*(j+.5)/leafCount;
      const direction=new THREE.Vector3(Math.sin(polar)*Math.cos(azimuth),Math.cos(polar),Math.sin(polar)*Math.sin(azimuth));
      dummy.position.set(x,h+.22,z);dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);dummy.scale.set(.78,.68+i*.06,1);dummy.updateMatrix();
      leaves.setMatrixAt(i*leafCount+j,dummy.matrix);
      yCol.setHex(j>leafCount*.78?0x7d8c38:0x365928);leaves.setColorAt(i*leafCount+j,yCol);
    }
  });leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.name='校史馆右侧放射状剑叶';group.add(leaves);
  // Hand-cradled Earth globe sculpture with vibrant ocean blue, white cloud swirls & bronze pedestal (photo 01 left)
  const globeTex=makeRecipe(1024,512,(g,w,h)=>{
    const ocean=g.createLinearGradient(0,0,0,h);
    ocean.addColorStop(0,'#4ca2e6');ocean.addColorStop(0.5,'#2374cc');ocean.addColorStop(1,'#1a5aa8');
    g.fillStyle=ocean;g.fillRect(0,0,w,h);
    const continents=[[[.08,.2],[.18,.12],[.28,.22],[.23,.38],[.18,.48],[.11,.37]],[[.22,.46],[.30,.53],[.28,.72],[.24,.88],[.20,.66]],[[.43,.2],[.54,.17],[.61,.29],[.56,.44],[.50,.40],[.46,.28]],[[.48,.4],[.58,.44],[.56,.68],[.51,.79],[.46,.58]],[[.59,.18],[.77,.13],[.89,.29],[.82,.45],[.73,.41],[.66,.52],[.58,.36]],[[.77,.64],[.88,.61],[.93,.76],[.83,.81]]];
    continents.forEach(a=>{
      g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));g.closePath();
      g.fillStyle='#4b8c38';g.fill();g.strokeStyle='#d6c558';g.lineWidth=6;g.stroke();
    });
    // Atmospheric white cloud swirls visible on globe in photo 01
    for(let i=0;i<36;i++){
      g.fillStyle='rgba(245,250,255,0.28)';
      g.beginPath();g.ellipse((i*97)%w,(i*53)%h,22+(i%5)*14,6+(i%3)*4,(i%7)*.4,0,Math.PI*2);g.fill();
    }
  });
  const earthMat=new THREE.MeshPhongMaterial({map:globeTex,shininess:42});
  earthMat.userData.campusSurfaceHint='polishedStone';
  const earth=new THREE.Mesh(new THREE.SphereGeometry(.48,32,22),earthMat);earth.position.set(14.15,2.05,-21.96);earth.name='校史馆花园手托地球雕塑';group.add(earth);
  const bronzeMat=new THREE.MeshLambertMaterial({color:0x9c7654});
  const meridian=new THREE.Mesh(new THREE.TorusGeometry(.53,.016,8,32),bronzeMat);
  meridian.position.set(14.15,2.05,-21.96);meridian.rotation.set(0.38,0.52,-0.42);meridian.name='地球雕塑子午金属环';group.add(meridian);
  const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(.09,.24,1.25,12),bronzeMat);pedestal.position.set(14.15,.85,-21.96);pedestal.name='校史馆地球雕塑立座';group.add(pedestal);
  for(const sign of [-1,1]){
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),bronzeMat);
    hand.position.set(14.15+sign*.22,1.64,-21.96);hand.rotation.z=-sign*.45;hand.scale.set(.65,.95,1.1);hand.name='地球雕塑托掌';group.add(hand);
  }
}
