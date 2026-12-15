## Context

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

- 寫死 12 個職業的測試：`OfficialJobStatsTests` 的 `CombatWeights_CriticalValuesUseTheNewDefaults`、`Load_OfficialJobsCarryMasterySkills`（都是 `Assert.Equal(12, …)`），`TierOneJobSkillsTests.Only_these_jobs_teach_skills`（列出有教技能的職業）。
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
- 不改 `parentId` 的形狀、不改職業頁的版面；盜賊的「進階路線」不會列出咒術師（見 Open Questions）。
- 不把騎士改成戰士＋樂手兩個前置。
- 其他職業、舊的施毒（skill-434）與其他舊技能不動；不清存檔、沒有資料表變更、不需要 migration。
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

新的施毒（skill-801）和舊的施毒（skill-434）同名、是兩招不同的技能：舊的不改名、不刪，留在內容裡給怪物用，學過的角色照樣看得到、能用。這是騎士的反擊（skill-722 與 skill-153）與一階的連擊、急影、祝福之曲的做法。學過舊施毒的角色在技能頁會看到兩招同名的技能，等舊技能整理時一起處理。

### 職業紀錄：兩個前置職業、parentId 用術士

`proficiencyRequirements` 寫兩筆：job-7 Lv 3、job-8 Lv 3（使用者已定的方向：上一階熟練度 Lv 3、條件可以要求多個職業）。現有程式與規格已經支援，不改程式，只補正式內容的測試（轉職成功、缺哪一個回哪個代碼）。

`parentId` 只能填一個，填術士 job-7（Claude 的決定）：咒術師的主能力是智力、普通攻擊是魔法，形狀接近術士線；填盜賊的話平衡報告的起始 HP／SP 會用盜賊的 300／70。結果是：浮水印章用術士的、術士的「進階路線」會多一列咒術師、盜賊的「進階路線」不會列。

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

`frontend/src/game/jobTexts.ts` 加一筆 job-19：英文名 `Hexer`、一句描述（照其他職業的語氣，例如「以毒與詛咒把對手慢慢磨垮的咒術師。」）。

### 新零件一：持續傷害的疊層（`layers`）

`{ "kind": "DamageOverTime", "scaling": [{ "basis": "MagicDamage", "ratio": 0.1 }], "rounds": 4, "layers": { "perApplication": 1, "maximum": 5 } }`，放在出手一筆的 `onHit` 裡。

- **只能放在 `onHit`**（Claude 的決定）：一級的效果清單裡的持續傷害是技能「持續中」的一部分，改它會動到所有舊技能；`onHit` 本來就是「這一筆第一下打中才生效」，正好是「打中才上毒」。一級最多一個帶 `layers` 的持續傷害。
- **施加**：每次那一筆第一下打中，擲一次 100 ×（1 − 對手的異常狀態抵抗率）。過了：這一招在那個對象身上的層數加 `perApplication`、不超過 `maximum`，剩餘回合重設成 `rounds`。沒過（被抵抗）：層數與剩餘回合都不變（使用者已定：「中毒被抵抗時不疊層、也不重新計算回合」）。
- **結算**：之後 `rounds` 個回合的開頭各結算一次，量＝`scaling` 算出的一層 × 層數（先乘再四捨五入），其餘照現有持續傷害：真實傷害、乘（1 − 抵抗率）、至少 1、套單次傷害上限、不屈撐得住。回合數到了，所有層一起消失。
- **不佔「持續中」**：帶 `layers` 的持續傷害不算進技能的持續回合，冷卻好了就能再放——這是施毒冷卻 1 能一直疊的前提。
- **層數是每招、每個對象各算**：主角的施毒與寵物的施毒各疊各的；怪物疊在主角身上的與疊在寵物身上的各有層數與回合數，不會搬（規格 pet-combat）。寵物倒下：牠身上的層與牠疊在怪物身上的層都立刻消失。
- **抵抗算兩次**（Claude 的決定，見 Open Questions）：施加時擲一次，每一跳照舊再乘（1 − 抵抗率）。不為疊層另開「每跳不吃抵抗」的例外，現有持續傷害與規格 pet-combat 的條文都不用改；規格 combat-formulas「持續傷害一定生效」那一句改成排除帶 `layers` 的。
- 沒有做成新的效果種類「中毒」：異常狀態的種類表還沒確認，先不在內容檔留下之後可能要改名的種類。

