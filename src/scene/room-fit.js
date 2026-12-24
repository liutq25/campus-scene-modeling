/* 高中部开放周报道“班级家长会”单间。参见 campus-review/room-fit。
 * 照片没有班号。高二北楼二层中跨只是模型中的承载位置。
 * s 从教学端指向后墙，d 从走廊指向外窗。只调整本跨，没有改变楼板和走廊。
 */
const classroomPhotoFit=(()=>{
  const depth=8.74;
  const desk={width:.635,length:.403,height:.76,back:.622};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function section(batch){
    const material=classroomKit.lit;
    // 只给外窗玻璃加一层浅色天空反光，保留窗后实时树木、窗框和侧移视差。
    const glass=new THREE.MeshBasicMaterial({name:'外窗天空反光',vertexColors:true,color:0x948688,
      side:THREE.DoubleSide,transparent:true,opacity:.185,depthWrite:false,
      blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
    glass.userData.campusSurfaceHint='glass';
    const fabric=material('paint',0x926f50,.37);
    fabric.side=THREE.DoubleSide;
    return classroomKit.section(batch.group,'高中部开放周 · 教室实拍校准',{
      exteriorGlass:glass,fabric,
      board:material('paint',0x475f4c,.62),
      frame:material('paint',0xb8b7a9,.47),
      wood:material('paint',0x963711,.46),
      plaster:material('paint',0x9e9a8c,.46)
    });
  }
  // 带局部方向的长方体。课桌局部 x 指向窗外，z 指向后墙。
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
  // 把手从桌边垂下。书包前袋、肩带与拉链随单桌实例一起移动。
  function satchel(faces){
    const near=(x,y,z)=>V(x,y-.032,z-.061);
    const box=prism(faces,near);
    faces.shade=()=>1.03;
    const cloth=0x33333b,trim=0x4b4b51;
    function pouch(x,y,z,w,h,l,c){
      const rings=[[-.5,.76],[-.454,.96],[-.374,1],[.175,.98],[.363,.9],[.466,.59],[.49,.12]];
      const point=(i,j)=>{
        const a=i*Math.PI/10,[level,r]=rings[j];
        return near(x+w*r*Math.cos(a)+.071*level,y+h*level,z+l*r*Math.sin(a)-.021*level);
      };
      for(let i=0;i<20;i++){
        for(let j=0;j<rings.length-1;j++){
          faces.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),c,false,
            .94+.14*Math.sin(i*9+j));
        }
      }
      for(const j of [0,6])for(let i=0;i<9;i++){
        faces.quad(point(i,j),point(i+1,j),point(18-i,j),point(19-i,j),c,j===6);
      }
    }
    pouch(-.368,.433,.039,.081,.426,.15,cloth);
    pouch(-.431,.397,.056,.066,.237,.128,trim);
    for(const side of [-1,1]){
      box(-.334,.702,.01+side*.052,.021,.164,.019,cloth,0,-side*.49);
      box(-.39,.432,.05+side*.14,.026,.268,.022,0x25262b,0,.08*side);
    }
    box(-.321,.785,.01,.046,.017,.048,0x45444b);
    box(-.469,.42,.064,.013,.012,.182,0xb94f42);
    box(-.455,.452,-.013,.012,.035,.012,0xc4ad83);
    box(-.402,.63,.007,.009,.033,.02,0xd4bfaa);
  }
  function studyDesk(k,far){
    const faces=new classroomKit.Faces(),box=prism(faces,V);
    const {width:w,height:h,length:l}=desk;
    const wood=0xeab978,metal=0xe2d8ce,seat=0xffc550,rubber=0x484242;
    const chair=.365+[.008,-.017,.019,.0,.03,.033,.02,.018][k];
    // 桌下遮蔽和窗边漫反射写入顶点颜色，模型和灯光均不依赖相机。
    faces.shade=p=>.77+1.28*Math.min(1,Math.max(0,p.y)/h);
    box(0,h-.009,0,w,.018,l,wood);
    box(0,h-.092,-.156,w-.084,.148,.023,metal);
    const chairD=k===1?-.019:0,backY=.729;
    box(chairD,.448,chair,.377,.032,.333,seat);
    box(chairD,backY,chair+.165,.368,.134,.021,seat,0,.10);
    if(far)return faces.geometry();
    box(0,h-.022,0,w-.003,.008,l-.003,0x976538);
    box(0,.594,0,w-.086,.019,.331,0xc7bfb9);
    for(const sign of [-1,1]){
      const x=.245*sign,a=.146*sign+chairD;
      box(.269*sign,.662,0,.02,.136,.331,metal);
      for(const z of [-.132,.132]){
        box(x,.32,z,.028,.611,.029,metal,0,.075);
        box(x,.022,z-.022,.033,.041,.041,rubber);
      }
      box(x,.156,-.012,.026,.025,.275,metal);
      // 椅座、两根延长至靠背的后脚和木靠背固定件。
      box(a,.23,chair-.131,.023,.426,.025,metal,0,.06);
      box(a,.395,chair+.143,.025,.75,.023,metal,0,.054);
      box(a,.179,chair,.023,.026,.299,metal);
      for(const z of [-.143,.123])box(a,.019,chair+z,.029,.037,.031,rubber);
      for(const y of [.701,.752])box(a,y,chair+.15+(y-backY)*.1,.013,.013,.009,0x8c7e66);
    }
    box(0,.156,-.142,.494,.023,.027,metal);
    box(chairD,.403,chair,.306,.028,.29,0xb1afaa);
    const covers=[0x287f74,0x698fa2,0x94392a,0x35699d,0xcca25d,0x69a6ab,0x504667,0x669049,0xf0e1ba];
    const cover=n=>covers[(k*5+n)%covers.length];
    faces.shade=()=>k===0?4.06:k===1?3.27:1.92;
    // 分开书脊与纸页，朝走道放一叠平放练习册，部分课桌有竖放的教材。
    function stack(x,z,n,start){
      let y=h;
      for(let i=0;i<n;i++){
        const m=i+start,c=k===1&&start===4?[0x484448,0x923d35,0x892c2c,0xccc3af,0xb43532,0x65433c][i]:
          k===0&&i===n-1?0x745852:cover(m),a=.135*Math.sin(m*30.5+k);
        const b=x+.017*Math.cos(m*3.5),d=z+.014*Math.sin(2*m+k);
        const width=.176+.012*(m%3),length=.234+.014*(m%4),thick=(k===1&&start===4?.026:.011)+.0045*((m+k)%4);
        const paper=k===1&&start===1&&i===n-1?0xfefbf4:c;
        box(b,y+thick/2,d,width,thick,length,0xfffbef,a);
        box(b,y+.001,d,width+.006,.002,length+.004,c,a);
        box(b,y+thick+.002,d,width+.007,.004,length+.004,paper,a);
        const spine=k===1&&i%4!==1?-1:1;
        box(b-spine*Math.cos(a)*width*.5,y+thick/2,d+spine*Math.sin(a)*width*.5,.006,thick,length,c,a);
        if(i===n-1){
          box(b,y+thick+.0046,d,.123,.001,.078,k===1&&start===1?0x6882aa:0xf8f4e5,a);
          box(b,y+thick+.0056,d-.014,.082,.001,.009,paper,a);
          box(b,y+thick+.0056,d+.012,.061,.001,.004,paper,a);
        }
        y+=thick+.004;
      }
    }
    const standing=[10,0,0,10,0,7,0,0][k];
    if(standing){
      let x=k===0?-.298:-.23;
      for(let i=0;i<standing;i++){
        const t=.019+.007*(i%4),b=(k===0?.176:.214)+.016*((i*7+k)%5),d=-.047+.006*Math.sin(i*23);
        box(x+t/2,h+b/2,d,t-.002,b,.207,0xfff9e8);
        const binding=k===0||k===5||i%3===2?0xf9f5e8:cover(i);
        box(x+t/2,h+b/2,d-.106,t,b,.007,binding);
        box(x,h+b/2,d,.003,b,.207,k===0?0xeaf4f9:cover(i));
        box(x+t/2,h+.046,d-.111,t*.69,.035,.004,cover(i+3));
        box(x+t/2,h+b-.063,d-.111,t*.67,.027,.004,cover(i+5));
        for(let j=0;j<3;j++)box(x+t/2,h+b-.092-j*.012,d-.11,t*.46,.003,.003,0x838283);
        x+=t;
      }
      if(standing<10)stack(.142,.01,3,2);
      if(k===0)stack(.205,-.022,4,5);
    }else{
      stack(-.089,k===1?-.012:.028,[0,5,2,0,7,0,3,1][k],1);
      if(k!==7)stack(k===1?.188:.144,k===1?-.025:-.036,k===1?6:k===6?5:3,4);
    }
    if(k===1){
      satchel(faces);
      box(.054,.774,.002,.021,.029,.132,0x303036,.1);
      box(.054,.774,-.07,.014,.014,.013,0x9fa4a5);
    }
    return faces.geometry();
  }
  function seats(room,landmarks){
    const {point,section}=room,{width:w,height:h,length:l,back}=desk;
    // 第一排中央给宽讲台留出位置。后排遮挡较多，按前面几排的走道延续。
    const starts=[2.81,3.68,4.70,6.02,6.93,7.84,8.75,9.66];
    const plan=[],rows=[],instances=Array.from({length:8},()=>[]);
    const axis=V(0,1,0);
    for(const [r,start] of starts.entries()){
      const offset=[0,-.109,.047,-.108,.132,.06,.038,.055][r];
      const ds=r?[1.47,2.311+offset,2.957+offset,4.392,5.04,5.91,6.56,7.777]:
        [1.416,2.55,6.958,7.606];
      const row=[];
      for(const [c,d] of ds.entries()){
        const k=r*19+c*43;
        const jitter=c===1||c===2?0:.014*Math.sin(k*1.17);
        const s=start+l/2+jitter,turn=r===0&&c===1?.01:.006*Math.sin(k*5.7);
        const theta=Math.PI/2+turn,center=point(s,0,d);
        const q=new THREE.Quaternion().setFromAxisAngle(axis,theta);
        const m=new THREE.Matrix4().compose(center,q,V(1,1,1));
        const variant=r===0?[0,1,2,3][c]:r===1?[4,7,5,6,4,6,7,2][c]:[7,2,6,3,4,5,6,2][(k*3+Math.floor(k/5))%8];
        instances[variant].push(m);plan.push([center.x,center.z,theta]);
        row.push([s,d,turn,variant]);
        const at=(x,z)=>V(x,0,z).applyMatrix4(m);
        section.shade.patch(at(0,.15),theta,.46,.68,.38);
        for(const sign of [-1,1])section.shade.patch(at(.265*sign,0),theta,.095,.312,.28);
        section.shade.patch(at(0,.42),theta,.29,.32,.28);
        if(r<5){
          const mark=(id,x,z)=>{
            const p=V(x,h,z).applyMatrix4(m),o=point(0,0,0);
            landmarks['row'+(r+1)+id]=[p.x-o.x,h,o.z-p.z];
          };
          if(c===(r?2:1)){
            mark('A',w/2,-l/2);mark('B',-w/2,-l/2);mark('C',-w/2,l/2);mark('D',w/2,l/2);
          }
          if(c===(r?1:0)){
            mark('E',-w/2,-l/2);mark('F',w/2,-l/2);
          }
        }
      }
      rows.push(row);
    }
    const bounds=new THREE.BoxGeometry(w,.88,back+l/2);
    bounds.translate(0,.44,(back-l/2)/2);
    const bagBounds=new THREE.BoxGeometry(w+.19,.88,back+l/2);
    bagBounds.translate(-.095,.44,(back-l/2)/2);
    const enamel=classroomKit.lit('paint',0x51443f,.32);
    instances.forEach((matrices,i)=>classroomKit.deskBatch(section.group,matrices,studyDesk(i,false),studyDesk(i,true),
      i===1?bagBounds:bounds,'校准教室单人课桌与木椅',enamel));
    return {plan,rows,desk};
  }

  function sideWall(room,shellDepth){
    const {W,H,D,box,facade,section,point}=room;
    const bays=[{l:3.41,r:7.04},{l:7.61,r:10.79}],head=3.13,sill=1.08,transom=.445;
    facade(false,bays,{head,sill,transom,bare:true,cols:6,upperStep:3,glassKind:'exteriorGlass',
      divisions:[0,.15,.31,.464,.635,.82,1]});
    // 楼板保留原来的外缘。退入的窗与邻室外墙间由两端隔墙收口，外挑部分做成连续窗台。
    const ledge=shellDepth-D-.095;
    box('masonry',W/2,sill/2,shellDepth-ledge/2,W-.176,sill,ledge,0xd8d5c5);
    box('frame',W/2,sill+.014,shellDepth-ledge/2,W-.176,.03,ledge+.025,0xcac6b8);
    // 墙面内侧抹灰。沿窗口分别收边，不封住玻璃。
    const skim=(l,r,b,t)=>box('plaster',(l+r)/2,(b+t)/2,D-.100,r-l,t-b,.012,0xf6f4e9);
    let last=.088;
    const curtain=section.buffer('fabric');
    function drape(x,width,sign,c){
      const bands=[[1.074,.39],[1.72,.16],[1.85,.21],[head-.025,1]];
      const n=18;
      for(let j=0;j<n;j++){
        const p=(i,k)=>{
          const [y,scale]=bands[k],f=i/n;
          const s=x+sign*width*((f-.45)*scale+.45);
          return point(s,y+(k===0?.024*Math.sin(i*1.3):0),D-.201+.034*(i%2)-.051*(1-scale));
        };
        for(let k=0;k<bands.length-1;k++){
          curtain.quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),c,sign>0,j%2?.56:1);
        }
      }
      box('trim',x+sign*width*.45,1.763,D-.247,width*.25,.065,.115,0xa67d4b);
    }
    skim(.088,W-.088,0,sill);
    skim(.088,W-.088,head,H);
    for(const {l,r} of bays){
      skim(last,l,sill,head);
      box('frame',(l+r)/2,head+.018,D-.20,r-l+.26,.04,.046,0xf2f0e4);
      drape(l-.055,.391,1,0xad825a);
      drape(r+.041,.56,-1,0xaa7c53);
      last=r;
    }
    skim(last,W-.088,sill,head);
    box('plaster',2.637,1.55,D-.189,.646,3.1,.18,0xf5f3e9);
    box('trim',W/2,.076,D-.129,W-.19,.152,.053,0x6e6a61);
  }
  function teachingEnd(room,landmarks){
    const {W,D,box,point,section}=room;
    // 讲台两只可见底角、面板的真实上沿与桌面外挑分别对应原片中的转折。
    const a=2.39,b=3.025,near=3.817,far=6.48,h=1.144;
    const t0=2.307,t1=3.045,mid=(a+b)/2,center=(near+far)/2;
    Object.assign(landmarks,{lecternL:[a,0,near],lecternR:[b,0,near],
      lecternTL:[t0,h,near-.012],lecternTR:[t1,h,near-.012]});
    section.shade.patch(point(mid,0,center),0,.65,1.78,.54);
    for(const d of [near+.036,far-.036]){
      box('wood',mid,h/2,d,b-a,h,.072,0xc15b2c);
      // 竖向拼板的纹理随物件走，不使用照片投影。
      for(let j=0;j<48;j++){
        const u=(j+.5)/48;
        const tint=[0xff874c,0xff8447,0xff7d3b,0xff8144,0xff8043][(13*j+Math.floor(j/3))%5];
        const faces=section.buffer('trim');
        faces.shade=()=>1.2+.068*Math.cos(j*3);
        box('trim',a+(b-a)*u,h/2,d-.037,(b-a)/48+.0001,h-.013,.003,tint);
        faces.shade=null;
      }
    }
    box('wood',b-.027,h/2,center,.054,h,far-near-.144,0xb35226);
    box('wood',mid,.107,center,b-a-.035,.18,far-near-.144,0x844221);
    box('wood',mid,.848,center,b-a-.02,.047,far-near-.14,0x824224);
    box('wood',mid,.995,center,b-a-.02,.207,far-near-.144,0xac542a);
    box('wood',(t0+t1)/2,h-.021,center,t1-t0,.042,far-near+.024,0xbf5929);
    box('trim',a-.005,1.001,center,.017,.012,far-near-.18,0x592e22);
    box('trim',a-.015,.964,near+.337,.039,.032,.132,0xbdab86);
    box('trim',2.672,h+.033,4.24,.282,.066,.217,0xfaf7ee);
    box('trim',2.672,h+.071,4.24,.293,.012,.223,0x658ea0);
    box('trim',2.924,h+.048,3.941,.107,.096,.134,0xf9f8f2);
    box('trim',2.56,h+.098,4.073,.054,.196,.061,0xe9eadf);
    box('trim',2.56,h+.212,4.073,.046,.032,.047,0x838d8e);
    // 讲台旁可见的文件架，后部被书本遮挡，按窄边柜处理。
    box('wood',3.188,.739,3.836,.311,.044,.488,0xd29a60);
    for(const d of [3.626,4.044]){
      box('trim',3.305,.365,d,.033,.714,.033,0xbfc2ba);
      box('trim',3.181,.513,d,.255,.026,.031,0xa2a399);
    }
    box('trim',3.179,.834,3.742,.225,.146,.212,0x2364a1);
    box('trim',3.179,.909,3.742,.224,.03,.218,0xf2f4f2);
    for(let i=0;i<8;i++){
      const z=3.651+.025*i,y=.975+.009*(i%3);
      box('trim',3.169,y,z,.197,2*(y-.924),.021,i%3?0xe7e8dd:0x87b2ca);
    }
    box('trim',3.062,.934,3.723,.014,.284,.056,0xfaf9ec);
    box('trim',3.17,.859,3.63,.212,.197,.011,0xf5f5f4);
    box('trim',3.17,.878,3.623,.144,.065,.008,0x3274b7);
    // 教学端绿板和可移动投影幕。照片只露出幕布右缘，幕上内容未复刻。
    box('frame',.136,1.72,4.57,.091,1.43,4.55,0xb9b9ae);
    box('board',.194,1.72,4.57,.033,1.355,4.47,0x24443a);
    box('trim',.205,1.024,4.57,.197,.04,4.67,0xb3b3a7);
    const angled=prism(section.buffer('trim'),(x,y,z)=>point(z,y,x));
    const screen=prism(section.buffer('light'),(x,y,z)=>point(z,y,x));
    const az=-.83,len=1.78;
    const cx=6.783-Math.cos(az)*len/2,cz=2.033+Math.sin(az)*len/2;
    angled(cx,1.878,cz,len,1.037,.028,0x444940,az);
    screen(cx+.016*Math.sin(az),1.878,cz+.016*Math.cos(az),len-.071,.95,.009,0xb6d2ac,az);
    for(const y of [1.362,2.396])angled(cx,y,cz,len+.053,.043,.074,0x4e5047,az);
    box('veneer',cz,.68,cx,.032,1.36,.032,0x70523b);
    for(let j=0;j<3;j++)angled(cx,.04,cz,.75,.05,.059,0x494237,j*Math.PI/3);
    for(const end of [-1,1]){
      const x=cx+end*.565*Math.cos(az),z=cz-end*.565*Math.sin(az);
      angled(x,.70,z-.15*end,.023,1.32,.024,0x754030,0,.30*end/1.32);
      angled(x,.037,z-.30*end,.40,.059,.066,0x433328,0);
    }
    // 窗前墙裙与小收纳筐。
    box('trim',1.207,.535,D-.115,2.208,.79,.022,0xd4cbbf);
    box('frame',1.207,.943,D-.139,2.208,.033,.065,0xe4dfd5);
    for(const s of [1.62,2.09])box('trim',s,1.092,D-.14,.134,.095,.052,0x919387);
    box('trim',1.914,.168,8.409,.284,.333,.285,0x326bbb);
    box('trim',1.914,.344,8.409,.312,.023,.313,0x4789c5);
    box('trim',1.914,.359,8.409,.247,.018,.265,0x7d868e);
    box('trim',1.897,.389,8.397,.201,.043,.151,0x989896);
    section.shade.patch(point(1.913,0,8.401),0,.313,.345,.47);
    // 后墙深绿板与纸质展示栏。
    const z=7.002,t=2.452,bt=1.244,lenB=4.316;
    const side=W-.147;
    box('frame',W-.11,(t+bt)/2,z-lenB/2,.04,t-bt+.056,lenB+.056,0x9c9079);
    box('board',side+.008,(t+bt)/2,z-lenB/2,.016,t-bt,lenB,0x213d33);
    Object.assign(landmarks,{boardT:[side,t,z],boardB:[side,bt,z]});
    for(let j=0;j<10;j++)for(let k=0;k<7;k++){
      const d=z-.161-j*.104;
      box('trim',side-.006,t-.182-k*.122,d,.008,.026,.022,(k+j)%5?0x7b846e:0xd6c775);
    }
    for(let j=0;j<22;j++){
      const x=j*2.4,y=.18+Math.sin(j*5)*.06;
      box('trim',side-.012,1.81+y*Math.sin(x),z-1.49+(.25+j*.009)*Math.cos(x),.013,.074,.083,
        [0xf3d169,0xe49a86,0xe0dfac,0x8db989][j%4]);
    }
    for(const u of [.109,W-.109])box('trim',u,.07,D/2,.041,.14,D-.2,0x676862);
  }

  function ceiling(room){
    const {box,D,W,H,point,section}=room;
    const p=0xeae4d6;
    for(const d of [3.19,6.095])box('trim',W/2,H-.13,d,W-.18,.26,.25,p);
    for(const s of [2.99,7.013,10.73])box('trim',s,H-.092,D/2,.195,.184,D-.18,p);
    box('trim',W/2,3.175,D-.342,W-.18,.222,.365,p);
    for(const s of [3.10,6.97,10.66]){
      for(const d of [1.53,3.84,5.096,7.10]){
        if(s===10.66&&d>4)continue;
        const u=s+(s===6.97&&d<6?.28:0),y=s===6.97&&d<6?2.944:3.028;
        for(const dz of [-.48,.48])box('trim',u,(H+y)/2,d+dz,.011,H-y,.011,0x99998f);
        box('trim',u,y,d,.124,.043,1.198,0xc8c7bb);
        for(const dx of [-.038,.038])box('light',u+dx,y-.038,d,.035,.036,1.148,0xfffffa);
      }
    }
    // 吊装短叶扇和环状护网。
    const fanPart=prism(section.buffer('trim'),(x,y,z)=>point(z,y,x));
    function fan(s,d,n){
      const y=2.811,c=n<2?0xb1ac94:0x748682;
      box('trim',s,(H+y)/2,d,.029,H-y,.029,c);
      box('trim',s,H-.026,d,.126,.052,.126,p);
      box('trim',s,y+.057,d,.133,.096,.134,c);
      for(let k=0;k<3;k++){
        const a=k*Math.PI*2/3+n*.971;
        fanPart(d+.096*Math.cos(a),y,s-.096*Math.sin(a),.153,.018,.056,c,a);
      }
      for(const [r,dy] of [[.165,.037],[.18,0],[.137,-.032],[.084,-.049]]){
        const m=20;
        for(let j=0;j<m;j++){
          const a=j*2*Math.PI/m;
          fanPart(d+r*Math.sin(a),y+dy,s+r*Math.cos(a),r*.32,.006,.006,c,a);
        }
      }
      for(let j=0;j<6;j++)fanPart(d,y-.032,s,.334,.006,.006,c,j*Math.PI/6);
      box('trim',s,y-.057,d,.065,.04,.065,c);
    }
    [[3.157,6.51],[4.255,5.63],[4.757,4.06],[7.099,5.533],[7.636,3.954],
      [4.57,2.14],[7.625,2.019],[10.02,4.113],[10.02,2.02]].forEach(([s,d],i)=>fan(s,d,i));
    box('trim',2.6,3.115,6.48,.028,.49,.029,0x909086);
    box('trim',2.6,2.842,6.48,.219,.092,.305,0x313936);
    box('trim',2.57,2.902,6.48,.233,.02,.31,0xc3c2b4);
    box('trim',2.505,2.855,6.321,.042,.009,.015,0x626763);
    box('frame',2.682,2.841,6.566,.11,.073,.087,0x94978e);
  }
  function build(room,shellDepth){
    const landmarks={};
    sideWall(room,shellDepth);
    teachingEnd(room,landmarks);
    ceiling(room);
    return {...seats(room,landmarks),landmarks,shellDepth};
  }
  return {depth,build,section,studyDesk,desk,prism};
})();
