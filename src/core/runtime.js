/* ==========================================================
   校园运动场 · 分文件源码、离线运行
   Three.js r147 (本地 vendor) · 无网络依赖
   方位：上北(-Z) 下南(+Z) 左西(-X) 右东(+X)
   布局参照俯视图：南北向 400m 跑道，篮球场位于内场，
   绿色球场位于跑道西侧，南侧为架空连廊，城市在南/西南，
   东侧为山林与内湖，北侧为高层与长教学楼。
   ========================================================== */
'use strict';

/* 触屏手机、平板。混合设备仍可用真实鼠标操作桌面版。 */
const campusTouchDevice=typeof window.matchMedia==='function'&&
  (window.matchMedia('(pointer: coarse)').matches||
    (typeof navigator!=='undefined'&&navigator.maxTouchPoints>0&&/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)));
/* ---------- 渲染器 ---------- */
const _campusPerfParam = (/(?:\?|&)perf=(fast|balanced|high)(?:&|$)/.exec(location.search || '') || [])[1] || '';
const _campusOriginalMode = /(?:\?|&)appearance=original(?:&|$)/.test(location.search || '');
const renderer = new THREE.WebGLRenderer({
  antialias: !_campusOriginalMode && _campusPerfParam !== 'fast',
  alpha: false,
  stencil: false,
  depth: true,
  powerPreference: 'high-performance'
});
// 触屏设备常有 2–4 倍 CSS 像素。自动档只申请一次最终尺寸的帧缓冲。
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,_campusPerfParam==='fast'||_campusPerfParam==='balanced'||(campusTouchDevice&&!_campusPerfParam)?1:1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.setClearColor(0xcfe1ee, 1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false; // 场景静态：阴影只预计算一次，交互时不再重复绘制
renderer.shadowMap.needsUpdate = true;
renderer.domElement.style.display = 'block';
renderer.domElement.style.touchAction = 'none';
renderer.domElement.style.willChange = 'transform';
renderer.domElement.style.transform = 'translateZ(0)';
document.getElementById('app').appendChild(renderer.domElement);

(function detectGpu() {
  const gl = typeof renderer.getContext === 'function' ? renderer.getContext() : null;
  const dbg = gl && typeof gl.getExtension === 'function' ? gl.getExtension('WEBGL_debug_renderer_info') : null;
  const unmasked = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
  const fallbackRenderer = gl ? String(gl.getParameter(gl.RENDERER) || '') : '';
  const raw = unmasked || fallbackRenderer;
  const name = raw.replace(/^ANGLE\s*\([^,]*,\s*/i, '').replace(/\s*(Direct3D11|OpenGL|Vulkan).*$/i, '').replace(/\s*\(0x[0-9a-f]+\)\s*/gi, '').trim() || 'WebGL GPU';
  const software = /swiftshader|llvmpipe|softpipe|microsoft basic|warp/i.test(name);
  const discrete = !software && /nvidia|rtx|gtx|geforce|quadro|titan|radeon\s*(?:rx|pro|vega|vii)|intel.*arc/i.test(name) && !/uhd|iris|hd graphics|radeon\(tm\)\s*graphics/i.test(name);
  const tier = _campusPerfParam || (software ? 'fast' : (discrete&&!campusTouchDevice ? 'high' : 'balanced'));
  window.__campusGpu = { raw, name, discrete, software };
  if(campusTouchDevice&&renderer.capabilities.maxTextureSize<4096){
    window.campusDisplayError?.('此设备支持的纹理尺寸小于场景需要的 4096 像素。请使用支持更大纹理的设备。');
    throw Error('WebGL texture size below 4096');
  }
  window.__campusPerfTier = tier;
  if (tier === 'fast') {
    renderer.setPixelRatio(1);
    if (software) renderer.shadowMap.enabled = false;
  } else if (tier === 'balanced') {
    renderer.setPixelRatio(1);
  }
  console.info('[Campus GPU]', name, discrete ? '(dGPU)' : (software ? '(Software)' : '(iGPU)'), 'tier=' + tier);
  const hint = document.getElementById('hint');
  if (hint) {
    const span = document.createElement('span');
    span.id = 'gpuBadge';
    span.title = raw || name;
    span.textContent = ' · ' + name + (software ? '（软件渲染·请双击“启动校园.cmd”）' : (tier === 'balanced' ? '（流畅档）' : ''));
    hint.appendChild(span);
  }
})();

const scene = new THREE.Scene();
scene.fog = _campusOriginalMode ? new THREE.Fog(0xd7e5f0, 300, 900) : new THREE.Fog(0xd5e3ee, 360, 1120);

let firstPerson = null;
const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.5, 3000);

/* ---------- 视角控制 ---------- */
const view = {
  target: new THREE.Vector3(-18, 4, -78),
  radius: 135,
  theta: 1.10,
  phi: 1.46,roll:0
};
function applyCamera() {
  const sp = Math.sin(view.phi);
  camera.position.set(
    view.target.x + view.radius * sp * Math.cos(view.theta),
    view.target.y + view.radius * Math.cos(view.phi),
    view.target.z + view.radius * sp * Math.sin(view.theta)
  );
  const minEye=typeof belowSportsDeck==='function'&&window.campusTerrainReady&&belowSportsDeck(camera.position.x,camera.position.z)
    ? CAMPUS_PLAN.street.y+1.25 : 1.25;
  if (camera.position.y < minEye) {
    camera.position.y = minEye;
    view.phi = Math.acos(Math.max(-1, Math.min(1, (minEye - view.target.y) / view.radius)));
  }
  // 俯视全校时镜头高出楼顶很多，扩大近裁剪距离以分开仅相差数厘米的场线和面层。
  // 靠近廊道时仍使用短近裁剪距离，第一人称由控制器单独设定。
  const near=Math.min(6,Math.max(.16,(camera.position.y-58)*.04));
  if(Math.abs(camera.near-near)>1e-6){camera.near=near;camera.updateProjectionMatrix();}
  camera.lookAt(view.target);
  if(view.roll)camera.rotateZ(THREE.MathUtils.degToRad(view.roll));
}

let dirty = true;
function setView(px, py, pz, tx, ty, tz, roll=0) {
  view.roll=roll;view.home=false;
  if(firstPerson && firstPerson.active) firstPerson.leave(false);
  view.target.set(tx, ty, tz);
  const dx = px - tx, dy = py - ty, dz = pz - tz;
  view.radius = Math.sqrt(dx * dx + dy * dy + dz * dz);
  view.phi = Math.acos(Math.max(-1, Math.min(1, dy / view.radius)));
  view.theta = Math.atan2(dz, dx);
  applyCamera();
  dirty = true;
}
setView(-258,224,-85,0,0,14);

const el = renderer.domElement;
if(campusTouchDevice)document.body.classList.add('phone');
el.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  if(firstPerson?.active)firstPerson.leave();
  if(window.campusDisplayError)window.campusDisplayError('图形上下文中断。请关闭其他大型页面，再点下方按钮重新载入校园。');
});
let dragMode = 0, lastX = 0, lastY = 0;
const orbitTouches=new Map();
function twoFingerPose(fingers){
  if(fingers.size!==2)return null;
  const [a,b]=fingers.values();
  return {clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2,distance:Math.max(5,Math.hypot(b.x-a.x,b.y-a.y))};
}
function shiftOrbit(dx,dy){
  const s=view.radius*.0016;
  camera.matrixWorld.extractBasis(_right,_up,_back);
  _fwd.set(-Math.cos(view.theta),0,-Math.sin(view.theta));
  view.target.addScaledVector(_right,-dx*s);view.target.addScaledVector(_fwd,dy*s);
  view.target.y=Math.max(CAMPUS_PLAN.street.y,Math.min(36,view.target.y));
}
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _back = new THREE.Vector3();
const _fwd = new THREE.Vector3();

