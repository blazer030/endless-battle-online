## Context

勳章所現行畫面（設計板 HonourFit）是櫃檯＋勳章盒＋陳列板＋羊皮紙：`HonourScreen.tsx`、`HonourRack.tsx`、`HonourSheet.tsx`、`HonourScreen.css`，純模型在 `frontend/src/game/honour.ts`。新畫面（設計板 HonourTalk）照鐵舖、旅館、商店、背包的做法：kit 的 `TalkLayer`、`DialogueBox`、`Panel`、`Tabs`、`ListRow`、`SceneBackground`，頁面層次與台詞是 `src/game` 的純資料。

後端不用改：`GET /api/honour` 已經給勳章持有數、每項兌換的獎品詳情、花費、`affordable`、`hiredMercenaryName`；`POST /api/honour/exchange` 回新的清單，拒絕原因依序是 `MEDALS_MISSING`、`MERCENARY_HIRED`、`BAG_FULL`，不認得的 id 是 `HONOUR_UNKNOWN`。

內容現況（2026-12-28 讀 `backend/content/honour-shop.json`，量測值）：142 項——武器 21、頭部 15、身體 30、手部 30、腳部 28、消耗品 11、鑰匙 4、材料 1、傭兵 2；花費一種勳章的 127 項、兩種 14 項、五種 1 項。三件裝備（詛咒魔鞋、悲情詛咒腿甲、無血詛咒靴）的物理護甲與魔法護甲是負的。

## Design Source

- 來源：畫布「EBO 設計」（Y1nSuzweihhZm9NQEbZSts）頁面「試做」板子 `HonourTalk`，畫布版本 `1798412634-778f`；`HonourFit` 是舊版，不要照它做。
- 快取：`.spectra/design-cache/honour-talk-screen/HonourTalk.dc.html`（sha256 開頭 `d8527448`）、同資料夾的交接筆記 `design-honour-talk-handoff-2026-12-28.md` 與五張截圖（`1-list.png`、`2-filter-tabs.png`、`3-cards.png`、`4-blocked-forge.png`、`5-results.png`）。
- 稿上的兌換項目與數值是從內容讀的；持有數、玩家能力、身上的裝備是示範資料。

數值（px，舞台寬 390，H 是舞台高）：

| 部位 | 數值 |
| --- | --- |
| 面板 | 左右 8、上 56、下 8；kit `Panel`（tall） |
| 勳章區 | 高 94，內距 8/8/4；3 欄、間距 6；每格 115.3×38、圓角 6、內距左 6 右 10 |
| 勳章格的內容 | 圖 28×28、短名 14、持有數 15 粗 |
| 勳章格底色 | 平常 secondary-50 8%；滑過 16%；按下 32%；選中 20% 加 1.5 的 tertiary-300 內框；0 個時圖與數字半透明 |
| 分頁 | 高 44，7 個平分；kit `Tabs` |
| 列 | kit `ListRow`；圖 48、名稱 16/24；標籤兩排加條件時高 102 |
| 列上的勳章 | 圖 24、數字 15 粗、tertiary-300，不足 error-300；勳章間距 8（五種時 10，排到名稱下一行） |
| 卡片與選項 | 右 16、寬 208、底緣離舞台底 158、間距 10；卡片裡勳章圖 20、列高 24 |
| 莉瑟立繪 | 圖高 720、left −6、上緣在 H − 560 |
| 連續換的回饋 | 打勾彈一下、卡片的圖跳一下 0.32 秒；累計數字閃綠 0.6 秒 |
| 背景 | 正方形母檔 `hall`，cover、`50% 0` |

對話框、名牌、選項、分頁、標籤照 kit，不另訂數值。

## Goals / Non-Goals

**Goals**

- 勳章所整頁換成 HonourTalk 的流程與樣子，現有的兌換規則、等待、重讀都保留。
- 不新增只有這頁用的做法：能用 kit 與商店、背包已有的純函式就用。

**Non-Goals**

- 不改後端、不改傭兵的機制、不做同伴頁新畫面、不產新圖。

範圍內：`frontend/src/ui/honour/`、`frontend/src/game/honour*.ts`、kit 的 `ListRow` 與 `TalkLayer`、同伴頁的開啟位置、`GameScreen.tsx` 的接線、勳章所的圖與預載。範圍外：後端、其他頁的畫面、`docs/spectra/specs/honour/`。

## Decisions

### 使用者定的

