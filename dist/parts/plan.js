'use strict';

// ---------- src/ui/plan-tools.js ----------
/* 对照时取当前场景的真实几何投影。浏览校园不需要读取视频或卫星图。 */
function captureCampusPlan(pixelsPerMetre=5,whole=false,tiled=campusTouchDevice) {
  // 历史截面输出保留原坐标范围。交互地图向西延伸到校门外沿，原有配准坐标不变。
  const bounds=whole?{x:-292,z:-218,width:450,depth:449}:{x:-170,z:-218,width:328,depth:449};
  const {x,z,width,depth}=bounds;
  const cam=new THREE.OrthographicCamera(x,x+width,-z,-z-depth,.1,1100);
  cam.position.set(0,305,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
  const canvas=document.createElement('canvas'),vis=[];
  canvas.width=Math.round(width*pixelsPerMetre);canvas.height=Math.round(depth*pixelsPerMetre);
  const ratio=renderer.getPixelRatio(),size=renderer.getSize(new THREE.Vector2());
  const batches=scene.getObjectByName('静态场景分区渲染批次');
  const fog=scene.fog,people=scene.getObjectByName('校园活动人群'),hadPeople=people.visible;
  try{
    for(const o of batches.children){vis.push(o.visible);o.visible=true;}
    scene.fog=null;people.visible=false;
    // 触屏模式按像素格覆盖四块正交视口，分辨率仍为每米五像素。最后一块裁掉不足整块的余边。
    const parts=whole&&tiled?2:1,ctx=canvas.getContext('2d');
    const w=Math.ceil(canvas.width/parts),h=Math.ceil(canvas.height/parts);
    renderer.setPixelRatio(1);renderer.setSize(w,h,false);
    for(let v=0;v<canvas.height;v+=h)for(let u=0;u<canvas.width;u+=w){
      if(parts>1)cam.setViewOffset(canvas.width,canvas.height,u,v,w,h);
      renderer.render(scene,cam);
      ctx.drawImage(renderer.domElement,u,v);
    }
    return {bounds,canvas};
  }finally{
    batches.children.forEach((o,i)=>o.visible=vis[i]);people.visible=hadPeople;scene.fog=fog;
    // 先恢复原视口再恢复像素倍率，避免把整张底图再按高倍率分配一遍。
    renderer.setSize(size.x,size.y);renderer.setPixelRatio(ratio);
    dirty=true;
  }
}

// 地图的画布、手势状态和解码器仅在首次使用时建立。
function createCampusPlanPanel({byId,closeFilm,setMenu,sceneOnly}){
  const review=byId('planReview'),canvas=byId('planCanvas'),mix=byId('satMix');
  // 独立解码首帧，切换叠图不能改变旁边视频对照的播放位置。
  const flight=document.createElement('video');
  flight.playsInline=true;flight.muted=true;flight.preload='none';
  const layers={
    // 这两张新图中高三楼在下方。旧版像素坐标仍保留给历史标定和三维控制点。
    // 按原底图地面基准做相似变换，两个方位向量的模相同。只在打开叠图时读文件。
    sat:{source:new Image(),file:'卫星俯视图.png?rev=6eebe6af',label:'卫星图 1',
      raster:{width:716,height:1154,center:[300.342873,602.479184],
        axisX:[2.610902,-.628014],axisZ:[.628014,2.610902]}},
    sat2:{source:new Image(),file:'卫星俯视图2.png?rev=db5e169d',label:'卫星图 2',
      raster:{width:988,height:1592,center:[415.439863,831.934055],
        axisX:[3.605158,-.865856],axisZ:[.865856,3.605158]}},
    video:{source:flight,raster:CAMPUS_PLAN.frame0,label:'航拍图'}
  };
  let layer=layers.sat,model=null,cx=0,cz=0,zoom=1,pan=null,points=[],hover=null;
  function selectLayer(key){
    if(sceneOnly)return;
    layer=layers[key];
    const {source,raster}=layer,video=source===flight;
    byId('fullSat').textContent=layer.label;
    byId('layerSat').setAttribute('aria-pressed',String(key==='sat'));
    byId('layerSat2').setAttribute('aria-pressed',String(key==='sat2'));
    byId('layerFlight').setAttribute('aria-pressed',String(video));
    byId('planFoot').textContent=video?'首帧按主场 13 个点配准。画面边缘与屋顶有视差，未覆盖处保留模型。测距为估计值。':'拖动平移，滚轮缩放。按操场地面配准，屋顶有视差。模型距离为估计值。';
    if(!source.getAttribute('src')){
      const entry=layer;
      const loaded=()=>{
        const w=video?source.videoWidth:source.naturalWidth,h=video?source.videoHeight:source.naturalHeight;
        if(w!==raster.width||h!==raster.height)entry.error='底图尺寸不符';
        else entry.ready=true;
        redraw();
      };
      source.onerror=()=>{entry.error='找不到底图';redraw();};
      if(video){
        source.onloadeddata=loaded;source.preload='auto';source.src='vedio/1.mp4';source.load();
      }else{source.onload=loaded;source.src=entry.file;}
    }
    redraw();
  }
  byId('layerSat').onclick=()=>selectLayer('sat');
  byId('layerSat2').onclick=()=>selectLayer('sat2');
  byId('layerFlight').onclick=()=>selectLayer('video');
  const A=PRIMARY_APPROACH;
  const controls={
    '体育馆':A.world(0,-A.gym.depth/2),'小学校门':A.world(0,A.gate),
    '小学部':[PRIMARY_WELLS.cx,PRIMARY_WELLS.cz],
    '环池':A.world(0,A.pool),'图书馆':[-212,-91],'条纹球场':A.smallPitch.point(0,0),
    '夹层球场':PRIMARY_COURT.point(0,0),
    '高一楼': [23,-147],'前平台':[46,-112],'风雨操场':[-74,-29],
    '沿街白楼':[-42,-143],'东白楼':[115,-172],
    '小运动场':[-124,0],'主席台':[52,0],'高二楼':[85,38],
    '内湖':[79,57],'天井':[-41,105],'校史馆':[24,108],
    '高三楼':[-9,125],'后综合楼':[0,191],'教学内院':[8,143]
  };
  const ratio=()=>Math.min(canvas.clientWidth/model.bounds.width,canvas.clientHeight/model.bounds.depth)*zoom;
  function clampCentre(){
    const b=model.bounds;
    cx=THREE.MathUtils.clamp(cx,b.x,b.x+b.width);
    cz=THREE.MathUtils.clamp(cz,b.z,b.z+b.depth);
  }
  const pointOf=e=>{
    const rect=canvas.getBoundingClientRect(),s=ratio();
    return [cx+(e.clientX-rect.x-rect.width/2)/s,cz+(e.clientY-rect.y-rect.height/2)/s];
  };
  function redraw(){
    if(!review.open||!model)return;
    clampCentre();
    const w=canvas.clientWidth,h=canvas.clientHeight,k=Math.min(devicePixelRatio||1,2);
    if(!w||!h)return;
    canvas.width=Math.round(w*k);canvas.height=Math.round(h*k);
    const g=canvas.getContext('2d'),s=ratio(),ox=w*.5-s*cx,oy=h*.5-s*cz;
    const xScreen=x=>ox+x*s,zScreen=z=>oy+z*s;
    g.scale(k,k);g.save();g.translate(ox,oy);g.scale(s,s);
    const b=model.bounds;g.drawImage(model.canvas,b.x,b.z,b.width,b.depth);
    const opacity=Number(mix.value)/100;
    byId('opacityNote').textContent=layer.error||(layer.ready?Math.round(opacity*100)+'%':'载入中');
    if(layer.ready){
      const {raster,source}=layer;
      const [a,l]=raster.axisX,[c,d]=raster.axisZ,det=a*d-l*c;
      g.save();g.globalAlpha=opacity;
      g.transform(d/det,-l/det,-c/det,a/det,0,0);
      g.drawImage(source,-raster.center[0],-raster.center[1]);
      g.restore();
    }
    if(byId('planGrid').checked){
      g.lineWidth=1/s;
      for(let j=Math.ceil(Math.min(b.x,b.z)/10)*10;j<=Math.max(b.x+b.width,b.z+b.depth);j+=10){
        g.strokeStyle=j%50===0?'#ffe691aa':'#e8f4ff4f';g.beginPath();
        if(j>=b.z&&j<=b.z+b.depth){g.moveTo(b.x,j);g.lineTo(b.x+b.width,j);}
        if(j>=b.x&&j<=b.x+b.width){g.moveTo(j,b.z);g.lineTo(j,b.z+b.depth);}
        g.stroke();
      }
    }
    g.restore();
    g.textAlign='center';g.textBaseline='middle';g.font='600 12px Microsoft YaHei,sans-serif';
    function tag(x,y,label,primary=false){
      const len=g.measureText(label).width+16;
      g.fillStyle=primary?'#ffdc86':'#103139e6';
      g.beginPath();g.roundRect(x-len/2,y-11,len,22,6);g.fill();
      g.fillStyle=primary?'#283c36':'#f2faf4';g.fillText(label,x,y+.5);
    }
    if(byId('planLabels').checked){
      const occupied=[[w-34,34,29],[98,h-27,86]];
      // 优先显示三栋教学楼。小屏幕放不下次级地标时，放大后再显示。
      const priority=['高一楼','高二楼','高三楼','小学部','体育馆','小学校门'];
      const order=k=>priority.includes(k)?priority.indexOf(k):priority.length;
      for(const [key,[x,z]] of Object.entries(controls).sort(([a],[b])=>order(a)-order(b))){
        const label=key==='小学校门'&&s<.75?'校门':key;
        const u=xScreen(x),v=zScreen(z),r=g.measureText(label).width/2+8;
        if(u-r<1||v<12||u+r>w-1||v>h-12)continue;
        if(occupied.some(([a,b,c])=>Math.abs(u-a)<r+c+5&&Math.abs(v-b)<26))continue;
        occupied.push([u,v,r]);tag(u,v,label);
      }
    }
    const line=points.length===1&&hover?[points[0],hover]:points;
    if(line.length){
      const [[a,b],[c,d]=[a,b]]=line;
      g.beginPath();g.moveTo(xScreen(a),zScreen(b));g.lineTo(xScreen(c),zScreen(d));
      g.strokeStyle='#102025';g.lineWidth=4;g.stroke();g.strokeStyle='#ffdc86';g.lineWidth=2;g.stroke();
      for(const [x,z] of line){g.beginPath();g.arc(xScreen(x),zScreen(z),5,0,Math.PI*2);g.fillStyle='#ffdc86';g.fill();g.strokeStyle='#2c251e';g.stroke();}
      if(line.length===2){
        const label=Math.hypot(c-a,d-b).toFixed(1)+' 米';
        tag(xScreen((a+c)/2),zScreen((b+d)/2)-17,label,true);
        byId('measureValue').textContent=label;
      }else byId('measureValue').textContent='再选一个点';
    }else byId('measureValue').textContent='在图上选择两点';
    const step=[100,50,25,10,5,2,1].find(v=>v*s<164)||1;
    const ruler=byId('scaleBar');ruler.style.width=(step*s)+'px';ruler.textContent=step+' 米';
  }
  const reset=()=>{
    const b=model.bounds;
    cx=b.x+b.width/2;cz=b.z+b.depth/2;zoom=1;hover=null;redraw();
  };
  const primary=document.createElement('button');
  primary.type='button';primary.id='planPrimary';primary.textContent='小学部';
  primary.setAttribute('aria-label','定位小学部校门、体育馆与小场');
  byId('planReset').after(primary);
  review.querySelector('.planTools small').textContent='老校区 · 高中部和小学部';
  // 全校与分区共用世界坐标。切换时保留两个测距端点与底图透明度。
  primary.onclick=()=>{
    cx=-172;cz=-49;zoom=1;hover=null;
    const fit=Math.min(canvas.clientWidth/214,canvas.clientHeight/220);
    if(fit>0)zoom=THREE.MathUtils.clamp(fit/ratio(),1,9);
    redraw();
  };
  function openPlan(video=false){
    if(review.open)return;
    if(video)layer=layers.video;
    closeFilm();setMenu(false);
    if(!model)model=captureCampusPlan(5,true);
    selectLayer(layer===layers.video?'video':layer===layers.sat2?'sat2':'sat');
    review.showModal();reset();
  }
  function zoomBy(factor){
    zoom=Math.max(.85,Math.min(9,zoom*factor));redraw();
  }
  const fingers=new Map();
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    if(fingers.size>=2)return;
    canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size===2){pan=null;hover=null;return;}
    pan={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cz,dragged:false};
  };
  canvas.onpointermove=e=>{
    if(fingers.has(e.pointerId)){
      const before=twoFingerPose(fingers);
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const after=twoFingerPose(fingers);
      if(before&&after){
        const [x,z]=pointOf(before);
        zoom=THREE.MathUtils.clamp(zoom*after.distance/before.distance,.85,9);
        const [a,b]=pointOf(after);cx+=x-a;cz+=z-b;redraw();return;
      }
    }
    if(pan&&e.pointerId===pan.id){
      const dx=e.clientX-pan.x,dy=e.clientY-pan.y;
      if(Math.hypot(dx,dy)>3)pan.dragged=true;
      if(pan.dragged){cx=pan.cx-dx/ratio();cz=pan.cz-dy/ratio();}
    }else if(points.length===1)hover=pointOf(e);
    else return;
    redraw();
  };
  canvas.onpointerup=e=>{
    fingers.delete(e.pointerId);
    if(!pan||pan.id!==e.pointerId)return;
    if(!pan.dragged){if(points.length>1)points=[];points.push(pointOf(e));}
    pan=null;hover=null;redraw();
  };
  canvas.onpointercancel=e=>{fingers.delete(e.pointerId);pan=null;};
  canvas.addEventListener('lostpointercapture',e=>{fingers.delete(e.pointerId);if(pan?.id===e.pointerId)pan=null;});
  window.addEventListener('resize',()=>{fingers.clear();pan=null;hover=null;});
  review.addEventListener('close',()=>{
    fingers.clear();pan=null;hover=null;
    if(campusTouchDevice&&model&&!review.open){model.canvas.width=model.canvas.height=1;model=null;canvas.width=canvas.height=1;}
  });
  canvas.onpointerleave=()=>{hover=null;redraw();};
  canvas.onwheel=e=>{
    e.preventDefault();const before=pointOf(e);
    zoom=Math.max(.85,Math.min(9,zoom*Math.exp(-e.deltaY*.0014)));
    const after=pointOf(e);cx+=before[0]-after[0];cz+=before[1]-after[1];redraw();
  };
  byId('closePlan').onclick=()=>review.close();
  byId('fullModel').onclick=()=>{mix.value=0;redraw();};
  byId('fullSat').onclick=()=>{mix.value=100;redraw();};
  byId('planLess').onclick=()=>zoomBy(1/1.45);
  byId('planMore').onclick=()=>zoomBy(1.45);
  byId('planReset').onclick=reset;
  byId('clearMeasure').onclick=()=>{points=[];hover=null;redraw();};
  byId('planGrid').onchange=byId('planLabels').onchange=mix.oninput=redraw;
  review.onclose=()=>{dirty=true;pan=null;fingers.clear();};
  window.addEventListener('resize',redraw);
  return openPlan;
}
