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
