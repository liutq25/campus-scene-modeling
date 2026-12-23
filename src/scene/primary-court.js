/* 小学部操场西侧夹层，与东面的风雨操场分开生成。 */
const primaryCourt=(()=>{
  const C=PRIMARY_COURT,{xmin,edge,upper,lower,street,north,south,outer}=C;
  const g=new THREE.Group();
  g.name='西侧三片并列篮球场';
  g.position.set(C.cx,0,C.cz);
  g.rotation.y=C.angle;
  scene.add(g);
  const paint=(c,h='tile')=>windPaint(c,h);
  const tile=paint(0xe5e1d7),white=paint(0xebeae4),gray=paint(0xbebbb5,'concrete');
  const porcelain=paint(0xcbc6bb),concrete=paint(0xa7a497,'concrete'),rim=paint(0xb7b4ac);
  const floor=paint(0x326548,'paint'),iron=paint(0x576364,'metal'),steel=paint(0x979c99,'metal');
  const red=paint(0x923d44,'paint'),glass=paint(0x46555f,'paint');
  const B=(label,x,y,z,w,h,d,m)=>campusBox(g,label,x,y,z,w,h,d,m);
  const wall=(label,a,b,y0,y1,u,v,m=tile)=>B(label,(a+b)/2,(y0+y1)/2,(u+v)/2,Math.abs(a-b),Math.abs(y1-y0),Math.abs(u-v),m);
  const post=(label,x,z,w,d,y0,y1,m=tile)=>B(label,x,(y0+y1)/2,z,w,y1-y0,d,m);
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  const world=(x,y,z)=>{const [px,pz]=C.point(x,z);return vec(px,y,pz);};
  const routes={},limits=[],up={},levels={};
  const mark=(id,n,pts)=>{routes[id]=pts.map(p=>world(...p));levels[id]=n;};
  const test=(id,p,q)=>limits.push({id,from:world(...p),to:world(...q)});
  function slab(name,points,y,thickness,mat){
    const profile=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));
    const a=new THREE.ExtrudeGeometry(profile,{depth:thickness,steps:1,bevelEnabled:false});
    a.rotateX(-Math.PI/2);
    const mesh=new THREE.Mesh(a,mat);
    mesh.position.y=y-thickness;mesh.name=name;g.add(mesh);
  }
  // 俯视时红道与三片绿场之间是一条窄路，朝向与主场并非正交。
  // 避免西端长楼的影子或整张地面穿过夹层。东侧路面与小操场基层严格共边。
  wall('夹层下场承重板',xmin,edge,lower-.34,lower-.008,north,south,concrete);
  wall('西场架空层顶板',xmin,edge,upper-.47,upper-.008,north,south,gray);
  const westEnd=outer(0);
  slab('夹层与小学部跑道侧路',[[edge,north],[outer(north),north],[outer(south),south],[edge,south]],street,.26,gray);
  wall('小场西廊后壁',xmin,xmin+.24,lower-.34,.085,north,south,concrete);
  for(const v of [north+.11,south-.11]){
    wall('夹层两侧挡墙',xmin,edge,lower-.33,.06,v-.11,v+.11,porcelain);
    wall('小场侧路外端挡墙',edge,outer(v)-.002,street-.30,.08,v-.11,v+.11,gray);
    for(const y of [.57,1.12])
      B('挡墙顶护管',(xmin+outer(v))*.5,y,v,outer(v)-xmin,.059,.054,steel);
    for(let k=xmin;k<outer(v);k+=2.72)post('场边护栏支柱',k,v,.059,.059,0,1.14,steel);
  }
  // 圆柱和周圈方柱在不同的轴线上。中排间距按 14 与 18 号相反方向的篮板和柱脚估计。
  const axes=[-18,-9,0,9,18],posts=[-15.5,-12.4,-9.3,-6.2,-3.1,0,3.1,6.2,9.3,12.4,15.5];
  const columnTop=upper-.45;
  const roundMat=paint(0xe4e3dd,'paint');
  const circle=new THREE.CylinderGeometry(.392,.4,columnTop-lower,28);
  for(const u of axes){
    const o=new THREE.Mesh(circle,roundMat);
    o.name='下场承重圆柱';o.position.set(u,(lower+columnTop)/2,0);g.add(o);
  }
  for(const u of [-27,...axes,edge-.09]){
    if(u!==edge-.09)for(const v of [-15.5,15.5])post('下场端线方柱',u,v,.47,.50,lower-.02,columnTop);
    wall('夹层横向承重梁',u-.225,u+.225,upper-1.27,columnTop,-15.74,15.74,tile);
  }
  for(const v of posts){
    post('夹层临跑道小砖方柱',edge-.09,v,.421,.424,lower-.03,columnTop);
    const major=Math.abs(v)>14||v===0;
    const down=major?1.31:.90;
    wall(major?'下场纵向主梁':'下场小横肋',xmin,edge,upper-down,columnTop,v-(major?.24:.132),v+(major?.24:.132),white);
  }
  for(let i=-5;i<6;i+=2){
    const u=i*4.5;
    wall('下场井格次梁',u-.106,u+.106,upper-.86,columnTop,-15.74,15.74,tile);
  }
  for(const v of [-7.75,7.75])post('下场尽端柱',xmin+.42,v,.48,.48,lower,columnTop);
  // 绿面由独立网格承接，铺装顶标高即脚下标高，后续场线和篮架读取同一尺寸。
  const deck=(name,y,mat)=>{
    const a=new THREE.PlaneGeometry(edge-xmin,south-north);
    const f=new THREE.Mesh(a,mat);
    f.rotation.x=-Math.PI/2;f.position.set((edge+xmin)/2,y,0);f.name=name;g.add(f);
    return f;
  };
  const lowerFloor=deck('夹层下场绿色面层',lower,floor);
  const roofFloor=deck('并列球场面层',upper,paint(0x379f72,'paint'));
  const cutouts=[-4.65,4.65];
  // 14 号可辨柱间两条宽阶。两端共用高低基准，只有阶口切掉矮墙。
  for(let k=0;k<posts.length-1;k++){
    const a=posts[k],b=posts[k+1];
    if(cutouts.some(v=>Math.abs(v-(a+b)*.5)<.01))continue;
    wall('下场东边半墙',edge-.25,edge,lower-.07,street+.12,a,b,tile);
    wall('下场东边墙帽',edge-.28,edge+.022,street+.12,street+.183,a,b,gray);
  }
  const rises=7,tread=.322;
  for(const v of cutouts){
    for(let i=0;i<rises;i++){
      const top=street-i*(street-lower)/rises,x=edge-(i+.5)*tread;
      const f=B('夹层入口宽阶',x,(top+lower)/2-.011,v,tread,top-lower+.022,2.714,concrete);
      f.userData.stair={index:rises-i,topY:top};
      B('宽阶前缘防滑条',x-tread*.5+.043,top-.005,v,.046,.013,2.642,iron).userData.noSupport=true;
    }
    const key=v<0?'northEntry':'southEntry',s=v<0?-1:1;
    mark(key,rises,[[outer(v)+1.24,street,v],[edge+.63,street,v],[23.23,lower,v],[13,lower,v],[5.4,lower,v]]);
    test(key+' 邻跨矮墙',[23.6,lower,v+s*3.1],[27,lower,v+s*3.1]);
  }
  mark('crossFloor',14,[[outer(-4.65)+1,street,-4.65],[26.7,street,-4.65],[22.4,lower,-4.65],
    [22.4,lower,4.65],[26.7,street,4.65],[outer(4.65)+1,street,4.65]]);
  mark('lowerLong',0,[[21,lower,-8.61],[-25.26,lower,-8.61],[-25.26,lower,8.61],[21,lower,8.61]]);
  for(const u of axes)test('圆柱 '+u,[u,lower,-1.92],[u,lower,.52]);
  // 1 号 8.20 与 12.77 秒的三片球场沿夹层长轴排开，长边横在两栋校舍之间。
  const upperAxes=[-18.5,-1,16.5];
  const paintArea=(target,w,h,draw)=>{
    const map=makeTex(w,h,(ctx,tw,th)=>{
      ctx.save();
      ctx.scale(tw/(edge-xmin),th/(south-north));
      ctx.translate(-xmin,-north);
      draw(ctx);
      ctx.restore();
    });
    const mat=new THREE.MeshLambertMaterial({map});
    mat.userData.campusSurfaceHint='paint';target.material=mat;
  };
  paintArea(roofFloor,1792,1024,c=>{
    c.fillStyle='#3b996e';c.fillRect(xmin,north,edge-xmin,south-north);
    for(const u of upperAxes){
      c.fillStyle='#389869';c.fillRect(u-7.52,-14.2,15.04,28.4);
      paintBasketCourt(c,u,0,14.8,28,'#a44548');
    }
  });
  for(const x of upperAxes)for(const s of [-1,1]){
    post('侧场球架',x,s*14.62,.153,.173,upper,upper+3.38,iron);
    B('侧场球架伸臂',x,upper+3.29,s*13.65,.14,.12,2.03,iron);
    B('侧场球架背板',x,upper+3.455,s*12.8,1.80,1.05,.065,white);
  }
  // end-access
  g.userData.layout={estimated:true,upper,lower,street,xmin,edge,axes,posts,cutouts,rises,tread,levels};
  batchStaticBoxes(g);
  return {group:g,routes,levels,limits,world,starts:up};
})();
