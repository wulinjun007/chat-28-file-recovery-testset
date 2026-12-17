#!/usr/bin/env python3
"""只读重复检测：按大小预筛 + SHA-256 分组，打印重复组和“建议保留”。不移动、不删除、不改名任何文件。
用法：python3 kit/find_duplicates.py <目录> [--json 输出.json]"""
import hashlib, json, os, re, sys
root = sys.argv[1] if len(sys.argv) > 1 else "."
NOISE = re.compile(r"副本|copy|\(\d+\)|（\d+）|backup|备份|微信图片|新建", re.I)
by_size = {}
for d, _, fs in os.walk(root):
    for f in fs:
        p = os.path.join(d, f)
        if os.path.islink(p): continue
        by_size.setdefault(os.path.getsize(p), []).append(p)
groups = {}
for size, ps in by_size.items():
    if len(ps) < 2: continue
    for p in ps:
        h = hashlib.sha256(open(p, "rb").read()).hexdigest(); groups.setdefault(h, []).append(p)
out = []
for h, ps in groups.items():
    if len(ps) < 2: continue
    # 建议保留：名字里没有“副本/(1)/备份”等噪声 → 修改时间最早 → 路径最短（只是建议，需人工确认）
    keep = sorted(ps, key=lambda p: (bool(NOISE.search(os.path.basename(p))) or "备份" in p, os.path.getmtime(p), len(p)))[0]
    out.append({"sha256": h[:12], "files": sorted(os.path.relpath(p, root) for p in ps), "suggestKeep": os.path.relpath(keep, root)})
out.sort(key=lambda g: g["files"][0])
for g in out: print("组", g["sha256"], "建议保留:", g["suggestKeep"]); [print("   ", f) for f in g["files"]]
print(f"共 {len(out)} 组精确重复，多余副本 {sum(len(g['files']) - 1 for g in out)} 个。未删除任何文件。")
if "--json" in sys.argv: json.dump(out, open(sys.argv[sys.argv.index("--json") + 1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