- 勳章分兩排、點了篩選、可複選；複選是「用到其中任一種」，五種都選回到「全部」（「我覺得維持這樣可以，不過選滿5個的時候也回到全部就好」）。
- 再換一次要有回饋（「按再換一次的時候沒有什麼回饋，會不知道有沒有按到」）→ 每次成功打勾彈一下、卡片的圖跳一下、累計數字閃綠，台詞第 2 次起寫總共幾份。
- 能力用標籤、條件用框線標籤、不足時圖示底變紅（「能力的部份我想都這樣做呈現，商店那邊也是」）。
- 所有對話頁都要景深（「不只店家要虛化背景」）；這頁沒有例外，用 `SceneBackground` 與 kit `Panel` 就會套用。

### 設計 session 定、使用者沒有逐項看過的（照做，列給使用者）

- 讀取中：莉瑟先說一般招呼，資料還沒到時點了不往下；資料到了、一枚勳章都沒有才換成「還沒有勳章」那句。
- 從鐵舖來、讀取失敗的第二個選項寫「回鐵舖」。
- `MEDALS_MISSING` 從伺服器回來用「勳章不夠」那組台詞，重讀後回清單。
- 傭兵的圖用等級字母（名稱的第一個字），不用紅羽頭盔；同伴頁新稿也用字母。
- 全部台詞是設計擬的，跟整頁一起定案，沒有逐句討論。

### 主 session 定的（列給使用者，可以改）

- **「去派遣」過去之後的返回**（使用者 2026-12-28 定：回勳章所）：開的是現行同伴頁的傭兵所（契約開著），返回鍵寫「勳章所」、按了回勳章所。細節是主 session 定的：回來不再招呼、清單停在「傭兵」分頁；回來之後的返回鍵一律是「公會前」，原本從鐵舖開的也不回鐵舖（鐵舖在去派遣時已經關掉，不為這條少見的路留著）；兩邊切換不放圓形展開。Supersedes：原本「回同伴入口、再回城門」。
- **比較身上的裝備照商店的做法**：另外讀 `getInventory`，用 `comparisonBaseline`、`bonusDifferences`；兌換成功後連同角色一起重讀。不在 `/api/honour` 加身上裝備。
- **勳章所資料或背包任一讀不到都算讀取失敗**，由莉瑟說；不再用共用彈窗（招呼時莉瑟本來就在畫面上）。
- **`MERCENARY_HIRED` 從伺服器回來**用「已經有傭兵了」那組台詞（稿上只畫了點列時就知道的情況）。
- **分頁歸類**：五個裝備部位各一頁、傭兵一頁、其餘道具分類全部歸「道具」。飾品等目前沒有內容，出現時也會落在「道具」，到時再看要不要開分頁。
- **確認、結果、讀取失敗說話時返回鍵不能按**，照商店的規則。
- **負的能力**：列上的標籤用 `StatTag` 的 `negative`，卡片用 `StatLines` 的有號數值；`honour.ts` 的 `bonusRows`（固定加「+」）跟舊畫面一起刪。
- **624 高時裝備的確認卡放不下**，在卡片內捲動（設計筆記第 7 節），不縮字。

### 頁面層次與台詞是 src/game 的純資料

新檔 `frontend/src/game/honourTalk.ts`：位置（招呼／清單）、談話步驟（確認、結果、讀取失敗）、台詞表、分頁歸類、排序、篩選、連續兌換的累計。React 元件只照資料畫。`honour.ts` 留下 VO、型別與新畫面還用的函式（`honourRevealOrigin`、`MedalKeys`、`durationText` 等），只給舊畫面用的（櫃檯版位、陳列板分區、羊皮紙文字、`sealBlock`、`clerkGreeting`、`clerkLine`）刪掉。

### kit 補兩處

- `ListRow`：右側多一種「花費」——一到五個（小圖＋數量＋朗讀名稱），可標成不足，可指定排到名稱下一行。現有的 `side`、`price` 不變。
- `TalkLayer`：圖片網址的立繪可以給高度與上緣離舞台底的距離，預設 560／420。任務板之後也用同樣的擺法。

確認卡的勳章列（圖、名稱、持有／需要）先看鐵舖的材料列能不能共用；不能就放在勳章所自己的元件裡，不硬抽。

### 同伴頁多一個開啟位置

`CompanionsScreen` 多一個可選的開啟位置（傭兵所、契約開著），`GameScreen` 在勳章所選「去派遣」時帶著它切到同伴頁，不放圓形展開（從一頁換到另一頁，用現有頁面切換的淡入）。返回時回勳章所（`GameScreen` 記住是從勳章所來的）。

### 舊素材只清勳章所自己的

