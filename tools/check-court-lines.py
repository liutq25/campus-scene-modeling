"""反读 GLB 中的下场绿面，检查材质、白线、独立直段与未修改的球区。

python -B tools/check-court-lines.py [模型.glb] [结果.json]
只读本机导出物，需 Python 3.11、NumPy 与 OpenCV。不读取场景源文件或照片。
"""
import hashlib
import json
import math
from pathlib import Path
import struct
import sys

import cv2 as cv
import numpy as np


def require(test, message):
    if not test:
        raise ValueError(message)


def sample_map(path):
    with path.open('rb') as stream:
        sig, rev, total, n, kind = struct.unpack('<4s4I', stream.read(20))
        require(sig == b'glTF' and rev == 2 and total == path.stat().st_size and kind == 0x4e4f534a, 'GLB 头错误')
        gl = json.loads(stream.read(n))
        length, chunk = struct.unpack('<II', stream.read(8))
        base = stream.tell()
        require(chunk == 0x004e4942 and length + base == total, 'BIN 块长度错误')

        def raw(index):
            v = gl['bufferViews'][index]
            require(v['buffer'] == 0, '仅核实嵌入式数据')
            stream.seek(base + v.get('byteOffset', 0))
            return stream.read(v['byteLength'])

        nodes = [x for x in gl['nodes'] if x.get('name', '').startswith('夹层下场绿色面层__')]
        require(len(nodes) == 1, '下场面层不唯一')
        node = nodes[0]
        require(abs(node['translation'][1]+6.03) < .0001, '场坪标高不同')
        require(node['scale'] == [1, 1, 1], '面层有缩放')
        p = gl['meshes'][node['mesh']]['primitives'][0]

        def floats(semantic, size):
            a = gl['accessors'][p['attributes'][semantic]]
            index = a['bufferView']
            require(a['componentType'] == 5126 and a['type'] == 'VEC'+str(size), '顶点格式不符')
            return np.ndarray((a['count'], size), dtype='<f4', buffer=raw(index),
                              offset=a.get('byteOffset', 0), strides=(gl['bufferViews'][index].get('byteStride', 4*size), 4))

        points, uv = floats('POSITION', 3), floats('TEXCOORD_0', 2)
        require(np.allclose(np.ptp(points, axis=0), [54.34, 32, 0], atol=.0001), '平面尺寸变化')
        require(np.allclose(uv, points[:, :2]/[54.34, 32]+.5, atol=.0001), '场面 UV 不连续')
        mat = gl['materials'][p['material']]['pbrMetallicRoughness']
        color = mat['baseColorTexture']
        tr = color.get('extensions', {}).get('KHR_texture_transform', {})
        require(tr.get('scale', [1, 1]) == [1, 1] and tr.get('rotation', 0) == 0
                and tr.get('offset', [0, 0]) == [0, 0], 'UV 有额外变换')
        image = gl['images'][gl['textures'][color['index']]['source']]
        data = raw(image['bufferView'])
        texture = cv.imdecode(np.frombuffer(data, np.uint8), cv.IMREAD_COLOR)
        require(texture is not None and texture.shape == (1280, 2048, 3), '场面纹理尺寸错误')
        return texture, hashlib.sha256(data).hexdigest()


def main(path):
    tex, digest = sample_map(path)
    height, width = tex.shape[:2]
    result = dict(texture=digest, size=[width, height], rows=[], checks=0, errors=[])
    with path.open('rb') as source:
        result['glb'] = hashlib.file_digest(source, 'sha256').hexdigest()

    def sample(u, z):
        x = int(width*(u + 28.24)/54.34)
        y = int(height*(z + 16)/32)
        return int(tex[y-1:y+2, x-1:x+2, 2].max())

    def check(label, points, lo, hi):
        colors = [sample(u, z) for u, z in points]
        bad = [(i, v) for i, v in enumerate(colors) if not lo <= v <= hi]
        if bad:
            result['errors'].append([label, bad[:3]])
        result['rows'].append(dict(name=label, probes=len(colors), red=[min(colors), max(colors)]))
        result['checks'] += len(colors)

    for side in [-1, 1]:
        def arc(x, radius):
            return [(x+radius*math.cos(t), side*(1.89+radius*math.sin(t))) for t in np.linspace(.18, math.pi-.18, 145)]
        side_name = '北' if side < 0 else '南'
        check(side_name+'入口侧三分弧', arc(18, 6.42), 120, 150)
        check(side_name+'弧线外缘的绿面', arc(18, 6.56), 33, 95)
        check(side_name+'另一组原有三分弧', arc(0, 6.75), 165, 228)
        for s in [-1, 1]:
            x = 18 + s*6.42*math.cos(.169)
            check(side_name+'短直段'+str(s), [(x, side*z) for z in np.linspace(.06, 2.98, 48)], 120, 150)
        check(side_name+'边线', [(24.98, side*z) for z in np.linspace(.07, 13.84, 123)], 120, 150)
        check(side_name+'边线外侧绿面', [(25.13, side*z) for z in np.linspace(.1, 13.85, 96)], 38, 88)
    return result


if __name__ == '__main__':
    results = main(Path(sys.argv[1] if len(sys.argv) > 1 else 'campus-review/model/campus.glb'))
    if len(sys.argv) > 2:
        Path(sys.argv[2]).write_text(json.dumps(results, indent=1, ensure_ascii=False)+'\n', encoding='utf-8')
    print('GLB 下场纹理检查', results['checks'], '点', len(results['errors']), '组异常')
    require(not results['errors'], str(results['errors']))
