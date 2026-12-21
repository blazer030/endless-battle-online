## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」）。劍士、騎士、刺客、祈禱師、吟遊詩人、魔導師、格鬥家、元素劍士、咒術師都已經做完封存（2026-12-21 以當時的主規格重併過這份）；寵物的能力與戰鬥也在 2026-12-15 封存（`pet-battle-revamp`），這次做靠寵物戰鬥的那一條線：job-17 獸師改成馴獸師（機制成品的對照表：獸師→馴獸師，改名，改成盜賊＋樂手）。

現在遊戲裡 job-17 還叫獸師，教三招原版技能（鋒針陷阱、毒傷陷阱、獸騎），奧義「野性咆哮」是暫代的內容；這四招都只作用在主角或對手身上，跟寵物無關。現在的戰鬥規則也沒有任何技能能碰到寵物（主規格 pet-combat：「no effect of the hero reaches the pet」）。

## What Changes

- **職業**：job-17 改名馴獸師。成長、補正、戰鬥值權重、上一階（樂手）、熟練度都不動；轉職條件從只有樂手 Lv 3 改成樂手 Lv 3 再加盜賊 Lv 3（使用者 2026-12-21：「加盜賊 Lv 3」，比照元素劍士、咒術師；已經是馴獸師的角色不受影響，盜賊的進階路線會跟著列出馴獸師）。原本的說明：「盜賊＋樂手」的複合線只是名單上的定位，這次不改轉職條件（騎士在 `tier-two-knight` 也沒有改）。
- **技能**：job-17 改教三招新技能，原本的三招從這個職業拿掉（技能本身留著，學過的角色照樣能用；鋒針陷阱還有三把武器附帶）。
  - 夾擊（skill-781，主動攻擊，10 級）：自己一下 90～130% 物理傷害；寵物在場時緊接著補一下，傷害是牠普通攻擊的 80～120%（不看活力、不算牠這回合的出手）；寵物還沒登場時，自己這一下命中就擲一次登場。Lv 5 起寵物補的這一下必定命中；Lv 6 起冷卻 5 變 4；Lv 10 寵物 HP 高於一半時這一下傷害再 +30%。
  - 呼喚（skill-782，主動輔助，10 級）：寵物還沒登場就立刻登場；已經在場就回復牠最大 HP 的 15～30%。寵物不在場、或寵物 HP 低於 50% 時才發動；沒帶寵物、寵物已倒下、寵物太強叫不出來時不發動、不扣 SP。Lv 5 起之後兩回合寵物必定行動；Lv 6 起冷卻 6 變 5；Lv 10 這個回合寵物的傷害 +25%。
  - 默契（skill-783，被動，5 級）：寵物的物理與魔法傷害 +10～30%；Lv 5 登場率再加 10 個百分點。
- **奧義**：skill-612 從野性咆哮（主動）改成不離不棄（被動）：每場一次，寵物倒下時以最大 HP 的 30% 回到場上。
- **六個新零件與一個新條件**（通用、內容檔可設定、後台可編、說明文字會描述）：
  - 能力增減的對象多一個「寵物」（`target: Pet`），以及只給寵物用的「登場率」（點數加在乘強度係數之後；太強、係數 0 的寵物仍然叫不出來）。
  - 效果「寵物補一下」（`PetAssist`）。
  - 效果「寵物登場」（`PetEntry`，直接登場或擲一次登場率）。
  - 效果「替寵物回血」（`PetRestore`）。
  - 效果「寵物必定行動」（`PetAlwaysActs`）。
  - 效果「寵物倒下後回到場上」（`PetRevive`）。
  - 發動條件「寵物不在場，或寵物 HP 低於某個比例」（`PetAbsentOrHitPointsBelow`）。
  - 這些零件只有主角這一方帶寵物時有作用；怪物或寵物自己帶到時載入照過、戰鬥中沒有作用、不擲骰。
- **戰鬥規則**：寵物可以在寵物步驟以外登場（技能叫出來的當回合就行動，並成為怪物這回合剩下時間的目標）；寵物倒下後可以被奧義帶回場上一次。
- **戰鬥事件**：寵物被回血記成一筆施放者是寵物的技能事件（沿用現有欄位）；奧義觸發記一筆技能事件，觸發種類多一個值 `PetRevived`，後面接現有的寵物登場事件。舞台沿用現有的寵物登場、回血、倒下呈現，不做新動畫。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **戰鬥規則的現況補實**：寵物倒下時「牠放的效果與怪物掛在牠身上的效果結束」現在只是被擋住、沒有真的清掉；回場前先把清除做實（行為不變）。
- **規格裡的例子**：主規格裡寫著「獸師」的三處跟著改成馴獸師——character-stats 與 combat-formulas 的職業表（job-17 那一列）、item-use 交心得書的情境（主對話 2026-12-16 的決定：做哪個職業就在那份提案一起改）。只改名稱，數字與規則不動；道具名「獸師心得書LV1」是原版文字，不改。
- **圖示**：四招的技能圖示由 EBO-design 產，圖交付時匯入 R2；還沒到的顯示技能佔位圖，不擋封存。
- 沒有任務或任務怪要移除：正式內容裡沒有任務要求或獎勵 job-17 的舊技能（要求 job-17 的七個任務都只看職業）。

## Non-Goals (optional)

