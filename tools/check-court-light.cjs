/* 场内两向镜头及上场的离线浏览器检查，无需影像。使用项目虚拟锁，不请求真实锁。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),out=process.argv[3];
const digest=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const app=()=>digest(path.join(root,'dist/campus.js'));
const guard=async page=>assert(await page.evaluate(()=>window.__virtualPointerLockInstalled===true&&
  [Element.prototype.requestPointerLock,Document.prototype.exitPointerLock,
   Object.getOwnPropertyDescriptor(Document.prototype,'pointerLockElement')?.get]
  .every(f=>typeof f==='function'&&!Function.prototype.toString.call(f).includes('[native code]'))));
async function run(){
 const data={app:app(),virtualPointerLock:true,views:[],errors:[]};
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:896,height:504}});
  p.setDefaultTimeout(120000);
  p.on('pageerror',e=>data.errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error'||/Shader Error/.test(e.text()))data.errors.push(e.text().slice(0,400));});
  p.on('request',r=>{if(/^https?:/.test(r.url()))data.errors.push(r.url());});
  await p.goto(pathToFileURL(path.join(root,'校园运动场场景还原.html')).href+'?perf=high');
  await p.waitForFunction(()=>typeof firstPerson!=='undefined'&&firstPerson?.starts&&
    (!document.getElementById('campusLoading')||document.getElementById('campusLoading').hidden));
  await guard(p);
  const views=await p.evaluate(()=>{
    const C=primaryCourt,P=PRIMARY_COURT,w=896,h=504;
    const shots=[[14.97,P.lower+1.15,-10.35,18.66,P.lower+1.35,0,73.215],
      [21.63,P.lower+1.305,8.642,16.56,P.lower+.46,0,66.226],
      [25.5,P.upper+1.62,1.74,-8,P.upper+.72,0,70],
      [C.group.userData.layout.stairX,P.street+1.62,-14.8,27.29,P.upper,3,70]];
    return shots.map(([x,y,z,a,b,c,fov])=>{
      camera.position.copy(C.world(x,y,z));camera.lookAt(C.world(a,b,c));
      renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=fov;
      camera.near=.06;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
      if(typeof sceneOptimization!=='undefined')sceneOptimization.update();
      renderer.render(scene,camera);
      const gl=renderer.getContext(),raw=new Uint8Array(w*h*4);
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,raw);
      const values=new Set(),lights=[0,0,0,0];
      for(let i=0;i<raw.length;i+=16){
        const gray=(.2126*raw[i]+.7152*raw[i+1]+.0722*raw[i+2]);
        lights[Math.min(3,Math.floor(gray/64))]++;values.add(Math.floor(gray));
      }
      return {error:gl.getError(),colors:values.size,lights,eye:camera.position.toArray(),pixels:renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]};
    });
  });
  for(const [i,{pixels,...v}]of views.entries()){
   assert.equal(v.error,0);assert(v.colors>90&&v.lights.filter(n=>n>4).length>2);
   if(out){
    fs.mkdirSync(out,{recursive:true});
    const f=path.join(out,'court-'+i+'.jpg');fs.writeFileSync(f,Buffer.from(pixels,'base64'));v.hash=digest(f);
   }
   data.views.push(v);
  }
  await p.close();
 }finally{await browser.close();}
 assert.equal(app(),data.app);assert.deepEqual(data.errors,[]);
 if(out)fs.writeFileSync(path.join(out,'views.json'),JSON.stringify(data,null,1)+'\n');
 console.log('夹层渲染通过',data.views.map(q=>q.colors),data.errors.length);
}
run().catch(e=>{console.error(e);process.exitCode=1;});
