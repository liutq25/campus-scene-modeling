/* 微信图片_20261222161459：视线从大操场往西，右手为风雨操场。
 * 入口两级、无双侧护栏，转角只留左右栏。纵断面按已知两端和入口约 10° 分段推估。
 * 9.mp4 57.53 的小学部外景可分辨斜梯和上面直通二楼的栏板。两者不共用地面。 */
// 阴影平面沿校园原地坪铺设。低廊下沉后，旧平面可能切过外廊的眼高。
// 逐边裁掉与走廊和折桥重叠的部分。裁完沿用原世界坐标到 UV 的映射，不移动场外阴影。
function clipSchoolPathShadow(mesh,footprints,walkingY){
  const {width:w,height:h}=mesh.geometry.parameters;
  const {x,y,z}=mesh.position;
  if(y<=walkingY||y>=walkingY+1.74)return false;
  const rect=[[x-w/2,z-h/2],[x+w/2,z-h/2],[x+w/2,z+h/2],[x-w/2,z+h/2]];
  let pieces=[rect],changed=false;
  const signed=(p,q,a)=>(q[0]-p[0])*(a[1]-p[1])-(q[1]-p[1])*(a[0]-p[0]);
  for(const mask of footprints){
    if(mask.every(a=>a[0]<=x-w/2)||mask.every(a=>a[0]>=x+w/2)||
       mask.every(a=>a[1]<=z-h/2)||mask.every(a=>a[1]>=z+h/2))continue;
    const next=[];
    // 每个遮罩都是按校园 X、Z 正向绕行的凸四边形。每次保留边线外部，内部交给下一边。
    for(const poly of pieces){
      let inside=poly;
      const fragments=[];
      for(let i=0;i<mask.length&&inside.length>=3;i++){
        const a=mask[i],b=mask[(i+1)%mask.length],keep=[],rest=[];
        for(let j=0;j<inside.length;j++){
          const p=inside[j],q=inside[(j+1)%inside.length],dp=signed(a,b,p),dq=signed(a,b,q);
          if(dp>=0)rest.push(p);
          if(dp<=0)keep.push(p);
          if(dp*dq<0){
            const t=dp/(dp-dq),cut=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
            rest.push(cut);keep.push(cut);
          }
        }
        if(keep.length>=3)fragments.push(keep);
        inside=rest;
      }
      if(inside.length>=3){changed=true;next.push(...fragments);}
      else next.push(poly);
    }
    pieces=next;
  }
  if(!changed)return false;
  const uv=[],pos=[];
  for(const poly of pieces){
    for(let j=1;j<poly.length-1;j++){
      const a=poly[0],b=poly[j],c=poly[j+1];
      if(signed(a,b,c)<1e-8)continue;
      for(const [u,v]of [a,c,b]){
        pos.push(u-x,z-v,0);
        uv.push(.5+(u-x)/w,.5+(z-v)/h);
      }
    }
  }
  if(!pos.length){mesh.removeFromParent();return true;}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  mesh.geometry=geo;
  return true;
}

