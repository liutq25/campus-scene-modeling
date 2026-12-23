/* 高二首层的外墙、铝窗、卷闸和售饭台。沿进深分段生成真实门窗，保留墙体碰撞。 */
const diningKit=(()=>{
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
  const glass=new THREE.MeshPhongMaterial({name:'食堂无色薄玻璃',vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:.104,depthWrite:false,shininess:65});
  glass.userData.campusSurfaceHint='glass';
  const mats={
    catering:lit('tile',0x777671,.38),trough:lit('tile',0x646258,.36),
    kitchen:lit('paint',0x685d51,.34),slate:lit('tile',0x463e39,.35),stone:lit('tile',0x3a342f,.32),
    masonry:lit('tile',0x827d72,.4),plaster:lit('paint',0x858079,.41),
    trim:lit('paint',0x494941,.35),frame:lit('paint',0x686a64,.42),
    veneer:lit('paint',0x473121,.36),glass,
    board:lit('paint',0x142b27,.35),light:new THREE.MeshBasicMaterial({vertexColors:true}),
    wood:lit('paint',0x4b341d,.34),fabric:lit('paint',0x544f38,.36)
  };
  const labels={catering:'食堂售饭隔墙与不锈钢柜台',trough:'南岸洗碗槽底边与承托',kitchen:'食堂明装管线与窗框',slate:'食堂地砖',stone:'南岸深色石面',masonry:'食堂外墙窗台过梁与门垛',plaster:'食堂外侧墙和承重柱',trim:'室内收边及踢脚',
    frame:'食堂铝合金推窗与上亮框',veneer:'食堂内开门扇',glass:'食堂透光玻璃',
    board:'食堂墨绿黑板',light:'食堂双管灯',wood:'食堂讲台与书柜',fabric:'窗内褶帘',exteriorGlass:'食堂透光玻璃'};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const solid=new Set(['catering','trough','masonry','plaster','veneer','wood']);
  class Faces {
    constructor(){this.xyz=[];this.rgb=[];this.indices=[];this.shade=null;}
    quad(a,b,c,d,hex,reverse=false,tone=1){
      const i=this.xyz.length/3,[r,g,bl]=color(hex);
      for(const q of [a,b,c,d]){
        this.xyz.push(q.x,q.y,q.z);
        const level=this.shade?this.shade(q)*tone:tone;
        this.rgb.push(r*level,g*level,bl*level);
      }
      if(reverse)this.indices.push(i,i+2,i+1,i,i+3,i+2);
      else this.indices.push(i,i+1,i+2,i,i+2,i+3);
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
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.xyz,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(this.rgb,3));
      g.setIndex(this.indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
      return g;
    }
  }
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
      mesh.name='餐桌接地阴影';mesh.userData.noCollision=true;mesh.userData.noCastShadow=true;
      mesh.renderOrder=-2;group.add(mesh);
    }
    return {patch,finish};
  }
  const white=0xe7e5d9,aluminium=0xc3c7c1;
  function section(parent,label,localMaterials={}){
    const group=new THREE.Group();group.name=label;parent.add(group);
    const shade=contacts(group);
    const buffers={};
    function buffer(kind){return buffers[kind]||(buffers[kind]=new Faces());}
    function finish(){
      shade.finish();
      for(const [key,faces] of Object.entries(buffers)){
        if(!faces.xyz.length)continue;
        const mesh=new THREE.Mesh(faces.geometry(),localMaterials[key]||mats[key]);
        mesh.name=labels[key];mesh.userData.diningPart=key==='exteriorGlass'?'glass':key;
        mesh.userData.noCollision=!solid.has(key);
        if(['frame','trim','glass','light','fabric'].includes(key))mesh.userData.noCastShadow=true;
        group.add(mesh);
      }
    }
    return {group,buffer,finish,shade};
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
    const windows=[],doors=[];
    function windowFrame(l,r,sill,head,z,front,index,opts){
      const w=r-l,h=head-sill,x=(l+r)*.5,y=(sill+head)*.5,sign=front?1:-1;
      const cross=head-(opts.transom||.475),cols=opts.cols||4,frameColor=opts.frameColor||aluminium;
      const trim=(u,b,d,w,h,t,c)=>box('frame',u,b,z+sign*d,w,h,t,c);
      trim(x,sill,-.017,w+.088,.069,.30,0xc6c6b8);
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
      windows.push({l,r,z,sill,head,cross,front,cols,...(opts.divisions?{divisions:opts.divisions}:{})});
    }
    function door(l,r,top,z){
      // 9 号片 33–34 秒，门上方有收起的横向金属帘，无横跨通道的门扇。
        const cap=Math.min(2.39,top-.25),x=(l+r)/2;
        for(const u of [l,r])box('frame',u,top*.5,z,.071,top,.21,0x93928d);
        box('frame',x,(cap+top)/2,z,r-l,top-cap,.13,0xbab8ab);
        for(let y=cap+.018;y<top;y+=.048)box('frame',x,y,z-.077,r-l,.012,.023,0x75746c);
        box('frame',x,cap,z,r-l,.043,.205,0x575b5b);
        doors.push({l,r,z,open:true,shutter:true});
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
          door(l,r,top,z);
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
  function prism(faces,map){
    return (x,y,z,w,h,d,c,angle=0,tilt=0)=>{
      const co=Math.cos(angle),si=Math.sin(angle);
      const p=(i,j,k)=>{
        const u=i*w/2,v=k*d/2+j*tilt*h/2;
        return map(x+u*co+v*si,y+j*h/2,z+v*co-u*si);
      };
      faces.prism([p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1),
        p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],c,false);
    };
  }
  return {room,section,Faces,lit,prism};
})();
