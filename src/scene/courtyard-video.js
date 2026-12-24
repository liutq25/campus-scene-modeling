/* 3.mp4 00:00、00:08、00:18 与 4.mp4 00:00、00:14。
 * 倒计时为片中瞬间。办公室仅在二层示意一间，门号、楼层和纵深均未确认。
 */
{
  const group=new THREE.Group();group.name='高三内院影像细节';
  scene.getObjectByName('高三楼露天银杏内院').add(group);
  const C=SENIOR_COURTYARD,base=C.groundY;
  const mat=color=>new THREE.MeshLambertMaterial({color});
  const oak=mat(0x692524),darkWood=mat(0x55201e),cream=mat(0xe5dfd2);
  const metal=mat(0xabb3af),vermilion=mat(0xac2421),gold=mat(0xd49a48);
  const noteX=-8.44,noteZ=10.75;
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const board=new THREE.Group();board.name='高三内院木格倒计时牌';
  board.userData.source='vedio/4.mp4#t=0';group.add(board);
  // 牌柱、面板与背景东端楼线共同拟合。竖向稍高于原木框，面板上缘在校名下方。
  board.position.set(noteX,base,noteZ);board.rotation.y=-Math.PI/2;
  board.scale.set(.922,.978,.93);
  const bb=(name,x,y,z,w,h,d,m)=>campusBox(board,name,x,y,z,w,h,d,m);
  for(const sign of [-1,1]){
    bb('立式倒计时木柱',sign*1.57,1.05,0,.14,2.1,.14,oak);
    bb('木柱顶盖',sign*1.57,2.125,0,.19,.07,.19,darkWood);
    bb('木柱花岗岩底座',sign*1.57,.18,0,.22,.36,.23,cream);
    for(const y of [.71,1.47])bb('牌侧榫接木枋',sign*1.44,y,0,.23,.07,.07,oak);
    for(const dy of [1,-1])for(let j=0;j<3;j++){
      const u=(.86+j*.21)*sign;
      campusBeam(board,'木格斜枋',[u-.12,1.89-.11*dy,0],[u+.12,1.89+.11*dy,0],.034,darkWood);
    }
  }
  for(const y of [1.74,2.04])bb('木格牌楣',0,y,0,3.19,.056,.10,oak);
  bb('高考展板深红外框',0,1.03,0,2.78,1.37,.109,oak);
  bb('高考展板上方校名牌',0,1.89,0,1.62,.36,.12,darkWood);
  const plate=(name,w,h,y,tex,key='school')=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),filmSurface(key,tex));
    m.name=name;m.position.set(0,y,.068);m.userData.noBatch=true;board.add(m);return m;
  };
  plate('木牌校名',1.58,.312,1.89,makeTex(1024,200,(c,w,h)=>{
    c.fillStyle='#5c211e';c.fillRect(0,0,w,h);c.fillStyle='#f8efd8';
    c.font='bold 81px KaiTi,serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText('汕头市潮阳实验学校',w/2,69,938);c.font='41px Georgia,serif';
    c.fillText('Shantou Chaoyang Experimental School',w/2,145,895);
  }));
  const countdown=makeTex(1200,564,(c,w,h)=>{
    const glow=c.createRadialGradient(600,290,10,600,290,520);
    glow.addColorStop(0,'#f4ba51');glow.addColorStop(.42,'#d67422');glow.addColorStop(.78,'#9d1222');glow.addColorStop(1,'#570e18');
    c.fillStyle=glow;c.fillRect(0,0,w,h);
    for(const side of [0,1]){
      c.save();if(side){c.translate(w,0);c.scale(-1,1);}
      for(let i=0;i<8;i++){
        c.beginPath();c.moveTo(115+i*32,0);c.quadraticCurveTo(114+i*16,386,85,553);
        c.lineWidth=20;c.strokeStyle=i%2?'rgba(162,14,29,.62)':'rgba(84,8,19,.52)';c.stroke();
      }
      c.restore();
    }
    c.strokeStyle='#d38a36';c.lineWidth=3;c.strokeRect(5,5,w-10,h-10);
    c.textBaseline='middle';c.textAlign='center';
    function title(text,x,y,size,mw){
      c.font='bold '+size+'px Microsoft YaHei,sans-serif';
      c.fillStyle='#5e1d11';c.fillText(text,x+5,y+8,mw);c.fillStyle='#ffe181';c.fillText(text,x,y,mw);
    }
    title('距离2026年高考',600,97,102,814);title('仅有',374,292,70,136);title('天',805,292,70,80);
    c.font='bold 220px Arial,sans-serif';
    for(let i=0;i<2;i++){
      c.fillStyle='#fff6db';c.fillRect(450+i*157,177,141,226);
      c.fillStyle='#94121d';c.fillText('64'[i],520+i*157,295);
    }
    title('初心如磐  奋楫笃行',600,489,56,660);
    for(const [s,x] of [['成人成才成栋梁',59],['思家思国思天下',1141]]){
      Array.from(s).forEach((ch,i)=>title(ch,x,59+i*75,53,56));
    }
  });
  plate('2026高考倒计时影像复原',2.66,1.26,1.03,countdown,'countdown');
  const early=plate('2026高考倒计时三号视频',2.66,1.26,1.03,new THREE.CanvasTexture(countdown.image),'countdown94');
  early.visible=false;
  batchStaticBoxes(board);
  box('内院花坛端部连接绿地',noteX+1.63,base+.08,noteZ,8.68,.16,3.2,mat(0x54723d));
  // 倒计时牌后方的一株常绿树，地被从牌下持续延伸，留开中央走道与两侧外廊。
  const treeMat=mat(0x698654),trunkMat=mat(0x6e503b);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.081,.135,2.25,9),trunkMat);
  trunk.name='内院倒计时牌后乔木树干';trunk.position.set(noteX+4.48,base+1.21,noteZ);group.add(trunk);
  const crownGeo=new THREE.IcosahedronGeometry(1,1);
  for(let i=0;i<11;i++){
    const a=i*2.404,d=Math.sqrt(i/11)*.76,h=base+2.764-.32*d;
    const q=new THREE.Mesh(crownGeo,treeMat);q.name='高三倒计时牌后乔木树冠';
    q.position.set(noteX+4.48+Math.sin(a)*d,h+.17*Math.cos(i*5),noteZ+Math.cos(a)*d);
    q.scale.set(.61,.54+.13*Math.sin(i),.53);q.rotation.y=a;group.add(q);
  }
  // 展牌下为弯垂的带状叶片，叶簇向两侧分别散开。
  const tufts=new THREE.BufferGeometry(),vertices=[],colors=[];
  for(let i=0;i<9;i++){
    const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),d=.17+.119*Math.cos(i*5.3);
    const blade=(t,side)=>{
      const r=d*t*t,w=.021*side*(1-t*t);
      vertices.push(r*dx+w*dz,(.44+.068*Math.sin(i))*(1.46*t-.59*t*t)-d*.34*t*t,r*dz-w*dx);
      const f=.55+t*.53;
      colors.push(f*.95,f,f*.92);
    };
    for(let k=0;k<3;k++){
      const a=k/3,b=(k+1)/3;
      blade(a,-1);blade(b,-1);blade(a,1);
      if(k!==2){blade(b,-1);blade(b,1);blade(a,1);}
    }
  }
  tufts.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  tufts.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));tufts.computeVertexNormals();
  const blades=new THREE.InstancedMesh(tufts,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),685);
  const twig=new THREE.Object3D(),chip=new THREE.Color();
  for(let i=0;i<blades.count;i++){
    twig.position.set(noteX-2.59+8.49*((i*.61803399)%1),base+.15,noteZ+1.56*Math.sin(i*3.035));
    twig.rotation.set(.21*Math.sin(i*7.6),i*.7,.17*Math.cos(i*1.35));
    // 近牌一面留出木框下沿。草丛不能遮住底行字。
    twig.scale.set(1.17,(twig.position.x<noteX+.25?.55:1)+.21*Math.sin(i*.23),1.17);
    twig.updateMatrix();blades.setMatrixAt(i,twig.matrix);blades.setColorAt(i,chip.setHex([0x667937,0x89a34b,0x63824a][i%3]));
  }
  blades.name='倒计时牌下常绿地被';blades.userData.noCollision=true;group.add(blades);
  const clusters=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.62,1),mat(0xffffff),40);
  const pose=new THREE.Object3D(),color=new THREE.Color();
  for(let j=0;j<40;j++){
    const z=j%2?4.05:17.34,i=Math.floor(j/2),k=1+.12*Math.sin(i*7.15);
    // 5 号片视线穿过靠弧台的矮篱，近端灌丛不高过下方白梁。
    const clipped=j%2===1&&i>=17;
    pose.position.set(-9.72+i*2.26,base+(clipped?.57:1.13),z+.16*Math.cos(j*3));
    pose.scale.set(1.65*k,(clipped?.57:.92)*k,1.24*k);pose.rotation.y=Math.cos(i)*.37;pose.updateMatrix();
    clusters.setMatrixAt(j,pose.matrix);clusters.setColorAt(j,color.setHex([0x6c3341,0x592b32,0x803b40][j%3]));
    box('内院红叶球细干',pose.position.x,base+(clipped?.35:.59),pose.position.z,.083,clipped?.44:.89,.093,darkWood);
  }
  clusters.name='内院两列紫叶灌木';group.add(clusters);

  // 3.mp4 中外廊墙面是细白砖，竖缝墙角有对联，窗下排浅色书桌和金属椅。
  const galleryY=5.05,wall=-1.728;
  const glass=mat(0x909896),chair=mat(0xbeb6a0),paper=mat(0xf4f1df);
  const deskTop=mat(0xd2b48e),cover=[mat(0x316678),mat(0x8d3832),mat(0x506d46)];
  const entranceX=15.45;
  for(const [a,b] of [[-2.05,-.575],[.575,.79],[2.35,3.05]]){
    box('走廊浅色瓷砖门窗墙',entranceX+(a+b)/2,galleryY+1.57,wall,b-a,3.14,.085,cream);
  }
  box('办公室门顶白色横墙',entranceX,galleryY+2.99,wall,1.16,.30,.084,cream);
  box('办公室窗下白色贴砖',entranceX+1.57,galleryY+.42,wall,1.56,.84,.085,cream);
  box('办公室窗上白色过梁',entranceX+1.57,galleryY+2.77,wall,1.56,.78,.085,cream);
  const pane=new THREE.MeshPhongMaterial({color:0x9eaaa6,transparent:true,opacity:.26,depthWrite:false});
  box('走廊铝合金推窗',entranceX+1.57,galleryY+1.63,wall+.068,1.55,1.48,.034,pane);
  for(const dx of [.77,1.56,2.37])box('走廊窗竖梃',entranceX+dx,galleryY+1.63,wall+.124,.048,1.53,.054,metal);
  for(const dy of [.875,2.38])box('走廊铝窗横框',entranceX+1.57,galleryY+dy,wall+.124,1.65,.066,.056,metal);
  for(const s of [-1,1])box('办公室门侧铝合金框',entranceX+.568*s,galleryY+1.43,wall,.056,2.86,.184,metal);
  box('办公室门上采光窗',entranceX,galleryY+2.55,wall+.081,1.13,.54,.065,glass);
  box('办公室采光窗上框',entranceX,galleryY+2.812,wall+.127,1.14,.067,.067,metal);
  box('办公室采光窗中梃',entranceX,galleryY+2.55,wall+.12,.039,.54,.039,metal);
  box('办公室门楣横档',entranceX,galleryY+2.238,wall,1.20,.087,.18,metal);
  // 门向室内打开，门背留在过道左侧。窗和门均穿过外墙。
  box('办公室浅色门扇',entranceX-.53,galleryY+1.10,wall-.62,.067,2.20,1.04,metal);
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.049,10,8),metal);
  knob.name='办公室门圆形金属把手';knob.position.set(entranceX-.402,galleryY+1.04,wall-1.034);group.add(knob);
  box('办公室门柄支座',entranceX-.47,galleryY+1.04,wall-1.034,.12,.037,.037,metal);
  buildGalleryRoom(group,entranceX,galleryY,wall);
  for(const [key,x,y,w,h] of [['doorLeft',-.65,1.5,.21,1.35],['doorRight',.65,1.5,.21,1.35],['doorTop',0,2.18,.91,.21]]){
    const tex=makeTex(24,64,(c,W,H)=>{c.fillStyle='#b71d2d';c.fillRect(0,0,W,H);});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),filmSurface(key,tex));
    m.name='办公室门侧新春对联';m.position.set(entranceX+x,galleryY+y,wall+.151);group.add(m);
  }
  // 贴墙书桌落在实窗窗台下，门口留出通道。坐标与教室分间共用。
  const seats=seniorReadingSeats();
  for(let i=0;i<seats.length;i++){
    const x=seats[i];
    const z=-1.30;
    box('外廊课桌浅色木面',x,galleryY+.754,z,1.16,.052,.51,deskTop);
    box('外廊课桌蓝色保护边',x,galleryY+.742,z,1.172,.025,.519,cover[0]);
    box('课桌抽屉底板',x,galleryY+.597,z,1.03,.04,.43,deskTop);
    for(const s of [-1,1])box('课桌抽屉侧板',x+s*.49,galleryY+.662,z,.06,.137,.43,deskTop);
    box('课桌下方横档',x,galleryY+.18,z-.114,1.03,.03,.03,metal);
    for(const dx of [-.49,.49])for(const dz of [-.19,.19]){
      box('课桌细钢管支架',x+dx,galleryY+.37,z+dz,.035,.75,.035,metal);
      box('椅子钢管支架',x+dx*.38,galleryY+.221,z+.42+dz*.80,.029,.46,.029,metal);
    }
    box('外廊学生椅',x,galleryY+.46,z+.42,.46,.044,.39,chair);
    box('外廊学生椅背',x,galleryY+.65,z+.61,.46,.38,.037,chair);
    for(let j=0;j<3+i%5;j++){
      const b=box('课堂书页',x-.28+.03*Math.sin(j),galleryY+.798+j*.036,z,.30,.032,.22,paper);
      b.rotation.y=.09*Math.sin(j+i);
      box('课本彩色封皮',b.position.x,b.position.y+.017,z,.31,.004,.23,cover[(j+i)%3]).rotation.y=b.rotation.y;
    }
    box('外廊白色横梁',x,galleryY+3.06,.34,.19,.39,4.27,cream);
    box('外廊灯管',x,galleryY+2.828,.14,1.32,.068,.11,new THREE.MeshBasicMaterial({color:0xfffce8}));
    box('廊下小灯笼挂线',x,galleryY+2.84,-1.40,.022,.30,.022,oak);
    const lantern=new THREE.Mesh(new THREE.SphereGeometry(.19,12,8),vermilion);
    lantern.scale.set(1.04,.84,1.04);
    lantern.name='外廊檐下小灯笼';lantern.position.set(x,galleryY+2.62,-1.40);group.add(lantern);
    for(const sign of [-1,1]){
      const ring=new THREE.Mesh(new THREE.CylinderGeometry(.083,.086,.064,10),gold);
      ring.position.set(x,galleryY+2.62+.16*sign,-1.40);ring.name='灯笼金色穗扣';group.add(ring);
    }
    for(let i=0;i<7;i++){
      const t=i*.8976;
      box('外廊灯笼长穗',x+.061*Math.cos(t),galleryY+2.29,-1.40+.061*Math.sin(t),.017,.31,.017,vermilion);
    }
  }
  batchStaticBoxes(group);
}
