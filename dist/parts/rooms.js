'use strict';

// ---------- src/scene/courtyard-video.js ----------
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

// ---------- src/scene/classroom-fittings.js ----------
/* 以米为单位的教室构件。s 沿窗墙，d 从走廊指向室内，y 从完成面起算。
 * 仅合并同一段楼层中材质和碰撞属性相同的面，窗洞内没有不透明面。
 * 弯曲外墙按墙段采样，所有方向都使用同一平面映射，避免弯道处窗框与墙体脱离。
 */
const classroomKit=(()=>{
  const colors=new Map();
  function color(hex){
    if(!colors.has(hex)){
      const c=new THREE.Color(hex);
      if(!_campusOriginalMode)c.convertSRGBToLinear();
      colors.set(hex,c.toArray());
    }
    return colors.get(hex);
  }
  const lit=(surface,emissive=0x474337,intensity=.5)=>{
    const m=new THREE.MeshLambertMaterial({vertexColors:true,emissive,emissiveIntensity:intensity});
    m.userData.campusSurfaceHint=surface;return m;
  };
  const glass=new THREE.MeshPhongMaterial({name:'教室无色薄玻璃',vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:.104,depthWrite:false,shininess:65});
  glass.userData.campusSurfaceHint='glass';
  const mats={
    catering:lit('tile',0x777671,.38),trough:lit('tile',0x646258,.36),
    kitchen:lit('paint',0x685d51,.34),slate:lit('polishedStone',0x635f59,.325),stone:lit('tile',0x3a342f,.32),
    masonry:lit('tile',0x827d72,.4),plaster:lit('paint',0x858079,.41),
    trim:lit('paint',0x494941,.35),frame:lit('paint',0x686a64,.42),
    veneer:lit('paint',0x473121,.36),glass,
    board:lit('paint',0x142b27,.35),light:new THREE.MeshBasicMaterial({vertexColors:true}),
    wood:lit('paint',0x4b341d,.34),fabric:lit('paint',0x544f38,.36)
  };
  const labels={catering:'食堂开放取餐低柜与悬牌',trough:'南岸洗碗槽底边与承托',kitchen:'食堂明装管线与窗框',slate:'食堂地砖',stone:'南岸深色石面',masonry:'教室外墙窗台过梁与门垛',plaster:'教室到顶隔墙',trim:'室内收边与教具',
    frame:'教室铝合金推窗与上亮框',veneer:'教室内开门扇',glass:'教室透光玻璃',
    board:'教室墨绿黑板',light:'教室双管灯',wood:'教室讲台与书柜',fabric:'窗内褶帘',exteriorGlass:'教室透光玻璃'};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const solid=new Set(['catering','trough','masonry','plaster','veneer','wood']);
  // 教室墙、窗框、门和家具逐层生成。临时块在各层间复用，成品使用独立且长度精确的缓冲。
  const blockSize=256,scratch=[];
  function faceBlock(){
    return scratch.pop()||{xyz:new Float32Array(blockSize*12),rgb:new Float32Array(blockSize*12),flip:new Uint8Array(blockSize)};
  }
  class Faces {
    constructor(){this.blocks=[];this.count=0;this.shade=null;}
    quad(a,b,c,d,hex,reverse=false,tone=1){
      const index=this.count++%blockSize;
      if(index===0)this.blocks.push(faceBlock());
      const {xyz,rgb,flip}=this.blocks[this.blocks.length-1],[r,g,bl]=color(hex);
      flip[index]=reverse?1:0;
      let i=index*12;
      for(const q of [a,b,c,d]){
        xyz[i]=q.x;xyz[i+1]=q.y;xyz[i+2]=q.z;
        const level=this.shade?this.shade(q)*tone:tone;
        rgb[i]=r*level;rgb[i+1]=g*level;rgb[i+2]=bl*level;
        i+=3;
      }
    }
    prism(p,hex,reverse,skipLow,skipHigh,skipFront,skipBack,skipBottom,skipTop){
      const [a,b,c,d,e,f,g,h]=p;
      if(!skipFront)this.quad(a,d,c,b,hex,reverse);
      if(!skipBack)this.quad(e,f,g,h,hex,reverse);
      if(!skipLow)this.quad(a,e,h,d,hex,reverse,.93);
      if(!skipHigh)this.quad(b,c,g,f,hex,reverse,.93);
      if(!skipTop)this.quad(d,h,g,c,hex,reverse);
      if(!skipBottom)this.quad(a,b,f,e,hex,reverse,.83);
    }
    geometry(){
      const g=new THREE.BufferGeometry();
      const xyz=new Float32Array(this.count*12),rgb=new Float32Array(this.count*12);
      // 与 r147 的 setIndex 数组路径一致，最大下标 65535 起改用 32 位。
      const Index=this.count*4>=65536?Uint32Array:Uint16Array,indices=new Index(this.count*6);
      let offset=0;
      for(const block of this.blocks){
        const n=Math.min(blockSize,this.count-offset);
        xyz.set(block.xyz.subarray(0,n*12),offset*12);
        rgb.set(block.rgb.subarray(0,n*12),offset*12);
        for(let j=0;j<n;j++){
          const i=(offset+j)*4,k=(offset+j)*6,reverse=block.flip[j];
          indices[k]=i;indices[k+1]=i+(reverse?2:1);indices[k+2]=i+(reverse?1:2);
          indices[k+3]=i;indices[k+4]=i+(reverse?3:2);indices[k+5]=i+(reverse?2:3);
        }
        offset+=n;scratch.push(block);
      }
      this.count=0;this.blocks.length=0;
      g.setAttribute('position',new THREE.BufferAttribute(xyz,3));
      g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
      g.setIndex(new THREE.BufferAttribute(indices,1));
      g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
      return g;
    }
  }
  // 双人课桌与两把独立木椅共用几何。少量不同的书叠和椅子抽出量打破逐排重复。
  function studyPair(variant,far=false){
    const faces=new Faces();
    faces.shade=p=>p.y<.72?.52+.46*p.y/.72:1;
    const box=(x,y,z,w,h,d,c,angle=0)=>{
      const co=Math.cos(angle),si=Math.sin(angle);
      const p=(i,j,k)=>V(x+i*w*.5*co+k*d*.5*si,y+j*h*.5,z+k*d*.5*co-i*w*.5*si);
      faces.prism([p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1),
        p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],c,false);
    };
    const metal=0x767e79,shade=0x786147,oak=[0xd0a469,0xc9985b,0xcaa170,0xd3ae79][variant];
    if(far){
      // 远景只简化看不到的钢管和薄书页，桌面、桌斗与椅背仍占据原空间。
      box(0,.73,-.13,1.21,.074,.475,oak);
      box(0,.627,-.13,1.126,.154,.39,0x93673b);
      for(const s of [-1,1]){
        box(s*.308,.715,.45,.38,.20,.046,oak);
        box(s*.308,.444,.30,.373,.046,.343,oak);
      }
      return faces.geometry();
    }
    box(0,.747,-.13,1.21,.040,.475,oak);
    box(0,.724,-.13,1.215,.019,.478,variant%2?0x326495:0xab8754);
    box(0,.641,-.319,1.136,.149,.034,0x926539);
    box(0,.566,-.123,1.14,.028,.398,0x9e764d);
    for(const x of [-.546,.546]){
      for(const z of [-.302,.04]){
        box(x,.36,z,.033,.708,.033,metal);
        box(x,.02,z,.038,.04,.043,0x464842);
      }
      box(x,.644,-.13,.036,.139,.401,0xa17a4c);
    }
    box(0,.215,-.271,1.1,.027,.032,metal);
    box(0,.641,-.12,.025,.14,.398,0x96693d);
    box(0,.768,-.13,.005,.004,.474,0x886435);
    for(const side of [-1,1]){
      const x=.308*side,z=.303+(variant===1&&side<0?.086:variant===3?.055:0);
      box(x,.441,z,.369,.046,.351,oak);
      box(x,.747,z+.154,.378,.174,.034,oak);
      for(const s of [-1,1]){
        box(x+s*.143,.766,z+.173,.015,.015,.008,0x81725d);
        box(x+s*.143,.766,z+.135,.015,.015,.008,0x81725d);
      }
      for(const s of [-1,1]){
        box(x+s*.142,.223,z-.135,.023,.427,.025,metal);
        box(x+s*.142,.408,z+.135,.024,.798,.025,metal);
        box(x+s*.142,.19,z,.024,.025,.28,metal);
      }
      if(!variant||(side<0&&variant===2))continue;
      const covers=[0x387574,0x426c99,0xbc633e,0x964345,0x659870,0x344760,0xebe7cf];
      const n=(side>0?variant:4-variant)+(variant===3?4:0);
      for(let i=0;i<n;i++){
        const k=i+variant*3+side,offset=.024*Math.cos(k*9);
        const yy=.767+i*.035,ang=.135*Math.cos(k);
        box(x+offset,yy+.015,-.19,.241,.03,.171,0xeee7d5,ang);
        box(x+offset,yy+.032,-.19,.247,.005,.176,covers[k%covers.length],ang);
        box(x+offset-.119*Math.cos(ang),yy+.015,-.19+.119*Math.sin(ang),.011,.032,.172,covers[k%covers.length],ang);
      }
      if(variant===2)box(x-.165,.79,-.108,.035,.037,.22,shade,-.07);
    }
    return faces.geometry();
  }
  const pairs=Array.from({length:4},(_,i)=>studyPair(i));
  const distant=Array.from({length:4},(_,i)=>studyPair(i,true));
  const deskBounds=new THREE.BoxGeometry(1.196,.807,.871);deskBounds.translate(0,.404,.064);
  const furniture=lit('paint',0x47331e,.31);
  // 天花遮住直射阳光时，保留桌脚下的柔和接触阴影。只存顶点透明度，位置随桌椅实例计算。
  const ambientMaterial=new THREE.MeshBasicMaterial({
    color:0x261b13,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-1,polygonOffsetUnits:-1
  });
  function contacts(group){
    const xyz=[],colors=[],indices=[];
    function patch(p,angle,sx,sz,opacity){
      const co=Math.cos(angle),si=Math.sin(angle);
      const begin=xyz.length/3;
      for(const [size,alpha] of [[.44,opacity],[.72,opacity*.56],[1,0]]){
        for(const [x,z] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
          const i=xyz.length/3,dx=x*sx*size,dz=z*sz*size;
          xyz.push(p.x+co*dx+si*dz,p.y+.006,p.z+co*dz-si*dx);
          colors.push(1,1,1,alpha);
          if(size>.44){
            const next=i===begin+7||i===begin+11?i-3:i+1;
            indices.push(i-4,i,next,next,next-4,i-4);
          }
        }
      }
      indices.push(begin,begin+1,begin+2,begin,begin+2,begin+3);
    }
    function finish(){
      if(!indices.length)return;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
      g.setIndex(indices);g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,ambientMaterial);
      mesh.name='教室家具接地阴影';mesh.userData.noCollision=true;mesh.userData.noCastShadow=true;
      mesh.renderOrder=-2;group.add(mesh);
    }
    return {patch,finish};
  }
  const curtainColors=[0xaeb29a,0xa2b095,0xbeb7a0,0x9daa9f];
  const white=0xe7e5d9,aluminium=0xc3c7c1;
  function deskBatch(group,matrices,near,far,bounds,name,material=furniture){
    if(!matrices.length)return;
    const desks=new THREE.InstancedMesh(near,material,matrices.length);
    desks.name=name;desks.userData.classroomPart='desks';
    desks.userData.noBatch=true;desks.userData.collisionGeometry=bounds;
    desks.userData.deskDetail=[near,far];
    // r147 不会根据 instanceMatrix 自动计算整批包围体，交给场景的分区视锥检查。
    desks.userData.classroomBounds=new THREE.Box3();
    matrices.forEach((m,j)=>{
      desks.setMatrixAt(j,m);
      desks.userData.classroomBounds.union(near.boundingBox.clone().applyMatrix4(m));
    });
    group.add(desks);
  }
  function section(parent,label,localMaterials={}){
    const group=new THREE.Group();group.name=label;parent.add(group);
    const shade=contacts(group);
    const buffers={},instances=pairs.map(()=>[]);
    function buffer(kind){return buffers[kind]||(buffers[kind]=new Faces());}
    function addDesk(p,axis,variant,yaw){
      const angle=Math.atan2(axis.x,axis.z)+yaw;
      const rot=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),angle);
      instances[variant].push(new THREE.Matrix4().compose(p,rot,V(1,1,1)));
      shade.patch(p,angle,.84,.68,.39);
      for(const s of [-1,1]){
        const foot=(x,z)=>V(s*x,0,z).applyQuaternion(rot).add(p);
        shade.patch(foot(.545,-.147),angle,.107,.408,.24);
        shade.patch(foot(.308,.335),angle,.32,.336,.265);
      }
    }
    function finish(){
      shade.finish();
      for(const [key,faces] of Object.entries(buffers)){
        if(!faces.count)continue;
        const mesh=new THREE.Mesh(faces.geometry(),localMaterials[key]||mats[key]);
        mesh.name=labels[key];mesh.userData.classroomPart=key==='exteriorGlass'?'glass':key;
        mesh.userData.noCollision=!solid.has(key);
        if(['frame','trim','glass','light','fabric'].includes(key))mesh.userData.noCastShadow=true;
        group.add(mesh);
      }
      instances.forEach((matrices,i)=>deskBatch(group,matrices,pairs[i],distant[i],deskBounds,'教室木课桌、钢管椅与课本'));
    }
    return {group,buffer,addDesk,finish,shade};
  }

  function room(section,point,width,depth,height,seed,curved=false){
    const W=width,D=depth,H=height;
    const center=point(W*.5,0,D*.5);
    const horizontal=point(W*.5+.01,0,D*.5).sub(center);
    const inward=point(W*.5,0,D*.5+.01).sub(center);
    const reverse=horizontal.x*inward.z-horizontal.z*inward.x<0;
    // 侧墙与窗洞凹口的局部遮蔽，保留窗边漫射光。顶板与墙脚是最暗的交线。
    const shade=p=>{
      const y=p.y-center.y;
      const edge=Math.min(Math.abs(y),Math.abs(H-y));
      return 1-.49*Math.max(0,1-edge/.42);
    };
    for(const key of ['masonry','plaster','frame','wood'])section.buffer(key).shade=shade;
    // 坐标映射把门扇、玻璃与窗垛一同放到弯曲立面上。
    function box(type,x,y,z,w,h,d,hex){
      if(w<.0005||h<.0005||d<.0005)return;
      const a=y-h/2,b=y+h/2,lo=z-d/2,hi=z+d/2;
      const n=curved?Math.max(1,Math.ceil(w/.48)):1;
      const depthSteps=curved?Math.max(1,Math.ceil(d/.72)):1;
      const faces=section.buffer(type);
      const split=type==='plaster'||type==='masonry';
      const cuts=split?[a,...[.42,H-.42].filter(u=>u>a+.001&&u<b-.001),b]:[a,b];
      for(let i=0;i<n;i++){
        const l=x+w*(i/n-.5),r=x+w*((i+1)/n-.5);
        for(let j=0;j<depthSteps;j++){
          const z0=THREE.MathUtils.lerp(lo,hi,j/depthSteps),z1=THREE.MathUtils.lerp(lo,hi,(j+1)/depthSteps);
          for(let k=1;k<cuts.length;k++){
            const v=cuts[k-1],t=cuts[k];
            faces.prism([point(l,v,z0),point(r,v,z0),point(r,t,z0),point(l,t,z0),
              point(l,v,z1),point(r,v,z1),point(r,t,z1),point(l,t,z1)],hex,reverse,
              i>0,i<n-1,j>0,j<depthSteps-1,k>1,k<cuts.length-1);
          }
        }
      }
    }
    function pane(x0,x1,y0,y1,z,kind='glass'){
      const n=curved?Math.max(1,Math.ceil((x1-x0)/.48)):1;
      for(let i=0;i<n;i++){
        const l=THREE.MathUtils.lerp(x0,x1,i/n),r=THREE.MathUtils.lerp(x0,x1,(i+1)/n);
        section.buffer(kind).quad(point(l,y0,z),point(l,y1,z),point(r,y1,z),point(r,y0,z),0xc3d6cd,reverse);
      }
    }
    function curtain(x,y0,y1,z,w,side,key,shade){
      const faces=section.buffer('fabric'),n=12;
      for(let i=0;i<n;i++){
        const p=(j,y)=>point(x+side*w*j/n,y,z+.041*(j%2));
        const low=j=>y0+.023*Math.cos(j*.83);
        faces.quad(p(i,low(i)),p(i,y1),p(i+1,y1),p(i+1,low(i+1)),
          shade||curtainColors[key%4],side<0?!reverse:reverse,i%2?.85:1);
      }
    }
    const windows=[],doors=[];
    function windowFrame(l,r,sill,head,z,front,index,opts){
      const w=r-l,h=head-sill,x=(l+r)*.5,y=(sill+head)*.5,sign=front?1:-1;
      const cross=head-(opts.transom||.475),cols=opts.cols||4,frameColor=opts.frameColor||aluminium;
      const trim=(u,b,d,w,h,t,c)=>box('frame',u,b,z+sign*d,w,h,t,c);
      if(opts.link&&front){
        const a=point(l-.055,sill,0),b=point(r+.055,sill,0),delta=b.clone().sub(a);
        const m=campusBox(section.group,'连楼窗台板',(a.x+b.x)/2,a.y,(a.z+b.z)/2,delta.length(),.063,.298,linkStone);
        m.rotation.y=-Math.atan2(delta.z,delta.x);
      }else trim(x,sill,-.017,w+.088,.069,.30,0xc6c6b8);
      for(const sx of [l,r])trim(sx,y,0,.055,h,.124,frameColor);
      for(const v of [sill+.041,cross,head-.025])trim(x,v,0,w,.055,.12,frameColor);
      for(const v of [sill+.075,cross-.035]){
        trim(x,v,0,w,.016,.098,0x606866);
        for(const s of [-1,1])trim(x,v,s*.051,w,.018,.013,0xd7d9d3);
      }
      const division=j=>opts.divisions?l+w*opts.divisions[j]:l+j*w/cols;
      for(let j=1;j<cols;j++){
        const u=division(j);
        trim(u,(sill+cross)*.5,0,j%2?.028:.049,cross-sill,.067,frameColor);
        if(j%(opts.upperStep||2)===0)trim(u,(head+cross)/2,0,.041,head-cross,.066,frameColor);
      }
      // 两道滑轨留开几厘米，玻璃只占洞口内的一个面。帘子在轨后独立折叠。
      for(let j=0;j<cols;j++){
        const left=division(j),right=opts.divisions?division(j+1):left+w/cols;
        const offset=sign*(j%2?.022:-.021);
        pane(left+.008,right-.008,sill+.055,cross-.018,z+offset,opts.glassKind);
        if(j%2===1){
          trim(left+.028,(sill+cross)/2,-.043,.029,cross-sill-.13,.033,0xa9afaa);
          trim(left+.026,sill+.637,-.069,.024,.133,.024,0x535952);
          trim(left+.025,sill+.626,-.085,.028,.059,.013,0x939b97);
        }
      }
      pane(l+.018,r-.018,cross+.02,head-.04,z,opts.glassKind);
      const k=seed*3+index+(front?0:2);
      if(!opts.bare){
        const clothZ=z+sign*.186;
        trim(x,head-.055,.187,w+.065,.032,.032,0x888b7d);
        for(const side of [-1,1]){
          const f=((k+(side===1?2:0))%5);
          const width=w*(front?.038+f*.019:.079+f*.039);
          if(!front||f>1)curtain(side===1?l:r,sill-.105,head-.053,clothZ,width,side,k,opts.curtain);
        }
      }
      windows.push({l,r,z,sill,head,cross,front,cols,...(opts.divisions?{divisions:opts.divisions}:{})});
    }
    function door(l,r,top,z,open,hingeRight,oak,shutter){
      // 9 号片 33–34 秒，门上方有收起的横向金属帘，无横跨通道的门扇。
      if(shutter){
        const cap=Math.min(2.39,top-.25),x=(l+r)/2;
        for(const u of [l,r])box('frame',u,top*.5,z,.071,top,.21,0x93928d);
        box('frame',x,(cap+top)/2,z,r-l,top-cap,.13,0xbab8ab);
        for(let y=cap+.018;y<top;y+=.048)box('frame',x,y,z-.077,r-l,.012,.023,0x75746c);
        box('frame',x,cap,z,r-l,.043,.205,0x575b5b);
        doors.push({l,r,z,open:true,shutter:true});
        return;
      }
      const mid=(l+r)*.5,w=r-l,cross=Math.min(2.22,top-.31);
      const jamb=(x,y,w,h,c)=>box('frame',x,y,z,w,h,.185,c);
      for(const x of [l,r])jamb(x,top*.5,.065,top,aluminium);
      for(const y of [cross,top-.035])jamb(mid,y,w,.069,aluminium);
      jamb(mid,(top+cross)/2,.036,top-cross,aluminium);
      pane(l+.024,r-.024,cross+.03,top-.031,z);
      const side=hingeRight?-1:1,hinge=(hingeRight?r:l)+side*.046;
      const leafWidth=w-.097;
      // 门扇的观察窗也真正挖开，门扇完全向室内开启，不占门外走道。
      function leaf(type,offset,y,s,w,h,d,c){
        if(open)box(type,hinge+side*s,y,z+.061+offset,d,h,w,c);
        else box(type,hinge+side*offset,y,z-s,w,h,d,c);
      }
      const m=leafWidth*.5,half=leafWidth*.32;
      const frame=(t,y,w,h)=>leaf('veneer',t,y,0,w,h,.054,oak);
      frame(m,.61,leafWidth,1.18);
      frame(m,(cross+1.908)/2,leafWidth,cross-1.988);
      for(const k of [-1,1])frame(m+k*(m+half)*.5,1.574,m-half,.748);
      if(open){
        const a=z+.061+m-half,b=z+.061+m+half;
        section.buffer('glass').quad(point(hinge,1.20,a),point(hinge,1.95,a),point(hinge,1.95,b),point(hinge,1.20,b),0xc3d6cd);
      }else pane(mid-half,mid+half,1.2,1.95,z);
      for(const side of [-1,1]){
        leaf('trim',m,.66,side*.03,leafWidth*.78,.77,.021,oak===0x6b786f||oak===0x627367?0x62746e:0x8d5b44);
        leaf('trim',leafWidth-.084,1.04,side*.044,.056,.15,.047,0xb3afa0);
        leaf('trim',leafWidth-.14,1.07,side*.078,.16,.034,.034,0xe0dfcc);
      }
      doors.push({l,r,z,open,hingeRight});
    }
    function facade(front,slots,opts={}){
      const z=front?0:D,thick=opts.thickness||.19;
      const wall=(x0,x1,y0,y1)=>{
        if(x1-x0<.0001||y1-y0<.0001)return;
        box('masonry',(x0+x1)/2,(y0+y1)/2,z,x1-x0,y1-y0,thick,white);
        if(y0===0){
          const s=front?1:-1;
          box('trim',(x0+x1)/2,.069,z+s*(thick*.5+.009),x1-x0,.138,.02,0xa49e90);
          if(front)box('trim',(x0+x1)/2,.063,z-.104,x1-x0,.126,.025,0xb2b0a5);
        }
      };
      let cursor=0,j=0;
      for(const slot of slots){
        const {l,r}=slot;
        if(l<cursor-.0001||r>W+.0001||r<=l)throw Error('门窗分格超出开间 '+[section.group.name,W,l,r,cursor]);
        wall(cursor,l,0,H);
        const top=slot.head||opts.head||Math.min(H-.25,2.86);
        if(slot.door){
          door(l,r,top,z,!!slot.open,!!slot.right,opts.oak||0x744436,opts.shutter);
          const x=slot.right?l-.117:r+.117;
          if(!opts.bare){
            box('trim',x,1.86,z-.112,.169,.275,.029,0x9d3731);
            box('trim',x,1.825,z-.13,.141,.18,.009,0xe3c783);
          }
        }else{
          const sill=slot.sill||opts.sill||.887;
          wall(l,r,0,sill);
          windowFrame(l,r,sill,top,z,front,j++,opts);
        }
        wall(l,r,top,H);
        cursor=r;
      }
      wall(cursor,W,0,H);
    }
    return {point,W,D,H,seed,box,facade,windows,doors,section};
  }
  const linkStone=new THREE.MeshLambertMaterial({color:0xb8b8ac});
  linkStone.userData.campusSurfaceHint='paint';
  mats.fabric.side=THREE.DoubleSide;
  return {room,section,Faces,deskBatch,lit,releaseBlocks(){scratch.length=0;}};
})();

