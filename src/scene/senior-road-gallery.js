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
  const minX=-58.84,maxX=-38.92,north=5.42,south=16.20;
  const part=(n,x0,x1,z0,z1,top,h,m=finish)=>{
    const b=campusBox(terrain,n,(x0+x1)/2,top-h/2,(z0+z1)/2,x1-x0,h,z1-z0,m);
    return b;
  };
  const plate=(n,x0,x1,z0,z1,y)=>part(n,x0,x1,z0,z1,y,.213);
  function guard(name,x0,z0,x1,z1,y){
    const along=x1!==x0;
    const p=(m,t,h,reach,key)=>part(name+key,
      Math.min(x0,x1)-(along?0:reach),Math.max(x0,x1)+(along?0:reach),
      Math.min(z0,z1)-(along?reach:0),Math.max(z0,z1)+(along?reach:0),y+t,h,m);
    p(white,-.048,.335,.124,'边梁');
    p(brick,.92,.92,.091,'栏板');
    p(white,1.019,.10,.118,'白压顶');
  }
  const levels=[];
  for(const f of [2,3,4]){
    const y=level(f),top=f===4,name='临街'+(f+1)+'楼';
    const mid0=top?-48.51:minX;
    const front=top?4.56:north,backZ=top?16.78:south;
    levels.push({floor:f+1,y,through:top,limits:[minX,maxX],front,back:backZ});
    // 两座向外延伸的边廊。内端与此前西侧外廊相接。
    plate(name+'前排门外走廊',minX,-49.5,-1.8,C.z0,y);
    plate(name+'后排门外走廊',minX,-49.5,C.z1,23.2,y);
    plate(name+'前排延伸台',minX,maxX,C.z0,front,y);
    plate(name+'后排延伸台',minX,maxX,backZ,C.z1,y);
    guard(name,minX,-1.8,minX,front,y);
    guard(name,minX,backZ,minX,23.2,y);
    if(top){
      // 整个中跨无拱台、房间和洞口。红线向圆厅前场凸出的短段也属于五楼。
      plate('五楼双排贯通天台',mid0,maxX,front,backZ,y);
      plate('五楼前排临街小挑台',-51.34,-46.38,-13.50,-9.0,y);
      part('五楼前排短悬挑托梁',-51.34,-46.38,-13.50,-13.15,y-.21,.38,white);
      for(const [a,b] of [[-57.99,-51.34],[-46.38,-40.54]])guard(name,a,-9,b,-9,y);
      for(const u of [-51.34,-46.38])guard(name,u,-13.50,u,-9,y);
      guard(name,-51.34,-13.5,-46.38,-13.5,y);
      for(const q of [front,backZ])guard(name,minX,q,mid0,q,y);
      guard(name,mid0,front,mid0,backZ,y);
      guard(name,maxX,C.z0,maxX,C.z1,y);
      guard(name,-57.99,-9,-57.99,-1.81,y);
      guard(name,-57.99,-1.81,minX,-1.81,y);
      guard(name,-57.99,23.20,minX,23.20,y);
      guard(name,-57.99,23.20,-57.99,35.34,y);
      guard(name,-57.99,35.34,-49.46,35.34,y);
      guard(name,-49.46,32.6,-49.46,35.34,y);
    }else{
      // 面对面两条压顶分别封住各自尽头，正中间是真空隙。
      guard(name,minX,front,maxX,front,y);
      guard(name,minX,backZ,maxX,backZ,y);
      guard(name,maxX,C.z0,maxX,front,y);
      guard(name,maxX,backZ,maxX,C.z1,y);
    }
  }
  // 红檐下临街边梁只承托本排，不能成为三楼或四楼两端相通的水平面。
  for(const x of [-58.68,-49.56,-39.07])for(const z of [4.31,16.94]){
    const y=level(4)-.21;
    if(x<-55)part('伸台临街白柱',x-.142,x+.142,z-.147,z+.147,y,y-level(0),white);
    else if(x>-41)part('伸台内侧白柱',x-.142,x+.142,z-.147,z+.147,y,y-level(2),white);
  }
  terrain.userData.terrace={levels,bridge:[-48.51,maxX],estimated:true};
  batchStaticBoxes(end);batchStaticBoxes(terrain);
}
