/* 风雨操场。内部以 2026-12-22 西道连续转身和横向篮架为准。
 * 长轴为 Z，向高一是负方向。柱距、分道宽和场数按透视估计，详见实拍路线.md。
 * 东侧柱线和屋面板仍取已有航测控制网。夹层是端部接廊，不是全层。 */
// 8 号 07.28、15.40、52.64 和 9 号 56.83。以球场屋面板西边为共同控制线。
// 屋面、场地涂层与下部封底共用梯口轴线。梯长、净宽和内缩量为建模估值。
const WIND_EDGE=(()=>{
  const west=CAMPUS_PLAN.hall.x0-2,lip=west+2.78;
  const flight=(id,label,zone,c,dir,start,turn,split,half,nUp,east)=>{
    const [lo,hi,bays]=FIELD_PLAN.roofShelters[zone];
    const range=(a,b)=>a<b?[a,b]:[b,a];
    return {id,label,c,dir,start,turn,split,half,nUp,east,lo,hi,bays,
      cut:range(start,split+dir*.16),voidBelow:range(start-dir*.24,split+dir*4.95)};
  };
  const north=flight('north','北',1,-41.48,-1,-21.634,-27.90,-30.10,5.65,20,-94.79);
  const south=flight('south','南',0,33.56,1,14.574,20.874,22.27,5.26,21,-94.65);
  const flights=[north,south];
  // 单一带凹口的外轮廓，避免用透明贴片遮挡水平碰撞面。局部坐标保留原屋面 UV。
  function deck(x0,x1,z0,z1,depth=0,below=false){
    const cx=(x0+x1)*.5,cz=(z0+z1)*.5,inner=below?-94.48:lip;
    const outline=[[x0,z0]];
    for(const f of flights){
      const [a,b]=below?f.voidBelow:f.cut;
      outline.push([x0,a],[inner,a],[inner,b],[x0,b]);
    }
    outline.push([x0,z1],[x1,z1],[x1,z0]);
    const shape=new THREE.Shape(outline.map(([x,z])=>new THREE.Vector2(x-cx,cz-z)));
    if(depth){
      const body=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
      return body.rotateX(-Math.PI/2).translate(0,-depth*.5,0);
    }
    const geo=new THREE.ShapeGeometry(shape),{position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/(x1-x0)+.5,p.getY(i)/(z1-z0)+.5);
    return geo;
  }
  return Object.freeze({west,lip,north,south,flights,deck});
})();

const WIND_GRID=(()=>{
  const step=6.79*2/3,axis=Array.from({length:35},(_,i)=>44.14-i*step);
  const west=-94,east=-52.48,back=-85.27,front=-59.61;
  return {axis,step,west,east,back,front,edge:-95.4,cap:1.115,lip:2.53,
    top:6.80,bottom:5.87,major:5.58,base:.06,
    // 36 末段北往南可分四个相邻底座。24 正向和 27 回望在南段还能见到两组。
    // 开间的重复距离取四个边跨。场地个数与两端余地保留为估计。
    courts:Array.from({length:6},(_,i)=>22.5-4*step*i),
    singles:[[-79.35,-84.52],[-71.80,-84.52],[-64.25,-84.52]],
    tracks:[[-93.56,-85.58,-93.20,1.155],[-59.26,-52.68,-58.24,1.028]],
    lines:[-96.22,20.83],openings:[[-104.65,-102.14],[-46.47,-43.79],[WIND_EDGE.north.c-1.37,WIND_EDGE.north.turn],[WIND_EDGE.south.turn,WIND_EDGE.south.c+1.37]]};
})();

