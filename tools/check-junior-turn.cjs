/* 从随身页的二楼入口一直向前走。到平台后转屏、滑动掉头，仍推摇杆向前回到原楼层。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'.scene-review/junior-turn');
fs.mkdirSync(out,{recursive:true});
const sha=f=>createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
const pageName='手机漫游.html';
const result={app:sha('dist/campus.js'),portable:sha(pageName),errors:[],complete:false};
(async()=>{
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:568},deviceScaleFactor:2});
  p.setDefaultTimeout(90000);result.chrome=browser.version();
  p.on('request',r=>{if(!/^(?:data|blob|file):/.test(r.url()))result.errors.push('意外网络请求')});
  p.on('pageerror',e=>result.errors.push(e.message));
  await p.goto(pathToFileURL(path.join(root,pageName)).href+'#junior-upper');
  await guard(p);await p.waitForFunction(()=>document.getElementById('campusLoading').hidden);
  assert.equal(await p.getAttribute('#campusSource','data-scene-rev'),result.app.slice(0,16));
  assert.equal(await p.inputValue('#walkStart'),'junior-upper');
  const tap=async id=>{await guard(p);await p.tap('#'+id)};
  const shot=name=>p.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:92,scale:'css'});
  await tap('walkButton');await p.waitForFunction(()=>firstPerson.active&&document.body.classList.contains('touch-walk'));
  const c=await p.context().newCDPSession(p);
  const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x,y,radiusX:2,radiusY:2}]});
  await p.evaluate(()=>{
    const inv=juniorSite.matrix.clone().invert(),actor=firstPerson.getBody();
    window.turnCheck={samples:[],state(){
      const b=firstPerson.getBody(),position=b.position.clone().applyMatrix4(inv);
      return {x:position.x,y:position.y,z:position.z,grounded:b.grounded,sameBody:b===actor,
        forward:camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize().toArray(),
        lock:!!document.pointerLockElement};
    }};
    function sample(){
      if(!firstPerson.active)return;
      const t=turnCheck.state();turnCheck.samples.push([t.x,t.y,t.z,t.grounded,t.sameBody,t.lock]);requestAnimationFrame(sample);
    }
    sample();
  });
  const state=()=>p.evaluate(()=>turnCheck.state());
  const settle=()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  async function forward(goingUp){
    const q=await p.locator('#walkPad').boundingBox();
    await touch('touchStart',q.x+q.width/2,q.y+q.height*.10);
    try{
      await p.waitForFunction(up=>up?turnCheck.state().z<-119:turnCheck.state().z>-105.6,goingUp,{timeout:45000});
    }finally{await touch('touchEnd')}
    await settle();
    return state();
  }
  result.start=await state();await shot('upper');
  result.deck=await forward(false);await shot('platform');
  await p.setViewportSize({width:844,height:390});
  await p.waitForFunction(()=>Math.abs(camera.aspect-844/390)<.0001);await settle();
  // 在画布中段滑动半周并略微抬头。观察器只读取相机和脚底，行走不通过改坐标完成。
  await touch('touchStart',108,204);
  try{for(let i=1;i<=8;i++)await touch('touchMove',108+542*i/8,204-92*i/8)}
  finally{await touch('touchEnd')}
  await settle();result.turned=await state();
  const dot=result.turned.forward.reduce((n,v,i)=>n+v*result.start.forward[i],0);
  assert(dot<-.999,'掉头角度不足');result.degrees=Math.acos(Math.max(-1,dot))*180/Math.PI;
  assert(Math.hypot(...['x','y','z'].map(k=>result.turned[k]-result.deck[k]))<.001,'转屏或掉头时漂移');
  await shot('turned');result.end=await forward(true);await shot('returned');
  const samples=await p.evaluate(()=>turnCheck.samples);
  result.frames=samples.length;result.up=0;result.down=0;
  for(const [i,[x,y,z,grounded,same,lock]] of samples.entries()){
    assert(grounded&&same&&!lock&&Number.isFinite(z)&&Math.abs(x-result.start.x)<.25);
    const delta=y-(samples[i-1]?.[1]??y);
    assert(Math.abs(delta)<.18);if(delta>.11)result.up++;if(delta<-.11)result.down++;
  }
  assert.equal(result.up,17);assert.equal(result.down,17);
  assert(Math.abs(result.start.y-6.2)<.002&&Math.abs(result.deck.y-3.4)<.002&&Math.abs(result.end.y-6.2)<.002);
  assert.equal(await p.evaluate(()=>renderer.getContext().getError()),0);
  await tap('walkButton');await p.waitForFunction(()=>!firstPerson.active);
  await guard(p);assert.deepEqual(result.errors,[]);result.complete=true;
  console.log(result.app.slice(0,16),result.degrees.toFixed(2),'degrees',result.down,'down',result.up,'up',result.frames,'frames');
 }finally{
  await browser.close();
  fs.writeFileSync(path.join(out,'turn.json'),JSON.stringify(result,null,1)+'\n');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
