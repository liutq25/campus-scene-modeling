/* 反读导出的真实顶点、内容指纹与所在页面。通过 --public 可额外检查公开文件没有本地实景图。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||'.'),dir=path.resolve(process.argv[3]||'campus-review/model');
const file=path.join(dir,'campus.glb');
const T=require(path.join(root,'vendor/three-r147.min.js'));
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const gltf=require(require.resolve('gltf-validator',{paths:[__dirname,root,path.join(process.cwd(),'.scene-review/scale/gltf-test')]}));
const sha=p=>crypto.createHash('sha256').update(p).digest('hex');
const summary=read(path.join(dir,'export-report.json')),entry=read(path.join(root,'src/manifest.json')).entry;
const app=sha(fs.readFileSync(path.join(root,'dist/campus.js')));
const magic=fs.readFileSync(file);
assert.equal(magic.readUInt32LE(0),0x46546c67);
assert.equal(magic.readUInt32LE(8),magic.length);
const digest=sha(magic),n=magic.readUInt32LE(12),doc=JSON.parse(magic.subarray(20,20+n)),bin=magic.subarray(28+n);
assert.equal(app,summary.sceneSHA256);assert.equal(digest,summary.sha256);
assert.equal(doc.asset.extras.sceneSHA256,app);assert.equal(doc.asset.extras.metresPerUnit,1);
assert(fs.readFileSync(path.join(root,entry),'utf8').includes('data-scene-rev="'+app.slice(0,16)+'"'));
const privateNames=doc.images.filter(t=>/^(?:视频局部|照片局部)/.test(t.name||'')).length;
if(process.argv.includes('--public'))assert.equal(privateNames,0);
const meshNodes=doc.nodes.filter(o=>o.mesh!==undefined);
const index=new Map();
for(const o of meshNodes){
 const key=o.name.replace(/__\d+$/,'');
 if(!index.has(key))index.set(key,[]);index.get(key).push(o);
}
const round=x=>Math.round(x*100000)/100000,xyz=p=>p.toArray().map(round),near=(a,b,e=.0005)=>assert(Math.abs(a-b)<e,a+' vs '+b);
const rows={},tops={},identities={};
function sample(k,count,yaw=0){
 const nodes=index.get(k)||[];assert.equal(nodes.length,count,k);
 const a=yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),points=[];
 const boxes=[];
 for(const o of nodes){
   const m=new T.Matrix4().compose(new T.Vector3(...o.translation),new T.Quaternion(...o.rotation),new T.Vector3(...o.scale));
   const bounds=new T.Box3(),local=new T.Box3(),v=new T.Vector3();
   const verts=[];let highEdge=null,lowEdge=null;
   for(const p of doc.meshes[o.mesh].primitives){
     const a=doc.accessors[p.attributes.POSITION],bv=doc.bufferViews[a.bufferView];
     assert.equal(a.componentType,5126);
     for(let j=0;j<a.count;j++){
       const q=(bv.byteOffset||0)+(a.byteOffset||0)+j*(bv.byteStride||12);
       v.set(bin.readFloatLE(q),bin.readFloatLE(q+4),bin.readFloatLE(q+8)).applyMatrix4(m);
       // 斜板最右点在底面。直接取上表面两端的真实顶点，不组合包围盒极值。
       if(!highEdge||v.y>highEdge.y+1e-6||(Math.abs(v.y-highEdge.y)<1e-6&&v.x>highEdge.x))highEdge=v.clone();
       if(!lowEdge||v.x<lowEdge.x-1e-6||(Math.abs(v.x-lowEdge.x)<1e-6&&v.y>lowEdge.y))lowEdge=v.clone();
       bounds.expandByPoint(v);local.expandByPoint(new T.Vector3(v.x*c-v.z*s,v.y,v.x*s+v.z*c));
       verts.push([v.x,v.y,v.z].map(x=>Math.round(x*1000)).join(','));
     }
   }
   assert(!bounds.isEmpty());
   points.push(sha(verts.sort().join(' ')));
   boxes.push({...(k.includes('坡')||k==='小路转角平台'?{high:xyz(highEdge),low:xyz(lowEdge)}:{}),lo:xyz(bounds.min),hi:xyz(bounds.max),center:xyz(bounds.getCenter(new T.Vector3())),size:xyz(local.getSize(new T.Vector3()))});
 }
 rows[k]=count;
 if(count)identities[k]=sha(points.sort().join(' '));
 return boxes;
}
for(const k of ['内院西端上半跑实体踏步','内院西端下半跑实体踏步','二排南侧楼梯踏步','西端楼梯弧形红砖栏板',
 '内院西端楼梯斜跑底板','内院西端楼梯半层休息平台','西端两跑之间的梯井隔墙','西端弧台折角白柱',
 '小学部场边缓坡','小学部坡边横杆','小学部坡道立柱','小学部缓坡引导栏'])sample(k,0);
const order=(a,b)=>a.hi[1]-b.hi[1];
for(const k of ['临街连廊弧边红砖','临街连廊内院白柱','临街连廊外侧通高柱','退台廊下白柱','小场西廊后壁','临街连廊平屋面','临街端廊顶部屋面','临街端廊白色实墙','临街端廊外框顶梁'])sample(k,0);
sample('夹层西口通坪',1);
const floors=sample('临街连廊整层通板',2,-2.8).sort(order);
const detailed=read(path.join(root,'src/manifest.json')).scripts.includes('scene/classroom-layout.js');
const nominal=detailed?[2.035,5.05,8.41,11.77,15.13]:[2.035,5.05,8.4083333,11.7666667,15.125];
for(const n of [3,4,5]){
  const d=sample('临街'+n+'楼前排延伸台',1,-2.8)[0],other=sample('临街'+n+'楼后排延伸台',1,-2.8)[0];
  near(d.hi[1],other.hi[1]);
  assert(other.lo[2]-d.hi[2]>9,'三、四楼分区板有重叠');
  floors.push(d);
}
near(sample('五楼双排贯通天台',1,-2.8)[0].hi[1],nominal[4]);
tops.levels=floors.map(o=>o.hi[1]);
nominal.forEach((h,i)=>near(tops.levels[i],h));
const topRun=sample('高二四至五层单向直跑踏步',22).sort(order);
near(topRun[0].hi[1],14.44+3.6/22);near(topRun.at(-1).hi[1],18.04);
assert(topRun[0].center[2]>topRun.at(-1).center[2]+6);
sample('高二连接处双跑楼梯踏步',240);
const upper=sample('短桥三至五楼折返梯踏步',48).sort(order);
upper.forEach((r,i)=>near(r.hi[1],10.82+(i+1)*.15));
for(const key of ['长窗房步道侧墙','穿楼通道东侧墙','低层桥口梯井外缘窄楼板','退台临街扶手',
   '退台栏杆细柱','临街连楼平屋面盖板','高三楼外挑楼端部窗带','食堂售饭隔墙与不锈钢柜台'])sample(key,0);
sample('高二北楼林端顶板',1);
sample('高二东端圆弧楼梯平台',2);
sample('北厅至东厅连续地坪',1);
sample('临街白墙内嵌双窗',4,-2.8);
sample('东端弧台直肩浅色内衬',12,-2.8);
for(const [key,value]of [['临街连廊直线红砖栏板',1],['会议室连续地面',1],['会议室敞开木门',8],['会议室内院采光窗',4],['会议室软座椅垫',12],['临街3楼会议室外通廊',1],['临街4楼会议室外通廊',1]])sample(key,value,-2.8);
near(sample('会议室连续地面',1,-2.8)[0].hi[1],nominal[2]);
for(const f of [3,4])near(sample('临街'+f+'楼会议室外通廊',1,-2.8)[0].hi[1],nominal[f-1]);
near(sample('会议室吸音吊顶',1,-2.8)[0].lo[1],nominal[4]-.308);
tops.eastUpper=upper.map(t=>t.hi[1]);
sample('通风孔梯间水磨石踏步',96);
// 旧精简版湖岸轴距较短。新公开版沿用完整平面，不能用照片数量推断几何。
sample('首层食堂四座餐桌与凳',0);
const dining=sample('首层食堂不锈钢长桌连凳',detailed?51:45);
sample('食堂梁间白色吊扇',22);
assert(dining.every(o=>o.size[1]>.71&&o.size[1]<.8));
assert(dining.filter(o=>Math.max(o.size[0],o.size[2])>1.63).length>=20);
sample('南岸洗碗槽排水口',detailed?11:10);
const mainStairs=sample('中央连廊西侧梯踏步',122,-2.8).sort((a,b)=>a.hi[1]-b.hi[1]);
const tripZ=([x,y,z])=>Math.sin(-2.8*Math.PI/180)*(x+3.2)+Math.cos(-2.8*Math.PI/180)*(z-132);
for(let k=0;k<122;k++){
 const m=mainStairs[k];near(tripZ(m.center),k<12||(k-2)%20<10?10.52:13);
 if(k<12)near(m.hi[1],2.035+(3.5425-2.035)*(k+1)/12);
}
sample('主梯首层回跑下挡墙',0);sample('主梯首层入口收口',0);sample('主梯左侧梯下封边',0);
sample('楼梯入口枣红门垛',2);sample('梯口门垛下段',2);sample('金字 · 法古今完人',1);sample('金字 · 养天地正气',1);
sample('主梯首级枣红垫',1);sample('展板落地窄脚',6);sample('首层小幅字画',2);
near(tripZ(sample('西主楼梯一楼门上过梁墙',1,-2.8)[0].center),11.782);
sample('五楼饮水柜柜身',2);sample('五楼梯侧红色灭火器箱',1);
sample('中轴梯层号 5F',1);sample('饮水柜水嘴',20);sample('主梯磨石斜压顶',13);
// 主梯首跑贴门，其上五层的两跑改为十条实体墙裙。检查两侧材料，避免漏一侧或重复旧栏板。
sample('中轴梯贴墙裙板',10);
for(const side of ['梯段连续斜栏板','梯段斜栏板内侧踢脚','白压顶下缘滴水线'])sample(side,29);
sample('中轴梯层号 4F',1);sample('四楼饮水柜柜身',2);
sample('中轴梯左墙枝叶画心',12);sample('中轴梯左墙画框',12);
// 按导出实体核对右墙画心、木框和对应踏步。单数画框曾穿过整层平台，单看数量发现不了。
const tripX=([x,y,z])=>(Math.cos(-2.8*Math.PI/180)*(x+3.2)-Math.sin(-2.8*Math.PI/180)*(z-132))/.90;
const frames=sample('中轴梯转角画框',10,-2.8).sort(order);
const prints=sample('中轴梯转角扇面',10,-2.8).sort(order);
const notices=sample('半层梯转角红绿提示',5,-2.8).sort(order);
tops.stairArt=frames.map((frame,i)=>{
 const level=Math.floor(i/2),which=i%2?8:3;
 const tread=mainStairs[22+level*20+which-1],art=prints[i],notice=notices[level];
 near(tripX(frame.center),tripX(tread.center));near(tripZ(frame.center),9.406);
 near(frame.center[1]-tread.hi[1],1.584);
 near(tripX(art.center),tripX(frame.center));near(art.center[1],frame.center[1]);
 near(tripZ(art.center)-tripZ(frame.center),.025);
 assert(art.lo[1]>frame.lo[1]&&art.hi[1]<frame.hi[1]);
 const entrance=mainStairs[21+level*20],landing=mainStairs[31+level*20];
 assert(frame.lo[1]>entrance.hi[1]+1.5&&frame.hi[1]<entrance.hi[1]+3.25);
 near(notice.center[1]-landing.hi[1],1.592);near(tripX(notice.center),-28.034);
 return {floor:level+2,step:which,height:round(frame.center[1]-tread.hi[1]),center:frame.center};
});
sample('主梯半层瓷面矮栏',6);sample('主梯半层磨石压顶',6);
if(index.has('高一二楼廊口齐平休息板')||read(path.join(root,'src/manifest.json')).scripts.includes('ui/plan-tools.js')){
  const y=sample('高一二楼廊口齐平休息板',1)[0].hi[1];
  near(y,6.2);
  const run=sample('高一二楼至平台实体踏步',16).sort(order).reverse();
  run.forEach((t,i)=>near(t.hi[1],y-2.8*(i+1)/17));
  const deck=sample('卫星轮廓平台连续屋面',1)[0];
  near(deck.hi[1],3.4);near(run.at(-1).hi[1]-deck.hi[1],2.8/17);
  const back=sample('高一平台后沿连接细阶踏步',6).sort(order);
  near(back.at(-1).hi[1],deck.hi[1]);
  tops.junior={landing:y,roof:deck.hi[1],steps:run.map(t=>t.hi[1]),rear:back.map(t=>t.hi[1])};
}
for(const s of ['上','下'])sample('内院东端'+s+'半跑实体踏步',66,-2.8);
const cloth=sample('内院走廊红色励志横幅',10,-2.8);
tops.cloth=cloth.map(o=>[o.size[0],o.size[1],...o.center]);
assert.equal(cloth.filter(o=>Math.abs(o.size[0]-22.65)<.01).length,5);
assert.equal(cloth.filter(o=>Math.abs(o.size[0]-24.65)<.01).length,5);
sample('高三内院横幅系带',75);
const plate=sample('校名石整板背衬',1)[0];
sample('石牌分板与刻槽',25);sample('石牌近黑基脚',1);
tops.lettering=[];
for(const w of '潮阳实验学校'){
 const parts=sample('校名阴刻金字·'+w,w==='学'?2:1);
 const g={center:[0,1,2].map(i=>round((Math.min(...parts.map(b=>b.lo[i]))+Math.max(...parts.map(b=>b.hi[i])))*.5))};
 assert(g.center[0]<plate.center[0]);
 tops.lettering.push(g.center);
}
for(let i=1;i<tops.lettering.length;i++)assert(tops.lettering[i][2]>tops.lettering[i-1][2]);
// 退役构件须在导出文件中消失，入口坡率由三段板的实际顶点独立读回。
for(const name of ['风雨操场至天井下行梯','风雨操场至天井下行梯防滑带','天井下行梯扶手',
  '小路栏杆竖管','入口金属护栏横管','转角短栏杆','转角短扶手'])sample(name,0);
sample('校门侧外梯上段踏步',26);sample('校门侧外梯下段踏步',24);
sample('校门侧通往前庭的平廊铺装',1);sample('校门侧平廊外缘找坡',1);
const approach=sample('小学部小路入口踏步',2).sort(order);
near(approach[0].hi[1],-.03);near(approach[1].hi[1],.14);
const profileBoards=['两级下方入口坡面','低廊门内接坡','低廊连续缓坡','小路转角平台'].map(n=>sample(n,1)[0]);
const grades=profileBoards.map(b=>b.high);
for(let i=0;i<3;i++)for(const axis of [0,1])near(profileBoards[i].low[axis],grades[i+1][axis]);
near(grades[0][1],-.2);near(grades[3][1],-1.52);
tops.passage={steps:approach.map(b=>b.hi[1]),grades,angles:[]};
for(let i=0;i<3;i++){
  const [x,y]=grades[i],[x1,y1]=grades[i+1];
  const a=Math.atan2(y-y1,x-x1)*180/Math.PI;near(a,i<2?10:.54919,.002);
  tops.passage.angles.push(round(a));
}
const corner=sample('小路转角直下操场踏步',26).sort(order);
for(let i=0;i<corner.length;i++){
 const e=corner[i];near(e.hi[1],-4.945+(i+1)*3.425/26);near(e.center[2],46.69);
 near(e.size[2],3.912);near(e.size[0],i?.296:.46);
}
sample('小路直梯白色斜栏板',2);const coping=sample('转角斜栏板浅色压顶',2).sort((a,b)=>a.center[2]-b.center[2]);
tops.spur={high:[corner.at(-1).hi[0],corner.at(-1).hi[1],corner.at(-1).center[2]],foot:[corner[0].lo[0],-4.945,corner[0].center[2]],lastTreadTop:corner[0].hi[1],clear:round(coping[1].lo[2]-coping[0].hi[2]),full:round(coping[1].hi[2]-coping[0].lo[2])};
near(tops.spur.clear,3.72);near(tops.spur.full,4.104);near(corner[0].lo[0],-112.014);near(corner.at(-1).hi[0],-104.154);
// 两侧扶手、支杆的实体投影必须全部在压顶外缘以内，且不进入 3.72 m 通行带。
for(const [key,total]of [['直梯两侧平台扶手',2],['直梯两侧随坡扶手',2],['直梯两侧扶手支杆',18]]){
 const members=sample(key,total);
 for(const part of members){
   const side=part.center[2]<46.69?0:1;
   assert(part.lo[2]>=coping[side].lo[2]&&part.hi[2]<=coping[side].hi[2],key+' 越出压顶');
   assert(part.hi[2]<44.83||part.lo[2]>48.55,key+' 侵占通道');
 }
 assert.equal(members.filter(b=>b.center[2]<46.69).length,total/2);
}
const supports=sample('直梯前架空折梁方柱',3);
for(const rail of sample('直梯两侧随坡扶手',2))for(const post of supports)
 assert(rail.hi[0]<post.lo[0]||rail.lo[0]>post.hi[0]||rail.hi[2]<post.lo[2]||rail.lo[2]>post.hi[2]);
const gym=sample('体育馆广场宽阶',10,7.3).sort(order);
gym.forEach((s,i)=>{near(s.hi[1],-4.595+.155*(1+i));near(s.size[2],20.79);near(s.size[0],.457);});
near(sample('体育馆双层入口平台',1)[0].hi[1],gym.at(-1).hi[1]);
near(sample('体育馆背衬墙',1,7.3)[0].size[2],41.48);
near(sample('圆池白石基座',1,7.3)[0].size[0],19.46);
sample('体育馆侧花池',4);
for(const [k,n]of [['水池外弧白石花槽',4],['内圈长弧石凳',2],['池后高段步道',1],
 ['馆侧池口第一步',1],['环道侧边短阶',4],['环管短喷嘴',32],['养德迪智石腿',2],
 ['环形喷管',2],['池后放射花床',6],['池心石牌拱券',1],['合影牌后短栏杆',0]])sample(k,n);
near(sample('池沿环形步面',1)[0].hi[1],-4.58);
near(sample('池后高段步道',1)[0].hi[1],-4.284);
for(const [k,n]of [['馆前浅色石阶',0],['图书馆连贯门前石板',1],['图书馆门头原片匾额正面',1],
 ['图书馆屋面三角挑架',2],['图书馆门框方柱',2],['图书馆侧廊米色棚',2],['图书馆东侧红瓦四角亭',1],
 ['图书馆分组窗洞',35],['图书馆侧面篮网',2],['图书馆树前蓝长座',4],['年级入口竖联',2],
 ['年级门厅蓝白弧面宣传板',1],['年级门额红色三角嵌片',1]])sample(k,n);
sample('宽阶防滑槽',10);
for(const [k,n]of [['大屋面场馆低楼',0],['门厅竖框',0],['体育馆门厅深处',0],['馆前展板分栏',2],
 ['后看台上层梯座',8],['体育馆翻座底',0],['体育馆翻座靠背',0],['看台座间扶手',0],
 ['看台长木座板',20],['长座磨圆前沿',20],['侧看台尽端木门',4],['馆内侧肋浅金面',8],
 ['馆内高位半圆小台',2],['高位小台竖杆',42],['台口射灯',8],['台口斜射灯',6],['体育馆内开双门',2],['台口六级短阶',0],
 ['台口整幅前台',1],['主台两侧显示屏',0],['侧屏黑边',0],['台侧短阶三角帮',2],['台口墙侧深色木门',2],
 ['台口卷幕托耳',4],['台口侧墙卷幕盒',2],['台口音箱面网',10],
 ['内场后看台支柱',4],['台口扩音箱',10],['馆内三角桁架',180],['舞台侧绒幕',28]])sample(k,n);
near(sample('体育馆首层基台',1)[0].hi[1],-3.045);
near(sample('舞台主台面',1)[0].hi[1],-2.055);
const tiers=sample('内场阶梯看台',20,7.3).sort(order);
for(const [k,p]of tiers.entries()){
 near(p.hi[1],-3.045+.36*(Math.floor(k/2)+1)+.055);
 near(p.size[0],21.30);near(p.size[2],.668);
}
const aisles=sample('内场看台短阶',80,7.3).sort(order);
for(const [k,p]of aisles.entries()){
 near(p.hi[1],-3.045+.18*(Math.floor(k/4)+1));
 near(p.size[0],1.84);near(p.size[2],.335);
}
const sideSteps=sample('台口两端木短阶',12,7.3).sort(order);
for(const [k,p]of sideSteps.entries()){
 near(p.hi[1],-3.045+.165*(Math.floor(k/2)+1));
 near(p.size[0],1.652);near(p.size[2],.349);
}
for(let j=0;j<12;j+=2){
 const [p,q]=sideSteps.slice(j,j+2);
 near(Math.hypot(p.center[0]-q.center[0],p.center[2]-q.center[2]),2*(9.95+.348*(5.5-j/2)));
}
sample('校门至体育馆和红跑道连续铺地',1);
const short=sample('馆右下行短坡铺装',1,7.3-90)[0];
tops.slope={head:short.hi[1],foot:short.lo[1],gradeDifference:round(short.hi[1]-short.lo[1])};near(tops.slope.gradeDifference,.35);
const curb=sample('圆池白石基座',1,7.3-90)[0];
near(curb.size[0],19.46);near(curb.size[2],19.46);
near(sample('西北小足球场',1,7.3)[0].hi[1],-4.925);
for(const [k,n]of [['西北小场门柱',4],['球门倾斜后撑',4],['小足球门拦网',2],['条纹球场长边铁网',4],
 ['条纹球场端部拦网',2],['条纹球场训练门上杆',2],['小球场侧篮板',0],['彩阶两边浅砖墙',2],
 ['临场彩梯踢面',18],['临路楼上廊口白色柱',9],['西北屋顶红色环形跑道',1]])sample(k,n);
const colorSteps=sample('临场彩梯石踏面',18,7.3).sort(order);
colorSteps.forEach((p,i)=>{near(p.hi[1],-4.945+.151*(i+1));near(p.size[2],5.361);});
near(sample('临路楼梯口进深平台',1,7.3)[0].hi[1],colorSteps.at(-1).hi[1]);
const shortLink=sample('校门侧平廊与门前铺地短斜接',1)[0];
near(shortLink.hi[1],.078);
sample('年级门厅进深平台',1);sample('小学部门柱圆身',2);
const posts=sample('校门铜质雕花球芯',2);
const plan=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2]);near(plan(...posts.map(p=>p.center)),10.16);
const mid=posts[0].center.map((v,i)=>(v+posts[1].center[i])/2);
near(plan(curb.center,mid),85.46-28.36);
sample('侧道蓝色篮球架立管',2);
sample('体育馆门楣匾额正面',1);
near(sample('西侧小运动场面层',1)[0].hi[1],-4.92);
for(const [ring,net,n] of [['小场红色篮圈','小场篮网',6],['侧道篮圈','图书馆侧面篮网',2]]){
 const rims=sample(ring,n),nets=sample(net,n);
 for(const r of rims){
   const matched=nets.filter(o=>Math.hypot(o.center[0]-r.center[0],o.center[2]-r.center[2])<.01);
   assert.equal(matched.length,1,net);
   const b=matched[0];
   assert(Math.abs(b.hi[1]-r.center[1]+.0055)<.002&&b.lo[1]<r.center[1]-.4,net);
 }
}
for(const k of ['夹层下场门廊地坪','夹层门廊背墙','下场靠墙双桶','下场窗下空调壳'])sample(k,2);
sample('下场角部薄雨顶',1);
for(const k of ['小场红色篮圈','小场篮架蓝弯头','小场篮板','小场篮网','小场篮架地脚'])sample(k,6);
for(const hoop of sample('小场红色篮圈',6))near(hoop.center[1],-4.92+3.05);
sample('小路侧横向成绩栏',3);sample('成绩栏浅色分格纸',3);sample('公告棚下弧形方砖找坡',1);
sample('棚上保温管下弯头',2);sample('棚上保温管上弯头',2);
sample('棚上白色长管',2);sample('平廊檐上白管',2);sample('高管下贴面横梁',1);
sample('楼梯旁雨篷撑柱',5);sample('外梯旁小蓝棚',1);
// 两片长边、三片横廊和圆头梯前后两块窄顶。按实高和宽度逐组验，天井中部不能补成整片屋面。
const innerRoofs=sample('小学内院细方砖屋面',7,6.5);
for(const [y,count]of [[12.589,2],[12.42,3],[12.419,2]]){
 const surfaces=innerRoofs.filter(o=>Math.abs(o.hi[1]-y)<.0002);
 assert.equal(surfaces.length,count);
 for(const o of surfaces){
   near(o.lo[1],y);
   if(y===12.589)near(o.size[2],8.85);
   if(y===12.42)near(o.size[2],15.34);
   if(y===12.419)near(o.size[0],4.084);
 }
}
sample('小学中井圆头廊板',4);sample('中井浅色梯级',80,6.5);sample('中井斜扶手',16);sample('中井通长外廊',4);
sample('小学中井圆弧栏板',4);sample('小学中井外弧红砖',4);
sample('天井圆头细立柱',6);sample('中井圆廊屋面压边',1);
sample('内院屋面小间',2);sample('东井空廊细柱',6);sample('东井廊口短挑檐',2);
sample('西井圆台',1);sample('西井庭树',1);sample('小学天井铺地',3);sample('天井灰色方格铺面',3);
sample('白楼竖窗深槽',12,6.5);sample('临场白色弧栏',5,6.5);sample('小场白楼下彩绘',1);
const porch=sample('小场白楼门廊平台',1,6.5)[0];
near(porch.hi[1],-4.595);
near(sample('白楼两级踏台外级',1,6.5)[0].hi[1],-4.731);
near(sample('白楼两级踏台内级',1,6.5)[0].hi[1],porch.hi[1]);
const landing=sample('白楼首层回折外廊基座',1,6.5)[0];
const schoolSteps=sample('白楼右廊六级踏面',6,6.5).sort(order);
schoolSteps.forEach((p,i)=>near(p.hi[1],-4.595+.793-.189*(5-i)));
near(landing.hi[1],schoolSteps.at(-1).hi[1],.0006);
sample('体育馆屋顶白色三角架',4);
sample('四五六年级人字门额',1);sample('校门中轴铺石',1);
sample('门外侧铁格短栏',4);
sample('体育馆侧彩绘',1);sample('馆右斜边白石压条',1);
for(const [k,cnt] of [['小学部北梯上段踏步',20],['小学部南梯上段踏步',21],['小学部北梯下段踏步',32],['小学部南梯下段踏步',31],
 ['小学部北梯落地段踏步',28],['小学部南梯落地段踏步',0],['西场侧梯踏步',42],['夹层入口宽阶',18]])sample(k,cnt);
// 独立反读交付网格。整体包围盒不能检查被涂层或下部封底堵上的梯口。
const west=sample('风雨操场通长屋盖',1)[0].lo[0];
sample('屋顶球场通透围网',7);
sample('屋顶球场分隔网',3);
sample('屋顶球场半开网门',2);
sample('笼门上亮网',1);
sample('屋顶球场双色圆桶',2);
sample('双桶分类标志',2);
sample('屋顶横场门柱',8);
sample('屋顶横向球网',4);
sample('屋顶球门网',2);
sample('屋顶网眼篮网',12);
near(west,-98);
const front=sample('小场临场白瓷砖墙',1)[0];
near(front.hi[1],-1.245);near(front.lo[0],west+.083);
near(sample('两梯间白色栏板压顶',1)[0].lo[0],west);
sample('小学部临场浅色展板',16);sample('小场下层凹窗后衬',16);
near(front.hi[2],39.12);
sample('小场展板间红印',0);
const blueWall=sample('小场梯下彩色弧墙',1)[0];
assert(blueWall.lo[2]>front.hi[2]&&blueWall.hi[2]<44.83);
for(const [i,label]of '举止文明 严于律己 知荣明耻 终身学习 为人师表 教书育人 关爱学生 爱岗敬业 爱国守法 富强民主 文明和谐 自由平等 公正法治 爱国敬业 诚信友善'.split(' ').entries()){
 const letter=sample('小场竖字 · '+label,1)[0];
 near(letter.center[2],i<6?-32.24+33.28*i/6:1.04+38.08*(i-6)/8);
 near(letter.center[0],west+.027);
}
for(const key of ['小场侧外廊白柱','小场侧廊下窗间柱','小学部侧长廊板梁','小场柱廊白檐','外侧略斜段托梁立柱'])sample(key,0);
assert(!meshNodes.some(o=>/^小学部南梯(落地段|小场转向平台|转角内衬墙|转角止步栏板|转角栏板压顶)/.test(o.name)));
function deckTriangles(key){
  const [node]=index.get(key);const tris=[];
  const m=new T.Matrix4().compose(new T.Vector3(...node.translation),new T.Quaternion(...node.rotation),new T.Vector3(...node.scale));
  for(const p of doc.meshes[node.mesh].primitives){
    const a=doc.accessors[p.attributes.POSITION],ix=doc.accessors[p.indices];
    const data=doc.bufferViews[a.bufferView],indices=doc.bufferViews[ix.bufferView];
    assert.equal(p.mode,4);assert.equal(a.componentType,5126);
    const width=({5121:1,5123:2,5125:4})[ix.componentType];assert(width);
    const vertex=i=>{
      const j=bin.readUIntLE((indices.byteOffset||0)+(ix.byteOffset||0)+i*(indices.byteStride||width),width);
      const k=(data.byteOffset||0)+(a.byteOffset||0)+j*(data.byteStride||12);
      return new T.Vector3(bin.readFloatLE(k),bin.readFloatLE(k+4),bin.readFloatLE(k+8)).applyMatrix4(m);
    };
    for(let i=0;i<ix.count;i+=3)tris.push([vertex(i),vertex(i+1),vertex(i+2)]);
  }
  return tris;
}
const shells=['风雨操场通长屋盖','风雨操场屋顶球场','风雨场结构夹层封底'].map(deckTriangles);
const testPoint=(x,z,expected)=>{
  const ray=new T.Ray(new T.Vector3(x,10,z),new T.Vector3(0,-1,0)),v=new T.Vector3();
  for(const triangles of shells)
    assert.equal(triangles.some(q=>ray.intersectTriangle(...q,false,v)!==null),expected,[x,z].join(' '));
};
const edge={west,outer:[],rays:0,sill:front.hi[1]};
for(const [side,frames,a,b] of [['北',6,-30.26,-21.634],['南',10,14.574,22.43]]){
  const prefix='小学部'+side+'梯';
  const canopy=sample(prefix+'薄顶',1)[0];near(canopy.lo[0],west);edge.outer.push(canopy.lo[0]);
  for(const p of sample(prefix+'棚柱',frames))assert(p.lo[1]>8.99);
  sample(prefix+'梯亭横窗内口',frames/2-1);sample(prefix+'白砖斜帮',2);
  const infill=sample(prefix+'梯井侧面补边',1)[0];
  near(infill.lo[2],a);near(infill.hi[2],b);near(infill.lo[1],8.5);near(infill.hi[1],9);
  near(sample(prefix+'棚侧实栏板',1)[0].lo[1],9);
  sample(prefix+'半层承托柱',0);sample(prefix+'平台转角支柱',0);
  for(let i=0;i<24;i++){
    const z=a+.067+(b-a-.134)*i/23;
    for(const x of [-96.91,-96.44,-95.39])testPoint(x,z,false);
    testPoint(-94.15,z,true);edge.rays+=12;
  }
}
(async()=>{
 const report=await gltf.validateBytes(new Uint8Array(magic.buffer,magic.byteOffset,magic.byteLength),{uri:'campus.glb',maxIssues:0});
 const {messages,...counts}=report.issues;
 const data={sha256:digest,app,nodes:doc.nodes.length,triangles:report.info.totalTriangleCount,privateNames,rows,tops,identities,counts,edge};
 if(counts.numErrors||counts.numWarnings){
   console.error(messages.filter(m=>m.severity<2).slice(0,4));process.exitCode=1;
 }
 if(process.argv[4]&&!process.argv[4].startsWith('--'))fs.writeFileSync(process.argv[4],JSON.stringify(data,null,1)+'\n');
 console.log('GLB',digest.slice(0,16),JSON.stringify(counts));
 assert(!counts.truncated);assert.equal(counts.numErrors,0);assert.equal(counts.numWarnings,0);
})().catch(e=>{console.error(e);process.exitCode=1;});
