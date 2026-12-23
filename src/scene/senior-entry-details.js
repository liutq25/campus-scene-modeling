/* 高三楼实拍入口：灰色花岗岩弧阶、红色井字藻井雨棚、外圈白挑檐、红柱和红白折面窗厅。 */
const _seniorFacadeCache=new Map();
function drawSeniorWindowCell(g,x,wy,ww,wh,row,col,floors){
  g.fillStyle='#b2b8b3';g.fillRect(x-3,wy-3,ww+6,wh+6);
  const wg=g.createLinearGradient(0,wy,0,wy+wh);
  wg.addColorStop(0,['#2a3a3d','#233235','#314244'][(row+col)%3]);
  wg.addColorStop(0.55,'#192528');
  wg.addColorStop(1,'#2d3d3f');
  g.fillStyle=wg;g.fillRect(x,wy,ww,wh);
  if((row*3+col)%2===0){g.fillStyle='rgba(205,210,202,0.46)';g.fillRect(x+3,wy+wh*.24,ww*.28,wh*.74);}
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
// 对照 2.jpg、03 航拍与 32 正门全景校准高三主楼正立面窗列：
// 弧形红白窗厅右侧（西翼 -40.5..-23.25）为 3 列教室窗；左侧（东翼 -12.75..50.0）为 9 列教室窗 + 最左端田字格凹廊端跨。
function seniorFrontWallFacade(floors) {
  const S=SENIOR_SCHOOL,pts=SENIOR_FRONT_WALL.points;
  const cum=[0];let total=0;
  for(let i=1;i<pts.length;i++){total+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);cum.push(total);}
  function uAtX(targetX){
    for(let i=1;i<pts.length;i++)if(pts[i][0]>=targetX){
      const t=(targetX-pts[i-1][0])/(pts[i][0]-pts[i-1][0]||1);
      return (cum[i-1]+t*(cum[i]-cum[i-1]))/total;
    }
    return 1;
  }
  // Canvas y=0 corresponds to UV v=1 (top floor), y=h corresponds to v=0 (2F above colonnade)
  // And UV u=0 corresponds to westX (-40.5, right side when facing front), u=1 corresponds to eastX (50.0, left side when facing front)
  const uWestEnd=uAtX(-23.4),uEastStart=uAtX(-12.6),uEastFeature=uAtX(40.8);
  return makeTex(2048,1536,(g,w,h)=>{
    g.fillStyle='#e6e8e3';g.fillRect(0,0,w,h);
    speckle(g,w,h,2600,0.03,false);
    for(let row=0;row<floors;row++){
      const fh=h/floors,y=row*fh;
      g.fillStyle='#b8beb9';g.fillRect(0,y+fh-3,w,3);
      g.fillStyle='rgba(40,48,46,0.10)';g.fillRect(0,y,w,8);
      // 1) West wing (-40.5 .. -23.4): 3 classroom window columns
      const westW=uWestEnd*w;
      for(let c=0;c<3;c++){
        const cw=westW/3,wx=c*cw+cw*.14,ww=cw*.72;
        drawSeniorWindowCell(g,wx,y+fh*.20,ww,fh*.58,row,c,floors);
      }
      // 2) East wing regular classrooms (-12.6 .. 40.8): 9 classroom window columns
      const eastX0=uEastStart*w,eastW=(uEastFeature-uEastStart)*w;
      for(let c=0;c<9;c++){
        const cw=eastW/9,wx=eastX0+c*cw+cw*.14,ww=cw*.72;
        drawSeniorWindowCell(g,wx,y+fh*.20,ww,fh*.58,row,c+4,floors);
      }
      // 3) Far-east end bay (40.8 .. 50.0, far-left in 2.jpg & 03-reference.jpg):
      // Upper 2 floors feature the 2-column recessed loggia with white cross-frame; lower floors have 1 stairwell window column
      const fx0=uEastFeature*w,fw=w-fx0;
      if(row<=1){
        const rx=fx0+fw*.14,rw=fw*.72,ry=y+fh*.16,rh=fh*.68;
        g.fillStyle='#243134';g.fillRect(rx,ry,rw,rh);
        g.fillStyle='#e6e8e3';
        g.fillRect(rx+rw*.44,ry,rw*.12,rh);
        if(row===0)g.fillRect(rx+rw*.24,ry+rh*.55,rw*.52,fh*.90);
        g.strokeStyle='#cfd4ce';g.lineWidth=2.5;g.strokeRect(rx,ry,rw,rh);
      }else{
        drawSeniorWindowCell(g,fx0+fw*.16,y+fh*.22,fw*.44,fh*.54,row,13,floors);
      }
    }
  });
}

