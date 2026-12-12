## 1. 暴擊率的新曲線

- [x] 1.1 暴擊率照新曲線計算（Requirement: Critical chance follows the ratio of agility or spirit；決定「暴擊率用指數曲線，20% × 5^((倍數 − 1) ÷ 2)」「對手的暴擊抵抗是 0 時直接 100%；雙方都是 0 時是 20%」）：`CombatFormulas.CriticalChance` 對規格表每一列回傳表上的數字（到小數兩位），抵抗 0 且暴擊值大於 0 回傳 100，雙方都是 0 回傳 20，技能百分點加完限制在 0～100。先照表寫失敗測試再改；combat-stat-weights 四個情境（Default weights turn stats into ratings one for one、A stat of 0 stays 0、An equipment rating shifts the chance、A rating reduced to 0 leaves the lowest chance）的測試照規格差異的新數字更新（Requirement: Battle ratings come from weighted stats；Requirement: Skills change battle ratings, not base stats；決定「combat-stat-weights 的例子以 combat-weight-defaults 之後的版本為底」）；用不到的舊常數移除。完成時把因此改了期望值的既有測試列在回報裡。
- [x] 1.2 [after: 1.1] 出手的 `CriticalChance` 調整加完的上限是 100（Requirement: Adjustments change the hits of their entry）：一筆帶 `CriticalChance` amount 90 的出手，在雙方暴擊值與抵抗相同時暴擊率是 100%（原本被限制在 75%），有測試；`AlwaysCritical` 的既有測試不改期望值仍通過。
- [x] 1.3 [after: 1.1] 寵物跟著新曲線（決定「寵物跟著用新曲線」）：寵物規格的既有例子（雙方敏捷＋精神相同，暴擊率 20%）測試不改仍通過；另加一條測試釘住玩家的敏捷＋精神是怪物 2 倍時，寵物的暴擊率是 44.72%。
- [x] 1.4 [after: 1.1] 暴擊率改成兩段直線（Requirement: Critical chance follows the ratio of agility or spirit；決定「暴擊率改用兩段直線，相同 20%、3 倍 100%、三分之一倍 0%」）：`CombatFormulas.CriticalChance` 對規格表每一列回傳表上的數字（到小數兩位）；暴擊值 0 回傳 0（雙方都是 0 也是 0）、抵抗 0 且暴擊值大於 0 回傳 100。先把任務 1.1 的測試照新表改成失敗再改程式；combat-stat-weights 五個情境（Default weights turn stats into ratings one for one、A stat of 0 stays 0、Two zeros do not divide by zero、An equipment rating shifts the chance、A rating reduced to 0 leaves no chance）的測試照規格差異的新數字更新（Requirement: Battle ratings come from weighted stats；Requirement: Skills change battle ratings, not base stats）。指數曲線的常數移除。完成時把改了期望值的測試列在回報裡。
- [x] 1.5 [after: 1.4] 寵物跟著新公式：寵物規格的既有例子（雙方敏捷＋精神相同，暴擊率 20%）測試不改仍通過；任務 1.3 釘住的「玩家的敏捷＋精神是怪物 2 倍」那條測試的期望值改成 60%。
- [x] 1.6 [after: 1.4] 命中率改成兩段直線（Requirement: Hit compares a hit value with an evasion value；決定「命中率改用兩段直線，相同 70%、2 倍 100%、四分之一倍 10%」）：`CombatFormulas.HitChance` 對規格表每一列回傳表上的數字（到小數一位），包含三個邊界（命中值 0 → 10%、迴避值 0 → 100%、雙方都是 0 → 70%）與「先限制再加百分點」的三列。先照表寫失敗測試再改；舊公式的常數移除。完成時把改了期望值的既有測試列在回報裡。
- [x] 1.7 [after: 1.6] 出手的 `HitRate` 調整加完的下限是 10（Requirement: Adjustments change the hits of their entry）：規格「hit chance of a physical-judged hit」表的三列各有測試（90 減 100 是 10%）；`AlwaysHit` 的既有測試在「原本 10% 會中」的對手上仍通過。