// ---------- src/scene/room-fit-camera.js ----------
/* 校方 2012 年开放周照片“班级家长会”。角度由线段拟合，距离为模型估值。
 * 机位以临廊墙、第一道隔墙与地坪为基准，绝不随桌子或外窗墙移动。
 * 旧版场景也由 tools/render-room-fit.cjs 载入本函数。 */
function classroomPhotoPose(rooms){
  const room=rooms.find(r=>r.id==='north'&&r.level===2&&r.index===1);
  const yaw=.5332438803841109,pitch=.07787501680764237,roll=-.0035839435877635965;
  const focal=484.0612553707162,width=640,height=428;
  const local=[1.82,1.40,.68],eye=room.point(...local);
  const target=room.point(local[0]+Math.sin(yaw)*Math.cos(pitch)*5,
    local[1]-Math.sin(pitch)*5,local[2]+Math.cos(yaw)*Math.cos(pitch)*5);
  const fov=2*Math.atan(height/(2*focal))*180/Math.PI;
  return {room,local,width,height,yaw,pitch,roll,focal,
    args:[eye.toArray(),target.toArray(),fov,roll*180/Math.PI]};
}

// ---------- src/scene/room-fit.js ----------
/* 高中部开放周报道“班级家长会”单间。参见 campus-review/room-fit。
 * 照片没有班号。高二北楼二层中跨只是模型中的承载位置。
 * s 从教学端指向后墙，d 从走廊指向外窗。只调整本跨，没有改变楼板和走廊。
 */
