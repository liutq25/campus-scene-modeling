"""在 Windows 读取本次 Chrome 的私有提交量。依赖 Node、项目浏览器测试依赖和 psutil。
python -B -X utf8 tools/check-campus-memory.py 输出目录 [完整轮数]
初始加载、入场和回收后分开记录。每个场景用一个新浏览器，不清除系统文件缓存。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import statistics
import subprocess
from pathlib import Path

import psutil

ROOT = Path(__file__).resolve().parents[1]
MIB = 1024**2


def snapshot(row):
    groups = {}
    missing, included = [], set()
    for name, pid in row["pids"]:
        if pid in included:
            continue
        kind = "GPU" if name.lower() == "gpu" else name
        try:
            # private 统计进程私有承诺页，不叠加各进程之间共享的常驻工作集。
            value = psutil.Process(pid).memory_info().private
        except psutil.Error as exc:
            missing.append([kind, type(exc).__name__])
            continue
        included.add(pid)
        groups[kind] = groups.get(kind, 0) + value
    return dict(tag=row["tag"], ms=row["ms"], count=len(included), missing=missing,
                private=sum(groups.values()), renderer=groups.get("renderer", 0), groups=groups)


def stats(log):
    first = log[0]["ms"]
    gaps = [v["ms"]-u["ms"] for u,v in zip(log, log[1:])]
    for item in log:
        item["ms"] -= first
    def complete(r):
        return not r["missing"] and r["renderer"] > 0 and r["groups"].get("browser", 0) > 0
    ready = [v for v in log if v["tag"] == "ready" and complete(v)]
    # didFinishLoad 和首个可交互帧之间也可能出现进程变化。
    loading = [v for v in log if v["tag"] in ("loading", "ready") and complete(v)]
    walking = [v for v in log if v["tag"] == "walk" and complete(v)]
    collected = [v for v in log if v["tag"] == "collected" and complete(v)]
    if len(loading) < 5 or not ready or len(walking) < 2 or not collected:
        raise RuntimeError("可用进程记录不足，请查看 sample 中的 missing 和 groups")
    result = dict(sampleCount=len(log), loadCount=len(loading), maxGapMs=max(gaps),
                  missed=sum(bool(v["missing"]) for v in log))
    for group in ("private", "renderer"):
        for label, samples, fn in [("Peak", loading, max), ("Ready", ready, statistics.median),
                                   ("Walk", walking, statistics.median), ("Collected", collected, statistics.median)]:
            result[group+label] = round(fn(v[group] for v in samples) / MIB, 2)
    return result


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("directory", type=Path)
    ap.add_argument("rounds", type=int, nargs="?", default=4, choices=range(1,17))
    args = ap.parse_args()
    if os.name != "nt":
        ap.error("只支持 Windows 私有提交量的统计口径")
    output = args.directory/"memory.json"
    output.parent.mkdir(parents=True,exist_ok=True)
    digest = hashlib.sha256((ROOT/"dist/campus.js").read_bytes()).hexdigest()
    report = dict(app=digest, rounds=args.rounds, runs=[], complete=False, psutil=psutil.__version__,
                  units="MiB，采样明细为字节。缺进程的采样不计入统计。",
                  note="本次 Chrome 的进程私有提交量，含 GPU 进程的主机私有内存。显卡专用显存、系统共享页与手机物理内存均未测量。")
    def save():
        tmp = output.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(report, ensure_ascii=False, indent=1)+"\n", encoding="utf8")
        os.replace(tmp,output)
    command = ["node", str(ROOT/"tools/measure-campus.cjs"), str(args.rounds), "windows"]
    with subprocess.Popen(command, stdout=subprocess.PIPE, cwd=ROOT, text=True, encoding="utf8",
                          env={**os.environ, "CAMPUS_TEST_SOFTWARE":"0"}) as child:
        step = None
        try:
            for line in child.stdout:
                row = json.loads(line)
                if row["kind"] == "start":
                    assert step is None and row["app"] == digest
                    step = dict(key=row["key"], round=row["round"], sample=[])
                    assert row["version"] == report.setdefault("browser",row["version"])
                    report["runs"].append(step)
                elif row["kind"] == "sample":
                    step["sample"].append(snapshot(row))
                else:
                    assert row["kind"] == "end" and row["key"] == step["key"]
                    step.update({k:row[k] for k in ("boot","pose","events","js","after")})
                    step["summary"] = stats(step["sample"])
                    print(step["round"],step["key"],step["summary"],flush=True)
                    step = None
                    save()
        finally:
            save()
        if child.wait() or step is not None:
            raise RuntimeError("浏览器测试未能全部完成")
    runs = report["runs"]
    assert len(runs) == 4*args.rounds
    report["medians"] = {}
    for key in ("whole","bundled","split","phone"):
        group = [r["summary"] for r in runs if r["key"] == key]
        assert len(group) == args.rounds
        report["medians"][key] = {k:round(statistics.median(r[k] for r in group),2)
                                  for k in group[0] if k.startswith(("private","renderer"))}
    assert hashlib.sha256((ROOT/"dist/campus.js").read_bytes()).hexdigest() == digest
    report["complete"] = True
    save()
    print(report["medians"])


if __name__ == "__main__":
    main()
