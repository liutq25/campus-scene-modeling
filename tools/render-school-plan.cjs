/* 以两张更新俯视图的地面相似变换复拍，不依赖图片文件。实拍、配准点和源文件均留在本机。
 * node tools/render-school-plan.cjs ROOT NEW_FOLDER
 * 模型像素 u=cx+aX+bZ，v=cy-bX+aZ。高度不参与地面配准。
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {loadPage,digest,entry}=require('./render-school-corrections.cjs');
const {reviewModule,chromePath}=require('./review-dependencies.cjs');
const {guard}=require('./walk-senior-main.cjs');
const maps=[
  {id:'sat1',w:716,h:1154,cx:300.342873,cy:602.479184,a:2.610902,b:.628014},
  {id:'sat2',w:988,h:1592,cx:415.439863,cy:831.934055,a:3.605158,b:.865856}
];
function ground({id,w,h,cx,cy,a,b}) {
  const u=w/2-cx,v=h/2-cy,s=Math.hypot(a,b),x=(a*u-b*v)/(s*s),z=(b*u+a*v)/(s*s);
  const camera=new THREE.OrthographicCamera(-w/(2*s),w/(2*s),h/(2*s),-h/(2*s),.1,1100);
  camera.position.set(x,320,z);camera.up.set(b/s,0,-a/s);camera.lookAt(x,0,z);camera.updateMatrixWorld(true);
  const matrix=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  let maxError=0;
  for(const X of [-168,-55.86,0,65])
    for(const Z of [-110,0,46.61,119.28,143,202]){
      const ndc=new THREE.Vector3(X,0,Z).applyMatrix4(matrix);
      maxError=Math.max(maxError,Math.hypot((1+ndc.x)*w/2-(cx+a*X+b*Z),(1-ndc.y)*h/2-(cy-b*X+a*Z)));
    }
  const vis=new Map(),batches=scene.getObjectByName('静态场景分区渲染批次'),crowd=scene.getObjectByName('校园活动人群');
  const fog=scene.fog,ratio=renderer.getPixelRatio(),size=renderer.getSize(new THREE.Vector2());
  const show=(obj,yes)=>{if(obj){vis.set(obj,obj.visible);obj.visible=yes}};
  try{
    if(batches)for(const o of batches.children)show(o,true);
    show(crowd,false);scene.fog=null;
    renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.render(scene,camera);
    return {id,w,h,matrix:matrix.toArray(),maxError,gl:renderer.getContext().getError(),png:renderer.domElement.toDataURL('image/png').split(',')[1]};
  }finally{
    scene.fog=fog;
    for(const [obj,v] of vis)obj.visible=v;
    renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y);
  }
}
async function run(root,dest) {
  const src=path.join(root,'dist/campus.js'),app=digest(src);
  assert(!fs.existsSync(dest),'请保留旧截图并另选新目录');
  fs.mkdirSync(dest,{recursive:true});
  const browser=await reviewModule('playwright').chromium.launch({headless:true,executablePath:chromePath(),args:['--enable-unsafe-swiftshader']});
  try{
    await loadPage(browser,root,null,async(page,warnings,active)=>{
      await guard(page);
      const rows=[];
      for(const m of maps) {
        const {png,...r}=await page.evaluate(ground,m);
        assert(r.maxError<1e-6 && r.gl===0 && r.matrix.every(Number.isFinite));
        const f=path.join(dest,r.id+'.png'),out=Buffer.from(png,'base64');
        assert(out.length>20000 && out.readUInt32BE(16)===m.w && out.readUInt32BE(20)===m.h);
        fs.writeFileSync(f,out,{flag:'wx'});rows.push({...m,...r,sha256:digest(f)});
      }
      assert.equal(app,digest(src));
      if(active.rev)assert.deepEqual(warnings,[]);
      fs.writeFileSync(path.join(dest,'plan.json'),JSON.stringify({app,entry:digest(path.join(root,entry)),guard:true,active,rows,warnings},null,1)+'\n',{flag:'wx'});
      console.log(app.slice(0,12),rows.map(v=>v.maxError));
    });
  }finally{await browser.close()}
}
if(require.main===module)run(...process.argv.slice(2).map(f=>path.resolve(f))).catch(e=>{console.error(e);process.exitCode=1});
module.exports={ground,maps};
