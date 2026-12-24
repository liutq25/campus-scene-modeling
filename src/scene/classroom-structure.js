/* 教学楼层板。平面先按实际楼体轮廓（包括弧面和内湖的折线）剖分。
 * 首层落在已有台基/架空层顶板上，其余层共用同一块板的上、下两面。
 * 不生成跨层外壳。外墙本身由 classroom-layout 中的窗台、窗间墙和过梁组成。
 */
function classroomPlates(parent,name,outline,base,floorH,count,options={}){
  const {offset=0,thickness=.2,firstSkin=.012,east=false}=options;
  const points=[];
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[x1,z1]=outline[(i+1)%outline.length];
    const n=east?Math.max(1,Math.ceil(Math.hypot(x1-x,z1-z)/.48)):1;
    for(let j=0;j<n;j++){
      const p=east?eastLocalCourtPoint(x+(x1-x)*j/n,z+(z1-z)*j/n):[x,z];
      points.push(new THREE.Vector2(p[0],-p[1]));
    }
  }
  const shape=new THREE.Shape(points);shape.closePath();
  const plate=new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
  plate.rotateX(-Math.PI/2);
  const {position:p,normal:n}=plate.attributes;
  const xyz=[],normal=[],uv=[],colors=[],levels=[];
  for(let f=0;f<=count;f++){
    const y=f*floorH+(f===count?0:offset),h=f?thickness:firstSkin;
    levels.push(base+y);
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),z=p.getZ(k),ny=n.getY(k);
      xyz.push(x,y-h+p.getY(k)*h,z);
      normal.push(n.getX(k),ny,n.getZ(k));
      // 板底刷白，不把水磨石伸缩缝包到教室天花和梁侧。
      if(ny>.6)uv.push(x/2,-z/2);
      else uv.push(.303,.713);
      if(ny>.6)colors.push(.61,.59,.53);
      else if(ny<-.6)colors.push(.93,.93,.90);
      else colors.push(.79,.78,.72);
    }
  }
  plate.dispose();
  const geometry=new THREE.BufferGeometry();
  for(const [key,a,size] of [['position',xyz,3],['normal',normal,3],['uv',uv,2],['color',colors,3]])
    geometry.setAttribute(key,new THREE.Float32BufferAttribute(a,size));
  if(!classroomPlates.terrazzo){
    // 地面只有石粒和分仓缝，空间、光照遮挡和陈设全部由几何产生。
    const surface=makeTex(512,512,(g,w,h)=>{
      g.fillStyle='#ecece9';g.fillRect(0,0,w,h);
      let seed=1103;
      const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      for(let i=0;i<5700;i++){
        g.fillStyle=['#c3c2be','#d1d0c8','#fafaf4','#a19e98','#f6f5ef'][i%5];
        const x=r()*w,y=r()*h,size=.67+2*r();
        g.fillRect(x,y,size,size*(.55+r()));
      }
      g.fillStyle='#b4b1a8';g.fillRect(0,0,w,1.8);g.fillRect(0,0,1.8,h);
    },[1,1]);
    classroomPlates.terrazzo=surface;
  }
  const material=new THREE.MeshLambertMaterial({map:classroomPlates.terrazzo,vertexColors:true,emissive:0x6f6b62,emissiveIntensity:.31});
  material.userData.campusSurfaceHint='concrete';
  const obj=new THREE.Mesh(geometry,material);
  obj.name=name;obj.position.y=base;
  obj.userData.classroomPlates={levels,thickness};
  if(east)obj.userData.eastMappedClassroom=true;
  obj.userData.noDoorCut=true;
  parent.add(obj);
  return obj;
}
function classroomRect(x0,x1,z0,z1){return [[x0,z0],[x1,z0],[x1,z1],[x0,z1]];}