### 新零件二：強化持續傷害（`DamageOverTimeBoost`）

`{ "kind": "DamageOverTimeBoost", "percent": 15, "rounds": 0 }`、`{ "kind": "DamageOverTimeBoost", "critical": true, "rounds": 0 }`；`percent` 與 `critical` 至少一個。只能放在常駐的一級。

- `percent`：持有者自己的技能造成的每一跳持續傷害（有沒有疊層都算）×（1 + 百分比合計 ÷ 100）；好幾招的百分比相加。
- `critical`：每一跳擲一次暴擊，機率與暴擊傷害照持有者「照魔法判定的一下」打那個對象的算法（魔法暴擊值對魔法暴擊抵抗、含上限與雙方技能的加減）。暴擊的那一跳記在技能事件的 `critical`。
- 計算順序：一層的量 × 層數 → × 強化 → 暴擊時 × 暴擊傷害 → ×（1 − 抵抗率）→ 四捨五入、至少 1 → 單次傷害上限。
- 持續傷害的暴擊不是「一下攻擊的暴擊」：不觸發斬殺、不算命中、不觸發任何命中或暴擊後的效果（機制成品技能互動頁的方向：間接傷害什麼都不觸發，蝕骨是寫在那一招上的例外）。
- 寵物的持續傷害不吃主角的強化，反過來也是（規格 pet-combat：各自的零件只管自己）。被沉默時照樣有效（它不是觸發型的效果，和常駐的無視護甲一樣）。
- 兩個功能做成一個種類（Claude 的決定）：都是「常駐、改自己的持續傷害」，後台一個表單、載入一套限制；和 `GuaranteedStrike` 帶兩個開關同一個做法。

### 新零件三：技能發動機率的增減（`SkillActivationChance`）

`{ "kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -50, "rounds": 5 }`。

- 能力增減多一個項目，只能用 `percent`。生效期間，那一方每一招技能的每個 `Chance` 條件＝原本的機率 ×（1 + 百分比 ÷ 100），夾在 0～100；照樣擲骰（耗用的亂數不變），擲出的數不超過這個機率才算過。同一招裡相加、不同招之間相乘（現有的疊加規則）。
- 怪物與武器技能的發動率就是 `Chance`，所以一起算。效果自己的 `chance`、暈眩與沉默的機率、常駐技能都不受影響。
- 自己與對手都可以當對象；落在對手身上時照現有規則分主角與寵物。
- 做成能力增減的一項、不做新的效果種類：對象、回合數、落在誰身上、說明文字、後台表單都沿用現有的。

### 施毒：一筆出手，命中後疊毒

一筆出手（魔法傷害、70%、1 下、造成魔法傷害），`onHit` 是帶 `layers` 的持續傷害：`MagicDamage` × 0.1、4 回合；Lv 1～4 每次 1 層最多 5 層，Lv 5～9 每次 2 層最多 5 層，Lv 10 每次 2 層最多 10 層。照魔法判定的一下一定命中，所以每次發動都會擲施加。`Chance` 100、冷卻 1、SP 14～5。

「每層 10% 的自身魔法傷害」照現有 `scaling` 的算法：施放者開戰時魔法傷害的上限 × 0.1，不吃戰鬥中的增益（Claude 的決定：和現有持續傷害一致）。

### 虛弱印記：現有的對手能力增減，Lv 10 加發動機率

對手的 `PhysicalDamage`、`MagicDamage` 各降該級百分比、持續該級回合數；Lv 5 起加對手的 `HitRating` −30%；Lv 10 再加對手的 `SkillActivationChance` −50%。前三項是現有零件，實作時先用測試確認，不是的話回報，在這個變更裡補上。`Chance` 100。

### 厄運：現有的對手戰鬥值增減，Lv 5 加強化持續傷害

常駐、對手的 `StatusResistanceRating` 降該級百分比（降的是異常狀態抵抗「值」的百分比，和騎士的凜然降命中值同一種寫法；抵抗率跟著下降）；Lv 5 再加 `DamageOverTimeBoost` `percent` 15。實作時先用測試確認「常駐、對手、百分比的 `StatusResistanceRating`」現在就會讓暈眩、沉默、持續傷害與疊層的施加算到比較低的抵抗率；不是的話回報，在這個變更裡補上。

