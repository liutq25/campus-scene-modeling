/* 临廊教室。开窗与门的组合参照 1.mp4 00:50、高二照片 14/20/21 和
 * 3.mp4 00:08–16。高三和高二一层另按院内证据布置，未拍全的室内按当地墙距推演。
 * 所有测点和步行起点与网格用同一变换，不把照片当作窗后背景。
 */
function seniorFrontBays(){
  return [-40.5,-31.95,-23.4,-12.6,-4,4.7,13.40,18.5,28.35,38.45,50];
}
function seniorReadingSeats(){
  const edges=seniorFrontBays(),centers=[];
  for(let i=3;i<edges.length-1;i++){
    if(i===6)continue; // 办公室门前已有书桌
    const a=edges[i],b=edges[i+1];
    for(const k of [.328,.672]){
      const x=a+(b-a)*k;
      if(x>=-6&&x<41)centers.push(x);
    }
  }
  return centers;
}

const classroomLayout=(()=>{
  const rooms=[],starts={},wings={};
  // 既有开间的装饰种子独立于增删的食堂分区，避免调整天台后连带打乱其他楼的桌架与帘布。
  let preservedSlotOffset=0;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const lerp=THREE.MathUtils.lerp;
  const fractions=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));
  const frontPoint=(x,d)=>juniorWorldPoint(x,0,JUNIOR_SCHOOL.wallZ-d);
  const senior=(x,z)=>seniorWorldPoint(x,0,z);
  const lake=(x,z)=>{const [a,b]=eastCourtPlanPoint(x,z);return V(a,0,b);};
  function wing(id,name){
    const group=new THREE.Group();group.name=name;scene.add(group);
    const stats={floors:0,bays:0,rooms:0,physicalWindowOpenings:true,physicalDoorOpenings:true,doorsOpenInward:true};
    group.userData.classroomRebuild=stats;
    return wings[id]={id,group,stats};
  }
  function section(wing,level){
    wing.stats.floors=Math.max(wing.stats.floors,level);
    const dining=level===1&&['north','south','round','shore'].includes(wing.id);
    const name=dining?'高二首层食堂 · '+({north:'北厅',south:'南厅',round:'弧形东厅',shore:'沿湖窗带'})[wing.id]
      :wing.group.name+' · '+level+' 层';
    const batch=classroomKit.section(wing.group,name);
    if(dining){
      // 首层在清单、运行时和导出网格上都区分餐厅与楼上教室。
      batch.group.userData.use='dining';
      const complete=batch.finish;
      batch.finish=()=>{
        complete();
        for(const o of batch.group.children){
          o.name=o.name.replace('教室家具','餐桌').replace('教室','食堂').replace('到顶隔墙','外侧墙和承重柱').replace('与教具','及踢脚');
          if(o.userData.classroomPart)o.userData.diningPart=o.userData.classroomPart;
        }
      };
    }
    return Object.assign(batch,{wing,level,bays:0});
  }
  function standardSlots(W,{first,last,single=false,windowCount=2,doorWidth=1.02,reverse=false}={}){
    const w=Math.min(doorWidth,W*.205);
    const a=first??(.25+w/2),b=last??(W-.25-w/2);
    const slots=[];
    if(!reverse||!single)slots.push({door:true,l:a-w/2,r:a+w/2,open:true});
    const start=single&&reverse?.24:a+w/2+.26;
    const end=single&&!reverse?W-.24:b-w/2-.26;
    const n=end-start<2.4?1:windowCount;
    const gap=n===1?0:Math.min(.54,(end-start)*.085);
    const win=(end-start-gap*(n-1))/n;
    for(let i=0;i<n;i++){
      const l=start+i*(win+gap);slots.push({l,r:l+win});
    }
    if(!single||reverse)slots.push({door:true,l:b-w/2,r:b+w/2,open:true,right:true});
    return slots;
  }
  function rearSlots(W,count){
    const pitch=W/count;
    return Array.from({length:count},(_,i)=>({l:(i+.14)*pitch,r:(i+.86)*pitch}));
  }
  function furniture(room,options){
    const {point,box,W,D,H,seed,section}=room;
    const paint=0xe3e1d5,trim=0xc2c6bc,oak=0xab7546;
    // 两端留门道。长边第一道隔墙装黑板，在廊下斜看时可同时看到讲台、桌列和远窗。
    const centerD=D*.5,boardWidth=Math.min(D-1.24,4.38),boardY=1.685;
    box('frame',.126,boardY,centerD,.082,1.41,boardWidth+.105,trim);
    box('board',.179,boardY,centerD,.047,1.326,boardWidth,0x244d42);
    for(const k of [-1,1])box('frame',.207,boardY,centerD+k*boardWidth*.304,.024,1.34,.029,trim);
    box('trim',.229,.98,centerD,.151,.042,boardWidth+.12,trim);
    box('trim',.245,1.035,centerD-.37,.074,.077,.166,0x3b403e);
    for(let i=0;i<3;i++)box('trim',.239+i*.012,1.008,centerD+.13*i,.009,.012,.073,0xf7f2e4);
    // 上下两根照明吊杆和黑板灯。
    for(const k of [-1,1])box('trim',.61,H-.18,centerD+k*.75,.019,.36,.021,trim);
    box('trim',.61,H-.36,centerD,.15,.09,2.08,paint);
    box('light',.568,H-.41,centerD,.086,.032,1.97,0xfffae7);
    const lectern=Math.min(1.54,D*.29),teacherX=W>5.5?1.18:.95;
    const normal=point(teacherX,0,centerD+.1).sub(point(teacherX,0,centerD));
    section.shade.patch(point(teacherX,0,centerD),Math.atan2(normal.x,normal.z),.475,.5*lectern+.24,.58);
    box('wood',teacherX,.456,centerD,.48,.882,lectern-.09,oak);
    box('trim',teacherX,.065,centerD,.51,.117,lectern-.035,0x745339);
    box('wood',teacherX,.923,centerD,.66,.071,lectern+.034,0xc58b50);
    box('trim',teacherX+.25,.521,centerD,.023,.53,lectern-.272,0xbc864f);
    box('trim',teacherX,.984,centerD-.17,.29,.051,.371,0xf2eddf);
    box('trim',teacherX,1.015,centerD-.17,.291,.011,.373,0x497489);
    const usable=D-(options.wideAisle?3.16:2.48);
    const columns=Math.min(6,Math.max(1,Math.floor((usable+.4)/1.62)));
    let rows=Math.max(1,Math.min(8,1+Math.floor((W-3.64)/1.04)));
    const first=Math.min(2.38,W*.53),last=W-(options.endAisle||1.32);
    const pitch=columns===1?0:(usable-1.218)/(columns-1);
    // 回折楼收窄，按各列首末两张桌的实际间距排座，不能简单套用临廊一侧的总宽。
    function rowClearance(count){
      let gap=Infinity;
      for(let i=0;i<columns;i++){
        const z=centerD+(i-(columns-1)/2)*pitch;
        let prev=point(first,0,z);
        for(let j=1;j<count;j++){
          const p=point(lerp(first,last,j/(count-1)),0,z);
          gap=Math.min(gap,p.distanceTo(prev));
          prev=p;
        }
      }
      return gap;
    }
    while(rows>1&&rowClearance(rows)<1.025)rows--;
    const plan=[];
    for(let r=0;r<rows;r++){
      const u=rows>1?lerp(first,last,r/(rows-1)):W*.6;
      for(let c=0;c<columns;c++){
        const k=seed*29+c*41+r*31;
        const d=centerD+(c-(columns-1)/2)*pitch+.025*Math.sin(k);
        const p=point(u+.018*Math.cos(k),.002,d);
        const axis=point(u+.1,0,d).sub(point(u,0,d));
        const yaw=.02*Math.sin(k*4);
        section.addDesk(p,axis,(k+Math.floor(k/5))%4,yaw);
        plan.push([p.x,p.z,Math.atan2(axis.x,axis.z)+yaw]);
      }
    }
    // 远端隔墙上留公告板和低书架，白色墙面留出足够面积辨别相邻教室边界。
    const board=Math.min(3.25,D-.94);
    box('frame',W-.114,1.81,centerD,.041,1.256,board+.051,0xaea685);
    box('trim',W-.142,1.81,centerD,.023,1.19,board,seed%2?0x557577:0x957551);
    for(let i=0;i<6;i++){
      const z=centerD+board*((i%3)-1)*.267,y=1.55+.505*Math.floor(i/3)+.03*Math.cos(i+seed);
      box('trim',W-.158,y,z,.013,.36,board*.185,[0xf6efda,0xc5dfe0,0xecd0b0][(seed+i)%3]);
      box('trim',W-.167,y+.10,z,.008,.029,board*.118,0x817b6d);
      for(let k=0;k<5;k++){
        const w=board*(.11+.014*((i+k+seed)%4));
        box('trim',W-.167,y+.042-.037*k,z+(board*.144-w)/2,.008,.008,w,0x948f80);
      }
    }
    for(const y of [.08,.421,.76])box('wood',W-.257,y,centerD,.345,.047,board,0xae845b);
    box('wood',W-.252,.032,centerD,.278,.064,board-.062,0x826442);
    for(let i=0;i<=4;i++)box('wood',W-.257,.421,centerD+board*(i/4-.5),.345,.702,.036,oak);
    for(let i=0;i<16;i++){
      const h=.164+.022*((seed+i)%5);
      const d=centerD+board*(Math.floor(i/4)/4-.469)+.083*(i%4);
      box('trim',W-.24,.446+h/2,d,.244,h,.079,[0x5a8083,0xcac8b8,0x835a36,0x97483f][i%4]);
    }
    for(const u of [.107,W-.107])box('trim',u,.07,D/2,.03,.143,D-.2,0x86867d);
    // 与窗轴垂直的下挂梁及灯管，天花底面来自实际上一层结构板。
    const beams=W>8.6?[W*.36,W*.72]:[W*.5];
    for(const u of beams)box('trim',u,H-.104,D/2,.225,.221,D-.18,paint);
    const bands=D>10?4:D>6?3:2;
    for(let i=0;i<bands;i++){
      const z=D*(i+.5)/bands;
      for(const q of (W>6?[.23,.82]:[.50])){
        const x=W*q;
        for(const dx of [-.486,.486])box('trim',x+dx,H-.132,z,.018,.264,.018,0x9a9e94);
        box('trim',x,H-.26,z,1.26,.075,.201,0xccd1c9);
        for(const dz of [-.053,.053])box('light',x,H-.304,z+dz,1.19,.035,.033,0xfff8de);
      }
    }
    return plan;
  }

  // 采用实长建立分间坐标。转折楼体的前后窗墙分别取样，中间楼板按两条边线内插。
  // 对南楼只在原始平面里内插，再做内湖变换，避免东端隔墙偏离板边。
  function cell(batch,floor,clearH,map,opts={}){
    const W=map(0,0).distanceTo(map(1,0));
    const shellDepth=map(.5,0).distanceTo(map(.5,1));
    const D=opts.photoFit?classroomPhotoFit.depth:shellDepth;
    const point=(s,y,d)=>map(s/W,d/shellDepth).setY(floor+y);
    const parts=opts.photoFit?classroomPhotoFit.section(batch):batch;
    const room=classroomKit.room(parts,point,W,D,clearH,rooms.length+1+preservedSlotOffset,opts.curved);
    const {box,facade}=room;
    // 每个半墙厚均落在本开间一侧，前后端插入窗台墙，隔墙不跨越相邻窗洞。
    const dining=batch.group.userData.use==='dining';
    if(dining)diningHall.structure(room,batch.wing.id,batch.bays);
    else for(const u of [.044,W-.044])box('plaster',u,clearH/2,shellDepth/2,.088,clearH+.014,shellDepth,0xe7e4da);
    if(opts.office){
      // 办公室门窗、书柜和地面由 3.mp4 近景单独生成。此处只续上背面的弧形外墙。
      facade(false,rearSlots(W,1));return;
    }
    if(dining)opts={...opts,bare:true,shutter:true};
    const openings=opts.slots?opts.slots(W):standardSlots(W,{single:W<6.3,...opts});
    if(dining){
      // 门洞往窗间方向放宽，保持外侧原有柱脚与门口轴线可达。
      for(const [i,o]of openings.entries()){
        if(!o.door)continue;
        const step=opts.lakeside?.49:Math.min(.86,W*.075);
        if(i===0){o.r+=step;openings[1].l=Math.max(openings[1].l,o.r+.16);}
        else{o.l-=step;openings[i-1].r=Math.min(openings[i-1].r,o.l-.16);}
      }
    }
    // 内廊与用餐区共用一个大开间。首层保留真正的沿湖玻璃外墙，避免再套一层教室门窗。
    if(dining&&!opts.lakeside)diningHall.openFront(room,openings);
    else facade(true,openings,opts);
    const seniorRow=['front','middle'].includes(batch.wing.id);
    if(!opts.photoFit)facade(false,opts.blank?[]:rearSlots(W,opts.rearCount||Math.max(1,Math.round(W/3.91))),
      {head:Math.min(2.82,clearH-.33),sill:.905,transom:.42,bare:dining,...opts.rearOptions});
    const photoFit=opts.photoFit?classroomPhotoFit.build(room,shellDepth):null;
    if(photoFit)parts.finish();
    const hall=dining?diningHall.build(room,batch.wing.id,batch.bays,opts.bankWall):null;
    const study=seniorRow?seniorStudy.build(room,batch.wing.id):null;
    const plan=photoFit?.plan||hall?.plan||study?.plan||furniture(room,opts);
    const front=room.windows.filter(w=>w.front);
    const record={id:batch.wing.id,level:batch.level,index:batch.bays++,point,W,D,H:clearH,floor,
      windows:front,rear:room.windows.filter(w=>!w.front),doors:room.doors,pairs:photoFit||hall||study?0:plan.length,plan};
    if(hall){record.use='dining';record.dining=hall.spec;}
    if(study){record.seniorFit=study.spec;record.singles=plan.length;}
    if(photoFit){
      const {plan:_,...measurements}=photoFit;
      record.photoFit=measurements;
      record.singles=plan.length;
    }
    rooms.push(record);
    const st=batch.wing.stats;st.rooms++;st.bays=Math.max(st.bays,batch.bays);
    return record;
  }
  function position(name,room,windowIndex=0,setback=1.12,angle=.24){
    const {windows,point}=room,win=windows[windowIndex];
    const u=lerp(win.l,win.r,.393);
    const p=point(u,0,0),axis=point(u+.01,0,0).sub(p).normalize();
    const normal=V(-axis.z,0,axis.x);
    if(normal.dot(point(u,0,.5).sub(p))<0)normal.negate();
    const origin=p.clone().addScaledVector(normal,-setback).addScaledVector(axis,setback*angle);
    const aim=p.clone().addScaledVector(normal,3.8).addScaledVector(axis,-3.8*angle);
    starts[name]=[origin,aim];
    room.start=name;
  }

  // 高一。实拍可数二十跨外廊，西侧题字墙后的梯间单独保留。
  const J=JUNIOR_SCHOOL,junior=wing('junior','高一楼六层临廊教室');
  const jEdges=fractions(-26,J.x1,8);
  for(let f=0;f<J.floors;f++){
    const batch=section(junior,f+1);
    for(let i=0;i<jEdges.length-1;i++){
      const a=jEdges[i],b=jEdges[i+1];
      const room=cell(batch,J.base+f*J.floorH,J.floorH-.2,
        (t,d)=>frontPoint(lerp(a,b,t),(J.wallZ-J.backZ)*d),
        {head:2.94,sill:.915,oak:0x627367,rearCount:i%4===0?2:3,wideAisle:true});
      if(f===0&&i===1)position('class-junior',room,1,1.01,.24);
    }
    batch.finish();
  }

  // 高三。首层全架空。前楼外窗跟随实拍弧墙，中楼两面均临走廊。
  const S=SENIOR_SCHOOL,front=wing('front','高三前排临院教室'),middle=wing('middle','高三中排双面走廊教室');
  const frontBays=seniorFrontBays(),midBays=fractions(-49.5,48,10);
  function curve(x){
    const pts=SENIOR_FRONT_WALL.points;
    const t=THREE.MathUtils.clamp((x-S.westX)/(S.eastX-S.westX)*(pts.length-1),0,pts.length-1);
    const i=Math.min(pts.length-2,Math.floor(t));
    return lerp(pts[i][1],pts[i+1][1],t-i);
  }
  for(let f=0;f<S.floors-1;f++){
    const y=5.05+S.floorH*f,h=S.floorH-.2;
    const A=section(front,f+2),B=section(middle,f+2);
    for(let i=0;i<frontBays.length-1;i++){
      const a=frontBays[i],b=frontBays[i+1];
      const room=cell(A,y,h,(t,d)=>{
        const x=lerp(a,b,t);return senior(x,lerp(-1.8,curve(x)+.084,d));
      },{head:2.714,sill:seniorStudy.arrays.front.frontSill,curved:b>-4,transom:.406,office:i===6&&!f,
        frameColor:0xe2e6e4,curtain:0xb6b7a8,
        rearOptions:{sill:.872,head:2.806,transom:.458,cols:i===6?4:6,curtain:0xcebda9,frameColor:0xe0e3e0},
        blank:i===2,oak:0x6b786f,rearCount:i===6?1:2});
      if(!f&&i===5)position('class-senior',room,0,1.58,.325);
    }
    if(f>=3)preservedSlotOffset++; // 西端天台替换的原中排开间
    for(let i=f>=3?1:0;i<midBays.length-1;i++){
      const a=midBays[i],b=midBays[i+1];
      const room=cell(B,y,h,(t,d)=>senior(lerp(a,b,t),lerp(23.2,30.85,d)),
        {head:2.714,sill:seniorStudy.arrays.middle.frontSill,transom:.403,oak:0x745041,rearCount:i%3===1?3:2,
          frameColor:0xdde3e2,curtain:0x9caa94,
          rearOptions:{sill:.932,head:2.742,transom:.416,cols:4,frameColor:0xd1d8d9,curtain:0xb2b098}});
      if(f===1&&i===6)position('class-middle',room,1,1.135,.37);
    }
    // 东侧连接翼的边缘退入中排，不让中排最后一跨的桌椅扎进连接翼。
    const end=classroomKit.room(B,(s,v,d)=>senior(48+s/.9,23.2+d).setY(y+v),5.4,5.2,h,3);
    end.facade(true,rearSlots(5.4,2));
    end.box('plaster',5.325,h/2,2.6,.15,h,5.2,0xeae7db);
    seniorStudy.finish(A);seniorStudy.finish(B);
    A.finish();B.finish();
  }

  // 两组窗共用一间房。保留已有的门口落点，特别是北楼 81.96 和南楼 80.66。
  const E=EAST_SCHOOL,north=wing('north','高二北楼首层食堂及楼上教室');
  const south=wing('south','高二南楼首层食堂及楼上教室');
  const eastY=f=>E.baseY+.02+E.floorH*f;
  const eastRow=(a,b,z0,z1)=>(t,d)=>lake(lerp(a,b,t),lerp(z0,z1,d));
  const eHead=2.956;
  for(let f=0;f<E.floors;f++){
    // 靠山一跨在二、三层延伸到山墙，四、五层只退让单跑和侧通道。
    const last=f===0?103.12:(f<3?104.88:101.91);
    const batch=section(north,f+1),edges=[73.1,81.3,89.5,96.2,last];
    for(let i=0;i<edges.length-1;i++){
      const a=edges[i],b=edges[i+1];
      const room=cell(batch,eastY(f),3.36,eastRow(a,b,42.8,33.30),{
        photoFit:f===1&&i===1,endAisle:i===3&&f?1.965:undefined,
        // 旧林端折返梯取消后，首层延续餐厅，端部保留通往短桥下方的走道。
        slots:!f&&i===3?W=>[{l:.27,r:2.86},{l:3.12,r:5.86},
          {l:W-2.5,r:W-.41,door:true,right:true,open:true}]:i===0&&f===2?W=>[{l:3.54,r:5.98},{l:6.31,r:W-1.55},
          {door:true,l:W-1.29,r:W-.27,open:true,right:true}]:undefined,
        first:lake(a,42.8).distanceTo(lake(a+.66,42.8)),head:eHead,oak:0x765040,rearCount:3});
      if(i===3)preservedSlotOffset--; // 新增一跨不改变其余教室已有的家具序位
      if(f===1&&i===1)position('class-north',room,0,.99,.22);
    }
    batch.finish();
  }
  for(let f=0;f<E.southFloors;f++){
    const batch=section(south,f+1),y=eastY(f);
    cell(batch,y,3.36,eastRow(eastMarked.head.west,f?71.80:69.26,77.20,86.70),{head:eHead,oak:0x704131});
    // 首层窗房前伸到湖边，两个入口之间的南北通道留空。
    const edges=f?[71.8,80,88.2,96.2]:[71.8,78,85.9,88.1,96.2];
    for(let i=0;i<edges.length-1;i++){
      const beyond=f&&i===2;
      const a=beyond?eastMarked.head.beyond:edges[i],b=beyond?eastMarked.head.classEnd:edges[i+1],lakeside=!f&&(i===1||i===3);
      if(!f&&i===2){
        // 两段湖岸窗之间是可通行的侧跨，去掉旧小教室的门扇及班牌。
        const length=lake(a,77.2).distanceTo(lake(b,77.2));
        const side=classroomKit.room(batch,(s,v,d)=>lake(lerp(a,b,s/length),77.2+d/.8).setY(y+v),
          length,7.60,3.36,17,true);
        side.box('masonry',length*.5,3.08,0,length,.56,.24,0xebe7dc);
        side.facade(false,rearSlots(side.W,1),{bare:true});
        side.box('slate',length/2,.004,3.8,length,.008,7.6,0x717273);
        continue;
      }
      const face=lakeside?73.9:77.2,options={curved:b>87,head:eHead,oak:0x704131,rearCount:3};
      if(lakeside){
        // 连续长窗之间保留原墙垛，门设在两段窗的内端。
        options.sill=.78;options.bare=true;options.lakeside=true;
        options.slots=W=>{
          const slots=[];
          for(let k=0;k<4;k++){
            const isDoor=k===(i===1?3:0);
            const x=W*k/4;
            if(isDoor){
              // 空出首层柱脚，不能把门开在沿湖白柱后。
              const d=x+(i===1?W/4-2.12:1.48);
              slots.push({door:true,l:d,r:d+1.05,open:true,right:i===1});
            }else slots.push({l:x+.115,r:x+W/4-.115});
          }
          return slots;
        };
      }else if(!f){
        // 首层西侧跨过平面变换的折点 x=76。门心沿原墙的参数插值，
        // 不能用变形后两个端点之间的距离代替原分段坐标。
        options.last=lake(a,face).distanceTo(lake(b,face))*(76.56-a)/(b-a);
        options.wideAisle=true;
        options.endAisle=2.36;
      }
      else options.first=f===1&&i===2?1.845:lake(a,face).distanceTo(lake(a+.66,face));
      if(!f&&i===3){
        // 原有临水窗带、洗碗池和门心不动。后面转入折角楼梯旁的就餐区。
        const map=eastRow(a,b,face,86.70),w=map(0,0).distanceTo(map(1,0)),d=map(.5,0).distanceTo(map(.5,1));
        const shore=classroomKit.room(batch,(s,v,r)=>map(s/w,r/d).setY(y+v),w,d,3.36,18,true);
        const slots=options.slots(w);
        slots[0].r+=.49;slots[1].l=Math.max(slots[1].l,slots[0].r+.16);
        shore.facade(true,slots,{...options,shutter:true});
        cell(batch,y,3.36,eastRow(eastMarked.head.beyond,eastMarked.head.classEnd,77.20,86.70),
          {head:eHead,curved:true,bankWall:shore,rearCount:3,
            slots:w=>[{l:.18,r:3.03},{l:3.28,r:w-3.21},{l:w-2.81,r:w-.24,door:true,open:true}]});
        continue;
      }
      const room=cell(batch,y,3.36,eastRow(a,b,face,86.70),options);
      if(f===2&&i===1)position('class-south',room,0,.98,.29);
    }
    batch.finish();
  }


  // 高二临湖首层的铝窗是走廊外沿的一道独立窗，背后保留人行净宽。
  function ribbon(batch,a,b,inside,widthY,base,sill,n){
    const len=a.distanceTo(b),axis=b.clone().sub(a).normalize();
    const point=(x,y,z)=>a.clone().addScaledVector(axis,x).addScaledVector(inside,z).setY(base+y);
    const unit=classroomKit.room(batch,point,len,1,widthY,0);
    unit.facade(true,fractions(0,len,n).slice(0,n).map(x=>({l:x+.068,r:x+len/n-.068})),
      {head:widthY-.205,sill,bare:true,transom:.46});
  }
  const lakeBand=section(wing('shore','高二首层临湖独立窗带'),1);
  ribbon(lakeBand,lake(73.36,45.16),lake(100.62,45.16),V(0,0,-1),3.36,3.64,.61,9);
  // 首层移除内隔断后，沿校外一侧的墙线补齐端窗。折角只在真正的建筑外缘设置窗台。
  ribbon(lakeBand,lake(103.10,33.30),lake(105,33.30),V(0,0,1),3.36,3.64,.91,1);
  ribbon(lakeBand,lake(91.93,86.69),lake(88.08,86.69),V(0,0,-1),3.36,3.64,.91,1);
  ribbon(lakeBand,lake(103.64,86.69),lake(99.86,86.69),V(0,0,-1),3.36,3.64,.91,1);
  ribbon(lakeBand,lake(110.00,51.60),lake(116.13,51.60),V(0,0,1),3.36,3.62,.91,2);
  // 最东一段临水长窗保留，内侧留通往东厅的步道。
  ribbon(lakeBand,lake(96.2,73.9),lake(100.80,73.9),V(0,0,1),3.36,3.64,.78,2);
  const glassStart=lake(101.43,51.78),glassCorner=lake(97.56,65.95);
  const lakeAxis=glassCorner.clone().sub(glassStart).normalize();
  ribbon(lakeBand,glassStart,glassCorner,V(lakeAxis.z,0,-lakeAxis.x),3.14,3.64,.94,5);
  lakeBand.finish();

  // 东端有两道窗墙，斜墙与圆头教室之间保留从短桥向南的走廊。
  const turn=wing('terrace','高二二层露台教室'),round=wing('round','高二东端弧形首层食堂与楼上教室');
  const eastEnd=z=>116.1+5.7*Math.sqrt(Math.max(0,1-((z-69.2)/17.6)**2));
  for(let f=0;f<5;f++){
    const y=f?eastY(f)-.02:3.62;
    // 二楼窗边和座椅见露台照片。三至五楼同一开间通向短桥端折返梯。
    if(f===1){
      const batch=section(turn,f+1);
      const room=cell(batch,y,3.36,(t,d)=>{
        const z=lerp(58.35,70.56,t);
        return lake(lerp(103.76,101.31,t),z).lerp(lake(105.54,z),d);
      },{head:2.984,sill:1.056,curved:true,single:true,reverse:true,oak:0x5c3628,rearCount:2,
          slots:W=>standardSlots(W,{single:true,reverse:true,doorWidth:1.14,last:W-.90})});
      position('class-terrace',room,0,.928,.24);
      batch.finish();
    }else if(f>=2)preservedSlotOffset++;
    const batch=section(round,f+1);
    const edges=[51.6,f===1?64.5:64.6,77.2];
    for(let i=0;i<2;i++){
      const a=edges[i],b=edges[i+1];
      const outer=z=>eastEnd(z)-.08;
      const start=f===0?105.35:(f===1&&i===1?107.18:110.05);
      const options={head:eHead,curved:true,oak:0x694032,single:true,rearCount:2,first:1.135};
      if(f===1&&i===1){
        const from=lake(107.18,a).distanceTo(lake(107.18,70.05));
        options.slots=W=>[{l:.24,r:from-.94},{door:true,l:from-.776,r:from+.776,open:true},
          {l:from+.975,r:W-.226}];
      }
      cell(batch,y,3.36,(t,d)=>{
        const z=lerp(a,b,t);return lake(start,z).lerp(lake(outer(z),z),d);
      },options);
    }
    // 最后一间的入口朝向梯旁的走廊，避免面向上一间的隔墙。
    cell(batch,eastY(f),3.36,(t,d)=>{
      const z=lerp(77.20,86.70,t);return lake(103.62,z).lerp(lake(eastEnd(z)-.08,z),d);
    },{head:eHead,curved:true,rearCount:2,first:1.38,last:6.44});
    batch.finish();
  }

  // 竞赛楼有窗主体高于高二端低接段。沿用推估的间数，窗墙、隔墙与对应层板共用直边斜接线。
  const L=EAST_SENIOR_LINK,link=wing('link','高二高三折线连楼小教室');
  for(let f=0;f<L.floors;f++){
    const batch=section(link,f+1);
    for(let j=-1;j<2;j++){
      if(j===1&&f!==2)continue;
      const count=[2,4,1][j+1],floor=(j<0?L.lowBase:L.base)+f*L.floorH;
      const setback=L.gallery[j+1];
      for(let k=0;k<count;k++){
        const room=cell(batch,floor,L.floorH-L.slab,(t,d)=>
          L.cross(j,(k+t)/count,lerp(setback,.988,d)),
          {head:2.72,sill:.896,single:true,link:true,rearCount:2,first:j===0&&k===0?1.83:.81,oak:0x596d68});
        if(f===1&&j===0&&k===1)position('class-link',room,0,.954,.28);
      }
    }
    batch.finish();
    // 实拍中窗墙退在深廊内。仅压低临廊内表面的环境亮度，不覆盖玻璃、窗洞和外侧白砖。
    const lines=[-1,0,1].map(j=>new THREE.Line3(L.cross(j,0,L.gallery[j+1]),L.cross(j,1,L.gallery[j+1])));
    const p=V(0,0,0),q=V(0,0,0);
    for(const mesh of batch.group.children){
      if(!['masonry','frame','veneer'].includes(mesh.userData.classroomPart))continue;
      const {position,color}=mesh.geometry.attributes;
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).setY(0);
        if(lines.some(l=>l.closestPointToPoint(p,true,q).distanceToSquared(p)<.48))
          color.setXYZ(i,color.getX(i)*.5,color.getY(i)*.53,color.getZ(i)*.58);
      }
    }
  }
  classroomKit.releaseBlocks();
  return {rooms,starts,wings};
})();
