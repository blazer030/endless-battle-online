## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」）。劍士、騎士、刺客、祈禱師、吟遊詩人、魔導師、格鬥家、元素劍士都已經做完封存（2026-12-21 以當時的主規格重併過這份）。改版後的名單有兩個現在內容裡沒有的職業：元素劍士（戰士＋術士）與咒術師（術士＋盜賊）。這份做咒術師：靠上毒與削弱取勝的複合線，打血厚的怪最划算、怕異常狀態抵抗高的怪。

現在 `backend/content/jobs.json` 到 job-18（元素劍士，第一個要求兩個職業的）；持續傷害每招只有一份、不能疊，也不能暴擊。

## What Changes

- **新職業**：`jobs.json` 新增 job-19 咒術師（二階，`parentId` 是術士 job-7，轉職條件是術士熟練度 Lv 3 **與**盜賊熟練度 Lv 3）。成長、傷害、戰鬥權重、暴擊傷害、補正、熟練度獎勵都是這次擬的暫定值（見 design.md）。job-18 是元素劍士。
- **技能**：job-19 教三招新技能，奧義是新的 skill-614。
  - 施毒（skill-801），主動攻擊、共 10 級。一下 70% 魔法傷害，命中後讓對手中毒 4 回合：每次疊 1 層（Lv 5 起 2 層）、最多 5 層（Lv 10 是 10 層），每層每回合造成相當於自身魔法傷害 10% 的真實傷害；施毒成功時重新計算回合數，被抵抗時不疊層、也不重新計算。SP 消耗 14 逐級降到 5；冷卻 1 回合（每 2 回合能放 1 次）。
  - 虛弱印記（skill-802），主動輔助、共 10 級。3～5 回合內對手的物理傷害與魔法傷害降低 10～25%；Lv 5 起期間對手的命中值降低 30%；Lv 6 起冷卻 8 變 7；Lv 10 期間對手技能的發動機率減半。
  - 厄運（skill-803），被動、共 5 級。對手的異常狀態抵抗降低 10～30%；Lv 5 自己造成的持續傷害提高 15%。
  - 奧義蝕骨（skill-614），被動、1 級：持續傷害可以暴擊（照魔法暴擊率與魔法暴擊傷害）。
- **三個新零件**（通用、內容檔可設定、玩家、怪物、寵物都適用）：
  - 持續傷害的「疊層」：出手命中後的 `DamageOverTime` 可以帶 `layers`（每次幾層、最多幾層）；施加時擲一次異常狀態抵抗，成功才加層並重新計算回合；有疊層的持續傷害不會讓技能停在「持續中」，冷卻好了就能再放。二階就給疊層是使用者 2026-12-16 定的（「1 可以疊」）。
  - 效果「強化持續傷害」（`DamageOverTimeBoost`）：常駐，自己造成的持續傷害提高一個百分比，以及／或者讓每一跳可以暴擊。
  - 能力增減的新項目「技能發動機率」（`SkillActivationChance`）：讓一方技能的 `Chance` 條件（怪物的發動率也是）乘上一個百分比。
