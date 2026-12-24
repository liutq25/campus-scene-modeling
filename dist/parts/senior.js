'use strict';

// ---------- src/scene/senior-entry-details.js ----------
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
  const bayWindow=makeTex(1024,1024,(g,w,h)=>{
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
  const canopyTex=makeTex(2048,256,(g,w,h)=>{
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
  const examTex=makeTex(2048,224,(g,w,h)=>{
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
  const ceilingTex=makeTex(1024,512,(g,w,h)=>{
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

// ---------- src/scene/senior-building.js ----------
/* 南侧高三楼：架空柱廊与五排教室窗、偏西红白弧形窗厅和红色弧形门廊。 */
{
  const S = SENIOR_SCHOOL;
  const group = new THREE.Group(); group.name = '高三楼航拍细化';
  placeOnSite(group,CAMPUS_PLAN.senior); scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xedeae0 });
  const red = new THREE.MeshLambertMaterial({ color: 0xa94f3b });
  const gray = new THREE.MeshLambertMaterial({ color: 0x969c95 });
  const metal = new THREE.MeshLambertMaterial({ color: 0xc3cbc6 });
  const westX = S.westX, eastX = S.eastX, spanX = eastX - westX, midX = (westX + eastX) / 2;
  // 面向广场的外墙从主楼连续弯出；左右两侧长度对照 2.jpg 与卫星图收束（西端 -40.5 接三层外挑红檐，东端 +50.0 接连廊）。
  function footprint(backZ){
    const points=SENIOR_FRONT_WALL.points.map(([x,z])=>new THREE.Vector2(x,-z));
    points.push(new THREE.Vector2(eastX,-backZ),new THREE.Vector2(westX,-backZ));
    return new THREE.Shape(points);
  }
  function solidFootprint(name,shape,y,h,material){
    const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);
    const mesh=new THREE.Mesh(geo,material);mesh.name=name;mesh.position.y=y;group.add(mesh);return mesh;
  }
  // The raised ground storey is an open, beam-supported colonnade. It is not
  // a solid classroom block with a single opening bored through its centre.
  const colonnadeCeiling=5.05;
  const body=classroomPlates(group,'高三楼前排主体',
    [...SENIOR_FRONT_WALL.points,[eastX,-1.8],[westX,-1.8]],colonnadeCeiling,S.floorH,S.floors-1);
  body.userData.frontWall={windowRows:S.floors-1,continuous:true,curved:true,backZ:-1.8,westX,eastX};
  solidFootprint('高三楼柱廊下方实心台基',footprint(-1.8),0,SENIOR_ENTRY.landingY,gray);
  solidFootprint('高三楼随弧墙延伸灰色屋面',footprint(1.0),S.height-.18,.24,campusRoofFinish());
  function wallFace(name,y0,y1,offset,material){
    const positions=[],uvs=[],indices=[],points=SENIOR_FRONT_WALL.points;
    let distance=0;const lengths=[0];
    for(let i=1;i<points.length;i++){distance+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(distance);}
    points.forEach(([x,z],i)=>{
      positions.push(x,y0,z+offset,x,y1,z+offset);uvs.push(lengths[i]/distance,0,lengths[i]/distance,1);
      if(i<points.length-1){const j=i*2;indices.push(j,j+1,j+2,j+2,j+1,j+3);}
    });
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,material);mesh.name=name;group.add(mesh);
  }
  const edge=SENIOR_FRONT_WALL.points,bandPoints=[];
  edge.forEach(([x,z])=>bandPoints.push(new THREE.Vector2(x,-z+0.1)));
  [...edge].reverse().forEach(([x,z])=>bandPoints.push(new THREE.Vector2(x,-z-0.12)));
  solidFootprint('高三楼弧墙连续白色檐带',new THREE.Shape(bandPoints),S.height,.86,white);
  campusBox(group,'高三楼院侧白色屋顶檐口',midX,S.height+.82,.95,spanX+.5,.14,.25,white);
  [westX-.15,eastX+.15].forEach(x=>campusBox(group,'高三楼屋顶端部檐口',x,S.height+.4,-4.0,.25,.8,10.3,white));
  const entryPodiumY=SENIOR_ENTRY.landingY;
  // 东端三层过渡连廊段（+50.0..+54.1），同设与主楼入口最上一阶等高的 2.035m 实体台基
  campusBox(group,'高三东端过渡段台基',(eastX+54.1)/2,entryPodiumY/2,-3.8,54.1-eastX,entryPodiumY,8.0,gray);
  // 外廊在东端向高三内院敞开，楼上两层保持完整。下部只设门框、侧墙及承托柱。
  campusBox(group,'高三东端三层连接过渡段',(eastX+54.1)/2,(5.05+10.8)/2,-3.8,54.1-eastX,10.8-5.05,8.0,white);
  campusBox(group,'东端换层通道贴砖侧墙',53.72,(entryPodiumY+5.05)/2,-3.8,.76,5.05-entryPodiumY,8.0,white);
  for(const z of [-7.58,-3.86,-.12]){
    campusBox(group,'东端换层通道白柱',50.13,(entryPodiumY+5.05)/2,z,.26,5.05-entryPodiumY,.31,white);
    campusBox(group,'东端通道顶梁',51.66,4.91,z,3.41,.29,.31,white);
  }
  campusBox(group,'东端过渡廊铺砖',51.78,entryPodiumY-.06,-3.83,3.22,.12,7.96,gray);
  campusBox(group,'高三东端过渡段平屋顶',(eastX+54.1)/2,10.92,-3.8,54.3-eastX,0.24,8.2,gray);
  for(let f=1;f<S.floors;f++){
    const y=colonnadeCeiling+f*S.floorH;
    wallFace('高三楼随弧墙弯转水平线',y-0.13,y+0.03,-0.04,white);
  }

  // 高三东端的三跨透空白框和竞赛楼共用折角，统一在 senior-forecourt.js 生成。
  const {stone:entryStone}=buildSeniorPhotoEntrance(group,white,gray);
  const E = SENIOR_ENTRY;
  // 入口每级只铺自己的弧面，内圈空出给上一级及中央平台，避免最上级与平台重叠。
  // 由椭圆与花池斜边求两端。每级的尾线就是上一级的前缘，侧面不穿到花池外。
  function entrySpan(rx,rz){
    const [[x0,z0],[x1,z1]]=E.cheek;
    const onEdge=t=>[x0+(x1-x0)*t,z0+(z1-z0)*t];
    let left=0,right=1;
    for(let n=0;n<32;n++){
      const t=(left+right)/2,[x,z]=onEdge(t);
      if(Math.hypot(x/rx,(z-E.centerZ)/rz)>1)right=t;else left=t;
    }
    return Math.acos(onEdge((left+right)/2)[0]/rx);
  }
  function entryArc(rx,rz,reverse=false){
    const angle=entrySpan(rx,rz),points=[];
    for(let j=0;j<=96;j++){
      const a=angle+(Math.PI-2*angle)*(reverse?j:96-j)/96;
      points.push(new THREE.Vector2(E.centerX+rx*Math.cos(a),-E.centerZ+rz*Math.sin(a)));
    }
    return points;
  }
  function entryShape(rx,rz,inner=false){
    const points=entryArc(rx,rz);
    if(inner)points.push(...entryArc(rx-E.widthTaper,rz-E.tread,true));
    else{
      const [x,z]=E.cheek[0];
      for(const sign of [1,-1]){
        const shoulder=[[x,z],[10.97,-15.61],[10.97,E.backZ]];
        for(const [u,d] of sign>0?shoulder:shoulder.reverse())
          points.push(new THREE.Vector2(E.centerX+sign*u,-d));
      }
    }
    return new THREE.Shape(points);
  }
  function finishGranite(geo){
    geo.rotateX(-Math.PI/2);
    const {position:p,normal:n,uv}=geo.attributes;
    for(let j=0;j<p.count;j++){
      const x=(p.getX(j)-E.centerX)*CAMPUS_PLAN.senior.sx,z=p.getZ(j)-E.centerZ,y=p.getY(j);
      // 侧面的原始 UV 把整块贴图压在每级立面上，按法线分别投影。
      const top=Math.abs(n.getY(j))>.6,alongX=Math.abs(n.getX(j))<Math.abs(n.getZ(j));
      uv.setXY(j,(top||alongX?x:z)/6.40+.27,(top?-z:y)/3.20+.38);
    }
    return geo;
  }
  const noseStone=new THREE.MeshLambertMaterial({color:0x424146});
  const pointing=new THREE.MeshLambertMaterial({color:0x777577});
  const stepsGroup=new THREE.Group();stepsGroup.name='高三楼弧形入口台阶';group.add(stepsGroup);
  for(let i=0;i<E.steps;i++){
    const rx=E.outerRX-i*E.widthTaper,rz=E.outerRZ-i*E.tread;
    const top=E.baseY+(i+1)*E.rise;
    const geometry=finishGranite(new THREE.ExtrudeGeometry(entryShape(rx,rz,true),{depth:top-E.baseY,bevelEnabled:false}));
    const step=new THREE.Mesh(geometry,entryStone); step.position.y=E.baseY;
    step.name='高三楼入口弧形踏步';
    step.userData.stair={index:i+1,topY:top,rx,rz,rise:E.rise,tread:E.tread}; stepsGroup.add(step);
    // 弧阶暗色防滑条沿石材边线连续布置。
    const edge=[...entryArc(rx,rz),...entryArc(rx-.042,rz-.044,true)];
    const edgeGeo=new THREE.ShapeGeometry(new THREE.Shape(edge));edgeGeo.rotateX(-Math.PI/2);
    const nosing=new THREE.Mesh(edgeGeo,noseStone);nosing.name='弧形灰石踏步深色防滑前缘';nosing.position.y=top+.004;stepsGroup.add(nosing);
    // 1 号片 39.6 秒。踏步沿弧分块，缝从前口折下，侧面收在花池边石内。
    // 板宽和错缝间距按原片的大致密度取值，窄缝不作为第二层踏面。
    const cut=entrySpan(rx,rz);
    for(let j=0;j<24;j++){
      const a=cut+(Math.PI-2*cut)*(j+.25+.5*(i%2))/24;
      const p=(u,h)=>[E.centerX+(rx-E.widthTaper*u)*Math.cos(a),top+h,E.centerZ-(rz-E.tread*u)*Math.sin(a)];
      campusBeam(stepsGroup,'正门弧阶灰石踏面接缝',p(.17,-.002),p(.996,-.002),.010,pointing).userData.noCollision=true;
      campusBeam(stepsGroup,'正门弧阶灰石立面接缝',p(-.002,-E.rise),p(-.002,-.004),.009,pointing).userData.noCollision=true;
    }
  }
  const landingGeo=new THREE.ExtrudeGeometry(entryShape(E.outerRX-E.steps*E.widthTaper,E.outerRZ-E.steps*E.tread),
    {depth:E.landingY-E.baseY,bevelEnabled:false,curveSegments:48});
  finishGranite(landingGeo);
  const landing=new THREE.Mesh(landingGeo,entryStone); landing.position.y=E.baseY;
  landing.name='高三楼入口弧形平台'; landing.userData.landingY=E.landingY; stepsGroup.add(landing);
  batchStaticBoxes(stepsGroup);


  // 前沿几处深色渍痕取自门头航拍。沿各级曲率贴合，避免用整幅图片盖住台阶。
  const wearTex=makeTex(512,128,(g,w,h)=>{
    const fog=(x,y,rx,ry,t)=>{
      g.save();g.translate(x,y);g.scale(rx,ry);
      const c=g.createRadialGradient(0,0,.02,0,0,1);
      c.addColorStop(0,'rgba(32,21,23,'+t+')');c.addColorStop(1,'rgba(34,22,33,0)');
      g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();
    };
    fog(w*.5,h*.54,230,65,.18);
    for(let i=0;i<68;i++)fog(w*(.19+Math.random()*.62),h*(.18+Math.random()*.64),15+Math.random()*61,4+Math.random()*24,.22);
  });
  const stain=new THREE.MeshBasicMaterial({map:wearTex,transparent:true,depthWrite:false,opacity:.60,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const stainGeo=new THREE.BufferGeometry(),xyz=[],uvs=[],indices=[];
  for(const [ax,half,start,count] of [[4.1,1.52,5,5],[-1.85,1.32,4,6],[-5.4,1.16,7,5],[8.3,.87,7,3]]){
    for(let j=start;j<Math.min(E.steps,start+count);j++){
      const top=E.baseY+E.rise*(j+1)+.001,rx=E.outerRX-j*E.widthTaper,rz=E.outerRZ-j*E.tread;
      for(let k=0;k<=12;k++){
        const f=k/12,a=Math.acos((ax+half*(f*2-1)+.19*Math.sin(j*9.1))/rx);
        const m=xyz.length/3;
        for(const t of [.06,.998]){
          xyz.push(E.centerX+(rx-t*E.widthTaper)*Math.cos(a),top,E.centerZ-(rz-t*E.tread)*Math.sin(a));
          uvs.push(f,(j-start+t)/count);
        }
        if(k<12)indices.push(m,m+1,m+2,m+1,m+3,m+2);
      }
    }
  }
  stainGeo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  stainGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));stainGeo.setIndex(indices);
  const wear=new THREE.Mesh(stainGeo,stain);wear.name='弧形踏步边缘磨痕';wear.userData.noCollision=true;wear.raycast=()=>{};group.add(wear);


  // 航拍显示东端仅有通往高二的折线连楼。山脚与东梯之间保留空地。

  // 高三临街侧两排红檐保留三层退台。楼板间只有五楼天台贯通。
  const terraceGroup=new THREE.Group();terraceGroup.name='高三楼双列外挑红檐与右端连楼平台';group.add(terraceGroup);
  const brickRed=new THREE.MeshLambertMaterial({color:0x923337});
  const flatRoof=campusRoofFinish('dark');
  const wingWindowMat=new THREE.MeshLambertMaterial({map:seniorClassroomFacade(1,5)});
  const endWindowMat=new THREE.MeshLambertMaterial({map:seniorClassroomFacade(1,4)});
  const connectorWindowMat=new THREE.MeshLambertMaterial({map:seniorClassroomFacade(4,4)});
  // 航拍里两翼的临街外墙均高出红檐一截，前排的端头呈白色实墙。
  const returnWindow=new THREE.MeshLambertMaterial({map:seniorClassroomFacade(2,2)});
  // 图三红线范围五楼露天。原西端两块封顶外壳及后排收头的高墙均不保留。
  const rows=[
    {id:'front',label:'前排',z0:-9,z1:-1.8,attachX:westX,tierRuns:[22.3,19.7,17.3]},
    {id:'middle',label:'中排',z0:23.20,
      z1:SENIOR_REAR_LAYOUT.middleZ+SENIOR_REAR_LAYOUT.middleDepth/2,attachX:-49.5,tierRuns:[13.3,10.7,8.3]}
  ];
  // 外挑翼每层完成面严格对齐教学楼走廊，厚板底面不再沿用场外标高。
  const tierLevels=[1,2,3].map(n=>5.05+n*S.floorH-.20);
  const podiumY=SENIOR_ENTRY.landingY;
  rows.forEach(row=>{
    const {attachX,tierRuns}=row;
    const wing=new THREE.Group();wing.name='高三楼'+row.label+'端三层红檐外挑楼';terraceGroup.add(wing);
    wing.userData.parallelWing={row:row.id,attachX,axis:'-X',z0:row.z0,z1:row.z1};
    const baseX0=attachX-tierRuns[0],baseX1=attachX+.25,baseX=(baseX0+baseX1)/2,baseW=baseX1-baseX0,baseZ=(row.z0+row.z1)/2;
    const oneFH=5.05-podiumY;
    campusBox(wing,'高三楼外挑楼台基',baseX,podiumY/2,baseZ,baseW,podiumY,row.z1-row.z0-.5,gray);
    campusBox(wing,'高三楼外挑楼首层',baseX,podiumY+oneFH/2,baseZ,baseW,oneFH,row.z1-row.z0-.5,white);
    const baseFacade=new THREE.Mesh(new THREE.PlaneGeometry(baseW-2,2.05),wingWindowMat);
    baseFacade.position.set(baseX,podiumY+oneFH*.52,row.z0+.23);baseFacade.rotation.y=Math.PI;baseFacade.name='高三楼外挑楼首层窗带';wing.add(baseFacade);
    tierRuns.forEach((run,i)=>{
      const y=tierLevels[i],prevY=i===0?5.05:tierLevels[i-1],th=y-prevY,x1=attachX+.25,x0=attachX-run,x=(x0+x1)/2,w=x1-x0,z=(row.z0+row.z1)/2,d=row.z1-row.z0;
      campusBox(wing,'高三楼外挑檐下白色楼体',x,(prevY+y)/2,z,w,th,d-.5,white);
      campusBox(wing,'高三楼外挑檐灰色平台面',x,y+.10,z,w+.55,.20,d+.55,flatRoof);
      [[x,row.z0-.28,w+.65,.34],[x,row.z1+.28,w+.65,.34],[x0-.28,z,.34,d+.45],[x1+.28,z,.34,d+.45]].forEach(([px,pz,pw,pd])=>{
        campusBox(wing,'高三楼外挑红色屋檐',px,y-.44,pz,pw,.86,pd,brickRed);
        campusBox(wing,'高三楼外挑屋檐白色压顶',px,y+.075,pz,pw+.08,.12,pd+.08,white);
        campusBox(wing,'高三楼外挑屋檐白色下口',px,y-.92,pz,pw,.10,pd,white);
      });
      const facade=new THREE.Mesh(new THREE.PlaneGeometry(Math.max(2.4,w-2),Math.min(2.1,th-.4)),wingWindowMat);
      facade.position.set(x,(prevY+y)/2-.1,row.z0+.23);facade.rotation.y=Math.PI;facade.name='高三楼外挑楼横向窗带';wing.add(facade);
      const endFacade=new THREE.Mesh(new THREE.PlaneGeometry(d-1.6,Math.min(2.1,th-.4)),endWindowMat);
      endFacade.position.set(x0-.02,(prevY+y)/2-.1,z);endFacade.rotation.y=-Math.PI/2;endFacade.name='高三楼外挑楼端部窗带';wing.add(endFacade);
    });
    const frontZ=(row.z0+row.z1)/2,span=row.z1-row.z0;
    const firstFloor=new THREE.Mesh(new THREE.PlaneGeometry(span-1.44,2.04),endWindowMat);
    firstFloor.position.set(baseX0-.029,3.51,frontZ);firstFloor.rotation.y=-Math.PI/2;
    firstFloor.name='临街退台底部窗带';wing.add(firstFloor);
    for(let k=0;k<tierRuns.length;k++){
      const xo=attachX-tierRuns[k]-.26,y=tierLevels[k]+.21;
      const outside=k+1<tierRuns.length?2.82:Math.min(7,attachX-xo);
      // 朝廊侧不横一段墙。五楼外周由统一天台收边。
      if(k<2)for(const dz of [row.id==='front'?-1:1]){
        campusBox(wing,'退台两端矮白墙',xo+outside*.5,y+.26,frontZ+dz*(span*.5+.13),outside,.54,.15,white);
      }
      if(k<2)campusBox(wing,'临街退台白色压边',xo,y+.09,frontZ,.14,.21,span+.36,white);
      if(k===2)continue;
      for(const h of [.46,.91])campusBox(wing,'退台临街扶手',xo,y+h,frontZ,.046,.045,span+.19,metal);
      for(let j=0;j<=Math.ceil(span/.40);j++)campusBox(wing,'退台栏杆细柱',xo,y+.45,row.z0+j*span/Math.ceil(span/.40),.028,.91,.028,metal);
    }
    batchStaticBoxes(wing);
  });
  const connectorWidth=4.5,connectorEast=-59.0,connectorWest=connectorEast-connectorWidth,connectorCenterX=(connectorEast+connectorWest)/2;
  const gapZ0=rows[0].z1,gapZ1=21,gapDepth=gapZ1-gapZ0,gapCenterZ=(gapZ0+gapZ1)/2;
  const connector=new THREE.Group();connector.name='高三楼平行两翼最右端连接楼';terraceGroup.add(connector);
  connector.userData.endConnector={connects:['front','middle'],x0:connectorWest,x1:connectorEast,z0:gapZ0,z1:gapZ1,floors:4,topPlatformY:tierLevels[2]};
  campusBox(connector,'两翼端部连接楼台基',connectorCenterX,podiumY/2,gapCenterZ,connectorWidth,podiumY,gapDepth,gray);
  campusBox(connector,'两翼端部连接楼实体楼体',connectorCenterX,(podiumY+tierLevels[2])/2,gapCenterZ,connectorWidth,tierLevels[2]-podiumY,gapDepth,white);
  const endFront=new THREE.Mesh(new THREE.PlaneGeometry(connectorWidth-.45,tierLevels[2]-podiumY-.3),connectorWindowMat);
  endFront.position.set(connectorCenterX,(podiumY+tierLevels[2])/2,gapZ0-.02);endFront.rotation.y=Math.PI;endFront.name='端部连接楼南向连续窗带';connector.add(endFront);
  const endRear=new THREE.Mesh(new THREE.PlaneGeometry(connectorWidth-.45,tierLevels[2]-podiumY-.3),connectorWindowMat);
  endRear.position.set(connectorCenterX,(podiumY+tierLevels[2])/2,gapZ1+.02);endRear.rotation.y=Math.PI;endRear.name='端部连接楼北向连续窗带';connector.add(endRear);
  // 两排红檐中间是较窄的白色窗间，两侧均有暗红水平檐。下方有带白色雨篷的深色玻璃开间。
  const neutralGlass=new THREE.MeshLambertMaterial({color:0x34434b});
  const inset=new THREE.MeshLambertMaterial({color:0x777f80});
  const central=10.52;
  for(const side of [-1,1]){
    const z0=side<0?gapZ0:central+5.09,z1=side<0?central-5.09:gapZ1;
    campusBox(connector,'连楼侧面暗色廊窗',connectorWest-.066,7.76,(z0+z1)/2,.18,12.16,z1-z0,neutralGlass);
    for(const y of [2.44,5.19,8.29,11.53,14.12]){
      campusBox(connector,'连楼暗红色廊沿',connectorWest-.21,y-.45,(z0+z1)/2,.27,.73,z1-z0,brickRed);
      campusBox(connector,'连楼水平压顶',connectorWest-.24,y,(z0+z1)/2,.38,.17,z1-z0,white);
    }
  }
  campusBox(connector,'白色窗间中部双列窗',connectorWest-.09,10.76,central,.22,6.13,9.72,returnWindow);
  const curtainCenter=central-.02;
  campusBox(connector,'街侧雨棚下玻璃隔扇',connectorWest-.13,4.16,curtainCenter,.31,5.07,9.36,neutralGlass);
  for(let i=0;i<7;i++)campusBox(connector,'街侧窗厅细竖框',connectorWest-.33,4.12,curtainCenter-4.62+i*1.54,.094,5.28,.087,metal);
  for(const h of [1.54,3.51,5.76,6.72])campusBox(connector,'街侧窗厅横框',connectorWest-.32,h,curtainCenter,.19,.14,9.36,metal);
  campusBox(connector,'临街中部白色挑檐',connectorWest-1.57,6.87,curtainCenter,3.22,.21,10.53,white);
  for(const dz of [-4.78,4.78]){
    campusBox(connector,'临街挑檐下细立柱',connectorWest-2.89,3.82,curtainCenter+dz,.13,5.98,.16,inset);
    campusBeam(connector,'临街挑檐撑杆',[connectorWest-2.84,6.8,central+dz],[connectorWest,8.01,central+dz],.063,metal);
  }
  // 临街玻璃门厅保持原立面。上方盖板与天台分开，不能越过原有街墙。
  const platEast=-58.85,platformX=(connectorWest+platEast)/2,platformWidth=platEast-connectorWest;
  campusBox(connector,'最高红檐与端部连楼一体化平台面',platformX,tierLevels[2]+.10,gapCenterZ,platformWidth,.20,gapDepth+.6,flatRoof);
  campusBox(connector,'临街连楼平屋面盖板',connectorWest+1.98,tierLevels[2]+.231,central,4.28,.113,10.29,campusRoofFinish('pale'));
  campusBox(connector,'平台外端白色压顶',(connectorWest+.15),tierLevels[2]+.075,gapCenterZ,.38,.12,gapDepth+.85,white);
  // 地势落至下穿道路，按临街立面补出低层窗带及端部白色雨篷。
  const low=CAMPUS_PLAN.street.y,flankWidth=7.4;
  // 右树池与低层台基原先相互穿插，石牌后的外墙沿校门原转角退出树池。
  // 只处理地下背衬，保留两翼全部楼板与上方退台。
  for(const [a,b,x] of [[-9,-5.58,-55.93],[-5.58,-1.8,-62.8],[-1.8,21,-63.5],[21,35.8,-62.8],[35.8,70.9,-62.25]]){
    const cx=x+flankWidth*.5,z=(a+b)/2;
    campusBox(connector,'高三临街下层立面',cx,low/2,z,flankWidth,-low,b-a,white);
    campusBox(connector,'高三临街腰线',x-.07,-.28,z,.26,.28,b-a,gray);
    campusBox(connector,'高三临街勒脚',x-.05,low+.57,z,.15,1.1,b-a,flatRoof);
    if(a===-9)continue;
    const n=Math.max(1,Math.floor((b-a)/4.2));
    for(let j=0;j<n;j++){
      const zz=a+(b-a)*(j+.5)/n;
      if(zz>5.6&&zz<14.8)continue;
      campusBox(connector,'临街下层深色方窗',x-.052,low+2.91,zz,.11,1.84,2.66,flatRoof);
      campusBox(connector,'深色方窗浅色窗框',x-.125,low+2.91,zz,.054,1.85,.08,white);
    }
  }
  const glazing=new THREE.MeshLambertMaterial({color:0x456678});
  campusBox(connector,'临街入口通高玻璃',-63.62,low+2.64,9.6,.15,4.93,8.9,glazing);
  for(let k=0;k<7;k++)campusBox(connector,'临街玻璃竖梃',-63.73,low+2.64,5.19+k*1.47,.12,4.98,.074,metal);
  campusBox(connector,'临街入口雨篷白檐',-64.64,.31,9.6,2.54,.35,10.40,white);
  for(const z of [4.72,14.48])campusBox(connector,'雨篷窄柱',-65.76,(low+.12)/2,z,.24,-low+.12,.25,metal);
  batchStaticBoxes(connector);
  terraceGroup.userData.photoLayout={rows:rows.map(({id,z0,z1,attachX,tierRuns})=>({id,z0,z1,attachX,tierRuns})),tierRuns:rows[0].tierRuns,tierLevels,
    connector:{x0:connectorWest,x1:connectorEast,z0:gapZ0,z1:gapZ1},continuousTopPlatform:true};

  // 弧形梯厅两侧在老照片中有透空的白框，给屋顶留出天光。
  for(const s of [-1,1]){
    const x=SENIOR_ENTRY.centerX+s*7.6;
    for(const dx of [-2,2])campusBox(group,'梯厅顶端白框立柱',x+dx,S.height+1.52,-8.45,.28,3.04,.28,white);
    campusBox(group,'梯厅顶端透空横梁',x,S.height+3.02,-8.45,4.28,.26,.32,white);
    for(const z of [-8.45,-6.25,-4.05])campusBox(group,'屋面透空格架',x,S.height+3.02,z,4.28,.22,.25,white);
    for(const dx of [-2,2])campusBox(group,'屋面透空格架侧梁',x+dx,S.height+3.02,-6.25,.25,.24,4.5,white);
  }
  [[-34, -4.2], [30, -4.2]].forEach(([x, z]) => campusBox(group, '高三楼屋面设备', x, S.height + 1, z, 6, 1.8, 3.2, white));
  batchStaticBoxes(group);
}

/* 校门侧单梯。上段从场顶到转台，转台侧口只向北接回风雨场，南侧由同一条梯下到地面。 */
const gateRun=(()=>{
  const {upper,lower,going,landing,base,apron}=WF.gateSteps;
  const head=WF.z1+2,join=head+upper*going,leave=join+landing;
  return {head,join,leave,foot:leave+lower*going,upper,lower,going,base,apron};
})();
const CAMPUS_LINK = {
  start: new THREE.Vector3(WF.x1 - 3, WF.mezzanineY, WF.z1),
  end: new THREE.Vector3(-51,WF.mezzanineY,gateRun.leave),
  level: WF.mezzanineY, roofLevel: WF.h + 0.02, width: 3.6
};
{
  const C = CAMPUS_LINK, group = new THREE.Group(); group.name = '风雨操场夹层至高三楼连廊'; scene.add(group);
  group.userData.link = { start: C.start.toArray(), end: C.end.toArray(), level: C.level };
  const white = new THREE.MeshLambertMaterial({ color: 0xe7e4d9 });
  const gray = new THREE.MeshLambertMaterial({ color: 0x909b94 });
  const metal = new THREE.MeshLambertMaterial({ color: 0xbfcac4 });
  const delta = C.end.clone().sub(C.start), length = delta.length(), yaw = Math.atan2(delta.x, delta.z);
  const mid = C.start.clone().add(C.end).multiplyScalar(0.5), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const deck = campusBox(group, '夹层连廊结构板', mid.x, C.level - 0.12, mid.z, C.width, 0.24, length, white);
  deck.rotation.y = yaw;
  // 楼梯和转台共用一个折坡顶，仅补齐风雨场屋檐到斜顶起点的一小段。
  const coverZ=gateRun.head-.48;
  campusBox(group,'夹层连廊平屋盖',mid.x,C.roofLevel-.12,(C.start.z+coverZ)/2,
    C.width+.6,.24,coverZ-C.start.z,gray);
  campusBox(group,'夹层转台南端收口',mid.x,C.level+.50,C.end.z-.023,C.width,.996,.15,white);
  campusBox(group,'夹层转台南端压顶',mid.x,C.level+1.025,C.end.z-.023,C.width+.035,.06,.18,metal);
  [-1, 1].forEach(side => {
    const a = C.start.clone().addScaledVector(right, side * C.width / 2);
    const b = C.end.clone().addScaledVector(right, side * C.width / 2);
    // 9.mp4 52.33 秒外梯斜段旁的水平接入处。靠临场一侧横杆在共用平台断开。
    for(const [from,to] of [[a.z,side<0?b.z:gateRun.join+.02]])
      for(const h of [.58,1.06])campusBeam(group,'连廊水平扶手',[a.x,C.level+h,from],[b.x,C.level+h,to],.055,metal);
    const posts=Math.ceil(length/1.45);
    for (let i = 0; i <= posts; i++) {
      const p = a.clone().lerp(b, i / posts);
      if(side>0&&p.z>gateRun.join+.01)continue;
      campusBox(group, '', p.x, C.level + 0.52, p.z, 0.055, 1.04, 0.055, metal);
      if (i % 4 === 0 || i===posts) {
        campusBox(group, '架空连廊落地柱', p.x, (C.level - 0.24) / 2, p.z, 0.28, C.level - 0.24, 0.28, white);
        if(p.z<coverZ)campusBox(group,'连廊上部白柱',p.x,(C.level+C.roofLevel)/2,p.z,.20,C.roofLevel-C.level-.18,.20,white);
      }
    }
  });
  campusBox(group, '风雨操场南端蓝色雨棚', WF.x1 - 2.3, 6.95, WF.z1 - 4.5, 5.4, 0.18, 11,
    new THREE.MeshLambertMaterial({ color: 0x5795b4 }));
  batchStaticBoxes(group);
}

// ---------- src/scene/school-inscription.js ----------
/* A001 正射校读。只保留笔画转折点，坐标单位为 1/300 m；不是字体文件或照片。
 * 校名从街面读左至右，阴刻金底。〔树后、朝马路〕由校友确认，埋深与进退位置推估。 */
function buildSchoolInscription(parent){
  const profiles=[[[[67,131,66,145,60,160,45,174,41,182,42,194,48,211,72,240,62,259,54,265,54,269,49,275,50,286,54,292,70,291,83,277,115,271,125,271,129,274,132,282,137,282,142,278,145,268,157,265,163,269,167,285,173,292,176,292,192,279,206,246,212,240,228,242,233,246,234,276,237,286,245,296,252,292,256,282,246,204,245,173,249,164,249,154,257,140,255,133,224,132,217,128,194,129,181,138,155,139,144,131,138,130,123,138,102,140,82,128,71,128],[159,215,156,221,146,226,124,227,119,223,120,218,128,212,150,209],[235,200,233,212,226,220,213,220,204,213,203,203,208,198,228,195],[161,189,155,195,134,196,126,199,121,196,121,191,125,187,144,182,155,183],[75,173,90,176,96,180,105,201,106,220,102,225,102,231,112,238,126,241,128,246,123,250,100,255,97,252,95,237,89,223,87,205,72,177],[113,158,123,154,128,156,131,161,126,166,117,167,113,163],[175,150,181,154,191,175,190,193,193,198,191,219,185,228,180,246,175,251,149,251,144,246,147,240,166,240,170,234,169,217,172,209,172,193,176,189,180,177,175,172,156,166,150,158,155,153],[197,156,213,149,229,149,237,157,240,167,230,173,212,176,200,169]]],[[[236,127,230,124,211,125,203,122,139,124,119,129,103,141,64,126,36,127,25,142,31,165,32,180,29,202,28,260,35,281,40,283,46,278,48,264,54,255,64,252,70,247,88,242,107,230,111,222,110,212,99,205,90,194,89,187,102,171,116,167,124,173,128,195,125,260,129,272,133,276,196,271,213,284,222,283,231,269,230,253,225,234,225,181,227,169,238,144],[143,219,155,212,191,210,204,218,202,236,196,241,171,243,161,240,154,244,148,244,143,238],[48,223,49,209,55,205,72,206,80,213,77,221,56,230],[49,171,51,164,57,160,75,159,82,162,73,172,63,177,56,177],[142,175,145,164,158,155,195,155,202,158,207,166,205,174,199,180,160,186,151,184]]],[[[32,155,22,172,20,202,22,219,32,230,33,235,21,245,11,248,13,264,22,266,55,257,72,257,83,254,95,254,99,258,92,267,49,278,43,286,43,291,48,295,66,296,109,282,119,274,125,265,132,262,139,266,141,272,161,286,188,294,206,295,212,291,213,280,205,271,197,266,184,266,160,260,155,256,155,251,159,248,171,248,184,251,193,250,202,254,213,253,219,256,231,256,240,252,249,243,247,232,244,229,231,230,226,226,231,213,229,168,224,154,212,143,198,141,190,136,155,135,139,130,122,119,109,118,104,121,102,130,95,135,40,150],[37,179,44,172,72,174,87,186,102,191,113,200,129,200,135,205,135,209,128,219,118,221,103,209,83,198,59,193,57,199,63,209,71,213,71,219,75,226,60,233,45,235,39,229,40,205],[168,158,207,158,210,161,210,190,205,202,205,214,209,222,205,226,179,229,169,226,153,226,149,223,155,197,162,187,164,163],[146,161,145,178,138,185,127,182,117,174,100,174,95,170,102,161,108,158,139,156]]],[[[27,128,24,134,25,149,34,161,44,167,45,177,42,184,21,206,21,220,28,228,41,227,59,221,88,219,94,226,87,232,50,234,25,244,13,246,10,258,15,266,33,267,60,255,80,250,86,251,88,257,84,263,72,269,52,273,49,276,50,282,61,294,72,298,85,297,101,285,117,291,180,284,216,287,241,287,244,285,246,274,241,265,233,261,210,259,204,253,206,240,215,220,213,214,204,213,194,216,193,220,198,226,196,247,189,256,183,259,176,255,178,228,169,215,163,215,159,220,159,239,163,255,160,260,154,263,146,255,141,216,146,210,152,208,199,207,218,197,230,197,242,193,258,178,253,164,201,155,187,143,174,122,165,122,160,126,157,138,146,152,129,162,114,167,114,181,109,187,106,187,102,182,103,172,112,166,112,155,123,141,122,131,114,123,89,125,61,122],[126,201,133,208,133,212,122,230,130,257,125,263,113,267,109,263,111,238,121,204],[176,162,185,175,178,180,161,181,157,177,160,169,168,162],[83,162,86,168,82,181,73,186,67,186,64,183,67,176,66,165,72,160]]],[[[26,259,26,266,33,272,52,271,99,262,125,261,131,263,134,267,128,277,106,284,95,283,82,288,80,291,83,299,94,301,99,305,114,305,141,299,149,288,158,267,162,264,193,267,211,276,229,279,249,271,253,267,255,253,250,248,225,248,205,243,192,244,183,242,178,238,181,230,211,221,219,215,220,211,216,204,203,196,178,191,131,190,111,195,85,196,61,202,54,213,57,223,69,230,89,225,108,216,123,231,124,235,120,240,115,242,109,240,50,242,34,251],[139,216,141,214,158,215,161,217,161,221,153,227,147,227,142,224]],[[255,207,243,173,228,161,214,159,208,155,207,139,202,128,193,118,185,117,183,119,185,143,180,149,169,154,150,146,135,126,127,128,114,145,99,153,94,150,86,135,89,129,88,125,72,119,61,137,63,157,58,161,50,162,45,167,34,169,25,181,20,219,25,232,31,235,38,230,39,222,44,216,45,199,49,195,132,182,193,185,199,189,228,191,234,202,231,216,236,225,234,231,236,235,242,235,252,230]]],[[[226,146,194,145,175,131,167,130,160,131,152,145,141,148,131,147,110,158,98,156,91,147,90,133,88,131,83,132,74,138,74,146,69,150,53,154,41,154,22,164,23,177,20,186,30,194,39,195,58,190,67,190,70,193,70,201,66,207,55,214,36,219,30,224,27,242,32,249,36,250,56,238,68,238,74,247,74,272,77,276,77,284,83,292,89,291,95,283,94,240,100,233,116,234,120,229,120,223,98,201,96,194,112,184,120,175,138,173,143,178,120,194,116,199,116,205,130,217,140,219,158,240,151,248,138,255,109,262,106,267,109,272,110,283,114,286,125,286,151,278,167,264,173,262,199,281,214,281,221,286,241,282,246,279,250,269,246,255,207,250,194,244,187,233,189,223,199,210,219,207,224,202,221,189,218,186,204,181,192,171,222,160,228,153],[173,166,184,171,185,199,184,213,175,223,166,220,155,204,161,193,156,176,160,171]]]];
  const run='潮阳实验学校',span=5.76,height=2.14,thickness=.35,depth=.016;
  const street=new THREE.Group();street.name='高中部右侧校名石牌';
  street.position.set(-55.86,-3.53,119.28);street.rotation.y=-Math.PI/2;
  street.userData.stoneSign={span,height,face:'-X',depth,thickness,letters:run,panels:6,estimate:true};
  parent.add(street);
  let state=74117;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const granite=makeTex(512,1024,(c,w,h)=>{
    const img=c.createImageData(w,h),a=img.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=4*(y*w+x),mineral=rand(),v=107+3*Math.sin((y+.45*x)*.031)+2*Math.cos(y*.11-x*.027)+
        8*Math.sin(x*.013+Math.cos(y*.044))+(rand()+rand()-1)*84+(mineral>.94?71:mineral<.13?-36:0);
      a[i]=v-6;a[i+1]=v;a[i+2]=v+8;a[i+3]=255;
    }
    c.putImageData(img,0,0);
    for(let i=0;i<16039;i++){
      c.fillStyle=i%5?'rgba(8,13,23,.25)':'rgba(237,233,214,.42)';
      c.fillRect(rand()*w,rand()*h,.8+rand()*1.65,.4+rand()*1.72);
    }
  });
  granite.name='青灰花岗岩细晶';
  const material=(color,name)=>{const m=new THREE.MeshLambertMaterial({color});m.name=name;return m;};
  const face=new THREE.MeshPhongMaterial({map:granite,color:0xf8f8f8,emissive:0x17181b,emissiveIntensity:.48,shininess:32,specular:0x373635});
  face.name='校名石青灰磨光面';
  const base=material(0x27282b,'石牌黑色基脚'),mortar=material(0x333437,'石板暗缝');
  const edge=material(0x62543a,'刻槽侧壁'),pale=material(0xe9e7df,'白色瓷面'),grout=material(0xbdbbb5,'柱面砖缝');
  const gold=new THREE.MeshPhongMaterial({color:0xffc844,specular:0xffe7a0,emissive:0x92630a,emissiveIntensity:.35,shininess:25});
  gold.name='校名字槽金色填漆';
  const line=material(0xc29b4b,'滴水口黄铜收边');
  const box=(n,x,y,z,w,h,d,m)=>campusBox(street,n,x,y,z,w,h,d,m);
  const relief=(n,s,m,z,d)=>{
    const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:1});
    const obj=new THREE.Mesh(geo,m);
    obj.position.z=z;obj.name=n;obj.userData.noCollision=true;street.add(obj);return obj;
  };
  // 实心背衬承担碰撞，凹槽用带孔的正面、槽壁、后退的字底及封闭笔画里的石芯构成。
  box('校名石整板背衬',0,height/2,-(thickness+depth)/2,span,height,thickness-depth,mortar);
  const pitch=span/6;
  function loop(u,a){
    const ps=[];
    for(let i=0;i<a.length;i+=2)ps.push(new THREE.Vector2(u+a[i]/300,height-a[i+1]/300));
    return ps;
  }
  function slab(part,u){
    const cut=relief('石牌分板与刻槽',part,[face,edge],-depth,depth);
    const uv=cut.geometry.attributes.uv,p=cut.geometry.attributes.position;
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-u)/pitch,p.getY(i)/height);
  }
  profiles.forEach((parts,k)=>{
    const u=-span/2+pitch*k,lo=u+.0035,hi=u+pitch-.0035,b=.005,h=height-.005,bevel=.011;
    const block=new THREE.Shape([[lo+bevel,b],[hi-bevel,b],[hi,b+bevel],[hi,h-bevel],[hi-bevel,h],[lo+bevel,h],[lo,h-bevel],[lo,b+bevel]].map(a=>new THREE.Vector2(...a)));
    for(const [outside,...cutouts]of parts){
      const pts=loop(u,outside),stroke=new THREE.Shape(pts);
      block.holes.push(new THREE.Path(pts));
      for(const c of cutouts){
        const core=loop(u,c);stroke.holes.push(new THREE.Path(core));slab(new THREE.Shape(core),u);
      }
      const letter=relief('校名阴刻金字·'+run[k],stroke,gold,-depth+.0006,.004);
      letter.userData.signLetter=run[k];
    }
    slab(block,u);
  });
  // 左上和右下小印只见轮廓，保留金线，不编印文。
  for(const [x,y]of [[-2.763,1.91],[2.705,.82]]){
    for(const t of [-1,1]){
      box('校名边印竖线',x+t*.05,y,.002,.010,.184,.005,line);
      box('校名边印横线',x,y+t*.087,.002,.11,.010,.005,line);
    }
  }
  box('石牌上沿压边',0,height+.008,-thickness/2,span+.016,.024,thickness+.022,face);
  for(const side of [-1,1])box('石牌侧边磨面',side*(span/2+.006),height/2,-thickness/2,.018,height,thickness,face);
  box('石牌近黑基脚',0,-.184,-.19,span+.10,.36,thickness+.11,base);
  box('石牌基脚滴水边',0,-.034,-.197,span+.126,.058,thickness+.15,mortar);
  // 照片右边白砖转角和上沿金属折边。只沿既有门侧墙补面，不推断门卫室内间。
  for(let i=0;i<9;i++){
    const y=-.31+(i+.5)*.41;
    box('石牌旁白砖转角',3.015,y,-.625,.394,.403,.62,pale);
    box('石牌旁白墙短收口',3.86,y,-.756,1.30,.403,.284,pale);
  }
  box('石牌墙角砖缝背衬',3.77,1.53,-.74,1.76,3.69,.21,grout);
  box('石牌旁墙顶收边',3.67,3.39,-.58,1.83,.05,.82,pale);
  for(const d of [0,.155]){
    box('白墙顶铜色折边',3.67,3.44+d,-.206,1.81,.022,.035,line);
    box('白墙顶铜色回折',2.77,3.44+d,-.58,.027,.022,.778,line);
  }
  // 近照中牌脚前是间隔栽种的窄叶团簇。以原有树池土面为根部，保留树后转角的视线。
  const leaf=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  leaf.name='校名石前细叶绿篱';
  const verts=[],cols=[],a=new THREE.Vector3(),b=new THREE.Vector3(),tip=new THREE.Vector3();
  const c=new THREE.Color(),up=new THREE.Vector3(0,1,0),d=new THREE.Vector3(),lat=new THREE.Vector3();
  const shade=[0x173b2a,0x345939,0x254c35,0x456d45,0x31583c];
  function vertex(p,v){verts.push(p.x,p.y,p.z);cols.push(c.r*v,c.g*v,c.b*v);}
  for(const [x,z,r] of [[-2.58,1.49,.59],[-1.78,.96,.69],[.62,1.08,.605],[2.565,1.10,.69],[3.84,1.78,.615]]){
    const cy=-.058;
    const heart=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),material(0x284935,'石前常绿灌木'));
    heart.name='石牌前修剪球灌';heart.position.set(x,cy+.17,z);heart.scale.set(r*.83,r*.925,r*.84);street.add(heart);
    for(let i=0;i<478;i++){
      const w=rand()*Math.PI*2,v=rand()*1.53-.53,j=Math.sqrt(1-v*v);
      const center=new THREE.Vector3(x+r*.79*j*Math.sin(w),cy+.17+r*.89*v,z+.77*r*j*Math.cos(w));
      const size=.11+rand()*.075;
      for(let k=0;k<7;k++){
        c.setHex(shade[Math.floor(rand()*shade.length)]);
        const angle=w+k*2.4;
        d.set(.53*j*Math.sin(w)+.69*Math.sin(angle),v*.81+rand()*.8-.1,.58*j*Math.cos(w)+.63*Math.cos(angle)).normalize();
        lat.crossVectors(d,up).normalize().multiplyScalar(.006+rand()*.007);
        a.copy(center).addScaledVector(d,size*.42).add(lat);b.copy(a).addScaledVector(lat,-2);
        tip.copy(center).addScaledVector(d,size);tip.y-=.026;
        vertex(center,.41);vertex(b,.8);vertex(a,.96);vertex(a,.96);vertex(b,.8);vertex(tip,1.39);
      }
    }
  }
  // 1.mp4 18.9–21.6 秒从车道上方看，阶右枝叶遮住牌顶。A001 从低处可看清所有金字。
  // 从既有树池主干分叉，枝端落在两条不同高度的视线之间，不增加新树或收窄人行道。
  const wood=material(0x51443a,'宽阶树池侧枝');
  const drift=(a,b,w)=>{
    const obj=campusBeam(street,'校名牌上方垂枝',a,b,w,wood);
    obj.userData.noCollision=true;
  };
  const foliageCore=material(0x264931,'阶侧乔木内冠');
  const under=[-3.92,3.002,2.75];
  drift(under,[-1.21,3.485,3.36],.147);
  drift([-1.21,3.485,3.36],[1.292,2.993,3.41],.09);
  drift([1.292,2.993,3.41],[2.42,2.64,3.96],.061);
  for(const [x,y,z,r] of [[-3.46,2.462,3.44,1.11],[-2.413,2.252,3.93,1.056],
      [-1.41,2.357,4.01,1.14],[-.49,2.26,4.13,1.17],[.54,2.265,4.08,1.126],[1.57,2.404,3.95,1.07],
      [2.435,2.415,3.91,.996]]){
    const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),foliageCore);
    m.name='阶右大树低垂冠内层';m.position.set(x,y,z);m.scale.set(r*.92,r*.813,r*.758);
    m.userData.noCollision=true;street.add(m);
    for(let j=0;j<530;j++){
      const q=rand()*Math.PI*2,bias=rand()*2-1,r0=r*(.84+.16*rand()),j0=Math.sqrt(1-bias*bias)*r0;
      const u=Math.sin(q)*j0,v=bias*r0*.91,w=Math.cos(q)*j0*.831,flank=new THREE.Vector3(x+u,y+v,z+w);
      for(let i=0;i<6;i++){
        const ph=2.36*i+q;
        c.setHex([0x325d35,0x416445,0x305336,0x25472b][(i+j)%4]);
        d.set(u*.45+.54*Math.sin(ph),-.5+v*.45+.45*rand(),w*.56+.52*Math.cos(ph)).normalize();
        lat.crossVectors(d,up).normalize().multiplyScalar(.021+.012*rand());
        a.copy(flank).add(lat);b.copy(flank).sub(lat);
        tip.copy(flank).addScaledVector(d,.096+.143*rand());tip.y-=.056;
        vertex(a,.28);vertex(b,.32);vertex(tip,.48+rand()*.23);
      }
    }
  }
  const leaves=new THREE.BufferGeometry();
  leaves.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  leaves.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));leaves.computeVertexNormals();
  const foliage=new THREE.Mesh(leaves,leaf);
  foliage.name='石牌前细叶簇';foliage.userData.noCollision=true;street.add(foliage);
  batchStaticBoxes(street);
}

