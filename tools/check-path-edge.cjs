/* 沿场边小路的整个入口宽度每 1 cm 一行，逐行每 5 mm 核对实体地面。 */
'use strict';
const root=require('node:path').resolve(process.argv[2]||require('node:path').join(__dirname,'..'));
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {get,THREE:T}=require('./load-scene.cjs')(path.join(root,'校园运动场场景还原.html'));
const w=get('createWalkingWorld()'),p=get('CAMPUS_PLAN.schoolPath'),track=get('TRACK');
const app=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist/campus.js'))).digest('hex');
const r={app,north:p.north,south:p.south,pitchX:.005,pitchZ:.01,profiles:[],samples:0,gaps:0,badRows:0,low:10,high:-10,walks:[]};
for(let i=0;i<=Math.round((p.south-p.north)/.01);i++){
 const z=Math.min(p.south-.001,Math.max(p.north+.001,p.north+i*.01));
 const outer=-Math.sqrt(track.RO**2-Math.max(0,z-track.L/2)**2);
 const n=Math.ceil((outer+.23-p.start)/.005);
 let low=10,high=-10,miss=0,worst=0,voids=0;
 for(let j=0;j<=n;j++){
   const x=p.start+j*.005,h=w.support(x,z,.182,-.10);
   low=Math.min(low,h);high=Math.max(high,h);r.samples++;
   if(h<.137||h>.175||!Number.isFinite(h)){miss++;r.gaps++;voids++;worst=Math.max(worst,voids);}
   else voids=0;
 }
 r.low=Math.min(low,r.low);r.high=Math.max(high,r.high);
 if(miss)r.badRows++;
 r.profiles.push({z,low,high,miss,width:worst*.005});
}
for(const offset of [-1.53,-.92,0,.92,1.53]){
 const z=p.z+offset,end=-Math.sqrt(track.RO**2-Math.max(0,z-track.L/2)**2)+.66;
 const actor=w.createBody(new T.Vector3(end,.14,z)),b=actor.position;
 b.y=w.support(end,z,.21,-.02);w.resolve(b);
 const initial=b.clone();let air=0,ticks=0,up=0,down=0,peak=0,loss=0;
 for(const x of [p.start-.09,end]){
  const gap=()=>Math.abs(x-b.x),max=Math.ceil(gap()/.025)+15;
  for(let j=0;j<max&&gap()>.001;j++){
   const d=Math.min(gap(),.025),a=b.clone();
   w.move(actor,Math.sign(x-b.x)*d,0,d/4);ticks++;
   if(!actor.grounded)air++;
   const dy=b.y-a.y;if(dy>.10)up++;if(dy<-.10)down++;
   peak=Math.max(peak,Math.abs(dy));loss=Math.max(loss,Math.abs(d-Math.abs(a.x-b.x)));
  }
  assert(gap()<.004,'弧线受阻 '+offset);
 }
 r.walks.push({z,air,ticks,up,down,peak,loss,gap:b.distanceTo(initial)});
}
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(r,null,1)+'\n');
console.log('接缝断面',r.profiles.length,'落点',r.samples,'低缝',r.gaps,'最大宽度',Math.max(...r.profiles.map(v=>v.width)));
assert(!r.gaps&&!r.badRows);
for(const v of r.walks)assert(!v.air&&!v.up&&!v.down&&v.peak<.04&&v.loss<.012&&v.gap<.004,JSON.stringify(v));
