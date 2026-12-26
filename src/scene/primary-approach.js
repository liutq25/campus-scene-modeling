/* 校门、环池和体育馆侧路。与北梯、转角直梯共用小场铺装基面。 */
const primaryApproach=(()=>{
  const A=PRIMARY_APPROACH,P=CAMPUS_PLAN.primary,{y0,grade,at,bands,world,local}=A;
  const group=new THREE.Group();group.name='小学部校门和场馆前坪';
  group.position.set(A.x0,0,A.z0);group.rotation.y=A.a-Math.PI/2;scene.add(group);
  const paint=color=>new THREE.MeshLambertMaterial({color});
  const chalk=paint(0xe3dfd0),edge=paint(0xb5b1a6),base=paint(0xafafa9),slate=paint(0x8c8e8f);
  const plaster=paint(0xe4e3d9),ivory=paint(0xd7d3c9),dark=paint(0x454746);
  const steel=paint(0x8a959a),brick=paint(0x9e4639),blue=paint(0x30678a);
  const box=(n,u,y,v,w,h,d,m)=>campusBox(group,n,u,y,v,w,h,d,m);
  const beam=(n,l,r,w,m)=>campusBeam(group,n,l,r,w,m);
  const face=(n,geo,m)=>{
    const o=new THREE.Mesh(geo,m);o.name=n;group.add(o);return o;
  };
  // 逐三角形在折坡点切分，桥口与场坪间不允许三角面跨过变坡线。
  function cut(pts,z,greater){
    const r=[];
    for(let i=0;i<pts.length;i++){
      const p=pts[i],q=pts[(i+1)%pts.length],a=greater?p[1]>=z:p[1]<=z,b=greater?q[1]>=z:q[1]<=z;
      if(a)r.push(p);
      if(a!==b)r.push([p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]),z]);
    }
    return r;
  }
  function paving(n,outline,m,d=0,fn=grade,lines=bands,hole=[]){
    const contour=outline.map(([u,v])=>new THREE.Vector2(u,v));
    const pos=[],uv=[];
    const tri=(a,b,c)=>{
      const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      if(Math.abs(area)<1e-8)return;
      for(const [u,v]of area>0?[a,c,b]:[a,b,c]){
        pos.push(u,fn(v)+d,v);uv.push(u/5.6,v/5.6);
      }
    };
    const loops=hole.length?[hole.map(([u,v])=>new THREE.Vector2(u,v))]:[];
    const all=outline.concat(hole);
    for(const ids of THREE.ShapeUtils.triangulateShape(contour,loops)){
      let cell=ids.map(i=>all[i]);
      for(const k of [...lines,300]){
        const left=cut(cell,k,false);
        for(let j=1;j+1<left.length;j++)tri(left[0],left[j],left[j+1]);
        cell=cut(cell,k,true);
        if(!cell.length)break;
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();return face(n,geo,m);
  }
  const border=A.edge.map(p=>local(...p));
  const lakeHole=Array.from({length:144},(_,i)=>[7.164*Math.sin(i*Math.PI/72),A.pool+7.164*Math.cos(i*Math.PI/72)]);
  const yard=paving('校门至体育馆和红跑道连续铺地',border,base,0,grade,bands,lakeHole);
  // 收土仅到高地形切口。和跑道一侧同标高处不封边，不再出现沿小场的高挡墙。
  for(let i=1;i<A.seam.length;i++){
    const a=border[i-1],b=border[i],dv=b[1]-a[1],du=b[0]-a[0],length=Math.hypot(du,dv);
    const wall=box('小学部地坪外侧收边',(a[0]+b[0])/2,(P.paving-.08)/2,(a[1]+b[1])/2,length+.015,
      -P.paving+.06,.163,slate);
    wall.rotation.y=-Math.atan2(dv,du);
  }
  // 台基和相邻校园路共用高程。建筑平面由 west-campus.js 定位。
  const anchor=(n,h)=>{
    const g=scene.getObjectByName(n);if(!g)throw Error('前坪缺少定位建筑 '+n);
    g.position.y=h;
    return g;
  };
  anchor('西北浅色大屋面场馆',y0);
  anchor('西侧内院回形楼',y0);
  anchor('西侧图书馆',grade(46));
  box('体育馆低侧基脚',0,y0-.215,-A.gym.depth/2,41.05,.43,A.gym.depth,edge);
  // 南面弯道看台基，16.mp4 14.97 秒所见的红瓦檐下不再高悬一层。
  box('馆右墙根石带',20.607,P.paving+.247,-27.88,.18,.494,51.20,edge);
  box('实验楼临路基脚',A.door[0]+1.626,y0-.226,A.door[1]-32.579,2.66,.451,6.26,slate);
  // 8.mp4 0.00、3.04，16.mp4 15.17。灰色长方大板的铺法和明暗来自画面，
  // 砖模数与磨耗是纹理推估。所有噪点独立设种，避免移动其他区域的随机树或行人。
  let seed=950601;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const pavement=(name,color,cols,rows,shift,depth=1)=>{
    const map=makeTex(512,512,(ctx,w,h)=>{
      const dx=w/cols,dy=h/rows;
      ctx.fillStyle='#726e6c';ctx.fillRect(0,0,w,h);
      const lighten=k=>'rgb('+color.map(v=>Math.round(v+k)).join(',')+')';
      for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
        const a=(j+(i%2)*shift)*dx,b=i*dy,t=(rnd()-.5)*15;
        ctx.fillStyle=lighten(t);
        ctx.fillRect(a+.39,b+.3,dx-.75,dy-.61);
        ctx.fillStyle=lighten(t+11);ctx.fillRect(a,b+.3,dx,.8);
        ctx.fillStyle=lighten(t-9);ctx.fillRect(a+.5,b+dy-1.3,dx,.81);
      }
      for(let i=0;i<5200;i++){
        ctx.fillStyle=i%3?'rgba(53,45,39,.065)':'rgba(248,251,235,.15)';
        ctx.fillRect(rnd()*w,rnd()*h,.35+rnd()*1.75,.35+rnd()*1.6);
      }
    },[1,1]);
    const m=new THREE.MeshLambertMaterial({map,polygonOffset:depth>1,polygonOffsetFactor:0,polygonOffsetUnits:1-depth});
    m.name=name;m.userData.campusSurfaceHint='concrete';return m;
  };
  const spare=(o)=>{o.userData.noCollision=true;return o;};
  const tr=(n,r,b,h,u,y,v,m,N=24)=>{
    const f=face(n,new THREE.CylinderGeometry(r,b,h,N),m);f.position.set(u,y,v);return f;
  };
  const smooth=(a,b,c,d,k=12)=>Array.from({length:k+1},(_,i)=>{
    const t=i/k,s=1-t;
    return [0,1].map(j=>a[j]*s*s*s+3*b[j]*s*s*t+3*c[j]*t*t*s+d[j]*t*t*t);
  });
  // 挤出平面多边形后将顶、底和侧壁一起落到分段地面，不以平盒代替斜路缘。
  const raised=(name,pts,low,high,m)=>{
    const poly=new THREE.Shape(pts.map(([u,v])=>new THREE.Vector2(u,-v)));
    const g=new THREE.ExtrudeGeometry(poly,{depth:high-low,bevelEnabled:false,steps:1});
    g.rotateX(-Math.PI*.5);
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+grade(pos.getZ(i))+low);
    g.computeVertexNormals();return face(name,g,m);
  };
  const band=(n,list,w,low,high,m,closed=false)=>{
    for(let i=1;i<list.length+(closed?1:0);i++){
      const [u,v]=list[i-1],[p,q]=list[i%list.length],du=p-u,dv=q-v;
      const c=box(n,(u+p)/2,(grade(v)+grade(q)+low+high)/2,(v+q)/2,Math.hypot(du,dv)+.01,high-low,w,m);
      c.rotation.y=-Math.atan2(dv,du);c.rotation.z=Math.atan2(grade(q)-grade(v),Math.hypot(du,dv));
    }
  };
  // 植物按同材质合批。石缘参与阻挡，蓬松树叶不替代石缘。
  const shrubGeo=new THREE.IcosahedronGeometry(1,1),finishes=new Map();
  const bud=(n,u,y,v,x,h,z,color)=>{
    if(!finishes.has(n))finishes.set(n,[]);
    finishes.get(n).push([u,y,v,x,h,z,color,rnd()*Math.PI]);
  };
  function finishPlants(){
    for(const [name,list]of finishes){
      const g=new THREE.InstancedMesh(shrubGeo,new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),list.length);
      g.name=name;
      const a=new THREE.Object3D();
      list.forEach(([u,y,v,x,h,z,color,t],i)=>{
        a.position.set(u,y,v);a.rotation.set(.05*Math.sin(i),t,.081*Math.cos(i));a.scale.set(x,h,z);a.updateMatrix();
        g.setMatrixAt(i,a.matrix);g.setColorAt(i,new THREE.Color(color));
      });
      group.add(spare(g));
    }
  }
  const cap=paint(0xe7e3d2),loam=paint(0x604b36),sod=paint(0x566937),verdant=paint(0x869548);
  const shortHedge=[0x657b37,0x677d31,0x74843c,0x53682e,0x4d692c];
  const honey=[0xb0b642,0xb6b650,0x9da944,0xc0bc61,0x9ba138];
  const PI=Math.PI;
  const orbit=(r,t)=>[Math.sin(t)*r,A.pool+Math.cos(t)*r];
  const arc=(r,a,b,k=28)=>Array.from({length:k+1},(_,j)=>orbit(r,a+(b-a)*j/k));
  const fieldSurface=pavement('馆前深灰砖及接缝',[147,145,142],5,9,.5);
  const spine=pavement('校门通长石板',[115,115,117],5,8,.5,3);
  const trackside=pavement('馆侧与红跑道衔接灰板',[144,141,137],6,8,0,3);
  const drives=pavement('校门外缘停车带',[102,101,99],2,2,0,3);
  yard.material=fieldSurface;
  // 门内轴线无车道虚线。沿两列花箱向环池敞开，前坪绕行后分到馆前和右门厅。
  const inner=smooth([5.76,41.69],[4.45,44.99],[3.89,47.57],[A.main/2,51.14],14);
  inner.push([A.main/2,79.39],[3.97,81.49],[4.29,82.21],[4.72,83.36],[4.81,85.68]);
  const carpet=(n,ps,m,h=.005)=>spare(paving(n,ps,m,h));
  carpet('校门中轴铺石',inner.concat(inner.slice().reverse().map(([u,v])=>[-u,v])),spine);
  carpet('校门前黄格底面',[[-14.5,85.68],[14.5,85.68],[12,113],[-12,113]],drives);
  // 1 号片 49.5 秒右侧花池外的浅色斜收边，2 号 5.73 秒从正面可辨。
  carpet('馆右下行短坡铺装',[[21.97,9.1],[24.17,12.57],[29.49,11.34],[29.47,-5.7],[27.73,-7.97],[21.61,-9.35]],trackside);
  carpet('体育馆左侧球场支路',[[-21.96,8.97],[-24.3,13.02],[-28.77,11.67],[-30.71,.8],[-31.48,-9],[-21.34,-7.97]],trackside);
  const wedge=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([
    new THREE.Vector2(7.57,0),new THREE.Vector2(12.38,0),new THREE.Vector2(12.38,.05),
    new THREE.Vector2(7.57,1.19)]),{depth:.135,bevelEnabled:false}),edge);
  wedge.name='侧花台短斜收边';wedge.position.set(21.92,y0,0);wedge.rotation.y=-PI/2;group.add(wedge);
  beam('馆右斜边白石压条',[21.86,y0+1.22,7.56],[21.86,y0+.076,12.38],.146,cap);
  // 校门外一圈黄网格线。在柱间留伸缩门开启后的净口，避免在地上放置碰撞薄片。
  const yellow=paint(0xd6af62);
  yellow.polygonOffset=true;yellow.polygonOffsetFactor=-.14;yellow.polygonOffsetUnits=-5;
  const glaze=(n,u,v,p,q,w,m)=>{
    const l=Math.hypot(p-u,q-v),o=box(n,(u+p)/2,grade((v+q)*.5)+.016,(v+q)/2,l,.009,w,m);
    o.rotation.y=-Math.atan2(q-v,p-u);return spare(o);
  };
  for(const u of [-4.35,4.35])glaze('校门黄格纵边',u,86.22,u,94.54,.091,yellow);
  for(const z of [86.22,94.54])glaze('校门黄格横边',-4.35,z,4.35,z,.091,yellow);
  for(const s of [-1,1])for(let i=-2;i<=2;i++){
    const t=i*2.90,l=Math.max(-4.35,-4.35+t),r=Math.min(4.35,4.35+t);
    glaze('校门黄色斜网格',s*l,90.38+(l-t)*.963,s*r,90.38+(r-t)*.963,.063,yellow);
  }
