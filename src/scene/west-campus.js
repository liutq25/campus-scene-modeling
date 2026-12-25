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
// 9 号片 59.20 秒，体育馆三字与墙面有空隙。按实拍位置制作字背，
  // 保留本地原片 UV。正面用高分辨率文字遮罩，不将背景窗带印到字与字之间。
  function facadePrint(parent,key,title,x,y,z,w,h,yaw=0){
    const vertical=key==='hallL'||key==='hallR',name=key==='hallName',library=key==='library';
    const labels={hallL:'人人追求成功',hallR:'天天探究学习',hallBand:'富强 民主 文明 和谐 自由 平等 公正 法治 爱国 敬业 诚信 友善',hallName:'体育馆',library:'图书馆'};
    const letters=Array.from(labels[key]),band=key==='hallBand';
    const size=vertical?[256,960]:band?[2048,128]:[896,192];
    const fallback=makeTex(library?768:16,library?256:16,(c,a,b)=>{
      c.fillStyle=library?'#993728':name?'#996131':'#7e292b';c.fillRect(0,0,a,b);
      if(library){
        c.font='bold 151px "KaiTi",serif';c.fillStyle='#e7bc6d';c.textAlign='center';c.textBaseline='middle';
        letters.forEach((k,i)=>c.fillText(k,a*(i+.5)/3,b*.5));
      }
    });
    const photo=filmSurface(key,fallback);
    if(library){
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),photo);
      m.position.set(x,y,z);m.rotation.y=yaw;m.name=title;parent.add(m);return;
    }
    const ink=makeTex(...size,(c,a,b)=>{
      c.clearRect(0,0,a,b);c.textAlign='center';c.textBaseline='middle';
      const fg=c.createLinearGradient(0,0,0,b);
      for(const [k,col] of (name?[[0,'#fff1b0'],[.4,'#f2c66e'],[.57,'#ffe8a7'],[1,'#bd8235']]:
        [[0,'#ac3238'],[1,'#882127']]))fg.addColorStop(k,col);
      c.fillStyle=fg;c.strokeStyle=name?'#95622d':'#681920';
      c.lineWidth=name?5:2;c.lineJoin='round';
      c.font='bold '+(vertical?139:band?54:175)+'px "Microsoft YaHei","SimHei",sans-serif';
      letters.forEach((k,i)=>{
        const u=vertical?a/2:a*(i+.5)/letters.length,v=vertical?b*(i+.538)/letters.length:b*.539;
        c.save();c.translate(u,v);
        c.scale(vertical?1.132:name?1.16:1,band?1.71:1);
        c.strokeText(k,0,0);c.fillText(k,0,0);c.restore();
      });
    });
    ink.name='前坪立体字正面·'+key;ink.anisotropy=Math.min(8,maxAniso);
    const coat=new THREE.MeshBasicMaterial({map:ink,alphaTest:.327,side:THREE.DoubleSide,toneMapped:false});
    const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),coat);
    face.name=title+'正面';face.position.set(x,y,z+(name?.095:.059));face.userData.noCollision=true;
    // 只在字的笔画内保留背衬，按扫描线合并连续区段。每个题字只提交一张网格。
    const scan=document.createElement('canvas');
    const nx=scan.width=vertical?54:band?1116:284,ny=scan.height=vertical?256:band?54:61;
    const ctx=scan.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(ink.image,0,0,nx,ny);
    const a=ctx.getImageData(0,0,nx,ny).data;
    const pos=[],tex=[],ix=[];
    function rect(left,right,j){
      const o=pos.length/3;
      for(const [u,v] of [[left,j+1],[right,j+1],[right,j],[left,j]]){
        pos.push(w*(u/nx-.5),h*(.5-v/ny),0);tex.push(u/nx,1-v/ny);
      }
      ix.push(o,o+1,o+2,o+2,o+3,o);
    }
    for(let j=0;j<ny;j++){
      let start=-1;
      for(let i=0;i<=nx;i++){
        if(i<nx&&a[4*(i+j*nx)+3]>95){if(start<0)start=i;}
        else if(start>=0){rect(start,i,j);start=-1;}
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
    g.setIndex(ix);g.computeVertexNormals();
    const backing=new THREE.Mesh(g,photo);photo.side=THREE.DoubleSide;photo.color.setHex(0x9f887c);
    backing.position.set(x,y,z);backing.name=title;backing.userData.noCollision=true;parent.add(backing,face);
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
// 1 号片 0、47.77–49.50 秒和 8 号片 42.08、56.08 秒。正面和屋面共用标尺。
  {
    const A=PRIMARY_APPROACH,H=A.gym,mid=H.depth/2;
    const [gx,gz]=A.world(0,-mid);
    const g=blockAt('西北浅色大屋面场馆',gx,gz,7.3);
    g.userData.measurement={...H,estimated:true};
    const sides=new THREE.MeshLambertMaterial({map:campusWindows(3,12)});
    const ends=new THREE.MeshLambertMaterial({map:campusWindows(3,6)});
    const tile=paint(0xbc664d),face=paint(0xe2d4bc),beam=paint(0xcbb8a3),windowBar=paint(0xc4c3b6);
    const dark=paint(0x302d2e),recess=paint(0x5b5956),glass=paint(0x58717b),brass=paint(0xca9d54);
    const body=(n,x,y,z,w,h,d,m)=>campusBox(g,n,x,y,z,w,h,d,m);
    body('大屋面场馆低楼',0,6.74,0,H.depth,13.48,41.08,[ends,ends,roof,stone,sides,sides]);
    body('场馆围边檐口',0,13.48,0,H.depth+.55,.57,41.76,white);
    campusGable(g,'场馆通长双坡屋面',.17,0,44.1,40.98,13.76,3.12,paint(0xb6c0c3));
    for(const s of [-1,1]){
      body('大屋面场馆朱红色端部平台',s*25.08,13.87,0,5.79,.17,40.94,tile);
      body('大屋面场馆红瓦短檐',0,12.98,s*20.48,44.45,.48,1.46,tile);
      body('屋脊端头防水边',s*22.18,13.93,0,.17,.27,41.32,stone);
      body('长窗上沿遮阳板',0,9.42,s*20.64,51,.33,1.44,stone);
      for(const z of [-17.89,-5.97,5.97,17.89])body('两翼竖向窗塔',s*26.08,7.18,z,3.36,14.36,4.33,white);
      for(let x=-21;x<=21;x+=6)body('场馆外墙竖肋',x,6.54,s*20.54,.51,13.08,.5,white);
      for(let i=0;i<=40;i++){
        const x=-21.85+i*1.10;
        campusBeam(g,'场馆采光顶压条',[x,13.785,20.49*s],[x,16.91,0],.059,white);
      }
    }
    body('场馆屋脊防水瓦',.17,16.92,0,44.24,.11,.46,stone);
    const front=new THREE.Group();front.name='西侧体育馆临广场立面';
    front.position.set(-mid,0,0);front.rotation.y=-Math.PI/2;g.add(front);
    const wall=(name,x,y,z,w,h,d,m)=>campusBox(front,name,x,y,z,w,h,d,m);
    const trim=(name,x,y,z,w,h,d,m)=>{
      const o=wall(name,x,y,z,w,h,d,m);o.userData.noCollision=true;return o;
    };
    const stoneTop=paint(0xb7a995),ledge=paint(0x484649),earth=paint(0x625646);
    const darkGlass=paint(0x29383b);
    const w=H.width/2,h=H.eaves,f=H.face,t=H.stepY,b=H.foot,d=H.top;
    const half=H.stairWidth/2,run=(b-d)/H.steps;
    // 门斗有真实进深，地坪一直通到玻璃门。两方柱设在最上一阶之后。
    wall('体育馆背衬墙',0,h/2,.214,H.width-.32,h,.424,face);
    wall('体育馆门厅深处',0,(t+6)/2,.497,15.66,6-t,.133,darkGlass);
    for(let i=-6;i<=6;i++){
      const x=i*1.246;
      trim('门厅竖框',x,(t+6)/2,.606,.063,6-t,.096,windowBar);
      if(i%2===0&&Math.abs(i)<6)for(const dir of [-1,1])
        trim('门厅不锈钢拉手',x+dir*.163,t+1.16,.701,.043,.713,.075,white);
    }
    for(const y of [t+.18,4.28,5.86])trim('门厅玻璃横框',0,y,.61,15.69,.069,.093,windowBar);
    wall('体育馆横向浅石门楣',0,6.437,2.93,21.82,1.33,4.43,face);
    wall('体育馆暗底长屏',0,6.558,5.19,21.61,.88,.155,dark);
    trim('长屏细银框',0,6.067,5.21,21.77,.086,.207,white);
    wall('体育馆双层入口平台',0,t-.115,(.33+d)/2,H.stairWidth+.31,.23,d-.33+.019,stoneTop).userData.flightTread=true;
    wall('体育馆台基',0,(t-.24)/2,(.33+d)/2,H.stairWidth+.31,t-.24,d-.33,beam);
    for(let i=0;i<H.steps;i++){
      const y=t*(i+1)/H.steps,z=b-(i+.5)*run;
      wall('体育馆广场宽阶',0,y*.5,z,H.stairWidth,y,run+.002,stone).userData.flightTread=true;
      trim('宽阶磨光浅石前缘',0,y-.012,z+run*.5+.006,H.stairWidth,.023,.015,white);
      trim('宽阶防滑槽',0,y+.001,z+run*.5-.047,H.stairWidth-.18,.003,.021,recess);
    }
    for(let i=-6;i<=6;i++)trim('门廊深浅铺地图案',i*1.114,t+.002,2.71,i===0||Math.abs(i)===5?1.045:.683,.004,.893,dark);
    for(const x of [-7.48,-2.59,2.59,7.48])trim('檐下磨砂顶灯',x,5.751,3.11,.755,.061,.48,white);
    // 外花池比内圈高，角部为弧边。分散树冠背后仍能看到两翼窗格。
    const leaves=[],bark=paint(0x756051);
    const bud=(u,y,v,rx,ry,rz,color)=>leaves.push([u,y,v,rx,ry,rz,color]);
    function bed(ps,z0,z1,n,m){
      const a=new THREE.Shape(ps.map(([x,z])=>new THREE.Vector2(x,-z)));
      const geo=new THREE.ExtrudeGeometry(a,{depth:z1-z0,bevelEnabled:false});geo.rotateX(-Math.PI/2);
      const obj=new THREE.Mesh(geo,m);obj.name=n;obj.position.y=z0;front.add(obj);
    }
    for(const s of [-1,1]){
      wall('体育馆正面两侧墙垛',s*18.67,h/2,1.91,4.46,h,3.84,face);
      wall('体育馆檐下双柱',s*3.748,(t+5.8)/2,3.937,.716,5.8-t,.74,face);
      trim('檐柱暗红竖联',s*3.748,(t+5.8)/2,4.322,.553,5.8-t-.195,.05,coping);
      for(const j of [-1,1])trim('檐柱竖联细边',s*3.748+j*.278,(t+5.8)/2,4.354,.027,5.8-t-.18,.018,brass);
      wall('体育馆入口方墩',s*9.368,3.374,2.63,2.97,6.748,3.621,face);
      // 浅色抹灰圆角。玻璃门和后排立柱之间保留门廊通行区。
      const curve=new THREE.Mesh(new THREE.CylinderGeometry(1.13,1.13,4.37,32),face);
      curve.name='门廊石柱圆肩';curve.position.set(s*8.86,3.682,3.32);front.add(curve);
      wall('体育馆窗间素墙',s*13.667,5.46,1.02,5.67,10.92,1.279,face);
      for(let i=0;i<3;i++){
        const y=2.279+i*3.29,x=s*14.44;
        wall('体育馆侧窗玻璃',x,y,1.702,2.535,2.651,.093,darkGlass);
        for(const dx of [-1.272,-.413,.413,1.272])trim('体育馆侧窗框',x+dx,y,1.795,.062,2.694,.115,windowBar);
        for(const dy of [-1.302,.13,1.302])trim('体育馆侧窗横格',x,y+dy,1.793,2.55,.067,.088,windowBar);
        trim('体育馆侧窗石台',x,y-1.394,1.79,2.824,.131,.393,beam);
      }
      // 黑石收边随梯段下降。护坎只在两边，不在中央加高。
      const stringer=new THREE.Shape([new THREE.Vector2(d,0),new THREE.Vector2(b+.07,0),
        new THREE.Vector2(b+.07,.35),new THREE.Vector2(d,t+.336)]);
      const side=new THREE.Mesh(new THREE.ExtrudeGeometry(stringer,{depth:.302,bevelEnabled:false}),ledge);
      side.name='馆前宽阶两侧墨色边石';side.rotation.y=-Math.PI/2;
      side.position.x=s*(half+.155)+.151;front.add(side);
      const inner=Array.from({length:11},(_,j)=>[14.58+1.54*Math.sin(j*Math.PI/20),7.601+1.37*Math.cos(j*Math.PI/20)]);
      const outer=Array.from({length:13},(_,j)=>[19.77+1.944*Math.sin(j*Math.PI/24),6.84+1.76*Math.cos(j*Math.PI/24)]);
      for(const [id,points,top] of [[0,[[half+.29,2.98],[half+.29,8.97],...inner,[16.12,2.98]],.784],
          [1,[[16.08,3.18],[16.08,8.6],...outer,[21.714,3.18]],1.255]]){
        const p=points.map(([x,z])=>[x*s,z]);
        bed(p,0,top-.109,'体育馆侧花池',id?coping:stone);
        bed(p,top-.11,top,'体育馆侧花池压边',white);
        const cx=id?18.86:13.33;
        bed(points.map(([x,z])=>[s*(cx+(x-cx)*.933),5.97+(z-5.97)*.923]),top,top+.037,'体育馆侧花池表土',earth);
        for(let k=0;k<8;k++){
          const x=cx-2.20+.62*k;
          bud(s*x,top+.42,8.026-.192*Math.max(k-5,0),.748,.58+.041*Math.cos(k),.672,k%2?0x446622:0x587332);
        }
      }
      for(let i=0;i<4;i++){
        const x=[11.71,13.88,17.253,19.428][i],z=[5.22,6.35,5.92,5.36][i];
        const y=[2.41,3.57,3.09,3.24][i];
        trim('入口造型树干',s*x,(y+1)/2,z,.21,y-1,.197,bark);
        if(i===1)for(let k=0;k<3;k++){
          const dir=k%2?1:-1;
          trim('罗汉松层枝',s*x+dir*.43,1.67+.56*k,z,.934,.129,.142,bark).rotation.z=dir*.21;
          bud(s*x+dir*.739,1.87+.57*k,z,1.14,.413,.924,0x447333);
        }
        for(let j=0;j<8;j++){
          const a=j*2.39996+s*.6,r=i<2?.669:1.10;
          bud(s*x+r*.76*Math.cos(a),y+.521*Math.sin(j*1.43),z+r*.83*Math.sin(a),
            r*(1.28+.07*(j%4)),(i<2?.382:1.165)+.039*j,r*1.27,[0x568139,0x416a33,0x6c9941,0x56763f][(i+j)%4]);
        }
      }
      for(const x of [16.57,20.52])for(const z of [-2.04,3.581])
        wall('体育馆屋顶白框立柱',s*x,18.418,z,.318,3.241,.333,white);
      for(const x of [16.57,20.52])wall('体育馆屋顶白框侧梁',s*x,19.912,.77,.325,.348,5.94,white);
      for(const z of [-2.04,3.581])wall('体育馆屋顶白框横梁',s*18.545,19.917,z,4.28,.337,.326,white);
      wall('体育馆浅红侧瓦檐',s*18.67,17.37,1.19,4.48,.215,5.64,tile).rotation.x=.199;
      for(const z of [3.46,-6.47])campusBeam(front,'体育馆屋顶白色三角架',[s*5.85,17.829,z],[0,22.39,-1.505],.51,white);
      if(s>0)for(const z of [3.46,-6.47])wall('体育馆白架底梁',0,17.816,z,11.97,.389,.39,white);
      trim('体育馆屋架横向系梁',s*5.83,17.817,-1.505,.4,.39,10.27,white);
    }
    const plants=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),
      new THREE.MeshLambertMaterial({color:0xffffff}),leaves.length);
    plants.name='体育馆入口灌木';plants.userData.noCollision=true;
    const twig=new THREE.Object3D();
    leaves.forEach(([x,y,z,rx,ry,rz,color],i)=>{
      twig.position.set(x,y,z);twig.rotation.set(.062*i,i*1.336,.18*Math.sin(i));
      twig.scale.set(rx,ry,rz);twig.updateMatrix();plants.setMatrixAt(i,twig.matrix);plants.setColorAt(i,new THREE.Color(color));
    });
    front.add(plants);
    wall('体育馆白架顶节点',0,22.335,-1.505,.49,.422,.496,white);
    wall('体育馆屋脊旗杆',0,23.44,-1.505,.056,2.41,.056,stone);
    wall('体育馆浅红色通长瓦檐',0,17.434,1.142,33.247,.267,5.71,tile).rotation.x=.193;
    for(let i=-29;i<=29;i++)trim('门楣红瓦垄',i*.557,17.605,1.137,.056,.089,5.713,tile).rotation.x=.193;
    wall('体育馆上层中间墙',0,8.721,1.527,26.25,4.039,2.14,face);
    for(let i=-4;i<=4;i++){
      const x=i*2.827;
      wall('体育馆二层通窗',x,9.133,2.638,i%4?2.384:1.51,1.678,.078,i%3?glass:recess);
      for(const dx of [-.59,0,.59])trim('体育馆二层窗框',x+dx,9.133,2.705,.047,1.72,.076,white);
      trim('二层窗石眉',x,10.032,2.756,2.54,.098,.36,beam);
    }
    wall('体育馆上层挑出层',0,13.701,1.86,33.15,6.386,3.55,face);
    // 2 号片约 7 秒，十处窄窗均能看到凹口和窗洞一侧的阴影。
    for(let i=0;i<10;i++){
      const x=(i-4.5)*3.09;
      wall('体育馆上层竖向窄窗',x,14.52,3.676,.903,2.453,.074,recess);
      trim('窄窗玻璃内边',x-.321,14.52,3.724,.212,2.451,.046,dark);
      trim('窄窗中部横框',x,14.69,3.736,.906,.064,.062,windowBar);
      trim('窄窗浅色窗台',x,13.228,3.824,1.189,.13,.451,beam);
      for(const s of [-1,1])trim('窄窗侧壁',x+s*.508,14.52,3.758,.158,2.506,.331,face);
    }
    facadePrint(front,'hallL','体育馆左侧题字',-18.671,11.405,f+.015,3.147,9.882);
    facadePrint(front,'hallR','体育馆右侧题字',18.671,11.405,f+.015,3.147,9.882);
    facadePrint(front,'hallBand','体育馆横向题字',0,11.783,3.651,30.22,1.303);
    for(const x of [-3.27,0,3.27])for(const z of [2.75,4.19])trim('体育馆金字支架',x,7.85,z,.104,1.52,.112,ledge);
    for(const x of [-3.27,0,3.27])trim('体育馆金字斜撑',x,7.298,3.425,.095,.089,1.59,ledge);
    facadePrint(front,'hallName','体育馆门楣匾额',0,8.091,4.296,10.236,1.984);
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
    [-157,213,54,18,4],[-213,211,41,22,8],[-252,225,25,36,5],[-273,6,23,64,6]]){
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
    [-278,-103,15.5,37.7,16],[-262,-148,16,33.5,15.6],[-117,209,20,33.5,46.3],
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