el.addEventListener('contextmenu', e => e.preventDefault());
el.addEventListener('pointerdown', e => {
  if(firstPerson && firstPerson.active)return;
  if (e.button === 0 || e.button === 2) {
    if(e.pointerType==='touch'){
      if(orbitTouches.size>=2)return;
      orbitTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    }
    dragMode = e.button === 0 ? 1 : 2;
    lastX = e.clientX;
    lastY = e.clientY;
    el.setPointerCapture(e.pointerId);
  }
});
el.addEventListener('pointermove', e => {
  if(firstPerson && firstPerson.active)return;
  if (!dragMode) return;
  view.home=false;
  if(e.pointerType==='touch'){
    if(!orbitTouches.has(e.pointerId))return;
    const before=twoFingerPose(orbitTouches);
    orbitTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const after=twoFingerPose(orbitTouches);
    if(before&&after){
      view.radius=THREE.MathUtils.clamp(view.radius*before.distance/after.distance,.75,940);
      shiftOrbit(after.clientX-before.clientX,after.clientY-before.clientY);
      applyCamera();dirty=true;return;
    }
  }
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  if (dragMode === 1) {
    view.theta -= dx * 0.005;
    view.phi = Math.max(0.10, Math.min(1.82, view.phi - dy * 0.005));
  } else {
    shiftOrbit(dx,dy);
  }
  applyCamera();
  dirty = true;
});
function endDrag(e) {
  if (dragMode && e && e.pointerId !== undefined) {
    try { el.releasePointerCapture(e.pointerId); } catch (err) {}
  }
  if(e?.pointerType==='touch'){
    orbitTouches.delete(e.pointerId);
    const touch=orbitTouches.values().next().value;
    if(touch){lastX=touch.x;lastY=touch.y;return;}
  }else orbitTouches.clear();
  dragMode = 0;
}
el.addEventListener('pointerup', endDrag);
el.addEventListener('pointercancel', endDrag);
el.addEventListener('lostpointercapture', e=>{
  if(orbitTouches.has(e.pointerId))endDrag(e);
});
window.addEventListener('blur',()=>endDrag());
window.addEventListener('pagehide',()=>endDrag());
el.addEventListener('wheel', e => {
  e.preventDefault();
  if(firstPerson && firstPerson.active)return;
  view.home=false;
  view.radius = Math.max(.75, Math.min(940, view.radius * Math.exp(e.deltaY * 0.0011)));
  applyCamera();
  dirty = true;
}, { passive: false });

