// 卫星轮廓：北楼保持直线，南楼先直后弯，东端收成明显窄口。
// 西侧入口为锚点。平面比例按俯视参考估计，所有岸线与楼体共用此映射。
function eastCourtPlanPoint(x,z){
  const u=Math.max(0,x-76),t=THREE.MathUtils.clamp((x-87)/27,0,1);
  const bend=t*t*(3-2*t),d=Math.max(0,z-45.2);
  const joinRelief=1.6*THREE.MathUtils.smoothstep(x,98,102)*(1-THREE.MathUtils.smoothstep(x,107,114))*THREE.MathUtils.smoothstep(z,45.2,51.6)*(1-THREE.MathUtils.smoothstep(z,61,95));
  // 西南端的收拢必须缓慢完成；4.5m内压缩整段26m岸线会出现负导数和反向护栏。
  const wingScale=z>45.2?1-.20*Math.max(THREE.MathUtils.smoothstep(x,69.4,73.1),THREE.MathUtils.smoothstep(z,60,74.8)):1;
  // 收窄的是内院；南楼内墙之外的教室进深不能被一起挤扁。
  const taperDepth=Math.min(d,74.8-45.2);
  return [x+.25*u-.65*Math.max(0,x-105)+.06*bend*d,45.2+(z-45.2-.76*bend*taperDepth)*wingScale+joinRelief];
}

