# 問卜 fortune

一個純靜態嘅占卜網頁:塔羅、紫微斗數、八字、合盤、易經、求籤、生命靈數、西洋星盤、姓名學。冇伺服器、冇 AI,全部喺瀏覽器計算,資料只儲存喺用家部裝置。

## 用法

- 直接開 `index.html`,或者喺 GitHub repo 嘅 Settings → Pages 揀 `main` branch,就可以用網址開。
- 網址加 `?demo` 會載入示範出生資料,方便試用。

## 檔案結構

```
index.html          外殼、導覽、個人資料對話框
css/style.css       共用樣式(夜空主題)
js/core.js          路由、個人資料、問題分析、歷史、共用工具(window.F)
js/<模組>.js         每種占卜嘅介面同邏輯
js/<模組>-data.js    每種占卜嘅解讀內容(零件)
vendor/             開源計算庫:iztro(紫微)、lunar-javascript(八字/農曆)、astronomy-engine(星盤),全部 MIT
```

資料檔用 `.js`(設定 `window.XXX_DATA`)而唔係 `.json`,咁直接雙擊 `index.html` 都用得(`file://` 唔准 fetch)。

## 模組規範

每個模組喺自己個檔案登記:

```js
F.register({
  id: 'tarot',            // 對應 index.html 入面 <section id="v-tarot">
  name: '塔羅',
  desc: '一句介紹,首頁卡片用',
  icon: '<svg viewBox="0 0 48 48">…</svg>',  // 首頁圖示,用 #f2c879 / #ff8fa8 / #b8abd6
  render(root) { … },    // 第一次打開時建立介面
  onShow() { … }         // 可選,每次切換到呢頁都會叫
});
```

共用工具(`window.F`):

| 工具 | 用途 |
|---|---|
| `F.$` `F.$$` `F.esc` | 選取元素、HTML 跳脫(所有用家輸入都要 esc) |
| `F.rnd(n)` `F.shuffle(a)` `F.pick(a)` | 加密級隨機 |
| `F.store.get/set` | localStorage(已包 try) |
| `F.profile(who)` `F.birth(who)` `F.hasProfile(who)` | 出生資料;`who` 係 `'me'` 或 `'partner'`。`F.birth` 會計真太陽時同 iztro 時辰 index |
| `F.onProfile(cb)` `F.openProfile(who)` `F.needProfile(who, what)` `F.profileLine(who)` | 資料變更、打開表單、未填資料嘅提示、顯示一行資料 |
| `F.analyze(q)` | 分析問題:`{topic, intent, about, worry, back}` |
| `F.aiPrompt({method, question, context, body})` `F.aiButton(getText)` | 「複製去問 AI」 |
| `F.history.add({method, title, summary})` | 儲存紀錄 |
| `F.s2t(str)` | lunar-javascript 輸出嘅簡體字轉繁體 |
| `F.toast(msg)` `F.copy(text)` | 提示、複製 |

樣式 class:`.head`(標題區)、`.panel`、`.grid` `.grid2` `.row` `.stack`、`.field`、`.btn` `.btn.ghost` `.btn.rose` `.btn.small`、`.chips` `.chip[aria-pressed]`、`.out`(結果區)、`.answer .lead`(最頂一句答案)、`.item`、`.sec-t`、`.bars .bar`、`.timeline .tl`、`.tag` `.pill` `.note` `.good` `.bad` `.hl`。

解讀輸出次序統一:**一句答案 → 整體 → 逐項 → 關鍵重點 → 建議 → 複製去問 AI**。語言用廣東話口語、繁體字。

## 授權

程式碼同解讀文字:MIT。vendor 入面嘅庫各自 MIT。

## 已知限制

- **易經**:卦辭、爻辭原文未加(冇已核實嘅來源);384 爻用嘅係白話解讀。
- **求籤**:60 支係本 app 原創籤文,唔係觀音靈籤。
- **姓名學**:內置約 790 字嘅康熙筆劃係憑記憶整理,未逐字核對;唔肯定嘅字會標「請核對」或者要用家自己填。
- **星盤**:未處理夏令時間(包括香港 1979 年前);流年行運用頁面載入嗰刻嘅位置。
- **紫微**:大限、流年、流月嘅感情分數係簡化規則(唔計宮干自化、飛星、小限)。
- **八字**:格局唔計從格、化格;身強弱同喜用神用簡化計分。
- **塔羅**:部分小牌嘅第二版本同第一版本意思接近。
