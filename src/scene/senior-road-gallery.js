/* 高三内院朝马路的尽端。A 是同层转廊，不和东端梯共用生成器。
 * 1.mp4 15.70 / 18.00 只约束外轮廓。用户在首层剖图中确认了位置。
 * 保留可见弧边、原路侧墙窗与楼层标高。挑出半径和板厚沿用本楼做法，未实测。 */
function makeSeniorRoadGallery(group,C,level,finish,paving,white,brick){
  const end=new THREE.Group();
  end.name='高三临街同层连廊';
  group.add(end);
  const mid=10.75,r=2.24,shoulder=50.30,back=58.90,outer=52.10;
  const sx=seniorWorldPoint(-1,0,0).distanceTo(seniorWorldPoint(0,0,0));
  const edge0=mid-r,edge1=mid+r,wall0=mid-3.56,wall1=mid+3.56;
  const ys=Array.from({length:C.floors},(_,i)=>level(i));
  end.userData.connection={side:'西端',floors:C.floors,startZ:C.z0,endZ:C.z1,floorOffset:ys[0],roofY:C.height};
  end.userData.levelGallery={level:ys,axis:mid,radius:r,shoulder,back,outer};
  const red=new THREE.MeshLambertMaterial({color:0x87464a,emissive:0x2b1214,emissiveIntensity:.45});
  red.userData.campusSurfaceHint='paint';
  const grout=new THREE.MeshLambertMaterial({color:0xc79b91});
  const wire=new THREE.MeshLambertMaterial({color:0xa3a59d});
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
    const high=(z===edge0||z===edge1)?C.height:ys.at(-1)+1.07;
    piece('内院白柱',x-.165,x+.165,z-.163,z+.163,(ys[0]+high)/2,high-ys[0],white);
  }
  for(const z of [C.z0,wall0,wall1,C.z1])
    piece('外侧通高柱',51.86,52.14,z-.14,z+.14,(ys[0]+C.height)/2,C.height-ys[0],white);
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
      if(f<ys.length-1){
        const bars=Math.ceil((b-a)/.061);
        for(let j=1;j<bars;j++)
          campusBox(end,'临街连廊防护细栅',-49.451,y+2.055,a+j*(b-a)/bars,.014,2.048,.014,wire).userData.noCollision=true;
        for(const h of [1.08,2.12,3.064])
          campusBox(end,'临街连廊防护横档',-49.45,y+h,(a+b)*.5,.022,.019,b-a,wire).userData.noCollision=true;
      }
    }
    for(const [a,b] of [[-1.8,wall0],[wall1,23.2]]){
      piece('外侧红砖栏板',51.915,52.085,a,b,y+.52,.84,brick);
      piece('外侧栏板压顶',51.88,52.12,a,b,y+.99,.1,white);
    }
    // 保留真正的外沿防护，旧梯口内侧的矮板和斜扶手不再存在。
    if(y<15)for(const z of [wall0+.09,wall1-.09])
      schoolStairs.rail(end,'临街连廊侧边护栏',[-52.04,y,z],[-58.79,y,z]);
    // 前排在顶上两层退台，栏板沿实际板边折回；后排各层保留出口。
    if(f>=5){
      piece('退台短边栏板',x-.085,x+.085,wingL,C.z0,y+.47,.94,brick);
      piece('退台短边压顶',x-.12,x+.12,wingL,C.z0,y+.99,.10,white);
    }
    if(f>=4)for(const z of [wingL+.11,wingR-.11]){
      piece('端板封边红栏',x,outer,z-.085,z+.085,y+.47,.94,brick);
      piece('端板封边压顶',x,outer,z-.12,z+.12,y+.99,.1,white);
    }
    for(const z of [C.z0,5.14,edge0,edge1,16.13,C.z1])
      piece('廊下横梁',49.47,52.1,z-.125,z+.125,y-.19,.32,white);
    for(const [u,z] of [[50.58,mid-4.46],[55.31,mid],[50.58,mid+4.26]]){
      const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.034,14),white);
      lamp.name='临街连廊吸顶灯';lamp.position.set(-u,y-.224,z);end.add(lamp);
    }
  }
  const lid=sheet([point(back,wall0),point(shoulder,wall0),...outline,point(shoulder,wall1),point(back,wall1)]);
  cast('平屋面',lid,C.height-.22,.22,white);
  for(const [a,b] of [[wall0,edge0],[edge1,wall1]])
    piece('顶板直段',x,shoulder,a,b,C.height-.11,.22,white);
  batchStaticBoxes(end);
}
