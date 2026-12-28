# 鱼塘赶鹭阵 · Reedwatch

一题 Phaser 3 困难塔防。三处浅滩、八波白鹭，守住至少一尾鱼苗。建铃决定基础拦截，扇的位置决定额外响数。每波窄口会变，余苇可以带到下一波。

![参考版首屏](evidence/ready-960.png)

## 运行

在本目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`。先打开 [起始版](http://127.0.0.1:8000/starter/)，再打开 [参考版](http://127.0.0.1:8000/reference/)。无需安装包或访问外网。点击 A 放铃，选扇后点击 B 中洲，再点开波。等待指针进入金色区域，按 F 借风。按 H 查看完整规则。

## 文件导览

|使用者|入口|产出|
|---|---|---|
|答题者|[TASK.md](TASK.md) · [起始页](starter/index.html) · [待实现函数](starter/solution.js)|一题可独立完成的原始需求和输入|
|运行者|[ENV.md](ENV.md) · [成品](reference/index.html) · [关卡](reference/level.js) · [判定](reference/rules.js)|本地服务、单文件导出和断网检查|
|验收者|[PLAY.md](PLAY.md) · [rubric.csv](rubric.csv) · [标注图](evidence/map.html)|实玩路径、判分标准、视觉对照|
|测试者|[verify.cjs](verify.cjs) · [样例](examples.json) · [轨迹](traces.json) · [报告](report.json)|执行 `node verify.cjs`，逐波结果及正反测试|
|审阅者|[研发与试玩](design/LOG.md) · [来源与许可](SOURCES.md) · [授权](LICENSE.md)|设计决策、修正证据和逐文件出处|

总分 100 分。可执行测试覆盖规则、状态机和页面结构。最终判分还需打开参考版，按 PLAY.md 核验视觉与输入。