const classroomPhotoFit=(()=>{
  const depth=8.74;
  const desk={width:.635,length:.403,height:.76,back:.622};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function section(batch){
    const material=classroomKit.lit;
    // 只给外窗玻璃加一层浅色天空反光，保留窗后实时树木、窗框和侧移视差。
    const glass=new THREE.MeshBasicMaterial({name:'外窗天空反光',vertexColors:true,color:0x948688,
      side:THREE.DoubleSide,transparent:true,opacity:.185,depthWrite:false,
      blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
    glass.userData.campusSurfaceHint='glass';
    const fabric=material('paint',0x926f50,.37);
    fabric.side=THREE.DoubleSide;
    return classroomKit.section(batch.group,'高中部开放周 · 教室实拍校准',{
      exteriorGlass:glass,fabric,
      board:material('paint',0x475f4c,.62),
      frame:material('paint',0xb8b7a9,.47),
      wood:material('paint',0x963711,.46),
      plaster:material('paint',0x9e9a8c,.46)
    });
  }
  // 带局部方向的长方体。课桌局部 x 指向窗外，z 指向后墙。
  function prism(faces,map){
    return (x,y,z,w,h,d,c,angle=0,tilt=0)=>{
      const co=Math.cos(angle),si=Math.sin(angle);
      const p=(i,j,k)=>{
        const u=i*w/2,v=k*d/2+j*tilt*h/2;
        return map(x+u*co+v*si,y+j*h/2,z+v*co-u*si);
      };
      faces.prism([p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1),
        p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],c,false);
    };
  }
  // 把手从桌边垂下。书包前袋、肩带与拉链随单桌实例一起移动。
  function satchel(faces){
    const near=(x,y,z)=>V(x,y-.032,z-.061);
    const box=prism(faces,near);
    faces.shade=()=>1.03;
    const cloth=0x33333b,trim=0x4b4b51;
    function pouch(x,y,z,w,h,l,c){
      const rings=[[-.5,.76],[-.454,.96],[-.374,1],[.175,.98],[.363,.9],[.466,.59],[.49,.12]];
      const point=(i,j)=>{
        const a=i*Math.PI/10,[level,r]=rings[j];
        return near(x+w*r*Math.cos(a)+.071*level,y+h*level,z+l*r*Math.sin(a)-.021*level);
      };
      for(let i=0;i<20;i++){
        for(let j=0;j<rings.length-1;j++){
          faces.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),c,false,
            .94+.14*Math.sin(i*9+j));
        }
      }
      for(const j of [0,6])for(let i=0;i<9;i++){
        faces.quad(point(i,j),point(i+1,j),point(18-i,j),point(19-i,j),c,j===6);
      }
    }
    pouch(-.368,.433,.039,.081,.426,.15,cloth);
    pouch(-.431,.397,.056,.066,.237,.128,trim);
    for(const side of [-1,1]){
      box(-.334,.702,.01+side*.052,.021,.164,.019,cloth,0,-side*.49);
      box(-.39,.432,.05+side*.14,.026,.268,.022,0x25262b,0,.08*side);
    }
    box(-.321,.785,.01,.046,.017,.048,0x45444b);
    box(-.469,.42,.064,.013,.012,.182,0xb94f42);
    box(-.455,.452,-.013,.012,.035,.012,0xc4ad83);
    box(-.402,.63,.007,.009,.033,.02,0xd4bfaa);
  }
  function studyDesk(k,far){
    const faces=new classroomKit.Faces(),box=prism(faces,V);
    const {width:w,height:h,length:l}=desk;
    const wood=0xeab978,metal=0xe2d8ce,seat=0xffc550,rubber=0x484242;
    const chair=.365+[.008,-.017,.019,.0,.03,.033,.02,.018][k];
    // 桌下遮蔽和窗边漫反射写入顶点颜色，模型和灯光均不依赖相机。
    faces.shade=p=>.77+1.28*Math.min(1,Math.max(0,p.y)/h);
    box(0,h-.009,0,w,.018,l,wood);
    box(0,h-.092,-.156,w-.084,.148,.023,metal);
    const chairD=k===1?-.019:0,backY=.729;
    box(chairD,.448,chair,.377,.032,.333,seat);
    box(chairD,backY,chair+.165,.368,.134,.021,seat,0,.10);
    if(far)return faces.geometry();
    box(0,h-.022,0,w-.003,.008,l-.003,0x976538);
    box(0,.594,0,w-.086,.019,.331,0xc7bfb9);
    for(const sign of [-1,1]){
      const x=.245*sign,a=.146*sign+chairD;
      box(.269*sign,.662,0,.02,.136,.331,metal);
      for(const z of [-.132,.132]){
        box(x,.32,z,.028,.611,.029,metal,0,.075);
        box(x,.022,z-.022,.033,.041,.041,rubber);
      }
      box(x,.156,-.012,.026,.025,.275,metal);
      // 椅座、两根延长至靠背的后脚和木靠背固定件。
      box(a,.23,chair-.131,.023,.426,.025,metal,0,.06);
      box(a,.395,chair+.143,.025,.75,.023,metal,0,.054);
      box(a,.179,chair,.023,.026,.299,metal);
      for(const z of [-.143,.123])box(a,.019,chair+z,.029,.037,.031,rubber);
      for(const y of [.701,.752])box(a,y,chair+.15+(y-backY)*.1,.013,.013,.009,0x8c7e66);
    }
    box(0,.156,-.142,.494,.023,.027,metal);
    box(chairD,.403,chair,.306,.028,.29,0xb1afaa);
    const covers=[0x287f74,0x698fa2,0x94392a,0x35699d,0xcca25d,0x69a6ab,0x504667,0x669049,0xf0e1ba];
    const cover=n=>covers[(k*5+n)%covers.length];
    faces.shade=()=>k===0?4.06:k===1?3.27:1.92;
    // 分开书脊与纸页，朝走道放一叠平放练习册，部分课桌有竖放的教材。
    function stack(x,z,n,start){
      let y=h;
      for(let i=0;i<n;i++){
        const m=i+start,c=k===1&&start===4?[0x484448,0x923d35,0x892c2c,0xccc3af,0xb43532,0x65433c][i]:
          k===0&&i===n-1?0x745852:cover(m),a=.135*Math.sin(m*30.5+k);
        const b=x+.017*Math.cos(m*3.5),d=z+.014*Math.sin(2*m+k);
        const width=.176+.012*(m%3),length=.234+.014*(m%4),thick=(k===1&&start===4?.026:.011)+.0045*((m+k)%4);
        const paper=k===1&&start===1&&i===n-1?0xfefbf4:c;
        box(b,y+thick/2,d,width,thick,length,0xfffbef,a);
        box(b,y+.001,d,width+.006,.002,length+.004,c,a);
        box(b,y+thick+.002,d,width+.007,.004,length+.004,paper,a);
        const spine=k===1&&i%4!==1?-1:1;
        box(b-spine*Math.cos(a)*width*.5,y+thick/2,d+spine*Math.sin(a)*width*.5,.006,thick,length,c,a);
        if(i===n-1){
          box(b,y+thick+.0046,d,.123,.001,.078,k===1&&start===1?0x6882aa:0xf8f4e5,a);
          box(b,y+thick+.0056,d-.014,.082,.001,.009,paper,a);
          box(b,y+thick+.0056,d+.012,.061,.001,.004,paper,a);
        }
        y+=thick+.004;
      }
    }
    const standing=[10,0,0,10,0,7,0,0][k];
    if(standing){
      let x=k===0?-.298:-.23;
      for(let i=0;i<standing;i++){
        const t=.019+.007*(i%4),b=(k===0?.176:.214)+.016*((i*7+k)%5),d=-.047+.006*Math.sin(i*23);
        box(x+t/2,h+b/2,d,t-.002,b,.207,0xfff9e8);
        const binding=k===0||k===5||i%3===2?0xf9f5e8:cover(i);
        box(x+t/2,h+b/2,d-.106,t,b,.007,binding);
        box(x,h+b/2,d,.003,b,.207,k===0?0xeaf4f9:cover(i));
        box(x+t/2,h+.046,d-.111,t*.69,.035,.004,cover(i+3));
        box(x+t/2,h+b-.063,d-.111,t*.67,.027,.004,cover(i+5));
        for(let j=0;j<3;j++)box(x+t/2,h+b-.092-j*.012,d-.11,t*.46,.003,.003,0x838283);
        x+=t;
      }
      if(standing<10)stack(.142,.01,3,2);
      if(k===0)stack(.205,-.022,4,5);
    }else{
      stack(-.089,k===1?-.012:.028,[0,5,2,0,7,0,3,1][k],1);
      if(k!==7)stack(k===1?.188:.144,k===1?-.025:-.036,k===1?6:k===6?5:3,4);
    }
    if(k===1){
      satchel(faces);
      box(.054,.774,.002,.021,.029,.132,0x303036,.1);
      box(.054,.774,-.07,.014,.014,.013,0x9fa4a5);
    }
    return faces.geometry();
  }
  function seats(room,landmarks){
    const {point,section}=room,{width:w,height:h,length:l,back}=desk;
    // 第一排中央给宽讲台留出位置。后排遮挡较多，按前面几排的走道延续。
    const starts=[2.81,3.68,4.70,6.02,6.93,7.84,8.75,9.66];
    const plan=[],rows=[],instances=Array.from({length:8},()=>[]);
    const axis=V(0,1,0);
    for(const [r,start] of starts.entries()){
      const offset=[0,-.109,.047,-.108,.132,.06,.038,.055][r];
      const ds=r?[1.47,2.311+offset,2.957+offset,4.392,5.04,5.91,6.56,7.777]:
        [1.416,2.55,6.958,7.606];
      const row=[];
      for(const [c,d] of ds.entries()){
        const k=r*19+c*43;
        const jitter=c===1||c===2?0:.014*Math.sin(k*1.17);
        const s=start+l/2+jitter,turn=r===0&&c===1?.01:.006*Math.sin(k*5.7);
        const theta=Math.PI/2+turn,center=point(s,0,d);
        const q=new THREE.Quaternion().setFromAxisAngle(axis,theta);
        const m=new THREE.Matrix4().compose(center,q,V(1,1,1));
        const variant=r===0?[0,1,2,3][c]:r===1?[4,7,5,6,4,6,7,2][c]:[7,2,6,3,4,5,6,2][(k*3+Math.floor(k/5))%8];
        instances[variant].push(m);plan.push([center.x,center.z,theta]);
        row.push([s,d,turn,variant]);
        const at=(x,z)=>V(x,0,z).applyMatrix4(m);
        section.shade.patch(at(0,.15),theta,.46,.68,.38);
        for(const sign of [-1,1])section.shade.patch(at(.265*sign,0),theta,.095,.312,.28);
        section.shade.patch(at(0,.42),theta,.29,.32,.28);
        if(r<5){
          const mark=(id,x,z)=>{
            const p=V(x,h,z).applyMatrix4(m),o=point(0,0,0);
            landmarks['row'+(r+1)+id]=[p.x-o.x,h,o.z-p.z];
          };
          if(c===(r?2:1)){
            mark('A',w/2,-l/2);mark('B',-w/2,-l/2);mark('C',-w/2,l/2);mark('D',w/2,l/2);
          }
          if(c===(r?1:0)){
            mark('E',-w/2,-l/2);mark('F',w/2,-l/2);
          }
        }
      }
      rows.push(row);
    }
    const bounds=new THREE.BoxGeometry(w,.88,back+l/2);
    bounds.translate(0,.44,(back-l/2)/2);
    const bagBounds=new THREE.BoxGeometry(w+.19,.88,back+l/2);
    bagBounds.translate(-.095,.44,(back-l/2)/2);
    const enamel=classroomKit.lit('paint',0x51443f,.32);
    instances.forEach((matrices,i)=>classroomKit.deskBatch(section.group,matrices,studyDesk(i,false),studyDesk(i,true),
      i===1?bagBounds:bounds,'校准教室单人课桌与木椅',enamel));
    return {plan,rows,desk};
  }

  function sideWall(room,shellDepth){
    const {W,H,D,box,facade,section,point}=room;
    const bays=[{l:3.41,r:7.04},{l:7.61,r:10.79}],head=3.13,sill=1.08,transom=.445;
    facade(false,bays,{head,sill,transom,bare:true,cols:6,upperStep:3,glassKind:'exteriorGlass',
      divisions:[0,.15,.31,.464,.635,.82,1]});
    // 楼板保留原来的外缘。退入的窗与邻室外墙间由两端隔墙收口，外挑部分做成连续窗台。
    const ledge=shellDepth-D-.095;
    box('masonry',W/2,sill/2,shellDepth-ledge/2,W-.176,sill,ledge,0xd8d5c5);
    box('frame',W/2,sill+.014,shellDepth-ledge/2,W-.176,.03,ledge+.025,0xcac6b8);
    // 墙面内侧抹灰。沿窗口分别收边，不封住玻璃。
    const skim=(l,r,b,t)=>box('plaster',(l+r)/2,(b+t)/2,D-.100,r-l,t-b,.012,0xf6f4e9);
    let last=.088;
    const curtain=section.buffer('fabric');
    function drape(x,width,sign,c){
      const bands=[[1.074,.39],[1.72,.16],[1.85,.21],[head-.025,1]];
      const n=18;
      for(let j=0;j<n;j++){
        const p=(i,k)=>{
          const [y,scale]=bands[k],f=i/n;
          const s=x+sign*width*((f-.45)*scale+.45);
          return point(s,y+(k===0?.024*Math.sin(i*1.3):0),D-.201+.034*(i%2)-.051*(1-scale));
        };
        for(let k=0;k<bands.length-1;k++){
          curtain.quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),c,sign>0,j%2?.56:1);
        }
      }
      box('trim',x+sign*width*.45,1.763,D-.247,width*.25,.065,.115,0xa67d4b);
    }
    skim(.088,W-.088,0,sill);
    skim(.088,W-.088,head,H);
    for(const {l,r} of bays){
      skim(last,l,sill,head);
      box('frame',(l+r)/2,head+.018,D-.20,r-l+.26,.04,.046,0xf2f0e4);
      drape(l-.055,.391,1,0xad825a);
      drape(r+.041,.56,-1,0xaa7c53);
      last=r;
    }
    skim(last,W-.088,sill,head);
    box('plaster',2.637,1.55,D-.189,.646,3.1,.18,0xf5f3e9);
    box('trim',W/2,.076,D-.129,W-.19,.152,.053,0x6e6a61);
  }
  function teachingEnd(room,landmarks){
    const {W,D,box,point,section}=room;
    // 讲台两只可见底角、面板的真实上沿与桌面外挑分别对应原片中的转折。
    const a=2.39,b=3.025,near=3.817,far=6.48,h=1.144;
    const t0=2.307,t1=3.045,mid=(a+b)/2,center=(near+far)/2;
    Object.assign(landmarks,{lecternL:[a,0,near],lecternR:[b,0,near],
      lecternTL:[t0,h,near-.012],lecternTR:[t1,h,near-.012]});
    section.shade.patch(point(mid,0,center),0,.65,1.78,.54);
    for(const d of [near+.036,far-.036]){
      box('wood',mid,h/2,d,b-a,h,.072,0xc15b2c);
      // 竖向拼板的纹理随物件走，不使用照片投影。
      for(let j=0;j<48;j++){
        const u=(j+.5)/48;
        const tint=[0xff874c,0xff8447,0xff7d3b,0xff8144,0xff8043][(13*j+Math.floor(j/3))%5];
        const faces=section.buffer('trim');
        faces.shade=()=>1.2+.068*Math.cos(j*3);
        box('trim',a+(b-a)*u,h/2,d-.037,(b-a)/48+.0001,h-.013,.003,tint);
        faces.shade=null;
      }
    }
    box('wood',b-.027,h/2,center,.054,h,far-near-.144,0xb35226);
    box('wood',mid,.107,center,b-a-.035,.18,far-near-.144,0x844221);
    box('wood',mid,.848,center,b-a-.02,.047,far-near-.14,0x824224);
    box('wood',mid,.995,center,b-a-.02,.207,far-near-.144,0xac542a);
    box('wood',(t0+t1)/2,h-.021,center,t1-t0,.042,far-near+.024,0xbf5929);
    box('trim',a-.005,1.001,center,.017,.012,far-near-.18,0x592e22);
    box('trim',a-.015,.964,near+.337,.039,.032,.132,0xbdab86);
    box('trim',2.672,h+.033,4.24,.282,.066,.217,0xfaf7ee);
    box('trim',2.672,h+.071,4.24,.293,.012,.223,0x658ea0);
    box('trim',2.924,h+.048,3.941,.107,.096,.134,0xf9f8f2);
    box('trim',2.56,h+.098,4.073,.054,.196,.061,0xe9eadf);
    box('trim',2.56,h+.212,4.073,.046,.032,.047,0x838d8e);
    // 讲台旁可见的文件架，后部被书本遮挡，按窄边柜处理。
    box('wood',3.188,.739,3.836,.311,.044,.488,0xd29a60);
    for(const d of [3.626,4.044]){
      box('trim',3.305,.365,d,.033,.714,.033,0xbfc2ba);
      box('trim',3.181,.513,d,.255,.026,.031,0xa2a399);
    }
    box('trim',3.179,.834,3.742,.225,.146,.212,0x2364a1);
    box('trim',3.179,.909,3.742,.224,.03,.218,0xf2f4f2);
    for(let i=0;i<8;i++){
      const z=3.651+.025*i,y=.975+.009*(i%3);
      box('trim',3.169,y,z,.197,2*(y-.924),.021,i%3?0xe7e8dd:0x87b2ca);
    }
    box('trim',3.062,.934,3.723,.014,.284,.056,0xfaf9ec);
    box('trim',3.17,.859,3.63,.212,.197,.011,0xf5f5f4);
    box('trim',3.17,.878,3.623,.144,.065,.008,0x3274b7);
    // 教学端绿板和可移动投影幕。照片只露出幕布右缘，幕上内容未复刻。
    box('frame',.136,1.72,4.57,.091,1.43,4.55,0xb9b9ae);
    box('board',.194,1.72,4.57,.033,1.355,4.47,0x24443a);
    box('trim',.205,1.024,4.57,.197,.04,4.67,0xb3b3a7);
    const angled=prism(section.buffer('trim'),(x,y,z)=>point(z,y,x));
    const screen=prism(section.buffer('light'),(x,y,z)=>point(z,y,x));
    const az=-.83,len=1.78;
    const cx=6.783-Math.cos(az)*len/2,cz=2.033+Math.sin(az)*len/2;
    angled(cx,1.878,cz,len,1.037,.028,0x444940,az);
    screen(cx+.016*Math.sin(az),1.878,cz+.016*Math.cos(az),len-.071,.95,.009,0xb6d2ac,az);
    for(const y of [1.362,2.396])angled(cx,y,cz,len+.053,.043,.074,0x4e5047,az);
    box('veneer',cz,.68,cx,.032,1.36,.032,0x70523b);
    for(let j=0;j<3;j++)angled(cx,.04,cz,.75,.05,.059,0x494237,j*Math.PI/3);
    for(const end of [-1,1]){
      const x=cx+end*.565*Math.cos(az),z=cz-end*.565*Math.sin(az);
      angled(x,.70,z-.15*end,.023,1.32,.024,0x754030,0,.30*end/1.32);
      angled(x,.037,z-.30*end,.40,.059,.066,0x433328,0);
    }
    // 窗前墙裙与小收纳筐。
    box('trim',1.207,.535,D-.115,2.208,.79,.022,0xd4cbbf);
    box('frame',1.207,.943,D-.139,2.208,.033,.065,0xe4dfd5);
    for(const s of [1.62,2.09])box('trim',s,1.092,D-.14,.134,.095,.052,0x919387);
    box('trim',1.914,.168,8.409,.284,.333,.285,0x326bbb);
    box('trim',1.914,.344,8.409,.312,.023,.313,0x4789c5);
    box('trim',1.914,.359,8.409,.247,.018,.265,0x7d868e);
    box('trim',1.897,.389,8.397,.201,.043,.151,0x989896);
    section.shade.patch(point(1.913,0,8.401),0,.313,.345,.47);
    // 后墙深绿板与纸质展示栏。
    const z=7.002,t=2.452,bt=1.244,lenB=4.316;
    const side=W-.147;
    box('frame',W-.11,(t+bt)/2,z-lenB/2,.04,t-bt+.056,lenB+.056,0x9c9079);
    box('board',side+.008,(t+bt)/2,z-lenB/2,.016,t-bt,lenB,0x213d33);
    Object.assign(landmarks,{boardT:[side,t,z],boardB:[side,bt,z]});
    for(let j=0;j<10;j++)for(let k=0;k<7;k++){
      const d=z-.161-j*.104;
      box('trim',side-.006,t-.182-k*.122,d,.008,.026,.022,(k+j)%5?0x7b846e:0xd6c775);
    }
    for(let j=0;j<22;j++){
      const x=j*2.4,y=.18+Math.sin(j*5)*.06;
      box('trim',side-.012,1.81+y*Math.sin(x),z-1.49+(.25+j*.009)*Math.cos(x),.013,.074,.083,
        [0xf3d169,0xe49a86,0xe0dfac,0x8db989][j%4]);
    }
    for(const u of [.109,W-.109])box('trim',u,.07,D/2,.041,.14,D-.2,0x676862);
  }

  function ceiling(room){
    const {box,D,W,H,point,section}=room;
    const p=0xeae4d6;
    for(const d of [3.19,6.095])box('trim',W/2,H-.13,d,W-.18,.26,.25,p);
    for(const s of [2.99,7.013,10.73])box('trim',s,H-.092,D/2,.195,.184,D-.18,p);
    box('trim',W/2,3.175,D-.342,W-.18,.222,.365,p);
    for(const s of [3.10,6.97,10.66]){
      for(const d of [1.53,3.84,5.096,7.10]){
        if(s===10.66&&d>4)continue;
        const u=s+(s===6.97&&d<6?.28:0),y=s===6.97&&d<6?2.944:3.028;
        for(const dz of [-.48,.48])box('trim',u,(H+y)/2,d+dz,.011,H-y,.011,0x99998f);
        box('trim',u,y,d,.124,.043,1.198,0xc8c7bb);
        for(const dx of [-.038,.038])box('light',u+dx,y-.038,d,.035,.036,1.148,0xfffffa);
      }
    }
    // 吊装短叶扇和环状护网。
    const fanPart=prism(section.buffer('trim'),(x,y,z)=>point(z,y,x));
    function fan(s,d,n){
      const y=2.811,c=n<2?0xb1ac94:0x748682;
      box('trim',s,(H+y)/2,d,.029,H-y,.029,c);
      box('trim',s,H-.026,d,.126,.052,.126,p);
      box('trim',s,y+.057,d,.133,.096,.134,c);
      for(let k=0;k<3;k++){
        const a=k*Math.PI*2/3+n*.971;
        fanPart(d+.096*Math.cos(a),y,s-.096*Math.sin(a),.153,.018,.056,c,a);
      }
      for(const [r,dy] of [[.165,.037],[.18,0],[.137,-.032],[.084,-.049]]){
        const m=20;
        for(let j=0;j<m;j++){
          const a=j*2*Math.PI/m;
          fanPart(d+r*Math.sin(a),y+dy,s+r*Math.cos(a),r*.32,.006,.006,c,a);
        }
      }
      for(let j=0;j<6;j++)fanPart(d,y-.032,s,.334,.006,.006,c,j*Math.PI/6);
      box('trim',s,y-.057,d,.065,.04,.065,c);
    }
    [[3.157,6.51],[4.255,5.63],[4.757,4.06],[7.099,5.533],[7.636,3.954],
      [4.57,2.14],[7.625,2.019],[10.02,4.113],[10.02,2.02]].forEach(([s,d],i)=>fan(s,d,i));
    box('trim',2.6,3.115,6.48,.028,.49,.029,0x909086);
    box('trim',2.6,2.842,6.48,.219,.092,.305,0x313936);
    box('trim',2.57,2.902,6.48,.233,.02,.31,0xc3c2b4);
    box('trim',2.505,2.855,6.321,.042,.009,.015,0x626763);
    box('frame',2.682,2.841,6.566,.11,.073,.087,0x94978e);
  }
  function build(room,shellDepth){
    const landmarks={};
    sideWall(room,shellDepth);
    teachingEnd(room,landmarks);
    ceiling(room);
    return {...seats(room,landmarks),landmarks,shellDepth};
  }
  return {depth,build,section,studyDesk,desk,prism};
})();

