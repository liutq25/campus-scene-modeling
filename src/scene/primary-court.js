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
  const H=(label,p,q,d,mat=steel)=>campusBeam(g,label,p,q,d,mat);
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
  const {roadN,roadS}=C;
  // 14 号 12.467 秒从两口的踏边读到 9 个主要高差。18 号从另一侧看，
  // 最低一级和临场柱脚几乎齐平。楼梯嵌在侧路下方，不向场地内伸出两米多。
  // 在斜交的路面上给两个梯口分别退让，不用隐藏贴面遮住原平板。
  const {mouths,entryTop,cutouts}=C,rises=9,tread=.300;
  const streetPlan=[[edge,roadN],[outer(roadN),roadN],[outer(roadS),roadS],[edge,roadS]];
  for(const [a,b] of mouths.slice().reverse())
    streetPlan.push([edge,b+.126],[entryTop-tread,b+.126],[entryTop-tread,b],
      [entryTop,b],[entryTop,a],[entryTop-tread,a],[entryTop-tread,a-.126],[edge,a-.126]);
  slab('夹层与小学部跑道侧路',streetPlan,street,.26,gray);
  // 梁和对面两根方柱不动。西廊整跨可穿行，下场地板与门外横向通路没有坎。
  const {apron,gradeEnd}=C;
  wall('夹层西口通坪',apron,xmin,lower-.31,lower,north,south,gray);
  // 18.mp4 10.23 s 左缘可见后退的廊柱和较低的灰梁，柱间透光。
  // 横廊落在球场以外，柱距按相邻方柱的两跨估算，柱脚避开正对的通行带。
  const westRow=apron+4.38;
  wall('西口横廊顶板',apron,westRow+.17,-.25,-.022,north,south,gray);
  for(const u of [westRow,apron+.22]){
    wall('西口透空廊横梁',u-.175,u+.175,-1.478,-.25,north,south,porcelain);
    for(const z of [-15.5,-9.30,-3.10,3.10,9.30,15.50])
      post('西口横廊方柱',u,z,.404,.414,lower,-1.471,tile);
  }
  for(const z of [-15.5,-9.30,-3.10,3.10,9.30,15.50])
    wall('西口横廊侧撑',apron,westRow,-1.135,-.25,z-.14,z+.14,white);
  // 仅把场地边界接回原地表。场外过渡是估计，不作为实拍道路或新入口。
  {
    const rimY=-.02;
    // 西口之外没有实测断面。按相邻地形做缓起、缓收，侧带顺接，不在正面另设墙或高坎。
    const height=t=>lower+(rimY-lower)*(t*t*(3-2*t));
    const toe=t=>apron+(gradeEnd-apron)*t;
    const groundMap=makeRecipe(1024,1024,(ctx,w,h)=>{
      ctx.fillStyle='#adb0a9';ctx.fillRect(0,0,w,h);
      for(let i=0;i<16;i++)for(let j=0;j<24;j++){
        const c=154+Math.round(8*Math.sin(i*371+j*54));
        ctx.fillStyle='rgb('+c+','+(c+3)+','+c+')';
        ctx.fillRect(64*i,j*h/24,64,h/24);
      }
      ctx.fillStyle='rgba(52,59,61,.28)';
      for(let i=0;i<16;i++)ctx.fillRect(64*i,0,1.5,h);
      for(let j=0;j<24;j++)ctx.fillRect(0,h*j/24,w,1.1);
      for(const z of [0,h-96]){
        ctx.fillStyle='#6f835b';ctx.fillRect(0,z,w,96);
        ctx.fillStyle='#8e916e';ctx.fillRect(0,z?z:z+92,w,4);
        for(let j=0;j<6690;j++){
          ctx.fillStyle=j%2?'rgba(44,68,41,.4)':'rgba(174,185,97,.28)';
          ctx.fillRect((j*337)%1024,z+4+Math.round(43+43*Math.sin(j*4.71)),2,2);
        }
      }
    });
    const a=new THREE.BufferGeometry(),p=[],uv=[],idx=[],n=22;
    for(let i=0;i<=n;i++){
      const t=i/n;
      for(const z of [north,south])p.push(toe(t),height(t),z);
      uv.push(t,0,t,1);
      if(i){const k=2*i;idx.push(k-2,k,k+1,k-2,k+1,k-1);}
    }
    a.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    a.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    a.setIndex(idx);a.computeVertexNormals();
    const skin=new THREE.Mesh(a,new THREE.MeshLambertMaterial({map:groundMap,side:THREE.DoubleSide}));
    skin.name='西口场外地形顺接';g.add(skin);
    for(const z of [north+.08,south-.08]){
      wall('西口横廊侧向收边',apron,xmin,lower-.31,rimY,z-.08,z+.08,gray);
      const f=new THREE.BufferGeometry(),ring=[];
      for(let i=1;i<=n;i++){
        const lo=toe((i-1)/n),hi=toe(i/n),v=height(i/n),u=height((i-1)/n);
        ring.push(vec(lo,u,z),vec(hi,v,z),vec(lo,rimY,z));
        if(i<n)ring.push(vec(hi,v,z),vec(hi,rimY,z),vec(lo,rimY,z));
      }
      f.setFromPoints(ring);f.computeVertexNormals();
      const tip=new THREE.Mesh(f,new THREE.MeshLambertMaterial({color:0xa7a497,side:THREE.DoubleSide}));
      tip.name='西口两边地形收边';g.add(tip);
    }
  }
  const {niches}=C;
  for(const v of [north+.11,south-.11]){
    if(v>0)wall('夹层两侧挡墙',xmin,edge,lower-.33,.06,v-.11,v+.11,porcelain);
    else{
      const head=lower+2.575;
      wall('下场北侧高窗墙',xmin,edge,head,.06,v-.11,v+.11,porcelain);
      let x=xmin;
      for(const [l,r]of niches){
        wall('下场北侧门间墙',x,l,lower-.33,head,v-.11,v+.11,porcelain);
        x=r;
      }
      wall('下场北侧门间墙',x,edge,lower-.33,head,v-.11,v+.11,porcelain);
    }
    const h=v<0?roadN+.11:roadS-.11;
    wall('小场侧路外端挡墙',edge,outer(h)-.002,street-.30,.08,h-.11,h+.11,gray);
    wall('夹层廊端基础收边',edge-.02,edge+.192,street-.27,.05,v,h,gray);
    for(const y of [.56,1.12]){
      B('廊端场外护管',(edge+outer(h))/2,y,h,outer(h)-edge,.054,.054,steel);
      B('廊端回转护管',edge+.065,y,(v+h)/2,.054,.054,Math.abs(h-v),steel);
    }
    for(const r of [edge+.065,outer(h)-.064])post('廊角护栏支柱',r,h,.055,.055,.04,1.14,steel);
    for(const y of [.57,1.12])
      B('挡墙顶护管',(xmin+edge)*.5,y,v,edge-xmin,.059,.054,steel);
    for(let k=xmin;k<edge;k+=2.72)post('场边护栏支柱',k,v,.059,.059,0,1.14,steel);
  }
  // 圆柱和周圈方柱在不同的轴线上。中排间距按 14 与 18 号相反方向的篮板和柱脚估计。
  const axes=[-18,-9,0,9,18],posts=[-15.5,-12.4,-9.3,-6.2,-3.1,0,3.1,6.2,9.3,12.4,15.5];
  const columnTop=upper-.45;
  // 临跑道的柱脚和半墙位于外廊下，内脸只收到开口的散射光。
  const sheltered=paint(0xd5d0c6,'tile');
  sheltered.userData.windBounce='primaryJamb';
  const roundMat=paint(0xe4e3dd,'paint');
  const circle=new THREE.CylinderGeometry(.392,.4,columnTop-lower,28);
  for(const u of axes){
    const o=new THREE.Mesh(circle,roundMat);
    o.name='下场承重圆柱';o.position.set(u,(lower+columnTop)/2,0);g.add(o);
  }
  for(const u of [-27,...axes,edge-.09]){
    if(u!==edge-.09)for(const v of [-15.5,15.5])post('下场端线方柱',u,v,.47,.50,lower-.02,columnTop);
    // 最东侧梁柱外脸收齐上场边界，梁顶纳入板内而不外露成一级窄坎。
    wall('夹层横向承重梁',u-.225,Math.min(u+.225,edge),upper-1.27,columnTop,-15.74,15.74,tile).userData.noSupport=true;
  }
  for(const v of posts){
    post('夹层临跑道小砖方柱',edge-.21,v,.42,.424,lower-.03,columnTop,sheltered).userData.noSupport=true;
    const major=Math.abs(v)>14||v===0;
    const down=major?1.31:.90;
    wall(major?'下场纵向主梁':'下场小横肋',xmin,edge,upper-down,columnTop,v-(major?.24:.132),v+(major?.24:.132),white);
  }
  for(let i=-5;i<6;i+=2){
    const u=i*4.5;
    wall('下场井格次梁',u-.106,u+.106,upper-.86,columnTop,-15.74,15.74,tile);
  }
  for(const v of [-7.75,7.75])post('下场尽端柱',xmin+.42,v,.48,.48,lower,columnTop);
  // 14 号朝红色横带，18 号回看白窗墙。墙体在场地以内退进窗厚，保留上方通光空隙。
  // 只对场中能看到的两面建窗台与窗格，后方房间、不可见门洞和牌面文字没有定论。
  const reveal=paint(0x30393e,'paint'),pane=paint(0x59646a,'paint'),stripe=paint(0xa94840,'paint');
  for(const sign of [-1,1]){
    const lat=(label,l,r,y0,y1,m,off=.05,d=.071)=>{
      const z=sign*(15.78-off);
      return wall(label,l,r,y0,y1,z-d/2,z+d/2,m);
    };
    const faced=sign>0;
    const win=(l,r,base,top,count)=>{
      lat('夹层边墙窗洞暗底',l,r,base,top,reveal,.020,.044);
      lat('夹层边窗玻璃',l+.053,r-.053,base+.074,top-.084,pane,.050,.019);
      const y=top-.392;
      lat('下场长窗上亮横框',l,r,y-.013,y+.013,white,.076,.046);
      for(let j=0;j<=count;j++){
        const x=l+(r-l)*j/count;
        lat('夹层边窗细格',x-.016,x+.016,base,top,rim,.089,.046);
      }
      lat('下场窗台贴边',l-.055,r+.055,base-.118,base+.016,white,.125,.235);
      lat('下场外窗滴水沿',l-.07,r+.07,top,top+.069,tile,.143,.246);
    };
    for(let i=0;i<6;i++){
      const lo=-27+9*i,hi=Math.min(lo+9,edge),mi=(lo+hi)*.5;
      lat('下场白色横梁',lo,hi,-1.339,-1.062,white,.124,.245);
      if(faced){
        lat('临长楼红色带板',lo+.08,hi-.08,-4.005,-3.235,stripe);
        lat('临长楼上部红带',lo+.08,hi-.08,-.865,-.159,stripe);
        lat('临长楼水平腰线',lo,hi,-4.197,-4.015,tile,.106,.18);
        if(i===5){
          lat('下场端头白色矮房',lo+.1,hi,-5.95,-3.10,porcelain,.326,.67);
          lat('下场端头边檐',lo+.1,hi,-3.10,-3.02,gray,.41,.855);
          lat('端头小铁门内框',21.78,23.95,-6,-3.89,reveal,.676,.04);
          for(let j=0;j<=11;j++){
            const x=21.81+j*.19;
            lat('端头小铁门竖杆',x,x+.028,-6,-3.87,rim,.706,.051);
          }
          lat('端头小铁门横档',21.78,23.95,-4.88,-4.834,rim,.715,.045);
          continue;
        }
        for(const [l,r]of [[lo+.65,mi-.29],[mi+.24,hi-.48]]){
          win(l,r,-3.107,-1.644,5);
          win(l,r,-4.855,-4.352,4);
        }
      }else{
        for(const [l,r]of [[lo+.41,mi-.24],[mi+.16,hi-.46]]){
          win(l,r,-2.5,-.352,6);
          if(i!==3&&i!==4)win(l,r,-5.013,-3.743,4);
          else if(i===3&&l<2){
            win(l,2.73,-4.55,-3.787,4);
          }
        }
        lat('下场浅色腰带',lo+.09,hi-.08,-3.47,-3.32,white,.133,.19);
      }
      lat('夹层后墙竖向间柱',mi-.152,mi+.152,!faced&&(i===3||i===4)?lower+2.575:lower,.087,white,.086,.18);
    }
    for(const end of [xmin,edge])lat('下场角部立边',end,end+.19,lower,.17,tile,.234,.368);
  }
