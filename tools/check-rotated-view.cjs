/* 复核手机单页的图层合成。用点按进入，鼠标指针驱动触屏摇杆和滑动区。
 * 此项在 Windows 浏览器里测试画面，不等同真机多触点。需项目测试依赖、对应浏览器。
 * node tools/check-rotated-view.cjs 场景目录 输出目录 [chrome|webkit|firefox|edge]
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const pw=reviewModule('playwright'),root=path.resolve(process.argv[2]||'.'),dir=path.resolve(process.argv[3]);
const name=process.argv[4]||'chrome';
assert(['chrome','edge','firefox','webkit'].includes(name));
const {createCanvas,loadImage}=reviewModule('@napi-rs/canvas');
async function contrast(buf){
 const img=await loadImage(buf),w=img.width,h=img.height,c=createCanvas(128,64).getContext('2d');
 c.drawImage(img,w*.25,h*.18,w*.50,h*.64,0,0,128,64);
 const bytes=c.getImageData(0,0,128,64).data;
 const x=[];let blank=0;
 for(let i=0;i<bytes.length;i+=4){
   x.push(bytes[i+1]);if(Math.abs(bytes[i]-207)+Math.abs(bytes[i+1]-225)+Math.abs(bytes[i+2]-238)<9)blank++;
 }
 const mean=x.reduce((s,v)=>s+v,0)/x.length,sd=Math.sqrt(x.reduce((s,v)=>s+(v-mean)**2,0)/x.length);
 return {w,h,sd:+sd.toFixed(2),clear:+(blank/x.length).toFixed(4)}
}
fs.mkdirSync(dir,{recursive:true});
const home=path.join(root,'手机漫游.html');
const digest=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const warm=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function run(){
 const info={app:digest,name,errors:[],warnings:[],complete:false,platform:process.platform,touch:true,axes:'mouse pointer in touch layout'};
 let browser;
 try{
 const kind=['chrome','edge'].includes(name)?pw.chromium:pw[name];
 const opts=name==='edge'?{channel:'msedge'}:name==='chrome'?{executablePath:chromePath(),args:['--enable-unsafe-swiftshader']}:{};
 browser=await kind.launch({headless:true,...opts});
 info.version=browser.version();
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,...(name==='firefox'?{}:{isMobile:true}),deviceScaleFactor:2});
 await p.addInitScript(()=>{
   if(window.__virtualPointerLockInstalled)return;
   window.__virtualPointerLockInstalled=true;
   let selected=null;
   const update=()=>queueMicrotask(()=>document.dispatchEvent(new Event('pointerlockchange')));
   Object.defineProperty(Document.prototype,'pointerLockElement',{configurable:true,get(){return selected}});
   Element.prototype.requestPointerLock=function(){selected=this;update()};
   Document.prototype.exitPointerLock=function(){selected=null;update()};
   window.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected){selected=null;update()}},true);
 });
 p.setDefaultTimeout(45000);
 const clean=t=>t.split('file:///')[0].slice(0,240);
 p.on('pageerror',e=>info.errors.push(clean(e.message)));
 p.on('console',e=>{if(['warning','error'].includes(e.type())&&info.warnings.length<12)info.warnings.push(clean(e.text()))});
 p.on('request',q=>{if(!q.url().startsWith("file:")&&!q.url().startsWith("data:")&&!q.url().startsWith("blob:"))info.errors.push('外部请求')});
 await p.goto(pathToFileURL(home).href+'?perf=balanced#stair-main5',{waitUntil:'domcontentloaded',timeout:160000});await guard(p);
 await p.waitForFunction(()=>{const el=document.querySelector('#campusLoading');return el.hidden||el.hasAttribute('data-error')},{},{timeout:160000});
 info.photos={};
 const shot=async id=>{
  const buf=await p.screenshot({path:path.join(dir,name+'-'+id+'.png'),timeout:65000});
  info.photos[id]=await contrast(buf);
  const v=info.photos[id];
  // 取屏幕中央一半区域，避开状态文字和角落按钮。仅看到背景与准星时色差不到 3。
  assert(v.sd>5&&v.clear<.85,'场景内容未显示 '+id+' '+JSON.stringify(v));
 };
 await guard(p);
 info.ready=await p.evaluate(()=>({platform:navigator.platform,
    browser:navigator.userAgent,rev:document.querySelector('#campusSource').dataset.sceneRev,touch:navigator.maxTouchPoints,
    active:document.querySelector('#walkStart').value,width:innerWidth,scroll:document.documentElement.scrollWidth,
    message:document.querySelector('#campusLoading').hidden?null:document.querySelector('#campusLoadingText').textContent,
    retry:!!document.querySelector('#retryCampus')?.offsetWidth,virtual:window.__virtualPointerLockInstalled,
    gpu:typeof __campusGpu!=='undefined'?__campusGpu.raw:null
 }));
 assert.equal(info.ready.rev,digest.slice(0,16));assert(info.ready.virtual);
 if(info.ready.message){
  info.unavailable=true;await shot('error');
  assert(info.ready.retry&&/WebGL|4096|3D|图形/.test(info.ready.message));info.hint=true;throw Error('有错误提示，未进入场景');
 }
 assert.equal(info.ready.active,'stair-main5');assert.equal(info.ready.width,390);assert.equal(info.ready.scroll,390);
 await p.locator('#walkButton').tap();await p.waitForFunction(()=>document.body.classList.contains('touch-walk')&&firstPerson.active);
 await guard(p);
 const state=()=>p.evaluate(()=>({v:firstPerson.getBody().position.toArray(),q:camera.quaternion.toArray(),gl:renderer.getContext().getError(),touch:document.body.classList.contains('touch-walk'),w:innerWidth,h:innerHeight,aspect:camera.aspect,locked:!!document.pointerLockElement}));
 info.initial=await state();await shot('start');
 const pad=await p.locator('#walkPad').boundingBox();
 assert(pad&&pad.width>45);
 await p.mouse.move(pad.x+pad.width*.5,pad.y+pad.height*.02);
 await p.mouse.down();await warm(530);await p.mouse.up();await warm(130);
 info.moved=await state();
 await p.mouse.move(310,358);await p.mouse.down();await p.mouse.move(206,403,{steps:5});await p.mouse.up();
 info.turned=await state();await warm(160);await shot('turned');
 info.sizes=[];
 for(const [width,height]of [[844,390],[390,844],[844,390],[320,568],[568,320],[390,844]]){
  await p.setViewportSize({width,height});
  await p.waitForFunction(w=>innerWidth===w&&Math.abs(camera.aspect-innerWidth/innerHeight)<.001,width);
  await guard(p);await warm(400);
  const screen=await state();info.sizes.push(screen);
  assert.equal(screen.w,width);assert.equal(screen.h,height);
  assert.deepEqual(screen.v,info.turned.v);
  const view=await p.evaluate(()=>{
   const canvas=renderer.domElement,all=[...document.querySelectorAll('#app canvas')],last=all.at(-1);
   return {count:all.length,main:[canvas.width,canvas.height],visible:[last.width,last.height],
    pass:document.elementFromPoint(innerWidth*.51,innerHeight*.34)===canvas,
    noInput:last===canvas||getComputedStyle(last).pointerEvents==='none'};
  });
  screen.display=view;
  assert(view.pass&&view.noInput&&view.count<=2&&view.count>=1);
  assert.deepEqual(view.main,view.visible);
  if(name!=='webkit')assert.equal(view.count,1);
  await shot('resize-'+info.sizes.length+'-'+width);
 }
 for(const item of [info.initial,info.moved,info.turned,...info.sizes])assert(!item.locked&&item.touch&&item.gl===0);
 await p.mouse.move(302,411);await p.mouse.down();await p.mouse.move(366,421,{steps:4});await p.mouse.up();await warm(220);
 const after=await state();assert(Math.hypot(...info.turned.q.map((a,i)=>a-after.q[i]))>.08);
 await shot('again');
 info.metres=Math.hypot(...info.moved.v.map((a,i)=>a-info.initial.v[i]));
 info.turn=Math.hypot(...info.turned.q.map((a,i)=>a-info.moved.q[i]));
 assert(info.metres>.05&&info.turn>.02);
 await p.locator('#walkButton').tap();await p.waitForFunction(()=>!firstPerson.active);
 assert(!info.errors.length);info.complete=true;
 }catch(e){info.failure=String(e).slice(0,490);process.exitCode=1}
 finally{if(browser)await browser.close();fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(info,null,1));console.log(name,info.version,'photos',Object.keys(info.photos||{}).length,info.metres,info.turn,info.complete,info.failure||'')}
}
run().catch(e=>{console.error(e);process.exitCode=1})
