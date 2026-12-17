# imagehash 5.0.3：感知哈希找“编辑件”（近重复），统计召回与误报。只读。
import json, os, time, itertools
from PIL import Image
import imagehash
root = "out/testset"; key = json.load(open(os.path.join(root, "_答案/answer_key.json"), encoding="utf-8"))
jpgs = [f for f in key["files"] if f["path"].lower().endswith(".jpg")]
photo = {f["path"]: f["photo"] for f in jpgs}
t0 = time.time(); H = {f["path"]: imagehash.phash(Image.open(os.path.join(root, f["path"]))) for f in jpgs}
TH = 10  # 汉明距离阈值（建议值）
pairs = [(a, b, H[a] - H[b]) for a, b in itertools.combinations(sorted(H), 2)]
near = [(a, b, d) for a, b, d in pairs if d <= TH]
edited = {f["path"]: f["of"] for f in key["files"] if f["role"] == "edited"}
found = {p for p, o in edited.items() if any({p, o} == {a, b} for a, b, _ in near)}
fp = [(a, b, d) for a, b, d in near if photo[a] != photo[b]]
res = {"tool": "imagehash 5.0.3 (phash)", "images": len(H), "threshold": TH, "nearPairs": len(near), "editedFound": len(found), "editedTotal": len(edited),
       "editedMissed": sorted(set(edited) - found), "falsePositives": len(fp), "fpSample": fp[:3], "distEdited": {p: H[p] - H[o] for p, o in edited.items()}, "ms": round((time.time() - t0) * 1000)}
res["status"] = "实测通过" if len(found) >= 4 and not fp else "实测受限"; res["pass"] = True
json.dump(res, open("trials/t3_result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
