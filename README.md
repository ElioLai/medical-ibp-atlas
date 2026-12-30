# Medical IBP Atlas · 有创血压互动实验室

从凝胶剖面和分体式隔膜看压力怎样传到感压元件，再用虚拟表笔量出电阻桥的毫伏输出。适合有创血压传感器与监护设备的台架培训。

**[打开在线实验室](https://eliolai.github.io/medical-ibp-atlas/)** · [一小时带教路线](docs/guide.md) · [版本说明](https://github.com/ElioLai/medical-ibp-atlas/releases/latest) · [许可条款](LICENSE)

**离线下载**　[Windows 免安装版 EXE](https://github.com/ElioLai/medical-ibp-atlas/releases/latest/download/IBP-Atlas.exe) · [单文件网页 HTML](https://github.com/ElioLai/medical-ibp-atlas/releases/latest/download/IBP-Atlas.html) · [网页与使用说明 ZIP](https://github.com/ElioLai/medical-ibp-atlas/releases/latest/download/IBP-Atlas-HTML.zip)

三个版本任选一个即可。Windows 电脑可直接运行 EXE。使用浏览器时，下载 HTML 或解压 ZIP，再用 Edge 或 Chrome 打开网页。转发给同事建议选 ZIP。

![三维实验台、模拟动脉压波形和激励设置](docs/lab.png)

## 从一个问题开始

**把传感器升高 10 cm，重新校零后，读数还能回到原值吗？** 在第 02 课中调节高度、切换通路、采零，再接回压力源。观察示值，分辨电气零点与液柱静压的影响。

| 模块 | 可以练习的内容 |
| --- | --- |
| 01–03 测量原理 | 找到传压界面，观察校零、液柱高度、管路阻尼对读数与波形的影响 |
| 04–08 传感器试验 | 查看电桥和工装，切换等效电路，复算失调、灵敏度、15 点准确性、阶跃响应及温度影响 |
| 09–11 监护设备 | 对照整机静态示值、收缩压与舒张压、同幅激励下的频率响应 |
| 12–14 安全与报警 | 核对隔离、除颤防护、EMC、电外科干扰、断开与报警延迟的证据 |

每课有入门、布置、原理和排查四层讲解。另有 24 个规则对照专题、8 个故障推演及随堂自测。练习记录、逐点表格和复习清单均可导出 CSV。

## 除颤、电刀和耐压仪

第 12、13 课各有五种三维试验台。点击「演示」看仪器变化，也可以点阶段按钮或拖动进度条停在指定画面。选中仪器可以放大面板，切换正面、斜视或俯视。

| 进入试验台 | 观察重点 |
| --- | --- |
| [整机除颤](https://eliolai.github.io/medical-ibp-atlas/#lab/safety/defib/monitor) · [传感器](https://eliolai.github.io/medical-ibp-atlas/#lab/safety/defib/sensor) · [电缆](https://eliolai.github.io/medical-ibp-atlas/#lab/safety/defib/cable) | 整机看示波器事件、压力恢复和保持。后两项分别看试后复测和外被金属箔。 |
| [漏电流](https://eliolai.github.io/medical-ibp-atlas/#lab/safety/leakage) · [电气耐压](https://eliolai.github.io/medical-ibp-atlas/#lab/safety/dielectric) | 在安规分析仪核对测量边界，再看意外受潮、耐压检查和同压力下偏置复核。 |
| [液路过压](https://eliolai.github.io/medical-ibp-atlas/#lab/safety/overpressure) · [隔膜泄漏](https://eliolai.github.io/medical-ibp-atlas/#lab/safety/membrane) | 看压力表指针、正负压力循环和水中的气泡。 |
| [高频电刀](https://eliolai.github.io/medical-ibp-atlas/#lab/emc/esu/box) · [传感器端隔离](https://eliolai.github.io/medical-ibp-atlas/#lab/emc/esu/saline) | 比较切割和电凝，辨认电刀笔、金属板、中性电极 N，切换电气模拟盒与盐水静压装置。 |
| [静电放电](https://eliolai.github.io/medical-ibp-atlas/#lab/emc/esd) · [射频辐射](https://eliolai.github.io/medical-ibp-atlas/#lab/emc/rf) · [脉冲群](https://eliolai.github.io/medical-ibp-atlas/#lab/emc/eft/long) · [传导射频](https://eliolai.github.io/medical-ibp-atlas/#lab/emc/cs/power) | 区分持续运行、暂时降级与特定端口的适用性，核对运行模式和存储数据。 |

[![高频手术设备模拟干扰，监护仪显示扰动](docs/electrosurgery.png)](https://eliolai.github.io/medical-ibp-atlas/#lab/emc/esu/box)

模型缩短了台面距离和演示时间，省略实际保护电路与部分连接。仪器面板用于辨认设备和观察现象。请按授权标准、受试产品文件和实验室批准程序确定试验配置与判据。

## 从传压界面到四根线

[一体式剖面](https://eliolai.github.io/medical-ibp-atlas/#lab/chain/section)展示液路、保护凝胶、硅膜片和大气参考孔。拖动旋转，点击标注聚焦。切到[分体式拆解](https://eliolai.github.io/medical-ibp-atlas/#lab/chain/split)，对照透明流路和感压座。用[型号对比](https://eliolai.github.io/medical-ibp-atlas/#lab/chain/specs)查 NPC-100/120、CPJ840J6 和 1620 的适用范围及电气指标。

![一体式传感器的传压路径和参考气口](docs/section.png)

<details>
<summary>查看分体式和膜片放大图</summary>

![传压隔膜、三通和独立的感压组件](docs/model.png)

![膜片上四个压敏电阻的功能示意](docs/chip.png)
</details>

打开[桥臂放大图](https://eliolai.github.io/medical-ibp-atlas/#lab/chain/chip)，比较 −30、0 和 100 mmHg。再到[电桥原理](https://eliolai.github.io/medical-ibp-atlas/#lab/chain/principle)切换菱形与两组分压器，分别读中点和差分电压。

![惠斯通全桥与可换测点的电压表](docs/bridge.png)

- [四线接法](https://eliolai.github.io/medical-ibp-atlas/#lab/bridge/wiring)展示直流稳压源、四线转接板和示波器差分输入。模拟信号反接或断线。接口例子按型号区分，教学线色不定义实际针脚。
- [表笔测点](https://eliolai.github.io/medical-ibp-atlas/#lab/bridge/meters)可切换 S1、S2，依次测量 V1、V2、V3，另在对称性试验中测 Vx、Vy。可以用图中的圆点或下拉框放置表笔。
- [记录清单](https://eliolai.github.io/medical-ibp-atlas/#lab/chain/survey)有 25 张教学卡，包含 19 个历史总览项目、5 个说明书实测专题和新版新增的 EMC。按版本、条款、测点或学习状态筛选，导出通用字段 CSV。教学卡数量不代表法定检验项数。

## 标准版本与使用范围

课程围绕 [YY 0781—2025 血压传感器](https://std.samr.gov.cn/hb/search/stdHBDetailed?id=41516D3BB21E1C3AE06397BE0A0A3FB7) 和 [YY 9706.234—2021 有创血压监护设备](https://std.samr.gov.cn/hb/search/stdHBDetailed?id=D7B65558A87195E0E05397BE0A0AEA40) 编排。保留 [YY 0781—2010](https://std.samr.gov.cn/hb/search/stdHBDetailed?id=8B1827F1A47EBB19E05397BE0A0AB44A) 供旧版追溯，分别列出 [IEC 60601-2-34:2011](https://webstore.iec.ch/en/publication/2650) 和 [2024 年版](https://webstore.iec.ch/en/publication/68609) 的差异。

YY 0781—2025 实施日期为 2028 年 10 月 1 日。做具体项目时，请核对适用日期、版本、条款与批准方法。对图示、符号或试验条件仍有疑问的内容列在“规则对照 → 待复核”。

接口资料可核对 [Digitimer NL108A 第 1–2 页](https://www.digitimer.com/wp-content/uploads/2019/10/NL108A-Pressure-Amplifier.pdf#page=1)和 [Philips MR400 第 388 个 PDF 页面](https://www.documents.philips.com/assets/Instruction%20for%20Use/20210714/80d8544b18344c1da98fad6500f4166e.pdf#page=388)。旧版标准的采用关系见 YY 0781—2010 前言和 [ANSI/AAMI BP22:1994 (R2016) 目录](https://webstore.ansi.org/standards/aami/ANSIAAMIBP221994R2016-1729604)。

安全场景按 [GB 9706.1—2020](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=74E8A9884B75808BF9369E2E25196F53) 与两份专用标准的适用要求区分对象。

本项目仅用于非临床培训。模型、波形、计算和案例是教学示例，不能用于临床决策或直接出具检测结论。仓库不提供标准全文、原页、内部记录或实拍素材。进度保存在当前浏览器中，应用不会上传练习数据。

## 构建与检查

源码为静态 HTML、CSS 和 JavaScript。依赖已随仓库提供，运行时无需安装包或启动服务器。修改源码后，在仓库根目录运行以下命令。

```sh
python -B tools/build.py
node tools/test-calculations.cjs
```

可选的浏览器测试需安装 Python Playwright。已安装 Edge 的电脑可运行 `python -B tools/check-public.py --channel msedge`。使用 Playwright 自带的 Chromium 时省略 `--channel msedge`。附加 `--screenshots` 可从离线教学版重新生成本页的模型预览图。

## Windows 离线分发

直接使用请从 [Releases](https://github.com/ElioLai/medical-ibp-atlas/releases/latest) 下载下表中的任一文件。

| 文件 | 怎样使用 |
| --- | --- |
| `IBP-Atlas.exe` | 单独复制到 Windows 电脑，双击打开独立窗口。右上角「离线版」可看版本、更新说明、许可并另存一份干净的网页。窄窗口中点下载图标。 |
| `IBP-Atlas.html` | 用 Edge 或 Chrome 打开。建议保存在固定路径，完整三维交互需要 WebGL。 |
| `IBP-Atlas-HTML.zip` | 适合转发。解压后打开网页，包内另有 `README.txt`。 |

桌面程序使用系统的 .NET Framework 和 WebView2 Runtime，不安装服务，不下载运行时。缺少 WebView2 时可选择用系统浏览器打开内置网页。手动访问外部资料链接才需要网络。课程内没有标准原件、客户资料、原页索引或实拍照片。

学习进度、已读清单、实验设置和演示偏好只保存在当前用户的本地配置中。桌面版与网页版分别保存。更新 EXE 时关闭窗口再替换文件即可。网页版请沿用同一浏览器配置和文件路径，隐私模式或清除浏览数据可能导致进度丢失。逐点表中的手填值、观察和备注请在刷新或关闭前导出 CSV。转发时请选择原始分发文件或「另存单文件网页」，单独保管个人导出的 CSV。

### 维护者

下载完整源码后，双击 [一键打包.cmd](一键打包.cmd)，三个文件会一起生成在项目的 `离线分发` 目录。再次打包前请先关闭该目录中的程序。打包不会提交到 Git 或发布网站。

构建机使用 Windows、Python 3.10+、PyMuPDF 和 .NET Framework 的 C# 编译器。生成图标时直接转换课程的 SVG。首次构建如无缓存，将从 NuGet 获取指定版本的 WebView2 SDK 并校验 SHA-256。之后可全程断网构建。缓存保存在 `检查/便携版/sdk`，程序运行不需要该目录。

```powershell
python -B -X utf8 tools/build_portable.py --offline
python -B -X utf8 tools/verify_portable.py --chrome
```

双击 [验证离线版.cmd](验证离线版.cmd) 可检查发行文件、用独立配置启动 Edge 和实际 EXE，并验证断网操作、四类 CSV、重开恢复和共享副本。需要 Python Playwright、pywin32、Edge 与 WebView2 Runtime。命令行附加 `--chrome` 可再测 Chrome。只做文件检查可用 `--files-only`。测试会在临时目录重编译比对，并短暂打开本次测试程序的原生保存窗口。

课程与在线入口共用源码。新增脚本或样式时请同步核对 `tools/portable_guard.py` 的允许清单。分发脚本只构建公开课程，不读取本机原件和私有索引。发布新版本时同步维护 `tools/desktop/desktop.js` 中的更新说明及 `readme.txt`。

## 许可

本项目采用 **[MIT + Commons Clause 1.0](LICENSE)**。允许个人和企业内部使用、修改、分享，也允许集成到主要价值独立于本软件的商业产品中。禁止直接销售或换名销售本软件，禁止对价值全部或主要来自本软件功能的产品或服务收费。分发时请保留版权声明与完整许可条件。

Internal business use and commercial integration into independently valuable products are allowed. Direct resale and charging for products or services whose value derives entirely or substantially from this software are prohibited. Retain the full license and copyright notices.

除颤试验仪外壳、端口和旋钮复用自 [Medical Defib Atlas](https://github.com/ElioLai/medical-defib-atlas)，详见[原项目许可](vendor/defib-atlas.LICENSE.txt)。有创压专用场景、面板与时间演示在本项目中实现。

桌面外壳、打包方案和部分模型改编自 [Medical Alarm Atlas](https://github.com/ElioLai/medical-alarm-atlas)。部分仪器与场景改编自 [Medical EMC Atlas](https://github.com/ElioLai/medical-emc-atlas)。各自许可见 [Alarm Atlas](vendor/alarm-atlas.LICENSE.txt)、[EMC Atlas](vendor/emc-atlas.LICENSE.txt) 和 [Three.js](vendor/three.LICENSE.txt)。WebView2 SDK 的许可与声明随 EXE 提供。标准及其名称归各权利人所有。
