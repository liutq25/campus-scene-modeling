"""逐项比较本项目 export-vork 导出的两份全校 GLB。

python -B -X utf8 tools/check-campus-geometry.py 第一份.glb 第二份.glb 对照.json [--public]
按稳定的导出顺序核对数据和绑定关系，按字节核对顶点。材质差异另报。
--public 要求第二份不带本机命名的裁片，且没有复用第一份中这些裁片的原始字节。
本工具只处理项目导出器使用的非交错、内嵌布局，不代替 glTF Validator。
"""
from __future__ import annotations

import argparse
import gc
import hashlib
import json
import mmap
from pathlib import Path
import struct

TYPES = {"SCALAR":1, "VEC2":2, "VEC3":3, "VEC4":4}
WIDTH = {5120:1, 5121:1, 5122:2, 5123:2, 5125:4, 5126:4}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def fingerprint(obj):
    return digest(json.dumps(obj, sort_keys=True, separators=(",",":"), ensure_ascii=False).encode("utf-8"))


def check(value, label):
    if not value:
        raise ValueError(label)


def inspect(file):
    with file.open("rb") as stream, mmap.mmap(stream.fileno(), 0, access=mmap.ACCESS_READ) as raw:
        header, version, size, count, kind = struct.unpack_from("<4sIII4s", raw, 0)
        check(header == b"glTF" and version == 2 and size == len(raw) and kind == b"JSON", "文件头或长度异常")
        doc = json.loads(raw[20:20+count])
        start = count + 28
        length, tag = struct.unpack_from("<I4s", raw, start-8)
        check(tag == b"BIN\0" and length+start == size, "二进制段边界错误")
        check(len(doc["buffers"]) == 1 and not doc.get("animations") and not doc.get("skins"), "需要静态单缓冲模型")
        specs = doc["asset"]["extras"]
        check(specs["metresPerUnit"] == 1 and specs["up"] == "+Y", "模型单位或上方向不符")

        def block(index):
            view = doc["bufferViews"][index]
            offset = view.get("byteOffset",0) + start
            end = offset + view["byteLength"]
            check(view["buffer"] == 0 and start <= offset <= end <= size, "数据段越界")
            return raw[offset:end]

        arrays = []
        for item in doc["accessors"]:
            key = item["bufferView"]
            check(not item.get("sparse") and not doc["bufferViews"][key].get("byteStride"), "不支持稀疏或交错布局")
            bytes_needed = TYPES[item["type"]] * WIDTH[item["componentType"]] * item["count"]
            first = item.get("byteOffset",0)
            buf = block(key)[first:first+bytes_needed]
            check(first >= 0 and len(buf) == bytes_needed, "顶点数据不完整")
            arrays.append((item["componentType"], item["type"], item["count"], item.get("normalized",False), digest(buf)))

        semantic, used, triangles = {}, {}, []
        for i, mesh in enumerate(doc["meshes"]):
            faces = 0
            for j, part in enumerate(mesh["primitives"]):
                check(not part.get("targets") and part.get("mode",4) == 4, "只比较静态三角面")
                tags = dict(part["attributes"])
                if "indices" in part:
                    tags["indices"] = part["indices"]
                n = arrays[tags.get("indices",tags["POSITION"])][2]
                check(n%3 == 0, "三角面不完整")
                faces += n//3
                for code, idx in tags.items():
                    semantic.setdefault(code,[]).append((i, j, arrays[idx]))
                    used.setdefault(code,set()).add(idx)
            triangles.append(faces)
        check(set().union(*used.values()) == set(range(len(arrays))), "存在未核验的数据")
        images = [digest(block(pic["bufferView"])) for pic in doc["images"]]
        private = {images[i] for i,pic in enumerate(doc["images"])
                   if (pic.get("name") or "").startswith(("视频局部","照片局部"))}
        channels = {key:dict(hash=fingerprint(rows), primitives=len(rows), arrays=len(used[key]),
                             elements=sum(arrays[i][2] for i in used[key])) for key,rows in semantic.items()}
        row = dict(app=specs["sceneSHA256"], file=digest(raw), scene=fingerprint([doc["scene"],doc["scenes"]]),
                   transforms=fingerprint(doc["nodes"]), meshBindings=fingerprint(doc["meshes"]),
                   materials=fingerprint(doc["materials"]), nodes=len(doc["nodes"]), meshes=len(doc["meshes"]),
                   accessors=len(arrays), triangles=sum(triangles),
                   instancedTriangles=sum(triangles[n["mesh"]] for n in doc["nodes"] if "mesh" in n),
                   semantics=channels, imageCount=len(images), privateImages=len(private))
        return row,images,private


def compare(left, right, public):
    a,images,private = left
    b,other,names = right
    # 输出告知材料、图片的差别。图像可能合法替换，独立于几何一致性。
    shared = len(private.intersection(other))
    changes = sum(u != v for u,v in zip(images,other)) + abs(len(images)-len(other))
    same = {k:a[k] == b[k] for k in a}
    geometry = all(same[k] for k in ("scene","transforms","meshBindings","nodes","meshes","accessors","triangles","instancedTriangles","semantics"))
    return dict(first=a, second=b, same=same, geometry=geometry, publicRequired=public,
                privateImageMatchesInSecond=shared, imageDifferences=changes,
                complete=geometry and (not public or not names and shared == 0))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("first",type=Path)
    ap.add_argument("second",type=Path)
    ap.add_argument("output",type=Path)
    ap.add_argument("--public", action="store_true")
    args = ap.parse_args()
    check(args.output.suffix.lower() == ".json" and args.output.resolve() not in
          {args.first.resolve(),args.second.resolve()}, "请输出为独立的 JSON 报告")
    a = inspect(args.first)
    gc.collect()
    result = compare(a, inspect(args.second), args.public)
    args.output.parent.mkdir(exist_ok=True,parents=True)
    args.output.write_text(json.dumps(result,ensure_ascii=False,indent=1)+"\n",encoding="utf8")
    print("几何与绑定", result["geometry"], "网格三角面", result["first"]["triangles"],
          "节点展开三角面", result["first"]["instancedTriangles"],
          "图像差异", result["imageDifferences"], "第二份复用实拍字节", result["privateImageMatchesInSecond"])
    return int(not result["complete"])


if __name__ == "__main__":
    raise SystemExit(main())