// ---------- src/scene/dining-hall.js ----------
/* 高二首层为连通餐厅。9 号片 33.17–35.57 只作设备细节参考，内部分区按用户说明打通。
 * 深色石面取 35.80–36.97，位置由高二内院向东-4.jpg 限定。桌数、分窗和龙头数为布置估算。 */
const diningHall=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tile=0xeeeae0,metal=0xa9aca7,edge=0x737b7b;
  // 两段实拍有长条钢凳、桌边翻沿、窄搁架。长度受柱跨和湖边弧墙限制，按连续通道复核。
  const tableLengths={north:[1.746,1.642,1.531,1.83],south:[1.83,1.83,1.37,1.83],round:[1.22,1.22,1.22]};
  const halls=[],wash=[],starts={};
  // 数组按柱跨定位桌椅，每项均属于同一餐厅。按两翼可用空间和门位单独布置。s 沿廊，d 指向售饭台。南翼最东间沿弯墙收窄。
  const layouts={
    north:[
      {s:[2.69,5.18,7.8],d:[2.15,4.64],windows:3},
      {s:[2.67,5.59,8.59],d:[2.27,4.77],windows:3},
      {s:[2.82,6.22],d:[2.32,4.68],windows:2},
      {s:[1.72,4.70],d:[2.12,4.75],windows:2}
    ],
    south:[
      {s:[2.35,4.39],d:[2.27],windows:2},
      {s:[2.10,4.46],d:[2.51],windows:2},
      {s:[1.83,4.45,7.16],d:[2.22,4.97],windows:3,bank:-1},
      {s:[1.74,4.43,7.02],d:[2.28],windows:3,bank:1}
    ],
    // 圆头沿弧面转向。餐桌保留直角，最外端缩进，入口留出通往售饭区的纵向过道。
    round:[
      {s:[2.74,4.99],d:[2.19,4.64,6.93],windows:2},
      {s:[2.8,5.02],d:[2.1,5.06,7.46],windows:2},
      {s:[2.55,4.66],d:[3.24,5.76,8.33],windows:2}
    ]
  };
  // 靠墙的两面公告牌都只写看清的抬头，照片中的具体菜名和公示内容不可辨。
  const notices=makeRecipe(1024,384,(g,w,h)=>{
    g.fillStyle='#f7f1e9';g.fillRect(0,0,w,h);
    g.fillStyle='#993039';g.font='bold 34px "Microsoft YaHei",sans-serif';g.textAlign='center';
    g.fillText('每 周 食 谱',256,48);g.fillText('食 堂 公 告 栏',765,48);
    for(let j=0;j<7;j++){
      g.fillStyle=j%2?'#fbdbd4':'#e9b7ba';g.fillRect(21+j*68,75,62,235);
      g.fillStyle='#803735';g.fillRect(37+j*68,60,30,6);
      g.fillStyle='#99676a';
      for(let k=0;k<12;k++)g.fillRect(31+j*68,92+k*17,34+(k*3+j)%8,2);
    }
    g.fillStyle='#a4b660';g.fillRect(0,h-42,w,38);
    g.fillStyle='#cc8e99';g.fillRect(w/2-2,0,4,h);
    for(let j=0;j<3;j++){
      g.fillStyle='#dbbec0';g.fillRect(537+j*155,81,134,222);
      g.fillStyle='#fffcf8';g.fillRect(541+j*155,85,126,214);
      if(j!==1)for(let k=0;k<20;k++){g.fillStyle='#817c77';g.fillRect(552+j*155,99+k*9,76+(k*7)%26,3);}
    }
  });
  const panelMat=new THREE.MeshLambertMaterial({map:notices,emissive:0x28221d,side:THREE.DoubleSide});
  function notice(room,dir){
    const {W,point,section,box}=room,s=dir<0?.139:W-.139,z=2.85;
    box('frame',s,1.62,z,.038,1.13,2.91,0x887a73);
    // 横轴取从观察者视角所见的右方，避免南北翼互为镜像。
    const o=point(s,1.62,z),inside=point(s-dir*.1,1.62,z).sub(o).normalize();
    const m=new THREE.Mesh(new THREE.PlaneGeometry(2.85,1.07),panelMat);
    m.position.copy(o).addScaledVector(inside,.021);m.rotation.y=Math.atan2(inside.x,inside.z);
    m.name='食堂每周食谱与公告栏';m.userData.noCollision=true;section.group.add(m);
  }
  // 两个角度都拍到连凳与桌面同色，搁条和方管连接到地脚。长度按通道逐跨留量。
  const stations=new Map(),tableMat=classroomKit.lit('metal',0x706e69,.302);
  function furniture(length){
    if(stations.has(length))return stations.get(length);
    const faces=new classroomKit.Faces(),box=classroomPhotoFit.prism(faces,V);
    const bright=0xdee0dd,steel=0xbabcb9,shade=0x858989,leg=length*.5-.195;
    box(0,.731,0,.731,.044,length,steel);
    box(0,.691,0,.713,.043,length-.036,shade);
    for(const s of [-1,1]){
      box(s*.36,.726,0,.019,.051,length+.003,bright);
      box(0,.718,s*(length-.008)/2,.71,.053,.021,0xa5a9a5);
      box(s*.575,.435,0,.299,.051,length-.064,steel);
      box(s*.714,.434,0,.023,.047,length-.063,bright);
      box(s*.578,.402,0,.28,.019,length-.089,shade);
      box(s*.246,.073,0,.055,.049,length-.232,0x929798);
      for(const t of [-1,1]){
        const z=t*leg,x=s*.571;
        box(s*.243,.355,z,.045,.682,.046,metal);
        box(x,.224,z,.049,.387,.051,metal);
        box(x,.033,z,.073,.058,.083,0x363839);
        box((x+s*.241)/2,.129,z,.381,.049,.047,steel);
        box(s*.245,.039,z,.073,.078,.079,edge);
      }
      box(0,.153,s*leg,.491,.054,.053,metal);
      box(0,.493,s*(leg-.043),.512,.038,.037,steel);
    }
    for(let j=-2;j<=2;j++)box(j*.09,.518,0,.022,.018,2*leg-.052,bright);
    const item={table:faces.geometry(),bounds:new THREE.BoxGeometry(1.46,.76,length+.014).translate(0,.38,0)};
    stations.set(length,item);return item;
  }
  function placeTables(room,layout,tables){
    const {section,point}=room,plan=[],instances=[];
    for(const d of layout.d)for(const s of layout.s){
      const center=point(s,.009,d);
      // 刚性桌椅保持直角，弧形一跨也不能随外墙扭斜。
      const axis=point(s,0,d+.12).sub(point(s,0,d)),a=Math.atan2(axis.x,axis.z);
      instances.push(new THREE.Matrix4().makeRotationY(a).setPosition(center));
      section.shade.patch(center,a,.926,tables.length*.636,.55);
      plan.push([center.x,center.z,a]);
    }
    const {table,bounds}=furniture(tables.length-.014);
    const mesh=new THREE.InstancedMesh(table,tableMat,instances.length);
    mesh.name='首层食堂不锈钢长桌连凳';mesh.userData.noBatch=true;mesh.userData.collisionGeometry=bounds;
    instances.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;
    section.group.add(mesh);
    return plan;
  }
  // 另一段餐厅近景可见梁间的白色三叶吊扇。叶面高于 2.8 m，不遮窗洞和灯带。
  const fanMaterial=classroomKit.lit('paint',0x737269,.49);
  const fan=(()=>{
    const shape=new classroomKit.Faces(),box=classroomPhotoFit.prism(shape,V);
    box(0,.161,0,.039,.327,.039,0xb6b4a6);
    box(0,.303,0,.138,.046,.138,0xd8dbd6);
    for(let k=0;k<3;k++){
      const a=Math.PI*2*k/3;
      box(0,.019,0,.205,.094,.206,0xd3d3c9,a);
      const axis=(r,h,width,depth,color)=>box(Math.cos(a)*r,h,-Math.sin(a)*r,width,.019,depth,color,a,.046);
      axis(.136,-.014,.136,.059,0xb4afa5);
      axis(.388,-.003,.446,.112,0xe3e1d8);
      axis(.62,-.003,.059,.094,0xdfdfd5);
    }
    return shape.geometry();
  })();
  function ceilingFans({section,W,D,H,point}){
    const mesh=new THREE.InstancedMesh(fan,fanMaterial,2);
    mesh.name='食堂梁间白色吊扇';mesh.userData.noCollision=true;
    for(const [i,v] of [D*.342,D*.68].entries()){
      const p=point(W/2,H-.332,v);
      mesh.setMatrixAt(i,new THREE.Matrix4().makeRotationY(W+.431*i).setPosition(p));
    }
    mesh.instanceMatrix.needsUpdate=true;
    section.group.add(mesh);
  }
  function servery(room,n){
    const {box,W,D,H}=room,z=D-1.93,lo=.2,hi=W-1.49,bay=(hi-lo)/n;
    // 取餐处沿外围布置连排低柜。柜台上方不设隔墙、整排竖框或落地柜，保留上悬标识和浅盘。
    const part=(x,y,w,h,depth,c,offset=0)=>box('catering',x,y,z+offset,w,h,depth,c);
    part((lo+hi)/2,.425,hi-lo,.846,.26,tile);
    part((lo+hi)*.5,2.342,hi-lo,.20,.115,0xd7d8d1);
    for(const x of [lo+.15,hi-.15])part(x,(H+2.442)/2,.027,H-2.442,.027,metal);
    part((lo+hi)*.5,.894,hi-lo+.16,.099,.76,metal,-.053);
    for(let j=0;j<n;j++){
      const x=lo+(j+.5)*bay;
      box('kitchen',x,2.342,z-.063,bay-.23,.167,.048,0x8b3835);
      box('kitchen',x,2.21,z-.063,bay-.102,.068,.103,edge);
      for(const dx of [-1,1]){
        for(const t of [.197,.576]){
          const u=x+dx*t;
          box('kitchen',u,.965,z+.07,.34,.058,.38,0x707c7e);
          box('kitchen',u,.993,z+.07,.353,.021,.399,0xc5c9c4);
          box('kitchen',u,1.006,z+.07,.297,.012,.339,0x727572);
        }
      }
    }
    for(let j=0;j<=3;j++)box('kitchen',(lo+hi)/2,.12+j*.21,z-.134,hi-lo,.008,.012,0x9e9d95);
    box('kitchen',(lo+hi)/2,.923,z-.445,hi-lo+.14,.041,.037,0x63696c);
    return {n,left:lo,right:hi,z,height:.944,openCounter:true};
  }
  function structure(room,wing,index){
    const {box,W,D,H}=room;
    // 只在建筑外侧的四个端面留墙。穿楼过道两边、楼梯前、回折处的柱跨相通。
    const left=index===0&&wing!=='round';
    const right=wing==='round'&&index===2;
    const edges=room.fullEnds=[];
    if(left)edges.push(.056);
    if(right)edges.push(W-.056);
    for(const x of edges)box('plaster',x,H/2,D/2,.112,H+.008,D,tile);
    if(!left&&!(wing==='round'&&!index)){
      // 不跨越入口净空，配餐分界只在梁底接柱。
      const z=D-1.94;
      box('plaster',.19,H/2,z,.38,H,.38,tile);
      box('trim',.19,H-.158,D/2,.39,.316,D-.19,0xe3e3dc);
      box('trim',.19,.101,z,.405,.202,.40,0x877d72);
    }
    // 南岸凸窗向湖面突出 2.64 m，保留临水两道窗肩。端部留出转身空间。
    if(wing==='south'&&index===2)
      for(const x of [.06,W-.06])box('masonry',x,H/2,1.318,.12,H,2.64,tile);
  }
  function openFront(room,slots){
    const {W,H,box,doors}=room;
    box('trim',W/2,H-.162,0,W,.324,.29,0xe0ded5);
    // 原入口记作通行测线，仍在同一个位置接入就餐区。此处没有门框、玻璃或内窗台。
    for(const slot of slots)if(slot.door)doors.push({l:slot.l,r:slot.r,z:0,open:true,openBay:true});
  }
  function floorAndLights({W,D,H,box,fullEnds}){
    box('slate',W/2,.004,D/2,W,.008,D-.16,0x99978e);
    for(let x=.61;x<W-.15;x+=.61)box('slate',x,.009,D/2,.005,.002,D-.2,0x6f6d68);
    for(let z=.61;z<D-.15;z+=.61)box('slate',W/2,.009,z,W-.2,.002,.005,0x6e6c68);
    for(const s of [W*.29,W*.71]){
      box('trim',s,H-.092,D/2,.255,.184,D-.19,0xd5d5cb);
      for(const z of [D*.22,D*.55,D*.85]){
        box('kitchen',s,H-.209,z,1.30,.065,.225,0xb8b9b9);
        for(const sign of [-1,1])box('light',s,H-.25,z+sign*.05,1.22,.029,.044,0xfffcea);
      }
    }
    for(const u of fullEnds){
      const x=u<W/2?.119:W-.119;
      for(let y=.31;y<H-.14;y+=.31)box('kitchen',x,y,D/2,.012,.007,D-.22,0xb3b2af);
      for(let z=.62;z<D-.14;z+=.62)box('kitchen',x,H/2,z,.013,H-.23,.008,0xb6b8b7);
    }
  }
  const silver=new THREE.MeshPhongMaterial({color:0xc6d0d1,shininess:77,specular:0x838b94});
  const dark=new THREE.MeshLambertMaterial({color:0x383639});
  const pipe=new THREE.CylinderGeometry(.017,.017,1,10);
  // 槽内石材使用独立纹理坐标，灰黑石英、小片浅色骨料与底层斑块的尺度分开。
  const granite=makeTex(768,192,(g,w,h)=>{
    let seed=72187;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    g.fillStyle='#625654';g.fillRect(0,0,w,h);
    const palette=['#342f32','#997967','#d2c1b6','#988078','#e7dfd4','#423c40','#514446','#b5a696'];
    for(const [count,r,alpha] of [[2100,12,.14],[31000,3.25,.38],[39000,1.32,.52]]){
      g.globalAlpha=alpha;
      for(let j=0;j<count;j++){
        const s=rand()*r+.33;
        g.fillStyle=palette[Math.floor(rand()*8)];
        g.fillRect(rand()*w,rand()*h,s,s*(.42+.84*rand()));
      }
    }
    g.globalAlpha=1;
  },[1,1]);
  const graniteMat=new THREE.MeshPhongMaterial({map:granite,side:THREE.DoubleSide,emissive:0x201b1b,
    shininess:63,specular:0x9f9b97});
  graniteMat.userData.campusSurfaceHint='polishedStone';
  silver.userData.campusSurfaceHint='metal';
  // 龙头和低位排水支管采用实物管段，不在窗洞前补高墙。
  function plumbing(room,a,b){
    const {point,box,section}=room,L=b-a,m=(a+b)/2,n=Math.max(1,Math.round(L/1.35));
    const taps=[];
    const span=(x,z)=>point(x,0,z).distanceTo(point(x,0,0));
    // 岸线有压缩。用各段局部坐标限制伸向通行侧的台深。
    const scale=.5/span(m,-.5),z=v=>scale*v;
    const basin=(k,x,y,d,w,h,depth,c)=>box(k,x,y,z(d),w,h,z(depth),c);
    const metalParts=[];
    function tube(x0,y0,d0,x1,y1,d1,r=.017){
      const p=point(x0,y0,z(d0)),q=point(x1,y1,z(d1));
      const direction=q.clone().sub(p),length=direction.length();
      const rot=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),direction.normalize());
      metalParts.push(new THREE.Matrix4().compose(p.lerp(q,.5),rot,V(r/.017,length,r/.017)));
    }
    basin('trough',m,.646,-.35,L,.107,.50,0xabaaa3);
    basin('stone',m,.715,-.35,L,.032,.466,0x514849);
    basin('trough',m,.757,-.59,L,.221,.065,0xc6c2b9);
    basin('stone',m,.865,-.59,L+.008,.029,.075,0x665d5d);
    basin('trough',m,.821,-.131,L,.412,.055,tile);
    for(const x of [a+.03,b-.03])basin('trough',x,.764,-.362,.058,.211,.48,0xb9b6ae);
    // 方砖挡水带与斑状花岗岩槽底。细节在台内，通行碰撞由槽底和外沿承担。
    for(let j=1;j<L/.57;j++)basin('kitchen',a+j*.57,.907,-.161,.007,.241,.008,0xb7b7af);
    const floor=new THREE.BufferGeometry(),positions=[],uv=[],ix=[],strips=Math.ceil(L/.32);
    for(let j=0;j<=strips;j++){
      const x=a+.038+(L-.076)*j/strips;
      for(const [d,v]of [[-.552,0],[-.161,1]]){
        positions.push(...point(x,.7317,z(d)).toArray());uv.push(j*L/strips/1.536,v);
      }
      const k=j*2;
      if(j)ix.push(k-2,k-1,k,k-1,k+1,k);
    }
    floor.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    floor.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    floor.setIndex(ix);floor.computeVertexNormals();
    const lining=new THREE.Mesh(floor,graniteMat);lining.name='南岸洗碗槽斑石衬面';
    lining.userData.noCollision=true;section.group.add(lining);
    tube(a+.13,.256,-.217,b-.13,.256,-.217,.041);
    // 窗下可见浅色通管和短阀，横向管径按方砖估算。台下横管是独立排水。
    tube(a+.069,1.098,-.18,b-.069,1.098,-.18,.022);
    for(let i=0;i<=n;i++){
      const x=a+.083+(L-.166)*i/n;
      tube(x-.025,1.098,-.18,x+.025,1.098,-.18,.032);
      basin('kitchen',x,1.067,-.157,.063,.117,.039,0x777b78);
    }
    basin('kitchen',m,.745,-.623,L,.034,.017,0xd7d2c9);
    basin('kitchen',m,.683,-.623,L,.013,.018,0x848077);
    for(let i=0;i<Math.floor(L/1.36);i++)
      basin('kitchen',a+1.36*(i+1),.766,-.624,.008,.188,.018,0x787776);
    for(let i=0;i<=n;i++){
      const x=a+.076+i*(L-.152)/n;
      if(!(i%2)||i===n)basin('trough',x,.295,-.331,.123,.602,.44,0xa29e95);
      if(i===n)break;
      const u=a+L*(i+.5)/n;
      tube(u,.81,-.184,u,1.107,-.184,.018);
      tube(u,1.097,-.184,u,1.097,-.353);
      tube(u,1.105,-.353,u,1.012,-.353,.021);
      tube(u-.031,1.13,-.19,u+.102,1.174,-.241,.012);
      tube(u+.065,1.161,-.227,u+.110,1.177,-.242,.017);
      tube(u,1.039,-.181,u,1.111,-.181,.032);
      tube(u,1.04,-.351,u,1.009,-.351,.025);
      tube(u,.968,-.184,u,.987,-.184,.031);
      tube(u,1.094,-.185,u,1.13,-.185,.015);
      tube(u,.261,-.223,u,.546,-.223,.038);
      tube(u,.54,-.215,u,.54,-.33,.038);
      tube(u,.54,-.325,u,.636,-.325,.038);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.054,.054,.005,14),dark);
      cap.position.copy(point(u,.734,z(-.325)));cap.userData.noCollision=true;
      cap.name='南岸洗碗槽排水口';section.group.add(cap);
      taps.push(point(u,1.012,z(-.353)).toArray());
    }
    const plumbing=new THREE.InstancedMesh(pipe,silver,metalParts.length);
    metalParts.forEach((mat,i)=>plumbing.setMatrixAt(i,mat));
    plumbing.name='洗碗池龙头与排水管';plumbing.userData.noCollision=true;plumbing.frustumCulled=false;section.group.add(plumbing);
    const result={a,b,depth:z(.626),height:.8795,taps,estimated:true};
    wash.push(result);return result;
  }
  function build(room,wing,index,bankWall){
    const area=layouts[wing][index],{W,doors,point}=room;
    floorAndLights(room);
    ceilingFans(room);
    const length=tableLengths[wing][index],tables={width:1.46,length,back:length*.5,height:.753};
    const plan=placeTables(room,area,tables),counter=servery(room,area.windows);
    const side=bankWall||room,door=side.doors[0];
    if(wing==='north'&&index===0||wing==='south'&&index===0)notice(room,-1);
    if(wing==='round'&&index===2)notice(room,1);
    let basin=null;
    if(area.bank)basin=area.bank<0?plumbing(room,.42,door.l-.61):plumbing(side,door.r+.66,side.W-.45);
    const spec={wing,index,counter,basin,table:tables,stations:plan.length,estimated:true};
    if(wing==='north'&&index===1||wing==='south'&&index===2||wing==='round'&&index===0){
      const u=(door.l+door.r)/2;
      starts['dining-'+wing]=[point(u,0,-.84),point(u,0,3.31)];
    }
    if(area.bank===-1)starts['dining-wash']=[point(.86,0,-1.095),point(5.36,0,-.5)];
    halls.push(spec);return {plan,spec};
  }
  return {build,starts,wash,halls,structure,openFront};
})();

