/* 在用户主动运行“手机访问.cmd”期间提供单个校园页面。不继承开发服务器的目录访问。
 * 只监听选中的本机私网 IPv4 地址，关闭前台窗口或按 Ctrl+C 即结束。
 */
'use strict';
const http=require('node:http'),os=require('node:os'),path=require('node:path'),fs=require('node:fs');
const crypto=require('node:crypto'),zlib=require('node:zlib');
const portableName='手机漫游.html';
const root=path.resolve(__dirname,'..');
function addresses(net=os.networkInterfaces()){
 const result=[];
 for(const [label,entries] of Object.entries(net)){
  if(/loopback|docker|vmware|wsl|virtualbox|vethernet|hyper-v|vpn|tailscale|zerotier/i.test(label))continue;
  for(const nic of entries||[]){
   if(nic.internal||!(nic.family==='IPv4'||nic.family===4))continue;
   if(!/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(nic.address))continue;
   result.push({label,host:nic.address});
  }
 }
 return result;
}
function content(){
 const bytes=fs.readFileSync(path.join(root,portableName));
 const app=fs.readFileSync(path.join(root,'dist/campus.js'));
 const rev=crypto.createHash('sha256').update(app).digest('hex').slice(0,16);
 if(!bytes.includes('data-scene-rev="'+rev+'"')||!bytes.includes('window.campusPortable=true;'))throw Error('请先运行 node tools/build.cjs 更新随身文件。');
 return {bytes,rev};
}
function handler(asset,token){
 const uri='/'+token,full=asset.bytes,small=zlib.gzipSync(full,{level:6});
 return function respond(req,res){
  const base={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
  const target=req.url.split('?')[0];
  if(target!==uri||!['GET','HEAD'].includes(req.method)){
   res.writeHead(404,base);res.end();return;
  }
  const compressed=String(req.headers['accept-encoding']||'').split(',').some(v=>/^\s*gzip\s*(;\s*q\s*=\s*(1(?:\.0+)?|0\.\d*[1-9]\d*))?\s*$/i.test(v));
  const data=compressed?small:full;
  if(compressed)base['Content-Encoding']='gzip';
  res.writeHead(200,{...base,'Content-Type':'text/html; charset=utf-8','Content-Length':data.length,'Vary':'Accept-Encoding',
    'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'"});
  res.end(req.method==='HEAD'?undefined:data);
 };
}
function qr(url){
 // 部分 Node 安装不带 npm。缺少可选二维码工具时仍给出直接访问地址。
 try{
  const location=path.join(path.dirname(process.execPath),'node_modules','npm','node_modules','qrcode-terminal');
  const api=require(location);
  let print='';api.generate(url,{small:true},str=>{print=str});
  return print;
 }catch{return '';}
}
async function run(){
 const net=addresses();if(!net.length)throw Error('未找到可用的局域网 IPv4 地址，请连接与手机相同的家庭网络，或直接传送手机漫游.html。');
 let pick=0;
 if(net.length>1){
  console.log('选择手机所在网络对应的本机网卡');
  net.forEach((i,n)=>console.log('  '+(n+1)+'　'+i.label+'　'+i.host));
  const read=require('node:readline').createInterface({input:process.stdin,output:process.stdout});
  const line=await new Promise(resolve=>read.question('输入序号，直接回车退出　',resolve));
  read.close();if(!line.trim())return;
  pick=Number(line.trim())-1;if(!Number.isInteger(pick)||!net[pick])throw Error('未选择有效网卡，已退出。');
 }
 const {host}=net[pick],asset=content(),token=crypto.randomBytes(12).toString('base64url');
 const server=http.createServer(handler(asset,token));
 server.on('error',e=>{console.error('无法在本机打开手机页面',e.message);process.exitCode=1});
 server.listen(0,host,()=>{
   const url='http://'+host+':'+server.address().port+'/'+token;
   console.log('手机与电脑请使用同一可信网络。用相机扫描或在手机浏览器输入下方地址。');
   const text=qr(url);
   if(text)console.log(text);
   console.log('\n'+url+'\n');
   console.log('校园版本 '+asset.rev+'　仅提供本页，内含场景贴图。请勿转发访问地址。');
   console.log('手机加载完成后即可按 Ctrl+C 或关闭此窗口。刷新时须保持窗口打开。');
 });
}
module.exports={addresses,handler,content,qr};
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1;});
