'use strict';

// ---------- src/scene/senior-ginkgo.js ----------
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
  const blocks=[[C.bridgeX1+2.2,44.68],[-44.68,C.bridgeX0-2.2]];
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
    else bed(a,b,z0,z1);
    rim(a,b,z0);rim(a,i?cutX:b,z1);edge(a,z0,z1);edge(b,z0,i?cutZ:z1);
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

// ---------- src/scene/rear-towers.js ----------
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

// ---------- src/scene/senior-road-gallery.js ----------
/* 临街连楼。二楼是平整的通厅，三楼会议室上方两排窗共用同一屋面。
 * 使用者确认连通关系。1 号片 14–18 秒可见两行双窗，2 号片约 24 秒可见两侧退台。
 * 门位、家具和四楼沿内院一侧的通行宽度为估算。 */
function makeSeniorRoadGallery(group,C,level,finish,paving,white,brick){
  const end=new THREE.Group();end.name='高三临街同层连廊';group.add(end);
  const T=SENIOR_TERRACE,maxX=T.inside,{north,south,meeting:M}=T;
  const mid=(north+south)/2,ys=[level(0),level(1)];
  const red=new THREE.MeshLambertMaterial({color:0x9c4b45,emissive:0x2b1214,emissiveIntensity:.45});
  red.userData.campusSurfaceHint='paint';
  const stone=new THREE.MeshLambertMaterial({color:0xbcb8ab});
  const frame=new THREE.MeshLambertMaterial({color:0xbcc4c2});
  const dark=new THREE.MeshLambertMaterial({color:0x3d4748});
  const clear=new THREE.MeshLambertMaterial({color:0x6a8994,transparent:true,opacity:.29,depthWrite:false});
  clear.userData.campusSurfaceHint='glass';
  const panel=new THREE.MeshLambertMaterial({color:0xf3f0e6,emissive:0x413e35,emissiveIntensity:.58});
  panel.userData.campusSurfaceHint='paint';
  const warm=new THREE.MeshLambertMaterial({color:0x895945});
  warm.userData.campusSurfaceHint='paint';
  const light=new THREE.MeshBasicMaterial({color:0xfffdea});
  const piece=(n,x0,x1,z0,z1,y,h,m)=>campusBox(end,'临街连廊'+n,(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,m);
  end.userData.connection={side:'西端',floors:2,startZ:C.z0,endZ:C.z1,floorOffset:ys[0],terraceY:level(4)};
  end.userData.levelGallery={level:ys,axis:mid,inner:M.second,street:M.glass};
  // 楼面从两侧门廊进入，一次切出凹角，不在栏下留旧梯井和半圆突台。
  // 外墙止于 x=-52.42，后退的两段与侧廊同高。首层内侧已有银杏庭院铺地。
  for(let f=0;f<2;f++){
    const y=ys[f],lip=f?M.second:-49.5;
    const points=[[M.glass,2.21],[-52.42,2.21],[-52.42,-2.16],[-49.5,-2.16],[-49.5,C.z0],
      [lip,C.z0],[lip,C.z1],[-49.5,C.z1],[-49.5,23.56],[-52.42,23.56],[-52.42,19.29],[M.glass,19.29]];
    const path=points.filter(([x,z],i)=>!i||x!==points[i-1][0]||z!==points[i-1][1]);
    const g=new THREE.ExtrudeGeometry(new THREE.Shape(path.map(([x,z])=>new THREE.Vector2(x,-z))),
      {depth:.213,bevelEnabled:false});g.rotateX(-Math.PI/2);
    const slab=new THREE.Mesh(g,f?finish:paving);
    slab.name='临街连廊整层通板';slab.position.y=y-.213;end.add(slab);
  }
  const y=ys[1];
  piece('内院封边梁',M.second-.145,M.second+.125,C.z0,C.z1,y-.1595,.319,white);
  piece('直线红砖栏板',M.second-.08,M.second+.083,C.z0,C.z1,y+.473,.946,brick);
  piece('直线内侧白砖',M.second-.123,M.second-.08,C.z0,C.z1,y+.479,.958,white);
  piece('通长石压顶',M.second-.151,M.second+.142,C.z0,C.z1,y+.988,.091,stone);
  // 无落地支柱。板底短梁和灯具不侵入首层通道。
  for(const z of [2.55,6.62,10.75,14.88,18.95])
    piece('底面浅梁',M.glass,M.second-.13,z-.106,z+.106,y-.30,.186,white);
  for(const z of [4.58,8.64,12.86,16.92])for(const x of [-55.68,-49.32]){
    piece('灯座',x-.614,x+.614,z-.097,z+.097,y-.241,.052,frame);
    piece('磨砂灯罩',x-.58,x+.58,z-.077,z+.077,y-.28,.035,light);
  }
  for(const [a,b]of [[2.21,north],[south,19.29]]){
    piece('临街窗下墙',M.glass-.18,M.glass,a,b,(ys[0]+y+.90)/2,y+.90-ys[0],white);
    piece('侧窗玻璃',M.glass-.122,M.glass-.063,a,b,y+1.955,2.11,clear);
    piece('侧窗上框',M.glass-.18,M.glass,a,b,y+3.079,.138,white);
    for(let k=0;k<=4;k++){
      const z=a+(b-a)*k/4;
      piece('侧窗金属竖框',M.glass-.16,M.glass-.035,z-.031,z+.031,y+1.955,2.11,frame);
    }
    piece('侧窗横框',M.glass-.16,M.glass-.035,a,b,y+2.57,.06,frame);
  }
  // 大挑檐上面与三楼窗台之间有一段封口。二楼玻璃内侧没有穿过走道的柱或栏。
  piece('临街窗上封板',M.glass-.20,M.glass,north,south,(M.canopy+level(2)-.213)/2,level(2)-.213-M.canopy,white);
  piece('三楼外窗下挑板',M.glass-.09,T.edges[2],north,south,level(2)-.126,.252,stone);
  piece('外挑板收边',M.glass-.143,M.glass+.041,north,south,level(2)+.042,.103,white);
  const room=new THREE.Group();room.name='高三临街会议室';group.add(room);
  const floor=level(2),roof=level(4)-.213,west=T.edges[2],east=M.east;
  const size=roof-floor;
  const box=(title,x,y,z,w,h,d,m)=>campusBox(room,'会议室'+title,x,y,z,w,h,d,m);
  room.userData.meeting={x0:west,x1:east,z0:north,z1:south,floor,roof,doors:M.doors,estimated:true};
  box('连续地面',(west+east)/2,floor-.1065,mid,east-west,.213,south-north,tiled(east-west,south-north));
  // 对盒状楼面按实际尺寸重复 60 厘米地砖，板底单独做浅色吊顶。
  function tiled(w,d){
    const mat=finish.clone();
    mat.map=finish.map.clone();mat.map.repeat.set(w/1.2,d/1.2);mat.map.needsUpdate=true;
    return mat;
  }
  const ceiling=new THREE.MeshLambertMaterial({color:0xfffbee,emissive:0x656158,emissiveIntensity:.5});
  ceiling.userData.campusSurfaceHint='paint';
  box('吸音吊顶',(west+east)/2,roof-.046,mid,east-west-.412,.098,south-north-.204,ceiling);
  for(const [w0,w1]of [[M.glass,west],[west,M.second]]){
    piece('通厅白色板底',w0,w1,2.225,19.275,floor-.265,.029,panel);
  }
  for(const z of [4.12,8.53,12.96,17.37])for(const x of [-55.68,-49.32]){
    piece('二楼灯座',x-.632,x+.632,z-.104,z+.104,floor-.304,.063,frame);
    piece('二楼乳白灯罩',x-.601,x+.601,z-.084,z+.084,floor-.35,.03,light);
  }
  // 街侧实墙在双窗的位置真正留洞，院侧亦保留采光。背后没有另一层不透光面。
  for(const [street,x] of [[true,west+.104],[false,east-.104]]){
    const w=3.06,h=1.62;
    let next=floor;
    for(const cy of [9.69,12.99]){
      const a=cy-h/2,b=cy+h/2;
      box('窗下墙',x,(next+a)/2,mid,.208,a-next,south-north,white);
      let left=north;
      for(const z of [mid-2.48,mid+2.48]){
        box('窗间墙',x,cy,(left+z-w/2)/2,.208,h,z-w/2-left,white);
        left=z+w/2;
        campusBox(room,street?'临街白墙内嵌双窗':'会议室内院采光窗',x,cy,z,.042,h,w,clear);
        for(let k=0;k<=5;k++)box('铝合金竖梃',x,cy,z+w*(k/5-.5),.11,h,k%5?.04:.084,frame);
        for(const dy of [-h/2,.442,h/2])box('铝合金横框',x,cy+dy,z,.125,.061,w,frame);
        box('窗沿',x+(street?-.05:.05),a-.033,z,.348,.071,w+.18,stone);
      }
      box('窗边墙',x,cy,(left+south)/2,.208,h,south-left,white);
      next=b;
    }
    box('窗上墙',x,(next+roof)/2,mid,.208,roof-next,south-north,white);
  }
  const doorWidth=M.doorWidth;
  for(const z of [north,south]){
    const side=z===north?1:-1;
    let a=west+.208;
    const stretch=(b)=>{
      box('翼侧墙',(a+b)/2,(floor+roof)/2,z,(b-a),size,.212,panel);
      box('深色踢脚',(a+b)/2,floor+.061,z+.117*side,b-a,.122,.022,dark);
    };
    for(const x of M.doors){
      stretch(x-doorWidth/2);a=x+doorWidth/2;
      box('入口上墙',x,(floor+roof+2.494)/2,z,doorWidth,size-2.494,.212,panel);
      box('门顶横梁',x,floor+2.456,z,doorWidth+.067,.085,.29,warm);
      for(const sign of [-1,1]){
        box('门框',x+sign*(doorWidth/2-.037),floor+1.229,z,.075,2.46,.285,warm);
        box('敞开木门',x+sign*(doorWidth/2-.102),floor+1.189,z+.538*side,.063,2.354,.856,warm);
        box('门把手',x+sign*(doorWidth/2-.158),floor+1.091,z+.872*side,.054,.321,.06,frame);
      }
    }
    stretch(east-.208);
    const x=(east+west)/2;
    for(let i=-7;i<=7;i++)box('吸音护墙',x+i*.358,floor+1.026,z+.136*side,.34,1.774,.057,warm);
    if(z===south){
      box('展示屏外框',x,floor+2.508,z-.184,4.15,2.355,.109,dark);
      box('展示屏幕',x,floor+2.508,z-.246,4.048,2.24,.025,panel);
    }
  }
  // 只设一间挑空会议室。按房间可用范围估放桌椅，四楼通行带位于临院外侧。
  const wood=new THREE.MeshLambertMaterial({color:0xb4865b});
  wood.userData.campusSurfaceHint='paint';
  const seat=new THREE.MeshLambertMaterial({color:0x365a5f});
  seat.userData.campusSurfaceHint='fabric';
  const cx=(east+west)/2;
  box('长桌台面',cx,floor+.757,mid,2.48,.089,5.72,wood);
  box('长桌边线',cx,floor+.684,mid,2.39,.059,5.62,warm);
  for(const z of [mid-2.23,mid,mid+2.23]){
    box('桌脚',cx,floor+.328,z,1.804,.652,.213,warm);
    box('线盒',cx,floor+.805,z,.167,.012,.271,dark);
  }
  for(let i=-2.5;i<=2.5;i++)for(const side of [-1,1]){
    const x=cx+side*1.661,z=mid+.921*i;
    box('软座椅垫',x,floor+.454,z,.488,.098,.521,seat);
    box('靠背',x+side*.214,floor+.757,z,.083,.562,.52,seat);
    for(const dx of [-.189,.189])for(const dz of [-.205,.205])
      box('椅脚',x+dx,floor+.208,z+dz,.044,.415,.046,dark);
  }
  // 压条落在灯盘之间，避开上窗玻璃。
  for(const side of [-1,1]){
    for(const d of [1.39,4.17])box('吊顶压条',cx+side*d,roof-.109,mid,.069,.037,south-north-.224,frame);
    box('吊顶压条',cx,roof-.109,mid+side*1.75,east-west-.47,.037,.066,frame);
  }
  for(const x of [cx-2.78,cx,cx+2.78])for(const z of [mid-3.5,mid,mid+3.5]){
    box('顶灯灯盘',x,roof-.071,z,.63,.137,1.259,frame);
    box('顶灯透光面',x,roof-.146,z,.591,.043,1.199,light);
  }
  batchStaticBoxes(room);

  // 分层独立剖分，栏板只沿临空边。板面与门前廊取同一标高，交界不跨栏。
  const terrain=new THREE.Group();terrain.name='高三西侧两排延伸天台';group.add(terrain);
  const part=(n,x0,x1,z0,z1,top,h,m=finish)=>{
    const b=campusBox(terrain,n,(x0+x1)/2,top-h/2,(z0+z1)/2,x1-x0,h,z1-z0,m);
    return b;
  };
  const surface=campusRoofFinish('pale');
  const plate=(n,x0,x1,z0,z1,y)=>part(n,x0,x1,z0,z1,y,.213,surface);
  function guard(name,x0,z0,x1,z1,y){
    const along=x1!==x0;
    const p=(m,t,h,reach,key)=>part(name+key,
      Math.min(x0,x1)-(along?0:reach),Math.max(x0,x1)+(along?0:reach),
      Math.min(z0,z1)-(along?reach:0),Math.max(z0,z1)+(along?reach:0),y+t,h,m);
    p(white,-.048,.335,.124,'边梁');
    p(brick,.92,.92,.091,'栏板');
    p(white,1.019,.10,.118,'白压顶');
  }
  // 街侧整片压顶只出现一次。红砖实栏板在屋面以上，内面抹白，下缘是一道外挑白梁。
  function outside(name,x0,z0,x1,z1,y){
    const along=x1!==x0;
    const bar=(title,w,top,h,m)=>part(name+title,
      Math.min(x0,x1)-(along?0:w/2),Math.max(x0,x1)+(along?0:w/2),
      Math.min(z0,z1)-(along?w/2:0),Math.max(z0,z1)+(along?w/2:0),top,h,m);
    bar('退台白色挑梁',.354,y+.049,.324,white);
    bar('退台实心红栏板',.195,y+.909,.864,red);
    bar('退台白色压顶',.275,y+1.02,.111,white);
  }
  const levels=[];
  const deck=tiled(maxX-east,south-north);
  for(const f of [2,3,4]){
    const y=level(f),top=f===4,name='临街'+(f+1)+'楼',minX=T.edges[f-2];
    // 两侧挑台向临街方向各自退让。靠内院的楼面每层连通。
    const front=north,backZ=south;
    levels.push({floor:f+1,y,through:true,limits:[minX,maxX],front,back:backZ,
      openSpan:top?[minX,maxX]:[east,maxX],room:f===2?[west,east]:null});
    plate(name+'前排门外走廊',minX,-49.5,T.endOfFront,C.z0,y);
    plate(name+'后排门外走廊',minX,-49.5,C.z1,T.startOfBack,y);
    plate(name+'前排延伸台',minX,maxX,C.z0,front,y);
    plate(name+'后排延伸台',minX,maxX,backZ,C.z1,y);
    plate(name+'前翼露台',minX,SENIOR_SCHOOL.westX,T.front,T.endOfFront,y);
    plate(name+'后翼露台',minX,T.rearCorner,T.startOfBack,T.rear,y);
    outside(name,minX,T.front,minX,front,y);
    outside(name,minX,backZ,minX,T.rear,y);
    outside(name,minX,T.rear,T.rearCorner,T.rear,y);
    guard(name,T.rearCorner,32.60,T.rearCorner,T.rear,y);
    if(top){
      plate('五楼双排贯通天台',minX,maxX,front,backZ,y);
      guard(name,maxX,C.z0,maxX,C.z1,y);
      // 矮白压顶收在中部窗墙上方，红砖只在两翼转角。两侧山墙前不跨栏。
      part('五楼临街窗间白色栏墙',minX-.057,minX+.13,front,backZ,y+.969,.969,white);
      part('五楼临街窗间压顶',minX-.108,minX+.18,front,backZ,y+1.021,.069,white);
      const lipX=-48.36,lipZ=-10.24;
      plate('五楼前排临街小挑台',minX,lipX,lipZ,T.front,y);
      outside(name,minX,lipZ,minX,T.front,y);
      outside(name,minX,lipZ,lipX,lipZ,y);
      outside(name,lipX,lipZ,lipX,T.front,y);
      outside(name,lipX,T.front,SENIOR_SCHOOL.westX,T.front,y);
    }else{
      outside(name,minX,T.front,SENIOR_SCHOOL.westX,T.front,y);
      // 三层经门洞进入会议室，四层只在会议室外侧跨过内院，室内保持挑空。
      for(const z of [front,backZ])guard(name,minX,z,west,z,y);
      part('临街'+(f+1)+'楼会议室外通廊',east,maxX,front,backZ,y,.213,deck);
      guard(name,maxX,C.z0,maxX,C.z1,y);
      part('会议室外廊白色内衬',maxX-.13,maxX-.089,C.z0,C.z1,y+.919,.92,white);
    }
  }
  terrain.userData.terrace={levels,bridge:[T.edges[2],maxX],estimated:true};
  batchStaticBoxes(end);batchStaticBoxes(terrain);
}

// ---------- src/scene/senior-banners.js ----------
/* 同一组内院横幅，楼层顺序从下往上。A039 两面同框；A043/A049、A050/A052/A053/A054
 * 只在能辨认相同连续句的前提下辅助辨字。全角空格为无法确认的字位，不串用其他学期。
 * 尺度由层距换算，误差约 ±1.6 m，挂点偏移约 ±2 m，非现场尺量。 */
const seniorCourtCloth=[
  {row:'前排',length:22.65,high:1.40,offset:.39,end:41,lines:[
    '晨钟暮鼓朝夕同行争分秒；夏酷冬寒师生齐力铸辉煌',
    '乘风破浪，沧海横流方显英雄本色；含英咀华，蟾宫夺桂更展学子豪情',
    '沉潜三百天，夯基固本生铁千锤钢得铸；扎实大一轮，查漏补缺真金万炼色生辉',
    '砺志十二年精研文理养浩气；创优三百天敢教日月换新天',
    '拧成一股绳；狠下一条心；拼尽一份力；共圆一个梦'
  ]},
  {row:'后排',length:24.65,high:1.45,offset:.48,end:39.5,lines:[
    '政史地纵横观今鉴古酬壮志；物化生俯仰究理探微占鳌　',
    '　　沃土育英才，誓携壮志冲云汉；岭南文脉润学子，必载荣光耀梓桑',
    '　战三百日，初心如磐登峰须有凌云志；拼搏一整年，奋楫笃行折桂终是面壁人',
    '养德如潮润物无声滋九畹；迪智以实穿石有恒越千山',
    '青春不作白头空叹蹉跎客；壮志当为金榜高题奋进人'
  ]}
];
function makeSeniorCourtCloth(group,C,level){
  const ribbons=new THREE.Group();ribbons.name='内院倒计时横幅与挂带';group.add(ribbons);
  const tape=new THREE.MeshLambertMaterial({color:0xddd3c1});
  const sx=seniorWorldPoint(1,0,0).distanceTo(seniorWorldPoint(0,0,0));
  function fabric(line,f){
    const tex=makeRecipe(3584,224,(ctx,w,h)=>{
      const cloth=ctx.createLinearGradient(0,0,0,h);
      for(const [t,c] of [[0,'#961524'],[.022,'#d72a3b'],[.15,'#d71a2d'],[.74,'#cb1428'],[.975,'#bc152b'],[1,'#8d1723']])
        cloth.addColorStop(t,c);
      ctx.fillStyle=cloth;ctx.fillRect(0,0,w,h);
      // 按字形的实际墨框对齐字高。标点自占位置并下沉，空位不挪动相邻字。
      const glyphs=Array.from(line),unit=(w*.936)/glyphs.reduce((s,ch)=>s+('；，'.includes(ch)?.71:1),0);
      ctx.font='bold 170px SimHei, "Microsoft YaHei", sans-serif';
      ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.lineJoin='round';
      const ref=ctx.measureText('高'),height=ref.actualBoundingBoxAscent+ref.actualBoundingBoxDescent||158;
      const target=h*(f===5?.675:.65);
      let pen=.032*w;
      for(const ch of glyphs){
        const small='；，'.includes(ch),advance=unit*(small?.71:1);
        if(ch!=='　'){
          const m=ctx.measureText(ch);
          const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight||151;
          const center=(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2||m.width/2;
          ctx.save();
          ctx.translate(pen+advance/2,h*.50);
          ctx.scale(small?target/height:Math.min(1.13*target/height,unit*.825/width),target/height);
          ctx.fillStyle='#ffdb50';ctx.strokeStyle='#f5c740';ctx.lineWidth=2.2;
          const base=(ref.actualBoundingBoxAscent-ref.actualBoundingBoxDescent)/2||68;
          ctx.strokeText(ch,-center,base);ctx.fillText(ch,-center,base);ctx.restore();
        }
        pen+=advance;
      }
      // 缝边和两角受力的浅褶随布面一同投影。
      for(const sign of [1,-1]){
        ctx.save();if(sign<0){ctx.translate(w,0);ctx.scale(-1,1);}
        for(let i=0;i<7;i++){
          ctx.beginPath();const t=i/6;ctx.moveTo(0,1);
          ctx.quadraticCurveTo(17+t*10,t*63,29+108*t,26+t*h*.84);
          ctx.strokeStyle=i%2?'rgba(51,4,6,.12)':'rgba(255,240,217,.18)';
          ctx.lineWidth=2+i%3;ctx.stroke();
        }
        ctx.fillStyle='rgba(255,200,181,.36)';ctx.fillRect(8,0,2,h);ctx.restore();
      }
      ctx.fillStyle='rgba(255,212,179,.35)';
      for(const t of [4,h-5])ctx.fillRect(0,t,w,1.65);
    });
    tex.name='内院五层横幅排字';return tex;
  }
  for(const [i,run] of seniorCourtCloth.entries())for(const [j,line]of run.lines.entries()){
    const {high:H,length:L,offset,end}=run,sign=i?-1:1;
    const right=Math.min(end,35.08),left=right-L/sx,mid=(left+right)/2;
    const y=level(j+1)+offset,z=i?C.z1-.205:C.z0+.205;
    const n=Math.ceil(L/4.1),geo=new THREE.PlaneGeometry(L/sx,H,n*24,9);
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let k=0;k<p.count;k++){
      const u=uv.getX(k),v=uv.getY(k),valley=Math.sin(u*n*Math.PI)**2;
      const sag=(.017+.009*(1-v))*valley,fold=Math.sin((u*L*4.7+j)*2.3+v*.56);
      p.setXYZ(k,p.getX(k),p.getY(k)-sag,.015+(.018+.033*(1-v))*valley+.007*fold);
    }
    geo.computeVertexNormals();
    const map=fabric(line,j+1),m=new THREE.MeshLambertMaterial({color:0xfff8f5,map,emissive:0x481e1a,emissiveMap:map,emissiveIntensity:.66,side:THREE.DoubleSide});
    m.name='内院印字红幅布面';m.userData.campusSurfaceHint='fabric';
    const cloth=new THREE.Mesh(geo,m);cloth.name='内院走廊红色励志横幅';
    cloth.userData.inscription={row:run.row,level:j+2,length:L,height:H,left,right,line};
    cloth.userData.noBatch=true;cloth.userData.noCollision=true;
    cloth.position.set(mid,y,z);if(i)cloth.rotation.y=Math.PI;ribbons.add(cloth);
    for(let k=0;k<=n;k++){
      const x=left+(right-left)*k/n;
      campusBox(ribbons,'高三内院横幅系带',x,y+H*.5-.015,z-.073*sign,.036,.044,.217,tape).userData.noCollision=true;
    }
  }
  batchStaticBoxes(ribbons);
}

// ---------- src/scene/senior-courtyard.js ----------
// 二排靠路侧保持连续平廊。只有入口中轴 B 和东端梯，马路端 A 是平廊。
const seniorEndAxis={east:10.50,west:10.75};
function seniorBackDeck(group,name,x0,x1,z0,z1,y,h,m){
  campusBox(group,name,(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,m);
}
/* 新航拍补齐高三楼后院：前排主楼、等高中间楼、后方最高综合楼依次排列。 */
{
  const group = new THREE.Group(); group.name = '高三楼后院及综合楼';
  placeOnSite(group,CAMPUS_PLAN.senior); scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xece9df });
  const red = new THREE.MeshLambertMaterial({ color: 0xa76e62 });
  const roof = new THREE.MeshLambertMaterial({ color: 0xa5a89f });
  const dark = new THREE.MeshLambertMaterial({ color: 0x52646b });
  // 前排高三楼之后还有一栋等高的教学楼，再后方才是红色梯塔最高楼。
  const R = SENIOR_REAR_LAYOUT, S = SENIOR_SCHOOL;
  const midX0 = -49.5, midX1 = 54.0, midW = midX1 - midX0, midCX = (midX0 + midX1) / 2;
  // 中排上层按卫星图窄长灰顶退让。首层走廊和楼梯间后墙仍落在较宽的台基上。
  const midUpperH=R.middleHeight-5.05,midFront=R.middleZ-R.middleDepth/2;
  const upperBack=R.middleUpperBack,rearGallery=upperBack+1.62;
  const upperMid=(midFront+upperBack)/2,upperD=upperBack-midFront;
  // 图三左下红线到达后排第一个柱跨。只有落在天台内的一跨止于五层面。
  const upperStart=-39.75,topCX=(upperStart+midX1)*.5,topW=midX1-upperStart;
  classroomPlates(group,'高三同高度中间楼',classroomRect(upperStart,midX1,midFront+2.2,upperBack),
    5.05,S.floorH,S.floors-1);
  classroomPlates(group,'高三中排临街露台下层',classroomRect(midX0,upperStart,midFront+2.2,upperBack),
    5.05,S.floorH,3);
  campusBox(group,'中间楼灰色平屋面',topCX,R.middleHeight-.095,upperMid,topW+.4,.24,upperD+.4,campusRoofFinish());
  for(const z of [midFront-.15,rearGallery+.05]){
    campusBox(group,'中间楼红褐色屋顶檐口',topCX,R.middleHeight+.38,z,topW+.5,.72,.25,red);
    campusBox(group,'中间楼屋面白压顶',topCX,R.middleHeight+.79,z,topW+.56,.098,.31,white);
  }
  for(const ex of [upperStart-.15,midX1+.15])
    campusBox(group,'中间楼端头屋顶檐口',ex,R.middleHeight+.38,upperMid+.77,.25,.72,upperD+1.95,red);
  for(let f=1;f<S.floors;f++){
    const wy=5.05+(f-1)*midUpperH/(S.floors-1),high=f>=5;
    for(const z of [midFront-.03,upperBack+.03])campusBox(group,'中间楼楼层浅色腰线',high?topCX:midCX,wy-.072,z,(high?topW:midW)+.1,.14,.1,white);
  }
  const retreat=R.middleZ+R.middleDepth/2-upperBack;
  seniorBackDeck(group,'中排首层伸出平屋面',midX0,midX1,upperBack,upperBack+retreat,5.02,.06,campusRoofFinish('mid'));
  for(const [a,b] of rearTowers.gaps(midX0,midX1))campusBox(group,'中排首层屋面边沿',(a+b)/2,5.23,upperBack+retreat,b-a,.46,.18,white);
  for(const x of [-32,29])campusBox(group,'中间楼屋面设备间',x,R.middleHeight+.69,upperMid+.36,3.32,1.38,2.66,white);
  const eastReturnLength=R.rearZ-R.middleZ;
  campusBox(group,'中后两栋楼东侧连接翼台基',54,SENIOR_ENTRY.landingY/2,(R.middleZ+R.rearZ)/2,12,SENIOR_ENTRY.landingY,eastReturnLength,roof);
  // 图三：二排走廊尽头右转进入东侧连接翼一楼架空通道（一楼敞开，二层 5.05m 起建楼体）
  campusBox(group,'中后两栋楼东侧同层连接翼',54,(5.05+R.middleHeight)/2,(R.middleZ+R.rearZ)/2,12,R.middleHeight-5.05,eastReturnLength,
    new THREE.MeshLambertMaterial({map:campusWindows(S.floors-1,9)}));
  campusBox(group,'东侧连接翼一楼白灰顶板',54,4.95,(R.middleZ+R.rearZ)/2,12,0.2,eastReturnLength,white);
  for(let wz=R.middleZ+2.2;wz<R.rearZ-11;wz+=6.2)for(const wx of [48.2,58.8])
    campusBox(group,'东侧连接翼一楼灰白方柱',wx,(SENIOR_ENTRY.landingY+5.05)/2,wz,0.54,5.05-SENIOR_ENTRY.landingY,0.58,white);
  campusBox(group,'东侧连接翼一楼外侧实墙',59.9,(SENIOR_ENTRY.landingY+5.05)/2,(R.middleZ+R.rearZ)/2,0.2,5.05-SENIOR_ENTRY.landingY,eastReturnLength,white);
  campusBox(group,'中后楼东侧连接翼屋面',54,R.middleHeight+0.18,(R.middleZ+R.rearZ)/2,12.4,0.36,eastReturnLength+0.4,roof);


  // 2 号片 00:52–54。上半部能逐排数出六道窗；底部向两侧加宽，
  // 临街端墙只见一列窄窗。六层分界以下被中排遮住的开间依其余楼层估算。
  const rearW=R.rearWidth,rearX=R.rearCenterX,rearFront=R.rearZ-R.rearDepth/2,midFloor=R.rearHeight/2;
  const blueGray=new THREE.MeshLambertMaterial({color:0x3e505c});
  const rose=new THREE.MeshLambertMaterial({color:0xba6667});
  const trim=new THREE.MeshLambertMaterial({color:0xe4e1dc});
  const bone=campusRoofFinish('pale'),weather=campusRoofFinish('mid');
  const part=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const rearSide=new THREE.MeshLambertMaterial({map:campusWindows(6,5)});
  const rearBack=new THREE.MeshLambertMaterial({map:campusWindows(6,26)});
  // 只后退双塔与连接走廊占用的前带。其余体块仍用原来的宽度、外墙位置与檐高。
  const galleryBack=rearTowers.back,bodyEnd=R.rearZ+R.rearDepth/2;
  const lower=part('后综合楼下部六层',rearX,midFloor/2,(bodyEnd+galleryBack)/2,rearW,midFloor,bodyEnd-galleryBack,[rearSide,white,bone,white,rearBack,white]);
  const upper=part('后综合楼上部六层',rearX,midFloor*1.5,(bodyEnd+galleryBack)/2,rearW,midFloor,bodyEnd-galleryBack,[rearSide,white,bone,white,rearBack,white]);
  upper.userData.windowRows=6;lower.userData.windowRows=6;
  // 这些窗和外机在 00:53 可区分为成对的小方窗及窗间白色窄盒。窗台略出墙。
  const pane=makeTex(256,176,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#232c36');sky.addColorStop(1,'#71818b');
    g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle='#acb5b9';
    for(const y of [0,52,h-6])g.fillRect(0,y,w,6);
    for(const x of [0,80,167,250])g.fillRect(x,0,6,h);
    g.fillStyle='rgba(208,213,207,.37)';g.fillRect(7,58,72,h-65);
  });
  const casement=new THREE.MeshLambertMaterial({map:pane});
  const intake=new THREE.MeshLambertMaterial({color:0x7d898c});
  function rearWindow(x,y,z,w,h,unit=false){
    part('后综合楼浅灰方窗',x,y,z-.038,w,h,.088,casement);
    part('后综合楼窄窗台',x,y-h/2-.03,z-.112,w+.13,.095,.254,trim);
    if(unit){
      part('后综合楼窗间外机',x+1.86,y+.18,z-.137,.81,.73,.29,trim);
      part('后楼外机深色格栅',x+1.9,y+.18,z-.302,.52,.51,.058,intake);
    }
  }
  const halfFloor=R.rearHeight/12;
  const westTower=rearX-R.rearTowerSpan/2,eastTower=rearX+R.rearTowerSpan/2;
  const rows=[[rearX-rearW/2,westTower-2.6,5],[westTower+2.6,eastTower-2.6,10],[eastTower+2.6,rearX+rearW/2,5]];
  rearTowers.build(group,{white,rose,trim,red,weather,blueGray});
  for(const [a,b,n] of rows){
    const mid=(a+b)/2,west=a<westTower,east=b>eastTower,projecting=west||east;
    const z=rearFront-(projecting?3.72:0);
    if(projecting){
      for(const y of [midFloor*.5,midFloor*1.5])
        part('后楼接廊两端保留翼墙',mid,y,(rearFront+galleryBack)/2,b-a,midFloor,galleryBack-rearFront,white);
      part('后楼下层外凸两翼',mid,midFloor/2,rearFront-1.85,b-a,midFloor,3.72,white);
      part('后楼两侧露台面',mid,midFloor+.045,rearFront-1.84,b-a,.09,3.78,weather);
      part('后楼露台栏板',mid,midFloor+.39,z,.16+b-a,.71,.13,white);
    }
    part('后楼中段红色分界线',mid,midFloor-.18,z-.085,b-a,.37,.25,rose);
    part('后楼中段白色线脚',mid,midFloor+.065,z-.135,b-a,.135,.37,white);
    for(let f=0;f<12;f++){
      const y=(f+.53)*halfFloor,high=f>=6,front=high?rearFront:z;
      if(f<6&&west){
        for(let j=0;j<3;j++)part('后楼西端架空暗廊',a+3.815+j*7.63,y,z-.052,7.42,1.92,.13,blueGray);
        part('后楼西端通廊横向白栏板',mid,y-1.36,z-.16,b-a,.99,.31,white);
      }else if(projecting){
        for(let k=0;k<n;k++){
          const adjacent=k===0&&!west;
          const x=a+(k+.5)*(b-a)/n;
          rearWindow(x,y,front,adjacent?3.32:high?2.02:2.44,high?1.49:1.69,high&&k%2===1&&k<n-1);
        }
      }
    }
    if(!east)for(const u of (west?[.36,.80]:[.088,.34,.75,.92])){
      part('后楼低层竖向红线条',a+(b-a)*u,midFloor/2,z-.31,.74,midFloor,.64,rose);
    }
  }
  for(let f=6;f<12;f++)part('后楼临街端面单列窄窗',rearX-rearW/2-.046,(f+.52)*halfFloor,R.rearZ+.83,.112,1.45,1.83,casement);
  part('后综合楼灰色平屋面',rearX,43.34,(galleryBack+bodyEnd+.18)*.5,rearW+.38,.31,bodyEnd+.18-galleryBack,bone);
  for(const [index,[a,b]] of rows.entries()){
    const lo=a-(index===0?.19:0),hi=b+(index===2?.19:0);
    part('后楼梯口两侧屋面板',(lo+hi)/2,43.34,(rearFront-.18+galleryBack)*.5,hi-lo,.31,galleryBack-rearFront+.18,bone);
  }
  for(const s of [-1,1]){
    const x=rearX+s*rearW/2,z=R.rearZ+s*R.rearDepth/2;
    for(const [y,h,m] of [[43.11,1.26,rose],[43.87,.22,trim]]){
      if(s===1)part('后楼红褐色檐口',rearX,y,z,rearW+.46,h,.38,m);
      else for(const [j,[a,b]] of rows.entries()){
        // 两间白色顶室嵌在原来贯穿整片的檐线内。保留窗前空隙。
        const edge=j<2?rearTowers.towers[j].room-2.56:b;
        part('后楼红褐色檐口',(a+edge)*.5,y,z,edge-a,h,.38,m);
      }
      part('后楼侧面红褐色檐线',x,y,R.rearZ,.38,h,R.rearDepth+.46,m);
    }
  }
  // 卫星图后楼南半侧浅卡其屋面格架。实际用途未确认。
  const solarMat = new THREE.MeshLambertMaterial({ color: 0xcab993 });
  for (let gx = rearX-48.3; gx <= rearX+48.32; gx += 4.2) campusBox(group, '后楼屋顶桁架梁', gx, 43.78, R.rearZ + 6.4, 0.32, 0.36, 9.6, solarMat);
  for (let gz = 2.0; gz <= 10.8; gz += 2.2) campusBox(group, '后楼屋顶格架横条', rearX, 43.92, R.rearZ + gz, 98, 0.14, 0.32, solarMat);
  // 1.mp4 00:18 及 2.mp4 00:52。临街六层端楼只在中排之后，前侧保留三级红檐。
  const streetWing={x:(rearX-rearW/2-62.25)/2,depth:35.4,z:53.1,width:rearX-rearW/2+62.25};
  const {x:wx,z:wz,depth:wd,width:ww}=streetWing,wallX=wx-ww/2,wingH=S.height;
  part('后楼西侧连接翼台基',wx,SENIOR_ENTRY.landingY/2,wz,ww,SENIOR_ENTRY.landingY,wd,white);
  part('后楼西侧连接翼',wx,(SENIOR_ENTRY.landingY+wingH)/2,wz,ww,wingH-SENIOR_ENTRY.landingY,wd,white);
  part('西侧连接翼灰色屋面',wx,wingH+.07,wz,ww+.29,.14,wd+.26,weather);
  for(const sign of [-1,1]){
    part('后翼女儿墙',wx+sign*ww/2,wingH+.46,wz,.26,.88,wd,white);
    part('后翼女儿墙',wx,wingH+.46,wz+sign*wd/2,ww,.88,.27,white);
  }
  // 1 号片 00:16，西侧墙靠中排一端无窗，后侧为成排小窗与顶层开口。
  for(let f=0;f<6;f++){
    const y=1.92+f*3.36;
    for(let j=0;j<8;j++){
      if(f>1&&j===0||f===5&&j>5)continue;
      const z=41.12+j*3.67;
      part('后翼临街深窄窗',wallX-.036,y,z,.086,1.51,1.22,casement);
      part('后翼临街白窗台',wallX-.111,y-.78,z,.245,.13,1.37,white);
    }
    for(const z of [wz-wd/2-.03,wz+wd/2+.03])
      for(const dx of [-7.2,-3.6,0,3.6,7.2])part('后翼短边窗',wx+dx,y,z,1.74,1.56,.085,casement);
  }
  part('西端楼设备间贴墙基座',wx+1.36,wingH+.56,wz+3.33,ww-4.13,1.03,18.14,white);
  part('西端楼设备间平台',wx+1.36,wingH+1.09,wz+3.33,ww-4.01,.095,18.25,bone);
  part('临街屋面透空檐',wallX,wingH+1.28,wz-2.38,.42,.21,17.78,white);
  for(let i=0;i<7;i++)part('临街檐下透空小柱',wallX,wingH+.84,wz-11.11+i*2.91,.35,1.05,.31,white);
  // 临街端旧楼梯的屋顶间、窗带和外框全部取消。五楼平台另与两排门前廊连续生成。
  const galleryRed=new THREE.MeshLambertMaterial({color:0x8c3831});
  for(let j=0;j<5;j++){
    const y=5.05+j*S.floorH;
    const fronts=[[j>3?upperStart:midX0,midX1,rearGallery]];
    for(const [l,r,z] of fronts)for(const [a,b] of j<2?rearTowers.gaps(l,r):[[l,r]]){
      campusBox(group,'中排南面红砖廊沿',(a+b)/2,y+.49,z,b-a,.87,.16,galleryRed);
      campusBox(group,'中排南面廊沿白色压顶',(a+b)/2,y+.96,z,b-a,.11,.23,white);
    }
    campusBox(group,'中排南廊外挑楼板',j>3?topCX:midCX,y-.1,upperBack+.84,j>3?topW:midW,.19,1.83,white);
  }
  schoolStairs.rail(group,'中排高层临露台侧栏',[upperStart,18.49,upperBack],[upperStart,18.49,rearGallery]);
  for(let k=0;k<=23;k++){
    const x=midX0+.24+k*(midW-.48)/23,z=rearGallery;
    const top=x<upperStart?15.12:21.87;
    campusBox(group,'中排南面廊柱',x,(5.05+top)/2,z,.24,top-5.05,.26,white);
  }
  campusBox(group,'中排南廊顶檐',topCX,21.727,upperBack+.90,topW,.37,1.93,campusRoofFinish());
  // 后内院在首层台基上。原花池底贴在零标高，大半被二米高台基盖住。
  const gardenLevel=SENIOR_ENTRY.landingY;
  const greens=new THREE.MeshLambertMaterial({color:0x50723c});
  const bridgeTrees=new Map([[-15.5,-16.58],[-10.5,-9.94],[26.5,25.33],[31.5,31.92]]);
  for(const [i,x] of [-23,24].entries()){
    campusBox(group,'后内院条形花池',x,gardenLevel+.22,40.4,32,.42,2.84,white);
    campusBox(group,'后内院地被',x,gardenLevel+.41,40.4,31.63,.30,2.5,greens);
    for(let j=0;j<6;j++){
      const small=new THREE.Mesh(new THREE.IcosahedronGeometry(1.44,1),new THREE.MeshLambertMaterial({color:[0x5d8247,0x447237][(j+i)%2]}));
      // 接廊下树冠与纵向步道错开，保留碰撞和原花池边界。
      const oldX=x-12.5+j*5;
      const treeX=bridgeTrees.get(oldX)??oldX;
      const beside=oldX!==treeX;
      small.position.set(treeX,gardenLevel+3.06+.41*Math.sin(j*1.65),40.4);
      // 东侧沿花池背面走向塔门时，低垂的三处树冠收回花池上方。
      const alongDoor=i===1&&oldX<rearTowers.towers[1].link;
      small.scale.set(beside?.76:1.15,1.05+.28*Math.cos(j*5.71),beside?.77:alongDoor?1.04:1.21);
      small.name='后内院树冠';group.add(small);
      campusBox(group,'后院树干',treeX,gardenLevel+1.54,40.4,.22,2.29,.22,dark);
    }
  }
  campusBox(group, '后楼屋顶长设备间', rearX, 44.9, R.rearZ - 1.2, 40.74, 2.8, 7.6, white);
  part('屋面设备间下方深色通风格栅',rearX,44.08,R.rearZ-5.05,40.56,.72,.12,blueGray);
  for(let k=0;k<=12;k++)part('设备间短隔柱',rearX-20.28+k*3.38,44.04,R.rearZ-5.16,.16,.94,.24,white);
  for(let k=0;k<10;k++){
    const x=rearX-47.52+k*10.56,z=R.rearZ+9.39;
    const tank=new THREE.Mesh(new THREE.CylinderGeometry(.92,1,1.66,18),trim);
    tank.position.set(x,44.36,z);tank.name='后楼屋面圆形水箱';group.add(tank);
    part('后楼水箱底座',x,43.58,z,2.18,.26,2.14,roof);
    if(Math.abs(x-rearX)<21)part('后楼屋顶小机座',x,43.87,R.rearZ-9.76,1.97,.76,1.82,white);
  }
  batchStaticBoxes(group);
}

