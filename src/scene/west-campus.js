/* 老校区西侧校舍。定位清楚的场馆按外立面和室内正反视角对应，其他按可见轮廓建模。 */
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
    const vertical=key==='hallL'||key==='hallR',name=key==='hallName'||key==='library',library=key==='library';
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
    const ink=makeTex(...size,(c,a,b)=>{
      c.clearRect(0,0,a,b);c.textAlign='center';c.textBaseline='middle';
      const fg=c.createLinearGradient(0,0,0,b);
      for(const [k,col] of (name?[[0,'#fff1b0'],[.4,'#f2c66e'],[.57,'#ffe8a7'],[1,'#bd8235']]:
        [[0,'#ac3238'],[1,'#882127']]))fg.addColorStop(k,col);
      c.fillStyle=fg;c.strokeStyle=name?'#95622d':'#681920';
      c.lineWidth=name?5:2;c.lineJoin='round';
      c.font='bold '+(vertical?139:band?54:library?142:175)+'px "Microsoft YaHei","SimHei",sans-serif';
      letters.forEach((k,i)=>{
        const u=vertical?a/2:a*(i+.5)/letters.length,v=vertical?b*(i+.538)/letters.length:b*.539;
        c.save();c.translate(u,v);
        c.scale(vertical?1.132:library?1.267:name?1.16:1,band?1.71:1);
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
// 1 号片 12.77、11 号片 3.47 秒。两端各一片蓝色羽毛球场，中央横排三个篮球场。
  {
    const g=blockAt('西侧小运动场',-124,0,0);
    g.position.y=CAMPUS_PLAN.primary.surface-.09;
    const field=makeRecipe(1280,2304,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/48,h/88);
      c.fillStyle='#a44340';c.fillRect(-24,-44,48,88);
      const oval=r=>{
        c.beginPath();c.moveTo(-r,-20);c.arc(0,-20,r,Math.PI,2*Math.PI);
        c.lineTo(r,20);c.arc(0,20,r,0,Math.PI);c.closePath();
      };
      const color=c.createLinearGradient(-22,-41,24,43);
      color.addColorStop(0,'#2c986f');color.addColorStop(.46,'#279467');color.addColorStop(1,'#25836b');
      c.fillStyle=color;oval(18);c.fill();
      c.strokeStyle='rgba(243,225,203,.78)';c.lineWidth=.053;
      for(let k=0;k<=5;k++){oval(18+k*1.16);c.stroke();}
      for(const z of [-17,0,17]){
        c.save();c.translate(0,z);c.rotate(Math.PI/2);
        paintBasketCourt(c,0,0,14.76,28,'#235b9f');
        c.fillStyle='#b83440';c.beginPath();c.arc(0,0,1.749,0,Math.PI*2);c.fill();
        c.fillStyle='rgba(249,244,232,.85)';c.fillRect(-1.762,-.028,3.524,.056);
        c.restore();
      }
      for(const z of [-29.56,29.56]){
        c.save();c.translate(0,z);
        c.fillStyle='#245d99';c.fillRect(-7.05,-3.49,14.10,6.98);
        c.strokeStyle='#e5e8e3';c.lineWidth=.045;
        c.strokeRect(-6.7,-3.05,13.4,6.10);
        c.strokeRect(-6.7,-2.59,13.4,5.18);
        c.beginPath();c.moveTo(0,-3.05);c.lineTo(0,3.05);
        for(const s of [-1,1]){
          for(const x of [1.98,5.94]){c.moveTo(s*x,-3.05);c.lineTo(s*x,3.05);}
          c.moveTo(s*1.98,0);c.lineTo(s*6.7,0);
        }
        c.stroke();c.restore();
      }
      // 接缝和刷漆的轻微色差。局部种子保持校园其他部分的随机序列。
      let state=381531;
      const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
      c.fillStyle='rgba(32,42,51,.072)';
      for(let x=-21.5;x<23;x+=3.58)c.fillRect(x,-43,.027,86);
      for(let i=0;i<11555;i++){
        c.fillStyle=i%4?'rgba(18,37,22,.061)':'rgba(231,219,211,.072)';
        c.fillRect(48*next()-24,88*next()-44,.026+.034*next(),.064);
      }
      for(const z of [-17,0,17])for(const s of [-1,1]){
        const x=s*14.7,d=c.createRadialGradient(x,z,.041,x,z,.56);
        d.addColorStop(0,'rgba(17,24,33,.46)');d.addColorStop(1,'rgba(22,32,42,0)');
        c.fillStyle=d;c.fillRect(x-.56,z-.56,1.12,1.12);
      }
    });
    const geo=new THREE.ShapeGeometry(new THREE.Shape(stadiumPts(40,24,64)));
    geo.rotateX(-Math.PI/2);geo.rotateY(Math.PI/2);
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/48,.5-p.getZ(i)/88);
    const finish=new THREE.MeshPhongMaterial({map:field,shininess:13,specular:0x292822});
    finish.userData.campusSurfaceHint='paint';
    const court=new THREE.Mesh(geo,finish);
    court.position.y=.09;court.name='西侧小运动场面层';g.add(court);
    const blue=paint(0x247a9b),edge=paint(0x275958),plastic=paint(0x297e78);
    const acrylic=new THREE.MeshLambertMaterial({color:0x9abbc3,transparent:true,opacity:.26,depthWrite:false});
    acrylic.userData.campusSurfaceHint='glass';
    const hoop=new THREE.TorusGeometry(.225,.019,7,28);
    const base=new THREE.CylinderGeometry(.166,.199,.142,16);
    const cloth=courtNet.mat.clone();cloth.color.setHex(0xe3ddc7);
    const thin=(name,x,y,z,w,h,d,m)=>campusBox(g,name,x,y,z,w,h,d,m);
    for(const z of [-17,0,17])for(const s of [-1,1]){
      // 板面朝场内，拉索在背面。10 号片和 11 号片均能看见蓝色弯头和绿色软包。
      const mount=new THREE.Mesh(base,blue);mount.name='小场篮架地脚';mount.position.set(s*14.7,.161,z);g.add(mount);
      thin('小场篮架立柱',s*14.7,1.582,z,.186,3.007,.186,blue);
      campusBeam(g,'小场篮架蓝弯头',[s*14.70,3.015,z],[s*14.37,3.341,z],.19,blue);
      thin('小场篮架横臂',s*13.628,3.34,z,1.638,.14,.14,blue);
      thin('小场篮板',s*12.8,3.51,z,.046,1.05,1.8,acrylic);
      thin('小场背板青绿底边',s*12.8,3.011,z,.091,.091,1.819,plastic);
      thin('小场背板顶框',s*12.8,4.037,z,.052,.032,1.827,edge);
      for(const side of [-1,1]){
        campusBeam(g,'小场蓝架背索',[s*13.95,3.356,z],[s*12.86,4.013,z+side*.863],.038,edge);
        thin('小场背板侧框',s*12.8,3.516,z+side*.887,.054,1.058,.034,edge);
        thin('小场篮板内竖线',s*12.77,3.399,z+side*.286,.018,.435,.035,white);
        thin('小场篮板内横线',s*12.77,3.399+side*.204,z,.018,.036,.604,white);
      }
      thin('小场篮圈钢托',s*12.72,3.134,z,.183,.071,.162,coping);
      const rim=new THREE.Mesh(hoop,coping);rim.name='小场红色篮圈';rim.position.set(s*12.44,3.14,z);rim.rotation.x=Math.PI/2;g.add(rim);
      const net=new THREE.Mesh(courtNet.geo,cloth);net.name='小场篮网';net.position.copy(rim.position);net.position.y-=.208;net.userData.noCollision=true;g.add(net);
    }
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
    body('场馆后端窗墙',mid-.137,6.74,0,.274,13.48,41.08,[ends,stone,roof,stone,stone,stone]);
    for(const s of [-1,1]){
      body('场馆侧面长窗墙',0,6.74,s*20.393,H.depth,13.48,.294,[stone,stone,roof,stone,sides,sides]);
    }
    body('场馆围边檐口',0,13.48,0,H.depth+.55,.57,41.76,white);
    campusGable(g,'场馆通长双坡屋面',.17,0,44.1,40.98,13.76,3.12,paint(0xb6c0c3));
    for(const s of [-1,1]){
      body('大屋面场馆朱红色端部平台',s*25.08,13.87,0,5.79,.17,40.94,tile);
      body('大屋面场馆红瓦短檐',0,12.98,s*20.48,44.45,.48,1.46,tile);
      body('屋脊端头防水边',s*22.18,13.93,0,.17,.27,41.32,stone);
      body('长窗上沿遮阳板',0,9.42,s*20.64,51,.33,1.44,stone);
      // 靠门一端的隐蔽构件只留屋顶出挑，避免窗塔实体穿入门廊。
      for(const z of [-17.89,-5.97,5.97,17.89])body('两翼竖向窗塔',s*26.08,s<0?13.776:7.18,z,3.36,s<0?1.168:14.36,4.33,white);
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
    // 校庆正面和从舞台回拍的镜头。楼梯、侧看台和台口按同一馆宽估算，活动席不常设。
    // 入口到内场之间是浅色门厅，双柱后能看到宣传栏，门扇退在开口两侧。
    const oak=paint(0x8c5041),mahogany=paint(0x643933),soffit=paint(0xb6aba7);
    const wine=paint(0x842837),plum=paint(0x51192c),leather=paint(0x9a353a),silverRail=paint(0xb8b9b6);
    const coal=paint(0x242123),off=paint(0x343033),canvas=paint(0xbec3c3);
    const shade=new THREE.MeshLambertMaterial({color:0xf5eddc,emissive:0x807c72});
    // 室内浅色反射与座椅色分开处理，窗外和原有广场共用材质保持不变。
    const insideLight=(m,color,k,kind='paint')=>{
      m.emissive.setHex(color);m.emissiveIntensity=k;m.userData.campusSurfaceHint=kind;
      return m;
    };
    for(const [m,e,k]of [[wine,0x801f27,.38],[leather,0x9b3c41,.42],[plum,0x5c1528,.25],
        [mahogany,0x5a2c24,.42],[oak,0x855139,.41],[canvas,0x807976,.53],
        [soffit,0x615f5d,.46],[silverRail,0x797a7b,.55],[coal,0x231f1f,.65],[off,0x2b2929,.49]]){
      insideLight(m,e,k,m===silverRail?'metal':'paint');
    }
    const tread=insideLight(paint(0xb8b6ac),0x756963,.38,'concrete');
    const pane=insideLight(paint(0xe6dac6),0x756e60,.42);
    insideLight(shade,0xe4d6c1,.72);
    const beamIn=(n,a,b,d,m)=>{const o=campusBeam(front,n,a,b,d,m);o.userData.noCollision=true;};
    wall('体育馆背衬墙',0,(h+5.8)/2,.214,H.width-.32,h-5.8,.424,face);
    wall('馆内前廊压顶',0,5.92,-1.72,15.86,.258,4.89,face);
    wall('馆内展廊上楣',0,4.824,-3.944,15.82,2.026,.398,face);
    wall('体育馆首层基台',0,t*.5,-27.615,40.90,t,55.89,stoneTop);
    wall('馆门深色门头',0,3.943,-3.84,5.82,.283,.521,mahogany);
    wall('馆门上方采光带',0,4.739,-3.663,5.559,1.182,.20,darkGlass);
    for(let k=-4;k<=4;k++)trim('馆门上方银色分格',k*.681,4.727,-3.523,.043,1.18,.058,white);
    for(let j=-8;j<=8;j++)trim('馆前挑檐纵向线脚',j*1.218,5.72,2.376,.082,.116,3.413,white);
    // 展板仅画版式，不移植照片、学生姓名或活动日期。
    const notice=new THREE.MeshLambertMaterial({map:makeRecipe(1024,448,(ctx,W,H)=>{
      ctx.fillStyle='#e0dfd8';ctx.fillRect(0,0,W,H);
      for(let i=0;i<3;i++){
        const x=23+i*331;
        ctx.strokeStyle='#a99e8f';ctx.lineWidth=2;ctx.strokeRect(x,21,311,404);
        ctx.fillStyle='#782b22';ctx.fillRect(x+24,50,164,8);
        for(let j=0;j<20;j++){
          ctx.fillStyle='#85847e';
          const w=(j%5===4?155:242)+(i*15+j*47)%36;
          ctx.fillRect(x+24,85+j*16,w,3.3);
          if(i===1&&j%5===4){ctx.fillStyle='#657883';ctx.fillRect(x+185,28+j*16,107,62);}
        }
      }
    })});
    insideLight(notice,0x6e6c67,.40);
    for(const s of [-1,1]){
      wall('馆口两侧实墙',s*14.285,2.90,.214,12.91,5.8,.424,face);
      wall('展廊侧墙',s*7.929,(t+5.80)/2,-2.106,.212,5.80-t,4.349,face);
      wall('展廊门侧墙',s*11.49,(t+5.80)/2,-3.944,17.57,5.80-t,.398,face);
      wall('展廊红框布告栏',s*5.38,t+1.633,-3.681,4.203,1.92,.204,coping);
      trim('馆前展板金属边',s*5.38,t+1.633,-3.563,4.032,1.814,.071,brass);
      const sheet=new THREE.Mesh(new THREE.PlaneGeometry(3.965,1.73),notice);
      sheet.name='馆前展板分栏';sheet.position.set(s*5.38,t+1.633,-3.52);sheet.userData.noCollision=true;front.add(sheet);
      wall('馆门门套',s*2.689,t+1.196,-3.951,.144,2.392,.565,mahogany);
      wall('体育馆内开双门',s*2.607,t+1.125,-5.014,.096,2.25,1.661,oak);
      trim('门内通长玻璃',s*2.547,t+1.407,-5.026,.042,1.197,1.367,darkGlass);
      trim('馆门黄铜拉手',s*2.474,t+1.07,-5.67,.069,.511,.061,brass);
      for(const x of [1.7,5.978])for(const z of [-2.73,-.836])trim('展廊嵌灯',s*x,5.785,z,.296,.043,.295,shade);
    }
    // 从浅灰条形通道过渡到拼木地面。两侧通道与木地面等高。
    function hallSurface(name,wood,scaleX,scaleY){
      const map=makeRecipe(768,768,(ctx,w,h)=>{
        let seed=7395;
        const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
        const cols=wood?22:6,rows=wood?4:6,cw=w/cols,rh=h/rows;
        ctx.fillStyle=wood?'#7e4c32':'#9c9086';ctx.fillRect(0,0,w,h);
        const c=wood?[177,116,72]:[187,178,164];
        for(let i=0;i<cols;i++)for(let j=-1;j<rows;j++){
          const x=cw*i,y=rh*(j+(i*7%4)/4),m=(rand()-.5)*(wood?32:11);
          ctx.fillStyle='rgb('+c.map(k=>Math.round(k+m)).join(',')+')';
          ctx.fillRect(x+.484,y+.441,cw-.968,rh-.882);
          for(let k=0;k<46;k++){
            ctx.fillStyle=k%3?'rgba(65,42,32,.053)':'rgba(255,232,196,.068)';
            ctx.fillRect(x+cw*rand(),y+rh*rand(),1.33,wood?48*rand():1.56);
          }
        }
      });
      map.name=name;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(scaleX,scaleY);
      const mat=new THREE.MeshPhongMaterial({map,shininess:wood?29:13,specular:wood?0x35251b:0x151715});
      mat.userData.campusSurfaceHint=wood?'wood':'tile';
      return mat;
    }
    const paving=hallSurface('馆内浅灰大砖',false,10,11);
    const parquet=hallSurface('馆内拼木板',true,6,6);
    insideLight(paving,0x786e62,.38);insideLight(parquet,0x885938,.25,'wood');
    trim('内场浅灰横纵通道',0,t-.009,-21.989,40.38,.023,39.22,paving);
    trim('中央拼木地面',0,t-.005,-25.864,17.741,.024,25.183,parquet);
    // 2019 年元旦花絮 30–33、60–70 秒，2021 年演讲片 194 秒。
    // 两翼各十排通长木座，两个小踏步对应一排。馆门侧收口在部分镜头中被遮挡，按台侧估算。
    const rose=insideLight(paint(0xc48e92),0xb58789,.52);
    const stairStone=insideLight(paint(0xe6e4de),0xd4d5d1,.55,'concrete');
    const brassPlate=insideLight(paint(0xe8be68),0xe6bd6a,.61,'metal');
    const lip=insideLight(paint(0xb1623d),0x9f522f,.49,'wood');
    const arm=insideLight(paint(0xe2d4ba),0xe2c599,.59,'metal');
    const benchMap=makeRecipe(2048,128,(ctx,w,h)=>{
      const gradient=ctx.createLinearGradient(0,0,0,h);
      gradient.addColorStop(0,'#512321');gradient.addColorStop(.37,'#743025');
      gradient.addColorStop(1,'#8b4232');ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
      let seed=791;
      const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      for(let i=0;i<840;i++){
        const x=rand()*w-149,y=rand()*h;
        ctx.lineWidth=.48+rand();ctx.beginPath();ctx.moveTo(x,y);
        ctx.bezierCurveTo(x+67,y+rand()*4,x+114,y-rand()*4,x+38+rand()*220,y);
        ctx.strokeStyle=i%3?'rgba(40,10,8,.086)':'rgba(237,173,111,.095)';ctx.stroke();
      }
      for(let i=0;i<8;i++){
        ctx.fillStyle='#3d1914';ctx.fillRect(i*w/8,0,1.07,h);
        ctx.fillStyle='rgba(255,230,202,.15)';ctx.fillRect(i*w/8+1.1,0,1.17,h);
      }
    });
    benchMap.name='长座纵向木纹';
    const benchWood=insideLight(new THREE.MeshPhongMaterial({map:benchMap,specular:0x6e4235,shininess:32}),0x8c382e,.49,'wood');
    const rows=10,runSeat=.668,stepY=.18,topSeat=2*rows*stepY;
    const seatFront=11.97,seatBack=seatFront+rows*runSeat;
    const zHead=-14.37,zTail=-37.51,spanSeat=zHead-zTail-1.84,seatZ=(zHead+zTail)/2;
    // 舞台回望时，两边浅墙上各有一处弧形外挑小台，底面带短肋。
    function sideGallery(s){
      const z=-24.188,y=10.578,r=1.333,x=s*20.023;
      const floor=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.116,32,1,false,s>0?Math.PI:0,Math.PI),arm);
      floor.name='馆内高位半圆小台';floor.position.set(x,y,z);floor.userData.noCollision=true;front.add(floor);
      trim('小台内侧浅门框',s*19.937,y+1.142,z,.171,2.262,1.481,soffit);
      trim('小台浅色门面',s*19.829,y+1.083,z,.054,2.10,1.278,pane);
      const arc=(j,h)=>[x-s*r*Math.sin(Math.PI*j/20),y+h,z+r*Math.cos(Math.PI*j/20)];
      for(let j=0;j<20;j++){
        for(const h of [.092,.41,1.102])beamIn('高位小台弧扶手',arc(j,h),arc(j+1,h),.045,arm);
      }
      for(let j=0;j<=20;j++)beamIn('高位小台竖杆',arc(j,0),arc(j,1.104),j%5?.026:.057,arm);
      for(let j=2;j<20;j+=4)beamIn('高位小台底面短肋',[x,y-.079,z],arc(j,-.079),.059,arm);
    }
    for(const s of [-1,1]){
      const lower=s*20.134;
      wall('馆内藕色吸音墙',lower,5.114,-23.09,.224,8.30,37.659,rose);
      wall('馆内上部浅色墙',lower,11.181,-23.09,.222,3.995,37.659,face);
      trim('馆内侧墙分色线',s*19.963,9.183,-23.092,.151,.092,37.67,oak);
      trim('馆内侧墙腰线',s*19.921,8.078,-23.093,.222,.106,37.67,mahogany);
      sideGallery(s);
      // 台边两扇门分属垂直的两面墙，后看台的门落在上层平台内。
      for(const [z,y,wide] of [[-39.887,t,1.85],[-12.602,7.011,1.174]]){
        trim('侧看台尽端木门框',s*19.936,y+1.227,z,.197,2.454,wide+.197,mahogany);
        trim('侧看台尽端木门',s*19.812,y+1.157,z,.065,2.314,wide,z<-30?mahogany:oak);
        trim('侧看台尽端门把',s*19.736,y+1.019,z+wide*.379,.086,.231,.043,brass);
      }
      for(let j=0;j<4;j++){
        const z=-16.841-5.886*j;
        trim('馆内侧墙深红肋',s*19.926,7.086,z,.205,4.203,.828,mahogany);
        trim('馆内侧肋浅金面',s*19.812,7.08,z,.041,2.263,.646,brassPlate);
        for(const ht of [5.601,8.708])for(let i=-4;i<=4;i++)
          trim('看台侧肋细木格',s*19.818,ht+i*.065,z,.029,.029,.763,oak);
        for(let j=-1;j<=1;j++){
          const v=z+.236*j;
          trim('看台竖牌栏线',s*19.788,6.918,v,.012,1.329,.018,brass);
        }
        trim('看台竖牌上栏',s*19.784,7.773,z,.014,.225,.439,oak);
      }
      for(const z of [-18.186,-31.464]){
        trim('侧墙射灯挂轨',s*19.633,10.836,z,.087,.063,2.859,arm);
        for(const k of [-1,1])trim('侧墙射灯支架',s*19.838,10.852,z+k*1.247,.414,.065,.077,arm);
        for(let i=-1.5;i<2;i++){
          const v=z+.72*i;
          trim('侧墙斜照灯',s*19.571,10.577,v,.236,.436,.258,coal).rotation.z=-s*.66;
          trim('侧墙斜照灯罩',s*19.422,10.39,v,.217,.061,.217,shade).rotation.z=-s*.66;
        }
      }
      for(let i=0;i<rows;i++){
        const x=seatFront+i*runSeat,rise=(i+1)*stepY*2;
        // 木包面比毗邻的白色阶道高一层板厚。坐面与台基均按实体参加碰撞。
        const ht=rise+.055;
        wall('内场阶梯看台',s*(x+runSeat/2),t+ht/2,seatZ,runSeat,ht,spanSeat,benchWood);
        trim('看台长木座板',s*(x+runSeat/2-.009),t+ht-.022,seatZ,runSeat+.021,.048,spanSeat+.012,mahogany);
        const edge=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,spanSeat+.019,12),lip);
        edge.rotation.x=Math.PI/2;edge.name='长座磨圆前沿';edge.userData.noCollision=true;
        edge.position.set(s*(x-.018),t+ht-.013,seatZ);front.add(edge);
        for(const z of [zHead,zTail])for(let j=0;j<2;j++){
          const high=rise-(1-j)*stepY,u=s*(x+(.25+.5*j)*runSeat);
          wall('内场看台短阶',u,t+high/2,z,runSeat*.5+.001,high,1.84,stairStone).userData.flightTread=true;
          trim('看台短阶防滑线',u-s*.135,t+high+.001,z,.022,.003,1.827,tread);
        }
      }
      wall('两翼看台高位通道',s*(seatBack+.704),t+topSeat/2,seatZ,1.409,topSeat,zHead-zTail+1.84,stairStone);
      for(const z of [-13.491,-38.409]){
        for(let i=0;i<rows;i++){
          const u=s*(seatFront+(i+.5)*runSeat),rise=(i+1)*stepY*2;
          wall('看台端部竖栏',u,t+rise+.501,z,.044,1.012,.047,silverRail);
        }
        for(const dy of [.46,.753,1.047]){
          beamIn('看台端部斜栏',[seatFront*s,t+dy+stepY,z],[(seatBack-runSeat/2)*s,t+dy+topSeat,z],.053,silverRail);
          wall('看台端部水平栏',s*19.125,t+topSeat+dy,z,1.698,.052,.063,silverRail);
        }
        wall('看台端部护角',19.928*s,t+topSeat+.527,z,.068,1.078,.083,silverRail);
      }
    }
    // 2019 年元旦花絮 125 秒、2021 年演讲赛 194 秒、2025 年大会 48 秒。
    // 中部是一整条台沿。两端的深色小梯从侧面向内上行，卷幕收在音箱外的横盒中。
    // 阶数和层高按约一米的台基估算。活动桌椅、会标与横幅不常设。
    const stage=t+.99;
    const liner=insideLight(paint(0xb4848c),0xb1848c,.51);
    const casing=insideLight(paint(0xe4d8c8),0xa89b8a,.48,'metal');
    const darkTimber=insideLight(paint(0x5c3a33),0x5a3730,.39,'wood');
    wall('舞台主台面',0,(t+stage)*.5,-45.781,22.08,.99,9.333,oak);
    wall('台口整幅前台',0,(t+stage)*.5,-40.291,19.90,.99,1.652,darkTimber);
    trim('前台木质包边',0,stage-.06,-39.45,19.917,.113,.041,mahogany);
    trim('前台磨亮圆口',0,stage-.019,-39.425,19.93,.039,.023,oak);
    trim('前台底边踢脚',0,t+.071,-39.448,19.917,.142,.042,darkTimber);
    trim('前台连铺木板',0,stage-.013,-40.281,19.891,.034,1.634,parquet);
    wall('舞台背面',0,7.319,-50.421,40.56,11.732,.292,coal);
    trim('舞台浅木面',0,stage-.012,-45.776,21.971,.032,9.337,parquet);
    trim('台口上方深色墙',0,11.912,-41.921,40.35,2.611,.456,liner);
    trim('台口上方横框',0,10.911,-41.522,22.104,.941,.787,mahogany);
    for(let i=-39;i<=39;i++){
      trim('台口横幔褶边',i*.255,9.779,-42.169,.149,1.41,.102,wine);
    }
    trim('台内红帷横幔',0,9.778,-42.365,20.683,1.425,.291,plum);
    trim('台内灯屏外沿',0,5.909,-49.044,16.152,6.451,.19,off);
    wall('台内空白主屏',0,5.919,-48.911,15.836,6.079,.161,canvas);
    for(const s of [-1,1]){
      const z=-40.291;
      for(let i=0;i<6;i++){
        const height=(i+1)*.165,x=s*(9.95+.348*(5.5-i));
        const step=wall('台口两端木短阶',x,t+height*.5,z,.349,height,1.652,darkTimber);
        step.userData.flightTread=true;
        trim('台侧短阶深色木盖',x,t+height-.012,z,.362,.029,1.652,mahogany);
        trim('短阶前缘铜条',x+s*.144,t+height+.003,z,.023,.004,1.633,oak);
      }
      // 三角形侧帮顺着真实六级台阶收头，不越过最上一级。
      const edge=new THREE.Shape();
      edge.moveTo(s*9.95,t+.002);edge.lineTo(s*12.035,t+.002);
      edge.lineTo(s*9.95,t+.961);edge.closePath();
      const fascia=new THREE.Mesh(new THREE.ExtrudeGeometry(edge,{depth:.033,bevelEnabled:false}),darkTimber);
      fascia.name='台侧短阶三角帮';fascia.position.z=-39.467;
      fascia.userData.noCollision=true;front.add(fascia);
    }
    for(const s of [-1,1]){
      wall('舞台侧内隔墙',s*11.026,7.139,-45.963,.29,11.44,8.692,mahogany);
      wall('舞台两侧木墙',s*15.593,7.2,-41.932,9.257,11.93,.486,oak);
      wall('舞台两侧深色竖框',s*10.425,6.303,-41.507,1.339,9.521,.79,mahogany);
      const x=s*15.148;
      trim('台口侧墙卷幕盒',x,7.374,-41.556,4.031,.162,.203,casing);
      trim('台口卷幕下口',x,7.284,-41.582,3.924,.058,.119,ledge);
      for(const z of [-1,1])trim('台口卷幕托耳',x+z*2.003,7.389,-41.601,.094,.212,.301,silverRail);
      for(let i=0;i<7;i++){
        const u=s*(11.79+i*1.267);
        for(const [a,b] of [[1.54,3.498],[3.498,4.041],[4.041,6.108],[6.108,8.836],[8.836,10.84]]){
          trim('台口墙面拼板',u,(a+b)/2,-41.675,1.256,b-a-.019,.069,liner);
        }
      }
      // 舞台侧门的室内空间在镜头外。本侧只留闭合门扇及内侧门框。
      trim('台口墙侧木门外框',s*18.946,t+1.227,-41.594,1.459,2.454,.143,mahogany);
      trim('台口墙侧深色木门',s*18.946,t+1.131,-41.509,1.247,2.262,.069,darkTimber);
      trim('台口墙侧门把',s*18.52,t+.945,-41.445,.173,.048,.082,brass);
      for(let i=0;i<5;i++){
        const u=s*(11.648-.017*i),y=9.549-.615*i,z=-41.213-.019*i+.014*i*i;
        trim('台口扩音箱',u,y,z,.777,.608,.747,coal).rotation.x=i*.06;
        trim('台口音箱面网',u,y-.029*i,z+.375,.713,.571,.025,off).rotation.x=i*.06;
      }
      for(let i=0;i<14;i++){
        const x=7.968+.203*i;
        wall('舞台侧绒幕',s*x,6.49,-42.62+.127*Math.sin(i*1.891),.256,7.973,.473,i%2?plum:wine).rotation.z=s*.041;
      }
      for(let j=0;j<3;j++)wall('舞台侧翼黑幕',s*9.487,6.12,-44.09-j*2.006,3.387,7.357,.274,coal);
    }
    // 屏幕和两翼外不留穿出建筑的窄缝。
    wall('台内后壁',0,6.692,-49.447,20.889,8.358,.436,coal);
    // 主席台回看有两层看台。下层中部和两侧均有通道，保留灰色走道和三角形梁托。
    wall('后看台楼板',0,6.687,-8.574,40.37,.648,9.154,mahogany);
    wall('后看台内侧墙',0,9.622,-3.976,40.42,6.856,.349,oak);
    trim('后看台白格天花',0,6.294,-8.594,40.29,.139,9.047,soffit);
    for(let i=-16;i<=16;i++)for(let j=0;j<7;j++)if((i+j)%2===0)
      trim('后看台天花光格',i*1.187,6.213,-4.945-j*1.177,.777,.039,.777,pane);
    for(const side of [-1,1]){
      for(const x of [7.746,15.696]){
        wall('内场后看台支柱',side*x,3.938,-12.262,.553,4.887,.583,oak);
        for(const dir of [-1,1])beamIn('后看台柱头斜撑',[side*x,5.32,-12.26],[side*x+dir*1.081,6.34,-12.26],.373,white);
      }
      for(const [x,wid]of [[5.771,5.898],[14.87,10.113]])for(let i=0;i<7;i++){
        const ht=.347*(i+1),z=-9.913+.835*i;
        wall('门洞两侧后看台',side*x,t+.5*ht,z,wid,ht,.835,mahogany);
        wall('后看台酒红色椅背',side*x,t+ht+.605,z+.249,wid-.068,.583,.11,wine);
        wall('后看台酒红色座垫',side*x,t+ht+.365,z-.045,wid-.092,.11,.482,leather);
      }
    }
    for(let i=0;i<8;i++){
      const ht=.371*(i+1),z=-11.594+i*.936;
      wall('后看台上层梯座',0,7.011+.5*ht,z,40.118,ht,.936,mahogany);
      trim('后看台上层酒红座',0,7.011+ht+.375,z,39.838,.103,.553,leather);
      trim('后看台上层椅背',0,7.011+ht+.571,z+.317,39.839,.666,.123,wine);
      for(let k=-33;k<=33;k++)
        trim('上层椅背分格',k*.586,7.011+ht+.615,z+.243,.019,.54,.057,plum);
    }
    for(let k=-96;k<=96;k++)trim('后看台钢栏竖杆',k*.208,7.536,-13.05,.031,1.035,.034,silverRail);
    for(const y of [7.102,7.346,8.028])wall('后看台不锈钢横栏',0,y,-13.059,40.174,.044,.061,silverRail);
    // 浅灰三角钢桁架和台口灯排，保持场内净高。
    for(let j=0;j<6;j++){
      const z=-14.35-j*5.412;
      for(const y of [11.763,13.034])trim('馆内钢桁架横梁',0,y,z,40.312,.106,.128,white);
      for(let k=0;k<30;k++){
        const y=k%2?13.031:11.77;
        beamIn('馆内三角桁架',[-19.96+1.33*k,y,z],[-19.96+1.33*(k+1),24.801-y,z],.081,white);
      }
      for(let k=-4;k<=4;k++){
        const x=4.287*k;
        if(j<5)trim('场馆屋架系杆',x,13.034,z-2.706,.092,.082,5.43,white);
        trim('馆内吊灯背板',x,11.609,z,.523,.214,.654,soffit);
        trim('馆内吊灯散光面',x,11.494,z,.468,.041,.615,shade);
      }
    }
    // 从内场望向台口可见八只中灯和两翼各三只斜灯。台内另有一排。
    trim('台口灯排吊轨',0,11.285,-38.89,21.387,.084,.089,arm);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*6.144;
      trim('台灯吊杆',x,11.54,-38.89,.048,.58,.048,arm);
      beamIn('台灯吊架',[x,11.763,-36.00],[x,11.283,-38.884],.055,arm);
    }
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*(11.133+j*.585),y=11.073-.395*j;
        beamIn('台口斜灯轨',[x-s*.447,y+.203,-38.889],[x+s*.313,y-.25,-38.889],.081,coal);
        trim('台口斜射灯',x,y-.232,-38.901,.432,.591,.471,coal).rotation.z=-s*.566;
        trim('台口斜灯镜面',x-s*.163,y-.487,-38.901,.345,.041,.349,shade).rotation.z=-s*.566;
      }
    }
    for(let k=-3.5;k<4;k++){
      const x=2.441*k;
      trim('台口射灯吊架',x,11.139,-38.89,.068,.312,.07,coal);
      trim('台口射灯',x,10.941,-38.888,.421,.455,.571,coal).rotation.x=.86;
      trim('台口聚光镜',x,10.754,-39.102,.357,.063,.355,shade).rotation.x=.86;
    }
    trim('舞台灯排吊轨',0,8.861,-44.21,18.132,.102,.103,coal);
    for(let k=-8;k<=8;k++){
      const x=1.069*k;
      trim('舞台灯排射灯',x,8.607,-44.21,.271,.445,.323,coal).rotation.x=-.29;
      trim('舞台聚光镜',x,8.372,-44.14,.229,.061,.264,shade).rotation.x=-.29;
    }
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
    for(const x of [-7.48,-2.59,2.59,7.48])trim('檐下磨砂顶灯',x,5.687,3.11,.755,.061,.48,shade);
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
      // 浅色抹灰圆角。宣传栏与前排立柱之间保留门廊通行区。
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
    // 16 号片 15.00 秒从小场望北。瓦檐下通长窗带，上层有窄塔，低层柱间为彩绘墙。
    // x 沿馆长，场地正对 +z。窗框留在涂绘墙上方，不侵入墙根排水和北梯。
    const darkPane=paint(0x454848),silver=paint(0xafb0a7);
    body('小场侧体育馆红瓦带',-2.06,12.745,20.964,43.11,1.58,.291,tile).rotation.x=-.49;
    body('小场侧通窗灰下沿',-2.082,9.667,21.191,42.89,.303,.711,white);
    body('场馆侧白色长窗裙边',-1.17,8.357,21.031,43.48,2.40,.469,white);
    for(let i=0;i<11;i++){
      const x=-21.588+i*3.904;
      for(const [y,h]of [[5.779,2.038],[10.997,1.956]]){
        body('馆侧通窗暗底',x,y,21.006,3.866,h,.212,darkPane);
        body('馆侧窗上亮',x,y+h*.218,21.164,3.882,.044,.072,silver);
        for(let j=-2;j<=2;j++)body('馆侧金属窗棂',x+.747*j,y,21.166,.049,h,.063,silver);
        body('馆侧窗间白边',x+1.917,y,21.173,.102,h,.118,white);
      }
    }
    for(let i=0;i<5;i++){
      const x=12.592-i*5.424;
      body('画墙上深色气窗',x,3.16,21.151,5.21,1.02,.155,darkPane);
      body('画墙外挑直柱',x+2.707,5.43,21.276,.366,4.713,.571,white);
      body('画墙下挂短梁',x,3.584,21.28,.32,.399,.526,stone);
    }
    // 窗塔贴近小场东北角的树后，和有顶下行梯之间留夹道。
    body('弧道小白塔',20.87,7.591,20.992,4.85,15.126,1.379,white);
    for(let i=0;i<4;i++){
      const y=1.774+3.466*i;
      for(const x of [19.883,21.928]){
        body('弧道白塔方窗',x,y,21.737,1.232,1.704,.114,darkPane);
        body('弧道白塔窗框',x,y,21.817,.047,1.736,.067,silver);
        body('弧道白塔窗楣',x,y+.525,21.817,1.269,.048,.067,silver);
      }
    }
    body('弧道白塔顶格栅',20.993,13.818,21.746,3.223,1.137,.131,dark);
    for(let i=0;i<7;i++)body('白塔浅色百叶',20.993,13.372+.146*i,21.855,3.23,.048,.104,stone);
    for(const y of [3.64,8.11,12.85,15.13])body('白塔细檐',20.872,y,21.293,5.042,.16,1.426,white);
    for(const s of [-1,1]){
      body('白塔人字盖',20.89+1.177*s,15.493,21.271,2.627,.126,1.763,tile).rotation.z=-s*.296;
      body('小场弧道侧门柱',20.887+s*1.146,.966,21.923,.257,2.619,.468,white);
      body('塔下门口人字楣',20.89+s*.627,2.478,21.922,1.474,.145,.689,stone).rotation.z=-s*.476;
    }
    body('塔下深色入口',20.888,.79,21.767,2.24,2.301,.206,darkPane);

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
// 9 号片 56.80 和 11 号片 3.47。高层窄红线、窗外格栅及窗下空调。
      // 锁定下三层原来的柱距、二楼廊口及走廊标高，外装全部止于其上。
      const accentRed=paint(0x833332),rail=paint(0x88857d),pale=paint(0xdad9cc);
      const recessed=paint(0x424649),air=paint(0xbab9ad);
      const skin=(title,x,y,v,length,height,depth,mat)=>{
        const o=campusBox(g,title,x,y,z+v,length,height,depth,mat);
        o.userData.noCollision=true;return o;
      };
      const vent=makeTex(256,128,(a,w,h)=>{
        a.fillStyle='#c2bfb1';a.fillRect(0,0,w,h);a.fillStyle='#626761';
        a.beginPath();a.arc(168,64,54,0,2*Math.PI);a.fill();
        a.strokeStyle='#989d95';a.lineWidth=3;
        for(let i=0;i<=7;i++){a.beginPath();a.arc(168,64,6+6*i,0,2*Math.PI);a.stroke();}
        for(let j=0;j<13;j++)a.fillRect(15,11+8.6*j,70,2);
      });
      const unit=new THREE.MeshLambertMaterial({map:vent});
      const dx=w/28;
      for(let floor=3;floor<n;floor++){
        const y=fh*floor;
        skin('小学部长楼红色腰线',0,y+3.137,.073,w+.05,.169,.107,accentRed);
        for(let j=0;j<28;j++){
          const x=dx*(j-13.5);
          if([-.375,-.125,.125].some(q=>Math.abs(q*w-x)<1.75))continue;
          const darkSlot=j===22||j===23;
          skin(darkSlot?'长楼上部通风格':'长楼上部深窗',x,y+1.79,.315,2.236,1.529,.195,recessed);
          if(darkSlot)continue;
          skin('长楼上部窗格顶框',x,y+2.567,.113,2.508,.074,.526,pale);
          skin('长楼防护窗槛',x,y+1.006,.124,2.516,.083,.539,stone);
          for(const h of [1.32,2.198])skin('防护窗暗横杆',x,y+h,-.135,2.478,.038,.036,rail);
          for(let i=-5;i<=5;i++)skin('长楼窗外防护杆',x+.239*i,y+1.771,-.147,.022,1.535,.035,rail);
          for(const dir of [-1,1])skin('长楼窗框',x+dir*.424,y+1.771,.171,.058,1.531,.067,pale);
          if(j%3!==0){
            skin('窗下空调底托',x+.673,y+.935,-.186,1.021,.072,.732,rail);
            skin('窗下空调机',x+.673,y+1.29,-.19,.894,.638,.421,air);
            skin('外机叶栅',x+.673,y+1.29,-.414,.855,.597,.028,unit);
          }
        }
      }
      for(let j=0;j<=18;j++){
        const u=-55.91+6.27*j;
        if(u>32){
          for(const step of [.162,.66,2.31])skin('长楼近梯横窗',u,step,.037,5.4,.064,.073,pale);
        }
      }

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
  for(const [name,x,z,len,depth,angle,count] of [['西侧内院',PRIMARY_WELLS.cx,PRIMARY_WELLS.cz,99,33,PRIMARY_WELLS.angle,3],['西北内院',-209,-124,71,35,5,2]]){
    const g=blockAt(name+'回形楼',x,z,angle);
    const facade=new THREE.MeshLambertMaterial({map:campusWindows(5,Math.round(len/4))});
    const endMat=new THREE.MeshLambertMaterial({map:campusWindows(5,4)});
// 1 号片 12.77 秒、11 号片 3.47 秒。两翼之间的白楼三列窄窗，楼下为彩墙及门廊。
    // 场边端墙后退到建筑线，原来截断小场的五米高直挡墙不再挡在门前。
    const fieldEnd=name==='西侧内院';
    const ochre=paint(0xc79636),grayFrame=paint(0x999c98),dark=paint(0x394047),red=paint(0x904045);
    const pane=paint(0x4d585c),pale=paint(0xe3dfd5);
    // 竖窗和门洞紧邻斜廊的最低一跨。用同一轴线布置首层门口、四层墙身和屋面。
    const towerOffset=8.74;
    const box=(n,x,y,z,w,h,d,m)=>campusBox(g,n,x,y,z,w,h,d,m);
    function endOfWing(){
      const face=49.5,depth=7.3;
      const box=(n,x,y,z,w,h,d,m)=>campusBox(g,n,x,y,z+towerOffset,w,h,d,m);
      const finish=(n,x,y,z,w,h,d,m)=>{const o=box(n,x,y,z,w,h,d,m);o.userData.noCollision=true;return o;};
      // 台阶落在真实门廊内。暗处只做镜头可辨的入口深度，不自行延伸校舍内部。
      box('小场白楼临场上墙',face-depth/2,10.154,0,depth,13.692,15.48,white);
      box('小场白楼内侧收墙',44.13,1.458,0,3.86,3.885,15.48,dark);
      box('小场白楼门口顶梁',48.27,3.097,0,2.57,.494,15.52,pale);
      for(const z of [-7.661,-5.64,.23,7.61])box('小场白楼门边方柱',48.266,1.27,z,2.61,3.624,.258,pale);
      box('小场白楼门廊平台',47.311,-.175,-3.064,2.554,.35,9.32,stone).userData.flightTread=true;
      box('白楼两级踏台内级',48.841,-.165,-3.064,.511,.33,9.32,stone).userData.flightTread=true;
      box('白楼两级踏台外级',49.305,-.255,-3.064,.42,.238,9.32,stone).userData.flightTread=true;
      box('白楼门前浅石侧墙',47.81,1.313,1.881,3.67,3.179,.273,ochre);
      for(const z of [-5.94,1.58]){
        box('白楼门廊明黄侧板',47.777,1.346,z,3.343,2.756,.111,ochre);
        for(const h of [.27,1.928,2.544])box('白楼门廊侧板腰线',48.47,h,z,2.011,.063,.123,pale);
      }
      box('白楼门洞金色折边',48.76,1.293,-5.44,1.648,3.109,.192,ochre);
      box('小场白楼深色门扇',46.188,1.363,-2.576,.065,2.732,4.26,shadow);
      for(let i=0;i<=4;i++)box('白楼门洞推拉框',46.23,1.36,-4.67+1.042*i,.06,2.709,.043,grayFrame);
      for(const y of [.17,2.26,2.70])box('白楼门洞横框',46.23,y,-2.576,.06,.061,4.246,grayFrame);
      box('白楼门楣浅底',49.59,3.253,-.42,.262,.427,12.217,pale);
      for(let i=0;i<3;i++)finish('白楼门楣短色块',49.734,3.24,4.57-3.154*i,.036,.199,2.831,[red,blueInk,paint(0x66845f)][i]);
      for(let j=0;j<4;j++)for(let k=-1;k<=1;k++){
        const y=4.955+j*3.35,z=k*4.64;
        finish('白楼竖窗深槽',49.529,y,z,.082,2.153,1.441,recess);
        finish('白楼竖窗玻璃',49.58,y,z,.043,1.985,1.238,pane);
        for(const offset of [-.977,.436,.98])finish('白楼窄窗亮框',49.624,y+offset,z,.058,.043,1.314,grayFrame);
        for(const offset of [-.642,0,.642])finish('白楼窄窗竖框',49.64,y,z+offset,.054,2.037,.042,grayFrame);
        finish('白楼窄窗沿',49.648,y-1.126,z,.336,.103,1.634,stone);
      }
      const mural=makeRecipe(768,352,(c,w,h)=>{
        c.fillStyle='#3b9cc4';c.fillRect(0,0,w,h);
        for(const [x,y,r,shade]of [[60,83,217,'#125c8a'],[153,92,71,'#d54c63'],[75,220,73,'#ffc64b'],[314,349,146,'#ef793c'],[518,163,172,'#27458b'],[628,103,102,'#51b486'],[711,312,133,'#327ea0']]){
          c.fillStyle=shade;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
        }
        const star=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){
          const a=-.81+i*Math.PI*.2,m=i%2?r:r*.47;c.lineTo(x+m*Math.cos(a),y+m*Math.sin(a));
        }c.closePath();c.fill();};
        star(592,190,85,'#fee098');star(388,99,109,'#83dccf');star(102,199,56,'#fff2d2');
        c.lineWidth=1;c.strokeStyle='rgba(52,33,20,.19)';
        for(let j=0;j<=60;j++){c.beginPath();c.moveTo(j*13,0);c.lineTo(j*13,h);c.stroke();}
        for(let i=0;i<=29;i++){c.beginPath();c.moveTo(0,i*12);c.lineTo(w,i*12);c.stroke();}
      });
      box('白楼首层侧墙',47.77,1.282,4.803,3.54,3.563,5.877,pale);
      const poster=new THREE.Mesh(new THREE.PlaneGeometry(5.709,2.83),new THREE.MeshLambertMaterial({map:mural}));
      poster.rotation.y=Math.PI*.5;poster.position.set(49.56,1.282,4.801+towerOffset);poster.name='小场白楼下彩绘';g.add(poster);
      box('白楼屋檐灰边',45.86,17.078,0,7.651,.166,15.627,roof);
      box('白楼近场转角封边',42.055,8.334,-3.294,.326,17.267,8.923,white);
      for(let j=0;j<5;j++){
        const y=j*3.4+1.726;
        for(let k=0;k<2;k++){
          const x=43.86+k*2.90;
          finish('白楼夹层侧成组窗',x,y,7.787,2.224,1.909,.125,pane);
          finish('白楼夹层侧横档',x,y+.428,7.861,2.267,.06,.066,pale);
          for(const dx of [-.495,.461])finish('白楼成组窗细竖梃',x+dx,y,7.874,.061,1.917,.086,pale);
        }
        finish('白楼端面窄窗',48.524,y,7.809,.775,1.93,.141,pane);
        finish('白楼通风窗小帽',48.524,y+.954,7.878,1.025,.107,.346,pale);
      }
      box('小场后楼梯间天面房',44.87,17.892,2.05,5.18,1.784,5.536,white);
      finish('白楼顶层侧百叶',44.843,17.84,-.737,2.51,1.079,.054,dark);
      for(let j=0;j<13;j++)finish('白楼顶层百叶格',44.845,17.357+j*.08,-.785,2.504,.037,.068,grayFrame);
      box('小场后楼梯间天面灰顶',44.87,18.835,2.05,5.49,.142,5.866,roof);
      for(const z of [-6.75,6.75])finish('白楼屋面泄水口',49.643,16.76,z,.261,.117,.148,dark);
    }
    const recess=paint(0x34343a),blueInk=paint(0x3b6783);
