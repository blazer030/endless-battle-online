## Why

現在所有回復與淨化都只作用在施放者自己，帶寵物的祈禱師與樂手沒辦法顧寵物；能碰到寵物血量的只有馴獸師的呼喚。使用者 2026-12-21 決定把治癒術與祝福之曲改成「我方單體」：

- 「淨化可以的話應後要能對寵物施放，補血類的招式我想也是」「可能效果要改成我方單體，觸發條件也要改一下」
- 「我也覺得治癒術和祝福之曲可以，可以等馴獸師做完」
- 「發動條件可以是我方任一個ＨＰ低於多少％，目標就是血比較少的，如果比例一樣（應該不會），以主角優先，淨化是身上有有害效果的，如果都有就以主角優先」
- 「對，不在場或倒下就是只看自己」

## What Changes

- **新條件 `AllyHitPointsBelow`**：我方任一個（主角，或在場的寵物）HP 低於門檻就成立；沒有在場的寵物時等於現在的 `HitPointsBelow`。
- **`Restore`（HP）、`RestoreOverTime`（HP）、`Cleanse` 多一個可選的 `target: "Ally"`**：
  - 補血給 HP 比例較低的那一個，一樣時給主角。
  - 持續回復在發動時選定對象，之後每跳都回那一個；寵物倒下就結束。
  - 淨化給身上有減益的那一個，兩個都有時給主角。
  - 同一招的補血與淨化各自選對象，可以落在不同對象身上。
  - 寵物不在場或已倒下時只看主角，不會把寵物叫上場或救回來。
- **內容**：治癒術（skill-772）十級的條件改成 `AllyHitPointsBelow` 60，回復與 Lv 5 起的淨化加 `target: "Ally"`；Lv 10 的「HP 低於 30% 時 ×1.5」改看被補的那一個。祝福之曲（skill-707）五級的條件改成 `AllyHitPointsBelow` 80，持續回復加 `target: "Ally"`。其餘數值（金額、SP、冷卻、比例、回合）都不變。
- **說明文字、戰報、後台**：技能說明寫出「我方」；寵物被持續回復時戰報多一種句子；後台技能表單可以選對象與新條件。

## Non-Goals (optional)

- 聖光（打出傷害自己回血）、和聲與神恩（被動）、只回 SP 的四招（魔力吸收、戰歌、默禱、元素汲取）、呼喚都不動（使用者同意的範圍只有治癒術與祝福之曲）。
- 怪物與寵物施放帶 `target: "Ally"` 的技能時，效果只作用在自己（Claude 的決定，見 design）；寵物替主角補血不在這次。
- 不讓這些技能把寵物叫上場或救回來。
- 數值平衡不調；平衡報告不帶寵物，基準預期不變。
- 傭兵不是戰鬥中的單位，不算「我方」。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `skill-effects`: 新條件 `AllyHitPointsBelow`；`Restore`、`RestoreOverTime`、`Cleanse` 可選 `target: "Ally"` 與選對象的規則；低血加成改看被補的對象；馴獸師那條「主角的淨化不解寵物身上的東西」改成只限沒有 `target` 的淨化；說明文字與載入時的拒絕。
- `tier-two-priest-skills`: 治癒術的條件、回復與淨化改成我方單體。
- `tier-one-job-skills`: 祝福之曲的條件與持續回復改成我方單體。
- `content-draft`: 後台技能紀錄帶新的 `target` 與新條件。
- `admin-console`: 技能表單可以選對象與新條件。
- `adventure-screen`: 寵物被玩家技能持續回復時的戰報與舞台。

## Impact

- Affected specs: skill-effects、tier-two-priest-skills、tier-one-job-skills、content-draft、admin-console、adventure-screen
- Affected code:
  - backend/EndlessBattle.Domain/Skills（技能零件與條件的定義、`SkillPartRules`）
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs、WogBattle.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs、Application/Admin/Content（技能紀錄與轉換、預覽）
  - backend/content/skills.json（skill-772、skill-707）
  - backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - frontend/src/game（戰報與舞台模型）
  - admin/src/content/skills（表單、標籤、轉換）
  - backend/EndlessBattle.Tests、frontend 與 admin 的測試
