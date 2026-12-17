更新于 2026-12-17 18:31 上海时间。本节只放验证结果，命令都可复制重跑。

| 项 | 结果 | 命令 / 证据 |
|---|---|---|
| 引擎单测 | 26 / 26 通过 | node tests/*.test.cjs → tests/unit_result.json |
| 交互测试（本地） | 29 / 29 通过 | node tests/ui.cjs http://localhost:PORT/ → tests/ui_result.json |
| 交互测试（线上） | 28 / 29 通过 | node tests/ui.cjs https://wulinjun007.github.io/chat-28-file-recovery-testset/ |
| 试跑 t1（fclones 0.35.0） | 实测通过 | trials/t1_result.json |
| 试跑 t2（czkawka_cli 12.0.2） | 实测通过（相似图默认参数只找出 1/5 个编辑件） | trials/t2_result.json |
| 试跑 t3（imagehash 5.0.3 (phash)） | 实测受限 | trials/t3_result.json |
| 部署 | main b6f3d8e · gh-pages b6f3d8e（Pages 只从 gh-pages 提供，含 .nojekyll）。这是本次更新前的最终提交；更新本行会产生新提交，以仓库最新提交为准 | GitHub 连接器 pushFiles（整批一次提交，未逐文件上传） |

### curl HEAD

```
# curl -sI，2026-12-17 18:30 上海时间
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/.nojekyll
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/index.html
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/app.js
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/styles.css
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/report.md
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/README.md
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/LICENSE
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/iterations/ROUND_LOG.md
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/media/branches.svg
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/media/hero-ai.svg
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/media/sketch-ai.svg
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/media/repos/01.svg
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/samples/verified-repos.json
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/lib/recover.js
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/data/testset.js
200 https://wulinjun007.github.io/chat-28-file-recovery-testset/data/thumbs.js
```

### 说明

- 插图为二进制 JPEG，连接器只能推送文本，所以把压缩后的图以 data URI 包进 media/hero-ai.svg、media/sketch-ai.svg（仍是同一张 AI 生成图）；原图与截图保留在本地 /workspace/chat-sites/28-file-recovery-testset/，没有上传。
- GitHub 读取（仓库核验）走连接器，无法直接套 shell 的 flock，改为同一单元内串行、每次间隔 ≥1.1 秒；推送期间由后台进程持有 /tmp/sidebiz-github.lock 与 /tmp/sidebiz-push.lock，浏览器测试套 /tmp/sidebiz-browser.lock。
- trials/node_modules 未推送；重跑请先 npm i。