### 蝕骨：強化持續傷害的暴擊

一個效果：`DamageOverTimeBoost` `critical` true。帶到任何職業都有效，舊的施毒（skill-434）這類不疊層的持續傷害也會暴擊。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的厄運：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和劍士、騎士、刺客相同。三招都沒有前置技能。

### 戰鬥事件與戰報

技能事件多兩個欄位：`critical`（布林，預設 false）與 `layers`（整數或 null；帶 `layers` 的持續傷害結算時是當下的層數）。前端戰報在現有「`<技能>`持續作用，…受到 N 點傷害。」上加層數與暴擊（規格 adventure-screen 的表）；舞台照現有持續傷害的方式顯示數字，暴擊的那一跳用現有攻擊暴擊的數字樣式，不做新的動畫。施加成功或被抵抗不另外寫一句（Claude 的決定：暈眩、沉默被抵抗現在也沒有句子；層數從每回合的結算看得到）。兩個欄位會改到 OpenAPI 與 `schema.ts`。

### 說明文字

新零件的句子寫在規格 skill-effects「Effect text describes the hexer parts」的表。句子以 `SkillSummary` 現有的寫法為準（例如持續傷害的「每回合造成 … 傷害」、對手能力增減的「對手命中 -15%」）；規格的例句若和現有格式不同，回報後改規格。技能的 `description`（一句情境文字）照機制成品咒術師頁的語氣寫，不寫操作說明。

### 圖

- 技能圖示四張（skill-801、802、803、614），由 EBO-design 照一階與前三個二階職業圖示的畫風產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。
- 職業圖：`portraits/job-19-male`、`portraits/job-19-female`、`job-icons/job-19`、`job-scenes/job-19`、`job-backgrounds/job-19`（規格與匯入流程見 `docs/art/README.md`）。浮水印章沿用術士的，不用新圖。立繪照現有流程（Gemini、女性版另外設計服裝身形）。匯入立繪後照 `docs/art/README.md` 量 `figureBounds`、`feetOffsets`、`headCenters`、`detailPortraitLefts` 補進前端的對照表。
- 戰鬥圖（Q 版貼紙風、Gemini 動作圖→Codex 重畫的流程）只產出、收進素材庫，不接進遊戲。
- 圖到之前畫面顯示該類的佔位圖（立繪是職業圖示加「立繪待補」），不擋其他任務。

### 平衡報告與寫死職業數量的測試

- 寫死 12 的三個測試改成包含 job-19（數量 13、清單多一個）。元素劍士之後再加一個。
- 平衡報告重存基準。job-19 多一排；其他職業的列若有變，先確認是不是「所有職業的平均能力總和」變了造成的，回報變動的幅度。

### 硬規則

- 內容檔：只改 `backend/content/*.json`，用完整名稱；新欄位 `layers`（`perApplication`、`maximum`）、`critical`，新種類 `DamageOverTimeBoost`，能力增減的新項目 `SkillActivationChance`。測試內容放 `EndlessBattle.Tests/TestContent/`。
- 資料表、scaffold 產生檔：不涉及。存檔的 `job_id` 是內容編號的字串，新職業不需要 migration；動工時確認，若發現有需要，不得用 `DROP TABLE`／`TRUNCATE`，先回報。
- `schema.ts`：兩份都由 `pnpm generate:api` 重新產生，不手改。
- admin 路由：不新增路由；職業與技能紀錄的讀寫沿用現有 endpoint，檢查寫在 Application／Domain。
- 遊戲規則只寫在 Domain；錯誤只回代碼。不取代 docs/superpowers 的舊裁定。

## Implementation Contract

**行為**

- 規格 tier-two-hexer-skills 的表是內容的依據：職業紀錄的每個欄位，四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-effects 新增的條文與 combat-formulas 修改的條文是三個新零件的依據；每個情境與例子都要有測試。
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
- 圖還沒匯入：畫面顯示佔位圖，不算錯誤。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 平衡報告重存基準，回報 job-19 在各地點的四個數字與其他職業的變動。
- 實機：術士與盜賊熟練度都是 Lv 3 的測試角色轉成咒術師，學三招並裝上，打一段冒險——施毒每 2 回合放一次、戰報的層數會往上疊、虛弱印記會發動、說明文字與表一致、沒有讀取失敗或頁面錯誤；只有一個前置職業達標的角色看得到咒術師但轉不了、條件各自打勾或打叉；後台打開 skill-801 能看到並修改 `layers`、打開 job-19 能看到兩筆熟練度條件。蝕骨要練滿才有，實機看不到就註明由戰鬥測試覆蓋。

