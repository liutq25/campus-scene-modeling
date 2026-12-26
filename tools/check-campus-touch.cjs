/* 在同一离线 Chrome 页面模拟真实的双指触控和行走。
 * 用 CDP 发送触控点，触发系统手势、指针捕获和事件取消。
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {chromium}=reviewModule('playwright');
const out=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../.scene-review/scale/mobile');
const entry=process.argv[3]==='phone'?'手机漫游.html':'校园运动场场景还原.html';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:chromePath(),headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  page.setDefaultTimeout(60000);
  const errors=[],report={};
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(pathToFileURL(path.resolve(__dirname,'..',entry)).href+'#gate');
  await page.waitForFunction(()=>document.getElementById('campusLoading').hidden);
  await require('./walk-senior-main.cjs').guard(page);
  report.entry=entry;
  report.direct=await page.locator('#walkStart').inputValue();
  assert.equal(report.direct,'gate');assert(!await page.evaluate(()=>firstPerson.active));
  await page.tap('#viewHome');
  report.revision=await page.getAttribute('#campusSource','data-scene-rev');
  const cdp=await page.context().newCDPSession(page);
  const touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id,radiusX:1,radiusY:1}))});
  const pinch=async(x,y)=>{
    await touch('touchStart',[x-32,y],[x+32,y]);
    for(const d of [48,63,84])await touch('touchMove',[x-d,y],[x+d,y]);
    await touch('touchEnd');
  };
  const cam=()=>page.evaluate(()=>[...camera.position.toArray(),view.radius,camera.fov]);
  const before=await cam();await pinch(195,411);const after=await cam();
  assert(after[3]<before[3]*.6,'Two-finger zoom failed');report.zoom=before[3]/after[3];
  if(!await page.isVisible('#comparePlan'))await page.tap('#moreViews');
  await page.tap('#comparePlan');
  await page.waitForFunction(()=>{
   if(!document.getElementById('planReview').open)return false;
   if(window.campusPortable||document.body.hasAttribute('data-model-only'))return document.getElementById('satMix').hidden&&document.getElementById('planCanvas').width>200;
   return document.getElementById('opacityNote').innerText==='50%';
  });
  const scale=()=>page.locator('#scaleBar').evaluate(el=>parseFloat(el.style.width)/parseFloat(el.textContent));
  const s=await scale();await pinch(192,210);
  report.planZoom=await scale()/s;
  assert(report.planZoom>1.5,'Plan pinch failed');
  assert.equal(await page.innerText('#measureValue'),'在图上选择两点');
  await page.touchscreen.tap(120,250);await page.touchscreen.tap(220,250);
  report.measurement=await page.innerText('#measureValue');assert(Math.abs(parseFloat(report.measurement)-100/await scale())<.2);
  await page.tap('#closePlan');await page.tap('#viewHome');
  const walkTap=async()=>{
    await require('./walk-senior-main.cjs').guard(page);
    await page.tap('#walkButton');
    assert(await page.evaluate(()=>document.pointerLockElement===null),'触屏不得请求指针锁');
  };
  const prev=await cam();await page.selectOption('#walkStart','junior');await walkTap();
  await page.waitForFunction(()=>firstPerson.active&&document.body.classList.contains('touch-walk'));
  const pad=await page.locator('#walkPad').boundingBox();assert(pad&&pad.width>80);
  const move=[pad.x+pad.width/2,pad.y+8],body=()=>page.evaluate(()=>firstPerson.getBody().position.toArray());
  const origin=await body(),angle=await page.evaluate(()=>camera.rotation.y);
  await touch('touchStart',move);
  await page.waitForFunction(pos=>firstPerson.getBody().position.distanceTo(new THREE.Vector3(...pos))>.32,origin);
  await touch('touchStart',move,[298,471]);await touch('touchMove',move,[250,442]);
  await touch('touchEnd');await page.waitForTimeout(130);
  const stop=await body(),delta=await page.evaluate(()=>camera.rotation.y)-angle;
  assert(Math.abs(delta)>.20,'Touch turning failed');
  assert(Math.hypot(...stop.map((v,i)=>v-origin[i]))>.22);
  await page.screenshot({path:path.join(out,'walk.jpg'),quality:92});
  const still=await body();assert(Math.hypot(stop[0]-still[0],stop[2]-still[2])<.04,'Sticky thumb stick');
  await page.evaluate(()=>{
    window.touchCheck=[];
    for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>{
      window.touchCheck.push([e.type,e.target.id,e.pointerType,e.clientX,e.clientY,performance.now(),firstPerson.active]);
      if(window.touchCheck.length>12)window.touchCheck.shift();
    },true);
  });
  const tapWalk=async active=>{
    await walkTap();
    try{
      await page.waitForFunction(active=>firstPerson.active===active,active,{timeout:15000,polling:70});
    }catch(error){
      console.error({expected:active,events:await page.evaluate(()=>window.touchCheck),errors});
      throw error;
    }
  };
  const exit=await page.locator('#walkButton').boundingBox();
  await touch('touchStart',[exit.x+22,exit.y+18]);
  await touch('touchMove',[exit.x-68,exit.y+87]);await touch('touchEnd');
  assert(await page.evaluate(()=>firstPerson.active),'A drag outside the button must not exit');
  await tapWalk(false);
  assert((await cam()).every((v,i)=>Math.abs(v-prev[i])<.0001));
  await tapWalk(true);const resumed=await body();
  assert(resumed.every((v,i)=>Math.abs(v-still[i])<.04));
  await tapWalk(false);
  const starts=await page.evaluate(()=>Object.keys(firstPerson.starts));
  const labels=await page.evaluate(()=>{
    const stops={};
    for(const opt of document.querySelectorAll('#walkStart option')){
      if(!Object.hasOwn(firstPerson.starts,opt.value))continue;
      if(Object.hasOwn(stops,opt.value)||!opt.textContent.trim()||opt.disabled)throw Error('无效或重复的漫游起点 '+opt.value);
      stops[opt.value]=opt.textContent.trim();
    }
    return stops;
  });
  assert.deepEqual(Object.keys(labels).sort(),starts.slice().sort());
  report.walkStops=Object.fromEntries(starts.map(k=>[k,labels[k]]));
  // 在同一个 HTML 中逐一切换锚点。检查预选成功，再用原下拉框和触控按钮实际行走。
  report.anchors=await page.evaluate(async keys=>{
    const select=document.getElementById('walkStart'),result=[];
    for(const key of keys){
      if(location.hash==='#'+key)throw Error('测试没有实际切换锚点 '+key);
      const changed=new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('等待锚点超时 '+key)),2500);
        addEventListener('hashchange',()=>{clearTimeout(timer);resolve();},{once:true});
      });
      location.replace('#'+key);
      await changed;
      if(select.value!==key||firstPerson.active)throw Error('漫游短键未预选 '+key+' '+select.value);
      result.push(key);
    }
    return result;
  },starts);
  assert.deepEqual(report.anchors,starts);
  for(const name of starts){
   await page.selectOption('#walkStart',name);await tapWalk(true);
   const p=await body(),expected=await page.evaluate(k=>firstPerson.starts[k][0].toArray(),name);
   assert(p.every((v,i)=>Math.abs(v-expected[i])<.055),name+' '+p+' vs '+expected);
   await tapWalk(false);
  }
  assert.deepEqual(errors,[]);
  Object.assign(report,{starts,origin,stop,delta,resume:true,dragOutsideRetained:true,errors});
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(report);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
