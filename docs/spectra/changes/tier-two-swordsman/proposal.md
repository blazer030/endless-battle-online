## Why

二階職業要一個一個換成改版後的名單與技能。使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」。第一個做劍士：它是戰士線的單一線二階，取代現在的狂戰士（使用者 2026-12-09 定的對應：狂戰士→劍士），四招技能在機制成品談定了（數字是示意值）。

現在遊戲裡 job-10 還叫狂戰士，掛的是原版的五招技能，奧義是暫代的「血怒」。

## What Changes

- **職業**：job-10 改名劍士。成長、補正、戰鬥值權重、轉職條件、熟練度都不動。
- **技能**：job-10 改教三招新技能，原本的五招從這個職業拿掉（技能本身留著，怪物與武器還在用，學過的角色照樣能用）。
  - 十字斬（主動攻擊，10 級）：兩下物理攻擊；Lv 5 起第一下命中時敵人這回合物理護甲降低 20%；Lv 6 起冷卻 5 變 4；Lv 10 兩下都命中時追加第三下。
  - 戰吼（主動輔助，10 級）：4 回合內物理傷害提高；Lv 5 起期間命中值提高 10%；Lv 10 期間每次攻擊技能命中延長 1 回合，最多延長 2 回合。
  - 斬鐵（被動，5 級）：攻擊時無視敵人一部分護甲；Lv 5 每次攻擊命中再多無視 2 個百分點，最多累加 5 次，到戰鬥結束。
- **奧義**：skill-605 從血怒改成劍意（被動）：普通攻擊每命中一次，攻擊技能的冷卻多減 1 回合。
- **四個新零件**（通用、內容檔可設定、玩家與怪物都能用）：
  - 出手清單的一筆可以要求「前面的出手全部命中」才打。
  - 輔助技能的持續回合可以在攻擊技能命中時延長，有上限。
  - 常駐效果「無視護甲」，可以設定命中後累加的層數。
  - 效果「減少冷卻」，以及「普通攻擊命中時」這個觸發時機。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **圖示**：四招的技能圖示由 EBO-design 產，匯入 R2。

## Non-Goals (optional)

- 其他二階職業與它們的技能不動（之後一個一個做）。
- 劍士的成長、補正、權重不調；數值平衡等怪物重調後一起看。
- 不換立繪：job-10 的立繪、圖示、背景維持現有的圖，二階立繪的匯入另外處理。
- 不刪舊技能、不清存檔、沒有資料表變更：學過狂戰士舊技能的角色照樣能用、能升級。
- 學技能與升級的方式不動（花錢學下一級）。
- 不改戰鬥畫面的演出。

## Capabilities

### New Capabilities

- `tier-two-swordsman-skills`: 劍士（job-10）的名稱、三招技能與奧義每一級的內容，以及四張圖示。

### Modified Capabilities

- `skill-strikes`: 出手清單的一筆可以帶 `when`（前面的出手全部命中才打）。
- `skill-effects`: 新增無視護甲（含累加）、減少冷卻、普通攻擊命中的觸發、持續回合延長，以及它們的說明文字。
- `tier-one-job-skills`: 拿掉「其他職業的關聯不得改變」那一句。
- `content-draft`: 技能紀錄帶新零件的欄位。
- `admin-console`: 技能表單可以編輯新零件。

## Impact

- Affected specs: tier-two-swordsman-skills（新）、skill-strikes、skill-effects、tier-one-job-skills、content-draft、admin-console
- Affected code:
  - Modified: backend/content/jobs.json、backend/content/skills.json、backend/content/job-skills.json
  - Modified: backend/EndlessBattle.Domain/Skills/SkillParts.cs、SkillStrike.cs、SkillDefinition.cs
  - Modified: backend/EndlessBattle.Domain/Battle/SkillCaster.cs、WogBattle.cs、RoundResolver.cs、BattleModifiers.cs
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、JsonGameContent.cs
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content 的技能紀錄
  - Modified: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - Modified: admin/src/content 的技能表單
  - Modified: frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖示時更新）
  - Modified: backend/EndlessBattle.Tests、backend/balance-baseline/report.json
