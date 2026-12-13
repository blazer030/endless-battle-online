## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」）。劍士已經做完封存，這次做第二個：騎士（job-11，戰士＋樂手線）。四招技能在機制成品談定了（數字是示意值）。

現在遊戲裡 job-11 的名字已經是騎士，但掛的是原版的七招技能，奧義「聖盾」是暫代的內容（兩種護甲 +15%）。

## What Changes

- **技能**：job-11 改教三招新技能，原本的七招從這個職業拿掉（技能本身留著，怪物與武器還在用，學過的角色照樣能用）。
  - 盾擊（主動攻擊，10 級）：一下 100% 物理傷害，再加上自己物理護甲 0.5～1.4 倍的物理傷害；Lv 5 起命中時 20% 機率暈眩 1 回合；Lv 6 起冷卻 5 變 4；Lv 10 命中後自己物理護甲 +20%、2 回合。
  - 反擊（主動輔助，10 級）：2～4 回合內，被打中時把減傷前傷害的 100～160% 反射給對手；Lv 5 起期間受到的傷害減少 10%；Lv 6 起冷卻 7 變 6；Lv 10 每次反射回復最大 HP 的 3%。
  - 凜然（被動，5 級）：對手的命中值、物理與魔法暴擊值降低 10～20%；Lv 5 對手的暴擊傷害再降 15 個百分點。
- **奧義**：skill-606 聖盾改成：單次受到的傷害不超過自己最大 HP 的 25%。
- **兩個新零件**（通用、內容檔可設定、玩家與怪物都能用）：
  - 效果「反射」：持續期間被打中時，把那一下減傷前的傷害照比例打回去，可以設定每次反射回復多少 HP。
  - 效果「單次傷害上限」：常駐，每一次受到的傷害不超過最大 HP 的一個比例。
- **戰鬥事件**：反射記成一筆技能事件，觸發種類多一個值 `Reflected`；遊戲畫面的戰報照現有的技能傷害顯示。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **任務**：mission-323、mission-324 與任務怪 monster-475 移出正式內容（mission-323 要求壓制 Lv 2，壓制不再有職業教；照使用者 2026-12-13 對 mission-318、319 的決定處理）。
- **規格裡的例子**：拿騎士舊技能或 mission-323 當例子的幾條規格改用還在的內容。
- **圖示**：四招的技能圖示由 EBO-design 產，匯入 R2。

## Non-Goals (optional)

- 其他二階職業與它們的技能不動（之後一個一個做）。
- 騎士的成長、補正、權重、轉職條件、熟練度不調；數值平衡等怪物重調後一起看。
- 不換立繪：job-11 的立繪、圖示、背景維持現有的圖。
- 不刪舊技能、不清存檔、沒有資料表變更：學過騎士舊技能的角色照樣能用、能升級。
- 學技能與升級的方式不動。
- 不改戰鬥畫面的演出（反射不做新的動畫）。
- 「不動」（三階聖騎士的技能，和反擊成一套）不在這次。

## Capabilities

### New Capabilities

- `tier-two-knight-skills`: 騎士（job-11）教的三招技能與奧義每一級的內容，以及四張圖示。

### Modified Capabilities

- `skill-effects`: 新增反射、單次傷害上限，以及它們的說明文字與載入限制；對手的暴擊傷害可以用點數增減。
- `content-draft`: 技能紀錄帶新零件的欄位。
- `admin-console`: 技能表單可以編輯新零件。
- `adventure-screen`: 技能事件的觸發種類多一個值 `Reflected`，戰報顯示反射的傷害與回復。
- `missions`: 正式內容再移除兩個任務；板面例子改用還在的任務。
- `mission-objectives`: 例子改用還在的任務。
- `missions-screen`: 例子改用還在的任務。
- `wog-content-import`: 匯入例外多兩個任務與一隻任務怪；例子改用還在的任務。
- `skill-learning`: 拒絕順序的例子改用魔導師。
- `public-game-data`: 職業技能例子改用魔導師。
- `job-change`: 職業清單例子改用魔導師。

## Impact

- Affected specs: tier-two-knight-skills（新）、skill-effects、content-draft、admin-console、adventure-screen、missions、mission-objectives、missions-screen、wog-content-import、skill-learning、public-game-data、job-change
- Affected code:
  - Modified: backend/content/skills.json、backend/content/job-skills.json、backend/content/missions.json、backend/content/monsters.json、backend/content/encounters.json、backend/content/monster-skills.json
  - Modified: backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - Modified: backend/EndlessBattle.Domain/Battle/SkillCaster.cs、WogBattle.cs、RoundResolver.cs、BattleModifiers.cs、BattleEvents.cs
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、JsonGameContent.cs
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content 的技能紀錄
  - Modified: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - Modified: frontend/src/game 的戰鬥事件轉換與戰報文字
  - Modified: admin/src/content 的技能表單
  - Modified: frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖示時更新）
  - Modified: backend/EndlessBattle.Tests、frontend 與 admin 的測試、backend/balance-baseline/report.json
