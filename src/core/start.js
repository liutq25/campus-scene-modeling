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
window.campusPerformance=sceneOptimization.stats;

/* ---------- 渲染循环：按需重绘 ---------- */
let campusFirstFrame=true;
function loop(time) {
  if(firstPerson && firstPerson.active) firstPerson.tick(time);
  const lakeLive=campusWaterReflection&&campusWaterReflection.animateNear(camera);
  if(lakeLive){campusWaterReflection.tick(Number.isFinite(time)?time*0.001:0);}
  if (dirty||lakeLive) {
    const cameraChanged=dirty;
    dirty = false;
    sceneOptimization.update();
    if(campusWaterReflection)campusWaterReflection.update(camera,cameraChanged);
    renderer.render(scene, camera);
    if(campusFirstFrame){campusFirstFrame=false;if(typeof window.campusStartupDone==='function')window.campusStartupDone();}
  }
  requestAnimationFrame(loop);
}
if(typeof window.campusStartupStage==='function'){
  window.campusStartupStage('建筑已就绪，正在准备光影与水面，首次打开请稍候。');
  requestAnimationFrame(()=>setTimeout(loop,0));
}else loop();
