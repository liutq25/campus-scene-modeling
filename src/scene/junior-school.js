/* 高一楼实拍：西侧白楼柱廊、红白外廊、分层水泥院坪与带棚连接楼梯。 */
const JUNIOR_SCHOOL={base:2.6,floorH:3.6,floors:6,x0:-38,x1:62,backZ:-139,wallZ:-121,galleryZ:-118,
  mottoX:-32,lowerCourtY:.14,upperCourtY:2.6,
  stair:{x0:-41.6,x1:-32,z:-110,width:3.6,steps:18},pool:{x:-5,z:-94,radius:11}};

function juniorConcreteTexture(width,depth,seed=2719) {
  return makeTex(1024,1024,(g,w,h)=>{
    let state=seed;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
    const image=g.createImageData(w,h);
    for(let i=0;i<w*h;i++){const value=(rand()-.5)*18;image.data[i*4]=177+value;image.data[i*4+1]=171+value;image.data[i*4+2]=153+value;image.data[i*4+3]=255;}
    g.putImageData(image,0,0);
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
      const px=x=>(x+88)/50*w,pz=z=>(z+113)/31*h;
      g.strokeStyle='rgba(231,229,205,.32)';g.lineWidth=1.7;g.setLineDash([10,6,3,9]);
      g.strokeRect(px(-52.8),pz(-99),3.6/50*w,5.5/31*h);
      g.beginPath();g.ellipse(px(-51),pz(-93.5),2.3/50*w,2.3/31*h,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
    }
  });
}

