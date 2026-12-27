## Context

資訊頁的外框、網址解析（`src/game/infoPath.ts`）、明細視窗（`src/ui/info/InfoWindow.tsx`，寬度由外面給）與職業分頁已在 `info-page-jobs` 做好（封存在 `docs/spectra/changes/archive/2026-12-27-info-page-jobs/`，色票對照表與外框數值在那份 `design.md`）。這次加第二個分頁。

現有規則（都在 Domain，這次不改規則）：

- 怪物在內容裡是 Lv 1 的樣子，遇到時照等級放大：`MonsterLevel.AtLevel`（每級 1.05 倍、乘完四捨五入）；技能等級跟著怪物等級升：`MonsterLevel` 的技能等級算法。
- 經驗 `RewardFormulas.Experience(monster, level, areaMultiplier)`、金錢 `RewardFormulas.Money`；大區與星數的倍率、等級加成在 `PlaceConditions`（`area.Stars[stars - 1]` 的 `LevelBonus` 與 `ExperienceMultiplier`）。
- 掉落：`DropRoller.Roll` 用分母 ⌊`Topr` × 0.9⌋，分母不到 1 一定掉；`DropEntry.DropsAt` 可限制怪物等級範圍。怪物的掉落之外，地點也有自己的掉落（`world.json` 的 `places[].drops`）。
- 怪物在哪個地點、分區、幾級遇到寫在 `encounters.json`。
- 稀有度 `MonsterDefinition.Rarity`；屬性名稱 `ElementTable.Name`。

正式內容的現況（2026-12-27 量的，只當背景，測試不釘）：四個大區 17 個地點、173 隻怪物，每隻只出現在一個地點；17 隻稀有；怪物自己的掉落 49 筆、都沒有等級限制；地點掉落 360 筆。內容圖 `monsters` 173 張、`battlefields` 21 張、`items` 187 張。

## Goals / Non-Goals

**Goals**：不登入就能查四個大區每隻怪物在各星數下的等級、能力、經驗、金錢、技能與掉落機率；數字跟遊戲裡實際遇到的一致。

**Non-Goals**：見 proposal。另外不做排序切換、不做依屬性或稀有度篩選（稿上沒有）。

## Decisions

### 數字全部由後端算，前端只排版

每隻怪物 × 五個星數的等級範圍、最低級與最高級的能力、經驗、金錢、技能等級與技能數值列，都在 Application 用 Domain 現有的函式算好放進回應。前端不重寫 1.05 倍或經驗公式——稿的 `logic.js` 是自己算的，那是做稿用的，不照搬。

理由：硬規則「遊戲規則只寫在 Domain」；規則之後調整（平衡另有人負責）時資訊頁自動跟著對。

替代方案：只回 Lv 1 的值與星數表、前端算——少 5 倍資料，但規則會有第二份，否決。

### 回應的形狀

`GET /api/public/info/monsters` 回一個物件：

- `areas`：公開的大區，照內容順序。`id`、`name`。
- `places`：公開大區的地點，照大區再照地點在大區裡的順序。`id`、`name`、`areaId`、`subPlaces`（分區名稱）、`stars`（五筆：`stars`、`minimumLevel`、`maximumLevel`＝地點的建議等級加該星數的等級加成）、`drops`（地點掉落：`itemId`、`itemName`、`denominator`）。
- `monsters`：出現在公開地點的怪物，照地點順序、同地點照怪物 id 的數字。`id`、`name`、`element`（數字）、`elementName`、`rarity`、`placeId`、`subPlaces`（出現的分區名稱；整個地點都出現時是空陣列）、`drops`（怪物自己的掉落：`itemId`、`itemName`、`denominator`、`minimumMonsterLevel`、`maximumMonsterLevel`，後兩個可為 null）、`stars`（五筆）。
- 怪物的 `stars` 每筆：`stars`、`minimumLevel`、`maximumLevel`、`minimum` 與 `maximum`（各是該等級的 `healthPoints`、`manaPoints`、`physicalDamage`、`magicDamage`、`physicalArmor`、`magicArmor`、`strength`、`intelligence`、`agility`、`spirit`、`experience`、`money`）、`skills`（`id`、`name`、`rate`、`level`、`rows`）。

