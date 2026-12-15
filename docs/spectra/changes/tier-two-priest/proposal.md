## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」）。劍士、騎士、刺客已經做完封存，這次做祈禱師：現有的 job-13「風水師」在機制成品的對照表是「風水師→祈禱師：改名，改成術士＋樂手，內容幾乎重做」。三招技能與奧義在機制成品談定了（數字是示意值）。

現在遊戲裡 job-13 叫風水師，掛的是原版的 18 招技能（魔劍六招、魔盾六招、雷火、暴雪、劍雨、星芒、屬性迫害、黑渦），奧義「地脈」是暫代的內容（魔法護甲 +20%、魔法抵抗 +10%）。

## What Changes

- **職業**：job-13 改名祈禱師；畫面上的英文副標與一句介紹跟著換。成長、補正、戰鬥值權重、熟練度獎勵、轉職條件都不動（理由與待決定的事項見 design.md）。
- **技能**：job-13 改教三招新技能，原本的 18 招從這個職業拿掉（技能本身留著，怪物與武器還在用，學過的角色照樣能用）。
  - 聖光，主動攻擊、共 10 級。一下 120～170% 魔法傷害，並回復相當於這一下傷害 15～30% 的 HP；Lv 5 起自己 HP 低於一半時回復量兩倍；Lv 6 起冷卻 5 變 4；Lv 10 對手的 HP 比例高於自己時這一下的傷害再 ×1.25。
  - 治癒術，主動輔助、共 10 級。HP 低於 60% 時發動，立刻回復智力 3.0～6.0 倍的 HP；Lv 5 起同時解除自己身上的一個減益；Lv 6 起冷卻 6 變 5；Lv 10 HP 低於 30% 時回復量再 ×1.5。
  - 默禱，被動、共 5 級。每回合回復最大 SP 的 2～10%；Lv 5 物理護甲與魔法護甲提高 10%（這個量是暫定的）。
- **奧義**：skill-608 從「地脈」改成「神恩」：每場戰鬥 1 次，HP 低於 25% 時回復最大 HP 的 40%。
- **五個新零件**（通用、內容檔可設定、玩家、怪物與寵物都適用）：
  - 回復效果的欄位「HP 低時的倍率」：施放者 HP 低於某個比例時，回復量乘一個倍數。
  - 出手調整的條件「對手的 HP 比例高於自己」：傷害倍率只在這時才算。
  - 效果「解除減益」：解除自己身上對手施加、還在持續的減益。
  - 每回合回復可以放在常駐技能，並且可以照最大值的比例回復。
  - 效果「低血回復」：常駐，受到傷害後 HP 低於某個比例時回復最大 HP 的一個比例，每場有次數。
- **戰鬥事件**：低血回復記成一筆技能事件，觸發種類多一個值 `Rescued`；遊戲畫面的戰報多兩句。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **任務**：mission-331、mission-332、mission-333 與任務怪 monster-483 移出正式內容（mission-331 要求屬性迫害 Lv 1，屬性迫害不再有職業教；照使用者 2026-12-13、2026-12-14 對同類任務的決定處理）。
- **主規格與測試裡的舊職業名**：寫「風水師」的兩張職業表改成祈禱師；順便把 job-10 留在主規格 16 條條文、前端介紹文字與測試假資料裡的「狂戰士」改成劍士（使用者 2026-12-16：做哪個職業就在那份提案一起改）。只換名稱，行為不變。
- **圖示**：四招的技能圖示由 EBO-design 產，匯入 R2；圖到之前用佔位圖。

沒有推翻裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）的條目；二階職業的名單與技能照機制成品與上面引用的使用者決定。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `tier-two-priest-skills`: 祈禱師（job-13）的名稱、教的三招技能與奧義每一級的內容，以及四張圖示。

### Modified Capabilities

- `skill-effects`: 回復效果可以在 HP 低時乘倍率；新增解除減益、低血回復；每回合回復可以放在常駐技能、可以照最大值的比例；它們的說明文字與載入限制。
- `skill-strikes`: 傷害倍率的調整可以帶「對手的 HP 比例高於自己」的條件，以及它的說明文字與載入限制。
- `content-draft`: 技能紀錄帶新零件的欄位。
- `admin-console`: 技能表單可以編輯新零件；兩條條文例子裡的狂戰士改成劍士（只換名稱）。
- `adventure-screen`: 技能事件的觸發種類多一個值 `Rescued`，戰報顯示低血回復。
- `missions`: 正式內容再移除三個任務。
- `wog-content-import`: 匯入例外多三個任務與一隻任務怪。
- `character-stats`: 職業表與一個情境的職業名改成祈禱師、劍士（只換名稱）。
- `combat-formulas`: 職業表的職業名改成祈禱師、劍士（只換名稱）。
- `character-screen`: 四條條文例子裡的狂戰士改成劍士（只換名稱）。
- `job-change`: 三條條文例子裡的狂戰士改成劍士（只換名稱）。
- `job-proficiency-levels`: 一個情境的狂戰士改成劍士（只換名稱）。
- `public-game-data`: 一個情境的狂戰士改成劍士（只換名稱）。
- `rebirth`: 一個情境的狂戰士改成劍士（只換名稱）。
- `balance-report`: 一個情境的狂戰士改成劍士（只換名稱）。

## Impact

- Affected specs: tier-two-priest-skills（新）、skill-effects、skill-strikes、content-draft、admin-console、adventure-screen、missions、wog-content-import、character-stats、combat-formulas、character-screen、job-change、job-proficiency-levels、public-game-data、rebirth、balance-report
- Affected code:
  - Modified（content）: backend/content/jobs.json、backend/content/skills.json、backend/content/job-skills.json、backend/content/missions.json、backend/content/monsters.json、backend/content/encounters.json、backend/content/monster-skills.json
  - Modified（Domain）: backend/EndlessBattle.Domain/Skills/SkillParts.cs、backend/EndlessBattle.Domain/Skills/SkillStrike.cs、backend/EndlessBattle.Domain/Battle/SkillCaster.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs、backend/EndlessBattle.Domain/Battle/RoundResolver.cs、backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - Modified（Infrastructure）: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - Modified（Application）: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content 的技能紀錄與檢查
  - Modified（Api，產生檔）: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts
  - Modified（frontend）: frontend/src/game/jobTexts.ts、frontend/src/game 的戰鬥事件轉換與戰報文字、frontend/src/ui/character/testing.ts、frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖示時更新）
  - Modified（admin）: admin/src/content/skills 的技能表單
  - Modified（Tests）: backend/EndlessBattle.Tests、frontend 與 admin 的測試、backend/balance-baseline/report.json
  - 沒有資料表變更（db 不動）
