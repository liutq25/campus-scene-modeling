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
