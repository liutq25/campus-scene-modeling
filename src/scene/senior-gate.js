/* 风雨场下方的道路断面与通道承托，低廊穿过两端挡墙。 */
{
  const s=CAMPUS_PLAN.street;
  const mat=color=>new THREE.MeshLambertMaterial({color});
  const slab=mat(0xb8b4a8),white=mat(0xe3e2d8),gray=mat(0x868987),black=mat(0x343e43);
  const road=new THREE.Group();road.name='风雨操场下方道路';scene.add(road);
  const roadLen=s.south-s.north,midZ=(s.north+s.south)/2;
  const rb=(name,x,y,z,w,h,d,m)=>campusBox(road,name,x,y,z,w,h,d,m);
  const pavement=mat(0x545b61),line=mat(0xe2e0d8),light=new THREE.MeshBasicMaterial({color:0xfff4ce});
  rb('下穿通长路面',-76,s.y-.10,midZ,42,.2,roadLen,pavement);

  for(const x of [-86,-82,-74,-70])for(let z=s.north+4;z<s.south-4;z+=8)
    rb('下穿车道标线',x,s.y+.001,z,.14,.001,3.6,line);
  // 南端低廊从顶板穿过，不能让挡土墙和车道顶板横切步行空间。
  const pathCut=CAMPUS_PLAN.schoolPath;
  for(const [x,z0,z1] of [[s.west,s.north,s.south],[s.east,s.north,s.south]]){
    const cut=z0<pathCut.north&&z1>pathCut.south;
    for(const [a,b] of cut?[[z0,pathCut.north],[pathCut.south,z1]]:[[z0,z1]])
      rb('下沉道路侧挡墙',x,s.y/2,(a+b)/2,.40,-s.y,b-a,gray);
    if(cut){
      const end=x===-97?pathCut.end:-1.106;
      rb('低廊梁下挡墙',x,(end-.24+s.y)/2,pathCut.z,.40,end-.24-s.y,pathCut.south-pathCut.north,gray);
    }
  }
  for(const [a,b] of [[-113,pathCut.north],[pathCut.south,51]])
    rb('风雨操场架空路顶板',-76,-.29,(a+b)/2,42,.48,b-a,white);
  for(let z=-110;z<51;z+=10){
    rb('下穿横梁',-76,-.7,z,42,.43,.67,slab);
    for(const x of [-90.3,-78,-64.75]){
      rb('下穿连续白色支柱',x,(s.y-.75)/2,z,.78,-s.y-.75,.94,white);
      rb('路柱底脚',x,s.y+.67,z,.92,1.33,1.06,gray);
    }
    for(const x of [-84,-71])rb('路顶灯',x,-.62,z+1,1.28,.10,.3,light);
  }
  batchStaticBoxes(road);
}