function applyEastCourtPlan(root){
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(),items=[];
  root.traverse(o=>{if((o.isMesh||o.isLine)&&o.geometry)items.push(o);});
  const p=new THREE.Vector3(),instance=new THREE.Matrix4();
  function deform(geometry,matrix){
    let g=geometry.clone();
    if(geometry.type==='BoxGeometry'){
      const b=geometry.parameters,e=matrix.elements;
      const nx=Math.min(32,Math.max(1,Math.ceil(b.width*Math.hypot(e[0],e[2])/1.5)));
      const nz=Math.min(32,Math.max(1,Math.ceil(b.depth*Math.hypot(e[8],e[10])/1.5)));
      const ny=Math.min(32,Math.max(1,Math.ceil(b.height*Math.hypot(e[4],e[6])/1.5)));
      g.dispose();g=new THREE.BoxGeometry(b.width,b.height,b.depth,nx,ny,nz);
    }
    const back=matrix.clone().invert(),a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i).applyMatrix4(matrix);const q=eastCourtPlanPoint(p.x,p.z);
      p.x=q[0];p.z=q[1];p.applyMatrix4(back);a.setXYZ(i,p.x,p.y,p.z);
    }
    // Large quads become tapered prisms, so they must not enter the unit-box batching path.
    g.type='BufferGeometry';a.needsUpdate=true;
    if(g.attributes.normal)g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
  }
  function localAffine(center){
    const e=.001,[x,z]=eastCourtPlanPoint(center.x,center.z);
    const dx=eastCourtPlanPoint(center.x+e,center.z),dz=eastCourtPlanPoint(center.x,center.z+e);
    const xx=(dx[0]-x)/e,xz=(dz[0]-x)/e,zx=(dx[1]-z)/e,zz=(dz[1]-z)/e;
    return new THREE.Matrix4().set(xx,0,xz,x-xx*center.x-xz*center.z,0,1,0,0,zx,0,zz,z-zx*center.x-zz*center.z,0,0,0,1);
  }
  for(const o of items){
    if(o.userData.eastMappedDeck)continue;
    const base=inverse.clone().multiply(o.matrixWorld);o.geometry.computeBoundingBox();
    if(o.isInstancedMesh){
      const parts=o.userData.parts,kept=[];let count=0;
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,instance);const matrix=base.clone().multiply(instance);
        const bounds=o.geometry.boundingBox.clone().applyMatrix4(matrix),size=bounds.getSize(new THREE.Vector3());
        if(bounds.max.x<=76&&bounds.max.z<=45.2){o.setMatrixAt(count++,instance);if(parts)kept.push(parts[i]);continue;}
        if((size.x*size.z>4||(size.x>2&&bounds.max.x>87))&&!(bounds.min.x>=114&&bounds.min.z>=45.2)){
          const geometry=deform(o.geometry,matrix);geometry.applyMatrix4(matrix);
          const mesh=new THREE.Mesh(geometry,o.material);mesh.name=parts?parts[i].name:o.name;
          mesh.userData=parts?{...parts[i]}:{...o.userData};mesh.castShadow=o.castShadow;mesh.receiveShadow=o.receiveShadow;root.add(mesh);
        }else{
          const affine=localAffine(bounds.getCenter(new THREE.Vector3()));
          o.setMatrixAt(count++,base.clone().invert().multiply(affine).multiply(matrix));if(parts)kept.push(parts[i]);
        }
      }
      o.count=count;if(parts)o.userData.parts=kept;o.instanceMatrix.needsUpdate=true;
    }else{
      const bounds=o.geometry.boundingBox.clone().applyMatrix4(base),size=bounds.getSize(new THREE.Vector3());
      if(bounds.max.x<=76&&bounds.max.z<=45.2)continue;
      if(o.geometry.type==='BoxGeometry'&&((size.x*size.z<=4&&(size.x<=2||bounds.max.x<=87))||(bounds.min.x>=114&&bounds.min.z>=45.2))){
        const affine=localAffine(bounds.getCenter(new THREE.Vector3())),parent=inverse.clone().multiply(o.parent.matrixWorld).invert();
        o.matrix.copy(parent.multiply(affine).multiply(base));o.matrixAutoUpdate=false;
      }else o.geometry=deform(o.geometry,base);
    }
    if(o.userData.lake){
      const lake=o.userData.lake,outline=lake.outline;
      lake.guardSegments=outline.flatMap((a,i)=>lakeRailSegments(a,outline[(i+1)%outline.length],lake.railOpenings))
        .map(pair=>pair.map(([x,z])=>eastCourtPlanPoint(x,z)));
      o.userData.lake.outline=o.userData.lake.outline.map(([x,z])=>eastCourtPlanPoint(x,z));
      o.userData.lake.plan='satellite-curved-wedge';
    }
  }
  // 收成凹曲线后必须重新三角剖分湖洞，不能沿用原矩形的内部三角形。
  function subdivideLakeGeo(shape,maxEdge=.80,passes=3){
    let geo=new THREE.ShapeGeometry(shape).toNonIndexed();
    for(let pass=0;pass<passes;pass++){
      const pos=geo.attributes.position.array,next=[];
      for(let i=0;i<pos.length;i+=9){
        const ax=pos[i],ay=pos[i+1],az=pos[i+2],bx=pos[i+3],by=pos[i+4],bz=pos[i+5],cx=pos[i+6],cy=pos[i+7],cz=pos[i+8];
        const dab=Math.hypot(bx-ax,by-ay),dbc=Math.hypot(cx-bx,cy-by),dca=Math.hypot(ax-cx,ay-cy);
        if(Math.max(dab,dbc,dca)<=maxEdge){next.push(ax,ay,az,bx,by,bz,cx,cy,cz);continue;}
        const mx=(ax+bx)/2,my=(ay+by)/2,mz=(az+bz)/2,nx=(bx+cx)/2,ny=(by+cy)/2,nz=(bz+cz)/2,ox=(cx+ax)/2,oy=(cy+ay)/2,oz=(cz+az)/2;
        next.push(ax,ay,az,mx,my,mz,ox,oy,oz, mx,my,mz,bx,by,bz,nx,ny,nz, ox,oy,oz,nx,ny,nz,cx,cy,cz, mx,my,mz,nx,ny,nz,ox,oy,oz);
      }
      const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(next,3));
      geo.dispose();geo=out;
    }
    geo.rotateX(-Math.PI/2);
    const p=geo.attributes.position,uvs=[];
    for(let i=0;i<p.count;i++)uvs.push((p.getX(i)-78)/37,(p.getZ(i)-45.2)/26);
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
    return geo;
  }
  const water=root.getObjectByName('高二楼内湖水面'),bank=root.getObjectByName('高二湖岸带真实湖洞基座');
  if(water&&bank){
    const points=water.userData.lake.outline.map(([x,z])=>new THREE.Vector2(x,-z));
    const lakeShape=new THREE.Shape(points),bankShape=new THREE.Shape(bank.userData.outerOutline.map(([x,z])=>{const p=eastCourtPlanPoint(x,z);return new THREE.Vector2(p[0],-p[1]);}));
    bankShape.holes.push(new THREE.Path(points));
    for(const [name,shape,depth] of [['高二湖岸带真实湖洞基座',bankShape,3.62],['高二湖周连续步道',bankShape,0],['高二楼内湖水面',lakeShape,0],['高二楼内湖池底',lakeShape,0]]){
      const mesh=root.getObjectByName(name);
      const geo=name==='高二楼内湖水面'?subdivideLakeGeo(shape,.85,3):(depth?new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}):new THREE.ShapeGeometry(shape));
      if(name!=='高二楼内湖水面')geo.rotateX(-Math.PI/2);
      if(name==='高二楼内湖池底'){const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-78)/37,(p.getZ(i)-45.2)/26);}
      mesh.geometry.dispose();mesh.geometry=geo;
    }
    // 真实池底河床鹅卵石纹理 + 水体厚度吸收层 + 立体水下卵石 + 10 尾游动锦鲤
    const basinMesh=root.getObjectByName('高二楼内湖池底');
    if(basinMesh){
      const bedTex=makeTex(512,512,(g,w,h)=>{
        g.fillStyle='#1d332a';g.fillRect(0,0,w,h);
        for(let i=0;i<160;i++){
          const x=(i*173)%w,y=(i*97)%h,rx=6+(i%14),ry=4+(i%9);
          g.fillStyle=['#284237','#1a2c24','#324d40','#233a2f'][i%4];
          g.beginPath();g.ellipse(x,y,rx,ry,(i*.5)%3,0,Math.PI*2);g.fill();
        }
        speckle(g,w,h,1600,0.06,false);
      },[5,3]);
      basinMesh.material=new THREE.MeshLambertMaterial({map:bedTex});
    }
    const volGeo=new THREE.ShapeGeometry(lakeShape);volGeo.rotateX(-Math.PI/2);
    const volMat=new THREE.MeshBasicMaterial({color:0x1b4c3d,transparent:true,opacity:.36,depthWrite:false});
    const volMesh=new THREE.Mesh(volGeo,volMat);volMesh.position.y=water.position.y-.72;volMesh.name='高二楼内湖水体深层折射层';volMesh.userData.noBatch=true;water.parent.add(volMesh);
    const rockMat=new THREE.MeshLambertMaterial({color:0x3c4b43,flatShading:true});
    const rockGeo=new THREE.IcosahedronGeometry(.48,1);
    const rocks=new THREE.InstancedMesh(rockGeo,rockMat,18),rDummy=new THREE.Object3D();
    for(let i=0;i<18;i++){
      const rx=81.5+(i%6)*3.6+Math.sin(i*2.1)*.8,rz=51.5+Math.floor(i/6)*5.8+Math.cos(i*1.7)*.9;
      rDummy.position.set(rx,.74+(i%3)*.12,rz);rDummy.rotation.set(i*.3,i*.7,0);rDummy.scale.set(1.2+(i%3)*.4,.55+(i%2)*.2,1.0+(i%4)*.2);rDummy.updateMatrix();
      rocks.setMatrixAt(i,rDummy.matrix);
    }
    rocks.instanceMatrix.needsUpdate=true;rocks.name='高二楼内湖水底天然卵石';rocks.userData.noBatch=true;water.parent.add(rocks);
    const koiList=[];
    const koiCols=[0xd4421a,0xe87a24,0xf0ece0,0xc62d18,0xd99e28];
    for(let k=0;k<10;k++){
      const fg=new THREE.Group();fg.name='高二楼内湖游动锦鲤';
      const kMat=new THREE.MeshLambertMaterial({color:koiCols[k%koiCols.length],emissive:0x220d05,emissiveIntensity:.28});
      const body=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),kMat);body.scale.set(2.4,.55,.85);body.userData.noBatch=true;fg.add(body);
      const tail=new THREE.Mesh(new THREE.ConeGeometry(.075,.18,6),kMat);tail.rotation.z=-Math.PI/2;tail.scale.set(.35,1,1.1);tail.position.x=-.26;tail.userData.noBatch=true;fg.add(tail);
      const cx=84+(k%5)*3.8,cz=52.5+Math.floor(k/5)*8.5,rx=1.8+(k%3)*.9,rz=1.4+((k+1)%3)*.7,spd=.42+(k%4)*.11,ph=k*.78;
      fg.position.set(cx+rx,2.72+(k%3)*.06,cz);water.parent.add(fg);
      koiList.push({group:fg,tail,cx,cz,baseY:2.72+(k%3)*.06,rx,rz,speed:spd*(k%2?1:-1),phase:ph});
    }
    water.userData.koiFish=koiList;
  }
  const link=root.getObjectByName('高二东端短跨架空连接');
  if(link){const a=eastCourtPlanPoint(104.3,45.2),b=eastCourtPlanPoint(104.3,51.6);link.userData.shortOpenLink.span=Math.hypot(b[0]-a[0],b[1]-a[1]);}
  root.userData.layout.courtPlan={wingGapScale:.80,westAnchor:76,northAnchor:45.2,eastTaper:.76,obliqueOffset:.06,eastLengthScale:1.25,endLengthScale:.60,bendStart:87,bendEnd:114,eastJoinRelief:1.6,reliefFadeZ:[61,95]};
  root.updateMatrixWorld(true);
}