function roundedReturn(){
      const plate=(n,list,y,h,m)=>{
        const geo=new THREE.ExtrudeGeometry(new THREE.Shape(list.map(([a,b])=>new THREE.Vector2(a,-b))),{depth:h,bevelEnabled:false,steps:1});
        geo.rotateX(-Math.PI/2);
        const o=new THREE.Mesh(geo,m);o.position.y=y;o.name=n;g.add(o);
      };
      // 1 号片 10.96、12.77、11 号片 3.47 秒。窄窗右侧是四层短挑廊，另一翼圆角转回。
      // 用共享的内外弧线挤出楼板及栏板，首层通道退到上方连廊后，场侧形成凹入的梯口。
      const edge=d=>[[49.5-d,.98],[49.5-d,-3.13+d],[44.18,-3.13+d],
        ...Array.from({length:17},(_,i)=>{
          const t=Math.PI*i/32;return [44.18-(1.68+d)*Math.sin(t),-4.81+(1.68+d)*Math.cos(t)];
        }).slice(1),[42.50-d,-5.32],
        ...Array.from({length:17},(_,i)=>{
          const t=Math.PI*i/32;return [44.64-(2.14+d)*Math.cos(t),-5.32-(2.14+d)*Math.sin(t)];
        }).slice(1),[47.12,-7.46-d],
        ...Array.from({length:17},(_,i)=>{
          const t=Math.PI*i/32;return [47.12+(2.38-d)*Math.sin(t),-9.84+(2.38-d)*Math.cos(t)];
        }).slice(1),[49.5-d,-12.37]];
      const slab=edge(0).concat([[40.78,-12.37],[40.78,.98]]);
      box('临场折廊实心端墙',47.33,8.358,-14.35,4.34,17.413,4.30,white);
      box('折廊背后墙面',40.705,8.326,-3.29,.188,17.336,8.58,pale);
      box('白楼首层回折外廊基座',45.39,.152,-1.211,9.262,1.281,4.342,grayFrame).userData.flightTread=true;
      for(let j=1;j<=5;j++){
        const y=j*3.4;
        plate('临场转角弧形板',slab,y-.219,.223,j===5?roof:stone);
        plate('临场白色弧栏',edge(0).concat(edge(.174).reverse()),y-.21,j===5?.582:1.268,white);
        plate('临场廊灰色压顶',edge(-.017).concat(edge(.197).reverse()),y+(j===5?.372:1.058),.054,pale);
        if(j===5)break;
        box('临场短廊白边柱',47.83,y+1.611,-2.884,.268,3.233,.234,pale);
        box('转角廊细立柱',46.17,y+1.61,-8.002,.268,3.225,.243,pale);
        box('白楼转廊背窗',40.816,y+1.657,-3.348,.082,2.256,7.748,pane);
        for(let k=0;k<=7;k++)box('折廊背后白窗框',40.885,y+1.657,-7.216+k*1.103,.089,2.313,.066,grayFrame);
        for(let k=0;k<2;k++){
          const z=-9.286-1.632*k;
          box('折廊后墙立窗',45.332,y+1.585,z,.093,2.42,1.37,pane);
          box('折廊背后白窗框',45.403,y+2.219,z,.06,.078,1.377,grayFrame);
          box('折廊背后竖框',45.403,y+1.582,z,.061,2.39,.063,grayFrame);
        }
      }
      box('折廊底层白色工作间',47.30,1.369,-7.851,4.388,3.635,8.984,pale);
      box('折廊下窗',49.52,1.119,-8.442,.103,1.802,5.713,dark);
      for(let i=0;i<7;i++)box('折廊下窗分格',49.595,1.119,-11.272+i*.948,.056,1.835,.068,grayFrame);
      box('折廊下窗窗裙',49.614,.15,-8.442,.242,.197,5.84,stone);
      box('白楼入口窄雨篷',49.13,2.788,-1.123,2.98,.146,4.335,white);
      box('首层廊下暗红门楣',49.591,2.437,-8.443,.102,.381,4.84,red);
      box('白楼廊口蓝色边柱',49.46,1.324,-3.416,.34,3.265,.302,blueInk);
      box('临场墙根窗',49.525,1.006,-14.67,.104,1.476,2.211,pane);
      for(let k=-1;k<=1;k++)box('临场墙根窗框',49.603,1.006,-14.67+k*.738,.055,1.486,.04,grayFrame);
      // 台阶数量由正面可见明暗带估计，最外一级与小场路面衔接。
      for(let i=0;i<6;i++){
        const h=.793-i*.189;
        box('白楼右廊六级踏面',50.167+i*.326,(h-.385)*.5,-1.197,.327,h+.385,4.096,stone).userData.flightTread=true;
      }
      box('右廊上沿门窗',40.856,1.973,-1.17,.073,2.335,3.62,shadow);
      for(let i=0;i<=4;i++)box('右廊深处竖框',40.922,1.972,-2.952+i*.89,.069,2.34,.067,grayFrame);
      box('右廊上沿门楣',40.924,2.736,-1.17,.079,.092,3.641,pale);
      box('右廊通道侧墙',42.98,1.456,-3.434,4.451,3.661,.196,white);
      for(const x of [42.33,44.17])box('右廊门口侧窗',x,1.981,-3.313,1.328,1.813,.063,pane);
      for(const z of [-2.33,-1.52,-.68,.02])box('右廊篷底拼缝',49.13,2.708,z,2.935,.023,.026,grayFrame);
      for(const z of [-3.164,.811])box('右廊梯边墙',50.95,.313,z,1.956,1.384,.102,pale);
      // 靠弯道的上部收边和转角处小平台。楼梯间屋面不再盖住右廊转折。
      box('折廊上方白墙帽',47.42,17.258,-14.35,4.49,.438,4.391,white);
    }

    // 1 号首帧，8 号 51.8 秒斜俯拍，以及从三口天井向小操场推进的反拍。
    // 用实拍的横翼边线分开大小天井，端头白楼、临馆门厅和场边外廊共用原定位。
    const {spans,wells}=PRIMARY_WELLS;
    if(fieldEnd)g.userData.lightWells={spans,wells,opening:[-7.7,7.7],estimated:true};
    function patios(){
      const facade=paint(0xf2eee0),cap=paint(0xc2c4bc),rail=paint(0x9f433a);
      const porcelain=paint(0xe6e7df),plinth=paint(0x887967),flat=paint(0x797366);
      const faded=paint(0xb7afa4),seal=paint(0x696356),aluminium=paint(0xd4d4c9);
      const finish=(n,...args)=>{const o=box(n,...args);o.userData.noCollision=true;return o;};
      const leaf=paint(0x628442),bush=paint(0x4b693a);
      const timber=paint(0x745c48),carbon=paint(0x383539);
      for(const m of [facade,cap,rail,porcelain,carbon,plinth,flat,seal,faded,leaf,bush])m.userData.campusSurfaceHint='paint';
      const paving=makeRecipe(1024,1024,(c,w,h)=>{
        const random=(()=>{let s=79541;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);})();
        const tile=w/26;
        c.fillStyle='#a29d91';c.fillRect(0,0,w,h);
        const colors=['#716d67','#79736a','#756e64','#6a6660','#7b746d'];
        for(let x=0;x<26;x++)for(let y=0;y<26;y++){
          c.fillStyle=colors[Math.floor(5*random())];c.fillRect(x*tile,y*tile,tile-.89,tile-.89);
        }
        for(let i=0;i<1536;i++){
          const xx=w*random(),yy=h*random(),radius=4+54*random();
          const stain=c.createRadialGradient(xx,yy,0,xx,yy,radius);
          stain.addColorStop(0,i%2?'rgba(66,57,44,.083)':'rgba(251,244,225,.11)');
          stain.addColorStop(1,'rgba(152,133,100,0)');
          c.fillStyle=stain;c.fillRect(xx-radius,yy-radius,2*radius,2*radius);
        }
      },[1,1]);
      const coverMat=new THREE.MeshLambertMaterial({map:paving,color:0xaca7a1});
      coverMat.userData.campusSurfaceHint='concrete';
      function surface(x1,x2,z1,z2,y,name='小学内院细方砖屋面',m=coverMat){
        const geo=new THREE.PlaneGeometry(x2-x1,z2-z1);
        const pos=geo.attributes.position,uv=geo.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setXY(i,((x1+x2)*.5+pos.getX(i))/11.36,((z1+z2)*.5-pos.getY(i))/11.36);
        const o=new THREE.Mesh(geo,m);o.name=name;o.position.set((x1+x2)/2,y,(z1+z2)/2);
        o.rotation.x=-Math.PI/2;o.userData.noCollision=true;g.add(o);
      }
      // 屋面两面内退，白色压顶和竖向排水口分开建，不在天井上方加盖。
      for(const sign of [-1,1]){
        const far=sign<0?45.29:42.2,z=12.1*sign;
        surface(-49.5,far,z-4.425,z+4.425,17.184);
        const x=(far-49.5)*.5;
        box('小学内院外墙顶短女儿墙',x,17.395,16.461*sign,far+49.5,.465,.166,porcelain);
        box('小学内院外墙灰压边',x,17.634,16.461*sign,far+49.5,.062,.231,cap);
        for(const [a,b] of wells){
          const u=(a+b)*.5;
          box('天井内沿泛水',u,17.443,7.688*sign,b-a,.573,.178,faded);
          box('天井压顶白线',u,17.734,7.688*sign,b-a+.163,.065,.231,facade);
          for(let j=0;j<=4;j++){
            const k=a+(b-a)*(.071+.215*j);
            finish('内沿压条',k,17.428,7.795*sign,.119,.506,.085,porcelain);
            if(!(j%2))finish('天井檐口水眼',k+.356,17.248,7.791*sign,.207,.093,.051,carbon);
          }
        }
      }
      for(const [i,[a,b]]of spans.slice(0,3).entries()){
        surface(a,b,-7.67,7.67,17.015);
        for(const edge of [a,b]){
          if(i===2&&edge===a)continue;
          box('内院横廊屋顶低墙',edge,17.278,0,.167,.573,15.46,faded);
          box('内院横廊屋顶压条',edge,17.581,0,.224,.06,15.46,cap);
        }
      }
      const pavement=coverMat.clone();
      pavement.color.setHex(0xe1e0d5);
      for(const [j,[a,b]] of wells.entries()){
        const x=(a+b)*.5,w=b-a;
        box('小学天井铺地',x,.021,0,w+.021,.092,15.482,plinth);
        surface(a,b,-7.728,7.728,.071,'天井灰色方格铺面',pavement);
        const balA=a+1.206,balB=b-1.206,n=j===2?4:5;
        const width=(balB-balA)/n;
        for(const sign of [-1,1]){
          const z=sign*7.572;
          for(let i=0;i<=n;i++){
            const u=balA+i*width;
            const deep=j===0&&sign===-1?.88:.32;
            box('天井外廊白柱',u,8.54,sign*(7.61-deep*.48),.237,17.03,deep,facade);
          }
          for(let k=0;k<5;k++){
            const y=k*3.4;
            box('小学内院层间横梁',x,y+.08,z,w,.245,.317,facade);
            if(j===0&&sign<0){
              box('内院临树花槽座板',x,y+.039,z+.373,w,.217,.761,facade);
              if(k>0)box('内院临树花槽红栏',x,y+.54,z+.74,w,.862,.176,rail);
            }else{
              box('天井格窗下侧红线',x,y+.904,z+.034*sign,w,.197,.219,rail);
              box('天井窗台压边',x,y+1.024,z,w,.087,.31,cap);
            }
          }
        }
        for(const [s,edge]of [[1,a],[-1,b]]){
          if(j===1&&s===-1)continue;
          for(let k=0;k<5;k++){
            const y=k*3.4;
            box('天井端廊护墙',edge+s*.142,y+.493,0,.29,.975,15.43,facade);
            box('天井端廊深色压边',edge+s*.181,y+1.017,0,.34,.073,15.405,cap);
            for(const z of [-5.82,-2.09,1.948,5.815]){
              finish('端廊窗下阴影',edge+s*.091,y+2.068,z,.132,1.75,3.532,pane);
              finish('端廊竖格',edge+s*.16,y+2.068,z,.077,1.76,.046,aluminium);
            }
          }
          for(const z of [-7.65,-4.01,0,4.016,7.65])box('天井端廊通柱',edge+s*.208,8.558,z,.233,17.004,.255,porcelain);
        }
      }
