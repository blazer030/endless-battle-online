## Context

技能每一級的文字由 `SkillSummary`（Application）產生，有兩種形式：

- `RowsOf`：數值列（`Role`、`Trigger`、`Cost`、`Effect`、`Cooldown`），`GET /api/skills` 裡各職業的技能、`GET /api/jobs` 的每級資料、奧義都用它。效果目前是一整列，多個效果用「、」接起來；整招時機（魔法命中後、普通攻擊命中後）寫在效果文字最前面。
- `Of`：用「｜」接成一句的摘要，`GET /api/skills` 的 `skills[].summary`、`GET /api/public/jobs`、冒險頁技能列提示在用。

效果文字的括號裡也會出現「、」（例如「下一擊傷害 +20%、必定暴擊」是一個效果），前端沒辦法自己把一整列拆回一條一條。

前端現況：角色頁技能卡分「目前／下一級」兩欄；職業詳情展開後每級一行；冒險頁選技能卡片只顯示發動與消耗兩列，提示只有一句摘要。

## Design Source

- 來源：成品「EBO 設計」（Y1nSuzweihhZm9NQEbZSts）版本 1798223335-a81d，板子 `CharacterFit`、`AdventureFit`（說明區已更新），2026-12-26 取得。
- 快取：沒有 `.dc.html` 可存，`.spectra/design-cache/skill-info-unified/` 不建立。稿的工作檔在 `.design-work/work/skillinfo/`：`info.js`（`skInfo`，新舊比對的參考寫法）、`info.css`、`check-all.mjs`、`data.json`（用現行技能產生的示範資料）。
- 看畫面（在 `.design-work` 下）：`python3 ../.claude/skills/ebo-canvas/scripts/canvas.py play CharacterFit -c fit/src -o x -s "this.startView = 'stats'=>this.startView = 'detail15'"`，把最後的 `detail15` 換成下列狀態名：
  - `CharacterFit`：`skillsStep`、`skillsExt`、`skillsCond`、`skillsCall`、`skillsFull`、`skillsAura`、`skillsEcho`（角色頁技能卡）；`detailCur`、`detailTen`、`detailTen5`、`detailCall`、`detailPas`（職業詳情）；15 級：`skills15`、`skills15Max`、`up15`、`detail15`、`detail15End`。
  - `AdventureFit`：`tip2`、`tip4`（技能列提示）、`slot2`、`slot4`、`slot1Long`（選技能）。
- 顏色、圖、其餘字級以板子為準；稿裡顏色是直接寫的色碼，實作要用 `theme.css` 的變數。下表只列尺寸。

| 項目 | 數值 |
| --- | --- |
| 第一行（機率／發動、消耗、冷卻） | 名稱 11px、數值 13px 粗體，欄距 16，放不下折行 |
| 效果 | 一條一行，13px、行高 1.5，前面 5px 菱形，行距 3 |
| 等級條上方的「Lv 7 / 15」 | 17px |
| 等級條 | 原生 range、整級停；條高 6、點擊區高 36、握把 24 |
| 等級條上的點 | 每級一個小點；有新效果的等級 12px 圓點，漸層同握把、沒有外框 |
| 等級條下的數字 | 只標頭、尾與有新效果的等級 |
| 冒險頁技能列提示 | 寬 228 |
| 角色頁等級菱形 | 超過 10 級時 8×9、間距 1 |
| 角色頁「精通」章 | 紅色，同升級彈窗 |

15 級的十字斬與前置技能的狀態是示意，數值是假的。

## Goals / Non-Goals

**Goals:**

- 四處用同一個區塊、同一套寫法顯示技能的一級。
- 升級前看得出哪個數字變了、多了什麼、少了什麼。
- 選技能時看得到效果、消耗、冷卻。

**Non-Goals:**

- 不改任何技能的內容、數值與效果文字的寫法；不新增 15 級的技能。
- 不動摘要文字（`SkillSummary.Of`）與用到它的 `GET /api/public/jobs`；`GET /api/skills` 的 `summary` 欄位保留。
- 不處理 624 高時展開技能後「升級」鈕在畫面外（盤點第 8 項，角色頁上半部另案）。
- 20 級：等級條放得下，角色頁的菱形放不下，到時再調。
- 需求原本寫「各級只列會變的數字」，定稿改成等級條選一級（使用者指定）：有些招在 Lv 5、Lv 10 會多出或換掉整條效果，只列數字看不懂。

## Decisions

### 數值列裡效果逐條、時機獨立，不另開欄位（主 session 的決定，可改）