// 8 号片 26.64–31.40 秒与侧面俯拍的池边台阶。半径取项目标尺，内圈约占外径的 74%。
  // 门前一侧有双扶手，左右是短弧花槽。侧面长槽内侧可见石凳。石板和级差按相对比例估计。
  const pool=A.pool,iron=paint(0x575953),sand=paint(0xcac5b9);
  const copper=paint(0x464738),pipeTone=paint(0x696653);
  const innerR=7.18,bedR=8.88,mainH=.311,lowH=.015;
  const angleIn=PI-.124,shoulder=2.34,lowArc=2.125,corner=.287;
  const shelfBand=(name,ri,ro,start,end,l,h,mat,n=24)=>{
    const loop=arc(ro,start,end,n).concat(arc(ri,end,start,n));
    return raised(name,loop,l,h,mat);
  };
  const tack=(name,r,t,lo,hi,w,m)=>{
    const [x,z]=orbit(r,t);
    return box(name,x,y0+(lo+hi)*.5,z,w,hi-lo,w,m);
  };
  tr('圆池白石基座',A.radius,A.radius,.155,0,y0-.152,pool,edge,144);
  // 顶面在水池处有实洞。水面、收边和人行区不会在同一高度发生深度冲突。
  tr('圆池内壁',innerR,innerR,.062,0,y0-.047,pool,slate,144);
  const pond=tr('浅绿圆池水面',innerR-.037,innerR-.037,.018,0,y0-.006,pool,
    new THREE.MeshPhongMaterial({map:makeRecipe(512,512,(c,w,h)=>{
      let state=10165;
      const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
      const hue=c.createRadialGradient(w*.51,h*.27,0,w*.51,h*.51,w*.53);
      hue.addColorStop(0,'#546141');hue.addColorStop(.46,'#485333');hue.addColorStop(1,'#29361e');
      c.fillStyle=hue;c.fillRect(0,0,w,h);
      for(let i=0;i<6400;i++){
        const radius=.41+next()**5*2.44;
        const x=next()*w,y=next()*h;
        c.fillStyle=i%8?'rgba(23,33,18,.186)':'rgba(189,203,145,.14)';
        c.fillRect(x,y,radius,.74*radius);
        if(i%9===2){
          c.fillStyle=i%4?'rgba(42,53,23,.084)':'rgba(147,147,88,.056)';
          for(let j=0;j<24;j++)c.fillRect(x+next()*16,y+next()*9,radius*4,radius*2.4);
        }
      }
    }),shininess:53,specular:0x8b8f81}),144);
  pond.material.name='体育馆环池水面';
  const lowWalk=shelfBand('池沿环形步面',innerR-.05,A.radius,-lowArc,lowArc,-.10,lowH,sand,112);
  lowWalk.userData.flightTread=true;
  const behind=shelfBand('池后高段步道',innerR-.05,9.266,shoulder,2*PI-shoulder,-.109,mainH,sand,56);
  behind.userData.flightTread=true;
  shelfBand('馆侧池口第一步',9.263,A.radius,angleIn,2*PI-angleIn,-.123,.155,edge,12).userData.flightTread=true;
  for(const side of [-1,1]){
    // 平的两级在弧线上按径向分缝，走线顺弧转入低段。
    for(let j=0;j<2;j++){
      const a=side*(lowArc+j*.1075),b=side*(lowArc+(j+1)*.1075);
      shelfBand('环道侧边短阶',innerR-.04,A.radius,a,b,-.104,j?mainH:.163,ivory,6).userData.flightTread=true;
      const l=orbit(innerR+.02,a),r=orbit(A.radius-.10,a);
      spare(beam('环道踏步收边',[l[0],y0+(j?.30:.152),l[1]],[r[0],y0+(j?.30:.152),r[1]],.022,slate));
    }
    const pieces=[[corner,lowArc,lowH,6],[shoulder,angleIn,mainH,2]];
    for(const [a,b,h,N] of pieces){
      const lo=side*a,hi=side*b,K=N*7;
      const segment=(name,r,R,l,t,m)=>shelfBand(name,r,R,lo,hi,l,t,m,K);
      segment('水池外弧白石花槽',bedR,A.radius,-.105,h+.674,ivory);
      segment('水池弧形压顶',bedR-.037,A.radius+.019,h+.67,h+.737,cap);
      segment('水池花槽种植土',bedR+.078,A.radius-.078,h+.736,h+.771,loam);
      for(let j=0;j<K;j++){
        const u=lo+(hi-lo)*(j+.5)/K,[x,z]=orbit(9.291,u);
        const w=.344+rnd()*.055;
        bud('外圈修剪灌木',x,y0+h+.891+.025*Math.cos(j),z,w,.295,w,honey[j%5]);
      }
      for(let i=0;i<N;i++){
        const t=lo+(hi-lo)*(i+.45)/N,[x,z]=orbit(9.22,t);
        const top=1.666+h+.138*Math.cos(i+side);
        spare(tack('水池修剪小树干',9.22,t,h+.744,top-.232,.099,iron));
        for(let k=0;k<4;k++)bud('水池丛生矮球',x+.178*Math.sin(1.56*k),y0+top-.125*k,
          z+.144*Math.cos(1.56*k),.294-.023*k,.216,.307,shortHedge[(i+k)%5]);
      }
      if(N===6){
        segment('内圈长弧石凳',8.425,8.922,.412,.504,edge);
        for(let j=0;j<=11;j++){
          const t=lo+(hi-lo)*(.015+j*.0883);
          const [x,z]=orbit(8.678,t);
          box('弧凳石脚',x,y0+.207,z,.117,.417,.395,ivory).rotation.y=t;
        }
      }
    }
    {
      const t=side*angleIn;
      for(const r of [8.81,9.245,9.712])tack('馆侧池口扶手柱',r,t,r>9.3?.071:mainH,1.246-(r-8.81)*.13,.051,steel);
      for(let i=1;i<=5;i++)tack('馆侧扶栏细档',8.81+i*.147,t,.686-i*.019,1.25-i*.019,.026,steel);
      for(const y of [.714,1.231]){
        const [x,z]=orbit(8.776,t),[u,v]=orbit(9.729,t);
        beam('馆侧池口扶手',[x,y0+y,z],[u,y0+y-.117,v],.052,steel);
      }
    }
    for(let i=0;i<=13;i++){
      const t=side*(lowArc+(shoulder-lowArc)*i/13);
      const h=.17+.146*Math.min(1,i/8);
      tack('弧池外短栏竖杆',9.609,t,i<7?.158:mainH,.969+h,i%13?.028:.058,steel);
    }
    for(const y of [.58,1.126]){
      const [x,z]=orbit(9.609,side*lowArc),[u,v]=orbit(9.609,side*shoulder);
      beam('弧池短栏顶管',[x,y0+y,z],[u,y0+y+.153,v],.044,steel);
    }
  }
  // 合影牌后沿外弧封边。内侧窄栏只包围水和绿化，侧阶与内圈步道相通。
  const metalArc=(a,b,r,h,n,low)=>{
    for(let i=0;i<=n;i++)tack('池边细杆',r,a+(b-a)*i/n,low,h,i%8?.027:.049,steel);
    for(const y of [low+.083,h-.128,h]){
      band('池边深色横栏',arc(r,a,b,Math.ceil(n/2)),.036,y-.025,y+.021,steel);
    }
  };
  metalArc(-corner,corner,9.614,1.074,32,lowH);
  metalArc(-2.087,2.087,7.241,.931,168,.01);
  metalArc(2.087,2*PI-2.087,7.241,1.147,80,.275);
  for(const side of [-1,1]){
    const [a,b]=orbit(7.241,side*2.087),[c,d]=orbit(7.241,side*1.912);
    const y=y0+.931;
    const near=[6.614*side,y0+1.11,pool-2.41];
    beam('弧台扶手端折角',[c,y,d],near,.061,steel);
    beam('弧台扶手台阶收口',[a,y,b],[a,y0+1.169,b],.063,steel);
  }
  shelfBand('水池侧缘压石',7.104,7.299,-2.087,2.087,-.02,.112,slate,96);
  shelfBand('池后护边',7.104,7.299,2.087,2*PI-2.087,-.09,.369,ivory,48);
  for(let i=0;i<80;i++){
    const t=i*PI/40;
    const [x,z]=orbit(7.31,t),[u,v]=orbit(Math.abs(Math.cos(t))>.959?9.226:8.853,t);
    const h=t>=shoulder&&t<=2*PI-shoulder?mainH:lowH;
    if(t>lowArc&&t<shoulder||t>2*PI-shoulder&&t<2*PI-lowArc)continue;
    spare(beam('弧道铺石分缝',[x,y0+h,z],[u,y0+h,v],.009,slate));
  }
  const jetV=pool+3.281;
  for(const [r,n]of [[.934,8],[2.481,24]]){
    const f=face('环形喷管',new THREE.TorusGeometry(r,.025,7,72),pipeTone);
    f.rotation.x=PI/2;f.position.set(0,y0+.022,jetV);spare(f);
    for(let j=0;j<n;j++){
      const t=j*2*PI/n;
      spare(tr('环管短喷嘴',.029,.057,.088,Math.sin(t)*r,y0+.057,jetV+r*Math.cos(t),pipeTone,8));
    }
  }
  for(let j=0;j<8;j++){
    const t=j*PI/4+.11;
    const o=spare(box('喷泉放射分支',Math.sin(t)*1.482,y0+.006,jetV+Math.cos(t)*1.482,.074,.059,2.98,copper));
    o.rotation.y=t;
    const jet=spare(tr('池底短扩管',.111,.124,.507,Math.sin(t)*2.854,y0+.028,jetV+Math.cos(t)*2.854,copper,12));
    jet.rotation.order='YXZ';jet.rotation.y=t;jet.rotation.x=PI/2-.14;
    spare(tr('环管小支座',.057,.073,.138,Math.sin(t)*2.481,y0-.052,jetV+Math.cos(t)*2.481,copper,10));
  }
  spare(tr('喷泉中心喷嘴',.052,.112,.243,0,y0+.093,jetV,pipeTone,12));
  spare(box('池底横向配水管',0,y0+.025,pool+.69,11.417,.049,.046,pipeTone));
  // 石牌后侧六扇植床及两边矮绿篱在金属栏板以内，中央留出检修口。
  const bank=smooth([-6.614,pool-2.41],[-4.682,pool-2.383],[-2.922,pool-.834],[0,pool-.365],20);
  const shelf=bank.concat(bank.slice(0,-1).reverse().map(([u,v])=>[-u,v]));
  const ends=Math.acos(-2.41/7.041);
  raised('池后半月花圃',shelf.concat(arc(7.041,ends,2*PI-ends,47)),.001,.356,loam);
  band('月牙花池内沿',shelf,.097,.156,.406,cap);
  const brown=paint(0x633f30);
  for(let i=0;i<6;i++){
    const a=2.118+i*.3412,b=a+.319;
    raised('池后放射花床',arc(6.967,a,b,10).concat(arc(2.974,b,a,7)),.351,.635,i%2?brown:loam);
    for(let r=3.21;r<6.81;r+=.476){
      const n=Math.ceil(r*.341/.46);
      for(let j=0;j<n;j++){
        const [x,z]=orbit(r,a+(b-a)*(j+.5)/n);
        bud('池后细叶扇带',x,y0+.638+rnd()*.055,z,.359,.296,.341,
            (i%2?[0x744540,0x683939,0x693935]:[0x715645,0x695442,0x664938])[j%3]);
      }
    }
  }
  for(const side of [-1,1]){
    const ray=shelf.slice(0,16).map(([x,z])=>[-side*x,z]);
    for(const y of [.461,.942,1.088])band('月牙形花圃内圈栏顶',ray,.036,y,y+.043,steel);
    for(let j=0;j<ray.length;j++){
      const [x,z]=ray[j];
      for(const f of (j?[0,.5]:[0])){
        const [px,pz]=ray[j?j-1:j];
        spare(box('月牙内栏细格',x+(px-x)*f,y0+.749,z+(pz-z)*f,.032,.721,.032,steel));
      }
      bud('池后弧线矮篱',x*.963,y0+.73,z-.487,.523,.345,.513,shortHedge[j%5]);
    }
    for(const dz of [2.556,3.758]){
      const x=side*(dz<3?1.54:1.765);
      for(let k=0;k<7;k++)bud('池后黄绿矮球',x+.255*Math.cos(k*2.4),y0+1.244+.26*Math.sin(k*2.2),
        pool-dz+.255*Math.sin(k*2.4),.479,.486,.469,honey[(k+3)%5]);
    }
  }
  const redStone=paint(0x854240),shadeStone=paint(0x5c3535);
  for(const side of [-1,1]){
    box('养德迪智双石基',1.518*side,y0+.118,pool,1.122,.405,.818,slate);
    box('养德迪智石腿',1.518*side,y0+1.632,pool,1.037,2.658,.768,redStone);
    box('养德迪智双牌额',side*1.14,y0+3.218,pool,1.819,1.644,.808,redStone);
    box('双石上浅灰压边',side*1.14,y0+4.044,pool,1.838,.055,.825,edge);
    const tex=makeTex(320,190,(c,w,h)=>{
      c.clearRect(0,0,w,h);c.font='bold 124px KaiTi,serif';c.fillStyle='#edce8e';
      c.textAlign='center';c.textBaseline='middle';
      c.fillText(side<0?'养':'迪',w*.267,h*.5);c.fillText(side<0?'德':'智',w*.733,h*.5);
    });
    const board=face('圆池金字',new THREE.PlaneGeometry(1.799,1.388),new THREE.MeshLambertMaterial({map:tex,alphaTest:.36}));
    board.position.set(side*1.14,y0+3.235,pool+.413);spare(board);
    spare(box('石牌浅色内框',side*.972,y0+1.42,pool+.354,.042,1.943,.045,edge));
    spare(box('石牌后浅色托座',side*.844,y0+1.373,pool-2.187,.187,2.084,2.838,slate));
    for(let j=1;j<4;j++)spare(box('石牌正面分板线',side*1.516,y0+.35+j*.67,pool+.386,1.035,.021,.012,shadeStone));
    for(const y of [2.416,3.99])spare(box('题字下浅色嵌线',side*1.141,y0+y,pool+.409,1.814,.022,.012,sand));
  }
  const arch=new THREE.Shape();
  arch.absarc(0,0,1.173,0,PI,false);arch.absarc(0,0,1.006,PI,0,true);arch.closePath();
  const hoop=face('池心石牌拱券',new THREE.ExtrudeGeometry(arch,{depth:.91,bevelEnabled:false,curveSegments:24}),edge);
  hoop.position.set(0,y0+.081,pool-.464);
  spare(box('双石后方检修墙',0,y0+1.283,pool-3.788,1.898,1.994,.211,ivory));
  for(let i=0;i<5;i++)spare(box('双石拱后检修小级',0,y0+.357+i*.174,pool-2.944+i*.326,1.484,.177,.337,slate));
  // 后续校门绿植沿用原独立序列，池内灌木数量不影响其他区域。
  seed=3640714338;

  const paintBrass=paint(0xac894a),paintPalm=paint(0x958276),leafBase=paint(0x506b37);
  const shade=paint(0xefe5cd),bulb=new THREE.SphereGeometry(.159,10,7);
  // 16.mp4 14.50、10.mp4 11.00 和 8.mp4 正视。叶片受重力下垂，羽状小叶绕主轴分生。
  const palmPos=[],palmRGB=[];
  function palm(u,y,v,phase){
    const addFace=(a,b,c,color)=>{
      for(const p of [a,b,c]){
        palmPos.push(...p);
        palmRGB.push(color.r,color.g,color.b);
      }
    };
    for(let i=0;i<15;i++){
      const ang=phase+i*2.39996,r=2.7+.8*rnd(),c=Math.cos(ang),s=Math.sin(ang);
      const lift=i<9?.53+i*.047:1.21+(i-9)*.193,drop=i<9?2.9-rnd()*.58:1.89;
      const along=(t,a=0,h=0)=>[u+r*t*c-s*a,y+lift*Math.sin(t*2.56)+t*(.65-drop*t)+h,v+r*t*s+c*a];
      const col=new THREE.Color([0x38622d,0x446c31,0x5d803e,0x396535,0x416d42][(i+phase+10)%5]).convertSRGBToLinear();
      for(let j=0;j<11;j++){
        const t0=j/11,t1=(j+1)/11,w=.027*(1-t0*.67);
        addFace(along(t0,w),along(t1,w),along(t0,-w),col);
        addFace(along(t0,-w),along(t1,w),along(t1,-w),col);
        if(j===0)continue;
        const len=.549*Math.sin(t0*2.92)+.08;
        for(const side of [-1,1]){
          const mid=along(t0+.074,side*len*.716,-len*.26);
          const tip=along(t0+.165,side*len,-len*(.83+.3*rnd()));
          addFace(along(t0),mid,along(t1),col);
          addFace(mid,tip,along(t1),col);
        }
      }
    }
  }
  function finishPalm(){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(palmPos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(palmRGB,3));
    geo.computeVertexNormals();
    spare(face('棕榈长羽叶',geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  }
  // 主路两边是分段的黄色绿篱，后方是棕榈及树荫通道。沿照片可辨的弧头逐渐收窄。
  // 远景花箱被树盖住，按 8.mp4 56.08 秒可见间距连续布置，盆数并非实测。
  for(const s of [-1,1]){
    const endX=v=>A.main/2+1.778*Math.pow(Math.max(0,Math.min(1,(51.28-v)/9.05)),2.04);
    for(let i=0;i<14;i++){
      const v1=42.9+i*2.704,v2=v1+2.46;
      const row=[[s*endX(v1),v1],[s*endX(v2),v2],[s*(endX(v2)+1.42),v2],[s*(endX(v1)+1.42),v1]];
      raised('校门主路花箱座',row,-.024,.552,iron);
      const capLine=row.map(([u,v])=>[u-.026*s,v]);
      band('深色花箱黄铜上沿',capLine,.063,.45,.51,paintBrass,true);
      for(let j=0;j<9;j++){
        const r=v1+.21+j*.25;
        const u=s*(endX(r)+.52+j%2*.36);
        bud('校门两行金叶篱',u,grade(r)+.987+.089*rnd(),r,.614,.639,.536,honey[(j+i)%5]);
      }
    }
    const bed=[[s*9.27,43.48],[s*10.08,42.511],[s*12.30,43.55],[s*12.86,44.66],
      [s*12.86,76.64],[s*12.29,77.77],[s*11.63,78.2],[s*9.36,77.96],[s*8.98,76.61],[s*8.98,44.613]];
    raised('校门棕榈绿带',bed,-.042,.131,sod);
    band('树带齐平码边',bed,.156,-.053,.166,edge,true);
    for(let j=0;j<84;j++){
      const v=43.89+j*.405;
      bud('树下高低色带',s*(j%2?10.729:9.92),grade(v)+.303,v,.66,.31+rnd()*.17,.643,
        (j%18<9?shortHedge:[0x653738,0x884b44,0x773e40,0x743732,0x6b3a40])[j%5]);
    }
    for(let i=0;i<7;i++){
      const z=45.18+i*5.033,u=11.217*s,h=8.77+(i%3)*.44+.28*rnd();
      const y=grade(z);
      tr('校道棕榈灰干',.215,.325,h,u,y+h/2,z,paintPalm,12);
      tr('棕榈根座',.329,.404,.62,u,y+.383,z,paintPalm,12);
      tr('棕榈葱绿叶鞘',.292,.231,.91,u,y+h+.297,z,leafBase,10);
      for(let k=0;k<3;k++){
        const t=h-.42-k*.355;
        tr('棕榈叶痕',.247,.249,.039,u,y+t,z,edge,10).userData.noCollision=true;
      }
      palm(u,y+h+.67,z,i+s);
    }
    for(const v of [43.84,53.15,63.62,74.4]){
      const u=s*(endX(v)+.822),y=grade(v);
      box('校道矮灯竖管',u,y+1.053,v,.051,2.14,.051,iron);
      for(const a of [-1,1]){
        beam('双头灯短臂',[u,y+1.82,v],[u+.22*a,y+2.16,v],.035,iron);
        const ball=face('校道双头灯乳白玻璃',bulb,shade);
        ball.position.set(u+.22*a,y+2.21,v);spare(ball);
      }
    }
  }
  // 1 号片 47.77 和 16 号片 15.17 的馆前右侧分流岛。朝门厅一侧留通口。
  const curve=smooth([18.14,22.83],[15.97,21.42],[16.81,17.039],[19.17,16.21],16);
  const edging=curve.concat([[21.41,14.77],[21.99,14.93],[22.165,15.725],[21.941,22.64],[20.885,23.387]]);
  raised('实验楼门前分流绿岛',edging,-.035,.34,brick);
  band('分流岛浅色缘石',edging,.12,.33,.403,cap,true);
  raised('分流岛草皮',edging,.35,.407,sod);
  for(let i=0;i<21;i++){
    const [u,v]=edging[i];
    bud('分流岛低绿篱',u*.82+3.451,.74+y0,v*.82+3.432,.612,.502,.583,shortHedge[i%5]);
  }
  const trib=[[14.76,38.26],[15.17,36.928],[16.447,36.52],[18.86,38.65],[20.17,40.61],
     [20.428,80.62],[18.92,82.35],[15.625,82.72],[14.647,80.639]];
  raised('右侧校道连续树池',trib,-.048,.125,sod);
  band('门厅外树池路缘',trib,.131,.009,.175,edge,true);
  finishPalm();
  // 入口和门厅的路面分区
  // 8.mp4 开场球冠正面，2.mp4 0.9–3.4 秒斜上方。球冠和黄格在同一轴线上。
  // 实拍伸缩门是闭合的。场景采用收拢状态，保留门箱、折片和轮脚，并留出可走的中轴。
  const atGate=grade(A.gate),postTone=paint(0xb5b5ad),ashlar=paint(0x646771);
  const brass=paint(0xaa8557),cast=paint(0x4c4641),pearl=paint(0xe7d3ac);
  for(const s of [-1,1]){
    const u=s*A.pillarAxis,v=A.gate;
    const postStart=group.children.length;
    const sh=(n,b,t,l,h,m)=>tr(n,t,b,h-l,u,atGate+(l+h)/2,v,m,36);
    sh('小学部球冠门柱基脚',.68,.65,-.04,.265,ashlar);
    sh('门柱基座圆边',.687,.70,.266,.34,slate);
    sh('校门柱脚斜收口',.657,.52,.34,.477,postTone);
    sh('小学部门柱圆身',.518,.51,.477,5.019,ivory);
    for(const h of [.56,.64,4.926,5.04])sh('门柱束腰线脚',.538,.538,h,h+.032,edge);
    sh('门柱鼓形柱头',.51,.708,5,5.433,slate);
    sh('门柱鼓形柱头',.708,.586,5.433,5.609,ashlar);
    box('球冠下深色方石',u,atGate+5.718,v,1.772,.237,1.735,ashlar);
    box('门柱浅色挑边',u,atGate+5.858,v,1.844,.063,1.805,postTone);
    sh('铜球基托',.349,.314,5.87,5.962,cast);
    sh('铜球颈圈',.144,.231,5.963,6.09,brass);
    const y=atGate+6.55;
    const globe=face('校门铜质雕花球芯',new THREE.SphereGeometry(.492,28,18),pearl);
    globe.position.set(u,y,v);
    for(let i=0;i<5;i++){
      const hoop=face('球面铜带经线',new THREE.TorusGeometry(.505,.019,5,42),cast);
      hoop.position.set(u,y,v);hoop.rotation.order='YXZ';hoop.rotation.set(.394,i*PI/5,0);spare(hoop);
    }
    for(let r=0;r<3;r++)for(let i=0;i<7;i++){
      const t=2*PI*(i+(r%2)*.5)/7,a=(r-1)*.72;
      const ring=spare(face('铜球花孔',new THREE.TorusGeometry(.146,.025,5,16),r===1?cast:brass));
      ring.rotation.order='YXZ';ring.rotation.set(-a,t,.47);
      ring.position.set(u+Math.sin(t)*Math.cos(a)*.489,y+Math.sin(a)*.489,v+Math.cos(t)*Math.cos(a)*.489);
    }
    // 严守原片可辨字，门联后半段被强光和遮挡影响，保留留白。
    const film=makeRecipe(256,1280,(c,w,h)=>{
      c.fillStyle='#b63851';c.fillRect(0,0,w,h);c.strokeStyle='#d69786';c.lineWidth=4;c.strokeRect(7,7,w-14,h-14);
      c.fillStyle='#f9edc5';c.font='bold 74px SimSun,serif';c.textBaseline='middle';c.textAlign='center';
      const letters=s<0?'平心育才':'立志树人';
      Array.from(letters).forEach((t,i)=>c.fillText(t,w*.5,79+i*82));
    });
    const poster=face('小学部门柱竖联可辨段',new THREE.CylinderGeometry(.523,.528,4.038,22,1,true,-.944,1.888),
      new THREE.MeshLambertMaterial({map:film,side:THREE.DoubleSide}));
    poster.position.set(u,atGate+2.729,v);spare(poster);
    // 按 8 号片正面与侧面联合拟合球心距柱脚。只放大本柱的座、线脚、球冠及竖联。
    const factor=7.67/6.55;
    for(const part of group.children.slice(postStart)){
      const p=part.position;
      p.set(u+(p.x-u)*factor,atGate+(p.y-atGate)*factor,v+(p.z-v)*factor);
      part.scale.multiplyScalar(factor);
    }
    const q=83.056;
    box('校门伸缩门箱',s*3.891,grade(q)+.652,q,.379,1.304,.529,ashlar);
    box('门箱迎面金属板',s*3.891,grade(q)+.65,q+.274,.307,1.192,.027,ivory);
    box('门箱上深色小窗',s*3.891,grade(q)+1.005,q+.291,.217,.156,.016,dark);
    for(let j=0;j<9;j++){
      const x=s*(4.136+.118*j),h=grade(q);
      for(const sign of [-1,1]){
        const b=q+sign*.159;
        beam('收合伸缩门折臂',[x,h+.129,b],[x+s*.122,h+1.135,b],.027,steel);
        beam('收合伸缩门折臂',[x,h+1.135,b],[x+s*.122,h+.129,b],.027,chalk);
      }
      if(j%3===0)box('伸缩门轮脚',x,h+.099,q,.077,.196,.37,dark);
    }
    // 立柱两边有固定铁格和端部开口，门外临时路锥与车辆不固定入模。
    for(const h of [.18,1.21])
      box('门外侧铁格短栏',s*6.704,atGate+h,84.61,3.09,.052,.07,iron);
    for(let i=0;i<=16;i++)
      box('门侧铁格竖杆',s*(5.126+i*.195),atGate+.716,84.61,.037,1.43,.037,iron);
  }
  // 航拍从校外朝馆看，门右的浅棚不能挡住门内环行侧道。
  box('校门右值守棚台基',8.409,atGate+.033,84.876,3.65,.135,2.66,edge);
  for(const u of [6.894,9.924])for(const v of [83.89,85.95])
    box('侧棚细白柱',u,atGate+1.21,v,.077,2.42,.077,ivory);
  box('校门小棚浅檐',8.409,atGate+2.462,84.92,3.998,.115,2.758,cap);
  box('门棚侧挡板',9.923,atGate+.935,84.92,.08,1.831,2.112,postTone);
  // 10 号片 9.47，入口正面是通路。中间孤植树与成排树不连成一堵墙。
  tr('年级厅左手植树穴',1.26,1.26,.157,25.71,y0+.066,21.74,edge);
  tr('年级厅左手绿岛树圈',1.14,1.14,.156,25.71,y0+.138,21.74,sod);
  // 朝向体育馆的年级门厅。10.mp4 9.03–10.13 秒可辨四五六年级门廊、短阶与三角门楣。
  // 相机与馆宽联合反投，保留原门洞的世界位置。阶数据浅色平行边估 2 级，室内未知。
  const [doorU,doorV]=A.door;
  const entrance=new THREE.Group();entrance.name='四五六年级临馆入口';
  entrance.position.set(doorU,y0,doorV);entrance.rotation.y=-PI/2-.8*PI/180;group.add(entrance);
  const vestibule=(n,x,y,z,w,h,d,m)=>campusBox(entrance,n,x,y,z,w,h,d,m);
  const kicker=(n,a,b,size,m)=>campusBeam(entrance,n,a,b,size,m);
  const umber=paint(0x86483d),charcoal=paint(0x3a4047),redSkirt=paint(0x9e5d50);
  // 两级踏台一直延伸至可见内墙，保留侧柱之间的通行缝。
  vestibule('年级门厅低阶',0,.073,1.836,8.732,.146,.485,slate).userData.flightTread=true;
  vestibule('年级门厅高阶',0,.145,1.371,8.498,.29,.47,base).userData.flightTread=true;
  vestibule('年级门厅进深平台',0,.145,-.89,11.98,.29,4.08,edge).userData.flightTread=true;
  vestibule('门厅顶层低梁',0,3.121,.267,12.21,.469,.82,plaster);
  vestibule('门厅檐下吊顶',0,3.209,.438,7.431,.218,1.862,plaster);
  for(const s of [-1,1]){
    vestibule('年级门厅对联方柱',s*3.472,1.686,1.06,.492,2.893,.56,ivory);
    vestibule('年级入口方柱脚',s*3.472,.358,1.06,.539,.289,.602,ashlar);
    vestibule('年级门廊侧柱',s*5.881,1.649,.35,.382,3.29,.484,plaster);
    vestibule('年级檐下侧面墙',s*5.971,1.712,-1.115,.136,3.19,2.411,slate);
    kicker('白石三角檐斜边',[s*3.79,3.275,1.516],[0,4.662,1.516],.191,ivory);
    kicker('门头石线脚内沿',[s*3.61,3.241,1.522],[0,4.512,1.522],.066,edge);
  }
  const monogram=new THREE.Shape([new THREE.Vector2(-3.83,3.21),new THREE.Vector2(0,4.63),new THREE.Vector2(3.83,3.21)]);
  const capstone=new THREE.Mesh(new THREE.ExtrudeGeometry(monogram,{bevelEnabled:false,depth:1.46}),plaster);
  capstone.position.z=.014;capstone.name='四五六年级人字门额';entrance.add(capstone);
  vestibule('年级入口檐边石',0,3.121,1.429,7.812,.187,.223,cap);
  const words=(parent,n,str,u,y,v,w,h,rot,ink,vertical=false)=>{
    const tex=makeTex(vertical?128:768,vertical?768:128,(g,a,b)=>{
      g.clearRect(0,0,a,b);g.font='bold '+(vertical&&str.length>3?124:100)+'px "KaiTi","SimSun",serif';
      g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
      [...str].forEach((c,i)=>g.fillText(c,vertical?a/2:a*(i+.5)/str.length,vertical?b*(i+.5)/str.length:b/2));
    });
    const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,alphaTest:.28}));
    o.name=n;o.position.set(u,y,v);o.rotation.y=rot;parent.add(spare(o));
  };
  words(entrance,'门楣年级字','四五六年级',0,3.539,1.552,4.284,.498,0,'#3f352f');
  // 门厅背景为深色同心弧线板，保留弧形分格与浅边，海报及具体小字无可靠读数。
  vestibule('门厅深处展板墙',0,1.518,-2.845,5.96,2.578,.145,blue);
  for(const s of [-1,1]){
    vestibule('入口深处玻璃分格',4.34*s,1.53,-2.798,2.54,2.478,.081,charcoal);
    vestibule('入口深处推拉框',4.34*s,1.53,-2.739,.061,2.478,.054,ivory);
  }
  for(const r of [1.14,1.69,1.802,2.12,2.37]){
    const m=new THREE.Mesh(new THREE.TorusGeometry(r,r===1.69?.103:.046,5,40,PI),r===1.14?ashlar:chalk);
    m.name='年级门厅同心半弧';m.position.set(0,.294,-2.717);entrance.add(m);
  }
  // 台阶外侧临路窗裙和白缝。覆盖范围限于入口旁三个面宽。
  for(let j=1;j<=3;j++){
    vestibule('临校道红砖窗裙',7.22,j*3.4+.343,.062,27.33,.761,.123,redSkirt);
    vestibule('临校道白色分层线',7.22,j*3.4-.062,.094,27.33,.09,.118,cap);
  }
  for(let j=0;j<=6;j++){
    const x=-6.2+j*4.469,baseY=Math.abs(x)<5.98?3.31:.03;
     vestibule('靠门厅竖向分格',x,(16.93+baseY)*.5,.108,.334,16.93-baseY,.291,plaster);
  }
  vestibule('实验楼白色竖带',-12.158,8.45,.167,4.388,16.93,.526,plaster);
  words(entrance,'实验楼竖题','实验楼',-12.158,11.015,.434,1.3,4.176,0,'#5d412d',true);
