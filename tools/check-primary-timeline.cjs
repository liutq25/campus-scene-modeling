/* 从本地打开逐帧页，逐页检查所有帧格、文件链接、末页、快进与帧号。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL,fileURLToPath}=require('node:url');
const {createHash}=require('node:crypto');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {guard}=require('./walk-senior-main.cjs');
const root=path.resolve(__dirname,'..'),review=process.argv.includes('--review');
const folder=path.join(root,review?'campus-review':'.scene-review','primary-court');
const read=f=>JSON.parse(fs.readFileSync(path.join(folder,f),'utf8'));
const expected=read('videos.json');
const report=review&&fs.existsSync(path.join(folder,'report.json'))?read('report.json'):null;
const html=path.join(folder,'连续帧索引.html');
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const test={sha256:sha(html),clips:expected.length,pages:0,frames:0,bookmarks:0,links:0,layouts:[],errors:[]};
function local(url){
  const u=new URL(url);
  assert.equal(u.protocol,'file:');
  const f=fileURLToPath(u);
  assert(fs.existsSync(f),f);
  return f;
}
async function run(){
  const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath()});
  try{
    const page=await browser.newPage({viewport:{width:1380,height:940}});
    page.on('pageerror',e=>test.errors.push(e.message));
    page.on('requestfailed',r=>test.errors.push(r.url()));
    await page.goto(pathToFileURL(html).href);
    await guard(page);
    const visit=async key=>page.selectOption('#clip',key);
    assert.equal(await page.locator('#clip option').count(),test.clips);
    assert.equal(await page.locator('#sheet').count(),1);
    for(const v of expected){
      await visit(v.id);
      let count=0;
      for(const p of v.pages){
        if(p.first)await page.evaluate(()=>document.querySelector('#next').click());
        const sheet=await page.evaluate(async()=>{
          const d=s=>document.getElementById(s),i=d('sheet');
          await i.decode();
          return {path:i.src,w:i.naturalWidth,h:i.naturalHeight,f:+d('at').value,source:d('source').href,
            raw:d('big').href,times:d('record').href,over:document.body.scrollWidth-innerWidth};
        });
        assert.equal(sheet.f,p.first);assert.equal(p.first,count);
        assert.equal(sheet.path,sheet.raw);assert(sheet.over<=1);
        assert.equal(local(sheet.source),path.resolve(root,v.source));
        assert.equal(path.basename(local(sheet.times)),'time.json');
        assert.equal(sha(local(sheet.path)),p.sha256);
        const [w,h]=v.res[0]<v.res[1]?[76,134]:[127,76];
        assert.equal(sheet.w,w*v.cols);
        assert.equal(sheet.h,h*Math.ceil((p.last-p.first+1)/v.cols));
        const last=await page.evaluate(({i,cols,rows})=>{
          const d=s=>document.getElementById(s),im=d('sheet'),r=im.getBoundingClientRect();
          const x=(i%cols+.5)/cols,y=(Math.floor(i/cols)+.5)/rows;
          im.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*x,clientY:r.top+r.height*y}));
          return {f:+d('at').value,sec:+d('time').value,max:+d('slider').max,src:d('source').href};
        },{i:p.last-p.first,cols:v.cols,rows:sheet.h/h});
        assert.equal(last.f,p.last);assert.equal(last.max,v.count-1);
        assert(Math.abs(last.sec-p.last/v.rate)<.00051);
        assert.equal(new URL(last.src).hash,'#t='+last.sec.toFixed(3));
        count=p.last+1;test.pages++;
      }
      assert.equal(count,v.count);test.frames+=count;
      const marks=await page.evaluate(async()=>{
        const d=k=>document.getElementById(k),click=k=>d(k).click();
        if(!d('right').disabled||!d('next').disabled)throw Error('最后一帧');
        click('head');if(!d('left').disabled)throw Error('第一帧');
        const out=[];
        for(const b of d('cue').querySelectorAll('button')){
          b.click();await d('sheet').decode();
          if(d('at').value!==b.dataset.frame||b.getAttribute('aria-pressed')!=='true')throw Error('帧号');
          out.push({frame:+b.dataset.frame,href:b.nextElementSibling?.href});
        }
        return out;
      });
      for(const {frame,href} of marks){
        test.bookmarks++;
        if(href){
          assert.equal(local(href),path.join(folder,'index.html'));
          const id=new URL(href).searchParams.get('view');
          const r=report.views.find(s=>s.id===id);
          assert.equal(r.source,v.source);assert.equal(r.frame,frame);test.links++;
        }
      }
    }
    for(const width of [1380,390,320]){
      await page.setViewportSize({width,height:835});
      const out=await page.evaluate(async()=>{
        let over=0,selected=0;
        for(const option of document.querySelectorAll('#clip option')){
          const d=s=>document.getElementById(s);
          d('clip').value=option.value;d('clip').dispatchEvent(new Event('change'));
          await d('sheet').decode();d('tail').click();await d('sheet').decode();
          if(+d('at').value!==+d('at').max)throw Error('末页');
          d('time').value='0';d('time').dispatchEvent(new Event('change'));
          if(+d('at').value!==0)throw Error('归零');
          if(+d('at').max>0){
            d('right').click();if(+d('at').value!==1)throw Error('前进');
            d('left').click();if(+d('at').value!==0)throw Error('后退');
          }
          await d('sheet').decode();
          over=Math.max(over,document.documentElement.scrollWidth-innerWidth);selected++;
        }
        return {width:innerWidth,over,selected};
      });
      assert(out.over<=1,JSON.stringify(out));assert.equal(out.selected,test.clips);test.layouts.push(out);
    }
    await guard(page);
    await page.close();
  }finally{await browser.close()}
  assert.deepEqual(test.errors,[]);
  fs.writeFileSync(path.join(folder,'timeline-check.json'),JSON.stringify(test,null,1)+'\n');
  console.log(JSON.stringify(test));
}
run().catch(e=>{console.error(e);process.exitCode=1});
