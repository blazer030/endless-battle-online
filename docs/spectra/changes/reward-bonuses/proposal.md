## Why

打怪的經驗、金錢、掉落目前只看怪物，職業之間沒有差別；能讓經驗變多的只有旅館的學徒閣樓與經驗密藥，金錢與掉落完全沒有加成來源。使用者（2026-12-11）要讓一階、二階職業有「拿得比較多」的個性：增加掉落機率、金錢、經驗的被動技能，也放一些在職業的特性上；術士那條拿經驗（「魔法師也給人一種聰明的感覺」）。

## What Changes

- 新增三種獎勵加成：經驗、金錢、掉落機率，都以百分比表示，只作用在自己打贏的冒險戰鬥。
- 來源一，職業補正：職業的 `bonuses` 多三個目標 `Experience`、`Money`、`DropRate`（只能用百分比、只對現職有效）。術士系（術士、魔導師、風水師）拿經驗，盜賊系（盜賊、刺客、武術家）拿掉落，樂手系（樂手、舞者、獸師）拿金錢；一階 5%、二階 8%（暫定）。戰士系不拿。
- 來源二，被動技能：技能效果多一種 `RewardBonus`（常駐、只能放在被動技能）。新增三個技能，各佔一格被動欄，五級、每級 4%（滿級 20%，暫定）：博學（經驗，術士系三職可學）、尋寶（掉落，盜賊系）、招財（金錢，樂手系）。
- 疊加：同一種獎勵的所有來源百分比先相加，再乘一次。經驗把經驗密藥與旅館經驗房也算進同一個加總。**BREAKING**：經驗密藥與旅館經驗房同時生效時，從相乘（×1.05 × ×1.10 = ×1.155）改成相加（×1.15）；熟練度與戰鬥用的密藥、房型維持相乘。
- 掉落：每件掉落物各自套用加成，分母從 ⌊稀有度 × 0.9⌋ 改成 ⌊稀有度 × 90 ÷ (100 + 加成)⌋；一定掉的項目不變。
- 金錢：擲出的金錢 × (100 + 加成) ÷ 100，四捨五入（.5 進位）。
- 傭兵打的場次、超時的部分經驗、任務獎勵、道具給的經驗都不吃這三種加成。
- 技能卡的效果文字、職業補正的文字能顯示新的三種；admin 的技能表單與職業表單能編輯；`tools/content-sheet` 匯出匯入後內容不變。
- 平衡報告沿用同一個冒險模擬，所以九個職業的「每小時經驗」會反映現職補正與裝上的博學；規格不變，基準檔重新產生。
- 沒有推翻裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）的條目；改到的是主規格 elixir-buffs 的「同種密藥與住宿相乘」（只改經驗這一種）。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `reward-bonuses`: 經驗、金錢、掉落機率三種獎勵加成的來源、加總方式與套用到每場戰鬥獎勵的算法

### Modified Capabilities

- `job-bonuses`: 職業補正多三個獎勵目標（只能百分比），不進能力與戰鬥值的計算
- `skill-effects`: 效果種類多 `RewardBonus`（常駐被動專用）與它的效果文字、載入檢查
- `elixir-buffs`: 經驗這一種改成與其他來源相加；其餘種類維持相乘
- `monster-experience`: 打贏的經驗改用獎勵加成的經驗倍率
- `admin-console`: 技能表單與職業表單能編輯新的效果與目標
- `character-screen`: 職業補正與技能效果顯示新三種的名稱

## Impact

- Domain：`backend/EndlessBattle.Domain/Content/JobBonus.cs`、`Skills/SkillParts.cs`、`Adventure/AdventureSimulator.cs`、`Adventure/DropRoller.cs`、`Items/Buffs.cs`、`Progression/RewardFormulas.cs`，新增獎勵加成的規則類別
- Application：`backend/EndlessBattle.Application/Skills/SkillSummary.cs`（效果文字）、`Admin/Content/SkillRecord.cs`、`Admin/Content/JobRecord.cs`、`backend/balance-baseline/report.json`（重新產生）
- Infrastructure：`backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs`、`Content/JobCodec.cs`、`Content/JsonGameContent.cs`（載入檢查）
- Api：回應的列舉字串多新值；`backend/openapi/` 兩份文件重新產生
- Tests：`backend/EndlessBattle.Tests` 的 Domain、Application、Infrastructure、Api 測試與 `TestContent/`
- content：`backend/content/jobs.json`、`skills.json`、`job-skills.json`
- frontend：`frontend/src/game/jobBonus.ts` 與用到職業補正名稱的文字、`src/api/schema.ts`（產生）
- admin：`admin/src/content/skills/`、`admin/src/content/jobs/`、`admin/src/api/schema.ts`（產生）
- tools：`tools/content-sheet`（往返測試）
- 資料表：不涉及