function juniorWindowTexture(rows,cols,upper=false,shadedGallery=false) {
  return makeTex(1024,1024,(g,w,h)=>{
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
  const J=JUNIOR_SCHOOL,group=new THREE.Group();group.name='高一楼下分层水泥场地';group.userData.levels={lower:J.lowerCourtY,upper:J.upperCourtY};scene.add(group);
  const slab=new THREE.MeshLambertMaterial({color:0xb9b6aa}),white=new THREE.MeshLambertMaterial({color:0xd7dbcf});
  function rectangle(name,x0,x1,z0,z1,y,material){
    const floor=campusBox(group,name,(x0+x1)/2,y/2,(z0+z1)/2,x1-x0,y,z1-z0,slab);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),material);mesh.rotation.x=-Math.PI/2;mesh.position.set((x0+x1)/2,y+.005,(z0+z1)/2);mesh.name=name+'磨损面层';group.add(mesh);return floor;
  }
  const lowMat=new THREE.MeshLambertMaterial({map:juniorConcreteTexture(50,31,91)});
  // 老版低坪延伸到场馆室内，在屋檐外按原标高收口。白楼、带棚楼梯和连廊保持位置。
  rectangle('白楼前低位水泥篮球场',WF.x1+2,-38,-113,-82,J.lowerCourtY,lowMat);
  rectangle('低坪临风雨操场侧收边',-88,WF.x1+2,-113,WF.z0,J.lowerCourtY,lowMat);
  const topMat=new THREE.MeshLambertMaterial({map:juniorConcreteTexture(108,38,74)});
  // The notch is real geometry; its retaining wall must not close the covered stair flight.
  rectangle('高一楼前保留后侧连通院坪',-38,70,-121,-116,2.6,topMat);
  rectangle('带棚楼梯上端连通走道',-32,-21.8,-116,-108,2.6,topMat);
  rectangle('带棚楼梯北侧接廊',-38,-32,-116,-112,2.6,topMat);
  rectangle('高一西侧下沉水泥院坪',-38,-2,-108,-79,J.lowerCourtY,lowMat);
  buildJuniorSatellitePlatform(group,slab,white);
  const stairMat=new THREE.MeshLambertMaterial({color:0xb1b4a9});
  const stairs=new THREE.Group();stairs.name='高一楼下带棚高差连接楼梯';stairs.userData.stair={...J.stair,lower:J.lowerCourtY,upper:J.upperCourtY};group.add(stairs);
  const A=J.stair,run=(A.x1-A.x0)/A.steps,rise=(J.upperCourtY-J.lowerCourtY)/A.steps;
  for(let i=0;i<A.steps;i++){
    const top=J.lowerCourtY+(i+1)*rise;
    campusBox(stairs,'高一楼下有顶通道实体踏步',A.x0+(i+.5)*run,(top+J.lowerCourtY)/2,A.z,run,top-J.lowerCourtY,A.width,stairMat);
  }
  const roofPositions=[],roofIndices=[];
  const roofMat=new THREE.MeshLambertMaterial({color:0xd3ddd5,side:THREE.DoubleSide});
  for(let i=0;i<=18;i++)for(let j=0;j<=12;j++){
    const t=i/18,angle=-Math.PI/2+Math.PI*j/12;
    roofPositions.push(A.x0+(A.x1-A.x0)*t,J.lowerCourtY+(J.upperCourtY-J.lowerCourtY)*t+2.25+.45*Math.cos(angle),A.z+2.2*Math.sin(angle));
    if(i<18&&j<12){const k=i*13+j;roofIndices.push(k,k+13,k+1,k+1,k+13,k+14);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(roofPositions,3));geo.setIndex(roofIndices);geo.computeVertexNormals();
  const roof=new THREE.Mesh(geo,roofMat);roof.name='高一楼梯浅色拱形雨棚';stairs.add(roof);
  const metal=new THREE.MeshLambertMaterial({color:0x8eaaa3});
  for(let i=0;i<=6;i++){
    const t=i/6,x=A.x0+(A.x1-A.x0)*t,base=J.lowerCourtY+(J.upperCourtY-J.lowerCourtY)*t;
    for(const z of [A.z-2.05,A.z+2.05])campusBox(stairs,'拱棚浅色金属立柱',x,base+1.15,z,.07,2.3,.07,metal);
    for(let j=0;j<12;j++){
      const a=-Math.PI/2+Math.PI*j/12,b=-Math.PI/2+Math.PI*(j+1)/12;
      campusBeam(stairs,'雨棚弧形横肋',[x,base+2.25+.46*Math.cos(a),A.z+2.2*Math.sin(a)],[x,base+2.25+.46*Math.cos(b),A.z+2.2*Math.sin(b)],.055,metal);
    }
  }
  for(const z of [A.z-1.87,A.z+1.87]){
    campusBeam(stairs,'连接楼梯斜扶手',[A.x0,J.lowerCourtY+1.02,z],[A.x1,J.upperCourtY+1.02,z],.06,metal);
    for(let i=0;i<=9;i++){const t=i/9;campusBox(stairs,'连接楼梯竖向栏杆',A.x0+(A.x1-A.x0)*t,J.lowerCourtY+(J.upperCourtY-J.lowerCourtY)*t+.5,z,.05,1,.05,metal);}
  }
  juniorRail(group,'后侧连通走道侧护栏',[-21.8,-115.8],[-21.8,-108],J.upperCourtY);
  juniorRail(group,'院坪高差分隔北护栏',[-38,-120],[-38,-112.1],J.upperCourtY);
  const hedgeMat=new THREE.MeshLambertMaterial({color:0x557343,flatShading:true});
  campusBox(group,'场地分隔狭长花池',-39.1,.31,-95,1.45,.34,24,white);
  for(let i=0;i<16;i++){
    const hedge=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),hedgeMat);hedge.scale.set(.7,.60,.85);hedge.position.set(-39.1,.95,-106+i*1.5);hedge.name='院坪边沿低绿篱';group.add(hedge);
  }
  // A single pale turquoise basketball stand on the lower concrete court.
  const hoop=new THREE.Group();hoop.name='高一楼下浅蓝篮球架';hoop.position.set(-51,J.lowerCourtY,-100.5);group.add(hoop);
  const blue=new THREE.MeshLambertMaterial({color:0x66aeb6}),pale=new THREE.MeshLambertMaterial({color:0xd6e1cf}),red=new THREE.MeshLambertMaterial({color:0xa55f48});
  campusBox(hoop,'篮球架浅蓝色立柱',0,1.8,0,.18,3.6,.18,blue);
  campusBeam(hoop,'篮球架前伸支臂',[0,2.65,0],[0,3.35,1.5],.12,blue);
  campusBox(hoop,'水泥场篮球架背板',0,3.35,1.6,1.8,1.06,.08,pale);
  const square=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.3,3.05,1.65),new THREE.Vector3(.3,3.05,1.65),new THREE.Vector3(.3,3.5,1.65),new THREE.Vector3(-.3,3.5,1.65)]),new THREE.LineBasicMaterial({color:0x5e8d86}));hoop.add(square);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.23,.025,6,16),red);rim.rotation.x=Math.PI/2;rim.position.set(0,3.02,1.98);hoop.add(rim);
  campusBox(hoop,'篮球架水泥基座',0,.09,0,.85,.18,1.15,slab);
  const drainMat=new THREE.MeshLambertMaterial({color:0x62695e});
  for(const [x,z] of [[-47,-102],[-43,-107],[-74,-109]]){
    campusBox(group,'水泥院坪矩形排水口',x,J.lowerCourtY+.011,z,.7,.02,.42,drainMat);
    for(let i=0;i<6;i++)campusBox(group,'排水口金属篦条',x-.30+i*.12,J.lowerCourtY+.027,z,.025,.015,.39,white);
  }
  batchStaticBoxes(stairs);batchStaticBoxes(hoop);batchStaticBoxes(group);
}

