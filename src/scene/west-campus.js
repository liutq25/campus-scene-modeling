/* 老校区西侧的相邻校舍。仅按可见轮廓建外部体量，不据此推定年级或房间用途。 */
{
  const district=new THREE.Group();district.name='风雨操场以西的校舍与场地';scene.add(district);
  const paint=color=>new THREE.MeshLambertMaterial({color});
  const stone=paint(0xb5b6aa),white=paint(0xe6e6dc),coping=paint(0x903f34);
  const roof=paint(0x8e928a),shadow=paint(0x44504d),ivory=paint(0xdfdac4);
  const asphalt=paint(0x626969),mark=paint(0xe2e0cd),turf=paint(0x627849),block=paint(0xaaa79d);
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(district,name,x,y,z,w,h,d,mat);

  function blockAt(name,x,z,degrees) {
    const group=new THREE.Group();group.name=name;
    group.position.set(x,0,z);group.rotation.y=THREE.MathUtils.degToRad(degrees);
    district.add(group);return group;
  }
  // 对照视频只取各自牌面的局部，楼身、窗口和屋顶使用独立几何。
  function facadePrint(parent,key,title,x,y,z,w,h,yaw=0){
    const fallback=makeTex(16,16,(c,w,h)=>{c.fillStyle='#b8ac94';c.fillRect(0,0,w,h);});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),filmSurface(key,fallback));
    m.position.set(x,y,z);m.rotation.y=yaw;m.name=title;parent.add(m);
  }
  // 西侧的辅助操场，长轴和大场近似平行，三片蓝色篮球场横置。
  {
    const g=blockAt('西侧小运动场',-124,0,0);
    g.position.y=CAMPUS_PLAN.primary.surface-.09;
    const field=makeTex(768,1536,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/48,h/88);
      c.fillStyle='#b1543f';c.fillRect(-24,-44,48,88);
      c.fillStyle='#27877a';c.beginPath();
      c.moveTo(-18,-20);c.arc(0,-20,18,Math.PI,2*Math.PI);
      c.lineTo(18,20);c.arc(0,20,18,0,Math.PI);c.fill();
      c.strokeStyle='rgba(235,220,199,.68)';c.lineWidth=.064;
      for(let k=0;k<=5;k++){
        const r=18+k*1.16;
        c.beginPath();c.moveTo(-r,-20);c.arc(0,-20,r,Math.PI,2*Math.PI);
        c.lineTo(r,20);c.arc(0,20,r,0,Math.PI);c.closePath();c.stroke();
      }
      for(const z of [-17,0,17]){
        c.save();c.translate(0,z);c.rotate(Math.PI/2);
        paintBasketCourt(c,0,0,14.4,28,'#22619e');c.fillStyle='#bc313c';c.beginPath();c.arc(0,0,1.78,0,Math.PI*2);c.fill();c.restore();
      }
      for(const z of [-29.6,29.6]){
        c.fillStyle='#326ea1';c.fillRect(-9,z-4.5,18,9);
        c.strokeStyle='#e5e8e3';c.strokeRect(-9,z-4.5,18,9);
        c.beginPath();c.moveTo(0,z-4.5);c.lineTo(0,z+4.5);c.stroke();
      }
    });
    const geo=new THREE.ShapeGeometry(new THREE.Shape(stadiumPts(40,24,64)));
    geo.rotateX(-Math.PI/2);geo.rotateY(Math.PI/2);
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/48,.5-p.getZ(i)/88);
    const court=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:field}));
    court.position.y=.09;court.name='西侧小运动场面层';g.add(court);
    const blue=paint(0x267ab1);
    for(const z of [-17,0,17])for(const s of [-1,1]){
      campusBox(g,'小场篮架立柱',s*14.7,1.73,z,.17,3.3,.17,blue);
      campusBox(g,'小场篮架横臂',s*13.8,3.34,z,1.93,.14,.14,blue);
      campusBox(g,'小场篮板',s*12.8,3.51,z,.09,1.05,1.8,white);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.225,.022,5,15),coping);
      rim.position.set(s*12.44,3.14,z);rim.rotation.x=Math.PI/2;g.add(rim);
    }
    // 屋面西沿两梯下到风雨场；仅北端在灰棚下续接小场。梯段与沿场立面见 primary-links.js。
    batchStaticBoxes(g);
  }
  // 大跨度浅色屋面及周边层间带，两坡沿东西方向伸展。
  {
    const g=blockAt('西北浅色大屋面场馆',-135,-65.56,7.3);
    const sides=new THREE.MeshLambertMaterial({map:campusWindows(3,12)});
    const ends=new THREE.MeshLambertMaterial({map:campusWindows(3,6)});
    campusBox(g,'大屋面场馆低楼',0,5.6,0,53.4,11.2,35,[ends,ends,roof,stone,sides,sides]);
    campusBox(g,'场馆围边檐口',0,11.2,0,54.4,.58,36.4,white);
    campusGable(g,'场馆通长双坡屋面',0,0,46,35,11.5,3.15,paint(0xc6cfd0));
    for(const side of [-1,1]){
      campusBox(g,'大屋面场馆朱红色端部平台',side*24.9,11.62,0,5,.18,34.6,coping);
      campusBox(g,'大屋面场馆红瓦短檐',0,10.76,side*17.55,45,.52,1.42,coping);
    }
    for(let i=-21;i<=21;i+=2.1)for(const s of [-1,1]){
      campusBeam(g,'场馆采光顶压条',[i,11.54,17.5*s],[i,14.71,0],.10,white);
    }
    for(const s of [-1,1]){
      for(let z=-16;z<17;z+=10.7)campusBox(g,'两翼竖向窗塔',s*25.7,6.3,z,3.2,12.6,4.4,white);
      campusBox(g,'长窗上沿遮阳板',0,7.85,s*17.6,50,.32,1.38,stone);
      for(let x=-21;x<=21;x+=6)campusBox(g,'场馆外墙竖肋',x,5.45,s*17.62,.5,10.9,.5,white);
    }
    // 1 号片 00:48–49。宽阶、双柱门廊、两翼条幅和三角白架，正立面朝西侧圆花圃。
    const front=new THREE.Group();front.name='西侧体育馆临广场立面';
    front.position.set(-26.73,0,0);front.rotation.y=-Math.PI/2;g.add(front);
    const face=paint(0xd2beaa),beam=paint(0xbca995),tile=paint(0xb75842),glass=paint(0x4a626c);
    const dark=paint(0x243035),moss=paint(0x52723a);
    const wall=(name,x,y,z,w,h,d,m)=>campusBox(front,name,x,y,z,w,h,d,m);
    wall('体育馆背衬墙',0,6.58,.64,35.64,13.16,1.42,face);
    wall('体育馆门厅深处',0,3.17,1.4,14.68,4.12,.14,dark);
    wall('体育馆横向浅石门楣',0,5.87,2.74,18.41,.72,3.06,face);
    wall('体育馆暗底长屏',0,6.07,4.32,18.22,.67,.17,dark);
    wall('体育馆双层入口平台',0,1.05,2.8,18.57,.31,3.2,beam).userData.flightTread=true;
    for(const s of [-1,1]){
      wall('体育馆正面两侧墙垛',s*15.84,6.65,1.97,4.15,13.3,2.51,face);
      wall('体育馆檐下双柱',s*3.22,3.37,3.86,.57,4.42,.63,coping);
      wall('体育馆入口方墩',s*8.01,3.32,3.62,1.86,4.5,1.32,face);
      for(let f=0;f<3;f++){
        const y=2.35+f*2.63;
        wall('体育馆侧窗玻璃',s*12.01,y,1.49,2.39,2.11,.11,glass);
        for(const dx of [-1.16,-.38,.38,1.16])wall('体育馆侧窗框',s*12.01+dx,y,1.58,.058,2.16,.095,white);
        wall('体育馆侧窗横格',s*12.01,y+.19,1.59,2.37,.051,.09,white);
      }
      wall('体育馆侧花池',s*13.65,.48,4.94,8.8,.91,3.09,coping);
      wall('体育馆侧花池压边',s*13.65,.96,4.94,8.96,.115,3.17,white);
      for(let i=0;i<7;i++){
        const tree=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),moss);
        tree.position.set(s*(10.03+i*1.19),1.51+i%3*.177,4.93+.37*Math.sin(i));
        tree.rotation.y=i*1.3;tree.scale.set(1.23,1.09+i%2*.22,1.56);tree.name='体育馆入口灌木';front.add(tree);
      }
      for(const x of [13.77,17.44])for(const z of [-1.18,3.09])
        wall('体育馆屋顶白框立柱',s*x,14.48,z,.29,2.86,.26,white);
      for(const x of [13.77,17.44])wall('体育馆屋顶白框侧梁',s*x,15.81,.95,.30,.35,4.42,white);
      for(const z of [-1.18,3.09])wall('体育馆屋顶白框横梁',s*15.61,15.81,z,4.01,.35,.31,white);
      wall('体育馆浅红侧瓦檐',s*15.71,13.62,1.22,4.24,.24,4.36,tile).rotation.x=.24;
      for(const z of [2.82,-1.62])campusBeam(front,'体育馆屋顶白色三角架',[s*4.91,14.07,z],[0,18.4,z],.39,white);
    }
    for(let i=0;i<8;i++){
      const y=(i+1)*.15;
      wall('体育馆广场宽阶',0,y*.5,7.69-(i+.5)*.43,18.13,y,.437,stone).userData.flightTread=true;
    }
    wall('体育馆白架底梁',0,14.15,2.82,10.13,.36,.36,white);
    wall('体育馆白架脊梁',0,18.36,.60,.35,.35,4.61,white);
    wall('体育馆浅红色通长瓦檐',0,13.53,.86,27.91,.28,4.93,tile).rotation.x=.16;
    wall('体育馆上层中间墙',0,7.99,1.93,21.7,2.83,1.1,face);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*2.05;
      wall('体育馆二层通窗',x,8.33,2.54,1.93,1.26,.13,glass);
      for(const dx of [-.41,.41])wall('体育馆二层窗框',x+dx,8.33,2.63,.051,1.29,.07,white);
    }
    wall('体育馆上层挑出层',0,11.08,2.23,27.84,4.34,1.82,face);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*2.51;
      wall('体育馆上层竖向窄窗',x,11.62,3.20,.62,1.91,.153,dark);
      wall('窄窗浅色窗台',x,10.62,3.25,.89,.096,.24,beam);
      wall('窄窗左侧挑板',x-.398,11.61,3.36,.19,2.11,.43,face);
    }
    facadePrint(front,'hallL','体育馆左侧题字',-15.92,8.95,3.247,2.84,7.94);
    facadePrint(front,'hallR','体育馆右侧题字',15.92,8.95,3.247,2.84,7.94);
    facadePrint(front,'hallBand','体育馆横向题字',0,9.63,3.157,25.27,1.05);
    facadePrint(front,'hallName','体育馆门楣匾额',0,7.08,2.666,9.53,1.71);
    batchStaticBoxes(front);batchStaticBoxes(g);
  }
  // 西南长楼朝向来自俯视图。临大场一面有浅色带窗和红色压顶，参考 2.jpg。
  function buildRow(name,x,z,w,d,n,angle,accent=false){
    const g=blockAt(name,x,z,angle),fh=3.4,H=n*fh;
    if(name==='西南临场长楼')g.position.y=CAMPUS_PLAN.primary.surface;
    const elevations=new THREE.MeshLambertMaterial({map:campusWindows(n,Math.round(w/4.45))});
    const endMat=new THREE.MeshLambertMaterial({map:campusWindows(n,Math.max(3,Math.round(d/4.7)))});
    campusBox(g,name+'楼身',0,H/2,0,w,H,d,[endMat,endMat,roof,stone,elevations,elevations]);
    campusBox(g,'灰色平屋面',0,H+.10,0,w+.5,.22,d+.5,roof);
    const trim=accent?coping:white;
    for(const s of [-1,1]){
      campusBox(g,'长楼压顶',0,H+.42,s*(d/2+.18),w+.88,.64,.48,trim);
      campusBox(g,'端部压顶',s*(w/2+.18),H+.42,0,.48,.64,d,trim);
      for(let i=1;i<=n;i++)campusBox(g,'层间浅色遮阳带',0,i*fh-.23,s*(d/2+.13),w+.3,.23,.54,white);
      for(let i=0;i<4;i++){
        const u=w*(i/4-.375);
        // 避免用原来示意的外挂楼梯间堵住二楼实际接廊。
        if(name==='西南临场长楼'&&s<0&&u>34)continue;
        campusBox(g,'长楼楼梯间',u,H/2+.82,s*(d/2-.23),2.6,H+1.64,2.36,white);
        campusBox(g,'楼梯间竖窗',u,H/2+.9,s*(d/2+.97),1.1,H-1.25,.075,shadow);
        for(let j=1;j<n;j++)campusBox(g,'梯间白色横格',u,fh*j,s*(d/2+1.02),1.14,.22,.12,white);
      }
    }
    if(name==='西南临场长楼'){
      const z=-d/2-.4;
      const opening=new THREE.MeshLambertMaterial({color:0x455159});
      for(let k=0;k<3;k++){
        const y=k*fh;
        const high=k===1?34:w/2,mid=(high-w/2)/2,span=high+w/2;
        campusBox(g,'西侧长楼低三层内廊',mid,y+1.78,z+.16,span,2.85,.20,opening);
        campusBox(g,'西侧长楼暗红栏板',mid,y+.69,z-.05,span,.81,.35,coping);
        campusBox(g,'西侧长楼低层压边',mid,y+1.135,z-.09,span,.091,.4,white);
      }
      for(let k=0;k<=24;k++){
        const x=(k/24-.5)*(w-.34);
        if(x>=34)continue;
        campusBox(g,'西侧长楼白色廊柱',x,5.08,z-.28,.34,10.16,.39,white);
      }
      // 9.mp4 57.53 秒。低层为红色栏板、浅色方柱。二层接桥段留出有进深的步行外廊。
      const y2=fh,front=-11.90,back=-8.52,lo=34,hi=62;
      const band=(label,l,r,y,a,b,h,m)=>campusBox(g,label,(l+r)/2,y,(a+b)/2,r-l,h,b-a,m);
      band('小学部二楼走廊承重板',lo,hi,y2-.12,front,back,.24,stone);
      band('小学部二楼走廊板底梁',lo,hi,y2-.28,front,front+.32,.27,white);
      band('小学部二楼走廊上盖',lo,hi,2*fh-.122,front,back,.244,white);
      band('二楼廊外三层实栏板',lo,hi,2*fh+.55,front,front+.202,1.11,coping);
      band('教学楼外廊压边',lo,hi,2*fh+1.14,front-.047,front+.243,.083,white);
      // 转角入口在 57.5 至 62 之间，桥面和廊板在局部 v=-11.90 共边。
      band('小学部二楼临场栏板',lo,46,y2+.605,front,front+.173,.825,coping);
      band('小学部二楼实踢脚',lo,46,y2+.106,front,front+.172,.219,white).userData.noSupport=true;
      band('小学部二楼临场栏板压顶',lo,46,y2+1.076,front-.04,front+.214,.115,white);
      for(const u of [lo,hi]){
        band('接廊尽端实栏',u-.099,u+.099,y2+.549,front,back,1.1,coping);
        band('接廊尽端压边',u-.113,u+.113,y2+1.14,front,back,.091,white);
      }
      for(let j=0;j<=6;j++){
        const u=j===6?hi:lo+4.7*j;
        campusBox(g,'小学部连廊方柱',u,fh+.027,front+.06,.344,2*fh+.054,.321,white);
      }
      band('小学部走廊靠教室侧墙',lo,hi,1.5*fh,back-.18,back+.07,fh,white);
      for(let j=0;j<6;j++){
        const u=lo+2.35+4.65*j;
        band('小学部临廊内窗',u-1.36,u+1.36,fh+1.769,back-.215,back-.176,1.42,opening);
        for(let i=-2;i<=2;i++)band('小学部临廊窗框',u+i*.661-.022,u+i*.661+.022,fh+1.77,back-.25,back-.19,1.45,white);
        band('小学部廊内横窗格',u-1.36,u+1.36,fh+2.18,back-.25,back-.19,.053,white);
      }
      for(let i=0;i<3;i++)campusBox(g,'西侧长楼首层白梁',0,3.22+i*fh,z-.24,w,.39,.68,white);
    }
    for(let i=0;i<3;i++){
      const u=w*(i-1)/3.3;
      campusBox(g,'屋面设备',u,H+1.2,0,6.2,2.2,4,stone);
      campusBox(g,'屋面设备檐口',u,H+2.38,0,6.6,.2,4.4,white);
    }
    batchStaticBoxes(g);return g;
  }
  buildRow('西南临场长楼',-164,56.8,124,17,8,-6.2,true);
  buildRow('西南后排楼',-172,101,141,15.8,5,-6.2);
  buildRow('西南短翼',-108,86,20,16,5,-6.2);
  // 1.mp4 首帧和 00:08–12 的院落有成对纵楼和三处采光井。
  for(const [name,x,z,len,depth,angle,count] of [['西侧内院',-201,-14,99,33,6.5,3],['西北内院',-209,-124,71,35,5,2]]){
    const g=blockAt(name+'回形楼',x,z,angle);
    const facade=new THREE.MeshLambertMaterial({map:campusWindows(5,Math.round(len/4))});
    const endMat=new THREE.MeshLambertMaterial({map:campusWindows(5,4)});
    for(const side of [-1,1]){
      const zz=side*(depth/2-4.4);
      const balcony=name==='西侧内院'&&side<0;
      const depthEnd=balcony?len-4.2:len;
      const frontBox=[balcony?shadow:endMat,endMat,roof,stone,facade,facade];
      if(!balcony){
        campusBox(g,'回形楼南北两翼',(depthEnd-len)/2,8.5,zz,depthEnd,17,8.8,frontBox);
      }else{
        // 按 10.mp4 9.47 秒门厅与竖向白缝分段。只在朝馆首层掏出约 3 m 深的门廊，
        // 保留上层原轮廓和窗材质坐标，后方看不清的室内在深色内墙处截止。
        const left=-len/2,right=left+depthEnd,axis=13.84;
        const segment=(x0,x1,y0,y1,z1,z2,materials=frontBox)=>{
          const m=campusBox(g,'回形楼临路保留墙体',(x0+x1)/2,(y0+y1)/2,(z1+z2)/2,x1-x0,y1-y0,z2-z1,materials);
          const uv=m.geometry.attributes.uv,pt=m.geometry.attributes.position;
          for(let i=0;i<uv.count;i++){
            const f=i>>2;
            const coord=pt.getX(i)+m.position.x;
            const u=f===5?(right-coord)/depthEnd:f===4?(coord-left)/depthEnd:uv.getX(i);
            uv.setXY(i,u,(pt.getY(i)+m.position.y)/17);
          }
        };
        segment(left,right,3.36,17,zz-4.4,zz+4.4);
        segment(left,axis-6.02,0,3.36,zz-4.4,zz+4.4);
        segment(axis+6.02,right,0,3.36,zz-4.4,zz+4.4);
        segment(axis-6.02,axis+6.02,0,3.36,zz-1.46,zz+4.4,shadow);
      }
      if(balcony){
        // 00:10 与 00:12，架空场北侧端头有敞开的折廊，栏板随转角回到房间。
        const x=len*.5,voidX=x-2.08;
        for(const end of [-1,1])campusBox(g,'折廊通高白色边墙',voidX,8.5,zz+end*4.25,4.24,17,.30,white);
        for(let i=0;i<5;i++){
          const y=i*3.4;
          campusBox(g,'端头折廊灰地坪',voidX,y+.08,zz,4.25,.16,8.72,stone);
          campusBox(g,'折廊檐下白梁',x-.19,y+3.18,zz,.35,.44,8.48,white);
          campusBox(g,'外廊白色矮栏板',x-.05,y+.51,zz,.21,.89,7.54,white);
          for(const sign of [-1,1]){
            campusBox(g,'端头廊转角柱',x-.15,y+1.7,zz+sign*3.79,.33,3.4,.42,white);
            campusBox(g,'端头折廊回转栏板',x-1.23,y+.51,zz+sign*3.85,2.16,.89,.34,white);
            campusBeam(g,'端头外廊折线白边',[x+.03,y+1.0,zz+sign*3.95],[x+.03,y+1.0,zz],.082,white);
            campusBox(g,'折廊后墙立窗',x-4.14,y+1.73,zz+sign*2.52,.13,1.95,1.32,stone);
          }
        }
      }
      campusBox(g,'回形楼平檐',0,17.03,zz,len+.5,.28,9.12,roof);
      campusBox(g,'回形楼红褐色檐边',0,16.74,side*(depth/2+.15),len+.6,.57,.3,coping);
      for(let i=1;i<=5;i++)campusBox(g,'内院浅色遮阳带',0,i*3.37,side*(depth/2-8.7),len,.25,1.46,white);
    }
    for(let k=0;k<=count;k++){
      const xx=(len-7.3)*(k/count-.5);
      let ends=endMat;
      if(name==='西侧内院'&&k===count){
        const win=makeTex(512,640,(c,w,h)=>{
          c.fillStyle='#dfdfd8';c.fillRect(0,0,w,h);
          for(let i=0;i<5;i++)for(let j=0;j<3;j++){
            const x=72+j*151,y=28+i*128;
            c.fillStyle='#626769';c.fillRect(x-2,y-2,33,83);
            c.fillStyle='#373e47';c.fillRect(x,y,29,79);
            c.fillStyle='#c6c7c3';c.fillRect(x,y+27,29,3);
          }
        });
        ends=new THREE.MeshLambertMaterial({map:win});
        campusBox(g,'小场后楼梯间天面房',xx-.35,18.28,2.05,5.83,2.64,7.3,white);
        campusBox(g,'小场后楼梯间天面灰顶',xx-.35,19.63,2.05,6.22,.14,7.67,roof);
      }
      campusBox(g,'回形楼横向连廊楼板',xx,8.5,0,7.3,17,depth-17.52,[ends,endMat,roof,stone,white,white]);
      for(let j=0;j<5;j++)campusBox(g,'回形楼梯间白腰线',xx,j*3.4+.18,0,7.74,.31,depth-17.50,white);
    }
    batchStaticBoxes(g);
  }
  // 西北回形楼南边的图书馆，1.mp4 00:41–43。门厅白架、东侧的红瓦小亭和旁侧花树可作方位参照。
  {
    const g=blockAt('西侧图书馆',-212,-91,5);
    const wall=(name,x,y,z,w,h,d,m)=>campusBox(g,name,x,y,z,w,h,d,m);
    const dark=paint(0x344746),red=paint(0x9e4235),warm=paint(0xe5d3ae),brown=paint(0x714029);
    const roofM=campusRoofFinish();
    const rows=new THREE.MeshLambertMaterial({map:campusWindows(4,8)});
    const short=new THREE.MeshLambertMaterial({map:campusWindows(4,4)});
    wall('图书馆四层主体',-12,7.4,0,31.5,14.8,16.5,[short,white,roofM,white,rows,rows]);
    wall('图书馆西翼灰顶',-12,14.91,0,31.71,.25,16.75,roofM);
    wall('图书馆东翼低楼',14.91,5.62,-1.95,22.4,11.24,12.84,[short,white,roofM,white,short,short]);
    wall('图书馆低楼设备平台',14.91,11.29,-1.93,22.66,.19,12.97,roofM);
    wall('图书馆东翼露台上层',7.82,13.01,-2.1,8.34,3.72,12.47,[white,white,roofM,white,short,white]);
    for(const s of [-1,1]){
      wall('图书馆立面白色柱',s*4.26,7.82,8.68,.46,15.64,.64,white);
      campusBeam(g,'图书馆屋面三角挑架',[s*4.26,15.54,8.68],[0,19.42,3.78],.46,white);
      campusBeam(g,'图书馆屋面三角侧梁',[s*4.26,15.54,-.38],[0,19.42,3.78],.46,white);
      wall('图书馆中轴红砖腰线',0,12.55+s*1.82,8.56,8.4,.32,.53,red);
      wall('图书馆楼顶白色栏板',-12,15.23,s*8.04,31.62,.53,.21,white);
    }
    wall('图书馆门头白色托板',0,12.44,8.47,8.53,4.98,.35,white);
    facadePrint(g,'library','图书馆门头原片匾额',0,12.54,8.847,8.11,2.95);
    for(const f of [0,1,2]){
      const y=f*3.42+1.69;
      wall('图书馆正面玻璃窗',0,y,8.39,8.19,3.21,.105,dark);
      for(let j=0;j<=8;j++)wall('图书馆正面铝框',j-4,y,8.49,.058,3.24,.078,white);
      wall('图书馆正面横档',0,y+.53,8.475,8.12,.079,.096,stone);
      wall('图书馆层间边梁',0,y+1.63,8.50,8.18,.25,.72,white);
    }
    wall('图书馆红色门楣',0,3.67,9.28,8.34,.64,.3,red);
    wall('图书馆入门雨檐',0,3.39,9.21,8.72,.36,1.94,white);
    for(const sign of [-1,1])wall('图书馆侧廊米色棚',6.74+sign*1.42,4.23,7.53,3.09,.16,7.17,warm).rotation.z=-sign*.33;
    for(const t of [2.47,6.2,9.57])for(const sign of [-1,1])wall('图书馆侧廊立柱',6.74+sign*2.44,1.97,t,.15,3.94,.15,white);
    for(const dx of [-2,2])for(const dz of [-1.98,1.98])wall('图书馆东侧屋面小亭柱',20.5+dx,12.78,-.7+dz,.31,2.96,.31,white);
    wall('图书馆小亭白檐',20.5,14.27,-.7,5.1,.19,5.1,white);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(3.86,1.84,4),red);
    roof.name='图书馆东侧红瓦四角亭';roof.position.set(20.5,15.21,-.7);roof.rotation.y=Math.PI*.25;g.add(roof);
    const water=new THREE.Mesh(new THREE.CircleGeometry(1,42),paint(0x494547));
    water.rotation.x=-Math.PI/2;water.scale.set(3.9,2.73,1);water.name='图书馆低屋面深色区域';water.position.set(15.06,11.405,-1.2);g.add(water);
    for(let k=0;k<7;k++)wall('馆前浅色石阶',0,.054*(k+1),14.18-k*.5,10.8,.108*(k+1),.51,stone);
    for(let j=0;j<5;j++)wall('图书馆屋面小座',-23+j*3.15,15.34,-4.22,1.38,.74,.86,block);
    wall('图书馆东翼院落地坪',16.02,.28,7.68,17.89,.53,6.39,ivory);
    wall('图书馆一侧深色长椅',15.08,.69,10.14,4.6,.23,1.03,brown);
    batchStaticBoxes(g);
  }
  // 西北邻近场地的红色屋顶小跑道与下方绿场，在 1.mp4 开头和末段均可辨认。
  {
    const g=blockAt('西北临路楼与屋顶小跑道',-116.62,-122.7,8.2);
    const side=new THREE.MeshLambertMaterial({map:campusWindows(5,10)});
    const face=new THREE.MeshLambertMaterial({map:campusWindows(5,5)});
    campusBox(g,'临路楼五层楼体',0,8.15,0,22.6,16.3,43.6,[side,side,roof,stone,face,face]);
    for(const sign of [-1,1])for(let j=1;j<=5;j++){
      campusBox(g,'临路楼立面红线',sign*11.39,j*3.26-.1,0,.21,.30,43.8,coping);
      campusBox(g,'临路楼立面白檐',sign*11.39,j*3.26,0,.67,.16,43.8,white);
    }
    const track=makeTex(512,1024,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/23,h/44);
      c.fillStyle='#bb4a4b';c.fillRect(-11.5,-22,23,44);
      c.strokeStyle='#e8bd9d';c.lineWidth=.075;
      for(let r=6.4;r<=10.8;r+=1.03){
        c.beginPath();c.moveTo(-r,-10);c.arc(0,-10,r,Math.PI,2*Math.PI);
        c.lineTo(r,10);c.arc(0,10,r,0,Math.PI);c.closePath();c.stroke();
      }
      c.strokeRect(-6.12,-11.45,12.24,22.9);
      c.beginPath();c.arc(0,0,1.56,0,Math.PI*2);c.stroke();
      c.beginPath();c.moveTo(-6.1,0);c.lineTo(6.1,0);c.stroke();
      for(const s of [-1,1])c.strokeRect(-2.2,s*11.4,4.4,-s*4.4);
    });
    const field=new THREE.Mesh(new THREE.PlaneGeometry(23,44),new THREE.MeshLambertMaterial({map:track}));
    field.rotation.x=-Math.PI/2;field.position.y=16.35;field.name='西北屋顶红色环形跑道';g.add(field);
    for(const s of [-1,1]){
      for(let j=0;j<=11;j++)campusBox(g,'小跑道长边立杆',s*11.44,17.96,-22+j*4,.086,3.24,.086,shadow);
      for(let j=0;j<=6;j++)campusBox(g,'小跑道端部立杆',-11.45+j*22.9/6,17.96,s*22,.086,3.24,.086,shadow);
      for(const y of [16.57,17.40,19.56]){
        campusBox(g,'小跑道金属横杆',s*11.44,y,0,.07,.08,44,shadow);
        campusBox(g,'小跑道端部横杆',0,y,s*22,22.9,.08,.07,shadow);
      }
    }
    batchStaticBoxes(g);
  }
  {
    const g=blockAt('西北条纹小球场',-146.72,-120.8,7.3);
    const t=makeTex(512,960,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/28.5,h/47);
      for(let i=0;i<12;i++){
        c.fillStyle=i%2?'#4a922f':'#21682a';
        c.fillRect(-14.25,-23.5+47*i/12,28.51,47/12+.02);
      }
      c.strokeStyle='#f3ebd6';c.lineWidth=.114;
      c.strokeRect(-12.7,-21.8,25.4,43.6);
      c.beginPath();c.arc(0,0,3.61,0,Math.PI*2);c.stroke();
      c.beginPath();c.moveTo(-12.7,0);c.lineTo(12.7,0);c.stroke();
      for(const s of [-1,1]){
        c.strokeRect(-7.5,s*21.8,15,-s*6.1);
        c.beginPath();c.arc(0,s*15.69,2.63,s<0?0:Math.PI,s<0?Math.PI:Math.PI*2);c.stroke();
      }
      c.strokeStyle='#d7c744';
      for(const z of [-11.75,11.75])for(const s of [-1,1]){
        c.beginPath();c.arc(s*14.2,z,6.23,s>0?.5*Math.PI:-.5*Math.PI,s>0?1.5*Math.PI:.5*Math.PI);c.stroke();
      }
    });
    const field=new THREE.Mesh(new THREE.PlaneGeometry(28.5,47),new THREE.MeshLambertMaterial({map:t}));
    field.rotation.x=-Math.PI/2;field.position.y=.074;field.name='西北小足球场';g.add(field);
    for(const s of [-1,1]){
      for(const x of [-2.51,2.51])campusBox(g,'西北小场门柱',x,1.1,21.8*s,.09,2.1,.09,white);
      campusBox(g,'西北小场横梁',0,2.17,21.8*s,5.1,.09,.09,white);
      for(const z of [-11.75,11.75]){
        campusBox(g,'小球场边侧篮球架',s*14.09,1.65,z,.12,3.29,.12,shadow);
        campusBox(g,'小球场侧篮板',s*13.75,3.37,z,.076,.98,1.62,white);
        const rim=new THREE.Mesh(new THREE.TorusGeometry(.218,.021,8,16),coping);
        rim.position.set(s*13.46,3.07,z);rim.rotation.x=Math.PI*.5;g.add(rim);
      }
      for(let z=-23.5;z<24;z+=4.7)campusBox(g,'小场围网立杆',s*14.24,2.7,z,.097,5.4,.097,shadow);
      campusBox(g,'小场围网横杆',s*14.24,5.41,0,.09,.09,47,shadow);
    }
    batchStaticBoxes(g);
  }
  // 小学部操场对面的上下球场、廊梯和通路由 primary-court.js 生成。

  // 南侧道路依次连接临街低楼和高三西侧的南北路，保留临路绿化。
  function street(name,a,b,width){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const g=blockAt(name,(a[0]+b[0])/2,(a[1]+b[1])/2,-Math.atan2(dz,dx)*180/Math.PI);
    campusBox(g,name+'车道',0,0,0,len,.06,width,asphalt);
    for(const s of [-1,1]){
      campusBox(g,'路缘石',0,.08,s*(width/2+.1),len,.14,.2,stone);
      campusBox(g,'路边行走带',0,.035,s*(width/2+1.6),len,.09,2.8,block);
      campusBox(g,'浅色路缘线',0,.039,s*(width/2-.45),len,.016,.12,mark);
    }
    for(let k=-len/2+4;k<len/2-1;k+=8)campusBox(g,'道路中分线',k,.039,0,3.2,.016,.135,mark);
    batchStaticBoxes(g);
  }
  const r=CAMPUS_PLAN.sideRoad;
  const zSouth=x=>r.center+(x-CAMPUS_PLAN.street.west)*r.grade;
  street('南侧横路',[-293,zSouth(-293)],[r.end,zSouth(r.end)],14.91);
  street('北侧校园道路',[-290,-172],[-98,-183],13);
  // 西侧进校轴、树列与水池在 primary-approach.js 中按门柱和体育馆定位。
  // 北侧白楼后沿有车道通向下穿路，统一取下层路面标高。
  {
    const g=blockAt('白楼背面临路小平台',-54,-147,0);
    for(let j=0;j<4;j++){
      campusBox(g,'临路下层窗带',-.95,-2.32,-14+j*8,.19,1.97,6.92,shadow);
      for(const dz of [-2,0,2])campusBox(g,'临路窗间细柱',-1.12,-2.30,-14+j*8+dz,.08,2.13,.1,white);
    }
    batchStaticBoxes(g);
  }
  const carBay=blockAt('路边停车带',-217,zSouth(-217)+10.84,-4.8);
  campusBox(carBay,'临路停车面层',0,.02,0,109,.10,4.8,stone);
  for(let x=-54;x<55;x+=5.4)campusBox(carBay,'停车位分界',x,.08,0,.085,.015,4.45,mark);
  batchStaticBoxes(carBay);
  // 靠城市的背景体块只衬托真实校舍高度，避免用远景高楼填充校园内部。
  for(const [x,z,w,d,n] of [[-227,159,53,24,5],[-169,161,34,22,15],[-123,164,35,36,18],
    [-157,213,54,18,4],[-213,211,41,22,8],[-252,225,25,36,5],[-267,3,26,70,6]]){
    const mass=addBuilding(x,z,w,d,n*3.3,campusWindows(n,Math.round(w/4.6)),0xbabbb3,0,district);
    mass.name='临街远景低楼';
  }
  // 2.mp4 00:50–54 和西侧俯拍均能看到屋顶逐排降低的街区。
  // 远景采用简化体量，它们不属于已定位的教学楼。
  const cityFrame=new THREE.MeshLambertMaterial({color:0x63666b});
  const glazing=new THREE.MeshLambertMaterial({color:0x475763});
  const concrete=new THREE.MeshLambertMaterial({color:0xbeb7a9});
  for(const [x,z,w,d,h] of [[-123,164,35,36,59.4],[-169,161,34,22,49.5],[-45,311,42,28,72],[-47,361,42,31,68]]){
    for(const s of [-1,1]){
      for(const u of [-.37,-.25,-.12,.12,.25,.37]){
        box('街景塔楼竖窗',x+w*u,h*.51,z+s*(d/2+.06),w*.085,h*.94,.16,glazing);
        box('街景塔楼竖向白框',x+w*(u+.051),h*.51,z+s*(d/2+.22),.49,h*.95,.43,concrete);
        box('街景塔楼侧窗',x+s*(w/2+.06),h*.51,z+u*d,.16,h*.94,d*.093,glazing);
      }
      for(let y=3.3;y<h;y+=3.3){
        box('塔楼阳台栏板',x,y,z+s*(d/2+.20),w+.23,.51,.48,cityFrame);
        box('塔楼侧面栏板',x+s*(w/2+.22),y,z,.51,.49,d+.4,cityFrame);
      }
      box('塔楼屋顶小机房',x+s*w*.31,h+1.65,z,w*.24,3.4,d*.43,white);
      box('塔楼屋顶护墙',x,h+.79,z+s*(d/2-.2),w,.99,.38,white);
      box('塔楼屋顶侧护墙',x+s*(w/2-.2),h+.79,z,.38,.99,d,white);
    }
  }
  for(const [x,z,w,d,n] of [[-6,215,88,10,4],[-10,231,81,9.6,5],[-21,246,55,12,4],
    [35,236,19.8,9.83,4],[37,260,23.5,12.3,4],[-32,275,32,15,3]]){
    const g=blockAt('后综合楼以南邻近街坊',x,z,-5.4);
    const facade=new THREE.MeshLambertMaterial({map:campusWindows(n,Math.round(w/4))});
    const side=new THREE.MeshLambertMaterial({map:campusWindows(n,3)});
    const H=n*3.2;
    campusBox(g,'南侧街坊条形楼',0,H/2,0,w,H,d,[side,side,roof,white,facade,facade]);
    for(const s of [-1,1]){
      campusBox(g,'街坊楼顶红瓦压边',0,H+.21,d*.5*s,w+.4,.42,.33,coping);
      for(let level=1;level<n;level++)campusBox(g,'邻近街坊白色檐带',0,level*3.2,s*d*.5,w+.52,.24,.97,white);
    }
    batchStaticBoxes(g);
  }
  street('后街车道',[-54,258],[57,267],7.2);
  street('山脚窄路',[89,233],[15,332],5.3);
  street('南侧街坊通道',[-51,252],[-51,206],5.6);
  // 画面右上方的大白顶位于树林之后，和高三楼之间隔着街区及水面。
  {
    const g=blockAt('东南远处的浅色大屋顶',105,306,-19.6);
    const face=new THREE.MeshLambertMaterial({map:campusWindows(2,12)});
    campusBox(g,'远处大跨度楼体',0,4.15,0,72,8.3,72,[face,face,white,white,face,face]);
    const topM=new THREE.MeshLambertMaterial({color:0xeae9e2});
    const p=[-37,8.31,-37,-37,8.31,37,37,8.31,37,37,8.31,-37,0,13.35,0];
    const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geom.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);geom.computeVertexNormals();
    const hip=new THREE.Mesh(geom,topM);hip.name='远景白色四坡顶';g.add(hip);
    const shape=new THREE.Shape();
    shape.moveTo(-33,-34);shape.bezierCurveTo(-48,-41,-36,-72,-18,-84);
    shape.bezierCurveTo(12,-94,38,-78,32,-45);shape.lineTo(29,-34);shape.closePath();
    const water=new THREE.Mesh(new THREE.ShapeGeometry(shape),paint(0x566d4d));
    water.rotation.x=-Math.PI/2;water.position.y=.06;water.name='东南街区远处水塘';g.add(water);
    batchStaticBoxes(g);
  }
  // 航拍可见的街坊仅保留轮廓与屋顶，不指定楼名和楼层用途。
  const terraces=new THREE.Group();terraces.name='西侧街坊远景';district.add(terraces);
  const stucco=[paint(0xaba79d),paint(0xcac3b7),paint(0xc0b6a3)];
  const tops=[paint(0xa76252),campusRoofFinish(),campusRoofFinish('mid'),paint(0x88534c),campusRoofFinish('pale')];
  const elevation=new THREE.MeshLambertMaterial({map:campusWindows(5,6)});
  const building=(x,z,w,d,h,i)=>{
    const a=Math.sin(i*7)*.04-.06;
    const m=i%7===1||i%7===4?tops[0]:tops[1+i%2];
    const place=(dx,dy,dz,ww,hh,dd,mat)=>{
      campusBox(terraces,'街坊楼身与屋面',x+dx*Math.cos(a)+dz*Math.sin(a),dy,z+dz*Math.cos(a)-dx*Math.sin(a),
        ww,hh,dd,mat).rotation.y=a;
    };
    place(0,h/2-.10,0,w,h+.2,d,elevation);
    place(0,h+.07,0,w+.36,.23,d+.33,m);
    place(w*(i%3-1)*.27,h+1.13,d*.14,w*.28,2,d*.42,stucco[i%3]);
    place(w*.29,h+.81,-d*.29,1.67,1.45,1.81,stucco[(i+1)%3]);
    place(-w*.28,h+.43,-d*.28,w*.25,.56,d*.245,tops[3+i%2]);
    if(h>22)for(const sign of [-1,1])place(0,h-.51,sign*d/2,w+.16,.72,.25,tops[0]);
  };
  let i=0;
  for(const x of [-400,-368,-332,-301,-271]){
    for(const z of [-196,-162,-133,-103,-75,-48,-13,18,52,82,116,151,180,211]){
      if(x===-271&&z>-175&&z<48||cityData.some(([u,v,w,d])=>Math.abs(x-u)<w/2+11&&Math.abs(z-v)<d/2+10))continue;
      i++;building(x+2*Math.sin(2*i),z,17+3*Math.cos(i),14+3*Math.sin(i),13+7*Math.sin(i*17.5),i);
    }
  }
  for(const x of [-235,-199,-167,-133,-110])for(const z of [-242,-207]){
    i++;building(x,z,18+i%10,13+i%5,13+i%8,i);
  }
  // 2.mp4 00:57 反向航拍，白楼以北是沿街楼群，西侧小场之后是红灰屋面密集的街坊。
  // 只概括街坊的方向、间距与高低，不把画面以外的街道或楼名当作校内信息。
  const arg=(x,z)=>Math.sin(x*46.42+z*17.293);
  const cityPocket=(x,z,w,d,h)=>{
    if(cityData.some(([u,v,s,t])=>Math.abs(x-u)<(s+w)/2+2&&Math.abs(z-v)<(t+d)/2+2))return;
    building(x,z,w,d,h,++i);
  };
  for(let x=-413;x<=-108;x+=29)for(let z=-426;z<=-275;z+=29)
    cityPocket(x+2*arg(x,z),z+arg(z,x),20+3*arg(5,x+z),18+2*arg(z,x-z),13+(i%5)*3.05);
  for(let x=-455;x<=-431;x+=24)for(let z=-238;z<=254;z+=28)
    cityPocket(x,z,20,18+3*arg(z,x),12.6+(i%4)*3.15);
  for(let x=-395;x<=-216;x+=35)for(let z=-257;z<=-236;z+=26){
    if(x> -265)continue;
    cityPocket(x,z,25.4,15,11.7+i%3*3.2);
  }
  for(const [x,z,w,d,h] of [[-48,-205,12,23,18],[-29,-211,15.5,33,13.6],[-12,-224,13.4,18,16.4],
    [-166,-157,17,11.6,17],[-201,-159,37,11.6,18.7],[-235,-154,17.8,15,16.1],
    [-262,-93,17,47.5,16],[-262,-148,16,33.5,15.6],[-117,209,20,33.5,46.3],
    [-156,250,66,19,24],[-110,251,18.5,20,31.5],[-117,395,24,20,37],[-204,249,24,16,21]])
    cityPocket(x,z,w,d,h);
  for(let z=-412;z<=-248;z+=26.5)for(const x of [-43,-16,12,37,63,89])
    cityPocket(x+arg(x,z)*1.4,z,18+3*arg(z,x),18.34,14.5+(i%6)*3.1);
  for(const x of [-445,-413,-376,-343,-310,-278,-243,-207,-163,-126]){
    for(let z=256;z<461;z+=32.9)cityPocket(x,z,23.4,20.4,13.6+3.3*(i%5));
  }
  // 沿街住宅的窄天井及暖灰楼顶，补齐最靠西侧小场的两排楼间空隙。
  for(const x of [-318,-286])for(const z of [-195,-165,-134,-104,-77,-47,-13,18,52,82])
    cityPocket(x,z,6.52,18.45,10.3+(i%3)*3.3);
  // 校门前有真实路口，旧街景占位块穿过了两枚门柱和黄网格。
  for(const z of [-117,-92,-20,2,24]){
    cityPocket(-241,z,14.7,17.45,14.6+(i%3)*3.16);
  }
  // 北侧与山脚相接的弯道，蓝棚和几辆黄色接送车在 1 号片约 00:56 可辨。
  {
    const path=new THREE.CatmullRomCurve3([[-31.8,-196],[-32,-182],[-30.6,-174.3],[-23,-169.8],
      [-7,-161.2],[11,-159.6],[37,-161],[59,-163.56],[73,-165],[83.4,-175],[86,-183]].map(([x,z])=>new THREE.Vector3(x,.064,z)));
    const p=[],ix=[],curb=paint(0xbab7aa);
    for(let j=0;j<=88;j++){
      const v=path.getPoint(j/88),d=path.getTangent(j/88);
      for(const s of [-1,1])p.push(v.x+3.22*s*d.z,v.y,v.z-3.22*s*d.x);
      const a=j*2;
      if(j<88)ix.push(a,a+1,a+2,a+1,a+3,a+2);
      if(j>0){
        const prev=p.slice(-9,-6);
        campusBeam(district,'白楼背后弯路外沿',[prev[0],.19,prev[2]],[p.at(-3),.19,p.at(-1)],.31,curb);
      }
    }
    const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geom.setIndex(ix);geom.computeVertexNormals();
    const road=new THREE.Mesh(geom,new THREE.MeshLambertMaterial({color:0x9c9a91,side:THREE.DoubleSide}));
    road.name='西北白楼背后弯道';district.add(road);
    const blue=paint(0x306998),schoolBus=paint(0xe7ac35);
    const slab=campusRoofFinish('mid');
    // 入口附近的低层墙体、花砖小平台和蓝色棚。保留弯道与楼背之间的空地。
    box('白楼背后低层连通平台',-45.45,1.05,-175.24,17.98,2.1,25.7,stone);
    box('临街小平台侧墙',-54.87,1.15,-174.64,.68,2.39,24.11,white);
    box('临街架空窗格',-55.38,-1.36,-176.92,.21,2.48,24.37,glazing);
    for(let j=0;j<8;j++)box('沿街小平台窗梃',-55.54,-1.28,-187.11+j*3.12,.34,2.72,.28,white);
    const tile=makeTex(384,512,(g,w,h)=>{
      g.fillStyle='#c99187';g.fillRect(0,0,w,h);g.fillStyle='#e9d6bb';
      for(let i=0;i<16;i++)for(let j=0;j<20;j++)if((i+j)%2===0)g.fillRect(i*24,j*25.6,24,25.6);
    });
    box('北侧小坪浅色方砖',-45.45,2.115,-175.24,17.93,.054,25.7,new THREE.MeshLambertMaterial({map:tile}));
    for(const x of [-54.13,-36.65])box('北侧小坪栏墙',x,2.52,-175.24,.25,.91,25.6,white);
    box('白楼北侧蓝色长雨篷',-46.05,5.45,-175.52,3.26,.18,20.7,blue);
    for(let k=0;k<6;k++)for(const s of [-1,1])box('北侧蓝雨篷细柱',-46.05+s*1.5,3.90,-185.56+k*4.0,.116,3.39,.116,white);
    box('白楼后院屋面机房',-40.82,3.81,-168.5,6.55,3.43,9.21,ivory);
    box('北侧小机房天面',-40.82,5.58,-168.5,6.84,.18,9.46,slab);
    for(let i=0;i<3;i++){
      box('白楼后院顶面通风机',-40.86,6.11,-171.01+i*2.52,2.66,1.0,2.37,stone);
      const grille=new THREE.Mesh(new THREE.CylinderGeometry(.91,.91,.082,16),shadow);
      grille.name='白楼后院风机口';grille.position.set(-40.86,6.65,-171.01+i*2.52);district.add(grille);
    }
    for(const z of [-151.32,-147.5]){
      const x=-59.97,y=CAMPUS_PLAN.street.y+.14;
      box('白楼旁黄色车辆',x,y+1.32,z,8.17,2.05,2.51,schoolBus);
      box('黄色车辆前窗',x-4.09,y+1.72,z,.08,1.17,2.26,glazing);
      box('黄色车辆顶盖',x,y+2.39,z,8.08,.14,2.54,schoolBus);
      for(const sign of [-1,1]){
        for(let j=0;j<6;j++)box('接送车侧窗',x-3.37+j*1.29,y+1.72,z+sign*1.26,1.15,.94,.076,glazing);
        for(const dx of [-2.58,2.58]){
          const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.438,.438,.24,14),shadow);
          wheel.rotation.x=Math.PI/2;wheel.position.set(x+dx,y+.46,z+sign*1.18);wheel.name='接送车车轮';district.add(wheel);
        }
      }
    }
    // 山脚弯道旁的停车和树带。从 1 号片北侧视角可见低墙和条状绿化。
    const parking=paint(0xaca99d),shrub=paint(0x557440),greenGeo=new THREE.IcosahedronGeometry(1,1);
    box('山脚转弯处停车面层',-28.44,.015,-184.5,15.2,.09,18.92,parking);
    box('白楼后院停车位',-23.35,.015,-152.75,15.24,.09,11.87,parking);
    const whiteMark=paint(0xdedbcd);
    for(let n=0;n<=6;n++)box('山脚车位浅色分界',-25.71,.075,-193.21+n*2.7,5.28,.023,.073,whiteMark);
    for(let n=0;n<=5;n++)box('白楼车位浅色分界',-30.58+n*2.81,.086,-153.80,.073,.021,5.28,whiteMark);
    for(let n=0;n<17;n++){
      const x=-10.6+5.12*n,z=-151.60-5.50*n/16;
      if(x>49)continue;
      const m=new THREE.Mesh(greenGeo,shrub);m.name='白楼背后花圃灌木';
      m.position.set(x,.72,z);m.rotation.y=.08;
      m.scale.set(2.72,.85+.18*Math.sin(n*1.35),.94);district.add(m);
    }
    // 2 号视频约 00:16，浅池东边的低层矩形庭院、贴墙短棚和临山花圃。
    const small=blockAt('高一楼东端临山低院',91.36,-121.44,6.18);
    const lip=(name,x,y,z,w,h,d,m)=>campusBox(small,name,x,y,z,w,h,d,m);
    const darkRoof=campusRoofFinish('dark');
    lip('高一东院水泥平台',0,1.62,0,20.7,3.24,34.54,stone);
    lip('高一东院旧水泥顶面',0,3.26,0,20.78,.09,34.53,darkRoof);
    for(const s of [-1,1]){
      lip('浅池东侧矮墙',s*10.43,3.76,0,.34,1.13,34.79,ivory);
      lip('浅池东侧矮墙',0,3.76,s*17.18,20.76,1.13,.35,ivory);
      lip('低院边浅色小棚',s*7.53,5.49,5.67,5.44,.14,22.94,curb).rotation.z=s*.045;
      for(let j=0;j<7;j++)lip('高一低院棚下细柱',s*4.99,4.39,-5.74+j*3.76,.13,2.2,.14,ivory);
    }
    for(let j=0;j<5;j++){
      lip('临山花园种植边槽',9.32,4.22,-13.43+j*5.18,1.72,1.55,4.84,shrub);
    }
    batchStaticBoxes(small);
  }
  // 后综合楼远侧的白色大屋顶和水面之间，有几排绿地和沿山小屋。
  for(const [x,z,w,d,h] of [[25,305,13,31,6],[13,341,12,21,7.6],[26,390,17,9,6.9],[47,408,23,13,7.4],
    [75,417,21,17,9],[104,422,22,16,5.4],[134,404,23,14,6.3],[139,369,18,13,6.5],[139,251,28,10,5.8]])cityPocket(x,z,w,d,h);
  for(let j=0;j<10;j++){
    const bed=box('远处水塘西侧条田',26.2+j*2.82,.10,363.5,2.44,.1,39+4*arg(j,3),j%3?turf:paint(0x818947));bed.rotation.y=.225;
  }
  const distantGround=makeTex(512,512,(c,w,h)=>{
    c.fillStyle='#68804e';c.fillRect(0,0,w,h);
    for(let k=0;k<400;k++){
      c.fillStyle=k%3?'rgba(135,147,93,.11)':'rgba(46,99,77,.20)';c.beginPath();c.arc(512*((k*.6180)%1),256+253*Math.cos(k*3.15),10+k%40,0,6.283);c.fill();
    }
  },[4,3]);
  const garden=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.MeshLambertMaterial({map:distantGround}));
  garden.name='水塘与远山之间的绿地';garden.rotation.x=-Math.PI/2;garden.position.set(83.8,.009,352.24);district.add(garden);
  batchStaticBoxes(terraces);
  batchStaticBoxes(district);
}