function windPaint(color,hint='paint',emissive=0){
  const m=new THREE.MeshLambertMaterial({color,emissive});
  m.userData.campusSurfaceHint=hint;return m;
}
function windFloor(group,H){
  const x0=-95.88,x1=-52.29,z0=-110.85,z1=CAMPUS_PLAN.schoolPath.north;
  const w=x1-x0,d=z1-z0;
  const grain=prepareSpeckle(15000,.08,true);
  const indoorTex=makeRecipe(1344,4096,(c,tw,th)=>{
    c.save();c.scale(tw/w,th/d);c.translate(-x0,-z0);
    c.fillStyle='#308067';c.fillRect(x0,z0,w,d);
    c.fillStyle='#8faeac';c.fillRect(x0,z0,2.36,d);
    for(const [a,b,first,lane]of H.tracks){
      // 两道红胶边带均为直线。西道篮架座沿走道伸出，五条号码道在底座外。
      const mat=c.createLinearGradient(a,0,b,0);
      mat.addColorStop(0,'#a46f5e');mat.addColorStop(.37,'#926055');mat.addColorStop(1,'#844e42');
      c.fillStyle=mat;c.fillRect(a,z0,b-a,d);
      c.fillStyle='rgba(39,26,22,.48)';c.fillRect(a,z0,.054,d);c.fillRect(b-.04,z0,.04,d);
      for(let j=0;j<=5;j++){
        const x=first+j*lane;
        c.fillStyle='rgba(253,232,204,.42)';c.fillRect(x-.023,z0,.046,d);
      }
      for(const z of H.lines){
        c.save();c.translate(first,z);c.fillStyle='rgba(243,222,194,.54)';
        for(const t of [-.034,1.05])c.fillRect(0,t,lane*5,.05);
        c.font='bold 0.94px Arial';c.textAlign='center';c.textBaseline='middle';
        // 号码朝北端起跑线观察者。反向拍摄时 5 号靠篮架。
        for(let i=0;i<5;i++)c.fillText(String(i+1),lane*(i+.5),.55);
        c.restore();
      }
      // 接缝、颗粒与旧线上的磨点。局部随机序列不会影响其它区域的植被。
      for(let z=z0+2.6;z<z1;z+=3.55){
        c.fillStyle='rgba(51,27,22,.095)';c.fillRect(a,z,b-a,.019);
      }
    }
    for(const z of H.courts){
      c.save();c.translate((H.back+H.front)/2,z);c.rotate(Math.PI/2);
      paintBasketCourt(c,0,0,14.25,24.18,'#cd4735');
      for(const s of [-1,1])for(const r of [-1,1])for(const t of [1.75,2.72,3.68,4.60]){
        c.fillStyle='#e5e2cf';c.fillRect(2.45*s,r*(12.09-t),.12*s,.062);
      }
      c.restore();
    }
    // 近北端留出未证实有篮架的空跨。小场只复原地线，未看清的位置不设置常驻球网。
    for(const [x,z] of H.singles){
      c.save();c.translate(x,z);c.strokeStyle='rgba(238,238,217,.84)';c.lineWidth=.055;
      for(const a of [3.05,2.59])c.strokeRect(-a,-6.7,a*2,13.4);
      for(const k of [-5.94,-1.98,0,1.98,5.94]){
        c.beginPath();c.moveTo(-3.05,k);c.lineTo(3.05,k);c.stroke();
      }
      for(const k of [-1,1]){c.beginPath();c.moveTo(0,k*1.98);c.lineTo(0,k*6.7);c.stroke();}
      c.restore();
    }
    c.fillStyle='#8d594d';c.fillRect(-85.59,34,25.98,z1-34);
    for(const z of H.axis)for(const x of [H.west,H.back,H.front]){
      const halo=c.createRadialGradient(x,z,.22,x,z,1.25);
      halo.addColorStop(0,'rgba(28,21,17,.25)');halo.addColorStop(1,'rgba(38,31,25,0)');
      c.fillStyle=halo;c.fillRect(x-1.25,z-1.25,2.50,2.50);
    }
    c.restore();grain(c,tw,th);
    // 逐行保持同一个噪声序列，只暂存一条像素带，避免额外复制完整的 21 MiB 胶场。
    const strip=campusRenderCache?128:th;
    let seed=32097;
    for(let start=0;start<th;start+=strip){
      const end=Math.min(th,start+strip),data=c.getImageData(0,start,tw,end-start),p=data.data;
      for(let j=start;j<end;j++)for(let i=0;i<tw;i++){
        const k=((j-start)*tw+i)*4;
        seed=(Math.imul(1664525,seed)+1013904223)>>>0;
        const grit=((seed>>>22)/1024-.5)*(i>316&&i<1112?8:24);
        const tone=grit+Math.sin(i*.22+j*.09)*2;
        p[k]+=tone;p[k+1]+=tone;p[k+2]+=tone;
      }
      c.putImageData(data,0,start);
    }
  });
  const surface=new THREE.MeshLambertMaterial({map:indoorTex,emissive:0x261b14});
  surface.userData.campusSurfaceHint='paint';surface.userData.windBounce='floor';
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d),surface);
  f.rotation.x=-Math.PI/2;f.position.set((x0+x1)/2,H.base,(z0+z1)/2);
  f.name='风雨操场双直道与球场标线';group.add(f);
  campusBox(group,'风雨操场室内弹性层',(x0+x1)/2,-.012,(z0+z1)/2,w,.138,d,windPaint(0x6a706a,'concrete'));
}

