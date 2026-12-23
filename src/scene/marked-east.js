/* 图二的四个楼内梯位。端墙方孔梯沿用原踏面。其余三处在内湖折线变换完成后，
 * 直接按世界坐标开楼板洞，避免楼板和扶手在折角处受到不同的非线性挤压。
 * 方向取箭尾至箭尖的上行方向。宽、级数和转台与层高适配，非实测。 */
// 本版内湖先在最终场地坐标内生成，无额外的楼区父矩阵。
function eastWorldPoint(x,y,z){return new THREE.Vector3(x,y,z)}
const eastMarked=(()=>{
  const wells={},head={west:63.52,bend:88.2,beyond:91.92,classEnd:99.86};
  function create(parent,p,white,slab,blue){
    const {id,name,origin,angle,planks,storeys,stepCount,going,span,landing}=p;
    const straight=p.straight===true;
    const lane=straight?0:span/2+.085,edge=lane+span/2+.028;
    const last=going+landing,well=new THREE.Group();
    well.name=name;parent.add(well);
    const X=Math.cos(angle),Z=Math.sin(angle);
    const at=(s,y,t)=>[origin[0]+X*s+Z*t,y,origin[1]-Z*s+X*t];
    const xy=(s,t)=>{const [x,,z]=at(s,0,t);return [x,z];};
    const box=(title,a,b,y,h,z0,z1,m)=>{
      const [x,,z]=at((a+b)/2,y,(z0+z1)/2);
      const o=campusBox(well,title,x,y,z,b-a,h,z1-z0,m);o.rotation.y=angle;return o;
    };
    const rail=(key,a,b,y,c,d)=>schoolStairs.rail(well,key,at(a,y,b),at(c,y,d));
    const cutEnd=straight?going:last;
    const hole=[xy(-edge,0),xy(edge,0),xy(edge,cutEnd),xy(-edge,cutEnd)];
    const pl=arr=>arr.map(([x,z])=>new THREE.Vector2(x,-z));
    const landingAt=k=>+(EAST_SCHOOL.baseY+.02+k*EAST_SCHOOL.floorH).toFixed(6);
    const mark=wells[id]={id,name,origin,angle,storeys,stepCount,going,span,landing,lane,edge,straight,hole,
      vacancies:[],paths:[],halfLevels:[],from:straight?4:1,until:storeys,estimated:true};
    well.userData.markedStair=mark;
    const near=straight?1.067:.79,inner=lane-span/2+.042;
    for(let f=1;f<=storeys;f++){
      const y=landingAt(f-1),open=straight?f===5:f>1;
      const plan=new THREE.Shape(pl(planks));plan.closePath();
      if(open){
        const aperture=new THREE.Path(pl(hole));aperture.closePath();
        plan.holes.push(aperture);mark.vacancies.push(f);
      }
      const geometry=new THREE.ExtrudeGeometry(plan,{depth:.24,bevelEnabled:false});
      geometry.rotateX(-Math.PI/2);
      const slabPart=new THREE.Mesh(geometry,slab);
      slabPart.position.y=y-.24;slabPart.name=name+(open?'梯洞周边楼板':'通行楼板');
      slabPart.userData.landingLevel=f;well.add(slabPart);
      if(straight){
        if(f===5){
          // 出口在图上端。五楼沿洞两长边及四楼起步上方收边，抵达端不横栏。
          for(const side of [-1,1])rail('四五层直梯五楼侧护栏',side*edge,0,y,side*edge,going);
          rail('直梯低端上方洞边栏',-edge,0,y,edge,0);
        }
        if(f!==4)continue;
        const over=landingAt(4);
        schoolStairs.flight(well,{id,floor:4,lane:0,space:'world',width:span,count:stepCount,
          start:at(0,y,0),end:at(0,over,going),name:'高二四至五层单向直跑踏步',kind:'eastStair',outer:[-1,1],closedGuard:true,treadsOnly:true});
        mark.paths.push([at(0,y,-near),at(0,over,going+near)]);
        continue;
      }
      if(open){
        rail('整层后缘通长栏',-edge,last,y,edge,last);
        for(const v of [-edge,edge])rail('整层梯井侧栏',v,0,y,v,last);
      }
      if(f===storeys){
        rail('最高层梯口防护',-edge,0,y,inner,0);continue;
      }
      const half=landingAt(f-1)+1.8,over=landingAt(f);
      mark.halfLevels.push(half);
      const cfg={id,floor:f,space:'world',width:span,count:stepCount,outer:[-1],treadsOnly:true,closedGuard:true,
        name:'高二连接处双跑楼梯踏步',kind:'eastStair'};
      schoolStairs.flight(well,{...cfg,lane:0,start:at(-lane,y,0),end:at(-lane,half,going)});
      schoolStairs.flight(well,{...cfg,lane:1,start:at(lane,half,going),end:at(lane,over,0)});
      box('高二双跑楼梯中间平台',-edge,edge,half-.114,.228,going,last,slab);
      box('半层白色托梁',-edge,edge,half-.28,.22,last-.21,last,white);
      box('半层浅蓝瓷带',-edge,edge,half-.166,.135,last,last+.017,blue);
      rail('半层平台回身栏',-edge,last-.056,half,edge,last-.056);
      for(const v of [-edge+.061,edge-.061])
        rail('半层侧护栏',v,going,half,v,last-.056);
      for(const [t,h] of f>1?[[going,half],[0,y]]:[[going,half]])
        schoolStairs.returnRail(well,'转台内圈扶手',xy(-inner,t),xy(inner,t),h,.15);
      const turn=going+landing*.5;
      mark.paths.push([at(-lane,y,-near),at(-lane,half,turn),at(lane,half,turn),at(lane,over,-near)]);
    }
    batchStaticBoxes(well);
    return mark;
  }
  function perimeter(fn,x0,x1,z0,z1){
    const arc=[],ends=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
    for(let i=0;i<4;i++){
      const [x,z]=ends[i],[xx,zz]=ends[(i+1)%4],n=Math.ceil(Math.hypot(xx-x,zz-z)/.18);
      for(let j=0;j<n;j++)arc.push(fn(x+(xx-x)*j/n,z+(zz-z)*j/n));
    }
    return arc;
  }
  // 南楼外廊内边和各段相邻楼板共用折点。旧长条盒体只分 32 段，
  // 其弦线与独立三角化后的梯口在折角处最多差 40 mm。
  function southGallery(parent,start,end,y,stone){
    const knots=[];
    const part=(a,b,spacing)=>{
      if(b<=a)return;
      const n=Math.ceil((b-a)/spacing);
      for(let j=0;j<n;j++)knots.push(a+(b-a)*j/n);
    };
    part(start,head.west,.18);part(head.west,69.26,.48);part(69.26,71.8,.48);
    part(71.8,head.bend,.48);part(head.bend,103.40,.18);part(103.4,end,.48);
    knots.push(end);
    const n=knots.length-1,geo=new THREE.BoxGeometry(1,.24,1,n,1,1),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=knots[Math.round((p.getX(i)+.5)*n)],z=p.getZ(i)>0?77.2:74.8;
      const [u,v]=eastCourtPlanPoint(x,z);
      p.setXYZ(i,u,p.getY(i),v);
    }
    geo.type='BufferGeometry';geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
    const tile=new THREE.Mesh(geo,stone);tile.name='内院外廊楼板';tile.position.y=y-.10;
    tile.userData.eastMappedDeck=true;parent.add(tile);return tile;
  }
  return {create,perimeter,wells,head,southGallery};
})();

