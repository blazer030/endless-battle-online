## Context

打倒怪物的經驗由 `RewardFormulas.Experience` 算，來自 WOG 原版：在「（物理傷害＋魔法傷害）÷ 2」到「再加怪物等級」之間擲一個數，乘怪物等級、乘「怪物等級 ÷ 玩家等級」、乘 0.18、最後乘 2；玩家 Lv 100 以下 ×1.3、Lv 15 以下 ×2.5；怪物 Lv 450 以上 ×0.6。超過回合上限沒打倒時（`TimeoutExperience`）把怪物等級當成 0.6 倍、再乘兩次「傷害值 ÷ 怪物 HP」。冒險（`AdventureSimulator`）與傭兵（`MercenarySimulator`）都呼叫這兩個函式；冒險在結果上乘經驗倍率（密藥、住宿），傭兵乘經驗折扣。

怪物內容（`backend/content/monsters.json`，461 隻）沒有經驗欄位。上一個變更（proficiency-from-level-ups）才把 `jobExperience` 從怪物拿掉，經過的地方相同：內容檔、`MonsterDefinition`、載入檢查、後台的 `MonsterRecord`、匯入腳本、後台表單、試算表。

接下來要做轉生（等級回 1）。使用者 2026-12-10 決定經驗不看玩家等級、不看戰力，改成怪物內容的固定值，之後靠調每隻怪的經驗與每級需要的經驗量來平衡。

## Goals / Non-Goals

**Goals:**

- 打倒同一隻怪，不論玩家幾級、第幾次，拿到的基礎經驗都一樣，而且就是內容檔寫的數字。
- 現有怪物的數字接得上現在「同等級打怪」的手感。
- 後台與試算表可以直接改每隻怪的經驗。

**Non-Goals:**

- 不調每級需要的經驗量；低等級變慢留到怪物數值定案時處理。
- 不做戰力、轉生。
- 金錢算式、任務與經驗膠囊的經驗不動。
- 遊戲畫面不顯示怪物的經驗值。

## Decisions

### 經驗是怪物內容的必填欄位 experience

每隻怪物（含 NPC 與任務怪）都要寫 `experience`，非負整數。做成必填而不是「沒寫就用算式」，這樣內容檔看到的數字就是實際拿到的數字，不會有兩個來源。NPC 遭遇不戰鬥，寫 0。

硬規則：碰到規則 6（遊戲內容只放 `backend/content/*.json`；測試用 `EndlessBattle.Tests/TestContent/`）——正式內容與測試內容都要補欄位。內容檔用完整名稱（`experience`，不縮寫）。不涉及資料表、scaffold 產生檔與遊戲的 `schema.ts`；admin 的 `schema.ts` 用 `pnpm generate:api` 重新產生，不手改；admin 路由不新增。

### 打倒時的經驗不擲骰、不看玩家等級

**Supersedes**: 無（原算式來自 `docs/superpowers/plans/` 計畫 3 的戰鬥報酬移植，裁定彙整沒有單獨一條）

打倒怪物的基礎經驗＝`experience`。拿掉「怪物等級 ÷ 玩家等級」、Lv 100 以下 ×1.3、Lv 15 以下 ×2.5 與擲骰。怪物 Lv 450 以上 ×0.6 是怪物自己的性質，折進初始值裡，執行時不再乘。

使用者原話：「我想先把等級加乘移掉就好，也就是不管怎樣怪物能取得的經驗值是不變的」；拿掉擲骰是 Claude 的提議、使用者同意（這樣試算表看到多少就是多少）。

### 沒打倒時的部分經驗

Claude 的決定（使用者只說規則不動）：保留現在的形狀，去掉玩家等級與擲骰。

`部分經驗＝round(experience × 0.36 ×（傷害值 ÷ 怪物 HP）²)`，傷害值＝`round(min(造成的傷害, 怪物 HP) ÷ 1.5)`，兩個 round 都是 .5 遠離零。

0.36 來自原算式把怪物等級當 0.6 倍、而等級在式子裡乘了兩次。原算式擲骰的範圍也會因為等級變小而略縮，這裡忽略。傷害打滿時約拿到 `experience` 的 16%。怪物 HP 為 0 時部分經驗是 0（不除以零）。

### 現有怪物的初始值

`experience＝round(（（physicalDamage＋magicDamage）÷ 2 ＋ level ÷ 2）× level × 0.36 × 高等修正)`，高等修正在 `level ≥ 450` 時是 0.6、否則 1；.5 遠離零；NPC 是 0。

這是舊算式在玩家與怪物同等級（比值 1）、玩家 Lv 100 以上（沒有低等加成）、擲骰取範圍中點時的值。`scripts/import-wog45.py` 的怪物輸出用這條式子產生欄位（以後重跑會帶）。`backend/content/monsters.json` 不重跑整個匯入：腳本停在「完整鍵名」與移除生命、體力、信仰、倉庫等變更之前，原樣重跑會改到 12 個內容檔中的 8 個（2026-12-10 EBO-dev 實測）。改成用同一條式子只替現有的每隻怪補上 `experience`，其他位元組不動。腳本其餘過時的地方是既有問題，不在這次處理。

