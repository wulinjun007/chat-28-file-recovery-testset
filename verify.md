更新于 2026-12-17 17:11 上海时间。本节只放验证结果，命令都可复制重跑。

| 项 | 结果 | 命令 / 证据 |
|---|---|---|
| 引擎单测 | 26 / 26 通过 | node tests/*.test.cjs → tests/unit_result.json |
| 交互测试（本地） | 29 / 29 通过 | node tests/ui.cjs http://localhost:PORT/ → tests/ui_result.json |
| 交互测试（线上） | 部署后补 | node tests/ui.cjs https://wulinjun007.github.io/chat-28-file-recovery-testset/ |
| 试跑 t1（fclones 0.35.0） | 实测通过 | trials/t1_result.json |
| 试跑 t2（czkawka_cli 12.0.2） | 实测通过（相似图默认参数只找出 1/5 个编辑件） | trials/t2_result.json |
| 试跑 t3（imagehash 5.0.3 (phash)） | 实测受限 | trials/t3_result.json |
| 部署 | 部署后补 | GitHub 连接器 pushFiles（整批一次提交，未逐文件上传） |

### curl HEAD

```
（部署后补）
```

### 说明

- 插图为二进制 JPEG，连接器只能推送文本，所以把压缩后的图以 data URI 包进 media/hero-ai.svg、media/sketch-ai.svg（仍是同一张 AI 生成图）；原图与截图保留在本地 /workspace/chat-sites/28-file-recovery-testset/，没有上传。
- GitHub 读取（仓库核验）走连接器，无法直接套 shell 的 flock，改为同一单元内串行、每次间隔 ≥1.1 秒；推送期间由后台进程持有 /tmp/sidebiz-github.lock 与 /tmp/sidebiz-push.lock，浏览器测试套 /tmp/sidebiz-browser.lock。
- trials/node_modules 未推送；重跑请先 npm i。
