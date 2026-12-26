/* 同机位两版、同一路线交替跑。页面的碰撞计算单独计时，不计屏幕刷新。 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const {reviewModule,chromePath}=require('./review-dependencies.cjs'),{guard}=require('./walk-senior-main.cjs');
const roots=process.argv.slice(2,4).map(v=>path.resolve(v));
const dest=path.resolve(process.argv[4]||'.scene-review/speed-comparison');
const count=Number(process.argv[5]||3);
assert.equal(roots.length,2);assert(Number.isInteger(count)&&count>0);
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const ids='entrance fifth lake-five hall-north dining-through eastside via-meeting school-roof stage school-court-side pool-right roof-cage'.split(' ');
const routes=ids.map(id=>require('./routes-school/marked-levels.json').find(row=>row.id===id));
const entry='校园运动场场景还原.html';
const revisions=()=>roots.map(p=>hash(path.join(p,'dist/campus.js')));
const report={revisions:revisions(),ids,count,complete:false,runs:[],errors:[]};
fs.mkdirSync(dest,{recursive:true});
const save=()=>fs.writeFileSync(path.join(dest,'comparison.json'),JSON.stringify(report,null,1)+'\n');
async function drive(routes){
  const V=v=>new THREE.Vector3(...v);
  const marks=[],all=[],trace=[],routeInfo=[];
  const begin=performance.now();
  const world=createWalkingWorld(true),ready=performance.now();
  const t0=ready;
  for(const row of routes){
    const origin=firstPerson.starts[row.start][0];
    const b=world.createBody(origin);
    const list=[origin,...row.points.filter(([p])=>p).map(([p])=>row.local?seniorWorldPoint(...p):V(p))];
    const start=performance.now(),n0=all.length;
    let dist=0,max=0,air=0;
    for(const target of list.slice(1).concat(list.slice(0,-1).reverse())){
      const limit=Math.ceil(target.distanceTo(b.position)/.04)+16;
      for(let j=0;j<limit;j++){
        const d=target.clone().sub(b.position).setY(0),L=Math.min(.04,d.length());
        if(L<.001)break;
        d.setLength(L);
        const last=world.stats.loads,t=performance.now();
        world.move(b,d.x,d.z,.01);
        const dt=performance.now()-t;
        max=Math.max(max,dt);all.push(dt);
        if(last!==world.stats.loads)marks.push(dt);
        trace.push(b.position.x,b.position.y,b.position.z,b.velocityY,b.grounded?1:0);
        dist+=L;if(!b.grounded)air++;
      }
      if(target.distanceTo(b.position)>.045)throw Error(row.id+' 未抵达 '+target.toArray());
    }
    if(air)throw Error(row.id+' 踩空');
    routeInfo.push({id:row.id,air,ms:performance.now()-start,steps:all.length-n0,max,distance:dist});
  }
  const total=performance.now()-t0;
  // 全部位置、垂直速度、落地状态必须逐位一致。
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Float64Array(trace).buffer)),
                          x=>x.toString(16).padStart(2,'0')).join('');
  function summary(times){
    const t=times.sort((a,b)=>a-b),at=q=>t[Math.floor((t.length-1)*q)];
    return {n:t.length,ms:t.reduce((v,n)=>v+n,0),median:at(.5),p95:at(.95),p99:at(.99),max:at(1),slow:t.filter(n=>n>1000/60).length};
  }
  window.__walkProbe=world;
  return {build:ready-begin,total,routeInfo,trace:digest,blocks:summary(marks),all:summary(all),stats:world.stats};
}
async function compare(browser,index,trial){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  try{
    const c=await p.context().newCDPSession(p);
    const heap=async()=>{await c.send('HeapProfiler.collectGarbage');return c.send('Runtime.getHeapUsage');};
    p.on('pageerror',e=>report.errors.push(e.message));
    await p.route(/^https?:/,r=>{report.errors.push('外部请求');return r.abort()});
    await p.addInitScript(()=>{let seed=341219;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};});
    await p.goto(pathToFileURL(path.join(roots[index],entry)).href+'?perf=balanced#stair-main5',{timeout:120000});
    await guard(p);
    await p.waitForFunction(()=>typeof firstPerson!=='undefined'&&firstPerson?.starts&&document.getElementById('campusLoading')?.hidden,undefined,{timeout:120000});
    const pose=await p.evaluate(()=>({camera:camera.position.toArray(),quaternion:camera.quaternion.toArray(),angle:camera.fov,
                      viewport:[innerWidth,innerHeight],buffer:[renderer.domElement.width,renderer.domElement.height]}));
    const before=await heap();
    const data=await p.evaluate(drive,routes);
    const after=await heap();
    const kept=after.usedSize+after.backingStorageSize-before.usedSize-before.backingStorageSize;
    if(report.runs.length){
      assert.deepEqual(pose,report.runs[0].pose);
      assert.equal(data.trace,report.runs[0].trace);
    }
    assert(Number.isFinite(kept)&&data.blocks.n>100);
    report.runs.push({index,trial,pose,before,after,kept,...data});
    console.log(index,trial,Math.round(data.total),data.blocks.p95,data.all.slow,(kept/1048576).toFixed(2));
    save();
  }finally{await p.close();}
}
(async()=>{
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
 try{
  report.chrome=browser.version();
  for(let trial=0;trial<count;trial++)for(const k of trial%2?[1,0]:[0,1])await compare(browser,k,trial);
  assert.deepEqual(revisions(),report.revisions);
  assert(!report.errors.length,report.errors.join(' / '));
  report.complete=true;save();
 }finally{await browser.close();}
})().catch(e=>{report.errors.push(e.message);save();console.error(e);process.exitCode=1;});
