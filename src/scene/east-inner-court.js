// 卫星轮廓：北楼保持直线，南楼先直后弯，东端收成明显窄口。
// 西侧入口为锚点。平面比例按俯视参考估计，所有岸线与楼体共用此映射。
function eastCourtPlanPoint(x,z){
  const [lx,lz]=eastLocalCourtPoint(x,z),p=eastWorldPoint(lx,0,lz);
  return [p.x,p.z];
}
function eastLocalCourtPoint(x,z){
  const u=Math.max(0,x-76),t=THREE.MathUtils.clamp((x-87)/27,0,1);
  const bend=t*t*(3-2*t),d=Math.max(0,z-45.2);
  const joinRelief=1.6*THREE.MathUtils.smoothstep(x,98,102)*(1-THREE.MathUtils.smoothstep(x,107,114))*THREE.MathUtils.smoothstep(z,45.2,51.6)*(1-THREE.MathUtils.smoothstep(z,61,95));
  // 西南端的收拢必须缓慢完成；4.5m内压缩整段26m岸线会出现负导数和反向护栏。
  const wingScale=z>45.2?1-.20*Math.max(THREE.MathUtils.smoothstep(x,69.4,73.1),THREE.MathUtils.smoothstep(z,60,74.8)):1;
  // 收窄的是内院；南楼内墙之外的教室进深不能被一起挤扁。
  const taperDepth=Math.min(d,74.8-45.2);
  // 东端长窗正面约三层楼高的宽度。湖岸转弯后给走廊和长窗房留足进深，
  // 保持短桥的起止位置与北侧直楼不动。继续向外的教室采用平移。
  const terraceRelief=.28*THREE.MathUtils.smoothstep(x,100,109)*THREE.MathUtils.clamp(z-51.6,0,23.2);
  return [x+.25*u-.65*Math.max(0,x-105)+.06*bend*d,45.2+(z-45.2-.76*bend*taperDepth)*wingScale+joinRelief+terraceRelief];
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
      p.fromBufferAttribute(a,i).applyMatrix4(matrix);const q=eastLocalCourtPoint(p.x,p.z);
      p.x=q[0];p.z=q[1];p.applyMatrix4(back);a.setXYZ(i,p.x,p.y,p.z);
    }
    // Large quads become tapered prisms, so they must not enter the unit-box batching path.
    g.type='BufferGeometry';a.needsUpdate=true;
    if(g.attributes.normal)g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
  }
  function canUseAffine(size,bounds){
    // 前后跨越转弯的长构件，不能仅用中心切线作近似。细横杆与檐边同样细分。
    if(size.x*size.z>4)return false;
    if(size.x>2&&bounds.max.x>87)return false;
    if(size.z>2&&bounds.max.z>45.2&&(bounds.max.x>97||bounds.min.x<74.1))return false;
    return true;
  }
  function localAffine(center){
    const e=.001,[x,z]=eastLocalCourtPoint(center.x,center.z);
    const dx=eastLocalCourtPoint(center.x+e,center.z),dz=eastLocalCourtPoint(center.x,center.z+e);
    const xx=(dx[0]-x)/e,xz=(dz[0]-x)/e,zx=(dx[1]-z)/e,zz=(dz[1]-z)/e;
    return new THREE.Matrix4().set(xx,0,xz,x-xx*center.x-xz*center.z,0,1,0,0,zx,0,zz,z-zx*center.x-zz*center.z,0,0,0,1);
  }
  for(const o of items){
    // 凹形楼板先弯折轮廓再三角化。它已在最终平面，不能再变形一次。
    if(o.userData.eastMappedDeck||o.userData.eastMappedClassroom||o.userData.eastRigidEntry)continue;
    const base=inverse.clone().multiply(o.matrixWorld);o.geometry.computeBoundingBox();
    if(o.isInstancedMesh){
      const parts=o.userData.parts,kept=[];let count=0;
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,instance);const matrix=base.clone().multiply(instance);
        const bounds=o.geometry.boundingBox.clone().applyMatrix4(matrix),size=bounds.getSize(new THREE.Vector3());
        if(bounds.max.x<=76&&bounds.max.z<=45.2){o.setMatrixAt(count++,instance);if(parts)kept.push(parts[i]);continue;}
        if(!canUseAffine(size,bounds)){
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
      if(o.geometry.type==='BoxGeometry'&&canUseAffine(size,bounds)){
        const affine=localAffine(bounds.getCenter(new THREE.Vector3())),parent=inverse.clone().multiply(o.parent.matrixWorld).invert();
        o.matrix.copy(parent.multiply(affine).multiply(base));o.matrixAutoUpdate=false;
      }else o.geometry=deform(o.geometry,base);
    }
    if(o.userData.lake){
      const lake=o.userData.lake,outline=lake.outline;
      lake.guardSegments=outline.flatMap((a,i)=>lakeRailSegments(a,outline[(i+1)%outline.length],lake.railOpenings))
        .map(pair=>pair.map(([x,z])=>eastLocalCourtPoint(x,z)));
      o.userData.lake.outline=o.userData.lake.outline.map(([x,z])=>eastLocalCourtPoint(x,z));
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
    const lakeShape=new THREE.Shape(points),bankShape=new THREE.Shape(bank.userData.outerOutline.map(([x,z])=>{const p=eastLocalCourtPoint(x,z);return new THREE.Vector2(p[0],-p[1]);}));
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
      const [cx,cz]=eastLocalCourtPoint(82.1+(k%5)*3.32,54.72+Math.floor(k/5)*8.10);
      const rx=1.28+(k%3)*.28,rz=(1.08+((k+1)%3)*.28)*(k%5===4?.68:1);
      const spd=.28+(k%4)*.083,ph=k*.78;
      fg.position.set(cx+rx,2.72+(k%3)*.06,cz);water.parent.add(fg);
      koiList.push({group:fg,tail,cx,cz,baseY:2.72+(k%3)*.06,rx,rz,speed:spd*(k%2?1:-1),phase:ph});
    }
    water.userData.koiFish=koiList;
  }
  const link=root.getObjectByName('高二东端短跨架空连接');
  if(link){const a=eastLocalCourtPoint(104.3,45.2),b=eastLocalCourtPoint(104.3,51.6);link.userData.shortOpenLink.span=Math.hypot(b[0]-a[0],b[1]-a[1]);}
  root.userData.layout.courtPlan={wingGapScale:.80,westAnchor:76,northAnchor:45.2,eastTaper:.76,obliqueOffset:.06,eastLengthScale:1.25,endLengthScale:.60,bendStart:87,bendEnd:114,eastJoinRelief:1.6,reliefFadeZ:[61,95],terraceRelief:[100,109,.28]};
  root.updateMatrixWorld(true);
}

