/* One high-resolution reflected view of the real campus, shared by the lake surface. */
const campusWaterReflection=(()=>{
 const perfTier=typeof window!=='undefined'?window.__campusPerfTier:'high';
 if(campusAppearance.mode==='original'||perfTier==='fast')return null;
 const water=scene.getObjectByName('高二楼内湖水面');if(!water||!water.material.isMeshStandardMaterial)return null;
 water.material.transparent=true;water.material.opacity=0.84;water.material.depthWrite=false;water.renderOrder=2;
 const rtW=perfTier==='balanced'?512:1024,rtH=perfTier==='balanced'?384:768;
 const rt=new THREE.WebGLRenderTarget(rtW,rtH,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true});
 rt.texture.generateMipmaps=false;rt.texture.encoding=THREE.LinearEncoding;
 rt.samples=perfTier==='balanced'?0:2;
 const mirror=new THREE.PerspectiveCamera(),matrix=new THREE.Matrix4(),normal=new THREE.Vector3(0,1,0),world=new THREE.Vector3(),target=new THREE.Vector3(),direction=new THREE.Vector3();
 const uniforms={campusReflectionTexture:{value:rt.texture},campusReflectionMatrix:{value:matrix},campusWaterTime:{value:0}};
 water.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='varying vec4 campusReflectionCoord;varying vec2 campusWaterXZ;uniform mat4 campusReflectionMatrix;uniform float campusWaterTime;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',[
   '#include <begin_vertex>',
   'vec4 cwPre=modelMatrix*vec4(transformed,1.0);',
   'float cwEdge=smoothstep(0.0,1.2,min(min(position.x-78.0,111.0-position.x),min(position.z-48.7,69.0-position.z)));',
   'float cwWave=sin(cwPre.x*1.8+campusWaterTime*2.1)*0.008+cos(cwPre.z*2.3-campusWaterTime*1.7)*0.007+sin((cwPre.x+cwPre.z)*3.5+campusWaterTime*2.9)*0.004;',
   'transformed.y+=cwWave*cwEdge;'
  ].join('\n'));
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 campusWaterWorld=modelMatrix*vec4(transformed,1.0);campusReflectionCoord=campusReflectionMatrix*campusWaterWorld;campusWaterXZ=campusWaterWorld.xz;');
  shader.fragmentShader=[
   'varying vec4 campusReflectionCoord;varying vec2 campusWaterXZ;uniform sampler2D campusReflectionTexture;uniform float campusWaterTime;',
   shader.fragmentShader
  ].join('\n');
  shader.fragmentShader=shader.fragmentShader.replace('#include <output_fragment>',[
   'vec2 campusUV=campusReflectionCoord.xy/campusReflectionCoord.w;',
   'vec2 ripple=vec2(',
   '  sin(campusWaterXZ.x*3.4+campusWaterXZ.y*2.1+campusWaterTime*1.8)*0.52+sin(campusWaterXZ.x*8.7-campusWaterXZ.y*5.3-campusWaterTime*2.4)*0.48,',
   '  cos(campusWaterXZ.y*4.1-campusWaterXZ.x*1.6-campusWaterTime*1.5)*0.52+cos(campusWaterXZ.y*9.6+campusWaterXZ.x*6.1+campusWaterTime*2.1)*0.48',
   ')*(0.00135+0.00085*sin(campusWaterXZ.y*1.5+sin(campusWaterXZ.x)));',
   'float wind=0.5+0.5*sin(dot(campusWaterXZ,vec2(.37,.24))+campusWaterTime*.31);',
   'vec2 wake=vec2(sin(dot(campusWaterXZ,vec2(7.3,19.1))+campusWaterTime*3.1),cos(dot(campusWaterXZ,vec2(17.6,-4.7))-campusWaterTime*3.8));',
   'ripple+=(.00033+.00091*wind)*(1.-smoothstep(3.,16.,cameraPosition.y))*wake;',
   'vec3 campusMirror=texture2D(campusReflectionTexture,clamp(campusUV+ripple,vec2(.001),vec2(.999))).rgb;',
   'float ndv=clamp(dot(normalize(vViewPosition),normal),0.0,1.0);',
   'float campusFresnel=0.18+0.68*pow(1.0-ndv,2.13);',
   'float skyMask=clamp((campusMirror.b-campusMirror.r*0.92)*2.6,0.0,1.0);',
   'vec3 pondOlive=vec3(0.053,0.087,0.042);',
   'vec3 tintedMirror=mix(campusMirror*vec3(0.86,0.90,0.78),pondOlive,skyMask*0.64);',
   'outgoingLight=mix(mix(outgoingLight,pondOlive,.47),tintedMirror,campusFresnel);',
   '#include <output_fragment>',
   'gl_FragColor.a=clamp(0.56+campusFresnel*0.42,0.56,0.94);'
  ].join('\n'));
 };
 water.material.customProgramCacheKey=()=> 'campus-planar-water-v3';
 let rendering=false,lastUpdate=-Infinity;const frustum=new THREE.Frustum(),pv=new THREE.Matrix4();
 const basinCenter=new THREE.Vector3();
 water.geometry.computeBoundingBox();water.geometry.boundingBox.getCenter(basinCenter);
 function inView(camera){
  world.copy(basinCenter).applyMatrix4(water.matrixWorld);if(camera.position.y<=world.y+.03)return false;
  camera.updateMatrixWorld();pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
  return frustum.intersectsObject(water)&&camera.position.distanceTo(world)<=240;
 }
 function tick(timeSec){
  const t=Number.isFinite(timeSec)?timeSec:0;
  uniforms.campusWaterTime.value=t;
  if(water.material.normalMap)water.material.normalMap.offset.set(t*.025,t*-.018);
  const koi=water.userData.koiFish;
  if(koi)for(let i=0;i<koi.length;i++){
   const f=koi[i],a=f.phase+t*f.speed;
   const x=f.cx+Math.cos(a)*f.rx,z=f.cz+Math.sin(a)*f.rz;
   const vx=-Math.sin(a)*f.rx*f.speed,vz=Math.cos(a)*f.rz*f.speed;
   f.group.position.set(x,f.baseY+Math.sin(t*1.9+f.phase)*.035,z);
   f.group.rotation.y=-Math.atan2(vz,vx);
   f.tail.rotation.y=Math.sin(t*7.5+f.phase)*.32;
   f.group.updateMatrixWorld(true);
  }
 }
 // 远景保持静止倒影，近景才需要持续重绘。
 return {isVisible:inView,animateNear:camera=>inView(camera)&&camera.position.distanceToSquared(world)<85*85,tick,update(camera,force){
  if(rendering||!renderer.getRenderTarget)return;if(!inView(camera))return;
  const now=typeof performance==='undefined'?Date.now():performance.now();
  const minInterval=force?0:(perfTier==='balanced'?220:(firstPerson&&firstPerson.active?80:160));
  if(now-lastUpdate<minInterval)return;lastUpdate=now;
  rendering=true;const y=world.y;
  mirror.position.copy(camera.position);mirror.position.y=2*y-camera.position.y;
  camera.getWorldDirection(direction);target.copy(camera.position).add(direction);target.y=2*y-target.y;
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal);mirror.lookAt(target);
  mirror.projectionMatrix.copy(camera.projectionMatrix);mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();mirror.layers.mask=camera.layers.mask;mirror.updateMatrixWorld(true);
  matrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
  const oldTarget=renderer.getRenderTarget(),oldPlanes=renderer.clippingPlanes,oldShadowUpdate=renderer.shadowMap.autoUpdate,oldVisible=water.visible;
  try{water.visible=false;renderer.shadowMap.autoUpdate=false;renderer.clippingPlanes=[new THREE.Plane(normal,-y+.025)];renderer.setRenderTarget(rt);renderer.render(scene,mirror);}
  finally{water.visible=oldVisible;renderer.clippingPlanes=oldPlanes;renderer.shadowMap.autoUpdate=oldShadowUpdate;renderer.setRenderTarget(oldTarget);rendering=false;}
 },resolution:[rtW,rtH]};
})();
