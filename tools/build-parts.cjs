/* 同一份经典脚本拆为可按序载入的文件。file:// 下无需 fetch、模块服务器或网络。
 * 每个分片在 scripts 中占连续区间。去掉严格模式前缀后可按字节拼回完整脚本。 */
'use strict';
const path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const stages=[
 ['engine','core/runtime.js','初始化三维画面'],
 ['finish','scene/campus-plan.js','准备场地与建筑材质'],
 ['field','scene/grounds.js','搭建操场与高一楼'],
 ['senior','scene/senior-entry-details.js','搭建教学楼和校门'],
 ['court','scene/senior-ginkgo.js','布置内院与连廊'],
 ['rooms','scene/courtyard-video.js','布置教室与食堂'],
 ['path','scene/details.js','连接小学部与场地'],
 ['plants','scene/trees.js','布置山坡和树木'],
 ['light','scene/appearance.js','准备光照与水面'],
 ['walk','walking/entrances.js','连接步行路线'],
 ['film','ui/film-poses.js','载入视频机位',true],
 ['photos','ui/photo-poses.js','载入照片机位',true],
 ['plan','ui/plan-tools.js','载入地图与测距工具',true],
 ['ui','ui/site-review.js','整理视角与交互'],
 ['draw','core/start.js','整理显示数据']
];
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function split(code,scripts){
 const keys=stages.filter(([,f])=>scripts.includes(f));
 // 分隔空行计入后一段，逐段拼接仍与整包完全相同。
 const lines=keys.map(([,f])=>code.indexOf('\n// ---------- src/'+f+' ----------\n'));
 if(!keys.length||keys[0][1]!==scripts[0]||lines.some((n,i)=>n<0||i>0&&n<=lines[i-1]))throw Error('构建阶段与源码顺序不符');
 lines[0]=0;lines.push(code.length);
 return keys.map(([id,first,title,defer=false],i)=>{
   const body=code.slice(lines[i],lines[i+1]),pre=i?"'use strict';\n":'';
   const data=pre+body;
   const modules=scripts.slice(scripts.indexOf(first),i+1===keys.length?scripts.length:scripts.indexOf(keys[i+1][1]));
   new vm.Script(data,{filename:id+'.js'});
   return {id,title,defer,data,body,modules,pre};
 });
}
function publish(root,code,scripts,rev,write){
 const parts=split(code,scripts);
 const files=parts.map(({id,title,defer,data,modules,pre})=>{
  const file='dist/parts/'+id+'.js',hash=sha(data);
  write(path.join(root,file),data);
  return {id,title,file,sha256:hash,bytes:Buffer.byteLength(data),prefix:pre,modules,defer};
 });
 const catalog={app:rev,files};
 write(path.join(root,'dist/parts/manifest.json'),JSON.stringify(catalog,null,2)+'\n');
 // 清单内嵌在入口，不另行请求文件。每一段单独取内容指纹。
 return JSON.stringify(files.map(f=>[f.id,f.title,f.sha256.slice(0,16),+f.defer]));
}
module.exports={split,publish};
