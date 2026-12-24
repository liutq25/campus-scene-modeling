/* Leaf sprays replace the solid polygonal crown skin. Their original envelope remains
 * the collision proxy, so a visual leaf never becomes an invisible wall in a walkway. */
const campusBotanicalDetail=(()=>{
 const mode=/(?:\?|&)appearance=(original|pilot|all)(?:&|$)/.exec(location.search||'')?.[1]||'all';
 const report={enabled:mode!=='original',crowns:0,spraysPerCrown:[],collisionEnvelopesPreserved:true};
 if(mode==='original')return report;
 let seed=970331;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d',{willReadFrequently:true});
 g.clearRect(0,0,256,256);
 // 航拍中山坡的树冠边缘是细密的叶簇。贴片内同时画斜枝和多组小叶，
 // 保留单棵树的体积，避免近镜头看成一片片与窗户同宽的叶子。
 g.save();
 g.beginPath();g.rect(0,0,188,256);g.clip();g.lineCap='round';
 function leaf(x,y,angle,l,w,tint){
   g.save();g.translate(x,y);g.rotate(angle);
   const grad=g.createLinearGradient(-w,-l,w,l);
   grad.addColorStop(0,['#cad79d','#f5f2e7','#edf2cb','#eef0be'][tint]);
   grad.addColorStop(.37,['#a4ac86','#e9edb4','#dce5b4','#dfe6cf'][tint]);
   grad.addColorStop(.55,['#808e6b','#b2c98e','#9fae87','#adbe97'][tint]);
   grad.addColorStop(1,['#657551','#90a072','#7b946e','#758769'][tint]);
   g.fillStyle=grad;g.beginPath();g.moveTo(0,-l);
   g.bezierCurveTo(w*1.24,-l*.48,w*1.14,l*.54,0,l);
   g.bezierCurveTo(-w*1.26,l*.47,-w*1.27,-l*.39,0,-l);g.fill();
   g.strokeStyle='rgba(231,231,190,.49)';g.lineWidth=.6;
   g.beginPath();g.moveTo(0,-l*.74);g.lineTo(0,l);g.stroke();g.restore();
 }
 for(let layer=0;layer<2;layer++){
   const color=layer?'#847b61':'#5f583f';
   const start=94+16*layer;
   g.lineWidth=layer?1.85:3.1;g.strokeStyle=color;
   g.beginPath();g.moveTo(94,246);g.quadraticCurveTo(77,149,start,23);g.stroke();
   for(let j=0;j<16;j++){
     const y=229-j*12.65,dir=(j+layer)%2?-1:1,u=(94-start)*j/18;
     const bx=87-u,by=y+9,tx=bx+dir*(38+rand()*43)*(.45+.60*Math.sin(.59+Math.PI*j/22)),ty=y-12-rand()*22;
     g.strokeStyle=color;g.lineWidth=1.05;
     g.beginPath();g.moveTo(bx,by);g.lineTo(tx,ty);g.stroke();
     for(let k=0;k<7;k++){
       const t=(k+.25+rand()*.7)/7,dx=bx+(tx-bx)*t,dz=by+(ty-by)*t;
       const a=dir*(.52+rand()*1.38)+(k%2?-.52:.4),size=(.64+rand()*.76)*(layer?.90:1.18);
       const l=(6+rand()*6.7)*size,w=(2.9+rand()*3.3)*size;
       leaf(dx+Math.sin(a)*l,dz-Math.cos(a)*l,a,l,w,layer?1+Math.floor(rand()*3):0);
     }
   }
 }
 g.restore();
 // Right-hand atlas strip is a dense, shaded opaque inner crown; the sprays use only the left [0..0.74].
 g.fillStyle='#6d8058';g.fillRect(194,0,62,256);
 g.save();g.beginPath();g.rect(194,0,62,256);g.clip();
 for(let i=0;i<1400;i++){
  const ex=194+rand()*62,ey=rand()*256,erot=rand()*Math.PI,erx=1.4+rand()*2.8,ery=2.4+rand()*4.5;
  g.fillStyle=['#c2cea8','#bac29c','#91a478','#c5cda4','#828e71'][i%5];
  g.beginPath();g.ellipse(ex,ey,erx,ery,erot,0,Math.PI*2);g.fill();
 }
 g.restore();
 const texture=new THREE.CanvasTexture(cv);texture.encoding=THREE.sRGBEncoding;texture.anisotropy=4;
 const geometries=new Map(),materials=new Map(),items=[];
 scene.traverse(o=>{
  if(!o.isMesh||/草土地|土壤|地面|花池|树池|投影|阴影/.test(o.name))return;
  if(/IcosahedronGeometry|SphereGeometry/.test(o.geometry.type)||o.geometry.type==='BufferGeometry'&&/树冠|灌木/.test(o.name))items.push(o);
 });
 function leafGeometry(source,forest){
  const key=source.uuid+'|'+forest;if(geometries.has(key))return geometries.get(key);
  source.computeBoundingSphere();const radius=source.boundingSphere.radius,center=source.boundingSphere.center;
  const count=forest?96:232,p=[],n=[],uv=[],colors=[],ix=[];
  for(let i=0;i<count;i++){
   const y=1-2*rand(),angle=rand()*Math.PI*2,r=Math.sqrt(1-y*y);
   const innerShell=i%5===0;
   const bulge=.092*Math.sin(3*angle+y*2.3)+.063*Math.cos(angle*5.8-y*1.7);
   const radRatio=innerShell?.54:.70+rand()*.24+bulge,rad=radius*radRatio;
   const normal=new THREE.Vector3(r*Math.cos(angle),y,r*Math.sin(angle));
   const origin=normal.clone().multiplyScalar(rad).add(center),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
   q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),rand()*Math.PI*2));
   const size=radius*(forest?.52:.38)*(.76+rand()*.44);
   // Volumetric self-shadowing: upper/outer leaves catch sun, lower/inner foliage sits in natural canopy shadow without crushing to black.
   const hemiAO=.69+.31*THREE.MathUtils.clamp(y*.5+.5,0,1);
   const sunBias=.90+.14*Math.max(0,normal.x*.42+normal.y*.74+normal.z*.52);
   const depthAO=innerShell?.76:.90+rand()*.14;
   const shade=hemiAO*sunBias*depthAO*(.86+rand()*.36);
   const start=p.length/3;
   const corners=[[-.50,-.58],[.50,-.58],[.50,.58],[-.50,.58]];
   for(let j=0;j<4;j++){
    const point=new THREE.Vector3(corners[j][0]*size,corners[j][1]*size,0).applyQuaternion(q).add(origin);
    p.push(point.x,point.y,point.z);
    // Blend leaf card normal with spherical crown normal for smooth volumetric lighting
    const bn=normal.clone().multiplyScalar(.65).add(new THREE.Vector3(.18*corners[j][0],.27+.27*corners[j][1],.10*corners[j][1])).normalize();
    n.push(bn.x,bn.y,bn.z);
    uv.push(j===0||j===3?0:.735,j<2?0:1);
    colors.push(shade*(.945+rand()*.13),shade,shade*(.91+rand()*.14));
   }
   ix.push(start,start+1,start+2,start,start+2,start+3);
  }
  // Dense shaded interior core prevents sky holes through the canopy while preserving deep foliage shadow.
  const sp=source.attributes.position,base=p.length/3;
  for(let i=0;i<sp.count;i++){
   const vx=sp.getX(i)-center.x,vy=sp.getY(i)-center.y,vz=sp.getZ(i)-center.z;
   p.push(center.x+vx*.68,center.y+vy*.68,center.z+vz*.68);
   const radial=new THREE.Vector3(vx,vy,vz).normalize();
   n.push(radial.x,radial.y,radial.z);const sourceUV=source.attributes.uv;
   uv.push(.765+(sourceUV?sourceUV.getX(i):i%13/13)*.225,sourceUV?sourceUV.getY(i):i%17/17);
   const coreShade=.60+.34*THREE.MathUtils.clamp(radial.y*.5+.5,0,1);
   colors.push(coreShade*.94,coreShade,coreShade*.90);
  }
  const sourceIx=source.index?Array.from(source.index.array):Array.from({length:sp.count},(_,i)=>i);ix.push(...sourceIx.map(i=>i+base));
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(ix);geo.computeBoundingBox();geo.computeBoundingSphere();
  geo.userData={leafSprays:count};geometries.set(key,geo);return geo;
 }
 for(const o of items){
  if(mode==='pilot'){let match=false;for(let p=o;p;p=p.parent)if(/高二|东侧教学|湖岸/.test(p.name))match=true;if(!match)continue;}
  const mats=Array.isArray(o.material)?o.material:[o.material],m=mats[0],c=m.color;
  if(mats.length!==1||!c||!/树冠|树叶|灌木/.test(o.name)&&!(c.g>c.r*1.17&&c.g>c.b*1.12)&&!(o.isInstancedMesh&&o.instanceColor&&o.geometry.type==='IcosahedronGeometry'&&!/石|岩|人|学生/.test(o.name)))continue;
  const forest=/林坡.*树冠/.test(o.name);
  o.userData.foliageCollisionGeometry=o.geometry;
  o.geometry=leafGeometry(o.geometry,forest);
  if(!materials.has(m)){
   const leaf=new THREE.MeshLambertMaterial({color:m.color,map:texture,alphaTest:.37,side:THREE.DoubleSide,vertexColors:true});
   leaf.name='真实叶簇与透空枝叶';leaf.userData.botanical=true;materials.set(m,leaf);
  }
  o.material=materials.get(m);o.castShadow=!o.userData.noCastShadow;o.receiveShadow=true;
  o.userData.botanicalDetail={sourceEnvelope:true,sprays:o.geometry.userData.leafSprays};
  report.crowns+=o.isInstancedMesh?o.count:1;
 }
 report.spraysPerCrown=[96,232];return report;
})();