// 运动会航拍 189 秒逐帧可辨弧栏后靠右一跑升向连廊。中轴梯的方向与此独立。
      // 楼层依两侧走廊，单跑十级、进深、背廊和下层重复部分为估算。
      const neck=10.44,rootX=13.44,radius=2.09,mid=.344;
      const side=(r,x)=>[[x,mid-r],...Array.from({length:49},(_,i)=>{
        const a=i*Math.PI/48;return [neck-r*Math.sin(a),mid-r*Math.cos(a)];
      }),[x,mid+r]];
      const edge=(n,list,y,h,m)=>{
        const geo=new THREE.ExtrudeGeometry(new THREE.Shape(list.map(([a,b])=>new THREE.Vector2(a,-b))),{depth:h,bevelEnabled:false,steps:1});
        geo.rotateX(-Math.PI/2);
        const o=new THREE.Mesh(geo,m);o.name=n;o.position.y=y;g.add(o);return o;
      };
      const arc=(n,r0,r1,x,y,h,m)=>edge(n,side(r0,x).concat(side(r1,x).reverse()),y,h,m);
      const steps=paint(0xceaf90),nose=paint(0x957961),wall=paint(0xe3dbca),door=paint(0x5c4b3f);
      const flight=(x1,x2,z,y,s)=>{
        const a=(x2-x1)/10;
        for(let i=0;i<10;i++){
          const u=x1+(i+.5)*a,h=y+(i+1)*.17;
          box('中井浅色梯级',u,h-.154,z,.3001,.308,1.858,steps).userData.flightTread=true;
          finish('中井磨石止滑边',u-a*.407,h+.001,z,.032,.007,1.818,nose);
        }
        const run=Math.hypot(x2-x1,1.7);
        box('中井梯底斜托',(x1+x2)/2,y+.627,z,run,.141,1.832,facade).rotation.z=Math.atan(1.7/(x2-x1));
        // 侧板沿真实坡度走。向下的余量遮住踏步底部，弧形半平台中间不放柱。
        for(const zz of [mid+s*.083,mid+s*1.977]){
          const outside=Math.abs(zz-mid)>1;
          const shape=new THREE.Shape([new THREE.Vector2(x1,y-.312),new THREE.Vector2(x2,y+1.388),
            new THREE.Vector2(x2,y+2.732),new THREE.Vector2(x1,y+1.032)]);
          const panel=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.153,bevelEnabled:false}),porcelain);
          panel.position.z=zz-.0765;panel.name='中井楼梯侧挡';g.add(panel);
          campusBeam(g,'中井斜扶手',[x1,y+1.048,zz],[x2,y+2.748,zz],.11,cap);
          if(outside)campusBeam(g,'中井梯侧红线',[x1,y+.526,zz+s*.072],[x2,y+2.226,zz+s*.072],.117,rail).userData.noCollision=true;
        }
      };
      const lip=(x1,x2,z,y)=>{
        const w=x2-x1,x=(x1+x2)/2;
        box('中井走廊外挡',x,y+.52,z,w,1.043,.179,porcelain);
        box('中井走廊压顶',x,y+1.061,z,w+.016,.073,.216,cap);
      };
      function fascia(x,z1,z2,y){
        const z=(z1+z2)*.5,d=z2-z1;
        box('中井横廊栏板',x,y+.515,z,.2,1.059,d,porcelain);
        finish('中井横廊红砖',x-.104,y+.53,z,.031,.735,d,rail);
        for(let i=0;i<7;i++)finish('横廊红砖横棱',x-.122,y+.202+i*.103,z,.024,.023,d,red);
        box('中井横廊压边',x,y+1.06,z,.254,.065,d,cap);
      }
      for(let k=0;k<5;k++){
        const y=.067+3.4*k;
        // 走廊由南到北通长，底层保留通往内院的敞口。封闭处仅还原影像能辨认的门窗。
        if(k){
          box('中井通长外廊',16.83,y-.114,0,4.14,.228,15.493,wall);
          box('中井正层梯口',14.11,y-.114,mid,1.351,.228,4.185,wall);
          for(const s of [-1,1])lip(13.44,14.85,mid+s*1.984,y);
          fascia(14.863,-7.704,mid-1.968,y);
          fascia(14.863,mid+1.968,7.704,y);
        }
        for(const z of [-6.312,-2.723,3.196,6.684]){
          finish('圆头两翼内窗',18.793,y+1.871,z,.118,1.66,1.473,pane);
          finish('内窗灰框',18.72,y+2.237,z,.065,.064,1.536,aluminium);
          finish('内窗竖框',18.711,y+1.599,z,.057,1.216,.059,aluminium);
          finish('内窗窗台',18.753,y+1.028,z,.186,.083,1.537,cap);
        }
        for(const z of [-4.561,4.997]){
          box('圆廊内门门套',18.801,y+1.174,z,.137,2.35,1.394,wall);
          box('圆廊内门',18.709,y+1.129,z,.069,2.254,1.234,door);
          finish('内门上气窗',18.669,y+1.819,z,.024,.625,.927,carbon);
          finish('内门横档',18.652,y+1.879,z,.024,.033,.914,door);
          finish('内门把手',18.621,y+.973,z-.47,.082,.04,.163,aluminium);
          finish('中井门边小牌',18.787,y+1.629,z-.931,.135,.417,.292,leaf);
        }
        if(k===4){
          box('顶层封闭梯口',13.517,y+.517,mid-.989,.16,1.051,2.094,porcelain);
          box('顶层梯口压顶',13.517,y+1.065,mid-.989,.23,.078,2.09,cap);
          break;
        }
        const h=y+1.7;
        edge('小学中井圆头廊板',side(radius,neck+.004),h-.217,.217,facade);
        arc('小学中井圆弧栏板',radius-.03,radius-.184,neck+.081,h-.014,1.049,porcelain);
        arc('小学中井外弧红砖',radius-.01,radius-.036,neck+.081,h+.132,.711,rail);
        arc('中井弧形石压顶',radius+.022,radius-.219,neck+.096,h+1.034,.066,cap);
        for(let n=0;n<47;n++){
          const a=(n+1)*Math.PI/48;
          finish('圆弧红砖竖肋',neck-radius*Math.sin(a),h+.478,mid-radius*Math.cos(a),.022,.704,.022,red);
        }
        flight(rootX,neck,mid-.993,y,-1);
        flight(neck,rootX,mid+.993,h,1);
      }
      // 首层靠楼梯的低净高部分收口，通行从敞开侧廊绕到整层落脚台。
      edge('中井梯脚弧座',side(radius,neck+.003),.061,1.496,wall);
      for(let i=1;i<10;i++)box('中井梯脚内侧',rootX-(i+.5)*.3,.059+i*.085,mid-.996,.302,i*.17,2.053,wall);
      for(let i=0;i<10;i++){
        const h=1.53+i*.1698;
        box('中井梯脚矮墙',neck+.15+i*.3,.062+h*.5,mid+1.005,.301,h,2.096,wall);
      }
      box('中井梯脚封边',13.52,.56,mid+1.01,.16,1.001,2.084,porcelain);
      for(const s of [-1,1]){
        const z=mid+s*1.985;
        for(const x of [10.477,13.51,14.862])box('天井圆头细立柱',x,8.48,z,.223,16.96,.214,facade);
        box('横廊端柱',14.863,8.5,7.457*s,.235,17,.229,facade);
      }
      edge('中井圆廊顶板',side(radius,18.887),16.776,.235,flat);
      arc('中井圆廊屋面压边',radius,radius-.153,18.886,17,.262,cap);
      box('中井横廊平屋面',16.826,16.858,0,4.141,.271,15.462,facade);
      for(const [a,b]of [[-7.717,mid-radius],[mid+radius,7.717]]){
        box('横廊白檐',14.862,17.059,(a+b)/2,.204,.592,b-a,porcelain);
        box('横廊压边',14.862,17.38,(a+b)/2,.225,.067,b-a,cap);
        surface(14.761,18.845,a,b,17.014);
      }
      // 航拍西井有一处圆形绿化。树种、冠幅、墙凹深度取示意值。
      box('西井绿化台基',-25.52,.111,-.68,17.93,.142,10.952,bush);
      for(const z of [-6.202,4.838])box('西井白色花坛石',-25.52,.221,z,18.08,.271,.153,cap);
      for(const x of [-34.521,-16.519])box('西井白色花坛短石',x,.221,-.68,.141,.271,11.04,cap);
      const planter=(n,x,y,z,r,h,m)=>{
        const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,40),m);
        o.position.set(x,y,z);o.name=n;g.add(o);return o;
      };
      planter('西井圆台',-23.113,.271,-1.01,3.229,.237,facade);
      planter('西井圆台内绿地',-23.113,.401,-1.01,2.884,.121,leaf);
      planter('西井庭树',-23.113,3.334,-1.01,.154,5.76,timber);
      for(let i=0;i<9;i++){
        const a=2.3*i,o=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),[leaf,bush][i%2]);
        o.name='西井庭树冠';o.userData.noCollision=true;
        o.position.set(-23.113+1.35*Math.sin(a),5.213+Math.cos(i*1.73),-1.01+1.512*Math.cos(a));
        o.scale.set(1.58,1.326,1.499);o.rotation.y=a;g.add(o);
      }
      // 小场白楼后侧的橙色短檐、浅色遮雨板，按 1 号 12–13 秒和反拍中的白带定位。
      const sienna=paint(0xaa503d);
      for(const x of [25.24,31.903,38.313]){
        for(const z of [-6.076,-2.135])box('东井空廊细柱',x,8.51,z,.215,16.975,.216,facade);
        box('短檐下白立柱',x,7.476,2.756,.27,14.909,.29,porcelain);
        box('东井檐下纵梁',x,14.839,.924,.199,.267,4.356,porcelain);
        box('东井短檐脊托',x,15.025,.924,.183,.461,.184,porcelain);
      }
      box('东井内侧檐板',32.23,16.896,-4.42,17.08,.255,5.718,facade);
      for(let k=1;k<=4;k++){
        const y=3.17*k;
        box('东井内廊窄板',32.237,y,-1.776,17.092,.26,10.785,cap);
        box('东井层间横梁',32.237,y-.187,2.755,17.09,.308,.204,facade);
        box('东井廊下横过板',32.237,y+.574,3.484,17.064,.923,.182,facade);
        box('东井低栏灰边',32.237,y+1.044,3.484,17.073,.055,.215,cap);
      }
      for(const sign of [-1,1]){
        box('东井廊口短挑檐',32.233,15.214,.925+1.343*sign,17.058,.16,2.722,sienna).rotation.x=.144*sign;
        box('东井檐口白线',32.233,15.016,.925+2.68*sign,17.081,.17,.138,facade);
      }
      // 屋顶设备及检修水管。原设施所在楼层在近景中看不见，不改动脚下通路。
      const cabin=(x,z,w,d,h)=>{
        box('内院屋面小间',x,17.174+h/2,z,w,h,d,faded);
        box('内院小间顶盖',x,17.189+h,z,w+.166,.134,d+.17,flat);
        finish('屋面小间通风板',x,z>0?18.189:17.956,z-d/2-.016,w*.56,.615,.045,pane);
        for(let i=0;i<6;i++)finish('矮百叶灰片',x,z>0?17.962+.077*i:17.729+.077*i,z-d/2-.062,w*.551,.029,.041,aluminium);
      };
      cabin(-13.192,-10.066,3.12,4.047,1.485);
      cabin(18.8,9.945,3.261,3.636,1.734);
      const pipe=(a,b)=>{campusBeam(g,'天井屋面明管',a,b,.061,aluminium).userData.noCollision=true;};
      for(const z of [7.969,8.285]){
        pipe([-46.451,17.498,z],[41.747,17.498,z]);
        for(let i=0;i<16;i++)finish('屋面管托',-45.635+i*5.73,17.331,z,.104,.302,.119,cap);
      }
      pipe([37.696,17.49,8.285],[37.696,17.49,15.811]);
      pipe([37.696,17.49,15.818],[18.864,17.49,15.818]);
      pipe([18.864,17.49,15.818],[18.864,17.49,10.227]);
      for(const x of [21.887,40.591]){
        for(const z of [9.993,10.355])for(const k of [0,1])pipe([x+.344*k,17.15,z],[x+.344*k,18.61,z]);
        box('屋顶小弯管红帽',x+.14,18.641,10.174,1.358,.107,1.897,red);
      }
    }
    for(const side of [-1,1]){
      const zz=side*(depth/2-4.4);
      const balcony=name==='西侧内院'&&side<0;
      const depthEnd=fieldEnd?len-(balcony?4.2:7.3):len;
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
        const returnFace=frontBox.slice();
        returnFace[5]=shadow;
        segment(axis-6.02,axis+6.02,0,3.36,zz-1.46,zz+4.4,returnFace);
      }
      if(balcony)roundedReturn();
      const head=fieldEnd?depthEnd:len,xc=(head-len)*.5;
      campusBox(g,'回形楼平檐',xc,17.03,zz,head+.5,.28,9.12,roof);
      campusBox(g,'回形楼红褐色檐边',xc,16.74,side*(depth/2+.15),head+.6,.57,.3,coping);
      for(let i=1;i<=5;i++)campusBox(g,'内院浅色遮阳带',xc,i*3.37,side*(depth/2-8.7),head,.25,1.46,white);
    }
    for(let k=0;k<=count;k++){
      const xx=fieldEnd?(spans[k][0]+spans[k][1])/2:(len-7.3)*(k/count-.5);
      const width=fieldEnd?spans[k][1]-spans[k][0]:7.3;
      if(fieldEnd&&k===count){endOfWing();continue;}
      if(fieldEnd&&k===2){
        box('中井横廊背墙',21.28,8.5,0,4.87,17,15.48,white);
        continue;
      }
      const ends=fieldEnd?[white,white,roof,stone,white,white]:[endMat,endMat,roof,stone,white,white];
      campusBox(g,'回形楼横向连廊楼板',xx,8.5,0,width,17,depth-17.52,ends);
      for(let j=0;j<5;j++)campusBox(g,'回形楼梯间白腰线',xx,j*3.4+.18,0,width+.44,.31,depth-17.50,white);
    }
    if(fieldEnd)patios();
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
    wall('图书馆四层主体',-12,7.4,0,31.5,14.8,16.5,[short,white,roofM,white,white,rows]);
    wall('图书馆西翼灰顶',-12,14.91,0,31.71,.25,16.75,roofM);
    wall('图书馆东翼低楼',14.91,5.62,-1.95,22.4,11.24,12.84,[short,white,roofM,white,white,short]);
    wall('图书馆低楼设备平台',14.91,11.29,-1.93,22.66,.19,12.97,roofM);
    wall('图书馆东翼露台上层',7.82,13.01,-2.1,8.34,3.72,12.47,[white,white,roofM,white,white,white]);
    for(const s of [-1,1]){
      wall('图书馆立面白色柱',s*4.26,7.82,8.68,.46,15.64,.64,white);
      campusBeam(g,'图书馆屋面三角挑架',[s*4.26,15.54,8.68],[0,19.42,3.78],.46,white);
      campusBeam(g,'图书馆屋面三角侧梁',[s*4.26,15.54,-.38],[0,19.42,3.78],.46,white);
      wall('图书馆中轴红砖腰线',0,12.55+s*1.82,8.56,8.4,.32,.53,red);
      wall('图书馆楼顶白色栏板',-12,15.23,s*8.04,31.62,.53,.21,white);
    }
    wall('图书馆门头白色托板',0,12.44,8.47,8.53,4.98,.35,white);
    facadePrint(g,'library','图书馆门头原片匾额',0,12.54,8.847,7.54,2.97);
    for(const f of [0,1,2]){
      const y=f*3.42+1.69;
      wall('图书馆正面玻璃窗',0,y,8.39,8.19,3.21,.105,dark);
      for(let j=0;j<=8;j++)wall('图书馆正面铝框',j-4,y,8.49,.058,3.24,.078,white);
      wall('图书馆正面横档',0,y+.53,8.475,8.12,.079,.096,stone);
      wall('图书馆层间边梁',0,y+1.63,8.50,8.18,.25,.72,white);
    }
    wall('图书馆红色门楣',0,3.49,10.231,8.57,.503,.246,red);
    wall('图书馆入门雨檐',0,3.222,9.21,8.72,.22,2.248,white);
    for(const sign of [-1,1])wall('图书馆侧廊米色棚',6.74+sign*1.42,4.23,7.53,3.09,.16,7.17,warm).rotation.z=-sign*.33;
    for(const t of [2.47,6.2,9.57])for(const sign of [-1,1])wall('图书馆侧廊立柱',6.74+sign*2.44,1.97,t,.15,3.94,.15,white);
    for(const dx of [-2,2])for(const dz of [-1.98,1.98])wall('图书馆东侧屋面小亭柱',20.5+dx,12.78,-.7+dz,.31,2.96,.31,white);
    wall('图书馆小亭白檐',20.5,14.27,-.7,5.1,.19,5.1,white);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(3.86,1.84,4),red);
    roof.name='图书馆东侧红瓦四角亭';roof.position.set(20.5,15.21,-.7);roof.rotation.y=Math.PI*.25;g.add(roof);