/* 四张向东内院照片：北侧直楼、右侧回折楼、东端短桥和弧形楼梯。 */
function buildEastInnerCourt(parent,white,stone,blue,metal,facade){
  buildEastNorthGalleryClassrooms(parent,white,stone,metal);
  const group=new THREE.Group();group.name='高二内院四图校准结构';parent.add(group);
  group.userData.layout={northBlock:'straight',rightBlock:'curved-south-wing-with-rounded-end',
    shortLink:{x0:101.4,x1:107.2,z0:43.8,z1:51.8,levels:[7.22,10.82,14.42,18.02]},
    terraceY:7.22,roundLanding:{type:'world-space-switchback-half-landings',levels:[5.42,9.02]},
    waterClearX:103.325,groundWalkX:[103.9,105.2],oldFullCourtSpansRemoved:true};
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  // 东侧回折属于右楼本体，和北楼之间仅在六米宽的缺口处架空相接。
  buildEastSatelliteRoundEnd(group,white,stone,facade);
  box('高二右楼南端实体地基',107.05,EAST_SCHOOL.baseY/2,82,7.3,EAST_SCHOOL.baseY,9.6,stone);
  box('高二右楼南端转角教室',107.05,EAST_SCHOOL.baseY+9,82,7.3,18,9.6,[white,facade,stone,white,facade,white]);

  // 一层沿湖长窗房，其屋顶就是二层外挑的大露台。
  const groundWall=makeTex(2048,512,(g,w,h)=>{
    // 首层是铝合金长窗：低窗台、上亮窗、深色室内与不齐的浅色窗帘。
    g.fillStyle='#e4e2d7';g.fillRect(0,0,w,h);
    const cell=w/12;
    for(let i=0;i<12;i++){
      const x=i*cell+7,pw=cell-14,top=54,bottom=444,transom=146;
      const glass=g.createLinearGradient(0,top,0,bottom);
      glass.addColorStop(0,['#455b59','#566b65','#3c504e'][i%3]);glass.addColorStop(.5,'#253c3c');glass.addColorStop(1,'#4d625c');
      g.fillStyle=glass;g.fillRect(x,top,pw,bottom-top);
      if(i%4!==2){
        const curtain=i%3===0?pw*.42:pw*.26,cx=i%2?x+pw-curtain:x;
        const fabric=g.createLinearGradient(cx,0,cx+curtain,0);fabric.addColorStop(0,'#87968d');fabric.addColorStop(.35,'#c9cdc2');fabric.addColorStop(.7,'#a7b2a8');fabric.addColorStop(1,'#6e837a');
        g.fillStyle=fabric;g.fillRect(cx,transom+6,curtain,bottom-transom-10);
        g.strokeStyle='rgba(54,76,70,.23)';g.lineWidth=2;for(let q=cx+7;q<cx+curtain;q+=11){g.beginPath();g.moveTo(q,transom+8);g.lineTo(q-3,bottom-6);g.stroke();}
      }
      g.fillStyle='rgba(195,210,202,.12)';g.fillRect(x+4,top+4,pw-8,transom-top-8);
      g.strokeStyle='#879c96';g.lineWidth=10;g.strokeRect(x,top,pw,bottom-top);
      g.strokeStyle='#d9dfd5';g.lineWidth=6;g.strokeRect(x,top,pw,bottom-top);
      g.beginPath();g.moveTo(x+pw/2,top);g.lineTo(x+pw/2,bottom);g.moveTo(x,transom);g.lineTo(x+pw,transom);g.stroke();
      g.fillStyle='#687e75';g.fillRect(x+pw/2+5,transom+126,3,20);
    }
  });
  const groundWindows=new THREE.MeshLambertMaterial({map:groundWall});
  box('右楼低层沿湖长窗房',107.8,5.32,65.9,5.2,3.4,21.2,[white,groundWindows,stone,white,white,white]);
  for(const [x0,x1] of [[78,85.9],[92.0,100.8]])
    box('右楼南侧湖岸长窗房',(x0+x1)/2,5.32,75.55,x1-x0,3.4,3.3,[white,white,stone,white,white,groundWindows]);
  box('南侧长窗房上方二层露台',91.2,7.10,75.55,26.4,.24,3.3,stone);
  // 露台向湖突出，上层走廊退后，构成照片中的逐层转折。
  for(let f=1;f<=6;f++){
    const y=f*3.6+.02,edge=f<=2?104.4:107.0;
    if(f>=3){
      const outline=new THREE.Shape();outline.moveTo(101.5,-51.6);outline.lineTo(110.4,-51.6);outline.lineTo(110.4,-77.2);
      outline.lineTo(107,-77.2);outline.lineTo(107,-63.0);outline.quadraticCurveTo(101.5,-63.0,101.5,-60.7);outline.closePath();
      const geo=new THREE.ExtrudeGeometry(outline,{depth:.24,bevelEnabled:false,curveSegments:20});geo.rotateX(-Math.PI/2);
      const floor=new THREE.Mesh(geo,stone);floor.position.y=y-.24;floor.name='高二右楼圆角连续走廊楼板';group.add(floor);
    }else if(f!==2)box('高二右楼东翼走廊楼板',(edge+110.4)/2,y-.12,64.4,110.4-edge,.24,25.6,stone);
    if(f===2)box('高二短桥右侧入楼转角平台',107.4,y-.12,52.95,6,.24,5.1,stone);
    if(f===6)continue;
    if(f>=2){
      if(f>=3){
        box('高二右楼退台白色栏板',edge,y+.47,69.5,.18,.84,13.0,white);
        // 无窗端墙到长廊用圆角退台过渡，不能把整段做成直角方盒。
        const corner=new THREE.QuadraticBezierCurve3(new THREE.Vector3(101.5,0,60.7),new THREE.Vector3(101.5,0,63.0),new THREE.Vector3(107,0,63.0));
        for(let i=0;i<16;i++){
          const a=corner.getPoint(i/16),b=corner.getPoint((i+1)/16),d=a.distanceTo(b),yaw=Math.atan2(b.x-a.x,b.z-a.z);
          const w=box('右楼回折圆角白瓷砖护壁',(a.x+b.x)/2,y+.47,(a.z+b.z)/2,.18,.84,d+.025,white);w.rotation.y=yaw;
          const t=box('右楼回折圆角浅蓝檐带',(a.x+b.x)/2,y-.02,(a.z+b.z)/2,.22,.20,d+.025,blue);t.rotation.y=yaw;
        }
      }
      if(f>=3)box('高二右楼退台蓝色檐线',edge,y-.02,69.5,.22,.20,13.0,blue);
      else for(const [a,b] of [[55.2,69.8],[75.4,75.8]])box('二层露台直段蓝色檐线',edge,y-.02,(a+b)/2,.22,.20,b-a,blue);
      for(let z=57;z<=76;z+=3.8)box('高二右楼回折走廊白柱',107,y+1.8,z,.28,3.6,.28,white);
    }
  }
  // 二楼桥口局部向湖外挑，上面几层保持退后的窄廊，不叠成通高凸楼。
  const terracePath=new THREE.Shape();
  [[104.4,51.6],[110.4,51.6],[110.4,77.2],[104.4,77.2],[104.4,75.4],[102.6,74.4],[102.6,71.2],[104.4,69.8]].forEach(([x,z],i)=>i?terracePath.lineTo(x,-z):terracePath.moveTo(x,-z));
  terracePath.closePath();
  const terraceGeo=new THREE.ExtrudeGeometry(terracePath,{depth:.24,bevelEnabled:false});terraceGeo.rotateX(-Math.PI/2);
  const terrace=new THREE.Mesh(terraceGeo,stone);terrace.position.y=6.98;terrace.name='高二二楼桥口额外外挑小平台';
  terrace.userData.projectedTerrace={topY:7.22,upperEdgeX:107,projectedEdgeX:102.6};group.add(terrace);
  rail([104.4,7.22,69.8],[102.6,7.22,71.2],'二楼桥口小平台斜边护栏');
  rail([102.6,7.22,71.2],[102.6,7.22,74.4],'二楼桥口小平台临湖护栏');
  rail([102.6,7.22,74.4],[104.4,7.22,75.4],'二楼桥口小平台回折护栏');
  // 二层外挑不是一块裸灰板：白瓷砖厚边、浅蓝底带和窗房屋面一起转折。
  const frontEdge=[[104.4,55.7],[104.4,69.8],[102.6,71.2],[102.6,74.4],[104.4,75.4],[104.4,76.0]];
  for(let i=0;i<frontEdge.length-1;i++){
    const a=frontEdge[i],b=frontEdge[i+1];
    campusBeam(group,'二层外挑平台白瓷砖厚边',[a[0],6.97,a[1]],[b[0],6.97,b[1]],.40,white);
    campusBeam(group,'二层外挑平台浅蓝底边',[a[0],6.77,a[1]],[b[0],6.77,b[1]],.18,blue);
  }
  const corridorFacadeTex=makeTex(2048,512,(g,w,h)=>{
    // 实拍走廊后墙：白瓷砖墙垛、四扇推拉铝窗、深棕红木门与红底班牌（对照 21-reference.jpg）
    g.fillStyle='#e5e1d6';g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(128,126,118,0.28)';g.lineWidth=1;
    for(let x=0;x<=w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
    for(let y=0;y<=h;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    // Upper soffit shadow under corridor ceiling
    const topSh=g.createLinearGradient(0,0,0,110);
    topSh.addColorStop(0,'rgba(28,36,36,0.42)');topSh.addColorStop(1,'rgba(28,36,36,0)');
    g.fillStyle=topSh;g.fillRect(0,0,w,110);
    const bays=4,bw=w/bays;
    for(let i=0;i<bays;i++){
      const bx=i*bw;
      // Dark walnut/mahogany classroom door + transom
      const dx=bx+26,dw=76,dy=44,dh=h-48;
      g.fillStyle='#3d241c';g.fillRect(dx,dy+78,dw,dh-78);
      g.strokeStyle='#5a392d';g.lineWidth=3;g.strokeRect(dx+6,dy+90,dw-12,dh-104);
      g.fillStyle='#223032';g.fillRect(dx+4,dy,dw-8,72);
      g.strokeStyle='#bfc6c0';g.lineWidth=4;g.strokeRect(dx+2,dy,dw-4,74);
      // Red & gold class plaque next to door
      g.fillStyle='#a52725';g.fillRect(dx+dw+12,dy+118,22,34);
      g.strokeStyle='#e3c978';g.lineWidth=2;g.strokeRect(dx+dw+13,dy+119,20,32);
      // Paired 4-pane silver-framed classroom windows
      for(let wIdx=0;wIdx<2;wIdx++){
        const wx=bx+152+wIdx*168,ww=146,wy=48,wh=296;
        g.fillStyle='#b5b2a8';g.fillRect(wx-3,wy-3,ww+6,wh+8);
        const wg=g.createLinearGradient(0,wy,0,wy+wh);
        wg.addColorStop(0,'#1e2c2e');wg.addColorStop(0.6,'#162224');wg.addColorStop(1,'#283738');
        g.fillStyle=wg;g.fillRect(wx,wy,ww,wh);
        if((i+wIdx)%2===0){
          g.fillStyle='rgba(182,188,178,0.36)';g.fillRect(wx+4,wy+66,ww*0.28,wh-70);
        }
        g.strokeStyle='#c5ccc7';g.lineWidth=5;g.strokeRect(wx,wy,ww,wh);
        g.lineWidth=3;g.beginPath();
        g.moveTo(wx,wy+64);g.lineTo(wx+ww,wy+64);
        g.moveTo(wx+ww/2,wy);g.lineTo(wx+ww/2,wy+wh);
        g.moveTo(wx+ww/4,wy+64);g.lineTo(wx+ww/4,wy+wh);
        g.moveTo(wx+ww*3/4,wy+64);g.lineTo(wx+ww*3/4,wy+wh);
        g.stroke();
      }
    }
  },[1,1]);
  const backWindow=new THREE.MeshLambertMaterial({map:corridorFacadeTex});
  const terraceWinTex=makeTex(1536,512,(g,w,h)=>{
    g.fillStyle='#ebe7dc';g.fillRect(0,0,w,h);
    const topSh=g.createLinearGradient(0,0,0,90);
    topSh.addColorStop(0,'rgba(28,36,36,0.32)');topSh.addColorStop(1,'rgba(28,36,36,0)');
    g.fillStyle=topSh;g.fillRect(0,0,w,90);
    const cols=4,cw=w/cols;
    for(let i=0;i<cols;i++){
      const wx=i*cw+28,ww=cw-56,wy=36,wh=h-48;
      g.fillStyle='#c2bfb4';g.fillRect(wx-4,wy-4,ww+8,wh+8);
      const wg=g.createLinearGradient(0,wy,0,wy+wh);
      wg.addColorStop(0,'#32474a');wg.addColorStop(0.55,'#253639');wg.addColorStop(1,'#3a5052');
      g.fillStyle=wg;g.fillRect(wx,wy,ww,wh);
      // Indoor sheer curtain & desk warm reflection (photo 21)
      g.fillStyle='rgba(204,208,196,0.44)';g.fillRect(wx+5,wy+88,ww*0.30,wh-94);
      if(i%2===0){g.fillStyle='rgba(176,152,118,0.28)';g.fillRect(wx+ww*.45,wy+wh*.68,ww*.42,wh*.26);}
      g.strokeStyle='#dce2de';g.lineWidth=8;g.strokeRect(wx,wy,ww,wh);
      g.lineWidth=5;g.beginPath();
      g.moveTo(wx,wy+84);g.lineTo(wx+ww,wy+84);
      g.moveTo(wx+ww/2,wy);g.lineTo(wx+ww/2,wy+wh);
      g.moveTo(wx+ww/4,wy+84);g.lineTo(wx+ww/4,wy+wh);
      g.moveTo(wx+ww*3/4,wy+84);g.lineTo(wx+ww*3/4,wy+wh);
      g.stroke();
    }
  });
  const terraceWinMat=new THREE.MeshLambertMaterial({map:terraceWinTex});
  for(let f=2;f<5;f++)box('右楼上层开放走廊后侧铝窗',110.32,3.62+f*3.6+1.80,69.5,.06,2.85,15.6,backWindow);
  for(const [z0,z1] of [[55.8,68.35],[71.75,76.0]]){
    box('二层平台后侧教室窗下墙',107.18,7.68,(z0+z1)/2,.18,.88,z1-z0,white);
    box('二层平台后侧连续窗',107.18,9.08,(z0+z1)/2,.16,1.92,z1-z0,terraceWinMat);
    box('二层平台后侧窗上过梁',107.18,10.49,(z0+z1)/2,.18,.50,z1-z0,white);
  }
  box('二层平台教室门洞过梁',107.18,10.38,70.05,.22,.84,3.40,white);
  // 门洞保留实开口；不使用一整张带门图案的墙封住通行。内侧补木门扇与红底班牌。
  const woodDoorMat=new THREE.MeshLambertMaterial({color:0x4a2d22});
  for(const z of [68.35,71.75])box('二层平台黄色门套',107.04,8.58,z,.09,2.68,.09,new THREE.MeshLambertMaterial({color:0xb8964c}));
  box('二层平台敞开教室木门扇',107.68,8.48,68.44,.92,2.46,.05,woodDoorMat);
  box('二层平台门侧红色班牌',107.07,9.02,68.02,.03,.38,.26,new THREE.MeshLambertMaterial({color:0xa62624}));
  // 照片 20/21 清晰可见二层露台白瓷砖栏板外伸出的 PVC 排水短管及端墙竖向白色雨水管
  const pvcWhite=new THREE.MeshLambertMaterial({color:0xe4e4de});
  for(const sz of [58.6,62.4,66.2,69.2])box('二层露台外沿排水短管',104.14,7.02,sz,.22,.055,.055,pvcWhite);
  const cornerDownpipe=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,18.0,10),pvcWhite);
  cornerDownpipe.position.set(101.35,12.62,52.16);cornerDownpipe.name='东端无窗墙转角白色雨水总管';group.add(cornerDownpipe);
  const seat=new THREE.MeshLambertMaterial({color:0xc3aa54});
  for(let i=0;i<4;i++){
    const z=63.0+i*.65;box('二层平台等候椅座',106.75,7.67,z,.42,.09,.50,seat);
    box('二层平台等候椅背',106.98,8.02,z,.06,.62,.50,seat);
    for(const zz of [z-.18,z+.18])box('二层平台椅脚',106.78,7.43,zz,.035,.40,.035,metal);
  }
  // 照片中桥右侧的无窗端墙，上部为露天平台护栏，底层架空。
  box('短桥右侧无窗端墙',101.5,16.22,56.5,.22,10.8,8.4,white);
  for(const y of [10.82,14.42,18.02,21.62])box('无窗端墙蓝色横线',101.36,y+.04,56.5,.07,.17,8.4,blue);
  box('端墙顶部露台楼板',105.95,21.50,56.5,8.9,.24,8.4,stone);
  rail([101.4,21.62,52.3],[101.4,21.62,60.7],'端墙屋顶露台金属栏杆');
  // 东端连接只有短跨，楼层之间开敞，用金属栏杆而非整面实墙。
  const short=new THREE.Group();short.name='高二东端短跨架空连接';group.add(short);
  short.userData.shortOpenLink={bounds:[101.4,43.8,107.2,51.8],levels:[7.22,10.82,14.42,18.02],span:6.4,upperDeckDepth:2.6,upperOpenRear:true};
  for(const y of [7.22,10.82,14.42,18.02]){
    // 上两层是靠湖一侧的窄桥，后侧透空；原来的整块深板会把照片中的林坡遮成板底。
    const deck=campusBox(short,'高二东端短桥楼板',y>=14?102.7:105.9,y-.12,47.8,2.6,.24,8.0,stone);deck.userData.eastShortBridge={topY:y};
    if(y>=14){
      for(const [a,b] of [[43.8,46.2],[50.8,54.8]])campusBox(short,'上层窄桥两端接回外廊楼板',104.3,y-.12,(a+b)/2,5.8,.24,b-a,stone);
      rail([104.0,y,45.2],[104.0,y,51.4],'短桥后侧通透金属栏杆',short);
    }
    if(y>7.3&&y<14){
      campusBox(short,'低层桥口梯井外缘窄楼板',101.525,y-.12,47.8,.25,.24,8.0,stone);
      for(const [a,b] of [[43.8,45.0],[51.1,51.8]])campusBox(short,'低层桥口梯井侧向连接楼板',103.1,y-.12,(a+b)/2,3.2,.24,b-a,stone);
    }
    if(y>7.3)campusBox(short,'高二短桥蓝色檐口',101.38,y-.08,48.2,.20,.24,6.4,blue);
    // 低层给折返梯留出真实梯井与出入口，上层保持通透的整段护栏。
    if(y>7.3)rail([101.5,y,45.2],[101.5,y,51.4],'短桥通透金属栏杆',short);
  }
  for(const [x,z] of [[101.55,45.0],[107.05,52.0]])box('短跨连接通高白柱',x,12.62,z,.30,18,.30,white);
  const sheetMap=makeTex(128,128,(g,w,h)=>{g.fillStyle='#536f80';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=12){g.fillStyle='#8ca0a7';g.fillRect(i,0,2,h);g.fillStyle='#354e60';g.fillRect(i+9,0,2,h);}},[1,1]);
  const sheet=new THREE.MeshPhongMaterial({map:sheetMap,color:0xc2d4df,shininess:28});
  eastRoofPatch(group,'高二东端连接蓝色压型铁皮顶',[[101.1,21.72,43.6],[107.5,21.94,43.6],[107.5,21.94,52.1],[101.1,21.72,52.1]],sheet);
  for(const z of [44.0,47.8,51.7])campusBeam(group,'东端铁皮棚底细钢梁',[101.2,21.60,z],[107.3,21.82,z],.085,metal);
  // 半层圆弧平台和折返梯在整体平面变形后生成，保持真实通行净宽。
  // 沿水边的窄走道、球头金属栏杆和贴右楼的灰色雨棚。
  rail([103.35,3.62,55.6],[103.35,3.62,72.0],'高二湖边球头金属护栏',group,true);
  rail([104.4,7.22,56.0],[104.4,7.22,69.8],'高二二层露台金属护栏');
  rail([104.4,7.22,75.4],[104.4,7.22,76.0],'高二二层露台金属护栏');
  rail([78,7.22,73.9],[104.2,7.22,73.9],'高二南侧二层露台金属护栏');
  rail([78.5,3.62,71.7],[101.5,3.62,71.7],'高二南岸球头金属护栏',group,true);
  const canopyUndersideTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#3b4346';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=16){g.fillStyle='#4a5357';g.fillRect(0,y,w,4);g.fillStyle='#2a3033';g.fillRect(0,y+11,w,3);}
  },[8,2]);
  const canopy=new THREE.MeshLambertMaterial({map:canopyUndersideTex,color:0x8a9294});
  box('高二沿湖步道薄钢雨棚',103.85,6.26,75.5,2.3,.06,2.2,canopy);
  for(const z of [74.6,76.3]){
    box('沿湖雨棚细钢柱',104.65,4.9,z,.065,2.56,.065,metal);
    campusBeam(group,'沿湖雨棚三角钢撑',[102.75,6.18,z],[104.9,5.78,z],.06,canopy);
  }
  const southCanopy=box('高二南岸沿湖连续钢雨棚',89.5,6.24,73.05,23.2,.05,3.05,canopy);
  southCanopy.rotation.x=0.042;
  // 照片 23 右侧可见南岸钢雨棚下方的三角花梁轻钢桁架细节
  campusBeam(group,'南岸雨棚前缘钢檩条',[78.1,6.14,71.55],[101.2,6.14,71.55],.05,metal);
  for(let x=79;x<=101;x+=3.5){box('南岸雨棚细钢柱',x,4.91,74.55,.065,2.58,.065,metal);
    campusBeam(group,'南岸雨棚三角钢撑',[x,6.16,71.55],[x,5.80,74.2],.05,canopy);
    campusBeam(group,'南岸雨棚横拉杆',[x,6.16,71.55],[x,6.26,74.55],.04,metal);}
  // 湖岸首层与水面共用抬高后的地势；长窗位于首层，不在水面以下贴窗。
  for(let x0=73.4;x0<100.6;x0+=4.1){
    const width=Math.min(3.80,100.6-x0);
    box('北楼临湖首层连续长窗',x0+width/2,5.25,45.16,width,2.78,.10,groundWindows);
    box('北楼临湖首层白色窗台',x0+width/2,3.91,45.23,width,.17,.20,white);
  }
  box('北楼临水实体基脚蓝色带',87.1,3.30,45.24,27.8,.60,.15,blue);
  const waterline=new THREE.MeshLambertMaterial({color:0x627e70});
  box('北楼基脚水线旧痕',87.1,3.14,45.33,27.8,.11,.025,waterline);
  const acMat=new THREE.MeshLambertMaterial({color:0xd5d8cc});
  const fanMat=new THREE.MeshLambertMaterial({color:0x8d9994});
  for(let x=77;x<100;x+=3.7){
    box('高二湖边一层空调外机',x,4.65,45.57,.85,.76,.48,acMat);
    for(let k=0;k<5;k++)box('首层空调外机侧部散热格栅',x+.14+k*.045,4.65,45.82,.014,.50,.015,fanMat);
    const fan=new THREE.Mesh(new THREE.CircleGeometry(.235,28),fanMat);fan.name='首层空调外机圆形风扇';fan.position.set(x-.12,4.65,45.825);group.add(fan);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.214,.233,28),white);ring.name='首层空调风扇白色外圈';ring.position.set(x-.12,4.65,45.835);group.add(ring);
    for(let k=0;k<5;k++){
      const a=k*Math.PI*2/5,blade=box('首层空调风扇叶片',x-.12+Math.cos(a)*.10,4.65+Math.sin(a)*.10,45.84,.16,.055,.007,acMat);blade.rotation.z=a+.5;
    }
    for(const yy of [4.50,4.58,4.66,4.74,4.82])box('首层空调风扇面罩横格栅',x-.12,yy,45.85,.40,.009,.006,white);
    campusBeam(group,'空调连接管',[x+.25,5.02,45.36],[x+.55,6.20,45.36],.04,white);
  }
  // 外廊顶面的圆灯贴着板底，和实拍中的小白圆盘相同，不悬到人物净空内。
  const ceilingLamp=new THREE.MeshLambertMaterial({color:0xe7e6d9,emissive:0x191910});
  for(let f=0;f<5;f++)for(let x=77.8;x<99.9;x+=8.2){
    const fixture=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.035,12),ceilingLamp);
    fixture.name='高二北楼外廊板底圆灯';fixture.position.set(x,3.62+(f+1)*3.6-.28,44.1);group.add(fixture);
  }
  // 排水沟在通路边缘，顶面齐平，避免额外绊住第一人称行走。
  box('高二南岸步道排水沟',91.0,3.635,74.35,25.8,.018,.16,fanMat);
  for(let x=78.3;x<=103.8;x+=.24)box('高二步道排水格栅',x,3.646,74.35,.025,.012,.16,metal);
  const bannerTex=makeTex(1536,160,(g,w,h)=>{g.fillStyle='#bb2430';g.fillRect(0,0,w,h);g.fillStyle='#f2d678';g.textAlign='center';g.textBaseline='middle';g.font='bold 84px KaiTi, Microsoft YaHei';g.fillText('守住心中的一点光，不灭；坚信心中的期盼，不错；执着最后的努力，不败！',w/2,h/2,w-40);});
  const bannerStart=77.5,bannerEnd=100.5;
  const banner=new THREE.Mesh(new THREE.PlaneGeometry(bannerEnd-bannerStart,1.0),new THREE.MeshLambertMaterial({map:bannerTex}));
  banner.position.set((bannerStart+bannerEnd)/2,15.0,45.34);banner.name='高二内院红底金字横幅';group.add(banner);
  const grilleTex=makeTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#a0aaa5';g.lineWidth=.8;
    g.beginPath();for(let x=0;x<w;x+=8){g.moveTo(x,0);g.lineTo(x,h);}g.moveTo(0,64);g.lineTo(w,64);g.stroke();},[14,1]);
  const grilleMat=new THREE.MeshLambertMaterial({map:grilleTex,transparent:true,opacity:.48,depthWrite:false,side:THREE.DoubleSide});
  for(const y of [10.82,14.42,18.02]){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.16),grilleMat);mesh.rotation.y=-Math.PI/2;
    mesh.position.set(101.36,y+2.17,48.3);mesh.name='东端短桥竖向细安全网';group.add(mesh);
  }
  for(let f=1;f<5;f++){
    const start=f<=2?77.55:73.1;
    const grille=new THREE.Mesh(new THREE.PlaneGeometry(100.9-start,2.18),grilleMat);
    grille.name='高二北楼外廊细安全网';grille.position.set((start+100.9)/2,EAST_SCHOOL.baseY+3.6*f+2.27,45.30);group.add(grille);
    if(f>=3){const sideGrille=new THREE.Mesh(new THREE.PlaneGeometry(20.2,2.18),grilleMat);sideGrille.rotation.y=-Math.PI/2;
      sideGrille.name='高二右楼回折外廊细安全网';sideGrille.position.set(106.88,EAST_SCHOOL.baseY+3.6*f+2.27,65.9);group.add(sideGrille);}
  }
  batchStaticBoxes(group);batchStaticBoxes(short);

  function rail(a,b,name,target=group,balls=false){
    const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),len=av.distanceTo(bv),count=Math.ceil(len/(/短桥|露台/.test(name)?.18:.55));
    for(const h of [0.18,.52,1.02])campusBeam(target,name+'横杆',[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.045,metal);
    for(let i=0;i<=count;i++){
      const p=av.clone().lerp(bv,i/count);campusBox(target,name+'立杆',p.x,p.y+.52,p.z,.045,1.04,.045,metal);
      if(balls&&i%3===0){const sphere=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),metal);sphere.name=name+'球头';sphere.position.copy(p).y+=1.08;target.add(sphere);}
    }
  }
}