// ---------- src/scene/senior-gate.js ----------
/* 下穿道路、圆形采光井和双侧台阶。视频 1 18.8–25.1 s、2 22–30 s。
 * 两段高差由台阶数及前庭齐平关系估计，绝对路面标高未测。
 */
{
  const g=CAMPUS_PLAN.gate,s=CAMPUS_PLAN.street,centerZ=(g.north+g.south)/2;
  const group=new THREE.Group();group.name='高中部下沉入口与圆形天井';scene.add(group);
  group.userData.plan={...g,roadLevel:s.y,centerZ,source:'vedio/1.mp4#t=19,25'};
  const mat=color=>new THREE.MeshLambertMaterial({color});
  const slab=mat(0xb8b4a8),white=mat(0xe3e2d8),gray=mat(0x868987),black=mat(0x343e43);
  const metal=mat(0xa7b0b0),brick=mat(0x87332c),marble=mat(0x626565),green=mat(0x536f3b);
  const box=(name,x,y,z,w,h,d,m)=>campusBox(group,name,x,y,z,w,h,d,m);
  const beam=(name,a,b,r,m)=>campusBeam(group,name,a,b,r,m);
  const range=(name,x0,x1,z0,z1,low,top,m)=>box(name,(x0+x1)/2,(low+top)/2,(z0+z1)/2,x1-x0,top-low,z1-z0,m);
  const road=new THREE.Group();road.name='风雨操场下方道路';scene.add(road);
  const roadLen=s.south-s.north,midZ=(s.north+s.south)/2;
  const rb=(name,x,y,z,w,h,d,m)=>campusBox(road,name,x,y,z,w,h,d,m);
  const pavement=mat(0x545b61),line=mat(0xe2e0d8),light=new THREE.MeshBasicMaterial({color:0xfff4ce});
  rb('下穿通长路面',-76,s.y-.10,midZ,42,.2,roadLen,pavement);
  const side=CAMPUS_PLAN.sideRoad,nearZ=side.center-side.half,farZ=side.center+side.half;
  for(const [x,width,z0,z1] of [[-93.5,7,s.north,nearZ],[-93.5,7,farZ,s.south],[-60,10,s.north,s.south]]){
    rb('街边人行道',x,s.y-.025,(z0+z1)/2,width,.30,z1-z0,slab);
    rb('人行道路缘石',x+(x< -76?1:-1)*(width/2-.09),s.y+.08,(z0+z1)/2,.18,.18,z1-z0,white);
  }
  // 1.mp4 00:18，中央绿带在西侧横路口断开。横路在模型边缘接回周边标高，坡度为过渡估计。
  const rampPoint=(x,zOffset,yOffset=0)=>[x,s.y*(x-side.end)/(s.west-side.end)+yOffset,side.center+side.grade*(x-s.west)+zOffset];
  function verge(name,start,end,offset0,offset1,dy,m){
    const xyz=[rampPoint(start,offset0,dy),rampPoint(start,offset1,dy),rampPoint(end,offset0,dy),rampPoint(end,offset1,dy)];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(xyz.flat(),3));
    g.setIndex([0,1,2,2,1,3]);g.computeVertexNormals();
    const surface=new THREE.Mesh(g,m);surface.name=name;road.add(surface);
  }
  verge('街口衔接斜面',side.end,s.west,-side.half,side.half,0,pavement);
  for(let x=side.end+1;x<s.west-3.5;x+=7)verge('西侧横路中线',x,x+3.2,-.071,.071,.017,line);
  for(let x=-101.6;x<-97.4;x+=1.1)verge('横路口斑马线',x,x+.55,-7.5,7.5,.021,line);
  for(const sign of [-1,1]){
    const gap=side.half*sign;
    verge('横路行人带',side.end,s.west,gap-(sign>0?2:0),gap+(sign<0?2:0),.103,slab);
    const pts=[rampPoint(side.end,gap,0),rampPoint(s.west,gap),[s.west,.1,side.center+gap]];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x908f87,side:THREE.DoubleSide}));
    mesh.name='街口斜面侧壁';road.add(mesh);
    const a=rampPoint(side.end,gap),b=rampPoint(s.west,gap);
    campusBeam(road,'横路上沿浅色栏板',[a[0],.38,a[2]],[b[0],.38,b[2]],.77,white);
    campusBeam(road,'横路浅色路缘线',rampPoint(side.end,sign*7.32,.047),rampPoint(s.west,sign*7.32,.047),.10,line);
  }
  for(const x of [-86.2,-82.5,-73.65,-69.55])for(let z=s.north+5;z<s.south;z+=9){
    if(z>nearZ-3&&z<farZ+3)continue;
    rb('下穿车道标线',x,s.y+.013,z,.14,.024,3.6,line);
  }
  for(const x of [-89.6,-78.95,-77.05,-65.38])for(const [a,b] of [[s.north,nearZ-1],[farZ+1,s.south]])
    rb('下穿车道边线',x,s.y+.014,(a+b)/2,.10,.025,b-a,line);
  for(const [a,b] of [[s.north,-164],[-155,nearZ-2.5],[farZ+2.5,s.south]]){
    rb('下穿道路中央分隔带',-78,s.y+.13,(a+b)/2,1.36,.26,b-a,slab);
    for(let z=a+2;z<b-2;z+=3.6)rb('道路中央矮绿篱',-78,s.y+.58,z,1.13,.64,3.45,green);
  }
  for(const z of [-161,nearZ-2.7,farZ+2.7]){
    for(let x=-89.7;x<-65.3;x+=1.05)rb('下穿道路斑马线',x,s.y+.02,z,.49,.02,3.95,line);
  }
  for(const sign of [-1,1])for(const x of (sign>0?[-87.9,-84.3,-80.6]:[-75.6,-71.5,-67.4])){
    const z=sign>0?105:141;
    rb('路面直行指引',x,s.y+.02,z,.18,.02,3.2,line);
    for(const d of [-1,1])rb('路面箭头',x+d*.25,s.y+.02,z+sign*1.25,.16,.02,1.13,line).rotation.y=-sign*d*.56;
  }
  // 南端低廊从顶板穿过，不能让挡土墙和车道顶板横切步行空间。
  const pathCut=CAMPUS_PLAN.schoolPath,pathHeight=schoolWalkProfile(pathCut).level;
  for(const [x,z0,z1] of [[-97,s.north,nearZ],[-97,farZ,s.south],[-55,s.north,g.north],[-55,g.south,s.south]]){
    const cut=z0<pathCut.north&&z1>pathCut.south;
    for(const [a,b] of cut?[[z0,pathCut.north],[pathCut.south,z1]]:[[z0,z1]])
      rb('下沉道路侧挡墙',x,s.y/2,(a+b)/2,.40,-s.y,b-a,gray);
    if(cut){
      const end=pathHeight(x);
      rb('低廊梁下挡墙',x,(end-.24+s.y)/2,pathCut.z,.40,end-.24-s.y,pathCut.south-pathCut.north,gray);
    }
    // 风雨操场范围内压顶收在结构板下，避免一条白石沿穿过首层内跑道。
    for(const [a,b] of [[z0,Math.min(z1,-113)],[Math.max(z0,51),z1]])
      if(b>a)rb('挡墙浅色压顶',x,.015,(a+b)/2,.56,.20,b-a,white);
  }
  for(const z of [s.north,s.south])rb('街区远端路基',-76,s.y/2,z,42,-s.y,.48,gray);
  for(const x of [-55,-97]){
    for(const [za,zb] of (x===-55?[[s.north,-113],[52,92],[118,s.south]]:[[s.north,-113],[51,nearZ],[farZ,s.south]])){
      rb('临街栏板',x,.47,(za+zb)/2,.24,.9,zb-za,white);
      rb('临街扶手',x,1.03,(za+zb)/2,.10,.09,zb-za,metal);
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
  for(let z=64;z<226;z+=15){
    if(z<116&&z>91)continue;
    for(const h of [.4,1.9])rb('临街底层白腰线',-55.31,s.y+h,z,.26,.14,14.96,white);
    for(let j=0;j<4;j++){
      rb('下层临街窗',-55.24,s.y+2.97,z+j*3.65-5.5,.12,1.48,2.86,black);
      rb('下层临街窗格',-55.32,s.y+2.97,z+j*3.65-5.5,.06,1.49,.08,white);
    }
  }
  // 视频中分隔带两侧停放的浅色小车。
  for(const [i,[x,z]] of [[-62.58,58],[-91.35,88],[-62.92,75.8],[-62.65,87.4],[-63.33,135.7],[-91.45,145],[-63.42,161.63],[-63.42,181.5],[-63.5,192.4],[-91.63,188],[-63.4,-127],[-91.85,-175]].entries()){
    const car=i%4===0?black:i%3?white:metal;
    rb('街边车辆下部',x,s.y+.62,z,1.85,.68,4.36,car);
    rb('街边车窗',x,s.y+1.08,z,1.72,.54,2.52,black);
    rb('车顶',x,s.y+1.38,z,1.74,.1,2.41,car);
    for(const sign of [-1,1]){
      rb('车身窗边',x+sign*.86,s.y+1.12,z,.054,.44,.074,car);
      for(const dz of [-2.18,2.18])rb('临街车辆灯罩',x+sign*.63,s.y+.68,z+dz,.46,.17,.045,dz<0?brick:white);
    }
    for(const side of [-1,1])for(const k of [-1,1]){
      const tire=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.21,12),black);
      tire.rotation.z=Math.PI/2;tire.position.set(x+side*.89,s.y+.4,z+k*1.28);road.add(tire);
    }
  }
  batchStaticBoxes(road);

  // 视频 1 00:19。宽阶两侧的挡墙、树池与左边几扇玻璃公告框。
  // 遮挡和压缩使字迹无法核清，保留版面色块。
  const stoneTrim=mat(0xa29d91),soil=mat(0x4c5432);
  const leafMat=mat(0x547837),crownGeo=new THREE.IcosahedronGeometry(1,1);
  for(const sign of [-1,1]){
    const z=105+sign*14.79;
    box('高中入口树池低挡墙',-60.54,s.y+.875,z,.28,1.52,10.20,stoneTrim);
    box('高中入口树池压边',-60.58,s.y+1.66,z,.39,.10,10.31,white);
    box('街边大树抬高花圃',-58.02,s.y+.79,z,4.94,1.42,10.06,soil);
    box('街边树池侧石',-58.02,s.y+.85,105+sign*19.8,5.24,1.49,.18,stoneTrim);
    for(let j=0;j<9;j++){
      if(sign>0)continue; // 石牌前实拍分株，原大灌木与铭文重叠
      const shrub=new THREE.Mesh(crownGeo,leafMat);
      shrub.name='临街入口花圃灌木';shrub.position.set(-59.1+.6*Math.sin(j*6.85),s.y+1.97,105+sign*(10.82+j*1.01));
      shrub.rotation.y=j*2.45;shrub.scale.set(1.64,.99+.16*Math.cos(j*4.9),1.14);group.add(shrub);
    }
  }
  // 两株大树的枝冠在檐前下垂，门洞中间和花圃间道留空。
  const clusters=[];
  for(const sign of [-1,1]){
    for(let i=0;i<28;i++){
      const a=2.4*i,t=i/27,h=sign<0?7.4:8.2;
      const r=(3.75+1.26*Math.sin(a*2.3))*(1-.58*t);
      const dx=r*Math.cos(a),dz=5.42*Math.sin(a)*(1-.42*t);
      clusters.push([-58.65+dx, (sign<0?-1.58:-1.21)+t*h+.51*Math.sin(i*4.1),
        105+sign*(10.88+dz),1.46+.37*Math.sin(i*4),1.38+.64*Math.cos(i*3.8),2.13+.57*Math.cos(i*5.4),sign]);
    }
  }
  const leaves=new THREE.InstancedMesh(crownGeo,new THREE.MeshLambertMaterial({color:0xffffff}),clusters.length);
  const lobe=new THREE.Object3D();
  leaves.name='高中入口临街树冠垂枝';
  for(const [i,[x,y,z,w,h,d,side]] of clusters.entries()){
    lobe.position.set(x,side>0&&z>114?Math.max(y,-.36+h):y,z);lobe.rotation.set(.31*Math.sin(i),i*.28,.34*Math.cos(i*.43));
    lobe.scale.set(w,h,d);lobe.updateMatrix();
    leaves.setMatrixAt(i,lobe.matrix);
    const c=new THREE.Color(side<0?0x406d31:0x355836).multiplyScalar(1+.16*Math.sin(i*5.43)+.22*(y/8));
    leaves.setColorAt(i,c);
  }
  group.add(leaves);
  for(let i=0;i<3;i++){
    const z=93.51-i*3.1;
    const panel=makeTex(384,258,(c,w,h)=>{
      c.fillStyle=i?'#b8d2da':'#d6c9a2';c.fillRect(0,0,w,h);
      c.fillStyle='#9b5652';c.fillRect(100,20,184,9);c.fillRect(14,39,356,3);
      for(let col=0;col<3;col++){
        c.fillStyle=i?'#dbe2e4':'#daceac';c.fillRect(12+col*121,50,114,197);
        c.fillStyle='#52666e';for(let j=0;j<23;j++)c.fillRect(22+col*121,56+j*8,57+(23*j+col)%41,2);
      }
      c.fillStyle='rgba(255,255,255,.27)';c.beginPath();c.moveTo(0,0);c.lineTo(290,0);c.lineTo(8,h);c.fill();
    });
    box('临街公告栏外框',-60.62,s.y+2.04,z,.23,1.87,2.94,metal);
    box('临街公告栏玻璃版面',-60.753,s.y+2.04,z,.041,1.74,2.82,new THREE.MeshLambertMaterial({map:panel}));
    for(const side of [-1,1])box('临街公告栏细柱',-60.65,s.y+.63,z+side*1.26,.1,1.26,.11,gray);
  }
  // 从街面上十级宽阶，走到天井下层，面对山石分左右两条楼梯上前庭。
  const top=.078, landing=g.landing, base=s.y+.125;
  const stepX0=-60,stepX1=-55.1,innerStart=-48,innerEnd=-35.7;
  const stairStone=new THREE.MeshLambertMaterial({map:makeTex(1024,128,(c,w,h)=>{
    c.fillStyle='#696968';c.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      c.fillStyle=i%3?'#676663':'#707070';
      c.fillRect(i*128+1,0,127,h);c.fillStyle='#494c49';c.fillRect(i*128,0,1,h);
    }
    const edge=c.createLinearGradient(0,0,w,0);
    edge.addColorStop(0,'rgba(52,48,41,.48)');edge.addColorStop(.08,'rgba(48,46,41,.02)');
    edge.addColorStop(.47,'rgba(218,217,209,.09)');edge.addColorStop(.9,'rgba(58,54,48,0)');edge.addColorStop(1,'rgba(37,34,31,.45)');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
    speckle(c,w,h,13000,.24,true);speckle(c,w,h,8000,.22,false);
  })});
  const nosing=mat(0x989993);
  function stair(name,x0,x1,z,width,y0,y1,n){
    const run=(x1-x0)/n;
    for(let i=0;i<n;i++){
      const h=y0+(y1-y0)*(i+1)/n;
      const step=range(name,x0+i*run,x0+(i+1)*run,z-width/2,z+width/2,y0-.1,h,stairStone);
      // 两种入口梯都是实踏面，下降时让后脚延迟到踏沿再落下。
      step.userData.flightTread=true;
      step.rotation.y=Math.PI/2;step.scale.set(width/run,1,run/width);
      box('石阶浅灰前沿',x0+i*run+.035,h-.014,z,.072,.029,width,nosing).userData.flightTread=true;
    }
    for(const sign of [-1,1]){
      const z0=z+sign*(width/2+.09);
      for(let i=0;i<n;i++){
        const h=y0+(y1-y0)*(i+.5)/n;
        box('入口台阶斜边侧墙',x0+(i+.5)*run,(h+y0+.73)/2,z0,run+.004,h-y0+.93,.19,slab);
      }
      beam('入口斜墙压顶',[x0,y0+.84,z0],[x1,y1+.84,z0],.21,white);
    }
  }
  stair('高中入口临街宽阶',stepX0,stepX1,centerZ,18.9,base,landing,10);
  range('天井下层门坪',stepX1,-47.95,93,117,s.y-.15,landing,slab);
  range('假山下沉石池',-48,-35.7,98,112,s.y-.2,landing-.53,marble);
  range('天井东侧上层平台',-35.7,-30.9,93,117,s.y-.20,top,gray);
  for(const z of [95.54,114.46]){
    stair('天井双侧登高石阶',innerStart,innerEnd,z,4.60,landing,top,27);
    range('台阶下方基础',innerStart,innerEnd,z-2.5,z+2.5,s.y-.2,landing-.08,slab);
    box('上层侧阶浅色铺地',-33.26,top+.005,z,4.83,.01,4.95,slab);
  }
  for(const z of [93,117])range('天井侧墙',-55,-31,z-.075,z+.075,s.y-.15,.045,marble);
  const stoneWall=new THREE.MeshLambertMaterial({map:makeTex(1024,384,(c,w,h)=>{
    c.fillStyle='#757974';c.fillRect(0,0,w,h);
    for(let j=0;j<7;j++)for(let i=0;i<13;i++){
      const x=(i-.5*(j%2))*86,y=j*55;
      c.fillStyle=['#949a98','#9da29f','#969a98','#a1a5a2'][(j*6+i*3+(j*i)%7)%4];
      c.fillRect(x+1,y+1,85,54);c.fillStyle='rgba(246,244,235,.24)';c.fillRect(x,y+1,85,1);
    }
    speckle(c,w,h,13500,.12,true);speckle(c,w,h,13500,.10,false);
  })});
  box('假山后墙',-35.78,(top+landing-.5)/2,105,.26,top-landing+.5,14.15,stoneWall);
  // 池南北两道石梁由后沿斜切到台阶边，保留梯下遮阴。
  for(const sign of [-1,1]){
    const z=105+sign*6.83;
    const angle=Math.atan2(-3.01*sign,3.85),run=Math.hypot(3.01,3.85);
    box('假山上沿斜折边',-37.675,-.54,105+sign*5.325,run+.1,1.12,.31,stoneWall).rotation.y=-angle;
    box('假山上沿石压顶',-37.675,.074,105+sign*5.325,run+.19,.14,.40,slab).rotation.y=-angle;
    for(let i=0;i<8;i++){
      const u=i/7;box('天井梯下深红踢脚线',-47.45+1.6*i,landing+.24+u*3.39,105+sign*11.62,1.66,.15,.07,brick).rotation.z=.296;
    }
  }
  for(const y of [.40,.92])box('天井池沿扶手',-48,landing+y,105,.10,.052,13.7,metal);
  for(let j=-6.72;j<6.86;j+=.56)box('天井池沿护栏',-48,landing+.46,105+j,.056,.92,.056,metal);
  box('假山上层后墙浅色压顶',-35.77,.074,105,.42,.14,7.87,slab);
  // 航拍中上层只见齐平压边。把步行边界附着在实体石梁上，避免行走时踩进池中。
  group.userData.walkEdge=[[-39.69,98.12],[-35.69,101.28],[-35.69,108.72],[-39.69,111.88]];
  // 上方为照片中的齐平石边，转角三角形平台与石梁贴合。
  for(const sign of [-1,1]){
    const z=105+sign*6.88;
    const rimShape=new THREE.Shape([[-39.69,z],[-35.65,z],[-35.65,105+sign*3.72]].map(([x,z])=>new THREE.Vector2(x,-z)));
    const rimGeo=new THREE.ExtrudeGeometry(rimShape,{depth:1.12,bevelEnabled:false});
    rimGeo.rotateX(-Math.PI/2);const m=new THREE.Mesh(rimGeo,gray);
    m.name='假山两侧折角石台';m.position.y=top-1.12;group.add(m);
  }
  // 圆天井是贯穿顶板的真实开孔。梁格在孔沿断开。
  const roofShape=new THREE.Shape();
  roofShape.moveTo(-55,-93);roofShape.lineTo(-30,-93);roofShape.lineTo(-30,-117);roofShape.lineTo(-55,-117);roofShape.closePath();
  const radius=5.31,cx=-41.2;
  const aperture=new THREE.Path();aperture.absarc(cx,-105,radius,0,Math.PI*2,true);
  roofShape.holes.push(aperture);
  const geo=new THREE.ExtrudeGeometry(roofShape,{depth:.36,bevelEnabled:false,curveSegments:64});
  geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+55)/25,(p.getZ(i)-93)/24);
  const concrete=makeTex(640,640,(c,w,h)=>{
    c.fillStyle='#77746f';c.fillRect(0,0,w,h);
    let state=23115;
    function rnd(){state=(Math.imul(48271,state)+1)>>>0;return state/4294967296;}
    for(let i=0;i<1600;i++){
      c.fillStyle=i%2?'rgba(49,44,39,.09)':'rgba(225,226,217,.12)';
      c.beginPath();c.ellipse(w*rnd(),h*rnd(),2+rnd()*22,2+rnd()*16,rnd()*3,0,2*Math.PI);c.fill();
    }
    speckle(c,w,h,15000,.21,true);speckle(c,w,h,13000,.19,false);
    c.fillStyle='#676561';for(let u=0;u<w;u+=110)c.fillRect(u,0,2,h);
  });
  // 顶面保留风化，天井下沿和天花板为白色抹灰。
  const topMaterial=new THREE.MeshLambertMaterial({map:concrete});
  const caps=geo.groups[0];
  const half=caps.count/2,sides=geo.groups[1];
  geo.clearGroups();geo.addGroup(0,half,1);geo.addGroup(half,half,0);geo.addGroup(sides.start,sides.count,1);
  const roof=new THREE.Mesh(geo,[topMaterial,white]);
  roof.position.y=g.roof-.36;roof.name='高中部入口圆形采光井屋面';group.add(roof);
  const lipTexture=makeTex(1536,128,(c,w,h)=>{
    c.fillStyle='#d8d7d2';c.fillRect(0,0,w,h);let state=31721;
    const rnd=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
    for(let i=0;i<800;i++){
      const x=w*rnd(),d=.92*h*rnd()**2,gradient=c.createLinearGradient(0,0,0,d+1);
      gradient.addColorStop(0,'rgba(60,56,53,.25)');gradient.addColorStop(1,'rgba(105,107,98,0)');
      c.fillStyle=gradient;c.fillRect(x,0,rnd()*9,d);
    }
    speckle(c,w,h,14000,.24,false);
  });
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,1.14,84,1,true),new THREE.MeshLambertMaterial({map:lipTexture,side:THREE.DoubleSide}));
  rim.position.set(cx,g.roof-.09,105);rim.name='圆形采光井内壁';group.add(rim);
  for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    const x=cx+Math.cos(angle)*(radius-.053),z=105+Math.sin(angle)*(radius-.053);
    box('采光井环壁灯座',x,5.56,z,.119,.24,.44,black).rotation.y=-angle;
    box('采光井环壁灯面',x-Math.cos(angle)*.062,5.56,z-Math.sin(angle)*.062,.026,.148,.36,light).rotation.y=-angle;
  }
  const ring=new THREE.Mesh(new THREE.RingGeometry(radius-.012,radius+.28,84),white);
  ring.rotation.x=-Math.PI/2;ring.position.set(cx,g.roof+.48,105);ring.name='天井白色环形顶沿';group.add(ring);
  for(const x of [-54.86,-30.14])box('天井屋顶挡边',x,g.roof+.28,105,.26,.57,24,white);
  for(const z of [93.12,116.88])box('天井屋顶侧挡边',-42.5,g.roof+.28,z,25,.57,.26,white);
  const aged=makeTex(960,128,(c,w,h)=>{
    c.fillStyle='#d2d1c6';c.fillRect(0,0,w,h);
    let seed=272;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    for(let i=0;i<4200;i++){
      c.fillStyle='rgba(70,68,63,'+(.014+rand()*.09)+')';
      c.fillRect(rand()*w,rand()*h,rand()*3,rand()*20);
    }
    for(let i=0;i<23;i++)c.fillRect(i*43,0,1,h);
    for(let i=0;i<420;i++){
      const x=rand()*w,dy=14+rand()*99;
      const shade=c.createLinearGradient(0,0,0,dy);
      shade.addColorStop(0,'rgba(74,66,56,.28)');shade.addColorStop(1,'rgba(88,90,82,0)');
      c.fillStyle=shade;c.fillRect(x,0,rand()*7,dy);
    }
    speckle(c,w,h,18000,.153,false);
  });
  box('入口临街厚檐',-54.86,g.roof-.04,105,.32,1.24,24.03,new THREE.MeshLambertMaterial({map:aged}));
  for(const x of [-53.25,-47.6,-35.1,-30.7]){
    box('天井檐下主梁',x,g.roof-.61,105,.42,.54,23.86,white);
    for(const z of [93.2,98.05,111.95,116.8]){
      const bottom=x< -40?landing:top;
      if(x!==-30.7||z===93.2||z===116.8)box('天井白瓷砖方柱',x,(g.roof-.35+bottom)/2,z,.54,g.roof-.35-bottom,x===-35.1?.78:.54,white);
    }
  }
  for(const z of [93.18,98.16,111.84,116.82])
    box('天井檐下次梁',-42.5,g.roof-.575,z,24.98,.46,.39,white);
  for(const z of [99.85,105,110.15]){
    const d=Math.sqrt(radius**2-(z-centerZ)**2)+.16;
    for(const [a,b] of [[-55,cx-d],[cx+d,-30]])box('天井孔边肋梁',(a+b)/2,g.roof-.50,z,b-a,.31,.26,white);
  }
  const plaque=(x,z,caption)=>{
    const tex=makeTex(256,896,(c,w,h)=>{
      c.fillStyle='#871728';c.fillRect(0,0,w,h);c.fillStyle='#f1d88c';c.textAlign='center';c.textBaseline='middle';
      c.font='bold 85px KaiTi,Microsoft YaHei,serif';c.strokeStyle='#d79d5a';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18);
      for(let i=0;i<caption.length;i++)c.fillText(caption[i],w/2,h*(i+.57)/caption.length);
    });
    const banner=new THREE.Mesh(new THREE.PlaneGeometry(.69,2.09),filmSurface(z<105?'gateLeft':'gateRight',tex));
    banner.rotation.y=-Math.PI/2;banner.position.set(x-.28,2.92,z);banner.name='天井柱上红底金字联';group.add(banner);
  };
  plaque(-35.1,98.05,'成人成才');plaque(-35.1,111.95,'回报社会');
  // 街侧的伸缩栅处于收拢状态，保留上下阶的实际净宽。
  for(const sign of [-1,1]){
    const z0=centerZ+sign*9.25;
    for(let i=0;i<12;i++){
      const a=z0-sign*.18*i,b=a-sign*.18;
      beam('门旁折叠格栅',[-54.74,landing+.2,a],[-54.74,landing+1.44,b],.038,metal);
      beam('门旁折叠格栅',[-54.74,landing+1.44,a],[-54.74,landing+.2,b],.038,metal);
    }
    box('入口侧方门柱',-54.74,landing+.81,z0-sign*2.18,.49,1.62,.33,marble);
  }
  // 视频 1 的临街镜头中栅门展开。仅在这一对照机位显示中间的格栅。
  const gateSpan=new THREE.Group();gateSpan.name='校门影像中的展开格栅';gateSpan.visible=false;
  const gateMetal=mat(0x939997);
  for(let i=0;i<30;i++){
    const a=97.96+i*.4695,b=a+.4695;
    for(const h of [.17,.71]){
      campusBeam(gateSpan,'伸缩门交叉金属件',[-54.77,landing+h,a],[-54.77,landing+h+.58,b],.048,gateMetal);
      campusBeam(gateSpan,'伸缩门交叉金属件',[-54.77,landing+h+.58,a],[-54.77,landing+h,b],.048,gateMetal);
    }
    campusBox(gateSpan,'伸缩门方柱',-54.74,landing+.79,a,.082,1.42,.069,gateMetal);
    if(i%2===0)campusBox(gateSpan,'伸缩门底轮',-54.74,landing+.096,a,.15,.19,.16,black);
  }
  for(const z of [104.79,105.2])campusBox(gateSpan,'合拢端金属门架',-54.74,landing+.81,z,.42,1.62,.34,slab);
  batchStaticBoxes(gateSpan);gateSpan.userData.comparisonOnly=true;group.add(gateSpan);
  // 第 660 帧可见三组高低不一的山石。用不规则环带构成窄峰，向外凸出的岩脊更亮。
  let seed=52303;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const surface=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
  surface.userData.campusSurfaceHint='stone';
  const foliage=new THREE.IcosahedronGeometry(.49,1);
  const leafMats=[mat(0x598c37),mat(0x7c9e3a),mat(0x638e42),mat(0x508832)];
  const tint=new THREE.Color(),color=new THREE.Color();
  const rockPoints=[],rockColor=[],indices=[];
  function pinnacle(x,z,y,h,width,depth,spec){
    const n=23,rows=19,phase=random()*Math.PI*2,b0=rockPoints.length/3;
    const offset=(random()-.5)*width*.65;
    const hue=random();
    tint.setHex(hue<.4?0x746c5d:hue<.7?0x5d5751:0x8d918a).convertSRGBToLinear();
    for(let row=0;row<=rows;row++){
      const t=row/rows;
      const cap=Math.min(1,Math.sqrt(1-t)*2.42);
      const base=(1.12-.49*t)*cap;
      for(let k=0;k<n;k++){
        const a=k*Math.PI*2/n;
        const groove=.30*Math.cos(5*a+phase+.79*Math.sin(t*6))+.18*Math.cos(9*a-.61*t)+.13*Math.cos(t*22+a*3)
          +.095*Math.sin(t*8.1*Math.PI+phase+a*5)+.072*Math.cos(a*11-3*t);
        const radius=base*Math.max(.36,1+groove+.15*random());
        const xx=x+width*(Math.cos(a)*radius+.16*Math.sin(t*5+phase)*(1-t))+offset*t;
        const zz=z+depth*(Math.sin(a)*radius+.11*Math.cos(t*7+phase)*(1-t));
        const yy=y+h*(t+(.065*random()-.032)*cap);
        rockPoints.push(xx,yy,zz);
        color.copy(tint).multiplyScalar((.58+groove*.66+.44*random())*(.62+.52*t));
        if(groove<-.13&&t<.59)color.lerp(new THREE.Color(0x46513c).convertSRGBToLinear(),.32);
        rockColor.push(color.r,color.g,color.b);
        if(row<rows){
          const a0=b0+row*n+k,a1=b0+row*n+(k+1)%n;
          indices.push(a0,a0+n,a1,a1,a0+n,a1+n);
        }
      }
    }
    if(!spec)return;
    for(let k=0;k<4;k++){
      const b=new THREE.Mesh(foliage,leafMats[(spec+k)%4]);
      b.position.set(x-width*.70+random()*.48,y+h*(.42+.094*k),z+depth*(random()-.5));
      b.scale.set(.92+random()*.76,.84+random()*.52,.94+random()*.85);b.rotation.y=phase+k*1.4;
      b.name='采光井石缝灌木';group.add(b);
    }
  }
  for(const [i,[x,z,h]] of [[-40.8,100.95,3.58],[-38.1,105.3,4.15],[-40.2,109.31,3.55]].entries()){
    pinnacle(x,z,landing-.76,h,1.38,1.24,i+1);
    for(let k=0;k<12;k++){
      const a=2*Math.PI*k/12,r=.69+random()*1.16;
      pinnacle(x+r*Math.sin(a),z+r*Math.cos(a),landing-.69,h*(.35+random()*.51),.51+random()*.5,.52+random()*.51,k%4===1?k:0);
    }
  }
  for(let i=0;i<15;i++)pinnacle(-45.7+1.33*random(),99.25+i*.83,landing-.78,.53+.65*random(),.39+random()*.46,.58,i%4?0:3);
  const stoneGeo=new THREE.BufferGeometry();
  stoneGeo.setAttribute('position',new THREE.Float32BufferAttribute(rockPoints,3));
  stoneGeo.setAttribute('color',new THREE.Float32BufferAttribute(rockColor,3));
  stoneGeo.setIndex(indices);stoneGeo.computeVertexNormals();
  const rock=new THREE.Mesh(stoneGeo,surface);rock.name='采光井下的庭院山石';group.add(rock);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(12.3,13.91),new THREE.MeshPhongMaterial({color:0x304e4b,shininess:48}));
  water.rotation.x=-Math.PI/2;water.position.set(-41.85,landing-.46,centerZ);water.name='入口假山浅池';group.add(water);

  // 1.mp4 14.40–18.00 秒临路侧，8.mp4 15.25 秒斜俯，尾号 17 的 0.45–0.64 秒反看。
  // 一条两跑梯下到跑道旁。其后顺着平檐往天井走，树旁没有第二座梯。
  const {foot,apron,base:floorY}=gateRun;
  for(const [a,b] of [[52,77.95],[78,92.7]]){
    range('下穿路东侧基座',-54.96,-47.9,a,b,s.y+.1,-.065,slab);
    for(let z=a+1.4;z<b;z+=3.9)box('下层临街门窗',-55.34,-2.38,z,.25,1.68,3.2,black);
  }
  const length=apron-foot,yaw=Math.atan2(top-floorY,length);
  const deck=box('校门侧通往前庭的平廊铺装',-50.48,(top+floorY)/2-.084*Math.cos(yaw),
    (foot+apron)/2+.084*Math.sin(yaw),8.24,.168,Math.hypot(length,top-floorY),slab);
  deck.rotation.x=-yaw;
  // 平廊侧面与跑道弯道旁的方砖、前坪分别齐接，避免垂直边把横向走过的人挤出。
  const walkVerge=new THREE.BufferGeometry(),sideVerts=[],sideUV=[],sideTris=[];
  const apronStart=apron-1.45;
  for(const [z,h] of [[foot,floorY],[78.05,floorY],[78.528,.012],[87.648,.012],
    [88.23,floorY],[apronStart,floorY],[apron,top]]){
    const i=sideVerts.length/3;
    sideVerts.push(-46.36,floorY+(z-foot)*Math.tan(yaw),z,-45.70,h,z);
    sideUV.push(0,z-foot,1,z-foot);
    if(i)sideTris.push(i-2,i,i-1,i,i+1,i-1);
  }
  walkVerge.setAttribute('position',new THREE.Float32BufferAttribute(sideVerts,3));
  walkVerge.setAttribute('uv',new THREE.Float32BufferAttribute(sideUV,2));
  walkVerge.setIndex(sideTris);walkVerge.computeVertexNormals();
  const joint=new THREE.Mesh(walkVerge,slab);joint.name='校门侧平廊外缘找坡';group.add(joint);
  const phi=Math.atan2(top-floorY,apron-apronStart);
  const bevel=box('校门侧前坪北口齐接石',-39.35,(top+floorY)/2-.06*Math.cos(phi),
    (apron+apronStart)/2+.06*Math.sin(phi),12.70,.12,Math.hypot(apron-apronStart,top-floorY),slab);
  bevel.rotation.x=-phi;
  // 下层挡边位于临路侧；保留路侧防坠与上层连廊之间的实体裙墙。
  range('风雨操场至前庭连廊侧带',-55,-53.5,52,foot,-.08,WF.mezzanineY-.045,white);
  range('校门侧平廊临路矮墙',-54.89,-54.55,foot,92.92,-.046,1.05,white);
  range('校门侧平廊栏墙压顶',-54.93,-54.51,foot,92.92,1.05,1.128,slab);
  // 影像仅能定出平廊与天井屋檐的关系。净宽及分跨按树池和屋檐估计。
  const roofY=g.roof;
  range('校门侧通行平檐',-54.98,-46.02,foot,93,roofY-.232,roofY,campusRoofFinish('dark'));
  for(const x of [-54.71,-46.25]){
    range('校门侧平檐白边',x-.124,x+.124,foot,93,roofY-.54,roofY-.04,white);
    for(let k=1;k<=4;k++){
      const z=foot+(92.82-foot)*k/4;
      box('校门侧平廊檐柱',x,(roofY-.32)*.5,z,.295,roofY-.22,.297,white);
    }
  }
  // 平廊在天井前坪转向场内。
  range('校门平廊转向前坪',-54.8,-33,apron,93,-.05,top,slab);
  box('天井北边矮墙',-45.5,.55,93,19,1.1,.20,slab);
  box('天井南边矮墙',-45.5,.55,117,19,1.1,.2,slab);
  buildSchoolInscription(group);
  batchStaticBoxes(group);
}

