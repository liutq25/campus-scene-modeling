/* 3、4 号片中倒计时牌左右有细瘦的银杏。分枝按实拍的疏叶状态生成，
 * 保留从两侧看向楼梯和走廊的视线。树高由画面推算，树种沿用原工程。 */
function buildSeniorGinkgo(parent,trees,base,stairBed){
  const V=THREE.Vector3,vertical=new V(0,1,0);
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  material.userData.botanical=true;
  function template(seed){
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const p=[],tints=[],ix=[];
    const colors=[0x514133,0x645039,0x6c5541,0x42372e,0xd5b03a,0xc88a21,0x9a932d,0xe5c558]
      .map(c=>new THREE.Color(c).convertSRGBToLinear());
    function vertex(v,i,amount=1){
      const c=colors[i];p.push(v.x,v.y,v.z);
      tints.push(c.r*amount,c.g*amount,c.b*amount);
    }
    const tangent=a=>new V(Math.cos(a),0,Math.sin(a));
    // 相邻枝段的圆环共用一组顶点。末梢自然收细，侧枝都沿母枝插值定位。
    function stem(points,radii,steps=4){
      let side=new V(1,0,0);
      const tint=Math.floor(rand()*3);
      for(let j=0;j<points.length;j++){
        const along=points[Math.min(points.length-1,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize();
        const cross=along.clone().cross(side).normalize();
        side=cross.clone().cross(along).normalize();
        const base=p.length/3;
        for(let k=0;k<steps;k++){
          const a=2*Math.PI*k/steps;
          const v=points[j].clone().addScaledVector(side,radii[j]*Math.cos(a)).addScaledVector(cross,radii[j]*Math.sin(a));
          vertex(v,tint,.8+rand()*.28);
          if(j){
            const l=base+k,r=base+(k+1)%steps;
            ix.push(l-steps,r-steps,l,l,r-steps,r);
          }
        }
      }
    }
    function fan(origin,a){
      const dir=tangent(a).multiplyScalar(.82).addScaledVector(vertical,rand()-.20).normalize();
      const cross=tangent(a+Math.PI/2).addScaledVector(vertical,rand()-.5).normalize();
      const size=.134+rand()*.092,tint=4+Math.floor(rand()*4),i=p.length/3;
      vertex(origin,tint,.69);
      for(let k=0;k<=4;k++){
        const alpha=.485*(k-2);
        const v=origin.clone().addScaledVector(dir,size*(Math.cos(alpha)-(k===2?.16:0)))
          .addScaledVector(cross,size*Math.sin(alpha)*.64);
        vertex(v,tint,1+rand()*.14);
        if(k)ix.push(i,i+k,i+k+1);
      }
    }
    const trunk=[new V(0,0,0),new V(.04,1,0),new V(-.01,3.5,0),new V(.065,5,0),new V(.12,6.6,.08),new V(.08,7.15,-.01)];
    stem(trunk,[.145,.11,.074,.054,.027,.006],8);
    for(let j=0;j<19;j++){
      const t=(j+rand()*.55)/19,a=j*2.39996+rand()*.45,y=1.78+4.96*t;
      const k=trunk.findIndex(v=>v.y>y);
      const root=trunk[k-1].clone().lerp(trunk[k],(y-trunk[k-1].y)/(trunk[k].y-trunk[k-1].y));
      const span=(1.75+.46*Math.sin(4.1*t)-.91*t)*(.84+rand()*.41);
      const rise=(.93+rand()*.97)*(1-.47*t),arm=[root],direction=tangent(a),across=tangent(a+Math.PI/2);
      for(let n=1;n<=5;n++){
        const f=n/5;
        arm.push(root.clone().addScaledVector(direction,f*span).addScaledVector(vertical,rise*(.51*f+.49*f*f))
          .addScaledVector(across,(rand()-.46)*.26));
      }
      const radius=.057*(1-.66*t);
      stem(arm,[1,.83,.63,.4,.22,.07].map(v=>v*radius),5);
      for(let b=0;b<7;b++){
        const d=.85+rand()*.32+.52*b,index=Math.floor(d),joint=arm[index].clone().lerp(arm[index+1],d-index);
        const turn=b%2?1:-1,angle=a+turn*(.35+rand()*1.19);
        const delta=tangent(angle).multiplyScalar(.24+rand()*.57).addScaledVector(vertical,.17+rand()*.70);
        const knot=joint.clone().addScaledVector(delta,.6).addScaledVector(vertical,-.054);
        const end=joint.clone().add(delta);
        stem([joint,knot,end],[.017,.009,.0028]);
        for(let s=-1;s<=1;s+=2){
          const split=knot.clone().addScaledVector(tangent(angle+s*.91),.15+rand()*.19).addScaledVector(vertical,.10+rand()*.31);
          stem([knot,split],[.007,.0024],3);
          // 叶柄位于短枝端点，每个叶簇共用同一着生点。
          if(rand()<.86)for(let m=0;m<6;m++)fan(split,m*1.57+angle+rand()*.37);
        }
        if(rand()<.84)for(let m=0;m<6;m++)fan(end,m*2.08+angle);
      }
    }
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geom.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));geom.setIndex(ix);
    geom.computeVertexNormals();geom.computeBoundingSphere();return geom;
  }
  const templates=[157349,847684,49871].map(template);
  const trunk=new THREE.CylinderGeometry(.08,.132,2.3,7).translate(0,1.15,0);
  trees.forEach(([x,z,h],i)=>{
    const tree=new THREE.Mesh(templates[i%3],material);
    tree.name='银杏内院银杏主干与细分枝';
    tree.position.set(x,base+.10,z);tree.rotation.y=2.41*i;
    const s=h/7.15;tree.scale.set(.83+.12*Math.sin(i*7.9),s,.94+.088*Math.sin(i*4.2));
    // 只把西侧两株向梯井内伸出的枝梢收回墙外。保留树干、随机种子和其余分枝。
    stairBed.trimBranches(tree);
    tree.userData.foliageCollisionGeometry=trunk;
    tree.userData.botanicalDetail={ginkgo:true,height:h,branchCount:19};
    tree.castShadow=true;tree.receiveShadow=true;
    parent.add(tree);
  });
}

