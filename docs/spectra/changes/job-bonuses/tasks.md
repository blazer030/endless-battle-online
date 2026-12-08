## 1. 職業補正的內容與載入

- [x] 1.1 職業內容可以帶補正（規格 Jobs define bonuses；設計「補正的範圍與形式」）：先寫失敗測試——內容載入測試 `Jobs_LoadBonuses`（測試內容新增一個帶 `bonuses` 的專用測試職業，讀出來的 `JobDefinition` 有對應的補正；沒有 `bonuses` 的職業補正為空），再加 `JobBonus`（target、kind、value）到 `JobDefinition` 與內容讀取。既有測試職業不加補正。完成時後端測試全綠。
- [x] 1.2 [after: 1.1] 不合法的補正載入失敗（規格 Jobs define bonuses 的表格）：一次一條測試——未知的 target、未知的 kind、value 為 0、百分比低於 −100、同一個 target 兩筆——每條都確認錯誤訊息指出職業與那一筆，再寫檢查。

## 2. 補正套到數值

- [x] 2.1 [after: 1.1] 結構性：讓 `DerivedStats.From`、`CombatBridge.ToCombatant` 以及所有組出角色戰鬥數值的呼叫點拿得到整個職業定義（現在只傳 `JobDamage`），行為不變；先開檔列出呼叫點再改。單獨以結構性變更 commit，前後測試都要綠。
- [x] 2.2 [after: 2.1] 補正套到能力、傷害、戰鬥值、護甲（規格 Job bonuses adjust stats, ratings and armor、Battle values come from stats, equipment and the stored maximums；設計「套用順序與進位」）：照規格例子一次一條測試——`DerivedStats_StatPercentFlowsIntoDamageAndRatings`（力量 +10%、迴避 +10% 的例子：力量 46、傷害上限 82、命中 200、迴避 220）、進位與固定值與下限的表格五列各一條、「別的職業的補正不套用」一條——再寫實作。補正不改存檔的能力、升級成長、HP 與 SP 上限，各有斷言。

## 3. 裝備需求與失效

- [x] 3.1 [after: 2.2] 需求比補正後的能力、算進其他有效裝備、不算自己（規格 Equipment requirements compare adjusted stats；設計「裝備需求算進其他有效裝備的加成，不算自己的」）：三個例子各一條測試（其他裝備幫忙達標、自己的加成不算、職業補正讓 46 變 51 達標），再改 `EquipmentRules`。原本斷言「只比自己的點數」的測試（`EquipmentRulesTests`）照新規則改寫，commit 訊息說明。
- [x] 3.2 [after: 3.1] 需求不足的裝備留在身上但失效並連鎖（規格 Equipment that fails its requirements stays equipped but inactive；設計「失效的判定從頭重算到穩定」）：照例子寫測試——轉職前三件都有效（力量 31、敏捷 53、物理護甲 20）、轉到力量 −10% 的職業後戒指與靴子失效而手套有效且物理護甲 0、轉回來自動恢復、結果與穿上順序無關（同一組裝備兩種順序）、失效的裝備不給 HP 上限（character-stats 的例子）——再讓裝備加成的加總只算有效的裝備。轉職不脫裝備的既有測試維持綠燈。
- [x] 3.3 [after: 3.2] 目前 HP 不超過上限（設計「失效時目前 HP 的處理」；規格 Equipment that fails its requirements stays equipped but inactive 的例子 current HP follows a lower maximum）：先寫 API 層級測試（Testcontainers）`JobChange_LowersCurrentHealthPointsToTheNewMaximum`（上限 1,000、目前 1,000，轉職讓加 HP 100 的護甲失效後上限與目前都是 900，轉回來上限 1,000、目前仍 900），再寫最小測試，然後實作。同時開檔確認卸下、換裝的現有流程是否已把目前 HP 壓到上限，沒有的話各補一條測試一起改，查到的現況寫進 commit 訊息。
- [x] 3.4 [after: 3.2] 穿上後會失效的裝備不能穿（規格 Equipping requires the item to be active afterwards；設計「穿上後會失效的裝備不能穿」）：API 層級測試（Testcontainers，`InventoryEndpoints` 的穿裝備）兩條——換掉帶來敏捷的戒指後交換成功且靴子變失效、被取代的劍不算進新劍的需求而回 `STAT_TOO_LOW:strength`——加上 Domain 的最小測試，再改穿裝備流程。`HonourService` 的需求顯示改用同一個檢查，補一條測試。
- [x] 3.5 [after: 3.2] 失效的武器不帶附帶技能（規格 Equipment that fails its requirements stays equipped but inactive 的 Scenario「An inactive weapon's skill does not activate」；使用者 2026-12-08 的決定）：先寫失敗測試——身上的武器有附帶技能（機率 100）但因需求不足而失效時，組出來的戰鬥者沒有這個武器技能、戰鬥中不發動；能力夠了之後恢復。只改 Domain 組戰鬥者時取武器技能的地方，背包 API 仍照常回武器的 `weaponSkill` 與 `active: false`（畫面自己劃掉）。

