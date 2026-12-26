/* node tools/check-texture-lifetime.cjs 项目目录 报告.json [webgl1]
 * 同版手机入口。固定随机序列，比较原常驻画布和按需生成画布，检验读回、重绘及强制重新上传。
 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),legacy=process.argv.includes('webgl1');
const sha=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const report={app:sha(),legacy,errors:[],runs:[],complete:false};
async function sample({cached}){
  const counters=()=>({...proceduralMaps}),initial=counters(),gl=renderer.getContext();
  const hex=async arr=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',arr)),n=>n.toString(16).padStart(2,'0')).join('');
  const maps=new Map(),rows=[],recipes=[];
  scene.traverse(o=>{
    if(!o.material||o.userData.renderBatch)return;
    for(const m of [].concat(o.material))for(const t of Object.values(m))
      if(t?.isTexture&&t.source&&!maps.has(t.source))maps.set(t.source,t);
  });
  const pixels=async im=>{
    const c=im.getContext('2d',{willReadFrequently:true}),stripe=[];
    for(let y=0;y<im.height;y+=192){
      const data=c.getImageData(0,y,im.width,Math.min(192,im.height-y)).data;
      stripe.push(await hex(data));
    }
    return hex(new TextEncoder().encode(stripe.join('')));
  };
  let idx=0,bytes=0,replayed=0;
  for(const [source,t] of maps){
    const recipe=!!Object.getOwnPropertyDescriptor(source,'data')?.get;
    let im=t.image;
    if(!(im instanceof HTMLCanvasElement))continue;
    const row={id:idx++,w:im.width,h:im.height,sha:await pixels(im)};
    rows.push(row);
    if(recipe){
      if(!cached||proceduralMaps.held!==0)throw Error('画布未释放 '+row.id);
      recipes.push(row.id);bytes+=row.w*row.h*4;
      const next=t.image;
      if(next===im||next.width!==row.w||next.height!==row.h||await pixels(next)!==row.sha)
        throw Error('重绘数据改变 '+row.id);
      if(proceduralMaps.held)throw Error('重复读回未释放 '+row.id);
      replayed++;
    }
    im=null;
  }
  const read=counters();
  let reuploads=0;
  if(cached){
    for(const [src,t] of maps){
      if(!Object.getOwnPropertyDescriptor(src,'data')?.get)continue;
      const old=proceduralMaps.draws;
      t.needsUpdate=true;renderer.initTexture(t);
      if(proceduralMaps.draws!==old+1||gl.getError()!==gl.NO_ERROR)throw Error('纹理未上传 '+t.name);
      await Promise.resolve();
      if(proceduralMaps.held)throw Error('上传后仍持有原图 '+t.name);
      reuploads++;
    }
  }
  const uploaded=counters();
  sceneOptimization.update();
  for(let i=0;i<4;i++)campusDisplay?campusDisplay.draw():renderer.render(scene,camera);
  await Promise.resolve();
  return {tier:__campusPerfTier,gl2:renderer.capabilities.isWebGL2,gpu:__campusGpu.raw,rows,recipes,bytes,replayed,reuploads,
    cached:campusRenderCache,initial,read,uploaded,final:counters(),gl:gl.getError(),rev:document.getElementById('campusSource').dataset.sceneRev};
}
async function run(browser,cached){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  page.setDefaultTimeout(180000);
  page.on('request',r=>{if(/^https?:/i.test(r.url()))report.errors.push('外部网络请求');});
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,256));});
  try{
    await page.addInitScript(legacy=>{
      let seed=341219;
      Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      if(legacy){
        const orig=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:orig.call(this,k,...args);};
      }
    },legacy);
    await page.goto(pathToFileURL(path.join(root,'手机漫游.html')).href+'?perf=balanced'+(cached?'':'&cache=full'));
    await guard(page);
    await page.waitForFunction(()=>document.getElementById('campusLoading')?.hidden&&typeof campusDisplay!=='undefined'&&
      (typeof campusFilmTextures==='undefined'||campusFilmTextures.every(t=>t.userData.decoded)));
    await page.evaluate(async()=>document.fonts.ready);
    const row=await page.evaluate(sample,{cached});report.runs.push(row);
    assert.equal(row.gl2,!legacy);assert.equal(row.rev,report.app.slice(0,16));assert.equal(row.cached,cached);
    assert.equal(row.tier,'balanced');assert.equal(row.gl,0);
    assert.equal(row.initial.held,0);assert.equal(row.final.held,0);
    assert.equal(row.final.draws,row.uploaded.draws,'静止画面重复生成贴图');
    assert.equal(row.recipes.length,row.reuploads);assert.equal(row.reuploads,row.replayed);
    if(cached)assert(row.bytes>0);else assert.equal(row.bytes,0);
    console.log(JSON.stringify({cached,canvas:row.rows.length,maps:row.recipes.length,bytes:row.bytes,final:row.final}));
  }finally{await page.close();}
}
(async()=>{
  const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
  try{
    report.browser=browser.version();
    await run(browser,false);await run(browser,true);
    const [a,b]=report.runs;
    assert.deepEqual(a.rows,b.rows);assert.equal(a.gpu,b.gpu);assert(!report.errors.length);
    assert.equal(report.app,sha());report.complete=true;
  }finally{
    await browser.close();
    if(process.argv[3]&&!process.argv[3].startsWith('--'))fs.writeFileSync(process.argv[3],JSON.stringify(report,null,1)+'\n');
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
