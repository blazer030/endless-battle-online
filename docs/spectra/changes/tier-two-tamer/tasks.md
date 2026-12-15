<!--
每個任務照 TDD 做：一次一個失敗測試、寫剛好讓它通過的程式、綠了才重構；結構性變更（抽方法、搬移、改名）與行為性變更分開 commit。
每個任務結束時 `dotnet build`（警告視為錯誤）通過、全部測試綠。規則只寫在 Domain；內容檔用完整名稱；`backend/openapi` 與 `schema.ts` 只用產生的。
-->

## 1. 新零件

- [ ] 1.1 對象是寵物的能力增減：帶著寵物的主角持有 `target: "Pet"` 的 `StatChange`（物理傷害、魔法傷害、護甲、八個戰鬥值）時，寵物在場的數值照「寵物自己的 → 主角的 → 怪物的」順序套用，不被 `BuffAmplify` 放大；主角的效果除此之外仍碰不到寵物。依據 design「新零件一：能力增減的對象多一個寵物，以及登場率」、規格 skill-effects「Stat changes on the caster's pet」與 pet-combat「Effects stay with the combatant they belong to」的例子表。驗證：新的 `PetStatChangeTests`（每個例子一個測試）通過，`dotnet test` 全綠。
- [ ] 1.2 登場率的點數 [after: 1.1]：`EntryRate` 把點數加在基本項、乘強度係數之前；`BattlePet` 分開帶基本點數與強度係數，沒有點數時登場率與現在相同。依據 design「新零件一」、規格 pet-combat「The pet's entry is rolled once a round until it enters」。驗證：`PetEntryChanceTests` 新增的例子（含係數 0 仍是 0）與既有的寵物戰鬥測試通過。
- [ ] 1.3 寵物登場 [after: 1.2]：`PetEntry`（`rolled` true／false）讓場外、沒倒下的寵物登場，記 `PetEnterEvent`，當回合直接行動（不擲活力）並從那一刻起成為怪物這回合的目標；倒下或登場率 0 的寵物不登場。依據 design「新零件三：寵物登場（`PetEntry`）」、規格 skill-effects「Bringing the pet onto the field」、pet-combat「The monster's target for a round is decided in the pet step」、battle-turn-flow「A round runs in a fixed order」。驗證：新的 `PetEntryEffectTests`（輔助階段叫出、攻擊命中後擲進場、先攻與後攻時怪物目標、事件順序）通過。
- [ ] 1.4 發動條件與替寵物回血 [after: 1.3]：條件 `PetAbsentOrHitPointsBelow` 照寵物狀態成立或不成立（不擲骰，不成立時不扣 SP、不進冷卻）；`PetRestore` 回復在場寵物的 HP（最多補滿），回復量大於 0 時記一筆施放者是寵物的技能事件。依據 design「新零件四：替寵物回血（`PetRestore`）與發動條件」、規格 skill-effects「Activation conditions are a list」與「Restoring the pet」。驗證：新的 `PetRestoreTests` 與 `SkillConditionTests` 新增的例子通過。
- [ ] 1.5 寵物補一下 [after: 1.3]：攻擊技能的 `PetAssist` 讓發動時在場的寵物在主角出手後補一下（照寵物自己的數值、`alwaysHit`、`bonus`），記成寵物的攻擊事件、佔一個動作時間，不擲活力、不算主角的命中、同一次發動才登場的寵物不補。依據 design「新零件二：寵物補一下（`PetAssist`）」、規格 skill-effects「The pet strikes along with an attack skill」。驗證：新的 `PetAssistTests`（每個情境一個測試，含反射打回寵物、補的那一下打倒怪物算贏）通過。
- [ ] 1.6 寵物必定行動 [after: 1.3]：`PetAlwaysActs` 持續期間寵物步驟不擲活力，延續的暈眩仍先擲；回合數照持續效果的算法。依據 design「新零件五：寵物必定行動（`PetAlwaysActs`）」、規格 skill-effects「Keeping the pet active」、pet-combat「A pet on the field acts only when its vigor roll passes」。驗證：新的 `PetAlwaysActsTests`（期間內、到期後、暈眩時、用掉的亂數）通過。
- [ ] 1.7 寵物倒下後回場 [after: 1.3]：`PetRevive` 在寵物 HP 到 0 時用掉一次，事件順序是 `PetDefeatEvent` → 主角的技能事件（`triggerKind` `PetRevived`）→ `PetEnterEvent`（HP 是最大值×比例）；那一回合寵物不再行動、怪物改打主角，次數用完後照常倒下。依據 design「新零件六：寵物倒下後回場（`PetRevive`）」、規格 skill-effects「Returning a fallen pet」、pet-combat「A pet at 0 HP leaves the fight」與「Battle events report the pet」。驗證：新的 `PetReviveTests`（被打倒、被持續傷害打倒、第二次倒下、和寵物自己的效果的關係）通過。
- [ ] 1.8 沒有寵物、怪物與寵物自己帶到時、載入檢查與說明文字 [after: 1.4, 1.5, 1.6, 1.7]：沒帶寵物的主角、怪物的技能、寵物自己的技能帶到這些零件時沒有作用，事件與用掉的亂數和沒帶一樣；不合規的寫法在載入時被拒絕並點名技能與等級；`SkillSummary` 照表產生文字。依據 design「沒帶寵物與怪物、寵物帶到這些零件時沒有作用」、規格 skill-effects「The tamer parts act only for a hero with a pet」「The tamer parts are refused where they are not supported」「Effect text describes the tamer parts」。驗證：新的 `TamerPartsScopeTests`、`SkillPartsReaderTests` 與 `SkillSummaryTests` 新增的每一列通過。

