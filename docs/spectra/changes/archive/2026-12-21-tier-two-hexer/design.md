## Context

**2026-12-21 重併**：這份是 2026-12-15、12-16 寫的，早於祈禱師、吟遊詩人、魔導師、格鬥家、元素劍士與 job-routes-from-requirements；六份都已封存，主對話以當時的主規格重併：

- 三條 MODIFIED（combat-formulas、skill-strikes、pet-combat）逐字比對主規格，主規格那三條在這段期間沒有被改過，差異只有這份自己加的句子與情境，不用動。
- 補了兩條列舉清單的 MODIFIED（見「主規格的列舉清單」）、新零件和前五個職業零件的關係（見「和祈禱師、吟遊詩人、魔導師、格鬥家、元素劍士零件的關係」）、前五次審查留下的做法。
- 確認 job-19、skill-614、skill-801～803 在內容、測試、前端、後台、工具與主規格都沒有被用到；下面點名的既有測試都還在。
- 下面「現況」各段是 12-15 寫的，和現在不同的地方：職業是 13 個（job-6～job-18）、奧義到 skill-613、技能編號 600 以上多了 741～743、751～753、761～763、771～773、791～793；元素劍士（job-18）已經是「兩個前置職業」的先例，寫死職業數量的測試它已經改成不寫數量；「進階路線」已改成也列出熟練度條件裡有這個職業的職業（job-routes-from-requirements），所以**盜賊的進階路線會自動列出咒術師**，下面凡是寫「盜賊的進階路線不列」的都作廢；`OfficialSkillTests.NewSkillIds` 與 `JsonGameContentTests.Only_the_new_skills_have_strikes` 是後來才有的清單。正式內容的怪物是 451 隻。

現況（2026-12-15 讀內容與程式確認；每一條後面是根據）：

**職業與轉職**

- `backend/content/jobs.json` 有 12 個職業（job-6～job-17），奧義 skill-601～612；job-18、job-19、skill-613、skill-614 都沒有被用到。技能編號 600 以上現在有 601～612、701～708、711～713、721～723、731～733。
- 轉職條件已經能要求多個職業：`proficiencyRequirements` 是清單，`JobChange.Evaluate`（Domain）逐筆檢查、每筆沒達成各回一個 `PROFICIENCY_LEVEL_TOO_LOW:<jobId>`；載入檢查 `ProficiencyRequirement.FindProblem` 只擋「自己、不存在、重複、等級不在 1～5」。規格 job-change 有「A job that requires two jobs」情境，規格 character-screen「Job detail」有「Two requirements, one met」情境，後台職業表單的 `proficiencyRequirements` 是可增減的清單（`admin/src/content/jobs/JobFormModal.tsx`）。**所以兩個前置職業不需要改程式。**
- 但 `parentId` 只有一個。它決定：職業詳細的「前一階職業」那一列與一階職業的「進階路線」（`frontend/src/game/jobPages.ts`）、浮水印章用哪個一階職業的（`jobSealKey`）、平衡報告參考角色的起始 HP／SP 取哪個一階祖先（`BalanceReportService.ReferenceMaximums`）。二階職業一定要有 `parentId`（`JsonGameContent.ValidateJob`）。
- 騎士（job-11）在機制成品是「戰士＋樂手」，但內容裡現在仍是 `parentId` job-6、只要求戰士 Lv 3，沒有改成兩個職業。
- 現有 8 個二階職業每級四項能力成長的中間值加起來都是 8。

**持續傷害與抵抗**

- `DamageOverTimeEffect` 只有 `scaling` 與 `rounds`。它是技能「持續中」的一部分：`SkillCaster.LastingRounds` 把一級的效果與出手 `onHit` 的效果都算進去，持續中的技能不會再發動（`Cast` 裡 `remainingRounds.ContainsKey` 直接跳過）。所以冷卻 1、毒 4 回合的招照現在的做法放不了第二次——疊層一定要是新的做法。
- 每一跳在回合開頭結算（`WogBattle.DamageOverTime`）：真實傷害，乘（1 − 對手的異常狀態抵抗率）、至少 1，再套單次傷害上限；不判命中、不暴擊。規格 combat-formulas「Spirit resists stun, silence and damage over time」寫「Damage over time SHALL always apply」——現在沒有「施加時被抵抗」這件事。
- 抵抗率＝自己的異常狀態抵抗值 ÷（自己的異常狀態抵抗值＋**對手的精神**）× 60%（`CombatFormulas.StatusResistance`）。
- `scaling` 以施放者開戰時的數值算，`MagicDamage` 取魔法傷害的上限（`SkillCaster.StatOf`）。
- 落在對手身上的效果分主角與寵物（`SkillPartRules.LandsOnOpponent`、規格 pet-combat「The monster's effects on an opponent fall on its target of that round」）；寵物倒下時牠放的持續效果與怪物放在牠身上的效果都立刻結束（「A pet at 0 HP leaves the fight」）。

**其他現有零件**

- 能力增減可以作用在對手的八個戰鬥值（`SkillStat.StatusResistanceRating` 已經有，走 `EnemyRatingPercent`）、對手的物理傷害與魔法傷害（舊的弱化詛咒 skill-176 就是這樣）。
- 技能的發動機率是條件 `Chance`（`SkillCaster.ChanceConditionsHold`）；怪物與武器的發動率也是換成 `Chance`（`SkillDefinition.WithActivationRate`）。沒有任何零件能改別人的發動機率。
- 技能事件（`SkillEvent`）有 `Lasting`、`TrueDamage`、`Triggered`、`TriggerKind`，沒有暴擊與層數。前端 `stageModel.ts` 把持續傷害畫成一份 `critical: false` 的真實傷害。

**同名技能**

- 內容裡已有 skill-434 施毒（輔助、10 級：對手物理傷害降低＋智力 ×10% 的持續傷害）。它現在沒有職業教（`job-skills.json` 0 筆，刺客那次拿掉的）、道具與任務沒有用到、`monster-skills.json` 有 1 列在用。
- 同名並存已有前例：反擊（skill-153 與 skill-722）、要害狙擊、連擊、急影、祝福之曲、魔力吸收各有兩筆。

**新增職業會動到的地方**