function buildJuniorSchool() {
  const J=JUNIOR_SCHOOL,group=new THREE.Group();group.name='高一楼实拍红白教学楼';scene.add(group);
  const white=new THREE.MeshLambertMaterial({color:0xe9ece5}),gray=new THREE.MeshLambertMaterial({color:0xa8afa5}),dark=new THREE.MeshLambertMaterial({color:0x3d504d}),metal=new THREE.MeshLambertMaterial({color:0xbfc7bd});
  const brickTex=makeTex(256,128,(g,w,h)=>{g.fillStyle='#964036';g.fillRect(0,0,w,h);g.strokeStyle='#b86d5a';g.lineWidth=1;for(let y=0;y<h;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/16%2)*16;x<w;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+16);g.stroke();}}},[3,1]);
  const brick=new THREE.MeshLambertMaterial({map:brickTex});
  const tileTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#a83828';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){
      const gr=g.createLinearGradient(x,0,x+16,0);
      gr.addColorStop(0,'#762419');gr.addColorStop(0.48,'#d1573e');gr.addColorStop(1,'#6e2117');
      g.fillStyle=gr;g.fillRect(x,0,16,h);
    }
    for(let y=0;y<h;y+=32){g.fillStyle='rgba(58,16,10,0.45)';g.fillRect(0,y+29,w,3);}
  },[4,1]);
  const tile=new THREE.MeshLambertMaterial({map:tileTex});
  const windowMat=new THREE.MeshLambertMaterial({map:juniorWindowTexture(6,22,false,true)});
  const body=campusBox(group,'高一楼六层教室主体',12,J.base+J.floors*J.floorH/2,-130,100,J.floors*J.floorH,18,white);
  const rearWall=new THREE.Mesh(new THREE.PlaneGeometry(100,J.floors*J.floorH),windowMat);rearWall.position.set(12,J.base+J.floors*J.floorH/2,J.wallZ+.018);rearWall.name='高一楼外廊后侧门窗';group.add(rearWall);
  // Keep a real 3-metre gallery between the classroom wall and the red parapets.
  campusBox(group,'高一楼西端红砖楼梯核心',-32,13.4,-122.9,12,21.6,9.8,brick);
  const floorX0=-25.8,floorX1=62,frontZ=-117.7;
  for(let f=0;f<J.floors;f++){
    const y=J.base+f*J.floorH;
    campusBox(group,'高一楼逐层外廊楼板',(floorX0+floorX1)/2,y-.1,-119.35,floorX1-floorX0,.2,3.3,white);
    const spans=f===0?[[floorX0,-24.6],[-21.8,floorX1]]:[[floorX0,floorX1]];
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
  const eave=campusBox(group,'高一楼外廊长条红瓦挑檐',18,21.08,-118.9,89,.28,4.8,tile);eave.rotation.x=-.20;
  campusBox(group,'红瓦挑檐白色下沿',18,20.68,-116.7,89,.20,.42,white);
  const motto='怀德从善博文知新';
  const mottoTex=makeTex(384,1536,(g,w,h)=>{
    g.fillStyle='#e5e0ce';g.fillRect(0,0,w,h);g.strokeStyle='#b8b6a6';g.lineWidth=5;g.strokeRect(12,12,w-24,h-24);
    g.fillStyle='#514d3a';g.font='bold 147px KaiTi, Microsoft YaHei, serif';g.textAlign='center';g.textBaseline='middle';
    Array.from(motto).forEach((char,i)=>g.fillText(char,w/2,130+i*175));
  });
  const mottoPanel=new THREE.Mesh(new THREE.PlaneGeometry(3.8,16.5),new THREE.MeshLambertMaterial({map:mottoTex}));mottoPanel.position.set(-32,13.3,-117.93);mottoPanel.name='高一楼怀德从善博文知新题字墙';mottoPanel.userData.photoText=motto;group.add(mottoPanel);
  for(const x of [-34.1,-29.9])campusBox(group,'题字墙白色立边',x,13.3,-117.98,.20,17.1,.18,white);
  for(const y of [4.78,21.82])campusBox(group,'题字墙上下白色叠檐',-32,y,-117.86,4.7,.24,.38,white);
  function plaque(name,text,w,h,x,y,z,background,color,font){
    const texture=makeTex(Math.max(512,Math.min(4096,Math.round(w/h*128))),128,(g,tw,th)=>{g.fillStyle=background;g.fillRect(0,0,tw,th);g.strokeStyle='#e3e9d9';g.lineWidth=5;g.strokeRect(5,5,tw-10,th-10);g.fillStyle=color;g.font='bold '+font+'px Microsoft YaHei, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,tw/2,th/2);});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:texture}));mesh.position.set(x,y,z);mesh.name=name;mesh.userData.photoText=text;group.add(mesh);
  }
  plaque('高一教学楼蓝色楼名牌','高一教学楼',3.75,.84,-10.275,17.5,-117.44,'#175f9a','#ffffff',104);
  // Only use the complete, readable first clause of the photographed banner.
  plaque('高一楼外廊红底黄字横幅','如泽如炬映日月，教方程向量矢量',46,1.22,6,13.85,-117.24,'#c3202b','#f2d773',112);

  const west=new THREE.Group();west.name='高一楼西侧白楼底层柱廊';group.add(west);
  const westMat=new THREE.MeshLambertMaterial({map:juniorWindowTexture(3,13)}),upperMat=new THREE.MeshLambertMaterial({map:juniorWindowTexture(9,9,true)});
  const upperSideMat=new THREE.MeshLambertMaterial({map:juniorWindowTexture(9,4,false)});
  campusBox(west,'白楼下部三层宽窗楼体',-63,10.7,-122.5,50,12.9,19,white);
  const lowerFacade=new THREE.Mesh(new THREE.PlaneGeometry(50,12.9),westMat);lowerFacade.position.set(-63,10.7,-112.98);lowerFacade.name='白楼下部三层窗墙';west.add(lowerFacade);
  campusBox(west,'白楼上部高层主体',-70,30.6,-122,36,26.8,18,white);
  const upperFacade=new THREE.Mesh(new THREE.PlaneGeometry(36,26.8),upperMat);upperFacade.position.set(-70,30.6,-112.975);upperFacade.name='白楼上部大小交替窗墙';west.add(upperFacade);
  const upperSideFacade=new THREE.Mesh(new THREE.PlaneGeometry(18,26.8),upperSideMat);upperSideFacade.position.set(-51.975,30.6,-122);upperSideFacade.rotation.y=Math.PI/2;upperSideFacade.name='白楼上部东侧窗墙';west.add(upperSideFacade);
  campusBox(west,'白楼层间浅色腰线',-63,17.2,-112.8,50,.20,.20,white);
  const floorY=J.lowerCourtY;
  campusBox(west,'白楼底层柱廊地面',-63,floorY-.10,-113.1,50,.20,7.8,gray);
  campusBox(west,'白楼首层后墙',-63,2.1,-116.8,50,3.92,.25,dark);
  campusBox(west,'白楼通长柱廊平檐',-63,4.13,-111.8,50.5,.24,4.9,white);
  for(let x=-87.5;x<=-42;x+=4.9){
    campusBox(west,'白楼首层通透方柱',x,2.1,-110.05,.52,3.92,.55,white);
    campusBox(west,'白楼方柱浅色柱脚',x,.28,-110.05,.68,.28,.70,white);
  }
  const posterTex=makeTex(256,512,(g,w,h)=>{g.fillStyle='#e6e9dc';g.fillRect(0,0,w,h);g.fillStyle='#5b7e99';g.fillRect(12,14,w-24,60);g.fillStyle='#ae6761';for(let y=110;y<450;y+=38)g.fillRect(30,y,w-60,8);});
  for(const x of [-77.7,-63,-48.3]){const poster=new THREE.Mesh(new THREE.PlaneGeometry(.43,1.35),new THREE.MeshLambertMaterial({map:posterTex}));poster.position.set(x,1.85,-109.76);poster.name='白楼柱廊宣传栏';west.add(poster);}
  for(let x=-86;x<-39;x+=4.9){
    campusBox(west,'柱廊檐顶旧灰色矩形嵌板',x+2.1,4.263,-111.5,4.1,.025,3.4,gray);
    campusBox(west,'白楼柱廊檐顶横肋',x,4.28,-111.5,.13,.13,4.6,white);
  }
  batchStaticBoxes(west);batchStaticBoxes(group);
}
