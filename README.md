# Medical IBP Atlas · 有创血压互动实验室

用可拆解的三维传感器、可调参数和同步波形，讲清从液路到监护仪的测量过程。适合有创血压传感器与监护设备的台架培训。

**[下载单文件教学版](https://raw.githubusercontent.com/ElioLai/medical-ibp-atlas/main/IBP-Atlas.html)** · [一小时带教路线](docs/guide.md) · [许可条款](LICENSE)

> 如果浏览器显示 HTML 源码，请右键点击下载链接，选择“链接另存为”，保留 `.html` 后缀。用 Edge 或 Chrome 打开即可离线学习。也可以下载仓库 ZIP，解压后双击 `index.html`。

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

## 在模型里找部件

点“拆解”分开透明流路和感压组件，再点部件切换正面、侧面和背面。也能在“资料检索”中选择“三维模型”，输入“传压隔膜”“电桥测试工装”或“oscilloscope”直接定位。右键拖动可平移，滚轮或双指可缩放。

![分开的传压隔膜、三通、感压组件与信号电缆](docs/model.png)

## 标准版本与使用范围

课程围绕 [YY 0781—2025 血压传感器](https://std.samr.gov.cn/hb/search/stdHBDetailed?id=41516D3BB21E1C3AE06397BE0A0A3FB7) 和 [YY 9706.234—2021 有创血压监护设备](https://std.samr.gov.cn/hb/search/stdHBDetailed?id=D7B65558A87195E0E05397BE0A0AEA40) 编排。保留 [YY 0781—2010](https://std.samr.gov.cn/hb/search/stdHBDetailed?id=8B1827F1A47EBB19E05397BE0A0AB44A) 供旧版追溯，分别列出 [IEC 60601-2-34:2011](https://webstore.iec.ch/en/publication/2650) 和 [2024 年版](https://webstore.iec.ch/en/publication/68609) 的差异。

YY 0781—2025 实施日期为 2028 年 10 月 1 日。做具体项目时，请核对适用日期、版本、条款与批准方法。对图示、符号或试验条件仍有疑问的内容列在“规则对照 → 待复核”。

本项目仅用于非临床培训。模型、波形、计算和案例是教学示例，不能用于临床决策或直接出具检测结论。仓库不提供标准全文、原页、内部记录或实拍素材。进度保存在当前浏览器中，应用不会上传练习数据。

## 构建与检查

源码为静态 HTML、CSS 和 JavaScript。依赖已随仓库提供，运行时无需安装包或启动服务器。修改源码后，在仓库根目录运行以下命令。

```sh
python -B tools/build.py
node tools/test-calculations.cjs
```

可选的浏览器测试需安装 Python Playwright。已安装 Edge 的电脑可运行 `python -B tools/check-public.py --channel msedge`。使用 Playwright 自带的 Chromium 时省略 `--channel msedge`。附加 `--screenshots` 可从离线教学版重新生成本页的模型预览图。

## 许可

本项目采用 **[MIT + Commons Clause 1.0](LICENSE)**。允许个人和企业内部使用、修改、分享，也允许集成到主要价值独立于本软件的商业产品中。禁止直接销售或换名销售本软件，禁止对价值全部或主要来自本软件功能的产品或服务收费。分发时请保留版权声明与完整许可条件。

Internal business use and commercial integration into independently valuable products are allowed. Direct resale and charging for products or services whose value derives entirely or substantially from this software are prohibited. Retain the full license and copyright notices.

仪器与场景中的部分模型改编自 [Medical Alarm Atlas](https://github.com/ElioLai/medical-alarm-atlas) 和 [Medical EMC Atlas](https://github.com/ElioLai/medical-emc-atlas)。各自许可见 [Alarm Atlas](vendor/alarm-atlas.LICENSE.txt)、[EMC Atlas](vendor/emc-atlas.LICENSE.txt) 和 [Three.js](vendor/three.LICENSE.txt)。标准及其名称归各权利人所有。
