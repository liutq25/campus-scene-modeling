/* node tools/check-primary-map.cjs 项目目录 报告目录 [webgl1]
 * 复核全校地图西沿、校门与环池位置、实测图尺、分块拼接、原视口恢复及重开。
 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),dest=path.resolve(process.argv[3]),legacy=process.argv.includes('webgl1');
const app=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const report={app,legacy,runs:[],errors:[],complete:false};
fs.mkdirSync(dest,{recursive:true});
function watch(legacy){
 let seed=341219;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 if(legacy){
   const ctx=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:ctx.call(this,k,...args);};
 }
 const draw=CanvasRenderingContext2D.prototype.drawImage,write=CanvasRenderingContext2D.prototype.fillText;
 window._capture={sizes:[],labels:[]};
 CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
   if(this.canvas.id==='planCanvas'&&src instanceof HTMLCanvasElement){
     const t=this.getTransform();_capture.model=src;
     _capture.overlay={origin:[t.e/t.a,t.f/t.d],rect:args,s:t.a};_capture.labels=[];
   }
   if(src instanceof HTMLCanvasElement&&src.parentElement?.id==='app'&&this.canvas.width===2250){
     _capture.sizes.push([src.width,src.height,...args]);
   }
   return draw.call(this,src,...args);
 };
 CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...args){
   if(this.canvas.id==='planCanvas')_capture.labels.push([text,x,y,this.measureText(text).width+16]);
   return write.call(this,text,x,y,...args);
 };
}
function readPlan(){
 const el=document.getElementById('planCanvas'),r=el.getBoundingClientRect(),state=_capture.overlay;
 const k=el.width/r.width,s=state.s/k;
 const [x,z,w,d]=state.rect;
 const markers=_capture.labels;
 const pos=([x,z])=>[r.x+s*(x+state.origin[0]),r.y+s*(z+state.origin[1])];
 const inFrame=([u,v])=>u>=r.left-.55&&v>=r.top-.55&&u<=r.right+.55&&v<=r.bottom+.55;
 const loc=Object.entries(firstPerson.starts).map(([id,[a]])=>[id,a.x,a.z]);
 const missing=loc.filter(([,u,v])=>u<x||u>x+w||v<z||v>z+d);
 const offscreen=loc.filter(([,u,v])=>!inFrame(pos([u,v]))).map(k=>k[0]);
 const collisions=[];
 for(const [a,u,v,l]of markers)for(const [b,i,j,m]of markers)
   if(a!==b&&Math.abs(u-i)<(l+m)/2&&Math.abs(v-j)<22)collisions.push([a,b]);
 const A=PRIMARY_APPROACH,landmarks=[A.world(0,A.gate),A.world(0,A.pool),A.world(0,-A.gym.depth/2),A.smallPitch.point(0,0),[-212,-91],PRIMARY_COURT.point(0,0),[PRIMARY_WELLS.cx,PRIMARY_WELLS.cz]];
 const check=landmarks.map(p=>inFrame(pos(p)));
 const elPos=Array.from(document.querySelectorAll('.planNav button'),el=>{const b=el.getBoundingClientRect();return [b.x,b.width,b.right]});
 return {count:loc.length,s,rect:state.rect,centre:[r.width/(2*s)-state.origin[0],r.height/(2*s)-state.origin[1]],
  markers:markers.map(m=>m[0]),collisions,missing,offscreen,check,elPos,width:innerWidth,
  overlay:document.getElementById('opacityNote').textContent,buttons:document.querySelector('.planTools').scrollWidth-document.querySelector('.planTools').clientWidth,
  size:[_capture.model.width,_capture.model.height],controls:elPos.every(([x,w,r])=>x>=0&&r<=innerWidth+.5&&w>23),
  gl:renderer.getContext().getError(),metres:document.getElementById('measureValue').textContent};
}
function compareTiles(){
 const orig=_capture.model,ctx=orig.getContext('2d');
 const single=captureCampusPlan(5,true,false).canvas;
 const base=single.getContext('2d'),w=orig.width,h=orig.height;
 let sum=0,different=0,large=0,seam=0,seamBytes=0,seamLarge=0,blank=0;
 for(let y=0;y<h;y+=48){
   const n=Math.min(h-y,48),a=ctx.getImageData(0,y,w,n).data,b=base.getImageData(0,y,w,n).data;
   for(let i=0;i<a.length;i+=4){
     if(!a[i+3])blank++;
     const delta=Math.max(...[0,1,2].map(k=>Math.abs(a[i+k]-b[i+k])));
     sum+=delta;
     if(delta)different++;
     if(delta>12)large++;
     if(Math.abs((i/4)%w-w/2)<4||Math.abs(y+Math.floor((i/4)/w)-h/2)<4){
        seam++;seamBytes+=delta;if(delta>12)seamLarge++;
     }
   }
 }
 single.width=single.height=1;
 return {pixels:w*h,blank,mean:sum/(w*h),different,large,seam,seamMean:seamBytes/seam,seamLarge};
}
async function check(browser,phone){
 const mode=phone?'phone':'desktop',out={mode,states:[]};report.runs.push(out);
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1366,height:768},deviceScaleFactor:phone?3:1,hasTouch:phone,isMobile:phone});
 p.setDefaultTimeout(120000);
 p.on('pageerror',e=>report.errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push('unexpected external request')});
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,180))});
 const click=sel=>phone?p.tap(sel):p.click(sel);
 const snap=k=>p.screenshot({path:path.join(dest,mode+'-'+k+'.jpg'),scale:'css',quality:91,type:'jpeg'});
 const state=async kind=>{
    const data=await p.evaluate(readPlan);out.states.push({kind,...data});
    assert(!data.gl);assert.equal(data.count,91);assert(!data.missing.length);
    assert.deepEqual(data.size,[2250,2245]);assert(data.controls&&data.buttons<=1,JSON.stringify(data.elPos));
    if(kind!=='measuring')assert(!data.collisions.length,JSON.stringify(data.collisions));
    return data;
 };
 try{
   await p.addInitScript(watch,legacy);
   await p.goto(pathToFileURL(path.join(root,phone?'手机漫游.html':'校园运动场场景还原.html')).href+'?perf=balanced');
   await guard(p);await p.waitForFunction(()=>document.getElementById('campusLoading').hidden);
   assert.equal(await p.getAttribute('#campusSource','data-scene-rev'),app.slice(0,16));
   const dims=()=>p.evaluate(()=>[renderer.domElement.width,renderer.domElement.height,renderer.getPixelRatio(),camera.aspect]);
   const dims0=await dims();
   const open=async()=>{
     if(!await p.isVisible('#comparePlan'))await click('#moreViews');
     await click('#comparePlan');await p.waitForFunction(()=>document.querySelector('#planReview').open&&_capture.model?.width===2250);
   };
   await open();
   if(await p.isVisible('#satMix')){
      await p.waitForFunction(()=>document.getElementById('opacityNote').textContent==='50%');
      await snap('overlay');await click('#fullModel');
   }
   const full=await state('full');
   assert(!full.offscreen.length);assert(full.check.every(Boolean));
   for(const name of ['高一楼','高二楼','高三楼','小学部'])assert(full.markers.includes(name),name);assert.deepEqual(await dims(),dims0);
   out.gpu=await p.evaluate(()=>__campusGpu.raw);
   out.sizes=await p.evaluate(()=>_capture.sizes);
   assert.equal(out.sizes.length,phone?4:1);
   if(phone)assert(out.sizes.every(a=>a[0]===1125&&a[1]===1123));
   await snap('all');
   await click('#planPrimary');
   const focus=await state('primary');assert(focus.check.every(Boolean)&&focus.s>full.s*1.75);
   assert(focus.markers.includes('体育馆')&&focus.markers.includes('小学校门'));
   await snap('primary');
   if(phone){
     out.tiles=await p.evaluate(compareTiles);
     const t=out.tiles;
     assert(!t.blank&&t.mean<1&&t.seamMean<2&&t.seamLarge/t.seam<.02,JSON.stringify(t));
     assert.deepEqual(await dims(),dims0);
   }
   const rect=await p.locator('#planCanvas').boundingBox();
   const x=Math.round(rect.x+rect.width/2),y=Math.round(rect.y+rect.height/2);
   const tap=(x,y)=>phone?p.touchscreen.tap(x,y):p.mouse.click(x,y);
   await tap(x-46,y);await tap(x+46,y);
   const measure=await p.innerText('#measureValue');
   out.distance=parseFloat(measure);out.expected=92/focus.s;
   assert(Math.abs(out.distance-out.expected)<.2);
   await click('#planGrid');await click('#planReset');
   assert.equal(await p.innerText('#measureValue'),measure);
   await click('#clearMeasure');await click('#planGrid');
   if(phone){
     for(const [width,height] of [[844,390],[568,320],[320,568],[390,844]]){
       await p.setViewportSize({width,height});await p.waitForFunction(w=>innerWidth===w,width);
       await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
       await click('#planReset');const whole=await state('whole-'+width);assert(!whole.offscreen.length);
       for(const name of ['高一楼','高二楼','高三楼','小学部'])assert(whole.markers.includes(name),width+' '+name);
       await click('#planPrimary');const small=await state('primary-'+width);assert(small.check.every(Boolean));
       await snap(String(width));
     }
   }
   await click('#closePlan');await p.waitForFunction(()=>!document.querySelector('#planReview').open);
   if(phone)await p.waitForFunction(()=>_capture.model.width===1&&document.getElementById('planCanvas').width===1);
   await open();const reopened=await state('reopen');assert(!reopened.offscreen.length);
   await click('#closePlan');await guard(p);await p.waitForFunction(()=>!document.querySelector('#planReview').open);
   if(phone)await p.waitForFunction(()=>_capture.model.width===1);
   assert.deepEqual(await dims(),dims0);
   out.complete=true;console.log(mode,JSON.stringify({sizes:out.sizes,tiles:out.tiles,states:out.states.length,markers:focus.markers}));
 }finally{await p.close();}
}
(async()=>{
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  report.version=browser.version();
  await check(browser,true);if(!legacy)await check(browser,false);
  assert.deepEqual(report.errors,[]);report.complete=true;
 }finally{await browser.close();fs.writeFileSync(path.join(dest,'map.json'),JSON.stringify(report,null,1)+'\n');}
})().catch(e=>{console.error(e);process.exitCode=1;});
