"""生成只读的本机逐帧导航，原视频和索引图均按需读取，不复制素材。

先在项目根目录运行 python -B tools/index-primary-court.py，再运行本工具。
如果前一步指定 --review，两步均需指定 --review。只使用 Python 3.11 标准库。
"""
from pathlib import Path
from urllib.parse import quote
import argparse
import hashlib
import json
import os
import re


def load(file):
    return file.read_text(encoding='utf-8-sig')


def read(file):
    return json.loads(load(file))


def check(test, reason):
    if not test:
        raise ValueError(reason)


def sha(file):
    with file.open('rb') as src:
        return hashlib.file_digest(src, 'sha256').hexdigest()


def collect(root, dest, sheets):
    def relative(file):
        check(file.resolve().is_relative_to(root), file.name)
        return quote(Path(os.path.relpath(file, dest)).as_posix(), safe='/')

    notes = dest / 'timeline-notes.json'
    notes = read(notes) if notes.exists() else {}
    inputs = {r['path']: r['sha256'] for r in read(dest / 'inventory.json')}
    clips = []
    for item in read(dest / 'videos.json'):
        key, path = item['id'], item['source']
        check(re.fullmatch(r'[a-z]\d+|i[0-9a-f]{12}', key), key)
        folder = sheets / key
        file = root / path
        check(Path(path).parts[0] in ('video', 'vedio'), path)
        check(file.resolve().is_relative_to((root / Path(path).parts[0]).resolve()), path)
        check(read(folder / 'record.json') == item, key + ' 的清单不同步')
        check(sha(file) == item['sha256'] == inputs[path], path + ' 已被替换，请重建索引')
        count, rate = item['count'], item['rate']
        check(count > 0 and rate > 0, key)
        timeline = read(folder / 'time.json')
        check(len(timeline) == count and all(r[0] == i for i, r in enumerate(timeline)), key + ' 缺帧')
        capacity = item['rows'] * item['cols']
        position = 0
        pages = []
        for part in item['pages']:
            stop = min(position + capacity, count)
            check((part['first'], part['last']) == (position, stop - 1), key + ' 页序错误')
            jpg = folder / part['name']
            check(jpg.resolve().parent == folder.resolve() and sha(jpg) == part['sha256'], key + ' 缩略图错误')
            pages.append(relative(jpg))
            position = stop
        check(position == count, key + ' 缺末页')
        # 文件名复用时，不能把旧片的路线和三态链接挂到新片上。
        n = notes.get(item['sha256'], {})
        cues = []
        for cue in n.get('cues', []):
            f = cue['frame']
            check(isinstance(f, int) and 0 <= f < count, key + ' 书签越界')
            v = cue.get('view', '')
            check(not v or re.fullmatch(r'[a-z0-9_-]+', v), key)
            cues.append(dict(frame=f, label=cue['label'], view=v))
        clips.append(dict(key=key, name=Path(path).name, path=path, src=relative(file), count=count,
                          rate=rate, cols=item['cols'], rows=item['rows'], res=item['res'],
                          pages=pages, digest=item['sha256'], cues=sorted(cues, key=lambda c: c['frame']),
                          text=n.get('text', [])))
    check(clips and len(set(c['key'] for c in clips)) == len(clips), '没有视频或存在重名索引')
    return sorted(clips, key=lambda c: (0, int(c['name'][:-4])) if re.fullmatch(r'\d+\.mp4', c['name']) else (1, c['path']))


def build(root, review=False):
    cache = root / '.scene-review/primary-court'
    dest = root / 'campus-review/primary-court' if review else cache
    clips = collect(root, dest, cache / 'sheets')
    info = dict(clips=clips, frames=sum(c['count'] for c in clips), pages=sum(len(c['pages']) for c in clips),
                compare=review and (dest / 'index.html').is_file())
    payload = json.dumps(info, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    s = load(Path(__file__).with_name('primary-timeline.html'))
    check(s.count('/*LOCAL_DATA*/null') == 1, '页面模板错误')
    page = dest / '连续帧索引.html'
    page.write_text(s.replace('/*LOCAL_DATA*/null', payload), encoding='utf-8', newline='\n')
    print(page.relative_to(root), len(clips), '片', info['pages'], '页', info['frames'], '帧')
    return info


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--review', action='store_true', help='与本机对照图册放在一起')
    build(Path.cwd(), parser.parse_args().review)
