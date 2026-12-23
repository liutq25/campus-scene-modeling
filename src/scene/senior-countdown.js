/* 倒计时只保留片中日期，材质由本地绘制，未嵌入视频或照片。 */
{
  const group=new THREE.Group();group.name='高三倒计时木牌与牌脚地被';
  scene.getObjectByName('高三楼露天银杏内院').add(group);
  const C=SENIOR_COURTYARD,base=C.groundY;
  const mat=color=>new THREE.MeshLambertMaterial({color});
  const oak=mat(0x692524),darkWood=mat(0x55201e),cream=mat(0xe5dfd2);
  const noteX=-8.44,noteZ=10.75;
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const board=new THREE.Group();board.name='高三内院木格倒计时牌';
  board.userData.source='4.mp4#t=0';group.add(board);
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
  const plate=(name,w,h,y,tex)=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:tex}));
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
  plate('2026高考倒计时影像复原',2.66,1.26,1.03,countdown);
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
}