/* 四张向东内院照片：北侧直楼、右侧回折楼、东端短桥和弧形楼梯。 */
function buildEastInnerCourt(parent,white,stone,blue,metal){
  // 走廊下表面的颜色与原来的灰绿板底一致。教室本身等楼翼变形后再建。
  const soffit=new THREE.MeshLambertMaterial({color:0x829084});
  parent.traverse(o=>{
    if(o.isMesh&&(o.name==='内院外廊楼板'||o.name==='高二开放连接处楼板'))
      o.material=[stone,stone,stone,soffit,stone,stone];
  });
  const group=new THREE.Group();group.name='高二内院四图校准结构';parent.add(group);
  group.userData.layout={northBlock:'straight',rightBlock:'curved-south-wing-with-rounded-end',
    shortLink:{x0:101.4,x1:107.2,z0:43.8,z1:51.8,levels:[7.22,10.82,14.42,18.02]},
    terraceY:7.22,roundLanding:{type:'world-space-switchback-half-landings',levels:[5.42,9.02]},
    waterClearX:103.325,groundWalkX:[103.9,105.2],oldFullCourtSpansRemoved:true};
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  // 东端与长翼共用楼板标高。原折角井已补回，湖侧弧梯仍保留独立洞口。
  buildEastSatelliteRoundEnd(group,stone);
  box('高二右楼南端实体地基',107.05,EAST_SCHOOL.baseY/2,82,7.3,EAST_SCHOOL.baseY,9.6,stone);
  // 折角间楼板铺到 103.4，沿原边接到圆头。
  classroomPlates(group,'高二右楼南端转角教室',classroomRect(103.40,110.4,77.2,86.8),
    EAST_SCHOOL.baseY,3.6,5,{east:true,offset:.02,firstSkin:.02,thickness:.24});

  // 水边斜面长窗。先在原始局部平面按两端点放置，后续楼板、窗框和栏杆一起随湖岸弯折。
  function face(name,a,b,y,thickness,height,material){
    const [dx,dz]=[b[0]-a[0],b[1]-a[1]];
    const m=box(name,(a[0]+b[0])/2,y,(a[1]+b[1])/2,thickness,height,Math.hypot(dx,dz)+.012,material);
    m.rotation.y=Math.atan2(dx,dz);return m;
  }
  const glassStart=[101.43,51.78],glassCorner=[97.56,65.95];
  // 窗房向北伸到梯旁。靠水一侧的悬挑窗台下设浅色基梁和蓝砖驳岸。
  face('东端长窗下贴水白梁',glassStart,glassCorner,3.65,.51,.34,white);
  face('东端长窗下蓝砖墙基',glassStart,glassCorner,3.28,.44,.46,blue);
  face('右楼水边长窗下墙',glassStart,glassCorner,4.08,.30,.92,white);
  face('长窗底部浅色窗台',glassStart,glassCorner,4.56,.39,.1,white);
  face('右楼长窗房顶梁',glassStart,glassCorner,6.75,.35,.54,white);
  face('长窗房左侧实墙',glassStart,[103.55,51.78],5.32,.24,3.4,white);
  const blankCorner=[97.62,70.51];
  face('长窗房尽端白墙',glassCorner,blankCorner,5.32,.24,3.4,white);
  face('长窗房转角白墙',blankCorner,[103.55,70.18],5.32,.24,3.4,white);
  face('长窗房转角蓝色驳岸',glassCorner,blankCorner,3.32,.43,.59,blue);
  face('长窗房转角窗台收口',glassCorner,blankCorner,3.73,.45,.31,white);
  // 从弧形用餐区可直接进到临水长窗。原通长步道墙和卷闸改为两根承重柱及同一根顶梁。
  box('长窗房临廊连续顶梁',103.55,6.79,60.98,.26,.46,18.4,white);
  for(const z of [54.6,66.15])box('临湖配餐柱',103.55,5.275,z,.27,3.27,.28,white);
  // 完成面接到走廊，原侧墙拆除后不能留下窄缝或露水。
  deck([[103.52,51.78],[104.52,51.78],[104.52,70.18],[103.52,70.18]],3.638,'东厅临廊补齐地坪',true);
  const silver=new THREE.MeshPhongMaterial({color:0xb5bfbc,shininess:62});
  const tileBase=new THREE.MeshLambertMaterial({color:0xdddcd5});
  // 长窗末端的蓝棚斜撑原先伸入室内。仅封闭配餐区梁下，室外雨棚、岸线及弧梯均不调整。
  // 在压型板、花梁投影下方包边，净高按最低弦杆预留。
  const soffitEdge=[[97.78,67.86],[101.12,68.76],[101.12,70.31],[97.78,70.48]];
  deck(soffitEdge,6.13,'东厅配餐区末端吊顶',true);
  for(let j=0;j<2;j++)face('东厅室内收边梁',soffitEdge[j],soffitEdge[j+1],6.45,.094,1.11,tileBase);
  for(const [a,b]of [[54.88,61.1],[66.33,69.5]]){
    const z=(a+b)*.5;
    box('弧形东厅配餐柜',102.79,4.084,z,.77,.86,b-a,tileBase);
    box('东厅不锈钢工作台',102.79,4.56,z,.911,.092,b-a+.08,silver);
    box('配餐柜贴墙挡边',103.198,4.735,z,.066,.286,b-a,silver);
    for(let u=a+.23;u<b;u+=.98)box('配餐柜立边',102.39,4.06,u,.03,.80,.014,silver);
    box('东厅取餐灯管',101.13,6.71,z,.16,.055,1.88,white);
  }
  // 三段临水外窗与东厅取餐通道在同一平面映射中开洞。
  deck([glassStart,glassCorner,blankCorner,[103.55,70.18],[103.55,51.78]],3.64,'临湖首层长窗房地坪',true);
  box('南侧长窗房上方二层露台',91.2,7.10,75.55,26.4,.24,3.3,stone);
  // 照片 20、21。上层瓷砖栏板和立柱共用走廊外沿。二层临湖露台更宽，
  // 转角另外挑出一小段。下方长窗后退，首层走道从挑板下方穿过。
  const galleryX=104.55,terraceX=101.02,projectX=96.98;
  const blindStart=[102.06,52.16],blindEnd=[103.16,62.03];
  // 楼翼从短桥的无窗山墙朝湖面方向斜出，再绕圆角转向南翼。位于
  // 下层的露台更宽。正对短桥时应当能看见右侧这整段的水平腰线。
  const turn=new THREE.QuadraticBezierCurve3(new THREE.Vector3(98.66,0,71.05),
    new THREE.Vector3(98.16,0,72.43),new THREE.Vector3(99.10,0,73.41));
  const corner=[blindEnd,...turn.getPoints(10).map(p=>[p.x,p.z]),[99.76,74.8]];
  // 这条回廊向南接在长楼最后一根白柱上。内侧留出实拍二层露台上方的小天井，
  // 不把内凹的板边直接当成正面栏板，也不让曲线与后方楼板之间露出窄缝。
  const recess=[[galleryX,74.8],[galleryX,71.28],[102.05,71.02],[102.05,74.80]];
  function deck(points,y,name,indoor=false,level=0){
    const path=[];
    // 必须在弯折后剖分，长对角线穿过拐点时会使预先生成的三角形翻面。
    points.forEach(([x,z],i)=>{
      const [a,b]=points[(i+1)%points.length];
      const n=Math.ceil(Math.hypot(x-a,z-b)/.48);
      for(let j=0;j<n;j++){
        const [u,v]=eastLocalCourtPoint(x+(a-x)*j/n,z+(b-z)*j/n);
        path.push(new THREE.Vector2(u,-v));
      }
    });
    const shape=new THREE.Shape(path);shape.closePath();
    if(level)eastMarked.cutUpper(shape,level);
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false});geo.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(geo,stone);m.position.y=y-.24;m.name=name;
    if(indoor)m.userData.eastMappedClassroom=true;
    else m.userData.eastMappedDeck=true;
    group.add(m);return m;
  }
  box('高二右楼东翼走廊楼板',107.4,3.50,64.4,6,.24,25.6,stone);
  // 楼板顺着弧墙转折后，桥后侧到外廊之间还需要一段斜接平台。
  for(const y of [7.22,10.82])
    box('高二短桥右侧入楼转角平台',108.35,y-.13,50.52,3.90,.26,3.96,stone);
  for(let f=3;f<=6;f++){
    const y=f*3.6+.02;
    deck([blindStart,[110.4,51.6],[110.4,77.2],[galleryX,77.2],...recess,...corner.slice().reverse()],y,'高二右楼圆角连续走廊楼板',false,f);
    for(let i=1;i<corner.length;i++){
      const a=corner[i-1],b=corner[i];
      if(f<6)face('右楼回折圆角白瓷砖护壁',a,b,y+.56,.20,1.02,white);
      face('右楼回折圆角浅蓝檐带',a,b,y-.034,.246,.24,blue);
      face('高二回折廊瓷砖封边梁',a,b,y-.201,.22,.116,white);
    }
    for(let i=1;i<recess.length;i++){
      const a=recess[i-1],b=recess[i];
      face('回折廊内天井封边梁',a,b,y-.18,.26,.34,white);
      if(f===6)rail([a[0],y,a[1]],[b[0],y,b[1]],'东端天井屋面细栏杆');
    }
    if(f<6){
      box('高二右楼回折走廊白柱',galleryX+.12,y+1.8,74.65,.28,3.6,.36,white);
    }else{
      for(let i=1;i<corner.length;i++){
        const [a,b]=[corner[i-1],corner[i]];
        rail([a[0],y,a[1]],[b[0],y,b[1]],'回折廊顶部细金属栏杆');
      }
    }
  }
  const frontEdge=[[104.4,52.8],[terraceX,50.80],[projectX,65.90],
    [97.06,71.35],[99.32,73.9],[104.4,73.9]];
  const terrace=deck([[104.4,51.6],[110.4,51.6],[110.4,77.2],[104.4,77.2],...frontEdge.slice().reverse()],7.22,'高二二楼桥口额外外挑小平台');
  terrace.userData.projectedTerrace={topY:7.22,upperEdgeX:galleryX,projectedEdgeX:projectX};
  const railNames=['二楼桥口斜接护栏','高二二层露台金属护栏','二楼桥口小平台斜边护栏','二楼桥口小平台临湖护栏'];
  for(let i=0;i<railNames.length;i++){
    const a=frontEdge[i],b=frontEdge[i+1];
    rail([a[0],7.22,a[1]],[b[0],7.22,b[1]],railNames[i]);
    face('二层外挑平台白瓷砖厚边',a,b,7.02,.38,.46,white);
    face('二层外挑平台浅蓝底边',a,b,6.72,.39,.19,blue);
  }
  // 二层露台后的斜窗及三至五层回折窗均由教室分间生成。
  // 照片 20/21 清晰可见二层露台白瓷砖栏板外伸出的 PVC 排水短管及端墙竖向白色雨水管
  const pvcWhite=new THREE.MeshLambertMaterial({color:0xe4e4de});
  for(const sz of [56.4,59.8,63.2,66.6]){
    const x=THREE.MathUtils.lerp(terraceX,projectX,(sz-50.80)/15.10);
    box('二层露台外沿排水短管',x-.25,7.02,sz,.34,.055,.055,pvcWhite).rotation.z=.13;
  }
  for(const z of [58.46,63.28]){
    const x=THREE.MathUtils.lerp(terraceX,projectX,(z-50.80)/15.10);
    const tip=box('露台排水管外伸端',x-.37,6.994,z,.46,.082,.085,pvcWhite);
    tip.rotation.z=.16;
  }
  // 照片 20 中东梯贴近白墙的一侧有贯穿两层的雨水管。
  const rainX=glassStart[0]-.45,rainZ=glassStart[1]+.42;
  const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.073,.073,6.41,12),pvcWhite);
  pipe.position.set(rainX,6.956,rainZ);pipe.name='露台外缘白色落水管';group.add(pipe);
  for(const [y,z] of [[3.83,rainZ+.23],[10.13,rainZ-.22]])
    campusBeam(group,'外挑平台落水管弯头',[rainX,y,rainZ],[rainX+.31,y,z],.118,pvcWhite);
  const cornerDownpipe=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,10.8,10),pvcWhite);
  cornerDownpipe.position.set(blindStart[0]-.16,16.22,blindStart[1]);cornerDownpipe.name='东端无窗墙转角白色雨水总管';group.add(cornerDownpipe);
  const seat=new THREE.MeshLambertMaterial({color:0xc3aa54});
  const upperBack=[[104.3,61.78],[101.45,70.25]];
  // 21 号近照的转角内墙有一扇黄框侧门。门套和过梁与瓷砖铺面分别成形。
  const ochre=new THREE.MeshLambertMaterial({color:0xb69d51});
  const darkReveal=new THREE.MeshLambertMaterial({color:0x433930});
  function terraceReturn(y,start){
    const a=[101.66,71.05],b=[101.66,72.13],c=[101.66,73.94],d=[101.66,74.86];
    for(const [u,v] of [[start,a],[a,b],[c,d],[d,[102.22,74.86]]])
      face('高二回折廊转角实墙',u,v,y+1.70,.24,3.40,white);
    face('折角黄框门上白瓷砖梁',b,c,y+2.97,.24,.86,white);
    face('折角门洞阴影',[101.80,b[1]],[101.80,c[1]],y+1.28,.06,2.56,darkReveal);
    for(const z of [b[1],c[1]]){
      box('折角门洞侧边',101.67,y+1.29,z,.35,2.58,.12,white);
      box('折角侧门黄色外框',101.48,y+1.29,z,.06,2.58,.09,ochre);
    }
    box('折角侧门上框',101.48,y+2.56,73.035,.06,.085,1.9,ochre);
    box('折角侧门小班牌',101.52,y+1.91,71.55,.06,.27,.29,metal);
    face('折角外廊门楣',a,d,y+3.26,.37,.32,white);
    // 折角梯移回直翼末跨。东端转角只保留通道梁和外侧短墙，前面接教室外廊。
    box('折角门旁南向瓷砖墙',101.24,y+1.68,74.79,1.24,3.36,.25,white);
    box('南翼折角走廊过梁',101.6,y+3.10,77.22,3.62,.62,.30,white);
    box('南楼转角收边短墙',102.46,y+1.26,77.22,2.88,2.52,.22,white);
    const light=new THREE.Mesh(new THREE.CylinderGeometry(.107,.107,.046,16),pvcWhite);
    light.name='折角外廊吸顶圆灯';light.position.set(100.31,y+3.342,72.25);group.add(light);
  }
  // 露台靠内是窗、木门和一排椅子，门外留出到原有通道的折返空间。
  const windowStart=[103.76,58.35],windowEnd=[101.76,68.72];
  const windowX=z=>THREE.MathUtils.lerp(windowStart[0],windowEnd[0],(z-windowStart[1])/(windowEnd[1]-windowStart[1]));
  terraceReturn(7.22,[101.31,70.56]);
  const roomPlaque=new THREE.MeshLambertMaterial({color:0xac772a});
  box('露台侧门班牌',101.64,9.17,68.32,.09,.48,.51,roomPlaque);
  box('露台班牌白色内芯',101.58,9.17,68.32,.036,.32,.37,white);
  box('露台班牌上沿',101.57,9.39,68.32,.038,.11,.43,new THREE.MeshLambertMaterial({color:0xa72723}));
  for(let f=1;f<5;f++){
    const y=f*3.60+3.62;
    const a=[105.20,61.0],b=[103.31,69.34];
    for(const k of f===1?[.14,.64]:[.78]){
      const x=a[0]+k*(b[0]-a[0]),z=a[1]+k*(b[1]-a[1]);
      box('露台外廊板底灯',x,y+3.29,z,.21,.062,.88,new THREE.MeshLambertMaterial({color:0xccc7bb}));
    }
  }
  for(let i=0;i<5;i++){
    const z=64.78+i*.69,x=windowX(z)-.42;
    box('二层平台等候椅座',x,7.67,z,.39,.09,.62,seat).rotation.y=-.24;
    box('二层平台等候椅背',x+.18,7.94,z,.06,.36,.62,seat).rotation.y=-.24;
    for(const dz of [-.21,.21])for(const dir of [-1,1])box('二层平台椅脚',x+dir*.13,7.43,z+dz,.035,.43,.038,metal);
  }
  for(const [postX,z] of [[102.33,56.4],[galleryX+.12,74.65]]){
    const end=107.2;
    box('露台白瓷砖矩形承托柱',postX,8.91,z,.30,3.38,.41,white);
    box('高二外廊柱头横梁',(postX+end)/2,10.46,z,end-postX+.31,.34,.36,white);
  }
  face('短桥东侧端墙底梁',blindStart,blindEnd,10.65,.29,.26,white);
  for(const [x,z] of [glassStart,glassCorner])box('沿湖长窗房转角墙垛',x,5.32,z,.54,3.39,.57,white);
  // 三至五层是斜向楼梯。沿外廊保留端墙和回折至南翼的通路，撤掉梯洞内的窗柱。
  for(let f=2;f<5;f++){
    const y=3.62+f*3.6;
    const b=upperBack[1];
    terraceReturn(y,b);
    face('天井内侧白墙',recess[1],recess[2],y+1.69,.18,3.38,white);
    for(const [p,z] of [[101.48,70.25]]){
      box('临廊窗带角柱',p,y+1.69,z,.28,3.38,.38,white);
    }
  }
  // 照片中桥右侧的无窗端墙，上部为露天平台护栏，底层架空。
  face('短桥右侧无窗端墙',blindStart,blindEnd,16.22,.22,10.8,white);
  for(const y of [10.82,14.42,18.02,21.62])
    face('无窗端墙蓝色横线',blindStart,blindEnd,y-.02,.25,.20,blue);
  rail([blindStart[0],21.62,blindStart[1]],[blindEnd[0],21.62,blindEnd[1]],'端墙屋顶露台金属栏杆');
  // 东端连接只有短跨，楼层之间开敞，用金属栏杆而非整面实墙。
  const short=new THREE.Group();short.name='高二东端短跨架空连接';group.add(short);
  short.userData.shortOpenLink={bounds:[101.4,43.8,107.2,51.8],levels:[7.22,10.82,14.42,18.02],span:6.4,upperDeckDepth:2.6,upperOpenRear:true};
  for(const y of [7.22,10.82,14.42,18.02]){
    // 上两层是靠湖一侧的窄桥，后侧透空；原来的整块深板会把照片中的林坡遮成板底。
    // 低两层仅保留直通的桥面。梯口的斜边在折返梯完成变换后按踏步边线拼入。
    if(y>=14){
      // 接桥与回折翼的板缝以同一条斜线相接，桥背两侧只在临空处转折。
      // 同一片轮廓一直伸到无窗墙首柱，避免在原来两块方板相接处踩空。
      const surface=deck([[101.4,45.2],[104,45.2],[104,51.4],[107.03,51.4],[110.05,51.64],[110.05,52.24],
        [104.6,52.54],[102.06,52.54],[102.06,52.16],[101.4,52.16]],y,'高二东端短桥楼板');
      surface.userData.eastShortBridge={topY:y};
      short.add(surface);
      rail([104.0,y,45.2],[104.0,y,51.4],'短桥后侧通透金属栏杆',short);
      rail([104.0,y,45.2],[105.0,y,45.2],'短桥后侧接北廊折栏',short);
      rail([105.0,y,42.74],[105.0,y,45.2],'短桥北楼端护栏',short);
      rail([104.0,y,51.4],[107.03,y,51.4],'短桥后侧接弧翼折栏',short);
      rail([107.03,y,51.4],[110.05,y,51.64],'短桥后侧接弧翼折栏',short);
      rail([101.5,y,51.4],[102.06,y,52.16],'短桥湖侧转角收栏',short);
    }else{
      const surface=campusBox(short,'高二东端短桥楼板',106.62,y-.12,47.8,1.16,.24,8,stone);
      surface.userData.eastShortBridge={topY:y};
    }
    // 14 号片 8.53–9.20 秒和临湖正照。三层的前缘退到踏步顶端，
    // 不能把上两层的窄桥、蓝檐、格栅或横栏投到下方半层的正上空。
    if(y>=14){
      campusBox(short,'高二短桥蓝色檐口',101.38,y-.08,48.44,.20,.24,6.96,blue);
      rail([101.5,y,45.2],[101.5,y,51.4],'短桥通透金属栏杆',short);
    }
  }
  for(const [x,z] of [[101.55,45.0],[107.05,52.0]])box('短跨连接通高白柱',x,12.62,z,.30,18,.30,white);
  // 圆台下沿的窗带末端和通高柱之间仍有一扇深色侧窗。
  box('北楼长窗房东端窗肩',101.08,5.33,45.11,1.08,3.42,.19,white);
  box('北楼梯后窗下墙',102.94,4.00,45.11,2.74,.76,.19,white);
  // 楼梯后方是开敞连接层，采用通透侧窗。
  const stairGlass=new THREE.MeshPhongMaterial({color:0xb1ccd1,transparent:true,opacity:.2,depthWrite:false});
  box('北楼梯后侧向深窗',102.94,5.47,45.11,2.74,2.21,.045,stairGlass);
  for(const dx of [-1.37,-.68,0,.68,1.37])box('梯旁侧窗铝梃',102.94+dx,5.47,45.11,.05,2.21,.10,metal);
  box('北楼梯后窗贴顶过梁',102.94,6.79,45.11,2.74,.49,.19,white);
  // 餐厅内侧连续通向楼梯后廊，外墙退到真正的山侧边线。保留原窗肩和梁底。
  box('北楼首层林侧端墙',104.95,5.31,38.11,.15,3.38,9.82,white);
  box('餐厅转角窗肩',104.51,5.31,45.11,.4,3.38,.19,white);
  box('北厅至东厅过梁',106.81,6.79,45.11,4.26,.49,.245,white);
  deck([[104.9,42.8],[110.03,42.8],[110.03,51.76],[104.35,51.76],[104.35,45.14],[104.9,45.14]],3.64,'北厅至东厅连续地坪',true);
  deck([[104.9,42.8],[110.03,42.8],[110.03,51.76],[106.42,51.76],[106.42,45.14],[104.9,45.14]],7.218,'北厅转角廊下顶板',true);
  box('北厅靠山侧外墙',107.44,5.31,42.82,5.08,3.38,.18,white);
  // 梯后为楼层侧墙。低层把室内遮住，高处短桥之间仍可望见山林。
  box('高二折返梯后侧窗下墙',110.03,5.3,47.2,.19,3.36,8.79,white);
  box('高二折返梯后墙上窗',110.03,8.88,47.96,.19,3.36,8.12,new THREE.MeshLambertMaterial({map:campusWindows(1,3)}));
  box('折返梯后墙层间横梁',110.02,7.12,47.96,.31,.34,8.2,white);
  for(const y of [7.22,10.82]){
    box('临桥窗肩竖边',101.88,y+1.74,51.93,.30,3.55,.50,white);
  }
  const sheetMap=makeTex(128,128,(g,w,h)=>{g.fillStyle='#536f80';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=12){g.fillStyle='#8ca0a7';g.fillRect(i,0,2,h);g.fillStyle='#354e60';g.fillRect(i+9,0,2,h);}},[1,1]);
  const sheet=new THREE.MeshPhongMaterial({map:sheetMap,color:0xc2d4df,shininess:28});
  eastRoofPatch(group,'高二东端连接蓝色压型铁皮顶',[[101.1,21.72,43.6],[107.5,21.94,43.6],[107.5,21.94,52.1],[101.1,21.72,52.1]],sheet);
  for(const z of [44.0,47.8,51.7])campusBeam(group,'东端铁皮棚底细钢梁',[101.2,21.60,z],[107.3,21.82,z],.085,metal);
  // 半层圆弧平台和折返梯在整体平面变形后生成，保持真实通行净宽。
  // 沿水边的窄走道、球头金属栏杆和贴右楼的灰色雨棚。
  rail([103.2,3.62,53.25],[102.2,3.62,55.4],'高二湖边球头金属护栏',group,true);
  // 护栏在斜接的拐角结束，南翼前缘和二楼平台接缝可正常通过。
  rail([78,7.22,73.9],[frontEdge[4][0],7.22,73.9],'高二南侧二层露台金属护栏');
  rail([77.70,3.62,63.54],[80.90,3.62,71.50],'桥角斜岸球头金属护栏',group,true);
  rail([80.9,3.62,71.5],[95.7,3.62,71.5],'高二南岸球头金属护栏',group,true);
  const canopyUndersideTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#b6b7ae';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=16){g.fillStyle='#d2d1c8';g.fillRect(0,y,w,4);g.fillStyle='#858681';g.fillRect(0,y+11,w,3);}
  },[8,2]);
  const canopy=new THREE.MeshLambertMaterial({map:canopyUndersideTex,color:0xc8c8c5,emissive:0x5b5c59,emissiveIntensity:.57});
  box('高二沿湖步道薄钢雨棚',103.85,6.26,75.5,2.3,.06,2.2,canopy);
  for(const z of [74.6,76.3]){
    box('沿湖雨棚细钢柱',104.65,4.9,z,.065,2.56,.065,metal);
    campusBeam(group,'沿湖雨棚三角钢撑',[102.75,6.18,z],[104.9,5.78,z],.06,canopy);
  }
  // 蓝棚的实体上面见 east-entry-bridge.js。下表面与其同坡、同进深。
  const southCanopy=box('高二南岸沿湖连续钢雨棚',89.475,6.273,72.985,22.75,.056,2.27,canopy);
  southCanopy.rotation.x=-Math.atan2(.14,2.27);
  // 实拍沿湖窗口方向，雨棚背面为浅灰波纹板。边柱在靠湖一侧，三角花梁穿插在上下弦杆之间。留出两米以上净空。
  const steelShade=new THREE.MeshLambertMaterial({color:0xa9aaa5,emissive:0x434848,emissiveIntensity:.48});
  steelShade.userData.campusSurfaceHint='paint';
  const truss=(x0,x1,z,y)=>{
    for(const yy of [y,y-.23])campusBeam(group,'南岸雨棚通长弦杆',[x0,yy,z],[x1,yy,z],.045,steelShade);
    const n=Math.ceil((x1-x0)/.21);
    for(let j=0;j<n;j++){
      const xx=k=>x0+(x1-x0)*k/n;
      campusBeam(group,'南岸蓝棚花梁',[xx(j),j%2?y:y-.23,z],[xx(j+1),j%2?y-.23:y,z],.028,steelShade);
    }
  };
  truss(78.12,100.82,71.91,6.18);
  truss(78.12,100.82,73.59,6.27);
  for(const x of [78.20,81.22,84.26,87.31,90.36,93.4,96.44,99.48,100.75]){
    box('南岸雨棚细钢柱',x,4.917,71.91,.078,2.589,.078,steelShade);
    campusBeam(group,'南岸雨棚横拉杆',[x,6.18,71.88],[x,6.30,74.07],.064,steelShade);
    campusBeam(group,'南岸雨棚三角钢撑',[x,5.64,71.91],[x,6.20,72.51],.045,steelShade);
    // 86–88 为门洞，该段背撑落在上梁，避免在开口内悬空。
    if(x<85.9||x>88.1)campusBeam(group,'南岸雨棚后支架',[x,6.25,73.54],[x,5.84,73.96],.05,steelShade);
  }
  for(const x of [97.87,99.34,100.75]){
    const z=68.25+(x-97.84)*.31;
    campusBeam(group,'转折铁皮棚上弦杆',[x,6.32,z],[x,6.18,71.91],.051,steelShade);
    campusBeam(group,'转折铁皮棚下弦杆',[x,6.10,z],[x,5.95,71.91],.048,steelShade);
    for(let k=0;k<11;k++){
      const v=i=>[x,6.32-.138*i/11-(i%2?.23:0),z+(71.91-z)*i/11];
      campusBeam(group,'转折铁皮棚花梁',v(k),v(k+1),.034,steelShade);
    }
  }
  // 南岸长窗、窗台、立柱与门口同段生成，门洞下方不另加连续矮墙。
  // 湖岸首层与水面共用抬高后的地势；长窗位于首层，不在水面以下贴窗。
  for(let x0=73.4;x0<100.6;x0+=4.1){
    const width=Math.min(3.80,100.6-x0);
    // 玻璃和竖梃与临湖教室一起放置，窗下保留原有基脚。
    box('北楼临湖首层白色窗台',x0+width/2,3.91,45.23,width,.17,.20,white);
  }
  // 细窗台直接落在蓝绿色驳岸上，压顶下留一道水痕与竖缝。
  box('北楼临水实体基脚蓝色带',87.25,3.40,45.926,18.81,.66,.154,blue);
  box('北楼通长窗下白瓷砖压顶',87.25,3.95,45.592,18.82,.285,.81,white);
  const waterline=new THREE.MeshLambertMaterial({color:0x627e70});
  box('北楼基脚水线旧痕',87.25,3.175,46.028,18.81,.104,.028,waterline);
  for(let x=78;x<96.66;x+=2.05)box('临水墙基伸缩缝',x,3.41,46.038,.046,.61,.02,waterline);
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
  const grateTex=makeTex(256,96,(c,w,h)=>{
    c.fillStyle='#695e55';c.fillRect(0,0,w,h);c.fillStyle='#27292c';
    for(let i=0;i<20;i++)for(let j=0;j<3;j++)c.fillRect(i*12.8+3,j*32+3,8,27);
    c.fillStyle='#917d71';c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3);c.fillRect(0,0,2,h);
  },[23,1]);
  const grate=new THREE.MeshLambertMaterial({map:grateTex});
  const trench=box('高二南岸步道排水沟',87.06,3.645,71.68,17.51,.021,.40,grate);
  trench.userData.noCollision=true;
  const channelColor=new THREE.MeshLambertMaterial({color:0x3a3c3c});
  for(let j=0;j<22;j++){
    const a=j/22*Math.PI/2,b=(j+1)/22*Math.PI/2;
    const p=t=>[95.81+1.55*Math.sin(t),3.650,71.68-2.53*(1-Math.cos(t))];
    const u=p(a),v=p(b);
    const channel=face('弯岸排水箅子',[u[0],u[2]],[v[0],v[2]],3.642,.377,.021,channelColor);
    channel.userData.noCollision=true;
    const cross=box('高二步道排水格栅',u[0],3.655,u[2],.38,.012,.029,metal);
    cross.rotation.y=channel.rotation.y;cross.userData.noCollision=true;
  }
  const bannerTex=makeTex(1536,160,(g,w,h)=>{g.fillStyle='#bb2430';g.fillRect(0,0,w,h);g.fillStyle='#f2d678';g.textAlign='center';g.textBaseline='middle';g.font='bold 84px KaiTi, Microsoft YaHei';g.fillText('守住心中的一点光，不灭；坚信心中的期盼，不错；执着最后的努力，不败！',w/2,h/2,w-40);});
  const bannerStart=77.5,bannerEnd=100.5;
  const banner=new THREE.Mesh(new THREE.PlaneGeometry(bannerEnd-bannerStart,1.0),new THREE.MeshLambertMaterial({map:bannerTex}));
  banner.position.set((bannerStart+bannerEnd)/2,15.0,45.34);banner.name='高二内院红底金字横幅';group.add(banner);
  const grilleTex=makeTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#a0aaa5';g.lineWidth=.8;
    g.beginPath();for(let x=0;x<w;x+=8){g.moveTo(x,0);g.lineTo(x,h);}g.moveTo(0,64);g.lineTo(w,64);g.stroke();},[14,1]);
  const grilleMat=new THREE.MeshLambertMaterial({map:grilleTex,transparent:true,opacity:.48,depthWrite:false,side:THREE.DoubleSide});
  for(const y of [14.42,18.02]){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.16),grilleMat);mesh.rotation.y=-Math.PI/2;
    mesh.position.set(101.36,y+2.17,48.3);mesh.name='东端短桥竖向细安全网';group.add(mesh);
  }
  for(let f=1;f<5;f++){
    const start=f<=2?77.55:73.1;
    const grille=new THREE.Mesh(new THREE.PlaneGeometry(100.9-start,2.18),grilleMat);
    grille.name='高二北楼外廊细安全网';grille.position.set((start+100.9)/2,EAST_SCHOOL.baseY+3.6*f+2.27,45.30);group.add(grille);
    if(f>=2)for(const [a,b] of [[corner[0],corner[1]],[corner.at(-2),corner.at(-1)]]){
      const dx=b[0]-a[0],dz=b[1]-a[1];
      const sideGrille=new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx,dz),2.19,12,1),grilleMat);
      sideGrille.rotation.y=Math.atan2(dx,dz)-Math.PI/2;
      sideGrille.name='高二右楼回折外廊细安全网';
      sideGrille.position.set((a[0]+b[0])/2,EAST_SCHOOL.baseY+3.6*f+2.20,(a[1]+b[1])/2);group.add(sideGrille);
    }
  }
  batchStaticBoxes(group);batchStaticBoxes(short);

  function rail(a,b,name,target=group,balls=false){
    const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),len=av.distanceTo(bv),count=Math.ceil(len/(balls?.86:/短桥|露台/.test(name)?.19:.49));
    const railMat=balls?new THREE.MeshLambertMaterial({color:0x4f514f}):metal;
    for(const h of (balls?[.12,.41,.71,1.02]:[.18,.52,1.02]))campusBeam(target,name+'横杆',[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],balls?.035:.042,railMat);
    for(let i=0;i<=count;i++){
      const p=av.clone().lerp(bv,i/count);campusBox(target,name+'立杆',p.x,p.y+.52,p.z,.042,1.04,.042,railMat);
      if(balls&&i%2===0){const sphere=new THREE.Mesh(new THREE.SphereGeometry(.054,12,8),railMat);sphere.name=name+'球头';sphere.position.copy(p).y+=1.08;target.add(sphere);}
    }
  }
}