// 1 号片 41.86、42.97 秒与 8 号片 42.21、44.51 秒。左翼宽窗、右翼窄窗及屋顶平台。
    const iron=paint(0x77817f),pale=paint(0xdcdad1),steel=paint(0x959b95),ink=paint(0x374046);
    const glass=paint(0x516064),dusk=paint(0x3d494d),accent=paint(0x772f32);
    const trim=(...a)=>{const o=wall(...a);o.userData.noCollision=true;return o;};
    function libraryWindow(x,y,z,w,h,n,grille,tint){
      trim('图书馆分组窗洞',x,y,z,w+.15,h+.115,.076,ink);
      trim('图书馆窗片',x,y,z+.042,w,h,.046,tint);
      for(let i=0;i<=n;i++)trim('图书馆钢窗立梃',x+w*(i/n-.5),y,z+.093,.047,h+.06,.052,iron);
      for(const t of [-.5,.196,.5])trim('图书馆钢窗横梃',x,y+t*h,z+.093,w+.075,.047,.064,pale);
      if(grille){
        for(let i=0;i<=n*3;i++)trim('图书馆窗外防护条',x+w*(i/(n*3)-.5),y-h*.148,z+.184,.021,h*.673,.028,steel);
        for(const t of [-.485,-.207,.177])trim('图书馆窗外钢管',x,y+t*h,z+.187,w+.087,.028,.037,steel);
      }
      trim('图书馆浅色窗台',x,y-h*.5-.092,z+.113,w+.266,.121,.359,pale);
    }
    // 保留背面原窗材质。实拍方向用嵌套窗片而不把两层窗线叠在一起。
    for(let i=0;i<4;i++){
      const x=-24.70+i*5.615;
      for(const j of [0,1,2]){
        const y=5.182+j*3.722;
        libraryWindow(x,y,8.269,j===2?5.119:3.701,j===2?2.282:1.723,6,j!==2,j===2?dusk:glass);
      }
      trim('图书馆高窗外侧钢栏',x,12.434,8.69,5.572,.069,.073,iron);
      trim('图书馆高窗下方遮阳带',x,11.394,8.49,5.693,.202,.646,white);
    }
    wall('图书馆空调机位',-6.278,7.119,8.693,1.195,.71,.607,pale);
    for(let i=0;i<7;i++)trim('图书馆外机栅',-6.477+.102*i,7.117,9.006,.056,.525,.041,iron);
    trim('图书馆检修管',-5.479,8.027,8.529,.091,6.56,.084,steel);
    wall('图书馆东翼顶层前墙',15.041,9.542,5.19,22.353,3.406,1.664,white);
    for(let j=0;j<7;j++){
      const x=5.517+3.134*j;
      libraryWindow(x,9.693,6.039,j===0?2.027:1.473,1.948,j===0?4:3,true,j%2?glass:dusk);
      for(const y of [1.897,5.48])libraryWindow(x,y,4.501,2.686,1.876,4,true,j%3?glass:dusk);
    }
    for(let j=0;j<3;j++)trim('图书馆东翼红砖裙',5.959,j*3.755+.682,4.629,4.114,1.296,.075,red);
    trim('图书馆东侧顶层白板梁',15.151,7.855,5.65,22.505,.266,.971,pale);
    wall('图书馆东翼侧栏',25.967,11.633,-1.151,.289,.709,14.451,pale);
    wall('图书馆东翼平台外栏',15.003,11.619,5.92,22.389,.627,.21,white);
    wall('图书馆东翼栏帽',15.003,11.964,5.92,22.553,.106,.267,steel);
    wall('图书馆东翼平台收边',15.157,11.301,5.266,22.653,.176,1.752,roofM);
    wall('图书馆平台花架',4.479,15.088,3.699,.791,.687,9.535,pale);
    for(let k=0;k<2;k++)libraryWindow(6.158+3.562*k,13.379,4.172,3.274,1.892,5,false,dusk);
    // 中央门洞后是透暗的内墙。顶棚外沿向前伸到玻璃外侧。
    wall('图书馆正门左侧瓷墙',-4.121,1.876,8.966,.461,3.864,1.596,red);
    wall('图书馆正门右侧瓷墙',4.104,1.876,8.966,.448,3.864,1.596,red);
    for(const x of [-3.661,3.655]){
      wall('图书馆门框方柱',x,1.727,8.625,.31,3.542,.391,stone);
      wall('图书馆柱外白边',x,1.727,8.853,.105,3.542,.08,white);
    }
    for(const x of [-1.407,-.08,.08,1.407]){
      trim('图书馆入口玻璃竖边',x,1.423,8.578,.057,2.891,.063,steel);
      trim('图书馆推门扶手',x,1.067,8.649,.036,.403,.08,warm);
    }
    trim('图书馆红色上亮窗',0,9.771,8.587,7.828,.676,.094,accent);
    for(let i=0;i<8;i++)trim('图书馆上亮竖框',i*1.013-3.546,9.784,8.652,.053,.734,.058,iron);
    for(const y of [3.524,6.846]){
      trim('图书馆窗前浅色栏板底',0,y+.021,8.804,7.916,.189,.702,white);
      for(let j=0;j<=16;j++)trim('图书馆窗前栏杆',j*.465-3.72,y+.583,9.089,.035,1.02,.035,iron);
      for(const t of [.111,.518,1.098])trim('图书馆窗前横栏',0,y+t,9.089,7.574,.051,.057,steel);
    }
    // 图书馆匾额背板、上檐及穿过三角架的细拉杆。
    for(let j=0;j<17;j++)trim('图书馆门头红色分层',0,10.731+j*.221,8.716,7.964,.217,.139,red);
    trim('图书馆三角额顶横杆',0,15.56,8.543,8.566,.329,.527,pale);
    wall('图书馆挑架金属竖撑',0,17.293,3.77,.071,4.246,.075,steel);
    for(const s of [-1,1])campusBeam(g,'图书馆白架横撑',[s*4.25,15.544,-.38],[s*4.25,15.544,8.7],.219,white);
    // 画面右侧为草灰色双坡棚、露台和砖红小亭。棚下留出整条横向通道。
    wall('图书馆侧厅低檐平台',13.386,3.557,7.477,7.94,.334,6.107,white);
    wall('图书馆侧厅红檐带',13.384,3.581,10.567,7.986,.587,.291,red);
    for(const x of [9.756,16.932])wall('图书馆侧厅细柱',x,1.704,10.071,.226,3.508,.238,pale);
    const lamp=paint(0xa18669);
    for(const x of [5.047,6.742,8.441]){
      const y=x<6||x>8?3.84:4.227;
      trim('图书馆侧棚头铜色饰框',x,y,11.22,.761,.566,.094,brown);
      trim('侧棚头浅色内格',x,y,11.279,.595,.424,.04,lamp);
      for(let i=0;i<4;i++)trim('棚檐铜格',x-.216+.144*i,y,11.324,.025,.38,.024,brown);
    }
    for(const s of [-1,1]){
      campusBeam(g,'图书馆侧廊前挑白边',[6.74,4.732,11.197],[6.74+s*2.896,3.751,11.197],.126,white);
      for(let i=0;i<10;i++)campusBeam(g,'图书馆侧棚压条',[6.74,4.791,4.289+i*.746],[6.74+s*2.83,3.817,4.289+i*.746],.051,pale);
    }
    // 屋顶深色区域在两帧中轮廓不规则。只表现边线和深色平面，不推定水深或用途。
    const outline=new THREE.Shape();
    outline.moveTo(-3.511,-1.813);
    outline.bezierCurveTo(-3.791,-3.114,-.974,-2.29,1.383,-2.456);
    outline.bezierCurveTo(3.914,-2.71,3.974,-.317,3.676,1.654);
    outline.bezierCurveTo(1.942,3.097,-2.97,1.647,-3.394,.918);
    outline.closePath();
    for(const k of [0,1]){
      const bed=new THREE.Mesh(new THREE.ShapeGeometry(outline,40),k?ink:red);
      bed.name=k?'图书馆低屋面深色区域':'低屋面不规则砖边';
      bed.position.set(14.87,11.434+.016*k,-.639);bed.rotation.x=-Math.PI/2;bed.scale.setScalar(k?.947:1.033);g.add(bed);
    }
    for(const s of [-1,1]){
      wall('低屋面小亭矮座',20.5,11.722,-.7+s*1.993,4.218,.658,.29,white);
      campusBeam(g,'小亭屋脊瓦',[20.5,16.104,-.70],[20.5+2.629*s,14.372,-3.296],.107,red);
      campusBeam(g,'小亭屋脊瓦',[20.5,16.104,-.70],[20.5+2.629*s,14.372,1.896],.107,red);
    }
    batchStaticBoxes(g);
  }
