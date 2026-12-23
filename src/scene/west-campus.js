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
  // 公开包只按门楣文字绘制标识，不读取本机实拍贴图。
  function facadePrint(parent,key,title,x,y,z,w,h){
    const msg=({hallL:'人人追求成功',hallR:'天天探究学习',hallBand:'富强 民主 文明 和谐 自由 平等 公正 法治 爱国 敬业 诚信 友善',hallName:'体育馆',library:'图书馆'})[key];
    const isV=h>w,gold=key==='hallName'||key==='library';
    const tex=makeTex(isV?192:key==='hallBand'?2048:768,isV?768:148,(c,a,b)=>{
      c.clearRect(0,0,a,b);
      const delta=(isV?b:a)/msg.length;
      c.font='bold '+Math.floor(Math.min((isV?a:b)*.9,delta*.96))+'px "KaiTi","Microsoft YaHei",sans-serif';
      c.textAlign='center';c.textBaseline='middle';
      c.fillStyle=gold?'#d3af6c':'#a92731';
      Array.from(msg).forEach((s,i)=>c.fillText(s,isV?a*.5:(i+.5)*delta,isV?(i+.5)*delta:b*.5));
    });
    const obj=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,alphaTest:.26}));
    obj.name=title;obj.position.set(x,y,z);obj.userData.noCollision=true;parent.add(obj);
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
  // 西北回形楼南边的图书馆，1.mp4 00:41–43。门厅白架、东侧的红瓦小亭和旁侧花树可作方位参照。
  {
    const g=blockAt('西侧图书馆',-212,-91,5);
    const wall=(name,x,y,z,w,h,d,m)=>campusBox(g,name,x,y,z,w,h,d,m);
    const dark=paint(0x344746),red=paint(0x9e4235),warm=paint(0xe5d3ae),brown=paint(0x714029);
    const roofM=paint(0x8e928a);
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
    facadePrint(g,'library','图书馆门头匾额',0,12.54,8.847,8.11,2.95);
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
  // 1.mp4 首帧和 00:08–12 的院落有成对纵楼和三处采光井。
  for(const [name,x,z,len,depth,angle,count] of [['西侧内院',-201,-14,99,33,6.5,3]]){
    const g=blockAt(name+'回形楼',x,z,angle);
    const facade=new THREE.MeshLambertMaterial({map:campusWindows(5,Math.round(len/4))});
    const endMat=new THREE.MeshLambertMaterial({map:campusWindows(5,4)});
    for(const side of [-1]){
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
  // 西侧的辅助操场，长轴和大场近似平行，三片蓝色篮球场横置。
  {
    const g=blockAt('西侧小运动场',-119.18,0,0);
    g.scale.x=35.36/48; // 初始版西楼轴位不同。按现有球场两侧净距放置，保留原长楼。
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
    // 9 号片证实西沿两个棚下有通向小场的斜梯。梯段和支柱统一在 primary-links.js 中生成。
    batchStaticBoxes(g);
  }
  // 保留已有西侧长楼。场坪下降后补足其靠场一侧的基础，止于原外墙。
  const p=CAMPUS_PLAN.primary;
  // 原西楼上层不动，地基只在宽阶对应的两处留通口。
  const opening=z=>PRIMARY_COURT.point(PRIMARY_COURT.outer(z),z)[1];
  const [z1,z2]=PRIMARY_COURT.cutouts.map(opening);
  for(const [i,j]of [[PRIMARY_APPROACH.westStop,z1-2.08],[z1+2.08,z2-2.08],[z2+2.08,55.80]]){
    box('既有西楼临场支承面',(p.west-137)/2,p.paving*.5,(i+j)/2,-137-p.west,-p.paving,j-i,stone);
  }
  for(const z of [z1,z2])
    box('小操场夹层对接过梁',-146,-.33,z,18,.66,4.16,stone);
  // 西南长楼朝向来自俯视图。临大场一面有浅色带窗和红色压顶，参考 2.jpg。
  function buildRow(name,x,z,w,d,n,angle,accent=false){
    const yaw=THREE.MathUtils.degToRad(angle),half=w/2;
    const g=blockAt(name,x+(62-half)*Math.cos(yaw),z-(62-half)*Math.sin(yaw),angle),fh=3.4,H=n*fh;
    if(name==='西南临场长楼')g.position.y=CAMPUS_PLAN.primary.surface;
    // 只接入原长楼至二楼小桥的这一段，保持世界坐标中的同一开间和转折。
    const offset=62-half;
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
        if(name==='西南临场长楼'&&s<0&&u+offset>34)continue;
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
        const high=k===1?34-offset:w/2,mid=(high-w/2)/2,span=high+w/2;
        campusBox(g,'西侧长楼低三层内廊',mid,y+1.78,z+.16,span,2.85,.20,opening);
        campusBox(g,'西侧长楼暗红栏板',mid,y+.69,z-.05,span,.81,.35,coping);
        campusBox(g,'西侧长楼低层压边',mid,y+1.135,z-.09,span,.091,.4,white);
      }
      for(let k=0;k<=6;k++){
        const x=(k/6-.5)*(w-.34);
        if(x+offset>=34)continue;
        campusBox(g,'西侧长楼白色廊柱',x,5.08,z-.28,.34,10.16,.39,white);
      }
      // 9.mp4 57.53 秒。低层为红色栏板、浅色方柱。二层接桥段留出有进深的步行外廊。
      const y2=fh,front=-11.90,back=-8.52,lo=34-offset,hi=62-offset;
      const band=(label,l,r,y,a,b,h,m)=>campusBox(g,label,(l+r)/2,y,(a+b)/2,r-l,h,b-a,m);
      band('小学部二楼走廊承重板',lo,hi,y2-.12,front,back,.24,stone);
      band('小学部二楼走廊板底梁',lo,hi,y2-.28,front,front+.32,.27,white);
      band('小学部二楼走廊上盖',lo,hi,2*fh-.122,front,back,.244,white);
      band('二楼廊外三层实栏板',lo,hi,2*fh+.55,front,front+.202,1.11,coping);
      band('教学楼外廊压边',lo,hi,2*fh+1.14,front-.047,front+.243,.083,white);
      // 转角入口在 57.5 至 62 之间，桥面和廊板在局部 v=-11.90 共边。
      band('小学部二楼临场栏板',lo,46-offset,y2+.605,front,front+.173,.825,coping);
      band('小学部二楼实踢脚',lo,46-offset,y2+.106,front,front+.172,.219,white).userData.noSupport=true;
      band('小学部二楼临场栏板压顶',lo,46-offset,y2+1.076,front-.04,front+.214,.115,white);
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
  const school=buildRow('西南临场长楼',-164,56.8,32,17,8,-6.2,true);
  school.userData.galleryOffset=46;
  batchStaticBoxes(district);
}
