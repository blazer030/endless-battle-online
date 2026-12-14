## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」）。劍士、騎士已經做完封存，這次做第三個：刺客（job-14，盜賊線）。使用者 2026-12-14：「dev 那邊可以開始做下一個職業，順序你決定就好」；選刺客是 Claude 的決定——職業名稱不變、新機制的量適中、戰鬥圖已經重做好。四招技能在機制成品談定了（數字是示意值）。

現在遊戲裡 job-14 掛的是原版的五招技能（心眼、假死、背襲、暗器、施毒），奧義「致命」是暫代的內容（物理暴擊傷害 +30 點）。

## What Changes

- **技能**：job-14 改教三招新技能，原本的五招從這個職業拿掉（技能本身留著，怪物與武器還在用，學過的角色照樣能用）。
  - 要害狙擊，主動攻擊、共 10 級。一下 150～210% 物理傷害，這一下的命中值降低 50%～6%（Lv 10 不降）；Lv 5 起必定暴擊；Lv 6 起冷卻 6 變 5；Lv 10 對手 HP 低於 30% 時這一下的傷害再 ×1.3。
  - 煙霧彈，主動輔助、共 10 級。3～5 回合內迴避值提高 20～45%；Lv 5 起期間受到的傷害減少 10%；Lv 6 起冷卻 8 變 7；Lv 10 期間迴避成功後，下一次出手必定命中、必定暴擊。
  - 奇襲，被動、共 5 級。戰鬥開場 3 回合（Lv 5 是 5 回合）對手的命中值與迴避值降低 15～30%；Lv 5 第一回合對手暈眩。
- **奧義**：skill-609 從「致命」改成「致命暗殺」：暴擊命中後，對手的 HP 低於最大 HP 的 15% 就直接擊倒。
- **四個新零件**（通用、內容檔可設定、玩家與怪物都能用）：
  - 效果欄位「開場回合」：常駐的能力增減與暈眩可以只在戰鬥的前幾回合有效。
  - 出手調整的條件「對手 HP 低於」：傷害倍率可以只在對手 HP 低於某個比例時才算。
  - 效果「必定命中／必定暴擊的下一次出手」：由迴避觸發；迴避觸發也可以放在持續中的輔助技能裡。
  - 效果「斬殺」：常駐，自己的暴擊命中後，對手 HP 低於某個比例就直接歸零。
- **戰鬥事件**：斬殺記成一筆技能事件，觸發種類多一個值 `Executed`；遊戲畫面的戰報多兩句。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **任務**：mission-320、mission-321、mission-322 與任務怪 monster-476 移出正式內容（mission-320 要求施毒 Lv 3，施毒不再有職業教；照使用者 2026-12-13、2026-12-14 對同類任務的決定處理）。
- **規格裡的例子**：匯入規格裡「刺客可以學假死」的句子改成符合新的內容。
- **圖示**：四招的技能圖示由 EBO-design 產，匯入 R2。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `tier-two-assassin-skills`: 刺客（job-14）教的三招技能與奧義每一級的內容，以及四張圖示。

### Modified Capabilities

- `skill-effects`: 新增開場回合、必定命中／必定暴擊的下一次出手、斬殺；迴避觸發可以放在持續中的輔助技能；它們的說明文字與載入限制。
- `skill-strikes`: 傷害倍率的調整可以帶「對手 HP 低於」的條件，以及它的說明文字與載入限制。
- `content-draft`: 技能紀錄帶新零件的欄位。
- `admin-console`: 技能表單可以編輯新零件。
- `adventure-screen`: 技能事件的觸發種類多一個值 `Executed`，戰報顯示斬殺。
- `missions`: 正式內容再移除三個任務。
- `wog-content-import`: 匯入例外多三個任務與一隻任務怪；假死的例子不再說刺客可以學。

## Impact

- Affected specs: tier-two-assassin-skills（新）、skill-effects、skill-strikes、content-draft、admin-console、adventure-screen、missions、wog-content-import
- Affected code:
  - Modified: backend/content/skills.json、backend/content/job-skills.json、backend/content/missions.json、backend/content/monsters.json、backend/content/encounters.json、backend/content/monster-skills.json
  - Modified: backend/EndlessBattle.Domain/Skills/SkillParts.cs、backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - Modified: backend/EndlessBattle.Domain/Battle/SkillCaster.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs、backend/EndlessBattle.Domain/Battle/RoundResolver.cs、backend/EndlessBattle.Domain/Battle/BattleModifiers.cs、backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content 的技能紀錄與檢查
  - Modified: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - Modified: frontend/src/game 的戰鬥事件轉換與戰報文字
  - Modified: admin/src/content/skills 的技能表單
  - Modified: frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖示時更新）
  - Modified: backend/EndlessBattle.Tests、frontend 與 admin 的測試、backend/balance-baseline/report.json
