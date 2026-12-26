/* 以米为单位的教室构件。s 沿窗墙，d 从走廊指向室内，y 从完成面起算。
 * 仅合并同一段楼层中材质和碰撞属性相同的面，窗洞内没有不透明面。
 * 弯曲外墙按墙段采样，所有方向都使用同一平面映射，避免弯道处窗框与墙体脱离。
 */
const classroomKit=(()=>{
  const colors=new Map();
  function color(hex){
    if(!colors.has(hex)){
      const c=new THREE.Color(hex);
      if(!_campusOriginalMode)c.convertSRGBToLinear();
      colors.set(hex,c.toArray());
    }
    return colors.get(hex);
  }
  const lit=(surface,emissive=0x474337,intensity=.5)=>{
    const m=new THREE.MeshLambertMaterial({vertexColors:true,emissive,emissiveIntensity:intensity});
    m.userData.campusSurfaceHint=surface;return m;
  };
  const glass=new THREE.MeshPhongMaterial({name:'教室无色薄玻璃',vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:.104,depthWrite:false,shininess:65});
  glass.userData.campusSurfaceHint='glass';
  const mats={
    catering:lit('tile',0x777671,.38),trough:lit('tile',0x646258,.36),
    kitchen:lit('paint',0x685d51,.34),slate:lit('polishedStone',0x635f59,.325),stone:lit('tile',0x3a342f,.32),
    masonry:lit('tile',0x827d72,.4),plaster:lit('paint',0x858079,.41),
    trim:lit('paint',0x494941,.35),frame:lit('paint',0x686a64,.42),
    veneer:lit('paint',0x473121,.36),glass,
    board:lit('paint',0x142b27,.35),light:new THREE.MeshBasicMaterial({vertexColors:true}),
    wood:lit('paint',0x4b341d,.34),fabric:lit('paint',0x544f38,.36)
  };
  const labels={catering:'食堂开放取餐低柜与悬牌',trough:'南岸洗碗槽底边与承托',kitchen:'食堂明装管线与窗框',slate:'食堂地砖',stone:'南岸深色石面',masonry:'教室外墙窗台过梁与门垛',plaster:'教室到顶隔墙',trim:'室内收边与教具',
    frame:'教室铝合金推窗与上亮框',veneer:'教室内开门扇',glass:'教室透光玻璃',
    board:'教室墨绿黑板',light:'教室双管灯',wood:'教室讲台与书柜',fabric:'窗内褶帘',exteriorGlass:'教室透光玻璃'};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const solid=new Set(['catering','trough','masonry','plaster','veneer','wood']);
  // 教室墙、窗框、门和家具逐层生成。临时块在各层间复用，成品使用独立且长度精确的缓冲。
  const blockSize=256,scratch=[];
  function faceBlock(){
    return scratch.pop()||{xyz:new Float32Array(blockSize*12),rgb:new Float32Array(blockSize*12),flip:new Uint8Array(blockSize)};
  }
  class Faces {
    constructor(){this.blocks=[];this.count=0;this.shade=null;}
    quad(a,b,c,d,hex,reverse=false,tone=1){
      const index=this.count++%blockSize;
      if(index===0)this.blocks.push(faceBlock());
      const {xyz,rgb,flip}=this.blocks[this.blocks.length-1],[r,g,bl]=color(hex);
      flip[index]=reverse?1:0;
      let i=index*12;
      for(const q of [a,b,c,d]){
        xyz[i]=q.x;xyz[i+1]=q.y;xyz[i+2]=q.z;
        const level=this.shade?this.shade(q)*tone:tone;
        rgb[i]=r*level;rgb[i+1]=g*level;rgb[i+2]=bl*level;
        i+=3;
      }
    }
    prism(p,hex,reverse,skipLow,skipHigh,skipFront,skipBack,skipBottom,skipTop){
      const [a,b,c,d,e,f,g,h]=p;
      if(!skipFront)this.quad(a,d,c,b,hex,reverse);
      if(!skipBack)this.quad(e,f,g,h,hex,reverse);
      if(!skipLow)this.quad(a,e,h,d,hex,reverse,.93);
      if(!skipHigh)this.quad(b,c,g,f,hex,reverse,.93);
      if(!skipTop)this.quad(d,h,g,c,hex,reverse);
      if(!skipBottom)this.quad(a,b,f,e,hex,reverse,.83);
    }
    geometry(){
      const g=new THREE.BufferGeometry();
      const xyz=new Float32Array(this.count*12),rgb=new Float32Array(this.count*12);
      // 与 r147 的 setIndex 数组路径一致，最大下标 65535 起改用 32 位。
      const Index=this.count*4>=65536?Uint32Array:Uint16Array,indices=new Index(this.count*6);
      let offset=0;
      for(const block of this.blocks){
        const n=Math.min(blockSize,this.count-offset);
        xyz.set(block.xyz.subarray(0,n*12),offset*12);
        rgb.set(block.rgb.subarray(0,n*12),offset*12);
        for(let j=0;j<n;j++){
          const i=(offset+j)*4,k=(offset+j)*6,reverse=block.flip[j];
          indices[k]=i;indices[k+1]=i+(reverse?2:1);indices[k+2]=i+(reverse?1:2);
          indices[k+3]=i;indices[k+4]=i+(reverse?3:2);indices[k+5]=i+(reverse?2:3);
        }
        offset+=n;scratch.push(block);
      }
      this.count=0;this.blocks.length=0;
      g.setAttribute('position',new THREE.BufferAttribute(xyz,3));
      g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
      g.setIndex(new THREE.BufferAttribute(indices,1));
      g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
      return g;
    }
  }
  // 双人课桌与两把独立木椅共用几何。少量不同的书叠和椅子抽出量打破逐排重复。
  function studyPair(variant,far=false){
    const faces=new Faces();
    faces.shade=p=>p.y<.72?.52+.46*p.y/.72:1;
    const box=(x,y,z,w,h,d,c,angle=0)=>{
      const co=Math.cos(angle),si=Math.sin(angle);
      const p=(i,j,k)=>V(x+i*w*.5*co+k*d*.5*si,y+j*h*.5,z+k*d*.5*co-i*w*.5*si);
      faces.prism([p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1),
        p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],c,false);
    };
    const metal=0x767e79,shade=0x786147,oak=[0xd0a469,0xc9985b,0xcaa170,0xd3ae79][variant];
    if(far){
      // 远景只简化看不到的钢管和薄书页，桌面、桌斗与椅背仍占据原空间。
      box(0,.73,-.13,1.21,.074,.475,oak);
      box(0,.627,-.13,1.126,.154,.39,0x93673b);
      for(const s of [-1,1]){
        box(s*.308,.715,.45,.38,.20,.046,oak);
        box(s*.308,.444,.30,.373,.046,.343,oak);
      }
      return faces.geometry();
    }
    box(0,.747,-.13,1.21,.040,.475,oak);
    box(0,.724,-.13,1.215,.019,.478,variant%2?0x326495:0xab8754);
    box(0,.641,-.319,1.136,.149,.034,0x926539);
    box(0,.566,-.123,1.14,.028,.398,0x9e764d);
    for(const x of [-.546,.546]){
      for(const z of [-.302,.04]){
        box(x,.36,z,.033,.708,.033,metal);
        box(x,.02,z,.038,.04,.043,0x464842);
      }
      box(x,.644,-.13,.036,.139,.401,0xa17a4c);
    }
    box(0,.215,-.271,1.1,.027,.032,metal);
    box(0,.641,-.12,.025,.14,.398,0x96693d);
    box(0,.768,-.13,.005,.004,.474,0x886435);
    for(const side of [-1,1]){
      const x=.308*side,z=.303+(variant===1&&side<0?.086:variant===3?.055:0);
      box(x,.441,z,.369,.046,.351,oak);
      box(x,.747,z+.154,.378,.174,.034,oak);
      for(const s of [-1,1]){
        box(x+s*.143,.766,z+.173,.015,.015,.008,0x81725d);
        box(x+s*.143,.766,z+.135,.015,.015,.008,0x81725d);
      }
      for(const s of [-1,1]){
        box(x+s*.142,.223,z-.135,.023,.427,.025,metal);
        box(x+s*.142,.408,z+.135,.024,.798,.025,metal);
        box(x+s*.142,.19,z,.024,.025,.28,metal);
      }
      if(!variant||(side<0&&variant===2))continue;
      const covers=[0x387574,0x426c99,0xbc633e,0x964345,0x659870,0x344760,0xebe7cf];
      const n=(side>0?variant:4-variant)+(variant===3?4:0);
      for(let i=0;i<n;i++){
        const k=i+variant*3+side,offset=.024*Math.cos(k*9);
        const yy=.767+i*.035,ang=.135*Math.cos(k);
        box(x+offset,yy+.015,-.19,.241,.03,.171,0xeee7d5,ang);
        box(x+offset,yy+.032,-.19,.247,.005,.176,covers[k%covers.length],ang);
        box(x+offset-.119*Math.cos(ang),yy+.015,-.19+.119*Math.sin(ang),.011,.032,.172,covers[k%covers.length],ang);
      }
      if(variant===2)box(x-.165,.79,-.108,.035,.037,.22,shade,-.07);
    }
    return faces.geometry();
  }
  const pairs=Array.from({length:4},(_,i)=>studyPair(i));
  const distant=Array.from({length:4},(_,i)=>studyPair(i,true));
  const deskBounds=new THREE.BoxGeometry(1.196,.807,.871);deskBounds.translate(0,.404,.064);
  const furniture=lit('paint',0x47331e,.31);
  // 天花遮住直射阳光时，保留桌脚下的柔和接触阴影。只存顶点透明度，位置随桌椅实例计算。
  const ambientMaterial=new THREE.MeshBasicMaterial({
    color:0x261b13,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-1,polygonOffsetUnits:-1
  });
  function contacts(group){
    const xyz=[],colors=[],indices=[];
    function patch(p,angle,sx,sz,opacity){
      const co=Math.cos(angle),si=Math.sin(angle);
      const begin=xyz.length/3;
      for(const [size,alpha] of [[.44,opacity],[.72,opacity*.56],[1,0]]){
        for(const [x,z] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
          const i=xyz.length/3,dx=x*sx*size,dz=z*sz*size;
          xyz.push(p.x+co*dx+si*dz,p.y+.006,p.z+co*dz-si*dx);
          colors.push(1,1,1,alpha);
          if(size>.44){
            const next=i===begin+7||i===begin+11?i-3:i+1;
            indices.push(i-4,i,next,next,next-4,i-4);
          }
        }
      }
      indices.push(begin,begin+1,begin+2,begin,begin+2,begin+3);
    }
    function finish(){
      if(!indices.length)return;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
      g.setIndex(indices);g.computeVertexNormals();
      const mesh=new THREE.Mesh(g,ambientMaterial);
      mesh.name='教室家具接地阴影';mesh.userData.noCollision=true;mesh.userData.noCastShadow=true;
      mesh.renderOrder=-2;group.add(mesh);
    }
    return {patch,finish};
  }
  const curtainColors=[0xaeb29a,0xa2b095,0xbeb7a0,0x9daa9f];
  const white=0xe7e5d9,aluminium=0xc3c7c1;
  function deskBatch(group,matrices,near,far,bounds,name,material=furniture){
    if(!matrices.length)return;
    const desks=new THREE.InstancedMesh(near,material,matrices.length);
    desks.name=name;desks.userData.classroomPart='desks';
    desks.userData.noBatch=true;desks.userData.collisionGeometry=bounds;
    desks.userData.deskDetail=[near,far];
    // r147 不会根据 instanceMatrix 自动计算整批包围体，交给场景的分区视锥检查。
    desks.userData.classroomBounds=new THREE.Box3();
    matrices.forEach((m,j)=>{
      desks.setMatrixAt(j,m);
      desks.userData.classroomBounds.union(near.boundingBox.clone().applyMatrix4(m));
    });
    group.add(desks);
  }
  function section(parent,label,localMaterials={}){
    const group=new THREE.Group();group.name=label;parent.add(group);
    const shade=contacts(group);
    const buffers={},instances=pairs.map(()=>[]);
    function buffer(kind){return buffers[kind]||(buffers[kind]=new Faces());}
    function addDesk(p,axis,variant,yaw){
      const angle=Math.atan2(axis.x,axis.z)+yaw;
      const rot=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),angle);
      instances[variant].push(new THREE.Matrix4().compose(p,rot,V(1,1,1)));
      shade.patch(p,angle,.84,.68,.39);
      for(const s of [-1,1]){
        const foot=(x,z)=>V(s*x,0,z).applyQuaternion(rot).add(p);
        shade.patch(foot(.545,-.147),angle,.107,.408,.24);
        shade.patch(foot(.308,.335),angle,.32,.336,.265);
      }
    }
    function finish(){
      shade.finish();
      for(const [key,faces] of Object.entries(buffers)){
        if(!faces.count)continue;
        const mesh=new THREE.Mesh(faces.geometry(),localMaterials[key]||mats[key]);
        mesh.name=labels[key];mesh.userData.classroomPart=key==='exteriorGlass'?'glass':key;
        mesh.userData.noCollision=!solid.has(key);
        if(['frame','trim','glass','light','fabric'].includes(key))mesh.userData.noCastShadow=true;
        group.add(mesh);
      }
      instances.forEach((matrices,i)=>deskBatch(group,matrices,pairs[i],distant[i],deskBounds,'教室木课桌、钢管椅与课本'));
    }
    return {group,buffer,addDesk,finish,shade};
  }

  function room(section,point,width,depth,height,seed,curved=false){
    const W=width,D=depth,H=height;
    const center=point(W*.5,0,D*.5);
    const horizontal=point(W*.5+.01,0,D*.5).sub(center);
    const inward=point(W*.5,0,D*.5+.01).sub(center);
    const reverse=horizontal.x*inward.z-horizontal.z*inward.x<0;
    // 侧墙与窗洞凹口的局部遮蔽，保留窗边漫射光。顶板与墙脚是最暗的交线。
    const shade=p=>{
      const y=p.y-center.y;
      const edge=Math.min(Math.abs(y),Math.abs(H-y));
      return 1-.49*Math.max(0,1-edge/.42);
    };
    for(const key of ['masonry','plaster','frame','wood'])section.buffer(key).shade=shade;
    // 坐标映射把门扇、玻璃与窗垛一同放到弯曲立面上。
    function box(type,x,y,z,w,h,d,hex){
      if(w<.0005||h<.0005||d<.0005)return;
      const a=y-h/2,b=y+h/2,lo=z-d/2,hi=z+d/2;
      const n=curved?Math.max(1,Math.ceil(w/.48)):1;
      const depthSteps=curved?Math.max(1,Math.ceil(d/.72)):1;
      const faces=section.buffer(type);
      const split=type==='plaster'||type==='masonry';
      const cuts=split?[a,...[.42,H-.42].filter(u=>u>a+.001&&u<b-.001),b]:[a,b];
      for(let i=0;i<n;i++){
        const l=x+w*(i/n-.5),r=x+w*((i+1)/n-.5);
        for(let j=0;j<depthSteps;j++){
          const z0=THREE.MathUtils.lerp(lo,hi,j/depthSteps),z1=THREE.MathUtils.lerp(lo,hi,(j+1)/depthSteps);
          for(let k=1;k<cuts.length;k++){
            const v=cuts[k-1],t=cuts[k];
            faces.prism([point(l,v,z0),point(r,v,z0),point(r,t,z0),point(l,t,z0),
              point(l,v,z1),point(r,v,z1),point(r,t,z1),point(l,t,z1)],hex,reverse,
              i>0,i<n-1,j>0,j<depthSteps-1,k>1,k<cuts.length-1);
          }
        }
      }
    }
    function pane(x0,x1,y0,y1,z,kind='glass'){
      const n=curved?Math.max(1,Math.ceil((x1-x0)/.48)):1;
      for(let i=0;i<n;i++){
        const l=THREE.MathUtils.lerp(x0,x1,i/n),r=THREE.MathUtils.lerp(x0,x1,(i+1)/n);
        section.buffer(kind).quad(point(l,y0,z),point(l,y1,z),point(r,y1,z),point(r,y0,z),0xc3d6cd,reverse);
      }
    }
    function curtain(x,y0,y1,z,w,side,key,shade){
      const faces=section.buffer('fabric'),n=12;
      for(let i=0;i<n;i++){
        const p=(j,y)=>point(x+side*w*j/n,y,z+.041*(j%2));
        const low=j=>y0+.023*Math.cos(j*.83);
        faces.quad(p(i,low(i)),p(i,y1),p(i+1,y1),p(i+1,low(i+1)),
          shade||curtainColors[key%4],side<0?!reverse:reverse,i%2?.85:1);
      }
    }
    const windows=[],doors=[];
    function windowFrame(l,r,sill,head,z,front,index,opts){
      const w=r-l,h=head-sill,x=(l+r)*.5,y=(sill+head)*.5,sign=front?1:-1;
      const cross=head-(opts.transom||.475),cols=opts.cols||4,frameColor=opts.frameColor||aluminium;
      const trim=(u,b,d,w,h,t,c)=>box('frame',u,b,z+sign*d,w,h,t,c);
      if(opts.link&&front){
        const a=point(l-.055,sill,0),b=point(r+.055,sill,0),delta=b.clone().sub(a);
        const m=campusBox(section.group,'连楼窗台板',(a.x+b.x)/2,a.y,(a.z+b.z)/2,delta.length(),.063,.298,linkStone);
        m.rotation.y=-Math.atan2(delta.z,delta.x);
      }else trim(x,sill,-.017,w+.088,.069,.30,0xc6c6b8);
      for(const sx of [l,r])trim(sx,y,0,.055,h,.124,frameColor);
      for(const v of [sill+.041,cross,head-.025])trim(x,v,0,w,.055,.12,frameColor);
      for(const v of [sill+.075,cross-.035]){
        trim(x,v,0,w,.016,.098,0x606866);
        for(const s of [-1,1])trim(x,v,s*.051,w,.018,.013,0xd7d9d3);
      }
      const division=j=>opts.divisions?l+w*opts.divisions[j]:l+j*w/cols;
      for(let j=1;j<cols;j++){
        const u=division(j);
        trim(u,(sill+cross)*.5,0,j%2?.028:.049,cross-sill,.067,frameColor);
        if(j%(opts.upperStep||2)===0)trim(u,(head+cross)/2,0,.041,head-cross,.066,frameColor);
      }
      // 两道滑轨留开几厘米，玻璃只占洞口内的一个面。帘子在轨后独立折叠。
      for(let j=0;j<cols;j++){
        const left=division(j),right=opts.divisions?division(j+1):left+w/cols;
        const offset=sign*(j%2?.022:-.021);
        pane(left+.008,right-.008,sill+.055,cross-.018,z+offset,opts.glassKind);
        if(j%2===1){
          trim(left+.028,(sill+cross)/2,-.043,.029,cross-sill-.13,.033,0xa9afaa);
          trim(left+.026,sill+.637,-.069,.024,.133,.024,0x535952);
          trim(left+.025,sill+.626,-.085,.028,.059,.013,0x939b97);
        }
      }
      pane(l+.018,r-.018,cross+.02,head-.04,z,opts.glassKind);
      const k=seed*3+index+(front?0:2);
      if(!opts.bare){
        const clothZ=z+sign*.186;
        trim(x,head-.055,.187,w+.065,.032,.032,0x888b7d);
        for(const side of [-1,1]){
          const f=((k+(side===1?2:0))%5);
          const width=w*(front?.038+f*.019:.079+f*.039);
          if(!front||f>1)curtain(side===1?l:r,sill-.105,head-.053,clothZ,width,side,k,opts.curtain);
        }
      }
      windows.push({l,r,z,sill,head,cross,front,cols,...(opts.divisions?{divisions:opts.divisions}:{})});
    }
    function door(l,r,top,z,open,hingeRight,oak,shutter){
      // 9 号片 33–34 秒，门上方有收起的横向金属帘，无横跨通道的门扇。
      if(shutter){
        const cap=Math.min(2.39,top-.25),x=(l+r)/2;
        for(const u of [l,r])box('frame',u,top*.5,z,.071,top,.21,0x93928d);
        box('frame',x,(cap+top)/2,z,r-l,top-cap,.13,0xbab8ab);
        for(let y=cap+.018;y<top;y+=.048)box('frame',x,y,z-.077,r-l,.012,.023,0x75746c);
        box('frame',x,cap,z,r-l,.043,.205,0x575b5b);
        doors.push({l,r,z,open:true,shutter:true});
        return;
      }
      const mid=(l+r)*.5,w=r-l,cross=Math.min(2.22,top-.31);
      const jamb=(x,y,w,h,c)=>box('frame',x,y,z,w,h,.185,c);
      for(const x of [l,r])jamb(x,top*.5,.065,top,aluminium);
      for(const y of [cross,top-.035])jamb(mid,y,w,.069,aluminium);
      jamb(mid,(top+cross)/2,.036,top-cross,aluminium);
      pane(l+.024,r-.024,cross+.03,top-.031,z);
      const side=hingeRight?-1:1,hinge=(hingeRight?r:l)+side*.046;
      const leafWidth=w-.097;
      // 门扇的观察窗也真正挖开，门扇完全向室内开启，不占门外走道。
      function leaf(type,offset,y,s,w,h,d,c){
        if(open)box(type,hinge+side*s,y,z+.061+offset,d,h,w,c);
        else box(type,hinge+side*offset,y,z-s,w,h,d,c);
      }
      const m=leafWidth*.5,half=leafWidth*.32;
      const frame=(t,y,w,h)=>leaf('veneer',t,y,0,w,h,.054,oak);
      frame(m,.61,leafWidth,1.18);
      frame(m,(cross+1.908)/2,leafWidth,cross-1.988);
      for(const k of [-1,1])frame(m+k*(m+half)*.5,1.574,m-half,.748);
      if(open){
        const a=z+.061+m-half,b=z+.061+m+half;
        section.buffer('glass').quad(point(hinge,1.20,a),point(hinge,1.95,a),point(hinge,1.95,b),point(hinge,1.20,b),0xc3d6cd);
      }else pane(mid-half,mid+half,1.2,1.95,z);
      for(const side of [-1,1]){
        leaf('trim',m,.66,side*.03,leafWidth*.78,.77,.021,oak===0x6b786f||oak===0x627367?0x62746e:0x8d5b44);
        leaf('trim',leafWidth-.084,1.04,side*.044,.056,.15,.047,0xb3afa0);
        leaf('trim',leafWidth-.14,1.07,side*.078,.16,.034,.034,0xe0dfcc);
      }
      doors.push({l,r,z,open,hingeRight});
    }
    function facade(front,slots,opts={}){
      const z=front?0:D,thick=opts.thickness||.19;
      const wall=(x0,x1,y0,y1)=>{
        if(x1-x0<.0001||y1-y0<.0001)return;
        box('masonry',(x0+x1)/2,(y0+y1)/2,z,x1-x0,y1-y0,thick,white);
        if(y0===0){
          const s=front?1:-1;
          box('trim',(x0+x1)/2,.069,z+s*(thick*.5+.009),x1-x0,.138,.02,0xa49e90);
          if(front)box('trim',(x0+x1)/2,.063,z-.104,x1-x0,.126,.025,0xb2b0a5);
        }
      };
      let cursor=0,j=0;
      for(const slot of slots){
        const {l,r}=slot;
        if(l<cursor-.0001||r>W+.0001||r<=l)throw Error('门窗分格超出开间 '+[section.group.name,W,l,r,cursor]);
        wall(cursor,l,0,H);
        const top=slot.head||opts.head||Math.min(H-.25,2.86);
        if(slot.door){
          door(l,r,top,z,!!slot.open,!!slot.right,opts.oak||0x744436,opts.shutter);
          const x=slot.right?l-.117:r+.117;
          if(!opts.bare){
            box('trim',x,1.86,z-.112,.169,.275,.029,0x9d3731);
            box('trim',x,1.825,z-.13,.141,.18,.009,0xe3c783);
          }
        }else{
          const sill=slot.sill||opts.sill||.887;
          wall(l,r,0,sill);
          windowFrame(l,r,sill,top,z,front,j++,opts);
        }
        wall(l,r,top,H);
        cursor=r;
      }
      wall(cursor,W,0,H);
    }
    return {point,W,D,H,seed,box,facade,windows,doors,section};
  }
  const linkStone=new THREE.MeshLambertMaterial({color:0xb8b8ac});
  linkStone.userData.campusSurfaceHint='paint';
  mats.fabric.side=THREE.DoubleSide;
  return {room,section,Faces,deskBatch,lit,releaseBlocks(){scratch.length=0;}};
})();