// 实拍东端为向湖面伸出的半层折返梯，不是沿岸延伸的长直梯。
function buildEastCourtOuterStair(parent,white,stone,metal){
  const group=new THREE.Group();group.name='高二实拍外露斜梯';parent.add(group);
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  const rear=eastCourtPlanPoint(105.2,49.0),rearX=rear[0],cz=rear[1],lane=.62,width=1.08;
  const angle=Math.PI/8,axis=new THREE.Vector3(Math.cos(angle),0,Math.sin(angle)),across=new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
  const front=new THREE.Vector3(rearX,0,cz).addScaledVector(axis,-3.6);
  const cornerPoint=(u,v)=>front.clone().addScaledVector(axis,u).addScaledVector(across,v);
  const steel=new THREE.MeshPhongMaterial({color:0x8c9791,shininess:65});
  const blue=new THREE.MeshLambertMaterial({color:0x73adc3});
  const routes=[];
  // 两层梯均先向西上半层，在圆弧平台折返后向东到下一层短桥。
  for(let floor=0;floor<2;floor++){
    const y=3.62+floor*3.6,mid=y+1.8;
    const a=new THREE.Vector3(rearX,y,cz).addScaledVector(across,-lane),b=cornerPoint(0,-lane);b.y=mid;
    const c=cornerPoint(0,lane);c.y=mid;const d=new THREE.Vector3(rearX,y+3.6,cz).addScaledVector(across,lane);
    const turn=cornerPoint(-.55,0);turn.y=mid;
    routes.push({floor:floor+1,start:a.toArray(),turnIn:b.toArray(),turnOut:c.toArray(),end:d.toArray(),turn:turn.toArray()});
    for(const [flight,[from,to]] of [[a,b],[c,d]].entries()){
      const delta=to.clone().sub(from),run=Math.hypot(delta.x,delta.z),yaw=Math.atan2(delta.x,delta.z),side=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
      for(let i=0;i<12;i++){
        const p=from.clone().lerp(to,(i+.5)/12),top=from.y+(i+1)*.15;
        const step=box('高二圆弧平台折返楼梯踏步',p.x,top-.085,p.z,width,.17,run/12+.012,stone);step.rotation.y=yaw;
        step.userData.courtStair={floor:floor+1,flight,index:i+1,topY:top};
      }
      const slab=box('东梯白瓷砖斜梯底板',(from.x+to.x)/2,(from.y+to.y)/2-.21,(from.z+to.z)/2,width,.14,delta.length(),white);
      slab.rotation.y=yaw;slab.rotateX(-Math.atan2(to.y-from.y,run));
      for(const sign of [-1,1]){
        const aa=from.clone().addScaledVector(side,sign*(width/2+.015)),bb=to.clone().addScaledVector(side,sign*(width/2+.015));
        for(const h of [.12,1.02])campusBeam(group,'东梯折返斜扶手',[aa.x,aa.y+h,aa.z],[bb.x,bb.y+h,bb.z],.045,steel);
        for(let i=0;i<=12;i++){const p=aa.clone().lerp(bb,i/12);box('东梯扶手细竖杆',p.x,p.y+.54,p.z,.028,.96,.028,steel);}
      }
    }
    const shape=new THREE.Shape();shape.moveTo(.10,-1.22);shape.lineTo(0,-1.22);
    shape.absellipse(0,0,1.28,1.22,-Math.PI/2,-Math.PI*1.5,true);shape.lineTo(.10,1.22);shape.closePath();
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.22,bevelEnabled:false,curveSegments:32});geo.rotateX(-Math.PI/2);geo.rotateY(-angle);geo.translate(front.x,0,front.z);
    const landing=new THREE.Mesh(geo,stone);landing.position.y=mid-.22;landing.name='高二东端圆弧楼梯平台';landing.userData.roundLandingY=mid;group.add(landing);
    // 实心弧形栏板和浅蓝檐带向湖面凸出，梯下留空，圆头不封成教室。
    const points=[];for(let i=0;i<=48;i++){const t=-Math.PI/2-Math.PI*i/48,p=cornerPoint(1.28*Math.cos(t),1.22*Math.sin(t));points.push([p.x,p.z]);}
    for(let i=0;i<points.length-1;i++){
      const a=points[i],b=points[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
      const wall=box('东梯圆弧白瓷砖半层护壁',(a[0]+b[0])/2,mid+.50,(a[1]+b[1])/2,.16,1.0,len+.015,white);wall.rotation.y=yaw;
      const trim=box('圆弧楼梯平台浅蓝檐带',(a[0]+b[0])/2,mid-.06,(a[1]+b[1])/2,.18,.19,len+.015,blue);trim.rotation.y=yaw;
    }
  }
  // 后端平台直接接短桥与二层露台；前端转身通过半圆，不放横墙堵路。
  for(const y of [3.62,7.22,10.82])box('东梯后端入楼平台',rearX+.70,y-.12,cz,2.2,.24,3.1,stone);
  for(const z of [cz-1.45,cz+1.45])box('东梯后侧承托白柱',rearX+1.75,7.22,z,.20,7.2,.20,white);
  group.userData.stairRoute={start:routes[0].start,end:routes[0].end};
  group.userData.switchback={direction:'west-up-east-up',handedness:'inner-first-outer-second',planAngleDegrees:22.5,routes,landingLevels:[5.42,9.02],treads:48};
  batchStaticBoxes(group);
}

