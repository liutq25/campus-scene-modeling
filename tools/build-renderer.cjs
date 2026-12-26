/* 构建浏览器使用的 Three.js r147 副本。保留 vendor 中未修改的上游文件以及 MIT 声明。
 * 只对已核对过的 r147 结构插入两处逻辑。其它版本直接使用原引擎。
 * 第一次主相机绘制时，发出可见程序的链接请求，然后执行原有的链接诊断。
 * r147 获取 uniforms 会等驱动返回，所以不能在预备阶段调用 renderer.compile。
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const original='3ae9ef77a1e981f9399345b9d6fa49de75146c203bf62317bfdc680e9d938733';
const file='dist/three-campus.js';

// 此函数嵌入 WebGLRenderer 的作用域。对应 r147 的 f 是 renderer，rt 是
// WebGLPrograms，d 是当前 WebGLRenderState。原有的材质属性、uniform、
// 相机、绘制顺序和渲染列表均不改动。预借的程序只持有到本轮 render 结束。
function prepareCampusView(scene,camera,lists){
  const plan=f.campusFirstView;
  if(!plan||scene!==plan.scene||camera!==plan.camera)return;
  f.campusFirstView=null;
  if(scene.overrideMaterial||lists[1].length)return;
  // 环境光探针在第一次 PBR 绘制中生成。让原渲染器先完成该次提交，
  // 避免将嵌套的离屏绘制挪到天空或场地线的前面。
  if(scene.environment){
    const first=lists[0].findIndex(({object,material})=>
      object.layers.test(camera.layers)&&material.isMeshStandardMaterial&&!material.envMap);
    if(first<0)return;
    Nt(lists[0].slice(0,first+1),scene,camera);
    lists[0]=lists[0].slice(first+1);
  }
  const pending=[],programs=new Map(),seen=new Set();
  const release=()=>{
    for(const program of programs.values())rt.releaseProgram(program);
    programs.clear();
  };
  function schedule(material,object){
    const options=rt.getParameters(material,d.state.lights.state,d.state.shadowsArray,scene,object);
    const key=rt.getProgramCacheKey(options);
    if(programs.has(key))return;
    options.uniforms=rt.getUniforms(material);
    material.onBuild(object,options,f);
    material.onBeforeCompile(options,f);
    options.campusChecks=pending;
    programs.set(key,rt.acquireProgram(options,key));
  }
  try{
    try{
      for(const items of lists)for(const {material,object} of items){
        if(!object.layers.test(camera.layers)||!plan.accepts(material,object))continue;
        const id=material.id*4+Number(!!object.isInstancedMesh)+2*Number(!!object.instanceColor);
        if(seen.has(id))continue;
        seen.add(id);
        if(material.transparent&&material.side===2){
          // 透明双面沿用 r147 的背面、正面两次提交。临时视图与原材质分离。
          const face=Object.create(material);
          face.side=1;schedule(face,object);
          face.side=0;schedule(face,object);
        }else schedule(material,object);
      }
      plan.stats.materials=seen.size;
      plan.stats.variants=programs.size;
      plan.stats.queued=pending.length;
    }finally{
      for(const check of pending)check();
      plan.stats.checked=pending.length;
    }
    return {release,rest:lists[0]};
  }catch(error){
    release();
    throw error;
  }
}

function assemble(input){
 const source=input.replace(/\r\n/g,'\n');
 if(crypto.createHash('sha256').update(source).digest('hex')!==original)return source;
 let out=source;
 const change=(from,to)=>{
   if(out.split(from).length!==2)throw Error('r147 构建位置不匹配');
   out=out.replace(from,()=>to);
 };
 // 先链接，后执行同一段检查和释放。普通程序仍在原处同步执行。
 change('if(a.attachShader(x,S),','a.attachShader(x,S),');
 change('a.linkProgram(x),t.debug.checkShaderErrors){','a.linkProgram(x);\nconst finishCampusLink=()=>{try{if(t.debug.checkShaderErrors){');
 change('let T,A;return a.deleteShader(S),a.deleteShader(w),this.getUniforms=',[
   '}finally{a.deleteShader(S);a.deleteShader(w)}};',
   'if(i.campusChecks)i.campusChecks.push(finishCampusLink);else finishCampusLink();',
   'let T,A;return this.getUniforms='].join('\n'));
 // 列表由引擎正常可见性检查生成。只在指定的首次场景和相机启用一次。
 const head='function Dt(t,e,i,n){const r=t.opaque,a=t.transmissive,o=t.transparent;';
 change(head+'d.setupLightsView(i),','\n'+prepareCampusView.toString().replace(/\r\n/g,'\n')+'\n'+head+
    'd.setupLightsView(i);const campusBatch=!n&&f.campusFirstView&&prepareCampusView(e,i,[r,a,o]);try{');
 change('r.length>0&&Nt(r,e,i),a.length>0&&Nt(a,e,i)','r.length>0&&Nt(campusBatch?campusBatch.rest:r,e,i),a.length>0&&Nt(a,e,i)');
 change('Z.setPolygonOffset(!1)}function Nt(t,e,i){','Z.setPolygonOffset(!1)}finally{if(campusBatch)campusBatch.release()}}function Nt(t,e,i){');
 new vm.Script(out,{filename:file});
 return out.trimEnd()+'\n';
}
function buildRenderer(root,write){
 const base=fs.readFileSync(path.join(root,'vendor/three-r147.min.js'),'utf8');
 const prepared=assemble(base);
 if(!prepared.includes('function prepareCampusView('))console.warn('保留当前版本的 Three.js，已跳过校园预链接。');
 write(path.join(root,file),prepared);
 return file;
}
module.exports={file,assemble,buildRenderer};
