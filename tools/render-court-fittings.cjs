/* 夹层下场的两个对向机位、一幅留出画面和两个局部视角。只输出模型画面。
 * node tools/render-court-fittings.cjs 根目录 空的输出目录 [--west]
 * --west 用于仓库初始版没有夹层参数时，使用仓库西场轴位。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {guard}=require('./walk-senior-main.cjs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const out=path.resolve(process.argv[3]||path.join(root,'.scene-review/primary-court/fittings'));
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const app=()=>digest(path.join(root,'dist/campus.js'));
const views=[
 ['green',1152,648,[-166.0287671,-4.8814218,10.2351048],[-150.6948064,-4.2640123,40.5746574],73.2154482,-.0343696],
 ['reverse',987,555,[-157.6772457,-4.7262321,28.5461959],[-176.8467523,-7.64472,.6174931],66.2264293,1.5024937],
 ['drift',830,467,[-157.0761079,-4.7492589,28.6040975],[-170.1242,-13.9920404,-1.4012068],69.4846289,1.1515584],
 ['stripe',766,431,[-157.1296439,-4.7632802,28.446829],[-171.5129808,-11.5616057,-1.6015052],72.101065,.8713747],
 ['cornerline',726,408,[-156.9890824,-4.7333264,28.5760721],[-174.5534173,-9.6638589,-.115111],69.1335958,.5737781],
 ['rails',1024,640,[-159.13,-4.41,18.08],[-151.43,-2.61,13.8],67,0],
 ['mount',1024,640,[-164.12,-4.41,15.38],[-162.36,-3.53,19.45],62,0]
];
function capture({west,views}){
  const x0=typeof PRIMARY_COURT!=='undefined'?PRIMARY_COURT.cx:west?-187.6:-180;
  const transform=([x,y,z])=>[x+(x0+180),y,z];
  return {x0,images:views.map(([id,w,h,eye,look,fov,roll])=>{
    eye=transform(eye);look=transform(look);
    if(typeof campusPose==='function')campusPose(eye,look,fov,roll);
    else {camera.fov=fov;camera.up.set(0,1,0);camera.far=3000;}
    camera.position.fromArray(eye);camera.lookAt(...look);
    if(roll)camera.rotateZ(THREE.MathUtils.degToRad(roll));
    renderer.setPixelRatio(1);renderer.setSize(w,h,false);
    camera.near=.024;camera.aspect=w/h;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    if(typeof sceneOptimization!=='undefined')sceneOptimization.update();
    if(typeof campusWaterReflection!=='undefined'&&campusWaterReflection){
      campusWaterReflection.tick(0);campusWaterReflection.update(camera,true);
    }
    renderer.render(scene,camera);
    if(typeof dirty!=='undefined')dirty=false;
    const vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const gl=renderer.getContext(),err=gl.getError();
    return {id,w,h,eye,look,fov,roll,matrix:vp.toArray(),err,pixels:renderer.domElement.toDataURL('image/png').split(',')[1]};
  })};
}
async function run(){
  assert(!fs.existsSync(out)||fs.readdirSync(out).length===0,'请为每次复拍指定空目录，避免覆盖以前的对照。');
  const proof={app:app(),guard:true,rows:[],errors:[]};
  const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
    page.setDefaultTimeout(120000);
    page.on('pageerror',e=>proof.errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'||/Shader Error/.test(m.text()))proof.errors.push(m.text().slice(0,180))});
    page.on('request',r=>{if(/^https?:/.test(r.url()))proof.errors.push(r.url())});
    await page.addInitScript(()=>{let seed=341219;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};});
    await page.goto(pathToFileURL(path.join(root,'校园运动场场景还原.html')).href+'?perf=high#stair-link');
    await page.waitForFunction(()=>document.getElementById('campusLoading').hidden&&
      (typeof campusFilmTextures==='undefined'||campusFilmTextures.every(t=>t.userData.decoded)));
    await guard(page);
    const {x0,images}=await page.evaluate(capture,{west:process.argv.includes('--west'),views});
    await guard(page);
    proof.courtX=x0;
    assert.equal(proof.app,app());assert.deepEqual(proof.errors,[]);
    fs.mkdirSync(out,{recursive:true});
    for(const {pixels,...row} of images){
      assert.equal(row.err,0);
      const f=path.join(out,row.id+'.png');
      fs.writeFileSync(f,Buffer.from(pixels,'base64'),{flag:'wx'});
      proof.rows.push({...row,sha256:digest(f)});
    }
    await page.close();
  }finally{await browser.close()}
  assert.equal(proof.app,app());assert.deepEqual(proof.errors,[]);
  fs.writeFileSync(path.join(out,'views.json'),JSON.stringify(proof,null,1)+'\n',{flag:'wx'});
  console.log('下场和侧梯',proof.app.slice(0,10),proof.courtX,proof.rows.length,'个机位');
}
run().catch(e=>{console.error(e);process.exitCode=1});
