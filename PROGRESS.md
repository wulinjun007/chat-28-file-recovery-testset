# 进度（28-file-recovery-testset）

- [x] 重读 BRIEF.md；风格已登记 STYLES_CLAIMED.md（16:47 上海时间）
- [x] 2 张 AI 图已生成并包成 SVG（media/hero-ai、sketch-ai），不再重生成（16:47）
- [x] kit/make_testset.py 生成 47 个虚构文件 + 答案；kit/find_duplicates.py 只读检出 8 组/9 个多余副本，与答案一致（16:55）
- [x] 试跑 t1 fclones（8 组一致、只读）、t2 czkawka（见结果）、t3 imagehash（编辑件 4/5、误报 7）（16:56）
- [x] samples/verified-repos.json 打分完成（16:57）
- [x] 引擎 lib/recover.js + 单测（发现：只看文件名的缺口检测 12 个疑似、真缺失 3 个）（16:58）
- [x] data/thumbs.js 缩略图（16:58）
- [x] 每仓 SVG + 三分支图（16:59）
- [x] 模板/样式/app、ui 29/29、R1–R5、_content/TRIALS/README/LICENSE（17:11）
- [i] 17:11 误把 make_testset.py --help 当帮助运行，它按默认参数重写了 out/testset；已核对 47 个文件哈希与 mtime 和清单完全一致（固定种子），无影响
- [!] 17:27 未认证 curl 查询 GitHub API 返回 403（API rate limit exceeded，reset 17:47:17），chat-28 还没建仓；按提示等到重置后先查再建
- [x] 18:27 现状核对：28 仓库仍不存在（API 404），API 额度已恢复
- [x] 建仓 chat-28 成功（18:29）
- [x] main 首推 b6f3d8e（18:29）
- [x] gh-pages 分支已建（18:29）
- [x] Pages 上线 HEAD 检查 + 线上 UI 测试（18:31）
- [x] main 二推 f694c1a（18:34）
- [x] gh-pages 二推 5d48eee（18:34）