**範圍內**：job-19 的職業紀錄與技能關聯、四招的內容、三個新零件（Domain、載入、說明文字、後台）、技能事件的兩個欄位與戰報、寫死職業數量的測試、平衡報告基準、圖的匯入、`jobTexts.ts` 的一筆文字。
**範圍外**：其他職業與它們的數值、`parentId` 的形狀與職業頁版面、異常狀態的種類與特性、暈眩與沉默的規則、職業特性與同線加成、舊技能內容、存檔、戰鬥動畫、怪物內容、戰鬥圖接進遊戲。

## Risks / Trade-offs

- **數字都沒有模擬過** → 職業紀錄是照同階擬的、技能是示意值；平衡報告出來後回報，數值等怪物重調時一起看。
- **施毒 Lv 10 疊滿 10 層是每回合 100% 魔法傷害的真實傷害**，不過護甲，再加蝕骨的暴擊與厄運的 15% → 這是這條線的設計（打血厚的怪最划算），但對高護甲的怪可能遠超其他職業；平衡報告出來後回報。
- **抵抗看的是施放者的精神**：咒術師的主能力是智力與敏捷，精神成長只有 1–2，照現行公式她的異常狀態比樂手線容易被抵抗；再加上施加與每一跳各算一次抵抗 → 厄運降對手的抵抗值是補償，夠不夠等平衡報告。
- **怪物帶疊層的毒會很痛**：真實傷害、能一直疊 → 這次不放進怪物內容。
- **蝕骨可以帶到任何職業**：帶舊的持續傷害技能或武器技能的職業也受益 → 奧義原本的設計，這次不處理。
- **技能發動機率減半對怪物的影響很大**：怪物的技能全靠發動率 → 只有 Lv 10 才有、持續 5 回合、冷卻 7。
- **`parentId` 只有一個**：盜賊看不到自己能走到咒術師 → 轉職條件那一欄看得到兩個職業；要不要兩邊都列留給使用者決定。
- **新增職業讓平衡報告其他職業的列跟著變**（平均能力總和）→ 重存基準時回報幅度，不當成回歸。
- **同名的施毒** → 只有學過舊施毒的角色會同時看到兩招；等舊技能整理時處理。
- **和元素劍士提案重複的工作**（寫死職業數量的測試、基準、`jobTexts.ts`、職業圖的任務）→ 後做的那一份把數字再加一、基準再存一次；兩份都不改主規格的職業對照表，封存時不會互相蓋掉。
- **立繪、圖示還是佔位圖**的期間，咒術師在職業列表與角色頁顯示佔位。

## Open Questions

需要使用者決定；這份提案先照括號裡的做法寫，改了要回來調整規格。

1. **二階就給「疊層並重新計算回合」嗎？** 機制成品職業與技能頁的奧義段落有一條已定：「持續傷害『疊層並刷新時間』留給咒術師線的三階以後，二階先不給」，但同一份成品的施毒（二階）寫的就是疊層並重新計算回合。（照任務說明與技能表：二階的施毒就疊。）
2. **抵抗算一次還是兩次？**（施加時擲一次，每一跳再乘 1 − 抵抗率。另一個做法是疊層的毒只在施加時擲，每一跳不再打折，但要改規格 pet-combat 與 combat-formulas 的持續傷害條文。）
3. **中毒要不要是有名字的異常狀態？** 技能互動頁的「中毒／疫病／灼燒／流血」與各自的特性都是示意。（這次不取名，只做通用的疊層。）
4. **咒術師的 `parentId`**（術士；盜賊的進階路線不列咒術師）。要兩邊都列的話是職業頁的規格變更，元素劍士也會遇到，建議另開一個變更一起做。
5. **職業數值表**整張是暫定值，尤其是補正拆成智力 +10%、敏捷 +5% 與熟練度獎勵用智力 +15。
6. **層數寫在戰報裡**（「施毒持續作用（3 層），…」）；舞台上不另外顯示層數。
7. **虛弱印記 Lv 10 的「發動機率減半」算不算怪物的技能發動率**（算：怪物的發動率就是 `Chance`）。