## 4. API

- [x] 4.1 [after: 3.2] 回應帶補正與有效狀態（規格 APIs report job bonuses and inactive equipment；設計「失效狀態與補正怎麼給前端」）：API 測試——背包回應的失效靴子 `active` 為 false 且加成總和不含它、背包回應有 `jobBonuses`、職業清單與公開職業資料每個職業有 `bonuses`（例子：PhysicalArmor Percent 20）、角色回應的 `stats` 是補正後的數值——再加欄位。`dotnet build` 後 `backend/openapi/*.json` 更新；`cd frontend && pnpm generate:api`、`cd admin && pnpm generate:api`。

## 5. 遊戲前端的計算

- [x] 5.1 [after: 4.1] 能力面板的數值與預覽照新規則（規格 Previews follow job bonuses and inactive equipment）：在 `frontend/src/game/bagStats.test.ts` 用規格例子寫測試——力量 +10% 時換上力量 +2 的劍顯示 46（原本 44）、卸下戒指的預覽讓靴子失效（敏捷 48、物理護甲 0）、沒開詳情時等於角色回應的數值——再改 `bagStats.ts`（補正的套用、有效裝備的重算放在 `src/game`，不 import React）。另寫一條與後端相同輸入的對照（job-bonuses 的連鎖例子）確認數字一致。
- [x] 5.2 [after: 5.1] 「需求是否足夠」用同一個檢查：背包的「裝備」鈕（例子：力量 46、+10%、需求 50 → 可按）、商店與勳章兌換顯示需求的地方改用補正後、取代該欄後的判斷；先開檔列出 `frontend/src/game` 裡用 `requires` 判斷的函式（`inventory.ts`、`shop.ts`、`honour.ts`、`bagText.ts`），每處一條測試。完成時 `cd frontend && pnpm check` 通過。

## 6. 後台與平衡報告

- [x] 6.1 [after: 4.1] 後台職業表單編輯補正（規格 Job form edits job bonuses）：`JobListPage.test.tsx` 先寫——新增「力量、百分比、10」存檔後草稿有對應的 `bonuses`、重複的 target 被拒並標出那一列、不改就存檔補正不變、清單顯示補正筆數——再改 `admin/src/content/jobs/` 與後端的職業草稿紀錄。完成時 `cd admin && pnpm check` 通過。
- [x] 6.2 [after: 2.2] 平衡報告套用補正（規格 Reference characters apply job bonuses）：`BalanceReportServiceTests` 兩條——草稿把戰士加力量 +10% 後只有戰士的職業對照改變、參考能力 25 的職業加 +10% 後力量是 28——再確認報告走的是同一組數值計算。
- [x] 6.3 [after: 1.2] 內容試算表能來回：`tools/content-sheet` 用帶 `bonuses` 的職業跑匯出再匯入，內容檔逐字不變；補一條測試。完成時 `cd tools/content-sheet && pnpm check` 通過。

## 7. 內容數字

