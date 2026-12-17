# chat-28-file-recovery-testset

资料寻找测试台：一套完全虚构、可重复生成的家庭相册与文档测试集（47 个文件，带标准答案），加上计时寻找测试，记录用时、找错率、遗漏率。另有只读检查自己文件夹的小工具：在浏览器里算哈希，不上传、不删除。

- 在线：https://wulinjun007.github.io/chat-28-file-recovery-testset/
- 报告：report.md（网页 #report）
- 需求来源：用户 Grok 对话，未独立核验。对话结尾出现过“Too many in progress”提示；对话里说的 /workspace/artifacts/… 文件和“7 组精确重复”无法核对，本仓库的测试集是重新生成的。

## 使用

~~~bash
python3 kit/make_testset.py out/testset --manifest data/testset.js   # 生成测试集（种子 20261217）
python3 kit/find_duplicates.py out/testset                                 # 只读查重
node tests/recover.test.cjs                                                # 引擎单测
node tests/ui.cjs http://127.0.0.1:8728/                                   # 交互测试，需要 Playwright
~~~

许可：MIT。