/* 高三楼两栋等高楼之间为露天银杏内院，内侧是红砖栏板的逐层外廊。 */
// 4 号片首帧，外廊两边的红布与东端白框共同约束院宽。沿用首层柱网，
// 上层两侧向内各挑 1.60 米。两道外廊栏板中心相距 16.60 米。
const SENIOR_COURTYARD = { x0:-49.5,x1:49.5,z0:2.45,z1:19.05,
  // 主通廊中线、前排圆厅和二排柱网同轴。9 号片 10.47–12.30 可见西侧入口与东边画屏柱列。
  groundY:SENIOR_ENTRY.landingY, floorH:SENIOR_SCHOOL.floorH, floors:SENIOR_SCHOOL.floors+1,
  height:SENIOR_SCHOOL.height+SENIOR_SCHOOL.floorH, roofLevel:SENIOR_SCHOOL.height,
  bridgeX0:-22.6,bridgeX1:-13.4,stairX0:-29.2,stairX1:-22.6,
  // 9 号片 29.2、46.55 秒和 A039。保留院内两列，树高、密度和间距按层线推算。
  // 只将临街两株移到会议室挑檐外，树冠不穿过通廊与天台。
  trees:[[-36.45,6.17,10.1],[-30.8,6.32,11.48],[-4.3,6.40,9.36],[8.1,6.33,10.2],[24.4,6.35,12.15],[43.85,5.99,9.64],
    [-36.48,15.0,10.54],[-30.6,15.2,9.30],[-5,15.09,11.86],[9.76,15.3,10.15],[25.43,15.15,10.94],[35.86,14.96,9.36]] };
{
  const C=SENIOR_COURTYARD,S=SENIOR_SCHOOL,R=SENIOR_REAR_LAYOUT;
  const courtY=C.groundY;
  const courtFloorY=f=>f===0?courtY:5.05+(f-1)*C.floorH;
  const group=new THREE.Group();group.name='高三楼露天银杏内院';
  placeOnSite(group,CAMPUS_PLAN.senior);
  group.userData.layout={...C,openToSky:true,centralBuildings:0,connectedEnds:2};scene.add(group);
  const white=new THREE.MeshLambertMaterial({color:0xe8e7df,emissive:0x3a3a36,emissiveIntensity:.36});
  white.userData.campusSurfaceHint='paint';
  const galleryTileTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#9c9b93';g.fillRect(0,0,w,h);
    for(let r=0;r<2;r++)for(let c=0;c<2;c++){
      g.fillStyle=['#c8c6bd','#c3c1b8','#cac8bf','#c5c3ba'][(r*2+c)%4];
      g.fillRect(c*128+2,r*128+2,124,124);
    }
    speckle(g,w,h,900,0.035,false);
  },[1/1.2,1/1.2]);
  galleryTileTex.wrapS=galleryTileTex.wrapT=THREE.RepeatWrapping;
  const floorMat=new THREE.MeshLambertMaterial({map:galleryTileTex,emissive:0x363632,emissiveIntensity:.34});
  floorMat.userData.campusSurfaceHint='tile';
  const courtPavingTex=(typeof window!=='undefined'&&window.SENIOR_STONE_PAVING)||(function(){
    const t=makeTex(1024,1024,(g,w,h)=>{
      g.fillStyle='#797d7b';g.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=64){
        for(let x=-256;x<w;x+=256){
          const offset=(y/64%2)*128;
          const baseCol=['#838785','#7f8381','#868a88','#818583'][(y/64+x/256+9)%4];
          g.fillStyle=baseCol;g.fillRect(x+offset+1.5,y+1.5,253.0,61.0);
          g.fillStyle='rgba(255,255,255,0.022)';g.fillRect(x+offset+8,y+14,238,10);
          g.fillStyle='rgba(0,0,0,0.024)';g.fillRect(x+offset+14,y+40,220,8);
        }
      }
      speckle(g,w,h,3200,0.032,false);
    });
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/2.8,1/2.8);
    if(typeof window!=='undefined')window.SENIOR_STONE_PAVING=t;
    return t;
  })();
  const courtPavingMat=new THREE.MeshLambertMaterial({map:courtPavingTex});
  courtPavingMat.userData.campusSurfaceHint='tile';
  const dark=new THREE.MeshLambertMaterial({color:0x516166});
  const rail=new THREE.MeshLambertMaterial({color:0xb8c2bc});
  function makeTerrazzoTex(rep){
    const t=makeTex(256,256,(g,w,h)=>{
      g.fillStyle='#c8c3b4';g.fillRect(0,0,w,h);
      let tSeed=91427;const tr=()=>{tSeed=(Math.imul(tSeed,1664525)+1013904223)>>>0;return tSeed/4294967296;};
      const chipCols=['#4b4f46','#666a5f','#878a7e','#f0ece0','#575b51','#dfdacf','#3b3e37'];
      for(let i=0;i<1500;i++){
        g.fillStyle=chipCols[i%chipCols.length];
        const cx=tr()*w,cy=tr()*h,rx=2.0+tr()*4.2,ry=1.8+tr()*3.6,ang=tr()*Math.PI;
        g.beginPath();g.ellipse(cx,cy,rx,ry,ang,0,Math.PI*2);g.fill();
      }
    },rep);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  }
  const terrazzoMat=new THREE.MeshLambertMaterial({map:makeTerrazzoTex([110,1]),emissive:0x66635b,emissiveIntensity:.58});
  const terrazzoMatZ=new THREE.MeshLambertMaterial({map:makeTerrazzoTex([1,42]),emissive:0x78756c,emissiveIntensity:.68});
  terrazzoMat.userData.campusSurfaceHint='concrete';terrazzoMatZ.userData.campusSurfaceHint='concrete';
  const copingGlassMat=new THREE.MeshLambertMaterial({color:0xd8e2e6,transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide});
  function addGlassRail(parent,name,x,y,z,w,h,d){
    const m=campusBox(parent,name,x,y,z,w,h,d,copingGlassMat);
    m.castShadow=false;m.receiveShadow=false;
    const bar=campusBox(parent,name+'顶丝',x,y+h*0.5+0.015,z,w>d?w:0.028,0.024,d>w?d:0.028,rail);
    bar.castShadow=false;
    return m;
  }
  const brickTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#782a25';g.fillRect(0,0,w,h);
    for(let row=0;row<8;row++)for(let col=-1;col<9;col++){
      const x=col*32+(row%2)*16,y=row*16;
      g.fillStyle=['#7c2c27','#712621','#84312b','#6b231f'][(row*3+col+12)%4];g.fillRect(x+1,y+1,30,14);
      g.strokeStyle='rgba(205,186,174,0.42)';g.lineWidth=0.6;g.strokeRect(x,y,32,16);
    }
    g.fillStyle='rgba(235,232,226,0.22)';
    for(let vx=0;vx<w;vx+=64)g.fillRect(vx,0,2,h);
  });
  function bricks(w,h){const map=brickTex.clone();map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(w/3.2,h/1.28);map.needsUpdate=true;
    return new THREE.MeshLambertMaterial({map});}
  const longBrick=bricks(99,0.84),endBrick=bricks(6.1,0.84);
  const stairFlutedTex=makeTex(128,128,(g,w,h)=>{
    g.fillStyle='#6b2a22';g.fillRect(0,0,w,h);
    for(let sx=0;sx<w;sx+=8){
      g.fillStyle=sx%16===0?'#7d362c':'#58211a';g.fillRect(sx,0,6,h);
      g.fillStyle='rgba(218,212,205,0.28)';g.fillRect(sx+6,0,2,h);
    }
  });
  const stairFlutedMat=new THREE.MeshLambertMaterial({map:stairFlutedTex});
  const parapetInnerWhite=new THREE.MeshLambertMaterial({color:0xf0efe9,emissive:0x484843,emissiveIntensity:.58});
  parapetInnerWhite.userData.campusSurfaceHint='paint';
  // 院侧不再叠整面门窗图。两端是独立的红檐楼和换层通道。
  const midW=103.5,midCX=2.25;
  for(let f=0;f<C.floors;f++){
    const y=courtFloorY(f);
    [[-1.9,C.z0],[23.4,C.z1]].forEach(([back,edge])=>{
      const z=(back+edge)/2,depth=Math.abs(edge-back)+.15;
      const inwardDz=edge<5?-0.095:0.095;
      const xW0=f>=5?(edge===C.z0?S.westX:-39.75):-49.5,xW1=C.bridgeX0,gwW=xW1-xW0,gxW=(xW0+xW1)/2;
      if(gwW>0.2){
        campusBox(group,'银杏内院西侧逐层外廊楼板',gxW,y-0.1,z,gwW,0.2,depth,f===0?courtPavingMat:floorMat);
        if(f>0){
          // 直线栏板止于各层连通面。二楼整片通厅上不再叠加长栏。
          const railStart=f===1?SENIOR_TERRACE.meeting.second:f<=4?SENIOR_TERRACE.inside:xW0;
          const gxW=(railStart+xW1)*.5,gwW=xW1-railStart;
          campusBox(group,'银杏内院白色楼板边梁',gxW,y-0.02,edge,gwW,0.24,0.24,white);
          campusBox(group,'银杏内院红砖外廊栏板',gxW,y+0.52,edge,gwW,0.84,0.13,longBrick);
          campusBox(group,'银杏内院外廊内侧白墙',gxW,y+0.52,edge+inwardDz,gwW,0.84,0.06,parapetInnerWhite);
          campusBox(group,'红砖栏板白色压顶',gxW,y+0.99,edge+inwardDz*0.45,gwW,0.10,0.28,terrazzoMat);
        }
      }
      const xE0=C.bridgeX1,xE1=49.5,gwE=xE1-xE0,gxE=(xE0+xE1)/2;
      campusBox(group,'银杏内院逐层外廊楼板',gxE,y-0.1,z,gwE,0.2,depth,f===0?courtPavingMat:floorMat);
      if(f>0){
        campusBox(group,'银杏内院白色楼板边梁',gxE,y-0.02,edge,gwE,0.24,0.24,white);
        campusBox(group,'银杏内院红砖外廊栏板',gxE,y+0.52,edge,gwE,0.84,0.13,longBrick);
        campusBox(group,'银杏内院外廊内侧白墙',gxE,y+0.52,edge+inwardDz,gwE,0.84,0.06,parapetInnerWhite);
        campusBox(group,'红砖栏板白色压顶',gxE,y+0.99,edge+inwardDz*0.45,gwE,0.10,0.28,terrazzoMat);
      }
    });
  }
  [-31.5,-22.35,-13.65,-9.2,-0.5,8.5,17.5,26.5,35.5,44.5,49.5].forEach(x=>{
    [C.z0,C.z1].forEach(z=>{
      const colH=S.height;
      const baseY=5.05;
      campusBox(group,'银杏内院通高白色立柱',x,(colH+baseY)/2,z,0.26,colH-baseY,0.24,white);
    });
  });
  // 六楼和屋顶向临街一侧退回教学楼端面。
  for(const f of [5,6]){
    const y=courtFloorY(f);
    schoolStairs.rail(group,'前排高层尽端护栏',[S.westX,y,-1.86],[S.westX,y,C.z0]);
    schoolStairs.rail(group,'后排高层尽端护栏',[-39.75,y,C.z1],[-39.75,y,23.32]);
  }
  // 东端折返梯有实拍，不能镜像到马路端。
  function eastCourtEnd(){
    // 4、5 号片及 9 号片 65.91。弧台在最后一跨，东梯两侧通向前后廊。
    const side=1;
    const label='东端',endX=49.45,zCenter=seniorEndAxis.east;
    // 纵向轴由端墙开间取比，半层平台、上跑、梯口梁、侧窗和栏板共用一条轴。
    const arcZ=2.52,left=zCenter-arcZ,right=zCenter+arcZ;
    // 5 号片 4.40 秒。直肩出柱面后转弧，抵消校区横向缩放，半层落在实跑的板边。
    // 最低一座弧台板底低于人高，外圈要避开树池东侧直通医务室的通路。
    // 挑出部分起于两柱后方，转台与上方各层共用轴线。
    const shoulder=50.20,radius=2.24,rx=radius/CAMPUS_PLAN.senior.sx;
    const full=54.16,turn=50.76,lane=1.135;
    const coping=.135,wall=.86,baseTrim=.071,band=.482;
    const lower=zCenter+lane,upper=zCenter-lane;
    const stone=schoolStairs.stone;
    const cap=schoolStairs.cap;
    const tile=new THREE.MeshLambertMaterial({color:0xece9df,emissive:0x37332c,emissiveIntensity:.43});
    tile.userData.campusSurfaceHint='tile';
    const redFlute=new THREE.MeshLambertMaterial({color:0x87464a,emissive:0x2b1214,emissiveIntensity:.45});
    redFlute.userData.campusSurfaceHint='paint';
    const slat=new THREE.MeshLambertMaterial({color:0x6f393c});
    const grout=new THREE.MeshLambertMaterial({color:0xc79b91});
    const shadow=new THREE.MeshLambertMaterial({color:0x6b5453});
    // 5.mp4 4.20–5.03 秒。弧台边梁低于两侧走廊，后方可辨上行梯板。
    // 在内院一侧转半层，另一跑返回外侧整层平台。中间不穿入走廊板。
    const piece=(name,a,b,z0,z1,y,h,m)=>campusBox(end,label+name,side*(a+b)/2,y,(z0+z1)/2,b-a,h,z1-z0,m);
    const cover=(name,a,b,z0,z1,y,m=floorMat)=>piece(name,a,b,z0,z1,y-.105,.21,m);
    const stop=(a,b,z,y)=>schoolStairs.rail(end,label+'转角栏杆',[side*a,y,z],[side*b,y,z],{top:cap});
    const floors=Array.from({length:C.floors},(_,n)=>courtFloorY(n));
    const end=new THREE.Group();end.name='高三楼'+label+'连接楼梯间';
    end.userData.stairFloors=floors;
    const bays=new THREE.Group();bays.name=label+'梯间侧廊竖向细格';end.add(bays);
    // 5 号片可辨两侧通高的细金属栅和横条砖，弧台自身保留竖向错缝。
    const wire=new THREE.MeshLambertMaterial({color:0xa3a59d});
    const lengthwise=new THREE.MeshLambertMaterial({color:0xa4615c,emissive:0x310e0c,emissiveIntensity:.36});
    function grille(y,a,b){
      const count=Math.ceil((b-a)/.061);
      for(let i=1;i<count;i++){
        const z=a+(b-a)*i/count;
        const bar=campusBox(bays,label+'端廊防护细栅',side*49.451,y+2.055,z,.014,2.048,.014,wire);
        bar.userData.noCollision=true;
      }
      for(const h of [1.08,2.12,3.064]){
        const bar=campusBox(bays,label+'端廊防护横档',side*49.45,y+h,(a+b)/2,.022,.019,b-a,wire);
        bar.userData.noCollision=true;
      }
      for(let i=0;i<10;i++){
        const seam=campusBox(bays,label+'侧廊横条砖缝',side*49.362,y+.134+i*.084,(a+b)/2,.01,.012,b-a,slat);
        seam.userData.noCollision=true;
      }
    }
    end.userData.connection={side:label,floors:C.floors,startZ:C.z0,endZ:C.z1,floorOffset:courtY,roofY:C.height};group.add(end);
    const arcN=64;
    function curveProfile(rx,rz,ring,thick=.17){
      const border=(i,t)=>{
        const a=-Math.PI/2+Math.PI*i/arcN;
        return new THREE.Vector2(side*(shoulder-(rx-t/CAMPUS_PLAN.senior.sx)*Math.cos(a)),-zCenter-(rz-t)*Math.sin(a));
      };
      const points=Array.from({length:arcN+1},(_,i)=>border(i,0));
      if(ring)for(let i=arcN;i>=0;i--)points.push(border(i,thick));
      return new THREE.Shape(points);
    }
    function extruded(name,shape,base,depth,material){
      const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});geometry.rotateX(-Math.PI/2);
      const mesh=new THREE.Mesh(geometry,material);mesh.position.y=base;mesh.name=label+name;end.add(mesh);return mesh;
    }
    function rounded(y){
      const fascia=extruded('楼梯弧形廊台楼板',curveProfile(rx,radius,false),y-.25,.25,tile);
      fascia.userData.halfLanding=y;
      // 片中白梁约为红栏板高的六成。边梁、压顶和背面的直肩均有厚度。
      const arc=(name,d,lo,hi,m,thick=.17)=>extruded(name,
        curveProfile(rx+d/CAMPUS_PLAN.senior.sx,radius+d,true,thick),y+lo,hi-lo,m);
      arc('弧台外圈白梁',.009,-band,-.249,tile,.208);
      arc('弧台白砖下槛',.004,0,baseTrim,white);
      // 9 号片 65.91 秒，弧台朝院外一面为红砖，朝向行人的内面为浅色瓷砖。
      const body=arc('楼梯弧形红砖栏板',0,baseTrim,wall,redFlute);
      const geo=body.geometry,normal=geo.attributes.normal,position=geo.attributes.position;
      geo.clearGroups();body.material=[redFlute,tile];
      for(let i=0;i<position.count;i+=3){
        const inward=(position.getX(i)-shoulder)*normal.getX(i)+(position.getZ(i)-zCenter)*normal.getZ(i)<-.1;
        const mat=inward?1:0,last=geo.groups.at(-1);
        if(last&&last.materialIndex===mat)last.count+=3;
        else geo.addGroup(i,3,mat);
      }
      arc('弧形压顶暗缝',.012,wall-.036,wall,shadow,.19);
      arc('楼梯弧形白色压顶',.041,wall,wall+coping,white,.246);
      // 按弧长均分竖缝。浅缝收在压顶下，两侧外廊的横缝独立布置。
      for(let j=0;j<=116;j++){
        const a=-Math.PI/2+j*Math.PI/116;
        const x=side*(shoulder-(rx+.006)*Math.cos(a)),z=zCenter+(radius+.005)*Math.sin(a);
        const rib=campusBox(end,label+'外弧红砖竖向分缝',x,y+(wall+baseTrim-.04)/2,z,.015,wall-baseTrim-.043,.014,grout);
        rib.userData.noCollision=true;
      }
      cover('弧台转身板',shoulder,turn,left,right,y,stone);
      piece('弧台白色底梁',shoulder,turn,left,right,y-.286,.17,tile);
      for(const sign of [-1,1]){
        const z=zCenter+sign*(arcZ-.085);
        const edge=zCenter+sign*(radius-.085);
        const short=(name,w,vy,h,m)=>piece(name,shoulder-w*.5,shoulder+w*.5,
          Math.min(z,edge)-.084,Math.max(z,edge)+.084,vy,h,m);
        short('弧台内折白色封梁',.175,y-band/2,band,tile);
        short('弧台内折白砖下槛',.17,y+baseTrim/2,baseTrim,tile);
        short('弧台内折红色栏板',.162,y+(wall+baseTrim)/2,wall-baseTrim,redFlute);
        short('弧台内折白色压顶',.239,y+wall+coping*.5,coping,white);
        const inside=z-sign*.093;
        piece('弧台直肩浅色内衬',shoulder,turn,inside-.011,inside+.011,y+(wall+baseTrim)/2,wall-baseTrim,tile);
        piece('弧台直段边梁',shoulder,turn,z-.094,z+.094,y-(band+.355)*.5,band-.355,tile);
        piece('弧台直段白砖下槛',shoulder,turn,z-.089,z+.089,y+baseTrim/2,baseTrim,tile);
        piece('弧台直段红砖栏板',shoulder,turn,z-.085,z+.085,y+(wall+baseTrim)/2,wall-baseTrim,redFlute);
        piece('弧台白色压顶',shoulder,turn,z-.126,z+.126,y+wall+coping*.5,coping,white);
        const outer=zCenter+sign*(lane+2.09/2-.042);
        piece('弧台转入梯段短挡墙',turn-.081,turn+.066,Math.min(outer,z),Math.max(outer,z),y+wall/2,wall,tile);
        piece('弧台转角压顶',turn-.094,turn+.081,Math.min(outer,z),Math.max(outer,z),y+wall+coping*.5,coping,white);
        for(let j=1;j<6;j++){
          const seam=campusBox(end,label+'弧台直肩竖向砖缝',side*(shoulder+(turn-shoulder)*j/6),y+(wall+baseTrim-.045)/2,z+sign*.09,.015,wall-baseTrim-.047,.012,grout);
          seam.userData.noCollision=true;
        }
      }
      const light=new THREE.Mesh(new THREE.CylinderGeometry(.13,.14,.039,14),white);
      light.name=label+'半层吸顶灯';light.position.set(side*(shoulder-.30),y-.267,zCenter);end.add(light);
    }
    // 5 号片的斜栏板后面是灰白面。两跑之间留薄墙，端面收进扶手回转线，
    // 既不填死上部出入口，也不把首层沿廊通行带封掉。墙长和背侧构造按楼板反推。
    const spine=piece('两跑之间的梯井隔墙',turn+.08,full-.08,zCenter-.077,zCenter+.077,
      (courtY+C.height-.21)/2,C.height-.21-courtY,white);
    spine.userData.stairSpine=true;
    for(const z of [zCenter-2.44,zCenter+2.44])
      piece('梯口侧竖向白色构造柱',51.22,51.48,z-.134,z+.134,(courtY+C.height)/2,C.height-courtY,tile);
    // 5 号片右侧白立边从下层压顶一直顶到上层挑梁。沿弧与直肩交接处落柱。
    for(const sign of [-1,1]){
      const z=zCenter+sign*(radius+.135);
      const support=(a,b)=>piece('弧台折角白柱',shoulder-.122,shoulder+.126,z-.118,z+.118,(a+b)/2,b-a,tile);
      let bottom=courtY;
      for(let f=1;f<floors.length;f++){
        const y=(floors[f-1]+floors[f])/2;
        support(bottom,y-band);bottom=y+wall+coping;
      }
      support(bottom,C.height-.21);
    }
    // 除休息平台外，端廊只沿梯井两边和后侧通过。转角按楼板实高对齐。
    for(let f=0;f<=C.floors;f++){
      const y=courtFloorY(f),roof=f===C.floors,finish=!f?courtPavingMat:floorMat;
      if(roof){
        cover('连接楼平屋盖',shoulder,58.98,zCenter-3.59,zCenter+3.59,y);
        for(const [a,b] of [[zCenter-3.59,zCenter-radius],[zCenter+radius,zCenter+3.59]])
          cover('梯顶出挑直段',49.43,shoulder,a,b,y,white);
        extruded('梯间弧形顶板',curveProfile(rx,radius,false),y-.22,.22,white);
        piece('楼梯间外侧屋顶红砖栏板',58.76,58.94,zCenter-3.6,zCenter+3.6,y+.52,.84,endBrick);
        continue;
      }
      for(const [a,b] of [[-2.35,zCenter-2.285],[zCenter+2.285,23.25]])
        cover('楼梯走廊楼板',49.43,52.13,a,b,y,finish);
      cover('楼梯整层后平台',full,58.90,zCenter-3.56,zCenter+3.56,y,finish);
      for(const [a,b,z] of [[zCenter-3.51,zCenter-2.285,zCenter-2.338],[zCenter+2.285,zCenter+3.51,zCenter+2.338]]){
        cover('廊侧绕行楼板',52.11,full+.008,a,b,y,finish);
        // 临空边的实心矮板接到侧柱，阶梯在其内侧回折，栏板不越过端平台。
        piece('端廊梯井侧矮板',49.54,full,z-.072,z+.072,y+.478,.956,tile);
        piece('端廊梯井侧压顶',49.54,full,z-.09,z+.09,y+.996,.078,white);
        if(f)piece('绕行楼板边梁',49.49,full,z-.076,z+.076,y-.174,.338,white);
      }
      for(const [a,b] of [[C.z0,left],[right,C.z1]]){
        const z=(a+b)*.5,span=b-a+.05;
        campusBox(end,label+'白色横向边梁',endX,y-(f?.02:.128),z,.26,.25,span,white);
        if(f){
          campusBox(end,label+'楼梯两侧红砖栏板',endX,y+.52,z,.17,.84,span,lengthwise);
          campusBox(end,label+'楼梯两侧白色压顶',endX,y+.99,z,.24,.10,span,white);
          if(f<floors.length-1)grille(y,a,b);
        }
      }
      if(f)for(const [za,zb] of [[-1.8,zCenter-3.59],[zCenter+3.59,23.2]]){
        piece('连接楼外侧红砖栏板',51.915,52.085,za,zb,y+.52,.84,endBrick);
        piece('连接楼外侧栏板压顶',51.88,52.12,za,zb,y+.99,.1,white);
      }
      if(f){
        for(const z of [zCenter-3.47,zCenter+3.47])stop(52.04,58.77,z,y);
      }
      if(f<floors.length-1){
        const mid=(y+floors[f+1])/2;
        rounded(mid);
        const opts={id:'senior-east',width:2.09,count:11,floor:f+1,outer:[side],parapet:.986,spine:true,treadsOnly:true};
        schoolStairs.flight(end,{...opts,name:'内院'+label+'下半跑实体踏步',
          start:[side*full,y,lower],end:[side*turn,mid,lower]});
        schoolStairs.flight(end,{...opts,name:'内院'+label+'上半跑实体踏步',lane:1,
          start:[side*turn,mid,upper],end:[side*full,floors[f+1],upper]});
        const hand=lower-opts.width*.5+.042;
        for(const [x,v] of f?[[turn,mid],[full,y]]:[[turn,mid]])
          schoolStairs.returnRail(end,label+'梯井回折扶手',[side*x,hand],[side*x,2*zCenter-hand],v,(mid-y)/11);
        for(const [z,a] of [[upper-.5*opts.width+.042,zCenter-2.338],[lower+.5*opts.width-.042,zCenter+2.338]]){
          for(const [x,v] of [[turn,mid],[full,z>zCenter?y:floors[f+1]]]){
            const target=x===turn?(z<zCenter?left+.08:right-.08):a;
            campusBeam(end,label+'梯段侧扶手接头',[side*x,v+1.016+(mid-y)/22,z],[side*x,v+1.035,target],.059,cap).userData.noSupport=true;
          }
        }
      }else{
        schoolStairs.rail(end,label+'顶层梯口护栏',[side*full,y,zCenter-.115],[side*full,y,zCenter+2.338]);
      }
    }
    const uprights=[C.z0,5.14,left,right,16.13,C.z1];
    for(const z of uprights){
      const central=z===left||z===right;
      const h=central?C.height+.02:C.roofLevel+1.07;
      const bottom=central?courtY:5.05;
      campusBox(end,label+'楼梯白色竖向框架',endX,(h+bottom)/2,z,.33,h-bottom,.326,tile);
      if(central||z===C.z0||z===C.z1)
        campusBox(end,label+'连楼外侧白色竖柱',side*52.0,(h+bottom)/2,z,.292,h-bottom,.285,white);
    }
    for(let f=1;f<C.floors;f++){
      const y=courtFloorY(f);
      for(const z of uprights)
        campusBox(end,label+'廊下横向梁',side*50.79,y-.19,z,2.64,.32,.25,white);
      for(const [x,z] of [[50.58,zCenter-4.46],[55.31,zCenter],[50.58,zCenter+4.26]]){
        const light=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.034,14),white);
        light.name='高三内院'+label+'廊吸顶灯';light.position.set(side*x,y-.224,z);end.add(light);
      }
    }
    // 3、4 号片的东侧尽端，弧台两边可见后退的窗和阑墙，中间给双跑楼梯留口。
    {
      const glass=new THREE.MeshLambertMaterial({color:0x3d4c52});
      const reveal=new THREE.MeshLambertMaterial({color:0x928e81});
      for(let f=1;f<C.floors-1;f++){
        const y=courtFloorY(f);
        for(const [a,b] of [[-.30,zCenter-3.53],[zCenter+3.53,22.23]]){
          const width=b-a,cz=(a+b)*.5;
          campusBox(end,'端廊后窗下墙',52.16,y+.56,cz,.23,1.12,width,white);
          campusBox(end,'端廊后窗上梁',52.16,y+2.994,cz,.24,.73,width,white);
          campusBox(end,'端廊窗台',52.035,y+1.16,cz,.31,.09,width,reveal);
          campusBox(end,'端廊上层暗窗',52.19,y+1.87,cz,.074,1.53,width,glass);
          for(let n=0;n<=6;n++)
            campusBox(end,'内院端廊白色窗梃',52.13,y+1.87,a+width*n/6,.17,1.55,n%3?.064:.34,white);
          campusBox(end,'端廊后窗横框',52.13,y+2.14,cz,.17,.065,width,white);
        }
      }
    }
    // 东端外侧留成通透框架和栏板，楼梯外墙不封成整面实墙。
    {
      [zCenter-3.5,zCenter+3.5].forEach(z=>campusBox(end,'东端外楼梯支撑柱',58.85,(C.height+1.12)/2,z,0.30,C.height+1.12,0.30,white));
      for(let f=0;f<C.floors;f++){
        const y=courtFloorY(f);
        campusBox(end,'东端外楼梯白色横梁',58.85,y-0.02,zCenter,0.26,0.24,7.2,white);
        if(f>0){
          campusBox(end,'东端外楼梯红砖栏板',58.85,y+0.52,zCenter,0.17,0.84,7.0,endBrick);
          campusBox(end,'东端外楼梯栏板压顶',58.85,y+0.99,zCenter,0.24,0.10,7.2,white);
        }
      }
    }
    {
      const broomStickMat=new THREE.MeshLambertMaterial({color:0xb89c72}),broomHeadMat=new THREE.MeshLambertMaterial({color:0x584635});
      for(const [bx,bz] of [[57.81,zCenter-3.14],[58.14,zCenter-3.1]]){
        campusBeam(end,'东端楼梯底清洁扫把杆',[bx,courtY+0.06,bz],[bx+0.25,courtY+1.25,bz],0.022,broomStickMat);
        campusBox(end,'东端楼梯底扫把头',bx,courtY+0.06,bz,0.16,0.10,0.28,broomHeadMat);
      }
    }
    // 9 号片反看挑台，转身位的一侧有竖格栅，杆件止于侧墙，不能横跨梯段。
    for(let f=1;f<floors.length;f++){
      const y=(floors[f-1]+floors[f])*.5;
      const h=floors[f]-floors[f-1]-band-wall-coping;
      for(const z of [left+.06,right-.06]){
        for(let i=0;i<5;i++)
          piece('半层侧格竖杆',shoulder+i*.126,shoulder+i*.126+.018,z-.017,z+.017,
            y+wall+coping+h*.5,h,wire).userData.noCollision=true;
        for(const dh of [.35,1.12])piece('半层侧格横杆',shoulder,turn,z-.014,z+.014,y+wall+coping+dh,.022,wire).userData.noCollision=true;
      }
    }
    batchStaticBoxes(bays);batchStaticBoxes(end);
  }
  makeSeniorRoadGallery(group,C,courtFloorY,floorMat,courtPavingMat,white,endBrick);
  eastCourtEnd();

  // 底层与前排走廊、二排教学楼一楼、临街连廊、东端楼梯及连接翼统一坐落在与入口最上一阶等高的 courtY=2.035m 台基之上，铺装采用中性石材灰地砖。
  const podiumGrayMat=new THREE.MeshLambertMaterial({color:0xb4b8b1});
  campusBox(group,'银杏内院底层台基实体',2.0,courtY/2-0.02,20.5,122.4,courtY-0.04,44.8,podiumGrayMat);
  const courtTileGeo=new THREE.PlaneGeometry(113.0,44.6);courtTileGeo.rotateX(-Math.PI/2);
  const ctp=courtTileGeo.attributes.position,ctuv=courtTileGeo.attributes.uv;
  for(let i=0;i<ctp.count;i++)ctuv.setXY(i,ctp.getX(i),ctp.getZ(i));
  const courtTileFloor=new THREE.Mesh(courtTileGeo,courtPavingMat);
  courtTileFloor.position.set(4.5,courtY+0.002,20.5);courtTileFloor.name='银杏内院地面铺装';group.add(courtTileFloor);

  plantSeniorGarden(group,C);
  const cornerWallMat=new THREE.MeshLambertMaterial({color:0xcfcfc9,emissive:0x2e2f2c,emissiveIntensity:.38});
  const metalBoxMat=new THREE.MeshLambertMaterial({color:0xb8bebc,emissive:0x222524,emissiveIntensity:.28});
  campusBox(group,'花圃左侧内院实墙',44.95,courtY+1.50,0.88,4.20,3.02,0.22,cornerWallMat);
  campusBox(group,'花圃左侧墙嵌入式消防箱',45.20,courtY+1.38,1.01,0.44,0.58,0.06,metalBoxMat);


  // 高三第二排教学楼一楼敞开柱廊与前后排中央天桥连廊（对齐卫星俯视图与图一—图六）
  const midCeilY=5.05,midColMat=new THREE.MeshLambertMaterial({color:0xeeede8,emissive:0x4b4b47,emissiveIntensity:.68});
  const midCeilingMat=new THREE.MeshLambertMaterial({color:0xf8f8f3,emissive:0x62625d,emissiveIntensity:.85});
  midColMat.userData.campusSurfaceHint='paint';midCeilingMat.userData.campusSurfaceHint='paint';
  const midBaseMat=new THREE.MeshLambertMaterial({color:0x6d7470});
  const midRosewood=new THREE.MeshLambertMaterial({color:0x241512,emissive:0x0c0605,emissiveIntensity:.35});
  const midBenchTop=new THREE.MeshLambertMaterial({color:0xc2c6c0,emissive:0x2b2d2a,emissiveIntensity:.25});
  const midBenchLeg=new THREE.MeshLambertMaterial({color:0xa8aeaa,emissive:0x222523,emissiveIntensity:.22});
  midBenchTop.userData.campusSurfaceHint='polishedStone';midBenchLeg.userData.campusSurfaceHint='concrete';
  const midLedMat=new THREE.MeshBasicMaterial({color:0xfdfef8});
  const exitSignTex=makeTex(256,96,(g,w,h)=>{
    g.fillStyle='#136e3b';g.fillRect(0,0,w,h);g.strokeStyle='#e8f6ed';g.lineWidth=6;g.strokeRect(4,4,w-8,h-8);
    g.fillStyle='#ffffff';g.font='bold 38px "Microsoft YaHei"';g.textAlign='center';g.textBaseline='middle';
    g.fillText('安全出口',w/2,h/2+2);
  });
  const exitSignMat=new THREE.MeshBasicMaterial({map:exitSignTex});
  function makePillScreenMat(topChar,lines,plumCol){
    const tex=makeRecipe(384,1024,(g,w,h)=>{
      g.fillStyle='#221310';g.fillRect(0,0,w,h);
      g.fillStyle='#f7f6f0';g.fillRect(20,128,w-40,h-244);
      g.fillStyle='#ecece5';g.fillRect(20,18,w-40,96);g.fillRect(20,h-100,w-40,82);
      g.strokeStyle='#221310';g.lineWidth=6;
      for(let lx=20;lx<w-36;lx+=38){g.strokeRect(lx,18,34,48);g.strokeRect(lx,66,34,48);g.strokeRect(lx,h-100,34,41);g.strokeRect(lx,h-59,34,41);}
      if(topChar){
        g.fillStyle='#f2f1ea';g.fillRect(w/2-34,26,68,80);g.strokeRect(w/2-34,26,68,80);
        g.fillStyle='#20221f';g.font='bold 42px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
        g.fillText(topChar,w/2,67);
      }
      g.fillStyle='#1f2825';g.font='30px KaiTi, serif';g.textAlign='center';g.textBaseline='alphabetic';
      lines.forEach((s,c)=>Array.from(s).forEach((ch,r)=>g.fillText(ch,256-c*86,210+r*64)));
      g.strokeStyle=plumCol||'#2a5063';g.lineWidth=3.5;g.beginPath();g.moveTo(32,h-146);g.bezierCurveTo(120,h-232,200,h-152,334,h-220);g.stroke();
    });
    return new THREE.MeshLambertMaterial({map:tex,emissive:0x2a2a27,emissiveIntensity:.40});
  }
  const midScrollMats=[
    makePillScreenMat('仁',['子曰知之者不如好之者','好之者不如乐之者'],'#7a2626'),
    makePillScreenMat('智',['克己复礼为仁','厚德载物以润学子'],'#2a5063'),
    makePillScreenMat('信',['海阔凭鱼跃','天高任鸟飞'],'#2a5063'),
    makePillScreenMat('礼',['博学之审问之','慎思之明辨之'],'#7a2626')
  ];
  const midBoardTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#d2c7a4';g.fillRect(0,0,w,h);
    g.strokeStyle='#9ea6a8';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12);
    g.fillStyle='#f7f4ea';
    for(let c=0;c<4;c++)g.fillRect(22+c*120,26,104,204);
    g.fillStyle='#4a4c49';
    for(let c=0;c<4;c++)for(let r=0;r<8;r++)g.fillRect(32+c*120,44+r*22,82-(r%3)*12,7);
  });
  const redBoardTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#9b1e28';g.fillRect(0,0,w,h);
    g.strokeStyle='#c8cfd0';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12);
    g.fillStyle='#f6e088';g.font='bold 26px "Microsoft YaHei"';g.textAlign='center';
    g.fillText('高中部优秀学子光荣榜',w/2,42);
    g.fillStyle='#f6f3ea';
    for(let c=0;c<4;c++)g.fillRect(22+c*120,60,104,172);
    g.fillStyle='#3d474e';
    for(let c=0;c<4;c++)for(let r=0;r<6;r++)g.fillRect(32+c*120,76+r*24,84-(r%2)*14,9);
  });
  const midBoardMat=new THREE.MeshLambertMaterial({map:midBoardTex,emissive:0x2b2922,emissiveIntensity:.35});
  const redBoardMat=new THREE.MeshLambertMaterial({map:redBoardTex,emissive:0x2b1214,emissiveIntensity:.35});

  const brightShowTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#f8e38c';g.fillRect(0,0,w,h);
    g.strokeStyle='#b8222a';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);
    g.fillStyle='#b8222a';g.fillRect(20,18,w-40,42);
    g.fillStyle='#ffe898';g.font='bold 24px "Microsoft YaHei"';g.textAlign='center';
    g.fillText('细致精细创辉煌 · 优秀学子榜',w/2,46);
    g.fillStyle='#fffbe8';for(let c=0;c<4;c++)g.fillRect(24+c*118,74,104,158);
    g.fillStyle='#6b4c38';for(let c=0;c<4;c++)for(let r=0;r<6;r++)g.fillRect(34+c*118,90+r*22,82-(r%2)*14,9);
  });
  const brightShowMat=new THREE.MeshBasicMaterial({map:brightShowTex});

  // 1) 入口轴线上的连廊，两排外廊都保持直通。
  const bridgeCenterX=(C.bridgeX0+C.bridgeX1)/2,bridgeW=C.bridgeX1-C.bridgeX0,bridgeZ0=-1.8,bridgeZ1=23.2,bridgeD=bridgeZ1-bridgeZ0,bridgeCZ=(bridgeZ0+bridgeZ1)/2;
  const bridgeGroup=new THREE.Group();bridgeGroup.name='高三前后排中央连廊天桥';group.add(bridgeGroup);
  const bridgeRoofMat=campusRoofFinish('dark'),bridgeRedMat=new THREE.MeshLambertMaterial({color:0xa76e62});
  const bridgeTopY=C.height;
  // 连廊是深灰方格磨石，坡口是浅磨石。纹理重复以实物比例控制，避免一块瓷砖铺满半层。
  const slabMap=makeRecipe(768,768,(c,w,h)=>{
    c.fillStyle='#96928b';c.fillRect(0,0,w,h);
    let seed=59097;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const colors=['#5e5954','#665d51','#4d4c4c','#eae6da','#c4b7a9','#a7a699'];
    for(let i=0;i<38500;i++){
      c.globalAlpha=.26+random()*.42;c.fillStyle=colors[i%colors.length];
      c.fillRect(random()*w,random()*h,.4+random()*2.62,.55+random()*2.43);
    }
    c.globalAlpha=1;c.fillStyle='#57554f';
    for(const k of [0,384]){c.fillRect(k,0,1.8,h);c.fillRect(0,k,w,1.8);}
  },[4,12]);
  slabMap.wrapS=slabMap.wrapT=THREE.RepeatWrapping;
  const bridgeStone=new THREE.MeshLambertMaterial({map:slabMap,emissive:0x403d36,emissiveIntensity:.41});
  bridgeStone.userData.campusSurfaceHint='polishedStone';
  campusBox(bridgeGroup,'中央连廊天桥灰色平屋面',bridgeCenterX,bridgeTopY+0.18,bridgeCZ,bridgeW+0.4,0.36,bridgeD+0.4,bridgeRoofMat);
  [-1,1].forEach(sx=>campusBox(bridgeGroup,'中央连廊屋顶红檐边线',bridgeCenterX+sx*(bridgeW/2+0.12),bridgeTopY+0.52,bridgeCZ,0.22,0.44,bridgeD+0.4,bridgeRedMat));
  for(let f=1;f<C.floors;f++){
    const fy=courtFloorY(f),ceilF=f===C.floors-1?bridgeTopY:courtFloorY(f+1);
    campusBox(bridgeGroup,'中央连廊逐层侧廊楼板',bridgeCenterX,fy-0.10,bridgeCZ,bridgeW,0.20,bridgeD,bridgeStone);
    campusBox(bridgeGroup,'中央连廊浅色吊底',bridgeCenterX,fy-.208,bridgeCZ,bridgeW,.016,bridgeD,white).userData.noCollision=true;
    for(const sx of [-1,1]){
      const edgeX=sx<0?C.bridgeX0+.08:C.bridgeX1-.08,inwardDx=sx<0?0.095:-0.095;
      campusBox(bridgeGroup,'中央连廊上层纵梁',edgeX+inwardDx*0.5,ceilF-0.24,10.75,0.26,0.42,19.8,white);
      const zSegs=sx<0?[[C.z0,9.32],[14.23,C.z1]]:[[C.z0,C.z1]];
      for(const [zA,zB] of zSegs){
        campusBox(bridgeGroup,'中央连廊外缘边梁',edgeX,fy-0.02,(zA+zB)/2,0.24,0.24,zB-zA,white);
        campusBox(bridgeGroup,'中央连廊外缘红砖栏板',edgeX,fy+0.52,(zA+zB)/2,0.13,0.84,zB-zA,endBrick);
        campusBox(bridgeGroup,'中央连廊内侧白抹灰栏板',edgeX+inwardDx,fy+0.52,(zA+zB)/2,0.06,0.84,zB-zA,parapetInnerWhite);
        campusBox(bridgeGroup,'中央连廊外缘水磨石压顶',edgeX+inwardDx*0.45,fy+0.99,(zA+zB)/2,0.28,0.10,zB-zA,terrazzoMatZ);
      }
      if(sx<0){
        // 图二拐角：楼梯口右侧连接天桥的半高红褐砖上挂横楣与转角横梁（朝西与朝南双面对齐图二拐角）
        campusBox(bridgeGroup,'中央连廊拐角上挂红砖楣',edgeX,ceilF-0.46,16.18,0.18,0.68,3.9,stairFlutedMat);
        campusBox(bridgeGroup,'中央连廊拐角上挂白底梁',edgeX,ceilF-0.84,16.18,0.22,0.12,3.9,white);
        campusBox(bridgeGroup,'中央连廊南口上挂红砖楣',bridgeCenterX,ceilF-0.52,20.55,bridgeW-0.4,0.72,0.18,stairFlutedMat);
        campusBox(bridgeGroup,'中央连廊南口上挂白底梁',bridgeCenterX,ceilF-0.92,20.55,bridgeW-0.4,0.12,0.22,white);
      }
      for(const czCol of [C.z0,6.8,13.6,C.z1]){
        if(sx<0&&czCol===13.6)continue;
        campusBox(bridgeGroup,'中央连廊上层立柱',edgeX+inwardDx*0.3,(fy+ceilF)/2,czCol,0.34,ceilF-fy,0.34,white);
      }
    }
    for(const bzBeam of [6.8,13.6])campusBox(bridgeGroup,'中央连廊上层横梁',bridgeCenterX,ceilF-0.22,bzBeam,bridgeW-0.3,0.36,0.34,white);
  }
  campusBox(bridgeGroup,'中央连廊一楼顶板',bridgeCenterX,midCeilY-0.10,bridgeCZ,bridgeW,0.20,bridgeD,midCeilingMat);
  [3.2,6.84,14.60].forEach((bz,bi)=>{
    for(const bx of [-22.35,-13.65]){
      if(bx===-22.35&&bi===2)continue; // 同一位置由枣红门垛收口
      const postZ=bx===-22.35&&bi===1?6.561:bz;
      campusBox(bridgeGroup,'中央连廊一楼方柱',bx,(courtY+midCeilY)/2,postZ,0.54,midCeilY-courtY,0.58,midColMat);
      campusBox(bridgeGroup,'中央连廊方柱脚',bx,courtY+0.08,postZ,0.57,0.16,0.61,midBaseMat);
      campusBox(bridgeGroup,'中央连廊方柱梁托',bx,midCeilY-0.24,postZ,0.64,0.26,0.68,midColMat);
    }
    campusBox(bridgeGroup,'中央连廊一楼横向顶梁',bridgeCenterX,midCeilY-0.23,bz,bridgeW-0.3,0.46,0.44,midColMat);
    const scrMat=midScrollMats[(bi+1)%midScrollMats.length];
    const scr=new THREE.Mesh(new THREE.BoxGeometry(0.64,2.24,0.68),[scrMat,scrMat,midRosewood,midRosewood,scrMat,scrMat]);
    scr.position.set(-13.65,courtY+1.14,bz);scr.name='中央连廊贴柱书法画屏';bridgeGroup.add(scr);
    campusBox(bridgeGroup,'中央连廊画屏边框',-13.65,courtY+2.28,bz,0.67,0.045,0.71,midRosewood);
  });
  for(const [za,zb] of [[-2.35,3.2],[3.2,6.84],[6.84,14.6],[14.6,23.2]]){
    const zm=(za+zb)/2,len=zb-za-0.54;
    for(const bx of [-22.35,-13.65])campusBox(bridgeGroup,'中央连廊一楼纵向梁',bx,midCeilY-0.21,zm,0.40,0.42,len,midColMat);
    campusBox(bridgeGroup,'中央连廊中轴LED灯管',bridgeCenterX,midCeilY-0.16,zm,0.12,0.05,1.45,midLedMat);
    if(za>=3.2&&zb<=17.0){
      campusBox(bridgeGroup,'中央连廊东侧石条长凳座板',-13.65,courtY+0.34,zm,0.40,0.06,len-0.54,midBenchTop);
      for(const dz of [-len*0.26,len*0.26])campusBox(bridgeGroup,'中央连廊石条长凳支脚',-13.65,courtY+0.16,zm+dz,0.32,0.32,0.16,midBenchLeg);
    }
  }
  // 首层近景同时可见金字、胸像和展板。两门垛各在一跑外侧，左侧回跑的斜板下可见院树。
  const doorX=C.bridgeX0+.262,wDoorZ0=9.386,wDoorZ1=14.178;
  const opening=wDoorZ1-wDoorZ0,doorCenter=(wDoorZ0+wDoorZ1)*.5;
  const timber=new THREE.MeshLambertMaterial({color:0x6b4142,emissive:0x5b3940,emissiveIntensity:.75});
  const foyer=(name,x,y,z,w,h,d,m)=>campusBox(bridgeGroup,name,x,courtY+y,z,w,h,d,m);
  function facing(name,x,y,z,w,h,map){
    const m=new THREE.MeshLambertMaterial({map,emissive:0x29221b,emissiveIntensity:.25});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);
    o.position.set(x,courtY+y,z);o.rotation.y=Math.PI/2;o.name=name;bridgeGroup.add(o);o.userData.noCollision=true;
    return o;
  }
  const beamH=midCeilY-courtY-2.571;
  foyer('西主楼梯一楼门上过梁墙',doorX,2.571+beamH/2,doorCenter,.784,beamH,opening,timber);
  for(const [z,text]of [[wDoorZ0-.25,'养天地正气'],[wDoorZ1+.25,'法古今完人']]){
    // 两段同断面。把长对角拼缝分开，避免沿正面持续推行时胶囊在对角线处侧滑。
    const lower=.904;
    foyer('梯口门垛下段',doorX,.5*lower,z,.784,lower,.50,timber);
    foyer('楼梯入口枣红门垛',doorX,(midCeilY-courtY+lower)/2,z,.784,midCeilY-courtY-lower,.50,timber);
    const tex=makeRecipe(320,1536,(g,w,h)=>{
      g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
      g.font='bold 207px KaiTi,STKaiti,serif';
      Array.from(text).forEach((c,i)=>{
        const v=200+i*273;
        g.shadowColor='#563124';g.shadowBlur=5;g.shadowOffsetY=4;g.shadowOffsetX=-3;
        g.fillStyle='#9f6d37';g.fillText(c,156,v+4);
        g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0;g.fillStyle='#efd7a0';g.fillText(c,160,v);
      });
    });
    facing('金字 · '+text,doorX+.398,1.453,z,.488,2.357,tex).material.alphaTest=.32;
  }
  const matEdge=new THREE.MeshLambertMaterial({color:0xab8030,emissive:0x553014,emissiveIntensity:.45});
  const felt=new THREE.MeshLambertMaterial({color:0x872e31,emissive:0x762629,emissiveIntensity:.37});
  foyer('主梯首级地垫包边',-21.764,.004,10.531,1.551,.007,2.276,matEdge).userData.noCollision=true;
  foyer('主梯首级枣红垫',-21.762,.009,10.531,1.51,.004,2.211,felt).userData.noCollision=true;
  // 2020 届影片里两旁为落地银框，展板下方透光。只复现版式，省去人像与个人信息。
  function foyerPanel(k){
    return makeRecipe(1024,512,(g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#ad2b21');sky.addColorStop(.22,'#f1c254');
      sky.addColorStop(.6,'#f3da87');sky.addColorStop(1,'#b73925');
      g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle='#8c2017';g.fillRect(0,0,w,72);
      g.textAlign='center';g.textBaseline='middle';g.font='bold 39px "Microsoft YaHei"';
      g.fillStyle='#ffe09a';g.fillText(['文理并进　再创高考新高','高考风采　铸就辉煌','校园风采'][k],w/2,37);
      g.fillStyle='#9e3726';
      for(const s of [-1,1]){
        g.save();g.translate(s>0?0:w,0);g.scale(s,1);
        g.beginPath();g.moveTo(0,0);g.lineTo(78,0);g.quadraticCurveTo(33,128,22,175);g.lineTo(42,h);g.lineTo(0,h);g.fill();
        g.fillStyle='#e9954a';g.strokeStyle='#ffdc69';g.lineWidth=3;
        for(let j=0;j<10;j++){g.beginPath();g.arc(90+43*j,505,33,Math.PI,Math.PI*2);g.stroke();}
        g.restore();
      }
      for(let i=0;i<(k?5:3);i++){
        const x=61+i*(k?183:310),span=k?166:274;
        g.fillStyle='#a33422';g.fillRect(x,102,span*.65,12);
        for(let j=0;j<3;j++){
          const y=128+j*111;
          g.fillStyle=(i+j)%2?'#deceaa':'#ebe5d3';g.fillRect(x,y,span,83);
          if(!k&&i===2&&j<2){
            for(let m=0;m<12;m++){
              const height=7+4.76*m+(m%3)*5;
              g.fillStyle=m%2?'#b93823':'#c5531b';g.fillRect(x+11+m*21,y+78-height,15,height);
            }
          }else if(k||i===2){
            g.fillStyle='#88a6af';g.fillRect(x+3,y+3,span-6,26);
            g.fillStyle='#90836d';g.fillRect(x+3,y+28,span-6,48);
            for(let m=0;m<4;m++)for(let n=0;n<11;n++){
              g.fillStyle=['#e5e0d2','#669083','#efe8de','#7a5651'][(m+2*n+i+j)%4];
              g.fillRect(x+6+n*(span-8)/11,y+26+m*12,(span-13)/12,9);
            }
          }else{
            g.fillStyle='#855844';
            for(let m=0;m<6;m++)g.fillRect(x+9,y+9+11*m,span-22-(i+m+j)%4*18,4);
          }
          g.fillStyle='#8e3825';g.fillRect(x+14,y+88,span-36,4);
        }
      }
    });
  }
  const polish=new THREE.MeshPhongMaterial({color:0xbeb9af,specular:0xc5c8ce,shininess:66,emissive:0x605956,emissiveIntensity:.48});
  const rim=new THREE.MeshLambertMaterial({color:0x777675,emissive:0x524944,emissiveIntensity:.41});
  for(const [id,[lo,hi]]of [[6.671,8.937],[14.641,17.624],[17.66,20.626]].entries()){
    const z=(lo+hi)/2,w=hi-lo;
    foyer('梯厅宣传栏深色背板',-22.24,1.464,z,.12,1.56,w,rim);
    facing('西主楼梯外墙宣传栏',-22.158,1.47,z,w-.13,1.402,foyerPanel(id));
    for(const s of [-1,1]){
      foyer('首层展板银灰边框',-22.211,1.467+s*.748,z,.169,.071,w,polish);
      foyer('展板内缘压条',-22.136,1.467+s*.702,z,.043,.018,w-.054,rim).userData.noCollision=true;
      foyer('展板落地窄脚',-22.21,1.109,z+s*(w/2-.034),.147,2.216,.073,polish);
    }
  }
  const chips=makeTex(512,512,(g,w,h)=>{
    let value=84251;
    const next=()=>((value=(Math.imul(value,1664525)+1013904223)>>>0)/4294967296);
    g.fillStyle='#e0d5c7';g.fillRect(0,0,w,h);g.globalAlpha=.54;
    const colors=['#847662','#eee8df','#938573','#a5987d','#fffbf7'];
    for(let j=0;j<9400;j++){
      g.fillStyle=colors[j%colors.length];
      g.fillRect(w*next(),h*next(),1+next()*2.92,1+next()*2.79);
    }
  },[5.86,1.002]);
  const treadCap=new THREE.MeshLambertMaterial({map:chips,emissive:0x968272,emissiveIntensity:.49});
  const faceMarble=treadCap.clone();faceMarble.map=chips.clone();faceMarble.map.repeat.set(5.86,.34);
  faceMarble.map.needsUpdate=true;faceMarble.userData.campusSurfaceHint='polishedStone';
  const plaster=new THREE.MeshLambertMaterial({color:0xf1e9db,emissive:0x665949,emissiveIntensity:.52});
  plaster.userData.campusSurfaceHint='paint';
  polish.userData.campusSurfaceHint='metal';
  treadCap.userData.campusSurfaceHint='polishedStone';
  const china=new THREE.MeshLambertMaterial({color:0xece4d7,emissive:0x71645a,emissiveIntensity:.42});
  china.userData.campusSurfaceHint='paint';

  // 2) 主梯东侧为正门连廊。正对楼梯时右侧上行，半层折回左侧，屋顶按实际开间封板。
  const stairCX=(C.stairX0+C.stairX1)/2,stairW=C.stairX1-C.stairX0,stairZ0=8.61,stairZ1=14.93,stairD=stairZ1-stairZ0,stairCZ=(stairZ0+stairZ1)/2;
  const westStairGroup=new THREE.Group();westStairGroup.name='高三中央连廊西侧主楼梯间';group.add(westStairGroup);
  const pierGrayMat=new THREE.MeshLambertMaterial({color:0xd8d7d0,emissive:0x3c3c38,emissiveIntensity:.45});
  pierGrayMat.userData.campusSurfaceHint='paint';
  const ribbedWallTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#ecebe4';g.fillRect(0,0,w,h);
    g.fillStyle='rgba(145,146,140,0.28)';
    for(let x=0;x<w;x+=16)g.fillRect(x,0,2,h);
  },[2,2]);
  const ribbedWallMat=new THREE.MeshLambertMaterial({map:ribbedWallTex,emissive:0x42423e,emissiveIntensity:.48});
  // 两端灰白收边与平台同轴。
  campusBox(westStairGroup,'西侧主楼梯间转角灰白墙墩',C.stairX0+0.14,(courtY+bridgeTopY)/2,14.50,0.28,bridgeTopY-courtY,.86,pierGrayMat);
  campusBox(westStairGroup,'西侧主楼梯间南侧转角墙墩',stairCX,(5.05+bridgeTopY)/2,stairZ1-0.14,stairW,bridgeTopY-5.05,0.28,pierGrayMat);
  campusBox(westStairGroup,'西侧主楼梯间北端边柱',C.stairX0+0.16,(courtY+bridgeTopY)/2,stairZ0+0.16,0.32,bridgeTopY-courtY,0.32,pierGrayMat);
  // 沿连廊的栏板和梯间侧墙采用同一对洞口边线。原先正对入口的通高背景墙会封死上层。
  for(const [a,b] of [[stairZ0,9.32],[14.23,stairZ1]])
    campusBox(westStairGroup,'西侧主楼梯间内侧竖纹墙垛',C.stairX1-.08,(5.05+bridgeTopY)/2,(a+b)/2,.18,bridgeTopY-5.05,b-a,ribbedWallMat);
  campusBox(westStairGroup,'西侧主楼梯间屋面',stairCX,bridgeTopY+0.18,stairCZ,stairW+0.4,0.36,stairD+0.4,bridgeRoofMat);
  campusBox(westStairGroup,'西侧主楼梯间红檐',C.stairX0-0.12,bridgeTopY+0.52,stairCZ,0.22,0.44,stairD+0.4,bridgeRedMat);
  campusBox(westStairGroup,'西侧主楼梯间北上过梁',stairCX,midCeilY-0.25,stairZ0+0.12,stairW,0.50,0.24,white);
  campusBox(westStairGroup,'西侧主楼梯间北侧边柱',C.stairX1-0.16,(courtY+bridgeTopY)/2,stairZ0+0.16,0.34,bridgeTopY-courtY,0.34,white);
  const seamGrayMat=new THREE.MeshLambertMaterial({color:0x9c9d96});
  for(let f=1;f<C.floors;f++){
    const fy=courtFloorY(f);
    // 转角灰白墙墩细腻水平分缝凹线（图二细节）
    campusBox(westStairGroup,'转角墙墩水平分缝',C.stairX0-0.005,fy+0.02,14.50,0.016,0.022,.86,seamGrayMat);
    campusBox(westStairGroup,'转角南墙墩水平分缝',stairCX,fy+0.02,stairZ1+0.005,stairW+0.01,0.022,0.016,seamGrayMat);
    // 横向栏板止于侧柱。
    campusBox(westStairGroup,'西侧楼梯间北口边梁',stairCX,fy-0.02,stairZ0+0.12,stairW,0.24,0.24,white);
    campusBox(westStairGroup,'西侧楼梯间竖向红棕格栅栏板',stairCX,fy+0.52,stairZ0+0.12,stairW-0.3,0.84,0.17,stairFlutedMat);
    campusBox(westStairGroup,'西侧楼梯间水磨石压顶',stairCX,fy+0.99,stairZ0+0.12,stairW-0.2,0.10,0.24,terrazzoMat);
    campusBox(westStairGroup,'西侧楼梯间上层梁',stairCX,fy+C.floorH-0.22,stairZ0+0.12,stairW,0.44,0.24,white);
  }
  // 五楼回拍可见中央折返梯有浅弧形半层，压顶随弧线展开。位于原中轴梯间，
  // 不占临街通厅。弧度和压顶厚度按投影估算，内边逐段与板面同轴。
  const stairWall=new THREE.MeshLambertMaterial({color:0xf2eee8,emissive:0x64625e,emissiveIntensity:.47});
  stairWall.userData.campusSurfaceHint='tile';
  const stepTrim=new THREE.MeshLambertMaterial({map:makeTerrazzoTex([1,4]),color:0xb4afa4,emissive:0x403a31,emissiveIntensity:.47});
  stepTrim.userData.campusSurfaceHint='polishedStone';
  function mainLanding(y,far){
    const steps=42;
    const side=dx=>Array.from({length:steps+1},(_,i)=>{
      const t=2*i/steps-1;
      return [-29.086-.49*(1-t*t)+dx,11.75+t*2.64];
    });
    function shell(name,rim,h,base,material){
      const shape=new THREE.Shape(rim.map(([x,z])=>new THREE.Vector2(x,-z)));
      const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});
      geo.rotateX(-Math.PI/2);
      const part=new THREE.Mesh(geo,material);part.name=name;part.position.y=base;westStairGroup.add(part);
      return part;
    }
    shell('西侧主楼梯半层休息平台',[...side(0),[far,14.39],[far,9.11]],.224,y-.224,floorMat);
    const arc=(label,lo,hi,dy,h,m)=>shell(label,[...side(lo),...side(hi).reverse()],h,y+dy,m).userData.noSupport=true;
    arc('主梯半层弧台白边梁',-.025,.214,-.423,.423,white);
    arc('主梯半层瓷面矮栏',.013,.186,0,.999,stairWall);
    arc('主梯半层外弧砖带',-.016,.017,.085,.899,stairFlutedMat);
    arc('主梯半层磨石压顶',-.023,.219,.989,.084,stepTrim);
    for(const z of [9.175,14.325]){
      campusBox(westStairGroup,'主梯转台侧收口',(-29.019+far)/2,y+.499,z,29.019+far,.998,.149,stairWall);
      campusBox(westStairGroup,'主梯转台侧压顶',(-29.019+far)/2,y+1.031,z,29.019+far,.084,.186,stepTrim);
    }
  }
  // 首层两边柱间是整跨开口。楼上两边的短墙落在开间边界上。
  // 第一段右手是大块暖白墙砖，内侧是带磨石压顶的实体斜栏板。
  const firstWall=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#e4dcd4';g.fillRect(0,0,w,h);
    g.fillStyle='#c4b9af';
    for(let i=0;i<4;i++){g.fillRect(128*i,0,.91,h);g.fillRect(0,128*i,w,1);}
    g.fillStyle='#fdf8f2';
    for(let i=0;i<4;i++)g.fillRect(0,128*i+1,w,.9);
  },[3.86,1.861]);
  const firstTile=new THREE.MeshLambertMaterial({map:firstWall,emissive:0x8b7e72,emissiveIntensity:.415});
  firstTile.userData.campusSurfaceHint='paint';
  campusBox(westStairGroup,'主梯首层右侧实墙',-25.108,(courtY+5.05)/2,9.237,5.116,5.05-courtY,.302,firstTile);
  const site=(n,x,y,z,w,h,d,m)=>{
    const piece=campusBox(westStairGroup,n,x,courtY+y,z,w,h,d,m);piece.userData.noCollision=true;return piece;
  };
  site('首层主梯明线',-22.938,1.971,9.406,.019,1.331,.021,polish);
  site('首层主梯方开关',-22.938,1.376,9.428,.103,.108,.049,polish);
  site('首层梯间开关面',-22.938,1.381,9.456,.056,.071,.014,china);
  for(const j of [0,1]){
    const x=-23.78-1.665*j,y=2.134+.65*j;
    site('主梯首层木画框',x,y,9.407,.718,.491,.053,timber);
    const ink=makeTex(512,344,(g,w,h)=>{
      g.fillStyle='#f2dec0';g.fillRect(0,0,w,h);
      g.fillStyle='#44382f';g.textAlign='center';g.textBaseline='middle';
      // 画框位置有近景，原文部分被遮，采用入口所见楹联作示意。
      g.font='45px KaiTi,serif';
      const lines=j?['法古今完人','养天地正气']:['养天地正气','法古今完人'];
      lines.forEach((a,i)=>Array.from(a).forEach((c,r)=>g.fillText(c,w*.61-i*112,66+52*r)));
      g.fillStyle='#ae4432';g.fillRect(76,245,33,34);
    });
    const sheet=new THREE.Mesh(new THREE.PlaneGeometry(.662,.437),new THREE.MeshLambertMaterial({map:ink,emissive:0x302015}));
    sheet.position.set(x,courtY+y,9.439);sheet.name='首层小幅字画';sheet.userData.noCollision=true;westStairGroup.add(sheet);
  }
  // 4F 向下的镜头中，两侧是到踏面的暖白色大砖。靠墙一侧不用第二道斜栏挡住字画。
  const landingTile=firstTile.clone();
  landingTile.map=firstWall.clone();landingTile.map.repeat.set(3.69,12.18);landingTile.map.needsUpdate=true;
  for(const [z,name]of [[9.161,'主梯北侧瓷面墙'],[14.359,'主梯南侧瓷面墙']])
    campusBox(westStairGroup,name,stairCX,(5.05+bridgeTopY)/2,z,stairW,bridgeTopY-5.05,.45,landingTile);
  // 毕业片 503–530 秒沿四楼左跑下楼。横幅与扇面画框随坡递降。
  // 画心为按镜头色块绘制的枝叶示意，不复刻原作或署名。
  const galleryImages=[0,1,2].map(id=>{
    const map=makeTex(512,360,(c,w,h)=>{
      c.fillStyle='#f2e6cf';c.fillRect(0,0,w,h);
      c.save();
      if(id===2){
        c.beginPath();c.arc(256,380,327,3.91,5.52);c.arc(256,380,176,5.52,3.91,true);c.closePath();
        c.fillStyle='#fff6e4';c.fill();c.strokeStyle='#cdba92';c.stroke();c.clip();
        for(let i=0;i<16;i++){
          const phi=3.9+i*.108;c.beginPath();c.moveTo(256,380);c.lineTo(256+334*Math.cos(phi),380+334*Math.sin(phi));c.stroke();
        }
      }
      let seed=6184+id;
      const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      c.lineCap='round';
      function branch(x,y,theta,length,n){
        const u=x+length*Math.cos(theta),v=y+length*Math.sin(theta);
        c.lineWidth=n*1.27+1;c.strokeStyle='#50443b';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
        if(n<1){
          for(let j=0;j<7;j++){
            c.fillStyle=['#7a8975','#57606a','#b77b50','#625843','#a54527'][Math.floor(5*rand())];
            c.globalAlpha=.36+.38*rand();c.beginPath();c.ellipse(u+34*rand()-17,v+24*rand()-12,3+8*rand(),3+5*rand(),3*rand(),0,2*Math.PI);c.fill();
          }
          c.globalAlpha=1;return;
        }
        branch(u,v,theta-.27-rand()*.44,length*.765,n-1);
        branch(u,v,theta+.50+rand()*.39,length*.747,n-1);
      }
      branch(237+id*17,301,-1.43-id*.119,76,5);branch(170,284,-1.36-id*.15,59,4);
      c.restore();c.fillStyle='#a5402c';c.fillRect(49,251,20,23);
    });
    return new THREE.MeshLambertMaterial({map,emissive:0x38281a,emissiveIntensity:.34});
  });
  const stairNotice=makeTex(336,288,(g,w,h)=>{
    g.fillStyle='#b52722';g.fillRect(0,0,w,h*.52);
    g.fillStyle='#08754b';g.fillRect(0,h*.52,w,h*.48);
    g.textAlign='center';g.textBaseline='middle';g.font='bold 40px "Microsoft YaHei"';
    g.fillStyle='#f7d779';g.fillText('上下楼梯',168,47);g.fillText('靠右慢行',168,103);
    g.fillStyle='#faf5e5';g.font='bold 32px "Microsoft YaHei"';g.fillText('注意脚下',210,198);
    g.font='22px "Microsoft YaHei"';g.fillText('有序通行',210,246);
    g.fillRect(29,242,78,6);g.fillRect(29,227,55,15);g.fillRect(29,212,33,15);
    g.beginPath();g.arc(61,179,8,0,Math.PI*2);g.fill();
    g.strokeStyle='#faf5e5';g.lineWidth=6;g.beginPath();g.moveTo(59,189);g.lineTo(70,207);g.lineTo(90,215);g.lineTo(97,234);g.moveTo(61,194);g.lineTo(53,207);g.stroke();
  });
  const caution=new THREE.MeshLambertMaterial({map:stairNotice,emissive:0x39291f,emissiveIntensity:.31});
  // 4F 依据 503–530 秒下楼近景，5F 依据另一条 218–221 秒转向片段。
  function fixtures(n,y,below,mid,near,far){
    const fixture=(k,x,v,z,w,h,d,m)=>{
      const p=campusBox(bridgeGroup,k,x,y+v,z,w,h,d,m);
      return p;
    };
    const skin=(...a)=>{const p=fixture(...a);p.userData.noCollision=true;return p;};
    const sign=makeTex(192,224,(c,w,h)=>{
      c.fillStyle='#98232a';c.fillRect(0,0,w,h);c.fillStyle='#fff4e4';
      c.font='bold 132px Arial';c.fillText(n,31,144);c.font='bold 65px Arial';c.fillText('F',111,144);
      c.fillStyle='#343c3d';c.fillRect(0,176,w,48);c.fillStyle='#ede5d0';c.font='26px "Microsoft YaHei"';
      c.fillText('教学楼',52,209);
    });
    const floorLabel=new THREE.Mesh(new THREE.PlaneGeometry(.311,.365),new THREE.MeshLambertMaterial({map:sign}));
    floorLabel.name='中轴梯层号 '+n+'F';floorLabel.rotation.y=Math.PI;
    floorLabel.position.set(-23.029,y+1.955,14.114);floorLabel.userData.noCollision=true;bridgeGroup.add(floorLabel);
    function frame(key,x,v,z,w,h,angle,m){
      const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);
      o.name=key;o.position.set(x,y+v,z);o.rotation.y=angle;o.userData.noCollision=true;bridgeGroup.add(o);
    }
    for(const j of [0,1]){
      const x=-24.051-1.731*j,v=1.524-.795*j;
      skin('中轴梯左墙画框',x,v,14.114,.798,.535,.042,timber);
      frame('中轴梯左墙枝叶画心',x,v,14.088,.742,.49,Math.PI,galleryImages[j]);
      if(n===2)continue; // 首层右墙已有门边字画
      // 511–513 秒从半层回看，右墙两画朝下一层门口降低。按右跑的踏面标高定位，
      // 不套用左跑的降序，避免下方画框在整层楼板和梯口边梁中露头。
      const step=j?8:3,px=near+(far-near)*(step-.5)/10;
      const h=below+(mid-below)*step/10+1.584-y;
      skin('中轴梯转角画框',px,h,9.406,.794,.536,.042,timber);
      frame('中轴梯转角扇面',px,h,9.431,.741,.49,0,galleryImages[j?2:1]);
    }
    if(n>2)frame('半层梯转角红绿提示',far-.544,mid+1.592-y,9.391,.59,.514,0,caution);
    if(n!==4&&n!==5)return;
    const sat=(color,emissive,kind='paint')=>{
      const m=new THREE.MeshPhongMaterial({color,emissive,emissiveIntensity:.42,shininess:56,specular:0xbbc2c4});
      m.userData.campusSurfaceHint=kind;return m;
    };
    const steel=sat(0xbac2c4,0x706e6b,'metal'),steel2=sat(0x8b9498,0x4b494b,'metal');
    const graphite=sat(0x35383a,0x171b1c),red=sat(0xb32c27,0x65201b),pipe=sat(0x34393d,0x171917);
    const post=(name,a,b,r,m)=>{
      const q=new THREE.Vector3(a[0],y+a[1],a[2]),v=new THREE.Vector3(b[0],y+b[1],b[2]).sub(q);
      const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),12),m);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
      o.position.copy(q.addScaledVector(v,.5));o.name=name;o.userData.noCollision=true;bridgeGroup.add(o);
    };
    post('中轴梯廊明管',[-20.994,2.829,2.241],[-20.994,2.829,19.75],.077,pipe);
    post('中轴梯过廊明管',[-22.22,2.866,2.366],[-13.65,2.866,2.366],.085,pipe);
    post('中轴梯靠墙立管',[-22.175,.074,8.33],[-22.175,2.82,8.33],.082,n===4?plaster:steel);
    post('中轴梯连接短管',[-22.175,2.82,8.33],[-21.014,2.82,8.33],.069,pipe);
    for(const z of [3.25,5.92,8.18,10.66,13.07,16.01,18.71])
      skin('中轴梯明管吊架',-20.994,3.006,z,.028,.372,.04,graphite);
    if(n===5){
      fixture('五楼梯侧红色灭火器箱',-22.112,.344,8.901,.389,.688,.504,red);
      skin('灭火器箱门边',-21.915,.328,8.901,.013,.572,.458,graphite);
      skin('灭火器箱门',-21.901,.328,8.901,.013,.55,.432,red);
      const label=makeTex(256,124,(c,w,h)=>{
        c.fillStyle='#b72e27';c.fillRect(0,0,w,h);c.fillStyle='#fff3d6';c.textAlign='center';
        c.font='bold 46px "Microsoft YaHei"';c.fillText('灭火器箱',128,59);
        c.font='bold 23px Arial';c.fillText('FIRE',128,97);
      });
      const plate=new THREE.Mesh(new THREE.PlaneGeometry(.412,.199),new THREE.MeshLambertMaterial({map:label}));
      plate.name='灭火器箱白字';plate.rotation.y=Math.PI/2;plate.position.set(-21.892,y+.457,8.901);
      plate.userData.noCollision=true;bridgeGroup.add(plate);
    }
    const prefix=n===5?'五楼':'四楼';
    for(const [id,z]of [15.881,17.975].entries()){
      fixture(prefix+'饮水柜柜身',-21.995,.458,z,.783,.797,1.812,steel2);
      fixture(prefix+'饮水柜背板',-22.308,1.086,z,.175,.66,1.812,steel);
      skin(prefix+'饮水槽内壁',-21.935,.866,z,.648,.053,1.713,graphite);
      skin(prefix+'饮水槽底',-21.939,.893,z,.521,.024,1.63,steel2);
      fixture(prefix+'饮水槽卷边',-21.59,.881,z,.092,.146,1.819,steel);
      skin(prefix+'饮水柜上沿',-22.294,1.421,z,.229,.058,1.856,steel);
      for(const side of [-1,1]){
        fixture(prefix+'饮水柜侧沿',-21.918,.886,z+side*.869,.752,.148,.081,steel);
        skin('饮水柜门缝',-21.582,.441,z+side*.444,.061,.739,.876,graphite);
        skin('饮水柜双开门',-21.545,.441,z+side*.444,.039,.704,.821,steel);
        skin('饮水柜下脚',-22.008,.059,z+side*.741,.663,.118,.103,graphite);
        for(let j=0;j<4;j++)skin('饮水柜散热窗',-21.522,.199+.039*j,z+side*.448,.017,.014,.43,steel2);
      }
      for(let j=-2;j<=2;j++){
        const u=z+.326*j;
        post('饮水柜水嘴',[-22.223,1.211,u],[-22.043,1.211,u],.029,steel2);
        post('饮水柜出水管',[-22.056,1.212,u],[-22.056,1.141,u],.023,steel);
        skin('饮水柜开关',-22.105,1.255,u,.105,.039,.063,j===-2?red:steel2);
      }
      skin('饮水柜温控面板',-21.511,.701,z-.661,.021,.098,.212,graphite);
      skin('饮水柜状态灯',-21.499,.709,z-.602,.018,.028,.048,red);
      skin('饮水柜排水孔',-21.813,.911,z+.616,.093,.014,.091,graphite);
      if(!id){
        post('饮水柜接地管',[-22.303,.121,14.923],[-22.303,1.824,14.923],.033,white);
        skin('饮水柜墙侧开关盒',-22.326,1.889,14.801,.143,.174,.258,white);
        skin('饮水柜开关',-22.231,1.876,14.801,.072,.08,.139,steel2);
      }
    }
    skin('梯口灯开关',-22.816,1.561,14.097,.167,.161,.051,stepTrim);
    post('梯口灯开关明线',[-22.816,1.59,14.113],[-22.816,3.144,14.113],.017,steel2);
    if(n===4)return;
    fixture('饮水柜旁小桌',-21.995,.836,19.296,.706,.076,.742,stepTrim);
    for(const x of [-22.278,-21.719])for(const z of [19.006,19.59])
      fixture('饮水柜小桌钢脚',x,.395,z,.054,.806,.049,steel2);
    for(const [z,m]of [[19.127,red],[19.386,white],[19.533,steel2]]){
      post('饮水柜随手杯',[-21.823,.883,z],[-21.823,1.028,z],.049,m);
      post('饮水柜杯口',[-21.823,1.028,z],[-21.823,1.033,z],.04,graphite);
    }
    post('五楼饮水柜旁扫帚杆',[-21.749,.089,14.848],[-22.307,1.394,14.985],.022,red);
    skin(prefix+'饮水柜旁扫帚头',-21.749,.056,14.847,.124,.093,.247,graphite);
  }
  const posterMatA=new THREE.MeshLambertMaterial({map:makeTex(128,96,(g,w,h)=>{g.fillStyle='#c4512c';g.fillRect(0,0,w,h);g.fillStyle='#e8efe9';g.fillRect(8,22,w-16,h-30);g.fillStyle='#1f6e3d';g.fillRect(14,52,w-28,28);})});
  for(let f=0;f<C.floors-1;f++){
    const fy=courtFloorY(f),nextY=courtFloorY(f+1),mid=(fy+nextY)/2;
    // 下半层平台时，斜托板的胶囊支撑会高于最后一级约 7 mm。
    // 只由既有实体踏面承重；踏面、平台、扶手和托板仍按原坐标渲染并阻挡。
    const opts={solidCoping:stepTrim,id:'senior-center',floor:f+1,name:'中央连廊西侧梯踏步',width:2.236,count:10,outer:[-1,1],parapet:.975,treadsOnly:true};
    const near=-24.01,far=-27.49;
    // 122 秒正侧近景能沿右墙数出十二道踏步前缘。第一段贴门垛起步，
    // 原半层转台、二层以上和回跑的轴线及高程不变。长度按开间近似。
    const trim={top:treadCap,face:faceMarble,side:plaster,nose:plaster};
    const approach={count:f?10:12,wallSkirt:f?china:null,railSides:[1],finish:trim};
    schoolStairs.flight(westStairGroup,{...opts,...approach,start:[f?near:-22.54,fy,10.52],end:[far,mid,10.52]});
    schoolStairs.flight(westStairGroup,{...opts,lane:1,railSides:f?[1]:[-1,1],wallSkirt:f?china:null,finish:trim,start:[far,mid,13.00],end:[near,nextY,13.00]});
    campusBox(westStairGroup,'西侧主楼梯层间平台',(near-22.49)/2,nextY-.10,11.75,-22.49-near,.2,5.28,floorMat);
    mainLanding(mid,far);
    campusBox(westStairGroup,'主楼梯半层平台边梁',far-.092,mid-.186,11.75,.184,.368,5.28,white);
    campusBox(westStairGroup,'主楼梯整层平台边梁',near+.092,nextY-.178,11.75,.184,.352,5.28,white);
    for(const [x,v] of f?[[far,mid],[near,fy]]:[[far,mid]]){
      const top=1.016+(mid-fy)/20;
      campusBox(westStairGroup,'主梯白色中栏收口',x,v+top*.5,11.76,.118,top,.338,stairWall).userData.noSupport=true;
      campusBox(westStairGroup,'主梯中栏磨石顶',x,v+top,11.76,.144,.067,.375,stepTrim).userData.noSupport=true;
    }
    if(f===C.floors-2)schoolStairs.rail(westStairGroup,'西梯到顶护栏',[near,nextY,9.16],[near,nextY,11.92]);
    {
      const pst=new THREE.Mesh(new THREE.PlaneGeometry(.582,.485),posterMatA);
      pst.position.set(C.stairX1+.029,nextY+1.62,14.58);pst.rotation.y=Math.PI/2;westStairGroup.add(pst);
    }
    fixtures(f+2,nextY,fy,mid,near,far);
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.142,.151,.049,14),white);
    lamp.name='西主梯半层转台灯';lamp.position.set(-28.27,mid-.25,11.76);westStairGroup.add(lamp);
  }
  batchStaticBoxes(bridgeGroup);batchStaticBoxes(westStairGroup);

  // 3) 高三二排一楼敞开柱廊（图二/图三/图五：两侧列 cz=23.2 与 cz=29.4 均包覆红木书法画屏，内侧墙体退至 30.8 留出右侧方柱廊道）
  seniorBackDeck(group,'高三二排一楼白灰顶板',midCX-midW/2,midCX+midW/2,
    R.middleZ-R.middleDepth/2,R.middleZ+R.middleDepth/2,midCeilY-.106,.188,midCeilingMat);
  const camBody=new THREE.MeshLambertMaterial({color:0x222628});
  for(const camX of [39.5,46.8]){
    campusBox(group,'二排走廊监控支架',camX,midCeilY-.38,23.2,.05,.18,.05,camBody);
    const camObj=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.15,10),camBody);
    camObj.rotation.z=Math.PI/2+.25;camObj.position.set(camX+.08,midCeilY-.46,23.2);camObj.name='二排走廊监控摄像头';group.add(camObj);
  }
  const midColsX=[-45.0,-37.2,-29.8,-22.35,-13.65,-5.85,1.95,9.75,17.55,25.35,33.15,40.95,48.2];
  midColsX.forEach((cx,idx)=>{
    for(const cz of [23.2,29.4,35.6]){
      campusBox(group,'二排一楼灰白方柱',cx,(courtY+midCeilY)/2,cz,0.54,midCeilY-courtY,0.58,midColMat);
      campusBox(group,'二排方柱脚踢脚',cx,courtY+0.08,cz,0.57,0.16,0.61,midBaseMat);
      campusBox(group,'二排方柱顶梁托',cx,midCeilY-0.24,cz,0.64,0.26,0.68,midColMat);
    }
    campusBox(group,'二排一楼横向梁',cx,midCeilY-0.23,29.4,0.44,0.46,12.8,midColMat);
    for(const pcz of [23.2,29.4]){
      const scrMat=midScrollMats[(idx+(pcz>25?2:0))%midScrollMats.length];
      const scr=new THREE.Mesh(new THREE.BoxGeometry(0.62,2.24,0.66),[scrMat,scrMat,midRosewood,midRosewood,scrMat,scrMat]);
      scr.position.set(cx,courtY+1.14,pcz);scr.name='二排一楼贴柱书法画屏';group.add(scr);
      campusBox(group,'二排画屏上下边框',cx,courtY+2.28,pcz,0.65,0.045,0.69,midRosewood);
    }
    if(idx>0){
      const prev=midColsX[idx-1],xm=(prev+cx)/2,bw=cx-prev-0.54;
      for(const cz of [23.2,29.4,35.6]){
        const south=cz===35.6&&xm>-13.5&&xm<-6;
        campusBox(group,'二排一楼纵向梁',xm,midCeilY-.21,south?35.746:cz,bw,.42,south?.30:.40,midColMat);
      }
      campusBox(group,'二排走廊中轴LED灯管',xm,midCeilY-0.16,26.3,1.65,0.05,0.14,midLedMat);
      const isCentralBay=(xm>-22.2&&xm<-13.8);
      if(!isCentralBay){
        const bz=23.2;
        campusBox(group,'二排柱间石条长凳座板',xm,courtY+0.34,bz,bw-0.46,0.06,0.42,midBenchTop);
        for(const dx of [-bw*0.28,bw*0.28])campusBox(group,'二排石条长凳支脚',xm+dx,courtY+0.16,bz,0.16,0.32,0.34,midBenchLeg);
      }
      if(isCentralBay){
        campusBox(group,'二排中轴透光后门过梁',xm,courtY+2.68,35.7,bw+0.54,0.68,0.22,white);

      }else{
        campusBox(group,'二排一楼内侧实墙',xm,(courtY+midCeilY)/2,30.8,bw+0.54,midCeilY-courtY,0.22,white);
        campusBox(group,'二排一楼后侧墙体',xm,(courtY+midCeilY)/2,35.7,bw+0.54,midCeilY-courtY,0.22,white);
        const brdMat=(idx%3===1)?brightShowMat:(idx%2===0?redBoardMat:midBoardMat);
        const brd=new THREE.Mesh(new THREE.PlaneGeometry(bw-0.7,1.58),brdMat);
        brd.position.set(xm,courtY+1.45,30.67);brd.rotation.y=Math.PI;brd.name='二排走廊浅金边框宣传栏';group.add(brd);
      }
    }
  });
  // 二排一楼走廊东端文化墙（图三实拍：退后至 x = 51.8，在 x = 48.2 末柱后留出 3.6m 宽敞左右通行拐角，左转经花坛东缘直达医务室）
  const mottoWallTex=makeRecipe(1024,512,(g,w,h)=>{
    g.fillStyle='#e5e6e0';g.fillRect(0,0,w,h);
    // 顶部天光漫射柔和渐变与底部干净灰白墙裙
    const grad=g.createLinearGradient(0,0,0,120);
    grad.addColorStop(0,'#f5f6f1');grad.addColorStop(1,'#e5e6e0');
    g.fillStyle=grad;g.fillRect(0,0,w,120);
    g.fillStyle='#dcded8';g.fillRect(0,h-104,w,104);
    g.strokeStyle='#c6c8c0';g.lineWidth=2;g.beginPath();g.moveTo(24,h-104);g.lineTo(w-24,h-104);g.stroke();
    // 校徽与「汕头市潮阳实验学校办学理念」标题
    g.fillStyle='#b8212b';g.beginPath();g.arc(w*.235,78,20,0,Math.PI*2);g.fill();
    g.fillStyle='#2f6f44';g.beginPath();g.arc(w*.235,81,13,0.15,Math.PI-0.15,false);g.fill();
    g.fillStyle='#f5f4ee';g.beginPath();g.arc(w*.235,72,5,0,Math.PI*2);g.fill();
    g.fillStyle='#2c2e2d';g.font='bold 42px KaiTi, "Microsoft YaHei", serif';g.textAlign='left';
    g.fillText('汕头市潮阳实验学校办学理念',w*.275,92);
    // 13 幅阶梯拱形竖排卷轴展板（含右上角扇形灰纹几何顶饰、圆印、左列副题框与竖排正文）
    const nPanels=13,pw=58,gap=14,startX=(w-(nPanels*pw+(nPanels-1)*gap))/2;
    for(let i=0;i<nPanels;i++){
      const sx=startX+i*(pw+gap),arch=Math.round((1-Math.pow((i-6)/6,2))*44);
      const sy=174-arch,ph=222+arch;
      g.fillStyle='#f4f3ed';g.fillRect(sx,sy,pw,ph);
      g.strokeStyle='#b2b1a8';g.lineWidth=2;g.strokeRect(sx,sy,pw,ph);
      // 顶部扇形几何装饰角与圆徽（对照图三每幅展板顶部的灰色四分之一圆弧扇饰）
      g.save();g.beginPath();g.rect(sx+1,sy+1,pw-2,48);g.clip();
      g.fillStyle='#9fa29c';g.beginPath();g.arc(sx+pw,sy+46,44,Math.PI,Math.PI*1.5);g.lineTo(sx+pw,sy+46);g.closePath();g.fill();
      g.strokeStyle='#e8e8e2';g.lineWidth=1.5;
      for(let r=14;r<=38;r+=8){g.beginPath();g.arc(sx+pw,sy+46,r,Math.PI,Math.PI*1.5);g.stroke();}
      g.restore();
      g.strokeStyle='#7a7d78';g.lineWidth=2;g.beginPath();g.arc(sx+pw-16,sy+26,7,0,Math.PI*2);g.stroke();
      // 左侧竖向主题小框
      g.fillStyle='#e7e4dc';g.fillRect(sx+5,sy+52,15,ph-62);
      g.strokeStyle='#9b6b65';g.lineWidth=1.4;g.strokeRect(sx+5,sy+52,15,ph-62);
      g.fillStyle='#723834';for(let r=0;r<5;r++)g.fillRect(sx+9,sy+60+r*22,7,14);
      // 右侧竖排正文墨迹
      g.fillStyle='#4b4d4a';
      for(let c=0;c<2;c++)for(let r=0;r<7;r++)g.fillRect(sx+26+c*13,sy+58+r*21,6,13);
    }
  });
  campusBox(group,'二排一楼尽端文化墙实体',51.8,(courtY+midCeilY)/2,26.3,0.24,midCeilY-courtY,6.4,white);
  const mottoFace=new THREE.Mesh(new THREE.PlaneGeometry(6.2,midCeilY-courtY-0.14),new THREE.MeshLambertMaterial({map:mottoWallTex,emissive:0x42423e,emissiveIntensity:.50}));
  mottoFace.position.set(51.66,(courtY+midCeilY)/2,26.3);mottoFace.rotation.y=-Math.PI/2;mottoFace.name='二排一楼尽端办学理念文化墙';group.add(mottoFace);
  campusBox(group,'二排尽端采光天井灯槽',50.4,midCeilY-0.06,26.3,2.0,0.08,6.2,midLedMat);
  // 3、4 号片里可见两侧栏板外的绛色横幅和走廊内的红灯笼。
  const cBannerMat=new THREE.MeshLambertMaterial({color:0xa31b26,emissive:0x2c070a,emissiveIntensity:.38});
  const lanternTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#b81828';g.fillRect(0,0,w,h);
    g.strokeStyle='#7a0e18';g.lineWidth=3;
    for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
    for(const cx of [w*0.25,w*0.5,w*0.75]){
      g.fillStyle='#e2b84a';g.beginPath();g.arc(cx,h*0.5,22,0,Math.PI*2);g.fill();
      g.fillStyle='#9e1522';g.font='bold 28px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
      g.fillText('福',cx,h*0.5+2);
    }
  });
  const lanternBody=new THREE.MeshLambertMaterial({map:lanternTex,emissive:0x38080c,emissiveIntensity:.45});
  const lanternGold=new THREE.MeshLambertMaterial({color:0xdab248,emissive:0x3a2c0c,emissiveIntensity:.35});
  const tasselRed=new THREE.MeshLambertMaterial({color:0xc41e2a,emissive:0x32060a,emissiveIntensity:.40});
  makeSeniorCourtCloth(group,C,courtFloorY);
  // 图二右上角三楼走廊侧挂红绸标牌
  campusBox(group,'三楼外廊吊挂红标牌',-11.2,10.72,21.05,0.08,0.92,0.42,cBannerMat);
  const lanternCoords=[[-14.25,22.35],[-4.0,20.9],[10.0,20.9],[24.0,20.9],[38.0,20.9],[-8.0,0.6],[8.0,0.6],[24.0,0.6],[38.0,0.6]];
  for(const [lx,lz] of lanternCoords){
    const ly=lz>21?courtY+2.54:courtY+2.60;
    const lan=new THREE.Mesh(new THREE.SphereGeometry(0.38,16,12),lanternBody);
    lan.scale.set(1.02,0.86,1.02);lan.position.set(lx,ly,lz);lan.name='内院廊檐红灯笼';group.add(lan);
    campusBox(group,'内院灯笼上金箍',lx,ly+0.31,lz,0.24,0.05,0.24,lanternGold);
    campusBox(group,'内院灯笼下金箍',lx,ly-0.31,lz,0.22,0.05,0.22,lanternGold);
    for(const [tx,tz] of [[-0.07,-0.07],[0.07,-0.07],[-0.07,0.07],[0.07,0.07],[0,0]]){
      campusBox(group,'内院灯笼红金长穗',lx+tx,ly-0.52,lz+tz,0.024,0.38,0.024,tx===0?lanternGold:tasselRed);
    }
  }

  batchStaticBoxes(group);
}