- [x] 7.1 [after: 3.4, 6.2] 12 個職業填入補正（設計「12 個職業的示意數字」的表）：寫進 `backend/content/jobs.json`，加一條正式內容測試斷言 12 個職業各自的補正與表一致。跑全部後端測試；因為正式內容的職業有了補正而失敗的既有測試，列出清單與原因回報主 session 後再處理，不直接改期望值。
- [x] 7.2 [after: 7.1] 刪掉 `docs/superpowers/specs/2026-10-23-deferred-backlog.md` 裡「職業能力補正與需求不足的裝備」那一條。

## 8. 畫面（設計「會讓裝備失效的動作先問」「職業詳情、介紹冊與鐵舖的畫面」「失效的武器不帶附帶技能」；Design Source v126）

- [x] 8.1 [after: 5.2] 算出「新變成失效」的裝備（規格 action-feedback「Confirmation before equipment becomes inactive」）：在 `frontend/src/game/` 沿用 `equipmentActivity`，TDD 一次一條——卸下一件（例：敏捷 48＋戒指 5、靴子需求 50 → 清單是靴子）、換上一件、轉職（用目標職業的 `bonuses`；規格的連鎖例子 → 靴子、戒指，照人偶順序）、原本就失效的不列、被換下或卸下的那件不列、沒有新失效時回空清單。完成時：這幾條測試通過，函式不 import React。
- [x] 8.2 [after: 8.1] 共用確認彈窗接到背包的卸下與裝備（規格同上＋bag-screen「Item actions」）：先寫 `BagScreen` 的測試——會新失效時按「卸下」不送請求、彈窗兩行問句與清單（名稱、+N、部位）正確；「取消」與點外面關閉且詳情卡還開著；彈窗的「卸下」送請求、成功後出原本的一行通知且沒有其他彈窗；不會新失效時直接送；「裝備」同理（問句與右鈕照規格的表）。版面照筆記第 4 節，樣式不寫測試。
- [x] 8.3 [after: 8.2] 轉職前的確認（規格 character-screen「Job change from the job detail」）：按「轉職」先讀 `GET /api/inventory`（等待墨點）→ 會新失效就出同一個彈窗（第二行帶職業名）→ 按「轉職」才送 `POST /api/jobs/change` → 證書紙不列裝備；「取消」不送；背包讀不到時共用失敗彈窗「連線失敗」、不送；不會新失效時流程與現在相同。每個情境一條測試。
- [x] 8.4 [after: 5.2] 背包標出失效的裝備（規格 bag-screen「Inactive equipment is marked in the bag」）：人偶上 `active` 為 false 的格子蓋紅；詳情卡出「失效」章、能力列／鑲嵌／附帶技能劃掉、主按鈕仍是「卸下」；背包裡同欄位的裝備差值改跟 0 比（這條寫測試：身上失效靴子護甲 20、背包靴子 15 → ▲15）；預覽時不在人偶或詳情加任何連帶失效的標示。版面照筆記第 3 節。
- [x] 8.5 [after: 4.1] 職業詳情的「成長與補正」卡（規格 character-screen「Job detail」）：資訊框拿掉成長；手帳第一張卡列「每升一級」六欄與「職業補正」（固定順序、四欄一列、百分比與固定值的寫法、U+2212、正負各自的顏色類別、沒有時「無」）。先改既有的成長測試位置，再一條一條加：狂戰士三項的順序與文字、沒有補正、固定值。版面照筆記第 1 節。
- [x] 8.6 [after: 8.5] 職業詳情的捲動停在封蠟（規格同上的捲動段落）：手帳上緣停在返回鈕正下方、之後只捲內容、內容在封蠟下緣裁掉；往回捲內容先回頂；一次拖曳接續兩段；換職業從頂端開始。位置與做法照筆記第 6 節。可測的行為（換職業回到頂端）寫測試，其餘由主 session 實機確認。
- [x] 8.7 [after: 4.1] 建角介紹冊列出補正（規格 title-and-character-creation「Job introduction book lists job bonuses」）：兩條測試——戰士顯示 力量 +10%、物理護甲 +10% 且在技能之前；沒有補正顯示「無」。補正的排序與文字跟 8.5 共用同一個 `src/game` 函式。版面照筆記第 2 節。
- [x] 8.8 [after: 4.1] 鐵舖精鍊與鑲嵌頁分段（規格 forge-screen「Equipment pages」）：拿掉「裝」章；「裝備中」「背包」兩段、空的段連小標不出、兩段都空的那一行字；身上 `active` 為 false 的那格蓋紅、仍可開卡。先改既有提到「裝」的測試，再加四條情境（只有裝備中、只有背包、都沒有、失效）。詳情卡飛出的起點照新位置。版面照筆記第 5、5-1 節。
- [x] 8.9 [after: 8.6] 職業詳情技能卡的展開區加內距（樣式，無規格；使用者 2026-12-08「修」）：展開區左右內距 0 → 12、Lv 欄 42 → 36，讓「Lv N」進到卡片框內、與技能圖示左緣對齊，「前置技能」那行一起內縮；文字照常折行、不縮字級。數值照筆記第 7 節（v127）。不寫測試，由主 session 實機確認。