// ---------- src/scene/senior-study.js ----------
/* 高三两排不同平面。A037、A039、A061 给出楼面约束。A088/A092、A098、B010/B011 和
 * 9.mp4 50.77–51.87、67.83、106.53–108.60 秒只限定构件与朝向。座数按净距推演。 */
const seniorStudy=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {desk,studyDesk,prism}=classroomPhotoFit;
  const styles=[2,3,4,5,6,7].map(k=>[studyDesk(k,false),studyDesk(k,true)]);
  const coating=classroomKit.lit('paint',0x624c39,.31);
  const bounds=new THREE.BoxGeometry(desk.width,.91,desk.back+desk.length/2)
    .translate(0,.455,(desk.back-desk.length/2)/2);
  const classes=new WeakMap();
  const sign=makeTex(1536,160,(g,w,h)=>{
    g.fillStyle='#edeae0';g.fillRect(0,0,w,h);
    g.fillStyle='#982626';g.textAlign='center';g.textBaseline='middle';g.font='bold 121px "Microsoft YaHei",sans-serif';
    g.fillText('踏实 守纪',318,88);g.fillText('勤奋 创造',1218,88);
    g.fillStyle='#b3101b';g.fillRect(665,19,206,132);
    g.fillStyle='#edc949';
    function star(x,y,r,angle){
      g.beginPath();
      for(let i=0;i<10;i++){
        const t=angle+i*Math.PI/5,u=r*(i%2?.382:1);
        g[i?'lineTo':'moveTo'](x+u*Math.cos(t),y+u*Math.sin(t));
      }
      g.closePath();g.fill();
    }
    star(699,52,19.8,-Math.PI/2);
    for(const [x,y]of [[733,26],[746,39],[746,59],[733,78]])star(x,y,6.6,Math.atan2(52-y,699-x));
  });
  const signPaint=new THREE.MeshLambertMaterial({map:sign,emissive:0x393631,side:THREE.DoubleSide});
  const arrays={
    front:{pitch:.867,first:2.27,back:1.236,frontSill:.894,lectern:[1.57,.66,1.018],board:5.29},
    middle:{pitch:.881,first:2.28,back:1.40,frontSill:.887,lectern:[1.46,.635,.988],board:5.12}
  };
  // 侧墙、门窗沿用楼板曲线，桌、椅和一体机用正交坐标。d 是到廊墙的实际垂距。
  function measured(room){
    const {point,D,W,H,seed,section}=room;
    const depth=s=>point(s,0,0).distanceTo(point(s,0,D));
    const at=(s,y,d)=>point(s,y,d*D/depth(s));
    const local=classroomKit.room(section,at,W,D,H,seed,false);
    return {...local,depth};
  }
  function end(room,kind,p){
    const {point,section,W,H,box,depth,seed}=room;
    const L=depth(0),L2=depth(W);
    const d=Math.min(L/2+.08,6.71),w=Math.min(p.board,L-1.25);
    const frame=0x383b3b,green=0x143832,steel=0xbdbeb8,screen=w*.455;
    const h=1.327,top=2.413;
    box('frame',.113,top-h/2,d,.047,h+.079,w+.094,frame);
    box('board',.146,top-h/2,d,.041,h,w,green);
    box('frame',.18,top-h/2,d,.061,h+.024,screen+.117,0x191c20);
    box('board',.215,top-h/2,d,.028,h-.064,screen,0x262a2f);
    box('trim',.232,top-h+.019,d+.06,.008,.012,.086,0xaeb2af);
    for(const side of [-1,1]){
      const c=d+side*(w+screen)*.25;
      box('board',.186,top-h/2,c,.039,h-.008,(w-screen)*.5-.09,0x1a2929);
      box('frame',.221,top-h/2,d+side*(screen*.5+.07),.025,h,.027,frame);
      for(let i=0;i<6;i++){
        const span=.12+.043*((seed+3*i)%7);
        box('trim',.207,2.198-.115*i,c-.17,.002,.012,span,0x9caaa1);
        if(i%3!==0)box('trim',.208,2.20-.115*i,c+.17,.002,.009,span*.6,0x96a194);
      }
    }
    box('frame',.202,1.038,d,.186,.051,w+.128,steel);
    box('trim',.235,1.096,d-.646,.085,.065,.174,0x5c665a);
    for(let i=0;i<3;i++)box('trim',.245,1.078,d+.1*i,.011,.015,.068,0xfffae1);
    // A092 墙上红字与旗帜。用独立面板，不把教室照片贴在正面。
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(w*.972,.535),signPaint);
    const n=point(.10,0,0).sub(point(0,0,0));
    panel.name='高三教室黑板上方校训与红旗';panel.position.copy(point(.101,2.734,d));
    panel.rotation.y=Math.atan2(n.x,n.z);panel.userData.noCollision=true;section.group.add(panel);
    const clockPos=d+(kind==='front'?1:-1)*w*.29;
    box('frame',.128,2.703,clockPos,.061,.303,.285,0x656566);
    box('trim',.166,2.703,clockPos,.017,.274,.26,0xf7f3e8);
    box('trim',.179,2.758,clockPos,.012,.108,.013,0x414446);
    box('trim',.181,2.702,clockPos+.035,.013,.014,.071,0x4a4b4c);
    // 地坪平接，讲桌正对座列。窄跨缩进并留一侧入口。
    const [width,len,height]=p.lectern,x=W<5?.873:1.045;
    box('wood',x,.068,d,len-.075,.122,width-.034,0x784c2d);
    for(const side of [-1,1]){
      box('wood',x,height/2,d+side*(width/2-.065),len-.105,height-.047,.067,0xb16e34);
      box('trim',x,height-.224,d+side*(width*.5-.021),len-.202,.023,.031,0x825031);
    }
    box('wood',x-.217,height*.49,d,.065,height-.11,width-.181,0xa8612f);
    box('wood',x,height-.024,d,len,.048,width,0xcf9254);
    box('wood',x,height-.201,d,len-.145,.051,width-.205,0xa76434);
    box('trim',x,height+.018,d-.276,.303,.036,.433,0xe5e0d4);
    box('trim',x,height+.042,d-.277,.311,.012,.441,0x465c78);
    section.shade.patch(point(x,.001,d),panel.rotation.y,.96,.53,.51);
    // A098 的后墙绿板与低柜，最窄处亦不超出外窗。
    const back=Math.min(L2-1.72,3.86);
    box('frame',W-.119,1.75,L2/2,.051,1.42,back+.09,steel);
    box('board',W-.152,1.75,L2/2,.02,1.339,back,0x235849);
    box('frame',W-.173,1.055,L2/2,.106,.036,back+.074,steel);
    for(const x of [.099,W-.099])box('trim',x,.071,depth(x)/2,.023,.142,depth(x)-.18,0x848985);
    return {board:{width:w,height:h,d,top,screen},lectern:{x,d,width,length:len,height,platform:0}};
  }
  function ceiling(room,kind){
    const {H,W,box,section,point,depth,seed}=room;
    const beam=0xe6e6df,steel=0x9d9f9b;
    for(const s of W<6?[W*.5]:[W*.34,W*.68])
      box('trim',s,H-.119,depth(s)/2,.222,.235,depth(s)-.27,beam);
    const cols=kind==='front'&&room.D>9.6?4:3;
    const fan=prism(section.buffer('trim'),V);
    for(const u of W<6?[.206,.781]:[.175,.522,.857]){
      const s=W*u,D=depth(s);
      for(let j=0;j<cols;j++){
        const d=D*(j+.59)/(cols+.16);
        // 吊装长灯板与两条灯管
        for(const t of [-1,1])box('trim',s,H-.13,d+.466*t,.014,.245,.014,steel);
        box('trim',s,H-.243,d,.226,.046,1.235,0xc2c6c4);
        box('light',s,H-.272,d,.202,.021,1.20,0xfffdf5);
      }
    }
    // 小型吊扇，叶片和防护圈共用同一楼层的顶点缓冲。
    const y=H-.442;
    for(const u of W<6?[.474]:[.307,.738]){
      const s=W*u;
      for(let n=1;n<cols;n++){
        const d=depth(s)*n/cols,c=point(s,y,d);
        box('trim',s,H-.184,d,.029,.369,.029,steel);
        box('trim',s,y+.068,d,.13,.129,.131,0x777975);
        for(let j=0;j<3;j++){
          const a=j*Math.PI*2/3+n+seed;
          fan(c.x+.097*Math.cos(a),c.y,c.z-.097*Math.sin(a),.164,.018,.066,0x78868b,a);
        }
        for(let j=0;j<12;j++){
          const a=2*Math.PI*j/12;
          fan(c.x+.198*Math.sin(a),c.y-.013,c.z+.198*Math.cos(a),.109,.012,.013,0x858984,a);
        }
        for(let k=0;k<4;k++)fan(c.x,c.y-.051,c.z,.382,.007,.007,steel,k*Math.PI/4);
        box('trim',s,y-.057,d,.076,.026,.077,0x909387);
      }
    }
  }
  function seats(room,kind,p){
    const {W,depth,point,section,seed}=room;
    if(!classes.has(section))classes.set(section,styles.map(()=>[]));
    const buckets=classes.get(section);
    const rows=[],plan=[],middle=kind==='middle',small=W<5.4;
    const first=small?2.10:p.first,last=W-p.back;
    const count=middle?7:Math.max(2,Math.min(8,1+Math.floor((last-first)/p.pitch+.21)));
    const along=point(.2,0,0).sub(point(0,0,0)),theta=Math.atan2(along.x,along.z);
    for(let r=0;r<count;r++){
      const s=THREE.MathUtils.lerp(first,last,r/(count-1)),row=[];
      const L=Math.min(depth(s-.23),depth(s+desk.back),depth(s));
      const cols=middle?8:L>=10.57?10:L>=7.83?8:6;
      const spacing=middle?.665:.678,aisle=middle?.785:cols===10?1.056:.889;
      const sideGap=cols===10?.58:0;
      const total=(cols-1)*spacing+desk.width+aisle+sideGap*2;
      const start=middle?1.197:Math.max(1.156,(L-total)*.5+.129);
      for(let j=0;j<cols;j++){
        const k=13*j+23*r+seed;
        const d=start+desk.width*.5+j*spacing+(j>=cols/2?aisle:0)
          +(cols===10?(j>=3?sideGap:0)+(j>=7?sideGap:0):0);
        const c=point(s+.006*Math.cos(k*.83),.002,d+.008*Math.sin(k*1.4));
        const a=theta+.009*Math.cos(k*1.67);
        const m=new THREE.Matrix4().makeRotationY(a).setPosition(c);
        const style=(k+Math.floor(k*.14))%styles.length;
        buckets[style].push(m);row.push([s,d,a,style+2]);plan.push([c.x,c.z,a]);
        section.shade.patch(V(0,0,.154).applyMatrix4(m),a,.407,.667,.415);
        section.shade.patch(V(0,0,.391).applyMatrix4(m),a,.308,.332,.233);
      }
      rows.push(row);
    }
    return {plan,rows,pitch:(last-first)/(count-1),desk};
  }
  function finish(section){
    const buckets=classes.get(section);
    if(!buckets)return;
    buckets.forEach((instances,k)=>classroomKit.deskBatch(section.group,instances,styles[k][0],styles[k][1],
      bounds,'高三独立桌椅与教材',coating));
    classes.delete(section);
  }
  function build(room,kind){
    const local=measured(room),spec=arrays[kind];
    const furniture=end(local,kind,spec);ceiling(local,kind);
    const {plan,...layout}=seats(local,kind,spec);
    return {plan,spec:{...furniture,...layout,wallDepths:[local.depth(0),room.D,local.depth(room.W)],estimated:true}};
  }
  return {build,finish,arrays};
})();