function buildWindStructure(){
  const h=WIND_GRID,g=new THREE.Group();g.name='风雨场实拍柱网与梁板';scene.add(g);
  g.userData.model=h;windFloor(g,h);
  const face=windPaint(0xf3e6d7,'tile',0x443a32),post=windPaint(0xeae2d8,'tile',0x453b31);
  const ceiling=windPaint(0xe9e5d8,'paint',0x52493e),concrete=windPaint(0xddd7cd,'concrete',0x413d34);
  const beam=windPaint(0xfaf7f0,'paint',0x564d44),tile=windPaint(0xe5dac8,'tile',0x372f28);
  const rim=windPaint(0x858784,'metal'),wire=windPaint(0x66655c,'metal'),pipe=windPaint(0xa99d8f,'paint');
  const metal=windPaint(0x566369,'metal');
  const placard=windPaint(0xaa2e2b);
  // 朝东一面有入口天光。补偿梁下偏暗，只作用于这两块牌，不改全场曝光。
  const eastNotice=windPaint(0xaa2e2b,'paint',0xb97a7f);
  const box=(name,...args)=>campusBox(g,name,...args);
  const prism=(name,x,y,z,w,top,d,m)=>box(name,x,(y+top)/2,z,w,top-y,d,m);
  const north=-110.78,south=44.74,length=south-north,mid=(south+north)/2;
  // 东长檐有独立外梁。胶场上方为正交井格板，主梁下挂，胶道按短跨排梁。
  const soffit=new THREE.Mesh(WIND_EDGE.deck(-95.93,-51.82,north,south,8.50-h.top,true),ceiling);
  soffit.name='风雨场结构夹层封底';soffit.position.set(-73.875,(h.top+8.50)*.5,mid);g.add(soffit);
  const [na,nb]=WIND_EDGE.north.voidBelow,[sa,sb]=WIND_EDGE.south.voidBelow;
  const atOpening=z=>(z>=na-.25&&z<=nb+.25)||(z>=sa-.25&&z<=sb+.25);
  for(const x of [h.west,h.back,h.front]){
    const y=x===h.west?6.04:h.major;
    prism('风雨场纵向承重深梁',x,y,mid,x===h.west?.47:.76,h.top,length,beam);
  }
  for(let i=1;i<7;i++){
    const x=h.back+(h.front-h.back)*i/7;
    prism('球区井格纵肋',x,6.38,mid,.23,h.top,length,beam);
  }
  const xw=(h.west+h.back)/2,xe=(h.east+h.front)/2;
  for(const x of [xw,xe])prism('直道上空短跨中肋',x,6.45,mid,.21,h.top,length,beam);
  // 长边半墙、细铁网和横管在两个梯口确实断开，走道地面伸到外墙以内。
  const grid=makeTex(48,48,(c,w,d)=>{
    c.clearRect(0,0,w,d);c.fillStyle='#383a34';c.fillRect(0,0,1.62,d);c.fillRect(0,0,w,1.62);
  },[1,1]);
  const meshMat=new THREE.MeshLambertMaterial({map:grid,side:THREE.DoubleSide,alphaTest:.29});
  function screen(name,x,y,z,height,span,alongZ,m=meshMat){
    const p=new THREE.PlaneGeometry(span,height),uv=p.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*span/.063,uv.getY(k)*height/.073);
    const f=new THREE.Mesh(p,m);if(alongZ)f.rotation.y=Math.PI/2;f.name=name;f.position.set(x,y,z);g.add(f);
    return f;
  }
  let begin=north;
  for(const [a,b]of [...h.openings,[south,south]]){
    const z=(a+begin)*.5;
    prism('西侧临场小砖半墙',-95.61,.01,z,.42,h.cap-.047,a-begin,tile);
    box('西侧半墙深色压边',-95.615,h.cap-.022,z,.48,.044,a-begin,rim);
    box('西侧防护网中横管',-95.59,h.lip,z,.045,.044,a-begin,wire);
    const cuts=[begin,nb,sa,a].filter(q=>q>=begin&&q<=a);
    for(let j=1;j<cuts.length;j++){
      const center=(cuts[j-1]+cuts[j])/2,head=atOpening(center)?4.68:5.98;
      screen('西侧半墙上防球网',-95.603,(h.cap+head)*.5,center,head-h.cap,cuts[j]-cuts[j-1],true);
    }
    if(b>a){
      if(b-a<3)prism('西侧梯口白过梁',-95.63,3.21,(a+b)*.5,.55,3.57,b-a,beam);
      for(const t of [a,b])prism('西侧梯口壁柱',-95.66,0,t,.54,atOpening(t)?4.68:6.4,.19,face);
    }
    begin=b;
  }
  // 两处上跑在屋盖内，原边梁与楼板同步断开，梯口外的长窗和纵梁不移位。
  for(const [a,b] of [[north,na],[nb,sa],[sb,south]])
    prism('西侧高窗边梁',-95.61,5.96,(a+b)/2,.53,h.top,b-a,beam);
  // 34 号末、36 号开头，近校舍侧的边门。墙外未拍全，只接回现有地坪。
  box('西北角侧口踏板',-96.44,-.008,-103.395,1.72,.133,2.52,concrete);
  const endRamp=Math.atan2(.0785,1.42);
  box('西北门外短坡',-98.01+.052*Math.sin(endRamp),.01925-.052*Math.cos(endRamp),-103.395,
      Math.hypot(1.42,.0785),.104,2.52,concrete).rotation.z=endRamp;
  // 36 起始处可辨别贴边打开的格栅门扇，保留门中间的可走空间。
  for(const sign of [-1,1]){
    const z=-103.395+sign*1.163;
    for(const y of [.22,.9,1.86,2.20])box('西北角栅门横框',-95.061,y,z,1.118,.035,.036,rim);
    for(let i=0;i<=10;i++)box('西北角栅门竖杆',-95.61+i*.11,1.21,z,i===10?.042:.021,2.056,.026,rim);
    box('边门支脚',-94.57,.143,z,.18,.17,.126,metal);
  }
  // 34 的红窗和白色竖缝板贴在半墙之外。只补看得到的短立面，未向墙后扩建房间。
  const sheet=windPaint(0xe8e5dd,'paint'),red=windPaint(0x97604f,'paint',0x4a3026);
  const grey=windPaint(0x898783,'paint',0x323036),reveal=windPaint(0x413f38,'paint');
  const rose=windPaint(0xc99187,'paint',0x8c554f),pale=windPaint(0xc9c5bf,'paint',0x696563);
  const first=-82.78,last=-53.8,dim=last-first;
  box('西侧临近白色短墙',-100.68,1.82,(first+last)/2,.18,3.68,dim,sheet);
  box('西沿白墙窄压檐',-100.61,3.687,(first+last)*.5,.32,.086,dim+.19,windPaint(0xd9d5ca,'metal'));
  for(let j=0;j<=140;j++){
    const z=first+j*dim/140;
    box('短墙浅色竖缝',-100.574,1.81,z,.038,3.62,.022,sheet);
  }
  // 微信视频尾号 34，1.47 秒一根柱子左右同时见红窗。3.60 秒灰窗另在北段。
  // 用柱脚与铺装边复原机位，墙面距离沿用原值。窗宽和纵向位置为投影估值。
  for(const [z,cy,w,d,greyEnd] of [[-62.58,1.43,1.07,1.55,false],
      [-68.49,1.46,1.07,1.55,false],[-78.55,1.649,.78,1.286,true]]){
    const frame=greyEnd?grey:red,face=greyEnd?pale:rose,top=cy+d/2;
    box(greyEnd?'近墙灰色窗框':'近墙红褐窗框',-100.51,cy,z,.105,d,w,frame);
    box('近墙窄窗凹入面',-100.451,cy,z,.015,d-.096,w-.084,reveal);
    for(const side of [-1,1]){
      box('近墙窄窗分扇',-100.438,cy-.071,z+side*(w-.069)/4,.017,d-.245,(w-.14)/2,face);
    }
    for(let i=-3;i<=3;i++)box(greyEnd?'近墙灰色窗棂':'近墙红色窗棂',
      -100.398,cy-.015,z+(w-.1)*i/8,.031,d-.127,i?.016:.042,frame);
    for(const h of [top-.177,top-.426])box('近墙横格',-100.384,h,z,.026,.038,w-.046,frame);
    box('近墙外窗下槛',-100.422,cy-d/2+.02,z,.145,.061,w+.04,sheet);
  }
  // 北端高窗和角部活动空间，低处实墙。西北角外侧口对应 34、36 号片末、首的校舍。
  for(const [a,b]of [[-95.94,-87.7],[-87.7,-60.1],[-60.1,-48]]){
    const x=(a+b)/2;
    prism('风雨场北端窗下实体墙',x,-.04,-110.81,b-a,3.04,.53,concrete);
    prism('风雨场北窗梁',x,5.9,-110.81,b-a,8.5,.58,beam);
    const count=Math.round((b-a)/4.45);
    for(let i=0;i<=count;i++)prism('风雨场北端高窗间柱',a+(b-a)*i/count,2.99,-110.81,.38,6.1,.6,face);
    screen('北端高窗防球网',x,4.47,-110.77,2.86,b-a,false);
  }
  // 南端临小路的高带窗另由通道顶部与栏板围出，避免整面实墙穿过低廊。
  const bell=new THREE.CylinderGeometry(.092,.214,.174,10);
  const bulb=windPaint(0xfff4dc,'paint',0xb4ae9a);
  const lampAt=(x,z)=>{
    box('风雨场灯座横杆',x,6.66,z,.034,.32,.032,pipe);
    const f=new THREE.Mesh(bell,metal);f.name='梁格内小吊罩';f.position.set(x,6.45,z);g.add(f);
    box('小吊灯乳白灯芯',x,6.349,z,.246,.037,.246,bulb);
  };
  for(const [j,z]of h.axis.entries()){
    if(j===7)prism('西道双柱副柱',h.west,-.04,z+1.54,.61,6.42,.511,post);
    prism('西道贴砖边柱',h.west,-.04,z,.73,6.42,.714,post);
    if(h.openings.every(([a,b])=>z<a-.2||z>b+.2)){
      // 34 号 2.03～4.50 秒。红窗到灰窗间连续可见两根贴墙细柱，
      // 柱脚伸到铺装，略凸出半墙，不与跑道主柱共轴。位置约有半米误差。
      // 12 号贴地朝北和 15 号反向跑步画面共定邻跨。此柱在半墙后沿，窗前留出视线。
      if(j===24)prism('贴墙窄窗间柱',-95.728,h.cap,-64.10,.242,6.64,.224,tile);
      else if(j===25||j===26)prism('贴墙窄窗间柱',-95.52,.01,j===25?-68.12:-72.12,.33,6.64,.25,tile);
      else prism('贴墙窄窗间柱',-95.67,h.cap,z,.45,atOpening(z)?4.68:6.64,.362,tile);
    }
    for(const [x,w] of [[-90.52,10.69],[xe,7.39]]){
      const setback=x<h.back&&atOpening(z)?1.50:0;
      prism('直道上方白色横梁',x+setback*.5,h.bottom,z,w-setback,h.top,.315,beam);
    }
    prism(j%2?'球区井格横肋':'球区横向主梁',(h.back+h.front)/2,j%2?6.23:5.75,z,h.front-h.back,h.top,j%2?.243:.41,beam);
    if(j%2===0){
      // 承重柱落在相邻篮架之间的柱跨，不放在篮架背面。
      const line=z;
      for(const x of [h.back,h.front]){
        prism('篮球区贴砖主柱',x,-.04,line,.94,6.25,.934,face);
        prism('篮球场柱头托梁',x,5.38,line,1.14,5.705,1.17,beam);
        // 红底小牌，文字不可辨，不填虚构内容。
        if(x===h.front){
          box('内柱红底小牌',x-.486,2.32,line,.024,.78,.77,placard);
          box('小牌白色横条',x-.501,2.09,line,.014,.063,.51,ceiling);
          // 16.mp4 23.53 秒从东直道朝北，球场侧原牌保留。只补能对上的近侧两跨。
          // 牌面宽高用柱边标定，沿长轴按远处侧梯和蓝色架座估计，字样未辨清。
          if(j===6||j===8){
            const cx=x+.481,cy=2.39,cz=line+.012;
            box('东侧直道近柱红牌',cx,cy,cz,.019,.758,.902,eastNotice).userData.noCollision=true;
            const disc=new THREE.Mesh(new THREE.CircleGeometry(.134,24),ceiling);
            disc.name='直道红牌浅色圆标';disc.rotation.y=Math.PI/2;
            disc.position.set(cx+.012,cy+.104,cz);disc.userData.noCollision=true;g.add(disc);
            box('直道圆标深色内带',cx+.015,cy+.095,cz,.004,.081,.218,metal).userData.noCollision=true;
            // 可见四处浅色笔画间隙，无法读出全称。
            for(const k of [-1.5,-.5,.5,1.5])
              box('直道牌面浅字色带',cx+.013,cy-.161,cz+k*.103,.004,.066,.064,ceiling).userData.noCollision=true;
          }
        }
      }
    }
    if(j>0&&j%2===0 && j!==34){
      for(const x of [xw,-78.65,-67.8,xe])lampAt(x+.85,z+h.step*.5);
      box('柱头双路线管',-93.56,5.54,z,.158,.092,.14,pipe);
    }
  }
  // 同一根外露线管连续穿过转身画面。局部开关、喇叭参考 21、36，不在全场平铺。
  for(const x of [-93.593,-85.793])for(const dh of [0,.061])
    box('直道边柱明敷管线',x,5.35+dh,mid,.046,.044,length,pipe);
  for(const z of [h.axis[6],h.axis[8],h.axis[31]]){
    const x=z<0?-93.56:-84.752;
    box('场内配线盒',x,1.96,z,.138,.27,.18,concrete);
    box('场内配线管',x,3.71,z,.032,3.39,.028,pipe);
  }
  for(const j of [23,31]){
    const horn=new THREE.Mesh(new THREE.CylinderGeometry(.189,.05,.315,10,1,true),wire);
    horn.rotation.x=1.97;horn.position.set(-93.4,4.74,h.axis[j]+.27);horn.name='西侧柱挂扩音器';g.add(horn);
    box('扩音器支托',-93.48,4.76,h.axis[j],.42,.087,.091,metal);
  }
  for(const z of [29.55,27.25]){
    const bin=windPaint(0x365747);
    box('南梯旁垃圾桶',-93.66,.53,z,.74,.86,.81,bin);
    box('南梯旁垃圾桶盖',-93.66,.98,z,.785,.094,.89,metal);
    for(const side of [-1,1])box('南梯旁桶轮',-93.94,.14,z+side*.31,.148,.16,.079,metal);
  }
  for(const m of [post,face,ceiling,concrete,beam,tile,metal])m.userData.windBounce='frame';
  batchStaticBoxes(g);
  makeWindBaskets(h);
}

