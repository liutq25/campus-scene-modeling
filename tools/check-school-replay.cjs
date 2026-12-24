'use strict';
// 六项实景纠错的公开复测。只读页面产出的截图、校验和与步行轨迹，不接触实拍素材。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const read = p => JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pack = key => read(path.join(__dirname,'routes-school',key+'.json'));
const routes = () => ['senior-route','main-gate','corner-stair','gym-side','gym-axis','gym-branches'].flatMap(pack);
const views = ['campus','west'];
const ids = list => list.map(v => v.id);
function unique(list, length) {
  assert.equal(list.length,length);
  assert.equal(new Set(ids(list)).size,length);
  assert(list.every(v => /^[a-z0-9-]+$/.test(v.id)));
}
function plan() {
  const r = routes(), v = views.flatMap(s => pack(s+'-views'));
  unique(v,101); unique(r,15);
  assert(r.every(x => x.checkFeet && (x.main || x.back)));
  for (const c of v) {
    const [w,h] = c.size || [896,504];
    assert(c.local === false && c.fov>0 && c.fov<180);
    assert([c.eye,c.look].every(p => p.length===3 && p.every(Number.isFinite)));
    if (c.crop) {
      const [x,y,a,b] = c.crop;
      assert(x>=0 && y>=0 && a>0 && b>0 && x+a<=w && y+b<=h);
    }
  }
  return r;
}
function confirmSource(a,app,entry) {
  assert.equal(a.app,app); assert.equal(a.entry,entry); assert.deepEqual(a.warnings,[]);
  assert.equal(a.active.sha256,app); assert.equal(a.active.models,0);
  assert.equal(a.active.rev,app.slice(0,16));
  if(a.active.parts){
    assert.deepEqual(a.active.loaded.filter(s=>s.startsWith('dist/parts/')).map(s=>s.split('?')[0]),a.active.parts);
    assert(a.active.parts.includes('dist/parts/engine.js')&&a.active.parts.includes('dist/parts/draw.js'));
  }else assert.deepEqual(a.active.loaded.filter(s=>s.includes('campus.js')),['dist/campus.js?rev='+app.slice(0,16)]);
}
function check(root, campus, west, walk, manifest) {
  const app = hash(path.join(root,'dist/campus.js'));
  const entry = hash(path.join(root,'校园运动场场景还原.html'));
  const routes = plan();
  assert.deepEqual(read(manifest),routes);
  let photos = 0, ticks = 0, metres = 0, closure = 0;
  for (const [index,dir] of [campus,west].entries()) {
    const m = read(path.join(dir,'views.json')), poses = pack(views[index]+'-views');
    confirmSource(m,app,entry); assert.equal(m.guard,true);
    assert.deepEqual(ids(m.rows),ids(poses));
    for (const [i,r] of m.rows.entries()) {
      const c = poses[i], file = path.join(dir,r.id+'.png');
      assert.deepEqual(r.eye,c.eye); assert.deepEqual(r.target,c.look);
      assert.equal(r.fov,c.fov); assert.equal(r.near,c.near ?? .045); assert.equal(r.roll,c.roll ?? 0);
      assert.deepEqual(r.size,c.size || [896,504]); assert.deepEqual(r.crop,c.crop || null);
      assert.equal(r.gl,0); assert(r.matrix.length===16 && r.matrix.every(Number.isFinite));
      assert.equal(hash(file),r.sha256);
      const png = fs.readFileSync(file);
      assert.equal(png.readUInt32BE(0),0x89504e47);
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],r.crop?r.crop.slice(2):r.size);
    }
  }
  const result = read(path.join(walk,'walk.json'));
  confirmSource(result,app,entry);
  assert.equal(result.guard,'virtual'); assert.equal(result.complete,true);
  assert.equal(result.manifest,hash(manifest)); assert.equal(result.eye,1.62); assert.equal(result.sample,.04);
  assert.deepEqual(result.routes.map(r=>r.summary.id),ids(routes));
  for (const [i,{summary:s,frames}] of result.routes.entries()) {
    const spec = routes[i];
    assert.equal(s.up,s.down);
    if (spec.main) assert([131,134].includes(s.up),'主梯 120 级和本版门阶');
    else assert.equal(s.up,spec.count);
    assert(s.closure<.018 && s.maxStep<.221 && s.distance>0 && s.ticks>0);
    assert.equal(frames.reduce((a,f)=>a+f.ticks,0),s.ticks);
    let pics = 0;
    for (const f of frames) {
      assert.equal(f.centre+f.toe+f.heel,f.ticks);
      assert(Math.abs(f.eye[1]-f.feet[1]-result.eye)<1e-5);
      if (f.file) {
        assert(/^[a-z0-9-]+\.jpg$/.test(f.file));
        assert.equal(hash(path.join(walk,f.file)),f.sha256);
        pics++;
      }
    }
    assert(pics>0); photos+=pics; ticks+=s.ticks; metres+=s.distance;
    closure = Math.max(closure,s.closure);
  }
  return {app,views:101,routes:routes.length,photos,ticks,metres:+metres.toFixed(3),maxClosureMm:+(closure*1000).toFixed(2)};
}
if (require.main === module) {
  const [mode,...args] = process.argv.slice(2);
  if (mode==='routes' && args.length===1) {
    fs.writeFileSync(args[0],JSON.stringify(plan(),null,1)+'\n',{flag:'wx'});
  } else if (mode==='verify' && args.length===5) {
    console.log(JSON.stringify(check(...args)));
  } else throw new Error('routes NEW.json | verify ROOT CAMPUS_DIR WEST_DIR WALK_DIR ROUTES.json');
}
module.exports = {check,plan};