// ---------- src/scene/classroom-layout.js ----------
/* 临廊教室。开窗与门的组合参照 1.mp4 00:50、高二照片 14/20/21 和
 * 3.mp4 00:08–16。高三和高二一层另按院内证据布置，未拍全的室内按当地墙距推演。
 * 所有测点和步行起点与网格用同一变换，不把照片当作窗后背景。
 */
function seniorFrontBays(){
  return [-40.5,-31.95,-23.4,-12.6,-4,4.7,13.40,18.5,28.35,38.45,50];
}
function seniorReadingSeats(){
  const edges=seniorFrontBays(),centers=[];
  for(let i=3;i<edges.length-1;i++){
    if(i===6)continue; // 办公室门前已有书桌
    const a=edges[i],b=edges[i+1];
    for(const k of [.328,.672]){
      const x=a+(b-a)*k;
      if(x>=-6&&x<41)centers.push(x);
    }
  }
  return centers;
}

const classroomLayout=(()=>{
  const rooms=[],starts={},wings={};
  // 既有开间的装饰种子独立于增删的食堂分区，避免调整天台后连带打乱其他楼的桌架与帘布。
  let preservedSlotOffset=0;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const lerp=THREE.MathUtils.lerp;
  const fractions=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));
  const frontPoint=(x,d)=>juniorWorldPoint(x,0,JUNIOR_SCHOOL.wallZ-d);
  const senior=(x,z)=>seniorWorldPoint(x,0,z);
  const lake=(x,z)=>{const [a,b]=eastCourtPlanPoint(x,z);return V(a,0,b);};
  function wing(id,name){
    const group=new THREE.Group();group.name=name;scene.add(group);
    const stats={floors:0,bays:0,rooms:0,physicalWindowOpenings:true,physicalDoorOpenings:true,doorsOpenInward:true};
    group.userData.classroomRebuild=stats;
    return wings[id]={id,group,stats};
  }
  function section(wing,level){
    wing.stats.floors=Math.max(wing.stats.floors,level);
    const dining=level===1&&['north','south','round','shore'].includes(wing.id);
    const name=dining?'高二首层食堂 · '+({north:'北厅',south:'南厅',round:'弧形东厅',shore:'沿湖窗带'})[wing.id]
      :wing.group.name+' · '+level+' 层';
    const batch=classroomKit.section(wing.group,name);
    if(dining){
      // 首层在清单、运行时和导出网格上都区分餐厅与楼上教室。
      batch.group.userData.use='dining';
      const complete=batch.finish;
      batch.finish=()=>{
        complete();
        for(const o of batch.group.children){
          o.name=o.name.replace('教室家具','餐桌').replace('教室','食堂').replace('到顶隔墙','外侧墙和承重柱').replace('与教具','及踢脚');
          if(o.userData.classroomPart)o.userData.diningPart=o.userData.classroomPart;
        }
      };
    }
    return Object.assign(batch,{wing,level,bays:0});
  }
  function standardSlots(W,{first,last,single=false,windowCount=2,doorWidth=1.02,reverse=false}={}){
    const w=Math.min(doorWidth,W*.205);
    const a=first??(.25+w/2),b=last??(W-.25-w/2);
    const slots=[];
    if(!reverse||!single)slots.push({door:true,l:a-w/2,r:a+w/2,open:true});
    const start=single&&reverse?.24:a+w/2+.26;
    const end=single&&!reverse?W-.24:b-w/2-.26;
    const n=end-start<2.4?1:windowCount;
    const gap=n===1?0:Math.min(.54,(end-start)*.085);
    const win=(end-start-gap*(n-1))/n;
    for(let i=0;i<n;i++){
      const l=start+i*(win+gap);slots.push({l,r:l+win});
    }
    if(!single||reverse)slots.push({door:true,l:b-w/2,r:b+w/2,open:true,right:true});
    return slots;
  }
  function rearSlots(W,count){
    const pitch=W/count;
    return Array.from({length:count},(_,i)=>({l:(i+.14)*pitch,r:(i+.86)*pitch}));
  }
  function furniture(room,options){
    const {point,box,W,D,H,seed,section}=room;
    const paint=0xe3e1d5,trim=0xc2c6bc,oak=0xab7546;
    // 两端留门道。长边第一道隔墙装黑板，在廊下斜看时可同时看到讲台、桌列和远窗。
    const centerD=D*.5,boardWidth=Math.min(D-1.24,4.38),boardY=1.685;
    box('frame',.126,boardY,centerD,.082,1.41,boardWidth+.105,trim);
    box('board',.179,boardY,centerD,.047,1.326,boardWidth,0x244d42);
    for(const k of [-1,1])box('frame',.207,boardY,centerD+k*boardWidth*.304,.024,1.34,.029,trim);
    box('trim',.229,.98,centerD,.151,.042,boardWidth+.12,trim);
    box('trim',.245,1.035,centerD-.37,.074,.077,.166,0x3b403e);
    for(let i=0;i<3;i++)box('trim',.239+i*.012,1.008,centerD+.13*i,.009,.012,.073,0xf7f2e4);
    // 上下两根照明吊杆和黑板灯。
    for(const k of [-1,1])box('trim',.61,H-.18,centerD+k*.75,.019,.36,.021,trim);
    box('trim',.61,H-.36,centerD,.15,.09,2.08,paint);
    box('light',.568,H-.41,centerD,.086,.032,1.97,0xfffae7);
    const lectern=Math.min(1.54,D*.29),teacherX=W>5.5?1.18:.95;
    const normal=point(teacherX,0,centerD+.1).sub(point(teacherX,0,centerD));
    section.shade.patch(point(teacherX,0,centerD),Math.atan2(normal.x,normal.z),.475,.5*lectern+.24,.58);
    box('wood',teacherX,.456,centerD,.48,.882,lectern-.09,oak);
    box('trim',teacherX,.065,centerD,.51,.117,lectern-.035,0x745339);
    box('wood',teacherX,.923,centerD,.66,.071,lectern+.034,0xc58b50);
    box('trim',teacherX+.25,.521,centerD,.023,.53,lectern-.272,0xbc864f);
    box('trim',teacherX,.984,centerD-.17,.29,.051,.371,0xf2eddf);
    box('trim',teacherX,1.015,centerD-.17,.291,.011,.373,0x497489);
    const usable=D-(options.wideAisle?3.16:2.48);
    const columns=Math.min(6,Math.max(1,Math.floor((usable+.4)/1.62)));
    let rows=Math.max(1,Math.min(8,1+Math.floor((W-3.64)/1.04)));
    const first=Math.min(2.38,W*.53),last=W-(options.endAisle||1.32);
    const pitch=columns===1?0:(usable-1.218)/(columns-1);
    // 回折楼收窄，按各列首末两张桌的实际间距排座，不能简单套用临廊一侧的总宽。
    function rowClearance(count){
      let gap=Infinity;
      for(let i=0;i<columns;i++){
        const z=centerD+(i-(columns-1)/2)*pitch;
        let prev=point(first,0,z);
        for(let j=1;j<count;j++){
          const p=point(lerp(first,last,j/(count-1)),0,z);
          gap=Math.min(gap,p.distanceTo(prev));
          prev=p;
        }
      }
      return gap;
    }
    while(rows>1&&rowClearance(rows)<1.025)rows--;
    const plan=[];
    for(let r=0;r<rows;r++){
      const u=rows>1?lerp(first,last,r/(rows-1)):W*.6;
      for(let c=0;c<columns;c++){
        const k=seed*29+c*41+r*31;
        const d=centerD+(c-(columns-1)/2)*pitch+.025*Math.sin(k);
        const p=point(u+.018*Math.cos(k),.002,d);
        const axis=point(u+.1,0,d).sub(point(u,0,d));
        const yaw=.02*Math.sin(k*4);
        section.addDesk(p,axis,(k+Math.floor(k/5))%4,yaw);
        plan.push([p.x,p.z,Math.atan2(axis.x,axis.z)+yaw]);
      }
    }
    // 远端隔墙上留公告板和低书架，白色墙面留出足够面积辨别相邻教室边界。
    const board=Math.min(3.25,D-.94);
    box('frame',W-.114,1.81,centerD,.041,1.256,board+.051,0xaea685);
    box('trim',W-.142,1.81,centerD,.023,1.19,board,seed%2?0x557577:0x957551);
    for(let i=0;i<6;i++){
      const z=centerD+board*((i%3)-1)*.267,y=1.55+.505*Math.floor(i/3)+.03*Math.cos(i+seed);
      box('trim',W-.158,y,z,.013,.36,board*.185,[0xf6efda,0xc5dfe0,0xecd0b0][(seed+i)%3]);
      box('trim',W-.167,y+.10,z,.008,.029,board*.118,0x817b6d);
      for(let k=0;k<5;k++){
        const w=board*(.11+.014*((i+k+seed)%4));
        box('trim',W-.167,y+.042-.037*k,z+(board*.144-w)/2,.008,.008,w,0x948f80);
      }
    }
    for(const y of [.08,.421,.76])box('wood',W-.257,y,centerD,.345,.047,board,0xae845b);
    box('wood',W-.252,.032,centerD,.278,.064,board-.062,0x826442);
    for(let i=0;i<=4;i++)box('wood',W-.257,.421,centerD+board*(i/4-.5),.345,.702,.036,oak);
    for(let i=0;i<16;i++){
      const h=.164+.022*((seed+i)%5);
      const d=centerD+board*(Math.floor(i/4)/4-.469)+.083*(i%4);
      box('trim',W-.24,.446+h/2,d,.244,h,.079,[0x5a8083,0xcac8b8,0x835a36,0x97483f][i%4]);
    }
    for(const u of [.107,W-.107])box('trim',u,.07,D/2,.03,.143,D-.2,0x86867d);
    // 与窗轴垂直的下挂梁及灯管，天花底面来自实际上一层结构板。
    const beams=W>8.6?[W*.36,W*.72]:[W*.5];
    for(const u of beams)box('trim',u,H-.104,D/2,.225,.221,D-.18,paint);
    const bands=D>10?4:D>6?3:2;
    for(let i=0;i<bands;i++){
      const z=D*(i+.5)/bands;
      for(const q of (W>6?[.23,.82]:[.50])){
        const x=W*q;
        for(const dx of [-.486,.486])box('trim',x+dx,H-.132,z,.018,.264,.018,0x9a9e94);
        box('trim',x,H-.26,z,1.26,.075,.201,0xccd1c9);
        for(const dz of [-.053,.053])box('light',x,H-.304,z+dz,1.19,.035,.033,0xfff8de);
      }
    }
    return plan;
  }

  // 采用实长建立分间坐标。转折楼体的前后窗墙分别取样，中间楼板按两条边线内插。
  // 对南楼只在原始平面里内插，再做内湖变换，避免东端隔墙偏离板边。
  function cell(batch,floor,clearH,map,opts={}){
    const W=map(0,0).distanceTo(map(1,0));
    const shellDepth=map(.5,0).distanceTo(map(.5,1));
    const D=opts.photoFit?classroomPhotoFit.depth:shellDepth;
    const point=(s,y,d)=>map(s/W,d/shellDepth).setY(floor+y);
    const parts=opts.photoFit?classroomPhotoFit.section(batch):batch;
    const room=classroomKit.room(parts,point,W,D,clearH,rooms.length+1+preservedSlotOffset,opts.curved);
    const {box,facade}=room;
    // 每个半墙厚均落在本开间一侧，前后端插入窗台墙，隔墙不跨越相邻窗洞。
    const dining=batch.group.userData.use==='dining';
    if(dining)diningHall.structure(room,batch.wing.id,batch.bays);
    else for(const u of [.044,W-.044])box('plaster',u,clearH/2,shellDepth/2,.088,clearH+.014,shellDepth,0xe7e4da);
    if(opts.office){
      // 办公室门窗、书柜和地面由 3.mp4 近景单独生成。此处只续上背面的弧形外墙。
      facade(false,rearSlots(W,1));return;
    }
    if(dining)opts={...opts,bare:true,shutter:true};
    const openings=opts.slots?opts.slots(W):standardSlots(W,{single:W<6.3,...opts});
    if(dining){
      // 门洞往窗间方向放宽，保持外侧原有柱脚与门口轴线可达。
      for(const [i,o]of openings.entries()){
        if(!o.door)continue;
        const step=opts.lakeside?.49:Math.min(.86,W*.075);
        if(i===0){o.r+=step;openings[1].l=Math.max(openings[1].l,o.r+.16);}
        else{o.l-=step;openings[i-1].r=Math.min(openings[i-1].r,o.l-.16);}
      }
    }
    // 内廊与用餐区共用一个大开间。首层保留真正的沿湖玻璃外墙，避免再套一层教室门窗。
    if(dining&&!opts.lakeside)diningHall.openFront(room,openings);
    else facade(true,openings,opts);
    const seniorRow=['front','middle'].includes(batch.wing.id);
    if(!opts.photoFit)facade(false,opts.blank?[]:rearSlots(W,opts.rearCount||Math.max(1,Math.round(W/3.91))),
      {head:Math.min(2.82,clearH-.33),sill:.905,transom:.42,bare:dining,...opts.rearOptions});
    const photoFit=opts.photoFit?classroomPhotoFit.build(room,shellDepth):null;
    if(photoFit)parts.finish();
    const hall=dining?diningHall.build(room,batch.wing.id,batch.bays,opts.bankWall):null;
    const study=seniorRow?seniorStudy.build(room,batch.wing.id):null;
    const plan=photoFit?.plan||hall?.plan||study?.plan||furniture(room,opts);
    const front=room.windows.filter(w=>w.front);
    const record={id:batch.wing.id,level:batch.level,index:batch.bays++,point,W,D,H:clearH,floor,
      windows:front,rear:room.windows.filter(w=>!w.front),doors:room.doors,pairs:photoFit||hall||study?0:plan.length,plan};
    if(hall){record.use='dining';record.dining=hall.spec;}
    if(study){record.seniorFit=study.spec;record.singles=plan.length;}
    if(photoFit){
      const {plan:_,...measurements}=photoFit;
      record.photoFit=measurements;
      record.singles=plan.length;
    }
    rooms.push(record);
    const st=batch.wing.stats;st.rooms++;st.bays=Math.max(st.bays,batch.bays);
    return record;
  }
  function position(name,room,windowIndex=0,setback=1.12,angle=.24){
    const {windows,point}=room,win=windows[windowIndex];
    const u=lerp(win.l,win.r,.393);
    const p=point(u,0,0),axis=point(u+.01,0,0).sub(p).normalize();
    const normal=V(-axis.z,0,axis.x);
    if(normal.dot(point(u,0,.5).sub(p))<0)normal.negate();
    const origin=p.clone().addScaledVector(normal,-setback).addScaledVector(axis,setback*angle);
    const aim=p.clone().addScaledVector(normal,3.8).addScaledVector(axis,-3.8*angle);
    starts[name]=[origin,aim];
    room.start=name;
  }

  // 高一。实拍可数二十跨外廊，西侧题字墙后的梯间单独保留。
  const J=JUNIOR_SCHOOL,junior=wing('junior','高一楼六层临廊教室');
  const jEdges=fractions(-26,J.x1,8);
  for(let f=0;f<J.floors;f++){
    const batch=section(junior,f+1);
    for(let i=0;i<jEdges.length-1;i++){
      const a=jEdges[i],b=jEdges[i+1];
      const room=cell(batch,J.base+f*J.floorH,J.floorH-.2,
        (t,d)=>frontPoint(lerp(a,b,t),(J.wallZ-J.backZ)*d),
        {head:2.94,sill:.915,oak:0x627367,rearCount:i%4===0?2:3,wideAisle:true});
      if(f===0&&i===1)position('class-junior',room,1,1.01,.24);
    }
    batch.finish();
  }

  // 高三。首层全架空。前楼外窗跟随实拍弧墙，中楼两面均临走廊。
  const S=SENIOR_SCHOOL,front=wing('front','高三前排临院教室'),middle=wing('middle','高三中排双面走廊教室');
  const frontBays=seniorFrontBays(),midBays=fractions(-49.5,48,10);
  function curve(x){
    const pts=SENIOR_FRONT_WALL.points;
    const t=THREE.MathUtils.clamp((x-S.westX)/(S.eastX-S.westX)*(pts.length-1),0,pts.length-1);
    const i=Math.min(pts.length-2,Math.floor(t));
    return lerp(pts[i][1],pts[i+1][1],t-i);
  }
  for(let f=0;f<S.floors-1;f++){
    const y=5.05+S.floorH*f,h=S.floorH-.2;
    const A=section(front,f+2),B=section(middle,f+2);
    for(let i=0;i<frontBays.length-1;i++){
      const a=frontBays[i],b=frontBays[i+1];
      const room=cell(A,y,h,(t,d)=>{
        const x=lerp(a,b,t);return senior(x,lerp(-1.8,curve(x)+.084,d));
      },{head:2.714,sill:seniorStudy.arrays.front.frontSill,curved:b>-4,transom:.406,office:i===6&&!f,
        frameColor:0xe2e6e4,curtain:0xb6b7a8,
        rearOptions:{sill:.872,head:2.806,transom:.458,cols:i===6?4:6,curtain:0xcebda9,frameColor:0xe0e3e0},
        blank:i===2,oak:0x6b786f,rearCount:i===6?1:2});
      if(!f&&i===5)position('class-senior',room,0,1.58,.325);
    }
    if(f>=3)preservedSlotOffset++; // 西端天台替换的原中排开间
    for(let i=f>=3?1:0;i<midBays.length-1;i++){
      const a=midBays[i],b=midBays[i+1];
      const room=cell(B,y,h,(t,d)=>senior(lerp(a,b,t),lerp(23.2,30.85,d)),
        {head:2.714,sill:seniorStudy.arrays.middle.frontSill,transom:.403,oak:0x745041,rearCount:i%3===1?3:2,
          frameColor:0xdde3e2,curtain:0x9caa94,
          rearOptions:{sill:.932,head:2.742,transom:.416,cols:4,frameColor:0xd1d8d9,curtain:0xb2b098}});
      if(f===1&&i===6)position('class-middle',room,1,1.135,.37);
    }
    // 东侧连接翼的边缘退入中排，不让中排最后一跨的桌椅扎进连接翼。
    const end=classroomKit.room(B,(s,v,d)=>senior(48+s/.9,23.2+d).setY(y+v),5.4,5.2,h,3);
    end.facade(true,rearSlots(5.4,2));
    end.box('plaster',5.325,h/2,2.6,.15,h,5.2,0xeae7db);
    seniorStudy.finish(A);seniorStudy.finish(B);
    A.finish();B.finish();
  }

  // 两组窗共用一间房。保留已有的门口落点，特别是北楼 81.96 和南楼 80.66。
  const E=EAST_SCHOOL,north=wing('north','高二北楼首层食堂及楼上教室');
  const south=wing('south','高二南楼首层食堂及楼上教室');
  const eastY=f=>E.baseY+.02+E.floorH*f;
  const eastRow=(a,b,z0,z1)=>(t,d)=>lake(lerp(a,b,t),lerp(z0,z1,d));
  const eHead=2.956;
  for(let f=0;f<E.floors;f++){
    // 靠山一跨在二、三层延伸到山墙，四、五层只退让单跑和侧通道。
    const last=f===0?103.12:(f<3?104.88:101.91);
    const batch=section(north,f+1),edges=[73.1,81.3,89.5,96.2,last];
    for(let i=0;i<edges.length-1;i++){
      const a=edges[i],b=edges[i+1];
      const room=cell(batch,eastY(f),3.36,eastRow(a,b,42.8,33.30),{
        photoFit:f===1&&i===1,endAisle:i===3&&f?1.965:undefined,
        // 旧林端折返梯取消后，首层延续餐厅，端部保留通往短桥下方的走道。
        slots:!f&&i===3?W=>[{l:.27,r:2.86},{l:3.12,r:5.86},
          {l:W-2.5,r:W-.41,door:true,right:true,open:true}]:i===0&&f===2?W=>[{l:3.54,r:5.98},{l:6.31,r:W-1.55},
          {door:true,l:W-1.29,r:W-.27,open:true,right:true}]:undefined,
        first:lake(a,42.8).distanceTo(lake(a+.66,42.8)),head:eHead,oak:0x765040,rearCount:3});
      if(i===3)preservedSlotOffset--; // 新增一跨不改变其余教室已有的家具序位
      if(f===1&&i===1)position('class-north',room,0,.99,.22);
    }
    batch.finish();
  }
  for(let f=0;f<E.southFloors;f++){
    const batch=section(south,f+1),y=eastY(f);
    cell(batch,y,3.36,eastRow(eastMarked.head.west,f?71.80:69.26,77.20,86.70),{head:eHead,oak:0x704131});
    // 首层窗房前伸到湖边，两个入口之间的南北通道留空。
    const edges=f?[71.8,80,88.2,96.2]:[71.8,78,85.9,88.1,96.2];
    for(let i=0;i<edges.length-1;i++){
      const beyond=f&&i===2;
      const a=beyond?eastMarked.head.beyond:edges[i],b=beyond?eastMarked.head.classEnd:edges[i+1],lakeside=!f&&(i===1||i===3);
      if(!f&&i===2){
        // 两段湖岸窗之间是可通行的侧跨，去掉旧小教室的门扇及班牌。
        const length=lake(a,77.2).distanceTo(lake(b,77.2));
        const side=classroomKit.room(batch,(s,v,d)=>lake(lerp(a,b,s/length),77.2+d/.8).setY(y+v),
          length,7.60,3.36,17,true);
        side.box('masonry',length*.5,3.08,0,length,.56,.24,0xebe7dc);
        side.facade(false,rearSlots(side.W,1),{bare:true});
        side.box('slate',length/2,.004,3.8,length,.008,7.6,0x717273);
        continue;
      }
      const face=lakeside?73.9:77.2,options={curved:b>87,head:eHead,oak:0x704131,rearCount:3};
      if(lakeside){
        // 连续长窗之间保留原墙垛，门设在两段窗的内端。
        options.sill=.78;options.bare=true;options.lakeside=true;
        options.slots=W=>{
          const slots=[];
          for(let k=0;k<4;k++){
            const isDoor=k===(i===1?3:0);
            const x=W*k/4;
            if(isDoor){
              // 空出首层柱脚，不能把门开在沿湖白柱后。
              const d=x+(i===1?W/4-2.12:1.48);
              slots.push({door:true,l:d,r:d+1.05,open:true,right:i===1});
            }else slots.push({l:x+.115,r:x+W/4-.115});
          }
          return slots;
        };
      }else if(!f){
        // 首层西侧跨过平面变换的折点 x=76。门心沿原墙的参数插值，
        // 不能用变形后两个端点之间的距离代替原分段坐标。
        options.last=lake(a,face).distanceTo(lake(b,face))*(76.56-a)/(b-a);
        options.wideAisle=true;
        options.endAisle=2.36;
      }
      else options.first=f===1&&i===2?1.845:lake(a,face).distanceTo(lake(a+.66,face));
      if(!f&&i===3){
        // 原有临水窗带、洗碗池和门心不动。后面转入折角楼梯旁的就餐区。
        const map=eastRow(a,b,face,86.70),w=map(0,0).distanceTo(map(1,0)),d=map(.5,0).distanceTo(map(.5,1));
        const shore=classroomKit.room(batch,(s,v,r)=>map(s/w,r/d).setY(y+v),w,d,3.36,18,true);
        const slots=options.slots(w);
        slots[0].r+=.49;slots[1].l=Math.max(slots[1].l,slots[0].r+.16);
        shore.facade(true,slots,{...options,shutter:true});
        cell(batch,y,3.36,eastRow(eastMarked.head.beyond,eastMarked.head.classEnd,77.20,86.70),
          {head:eHead,curved:true,bankWall:shore,rearCount:3,
            slots:w=>[{l:.18,r:3.03},{l:3.28,r:w-3.21},{l:w-2.81,r:w-.24,door:true,open:true}]});
        continue;
      }
      const room=cell(batch,y,3.36,eastRow(a,b,face,86.70),options);
      if(f===2&&i===1)position('class-south',room,0,.98,.29);
    }
    batch.finish();
  }


  // 高二临湖首层的铝窗是走廊外沿的一道独立窗，背后保留人行净宽。
  function ribbon(batch,a,b,inside,widthY,base,sill,n){
    const len=a.distanceTo(b),axis=b.clone().sub(a).normalize();
    const point=(x,y,z)=>a.clone().addScaledVector(axis,x).addScaledVector(inside,z).setY(base+y);
    const unit=classroomKit.room(batch,point,len,1,widthY,0);
    unit.facade(true,fractions(0,len,n).slice(0,n).map(x=>({l:x+.068,r:x+len/n-.068})),
      {head:widthY-.205,sill,bare:true,transom:.46});
  }
  const lakeBand=section(wing('shore','高二首层临湖独立窗带'),1);
  ribbon(lakeBand,lake(73.36,45.16),lake(100.62,45.16),V(0,0,-1),3.36,3.64,.61,9);
  // 首层移除内隔断后，沿校外一侧的墙线补齐端窗。折角只在真正的建筑外缘设置窗台。
  ribbon(lakeBand,lake(103.10,33.30),lake(105,33.30),V(0,0,1),3.36,3.64,.91,1);
  ribbon(lakeBand,lake(91.93,86.69),lake(88.08,86.69),V(0,0,-1),3.36,3.64,.91,1);
  ribbon(lakeBand,lake(103.64,86.69),lake(99.86,86.69),V(0,0,-1),3.36,3.64,.91,1);
  ribbon(lakeBand,lake(110.00,51.60),lake(116.13,51.60),V(0,0,1),3.36,3.62,.91,2);
  // 最东一段临水长窗保留，内侧留通往东厅的步道。
  ribbon(lakeBand,lake(96.2,73.9),lake(100.80,73.9),V(0,0,1),3.36,3.64,.78,2);
  const glassStart=lake(101.43,51.78),glassCorner=lake(97.56,65.95);
  const lakeAxis=glassCorner.clone().sub(glassStart).normalize();
  ribbon(lakeBand,glassStart,glassCorner,V(lakeAxis.z,0,-lakeAxis.x),3.14,3.64,.94,5);
  lakeBand.finish();

  // 东端有两道窗墙，斜墙与圆头教室之间保留从短桥向南的走廊。
  const turn=wing('terrace','高二二层露台教室'),round=wing('round','高二东端弧形首层食堂与楼上教室');
  const eastEnd=z=>116.1+5.7*Math.sqrt(Math.max(0,1-((z-69.2)/17.6)**2));
  for(let f=0;f<5;f++){
    const y=f?eastY(f)-.02:3.62;
    // 二楼窗边和座椅见露台照片。三至五楼同一开间通向短桥端折返梯。
    if(f===1){
      const batch=section(turn,f+1);
      const room=cell(batch,y,3.36,(t,d)=>{
        const z=lerp(58.35,70.56,t);
        return lake(lerp(103.76,101.31,t),z).lerp(lake(105.54,z),d);
      },{head:2.984,sill:1.056,curved:true,single:true,reverse:true,oak:0x5c3628,rearCount:2,
          slots:W=>standardSlots(W,{single:true,reverse:true,doorWidth:1.14,last:W-.90})});
      position('class-terrace',room,0,.928,.24);
      batch.finish();
    }else if(f>=2)preservedSlotOffset++;
    const batch=section(round,f+1);
    const edges=[51.6,f===1?64.5:64.6,77.2];
    for(let i=0;i<2;i++){
      const a=edges[i],b=edges[i+1];
      const outer=z=>eastEnd(z)-.08;
      const start=f===0?105.35:(f===1&&i===1?107.18:110.05);
      const options={head:eHead,curved:true,oak:0x694032,single:true,rearCount:2,first:1.135};
      if(f===1&&i===1){
        const from=lake(107.18,a).distanceTo(lake(107.18,70.05));
        options.slots=W=>[{l:.24,r:from-.94},{door:true,l:from-.776,r:from+.776,open:true},
          {l:from+.975,r:W-.226}];
      }
      cell(batch,y,3.36,(t,d)=>{
        const z=lerp(a,b,t);return lake(start,z).lerp(lake(outer(z),z),d);
      },options);
    }
    // 最后一间的入口朝向梯旁的走廊，避免面向上一间的隔墙。
    cell(batch,eastY(f),3.36,(t,d)=>{
      const z=lerp(77.20,86.70,t);return lake(103.62,z).lerp(lake(eastEnd(z)-.08,z),d);
    },{head:eHead,curved:true,rearCount:2,first:1.38,last:6.44});
    batch.finish();
  }

  // 竞赛楼有窗主体高于高二端低接段。沿用推估的间数，窗墙、隔墙与对应层板共用直边斜接线。
  const L=EAST_SENIOR_LINK,link=wing('link','高二高三折线连楼小教室');
  for(let f=0;f<L.floors;f++){
    const batch=section(link,f+1);
    for(let j=-1;j<2;j++){
      if(j===1&&f!==2)continue;
      const count=[2,4,1][j+1],floor=(j<0?L.lowBase:L.base)+f*L.floorH;
      const setback=L.gallery[j+1];
      for(let k=0;k<count;k++){
        const room=cell(batch,floor,L.floorH-L.slab,(t,d)=>
          L.cross(j,(k+t)/count,lerp(setback,.988,d)),
          {head:2.72,sill:.896,single:true,link:true,rearCount:2,first:j===0&&k===0?1.83:.81,oak:0x596d68});
        if(f===1&&j===0&&k===1)position('class-link',room,0,.954,.28);
      }
    }
    batch.finish();
    // 实拍中窗墙退在深廊内。仅压低临廊内表面的环境亮度，不覆盖玻璃、窗洞和外侧白砖。
    const lines=[-1,0,1].map(j=>new THREE.Line3(L.cross(j,0,L.gallery[j+1]),L.cross(j,1,L.gallery[j+1])));
    const p=V(0,0,0),q=V(0,0,0);
    for(const mesh of batch.group.children){
      if(!['masonry','frame','veneer'].includes(mesh.userData.classroomPart))continue;
      const {position,color}=mesh.geometry.attributes;
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).setY(0);
        if(lines.some(l=>l.closestPointToPoint(p,true,q).distanceToSquared(p)<.48))
          color.setXYZ(i,color.getX(i)*.5,color.getY(i)*.53,color.getZ(i)*.58);
      }
    }
  }
  classroomKit.releaseBlocks();
  return {rooms,starts,wings};
})();

