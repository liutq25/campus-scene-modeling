/* 单文件随身版由主入口同一份构建产物生成。保留场景、贴图、测距和漫游。
 * 不复制 GLB、项目目录、原视频、外置卫星底图或实拍图册。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const portableName='手机漫游.html';
const sha=content=>crypto.createHash('sha256').update(content).digest('hex');
function read(key){return fs.readFileSync(path.join(root,key),'utf8')}
function portable(){
 const app=read('dist/campus.js'),css=read('dist/styles.css'),lib=read('vendor/three-r147.min.js');
 const rev=sha(app).slice(0,16),main=JSON.parse(read('src/manifest.json'));
 const pages=[
   ['core/runtime.js','正在初始化 3D 画面'],
   ['scene/campus-plan.js','正在准备场地和建筑材质'],
   ['scene/grounds.js','正在搭建运动场与风雨操场'],
   ['scene/senior-entry-details.js','正在搭建教学楼和校门'],
   ['scene/senior-ginkgo.js','正在布置内院与连廊'],
   ['scene/courtyard-video.js','正在布置教室与食堂'],
   ['scene/details.js','正在连接小学部与场地'],
   ['scene/trees.js','正在布置山坡和树木'],
   ['scene/appearance.js','正在准备光照与水面'],
   ['walking/entrances.js','正在连接步行路线'],
   ['core/start.js','正在整理显示数据']
 ];
 let source=app.slice(0,app.lastIndexOf('//# sourceMappingURL='));
 if(!source||/<\/script\b/i.test(app+lib)||/<\/style\b/i.test(css))throw Error('内嵌内容不完整');
 const cuts=pages.map(([p])=>source.indexOf('// ---------- src/'+p+' ----------\n'));
 if(cuts.some((n,i)=>n<0||i&&n<=cuts[i-1]))throw Error('构建阶段与源码顺序不符');
 cuts[0]=0;cuts.push(source.length);
 const blocks=pages.map(([file,label],i)=>{
   const code=source.slice(cuts[i],cuts[i+1]);
   new vm.Script(code,{filename:file});
   return '<script type="application/x-campus-stage" data-stage="'+label+'">\n'+(i?"'use strict';\n":'')+code+'</script>';
 });
 const html=read(main.entry);
 if(!html.includes('data-scene-rev="'+rev+'"'))throw Error('请先重新构建校园');
 const body=html
   .replace('<link rel="stylesheet" href="dist/styles.css">',()=>'<style>\n'+css+'\n</style>')
   .replace('<script src="vendor/three-r147.min.js" defer></script>',()=>'<script>window.campusPortable=true;\n'+lib+'\n</script>')
   .replace(/<script id="campusSource"[^>]*><\/script>/,()=>'<meta id="campusSource" data-scene-rev="'+rev+'">\n'+blocks.join('\n'))
   .replace(/<a class="loadingGuide"[^>]*>[^<]*<\/a>/,'')
   .replace('<title>潮阳实验学校 · 高中部三维校园</title>','<title>潮阳实验学校 · 手机漫游</title>');
 if(!body.includes('data-stage=')||/<(?:script|link)\b[^>]*\s(?:src|href)="(?:vendor|dist)\//i.test(body))throw Error('单文件仍包含未嵌入的依赖');
 const target=path.join(root,portableName);
 if(fs.existsSync(target)){
   const previous=read(portableName);
   if(!previous.includes('window.campusPortable=true;'))throw Error('检测到同名文件，请先保留该文件并改名');
   if(previous===body)return target;
 }
 fs.writeFileSync(target,body);
 return target;
}
module.exports={portable,portableName};
if(require.main===module)console.log(portable());