// ---------- src/scene/history-museum.js ----------
/* 孔子像后方校史馆：位置沿用前庭小楼，正立面与园林依据近景校准。 */
const HISTORY_MUSEUM={x:25.3,z:-24,doorU:2.0,floorY:.27,depth:9.8,height:5.9,
  path:[[12.7,-16.6],[16,-17.5],[17.8,-18.55],[18.5,-19.1],[20,-19.69],[23.25,-21.43],[25.5,-22.0]]};
function historyMuseumPoint(u,y,depth=0){
  return seniorWorldPoint(HISTORY_MUSEUM.x+depth,y,HISTORY_MUSEUM.z+u);
}
function buildHistoryMuseum(parent){
  const M=HISTORY_MUSEUM,group=new THREE.Group();group.name='孔子像后方校史馆';
  group.position.set(M.x,0,M.z);group.rotation.y=-Math.PI/2;parent.add(group);
  group.userData.layout={front:'west',doorWidth:1.44,doorHeight:2.38,floorY:M.floorY,photoReference:'孔子像后方校史馆与园林.jpg'};
  const tileTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#edeae2';g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(145,142,134,0.42)';g.lineWidth=1;
    g.beginPath();for(let i=0;i<=512;i+=8){g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);}g.stroke();
    speckle(g,w,h,1600,0.03,false);
  });
  const white=new THREE.MeshLambertMaterial({map:tileTex}),cream=new THREE.MeshLambertMaterial({color:0xdcd0b4});
  const plinthRed=new THREE.MeshLambertMaterial({color:0x98483c});
  const royalBlue=new THREE.MeshLambertMaterial({color:0x2b508a});
  const roofTile=makeTex(512,256,(g,w,h)=>{
    g.fillStyle='#4a6182';g.fillRect(0,0,w,h);
    for(let c=0;c<32;c++)for(let r=0;r<6;r++){
      const x=c*w/32,y=r*h/6,gr=g.createLinearGradient(x,0,x+w/32,0);
      gr.addColorStop(0,'#2c3f59');gr.addColorStop(.45,'#7d91ac');gr.addColorStop(1,'#364b68');
      g.fillStyle=gr;g.fillRect(x,y,w/32+.5,h/6);
      g.strokeStyle='rgba(22,32,46,.68)';g.lineWidth=1.8;
      g.beginPath();g.moveTo(x,y+h/6-2);g.quadraticCurveTo(x+w/64,y+h/6+2.5,x+w/32,y+h/6-2);g.stroke();
    }
  });
  const roof=new THREE.MeshLambertMaterial({color:0x62717d}),porchRoof=new THREE.MeshLambertMaterial({map:roofTile}),metal=new THREE.MeshLambertMaterial({color:0x282d2f});
  const silverBar=new THREE.MeshLambertMaterial({color:0xadb4b0});
  const dark=new THREE.MeshLambertMaterial({color:0x1b1e1c}),floor=new THREE.MeshLambertMaterial({color:0x969383});
  // Rusticated bush-hammered grey granite ashlar blocks (photo 01 left wing)
  const stoneTex=makeTex(1024,1024,(g,w,h)=>{
    g.fillStyle='#a6ada7';g.fillRect(0,0,w,h);
    for(let r=0;r<26;r++)for(let c=-1;c<14;c++){
      const x=c*76+(r%2)*38,y=r*39.4;
      g.fillStyle=['#adb4ae','#a1a9a3','#b4bbb4','#9ba39d'][(r*3+c+9)%4];
      g.fillRect(x+2,y+2,72,35.4);
      g.fillStyle='rgba(255,255,255,0.09)';g.fillRect(x+3,y+3,70,4);
      g.strokeStyle='#7c847e';g.lineWidth=1.8;g.strokeRect(x+1,y+1,74,37.4);
    }
    // Rainwater weathering below coping
    const topStain=g.createLinearGradient(0,0,0,140);
    topStain.addColorStop(0,'rgba(44,48,44,0.34)');topStain.addColorStop(1,'rgba(44,48,44,0)');
    g.fillStyle=topStain;g.fillRect(0,0,w,140);
    speckle(g,w,h,8500,0.08,false);speckle(g,w,h,4000,0.06,true);
  },[1,1]);
  const stone=new THREE.MeshLambertMaterial({map:stoneTex,bumpMap:stoneTex,bumpScale:0.018});
  const box=(name,x,y,z,w,h,d,mat)=>campusBox(group,name,x,y,z,w,h,d,mat);
  box('校史馆连续室内地坪',0,.135,-4.8,10.8,.27,10.2,floor);
  box('校史馆入口暗色室内地坪',2,.275,-4.0,1.44,.01,7.8,dark);
  box('校史馆后墙',0,2.95,-9.8,10.8,5.9,.24,dark);
  box('校史馆右侧白瓷砖墙',5.3,2.95,-4.8,.24,5.9,10,white);
  box('校史馆左侧灰石墙',-5.3,2.55,-4.8,.24,5.1,10,stone);
  box('校史馆灰石附翼正墙',-3.25,2.55,.06,4.1,5.1,.24,stone);
  // 2 号片 00:29–31 可见白框主屋面为灰色，左侧蓝屋面向后伸出一段。
  // 蓝顶背后被树冠遮挡，保留前墙和原有的门洞，后翼长度按画面估算。
  box('校史馆白框主屋面',2.0,5.85,-4.8,6.7,.22,10.1,campusRoofFinish('mid'));
  box('校史馆主屋面前沿',2,5.99,.13,6.77,.33,.22,white);
  box('校史馆主屋面后沿',2,5.99,-9.74,6.77,.33,.22,white);
  for(const x of [-1.25,5.30])box('校史馆主屋面侧挡边',x,5.99,-4.8,.21,.33,10.1,white);
  const blueSheet=new THREE.MeshLambertMaterial({color:0x456da0});
  const seam=new THREE.MeshLambertMaterial({color:0x7393b1});
  box('校史馆灰石附翼左侧扩展',-7.54,2.55,-3.06,4.23,5.10,6.32,stone);
  box('校史馆蓝顶后侧短翼',-5.15,2.535,-9.29,3.91,5.07,6.53,stone);
  box('校史馆灰石附翼低平屋顶',-5.43,5.15,-3.1,8.49,.22,6.53,roof);
  const sheet=(x0,x1,z0,z1,y,slope)=>{
    const w=x1-x0,d=z1-z0;
    const beam=(label,x,z,len,dy,depth,h,m)=>{
      const panel=box(label,x,y+dy+(z-z0)*slope,z,len,h,depth,m);panel.rotation.x=-Math.atan(slope);
    };
    beam('校史馆蓝色浅坡屋面',(x0+x1)/2,(z0+z1)/2,w,0,d,.154,blueSheet);
    for(let x=x0+.14;x<x1;x+=.268)beam('校史馆蓝顶压型棱',x,(z0+z1)/2,.028,.087,d,.034,seam);
    for(const x of [x0,x1])beam('校史馆蓝顶白色包边',x,(z0+z1)/2,.145,.03,d,.29,white);
    for(const z of [z0,z1])beam('校史馆蓝顶白色端边',(x0+x1)/2,z,w,.03,.14,.29,white);
  };
  sheet(-9.63,-1.28,-6.14,.123,5.65,-.045);
  sheet(-7.08,-3.20,-12.58,-6.16,5.39,.041);
  // 弧顶大窗开在完整矩形白框中；门洞与真实室内相通。
  const opening=new THREE.Path();opening.moveTo(-.8,.27);opening.lineTo(4.8,.27);opening.lineTo(4.8,3.65);
  opening.bezierCurveTo(3.5,3.8,2.45,4.25,2,5.05);opening.bezierCurveTo(1.55,4.25,.5,3.8,-.8,3.65);opening.closePath();
  const frame=new THREE.Shape();frame.moveTo(-1.25,0);frame.lineTo(5.3,0);frame.lineTo(5.3,5.9);frame.lineTo(-1.25,5.9);frame.closePath();frame.holes.push(opening);
  const frameGeo=new THREE.ExtrudeGeometry(frame,{depth:.24,bevelEnabled:false,curveSegments:36});
  for(let i=0;i<frameGeo.attributes.position.count;i++)frameGeo.attributes.uv.setXY(i,(frameGeo.attributes.position.getX(i)+1.25)/6.55,frameGeo.attributes.position.getY(i)/5.9);
  const front=new THREE.Mesh(frameGeo,white);front.name='校史馆白瓷砖矩形框与传统弧顶开口';group.add(front);
  // Upper ogee arch: soft luminous white vertical pleated sheer curtains (photo 01)
  const curtainTex=makeTex(512,512,(g,w,h)=>{
    const bg=g.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#b8c2be');bg.addColorStop(0.5,'#dadfd9');bg.addColorStop(1,'#c7ceca');
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=12){
      const pg=g.createLinearGradient(x,0,x+12,0);
      pg.addColorStop(0,'rgba(95,108,106,0.28)');pg.addColorStop(0.5,'rgba(246,248,244,0.45)');pg.addColorStop(1,'rgba(95,108,106,0.28)');
      g.fillStyle=pg;g.fillRect(x,0,12,h);
    }
  });
  const upperGlass=new THREE.MeshLambertMaterial({map:curtainTex,side:THREE.DoubleSide});
  const lowerGlassTex=makeTex(256,256,(g,w,h)=>{
    const lg=g.createLinearGradient(0,0,0,h);
    lg.addColorStop(0,'#8c9692');lg.addColorStop(0.38,'#26302d');lg.addColorStop(1,'#171e1c');
    g.fillStyle=lg;g.fillRect(0,0,w,h);
  });
  const lowerGlass=new THREE.MeshLambertMaterial({map:lowerGlassTex,side:THREE.DoubleSide});
  const upper=new THREE.Shape();upper.moveTo(-.8,2.65);upper.lineTo(4.8,2.65);upper.lineTo(4.8,3.65);
  upper.bezierCurveTo(3.5,3.8,2.45,4.25,2,5.05);upper.bezierCurveTo(1.55,4.25,.5,3.8,-.8,3.65);upper.closePath();
  const upperGeo=new THREE.ShapeGeometry(upper,36);for(let i=0;i<upperGeo.attributes.position.count;i++)upperGeo.attributes.uv.setXY(i,(upperGeo.attributes.position.getX(i)+.8)/5.6,upperGeo.attributes.position.getY(i)/5.1);
  const upperMesh=new THREE.Mesh(upperGeo,upperGlass);upperMesh.position.z=.10;upperMesh.name='校史馆曲线顶玻璃窗及竖向窗帘';group.add(upperMesh);
  for(const [a,b] of [[-.8,1.28],[2.72,4.8]])box('校史馆入口侧玻璃窗',(a+b)/2,1.46,.10,b-a,2.38,.045,lowerGlass);
  for(const x of [-.8,-.15,.55,1.28,2,2.72,3.45,4.15,4.8]){
    const top=3.65+1.4*Math.pow(Math.max(0,1-Math.abs(x-2)/2.8),2);
    box('校史馆大窗深灰竖梃',x,(top+2.65)/2,.15,.042,top-2.65,.045,metal);
  }
  for(const y of [2.65,3.26,3.72])box('校史馆大窗深灰横梃',2,y,.15,5.6,.042,.045,metal);
  box('校史馆弧顶中央竖向收头',2,5.08,.12,.28,.34,.20,metal);
  box('校史馆敞开入口门框左柱',1.24,1.46,.18,.12,2.38,.18,cream);
  box('校史馆敞开入口门框右柱',2.76,1.46,.18,.12,2.38,.18,cream);
  box('校史馆入口平台',2,.135,.85,4.65,.27,1.7,cream);
  for(const x of [.24,3.76]){
    box('校史馆门廊柱红褐石础',x,.40,1.10,.36,.28,.36,plinthRed);
    box('校史馆门廊米色方柱',x,1.50,1.10,.32,2.04,.32,cream);
    box('校史馆门廊方柱柱头',x,2.56,1.10,.44,.18,.44,white);
  }
  // White projecting bracket corbels (梁头挑托) visible under the porch eave in photo 01
  for(const bx of [.24,1.38,2.62,3.76])box('校史馆门廊白色挑梁头',bx,2.62,1.36,.18,.16,.52,white);
  box('校史馆门廊浅色横梁',2,2.54,.92,4.1,.28,1.15,cream);
  // Three-sided hipped blue glazed-tile porch eave + royal-blue top fascia band (photo 01)
  box('校史馆门廊顶部宝蓝压檐带',2,3.12,.72,3.7,.22,1.26,royalBlue);
  eastRoofPatch(group,'校史馆蓝灰小瓦门廊顶',[[.15,3.06,1.34],[3.85,3.06,1.34],[4.35,2.70,1.82],[-.35,2.70,1.82]],porchRoof);
  eastRoofPatch(group,'校史馆门廊左侧斜坡瓦檐',[[.15,3.06,.10],[.15,3.06,1.34],[-.35,2.70,1.82],[-.35,2.70,.10]],porchRoof);
  eastRoofPatch(group,'校史馆门廊右侧斜坡瓦檐',[[3.85,3.06,1.34],[3.85,3.06,.10],[4.35,2.70,.10],[4.35,2.70,1.82]],porchRoof);
  box('校史馆门廊瓦檐白底边',2,2.68,1.80,4.7,.06,.08,white);
  const plaqueTex=makeTex(512,128,(g,w,h)=>{
    g.fillStyle='#c9bf9f';g.fillRect(0,0,w,h);
    g.fillStyle='#4f3e24';g.textAlign='center';g.textBaseline='middle';g.font='bold 84px KaiTi, "Microsoft YaHei", serif';
    g.fillText('校 史 馆',w/2+2,h/2+3);
    g.fillStyle='#8c6b2f';g.fillText('校 史 馆',w/2,h/2);
  });
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(1.52,.34),new THREE.MeshLambertMaterial({map:plaqueTex}));plaque.position.set(2,2.51,1.51);plaque.name='校史馆入口匾额';group.add(plaque);
  // Sculpted warm sandstone historical bas-relief (浅砂岩浮雕, photo 01 left wing)
  const reliefTex=makeTex(1024,512,(g,w,h)=>{
    g.fillStyle='#c3ab82';g.fillRect(0,0,w,h);
    // Sandstone grain & weathered border recess
    g.strokeStyle='#7a6342';g.lineWidth=12;g.strokeRect(8,8,w-16,h-16);
    g.strokeStyle='#dec8a0';g.lineWidth=4;g.strokeRect(16,16,w-32,h-32);
    // Layered classical clouds, mountains, books, scholars & pine motifs in warm sandstone relief
    let rs=88417;const rr=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296;};
    for(let layer=0;layer<3;layer++){
      g.fillStyle=['#b39970','#cfb78e','#9e835b'][layer];
      g.beginPath();g.moveTo(20,h-20);
      for(let x=20;x<=w-20;x+=32)g.lineTo(x,140+layer*75+Math.sin(x*.012+layer*1.8)*42+Math.cos(x*.027)*22);
      g.lineTo(w-20,h-20);g.closePath();g.fill();
    }
    // Organic classical bas-relief landscape, pines, clouds & scholar groups (photo 01 left wing)
    for(let i=0;i<14;i++){
      const fx=72+i*66+(rr()-.5)*18,fy=205+Math.sin(i*1.7)*32,fh=95+(i%3)*26,fw=34+(i%4)*10;
      g.fillStyle='rgba(88,68,42,0.42)';
      g.beginPath();g.ellipse(fx+4,fy+fh*.45+4,fw*.58,fh*.52,(rr()-.5)*.28,0,Math.PI*2);g.fill();
      g.fillStyle=i%2?'#d6bf97':'#ccb38a';
      g.beginPath();g.ellipse(fx,fy+fh*.45,fw*.55,fh*.50,(rr()-.5)*.28,0,Math.PI*2);g.fill();
      g.strokeStyle='rgba(116,92,58,0.52)';g.lineWidth=2.2;
      g.beginPath();g.arc(fx,fy+fh*.22,fw*.35,0.2,Math.PI-.2);g.stroke();
    }
    // Pine boughs & cloud scrolls across upper relief
    g.strokeStyle='#8e734e';g.lineWidth=3.5;
    for(let c=0;c<7;c++){
      const cx=95+c*135,cy=105+(c%2)*28;
      g.beginPath();g.arc(cx,cy,32,Math.PI*.9,Math.PI*2.1);g.stroke();
      g.fillStyle='rgba(224,204,168,0.55)';g.beginPath();g.ellipse(cx,cy-4,28,12,0,0,Math.PI*2);g.fill();
    }
    speckle(g,w,h,6500,0.08,false);speckle(g,w,h,3500,0.06,true);
  });
  const relief=new THREE.Mesh(new THREE.PlaneGeometry(3.62,1.64),new THREE.MeshLambertMaterial({map:reliefTex,bumpMap:reliefTex,bumpScale:.045}));
  relief.position.set(-3.25,1.38,.20);relief.name='校史馆灰石墙浅砂岩浮雕';group.add(relief);
  box('校史馆浮雕上沿',-3.25,2.23,.24,3.78,.08,.12,stone);
  for(const x of [-5.08,-1.42])box('校史馆浮雕边框',x,1.38,.24,.08,1.72,.14,cream);
  for(const [a,b] of [[-.75,1.10],[2.9,4.7]])for(let i=0;i<6;i++)box('校史馆低窗水平防护栏',(a+b)/2,.62+i*.19,.24,b-a,.028,.028,silverBar);
  batchStaticBoxes(group);
}

