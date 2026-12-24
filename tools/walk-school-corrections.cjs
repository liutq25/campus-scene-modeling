/* 只从页面既有下拉选项进入。拍照、转身和原路折返均沿用起点的同一个身体。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {go,guard,itinerary}=require('./walk-senior-main.cjs');
const {entry,digest,loadPage}=require('./render-school-corrections.cjs');
function pathFromUI(r){
  const b=firstPerson.getBody();window.student=b;
  const pt=p=>r.local?seniorWorldPoint(...p).toArray():p;
  const steps=r.points.map(([a,id,t,h])=>({p:a?pt(a):b.position.toArray(),id,t:t?pt(t):null,h:h??-.12}));
  if(r.back)for(const s of steps.slice(0,-1).reverse())steps.push({p:s.p});
  return {steps,arc:0,count:r.count||0};
}
async function trace(page,spec,folder,save){
  const routes=[];
  for(const r of spec){
    const key=r.start;
    assert(/^[a-z0-9-]+$/.test(r.id));
    await guard(page);await page.selectOption('#walkStart',key);await guard(page);
    await page.click('#walkButton');
    await page.waitForFunction(()=>firstPerson.active&&document.pointerLockElement===el);
    const plan=r.main?await page.evaluate(itinerary,key):await page.evaluate(pathFromUI,r);
    const frames=[];
    for(const step of plan.steps){
      let item;
      try{item=await page.evaluate(go,{...step,checkFeet:r.checkFeet===true,checkRest:r.checkRest===true});}
      catch(error){
        console.error('中断点',r.id,frames.length,step.p,error.message.slice(0,294));
        await page.screenshot({path:path.join(folder,r.id+'-stop.png')});throw error;
      }
      const {pixels,...f}=item;
      if(pixels){
        assert(/^[a-z0-9-]+$/.test(f.id));
        f.file=r.id+'-'+f.id+'.jpg';
        const p=path.join(folder,f.file);fs.writeFileSync(p,Buffer.from(pixels,'base64'),{flag:'wx'});f.sha256=digest(p);
      }
      frames.push(f);
    }
    const sum=k=>frames.reduce((i,f)=>i+f[k],0),max=k=>Math.max(...frames.map(f=>f[k]));
    const summary={key,id:r.id,up:sum('up'),down:sum('down'),ticks:sum('ticks'),distance:sum('distance'),maxStep:max('peak'),
      maxDrift:max('loss'),level:max('level'),closure:Math.hypot(...frames[0].feet.map((v,i)=>v-frames.at(-1).feet[i]))};
    if(r.checkFeet){
      const contacts={centre:sum('centre'),heel:sum('heel'),toe:sum('toe')};
      assert.equal(contacts.centre+contacts.heel+contacts.toe,summary.ticks);
      summary.contacts=contacts;
    }
    if(r.checkRest){
      summary.stops=frames.reduce((n,f)=>n+f.stops.length,0);
      summary.maxRestDrift=max('restDrift');
      assert.equal(summary.stops,summary.ticks);assert(summary.maxRestDrift<.001);
    }
    routes.push({summary,frames});save(routes);
    console.log([r.id,summary.ticks,summary.distance.toFixed(2),summary.up,summary.down,summary.closure.toFixed(5)].join(' '));
    if(r.main||r.back){
      assert(summary.closure<.018);assert.equal(summary.up,summary.down);
      if(r.count!==undefined||r.main)assert.equal(summary.up,plan.arc+plan.count);
    }
    await guard(page);await page.keyboard.press('Escape');await page.waitForFunction(()=>!firstPerson.active);
  }
}
async function run(root,manifest,folder,url){
 const app=path.join(root,'dist/campus.js'),args=JSON.parse(fs.readFileSync(manifest,'utf8').replace(/^\uFEFF/,''));
 assert(!fs.existsSync(folder)||!fs.readdirSync(folder).length,'保留旧走查，另选输出目录');
 fs.mkdirSync(folder,{recursive:true});
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 const data={app:digest(app),entry:digest(path.join(root,entry)),manifest:digest(manifest),guard:'virtual',sample:.04,eye:1.62,complete:false};
 const save=routes=>{if(routes)data.routes=routes;fs.writeFileSync(path.join(folder,'walk.json'),JSON.stringify(data,null,1)+'\n');};
 try{
   await loadPage(browser,root,url,async(page,warn,active)=>{
     data.active=active;
     data.warnings=warn;
     data.starts=await page.evaluate(()=>Object.keys(firstPerson.starts));
     await trace(page,args,folder,save);
   });
 }finally{await browser.close()}
 assert.equal(data.app,digest(app));assert.equal(data.manifest,digest(manifest));assert.equal(data.routes.length,args.length);
 data.complete=true;save();
}
if(require.main===module)run(...process.argv.slice(2).map((p,i)=>i===3?p:path.resolve(p))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={trace,run};
