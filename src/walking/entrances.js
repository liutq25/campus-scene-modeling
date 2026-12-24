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