function makeWindBaskets(H){
  // 21、27、36 的蓝色折臂，41 的透明板、红圈与红白网兜。
  const g=new THREE.Group();g.name='风雨场横向篮球组';scene.add(g);
  const blue=windPaint(0x218ec7,'metal',0x103553),trim=windPaint(0x1f6595,'paint',0x102236);
  const pad=windPaint(0x454c3b,'paint',0x12140c),seam=windPaint(0x292f2a,'paint');
  const red=windPaint(0xdc3921,'metal',0x572010),white=windPaint(0xf2f1df,'paint',0x43403a);
  const board=new THREE.MeshLambertMaterial({color:0xc3d7df,transparent:true,opacity:.218,depthWrite:false});
  for(const m of [blue,trim,pad,red,white])m.userData.windBounce='frame';
  const ring=new THREE.TorusGeometry(.226,.018,6,28);
  const tubeGeo=new THREE.CylinderGeometry(.118,.118,2.52,16);
  const netMat=courtNet.mat.clone();netMat.color.setHex(0xf4aa88);
  const box=(name,...args)=>campusBox(g,name,...args);
  for(const z of H.courts) for(const r of [1,-1]){
    const pole=r===1?H.back-.405:H.front+.20,bx=pole+r*2.26;
    const len=r===1?2.11:1.63,base=pole+(r===1?-.664:.277);
    box('室内篮球架包覆配重底座',base,.282,z,len,.444,1.04,pad);
    for(const s of [-1,1]){
      box('篮架压边',base,.496,z+s*.492,len,.047,.045,seam);
      box('篮架护垫包角',base+s*(len*.5-.026),.275,z,.039,.422,1.032,seam);
    }
    const tube=new THREE.Mesh(tubeGeo,blue);
    tube.position.set(pole,1.74,z);tube.name='风雨场圆管蓝立柱';g.add(tube);
    const axes=[[pole,2.88,z],[pole+r*.876,3.55,z],[bx,3.55,z]];
    for(let j=0;j<2;j++)campusBeam(g,'室内篮架蓝折臂',axes[j],axes[j+1],.19,blue);
    campusBeam(g,'室内篮架斜撑',[pole,2.35,z],[pole+1.1*r,3.5,z],.054,trim);
    box('室内篮球透明有机板',bx,3.59,z,.054,1.06,1.82,board);
    for(const d of [-1,1]){
      box('室内篮板边纵框',bx,3.59,z+d*.88,.09,1.08,.046,trim);
      box('室内篮板蓝包边',bx,3.59+d*.50,z,.09,.055,1.82,trim);
      box('篮板瞄准框竖线',bx+.033*r,3.39,z+d*.287,.014,.444,.036,white);
      box('篮板瞄准框横线',bx+.033*r,3.39+d*.205,z,.014,.034,.607,white);
      campusBeam(g,'场内篮板背杆',axes[1],[bx-r*.024,4.061,z+d*.881],.045,blue);
    }
    box('室内篮圈托板',bx+r*.1,3.096,z,.225,.064,.166,red);
    const rim=new THREE.Mesh(ring,red);rim.name='室内篮圈';rim.rotation.x=-Math.PI/2;
    rim.position.set(bx+r*.387,3.11,z);g.add(rim);
    const net=new THREE.Mesh(courtNet.geo,netMat);net.name='室内红白篮网';
    net.position.set(bx+r*.387,2.902,z);g.add(net);
  }
  batchStaticBoxes(g);
}
// 原有遮蔽图只按正上方是否有楼板取样。场馆两侧是通高开口，补入侧向天空漫射。
// 仅标记本馆材质。按 24、27 号柱影估入射方向，不作为日照时刻或辐照度的测量。
function windHallBounce(floor){
  const h=WIND_GRID;
  const daylight=[
    ' vec3 W=vCampusSurface;',
    ' float westGap=clamp(W.x+95.4,0.,43.);',
    ' float eastGap=clamp(-52.48-W.x,0.,43.);',
    ' float opening=max(exp(-westGap*.116),exp(-eastGap*.097));',
    ' float wd=0.14+0.23*opening;',
    ' reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(1.,.96,.91)*wd;'
  ];
  if(floor)daylight.push(
    ' float trans=W.z+.19*(W.x+94.);',
    ' float shade=abs(fract((trans-44.14)/'+h.step.toFixed(5)+'+.5)-.5)*'+h.step.toFixed(5)+';',
    ' float blur=.025+westGap*.012;',
    ' float lightGate=smoothstep(.39-blur,.39+blur,shade);',
    ' float fromWall=westGap*.54;',
    ' lightGate*=smoothstep(1.05,1.16,fromWall)*(1.-smoothstep(5.72,6.25,fromWall));',
    ' lightGate*=smoothstep(-55.,-44.,trans)*(1.-smoothstep(33.,43.,trans));',
    ' lightGate*=1.-.77*(1.-smoothstep(1.20,1.8,abs(trans+40.20)));',
    ' lightGate*=1.-.92*smoothstep(17.2,22.6,W.z);',
    ' reflectedLight.indirectDiffuse+=material.diffuseColor*(vec3(.06,.063,.08)+vec3(1.02,.80,.61)*lightGate);',
    // 12.mp4 8.53 s 低机位近景可分出不规则胶粒。毫米尺度为柱线反算的估计值。
    // 只在两条跑道采样。用世界坐标固定颗粒，屏幕足迹大于胶粒后退回原漫反射贴图。
    ' float toe=1.-smoothstep(.18,1.26,westGap);',
    ' float shadowOnStrip=mix(.35,.76,1.-toe);',
    ' shadowOnStrip=mix(shadowOnStrip,1.,smoothstep(1.79,1.88,westGap));',
    ' reflectedLight.indirectDiffuse*=shadowOnStrip;',
    ' reflectedLight.indirectSpecular*=shadowOnStrip;',
    ' vec2 rubberUV=mat2(.8,.6,-.6,.8)*(W.xz+vec2(73.,29.));',
    ' float footprint=max(length(dFdx(rubberUV)),length(dFdy(rubberUV)));',
    ' float narrow=min(length(dFdx(rubberUV)),length(dFdy(rubberUV)));',
    ' float clarity=(1.-smoothstep(.005,.025,footprint))*(1.-smoothstep(.00061,.0036,narrow));',
    ' float rubber=step(-93.56,W.x)*(1.-step(-85.58,W.x))+step(-59.26,W.x)*(1.-step(-52.68,W.x));',
    ' if(clarity*rubber>.001){',
    '  vec2 cr=rubberUV*279.;',
    '  cr+=.115*vec2(sin(cr.y*3.82+cr.x*.7),sin(cr.x*3.43+cr.y*.3));',
    '  cr+=.034*vec2(sin(cr.y*12.82-cr.x*2.7),cos(cr.x*13.73-cr.y*1.3));',
    '  vec2 cell=floor(cr);',
    '  vec2 local=fract(cr);',
    '  float grainTone=.0,glint=.0;',
    '  for(int gx=-1;gx<=1;gx++)for(int gz=-1;gz<=1;gz++){',
    '   vec2 off=vec2(float(gx),float(gz));',
    '   vec3 seed=fract((cell+off).xyx*vec3(.1031,.1030,.0973));',
    '   seed+=dot(seed,seed.yxz+33.33);',
    '   vec3 jitter=fract((seed.xxy+seed.yzz)*seed.zyx);',
    '   vec2 uv=local-off-mix(vec2(.055),vec2(.945),jitter.xy);',
    '   float r2=dot(uv,uv);',
    '   float pressure=1.-smoothstep(.015,.49+.3*jitter.x,r2);',
    '   float shade=clamp(.93-.96*uv.y+uv.x*.53,0.,1.51);',
    '   pressure*=pressure;',
    '   grainTone+=pressure*shade*(.44+1.07*jitter.z);',
    '   glint+=pressure*smoothstep(.63,.98,jitter.z)*smoothstep(.001,.335,uv.y-.51*uv.x);',
    '  }',
    '  float chip=campusNoise(vec3(floor(rubberUV*540.),2.));',
    '  float micro=.46+grainTone*.68+.13*chip;',
    '  glint*=4.57;',
    '  vec3 grainShade=mix(vec3(1.),vec3(.74,.89,1.0)*micro+vec3(.30,.66,.75)*glint,clarity);',
    '  reflectedLight.indirectDiffuse*=grainShade;reflectedLight.directDiffuse*=grainShade;',
    '  totalEmissiveRadiance*=grainShade;',
    ' }'
  );
  // 侧光来自两条长边，屋面下的开口越窄，顶板底面和交角受光越少。
  // 按 12、16 号和微信 27、41 号的明暗关系约束，只调馆内结构的漫射和反光。
  if(!floor)daylight.push(
    ' float soffit=1.-smoothstep(-.94,-.17,vCampusWNormal.y);',
    ' float ribSpace=abs(fract((W.z-44.14)/'+h.step.toFixed(5)+'+.5)-.5)*'+h.step.toFixed(5)+';',
    ' float ceilingBand=smoothstep(5.15,6.35,W.y);',
    ' float recess=1.-smoothstep(.12,.72,ribSpace);',
    ' float receiving=mix(.148+.29*opening,.235+.44*opening,1.-soffit);',
    ' float innerFace=max(0.,vCampusWNormal.x)*exp(-westGap*.34)+max(0.,-vCampusWNormal.x)*exp(-eastGap*.34);',
    ' receiving+=.095*(1.-ceilingBand);',
    ' receiving*=1.-.275*recess*ceilingBand;',
    ' float lowWall=(1.-smoothstep(.32,.84,westGap))*(1.-smoothstep(1.05,1.23,W.y));',
    ' innerFace*=1.-.68*lowWall;',
    ' receiving*=1.-.79*innerFace;',
    ' receiving*=.75+.25*smoothstep(.055,.64,W.y);',
    ' reflectedLight.indirectDiffuse*=receiving*mix(vec3(1.,.98,.965),vec3(.95,1.03,1.08),ceilingBand);',
    ' reflectedLight.directDiffuse*=1.-.63*innerFace;',
    ' reflectedLight.directSpecular*=1.-.63*innerFace;',
    ' reflectedLight.indirectSpecular*=receiving;',
    ' totalEmissiveRadiance*=mix(1.,receiving,.92);'
  );
  return daylight.join('\n');
}