function buildHistoryMuseumGarden(parent){
  const group=new THREE.Group();group.name='校史馆门前分层花园';parent.add(group);
  const path=new THREE.CatmullRomCurve3(HISTORY_MUSEUM.path.map(([x,z])=>new THREE.Vector3(x,.25,z)),false,'centripetal');
  group.userData.path=path.getPoints(100).map(p=>p.toArray());
  // Alternating warm pinkish-taupe & cream square stone pavers with sandy grass mortar (photo 01 bottom-right)
  const pavingTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#918b6e';g.fillRect(0,0,w,h);
    const n=2,s=w/n;
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){
      g.fillStyle=(r+c)%2?'#bfa89c':'#e4dfd2';
      g.fillRect(c*s+10,r*s+10,s-20,s-20);
    }
    speckle(g,w,h,2600,0.07,false);speckle(g,w,h,1200,0.05,true);
  },[1,1]);
  const pv=[],uv=[],ix=[];
  for(let i=0;i<=100;i++){const t=i/100,p=path.getPoint(t),d=path.getTangent(t),n=new THREE.Vector3(-d.z,0,d.x).normalize().multiplyScalar(.77);
    for(const sign of [-1,1]){const a=p.clone().addScaledVector(n,sign);pv.push(a.x,a.y,a.z);uv.push(sign===-1?0:1.5,t*12.5);}
    if(i<100){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pv,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  const walk=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:pavingTex,side:THREE.DoubleSide}));walk.name='校史馆门前弯曲棋盘砖步道';group.add(walk);
  // 灌木位置避让步道，门前保留清楚的视线和通行宽度。
  const beds=[[11.5,-23.2,1.2],[13,-25.5,1.6],[15.2,-24.5,1.4],[16.3,-23.3,1.8],[18,-21.5,1.2],
    [18,-27.8,1.5],[21,-25.3,1.8],[23,-25.4,1.5],[24.3,-25.3,1.1],[23.2,-19.3,1.15],
    [16.2,-21.5,.8],[12,-20.1,1.2],[11,-26.4,1.3],[19,-24,.8],
    [14.2,-18.1,1.0],[18,-16.4,1.1],[21.4,-17.6,1.2]];
  const shrubs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshLambertMaterial({color:0xffffff}),beds.length*3);
  const dummy=new THREE.Object3D(),color=new THREE.Color();let index=0;
  beds.forEach(([x,z,r],i)=>{for(let j=0;j<3;j++){
    const px=x+(j-1)*r*.35,pz=z+(j%2)*r*.35;
    if(group.userData.path.some(p=>Math.hypot(px-p[0],pz-p[2])<r*.65+1.0))continue;
    dummy.position.set(px,.65+(i%3)*.12,pz);dummy.scale.set(r*.84,.58+(i%3)*.12,r*.74);
    dummy.rotation.set(0,i*.7+j,0);dummy.updateMatrix();shrubs.setMatrixAt(index,dummy.matrix);
    // Bright sunlit lime-olive boxwood/duranta + dark purple-grey loropetalum behind the globe (photo 01)
    const isPurple=i===2||i===10;
    color.setHex(isPurple?0xb09ca4:[0x84b542,0xa2cc4e,0x6fa038][i%3]);shrubs.setColorAt(index++,color);
  }});
  shrubs.count=index;shrubs.name='校史馆黄绿与紫叶球形灌木';shrubs.instanceMatrix.needsUpdate=true;shrubs.instanceColor.needsUpdate=true;group.add(shrubs);
  const soilTexture=makeTex(256,256,(g,w,h)=>{
    g.fillStyle='#6d6c4d';g.fillRect(0,0,w,h);
    for(let i=0;i<2500;i++){const x=(i*73.17)%w,y=(i*47.83)%h;g.fillStyle=i%3?'rgba(128,124,78,.28)':'rgba(68,72,46,.24)';g.fillRect(x,y,2+(i%3),1+(i%2));}
  });
  const soilMat=new THREE.MeshLambertMaterial({map:soilTexture});
  beds.forEach(([x,z,r],i)=>{
    const patch=new THREE.Mesh(new THREE.CircleGeometry(r*1.05,24),soilMat);patch.name='校史馆灌木下浅褐色草土地';patch.rotation.x=-Math.PI/2;patch.rotation.z=i*.77;patch.scale.y=.85;patch.position.set(x,.232,z);group.add(patch);
  });
  const bark=new THREE.MeshLambertMaterial({color:0x62553f}),leaf=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide});
  // 右侧多头剑叶植物（朱蕉/千年木），下部叶片微垂偏黄绿，上部浓绿放射（photo 01 右侧）。
  const leafGeo=new THREE.BufferGeometry();
  leafGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.09,.48,0,0,1.65,-.22,.09,.48,0],3));
  leafGeo.setAttribute('color',new THREE.Float32BufferAttribute([.55,.68,.38, .72,.86,.48, .88,.96,.58, .72,.86,.48],3));
  leafGeo.setIndex([0,1,2,0,2,3]);leafGeo.computeVertexNormals();
  const rosettes=[[21.5,-17.7,4.5],[22.15,-16.95,2.9],[20.75,-16.35,1.85],[22.4,-16.2,1.25]];
  const leafCount=68,leaves=new THREE.InstancedMesh(leafGeo,leaf,rosettes.length*leafCount);
  const yCol=new THREE.Color();
  rosettes.forEach(([x,z,h],i)=>{
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.08,.16,h,7),bark);trunk.position.set(x,h/2+.22,z);trunk.name='校史馆右侧剑叶植物树干';group.add(trunk);
    for(let j=0;j<leafCount;j++){
      const azimuth=j*2.399,polar=.24+2.10*(j+.5)/leafCount;
      const direction=new THREE.Vector3(Math.sin(polar)*Math.cos(azimuth),Math.cos(polar),Math.sin(polar)*Math.sin(azimuth));
      dummy.position.set(x,h+.22,z);dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);dummy.scale.set(.78,.68+i*.06,1);dummy.updateMatrix();
      leaves.setMatrixAt(i*leafCount+j,dummy.matrix);
      yCol.setHex(j>leafCount*.78?0x7d8c38:0x365928);leaves.setColorAt(i*leafCount+j,yCol);
    }
  });leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;leaves.name='校史馆右侧放射状剑叶';group.add(leaves);
  // Hand-cradled Earth globe sculpture with vibrant ocean blue, white cloud swirls & bronze pedestal (photo 01 left)
  const globeTex=makeTex(1024,512,(g,w,h)=>{
    const ocean=g.createLinearGradient(0,0,0,h);
    ocean.addColorStop(0,'#4ca2e6');ocean.addColorStop(0.5,'#2374cc');ocean.addColorStop(1,'#1a5aa8');
    g.fillStyle=ocean;g.fillRect(0,0,w,h);
    const continents=[[[.08,.2],[.18,.12],[.28,.22],[.23,.38],[.18,.48],[.11,.37]],[[.22,.46],[.30,.53],[.28,.72],[.24,.88],[.20,.66]],[[.43,.2],[.54,.17],[.61,.29],[.56,.44],[.50,.40],[.46,.28]],[[.48,.4],[.58,.44],[.56,.68],[.51,.79],[.46,.58]],[[.59,.18],[.77,.13],[.89,.29],[.82,.45],[.73,.41],[.66,.52],[.58,.36]],[[.77,.64],[.88,.61],[.93,.76],[.83,.81]]];
    continents.forEach(a=>{
      g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));g.closePath();
      g.fillStyle='#4b8c38';g.fill();g.strokeStyle='#d6c558';g.lineWidth=6;g.stroke();
    });
    // Atmospheric white cloud swirls visible on globe in photo 01
    for(let i=0;i<36;i++){
      g.fillStyle='rgba(245,250,255,0.28)';
      g.beginPath();g.ellipse((i*97)%w,(i*53)%h,22+(i%5)*14,6+(i%3)*4,(i%7)*.4,0,Math.PI*2);g.fill();
    }
  });
  const earthMat=new THREE.MeshPhongMaterial({map:globeTex,shininess:42});
  earthMat.userData.campusSurfaceHint='polishedStone';
  const earth=new THREE.Mesh(new THREE.SphereGeometry(.48,32,22),earthMat);earth.position.set(14.15,2.05,-21.96);earth.name='校史馆花园手托地球雕塑';group.add(earth);
  const bronzeMat=new THREE.MeshLambertMaterial({color:0x9c7654});
  const meridian=new THREE.Mesh(new THREE.TorusGeometry(.53,.016,8,32),bronzeMat);
  meridian.position.set(14.15,2.05,-21.96);meridian.rotation.set(0.38,0.52,-0.42);meridian.name='地球雕塑子午金属环';group.add(meridian);
  const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(.09,.24,1.25,12),bronzeMat);pedestal.position.set(14.15,.85,-21.96);pedestal.name='校史馆地球雕塑立座';group.add(pedestal);
  for(const sign of [-1,1]){
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),bronzeMat);
    hand.position.set(14.15+sign*.22,1.64,-21.96);hand.rotation.z=-sign*.45;hand.scale.set(.65,.95,1.1);hand.name='地球雕塑托掌';group.add(hand);
  }
}

