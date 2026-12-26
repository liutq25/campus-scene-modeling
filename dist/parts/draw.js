'use strict';

// ---------- src/core/start.js ----------
/* ---------- 阴影标记：静态场景只计算一次 ---------- */
scene.traverse(o => {
  if (!o.isMesh) return;
  const m = o.material;
  const mats = Array.isArray(m) ? m : (m ? [m] : []);
  if (!mats.length || mats.some(x => x.isShaderMaterial || x.transparent || x.opacity < 1)) {
    o.castShadow = false;
    o.receiveShadow = false;
    return;
  }
  const g = o.geometry && o.geometry.type;
  const flat = g === 'PlaneGeometry' || g === 'ShapeGeometry' || g === 'CircleGeometry' || g === 'RingGeometry';
  o.receiveShadow = true;
  o.castShadow = !o.userData.noCastShadow && !flat && g !== 'SphereGeometry';
});
renderer.shadowMap.needsUpdate = true;
const sceneOptimization=optimizeStaticScene();
const campusDisplay=campusRenderCache?prepareDisplayCache():null;
window.campusPerformance=sceneOptimization.stats;
if(legacyMapSizes)window.campusPerformance.webgl1=prepareWebGL1Maps(scene);
if(campusDisplay){
  window.campusPerformance.display=campusDisplay.stats;
  window.campusPerformance.procedural=proceduralMaps;
  if(campusTouchDevice)window.campusPerformance.handheld=campusDisplay.stats;
}

/* Windows 版 WebKit 在 WebGL 画布重设像素尺寸后，合成层可能变为透明。
 * 保留原渲染器和输入目标。只在该平台重设大小后，于主相机绘制完毕时
 * 同步复制到等尺寸的显示层，避开清空的后缓冲区。其它平台不分配副本。
 */
const presentResizedView=(()=>{
  const nav=typeof navigator!=='undefined'?navigator:null;
  if(!nav||!/^Win/i.test(nav.platform)||!/AppleWebKit\//.test(nav.userAgent)||
     /Chrom(e|ium)\/|Edg\/|OPR\//.test(nav.userAgent)||typeof MutationObserver!=='function')return null;
  const source=renderer.domElement;
  let ctx=null;
  const observer=new MutationObserver(()=>{
    observer.disconnect();
    const copy=document.createElement('canvas');
    ctx=copy.getContext('2d',{alpha:false});
    if(!ctx)return;
    copy.setAttribute('aria-hidden','true');
    copy.style.cssText='position:absolute;top:0;left:0;pointer-events:none;z-index:1';
    source.after(copy);dirty=true;
  });
  observer.observe(source,{attributes:true,attributeFilter:['width','height']});
  return ()=>{
    if(!ctx||!source.width||!source.height)return;
    const dest=ctx.canvas;
    if(dest.width!==source.width)dest.width=source.width;
    if(dest.height!==source.height)dest.height=source.height;
    dest.style.width=source.style.width;dest.style.height=source.style.height;
    ctx.drawImage(source,0,0);
  };
})();

/* ---------- 渲染循环：按需重绘 ---------- */
let campusFirstFrame=true,lastWaterTick=-Infinity;
function loop(time) {
  if(campusDisplay&&document.hidden){requestAnimationFrame(loop);return;}
  if(firstPerson && firstPerson.active) firstPerson.tick(time);
  // 没有输入时，湖边水波不必独占手机的高刷新率。镜头移动仍按每帧更新。
  const lakeLive=campusWaterReflection&&(!campusTouchDevice||dirty||time-lastWaterTick>=1000/30)&&campusWaterReflection.animateNear(camera);
  if(lakeLive&&Number.isFinite(time))lastWaterTick=time;
  if(lakeLive){campusWaterReflection.tick(Number.isFinite(time)?time*0.001:0);}
  if (dirty||lakeLive) {
    const cameraChanged=dirty;
    dirty = false;
    sceneOptimization.update();
    if(campusWaterReflection)campusWaterReflection.update(camera,cameraChanged);
    if(campusDisplay)campusDisplay.draw();else renderer.render(scene, camera);
    if(presentResizedView)presentResizedView();
    if(campusFirstFrame){campusFirstFrame=false;if(typeof window.campusStartupDone==='function')window.campusStartupDone();}
  }
  requestAnimationFrame(loop);
}
if(typeof window.campusStartupStage==='function'){
  window.campusStartupStage('建筑已就绪，正在准备光影与水面，首次打开请稍候。');
  requestAnimationFrame(()=>setTimeout(loop,0));
}else loop();
