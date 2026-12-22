// 仅供本地校核脚本使用。离线浏览不依赖这些 Node 包。
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
function virtualPointerLockInit(){
  if(window.__virtualPointerLockInstalled)return;
  window.__virtualPointerLockInstalled=true;
  let lockedEl=null;
  const notify=()=>queueMicrotask(()=>document.dispatchEvent(new Event('pointerlockchange')));
  Object.defineProperty(Document.prototype,'pointerLockElement',{configurable:true,get(){return lockedEl;}});
  Element.prototype.requestPointerLock=function(){
    if(lockedEl!==this){lockedEl=this;notify();}
  };
  Document.prototype.exitPointerLock=function(){
    if(lockedEl!==null){lockedEl=null;notify();}
  };
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&lockedEl!==null){lockedEl=null;notify();}
  },true);
}
function wrapPlaywright(pw){
  if(!pw||!pw.chromium||pw.chromium.__clipGuardWrapped)return pw;
  const origLaunch=pw.chromium.launch.bind(pw.chromium);
  pw.chromium.launch=async function(options){
    const browser=await origLaunch(options);
    if(!options||options.headless!==false){
      const origNewPage=browser.newPage.bind(browser);
      browser.newPage=async function(pageOpts){
        const page=await origNewPage(pageOpts);
        await page.addInitScript(virtualPointerLockInit);
        return page;
      };
      const origNewContext=browser.newContext.bind(browser);
      browser.newContext=async function(ctxOpts){
        const ctx=await origNewContext(ctxOpts);
        await ctx.addInitScript(virtualPointerLockInit);
        return ctx;
      };
    }
    return browser;
  };
  pw.chromium.__clipGuardWrapped=true;
  return pw;
}
function reviewModule(name){
  const options={paths:[path.resolve(__dirname,'..'),process.cwd(),
    path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node')]};
  const mod=require(require.resolve(name,options));
  return name==='playwright'?wrapPlaywright(mod):mod;
}
function chromePath(){
  const roots=[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].filter(Boolean);
  const paths=roots.flatMap(root=>['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe'].map(p=>path.join(root,p)));
  return [process.env.CAMPUS_CHROME,...paths].find(p=>p&&fs.existsSync(p));
}
module.exports={reviewModule,chromePath};