- 寫死職業數量或清單的測試（審查時查到七處）：`OfficialJobStatsTests` 的 `CombatWeights_CriticalValuesUseTheNewDefaults`、`Load_OfficialJobsCarryMasterySkills`（都是 `Assert.Equal(12, …)`）；`JsonGameContentTests` 的 `Load_ShippedContent_IsValid`（`Assert.Equal(12, content.AllJobs.Count)`）與 `OfficialJobs_HaveTheDamageSettingsOfTheTable`（逐職業的傷害設定字典，少一個職業就不相等）；`TierOneJobSkillsTests.Only_these_jobs_teach_skills`（列出有教技能的職業）；`Tests/Support/CustomContent.cs` 的 `NewSkillIds`（新技能編號 701～708、711～713、721～723、731～733 的清單）；前端 `jobTexts.test.ts`（寫死 12 個職業編號，英文名要符合 `/^[A-Z][a-z]+$/`）。
- 平衡報告對 `content.AllJobs` 每個職業各跑一份，job-19 會自動多一排；參考角色的能力總和是「所有職業的平均」（`BalanceReportService.StatTotal`），多一個二階職業平均會變，**其他職業的列也可能跟著變**。
- 前端照職業編號查的表（`jobTexts.ts`、`jobPages.ts` 的 `headCenters`、`detailPortraitLefts`、`portraitFigure.ts`、`characterScreen.ts` 的 `feetOffsets`）查不到時都有預設值；職業列表一列一職、在 `.job-list__scroll` 裡捲動，職業詳細也是捲動頁，沒有寫死職業數量的版面。
- 內容圖缺圖時用該類的佔位圖（`contentAssets.ts`）；現在二階職業的立繪只有 `job-11-female` 一張，其他都是佔位。
- `tools/content-sheet` 的程式沒有任何職業或技能專屬的寫法，照內容檔的形狀通用轉換。
- 規格 character-stats、combat-formulas 等有「十二個職業」的對照表；前三個二階變更沒有改這些表（表上 job-10 還叫狂戰士）。

技能表的數字來自機制成品（`.design-work/work/mechanics/skilldata.py`），是 Claude 擬的示意值，沒有模擬過；職業紀錄的數字機制成品沒有（職業總表只讀遊戲現有的內容），是這次照同階職業擬的。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- 術士與盜賊熟練度都到 Lv 3 的角色可以轉成咒術師，學施毒、虛弱印記、厄運，練滿拿到蝕骨；戰鬥中照說明生效。
- 三個新機制（疊層的持續傷害、強化持續傷害、技能發動機率的增減）做成通用零件，玩家、怪物、寵物都能用，後台可以編輯，技能說明文字會描述。

**Non-Goals:**

- 不做「中毒、疫病、灼燒、流血」這套有名字、各有特性的異常狀態（機制成品技能互動頁的表是示意、還沒確認）。這次只做通用的疊層，內容檔裡沒有「中毒」這個種類。
- 不改暈眩、沉默的規則（免疫期、沉默時冷卻不倒數都是未確認的示意）。
- 不做職業特性（侵蝕：強化持續傷害）與同線技能加成——幅度還沒定。
- 不改 `parentId` 的形狀、不改職業頁的版面。盜賊的「進階路線」照 job-routes-from-requirements 的規則會自動列出咒術師，不用另外做。
- 不把騎士改成戰士＋樂手兩個前置。
- 其他職業與其他舊技能不動；沒有資料表結構變更。舊的施毒（skill-434）在這次移除，存檔裡它的紀錄由一支只用 `DELETE … WHERE` 的 migration 清掉（2026-12-21，見「職業編號、技能編號與同名的施毒」）。
- 不改主規格裡「十二個職業」的對照表：咒術師的數字寫在自己的規格 tier-two-hexer-skills。
- 數值平衡不在這次；不在怪物內容裡使用新零件。
- 戰鬥圖只請 EBO-design 產出、收進素材庫，不接進遊戲（戰鬥圖還沒接進遊戲）。
- 完成後仍不能部署 NAS（怪物重調前）。

## Decisions

### 職業編號、技能編號與同名的施毒

| 編號 | 名稱 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| job-19 | 咒術師 | — | 二階職業 | — |
| skill-801 | 施毒 | 主動 | 攻擊 | 10 |
| skill-802 | 虛弱印記 | 主動 | 輔助 | 10 |
| skill-803 | 厄運 | 被動 | 輔助（常駐） | 5 |
| skill-614 | 蝕骨 | 被動 | 輔助（常駐） | 1 |

二階每個職業留 10 個技能編號（劍士 711～、騎士 721～、刺客 731～；元素劍士 791～）；咒術師用 801～809。job-18 與 skill-613 留給元素劍士。動工前再查一次這五個編號沒有被占用。

**舊的施毒（skill-434）移除**（使用者 2026-12-21：「怪物用的換成新的這個，然後移掉舊刺客的」；取代原本「兩招同名並存」的做法，本文件其他地方寫 skill-434 留著、同名並存的都作廢）：

- `monster-skills.json` 裡 monster-470（黃昏門衛）那一列改成 skill-801，等級 10、發動率 8 照舊（Claude 的決定、可改：等級與發動率沿用原本那一列）。它是唯一用 skill-434 的怪物；道具、任務、職業都沒有用到。
- skill-434 從 `skills.json` 刪除；它的圖示清單項目與素材庫的紀錄照「功能定稿就收尾」處理（R2 上的檔不用刪）。
- 存檔：新增一支 dml migration（下一個版本號），`DELETE` `character_skill_slots` 與 `character_skills` 裡 `skill_id = 'skill-434'` 的列，先刪技能欄再刪習得紀錄。只用 `DELETE … WHERE`，不用 DROP／TRUNCATE。不退還升級花掉的錢（使用者 2026-12-21：「不退」）：skill-434 第 2 級起每一級要錢（Lv 10 那一級 1,662,300），要退的話 migration 得照等級算累計金額加回 `characters.money`；遊戲還沒正式上線、只有測試存檔，先不退。
- 主規格 tier-two-assassin-skills「job-14 is 刺客 and teaches three skills」原本寫 skill-434 留在內容裡，這份用 MODIFIED 把它從那一句拿掉；`AssassinSkillsTests.The_old_skills_stay_in_the_content` 的 skill-434 那一列跟著拿掉。
- 黃昏門衛的魔法傷害是 57500：Lv 10 的施毒每層每回合是魔法傷害的 10%、每次 2 層、最多 10 層，疊滿每回合 57500 點真實傷害，比舊施毒（智力 ×10%）重得多。它的遇敵率是 0（目前遇不到），數值留給怪物重調時處理；平衡報告若因此變動要在回報列出。

### 職業紀錄：兩個前置職業、parentId 用術士

`proficiencyRequirements` 寫兩筆：job-7 Lv 3、job-8 Lv 3（使用者已定的方向：上一階熟練度 Lv 3、條件可以要求多個職業）。現有程式與規格已經支援，不改程式，只補正式內容的測試（轉職成功、缺哪一個回哪個代碼）。

