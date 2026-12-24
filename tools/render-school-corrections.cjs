/* 校园实景复查。只读已构建入口，不改场景或相机清单，不启动服务器。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {guard}=require('./walk-senior-main.cjs');
const digest=x=>createHash('sha256').update(fs.readFileSync(x)).digest('hex');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const base=path.resolve(__dirname,'..');
const entry='校园运动场场景还原.html';
async function loadPage(browser,folder,url,fn){
 const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1}),errors=[],warn=[];
 try{
  page.setDefaultTimeout(130000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',v=>{if(v.type()==='error')errors.push(v.text().slice(0,180));if(v.type()==='warning'&&/THREE|Shader/i.test(v.text()))warn.push(v.text().slice(0,132))});
  page.on('request',r=>{if(!/^(file|blob|data):|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(r.url()))errors.push('外部请求')});
  await page.addInitScript(()=>{let seed=341219;Math.random=()=>{seed=(Math.imul(48271,seed)+1)>>>0;return seed/4294967296;};});
  if(url)assert(/^http:\/\/(?:127\.0\.0\.1|localhost):[0-9]{2,5}\//.test(url),'仅验证当前本机的校园入口');
  const scripts=[];
  page.on('response',r=>{if(/\/dist\/(?:campus|parts\/[a-z-]+)\.js$/.test(new URL(r.url()).pathname))scripts.push(r)});
  await page.goto(url||pathToFileURL(path.join(folder,entry)).href+'?perf=high');
  await guard(page);
  await page.waitForFunction(()=>typeof firstPerson!=='undefined'&&firstPerson?.starts&&(!document.getElementById('campusLoading')||document.getElementById('campusLoading').hidden)&&
    (typeof campusFilmTextures==='undefined'||campusFilmTextures.every(t=>t.userData.decoded)));
  await page.evaluate(async()=>{await document.fonts.ready;});
  const active=await page.evaluate(()=>({
    rev:document.getElementById('campusSource')?.getAttribute('data-scene-rev'),
    loaded:Array.from(document.scripts).filter(s=>s.src&&s.type!=='application/x-campus-source').map(s=>s.getAttribute('src')),
    models:performance.getEntriesByType('resource').filter(s=>/\.glb(?:$|[?#])/i.test(s.name)).length
  }));
  const expected=digest(path.join(folder,'dist/campus.js'));
  if(active.rev){
    assert.equal(active.rev,expected.slice(0,16));
    assert.equal(active.models,0);
    if(active.loaded.some(x=>x.startsWith('dist/parts/'))){
      // 核对浏览器实际取到的字节，按编译顺序复原合并脚本。未点开的工具只读磁盘。
      const catalog=read(path.join(folder,'dist/parts/manifest.json'));
      assert.equal(catalog.app,expected);
      const seen=new Set(),parts=new Map(catalog.files.map(f=>[f.file,f]));
      const sources=new Map();
      for(const r of scripts){
        const u=new URL(r.url()),name=u.pathname.slice(u.pathname.lastIndexOf('/dist/')+1),rec=parts.get(name);
        assert(rec&&!seen.has(name),name);seen.add(name);
        assert.equal(u.searchParams.get('rev'),rec.sha256.slice(0,16));
        const b=await r.body();assert.equal(createHash('sha256').update(b).digest('hex'),rec.sha256);
        sources.set(name,b.toString('utf8'));
      }
      const startup=catalog.files.filter(f=>!f.defer);
      assert.deepEqual([...seen].filter(k=>!parts.get(k).defer),startup.map(f=>f.file));
      active.parts=[...seen];
      const source=catalog.files.map(f=>{
        const b=sources.get(f.file)||fs.readFileSync(path.join(folder,f.file),'utf8');
        assert(b.startsWith(f.prefix));assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256);
        return b.slice(f.prefix.length);
      }).join('')+'//# sourceMappingURL=campus.js.map\n';
      active.sha256=createHash('sha256').update(source).digest('hex');
    }else{
      assert.deepEqual(active.loaded.filter(s=>s.includes('campus.js')),['dist/campus.js?rev='+active.rev]);
      assert.equal(scripts.length,1,'脚本请求次数异常');
      active.sha256=createHash('sha256').update(await scripts[0].body()).digest('hex');
    }
    assert.equal(active.sha256,expected,'页面与磁盘不一致');
    active.cache=scripts[0].headers()['cache-control']||null;
  }
  await fn(page,warn,active);await guard(page);assert.deepEqual(errors,[]);
 }finally{await page.close()}
}
function photo(v){
 const {id,eye,look,fov,roll=0,size=[896,504],crop,near=.045,local,pick}=v;
 const place=p=>local?seniorWorldPoint(...p):new THREE.Vector3(...p);
 const [w,h]=size;
 camera.up.set(0,1,0);camera.position.copy(place(eye));camera.lookAt(place(look));if(roll)camera.rotateZ(THREE.MathUtils.degToRad(roll));
 camera.near=near;camera.far=3000;camera.fov=fov;camera.aspect=w/h;
 renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 if(typeof sceneOptimization!=='undefined')sceneOptimization.update();
 if(typeof campusWaterReflection!=='undefined'&&campusWaterReflection){campusWaterReflection.tick(0);campusWaterReflection.update(camera,true)}
 renderer.render(scene,camera);
 if(typeof dirty!=='undefined')dirty=false;
 const vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 let cv=renderer.domElement;
 if(crop){
   const [u,t,x,y]=crop;const cut=document.createElement('canvas');cut.width=x;cut.height=y;
   cut.getContext('2d').drawImage(cv,u,t,x,y,0,0,x,y);cv=cut;
 }
 const hits=[];
 if(pick?.length)for(const [u,t] of pick){
   const ray=new THREE.Raycaster();
   ray.setFromCamera(new THREE.Vector2(2*(u+(crop?.[0]||0))/w-1,1-2*(t+(crop?.[1]||0))/h),camera);
   const cos=ray.ray.direction.dot(camera.getWorldDirection(new THREE.Vector3()));
   ray.near=camera.near/cos;ray.far=camera.far/cos;
   const things=ray.intersectObject(scene,true).filter(h=>{
     for(let p=h.object;p;p=p.parent)if(!p.visible)return false;
     const m=Array.isArray(h.object.material)?h.object.material[h.face?.materialIndex]:h.object.material;
     return m?.visible!==false&&m?.opacity!==0;
   });
   hits.push(things.slice(0,7).map(h=>[h.object.userData.parts?.[h.instanceId]?.name||h.object.name,h.object.parent?.name,h.point.toArray().map(x=>+x.toFixed(3))]));
 }
 return {id,eye:camera.position.toArray(),target:place(look).toArray(),fov,roll,near,aspect:w/h,size,crop:crop||null,matrix:vp.toArray(),hits,gl:renderer.getContext().getError(),pixels:cv.toDataURL('image/png').slice(22)};
}
async function run(folder,manifest,dest,url){
 assert(!fs.existsSync(dest)||!fs.readdirSync(dest).length,'指定新的输出目录，保留既有截图');
 const source=path.join(folder,'dist/campus.js'),inputs=read(manifest);
 assert(Array.isArray(inputs)&&inputs.length&&new Set(inputs.map(v=>v.id)).size===inputs.length,'机位名称重复或为空');
 for(const {id,size=[896,504],crop,fov,eye,look} of inputs){
   assert(/^[a-z0-9-]+$/.test(id)&&Array.isArray(size)&&size.length===2&&size.every(n=>Number.isInteger(n)&&n>0&&n<=8192),id+' / frame size');
   assert([eye,look].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite))&&fov>0&&fov<180,id+' / pose');
   if(crop){
     const [x,y,w,h]=crop;
     assert(crop.length===4&&crop.every(Number.isInteger)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=size[0]&&y+h<=size[1],id+' / crop');
   }
 }
 const record={app:digest(source),entry:digest(path.join(folder,entry)),cameras:digest(manifest),guard:true,rows:[]};
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  await loadPage(browser,folder,url,async(page,warn,active)=>{
   record.active=active;
   fs.mkdirSync(dest,{recursive:true});
   record.loaded=await page.evaluate(()=>[...document.scripts].map(s=>s.getAttribute('src')).filter(Boolean));
   for(const v of inputs){
    assert(/^[a-z0-9-]+$/.test(v.id));
    const {pixels,...info}=await page.evaluate(photo,v);assert.equal(info.gl,0);
    const loc=path.join(dest,v.id+'.png');fs.writeFileSync(loc,Buffer.from(pixels,'base64'),{flag:'wx'});
    record.rows.push({...info,sha256:digest(loc)});console.log(record.rows.length,info.id);
   }
   record.warnings=warn;
  });
 }finally{await browser.close()}
 assert.equal(record.app,digest(source));assert.equal(record.cameras,digest(manifest));
 fs.writeFileSync(path.join(dest,'views.json'),JSON.stringify(record,null,1)+'\n');
}
if(require.main===module)run(...process.argv.slice(2).map((f,i)=>i===3?f:path.resolve(f))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={photo,loadPage,run,digest,entry};
