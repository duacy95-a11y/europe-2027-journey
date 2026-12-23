/* Trip content. All timings are local time in the country of travel. */
window.TRIP = {
  meta: {
    title: "冬日出走 · 德意七城",
    subtitle: "一场从莱茵河到台伯河的十二夜",
    dates: "2027.01.22 — 02.03",
    nights: 12,
    cities: ["法兰克福", "科隆", "慕尼黑", "米兰", "佛罗伦萨", "比萨", "罗马", "梵蒂冈"],
    hotelsKnown: 8440.34,
    source: "根据机票、酒店订单截图及 8 份 PDF 票据手工整理；时刻与票面为出行依据。"
  },
  trains: {
    ice316: {
      id: "ice316", kind: "db", date: "2027-01-23", weekday: "周六", da: "德铁 DB", code: "ICE 316", name: "ICE 316",
      from: { city: "法兰克福机场", station: "Frankfurt(M) Flughafen Fernbf", time: "08:48", platform: "Fern 7", platformShort: "Fern 7" },
      to: { city: "科隆", station: "Köln Hbf", time: "09:40", platform: "7 D–G", platformShort: "7 D–G" },
      duration: "52 分钟", seat: "二等座 · Super Sparpreis · 指定车次", price: "€31.99", pax: "ziming guo · 1 人",
      ticketCode: "B1ARN8X7", bookingNo: "182960379864", image: "assets/tickets/ice316.webp", imageAlt: "DB Online-Ticket ICE 316，含 Aztec 车票码",
      validity: "票面有效 23.01.2027 00:00 — 24.01.2027 10:00；Zugbindung 指定乘坐 ICE 316。",
      note: "从机场长途站 Fernbahnhof 出发。落地后预留入境、取行李与找站台的时间；携带订票证件/护照及 PDF 打印件。",
      ticketLabel: "打开车票码", badge: "DB", accent: "db", geometry: "ice316",
      routeStops: [
        { name: "Frankfurt (Main) Hbf", label: "Frankfurt Hbf" },
        { name: "Frankfurt (M) Flughafen Fernbf", label: "Frankfurt Airport", booked: "start" },
        { name: "Köln Hbf", label: "Köln Hbf", booked: "end" },
        { name: "Aachen Hbf", label: "Aachen" },
        { name: "Liège-Guillemins", label: "Liège" },
        { name: "Bruxelles Midi", label: "Bruxelles Midi" }
      ]
    },
    ice1073: {
      id: "ice1073", kind: "db", date: "2027-01-24", weekday: "周日", da: "德铁 DB", code: "ICE 1073", name: "ICE 1073",
      from: { city: "科隆", station: "Köln Hbf", time: "09:55", platform: "6", platformShort: "6" },
      to: { city: "慕尼黑", station: "München Hbf", time: "14:30", platform: "13", platformShort: "13" },
      duration: "4 小时 35 分", seat: "二等座 · Super Sparpreis · 指定车次", price: "€49.99", pax: "ziming guo · 1 人",
      ticketCode: "HOME6GVX1", bookingNo: "775147201609", image: "assets/tickets/ice1073.webp", imageAlt: "DB Online-Ticket ICE 1073，含 Aztec 车票码",
      validity: "票面有效 24.01.2027 00:00 — 25.01.2027 10:00；Zugbindung 指定乘坐 ICE 1073。",
      note: "从科隆中央车站 6 站台出发，直达慕尼黑中央车站 13 站台。全程约 4.5 小时，可在车上解决早午餐。",
      ticketLabel: "打开车票码", badge: "DB", accent: "db", geometry: "ice1073",
      routeStops: [
        { name: "Hamburg-Altona", label: "Hamburg" },
        { name: "Hamburg Hbf", label: "Hamburg Hbf" },
        { name: "Hannover Hbf", label: "Hannover" },
        { name: "Bremen Hbf", label: "Bremen" },
        { name: "Osnabrück Hbf", label: "Osnabrück" },
        { name: "Dortmund Hbf", label: "Dortmund" },
        { name: "Köln Hbf", label: "Köln Hbf", booked: "start" },
        { name: "Frankfurt (M) Flughafen Fernbf", label: "Frankfurt Airport" },
        { name: "Mannheim Hbf", label: "Mannheim" },
        { name: "Stuttgart Hbf", label: "Stuttgart" },
        { name: "Ulm Hbf", label: "Ulm" },
        { name: "Augsburg Hbf", label: "Augsburg" },
        { name: "München Hbf", label: "München Hbf", booked: "end" }
      ]
    },
    fr9527: {
      id: "fr9527", kind: "it", system: "trenitalia", date: "2027-01-30", da: "ÖBB 出票 · Trenitalia 承运", code: "FR 9527", name: "Frecciarossa 9527",
      from: { city: "米兰", station: "Milano Centrale", time: "10:09", platform: "见实时/大屏", platformShort: "待公布" },
      to: { city: "佛罗伦萨", station: "Firenze S. M. Novella", time: "12:04", platform: "见实时/大屏", platformShort: "待公布" },
      duration: "1 小时 55 分", seat: "Standard 二等座 · 8 车厢靠窗 9D", price: "€56.00", pax: "Ziming Guo · Standard Adult", weekday: "周六",
      ticketCode: "2396 3544 9068 0458", bookingNo: "0937 7465 7883 9947", image: "assets/tickets/fr9527.webp", imageAlt: "ÖBB 出具的 Frecciarossa 9527 电子票，含 Aztec 车票码",
      validity: "ÖBB 渠道出具的 Trenitalia Frecciarossa 9527 车票，票面票价 €56.00。含 Aztec 票码：票面说明在奥地利可出示电子票；跨境使用时按提示以 A4 白纸打印并携带有效证件。码仅用于检票，勿公开传播。",
      note: "票面未印站台，开车前以 Milano Centrale 大屏或实时模块为准。列车全程可能继续南下，请在 Firenze S. M. Novella 下车。",
      ticketLabel: "打开电子票", badge: "FR", accent: "fr", fallbackOrigin: "S01700", geometry: "fr9527",
      vtNumber: "9527",
      routeStops: [
        { name: "Milano Centrale", label: "Milano Centrale", booked: "start" },
        { name: "Milano Rogoredo", label: "Rogoredo" },
        { name: "Reggio Emilia AV", label: "Reggio Emilia" },
        { name: "Bologna C.le", label: "Bologna" },
        { name: "Firenze SMN", label: "Firenze SMN", booked: "end" },
        { name: "Roma Termini", label: "Roma Termini" },
        { name: "Napoli Afragola", label: "Afragola" },
        { name: "Napoli Centrale", label: "Napoli" },
        { name: "Salerno", label: "Salerno" }
      ]
    },
    reg18359: {
      id: "reg18359", kind: "it", system: "trenitalia", date: "2027-01-31", da: "Trenitalia · Omio 出票", code: "Regionale 18359", name: "Regionale 18359",
      from: { city: "佛罗伦萨", station: "Firenze S. M. Novella", time: "08:50", platform: "见实时/大屏", platformShort: "待公布" },
      to: { city: "比萨", station: "Pisa S. Rossore", time: "10:11", platform: "见实时/大屏", platformShort: "待公布" },
      duration: "1 小时 21 分", seat: "Regionale · 二等座", price: "€9.80", pax: "ziming guo · Adult", weekday: "周日",
      ticketCode: "3045822858", bookingNo: "Omio 参考", image: "assets/tickets/omio18359.webp", imageAlt: "Trenitalia Regionale 18359 行程凭证，票号 3045822858",
      validity: "Regionale 区间车票，票面日期/车次为 1 月 31 日 08:50；Pisa S. Rossore 是离奇迹广场与比萨斜塔最近的火车站。此打印件印有 NOT VALID FOR TRAVEL，不可直接替代有效票。",
      note: "重要：这份 Omio PDF 底部印有 “NOT VALID FOR TRAVEL”，没有二维码，属于行程凭证；请务必在 Omio App 内确认并出示有效乘车票/换取方式，本站图片不能替代检票凭证。",
      ticketLabel: "查看行程凭证", badge: "R", accent: "reg", fallbackOrigin: "S06421", geometry: "reg18359", vtNumber: "18359", needsAppCheck: true,
      routeStops: [
        { name: "Firenze SMN", label: "Firenze SMN", booked: "start" },
        { name: "Pisa S. Rossore", label: "Pisa S. Rossore", booked: "end" }
      ]
    },
    reg18413: {
      id: "reg18413", kind: "it", system: "trenitalia", date: "2027-01-31", da: "Trenitalia · Omio 出票", code: "Regionale 18413", name: "Regionale 18413",
      from: { city: "比萨", station: "Pisa S. Rossore", time: "13:46", platform: "见实时/大屏", platformShort: "待公布" },
      to: { city: "佛罗伦萨", station: "Firenze S. M. Novella", time: "15:08", platform: "见实时/大屏", platformShort: "待公布" },
      duration: "1 小时 22 分", seat: "Regionale · 二等座", price: "€9.80", pax: "ziming guo · Adult", weekday: "周日",
      ticketCode: "3045824216", bookingNo: "Omio 参考", image: "assets/tickets/omio18413.webp", imageAlt: "Trenitalia Regionale 18413 行程凭证，票号 3045824216",
      validity: "票面只写 Pisa S. Rossore → Firenze S. M. Novella，13:46 开、15:08 到；打印件印有 NOT VALID FOR TRAVEL，请以 Omio App 内的有效乘车票为准。",
      note: "重要：这份 Omio PDF 同样印有 “NOT VALID FOR TRAVEL”，没有二维码。请在 Omio App 内核对/激活电子票；比萨停留约 3.5 小时，务必提前回到 Pisa S. Rossore。",
      ticketLabel: "查看行程凭证", badge: "R", accent: "reg", fallbackOrigin: "S06000", geometry: "reg18413", vtNumber: "18413", needsAppCheck: true,
      routeStops: [
        { name: "Firenze SMN", label: "Firenze SMN", booked: "end" },
        { name: "Pisa S. Rossore", label: "Pisa S. Rossore", booked: "start" }
      ]
    },
    fr9519: {
      id: "fr9519", kind: "it", system: "trenitalia", date: "2027-02-01", da: "Trenitalia · 经 ÖBB 渠道出票", code: "FR 9519", name: "Frecciarossa 9519",
      from: { city: "佛罗伦萨", station: "Firenze S. M. Novella", time: "10:14", platform: "见实时/大屏", platformShort: "待公布" },
      to: { city: "罗马", station: "Roma Termini", time: "11:50", platform: "见实时/大屏", platformShort: "待公布" },
      duration: "1 小时 36 分", seat: "Super Economy · 二等座 · 10 车厢 5D", price: "€23.90", pax: "Ziming Guo · Adult", weekday: "周一",
      ticketCode: "3045203783", bookingNo: "PNR AFJ45N", image: "assets/tickets/fr9519.webp", imageAlt: "Trenitalia Frecciarossa 9519 电子票，含二维码、PNR AFJ45N 与票号 3045203783",
      validity: "票面日期 01.02.2027，PNR AFJ45N，车票号 3045203783；Super Economy 票面注明不可改签、不可退款。请核对 10 车厢 5D 座位；二维码仅用于检票，勿公开传播。",
      note: "票面未印站台，发车前以车站大屏和实时模块为准。抵达 Roma Termini 后转往酒店，先寄存/办理入住。",
      ticketLabel: "打开电子票", badge: "FR", accent: "fr", fallbackOrigin: "S00219", geometry: "fr9519", vtNumber: "9519",
      routeStops: [
        { name: "Firenze SMN", label: "Firenze SMN", booked: "start" },
        { name: "Roma Termini", label: "Roma Termini", booked: "end" }
      ]
    }
  },
  days: [
    {
      n: 1, date: "2027-01-22", short: "01.22", wd: "周五", wdEn: "FRI", phase: "启程", place: "夜航", en: "NIGHT FLIGHT", theme: "night",
      title: "把时针拨慢七小时", lead: "北京冬夜起飞，跨过亚欧大陆。把第一页留给舷窗外的云和一场漫长的期待。",
      photo: "assets/photos/cologne.webp", photoPos: "50% 30%", photoCaption: "下一站，莱茵河。",
      chips: ["跨夜航班", "首都机场 T2", "MU5122 → MU219"],
      flight: { label: "去程航班 · 机票备忘", route: "北京 → 法兰克福", number: "MU5122 接 MU219", time: "1 月 22 日 18:00", airport: "首都机场 T2", status: "跨夜飞行", note: "按您的行程备忘整理；起降时刻、航站楼与行李直挂以出票信息为准。", accent: "night" },
      schedule: [
        { t: "15:30", title: "抵达首都机场 T2", text: "国际联程建议提前约 3 小时到达。先确认两段登机牌/行李直挂，再吃一顿热饭。", tag: "建议" },
        { t: "18:00", title: "MU5122 → MU219 · 启程", text: "按备忘：1 月 22 日 18:00 的 MU5122 接 MU219。跨夜飞行，次晨抵达法兰克福。", tag: "航班" },
        { t: "夜航", title: "在万米高空调时差", text: "手表调到中欧时间，尽量按目的地作息入睡。随身包里放护照、保险单、首日 DB 车票与酒店预订单。", tag: "贴心提示" }
      ],
      tips: ["护照 + 申根签证/居留证件", "保险单、酒店与车票离线备份", "充电宝随身携带，不托运", "抵达后跟随 Fernbahnhof 标识去长途火车站"]
    },
    {
      n: 2, date: "2027-01-23", short: "01.23", wd: "周六", wdEn: "SAT", phase: "德国 · 科隆", place: "Köln", en: "FIRST MORNING", theme: "cologne",
      title: "第一声早安，给科隆", lead: "落地法兰克福，五十多分钟的高铁就把你送到莱茵河畔。双塔尖顶从火车站走出来便撞进眼里。",
      photo: "assets/photos/cologne.webp", photoPos: "50% 28%", photoCaption: "科隆大教堂 · 从中央车站出来就是。",
      chips: ["ICE 316 · 08:48", "抵达科隆 09:40", "住 1 晚"],
      trains: ["ice316"],
      stay: "A&O Köln Hauptbahnhof · 1 晚",
      hotel: { name: "A&O 科隆火车站酒店", sub: "A&O Köln Hauptbahnhof", checkIn: "2027-01-23", checkOut: "2027-01-24", nights: 1, room: "单人房 · 1 间", total: "¥662.01", status: "预订成功", note: "就在中央车站旁，适合作为抵达后的第一晚落脚点。" },
      schedule: [
        { t: "清晨", title: "抵达法兰克福 · 直奔 Fernbahnhof", text: "入境、取行李后沿机场长途站标识前行。今天的高铁不从市区总站出发，而是 Frankfurt(M) Flughafen Fernbf。", tag: "抵达" },
        { t: "08:48", title: "ICE 316 出发 · Fern 7 站台", text: "二等座、指定车次。08:48 从机场长途站开出，09:40 抵达 Köln Hbf，票面到达站台 7 D–G。", tag: "列车", train: "ice316" },
        { t: "10:00", title: "寄存行李，站前抬头看双塔", text: "A&O 在车站旁，先寄存或入住。大教堂就在火车站门口：157 米高的哥特式双塔曾是世界最高建筑，内部彩绘玻璃免费参观（登塔另购票）。", tag: "地标" },
        { t: "12:30", title: "火车站旁的百年啤酒馆午餐", text: "推荐试一碗 Rievkooche（莱茵土豆煎饼）配 Kölsch 小杯啤酒。Früh am Dom 或 Brauhaus Sion 都在教堂周边，未预约，按现场座位安排。", tag: "美食建议" },
        { t: "14:30", title: "霍亨索伦桥 → 莱茵河老城", text: "从大教堂走到霍亨索伦桥，看彩色爱情锁与河对岸的大圣马丁教堂；再沿老城窄巷回到罗马-日耳曼博物馆广场一带。冬天日落早，约 17:00 前回河边看灯。", tag: "漫游" },
        { t: "18:00", title: "老城晚餐 · 夜色中的大教堂", text: "饭后在 Domplatte 广场抬头看被灯光托亮的双塔。若还有力气，可加一站路德维希博物馆或巧克力博物馆（仅作备选，门票自理）。", tag: "夜晚" }
      ],
      tips: ["今晚早点休息，明天 09:55 的 ICE 仍从 Köln Hbf 出发，6 站台。", "德国周日商店大多关门，伴手礼在周六晚前买好。"]
    },
    {
      n: 3, date: "2027-01-24", short: "01.24", wd: "周日", wdEn: "SUN", phase: "德国 · 慕尼黑", place: "München", en: "RHINE TO ISAR", theme: "munich",
      title: "从莱茵到伊萨尔", lead: "四小时半的高铁，把北方哥特留在身后。南德的慕尼黑，是啤酒、铜绿穹顶与阿尔卑斯山前略甜一口的空气。",
      photo: "assets/photos/munich.webp", photoPos: "50% 45%", photoCaption: "慕尼黑新市政厅与玛利亚广场。",
      chips: ["ICE 1073 · 09:55", "抵达慕尼黑 14:30", "连住 4 晚"],
      trains: ["ice1073"],
      stay: "Bob W München Altstadt · 1/24–1/28 · 4 晚",
      hotel: { name: "Bob W 慕尼黑老城", sub: "Bob W Munich Old Town", checkIn: "2027-01-24", checkOut: "2027-01-28", nights: 4, room: "原始房 – 庭院景观 · 1 间", total: "¥2430.23", status: "预订成功", note: "位置在老城，步行可达玛利亚广场；入住方式/门禁码请提前查收酒店邮件。" },
      schedule: [
        { t: "08:45", title: "退房，步行到 Köln Hbf", text: "A&O 距离车站仅几分钟。带上早餐/车上补给，提前到 6 站台等 ICE 1073。", tag: "出发" },
        { t: "09:55", title: "ICE 1073 · 穿越德国中南部", text: "09:55 从 6 站台开车，14:30 抵达 München Hbf 13 站台，全程 4 小时 35 分。", tag: "列车", train: "ice1073" },
        { t: "14:45", title: "抵达慕尼黑 · 前往老城住处", text: "从中央车站步行或坐一两站 S/U-Bahn 到 Bob W Munich Old Town。先放行李或办理入住，休整 20 分钟。", tag: "落脚" },
        { t: "15:30", title: "玛利亚广场 & 新市政厅", text: "沿步行街走到 Marienplatz。新市政厅的哥特式立面像一件巨大的木雕；别错过圣母教堂那两座带绿色洋葱顶的砖塔。", tag: "老城" },
        { t: "16:40", title: "周日老城慢步", text: "周日大部分商店与集市摊位休息，正好只看建筑：Marienplatz → Frauenkirche → Kaufingerstraße → Neuhauser Straße。找间咖啡馆暖手，看暮色把石墙染成蜂蜜色。", tag: "周日活动" },
        { t: "18:30", title: "慕尼黑的第一顿晚餐", text: "建议 Hofbräuhaus 或 Augustiner am Platzl：椒盐卷饼、白香肠或烤猪肘。热门馆子可能等位，早点过去。", tag: "美食建议" }
      ],
      tips: ["1 月 24 日是周日：大型商店关门，别把购物排在今天。", "接下来三晚都住这里，明早轻装出门。"]
    },
    {
      n: 4, date: "2027-01-25", short: "01.25", wd: "周一", wdEn: "MON", phase: "德国 · 慕尼黑", place: "München", en: "ROYAL & GREEN", theme: "art",
      title: "宫殿、绿地与一杯热可可", lead: "不赶路的城市日：上午看巴伐利亚王室的金碧辉煌，下午在冬季的英国花园里把手插进口袋。",
      photo: "assets/photos/residenz.webp", photoPos: "50% 42%", photoCaption: "慕尼黑王宫 · 从空中俯瞰宫殿与宫廷花园。", staySmall: "连住 Bob W Munich Old Town",
      chips: ["城市漫步", "慕尼黑王宫", "英国花园"],
      schedule: [
        { t: "09:00", title: "早餐后出门", text: "在酒店附近或 Viktualienmarkt 周边找一家烘焙店。今天是工作日，商店和博物馆正常节奏。", tag: "早上" },
        { t: "09:45", title: "慕尼黑王宫 Residenz", text: "从老城步行到 Max-Joseph-Platz。维特尔斯巴赫家族曾经的居所，重点看古董厅、石室与华丽的宫廷教堂；可选珍宝馆。门票现场/官网自理，建议留 2–2.5 小时。", tag: "宫殿" },
        { t: "12:15", title: "Odeonsplatz 午餐", text: "王宫出来就是铁阿提纳教堂与统帅堂一带。午饭建议吃一顿热汤或意面，别太撑，下午要走路。", tag: "午餐建议" },
        { t: "13:45", title: "英国花园 Englischer Garten", text: "从 Odeonsplatz 往北经过 Hofgarten 进入英国花园。冬季树木疏朗，沿路看中国塔、Monopteros 圆亭；运气好还能遇见在 Eisbach 冰水里冲浪的人。", tag: "散步" },
        { t: "16:00", title: "咖啡馆暖一暖 · 回老城", text: "天黑前坐 U-Bahn 回 Marienplatz 或 Odeonsplatz。逛逛书店/百货，晚上在 Sendlinger Straße 一带找间小馆。", tag: "自由时间" }
      ],
      tips: ["王宫部分展厅可能因维护调整开放，出门前看官网当日信息。", "英国花园风大，围巾帽子手套三件套带好。"]
    },
    {
      n: 5, date: "2027-01-26", short: "01.26", wd: "周二", wdEn: "TUE", phase: "德国 · 一日远足", place: "Neuschwanstein", en: "A FAIRY TALE DAY", theme: "castle",
      title: "去阿尔卑斯山脚，看一座童话", lead: "新天鹅堡的白色塔楼立在森林与雪线之间。这是从慕尼黑出发的一日远足——把浪漫排进一整天的天光里。",
      photo: "assets/photos/neuschwanstein.webp", photoPos: "50% 48%", photoCaption: "从阿尔卑斯山间远眺新天鹅堡。", staySmall: "连住 Bob W Munich Old Town",
      chips: ["一日远足", "需自理火车/巴士", "城堡门票未含"],
      schedule: [
        { t: "07:15", title: "从 München Hbf 出发", text: "乘区域列车往 Füssen（常需在 Buchloe 换乘一次，车程约 2 小时）。班次与站台请在 DB Navigator 查当日车；这是建议动线，尚未购票。", tag: "交通建议" },
        { t: "09:45", title: "Füssen → Hohenschwangau", text: "到站后换乘 73/78 路等区域巴士（冬季班次较少，以现场/官方时刻为准）或出租车前往山脚。提前查看天气与道路状况。", tag: "换乘" },
        { t: "11:30", title: "新天鹅堡 · 按预约时段入场", text: "新天鹅堡实行分时段入场，需在巴伐利亚宫殿官网提前预约，门票自理。内部导览约半小时；若只拍照，可走到玛丽安桥看全景，但冬季结冰时可能封闭。", tag: "自费项目" },
        { t: "13:30", title: "山脚午餐与湖景", text: "在 Hohenschwangau 找间暖和的餐厅，远眺城堡与 Alpsee 湖。冬天日照短，别在山上磨到太晚。", tag: "午餐" },
        { t: "15:00", title: "返回 Füssen → 慕尼黑", text: "坐巴士回 Füssen，搭区域列车返回慕尼黑，约 18:00 前后回到市区。晚上就近吃热乎的，早点休息。", tag: "返程建议" },
        { t: "雨天/体力备选", title: "留给城市的 Plan B", text: "若遇大雪停运或不想赶路，可改成慕尼黑市区：德意志博物馆 + 玛丽恩霍夫或咖啡馆，把这一天还给自己。", tag: "备选" }
      ],
      tips: ["这条远足没有委托出票，火车/巴士/城堡门票均需自理。", "雪地防滑鞋、暖宝宝、水与零食；确认末班巴士时间。"]
    },
    {
      n: 6, date: "2027-01-27", short: "01.27", wd: "周三", wdEn: "WED", phase: "德国 · 慕尼黑", place: "München", en: "MUSEUM & SLOW", theme: "science",
      title: "在德意志博物馆，和世界讲道理", lead: "旅行也需要留白。把在德国最后一天留给一座让牛顿、伽利略也点头的博物馆，晚上慢慢收拾行李。",
      photo: "assets/photos/deutsches.webp", photoPos: "50% 50%", photoCaption: "德意志博物馆 · 伊萨尔河上的科学岛屿。", staySmall: "连住 Bob W Munich Old Town · 最后一晚",
      chips: ["德意志博物馆", "采买伴手礼", "明早飞米兰"],
      schedule: [
        { t: "09:30", title: "德意志博物馆 Deutsches Museum", text: "主馆在伊萨尔河小岛上：采矿模型、早期飞机、火箭与互动物理展厅足够逛半天。建议 09:30 前到，馆内至少留 3 小时；门票自理，部分展厅可能维护关闭，行前查官网。", tag: "博物馆" },
        { t: "13:00", title: "河畔午餐", text: "在博物馆咖啡厅或过河回老城简单吃一顿。若还有兴致，可散步到伊萨尔河畔的 Flaucher 或回 Gärtnerplatz 街区喝咖啡。", tag: "午餐建议" },
        { t: "15:00", title: "最后一轮慕尼黑采买", text: "回 Marienplatz / Kaufingerstraße：想带的德国好物在这里补齐（药妆店、巧克力、Rimowa 或时尚折扣看心情）。记得给明天早班机留好打包时间。", tag: "购物" },
        { t: "18:30", title: "告别晚餐 · 打包", text: "吃一顿想再吃一次的慕尼黑菜。回住处把液体、刀具等放托运，确认明早航班 AZ7463、实际承运 EN1854，11:15 从慕尼黑机场起飞。", tag: "夜晚" }
      ],
      tips: ["明天 11:15 的航班：建议 08:00 前离开老城去机场，预留值机/托运/安检余量。", "德意志博物馆门票、城市交通票均未在现有订单中，请现场购买。"]
    },
    {
      n: 7, date: "2027-01-28", short: "01.28", wd: "周四", wdEn: "THU", phase: "德国 → 意大利", place: "Milano", en: "CIAO, MILANO", theme: "milan",
      title: "机翼下，从德语区到意式冬日", lead: "一个多小时的航程，招牌从德文变成意大利文。中午落在米兰，下午就走进了哥特尖塔与玻璃穹顶之间。",
      photo: "assets/photos/duomo.webp", photoPos: "50% 55%", photoCaption: "米兰大教堂 · 白色大理石森林。",
      chips: ["AZ7463 / EN1854 · 11:15", "12:25 抵达米兰", "地铁 M3 Missori"],
      flight: { label: "已出票 · 意大利航空", route: "慕尼黑 → 米兰", number: "AZ7463 · 实际承运 EN1854", time: "1 月 28 日 11:15 – 12:25", airport: "慕尼黑机场 T2 出发", status: "出票完成", note: "订单截图票价 ¥1366。您的备忘另记为 EN1854 11:15 慕尼黑 T2 起飞。值机、行李额与行李直挂以航空公司出票信息为准。", accent: "sky" },
      hotel: { name: "马克斯·布朗米索里酒店", sub: "Max Brown Missori · Sircle Collection 旗下", checkIn: "2027-01-28", checkOut: "2027-01-30", nights: 2, room: "Cosy 客房 · 1 间", total: "¥1520.94", status: "预订成功", note: "位置在米兰市中心 Missori 地铁站附近，步行可到米兰大教堂。" },
      schedule: [
        { t: "07:50", title: "老城出发 · 前往慕尼黑机场", text: "提前退房，搭 S1/S8 城铁到 München Flughafen。11:15 起飞的航班，建议 08:45–09:00 前到达 T2，办托运、过安检。", tag: "建议" },
        { t: "11:15", title: "AZ7463（实际承运 EN1854）· 起飞", text: "12:25 抵达米兰。飞行约 1 小时 10 分，已出票，票价 ¥1366。", tag: "航班" },
        { t: "13:00", title: "进城 → Max Brown Missori", text: "抵达后按到达机场选择 Malpensa Express / 机场巴士等进城，再乘地铁 M3 到 Missori 站。酒店 2 晚，Cosy 客房；先寄存或入住。", tag: "落脚" },
        { t: "15:30", title: "米兰大教堂 & 埃马努埃莱二世长廊", text: "先看 Duomo 的白色大理石尖塔与金色圣母像；再走进玻璃拱顶的 Galleria Vittorio Emanuele II，在马赛克地面转一圈。大教堂登顶/博物馆门票未含，按体力现场决定。", tag: "地标" },
        { t: "17:15", title: "傍晚 · 斯福尔扎城堡", text: "穿过长廊和斯卡拉歌剧院广场，沿但丁街走到 Castello Sforzesco。红砖城墙与达芬奇手稿所在的博物馆群（博物馆门票自理），傍晚在 Sempione 公园边散步。", tag: "老城" },
        { t: "19:00", title: "第一顿米兰晚餐", text: "Risotto alla Milanese、Cotoletta 或一碗热腾腾的意面。今晚定好闹鐘：明天中午 12:30 的《最后的晚餐》是重头戏。", tag: "美食建议" }
      ],
      tips: ["明早 12:00 就要到 Cenacolo 售票处，别把上午排太满。"],
      vouchers: []
    },
    {
      n: 8, date: "2027-01-29", short: "01.29", wd: "周五", wdEn: "FRI", phase: "意大利 · 米兰", place: "Milano", en: "THE LAST SUPPER", theme: "cenacolo",
      title: "与达·芬奇，隔着一堵墙相见", lead: "十五分钟的限时凝视，五百年的剥落与光。今天把米兰最珍贵的一小时，交给《最后的晚餐》和布雷拉。",
      photo: "assets/photos/brera.webp", photoPos: "50% 48%", photoCaption: "布雷拉宫庭院 · 米兰的艺术客厅。", staySmall: "连住 Max Brown Missori · 最后一晚",
      chips: ["《最后的晚餐》12:30", "布雷拉美术馆", "米兰慢日"],
      vouchers: [{ type: "cenacolo", title: "Cenacolo Vinciano · 最后的晚餐", sub: "英文导览 · 全票", date: "2027-01-29 12:30", code: "LTWUWBW76V", extra: "预约 2027-01-29 12:30 · 提前 30 分钟到售票处", price: "€35.00", image: "assets/tickets/cenacolo.webp", imageAlt: "Cenacolo Vinciano 电子票，含二维码与票号 LTWUWBW76V", linkLabel: "打开预约票码 ↗" }],
      schedule: [
        { t: "08:30", title: "早餐后 · 米兰的安静早晨", text: "从 Missori 往大教堂方向慢慢走。若想登顶，建议把 Duomo 屋顶排在上午早段；需另购票并留足安检时间，别与中午预约冲突。", tag: "弹性上午" },
        { t: "11:50", title: "抵达 Santa Maria delle Grazie", text: "乘地铁 M1/M2 到 Cadorna FN 或 M1 Conciliazione 后步行。务必 12:00 到售票处，出示护照/身份证与预约票号 LTWUWBW76V；迟到通常不能改场次。", tag: "重要" },
        { t: "12:30", title: "《最后的晚餐》· 英文导览", text: "全票 €35，售出方 Vivaticket，订单 TLCENV001361522029。跟随馆方分批入内，导览约 15 分钟。室内禁止闪光灯，保持安静，把目光留给犹大的惊愕与基督的平静。", tag: "已预约" },
        { t: "13:15", title: "午餐 · Corso Magenta / Brera 周边", text: "预约结束后在附近吃午饭。今天围绕 Brera 活动，不用跨城折腾。", tag: "午餐建议" },
        { t: "14:30", title: "布雷拉美术馆 Pinacoteca di Brera", text: "穿过布雷拉宫庭院上二楼。镇馆之宝包括曼特尼亚《哀悼基督》、拉斐尔《圣母的婚礼》、贝利尼与卡拉瓦乔。门票/预约未含在现有订单中，建议提前线上购票。", tag: "美术馆" },
        { t: "17:00", title: "Via Brera 的橱窗与晚餐", text: "从美术馆出来就钻进布雷拉区的小巷：艺术书店、买手店、小酒馆。傍晚可继续走到运河区 Navigli 感受米兰的 aperitivo；或在 Piazza del Carmine 周边安静吃晚饭。", tag: "傍晚" }
      ],
      tips: ["《最后的晚餐》严格按时段入场，建议 11:50 抵达。", "票码含二维码，仅用于现场检票；不要公开发布到社交平台。"],
      vouchers2: []
    },
    {
      n: 9, date: "2027-01-30", short: "01.30", wd: "周六", wdEn: "SAT", phase: "意大利 · 佛罗伦萨", place: "Firenze", en: "TUSCAN GOLD", theme: "florence",
      title: "托斯卡纳，把傍晚调成金色", lead: "两小时的高铁，从米兰的都市精致走进佛罗伦萨的红瓦与暖墙。百花圣母院的圆顶在暮色里，像一枚橘子。",
      photo: "assets/photos/florence.webp", photoPos: "50% 50%", photoCaption: "佛罗伦萨 · 圣母百花大教堂的赤陶穹顶。",
      chips: ["FR 9527 · 10:09", "抵达佛罗伦萨 12:04", "连住 2 晚"],
      trains: ["fr9527"],
      stay: "Hotel Calimala · 1/30–02/01 · 2 晚",
      hotel: { name: "卡利马拉酒店", sub: "Hotel Calimala · Firenze", checkIn: "2027-01-30", checkOut: "2027-02-01", nights: 2, room: "高级双人房 · 1 间", total: "¥2399.72", status: "预订成功", note: "位于老城中心 Calimala 街区，步行可达百花圣母院与领主广场。" },
      schedule: [
        { t: "09:25", title: "退房 · 到 Milano Centrale 找站台", text: "从酒店到米兰中央车站预留 30–40 分钟。乘 Frecciarossa 9527，Standard 二等座，8 车厢 9D 靠窗。站台请现场看大屏/上方实时模块。", tag: "出发" },
        { t: "10:09", title: "FR 9527 · 米兰 → 佛罗伦萨", text: "10:09 开出，12:04 抵达 Firenze S. M. Novella，约 1 小时 55 分。过博洛尼亚后穿过亚平宁山脉隧道，窗外从波河平原变成托斯卡纳丘陵。", tag: "列车", train: "fr9527" },
        { t: "12:20", title: "Hotel Calimala · 寄存/入住", text: "从新圣母车站步行或打车到老城中心的 Hotel Calimala。先放行李、问清楚双人房房型与早餐，再轻装出门。", tag: "落脚" },
        { t: "13:15", title: "大教堂广场 & 老城午餐", text: "百花圣母院的绿、白、粉三色大理石几乎在发光。绕着八角形洗礼堂走一圈；旧宫、佣兵凉廊都在十分钟步行范围内。午饭找一间托斯卡纳小馆：ribollita 蔬菜面包汤或 Bistecca。", tag: "老城 · 午餐" },
        { t: "15:00", title: "行程校准建议 · 把大卫像提到今天", text: "原计划把学院美术馆排在 2/1 上午，但实购高铁是 10:14 开车，上午并不够看展。学院美术馆周二至周日开放，建议预约今天下午 15:00 前后的时段看大卫像（门票需自行落实）；以下路线可顺延。", tag: "重要调整", alert: true },
        { t: "15:30", title: "穹顶、钟楼与老城天际线", text: "登布鲁内莱斯基穹顶需分时预约（自理）；若没订到，可登相邻的乔托钟楼或但丁故居一带，同样看得到红瓦、圆顶与远山。老城从容走：大教堂 → 共和广场 → 领主广场。", tag: "地标" },
        { t: "17:00", title: "老桥的黄金时刻", text: "沿 Via Por Santa Maria 走到 Ponte Vecchio，阿诺河畔粉金色钟声里等日落。桥上是金匠店，远处可见瓦萨里长廊。", tag: "傍晚" },
        { t: "19:30", title: "佛罗伦萨的夜", text: "去 Oltrarno 或其他老城小馆吃晚饭，试 local Chianti 配牛排或牛肝菌意面。今晚住 Hotel Calimala，高级双人房连住两晚。", tag: "晚餐建议" }
      ],
      tips: ["大卫像/学院美术馆、圣母百花圆顶均未在票据中找到，务必自行预约。", "10:09 高铁为指定服务，发车前一小时退房足够。"],
      vouchers: []
    },
    {
      n: 10, date: "2027-01-31", short: "01.31", wd: "周日", wdEn: "SUN", phase: "意大利 · 比萨半日", place: "Pisa → Firenze", en: "TILTED AFTERNOON", theme: "pisa",
      title: "去看一座倾斜的塔，然后回翡冷翠喝下午茶", lead: "早班区域火车从佛罗伦萨到比萨，不过一小时二十分。两段短途列车，把奇迹广场和乌菲齐的黄昏缝进同一天。",
      photo: "assets/photos/pisa.webp", photoPos: "50% 30%", photoCaption: "比萨奇迹广场 · 斜塔与冬日的柏树。", staySmall: "连住 Hotel Calimala · 最后一晚",
      chips: ["去程 Reg 18359 08:50", "回程 Reg 18413 13:46", "比萨停留约 3.5h"],
      trains: ["reg18359", "reg18413"],
      schedule: [
        { t: "08:25", title: "抵达 Firenze SMN · 准备出发", text: "从酒店步行到主火车站。搭 Regionale 18359，二等座，票号 3045822858。站台未印在票面，提前看大屏；区域车通常开车前才公布站台。", tag: "出发" },
        { t: "08:50", title: "Regionale 18359 · 佛罗伦萨 → 比萨", text: "08:50 开，10:11 到 Pisa S. Rossore。记住下车站是 S. Rossore（不是 Pisa Centrale），出站步行约 10–15 分钟即可到奇迹广场。", tag: "列车", train: "reg18359" },
        { t: "10:15", title: "奇迹广场 · 斜塔、大教堂、洗礼堂", text: "冬季清晨的草地和白石建筑最好拍。斜塔登顶需单独预约购票（自理）；即使不登塔，也建议进大教堂内部看伽利略的吊灯与黑白条纹大理石。", tag: "地标" },
        { t: "12:20", title: "广场边简单午餐", text: "广场东侧餐馆游客较多，挑一家顺眼的或者买个热帕尼尼。12:50 前起身走回 Pisa S. Rossore，别误车。", tag: "午餐建议" },
        { t: "13:46", title: "Regionale 18413 · 返回佛罗伦萨", text: "13:46 从 Pisa S. Rossore 开，15:08 到 Firenze SMN，票号 3045824216。注意 Omio 凭证印有 NOT VALID FOR TRAVEL，请用 Omio App 内有效票。", tag: "列车", train: "reg18413" },
        { t: "15:30", title: "乌菲齐美术馆 / 老桥选择", text: "回酒店略作休整后：方案 A 提前订好 15:45–16:00 乌菲齐美术馆（波提切利《春》《维纳斯的诞生》，门票自理）并在闭馆后走老桥；方案 B 若只逛到老桥，可沿阿诺河上到米开朗基罗广场等万家灯火。", tag: "下午 · 二选一" },
        { t: "19:30", title: "告别翡冷翠的晚餐", text: "找一间喜欢的小馆，点前菜、手工意面和提拉米苏。收拾行李：明天 10:14 的 Frecciarossa 去罗马，不能再安排上午博物馆。", tag: "夜晚" }
      ],
      tips: ["Omio 两张 Regionale：请立即在 App 确认有效票码/激活方式；票面凭证不能替代检票。", "Pisa S. Rossore 回程预留至少 15 分钟站内找车。"],
      vouchers: []
    },
    {
      n: 11, date: "2027-02-01", short: "02.01", wd: "周一", wdEn: "MON", phase: "意大利 · 罗马", place: "Roma", en: "ETERNAL ARRIVAL", theme: "rome",
      title: "许愿池边，把一枚硬币留给罗马", lead: "佛罗伦萨的晨雾还没散尽，罗马的阳光已经在台伯河上。十天旅程过半，此后请用更慢的步速，去爱永恒之城。",
      photo: "assets/photos/trevi.webp", photoPos: "50% 55%", photoCaption: "罗马 · 以泉水与雕塑写成的巴洛克舞台。",
      chips: ["FR 9519 · 10:14", "抵达罗马 11:50", "连住 2 晚"],
      trains: ["fr9519"],
      stay: "Colonna Palace Hotel · 02/01–02/03 · 2 晚",
      hotel: { name: "科隆纳皇宫饭店", sub: "Colonna Palace Hotel · Roma", checkIn: "2027-02-01", checkOut: "2027-02-03", nights: 2, room: "经典单人房 · 1 间", total: "¥1427.44", status: "预订成功", note: "位于罗马历史中心，万神殿与纳沃纳广场都在步行范围。" },
      schedule: [
        { t: "08:00", title: "慢慢吃早餐，收拾行李", text: "提前 15 分钟退房。原计划“上午学院美术馆”与实购车票冲突，无法实现；请把大卫像安排在 1/30 下午或 1/31 返程后。", tag: "重要调整", alert: true },
        { t: "09:35", title: "到 Firenze SMN · 候车", text: "留意大屏站台。Frecciarossa 9519，Super Economy 二等座，10 车厢 5D 座位；PNR AFJ45N，车票号 3045203783。", tag: "出发" },
        { t: "10:14", title: "FR 9519 · 翡冷翠 → 永恒之城", text: "10:14 从 Firenze S. M. Novella 开，11:50 抵达 Roma Termini，1 小时 36 分。基本一路向南，窗外是拉齐奥的田野。", tag: "列车", train: "fr9519" },
        { t: "12:15", title: "Hotel Colonna Palace · 落脚", text: "从 Termini 乘出租车（约 10 余分钟）或公交/地铁+步行到科隆纳皇宫饭店。入住 2 晚经典单人房，先寄存或入住、放下行李。", tag: "落脚" },
        { t: "13:15", title: "第一顿罗马午餐", text: "放下行李后饥肠辘辘。推荐万神殿周边的 carbonara、cacio e pepe（芝士黑胡椒意面）或意式披萨，避开最游客化的主街。", tag: "午餐建议" },
        { t: "14:45", title: "万神殿 · 两千年的穹顶", text: "从酒店步行到 Pantheon。看方形柱廊与直径 43.3 米的穹顶、中央圆孔；万神殿免费但可能排队。若今天只轻松走，也可把这里留到明早再来。", tag: "地标" },
        { t: "16:15", title: "纳沃纳广场 → 特雷维喷泉", text: "穿过纳沃纳广场，看贝尼尼的四河喷泉，再沿小巷走到 Trevi Fountain 特雷维喷泉。傍晚灯光下的海神战车与白石雕塑最动人，记得背对喷泉投一枚硬币。", tag: "巴洛克" },
        { t: "18:00", title: "西班牙台阶与人民广场", text: "从特雷维步行到 Piazza di Spagna，看山上天主圣三教堂下的西班牙台阶（严禁坐台阶）；再搭地铁或步行到 Piazza del Popolo，在双胞胎教堂与方尖碑前看天空变蓝。", tag: "黄昏" },
        { t: "19:30", title: "罗马第一晚 · 晚餐", text: "在三一教堂/科尔索大道或酒店周边吃晚饭，早些回去休息。明天上午要登圣彼得穹顶，下午 15:30 进梵蒂冈博物馆。", tag: "晚餐建议" }
      ],
      tips: ["2/2 15:30 的梵蒂冈博物馆预约已出票；因此把古罗马核心移到 2/3 上午，圣彼得登顶放 2/2 清晨。", "大卫像/乌菲齐/古罗马斗兽场联票均不在现有文件中，需买家自行预约。"],
      vouchers: []
    },
    {
      n: 12, date: "2027-02-02", short: "02.02", wd: "周二", wdEn: "TUE", phase: "意大利 · 梵蒂冈", place: "Città del Vaticano", en: "DOME & MASTERPIECES", theme: "vatican",
      title: "向穹顶攀登，在壁画前失语", lead: "上午，圣彼得的穹顶把罗马铺开在脚边；下午三点半，梵蒂冈博物馆的拉斐尔画室与西斯廷礼拜堂，是不可复制的压轴。",
      photo: "assets/photos/vatican.webp", photoPos: "50% 55%", photoCaption: "梵蒂冈 · 圣彼得大教堂与广场柱廊。",
      chips: ["08:00 圣彼得登顶", "15:30 梵蒂冈博物馆", "全天步行较多"],
      vouchers: [{ type: "vatican", title: "Musei Vaticani · 梵蒂冈博物馆", sub: "On Line - Anonimo · Biglietto d'ingresso", date: "2027-02-02 15:30", code: "2L4AYXP0A7IJCEMDD", extra: "订单 01-01-1 · 入馆通道 Corridoio 1 / Passageway 1", price: "€27.00", image: "assets/tickets/vatican.webp", imageAlt: "梵蒂冈博物馆电子票，含条码与票号 2L4AYXP0A7IJCEMDD", linkLabel: "打开预约凭证 ↗" }],
      schedule: [
        { t: "07:15", title: "早起 · 出发去梵蒂冈", text: "从酒店附近乘 40/64 路公交或地铁 A 线到 Ottaviano，步行到圣彼得广场。穿舒适的鞋，教堂应穿着得体。", tag: "早上" },
        { t: "08:00", title: "圣彼得大教堂 & 登穹顶", text: "先去圣彼得大教堂广场安检，再排队登穹顶：先乘电梯/走螺旋坡道到屋顶，随后有 300 多级旋转台阶，越往上越窄。冬季早上人少，约 1.5–2 小时。大教堂免费，穹顶票需现场/官方购买，未含在现有订单中。", tag: "登顶" },
        { t: "10:30", title: "圣彼得广场与周边漫步", text: "下来后在大教堂内部看米开朗基罗《圣殇》与贝尼尼的青铜华盖；绕到广场中央看方尖碑和两侧柱廊。若累了就在附近咖啡馆休息，不要硬撑到下午。", tag: "广场" },
        { t: "12:00", title: "午餐 · Prati / Borgo 一带", text: "在梵蒂冈北边的 Prati 区找间安静的 trattoria，吃一份正午套餐，留够体力给博物馆。", tag: "午餐建议" },
        { t: "14:50", title: "抵达梵蒂冈博物馆入口", text: "入口在 Viale Vaticano，沿城墙排队安检（堪比机场安检）。持电子票 2L4AYXP0A7IJCEMDD 入场，15:30 入场时段，不要迟到。带有效身份证件。", tag: "重要" },
        { t: "15:30", title: "梵蒂冈博物馆 · 拉斐尔画室 & 西斯廷礼拜堂", text: "完整票价 €27（含 €5 预约服务费）。建议路线：松果庭院 → 挂毯/地图画廊 → 拉斐尔画室（《雅典学院》）→ 西斯廷礼拜堂（米开朗基罗《创世纪》与《最后的审判》）。西斯廷禁止拍照，博物馆馆藏巨大，选重点精逛约 3 小时。", tag: "已预约" },
        { t: "18:30", title: "傍晚出馆 · 圣天使堡夜景", text: "出馆后沿 Via della Conciliazione 或步行到 Castel Sant’Angelo 外，看台伯河上天使桥的夜色。坐公交/地铁回酒店附近吃晚饭。", tag: "夜晚" }
      ],
      tips: ["票面是 2/2 15:30，非上午。请把圣彼得登顶安排在上午，把两处看作同一天的一前一后。", "西斯廷礼拜堂内严禁拍照。大教堂登顶并非本票包含项目。"],
      vouchers2: []
    },
    {
      n: 13, date: "2027-02-03", short: "02.03", wd: "周三", wdEn: "WED", phase: "意大利 → 归途", place: "Roma → Home", en: "ARRIVEDERCI, ROMA", theme: "homeward",
      title: "最后一次早安罗马，然后回家", lead: "最后半天，让两千年的石头替你讲完故事。午后取上行李，去菲乌米奇诺机场——把没吃够的 carbonara 和没投完的愿望，留给下次。",
      photo: "assets/photos/pantheon.webp", photoPos: "50% 50%", photoCaption: "万神殿 · 罗马假期最后的晨光。",
      chips: ["古罗马核心 · 上午", "MU788 → MU5163 · 20:40", "菲乌米奇诺 T3"],
      flight: { label: "回程航班 · 行程备忘", route: "罗马 → 归途", number: "MU788 接 MU5163", time: "2 月 3 日 20:40", airport: "菲乌米奇诺机场 T3", status: "跨夜返程", note: "按您的行程备忘：2/3 20:40 菲乌米奇诺 T3 出发，MU788 接 MU5163。具体到达城市、航站楼与中转时刻以出票信息为准。", accent: "wine" },
      schedule: [
        { t: "07:30", title: "早餐 · 退房寄存行李", text: "Hotel Colonna Palace 退房，把行李寄存在前台。轻装出门，今天上午留给古罗马。", tag: "早上" },
        { t: "08:30", title: "古罗马核心 · 斗兽场 + 古罗马广场 + 帕拉蒂诺山", text: "预约最早场次进入斗兽场（门票自理、未在订单中），再经君士坦丁凯旋门进入古罗马广场，登上帕拉蒂诺山看罗马发源地与废墟全景。三处联票一次走完约 3.5–4 小时；冬日注意防风。", tag: "世界遗产" },
        { t: "12:45", title: "Monti 街区午餐 & 最后的采买", text: "斗兽场出来就是 Monti 的文艺小巷。吃一顿罗马披萨或意面，买些咖啡豆/柠檬巧克力伴手礼。时间紧，不要跑远。", tag: "午餐 · 购物" },
        { t: "14:30", title: "取行李 · 前往菲乌米奇诺 FCO", text: "回酒店取行李，前往 Roma Termini 搭 Leonardo Express（约 32 分钟到 FCO）或预订送机。建议 15:00–15:30 从酒店出发，约 16:15–17:00 到机场，为晚高峰与退税留出时间。", tag: "返程提示" },
        { t: "20:40", title: "MU788 接 MU5163 · 告别意大利", text: "按行程备忘于 20:40 从罗马菲乌米奇诺机场 T3 起飞，MU788 接 MU5163 返回。跨夜飞行；结伴检查护照、登机牌与所有随身物品。", tag: "航班" },
        { t: "下一站", title: "Arrivederci!", text: "从莱茵河的灰蓝到台伯河的金色，十二夜十三页。旅途愉快，一路平安。", tag: "终章" }
      ],
      tips: ["斗兽场/古罗马论坛/帕拉蒂诺山上午联票请及早预约；这是最后一天唯一的大景点。", "航班 20:40，建议提前约 3 小时抵达 T3；不要把它误记成“下午 20:40”。"],
      vouchers: []
    }
  ]
};
