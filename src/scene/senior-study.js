/* 高三两排不同平面。A037、A039、A061 给出楼面约束。A088/A092、A098、B010/B011 和
 * 9.mp4 50.77–51.87、67.83、106.53–108.60 秒只限定构件与朝向。座数按净距推演。 */
const seniorStudy=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {desk,studyDesk,prism}=classroomPhotoFit;
  const styles=[2,3,4,5,6,7].map(k=>[studyDesk(k,false),studyDesk(k,true)]);
  const coating=classroomKit.lit('paint',0x624c39,.31);
  const bounds=new THREE.BoxGeometry(desk.width,.91,desk.back+desk.length/2)
    .translate(0,.455,(desk.back-desk.length/2)/2);
  const classes=new WeakMap();
  const sign=makeTex(1536,160,(g,w,h)=>{
    g.fillStyle='#edeae0';g.fillRect(0,0,w,h);
    g.fillStyle='#982626';g.textAlign='center';g.textBaseline='middle';g.font='bold 121px "Microsoft YaHei",sans-serif';
    g.fillText('踏实 守纪',318,88);g.fillText('勤奋 创造',1218,88);
    g.fillStyle='#b3101b';g.fillRect(665,19,206,132);
    g.fillStyle='#edc949';
    function star(x,y,r,angle){
      g.beginPath();
      for(let i=0;i<10;i++){
        const t=angle+i*Math.PI/5,u=r*(i%2?.382:1);
        g[i?'lineTo':'moveTo'](x+u*Math.cos(t),y+u*Math.sin(t));
      }
      g.closePath();g.fill();
    }
    star(699,52,19.8,-Math.PI/2);
    for(const [x,y]of [[733,26],[746,39],[746,59],[733,78]])star(x,y,6.6,Math.atan2(52-y,699-x));
  });
  const signPaint=new THREE.MeshLambertMaterial({map:sign,emissive:0x393631,side:THREE.DoubleSide});
  const arrays={
    front:{pitch:.867,first:2.27,back:1.236,frontSill:.894,lectern:[1.57,.66,1.018],board:5.29},
    middle:{pitch:.881,first:2.28,back:1.40,frontSill:.887,lectern:[1.46,.635,.988],board:5.12}
  };
  // 侧墙、门窗沿用楼板曲线，桌、椅和一体机用正交坐标。d 是到廊墙的实际垂距。
  function measured(room){
    const {point,D,W,H,seed,section}=room;
    const depth=s=>point(s,0,0).distanceTo(point(s,0,D));
    const at=(s,y,d)=>point(s,y,d*D/depth(s));
    const local=classroomKit.room(section,at,W,D,H,seed,false);
    return {...local,depth};
  }
  function end(room,kind,p){
    const {point,section,W,H,box,depth,seed}=room;
    const L=depth(0),L2=depth(W);
    const d=Math.min(L/2+.08,6.71),w=Math.min(p.board,L-1.25);
    const frame=0x383b3b,green=0x143832,steel=0xbdbeb8,screen=w*.455;
    const h=1.327,top=2.413;
    box('frame',.113,top-h/2,d,.047,h+.079,w+.094,frame);
    box('board',.146,top-h/2,d,.041,h,w,green);
    box('frame',.18,top-h/2,d,.061,h+.024,screen+.117,0x191c20);
    box('board',.215,top-h/2,d,.028,h-.064,screen,0x262a2f);
    box('trim',.232,top-h+.019,d+.06,.008,.012,.086,0xaeb2af);
    for(const side of [-1,1]){
      const c=d+side*(w+screen)*.25;
      box('board',.186,top-h/2,c,.039,h-.008,(w-screen)*.5-.09,0x1a2929);
      box('frame',.221,top-h/2,d+side*(screen*.5+.07),.025,h,.027,frame);
      for(let i=0;i<6;i++){
        const span=.12+.043*((seed+3*i)%7);
        box('trim',.207,2.198-.115*i,c-.17,.002,.012,span,0x9caaa1);
        if(i%3!==0)box('trim',.208,2.20-.115*i,c+.17,.002,.009,span*.6,0x96a194);
      }
    }
    box('frame',.202,1.038,d,.186,.051,w+.128,steel);
    box('trim',.235,1.096,d-.646,.085,.065,.174,0x5c665a);
    for(let i=0;i<3;i++)box('trim',.245,1.078,d+.1*i,.011,.015,.068,0xfffae1);
    // A092 墙上红字与旗帜。用独立面板，不把教室照片贴在正面。
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(w*.972,.535),signPaint);
    const n=point(.10,0,0).sub(point(0,0,0));
    panel.name='高三教室黑板上方校训与红旗';panel.position.copy(point(.101,2.734,d));
    panel.rotation.y=Math.atan2(n.x,n.z);panel.userData.noCollision=true;section.group.add(panel);
    const clockPos=d+(kind==='front'?1:-1)*w*.29;
    box('frame',.128,2.703,clockPos,.061,.303,.285,0x656566);
    box('trim',.166,2.703,clockPos,.017,.274,.26,0xf7f3e8);
    box('trim',.179,2.758,clockPos,.012,.108,.013,0x414446);
    box('trim',.181,2.702,clockPos+.035,.013,.014,.071,0x4a4b4c);
    // 地坪平接，讲桌正对座列。窄跨缩进并留一侧入口。
    const [width,len,height]=p.lectern,x=W<5?.873:1.045;
    box('wood',x,.068,d,len-.075,.122,width-.034,0x784c2d);
    for(const side of [-1,1]){
      box('wood',x,height/2,d+side*(width/2-.065),len-.105,height-.047,.067,0xb16e34);
      box('trim',x,height-.224,d+side*(width*.5-.021),len-.202,.023,.031,0x825031);
    }
    box('wood',x-.217,height*.49,d,.065,height-.11,width-.181,0xa8612f);
    box('wood',x,height-.024,d,len,.048,width,0xcf9254);
    box('wood',x,height-.201,d,len-.145,.051,width-.205,0xa76434);
    box('trim',x,height+.018,d-.276,.303,.036,.433,0xe5e0d4);
    box('trim',x,height+.042,d-.277,.311,.012,.441,0x465c78);
    section.shade.patch(point(x,.001,d),panel.rotation.y,.96,.53,.51);
    // A098 的后墙绿板与低柜，最窄处亦不超出外窗。
    const back=Math.min(L2-1.72,3.86);
    box('frame',W-.119,1.75,L2/2,.051,1.42,back+.09,steel);
    box('board',W-.152,1.75,L2/2,.02,1.339,back,0x235849);
    box('frame',W-.173,1.055,L2/2,.106,.036,back+.074,steel);
    for(const x of [.099,W-.099])box('trim',x,.071,depth(x)/2,.023,.142,depth(x)-.18,0x848985);
    return {board:{width:w,height:h,d,top,screen},lectern:{x,d,width,length:len,height,platform:0}};
  }
  function ceiling(room,kind){
    const {H,W,box,section,point,depth,seed}=room;
    const beam=0xe6e6df,steel=0x9d9f9b;
    for(const s of W<6?[W*.5]:[W*.34,W*.68])
      box('trim',s,H-.119,depth(s)/2,.222,.235,depth(s)-.27,beam);
    const cols=kind==='front'&&room.D>9.6?4:3;
    const fan=prism(section.buffer('trim'),V);
    for(const u of W<6?[.206,.781]:[.175,.522,.857]){
      const s=W*u,D=depth(s);
      for(let j=0;j<cols;j++){
        const d=D*(j+.59)/(cols+.16);
        // 吊装长灯板与两条灯管
        for(const t of [-1,1])box('trim',s,H-.13,d+.466*t,.014,.245,.014,steel);
        box('trim',s,H-.243,d,.226,.046,1.235,0xc2c6c4);
        box('light',s,H-.272,d,.202,.021,1.20,0xfffdf5);
      }
    }
    // 小型吊扇，叶片和防护圈共用同一楼层的顶点缓冲。
    const y=H-.442;
    for(const u of W<6?[.474]:[.307,.738]){
      const s=W*u;
      for(let n=1;n<cols;n++){
        const d=depth(s)*n/cols,c=point(s,y,d);
        box('trim',s,H-.184,d,.029,.369,.029,steel);
        box('trim',s,y+.068,d,.13,.129,.131,0x777975);
        for(let j=0;j<3;j++){
          const a=j*Math.PI*2/3+n+seed;
          fan(c.x+.097*Math.cos(a),c.y,c.z-.097*Math.sin(a),.164,.018,.066,0x78868b,a);
        }
        for(let j=0;j<12;j++){
          const a=2*Math.PI*j/12;
          fan(c.x+.198*Math.sin(a),c.y-.013,c.z+.198*Math.cos(a),.109,.012,.013,0x858984,a);
        }
        for(let k=0;k<4;k++)fan(c.x,c.y-.051,c.z,.382,.007,.007,steel,k*Math.PI/4);
        box('trim',s,y-.057,d,.076,.026,.077,0x909387);
      }
    }
  }
  function seats(room,kind,p){
    const {W,depth,point,section,seed}=room;
    if(!classes.has(section))classes.set(section,styles.map(()=>[]));
    const buckets=classes.get(section);
    const rows=[],plan=[],middle=kind==='middle',small=W<5.4;
    const first=small?2.10:p.first,last=W-p.back;
    const count=middle?7:Math.max(2,Math.min(8,1+Math.floor((last-first)/p.pitch+.21)));
    const along=point(.2,0,0).sub(point(0,0,0)),theta=Math.atan2(along.x,along.z);
    for(let r=0;r<count;r++){
      const s=THREE.MathUtils.lerp(first,last,r/(count-1)),row=[];
      const L=Math.min(depth(s-.23),depth(s+desk.back),depth(s));
      const cols=middle?8:L>=10.57?10:L>=7.83?8:6;
      const spacing=middle?.665:.678,aisle=middle?.785:cols===10?1.056:.889;
      const sideGap=cols===10?.58:0;
      const total=(cols-1)*spacing+desk.width+aisle+sideGap*2;
      const start=middle?1.197:Math.max(1.156,(L-total)*.5+.129);
      for(let j=0;j<cols;j++){
        const k=13*j+23*r+seed;
        const d=start+desk.width*.5+j*spacing+(j>=cols/2?aisle:0)
          +(cols===10?(j>=3?sideGap:0)+(j>=7?sideGap:0):0);
        const c=point(s+.006*Math.cos(k*.83),.002,d+.008*Math.sin(k*1.4));
        const a=theta+.009*Math.cos(k*1.67);
        const m=new THREE.Matrix4().makeRotationY(a).setPosition(c);
        const style=(k+Math.floor(k*.14))%styles.length;
        buckets[style].push(m);row.push([s,d,a,style+2]);plan.push([c.x,c.z,a]);
        section.shade.patch(V(0,0,.154).applyMatrix4(m),a,.407,.667,.415);
        section.shade.patch(V(0,0,.391).applyMatrix4(m),a,.308,.332,.233);
      }
      rows.push(row);
    }
    return {plan,rows,pitch:(last-first)/(count-1),desk};
  }
  function finish(section){
    const buckets=classes.get(section);
    if(!buckets)return;
    buckets.forEach((instances,k)=>classroomKit.deskBatch(section.group,instances,styles[k][0],styles[k][1],
      bounds,'高三独立桌椅与教材',coating));
    classes.delete(section);
  }
  function build(room,kind){
    const local=measured(room),spec=arrays[kind];
    const furniture=end(local,kind,spec);ceiling(local,kind);
    const {plan,...layout}=seats(local,kind,spec);
    return {plan,spec:{...furniture,...layout,wallDepths:[local.depth(0),room.D,local.depth(room.W)],estimated:true}};
  }
  return {build,finish,arrays};
})();