`parentId` 只能填一個，填術士 job-7（Claude 的決定）：咒術師的主能力是智力、普通攻擊是魔法，形狀接近術士線；填盜賊的話平衡報告的起始 HP／SP 會用盜賊的 300／70。結果是：浮水印章用術士的、職業詳細的「前一階職業」顯示術士；術士與盜賊的「進階路線」都會多一列咒術師（2026-12-21 起路線也列出熟練度條件裡有這個職業的職業）。

沒有把 `parentId` 改成清單：會動到公開 API、前端職業頁、平衡報告與後台，而且「複合線在兩邊的進階路線都出現」是畫面的決定，這份提案的前提是不需要畫面設計稿。

### 職業數值（暫定，Claude 擬的）

機制成品沒有咒術師的數字，下表是照同階現有職業擬的，全部可以在後台改，數值平衡等怪物重調後一起看。

| 欄位 | 值 | 怎麼來的 |
| --- | --- | --- |
| `tier`、`parentId` | 2、job-7 | 見上一節 |
| `mainStat` | Intelligence | 機制成品：術士＋盜賊、主能力智力＋敏捷，傷害照魔法傷害算 |
| `growth` | 力量 0–1、智力 3–4、敏捷 2–3、精神 1–2、HP 30–50、SP 8–13 | 四項中間值合計 8，和現有 8 個二階職業相同；HP、SP 取魔導師（25–45、12–18）與刺客（35–55、4–8）中間 |
| `damage` | 權重 智力 1.2、敏捷 0.4；物理加乘 0.5、魔法加乘 1；穩定度 70；普通攻擊 Magic | 直接傷害比魔導師（智力 1.6、精神 0.2）低，輸出靠持續傷害 |
| `combatWeights` | 命中、迴避、物理暴擊＝敏捷 1；魔法暴擊＝智力 1；物理暴擊抵抗＝力量 1；魔法暴擊抵抗、魔法抵抗、異常狀態抵抗＝精神 1；物理護甲＝敏捷 0.1；魔法護甲＝智力 0.15、精神 0.1 | 戰鬥值全用預設；護甲介於魔導師與刺客之間 |
| `criticalDamage` | 物理 150、魔法 140 | 術士 150／130、魔導師 150／150 之間；蝕骨的暴擊用魔法這一項 |
| `bonuses` | 智力 +10%、敏捷 +5% | 二階單一主屬是 +15%，這裡拆給兩個主屬 |
| `statRequirements` | 無 | 和其他二階相同 |
| `proficiencyLevelCosts` | 4000、6000、9000、13000、18000 | 和所有職業相同 |
| `proficiencyLevelBonuses` | 五級都是智力 +15（Flat） | 照劍士（力量 +15）的做法 |
| `masterySkillId` | skill-614 | — |

`frontend/src/game/jobTexts.ts` 加一筆 job-19：英文名 `Hexer`、描述「用毒與詛咒磨垮對手的咒術師。」（Claude 擬的、可改；照現有「一擊致命的刺客。」的格式，一句、以職業名結尾）。`jobTexts.test.ts` 的職業清單一起加。

### 新零件一：持續傷害的疊層（`layers`）

`{ "kind": "DamageOverTime", "scaling": [{ "basis": "MagicDamage", "ratio": 0.1 }], "rounds": 4, "layers": { "perApplication": 1, "maximum": 5 } }`，放在出手一筆的 `onHit` 裡。

- **只能放在 `onHit`**（Claude 的決定）：一級的效果清單裡的持續傷害是技能「持續中」的一部分，改它會動到所有舊技能；`onHit` 本來就是「這一筆第一下打中才生效」，正好是「打中才上毒」。一級最多一個帶 `layers` 的持續傷害。
- **施加**：每次那一筆第一下打中，擲一次 100 ×（1 − 對手的異常狀態抵抗率）。過了：這一招在那個對象身上的層數加 `perApplication`、不超過 `maximum`，剩餘回合重設成 `rounds`。沒過（被抵抗）：層數與剩餘回合都不變（使用者已定：「中毒被抵抗時不疊層、也不重新計算回合」；二階就能疊層是使用者 2026-12-16 定的：「1 可以疊」）。
- **結算**：之後 `rounds` 個回合的開頭各結算一次，量＝`scaling` 算出的一層 × 層數（先乘再四捨五入），**不乘抵抗率**，其餘照現有持續傷害：真實傷害、至少 1、套單次傷害上限、不屈撐得住。回合數到了，所有層一起消失。
- **不佔「持續中」**：帶 `layers` 的持續傷害不算進技能的持續回合，冷卻好了就能再放——這是施毒冷卻 1 能一直疊的前提。
- **層數是每招、每個對象各算**：主角的施毒與寵物的施毒各疊各的；怪物疊在主角身上的與疊在寵物身上的各有層數與回合數，不會搬（規格 pet-combat）。寵物倒下：牠身上的層與牠疊在怪物身上的層都立刻消失。
- **抵抗只算一次**（使用者 2026-12-21：「抵抗應該只有上毒的時候擲就好，跳傷害不用」；取代原本 Claude 定的「施加時擲一次、每一跳再乘 1 − 抵抗率」）：疊層的毒只在施加時擲抵抗，每一跳不打折。不疊層的持續傷害沒有施加的擲骰，照舊每一跳乘（1 − 抵抗率）——這是 Claude 的整理：使用者講的是上毒，別的職業與怪物現有的持續傷害不動。規格 combat-formulas、skill-effects、pet-combat 三處跟著改；1.3、1.4 已照舊規則做完，由任務 1.10 改過來。
- **要改兩條現有條文**（審查查到的矛盾）：「不佔持續中」和 skill-strikes「Triggered effects last their rounds」相反（那一條把 `onHit` 效果的回合數都算進技能的持續回合）；「怪物疊在主角與寵物身上的各算」和 pet-combat「The monster's effects on an opponent fall on its target of that round」的「落在一個對象身上時不會對另一個再發動」相反。兩條各做一份 MODIFIED：以主規格現在的全文為底，只加一句限疊層的例外與一個情境，其餘不動。
- **以下邊界都是 Claude 的決定、可改**，原則是選最簡單、和現有程式一致的做法：
  - **到期那一回合再施加**：最後一跳結算後，同一回合的倒數步驟就把層數清空；同一回合稍後施加成功，從 0 層起算（例：第 1 回合成功、第 3 回合被抵抗、第 5 回合成功 → 第 5 回合開頭是舊毒的最後一跳，第 6～9 回合是新的 1 層）。
  - **施加時的事件**：照現有 `onHit` 的做法（`WogBattle.RecordTriggered`：有落在對手身上的效果生效就記一筆 `triggered` 的技能事件、帶 `opponent`、沒有數值）。施加成功算「生效」，被抵抗算「沒生效」、單獨不記事件。畫面照 adventure-screen「Triggered skill events are shown as results only」，這種事件沒有數值所以不寫句子。
  - **擲骰順序**：接在 `SkillCaster.Trigger` 現有順序的後面——同一個 `onHit` 清單裡其他效果自己的 `chance` → 沉默 → 疊層的施加；不管前面擲出什麼都會擲。帶 `layers` 的持續傷害自己不能有 `chance`（載入拒絕），免得一次施加要擲兩次。
  - **同一級不能同時有疊層與不疊層的持續傷害**（載入拒絕）：不疊層的那個會讓技能停在持續中，疊層就疊不起來，這種組合沒有意義。
  - **`ResetCooldown`**：現有規則（skill-strikes：同一級另有 2 回合以上的效果就拒絕，`SkillPartRules.ResetCooldownProblem` 對 `onHit` 一律這樣擋）不為疊層開例外，照樣拒絕；這次沒有內容需要，也不用多改一條條文。
