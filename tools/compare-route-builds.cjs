/* 比对同一校园底版的两个离线构建。固定构图，使用本地 file 页面，输出仅含模型。
 * node tools/compare-route-builds.cjs <旧目录> <新目录> <新输出目录> */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const views=[
 // 名称、所属坐标、宽高画幅、裁框、眼点和目标、纵向视场角及滚转角
 ["approach","从正门走进内院",true,[960,600],null,[[-18,3.655,5.4],[-22.6,3.655,14.6],70,0]],
 ["inside","中央连廊原主梯门口",true,[960,600],null,[[-18.6,3.655,13],[-26.1,3.58,13],68,0]],
 ["turn","半层平台与回程梯段",true,[960,600],null,[[-28.25,5.1625,15.47],[-21.5,5.15,15.47],70,0]],
 ["level","上层梯厅与连廊",true,[960,600],null,[[-20.53,6.67,13.43],[-27.62,6.34344,12.97],70,0]],
 ["unchanged","原马路侧错误梯口",true,[960,600],null,[[-11.952,3.655,28.19],[-12.153,3.78935,33.56],70,0]],
 ["top","两排中轴俯视",true,[960,600],null,[[-40,39.8,17.16],[-19,7.1,14.07],62,0]],
 ["road","沿马路俯视两排教学楼",true,[1016,576],[508,86,461,366],[[-172.86895,108.1789,-32.26218],[-102.55849,59.25599,-30.7576],45.98032,-1.77715]],
 ["roadtest","复核 · 沿马路另一个角度",true,[1016,576],[453,98,488,362],[[-184.92851,109.7527,-28.07516],[-114.79337,60.63719,-26.2511],52.00001,0.76]],
 ["mouth","入口和低梁纵深",false,[1008,567],null,[[-47.0152665,0.5730093,46.4687074],[-80.7067405,-3.5969839,48.3383958],49.2060156,-0.0192038]],
 ["entrytest","台阶前",false,[960,600],null,[[-43.72,1.686,46.69],[-77.2034636,-4.218038,46.69],72,0]],
 ["midtest","直段中部",false,[960,600],null,[[-67.3,0.4,46.67],[-101.2948216,-0.1933818,46.67],72,0]],
 ["bendtest","直段出口前",false,[960,600],null,[[-93.6,0.12,46.75],[-126.2381069,-1.6594225,56.1088265],72,0]],
 ["turntest","折向连廊",false,[960,600],null,[[-99.2,0.1,46.69],[-119.1086508,-2.8632953,74.091907],72,0]],
 ["finaltest","二层外廊",false,[960,600],null,[[-104.9,0.1,52.18],[-138.5285092,-3.4539678,48.6455013],72,0]],
 ["north","原位回望 · 向北",false,[434,772],null,[[-86.375739,1.5940377,14.4947692],[-92.1198154,-1.8914517,-18.8347515],66.1067693,0.2315829]],
 ["south","西道朝南 · 梯口与长孔",false,[540,960],[0,55,540,678],[[-86.1862795,1.5903334,14.311513],[-98.4517992,-3.0943219,45.6740867],69.2741879,-0.4922406]],
 ["pair","场内向西北 · 交界柱和篮架",false,[468,832],null,[[-80.6247158,1.7678389,15.1737663],[-100.2694709,1.1447597,-12.569618],68.6714133,-0.4447941]],
 ["hoops","北端往南 · 直道与篮架列",false,[720,1280],[0,294,720,810],[[-87.9533629,1.691075,-90.6205206],[-96.8353841,1.0159036,-57.8081168],67.0166321,2.6035262]],
 ["green","跨篮球场朝东 · 大操场一侧",false,[468,832],null,[[-88.3972833,1.6006419,22.1939118],[-55.9472114,-1.0771385,12.4050238],62.1483074,3.5163548]],
 ["marks","北端号码与角部开口",false,[468,832],null,[[-87.8199508,1.6023683,-88.6649672],[-101.7174164,3.4827007,-119.6379361],60.7303633,0.9036938]],
 ["rim","篮下向东 · 篮圈和透明板",false,[414,736],[0,0,414,600],[[-86.0359546,1.6267163,21.8480905],[-52.672514,5.6564435,27.0096924],65.4521606,-2.7667843]],
 ["stair","西侧北梯 · 相反斜向",false,[432,768],[0,46,432,594],[[-87.4348139,1.6105111,-28.8418822],[-110.6465402,-2.6190263,-53.3230336],62.4553863,2.3093246]],
 ["outer","东面向内 · 另一条直道",false,[864,490],null,[[-34.93,7.42,24.51],[-68.3549856,5.0009249,30.2474571],46.55,-0.6]],
 ["over","侧上方 · 屋面和道路",false,[576,1016],[0,173,537,419],[[-254.738339,262.4685889,265.9943403],[-240.1319932,238.9279789,246.2840805],38.1631671,-2.2960301]]
];
async function fingerprints(){
 const ref=['高三楼东端连接楼梯间','高三楼西端连接楼梯间','高三楼首层连续柱廊','高二高三之间折线连接楼',
  '高二西侧入口二三层天桥','高二北翼开放楼梯连接处','高二南翼开放楼梯连接处'];
 const encoded=new TextEncoder(),seen=new WeakMap(),matrix=new THREE.Matrix4(),groups={};
 const digest=async values=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',encoded.encode(JSON.stringify(values))))]
   .map(t=>t.toString(16).padStart(2,'0')).join('');
 scene.updateMatrixWorld(true);
 for(const name of ref){
  const base=scene.getObjectByName(name);
  if(!base)throw Error('缺少保留构件 '+name);
  const geometries=[],parts=[];
  base.traverse(o=>{
   if(!o.isMesh||!o.geometry||o.userData.renderBatch)return;
   const g=o.geometry;
   if(!seen.has(g)){
     const arrays=[g.attributes.position,g.attributes.normal,g.attributes.uv,g.index].map(a=>a?Array.from(a.array):[]);
     seen.set(g,digest(arrays));
   }
   const key=geometries.length;geometries.push(seen.get(g));
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    if(o.isInstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld);}
    else matrix.copy(o.matrixWorld);
    parts.push([o.userData.parts?.[i]?.name??o.name,key,matrix.toArray()]);
   }
  });
  const hashes=await Promise.all(geometries);
  if(!parts.length)throw Error('缺少实际构件 '+name);
  groups[name]={parts:parts.length,sha256:await digest(parts.map(([n,key,m])=>JSON.stringify([n,hashes[key],m])).sort())};
 }
 return groups;
}
function pose([id,title,local,size,crop,[eye,target,fov,roll]]){
 const world=p=>local?seniorWorldPoint(...p):new THREE.Vector3(...p);
 const [w,h]=size;
 const viewpoint=world(eye),look=world(target);
 camera.position.copy(viewpoint);camera.up.set(0,1,0);camera.lookAt(look);
 camera.rotateZ(THREE.MathUtils.degToRad(roll));
 camera.fov=fov;camera.near=.06;camera.far=3000;camera.aspect=w/h;
 renderer.setPixelRatio(1);renderer.setSize(w,h,false);
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 sceneOptimization.update();
 if(typeof campusWaterReflection!=='undefined'&&campusWaterReflection){
  campusWaterReflection.tick(0);campusWaterReflection.update(camera,true);
 }
 renderer.render(scene,camera);
 const [x,y,width,height]=crop||[0,0,w,h],c=document.createElement('canvas');
 c.width=width;c.height=height;
 const ctx=c.getContext('2d');ctx.drawImage(renderer.domElement,x,y,width,height,0,0,width,height);
 const a=ctx.getImageData(0,0,width,height).data;let min=255,max=0;
 for(let k=0;k<a.length;k+=100){min=Math.min(min,a[k]);max=Math.max(max,a[k]);}
 if(max-min<8)throw Error('画面缺乏有效像素 '+id);
 return {
  id,title,viewpoint:viewpoint.toArray(),target:look.toArray(),size,crop,fov,roll,
  matrix:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),
  data:c.toDataURL('image/jpeg',.963).split(',')[1]
 };
}
function layout(result){
 const pictures=result.rows.map((r,i)=>{
  const pair=['before','after'].map((v,j)=>'<a href="'+r[v].file+'"><figure><figcaption>'+(j?'更新版':'起始版')+'　↗</figcaption><img alt="'+r.title+'" src="'+r[v].file+'"></figure></a>').join('');
  return '<section id="'+r.id+'"><h2>'+String(i+1).padStart(2,'0')+'　'+r.title+'</h2><div>'+pair+'</div><p>视场 '+r.fov.toFixed(2)+'°　滚转 '+r.roll.toFixed(2)+'°　'+r.size.join(' × ')+'</p></section>';
 }).join('\n');
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>高三楼、风雨场与小学部二楼小路 · 离线版本对比</title>
<style>
body{max-width:1340px;margin:auto;padding:1rem 3%;background:#f2f5f1;color:#183c35;font:16px/1.65 "Microsoft YaHei",sans-serif}
nav{display:flex;flex-wrap:wrap;gap:1.3em;position:sticky;top:0;background:#f2f5f1;padding:1rem 0;border-bottom:1px solid #c5d6ce}
h1{line-height:1.22}h2{font-size:1.2rem}section{padding:12px 22px;margin:1em 0;background:white;border-radius:12px;scroll-margin-top:100px}
div{display:grid;grid-template-columns:1fr 1fr;gap:14px}figure{margin:0}figcaption{background:#785642;padding:4px 10px;color:white}
a+a figcaption{background:#1a665b}img{width:100%;display:block;max-height:80vh;object-fit:contain;background:#edf1ee}a{color:#16695d}
p{font-size:14px;color:#546961}
@media(max-width:680px){div{grid-template-columns:1fr}h1{font-size:24px}nav{font-size:13px;gap:.8rem}section{padding:10px}}
</style>
<h1>主梯、风雨场与小学部低廊</h1>
<p>两栏均为离线模型，按相同的相机矩阵绘制。起始版若缺少通道，原地面或墙面可能遮住机位。点击画面查看原尺寸。</p>
<p>入口脚本指纹　${result.before.slice(0,12)} → ${result.after.slice(0,12)}</p>
<details><summary>核对保留的 ${Object.keys(result.unchanged).length} 组模型</summary>
<p>逐件核对构件名、几何缓冲区和世界变换矩阵。完整哈希见机位数据。</p>
${Object.entries(result.unchanged).map(([n,v])=>'<p>'+n+'　'+v.parts+' 件　'+v.sha256.slice(0,14)+'</p>').join('')}</details>
<nav><a href="#inside">正中连廊</a><a href="#unchanged">二排原梯口</a><a href="#mouth">小学部小路</a><a href="#north">风雨操场</a><a href="report.json">机位数据</a></nav>
${pictures}</html>`;
}
async function main(){
 assert.equal(process.argv.length,5,'请依次指定旧场景目录、新场景目录、未使用的输出目录。');
 const [from,to,out]=process.argv.slice(2).map(f=>path.resolve(f));
 const script=base=>path.join(base,'dist/campus.js'),entry=base=>path.join(base,'校园运动场场景还原.html');
 const r={before:sha(script(from)),after:sha(script(to)),rows:[]};
 assert.notEqual(r.before,r.after,'两个构建没有变化');
 assert(!fs.existsSync(out),'输出目录已存在，请使用新目录。');
 fs.mkdirSync(out,{recursive:true});
 const errors=[];
 const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
 try{
   for(const [side,dir]of [['before',from],['after',to]]){
     const page=await browser.newPage({viewport:{width:1040,height:700},deviceScaleFactor:1});
     try{
      page.setDefaultTimeout(120000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',q=>{if(/^https?:/.test(q.url()))errors.push('非本地资源');});
      await page.addInitScript(()=>{let seed=713181;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};});
      await page.goto(pathToFileURL(entry(dir)).href);
      assert(await page.evaluate(()=>window.__virtualPointerLockInstalled===true&&
       [Element.prototype.requestPointerLock,Document.prototype.exitPointerLock,
       Object.getOwnPropertyDescriptor(Document.prototype,'pointerLockElement')?.get]
       .every(f=>typeof f==='function'&&!Function.prototype.toString.call(f).includes('[native code]'))));
      await page.waitForFunction(()=>typeof sceneOptimization!=='undefined'&&typeof firstPerson!=='undefined'&&
        !firstPerson.active&&(!document.getElementById('campusLoading')||document.getElementById('campusLoading').hidden));
      const refs=await page.evaluate(fingerprints);
      if(side==='before')r.unchanged=refs;
      else assert.deepEqual(refs,r.unchanged,'其他楼梯、入口柱廊或竞赛楼发生偏移');
      for(const [i,v]of views.entries()){
       const {data,...meta}=await page.evaluate(pose,v);
       assert.equal(meta.id,v[0]);
       if(side==='before')r.rows.push(meta);
       else {
        const {before,...old}=r.rows[i];
        assert.deepEqual(meta,old,'同一机位的世界坐标或投影发生变化 '+v[0]);
       }
       const file=meta.id+'-'+side+'.jpg',dest=path.join(out,file);
       fs.writeFileSync(dest,Buffer.from(data,'base64'));
       r.rows[i][side]={file,sha256:sha(dest)};
      }
      assert.equal(r[side],sha(script(dir)));
      console.log(side,views.length,r[side].slice(0,12));
     }finally{await page.close();}
   }
   assert.deepEqual(errors,[]);
   const file=path.join(out,'index.html');
   fs.writeFileSync(file,layout(r));
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(r,null,1)+'\n');
   const gallery=await browser.newPage();
   try{
    await gallery.goto(pathToFileURL(file).href);
    for(const width of [1240,360]){
     await gallery.setViewportSize({width,height:780});
     const count=await gallery.evaluate(async()=>{
       await Promise.all([...document.images].map(i=>i.decode()));
       if(document.documentElement.scrollWidth>innerWidth+1)throw Error('页面超宽');
       return document.images.length;
     });
     assert.equal(count,views.length*2);
    }
   }finally{await gallery.close();}
 }finally{await browser.close();}
 console.log('离线构建对照',r.rows.length,'组。页面和相机矩阵已核对。');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
