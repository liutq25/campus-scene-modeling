/* 高二首层为连通餐厅。9 号片 33.17–35.57 只作设备细节参考，内部分区按用户说明打通。
 * 深色石面取 35.80–36.97，位置由高二内院向东-4.jpg 限定。桌数、分窗和龙头数为布置估算。 */
const diningHall=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tile=0xeeeae0,metal=0xa9aca7,edge=0x737b7b;
  // 两段实拍有长条钢凳、桌边翻沿、窄搁架。长度受柱跨和湖边弧墙限制，按连续通道复核。
  const tableLengths={north:[1.746,1.642,1.531,1.83],south:[1.83,1.83,1.37,1.83],round:[1.22,1.22,1.22]};
  const halls=[],wash=[],starts={};
  // 数组按柱跨定位桌椅，每项均属于同一餐厅。按两翼可用空间和门位单独布置。s 沿廊，d 指向售饭台。南翼最东间沿弯墙收窄。
  const layouts={
    north:[
      {s:[2.69,5.18,7.8],d:[2.15,4.64],windows:3},
      {s:[2.67,5.59,8.59],d:[2.27,4.77],windows:3},
      {s:[2.82,6.22],d:[2.32,4.68],windows:2},
      {s:[1.72,4.70],d:[2.12,4.75],windows:2}
    ],
    south:[
      {s:[2.35,4.39],d:[2.27],windows:2},
      {s:[2.10,4.46],d:[2.51],windows:2},
      {s:[1.83,4.45,7.16],d:[2.22,4.97],windows:3,bank:-1},
      {s:[1.74,4.43,7.02],d:[2.28],windows:3,bank:1}
    ],
    // 圆头沿弧面转向。餐桌保留直角，最外端缩进，入口留出通往售饭区的纵向过道。
    round:[
      {s:[2.74,4.99],d:[2.19,4.64,6.93],windows:2},
      {s:[2.8,5.02],d:[2.1,5.06,7.46],windows:2},
      {s:[2.55,4.66],d:[3.24,5.76,8.33],windows:2}
    ]
  };
  // 靠墙的两面公告牌都只写看清的抬头，照片中的具体菜名和公示内容不可辨。
  const notices=makeRecipe(1024,384,(g,w,h)=>{
    g.fillStyle='#f7f1e9';g.fillRect(0,0,w,h);
    g.fillStyle='#993039';g.font='bold 34px "Microsoft YaHei",sans-serif';g.textAlign='center';
    g.fillText('每 周 食 谱',256,48);g.fillText('食 堂 公 告 栏',765,48);
    for(let j=0;j<7;j++){
      g.fillStyle=j%2?'#fbdbd4':'#e9b7ba';g.fillRect(21+j*68,75,62,235);
      g.fillStyle='#803735';g.fillRect(37+j*68,60,30,6);
      g.fillStyle='#99676a';
      for(let k=0;k<12;k++)g.fillRect(31+j*68,92+k*17,34+(k*3+j)%8,2);
    }
    g.fillStyle='#a4b660';g.fillRect(0,h-42,w,38);
    g.fillStyle='#cc8e99';g.fillRect(w/2-2,0,4,h);
    for(let j=0;j<3;j++){
      g.fillStyle='#dbbec0';g.fillRect(537+j*155,81,134,222);
      g.fillStyle='#fffcf8';g.fillRect(541+j*155,85,126,214);
      if(j!==1)for(let k=0;k<20;k++){g.fillStyle='#817c77';g.fillRect(552+j*155,99+k*9,76+(k*7)%26,3);}
    }
  });
  const panelMat=new THREE.MeshLambertMaterial({map:notices,emissive:0x28221d,side:THREE.DoubleSide});
  function notice(room,dir){
    const {W,point,section,box}=room,s=dir<0?.139:W-.139,z=2.85;
    box('frame',s,1.62,z,.038,1.13,2.91,0x887a73);
    // 横轴取从观察者视角所见的右方，避免南北翼互为镜像。
    const o=point(s,1.62,z),inside=point(s-dir*.1,1.62,z).sub(o).normalize();
    const m=new THREE.Mesh(new THREE.PlaneGeometry(2.85,1.07),panelMat);
    m.position.copy(o).addScaledVector(inside,.021);m.rotation.y=Math.atan2(inside.x,inside.z);
    m.name='食堂每周食谱与公告栏';m.userData.noCollision=true;section.group.add(m);
  }
  // 两个角度都拍到连凳与桌面同色，搁条和方管连接到地脚。长度按通道逐跨留量。
  const stations=new Map(),tableMat=classroomKit.lit('metal',0x706e69,.302);
  function furniture(length){
    if(stations.has(length))return stations.get(length);
    const faces=new classroomKit.Faces(),box=classroomPhotoFit.prism(faces,V);
    const bright=0xdee0dd,steel=0xbabcb9,shade=0x858989,leg=length*.5-.195;
    box(0,.731,0,.731,.044,length,steel);
    box(0,.691,0,.713,.043,length-.036,shade);
    for(const s of [-1,1]){
      box(s*.36,.726,0,.019,.051,length+.003,bright);
      box(0,.718,s*(length-.008)/2,.71,.053,.021,0xa5a9a5);
      box(s*.575,.435,0,.299,.051,length-.064,steel);
      box(s*.714,.434,0,.023,.047,length-.063,bright);
      box(s*.578,.402,0,.28,.019,length-.089,shade);
      box(s*.246,.073,0,.055,.049,length-.232,0x929798);
      for(const t of [-1,1]){
        const z=t*leg,x=s*.571;
        box(s*.243,.355,z,.045,.682,.046,metal);
        box(x,.224,z,.049,.387,.051,metal);
        box(x,.033,z,.073,.058,.083,0x363839);
        box((x+s*.241)/2,.129,z,.381,.049,.047,steel);
        box(s*.245,.039,z,.073,.078,.079,edge);
      }
      box(0,.153,s*leg,.491,.054,.053,metal);
      box(0,.493,s*(leg-.043),.512,.038,.037,steel);
    }
    for(let j=-2;j<=2;j++)box(j*.09,.518,0,.022,.018,2*leg-.052,bright);
    const item={table:faces.geometry(),bounds:new THREE.BoxGeometry(1.46,.76,length+.014).translate(0,.38,0)};
    stations.set(length,item);return item;
  }
  function placeTables(room,layout,tables){
    const {section,point}=room,plan=[],instances=[];
    for(const d of layout.d)for(const s of layout.s){
      const center=point(s,.009,d);
      // 刚性桌椅保持直角，弧形一跨也不能随外墙扭斜。
      const axis=point(s,0,d+.12).sub(point(s,0,d)),a=Math.atan2(axis.x,axis.z);
      instances.push(new THREE.Matrix4().makeRotationY(a).setPosition(center));
      section.shade.patch(center,a,.926,tables.length*.636,.55);
      plan.push([center.x,center.z,a]);
    }
    const {table,bounds}=furniture(tables.length-.014);
    const mesh=new THREE.InstancedMesh(table,tableMat,instances.length);
    mesh.name='首层食堂不锈钢长桌连凳';mesh.userData.noBatch=true;mesh.userData.collisionGeometry=bounds;
    instances.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;
    section.group.add(mesh);
    return plan;
  }
  // 另一段餐厅近景可见梁间的白色三叶吊扇。叶面高于 2.8 m，不遮窗洞和灯带。
  const fanMaterial=classroomKit.lit('paint',0x737269,.49);
  const fan=(()=>{
    const shape=new classroomKit.Faces(),box=classroomPhotoFit.prism(shape,V);
    box(0,.161,0,.039,.327,.039,0xb6b4a6);
    box(0,.303,0,.138,.046,.138,0xd8dbd6);
    for(let k=0;k<3;k++){
      const a=Math.PI*2*k/3;
      box(0,.019,0,.205,.094,.206,0xd3d3c9,a);
      const axis=(r,h,width,depth,color)=>box(Math.cos(a)*r,h,-Math.sin(a)*r,width,.019,depth,color,a,.046);
      axis(.136,-.014,.136,.059,0xb4afa5);
      axis(.388,-.003,.446,.112,0xe3e1d8);
      axis(.62,-.003,.059,.094,0xdfdfd5);
    }
    return shape.geometry();
  })();
  function ceilingFans({section,W,D,H,point}){
    const mesh=new THREE.InstancedMesh(fan,fanMaterial,2);
    mesh.name='食堂梁间白色吊扇';mesh.userData.noCollision=true;
    for(const [i,v] of [D*.342,D*.68].entries()){
      const p=point(W/2,H-.332,v);
      mesh.setMatrixAt(i,new THREE.Matrix4().makeRotationY(W+.431*i).setPosition(p));
    }
    mesh.instanceMatrix.needsUpdate=true;
    section.group.add(mesh);
  }
  function servery(room,n){
    const {box,W,D,H}=room,z=D-1.93,lo=.2,hi=W-1.49,bay=(hi-lo)/n;
    // 取餐处沿外围布置连排低柜。柜台上方不设隔墙、整排竖框或落地柜，保留上悬标识和浅盘。
    const part=(x,y,w,h,depth,c,offset=0)=>box('catering',x,y,z+offset,w,h,depth,c);
    part((lo+hi)/2,.425,hi-lo,.846,.26,tile);
    part((lo+hi)*.5,2.342,hi-lo,.20,.115,0xd7d8d1);
    for(const x of [lo+.15,hi-.15])part(x,(H+2.442)/2,.027,H-2.442,.027,metal);
    part((lo+hi)*.5,.894,hi-lo+.16,.099,.76,metal,-.053);
    for(let j=0;j<n;j++){
      const x=lo+(j+.5)*bay;
      box('kitchen',x,2.342,z-.063,bay-.23,.167,.048,0x8b3835);
      box('kitchen',x,2.21,z-.063,bay-.102,.068,.103,edge);
      for(const dx of [-1,1]){
        for(const t of [.197,.576]){
          const u=x+dx*t;
          box('kitchen',u,.965,z+.07,.34,.058,.38,0x707c7e);
          box('kitchen',u,.993,z+.07,.353,.021,.399,0xc5c9c4);
          box('kitchen',u,1.006,z+.07,.297,.012,.339,0x727572);
        }
      }
    }
    for(let j=0;j<=3;j++)box('kitchen',(lo+hi)/2,.12+j*.21,z-.134,hi-lo,.008,.012,0x9e9d95);
    box('kitchen',(lo+hi)/2,.923,z-.445,hi-lo+.14,.041,.037,0x63696c);
    return {n,left:lo,right:hi,z,height:.944,openCounter:true};
  }
  function structure(room,wing,index){
    const {box,W,D,H}=room;
    // 只在建筑外侧的四个端面留墙。穿楼过道两边、楼梯前、回折处的柱跨相通。
    const left=index===0&&wing!=='round';
    const right=wing==='round'&&index===2;
    const edges=room.fullEnds=[];
    if(left)edges.push(.056);
    if(right)edges.push(W-.056);
    for(const x of edges)box('plaster',x,H/2,D/2,.112,H+.008,D,tile);
    if(!left&&!(wing==='round'&&!index)){
      // 不跨越入口净空，配餐分界只在梁底接柱。
      const z=D-1.94;
      box('plaster',.19,H/2,z,.38,H,.38,tile);
      box('trim',.19,H-.158,D/2,.39,.316,D-.19,0xe3e3dc);
      box('trim',.19,.101,z,.405,.202,.40,0x877d72);
    }
    // 南岸凸窗向湖面突出 2.64 m，保留临水两道窗肩。端部留出转身空间。
    if(wing==='south'&&index===2)
      for(const x of [.06,W-.06])box('masonry',x,H/2,1.318,.12,H,2.64,tile);
  }
  function openFront(room,slots){
    const {W,H,box,doors}=room;
    box('trim',W/2,H-.162,0,W,.324,.29,0xe0ded5);
    // 原入口记作通行测线，仍在同一个位置接入就餐区。此处没有门框、玻璃或内窗台。
    for(const slot of slots)if(slot.door)doors.push({l:slot.l,r:slot.r,z:0,open:true,openBay:true});
  }
  function floorAndLights({W,D,H,box,fullEnds}){
    box('slate',W/2,.004,D/2,W,.008,D-.16,0x99978e);
    for(let x=.61;x<W-.15;x+=.61)box('slate',x,.009,D/2,.005,.002,D-.2,0x6f6d68);
    for(let z=.61;z<D-.15;z+=.61)box('slate',W/2,.009,z,W-.2,.002,.005,0x6e6c68);
    for(const s of [W*.29,W*.71]){
      box('trim',s,H-.092,D/2,.255,.184,D-.19,0xd5d5cb);
      for(const z of [D*.22,D*.55,D*.85]){
        box('kitchen',s,H-.209,z,1.30,.065,.225,0xb8b9b9);
        for(const sign of [-1,1])box('light',s,H-.25,z+sign*.05,1.22,.029,.044,0xfffcea);
      }
    }
    for(const u of fullEnds){
      const x=u<W/2?.119:W-.119;
      for(let y=.31;y<H-.14;y+=.31)box('kitchen',x,y,D/2,.012,.007,D-.22,0xb3b2af);
      for(let z=.62;z<D-.14;z+=.62)box('kitchen',x,H/2,z,.013,H-.23,.008,0xb6b8b7);
    }
  }
  const silver=new THREE.MeshPhongMaterial({color:0xc6d0d1,shininess:77,specular:0x838b94});
  const dark=new THREE.MeshLambertMaterial({color:0x383639});
  const pipe=new THREE.CylinderGeometry(.017,.017,1,10);
  // 槽内石材使用独立纹理坐标，灰黑石英、小片浅色骨料与底层斑块的尺度分开。
  const granite=makeTex(768,192,(g,w,h)=>{
    let seed=72187;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    g.fillStyle='#625654';g.fillRect(0,0,w,h);
    const palette=['#342f32','#997967','#d2c1b6','#988078','#e7dfd4','#423c40','#514446','#b5a696'];
    for(const [count,r,alpha] of [[2100,12,.14],[31000,3.25,.38],[39000,1.32,.52]]){
      g.globalAlpha=alpha;
      for(let j=0;j<count;j++){
        const s=rand()*r+.33;
        g.fillStyle=palette[Math.floor(rand()*8)];
        g.fillRect(rand()*w,rand()*h,s,s*(.42+.84*rand()));
      }
    }
    g.globalAlpha=1;
  },[1,1]);
  const graniteMat=new THREE.MeshPhongMaterial({map:granite,side:THREE.DoubleSide,emissive:0x201b1b,
    shininess:63,specular:0x9f9b97});
  graniteMat.userData.campusSurfaceHint='polishedStone';
  silver.userData.campusSurfaceHint='metal';
  // 龙头和低位排水支管采用实物管段，不在窗洞前补高墙。
  function plumbing(room,a,b){
    const {point,box,section}=room,L=b-a,m=(a+b)/2,n=Math.max(1,Math.round(L/1.35));
    const taps=[];
    const span=(x,z)=>point(x,0,z).distanceTo(point(x,0,0));
    // 岸线有压缩。用各段局部坐标限制伸向通行侧的台深。
    const scale=.5/span(m,-.5),z=v=>scale*v;
    const basin=(k,x,y,d,w,h,depth,c)=>box(k,x,y,z(d),w,h,z(depth),c);
    const metalParts=[];
    function tube(x0,y0,d0,x1,y1,d1,r=.017){
      const p=point(x0,y0,z(d0)),q=point(x1,y1,z(d1));
      const direction=q.clone().sub(p),length=direction.length();
      const rot=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),direction.normalize());
      metalParts.push(new THREE.Matrix4().compose(p.lerp(q,.5),rot,V(r/.017,length,r/.017)));
    }
    basin('trough',m,.646,-.35,L,.107,.50,0xabaaa3);
    basin('stone',m,.715,-.35,L,.032,.466,0x514849);
    basin('trough',m,.757,-.59,L,.221,.065,0xc6c2b9);
    basin('stone',m,.865,-.59,L+.008,.029,.075,0x665d5d);
    basin('trough',m,.821,-.131,L,.412,.055,tile);
    for(const x of [a+.03,b-.03])basin('trough',x,.764,-.362,.058,.211,.48,0xb9b6ae);
    // 方砖挡水带与斑状花岗岩槽底。细节在台内，通行碰撞由槽底和外沿承担。
    for(let j=1;j<L/.57;j++)basin('kitchen',a+j*.57,.907,-.161,.007,.241,.008,0xb7b7af);
    const floor=new THREE.BufferGeometry(),positions=[],uv=[],ix=[],strips=Math.ceil(L/.32);
    for(let j=0;j<=strips;j++){
      const x=a+.038+(L-.076)*j/strips;
      for(const [d,v]of [[-.552,0],[-.161,1]]){
        positions.push(...point(x,.7317,z(d)).toArray());uv.push(j*L/strips/1.536,v);
      }
      const k=j*2;
      if(j)ix.push(k-2,k-1,k,k-1,k+1,k);
    }
    floor.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    floor.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    floor.setIndex(ix);floor.computeVertexNormals();
    const lining=new THREE.Mesh(floor,graniteMat);lining.name='南岸洗碗槽斑石衬面';
    lining.userData.noCollision=true;section.group.add(lining);
    tube(a+.13,.256,-.217,b-.13,.256,-.217,.041);
    // 窗下可见浅色通管和短阀，横向管径按方砖估算。台下横管是独立排水。
    tube(a+.069,1.098,-.18,b-.069,1.098,-.18,.022);
    for(let i=0;i<=n;i++){
      const x=a+.083+(L-.166)*i/n;
      tube(x-.025,1.098,-.18,x+.025,1.098,-.18,.032);
      basin('kitchen',x,1.067,-.157,.063,.117,.039,0x777b78);
    }
    basin('kitchen',m,.745,-.623,L,.034,.017,0xd7d2c9);
    basin('kitchen',m,.683,-.623,L,.013,.018,0x848077);
    for(let i=0;i<Math.floor(L/1.36);i++)
      basin('kitchen',a+1.36*(i+1),.766,-.624,.008,.188,.018,0x787776);
    for(let i=0;i<=n;i++){
      const x=a+.076+i*(L-.152)/n;
      if(!(i%2)||i===n)basin('trough',x,.295,-.331,.123,.602,.44,0xa29e95);
      if(i===n)break;
      const u=a+L*(i+.5)/n;
      tube(u,.81,-.184,u,1.107,-.184,.018);
      tube(u,1.097,-.184,u,1.097,-.353);
      tube(u,1.105,-.353,u,1.012,-.353,.021);
      tube(u-.031,1.13,-.19,u+.102,1.174,-.241,.012);
      tube(u+.065,1.161,-.227,u+.110,1.177,-.242,.017);
      tube(u,1.039,-.181,u,1.111,-.181,.032);
      tube(u,1.04,-.351,u,1.009,-.351,.025);
      tube(u,.968,-.184,u,.987,-.184,.031);
      tube(u,1.094,-.185,u,1.13,-.185,.015);
      tube(u,.261,-.223,u,.546,-.223,.038);
      tube(u,.54,-.215,u,.54,-.33,.038);
      tube(u,.54,-.325,u,.636,-.325,.038);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.054,.054,.005,14),dark);
      cap.position.copy(point(u,.734,z(-.325)));cap.userData.noCollision=true;
      cap.name='南岸洗碗槽排水口';section.group.add(cap);
      taps.push(point(u,1.012,z(-.353)).toArray());
    }
    const plumbing=new THREE.InstancedMesh(pipe,silver,metalParts.length);
    metalParts.forEach((mat,i)=>plumbing.setMatrixAt(i,mat));
    plumbing.name='洗碗池龙头与排水管';plumbing.userData.noCollision=true;plumbing.frustumCulled=false;section.group.add(plumbing);
    const result={a,b,depth:z(.626),height:.8795,taps,estimated:true};
    wash.push(result);return result;
  }
  function build(room,wing,index,bankWall){
    const area=layouts[wing][index],{W,doors,point}=room;
    floorAndLights(room);
    ceilingFans(room);
    const length=tableLengths[wing][index],tables={width:1.46,length,back:length*.5,height:.753};
    const plan=placeTables(room,area,tables),counter=servery(room,area.windows);
    const side=bankWall||room,door=side.doors[0];
    if(wing==='north'&&index===0||wing==='south'&&index===0)notice(room,-1);
    if(wing==='round'&&index===2)notice(room,1);
    let basin=null;
    if(area.bank)basin=area.bank<0?plumbing(room,.42,door.l-.61):plumbing(side,door.r+.66,side.W-.45);
    const spec={wing,index,counter,basin,table:tables,stations:plan.length,estimated:true};
    if(wing==='north'&&index===1||wing==='south'&&index===2||wing==='round'&&index===0){
      const u=(door.l+door.r)/2;
      starts['dining-'+wing]=[point(u,0,-.84),point(u,0,3.31)];
    }
    if(area.bank===-1)starts['dining-wash']=[point(.86,0,-1.095),point(5.36,0,-.5)];
    halls.push(spec);return {plan,spec};
  }
  return {build,starts,wash,halls,structure,openFront};
})();