`frontend/src/assets/honour/` 的 `felt`、`medal-case`、`rack-frame`、`tag`、`mercenary-helmet` 換掉後查過沒有別處引用才刪；`docs/art/README.md` 的素材表跟著改。背景從 `.design-work/work/shopbg/final/hall.webp` 的原始檔用 `tools/assets` 的 `design` 指令轉成 `frontend/src/assets/honour/hall.webp`（單張上限 300 KB，超過就照換背景那次的做法調品質）。

## Implementation Contract

- **行為**：照 `specs/honour-screen/spec.md` 的六條新條文與三條改寫條文；`specs/ui-kit/spec.md` 的兩條；`specs/action-feedback/spec.md` 的兩條改寫；`specs/companions-screen/spec.md` 的一條。
- **介面**：`HonourScreen` 的 props 不變（api、character、onCharacterChange、onBack、從鐵舖來的兌換 id），多一個「去派遣」的回呼給 `GameScreen`。用到的 API 方法：`getHonourShop`、`exchangeHonour`、`getInventory`、`getMyCharacter`。
- **不變量**：勳章所不送冒險請求；送出中擋掉其他點擊（共用等待）；成功後清單、持有數、`affordable` 都來自回傳的資料，不在前端自己扣；React state 不持有權威狀態以外的推導值。
- **失敗對應**：見 `specs/honour-screen/spec.md`「Exchange results」的表；拒絕時取第一個原因。
- **驗證**：每條 Scenario 有對應的測試（`honourTalk.test.ts` 測純資料，`HonourScreen.test.tsx` 測畫面流程）；樣式（顏色、尺寸、動畫、景深）不寫測試，用實機截圖確認；`./scripts/check.sh` exit code 0。
- **測試資料**：只用測試自己的假資料（`frontend/src/ui/honour/testing.ts`、`frontend/src/test/fixtures.ts`），不讀正式內容。

## Risks / Trade-offs

- 莉瑟原圖高 960、顯示 720，高解析度手機可能偏軟 → 實機看過再決定要不要請設計出大圖，不擋這次。
- 139 種獎品沒有內容圖，清單會是一整排分類佔位圖 → 已知，道具圖另外安排。
- 「去派遣」落在還沒改版的同伴頁，前後畫風不同 → 同伴頁改版時一起處理。
- 清單最多一頁 30 列、每列兩排標籤，失焦時整個面板套 `blur(3px)` → 電腦上商店的同樣做法沒有掉格；手機還沒人看過，掉格的退路照 `talk-depth-of-field` 的設計。

## Open Questions

- 「去派遣」之後的返回路線已由使用者決定（回勳章所），見上面的決定。

## 實作後補記（2026-12-28）

EBO-dev 實作時定的：

- 能力數值是 0 時寫 `0`、不寫 `+0`（`StatLines`）；商店與背包的卡片跟著變。
- 傭兵列的標籤（金錢、寶物、經驗、戰鬥）照設計稿。
- 標籤順序、需求數字不加千分位、藥水與秘藥的寫法照商店與背包，跟設計稿略有不同。
- 花費超過兩種時排到名稱下一行（稿上是五種才換行）。
- `MERCENARY_HIRED` 從伺服器回來時，等清單重讀回來才說契約名字；讀不到就說「傭兵」。
- 第一次換到道具時卡片的圖也會彈一下。
- 沒有卡片時（去派遣、讀取失敗）選項按鈕照共用元件的寬度，比設計稿窄。
- 勳章所專用、已經沒人用的 11 個顏色變數一起刪掉。

審查（Codex 審 `0623564f..HEAD`，主 session 查證）：

- 修了：兌換遇到 401 或畫面已離開時不再說話、不再重讀（`3ed0cbbd`）。
- 不修：離開後才回來的角色不交給外層（跟商店一致）；失敗後的重讀晚回來、同時又送第二次兌換時，確認的選項可能在等待中消失（要連續兩個慢回應，只影響等待中的樣子）；招呼時背景亮度 0.8（景深規則本來就有，不是壓暗層）；招呼時頂列那一條按了不會收起招呼（跟商店相同）。

沒有實機看過的：從鐵舖來是用假的來源資料（正式配方目前沒有材料從勳章所換）；連換的動畫沒有截圖；手機沒看過。

去派遣之後回勳章所（`cb37d683`、`7dcfef44`）：EBO-dev 多加一條規格沒列的測試——回城鎮後再打開勳章所照常招呼。Codex 審 `70e127a6..HEAD` 沒有發現；名冊讀取失敗按「關閉」回勳章所只有測試、沒有實機看；實機簽約用的是假的伺服器回應。
