/* 同一校区的桌面分片、离线退路、可选工具和手机共享。只在测试命令内部短暂绑定环回地址。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const http=require('node:http'),zlib=require('node:zlib'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||'.'),dest=path.resolve(process.argv[3]||'campus-review/mobile-campus');
const appFile='校园运动场场景还原.html',standalone='手机漫游.html',app=pathToFileURL(path.join(root,appFile)).href;
const read=p=>fs.readFileSync(path.join(root,p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const report={app:sha(read('dist/campus.js')),mobile:sha(read(standalone)),cases:[],errors:[],warnings:[]};
const modelOnly=read(appFile).toString().includes('data-model-only');
const save=()=>{fs.mkdirSync(dest,{recursive:true});fs.writeFileSync(path.join(dest,'loading.json'),JSON.stringify(report,null,1)+'\n')};
const mobile={isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2};
const ready=async p=>{
 await guard(p);await p.waitForFunction(()=>document.getElementById('campusLoading')?.hidden);await guard(p);
 assert.equal(await p.getAttribute('#campusSource','data-scene-rev'),report.app.slice(0,16));
};
async function check(browser,tag,opts,run){
 const p=await browser.newPage(opts||{});p.setDefaultTimeout(120000);
 const rec={tag,requests:[],warnings:[],errors:[]};report.cases.push(rec);
 p.on('request',r=>{
  const u=new URL(r.url());
  if(['data:','blob:'].includes(u.protocol))return;
  if(!['127.0.0.1',''].includes(u.hostname))report.errors.push('Unexpected network host');
  rec.requests.push(u.protocol==='file:'?decodeURIComponent(u.pathname).split('/').at(-1):'loopback');
 });
 p.on('console',m=>{if(['error','warning'].includes(m.type()))rec.warnings.push(m.text().slice(0,104))});
 p.on('pageerror',e=>rec.errors.push(e.message.slice(0,112)));
 try{
   await run(p,rec);
   if(!tag.startsWith('fallback')&&!tag.startsWith('unsupported')){
     report.errors.push(...rec.errors);report.warnings.push(...rec.warnings);
   }
   rec.passed=true;console.log(tag,rec.passed);
 }finally{save();await p.close()}
}
async function handset(browser){
 const mobileSite=require(path.join(root,'tools/phone-share.cjs'));
 const key=crypto.randomBytes(12).toString('base64url');
 const body=mobileSite.content();assert.equal(sha(body.bytes),report.mobile);
 const host='127.0.0.1',server=http.createServer(mobileSite.handler(body,key));
 await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,host,ok)});
 try{
   const url='http://'+host+':'+server.address().port+'/'+key;
   await check(browser,'loopback',mobile,async(p,q)=>{
     const r=await p.goto(url);assert.equal(r.status(),200);await ready(p);
     q.gzip=r.headers()['content-encoding'];q.transferred=+r.headers()['content-length'];q.raw=+body.bytes.length;
     assert.equal(q.gzip,'gzip');assert.equal(q.transferred,zlib.gzipSync(body.bytes,{level:6}).length);
     assert.equal(sha(await r.body()),report.mobile);assert.deepEqual(q.requests,['loopback']);
     await p.selectOption('#walkStart','junior-upper');await guard(p);await p.tap('#walkButton');
     await p.waitForFunction(()=>firstPerson.active&&document.body.classList.contains('touch-walk'));
     const session=await p.context().newCDPSession(p);const area=await p.locator('#walkPad').boundingBox();
     const move=async back=>{
      const x=area.x+area.width/2,y=area.y+area.height*(back?.9:.1);
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
      try{
       await p.waitForFunction(up=>{
          const pos=firstPerson.getBody().position.clone().applyMatrix4(juniorSite.matrix.clone().invert());
          return up?pos.z<-119:pos.z>-106;
       },back,{timeout:45000});
      }finally{await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
      const point=await p.evaluate(()=>{const b=firstPerson.getBody();return {local:b.position.clone().applyMatrix4(juniorSite.matrix.clone().invert()).toArray(),grounded:b.grounded,lock:!!document.pointerLockElement,gl:renderer.getContext().getError()}});
      assert(point.grounded&&!point.gl&&!point.lock&&Math.abs(point.local[1]-(back?6.2:3.4))<.001);return point.local;
     };
     q.deck=await move(false);
     await p.setViewportSize({width:844,height:390});await p.waitForFunction(()=>Math.abs(camera.aspect-innerWidth/innerHeight)<.001);
     Object.assign(area,await p.locator('#walkPad').boundingBox());q.return=await move(true);
     await guard(p);await p.tap('#walkButton');await p.waitForFunction(()=>!firstPerson.active);
     assert.deepEqual(q.requests,['loopback']);
   });
 }finally{await new Promise(ok=>server.close(ok));report.listenerClosed=!server.listening}
}
async function main(){
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  report.browser=browser.version();report.sceneOnly=modelOnly;
  const jobs=process.argv.slice(4);const needs=k=>!jobs.length||jobs.includes(k);
  if(needs('network'))await check(browser,'network-parts',mobile,async(p,q)=>{
    // 由浏览器路由模拟有延迟的 HTTP，不开放额外监听端口。检查并发下载和串行执行。
    const initial=JSON.parse(read('dist/parts/manifest.json')).files.filter(f=>!f.defer);
    const required=[appFile,'dist/styles.css',...(read(appFile).includes('dist/three-campus.js')?['dist/three-campus.js']:['vendor/three-r147.min.js']),...initial.map(f=>f.file)];
    const origin='http://127.0.0.1/';
    let pending=0;q.overlap=0;q.assets=[];q.delayMs=80;
    await p.route('**/*',async route=>{
      const url=route.request().url(),key=decodeURIComponent(new URL(url).pathname.slice(1));
      if(!url.startsWith(origin)||!required.includes(key))return route.abort();
      q.assets.push(key);
      const part=initial.find(f=>f.file===key);
      if(part){
        assert.equal(new URL(url).searchParams.get('rev'),part.sha256.slice(0,16));
        q.overlap=Math.max(q.overlap,++pending);
        await new Promise(ok=>setTimeout(ok,q.delayMs));pending--;
      }
      const type=key.endsWith('.js')?'text/javascript':key.endsWith('.css')?'text/css':'text/html';
      await route.fulfill({body:read(key),contentType:type+'; charset=utf-8',headers:{'Cache-Control':'no-cache'}});
    });
    await p.goto(origin+encodeURIComponent(appFile)+'?perf=balanced');
    await ready(p);
    q.order=await p.evaluate(()=>[...campusLoadingInfo.loaded]);
    assert.deepEqual(q.order,initial.map(f=>f.id));
    assert.deepEqual(q.assets.slice().sort(),required.slice().sort());
    assert(q.overlap>=2&&q.overlap<=3);
    assert.equal(await p.locator('link[rel="preload"][as="script"]').count(),0);
    assert.deepEqual(await p.evaluate(()=>campusLoadingInfo.tools),[]);
  });
  if(needs('tools'))await check(browser,'on-demand',{viewport:{width:1390,height:826}},async(p,q)=>{
   await p.goto(app+'?perf=balanced');await ready(p);
   q.initial=await p.evaluate(()=>({...campusLoadingInfo}));
   for(const id of ['film.js','photos.js','plan.js','campus.js'])assert(!q.requests.includes(id));
   assert.deepEqual(q.initial.tools,[]);
   if(modelOnly){
     assert(!await p.isVisible('#compareFilm')&&!await p.isVisible('#comparePhoto'));
   }else{
     const click=async id=>{if(!await p.isVisible('#'+id))await p.click('#moreViews');await p.click('#'+id)};
     await click('comparePhoto');await p.waitForFunction(()=>document.getElementById('referencePhoto').naturalWidth>0);
     q.photoSize=await p.evaluate(()=>document.getElementById('referencePhoto').naturalWidth);
     await p.click('#closeFilm');assert(!q.requests.includes('plan.js'));await click('comparePhoto');
     await p.waitForFunction(()=>!document.getElementById('filmReview').hidden);await p.click('#closeFilm');
     assert.equal(q.requests.filter(s=>s==='photos.js').length,1);
     assert(!q.requests.includes('film.js'));
     for(let n=0;n<2;n++){
       await click('compareFilm');
       await p.waitForFunction(()=>!document.getElementById('filmReview').hidden&&document.getElementById('referenceFilm').hasAttribute('src'));
       q.shots=await p.locator('#shotList option').count();assert.equal(q.shots,46);
       assert(await p.locator('#referenceFilm').evaluate(v=>v.paused&&v.muted&&v.getAttribute('src')==='vedio/1.mp4'));
       await p.click('#closeFilm');
     }
     assert.equal(q.requests.filter(s=>s==='film.js').length,1);
   }
   for(let i=0;i<2;i++){
    if(!await p.isVisible('#comparePlan'))await p.click('#moreViews');
    await p.click('#comparePlan');await p.waitForFunction(()=>document.getElementById('planReview').open);
    if(!modelOnly)await p.waitForFunction(()=>document.getElementById('opacityNote').innerText==='50%');
    else assert.equal(await p.locator('#satMix').isVisible(),false);
    await p.click('#closePlan');await p.waitForFunction(()=>!document.getElementById('planReview').open);
   }
   assert.equal(q.requests.filter(s=>s==='plan.js').length,1);
   q.used=await p.evaluate(()=>[...campusLoadingInfo.tools]);assert.deepEqual(q.used,modelOnly?['plan']:['photos','film','plan']);
  });
  if(needs('retry'))await check(browser,'fallback-tool-retry',mobile,async(p,q)=>{
    await p.route('**/dist/parts/plan.js*',route=>route.abort(),{times:1});
    await p.goto(app+'?perf=balanced');await ready(p);
    const plan=async()=>{
      if(!await p.isVisible('#comparePlan'))await p.tap('#moreViews');
      await p.tap('#comparePlan');
    };
    await plan();await p.waitForFunction(()=>!document.getElementById('campusNotice').hidden);
    assert.deepEqual(await p.evaluate(()=>campusLoadingInfo.tools),[]);
    await plan();await p.waitForFunction(()=>document.getElementById('planReview').open);
    assert.deepEqual(await p.evaluate(()=>campusLoadingInfo.tools),['plan']);
    q.attempts=q.requests.filter(s=>s==='plan.js').length;assert.equal(q.attempts,2);
    assert(!q.errors.length&&q.warnings.every(s=>s.includes('ERR_FAILED')||s.includes('Failed to load resource')));
    await p.tap('#closePlan');await guard(p);
  });
  if(needs('hint'))for(const size of [0,2048])await check(browser,'unsupported-'+size,mobile,async(p,q)=>{
    await p.addInitScript(size=>{
      // 只在首次打开时模拟设备限制，以便验证用户点按重试后的完整启动。
      if(sessionStorage.getItem('campusTestRetry'))return;
      if(!size){
        const context=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...a){return String(type).includes('webgl')?null:context.call(this,type,...a)};
      }else for(const api of [window.WebGLRenderingContext,window.WebGL2RenderingContext].filter(Boolean)){
        const param=api.prototype.getParameter;
        api.prototype.getParameter=function(key){return key===this.MAX_TEXTURE_SIZE?size:param.call(this,key)};
      }
    },size);
    await p.goto(pathToFileURL(path.join(root,standalone)).href);await guard(p);
    await p.waitForFunction(()=>document.getElementById('campusLoading').hasAttribute('data-error'));
    q.shown=await p.innerText('#campusLoadingText');assert(q.shown.includes(size?'4096':'WebGL'));
    assert(await p.isVisible('#retryCampus'));assert(!await p.evaluate(()=>!!document.pointerLockElement));
    assert(!await p.isVisible('.campusLoadingTrack'));
    fs.mkdirSync(dest,{recursive:true});
    for(const [width,height] of [[320,568],[568,320]]){
      await p.setViewportSize({width,height});
      for(const id of ['campusLoadingTitle','campusLoadingText','retryCampus']){
        assert(await p.locator('#'+id).evaluate(el=>{
          const b=el.getBoundingClientRect();
          return b.width>0&&b.height>0&&b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&
            el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
        }),q.tag+' '+id+' '+width);
      }
      await p.screenshot({path:path.join(dest,q.tag+'-'+width+'.png'),scale:'css'});
    }
    const retry=async()=>{
      const errors=q.errors.length;
      await guard(p);
      await Promise.all([p.waitForEvent('domcontentloaded'),p.tap('#retryCampus')]);
      await ready(p);
      assert.equal(q.errors.length,errors);
      assert(!await p.isVisible('#retryCampus'));
      assert(await p.evaluate(()=>!renderer.getContext().isContextLost()&&!renderer.getContext().getError()));
    };
    await p.evaluate(()=>sessionStorage.setItem('campusTestRetry','1'));
    await retry();q.recovered=true;
    if(!size){
      await p.tap('#walkButton');await p.waitForFunction(()=>firstPerson.active);
      const supported=await p.evaluate(()=>{
        const ext=renderer.getContext().getExtension('WEBGL_lose_context');
        if(ext)ext.loseContext();
        return !!ext;
      });
      q.contextLoss=supported?'pending':'extension unavailable';
      if(supported){
        await p.waitForFunction(()=>!firstPerson.active&&document.getElementById('campusLoading').hasAttribute('data-error'));
        q.contextLoss=await p.innerText('#campusLoadingText');
        assert(q.contextLoss.includes('上下文中断'));
        await retry();q.restored=true;
      }
    }
  });
  if(needs('fallback'))await check(browser,'fallback-missing-part',mobile,async(p,q)=>{
    await p.route('**/dist/parts/rooms.js*',r=>r.abort());
    await p.goto(app+'?perf=balanced');await p.waitForURL('**/*bundle=single*');
    await ready(p);q.loadedOnce=q.requests.filter(x=>x==='campus.js').length;
    assert.equal(q.loadedOnce,1);assert(q.requests.includes('rooms.js'));assert.equal(q.errors.length,0);
    assert(q.warnings.every(s=>s.includes('ERR_FAILED')||s.includes('Failed to load resource')));
  });
  if(needs('lan'))await handset(browser);
  assert(!report.errors.length,JSON.stringify(report.errors));assert(!report.warnings.length,JSON.stringify(report.warnings));
  report.complete=true;
 }finally{save();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