// 10 号片 9.43–9.75 秒。三角门额有三道内线，正面蓝白弧形展板凹进门柱后。
  // 左柱首字暂读作“诵”，其余依据 10 号片 9.72 及 16 号片 16.72 两帧。展板小字不推定。
  const inkTone=paint(0x434340);
  const vtrim=(...args)=>spare(vestibule(...args));
  const rimTone=paint(0xb9b6ac),letter=paint(0x85353b),panel=paint(0x26577b);
  for(const s of [-1,1]){
    for(const d of [0,.18,.36]){
      const y=4.287-d;
      kicker('实验楼门头细线',[s*(2.743-d*2.634),3.762,1.513],[0,y,1.513],.037,rimTone);
    }
    vtrim('年级门廊柱外框',s*3.483,1.684,1.367,.497,2.673,.081,plaster);
    vtrim('年级门廊柱红底座',s*3.484,.41,1.421,.521,.191,.031,letter);
    vtrim('年级门厅边台面',s*4.683,2.804,.837,1.744,.072,.519,ivory);
    vtrim('年级门廊上色边柱',s*3.901,1.689,.211,.384,2.893,.428,umber);
    vtrim('檐下深色小窗',s*5.111,1.882,-2.681,.643,1.705,.068,inkTone);
    for(let k=-1;k<=1;k++)vtrim('年级门楣圆灯',2.787*s,3.014,.287+k*.506,.257,.068,.151,ivory);
    words(entrance,'年级入口竖联',s<0?'诵千古美文':'做少年君子',s*3.476,1.689,1.443,.434,2.366,0,'#862034',true);
    for(let k=0;k<2;k++){
      const x=s*(4.074+k*.816);
      vtrim('展板旁铝框',x,1.577,-2.661,.066,2.448,.13,edge);
      for(let j=0;j<3;j++)vtrim('年级门厅通知单',x+.298*s,1.748-j*.352,-2.643,.364,.229,.016,j===0?ivory:plaster);
    }
  }
  // 使用简化圆弧和色带，中心只留可辨认的浅色轮廓。
  const scarlet=new THREE.Shape([new THREE.Vector2(-.341,3.849),new THREE.Vector2(.885,4.132),new THREE.Vector2(1.62,3.852)]);
  const flare=new THREE.Mesh(new THREE.ShapeGeometry(scarlet),letter);
  flare.position.z=1.574;flare.name='年级门额红色三角嵌片';entrance.add(spare(flare));
  const hallFace=makeRecipe(1024,448,(c,w,h)=>{
    c.fillStyle='#316280';c.fillRect(0,0,w,h);
    const arc=(r,color,width,a=Math.PI,b=2*Math.PI)=>{
      c.beginPath();c.arc(518,373,r,a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke();
    };
    for(const [r,shade,q]of [[352,'#2e4364',34],[310,'#b7d4d9',37],[293,'#477b96',9],[251,'#162c51',72],[180,'#9ec7cd',32],[132,'#3c5a80',56]]){
      arc(r,shade,q);
    }
    for(let i=0;i<34;i++){
      const t=Math.PI+i*Math.PI/34;
      arc(252,i%3===0?'#f2f0d3':'#aac5d0',13,t,t+.052);
    }
    for(const [x,color]of [[44,'#7f332e'],[123,'#48988f'],[878,'#a89a72'],[954,'#345784']]){
      c.fillStyle='#d6ddcf';c.fillRect(x-32,161,67,208);
      c.fillStyle=color;c.fillRect(x-24,176,48,64);
      for(let j=0;j<8;j++)c.fillRect(x-24,263+j*11,48-(j%3)*4,4);
    }
    c.lineWidth=21;c.strokeStyle='#dfdfcc';
    c.beginPath();c.moveTo(521,302);c.bezierCurveTo(412,229,354,349,511,383);
    c.bezierCurveTo(695,321,627,236,521,302);c.stroke();
    c.beginPath();c.arc(518,224,32,0,2*Math.PI);c.stroke();
  });
  const poster=new THREE.Mesh(new THREE.PlaneGeometry(5.9,2.543),new THREE.MeshLambertMaterial({map:hallFace}));
  poster.name='年级门厅蓝白弧面宣传板';poster.position.set(0,1.577,-2.59);entrance.add(spare(poster));
  for(const s of [-1,1]){
    vestibule('门额上方深色方框',s*1.478,5.171,.445,1.021,1.007,.11,umber);
    vtrim('门额上方浅嵌框',s*1.478,5.171,.509,.942,.906,.063,charcoal);
    for(let k=0;k<3;k++)vtrim('门额铜色方框条',s*1.478,5.487-k*.316,.566,.848,.061,.052,brass);
  }
  vtrim('门顶小圆座',0,5.841,.421,.103,1.116,.182,umber);
  for(let k=-2;k<=2;k++)vtrim('门顶小金属片',k*.204,6.107-.097*Math.abs(k),.547,.196,.298,.07,brass).rotation.z=-k*.413;
  // 窗面细分一直延续到靠馆的窄窗，单独保留实验楼题字白带。
  // 仅覆盖本次细分的正立面，透视变化时旧的宽窗底色不会从窄窗之间露出。
  vtrim('实验楼竖格窗后上墙',-5.604,10.129,.021,47.672,13.495,.042,plaster);
  for(const [a,b]of [[-29.44,-6.047],[6.047,18.235]])vtrim('实验楼首层原墙面',(a+b)/2,1.661,.022,b-a,3.392,.043,plaster);
  const stainless=paint(0xa6a8a3),blinds=paint(0x857d6f);
  for(let j=0;j<5;j++){
    const y=1.783+j*3.4;
    for(let k=0;k<20;k++){
      const x=-28.166+k*2.373;
      if(Math.abs(x+12.158)<2.919||(!j&&Math.abs(x)<7.031))continue;
      const wide=x> -10,span=wide?2.138:1.93,h=wide?1.871:1.804;
      vtrim('实验楼分组长窗',x,y,.075,span,h,.146,charcoal);
      vtrim('实验楼窗内百叶',x,y,.145,span-.117,h-.074,.064,(k+j)%4?blinds:inkTone);
      for(let a=0;a<=6;a++)vtrim('实验楼钢格栅',x+span*(a/6-.5),y,.201,.033,h+.034,.054,stainless);
      for(const v of [-.491,.03,.183,.487])vtrim('实验楼格栅横杆',x,y+h*v,.214,span,.035,.047,stainless);
      for(const s of [-1,1])vtrim('实验楼窗框立柱',x+s*span*.498,y,.226,.069,h,.123,ivory);
      vtrim('实验楼白色窗台',x,y-h*.5-.024,.203,span+.138,.092,.375,ivory);
      if(wide&&j>0)vtrim('实验楼红瓷窗裙',x,y-h*.5-.503,.133,span+.161,.877,.057,redSkirt);
    }
  }
  batchStaticBoxes(entrance);
  // 左侧红砖校道与贴墙篮球架。10.mp4 10.17–11.27，16.mp4 14.73、22.87。
  // 16 号片 14.73 秒两组蓝架同时可见，间距用墙面三跨窗与两棵树定位。
  const wing=new THREE.Group();wing.name='图书馆外侧红砖校道';
  wing.position.set(A.local(-212,-91)[0],grade(46),A.local(-212,-91)[1]);
  wing.rotation.y=PI/2-2.30*PI/180;group.add(wing);
  const wbox=(n,x,y,z,w,h,d,m)=>campusBox(wing,n,x,y,z,w,h,d,m);
  const brickBase=paint(0x894238),pewter=paint(0x879399);
  wbox('校道红墙饰面',-15.9,2.03,8.311,21.68,4.26,.122,brickBase);
  for(let j=0;j<22;j++)wbox('红墙砖缝',-15.9,.045+.192*j,8.389,21.68,.013,.041,redSkirt);
  for(const k of [-25.02,-20.56,-16.1,-11.64,-7.18]){
    wbox('红墙球架后格窗',k,1.623,8.423,2.56,1.788,.106,charcoal);
    for(const j of [-1,0,1])wbox('球架后格窗横框',k,1.623+.884*j,8.484,2.62,.041,.044,ivory);
    for(let j=0;j<12;j++)wbox('球架后格窗竖框',k-1.27+.23*j,1.623,8.502,.038,1.804,.039,pewter);
    wbox('砖墙深色竖缝',k-1.647,2.096,8.428,.118,4.303,.118,umber);
  }
  const backboard=new THREE.MeshPhongMaterial({color:0x52716a,transparent:true,opacity:.52,depthWrite:false});
  backboard.userData.campusSurfaceHint='glass';
  for(const poleX of [-9.41,-23.14]){
    wbox('侧道蓝色篮球架立管',poleX,1.692,9.42,.233,3.216,.242,blue);
    wbox('侧道蓝色篮球架挑臂',poleX,3.306,10.634,.204,.179,2.612,blue);
    for(const s of [-1,1])campusBeam(wing,'侧道篮架斜撑',[poleX,2.65,9.42],[poleX+s*.633,3.324,11.78],.093,blue);
    wbox('红墙篮板',poleX,3.557,11.949,1.803,1.059,.079,backboard);
    for(const s of [-1,1]){
      wbox('侧篮板竖边',poleX+s*.874,3.557,11.996,.036,1.079,.034,chalk);
      wbox('侧篮板横边',poleX,3.557+s*.518,11.996,1.798,.04,.034,chalk);
      wbox('侧篮板内线',poleX+.292*s,3.376,12.012,.046,.468,.025,ivory);
      wbox('侧篮板内线',poleX,3.376+.234*s,12.012,.606,.046,.025,ivory);
    }
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.229,.024,7,18),brick);
    rim.name='侧道篮圈';rim.rotation.x=-PI/2;rim.position.set(poleX,3.05,12.253);wing.add(rim);
    for(const side of [-1,1]){
      campusBeam(wing,'贴墙球架三角撑',[poleX,2.087,9.42],[poleX+side*.276,3.27,10.44],.129,blue);
      wbox('红墙球架浅绿篮板边',poleX+side*.892,3.557,12.003,.046,1.09,.045,blue);
    }
    wbox('篮架深色底座',poleX,.042,9.42,.558,.085,.585,ashlar);
  }