// ---------- src/scene/stair-views.js ----------
/* 所有定位都在教学楼局部坐标中。进入第一人称后仍用 1.62 米眼高和原行走碰撞。 */
function schoolStairViews(){
  const stops={},starts={};
  const east=(x,y,z)=>{const [u,v]=eastCourtPlanPoint(x,z);return new THREE.Vector3(u,y,v);};
  function add(id,label,space,o,t,pitch=-.117){
    const key='stair-'+id;
    const foot=space(...o),aim=space(...t);
    aim.y=foot.y;
    const eye=foot.clone();eye.y+=1.62;
    const target=aim.clone();target.y=eye.y+foot.distanceTo(aim)*Math.tan(pitch);
    starts[key]=[foot,aim];
    stops[key]={label,pose:[eye.toArray(),target.toArray(),70,0],pitch};
  }
  add('south','高二 · 南楼二层桥口',east,[70.35,7.24,76.03],[77.48,7.24,75.91],-.169);
  add('north','高二 · 北楼三层桥口',east,[80.84,10.84,44.22],[75.04,10.84,44.10],-.164);
  add('office','高二 · 二层办公室桥头',east,[76.53,7.24,48.24],[76.14,7.24,43.20],-.103);
  add('turn','高二 · 三层天台门',east,[75.59,10.84,51.67],[76.04,10.84,45.20],-.11);
  add('front','高二 · 入口石阶',east,[59.8,.02,61],[67.5,0,61],.125);
  // 初始朝向保持在第一跑可通行的范围内，按住 W 便能走到休息平台。
  add('vent','高二 · 方孔端梯间',(...p)=>new THREE.Vector3(...p),[59.3334,3.64,43.85],[59.3334,3.64,38.34],.04);
  const world=(...v)=>new THREE.Vector3(...v);
  add('cage','风雨场 · 屋顶球场网门',world,[-48.266,9.02,-9.3],[-48.266,9.02,-21.18],-.118);
  for(const [id,k,label] of [
    ['upper','east-upper','高二 · 短桥折返梯 3 → 5 楼'],
    ['g2n','east-north','高二 · 林端直梯 4 → 5 楼'],
    ['g2w','east-west','高二 · 南翼临场折返梯'],
    ['g2s','east-south','高二 · 南翼折角折返梯']
  ]){
    const [foot,aim]=eastMarked.wells[k].paths[0];
    add(id,label,world,foot,aim,.063);
  }
  add('endroom','高二 · 北翼尽头教室',world,[93.90,7.24,44.07],[94.02,7.24,36.63],-.062);
  add('round','高二 · 临湖圆弧梯',east,[107,3.62,48.76],[102.68,3.62,46.62],-.018);
  add('landing','高二 · 东端短桥',east,[106.62,7.22,48.59],[102.68,7.22,46.62],-.15);
  // 中轴按五楼近景和校友确认，面对梯口右侧上行。东端保留原标注顺序。
  const G=seniorWorldPoint;
  add('center','高三 · 中轴主梯首层',G,[-19.92,2.035,10.52],[-27.49,2.035,10.52],.055);
  add('main4','高三 · 四楼饮水台至主梯',G,[-20.347,11.77,6.309],[-21.916,11.77,15.457],-.045);
  add('main5','高三 · 五楼主梯右上左下',G,[-20.397,15.13,11.764],[-25.79,15.13,11.73],-.096);
  add('side','高三 · 东侧连廊首层',G,[56.04,2.035,11.635],[50.76,2.035,11.635],.065);
  add('g3e','高三 · 东侧折返梯二楼',G,[56.04,5.05,11.635],[50.76,5.05,11.635],.065);
  add('g3w','高三 · 临街二楼通厅',G,[-50.75,5.05,3.25],[-50.75,5.05,18.11],-.096);
  add('under','高三 · 会议室下首层',G,[-46.72,2.035,3.31],[-51.94,2.035,16.42],.052);
  add('meeting','高三 · 临街会议室',G,[-43.53,8.41,7.14],[-49.61,8.41,12.35],-.059);
  add('outside','高三 · 四楼会议室外廊',G,[-40.24,11.77,3.52],[-40.24,11.77,18.16],-.071);
  add('court','高三 · 东侧弧台',G,[42.5,2.035,2.94],[50.4,2.035,10.5],.21);
  // 固定对照镜头保留。步行从花坛外的实铺廊面出发，避免出生在灌木碰撞体内。
  starts['stair-court'][0]=G(42.5,2.035,.46);
  for(const [key,y,label] of [['3',8.41,'三楼前排挑台'],['4',11.77,'四楼前排挑台'],['5',15.13,'五楼通天台']]){
    add('deck'+key,'高三 · '+label,G,[-37.98,y,.34],[-47.62,y,1.21],-.098);
    add('back'+key,'高三 · '+label.replace('前排','后排')+'回望',G,[-38.42,y,21.24],[-48.33,y,20.59],-.098);
  }
  // 下列四处用俯视或较长焦距补充细节。先打开截图机位，进入步行时切回实际站位。
  const extra={
    'stair-path':{label:'高二 · 走廊横穿',walk:'stair-path',pose:[[64.16,9.73,66.76],[64.28,7.55,70.33],63,0]},
    'stair-facade':{label:'高二 · 圆弧平台全貌',walk:'stair-round',pose:[[82.84,5.14,57.88],[103.27,9.76,46.55],35.2,0]},
    'stair-g3entry':{label:'高三 · 弧阶',walk:'senior',pose:[seniorWorldPoint(-17.916,6.066,-45.58).toArray(),seniorWorldPoint(-18.201,4.507,-16).toArray(),30.894,1.85]},
    'stair-link':{label:'高二至高三 · 连楼高差',walk:'stair-link',pose:[[42.91,5.24,117.56],[43.31,3.05,123.2],63,0]}
  };
  for(const [id,h] of [['stair-path',7.24],['stair-link',3.62]]){
    const [eye,target]=extra[id].pose;
    const foot=new THREE.Vector3(...eye).setY(h),aim=new THREE.Vector3(...target).setY(h);
    starts[id]=[foot,aim];
    extra[id].walkPitch=Math.atan2(target[1]-h-1.62,foot.distanceTo(aim));
  }
  return {stops,extra,starts,views:{...stops,...extra}};
}
const stairViews=schoolStairViews();