// 18 号片 9.40、10.35 秒能同时看到两处向内退的门厅、两只废纸篓和一段浅色高窗。
  // 门后的空间看不到，以玻璃门和小窗为界。门前地面与下场接平。
  const milkGlass=paint(0xbdb6a8,'paint');
  for(const [i,[l,r,d]]of niches.entries()){
    const m=(l+r)*.5,back=north-d,top=lower+2.575;
    wall('夹层下场门廊地坪',l-.057,r+.057,lower-.253,lower,back-.094,north+.031,concrete);
    wall('夹层下场门洞顶板',l-.11,r+.11,top,top+.177,back-.182,north+.208,white);
    wall('夹层门廊背墙',l-.07,r+.07,lower-.053,top,back-.173,back,reveal);
    for(const x of [l,r]){
      wall('夹层门洞进深侧墙',x-.097,x+.097,lower-.087,top,back,north+.226,porcelain);
      post('下场门洞浅框',x,north+.331,.215,.235,lower,top+.119,white);
    }
    wall('夹层门廊后窗深玻璃',l+.083,r-.083,lower+.113,top-.177,back,back+.077,reveal);
    for(let k=0;k<=(i?6:4);k++){
      const x=l+.159+(r-l-.318)*k/(i?6:4);
      post('夹层廊末端玻璃竖框',x,back+.101,.064,.072,lower,top-.083,steel);
    }
    for(const y of [.226,1.956,2.291])B('夹层后窗横框',m,lower+y,back+.096,r-l,.063,.083,iron);
    B('门厅上缘书报栏',m,top-.092,north+.18,r-l,.265,.251,rim);
    for(const x of [m-.88,m+.88])B('廊下灯管',x,top-.057,north-d*.51,.079,.048,.773,milkGlass).userData.noCollision=true;
    mark('sideRecess'+i,0,[[m,lower,-7.473],[m,lower,-14.41],[m,lower,back+.883]]);
    test('廊内玻璃 '+i,[m,lower,back+1.363],[m,lower,back-.63]);
  }
  const paperBlue=paint(0x245685,'paint'),dust=paint(0x37414b,'metal');
  for(let i=0;i<2;i++){
    const x=1.824+i*.678,bin=i?paperBlue:dust;
    B('下场靠墙双桶',x,lower+.437,north+.885,.558,.874,.574,bin);
    B('双桶翻盖',x,lower+.914,north+.869,.606,.129,.647,bin);
    B('双桶把手',x,lower+.844,north+1.208,.316,.051,.052,iron);
  }
  for(let k=0;k<3;k++){
    const x=.899+.556*k;
    B('下场墙前小箱',x,lower+1.405,north+.341,.414,.45,.168,rim);
    B('下场墙前暗口',x,lower+1.421,north+.434,.236,.138,.029,reveal);
  }
  for(const x of [19.47,21.136,22.804,24.464]){
    B('场边长台浅石面',x,lower+1.179,north+.651,1.683,.146,.846,porcelain);
    B('场边长台竖板',x-.711,lower+.561,north+.662,.169,1.122,.678,gray);
    B('场边长台下沿',x,lower+1.074,north+.977,1.663,.209,.171,white);
  }
  // 14、15 号片 12.46 秒。端头小门有防雨薄檐，窗下两台外机；百叶下接红色瓷带。
  B('下场角部薄雨顶',21.924,lower+3.158,14.906,6.591,.118,.942,iron).rotation.x=-.118;
  for(let i=0;i<14;i++)B('下场角部门楣压条',18.86+i*.459,lower+3.231,14.859,.038,.056,.924,steel).rotation.x=-.118;
  for(const x of [6.011,15.404]){
    B('下场窗下空调壳',x,lower+2.349,15.244,1.017,.963,.552,porcelain);
    const fan=new THREE.Mesh(new THREE.CylinderGeometry(.364,.364,.078,20),steel);
    fan.name='下场外机风扇';fan.rotation.x=Math.PI/2;fan.position.set(x+.071,lower+2.365,14.94);g.add(fan);
    for(let i=0;i<12;i++)B('下场空调细网',x-.371+.069*i,lower+2.389,14.881,.022,.794,.027,white);
    for(const d of [-.294,.294])B('下场空调托架',x+d,lower+1.815,15.34,.088,.133,.852,iron);
  }
  // 面对小场的两个宽阶之间能看到低位门框、窗下的窄砖贴边和壁角小管。
  for(const x of [-5.228,.723,7.876,12.682,17.519,22.743]){
    B('下场临窗防护横档',x,lower+4.966,north+.373,3.141,.056,.065,iron);
    for(let i=0;i<9;i++)B('下场临窗防护栅',x-1.433+i*.356,lower+4.215,north+.349,.026,1.681,.059,steel);
  }
  for(let i=0;i<13;i++){
    const x=-25.06+4.08*i;
    for(let k=0;k<6;k++)B('下场临长楼砖面线',x,-3.955+.124*k,south-.324,3.996,.013,.023,red).userData.noCollision=true;
  }
  // 上场对面白楼采用楼体自己的矩阵，窗框始终贴在对应的整面墙上。
  const wing=scene.getObjectByName('西侧内院回形楼');
  const facade=new THREE.Group();facade.name='上场白楼临外场排窗';wing.add(facade);
  for(let i=0;i<10;i++){
    const u=-10.081+i*5.193;
    for(let j=0;j<5;j++){
      const y=1.723+j*3.399;
      const strip=(name,x,h,w,t,d,m)=>{
        const slab=campusBox(facade,name,x,h,16.502+d,w,t,.076,m);
        slab.userData.noCollision=true;
      };
      strip('上场条窗后白墙',u,y,5.195,3.403,0,tile);
      strip('上场灰绿窗组',u,y,4.083,1.854,.087,pane);
      strip('上场白色窗裙',u,y-.989,4.312,.139,.191,porcelain);
      for(let k=0;k<8;k++)strip('上场侧立面窗格',u-2.041+.583*k,y,.035,1.872,.158,rim);
      strip('上场侧立面横档',u,y+.238,4.128,.044,.181,steel);
    }
  }
  batchStaticBoxes(facade);
  // 120 盏灯共享灯座、灯罩与内胆。灯口向下，敞口不再用整张亮圆片封死。
  const lamp=paint(0x33312f,'metal'),milk=paint(0x87817b,'metal'),ring=paint(0x716b65,'metal');
  const lampBatch=(shape,label,h,mat)=>{
    const inst=new THREE.InstancedMesh(shape,mat,120),tr=new THREE.Matrix4();
    inst.name=label;inst.userData.noCollision=true;
    inst.userData.parts=Array.from({length:120},()=>({name:label,noCollision:true}));
    for(let i=0;i<12;i++)for(let j=0;j<10;j++)
      inst.setMatrixAt(i*10+j,tr.makeTranslation(-24.75+4.5*i,upper-h,-13.95+3.1*j));
    inst.instanceMatrix.needsUpdate=true;g.add(inst);
  };
  lampBatch(new THREE.CylinderGeometry(.018,.016,.187,8),'下场圆灯短吊杆',.559,lamp);
  lampBatch(new THREE.CylinderGeometry(.067,.091,.089,16),'下场圆灯灯头',.677,lamp);
  lampBatch(new THREE.CylinderGeometry(.087,.167,.139,24,1,true),'夹层深色圆灯罩',.779,lamp);
  const liner=new THREE.CylinderGeometry(.080,.159,.133,24,1,true);
  milk.side=THREE.BackSide;
  lampBatch(liner,'夹层圆灯底面',.779,milk);
  lampBatch(new THREE.CylinderGeometry(.169,.169,.017,24,1,true),'下场圆灯薄圈',.841,ring);
  lampBatch(new THREE.SphereGeometry(.052,10,7),'夹层圆灯内胆',.755,milkGlass);
  // 绿面由独立网格承接，铺装顶标高即脚下标高，后续场线和篮架读取同一尺寸。
  const deck=(name,y,mat)=>{
    const a=new THREE.PlaneGeometry(edge-xmin,south-north);
    const f=new THREE.Mesh(a,mat);
    f.rotation.x=-Math.PI/2;f.position.set((edge+xmin)/2,y,0);f.name=name;g.add(f);
    return f;
  };
  for(const m of [tile,white,gray,concrete,porcelain,rim,roundMat,glass,reveal,pane,stripe])
    m.userData.windBounce='primaryFrame';
  const lowerFloor=deck('夹层下场绿色面层',lower,floor);
  const roofFloor=deck('并列球场面层',upper,paint(0x379f72,'paint'));
  // 两次反向拍摄可见不同的柱距和墙垛。台阶宽度按各自折角与柱脚推估。
  for(const [a,b] of [[posts[0],mouths[0][0]],[mouths[0][1],mouths[1][0]],[mouths[1][1],posts.at(-1)]]){
    wall('下场东边半墙',edge-.25,edge,lower-.07,street+.12,a,b,sheltered);
    wall('下场东边墙帽',edge-.28,edge+.022,street+.12,street+.183,a,b,gray);
  }
  // 14 号近口连续九道浅色前沿，18 号另一边可见整片灰踏面和较深踢面。
  // 踏面本体是唯一承重面。收边层顶不越过 1 mm，防止碰撞读取装饰板。
  const kick=paint(0x675558,'concrete'),capStone=paint(0x78747a,'concrete'),nose=paint(0xe0d9ca,'concrete',0x1b1917);
  for(const m of [kick,capStone,nose])m.userData.windBounce='primaryFrame';
  const approach=entryTop+.69,foot=entryTop-rises*tread;
  for(const [j,[a,b]] of mouths.entries()){
    const v=cutouts[j],width=b-a;
    for(const [l,r] of [[a-.126,a],[b,b+.126]]){
      // 整块侧墙占用的宽度也要从路板扣除，内部不能残留可站立的暗台阶。
      // 入口贴砖矮墙在阶口转入，外缘与侧路压顶留平，邻接第一步处截止。
      wall('宽阶侧路收边墙',edge,entryTop-tread,lower-.02,street+.12,l,r,sheltered).userData.noSupport=true;
      wall('宽阶侧墙沿边',edge+.022,entryTop-tread,street+.12,street+.183,l-.012,r+.012,gray);
    }
    for(let i=0;i<rises;i++){
      const top=street-i*(street-lower)/rises,x=entryTop-(i+.5)*tread;
      const f=B('夹层入口宽阶',x,(top+lower)/2-.011,v,tread,top-lower+.022,width,kick);
      f.userData.stair={index:rises-i,topY:top};
      B('宽阶浅灰踏面',x+.015,top-.008,v,tread-.030,.018,width-.006,capStone).userData.noSupport=true;
      B('宽阶浅色鼻口',x-tread*.5+.015,top-.010,v,.030,.022,width-.006,nose).userData.noSupport=true;
    }
    const key=j===0?'northEntry':'southEntry',s=j===0?-1:1;
    mark(key,rises,[[outer(v)+.723,street,v],[approach,street,v],[foot-.75,lower,v],[13,lower,v],[5.4,lower,v]]);
    test(key+' 邻跨矮墙',[23.6,lower,v+s*3.1],[27,lower,v+s*3.1]);
  }
  const [inN,inS]=cutouts;
  mark('crossFloor',2*rises,[[outer(inN)+.723,street,inN],[approach,street,inN],[22.4,lower,inN],
    [22.4,lower,inS],[approach,street,inS],[outer(inS)+.723,street,inS]]);
  mark('lowerLong',0,[[21,lower,-8.61],[-25.26,lower,-8.61],[-25.26,lower,8.61],[21,lower,8.61]]);
  mark('openWest',0,[[2.65,lower,-4.79],[-25,lower,-4.79],[apron+1.8,lower,-4.79],
    [apron+1.8,lower,10.8],[-22,lower,10.8]]);
  for(const v of [-12.2,-4.79,0,4.79,12.2])
    mark('westBay'+v,0,[[xmin+4.2,lower,v],[apron+.8,lower,v]]);
  for(const v of [-7.75,7.75])test('西口原方柱 '+v,[xmin+2,lower,v],[xmin-1,lower,v]);
  for(const u of axes)test('圆柱 '+u,[u,lower,-1.92],[u,lower,.52]);
  // 1 号 8.20 与 12.77 秒的三片球场沿夹层长轴排开，长边横在两栋校舍之间。
  const upperAxes=[-18.5,-1,16.5];
  const paintArea=(target,w,h,draw)=>{
    const map=makeRecipe(w,h,(ctx,tw,th)=>{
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
    c.fillStyle='#328761';c.fillRect(xmin,north,edge-xmin,south-north);
    for(const u of upperAxes){
      c.fillStyle='#389869';c.fillRect(u-7.52,-14.2,15.04,28.4);
      paintBasketCourt(c,u,0,14.8,28,'#a44548');
    }
  });
  // 14、18 号从相反方向看见同一类双向篮板，端部另有单面架。柱号和总数按重复开间推估。
  const paired=[-18,0,18],ends=[-9,9];
  // 只限定 14 号和 18 号正反拍到的宽阶旁一组球架。弧线和边线独立定位。
  const nearEntrance={axis:18,radius:6.42,side:6.98,offset:1.89,join:.169};
  paintArea(lowerFloor,2048,1280,c=>{
    const tint=c.createLinearGradient(xmin,0,edge,0);
    tint.addColorStop(0,'#294734');tint.addColorStop(.42,'#37583c');tint.addColorStop(1,'#436446');
    c.fillStyle=tint;c.fillRect(xmin,north,edge-xmin,south-north);
    c.save();c.beginPath();c.rect(xmin+.15,north+.28,edge-xmin-.56,31.44);c.clip();
    function halfCourt(u,z,s){
      c.save();c.translate(u,z);c.scale(1,s);
      const bySteps=u===nearEntrance.axis;
      // 下场东端 14 号及 18 号的白漆磨损，留出浅灰绿底。其余场地没有同光照近景。
      c.lineWidth=bySteps ? .050 : .055;c.strokeStyle=bySteps?'#919989':'#dfdbcd';
      c.fillStyle='#8b3f42';c.fillRect(-2.45,0,4.9,5.82);c.strokeRect(-2.45,0,4.9,5.82);
      c.beginPath();c.arc(0,5.82,1.8,0,Math.PI);c.stroke();
      c.beginPath();
      if(bySteps){
        const {radius,side,offset,join}=nearEntrance;
        const lateral=radius*Math.cos(join);
        c.moveTo(lateral,0);
        c.arc(0,offset,radius,join,Math.PI-join);
        c.lineTo(-lateral,0);
        // 东侧一条独立直线延伸到柱间，两面在柱轴相接。
        c.moveTo(side,0);c.lineTo(side,13.90);
      }else c.arc(0,1.89,6.75,.169,Math.PI-.169);
      c.stroke();
      c.beginPath();c.arc(0,1.89,1.22,0,Math.PI);c.stroke();
      c.restore();
    }
    for(const s of [-1,1]){
      for(const u of paired)halfCourt(u,0,s);
      for(const u of ends)halfCourt(u,-15.5*s,s);
    }
    c.restore();
    // 14 号低角度可辨地面窄板缝和不均匀磨痕，局部明暗随门洞分布。
    // 使用独立种子留下细小擦痕和局部接缝，实际碰撞与两边球场线均不变。
    let seed=913122;
    const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let u=-27.95;u<26;u+=1.18){
      c.fillStyle='rgba(18,22,20,.076)';c.fillRect(u,-16,.036,32);
      c.fillStyle='rgba(215,199,187,.037)';c.fillRect(u+.048,-16,.041,32);
      for(let j=0;j<4;j++){
        const y=-16+7.8*j+rnd()*4.3;
        c.fillStyle='rgba(15,34,19,.12)';c.fillRect(u,y,1.18,.021);
      }
    }
    for(let i=0;i<1856;i++){
      const x=xmin+rnd()*(edge-xmin),z=-16+32*rnd();
      c.fillStyle=(i%3?'rgba(23,31,28,.13)':'rgba(228,213,198,.12)');
      c.save();c.translate(x,z);c.rotate(-.54+rnd()*1.32);
      c.fillRect(0,0,.043+rnd()*.369,.012+rnd()*.034);c.restore();
    }
    for(const x of axes){
      const v=c.createRadialGradient(x,0,.31,x,0,1.17);
      v.addColorStop(0,'rgba(17,17,15,.49)');v.addColorStop(1,'rgba(23,26,21,0)');
      c.fillStyle=v;c.fillRect(x-1.22,-1.22,2.44,2.44);
    }
  });
  lowerFloor.material.userData.windBounce='primaryFloor';
  const back=paint(0x246566,'metal'),arm=paint(0x2b6793,'metal'),ringColor=paint(0xc43d2e,'paint');
  const acrylic=new THREE.MeshLambertMaterial({color:0xc2dfdf,transparent:true,opacity:.18,depthWrite:false});
  const rimTube=new THREE.TorusGeometry(.226,.017,6,28),cord=courtNet.mat.clone();cord.color.setHex(0xc4b39e);
  // 14 和 18 号可见透明板的窄深框、下沿青绿软包、细拉撑和低位蓝托座。
  // 上场独立架和远处端架没有近景，不沿用共柱的断面。
  const band=paint(0x29766d,'metal'),thin=paint(0x4c5455,'metal'),brace=paint(0x35434b,'metal');
  const linePaint=paint(0x767979,'paint'),blue=paint(0x1c5180,'metal');
  function goal(label,x,baseY,bz,sign,bracketZ,shared=false){
    const y=baseY+3.05,rz=bz+sign*.389,front=bz+sign*.044;
    B(label+'透明背板',x,y+.366,bz,1.80,1.048,.042,acrylic);
    const edgeMat=shared?thin:back,painted=shared?linePaint:rim;
    B(label+'底部包边',x,y-.13,bz,1.82,shared ? .082 : .071,.094,shared?band:back);
    B(label+'边框',x,y+.887,bz,1.82,shared ? .021 : .036,shared ? .037 : .064,edgeMat);
    for(const side of [-1,1]){
      B(label+'边框',x+side*.89,y+.38,bz,shared ? .022 : .036,1.035,shared ? .037 : .062,edgeMat);
      if(shared)B('共柱背板包角',x+side*.89,y+.009,bz,.061,.231,.091,band);
      B(label+'板上矩形',x+side*.286,y+.259,front,.028,.418,.013,painted);
      B(label+'板上矩形',x,y+.26+side*.198,front,.586,.028,.013,painted);
      H(label+'背板拉撑',[x,y+(shared ? .016 : .239),bracketZ],[x+side*.866,y+.838,bz-sign*.039],shared ? .023 : .043,shared?brace:back);
    }
    B(label+'篮圈支座',x,y-.018,bz+sign*.114,.162,.082,.235,ringColor);
    const hoop=new THREE.Mesh(rimTube,ringColor);hoop.name=label+'篮圈';
    hoop.rotation.x=-Math.PI/2;hoop.position.set(x,y,rz);g.add(hoop);
    const net=new THREE.Mesh(courtNet.geo,cord);net.name=label+'篮网';
    net.position.set(x,y-.208,rz);g.add(net);
  }
  for(const x of paired)for(const sign of [-1,1]){
    const mount=.37*sign;
    B('共柱蓝色背座',x,lower+2.865,mount,.216,.525,.155,blue);
    H('共柱三角支臂',[x,lower+2.565,mount],[x,lower+3.018,sign*1.34],.054,blue);
    H('共柱篮架横臂',[x,lower+3.036,mount],[x,lower+3.036,1.5*sign],.108,arm);
    B('共柱背板连接板',x,lower+3.053,1.401*sign,.218,.196,.12,blue);
    goal('下场共柱',x,lower,1.5*sign,sign,mount,true);
  }
  // 仅近宽阶的圆柱在两个方向上均能读到红色小块。沿柱面贴合，不杜撰文字。
  // 柱体本身承接碰撞，红块仅高出饰面约两毫米。
  for(const [side,dir,h,color] of [[-1,Math.PI-.035,1.992,0xbd7970],[1,.195,1.956,0xc75e68]]){
    const arc=.668,patch=new THREE.CylinderGeometry(.4,.4,.18,10,1,true,dir-arc/2,arc);
    const m=paint(color,'paint');
    const label=new THREE.Mesh(patch,m);
    label.name=side<0?'共柱朝宽阶红色标识':'共柱反向红色标识';
    label.position.set(nearEntrance.axis,lower+h,0);
    label.userData.noCollision=true;
    g.add(label);
  }
  for(const x of ends)for(const sign of [-1,1]){
    H('下场端架横臂',[x,lower+3.278,-15.34*sign],[x,lower+3.278,-14.08*sign],.112,back);
    H('下场端架支撑',[x,lower+2.46,-15.34*sign],[x,lower+3.273,-14.12*sign],.091,iron);
    goal('下场端线',x,lower,-14.08*sign,sign,-15.34*sign);
  }
  for(const x of upperAxes)for(const s of [-1,1]){
    post('侧场球架',x,s*14.62,.153,.173,upper,upper+3.38,arm);
    B('侧场球架底座',x,upper+.14,s*14.62,.55,.28,1.05,back).userData.noSupport=true;
    B('侧场球架伸臂',x,upper+3.29,s*13.65,.14,.12,2.03,arm);
    H('侧场球架撑臂',[x,upper+2.33,s*14.62],[x,upper+3.3,s*13.28],.095,arm);
    goal('上场',x,upper,12.8*s,-s,14.62*s);
    test('上层篮架 '+x+' '+s,[x-1.48,upper,14.62*s],[x+.6,upper,14.62*s]);
  }
  // 跑道边的楼梯。1 号 12.77 秒，长白栏板后另有斜段。18 号 9.4 秒从下场望向白窗墙，梯在右侧。
  // 级数按 7.305 米高差均分，不把单张外景中看不见的楼层延伸到校舍内部。
  const stepX=27.29,half=(street+upper)/2,flight=21,run=.302,rise=(upper-street)/(2*flight);
  const lo=-13.89,meet=lo+flight*run,leave=meet+1.872,arrive=leave+flight*run,capZ=arrive+2.12;
  const west=26.22,east=28.36,mid=(meet+leave)/2;
  function railLine(a,b,y){
    const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/1.25);
    for(const h of [.53,1.096])
      H('西场白栏上沿横管',[a[0],y+h,a[1]],[b[0],y+h,b[1]],.054,steel);
    for(let j=0;j<=n;j++)post('夹层廊栏竖杆',a[0]+dx*j/n,a[1]+dz*j/n,.054,.054,y,y+1.10,steel);
  }
  // 14 号第 374 帧见栏格约每 0.12 米一根，18 号反向可辨低扶管和细杆。
  // 斜跑的中缝按全长均分，最后一根正落在平台，接廊的出入口不加连续横管。
  const railBar=paint(0x46434a,'metal'),hand=paint(0x5b5760,'metal');
  const fillCount=Math.ceil(run*flight/.12);
  function flightToRoof(z,y){
    const end=z+run*flight,top=y+rise*flight;
    for(let i=0;i<flight;i++){
      const level=y+rise*(i+1),pos=z+(i+.5)*run;
      const st=B('西场侧梯踏步',stepX,level-.12,pos,east-west,.24,run,gray);
      st.userData.stair={index:(z===lo?0:flight)+i+1,topY:level};
      B('西场侧梯防滑线',stepX,level-.004,pos-run/2+.046,east-west-.13,.011,.044,iron).userData.noSupport=true;
    }
    const length=Math.hypot(run*flight,top-y),angle=-Math.atan2(top-y,run*flight);
    B('西场梯板',stepX,(y+top)/2-.227,(z+end)/2,east-west+.12,.303,length,concrete).rotation.x=angle;
    for(const u of [west,east]){
      const cheek=B('西场梯侧斜梁',u,(y+top)/2-.142,(z+end)/2,.148,.468,length,white);
      cheek.rotation.x=angle;cheek.userData.noSupport=true;
      // 内侧实梁很低，踩压会沿梁面滑动。碰撞包络从斜梁竖直到上扶手以下，不改变可见栏格。
      cheek.userData.guardFill=.904;
      for(const [h,gauge] of [[.24,.028],[.894,.024],[1.096,.049]])
        H('西场梯段斜扶手',[u,y+h,z],[u,top+h,end],gauge,hand).userData.noSupport=true;
      for(let i=0;i<=fillCount;i++){
        const t=i/fillCount,foot=y+(top-y)*t;
        const w=i%9===0||i===fillCount ? .041 : .019;
        post('西场栏杆分格',u,z+(end-z)*t,w,w,foot+.036,foot+1.10,railBar).userData.noSupport=true;
      }
    }
  }
  flightToRoof(lo,street);flightToRoof(leave,half);
  wall('西场侧梯半层接廊',west-.15,east+.098,half-.24,half,meet,leave,gray);
  // 只在半平台的临场一侧沿接续同型栏格，另一面通向坡廊。
  for(const h of [.24,.894,1.096])
    H('西场平台横杆',[west,half+h,meet],[west,half+h,leave],h>1 ? .049 : .027,hand).userData.noSupport=true;
  for(let i=1;i<16;i++)
    post('西场半层竖杆',west,meet+(leave-meet)*i/16,.02,.02,half,half+1.096,railBar).userData.noSupport=true;
  wall('西场上部球场入口台',edge-.008,east+.08,upper-.32,upper,arrive,capZ,gray);
  railLine([east,arrive],[east,capZ],upper);
  railLine([edge,capZ],[east,capZ],upper);
  // 11 号 3.47 秒的低视角和 1 号 10.80、12.77 秒显示柱脚接近同高，白栏及檐口向白楼下倾。
  // 坡度为多帧投影的估计值。中间一跨与 21 级的梯台同高，支路与主坡面共线，没有独立碰撞坡。
  const inner=28.438,outerX=29.77,fa=-19.96,fb=19.70;
  const deckGrade=.055,eaveGrade=.052,eaveCenter=2.51;
  const level=z=>half+deckGrade*(z<meet?z-meet:z>leave?z-leave:0);
  const lip=z=>eaveCenter+eaveGrade*z;
  const spans=[fa,meet,leave,fb],columns=[fa+.31,-15.02,-8.48,-1.96,5.61,11.42,fb-.31];
  function section(label,x0,x1,stops,height,base,top,mat){
    // 在同一个断面挤出斜板和压顶，转折处用共用的竖边，禁止斜盒相交形成小台阶。
    const points=[];
    for(const z of stops)points.push(new THREE.Vector2(-z,height(z)+base));
    for(const z of stops.slice().reverse())points.push(new THREE.Vector2(-z,height(z)+top));
    const section=new THREE.Shape(points);
    const geo=new THREE.ExtrudeGeometry(section,{depth:x1-x0,bevelEnabled:false,steps:1});
    geo.rotateY(Math.PI/2);
    const part=new THREE.Mesh(geo,mat);
    part.position.x=x0;part.name=label;g.add(part);
  }
  section('夹层侧廊承重板',inner,outerX,spans,level,-.274,0,gray);
  section('夹层外廊白色整板',outerX-.174,outerX,spans,level,-.285,1.08,white);
  section('夹层廊沿浅压顶',outerX-.204,outerX+.036,spans,level,1.08,1.152,rim);
  for(const v of columns)post('夹层临场长廊柱',outerX-.08,v,.38,.416,street,lip(v)+.077,tile);
  for(const [a,b]of [[fa,meet],[leave,fb]]){
    for(const h of [.53,1.096])H('西场白栏上沿横管',[inner,level(a)+h,a],[inner,level(b)+h,b],.054,steel);
    const n=Math.ceil((b-a)/1.25);
    for(let j=0;j<=n;j++){
      const z=a+(b-a)*j/n;
      post('夹层廊栏竖杆',inner,z,.054,.054,level(z),level(z)+1.1,steel);
    }
  }
  for(const z of [fa,fb])railLine([inner,z],[outerX,z],level(z));
  section('夹层临路薄檐',inner+.06,outerX+.193,[fa-.154,fb+.13],lip,-.028,.225,campusRoofFinish('dark'));
  section('夹层临路檐口白边',outerX+.122,outerX+.232,[fa-.169,fb+.149],lip,-.142,.142,tile);
  for(const z of columns)wall('夹层檐口横托',inner+.06,outerX+.014,lip(z)-.4,lip(z)-.015,z-.123,z+.123,tile);
  // 两条贯通路线分别从檐下、坡廊走到另一端。中间接入的梯厅留平段。
  mark('sidewalk',0,[[28.94,street,18.85],[28.94,street,9.6],[28.94,street,-11.14],[28.94,street,-19.27]]);
  mark('galleryEnds',0,[18.86,leave,meet,-18.95].map(z=>[29.028,level(z),z]));
  // 21+21 级只开放平台的衔接边，其余每个临空边都设实碰撞。
  for(const [u,v] of [[north,arrive],[capZ,south]])railLine([edge-.012,u],[edge-.012,v],upper);
  railLine([xmin+.035,north],[xmin+.035,south],upper);
  for(const z of [north+.05,south-.05])railLine([xmin,z],[edge,z],upper);
  const turn=arrive+.99,plaza=[outer(inN)+.723,street,inN];
  const streetRoute=[plaza,[29.18,street,inN],[29.18,street,lo-.87],[stepX,street,lo-.87],[stepX,half,mid]];
  mark('toRoof',flight*2,[...streetRoute,[stepX,upper,turn],[22,upper,turn],[9,upper,turn],[-22,upper,turn]]);
  mark('toGallery',flight,[...streetRoute,[29.028,half,mid],
    ...[meet,-18.95,meet,leave,18.86].map(z=>[29.028,level(z),z])]);
  test('平台上端防护',[stepX,upper,turn],[stepX,upper,capZ+.56]);
  test('中层白栏',[stepX,half,mid],[outerX+.3,half,mid]);
  test('上层临空边',[edge-1.4,upper,-4.35],[edge+1,upper,-4.35]);
  // 1 号 10.80 和 12.77 秒，靠跑道的球场近边有浅顶小棚和细网柱。
  // 棚只覆盖楼梯出口，围网在通行缝终止。棚顶跨度、网孔直径和泛水宽度未实测。
  const darkRoof=campusRoofFinish('pale');
  wall('上场梯头浅色雨棚',24.92,28.56,4.91,5.056,-3.88,capZ+.41,darkRoof);
  for(const v of [-3.61,capZ+.19]){
    post('上场梯头支柱',25.65,v,.218,.248,upper,4.95,tile);
    wall('梯头雨棚横枋',25.24,28.45,4.722,4.943,v-.113,v+.113,white);
  }
  const netMap=makeTex(64,64,(ctx,w,h)=>{
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#6a7975';
    ctx.fillRect(0,0,2.1,h);ctx.fillRect(0,0,w,2.1);
  });
  const netMat=new THREE.MeshLambertMaterial({map:netMap,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
  const boundaryNet=(l,r)=>{
    const midZ=(l+r)*.5,n=Math.ceil((r-l)/4.8);
    const geo=new THREE.PlaneGeometry(r-l,2.53),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(r-l)/.072,uv.getY(i)*2.53/.076);
    const pane=new THREE.Mesh(geo,netMat);
    pane.name='上场临小场细格网';pane.rotation.y=Math.PI*.5;pane.position.set(edge-.05,upper+1.28,midZ);g.add(pane);
    for(let j=0;j<=n;j++)post('上场细网立杆',edge-.045,l+(r-l)*j/n,.062,.062,upper,upper+2.584,steel);
    B('上场细网顶杆',edge-.04,upper+2.553,midZ,.053,.049,r-l,steel);
  };
  boundaryNet(north+.05,arrive);boundaryNet(capZ,south-.05);
  g.userData.layout={estimated:true,upper,lower,street,xmin,apron,gradeEnd,edge,axes,upperAxes,paired,ends,posts,cutouts,mouths,entryTop,rises,tread,levels,flight,run,rise,half,columns,corridor:[fa,fb,outerX],stairX:stepX,
    nearEntrance,fillCount,gallery:{deckGrade,eaveGrade,eaveCenter,spans,deck:spans.map(level),lip:spans.map(lip)}};
  batchStaticBoxes(g);
  return {group:g,routes,levels,limits,world,starts:up};
})();

