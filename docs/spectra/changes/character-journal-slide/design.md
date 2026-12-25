## Context

角色頁的版面由舞台高 H 算出（規格 `character-screen`「Character screen layout follows the stage height」）：桌緣 dt、手帳分頁籤在 dt + 4、手帳紙頁從 dt + 40 到舞台底，內容在紙頁裡捲動。H＝624 時紙頁只有約 272px。錢袋在桌緣木條左邊，兩個分頁都看得到。技能頁的職業選單打開時是把清單往下推的一段。職業詳情鎖住的職業在「轉職」鈕下只寫「還有 N 項條件未達成」。

這個變更與 `skill-info-unified` 都會改 `character-screen` 的「Job detail」條文與技能卡的畫面。

## Design Source

- 來源：成品「EBO 設計」（Y1nSuzweihhZm9NQEbZSts）板 `CharacterFit`，版本 1798224589-7657，2026-12-26 取得。
- 快取：不另存到 `.spectra/design-cache/`；板子原始檔是 `.design-work/fit/src/CharacterFit.dc.html`（git 忽略），補丁與點擊測試在 `.design-work/work/uxfix/`（`patch-upper*.py`、`test-upper.js`、`test-pick.js`、`test-pick44.js`）。
- 看畫面（在 `.design-work` 下，`$S` 是 `../.claude/skills/ebo-canvas/scripts`）：`python3 $S/canvas.py play CharacterFit -c fit/src -o cf -s "this.startView = 'stats'=>this.startView = 'skillsPick44c'"`；狀態名：`stats`、`statsUp`（手帳抬到頂）、`skillsStep`、`skillsLow`、`skillsPickMany`、`skillsPick44`、`skillsPick44c`（職業選單）、`skillsRich`、`detailLock`、`detailTwo`（轉職條件）。
- 顏色、圖、字型以板子為準；下表只列位置與尺寸（390 寬舞台上的 px）。

| 項目 | 數值 |
| --- | --- |
| 手帳抬到頂 | 手帳上緣（含分頁籤）離舞台頂 8，分頁籤與「城鎮」返回鈕同一排；紙頁從 48 到舞台底 |
| 紙頁可見高度 | H 624：272 → 576；H 780：388 → 732 |
| 手帳底圖 | 高度拉到 125%，抬到頂時底下才不會露出書的下緣 |
| 立繪與登記證淡出 | 手帳在頂時，0.2 秒 |
| 錢袋 | 技能頁職業列上面自己一行、靠右；高 22、圖 20、數字 15px Cinzel |
| 職業選單的階級分頁 | I～V 一排，高 36 |
| 職業選單的職業格 | 兩欄，每格高 40、間距 6 |
| 轉職鈕下的未達成條件 | 一項一行；放不下時「目前 Lv N」折到下一行靠右 |

稿用一階 4 個、其他四階各 10 個職業排（每階最多 5 列，624 高不用捲）；三階以後的職業名是示意。超過 10 個職業的階級沒有畫。

## Goals / Non-Goals

**Goals:**

- 624 高時角色頁能看的內容多一倍以上，展開技能卡後看得到「升級／學習」。
- 職業多到 44 個時選單仍然一次看得完一階。

**Non-Goals:**

- 不改桌子、立繪、登記證的位置與大小（版面條文的數值不動）。
- 不改技能頁列出哪些職業（現職＋教過已學技能的職業）。
- 不改職業列表與職業詳情其他部分；職業詳情底部的「轉職條件」一節照舊。
- 不新增三階以後的職業；一階超過 10 個職業時的排法不在這次。
- 技能卡內容（技能資訊區塊）屬於 `skill-info-unified`。

## Decisions

### 排在 skill-info-unified 之後做、之後封存

兩個變更都改「Job detail」條文與 `SkillsPage`／`JobDetail`。這個變更的「Job detail」條文以 `skill-info-unified` 的版本為底（等級條那一段已在裡面），所以要等 `skill-info-unified` 封存後再封存，否則會把那邊的修改蓋掉。實作也排在它之後，避免同時改同一批檔案。

### 捲動怎麼分給手帳與內容，寫成 `src/game` 的純函式

「目前手帳偏移、內容位置、這次捲多少、最大偏移、內容最多能捲多少」→「新的偏移與內容位置」，規則見規格「The journal slides over the desk」的例表。React 端只負責接滾輪與觸控事件、把結果套到畫面。這樣規則可以單獨測，jsdom 沒有版面也不影響。

展開技能卡與打開職業選單時「要抬多少」同樣是純函式：輸入目標下緣超出舞台底多少、目前偏移、最大偏移，輸出新的偏移與還要捲的內容量。

### 滾輪與手指都要能用

稿只用滾輪在真的瀏覽器試過；手機上手指連續滑動時「手帳到頂→開始捲內容」的銜接沒有驗證。實作要用同一套規則處理滾輪與觸控，並在實機確認這一點；做不順時回報，不自行改規則。

### 0.2 秒進 `timings.ts`

淡出時間放 `src/motion/timings.ts`，不寫在元件或 CSS 裡當魔術數字。

## Implementation Contract

**行為**

- 能力頁與技能頁：手帳偏移 0～dt − 8；捲動的分配、換分頁與換職業、展開技能卡、打開職業選單時的行為照規格「The journal slides over the desk」。桌子、立繪、登記證不動，手帳在頂時立繪與登記證淡出。
- 錢袋、職業選單、轉職鈕下的條件照規格「Wallet」「Skills page job switcher」「Job detail」。
- 職業列表與職業詳情頁不套用手帳往上滑（它們本來就有自己的捲動方式，規格「Job detail」的羊皮紙上移不變）。

**資料形狀**

- `frontend/src/game/journalSlide.ts`（名稱可調）：分配一次捲動；算展開卡片／打開選單需要的偏移。都不 import React。
- 職業選單的階級與每階的職業由現有的技能總覽 `jobs` 算出，放 `src/game`（現有 `characterScreen.ts` 或新檔）。

**失敗**

- 沒有新的請求。

**驗收**

- 規格差異的情境都有測試：捲動分配的例表每列一條；換分頁保留偏移；展開卡片的偏移；錢袋只在技能頁；職業選單的分頁、停用、開在目前職業那一階、點外面關閉；轉職鈕下列出未達成條件。位置、尺寸、淡出不寫測試。
- `./scripts/check.sh` exit 0。
- 實機：390×624、390×780（另看 360 與 430 寬）走能力頁與技能頁的上滑、下滑、換分頁、展開技能、開職業選單，對照板子狀態；手機尺寸模擬觸控連續滑動；不得出現整頁捲動，畫面不得畫到舞台外。

**範圍**

- 在內：上述五項。不在內：見 Non-Goals。

**硬規則**

- 只動 `frontend`；狀態規則放 `src/game`，時間常數放 `timings.ts`，顏色用 `theme.css` 變數。
- 360～430 寬不得出現整頁捲動。
- 不涉及後端、內容檔、資料表、產生檔。

## Risks / Trade-offs

- 觸控的銜接是這個變更最可能做不順的地方，稿沒有驗過。
- 錢袋不在能力頁，能力頁上看不到持有金錢（使用者明講錢袋不要放進職業列、只放技能頁）。
- 兩個變更改同一條規格，封存順序錯了會互相覆蓋；已在上面訂順序。