## 10. 負護甲與穿甲（設計「負護甲與穿甲」；編號在 9 之後是因為 9.1 完成後才加的）

- [x] 10.1 職業補正不把護甲壓成 0、百分比對負值照方向算（規格 job-bonuses「Job bonuses adjust stats, ratings and armor」的表：魔法護甲 12、Flat −20 → −8；精神 12、Flat −20 → 0；物理護甲 −250、+10% → −225；−10% → −275；沒有補正 → −250）：後端 `JobBonusRules` 與前端 `frontend/src/game/jobBonus.ts` 各自 TDD，一次一列；兩邊對同一張表結果相同。
- [x] 10.2 [after: 10.1] 負護甲增傷（規格 combat-formulas「Armor reduces each part by its own damage」表中護甲為負的四列）：`CombatFormulas.Mitigate` 先寫失敗測試——−250／500 → 667、−250／100 → 171、−1000／500 → 833、−5000／500 → 950（上限 90%）；既有的正護甲列不變。
- [x] 10.3 [after: 10.2] 穿甲改成減掉護甲值（同一張表的三列：1000／1000／穿甲 500 → 667、200／100／穿甲 300 → 150、200／100／穿甲 200 → 100）：先改既有以百分比寫的測試期望，再改實作；怪物內容 `armorPenetration` 的檢查改成不可為負、不設上限（規格「Monsters use the same formulas with their content values」：−1 被拒、300 可載入）；後台怪物表單與道具表單若有 0～100 的限制一併拿掉；遊戲前端顯示穿甲的地方（道具詳情、商店）確認是一般數值、沒有「%」。完成時列出你改了哪些顯示與驗證。
- [x] 10.4 [after: 10.2] 技能與增益可以把護甲推到負的（規格 combat-formulas「Skills and buffs can push armor below zero」）：`BattleModifiers` 的護甲拿掉 0 的下限（敏捷、精神保留）；百分比倍率對負護甲用「原值＋|原值|×變動」——情境：護甲 100、技能 −300、被 200 打 → 護甲 −200、受 300；表：−250 −20% → −300、−250 +20% → −200、250 −20% → 200。密藥與住宿的護甲倍率走同一個函式。
- [x] 10.5 [after: 10.1, 10.3, 10.4] 回歸：搜尋其他把護甲當成不小於 0 的地方（寵物與傭兵的出手、平衡報告的能撐回合、前端 `bagStats` 與角色頁顯示）並回報各自的處理；`./scripts/check.sh` exit code 0；若平衡報告基準測試的數字因此改變，列出差異回報、不直接改期望值。
- [x] 10.6 [after: 10.4] 以護甲為加成基準的技能在負護甲時照算（規格 combat-formulas「Skills and buffs can push armor below zero」的情境「Bonus damage scaled by negative armor lowers the hit」）：補一條測試——施放者物理護甲 −500、加成 12% → 加成 −60，物理那份 200 → 進護甲前 140；另一條確認扣到 0 以下時打中的那份仍至少 1。預期只是釘住現行行為；若現行不是這樣，改到符合。

## 9. 收尾

- [x] 9.1 [after: 3.5, 6.1, 6.3, 7.2, 8.3, 8.4, 8.7, 8.8, 8.9] `./scripts/check.sh` exit code 0。