// 只用于小学部西场的局部遮光。下场的地面反光按视线与三排洞口的交点估计，
// 不存储现场影像，也不开额外渲染通道。室外上场和周边建筑不调用这段着色。
function primaryCourtLight(type){
  const c=PRIMARY_COURT,co=Math.cos(c.angle).toFixed(8),si=Math.sin(c.angle).toFixed(8);
  const shader=`
  {
    mat2 localAxis=mat2(${co},${si},-${si},${co});
    vec2 courtXY=localAxis*(vCampusSurface.xz-vec2(${c.cx.toFixed(3)},${c.cz.toFixed(3)}));
    float above=vCampusSurface.y+${(-c.lower).toFixed(3)};
    float edgeLight=smoothstep(10.,26.1,courtXY.x)*.65+smoothstep(6.,15.5,abs(courtXY.y))*.42;
    float covered=1.-smoothstep(7.85,8.32,above);
    float ceiling=smoothstep(5.82,8.45,above);
    float blocked=covered*(1.-min(.69,edgeLight*.55));
    reflectedLight.directDiffuse*=1.-.89*blocked;
    reflectedLight.directSpecular*=1.-.96*blocked;
    reflectedLight.indirectDiffuse*=1.-.55*blocked;
    reflectedLight.indirectSpecular*=1.-.61*blocked;
    float shadeRoof=1.-.397*ceiling*covered;
    reflectedLight.indirectDiffuse*=shadeRoof;
    reflectedLight.directDiffuse*=shadeRoof;
    reflectedLight.indirectSpecular*=shadeRoof;
    reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(1.,.982,1.015)*covered*
      (.051+.426*edgeLight)*(1.-ceiling*.657);
  `;
  if(type==='primaryJamb')return shader+`
    vec2 wallFacing=localAxis*normalize(vCampusWNormal).xz;
    float insideFace=smoothstep(-.28,.79,-wallFacing.x);
    float pierEnd=smoothstep(.25,.80,wallFacing.y);
    float nearFloor=1.-smoothstep(.08,1.75,above);
    float rebound=1.-(.13+.44*insideFace+.31*pierEnd+.083*nearFloor)*covered;
    reflectedLight.directDiffuse*=max(.15,rebound*.75);
    reflectedLight.directSpecular*=.22;
    reflectedLight.indirectSpecular*=.43;
    reflectedLight.indirectDiffuse*=max(.16,rebound);
  }`;
  if(type!=='primaryFloor')return shader+'}';
  return shader+`
    vec3 ray=normalize(vCampusSurface-cameraPosition);
    vec2 axis=localAxis*ray.xz;
    vec2 distances=(mix(vec2(-28.24,-15.7),vec2(26.10,15.7),step(vec2(0.),axis))-courtXY)
       / (axis+vec2(.00001));
    float tx=distances.x, tz=distances.y, travel=min(tx,tz);
    vec2 opening=courtXY+travel*axis;
    float elevation=-ray.y*travel;
    float scaleBlur=.14+clamp(travel*.018,.0,.65);
    float ledge=smoothstep(.8-scaleBlur,1.7+scaleBlur,elevation)*(1.-smoothstep(6.2,9.4,elevation));
    float band=abs(fract((opening.x+4.5)/9.)-.5)*9.;
    float strip=abs(fract(opening.y/3.1+.5)-.5)*3.1;
    float east=smoothstep(-.9,.9,tz-tx)*step(.0,axis.x);
    float openSky=east*mix(.08,.38,smoothstep(.16,.34+scaleBlur,strip));
    float ends=smoothstep(-.9,.9,tx-tz)*mix(.031,.19,smoothstep(.13,.73+scaleBlur,band));
    // 落在梁格下的反射由入射方向、柱间距和开口高度共同决定。
    vec2 basePt=floor(courtXY*vec2(12.,26.));
    float rough=fract(sin(dot(basePt,vec2(26.7,59.47)))*3812.17);
    float scuff=sin(courtXY.x*13.21+sin(courtXY.y*.73)+.35*sin(dot(courtXY,vec2(5.33,12.17))));
    float uneven=.032*scuff+.019*sin(dot(courtXY,vec2(7.12,9.47)));
    float fres=pow(1.-clamp(abs(ray.y),.0,1.),3.);
    float wear=.884+.147*rough+uneven;
    float backLight=smoothstep(-.3,.5,axis.y);
    // 北向窗外是白色近墙，南向和东向开口可见天空，反射亮度因立面而异。
    float gloss=.256+.673*backLight;
    reflectedLight.indirectSpecular+=vec3(1.04,.963,1.05)*wear*gloss*(openSky+ends)*fres*ledge;
    reflectedLight.indirectDiffuse*=.69;
    reflectedLight.directDiffuse*=.38;
    reflectedLight.indirectDiffuse+=material.diffuseColor*(.11+.14*edgeLight);
    float openness=.59+.41*smoothstep(3.4,24.,courtXY.x);
    reflectedLight.indirectSpecular*=(.85+.146*wear)*openness;
    reflectedLight.indirectDiffuse*=openness;
    reflectedLight.indirectDiffuse*=wear;
  }`;
}
