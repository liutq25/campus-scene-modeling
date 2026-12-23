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
