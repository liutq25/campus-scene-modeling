"""从第 0 帧连续读到 EOF，按行输出每一帧。素材和索引仅在本地使用。
python -B tools/index-primary-court.py [--review] [--decode-again]
需要 Python 3.11、OpenCV 和 NumPy。默认输出到 .scene-review/primary-court。
"""
from pathlib import Path
import argparse,datetime,hashlib,json,zipfile
from collections import Counter
import cv2 as cv
import numpy as np

cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--review',action='store_true',help='将文件和视频清单另写到本地核对页面的目录')
cli.add_argument('--decode-again',action='store_true',help='即便输入和全部索引页的 SHA-256 不变也重新解码')
args=cli.parse_args()
R=Path.cwd()
W=R/'campus-review/wind-route'
Y=R/'.scene-review/primary-court'
F=R/'campus-review/primary-court' if args.review else Y
U=Y/'sheets'
U.mkdir(parents=True,exist_ok=True)
F.mkdir(parents=True,exist_ok=True)
def rd(f):return json.loads(f.read_text(encoding='utf-8-sig'))
def wr(f,d):f.write_text(json.dumps(d,ensure_ascii=False,indent=1),encoding='utf-8')
def sha(p):
 with p.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
def save(f,arr):
 cv.imencode('.jpg',arr,[cv.IMWRITE_JPEG_QUALITY,88])[1].tofile(f)
def optional(file):return rd(file) if file.is_file() else []

base=W/'supplement/inventory.json'
cache=Y/'last-scan.json'
old={a['path']:a['sha256'] for a in optional(base if base.exists() else cache)}
inputs=[]
for folder in (R/'video',R/'vedio'):
 if not folder.is_dir():continue
 for p in sorted(folder.rglob('*')):
  if not p.is_file() or not p.resolve().is_relative_to(folder.resolve()):continue
  st=p.stat()
  name=p.relative_to(R).as_posix()
  fp=sha(p)
  state='unchanged' if old.get(name)==fp else 'modified' if name in old else 'added'
  x=dict(path=name,sha256=fp,size=st.st_size,mtime=datetime.datetime.fromtimestamp(st.st_mtime).isoformat(timespec='seconds'),state=state)
  if p.suffix.lower()=='.zip':
   with zipfile.ZipFile(p) as z:
    x['inside']=dict(Counter(Path(a.filename).suffix.lower()for a in z.infolist()if not a.is_dir()))
  inputs.append(x)
if not inputs:raise SystemExit('未找到 video 或 vedio 中的文件，未覆盖既有清单。')
expect={q['file']:q['decodedHash']for q in optional(W/'supplement/videos.json')}
expect.update({q['file']:q['decodedSHA256']for q in optional(W/'timeline.json')})
extensions={'.mp4','.webm','.mov','.avi','.mts','.mkv','.m4v','.mpg','.flv','.mpeg','.3gp','.mxf','.m2ts','.wmv'}
names={v['path']:v for v in inputs if Path(v['path']).suffix.lower()in extensions}
if not names:raise SystemExit('未找到可解码视频。')
def key(q):
 s=Path(q).stem
 if Path(q).parent.as_posix()=='vedio' and q.endswith('.mp4'):
  if s.isdigit() and s==str(int(s)):return ('n' if int(s)>=10 else 'v')+s.zfill(2)
  if s.startswith('微信视频_202612221615')and len(s)==len('微信视频_20261222161500'):return 'w'+s[-2:]
 return 'i'+hashlib.sha256(q.encode()).hexdigest()[:12]
assert len(set(map(key,names)))==len(names)
def valid(folder,meta,fp):
 if args.decode_again or not meta.exists():return False
 m=rd(meta)
 if m['sha256']!=fp or not (folder/'time.json').exists():return False
 sequence=rd(folder/'time.json')
 if [i[0] for i in sequence]!=list(range(m['count'])):return False
 n=0
 for a in m['pages']:
  f=folder/a['name']
  if a['first']!=n or not f.is_file()or sha(f)!=a['sha256']:return False
  n=a['last']+1
 return n==m['count']
def decode(name):
 t=key(name);p=R/name;blob=sha(p)
 assert blob==names[name]['sha256']
 folder=U/t;folder.mkdir(exist_ok=True)
 meta=folder/'record.json'
 if valid(folder,meta,blob):
  return rd(meta)
 c=cv.VideoCapture(str(p));assert c.isOpened(),name
 rate=c.get(cv.CAP_PROP_FPS);tot=int(c.get(cv.CAP_PROP_FRAME_COUNT));n=0
 assert rate>0
 framehash=hashlib.sha256();pages=[];index=[];prev=None
 while True:
  ok,im=c.read()
  if not ok:break
  framehash.update(im.data)
  if n==0:
   H,W0=im.shape[:2];rect=[W0,H]
   vert=H>W0;cols=12 if vert else 10;rows=7 if vert else 12;span=cols*rows
   tw,th=(76,134) if vert else (127,76)
  stamp=round(c.get(cv.CAP_PROP_POS_MSEC),4)
  show=cv.rotate(im,cv.ROTATE_90_CLOCKWISE)if (t=='n18'and n<141)else im
  scale=min((th-1)/show.shape[0],(tw-1)/show.shape[1])
  w,h=round(show.shape[1]*scale),round(show.shape[0]*scale)
  tile=cv.resize(show,(w,h),interpolation=cv.INTER_AREA)
  grey=cv.cvtColor(cv.resize(im,(128,80),interpolation=cv.INTER_AREA),cv.COLOR_BGR2GRAY)
  change=round(float(cv.absdiff(grey,prev).mean()),3)if prev is not None else 0.
  prev=grey
  index.append([n,stamp,change])
  if n%span==0:sheet=np.full((rows*th,cols*tw,3),18,np.uint8)
  slot=n%span;x,y=slot%cols*tw,slot//cols*th
  left=x+(tw-w)//2;upper=y+(th-h)//2
  sheet[upper:upper+h,left:left+w]=tile
  if n%cols==0:
   cv.rectangle(sheet,(x,y),(x+29,y+12),(10,10,10),-1)
   cv.putText(sheet,str(n),(x+1,y+10),cv.FONT_HERSHEY_SIMPLEX,.32,(240,246,77),1,cv.LINE_AA)
  n+=1
  if n%span==0 or n==tot:
   f=folder/(str(len(pages)).zfill(2)+'.jpg')
   save(f,sheet[:(slot//cols+1)*th]);pages.append(dict(first=n-slot-1,last=n-1,name=f.name,sha256=sha(f)))
 c.release()
 assert tot==n>0,(n,tot)
 if name=='vedio/'+p.name and p.name in expect and names[name]['state']=='unchanged':assert expect[p.name]==framehash.hexdigest(),p.name
 assert blob==sha(p)
 result=dict(id=t,source=name,sha256=blob,count=n,rate=rate,res=rect,lastPTS=stamp,seconds=n/rate,decoded=framehash.hexdigest(),cols=cols,rows=rows,pages=pages)
 wr(meta,result);wr(folder/'time.json',index)
 print(t,n,len(pages),flush=True)
 return result
cv.setNumThreads(1)
report=[]
for q in sorted(names,key=lambda n: ('0' if key(n).startswith('i')else '1'if key(n).startswith('n')else'2' if key(n).startswith('w')else'3')+key(n)):
 report.append(decode(q))
wr(F/'inventory.json',inputs)
wr(F/'videos.json',report)
wr(cache,inputs)
print('total',len(report),sum(r['count']for r in report),'full streams checked')