- 沒有做成新的效果種類「中毒」：異常狀態的種類表還沒確認，先不在內容檔留下之後可能要改名的種類。

### 新零件二：強化持續傷害（`DamageOverTimeBoost`）

`{ "kind": "DamageOverTimeBoost", "percent": 15, "rounds": 0 }`、`{ "kind": "DamageOverTimeBoost", "critical": true, "rounds": 0 }`；`percent` 與 `critical` 至少一個。只能放在常駐的一級。

- `percent`：持有者自己的技能造成的每一跳持續傷害（有沒有疊層都算）×（1 + 百分比合計 ÷ 100）；好幾招的百分比相加。
- `critical`：每一跳擲一次暴擊，機率與暴擊傷害照持有者「照魔法判定的一下」打那個對象的算法（魔法暴擊值對魔法暴擊抵抗、含上限與雙方技能的加減）。暴擊的那一跳記在技能事件的 `critical`。
- 計算順序：一層的量 × 層數 → × 強化 → 暴擊時 × 暴擊傷害 →（只有不疊層的）×（1 − 抵抗率）→ 四捨五入、至少 1 → 單次傷害上限。
- **不疊層的持續傷害保留原本的先捨入**（Claude 的決定、可改）：現有程式在 `SkillCaster.DamageOverTimeBySkill` 先把 `scaling` 的量四捨五入成整數，再到 `WogBattle` 乘抵抗率捨入一次。不疊層的照舊從那個整數開始乘強化與暴擊，沒有強化時結果和現在一字不差；疊層的才是「一層的量不捨入、乘完層數與強化才捨入一次」。例：一層 12.6、強化 15%——不疊層 13 × 1.15 → 15；疊層 1 層 12.6 × 1.15 → 14。
- **只有 `critical` 會讓一跳暴擊**（Claude 的決定、可改）：`RoundResolver` 給「一下攻擊」用的必定暴擊（出手調整的 `AlwaysCritical`、迴避後的必定暴擊 `GuaranteedCritical`）不套到持續傷害，每一跳一律照機率擲；也不會用掉那些必定暴擊。暴擊在結算那一跳時擲、每跳一次，沒有 `critical` 的持有者不擲（不耗亂數）。
- 持續傷害的暴擊不是「一下攻擊的暴擊」：不觸發斬殺、不算命中、不觸發任何命中或暴擊後的效果（機制成品技能互動頁的方向：間接傷害什麼都不觸發，蝕骨是寫在那一招上的例外）。
- 寵物的持續傷害不吃主角的強化，反過來也是（規格 pet-combat：各自的零件只管自己）。被沉默時照樣有效（它不是觸發型的效果，和常駐的無視護甲一樣）。
- 兩個功能做成一個種類（Claude 的決定）：都是「常駐、改自己的持續傷害」，後台一個表單、載入一套限制；和 `GuaranteedStrike` 帶兩個開關同一個做法。

### 新零件三：技能發動機率的增減（`SkillActivationChance`）

`{ "kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -50, "rounds": 5 }`。

- 能力增減多一個項目，只能用 `percent`。生效期間，那一方每一招技能的每個 `Chance` 條件＝原本的機率 ×（1 + 百分比 ÷ 100），夾在 0～100；照樣擲骰（耗用的亂數不變），擲出的數不超過這個機率才算過。同一招裡相加、不同招之間相乘（現有的疊加規則）。
- 怪物與武器技能的發動率就是 `Chance`，所以一起算。效果自己的 `chance`、暈眩與沉默的機率、常駐技能都不受影響。
- 自己與對手都可以當對象；落在對手身上時照現有規則分主角與寵物。
- 做成能力增減的一項、不做新的效果種類：對象、回合數、落在誰身上、說明文字、後台表單都沿用現有的。
- **自己身上的正值照通用規則被合奏放大**（Claude 的決定、可改）：它就是一個落在施放者身上的 `StatChange`，`BuffAmplify` 放大「持續中的輔助技能在自己身上正值的能力增減」時一起算，不另外排除（例：合奏 10%、自己發動機率 +20% → 算 +22%）。這次的內容沒有這種技能。
- **對手的發動機率不能放在常駐的一級**（Claude 的決定、可改；載入拒絕）：常駐等於整場把對手的技能壓掉一個比例，怪物的技能全靠發動率，先不開放；自己的可以常駐。

### 施毒：一筆出手，命中後疊毒

一筆出手（魔法傷害、70%、1 下、造成魔法傷害），`onHit` 是帶 `layers` 的持續傷害：`MagicDamage` × 0.1、4 回合；Lv 1～4 每次 1 層最多 5 層，Lv 5～9 每次 2 層最多 5 層，Lv 10 每次 2 層最多 10 層。照魔法判定的一下一定命中，所以每次發動都會擲施加。`Chance` 100、冷卻 1、SP 14～5。

「每層 10% 的自身魔法傷害」照現有 `scaling` 的算法：施放者開戰時魔法傷害的上限 × 0.1，不吃戰鬥中的增益（Claude 的決定：和現有持續傷害一致）。

### 虛弱印記：現有的對手能力增減，Lv 10 加發動機率

對手的 `PhysicalDamage`、`MagicDamage` 各降該級百分比、持續該級回合數；Lv 5 起加對手的 `HitRating` −30%；Lv 10 再加對手的 `SkillActivationChance` −50%。前三項是現有零件，實作時先用測試確認，不是的話回報，在這個變更裡補上。`Chance` 100。