- 職業特性「羈絆」（寵物開場就在場、寵物傷害與最大 HP +10%）不做：職業特性這個機制目前程式裡沒有，機制成品上也還標示為 Claude 的建議。列為未定事項。
- 三階以上的馴獸師線（獸語者、馴龍師、太古）與光環類「我方」效果不做。
- 馴獸師的成長、補正、權重、熟練度不調；數值平衡等怪物重調後一起看。平衡報告仍然不帶寵物。
- 不換立繪：job-17 的立繪、圖示、背景維持現有的圖。
- 不刪舊技能、不清存檔、沒有資料表變更。
- 學技能與升級的方式不動；寵物的養成（`pet-raising`）不在這次。
- 不改戰鬥畫面的版面與演出，不新增動畫。
- 任務標題「獸師修煉(…)」、任務敘述與道具「獸師心得書LV1」是原版文字，不改（劍士改名時「狂戰士修煉」也沒有改）。

## Capabilities

### New Capabilities

- `tier-two-tamer-skills`: 馴獸師（job-17）的名稱、三招技能與奧義每一級的內容，以及四張圖示（交付時匯入）。

### Modified Capabilities

- `skill-strikes`: 「Attack skill levels can define a strike」的情境清單加 skill-781。
- `skill-effects`: 新增對象是寵物的能力增減與登場率、寵物補一下、寵物登場、替寵物回血、寵物必定行動、寵物倒下後回場，新的發動條件，以及它們的說明文字、載入限制、怪物與寵物帶到時沒有作用，還有遇到其他二階職業的零件時怎麼算。
- `pet-combat`: 登場率可以被技能提高、寵物可以被技能叫上場、活力可以被技能免擲、倒下後可以回場一次、主角的效果可以落在寵物身上；事件表的登場時機跟著改。
- `battle-turn-flow`: 一回合的步驟寫進技能造成的登場、寵物補的一下、免擲活力；暫定冷卻的例外清單加 skill-781～783。
- `adventure-screen`: 技能事件的觸發種類多一個值 `PetRevived` 與它的戰報句子；寵物倒下後又登場時舞台把牠放回場上。
- `character-stats`: 職業表 job-17 的名稱改成馴獸師（只改名稱）。
- `combat-formulas`: 職業表 job-17 的名稱改成馴獸師（只改名稱）。
- `item-use`: 交心得書情境裡的職業名改成馴獸師（只改名稱）。
- `content-draft`: 技能紀錄帶新零件的欄位。
- `admin-console`: 技能表單可以編輯新零件。

## Impact

- Affected specs: tier-two-tamer-skills（新）、skill-effects、skill-strikes、pet-combat、battle-turn-flow、adventure-screen、content-draft、admin-console、character-stats、combat-formulas、item-use（後三個只改 job-17 的名稱）
- Affected code:
  - Modified（content）: backend/content/jobs.json、backend/content/skills.json、backend/content/job-skills.json
  - Modified（Domain）: backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - Modified（Domain）: backend/EndlessBattle.Domain/Battle/WogBattle.cs、SkillCaster.cs、BattleModifiers.cs、BattleEvents.cs
  - 沒有碰到（登場率點數在戰鬥中加，形狀不變）: backend/EndlessBattle.Domain/Battle/BattlePet.cs、backend/EndlessBattle.Domain/Pets/PetEntryChance.cs、CarriedPet.cs、backend/EndlessBattle.Application/Pets/PetService.cs（獸欄清單的登場率不含技能加成）
  - Modified（Infrastructure）: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、SkillCodec.cs、JsonGameContent.cs
  - Modified（Application）: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs、SkillEffectRecordConversion.cs、SkillPartsCheck.cs
  - Modified（Api，產生檔）: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts
  - Modified（frontend）: frontend/src/game/battleEvents.ts、battleLog.ts、stageModel.ts、jobTexts.ts、jobTexts.test.ts，frontend/src/api/adventureData.ts，frontend/src/ui/character/testing.ts，frontend/src/ui/adventure/AdventureStage.tsx、AdventureStage.css
  - Modified（admin）: admin/src/content/skills 的技能表單、轉換與預覽（SkillEffectFields.tsx 的對象與能力標籤在加 enum 值的任務當場補）
  - Modified（frontend，匯入圖示時由 tools/assets 更新）: frontend/src/assets/content-manifest.json
  - Modified（Tests）: backend/EndlessBattle.Tests（含 Support/CustomContent.cs 與 Content/OfficialSkillTests.cs 的 NewSkillIds、Content/TierOneJobSkillsTests.cs）、frontend 與 admin 的測試、backend/balance-baseline/report.json
  - 沒有碰到：db（不需要 migration）、Api 的端點程式
- 實作順序排在職業線最後（priest → bard → mage → fighter → elemental-swordsman → hexer → tamer）；前六個都已封存，主對話已在 2026-12-21 以主規格重併過 MODIFIED 的條文。原本的說明：動工前要拿當時的主規格重併 MODIFIED 的條文（`tier-two-bard` 也改 pet-combat「Effects stay with the combatant they belong to」，priest、bard、mage 也改 adventure-screen 的戰報條文，mage 也改 battle-turn-flow 的回合步驟）。
- 和進行中的變更 `pet-raising` 都動到寵物的登場率與戰鬥程式（backend/EndlessBattle.Domain/Battle 的寵物步驟），兩者不能同時實作、誰後做誰對齊；不等它。先後見 design。