// ---------- src/scene/senior-forecourt.js ----------
/* 高三楼前庭：斜向棋盘铺装、东侧成片绿化与采光井前的弧形树池。 */
const SENIOR_FORECOURT_FEATURES = {
  originX:6.5,originZ:-27,yaw:Math.PI/2-SENIOR_SCHOOL.angle,
  screen:{x:0,z:0,width:12.6,height:4.7,depth:0.85},
  statue:{x:8.1,z:0.65,baseY:0.22,scaleX:1.0,scaleY:1.30,scaleZ:1.0,minimumHeight:5.69894},
  apron:[[-7.8,-8.5],[10.8,-8.5],[10.8,0.55],[-7.8,0.55]]
};
function forecourtFeaturePoint(x,z){
  const F=SENIOR_FORECOURT_FEATURES,c=Math.cos(F.yaw),s=Math.sin(F.yaw);
  return [F.originX+(x*c+z*s)/CAMPUS_PLAN.senior.sx,F.originZ+(-x*s+z*c)/CAMPUS_PLAN.senior.sz];
}
const SENIOR_FORECOURT = {
  plaza: [[-32,-18.5],[6,-18.5],[6,-42],[-8,-42],[-22,-47],[-32,-44]],
  garden: new THREE.CatmullRomCurve3([[9,-18],[20,-18.3],[38,-18.1],[48,-17],[50,-26],[43,-39.5],[32,-46.4],[15,-44.2],[9,-38],[8.2,-28],[8.2,-20]]
    .map(([x,z]) => new THREE.Vector3(x,0,z)), true, 'centripetal').getPoints(80).slice(0,-1).map(p => [p.x,p.z]),
  landingLevel: SENIOR_ENTRY.landingY
};
{
  const group = new THREE.Group(); group.name = '高三楼前棋盘广场与树池';
  placeOnSite(group,CAMPUS_PLAN.senior); scene.add(group);
  const white = new THREE.MeshLambertMaterial({ color: 0xe1e0d4 });
  const gardenTurfTex = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#5c753a'; g.fillRect(0, 0, w, h);
    let ts = 31907; const tr = () => { ts = (Math.imul(ts, 1664525) + 1013904223) >>> 0; return ts / 4294967296; };
    for (let i = 0; i < 140; i++) {
      g.fillStyle = i % 3 === 0 ? 'rgba(136,128,74,0.34)' : (i % 3 === 1 ? 'rgba(66,94,40,0.32)' : 'rgba(112,130,62,0.26)');
      g.beginPath(); g.ellipse(tr() * w, tr() * h, 14 + tr() * 52, 10 + tr() * 38, tr() * 3.14, 0, Math.PI * 2); g.fill();
    }
    speckle(g, w, h, 4200, 0.09, false);
    speckle(g, w, h, 2200, 0.06, true);
  }, [3, 3]);
  const soil = new THREE.MeshLambertMaterial({ map: gardenTurfTex });
  const dark = new THREE.MeshLambertMaterial({ color: 0x425546 });
  function patch(name, points, y, material) {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 12, pos.getZ(i) / 12);
    const mesh = new THREE.Mesh(geo, material); mesh.position.y = y; mesh.name = name; group.add(mesh);
  }
  const pavingTex = makeTex(512, 512, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + y) / 32, v = (x - y) / 32;
      const joint = Math.abs(u - Math.round(u)) < 0.025 || Math.abs(v - Math.round(v)) < 0.025;
      const rgb = joint ? [123, 125, 118] : ((Math.floor(u) + Math.floor(v)) & 1) ? [157, 151, 138] : [225, 225, 214];
      const i = (y * w + x) * 4;
      img.data[i] = rgb[0]; img.data[i + 1] = rgb[1]; img.data[i + 2] = rgb[2]; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, [1, 1]);
  const paving = new THREE.MeshLambertMaterial({ map: pavingTex });
  patch('高三楼前斜向棋盘广场', SENIOR_FORECOURT.plaza, 0.075, paving);
  patch('高三楼入口近前棋盘地面',[[-32,-37],[-.8,-37],[-.8,-20],[-32,-20]],.078,paving);
  patch('高三楼东侧连续花坛', SENIOR_FORECOURT.garden, 0.22, soil);
  const g = SENIOR_FORECOURT.garden;
  g.forEach((a, i) => {
    const b = g[(i + 1) % g.length];
    campusBeam(group, '花坛浅色弧折边石', [a[0], 0.16, a[1]], [b[0], 0.16, b[1]], 0.24, white);
  });
  // 楼前与操场之间的步行联系，用斜向铺装收拢成清楚的入口方向。
  patch('操场至高三楼入口铺装', [[-32,-43],[-17,-43],[-9,-42],[-26,-49],[-39,-52],[-41,-43]], 0.065, paving);
  campusBox(group, '入口广场靠楼坐凳', 2, 0.30, -17.3, 8, 0.60, 0.65, white);
  // 分别对应楼前树带、跑道弧边树簇和采光井前独立大树，园路中心留空。
  const trees = [[10.8,-39.5,4.6],[16,-40.1,4.06],[22,-33.7,2.76],[39.7,-20.2,3.1],
    [45,-21,3.2],[46,-27,3.7],[43,-33.5,4.6],[37,-38.5,4.36],[30,-41,4.74],
    [22,-41.7,4.51],[16,-33,4.1],[11.8,-33.2,4.0],[-41.8,-43.3,4.1]];
  group.userData.planting={broadleaf:trees.map(t=>t.slice()),palms:[[20.1,-29.46],[22.37,-26.82],[27,-35.5]],
    basis:'aerial-clusters-and-museum-garden-photo',hiddenTreesEstimated:true};
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.25, 3.8, 6),
    new THREE.MeshLambertMaterial({ color: 0x6b5540 }), trees.length);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2),
    new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), trees.length * 3);
  trunks.name = '高三楼前庭树干'; crowns.name = '高三楼前庭密集树冠';
  const dummy = new THREE.Object3D(), color = new THREE.Color();
  const palette = [0x7f9742,0x8da951,0x425d3e,0x85973f];
  trees.forEach(([x, z, r], i) => {
    dummy.position.set(x, 2.1, z); dummy.scale.set(1, 1, 1); dummy.rotation.set(0, i * 1.27, 0); dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    [[0, 5.1, 0, 1.0], [-0.45, 4.6, 0.22, 0.76], [0.42, 5.4, -0.2, 0.73]].forEach(([dx, y, dz, s], k) => {
      dummy.position.set(x+dx*r,y+.33*Math.cos(i)+(i>5&&i<9?1.32:.25),z+dz*r);dummy.scale.set(r*s,r*s*.88,r*s);
      dummy.rotation.set(0, i + k, 0); dummy.updateMatrix(); crowns.setMatrixAt(i * 3 + k, dummy.matrix);
      color.setHex(palette[(i + k) % palette.length]); crowns.setColorAt(i * 3 + k, color);
    });
  });
  trunks.instanceMatrix.needsUpdate = true; crowns.instanceMatrix.needsUpdate = true; crowns.instanceColor.needsUpdate = true;
  group.add(trunks, crowns);
  // 2 号片 00:27–31，白楼架空层脚下有一条暗绿树带，避开门廊和校史馆园路。
  const edging=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),
    new THREE.MeshLambertMaterial({color:0xffffff}),27);
  const leafColors=[0x476334,0x5a7841,0x47693b,0x3d6c31];
  let hedgeCount=0;
  for(let j=0;j<27;j++){
    const x=1.35+j*1.46,t=(x+4)/54,z=-11.17-6.8*Math.pow(Math.sin(Math.PI*t),1.35);
    if(x>9.6&&x<19.8)continue; // 让出通往校史馆的弯曲园路
    const h=1.51+.32*Math.sin(j*4.12);
    dummy.position.set(x,1.13+h*.59,z);dummy.rotation.set(.1,j*3.53,.08);
    dummy.scale.set(1.45,h*1.42,1.06);dummy.updateMatrix();edging.setMatrixAt(hedgeCount,dummy.matrix);
    edging.setColorAt(hedgeCount++,color.setHex(leafColors[j%4]));
    campusBox(group,'弧墙树带矮干',x,.50,z,.11,.98,.12,dark);
  }
  edging.count=hedgeCount;edging.name='弧墙下连续常绿灌木';group.add(edging);
  // 用户近景确认此处为校史馆，替换原来的简化占位楼。
  buildHistoryMuseum(group);
  buildHistoryMuseumGarden(group);

  function gardenPath(name, controls, width, material, y = 0.245, edged = true) {
    const curve = new THREE.CatmullRomCurve3(controls.map(([x,z]) => new THREE.Vector3(x,y,z)), false, 'centripetal');
    const verts = [], indices = [], edgeL = [], edgeR = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, p = curve.getPoint(t), tangent = curve.getTangent(t);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize().multiplyScalar(width / 2);
      const l = p.clone().add(normal), r = p.clone().sub(normal);
      verts.push(l.x,l.y,l.z,r.x,r.y,r.z); edgeL.push(l); edgeR.push(r);
      if (i < 48) { const j = i * 2; indices.push(j,j+1,j+2,j+1,j+3,j+2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(verts,3));
    geo.setIndex(indices); geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo,material); mesh.name = name; group.add(mesh);
    if (edged) [edgeL,edgeR].forEach(points => {
      for (let i=0; i<points.length-1; i++) {
        const a=points[i],b=points[i+1];
        campusBeam(group,'前庭弯曲园路边石',[a.x,y+0.045,a.z],[b.x,y+0.045,b.z],0.12,white);
      }
    });
  }
  const pathMat = new THREE.MeshLambertMaterial({ color: 0xd8d5c5, side: THREE.DoubleSide });
  gardenPath('广场至前庭小楼弯曲步道', [[-1,-18.3],[5,-18],[9,-23],[10,-28],[10,-32.5]], 1.5,pathMat,.245,false);
  gardenPath('前庭绕楼园路', [[10,-29],[14,-27],[18,-25.5],[20.8,-22.2],[23,-17.2],[38,-17.2],[40,-23],[39,-32.7],[36,-34.8],[28,-34.9],[24.5,-34.2],[24,-30.7]], 1.15,pathMat,.245,false);
  gardenPath('通往高二楼连接处的小径', [[42,-26],[47,-24],[50,-19],[52,-14]], 1.55,pathMat);
  // 绿篱沿花坛曲线围合，中心保留园路和小楼入口。
  const hedgeMat = new THREE.MeshLambertMaterial({ color: 0x4d683e });
  gardenPath('前庭西侧弧形绿篱', [[9.5,-29],[10,-24],[12,-20],[16,-18]], 0.75,hedgeMat,0.85,false);
  gardenPath('前庭东侧弧形绿篱', [[34,-39],[44,-34],[49,-27],[49,-20]], 0.75,hedgeMat,0.85,false);
  [[11,-26.5],[20,-16],[44,-31]].forEach(([x,z]) => {
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.8,0.50,16),hedgeMat);
    bed.position.set(x,0.47,z); bed.scale.z=0.65; bed.name='前庭低矮灌木花坛'; group.add(bed);
  });

  // 大屏幕与孔子石像按卫星图正面朝西，屏幕长边沿地图南北方向。
  const F=SENIOR_FORECOURT_FEATURES;
  const features=new THREE.Group();features.name='高三楼门前大屏幕与孔子石像';
  // 楼群校准了面宽，独立雕塑、显示屏仍保持自身的原始比例与正西朝向。
  features.matrixAutoUpdate=false;
  features.matrix.makeTranslation(F.originX,0,F.originZ)
    .multiply(new THREE.Matrix4().makeScale(1/CAMPUS_PLAN.senior.sx,1,1/CAMPUS_PLAN.senior.sz))
    .multiply(new THREE.Matrix4().makeRotationY(F.yaw));
  group.add(features);
  features.userData.layout={screen:F.screen,statue:F.statue,worldScreenNormal:[-1,0,0],mapExitDirection:[0,0,-1],facing:'west'};
  patch('大屏幕前连续棋盘铺装',F.apron.map(([x,z])=>forecourtFeaturePoint(x,z)),0.076,paving);
  patch('主入口至西向屏幕连接铺装',[[-12,-36],[3,-38],[5,-18],[-10,-22]],0.077,paving);
  const graniteTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#55595b';g.fillRect(0,0,w,h);
    let seed=198741;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<31000;i++){const v=Math.floor(65+random()*95);g.fillStyle='rgb('+v+','+(v+2)+','+(v+3)+')';
      const s=0.4+random()*1.6;g.fillRect(random()*w,random()*h,s,s);}
  },[3,2]);
  const granite=new THREE.MeshLambertMaterial({map:graniteTex});
  const lip=new THREE.MeshLambertMaterial({color:0x454e50});
  const screen=new THREE.Group();screen.name='高三楼门前大屏幕';screen.position.set(F.screen.x,0,F.screen.z);features.add(screen);
  const base=0.075,W=F.screen.width,H=F.screen.height,D=F.screen.depth;
  campusBox(screen,'大屏幕花岗岩实体背板',0,base+H/2,0,W,H,D,granite);
  campusBox(screen,'大屏幕花岗岩顶盖',0,base+H-0.02,-0.03,W+0.35,0.30,D+0.20,granite);
  campusBox(screen,'大屏幕浅石地脚',0,base+0.12,-0.04,W+0.12,0.24,D+0.12,white);
  campusBox(screen,'大屏幕内凹金属边框',0,base+2.70,-D/2-0.025,10.95,3.28,0.08,lip);
  const displayTex=makeTex(2048,640,(g,w,h)=>{
    const background=g.createLinearGradient(0,0,0,h);background.addColorStop(0,'#c5e1e7');background.addColorStop(0.65,'#edf3ed');background.addColorStop(1,'#f1d8dc');
    g.fillStyle=background;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(191,89,112,0.21)';g.beginPath();g.moveTo(0,h*0.76);g.bezierCurveTo(w*0.3,h*1.02,w*0.55,h*0.84,w,h*0.80);g.lineTo(w,h);g.lineTo(0,h);g.fill();
    g.fillStyle='#ae384a';g.textAlign='center';g.textBaseline='middle';g.font='bold 66px Microsoft YaHei, sans-serif';
    ['核','心','价','值','观'].forEach((c,i)=>g.fillText(c,120,110+i*90));
    const rows=[['国家层面','富强  民主  文明  和谐'],['社会层面','自由  平等  公正  法治'],['公民层面','爱国  敬业  诚信  友善']];
    rows.forEach(([label,values],i)=>{const y=155+i*155;
      g.fillStyle='#b34554';g.fillRect(270,y-43,270,86);g.fillStyle='#fff2e8';g.font='bold 54px Microsoft YaHei, sans-serif';g.fillText(label,405,y);
      g.fillStyle='#b54557';g.textAlign='left';g.font='bold 61px Microsoft YaHei, sans-serif';g.fillText(values,620,y,1330);g.textAlign='center';
    });
  });
  const display=new THREE.Mesh(new THREE.PlaneGeometry(10.6,2.96),new THREE.MeshPhongMaterial({map:displayTex,color:0xffffff,shininess:45,emissive:0x111717}));
  display.position.set(0,base+2.70,-D/2-0.071);display.rotation.y=Math.PI;
  display.name='门前大屏幕朝西显示面';display.userData.noBatch=true;screen.add(display);

  // 石像位于屏幕侧边草地，正面与大屏幕一致，保留长袍、拱手与长须轮廓。
  const statue=new THREE.Group();statue.name='高三楼前孔子石像';statue.position.set(F.statue.x,F.statue.baseY,F.statue.z);statue.scale.set(F.statue.scaleX,F.statue.scaleY,F.statue.scaleZ);features.add(statue);
  const stone=new THREE.MeshLambertMaterial({color:0xd7d7c9,flatShading:true});
  const relief=new THREE.MeshLambertMaterial({color:0x969c8e});
  const baseStone=new THREE.MeshLambertMaterial({color:0x8a9390});
  campusBox(features,'孔子像侧边草地',F.statue.x,0.14,F.statue.z,4.2,0.28,3.2,soil);
  const brick=new THREE.MeshLambertMaterial({color:0xad6447});
  campusBox(features,'孔子像草地红砖前缘',F.statue.x,0.16,F.statue.z-1.65,4.35,0.22,0.14,brick);
  campusBox(statue,'孔子石像底座下层',0,0.13,0,1.95,0.26,1.72,baseStone);
  campusBox(statue,'孔子石像铭文基座',0,0.60,0,1.74,0.68,1.50,baseStone);
  campusBox(statue,'孔子石像基座压顶',0,1.02,0,1.96,0.18,1.72,stone);
  campusBox(statue,'孔子石像足下石台',0,1.18,0,1.35,0.14,1.10,stone);
  function sculpt(name,geo,x,y,z,sx=1,sy=1,sz=1,material=stone){
    const mesh=new THREE.Mesh(geo,material);mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);statue.add(mesh);return mesh;
  }
  const robeProfile=[[0,0],[0.59,0],[0.65,0.10],[0.62,0.30],[0.52,0.90],[0.44,1.55],[0.47,2.08],[0.39,2.30],[0.25,2.43],[0,2.46]]
    .map(([r,y])=>new THREE.Vector2(r,y));
  sculpt('孔子像长袍主体',new THREE.LatheGeometry(robeProfile,24),0,1.25,0,1,1,0.73);
  [-1,1].forEach(side=>{
    const sleeve=sculpt('孔子像垂袖',new THREE.SphereGeometry(1,12,10),side*0.48,2.62,-0.05,0.25,0.92,0.29);
    sleeve.rotation.z=side*0.13;
    const upper=new THREE.Vector3(side*0.34,3.46,-0.02),lower=new THREE.Vector3(side*0.12,3.08,-0.49),delta=lower.clone().sub(upper);
    const arm=sculpt('孔子像拱袖手臂',new THREE.CylinderGeometry(0.24,0.30,delta.length(),12),0,0,0);
    arm.position.copy(upper.add(lower).multiplyScalar(0.5));arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    sculpt('孔子像拱手',new THREE.SphereGeometry(0.13,10,8),side*0.08,3.07,-0.57,1.15,0.75,0.8);
  });
  sculpt('孔子像颈部',new THREE.CylinderGeometry(0.14,0.19,0.28,12),0,3.69,0);
  sculpt('孔子像头部',new THREE.SphereGeometry(0.25,16,12),0,3.99,-0.01,0.88,1.13,0.84);
  sculpt('孔子像发冠',new THREE.SphereGeometry(0.235,12,8),0,4.15,0.015,0.96,0.47,0.89);
  sculpt('孔子像发髻',new THREE.SphereGeometry(0.11,12,8),0,4.32,0.05,1.0,0.58,0.88);
  sculpt('孔子像鼻梁',new THREE.SphereGeometry(0.05,8,6),0,3.99,-0.225,0.7,1.35,0.80);
  [-1,1].forEach(side=>{
    sculpt('孔子像眼部浅刻',new THREE.SphereGeometry(0.033,8,6),side*0.104,4.06,-0.215,1.2,0.35,0.45,relief);
    const brow=campusBox(statue,'孔子像眉弓',side*0.104,4.115,-0.215,0.15,0.035,0.045,stone);brow.rotation.z=side*0.12;
  });
  sculpt('孔子像长须',new THREE.CylinderGeometry(0.19,0.025,0.72,14),0,3.50,-0.29,1,1,0.68);
  sculpt('孔子像上唇胡须',new THREE.SphereGeometry(0.12,12,8),0,3.84,-0.22,1.25,0.38,0.48);
  // 袍褶沿衣襟垂落，使用细实体线条形成浅浮雕。
  for(let i=-2;i<=2;i++){
    const points=[new THREE.Vector3(i*0.07,3.1,-0.35),new THREE.Vector3(i*0.10,2.3,-0.36),new THREE.Vector3(i*0.15,1.45,-0.42)];
    sculpt('孔子像长袍衣褶',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),12,0.013,5,false),0,0,0,1,1,1,relief);
  }
  const inscriptionTex=makeTex(384,128,(g,w,h)=>{g.fillStyle='#8a9390';g.fillRect(0,0,w,h);g.fillStyle='#4b5954';g.font='bold 70px KaiTi, Microsoft YaHei, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('孔子像',w/2,h/2);});
  const inscription=new THREE.Mesh(new THREE.PlaneGeometry(1.22,0.39),new THREE.MeshLambertMaterial({map:inscriptionTex}));
  inscription.rotation.y=Math.PI;inscription.position.set(0,0.61,-0.756);inscription.name='孔子石像基座铭文';statue.add(inscription);
  batchStaticBoxes(statue);batchStaticBoxes(screen);

  // 显示屏两侧的陶盆与羽状绿植。
  const terracotta=new THREE.MeshLambertMaterial({color:0xa57b4a}),leafMat=new THREE.MeshLambertMaterial({color:0x6a883a});
  const pottedLeafGeometry=new THREE.SphereGeometry(1,6,4);
  [-1,1].forEach(side=>{
    const x=F.screen.x+side*4.65,z=F.screen.z-1.25;
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.48,0.35,0.58,16),terracotta);pot.position.set(x,0.365,z);pot.name='大屏幕前陶盆';features.add(pot);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(0.46,0.04,6,18),terracotta);rim.rotation.x=Math.PI/2;rim.position.set(x,0.66,z);features.add(rim);
    for(let k=0;k<9;k++){
      const a=k*Math.PI*2/9,p0=new THREE.Vector3(x,0.64,z),p1=new THREE.Vector3(x+Math.cos(a)*0.38,1.5,z+Math.sin(a)*0.38),p2=new THREE.Vector3(x+Math.cos(a)*0.95,1.05,z+Math.sin(a)*0.95);
      const curve=new THREE.QuadraticBezierCurve3(p0,p1,p2),stem=new THREE.Mesh(new THREE.TubeGeometry(curve,10,0.022,5,false),leafMat);features.add(stem);
      for(let j=2;j<=7;j++)[-1,1].forEach(s=>{
        const p=curve.getPoint(j/8),d=new THREE.Vector3(Math.cos(a+s*0.8),0.12,Math.sin(a+s*0.8));
        const leaflet=new THREE.Mesh(pottedLeafGeometry,leafMat);leaflet.position.copy(p.addScaledVector(d,0.14));leaflet.scale.set(0.10,0.035,0.30);leaflet.rotation.y=-a+s*0.8;features.add(leaflet);
      });
    }
  });
  const pottedLeaves=features.children.filter(o=>o.isMesh&&o.geometry===pottedLeafGeometry);
  const pottedBatch=new THREE.InstancedMesh(pottedLeafGeometry,leafMat,pottedLeaves.length);pottedBatch.name='大屏幕前盆栽细叶';
  pottedLeaves.forEach((mesh,i)=>{mesh.updateMatrix();pottedBatch.setMatrixAt(i,mesh.matrix);features.remove(mesh);});
  pottedBatch.instanceMatrix.needsUpdate=true;features.add(pottedBatch);
  batchStaticBoxes(features);


  // 2 号片 00:27–31。三棵棕榈的叶轴向上弯起，细羽片沿叶轴向两侧自然下垂。
  const leafMatPalm=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  leafMatPalm.userData.campusSurfaceHint='vegetation';
  const barkTex=makeTex(128,512,(c,w,h)=>{
    c.fillStyle='#96836a';c.fillRect(0,0,w,h);
    for(let j=0;j<35;j++){
      const y=j*h/35;
      c.fillStyle=j%2?'#b6a18a':'#aa9783';c.fillRect(0,y,w,2+j%3);
      c.fillStyle='#665746';c.fillRect(0,y+3,w,1.8);
    }
    speckle(c,w,h,1800,.22,false);
  });
  const barkPalm=new THREE.MeshLambertMaterial({map:barkTex});
  group.userData.planting.palms.forEach(([x,z],i)=>{
    const h=8.35+i*.72;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.157,.255,h,12),barkPalm);
    trunk.name='前庭棕榈树干';trunk.position.set(x,h/2,z);group.add(trunk);
    const pts=[],cols=[],indices=[];
    const add=(p,rgb,s)=>{pts.push(...p);cols.push(rgb.r*s,rgb.g*s,rgb.b*s);};
    // 每叶使用细分的中央叶轴和一对一对窄长的羽片，树冠共享同一个材质。
    const panel=(p0,p1,p2,p3,c,l)=>{
      const n=pts.length/3;
      add(p0,c,l*.75);add(p1,c,l);add(p2,c,l*.84);add(p3,c,l*1.15);
      indices.push(n,n+1,n+2,n+1,n+3,n+2);
    };
    for(let k=0;k<21;k++){
      const a=k*2.399+i*.4,ca=Math.cos(a),sa=Math.sin(a),rise=(k%4)/3;
      const length=3.08-.89*rise+.25*Math.sin(k*4.21);
      const hue=new THREE.Color([0x748c38,0x86a540,0x9fb236,0x91ae49][k%4]).convertSRGBToLinear();
      const at=(t,w=0,d=0)=>{
        const r=length*t,side=w+.25*Math.sin(t*3.62+k)*t;
        const y=h+(1.23+.62*rise)*Math.sin(Math.PI*t*.9)-(2.22-3.57*rise)*t-d;
        return [x+ca*r-sa*side,y,z+sa*r+ca*side];
      };
      for(let j=0;j<30;j++){
        const t=j/30,b=(j+1)/30;
        panel(at(t,-.026),at(t,.026),at(b,-.026),at(b,.026),hue,1.16);
        if(j<3)continue;
        for(const dir of [-1,1]){
          const w=dir*(.12+.55*Math.sin(Math.PI*t))*(1+.13*Math.sin(j*2.23+k*9.2));
          const q=.055+.083*t,drop=.51*Math.abs(w)+.04*Math.cos(k+j*.91),l=.8+.35*Math.sin(j*5.11+k*1.27+dir);
          const p=at(t+q,w*.62,drop*.31),m=at(t+q+.034,w*.62,drop*.31+.018);
          panel(at(t),at(t+.036),p,m,hue,l);
          panel(p,m,at(t+q*1.78,w,drop),at(t+q*1.78+.008,w,drop+.02),hue,l);
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
    geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
    const plant=new THREE.Mesh(geo,leafMatPalm);plant.userData.noCollision=true;
    plant.name='前庭棕榈下垂羽叶';group.add(plant);
  });
  batchStaticBoxes(group);
}

