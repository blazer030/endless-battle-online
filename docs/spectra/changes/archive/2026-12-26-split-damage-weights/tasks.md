## 1. 換格式，數字不變（結構性）

- [x] 1.1 先跑一次平衡報告存底（十四個職業）
- [x] 1.2 [after: 1.1] Domain：`JobDefinition` 的傷害設定改成物理、魔法兩組權重，`CombatFormulas` 的傷害照規格「A character's damage comes from its job, stats and equipment」計算（TDD，假資料；例子用規格的戰士、元素劍士、騎士、一邊沒權重四個）。用到加乘的地方（`CombatantState`、`RoundResolver`、`StatBreakdown`、`CombatBridge`）一起改，包含「Any 追加傷害與主要攻擊型態改比權重合計」：規格「Skill effects apply to the new battle values」的 `Any` 分配、「The character reports its dominant attack kind」
- [x] 1.3 [after: 1.2] 內容載入：`JobCodec`、`JsonGameContent` 讀寫 `physicalWeights`、`magicWeights`，檢查照規格「Jobs define how damage is built」（負數、兩組全 0、普通攻擊指到全 0 的一邊、仍帶舊欄位都失敗）。同一步把 `backend/content/jobs.json` 與測試內容換成新格式，數值照「先換格式、數字不變，再換數字」的第 1 步（舊權重 × 該邊加乘），照「兩組權重取代一組權重加兩個加乘」
- [x] 1.4 [after: 1.3] 遊戲 API 與前端：回應的職業傷害設定改成兩組權重（`Contracts.cs`，重新產生 OpenAPI 與 `schema.ts`）；`frontend/src/game/bagStats.ts` 的換裝預覽照新公式（TDD，規格「Stats panel and previews」的例子）；grep 其他用到 `physicalMultiplier`、`magicMultiplier`、`damage.weights` 的地方一併改。能力明細（`GET /api/characters/me/stat-breakdown`）的傷害項拿掉 `multiplier`，`terms`、`baseDamage` 改用各邊自己的權重（規格「Stat breakdown reports how every value is built」，TDD 用規格的兩個例子）；角色頁傷害展開列拿掉「職業倍率」那一行（規格「Stat detail page」）
- [x] 1.5 [after: 1.3] 後台：`JobRecord`、`JobDamageCheck`、admin 的 `JobVo`、`JobConverter`、`JobFormModal` 改成兩列權重、拿掉加乘（規格「Job form edits the damage settings」「The job form edits the normal attack」「Records carry the combat settings」「Records carry the normal attack and the strike」）；確認 `tools/content-sheet` 沒有用到職業傷害欄位，有就一起改；後台平衡報告明細（`admin/src/report/jobAbilities.ts`）的「× 加乘」一併拿掉
- [x] 1.6 [after: 1.4, 1.5] 再跑平衡報告，與 1.1 的存底比對：十四個職業的數字要完全相同，不同就回報；全部測試綠後 commit（標明結構性）

## 2. 換數字與普通攻擊（行為性）

- [x] 2.1 [after: 1.6] `backend/content/jobs.json` 十四個職業換成規格「Jobs define how damage is built」的表（照「本行那一邊不動，另一邊換能力」「改成單面的三個職業」）；格鬥家、馴獸師普通攻擊改 Physical、吟遊詩人改 Magic（規格「A normal attack strikes with the sides the job names」）
- [x] 2.2 [after: 2.1] 跑後端全部測試；因正式內容數字或兩面普攻而失敗的測試回報主 session，不要只改數字了事。其他規格例子（「Hit compares a hit value with an evasion value」「Attack events carry one entry per part」、skill-strikes「A strike replaces the normal attack of that action」的無出手攻擊技能、character-stats「Battle values come from stats, equipment and the stored maximums」、balance-report「Job abilities comparison」、job-bonuses「Job bonuses adjust stats, ratings and armor」）對應的測試照新寫法更新，規則不變
- [x] 2.3 [after: 2.1] 跑平衡報告，把十四個職業與 1.1 存底的對照寫在回報裡；另外列出格鬥家、吟遊詩人、馴獸師、樂手的技能中依賴被拿掉的普攻部分或另一邊傷害的（技能 id、效果、改前改後大概差多少），只回報不改
- [x] 2.4 [after: 2.1] 核對「兩面普攻不超過同階單面職業」：把元素劍士與同階單面職業的數字寫在回報裡

## 3. 驗證

- [x] 3.1 [after: 2.2] 實機：吟遊詩人普攻只有一個魔法部分、馴獸師與格鬥家只有一個物理部分、元素劍士仍是兩個；背包能力面板與換裝預覽的物理、魔法傷害與角色 API 一致；後台職業表單能存兩列權重
- [x] 3.2 [after: 2.3, 2.4, 3.1] `./scripts/check.sh` 通過；這個變更在 mixed-job-stats 封存之後才封存（照「排在 mixed-job-stats 之後封存」）
