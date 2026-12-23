/* 小学部与风雨操场。8.mp4 15.40 / 52.64 s，9.mp4 52.33 / 56.80 s。
 * 开工前两处斜梯按休息棚处理。斜段方向有影像依据，级数、结构尺寸、隐蔽段换层为估计。 */
const primaryLinks=(()=>{
  const P=CAMPUS_PLAN.primary,ground=P.paving,hall=.06,roof=9.02;
  const group=new THREE.Group();group.name='小学部操场与夹层两侧连接';scene.add(group);
  const mat=(color,hint='tile')=>{
    const m=new THREE.MeshLambertMaterial({color});m.userData.campusSurfaceHint=hint;return m;
  };
  const tile=mat(0xeee9dc),wall=mat(0xd7d5c9),concrete=mat(0xadaca1,'concrete');
  const rubber=mat(0x98534a,'paint'),steel=mat(0x83989e,'metal'),stone=mat(0xb9b9ae,'concrete');
  const top=mat(0xe7e4d6),gray=mat(0x6c7476,'paint'),infill=mat(0x637471,'paint');
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),routes={},stairs={},starts={};
  function box(n,x0,x1,y0,y1,z0,z1,m=tile){
    return campusBox(group,n,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0),m);
  }
  function runMember(n,x,z0,z1,lo,hi,w,h,m){
    const p=campusBox(group,n,x,(lo+hi)/2,(z0+z1)/2,w,h,Math.hypot(z1-z0,hi-lo),m);
    p.rotation.x=-Math.atan((hi-lo)/(z1-z0));return p;
  }
  function rail(n,a,b,y){
    const len=Math.hypot(a[0]-b[0],a[1]-b[1]),posts=Math.ceil(len/1.68);
    for(const h of [.51,1.065])campusBeam(group,n+'横管',[a[0],y+h,a[1]],[b[0],y+h,b[1]],.055,steel);
    for(let j=0;j<=posts;j++){
      const t=j/posts;
      campusBox(group,n+'栏柱',THREE.MathUtils.lerp(a[0],b[0],t),y+.534,THREE.MathUtils.lerp(a[1],b[1],t),.059,1.068,.059,steel);
    }
  }
  function descent(id,x,z,a,e,b,width,count,red=false){
    const step=(a-b)/count,dz=(e-z)/count,dir=Math.sign(dz);
    stairs[id]={x,z0:z,z1:e,high:a,low:b,width,count,rise:step,run:Math.abs(dz)};
    for(let i=0;i<count;i++){
      const v=a-i*step,t=z+dz*i;
      const block=box(id+'踏步',x-width/2,x+width/2,v-step-.057,v,t,t+dz,red?rubber:stone);
      block.userData.primaryTread={id,i,top:v};block.userData.stair={index:count-i,topY:v};
      box(id+'踏步防滑条',x-width/2+.055,x+width/2-.055,v-.009,v+.003,t+dz-.064*dir,t+dz-.025*dir,gray).userData.noSupport=true;
    }
    // 小学部两梯的斜托板比实体踏面低。限制脚下支撑，避免胶囊对斜面法向的补偿抬起脚跟。
    // 保留板底及四周的碰撞，踩踏仍由每一级的水平实体承担。
    const slab=runMember(id+'下托板',x,z,e,a-.17,b-.17,width+.06,.23,concrete);
    if(id.startsWith('小学部'))slab.userData.noSupport=true;
    for(const side of [-1,1]){
      const u=x+side*width/2;
      runMember(id+'瓷砖栏板',u,z,e,a+.314,b+.314,.156,1.30,tile);
      runMember(id+'扶手压顶',u,z,e,a+1.038,b+1.038,.197,.087,wall);
      runMember(id+'不锈钢斜扶手',u-.105*side,z,e,a+1.166,b+1.166,.05,.05,steel);
      for(let j=0;j<=count;j+=2){
        const y=a-j*step;
        campusBox(group,id+'金属短立柱',u-.083*side,y+1.016,z+j*dz,.042,.286,.042,steel);
      }
    }
  }
  function northTurn(name,inside,c){
    // 31 号 9.93–15.83 和 34 开头：斜棚在下一跨开口内，棚脊垂直于跑道。
    // 8 号 7.28 / 15.40 确定向西下，灰棚下口被树遮蔽。阶数与坡比为估计。
    const z=-45.13,x=-98.39,run=.311,count=28,foot=x-run*count,width=2.68;
    const rise=(hall-ground)/count,a=z-width*.5,b=z+width*.5,id=name+'落地段';
    const corner=[inside,hall,z],toe=[foot-.65,ground,z];
    box(name+'转西平台',x,-95.45,hall-.23,hall-.001,a-.08,c-1.368,stone);
    box(name+'灰棚洞口地坪',-95.46,-94.20,hall-.22,hall-.001,a,b,stone);
    box(name+'转西平台外缘',x-.08,x+.08,hall-.18,hall+1.04,b,c-1.26);
    box(name+'转西平台北栏',x,-95.67,hall-.21,hall+1.04,a-.085,a+.085);
    box(name+'转西平台南侧收口',-101.1,x,hall-.18,hall+1.04,c-1.37,c-1.20);
    for(const post of [a,b]){
      box(name+'灰棚门边立柱',-95.81,-95.39,hall,3.51,post-.084,post+.084);
      box(name+'平台转角支柱',x-.119,x+.119,ground,hall-.19,post-.136,post+.136);
    }
    stairs[id]={axis:'x',z,x0:x,x1:foot,high:hall,low:ground,width,count,rise,run};
    for(let i=0;i<count;i++){
      const y=hall-rise*i,u=x-run*i;
      const block=box(id+'踏步',u-run,u,y-rise-.056,y,a,b,stone);
      block.userData.primaryTread={id,i,top:y};block.userData.stair={index:count-i,topY:y};
      box(id+'踏步防滑条',u-run+.031,u-run+.069,y-.01,y+.002,a+.08,b-.08,gray).userData.noSupport=true;
    }
    const pitch=Math.atan2(hall-ground,x-foot),length=Math.hypot(x-foot,hall-ground);
    function slope(label,v,w,y,d,m){
      const part=campusBox(group,label,(x+foot)/2,(ground+hall)*.5+y,v,length,d,w,m);
      part.rotation.z=pitch;return part;
    }
    slope(id+'下托板',z,width+.06,-.172,.265,concrete).userData.noSupport=true;
    for(const sign of [-1,1]){
      const side=z+sign*width*.5;
      slope(id+'瓷砖栏板',side,.151,.32,1.25,tile);
      slope(id+'扶手压顶',side,.178,1.008,.076,wall);
      slope(id+'金属斜扶手',side-.085*sign,.045,1.192,.052,steel);
      for(let i=0;i<=count;i+=2){
        const u=x-i*run,y=hall-rise*i;
        box(id+'金属短立柱',u-.021,u+.021,y+.969,y+1.18,side-.086*sign-.021,side-.086*sign+.021,steel);
      }
    }
    const h=3.34,blue=windPaint(0x94b7c7,'metal'),rod=windPaint(0x78858b,'metal');
    // 浅弧形板、窄边和洞口桁架。固定白墙上的小雨棚不能与梯口的长棚混用。
    const crown=offset=>h-.22*(offset/1.66)**2;
    // 用同一断面沿斜坡挤出完整弧板。横断面相邻条带共享顶点，入口平段接到临跑道门架。
    const contour=[];
    for(let i=0;i<=16;i++){
      const off=-1.66+i*3.32/16;
      contour.push(new THREE.Vector2(off,crown(off)));
    }
    const outline=contour.concat([...contour].reverse().map(p=>new THREE.Vector2(p.x,p.y-.063)));
    function awning(n,u,v,y1,y2){
      const geo=new THREE.ExtrudeGeometry(new THREE.Shape(outline),{depth:1,bevelEnabled:false});
      const attr=geo.attributes.position;
      for(let i=0;i<attr.count;i++){
        const t=attr.getZ(i);
        attr.setXYZ(i,u+(v-u)*t,y1+(y2-y1)*t+attr.getY(i),z+attr.getX(i));
      }
      geo.computeVertexNormals();
      const plate=new THREE.Mesh(geo,blue);
      plate.name=n;group.add(plate);
    }
    awning('小学部北梯外侧薄雨棚',x,foot,hall,ground);
    awning('北梯洞口雨棚平段',-95.80,x,hall,hall);
    for(const v of [z-1.54,z+1.54]){
      for(const y of [.077,.341])slope('北梯棚纵向边杆',v,.065,crown(1.54)-y,.061,rod);
      for(let j=0;j<14;j++){
        const start=x-2*run*j,level=hall-2*rise*j+crown(1.54);
        campusBeam(group,'北梯雨棚斜腹杆',[start,level-(j%2?.341:.077),v],
          [start-2*run,level-2*rise-(j%2?.077:.341),v],.042,rod);
      }
      for(const i of [0,14,28]){
        const u=x-i*run,y=hall-i*rise;
        box('小学部北梯檐下短柱',u-.053,u+.053,ground,y+crown(1.54)-.046,v-.054,v+.054,rod);
      }
    }
    for(const i of [-1,0,14,28]){
      const u=i<0?-95.86:x-i*run,y=i<0?hall:hall-i*rise;
      box('北梯棚口横弦',u-.038,u+.038,y+2.81,y+2.88,z-1.54,z+1.54,rod);
      for(let j=0;j<8;j++){
        const from=-1.54+j*.385,to=from+.385;
        campusBeam(group,'北梯棚口弧架',[u,y+crown(from)-.063,z+from],[u,y+crown(to)-.063,z+to],.046,rod);
        campusBeam(group,'北梯棚口斜杆',[u,y+(j%2?2.85:crown(from)-.083),z+from],
          [u,y+(j%2?crown(to)-.083:2.85),z+to],.032,rod);
      }
    }
    return [corner,toe,[foot-.65,ground,z+4.96]];
  }
  // 两张地形均有真洞，场地以实体铺面接住；不在原地坪上叠一张下沉贴图。
  const {west:W,east:E,north:N,south:S}=P;
  box('小学部场下基层',W,E,ground-.29,ground,N,S,concrete);
  // 校舍后方与北梯只在落地端扩出小块平台，避免削去北侧原建筑地基。
  const J=P.pocketSide,K=P.northPocket;
  box('北梯落脚平台',J,E,ground-.29,ground,K,N);
  box('小学部北侧挡土墙',W,J,ground-.08,.08,N,N+.16);
  box('小学部北梯平台外墙',J,E,ground-.08,.08,K,K+.16);
  box('小学部北梯平台转角',J,J+.16,ground-.08,.08,K,N+.16);
  box('小学部南侧挡土墙',W,E,ground-.08,.08,S-.17,S);
  // 下场两条宽阶接入侧路的区间不能留原来的五米挡墙。
  const topGap=PRIMARY_COURT.frame[0],lowGap=PRIMARY_COURT.frame.at(-1);
  for(const [a,b]of [[N+2.34,lowGap[1]],[topGap[1],S]]){
    box('小学部西侧挡土墙',W,W+.15,ground-.08,.08,a,b);
    rail('小学部西侧护栏',[W,a],[W,b],.08);
  }
  rail('小学部北侧护栏',[W,N],[J,N],.08);
  rail('小学部北侧护栏',[J,N],[J,K],.08);
  rail('小学部北侧护栏',[J,K],[E,K],.08);
  rail('小学部南侧护栏',[W,S],[E,S],.08);
  // 斜接段借场边空带回到现有地坪。坡向和长度按场地空间估计，不作为实测坡度。
  const start=W+1.68,end=start+36.40,z0=N+.38,z1=N+2.32;
  box('小学部边坡上平台',W,start,ground,-.014,z0,z1,stone);
  const slope=Math.atan2(-.014-ground,end-start);
  const ramp=campusBox(group,'小学部场边缓坡',(start+end)/2-.098*Math.sin(slope),(ground-.014)/2-.098*Math.cos(slope),
    (z0+z1)/2,Math.hypot(end-start,ground+.014),.196,z1-z0,stone);
  ramp.rotation.z=-slope;
  box('小学部缓坡后基座',W,end,ground-.02,-.02,N+.16,z0,concrete);
  for(const z of [z0,z1]){
    for(const h of [.54,1.04])campusBeam(group,'小学部坡边横杆',[start,h-.014,z],[end,h+ground,z],.053,steel);
    for(let k=0;k<=14;k++)campusBox(group,'小学部坡道立柱',THREE.MathUtils.lerp(start,end,k/14),
      THREE.MathUtils.lerp(-.014,ground,k/14)+.52,z,.06,1.04,.06,steel);
    rail('小学部缓坡引导栏',[W,z],[start,z],-.014);
  }
  routes.ramp=[[W-1,-.02,(z0+z1)/2],[start,-.014,(z0+z1)/2],[end+.8,ground,(z0+z1)/2]];
  // 檐下整段柱网。跑道侧可看到有层次的窗洞，保留首层从高窗向外的采光。
  // 21、24、31 的低栏斜板贴着场内侧柱列，而 8、9 号片中的顶棚压在外侧。
  // 北侧短平台外缘在‘发展’之间，内跑从平台到直道，续行一跨转西。不可把雨棚沿 Z 展开。
  const x=-99.68,inside=-96.82,width=2.80,ledge=x-width/2;
  const configs=[['north','北',-41.48,-1,-30.8,-20.4,2],['south','南',33.56,1,12.1,30.3,4]];
  for(const [id,label,c,dir,lo,hi,bays] of configs){
    const name='小学部'+label+'梯',deck=c-dir*1.31,north=id==='north';
    // 9 号与 24 号给出的南梯外、内斜边落在不同 X，半平台之后放宽到两边柱线。
    // 南梯在双桶旁接室内，外侧落场的最后一跑留在二楼接桥以北。
    const half=north?5.65:5.26,split=north?-30.10:22.27;
    // 南梯上跑每级 30 cm，略大于脚尖前探 29.5 cm，避免回程帧提前跨到第二级。
    const turn=north?-27.90:20.874,start=north?-21.634:14.574;
    const nUp=north?20:21,nDown=52-nUp;
    // 9 号仰视约束外侧栏板，31 / 21 两段反看内缘。坡长与左右边界分开拟合。
    const west=north?ledge:-100.70,east=north?-96.55:-95.52;
    const center=(west+east)/2,span=east-west;
    const cross=c+1.31*dir,bottom=cross+28*.300*dir;
    const startZ=start-dir*(id==='north'?.62:.84);
    const railSide=(u,v,y,side)=>box(name+'平台矮栏',side-.08,side+.08,y,y+1.05,u,v,tile);
    // 从屋面侧门横穿到梯轴，顶棚仅包住梯头，不在斜跑上留原来的水平底板或长椅。
    const far=start-dir*(id==='north'?1.2:1.68);
    box(name+'屋面接入板',ledge-.09,-96.99,roof-.275,roof-.001,far,start+.016*dir,stone);
    const a=Math.min(far,start),b=Math.max(far,start);
    for(const [j,k] of [[lo,a],[b,hi]])if(k-j>.02)rail(name+'屋面临空',[-97.98,j],[-97.98,k],roof);
    box(name+'上平台端栏板',ledge-.1,-98.02,roof,roof+1.05,far-.073,far+.073,tile);
    railSide(far,start,roof,ledge);
    descent(name+'上段',x,start,roof,turn,half,width,nUp);
    box(name+'横接半层平台',ledge-.08,inside+width/2+.08,half-.24,half,turn,split,stone);
    for(const edge of [ledge,inside+width*.5])railSide(turn,split,half,edge);
    box(name+'半平台内侧栏墙',inside-width*.5,inside+width*.5,half-.18,half+1.04,turn-.08,turn+.08);
    if(west>ledge+.03)box(name+'半平台外侧栏墙',ledge,west,half-.18,half+1.04,split-.08,split+.08);
    box(name+'半平台临墙栏板',east,inside+width/2,half-.18,half+1.04,split-.08,split+.08);
    descent(name+'下段',center,split,half,deck,hall,span,nDown);
    // 31 号可见灰色梯底和斜板，横向开口保留在脚部。外场一面以实墙保护梯底。
    box(name+'梯下侧墙',west,west+.14,ground,half,turn,split,concrete);
    box(name+'场内侧端墙',west,east,-.10,half-.23,turn-.079,turn+.079,wall);
    box(name+'承台底部白边',west-.07,east+.07,half-.37,half-.24,turn,split,tile);
    // 内侧从踏步到跑道的水平间隙留在梯脚铺面内，顶端有白色栏墙。
    for(const u of [west,east])
      campusBeam(group,name+'平台上扶管',[u,half+1.19,turn],[u,half+1.19,split],.053,steel);
    box(name+'底层封边',west,west+.14,ground,hall+.13,split,deck,concrete);
    // 31 号 3.8 秒能透视到梯板背面。梯下凹位有铺装，外侧仅端部实墙。
    box(name+'梯下铺装',west+.03,inside+1.46,hall-.146,hall,split,deck,windPaint(0x92b1ad,'concrete'));
    // 逐级侧推校验中，水平 1.79 米墙帽会从低端穿出踏面。按真实斜底把封边收在板下。
    const pitch=(half-hall)/(deck-split),height=1.79;
    const cut=split+(half-height-.34)/pitch,tip=deck-.34/pitch;
    const skirt=new THREE.ExtrudeGeometry(new THREE.Shape([[split,hall],[tip,hall],[cut,height],[split,height]]
      .map(([z,h])=>new THREE.Vector2(-z,h))),{depth:.12,steps:1,bevelEnabled:false});
    skirt.rotateY(Math.PI/2);
    const panel=new THREE.Mesh(skirt,tile);panel.name=name+'梯下封边';panel.position.x=west+.01;
    panel.userData.noSupport=true;group.add(panel);
    box(name+'梯底踢脚',east-.055,east+.066,hall,hall+.19,split,deck,tile).userData.noSupport=true;
    box(name+'梯底端柱',east-.17,east+.08,hall,half,split-.124,split+.124,tile);
    runMember(name+'深色斜底',center,split,deck,half-.341,hall-.341,span-.09,.11,concrete);
    // 平台侧外挑柱完结在墙后。横梁位置与两扇门宽均为推估。
    const entry=north?-45.13:c;
    if(north)for(const offset of [-1,1]){
      const uz=entry+offset*1.125;
      box(name+'敞开门端',-95.81,-95.69,hall,hall+2.18,uz-.022,uz+.022,steel);
      for(const y of [.19,.71,1.82,2.15])
        box(name+'敞开门横档',-95.78,-94.59,y,y+.029,uz-.021,uz+.021,steel);
      for(let j=0;j<=10;j++){
        const ux=-95.78+j*.118;
        box(name+'敞开门竖管',ux,ux+.018,hall+.126,2.19,uz-.013,uz+.013,steel);
      }
    }
    box(name+'穿墙平台',ledge-.09,north?-95.43:-93.99,hall-.242,hall-.001,c-1.37,c+1.37,stone);
    railSide(deck,cross,hall,ledge);
    let tail;
    if(north)tail=northTurn(name,inside,c);
    else{
      descent(name+'落地段',x,cross,hall,bottom,ground,width,28,true);
      // 短落脚面朝场内转西，直行方向以低廊北侧的实墙收住；与小路下行梯分开。
      box(name+'小场转向平台',ledge-.67,x+1.52,ground-.20,ground,bottom,44.77,stone);
      box(name+'转角内衬墙',x+1.32,x+1.51,ground,1.04,bottom-.19,44.77,wall);
      box(name+'转角止步栏板',ledge-.71,x+1.5,ground,ground+1.13,44.66,44.83);
      box(name+'转角栏板压顶',ledge-.74,x+1.54,ground+1.13,ground+1.20,44.64,44.83,stone);
      tail=[[x,hall,c],[x,ground,bottom+.73*dir],[-105,ground,bottom+.73*dir]];
    }
    for(const s of [-1,1]){
      const z=entry+s*1.307;
      box(name+'门洞白边',-96.05,-95.36,hall,2.8,z-.06,z+.06);
      if(!north&&s===dir)box(name+'门口收边',x+1.42,-95.87,hall,hall+1.035,z-.07,z+.07);
    }
    // 顶棚跨度据 8 号片西沿两端房架，山墙网面由原屋顶围网在棚前断开。
    box(name+'薄顶',-101.62,-96.65,roof+2.99,roof+3.19,lo-.30,hi+.30,campusRoofFinish('dark'));
    for(const side of [-101.28,-96.91]){
      box(name+'顶棚白檐',side-.13,side+.13,roof+2.72,roof+3.065,lo,hi);
      for(let i=0;i<=bays;i++){
        const z=lo+(hi-lo)*i/bays;
        box(name+'棚柱',side-.128,side+.128,side<-100?ground:roof,roof+3.05,z-.15,z+.15);
      }
      if(side<-100)box(name+'棚侧实栏板',side-.074,side+.074,roof-.44,roof+.98,lo,hi);
    }
    // 9 号 57.53 秒。两亭下方仍是浅色柱间格，不能把栏板以上留成无边框开洞。
    const sill=north?7.85:7.16;
    box(name+'梯亭下挂白梁',-101.39,-101.16,sill,roof-.425,lo,hi,tile);
    for(let i=0;i<=bays*2;i++){
      const z=lo+(hi-lo)*i/(2*bays);
      if(i%2)box(name+'外侧梯窗立梃',-101.401,-101.19,3.73,sill,z-.158,z+.158,tile);
      if(i%2===0)box(name+'梯亭外沿封柱',-101.434,-101.378,3.73,roof+.98,z-.156,z+.156,tile);
    }
    // 斜栏上方在暗部可见线状扶手和短支杆。只做影像可定位的一侧。
    const railX=west+.041;
    for(const [u,v,head,foot]of [[start,turn,roof,half],[turn,split,half,half],[split,deck,half,hall]]){
      const side=u===start?ledge+.041:railX;
      runMember(name+'小场侧上扶管',side,u,v,head+1.826,foot+1.826,.05,.055,steel);
      const spans=Math.ceil(Math.abs(v-u)/2.08);
      for(let j=0;j<spans;j++){
        const z=THREE.MathUtils.lerp(u,v,j/spans),base=THREE.MathUtils.lerp(head,foot,j/spans);
        box(name+'小场侧扶手支杆',side-.027,side+.027,base+1.013,base+1.826,z-.027,z+.027,steel);
      }
    }
    box(name+'小场侧扶管端杆',railX-.027,railX+.027,hall+1.016,hall+1.827,deck-.027,deck+.027,steel);
    if(!north)box(name+'上扶管换段收边',ledge,railX,half+1.801,half+1.851,turn-.026,turn+.026,steel);
    for(const z of [turn,split]){
      for(const u of [ledge,east])box(name+'半层承托柱',u-.113,u+.113,ground,half-.225,z-.11,z+.11);
    }
    const a1=[-93.18,hall,entry];
    const lane=north?-97.60:center,low=[lane,hall,c],m=(turn+split)/2;
    routes[id]=[[-96.14,roof,startZ],[x,roof,startZ],[x,half,m],[lane,half,m],low,...tail];
    routes[id+'Door']=north?[a1,...tail]:[a1,low,...tail];
    starts['primary-'+id]=[V(...routes[id][0]),V(...routes[id][1])];
  }
  // 9 号片 56.8 秒两梯之间的实栏板与立柱。两端在梯段外缘收口。
  for(let i=0;i<=9;i++){
    const z=-20.2+i*3.56,u=-101.22;
    box('小场侧外廊白柱',u-.125,u+.125,ground,8.78,z-.133,z+.133);
    box('小场侧廊下窗间柱',-98.14,-97.84,ground,8.80,z-.125,z+.125);
    if(i===9)continue;
    box('小学部侧长廊板梁',u,-97.94,1.96,2.27,z,z+3.56,wall);
    box('小场柱廊侧红脚线',u-.082,u+.071,ground+.01,ground+.32,z,z+3.56,rubber);
    box('小场柱廊白檐',u-.10,-97.97,8.45,9.02,z,z+3.56,tile);
    box('小学部临场展板边框',u-.014,u+.038,ground+.51,ground+2.52,z+.33,z+3.23,concrete);
    box('小学部临场展板',u-.038,u-.009,ground+.59,ground+2.43,z+.42,z+3.14,infill);
  }
  // 西面阶梯栏板后的连接带。9.mp4 56.80，前沿白色字带在斜栏前方连续经过两座梯亭。
  // 只在实面上绘字，梯段和上下可见的开口仍由几何决定。
  const fasciaX=-101.54;
  box('两梯间通长栏板',fasciaX,fasciaX+.17,1.98,3.74,-36.1,31.70);
  box('两梯间白色栏板压顶',fasciaX-.042,fasciaX+.208,3.74,3.81,-36.1,31.70,top);
  for(const [str,start,pitch]of [['发展体育运动',-33.24,4.34],['增强人民体质',2.16,4.67]]){
    const board=makeTex(3072,192,(g,w,h)=>{
      g.fillStyle='#eee9dc';g.fillRect(0,0,w,h);
      g.fillStyle='#9f2b39';g.font='bold 150px "Microsoft YaHei",sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      Array.from(str).forEach((letter,i)=>g.fillText(letter,w*(i+.5)/6,h*.52));
    });
    const line=new THREE.Mesh(new THREE.PlaneGeometry(6*pitch,1.57),new THREE.MeshLambertMaterial({map:board}));
    line.rotation.y=-Math.PI/2;line.position.set(fasciaX-.009,2.86,start+pitch*2.5);
    line.name='小场两梯间红字 · '+str;line.userData.noCollision=true;group.add(line);
  }
  // 校门侧斜梯和有顶通廊在平层互通。内侧原两段分别接场内与门厅前坪。
  const gate=WF.roofStairX,mid=WF.mezzanineY,head=WF.z1+2,join=head+26*.30,leave=join+2.36,foot=leave+24*.30;
  descent('校门侧外梯上段',gate,head,roof,join,mid,WF.stairWidth,26);
  box('校门侧外梯转入平台',-49.24,gate+1.47,mid-.23,mid,join,leave,stone);
  box('校门侧平台侧栏板',gate+1.39,gate+1.55,mid-.22,mid+1.04,join,leave);
  for(const z of [join+.19,leave-.19])for(const dx of [-1.33,1.33])
    box('校门侧梯台柱',gate+dx-.13,gate+dx+.13,-.02,mid-.20,z-.13,z+.13);
  descent('校门侧外梯下段',gate,leave,mid,foot,-.02,WF.stairWidth,24);
  // 2.mp4 23.77 秒、8.mp4 15.40 秒，深色折坡顶横跨内廊及外段，在脚部接续平檐。
  const shade=campusRoofFinish('dark'),rim=mat(0xe6e4db),gateTop=[
    [head-.48,12.30],[head+1.12,12.30],[join,10.10],[leave,10.10],[foot,8.52]
  ];
  const xLeft=-53.1,xRight=-46.02;
  for(let i=1;i<gateTop.length;i++){
    const [a,u]=gateTop[i-1],[b,v]=gateTop[i];
    runMember('校门连廊分坡深色屋面',(xLeft+xRight)*.5,a,b,u,v,xRight-xLeft,.217,shade);
    for(const x of [xLeft,xRight]){
      runMember('校门梯折线白色封檐',x,a,b,u-.105,v-.105,.19,.409,rim);
      runMember('校门梯屋面边条',x,a,b,u+.139,v+.139,.109,.094,concrete);
      box('校门梯口白框',x-.101,x+.101,-.02,v-.124,b-.124,b+.124);
    }
  }
  runMember('校门外梯下口小雨棚',gate,foot,foot+1.65,8.52,8.52,3.36,.216,shade);
  const midZ=(join+leave)/2;
  routes.gate=[[gate,roof,head-1],[gate,mid,midZ],[gate,-.02,foot+1]];
  // 校门上层通廊在横栏前结束。场内绿带与之分层，分别可步行。
  routes.hall=[routes.gate[1],[-51,mid,midZ],[-51,mid,45.5],[-51,mid,43.75]];
  routes.apron=[[-51,.092,33.60],[-51,.092,39.81],[-51,.092,42.52],[-49.73,.092,42.52]];
  starts['primary-gate']=[V(...routes.gate[0]),V(...routes.gate[2])];
  for(const [id,r]of Object.entries(routes))routes[id]=r.map(p=>V(...p));
  starts['primary-ramp']=[routes.ramp[0],routes.ramp[2]];
  group.userData.layout={estimated:true,primary:P,stairs,gateTop};
  batchStaticBoxes(group);
  return {routes,starts,stairs,group,gateTop};
})();