function buildEastAlignedStairs(root,white,slab,blue){
  const {head,create,perimeter}=eastMarked,raw=(x,z)=>eastCourtPlanPoint(x,z);
  const add=(holder,p)=>{
    const g=new THREE.Group();g.name=p.name+'定位';holder.add(g);
    const mark=create(g,p,white,slab,blue);
    const open=holder.userData.openConnection||{};
    holder.userData.openConnection={...open,plan:'worldXZ',stairHole:mark.hole,stairAxis:[Math.sin(p.angle),0,Math.cos(p.angle)],
      halfLevels:mark.halfLevels,paths:mark.paths[0],openFloors:mark.vacancies,from:mark.from,until:mark.until};
    return g;
  };
  const north=root.getObjectByName('高二北翼开放楼梯连接处');
  // 唯一的直跑接 4→5。北翼 1 至 4 楼平台完整，四楼底端接短桥方向走廊。
  const one=add(north,{id:'east-north',name:'北翼林端四五楼单跑',straight:true,storeys:5,
    origin:[110.775,41.44],angle:Math.PI-.055,stepCount:22,going:6.49,span:1.82,landing:0,
    planks:perimeter(raw,96.2,105,33.2,42.8)});
  // 林边留同层走道，楼面端部防护不延伸到短桥。
  for(let i=0;i<5;i++){
    const y=3.64+3.6*i,x=raw(105,33.2)[0]-.036;
    schoolStairs.rail(one,'林端栏板内护栏',[x,y,33.34],[x,y,42.61]);
  }
  const west=root.getObjectByName('高二南翼临场六层端楼');
  const wg=add(west,{id:'east-west',name:'南翼临操场折返梯',storeys:6,
    origin:[61.882,71.31],angle:-.177,stepCount:12,going:3.315,span:1.394,landing:1.39,
    planks:perimeter(raw,59.4,head.west,77.2,86.8)});
  const bend=root.getObjectByName('高二南翼开放楼梯连接处');
  const sg=add(bend,{id:'east-south',name:'南楼折角正交梯井',storeys:6,
    origin:[93.735,71.18],angle:.0007,stepCount:12,going:3.36,span:1.763,landing:1.49,
    planks:perimeter(raw,head.bend,103.40,77.2,86.8)});
  // 航拍中只有折角梯有连续窄条压顶。下方仍是六层楼板，不设上屋面的额外一跑。
  const rim=campusRoofFinish('weathered');
  function parapet(g,x0,x1,z0,z1,y,h){
    const xx=(x0+x1)/2,zz=(z0+z1)/2;
    campusBox(g,'楼梯间平顶泛水',xx,y+.045,zz,x1-x0,.09,z1-z0,rim);
    for(const x of [x0,x1])campusBox(g,'楼梯间侧边白压顶',x,y+h/2,zz,.16,h,z1-z0+.12,white);
    for(const z of [z0,z1])campusBox(g,'楼梯间端头白压顶',xx,y+h/2,z,x1-x0,h,.16,white);
  }
  parapet(sg,91.67,95.85,68.42,76.92,25.78,.56);
  parapet(wg,59.44,63.07,74.84,78.38,25.78,.34);
}
