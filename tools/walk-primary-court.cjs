/* 从实际下拉入口开始，键鼠事件驱动同一个身体往返，不重设站位。 */
'use strict';
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {guard,go}=require('./walk-senior-main.cjs');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const out=path.resolve(process.argv[3]||path.join(root,'.scene-review/primary-court/walk'));
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const app=()=>digest(path.join(root,'dist/campus.js'));
function setup(key){
  const route=primaryWalk.walks[key],dest=route.list;
  const actor=firstPerson.getBody();window.student=actor;
  if(actor.position.distanceTo(dest[0])>.046)throw new Error('出发点偏移 '+key);
  const points=[...dest,...dest.slice(0,-1).reverse()];
  const end=dest.length-1,view={
    direct:[0,2,4,6,8,10,12,14,16,18,20,22],
    gallery:[6,7,9,12],fieldToCourt:[14,15,16,17,18,19,20],
    roof:[1,3,4,5,6,8,11,12,13],hall:[4,5,6,7,8,9,10,11,15,17],
    north:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    south:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],
    northGate:[6],southGate:[5]
  };
  const steps=points.map((p,i)=>{
    const t=points[i+1]||points[i-1],rise=t.y-p.y;
    const tilt=rise>.14?.153:rise<-.14?-.51:-.098;
    const id=(view[key]||[0,end]).includes(i)?'p'+String(i).padStart(2,'0'):'';
    return {p:p.toArray(),t:t.toArray(),h:tilt,id};
  });
  return {steps,expected:route.levels,end};
}
async function run(){
 const result={app:app(),virtualPointerLock:true,realPointerLock:false,eye:1.62,paths:[],errors:[]};
 fs.mkdirSync(out,{recursive:true});
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:896,height:560},deviceScaleFactor:1});
  page.setDefaultTimeout(120000);
  page.on('pageerror',e=>result.errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')result.errors.push(e.text().slice(0,430));});
  page.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push(r.url());});
  await page.addInitScript(()=>{let seed=97817;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};});
  await page.goto(pathToFileURL(path.join(root,'校园运动场场景还原.html')).href+'?perf=high');
  await page.waitForFunction(()=>typeof firstPerson!=='undefined'&&firstPerson?.starts&&
    (!document.getElementById('campusLoading')||document.getElementById('campusLoading').hidden));
  const paths=await page.evaluate(()=>Object.entries(primaryWalk.walks).map(([k,r])=>[k,r.start]));
  assert.equal(paths.length,15);
  for(const [key,start]of paths){
    await guard(page);
    assert.deepEqual(await page.selectOption('#walkStart',start),[start]);
    await guard(page);await page.click('#walkButton');
    await page.waitForFunction(()=>firstPerson.active&&document.pointerLockElement===el);
    const {steps,expected,end}=await page.evaluate(setup,key);
    const records=[];
    for(const [j,step]of steps.entries()){
      let rec;
      try{rec=await page.evaluate(go,step);}catch(e){console.error(key,j,step);throw e;}
      const {pixels,...record}=rec;
      if(pixels){
        record.file=key+'-'+record.id+'.jpg';
        const f=path.join(out,record.file);fs.writeFileSync(f,Buffer.from(pixels,'base64'));record.sha256=digest(f);
      }
      records.push(record);
    }
    const sum=k=>records.reduce((n,r)=>n+r[k],0),max=k=>Math.max(...records.map(q=>q[k]));
    const summary={expected,end,up:sum('up'),down:sum('down'),distance:sum('distance'),ticks:sum('ticks'),
      peak:max('peak'),loss:max('loss'),level:max('level'),closure:Math.hypot(...records[0].feet.map((v,i)=>v-records.at(-1).feet[i]))};
    console.log(key,summary.up,summary.down,summary.ticks,summary.closure.toFixed(5));
    assert.equal(summary.up,expected,key);assert.equal(summary.down,expected,key);
    assert(summary.closure<.018&&summary.ticks>0);
    result.paths.push({key,start,summary,records});
    await guard(page);await page.keyboard.press('Escape');await page.waitForFunction(()=>!firstPerson.active);
  }
  await page.close();
 }finally{await browser.close();}
 assert.equal(result.app,app());assert.deepEqual(result.errors,[]);
 fs.writeFileSync(path.join(out,'walk.json'),JSON.stringify(result,null,1)+'\n');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
