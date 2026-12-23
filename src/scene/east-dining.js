/* 高二首层三个就餐厅各有不同的边界。高层的教室构造不参与本层。 */
const eastDining=(()=>{
  const rooms=[],shoreEntry={};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const lerp=THREE.MathUtils.lerp;
  const lake=(x,z)=>{const [a,b]=eastCourtPlanPoint(x,z);return V(a,0,b);};
  function section(id,name){
    const batch=diningKit.section(scene,'高二首层食堂 · '+name);
    batch.group.userData.use='dining';
    return Object.assign(batch,{id,bays:0});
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
  function cell(batch,floor,clearH,map,opts={}){
    const W=map(0,0).distanceTo(map(1,0));
    const D=map(.5,0).distanceTo(map(.5,1));
    const point=(s,y,d)=>map(s/W,d/D).setY(floor+y);
    const room=diningKit.room(batch,point,W,D,clearH,rooms.length+1,opts.curved);
    const {facade}=room;
    diningHall.structure(room,batch.id,batch.bays);
    const openings=opts.slots?opts.slots(W):standardSlots(W,{single:W<6.3,...opts});
      // 门洞往窗间方向放宽，保持外侧原有柱脚与门口轴线可达。
      for(const [i,o]of openings.entries()){
        if(!o.door)continue;
        const step=opts.lakeside?.49:Math.min(.86,W*.075);
        if(i===0){o.r+=step;openings[1].l=Math.max(openings[1].l,o.r+.16);}
        else{o.l-=step;openings[i-1].r=Math.min(openings[i-1].r,o.l-.16);}
      }
    facade(true,openings,opts);
    facade(false,rearSlots(W,opts.rearCount||Math.max(1,Math.round(W/3.91))),{head:2.82,sill:.905,transom:.42});
    const {plan,spec}=diningHall.build(room,batch.id,batch.bays,opts.bankWall);
    rooms.push({...room,id:batch.id,index:batch.bays++,level:1,use:'dining',dining:spec,plan});
  }

  const y=EAST_SCHOOL.baseY+.02,eHead=2.956;
  const eastRow=(a,b,z0,z1)=>(t,d)=>lake(lerp(a,b,t),lerp(z0,z1,d));
  {
    const batch=section('north','北厅'),edges=[73.1,81.3,89.5,96.2,103.12];
    for(let i=0;i<4;i++){
      const a=edges[i],b=edges[i+1];
      cell(batch,y,3.36,eastRow(a,b,42.8,33.30),{
        slots:i===3?W=>[{l:.27,r:2.75},{l:3.01,r:5.32},
          {l:W-2.36,r:W-.41,door:true,right:true,open:true}]:undefined,
        first:lake(a,42.8).distanceTo(lake(a+.66,42.8)),head:eHead,rearCount:3});
    }
    batch.finish();
  }
  {
    const batch=section('south','南厅');
    cell(batch,y,3.36,eastRow(eastMarked.head.west,69.26,77.20,86.70),{head:eHead});
    const edges=[71.8,78,85.9,88.1,96.2];
    for(let i=0;i<edges.length-1;i++){
      const a=edges[i],b=edges[i+1],lakeside=i===1||i===3;
      if(i===2){
        // 两段湖岸窗之间是可通行的侧跨，去掉旧小教室的门扇及班牌。
        const length=lake(a,77.2).distanceTo(lake(b,77.2));
        const side=diningKit.room(batch,(s,v,d)=>lake(lerp(a,b,s/length),77.2+d/.8).setY(y+v),
          length,7.60,3.36,17,true);
        side.box('masonry',length*.5,3.08,0,length,.56,.24,0xebe7dc);
        side.facade(false,rearSlots(side.W,1));
        side.box('slate',length/2,.004,3.8,length,.008,7.6,0x717273);
        continue;
      }
      const face=lakeside?73.9:77.2,options={curved:b>87,head:eHead,rearCount:3};
      if(lakeside){
        // 连续长窗之间保留原墙垛，门设在两段窗的内端。
        options.sill=.78;options.lakeside=true;
        options.slots=W=>{
          const slots=[];
          for(let k=0;k<4;k++){
            const isDoor=k===(i===1?3:0);
            const x=W*k/4;
            if(isDoor){
              // 空出首层柱脚，不能把门开在沿湖白柱后。
              // 保持南岸原钢柱与三角撑。弯墙卷闸靠窗侧移开柱脚，留足通行宽度。
              const d=x+(i===1?W/4-2.12:2.32);
              slots.push({door:true,l:d,r:d+1.05,open:true,right:i===1});
            }else slots.push({l:x+.115,r:x+W/4-.115});
          }
          return slots;
        };
      }else{
        // 首层西侧跨过平面变换的折点 x=76。门心沿原墙的参数插值，
        // 不能用变形后两个端点之间的距离代替原分段坐标。
        options.last=lake(a,face).distanceTo(lake(b,face))*(76.56-a)/(b-a);
        options.wideAisle=true;
        options.endAisle=2.36;
      }
      if(i===3){
        // 原有临水窗带、洗碗池和门心不动。后面转入折角楼梯旁的就餐区。
        const map=eastRow(a,b,face,86.70),w=map(0,0).distanceTo(map(1,0)),d=map(.5,0).distanceTo(map(.5,1));
        const shore=diningKit.room(batch,(s,v,r)=>map(s/w,r/d).setY(y+v),w,d,3.36,18,true);
        const slots=options.slots(w);
        slots[0].r+=.49;slots[1].l=Math.max(slots[1].l,slots[0].r+.16);
        shore.facade(true,slots,options);
        const {l,r}=shore.doors[0],u=(l+r)*.5;
        shoreEntry.point=(offset,z)=>shore.point(u+offset,0,z);
        shoreEntry.width=r-l;
        diningHall.starts['dining-shore']=[shoreEntry.point(0,-.85),shoreEntry.point(0,1.65)];
        cell(batch,y,3.36,eastRow(eastMarked.head.beyond,eastMarked.head.classEnd,77.20,86.70),
          {head:eHead,curved:true,bankWall:shore,rearCount:3,
            slots:w=>[{l:.18,r:3.03},{l:3.28,r:w-3.21},{l:w-2.81,r:w-.24,door:true,open:true}]});
        continue;
      }
      cell(batch,y,3.36,eastRow(a,b,face,86.70),options);
    }
    batch.finish();
  }
  {
    const batch=section('round','东厅');
  const eastEnd=z=>116.1+5.7*Math.sqrt(Math.max(0,1-((z-69.2)/17.6)**2));
    const edges=[51.6,64.6,77.2];
    for(let i=0;i<2;i++){
      const a=edges[i],b=edges[i+1];
      const outer=z=>eastEnd(z)-.08;
      const start=105.35;
      const options={head:eHead,curved:true,single:true,rearCount:2,first:1.135};
      cell(batch,y,3.36,(t,d)=>{
        const z=lerp(a,b,t);return lake(start,z).lerp(lake(outer(z),z),d);
      },options);
    }
    // 最南端入口朝向梯旁的走廊，避免面向上一间的隔墙。
    cell(batch,y,3.36,(t,d)=>{
      const z=lerp(77.20,86.70,t);return lake(103.62,z).lerp(lake(eastEnd(z)-.08,z),d);
    },{head:eHead,curved:true,rearCount:2,first:1.38,last:5.80});
    batch.finish();
  }
  return {rooms,starts:diningHall.starts,shoreEntry};
})();
