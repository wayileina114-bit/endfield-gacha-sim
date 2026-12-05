# 终末地·寻访模拟器 (Arknights: Endfield Gacha Simulator)

非官方《明日方舟：终末地》抽卡模拟器——桌面版（解压即用）+ 安卓 APK（离线内核），数据来自官方公告与社区 Wiki 交叉验证。

> 仅供学习交流与概率体验，与鹰角网络（Hypergryph）无关联；所有概率与规则以游戏内官方公示为准。

## 功能

- **卡池模拟**：收录公测以来的历史卡池和 1.7 小刻 / 恣游申领，含基础/启程/特殊池；软保底 P(n)=0.8%+5%×(n−65)、80 硬保底、跨池继承、单池 120 井、240 信物循环、加急十连等已实现规则
- **官方数据同步**：登录鹰角通行证（密码 / 短信验证码 / 官方 App 扫码），自动拉取真实寻访记录，本地算法分析（保底推断、欧非百分位、保底结构、消费折算）与未来预测（蒙特卡洛）
- **统计与规划**：抽卡历史、欧非评级、期望规划计算器、充值换算
- **图鉴**：干员配装 / 基质 / 材料刷取地点
- **卡池自动更新**：桌面版启动时自动抓取官方新卡池公告
- **隐私**：凭据仅内存直转官方服务器，不保存账号密码；抽卡记录仅存本机

## 使用

### 桌面版（Windows）
打开 [GitHub Releases](https://github.com/wayileina114-bit/endfield-gacha-sim/releases)，获取对应版本的 Windows 便携包。解压后双击 `start.bat`，浏览器打开 http://127.0.0.1:3276 。若下载的是源码包，请先安装 Node 18+，运行 `node server.js`。

### 安卓 APK
从对应 [Release](https://github.com/wayileina114-bit/endfield-gacha-sim/releases) 下载并行版 APK（`com.endfield.gacha.standalone`，Android 7+）。它可覆盖 v1.0.1 的同签名并行包，不能覆盖旧包 `com.endfield.gacha`；不要为升级卸载旧包，以免丢失本地存档。模拟内核可离线使用，官方记录同步按需联网。

1.7 新编号重构场次带有独立的跨场累积规则；本次未加入这类场次的模拟，避免按普通池误算。

## 构建

### 桌面版
零依赖：`runtime\node.exe server.js`（或任意 Node 18+）。打包：`tools\make-package.ps1`。

### 安卓 APK
无需 Android Studio / Gradle，手工流水线：JDK 17+ + Android build-tools/platform（sdkmanager 安装）：

```bat
tools\gen-icon.py          # 生成启动图标（Pillow）
runtime\node.exe tools\build-apk.js
```

流水线：`build-apk-runtime.js` 生成离线内核（引擎打包 + 数据内嵌 + fetch 拦截适配器）→ aapt2 → javac → d8 → zipalign → apksigner。产物 `android\build\endfield-gacha-sim.apk`。详见 `android/README.md`。

### 测试
```bat
npm test
```

## 目录结构

```
├── server.js            # 桌面版零依赖服务（node:http）
├── src/engine/          # 抽卡引擎（纯函数、可注入 RNG）
├── src/official/        # 官方接口链路与数据分析
├── public/              # 前端（原生 ESM 单页，HUD 终端风）
├── android/             # APK 工程（WebView 壳 + 离线内核）
├── data/                # 卡池/干员/规则/经济/图鉴数据（含来源标注 SOURCES.md）
└── tools/               # 构建、打包、验收脚本
```

## 数据来源

官方寻访公告（endfield.hypergryph.com）、游戏内公示概率、BWiki / Gamekee 等社区整理；全部来源 URL 与「待核实」项见 `data/SOURCES.md`。启动时自动同步官方新卡池（桌面版）。

## License

仅供学习交流，禁止商用；数据版权归原作者所有。

## Local server security
The desktop server binds to loopback. API CORS is limited to the local app origin and null for file/WebView clients; cross-site origins and preflight requests are rejected. Official login tokens and synced records are ignored by Git via .gitignore.

## 本地服务安全
桌面服务仅绑定回环地址。API 的 CORS 只允许本地回环来源和 file/WebView 的 null 来源，跨站来源及预检请求会被拒绝。官方登录令牌与同步记录已加入 .gitignore，不会纳入版本库。
