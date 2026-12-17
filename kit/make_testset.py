#!/usr/bin/env python3
"""生成完全虚构的“家庭资料”测试集 + 答案（固定种子，可重复）。
用法：python3 kit/make_testset.py [输出目录，默认 out/testset] [--manifest data/testset.js]
只写入输出目录；不读取、不修改、不删除任何其它文件。所有人物、事件、金额均为虚构。"""
import hashlib, json, os, random, shutil, sys, io
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageOps

SEED = 20261217
OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "out/testset"
MAN = sys.argv[sys.argv.index("--manifest") + 1] if "--manifest" in sys.argv else None
FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
EVENTS = [  # (年份文件夹, 日期, 事件, 底色, 图形, 张数)
    ("2019-海边度假", "20190714", "海边度假", (86, 160, 196), "sun", 8),
    ("2020-外婆生日", "20201003", "外婆生日", (214, 120, 92), "cake", 8),
    ("2021-春节团圆", "20210212", "春节团圆", (176, 48, 44), "lantern", 8),
    ("2022-登山", "20220501", "登山", (92, 128, 84), "mountain", 6),
]
MISSING = {("20190714", 5), ("20210212", 4), ("20220501", 3)}  # 故意缺失的编号
rnd = random.Random(SEED)
try: font = ImageFont.truetype(FONT, 34, index=2)
except Exception: font = ImageFont.load_default()

def draw(ev, n):
    folder, date, name, bg, shape, _ = ev
    r = random.Random(f"{date}-{n}")
    im = Image.new("RGB", (640, 480), bg); d = ImageDraw.Draw(im)
    for _ in range(6):  # 背景色块，保证每张都不一样
        x, y = r.randint(0, 600), r.randint(0, 440); c = tuple(max(0, min(255, v + r.randint(-40, 40))) for v in bg)
        d.ellipse([x - 60, y - 60, x + 60, y + 60], fill=c)
    cx, cy = r.randint(180, 460), r.randint(150, 300)
    if shape == "sun": d.ellipse([cx - 50, cy - 50, cx + 50, cy + 50], fill=(255, 214, 90)); d.rectangle([0, 360, 640, 480], fill=(232, 210, 160))
    if shape == "cake": d.rectangle([cx - 80, cy, cx + 80, cy + 90], fill=(250, 236, 220)); [d.rectangle([cx - 60 + i * 30, cy - 40, cx - 52 + i * 30, cy], fill=(255, 240, 120)) for i in range(5)]
    if shape == "lantern": [d.ellipse([cx - 120 + i * 90, cy - 40, cx - 60 + i * 90, cy + 40], fill=(240, 60, 50), outline=(255, 210, 80), width=4) for i in range(3)]
    if shape == "mountain": d.polygon([(cx - 200, 400), (cx, cy - 80), (cx + 200, 400)], fill=(70, 90, 70)); d.polygon([(cx - 40, cy - 20), (cx, cy - 80), (cx + 40, cy - 20)], fill=(245, 245, 245))
    d.rectangle([0, 0, 640, 54], fill=(20, 20, 20)); d.text((16, 6), f"{name} · 第 {n} 张（虚构）", fill=(245, 245, 235), font=font)
    return im

def save_jpg(im, path, date, n, mtime):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    ex = Image.Exif(); ex[36867] = f"{date[:4]}:{date[4:6]}:{date[6:]} {10 + n % 8:02d}:{(n * 7) % 60:02d}:00"; ex[271] = "虚构相机"
    im.save(path, "JPEG", quality=85, exif=ex.tobytes()); os.utime(path, (mtime, mtime))

def ts(date, n): import datetime; return int(datetime.datetime(int(date[:4]), int(date[4:6]), int(date[6:]), 10 + n % 8).timestamp())

if os.path.exists(OUT): shutil.rmtree(OUT)  # 只清理本脚本自己的输出目录
files = []  # 答案：每个文件的真实身份
def add(path, role, photo=None, note="", of=None):
    files.append({"path": path, "role": role, "photo": photo, "of": of, "note": note})

