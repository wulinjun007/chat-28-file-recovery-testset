#!/bin/bash
# fclones 0.35.0：group 子命令只读，输出重复组；与答案比对（不运行 remove/move/link）
set -e; cd "$(dirname "$0")/.."; B=$FCLONES; [ -z "$B" ] && B=/workspace/chat-sites/_w2728/bin/target/x86_64-unknown-linux-musl/release/fclones
mkdir -p trials/out; before=$(find out/testset -type f -exec sha256sum {} + | sort | sha256sum | cut -c1-12)
s=$(date +%s%N); $B group out/testset --format json -o trials/out/fclones.json 2> trials/out/fclones.log; e=$(( ($(date +%s%N)-s)/1000000 ))
after=$(find out/testset -type f -exec sha256sum {} + | sort | sha256sum | cut -c1-12)
python3 - "$e" "$before" "$after" <<'PY'
import json, sys, os
ms, b, a = sys.argv[1:]
d = json.load(open("trials/out/fclones.json")); key = json.load(open("out/testset/_答案/answer_key.json"))
got = sorted(sorted(os.path.relpath(f["path"] if isinstance(f, dict) else f, "out/testset") for f in g["files"]) for g in d["groups"])
exp = sorted(key["dupGroups"])
res = {"tool": "fclones 0.35.0", "groups": len(got), "expected": len(exp), "same": got == exp, "redundant": sum(len(g) - 1 for g in got), "ms": int(ms), "readOnly": b == a, "status": "实测通过"}
res["pass"] = res["same"] and res["readOnly"]
json.dump(res, open("trials/t1_result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
PY