// 1 号片 43.75–46.49 秒、8 号片 49.76 秒和 16 号片 19.23 秒。
  // 临路白楼、彩阶和两侧围网使用同一套场心坐标。没有为屋顶红道推定看不见的楼梯。
  {
    const A=PRIMARY_APPROACH,F=A.smallPitch;
    const makeBlock=(name,x,z)=>{
      const g=blockAt(name,...F.point(x,z),7.3);
      g.position.y=CAMPUS_PLAN.primary.paving;return g;
    };
    const tile=paint(0xeae7dc),cream=paint(0xdedccb),oxide=paint(0x93423d);
    const iron=paint(0x244e44),shade=paint(0x384143),ink=paint(0x566666),pewter=paint(0x818986);
    const concrete=paint(0xada995),dark=paint(0x283038);
    const color=[0xb42143,0x2789bf,0x2aa58a,0xefae36].map(paint);
    const trim=(q,n,x,y,z,w,h,d,m)=>{
      const o=campusBox(q,n,x,y,z,w,h,d,m);o.userData.noCollision=true;return o;
    };
    const screened=(c,f)=>{
      const map=makeTex(256,256,(b,w,h)=>{
        b.clearRect(0,0,w,h);b.fillStyle='#ffffff';
        for(let i=0;i<16;i++){
          b.fillRect(i*16,0,f,h);b.fillRect(0,i*16,w,f);
        }
      });
      map.wrapS=map.wrapT=THREE.RepeatWrapping;
      const m=new THREE.MeshLambertMaterial({map,color:c,side:THREE.DoubleSide,transparent:true,opacity:.79,depthWrite:false});
      m.userData.campusSurfaceHint='metal';return m;
    };
    const grill=screened(0x1d4436,.86),netting=screened(0xedece1,.71);
    function net(g,name,x,y,z,w,h,yaw,m,pitch=.102){
      const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/(16*pitch),uv.getY(i)*h/(16*pitch));
      const s=new THREE.Mesh(geo,m);s.position.set(x,y,z);s.rotation.y=yaw;
      s.name=name;s.userData.noSupport=true;g.add(s);return s;
    }
    const g=makeBlock('西北条纹小球场',0,0);
    const B=(...a)=>campusBox(g,...a),T=(...a)=>trim(g,...a);
    const turf=makeRecipe(1344,2240,(ctx,w,h)=>{
      ctx.fillStyle='#173820';ctx.fillRect(0,0,w,h);
      ctx.save();ctx.translate(w/2,h/2);ctx.scale(w/28.5,h/47);
      // 深浅交错草带共十二条。两对黄色弧线不附加虚构的篮板。
      for(let i=0;i<12;i++){
        const x=-14.26,z=-23.5+47*i/12,top=i%2?'#418f2d':'#1e5728',bottom=i%2?'#479431':'#1a5629';
        const d=ctx.createLinearGradient(x,z,14.25,z+3.92);
        d.addColorStop(0,top);d.addColorStop(.46,bottom);d.addColorStop(1,top);
        ctx.fillStyle=d;ctx.fillRect(x,z,28.53,47/12+.026);
      }
      ctx.strokeStyle='#f6f3dc';ctx.lineWidth=.095;
      ctx.strokeRect(-12.72,-21.75,25.44,43.5);
      const arc=(x,z,r,a,b)=>{ctx.beginPath();ctx.arc(x,z,r,a,b);ctx.stroke();};
      arc(0,0,3.492,0,Math.PI*2);
      ctx.beginPath();ctx.moveTo(-12.72,0);ctx.lineTo(12.72,0);ctx.stroke();
      for(const s of [-1,1]){
        ctx.strokeRect(-7.58,s*21.75,15.16,-s*5.86);
        ctx.strokeRect(-3.175,s*21.75,6.35,-s*2.21);
        arc(0,s*17.12,2.735,s>0?Math.PI+.46:.46,s>0?2*Math.PI-.46:Math.PI-.46);
        arc(0,s*17.12,.058,0,2*Math.PI);
        for(const a of [-1,1]){
          const start=s>0?(a>0?Math.PI:1.5*Math.PI):(a>0?.5*Math.PI:0);
          arc(a*12.72,s*21.75,.467,start,start+Math.PI/2);
        }
      }
      ctx.strokeStyle='#e5d53c';ctx.lineWidth=.141;
      for(const z of [-11.15,11.15])for(const s of [-1,1]){
        const a=s>0?Math.PI*.5:-Math.PI*.5;
        arc(12.59*s,z,6.915,a,a+Math.PI);
      }
      ctx.restore();
      let seed=7283;
      for(let z=0;z<h;z+=64){
        const pix=ctx.getImageData(0,z,w,Math.min(64,h-z)),texels=pix.data;
        for(let i=0;i<texels.length;i+=4){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const fleck=((seed>>>24)-128)*.119;
          texels[i]+=fleck;texels[i+1]+=fleck;texels[i+2]+=fleck*.89;
        }
        ctx.putImageData(pix,0,z);
      }
    });
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(28.5,47),new THREE.MeshLambertMaterial({map:turf}));
    mesh.name='西北小足球场';mesh.rotation.x=-Math.PI/2;mesh.position.y=F.grass;g.add(mesh);
    B('条纹小场草毯基层',0,-.094,0,28.49,2*(.092+F.grass),46.995,iron);
    for(const s of [-1,1]){
      const z=s*21.80;
      for(const x of [-2.46,2.46]){
        B('西北小场门柱',x,1.084,z,.082,2.143,.082,white);
        B('小球门底脚',x,.124,z+.751*s,.066,.079,1.532,white);
        B('小球门顶回折',x,2.124,z+.282*s,.068,.066,.581,white);
        campusBeam(g,'球门倾斜后撑',[x,2.124,z+.543*s],[x,.123,z+1.5*s],.064,white);
      }
      B('西北小场横梁',0,2.135,z,5.03,.086,.086,white);
      B('小球门后横管',0,.117,z+1.49*s,4.962,.069,.057,white);
      const mesh=net(g,'小足球门拦网',0,1.113,z+1.022*s,4.85,2.174,0,netting,.123);
      mesh.rotation.x=-s*.448;
    }