// 1 号片 41.77–43.13 和 8 号片 42.21 秒。门廊前铺地连贯，仅左边缘呈锯齿状。
  // 沿用真实场坪的微坡，不把斜向收边挤成横挡两处入口的七级大台阶。
  const lib=(x,z)=>[wing.position.x+Math.cos(wing.rotation.y)*x+Math.sin(wing.rotation.y)*z,
    wing.position.z-Math.sin(wing.rotation.y)*x+Math.cos(wing.rotation.y)*z];
  const tilePath=([x,z])=>lib(x,z);
  const frow=[[-4.13,8.287],[9.535,8.287],[9.535,4.33],[17.181,4.33],[17.181,11.393],
    [9.46,11.393],[9.534,16.68],[1.032,16.68]];
  const rimline=[[1.039,16.68]];
  for(let j=0;j<6;j++){
    const x=1.039-(j+1)*.885,z=16.68-j*.827;
    rimline.push([x,z],[x,z-.827]);
  }
  frow.push(...rimline.slice(1),[-4.17,10.421]);
  carpet('图书馆连贯门前石板',frow.map(tilePath),trackside,.009);
  for(let i=1;i<rimline.length;i++){
    const [x,z]=rimline[i-1],[s,t]=rimline[i];
    const v=lib((x+s)*.5,(z+t)*.5)[1];
    spare(wbox('图书馆地面折线拼缝',(x+s)/2,grade(v)-grade(46)+.012,(z+t)/2,Math.abs(x-s)+.043,.011,Math.abs(z-t)+.043,dark));
  }
  // 树列在宽檐外，蓝色低座在花圃前。避开侧门和球架下的通道。
  const plan=[[11.04,11.5],[16.56,10.884],[17.84,6.726],[24.26,6.438],[25.68,10.037],[24.269,12.067],
    [20.222,13.191],[15.46,13.77],[11.096,13.392]].map(tilePath);
  raised('图书馆东花台砖座',plan,-.033,.356,brick);
  raised('图书馆花树下土层',plan,.358,.404,loam);
  band('图书馆东花台白色压边',plan,.143,.357,.497,cap,true);
  for(let i=0;i<63;i++){
    const [u,v]=lib(12.038+11.3*rnd(),11.833+.903*rnd());
    bud('馆东绿篱',u,grade(v)+.642,v,.387+.454*rnd(),.358,.542,shortHedge[i%5]);
  }
  // 16 号片 20.01 秒贴近花带可见紫红色花簇。
  const petals=[0xad2152,0xdf487f,0xaa325c,0xe16883];
  for(let j=0;j<3;j++){
    const start=[14.5,19.63,23.68][j],z=[13.05,12.27,11.32][j];
    for(let k=0;k<34;k++){
      const [x,y]=lib(start-.986+1.932*rnd(),z+rnd()*.376);
      bud('图书馆花木',x,grade(y)+1.021+rnd()*.261,y,.347,.458,.29,shortHedge[(k+j)%4]);
      bud('图书馆紫红色花簇',x+.051,grade(y)+1.224+rnd()*.32,y,.172,.136,.195,petals[k%4]);
    }
  }
  const benchBlue=paint(0x3f688e);
  const hy=grade(lib(17.974,13.693)[1])-grade(46);
  for(let i=0;i<4;i++)wbox('图书馆树前蓝长座',17.974,hy+.454,13.693+.131*i,3.414,.097,.111,benchBlue);
  for(const s of [-1,1]){
    wbox('图书馆蓝椅钢架',17.974+s*1.362,hy+.236,13.894,.104,.562,.449,pewter);
    wbox('图书馆蓝椅后撑',17.974+s*1.362,hy+.518,13.615,.104,1.061,.087,pewter);
  }
  for(let k=0;k<3;k++)wbox('图书馆蓝椅背面条板',17.974,hy+.674+k*.144,13.686,3.41,.117,.092,benchBlue);
  const ringMat=courtNet.mat.clone();ringMat.color.setHex(0xe1decd);
  for(const x of [-9.41,-23.14]){
    const cloth=new THREE.Mesh(courtNet.geo,ringMat);
    cloth.name='图书馆侧面篮网';cloth.position.set(x,3.05-.208,12.253);cloth.userData.noCollision=true;wing.add(cloth);
    wbox('贴墙篮架底部海绵',x,1.009,9.424,.34,1.855,.362,blue);
    wbox('侧道篮球架短红护脚',x,.184,9.424,.384,.19,.391,brick);
  }
  batchStaticBoxes(wing);
  // 灌木及入口构件