> 變更紀錄（2026-12-13）：任務 1.1、1.3 做的是指數曲線（20% × 5^((倍數 − 1) ÷ 2)），使用者之後改成兩段直線，見 design 的決定「暴擊率改用兩段直線，相同 20%、3 倍 100%、三分之一倍 0%」。1.1～1.3 的紀錄保留，由 1.4、1.5 取代其行為；1.2（出手調整的上限 100）不受影響。

## 2. 兩面的出手

- [x] 2.1 內容檔可以寫來源 `BothDamage` 的出手並通過載入檢查（Requirement: Attack skill levels can define a strike；Requirement: Strike settings are checked at load；決定「兩面的出手用新的來源 `BothDamage`，兩個百分比各自一個欄位」）：載入後那一筆帶物理百分比與魔法百分比；規格「rejected two-sided entries」表的每一列載入時丟出點名技能與等級的 `GameContentException`。每條情境先寫失敗測試。
- [x] 2.2 [after: 2.1] 兩面的一下是一個攻擊事件、兩份傷害（Requirement: A two-sided entry deals physical and magic damage in one hit；Requirement: A strike replaces the normal attack of that action；決定「兩面的一下照「兩面的普通攻擊」解算」）：規格三條情境各有測試——普通攻擊只打物理的施放者也打出兩份、物理那份落空時魔法那份照中而且這一下算命中、`hits` 2 時是兩個攻擊事件各兩份。`DamageMultiplier` 與 `DamagePerSkillPointSpent` 兩份都乘，各有一條測試。在 `EndlessBattle.Tests/TestContent` 加一招測試用的兩面出手技能供這些測試使用；正式內容不加。
- [x] 2.3 [after: 2.1] 說明文字描述兩面的出手（Requirement: Effect text describes a two-sided entry；決定「說明文字」）：規格「two-sided phrases」表的兩列各有測試，產生的那一行等於表上的文字。
- [x] 2.4 [after: 2.1] 後台 API 的技能紀錄帶兩面的出手（Requirement: Skill records carry two-sided strikes）：含 `BothDamage` 出手的技能讀出再原樣寫回，草稿檔該技能的內容與內容檔逐字相同；缺 `magicPercent` 的草稿寫入被拒絕並回傳載入檢查的錯誤。兩條情境各有測試。`dotnet build` 後重新產生兩份 OpenAPI 文件與前端、後台的 `schema.ts`。
- [x] 2.5 [after: 2.4] 後台技能表單可以設定兩面的出手（Requirement: The skill form edits two-sided strikes）：來源選 `BothDamage` 時顯示物理、魔法兩個百分比並隱藏單一百分比、傷害類型、判定面；存檔送出的那一筆只有 `source`、`physicalPercent`、`magicPercent`（與 `hits` 等其他欄位）；改回其他來源後不再送出那兩個欄位。兩條情境各有測試。
- [x] 2.6 [after: 2.1] 試算表工具能來回含兩面出手的技能：用含 `BothDamage` 出手的測試內容檔匯出再匯入，內容檔逐字不變，有測試（`tools/content-sheet` 的 vitest）；測試失敗才調整工具。
- [x] 2.7 [after: 2.2] 遊戲前端播放技能打出的兩份傷害：`frontend/src/game` 對「技能的一下帶物理、魔法兩份」的攻擊事件算出兩個傷害數字（物理、魔法各一），加一條測試釘住；測試一開始就通過代表不用改程式，在回報裡說明。

## 3. 平衡基準與收尾

- [x] 3.1 [after: 1.5, 1.7, 2.2] 重存平衡基準（`backend/balance-baseline/report.json`）：重存後平衡報告的測試通過；把重存前後各職業平均勝率與每秒傷害的差異存成筆記並回報，特別列出差異最大的三個職業。
- [x] 3.2 [after: 3.1] 實機確認暴擊率與命中率的改變看得出來：用本機測試角色打一場冒險，從戰鬥紀錄數出暴擊與落空的次數，並對照該角色與怪物的暴擊值、抵抗、命中值、迴避值算出的機率，沒有讀取失敗或頁面錯誤；截圖存筆記資料夾。兩面的出手這次沒有正式技能，不做實機，在回報裡寫明。
- [x] 3.3 [after: 3.2] `./scripts/check.sh` exit 0（背景執行時不接 `; echo`）。