window.addEventListener('resize', () => {
  endDrag();
  if(!window.innerWidth||!window.innerHeight)return;
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
  if(campusTouchDevice&&view.home&&!firstPerson?.active&&typeof campusHome==='function')campusHome();
  dirty = true;
});

/* ---------- 光照 ---------- */
scene.add(new THREE.HemisphereLight(0xdcebff, 0x6e6a58, 0.86));
const sun = new THREE.DirectionalLight(0xfff1d7, 1.02);
sun.position.set(160, 280, 200);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -195;
sun.shadow.camera.right = 195;
sun.shadow.camera.top = 195;
sun.shadow.camera.bottom = -195;
sun.shadow.camera.near = 25;
sun.shadow.camera.far = 720;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.06;
sun.target.position.set(0, 0, 0);
scene.add(sun.target);
scene.add(sun);
const fill = new THREE.DirectionalLight(0xc9dcff, 0.20);
fill.position.set(-180, 140, -160);
scene.add(fill);

/* ---------- 天空 ---------- */
{
  const skyGeo = new THREE.SphereGeometry(1200, 32, 18);
  const skyMat = (_campusOriginalMode || window.__campusPerfTier === 'fast') ? new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color(0x4f8ecb) },
      bottom: { value: new THREE.Color(0xe4f0f7) }
    },
    vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vPos; void main(){ float h = normalize(vPos).y; float t = smoothstep(-0.02, 0.62, h); gl_FragColor = vec4(mix(bottom, top, t), 1.0); }'
  }) : new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      zenith: { value: new THREE.Color(0x3b79be) },
      midSky: { value: new THREE.Color(0x7ab0e0) },
      horizon: { value: new THREE.Color(0xdce8f2) },
      sunDir: { value: new THREE.Vector3(160, 280, 200).normalize() }
    },
    vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform vec3 zenith; uniform vec3 midSky; uniform vec3 horizon; uniform vec3 sunDir; varying vec3 vPos;',
      'float shash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }',
      'float snoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(shash(i), shash(i + vec2(1.0, 0.0)), u.x), mix(shash(i + vec2(0.0, 1.0)), shash(i + vec2(1.0, 1.0)), u.x), u.y); }',
      'float fbm(vec2 p){ float v = 0.0, a = 0.52; mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);',
      '  for(int i = 0; i < 5; i++){ v += a * snoise(p); p = rot * p * 2.03 + vec2(17.1, 31.4); a *= 0.5; } return v; }',
      'void main(){',
      '  vec3 dir = normalize(vPos); float h = dir.y;',
      '  vec3 col = mix(horizon, midSky, smoothstep(-0.02, 0.26, h));',
      '  col = mix(col, zenith, smoothstep(0.20, 0.78, h));',
      '  float sunAmt = max(dot(dir, sunDir), 0.0);',
      '  col += vec3(0.18, 0.15, 0.10) * pow(sunAmt, 8.0) * smoothstep(-0.05, 0.35, h);',
      '  if (h > 0.015) {',
      '    vec2 uv = dir.xz / (h + 0.16) * 1.35 + vec2(3.4, -1.8);',
      '    float n1 = fbm(uv); float n2 = fbm(uv * 2.3 + vec2(8.2, 4.7));',
      '    float density = smoothstep(0.50, 0.78, n1 * 0.76 + n2 * 0.24) * smoothstep(0.02, 0.16, h) * (1.0 - smoothstep(0.68, 0.95, h));',
      '    float lit = smoothstep(0.46, 0.82, fbm(uv + sunDir.xz * 0.18));',
      '    vec3 cloudCol = mix(vec3(0.74, 0.80, 0.86), vec3(0.98, 0.98, 0.96), 0.35 + 0.65 * lit);',
      '    col = mix(col, cloudCol, density * 0.78);',
      '  }',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));
}