/* 高二楼与高三楼前庭之间的连续树丛，留出看台出口及连接楼通道。 */
{
  const group = new THREE.Group(); group.name = '操场南端高二高三过渡绿地'; scene.add(group);
  const controls = [[42,70],[49,69],[53,73],[54,82],[49,95],[43,102],[35,96],[39,84]];
  const curve = new THREE.CatmullRomCurve3(controls.map(([x,z]) => new THREE.Vector3(x,0,z)),true,'centripetal');
  const points = curve.getPoints(64).slice(0,-1);
  const shape = new THREE.Shape(points.map(p => new THREE.Vector2(p.x,-p.z)));
  const geometry = new THREE.ShapeGeometry(shape); geometry.rotateX(-Math.PI/2);
  const bed = new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:0x61764c}));
  bed.position.y=0.2; bed.name='高二楼南出口弧形绿地'; group.add(bed);
  const stone=new THREE.MeshLambertMaterial({color:0xd7d8cc});
  points.forEach((a,i)=>{ const b=points[(i+1)%points.length];
    campusBeam(group,'南侧过渡绿地弧形边石',[a.x,0.23,a.z],[b.x,0.23,b.z],0.32,stone);
  });
  const trees=[[45,73,3.3],[45.47,78.1,3.2],[50,84,3.8],[44,92,4.0],[40,96,3.0]];
  const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18,0.3,4,7),
    new THREE.MeshLambertMaterial({color:0x6c5942}),trees.length);
  const crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),
    new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),trees.length*3);
  trunks.name='南侧过渡绿地树干'; crowns.name='南侧连续树丛';
  const dummy=new THREE.Object3D(),color=new THREE.Color(),palette=[0x3c602f,0x50763b,0x60834b];
  trees.forEach(([x,z,r],i)=>{
    dummy.position.set(x,2.2,z); dummy.scale.set(1,1,1); dummy.updateMatrix(); trunks.setMatrixAt(i,dummy.matrix);
    [[0,5.4,0,1],[-0.4,5.0,0.3,0.76],[0.4,6.2,-0.2,0.7]].forEach(([dx,y,dz,k],j)=>{
      dummy.position.set(x+dx*r,y,z+dz*r); dummy.scale.set(r*k,r*k*0.85,r*k);
      // 两棵树从场侧伸入高二西梯。保持树干和西缘，按山墙外皮收回冠幅。
      if(i<2){
        const west=dummy.position.x-dummy.scale.x,east=Math.min(46.37,dummy.position.x+dummy.scale.x);
        dummy.position.x=(west+east)/2;dummy.scale.x=(east-west)/2;
      }
      dummy.updateMatrix();
      crowns.setMatrixAt(i*3+j,dummy.matrix); color.setHex(palette[(i+j)%3]); crowns.setColorAt(i*3+j,color);
    });
  });
  trunks.instanceMatrix.needsUpdate=true; crowns.instanceMatrix.needsUpdate=true; crowns.instanceColor.needsUpdate=true;
  group.add(trunks,crowns); batchStaticBoxes(group);
}

