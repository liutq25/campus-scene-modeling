/* 单文件随身版由主入口同一份构建产物生成。保留场景、贴图、测距和漫游。
 * 不复制 GLB、项目目录、原视频、外置卫星底图或实拍图册。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const portableName='手机漫游.html';
const sha=content=>crypto.createHash('sha256').update(content).digest('hex');
function read(key){return fs.readFileSync(path.join(root,key),'utf8')}
function portable(){
 const app=read('dist/campus.js'),css=read('dist/styles.css'),engine=require('./build-renderer.cjs').file,lib=read(engine);
 const rev=sha(app).slice(0,16),main=JSON.parse(read('src/manifest.json'));
 let source=app.slice(0,app.lastIndexOf('//# sourceMappingURL='));
 if(!source||/<\/script\b/i.test(app+lib)||/<\/style\b/i.test(css))throw Error('内嵌内容不完整');
 const blocks=require('./build-parts.cjs').split(source,main.scripts).map(({id,title,defer,data})=>{
   const attr=defer?' data-later="'+id+'"':' data-key="'+id+'" data-stage="'+title+'"';
   return '<script type="application/x-campus-stage"'+attr+'>'+data+'</script>';
 });
 const html=read(main.entry);
 if(!html.includes('data-scene-rev="'+rev+'"'))throw Error('请先重新构建校园');
 const body=html
   .replace('<link rel="stylesheet" href="dist/styles.css">',()=>'<style>\n'+css+'\n</style>')
   .replace('<script src="'+engine+'" defer></script>',()=>'<script>window.campusPortable=true;\n'+lib+'\n</script>')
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