細節：

- 「公開的大區」＝有任何怪物圖已重做的四區；判斷方式這次用設定寫明：Application 裡一個常數集合列出不公開的大區 id（目前只有 `restricted`），不從內容推斷。之後禁區重做完，把它從集合拿掉即可。
- 怪物的等級範圍＝它在 `encounters.json` 所有列的最低與最高等級，再加星數的等級加成。
- 技能等級用該星數的**最低等級**算（同一個星數裡等級範圍通常只差一兩級）；`rows` 用 `SkillSummary.RowsOf`，跟職業技能同一種列。`rate` 是 `monster-skills.json` 的發動率。
- `denominator` 由 Domain 提供：把 `DropRoller` 裡算分母的那一行抽成公開函式（結構性變更，`Roll` 改呼叫它），回應直接給這個整數；小於 1 的給 1。
- 內容裡沒有的道具 id 不該出現（載入時已檢查）；`itemName` 取內容的道具名稱。
- 回應大小先量：173 隻 × 5 星 × 兩組十二個數字加技能列，估計 300～600 KB（未量）。任務裡量正式內容的實際大小；超過 800 KB 就停下回報，改成技能列只給一份等級對照。

### 網址

| 網址 | 畫面 |
| --- | --- |
| `/info/monsters` | 怪物清單，第一個大區、1 星 |
| `/info/monsters?area=<大區 id>&stars=<1～5>` | 該大區、該星數的清單 |
| `/info/monsters/<怪物 id>` | 清單上開著那隻怪物的明細（`area`、`stars` 照帶） |

- `area` 是預設（第一個大區）時不寫、`stars` 是 1 時不寫。不認得的 `area`、`stars` 當成預設並改掉網址；不存在或不公開的怪物 id 改成 `/info/monsters`（保留 `area`、`stars`），都用 `replaceState`。
- 換大區、換星數用 `replaceState`（不加瀏覽紀錄）；開明細、明細之間移動用 `pushState`（跟職業一樣）。
- 搜尋文字不進網址，重新整理就清掉。
- 從網址直接開某隻怪物而沒有 `area` 時，清單顯示該怪物所在的大區，並把 `area` 補進網址——關掉明細時才會停在它旁邊。
- `/info` 仍導到 `/info/jobs`。`infoPath.ts` 的解析與產生擴充成兩個分頁，職業的網址行為不變。

### 清單

- 篩選面板：標題「怪物」與搜尋框（placeholder「怪物名稱」，有字時右邊有清除鈕）；下一列左邊是大區（文字＋底線的分頁樣式，跟上方列的分頁同一種），右邊是「星數」與 1～5 的平面鈕（選中是紙色底）。手機：搜尋框自己一列滿寬；大區列可左右捲；星數自己一列、五顆平分寬度。
- 有搜尋文字時不看大區：列出四個大區裡名稱包含那段文字的怪物（依地點分區照舊），大區分頁都不是選中狀態；選任一個大區會清掉搜尋。沒有結果時顯示面板「沒有「<文字>」」。
- 地點區塊：標題列高 104（手機 92），底是該地點的戰鬥背景（`battlefields`，鍵是地點 id；`object-fit: cover`）蓋一層由左到右的黑色漸層（78% → 50% 於 45% → 5% 於 80%），上面是地點名稱、`Lv <最低>～<最高>`、分區名稱用「、」相連。下面是怪物卡片格線：電腦 `repeat(auto-fill, minmax(170px, 1fr))`、間距 12；手機一列兩張、間距 8。
- 怪物卡片：正方形的怪物圖（`monsters`，鍵是怪物 id；底色 secondary-100、圓角 5）、名稱（Noto Serif TC 700 16px）、`Lv <最低>～<最高>　<屬性>屬性`（13px、等寬數字；最低與最高相同時只寫一個數字）；稀有怪左上角有「稀有」標籤。整張卡可按，開明細。沒有怪物的地點不列（只有搜尋時會發生）。