// ---------- src/scene/senior-colonnade.js ----------
/* 实拍首层：灰白方柱、梁格、深灰半抛光地砖、中式花格书法屏风、石条凳与祈福牌长廊。展览屏风不是承重柱。 */
{
  const root=scene.getObjectByName('高三楼航拍细化'),E=SENIOR_ENTRY;
  const hall=new THREE.Group();hall.name='高三楼首层连续柱廊';root.add(hall);
  const floorY=E.landingY,ceilingY=5.05;
  hall.userData.colonnade={floorY,ceilingY,columnWidth:.52,columnPitch:4.4,centralPassage:5.6};
  const plasterTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#f0efe8';g.fillRect(0,0,w,h);
    for(let i=0;i<70;i++){
      g.fillStyle=i%2?'rgba(182,184,176,0.10)':'rgba(250,248,242,0.14)';
      g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*65,14+Math.random()*45,Math.random()*3,0,Math.PI*2);g.fill();
    }
    speckle(g,w,h,2200,0.03,false);
  },[4,4]);
  const white=new THREE.MeshLambertMaterial({map:plasterTex,color:0xf7f6f1,emissive:0x4e4e4a,emissiveIntensity:.72});
  const ceilingMat=new THREE.MeshLambertMaterial({map:plasterTex,color:0xfaf9f5,emissive:0x666560,emissiveIntensity:.86});
  const columnMat=new THREE.MeshLambertMaterial({map:plasterTex,color:0xf2f3ee,emissive:0x434440,emissiveIntensity:.62});
  const base=new THREE.MeshLambertMaterial({color:0x6d7470});
  const metal=new THREE.MeshLambertMaterial({color:0xc8ceca});
  const dark=new THREE.MeshLambertMaterial({color:0x2d3634});
  const rosewood=new THREE.MeshLambertMaterial({color:0x241512,emissive:0x0c0605,emissiveIntensity:.35});
  // The interior is painted plaster/concrete, not the small exterior ceramic tiles.
  white.userData.campusSurfaceHint=ceilingMat.userData.campusSurfaceHint=columnMat.userData.campusSurfaceHint='paint';
  base.userData.campusSurfaceHint='concrete';rosewood.userData.campusSurfaceHint='paint';
  const S=SENIOR_SCHOOL,westX=S.westX,eastX=S.eastX;
  const frontZ=x=>{
    const t=Math.max(0,Math.min(1,(x+4)/(eastX+4)));
    return -9-(x>-4?6.8*Math.pow(Math.sin(Math.PI*t),1.35):0);
  };
  function box(name,x,y,z,w,h,d,mat){
    const m=campusBox(hall,name,x,y,z,w,h,d,mat);m.userData.noDoorCut=true;return m;
  }
  function slabShape(stairOpening=false){
    const s=new THREE.Shape(SENIOR_FRONT_WALL.points.map(([x,z])=>new THREE.Vector2(x,-z)));
    s.lineTo(eastX,-1.0);
    if(stairOpening){s.lineTo(-15.2,-1.0);s.lineTo(-15.2,4);s.lineTo(-20.8,4);s.lineTo(-20.8,-1.0);}
    s.lineTo(westX,-1.0);s.closePath();return s;
  }
  const ceilingGeo=new THREE.ExtrudeGeometry(slabShape(),{depth:.20,bevelEnabled:false});ceilingGeo.rotateX(-Math.PI/2);
  const slab=new THREE.Mesh(ceilingGeo,ceilingMat);slab.position.y=ceilingY-.206;slab.name='柱廊连续浅灰顶板';slab.userData.noDoorCut=true;hall.add(slab);
  // 对照图四花圃与走廊实拍：复用中浅中性石材灰地砖（约 #868a88 - #949896，微哑半抛光）
  const pavingMap=(typeof window!=='undefined'&&window.SENIOR_STONE_PAVING)||makeTex(1024,1024,(g,w,h)=>{
    g.fillStyle='#787c7a';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64){
      for(let x=-256;x<w;x+=256){
        const offset=(y/64%2)*128;
        const baseCol=['#898d8b','#848886','#8f9391','#868a88'][(y/64+x/256+9)%4];
        g.fillStyle=baseCol;g.fillRect(x+offset+1.8,y+1.8,252.4,60.4);
        g.fillStyle='rgba(255,255,255,0.042)';g.fillRect(x+offset+8,y+14,238,10);
        g.fillStyle='rgba(0,0,0,0.045)';g.fillRect(x+offset+14,y+40,220,8);
      }
    }
    speckle(g,w,h,3200,0.04,false);
  });
  pavingMap.wrapS=pavingMap.wrapT=THREE.RepeatWrapping;pavingMap.repeat.set(1/2.8,1/2.8);
  const floorMat=new THREE.MeshLambertMaterial({map:pavingMap});
  floorMat.userData.campusSurfaceHint='tile';
  const floorGeo=new THREE.ShapeGeometry(slabShape(false));floorGeo.rotateX(-Math.PI/2);
  const p=floorGeo.attributes.position,uv=floorGeo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i),p.getZ(i));
  const floor=new THREE.Mesh(floorGeo,floorMat);
  floor.name='高三首层灰色条缝铺地';floor.position.y=floorY+.003;floor.userData.noDoorCut=true;hall.add(floor);
  // 中央通廊向入口红柱雨棚下延伸铺地，覆盖 z=-4..-18.4（消除原平台与主楼曲线间的裸灰断层）
  const portFloorShape=new THREE.Shape();
  portFloorShape.moveTo(-23.6,4.0);portFloorShape.lineTo(-12.4,4.0);
  portFloorShape.lineTo(-12.4,18.4);portFloorShape.lineTo(-23.6,18.4);portFloorShape.closePath();
  const portFloorGeo=new THREE.ShapeGeometry(portFloorShape);portFloorGeo.rotateX(-Math.PI/2);
  const pp=portFloorGeo.attributes.position,puv=portFloorGeo.attributes.uv;
  for(let i=0;i<pp.count;i++)puv.setXY(i,pp.getX(i),pp.getZ(i));
  const portFloor=new THREE.Mesh(portFloorGeo,floorMat);
  portFloor.name='高三中央通廊入口延伸铺地';portFloor.position.y=floorY+.006;portFloor.userData.noDoorCut=true;hall.add(portFloor);

  // 对照实拍柱距、柱数与直线透视走廊：西翼 3 跨柱，左转东翼柱廊共 6 对可见立柱，直通尽头医务室门墙
  const westCols=[-38.0,-31.4,-24.8];
  const eastCols=[-11.8,-0.6,7.4,15.2,23.0,31.2];
  const endX=42.85;
  const uniqueXs=[...westCols,...eastCols,endX];
  hall.userData.colonnade.columnPitch=8.0;
  hall.userData.colonnade.eastVisibleColumns=eastCols.length;
  hall.userData.colonnade.infirmaryX=endX;
  function rows(x){
    if(x<-15)return [frontZ(x)+.35,frontZ(x)+6.55];
    if(x>=endX-.1)return [frontZ(x)+.38,-2.35];
    // 东翼仅留单排内廊柱列（牛顿背后仅一条东西向柱廊直通医务室，柱后紧邻银杏内院）
    let z0;
    if(x<=-0.6)z0=-8.64-(x+11.8)*(.88/11.2);
    else if(x<=23.0)z0=-9.52-(x+0.6)*(3.48/23.6);
    else z0=-13.00-(x-23.0)*(.60/8.2);
    const z1=-3.45+(x+11.8)*.023;
    return [Math.max(frontZ(x)+.35,z0),z1];
  }
  uniqueXs.forEach((x,i)=>{
    const zs=rows(x);
    zs.forEach((z,row)=>{
      const support=box('高三首层灰白方柱',x,(floorY+ceilingY)/2,z,.54,ceilingY-floorY,.58,columnMat);
      support.userData.structuralColumn={x,z,row,width:.54};
      box('柱脚浅灰踢脚',x,floorY+.08,z,.57,.16,.61,base);
      box('方柱顶端梁托',x,ceilingY-.24,z,.64,.26,.68,columnMat);
    });
    const z0=Math.min(frontZ(x)+.38,zs[0]),z1=zs[1];
    box('柱廊横向下挂梁',x,ceilingY-.23,(z0+z1)/2,.44,.46,z1-z0+.6,columnMat);
    // 外弧挑台边柱（对照实拍左二、左三柱外侧可见的浅白外廊立柱与挑檐）
    if(x>2&&x<30&&zs[0]-frontZ(x)>1.35){
      const zOut=frontZ(x)+.38;
      box('外弧挑台边柱',x,(floorY+ceilingY)/2,zOut,.48,ceilingY-floorY,.48,columnMat);
      box('外弧挑台柱脚',x,floorY+.08,zOut,.52,.16,.52,base);
    }
    if(i&&!(prevIsWestEnd(i))){
      const prev=uniqueXs[i-1];
      for(let row=0;row<2;row++){
        const a=[prev,ceilingY-.21,rows(prev)[row]],b=[x,ceilingY-.21,zs[row]];
        const beam=campusBeam(hall,'柱廊纵向连续梁',a,b,.40,columnMat);beam.userData.noDoorCut=true;
      }
    }
  });
  function prevIsWestEnd(i){return uniqueXs[i-1]===-24.8&&uniqueXs[i]===-11.8;}
  // 第 2 根左侧方柱正面（朝向镜头 -X 面）张贴的蓝底黄标「温馨提示：小心高空坠物」（对照实拍左二柱）
  const warnTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#1d56a8';g.fillRect(0,0,w,h);g.strokeStyle='#f5f6f0';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);
    g.fillStyle='#f2cb30';g.beginPath();g.moveTo(42,28);g.lineTo(68,96);g.lineTo(16,96);g.closePath();g.fill();
    g.fillStyle='#1a1a1a';g.font='bold 38px sans-serif';g.fillText('!',36,88);
    g.fillStyle='#ffffff';g.font='bold 24px "Microsoft YaHei"';g.fillText('请勿高空抛物',82,52);g.font='21px "Microsoft YaHei"';g.fillText('小心高空坠物',82,88);
  });
  const warnSign=new THREE.Mesh(new THREE.PlaneGeometry(.50,.25),new THREE.MeshLambertMaterial({map:warnTex,emissive:0x16243a,emissiveIntensity:.42}));
  warnSign.position.set(-0.6-.28,floorY+1.52,rows(-0.6)[0]);warnSign.rotation.y=-Math.PI/2;warnSign.name='柱廊立柱蓝色温馨提示牌';warnSign.userData.noDoorCut=true;hall.add(warnSign);
  // 左二与左三柱外侧挑台上的彩色地理地球仪雕塑（对照实拍左列立柱间可见的大型地球仪）
  const globeTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#2c76b8';g.fillRect(0,0,w,h);
    g.fillStyle='#e5be52';
    [[38,44,42,26,.3],[118,38,56,30,-.2],[196,52,36,24,.4],[88,78,28,26,.1]].forEach(([x,y,rx,ry,r])=>{
      g.beginPath();g.ellipse(x,y,rx,ry,r,0,Math.PI*2);g.fill();
    });
    g.fillStyle='#6aa84f';
    [[48,40,22,14,.2],[132,34,30,16,-.1],[192,48,18,12,.3]].forEach(([x,y,rx,ry,r])=>{
      g.beginPath();g.ellipse(x,y,rx,ry,r,0,Math.PI*2);g.fill();
    });
  });
  box('外廊地球仪石质基座',4.2,floorY+.26,-11.05,.66,.52,.66,base);
  const globe=new THREE.Mesh(new THREE.SphereGeometry(.56,18,14),new THREE.MeshLambertMaterial({map:globeTex,emissive:0x222622,emissiveIntensity:.28}));
  globe.position.set(4.2,floorY+.98,-11.05);globe.rotation.z=.41;globe.name='柱廊外侧彩色地球仪';globe.userData.noDoorCut=true;hall.add(globe);
  // 第 6 根左侧白柱脚斜靠红色扫把及柱面浅蓝张贴页（对照实拍左端柱细节）
  const zCol6=rows(31.2)[0];
  const noticeSheet=new THREE.Mesh(new THREE.PlaneGeometry(.26,.36),new THREE.MeshLambertMaterial({color:0xb8cfe6,emissive:0x243240,emissiveIntensity:.42}));
  noticeSheet.position.set(31.2-.28,floorY+1.58,zCol6);noticeSheet.rotation.y=-Math.PI/2;noticeSheet.name='柱廊远端立柱张贴页';noticeSheet.userData.noDoorCut=true;hall.add(noticeSheet);
  const broomRed=new THREE.MeshLambertMaterial({color:0xd82924,emissive:0x380806,emissiveIntensity:.35}),broomRod=new THREE.MeshLambertMaterial({color:0xc2b69e});
  campusBeam(hall,'柱廊角落清洁扫把杆',[30.82,floorY+.08,zCol6+.08],[30.90,floorY+1.14,zCol6+.04],.026,broomRod).userData.noDoorCut=true;
  box('柱廊角落红色扫把头',30.82,floorY+.055,zCol6+.08,.14,.10,.32,broomRed);

  // The broad entry bay has its own beams, continuing the red canopy's supports.
  for(const z of [-8.65,-2.45])box('入口跨柱廊灰色大梁',-18,ceilingY-.27,z,13.6,.54,.48,columnMat);
  for(const x of [-22.5,-13.5]){
    const support=box('弧形窗厅下灰白方柱',x,(floorY+ceilingY)/2,-11.8,.52,ceilingY-floorY,.58,columnMat);
    support.userData.structuralColumn={x,z:-11.8,row:3,width:.52};
    box('窗厅支柱浅灰柱脚',x,floorY+.09,-11.8,.55,.18,.61,base);
    box('窗厅下延伸灰色横梁',x,ceilingY-.23,-10.1,.42,.46,3.8,columnMat);
  }
  // 高三首层前排柱廊（row 1 之后直接面向银杏内院，仅留院侧外廊顶梁 y=4.83，不再存在第二条走廊；补吸顶LED灯带对齐图四/图五）
  box('首层柱廊内侧连续顶梁',(westX+endX)/2,4.83,0.85,endX-westX,.44,.22,white);
  const frontLedMat=new THREE.MeshBasicMaterial({color:0xfdfef8});
  for(let i=1;i<eastCols.length;i++){
    const lx=(eastCols[i-1]+eastCols[i])/2,lz=(rows(lx)[0]+rows(lx)[1])/2;
    box('前排柱廊吸顶LED灯管',lx,ceilingY-.24,lz,1.65,.05,.14,frontLedMat);
  }

  // 柱廊尽头：医务室（明亮透视室内药柜、青绿地板、蓝色座椅、双扇透明玻璃门与四格铝框窗）、左侧三台银色安检门与右侧消防箱
  const endWallMat=new THREE.MeshLambertMaterial({color:0xd2d6d0,emissive:0x323431,emissiveIntensity:.45});
  endWallMat.userData.campusSurfaceHint='paint';
  const silverFrame=new THREE.MeshLambertMaterial({color:0xe0e5e2,emissive:0x2b302e,emissiveIntensity:.34});
  silverFrame.userData.campusSurfaceHint='metal';
  const clearGlass=new THREE.MeshLambertMaterial({color:0xdaf0ee,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  clearGlass.userData.campusSurfaceHint='glass';
  const doorKickMat=new THREE.MeshLambertMaterial({color:0xcad0ce,emissive:0x242827,emissiveIntensity:.28});
  doorKickMat.userData.campusSurfaceHint='metal';
  const matGreen=new THREE.MeshLambertMaterial({color:0x214836,emissive:0x0b1c14,emissiveIntensity:.32});
  matGreen.userData.campusSurfaceHint='paint';
  const ez0=frontZ(endX)+.22,ezMid=-2.35,ez1=1.05;
  // 医务室右侧内廊平滑灰墙与嵌入式不锈钢消防栓箱（收束于前排单廊外缘 z=1.05，衔接花圃拐角）
  box('医务室内廊右侧实墙',endX,(floorY+ceilingY)/2,(ezMid+ez1)/2,.22,ceilingY-floorY,ez1-ezMid,endWallMat);
  box('医务室内廊右侧墙消防箱',endX-.12,floorY+1.38,-0.65,.06,.56,.42,silverFrame);
  box('医务室内廊消防箱玻璃面',endX-.155,floorY+1.38,-0.65,.01,.28,.22,new THREE.MeshLambertMaterial({color:0x3c4446}));
  // 左侧三台并排拉丝银灰金属安检门（位于 z=-11.85，避让 [24,-12.2]->[42,-10.5] 通道并清晰呈现在图一左侧前景）
  const gateDark=new THREE.MeshLambertMaterial({color:0x2c3234});
  const gateLed=new THREE.MeshBasicMaterial({color:0x88f2c8});
  for(const gx of [36.6,38.0,39.4]){
    const gz=-11.85;
    for(const dx of [-.42,.42])box('安检门银灰立柱',gx+dx,floorY+1.12,gz,.10,2.24,.56,silverFrame);
    box('安检门顶部门楣',gx,floorY+2.18,gz,.94,.18,.58,silverFrame);
    box('安检门顶灯条',gx,floorY+2.21,gz+.30,.54,.045,.02,gateLed);
    box('安检门内侧探测条',gx,floorY+1.12,gz-.25,.70,2.0,.04,gateDark);
  }
  // 医务室左前外缘银框明亮小窗隔断（沿外廊北侧曲线 z=-12.35，连接安检门区与医务室左壁且不阻挡 [42,-10.5] 通行点）
  box('医务室左侧隔断矮墙',40.6,floorY+.48,-12.35,2.8,.96,.18,endWallMat);
  box('医务室左侧隔断铝框',40.6,floorY+1.65,-12.35,2.8,.06,.14,silverFrame);
  for(const bx of [39.25,40.6,41.95])box('医务室左侧隔断竖框',bx,floorY+1.70,-12.35,.07,1.54,.12,silverFrame);
  const partGlass=new THREE.Mesh(new THREE.PlaneGeometry(2.68,1.46),clearGlass);
  partGlass.position.set(40.6,floorY+1.70,-12.35);partGlass.name='医务室左侧透明隔断玻璃';partGlass.userData.noDoorCut=true;hall.add(partGlass);
  // 医务室内部明亮诊室空间（x = 42.9 .. 49.4，含白墙、青绿地胶、天花灯管、三排药架与蓝色座椅）
  const clinicWallMat=new THREE.MeshLambertMaterial({color:0xf3f6f4,emissive:0x6e7471,emissiveIntensity:.75});
  clinicWallMat.userData.campusSurfaceHint='paint';
  const clinicFloorMat=new THREE.MeshLambertMaterial({color:0x4ab2b5,emissive:0x1b4648,emissiveIntensity:.42});
  clinicFloorMat.userData.campusSurfaceHint='tile';
  const clinicLightMat=new THREE.MeshBasicMaterial({color:0xfdfef9});
  const clinicChairMat=new THREE.MeshLambertMaterial({color:0x2278b8,emissive:0x0a253a,emissiveIntensity:.35});
  const shelfBoxPalette=[0xf5f8f6,0xd4ece6,0xcce0f0,0xebe2d0,0xf0d6ce].map(c=>new THREE.MeshLambertMaterial({color:c,emissive:0x222625,emissiveIntensity:.25}));
  const roomZ0=ez0,roomZ1=ezMid,roomZc=(roomZ0+roomZ1)/2,roomZW=roomZ1-roomZ0;
  box('医务室尽端后封墙',eastX-.12,(floorY+ceilingY)/2,(ez0+ez1)/2,.22,ceilingY-floorY,ez1-ez0,clinicWallMat);
  box('医务室内部侧封墙',46.2,(floorY+ceilingY)/2,roomZ0-.10,6.8,ceilingY-floorY,.20,clinicWallMat);
  box('医务室内部南封墙',46.2,(floorY+ceilingY)/2,roomZ1+.10,6.8,ceilingY-floorY,.20,clinicWallMat);
  box('医务室青绿地胶地板',46.2,floorY+.01,roomZc,6.6,.02,roomZW,clinicFloorMat);
  box('医务室明亮白顶棚',46.2,ceilingY-.10,roomZc,6.6,.12,roomZW,clinicWallMat);
  for(const lx of [44.4,46.6,48.4])for(const lz of [roomZc-1.8,roomZc+1.6])box('医务室室内日光灯',lx,ceilingY-.18,lz,.16,.04,1.25,clinicLightMat);
  // 三组白色多层药品货架与医用箱盒
  for(const [rx,rz] of [[45.4,-7.5],[45.8,-4.2],[47.6,-6.2],[47.6,-3.6]]){
    for(const dz of [-.95,.95])for(const dx of [-.18,.18])box('医务室药架立柱',rx+dx,floorY+1.05,rz+dz,.04,2.10,.04,silverFrame);
    for(let lvl=0;lvl<4;lvl++){
      const sy=floorY+.36+lvl*.48;
      box('医务室药架层板',rx,sy,rz,.42,.03,1.94,clinicWallMat);
      for(let b=0;b<5;b++)box('医务室药品盒',rx,sy+.11,rz-.74+b*.36,.28,.19,.24,shelfBoxPalette[(lvl+b)%shelfBoxPalette.length]);
    }
  }
  // 门内左侧蓝色诊室座椅
  box('医务室蓝色座椅座面',44.2,floorY+.44,-5.4,.42,.06,.42,clinicChairMat);
  box('医务室蓝色座椅靠背',44.38,floorY+.68,-5.4,.06,.44,.40,clinicChairMat);
  box('医务室蓝色座椅底座',44.2,floorY+.22,-5.4,.08,.40,.08,silverFrame);
  // 1) 左侧墙面、暗红展板与转角明亮铝框边窗（ez0=-10.80 .. -7.65）
  const alcW=2.10,alcZ=ez0+alcW/2;
  box('医务室左侧整面背景暗墙',endX+.16,(floorY+ceilingY)/2,alcZ,.18,ceilingY-floorY,alcW,endWallMat);
  box('柱廊尽端红色展板',endX-.02,floorY+.74,ez0+1.05,.06,1.42,1.82,new THREE.MeshLambertMaterial({color:0x682426,emissive:0x240a0b,emissiveIntensity:.35}));
  // 展板与窄竖窗之间的明亮铝框边窗及立柱蓝牌（图一安检门右侧可见亮窗）
  const sideWinZ=ez0+2.62;
  box('医务室左翼亮窗下墙',endX,floorY+.48,sideWinZ,.18,.96,.98,endWallMat);
  box('医务室左翼亮窗铝框',endX-.04,floorY+1.74,sideWinZ,.06,1.60,.94,silverFrame);
  const sideWinGlass=new THREE.Mesh(new THREE.PlaneGeometry(.88,1.52),clearGlass);
  sideWinGlass.position.set(endX-.01,floorY+1.74,sideWinZ);sideWinGlass.rotation.y=-Math.PI/2;sideWinGlass.name='医务室左翼透明亮窗';sideWinGlass.userData.noDoorCut=true;hall.add(sideWinGlass);
  const leftSign=new THREE.Mesh(new THREE.PlaneGeometry(.24,.42),new THREE.MeshLambertMaterial({color:0x164486,emissive:0x10284e,emissiveIntensity:.45}));
  leftSign.position.set(endX-.10,floorY+1.84,ez0+2.06);leftSign.rotation.y=-Math.PI/2;leftSign.name='医务室左墙蓝色门牌';leftSign.userData.noDoorCut=true;hall.add(leftSign);
  // 2) 展板右侧与医务室门之间的窄竖窗（z = -7.42）
  const narrowZ=ez0+3.38;
  box('医务室门左窄窗下墙',endX,floorY+.48,narrowZ,.18,.96,.48,endWallMat);
  box('医务室门左窄窗铝框',endX-.04,floorY+1.74,narrowZ,.06,1.60,.46,silverFrame);
  const narrowGlass=new THREE.Mesh(new THREE.PlaneGeometry(.40,1.52),clearGlass);
  narrowGlass.position.set(endX-.01,floorY+1.74,narrowZ);narrowGlass.rotation.y=-Math.PI/2;narrowGlass.name='医务室门左窄窗透明玻璃';narrowGlass.userData.noDoorCut=true;hall.add(narrowGlass);
  // 3) 走廊正中：医务室双扇透明玻璃门 + 上亮窗 + 墨绿防滑地垫（透出明亮药柜与青绿地板）
  const doorW=1.68,doorZ=ez0+4.50,doorH=2.72;
  box('医务室门上过梁白墙',endX,(floorY+doorH+ceilingY)/2,(ez0+2.10+ezMid)/2,.20,ceilingY-floorY-doorH,ezMid-(ez0+2.10),endWallMat);
  for(const dz of [-doorW/2,0,doorW/2])box('医务室铝门竖框',endX-.03,floorY+doorH/2,doorZ+dz,.07,doorH,.058,silverFrame);
  for(const dy of [.05,2.14,doorH-.03])box('医务室铝门横框',endX-.03,floorY+dy,doorZ,.07,.058,doorW+.05,silverFrame);
  box('医务室双门底边框',endX-.02,floorY+.09,doorZ,.05,.12,doorW-.08,doorKickMat);
  const infDoorGlass=new THREE.Mesh(new THREE.PlaneGeometry(doorW-.10,doorH-.22),clearGlass);
  infDoorGlass.position.set(endX-.01,floorY+doorH/2+.02,doorZ);infDoorGlass.rotation.y=-Math.PI/2;infDoorGlass.name='医务室双扇透明玻璃门';infDoorGlass.userData.noDoorCut=true;hall.add(infDoorGlass);
  for(const dz of [-.10,.10])box('医务室门拉手',endX-.07,floorY+1.06,doorZ+dz,.035,.34,.026,silverFrame);
  box('医务室门口墨绿地垫',endX-.28,floorY+.014,doorZ,.46,.022,doorW-.04,matGreen);
  // 4) 门右侧：窗下灰白实墙 + 四扇银灰铝框透明长窗 + 蓝底「医务室」门牌（透视室内白色药柜与灯光）
  const winZ0=doorZ+doorW/2+.04,winZ1=ezMid-.74,winW=winZ1-winZ0,winZc=(winZ0+winZ1)/2;
  box('柱廊尽端窗下白墙',endX,floorY+.48,(winZ0+ezMid)/2,.20,.96,ezMid-winZ0,endWallMat);
  box('医务室右侧门牌实墙垛',endX,floorY+1.82,(winZ1+ezMid)/2,.20,1.76,ezMid-winZ1,endWallMat);
  const winGlass=new THREE.Mesh(new THREE.PlaneGeometry(winW,1.70),clearGlass);
  winGlass.position.set(endX-.01,floorY+1.82,winZc);winGlass.rotation.y=-Math.PI/2;winGlass.name='医务室透明玻璃长窗';winGlass.userData.noDoorCut=true;hall.add(winGlass);
  for(let k=0;k<=4;k++)box('柱廊尽端白色窗框',endX-.04,floorY+1.82,winZ0+winW*k/4,.07,1.76,.052,silverFrame);
  for(const dy of [.96,2.14,2.68])box('医务室四格窗横框',endX-.04,floorY+dy,winZc,.07,.052,winW+.05,silverFrame);
  const clinicSignTex=makeTex(160,256,(g,w,h)=>{
    g.fillStyle='#143d7a';g.fillRect(0,0,w,h);g.strokeStyle='#f0f4f7';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);
    g.fillStyle='#ffffff';g.beginPath();g.arc(w/2,54,26,0,Math.PI*2);g.fill();
    g.fillStyle='#d12424';g.fillRect(w/2-15,48,30,12);g.fillRect(w/2-6,39,12,30);
    g.fillStyle='#ffffff';g.font='bold 35px "Microsoft YaHei"';g.textAlign='center';
    ['医','务','室'].forEach((ch,idx)=>g.fillText(ch,w/2,126+idx*42));
  });
  const clinicSign=new THREE.Mesh(new THREE.PlaneGeometry(.30,.48),new THREE.MeshLambertMaterial({map:clinicSignTex,emissive:0x183054,emissiveIntensity:.48}));
  clinicSign.position.set(endX-.11,floorY+1.86,winZ1+.24);clinicSign.rotation.y=-Math.PI/2;clinicSign.name='柱廊尽头医务室门牌';clinicSign.userData.noDoorCut=true;hall.add(clinicSign);

  // 横向双管荧光灯与悬吊球型监控摄像头（首盏灯与球机位于前景顶棚左中位置，对齐实拍）
  for(const x of [-8.2,.8,9.6,18.2,26.8,35.6]){
    const [zL,zR]=rows(x),z=(zL+zR)/2-.45;
    box('柱廊荧光灯灰色底座',x,ceilingY-.10,z,.18,.07,1.82,metal);
    const lightMat=new THREE.MeshLambertMaterial({color:0xf8f5e2,emissive:0x8a8468,emissiveIntensity:.56});
    box('柱廊长条荧光灯管',x,ceilingY-.15,z,.08,.04,1.68,lightMat);
  }
  const camZ=(rows(-8.0)[0]+rows(-8.0)[1])/2-.82;
  box('柱廊监控吊杆',-8.0,4.82,camZ,.035,.32,.035,dark);
  box('柱廊悬吊监控机身',-8.0,4.58,camZ,.17,.23,.17,white);
  const lens=new THREE.Mesh(new THREE.SphereGeometry(.068,10,8),dark);lens.position.set(-8.09,4.55,camZ);lens.name='柱廊监控黑色镜头';lens.userData.noDoorCut=true;hall.add(lens);
  // 右侧前景梁下木质广播音箱（对照实拍右上角细节）
  box('柱廊右侧壁挂广播音箱',-11.2,4.34,rows(-11.2)[1]-.32,.22,.32,.18,new THREE.MeshLambertMaterial({color:0x8c683a,emissive:0x261b0e,emissiveIntensity:.32}));

  // 每一个立柱内侧紧贴一座中式红木雕花格书法画屏（0间隙贴柱，高 2.12m 露出上方白柱与梁托；正面单幅宽卷，侧面双联竖屏）
  function makeColumnScreenTex(verses,plumColor,branchColor,dualPane=false){
    return makeRecipe(384,1024,(g,w,h)=>{
      g.fillStyle='#221310';g.fillRect(0,0,w,h);
      const drawPane=(px,pw)=>{
        g.fillStyle='#f7f6f0';g.fillRect(px,128,pw,h-244);
        g.fillStyle='#ecece5';g.fillRect(px,18,pw,96);
        g.strokeStyle='#221310';g.lineWidth=6;
        for(let lx=px;lx<px+pw-18;lx+=38){
          g.strokeRect(lx,18,Math.min(38,px+pw-lx),48);g.strokeRect(lx+8,28,20,26);g.strokeRect(lx,66,Math.min(38,px+pw-lx),48);
        }
        g.fillStyle='#e6e8e1';g.fillRect(px,h-100,pw,82);
        for(let lx=px;lx<px+pw-18;lx+=42){
          g.strokeRect(lx,h-100,Math.min(42,px+pw-lx),41);g.strokeRect(lx+10,h-90,20,18);g.strokeRect(lx,h-59,Math.min(42,px+pw-lx),41);
        }
      };
      if(dualPane){
        drawPane(16,166);drawPane(202,166);
        g.fillStyle='#1f2825';g.font='26px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
        Array.from(verses[0]).forEach((ch,r)=>g.fillText(ch,100,208+r*62));
        Array.from(verses[1]||'厚德载物').forEach((ch,r)=>g.fillText(ch,284,208+r*62));
      }else{
        drawPane(20,w-40);
        g.fillStyle='#1f2825';g.font='32px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
        verses.forEach((s,col)=>Array.from(s).forEach((ch,r)=>g.fillText(ch,256-col*84,206+r*64)));
      }
      g.strokeStyle=branchColor;g.lineWidth=3.8;
      g.beginPath();g.moveTo(30,h-144);g.bezierCurveTo(118,h-244,198,h-152,334,h-228);g.stroke();
      g.lineWidth=2.3;g.beginPath();g.moveTo(148,h-186);g.quadraticCurveTo(212,h-252,282,h-244);g.stroke();
      for(let i=0;i<20;i++){
        g.fillStyle=i%4===0?branchColor:plumColor;
        g.beginPath();g.ellipse(42+i*15.5,h-162-Math.sin(i*1.8)*32,11,5.8,i*.6,0,Math.PI*2);g.fill();
      }
    });
  }
  const leftPairs=[['有备无患','惟事事乃其有备'],['云海之浩荡','沧海之阔远'],['天行健自强','君子厚德载物']].map(v=>({
    front:new THREE.MeshLambertMaterial({map:makeColumnScreenTex(v,'#2b6e8e','#234457',false),emissive:0x2c2c29,emissiveIntensity:.42}),
    side:new THREE.MeshLambertMaterial({map:makeColumnScreenTex(v,'#2b6e8e','#234457',true),emissive:0x2c2c29,emissiveIntensity:.42})
  }));
  const rightPairs=[['敏而好学','不耻下问是以谓文'],['学而不思则罔','思而不学则殆'],['博学之审问之','慎思之明辨之']].map(v=>({
    front:new THREE.MeshLambertMaterial({map:makeColumnScreenTex(v,'#ae2b33','#3e2421',false),emissive:0x2c2c29,emissiveIntensity:.42}),
    side:new THREE.MeshLambertMaterial({map:makeColumnScreenTex(v,'#ae2b33','#3e2421',true),emissive:0x2c2c29,emissiveIntensity:.42})
  }));
  [...leftPairs,...rightPairs].forEach(({front,side})=>{front.userData.campusSurfaceHint=side.userData.campusSurfaceHint='paint';});

  const screenD=.64,screenW=.68,screenH=2.24;
  eastCols.forEach((x,idx)=>{
    for(const row of [0,1]){
      // 实拍左列第6根远端白柱无展架（仅斜靠红色扫把）；row=1 临内院柱列采用四面合围包柱红木花格书法画屏（对齐图四/图五）
      if(row===0&&idx===eastCols.length-1)continue;
      const zCol=rows(x)[row];
      const nextX=eastCols[Math.min(idx+1,eastCols.length-1)],prevX=eastCols[Math.max(idx-1,0)];
      const slope=(rows(nextX)[row]-rows(prevX)[row])/((nextX-prevX)||1),yaw=row===0?-Math.atan2(slope,1):0;
      const z=row===0?zCol+.29+.33:zCol;
      const wD=row===0?.54:screenD,wW=row===0?.66:screenW;
      const pair=row===0?leftPairs[idx%leftPairs.length]:rightPairs[idx%rightPairs.length];
      const mats=row===0?[pair.front,pair.front,rosewood,rosewood,pair.side,pair.side]:[pair.front,pair.front,rosewood,rosewood,pair.front,pair.front];
      const bodyMesh=new THREE.Mesh(new THREE.BoxGeometry(wD,screenH,wW),mats);
      bodyMesh.position.set(x,floorY+screenH/2,z);bodyMesh.rotation.y=yaw;
      bodyMesh.name='柱间书法展架白色画心';bodyMesh.userData.noDoorCut=true;hall.add(bodyMesh);
      const cap=box('书法展架上下边框',x,floorY+screenH+.022,z,wD+.03,.045,wW+.03,rosewood);cap.rotation.y=yaw;
      const plinth=box('书法展架短支脚',x,floorY+.03,z,wD+.03,.06,wW+.03,rosewood);plinth.rotation.y=yaw;
    }
  });

  // 柱子与柱子之间由连续花岗岩石椅（石条长凳）首尾相接，row=1 居中连接四面包柱书法方柱（对齐图四/图五）
  // 高度设为 0.37m（<= 0.40m 跨步阈值），保证真实物理碰撞可踏上跨越，且不阻断绕柱检测
  const benchTopMat=new THREE.MeshLambertMaterial({color:0xc4c8c2,emissive:0x2b2c29,emissiveIntensity:.36});
  const benchLegMat=new THREE.MeshLambertMaterial({color:0xd4d7d1,emissive:0x30322e,emissiveIntensity:.38});
  benchTopMat.userData.campusSurfaceHint='polishedStone';
  benchLegMat.userData.campusSurfaceHint='concrete';
  const benchSpans=[[-13.65,eastCols[0],[0,1]],...eastCols.slice(0,-1).map((x,i)=>[x,eastCols[i+1],[0,1]])];
  benchSpans.forEach(([xa,xb,rowList])=>{
    rowList.forEach(row=>{
      const za=row===0?rows(xa)[0]+.26:rows(xa)[1];
      const zb=row===0?rows(xb)[0]+.26:rows(xb)[1];
      const xm=(xa+xb)/2,zm=(za+zb)/2,fullDist=Math.hypot(xb-xa,zb-za),len=fullDist-.66;
      if(len<=.4)return;
      const yaw=-Math.atan2(zb-za,xb-xa),tx=Math.cos(yaw),tz=-Math.sin(yaw);
      const seat=box('柱廊外侧石条长凳座板',xm,floorY+.34,zm,len,.06,.38,benchTopMat);seat.rotation.y=yaw;
      const legOffsets=len>4.5?[-len*.34,0,len*.34]:[-len*.30,len*.30];
      legOffsets.forEach(du=>{
        const lx=xm+tx*du,lz=zm+tz*du;
        // 弧腰厚实花岗岩石墩支脚（上下宽座、中部收腰）
        const footB=box('柱廊外侧石条长凳支脚',lx,floorY+.045,lz,.18,.09,.36,benchLegMat);footB.rotation.y=yaw;
        const waist=box('柱廊外侧石条长凳支脚',lx,floorY+.175,lz,.13,.17,.28,benchLegMat);waist.rotation.y=yaw;
        const footT=box('柱廊外侧石条长凳支脚',lx,floorY+.29,lz,.18,.06,.35,benchLegMat);footT.rotation.y=yaw;
      });
    });
  });

  // 上方多道细钢丝密集悬挂五彩高考祈福卡片、拍立得连串照片与长丝穗（单网格合批零碰撞阻塞）
  const cardAtlas=makeRecipe(1024,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    const palettes=[
      ['#cc2929','#fae094','#3a100e'],['#f4e5ca','#9e2f24','#2f1d15'],['#f7cad3','#8c283e','#361820'],['#d2ebd9','#2b6347','#1a3528'],
      ['#fde498','#a63622','#3d2112'],['#d2e2f6','#294f84','#1a2c46'],['#dc4333','#fff0ae','#3f1610'],['#f6f2e8','#6b2a25','#28201a']
    ];
    for(let i=0;i<8;i++){
      const x=i*128+18,cw=92;
      g.strokeStyle='#8e2620';g.lineWidth=3;g.beginPath();g.moveTo(x+cw/2,0);g.lineTo(x+cw/2,42);g.stroke();
      if(i===1||i===5){
        // 拍立得竖串连挂小照片（对照实拍右前与中路多串白边拍立得照片）
        for(let p=0;p<3;p++){
          const py=36+p*94;
          g.fillStyle='#fbfaf6';g.fillRect(x+8,py,cw-16,86);
          g.fillStyle=['#4c3d38','#384954','#5a433c'][(i+p)%3];g.fillRect(x+14,py+7,cw-28,58);
          g.fillStyle='#e8cbb8';g.beginPath();g.arc(x+cw/2+(p-1)*6,py+28,11,0,Math.PI*2);g.fill();
          g.fillStyle='#9c3430';g.fillRect(x+cw/2-12,py+40,24,22);
        }
      }else{
        const cardH=i%2===0?264:228;
        g.fillStyle=palettes[i][0];g.fillRect(x+4,38,cw-8,cardH);
        g.strokeStyle=palettes[i][1];g.lineWidth=3.5;g.strokeRect(x+9,44,cw-18,cardH-12);
        // 竖排手写毛笔字迹感细长笔触
        g.strokeStyle=palettes[i][2];g.lineWidth=2.6;
        for(let c=0;c<2;c++)for(let r=0;r<7;r++){
          const bx=x+30+c*28,by=62+r*28;if(by>34+cardH-22)continue;
          g.beginPath();g.moveTo(bx-5,by);g.lineTo(bx+6,by+(r%2)*3-1);g.moveTo(bx,by-4);g.lineTo(bx+(c-.5)*3,by+8);g.stroke();
        }
      }
      const knotY=i===1||i===5?326:(i%2===0?310:274);
      g.fillStyle='#e8cb62';g.beginPath();g.arc(x+cw/2,knotY,7,0,Math.PI*2);g.fill();
      g.strokeStyle=['#cf2424','#247864','#de9620','#c43456','#8e2b48'][i%5];g.lineWidth=6.5;
      g.beginPath();g.moveTo(x+cw/2,knotY+5);g.lineTo(x+cw/2-4,knotY+165);g.moveTo(x+cw/2,knotY+5);g.lineTo(x+cw/2+4,knotY+165);g.stroke();
    }
  });
  const wireMat=new THREE.LineBasicMaterial({color:0x585c57});
  const wirePts=[],cp=[],cn=[],cuv=[],cix=[];
  let cSeed=61823;const cRand=()=>{cSeed=(Math.imul(cSeed,1664525)+1013904223)>>>0;return cSeed/4294967296;};
  for(let wx=-10.74;wx<=39.4;wx+=1.11){
    const [zL,zR]=rows(wx),wz0=zL+.43,wz1=zR-.43,wy=4.33+((Math.round(wx*10)%3)*.031);
    const cord=t=>new THREE.Vector3(wx,wy+.23-Math.sin(Math.PI*t)*.105,wz0+(wz1-wz0)*t);
    for(let k=0;k<8;k++)wirePts.push(cord(k/8),cord((k+1)/8));
    for(let t=0.03;t<=0.97;t+=.027){
      const cz=wz0+(wz1-wz0)*t+(cRand()-.5)*.08;
      const sag=Math.sin(Math.PI*t)*.105;
      const cx=wx+(cRand()-.5)*.012,hh=.181*(.60+cRand()*.96),cy=wy+.23-sag-hh;
      const ry=(cRand()-.5)*2.35,hw=.060*(.80+cRand()*.44);
      const k=Math.floor(cRand()*8),u0=k/8,u1=(k+1)/8;
      const dx=Math.cos(ry)*hw,dz=-Math.sin(ry)*hw,nx=Math.sin(ry),nz=Math.cos(ry);
      const baseIdx=cp.length/3;
      cp.push(cx-dx,cy-hh,cz-dz, cx+dx,cy-hh,cz+dz, cx+dx,cy+hh,cz+dz, cx-dx,cy+hh,cz-dz);
      for(let q=0;q<4;q++)cn.push(nx,.18,nz);
      cuv.push(u0,0, u1,0, u1,1, u0,1);
      cix.push(baseIdx,baseIdx+1,baseIdx+2, baseIdx,baseIdx+2,baseIdx+3);
    }
  }
  const wires=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wirePts),wireMat);
  wires.name='高三柱廊祈福细钢丝';hall.add(wires);
  const cardGeo=new THREE.BufferGeometry();
  cardGeo.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));
  cardGeo.setAttribute('normal',new THREE.Float32BufferAttribute(cn,3));
  cardGeo.setAttribute('uv',new THREE.Float32BufferAttribute(cuv,2));
  cardGeo.setIndex(cix);cardGeo.computeBoundingBox();cardGeo.computeBoundingSphere();
  const cardMat=new THREE.MeshLambertMaterial({map:cardAtlas,alphaTest:.32,side:THREE.DoubleSide,emissive:0x48382e,emissiveIntensity:.60});
  cardMat.userData.campusSurfaceHint='paint';
  const cards=new THREE.Mesh(cardGeo,cardMat);
  cards.name='高三柱廊祈福挂牌扇形叶片';cards.userData.noDoorCut=true;hall.add(cards);

  // 高三首层中央通廊（面向操场方向）：左右两侧各 3 根对齐入口红柱的方柱与贴柱书法画屏、无拉伸白灰阶梯吊顶、双监控、LED灯带及 6 座写实青铜胸像
  const smoothCeilingMat=new THREE.MeshLambertMaterial({color:0xf4f4ef,emissive:0x60605b,emissiveIntensity:.84});
  smoothCeilingMat.userData.campusSurfaceHint='paint';
  const smoothBeamMat=new THREE.MeshLambertMaterial({color:0xeeede8,emissive:0x4e4e4a,emissiveIntensity:.72});
  smoothBeamMat.userData.campusSurfaceHint='paint';
  const hallLeftX=-22.35,hallRightX=-13.65;
  const hallLeftCols=[-6.8,-10.6,-14.4];
  const hallRightCols=[-3.45,-8.64,-12.8];
  function addHallColumnAndScreen(cx,cz,inwardSign,pair){
    const col=box('高三中央通廊方柱',cx,(floorY+ceilingY)/2,cz,.54,ceilingY-floorY,.58,smoothBeamMat);
    col.userData.structuralColumn={x:cx,z:cz,row:inwardSign>0?0:1,width:.54};
    box('柱脚浅灰踢脚',cx,floorY+.08,cz,.57,.16,.61,base);
    box('方柱顶端梁托',cx,ceilingY-.24,cz,.64,.26,.68,smoothBeamMat);
    const bodyMesh=new THREE.Mesh(new THREE.BoxGeometry(.64,screenH,.68),[pair.front,pair.front,rosewood,rosewood,pair.front,pair.front]);
    bodyMesh.position.set(cx,floorY+screenH/2,cz);
    bodyMesh.name='中央通廊贴柱书法画屏';bodyMesh.userData.noDoorCut=true;hall.add(bodyMesh);
    box('书法展架上下边框',cx,floorY+screenH+.022,cz,.67,.045,.71,rosewood);
    box('书法展架短支脚',cx,floorY+.03,cz,.67,.06,.71,rosewood);
  }
  hallLeftCols.forEach((cz,idx)=>addHallColumnAndScreen(hallLeftX,cz,+1,leftPairs[idx%leftPairs.length]));
  hallRightCols.forEach((cz,idx)=>addHallColumnAndScreen(hallRightX,cz,-1,rightPairs[idx%rightPairs.length]));
  for(const [cx,zList] of [[hallLeftX,[...hallLeftCols,-18.0]],[hallRightX,[...hallRightCols,-18.0]]]){
    for(let i=1;i<zList.length;i++){
      const beam=campusBeam(hall,'中央通廊纵向连续梁',[cx,ceilingY-.21,zList[i-1]],[cx,ceilingY-.21,zList[i]],.42,smoothBeamMat);
      beam.userData.noDoorCut=true;
    }
  }
  // 无拉伸白灰阶梯吊顶（中间内凹高区 + 两侧跌级压低顶板 + 横向纵梁 + 长条LED灯 + 双联监控）
  const ledStripMat=new THREE.MeshBasicMaterial({color:0xfdfef8});
  for(const sideX of [hallLeftX-.25,hallRightX+.25]){
    box('中央通廊侧翼跌级顶板',sideX,ceilingY-.12,-10.2,2.8,.16,14.8,smoothCeilingMat);
  }
  for(const bz of [-5.5,-9.5,-13.5,-16.8]){
    box('中央通廊阶梯横梁',E.centerX,ceilingY-.24,bz,9.4,.40,.42,smoothBeamMat);
  }
  for(const cz of [-7.5,-11.5,-15.1]){
    box('中央通廊阶梯中段顶板',E.centerX,ceilingY-.08,cz,4.2,.12,2.6,smoothCeilingMat);
  }
  for(const lx of [hallLeftX-1.15,hallRightX+1.15]){
    for(const lz of [-5.8,-10.8,-15.0])box('中央通廊侧翼LED灯管',lx,ceilingY-.22,lz,.12,.05,1.50,ledStripMat);
  }
  for(const lz of [-7.5,-12.5])box('中央通廊中轴LED灯管',E.centerX,ceilingY-.15,lz,1.25,.05,.12,ledStripMat);
  // 西翼走廊背景红白校园宣传展板（实拍图2/3左侧远端可见红底白框展板）
  const westBoardTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#962028';g.fillRect(0,0,w,h);
    g.strokeStyle='#e8ece8';g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);
    g.fillStyle='#f6f6f2';g.fillRect(26,56,140,168);g.fillRect(184,56,144,168);g.fillRect(346,56,140,168);
    g.fillStyle='#f4da88';g.font='bold 28px "Microsoft YaHei"';g.textAlign='center';g.fillText('光荣榜 · 卓越风采',w/2,36);
    g.fillStyle='#3b4a54';for(let c=0;c<3;c++)for(let r=0;r<4;r++)g.fillRect(42+c*158,74+r*36,108,22);
  });
  box('西翼走廊宣传展板背板',-27.5,floorY+1.35,-8.8,.16,1.65,3.8,rosewood);
  const westBoard=new THREE.Mesh(new THREE.PlaneGeometry(3.65,1.50),new THREE.MeshLambertMaterial({map:westBoardTex,emissive:0x2a0b0d,emissiveIntensity:.35}));
  westBoard.position.set(-27.41,floorY+1.35,-8.8);westBoard.rotation.y=Math.PI/2;westBoard.name='西翼走廊宣传展板';westBoard.userData.noDoorCut=true;hall.add(westBoard);
  // 入口中轴右侧（-X 侧 z=-2..+12）立式蓝屏电子导览屏与连排校园宣传栏（对照图二右前景、图三左侧与图一中景）
  const kioskTex=makeTex(192,384,(g,w,h)=>{
    g.fillStyle='#103362';g.fillRect(0,0,w,h);
    g.fillStyle='#2a78c4';g.fillRect(14,22,w-28,h-92);
    g.fillStyle='#dceeff';g.font='bold 24px "Microsoft YaHei"';g.textAlign='center';
    g.fillText('校园文化导览',w/2,64);
    for(let r=0;r<7;r++){g.fillStyle='rgba(240,248,255,0.72)';g.fillRect(28,96+r*32,w-56,14);}
  });
  box('中央通廊立式电子屏底座',-21.65,floorY+.18,-4.6,.46,.36,.68,dark);
  box('中央通廊立式电子屏机身',-21.65,floorY+1.16,-4.6,.14,1.60,.62,dark);
  const kioskScreen=new THREE.Mesh(new THREE.PlaneGeometry(.52,1.24),new THREE.MeshBasicMaterial({map:kioskTex}));
  kioskScreen.position.set(-21.57,floorY+1.26,-4.6);kioskScreen.rotation.y=Math.PI/2;kioskScreen.name='中央通廊电子显示屏';kioskScreen.userData.noDoorCut=true;hall.add(kioskScreen);
  const yellowBoardTex=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#e8dc9e';g.fillRect(0,0,w,h);
    g.strokeStyle='#b8c0c4';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
    g.fillStyle='#8c1f24';g.fillRect(16,14,w-32,40);
    g.fillStyle='#f6df8c';g.font='bold 24px "Microsoft YaHei"';g.textAlign='center';
    g.fillText('细致精细创辉煌 · 高三风采栏',w/2,42);
    g.fillStyle='#f6f2df';g.fillRect(24,68,220,162);g.fillRect(268,68,220,162);
    g.fillStyle='#2e4c6d';for(let r=0;r<5;r++)g.fillRect(40,86+r*26,184-(r%2)*28,12);
    g.fillStyle='#3c5a74';g.fillRect(288,88,180,76);g.fillRect(288,176,180,38);
  });
  const yellowBoardMat=new THREE.MeshLambertMaterial({map:yellowBoardTex,emissive:0x6e5a2a,emissiveIntensity:.65});
  // 梯厅门边的两跨展板由楼梯间生成。
  for(const bz of [-1.6,4.94]){
    box('中央连廊西侧宣传栏框',-22.15,floorY+1.36,bz,.14,1.66,3.4,metal);
    for(const dz of [-1.35,1.35])box('中央连廊宣传栏支脚',-22.15,floorY+.28,bz+dz,.10,.56,.08,metal);
    const yb=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.48),yellowBoardMat);
    yb.position.set(-22.07,floorY+1.36,bz);yb.rotation.y=Math.PI/2;yb.name='中央连廊西侧校园宣传栏';yb.userData.noDoorCut=true;hall.add(yb);
  }
  const camBodyMat=new THREE.MeshLambertMaterial({color:0x25282a});
  for(const dx of [-.18,.18]){
    const camMount=box('通廊监控支架',E.centerX-.95+dx,ceilingY-.52,-5.5,.05,.16,.05,camBodyMat);camMount.userData.noDoorCut=true;
    const camLens=new THREE.Mesh(new THREE.CylinderGeometry(.052,.064,.16,12),camBodyMat);
    camLens.rotation.x=Math.PI/2+.30;camLens.position.set(E.centerX-.95+dx,ceilingY-.60,-5.56);camLens.name='通廊监控摄像头';camLens.userData.noDoorCut=true;hall.add(camLens);
  }
  // 左右两侧 6 座写实名人青铜胸像与花岗岩铭文碑座（无外框直接刻字，多面体雕塑头部/衣领/发冠）
  const granitePedTex=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#c9c3b9';g.fillRect(0,0,w,h);
    speckle(g,w,h,3600,0.06,false);speckle(g,w,h,2400,0.05,true);
  });
  const pedestalStone=new THREE.MeshLambertMaterial({map:granitePedTex,emissive:0x22201d,emissiveIntensity:.24});
  pedestalStone.userData.campusSurfaceHint='concrete';
  const bronzeMat=new THREE.MeshLambertMaterial({color:0x4a4139,emissive:0x100d0b,emissiveIntensity:.24});
  bronzeMat.userData.campusSurfaceHint='metal';
  function makeBustPlaqueTex(cn,en,years,role){
    return makeTex(256,256,(g,w,h)=>{
      g.fillStyle='#c9c3b9';g.fillRect(0,0,w,h);
      speckle(g,w,h,2600,0.055,false);speckle(g,w,h,1800,0.045,true);
      g.textAlign='center';g.textBaseline='middle';
      for(const [ox,oy,col] of [[1.2,1.4,'rgba(255,252,245,0.28)'],[0,0,'#272421']]){
        g.fillStyle=col;
        g.font='bold 44px KaiTi, "Microsoft YaHei", serif';g.fillText(cn,w/2+ox,66+oy);
        g.font='bold 21px Georgia, serif';g.fillText(en,w/2+ox,118+oy);
        g.font='20px Georgia, serif';g.fillText(years,w/2+ox,152+oy);
        g.font='22px "Microsoft YaHei", SimHei, sans-serif';g.fillText(role,w/2+ox,194+oy);
      }
    });
  }
  const bustSoclePts=[[0,0],[.15,0],[.15,.03],[.125,.045],[.095,.075],[.115,.11],[.135,.135],[0,.135]].map(([r,y])=>new THREE.Vector2(r,y));
  const bustSocleGeo=new THREE.LatheGeometry(bustSoclePts,20);
  function makeSculptedHeadGeo(){
    const geo=new THREE.SphereGeometry(.122,22,18);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      let vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i);
      const ny=vy/.122,nz=vz/.122,nx=vx/.122;
      vy*=1.22;vx*=1.04;vz*=.94;
      if(nx>0.2){
        if(ny>.12&&ny<.42)vx+=.014*Math.cos(nz*2.4); // 眉弓与眼窝微雕
        if(ny>-.18&&ny<.20&&Math.abs(nz)<.22)vx+=.034*(1-Math.abs(nz)/.22)*Math.cos((ny-.01)*5.5); // 鼻梁与鼻尖
        if(ny>-.34&&ny<-.10&&Math.abs(nz)<.26)vx+=.011*(1-Math.abs(nz)/.26); // 唇部微隆
        if(ny<-.42){vx+=.016*(1-Math.abs(nz)*.9);vz*=.82;} // 下颌与下巴收束
      }
      pos.setXYZ(i,vx,vy,vz);
    }
    geo.computeVertexNormals();return geo;
  }
  const sharedHeadGeo=makeSculptedHeadGeo();
  function addBustStatue(x,z,facingSign,cn,en,years,role,style){
    const pedH=1.26,yaw=facingSign>0?Math.PI/2:-Math.PI/2;
    box('石像花岗岩底阶',x,floorY+.09,z,.84,.18,.84,pedestalStone);
    box('石像花岗岩二阶',x,floorY+.225,z,.74,.09,.74,pedestalStone);
    box('石像花岗岩斜腰台',x,floorY+.295,z,.68,.05,.68,pedestalStone);
    box('石像花岗岩碑身',x,floorY+.71,z,.64,.78,.64,pedestalStone);
    box('石像花岗岩颈檐',x,floorY+1.125,z,.71,.05,.71,pedestalStone);
    box('石像花岗岩顶檐',x,floorY+1.175,z,.78,.05,.78,pedestalStone);
    box('石像花岗岩冠台',x,floorY+1.23,z,.82,.06,.82,pedestalStone);
    const plaque=new THREE.Mesh(new THREE.PlaneGeometry(.62,.74),new THREE.MeshLambertMaterial({map:makeBustPlaqueTex(cn,en,years,role)}));
    plaque.position.set(x+facingSign*.322,floorY+.71,z);plaque.rotation.y=yaw;
    plaque.name='石像碑座铭文·'+cn;plaque.userData.noDoorCut=true;hall.add(plaque);
    const g=new THREE.Group();g.name='名人青铜胸像·'+cn;
    g.position.set(x,floorY+pedH,z);g.rotation.y=facingSign>0?0:Math.PI;
    const socle=new THREE.Mesh(bustSocleGeo,bronzeMat);g.add(socle);
    // 古典半身胸像轮廓：收敛腰身、圆润斜肩、衣领前襟与圆雕头部发冠
    const chest=new THREE.Mesh(new THREE.CylinderGeometry(.195,.115,.22,20),bronzeMat);chest.scale.set(.70,1,1.28);chest.position.set(0,.245,0);g.add(chest);
    const shoulders=new THREE.Mesh(new THREE.SphereGeometry(.205,20,14),bronzeMat);shoulders.scale.set(.68,.44,1.26);shoulders.position.set(-.005,.325,0);g.add(shoulders);
    const collar=new THREE.Mesh(new THREE.TorusGeometry(.082,.024,10,18),bronzeMat);collar.rotation.x=Math.PI/2;collar.scale.set(1.1,1.15,1);collar.position.set(.005,.385,0);g.add(collar);
    for(const sz of [-1,1]){
      const lapel=new THREE.Mesh(new THREE.BoxGeometry(.034,.155,.044),bronzeMat);
      lapel.position.set(.105,.29,sz*.052);lapel.rotation.set(sz*.32,.14,-.16);g.add(lapel);
    }
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.056,.074,.13,16),bronzeMat);neck.position.set(-.004,.435,0);neck.rotation.z=-.08;g.add(neck);
    const head=new THREE.Mesh(sharedHeadGeo,bronzeMat);head.position.set(.018,.565,0);g.add(head);
    for(const sz of [-1,1]){
      const ear=new THREE.Mesh(new THREE.SphereGeometry(.020,8,8),bronzeMat);ear.scale.set(.42,1.15,.60);ear.position.set(-.005,.56,sz*.114);g.add(ear);
    }
    const craniumHair=new THREE.Mesh(new THREE.SphereGeometry(.120,18,14),bronzeMat);
    craniumHair.scale.set(style==='wavy'?1.08:1.01,style==='bun'?1.02:.98,style==='wavy'?1.08:.98);
    craniumHair.position.set(-.006,.588,0);g.add(craniumHair);
    if(style==='wavy'){
      const backMane=new THREE.Mesh(new THREE.SphereGeometry(.115,16,12),bronzeMat);
      backMane.scale.set(.86,1.24,1.16);backMane.position.set(-.042,.525,0);g.add(backMane);
      for(const sz of [-1,1]){
        const sideWave=new THREE.Mesh(new THREE.SphereGeometry(.058,12,10),bronzeMat);
        sideWave.scale.set(.85,1.55,.72);sideWave.position.set(-.025,.50,sz*.096);g.add(sideWave);
      }
      if(cn.includes('爱因斯坦')){
        const stache=new THREE.Mesh(new THREE.BoxGeometry(.026,.018,.070),bronzeMat);stache.position.set(.136,.520,0);g.add(stache);
      }
    }else if(style==='bun'){
      const bun=new THREE.Mesh(new THREE.SphereGeometry(.052,12,10),bronzeMat);bun.position.set(-.126,.575,0);g.add(bun);
    }else if(style==='beard'){
      const beard=new THREE.Mesh(new THREE.ConeGeometry(.062,.145,14),bronzeMat);beard.rotation.set(0,0,Math.PI-.18);beard.position.set(.078,.445,0);g.add(beard);
      if(cn.includes('祖冲之')){
        const topknot=new THREE.Mesh(new THREE.CylinderGeometry(.032,.038,.070,12),bronzeMat);topknot.position.set(-.025,.720,0);g.add(topknot);
      }
    }
    g.traverse(c=>{if(c.isMesh)c.userData.noDoorCut=true;});
    hall.add(g);
  }
  const bustSpecs=[
    [-21.25,-5.9,+1,'钱学森','Qian Xuesen','1911-2009','中国航天之父','neat'],
    [-21.25,-9.7,+1,'爱因斯坦','Albert Einstein','1879-1955','理论物理学家','wavy'],
    [-21.25,-13.5,+1,'祖冲之','Zu Chongzhi','429-500','中国古代数学家','beard'],
    [-14.75,-7.3,-1,'牛  顿','Isaac Newton','1642-1727','英国物理学家','wavy'],
    [-14.75,-10.8,-1,'居里夫人','Marie Curie','1867-1934','物理学家、化学家','bun'],
    [-14.75,-14.3,-1,'达尔文','Charles Darwin','1809-1882','英国博物学家','beard']
  ];
  bustSpecs.forEach(s=>addBustStatue(...s));

  batchStaticBoxes(hall);
}

