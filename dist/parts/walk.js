'use strict';

// ---------- src/walking/entrances.js ----------
/* ---------- 第一人称公共通路：真实门洞，不以关闭碰撞穿过墙面 ---------- */
function prepareWalkingEntrance() {
  const root=scene.getObjectByName('高三楼航拍细化');
  scene.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert();
  const front=new THREE.Box3(new THREE.Vector3(-26.4,2.04,-15.8),new THREE.Vector3(-9.6,5.04,-8.89));
  const throat=new THREE.Box3(new THREE.Vector3(-20.8,2.04,-8.9),new THREE.Vector3(-15.2,5.04,-4));
  const rear=new THREE.Box3(new THREE.Vector3(-20.8,-0.15,-4.001),new THREE.Vector3(-15.2,3.12,6.7));
  // A triangle minus a convex box: preserve its outside polygons, UVs and material groups.
  function subtract(geometry,box) {
    const source=geometry.index?geometry.toNonIndexed():geometry;
    const attrs=Object.entries(source.attributes).filter(([k,a])=>!a.isInterleavedBufferAttribute);
    const offsets={};let stride=0;
    attrs.forEach(([k,a])=>{offsets[k]=stride;stride+=a.itemSize;});
    const result=Object.fromEntries(attrs.map(([k])=>[k,[]])),groups=[];
    const boundaries=[[0,box.min.x,1],[0,box.max.x,-1],[1,box.min.y,1],[1,box.max.y,-1],[2,box.min.z,1],[2,box.max.z,-1]];
    const count=source.attributes.position.count;
    const sourceGroups=source.groups.length?source.groups:[{start:0,count,materialIndex:0}];
    function clip(poly,axis,value,sign,inside) {
      const output=[];
      for(let i=0;i<poly.length;i++) {
        const a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-value)*sign,db=(b[axis]-value)*sign;
        const ia=inside?da>=0:da<=0,ib=inside?db>=0:db<=0;
        if(ia)output.push(a);
        if(ia!==ib){const t=da/(da-db);output.push(a.map((v,j)=>v+(b[j]-v)*t));}
      }
      return output;
    }
    for(const group of sourceGroups) {
      const start=result.position.length/3;
      function emit(poly){for(let j=1;j+1<poly.length;j++)for(const v of [poly[0],poly[j],poly[j+1]])
        for(const [k,a] of attrs)for(let q=0;q<a.itemSize;q++)result[k].push(v[offsets[k]+q]);}
      for(let i=group.start;i<Math.min(count,group.start+group.count);i+=3) {
        let poly=[0,1,2].map(j=>{const v=[];for(const [,a] of attrs)for(let q=0;q<a.itemSize;q++)v.push(a.array[(i+j)*a.itemSize+q]);return v;});
        if(poly.every(v=>v[0]<box.min.x)||poly.every(v=>v[0]>box.max.x)||poly.every(v=>v[1]<box.min.y)||poly.every(v=>v[1]>box.max.y)||poly.every(v=>v[2]<box.min.z)||poly.every(v=>v[2]>box.max.z)){emit(poly);continue;}
        for(const [axis,value,sign] of boundaries){emit(clip(poly,axis,value,sign,false));poly=clip(poly,axis,value,sign,true);if(poly.length<3)break;}
      }
      groups.push({start,count:result.position.length/3-start,materialIndex:group.materialIndex});
    }
    const g=new THREE.BufferGeometry();attrs.forEach(([k,a])=>g.setAttribute(k,new THREE.Float32BufferAttribute(result[k],a.itemSize)));
    groups.forEach(v=>g.addGroup(v.start,v.count,v.materialIndex));g.computeBoundingSphere();
    if(source!==geometry)source.dispose();return g;
  }
  const tasks=[];
  root.traverse(o=>{
    if(!o.isMesh||o.parent.name.includes('弧形入口台阶'))return;
    tasks.push([o,[front,throat,rear]]);
  });
  const im=new THREE.Matrix4();
  for(const [o,cuts] of tasks) {
    const removed=[];
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++) {
      if((o.userData.parts?o.userData.parts[i]:o.userData).noDoorCut)continue;
      const matrix=inverse.clone().multiply(o.matrixWorld);
      if(o.isInstancedMesh){o.getMatrixAt(i,im);matrix.multiply(im);}
      o.geometry.computeBoundingBox();const bounds=o.geometry.boundingBox.clone().applyMatrix4(matrix);
      if(!cuts.some(b=>b.intersectsBox(bounds)))continue;
      let geometry=o.geometry.clone().applyMatrix4(matrix);
      for(const b of cuts)if(b.intersectsBox(bounds)){const next=subtract(geometry,b);geometry.dispose();geometry=next;}
      const replacement=new THREE.Mesh(geometry,o.material);replacement.name=o.userData.parts?o.userData.parts[i].name:o.name;
      replacement.userData={...(o.userData.parts?o.userData.parts[i]:o.userData),walkingDoorCut:true};root.add(replacement);removed.push(i);
    }
    if(!removed.length)continue;
    if(!o.isInstancedMesh)o.parent.remove(o);
    else {
      const omitted=new Set(removed);let next=0;
      for(let i=0;i<o.count;i++)if(!omitted.has(i)) {
        o.getMatrixAt(i,im);o.setMatrixAt(next,im);
        if(o.instanceColor){const color=new THREE.Color();o.getColorAt(i,color);o.setColorAt(next,color);}
        if(o.userData.parts)o.userData.parts[next]=o.userData.parts[i];next++;
      }
      o.count=next;if(o.userData.parts)o.userData.parts.length=next;o.instanceMatrix.needsUpdate=true;
    }
  }
  const hall=new THREE.Group();hall.name='高三楼可步行入口通道';root.add(hall);
  const floor=new THREE.MeshLambertMaterial({color:0xc4c5bc});
  // 高三首层与银杏内院全程平齐联通（同为 landingY = 2.035m），取消封闭下沉隧道与下行台阶
  campusBox(hall,'门厅入口平台',-18,2.035-0.10,-6.45,5.6,0.20,4.9,floor);
  campusBox(hall,'门厅内院联通垫层',-18,2.035-0.10,1.25,5.8,0.20,10.6,floor);
  // 弧形平台本身一直铺到 z=-8.9，省去贴在平台同一标高的重复地面。
  hall.userData.clearWidth=5.6;
  hall.userData.walkingRoute='十一级入口台阶—首层全联通柱廊—银杏内院—二排一楼柱廊—两端楼梯';
}
prepareWalkingEntrance();