// 9.mp4 29.20-32.93 秒，A039、A061、A087。以庭院两端和中桥为边界，用错层叶片构成修剪图案。
function plantSeniorGarden(parent,C){
  const y=C.groundY;
  let seed=157349;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const paint=color=>new THREE.MeshLambertMaterial({color});
  const earth=paint(0x6b583e),curb=paint(0xc4c1b6),leaf=paint(0xffffff);
  leaf.userData.botanical=true;
  const g=new THREE.Group();g.name='高三中央花圃与菱形绿篱';parent.add(g);
  const blocks=[[C.bridgeX1+2.2,34.32],[-44.68,C.bridgeX0-2.2]];
  const coarse=[],ground=[],small=[],ball=[];
  const z0=4.02,z1=17.48,cz=(z0+z1)/2;
  // 入口梯间只占西侧花带背面。沿原边石折回，保留靠正门一截和整个东侧花带。
  const stairBed=seniorStairBed(C),{cutX,cutZ}=stairBed;
  for(const [i,[a,b]]of blocks.entries()){
    const mid=(a+b)/2,L=b-a;
    const bed=(l,r,p,q)=>campusBox(g,'银杏庭院连续种植土',(l+r)/2,y+.056,(p+q)/2,r-l,.106,q-p,earth);
    const rim=(l,r,z)=>campusBox(g,'银杏种植带浅色边石',(l+r)/2,y+.081,z,r-l+.16,.154,.14,curb);
    const edge=(x,l,r)=>campusBox(g,'银杏树池端部边石',x,y+.081,(l+r)/2,.16,.154,r-l,curb);
    if(i){bed(a,cutX,z0,z1);bed(cutX,b,z0,cutZ);rim(cutX,b,cutZ);edge(cutX,cutZ,z1);}
    else{
      // 东侧主梯半层落在花带末端。两条直边只收进到弧台投影外。
      bed(a,29.16,z0,z1);bed(29.16,b,z0,8.15);bed(29.16,b,14.72,z1);
      for(const z of [8.15,14.72])rim(29.16,b,z);
      edge(29.16,8.15,14.72);
    }
    rim(a,b,z0);rim(a,i?cutX:b,z1);edge(a,z0,z1);edge(b,z0,i?cutZ:8.15);
    if(!i)edge(b,14.72,z1);
    for(const z of [z0+.99,z1-.99]){
      const n=i?6:16;
      for(let j=0;j<n;j++){
        const x=a+(j+.5)*L/n;
        const r=.90+random()*.20;
        ball.push([x,y+.676,z,r*1.18,.66+random()*.30,r,[0x622f38,0x542439,0x3b2734,0x4e3b40][j%4]]);
      }
    }
    for(const [x,z]of [[a+1.46,cz],[b-1.52,cz],[b-2.68,cz+1.54],[a+2.42,cz-1.57]])
      ball.push([x,y+.69,z,1.04,.88,.95,0x416136]);
    if(!i)for(const [x,z,r]of [[1.48,9.82,1.05],[1.34,11.97,1.25],[3.78,12.62,.78],[29.43,10.15,1.01]])
      ball.push([x,y+.83,z,r,r*.93,r,0x507246]);
    const cx=i?mid:16,rx=i?7.85:12.7,rz=i?3.83:4.18;
    function diamond(x,z){return Math.abs((x-cx)/rx)+Math.abs((z-cz)/rz);}
    for(let j=0;j<=Math.ceil(rx/.31)*2;j++){
      const x=cx-rx+j*.31;
      for(let z=cz-rz;z<=cz+rz;z+=.302){
        const t=diamond(x,z);if(t>1.0)continue;
        const dx=(x-cx)/rx,dz=(z-cz)/rz;
        const bright=(t>.57&&t<.706)||(Math.abs(dx+dz)<.082&&t<.38)||(Math.abs(dx-dz)<.084&&t<.25);
        const h=(bright?1.03:.83)+.07*random();
        small.push([x+random()*.062,y+h,z+random()*.073,.31,.20,.28,
          bright?[0xb9dc56,0x9dd449,0xadd955][Math.floor(random()*3)]:[0x447744,0x32643b,0x48844b][Math.floor(random()*3)]]);
        if(t>.858)coarse.push([x,y+.45,z,.375,.48,.345,0x294f2c]);
      }
    }
    // 露土区只留低密度地被，两侧草线更密。保留平台外侧整条走道。
    for(let x=a+.27;x<b-.22;x+=.325)for(let z=z0+.25;z<z1-.2;z+=.305){
      const edge=Math.min(z-z0,z1-z,x-a,b-x);
      if(diamond(x,z)<.99||edge>1.33&&random()<.58)continue;
      const sc=.69+random()*.49;
      ground.push([x+(random()-.5)*.18,y+.10,z+(random()-.5)*.13,sc*1.22,sc,sc*1.22,
        [0x498133,0x629239,0x536b30,0x698b41][Math.floor(random()*4)]]);
    }
  }
  function scatter(name,geometry,values,collide){
    // 保留每株原有的转角取样序列，不让局部修剪改变其它花木。
    const angles=values.map(()=>random()*6.28);
    const keep=values.map(([x,h,z,w,b,d])=>{
      const r=(values===ground?.35:1.06)*Math.max(w,d);
      // 4.mp4 0.30 s、14.mp4 4.87 s：牌面前只见低矮地被，球灌在侧后。
      // 只剔除两株压住牌面的重叠球灌，保留随机序列和牌外全部位置。
      if(values===ball&&x< -8.44&&x> -11.2&&Math.abs(z-cz)<2.1)return false;
      return stairBed.outside(x,z,r);
    });
    const m=new THREE.InstancedMesh(geometry,leaf,keep.filter(Boolean).length),dummy=new THREE.Object3D(),tint=new THREE.Color();
    let index=0;
    m.name=name;
    if(!collide)m.userData.noCollision=true;
    for(const [i,[x,h,z,w,b,d,color]]of values.entries()){
      if(!keep[i])continue;
      dummy.position.set(x,h,z);dummy.rotation.y=angles[i];dummy.scale.set(w,b,d);dummy.updateMatrix();
      m.setMatrixAt(index,dummy.matrix);m.setColorAt(index,tint.setHex(color));index++;
    }
    m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;g.add(m);
    return m;
  }
  const orb=new THREE.IcosahedronGeometry(1,2),verts=orb.getAttribute('position');
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),z=verts.getZ(i),v=verts.getY(i);
    const k=1+.055*Math.sin(x*29+z*37+v*21)*Math.cos(z*17-x*24);
    verts.setXYZ(i,x*k,v*k,z*k);
  }
  orb.computeVertexNormals();
  const spheres=scatter('紫叶球灌与端部绿球',orb,ball,true);
  const low=new THREE.IcosahedronGeometry(1,0);
  scatter('花圃深绿篱边',low,coarse,true);
  const canopy=scatter('黄绿菱形修剪篱冠',new THREE.IcosahedronGeometry(1,1),small,false);
  const blade=[];
  for(let j=0;j<9;j++){
    const a=j*2.40,h=.225+random()*.21,c=Math.cos(a),s=Math.sin(a);
    const at=(t,k)=>[c*.242*t-s*.022*k,h*Math.sin(t*1.98),s*.242*t+c*.022*k];
    blade.push(...at(0,-1),...at(0,1),...at(.61,1),...at(0,-1),...at(.61,1),...at(.61,-1),
      ...at(.61,-1),...at(.61,1),...at(1,0));
  }
  const grass=new THREE.BufferGeometry();grass.setAttribute('position',new THREE.Float32BufferAttribute(blade,3));grass.computeVertexNormals();
  const turf=scatter('银杏树下沿边条叶草本',grass,ground,false);turf.material.side=THREE.DoubleSide;
  g.userData.beds={blocks,z0,z1,diamond:[16,cz,12.7,4.18],westNotch:[cutX,cutZ],ground:turf.count,shrubs:spheres.count,crowns:canopy.count,estimate:true};
  batchStaticBoxes(g);
  buildSeniorGinkgo(parent,C.trees,y,stairBed);
}
