"""只读复核离线包或其解压目录。使用 Python 标准库，不执行包内脚本。"""
from pathlib import Path, PurePosixPath
import json, hashlib, zipfile, re
from html.parser import HTMLParser

def verify(path,previous=None):
    path=Path(path)
    z=zipfile.ZipFile(path) if path.is_file() else None
    def relative(name):
        part=PurePosixPath(name)
        if not name or part.is_absolute() or '..' in part.parts or ':' in name or '\\' in name or part.as_posix()!=name:
            raise ValueError('非法相对路径')
        return part
    def read(name):
        relative(name)
        if z: return z.read(name)
        dest=(path/name).resolve()
        if not dest.is_relative_to(path.resolve()):raise ValueError('文件超出解压目录')
        return dest.read_bytes()
    def require(v,label):
        if not v:raise ValueError('离线包核验未通过 '+label)
    def sha(data):return hashlib.sha256(data).hexdigest()
    def parse(f):return json.loads(read(f).decode('utf-8-sig'))
    class Entry(HTMLParser):
        def __init__(self):super().__init__();self.revs=[];self.links=[];self.blocks=[]
        def handle_starttag(self,tag,a):
            attrs=dict(a)
            if attrs.get('id')=='campusSource':self.revs.append(attrs)
            if tag=='script' and attrs.get('type')=='application/x-campus-stage':
                self.blocks.append((attrs.get('data-later') or attrs.get('data-key'),'data-later' in attrs))
            if tag in ('link','script'):
                k=attrs.get('src',attrs.get('href',''))
                if k and not k.startswith('data:'):self.links.append(k)
    try:
        m=parse('GPT_MANIFEST.json')
        require(m['id']=='CYSY-campus-scene' and m['schema']==1 and m['type']=='offline-html' and m['language']=='zh-CN','标识')
        require(m['sourceBundle']=='场景建模2.zip' and m['entry']=='校园运动场场景还原.html','原入口')
        info=read('GPT_README.md').decode('utf-8-sig')
        for label in (m['id'],'GPT_MANIFEST.json',m['revision'],m['entry'],m['sourceMap'],m['mobileEntry']):
            require(label in info,'自识别说明 '+label)
        require(m['offline'] is True and m['sourcesContent']=='sections[].map.sourcesContent[0]','离线源码索引')
        for key in ('entry','script','engine','stylesheet','sourceMap','mobileEntry','mobileGuide','parts'):
            require(m[key] in m['files'],'未索引文件 '+key)
        expected=set(m['files'])|{'GPT_README.md','GPT_MANIFEST.json'}
        if z:
            for item in z.infolist():relative(item.filename.removesuffix('/'))
            names=[i.filename for i in z.infolist() if not i.is_dir()]
            require(set(names)==expected and len(names)==len(set(n.casefold() for n in names)),'包内文件')
            require(not z.testzip(),'CRC')
        for name,digest in m['files'].items():
            raw=read(name)
            require(digest==dict(size=len(raw),sha256=sha(raw)),name)
        main=read(m['script']);digest=sha(main)
        require(digest==m['sceneSHA256'] and digest[:16]==m['revision'],'场景脚本')
        require(main.endswith(b'//# sourceMappingURL=campus.js.map\n'),'源码入口')
        entry=Entry();entry.feed(read(m['entry']).decode('utf8'))
        require(len(entry.revs)==1 and entry.revs[0]['data-scene-rev']==m['revision'],'入口版本')
        require(entry.revs[0]['src']==m['script'] and set(entry.links)=={m['stylesheet'],m['engine'],m['script']},'本地依赖')
        board=Entry();hand=read(m['mobileEntry']).decode('utf8');board.feed(hand)
        require(not board.links and len(board.revs)==1 and board.revs[0]['data-scene-rev']==m['revision'],'手机入口')
        require('window.campusPortable=true;' in hand and read(m['engine']).decode('utf8') in hand,'手机引擎')
        require(read(m['stylesheet']).decode('utf8') in hand,'手机样式')
        maps=parse(m['sourceMap'])['sections']
        names=[];offset=0
        for item in maps:
            data=item['map'];source=data['sources'][0].removeprefix('../');body=data['sourcesContent'][0].encode()
            relative(source)
            require(source.startswith('src/') and sha(body)==m['sourceDigests'][source],source)
            marker=b'// ---------- '+source.encode()+b' ----------\n'
            pos=main.find(marker+body,offset)
            require(pos>=0 and item['offset']=={'line':main.count(b'\n',0,pos+len(marker)),'column':0},source+' 所属脚本及行号')
            offset=pos+len(marker)+len(body)
            names.append(source.removeprefix('src/'))
        require(names==m['orderedSources'] and len(set(names))==len(names),'源码顺序')
        require(set(m['sourceDigests'])=={'src/'+name for name in names},'源码清单')
        cat=parse(m['parts']);require(cat['app']==digest,'分片版本')
        table=[];combined=[];order=[]
        for row in cat['files']:
            require(row['file']=='dist/parts/'+row['id']+'.js' and row['file'] in m['files'],'分片索引 '+row['id'])
            data=read(row['file']);pref=row['prefix'].encode()
            require(len(data)==row['bytes'] and sha(data)==row['sha256'] and data.startswith(pref),'分片 '+row['id'])
            require(data.decode('utf8') in hand,'手机分片 '+row['id'])
            table.append([row['id'],row['title'],sha(data)[:16],int(row['defer'])])
            combined.append(data[len(pref):]);order+=row['modules']
        require(table==json.loads(entry.revs[0]['data-parts']) and order==names,'分片清单')
        require(board.blocks==[(r['id'],r['defer']) for r in cat['files']],'手机分片顺序')
        require(len({r['id'] for r in cat['files']})==len(table),'重复分片')
        require(b''.join(combined)+b'//# sourceMappingURL=campus.js.map\n'==main,'分片与合并版一致')
        require(len(set(m['walkStarts']))==len(m['walkStarts']) and set(m['walkStops'])<=set(m['walkStarts']),'步行索引')
        if 'walkIndexComplete' in m or previous is not None:
            require(m.get('walkIndexComplete') is True,'完整索引标志')
            require(set(m['walkStops'])==set(m['walkStarts']),'索引覆盖全部起点')
            require(all(isinstance(v,str) and v.strip() for v in m['walkStops'].values()),'起点名称')
            require(m['verified']['starts']==len(m['walkStarts']),'测试起点数量')
            chain=[m['previousSHA256'],*m.get('priorUpdates',[])]
            require(all(isinstance(k,str) and re.fullmatch(r'[a-f0-9]{64}',k) for k in chain),'历次压缩包摘要')
            require(len(set(chain))==len(chain) and digest not in chain,'重复或错误的压缩包摘要')
            if previous is not None:
                with open(previous,'rb') as src:
                    actual=hashlib.sha256()
                    for chunk in iter(lambda:src.read(1024*1024),b''):actual.update(chunk)
                require(actual.hexdigest()==chain[0],'上一版实文件与摘要不符')
                with zipfile.ZipFile(previous) as src:
                    prior=json.loads(src.read('GPT_MANIFEST.json').decode('utf-8-sig'))
                require(m['id']==prior['id'] and m['baseSHA256']==prior['baseSHA256'],'项目与原始备份')
                require(set(prior['walkStarts'])<=set(m['walkStarts']),'未保留原起点')
                require(chain[1:]==[prior['previousSHA256'],*prior.get('priorUpdates',[])],'更新顺序')
        for key in ('junior-upper','junior-lower','junior-return'):
            require(key in m['walkStops'] and key.encode('ascii') in main,'高一楼步行入口')
        return dict(version=m['revision'],app=digest,entry=m['entry'],phone=m['mobileEntry'],files=len(expected),
                    sources=len(names),parts=len(table),starts=len(m['walkStarts']),gpt=True,verified=True)
    finally:
        if z:z.close()

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths',nargs='*',default=['场景建模2.zip'])
    parser.add_argument('--previous',type=Path,help='同时核验更新前的离线包与更新记录')
    args=parser.parse_args()
    for p in args.paths:
        print(json.dumps(verify(p,args.previous),ensure_ascii=False))
