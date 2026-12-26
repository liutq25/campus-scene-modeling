/* 高三楼实拍入口：灰色花岗岩弧阶、红色井字藻井雨棚、外圈白挑檐、红柱和红白折面窗厅。 */
const _seniorFacadeCache=new Map();
function drawSeniorWindowCell(g,x,wy,ww,wh,row,col,floors){
  g.fillStyle='#b2b8b3';g.fillRect(x-3,wy-3,ww+6,wh+6);
  const wg=g.createLinearGradient(0,wy,0,wy+wh);
  wg.addColorStop(0,['#54636d','#41525c','#677273'][(row+col)%3]);
  wg.addColorStop(0.55,'#34444b');
  wg.addColorStop(1,'#536064');
  g.fillStyle=wg;g.fillRect(x,wy,ww,wh);
  if((row*3+col)%2===0){g.fillStyle='rgba(211,216,209,0.64)';g.fillRect(x+3,wy+wh*.24,ww*.28,wh*.74);}
  if((row+col*2)%5===0){g.fillStyle='rgba(235,240,232,0.32)';g.fillRect(x+ww*.66,wy+wh*.24,ww*.30,wh*.74);}
  g.strokeStyle='#dfe4de';g.lineWidth=2.6;g.strokeRect(x,wy,ww,wh);
  g.beginPath();
  g.moveTo(x,wy+wh*.23);g.lineTo(x+ww,wy+wh*.23);
  g.moveTo(x+ww/2,wy);g.lineTo(x+ww/2,wy+wh);
  g.moveTo(x+ww*.25,wy+wh*.23);g.lineTo(x+ww*.25,wy+wh);
  g.moveTo(x+ww*.75,wy+wh*.23);g.lineTo(x+ww*.75,wy+wh);
  g.stroke();
  if(row<floors-1){
    g.strokeStyle='rgba(218,224,218,0.78)';g.lineWidth=1.15;
    for(let bar=1;bar<12;bar++){const bx=x+ww*bar/12;g.beginPath();g.moveTo(bx,wy+wh*.23);g.lineTo(bx,wy+wh);g.stroke();}
    g.beginPath();g.moveTo(x,wy+wh*.60);g.lineTo(x+ww,wy+wh*.60);g.stroke();
    g.strokeRect(x-1,wy+wh*.23,ww+2,wh*.77);
  }
  g.fillStyle='#cfd3cc';g.fillRect(x-3,wy+wh+1,ww+6,4);
  g.fillStyle='rgba(70,76,72,0.16)';g.fillRect(x,wy+wh+5,ww,4);
}
function seniorClassroomFacade(floors,columns) {
  const key=floors+'|'+columns;if(_seniorFacadeCache.has(key))return _seniorFacadeCache.get(key);
  const tw=Math.min(2048,Math.max(512,columns*128)),th=Math.min(1536,Math.max(256,floors*256));
  const tex=makeTex(tw,th,(g,w,h)=>{
    g.fillStyle='#e5e7e2';g.fillRect(0,0,w,h);
    speckle(g,w,h,Math.round(450*floors),0.03,false);
    for(let row=0;row<floors;row++){
      const fh=h/floors,y=row*fh;
      g.fillStyle='#b8beb9';g.fillRect(0,y+fh-3,w,3);
      g.fillStyle='rgba(40,48,46,0.10)';g.fillRect(0,y,w,8);
      for(let col=0;col<columns;col++){
        const cw=w/columns,x=(col+.14)*cw,ww=cw*.72,wy=y+fh*.20,wh=fh*.58;
        drawSeniorWindowCell(g,x,wy,ww,wh,row,col,floors);
      }
    }
  });
  _seniorFacadeCache.set(key,tex);return tex;
}
function buildSeniorPhotoEntrance(group,white,gray) {
  const E=SENIOR_ENTRY,S=SENIOR_SCHOOL,tx=E.centerX,tz=-9.3,radius=5.25,towerH=S.height+3.65;
  const crimson=new THREE.MeshLambertMaterial({color:0xb81834,emissive:0x24060a,emissiveIntensity:.35});
  // 纵横面共用同一张石材图。米制 UV 在 senior-building.js 内生成。
  const graniteTex=makeTex(1024,512,(g,w,h)=>{
    g.fillStyle='#f0eeef';g.fillRect(0,0,w,h);
    for(let y=0;y<8;y++)for(let i=0;i<=8;i++){
      const x=(i-(y%2)*.5)*w/8;
      g.fillStyle=['#edeced','#f5f3f4','#faf7f7','#eeedee'][(i*7+y*3+Math.floor(y/2))%4];
      g.fillRect(x+1,y*64+1,126,62);
    }
    speckle(g,w,h,27000,.12,false);speckle(g,w,h,9000,.16,true);
    g.strokeStyle='rgba(78,78,82,.20)';g.lineWidth=1.15;
    for(let y=0;y<8;y++){
      g.beginPath();g.moveTo(0,y*64);g.lineTo(w,y*64);g.stroke();
      for(let i=0;i<=8;i++){
        const x=(i-(y%2)*.5)*w/8;
        g.beginPath();g.moveTo(x,y*64);g.lineTo(x,y*64+64);g.stroke();
      }
    }
    // 不规则水渍，边缘逐渐消退。
    for(let i=0;i<65;i++){
      const x=54+Math.random()*(w-108),y=52+Math.random()*(h-104),r=7+Math.random()*44;
      const shade=g.createRadialGradient(x,y,.01,x,y,r);
      shade.addColorStop(0,'rgba(43,42,49,.093)');shade.addColorStop(1,'rgba(43,42,49,0)');
      g.fillStyle=shade;g.fillRect(x-r,y-r,2*r,2*r);
    }
  },[1,1]);
  const stone=new THREE.MeshLambertMaterial({map:graniteTex,color:0x858b88});
  stone.userData.campusSurfaceHint='polishedStone';
  const baseStone=new THREE.MeshLambertMaterial({color:0x272c2f});
  const paleMetal=new THREE.MeshLambertMaterial({color:0xcad0cb});
  const redTile=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#912b2f';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=12){
      g.fillStyle='#b24b4a';g.fillRect(x+1,0,3,h);
      g.fillStyle='#681c20';g.fillRect(x+9,0,2,h);
    }
    for(let y=0;y<h;y+=64){g.fillStyle='rgba(45,12,14,0.35)';g.fillRect(0,y,w,2);}
    // Crisp white top/bottom sill & coping trim framing red spandrels (photo 33)
    g.fillStyle='#e5e8e2';g.fillRect(0,0,w,12);g.fillRect(0,h-12,w,12);
  });
  const redPanels=new THREE.MeshLambertMaterial({map:redTile});
  const bayWindow=makeRecipe(1024,1024,(g,w,h)=>{
    const wg=g.createLinearGradient(0,0,0,h);
    wg.addColorStop(0,'#28393c');wg.addColorStop(0.5,'#1c2a2d');wg.addColorStop(1,'#2f4144');
    g.fillStyle=wg;g.fillRect(0,0,w,h);
    // Indoor sheer curtain & bright classroom tube hint
    g.fillStyle='rgba(202,210,204,0.48)';g.fillRect(18,h*.22,w*.34,h*.76);
    g.fillStyle='rgba(235,242,236,0.28)';g.fillRect(w*.22,h*.32,w*.32,16);
    g.strokeStyle='#dfe5de';g.lineWidth=18;g.strokeRect(10,10,w-20,h-20);
    g.fillStyle='#e4e8e0';g.fillRect(w/2-8,0,16,h);g.fillRect(0,h*.22,w,14);
    g.fillRect(w*.25-4,h*.22,8,h*.78);g.fillRect(w*.75-4,h*.22,8,h*.78);
    // Fine vertical security grille bars + horizontal tie bars
    g.strokeStyle='rgba(226,230,224,0.82)';g.lineWidth=5;
    for(let x=36;x<w;x+=46){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
    for(const y of [h*.14,h*.56,h*.88]){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  });
  const windows=new THREE.MeshLambertMaterial({map:bayWindow});
  const bay=new THREE.Group();bay.name='高三楼红白折面弧形窗厅';bay.userData.photoFacade={facets:5,floors:S.floors};group.add(bay);
  const angles=Array.from({length:6},(_,i)=>THREE.MathUtils.degToRad(-75+i*30));
  const points=angles.map(a=>[tx+Math.sin(a)*radius,tz-Math.cos(a)*radius]);
  const profile=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));
  profile.lineTo(points[5][0],8.0);profile.lineTo(points[0][0],8.0);profile.closePath();
  const coreGeo=new THREE.ExtrudeGeometry(profile,{depth:towerH-5.05,bevelEnabled:false});coreGeo.rotateX(-Math.PI/2);
  const core=new THREE.Mesh(coreGeo,white);core.position.y=5.05;core.name='高三楼弧形窗厅实体';bay.add(core);
  const goldCharacters=['部','中','高'];
  for(let i=0;i<5;i++){
    const a=points[i],b=points[i+1],angle=(angles[i]+angles[i+1])/2;
    const width=Math.hypot(b[0]-a[0],b[1]-a[1])-.18;
    function face(name,y,height,material,offset=.035,w=width){
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,height),material);
      mesh.name=name;mesh.position.set((a[0]+b[0])/2+Math.sin(angle)*offset,y,(a[1]+b[1])/2-Math.cos(angle)*offset);
      mesh.rotation.y=Math.PI-angle;bay.add(mesh);return mesh;
    }
    for(let f=1;f<S.floors;f++){
      const base=5.05+(f-1)*(towerH-5.05)/(S.floors-1);
      face('弧形窗厅红色竖纹栏板',base+.89,1.53,redPanels);
      face('弧形窗厅白色防护窗',base+2.79,2.18,windows);
      if(f===3&&i>=1&&i<=3){
        const character=goldCharacters[i-1],texture=makeTex(512,512,(g,w,h)=>{
          g.fillStyle='#912b2f';g.fillRect(0,0,w,h);
          for(let x=0;x<w;x+=12){g.fillStyle='#b24b4a';g.fillRect(x+1,0,3,h);g.fillStyle='#681c20';g.fillRect(x+9,0,2,h);}
          g.fillStyle='#e5e8e2';g.fillRect(0,0,w,12);g.fillRect(0,h-12,w,12);
          g.font='bold 360px "Microsoft YaHei", SimHei, sans-serif';g.textAlign='center';g.textBaseline='middle';
          g.fillStyle='#4a2614';g.fillText(character,w/2+8,h/2+10);
          g.strokeStyle='#8c6422';g.lineWidth=10;g.strokeText(character,w/2,h/2);
          const gg=g.createLinearGradient(0,h*.2,0,h*.8);
          gg.addColorStop(0,'#fff0a8');gg.addColorStop(0.5,'#ebd06b');gg.addColorStop(1,'#c9a23f');
          g.fillStyle=gg;g.fillText(character,w/2,h/2);
        });
        const label=face('高中部金色立面字·'+character,base+.89,1.52,new THREE.MeshLambertMaterial({map:texture}),.055,width);
        label.userData.photoText=character;
      }
    }
  }
  points.forEach(([x,z],i)=>{
    const pier=campusBox(bay,'弧形窗厅通高白色立柱',x,(towerH+5.05)/2,z,.30,towerH-5.05,.32,white);pier.rotation.y=-angles[i];
  });
  const capGeo=new THREE.ExtrudeGeometry(profile,{depth:.26,bevelEnabled:false});capGeo.rotateX(-Math.PI/2);
  const cap=new THREE.Mesh(capGeo,white);cap.position.y=towerH;cap.name='高三楼弧形窗厅白色顶盖';bay.add(cap);
  const topGeo=new THREE.ShapeGeometry(profile);topGeo.rotateX(-Math.PI/2);
  const crown=new THREE.Mesh(topGeo,campusRoofFinish('mid'));
  crown.name='红白窗厅顶层防水面';crown.position.y=towerH+.273;bay.add(crown);
  for(let i=0;i<5;i++){
    const [x,z]=points[i],[u,v]=points[i+1];
    campusBeam(bay,'弧形梯厅白色压边',[x,towerH+.38,z],[u,towerH+.38,v],.24,white);
  }
  campusBox(bay,'弧形梯厅后侧小机房',tx,S.height+1.2,-5.9,5.5,2.4,3.6,white);
  const plaqueTex=makeTex(512,176,(g,w,h)=>{
    g.fillStyle='#0e5dad';g.fillRect(0,0,w,h);
    g.strokeStyle='#f2f5eb';g.lineWidth=9;g.strokeRect(9,9,w-18,h-18);
    g.font='bold 82px "Microsoft YaHei", sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#ffffff';g.fillText('高三教学楼',w/2,h/2+2);
  });
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(1.94,.89),filmSurface('seniorLabel',plaqueTex));
  plaque.position.set(tx,5.05+(towerH-5.05)/(S.floors-1)+1.025,tz-radius*Math.cos(Math.PI/12)-.085);plaque.rotation.y=Math.PI;plaque.name='高三教学楼蓝色门牌';plaque.userData.photoText='高三教学楼';bay.add(plaque);
  batchStaticBoxes(bay);

  // 1.mp4 第 1125、1200 帧和照片 32、33。柱心间距约 8.32 米，白挑檐随红匾两端回折。
  const canopyY=5.36,capY=6.91,canopyRX=9.13,canopyZ=18.24,canopyDepth=3.61;
  const postX=4.62,postZ=-19.25;
  const edgeMat=new THREE.MeshLambertMaterial({color:0xcac7bf});
  for(const sign of [-1,1]){
    const verts=[[0,8.98],[14.32,8.98],[14.32,13.1]];
    for(let i=1;i<=28;i++){
      const a=i/28*Math.acos(canopyRX/14.32);
      verts.push([14.32*Math.cos(a),13.10+6.6*Math.sin(a)]);
    }
    verts.push([canopyRX-.12,18.24],[0,18.24]);
    const wingRing=new THREE.Shape(verts.map(([x,z])=>new THREE.Vector2(tx+sign*x,z)));
    const wingGeo=new THREE.ExtrudeGeometry(wingRing,{depth:.37,bevelEnabled:false});wingGeo.rotateX(-Math.PI/2);
    const wingEave=new THREE.Mesh(wingGeo,white);wingEave.position.y=4.99;wingEave.name='高三正门外圈浅灰圆弧挑檐';wingEave.userData.noDoorCut=true;group.add(wingEave);
    for(let j=2;j<verts.length-2;j++){
      const [x,z]=verts[j],[u,v]=verts[j+1];
      for(const [y,t] of [[5.43,.17],[5.02,.094]]){
        const trim=campusBeam(group,'外挑浅色石材压边',[tx+sign*x,y,-z],[tx+sign*u,y,-v],t,edgeMat);
        trim.userData.noDoorCut=true;
      }
    }
    const sx=tx+sign*10.7;
    const outerCol=campusBox(group,'外圈圆弧挑檐承托方柱',sx,(4.99+E.landingY)/2,-15.06,.42,4.99-E.landingY,.43,paleMetal);
    outerCol.userData.noDoorCut=true;
    campusBox(group,'弧檐挑梁',sx,4.91,-12.66,.42,.31,7.86,edgeMat).userData.noDoorCut=true;
  }

  const canopyShape=new THREE.Shape();
  canopyShape.absellipse(tx,canopyZ,canopyRX,canopyDepth,0,Math.PI*2,false,0);
  const canopyGeo=new THREE.ExtrudeGeometry(canopyShape,{depth:.28,bevelEnabled:false,curveSegments:48});canopyGeo.rotateX(-Math.PI/2);
  const canopy=new THREE.Mesh(canopyGeo,gray);canopy.position.y=canopyY;canopy.name='高三楼红色弧形入口雨棚';group.add(canopy);
  for(const side of [-1,1]){
    const span=campusBox(group,'门廊红梁与弧形白挑檐连接',tx+side*postX,5.14,-16.29,.53,.43,6.5,crimson);
    span.userData.noDoorCut=true;
  }
  const slogan='养德以俭　迪智惟勤';
  const canopyTex=makeRecipe(2048,256,(g,w,h)=>{
    const bg=g.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#c61d3e');bg.addColorStop(0.55,'#ad1433');bg.addColorStop(1,'#8c0f28');
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    g.fillStyle='#da6270';g.fillRect(0,0,w,6);
    g.fillStyle='#6b0a1d';g.fillRect(0,h-6,w,6);
    const sx=.37;g.scale(sx,1);g.font='bold 204px KaiTi, "Microsoft YaHei", serif';g.textAlign='center';g.textBaseline='middle';
    g.strokeStyle='#5a2218';g.lineWidth=8;
    Array.from('养德以俭迪智惟勤').forEach((char,i)=>{
      const u=(i<4?.28+i*.055:.555+(i-4)*.055),x=w*u/sx;
      g.strokeText(char,x+3,h/2+5);g.fillStyle='#f5e28c';g.fillText(char,x,h/2);
    });
  });
  const positions=[],uvs=[],indices=[];
  for(let i=0;i<=64;i++){
    const a=Math.PI-Math.PI*i/64,x=tx+(canopyRX+.03)*Math.cos(a),z=-canopyZ-(canopyDepth+.05)*Math.sin(a);
    positions.push(x,canopyY-.03,z,x,capY,z);uvs.push(1-i/64,0,1-i/64,1);
    if(i<64){const j=i*2;indices.push(j,j+1,j+2,j+2,j+1,j+3);}
  }
  const fasciaGeo=new THREE.BufferGeometry();fasciaGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));fasciaGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));fasciaGeo.setIndex(indices);fasciaGeo.computeVertexNormals();
  const signBack=fasciaGeo.clone();
  const backPos=signBack.attributes.position;
  for(let i=0;i<backPos.count;i++){
    const t=Math.PI*Math.floor(i/2)/64;
    backPos.setXYZ(i,tx-(canopyRX-.033)*Math.cos(t),backPos.getY(i),-canopyZ-(canopyDepth-.038)*Math.sin(t));
  }
  const rearPanel=new THREE.Mesh(signBack,new THREE.MeshLambertMaterial({color:0x932131,side:THREE.BackSide}));
  rearPanel.name='红色门匾背板';group.add(rearPanel);
  const fascia=new THREE.Mesh(fasciaGeo,filmSurface('fascia',canopyTex));fascia.name='高三楼入口红底金字弧形匾额';fascia.userData.photoText=slogan;fascia.userData.noBatch=true;group.add(fascia);
  // 32 号照片可辨认的 2024 年横幅，仅在对应照片机位展示。
  const examSlogan='三载青春 纸短情长 考场点兵 铸就辉煌';
  const examTex=makeRecipe(2048,224,(g,w,h)=>{
    g.fillStyle='#ca3356';g.fillRect(0,0,w,h);
    const letters=Array.from(examSlogan.replace(/ /g,''));
    g.textAlign='center';g.textBaseline='middle';g.font='bold 147px KaiTi, "Microsoft YaHei", serif';
    for(const [index,c] of letters.entries()){
      const u=.036+.059*index+Math.floor(index/4)*.014;
      g.fillStyle='#732038';g.fillText(c,u*w+4,h*.54+3,104);
      g.fillStyle='#f9e89b';g.fillText(c,u*w,h*.54,104);
    }
  });
  const examGeo=fasciaGeo.clone(),examUV=examGeo.attributes.uv;
  for(let j=0;j<examUV.count;j++)examUV.setX(j,(1+Math.cos(Math.floor(j/2)*Math.PI/64))*.5);
  const examFascia=new THREE.Mesh(examGeo,new THREE.MeshBasicMaterial({map:examTex,side:THREE.DoubleSide,toneMapped:false}));
  examFascia.name='照片32高考横幅';examFascia.userData.noBatch=true;examFascia.userData.noDoorCut=true;examFascia.visible=false;group.add(examFascia);
  // Traditional Chinese painted coffer ceiling (彩绘旋子藻井顶棚, photos 32 & 33)
  const ceilingTex=makeRecipe(1024,512,(g,w,h)=>{
    g.fillStyle='#a81b28';g.fillRect(0,0,w,h);
    const cols=4,rows=2,cw=w/cols,ch=h/rows;
    for(let cx=0;cx<cols;cx++)for(let cy=0;cy<rows;cy++){
      const x=cx*cw,y=cy*ch;
      // Red lacquered main beam border
      g.fillStyle='#be202e';g.fillRect(x+8,y+8,cw-16,ch-16);
      // Traditional turquoise/emerald/gold bracket scroll corners (旋子彩画)
      g.fillStyle='#2a8880';g.fillRect(x+18,y+18,cw-36,ch-36);
      g.fillStyle='#3ea26c';g.fillRect(x+28,y+28,cw-56,ch-56);
      g.strokeStyle='#f5db82';g.lineWidth=5;g.strokeRect(x+22,y+22,cw-44,ch-44);
      // Corner auspicious cloud/scroll medallions
      for(const [mx,my] of [[x+38,y+38],[x+cw-38,y+38],[x+38,y+ch-38],[x+cw-38,y+ch-38]]){
        g.fillStyle='#df4838';g.beginPath();g.arc(mx,my,16,0,Math.PI*2);g.fill();
        g.strokeStyle='#fae596';g.lineWidth=3;g.stroke();
      }
      // Central cream-gold coffer panel
      g.fillStyle='#efe6cb';g.fillRect(x+48,y+42,cw-96,ch-84);
      g.strokeStyle='#d4a648';g.lineWidth=4.5;g.strokeRect(x+52,y+46,cw-104,ch-92);
    }
  });
  const ceilingGeo=new THREE.ShapeGeometry(canopyShape,48);ceilingGeo.rotateX(-Math.PI/2);
  const p=ceilingGeo.attributes.position,uv=ceilingGeo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-tx+canopyRX)/(2*canopyRX),(-p.getZ(i)-canopyZ+canopyDepth)/(2*canopyDepth));
  const ceiling=new THREE.Mesh(ceilingGeo,new THREE.MeshLambertMaterial({map:ceilingTex,side:THREE.DoubleSide,emissive:0x381214,emissiveIntensity:.52}));ceiling.position.y=canopyY-.023;ceiling.name='入口雨棚红梁浅色彩绘顶棚';group.add(ceiling);
  for(const offset of [-postX,-1.54,1.54,postX]){
    const extent=2*canopyDepth*Math.sqrt(1-(offset/canopyRX)**2);
    campusBox(group,'雨棚檐下纵向红漆梁',tx+offset,canopyY-.10,-canopyZ,.19,.19,extent-.07,crimson).userData.noDoorCut=true;
  }
  for(const off of [-1.61,1.58]){
    const span=2*canopyRX*Math.sqrt(1-(off/canopyDepth)**2);
    campusBox(group,'雨棚檐下横向红漆梁',tx,canopyY-.10,-canopyZ+off,span-.07,.19,.19,crimson).userData.noDoorCut=true;
  }
  campusBox(group,'雨棚藻井中央灯管',tx,canopyY-.218,-18.95,1.35,.055,.12,new THREE.MeshBasicMaterial({color:0xfaf8ee})).userData.noDoorCut=true;
  for(const x of [tx-postX,tx+postX]){
    const column=new THREE.Mesh(new THREE.CylinderGeometry(.421,.438,canopyY-E.landingY,32),crimson);
    column.position.set(x,(canopyY+E.landingY)/2,postZ);column.name='高三楼入口红色圆柱';column.userData.entrySupport={baseY:E.landingY,roofY:canopyY};group.add(column);
    const capRing=new THREE.Mesh(new THREE.CylinderGeometry(.53,.45,.24,24),baseStone);
    capRing.position.set(x,canopyY-.18,postZ);capRing.name='入口红柱深色柱头';group.add(capRing);
    const couplet=x>tx?'砺志成才':'立德树人';
    const coupletTex=makeTex(256,1024,(g,w,h)=>{
      g.fillStyle='#b21833';g.fillRect(0,0,w,h);
      g.strokeStyle='rgba(242,210,118,0.60)';g.lineWidth=4;g.strokeRect(14,18,w-28,h-36);
      g.fillStyle='#f6e088';g.font='bold 182px KaiTi, "Microsoft YaHei", serif';g.textAlign='center';g.textBaseline='middle';
      Array.from(couplet).forEach((char,i)=>g.fillText(char,w/2,h*(.16+i*.21)));
      for(let k=0;k<6;k++){g.fillStyle='rgba(242,202,98,0.48)';g.beginPath();g.arc(40+k*36,h-48+(k%2)*10,16,0,Math.PI*2);g.fill();}
    });
    // 沿圆柱曲面展开柱联，侧面也可见边角。
    const labelGeo=new THREE.CylinderGeometry(.434,.449,2.57,18,1,true,Math.PI-.86,1.72);
    const coupletPanel=new THREE.Mesh(labelGeo,filmSurface(x>tx?'pillarL':'pillarR',coupletTex));
    coupletPanel.position.set(x,3.725,postZ);coupletPanel.name='入口红柱金字·'+couplet;group.add(coupletPanel);
    for(const [y,h,r] of [[.10,.20,.56],[.25,.11,.50],[.35,.09,.45]]){
      const foot=new THREE.Mesh(new THREE.CylinderGeometry(r,r+.02,h,20),baseStone);foot.position.set(x,E.landingY+y,postZ);foot.name='入口红柱深色叠层柱础';group.add(foot);
    }
  }
  // Notice boards, palace lanterns, and right-side "守正" plaque stand (photo 33).
  const noticeTex=makeTex(640,320,(g,w,h)=>{
    g.fillStyle='#9e1c28';g.fillRect(0,0,w,h);g.strokeStyle='#cbb07a';g.lineWidth=10;g.strokeRect(7,7,w-14,h-14);
    g.fillStyle='#ecd292';g.font='bold 30px "Microsoft YaHei"';g.textAlign='center';g.fillText('潮阳实验学校高中部宣传栏',w/2,44);
    g.fillStyle='#dfa982';for(let row=0;row<10;row++){g.fillRect(35,74+row*20,250-(row%3)*24,3);g.fillRect(340,74+row*20,265-(row%4)*18,3);}
  });
  const notices=[filmSurface('noticeR',noticeTex),filmSurface('noticeL',noticeTex.clone())];
  const gold=new THREE.MeshLambertMaterial({color:0xdab248});
  const lanternTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#c4192d';g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(242,208,104,0.65)';g.lineWidth=3;
    for(let x=0;x<w;x+=24){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
  });
  const lanternMat=new THREE.MeshLambertMaterial({map:lanternTex,emissive:0x2c070a,emissiveIntensity:.38});
  for(const side of [-1,1]){
    const x=tx+side*7.68;
    const frame=campusBox(group,'入口侧边公告栏边框',x,E.landingY+1.1,-13.1,4.95,1.75,.20,paleMetal);frame.userData.noDoorCut=true;
    const board=new THREE.Mesh(new THREE.PlaneGeometry(4.71,1.52),notices[side<0?0:1]);board.position.set(x,E.landingY+1.1,-13.21);board.rotation.y=Math.PI;board.name='入口红色公告栏';board.userData.noDoorCut=true;group.add(board);
    for(const dx of [-2.15,2.15])campusBox(group,'公告栏落地支脚',x+dx,E.landingY+.30,-13.1,.08,.6,.12,paleMetal).userData.noDoorCut=true;
    const lx=tx+side*2.92;
    const lantern=new THREE.Mesh(new THREE.SphereGeometry(.54,24,14),lanternMat);lantern.scale.set(1.18,.72,1.1);lantern.position.set(lx,4.84,-19.33);lantern.name='入口檐下红灯笼';group.add(lantern);
    for(const y of [4.45,5.23]){const cap=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.11,12),gold);cap.position.set(lx,y,-19.33);group.add(cap);}
    campusBox(group,'红灯笼金色垂穗',lx,4.28,-19.33,.065,.28,.065,gold);
    for(const d of [.98,6.19,6.99,7.68,8.48]){
      const z=-canopyZ-canopyDepth*Math.sqrt(1-(d/canopyRX)**2)+.33;
      const x=tx+side*d;
      campusBox(group,'门檐小灯笼吊线',x,5.046,z,.027,.61,.028,gold);
      for(let k=0;k<2;k++){
        const bulb=new THREE.Mesh(new THREE.SphereGeometry(.155,9,6),lanternMat);
        bulb.scale.set(1.08,.70,1.06);bulb.position.set(x,5.175-k*.214,z);bulb.name='弧檐下双联小灯笼';group.add(bulb);
      }
      campusBox(group,'门檐小灯笼流苏',x,4.806,z,.043,.15,.044,crimson);
    }
  }
  const mottoStandTex=makeTex(256,320,(g,w,h)=>{
    g.fillStyle='#9b1b26';g.fillRect(0,0,w,h);g.strokeStyle='#c8cfd0';g.lineWidth=14;g.strokeRect(8,8,w-16,h-16);
    g.fillStyle='#f0d67e';g.font='bold 104px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText('守',w/2,h*.34);g.fillText('正',w/2,h*.70);
  });
  const mottoStandFrame=campusBox(group,'正门右侧守正立牌底座框',tx-3.45,E.landingY+.68,-15.5,.82,1.02,.032,baseStone);mottoStandFrame.userData.noDoorCut=true;
  for(const dx of [-.34,.34]){const leg=campusBox(group,'守正立牌支脚',tx-3.45+dx,E.landingY+.10,-15.5,.05,.20,.14,paleMetal);leg.userData.noDoorCut=true;}
  const mottoStand=new THREE.Mesh(new THREE.PlaneGeometry(.82,1.02),new THREE.MeshLambertMaterial({map:mottoStandTex,emissive:0x22080a,emissiveIntensity:.30}));
  mottoStand.position.set(tx-3.45,E.landingY+.68,-15.52);mottoStand.rotation.y=Math.PI;mottoStand.name='正门右侧守正立牌';mottoStand.userData.noDoorCut=true;group.add(mottoStand);
  const rixinStandTex=makeTex(256,320,(g,w,h)=>{
    g.fillStyle='#9b1b26';g.fillRect(0,0,w,h);g.strokeStyle='#c8cfd0';g.lineWidth=14;g.strokeRect(8,8,w-16,h-16);
    g.fillStyle='#f0d67e';g.font='bold 104px KaiTi, serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText('日',w/2,h*.34);g.fillText('新',w/2,h*.70);
  });
  const rixinFrame=campusBox(group,'正门左侧日新立牌底座框',tx+3.45,E.landingY+.68,-15.5,.82,1.02,.032,baseStone);rixinFrame.userData.noDoorCut=true;
  for(const dx of [-.34,.34]){const leg=campusBox(group,'日新立牌支脚',tx+3.45+dx,E.landingY+.10,-15.5,.05,.20,.14,paleMetal);leg.userData.noDoorCut=true;}
  const rixinStand=new THREE.Mesh(new THREE.PlaneGeometry(.82,1.02),new THREE.MeshLambertMaterial({map:rixinStandTex,emissive:0x22080a,emissiveIntensity:.30}));
  rixinStand.position.set(tx+3.45,E.landingY+.68,-15.52);rixinStand.rotation.y=Math.PI;rixinStand.name='正门左侧日新立牌';rixinStand.userData.noDoorCut=true;group.add(rixinStand);
  campusBox(group,'入口弧门地面黄色警示线',tx,E.landingY+.008,-15.5,7.4,.012,.14,new THREE.MeshLambertMaterial({color:0xd8b238})).userData.noDoorCut=true;

  // AC units + black refrigerant hose loop (photos 32 & 33)
  const hoseMat=new THREE.MeshLambertMaterial({color:0x2b3032});
  for(const [ax,ay,az] of [[tx-7.79,10.63,-9.30],[tx-18.75,10.62,-9.30],[tx+12.19,14.9,-9.3]]){
    campusBox(group,'高三楼立面空调外机',ax,ay,az,1.18,.76,.48,white);
    const fanTex=makeTex(128,128,(g,w,h)=>{g.fillStyle='#d2d6ce';g.fillRect(0,0,w,h);g.fillStyle='#3d4642';g.beginPath();g.arc(w/2,h/2,48,0,Math.PI*2);g.fill();g.strokeStyle='#9ea69e';g.lineWidth=2;for(let r=12;r<=46;r+=7){g.beginPath();g.arc(w/2,h/2,r,0,Math.PI*2);g.stroke();}});
    const fan=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshLambertMaterial({map:fanTex}));fan.position.set(ax-.18,ay,az-.245);fan.rotation.y=Math.PI;fan.name='空调外机风扇格栅';group.add(fan);
    campusBeam(group,'空调黑色冷媒弯管',[ax+.62,ay-.18,az-.16],[ax+.92,ay+.22,az-.04],.035,hoseMat);
  }
  const planting=new THREE.Group();planting.name='高三楼正门两侧绿化池';group.add(planting);
  const green=new THREE.MeshLambertMaterial({color:0x365b2b,flatShading:true}),trunkMat=new THREE.MeshLambertMaterial({color:0x5e4d3b});
  // 两侧低花池的石边沿弧阶向外张开。临天井一侧缩短，给右梯留通道。
  const lawn=new THREE.MeshLambertMaterial({color:0x536130});
  const darkBand=new THREE.MeshLambertMaterial({color:0x5e4441});
  for(const side of [-1,1]){
    const bed=new THREE.Group();bed.name='门阶两侧花圃';planting.add(bed);
    const outside=side<0?14.84:17.35;
    const plan=[...E.cheek,[outside,side<0?-20.55:-21.5],[outside,-10.83],[10.97,-10.83],[10.97,-15.61]];
    const shape=new THREE.Shape(plan.map(([x,z])=>new THREE.Vector2(tx+side*x,-z)));
    const block=(name,y,h,mat)=>{
      const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);
      const m=new THREE.Mesh(geo,mat);m.position.y=y;m.name=name;bed.add(m);
    };
    block('入口侧边白色花池',.075,1.82,edgeMat);
    block('花池褐色石材腰线',1.895,.13,darkBand);
    block('入口侧边绿地',2.025,.08,lawn);
    for(let i=0;i<plan.length;i++){
      const [x,z]=plan[i],[u,v]=plan[(i+1)%plan.length];
      campusBeam(bed,'花池浅色压顶',[tx+side*x,2.17,z],[tx+side*u,2.17,v],.169,white);
    }
    const x=tx+side*(side<0?13.63:15.03);
    const treeZ=side<0?-13.66:-14.21;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.091,.14,2.23,9),trunkMat);trunk.position.set(x,3.14,treeZ);trunk.name='正门圆冠树树干';bed.add(trunk);
    for(const [dx,y,dz,w,h] of [[-.35,2.61,-.18,1.08,.28],[.4,3.08,.22,1.10,.28],[-.2,3.53,-.25,1.21,.26],[0,4.18,.04,1.33,.63]]){
      const pad=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),green);
      pad.scale.set(w,h,w*.92);pad.position.set(x+side*dx,y,treeZ+dz);pad.name='正门圆冠绿树';bed.add(pad);
      if(dx)campusBeam(bed,'造型树枝',[x,y-.46,treeZ],[x+side*dx*1.53,y,treeZ+dz],.071,trunkMat);
    }
    for(let i=0;i<6;i++){
      const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),green);shrub.scale.set(.55,.32,.59);
      shrub.position.set(tx+side*(11.66+.33*i),2.31,-15.21-.69*i);shrub.name='正门两侧修剪绿篱';bed.add(shrub);
    }
    batchStaticBoxes(bed);
  }
  batchStaticBoxes(planting);
  return {stone};
}
