# 逐文件来源及授权

本题 v1 独立设计，原创部分由交付方用 AI 辅助编写与验证，适用 [原创使用许可](LICENSE.md)，允许公开、AI 模型训练、评测、修改与加工。无真实生产数据、客户记录、用户账号、外部素材库或有效凭证。所有关卡数值均为设计用虚构参数。截图取自本地游戏内容区域，渲染文字使用设备系统字体，不分发字体文件。音效为短暂振荡器与衰减包络合成的单次敲击，无录音、歌曲、音乐片段。

**引擎来源**　Richard Davey、Phaser Studio Inc. 的 [Phaser 3.90.0 版本源码](https://github.com/phaserjs/phaser/tree/v3.90.0)，取自 [npm phaser 3.90.0 分发包](https://www.npmjs.com/package/phaser/v/3.90.0)。直接复制 dist/phaser.min.js 和 LICENSE.md，仅改本地文件名。SHA-256 见下表。第三方 MIT 许可允许使用、复制、修改和再分发，随副本保留版权及许可全文。自编绘制与判定无其他第三方运行时。

|文件|来源与版本 / 修改|许可|
|---|---|---|
| `engine/phaser-3.90.0.min.js` | Phaser 3.90.0，原样。e92ddef111ba42e92d316979c732311757093688ea1810591cb7aa2858eba7a7 | MIT |
| `engine/PHASER-LICENSE.md` | 引擎许可原文。080f3d5539e766bb556df5b8e86c4f5d581ece35c692b80956ca352b84d29134 | MIT |
| `README.md` | v1 原创运行入口 | 原创许可 |
| `ENV.md` | v1 依赖与复现实测说明 | 原创许可 |
| `TASK.md` | v1 原始题目和数值约束 | 原创许可 |
| `PLAY.md` | v1 试玩操作和评分说明 | 原创许可 |
| `LICENSE.md` | 本题原创部分授权文本 | 原创许可 |
| `SOURCES.md` | 本清单 | 原创许可 |
| `design/LOG.md` | 设计和 Agent 试玩记录，基于本地实际试跑 | 原创许可 |
| `rubric.csv` | v1 三条原始编号、行动和通过阈值 | 原创许可 |
| `starter/index.html` | v1 独立起始界面 | 原创许可 |
| `starter/level.js` | v1 自设波次、路径和设施参数 | 原创许可 |
| `starter/solution.js` | v1 待实现的漏鹭函数 | 原创许可 |
| `starter/start.js` | v1 独立首屏与输入 | 原创许可 |
| `reference/index.html` | v1 游戏结构、手写矢量符号 | 原创许可 |
| `reference/level.js` | 与本题起始版相同的静态题目参数 | 原创许可 |
| `reference/rules.js` | v1 判定、帧时钟与操作日志 | 原创许可 |
| `reference/game.js` | v1 Phaser 场景、动效、敲击合成和输入 | 原创许可 |
| `reference/art.js` | v1 使用几何曲线生成的荷叶、水面、白鹭、铃扇、鱼苗等 | 原创许可 |
| `reference/style.css` | v1 横竖屏界面 | 原创许可 |
| `build.cjs` | v1 单页导出，嵌入引擎原许可 | 原创许可 |
| `verify.cjs` | v1 实际判定测试与轨迹比对 | 原创许可 |
| `examples.json` | 本题自定四组函数用例 | 原创许可 |
| `traces.json` | 本题胜、败、定量三条路线预置值 | 原创许可 |
| `report.json` | verify.cjs 实际输出 | 原创许可 |
| `evidence/test-log.json` | 本地副本通过、故意失败及还原记录 | 原创许可 |
| `evidence/map.html` | 本题截图的十处标注，保留原图 | 原创许可 |
| `evidence/before-pair.png` | 首轮实测，修正前资源提示 | 原创许可 |
| `evidence/after-warning.png` | 修正后提示移到底栏 | 原创许可 |
| `evidence/end-1280-win.png` | 实玩八波胜局截图 | 原创许可 |
| `evidence/end-960-loss.png` | 实玩空场败局截图 | 原创许可 |
| `evidence/mobile-wind.png` | 390×844 浏览器触控模拟截图 | 原创许可 |
| `evidence/ready-1280.png` | 1280×720 开局截图 | 原创许可 |
| `evidence/ready-960.png` | 960×540 开局截图 | 原创许可 |
| `evidence/starter.png` | 独立起始工程实测截图 | 原创许可 |
| `evidence/tally-1280-check.png` | 1280×720 单铃小结实测截图 | 原创许可 |
| `evidence/tally-960-check.png` | 960×540 单铃小结实测截图 | 原创许可 |