// 俯视图右端的圆头，不能用一块矩形端楼替代。
function buildEastSatelliteRoundEnd(parent,white,stone,facade){
  const points=[[110.4,51.6],[116.1,51.6]];
  for(let i=1;i<=40;i++){const a=-Math.PI/2+Math.PI*i/40;points.push([116.1+5.7*Math.cos(a),69.2+17.6*Math.sin(a)]);}
  points.push([110.4,86.8]);
  const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:18,bevelEnabled:false});geometry.rotateX(-Math.PI/2);
  // 俯视图右端的圆头，内侧朝向开放走廊的直墙用白瓷砖，避免在外挑露台后方画出假外窗。
  const nonIdx=geometry.index?geometry.toNonIndexed():geometry;
  if(nonIdx!==geometry)geometry.dispose();
  const np=nonIdx.attributes.position,nuv=nonIdx.attributes.uv,triCount=np.count/3;
  const gBuckets=[[],[],[]],edges=[];let offset=0;
  points.forEach((a,i)=>{const b=points[(i+1)%points.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);edges.push({a,b,len,offset,inner:i===points.length-1});offset+=len;});
  for(const part of nonIdx.groups){
    for(let i=part.start;i<part.start+part.count;i+=3){
      if(part.materialIndex===0){gBuckets[0].push(i);continue;}
      let cx=0,cz=0;for(let j=0;j<3;j++){cx+=np.getX(i+j)/3;cz+=np.getZ(i+j)/3;}
      let edge=null,best=Infinity;
      for(const e of edges){const dx=e.b[0]-e.a[0],dz=e.b[1]-e.a[1],t=THREE.MathUtils.clamp(((cx-e.a[0])*dx+(cz-e.a[1])*dz)/(e.len*e.len),0,1),d=Math.hypot(cx-e.a[0]-t*dx,cz-e.a[1]-t*dz);if(d<best){best=d;edge=e;}}
      for(let j=0;j<3;j++){const x=np.getX(i+j),z=np.getZ(i+j),t=((x-edge.a[0])*(edge.b[0]-edge.a[0])+(z-edge.a[1])*(edge.b[1]-edge.a[1]))/edge.len;nuv.setXY(i+j,(edge.offset+t)/35,np.getY(i+j)/18);}
      gBuckets[edge.inner?2:1].push(i);
    }
  }
  const pArr=[],nArr=[],uArr=[],nn=nonIdx.attributes.normal;
  const sortedGeo=new THREE.BufferGeometry();let cur=0;
  gBuckets.forEach((tris,mIdx)=>{
    if(!tris.length)return;
    for(const t of tris)for(let j=0;j<3;j++){
      pArr.push(np.getX(t+j),np.getY(t+j),np.getZ(t+j));
      nArr.push(nn.getX(t+j),nn.getY(t+j),nn.getZ(t+j));
      uArr.push(nuv.getX(t+j),nuv.getY(t+j));
    }
    sortedGeo.addGroup(cur,tris.length*3,mIdx);cur+=tris.length*3;
  });
  nonIdx.dispose();
  sortedGeo.setAttribute('position',new THREE.Float32BufferAttribute(pArr,3));
  sortedGeo.setAttribute('normal',new THREE.Float32BufferAttribute(nArr,3));
  sortedGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uArr,2));
  sortedGeo.computeBoundingBox();sortedGeo.computeBoundingSphere();
  const body=new THREE.Mesh(sortedGeo,[stone,facade,white]);body.name='高二右楼东向回折教室体量';body.position.y=EAST_SCHOOL.baseY;parent.add(body);
  const foundationGeo=new THREE.ExtrudeGeometry(shape,{depth:EAST_SCHOOL.baseY,bevelEnabled:false});foundationGeo.rotateX(-Math.PI/2);
  const foundation=new THREE.Mesh(foundationGeo,new THREE.MeshLambertMaterial({color:0xa6a495}));foundation.name='高二圆头楼抬高地势实体地基';parent.add(foundation);
  const roofShape=new THREE.Shape();roofShape.moveTo(104.4,-51.6);roofShape.lineTo(116.1,-51.6);
  for(let i=1;i<=40;i++){const a=-Math.PI/2+Math.PI*i/40;roofShape.lineTo(116.1+5.7*Math.cos(a),-(69.2+17.6*Math.sin(a)));}
  roofShape.lineTo(104.4,-86.8);roofShape.closePath();
  const roofGeo=new THREE.ExtrudeGeometry(roofShape,{depth:.3,bevelEnabled:false});roofGeo.rotateX(-Math.PI/2);
  const roof=new THREE.Mesh(roofGeo,stone);roof.position.y=EAST_SCHOOL.baseY+18.0;roof.name='高二右楼圆头曲线平屋面';parent.add(roof);
}