// ---------- src/walking/collision.js ----------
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

// ---------- src/walking/controls.js ----------
/* ---------- 第一人称输入与视角生命周期 ---------- */
const campusUpdateStops={
  ...primaryWalk.labels,
  'junior-upper':['高一 · 二楼到圆形平台',-.43],
  'junior-return':['高一 · 平台回二楼',.10],
  'junior-lower':['高一 · 后沿六阶',-.18],
  'wind-route':['风雨操场 · 入小学部小路',-.185],
  'wind-finish':['小学部 · 二楼接廊回望',-.067],
  'wind-lanes':['风雨操场 · 西直道',-.01],
  'wind-court':['风雨操场 · 篮架下',.017],
  'primary-north':['小学部 · 北梯屋面入口',-.307],
  'primary-south':['风雨操场 · 南梯至室内直道',-.307],
  'primary-gate':['校门侧 · 外梯与夹层',-.405],
  'primary-ramp':['体育馆右侧 · 下行小坡',-.10],
  'gym-gate':['小学部 · 校门正对体育馆',.032],
  'gym-steps':['体育馆 · 宽阶看环池',-.057],
  'dining-north':['高二 · 北翼食堂',-.128],
  'dining-south':['高二 · 南翼食堂',-.128],
  'dining-round':['高二 · 弧形东厅',-.118],
  'dining-wash':['高二 · 高三侧湖岸洗碗池',-.328]
};
function createFirstPersonController() {
  const button=document.getElementById('walkButton'),status=document.getElementById('walkStatus');
  const keys=new Set();let world=null,body=null,active=false,locked=false,saved=null,yaw=Math.PI,pitch=0,lastTime=null;
  const pad=document.getElementById('walkPad');
  let padId=null,look=null,touchWalking=false,axisX=0,axisY=0;
  let touchButton=false,fast=false,helpTimer=0;
  const fastButton=document.getElementById('walkFast');
  const idleLabel=campusTouchDevice?'开始漫游':'进入第一人称';
  if(campusTouchDevice)button.textContent=idleLabel;
  function speedMode(value){
    fast=value;
    if(fastButton?.setAttribute){
      fastButton.setAttribute('aria-pressed',String(fast));
      fastButton.textContent=fast?'慢走':'快走';
      fastButton.setAttribute('aria-label',fast?'恢复步行':'切换为快走');
    }
  }
  fastButton?.addEventListener('click',()=>{if(touchWalking)speedMode(!fast);});
  document.getElementById('levelLook')?.addEventListener('click',()=>{
    if(active&&touchWalking){pitch=0;syncCamera();}
  });
  function neutralPad(){
    axisX=axisY=0;padId=null;look=null;
    if(pad.firstElementChild)pad.firstElementChild.style.transform='translate(0,0)';
  }
  const instruction='WASD 行走 · 按住 Shift 加速 · 鼠标转向 · 沿台阶按 W 上下楼 · Esc 退出';
  function syncCamera(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);camera.position.copy(body.position);camera.position.y+=1.62;dirty=true;}
  function clearKeys(){keys.clear();lastTime=null;neutralPad();}
  function leave(restore=true) {
    if(!active)return;active=false;locked=false;clearKeys();dragMode=0;
    document.body.classList.remove('walking');document.body.classList.remove('touch-walk');touchWalking=false;button.textContent=idleLabel;status.textContent='';
    speedMode(false);status.classList.remove('quiet');if(helpTimer)clearTimeout(helpTimer);
    if(document.pointerLockElement===el)document.exitPointerLock();
    camera.near=restore&&saved?saved.near:.16;camera.fov=restore&&saved?saved.fov:54;camera.updateProjectionMatrix();
    if(restore&&saved){view.target.copy(saved.target);view.radius=saved.radius;view.theta=saved.theta;view.phi=saved.phi;applyCamera();camera.position.copy(saved.position);camera.quaternion.copy(saved.quaternion);}
    if(restore&&saved?.home&&campusTouchDevice&&Math.abs(camera.aspect-saved.aspect)>.001)campusHome();
    dirty=true;
  }
  function lockMouse() {
    if(!active||touchWalking||campusTouchDevice)return;
    try {const result=el.requestPointerLock();if(result&&result.catch)result.catch(()=>{if(active)status.textContent='鼠标锁定未成功，请点击场景重试；Esc 退出';});}
    catch(error){status.textContent='浏览器未锁定鼠标，请点击场景重试；Esc 退出';}
  }
  const walkStart=document.getElementById('walkStart');
  // 出发点以脚下地面标高描述，楼群中的机位和建筑使用同一个坐标变换。
  const V=(...a)=>new THREE.Vector3(...a);
  const lake=(x,z)=>{const p=eastCourtPlanPoint(x,z);return V(p[0],3.62,p[1]);};
  const starts={
    field:[V(-20,.10,1),V(33,.1,1)],
    gate:[V(-62,-5.275,105),V(-49,-3.72,105)],
    'junior-upper':[juniorWorldPoint(JUNIOR_PLATFORM.link.x,JUNIOR_SCHOOL.base+JUNIOR_SCHOOL.floorH,-119.55),juniorWorldPoint(JUNIOR_PLATFORM.link.x,JUNIOR_PLATFORM.roofY,-106)],
    'junior-return':[juniorWorldPoint(JUNIOR_PLATFORM.link.x,JUNIOR_PLATFORM.roofY,-105.4),juniorWorldPoint(JUNIOR_PLATFORM.link.x,JUNIOR_SCHOOL.base+JUNIOR_SCHOOL.floorH,-119.55)],
    'junior-lower':[juniorWorldPoint(JUNIOR_PLATFORM.rearStair.x,JUNIOR_SCHOOL.base,-119.55),juniorWorldPoint(JUNIOR_PLATFORM.rearStair.x,JUNIOR_PLATFORM.roofY,-106)],
    junior:[juniorWorldPoint(-36.1,.14,-110),juniorWorldPoint(-22,2.60,-110)],
    lake:[lake(80,72.7),lake(100,72.7)],
    senior:[seniorWorldPoint(-18,.078,-29),seniorWorldPoint(-18,2.035,-14)],
    gallery:[seniorWorldPoint(6.25,5.05,0),seniorWorldPoint(32,5.05,0)],
    roof:[V(-72,9.02,9),V(-72,9.02,-24)],
    road:[V(-82,-5.4,67),V(-82,-5.4,-20)],
    ...classroomLayout.starts,...stairViews.starts,...rearTowers.starts,...standAccess.starts,
    ...primaryWalk.starts,...primaryLinks.starts,...primaryApproach.starts,...diningHall.starts,...windSchoolWalk.starts
  };
  if(walkStart?.options){
    const group=document.createElement('optgroup');group.label='楼梯与天桥';
    for(const key of Object.keys(stairViews.starts))group.appendChild(new Option(stairViews.views[key].label,key));
    walkStart.appendChild(group);
    const towers=document.createElement('optgroup');towers.label='后综合楼双塔 · 内部推估';
    for(const [key,{label}] of Object.entries(rearTowers.views))towers.appendChild(new Option(label,key));
    walkStart.appendChild(towers);
    const stand=document.createElement('optgroup');stand.label='主席台南侧外梯 · 尺寸推估';
    for(const [key,{label}] of Object.entries(standAccess.views))stand.appendChild(new Option(label,key));
    walkStart.appendChild(stand);
    const campus=document.createElement('optgroup');campus.label='场地衔接与食堂 · 尺寸推估';
    for(const [id,[label]] of Object.entries(campusUpdateStops))campus.appendChild(new Option(label,id));
    walkStart.appendChild(campus);
  }
  function enter(e) {
    if(active){leave();return;}
    if(!world)world=createWalkingWorld();
    const route=starts[walkStart?.value];
    if(route){
      const [origin,look]=route;
      body=world.createBody(origin);
      const y=world.support(origin.x,origin.z,origin.y+.23,origin.y-.32);
      if(Number.isFinite(y))body.position.y=y;
      yaw=Math.atan2(origin.x-look.x,origin.z-look.z);
      const stair=stairViews.views[walkStart.value]||rearTowers.views[walkStart.value]||standAccess.views[walkStart.value];
      pitch=campusUpdateStops[walkStart.value]?.[1]??stair?.pitch??stair?.walkPitch??(walkStart.value.startsWith('class-')?-.103:0);
    }else if(!body){body=world.createBody(V(16,.14,20));body.position.y=world.support(16,20,1);}
    if(walkStart?.options){walkStart.options[0].textContent='继续上次位置';walkStart.value='resume';}
    saved={home:view.home,aspect:camera.aspect,near:camera.near,fov:camera.fov,target:view.target.clone(),radius:view.radius,theta:view.theta,phi:view.phi,position:camera.position.clone(),quaternion:camera.quaternion.clone()};
    active=true;locked=false;clearKeys();endDrag();document.body.classList.add('walking');
    touchWalking=campusTouchDevice||touchButton||e?.pointerType==='touch'||e?.pointerType==='pen';
    if(touchWalking){
      document.body.classList.add('touch-walk');
      helpTimer=setTimeout(()=>status.classList.add('quiet'),4800);
    }
    button.textContent=touchWalking?'退出行走':'退出第一人称（Esc）';
    status.textContent=touchWalking?'左手移动 · 右手滑动转向':instruction;
    camera.near=0.06;camera.fov=70;camera.updateProjectionMatrix();syncCamera();if(!touchWalking)lockMouse();
  }
  button.addEventListener('click',enter);
  // 多点手势结束后，部分手机会省略下一次兼容 click。三个操作按钮都处理有效轻触，
  // 仅对自己的指尖响应。拖出按钮、滚动取消和多指重复开始不会产生点击。
  function walkTap(node){
    if(!node)return;
    let tap=null;
    node.addEventListener('touchstart',e=>{
      if(tap||e.changedTouches.length!==1){tap=null;return;}
      const p=e.changedTouches[0];tap={id:p.identifier,x:p.clientX,y:p.clientY};
    },{passive:true});
    node.addEventListener('touchend',e=>{
      // 滑离按钮会收到不可取消的 touchend，仍须先清理本次触点。
      const saved=tap;tap=null;
      if(!e.cancelable)return;
      e.preventDefault();
      if(!saved||e.changedTouches.length!==1)return;
      const p=e.changedTouches[0],r=node.getBoundingClientRect();
      if(p.identifier!==saved.id||Math.hypot(p.clientX-saved.x,p.clientY-saved.y)>15||
         p.clientX<r.left||p.clientX>r.right||p.clientY<r.top||p.clientY>r.bottom)return;
      touchButton=true;
      try{node.click();}finally{touchButton=false;}
    },{passive:false});
    for(const event of ['touchcancel','pointercancel'])node.addEventListener(event,()=>{tap=null;},{passive:true});
    window.addEventListener('blur',()=>{tap=null;});
    window.addEventListener('resize',()=>{tap=null;});
  }
  for(const node of [button,fastButton,document.getElementById('levelLook')])walkTap(node);
  el.addEventListener('click',()=>{if(active&&!locked&&!touchWalking)lockMouse();});
  function movePad(e){
    if(e.pointerId!==padId)return;
    const b=pad.getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height/2;
    const r=b.width*.32,d=Math.hypot(dx,dy);
    axisX=d<4?0:dx/Math.max(d,r);axisY=d<4?0:dy/Math.max(d,r);
    pad.firstElementChild.style.transform='translate('+(axisX*r)+'px,'+(axisY*r)+'px)';
  }
  pad.onpointerdown=e=>{
    if(!active||!touchWalking||padId!==null)return;
    padId=e.pointerId;
    try{pad.setPointerCapture(padId);}catch{neutralPad();return;}
    movePad(e);
  };
  pad.onpointermove=movePad;
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId!==padId)return;
    padId=null;axisX=axisY=0;pad.firstElementChild.style.transform='translate(0,0)';
  };
  el.addEventListener('pointerdown',e=>{
    if(!active||!touchWalking||look)return;
    try{el.setPointerCapture(e.pointerId);}catch{return;}
    look={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  el.addEventListener('pointermove',e=>{
    if(!active||!look||look.id!==e.pointerId)return;
    yaw-=(e.clientX-look.x)*.0058;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-look.y)*.0058,-1.48,1.48);
    look.x=e.clientX;look.y=e.clientY;syncCamera();
  });
  const finishLook=e=>{if(e.pointerId===look?.id)look=null;};
  for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,finishLook);
  document.addEventListener('pointerlockchange',()=>{
    locked=document.pointerLockElement===el;clearKeys();
    if(active&&!touchWalking){if(!locked)leave();else status.textContent=instruction;}
  });
  document.addEventListener('pointerlockerror',()=>{if(active&&!touchWalking)status.textContent='请点击场景以启用鼠标转向；Esc 退出';});
  document.addEventListener('mousemove',e=>{if(!active||!locked)return;yaw-=e.movementX*0.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*0.0022,-1.48,1.48);syncCamera();});
  document.addEventListener('keydown',e=>{
    if(!active)return;if(e.code==='Escape'){e.preventDefault();leave();return;}
    if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();if(locked||touchWalking)keys.add(e.code);}
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',clearKeys);
  window.addEventListener('pagehide',clearKeys);
  function resetTouch(){if(touchWalking)clearKeys();}
  window.addEventListener('resize',resetTouch);
  window.addEventListener('orientationchange',resetTouch);
  // 系统手势和切后台均可能中断两个触点中的一个。
  window.addEventListener('touchcancel',resetTouch,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys();});
  function tick(time) {
    if(!active||(!locked&&!touchWalking)){lastTime=null;return;}
    const dt=lastTime===null?0:Math.min(0.05,Math.max(0,(time-lastTime)/1000));lastTime=time;if(!dt)return;
    let forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),right=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    if(touchWalking){right+=axisX;forward-=axisY;}
    const magnitude=Math.hypot(forward,right);if(magnitude>1){forward/=magnitude;right/=magnitude;}
    if(!forward&&!right&&body.grounded)return;
    const speed=(touchWalking&&fast)||keys.has('ShiftLeft')||keys.has('ShiftRight')?7.0:4.0;
    world.move(body,(-Math.sin(yaw)*forward+Math.cos(yaw)*right)*speed*dt,(-Math.cos(yaw)*forward-Math.sin(yaw)*right)*speed*dt,dt);syncCamera();
  }
  return {enter,leave,tick,starts,get active(){return active;},getWorld(){if(!world)world=createWalkingWorld();return world;},getBody(){return body;}};
}
firstPerson=createFirstPersonController();