const windSchoolWalk=(()=>{
  const p=CAMPUS_PLAN.schoolPath,P=CAMPUS_PLAN.primary,Y=p.end;
  const g=new THREE.Group();g.name='高中部大场至小学部二楼通道';scene.add(g);
  const wall=windPaint(0xe7d5b9,'paint',0x443422),post=windPaint(0xefeadc,'tile',0x383125);
  const cold=windPaint(0xd8d7cc,'tile',0x302d26),plaster=windPaint(0xe1ddd5,'paint',0x392f24);
  const cover=windPaint(0xb7a99a,'concrete',0x2c2720),stair=windPaint(0xc8c2b6,'concrete',0x31302c);
  const rail=windPaint(0x797770,'metal'),iron=windPaint(0x4a4c4b,'metal');
  const edge=windPaint(0xc9b897,'polishedStone',0x463327),tread=windPaint(0x8d8675,'paint');
  const warm=windPaint(0xf7f1eb,'paint',0x8b837a),red=windPaint(0x8d4341,'paint');
  const box=(name,...a)=>campusBox(g,name,...a);
  const {north:n,south:s,z,door,exit,trackY,rise:drop,breakX}=p,W=s-n;
  const {landing,ramp,low,first,knee,pitchIn,slope,level}=schoolWalkProfile(p);
  function pitchBox(name,x1,x2,y1,y2,depth,center,height,m){
    const a=Math.atan((y2-y1)/(x2-x1));
    const f=box(name,(x1+x2)/2+Math.sin(a)*height/2,(y1+y2)/2-Math.cos(a)*height/2,
      center,Math.hypot(x1-x2,y1-y2),height,depth,m);
    f.rotation.z=a;return f;
  }
  function deck(name,x1,x2,width,center,mat){
    return pitchBox(name,x1,x2,level(x1),level(x2),width,center,.26,mat);
  }
  // 半墙与入口两侧的挡墙直接夹住结构板，前坪和原地形在这里都已开洞。
  // 交接石沿跑道实际折线裁切。局部地坪若低于外沿，不能用固定宽度代替弧形接缝。
  const line=stadiumPts(TRACK.L,TRACK.RO+.12,128)
    .map(pt=>new THREE.Vector2(-pt.y,-pt.x))
    .filter(a=>a.x<0&&a.y>0).sort((a,b)=>a.y-b.y);
  function edgeAt(v){
    const j=line.findIndex(pt=>pt.y>=v),a=line[j-1],b=line[j];
    if(!a||!b)throw Error('小路接缝超出跑道弧段');
    return a.x+(b.x-a.x)*(v-a.y)/(b.y-a.y);
  }
  const section=[n,...line.filter(pt=>pt.y>n&&pt.y<s).map(pt=>pt.y),s];
  const fan=[new THREE.Vector2(p.start,-n),
    ...section.map(v=>new THREE.Vector2(edgeAt(v)+.003,-v)),
    new THREE.Vector2(p.start,-s)];
  const apronGeo=new THREE.ExtrudeGeometry(new THREE.Shape(fan),{depth:.171,bevelEnabled:false});
  apronGeo.rotateX(-Math.PI*.5);
  const apron=new THREE.Mesh(apronGeo,stair);apron.name='跑道与小路踏步交接石';
  apron.position.y=trackY-.172;g.add(apron);
  for(let i=0;i<p.steps;i++){
    const x=p.start-(i+.5)*p.run,y=trackY-drop*i;
    const st=box('小学部小路入口踏步',x,y-.126,z,p.run+.001,.252,W,stair);
    st.userData.stair={index:p.steps-i,topY:y};
    for(const k of [0,1,2])box('小路踏步防滑刻槽',x-.111+k*.024,y-.002,z,.009,.006,W-.06,tread).userData.noSupport=true;
  }
  deck('低廊门前缓步台',landing,ramp,W,z,stair);
  deck('两级下方入口坡面',ramp,door,W,z,stair).userData.grade=pitchIn;
  deck('低廊门内接坡',door,breakX,W,z,cover).userData.grade=pitchIn;
  deck('低廊连续缓坡',breakX,exit,W,z,cover).userData.grade=slope;
  const length=door-exit;
  // 视轴内看得见浅灰方砖和两条收边，按净宽估计横向分格。坡面只有一个碰撞层。
  const fleck=makeRecipe(448,4096,(c,w,h)=>{
    c.fillStyle='#c8bfb2';c.fillRect(0,0,w,h);
    const inset=w*.047;
    for(const u of [0,w-inset]){c.fillStyle='#ae9077';c.fillRect(u,0,inset,h);}
    const step=h/79;
    for(let j=0;j<79;j++)for(let k=0;k<6;k++){
      const x=inset+k*(w-2*inset)/6,sw=(w-inset*2)/6;
      const fade=((j*7+k*11)%17)*.003;
      c.fillStyle='rgba(77,58,51,'+fade+')';c.fillRect(x,j*step,sw,step);
      c.strokeStyle='rgba(78,65,61,.39)';c.lineWidth=.75;c.strokeRect(x,j*step,sw,step);
    }
    const b=c.getImageData(0,0,w,h);
    let key=5744;
    for(let i=0;i<b.data.length;i+=4){
      key=(Math.imul(key,1664525)+1013904223)>>>0;
      const sand=((key>>>24)-128)*.22;
      for(let d=0;d<3;d++)b.data[i+d]+=sand;
    }
    c.putImageData(b,0,0);
    // 北面开口低，直段只有两端正面采光，中心按遮蔽渐暗。
    const dim=c.createLinearGradient(0,0,0,h);
    for(const [a,v]of [[0,.01],[.085,.103],[.26,.195],[.76,.239],[.97,.15],[1,.104]])
      dim.addColorStop(a,'rgba(24,20,19,'+v+')');
    c.fillStyle=dim;c.fillRect(0,0,w,h);
  });
  const stone=new THREE.MeshLambertMaterial({map:fleck,emissive:0x372d26});
  // 单独标记本通道。入口、窗洞和踏板以外的楼体不使用这组遮蔽参数。
  const jamb=windPaint(0xece0c9,'paint',0x301e0d),beamFinish=windPaint(0xf6eddf,'paint',0x443730);
  for(const m of [wall,post,cold,plaster,jamb,beamFinish,edge,stone,cover])m.userData.windBounce='passage';
  // 面砖在纵坡转点处共边，纹理按同一里程展开。碰撞只用下方结构板。
  const strip=new THREE.BufferGeometry(),xyz=[],uv=[];
  for(const x of [door,breakX,exit]){
    for(const [side,u] of [[n,1],[s,0]]){
      xyz.push(x,level(x)+.003,side);uv.push(u,(door-x)/length);
    }
  }
  strip.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  strip.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  strip.setIndex([0,2,1,1,2,3,2,4,3,3,4,5]);strip.computeVertexNormals();
  const floorTex=new THREE.Mesh(strip,stone);floorTex.name='小路坡面石砖与两侧褐边';
  floorTex.userData.noCollision=true;g.add(floorTex);
  for(const side of [-1,1]){
    const sideZ=side<0?n-.10:s+.10;
    // 两级台阶和入口斜坡侧面只收住铺装与场坪的高差，侧沿齐地，没有扶手或立杆。
    const edgeY=side<0?.092:.014;
    const sideShape=new THREE.Shape([[p.start,edgeY],[door,edgeY],[door,first-.24],
      [ramp,low-.24],[p.start,low-.24]].map(([x,y])=>new THREE.Vector2(x,y)));
    const face=new THREE.Mesh(new THREE.ExtrudeGeometry(sideShape,{depth:.20,bevelEnabled:false}),post);
    face.name='入口两侧齐地收面';face.position.z=sideZ-.10;g.add(face);
    const topA=.352,topB=side<0?.268:Y+1.392;
    // 墙脚沿缓坡板底收齐，不让薄饰缝或墙体垂出下方车道。
    const profile=new THREE.Shape([new THREE.Vector2(door,first-.258),new THREE.Vector2(breakX,knee-.258),new THREE.Vector2(exit,Y-.258),
      new THREE.Vector2(exit,topB),new THREE.Vector2(door,topA)]);
    const geo=new THREE.ExtrudeGeometry(profile,{depth:.203,steps:1,bevelEnabled:false});
    const panel=new THREE.Mesh(geo,wall);panel.position.z=sideZ-.1015;
    panel.name='小路浅色半墙';panel.userData.noSupport=true;g.add(panel);
    pitchBox('小路石质窗台压顶',door,exit,topA+.036,topB+.036,.232,sideZ,.047,edge);
    for(let j=1;j<=6;j++){
      const ofs=j*.193;
      pitchBox('低廊横缝',door,exit,topA-ofs,topB-ofs,.204,sideZ,.0035,cover).userData.noCollision=true;
    }
  }
  // 左侧金属方格网，深处为贴砖墙。右侧留贯通长孔，可以从低廊向上看红跑道和西侧立柱。
  box('南端长孔外红胶收边',-51.38,.043,44.203,2.95,.095,1.21,windPaint(0x994939));
  box('南端长孔口上沿',-75.55,1.221,n-.246,41.3,.087,.112,cold);
  box('南端长孔口下沿',-75.55,.343,n-.188,41.3,.135,.241,cold);
  const wireTex=makeTex(48,48,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.fillStyle='#60584d';c.fillRect(0,0,2.24,h);c.fillRect(0,0,w,2.24);
  },[length/.067,1.03/.067]);
  const lattice=new THREE.Mesh(new THREE.PlaneGeometry(length,1.03),
    new THREE.MeshLambertMaterial({map:wireTex,side:THREE.DoubleSide,transparent:true,depthWrite:false}));
  lattice.position.set((door+exit)/2,.877,s+.062);lattice.name='小路南侧金属防护网';g.add(lattice);
  const netBacking=windPaint(0xdfd4bc,'paint',0x332f24);
  netBacking.userData.windBounce='passage';
  box('小路南侧网后贴砖墙',(door+exit)/2,1.03,s+.315,length,2.41,.14,netBacking);
  // 照片中网格位于浅色上楣和窗台之间，第一跨中段有一根深色竖框。
  for(const h of [.399,1.092])box('小路网片边框',(door+exit)/2,h,s+.05,length,.025,.024,iron);
  box('低通道白色天花',(door+exit)/2,1.61,z,length,.236,W+.49,plaster);
  // 上方与室内南端低长孔、护栏及路侧实墙是一组实体，留出光带。
  for(const sideZ of [n-.125,s+.125]){
    box('低廊窗上纵梁',(door+exit)/2,1.409,sideZ,length,.395,.525,plaster);
    box('南端带窗上方压梁',(door+exit)/2,1.813,sideZ,length,.248,.318,post);
  }
  box('南端蓝灰挑檐',(door+exit)/2,1.715,s+.97,length,.129,1.65,windPaint(0x939998,'concrete'));
  // 外立面在低通道后侧继续封到窗台，保持路上连续带窗。
  box('外路端部白色墙体',(-96.35-54.08)/2,2.02,49.12,42.27,4.38,.36,post);
  box('外路带窗顶梁',(-96.35-54.08)/2,7.74,49.12,42.27,1.52,.54,plaster);
  for(let k=0;k<=8;k++){
    const x=-54.08-k*42.27/8;
    box('南面顶梁下白窗间柱',x,5.585,49.12,.535,2.87,.539,post);
  }
  const pitch=length/11;
  for(let j=0;j<=11;j++){
    const x=door-j*pitch,y=level(x);
    for(const sideZ of [n-.11,s+.11]){
      box('低廊方柱',j===0?x-.132:x,(y+1.55)/2,sideZ,j===0?.33:.275,1.55-y,.221,post);
      if(sideZ<n&&j>0){
        box('小路上部托梁短柱',x,2.121,sideZ,.25,.742,.21,plaster);
        box('南端低带横栏',x+pitch/2,2.365,sideZ,pitch,.055,.075,rail);
      }
    }
    if(j<11)box('小路网片中竖框',x-pitch*.5,.741,s+.039,.029,.711,.03,iron);
    if(j>0&&j<11)for(const side of [-1,1]){
      const q=z+side*(W/2-.01);
      box('小路挂梁下柱肚',x,.775,q,.34,.85,.19,jamb);
      box('低廊横梁转角压条',x-.003,1.271,z+side*(W/2-.128),.343,.402,.064,jamb);
    }
    const bottom=j===0?first+p.clear:1.069;
    const top=j===0?first+p.clear+.53:1.662;
    box(j===0?'通道入口贴砖门楣':'小路横梁',j===0?x-.132:x,(top+bottom)/2,z,j===0?.334:.311,top-bottom,W+.93,j===0?post:beamFinish);
    if(j<11&&j%2===0){
      // 入口原图缩至 1008 像素，第一盏横条灯约在 x=455–586、y=97–105。
      const u=x-pitch*.50;
      box('通道细长灯具背板',u,1.447,z-.086,.139,.065,1.038,stair);
      box('通道条灯',u,1.404,z-.086,.082,.029,.995,warm);
    }
  }
  const cornice=first+p.clear+.53;
  for(const sign of [-1,1]){
    box('小路贴砖入口门框',door-.132,(first+cornice)/2,z+sign*(W/2+.207),.337,cornice-first,.414,post);
    box('小路门框内角瓷条',door-.119,first+p.clear/2,z+sign*(W/2+.018),.40,2.18,.043,cold);
    // 门边从腰墙压顶收到第一道纵梁下，内缘在浅色门套之后缩窄约 6 cm。
    box('低梁入口窗边竖框',door-.241,.775,z+sign*(W/2-.004),.279,.781,.121,jamb);
    box('门框入墙包角',door+.027,first+p.clear/2,z+sign*(W/2+.175),.063,2.18,.353,post);
  }
  box('入口侧小开关盒',door-.049,.361,s-.022,.088,.089,.138,edge);
  box('入口开关盒浅面板',door-.002,.362,s-.017,.014,.071,.104,jamb);
  // 文字逐字照录门楣，没有把照片本身做成门洞。
  const sign=makeTex(1024,128,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.fillStyle='#b71418';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 84px "Microsoft YaHei", sans-serif';
    for(const [i,ch] of [...'禁止跳跃小心碰头'].entries())c.fillText(ch,w*.09+i*112+(i>=4?64:0),h*.51);
  });
  const label=new THREE.Mesh(new THREE.PlaneGeometry(2.583,.288),new THREE.MeshLambertMaterial({map:sign,emissive:0x690000,alphaTest:.35,side:THREE.FrontSide}));
  label.name='禁止跳跃 小心碰头';label.position.set(door+.048,first+p.clear+.17,z-.037);label.rotation.y=Math.PI/2;
  label.userData.noCollision=true;g.add(label);

  // 西南转角。9 号 57.53 秒能区分架空连廊、栏板和从下面穿出的落地梯。
  // 进院的方向取 8 号 52.64 秒。端点由临小场长楼自身局部坐标变换而来。
  const school=scene.getObjectByName('西南临场长楼');
  school.updateWorldMatrix(true,false);
  const at=(u,v)=>{
    const q=school.localToWorld(new THREE.Vector3(u,3.4,v));
    return [q.x,q.z];
  };
  const A=[-101.90,s],B=[-98.41,s],C=at(62,-11.90),D=at(57.5,-11.90);
  const shadowMasks=[
    [[A[0],n],[exit,n],[exit,s],A],
    [A,B,C,D],
    [at(34,-11.90),C,at(62,-8.52),at(34,-8.52)]
  ];
  for(const layer of scene.children.slice()){
    if(layer.isMesh&&!layer.isInstancedMesh&&layer.geometry.type==='PlaneGeometry'&&
       layer.material.map===softShadowTex&&Math.abs(layer.rotation.x+Math.PI/2)<1e-6)
      clipSchoolPathShadow(layer,shadowMasks,Y);
  }
  const slab=(id,points,top,h,m)=>{
    const profile=new THREE.Shape(points.map(([x,v])=>new THREE.Vector2(x,-v)));
    const geom=new THREE.ExtrudeGeometry(profile,{depth:h,steps:1,bevelEnabled:false});
    geom.rotateX(-Math.PI/2);
    const f=new THREE.Mesh(geom,m);f.name=id;f.position.y=top-h;g.add(f);
  };
  const segment=(id,p,q,low,high,t,m)=>{
    const dx=q[0]-p[0],dz=q[1]-p[1];
    const f=box(id,(p[0]+q[0])/2,(low+high)/2,(p[1]+q[1])/2,Math.hypot(dx,dz)+.009,high-low,t,m);
    f.rotation.y=-Math.atan2(dz,dx);return f;
  };
  const parapet=(a,b)=>{
    segment('小学部二楼接桥实栏板',a,b,Y-.255,Y+1.03,.175,post);
    segment('白色栏板压顶',a,b,Y+1.03,Y+1.092,.215,cold);
    segment('桥上圆扶手',a,b,Y+1.53,Y+1.584,.05,rail);
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.57);
    for(let i=0;i<=count;i++){
      const t=i/count;
      box('短廊栏板支托',a[0]+(b[0]-a[0])*t,Y+1.28,a[1]+(b[1]-a[1])*t,.056,.55,.056,rail);
    }
  };
  deck('小路转角平台',exit,A[0],W,z,stair);
  slab('转向二楼斜接板',[A,B,C,D],Y,.26,stair);
  parapet(A,D);parapet(B,C);
  // 压顶外移半个厚度，直通一侧全程与两边栏板内沿齐平。
  parapet([exit,n-.1075],[A[0],n-.1075]);parapet([B[0],s+.1075],[exit,s+.1075]);
  const endX=A[0];
  // 9.mp4 57.53 秒的底部斜栏由小学部望向东。转弯进二楼，直行继续沿 −X 下场。
  // 10.mp4 f203–214 和 9.mp4 f1726。可辨末段色阶，部分踏沿之间有暗色短条。
  // 遮挡段按现有二楼接点和小场高差反推。用原 9、10 号片可见踏鼻复算，
  // 固定原上下口复算，贯通全廊宽后 26 级的踏缘均差最小，推估 ±3 级。
  // 只有两侧设栏，压顶内边与走廊对齐。宽度由门前廊宽约束，而非由栏杆端头反算。
  // 对照可见级距复核，保留场坪端，上口向二楼收 0.406 m，让脚掌在单级内有足够落点。
  const cap=.192,stepsDown=26,going=.296,fieldEdge=-112.014,lastRun=.46;
  const landingNose=fieldEdge+lastRun+(stepsDown-1)*going;
  const spur={z,width:W+cap,topX:landingNose,run:going,count:stepsDown,top:Y,bottom:P.paving,
    toeRun:.83,drop:.92,lastRun,railHeight:.97,capWidth:cap,wallWidth:.155};
  // 普通步距沿可见色阶取比。最下方与红道交界未露完整，按 0.46 m 收口，
  // 让侧向进入末级的人物脚下仍有单一承重面。该落脚段为通行推估。
  const {z:az,width:sw,topX,run,count}=spur;
  spur.clearWidth=sw-spur.capWidth;spur.totalWidth=sw+spur.capWidth;
  const rampEnd=topX-count*run,footX=rampEnd-(spur.lastRun-run),stepH=(Y-P.paving)/count;
  const painted=[0x95423a,0x438699,0xb84435,0xc54d37,0xe1a744,0xe2b449,0x8aad59,0x76ad69,0x7ca776]
    .map(c=>windPaint(c,'paint',0x261a15));
  const a=az-sw*.5,b=az+sw*.5;
  for(const side of [a,b])box('小路转角短墙垛',endX,Y+1.23,side,.20,2.79,cap,plaster);
  box('小路直梯口白色过梁',endX,Y+2.50,az,.26,.425,sw+cap,plaster);
  // 真实前沿和顶级同高，脚跟在起步处仍由这块板承托。
  deck('直梯第一步前沿',endX,topX,sw+.09,az,stair).userData.flightTread=true;
  for(let i=0;i<count;i++){
    const index=count-i,length=index===1?spur.lastRun:run;
    const x=topX-i*run-length*.5,y=Y-i*stepH;
    const part=box('小路转角直下操场踏步',x,y-stepH*.5-.043,az,length,stepH+.086,sw,painted[index-1]||stair);
    part.userData.stair={index,topY:y};
    box('转角下梯踏面止滑带',x-length*.5+.042,y-.003,az,.034,.009,sw-.18,tread).userData.noSupport=true;
  }
  const H=spur.railHeight;
  // 斜面侧边使用竖向端截面，首末端不伸入上层通道或场坪。
  function incline(id,z0,w,lo,hi,m,cut=0){
    const x1=rampEnd+cut,y1=P.paving+cut*stepH/run;
    const outline=[[topX,Y+lo]];
    // 以场坪截断低端，最后一段不让下挂梁穿到铺面以下。
    if(y1+lo<P.paving)outline.push([topX-(Y+lo-P.paving)*run/stepH,P.paving]);
    outline.push([x1,Math.max(y1+lo,P.paving)],[x1,y1+hi],[topX,Y+hi]);
    const shape=new THREE.Shape(outline.map(v=>new THREE.Vector2(...v)));
    const f=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:w,steps:1,bevelEnabled:false}),m);
    f.name=id;f.position.z=z0-w/2;g.add(f);return f;
  }
  // 楼梯底板在最后一踏步的踢面内结束，外侧红踏面仍然可见。
  incline('转角直梯底板',az,sw+.09,-.26,-.04,cover,run);
  // 白栏近端提前约三级收住，前侧与压顶折角不跨过末级。
  const toe=rampEnd+spur.toeRun;
  for(const side of [a,b]){
    incline('小路直梯白色斜栏板',side,spur.wallWidth,-spur.drop,H-.066,post,spur.toeRun);
    incline('转角斜栏板浅色压顶',side,spur.capWidth,H-.066,H,cold,spur.toeRun);
    box('转角斜栏板平头',(endX+topX)/2,Y+H*.5-.108,side,endX-topX,H+.216,.159,post);
    // 图三确认扶手只沿左右两边。管径和高度参照本场其他梯，整套收在压顶投影内。
    // 下口停在架空梁方柱前，给侧向进出末级的人留空。
    const railZ=side+(side===a?.042:-.042),start=endX-.137,stop=toe+.365;
    const heightAt=x=>Y+H+.192+Math.min(0,x-topX)*stepH/run;
    const axis=x=>[x,heightAt(x),railZ];
    const metal=(id,from,to,w)=>{campusBeam(g,id,from,to,w,rail).userData.noSupport=true;};
    metal('直梯两侧平台扶手',axis(start),axis(topX),.05);
    metal('直梯两侧随坡扶手',axis(topX),axis(stop),.05);
    for(const [from,to,divisions]of [[start,topX,2],[topX,stop,6]]){
      for(let j=from===start?0:1;j<=divisions;j++){
        const x=from+(to-from)*j/divisions,h=heightAt(x);
        metal('直梯两侧扶手支杆',[x,h-.214,railZ],[x,h-.008,railZ],.04);
      }
    }
  }
  // 小场回望，斜板下面透空，靠地一小段有红色脚边。保留上端的净空。
  const leg=topX-2.97,legTop=Y-2.97*stepH/run-.213;
  for(const edgeZ of [a+.148,b-.148])
    box('小路直梯板底短撑',leg,(legTop+P.paving)/2,edgeZ,.286,legTop-P.paving,.215,cold);
  const cheekShape=new THREE.Shape([[leg,P.paving-.04],[rampEnd,P.paving-.04],[leg,legTop]].map(v=>new THREE.Vector2(...v)));
  const base=new THREE.Mesh(new THREE.ExtrudeGeometry(cheekShape,{depth:.245,steps:1,bevelEnabled:false}),
    windPaint(0x736964,'concrete'));
  base.name='小路直梯内收支承';base.position.z=az-.122;g.add(base);
  for(const edgeZ of [a-.032,b+.032]){
    box('直梯末端红色踢脚',toe+.59,P.paving+.094,edgeZ,1.26,.188,.109,red);
    box('直梯坡脚短立面',toe+.056,P.paving+(H+spur.toeRun*stepH/run)/2,edgeZ,.126,H+spur.toeRun*stepH/run,.086,cold);
  }
  box('转角顶板',(exit+endX)/2,1.36,z,exit-endX,.208,W+.05,plaster);
  for(const [x,z0]of [A,B,C,D,[A[0],n]]){
    box('转角下部实体撑柱',x,(Y-.26+P.paving)/2,z0,.303,Y-.26-P.paving,.33,cold);
  }
  // 连廊跨过小场，墙端停在局部格网 57.5。面向小场的原二层暗色贴面在 west-campus.js 已改为真外廊。
  // 8 号 52.64 秒和 9 号 57.53 秒，白色字带在屋梯右端下折再转向红栏。
  // 补可见边梁和扶手。后方遮挡，不据此另建有入口的通道。
  const lip0=[WIND_EDGE.west+.121,31.69],lip1=[-102.06,a-.09],lip2=[-102.06,b+.24];
  function cheek(a,b,low,high,startHeight=1.68){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),delta=high-low;
    const strip=(label,l,h,depth,mat)=>{
      const shape=new THREE.Shape([new THREE.Vector2(-len/2,low+l+(l>0?startHeight-1.68:0)),new THREE.Vector2(len/2,high+l),
        new THREE.Vector2(len/2,high+h),new THREE.Vector2(-len/2,low+h+(h>0?startHeight-1.68:0))]);
      const geo=new THREE.ExtrudeGeometry(shape,{bevelEnabled:false,depth});
      geo.translate(0,0,-depth/2);
      const obj=new THREE.Mesh(geo,mat);obj.name=label;
      obj.rotation.y=-Math.atan2(dz,dx);obj.position.set(a[0]+dx/2,0,a[1]+dz/2);g.add(obj);
    };
    strip('小学部白栏板折坡段',0,1.68,.192,post);
    strip('小学部斜连廊下挂边梁',-.165,0,.241,cold);
    strip('小学部斜连廊压顶',1.68,1.755,.231,cold);
    campusBeam(g,'折廊护栏横管',[a[0],low+startHeight+.835,a[1]],[b[0],high+2.515,b[1]],.049,rail);
    const count=Math.ceil(len/2.34);
    for(let i=0;i<count;i++){
      const t=i/count;
      box('斜廊栏杆竖杆',a[0]+dx*t,low+t*delta+2.119+(1-t)*(startHeight-1.68),a[1]+dz*t,.065,.813,.065,rail);
    }
  }
  const face=primaryLinks.group.userData.layout.westFace;
  cheek(lip0,lip1,face.bandBottom,.865,face.bandTop-face.bandBottom);
  // 10.mp4 6.90 秒能看到斜板前的两根柱及交接的白梁。9.mp4 57.53 秒
  // 从另一侧确认梁在踏面之前转折，向蓝牌一侧收头。只补可辨的外缘，不虚构上层通路。
  // 柱脚由场地反投，东北柱外移至斜板外，坐标误差约 0.6–1 m。
  const elbow=[-111.035,44.21],postA=[-106.435,44.51],postB=[elbow[0],48.776];
  const lowA=.865+(-.47-.865)*(postA[0]-lip1[0])/(elbow[0]-lip1[0]);
  cheek(lip1,elbow,.865,-.47);
  cheek(elbow,postB,-.47,-.41);
  for(const [p,h] of [[postA,lowA],[elbow,-.47],[postB,-.41]]){
    const [x,v]=p,head=h-.125;
    box('直梯前架空折梁方柱',x,(P.paving+head)*.5,v,.478,head-P.paving,.462,post);
  }
  box('直梯折梁端头立杆',postB[0],1.709,postB[1],.065,.813,.065,rail);
  // 顶板以下的跨口底缘不能切断新直梯，折坡段沿两侧墙垛收头。
  cheek(lip1,[lip1[0],b+.10],.865,.865);
  // 在洞口外垛竖直收边，不能用一块陡斜板压进过梁。
  box('小路外侧转角竖向收边',lip2[0],.811,(b+.10+lip2[1])/2,.221,3.655,lip2[1]-b-.10,post);
  box('立面上缘转角短横管',lip2[0],3.38,(b+.10+lip2[1])/2,.049,.049,lip2[1]-b-.10,rail);
  box('斜廊栏杆尽端竖杆',lip2[0],3.0,lip2[1],.065,.82,.065,rail);
  // 9.mp4 57.53 s 转角后仍沿教学楼外廊延伸至蓝牌立柱，位置由牌尾 X 反推。
  // 在 8 号远景无法分辨栏板拼缝，转角后的白色包边长度仍为推估。
  const faceEnd=at(46,-11.99),panelStart=at(49.39,-12.154),panelEnd=at(46.66,-12.154);
  cheek([lip2[0]-.121,lip2[1]+.041],[D[0]-.02,D[1]-.08],Y+.51,Y-.246);
  segment('二楼桥头外包白边',D,faceEnd,Y-.364,Y+1.175,.255,post);
  segment('二楼桥头白色压边',D,faceEnd,Y+1.175,Y+1.221,.285,cold);
  segment('二楼转角外侧深蓝牌',panelStart,panelEnd,Y+.156,Y+.842,.041,windPaint(0x28385f));
  box('二楼通道末端托柱',faceEnd[0],(P.paving+Y)/2,faceEnd[1],.404,Y-P.paving,.36,post);
  segment('接廊转角加高护栏',D,faceEnd,Y+1.835,Y+1.896,.047,rail);
  for(let i=0;i<=6;i++){
    const x=D[0]+(faceEnd[0]-D[0])*i/6,vz=D[1]+(faceEnd[1]-D[1])*i/6;
    box('接廊护栏短柱',x,Y+1.517,vz,.055,.681,.053,rail);
  }
  // 照片的窄窗位于右手。24 的室内反向画面，长孔有低腰挡边和横向双管。
  box('低窗外侧双管上沿',-75.55,2.05,n-.237,41.3,.102,.12,rail);
  box('低窗外侧双管下沿',-75.55,1.874,n-.237,41.3,.083,.092,rail);
  for(let j=1;j<=11;j++){
    const x=door-j*pitch;
    box('小路临跑道窗下砖收口',x+.1,.735,n-.139,.175,1.11,.323,post);
  }
  const steps=[];
  for(let i=0;i<p.steps;i++)steps.push([p.start-(i+.5)*p.run,trackY-i*drop,z]);
  const route=[
    [-43.72,trackY,z],[p.start+.115,trackY,z],[landing-.333,low,z],[breakX-.406,level(breakX-.406),z],
    [-68,level(-68),z],[-93.74,level(-93.74),z],[-99.91,Y,z],
    [-100.25,Y,48.53],[-103.19,Y,51.58],
    ...[59.20,55.32,49.32,40.7].map(u=>{const [x,pz]=at(u,-10.417);return [x,Y,pz];})];
  const direct=[...route.slice(0,7),[endX+.40,Y,az],[topX+.09,Y,az],[footX-.66,P.paving,az],
    [footX-2,P.paving,az],[footX-2,P.paving,44.26],[-116.38,P.surface,40.65]];
  g.userData.route={route,steps,bridge:[A,B,C,D],faceEnd,corridor:[at(34,-10.4),at(62,-10.4)],slope,width:W,
    profile:{trackY,landing,ramp,low,door,first,breakX,knee,exit,exitY:Y,approachAngle:p.approachAngle,
      gradeAngle:THREE.MathUtils.radToDeg(Math.atan(slope))},
    headroom:p.clear,estimate:true,spur:{...spur,rampEnd,footX,stepH,direct}};
  const vec=a=>new THREE.Vector3(...a),pts=route.map(vec);
  const starts={
    'wind-route':[pts[0],pts[3]],'wind-finish':[pts.at(-1),pts.at(-2)],
    'wind-lanes':[vec([-88.91,.06,-94.15]),vec([-88.91,.06,-12])],
    'wind-court':[vec([-83.41,.06,20.85]),vec([-59.62,.06,22.5])]
  };
  batchStaticBoxes(g);
  // 仅在本次重做的梯段、接坡和落脚区检查停步支撑，不改变其他楼层的落地方式。
  function nearAccess({x,y,z:v}){
    if(v>=n&&v<=s&&x>=footX-.55&&x<=p.start+1.6&&y>=P.paving-.02&&y<=trackY+.05)
      return x<=topX+.4||y>=Y-.05;
    // 最下级走到红跑道还要跨过铺石和小场面层间的 25 mm 接缝。
    const [fx,,fz]=direct[direct.length-1];
    if(x>=fx-.35&&x<=footX&&v>=fz-.35&&v<=s&&y>=P.paving-.01&&y<=P.surface+.01)return true;
    const {gate,hall}=CAMPUS_PLAN;
    if(y<gateRun.base-.03||v<gateRun.head-1.1||v>=gate.north)return false;
    if(v<=gateRun.foot+.5)return x>=gate.west&&x<=hall.roofStairX+hall.stairWidth/2+.1;
    return x>=gate.west&&x<=gate.east&&y<.12;
  }
  return {group:g,route:pts,direct:direct.map(vec),starts,level,shadowMasks,nearAccess};
})();

