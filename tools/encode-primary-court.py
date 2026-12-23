"""以实走记录顺序编码无声 WebM。逐帧反读编码结果，检查长度、画幅、空帧和图像错位。"""
from pathlib import Path
import hashlib, json, math, os, subprocess, sys
import numpy as np
import cv2 as cv

R=Path(__file__).resolve().parent.parent

def read(p):return json.loads(p.read_text(encoding='utf-8'))
def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def image(f):return cv.imdecode(np.fromfile(f,np.uint8),cv.IMREAD_COLOR)
def mini(a):return cv.resize(a,(120,68),interpolation=cv.INTER_AREA).astype(float)
def encode(key):
    folder='primary-court'
    O=R/'campus-review'/folder/'movies'
    O.mkdir(parents=True,exist_ok=True)
    T=R/'.scene-review'/folder
    app=digest(R/'dist/campus.js')
    source=T/f'video-{app[:10]}-{key}'
    data=read(source/'trip.json')
    assert data['app']==app and data['key']==key and data['virtualPointerLock'] and not data['realPointerLock']
    assert data['rises']==data['drops']==expected[key] and data['closure']<.009
    rows=data.pop('rows')
    w,h=data['size'];fps=data['fps']
    assert len(rows)==data['frames']
    movie=O/(key+'.webm')
    # Windows 的 OpenCV 带有 FFmpeg VP8 编码器。WebM 文件以二进制写入，无需音轨。
    # 若重新实走生成的每张 JPEG 都逐字节相同，可保留原码流。仍需对新帧逐帧解码复核。
    other=O/(key+'.json')
    identical=False
    if movie.exists() and other.exists():
        prev=read(other)
        proof=T/f"video-{prev['app'][:10]}-{key}"/'trip.json'
        if proof.exists() and prev['track']==digest(proof) and prev['sha256']==digest(movie):
            prior=read(proof)
            identical=(prior['size']==[w,h] and prior['fps']==fps and
                [e['sha256'] for e in prior['rows']]==[e['sha256']for e in rows])
    # 可选的原生 FFmpeg 管道限制体积。仍保留全部原画幅、全部帧和逐帧检查。
    ffmpeg=os.environ.get('CAMPUS_REVIEW_FFMPEG')
    if not identical and ffmpeg:
        assert Path(ffmpeg).is_file() and Path(ffmpeg).suffix.lower()=='.exe' and fps==24
        target=source/'encoded-full.webm'
        cmd=[ffmpeg,'-hide_banner','-v','error','-f','image2pipe','-framerate','24','-c:v','mjpeg',
            '-threads','2','-i','pipe:0','-an','-c:v','libvpx','-threads','2','-deadline','realtime','-cpu-used','4',
            '-b:v','4100k','-qmin','3','-qmax','33','-g','36','-pix_fmt','yuv420p','-y',str(target)]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))as proc:
            for i,row in enumerate(rows):
                frame=source/f'{i:05d}.jpg'
                assert digest(frame)==row['sha256']
                proc.stdin.write(frame.read_bytes())
            proc.stdin.close()
            assert proc.wait()==0
    else:
        target=movie
    codec=cv.VideoWriter_fourcc(*'VP80')
    output=None if identical or ffmpeg else cv.VideoWriter(str(movie),codec,fps,(w,h))
    assert identical or ffmpeg or output.isOpened()
    print(key,'identical input',identical,flush=True)
    reference=[];chapters=[];points=[]
    try:
        for i,row in enumerate(rows):
            f=source/f'{i:05d}.jpg'
            assert digest(f)==row['sha256']
            a=image(f);assert a.shape==(h,w,3)
            if not i or rows[i-1]['section']!=row['section']:
                chapters.append(dict(frame=i,sec=round(i/fps,4),label=row['section']))
            points.append([*[round(p,5)for p in row['feet']],*[round(p,5)for p in row['look']],row['up'],row['down']])
            reference.append(mini(a))
            if output is not None:output.write(a)
    finally:
        if output is not None:output.release()
    cap=cv.VideoCapture(str(target))
    assert cap.isOpened() and int(cap.get(cv.CAP_PROP_FRAME_COUNT))==len(rows)
    assert abs(cap.get(cv.CAP_PROP_FPS)-fps)<0.01
    errors=[];spread=[]
    try:
        while True:
            ok,a=cap.read()
            if not ok:break
            assert a.shape==(h,w,3)
            small=mini(a);spread.append(float(small.std()))
            errors.append(float(np.abs(small-reference[len(errors)]).mean()))
    finally:cap.release()
    assert len(errors)==len(rows)
    assert min(spread)>7 and max(errors)<16
    if target!=movie:movie.write_bytes(target.read_bytes())
    result=dict(**data,file=movie.name,sha256=digest(movie),bytes=movie.stat().st_size,
        track=digest(source/'trip.json'),chapters=chapters,decoded=len(errors),
        meanDelta120=round(float(np.mean(errors)),3),peakDelta120=round(max(errors),3),minSpread=round(min(spread),3),
        columns=['x','y','z','lookX','lookY','lookZ','up','down'],samples=points)
    (O/(key+'.json')).write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    print(key,'frames',len(rows),'seconds',round(data['seconds'],2),'bytes',result['bytes'],'decoded error',result['meanDelta120'])
    poster=O/(key+'.jpg')
    poster.write_bytes((source/f"{math.floor(len(rows)*.222):05d}.jpg").read_bytes())
expected={'court-apron':0,'north':80,'south':80,'fieldToCourt':44,'roof':42,'hall':21}
for key in sys.argv[1:] or list(expected):
    assert key in expected
    encode(key)