// ---------- src/scene/gallery-room.js ----------
/* 3.mp4 00:17–30。只建画面能支持的一间房，位置在二楼外廊，进深与所在楼层为估计。
 * 门外和门内都是可走的实物空间。书本采用色块与纸张，不复刻人像、个人资料或试卷。
 */
function buildGalleryRoom(parent,x0,floor,front){
  const room=new THREE.Group();
  room.name='高三外廊房间示意';room.position.set(x0,floor,front);
  room.userData.opening={min:[x0-2.03,floor-.025,front-.24],max:[x0+3.04,floor+3.14,front+.12]};
  room.userData.source='vedio/3.mp4#t=17,30';parent.add(room);
  const m=color=>new THREE.MeshLambertMaterial({color});
  const plaster=m(0xdddcd3),silver=m(0xb3b8b8),spruce=m(0x5d766b),walnut=m(0x896046);
  const stone=m(0xb7b3a9),oat=m(0xc9b191),desk=m(0xb59168),black=m(0x303734);
  const metal=m(0x7d8179),leaf=m(0x4d8239),page=m(0xe6dfcb);
  const covers=[0x517481,0x303d68,0x832f30,0x296c57,0xd7ad32,0x658597,0x76834b,0xefe9dc].map(m);
  const fabric=[0x3e4f53,0x9b3240,0x2b5277,0x34644c,0xd4948f].map(m);
  const glow=new THREE.MeshBasicMaterial({color:0xfffee9});
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(room,name,x,y,z,w,h,d,mat);
  const beam=(name,p,q,r,mat)=>campusBeam(room,name,p,q,r,mat);
  const width=5.16,depth=6.82;
  box('办公室水磨石地面',.5,-.058,-depth/2,width,.12,depth,stone);
  box('办公室白色天花',.5,3.205,-depth/2,width,.17,depth,plaster);
  for(const x of [-2.077,3.077])box('办公室侧墙',x,1.56,-depth/2,.12,3.12,depth,plaster);
  for(const z of [-1.66,-4.47]){
    box('办公室浅色横梁',.5,3.03,z,width,.22,.24,plaster);
    box('办公室吸顶灯壳',.5,3.02,z-.38,1.55,.097,.20,silver);
    box('办公室双管灯',.5,2.96,z-.38,1.42,.045,.167,glow);
  }
  box('办公室后窗下墙',.5,.383,-depth,width,.77,.12,plaster);
  box('办公室后窗上方墙体',.5,2.969,-depth,width,.384,.12,plaster);
  for(const [x,w] of [[-1.87,.42],[2.47,1.24]])box('后窗墙垛',x,1.775,-depth,w,2.03,.12,plaster);
  const light=makeTex(512,384,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#e7eef0');grad.addColorStop(.54,'#fffbea');grad.addColorStop(1,'#bfd7c3');
    g.fillStyle=grad;g.fillRect(0,0,w,h);g.fillStyle='#abb9bc';
    for(const y of [15,125,274])g.fillRect(0,y,w,12);
    for(let i=0;i<6;i++){
      g.fillStyle='#72858d';g.fillRect(13+86*i,68,66,56);
      g.fillStyle='#809697';g.fillRect(13+86*i,216,66,56);
      g.fillStyle='#e9dfd3';g.fillRect(42+86*i,66,4,57);g.fillRect(42+86*i,216,4,57);
    }
  });
  box('办公室窗外漫射光',.08,1.78,-depth-.05,3.6,2.04,.055,new THREE.MeshBasicMaterial({map:light}));
  box('后窗浅色窗台',.08,.795,-depth+.06,3.64,.10,.28,stone);
  for(let j=0;j<=4;j++)box('办公室后窗银色立框',-1.65+j*.875,1.78,-depth+.02,.055,2.04,.11,silver);
  for(const y of [.81,2.24,2.78])box('办公室后窗横档',.08,y,-depth+.02,3.55,.056,.12,silver);
  for(const sign of [-1,1]){
    const cloth=m(0x999a7e);
    for(let j=0;j<13;j++){
      const x=.08+sign*(.59+j*.091);
      const strip=box('浅橄榄色折帘',x,1.73,-depth+.26+.035*Math.sin(j*2),.127,2.40,.065,cloth);
      strip.rotation.y=j%2?.64:-.64;
    }
  }
  // 局部光线仅由靠窗面的明亮贴图和灯板补足，避免添加需要逐帧计算的灯源。
  for(const x of [-1.79,2.71]){
    const side=x<0?1:-1;
    box('资料柜背板',x,1.08,-5.01,.43,2.16,1.76,oat);
    for(const k of [-1,1]){
      box('资料柜对开门板',x+side*.226,1.09,-5.01+k*.428,.046,2.09,.839,desk);
      box('黑色柜门拉手',x+side*.264,1.1,-5.01+k*.085,.039,.17,.045,black);
    }
    for(const z of [-1.8,-3.32]){
      box('靠墙资料架背板',x,1.05,z,.097,2.10,1.48,walnut);
      for(let k=0;k<4;k++){
        box('靠墙资料架横隔板',x+side*.127,.29+k*.46,z,.33,.067,1.48,desk);
        for(let n=0;n<8;n++){
          const h=.26+.05*Math.sin(n+k);
          box('资料架书脊',x+side*.18,.322+h/2+k*.46,z-.62+n*.115,.24,h,.103,covers[(n*3+k)%covers.length]);
        }
      }
    }
  }
  let seed=183;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function books(x,y,z,n){
    for(let i=0;i<n;i++){
      const w=.245+.12*rand(),d=.21+.052*rand(),h=.026+.026*rand();
      const cx=x+.044*(rand()-.5),cz=z+.056*(rand()-.5),yaw=(rand()-.5)*.36;
      const item=box('办公桌书页堆',cx,y+h*.5,cz,w,h,d,page);item.rotation.y=yaw;
      const edge=box('办公桌课本彩色封面',cx,y+h,cz,w+.009,.006,d+.003,covers[Math.floor(rand()*covers.length)]);edge.rotation.y=yaw;
      y+=h+.004;
    }
  }
  const bagGeometry=new THREE.SphereGeometry(1,14,9);
  function bag(x,y,z,k){
    const bag=new THREE.Mesh(bagGeometry,fabric[k%fabric.length]);
    bag.scale.set(.205,.25,.117);bag.position.set(x,y+.24,z);bag.name='书包弧形外袋';room.add(bag);
    box('书包底部',x,y+.106,z,.34,.19,.22,fabric[k%fabric.length]);
    box('书包前袋',x,y+.157,z+.117,.29,.19,.054,fabric[(k+2)%fabric.length]);
    const strap=new THREE.Mesh(new THREE.TorusGeometry(.082,.015,6,12,Math.PI),black);
    strap.position.set(x,y+.453,z);strap.name='书包提手';room.add(strap);
  }
  function table(x,z,side,i){
    const y=.755;
    box('办公室木桌台面',x,y-.033,z,.90,.066,1.39,desk);
    box('办公室木桌靠板',x+side*.37,.38,z,.092,.73,1.34,walnut);
    for(const off of [-.625,.625])box('办公室书桌侧脚',x,.374,z+off,.83,.746,.091,oat);
    box('办公室木桌书柜',x,.38,z+.41,.79,.69,.39,oat);
    box('旋转椅坐垫',x-side*.476,.452,z-.16,.442,.115,.47,black);
    box('椅子靠背',x-side*.668,.76,z-.16,.071,.578,.44,black);
    box('座椅下支架',x-side*.47,.215,z-.16,.081,.43,.083,silver);
    for(const a of [0,Math.PI/3,2*Math.PI/3])box('金属椅脚',x-side*.47,.058,z-.16,.56,.066,.058,metal).rotation.y=a;
    books(x-.177,y,z-.45,3+i%7);
    books(x+.215,y,z+.02,4+Math.floor(rand()*6));
    books(x-.16,y,z+.386,5+Math.floor(rand()*8));
    if(i%2)bag(x+.17,y,z-.45,i);
    else books(x+.19,y,z+.47,6);
  }
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const x=side>0?1.55:-1.345,z=-1.91-j*1.456;
    table(x,z,side,j+(side<0?3:0));
    books(side*.73,.015,z+.39,7+j);books(side*.71,.015,z+.03,4+j);
    box('地面收纳箱',side*.79,.127,z-.70,.56,.26,.32,side>0?spruce:walnut);
    books(side*.79,.262,z-.71,4+j);
  }
  for(let i=0;i<4;i++)books(-.88+i*.58,.017,-5.92,i+8);
  for(const x of [-1.36,1.92]){
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(.145,.099,.23,10),walnut);
    pot.name='办公室小盆栽';pot.position.set(x,.944,-5.52);room.add(pot);
    for(let j=0;j<6;j++){
      const top=[x+.245*Math.cos(j*1.9),1.27+.13*Math.sin(j),-5.52+.235*Math.sin(j*1.9)];
      beam('盆栽细枝',[x,1,-5.52],top,.024,spruce);
      const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.126,0),leaf);
      p.position.set(...top);p.scale.set(1.55,.44,.92);p.name='盆栽宽叶';room.add(p);
    }
  }
  // 办公室门外也有并排的书桌，走廊中央保留可通行宽度。
  for(const dx of [-1.38,1.26,2.40]){
    const z=.413;
    box('办公室门外临时课桌',dx,.735,z,1.134,.054,.57,desk);
    for(const x of [-.48,.48])for(const dz of [-.227,.227])box('临时课桌金属脚',dx+x,.36,z+dz,.041,.72,.041,metal);
    for(let i=0;i<3;i++)books(dx-.352+.35*i,.77,z+.08,4+Math.floor(rand()*7));
    if(dx<0||dx>2)bag(dx+.18,.765,z-.136,4);
  }
  batchStaticBoxes(room);
}