### 明細視窗

沿用 `InfoWindow`（`maximumWidth` 960），手機標題列的字是「怪物」。

- 上半部固定：地點的戰鬥背景，上面置中站著怪物圖；高度電腦 276、手機 230；怪物圖 236／200、離底 16／14；下緣 80px 淡出。沒有男女切換。
- 下面可捲，電腦兩欄、手機一欄依序：
  1. 名稱、`<屬性>屬性` 標籤、稀有怪的「稀有」標籤；下一行是出現地點：地點名稱，只在部分分區出現時後面接全形空格與那些分區名稱（「、」相連）。
  2. 技能：每招一列——名稱、`發動率 <rate>%`、效果（`rows` 裡種類是效果的那幾列文字，一列一行；觸發、消耗、冷卻與等級不顯示——稿上只有一段效果文字）。沒有技能時寫「沒有技能」。
  3. 能力：標題旁是 `Lv <範圍>` 與星數 1～5 的切換（跟清單共用同一個星數，會改網址）。下面兩欄的名稱／數值：HP、SP、物理傷害、魔法傷害、物理護甲、魔法護甲、力量、智力、敏捷、精神、經驗、金錢；數值是 `<最低>～<最高>`（千分位；相同時只寫一個）。手機最後兩項（經驗、金錢）各佔整列。
  4. 掉落：怪物自己的與地點的合在一起，照機率由高到低（相同時怪物自己的在前、再照內容順序）；每列是道具圖（`items`，鍵是道具 id，36px）、道具名稱、機率。有等級限制而該星數的等級範圍完全不在限制內的掉落不列。
- 電腦左欄是 1、2，右欄是 3、4；手機順序 1、3、2、4（稿的 `o2`～`o4`）。
- 掉落列這次不是按鈕（道具分頁還沒有）；做成之後能換成按鈕的元件。

### 機率的寫法

機率＝100 ÷ `denominator`（%）。1% 以上寫到小數一位、尾端的 `.0` 去掉；不到 1% 留兩位有效數字。寫在 `src/game` 的純函式。

| denominator | 顯示 |
| --- | --- |
| 1 | 100% |
| 3 | 33.3% |
| 100 | 1% |
| 129 | 0.78% |
| 1296 | 0.077% |

### 讀取、失敗與分頁

- 讀取中與讀取失敗的面板沿用職業分頁的做法（「讀取中」；「讀取失敗」＋「重試」）。
- 怪物資料只在第一次進怪物分頁時請求一次，切到職業再回來不重抓；職業分頁也一樣不因切換重抓。
- 上方列分頁順序：職業、怪物。切分頁加一筆瀏覽紀錄，並把另一個分頁的明細關掉。

## Design Source

- 成品 `Y1nSuzweihhZm9NQEbZSts` 板子 InfoFit，版本 `1798309703-a3d8`；快取 `.spectra/design-cache/info-page-monsters/InfoFit.dc.html`（跟職業那份同一個檔）。來源 `.design-work/work/infopage/`（`style.css`、`build.py` 的 `MONS` 與 `DET`、`logic.js`）。
- 讀 CSS 的規則：同一個選擇器後面的蓋掉前面的，`/* ══ 新 UI ══ */` 註解之後是最後結果；`.m` 開頭是手機版。色碼照 `info-page-jobs` 設計文件的色票對照表換成 Tailwind 類別，表上沒有的色碼（例如稀有標籤的底 `#86591C`）取最接近的色票、在回報裡列出。
- 稿上怪物圖與戰鬥背景是拼圖（`.mp`、`--c`／`--r`），正式頁用 `contentAssets` 的單張圖；道具在稿上是佔位圖，正式頁有圖用圖。

主要數值（電腦／手機）：

