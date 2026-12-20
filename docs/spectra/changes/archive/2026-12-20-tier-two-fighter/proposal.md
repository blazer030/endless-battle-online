## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」）。劍士、騎士、刺客、祈禱師、吟遊詩人、魔導師已經做完封存，這次做格鬥家：機制成品的對照表把現有的武術家（job-15）改名為格鬥家，並從盜賊系改成「戰士＋盜賊」複合線。三招技能與奧義的效果寫在機制成品；其中使用者明確定下的是流星拳「視為普通攻擊」與 Lv 10 的彗星拳（2026-12-15），其餘的數字（百分比、SP、冷卻、150%）是 Claude 擬的示意值、沒有模擬過，鐵布衫的最高等級是「暫定 Lv 5」。

現在遊戲裡 job-15 還叫武術家，掛的是原版的七招技能，奧義「連環」是暫代的內容（這一回合物理攻擊三次）。

## What Changes

- **職業**：job-15 改名格鬥家；職業介紹的英文名改成 Fighter、一句介紹改寫。成長、補正、戰鬥值權重、熟練度、上一階與轉職條件這次都不動（仍是盜賊熟練度 Lv 3；複合線要加的戰士熟練度留待決定，見 design 的未定事項）。
- **技能**：job-15 改教三招新技能，原本的七招從這個職業拿掉（技能本身留著，怪物還在用，學過的角色照樣能用）。
  - 流星拳（skill-761，主動攻擊，10 級）：連打 5 下，每下 40～64% 物理傷害並**視為普通攻擊**；Lv 1～4 這一招的命中值降低 30%；Lv 7 起冷卻 5 變 4；Lv 10 五下全部命中時追加第 6 下彗星拳（150%，也視為普通攻擊）。
  - 心眼（skill-762，主動輔助，10 級）：3～5 回合內命中值提高 20～45%；Lv 5 起期間物理暴擊值提高 15%；Lv 6 起冷卻 8 變 7；Lv 10 期間暴擊傷害提高 25 點。
  - 鐵布衫（skill-763，被動，5 級）：物理護甲提高 8～25%；Lv 5 魔法護甲也提高 25%。
- **奧義**：skill-610 從連環改成氣貫（被動）：每次攻擊命中疊一層「傷害提高 5%」，最多 10 層，5 回合內沒有再命中就消失，有一下落空就歸零。
- **兩個新零件**（通用、內容檔可設定、玩家怪物寵物都能用）：
  - 出手清單的一筆可以標成「視為普通攻擊」（使用者 2026-12-15 定的規則）：它仍是技能攻擊，同時每一下命中都算一次普通攻擊命中——會觸發「普通攻擊命中後」的效果（劍意的減少冷卻）與「普通攻擊命中後」的追加出手（迴響）。追加出手的技能不能帶這個標記，所以不會一下引出一串。
  - 累加（`stacking`）從「無視護甲」擴到自己的能力增減，並多兩個可選設定：層數持續幾回合、落空時歸零。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **任務**：mission-337、338、339 與任務怪 monster-490 移出正式內容（mission-337 要求氣波 Lv 2，氣波不再有職業教；照使用者 2026-12-13、12-14 對劍士、騎士、刺客同樣情況的決定）。
- **圖示**：四招的技能圖示由 EBO-design 產，匯入 R2。

## Non-Goals (optional)

Non-Goals 寫在 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `tier-two-fighter-skills`: 格鬥家（job-15）的名稱、三招技能與奧義每一級的內容，以及四張圖示。

### Modified Capabilities

- `skill-strikes`: 出手清單的一筆可以帶 `countsAsNormalAttack`；「普通攻擊命中後的追加出手」把這種出手算成普通攻擊。
- `skill-effects`: 累加可以放在自己的能力增減、可以設定持續回合與落空歸零；「普通攻擊命中時減少冷卻」把視為普通攻擊的出手算進去；新零件的說明文字、載入限制、雙方適用，以及遇到祈禱師、吟遊詩人、魔導師零件（含延遲出手）時怎麼算。
- `battle-turn-flow`: 暫定類型與冷卻的例外清單加上 skill-761～763。
- `content-draft`: 技能紀錄帶新零件的欄位。
- `admin-console`: 技能表單可以編輯新零件；職業表單情境裡 job-15 的名稱改成格鬥家。
- `missions`: 正式內容再移除三個任務。
- `combat-formulas`: 職業表與傷害例子裡 job-15 的名稱改成格鬥家（只改名稱）。
- `character-stats`: 職業表裡 job-15 的名稱改成格鬥家（只改名稱）。
- `wog-content-import`: 匯入例外多一隻任務怪（共九隻、八個任務）；技能條件的情境改成「正式內容目前沒有帶技能條件的任務」（四個有技能條件的任務到這份為止都移出了）；多一條「輝煌都市傳說」移出的情境。

## Impact

- Affected specs: tier-two-fighter-skills（新）、skill-strikes、skill-effects、battle-turn-flow、content-draft、admin-console、missions、wog-content-import、combat-formulas、character-stats
- Affected code:
  - Modified: backend/content/jobs.json、backend/content/skills.json、backend/content/job-skills.json、backend/content/missions.json、backend/content/monsters.json、backend/content/encounters.json、backend/content/monster-skills.json
  - Modified: backend/EndlessBattle.Domain/Skills/SkillParts.cs、backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - Modified: backend/EndlessBattle.Domain/Battle/SkillCaster.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content 的技能紀錄
  - Modified: backend/openapi 的 admin 文件、admin/src/api/schema.ts（產生檔）
  - Modified: admin/src/content 的技能表單
  - Modified: frontend/src/game/jobTexts.ts、frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖示時更新）
  - Modified: backend/EndlessBattle.Tests、frontend 與 admin 的測試、backend/balance-baseline/report.json