// 10 号片 8.67 秒、8 号片 49.76 秒为两个方向的围网。入口位置在树和门板间估定。
    // 围网和框杆使用同一条开口边线，禁止越过栏网，也不在球员通过的高度叠第二道透明墙。
    const netH=4.29;
    for(const s of [-1,1]){
      const x=s*14.24,[a,b]=s<0?F.outlet:F.stairGate;
      for(const [p,q] of [[-23.5,a],[b,23.5]]){
        const n=Math.ceil((q-p)/3.8);
        for(let j=0;j<=n;j++)B('小场围网立杆',x,netH/2,p+(q-p)*j/n,.081,netH,.081,iron);
        for(const y of [.157,2.18])B('小场围网横杆',x,y,(p+q)/2,.057,.055,q-p,iron);
        net(g,'条纹球场长边铁网',x,netH/2+.03,(p+q)/2,q-p,netH-.06,Math.PI/2,grill);
      }
      B('小场围网通顶横杆',x,netH,0,.073,.076,47,iron);
      B('小场铁网门框',x,2.581,(a+b)/2,.098,.096,b-a,iron);
      net(g,'小场门梁上方铁网',x,(2.58+netH)/2,(a+b)/2,b-a,netH-2.58,Math.PI/2,grill);
      const z=s*23.5;
      for(let j=1;j<8;j++)B('球网端柱',-14.24+j*3.56,netH/2,z,.074,netH,.074,iron);
      for(const y of [.135,2.43,netH])B('小场端部护边',0,y,z,28.49,.072,.073,iron);
      net(g,'条纹球场端部拦网',0,netH/2+.034,z,28.49,netH-.07,0,grill);
      // 边线中部的两只小门框，前方不插立柱。
      const u=s*12.97;
      for(const v of [-.833,.833]){
        B('条纹球场训练门侧杆',u,.641,v,.049,1.111,.05,tile);
        campusBeam(g,'训练门边撑',[u,1.161,v],[u+s*.842,.134,v],.04,tile);
        B('训练门地脚',u+s*.431,.109,v,.885,.046,.052,tile);
      }
      B('条纹球场训练门上杆',u,1.191,0,.046,.046,1.708,tile);
    }
    for(let k=0;k<4;k++)T('西网小挂板',-14.306,2.862,2.38+k*3.813,.046,.949,1.24,k%2?cream:white);
    for(let k=0;k<2;k++)T('围网门外长横牌',-14.303,3.129,-6.24+4.975*k,.051,1.69,4.845,tile);
    // 16 号片 19.23 秒。背向球场的体育馆下沿是低窗、立带和连续砖台。
    B('球门后贴砖裙墙',2.62,2.637,29.321,35.77,5.409,1.472,cream);
    const leaf=[paint(0x395b32),paint(0x436336)];
    for(let k=-2;k<3;k++){
      const x=1.379+k*6.79;
      T('西北球门对面下窗',x,2.181,28.537,5.79,1.731,.142,shade);
      T('球门外侧高窗',x,4.379,28.533,6.091,1.493,.149,ink);
      for(let i=-4;i<=4;i++)T('球门后窗钢条',x+i*.614,2.177,28.451,.063,1.747,.069,pewter);
      B('条纹球场端部矮花台',x,.394,27.972,5.034,.787,1.213,oxide);
      T('端部花台压顶',x,.81,27.952,5.149,.093,1.31,stone);
      T('端部矮灌木',x,1.092,28.019,4.586,.5,.923,leaf[k&1]);
    }
    T('球门上沿连续挑板',2.62,5.359,28.36,35.9,.271,1.692,stone);
    // 蓝色和铁锈红两段低檐。低墙彩绘只重现可辨的连续色块。
    const redTin=paint(0x914836),skyTin=paint(0x74acc6);
    B('北场浅色端墙',-5.36,2.286,-26.924,18.4,4.76,3.796,white);
    B('北场背靠横向校舍',1.16,2.373,-33.22,41.19,5.154,8.9,[tile,tile,roof,stone,ink,ink]);
    B('北场蓝棚后深色门窗',11.441,1.956,-28.742,15.54,4.073,.189,dark);
    for(let i=0;i<=4;i++)B('北场蓝檐立柱',4.118+3.581*i,2.226,-25.085,.157,4.579,.162,iron);
    for(const [x,w,m]of [[-5.37,18.685,redTin],[11.62,15.305,skyTin]]){
      B('球场北侧彩钢瓦',x,4.7,-26.701,w,.205,5.342,m).rotation.x=.085;
      for(let j=0;j<w;j+=.674)T('球场北檐凸筋',x-w*.5+j,4.822,-26.69,.064,.077,5.341,cream).rotation.x=.085;
    }
    const paintBand=makeTex(1024,96,(ctx,w,h)=>{
      ctx.fillStyle='#338dcc';ctx.fillRect(0,0,w,h);
      const stripes=['#ffb32f','#e34150','#57b64f','#1a68bd','#ffed34'];
      for(let i=0;i<28;i++){
        ctx.fillStyle=stripes[(i*3+1)%5];ctx.fillRect(i*39,0,39,h);
        ctx.fillStyle=stripes[i%5];ctx.beginPath();ctx.moveTo(i*39,h);
        ctx.lineTo((i+1)*39,0);ctx.lineTo((i+1)*39,h);ctx.closePath();ctx.fill();
      }
    });
    const band=new THREE.Mesh(new THREE.PlaneGeometry(18.29,1.27),new THREE.MeshLambertMaterial({map:paintBand}));
    band.position.set(-5.35,.706,-24.984);band.name='球门对面三角形彩墙';band.userData.noCollision=true;g.add(band);
    for(let i=0;i<=8;i++)T('北侧墙面竖缝',-14.43+i*2.267,2.92,-24.971,.046,3.204,.058,pewter);
    // 8、10 号片能看到北侧后排楼廊。下方遮挡区域用墙面收口。
    const banded=new THREE.MeshLambertMaterial({map:campusWindows(5,12)});
    B('条纹球场背后横楼',.09,9.507,-38.57,46.98,19.054,8.884,[banded,banded,roof,stone,banded,white]);
    B('条纹球场背后砖红梯间',-19.76,9.643,-33.508,3.94,19.383,2.074,oxide);
    for(let j=1;j<5;j++){
      const y=3.834*j;
      B('北侧后排红砖栏板',.16,y+.414,-32.25,36.82,1.055,.21,oxide);
      B('后排白色层间挑板',.16,y-.086,-33.18,36.91,.226,2.418,tile);
      T('后排栏板压顶',.16,y+.981,-32.235,36.82,.085,.311,white);
    }
    B('北侧临场后楼挑檐',.16,18.828,-33.18,36.98,.98,2.41,tile);
    B('北场低楼窗口',8.68,5.73,-30.64,18.74,2.093,5.65,ink);
    B('北场低楼红顶',8.672,6.799,-30.54,19.045,.294,6.079,redTin);
    B('北场低楼白檐',8.672,6.603,-27.58,19.065,.343,.154,tile);
    for(let j=0;j<13;j++)T('低楼亮窗框',-.496+j*1.521,5.6,-27.765,.088,1.95,.123,white);
    batchStaticBoxes(g);