## 2. 內容

- [ ] 2.1 改名：職業頁、轉職清單、後台與 API 回的 job-17 名稱是馴獸師，英文副標 `Tamer`、介紹換成馴獸師的一句；`parentId`、轉職條件、成長、權重不變。依據 design「改名與複合線：只改名稱，轉職條件不動」與「不做職業特性」（不加任何特性欄位），規格 tier-two-tamer-skills「job-17 is 馴獸師 and teaches three skills」的名稱部分、character-stats「Jobs define the main stat and the HP and SP growth」、combat-formulas「Jobs define how damage is built」、item-use「No item gives proficiency or skill points」。驗證：新的 `TierTwoTamerContentTests` 的名稱與轉職條件測試、`jobTexts.test.ts` 通過；`grep -rn "獸師" backend/content/jobs.json frontend/src` 只剩「馴獸師」。
- [ ] 2.2 三招與奧義的內容 [after: 1.8, 2.1]：job-17 教 skill-781 夾擊、skill-782 呼喚、skill-783 默契，skill-612 是不離不棄；每一級的消耗、冷卻、條件、效果與學習金額照規格的表；skill-314、500、588 仍在 `skills.json`、不再由 job-17 教，任務與怪物內容不動。依據 design「技能編號」「舊的三招只從職業拿掉，沒有任務要移除」「學習金額與發動條件」，規格 tier-two-tamer-skills「job-17 is 馴獸師 and teaches three skills」「夾擊」「呼喚」「默契」「不離不棄」。驗證：`TierTwoTamerContentTests`（每招每一級的數值、說明文字、舊技能還在、任務數不變）與用正式內容跑的戰鬥測試（帶寵物、沒帶寵物各一場）通過；`TierOneJobSkillsTests` 改掉 job-17 那一列後通過。

## 3. 戰報、舞台與後台

- [ ] 3.1 戰報與舞台 [after: 1.7]：重新產生 OpenAPI 與 `frontend/src/api/schema.ts`（`dotnet build`、`pnpm generate:api`），前端轉換層認得 `PetRevived`；戰報寫出回場的句子，寵物被技能回血沿用現有句子；播放模型在倒下之後收到登場事件時把寵物放回場上。只沿用現有呈現，不做新動畫。依據 design「戰鬥事件、戰報與舞台」、規格 adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」與「The stage and the log show a pet restored or returned by a skill」。驗證：`battleLog.test.ts`、`stageModel.test.ts`、`adventureData.test.ts` 新增的案例通過，`cd frontend && pnpm check` 通過。
- [ ] 3.2 後台 [after: 1.8]：admin 的技能紀錄能讀寫新零件與新條件的全部欄位，表單可以新增、修改、移除它們，存檔後重新讀回內容相同；不合規的內容回 400 與載入訊息。重新產生 `backend/openapi/EndlessBattle.Api_admin.json` 與 `admin/src/api/schema.ts`。依據規格 content-draft「Skill records carry the tamer parts」、admin-console「The skill form edits the tamer parts」。驗證：後端 admin 技能紀錄的來回測試與 admin 表單測試新增的案例通過，`cd admin && pnpm check` 通過。

## 4. 圖示

- [ ] 4.1 四張技能圖示 [P]：skill-781、782、783、612 的圖示由 EBO-design 產出後用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入；圖到之前畫面顯示技能佔位圖，這個任務不擋其他任務。依據 design「圖示」、規格 tier-two-tamer-skills「The four tamer skills have icons」。驗證：`cd tools/assets && pnpm cli missing skills` 不再列出這四個編號，技能頁看得到四張圖。

## 5. 驗收

- [ ] 5.1 平衡基準與整體檢查 [after: 2.2, 3.1, 3.2]：重存平衡報告基準並回報 job-17 在各地點四個數字的變化（其他職業有變要說明原因）；確認與 `pet-raising`、其他二階職業提案的實作順序（design「和其他變更的先後」：登場率加成放同一處、重疊的規格差異照當時的主規格重新併），有落差就回報。驗證：`./scripts/check.sh` exit 0。
- [ ] 5.2 實機確認 [after: 5.1]：照 design 的 Implementation Contract「驗收」走一遍——樂手熟練度 Lv 3、帶寵物的角色轉成馴獸師、學三招裝上、打一段冒險，逐格看夾擊的寵物補一下、呼喚的登場與回血、不離不棄的倒下與回場；放回寵物再打一段；對照說明文字與後台表單。驗證：每一項有截圖或戰報紀錄，回報與規格不符的地方。
