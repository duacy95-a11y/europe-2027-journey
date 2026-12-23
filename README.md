# 冬日出走 · 从莱茵河到台伯河

2027.01.22 — 02.03 的私人旅行手账。纯静态站点：无构建、无框架、无第三方运行时依赖。

## 使用

- 直接打开线上站点，或在本目录运行 `python3 -m http.server 8080` 后访问 `http://127.0.0.1:8080/`。
- 封面点「翻开第一日」，或使用底部箭头、键盘 `←` / `→`、触屏左右滑动或触控板横向滚动翻阅 13 天。
- 顶部「总览」列出全部日期及当日交通；「票夹」按行程顺序直达 8 份凭证。票据在独立标签页打开，可双指放大查看票码。请勿在公共屏幕投射票码。

## 内容

- 封面 + 13 个分日页面（1 月 22 日起飞，1 月 23 日第一次陆地行程，至 2 月 3 日返程；共 12 夜）。
- 机票、已订酒店与各日行程；德国段每日建议含科隆、慕尼黑市内、新天鹅堡与德意志博物馆。
- 6 张列车电子票：DB ICE 316 / ICE 1073（票面站台已突出显示）；Trenitalia Frecciarossa 9527（ÖBB 出票）/ FR 9519；Omio 售出的 Regionale 18359 / 18413。意大利列车票面没有站台，页面在运行日接入官方数据后显示实际/计划站台；未公布时明确显示「待公布」，不会编造。
- 8 份凭证：6 张列车票 + 最后的晚餐 + 梵蒂冈博物馆。
- 两张 Omio/Trenitalia 打印件底部明确印有 **NOT VALID FOR TRAVEL**，不是有效乘车二维码；请以 Omio App 内的有效票为准，现场预留时间核对。FR 9527 为 ÖBB 渠道票：票面注明奥地利境内可电子出票，跨境时按票面要求 A4 打印并携证件。

## 实时列车动态

- 页面加载内嵌快照 `assets/js/live-initial.js`，随后每 5 分钟尝试获取 `live` 分支的 `data/live.json`（`?t=` 防缓存）；失败时保留旧快照并提示，不把旧数据伪装成实时。
- 当前并非运行日时，只展示计划时刻、票面站台与线路示意，标记为「未发车 / ROUTE PREVIEW」。
- 运行日：德铁 ICE 来自 bahn.expert 公开数据，包含实际站台、预计/实际到发、延误及实时坐标；坐标投影到示意线路，**不是地理地图**。ICE 316 目的地为布鲁塞尔，抵达票面下车站科隆即提示下车。ICE 1073 从汉堡始发，在旅客上车前即可显示其前序运行。
- 意铁 Trenitalia 使用 ViaggiaTreno 官方接口：确认当天运行后显示预计到发、延误、计划/实际站台与**最后探测站**。接口不提供连续 GPS，因此标记按探测站位置展示，非连续轨迹。
- 公开数据仅供参考；延误、股道变更、临时停运以车站大屏和铁路公司通知为准。GitHub Actions 的定时任务可能延迟，页面上的「更新」时间为实际快照时间。
- `.github/workflows/live.yml` 每 5 分钟（可手动触发）运行 `scripts/fetch-live.mjs`，构建仅包含 `data/live.json` 的 `live` 分支快照。工作流需要 Actions 与 Contents 写权限。若仓库长期无人访问，GitHub 可能自动暂停定时工作流，可在 Actions 页面重新启用。
- **启用状态（2026-12-24）**：站点和首份 `live` 快照已发布；当前发布凭据只有 `repo` scope，缺少 `workflow` scope，GitHub 拒绝写入 `.github/workflows/live.yml`，所以定时更新尚未启用。模板备份在 `scripts/live-workflow.pending.yml`。在 GitHub 网页将模板内容新建为 `.github/workflows/live.yml`（或换用带 `repo` + `workflow` scope 的 classic PAT 后提交本地工作流文件），再到 Actions 启用并手动运行一次。

## 隐私与安全

这是供个人使用的静态站点，若仓库/页面公开，任何知道地址的人都可以打开其中的票据图片。请勿公开发布站点链接。若分享给同伴，建议将仓库设为私有（GitHub Pages 私有站点的可用性取决于账户方案）；否则至少把凭证图片替换为占位图，私下保存真实票据。页面不包含第三方统计或追踪脚本；查看票据需主动点击，外链均为站内本地资源。

## 文件

```
index.html             页面壳
assets/css/style.css   视觉与响应式
assets/js/data.js      全部已核对票据/酒店/行程内容
assets/js/routes.js    德铁与意铁线路示意控制点
assets/js/live-initial.js  内嵌快照（由脚本生成）
assets/js/app.js       渲染、手势、票夹、实时状态与线路图
assets/tickets/*.webp  8 份私人凭证（敏感）
assets/photos/*.webp   地标照片
scripts/fetch-live.mjs DB/意铁取数与容错
data/live.json         最近一次本地抓取结果
```

## 核对与限制

- 时间均为当地时区：德国/奥地利冬季 CET（UTC+1），意大利 CET；机场、航班与酒店价格来源于提供的截图与 PDF，最终以承运商/酒店确认为准。
- 酒店截图只覆盖部分夜晚/城市；未预订住宿的页面显示票面/行程建议，不虚构已订事实。预算汇总只统计可识别的已订酒店价格。
- 实时接口和票面信息截至本次生成时核对；出行前请再次检查航班、酒店、铁路和场馆的临时调整及入境要求。

## 照片来源

除另有说明外，地标摄影来自 Wikimedia Commons，遵循各自自由许可：科隆大教堂（Westfassade 2022）、布雷拉宫庭院（Mairie de Milan 类档案名 Milan - Pinacothèque de Brera - Cour intérieure）、德意志博物馆（Portrait 4）、米兰大教堂（Milan Cathedral from Piazza del Duomo）、佛罗伦萨圣母百花大教堂（Cattedrale di Santa Maria del Fiore）、新天鹅堡（Schloss Neuschwanstein 45 mm）、慕尼黑王宫航拍（Aerial image of Munich Residenz）、慕尼黑新市政厅、比萨斜塔、万神殿、特雷维喷泉、梵蒂冈圣彼得大教堂。实际下载条目以 Wikimedia Commons 文件名为准；仅作私人非商业旅行手账使用。票据为旅客个人提供，不属于公开素材。