| 項目 | 值 |
| --- | --- |
| 篩選面板 | 黑 70%、圓角 10、內距 14 20 0／10 12 0；大區列上緣 1px 線 |
| 搜尋框 | 寬 300／滿寬、高 42、圓角 6、1px 框、左側放大鏡 18px |
| 地點區塊 | 黑 70%、圓角 10、下內距 16／10、區塊間距 14／10 |
| 地點標題列 | 高 104／92、內距 0 24／0 16；名稱旁 `Lv` 14px；分區 14／13px |
| 卡片格線 | 內距 0 16／0 8、上距 12 |
| 稀有標籤 | 卡片左上 14 14、12px、行高 20、圓角 3 |
| 明細視窗 | 寬 960、離上方列 22（沿用 `InfoWindow`） |
| 能力列 | 兩欄、欄距 24；每列上下 6、下緣 1px 線；名稱 14px、數值 700 等寬數字 |
| 星數鈕 | 最小寬 44、高 32（手機高 40、平分寬度）、間距 4 |
| 技能列 | 上下 9、下緣 1px 線；名稱 Noto Serif TC 700 15px；發動率 13px；效果 14px success-200 |
| 掉落列 | 圖 36、圓角 5、底 secondary-100；名稱 Noto Serif TC 700 15px；機率 700 14px 等寬數字 |

## Implementation Contract

**硬規則**

- 遊戲規則只在 Domain：等級放大、經驗、金錢、技能等級、掉落分母都呼叫現有函式，Application 只組資料，Api 只轉型別；前端不寫這些公式。
- `backend/openapi` 與 `frontend/src/api/schema.ts` 由 build 與 `pnpm generate:api` 產生，不手改。欄位用完整名稱、小駝峰；DTO 只在 `src/api` 的 Converter 轉成 VO。
- 測試用 `EndlessBattle.Tests/TestContent/`，不讀正式內容、不釘正式內容的筆數與數值。
- 前端：TypeScript strict、不用 `any`；資料整理在 `src/game`；顏色只用色票的 Tailwind 類別；內容圖只透過 `contentAssets`（缺圖顯示該類佔位圖）；資訊頁不建立 Pixi。
- 不涉及資料表、migration、scaffold、admin、內容檔、內容圖清單。

**行為**

- `GET /api/public/info/monsters` 不用 token，欄位與算法照 `specs/public-game-data/spec.md`。
- `/info/monsters` 的清單、明細、網址照 `specs/info-page/spec.md`；版面照 Design Source。
- 職業分頁的行為與 `GET /api/public/info/jobs` 不變。

**驗收**

- 規格每個情境有一條測試；樣式不寫測試。
- 實機 1280 與 390（另抽 360、768、844×390）對照稿截圖：清單、換大區、5 星、搜尋「龍」、搜尋不到、普通怪與稀有怪的明細；明細的數字抽一隻對照遊戲裡同星數實際遇到的同一隻怪（或用平衡報告／單元測試的值）；直接開明細網址、重新整理、上一頁、‹、✕ 都正確；沒有整頁橫向捲動；職業分頁照常。
- 回報正式內容下的回應大小。
- `./scripts/check.sh` exit 0。

**範圍內**：怪物分頁（清單、明細）、公開 API、上方列第二個分頁、掉落分母的公開函式。**範圍外**：道具與機制分頁、掉落列連到道具、禁區、標題畫面入口、任何遊戲規則的改動。

## Risks / Trade-offs

- 回應大小是估計值，還沒量；太大時的退路寫在「回應的形狀」。
- 稿的數字是做稿時用前端自己算的，可能跟後端四捨五入的結果差 1；以後端為準。
- 技能等級只用最低等級算，等級範圍跨過 10 的倍數時，最高級的怪技能會高一級而頁面沒寫出來。
- 清單一次畫一個大區（約 40 隻）；搜尋時最多 173 隻，數量不大，不做分段載入。
- 真手機的手感（大區列左右捲、整頁明細）無頭瀏覽器驗不到。
