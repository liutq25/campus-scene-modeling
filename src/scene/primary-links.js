/* 小学部与风雨操场。8.mp4 15.40 / 52.64 s，9.mp4 52.33 / 56.80 s。
 * 10.mp4 6.83 秒及本轮两张标注限定白墙、西边线与南梯终点。级数、净宽和构造尺寸为估计。 */
const primaryLinks=(()=>{
  const P=CAMPUS_PLAN.primary,ground=P.paving,hall=.06,roof=9.02;
  const group=new THREE.Group();group.name='小学部操场与夹层两侧连接';scene.add(group);
  const mat=(color,hint='tile')=>{
    const m=new THREE.MeshLambertMaterial({color});m.userData.campusSurfaceHint=hint;return m;
  };
  const tile=mat(0xeee9dc),wall=mat(0xd7d5c9),concrete=mat(0xadaca1,'concrete');
  const rubber=mat(0x98534a,'paint'),steel=mat(0x83989e,'metal'),stone=mat(0xb9b9ae,'concrete');
  const top=mat(0xe7e4d6),gray=mat(0x6c7476,'paint');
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
    box(name+'转西平台外缘',edge,edge+.16,hall-.18,hall+1.04,b,c-1.37);
    box(name+'转西平台北栏',x,-95.67,hall-.21,hall+1.04,a-.085,a+.085);
    for(const post of [a,b]){
      box(name+'灰棚门边立柱',-95.81,-95.39,hall,3.51,post-.084,post+.084);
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
  box('小学部北梯平台外墙',J,E,ground-.08,.08,K,K+.16);
  box('小学部南侧挡土墙',W,E,ground-.08,.08,S-.17,S);
  // 下场两条宽阶接入侧路的区间不能留原来的五米挡墙。
  const topGap=PRIMARY_COURT.frame[0],lowGap=PRIMARY_COURT.frame.at(-1);
  for(const [a,b]of [[PRIMARY_APPROACH.westStop,lowGap[1]],[topGap[1],S]]){
    box('小学部西侧挡土墙',W,W+.15,ground-.08,.08,a,b);
    rail('小学部西侧护栏',[W,a],[W,b],.08);
  }
  rail('小学部北侧护栏',[J,K],[E,K],.08);
  rail('小学部南侧护栏',[W,S],[E,S],.08);
  // 通往体育馆的短坡在侧巷中。北面是球场边的平铺通道，不沿整条弧线架长坡。
  routes.ramp=primaryApproach.routes.ramp.map(p=>p.toArray());
  // 西沿在球场轮廓内：顶板开口与上跑使用同一组数值。两梯各自向外端下行。
  // 31 和 34 号中的北梯再向西下灰棚。南梯只接 21、24 号的双桶直道。
  const {west:edge,lip,flights}=WIND_EDGE;
  const ledge=edge+.37,inner=lip-.23,x=(inner+ledge)/2,width=inner-ledge;
  // 9 号 56.83 和 10 号 6.83，同一立面以墙脚和屋沿作高差参照。
  // 字带底、顶估值各约有 0.35 m 不确定度。上沿的单管绕到南端斜边。
  const bandBottom=1.63,bandTop=4.10;
  for(const stair of flights){
    const {id,label,c,dir,lo,hi,bays,start,turn,split,half,nUp,east}=stair;
    const name='小学部'+label+'梯',deck=c-dir*1.31,north=id==='north',cross=c+dir*1.31;
    const west=ledge,center=(west+east)/2,span=east-west;
    const lane=north?-96.64:center,entry=north?-45.13:c;
    const startZ=start-dir*(north?.66:.84),end=north?stair.cut[0]:stair.cut[1];
    const railSide=(u,v,y,side)=>box(name+'平台矮栏',side-.072,side+.072,y,y+1.05,u,v,tile);
    // 场地一侧平进；顶棚压在女儿墙上。井口留在边线与球场外线之间。
    const far=north?hi:lo;
    box(name+'屋面接入板',edge+.15,edge+1,roof-.02,roof,far,start,stone);
    box(name+'梯井内护栏板',lip,lip+.128,roof-.10,roof+.99,start,end);
    box(name+'梯井内压顶',lip-.01,lip+.138,roof+.99,roof+1.07,start,end,top);
    box(name+'梯井端栏板',edge+.15,lip+.123,roof-.13,roof+.99,end,end+dir*.151);
    box(name+'梯井端压顶',edge+.14,lip+.138,roof+.99,roof+1.07,end,end+dir*.161,top);
    descent(name+'上段',x,start,roof,turn,half,width,nUp);
    box(name+'横接半层平台',west-.08,east+.08,half-.24,half,turn,split,stone);
    for(const side of [west,east]){
      railSide(turn,split,half,side);
      const u=side+(side===west?.105:-.105);
      campusBeam(group,name+'平台上扶管',[u,half+1.166,turn],[u,half+1.166,split],.05,steel);
    }
    // 上窄下宽，围护只封内侧台阶差。通往下跑的整块平台无横墙。
    box(name+'半平台内侧栏墙',inner-.06,east+.067,half-.18,half+1.04,turn-.078,turn+.078);
    campusBeam(group,name+'平台扶管转角',[inner-.105,half+1.166,turn],[east-.105,half+1.166,turn],.05,steel);
    descent(name+'下段',center,split,half,deck,hall,span,52-nUp);
    box(name+'场内侧端墙',west,east,-.10,half-.23,turn-.079,turn+.079,wall);
    box(name+'承台底部白边',west-.07,east+.07,half-.37,half-.24,turn,split,tile);
    // 31 号 3.8 秒可见斜底，墙头收在坡底以内。
    box(name+'梯下铺装',edge+.29,-95.86,hall-.146,hall-.003,turn,deck,windPaint(0x92b1ad,'concrete'));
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
    box(name+'穿墙平台',edge+.29,-95.87,hall-.242,hall-.001,c-1.37,c+1.37,stone);
    railSide(deck,cross,hall,ledge);
    let tail;
    if(north)tail=northTurn(name,lane,c);
    else{
      // 在双桶一侧的直道结束。远处的彩色直梯属于小学部连廊。
      box(name+'场内端栏板',ledge,-95.58,hall-.09,hall+1.03,cross-.09,cross+.084,tile);
      box(name+'场内端压顶',ledge,-95.58,hall+1.03,hall+1.106,cross-.115,cross+.117,top);
      tail=[[-93.18,hall,entry]];
    }
    for(const side of [-1,1]){
      const z=entry+side*1.307;
      // 入口侧门垛跟随下跑内侧，不能把门边留在最后一级的走线上。
      const postX=north||side>0?-95.705:east;
      box(name+'门洞白边',postX-.126,postX+.126,hall,2.8,z-.06,z+.06);
    }
    // 8 号 15.40、52.64 的两座顶棚。棚柱落在屋面或井边实栏上，场外没有一列支脚。
    // 正反斜拍及运动会由西向东推进的 189–190 秒。北侧两格、南侧四格。
    // 只有屋板挖空处补至板底。原来整条侧墙与厚屋板共面，远看闪成一条灰边。
    const [openA,openB]=stair.cut;
    const head=roof+2.719,ledgeY=roof+1.142;
    box(name+'薄顶',edge,lip+.21,roof+3.051,roof+3.19,lo-.16,hi+.16,campusRoofFinish('dark'));
    box(name+'棚侧实栏板',edge,edge+.219,roof-.02,ledgeY-.113,lo,hi);
    box(name+'梯井侧面补边',edge,edge+.219,8.5,roof-.02,openA,openB);
    box(name+'梯亭窗底压边',edge,edge+.291,ledgeY-.113,ledgeY,lo,hi,top);
    box(name+'梯亭白色额枋',edge,edge+.062,head,roof+3.051,lo-.067,hi+.067);
    box(name+'薄顶滴水线',edge,edge+.198,roof+3.19,roof+3.254,lo-.19,hi+.19,wall);
    for(const side of [edge+.135,lip+.109]){
      const outer=side<ledge;
      box(name+'顶棚白檐',side-.122,side+.122,head,roof+3.051,lo,hi);
      // 前柱增厚，后柱停在原轴线上，靠球场的平进通道净宽不变。
      for(let i=0;i<=bays;i++){
        const z=lo+(hi-lo)*i/bays,w=outer?(i===0||i===bays ? .438 : .262):.121;
        const z0=outer?Math.max(lo,z-w):z-w,z1=outer?Math.min(hi,z+w):z+w;
        if(outer){
          box(name+'棚柱',edge,edge+.25,ledgeY,head,z0,z1);
          if(i){
            const prev=lo+(hi-lo)*(i-1)/bays+(i===1?.438:.262);
            const sillEdge=box(name+'梯亭横窗内口',edge+.246,edge+.34,ledgeY-.067,ledgeY-.014,prev,z0,wall);
            sillEdge.userData.noSupport=true;
          }
        }else box(name+'棚柱',side-.103,side+.103,roof-.02,roof+3.051,z0,z1);
      }
    }
    for(const z of [lo-.085,hi+.085])
      box(name+'梯亭端檐',edge+.018,lip+.213,head+.022,roof+3.051,z-.083,z+.083);
    // 弧道上方两道斜栏按各自真实踏步的起止点对齐。侧墙在屋面外缘之内。
    for(const [a,b,y0,y1] of [[start,turn,roof,half],[split,deck,half,hall]]){
      runMember(name+'白砖斜帮',ledge-.118,a,b,y0+.343,y1+.343,.092,1.315,top).userData.noSupport=true;
      runMember(name+'梯帮上缘',ledge-.121,a,b,y0+1.017,y1+1.017,.115,.073,wall).userData.noSupport=true;
    }
    box(name+'转向平台外沿',ledge-.162,ledge-.03,half-.225,half+1.035,turn,split,top).userData.noSupport=true;
    const sill=north?7.85:7.16;
    box(name+'梯亭下挂白梁',edge+.008,edge+.172,sill,8.5,lo,hi,tile);
    for(let i=0;i<=bays*2;i++){
      const z=lo+(hi-lo)*i/(2*bays);
      box(name+'外侧梯窗立梃',edge+.014,edge+.195,bandTop+.07,sill,z-.145,z+.145,tile);
    }
    const a1=[-93.18,hall,entry],low=[lane,hall,c],m=(turn+split)/2;
    routes[id]=[[-94.20,roof,startZ],[x,roof,startZ],[x,half,m],[lane,half,m],low,...tail];
    routes[id+'Door']=north?[a1,...tail]:[a1,low];
    starts['primary-'+id]=[V(...routes[id][0]),V(...routes[id][1])];
  }
  // 字带与井口都以西沿实面定位。与球场之间保留内凹的高窗。
  const guardY=bandTop+1.03;
  box('字带上沿横扶管',edge+.092,edge+.146,guardY,guardY+.054,-36.1,31.70,steel);
  for(let i=0;i<=21;i++){
    const z=-36.1+i*67.8/21;
    box('字带扶管支杆',edge+.095,edge+.144,bandTop+.04,guardY,z-.024,z+.024,steel);
  }
  const fasciaX=edge+.028;
  box('两梯间通长栏板',fasciaX,fasciaX+.164,bandBottom,bandTop,-36.1,31.70);
  box('两梯间白色栏板压顶',edge,edge+.209,bandTop,bandTop+.07,-36.1,31.70,top);
  const frontA=WIND_EDGE.north.hi,frontB=WIND_EDGE.south.lo;
  for(let i=0;i<=9;i++){
    const z=frontA+(frontB-frontA)*i/9;
    if(i&&i<9)box('两梯间上层窗梃',edge+.038,edge+.207,bandTop+.07,8.51,z-.15,z+.15);
  }
  // 10.mp4 06.84 近景：下段是白色实墙，窗洞在墙头与字带之间。
  // 9.mp4 56.83 反看也有整排展板。按 10 号片浅蓝版取色，不抄无法辨认的小字。
  // 装饰层位于球场内，后方下穿公路仍沿用原来的灰色挡墙和路侧净空。
  const enamel=windPaint(0xfdfcf9,'tile',0x75777b),trim=windPaint(0xe7e8e5,'tile',0x565a5e);
  const recessShade=windPaint(0x474449,'paint',0x1d1b1f),frame=windPaint(0xb4bfc1,'metal');
  const bottom=ground-.035,sill=ground+3.70,lintelY=bandBottom-.21;
  const front0=-42.85,front1=39.12,back=E-.006;
  // 9 号 56.37–57.25 秒的左半面和 10 号 6.87–7.09 秒的右半面
  // 以“关爱学生”、三块篮板和横字相互对位。窗距按透视估算，不改上方两梯的定位。
  box('小场临场白瓷砖墙',edge+.083,back,bottom,sill,front0,front1,enamel);
  box('小场白墙北端收口',edge+.083,back,bottom,hall,-43.70,front0,enamel);
  box('小场南端转角内梁',edge+.225,back,sill,hall,34.93,front1,enamel);
  box('小场白墙南端转角',edge+.083,back,bottom,hall,front1,CAMPUS_PLAN.schoolPath.north-.02,enamel);
  box('小场白墙窗台挑边',edge+.025,back,sill,sill+.102,front0,front1,trim);
  // 窗台往里是一段暗色凹口。下穿挡墙与室内铺面在此换层，内衬避免亮楼板切过窗洞。
  // 梯脚附近缩短凹口，不伸进现有梯帮。可见灯点仅用发光面，不加全场灯光。
  const lamp=windPaint(0xeee6cd,'paint',0xc2b58a);
  box('小场下层窗顶白梁',edge+.036,edge+.222,lintelY,bandBottom,front0,front1,trim);
  // 两侧靠近梯段的凹窗缩浅，避免窗背、平台边和栏板互相穿出。
  // 地面至展板的净高、墙厚、窗台和分格为照片比例推估。窗间墙从砖墙起，不向跑道另立小柱。
  const spans=[[front0,-32.24,2],[-32.24,1.04,6],[1.04,front1,8]];
  const art=[0,1,2,3].map(k=>{
    const paper=makeRecipe(512,208,(c,w,h)=>{
      c.fillStyle=['#ebf5f7','#f1f6ef','#eaf2f6','#eef6f4'][k];c.fillRect(0,0,w,h);
      c.fillStyle='#94c4ce';c.fillRect(0,0,w,8);c.fillRect(0,h-10,w,10);
      const palette=['#849da9','#afc9c0','#aac4cf','#d9b997','#89998d','#e1cd9f'];
      for(let i=0;i<4;i++){
        const u=14+i*124,dy=(i+k)%2?0:59;
        c.fillStyle=i%2?'#aa5653':'#466f80';c.fillRect(u,19,54+6*((k+i)%6),7);
        c.fillStyle=palette[(k+i)%6];c.fillRect(u,38+dy,105,71);
        c.fillStyle=palette[(k+i+2)%6];c.fillRect(u+9,75+dy,64,30);
        c.fillStyle='rgba(64,91,94,.44)';
        for(let j=0;j<5;j++)c.fillRect(u,54+11*j+(dy===0?75:-13),100-(i+j+k)%4*6,3);
      }
    });
    return new THREE.MeshLambertMaterial({map:paper,emissive:0x575a58});
  });
  // 暗处及被球架遮挡的三个字组按相邻帧补读，最北端没有可读字的地方留白。
  const headings=['举止文明','严于律己','知荣明耻','终身学习','为人师表','教书育人',
    '关爱学生','爱岗敬业','爱国守法','富强民主','文明和谐','自由平等','公正法治','爱国敬业','诚信友善'];
  const ink=makeRecipe(1920,512,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.font='bold 107px "Microsoft YaHei",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#a62631';
    headings.forEach((str,i)=>Array.from(str).forEach((ch,j)=>c.fillText(ch,(i+.5)*128,(j+.53)*128)));
  });
  const glyphs=new THREE.MeshLambertMaterial({map:ink,alphaTest:.39,emissive:0x421821});
  function caption(id,z){
    const geometry=new THREE.PlaneGeometry(.435,1.881),uv=geometry.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setX(k,(id+uv.getX(k))/headings.length);
    const label=new THREE.Mesh(geometry,glyphs);
    label.position.set(edge+.027,ground+2.459,z);
    label.rotation.y=-Math.PI/2;label.name='小场竖字 · '+headings[id];label.userData.noCollision=true;group.add(label);
  }
  // 彩面在末块公告板之后，斜梯的内侧。不加横跨跑道的撞墙。
  const arc=makeRecipe(672,576,(c,w,h)=>{
    c.fillStyle='#7d2d31';c.fillRect(0,0,w,h);
    for(const [r,col]of [[1.03,'#da4c53'],[.84,'#72ce79'],[.592,'#44c1cb'],[.377,'#319bd4']]){
      c.fillStyle=col;c.beginPath();c.ellipse(-w*.37,h*1.13,w*.994*r,h*1.41*r,-.29,0,Math.PI*2);c.fill();
    }
  });
  const wrap=new THREE.Mesh(new THREE.PlaneGeometry(4.774,3.588),
    new THREE.MeshLambertMaterial({map:arc,emissive:0x25201d}));
  wrap.name='小场梯下彩色弧墙';wrap.rotation.y=-Math.PI/2;
  wrap.position.set(edge+.051,ground+1.813,front1+2.677);wrap.userData.noCollision=true;group.add(wrap);
  box('彩墙末端贴墙方垛',edge-.048,edge+.206,ground,hall,front1+5.074,front1+5.547,enamel);
  const lastPage=makeRecipe(768,288,(c,w,h)=>{
    c.fillStyle='#ffefcd';c.fillRect(0,0,w,h);
    c.fillStyle='#a24931';c.font='bold 29px "Microsoft YaHei",sans-serif';
    c.fillRect(0,0,w,6);c.fillRect(0,h-8,w,8);
    // 末栏三行，仅排能从相邻柱面相互核对的字组。
    for(let i=0;i<3;i++){
      c.fillStyle='#ac442d';c.fillRect(28,37+i*77,142,41);
      c.fillStyle='#fff6dd';c.fillText(['国家层面','社会层面','个人层面'][i],40,68+i*77);
      c.fillStyle='#934231';const text=headings.slice(9+2*i,11+2*i).join('');
      c.fillText(text.match(/../g).join('    '),196,68+i*77);
    }
    for(let i=0;i<4;i++){
      c.fillStyle=['#dd9c43','#c6352b'][i%2];c.beginPath();
      c.moveTo(619+i*23,255);c.bezierCurveTo(536+i*33,184,672+i*14,181,637+i*22,102-7*i);
      c.bezierCurveTo(717+i*7,190,566+i*40,203,646+i*21,255);c.fill();
    }
    c.fillStyle='#8e3631';c.fillRect(597,254,130,10);
  });
  const bulletin=new THREE.MeshLambertMaterial({map:lastPage,emissive:0x634e39});
  let number=0;
  for(const [a,b,n] of spans){
    const bay=(b-a)/n;
    for(let j=0;j<n;j++){
      const z=a+bay*j,mid=z+bay/2,panelWidth=bay-.76;
      const returnX=(z<WIND_EDGE.north.turn||z+bay>WIND_EDGE.south.turn)?edge+.224:back-.037;
      box('小场嵌墙窗垛',edge+.041,edge+.202,sill+.095,lintelY,z-.222,z+.222,enamel);
      box('小场凹窗侧壁',edge+.202,Math.min(back,returnX+.026),sill+.102,lintelY,z-.222,z+.222,trim);
      box('小场下层凹窗后衬',returnX,returnX+.026,sill+.102,lintelY,z,z+bay,recessShade);
      if(returnX>edge+.6){
        box('小场下层窗上口',edge+.212,back,lintelY-.07,lintelY+.04,z,z+bay,recessShade);
        box('小场凹窗内梁',returnX-.18,returnX,lintelY-.40,lintelY-.068,z,z+bay,recessShade);
        box('小场凹窗内灯',returnX-.144,returnX-.044,lintelY-.445,lintelY-.399,mid-.088,mid+.088,lamp);
      }
      if(number>=2)caption(number-2,z);
      const y=ground+2.45;
      box('小学部临场展板边框',edge+.040,edge+.094,y-.932,y+.932,mid-panelWidth/2,mid+panelWidth/2,frame);
      const ad=new THREE.Mesh(new THREE.PlaneGeometry(panelWidth-.078,1.778),number===15?bulletin:art[number%art.length]);
      number++;ad.userData.noCollision=true;
      ad.name='小学部临场浅色展板';ad.rotation.y=-Math.PI/2;
      ad.position.set(edge+.033,y,mid);group.add(ad);
    }
  }
  caption(headings.length-1,front1);
  box('小场嵌墙窗垛',edge+.041,edge+.202,sill+.095,lintelY,front1-.222,front1+.222,enamel);
  // 9 号 56.83 的两亭外角作同面参照，左六字中心距约 5.2±0.3 m。
  // 10 号只有右半句，保留它原来的间距。外沿后退时不能把两行等比例缩放。
  for(const [str,start,pitch]of [['发展体育运动',-33.24,5.18],['增强人民体质',2.16,4.67]]){
    const board=makeRecipe(3072,256,(g,w,h)=>{
      g.fillStyle='#eee9dc';g.fillRect(0,0,w,h);
      g.fillStyle='#9f2b39';g.font='bold 209px "Microsoft YaHei",sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      Array.from(str).forEach((letter,i)=>g.fillText(letter,w*(i+.5)/6,h*.52));
    });
    const line=new THREE.Mesh(new THREE.PlaneGeometry(6*pitch,bandTop-bandBottom-.11),new THREE.MeshLambertMaterial({map:board}));
    line.rotation.y=-Math.PI/2;line.position.set(fasciaX-.009,(bandTop+bandBottom)/2,start+pitch*2.5);
    line.name='小场两梯间红字 · '+str;line.userData.noCollision=true;group.add(line);
  }
  // 只保留跑道侧这一座连续梯；树侧接前庭的路径在地面平廊内。
  const gate=WF.roofStairX,mid=WF.mezzanineY,{head,join,leave,foot,upper,lower,base}=gateRun;
  descent('校门侧外梯上段',gate,head,roof,join,mid,WF.stairWidth,upper);
  box('校门侧外梯转入平台',-49.24,gate+1.47,mid-.23,mid,join,leave,stone);
  box('校门侧平台侧栏板',gate+1.39,gate+1.55,mid-.22,mid+1.04,join,leave);
  for(const z of [join+.19,leave-.19])for(const dx of [-1.33,1.33])
    box('校门侧梯台柱',gate+dx-.13,gate+dx+.13,-.02,mid-.20,z-.13,z+.13);
  descent('校门侧外梯下段',gate,leave,mid,foot,base,WF.stairWidth,lower);
  // 2.mp4 23.77 秒、8.mp4 15.40 秒，深色折坡顶横跨内廊及外段，在脚部接续平檐。
  // 1 号片临街一面，斜屋面深于平廊，转折处白色压边连续。
  const shade=mat(0x494244,'weatheredRoof'),rim=mat(0xe6e4db),gateTop=[
    [head-.48,12.30],[head+1.12,12.30],[join,8.31],[leave,8.31],[foot,CAMPUS_PLAN.gate.roof-.1085]
  ];
  const xLeft=-54.98,xRight=-46.02;
  for(let i=1;i<gateTop.length;i++){
    const [a,u]=gateTop[i-1],[b,v]=gateTop[i];
    runMember('校门连廊分坡深色屋面',(xLeft+xRight)*.5,a,b,u,v,xRight-xLeft,.217,shade);
    for(const x of [xLeft,xRight]){
      runMember('校门梯折线白色封檐',x,a,b,u-.105,v-.105,.19,.409,rim);
      runMember('校门梯屋面边条',x,a,b,u+.139,v+.139,.109,.094,concrete);
      box('校门梯口白框',x-.101,x+.101,-.02,v-.124,b-.124,b+.124);
    }
  }
  const midZ=(join+leave)/2,groundY=z=>base+(.078-base)*(z-foot)/(gateRun.apron-foot);
  routes.gate=[[gate,roof,head-1],[gate,mid,midZ],[gate,groundY(foot+1),foot+1]];
  // 坡脚对齐高度为 -0.02 的实体校园地面。树下投影不计入落脚高度。
  const footY=-.02,topY=.078,drop=topY-footY;
  const footSlope=Math.atan2(drop,1.45);
  const landingApron=campusBox(group,'校门侧平廊与门前铺地短斜接',-32.275-.052*Math.sin(footSlope),
    (footY+topY)/2-.052*Math.cos(footSlope),91.58,Math.hypot(1.45,drop),.104,2.76,stone);
  landingApron.rotation.z=-footSlope;
  routes.lobby=[...routes.gate,[-51,groundY(foot+2.8),foot+2.8],[-51,groundY(79),79],
    [-51,.078,91.3],[-31.12,footY,91.3]];
  // 校门上层通廊在横栏前结束。场内绿带与之分层，分别可步行。
  routes.hall=[routes.gate[1],[-51,mid,midZ],[-51,mid,45.5],[-51,mid,43.75]];
  routes.apron=[[-51,.092,33.60],[-51,.092,39.81],[-51,.092,42.52],[-49.73,.092,42.52]];
  starts['primary-gate']=[V(...routes.gate[0]),V(...routes.gate[2])];
  for(const [id,r]of Object.entries(routes))routes[id]=r.map(p=>V(...p));
  starts['primary-ramp']=[routes.ramp[0],routes.ramp[2]];
  group.userData.layout={estimated:true,primary:P,stairs,gateTop,
    westFace:{edge,lip,bandBottom,bandTop,sill,front0,front1,bays:spans,panels:number}};
  batchStaticBoxes(group);
  return {routes,starts,stairs,group,gateTop};
})();