// 实拍东端为向湖面伸出的半层折返梯，不是沿岸延伸的长直梯。
function buildEastCourtOuterStair(parent,white,stone,metal){
  const group=new THREE.Group();group.name='高二实拍外露斜梯';parent.add(group);
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  const rear=eastLocalCourtPoint(105.2,49.0),rearX=rear[0],cz=rear[1],lane=.633,width=1.156;
  const angle=THREE.MathUtils.degToRad(16),axis=new THREE.Vector3(Math.cos(angle),0,Math.sin(angle)),across=new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
  const front=new THREE.Vector3(rearX,0,cz).addScaledVector(axis,-3.6);
  const cornerPoint=(u,v)=>front.clone().addScaledVector(axis,u).addScaledVector(across,v);
  const blue=new THREE.MeshLambertMaterial({color:0x75b0c5});
  const trim=schoolStairs.white,shade=new THREE.MeshLambertMaterial({color:0x939b99});
  const routes=[];
  // 两层梯均先向西上半层，在圆弧平台折返后向东到下一层短桥。
  for(let floor=0;floor<2;floor++){
    const y=3.62+floor*3.6,mid=y+1.8;
    const a=new THREE.Vector3(rearX,y,cz).addScaledVector(across,-lane),b=cornerPoint(0,-lane);b.y=mid;
    const c=cornerPoint(0,lane);c.y=mid;const d=new THREE.Vector3(rearX,y+3.6,cz).addScaledVector(across,lane);
    const turn=cornerPoint(-.55,0);turn.y=mid;
    routes.push({floor:floor+1,start:a.toArray(),turnIn:b.toArray(),turnOut:c.toArray(),end:d.toArray(),turn:turn.toArray()});
    for(const [flight,[from,to]] of [[a,b],[c,d]].entries()){
      schoolStairs.flight(group,{id:'east-round',floor:floor+1,lane:flight,space:'round',
        name:'高二圆弧平台折返楼梯踏步',kind:'courtStair',count:12,width,
        start:from.toArray(),end:to.toArray(),outer:[-1],closedGuard:true,treadsOnly:true,polished:true});
    }
    const inner=lane-width/2+.044;
    for(const [u,v] of [[0,mid],[3.6,y]]){
      if(!floor&&u>0)continue;
      const first=cornerPoint(u,-inner),last=cornerPoint(u,inner);
      schoolStairs.returnRail(group,'东梯内角连续短栏',[first.x,first.z],[last.x,last.z],v,.15);
    }
    // 真实外缘正面微凸，侧面回收接到两跑。每段法线连续，蓝腰、白压顶共用同一条轮廓。
    const arc=[],anchor=cornerPoint(0,0),landingCorner=(u,v)=>[anchor.x+u,anchor.z+v];
    const side=(u,v)=>{const p=cornerPoint(u,v);return [p.x,p.z];};
    const half=1.68,czOffset=.15,reach=2.36;
    for(let j=0;j<=40;j++){
      const t=Math.PI*j/40;
      const pow=v=>Math.sign(v)*Math.pow(Math.abs(v),.69);
      arc.push(landingCorner(-1.10-(reach-1.10)*pow(Math.sin(t)),czOffset-half*pow(Math.cos(t))));
    }
    const edges=[side(0,-1.31),...arc,side(0,1.31)];
    const flank=lane+width/2-.042;
    // 分别接到两跑的外侧边梁，斜扶手在瓷砖墙内侧落在固定座上。
    for(const k of [-1,1]){
      const q=cornerPoint(0,k*flank),p=cornerPoint(0,k*1.31);
      const at=(v,h)=>[v.x,mid+h,v.z];
      campusBeam(group,'东梯斜扶手圆台收头',at(q,1.091),at(p,1.091),.057,metal).userData.noSupport=true;
      const block=box('东梯圆台栏端封口',(q.x+p.x)/2,mid+.538,(q.z+p.z)/2,.155,1.076,p.distanceTo(q)+.065,white);
      block.rotation.y=-angle;
      const shoe=box('东梯半层接缝角钢',q.x,mid+1.091,q.z,.12,.11,.026,shade);shoe.rotation.y=-angle;
    }
    const shape=new THREE.Shape(edges.map(([x,z])=>new THREE.Vector2(x,-z)));shape.closePath();
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.31,bevelEnabled:false});geo.rotateX(-Math.PI/2);
    const landing=new THREE.Mesh(geo,stone);landing.position.y=mid-.31;landing.name='高二东端圆弧楼梯平台';
    landing.userData.roundLandingY=mid;group.add(landing);
    for(let i=0;i<edges.length-1;i++){
      const a=edges[i],b=edges[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
      const panel=(name,y,w,h,material)=>box(name,(a[0]+b[0])/2,y,(a[1]+b[1])/2,w,h,len+.014,material).rotation.y=yaw;
      panel('东梯圆弧白瓷砖半层护壁',mid+.506,.18,1.012,white);
      panel('圆台白砖下腰',mid+.025,.194,.05,trim);
      panel('东梯弧形瓷砖压边',mid+1.044,.224,.065,trim);
      panel('圆弧楼梯平台浅蓝檐带',mid-.13,.20,.265,blue);
      panel('东梯圆弧下白色收边',mid-.296,.204,.068,white);
    }
    for(const [u,v] of [[-.47,.44],[-1.89,.54]]){
      const [x,z]=landingCorner(u,v);
      const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.085,.105,.046,12),white);
      lamp.position.set(x,mid-.33,z);lamp.name='东梯圆台底部吸顶灯';group.add(lamp);
    }
    // 转身处靠两侧的瓷砖墩连续承托平台，柱子留在扶手外侧。
    if(!floor){
      for(const [u,v] of [[-1.1,-1.53],[-1.1,1.83]]){
        const [x,z]=landingCorner(u,v);
        box('高二东梯圆台两侧瓷砖方柱',x,6.133,z,.30,5.872,.33,white);
        box('圆台方柱下部蓝色柱脚',x,3.435,z,.342,.463,.38,blue);
      }
      const [x,z]=landingCorner(-1.1,-1.1),[,s]=eastLocalCourtPoint(101.43,51.78);
      box('东梯架空地梁',x,3.695,(z+s)/2,.71,.304,s-z+.16,white);
      box('东梯压梁背后蓝瓷砖基座',x,3.30,(z+s)/2,.62,.59,s-z+.16,blue);
      box('东梯接长窗房下部白梁',x,3.82,s-.83,.44,.40,1.73,white);
    }
  }
  // 平台顺着斜梯端线转折，沿侧廊只在能进入梯段的位置断栏。
  // 照片 20 和 26 可见台阶两侧的矮栏。后沿的进退量按梯宽估计。
  box('东梯后端入楼平台',rearX+.70,3.50,cz,2.2,.24,3.1,stone);
  // 北楼完成面高出桥面 20 mm。用有厚度的缓坡收口，避免下行时鞋跟被直角板边推出。
  const join=(x,z,y,w,d)=> {
    const t=new THREE.BoxGeometry(w,.056,d);
    const p=t.getAttribute('position');
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.020*(w<d?p.getX(i)/w:p.getZ(i)/d));
    t.computeVertexNormals();
    const wedge=new THREE.Mesh(t,stone);wedge.name='短桥接北楼找坡铺砖';
    wedge.position.set(x,y-.018,z);group.add(wedge);
  };
  const northEnd=eastLocalCourtPoint(105,44)[0];
  for(const y of [7.22,10.82])join(northEnd+.31,44.50,y,.62,1.35);
  for(const y of [14.42,18.02]){
    const a=eastLocalCourtPoint(101.4,45.2),b=eastLocalCourtPoint(104,45.2);
    join((a[0]+b[0])*.5,45.51,y,b[0]-a[0],.62);
  }
  const bright=new THREE.MeshPhongMaterial({color:0xc5cbc9,specular:0x848e93,shininess:78});
  let ornament;
  for(const y of [7.22,10.82]){
    const last=y>10;
    // 16 号片 26.20 秒和 17 号片 13.53 秒。矮瓷砖座上竖向钢管，两根圆扶手之间夹一对小球。
    const guard=(a,b,label='短桥临空侧转角护栏')=>{
      const vec=new THREE.Vector3(b[0]-a[0],0,b[1]-a[1]),len=vec.length();
      if(len<.01)return;
      const center=(t,h)=>[a[0]+t*vec.x,y+h,a[1]+t*vec.z];
      const bar=(name,t,h,w,m)=>box(label+name,...center(t,h*.5+.129),w,h,w,m);
      const postCount=Math.max(1,Math.ceil(len/1.24)),n=postCount*Math.ceil(len/postCount/.169);
      const curbing=box(label+'白瓷砖矮座',...center(.5,.066),.142,.132,len+.022,white);
      curbing.rotation.y=Math.atan2(vec.x,vec.z);curbing.userData.noSupport=true;
      for(let i=0;i<=n;i++){
        const main=i%(n/postCount)===0;
        bar(main?'立柱':'细杆',i/n,main?.94:.798,main?.039:.019,bright).userData.noSupport=true;
      }
      for(const [h,r] of [[.192,.012],[.933,.018],[1.064,.032]]){
        const tube=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,12),bright);
        tube.position.set(...center(.5,h));tube.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vec.clone().normalize());
        tube.name=label+'圆管横杆';tube.userData.noSupport=true;group.add(tube);
      }
      if(len>.53){
        ornament??=new THREE.SphereGeometry(.041,12,8);
        for(let k=0;k<postCount;k++)for(const sign of [-1,1]){
          const ball=new THREE.Mesh(ornament,bright);ball.position.set(...center((k+.5)/postCount+sign*.042/len,.995));
          ball.name=label+'双球装饰';ball.userData.noCollision=true;group.add(ball);
        }
      }
    };
    const end=v=>{const t=cornerPoint(3.6,v);return [t.x,t.z];};
    const edge=lane+width/2-.042,a=end(-edge),b=end(edge);
    const north=eastLocalCourtPoint(104.6,45.16);
    const south=last?eastLocalCourtPoint(104.6,51.72):eastLocalCourtPoint(104.4,52.8);
    const inside=[rearX+1.8,43.83],corner=[rearX+1.8,cz+.17];
    const northTurn=[a[0],north[1]],southTurn=[b[0],south[1]];
    const outline=[[north[0],43.83],north,northTurn,a,b,southTurn,south,[south[0],50.01],[inside[0],50.01],inside];
    const shape=new THREE.Shape(outline.map(([x,z])=>new THREE.Vector2(x,-z)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false});
    geo.rotateX(-Math.PI/2);
    const floor=new THREE.Mesh(geo,stone);floor.name='东梯后端斜接楼板';floor.position.y=y-.24;group.add(floor);
    guard(eastLocalCourtPoint(101.2,45.16),northTurn);
    // 从转角收回到北楼尽端，堵住桥背和林侧的临空小缺口。
    const highEdge=eastLocalCourtPoint(105,42.8);
    guard(highEdge,[highEdge[0],inside[1]],'短桥北端收口栏杆');
    guard([highEdge[0],inside[1]],inside,'短桥北端收口栏杆');
    guard(northTurn,a);guard(b,southTurn);guard(southTurn,south);
    guard(inside,corner,'短桥靠山后沿护栏');
    {
      const a=eastLocalCourtPoint(110.05,51.60);
      guard(corner,[corner[0],a[1]],'短桥靠山后沿护栏');
      guard([corner[0],a[1]],a,'短桥靠山后沿护栏');
    }
    for(const [start,end] of [[northTurn,a],[b,southTurn]]){
      const len=Math.hypot(end[0]-start[0],end[1]-start[1]);
      const edge=box('东梯短桥后沿白砖封梁',(start[0]+end[0])/2,y-.16,(start[1]+end[1])/2,.155,.32,len,white);
      edge.rotation.y=Math.atan2(end[0]-start[0],end[1]-start[1]);
    }
    if(last){
      guard(a,end(lane-width/2+.042),'圆弧梯顶层梯口护栏');
      const shoulder=eastLocalCourtPoint(102.06,52.16);
      const edgeA=eastLocalCourtPoint(104.6,52.88);
      const triangle=new THREE.Shape([shoulder,south,edgeA].map(([x,z])=>new THREE.Vector2(x,-z)));
      const wedge=new THREE.ExtrudeGeometry(triangle,{depth:.238,bevelEnabled:false});
      wedge.rotateX(-Math.PI/2);
      const lip=new THREE.Mesh(wedge,stone);lip.name='短桥南端斜接补板';lip.position.y=y-.241;group.add(lip);
      guard(south,shoulder,'短桥梯井侧向护栏');
    }
  }
  for(const z of [cz-1.45,cz+1.45])box('东梯后侧承托白柱',rearX+1.75,7.22,z,.20,7.2,.20,white);
  // 记录给行走与导览的是变换后的实际梯口坐标。
  for(const r of routes)for(const point of ['start','turnIn','turn','turnOut','end']){
    r[point]=eastWorldPoint(...r[point]).toArray();
  }
  group.userData.stairRoute={start:routes[0].start,end:routes[0].end};
  group.userData.switchback={direction:'west-up-east-up',handedness:'inner-first-outer-second',planAngleDegrees:THREE.MathUtils.radToDeg(angle),routes,landingLevels:[5.42,9.02],treads:48};
  batchStaticBoxes(group);
}

