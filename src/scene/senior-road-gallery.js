/* 临街连楼。二楼是平整的通厅，三楼会议室上方两排窗共用同一屋面。
 * 使用者确认连通关系。1 号片 14–18 秒可见两行双窗，2 号片约 24 秒可见两侧退台。
 * 门位、家具和四楼沿内院一侧的通行宽度为估算。 */
function makeSeniorRoadGallery(group,C,level,finish,paving,white,brick){
  const end=new THREE.Group();end.name='高三临街同层连廊';group.add(end);
  const T=SENIOR_TERRACE,maxX=T.inside,{north,south,meeting:M}=T;
  const mid=(north+south)/2,ys=[level(0),level(1)];
  const red=new THREE.MeshLambertMaterial({color:0x9c4b45,emissive:0x2b1214,emissiveIntensity:.45});
  red.userData.campusSurfaceHint='paint';
  const stone=new THREE.MeshLambertMaterial({color:0xbcb8ab});
  const frame=new THREE.MeshLambertMaterial({color:0xbcc4c2});
  const dark=new THREE.MeshLambertMaterial({color:0x3d4748});
  const clear=new THREE.MeshLambertMaterial({color:0x6a8994,transparent:true,opacity:.29,depthWrite:false});
  clear.userData.campusSurfaceHint='glass';
  const panel=new THREE.MeshLambertMaterial({color:0xf3f0e6,emissive:0x413e35,emissiveIntensity:.58});
  panel.userData.campusSurfaceHint='paint';
  const warm=new THREE.MeshLambertMaterial({color:0x895945});
  warm.userData.campusSurfaceHint='paint';
  const light=new THREE.MeshBasicMaterial({color:0xfffdea});
  const piece=(n,x0,x1,z0,z1,y,h,m)=>campusBox(end,'临街连廊'+n,(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,m);
  end.userData.connection={side:'西端',floors:2,startZ:C.z0,endZ:C.z1,floorOffset:ys[0],terraceY:level(4)};
  end.userData.levelGallery={level:ys,axis:mid,inner:M.second,street:M.glass};
  // 楼面从两侧门廊进入，一次切出凹角，不在栏下留旧梯井和半圆突台。
  // 外墙止于 x=-52.42，后退的两段与侧廊同高。首层内侧已有银杏庭院铺地。
  for(let f=0;f<2;f++){
    const y=ys[f],lip=f?M.second:-49.5;
    const points=[[M.glass,2.21],[-52.42,2.21],[-52.42,-2.16],[-49.5,-2.16],[-49.5,C.z0],
      [lip,C.z0],[lip,C.z1],[-49.5,C.z1],[-49.5,23.56],[-52.42,23.56],[-52.42,19.29],[M.glass,19.29]];
    const path=points.filter(([x,z],i)=>!i||x!==points[i-1][0]||z!==points[i-1][1]);
    const g=new THREE.ExtrudeGeometry(new THREE.Shape(path.map(([x,z])=>new THREE.Vector2(x,-z))),
      {depth:.213,bevelEnabled:false});g.rotateX(-Math.PI/2);
    const slab=new THREE.Mesh(g,f?finish:paving);
    slab.name='临街连廊整层通板';slab.position.y=y-.213;end.add(slab);
  }
  const y=ys[1];
  piece('内院封边梁',M.second-.145,M.second+.125,C.z0,C.z1,y-.1595,.319,white);
  piece('直线红砖栏板',M.second-.08,M.second+.083,C.z0,C.z1,y+.473,.946,brick);
  piece('直线内侧白砖',M.second-.123,M.second-.08,C.z0,C.z1,y+.479,.958,white);
  piece('通长石压顶',M.second-.151,M.second+.142,C.z0,C.z1,y+.988,.091,stone);
  // 无落地支柱。板底短梁和灯具不侵入首层通道。
  for(const z of [2.55,6.62,10.75,14.88,18.95])
    piece('底面浅梁',M.glass,M.second-.13,z-.106,z+.106,y-.30,.186,white);
  for(const z of [4.58,8.64,12.86,16.92])for(const x of [-55.68,-49.32]){
    piece('灯座',x-.614,x+.614,z-.097,z+.097,y-.241,.052,frame);
    piece('磨砂灯罩',x-.58,x+.58,z-.077,z+.077,y-.28,.035,light);
  }
  for(const [a,b]of [[2.21,north],[south,19.29]]){
    piece('临街窗下墙',M.glass-.18,M.glass,a,b,(ys[0]+y+.90)/2,y+.90-ys[0],white);
    piece('侧窗玻璃',M.glass-.122,M.glass-.063,a,b,y+1.955,2.11,clear);
    piece('侧窗上框',M.glass-.18,M.glass,a,b,y+3.079,.138,white);
    for(let k=0;k<=4;k++){
      const z=a+(b-a)*k/4;
      piece('侧窗金属竖框',M.glass-.16,M.glass-.035,z-.031,z+.031,y+1.955,2.11,frame);
    }
    piece('侧窗横框',M.glass-.16,M.glass-.035,a,b,y+2.57,.06,frame);
  }
  // 大挑檐上面与三楼窗台之间有一段封口。二楼玻璃内侧没有穿过走道的柱或栏。
  piece('临街窗上封板',M.glass-.20,M.glass,north,south,(M.canopy+level(2)-.213)/2,level(2)-.213-M.canopy,white);
  piece('三楼外窗下挑板',M.glass-.09,T.edges[2],north,south,level(2)-.126,.252,stone);
  piece('外挑板收边',M.glass-.143,M.glass+.041,north,south,level(2)+.042,.103,white);
  const room=new THREE.Group();room.name='高三临街会议室';group.add(room);
  const floor=level(2),roof=level(4)-.213,west=T.edges[2],east=M.east;
  const size=roof-floor;
  const box=(title,x,y,z,w,h,d,m)=>campusBox(room,'会议室'+title,x,y,z,w,h,d,m);
  room.userData.meeting={x0:west,x1:east,z0:north,z1:south,floor,roof,doors:M.doors,estimated:true};
  box('连续地面',(west+east)/2,floor-.1065,mid,east-west,.213,south-north,tiled(east-west,south-north));
  // 对盒状楼面按实际尺寸重复 60 厘米地砖，板底单独做浅色吊顶。
  function tiled(w,d){
    const mat=finish.clone();
    mat.map=finish.map.clone();mat.map.repeat.set(w/1.2,d/1.2);mat.map.needsUpdate=true;
    return mat;
  }
  const ceiling=new THREE.MeshLambertMaterial({color:0xfffbee,emissive:0x656158,emissiveIntensity:.5});
  ceiling.userData.campusSurfaceHint='paint';
  box('吸音吊顶',(west+east)/2,roof-.046,mid,east-west-.412,.098,south-north-.204,ceiling);
  for(const [w0,w1]of [[M.glass,west],[west,M.second]]){
    piece('通厅白色板底',w0,w1,2.225,19.275,floor-.265,.029,panel);
  }
  for(const z of [4.12,8.53,12.96,17.37])for(const x of [-55.68,-49.32]){
    piece('二楼灯座',x-.632,x+.632,z-.104,z+.104,floor-.304,.063,frame);
    piece('二楼乳白灯罩',x-.601,x+.601,z-.084,z+.084,floor-.35,.03,light);
  }
  // 街侧实墙在双窗的位置真正留洞，院侧亦保留采光。背后没有另一层不透光面。
  for(const [street,x] of [[true,west+.104],[false,east-.104]]){
    const w=3.06,h=1.62;
    let next=floor;
    for(const cy of [9.69,12.99]){
      const a=cy-h/2,b=cy+h/2;
      box('窗下墙',x,(next+a)/2,mid,.208,a-next,south-north,white);
      let left=north;
      for(const z of [mid-2.48,mid+2.48]){
        box('窗间墙',x,cy,(left+z-w/2)/2,.208,h,z-w/2-left,white);
        left=z+w/2;
        campusBox(room,street?'临街白墙内嵌双窗':'会议室内院采光窗',x,cy,z,.042,h,w,clear);
        for(let k=0;k<=5;k++)box('铝合金竖梃',x,cy,z+w*(k/5-.5),.11,h,k%5?.04:.084,frame);
        for(const dy of [-h/2,.442,h/2])box('铝合金横框',x,cy+dy,z,.125,.061,w,frame);
        box('窗沿',x+(street?-.05:.05),a-.033,z,.348,.071,w+.18,stone);
      }
      box('窗边墙',x,cy,(left+south)/2,.208,h,south-left,white);
      next=b;
    }
    box('窗上墙',x,(next+roof)/2,mid,.208,roof-next,south-north,white);
  }
  const doorWidth=M.doorWidth;
  for(const z of [north,south]){
    const side=z===north?1:-1;
    let a=west+.208;
    const stretch=(b)=>{
      box('翼侧墙',(a+b)/2,(floor+roof)/2,z,(b-a),size,.212,panel);
      box('深色踢脚',(a+b)/2,floor+.061,z+.117*side,b-a,.122,.022,dark);
    };
    for(const x of M.doors){
      stretch(x-doorWidth/2);a=x+doorWidth/2;
      box('入口上墙',x,(floor+roof+2.494)/2,z,doorWidth,size-2.494,.212,panel);
      box('门顶横梁',x,floor+2.456,z,doorWidth+.067,.085,.29,warm);
      for(const sign of [-1,1]){
        box('门框',x+sign*(doorWidth/2-.037),floor+1.229,z,.075,2.46,.285,warm);
        box('敞开木门',x+sign*(doorWidth/2-.102),floor+1.189,z+.538*side,.063,2.354,.856,warm);
        box('门把手',x+sign*(doorWidth/2-.158),floor+1.091,z+.872*side,.054,.321,.06,frame);
      }
    }
    stretch(east-.208);
    const x=(east+west)/2;
    for(let i=-7;i<=7;i++)box('吸音护墙',x+i*.358,floor+1.026,z+.136*side,.34,1.774,.057,warm);
    if(z===south){
      box('展示屏外框',x,floor+2.508,z-.184,4.15,2.355,.109,dark);
      box('展示屏幕',x,floor+2.508,z-.246,4.048,2.24,.025,panel);
    }
  }
  // 只设一间挑空会议室。按房间可用范围估放桌椅，四楼通行带位于临院外侧。
  const wood=new THREE.MeshLambertMaterial({color:0xb4865b});
  wood.userData.campusSurfaceHint='paint';
  const seat=new THREE.MeshLambertMaterial({color:0x365a5f});
  seat.userData.campusSurfaceHint='fabric';
  const cx=(east+west)/2;
  box('长桌台面',cx,floor+.757,mid,2.48,.089,5.72,wood);
  box('长桌边线',cx,floor+.684,mid,2.39,.059,5.62,warm);
  for(const z of [mid-2.23,mid,mid+2.23]){
    box('桌脚',cx,floor+.328,z,1.804,.652,.213,warm);
    box('线盒',cx,floor+.805,z,.167,.012,.271,dark);
  }
  for(let i=-2.5;i<=2.5;i++)for(const side of [-1,1]){
    const x=cx+side*1.661,z=mid+.921*i;
    box('软座椅垫',x,floor+.454,z,.488,.098,.521,seat);
    box('靠背',x+side*.214,floor+.757,z,.083,.562,.52,seat);
    for(const dx of [-.189,.189])for(const dz of [-.205,.205])
      box('椅脚',x+dx,floor+.208,z+dz,.044,.415,.046,dark);
  }
  // 压条落在灯盘之间，避开上窗玻璃。
  for(const side of [-1,1]){
    for(const d of [1.39,4.17])box('吊顶压条',cx+side*d,roof-.109,mid,.069,.037,south-north-.224,frame);
    box('吊顶压条',cx,roof-.109,mid+side*1.75,east-west-.47,.037,.066,frame);
  }
  for(const x of [cx-2.78,cx,cx+2.78])for(const z of [mid-3.5,mid,mid+3.5]){
    box('顶灯灯盘',x,roof-.071,z,.63,.137,1.259,frame);
    box('顶灯透光面',x,roof-.146,z,.591,.043,1.199,light);
  }
  batchStaticBoxes(room);

  // 分层独立剖分，栏板只沿临空边。板面与门前廊取同一标高，交界不跨栏。
  const terrain=new THREE.Group();terrain.name='高三西侧两排延伸天台';group.add(terrain);
  const part=(n,x0,x1,z0,z1,top,h,m=finish)=>{
    const b=campusBox(terrain,n,(x0+x1)/2,top-h/2,(z0+z1)/2,x1-x0,h,z1-z0,m);
    return b;
  };
  const surface=campusRoofFinish('pale');
  const plate=(n,x0,x1,z0,z1,y)=>part(n,x0,x1,z0,z1,y,.213,surface);
  function guard(name,x0,z0,x1,z1,y){
    const along=x1!==x0;
    const p=(m,t,h,reach,key)=>part(name+key,
      Math.min(x0,x1)-(along?0:reach),Math.max(x0,x1)+(along?0:reach),
      Math.min(z0,z1)-(along?reach:0),Math.max(z0,z1)+(along?reach:0),y+t,h,m);
    p(white,-.048,.335,.124,'边梁');
    p(brick,.92,.92,.091,'栏板');
    p(white,1.019,.10,.118,'白压顶');
  }
  // 街侧整片压顶只出现一次。红砖实栏板在屋面以上，内面抹白，下缘是一道外挑白梁。
  function outside(name,x0,z0,x1,z1,y){
    const along=x1!==x0;
    const bar=(title,w,top,h,m)=>part(name+title,
      Math.min(x0,x1)-(along?0:w/2),Math.max(x0,x1)+(along?0:w/2),
      Math.min(z0,z1)-(along?w/2:0),Math.max(z0,z1)+(along?w/2:0),top,h,m);
    bar('退台白色挑梁',.354,y+.049,.324,white);
    bar('退台实心红栏板',.195,y+.909,.864,red);
    bar('退台白色压顶',.275,y+1.02,.111,white);
  }
  const levels=[];
  const deck=tiled(maxX-east,south-north);
  for(const f of [2,3,4]){
    const y=level(f),top=f===4,name='临街'+(f+1)+'楼',minX=T.edges[f-2];
    // 两侧挑台向临街方向各自退让。靠内院的楼面每层连通。
    const front=north,backZ=south;
    levels.push({floor:f+1,y,through:true,limits:[minX,maxX],front,back:backZ,
      openSpan:top?[minX,maxX]:[east,maxX],room:f===2?[west,east]:null});
    plate(name+'前排门外走廊',minX,-49.5,T.endOfFront,C.z0,y);
    plate(name+'后排门外走廊',minX,-49.5,C.z1,T.startOfBack,y);
    plate(name+'前排延伸台',minX,maxX,C.z0,front,y);
    plate(name+'后排延伸台',minX,maxX,backZ,C.z1,y);
    plate(name+'前翼露台',minX,SENIOR_SCHOOL.westX,T.front,T.endOfFront,y);
    plate(name+'后翼露台',minX,T.rearCorner,T.startOfBack,T.rear,y);
    outside(name,minX,T.front,minX,front,y);
    outside(name,minX,backZ,minX,T.rear,y);
    outside(name,minX,T.rear,T.rearCorner,T.rear,y);
    guard(name,T.rearCorner,32.60,T.rearCorner,T.rear,y);
    if(top){
      plate('五楼双排贯通天台',minX,maxX,front,backZ,y);
      guard(name,maxX,C.z0,maxX,C.z1,y);
      // 矮白压顶收在中部窗墙上方，红砖只在两翼转角。两侧山墙前不跨栏。
      part('五楼临街窗间白色栏墙',minX-.057,minX+.13,front,backZ,y+.969,.969,white);
      part('五楼临街窗间压顶',minX-.108,minX+.18,front,backZ,y+1.021,.069,white);
      const lipX=-48.36,lipZ=-10.24;
      plate('五楼前排临街小挑台',minX,lipX,lipZ,T.front,y);
      outside(name,minX,lipZ,minX,T.front,y);
      outside(name,minX,lipZ,lipX,lipZ,y);
      outside(name,lipX,lipZ,lipX,T.front,y);
      outside(name,lipX,T.front,SENIOR_SCHOOL.westX,T.front,y);
    }else{
      outside(name,minX,T.front,SENIOR_SCHOOL.westX,T.front,y);
      // 三层经门洞进入会议室，四层只在会议室外侧跨过内院，室内保持挑空。
      for(const z of [front,backZ])guard(name,minX,z,west,z,y);
      part('临街'+(f+1)+'楼会议室外通廊',east,maxX,front,backZ,y,.213,deck);
      guard(name,maxX,C.z0,maxX,C.z1,y);
      part('会议室外廊白色内衬',maxX-.13,maxX-.089,C.z0,C.z1,y+.919,.92,white);
    }
  }
  terrain.userData.terrace={levels,bridge:[T.edges[2],maxX],estimated:true};
  batchStaticBoxes(end);batchStaticBoxes(terrain);
}