/* ---------- 纹理工具 ---------- */
const maxAniso = renderer.capabilities.getMaxAnisotropy();
// 只有不依赖全局随机数、时钟或可变对象的画布允许按原函数重绘。
// r147 在纹理首次上传或需要重新上传时读取 Source.data。调用者拿到的永远是原尺寸画布。
// 不把画布写成低分辨率占位图，亦不改三维导出器需要的同步图像。
const campusRenderCache=typeof window.campusStartupStage==='function'&&!/[?&]cache=full(?:&|$)/.test(location.search);
const proceduralMaps={recipes:0,pixels:0,draws:0,uploads:0,held:0,peak:0,sampleBytes:0};
// 旧版 WebGL 需要提前选择采样方式，记录尺寸可避免为了查询宽高而绘制全部画布。
const legacyMapSizes=renderer.capabilities.isWebGL2===false?new WeakMap():null;
function textureCanvas(w,h,draw){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  draw(cv.getContext('2d',{willReadFrequently:true}),w,h);
  return cv;
}
function makeRecipe(w,h,draw,repeat){
  if(!campusRenderCache)return makeTex(w,h,draw,repeat);
  const tex=canvasSettings(new THREE.CanvasTexture(null),repeat);
  let current=null,custom=false;
  const meta=proceduralMaps;meta.recipes++;meta.pixels+=w*h;
  const release=()=>{
    if(current&&!custom){current=null;meta.held-=w*h;}
  };
  const source=tex.source;
  if(legacyMapSizes)legacyMapSizes.set(source,{width:w,height:h});
  Object.defineProperty(source,'data',{
    configurable:true,enumerable:true,
    get(){
      if(!current&&!custom){
        current=textureCanvas(w,h,draw);
        meta.draws++;meta.held+=w*h;meta.peak=Math.max(meta.peak,meta.held);
        // 非渲染读取（例如导出或复查像素）也不永久持有画布。
        queueMicrotask(release);
      }
      return current;
    },
    set(image){release();custom=true;current=image;}
  });
  tex.onUpdate=()=>{release();meta.uploads++;};
  return tex;
}
function makeTex(w,h,draw,repeat) {
  return canvasSettings(new THREE.CanvasTexture(textureCanvas(w,h,draw)),repeat);
}
function canvasSettings(t,repeat){
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = Math.min(8, maxAniso);
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}
function speckleBins(n) {
  const bins = [[], [], [], [], [], [], [], []];
  for (let i = 0; i < n; i++) {
    const r0 = Math.random();
    const s = 1 + Math.random() * 2.2;
    const x = Math.random();
    const y = Math.random();
    bins[Math.min(7, (r0 * 8) | 0)].push(x, y, s);
  }
  return bins;
}
// 先按原顺序取样，稍后重绘不再消耗全局随机数。每个点的坐标和尺寸保留双精度。
function prepareSpeckle(n,alpha,light){
  if(!campusRenderCache)return (g,w,h)=>speckle(g,w,h,n,alpha,light);
  const samples=speckleBins(n).map(bin=>new Float64Array(bin));
  for(const bin of samples)proceduralMaps.sampleBytes+=bin.byteLength;
  return (g,w,h)=>speckle(g,w,h,n,alpha,light,samples);
}
function speckle(g, w, h, n, alpha, light, samples) {
  if (n <= 0 || alpha <= 0) return;
  const bins=samples||speckleBins(n);
  const prefix = light ? 'rgba(255,255,255,' : 'rgba(0,0,0,';
  for (let b = 0; b < 8; b++) {
    const pts = bins[b];
    if (!pts.length) continue;
    g.fillStyle = prefix + (((b + 0.5) / 8) * alpha).toFixed(4) + ')';
    g.beginPath();
    for (let j = 0; j < pts.length; j += 3) g.rect(pts[j]*w, pts[j + 1]*h, pts[j + 2], pts[j + 2]);
    g.fill();
  }
}
function starPath(g, cx, cy, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.382 : r;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
  g.fill();
}
