## Why

二階職業一個一個換成改版後的名單與技能（使用者 2026-12-13：「二階職業可以一個一個做就好，我知道有不少新機制，就不要一次做太多」）。劍士、騎士、刺客、祈禱師已經做完封存，這次做樂手線的二階：job-16 從「舞者」改名「吟遊詩人」（機制成品的對照表：舞者→吟遊詩人，改名），換成改版後的三招技能與奧義。

現在遊戲裡 job-16 還叫舞者，掛的是原版的七招技能，奧義「幻舞」是暫代的內容（迴避率 +10 點）。戰歌要同時加到寵物身上，而寵物戰鬥的規格（pet-combat，2026-12-15 封存）寫明「主角的效果到不了寵物，留給之後的變更」，這次補上。

## What Changes

- **職業**：job-16 改名吟遊詩人，英文副標改成 Minstrel（Bard 已經是樂手的副標），職業介紹換成一句吟遊詩人的描述（Claude 擬的，見 design）。成長、補正、戰鬥值權重、轉職條件、熟練度都不動。
- **技能**：job-16 改教三招新技能，原本的七招從這個職業拿掉（技能本身留著，怪物與武器還在用，學過的角色照樣能用）。
  - 葬心（skill-751，主動攻擊，10 級）：一下相當於自己精神 2.0～3.2 倍的魔法傷害，命中後 20～35% 機率讓對手沉默 2 回合（Lv 10 是 3 回合）；Lv 5 起對手 HP 高於一半時沉默機率再加 15 個百分點；Lv 6 起冷卻 6 變 5。
  - 戰歌（skill-752，主動輔助，10 級）：3～5 回合內，自己與寵物的物理傷害與魔法傷害提高 15～30%；Lv 5 起期間自己的命中值提高 10%；Lv 6 起冷卻 8 變 7；Lv 10 期間每回合回復最大 SP 的 10%。
  - 和聲（skill-753，被動，5 級）：身上有增益時，每回合回復最大 HP 的 1～3%；Lv 5 同時回復最大 SP 的 2%。
- **奧義**：skill-611 從「幻舞」改成「安可」：施放輔助技能時 25% 機率，這次的增益效果加倍（加倍的是數值，不是持續回合）。
- **四個新零件**（通用、內容檔可設定、玩家與怪物都能用；寵物帶原怪物的技能，所以也適用）：
  - 能力增減的對象多一個值「我方」（`OwnSide`）：自己與同一方的夥伴（主角與在場的寵物）一起吃到。
  - 每回合回復可以限定「身上有增益時」才回復（`whileBuffed`）；照最大值比例、可以常駐是 tier-two-priest 做好的規則（2026-12-18 封存），這次直接用。
  - 沉默的機率可以在對手 HP 高於某個比例時加成（`chanceBonus`）。
  - 效果「施放時放大」（`CastAmplify`）：常駐，施放輔助技能時有機率讓那一次的增益數值提高。
- **戰鬥事件**：施放時放大生效時記一筆技能事件，觸發種類在祈禱師的 `Rescued` 之後多一個值 `Amplified`；遊戲畫面的戰報多兩句。主角或寵物的技能沉默怪物時，戰報在那一招的句子後面寫「`<怪物>`被沉默了。」（2026-12-18 主對話的決定：實機時發現規格沒定這一句）。
- **寵物戰鬥的規則**：pet-combat「效果留在各自身上」改成「對象是我方的效果會到夥伴身上，其他照舊」。
- **技能說明文字、後台技能表單**跟著支援新零件。
- **任務**：mission-334、mission-335、mission-336 與任務怪 monster-485 移出正式內容（mission-334 要求舊的葬心 skill-384 Lv 2，它不再有職業教；照使用者 2026-12-13、2026-12-14 對同類任務的決定處理；祈禱師的 mission-331～333 也是這樣移除的）。
- **規格裡的例子**：拿 mission-334／skill-384 當例子的 4 條——任務規則的 3 條改成不指名正式任務；wog-content-import「A skill condition is imported」改指 mission-337／skill-267 Lv 2（它之後由 tier-two-fighter 移除，去留由那份變更決定）。主規格裡寫「舞者」的 10 條（character-stats 1、combat-formulas 6、content-draft 2、skill-strikes 1）這次一起改成吟遊詩人（主對話 2026-12-16 的決定：做哪個職業就在那份提案一起改）。
- **規格差異的底**：所有 MODIFIED 條文已在 2026-12-18 以祈禱師封存後的主規格重併，保留祈禱師加的內容（job-13 祈禱師、job-10 劍士、`Rescued`、mission-331～333 與 monster-483）。
- **圖示**：四招的技能圖示由 EBO-design 產，匯入 R2。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `tier-two-bard-skills`: 吟遊詩人（job-16）的名稱、三招技能與奧義每一級的內容，以及四張圖示。