// 下沉小路的侧窗在半墙上。以实际开口、墙间距和进深估计遮蔽，门外和二楼走廊沿用室外采光。
function windPassageLight(){
  const p=CAMPUS_PLAN.schoolPath;
  return `
    vec3 loc=vCampusSurface;
    float insideX=${p.door.toFixed(3)}-loc.x;
    float lateral=loc.z-${p.z.toFixed(3)};
    float facing=smoothstep(0.,.82,vCampusWNormal.x);
    float insideRoof=(1.-smoothstep(1.5,2.,loc.y))*(1.-smoothstep(1.91,2.13,abs(lateral)));
    float well=insideRoof*smoothstep(-.23,.36,insideX)*(1.-smoothstep(51.93,52.33,insideX));
    // 入口敞开，右侧窗位较高。门楣和直段横梁形成的反射亮度向内递减。
    float depth=max(0.,insideX);
    float sideLit=(1.-smoothstep(-1.88,-.75,lateral))*smoothstep(-.25,.6,loc.y);
    float shade=exp(-depth*.266);
    float slot=.31*sideLit+.06*(1.-smoothstep(.81,1.9,lateral));
    float topBeam=smoothstep(.96,1.13,loc.y)*facing;
    vec3 reflected=vec3(1.,.88,.75)*material.diffuseColor;
    float innerLight=.019+(.019+.062*topBeam)*exp(-depth*.17)+slot*.078;
    float ceilingFace=smoothstep(.48,.94,-vCampusWNormal.y);
    float inletLight=.44*exp(-depth*.51)+ .167*topBeam*shade;
    inletLight*=1.-.36*ceilingFace;
    // 两端的天光在地砖和浅色侧墙间反射，坡面本身还保留铺装图里的明暗。
    float groundFacing=smoothstep(.71,.98,vCampusWNormal.y);
    innerLight+=smoothstep(1.,9.,depth)*(.016+.058*groundFacing);
    inletLight+=.17*exp(-depth*1.62)*(1.-groundFacing);
    float exposed=clamp(.103+.48*shade+slot,.08,1.)*(1.-.22*ceilingFace);
    reflectedLight.directDiffuse*=mix(1.,exposed*.46,well);
    reflectedLight.directSpecular*=mix(1.,exposed*.48,well);
    reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,
      reflectedLight.indirectDiffuse*exposed+reflected*(innerLight+inletLight),well);
    totalEmissiveRadiance*=mix(1.,exposed,well);
    reflectedLight.indirectSpecular*=mix(1.,exposed,well);
  `;
}