例：史萊姆 Lv 2、物理 19、魔法 15 →（17＋1）× 2 × 0.36＝12.96 → 13。

### 倍率與折扣的順序不變

冒險：`Buffs.Scale(基礎經驗, 經驗倍率)`，只乘勝場（現況）。傭兵：`MercenaryRules.Discount(基礎經驗, ExperiencePercent)`，勝場與超限都乘（現況）。這次只換掉「基礎經驗」的來源。

### 擲骰順序少一擲

原本一場勝利依序擲：經驗 → 金錢 → 掉落（升級的擲骰在掉落之後）。經驗不擲之後變成金錢 → 掉落。固定種子的測試（冒險、傭兵、離線結算、API 測試裡比對金錢與掉落的）預期值會變，要逐條重新確認是「少一擲」造成的，不是別的原因。

### RewardFormulas 的介面

`Experience(MonsterDefinition monster)` 回傳 `monster.Experience`；`TimeoutExperience(MonsterDefinition monster, int damageDealt)` 回傳部分經驗。兩個都不再收玩家等級與亂數來源。`MonsterFormula.Baseline` 的基準怪物用同一條初始值式子填 `Experience`。

## Implementation Contract

**行為**

- 打倒怪物：獎勵事件的 `experience`＝該怪物的 `experience` 乘上當時的經驗倍率（沒有倍率時就是原數字）。同一隻怪連打多場、不同等級的角色去打，數字都相同。
- 超過回合上限：照「沒打倒時的部分經驗」的式子；冒險不乘經驗倍率（現況只乘勝場）。
- 傭兵：勝場＝`Discount(experience, ExperiencePercent)`；超限＝`Discount(部分經驗, ExperiencePercent)`。
- 戰敗、逃跑：沒有經驗（現況）。

**資料形狀**

- `backend/content/monsters.json` 每筆多 `"experience": <非負整數>`。
- `MonsterDefinition` 多必填的 `Experience`（int）。
- 後台 `MonsterRecord` 多必填的 `experience`；admin OpenAPI 與 `admin/src/api/schema.ts` 重新產生。
- 遊戲 API 不變（獎勵事件本來就有 `experience`）。

**失敗方式**

- 內容檔的怪物缺 `experience` 或是負數：載入失敗，訊息指出怪物 id 與欄位（沿用怪物載入檢查的既有格式）。
- 後台存怪物紀錄時 `experience` 缺或為負：存檔被拒，錯誤沿用 `{field, message}`，`field` 是 `experience`。

**驗收**

- `RewardFormulasTests`：打倒＝內容的數字，玩家等級不是參數；部分經驗的例子表。
- `AdventureSimulatorTests`／API 測試：Lv 1 與 Lv 300 的角色打倒同一隻怪，獎勵事件的 `experience` 相同。
- `GameContentTests`：缺欄位與負數載入失敗；正式內容每隻怪都有 `experience`，且等於初始值式子的結果（重跑匯入後與內容檔一致）。
- admin：存檔後怪物有 `experience`；表單能改；`cd admin && pnpm check`。
- `cd tools/content-sheet && pnpm cli export` 再 `import`，內容檔逐字不變。
- `./scripts/check.sh` exit 0。

**範圍**

- 在內：上面列的後端、內容、匯入腳本、後台、試算表測試資料。
- 不在內：遊戲前端（沒有欄位變動）、升級需求量、金錢算式。
- 平衡報告的「經驗／時」由冒險模擬算出，會跟著新算式改變：程式不用改，但 `backend/balance-baseline/report.json` 要用正式內容重存（比照之前換算式時的做法），否則後台比較「基準」時每一列都會出現與內容無關的差距。（提案原本寫「平衡報告不使用經驗」是錯的，2026-12-10 審查時更正。）

## Risks / Trade-offs

- **低等級升級明顯變慢**：新角色原本有 ×2.5 與 ×1.3，還有越級打怪的放大。使用者已知、決定先不處理。完成後仍不能部署 NAS（怪物重調前本來就不能）。
- **回頭打低等怪不再被縮小**：高等角色刷低等怪的經驗比現在多，但每場數字小，效率仍低於打同等級怪。
- **固定種子測試大量變動**：少一擲會讓很多預期值改變，容易把真的錯誤一起「更新掉」。任務裡要求先只改擲骰順序相關的斷言，並說明每一類變動的原因。
- **初始值忽略擲骰分布的偏差**：`PhpRandom.Between` 的實際平均可能不是剛好中點，差距在一個等級以內的量級；數字之後會整批重調，不追求一致。