orig = {}
for ev in EVENTS:
    folder, date, name, bg, shape, k = ev
    for n in range(1, k + 1):
        pid = f"{date}-{n:04d}"
        if (date, n) in MISSING: continue
        p = f"家庭相册/{folder}/IMG_{date}_{n:04d}.jpg"; im = draw(ev, n)
        save_jpg(im, os.path.join(OUT, p), date, n, ts(date, n)); orig[pid] = (p, im, ev, n); add(p, "original", pid)

def cp(src_pid, newpath, note):
    p = orig[src_pid][0]; dst = os.path.join(OUT, newpath); os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(os.path.join(OUT, p), dst); os.utime(dst, (1700000000 + len(files) * 3600,) * 2); add(newpath, "exact_dup", src_pid, note, of=p)
# 精确重复（字节完全相同）：6 组、7 个多余副本
cp("20190714-0002", "手机备份/IMG_20190714_0002.jpg", "备份文件夹里的同名副本")
cp("20190714-0006", "家庭相册/2019-海边度假/IMG_20190714_0006 (1).jpg", "下载时自动加的 (1)")
cp("20201003-0003", "微信图片_20201005113012.jpg", "聊天软件另存，改了名")
cp("20201003-0003", "手机备份/微信图片_20201005113012.jpg", "同一张又备份了一次")
cp("20210212-0001", "家庭相册/2021-春节团圆/副本 IMG_20210212_0001.jpg", "系统复制自动加“副本”")
cp("20210212-0007", "U盘导入/DCIM/IMG_20210212_0007.jpg", "U 盘导入的原样副本")
cp("20220501-0002", "桌面杂物/登山照.jpg", "改成中文名的副本")

def edit(src_pid, newpath, how, note):
    _, im, ev, n = orig[src_pid]; e = im
    if how == "crop": e = im.crop((80, 60, 560, 420)).resize((640, 480))
    if how == "bright": e = ImageEnhance.Brightness(im).enhance(1.35)
    if how == "small": e = im.resize((320, 240))
    if how == "gray": e = ImageOps.grayscale(im).convert("RGB")
    if how == "mark": e = im.copy(); ImageDraw.Draw(e).rectangle([4, 4, 635, 475], outline=(230, 60, 50), width=10)
    save_jpg(e, os.path.join(OUT, newpath), ev[1], n, ts(ev[1], n) + 86400 * 30); add(newpath, "edited", src_pid, note, of=orig[src_pid][0])
# 编辑件（内容改过，哈希不同）：5 个
edit("20190714-0001", "家庭相册/2019-海边度假/IMG_20190714_0001_edited.jpg", "crop", "裁剪后放大")
edit("20201003-0002", "家庭相册/2020-外婆生日/IMG_20201003_0002_v2.jpg", "bright", "调亮")
edit("20201003-0005", "发朋友圈用/生日小图.jpg", "small", "缩小到 320×240")
edit("20210212-0003", "家庭相册/2021-春节团圆/IMG_20210212_0003 最终版.jpg", "gray", "转黑白，文件名却叫“最终版”")
edit("20220501-0004", "家庭相册/2022-登山/IMG_20220501_0004.JPG", "mark", "加了红框，只把扩展名改大写，最容易被当成原件")

def misfile(src_pid, newpath, note):
    old = orig.pop(src_pid); src = os.path.join(OUT, old[0]); dst = os.path.join(OUT, newpath)
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.move(src, dst)
    for f in files:
        if f["path"] == old[0]: f.update(path=newpath, role="misfiled", note=note)
    for f in files:
        if f.get("of") == old[0]: f["of"] = newpath
    orig[src_pid] = (newpath,) + old[1:]
# 归档错误（原件，但放错地方或名字不对）：4 个
misfile("20201003-0007", "家庭相册/2019-海边度假/IMG_20201003_0007.jpg", "2020 生日的照片放进了 2019 文件夹")
misfile("20210212-0005", "家庭相册/2022-登山/asdfghjkl.jpg", "随手乱打的文件名，内容是 2021 春节")
misfile("20190714-0008", "家庭相册/2019-海边度假/IMG_20180714_0008.jpg", "文件名年份写成 2018，EXIF 是 2019")
misfile("20220501-0005", "截图/Screenshot_2023-03-02.jpg", "名字像截图，其实是 2022 登山原片")

