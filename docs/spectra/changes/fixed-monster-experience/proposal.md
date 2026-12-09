## Why

打倒一隻怪拿到的經驗現在跟玩家等級綁在一起：算式裡有「怪物等級 ÷ 玩家等級」，玩家 Lv 100 以下再 ×1.3、Lv 15 以下再 ×2.5，而且每場在一個範圍內擲骰。兩個問題：

- 接下來要做轉生（等級回 1、保留一部分能力）。轉生後帶著保留的能力去打高等怪，「怪物等級 ÷ 玩家等級」會把經驗放大幾百倍，幾場就衝回原本的等級。
- 經驗是從怪物的傷害與等級算出來的，沒有地方可以直接調某一隻怪、某一個地區給多少經驗。

使用者 2026-12-10 的決定：經驗不看戰力、不看玩家等級，「不管怎樣怪物能取得的經驗值是不變的」；經驗做成怪物內容的一個欄位，拿掉隨機浮動。低等級升級變慢先不處理，等怪物數值定案時連同經驗一起調。

## What Changes

- **BREAKING** 每隻怪物在內容檔多一個必填欄位 `experience`（打倒牠拿到的經驗，非負整數）。打倒怪物拿到的經驗就是這個數字，不擲骰、不看玩家等級。
- **BREAKING** 拿掉三個跟玩家等級有關的加乘：「怪物等級 ÷ 玩家等級」、Lv 100 以下 ×1.3、Lv 15 以下 ×2.5。這是推翻 WOG 原版的經驗算式（裁定彙整沒有單獨一條，原算式來自計畫 3 的戰鬥報酬移植）。
- 超過回合上限沒打倒時，照造成的傷害給一部分：`experience × 0.36 ×（傷害值 ÷ 怪物 HP）²`，傷害值＝min(造成的傷害, 怪物 HP) ÷ 1.5 四捨五入。形狀與現在相同，只是不再看玩家等級、不擲骰。
- 經驗密藥與住宿的經驗倍率、傭兵的經驗折扣照舊，乘在上面的數字上。
- 現有 461 隻怪物的 `experience` 初始值用舊算式在「玩家與怪物同等級、玩家 Lv 100 以上、擲骰取中間值」時的結果：`（（物理傷害＋魔法傷害）÷ 2 ＋ 等級 ÷ 2）× 等級 × 0.36`，怪物等級 450 以上再 ×0.6，四捨五入。匯入腳本 `scripts/import-wog45.py` 照同一條式子產生。
- 後台怪物表單多一個「經驗」輸入；`tools/content-sheet` 的怪物工作表多一欄。
- 擲骰順序少了經驗那一擲（原本是經驗 → 金錢 → 掉落），固定種子的測試預期值會跟著變。

## Non-Goals (optional)

- 不調升級需要的經驗量（`6 × 等級² ＋ 1,080 × 等級`）；低等級變慢留到怪物數值定案時一起處理（使用者 2026-12-10）。
- 不做戰力、不做「經驗看戰力修正」（使用者 2026-12-10 放棄這個方向）。
- 不做轉生，那是下一個變更。
- 金錢的算式不動（仍擲骰）。
- 任務獎勵與經驗膠囊的經驗不動。
- 不在遊戲畫面顯示怪物的經驗值。

## Capabilities

### New Capabilities

- `monster-experience`: 打怪拿到的經驗怎麼算——怪物內容的固定值、沒打倒時的部分經驗、倍率與折扣的套用順序、內容檔的檢查。

### Modified Capabilities

- `content-draft`: 怪物紀錄多一個必填的 `experience` 欄位，存檔時檢查。
- `admin-console`: 怪物表單可以編輯經驗。

## Impact

- Domain：`backend/EndlessBattle.Domain/Progression/RewardFormulas.cs`（`Experience`、`TimeoutExperience`）、`backend/EndlessBattle.Domain/Content/MonsterDefinition.cs`、`backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs`、`backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs`、`backend/EndlessBattle.Domain/World/MonsterFormula.cs`
- Application：`backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs` 與怪物紀錄的轉換、檢查
- Infrastructure：`backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs`（怪物載入檢查）
- Api：admin 的 OpenAPI 文件 `backend/openapi/EndlessBattle.Api_admin.json`（產生檔）
- Tests：`backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs`、冒險與傭兵模擬的固定種子測試、內容載入與 admin 內容測試、`backend/EndlessBattle.Tests/TestContent/monsters.json`
- content：`backend/content/monsters.json`（461 隻都加 `experience`）
- scripts：`scripts/import-wog45.py`
- admin：`admin/src/content/monsters/`（`MonsterVo.ts`、`MonsterConverter.ts`、`MonsterFormModal.tsx`、`monsterFormValues.ts`）、`admin/src/api/schema.ts`（產生檔）
- tools：`tools/content-sheet` 的測試資料