// 球场台阶通向临路楼的架空门廊。16 号片 19.23、20.75 秒可见成对色带，
    // 结合 1 号片 46.2 秒的梯口比例。最下两道、踢面高度和门后进深为估计。
    const b=makeBlock('西北临路楼与屋顶小跑道',0,0);
    const box=(...a)=>campusBox(b,...a),trimBox=(...a)=>trim(b,...a);
    const {start,step,rise,steps,axis,width}=F.stair;
    const end=start+steps*step,top=rise*steps;
    const shades=[color[3],color[2],color[1],color[0]];
    for(let i=0;i<steps;i++){
      const u=start+(i+.5)*step,h=(i+1)*rise;
      box('临场彩梯石踏面',u,(h-.09)/2,axis,step+.001,h+.09,width,stone).userData.flightTread=true;
      trimBox('临场彩梯踢面',u-.5*step-.006,h-.5*rise,axis,.014,rise-.012,width-.015,shades[Math.floor(i/2)%4]);
      if(i%4<2)trimBox('彩色梯右侧琴键',u-.5*step-.015,h-.5*rise,axis+width*.279,.018,rise-.022,1.228,dark);
    }
    box('临路楼梯口进深平台',(end+26.67)/2,(top-.09)/2,axis,26.67-end+.003,top+.09,width+.42,stone).userData.flightTread=true;
    const landingY=top+2.992;
    for(const s of [-1,1]){
      const z=axis+s*(width+.175)/2;
      const shape=new THREE.Shape([[start-.118,-.07],[end+.22,-.07],[end+.22,top+1.061],[start-.118,1.005]].map(([x,y])=>new THREE.Vector2(x,y)));
      const flank=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:false,steps:1}),white);
      flank.position.z=z-.09;flank.name='彩阶两边浅砖墙';b.add(flank);
      campusBeam(b,'彩梯墙头防滑沿',[start-.116,1.019,z],[end+.242,top+1.068,z],.117,pewter);
      box('彩梯平台边墙',23.107,top+.176,z,6.91,1.757,.207,cream);
      box('彩阶门廊方柱',end+.54,(top+landingY)/2,z,.536,landingY-top+.186,.373,cream);
    }
    box('临场彩梯门楣',end+.42,landingY-.123,axis,.62,.441,width+.79,cream);
    box('彩阶后墙暗门',26.35,top+1.402,axis,.204,2.95,width,shade);
    for(let j=0;j<=6;j++)box('彩色梯后窗分格',26.22,top+1.402,axis+width*(j/6-.5),.067,2.86,.054,pewter);
    box('彩色梯后窗横档',26.236,top+2.149,axis,.065,.082,width,cream);
    const shadowRoof=paint(0x777774);
    for(const i of [1,2]){
      box('临场楼门灯',end+1.94*i,landingY-.189,axis,.404,.078,1.28,white);
      box('临场廊顶浅梁',end+2.01*i+.54,landingY-.169,axis,.248,.239,width+.5,shadowRoof);
    }
    box('彩阶廊后楼体',35.09,2.914,-1.232,17.12,5.937,45.646,ink);
    const north=-24.05,south=21.68;
    const u=31.81,len=south-north,cz=(north+south)/2;
    const siding=new THREE.MeshLambertMaterial({map:campusWindows(4,9)});
    const sideface=new THREE.MeshLambertMaterial({map:campusWindows(4,6)});
    box('临路楼五层楼体',u,10.709,cz,23.18,9.882,len,[siding,white,roof,stone,sideface,sideface]);
    for(const [a,p]of [[north,axis-width*.5-.138],[axis+width*.5+.138,south]]){
      const depth=p-a,Z=(a+p)/2;
      box('彩梯两侧校舍底层',23.676,2.877,Z,6.833,5.87,depth,white);
      box('临场首层砖墙基脚',20.138,.438,Z,.28,.924,depth,cream);
      const count=Math.max(1,Math.round(depth/4.321));
      for(let i=0;i<count;i++){
        const z=a+depth/count*(i+.5),d=depth/count-.371;
        for(const [y,h]of [[1.878,1.779],[4.528,1.72]]){
          trimBox('条纹场边上下窗带',20.225,y,z,.134,h,d,shade);
          for(let k=0;k<=6;k++)trimBox('条纹场边细窗框',20.118,y,z-d/2+k*d/6,.066,h+.032,.046,pewter);
          trimBox('树后首层横档',20.103,y+.354,z,.071,.058,d,cream);
        }
        trimBox('条纹场边瓷片画底色',19.959,.54,z,.102,.775,d+.29,[tile,ink,cream][i%3]);
        for(let k=0;k<=5;k++){
          const y=.53+.072*Math.sin(k*1.28);
          trimBox('条纹场边斜方彩砖',19.893,y,z-d*.435+k*d*.172,.063,.412,.423,color[(i+k)%4]).rotation.x=.765;
        }
      }
    }
    // 天台下方一层是开敞外廊。三层窄红线、窗带和两组百叶按正视画面定位。
    for(let j=0;j<3;j++){
      const h=5.801+j*3.298;
      box('临路楼红色瓷砖腰线',20.118,h,cz,.281,.295,len+.131,oxide);
      for(let i=0;i<4;i++){
        const z=-18.35+i*11.421;
        for(const s of [-1,1]){
          const m=z+s*2.339,glass=((i+j)%2===1?shade:ink);
          trimBox('临路楼教室深色窗',20.121,h+1.993,m,.208,1.924,4.317,glass);
          for(let k=0;k<6;k++)trimBox('临路楼银灰竖框',19.978,h+1.993,m-2.15+k*.86,.071,1.99,.047,cream);
          for(const dh of [1.021,2.35,2.976])trimBox('临路楼银灰横档',19.966,h+dh,m,.073,.053,4.344,cream);
        }
        if(i===3)continue;
        for(const s of [-1,1]){
          const mid=z+5.706+s*.456;
          trimBox('临路楼通风小百叶',20.162,h+2.353,mid,.111,.616,.706,pewter);
          for(let k=0;k<5;k++)trimBox('临路楼百叶横片',20.073,h+2.088+k*.133,mid,.105,.058,.722,cream);
          trimBox('临路楼方孔',20.121,h+1.531,mid,.149,.234,.236,dark);
        }
      }
    }
    for(const z of [-18.91,-11.85,2.26,6.8]){
      box('树后外机白壳',19.89,3.185,z,.595,.667,.961,cream);
      trimBox('树后外机圆扇',19.579,3.19,z-.095,.056,.537,.563,pewter);
    }
    box('屋顶跑道下退进白楼',33.69,17.06,cz,19.416,3.14,len,[sideface,shade,roof,stone,white,white]);
    box('屋顶红道下方廊板',u,15.582,cz,23.364,.234,len,tile);
    box('屋顶红道下方长栏板',20.027,15.794,cz,.448,1.187,len,white);
    box('屋顶走廊赭红线',19.781,15.357,cz,.099,.194,len+.057,oxide);
    const height=18.866;
    box('小跑道屋面板',u,height-.217,cz,23.911,.411,len+.296,cream);
    trimBox('上层外廊暗顶',21.94,height-.452,cz,4.076,.066,len,shade);
    for(let i=0;i<8;i++)trimBox('上层外廊暗横梁',21.91,height-.603,cz+(i-3.5)*len/8,4.137,.37,.286,ink);
    box('临路红道下挑檐',19.85,height-.187,cz,.442,.337,len+.389,oxide);
    for(let j=0;j<=8;j++)box('临路楼上廊口白色柱',20.038,17.478,north+.22+(len-.44)*j/8,.377,2.231,.296,white);
    for(let j=0;j<12;j++)trimBox('临路楼上廊后窗',23.966,17.052,north+1.836+j*len/12,.118,2.32,2.794,ink);
    const track=makeRecipe(768,1536,(c,w,h)=>{
      c.translate(w/2,h/2);c.scale(w/23.52,h/45.68);
      c.fillStyle='#ae4042';c.fillRect(-12,-23,24,46);
      c.strokeStyle='#e9c3a8';c.lineWidth=.071;
      for(let r=6.4;r<11;r+=1.08){
        c.beginPath();c.moveTo(-r,-10);c.arc(0,-10,r,Math.PI,2*Math.PI);
        c.lineTo(r,10);c.arc(0,10,r,0,Math.PI);c.closePath();c.stroke();
      }
      c.strokeRect(-6.12,-11.45,12.24,22.9);
      c.beginPath();c.arc(0,0,1.56,0,Math.PI*2);c.stroke();
      c.beginPath();c.moveTo(-6.1,0);c.lineTo(6.1,0);c.stroke();
      for(const s of [-1,1]){
        c.strokeRect(-2.2,s*11.4,4.4,-s*4.4);
        c.beginPath();c.arc(0,7*s,1.953,0,2*Math.PI);c.stroke();
      }
      c.lineWidth=.053;
      for(let i=0;i<5;i++){
        c.beginPath();c.moveTo(6.4+i,-10+.092*i);c.lineTo(7.387+i,-10+.092*i);c.stroke();
      }
    });
    const surface=new THREE.Mesh(new THREE.PlaneGeometry(23.52,len),new THREE.MeshLambertMaterial({map:track}));
    surface.rotation.x=-Math.PI/2;surface.position.set(u,height,cz);surface.name='西北屋顶红色环形跑道';b.add(surface);
    for(const s of [-1,1]){
      const xx=u+s*11.793,z=cz+s*len/2;
      for(let j=0;j<17;j++)box('小跑道长边立杆',xx,height+1.234,north+len*j/16,.263,2.51,.24,white);
      for(let j=1;j<=7;j++)box('小跑道端部立杆',u-11.792+j*2.948,height+1.234,z,.214,2.51,.249,white);
      for(const [dy,h] of [[.232,.512],[2.399,.172]]){
        box('小跑道围网压梁',xx,height+dy,cz,.267,h,len+.216,white);
        box('小跑道端部压梁',u,height+dy,z,23.683,h,.258,white);
      }
      net(b,'楼顶红道长边网',xx,height+1.342,cz,len,2.023,Math.PI/2,grill,.134);
      net(b,'楼顶红道端网',u,height+1.342,z,23.52,2.023,0,grill,.134);
    }
    batchStaticBoxes(b);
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
    // -20 和 2 两处旧街坊落在小学部西翼和天井内。后续街景的序号保持不变。
    if(z===-20||z===2){i++;continue;}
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
