/* 高二、高三楼梯。每跑由起点、半层平台的板边和实际楼层标高确定。
 * 单一梯段记录同时供楼梯网格、步行起点及连续上下楼检查使用。
 */
const schoolStairs=(()=>{
  const flights=[];
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function surface(hex,hint,emission=0x383730){
    const m=new THREE.MeshLambertMaterial({color:hex,emissive:emission,emissiveIntensity:.34});
    m.userData.campusSurfaceHint=hint;return m;
  }
  const stone=surface(0xb5b3ab,'concrete'),white=surface(0xebeae3,'paint');
  const steel=surface(0xa2aba8,'paint'),edge=surface(0x5f5d58,'paint');
  const polished=new THREE.MeshPhongMaterial({color:0xc9cece,specular:0x889294,shininess:73});
  const cap=surface(0x8a8f87,'paint'),ash=surface(0x827d77,'concrete');
  const panel=surface(0xbabbb7,'tile'),joint=surface(0x716e67,'paint');
  const amber=surface(0xb5885b,'concrete'),bronze=surface(0x79533e,'paint');
  function placement(space,p){
    const [x,y,z]=p;
    if(space==='senior')return seniorWorldPoint(x,y,z);
    if(space==='round')return eastWorldPoint(x,y,z);
    if(space==='vent')return eastWorldPoint(73.1+(x-73.1)*(73.1-EAST_SCHOOL.towerWest)/6.1,y,z);
    if(space==='east'){
      const q=eastCourtPlanPoint(x,z);return V(q[0],y,q[1]);
    }
    return V(x,y,z);
  }
  function rail(group,name,A,B,{post=1,spacing=.16,height=1.035,width=.054,top=steel}={}){
    const a=V(...A),b=V(...B),span=Math.hypot(b.x-a.x,b.z-a.z);
    const intervals=Math.max(1,Math.ceil(span/post));
    const divisions=intervals*Math.ceil(span/intervals/spacing);
    for(const y of [.101,height-.121,height]){
      const path=[a,b].map(v=>[v.x,v.y+y,v.z]);
      campusBeam(group,name+'横杆',...path,y===height?width:.028,y===height?top:steel).userData.noSupport=true;
    }
    for(let i=0;i<=divisions;i++){
      const p=a.clone().lerp(b,i/divisions),main=i%(divisions/intervals)===0;
      const d=main?.049:.021,h=main?height:height-.218;
      campusBox(group,name+'竖杆',p.x,p.y+height*.5,p.z,d,h,d,steel).userData.noSupport=true;
      if(main)campusBox(group,name+'连接底座',p.x,p.y+.022,p.z,.087,.044,.087,cap).userData.noSupport=true;
    }
  }
  function flight(group,config){
    const {id,floor=1,lane=0,space='senior',start,end,name,width,count,kind,
      outer=[],solidBase,style='inside',railSides=[-1,1],parapet=0,spine=false}=config;
    const a=V(...start),b=V(...end),delta=b.clone().sub(a);
    const run=Math.hypot(delta.x,delta.z),rise=delta.y/count,tread=run/count;
    const yaw=Math.atan2(delta.x,delta.z);
    if(!(rise>0&&tread>0&&width>0))throw Error('无效梯段 '+id);
    const side=V(Math.cos(yaw),0,-Math.sin(yaw)),section=(u,x=0)=>a.clone().lerp(b,u).addScaledVector(side,x);
    const shape=(label,p,w,h,d,m)=>{
      const part=campusBox(group,label,p.x,p.y,p.z,w,h,d,m);
      part.rotation.y=yaw;return part;
    };
    const addY=(p,h)=>p.clone().setY(p.y+h);
    const exterior=style==='entry',senior=space==='senior';
    const trim=config.finish;
    const topColor=trim?.top||(exterior?amber:stone);
    const info={id,floor,lane,space,start,end,count,width,name,outer,parapet};
    // 后综合楼采用自己的标高表和路线记录，同样生成逐级踏面、斜板和可碰撞扶手。
    (config.registry||flights).push(info);
    for(let i=0;i<count;i++){
      const topY=a.y+(i+1)*rise,p=section((i+.5)/count);
      const h=solidBase===undefined?rise+.074:topY-solidBase;
      const step=shape(name,p.setY(topY-h/2),width,h,tread+.002,topColor);
      const data={floor,lane,index:i+1,topY};
      step.userData.flightTread={id,...data};
      if(kind)step.userData[kind]=kind==='courtStair'?{...data,flight:lane}:data;
      // 前缘与立面压在真踏步上，侧视可见板厚。细条不改变人物落脚高度。
      const lip=section((i+.14)/count).setY(topY+.0018);
      const band=shape('水磨石踏步防滑条',lip,width-.052,.003,.032,trim?.nose||(exterior?bronze:edge));
      band.userData.noCollision=true;
      const riser=section(i/count).setY(topY-rise*.54);
      shape('楼梯踢面',riser,width-.034,rise*.9,.009,trim?.face||(exterior?bronze:ash)).userData.noCollision=true;
    }
    // 只剪切沿坡一轴，两个端面保持铅垂，落在转台板边。旋转厚长方体会穿过平台。
    function rake(label,x,w,lo,hi,mat){
      const o=shape(label,addY(section(.5,x),(lo+hi)/2),w,hi-lo,run,mat);
      o.updateMatrix();o.matrix.elements[9]=delta.y/run;o.matrixAutoUpdate=false;
      return o;
    }
    if(solidBase===undefined){
      const underside=rake('连续白色钢筋混凝土梯底',0,width+.006,-rise-.094,-.029,white);
      // 较陡的梯段由踏面承重，斜板仍参与碰头、靠边和梯下碰撞。
      if(config.treadsOnly)underside.userData.noSupport=true;
    }
    // 贴墙的一侧沿坡嵌一条同向的瓷面墙裙。长墙的斜拼缝留在墙裙背面，
    // 避免持续侧推时胶囊顺拼缝滑向下一级。墙裙只挡侧面，不承重。
    if(config.wallSkirt){
      rake('中轴梯贴墙裙板',-width/2+.005,.131,-.152,.779,config.wallSkirt).userData.noSupport=true;
    }
    for(const sign of railSides){
      const flank=outer.includes(sign),x=sign*(width/2-.042);
      const beam=(offset,thickness,material,title)=>{
        const pts=[0,1].map(t=>addY(section(t,x),offset).toArray());
        campusBeam(group,title,...pts,thickness,material).userData.noSupport=true;
      };
      const wall=flank?(parapet||(exterior?.86:.234)):0;
      if(flank){
        const w=parapet?.145:.119;
        const m=rake(parapet?'梯段连续斜栏板':'楼梯斜侧瓷砖挡板',x,w,-.086,wall-.04,trim?.side||(parapet?panel:white));
        if(parapet)m.userData.stairPanel={id,floor,lane};
        const coping=rake('楼梯侧边压顶',x,w+.035,wall-.043,wall+.006,exterior?cap:white);
        // 斜栏板自身参加碰撞，只有下部矮挡板与横杆之间的细栅需要补足间隙。
        if(parapet||config.closedGuard){
          m.userData.noSupport=coping.userData.noSupport=true;
          if(!parapet)coping.userData.guardFill=.895+rise*.5-(wall+.006);
        }
        if(parapet){
          rake('梯段斜栏板内侧踢脚',x-sign*(w/2+.005),.012,.04,.211,ash);
          rake('白压顶下缘滴水线',x+sign*(w/2+.004),.011,wall-.068,wall-.044,joint);
        }
      }
      if(solidBase===undefined)
        rake('梯段两侧封边梁',sign*(width/2-.047),.105,-rise-.118,.012,white);
      // 有整幅磨石扶手的实心栏板，在同一斜率上做压顶，不另叠管扶手。
      if(config.solidCoping&&parapet){
        rake('主梯磨石斜压顶',x,.198,parapet-.003,1.016+rise*.5,config.solidCoping).userData.noSupport=true;
        continue;
      }
      if(config.polished){
        const tube=new THREE.Mesh(new THREE.CylinderGeometry(.031,.031,delta.length(),12),polished);
        tube.name='临湖斜梯不锈钢圆扶手';
        tube.quaternion.setFromUnitVectors(V(0,1,0),delta.clone().normalize());
        tube.position.copy(addY(section(.5,x),1.016+rise*.5));
        tube.userData.noSupport=true;group.add(tube);
      }else beam(1.016+rise*.5,.058,senior?cap:steel,'楼梯上扶手');
      for(const t of [0,1]){
        const v=section(t,x);
        const base=wall||(t===0?rise:0);
        const length=1.016+rise*.5-base;
        shape('梯段端部扶手立柱',addY(v,base+length/2),.056,length,.056,steel);
        shape('端柱不锈钢脚座',addY(v,base+.023),.084,.046,.084,cap).userData.noSupport=true;
        shape('扶手转角封头',addY(v,1.016+rise*.5),.064,.061,.065,senior?cap:steel);
      }
      // 梯井隔墙一侧是安装在墙上的斜扶手，支座在墙面与横杆之间。
      if(spine&&!flank){
        for(const t of [.08,.34,.66,.92]){
          const p=addY(section(t,x),.935+rise*.5);
          const q=p.clone().addScaledVector(side,.067*sign);
          campusBeam(group,'墙侧扶手水平支座',p.toArray(),q.toArray(),.032,cap).userData.noSupport=true;
          shape('墙侧扶手托架',addY(p,.039),.033,.09,.033,cap).userData.noSupport=true;
        }
        continue;
      }
      if(!exterior&&!(flank&&parapet)){
        beam(.895+rise*.5,.032,steel,'楼梯扶手下横档');
        if(!flank)beam(.15+rise*.5,.031,steel,'楼梯扶手下弦');
      }
      const closed=exterior||parapet&&flank,parts=closed?count:count*2;
      for(let i=0;i<parts;i++){
        const t=(i+.5)/parts,j=Math.floor(t*count),u=section(t,x);
        const primary=(i+1)%(closed?3:5)===0&&i<parts-2;
        if(closed&&!primary)continue;
        const base=flank?u.y+wall:a.y+(j+1)*rise-.004;
        const top=u.y+(primary?1.016:.895)+rise*.5;
        const size=primary?.044:.022;
        shape(primary?'楼梯扶手立柱':'楼梯栏杆细分格',u.clone().setY((base+top)*.5),size,top-base,size,steel);
        if(primary)shape('斜扶手柱脚套筒',u.clone().setY(base+.034),.072,.069,.072,cap).userData.noSupport=true;
      }
    }
    return info;
  }
  // 将两跑的内侧扶手绕到同一平台，回折处栏杆不挡住转身。
  function returnRail(group,name,a,b,y,rise){
    const h=y+1.016+rise/2;
    const span=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.ceil(span/.145));
    for(const d of [0,-.121,-.846])
      campusBeam(group,name,[a[0],h+d,a[1]],[b[0],h+d,b[1]],d===0?.059:.033,d===0?cap:steel).userData.noSupport=true;
    for(let i=1;i<n;i++){
      const t=i/n;
      campusBox(group,name+'中柱',a[0]+(b[0]-a[0])*t,h-.484,a[1]+(b[1]-a[1])*t,.026,.725,.026,steel).userData.noSupport=true;
    }
  }
  function point(f,t,offset=0){
    const p=V(...f.start).lerp(V(...f.end),t);
    const a=f.start,b=f.end,yaw=Math.atan2(b[0]-a[0],b[2]-a[2]);
    return placement(f.space,[p.x+offset*Math.cos(yaw),p.y,p.z-offset*Math.sin(yaw)]);
  }
  // 成对手绘箭头有轻微夹角。按共同中线微调，整组平台、栏杆、碰撞和步行落点一起变换。
  // 横向不缩放，不移动层高，不在接缝产生倾斜高坎。
  function align(group,id,axis,pivot,slope){
    const M=new THREE.Matrix4(),cross=axis===0?2:0;
    M.elements[axis*4+cross]=slope;
    M.elements[12+cross]=-pivot*slope;
    group.matrix.copy(M);group.matrixAutoUpdate=false;
    for(const f of flights.filter(item=>item.id===id)){
      for(const p of [f.start,f.end])p[cross]+=(p[axis]-pivot)*slope;
    }
  }
  return {flight,flights,point,rail,returnRail,placement,stone,white,steel,cap,align};
})();