/* 竞赛楼。2 号片 30.20/51.30/58.47 秒。下层步行折线与上部天面分开定位。
 * 17.30 m 来自同帧高三端框比值，误差约 ±1.2 m。绝对层高、柱距、房间和背坡端均非实测。
 * 高二端的低顶保留原 10.82 m。上部浅色平顶沿一处主折角转向，贴高三端墙收平。
 */
const EAST_SENIOR_LINK = {
  points: [eastWorldPoint(73.5,0,eastLocalCourtPoint(73.5,86.8)[1]),new THREE.Vector3(61,0,91.5),
    new THREE.Vector3(44.8,0,115),seniorWorldPoint(54,0,-7.8)],
  firstFloor:3.62,walkwayOffset:-2.28,entrySteps:10,route:[],
  floors:3,floorH:3.60,lowBase:.02,base:6.50,slab:.24,parapet:.83,rail:.65,
  // 由卫星屋顶轮廓取两条长边。末端裁到现有高三东墙，不移动相邻楼及其梯厅。
  front:[[56.84,90.20],[40.95,112.95]].map(([x,z])=>new THREE.Vector3(x,0,z)),
  rear:[[67.1,93.92],[51.85,116.24]].map(([x,z])=>new THREE.Vector3(x,0,z))
};
{
  const C = EAST_SENIOR_LINK, group = new THREE.Group(); group.name = '高二高三之间折线连接楼'; scene.add(group);
  group.userData.route = C.points.map(p => p.toArray());
  const white = new THREE.MeshLambertMaterial({color:0xeeeae1}),gray=new THREE.MeshLambertMaterial({color:0xa4a99f});
  const metal=new THREE.MeshLambertMaterial({color:0x888e8b}),trim=new THREE.MeshLambertMaterial({color:0xceccc3});
  const paint=new THREE.MeshLambertMaterial({color:0xdddcd4}),shade=new THREE.MeshPhongMaterial({color:0x46545b,opacity:.57,transparent:true,depthWrite:false});
  white.userData.campusSurfaceHint='tile';paint.userData.campusSurfaceHint='paint';
  const B=C.points.length-1;
  const normals=C.points.slice(1).map((p,i)=>{
    const d=p.clone().sub(C.points[i]).normalize();return new THREE.Vector3(d.z,0,-d.x);
  });
  for(let i=0;i<=B;i++){
    const incoming=normals[Math.max(0,i-1)],outgoing=normals[Math.min(B-1,i)];
    const side=incoming.clone().add(outgoing).normalize();
    C.route.push(C.points[i].clone().addScaledVector(side,C.walkwayOffset/side.dot(incoming)));
  }
  const eastEnd=(x,z)=>seniorWorldPoint(x,0,z);
  const F=C.front,R=C.rear;
  F.push(eastEnd(50.19,-9.59),eastEnd(50.19,-.44));
  R.push(eastEnd(61.47,-9.59),eastEnd(61.47,-.44));
  // 贴东墙的一截仍属同一屋面。高三已有过渡块在下两排内部，板边依其占位退让。
  const lowP=C.points[0],LF=C.lowFront=[lowP.clone().setX(lowP.x-3.72),F[0].clone().lerp(R[0],.044)];
  const LR=C.lowRear=[lowP.clone().setX(lowP.x+3.72),F[0].clone().lerp(R[0],.729)];
  const roof=C.height=C.base+C.floors*C.floorH,lowRoof=C.lowBase+C.floors*C.floorH;
  const outline=C.outline=[...F,...R.slice().reverse()];
  group.userData.competition={outline: outline.map(p=>[p.x,p.z]),windowRows:C.floors,
    floorLevels:[0,1,2,3].map(f=>C.base+f*C.floorH),lowRoof,estimated:true};
  const lerp=(a,b,t)=>a.clone().lerp(b,t);
  function plate(name,path,y,thickness,material=white){
    const shape=new THREE.Shape(path.map(p=>new THREE.Vector2(p.x,-p.z)));
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false});
    g.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(g,material);m.name=name;m.position.y=y-thickness;group.add(m);return m;
  }
  function edge(name,a,b,lo,hi,width,mat=white){
    const p=lerp(a,b,.5),d=b.clone().sub(a);
    const m=campusBox(group,name,p.x,(lo+hi)/2,p.z,width,hi-lo,d.length()+.012,mat);
    m.rotation.y=Math.atan2(d.x,d.z);return m;
  }
  function postAt(name,p,lo,hi,size,mat=white){
    return campusBox(group,name,p.x,(lo+hi)/2,p.z,size,hi-lo,size,mat);
  }
  function border(name,a,b,y,high){
    const h=high?C.parapet:.55;
    edge(name+'女儿墙',a,b,y-.04,y+h-.052,.17);
    edge(name+'压顶',a,b,y+h-.052,y+h,.204,trim);
    if(!high)return;
    // 高二楼正面全景右缘可辨浅色栏板上方的细竖杆。分格、粗细按照片估算。
    const top=y+h+C.rail,count=Math.ceil(a.distanceTo(b)/.178);
    for(const v of [y+h+.082,top-.106,top-.018])
      edge('竞赛楼屋面金属横杆',a,b,v-.018,v+.018,.04,metal);
    for(let i=0;i<count;i++)
      postAt('竞赛楼屋面细栏杆',lerp(a,b,i/count),y+h,top-.022,i%9?.024:.044,metal);
  }
  function band(a,b,y){
    edge('竞赛楼凹廊外沿白梁',a,b,y-.65,y,.205);
    edge('竞赛楼白色廊栏板',a,b,y,y+.996,.155);
    edge('竞赛楼廊栏压顶',a,b,y+.996,y+1.05,.185,trim);
  }
  // 对角拼接处共用边界。室内门窗和背墙使用同一组端点。
  C.cross=(j,t,d)=>{
    const front=j<0?LF:F,rear=j<0?LR:R,i=Math.max(0,j);
    return lerp(lerp(front[i],rear[i],d),lerp(front[i+1],rear[i+1],d),t);
  };
  C.gallery=[.373,.254,.256,.256];
  function joists(j,y,count){
    const frac=C.gallery[j+1];
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,a=C.cross(j,t,.015),b=C.cross(j,t,frac);
      edge('竞赛楼廊内横梁',a,b,y-.46,y-.23,.18,paint);
      const p=C.cross(j,t-.082,frac*.5),q=C.cross(j,t-.043,frac*.5);
      edge('连楼廊下灯座',p,q,y-.317,y-.235,.21,trim);
      edge('连楼廊下灯管',p,q,y-.34,y-.317,.142,white);
    }
  }
  // 低段的台基、旧入口与 3.62 m 通道沿用原标高。靠高二蓝檐处的屋面不随主体抬升。
  const lowPath=[LF[0],LF[1],LR[1],LR[0]];
  for(let f=0;f<=C.floors;f++){
    const y=C.lowBase+C.floorH*f;
    plate(f===C.floors?'竞赛楼高二端低平屋面':'竞赛楼低段楼板',lowPath,y,C.slab,f===C.floors?campusRoofFinish('mid'):white);
    if(f===C.floors)break;
    if(f)band(...LF,y);
    joists(-1,y+C.floorH,2);
    if(f!==1){
      edge('竞赛楼低段高二封边',LF[0],C.cross(-1,0,C.gallery[0]),y,y+3.36,.155);
      edge('竞赛楼低段廊端封边',LF[1],C.cross(-1,1,C.gallery[0]),y,y+3.36,.155);
    }
  }
  for(let i=0;i<=3;i++)postAt('竞赛楼低段外廊柱',lerp(...LF,i/3),.02,lowRoof,.24);
  for(const e of [LF,LR])border('竞赛楼低段',...e,lowRoof,false);
  edge('竞赛楼低段边梁',...LF,lowRoof-.51,lowRoof,.20);
  // 有窗主体。最下排廊板下面仍有独立可走的高二至高三换层路线。
  const core=[eastEnd(50.19,-7.92),eastEnd(54.29,-7.92),eastEnd(54.29,-.44)];
  for(let f=0;f<=C.floors;f++){
    const y=C.base+f*C.floorH,top=f===C.floors;
    const path=f<2?[F[0],F[1],F[2],...core,R[3],R[2],R[1],R[0]]:outline;
    plate(top?'竞赛楼折角平屋面':'竞赛楼分层楼板',path,y,C.slab,top?campusRoofFinish('pale'):white);
    for(let j=0;j<2;j++){
      const a=F[j],b=F[j+1];
      if(top){
        edge('竞赛楼屋檐下挂梁',a,b,y-.67,y,.214);
        border('竞赛楼前檐',a,b,y,true);
      }else{
        band(a,b,y);
        joists(j,y+C.floorH,j?2:4);
      }
    }
    if(top)break;
    edge('竞赛楼高二端廊侧封边',F[0],C.cross(0,0,C.gallery[1]),y,y+3.36,.162);
    // 画面只确认靠高三端的延伸轮廓和山侧横向分带。原有末端小室以外只留采光过渡区。
    for(let j=f===2?2:1;j<=2;j++){
      const a=R[j],b=R[j+1];
      edge('竞赛楼山侧窗槛',a,b,y,y+.96,.164);
      edge('竞赛楼山侧上梁',a,b,y+2.65,y+3.36,.164);
      edge('竞赛楼山侧深色窗带',a,b,y+.96,y+2.65,.04,shade);
      const n=Math.ceil(a.distanceTo(b)/1.43);
      for(let k=0;k<=n;k++)postAt('竞赛楼山侧窗梃',lerp(a,b,k/n),y+.94,y+2.67,.092,trim);
    }
    const v=f<2?core[2]:F[3];
    edge('竞赛楼高三端山墙',v,R[3],y,y+3.36,.18);
    edge('竞赛楼高三接缝墙',F[2],f<2?core[0]:F[3],y,y+3.36,.16);
    if(f<2){
      edge('竞赛楼贴原过渡块前墙',core[0],core[1],y,y+3.36,.128);
      edge('竞赛楼贴原过渡块侧墙',core[1],core[2],y,y+3.36,.128);
    }
  }
  for(const [a,b] of [[F[3],R[3]],[R[3],R[2]],[R[2],R[1]],[R[1],R[0]],[R[0],F[0]]])
    border('竞赛楼背坡',a,b,roof,true);
  // 屋面近似为水平，不添未获证实的楼梯间。直边分仓线止在女儿墙内侧。
  for(const [j,n] of [[0,4],[1,2],[2,2]])for(let k=1;k<n;k++)
    edge('竞赛楼天面分仓缝',C.cross(j,k/n,.015),C.cross(j,k/n,.985),roof,roof+.008,.038,gray);
  for(const p of [F[0],F[2]])postAt('竞赛楼凹廊端部细柱',p,C.base-.17,roof,.206);
  for(let j=0;j<3;j++){
    const n=[4,2,2][j];
    for(let i=0;i<n;i++){
      const t=i/n,p=C.cross(j,t,.978);
      postAt('竞赛楼山侧架空柱',p,0,C.base-C.slab,.37);
      if(j<2){
        const q=C.cross(j,t,.008);
        postAt('竞赛楼外沿架空白柱',q,0,C.base-.54,.284);
        edge('竞赛楼架空层托梁',q,p,C.base-.50,C.base-C.slab,.29);
      }
    }
  }
  postAt('竞赛楼山侧端柱',C.cross(2,1,.978),0,C.base-C.slab,.37);
  // 卫星图 (265,294) 到 (301,273) 的白边斜接高三。2 号片 30.20 和 51.30 秒
  // 可见下部两排洞口及上部透空收边。沿用高三的结构层线，梁厚和遮挡区构造为推估。
  const frameStart=F[1],wallX=38.30;
  const wallZ=x=>-9-6.8*Math.pow(Math.sin(Math.PI*(x+4)/54),1.35);
  const frameEnd=eastEnd(wallX,wallZ(wallX)-.11);
  const frame=Array.from({length:4},(_,i)=>lerp(frameStart,frameEnd,i/3));
  const ties=frame.map((p,i)=>i===0?F[2]:eastEnd(wallX+(3-i)*3.90,wallZ(wallX+(3-i)*3.90)));
  const sRoof=SENIOR_SCHOOL.height,sBase=sRoof-5*SENIOR_SCHOOL.floorH,top=sRoof+2.235;
  const topBeam=sRoof+.53,frameYaw=Math.atan2(frameEnd.x-frameStart.x,frameEnd.z-frameStart.z);
  group.userData.competition.frame=frame.map(p=>[p.x,p.z]);
  frame.forEach((p,i)=>{
    if(i<3)postAt('竞赛楼接缝架空柱',p,0,sBase-.12,.33);
    const high=i===3?sRoof+.86:top;
    const m=campusBox(group,'高三弧墙端部格栅竖框',p.x,(high+sBase)/2,p.z,.44,high-sBase,.46,white);
    m.rotation.y=frameYaw;
    if(i<3){
      edge('端部透空回梁',p,ties[i],i===1?top-.35:topBeam,top,.33);
      postAt('端头天面透空柱',ties[i],sRoof,top,.36);
    }
  });
  // 只做画面可辨的框、梁和斜边。上部留空，不延伸教室、不建立假楼梯。
  for(let j=0;j<3;j++){
    const a=frame[j],b=frame[j+1];
    for(let k=0;k<3;k++){
      const y=sBase+k*SENIOR_SCHOOL.floorH;
      edge('走廊端头灰白横梁',a,b,y-.36,y,.44);
      edge('走廊端头白栏板',a,b,y,k===2?C.base+2*C.floorH+.67:y+1.02,.24);
      if(k<2)edge('端框内侧挑檐',a,b,y-.24,y,.93,paint);
    }
    edge('竞赛楼接缝透空层横梁',a,b,roof-.39,roof+.51,.29);
    if(j===0)edge('端框中竖板',lerp(a,b,.65),lerp(a,b,1.34),roof-.75,roof+2.85,.40);
    if(j===2){
      edge('竞赛楼接高三端梁',a,b,roof+.51,sRoof+.86,.32);
    }else edge('端头透空白檐梁',a,b,topBeam,top,.39);
  }
  for(let j=0;j<3;j++){
    for(const y of [sBase+2*SENIOR_SCHOOL.floorH,roof])
      edge('端框侧向拉梁',frame[j],ties[j],y-.36,y+.08,.31);
  }
  // 换层口只改与斜板搭接的上平台边线。保留原入口、下口、10 级踏步及两侧扶手的坐标。
  const a=C.points[B-1],b=C.points[B],axis=b.clone().sub(a),len=axis.length(),endY=SENIOR_ENTRY.landingY;
  axis.normalize();
  const yaw=Math.atan2(axis.x,axis.z),side=normals[B-1];
  const edgeOfWalk=(x,u=0)=>a.clone().addScaledVector(side,x).addScaledVector(axis,u);
  const offset=C.route[2].clone().sub(a).divideScalar(C.walkwayOffset);
  const banks=[[LF[1],a.clone().addScaledVector(offset,-3.655),edgeOfWalk(-3.655,.12)],
    [C.cross(-1,1,C.gallery[0]),a.clone().addScaledVector(offset,-.865),edgeOfWalk(-.865,.12)]];
  banks.forEach(bank=>{
    edge('竞赛楼通行层承边梁',bank[0],bank[1],C.firstFloor-.47,C.firstFloor-.14,.244,gray);
    for(let j=0;j<2;j++){
      const p=bank[j],q=bank[j+1];
      edge('竞赛楼通行层实栏板',p,q,C.firstFloor-.21,C.firstFloor+.91,.154);
      edge('竞赛楼通行层扶手',p,q,C.firstFloor+.91,C.firstFloor+1.035,.176,metal);
    }
    for(const t of [.2,.4,.6,.8,1])
      postAt('竞赛楼通行层桥下柱',lerp(bank[0],bank[1],t),0,C.firstFloor-.22,.32,gray);
  });
  plate('竞赛楼通行层折角平台',[...banks[0],...banks[1].slice().reverse()],C.firstFloor,.24,gray);
  function along(name,u0,u1,x,w,y0,y1,m){
    const p=a.clone().addScaledVector(axis,(u0+u1)/2).addScaledVector(side,x);
    const part=campusBox(group,name,p.x,(y0+y1)/2,p.z,w,y1-y0,u1-u0,m);
    part.rotation.y=yaw;return part;
  }
  const head=3.9,run=.315,tail=head+run*C.entrySteps;
  along('连楼下行梯上平台',.12,head,-2.26,2.87,0,C.firstFloor,gray);
  along('高三连楼东端下平台',tail,len+.16,-2.26,2.87,0,endY,gray);
  const post=(u,h,dx)=>a.clone().addScaledVector(axis,u).addScaledVector(side,dx).setY(h).toArray();
  schoolStairs.flight(group,{id:'link',floor:1,space:'world',name:'折线连楼换层踏步',
    start:post(tail,endY,-2.26),end:post(head,C.firstFloor,-2.26),width:2.87,
    count:C.entrySteps,solidBase:0,outer:[-1,1]});
  for(const x of [-3.655,-.865]){
    schoolStairs.rail(group,'连楼换层上平台',post(.12,C.firstFloor,x),post(head,C.firstFloor,x));
    schoolStairs.rail(group,'连楼换层下平台',post(tail,endY,x),post(len,endY,x));
    for(const [u,y,d] of [[head,C.firstFloor,-1],[tail,endY,1]]){
      along('连楼换层梯挡板平收',Math.min(u,u+.32*d),Math.max(u,u+.32*d),x,.116,y-.024,y+.232,white);
      campusBeam(group,'连楼换层斜扶手落头',post(u,y+1.016+(C.firstFloor-endY)/C.entrySteps/2,x),
        post(u+.32*d,y+1.035,x),.059,schoolStairs.cap).userData.noSupport=true;
    }
  }
  for(let i=0;i<C.route.length;i++)C.route[i].y=i<B?C.firstFloor:endY;
  group.userData.walkway=C.route.map(p=>p.toArray());
  const inset=new THREE.MeshLambertMaterial({color:0x62757b});
  for(const [i,label] of [[0,'高二'],[B,'高三']]){
    const p=C.route[i],dir=normals[i===0?0:B-1];
    const angle=Math.atan2(-dir.z,dir.x);
    for(const s of [-1,1]){
      const m=campusBox(group,'连接楼'+label+'端入口门框',p.x+dir.x*s*1.01,p.y+1.25,p.z+dir.z*s*1.01,.12,2.5,.19,white);
      m.rotation.y=angle;
    }
    const lintel=campusBox(group,'连接楼'+label+'端入口',p.x,p.y+2.56,p.z,2.15,.18,.21,inset);
    lintel.rotation.y=angle;
  }
  batchStaticBoxes(group);
}