function buildSeniorPhotoEntrance(group,white,gray) {
  const E=SENIOR_ENTRY,S=SENIOR_SCHOOL,tx=E.centerX,tz=-9.3,radius=5.25,towerH=S.height+.8;
  const crimson=new THREE.MeshLambertMaterial({color:0xb81834,emissive:0x24060a,emissiveIntensity:.35});
  const graniteTex=makeTex(512,512,(g,w,h)=>{
    g.fillStyle='#cfd4cf';g.fillRect(0,0,w,h);
    speckle(g,w,h,8500,0.10,false);speckle(g,w,h,6000,0.08,true);
    g.strokeStyle='rgba(105,112,108,0.28)';g.lineWidth=1.4;
    for(let x=0;x<=w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
    for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  },[6,6]);
  const stone=new THREE.MeshLambertMaterial({map:graniteTex,color:0xe8ece7});
  stone.userData.campusSurfaceHint='concrete';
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
      const base=5.05+(f-1)*(towerH-5.05)/6;
      face('弧形窗厅红色竖纹栏板',base+.68,1.20,redPanels);
      face('弧形窗厅白色防护窗',base+2.37,2.14,windows);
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
        const label=face('高中部金色立面字·'+character,base+.68,1.18,new THREE.MeshLambertMaterial({map:texture}),.055,width);
        label.userData.photoText=character;
      }
    }
  }
  points.forEach(([x,z],i)=>{
    const pier=campusBox(bay,'弧形窗厅通高白色立柱',x,(towerH+5.05)/2,z,.30,towerH-5.05,.32,white);pier.rotation.y=-angles[i];
  });
  const capGeo=new THREE.ExtrudeGeometry(profile,{depth:.26,bevelEnabled:false});capGeo.rotateX(-Math.PI/2);
  const cap=new THREE.Mesh(capGeo,white);cap.position.y=towerH;cap.name='高三楼弧形窗厅白色顶盖';bay.add(cap);
  campusBox(bay,'弧形梯厅后侧小机房',tx,S.height+1.2,-5.9,5.5,2.4,3.6,white);
  const plaqueTex=makeTex(512,176,(g,w,h)=>{
    g.fillStyle='#0e5dad';g.fillRect(0,0,w,h);
    g.strokeStyle='#f2f5eb';g.lineWidth=9;g.strokeRect(9,9,w-18,h-18);
    g.font='bold 82px "Microsoft YaHei", sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#ffffff';g.fillText('高三教学楼',w/2,h/2+2);
  });
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(2.38,.78),new THREE.MeshLambertMaterial({map:plaqueTex}));
  plaque.position.set(tx,5.05+(towerH-5.05)/6+.68,tz-radius*Math.cos(Math.PI/12)-.085);plaque.rotation.y=Math.PI;plaque.name='高三教学楼蓝色门牌';plaque.userData.photoText='高三教学楼';bay.add(plaque);
  batchStaticBoxes(bay);

  // 照片 32 两侧清晰可见：主楼首层柱廊向外挑出浅灰白圆弧混凝土挑檐，在中央红色藻井雨棚两侧衔接而不遮挡红色彩绘顶棚
  for(const [a0,a1,xInner,xOuter] of [[0,0.29*Math.PI,tx+8.6,tx+14.6],[0.71*Math.PI,Math.PI,tx-14.6,tx-8.6]]){
    const wingRing=new THREE.Shape();
    wingRing.absellipse(tx,14.8,14.6,4.35,a0,a1,false,0);
    wingRing.lineTo(a0===0?xInner:xOuter,9.0);
    wingRing.lineTo(a0===0?xOuter:xInner,9.0);
    wingRing.closePath();
    const wingGeo=new THREE.ExtrudeGeometry(wingRing,{depth:.34,bevelEnabled:false,curveSegments:24});wingGeo.rotateX(-Math.PI/2);
    const wingEave=new THREE.Mesh(wingGeo,white);wingEave.position.y=4.86;wingEave.name='高三正门外圈浅灰圆弧挑檐';group.add(wingEave);
  }
  for(const sx of [-12.6,12.6]){
    const outerCol=campusBox(group,'外圈圆弧挑檐承托方柱',tx+sx,(4.86+E.landingY)/2,-15.8,.44,4.86-E.landingY,.44,paleMetal);
    outerCol.userData.noDoorCut=true;
  }

  // Broad shallow canopy, with a crimson curved signboard on its outer edge and 3D coffered red beams underneath.
  const canopyShape=new THREE.Shape();canopyShape.absellipse(tx,17.1,10.8,2.75,0,Math.PI*2,false,0);
  const canopyGeo=new THREE.ExtrudeGeometry(canopyShape,{depth:.28,bevelEnabled:false,curveSegments:48});canopyGeo.rotateX(-Math.PI/2);
  const canopy=new THREE.Mesh(canopyGeo,gray);canopy.position.y=5.05;canopy.name='高三楼红色弧形入口雨棚';group.add(canopy);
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
    const a=Math.PI-Math.PI*i/64,x=tx+10.85*Math.cos(a),z=-17.1-2.80*Math.sin(a);
    positions.push(x,5.0,z,x,6.45,z);uvs.push(1-i/64,0,1-i/64,1);
    if(i<64){const j=i*2;indices.push(j,j+1,j+2,j+2,j+1,j+3);}
  }
  const fasciaGeo=new THREE.BufferGeometry();fasciaGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));fasciaGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));fasciaGeo.setIndex(indices);fasciaGeo.computeVertexNormals();
  const fascia=new THREE.Mesh(fasciaGeo,new THREE.MeshLambertMaterial({map:canopyTex,side:THREE.DoubleSide}));fascia.name='高三楼入口红底金字弧形匾额';fascia.userData.photoText=slogan;group.add(fascia);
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
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-tx+10.8)/21.6,(-p.getZ(i)-14.35)/5.5);
  const ceiling=new THREE.Mesh(ceilingGeo,new THREE.MeshLambertMaterial({map:ceilingTex,side:THREE.DoubleSide,emissive:0x381214,emissiveIntensity:.52}));ceiling.position.y=5.02;ceiling.name='入口雨棚红梁浅色彩绘顶棚';group.add(ceiling);
  // 3D projecting crimson coffer ribs + central LED batten light (photo 33)
  for(const bx of [tx-4.35,tx-1.45,tx+1.45,tx+4.35]){
    const rib=campusBox(group,'雨棚檐下纵向红漆梁',bx,4.91,-17.2,.18,.20,4.8,crimson);rib.userData.noDoorCut=true;
  }
  for(const bz of [-15.8,-18.4]){
    const rib=campusBox(group,'雨棚檐下横向红漆梁',tx,4.91,bz,16.8,.20,.18,crimson);rib.userData.noDoorCut=true;
  }
  const ledTube=campusBox(group,'雨棚藻井中央LED吸顶灯管',tx,4.85,-17.3,1.35,.055,.12,new THREE.MeshBasicMaterial({color:0xfaf8ee}));
  ledTube.userData.noDoorCut=true;

  // Looking toward +Z, +X is screen-LEFT (砺志成才) and -X is screen-RIGHT (立德树人) in photos 32 & 33.
  for(const x of [tx-4.35,tx+4.35]){
    const column=new THREE.Mesh(new THREE.CylinderGeometry(.40,.42,5.05-E.landingY,20),crimson);
    column.position.set(x,(5.05+E.landingY)/2,-18);column.name='高三楼入口红色圆柱';column.userData.entrySupport={baseY:E.landingY,roofY:5.05};group.add(column);
    // Dark lacquered capital ring at top of red pillar (photos 32 & 33)
    const capRing=new THREE.Mesh(new THREE.CylinderGeometry(.50,.43,.24,20),baseStone);
    capRing.position.set(x,4.90,-18);capRing.name='入口红柱深色柱头';group.add(capRing);
    const couplet=x>tx?'砺志成才':'立德树人';
    const coupletTex=makeTex(256,1024,(g,w,h)=>{
      g.fillStyle='#b21833';g.fillRect(0,0,w,h);
      g.strokeStyle='rgba(242,210,118,0.60)';g.lineWidth=4;g.strokeRect(14,18,w-28,h-36);
      g.fillStyle='#f6e088';g.font='bold 182px KaiTi, "Microsoft YaHei", serif';g.textAlign='center';g.textBaseline='middle';
      Array.from(couplet).forEach((char,i)=>g.fillText(char,w/2,h*(.16+i*.21)));
      for(let k=0;k<6;k++){g.fillStyle='rgba(242,202,98,0.48)';g.beginPath();g.arc(40+k*36,h-48+(k%2)*10,16,0,Math.PI*2);g.fill();}
    });
    const coupletPanel=new THREE.Mesh(new THREE.PlaneGeometry(.56,2.32),new THREE.MeshLambertMaterial({map:coupletTex,emissive:0x28080c,emissiveIntensity:.35}));
    coupletPanel.rotation.y=Math.PI;coupletPanel.position.set(x,3.58,-18.43);coupletPanel.name='入口红柱金字·'+couplet;group.add(coupletPanel);
    for(const [y,h,r] of [[.10,.20,.56],[.25,.11,.50],[.35,.09,.45]]){
      const foot=new THREE.Mesh(new THREE.CylinderGeometry(r,r+.02,h,20),baseStone);foot.position.set(x,E.landingY+y,-18);foot.name='入口红柱深色叠层柱础';group.add(foot);
    }
  }
  // Notice boards, palace lanterns, and right-side "守正" plaque stand (photo 33).
  const noticeTex=makeTex(640,320,(g,w,h)=>{
    g.fillStyle='#9e1c28';g.fillRect(0,0,w,h);g.strokeStyle='#cbb07a';g.lineWidth=10;g.strokeRect(7,7,w-14,h-14);
    g.fillStyle='#ecd292';g.font='bold 30px "Microsoft YaHei"';g.textAlign='center';g.fillText('潮阳实验学校高中部宣传栏',w/2,44);
    g.fillStyle='#dfa982';for(let row=0;row<10;row++){g.fillRect(35,74+row*20,250-(row%3)*24,3);g.fillRect(340,74+row*20,265-(row%4)*18,3);}
  });
  const noticeMat=new THREE.MeshLambertMaterial({map:noticeTex});
  const gold=new THREE.MeshLambertMaterial({color:0xdab248});
  const lanternTex=makeTex(256,128,(g,w,h)=>{
    g.fillStyle='#c4192d';g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(242,208,104,0.65)';g.lineWidth=3;
    for(let x=0;x<w;x+=24){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
  });
  const lanternMat=new THREE.MeshLambertMaterial({map:lanternTex,emissive:0x2c070a,emissiveIntensity:.38});
  for(const side of [-1,1]){
    const x=tx+side*7.3;
    const frame=campusBox(group,'入口侧边公告栏边框',x,E.landingY+1.1,-13.25,4.7,1.75,.20,paleMetal);frame.userData.noDoorCut=true;
    const board=new THREE.Mesh(new THREE.PlaneGeometry(4.45,1.52),noticeMat);board.position.set(x,E.landingY+1.1,-13.36);board.rotation.y=Math.PI;board.name='入口红色公告栏';board.userData.noDoorCut=true;group.add(board);
    for(const dx of [-1.7,1.7]){const leg=campusBox(group,'公告栏落地支脚',x+dx,E.landingY+.30,-13.25,.08,.6,.12,paleMetal);leg.userData.noDoorCut=true;}
    const lx=tx+side*2.85;
    const lantern=new THREE.Mesh(new THREE.SphereGeometry(.54,20,14),lanternMat);lantern.scale.set(1.12,.68,1.12);lantern.position.set(lx,4.42,-18.35);lantern.name='入口檐下红灯笼';group.add(lantern);
    for(const y of [4.05,4.79]){const cap=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.08,12),gold);cap.position.set(lx,y,-18.35);group.add(cap);}
    campusBox(group,'红灯笼金色垂穗',lx,3.85,-18.35,.065,.34,.065,gold);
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
  for(const [ax,ay,az] of [[tx-13,7.7,-9.30],[tx-13,14.9,-9.30],[tx+7.4,8.05,-9.35],[tx+13,14.9,-9.30]]){
    campusBox(group,'高三楼立面空调外机',ax,ay,az,1.18,.76,.48,white);
    const fanTex=makeTex(128,128,(g,w,h)=>{g.fillStyle='#d2d6ce';g.fillRect(0,0,w,h);g.fillStyle='#3d4642';g.beginPath();g.arc(w/2,h/2,48,0,Math.PI*2);g.fill();g.strokeStyle='#9ea69e';g.lineWidth=2;for(let r=12;r<=46;r+=7){g.beginPath();g.arc(w/2,h/2,r,0,Math.PI*2);g.stroke();}});
    const fan=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshLambertMaterial({map:fanTex}));fan.position.set(ax-.18,ay,az-.245);fan.rotation.y=Math.PI;fan.name='空调外机风扇格栅';group.add(fan);
    campusBeam(group,'空调黑色冷媒弯管',[ax+.62,ay-.18,az-.16],[ax+.92,ay+.22,az-.04],.035,hoseMat);
  }
  const planting=new THREE.Group();planting.name='高三楼正门两侧绿化池';group.add(planting);
  const green=new THREE.MeshLambertMaterial({color:0x365b2b,flatShading:true}),trunkMat=new THREE.MeshLambertMaterial({color:0x5e4d3b});
  // 天井右梯顶口与花池之间需要留步行带，西花池外缘沿弧阶收回。
  for(const x of [tx-13.64,tx+17.7]){
    campusBox(planting,'入口侧边白色花池',x,.96,-15.3,2.4,1.77,7,white);
    campusBox(planting,'入口侧边绿地',x,1.89,-15.3,2.2,.15,6.8,green);
    for(const dx of [-1.15,1.15])campusBox(planting,'花池浅色压顶',x+dx,1.98,-15.3,.16,.16,7.1,white);
    for(const z of [-17.3,-13.3]){
      const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),green);shrub.scale.set(.95,.55,1.2);shrub.position.set(x,2.35,z);shrub.name='正门两侧修剪绿篱';planting.add(shrub);
    }
    // Tiered cloud-pruned podocarpus landscape tree (造型罗汉松, visible on far left of photo 32)
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.11,.17,2.4,7),trunkMat);trunk.position.set(x,3.05,-16.1);trunk.name='正门圆冠树树干';planting.add(trunk);
    for(const [dx,dy,dz,sx,sy] of [[0,2.75,-16.1,1.35,.38],[-.35,3.35,-15.9,1.15,.34],[.30,3.85,-16.2,1.05,.32],[0,4.35,-16.0,.88,.30]]){
      const pad=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),green);
      pad.scale.set(sx,sy,sx*.92);pad.position.set(x+dx,dy,dz);pad.name='正门圆冠绿树';planting.add(pad);
    }
  }
  batchStaticBoxes(planting);
  return {stone};
}