### Modified Capabilities

- `skill-effects`: 新增對象「我方」、施放時放大、沉默機率的加成、每回合回復限定有增益時；它們的說明文字與載入限制。
- `pet-combat`: 對象是我方的效果會到夥伴身上；其他效果仍留在各自身上。
- `content-draft`: 技能紀錄帶新零件的欄位；職業紀錄兩個情境裡的「舞者」改成「吟遊詩人」。
- `admin-console`: 技能表單可以編輯新零件。
- `adventure-screen`: 技能事件的觸發種類多一個值 `Amplified`（接在 `Rescued` 之後），戰報顯示施放時放大；主角或寵物沉默怪物時寫「`<怪物>`被沉默了。」。
- `missions`: 正式內容在祈禱師移除的之外再移除三個任務；板面例子不再指名 mission-334。
- `mission-objectives`: 例子不再指名 mission-334／skill-384。
- `missions-screen`: 例子不再指名 mission-334／skill-384。
- `wog-content-import`: 匯入例外多三個任務與一隻任務怪（任務怪共五隻）；技能條件的例子改指 mission-337／skill-267 Lv 2。
- `combat-formulas`: 職業傷害設定表與五條的例子裡的「舞者」改成「吟遊詩人」。
- `character-stats`: 職業成長表裡的「舞者」改成「吟遊詩人」。
- `skill-strikes`: 一個情境裡的「舞者」改成「吟遊詩人」；情境「Only the new skills have strikes」的技能清單改成正式內容實際有出手的九招（含這次的 skill-751）。

## Impact

- Affected specs: tier-two-bard-skills（新）、skill-effects、pet-combat、content-draft、admin-console、adventure-screen、missions、mission-objectives、missions-screen、wog-content-import、combat-formulas、character-stats、skill-strikes
- Affected code:
  - Modified: backend/content/jobs.json、backend/content/skills.json、backend/content/job-skills.json、backend/content/missions.json、backend/content/monsters.json、backend/content/encounters.json、backend/content/monster-skills.json
  - Modified: backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - Modified: backend/EndlessBattle.Domain/Battle/SkillCaster.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs、backend/EndlessBattle.Domain/Battle/BattleModifiers.cs、backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - Modified: backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs、backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs、backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs、backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs、backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - Modified: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - Modified: frontend/src/game/jobTexts.ts、frontend/src/ui/character/testing.ts、frontend/src/game/battleEvents.ts、frontend/src/game/battleLog.ts
  - Modified: admin/src/content/skills/SkillVo.ts、SkillConverter.ts、skillLabels.ts、skillEffectRows.ts、skillFormValues.ts、SkillEffectFields.tsx
  - Modified: frontend/src/assets/content-manifest.json（由 tools/assets 匯入圖示時更新）
  - Modified: backend/EndlessBattle.Tests、frontend 與 admin 的測試、backend/balance-baseline/report.json
  - 不涉及：資料表與 migration、Api 的 endpoint、admin 路由