### 厄運：現有的對手戰鬥值增減，Lv 5 加強化持續傷害

常駐、對手的 `StatusResistanceRating` 降該級百分比（降的是異常狀態抵抗「值」的百分比，和騎士的凜然降命中值同一種寫法；抵抗率跟著下降）；Lv 5 再加 `DamageOverTimeBoost` `percent` 15。實作時先用測試確認「常駐、對手、百分比的 `StatusResistanceRating`」現在就會讓暈眩、沉默、持續傷害與疊層的施加算到比較低的抵抗率；不是的話回報，在這個變更裡補上。

### 蝕骨：強化持續傷害的暴擊

一個效果：`DamageOverTimeBoost` `critical` true。帶到任何職業都有效，其他技能不疊層的持續傷害也會暴擊。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的厄運：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和劍士、騎士、刺客相同。三招都沒有前置技能。

### 戰鬥事件與戰報

技能事件多兩個欄位：`critical`（布林，預設 false）與 `layers`（整數或 null；帶 `layers` 的持續傷害結算時是當下的層數）。前端戰報在現有「`<技能>`持續作用，…受到 N 點傷害。」上加層數與暴擊（規格 adventure-screen 的表）；舞台照現有持續傷害的方式顯示數字，暴擊的那一跳用現有攻擊暴擊的數字樣式，不做新的動畫。暴擊那一句的條目種類跟同一方「攻擊暴擊」的句子一樣（`battleLog.ts` 現在玩家與寵物的暴擊是 `trigger`、怪物的是 `normal`；Claude 的決定、可改），沒暴擊的句子維持 `normal`。施加成功或被抵抗不另外寫一句（Claude 的決定：暈眩、沉默被抵抗現在也沒有句子；層數從每回合的結算看得到）。兩個欄位會改到 OpenAPI 與 `schema.ts`。

### 說明文字

新零件的句子寫在規格 skill-effects「Effect text describes the hexer parts」的表。句子以 `SkillSummary` 現有的寫法為準（例如持續傷害的「每回合造成 … 傷害」、對手能力增減的「對手命中 -15%」）；規格的例句若和現有格式不同，回報後改規格。技能的 `description`（一句情境文字，不寫操作說明）是 Claude 擬的、可改，照現有技能的寫法（例如 skill-731「屏住氣息等那一瞬的破綻，一刀刺進對手的要害。」）：

| 技能 | `description` |
| --- | --- |
| skill-801 施毒 | 把調好的毒隨著咒語送進對手體內，一次比一次更深。 |
| skill-802 虛弱印記 | 在對手身上烙下一道印記，力氣與魔力都從那裡一點一點流走。 |
| skill-803 厄運 | 咒術師走到哪裡，厄運就跟到哪裡，對手總是差那麼一點沒能撐住。 |
| skill-614 蝕骨 | 毒滲進骨頭裡，每一次發作都可能正中要害。 |

這四句與 job-19 的職業文字寫在規格 tier-two-hexer-skills「The job pages and the skill pages name the hexer」。

### 圖

- 技能圖示四張（skill-801、802、803、614），由 EBO-design 照一階與前三個二階職業圖示的畫風產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。
- 職業圖：`portraits/job-19-male`、`portraits/job-19-female`、`job-icons/job-19`、`job-scenes/job-19`、`job-backgrounds/job-19`（規格與匯入流程見 `docs/art/README.md`）。浮水印章沿用術士的，不用新圖。立繪照現有流程（Gemini、女性版另外設計服裝身形）。匯入立繪後照 `docs/art/README.md` 量 `figureBounds`、`feetOffsets`、`headCenters`、`detailPortraitLefts` 補進前端的對照表。
- 戰鬥圖（Q 版貼紙風、Gemini 動作圖→Codex 重畫的流程）只產出、收進素材庫，不接進遊戲。
- 圖到之前畫面顯示該類的佔位圖（立繪是職業圖示加「立繪待補」），不擋其他任務，**也不擋封存**（Claude 的決定、可改）：規格條文寫成「圖交付時照該類規格匯入；清單裡沒有的時候顯示佔位圖」，不要求清單一定要有這九張。佔位圖的行為在職業內容的任務裡用測試確認（不放在等圖的任務裡）；驗收時還沒到的圖，由主對話在 `.spectra/todos.json` 記一筆，圖的任務就算完成。

### 平衡報告與寫死職業數量的測試

- 寫死數量的測試不再寫數字（Claude 的決定、可改）：`OfficialJobStatsTests` 兩處與 `JsonGameContentTests.Load_ShippedContent_IsValid` 的 `Assert.Equal(12, …)` 改成「內容裡的每個職業都符合」加上「包含這些編號」的斷言，這樣咒術師與元素劍士誰先做都不用再改對方的數字。逐職業的對照（`OfficialJobs_HaveTheDamageSettingsOfTheTable` 的字典、`Only_these_jobs_teach_skills`、`CustomContent.NewSkillIds`、`jobTexts.test.ts` 的清單）各加 job-19 或 skill-801～803 一筆。這些都放在讓它們變紅的那一項任務裡一起改，不留到後面（每個 commit 都要全綠）。
- job-19 的 `masterySkillId` 指到 skill-614，所以 skill-614 和 job-19 放在同一項任務、同一個 commit；skill-801～803 與 `job-skills.json` 是下一項。
- 平衡報告重存基準。job-19 多一排；其他職業的列若有變，先確認是不是「所有職業的平均能力總和」變了造成的，回報變動的幅度。

### 主規格的列舉清單

主規格有幾條「列出全部、其餘都不是」的清單，新技能進內容時照規格寫的測試會紅（格鬥家那次的教訓）。2026-12-21 把主規格搜過一遍，這份會碰到兩條，各用一條 MODIFIED、以主規格全文為底只加自己的編號：

- skill-strikes「Attack skill levels can define a strike」的情境「Only the new skills have strikes」：清單加 skill-801（施毒每一級都有出手設定；802、803、614 沒有）。對應測試 `JsonGameContentTests.Only_the_new_skills_have_strikes`，在 2.4 一起改。
- battle-turn-flow「Existing skills carry a provisional role and cooldown」：例外清單加 skill-801～803 與 `tier-two-hexer-skills`。對應 `OfficialSkillTests.NewSkillIds` 與它上方的註解（和 `Tests/Support/CustomContent.cs` 的 `NewSkillIds` 是兩個地方），在 2.4 一起改。skill-614 是奧義，照前例不列，照暫定規則應該仍通過；沒通過就停下回報。