// 正门侧主梯只占西花带靠第二排的一角，先确定退边，再排灌木、修剪临梯枝梢。
function seniorStairBed(C){
  const cutX=C.stairX0-.71,cutZ=9.20;
  const outside=(x,z,r)=>x>C.bridgeX1||x+r<=cutX+.18||z+r<=cutZ+.18;
  function trimBranches(tree){
    const x=tree.position.x;
    if(x>=C.stairX0||x<=C.stairX0-4.2)return;
    tree.updateMatrix();
    const inv=tree.matrix.clone().invert(),pos=tree.geometry.attributes.position;
    const q=new THREE.Vector3(),edge=C.stairX0-.5;
    let trim=null;
    for(let k=0;k<pos.count;k++){
      q.fromBufferAttribute(pos,k).applyMatrix4(tree.matrix);
      if(q.z<cutZ+.26||q.x<edge)continue;
      if(!trim)trim=tree.geometry.clone();
      q.x=edge+.242*Math.tanh((q.x-edge)/.242);
      q.applyMatrix4(inv);trim.attributes.position.setXYZ(k,q.x,q.y,q.z);
    }
    if(trim){trim.computeVertexNormals();trim.computeBoundingSphere();tree.geometry=trim;}
  }
  return {cutX,cutZ,outside,trimBranches};
}
