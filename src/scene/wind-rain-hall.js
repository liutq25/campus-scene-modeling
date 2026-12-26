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