job-proficiency-levels 的通則「由兩個一階職業轉來的二階職業，在上一階之後再要求另一個 Lv 3」job-19 符合（術士、再盜賊），不用改。combat-formulas、character-stats 的職業表照元素劍士的做法不改。

### 和祈禱師、吟遊詩人、魔導師、格鬥家、元素劍士零件的關係

規格 skill-effects「The hexer parts beside the priest, bard, mage, fighter and elemental swordsman parts」逐點寫了。大多是現有定義的直接結果（一跳持續傷害對改扣 SP、傷害上限、不屈、救援都已經是「一份傷害」；不加格鬥家的層、不吃也不用掉下一擊、不觸發命中或暴擊後的效果）。下面是這次新定的（Claude 的決定、可改）：

- **淨化把疊層的毒整個解掉**：疊了幾層都算一個有害效果，解掉就是全部層數與剩餘回合一起消失，之後再中從 0 層起算。沒有做成「一次解幾層」：淨化的 `count` 是「幾個效果」，不另開一種算法。
- **延遲出手的毒在落下時才上**：`onHit` 本來就是「那一筆第一下打中」才生效；落下在回合開頭、持續傷害結算之後、倒數之前，所以第一跳在下一回合，而且剛好落在舊毒最後一跳那一回合時是「加在原本的層數上並重新計算回合」（層數只在倒數發現回合用完時才清）。
- **發動機率不能疊層**：格鬥家的 `stacking`（每次命中加一層的能力增減）不收 `SkillActivationChance`，載入拒絕。這次沒有內容需要，先不開放。
- **自己的發動機率加成會被合奏與安可放大**（原本只寫合奏）；`DamageOverTimeBoost` 是常駐效果，不被放大、不算一招增益、不算「有增益」。
- **下一擊的必定暴擊不套到持續傷害**（和原本定的「必定暴擊不套到持續傷害」同一條）。
- **發動機率只改 `Chance` 條件**：只有「SP 低於」這類條件的技能不受影響。

### 前五次審查留下的做法（實作時照做）

- **每條結算路徑都要有測試**：一下的結算有 `Attack`、`Land`（延遲出手）、`FollowUpCast`（追加出手）三條；疊層的施加在三條路徑各一條測試。持續傷害的結算對象有四種（主角打怪、寵物打怪、怪打主角、怪打寵物），疊層與強化各自確認四種都走到。
- **載入檢查寫在 `SkillPartRules`**，後台存草稿與預覽共用（預覽也要跑轉成 Domain 之前才看得到的檢查，元素劍士那次漏過）；拒絕例表每一列斷言自己那條規則的訊息片段，被更前面的規則先擋的列照實斷言那條訊息並回報。
- **JSON 明寫 `null` 要和沒寫分開**：`layers`、`critical` 寫成 `null` 要被拒絕（例表各有一列）。
- **數字的邊界與浮點**：有上限的欄位測上限與上限加一（`layers.maximum` 99／100、`DamageOverTimeBoost.percent` 1000／1001、`SkillActivationChance` −100／−101）；乘百分比後才四捨五入的地方先取到小數第 6 位（`CombatFormulas` 的做法），例表裡放一個剛好 .5 的值；傷害是 0 或負數時不可算出負的結果。
- **後台表單要認得新欄位才能放內容**（任務 2.2 已排在內容之前）；表單只在後端會接受的地方提供新欄位（`layers` 只在出手的 `onHit`、`DamageOverTimeBoost` 只在常駐的一級、對手的 `SkillActivationChance` 不在常駐的一級、`SkillActivationChance` 只給百分比）。後台在 StrictMode 下實際打開正式的 skill-801 確認欄位有值、原樣存檔草稿與正式檔相同。
- **規格例子做不出來就停下回報**，不改成別的情況來測。
- **每個效果各自的狀態要有分得出來的測試**：層數是每招、每個對象各算——兩招疊層的毒在同一個對象身上、同一招在主角與寵物身上，都要有「改成共用就會紅」的測試。
- **沒有新零件的戰鬥，耗用的亂數不變**：沒有 `critical` 的持有者不擲暴擊、沒有疊層就不擲施加、沒有 `SkillActivationChance` 時 `Chance` 的擲骰照舊。

### 後台紀錄要排在正式內容之前

後台讀內容是整檔轉換：`ContentCodec` 設了 `UnmappedMemberHandling.Disallow`、`SkillRecord` 的效果是固定的 `JsonDerivedType` 清單、列舉不收未知的值。所以 `skills.json` 一出現紀錄不認得的種類或鍵（`layers`、`DamageOverTimeBoost`、`critical`、`SkillActivationChance`），整份技能就讀不進後台：`SkillCodecTests.SkillCodec_RoundTripsContentFiles` 與所有用正式內容的 Admin 測試會紅；存職業時後台也會讀全部技能，所以連職業頁都存不了。

因此後台紀錄的後端部分（`SkillRecord`、`SkillEffectRecordConversion`、codec、admin 的 OpenAPI 與 `schema.ts` 重產，admin 前端只補到 `pnpm check` 通過的最小標籤）獨立成任務 2.2，排在第一個用到新零件的正式內容（任務 2.3 的 skill-614）之前；表單欄位與預覽（任務 3.2）不影響載入，留在後面。

### 實作順序：元素劍士先於咒術師

元素劍士已在 2026-12-21 封存。它已經把寫死職業數量的斷言改成不寫數量、把 `Load_OfficialJobsCarryProficiencyRequirements` 改成對照表，並改了主規格：job-proficiency-levels 改成通則「由兩個一階職業轉來的二階職業在上一階之後再要求另一個 Lv 3」、job-mastery-rewards 改成 every job。這份因此：

- 測試與清單一律**以當時的檔案為底，各對照表加 job-19（或 skill-801～803）一筆**；只有動工時發現還沒改過（還寫著數字）才自己改成不寫數量。上一節「寫死數量的測試不再寫數字」是那個退路的做法。
- 不改 job-proficiency-levels 與 job-mastery-rewards；job-19（上一階術士 Lv 3、另一個一階職業盜賊 Lv 3）要符合那條通則，任務 2.3 確認。
- 三條 MODIFIED 主對話已在 2026-12-21 重併過（見 Context）；任務 1.1 只剩動工前的確認。

### 硬規則

