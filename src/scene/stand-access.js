/* 主席台南侧登顶外梯。1 号片 31.40–33.13 秒的近景能分辨下段约 18 道边线；
 * 2、6、7 号片从远处核对转折和台侧位置。上段受檐口遮挡，几何尺寸与级数为推估。
 * 与原看台共用局部坐标。沿 X 的构件在总平面上缩放 0.76，Z 方向不缩放。
 */
const standAccess=(()=>{
  const layout={
    foot:52.05,knee:62.36,zLow:25.67,zHigh:27.89,upper:65.12,topZ:18.5,
    lowerN:18,upperN:25,ground:.146,deck:3.62,top:8.14
  };
  const {foot,knee,zLow,zHigh,upper,topZ,ground,deck,top,lowerN,upperN}=layout;
  const centerZ=(zLow+zHigh)/2,centerX=(knee+upper)/2;
  const sx=CAMPUS_PLAN.stand.sx;
  const flights=[
    {key:'lower',count:lowerN,start:[foot,ground,centerZ],end:[knee,deck,centerZ],width:zHigh-zLow},
    {key:'upper',count:upperN,start:[centerX,deck,zLow],end:[centerX,top,topZ],width:(upper-knee)*sx}
  ];
  const starts={},views={};
  function station(id,label,a,b,pitch){
    const eye=standWorldPoint(...a),dir=standWorldPoint(...b).setY(eye.y);
    const key='stand-'+id;
    starts[key]=[eye.clone(),dir.clone()];
    dir.y+=1.62+eye.distanceTo(dir)*Math.tan(pitch);eye.y+=1.62;
    views[key]={label,pitch,pose:[eye.toArray(),dir.toArray(),70,0]};
  }
  station('steps','跑道边 · 上看台',[49.28,.14,centerZ],[knee,deck,centerZ],.146);
  station('bend','转台 · 向主席台屋顶',[centerX,deck,centerZ],[centerX,top,topZ],.185);
  station('top','主席台屋面 · 下楼',[centerX,top,16.98],[centerX,deck,zLow],-.514);
  station('track','南侧看台 · 侧望外梯',[43.36,.14,31.24],[knee,deck,24.28],.155);
  function build(parent,S){
    const g=new THREE.Group();g.name='主席台南侧登顶外梯与转角平台';parent.add(g);
    g.userData.access={layout,estimated:true,frames:['1.mp4 31.40 / 32.00 / 32.57','7.mp4 42.00']};
    if(Math.abs(S.height-deck)>.001||upper>=S.landingEnd||S.back<=knee)
      throw Error('主席台转台边线与看台标高不一致');
    const mat=(color,kind,light=0x313534)=>{
      const m=new THREE.MeshLambertMaterial({color,emissive:light,emissiveIntensity:.45});
      m.userData.campusSurfaceHint=kind;return m;
    };
    const tread=mat(0x928f8c,'concrete'),riser=mat(0x685956,'paint');
    const slab=mat(0xd9dad6,'paint'),edge=mat(0xaaa69e,'polishedStone');
    const under=mat(0x989796,'paint',0x171919);
    const grain=makeTex(320,128,(c,w,h)=>{
      let seed=920;
      const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      c.fillStyle='#f0f0ed';c.fillRect(0,0,w,h);
      for(let k=0;k<8500;k++){
        c.fillStyle=k%3?'rgba(78,73,65,.15)':'rgba(255,255,246,.61)';
        c.fillRect(rnd()*w,rnd()*h,.36+rnd()*1.59,.55+rnd()*.9);
      }
    });
    tread.map=grain;riser.map=grain;
    const bright=mat(0xe9e7d8,'paint',0x757778),dark=mat(0x5d5e58,'paint');
    const steel=mat(0xa1aaa9,'metal'),cap=mat(0xc8d0ce,'metal',0x737774);
    const glazing=new THREE.MeshPhongMaterial({color:0x273341,transparent:true,opacity:.72,
      specular:0x64747a,shininess:48,depthWrite:false,side:THREE.DoubleSide});
    glazing.userData.campusSurfaceHint='glass';
    const label='南侧登顶梯';
    function box(name,x0,x1,y0,y1,z0,z1,m){
      if(!(x1>x0&&y1>y0&&z1>z0))throw Error(label+' 无效边界 '+name);
      return campusBox(g,label+name,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m);
    }
    const finish=o=>{o.userData.noCollision=true;return o;};
    const barrier=o=>{o.userData.noSupport=true;return o;};
    function rake(name,x0,x1,z0,z1,base0,base1,lo,hi,m){
      const middle=(base0+base1)*.5;
      const b=box(name,x0,x1,middle+lo,middle+hi,z0,z1,m);
      b.updateMatrix();b.matrix.elements[9]=(base1-base0)/(z1-z0);b.matrixAutoUpdate=false;
      return barrier(b);
    }
    // 斜梯梯底跨过蓝色座阶。外缘做连续的白色腰梁，墙在低净空一端托住梯段。
    const depth=zLow-topZ;
    const dz=depth/upperN,dy=(top-deck)/upperN;
    rake('连续斜板',knee,upper,topZ,zLow,top,deck,-.269,-.028,slab);
    for(const x of [knee+.063,upper-.063]){
      rake('上段斜边梁',x-.069,x+.069,topZ,zLow,top,deck,-.291,.01,slab);
      rake('上段白色外沿',x-.074,x+.074,topZ,zLow,top,deck,-.067,.015,bright);
    }
    const slope=z=>deck+(zLow-z)*(top-deck)/depth;
    // 低矮处封至梯底，较高处保留靠主席台一侧的原有通道。避免斜面伸到楼梯出口。
    function support(name,x0,x1,z0,z1,y,trim){
      const h0=slope(z0)-.16-y,h1=slope(z1)-.16-y;
      const base=box(name,x0,x1,y,y+Math.min(h0,h1),z0,z1,trim);
      if(Math.abs(h0-h1)<1e-4)return base;
      const shape=new THREE.Shape();
      shape.moveTo(0,y+Math.min(h0,h1));shape.lineTo(0,y+h0);shape.lineTo(z1-z0,y+h1);shape.closePath();
      const geo=new THREE.ExtrudeGeometry(shape,{depth:x1-x0,bevelEnabled:false});
      const fill=new THREE.Mesh(geo,trim);fill.rotation.y=-Math.PI/2;fill.position.set(x1,0,z0);
      fill.name=label+name+'三角顶';g.add(fill);
    }
    support('上段梯下端墙',S.back,upper,21.72,21.87,deck,under);
    support('上段支撑侧墙',upper-.174,upper,21.87,zLow-.34,deck,under);
    support('上段靠座阶侧墙',S.back,S.back+.18,21.87,zLow-.34,deck,under);
    box('梯侧转角收边',upper,upper+.015,deck,deck+.11,21.72,zLow-.14,dark);
    box('斜板下口承台',knee,upper,S.height-S.rowRise-.19,deck-.074,zLow-.36,zLow,slab);
    box('转角支承侧面',knee+.075,knee+.294,deck-S.rowRise-.1,deck-.026,zLow-.415,zLow,slab);
    // 1 号片 32.00 秒、7 号片 42 秒，转台后有深色竖向分格与浅色水平边。
    // 只做栏墙上的窄窗与檐下收边。未把后方附楼推断成新的室内房间。
    const glassZ0=21.08,glassZ1=27.93,head=6.886,sill=deck+1.004;
    box('转台后侧浅色窗台',66.84,67.31,sill-.012,sill+.092,glassZ0-.084,glassZ1+.084,edge);
    box('转台后沿白色上楣',66.99,67.37,head,7.02,glassZ0-.09,glassZ1+.09,slab);
    for(let j=0;j<=6;j++){
      const a=glassZ0+(glassZ1-glassZ0)*j/6;
      box('转台后沿窗框',67.02,67.16,sill+.092,head,a-.038,a+.038,steel);
      if(j<6)box('转台后沿深色玻璃',67.094,67.112,sill+.092,head,a+.032,a+(glassZ1-glassZ0)/6-.032,glazing);
    }
    for(const y of [sill+.126,head-.06])
      box('转台后沿横挡',67.014,67.16,y-.032,y+.032,glassZ0,glassZ1,steel);
    box('转台后沿短墙',67.04,67.24,sill,7.0,18.86,glassZ0-.039,slab);
    // 下段左扶手与上段外侧扶手在平台内角交汇，不让扶手穿过上段第一阶。
    const dx=(knee-foot)/lowerN,rise=(deck-ground)/lowerN;
    function treadInfo(o,key,index,height){
      o.userData.stair={topY:height};
      o.userData.standTread={key,index,topY:height};
    }
    for(let i=0;i<lowerN;i++){
      const x=foot+i*dx,y=ground+rise*(i+1);
      box('下段石阶基座',x,x+dx,-.031,y-.055,zLow,zHigh,riser);
      const face=box('下段踏面',x,x+dx,y-.055,y,zLow,zHigh,tread);
      treadInfo(face,'lower',i+1,y);
      finish(box('下段浅色踏步前缘',x-.004,x+.071,y-.037,y+.001,zLow+.016,zHigh-.016,bright));
      finish(box('下段防滑槽',x+.083,x+.115,y,y+.002,zLow+.086,zHigh-.086,dark));
      for(const z of [zLow,zHigh]){
        const off=z===zLow?-.066:0;
        box('下段贴面侧板',x,x+dx,-.021,y+.004,z+off,z+off+.066,edge);
      }
    }
    box('转角平台支座',knee,S.back,-.034,deck-.176,zLow,zHigh,slab);
    box('转角平台板',knee,S.back,deck-.176,deck,zLow,zHigh,tread).userData.standTurn=true;
    finish(box('转台贴面接缝',S.back-.035,S.back,deck,deck+.002,zLow,zHigh,dark));
    for(const z of [zLow+.12,zHigh-.12])
      finish(box('平台石面勾缝',knee,S.back,deck,deck+.001,z,z+.012,dark));
    for(let i=0;i<upperN;i++){
      const z=zLow-i*dz,y=deck+(i+1)*dy;
      const step=box('上段踏面',knee,upper,y-dy-.051,y,z-dz,z,tread);
      treadInfo(step,'upper',i+1,y);
      finish(box('上段石质踢面',knee+.065,upper-.065,y-dy+.002,y-.032,z,z+.005,riser));
      finish(box('上段浅色踏步前缘',knee+.006,upper-.006,y-.032,y+.001,z-.055,z+.006,bright));
      finish(box('上段防滑槽',knee+.09,upper-.09,y,y+.002,z-.094,z-.069,dark));
    }

    // 上下段均有高低双扶手。竖向密杆只用在侧向能辨认的上段和屋面入口。
    const tube=new THREE.CylinderGeometry(1,1,1,12);
    function metal(name,a,b,d,m=steel){
      // 扶手使用圆管。标高和粗细在 X 比例修正后计算，避免拐角处圆管变扁。
      if(d<.045)return barrier(campusBeam(g,label+name,a,b,d,m));
      const p=new THREE.Vector3(...a),v=new THREE.Vector3(...b).sub(p);
      const obj=new THREE.Mesh(tube,m);obj.name=label+name;
      obj.position.copy(p).addScaledVector(v,.5);v.x*=sx;
      obj.scale.set(d/2,v.length()+.013,d/2);
      obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
      obj.updateMatrix();
      for(const i of [0,4,8])obj.matrix.elements[i]/=sx;
      obj.matrixAutoUpdate=false;
      g.add(obj);return barrier(obj);
    }
    function joint(x,y,z,side=.048){
      const d=side/sx;
      barrier(box('扶手柱脚',x-d,x+d,y,y+.051,z-side,z+side,steel));
    }
    const h=1.055,left=zLow+.066,right=zHigh-.066,near=knee+.066/sx,far=upper-.066/sx;
    for(const z of [left,right]){
      const x0=foot+.053,x1=z===left?near:knee;
      for(const off of [0,-.161]){
        metal('下段双横扶手',[x0,ground+h+off,z],[x1,deck+h+off,z],off?.036:.059,off?steel:cap);
      }
      // 下段用疏柱和两道腰杆，不横跨转台。最下端向下回收。
      for(const off of [.25,.56])
        metal('下段通长护杆',[x0,ground+rise*.46+off,z],[x1,deck+rise*.46+off,z],.028);
      for(let i=0;i<=6;i++){
        const f=i/6,x=x0+(x1-x0)*f;
        const y=i===6?deck:ground+(1+3*i)*rise;
        metal('下段立柱',[x,y,z],[x,ground+(deck-ground)*f+h,z],.055);
        joint(x,y,z);
      }
    }
    for(const x of [near,far]){
      const z0=x===near?left:zLow-.037,z1=topZ;
      for(const off of [0,-.161,-.82]){
        metal('上段连续扶手',[x,deck+h+off,z0],[x,top+h+off,z1],off?.036:.059,off?steel:cap);
      }
      if(x===far){
        metal('上段起步端柱',[x,deck+dy,z0],[x,deck+h,z0],.056);joint(x,deck+dy,z0);
      }
      for(let i=0;i<upperN;i++)for(const u of [.235,.735]){
        const z=zLow-(i+u)*dz,y=deck+(i+1)*dy;
        const main=i%5===2&&u===.235;
        const level=deck+h+(z0-z)/(z0-z1)*(top-deck);
        metal('上段栏杆竖格',[x,y,z],[x,level-(main?0:.16),z],main?.051:.024);
        if(main)joint(x,y,z);
      }
    }
    // 栏杆一直包到屋面。两端的短折线连接梯段与边栏，楼梯净口保留。
    for(const [a,b] of [[54.30,near],[far,66.50]]){
      const z=18.25,n=Math.ceil((b-a)*sx/.15);
      for(const dir of [0,-.161,-.86]){
        metal('屋面南侧边栏',[a,top+h+dir,z],[b,top+h+dir,z],dir?.036:.059,dir?steel:cap);
      }
      for(let i=0;i<=n;i++){
        const x=a+(b-a)*i/n,post=i%7===0||i===n;
        metal('屋面收口立柱',[x,top,z],[x,top+h-(post?0:.16),z],post?.057:.027);
        if(post)joint(x,top,z);
      }
      const x=a===far?a:b;
      for(const off of [0,-.161,-.82])
        metal('屋面扶手转角',[x,top+h+off,topZ],[x,top+h+(off===-.82?-.86:off),z],off?.036:.059,off?steel:cap);
      metal('屋面收口端柱',[x,top,topZ],[x,top+h,topZ],.057);
    }
    finish(box('屋面入口拼接带',knee,upper,top,top+.002,18.23,18.29,dark));
    batchStaticBoxes(g);
  }
  return {layout,flights,centerZ,centerX,views,starts,build};
})();