`RowsOf` 仍回一串 `kind`＋`text`：`Effect` 列變成每個效果一筆，新增 `Timing` 種類放整招時機，效果文字不再帶時機。順序：`Role`、`Timing`、`Trigger`、`Cost`、`Effect`…、`Cooldown`。一個效果＝`SkillSummary` 現在用「、」接起來的每一段（出手整段算一個、每個命中後效果各一個、每個等級效果各一個）；效果自己文字裡的「、」不拆。好處是三支 API 的形狀都不變，只是列數變多。

否決：另給 `effects: string[]` 與 `timing` 欄位——要同時改三個回應型別，資訊卻一樣。

### 摘要文字不變

`SkillSummary.Of` 的輸出一個字都不變（效果仍用「、」接、時機在前）。先做一個行為不變的重構，把「效果清單」抽成 `Of` 與 `RowsOf` 共用的來源，再改 `RowsOf`。

### 後台技能預覽的文字不變

`SkillPreview`（admin）現在取唯一一筆 `Effect` 列；改成把多筆接回去（時機在前、「、」相接），預覽結果與現在相同。

### 新舊比對在前端做，規則寫在 `src/game`

比對規則見規格 `character-screen`「Skill information block」，參考寫法是稿的 `skInfo`（`.design-work/work/skillinfo/info.js`）。實作放 `frontend/src/game/skillInformation.ts`（純 TS）：輸入兩級的數值列，輸出第一行的各項與效果各行，每行是幾段帶標記的文字（一般、舊值、新值、新增、劃掉）。React 元件只負責畫。

### 冒險頁用技能總覽裡同一招的數值列

選技能卡片本來就用 `GET /api/skills` 各職業技能的 `rows`（學到那一級）；技能列提示原本用 `summary`，改用同一份 `rows`。不需要新的 API 欄位。

### 等級條用原生 range

鍵盤、讀屏、拖拉都由瀏覽器處理；稿上用 `touch-action: pan-y` 讓手指從條上開始時仍能上下捲頁，這一點稿沒有在手機上驗過，列為實機確認項目。

## Implementation Contract

**行為**

- 後端：`RowsOf` 的輸出照規格 `skill-learning`「Skill level detail rows」；`Of` 與後台預覽文字不變。規則都在 Application／Domain，Api 只轉資料。
- 前端：`SkillInformation` 元件吃 `skillInformation.ts` 的結果，角色頁技能卡、升級／習得彈窗、奧義卡（技能頁與職業詳情）、職業詳情的技能、冒險頁選技能卡片與技能列提示都用它；舊的兩欄、每級一行、只有發動與消耗的寫法全部移除。

**資料形狀**

- `SkillDetailKind` 多一個 `Timing`；回應型別不變。
- `skillInformation.ts`（名稱可調，行為以規格為準）：
  - 由一級的數值列建出區塊（第一行各項＋效果各行）。
  - 與前一級比較（完整比較／只標新增 兩種）。
  - 算出一招技能哪些等級要在等級條上標出來。

**失敗**

- 這次沒有新的請求與失敗情況；數值列裡出現前端不認得的種類時照現有轉換層的做法處理（不在畫面層猜）。

**驗收**

- 四份規格差異的每個情境都有測試（字級、間距、顏色、條的外觀不寫測試，實機對照板子）。
- `SkillSummary.Of` 的現有測試不改斷言、全部通過。
- `./scripts/check.sh` exit 0；OpenAPI 與兩份 `schema.ts` 由指令產生。
- 實機：390×780 與 390×624，角色頁技能卡（未學、可升、滿級、奧義）、職業詳情（5 級、10 級、奧義）、升級彈窗、冒險頁選技能與提示，各對照板子的狀態；手機尺寸模擬觸控拖等級條，並確認手指從條上開始能上下捲頁。

**範圍**

- 在內：上述 API 數值列、四處畫面、15 級時等級條與菱形的排法。
- 不在內：見 Non-Goals。

**硬規則**

- 遊戲規則與文字產生不搬到 Api 或前端（前端只做比對與排版）。
- `schema.ts`、`backend/openapi` 是產生檔，用 `dotnet build`、`pnpm generate:api` 更新。
- 顏色用 `theme.css` 的變數；現有變數不夠用時先回報，不自己加色碼。
- 測試用自己的假資料，不讀正式內容。
- 不涉及內容檔、資料表、scaffold、admin 路由。

## Risks / Trade-offs

- 比對靠「把數字換成記號後文字相同」，之後效果文字的寫法若改得很不一樣（不只是數字），升級時會顯示成一條劃掉、一條新增，不會錯但比較吵。
- 稿的比對用現行技能每一級驗過（EBO-design 回報，主 session 沒有重跑）；實作的測試不能讀正式內容，所以用規格裡那幾種情況的假資料，涵蓋面比稿的驗證小。
- 手機上手指拖等級條、以及從條上開始捲頁沒有實測過。
- 冒險頁卡片拿掉介紹文後，想看介紹要到角色頁或職業詳情。