- 內容檔：只改 `backend/content/*.json`，用完整名稱；新欄位 `layers`（`perApplication`、`maximum`）、`critical`，新種類 `DamageOverTimeBoost`，能力增減的新項目 `SkillActivationChance`。測試內容放 `EndlessBattle.Tests/TestContent/`。
- 資料表、scaffold 產生檔：不涉及。存檔的 `job_id` 是內容編號的字串，新職業不需要 migration；動工時確認，若發現有需要，不得用 `DROP TABLE`／`TRUNCATE`，先回報。
- `schema.ts`：兩份都由 `pnpm generate:api` 重新產生，不手改。
- admin 路由：不新增路由；職業與技能紀錄的讀寫沿用現有 endpoint，檢查寫在 Application／Domain。
- 遊戲規則只寫在 Domain；錯誤只回代碼。不取代 docs/superpowers 的舊裁定。

## Implementation Contract

**行為**

- 規格 tier-two-hexer-skills 的表是內容的依據：職業紀錄的每個欄位，四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-effects 新增的條文與 combat-formulas、skill-strikes、pet-combat 修改的條文是三個新零件的依據；每個情境與例子都要有測試。
- 規格 skill-strikes「Attack skill levels can define a strike」與 battle-turn-flow 各修改一條，只是在列舉清單加上這次的技能編號，沒有新行為。
- 動工的第一步是確認編號與基準（任務 1.1），接著是結構性的重構（任務 1.2）：把「一招落在某個對象身上的持續傷害還剩幾回合」從「技能持續幾回合」裡分出來存，行為不變、前後測試全綠、單獨一個結構性 commit；之後的疊層才加在上面。
- 新零件對怪物與寵物同樣成立；這次不在怪物內容裡使用。
- 載入檢查照 skill-effects「The hexer parts are refused where they are not supported」的表；錯誤是 `GameContentException`，訊息點名技能與等級；後台存草稿共用同一套檢查。
- 沒有帶新零件的戰鬥，事件與耗用的亂數和這次變更之前相同。
- 技能說明文字照 skill-effects「Effect text describes the hexer parts」的表。
- 後台：技能紀錄與表單可以讀寫三個新零件；職業頁可以讀寫 job-19（兩筆熟練度條件）。
- 戰報：照 adventure-screen 新增的表。

**介面**

- 內容欄位：`DamageOverTime` 的 `layers: { perApplication, maximum }`；效果種類 `DamageOverTimeBoost`（`percent`、`critical`）；`StatChange` 的 `stat` 值 `SkillActivationChance`。
- 戰鬥事件：技能事件多 `critical`（布林）與 `layers`（整數或 null），其餘形狀不變。OpenAPI 與兩份 `schema.ts` 重新產生。
- 職業：`jobs.json` 多一筆 job-19，欄位和其他職業相同；`job-skills.json` 多三筆。

**失敗時**

- 內容不合規則：載入丟 `GameContentException`；後台存草稿回 400 與載入的訊息，草稿不變。
- 轉職條件沒達成：`POST /api/jobs/change` 回 400，`reasons` 照內容順序列 `PROFICIENCY_LEVEL_TOO_LOW:job-7`、`PROFICIENCY_LEVEL_TOO_LOW:job-8`（現有行為）。
- 圖還沒匯入：畫面顯示佔位圖，不算錯誤，也不擋封存。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 平衡報告重存基準，回報 job-19 在各地點的四個數字與其他職業的變動。
- 實機：術士與盜賊熟練度都是 Lv 3 的測試角色轉成咒術師，學三招並裝上，打一段冒險——施毒每 2 回合放一次、戰報的層數會往上疊、虛弱印記會發動、說明文字與表一致、沒有讀取失敗或頁面錯誤；只有一個前置職業達標的角色看得到咒術師但轉不了、條件各自打勾或打叉；後台打開 skill-801 能看到並修改 `layers`、打開 job-19 能看到兩筆熟練度條件。蝕骨要練滿才有，實機看不到就註明由戰鬥測試覆蓋。

**範圍內**：job-19 的職業紀錄與技能關聯、四招的內容、三個新零件（Domain、載入、說明文字、後台）、技能事件的兩個欄位與戰報、寫死職業數量或清單的測試（Context 列的七處）、平衡報告基準、已交付的圖的匯入、`jobTexts.ts` 的一筆文字與 `jobTexts.test.ts`。
**範圍外**：其他職業與它們的數值、`parentId` 的形狀與職業頁版面、異常狀態的種類與特性、暈眩與沉默的規則、職業特性與同線加成、舊技能內容、存檔、戰鬥動畫、怪物內容、戰鬥圖接進遊戲。

## Risks / Trade-offs

- **數字都沒有模擬過** → 職業紀錄是照同階擬的、技能是示意值；平衡報告出來後回報，數值等怪物重調時一起看。
- **施毒 Lv 10 疊滿 10 層是每回合 100% 魔法傷害的真實傷害**，不過護甲，再加蝕骨的暴擊與厄運的 15% → 這是這條線的設計（打血厚的怪最划算），但對高護甲的怪可能遠超其他職業；平衡報告出來後回報。
- **抵抗看的是施放者的精神**：咒術師的主能力是智力與敏捷，精神成長只有 1–2，照現行公式她的異常狀態比樂手線容易被抵抗；施加時還要擲一次抵抗（每一跳已不打折，2026-12-21）→ 厄運降對手的抵抗值是補償，夠不夠等平衡報告。
- **怪物帶疊層的毒會很痛**：真實傷害、能一直疊 → 這次不放進怪物內容。
- **蝕骨可以帶到任何職業**：帶舊的持續傷害技能或武器技能的職業也受益 → 奧義原本的設計，這次不處理。
- **技能發動機率減半對怪物的影響很大**：怪物的技能全靠發動率 → 只有 Lv 10 才有、持續 5 回合、冷卻 7。
- **`parentId` 只有一個**：印章與「前一階職業」只跟術士那一線；進階路線兩邊都會列（已由 job-routes-from-requirements 解決）。
- **新增職業讓平衡報告其他職業的列跟著變**（平均能力總和）→ 重存基準時回報幅度，不當成回歸。
- **同名的施毒** → 已不存在：舊的 skill-434 在這次移除（2026-12-21）。
- **和元素劍士提案重複的工作**（寫死職業數量的測試、基準、`jobTexts.ts`、職業圖的任務）→ 這一份的規格與測試不寫職業數量，誰先做都成立；後做的那一份在逐職業的清單各加自己的一筆、基準再存一次。兩份都不改主規格的職業對照表，封存時不會互相蓋掉。元素劍士提案裡還寫著數量的句子列在「給主對話」。
- **這次 MODIFIED 的三條現有條文會和別的變更排隊**：combat-formulas「Spirit resists stun, silence and damage over time」、skill-strikes「Triggered effects last their rounds」、pet-combat「The monster's effects on an opponent fall on its target of that round」都是以 2026-12-15 的主規格全文為底。目前其他待做的變更沒有改這三條；tier-two-tamer（六條）與 tier-two-bard（一條）改的是 pet-combat 的**其他**條文，不會互相蓋掉。但只要有別的變更先封存並動到這三條之一，後封存的那一份要先把自己的 MODIFIED 重新以當時的主規格為底（只留自己加的那一句與情境），否則會把對方的改動蓋回去。
- **立繪、圖示還是佔位圖**的期間，咒術師在職業列表與角色頁顯示佔位。

