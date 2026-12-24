/* 图三临街端。保留原首层和二楼的柱廊，三、四楼分别为两座进退的挑台，
 * 五楼按红线连成整片天台，不生成楼梯间、圈梁上盖或假洞。 */
function makeSeniorRoadGallery(group,C,level,finish,paving,white,brick){
  const end=new THREE.Group();
  end.name='高三临街同层连廊';
  group.add(end);
  const mid=10.75,r=2.24,shoulder=50.30,back=58.90,outer=52.10;
  const sx=seniorWorldPoint(-1,0,0).distanceTo(seniorWorldPoint(0,0,0));
  const edge0=mid-r,edge1=mid+r,wall0=mid-3.56,wall1=mid+3.56;
  const ys=[level(0),level(1)];
  end.userData.connection={side:'西端',floors:2,startZ:C.z0,endZ:C.z1,floorOffset:ys[0],terraceY:level(4)};
  end.userData.levelGallery={level:ys,axis:mid,radius:r,shoulder,back,outer};
  const red=new THREE.MeshLambertMaterial({color:0x87464a,emissive:0x2b1214,emissiveIntensity:.45});
  red.userData.campusSurfaceHint='paint';
  const grout=new THREE.MeshLambertMaterial({color:0xc79b91});
  function piece(n,xa,xb,za,zb,y,h,m){
    return campusBox(end,'临街连廊'+n,-(xa+xb)/2,y,(za+zb)/2,xb-xa,h,zb-za,m);
  }
  // 一块楼板从前排接到后排，弧台与板连成一体。没有折返缝或悬在半高的独立板。
  const arc=(offset,i)=>{
    const a=Math.PI*(i/64-.5);
    return new THREE.Vector2(-shoulder+(r+offset)*Math.cos(a)/sx,-mid-(r+offset)*Math.sin(a));
  };
  const outline=Array.from({length:65},(_,i)=>arc(0,i));
  function sheet(list){
    const shape=new THREE.Shape(list);
    const g=new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
    g.rotateX(-Math.PI/2);
    return g;
  }
  const point=(x,z)=>new THREE.Vector2(-x,-z);
  const wingL=-2.35,wingR=23.25,x=49.45;
  const deck=sheet([point(x,wingL),point(x,edge0),...outline,point(x,edge1),point(x,wingR),
    point(outer,wingR),point(outer,wall1),point(back,wall1),point(back,wall0),point(outer,wall0),point(outer,wingL)]);
  const band=(a,b)=>sheet([...outline.map((_,i)=>arc(a,i)),...outline.map((_,i)=>arc(b,64-i))]);
  const fascia=band(.009,-.192),rim=band(0,-.17),cap=band(.041,-.205);
  function cast(n,g,y,h,m){
    const mesh=new THREE.Mesh(g,m);
    mesh.name='临街连廊'+n;mesh.scale.y=h;mesh.position.y=y;end.add(mesh);return mesh;
  }
  for(const z of [C.z0,5.14,edge0,edge1,16.13,C.z1]){
    const high=z===C.z0||z===C.z1?level(4):ys[1]+1.07;
    piece('内院白柱',x-.165,x+.165,z-.163,z+.163,(ys[0]+high)/2,high-ys[0],white);
  }
  for(const z of [C.z0,wall0,wall1,C.z1])
    piece('外侧通高柱',51.86,52.14,z-.14,z+.14,(ys[0]+ys[1]+1.07)/2,ys[1]+1.07-ys[0],white);
  for(let f=0;f<ys.length;f++){
    const y=ys[f];
    cast('整层通板',deck,y-.21,.21,f?finish:paving);
    if(!f)continue;
    cast('弧边白梁',fascia,y-.482,.272,white);
    cast('弧边下槛',rim,y,.071,white).userData.noSupport=true;
    cast('弧边红砖',rim,y+.071,.789,red);
    cast('弧边压顶',cap,y+.86,.135,white);
    for(let i=0;i<=112;i++){
      const p=arc(.005,64*i/112);
      campusBox(end,'临街连廊弧面竖缝',p.x,y+.46,-p.y,.014,.746,.014,grout).userData.noCollision=true;
    }
    for(const z of [edge0,edge1]){
      piece('弧肩底梁',x,shoulder,z-.09,z+.09,y-.346,.272,white);
      piece('弧肩栏板',x,shoulder,z-.085,z+.085,y+.435,.87,red);
      piece('弧肩压顶',x,shoulder,z-.115,z+.115,y+.93,.135,white);
    }
    for(const [a,b] of [[C.z0,edge0],[edge1,C.z1]]){
      piece('内院封边梁',x-.13,x+.13,a,b,y-.151,.302,white);
      piece('内院栏板',x-.085,x+.085,a,b,y+.52,.84,brick);
      piece('内院压顶',x-.12,x+.12,a,b,y+.99,.10,white);
    }
    for(const [a,b] of [[-1.8,wall0],[wall1,23.2]]){
      piece('外侧红砖栏板',51.915,52.085,a,b,y+.52,.84,brick);
      piece('外侧栏板压顶',51.88,52.12,a,b,y+.99,.1,white);
    }
    // 保留真正的外沿防护，旧梯口内侧的矮板和斜扶手不再存在。
    if(y<15)for(const z of [wall0+.09,wall1-.09])
      schoolStairs.rail(end,'临街连廊侧边护栏',[-52.04,y,z],[-58.79,y,z]);
    for(const z of [C.z0,5.14,edge0,edge1,16.13,C.z1])
      piece('廊下横梁',49.47,52.1,z-.125,z+.125,y-.19,.32,white);
    for(const [u,z] of [[50.58,mid-4.46],[55.31,mid],[50.58,mid+4.26]]){
      const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.034,14),white);
      lamp.name='临街连廊吸顶灯';lamp.position.set(-u,y-.224,z);end.add(lamp);
    }
  }
  // 分层独立剖分，栏板只沿临空边。板面与门前廊取同一标高，交界不跨栏。
  const terrain=new THREE.Group();terrain.name='高三西侧两排延伸天台';group.add(terrain);
  const T=SENIOR_TERRACE,maxX=T.inside,{north,south}=T;
  const part=(n,x0,x1,z0,z1,top,h,m=finish)=>{
    const b=campusBox(terrain,n,(x0+x1)/2,top-h/2,(z0+z1)/2,x1-x0,h,z1-z0,m);
    return b;
  };
  const surface=campusRoofFinish('pale');
  const plate=(n,x0,x1,z0,z1,y)=>part(n,x0,x1,z0,z1,y,.213,surface);
  function guard(name,x0,z0,x1,z1,y){
    const along=x1!==x0;
    const p=(m,t,h,reach,key)=>part(name+key,
      Math.min(x0,x1)-(along?0:reach),Math.max(x0,x1)+(along?0:reach),
      Math.min(z0,z1)-(along?reach:0),Math.max(z0,z1)+(along?reach:0),y+t,h,m);
    p(white,-.048,.335,.124,'边梁');
    p(brick,.92,.92,.091,'栏板');
    p(white,1.019,.10,.118,'白压顶');
  }
  // 街侧整片压顶只出现一次。红砖实栏板在屋面以上，内面抹白，下缘是一道外挑白梁。
  function outside(name,x0,z0,x1,z1,y){
    const along=x1!==x0;
    const bar=(title,w,top,h,m)=>part(name+title,
      Math.min(x0,x1)-(along?0:w/2),Math.max(x0,x1)+(along?0:w/2),
      Math.min(z0,z1)-(along?w/2:0),Math.max(z0,z1)+(along?w/2:0),top,h,m);
    bar('退台白色挑梁',.354,y+.049,.324,white);
    bar('退台实心红栏板',.195,y+.909,.864,red);
    bar('退台白色压顶',.275,y+1.02,.111,white);
  }
  const levels=[];
  for(const f of [2,3,4]){
    const y=level(f),top=f===4,name='临街'+(f+1)+'楼',minX=T.edges[f-2];
    // 低层隔空。五层的外沿从一侧山墙一直延伸到另一侧山墙，中间不挖槽也不立墙。
    const front=north,backZ=south;
    levels.push({floor:f+1,y,through:top,limits:[minX,maxX],front,back:backZ});
    plate(name+'前排门外走廊',minX,-49.5,T.endOfFront,C.z0,y);
    plate(name+'后排门外走廊',minX,-49.5,C.z1,T.startOfBack,y);
    plate(name+'前排延伸台',minX,maxX,C.z0,front,y);
    plate(name+'后排延伸台',minX,maxX,backZ,C.z1,y);
    plate(name+'前翼露台',minX,SENIOR_SCHOOL.westX,T.front,T.endOfFront,y);
    plate(name+'后翼露台',minX,T.rearCorner,T.startOfBack,T.rear,y);
    outside(name,minX,T.front,minX,front,y);
    outside(name,minX,backZ,minX,T.rear,y);
    outside(name,minX,T.rear,T.rearCorner,T.rear,y);
    guard(name,T.rearCorner,32.60,T.rearCorner,T.rear,y);
    if(top){
      plate('五楼双排贯通天台',minX,maxX,front,backZ,y);
      guard(name,maxX,C.z0,maxX,C.z1,y);
      // 矮白压顶收在中部窗墙上方，红砖只在两翼转角。两侧山墙前不跨栏。
      part('五楼临街窗间白色栏墙',minX-.057,minX+.13,front,backZ,y+.969,.969,white);
      part('五楼临街窗间压顶',minX-.108,minX+.18,front,backZ,y+1.021,.069,white);
      const lipX=-48.36,lipZ=-10.24;
      plate('五楼前排临街小挑台',minX,lipX,lipZ,T.front,y);
      outside(name,minX,lipZ,minX,T.front,y);
      outside(name,minX,lipZ,lipX,lipZ,y);
      outside(name,lipX,lipZ,lipX,T.front,y);
      outside(name,lipX,T.front,SENIOR_SCHOOL.westX,T.front,y);
    }else{
      outside(name,minX,T.front,SENIOR_SCHOOL.westX,T.front,y);
      guard(name,minX,front,maxX,front,y);
      guard(name,minX,backZ,maxX,backZ,y);
      guard(name,maxX,C.z0,maxX,front,y);
      guard(name,maxX,backZ,maxX,C.z1,y);
    }
  }
  // 走廊下两排支柱逐层收在板底，五楼之上不留柱头。
  for(const x of [-52.76,-49.56,-39.07])for(const z of [4.31,16.94]){
    const h=level(4)-.213;
    const base=x<-48?level(0):level(2);
    part('退台廊下白柱',x-.142,x+.142,z-.147,z+.147,h,h-base,white);
  }
  terrain.userData.terrace={levels,bridge:[T.edges[2],maxX],estimated:true};
  batchStaticBoxes(end);batchStaticBoxes(terrain);
}
