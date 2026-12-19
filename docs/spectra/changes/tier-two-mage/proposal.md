## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」）。劍士、騎士、刺客已經做完封存；其餘的二階職業各開一份提案，這一份是魔導師（job-12，術士線，名稱不變）。四招技能在機制成品談定了（數字是示意值）。實作順序排在祈禱師（tier-two-priest）、吟遊詩人（tier-two-bard）之後；兩份都已在 2026-12-18 封存，這份的規格差異在 2026-12-19 以當時的主規格重併過。

現在遊戲裡 job-12 掛的是原版的八招技能（魔法連擊、魔力吸收、弱化詛咒、魔力爆發、精靈之力、燃燒魔力、瘟疫的微笑、煉獄），奧義「隕星」是暫代的內容（依智力追加魔法傷害）。

## What Changes

- **技能**：job-12 改教三招新技能，原本的八招從這個職業拿掉（技能本身留著，怪物與武器還在用，學過的角色照樣能用）。
  - 魔法連擊（skill-741），主動攻擊、共 10 級。連打 4 下，每下 50～75% 魔法傷害；Lv 5 起這一招的魔法暴擊值提高 25%；Lv 7 起冷卻 5 變 4；Lv 10 四下都暴擊時追加第 5 下。
  - 魔力盾（skill-742），主動輔助、共 10 級。4 回合內受到的物理傷害改用魔法護甲計算，期間魔法護甲降低 30%～3%（Lv 10 不降）；Lv 5 起期間受到的魔法傷害減少 10%、冷卻 8 變 6；Lv 10 期間受到的傷害有一半改扣 SP，SP 不夠的部分照扣 HP。
  - 專注（skill-743），被動、共 5 級。魔法暴擊值提高 10～20%；Lv 5 魔法暴擊傷害再加 15 個百分點。
- **奧義**：skill-607 隕星整個改寫：發動後 2 回合落下，造成 400% 魔法傷害；落下的這一擊暴擊時，冷卻減半（10 變 5）。等待落下的期間照常出手。
- **五個新零件**（通用、內容檔可設定、玩家、怪物與寵物都能用）：
  - 出手一筆的條件多一個值「前面每一下都暴擊」（`AllPreviousStrikesCritical`）。
  - 效果「改用另一種護甲」（`ArmorSubstitution`）：持續期間，受到某一種類型的傷害時改用另一種護甲計算。
  - 效果「傷害改扣 SP」（`DamageToSkillPoints`）：持續期間，受到的傷害有一個比例（最多 99%）改從 SP 扣，SP 不夠的部分照扣 HP。
  - 一級的出手清單可以延後幾回合才打（`strikeDelayRounds`）：發動時不打，到期的回合開頭才結算；還在等落下時同一招不能再放。
  - 效果「縮短冷卻」（`ShortenCooldown`）：等出手打完、條件成立時，這一招剩餘的冷卻照比例再減。
- **戰鬥流程**：回合開頭的結算多一步「到期的延遲出手」，排在持續傷害與每回合回復之後。
- **戰鬥事件**：延遲出手落下時先記一筆技能事件，觸發種類多一個值 `Delayed`；攻擊事件多一個欄位 `targetManaPointsLoss`（這一下有多少傷害改扣了 SP）。遊戲畫面的戰報多幾句，主角被扣 SP 時狀態框的 SP 跟著扣。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **任務**：mission-328、mission-329、mission-330 與任務怪 monster-479、monster-480、monster-481 移出正式內容（mission-328 要求瘟疫的微笑 Lv 1，瘟疫的微笑不再有職業教；照使用者 2026-12-13、2026-12-14 對同類任務的決定處理）。
- **規格裡的例子**：三條拿「魔導師學魔力爆發（前置魔法連擊 Lv 3）」當例子的規格，改用測試內容裡的技能（測試劍士學狂暴爆氣，前置爆氣 Lv 3），對應的測試跟著改；之後其他職業換技能時不用再改。
- **圖示**：四招的技能圖示由 EBO-design 產，匯入 R2。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `tier-two-mage-skills`: 魔導師（job-12）教的三招技能與奧義每一級的內容，以及四張圖示。

### Modified Capabilities

- `skill-strikes`: 出手一筆的條件多一個值，並寫明有一筆被略過時「全部命中」的效果不成立；一級的出手清單可以延後；新增縮短冷卻的效果；它們的說明文字與載入限制；有出手清單的正式技能名單多 skill-607 與 skill-741；「出手取代普通攻擊」「效果等出手結果」「不進入冷卻」三條各補一句指向延遲出手的例外。
- `skill-effects`: 新增改用另一種護甲、傷害改扣 SP，以及它們的說明文字與載入限制；寫明它們和祈禱師、吟遊詩人的零件（低血回復、身上有增益、施放時放大與合奏、解除減益）碰在一起時照既有定義的結果。
- `battle-turn-flow`: 回合開頭的結算多一步到期的延遲出手；不照暫定類型與冷卻規則的技能名單改成和測試一致（含各二階職業已上線的技能與這次的 skill-607、741～743）。
- `combat-formulas`: 攻擊事件的欄位多 `targetManaPointsLoss`，改扣 SP 時 `damage` 是扣 HP 的那一份。
- `pet-combat`: 攻擊事件的欄位多 `targetManaPointsLoss`。
- `content-draft`: 技能紀錄帶新零件的欄位。
- `admin-console`: 技能表單可以編輯新零件，預覽對壞掉的零件顯示和存檔相同的問題。
- `adventure-screen`: 技能事件的觸發種類多一個值 `Delayed`，攻擊事件帶 `targetManaPointsLoss`，戰報顯示延遲出手落下與改扣的 SP，狀態框的 SP 跟著對手造成的 SP 損失扣。
- `missions`: 正式內容再移除三個任務。
- `wog-content-import`: 匯入例外多三個任務與三隻任務怪。
- `skill-learning`: 拒絕順序裡帶前置技能的例子改用測試內容。
- `public-game-data`: 帶前置技能的例子改用測試內容。
- `job-change`: 帶前置技能的例子改用測試內容。

## Impact

- Affected specs: tier-two-mage-skills（新）、skill-strikes、skill-effects、battle-turn-flow、combat-formulas、pet-combat、content-draft、admin-console、adventure-screen、missions、wog-content-import、skill-learning、public-game-data、job-change
- Affected code:
  - Modified: backend/content/skills.json、backend/content/job-skills.json、backend/content/missions.json、backend/content/monsters.json、backend/content/encounters.json、backend/content/monster-skills.json
  - Modified: backend/EndlessBattle.Domain/Skills/SkillParts.cs、backend/EndlessBattle.Domain/Skills/SkillStrike.cs、backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - Modified: backend/EndlessBattle.Domain/Battle/SkillCaster.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs、backend/EndlessBattle.Domain/Battle/RoundResolver.cs、backend/EndlessBattle.Domain/Battle/BattleModifiers.cs、backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs、backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content 的技能紀錄與檢查
  - Modified: backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs（事件回應多一個欄位，不做計算）
  - Modified: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - Modified: frontend/src/game 的戰鬥事件轉換、播放與戰報文字
  - Modified: admin/src/content/skills 的技能表單
  - Modified: frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖示時更新）
  - Modified: backend/EndlessBattle.Tests、frontend 與 admin 的測試、backend/balance-baseline/report.json
