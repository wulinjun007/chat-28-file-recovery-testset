排名前三是 fclones（80）、czkawka（78）、imagehash（78），三个都在本机对同一套测试集跑过，结果在 trials/t*_result.json。每次运行前后都对 out/testset 里全部文件算 SHA-256 做比对，确认没有改动任何文件。

| 试跑 | 仓库 | 做了什么 | 结果 | 状态 |
|---|---|---|---|---|
| t1 | pkolaczk/fclones 0.35.0（官方 Release 的 musl 二进制） | 只运行 group 子命令，输出 JSON，跟答案逐组比对；没有运行 remove / move / link | 8 组、9 个多余副本，跟答案完全一致；11ms；前后哈希不变 | 实测通过 |
| t2 | qarmin/czkawka 12.0.2（czkawka_cli） | dup -s hash 查精确重复，image 查相似图；不加 -D（删除）参数 | 精确重复 8 组，跟答案一致。第一次没加 -m 1，它默认跳过小文件，只找到 6 组，两组文本重复被漏掉。相似图用默认参数只把 1/5 个编辑件跟原图归到一组 | 实测通过（相似图默认参数只找出 1/5 个编辑件） |
| t3 | JohannesBuchner/imagehash 5.0.3 | 39 张图两两算 pHash 距离，阈值 10（建议值） | 5 个编辑件找到 4 个：缩小、转黑白距离 0，调亮、加红框距离 4。“裁剪后放大”距离 16，漏了。同时有 7 对不相关的照片距离 ≤10（误报），因为测试图是程序画的色块，构图很像 | 实测受限 |

复制运行：

~~~bash
python3 kit/make_testset.py out/testset --manifest data/testset.js   # 种子 20261217，可重复
python3 kit/find_duplicates.py out/testset                                 # 只读 SHA-256 分组
FCLONES=/path/to/fclones bash trials/t1_fclones.sh
CZKAWKA=/path/to/czkawka_cli bash trials/t2_czkawka.sh
pip install imagehash pillow && python3 trials/t3_imagehash.py
~~~

结论：精确重复用哈希就够了，三个工具和本站自己的脚本结果一致。编辑件是难点：感知哈希对裁剪不敏感，对构图相似的不同照片又会误报，所以“是不是编辑件”最后仍要人看。