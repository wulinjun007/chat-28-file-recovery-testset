#!/bin/bash
# czkawka_cli 12.0.2：dup（精确重复，hash 模式；-m 1 关掉默认的最小文件大小，否则小文本文件会被跳过）+ image（相似图），不加 -D，不删除任何文件
set -e; cd "$(dirname "$0")/.."; B=$CZKAWKA; [ -z "$B" ] && B=/workspace/chat-sites/_w2728/bin/czkawka_cli
mkdir -p trials/out; before=$(find out/testset -type f -exec sha256sum {} + | sort | sha256sum | cut -c1-12)
s=$(date +%s%N); $B dup -d "$PWD/out/testset" -s hash -m 1 -C trials/out/czk_dup.json > trials/out/czk_dup.log 2>&1 || true
$B image -d "$PWD/out/testset" -C trials/out/czk_img.json > trials/out/czk_img.log 2>&1 || true; e=$(( ($(date +%s%N)-s)/1000000 ))
after=$(find out/testset -type f -exec sha256sum {} + | sort | sha256sum | cut -c1-12)
python3 - "$e" "$before" "$after" <<'PY'
import json, sys, os
ms, b, a = sys.argv[1:]
key = json.load(open("out/testset/_答案/answer_key.json")); root = os.path.abspath("out/testset")
def groups(f):
    if not os.path.exists(f): return []
    d = json.load(open(f)); gs = []
    def walk(o):
        if isinstance(o, list) and o and all(isinstance(x, dict) and "path" in x for x in o): gs.append(sorted(os.path.relpath(x["path"], root) for x in o)); return
        if isinstance(o, dict): [walk(v) for v in o.values()]
        if isinstance(o, list): [walk(v) for v in o]
    walk(d); return gs
dup = sorted(groups("trials/out/czk_dup.json")); img = groups("trials/out/czk_img.json")
edited = {f["path"]: f["of"] for f in key["files"] if f["role"] == "edited"}
found = [p for p, o in edited.items() if any(p in g and o in g for g in img)]
res = {"tool": "czkawka_cli 12.0.2", "dupGroups": len(dup), "dupSame": dup == sorted(key["dupGroups"]), "imageGroups": len(img), "editedFound": len(found), "editedTotal": len(edited),
       "editedMissed": sorted(set(edited) - set(found)), "ms": int(ms), "readOnly": b == a, "note": "第一次未加 -m 1 时只找到 6 组（默认跳过小文件，两组文本重复漏掉）"}
res["status"] = ("实测通过（相似图默认参数只找出 %d/5 个编辑件）" % len(found)) if res["dupSame"] and res["readOnly"] else "实测受限"; res["pass"] = res["readOnly"]
json.dump(res, open("trials/t2_result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
PY
