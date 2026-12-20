## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好」）。劍士、騎士、刺客、祈禱師、吟遊詩人、魔導師、格鬥家已經做完封存（2026-12-20）；剩下的照 elemental-swordsman → hexer → tamer 的順序實作，這份是下一個。改版後的二階名單有兩個內容裡沒有的職業，這次做其中一個：元素劍士（戰士＋術士複合線）。三招技能與奧義在機制成品談定了（數字是示意值）。

和排在前面的幾份不同的是，這次是「新增職業」：`backend/content/jobs.json` 的職業是 job-6～job-17，沒有元素劍士（前面四份只改現有職業、不加職業）；要新增一筆職業紀錄，轉職條件同時要求戰士與術士的熟練度。它是第一個加職業的提案，寫死職業數量的測試與規格句子在這次改成不寫數量。

## What Changes

- **新職業**：`jobs.json` 新增 job-18 元素劍士，二階，`parentId` 是 job-6（戰士），轉職條件是戰士熟練度 Lv 3 與術士熟練度 Lv 3（`proficiencyRequirements` 兩筆）。普通攻擊是兩面（一下同時打物理與魔法各一份，2026-12-13 決定）。成長、傷害權重、戰鬥值權重、暴擊傷害、補正、熟練度獎勵是 Claude 照同階職業擬的暫定值。其他職業的值不變。
- **技能**：job-18 教三招新技能。
  - 元素斬（skill-791，主動攻擊，10 級）：一下同時造成物理傷害 90～130% 與魔法傷害 90～130%；Lv 5 起有屬性優勢時兩份再提高 20%；Lv 6 起冷卻 5 變 4；Lv 10 兩份各有 30% 轉成真實傷害。
  - 元素汲取（skill-792，主動輔助，10 級）：SP 低於 50% 時發動、不耗 SP，回復最大 SP 的 10～25%；Lv 5 起下一擊的傷害提高 30%；Lv 6 起冷卻 6 變 5；Lv 10 下一擊必定暴擊。
  - 元素護體（skill-793，被動，5 級）：每回合隨機換上一種防禦屬性，受到的傷害減少 5～15%；Lv 5 不會換上被對手剋制的屬性。
- **奧義**：skill-613 元素共鳴（新編號）：每回合隨機附上一種攻擊屬性（不會是被對手剋制的屬性），物理傷害與魔法傷害各提高 20%。
- **四個新零件**（通用、內容檔可設定、玩家、怪物與寵物都能用）：
  - 發動條件「SP 低於」（`SkillPointsBelow`）。
  - 效果「下一擊」（`NextHit`）：發動後，自己的下一擊傷害提高、可以必定暴擊；兩面的一下算一擊，兩份都吃得到。
  - 屬性效果的「隨機」：現有的 `AttackElement`、`DefenseElement` 的 `element` 可以寫 `Random`，每回合擲一次，可以排除劣勢屬性（`excludeDisadvantaged`）。
  - 出手調整「一部分轉成真實傷害」（`TrueDamageShare`）。
- **技能說明文字、後台技能紀錄與表單**跟著支援新零件。後台紀錄的後端部分排在內容之前：後台讀技能是整檔轉成紀錄，正式內容先出現紀錄不認得的零件，後台的測試會紅。效果紀錄的屬性改用自己的列舉（六個屬性加 `Random`），怪物的屬性型別不動。
- **主規格裡寫死的兩句話**改成新增職業後仍成立的寫法：二階職業的熟練度條件（複合職業多要求另一個一階職業）、每個職業都有熟練度獎勵與奧義（不寫「12 個」）。
- **四招的 `description` 與職業介紹**定稿寫在規格裡（Claude 擬的）。
- **職業頁的文字**：前端的職業英文名與介紹多一筆 job-18。
- **圖**：四招的技能圖示，以及新職業的立繪（男、女）、職業圖示、職業場景、職業詳細背景，由 EBO-design 產，交付時匯入 R2；圖到之前畫面顯示該類的佔位圖，不擋其他任務、也不擋封存，沒到的由主對話記進待辦。
- 轉職條件要求兩個職業、職業列表與職業詳細顯示兩個條件，現有的規則與畫面已經支援（規格 job-change「A job that requires two jobs」、character-screen「Two requirements, one met」），這次只新增內容，不改規則、不改版面。
- 沒有推翻裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）的條目；屬性的現行規則是封存的變更 remove-character-and-equipment-elements 定的，這次在它上面加「隨機」，沒有改它。

## Non-Goals (optional)

見 design.md 的「Goals / Non-Goals」。

## Capabilities

### New Capabilities

- `tier-two-elemental-swordsman`: 元素劍士（job-18）的職業紀錄、轉職條件、教的三招技能與奧義每一級的內容、職業頁文字，以及它的圖示與職業圖。

### Modified Capabilities

- `skill-effects`: 新增發動條件「SP 低於」、效果「下一擊」、屬性效果的隨機屬性，以及它們的說明文字與載入限制，還有這些零件遇到祈禱師、吟遊詩人、魔導師、格鬥家零件時怎麼算；「Activation conditions are a list」的條件種類多一個 `SkillPointsBelow`。
- `skill-strikes`: 出手調整新增「一部分轉成真實傷害」；「Attack skill levels can define a strike」裡有出手設定的技能清單加上 skill-791。
- `battle-turn-flow`: 「Existing skills carry a provisional role and cooldown」的例外清單加上 skill-791～793。
- `content-draft`: 技能紀錄帶新零件的欄位；效果紀錄的屬性用自己的型別。
- `job-proficiency-levels`: 「Job content carries level costs and proficiency requirements」裡正式內容二階職業的條件，補上複合職業的寫法。
- `job-mastery-rewards`: 「Jobs define five level bonuses and an optional mastery skill」裡「12 個職業」改成每個職業。
- `admin-console`: 技能表單可以編輯新零件。

## Impact

- Affected specs: tier-two-elemental-swordsman（新）、skill-effects、skill-strikes、battle-turn-flow、content-draft、admin-console、job-proficiency-levels、job-mastery-rewards
- Affected code:
  - Modified: backend/content/jobs.json、backend/content/skills.json、backend/content/job-skills.json
  - Modified: backend/EndlessBattle.Domain/Skills/SkillParts.cs、backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - Modified: backend/EndlessBattle.Domain/Battle/SkillCaster.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs、backend/EndlessBattle.Domain/Battle/RoundResolver.cs、backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs、backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - Modified: backend/openapi 的 admin 文件、admin/src/api/schema.ts（產生檔）
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs（視紀錄型別的改法）
  - Modified: admin/src/content/skills 的技能表單、標籤與轉換
  - Modified: frontend/src/game/jobTexts.ts
  - Modified: frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖時更新）
  - Modified: backend/EndlessBattle.Tests、frontend 與 admin 的測試、backend/balance-baseline/report.json
  - 不涉及：資料表（沒有 migration）、遊戲 API 的端點與回應形狀、戰鬥事件的形狀
