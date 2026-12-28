# 运行、隔离与验收

## 依赖表

|项目|版本或要求|用途|
|---|---|---|
|桌面 Chrome|开启 WebGL 2、Canvas 2D、JavaScript 和本地文件读取能力|建议页面缩放 100%。实测使用 Chromium 158 内核，支持 WebGL2RenderingContext|
|Phaser|3.90.0，Richard Davey / Phaser Studio Inc.，MIT|随附 engine/phaser-3.90.0.min.js，版权全文见同目录 PHASER-LICENSE.md|
|Python|3.9 或以上，实测 3.9.6|标准库提供本地静态服务|
|Node.js|24，实测 24.22.2|只用内建模块进行验收、打包|
|网络与权限|仅回环地址 127.0.0.1，验收时根目录可写|无账号、后端、外部字体、遥测、在线资源或安装步骤|

使用系统中文字体。所有贴图由本地代码绘制。Phaser 3 默认走其 Canvas 渲染器，避免某些机器的着色器冷启动延迟。也可以在参考版路径追加 `?renderer=gl` 让 Phaser 自动选择 WebGL 或回退。WebGL 2 能力开启时，该版本的 Phaser 仍可能自行选择 WebGL 1 上下文。测试默认路径即可。

## 从干净目录启动

解压，进入含 README.md 的根目录，在第一个终端执行以下命令，保留窗口。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

1. 在同一台设备打开 <http://127.0.0.1:8000/starter/>。按 1、F、2、空格会看到 `escapeCount(16, 2, 3, 2)` 待实现。按 N 预览下一波，R 复原。隔离检查时只复制 starter/ 与 engine/ 到新目录，在那里重新启动同一命令即可。不要向答题者泄露参考目录。
2. 在完整包根目录启动服务，单独打开 <http://127.0.0.1:8000/reference/>。打开 <http://127.0.0.1:8000/evidence/map.html> 对照。按 PLAY.md 复核。浏览器应只向回环地址请求组件，无跨域依赖。用 Ctrl+C 结束服务。
3. 断开外网时保留回环网络再刷新。浏览器开发工具的强制离线模式有时连本地 HTTP 也会拦截，此时直接打开解压出的 reference/index.html 或 starter/index.html，禁用缓存后离线刷新。也可执行 `node build.cjs --single pond.html` 生成一个新 HTML 供离线试玩。文件名需未占用，打包程序会保留引擎许可。
4. 回到浏览器前台测试。焦点离开页面导致页面隐藏时会自动暂停飞行，按 P 恢复。正常一倍速每秒 30 逻辑帧。极端卡顿单次只补 200 毫秒，慢设备仍按相同帧序推进。可在控制台读 `ReedWatch.inspect()`，查看 phase、clock、step、log、commands、finishCount。快照的 round 从 0 开始，日志的 wave 从 1 开始。

## 可执行测试

在第二个终端进入同一根目录执行 `node verify.cjs`。等待状态码 0。标准输出与新写入的 report.json 相同。文件中的 pass 为 true，每个 results 项都有 req、id 和 pass。win、loss、probe 还提供逐波列值、实际有效操作和时间点。帧号完全可重放，不依赖系统时间。可先将标准输出重定向至另一个文件再用 cmp 校对。

完整包测试用于未修改的参考分发版，包含起始空函数和关卡同步检查。只测玩家提交的函数，可把完成的 solution.js 放在另一份 starter/ 里，运行下面的独立命令。起始空实现应失败。

```sh
node -e "const f=require('./starter/solution.js').escapeCount;for(const t of require('./examples.json')){const a=f(...t.args);console.log(t.id,t.expected,a);if(a!==t.expected)process.exitCode=1}"
```

**故意失败测试**　在完整包副本里保存 examples.json 原件，单独把 T2 的 expected 从 6 改为 7，再运行 `node verify.cjs`。应为 pass=false，T2 actual=6、expected=7，进程退出 1，其他样例仍通过。还原原件复跑，全部通过。不要把错误副本混入交付物。见 [实际日志](evidence/test-log.json)。

R1 结构检查无法判断遮挡与字形。必须按 PLAY.md 在浏览器复核。报告不代替真人或 Agent 的界面验收。