// ---------- src/ui/views.js ----------
/* 照片、航拍和视频机位。视角离开时恢复各自的镜头参数，防止沿用上一个特写的视场角。 */
function campusPose(eye,target,fov=54,roll=0){
  if(firstPerson?.active)firstPerson.leave(false);
  camera.fov=fov;camera.near=.16;camera.updateProjectionMatrix();
  setView(...eye,...target,roll);
}
function seniorPose(eye,target,fov=54,roll=0){
  campusPose(seniorWorldPoint(...eye).toArray(),seniorWorldPoint(...target).toArray(),fov,roll);
}
function campusHome(){
  const aspect=window.innerWidth/window.innerHeight;
  if(aspect<.83){
    // 竖屏沿长轴构图，运动场两端的教学楼都能入画。
    const k=Math.max(1,Math.min(1.57,.566/aspect));
    campusPose([-58*k,395*k,112*k],[-5,0,8],62);
  }else{
    const s=Math.min(1.86,Math.max(1,1.51/aspect));
    campusPose([-273*s,264*s,-65*s],[-9,2,1],44);
  }
  view.home=true;
}
{
  if(!location.hash || location.hash==='#home')campusHome();
  const btnA = document.getElementById('viewA');
  const btnB = document.getElementById('viewB');
  if (btnA) btnA.addEventListener('click', () => campusPose([42.1,16.55,61.3],[14.6,18.1,-78.36],33.2,.62));
  if (btnB) btnB.addEventListener('click', () => campusPose([31.9,24.86,-134],[-40.6,17.6,-5.7],46,.38));
  if (location.hash === '#b') campusPose([31.9,24.86,-134],[-40.6,17.6,-5.7],46,.38);
  if(location.hash==='#a')campusPose([42.1,16.55,61.3],[14.6,18.1,-78.36],33.2,.62);
  const btnC = document.getElementById('viewC');
  if (btnC) btnC.addEventListener('click', () => setView(12, 38, 50, 0, 8, 132));
  if (location.hash === '#c') setView(12, 38, 50, 0, 8, 132);
  const btnD = document.getElementById('viewD');
  if (btnD) btnD.addEventListener('click', () => campusPose([-5,23,-14],[23,12,-128],40));
  if (location.hash === '#d') campusPose([-5,23,-14],[23,12,-128],40);
  const btnJuniorPlatform=document.getElementById('viewJuniorPlatform');
  function juniorPlatformPlan(){campusPose([29,113,-118.9],[29,0,-119],49);}
  if(btnJuniorPlatform)btnJuniorPlatform.addEventListener('click',juniorPlatformPlan);
  if(location.hash==='#junior-platform')juniorPlatformPlan();
  const btnJuniorFront=document.getElementById('viewJuniorPlatformFront');
  function juniorPlatformFront(){campusPose([20,3,-47],[46,11,-128],39);}
  if(btnJuniorFront)btnJuniorFront.addEventListener('click',juniorPlatformFront);
  if(location.hash==='#junior-platform-front')juniorPlatformFront();
  const btnJuniorPhoto=document.getElementById('viewJuniorPhoto');
  function juniorPhotoView(){campusPose([20.87,20.31,-85.66],[-4.81,9.45,-126],40.74);}
  if(btnJuniorPhoto)btnJuniorPhoto.addEventListener('click',juniorPhotoView);
  if(location.hash==='#junior-photo')juniorPhotoView();
  const btnE = document.getElementById('viewE');
  if (btnE) btnE.addEventListener('click', () => setView(-5, 22, 35, -80, 6, 0));
  if (location.hash === '#e') setView(-5, 22, 35, -80, 6, 0);
  const btnS = document.getElementById('viewS');
  if (btnS) btnS.addEventListener('click', () => campusPose([-35.5,7.7,1.85],[0,-.84,.38],42));
  if (location.hash === '#s') campusPose([-35.5,7.7,1.85],[0,-.84,.38],42);
  const btnN = document.getElementById('viewN');
  if (btnN) btnN.addEventListener('click', () => setView(-55, 12, -75, 55, 6, 25));
  if (location.hash === '#n') setView(-55, 12, -75, 55, 6, 25);
  const btnDetail = document.getElementById('viewDetail');
  if (btnDetail) btnDetail.addEventListener('click', () => setView(4, 38, -24, 60, 3, 8));
  if (location.hash === '#detail') setView(4, 38, -24, 60, 3, 8);
  const btnHills = document.getElementById('viewHills');
  if (btnHills) btnHills.addEventListener('click', () => setView(-100, 135, -140, 60, 5, 25));
  if (location.hash === '#hills') setView(-100, 135, -140, 60, 5, 25);
  const btnNE = document.getElementById('viewNE');
  if (btnNE) btnNE.addEventListener('click', () => setView(102, 166, -198, -15, 6, 15));
  if (location.hash === '#ne') setView(102, 166, -198, -15, 6, 15);
  const btnInterior = document.getElementById('viewInterior');
  if (btnInterior) btnInterior.addEventListener('click', () => campusPose([-49.26,1.76,28.51],[-58,2.89,7],62));
  if (location.hash === '#interior') campusPose([-49.26,1.76,28.51],[-58,2.89,7],62);
  const btnLink = document.getElementById('viewLink');
  if (btnLink) btnLink.addEventListener('click', () => campusPose([-12,23,59],[-51,2,69],50));
  if (location.hash === '#link') campusPose([-12,23,59],[-51,2,69],50);
  const btnScreenPlan=document.getElementById('viewScreenPlan');
  if(btnScreenPlan)btnScreenPlan.addEventListener('click',()=>{const p=seniorWorldPoint(SENIOR_FORECOURT_FEATURES.originX,0,SENIOR_FORECOURT_FEATURES.originZ);setView(p.x-5,38,p.z+0.01,p.x-5,0,p.z);});
  if(location.hash==='#screen-plan'){const p=seniorWorldPoint(SENIOR_FORECOURT_FEATURES.originX,0,SENIOR_FORECOURT_FEATURES.originZ);setView(p.x-5,38,p.z+0.01,p.x-5,0,p.z);}
  const btnMuseum=document.getElementById('viewMuseum');
  function museumView(){const p=seniorWorldPoint(9,2.8,-27.2),t=seniorWorldPoint(26,2.9,-24.8);setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  if(btnMuseum)btnMuseum.addEventListener('click',museumView);
  if(location.hash==='#museum')museumView();
  const btnScreen=document.getElementById('viewScreen');
  if(btnScreen)btnScreen.addEventListener('click',()=>{const p=seniorWorldPoint(SENIOR_FORECOURT_FEATURES.originX,0,SENIOR_FORECOURT_FEATURES.originZ);setView(p.x-24,3.0,p.z-3, p.x,2.8,p.z-3);});
  if(location.hash==='#screen'){const p=seniorWorldPoint(SENIOR_FORECOURT_FEATURES.originX,0,SENIOR_FORECOURT_FEATURES.originZ);setView(p.x-24,3.0,p.z-3, p.x,2.8,p.z-3);}
  const btnEntrySteps = document.getElementById('viewEntrySteps');
  if (btnEntrySteps) btnEntrySteps.addEventListener('click', () => setView(-47, 16, 60, -20, 2, 99));
  if (location.hash === '#entry-steps') setView(-47, 16, 60, -20, 2, 99);
  const btnEntryPhoto=document.getElementById('viewEntryPhoto');
  function entryPhotoView(){seniorPose([-17.91,6.07,-45.58],[-18.20,4.51,-16],30.90);}
  if(btnEntryPhoto)btnEntryPhoto.addEventListener('click',entryPhotoView);
  if(location.hash==='#entry-photo')entryPhotoView();
  function seniorColonnadeView(){const p=seniorWorldPoint(-15.5,3.65,-5.8),t=seniorWorldPoint(25,3.45,-11.5);camera.fov=55;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnColonnade=document.getElementById('viewSeniorColonnade');
  if(btnColonnade)btnColonnade.addEventListener('click',seniorColonnadeView);
  if(location.hash==='#senior-colonnade')seniorColonnadeView();
  function seniorHallView(){const p=seniorWorldPoint(-18.0,3.55,-2.6),t=seniorWorldPoint(-18.0,3.50,-18.5);camera.fov=56;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnSeniorHall=document.getElementById('viewSeniorHall');
  if(btnSeniorHall)btnSeniorHall.addEventListener('click',seniorHallView);
  if(location.hash==='#senior-hall')seniorHallView();
  function infirmaryView(){const p=seniorWorldPoint(31.5,3.58,-5.8),t=seniorWorldPoint(42.85,3.40,-7.8);camera.fov=58;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnInfirmary=document.getElementById('viewInfirmary');
  if(btnInfirmary)btnInfirmary.addEventListener('click',infirmaryView);
  if(location.hash==='#infirmary')infirmaryView();
  function infirmaryGardenView(){const y=SENIOR_ENTRY.landingY+1.64,p=seniorWorldPoint(33.2,y,1.6),t=seniorWorldPoint(45.5,y-.04,4.8);camera.fov=58;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnInfirmaryGarden=document.getElementById('viewInfirmaryGarden');
  if(btnInfirmaryGarden)btnInfirmaryGarden.addEventListener('click',infirmaryGardenView);
  if(location.hash==='#infirmary-garden')infirmaryGardenView();
  function secondRowHallView(){const y=SENIOR_ENTRY.landingY+1.52,p=seniorWorldPoint(-17.5,y,26.3),t=seniorWorldPoint(35.0,y-.06,26.3);camera.fov=58;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnSecondRowHall=document.getElementById('viewSecondRowHall');
  if(btnSecondRowHall)btnSecondRowHall.addEventListener('click',secondRowHallView);
  if(location.hash==='#second-row-hall')secondRowHallView();
  function seniorBridgeView(){const y=SENIOR_ENTRY.landingY+1.62,p=seniorWorldPoint(-18.0,y,-14.0),t=seniorWorldPoint(-19.5,y-.06,16.5);camera.fov=60;camera.updateProjectionMatrix();setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnSeniorBridge=document.getElementById('viewSeniorBridge');
  if(btnSeniorBridge)btnSeniorBridge.addEventListener('click',seniorBridgeView);
  if(location.hash==='#senior-bridge')seniorBridgeView();
  const btnGinkgo = document.getElementById('viewGinkgo');
  if(btnGinkgo)btnGinkgo.addEventListener('click',()=>{const p=seniorWorldPoint(48,70,10.5),t=seniorWorldPoint(0,7,10.5);setView(p.x,p.y,p.z,t.x,t.y,t.z);});
  if(location.hash==='#ginkgo'){const p=seniorWorldPoint(48,70,10.5),t=seniorWorldPoint(0,7,10.5);setView(p.x,p.y,p.z,t.x,t.y,t.z);}
  const btnEastEnd=document.getElementById('viewEastEnd');
  if(btnEastEnd)btnEastEnd.addEventListener('click',()=>{seniorPose([12.33,8.31,9.45],[49.55,11.7,9.79],59.95);});
  if(location.hash==='#east-end'){seniorPose([12.33,8.31,9.45],[49.55,11.7,9.79],59.95);}
  const btnGallery = document.getElementById('viewGallery');
  if(btnGallery)btnGallery.addEventListener('click',()=>{seniorPose([-6.9,10.29,10.65],[48.34,9.80,10.93],53);});
  if(location.hash==='#gallery'){seniorPose([-6.9,10.29,10.65],[48.34,9.80,10.93],53);}
  const btnSeniorRows = document.getElementById('viewSeniorRows');
  if (btnSeniorRows) btnSeniorRows.addEventListener('click', () => setView(-106, 124, 17, 7, 14, 154));
  if (location.hash === '#senior-rows') setView(-106, 124, 17, 7, 14, 154);
  const btnForecourt = document.getElementById('viewForecourt');
  if (btnForecourt) btnForecourt.addEventListener('click', () => setView(-64, 144, 20, 12, 4, 126));
  if (location.hash === '#forecourt') setView(-64, 144, 20, 12, 4, 126);
  const btnLake = document.getElementById('viewLake');
  const btnEastPhoto=document.getElementById('viewEastPhoto');
  function eastPhotoView(){campusPose([-16.5,6.9,36.5],[56,13.54,55.92],29);}
  if(btnEastPhoto)btnEastPhoto.addEventListener('click',eastPhotoView);
  if(location.hash==='#east-photo')eastPhotoView();
  const btnEastOpen=document.getElementById('viewEastOpen');
  function eastOpenView(){const a=eastCourtPlanPoint(87,55),b=eastCourtPlanPoint(104,52.2);setView(a[0],5.4,a[1],b[0],11.8,b[1]);}
  if(btnEastOpen)btnEastOpen.addEventListener('click',eastOpenView);
  if(location.hash==='#east-open-link')eastOpenView();
  const btnEastPlan=document.getElementById('viewEastPlan');
  function eastPlanView(){campusPose([82,93,55.01],[82,0,55],47);}
  if(btnEastPlan)btnEastPlan.addEventListener('click',eastPlanView);
  if(location.hash==='#east-plan')eastPlanView();
  const btnTerrace=document.getElementById('viewEastTerrace');
  function terraceView(){const a=eastCourtPlanPoint(91,65),b=eastCourtPlanPoint(106,67);setView(a[0],10.4,a[1],b[0],8.0,b[1]);}
  if(btnTerrace)btnTerrace.addEventListener('click',terraceView);
  if(location.hash==='#east-terrace')terraceView();
  function eastOfficeView(){const a=eastCourtPlanPoint(94,56),b=eastCourtPlanPoint(76.3,48.8);setView(a[0],9.8,a[1],b[0],8.4,b[1]);}
  const btnOffice=document.getElementById('viewEastOffice');
  if(btnOffice)btnOffice.addEventListener('click',eastOfficeView);
  if(location.hash==='#east-office')eastOfficeView();
  function eastUnderBridgeView(){const a=eastCourtPlanPoint(89,59),b=eastCourtPlanPoint(75.8,56);setView(a[0],5.25,a[1],b[0],5.10,b[1]);}
  const btnUnder=document.getElementById('viewEastUnderBridge');
  if(btnUnder)btnUnder.addEventListener('click',eastUnderBridgeView);
  if(location.hash==='#east-under-bridge')eastUnderBridgeView();
  const btnEntryBridge=document.getElementById('viewEastEntryBridge');
  function entryBridgeView(){const a=eastCourtPlanPoint(96,65),b=eastCourtPlanPoint(74.8,59.5);setView(a[0],15.8,a[1],b[0],7.6,b[1]);}
  if(btnEntryBridge)btnEntryBridge.addEventListener('click',entryBridgeView);
  if(location.hash==='#east-entry-bridge')entryBridgeView();
  function eastTerraceDoorView(){const a=eastCourtPlanPoint(76.25,50.8),b=eastCourtPlanPoint(75.9,45.2);setView(a[0],12.8,a[1],b[0],12.1,b[1]);}
  const btnTerraceDoor=document.getElementById('viewEastTerraceDoor');
  if(btnTerraceDoor)btnTerraceDoor.addEventListener('click',eastTerraceDoorView);
  if(location.hash==='#east-terrace-door')eastTerraceDoorView();
  const btnEastInner=document.getElementById('viewEastInner');
  const eastInnerViews=[[81,5.4,68,106,8.5,49],[84,5.3,72.7,105.3,8,49.5],[87,6.5,67.7,104.1,10.5,48.5],[79,5.3,72.7,106.3,9,49.5]];
  let eastInnerViewIndex=0;
  function eastInnerView(){
    const p=eastInnerViews[eastInnerViewIndex],a=eastCourtPlanPoint(p[0],p[2]),b=eastCourtPlanPoint(p[3],p[5]);
    if(eastInnerViewIndex===1)campusPose([77.1,5.17,66.71],[100.58,8.44,49.9],74.4);
    else campusPose([a[0],p[1],a[1]],[b[0],p[4],b[1]],54);
    if(btnEastInner)btnEastInner.title='高二内湖向东 '+(eastInnerViewIndex+1)+'/4';
    eastInnerViewIndex=(eastInnerViewIndex+1)%4;
  }
  if(btnEastInner)btnEastInner.addEventListener('click',eastInnerView);
  if(location.hash==='#east-inner'||location.hash==='#east-shore'){
    eastInnerViewIndex=location.hash==='#east-shore'?1:0;eastInnerView();
  }
  const btnSouthAerial=document.getElementById('viewSouthAerial');
  function southAerialView(){campusPose([-153.7,108.72,98.53],[-76.236,45.5,99.8],49.6);}
  if(btnSouthAerial)btnSouthAerial.addEventListener('click',southAerialView);
  if(location.hash==='#south-aerial')southAerialView();
  if (btnLake) btnLake.addEventListener('click', () => campusPose([29,60,17],[81,4,59],46));
  if (location.hash === '#lake') campusPose([29,60,17],[81,4,59],46);
  const btnSouthGarden = document.getElementById('viewSouthGarden');
  if (btnSouthGarden) btnSouthGarden.addEventListener('click', () => campusPose([-39,53,85],[15,4,103],48));
  if (location.hash === '#south-garden') campusPose([-39,53,85],[15,4,103],48);
  const btnStageSE = document.getElementById('viewStageSE');
  if (btnStageSE) btnStageSE.addEventListener('click', () => setView(28, 2.4, -23, 52, 13, 75));
  if (location.hash === '#stage-se') setView(28, 2.4, -23, 52, 13, 75);
  const btnNorth = document.getElementById('viewNorth');
  if (btnNorth) btnNorth.addEventListener('click', () => setView(30, 135, -155, 20, 4, 45));
  if (location.hash === '#north') setView(30, 135, -155, 20, 4, 45);
  const compareCamera=/(?:\?|&)compareCamera=([^&]+)/.exec(location.search||'');
  if(compareCamera){let p=[];try{p=decodeURIComponent(compareCamera[1]).split(',').map(Number);}catch(_){}if([7,8].includes(p.length)&&p.every(Number.isFinite)&&p[6]>5&&p[6]<150){camera.fov=p[6];camera.updateProjectionMatrix();setView(...p.slice(0,6),p[7]||0);}}
  const appearanceToggle=document.getElementById('appearanceToggle');
  if(appearanceToggle){
    appearanceToggle.textContent=campusAppearance.mode==='original'?'切换优化画质':'对比原版画质';
    appearanceToggle.addEventListener('click',()=>{
      const url=new URL(location.href);url.searchParams.set('appearance',campusAppearance.mode==='original'?'all':'original');
      url.searchParams.set('compareCamera',[...camera.position.toArray(),...view.target.toArray(),camera.fov,view.roll].map(v=>v.toFixed(5)).join(','));location.href=url.href;
    });
  }
}
