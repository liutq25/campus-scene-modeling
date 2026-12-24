/* 后综合楼两座梯塔。2 号片 52–54 秒、8 号片 11.24 与 21.40 秒提供外轮廓、
 * 小窗相位和接廊位置。内部分跑、门位、装修及各高差均为模型推估，非现场测绘。
 * 坐标为高三楼局部坐标，X 随总平面乘 0.9。楼板与开口直接按板边分块。
 */
const rearTowers=(()=>{
  const R=SENIOR_REAR_LAYOUT,front=R.rearZ-R.rearDepth/2;
  const face=front-2.93,back=front+3.55,outer=2.6,inside=2.365;
  const turn=45.90,full=49.00,lane=1.14,width=2.08;
  const windowW=1.68,windowH=.985,windowSill=.525;
  const floor=n=>n*R.rearHeight/12;
  const half=n=>n?(floor(n)+floor(n+1))*.5:SENIOR_ENTRY.landingY;
  const fullZ=49.697,halfZ=45.065,doorW=1.278,doorH=2.32;
  const towers=[-1,1].map((sign,i)=>{
    const x=R.rearCenterX+sign*R.rearTowerSpan/2;
    return {id:i?'east':'west',name:i?'东塔':'西塔',x,sign,
      gate:x-sign*outer,link:x-sign*4.03,join:i?29.06:-15.44,room:x-5.14};
  });
  const flights=[],doors=[],windows=[],links=[],landings=[],walkways=[];
  const linkW=2.32,zJoin=32.47,zKnee=36.08,zEnd=43.60,zWall=46.48;
  function gaps(l,r){
    const a=[];let pos=l;
    for(const {join} of towers){
      const lo=join-linkW/2,hi=join+linkW/2;
      if(lo>=r||hi<=l)continue;
      if(pos<lo)a.push([pos,lo]);
      pos=hi;
    }
    if(pos<r)a.push([pos,r]);
    return a;
  }
  const starts={},views={};
  function station(id,label,foot,look,pitch=-.07){
    const a=seniorWorldPoint(...foot),b=seniorWorldPoint(...look).setY(a.y);
    const eye=a.clone().setY(a.y+1.62),target=b.clone().setY(eye.y+a.distanceTo(b)*Math.tan(pitch));
    starts[id]=[a,b];views[id]={label,pitch,pose:[eye.toArray(),target.toArray(),70,0]};
  }
  for(const t of towers){
    station('tower-'+t.id,t.name+' · 首层起步',[t.x-lane,floor(0),49.77],[t.x-lane,0,45.1],.01);
    // 原内院地砖面在台基标高上 2 mm，预览和实际起步使用同一脚底高度。
    station('tower-'+t.id+'-court',t.name+' · 后院入口',[t.link,half(0)+.002,42.28],[t.link,half(0),45.08],-.075);
  }
  station('tower-hall','七层 · 两塔间走廊',[towers[0].gate+1.95,floor(6),48.6],[towers[1].gate,floor(6),49.04],-.105);
  station('tower-half','西塔 · 窗前折返',[towers[0].x+.78,half(6),45.50],[towers[0].x-.26,0,43.99],-.12);
  station('tower-link','二层 · 中排接廊',[towers[1].join,floor(0)+5.05,33.54],[towers[1].link,0,45.1],-.08);
  station('tower-top','东塔 · 屋面层回望',[towers[1].x+lane,43.2,49.86],[towers[1].x+lane,0,46.1],-.37);
  function build(parent,{white,rose,trim,red,weather,blueGray}){
    const root=new THREE.Group();root.name='后综合楼双梯塔与塔间通廊';parent.add(root);
    root.userData.survey={evidence:['2.mp4 52.0–54.0','8.mp4 11.24 / 21.4','1.mp4 18.0','2.jpg'],
      estimated:'两跑折返、门洞、色彩及装修、层高与接廊层数均为推估',floors:12,roof:43.2};
    const mat=(color,hint='paint',light=0x363834)=>{
      const m=new THREE.MeshLambertMaterial({color,emissive:light,emissiveIntensity:.40});
      m.userData.campusSurfaceHint=hint;return m;
    };
    const plaster=mat(0xebeae4,'paint'),dado=mat(0xd8d9ce,'tile'),gray=mat(0x777b77,'polishedStone');
    const stone=mat(0xbcb9b2,'polishedStone'),soffit=mat(0xe0ded7),metal=mat(0xa9b2ad,'metal');
    // 统一平台与门槛上的浅灰水磨石，用固定种子保持多机位材质稳定。
    stone.map=makeTex(256,256,(c,w,h)=>{
      c.fillStyle='#f7f6f4';c.fillRect(0,0,w,h);
      let seed=673;
      function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
      for(let i=0;i<12200;i++){
        c.fillStyle=rand()>.36?'rgba(85,86,78,.19)':'rgba(243,244,232,.48)';
        c.fillRect(w*rand(),h*rand(),.32+rand()*1.26,.52+rand()*1.04);
      }
    },[2,1]);
    const bronze=mat(0x6e5548),rust=mat(0x924a44),dark=mat(0x485759),sill=mat(0xb7b9ae);
    const lamp=mat(0xfffbee,'paint',0xfffbe9);
    const glass=new THREE.MeshPhongMaterial({color:0x657881,transparent:true,opacity:.215,
      depthWrite:false,side:THREE.DoubleSide,specular:0x8ea1a6,shininess:68});
    glass.userData.campusSurfaceHint='glass';
    // 明亮外景往暗室看与室内往外看有较大曝光差。外面一层单面透明灰膜，
    // 框、玻璃、窗洞及框后空间始终存在，透过窗仍可看到梯间的真实扶手。
    const tint=[.56,.76].map(opacity=>new THREE.MeshBasicMaterial({
      color:0x1e2630,transparent:true,opacity,depthWrite:false
    }));
    const sheet=new THREE.PlaneGeometry(1,1);
    function shade(g,x,y,z,w,h,strong=false){
      const s=new THREE.Mesh(sheet,tint[strong?1:0]);
      s.name='双塔玻璃外向透光层';s.rotation.y=Math.PI;s.position.set(x,y,z);
      s.scale.set(w,h,1);s.renderOrder=2;s.userData.noCollision=true;g.add(s);
    }
    function group(name){
      const g=new THREE.Group();g.name=name;root.add(g);return g;
    }
    function box(g,name,x0,x1,y0,y1,z0,z1,m){
      if(!(x1>x0&&z1>z0&&y1>y0))throw Error('构件边界无效 '+name);
      return campusBox(g,name,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m);
    }
    function panel(g,name,x,y,z,w,h,d,m){
      const b=campusBox(g,name,x,y,z,w,h,d,m);
      b.userData.noCollision=true;return b;
    }
    function light(g,x,y,z,across=false){
      panel(g,'塔内吸顶灯底座',x,y-.038,z,across?1.05:.225,.074,across?.225:1.05,gray);
      panel(g,'塔内乳白灯片',x,y-.082,z,across?.974:.174,.018,across?.174:.974,lamp);
    }
    // 数字板是离线游览的楼层提示，原片未出现室内标识。
    function number(g,t,n,atHalf=false){
      const key=(t.id==='west'?'西':'东')+'梯';
      const code=n===12?'R':String(n+1).padStart(2,'0');
      const tex=makeTex(256,256,(c,w,h)=>{
        c.fillStyle='#f7f4ea';c.fillRect(0,0,w,h);c.fillStyle=t.sign<0?'#934645':'#34646c';
        c.fillRect(0,0,256,67);c.textAlign='center';c.textBaseline='middle';
        c.font='bold 39px Microsoft YaHei, sans-serif';c.fillStyle='#fffdf4';c.fillText(key,w/2,35);
        c.fillStyle='#273c41';c.font='bold 122px Arial';c.fillText(code,w/2,141);
        c.font='bold 29px Microsoft YaHei, sans-serif';c.fillText(n===12?'屋面层':atHalf?'半层转台':'楼层平台',w/2,222);
      });
      const obj=new THREE.Mesh(new THREE.PlaneGeometry(.55,.495),
        new THREE.MeshLambertMaterial({map:tex,emissive:0x252523}));
      obj.name='双塔楼层导览牌';obj.userData.noCollision=true;
      obj.rotation.y=atHalf?0:Math.PI;
      obj.position.set(atHalf?t.x-1.53:t.x, (atHalf?half(n):floor(n))+1.56,atHalf?face+.236:back-.197);
      g.add(obj);
    }
    // 正面分成窗肩、窗台和过梁。玻璃承担侧碰撞，窗内外都可看到实体窗框。
    function towerWindow(g,t,n){
      const x=t.x,y=half(n),l=x-windowW/2,r=x+windowW/2;
      const b=y+windowSill,h=b+windowH;
      const low=n?floor(n):0,high=n===11?45.88:floor(n+1);
      for(const [a,d] of [[x-outer,l],[r,x+outer]])
        box(g,t.name+'小窗两侧红墙',a,d,low,high,face,face+.21,rose);
      box(g,t.name+'小窗下墙',l,r,low,b,face,face+.21,rose);
      box(g,t.name+'小窗过梁',l,r,h,high,face,face+.21,rose);
      for(const [a,d] of [[x-inside,l],[r,x+inside]]){
        box(g,'双塔半层窗肩内饰面',a,d,low,high,face+.21,face+.23,plaster);
        panel(g,'双塔半层窗边墙裙',(a+d)/2,y+.52,face+.233,d-a,1.04,.005,dado);
      }
      box(g,'双塔内窗下口',l,r,low,b,face+.21,face+.23,plaster);
      box(g,'双塔内窗过梁',l,r,h,high,face+.21,face+.23,plaster);
      for(const xx of [l+.03,x,r-.03])
        box(g,'梯塔窗中梃',xx-.031,xx+.031,b,h,face+.045,face+.137,trim);
      for(const yy of [b+.028,h-.028])box(g,'梯塔窗水平铝框',l,r,yy-.028,yy+.028,face+.045,face+.137,trim);
      for(const s of [-1,1]){
        const obj=campusBox(g,'梯塔成对小窗玻璃',x+s*windowW/4,(h+b)/2,face+.094,windowW/2-.069,windowH-.108,.019,glass);
        obj.userData.towerPane={tower:t.id,level:n+1,side:s};
      }
      shade(g,x,(h+b)/2,face+.077,windowW-.079,windowH-.072,true);
      for(const s of [-1,1])
        box(g,'转台侧窗白色内收口',x+s*(windowW/2-.009)-.012,x+s*(windowW/2-.009)+.012,b,h,face+.138,face+.231,plaster);
      box(g,'双塔窗台浅色条石',l-.04,r+.04,b-.036,b+.012,face-.043,face+.301,sill);
      for(const yy of [y+.755,y+.975]){
        const bar=campusBox(g,'双塔半层窗内横栏',x,yy,face+.295,windowW+.11,.035,.035,metal);
        bar.userData.noSupport=true;
      }
      windows.push({tower:t.id,level:n+1,center:[x,(h+b)/2,face],opening:[windowW,windowH]});
    }
    function passage(g,t,n,y,center,normal,kind){
      const wallX=t.x+normal*(outer+inside)/2,span=outer-inside;
      const p=center-doorW*.5,q=center+doorW*.5;
      box(g,'双塔门洞上横梁',wallX-span/2,wallX+span/2,y+doorH,y+doorH+.21,p,q,plaster);
      for(const v of [p+.028,q-.028]){
        const jamb=campusBox(g,'双塔开口深色门套',wallX,y+doorH*.5,v,span+.068,doorH,.056,bronze);
        jamb.userData.towerJamb={tower:t.id,kind,level:n+1};
      }
      for(const s of [-1,1]){
        panel(g,'双塔门边浅色止口',wallX+s*(span/2+.036),y+doorH+.042,center,.016,.036,doorW+.09,sill);
      }
      box(g,'双塔门套横口',wallX-span/2-.034,wallX+span/2+.034,y+doorH-.064,y+doorH+.012,p-.02,q+.02,bronze);
      const lift=kind==='roof'?.1475:0;
      const threshold=box(g,'双塔门槛实心承托板',wallX-span/2,wallX+span/2+(lift?.138:0),y-.18,y+lift,p,q,stone);
      if(lift)threshold.userData.stair={topY:y+lift};
      panel(g,'双塔门洞地面分界石',wallX,y+lift+.0015,center,span+.02,.003,doorW-.115,gray);
      doors.push({tower:t.id,level:n+1,kind,center:[wallX,y+lift,center],normal,width:doorW-.112,height:doorH-.064-lift});
    }

    function sideWall(g,t,s){
      const a=s===1?t.x+inside:t.x-outer,b=a+outer-inside;
      const block=(z0,z1,y0,y1)=>{
        if(y1-y0<.0001||z1-z0<.0001)return;
        box(g,'双塔外侧墙',a,b,y0,y1,z0,z1,trim);
        panel(g,'双塔梯间内壁',t.x+s*(inside-.004),(y0+y1)/2,(z0+z1)/2,.008,y1-y0,z1-z0,plaster);
      };
      const openings=[];
      if(s===-t.sign){
        openings.push({kind:'link',at:halfZ,ys:[half(0),half(1),half(2)]});
      }
      const ys=s===-t.sign?Array.from({length:12},(_,n)=>floor(n)):[];
      if(s===-1)ys.push(floor(12));
      if(ys.length)openings.push({kind:'hall',at:fullZ,ys});
      let lastZ=face+.21;
      for(const {at,kind,ys} of openings){
        const p=at-doorW/2,q=at+doorW/2;
        block(lastZ,p,0,45.88);lastZ=q;
        let low=0;
        for(const base of ys){
          const n=kind==='link'?ys.indexOf(base):Math.round(base/3.60);
          block(p,q,low,base);
          passage(g,t,n,base,at,s,n===12?'roof':kind);
          low=base+doorH+.21;
        }
        block(p,q,low,45.88);
      }
      block(lastZ,back,0,45.88);
      for(let n=0;n<12;n++){
        if(s===t.sign||n>2){
          const x=t.x+s*(inside-.025);
          panel(g,'半层休息平台贴砖',x,half(n)+.51,(turn+face+.23)*.5,.023,1.02,turn-face-.23,dado);
          panel(g,'双塔半层墙脚灰石',x-s*.01,half(n)+.068,(turn+face+.23)*.5,.026,.136,turn-face-.23,gray);
        }
        if(s===t.sign){
          const x=t.x+s*(inside-.015);
          panel(g,'整层休息平台贴砖',x,floor(n)+.51,(back-.19+full)*.5,.024,1.02,back-.19-full,dado);
          panel(g,'整层休息平台踢脚石',x-s*.01,floor(n)+.064,(back-.19+full)*.5,.03,.128,back-.19-full,gray);
        }
      }
    }
    function landing(g,t,n){
      const y=floor(n),x=t.x,l=x-inside,r=x+inside;
      const fullSlab=box(g,t.name+'整层平台',l,r,y-.206,y,full,back,stone);
      fullSlab.userData.towerStorey={id:t.id,level:n+1,y};
      if(!n){
        box(g,'双塔首层梯下地坪',l,r,y-.182,y,face+.23,full,stone);
        box(g,'双塔首层转台下封闭墙',l,r,y,half(0)-.21,turn-.21,turn,plaster);
      }
      box(g,'双塔平台后墙',l,r,y,n<12?floor(n+1):45.88,back-.19,back,plaster);
      panel(g,'后墙瓷砖墙裙',x,y+.53,back-.193,2*inside,1.06,.006,dado);
      panel(g,'整层后墙色带',x,y+1.05,back-.199,2*inside,.038,.008,t.sign>0?dark:rust);
      panel(g,'双塔平台后墙踢脚',x,y+.067,back-.205,2*inside,.134,.032,gray);
      number(g,t,n);
      for(const u of [-1,1])panel(g,'平台条形石材拼缝',x+u*.89,y+.002,fullZ,.012,.003,1.33,gray);
      if(n)light(g,x,y-.206,fullZ,true);
      for(let j=0;j<5;j++)panel(g,'双塔整层板端灰缝',x-1.74+.875*j,y+.002,full+.16,.01,.002,.32,gray);
      if(n===12){
        // 梯塔高出原屋面。只开向影像能定位的白色小间，屋顶外部不增建走道。
        schoolStairs.rail(g,t.name+'屋面层梯井栏杆',[l,y,full+.034],[x+.145,y,full+.034]);
        box(g,'双塔顶棚内衬',l,r,45.824,45.87,face+.23,back-.19,soffit);
        light(g,x,45.824,fullZ,true);light(g,x,45.824,halfZ,true);return;
      }
      const mid=half(n),high=floor(n+1),a=n?11:12,b=n?11:10;
      const slab=box(g,t.name+'临窗半层平台',l,r,mid-.212,mid,face+.23,turn,stone);
      slab.userData.towerTurn={id:t.id,level:n+1,y:mid};
      // 首跑踏面略短于人物脚跟的前后探距。落脚跨过板缝时，平台本身承托脚跟。
      if(!n)slab.userData.stair={topY:mid};
      box(g,'双塔转台板端白梁',l,r,mid-.30,mid-.21,turn-.16,turn,soffit);
      light(g,x,mid-.212,halfZ,true);
      number(g,t,n,true);
      for(const u of [-1,1])panel(g,'转台水磨石分格',x+u*.90,mid+.002,halfZ,.014,.003,1.57,gray);
      landings.push({tower:t.id,level:n+1,from:y,half:mid,to:high});
      const opts={id:'rear-'+t.id,registry:flights,space:'senior',floor:n+1,width,outer:[1],treadsOnly:true};
      schoolStairs.flight(g,{...opts,name:t.name+'临窗下半跑踏步',start:[x-lane,y,full],end:[x-lane,mid,turn],count:a});
      schoolStairs.flight(g,{...opts,name:t.name+'回廊上半跑踏步',start:[x+lane,mid,turn],end:[x+lane,high,full],count:b,lane:1});
      const insideRail=lane-width/2+.042;
      for(const [height,z,rise] of [[mid,turn,(mid-y)/a],[y,full,(mid-y)/a]]){
        if(!n&&z===full)continue;
        schoolStairs.returnRail(g,t.name+'中间井口回折扶手',[x-insideRail,z],[x+insideRail,z],height,rise);
      }
      // 两跑随楼层重复，壁面压线只占墙边。墙内斜梁和贴墙扶手均不伸入门洞。
      for(const s of [-1,1]){
        const yy=s<0?y:high,xx=x+s*(inside-.036);
        const gap=inside-(lane+width/2);
        const stringer=campusBox(g,'双塔梯段沿墙承托边梁',x+s*(inside-gap*.5),(yy+mid)/2-.075,(turn+full)*.5,gap+.008,.301,full-turn,soffit);
        stringer.updateMatrix();stringer.matrix.elements[9]=(yy-mid)/(full-turn);stringer.matrixAutoUpdate=false;
        for(const [key,lo,hi,m] of [['梯边斜面瓷砖',-.1,1.015,dado],['梯边斜踢脚灰石',.01,.18,gray],['梯间墙裙顶线',1.015,1.05,t.sign<0?rust:dark]]){
          const o=panel(g,key,xx,(yy+mid+lo+hi)/2,(turn+full)/2,key==='梯边斜面瓷砖'?.025:.042,hi-lo,full-turn,m);
          o.updateMatrix();o.matrix.elements[9]=(yy-mid)/(full-turn);o.matrixAutoUpdate=false;
        }
        const line=x+s*(lane+width/2-.042);
        for(const [z,v,offset] of [[turn,mid,-1],[full,yy,1]]){
          const h=v+1.016+(s<0?(mid-y)/a:(high-mid)/b)/2;
          const p=[line,h,z],e=[line,h,z+offset*.044];
          campusBeam(g,t.name+'扶手靠墙收头',p,[xx,h,e[2]],.059,metal).userData.noSupport=true;
        }
      }
    }
    function crown(t){
      const g=group(t.name+'屋顶白色小间'),x=t.room,l=x-2.56,r=t.x-outer;
      const z0=46.865,z1=52.695,y=43.495,h=46.185;
      box(g,'后楼梯塔白色侧墙',l,l+.175,y,h,z0,z1,trim);
      box(g,'梯塔顶室后墙',l+.175,r,y,h,z1-.178,z1,trim);
      box(g,'梯塔顶室封边',r-.17,r,y,h,back,z1-.17,trim);
      // 顶室地坪比楼层平台高约 0.30 m，利用墙厚做两级短踏步。
      const lip=box(g,'顶室地坪收边踏步',r-.42,r,y,y+.009,fullZ-doorW/2,fullZ+doorW/2,stone);
      lip.userData.stair={topY:y+.009};
      panel(g,'顶室门前防滑条',r-.036,y+.011,fullZ,.035,.003,doorW-.115,gray);
      panel(g,'顶室门槛防滑条',r+.329,43.35,fullZ,.032,.003,doorW-.115,gray);
      box(g,'双塔白房灰顶',l-.09,r+.03,h-.16,h,z0-.10,z1+.10,weather);
      const u=x-1.39,v=x+1.39;
      for(const [a,b] of [[l+.175,u],[v,r]])box(g,'顶室窗间白墙',a,b,y,h,z0,z0+.178,trim);
      box(g,'顶室白砖窗台',u,v,y,y+.72,z0,z0+.178,trim);
      box(g,'顶室白色窗梁',u,v,y+2.26,h,z0,z0+.178,trim);
      for(let i=0;i<=4;i++){
        const a=u+i*(v-u)/4;
        box(g,'顶室窗竖框',a-.029,a+.029,y+.72,y+2.26,z0+.047,z0+.13,metal);
        if(i<4)box(g,'后楼梯塔顶层小窗',a+.025,a+(v-u)/4-.025,y+.73,y+2.25,z0+.072,z0+.095,glass);
      }
      for(const q of [.75,1.91,2.24])box(g,'顶室小窗横框',u,v,y+q-.026,y+q+.026,z0+.035,z0+.128,metal);
      shade(g,x,y+1.49,z0+.059,v-u,1.54);
      box(g,'双塔顶室临窗低栏',u,v,y+1.013,y+1.053,z0+.24,z0+.277,metal);
      panel(g,'顶室白色内顶',x,h-.177,49.8,4.81,.032,z1-z0-.28,soffit);
      light(g,x,h-.194,49.8,true);
      batchStaticBoxes(g);
    }
    for(const t of towers){
      const g=group('后综合楼'+t.name+'红色楼梯间'),x=t.x;
      g.userData.tower={...t,levels:12,halfLandings:12,estimated:true};
      // 前脸、两边与后壁均单独生成。旧整塔实心块和横穿梯井的楼面已拆分。
      for(let n=0;n<12;n++)towerWindow(g,t,n);
      for(const s of [-1,1]){
        sideWall(g,t,s);
        box(g,'后楼梯塔窄侧边',x+s*2.50-.072,x+s*2.50+.072,.02,45.97,face-.092,face+.064,red);
      }
      for(let n=0;n<=12;n++)landing(g,t,n);
      box(g,'后楼红褐色竖向梯塔',x-2.69,x+2.69,45.87,46.21,face-.09,back+.09,rose);
      box(g,'梯塔浅色顶盖铺装',x-2.66,x+2.66,46.21,46.278,face-.059,back+.064,weather);
      for(const y of [21.62,43.77,46.25]){
        // 线脚仅绕墙外沿，楼梯中间保持通透。
        box(g,'梯塔正面水平滴水线',x-2.74,x+2.74,y-.063,y+.063,face-.155,face+.014,trim);
        for(const s of [-1,1])box(g,'塔身侧檐收边',x+s*2.65-.071,x+s*2.65+.071,y-.063,y+.063,face,front,trim);
      }
      batchStaticBoxes(g);crown(t);
    }

    // 只挖出塔门之间一跨进深的通廊。其后仍为原楼体，不推演房间用途。
    function hall(n){
      const y=floor(n),y1=floor(n+1),l=towers[0].gate,r=towers[1].gate;
      const g=group('双塔之间第'+(n+1)+'层通廊'),depth=.204;
      const slab=box(g,'双塔通廊连续楼板',l,r,y-depth,y,front,back,stone);
      slab.userData.towerHall=n+1;
      walkways.push({level:n+1,y,left:l,right:r,front:front+.21,back:back-.082});
      box(g,'双塔通廊内墙素面',l,r,y,y1-depth,back-.045,back,plaster);
      panel(g,'通廊墙裙',(l+r)/2,y+.521,back-.052,r-l,1.042,.014,dado);
      panel(g,'通廊后墙压条',(l+r)/2,y+1.042,back-.063,r-l,.032,.012,gray);
      panel(g,'通廊踢脚石',(l+r)/2,y+.061,back-.071,r-l,.122,.027,gray);
      panel(g,'通廊吊顶',(l+r)/2,y1-.236,(front+back)/2,r-l,.062,back-front,soffit);
      for(const z of [front+.64,back-.56])
        panel(g,'通廊地面镶条',(l+r)/2,y+.0016,z,r-l,.003,.059,gray);
      const high=n>=6,wh=high?1.49:1.69,wy=y+1.908,lo=wy-wh/2,hi=wy+wh/2;
      // 低区立面保留原有竖向分段。窗肩落在红色竖线下，不让竖线横穿窗格。
      const marks=high?Array.from({length:11},(_,i)=>i/10):[0,.088,.213,.34,.4425,.545,.6475,.75,.835,.92,1];
      for(let k=0;k<10;k++){
        const a=l+(r-l)*marks[k],b=l+(r-l)*marks[k+1],x=(a+b)/2;
        const ww=Math.min(k===0?3.32:high?2.02:2.44,b-a-.91),u=x-ww/2,v=x+ww/2;
        for(const [p,q] of [[a,u],[v,b]])
          box(g,'通廊实砌窗间墙',p,q,y,y1-depth,front,front+.21,white);
        box(g,'通廊采光窗台下墙',u,v,y,lo,front,front+.21,white);
        box(g,'通廊采光窗过梁',u,v,hi,y1-depth,front,front+.21,white);
        box(g,'后综合楼窄窗台',u-.067,v+.067,lo-.052,lo+.012,front-.235,front+.268,trim);
        const cols=k===0?5:3;
        for(let j=0;j<=cols;j++){
          const tx=u+j*ww/cols;
          box(g,'通廊采光窗竖梃',tx-.026,tx+.026,lo,hi,front+.023,front+.127,metal);
        }
        for(const ty of [lo+.03,hi-wh*.281,hi-.03])
          box(g,'通廊采光窗横梃',u,v,ty-.026,ty+.026,front+.023,front+.127,metal);
        box(g,'通廊采光窗玻璃',u+.025,v-.025,lo+.035,hi-.035,front+.056,front+.077,glass);
        shade(g,x,wy,front+.047,ww-.04,wh-.061);
        if(high&&k%2===1&&k<9){
          box(g,'后综合楼窗间外机',b-.68,b+.13,wy-.185,wy+.545,front-.282,front+.008,trim);
          box(g,'后楼外机深色格栅',b-.49,b+.03,wy-.075,wy+.435,front-.332,front-.274,blueGray);
        }
        if(k>0){
          box(g,'通廊窗间柱',a-.16,a+.16,y,y1-.266,front+.21,front+.375,plaster);
          box(g,'通廊吊顶下横梁',a-.135,a+.135,y1-.462,y1-.266,front+.36,back-.045,plaster);
        }
        panel(g,'通廊水磨石分格',x,y+.002,(front+back)/2,.013,.003,back-front-.29,gray);
        light(g,x,y1-.267,front+1.742,true);
      }
      if(n===11)box(g,'双塔通廊顶层楼板',l,r,y1-.204,y1-.015,front,back,stone);
      batchStaticBoxes(g);
    }
    for(let n=0;n<12;n++)hall(n);

    // 1 号片 18 秒有两道横跨后院的短顶，2 号片 53 秒能辨认东侧外挑廊。
    // 接入各层的高度和方向不清晰。两条接廊以真实上坡板对齐现有中排与转台。
    function link(t){
      const g=group(t.name+'接廊与后院入口'),r=linkW/2,sign=t.sign;
      const edge=t.link-sign*r,near=t.link+sign*r;
      const startDeck=R.middleZ+R.middleDepth/2;
      const a=Math.min(edge,t.gate),b=Math.max(edge,t.gate);
      const lid=5.05+2*SENIOR_SCHOOL.floorH;
      function sweep(name,x0,y0,z0,x1,y1,z1,w,thick,m,offset=0){
        const s=campusBox(g,name,(x0+x1)/2,(y0+y1-thick)/2+offset,(z0+z1)/2,w,thick,z1-z0,m);
        s.updateMatrix();
        s.matrix.elements[8]=(x1-x0)/(z1-z0);s.matrix.elements[9]=(y1-y0)/(z1-z0);
        s.matrixAutoUpdate=false;return s;
      }
      function parapet(x0,y0,z0,x1,y1,z1){
        for(const [name,w,low,h,m] of [['接廊栏板',.138,0,.822,plaster],['接廊白石压顶',.184,.819,.076,white]]){
          const part=sweep(name,x0,y0,z0,x1,y1,z1,w,h,m,low+h);
          part.userData.noSupport=true;
        }
        const top=1.077;
        campusBeam(g,'接廊上扶手',[x0,y0+top,z0],[x1,y1+top,z1],.053,metal).userData.noSupport=true;
        const posts=Math.ceil(Math.hypot(x1-x0,z1-z0)/1.25);
        for(let i=0;i<=posts;i++){
          const f=i/posts;
          campusBox(g,'接廊短栏柱',x0+(x1-x0)*f,y0+(y1-y0)*f+.98,z0+(z1-z0)*f,.04,.196,.04,metal).userData.noSupport=true;
        }
      }
      for(const s of [-1,1]){
        const x=t.join+s*(r-.109);
        box(g,'后院桥头白色方柱',x-.113,x+.113,half(0),lid-.18,zKnee-.114,zKnee+.114,white);
      }
      for(const z of [zEnd+.13,zWall-.12]){
        const x=edge+sign*.112;
        box(g,'转台接廊角柱',x-.111,x+.111,0,t.sign===1?21.6:lid-.18,z-.11,z+.11,white);
      }
      for(let i=0;i<3;i++){
        const h=half(i),base=i?5.05+(i-1)*SENIOR_SCHOOL.floorH:h;
        const z0=i?zEnd:42.80;
        const slab=box(g,'双塔侧门到达平台',a,b,h-.194,h,z0,zWall,stone);
        slab.userData.towerLink={id:t.id,level:i+1};
        parapet(edge+sign*.086,h,z0,edge+sign*.086,h,zWall);
        // 后侧栏板与塔侧墙相接，侧门一段连续留空。
        for(const [name,h0,h1,d,m] of [['转角栏板',0,.837,.147,plaster],['转角白色压顶',.837,.908,.18,white]]){
          box(g,name,a,b,h+h0,h+h1,zWall-.09-d/2,zWall-.09+d/2,m).userData.noSupport=true;
        }
        campusBeam(g,'转角扶手',[a,h+1.077,zWall-.09],[b,h+1.077,zWall-.09],.053,metal).userData.noSupport=true;
        campusBox(g,'转角短栏柱',(a+b)/2,h+.98,zWall-.09,.048,.19,.048,metal).userData.noSupport=true;
        parapet(t.gate-sign*.085,h,z0,t.gate-sign*.085,h,face);
        panel(g,'塔门前地面镶条',t.gate-sign*.241,h+.002,halfZ,.056,.003,doorW+.02,gray);
        if(!i){
          box(g,'双塔院门下承台',a,b,-.04,h-.194,z0,zWall,white);
          links.push({tower:t.id,level:1,from:[t.link,h,42.31],to:[t.link,h,halfZ]});
          continue;
        }
        const zBase=i===1?startDeck:R.middleUpperBack+1.755;
        const line=[t.join,base,zKnee,t.link,h,zEnd];
        box(g,'中排接廊直板',t.join-r,t.join+r,base-.194,base,zBase,zKnee,stone);
        const ramp=sweep('双塔接廊斜板',...line,linkW,.194,stone);
        ramp.userData.towerRamp={id:t.id,level:i+1};
        links.push({tower:t.id,level:i+1,from:[t.join,base,31.66],
          knee:[t.join,base,zKnee],end:[t.link,h,zEnd],to:[t.link,h,halfZ]});
        for(const s of [-1,1]){
          const d=s*(r-.085);
          parapet(t.join+d,base,zJoin,t.join+d,base,zKnee);
          parapet(t.join+d,base,zKnee,t.link+d,h,zEnd);
          sweep('接廊外侧白色边梁',t.join+d,base,zKnee,t.link+d,h,zEnd,.17,.263,white,-.066);
          if(s===sign)box(g,'接廊小转角栏板',Math.min(near,t.gate)-.056,Math.max(near,t.gate)+.056,h,h+.88,zEnd-.076,zEnd+.076,white);
          sweep('接廊两边灰石收口',t.join+d*.807,base,zKnee,t.link+d*.807,h,zEnd,.047,.003,gray,.003).userData.noCollision=true;
        }
        const next=i===1?half(2):lid;
        light(g,t.link,next-.194,halfZ,true);
        light(g,t.join,(i===1?5.05+SENIOR_SCHOOL.floorH:lid)-.194,34.32,true);
      }
      box(g,'短廊靠中排顶盖',t.join-r-.04,t.join+r+.04,lid-.194,lid,zJoin+.077,zKnee,weather);
      sweep('短廊跨院平顶',t.join,lid,zKnee,t.link,lid,zEnd,linkW+.08,.194,weather);
      box(g,'双塔入门顶盖',a,b,lid-.194,lid,zEnd,zWall,weather);
      // 东塔旁的低层挑廊在 2 号片可见白色水平带和红角柱。上半段只交代板边。
      if(t.sign===1){
        const x=t.gate-4.04,nearZ=43.35;
        box(g,'东塔廊端红色角柱',x,x+.38,0,21.60,nearZ,nearZ+.32,rose);
        box(g,'东塔廊端内柱',x,x+.30,0,21.60,front-.32,front,trim);
        for(const top of [lid,15.04,18.32,21.60]){
          const high=top===21.60;
          const shelves=top===lid?[[x,a,nearZ,front],[a,b,nearZ,zEnd],[a,b,zWall,front]]:[[x,b,nearZ,front]];
          for(const [xl,xr,za,zb] of shelves)
            box(g,'东塔廊口外挑板',xl,xr,top-.194,top,za,zb,high?weather:stone);
          box(g,'东塔廊沿浅色栏板',x+.38,b,top,top+(high?.52:.902),nearZ,nearZ+.164,white);
          box(g,'东塔廊口短边栏板',x,x+.176,top,top+(high?.52:.902),nearZ+.32,front,white);
        }
      }
      batchStaticBoxes(g);
    }
    for(const t of towers)link(t);
  }
  return {towers,starts,views,doors,windows,landings,flights,walkways,links,
    outer,inside,front,back,face,turn,full,lane,width,fullZ,halfZ,doorW,doorH,linkW,floor,half,gaps,build};
})();
