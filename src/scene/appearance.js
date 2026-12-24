/* Shared physical surface pass. Geometry and collision objects stay in their original positions. */
const campusAppearance=(()=>{
 const requested=/(?:\?|&)appearance=(original|pilot|all)(?:&|$)/.exec(location.search||'');
 const mode=requested?requested[1]:'all';
 const report={mode,materials:0,meshes:0,surfaces:{},geometryChanged:false};
 if(mode==='original')return report;
 const cover=campusSkyCover();report.skylight=cover.stats;
 const cache=new Map(),processedInstances=new Set(),smoothCache=new Map();
 const inPilot=o=>{for(let p=o;p;p=p.parent)if(/高二|东侧教学|湖岸/.test(p.name))return true;return false;};
 function kind(m,text){
  if(m.userData.campusSurfaceHint)return m.userData.campusSurfaceHint;
  if(/校园人群示意/.test(text))return 'paint';
  if(m.userData.botanical)return 'vegetation';
  const c=m.color||new THREE.Color(0xffffff),hi=Math.max(c.r,c.g,c.b),lo=Math.min(c.r,c.g,c.b);
  if(/内湖水面|湖面|喷泉水面/.test(text))return 'water';
  if(/玻璃|长窗暗|窗扇/.test(text)&&hi<.72&&lo<.60)return 'glass';
  if(m.transparent&&m.opacity<.85&&/玻璃|窗/.test(text))return 'glass';
  if(/树冠|树叶|绿篱|灌木|草地|山体|竹|叶片|草坪/.test(text)||c.g>c.r*1.17&&c.g>c.b*1.12)return 'vegetation';
  if(/不锈钢|金属|扶手|横杆|立杆|窗框|铝框/.test(text)&&hi-lo<.22)return 'metal';
  if(/蓝瓦|瓦片|蓝色小顶|蓝色铁皮|雨棚|披檐/.test(text)&&c.b>=c.r)return 'blueRoof';
  if(hi-lo<.17&&lo>.60&&!m.map)return 'tile';
  if(/白瓷砖|白砖|瓷砖|端墙|外墙/.test(text)&&hi>.55)return 'tile';
  if(/踏步|步道|地面|楼板|平台|台阶|混凝土|水泥/.test(text))return 'concrete';
  return 'paint';
 }
 let sharedWaterNormal=null;
 function getWaterNormalMap(){
  if(sharedWaterNormal)return sharedWaterNormal;
  const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;
  const g=cv.getContext('2d',{willReadFrequently:true}),im=g.createImageData(S,S),data=im.data,invS=1/S,tau=Math.PI*2;
  const waves=[
   [17,11,.055,0.4],[29,-19,.042,1.7],[-23,31,.036,2.9],
   [43,27,.024,0.9],[-53,37,.018,4.1],[71,-47,.013,2.2]
  ];
  for(let y=0;y<S;y++){
   const v=y*invS;
   for(let x=0;x<S;x++){
    const u=x*invS;let nx=0,ny=0;
    for(let k=0;k<6;k++){
     const wv=waves[k],kx=wv[0],ky=wv[1],ang=(u*kx+v*ky)*tau+wv[3]+0.35*Math.sin((u*ky-v*kx)*tau);
     const c=Math.cos(ang)*wv[2]*0.022;nx-=c*kx;ny-=c*ky;
    }
    const invL=1/Math.sqrt(nx*nx+ny*ny+1),p=(y*S+x)*4;
    data[p]=(nx*invL*.5+.5)*255;data[p+1]=(ny*invL*.5+.5)*255;data[p+2]=(invL*.5+.5)*255;data[p+3]=255;
   }
  }
  g.putImageData(im,0,0);
  sharedWaterNormal=new THREE.CanvasTexture(cv);
  sharedWaterNormal.wrapS=sharedWaterNormal.wrapT=THREE.RepeatWrapping;
  sharedWaterNormal.repeat.set(3,2);
  sharedWaterNormal.encoding=THREE.LinearEncoding;
  return sharedWaterNormal;
 }
 function physical(m,surface){
  if(m.isShaderMaterial||m.isSpriteMaterial)return m;
  const color=m.color?m.color.clone().convertSRGBToLinear():new THREE.Color(0xffffff);
  const key=[
   m.isMeshBasicMaterial?'B':'S',surface,color.getHexString(),
   m.map?m.map.uuid:'',m.bumpMap?m.bumpMap.uuid+':'+(m.bumpScale||.025):'',
   m.normalMap?m.normalMap.uuid+':'+m.normalScale.x+','+m.normalScale.y:'',
   m.emissive?m.emissive.getHexString()+':'+(m.emissiveIntensity||1):'',
   m.side,m.transparent?1:0,m.opacity,m.alphaTest||0,m.vertexColors?1:0,m.depthWrite?1:0,
   m.polygonOffset?m.polygonOffsetFactor+','+m.polygonOffsetUnits:'',
   m.name==='实拍蓝灰陶瓦'?'bt':'',m.userData.windBounce||''
  ].join('|');
  if(cache.has(key))return cache.get(key);
  if(m.isMeshBasicMaterial){const n=m.clone();n.color.copy(color);n.userData={...m.userData,campusSurface:'unlit',physicallyLinear:true};cache.set(key,n);return n;}
  const rough={tile:.48,metal:.26,blueRoof:.36,concrete:.87,polishedStone:.34,paint:.80,vegetation:.90,glass:.12,water:.10}[surface]??.78;
  const metalVal=surface==='metal'?.76:surface==='water'?.08:surface==='polishedStone'?.04:0;
  const n=new THREE.MeshStandardMaterial({color,map:m.map||null,roughness:rough,metalness:metalVal,
   side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest||0,vertexColors:m.vertexColors,depthWrite:m.depthWrite,
   polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});
  n.name=m.name||'校园 '+surface;
  n.envMapIntensity=surface==='metal'?.88:surface==='water'?1.0:surface==='glass'?.60:surface==='polishedStone'?.46:surface==='blueRoof'?.34:.24;
  if(m.bumpMap){n.bumpMap=m.bumpMap;n.bumpScale=m.bumpScale||.025;}
  if(m.normalMap){n.normalMap=m.normalMap;n.normalScale.copy(m.normalScale);}
  if(m.emissive){n.emissive.copy(m.emissive).convertSRGBToLinear();n.emissiveIntensity=m.emissiveIntensity||1;}
  if(m.userData.windBounce==='primaryFloor'){n.roughness=.48;n.envMapIntensity=.33;}
  if(surface==='glass'){n.color.lerp(new THREE.Color(.12,.18,.20),.34);n.metalness=.15;}
  if(m.name==='实拍蓝灰陶瓦'){n.roughness=.34;n.envMapIntensity=.36;}
  if(surface==='water'){
   n.color.setRGB(.032,.066,.024);n.map=null;n.bumpMap=null;n.roughness=.13;n.envMapIntensity=.34;
   n.normalMap=getWaterNormalMap();n.normalScale.set(.62,.62);
  }
  const modeVal=(surface==='tile'&&!m.map)?1:surface==='concrete'?2:surface==='paint'?3:surface==='weatheredRoof'?4:0;
  n.userData={...m.userData,campusSurface:surface,campusMode:modeVal,physicallyLinear:true};cache.set(key,n);
  if(surface!=='water'){
   n.onBeforeCompile=shader=>{
    shader.uniforms.uCampusMode={value:modeVal};
    shader.uniforms.uCampusSkyMap={value:cover.map};
    shader.uniforms.uCampusSkyRect={value:cover.transform};
    shader.vertexShader='varying vec3 vCampusSurface;\nvarying vec3 vCampusWNormal;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\nvec4 campusP=vec4(transformed,1.0);\nvec3 campusN=objectNormal;\n#ifdef USE_INSTANCING\ncampusP=instanceMatrix*campusP;\ncampusN=mat3(instanceMatrix)*campusN;\n#endif\nvCampusSurface=(modelMatrix*campusP).xyz;\nvCampusWNormal=normalize(mat3(modelMatrix)*campusN);');
    shader.fragmentShader='uniform sampler2D uCampusSkyMap;\nuniform vec4 uCampusSkyRect;\nuniform float uCampusMode;\nvarying vec3 vCampusSurface;\nvarying vec3 vCampusWNormal;\nfloat campusNoise(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+shader.fragmentShader;
    const detail=[
     'if(uCampusMode>0.5){',
     ' if(uCampusMode<1.5){',
     '  vec3 cw=abs(normalize(cross(dFdx(vCampusSurface),dFdy(vCampusSurface))));',
     '  vec2 cp=cw.x>cw.z?vCampusSurface.zy:vCampusSurface.xy;if(cw.y>max(cw.x,cw.z))cp=vCampusSurface.xz;',
     '  vec2 cc=cp/vec2(0.060,0.092);vec2 cd=abs(fract(cc)-0.5);vec2 ca=max(fwidth(cc),vec2(0.002));',
     '  float gx=smoothstep(0.445-ca.x,0.478+ca.x,cd.x),gy=smoothstep(0.452-ca.y,0.482+ca.y,cd.y);',
     '  float grout=1.0-max(gx,gy);',
     '  float cellTone=campusNoise(vec3(floor(cc),1.0));',
     '  float macro=campusNoise(floor(vCampusSurface*0.85))*0.03;',
     '  float baseSplash=mix(0.86,1.0,smoothstep(0.02,0.65,vCampusSurface.y));',
     '  float soffitAO=mix(0.90,1.0,smoothstep(-0.85,0.15,vCampusWNormal.y));',
     '  diffuseColor.rgb*=mix(0.68,1.0,grout)*(0.955+cellTone*0.048-macro)*baseSplash*soffitAO;',
     ' }else if(uCampusMode<2.5){',
     '  float grain=campusNoise(floor(vCampusSurface*75.0));',
     '  float patches=campusNoise(floor(vCampusSurface*1.7));',
     '  float macro=campusNoise(floor(vCampusSurface*0.35));',
     '  float joint=1.0;',
     '  if(abs(vCampusWNormal.y)>0.75){vec2 jc=vCampusSurface.xz/1.8;vec2 jd=abs(fract(jc)-0.5);vec2 ja=max(fwidth(jc),vec2(0.002));joint=1.0-0.14*max(smoothstep(0.488-ja.x,0.498+ja.x,jd.x),smoothstep(0.488-ja.y,0.498+ja.y,jd.y));}',
     '  float soffitAO=mix(0.89,1.0,smoothstep(-0.85,0.20,vCampusWNormal.y));',
     '  float baseAO=mix(0.85,1.0,smoothstep(-0.02,0.50,vCampusSurface.y));',
     '  diffuseColor.rgb*=(0.90+grain*0.055+patches*0.035-macro*0.03)*joint*soffitAO*baseAO;',
     ' }else if(uCampusMode<3.5){',
     '  float grain=campusNoise(floor(vCampusSurface*55.0));',
     '  float soffitAO=mix(0.91,1.0,smoothstep(-0.85,0.20,vCampusWNormal.y));',
     '  float baseAO=mix(0.88,1.0,smoothstep(0.0,0.55,vCampusSurface.y));',
     '  diffuseColor.rgb*=(0.96+grain*0.035)*soffitAO*baseAO;',
     ' }else{',
     '  vec2 p=vCampusSurface.xz;',
     '  vec2 st=p/vec2(3.4,2.6);',
     '  vec2 edges=abs(fract(st)-0.5);',
     '  vec2 aa=max(fwidth(st),vec2(.002));',
     '  float joints=max(smoothstep(.487-aa.x,.503+aa.x,edges.x),smoothstep(.487-aa.y,.503+aa.y,edges.y));',
     '  float stains=sin(.86*p.x+.72*p.y)+cos(1.3*p.y-p.x)+sin(.69*p.y+.13*p.x)+sin(3.7*p.x+sin(4.75*p.y));',
     '  float grit=campusNoise(floor(vCampusSurface*21.));',
     '  float roofTone=campusNoise(vec3(floor(st),2.));',
     '  float weather=.76+.28*grit+.13*roofTone-.24*joints-.35*smoothstep(1.0,2.7,stains);',
     '  diffuseColor.rgb*=weather;',
     ' }',
     '}'
    ].join('\n');
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+detail);
    const ambient=[
     '#include <aomap_fragment>',
     'vec2 campusUv=(vCampusSurface.xz+uCampusSkyRect.xy)*uCampusSkyRect.zw;',
     'if(vCampusSurface.y<22.0 && min(campusUv.x,campusUv.y)>0.0 && max(campusUv.x,campusUv.y)<1.0){',
     ' vec4 c=texture2D(uCampusSkyMap,campusUv);',
     ' float level=vCampusSurface.y;',
     ' float k=mix(c.x,c.y,smoothstep(3.85,5.15,level));',
     ' k=mix(k,c.z,smoothstep(7.76,9.02,level));',
     ' k=mix(k,c.w,smoothstep(10.0,11.2,level));',
     ' k*=1.0-smoothstep(18.1,21.76,level);',
     ' float strength=mix(.76,.49,smoothstep(3.4,6.4,level));',
     ' float ao=1.0-strength*pow(clamp(k,0.,1.),1.45);',
     // 楼板下表面与浅色铺装相向。补一次近似漫反射，避免檐底同时被地色和遮蔽压成黑色。
     ' float down=smoothstep(.05,.96,-vCampusWNormal.y);',
     ' float bounce=mix(.039,.156,down)*ao*(1.-smoothstep(18.,22.,level));',
     ' reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*ao+material.diffuseColor*vec3(1.,.92,.82)*bounce;',
     ' reflectedLight.indirectSpecular*=ao;',
     ' totalEmissiveRadiance*=ao;',
     '}'
    ].join('\n');
    if(!m.userData.botanical){
     const extra=m.userData.windBounce?.startsWith('primary')?'\n'+primaryCourtLight(m.userData.windBounce):
       m.userData.windBounce==='passage'?'\n'+windPassageLight():
       m.userData.windBounce?'\n'+windHallBounce(m.userData.windBounce==='floor'):'';
     shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',ambient+extra);
   }
   };
   n.customProgramCacheKey=()=>m.userData.botanical?'campus-foliage-v4':'campus-pbr-v4'+(m.userData.windBounce||'');
  }
  report.materials++;report.surfaces[surface]=(report.surfaces[surface]||0)+1;return n;
 }
 scene.traverse(o=>{
  if(!o.isMesh||mode==='pilot'&&!inPilot(o))return;
  const text=[o.name,...(o.userData.parts||[]).map(p=>p.name)].join(' ');
  o.material=Array.isArray(o.material)?o.material.map(m=>physical(m,kind(m,text))):physical(o.material,kind(o.material,text));
  if(o.geometry.type==='IcosahedronGeometry'&&(Array.isArray(o.material)?o.material:[o.material]).some(m=>m.userData.campusSurface==='vegetation')){
   if(!smoothCache.has(o.geometry)){
    const geo=o.geometry.clone(),p=geo.attributes.position,n=geo.attributes.normal,sums=new Map(),keys=new Array(p.count);
    for(let i=0;i<p.count;i++){
     const key=Math.round(p.getX(i)*1e5)+','+Math.round(p.getY(i)*1e5)+','+Math.round(p.getZ(i)*1e5);keys[i]=key;
     let s=sums.get(key);if(!s){s=[0,0,0];sums.set(key,s);}s[0]+=n.getX(i);s[1]+=n.getY(i);s[2]+=n.getZ(i);
    }
    for(let i=0;i<p.count;i++){const s=sums.get(keys[i]),il=1/Math.hypot(s[0],s[1],s[2]);n.setXYZ(i,s[0]*il,s[1]*il,s[2]*il);}
    n.needsUpdate=true;smoothCache.set(o.geometry,geo);
   }
   o.geometry=smoothCache.get(o.geometry);report.smoothedCanopies=(report.smoothedCanopies||0)+1;
  }
  if(o.isInstancedMesh&&o.instanceColor&&!processedInstances.has(o)){
   const c=new THREE.Color();for(let i=0;i<o.count;i++){o.getColorAt(i,c);c.convertSRGBToLinear();o.setColorAt(i,c);}
   o.instanceColor.needsUpdate=true;o.userData.campusInstanceLinear=true;processedInstances.add(o);
  }
  report.meshes++;
 });
 // Equirectangular sky/ground environment with dark ground nadir so ceiling soffits are not over-lit from below.
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;const g=canvas.getContext('2d',{willReadFrequently:true});
 const sky=g.createLinearGradient(0,0,0,128);
 sky.addColorStop(0,'#5d97cf');sky.addColorStop(.38,'#bdd4e6');sky.addColorStop(.49,'#dae4ea');
 sky.addColorStop(.53,'#969482');sky.addColorStop(.72,'#777562');sky.addColorStop(1,'#68624e');
 g.fillStyle=sky;g.fillRect(0,0,256,128);
 const env=new THREE.CanvasTexture(canvas);env.mapping=THREE.EquirectangularReflectionMapping;env.encoding=THREE.sRGBEncoding;scene.environment=env;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.055;
 scene.traverse(o=>{if(o.isHemisphereLight){o.color.setHex(0xd6e6fa);o.groundColor.setHex(0x85806f);o.intensity=.55;}});
 sun.color.setHex(0xfff2dc);sun.intensity=1.59;fill.intensity=.15;
 const perfTier=typeof window!=='undefined'?window.__campusPerfTier:'high';
 if(perfTier==='fast'){sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;renderer.shadowMap.type=THREE.BasicShadowMap;}
 else if(perfTier==='balanced'){sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;renderer.shadowMap.type=THREE.PCFShadowMap;}
 else{sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.00026;sun.shadow.normalBias=.024;sun.shadow.radius=2.0;renderer.shadowMap.type=THREE.PCFSoftShadowMap;}
 return report;
})();
