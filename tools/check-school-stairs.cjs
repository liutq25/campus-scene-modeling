/* 同一行走胶囊，逐段核查走廊横穿、桥头折返、楼梯中心及两侧上下行。
 * --baseline 只读取改动前快照，记录原有阻挡。其它模式不改变相机、控制器或碰撞开关。
 */
'use strict';
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),base=process.argv.includes('--baseline');
const dir=base?path.join(root,'.scene-review/stair-fit/before'):root;
const quick=process.argv.includes('--quick');
const out=process.argv.find(x=>x.endsWith('.json'))||'.scene-review/stair-fit/walk.json';
const {get,scene,THREE:T}=require('./load-scene.cjs')(path.join(dir,require('../src/manifest.json').entry),'all');
const world=get('firstPerson.getWorld()'),senior=get('seniorWorldPoint'),lake=get('eastCourtPlanPoint');
const V=(x,y,z)=>new T.Vector3(x,y,z);
const east=(x,y,z)=>{const [u,v]=lake(x,z);return V(u,y,v);};
const round=x=>Math.round(1000*x)/1000,vec=v=>v.toArray().map(round);
const failures=[],galleries=[],paths=[],checks=[],sampleFailures=[],guards=[];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function failure(label,requested,pos,reason){
  failures.push({label,requested:vec(requested),actual:vec(pos),reason});
  return false;
}
function atStart(label,p){
  const actor=world.createBody(p),y=world.support(p.x,p.z,p.y+.115,p.y-.12);
  if(!Number.isFinite(y)){failure(label,p,p,'起点无楼板');return;}
  actor.position.y=y;world.resolve(actor.position);
  if(actor.position.distanceTo(p)>.076){failure(label,p,actor.position,'起点与模型相交');return;}
  return actor;
}
function move(label,actor,q,flat=false){
  const p=actor.position,n=Math.ceil(dist(p,q)/.036)+20;
  for(let i=0;i<n;i++){
    const d=dist(p,q);if(d<.008)break;
    const k=Math.min(.036,d)/d;
    world.move(actor,(q.x-p.x)*k,(q.z-p.z)*k,.011);
    if(flat&&Math.abs(p.y-q.y)>.075)return failure(label,q,p,'途中离开楼板');
  }
  if(dist(p,q)>.056)return failure(label,q,p,'途中受阻');
  if(!actor.grounded||Math.abs(p.y-q.y)>(flat?.063:.195))return failure(label,q,p,'到达高度异常');
  return true;
}
function testRoute(label,pts,flat=false,back=true){
  const actor=atStart(label,pts[0]);if(!actor)return false;
  const all=back?pts.slice(1).concat(pts.slice(0,-1).reverse()):pts.slice(1);
  for(const p of all)if(!move(label,actor,p,flat))return false;
  return true;
}
// 沿教学楼的方向横穿，走道中间、贴桥一侧和教室一侧分别试走。
// 南端同时覆盖两侧栏板，北端从办公室或横向门洞向东走至相邻教室。
for(const y of [7.24,10.84]){
  for(const north of [true,false]){
    const id=(north?'北口':'南口')+(y<10?'二层':'三层');
    const zList=north?[43.34,43.65,44,44.28,44.54]:[75.53,75.85,76.07,76.34,76.63];
    const span=north?[74.08,81.96]:[71.08,80.66];
    for(const z of zList){
      const label=id+'横穿 '+z;
      const pts=span.map(x=>east(x,y,z));
      const ok=testRoute(label,pts,true);
      galleries.push({id,z,span,ok});
    }
    const approach=north?[[75.22,55.3],[76.49,53.4],[76.49,46.4],[76.39,44.18],[81.96,44.18],[81.96,41.60]]:
      [[75.24,69.34],[75.24,75.86],[80.66,75.86],[80.66,78.35]];
    for(const [k,approachRoute] of [approach,...(north?[]:[[[75,70.51],[75,75.86],[72.56,75.86],[72.56,78.37]]])].entries()){
      const ok=testRoute(id+'桥面转入教室'+(k+1),approachRoute.map(([x,z])=>east(x,y,z)),true);
      paths.push({id,approach:approachRoute,ok});
    }
  }
}
const inventory={};
if(!base&&!quick){
  const {flights,point}=get('schoolStairs');
  const stairs=Object.groupBy(flights,f=>f.id);
  const expected={'east-entry':20,'east-vent':96,'east-north':22,'east-upper':48,'east-west':120,'east-south':120,'east-round':48,
    'senior-east':132,'senior-center':122,link:10};
  assert(!stairs['senior-west'],'临街天台不得恢复梯跑');
  assert.deepEqual(Object.keys(stairs).sort(),Object.keys(expected).sort());
  const seen={},supports={};
  scene.traverse(o=>{
    if(!o.isMesh||o.userData.renderBatch)return;
    for(const item of o.userData.parts||[o.userData]){
      const data=item.flightTread;
      if(!data)continue;
      if(data===true){
        const name=item.name||o.name;
        supports[name]=(supports[name]||0)+1;
        continue;
      }
      assert(data.id,'未登记的梯段');
      seen[data.id]=(seen[data.id]||0)+1;
    }
  });
  // 另核门阶、踏步前沿与平台。它们只有落脚标记，不是 schoolStairs 的编号梯跑。
  assert.deepEqual(supports,{
    '高中入口临街宽阶':10,'天井双侧登高石阶':54,'石阶浅灰前沿':64,
    '年级门厅低阶':1,'年级门厅高阶':1,'年级门厅进深平台':1,
    '小场白楼门廊平台':1,'白楼两级踏台外级':1,'白楼两级踏台内级':1,'白楼首层回折外廊基座':1,'白楼右廊六级踏面':6,
    '临场彩梯石踏面':18,'临路楼梯口进深平台':1,'中井浅色梯级':80,
    '内场看台短阶':108,'台口两端木短阶':12,
    '池后高段步道':1,'池沿环形步面':1,'环道侧边短阶':4,'馆侧池口第一步':1,
    '体育馆双层入口平台':1,'体育馆广场宽阶':10,'直梯第一步前沿':1,
    '高一二楼廊口齐平休息板':1,'高一二楼至平台实体踏步':16,
    '高一平台东侧贴边石阶踏步':24,'高一平台东侧贴边石阶防滑踏面':24,
    '高一平台后沿连接细阶踏步':6,'高一平台后沿连接细阶防滑踏面':6
  });
  // 双塔复用实体踏步，标高及其 48 跑往返另见 check-rear-towers.cjs。
  assert.deepEqual(seen,{...expected,'rear-west':264,'rear-east':264});
  Object.assign(inventory,{supports,flights:seen});
  assert.deepEqual(stairs['east-north'].map(f=>[f.floor,f.lane,f.count]),[[4,0,22]]);
  assert.deepEqual(Array.from(get('eastMarked.wells["east-north"].vacancies')),[5]);
  // 从短桥侧面推向空边，区别于沿楼梯中心线正常上下。
  // 转弯方向也要检查。顶层原本正对上一层的下半跑，该处不应再开口。
  const blocked=(name,p,heading)=>{
    const actor=atStart(name,p);if(!actor)return;
    const step=heading.clone().setY(0).normalize().multiplyScalar(.033);
    let error=0,air=0;
    for(let k=0;k<48;k++){
      world.move(actor,step.x,step.z,.01);
      error=Math.max(error,Math.abs(actor.position.y-p.y));
      if(!actor.grounded)air++;
    }
    const end=actor.position,reach=end.clone().sub(p).dot(step.clone().normalize());
    const ok=reach>=-.01&&reach<1.02&&error<.065&&air===0;
    if(!ok)failure(name,p,end,'短桥护栏漏挡或站位异常');
    guards.push({name,start:vec(p),end:vec(end),reach:round(reach),error:round(error),air,ok});
  };
  for(const y of [7.22,10.82]){
    for(const z of [45.52,45.79,46.08,48.88])
      blocked('短桥侧边 '+y+' / '+z,V(z<48?106.46:106.20,y,z),V(-1,0,0));
    for(const z of [45.36,46.2,47.1])
      blocked('短桥后沿 '+y+' / '+z,V(106.63,y,z),V(1,0,0));
    for(const x of [101.5,102.6,103.8,104.8])
      blocked('短桥北转角 '+y+' / '+x,V(x,y,44.3),V(0,0,1));
  }
  const f3=stairs['east-round'][2],dir=point(f3,1).sub(point(f3,0)).setY(0).normalize();
  for(const s of [-.27,0,.26])
    blocked('短桥三层上行截止 '+s,point(f3,0,s).setY(10.82).addScaledVector(dir,-.64),dir);
  for(const [id,all] of Object.entries(stairs)){
    const bad=failures.length;
    let heights=0;
    for(const f of all){
      for(let i=0;i<f.count;i++){
        const q=point(f,(i+.5)/f.count),top=point(f,(i+1)/f.count).y;
        const y=world.support(q.x,q.z,top+.29,top-.29);
        if(!Number.isFinite(y)||Math.abs(y-top)>.022)
          sampleFailures.push({id,floor:f.floor,lane:f.lane,index:i+1,goal:round(top),actual:round(y),q:vec(q)});
        heights++;
      }
    }
    const route=(offset)=>{
      const pts=[];
      for(const [i,f] of all.entries()){
        const a=point(f,0,offset),b=point(f,1,offset);
        const dir=b.clone().sub(a).setY(0).normalize();
        const lower=a.clone().addScaledVector(dir,-.48);
        const upper=b.clone().addScaledVector(dir,.55);
        // 控制器在胶囊前沿提前探测上一级。只在平台上对脚底标高作断言，
        // 所有踏面中央的独立取样另行校验，避免用鼻口两侧的不同高度判定错层。
        pts.push(lower,upper);
      }
      return pts;
    };
    for(const off of [0,-.18,.18]){
      const path=route(off);
      testRoute(id+' 连续上下 '+off,path);
    }
    assert.equal(heights,expected[id]);
    checks.push({id,flights:all.length,treads:heights,start:vec(point(all[0],0)),end:vec(point(all.at(-1),1)),
      connected:bad===failures.length});
  }
  const sPaths=[],link=(id,pts)=>{
    const ok=testRoute(id,pts,true);
    sPaths.push({id,ok});
  };
  for(let i=0;i<7;i++){
    const y=i?5.05+3.36*(i-1):2.035;
    const mapped=pts=>pts.map(([x,z])=>senior(x,y,z));
    link('高三东侧穿院廊第'+(i+1)+'层',mapped([[50.77,1.84],[50.77,7.64],[55.68,7.64],[55.68,13.37],[50.77,13.37],[50.77,19.82]]));
    if(i<2)link('马路端同层廊'+(i+1),mapped([[-50.72,1.1],[-50.72,20.1]]));
    if(i===4)link('马路端五楼天台',mapped([[-38,1.1],[-44,1.1],[-44,21.42],[-38,21.42]]));
    if(i===2||i===3)for(const front of [true,false]){
      const z=front?1.1:21.42,d=front?2.97:18.51;
      link((front?'前排':'后排')+'分离挑台'+(i+1),mapped([[-38,z],[-44,z],[-44,d],[-53,d]]));
      // 会议室和院侧廊已经连通。在实墙上查拦挡，原先的开口位置改查双向整段。
      for(const x of i===2?[-51.66,-43.53,-40]:[-40])
        link('临街跨翼 '+(i+1)+' / '+x,mapped([[x,d],[x,front?18.51:2.97]]));
      for(const x of [-55,-48,-44.98,i===2?-46.52:-44])
        blocked('分离挑台尽头'+i+'/'+x,senior(x,y,front?4.54:17.0),senior(x,y,front?6:15).sub(senior(x,y,d)));
    }
    link('中央连廊至梯口第'+(i+1)+'层',mapped([[-18,10.52],[i?-23.24:-21.906,10.52],...(i?[[-23.24,13],[-18,13]]:[])]));
    link('保留中央直通轴线第'+(i+1)+'层',[[-18,1.88],[-18,10.75],[-18,20.2]]
      .map(([x,z])=>senior(x,y,z)));
  }
  link('二排南梯原洞口改平廊',[[-14.1,31.6],[-9.07,31.6],[-5.03,31.60]].map(([x,z])=>senior(x,5.05,z)));
  for(let i=0;i<5;i++){
    const y=3.64+i*3.6;
    link('通风孔梯间进入北外廊'+(i+1),[[71.33,42.80],[71.33,44.1],[80.46,44.1]].map(([x,z])=>east(x,y,z)));
  }
  const entrance=get('SENIOR_ENTRY');
  for(let i=0;i<entrance.steps;i++){
    const p=senior(entrance.centerX,0,entrance.centerZ-entrance.outerRZ+(i+.5)*entrance.tread);
    const targetY=entrance.baseY+(i+1)*entrance.rise;
    const v=world.support(p.x,p.z,targetY+.3,targetY-.3);
    assert(Math.abs(v-targetY)<.01,'高三阶面 '+i);
  }
  const start=failures.length;
  for(const x of [-20.35,-18,-15.65])testRoute('高三入口广场到门厅 '+x,[senior(x,.075,-27.88),senior(x,2.035,-7.35)]);
  checks.push({id:'senior-entry',treads:entrance.steps,flights:1,connected:start===failures.length});
  paths.push(...sPaths);
}
const app=crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,'dist/campus.js'))).digest('hex');
const report={base,app,inventory,galleries,paths,checks,guards,failures,sampleFailures};
const target=path.resolve(root,out);fs.mkdirSync(path.dirname(target),{recursive:true});
fs.writeFileSync(target,JSON.stringify(report,null,2)+'\n');
console.log('桥头横穿',galleries.filter(g=>g.ok).length,'/',galleries.length,'转弯进门及梯口通道',paths.filter(g=>g.ok).length,'/',paths.length,
  '楼梯',checks.length,'短桥护栏',guards.filter(g=>g.ok).length,'/',guards.length,
  '通行失败',failures.length,'踏面标高异常',sampleFailures.length);
console.log(JSON.stringify(failures.slice(0,20)));
console.log(JSON.stringify(sampleFailures.slice(0,10)));
if(!base){assert.equal(failures.length,0);assert.equal(sampleFailures.length,0);}