// 独立控制点留在本地相机记录。前景横道取 1 号首帧与 8 号 56.08 秒交会处，
// 黄格前为灰砖候车区，外侧柏油横向通过。走向和路口圆角均按远景估算。
  const road=v=>97.42+.076*v;
  const paveOut=pavement('小学部门前横向支路沥青',[80,82,83],1,1,0,4);
  const sq=(a,b,r,t)=>[[a,road(a)+r],[b,road(b)+r],[b,road(b)+t],[a,road(a)+t]];
  const avOut=(n,ps,m,h)=>spare(paving(n,ps,m,h));
  avOut('小学部校门外横向街面',sq(-25.35,24.54,-4.16,4.16),paveOut,.019);
  avOut('校门对街短车行接点',[[-6.84,99.4],[4.53,99.84],[5.91,117.57],[-6.55,117.57]],paveOut,.0195);
  // 按约 3 m 半径从路缘折入门前，主轴不再穿花箱或门柱。近行人道按灰砖连续。
  for(const s of [-1,1]){
    const curve=(r,side=0)=>Array.from({length:13},(_,i)=>{
      const t=i*PI/24;
      const u=s*((side?9.16:9.5)-r*Math.cos(t))+(side?-1:0);
      return [u,road(u)+(side?1:-1)*(7.25-r*Math.sin(t))];
    });
    const bx=curve(3.09),end=bx.at(-1);
    avOut('校门黄格口圆弧铺地',bx.concat([[end[0],85.73],[s*6.41,85.73]]),drives,.021);
    const left=curve(3.09,1);
    const lim=s<0?-25.35:24.54;
    band('校外步行区弯道浅边',[...bx,[lim,road(lim)-4.16]],.164,.015,.144,edge);
    band('校门对面圆角路牙',[...left,[lim,road(lim)+4.16]],.176,.011,.158,edge);
    const [u,z]=left[0];
    band('校外路直边',[[u,z],[s<0?-6.63:5.48,117.66]],.176,.015,.154,edge);
  }
  // 门外少量临时护栏和停放车辆不固定到通行线上。
  // 9.mp4 57.63–58.83 秒与 15.mp4 12.97 秒同一段彩绘白墙，后续转到场边树下。
  // 只画出可辨的色团、星形和线条，遮住的图案不作精确临摹。
  const grassY=P.paving;
  const greenStart=-43.12,greenLength=27.12,greenV=greenStart+greenLength/2;
  const tiles=makeTex(2048,196,(ctx,w,h)=>{
    const ink=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();};
    const patch=(path,c)=>{ctx.fillStyle=c;ctx.beginPath();for(const [x,y]of path)ctx.lineTo(x,y);ctx.closePath();ctx.fill();};
    ctx.fillStyle='#e8e7df';ctx.fillRect(0,0,w,h);
    patch([[0,197],[0,162],[142,75],[179,56],[233,5],[283,48],[357,22],[432,163],[576,97],[667,130],[733,60],[984,68],[1065,10],[1215,0],[1357,97],[1540,65],[1735,82],[1862,31],[1911,66],[2010,18],[2048,61],[2048,194]],'#1e8fc0');
    ink(144,78,117,'#acd4bf');ink(140,108,83,'#bb1234');
    ink(319,74,59,'#ebc11f');ink(426,111,128,'#179db5');ink(398,49,46,'#fab940');
    ink(564,183,153,'#db79a5');ink(566,179,66,'#ebbf2b');
    ink(750,48,76,'#191341');ink(871,153,86,'#0b918d');ink(908,21,64,'#f8d357');
    ink(1204,106,91,'#185693');ink(1130,171,76,'#381e69');ink(1129,102,24,'#d5235b');
    patch([[1433,2],[1512,72],[1580,10],[1661,102],[1761,56],[1702,138],[1709,196],[1420,196]],'#e6e2c7');
    ink(1448,132,65,'#ac0d27');
    patch([[1496,194],[1514,118],[1494,78],[1536,103],[1565,21],[1597,53],[1643,0],[1687,94],[1734,102],[1789,196]],'#37bd89');
    for(const [x,y,r]of [[1576,127,42],[1909,101,31],[922,49,24]]){
      ink(x,y,r,'#1d65a1');ink(x-r*.38,y-7,3.3,'#ffecda');ink(x+r*.38,y-7,3.3,'#ffecda');
      ctx.beginPath();ctx.arc(x,y,r*.51,.35,2.73);ctx.strokeStyle='#fff0cf';ctx.lineWidth=3.11;ctx.stroke();
    }
    patch([[1525,197],[1487,156],[1475,132],[1529,137],[1582,190],[1674,196]],'#e9b931');
    patch([[1737,197],[1794,59],[1831,8],[1862,37],[1920,26],[1903,70],[2017,11],[2008,52],[2048,48],[2048,151]],'#42b87b');
    ink(1792,112,84,'#c61a39');ink(1798,71,39,'#f8ce49');ink(1806,72,27,'#246094');ink(1915,112,51,'#176fae');
    for(let i=0;i<72;i++){
      const x=70+rnd()*1914,y=9+rnd()*170,d=1.5+rnd()*6.5;
      ink(x,y,d,['#f6c138','#116099','#f9e5d1','#ea6f90'][i%4]);
    }
    for(const x of [185,620,758,1005,1299,1600,1844]){
      const r=18+x%31,t=Array.from({length:10},(_,i)=>{
        const a=i*PI/5-1.18;return [x+r*(i%2?.36:1)*Math.cos(a),h*.42+r*(i%2?.36:1)*Math.sin(a)];
      });
      patch(t,x%3?'#eee6c8':'#36164b');
    }
    ctx.fillStyle='rgba(66,70,83,.17)';
    for(let j=0;j<h;j+=11)ctx.fillRect(0,j,w,.7);
    for(let i=0;i<w;i+=8)ctx.fillRect(i,0,.66,h);
  });
  // 让平墙上的画面留在真实路缘以内。原纵窗带独立保留，梁底留完整暗口。
  const muralMat=new THREE.MeshLambertMaterial({map:tiles});
  box('体育馆弧道侧画墙基脚',21.058,grassY+1.488,greenV,.266,2.976,greenLength,ivory);
  const tag=face('体育馆侧彩绘',new THREE.PlaneGeometry(greenLength-.044,2.191),muralMat);
  tag.rotation.y=PI/2;tag.position.set(21.201,grassY+1.852,greenV);spare(tag);
  box('小场墙根红瓷花池',21.766,grassY+.218,greenV,.971,.443,greenLength+.28,brick);
  box('绿篱低矮压沿',21.766,grassY+.454,greenV,1.044,.084,greenLength+.34,cap);
  box('体育馆侧种植土',21.766,grassY+.50,greenV,.907,.06,greenLength+.154,loam);
  for(let j=0;j<112;j++)bud('彩绘墙脚密绿篱',21.78+.17*(j%2-.5),grassY+.732+rnd()*.089,
    greenStart+j*.242,.545,.359,.408,shortHedge[j%5]);
  for(let j=0;j<5;j++){
    const v=greenStart+2.688+5.424*j;
    box('彩绘墙上暗窗',21.018,grassY+3.455,v,.042,1.044,5.42,charcoal);
    box('彩绘外挑窗眉',20.991,grassY+4.168,v,.763,.308,5.606,plaster);
    box('墙脚排水篦',22.77,grassY+.012,v,.327,.02,.529,ashlar).userData.noCollision=true;
    for(let a=-3;a<=3;a++)spare(box('篦子深槽',22.77,grassY+.026,v+a*.059,.242,.01,.028,dark));
  }
  const verge=smooth([-32.32,-1.86],[-29.532,-1.25],[-26.91,4.96],[-27.09,12.4],19);
  raised('左侧弧形树池',verge.concat([[-29.24,14.38],[-31.882,10.36],[-32.719,6.61],[-33.57,-1.1]]),-.034,.238,brick);
  band('球场侧人行路缘',verge,.165,.226,.291,ivory);
  for(let j=0;j<verge.length;j++){
    const [u,v]=verge[j];
    bud('馆侧弧头树篱',u-.782,grade(v)+.817,v,1.04,.78,.931,shortHedge[j%5]);
  }
  // 9.mp4 59.20 与 10.mp4 9.47，右侧蓝牌为诚信广场。展牌参照前者的固定位置。
  const targetV=A.pool+9.01;
  box('诚信广场蓝牌立柱',4.426,y0+1.047,targetV,.093,2.113,.093,steel);
  box('诚信广场蓝牌',4.426,y0+2.064,targetV,1.243,.357,.058,blue);
  words(group,'诚信广场路名','诚信广场',4.426,y0+2.064,targetV+.034,1.097,.239,0,'#eee9db');
  box('广场指路牌下白边',4.426,y0+1.808,targetV,1.245,.158,.058,ivory);
  const panelV=A.pool+A.radius+.39;
  box('诚信广场合影牌台座',.048,y0+.117,panelV,6.325,.249,.474,paint(0x76af3d));
  // 独立构件按正面可辨的彩色叶片、心形和白字布置。不复制临时卡通人偶。
  const colors=[0xa6193b,0xd78749,0xddb433,0x95bf38,0x339552,0x087ba3,0x9b3573];
  for(let i=0;i<7;i++){
    const a=(i-3)*.433,u=-2.071+.587*Math.sin(a),y=y0+.359+.559*Math.cos(a);
    const o=face('诚信广场彩叶',new THREE.SphereGeometry(1,14,9),paint(colors[i]));
    o.scale.set(.221,.587,.089);o.rotation.z=-a;o.position.set(u,y,panelV);
  }
  const heart=new THREE.Shape();
  heart.moveTo(.47,.295);heart.bezierCurveTo(.072,.324,-.494,.507,-.45,.991);
  heart.bezierCurveTo(-.44,1.232,-.202,1.418,.017,1.265);
  heart.bezierCurveTo(.16,1.787,.779,1.571,.748,1.023);heart.lineTo(.595,.296);heart.closePath();
  const heartFace=face('池前心形展牌',new THREE.ExtrudeGeometry(heart,{depth:.156,bevelEnabled:false}),paint(0xa31123));
  heartFace.position.set(.288,y0-.036,panelV-.078);
  for(const [x,c] of [[-.519,'我'],[1.518,'潮'],[2.468,'实']]){
    const draw=makeTex(256,256,(g,w,h)=>{
      g.clearRect(0,0,w,h);g.fillStyle='#fff';g.lineWidth=4;g.strokeStyle='#fff';
      g.font='bold 226px KaiTi,"Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
      g.fillText(c,w*.5,h*.52);g.strokeText(c,w*.5,h*.52);
    });
    const sign=face('池前白色合影展字',new THREE.PlaneGeometry(1.073,1.151),
      new THREE.MeshLambertMaterial({map:draw,alphaTest:.32,side:THREE.DoubleSide}));
    sign.position.set(x,y0+.863,panelV+.056);spare(sign);
    box('合影展字背面小撑',x,y0+.54,panelV-.006,.047,.68,.071,postTone);
  }
  // 合影牌背后的栏杆随环池弯折。
  // 场馆侧墙根
  const vec=(u,v)=>new THREE.Vector3(...at(u,v));
  const routes={
    ramp:[vec(A.alley,7.6),vec(A.alley,A.bend),vec(A.alley,A.foot),vec(A.alley,-12.36),
      new THREE.Vector3(-141.18,P.paving,-41.6),new THREE.Vector3(-134.6,P.surface,-39.58)]
  };
  group.userData.layout={base:y0,apron:grade(A.gate),lower:P.paving,axis:[A.x0,A.z0],
    high:A.bend,low:A.foot,width:7.06,ramp:routes.ramp.map(v=>v.toArray()),estimated:true};
  finishPlants();
  batchStaticBoxes(group);
  const starts={'gym-gate':[vec(0,90.73),vec(0,38.41)],'gym-steps':[vec(0,13.57),vec(0,58.94)]};
  const inHall=(u,v,h=0)=>{
    const [x,z]=A.world(u,v);
    return new THREE.Vector3(x,y0+A.gym.stepY+h,z);
  };
  starts['gym-hall']=[inHall(0,-14.37),inHall(0,-44.89)];
  starts['gym-stage']=[inHall(.09,-43.606,.99),inHall(0,-13.34)];
  const libPt=(x,z)=>vec(...lib(x,z));
  starts['school-library']=[libPt(.063,16.317),libPt(.063,8.97)];
  starts['school-arcade']=[libPt(6.536,15.36),libPt(6.536,5.831)];
  return {group,routes,starts};
})();
