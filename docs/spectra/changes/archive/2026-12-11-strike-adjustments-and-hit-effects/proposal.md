## Why

出手清單（`skill-strikes`）做完後，一招技能能表達的只有「打幾下、每下多重、什麼類型」。技能改版要用的「這一下必定暴擊」「這一下命中降低」「第一下打中就破防」「每一下都打中才追加效果」現在都寫不出來：現有的效果一律在發動時生效、不看有沒有打中，而且攻擊技能加在自己身上的效果打完就失效，沒辦法分辨「只影響這一下」和「打完之後持續的效果」。

使用者 2026-12-11 的決定：要分清楚一個效果是「對這一下攻擊的調整」還是「之後的效果」。例如「造成 100% 傷害，這一擊有 50% 機率提高到 1.5 倍」是前者，「造成 100% 傷害，50% 機率提升攻擊 50% 3 回合」是後者；連擊的命中降低也是對那一下的調整。出手清單的每一筆帶這兩種清單，整招的效果另外可以指定什麼時候生效。

## What Changes

- 出手清單的每一筆多一個可省略的清單 `modifiers`（對這一下的調整）：只影響這一筆的每一下、沒有回合數、每項可以有自己的機率。種類：傷害倍率、命中率增減、暴擊率增減、必定命中、必定暴擊、無視護甲。
- 出手清單的每一筆多一個可省略的清單 `onHit`（這一下命中後的效果）：內容是現有的效果種類，這一筆第一次打中時才生效，照自己的回合數持續，不會在出手結束時失效；生效後同一次出手後面的幾下就吃得到。
- 每一級 `effects` 裡的效果多一個可省略的 `when`（什麼時候生效）：不寫是現行的發動時；`AnyStrikeHit`（任何一下命中）、`AllStrikesHit`（每一下都命中）在這次出手的最後一下之後結算、條件成立才生效，照自己的回合數持續。
- 攻擊技能「加在自己身上的效果最多 1 回合」的載入檢查，不套用在 `onHit` 與有 `when` 的效果上（它們是之後的效果）。
- 回復、削減對手 HP／SP 這類當下結算的效果放在 `onHit` 或有 `when` 時，在觸發當下結算並產生一筆技能事件；事件多一個欄位 `triggered` 表示這不是一次新的發動。遊戲前端播放與戰鬥紀錄不把它當成再施展一次。
- 效果文字寫出這三樣：調整寫在那一筆的括號裡，命中後的效果與有時機的效果各自標明時機。
- 後台技能表單可以編輯每一筆的調整與命中後效果、每個效果的生效時機；試算表往返保留這些欄位。
- 玩家、怪物、武器附帶的技能規則相同。正式內容這次不使用新欄位，現有技能的戰鬥結果不變。

## Non-Goals (optional)

- 六招連打（連擊、無我、魔法連擊、流星拳、血怒、連環）改寫成出手清單、拿掉 `MultiHit` 效果種類：下一個變更（要用到這次的命中率調整）。
- 新的效果種類：反射、依消耗的 SP 提高傷害、物理傷害改用魔法護甲算、單次傷害上限、免死、冷卻調整等。
- 「只在第幾回合生效」「連續命中累加」這類跨回合的條件。
- 技能演出（特效、動作）依調整或時機變化。
- 數值平衡與新技能表的內容。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `skill-strikes`: 每一筆出手新增 `modifiers` 與 `onHit`、每一級的效果新增 `when`；載入檢查、戰鬥結算、技能事件的 `triggered` 與效果文字跟著擴充
- `skill-effects`: 效果自己的機率可以用在自己的能力增減（原本只有對手的）
- `battle-turn-flow`: 攻擊技能「自己身上的效果只算在那一次出手」的規則與載入檢查，排除 `onHit` 與有 `when` 的效果
- `adventure-screen`: 觸發的技能事件不播施展、不寫「施展了」
- `content-draft`: 技能紀錄帶新欄位，存檔檢查與載入相同
- `admin-console`: 技能表單編輯每一筆的調整、命中後效果與效果的生效時機

## Impact

- Affected specs: skill-strikes, skill-effects, battle-turn-flow, adventure-screen, content-draft, admin-console
- Affected code:
  - Modified:
    - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
    - backend/EndlessBattle.Domain/Skills/SkillParts.cs
    - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
    - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
    - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
    - backend/EndlessBattle.Domain/Battle/WogBattle.cs
    - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
    - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
    - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
    - backend/EndlessBattle.Application/Skills/SkillSummary.cs
    - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
    - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
    - backend/EndlessBattle.Tests/TestContent/skills.json
    - backend/openapi/EndlessBattle.Api.json
    - backend/openapi/EndlessBattle.Api_admin.json
    - frontend/src/api/schema.ts
    - frontend/src/game/battleEvents.ts
    - frontend/src/game/battleLog.ts
    - frontend/src/game/stageModel.ts
    - admin/src/api/schema.ts
    - admin/src/content/skills/SkillStrikeFields.tsx
    - admin/src/content/skills/SkillEffectFields.tsx
    - admin/src/content/skills/SkillVo.ts
    - admin/src/content/skills/SkillConverter.ts
    - admin/src/content/skills/skillFormValues.ts
    - admin/src/content/skills/skillEffectRows.ts
    - tools/content-sheet/src/cli.test.ts
  - New: (none)
  - Removed: (none)