// 俯视图右端的圆头，不能用一块矩形端楼替代。
function buildEastSatelliteRoundEnd(parent,stone){
  const points=[[110.4,51.6],[116.1,51.6]];
  for(let i=1;i<=40;i++){const a=-Math.PI/2+Math.PI*i/40;points.push([116.1+5.7*Math.cos(a),69.2+17.6*Math.sin(a)]);}
  points.push([110.4,86.8]);
  const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));shape.closePath();
  classroomPlates(parent,'高二右楼东向回折教室体量',points,EAST_SCHOOL.baseY,EAST_SCHOOL.floorH,EAST_SCHOOL.floors,
    {east:true,offset:.02,firstSkin:.02,thickness:.24});
  const foundationGeo=new THREE.ExtrudeGeometry(shape,{depth:EAST_SCHOOL.baseY,bevelEnabled:false});foundationGeo.rotateX(-Math.PI/2);
  const foundation=new THREE.Mesh(foundationGeo,new THREE.MeshLambertMaterial({color:0xa6a495}));foundation.name='高二圆头楼抬高地势实体地基';parent.add(foundation);
  const roofShape=new THREE.Shape();roofShape.moveTo(104.4,-51.6);roofShape.lineTo(116.1,-51.6);
  for(let i=1;i<=40;i++){const a=-Math.PI/2+Math.PI*i/40;roofShape.lineTo(116.1+5.7*Math.cos(a),-(69.2+17.6*Math.sin(a)));}
  roofShape.lineTo(104.4,-86.8);roofShape.closePath();
  const roofGeo=new THREE.ExtrudeGeometry(roofShape,{depth:.3,bevelEnabled:false});roofGeo.rotateX(-Math.PI/2);
  const roof=new THREE.Mesh(roofGeo,stone);roof.position.y=EAST_SCHOOL.baseY+18.0;roof.name='高二右楼圆头曲线平屋面';parent.add(roof);
}