- **抵抗的規則**：規格 combat-formulas 原本寫「持續傷害一定生效」，改成「疊層的持續傷害在施加時擲一次抵抗」；疊層的毒每一跳不再被抵抗打折（使用者 2026-12-21：「抵抗應該只有上毒的時候擲就好，跳傷害不用」），不疊層的持續傷害照舊每一跳乘（1 − 抵抗率）。這一條的末句同時從「players and monsters」改成「players, pets and monsters」：寵物本來就照 pet-combat 用同一條公式，這裡只是把字補齊，行為不變。
- **兩條現有條文加例外**：skill-strikes「Triggered effects last their rounds」原本把出手 `onHit` 的效果都算進技能的持續回合（持續中不能再發動），pet-combat「The monster's effects on an opponent fall on its target of that round」原本規定怪物的一招「落在一個對象身上時不會對另一個再發動」。疊層的持續傷害和這兩句相反（它不讓技能停在持續中、主角與寵物各有層數），所以兩條各加一句只限疊層的例外，其餘文字不動。
- **戰鬥事件**：技能事件多兩個欄位 `critical`（這一跳持續傷害有沒有暴擊）與 `layers`（疊層持續傷害結算時的層數）；遊戲畫面的戰報多了帶層數與暴擊的句子（四句）。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **同名技能**：內容裡已有一招舊的施毒（skill-434，原刺客的技能，現在沒有職業教、怪物還在用）。新的施毒是另一筆（skill-801），使用者 2026-12-21：「怪物用的換成新的這個，然後移掉舊刺客的」——唯一用舊施毒的怪物（monster-470 黃昏門衛）改用 skill-801，舊的 skill-434 從內容刪除，學過它的角色由 migration 清掉習得紀錄與技能欄。
- **圖**：職業立繪（男、女）、職業圖示、職業場景、職業詳細背景、戰鬥圖，以及四張技能圖示，由 EBO-design 產；圖到之前畫面顯示該類的佔位圖。圖沒到不擋其他任務、也不擋封存：規格只要求「圖到了照該類規格匯入、沒到顯示佔位圖」，驗收時還沒到的圖記進 `.spectra/todos.json`。
- **不需要畫面設計稿**：職業列表一列一職、可以捲動；職業詳細的轉職條件本來就一行一個條件；職業數量與編號沒有寫死在版面裡（查證結果見 design.md）。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `tier-two-hexer-skills`: 咒術師（job-19）的職業紀錄、轉職條件、教的三招技能與奧義每一級的內容，以及職業圖與技能圖示。

### Modified Capabilities

- `skill-effects`: 新增疊層的持續傷害、強化持續傷害、技能發動機率的增減；它們的說明文字、載入限制、對怪物與寵物同樣成立，以及遇到祈禱師、吟遊詩人、魔導師、格鬥家、元素劍士的零件時怎麼算。
- `combat-formulas`: 異常狀態抵抗的條文：疊層的持續傷害在施加時擲一次抵抗，沒過就不加層、不重新計算回合；末句補上寵物。
- `skill-strikes`: 「Triggered effects last their rounds」加例外：`onHit` 裡疊層的持續傷害不算進技能的持續回合；「Attack skill levels can define a strike」的情境「Only the new skills have strikes」清單加 skill-801。
- `battle-turn-flow`: 「Existing skills carry a provisional role and cooldown」的例外清單加 skill-801～803。
- `pet-combat`: 「The monster's effects on an opponent fall on its target of that round」加例外：怪物疊層的持續傷害不佔那一招的持續，主角與寵物各有層數與剩餘回合。
- `content-draft`: 技能紀錄帶新零件的欄位。
- `admin-console`: 技能表單可以編輯新零件。
- `adventure-screen`: 技能事件多 `critical` 與 `layers`，戰報顯示層數與持續傷害的暴擊。

## Impact

- Affected specs: tier-two-hexer-skills（新）、skill-effects、combat-formulas、skill-strikes、battle-turn-flow、pet-combat、content-draft、admin-console、adventure-screen
- Affected code:
  - Modified: backend/content/jobs.json、backend/content/skills.json、backend/content/job-skills.json
  - Modified: backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - Modified: backend/EndlessBattle.Domain/Battle/SkillCaster.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs、backend/EndlessBattle.Domain/Battle/BattleModifiers.cs、backend/EndlessBattle.Domain/Battle/BattleEvents.cs、backend/EndlessBattle.Domain/Battle/RoundResolver.cs（持續傷害的暴擊要用它算魔法那一面的暴擊率與暴擊傷害）
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs、backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - Modified: backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs（技能事件的兩個欄位）
  - Modified: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - Modified: frontend/src/api/adventureData.ts、frontend/src/game/battleEvents.ts、frontend/src/game/battleLog.ts、frontend/src/game/stageModel.ts、frontend/src/game/jobTexts.ts、frontend/src/game/jobTexts.test.ts（寫死職業清單）
  - Modified: admin/src/content/skills 的技能表單與轉換
  - Modified: frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖時更新）
  - Modified: backend/EndlessBattle.Tests（含 backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs、backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs、backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs 裡寫死職業數量或逐職業對照的地方，以及 backend/EndlessBattle.Tests/Support/CustomContent.cs 的 `NewSkillIds`）、frontend 與 admin 的測試、backend/balance-baseline/report.json
  - 不涉及：資料表與 migration、scaffold 產生檔、admin 路由、tools/content-sheet 的程式（只驗證來回轉換）
