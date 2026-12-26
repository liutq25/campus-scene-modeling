/* 所有定位都在教学楼局部坐标中。进入第一人称后仍用 1.62 米眼高和原行走碰撞。 */
function schoolStairViews(){
  const stops={},starts={};
  const east=(x,y,z)=>{const [u,v]=eastCourtPlanPoint(x,z);return new THREE.Vector3(u,y,v);};
  function add(id,label,space,o,t,pitch=-.117){
    const key='stair-'+id;
    const foot=space(...o),aim=space(...t);
    aim.y=foot.y;
    const eye=foot.clone();eye.y+=1.62;
    const target=aim.clone();target.y=eye.y+foot.distanceTo(aim)*Math.tan(pitch);
    starts[key]=[foot,aim];
    stops[key]={label,pose:[eye.toArray(),target.toArray(),70,0],pitch};
  }
  add('south','高二 · 南楼二层桥口',east,[70.35,7.24,76.03],[77.48,7.24,75.91],-.169);
  add('north','高二 · 北楼三层桥口',east,[80.84,10.84,44.22],[75.04,10.84,44.10],-.164);
  add('office','高二 · 二层办公室桥头',east,[76.53,7.24,48.24],[76.14,7.24,43.20],-.103);
  add('turn','高二 · 三层天台门',east,[75.59,10.84,51.67],[76.04,10.84,45.20],-.11);
  add('front','高二 · 入口石阶',east,[59.8,.02,61],[67.5,0,61],.125);
  // 初始朝向保持在第一跑可通行的范围内，按住 W 便能走到休息平台。
  add('vent','高二 · 方孔端梯间',(...p)=>new THREE.Vector3(...p),[59.3334,3.64,43.85],[59.3334,3.64,38.34],.04);
  const world=(...v)=>new THREE.Vector3(...v);
  add('cage','风雨场 · 屋顶球场网门',world,[-48.266,9.02,-9.3],[-48.266,9.02,-21.18],-.118);
  for(const [id,k,label] of [
    ['upper','east-upper','高二 · 短桥折返梯 3 → 5 楼'],
    ['g2n','east-north','高二 · 林端直梯 4 → 5 楼'],
    ['g2w','east-west','高二 · 南翼临场折返梯'],
    ['g2s','east-south','高二 · 南翼折角折返梯']
  ]){
    const [foot,aim]=eastMarked.wells[k].paths[0];
    add(id,label,world,foot,aim,.063);
  }
  add('endroom','高二 · 北翼尽头教室',world,[93.90,7.24,44.07],[94.02,7.24,36.63],-.062);
  add('round','高二 · 临湖圆弧梯',east,[107,3.62,48.76],[102.68,3.62,46.62],-.018);
  add('landing','高二 · 东端短桥',east,[106.62,7.22,48.59],[102.68,7.22,46.62],-.15);
  // 中轴按五楼近景和校友确认，面对梯口右侧上行。东端保留原标注顺序。
  const G=seniorWorldPoint;
  add('center','高三 · 中轴主梯首层',G,[-19.92,2.035,10.52],[-27.49,2.035,10.52],.055);
  add('main4','高三 · 四楼饮水台至主梯',G,[-20.347,11.77,6.309],[-21.916,11.77,15.457],-.045);
  add('main5','高三 · 五楼主梯右上左下',G,[-20.397,15.13,11.764],[-25.79,15.13,11.73],-.096);
  add('side','高三 · 东侧连廊首层',G,[56.04,2.035,11.635],[50.76,2.035,11.635],.065);
  add('g3e','高三 · 东侧折返梯二楼',G,[56.04,5.05,11.635],[50.76,5.05,11.635],.065);
  add('g3w','高三 · 临街二楼通厅',G,[-50.75,5.05,3.25],[-50.75,5.05,18.11],-.096);
  add('under','高三 · 会议室下首层',G,[-46.72,2.035,3.31],[-51.94,2.035,16.42],.052);
  add('meeting','高三 · 临街会议室',G,[-43.53,8.41,7.14],[-49.61,8.41,12.35],-.059);
  add('outside','高三 · 四楼会议室外廊',G,[-40.24,11.77,3.52],[-40.24,11.77,18.16],-.071);
  add('court','高三 · 东侧弧台',G,[42.5,2.035,2.94],[50.4,2.035,10.5],.21);
  // 固定对照镜头保留。步行从花坛外的实铺廊面出发，避免出生在灌木碰撞体内。
  starts['stair-court'][0]=G(42.5,2.035,.46);
  for(const [key,y,label] of [['3',8.41,'三楼前排挑台'],['4',11.77,'四楼前排挑台'],['5',15.13,'五楼通天台']]){
    add('deck'+key,'高三 · '+label,G,[-37.98,y,.34],[-47.62,y,1.21],-.098);
    add('back'+key,'高三 · '+label.replace('前排','后排')+'回望',G,[-38.42,y,21.24],[-48.33,y,20.59],-.098);
  }
  // 下列四处用俯视或较长焦距补充细节。先打开截图机位，进入步行时切回实际站位。
  const extra={
    'stair-path':{label:'高二 · 走廊横穿',walk:'stair-path',pose:[[64.16,9.73,66.76],[64.28,7.55,70.33],63,0]},
    'stair-facade':{label:'高二 · 圆弧平台全貌',walk:'stair-round',pose:[[82.84,5.14,57.88],[103.27,9.76,46.55],35.2,0]},
    'stair-g3entry':{label:'高三 · 弧阶',walk:'senior',pose:[seniorWorldPoint(-17.916,6.066,-45.58).toArray(),seniorWorldPoint(-18.201,4.507,-16).toArray(),30.894,1.85]},
    'stair-link':{label:'高二至高三 · 连楼高差',walk:'stair-link',pose:[[42.91,5.24,117.56],[43.31,3.05,123.2],63,0]}
  };
  for(const [id,h] of [['stair-path',7.24],['stair-link',3.62]]){
    const [eye,target]=extra[id].pose;
    const foot=new THREE.Vector3(...eye).setY(h),aim=new THREE.Vector3(...target).setY(h);
    starts[id]=[foot,aim];
    extra[id].walkPitch=Math.atan2(target[1]-h-1.62,foot.distanceTo(aim));
  }
  return {stops,extra,starts,views:{...stops,...extra}};
}
const stairViews=schoolStairViews();
