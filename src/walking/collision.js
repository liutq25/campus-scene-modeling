/* ---------- 静态碰撞世界：网格三角形 + XZ 空间索引 ---------- */
function createWalkingWorld(local=campusRenderCache) {
  scene.updateMatrixWorld(true);
  const cellSize=6,cells=new Map(),triangles=[];
  const v=new THREE.Vector3(),im=new THREE.Matrix4(),bounds=new THREE.Box3();
  const unitBox=new THREE.BoxGeometry(1,1,1);
  // 分区只记录构件。脚掌、身体、视角落点都按调用方的实际查询范围展开真实三角面。
  // 留有前后脚和楼梯起伏的余量。与全校模式使用同一 6 米格和遍历顺序。
  const border=1.25,blocks=new Map(),box=new THREE.Box3(),composed=new THREE.Matrix4();
  const stats={mode:local?'nearby':'campus',triangles:0,cells:0,objects:0,loads:0,peak:0,sharedInstances:0};
  let indexing=local,west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
  let lowY=Infinity,highY=-Infinity;
  // 按 1/16 米向外取整。这里只能排除肯定不相交的对象，无法表示的远处也要保留。
  // 每个对象占 12 字节的粗筛数据。三角面仍保留原始精度。
  const extents=[],items=[];
  const limit=a=>Math.max(-32768,Math.min(32767,a));
  const lower=x=>limit(Math.floor(x*16)),upper=x=>limit(Math.ceil(x*16));
  function register(item,b){
    const id=stats.objects++,slot=(id&4095)*6;
    if(!slot)extents.push(new Int16Array(4096*6));
    const row=extents[id>>12],fill=item.part?.guardFill||0;
    items.push(item);
    row[slot]=lower(b.min.y+Math.min(0,fill));row[slot+1]=upper(b.max.y+Math.max(0,fill));
    row[slot+2]=lower(b.min.x);row[slot+3]=upper(b.max.x);
    row[slot+4]=lower(b.min.z);row[slot+5]=upper(b.max.z);
    const minX=Math.floor((b.min.x-border)/cellSize),maxX=Math.floor((b.max.x+border)/cellSize);
    const minZ=Math.floor((b.min.z-border)/cellSize),maxZ=Math.floor((b.max.z+border)/cellSize);
    for(let ix=minX;ix<=maxX;ix++)for(let iz=minZ;iz<=maxZ;iz++){
      const key=ix+','+iz;let list=blocks.get(key);
      if(!list)blocks.set(key,list=[]);
      list.push(id);
    }
  }
  function addTriangle(a,b,c,name,noSupport=false,tread=false) {
    // 内湖和池沿的独立三角形也按其原始遍历次序加入空间索引。
    if(indexing){register({a,b,c,name,noSupport,tread},box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c));return;}
    if(local&&(Math.max(a.y,b.y,c.y)<lowY||Math.min(a.y,b.y,c.y)>highY||
        Math.max(a.x,b.x,c.x)<west||Math.min(a.x,b.x,c.x)>east||
        Math.max(a.z,b.z,c.z)<north||Math.min(a.z,b.z,c.z)>south))return;
    const n=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(c,a));
    if(n.lengthSq()<1e-14)return;n.normalize();
    const t={a,b,c,n,name,noSupport,tread,minX:Math.min(a.x,b.x,c.x),maxX:Math.max(a.x,b.x,c.x),
      minZ:Math.min(a.z,b.z,c.z),maxZ:Math.max(a.z,b.z,c.z),minY:Math.min(a.y,b.y,c.y),maxY:Math.max(a.y,b.y,c.y)};
    const id=triangles.length;triangles.push(t);
    // 大地坪跨越许多区，局部索引仅写当前可访问的格子。
    const x0=local?Math.max(t.minX,west):t.minX,x1=local?Math.min(t.maxX,east):t.maxX;
    const z0=local?Math.max(t.minZ,north):t.minZ,z1=local?Math.min(t.maxZ,south):t.maxZ;
    for(let x=Math.floor(x0/cellSize);x<=Math.floor(x1/cellSize);x++)
      for(let z=Math.floor(z0/cellSize);z<=Math.floor(z1/cellSize);z++){
        const key=x+','+z;let bucket=cells.get(key);if(!bucket)cells.set(key,bucket=[]);bucket.push(id);
      }
  }
  function addGeometry(geometry,matrix,name,part) {
    if(indexing){
      if(!geometry.boundingBox)geometry.computeBoundingBox();
      // matrix 是生成时的独立快照。树冠代理、直线护栏和桌椅各自保留原碰撞几何。
      register({geometry,matrix,name,part},box.copy(geometry.boundingBox).applyMatrix4(matrix));
      return;
    }
    const p=geometry.attributes.position;if(!p)return;
    const points=new Array(p.count);
    for(let i=0;i<p.count;i++)points[i]=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix);
    // 沿原压顶的内侧面向上封至护栏下横杆。只影响碰撞，踏步、渲染和导出保持原样。
    if(part?.guardFill)for(let i=0;i<p.count;i++)if(p.getY(i)>0)points[i].y+=part.guardFill;
    const ix=geometry.index;const length=ix?ix.count:p.count;
    const tread=!!(part?.flightTread||part?.stair?.topY);
    for(let i=0;i<length;i+=3){const a=points[ix?ix.getX(i):i],b=points[ix?ix.getX(i+1):i+1],c=points[ix?ix.getX(i+2):i+2];addTriangle(a,b,c,name,part?.noSupport,tread);}
  }
  function proxy(box,name){const size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    addGeometry(unitBox,new THREE.Matrix4().compose(center,new THREE.Quaternion(),size),name);}
  function worldBounds(object){const box=new THREE.Box3();object.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingBox();
    for(let k=0;k<(o.isInstancedMesh?o.count:1);k++) {const m=o.matrixWorld.clone();if(o.isInstancedMesh){o.getMatrixAt(k,im);m.multiply(im);}box.union(o.geometry.boundingBox.clone().applyMatrix4(m));}});return box;}
  const statue=scene.getObjectByName('高三楼前孔子石像');
  if(statue)proxy(worldBounds(statue),'孔子石像实体');
  scene.traverse(o=>{
    if(!o.isMesh||(!o.visible&&!o.userData.classroomBounds)||!o.geometry||o.userData.noCollision||o.userData.renderBatch||o.material.isShaderMaterial)return;
    for(let p=o.parent;p;p=p.parent)if(p===statue||!p.visible||p.userData.comparisonOnly)return;
    if(o===statue||/扇形叶片/.test(o.name))return;
    // 双人课桌和椅子按一组占地碰撞，避免大量细桌腿和书页进入三角形索引。
    const geometry=o.userData.collisionGeometry||o.userData.foliageCollisionGeometry||o.geometry;geometry.computeBoundingBox();
    // 静态实例在场景装配完成后不再改写。保留整组世界变换的快照和原实例缓冲，
    // 进入分区时按原乘法顺序展开，避免为每个桌椅、栏杆常驻一个 Matrix4。
    const rounded=/SphereGeometry|IcosahedronGeometry/.test(geometry.type);
    const batch=local&&o.isInstancedMesh&&!rounded&&o.instanceMatrix.usage===THREE.StaticDrawUsage
      ?{world:o.matrixWorld.clone(),instances:o.instanceMatrix.array,geometry}:null;
    for(let k=0;k<(o.isInstancedMesh?o.count:1);k++) {
      if(o.userData.parts?.[k]?.noCollision)continue;
      const matrix=batch?composed.copy(batch.world):o.matrixWorld.clone();
      if(o.isInstancedMesh){o.getMatrixAt(k,im);matrix.multiply(im);}
      bounds.copy(geometry.boundingBox).applyMatrix4(matrix);
      // The infinite-looking ground is analytic. All raised floors and transparent fences remain solid.
      if(bounds.max.x-bounds.min.x>900&&bounds.max.z-bounds.min.z>900&&bounds.max.y-bounds.min.y<0.01)continue;
      const name=o.userData.parts?o.userData.parts[k].name:o.name;
      if(/投影|阴影|人群|学生|行人|内湖水面|内湖池底/.test(name))continue;
      if(batch){
        register({batch,index:k,name,part:o.userData.parts?.[k]||o.userData},bounds);
        stats.sharedInstances++;
      }else if(rounded){
        // Rotating a local AABB produces oversized invisible corners around round tree crowns.
        // Transform its enclosing sphere as an ellipsoid to get a tighter conservative world box.
        if(!geometry.boundingSphere)geometry.computeBoundingSphere();
        const sphere=geometry.boundingSphere,center=sphere.center.clone().applyMatrix4(matrix),e=matrix.elements;
        const extent=new THREE.Vector3(Math.hypot(e[0],e[4],e[8]),Math.hypot(e[1],e[5],e[9]),Math.hypot(e[2],e[6],e[10])).multiplyScalar(sphere.radius);
        bounds.set(center.clone().sub(extent),center.clone().add(extent));proxy(bounds,name||'树冠与景物实体');
      }
      else addGeometry(geometry,matrix,name,o.userData.parts?.[k]||o.userData);
    }
    if(o.userData.lake) {
      const lake=o.userData.lake,outline=lake.outline;
      const segments=lake.guardSegments||outline.flatMap((a,i)=>lakeRailSegments(a,outline[(i+1)%outline.length],lake.railOpenings||[]));
        for(const [a,b] of segments){
        const points=[[a[0],lake.shoreY-0.2,a[1]],[b[0],lake.shoreY-0.2,b[1]],
          [b[0],lake.shoreY+1.12,b[1]],[a[0],lake.shoreY+1.12,a[1]]].map(p=>new THREE.Vector3(...p).applyMatrix4(o.parent.matrixWorld));
        addTriangle(points[0],points[1],points[2],'内湖护栏');addTriangle(points[0],points[2],points[3],'内湖护栏');
        }
    }
  });
  const edge=scene.getObjectByName('高中部下沉入口与圆形天井')?.userData.walkEdge||[];
  for(let i=1;i<edge.length;i++){
    const [a,b]=[edge[i-1],edge[i]];
    const [u,v,w,x]=[[a,-.25],[b,-.25],[b,1.16],[a,1.16]].map(([[px,pz],y])=>new THREE.Vector3(px,y,pz));
    addTriangle(u,v,w,'假山上层池沿步行边界');addTriangle(u,w,x,'假山上层池沿步行边界');
  }
  // Architectural THREE.Line rails also need a physical barrier; court markings do not.
  scene.traverse(o=>{
    if(!o.isLine||!o.geometry||!/栏|扶手/.test(o.name))return;
    const p=o.geometry.attributes.position;
    for(let i=0;i+1<p.count;i+=o.isLineSegments?2:1){
      const a=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld),b=new THREE.Vector3().fromBufferAttribute(p,i+1).applyMatrix4(o.matrixWorld);
      const d=b.clone().sub(a),length=d.length();if(length<0.001)continue;
      const matrix=new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(0.09,length,0.09));
      addGeometry(unitBox,matrix,o.name);
    }
  });
  indexing=false;
  if(!local)unitBox.dispose();
  stats.boundsBytes=extents.length*4096*12;stats.rangesBytes=0;
  let stamps=new Uint32Array(triangles.length),stamp=0;
  stats.triangles=stats.peak=triangles.length;stats.cells=cells.size;
  // 林坡、楼翼和地坪的外包范围常覆盖整个街区。只在第一次走近时
  // 按源文件中连续 32 个三角面建一组界限。分组不对顶点排序或取整。
  const sectionSize=32*3;
  function sections(o,p,ix,length){
    const data=new Float64Array(Math.ceil(length/sectionSize)*6),m=o.matrix;
    const fill=o.part?.guardFill||0,point=new THREE.Vector3();
    for(let j=0,slot=0;j<length;j+=sectionSize,slot+=6){
      const end=Math.min(j+sectionSize,length);
      box.makeEmpty();
      for(let i=j;i<end;i++){
        const k=ix?ix.getX(i):i;
        point.fromBufferAttribute(p,k).applyMatrix4(m);
        if(fill&&p.getY(k)>0)point.y+=fill;
        box.expandByPoint(point);
      }
      box.min.toArray(data,slot);box.max.toArray(data,slot+3);
    }
    stats.rangesBytes+=data.byteLength;
    return data;
  }
  // 只在本构件、本次展开中共享同一顶点。跨构件即使索引相同，也要重新进行世界变换。
  const activePoints=[],activeMarks=[];
  let serial=0;
  function expand(o){
    const {geometry,matrix,name,part}=o,p=geometry.attributes.position,ix=geometry.index;
    if(!p)return;
    const length=ix?ix.count:p.count;
    if(length<384){addGeometry(geometry,matrix,name,part);return;}
    const bounds=o.ranges||(o.ranges=sections(o,p,ix,length));
    const tread=!!(part?.flightTread||part?.stair?.topY);
    serial++;
    function vertex(i){
      const k=ix?ix.getX(i):i;
      if(activeMarks[k]!==serial){
        const point=new THREE.Vector3().fromBufferAttribute(p,k).applyMatrix4(matrix);
        if(part?.guardFill&&p.getY(k)>0)point.y+=part.guardFill;
        activeMarks[k]=serial;activePoints[k]=point;
      }
      return activePoints[k];
    }
    for(let j=0,slot=0;j<length;j+=sectionSize,slot+=6){
      if(bounds[slot]>east||bounds[slot+3]<west||bounds[slot+1]>highY||bounds[slot+4]<lowY||
         bounds[slot+2]>south||bounds[slot+5]<north)continue;
      const end=Math.min(j+sectionSize,length);
      for(let i=j;i<end;i+=3)addTriangle(vertex(i),vertex(i+1),vertex(i+2),name,part?.noSupport,tread);
    }
  }
  function focus(x,z,r,minY,maxY){
    if(x-r>=west&&x+r<=east&&z-r>=north&&z+r<=south&&minY>=lowY&&maxY<=highY)return;
    const ix=Math.floor(x/cellSize),iz=Math.floor(z/cellSize);
    west=x-border;east=x+border;north=z-border;south=z+border;
    // support 也能查询直至地面的整条铅垂线，禁止截断 minY。
    lowY=minY-.895;highY=Math.max(maxY+.876,minY+3.1);
    cells.clear();triangles.length=0;
    const lo=a=>limit((a-.00001)*16),hi=a=>limit((a+.00001)*16);
    const l=lo(west),h=hi(east),f=lo(north),g=hi(south),u=lo(lowY),v=hi(highY);
    for(const id of blocks.get(ix+','+iz)||[]){
      const row=extents[id>>12],j=(id&4095)*6;
      if(row[j]>v||row[j+1]<u||row[j+2]>h||row[j+3]<l||row[j+4]>g||row[j+5]<f)continue;
      const o=items[id];
      if(o.batch){
        const {world,instances,geometry}=o.batch;
        composed.multiplyMatrices(world,im.fromArray(instances,o.index*16));
        addGeometry(geometry,composed,o.name,o.part);
      }else if(o.geometry)expand(o);
      else addTriangle(o.a,o.b,o.c,o.name,o.noSupport,o.tread);
    }
    stamps=new Uint32Array(triangles.length);stamp=0;
    stats.loads++;stats.triangles=triangles.length;stats.cells=cells.size;
    stats.peak=Math.max(stats.peak,triangles.length);
  }
  function query(x,z,r,minY,maxY) {
    if(local)focus(x,z,r,minY,maxY);
    const found=[];stamp=(stamp+1)>>>0;if(!stamp){stamps.fill(0);stamp=1;}
    for(let cx=Math.floor((x-r)/cellSize);cx<=Math.floor((x+r)/cellSize);cx++)
      for(let cz=Math.floor((z-r)/cellSize);cz<=Math.floor((z+r)/cellSize);cz++){
        const bucket=cells.get(cx+','+cz);if(!bucket)continue;
        for(const id of bucket){if(stamps[id]===stamp)continue;stamps[id]=stamp;const t=triangles[id];
          if(t.maxY<minY||t.minY>maxY||t.maxX<x-r||t.minX>x+r||t.maxZ<z-r||t.minZ>z+r)continue;found.push(t);}
      }
    return found;
  }
  function support(x,z,maxY,minY=-100,onlyTreads=false) {
    let y=!onlyTreads&&!belowSportsDeck(x,z)&&minY<=-0.06&&maxY>=-0.06?-0.06:-Infinity;
    for(const t of query(x,z,0.001,minY,maxY)) {
      // 栏杆的细横档和底座参与碰撞，但脚底的前探不应把它们当成新一级踏步。
      if(t.noSupport||t.n.y<0.67||(onlyTreads&&!t.tread))continue;
      const ax=t.a.x,az=t.a.z,bx=t.b.x,bz=t.b.z,cx=t.c.x,cz=t.c.z;
      const det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(det)<1e-10)continue;
      const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/det,w=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/det;
      if(u<-1e-6||w<-1e-6||u+w>1.000001)continue;
      const h=u*t.a.y+w*t.b.y+(1-u-w)*t.c.y+0.27*(1/t.n.y-1);
      if(h<=maxY+1e-5&&h>=minY&&h>y)y=h;
    }
    return y;
  }
  const radius=0.27,height=1.74,stepHeight=0.40;
  const triangle=new THREE.Triangle(),ray=new THREE.Ray(),up=new THREE.Vector3(0,1,0);
  const a=new THREE.Vector3(),b=new THREE.Vector3(),q=new THREE.Vector3(),bestP=new THREE.Vector3(),bestQ=new THREE.Vector3();
  const d1=new THREE.Vector3(),d2=new THREE.Vector3(),r=new THREE.Vector3(),cp=new THREE.Vector3(),cq=new THREE.Vector3();
  function segmentPair(p1,p2,q1,q2){
    d1.subVectors(p2,p1);d2.subVectors(q2,q1);r.subVectors(p1,q1);
    const aa=d1.dot(d1),ee=d2.dot(d2),f=d2.dot(r);let s=0,t=0;
    if(ee<1e-12)s=THREE.MathUtils.clamp(-d1.dot(r)/aa,0,1);
    else{const c=d1.dot(r),bb=d1.dot(d2),den=aa*ee-bb*bb;
      if(Math.abs(den)>1e-12)s=THREE.MathUtils.clamp((bb*f-c*ee)/den,0,1);
      t=(bb*s+f)/ee;if(t<0){t=0;s=THREE.MathUtils.clamp(-c/aa,0,1);}else if(t>1){t=1;s=THREE.MathUtils.clamp((bb-c)/aa,0,1);}}
    cp.copy(p1).addScaledVector(d1,s);cq.copy(q1).addScaledVector(d2,t);
  }
  function resolve(position) {
    let ceiling=false;
    for(let iteration=0;iteration<4;iteration++) {
      let changed=false;
      for(const t of query(position.x,position.z,radius+0.015,position.y-0.01,position.y+height+0.01)) {
        if(t.maxY<=position.y+0.0001)continue;
        a.set(position.x,position.y+radius,position.z);b.set(position.x,position.y+height-radius,position.z);
        triangle.set(t.a,t.b,t.c);let distance=Infinity;
        function record(p,q){const d=p.distanceToSquared(q);if(d<distance){distance=d;bestP.copy(p);bestQ.copy(q);}}
        triangle.closestPointToPoint(a,q);record(a,q);triangle.closestPointToPoint(b,q);record(b,q);
        for(const edge of [[t.a,t.b],[t.b,t.c],[t.c,t.a]]){segmentPair(a,b,edge[0],edge[1]);record(cp,cq);}
        ray.set(a,up);const hit=ray.intersectTriangle(t.a,t.b,t.c,false,q);
        if(hit&&q.y<=b.y){distance=0;bestP.copy(q);bestQ.copy(q);}
        if(distance>=radius*radius-1e-9)continue;
        const length=Math.sqrt(distance);v.subVectors(bestP,bestQ);
        let depth=radius-length;
        if(length>1e-7)v.multiplyScalar(1/length);
        else {v.copy(t.n);const signed=t.n.dot(new THREE.Vector3(position.x,position.y+height/2,position.z).sub(t.a));if(signed<0)v.negate();
          depth=radius+Math.max(0,-Math.min(v.dot(a.clone().sub(t.a)),v.dot(b.clone().sub(t.a))));}
        // A vertical wall/railing edge cannot lift the player up its side.
        if(Math.abs(t.n.y)<0.67&&v.y>0){v.y=0;if(v.lengthSq()<1e-8)continue;v.normalize();}
        if(v.y<-.2)ceiling=true;
        position.addScaledVector(v,depth+0.00005);changed=true;
      }
      if(!changed)break;
    }
    return ceiling;
  }
  // 只在指定梯口续用脚跟/脚尖的真实踏面，禁止以包围盒代替踏步。
  const juniorLocal=juniorSite.matrix.clone().invert(),checkPoint=new THREE.Vector3();
  const juniorRun=new THREE.Vector3(0,0,1).transformDirection(juniorSite.matrix);
  function nearJuniorStairs(p){
    if(p.y<JUNIOR_SCHOOL.base-.02||p.y>JUNIOR_SCHOOL.base+JUNIOR_SCHOOL.floorH+.02)return false;
    const {x,z}=checkPoint.copy(p).applyMatrix4(juniorLocal);
    return x>9.2&&x<20&&z>-118.1&&z<-109;
  }
  function createBody(position) {return {position:position.clone(),velocityY:0,grounded:true};}
  function move(body,dx,dz,dt) {
    const distance=Math.hypot(dx,dz),steps=Math.max(1,Math.ceil(distance/0.055),Math.ceil(dt/0.016));
    const sx=dx/steps,sz=dz/steps,st=dt/steps,dirX=distance?dx/distance:0,dirZ=distance?dz/distance:0;
    // 松开方向键不等于抬起脚跟。只在已核验的梯段保留上一次有真实接触的站姿。
    // 重新查三角面，脚尖、中心和后跟都无支撑时仍执行正常落地与重力。
    if(distance){
      body.lastDirX=dirX;body.lastDirZ=dirZ;
    }else if(body.grounded&&body.velocityY===0&&body.lastDirX!==undefined&&(windSchoolWalk.nearAccess(body.position)||nearJuniorStairs(body.position))){
      const {x,y,z}=body.position;
      for(const offset of [0,-radius-.005,radius+.025]){
        // 斜面接缝处胶囊底与三角面有法向补偿，粗筛略下探，最终接触误差仍限 1 mm。
        const floor=support(x+body.lastDirX*offset,z+body.lastDirZ*offset,y+.001,y-.012);
        if(Math.abs(floor-y)<.001)return;
      }
    }
    for(let i=0;i<steps;i++){
      const p=body.position,old=p.clone();p.x+=sx;p.z+=sz;
      let floor=support(p.x,p.z,old.y+stepHeight,old.y-0.4);
      if(body.grounded&&distance){const ahead=support(p.x+dirX*(radius+0.025),p.z+dirZ*(radius+0.025),old.y+stepHeight,old.y-0.12);
        if(ahead>floor)floor=ahead;
        // 下楼时脚跟仍压在上一级，过早下降会使胶囊与踢面相交，被推出额外一段。
        // 只延续紧邻的真实踏面。没铺板的边缘和超过一级的落差仍按原有规则处理。
        if(floor<old.y-.025&&floor>=old.y-stepHeight){
          const back=radius+.005;
          const heel=support(p.x-dirX*back,p.z-dirZ*back,old.y+.012,old.y-.22,true);
          if(heel>floor)floor=heel;
        }
      }
      if(body.grounded&&nearJuniorStairs(p)){
        // 横移和原地转向也有脚掌宽度。在梯段上坡一侧核对真实的踏面，避免侧移时被踢面推出。
        const uphill=(checkPoint.x<JUNIOR_PLATFORM.rearStair.x-JUNIOR_PLATFORM.rearStair.width/2?-1:1)*(radius+.005);
        const across=support(p.x+juniorRun.x*uphill,p.z+juniorRun.z*uphill,old.y+.18,old.y-.2,true);
        if(across>floor)floor=across;
      }
      if(body.grounded&&floor>old.y&&floor<=old.y+stepHeight)p.y=floor;
      if(!body.grounded){body.velocityY-=18*st;p.y+=body.velocityY*st;}
      const hitCeiling=resolve(p);if(hitCeiling&&body.velocityY>0)body.velocityY=0;
      // 斜面和墙脚的交界可能同时命中上下两个面。不得将脚底沿封底墙边推出到地面之下。
      if(p.y<old.y-.01&&hitCeiling&&body.grounded){
        const ground=support(p.x,p.z,old.y+.01,old.y-.28);
        if(ground>p.y)p.y=ground;
      }
      const below=support(p.x,p.z,Math.max(p.y,old.y)+0.015,p.y-Math.max(0.42,Math.abs(body.velocityY*st)+0.08));
      // Forward support keeps the capsule above a riser until its centre reaches the tread.
      const standing=body.grounded&&floor>below&&floor<=old.y+stepHeight&&floor<=p.y+0.02?floor:below;
      if(standing>=p.y-0.30&&standing<=p.y+0.02&&body.velocityY<=0){p.y=standing;body.grounded=true;body.velocityY=0;}
      else body.grounded=false;
      if(!Number.isFinite(p.y)||p.y< -10){p.copy(old);body.velocityY=0;}
    }
  }
  return {createBody,move,support,resolve,radius,height,stepHeight,stats};
}