## Open Questions

第 1 題使用者已決定；其餘需要使用者決定，這份提案先照括號裡的做法寫，改了要回來調整規格。

1. **二階就給「疊層並重新計算回合」嗎？——已決定：給。** 使用者 2026-12-16：「1 可以疊」（回答主對話問的「咒術師的毒二階就能疊層嗎」）。二階的施毒照技能資料疊層並重新計算回合，新零件一照這份提案做。
   - 當初的疑問是機制成品裡兩處說法相反：`.design-work/work/mechanics/pages.py` 第 1387 行標記已定的「持續傷害『疊層並刷新時間』留給咒術師線的三階以後，二階先不給，免得後面幾階沒有空間。」，和 `skilldata.py` 第 230～232 行施毒（二階）寫的疊層並重新計算回合、`interactions.py` 第 166、172 行。
   - 這個決定推翻 `pages.py` 那一條；成品要跟著更新（見「給主對話」）。
2. **（已定，2026-12-21 使用者：只在上毒時擲，每一跳不打折）抵抗算一次還是兩次？**（原提問：施加時擲一次，每一跳再乘 1 − 抵抗率。另一個做法是疊層的毒只在施加時擲，每一跳不再打折，但要改規格 pet-combat 與 combat-formulas 的持續傷害條文。）
3. **中毒要不要是有名字的異常狀態？** 技能互動頁的「中毒／疫病／灼燒／流血」與各自的特性都是示意。（這次不取名，只做通用的疊層。）
4. **咒術師的 `parentId`**（術士：印章與「前一階職業」跟術士）。進階路線兩邊都列，使用者 2026-12-21 已決定並做完（job-routes-from-requirements）。
5. **職業數值表**整張是暫定值，尤其是補正拆成智力 +10%、敏捷 +5% 與熟練度獎勵用智力 +15。
6. **層數寫在戰報裡**（「施毒持續作用（3 層），…」）；舞台上不另外顯示層數。
7. **虛弱印記 Lv 10 的「發動機率減半」算不算怪物的技能發動率**（算：怪物的發動率就是 `Chance`）。
8. **厄運的「異常狀態抵抗 −30%」降的是抵抗值，不是抵抗率。** 這份提案照現有零件做：對手的異常狀態抵抗「值」× 0.7，抵抗率照公式重算。例：抵抗值 1000 的怪物對上精神 1000 的咒術師，原本抵抗率 1000 ÷ 2000 × 60% ＝ 30%；厄運 Lv 5 之後是 700 ÷ 1700 × 60% ＝ 24.7%，只少 5.3 個百分點，不是從 30% 變成 0%（直接減 30 個百分點）也不是變成 21%（抵抗率 × 0.7）。玩家讀「降低 30%」可能以為是後兩種；要改成直接降抵抗率的話是新零件，請使用者定。（照抵抗值做，和騎士的凜然降命中值同一種。）
9. **這次由 Claude 定的邊界**（都標在 Decisions 裡，可改）：到期那一回合再施加從 0 層起算、施加成功記一筆沒有數值的觸發事件而被抵抗不記、施加在同一清單其他效果之後擲、疊層的持續傷害不能有自己的 `chance`、同一級不能同時有疊層與不疊層、`ResetCooldown` 不為疊層開例外、不疊層的持續傷害吃強化時保留先捨入、必定暴擊不套到持續傷害、自己的發動機率加成會被合奏放大、對手的發動機率不能常駐、暴擊那一句用暴擊的條目種類、圖沒到不擋封存、測試不寫職業數量；2026-12-21 重併時加的：淨化把疊層的毒整個解掉、延遲出手的毒在落下時才上（落在最後一跳那一回合時加在原本的層數上）、發動機率不能用格鬥家的疊層、自己的發動機率加成也被安可放大、`DamageOverTimeBoost` 的百分比上限 1000。

## 給主對話

封存前後要主對話處理、這份提案的任務做不到的事：

1. **機制成品要回頭更新**（「EBO 遊戲機制」成品，來源 `.design-work/work/mechanics/`）：使用者 2026-12-16 已定二階的毒可以疊（Open Questions 第 1 題），`pages.py` 第 1387 行「疊層並刷新時間留給咒術師線的三階以後，二階先不給」那一條要改掉或刪掉，施毒的資料留著；這次由 Claude 定的邊界（上面第 9 題）與厄運降的是抵抗值（第 8 題）定案後，補進技能互動頁（`interactions.py`）；咒術師的職業數值表是這次擬的，成品沒有。
2. **記進 `.spectra/todos.json` 的待辦**：
   - 同名的施毒：已不存在，舊的 skill-434 在這次移除、monster-470 改用 skill-801（2026-12-21）。
   - 驗收時還沒到的圖（九張內容圖與戰鬥圖），逐張列。
3. **（已過時，元素劍士已封存、各點都已處理）元素劍士提案（tier-two-elemental-swordsman）要對齊的句子**：
   - `specs/tier-two-elemental-swordsman/spec.md` 第 26 行附近「it has thirteen or more jobs」——還是寫了數量，建議和這份一樣改成「其他職業的值不變」。
   - `design.md` 第 221 行附近「數量從 13 變 14」——假設咒術師先做；測試建議和這份一樣改成不寫數量。
   - 規格「The four elemental swordsman skills have icons」與「元素劍士 has job images」寫的是「The content manifest SHALL have …」，情境是匯入後 `pnpm cli missing` 不再列出——圖沒到就驗不過、封存會卡住；這份改成「交付時匯入、沒到顯示佔位圖」。兩份要用同一種寫法。
   - 它的任務若把佔位圖的測試放在等圖的任務裡，也要移出來。
   - 兩份都會改 `jobTexts.test.ts` 的職業清單、`Only_these_jobs_teach_skills`、`CustomContent.NewSkillIds`、`OfficialJobs_HaveTheDamageSettingsOfTheTable` 的字典：後做的那一份以當時的檔案為底各加自己的一筆。
