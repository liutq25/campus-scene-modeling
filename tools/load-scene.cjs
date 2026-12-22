/* Execute the offline scene with deterministic Canvas textures, without a browser. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas}=require('./review-dependencies.cjs').reviewModule('@napi-rs/canvas');
module.exports=function loadScene(file,appearance='original'){
 const elements=new Map(),events=new Map();
 const target=id=>({style:{},classList:{add(){},remove(){}},appendChild(){},setPointerCapture(){},releasePointerCapture(){},addEventListener(type,fn){events.set(id+':'+type,fn);}});
 const element=id=>{if(!elements.has(id))elements.set(id,target(id));return elements.get(id);};
 const math=Object.create(Math);let seed=341219;math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const sandbox={console,Math:math,Uint8Array,Uint16Array,Uint32Array,Float32Array,requestAnimationFrame(){},
  window:Object.assign(target('window'),{innerWidth:1200,innerHeight:800,devicePixelRatio:1}),
  location:{hash:'#east-entry-bridge',search:'?appearance='+appearance},
  document:Object.assign(target('document'),{body:element('body'),getElementById:element,createElement:tag=>tag==='canvas'?createCanvas(1,1):element(tag)})};
 const ctx=vm.createContext(sandbox),html=fs.readFileSync(file,'utf8');
 const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(m=>{const src=/\bsrc=["']([^"']+)["']/.exec(m[1]);return src?fs.readFileSync(path.resolve(path.dirname(file),src[1]),'utf8'):m[2];});
 scripts.forEach((s,i)=>{vm.runInContext(s,ctx,{timeout:60000});if(i===0)vm.runInContext(`THREE.WebGLRenderer=class{constructor(){this.domElement=document.getElementById('canvas');this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>4};}setPixelRatio(){}setSize(){}setClearColor(){}render(){}};`,ctx);});
 const objects=vm.runInContext('({THREE,scene,camera,view})',ctx);objects.scene.updateMatrixWorld(true);
 return {...objects,ctx,get:s=>vm.runInContext(s,ctx)};
};
