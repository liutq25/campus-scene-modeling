/* 3.mp4 00:17–30。只建画面能支持的一间房，位置在二楼外廊，进深与所在楼层为估计。
 * 门外和门内都是可走的实物空间。书本采用色块与纸张，不复刻人像、个人资料或试卷。
 */
function buildGalleryRoom(parent,x0,floor,front){
  const room=new THREE.Group();
  room.name='高三外廊房间示意';room.position.set(x0,floor,front);
  room.userData.opening={min:[x0-2.03,floor-.025,front-.24],max:[x0+3.04,floor+3.14,front+.12]};
  room.userData.source='vedio/3.mp4#t=17,30';parent.add(room);
  const m=color=>new THREE.MeshLambertMaterial({color});
  const plaster=m(0xdddcd3),silver=m(0xb3b8b8),spruce=m(0x5d766b),walnut=m(0x896046);
  const stone=m(0xb7b3a9),oat=m(0xc9b191),desk=m(0xb59168),black=m(0x303734);
  const metal=m(0x7d8179),leaf=m(0x4d8239),page=m(0xe6dfcb);
  const covers=[0x517481,0x303d68,0x832f30,0x296c57,0xd7ad32,0x658597,0x76834b,0xefe9dc].map(m);
  const fabric=[0x3e4f53,0x9b3240,0x2b5277,0x34644c,0xd4948f].map(m);
  const glow=new THREE.MeshBasicMaterial({color:0xfffee9});
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(room,name,x,y,z,w,h,d,mat);
  const beam=(name,p,q,r,mat)=>campusBeam(room,name,p,q,r,mat);
  const width=5.16,depth=6.82;
  box('办公室水磨石地面',.5,-.058,-depth/2,width,.12,depth,stone);
  box('办公室白色天花',.5,3.205,-depth/2,width,.17,depth,plaster);
  for(const x of [-2.077,3.077])box('办公室侧墙',x,1.56,-depth/2,.12,3.12,depth,plaster);
  for(const z of [-1.66,-4.47]){
    box('办公室浅色横梁',.5,3.03,z,width,.22,.24,plaster);
    box('办公室吸顶灯壳',.5,3.02,z-.38,1.55,.097,.20,silver);
    box('办公室双管灯',.5,2.96,z-.38,1.42,.045,.167,glow);
  }
  box('办公室后窗下墙',.5,.383,-depth,width,.77,.12,plaster);
  box('办公室后窗上方墙体',.5,2.969,-depth,width,.384,.12,plaster);
  for(const [x,w] of [[-1.87,.42],[2.47,1.24]])box('后窗墙垛',x,1.775,-depth,w,2.03,.12,plaster);
  const light=makeTex(512,384,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#e7eef0');grad.addColorStop(.54,'#fffbea');grad.addColorStop(1,'#bfd7c3');
    g.fillStyle=grad;g.fillRect(0,0,w,h);g.fillStyle='#abb9bc';
    for(const y of [15,125,274])g.fillRect(0,y,w,12);
    for(let i=0;i<6;i++){
      g.fillStyle='#72858d';g.fillRect(13+86*i,68,66,56);
      g.fillStyle='#809697';g.fillRect(13+86*i,216,66,56);
      g.fillStyle='#e9dfd3';g.fillRect(42+86*i,66,4,57);g.fillRect(42+86*i,216,4,57);
    }
  });
  box('办公室窗外漫射光',.08,1.78,-depth-.05,3.6,2.04,.055,new THREE.MeshBasicMaterial({map:light}));
  box('后窗浅色窗台',.08,.795,-depth+.06,3.64,.10,.28,stone);
  for(let j=0;j<=4;j++)box('办公室后窗银色立框',-1.65+j*.875,1.78,-depth+.02,.055,2.04,.11,silver);
  for(const y of [.81,2.24,2.78])box('办公室后窗横档',.08,y,-depth+.02,3.55,.056,.12,silver);
  for(const sign of [-1,1]){
    const cloth=m(0x999a7e);
    for(let j=0;j<13;j++){
      const x=.08+sign*(.59+j*.091);
      const strip=box('浅橄榄色折帘',x,1.73,-depth+.26+.035*Math.sin(j*2),.127,2.40,.065,cloth);
      strip.rotation.y=j%2?.64:-.64;
    }
  }
  // 局部光线仅由靠窗面的明亮贴图和灯板补足，避免添加需要逐帧计算的灯源。
  for(const x of [-1.79,2.71]){
    const side=x<0?1:-1;
    box('资料柜背板',x,1.08,-5.01,.43,2.16,1.76,oat);
    for(const k of [-1,1]){
      box('资料柜对开门板',x+side*.226,1.09,-5.01+k*.428,.046,2.09,.839,desk);
      box('黑色柜门拉手',x+side*.264,1.1,-5.01+k*.085,.039,.17,.045,black);
    }
    for(const z of [-1.8,-3.32]){
      box('靠墙资料架背板',x,1.05,z,.097,2.10,1.48,walnut);
      for(let k=0;k<4;k++){
        box('靠墙资料架横隔板',x+side*.127,.29+k*.46,z,.33,.067,1.48,desk);
        for(let n=0;n<8;n++){
          const h=.26+.05*Math.sin(n+k);
          box('资料架书脊',x+side*.18,.322+h/2+k*.46,z-.62+n*.115,.24,h,.103,covers[(n*3+k)%covers.length]);
        }
      }
    }
  }
  let seed=183;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function books(x,y,z,n){
    for(let i=0;i<n;i++){
      const w=.245+.12*rand(),d=.21+.052*rand(),h=.026+.026*rand();
      const cx=x+.044*(rand()-.5),cz=z+.056*(rand()-.5),yaw=(rand()-.5)*.36;
      const item=box('办公桌书页堆',cx,y+h*.5,cz,w,h,d,page);item.rotation.y=yaw;
      const edge=box('办公桌课本彩色封面',cx,y+h,cz,w+.009,.006,d+.003,covers[Math.floor(rand()*covers.length)]);edge.rotation.y=yaw;
      y+=h+.004;
    }
  }
  const bagGeometry=new THREE.SphereGeometry(1,14,9);
  function bag(x,y,z,k){
    const bag=new THREE.Mesh(bagGeometry,fabric[k%fabric.length]);
    bag.scale.set(.205,.25,.117);bag.position.set(x,y+.24,z);bag.name='书包弧形外袋';room.add(bag);
    box('书包底部',x,y+.106,z,.34,.19,.22,fabric[k%fabric.length]);
    box('书包前袋',x,y+.157,z+.117,.29,.19,.054,fabric[(k+2)%fabric.length]);
    const strap=new THREE.Mesh(new THREE.TorusGeometry(.082,.015,6,12,Math.PI),black);
    strap.position.set(x,y+.453,z);strap.name='书包提手';room.add(strap);
  }
  function table(x,z,side,i){
    const y=.755;
    box('办公室木桌台面',x,y-.033,z,.90,.066,1.39,desk);
    box('办公室木桌靠板',x+side*.37,.38,z,.092,.73,1.34,walnut);
    for(const off of [-.625,.625])box('办公室书桌侧脚',x,.374,z+off,.83,.746,.091,oat);
    box('办公室木桌书柜',x,.38,z+.41,.79,.69,.39,oat);
    box('旋转椅坐垫',x-side*.476,.452,z-.16,.442,.115,.47,black);
    box('椅子靠背',x-side*.668,.76,z-.16,.071,.578,.44,black);
    box('座椅下支架',x-side*.47,.215,z-.16,.081,.43,.083,silver);
    for(const a of [0,Math.PI/3,2*Math.PI/3])box('金属椅脚',x-side*.47,.058,z-.16,.56,.066,.058,metal).rotation.y=a;
    books(x-.177,y,z-.45,3+i%7);
    books(x+.215,y,z+.02,4+Math.floor(rand()*6));
    books(x-.16,y,z+.386,5+Math.floor(rand()*8));
    if(i%2)bag(x+.17,y,z-.45,i);
    else books(x+.19,y,z+.47,6);
  }
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const x=side>0?1.55:-1.345,z=-1.91-j*1.456;
    table(x,z,side,j+(side<0?3:0));
    books(side*.73,.015,z+.39,7+j);books(side*.71,.015,z+.03,4+j);
    box('地面收纳箱',side*.79,.127,z-.70,.56,.26,.32,side>0?spruce:walnut);
    books(side*.79,.262,z-.71,4+j);
  }
  for(let i=0;i<4;i++)books(-.88+i*.58,.017,-5.92,i+8);
  for(const x of [-1.36,1.92]){
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(.145,.099,.23,10),walnut);
    pot.name='办公室小盆栽';pot.position.set(x,.944,-5.52);room.add(pot);
    for(let j=0;j<6;j++){
      const top=[x+.245*Math.cos(j*1.9),1.27+.13*Math.sin(j),-5.52+.235*Math.sin(j*1.9)];
      beam('盆栽细枝',[x,1,-5.52],top,.024,spruce);
      const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.126,0),leaf);
      p.position.set(...top);p.scale.set(1.55,.44,.92);p.name='盆栽宽叶';room.add(p);
    }
  }
  // 办公室门外也有并排的书桌，走廊中央保留可通行宽度。
  for(const dx of [-1.38,1.26,2.40]){
    const z=.413;
    box('办公室门外临时课桌',dx,.735,z,1.134,.054,.57,desk);
    for(const x of [-.48,.48])for(const dz of [-.227,.227])box('临时课桌金属脚',dx+x,.36,z+dz,.041,.72,.041,metal);
    for(let i=0;i<3;i++)books(dx-.352+.35*i,.77,z+.08,4+Math.floor(rand()*7));
    if(dx<0||dx>2)bag(dx+.18,.765,z-.136,4);
  }
  batchStaticBoxes(room);
}