# 文档：版本链与重复
DOCS = [
 ("家庭文档/2023预算_草稿.txt", "doc_old", "2023 家庭预算（草稿，虚构）\n房租 3000\n伙食 2000\n交通 400\n合计 5400\n"),
 ("家庭文档/2023预算_v2.txt", "doc_old", "2023 家庭预算 v2（虚构）\n房租 3000\n伙食 1800\n交通 400\n保险 300\n合计 5500\n"),
 ("家庭文档/2023预算_最终.txt", "doc_final", "2023 家庭预算 最终（虚构）\n房租 3000\n伙食 1800\n交通 450\n保险 300\n合计 5550\n"),
 ("家庭文档/2023预算_最终_改.txt", "doc_latest", "2023 家庭预算 最终_改（虚构）\n房租 3000\n伙食 1800\n交通 450\n保险 300\n兴趣班 600\n合计 6150\n"),
 ("家庭文档/旅行计划.md", "doc_final", "# 2024 国庆旅行计划（虚构）\n- D1 出发\n- D2 古镇\n- D3 返程\n"),
 ("家庭文档/travel_plan_old.md", "doc_old", "# 旅行计划（旧，虚构）\n- D1 出发\n- D2 爬山\n"),
]
for i, (p, role, text) in enumerate(DOCS):
    dst = os.path.join(OUT, p); os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, "w", encoding="utf-8").write(text)
    os.utime(dst, (1690000000 + i * 86400,) * 2); add(p, role, None, "")
for src, newp, note in [("家庭文档/2023预算_最终.txt", "桌面杂物/新建文本文档.txt", "内容与“最终”一模一样"), ("家庭文档/旅行计划.md", "家庭文档/旅行计划 - 副本.md", "系统复制")]:
    shutil.copyfile(os.path.join(OUT, src), os.path.join(OUT, newp)); os.utime(os.path.join(OUT, newp), (1695000000,) * 2); add(newp, "exact_dup", None, note, of=src)

# 校验：计算哈希、大小、时间，生成答案
for f in files:
    full = os.path.join(OUT, f["path"]); b = open(full, "rb").read()
    f["sha256"] = hashlib.sha256(b).hexdigest(); f["size"] = len(b); f["mtime"] = int(os.path.getmtime(full))
    if f["path"].lower().endswith(".jpg"):
        im = Image.open(full); f["w"], f["h"] = im.size; ex = im.getexif(); f["exif"] = ex.get(36867)
groups = {}
for f in files: groups.setdefault(f["sha256"], []).append(f["path"])
dupGroups = [sorted(v) for v in groups.values() if len(v) > 1]
missing = sorted(f"{d}-{n:04d}" for d, n in MISSING)
key = {"seed": SEED, "files": len(files), "exactDupGroups": len(dupGroups), "extraCopies": sum(len(g) - 1 for g in dupGroups),
       "edited": sum(f["role"] == "edited" for f in files), "misfiled": sum(f["role"] == "misfiled" for f in files), "missing": missing,
       "events": [{"folder": e[0], "date": e[1], "name": e[2], "count": e[5]} for e in EVENTS]}
os.makedirs(os.path.join(OUT, "_答案"), exist_ok=True)
json.dump({"key": key, "files": files, "dupGroups": dupGroups}, open(os.path.join(OUT, "_答案", "answer_key.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if MAN:
    os.makedirs(os.path.dirname(MAN) or ".", exist_ok=True)
    open(MAN, "w", encoding="utf-8").write("/* 由 kit/make_testset.py 生成（种子 %d）。完全虚构的测试集清单与答案。 */\nvar TESTSET = %s;\nif (typeof module !== 'undefined') module.exports = { TESTSET };\n" % (SEED, json.dumps({"key": key, "files": files, "dupGroups": dupGroups}, ensure_ascii=False)))
print(json.dumps(key, ensure_ascii=False))
