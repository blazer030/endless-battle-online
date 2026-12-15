## Context

現況（2026-12-15 讀內容與程式確認）：

- job-17 叫獸師，二階，`parentId` 是 job-9（樂手），`proficiencyRequirements` 只有樂手 Lv 3；`mainStat` 精神，普通攻擊 `Both`（物理 0.6、魔法 0.4）。
- `job-skills.json` 掛三招原版技能：skill-314 鋒針陷阱、skill-500 毒傷陷阱、skill-588 獸騎，沒有別的職業在教。`monster-skills.json` 沒有用到這三招；`items.json` 有三把武器（item-1828、2346、2347 神經系毒氣）附帶 skill-314。
- 奧義 skill-612 叫野性咆哮：主動、1 級、冷卻 6、消耗 60 SP、對手物理傷害 −20% 三回合（暫代內容）。怪物、道具、任務都沒有用到它。
- 任務：`requirements.jobId` 是 job-17 的有七個（mission-255、256、257、259 獸師修煉，mission-325～327 背叛與憎恨），都只看職業，沒有技能條件也沒有技能獎勵。正式內容裡還有技能條件的任務是 mission-328、331、334、337，要的技能（skill-404、348、384、267）都不是 job-17 的。所以這次沒有任務或任務怪要移出內容。
- 寵物戰鬥（主規格 pet-combat、battle-turn-flow，程式 `WogBattle.Run` 的寵物步驟）：寵物每場從場外、滿 HP 開始；寵物步驟擲登場率（`PetEntryChance.Percent`＝(20＋2×⌊親密度÷10⌋)×強度係數，在 `CarriedPet.ToBattlePet` 算成一個數字放進 `BattlePet.EntryPercent`）或活力（`PetVigor`）；有動的回合寵物是怪物的目標；HP 到 0 記 `PetDefeatEvent`、這一場不再登場。決定怪物目標的地方只有 `AimAt` 一處。
- 主角的技能碰不到寵物：`SkillTarget` 只有 `Caster`、`Opponent`；pet-combat「Effects stay with the combatant they belong to」寫明「no effect of the hero reaches the pet」，並把「我方」對象與「指定由寵物承受」留給之後的變更。
- 職業特性：`backend/EndlessBattle.Domain`、`backend/EndlessBattle.Application` 與 `jobs.json` 裡沒有特性（trait）這個機制，職業只有 `bonuses`（能力補正）與熟練度獎勵。
- 前端：`stageModel.ts` 對施放者是寵物、`heal` 大於 0 的技能事件已經有 `petHeal` 的呈現，`casterHealed` 會把回復加到寵物的 HP；`battleLog.ts` 會把寵物的技能事件寫成「<寵物>回復了 N 點 HP。」。`petDefeat` 之後同一回合再收到 `petEnter` 時，`petDefeated` 要到下一個回合事件才清掉——寵物回場需要改這一點。
- 改名的先例：劍士（job-10）只改了 `jobs.json` 的名稱與用到正式名稱的測試；`frontend/src/game/jobTexts.ts` 的 job-10 到現在還是 `Berserker`／「捨棄防守換取破壞力的狂戰士。」，主規格的職業表也還寫「job-10 狂戰士」。

技能的數字來自機制成品（`.design-work/work/mechanics/skilldata.py` 的 `TIER_TWO`、`MASTERY`、`COSTS`、`TRIGGERS`），是 Claude 擬的示意值，沒有模擬過；學習金額沿用劍士那一套。全部可以在後台改。

## Goals / Non-Goals

**Goals:**

- job-17 以馴獸師的名字出現，教夾擊、呼喚、默契，練滿拿到不離不棄；帶著寵物時照說明生效。
- 主角的技能能碰到寵物的六種做法做成通用零件，內容檔可設定、後台可編、說明文字會描述。
- 沒帶寵物、怪物或寵物自己帶到這些零件時的行為有明確規則。

**Non-Goals:**

- 職業特性「羈絆」與特性這個機制（見「不做職業特性」）。
- 三階以上的馴獸師線、對象是「我方」的光環類效果、指定由寵物承受的效果。
- 馴獸師的成長、補正、權重、轉職條件、熟練度；數值平衡；平衡報告帶寵物。
- 立繪、舊技能內容、存檔、資料表、學習方式、寵物養成（`pet-raising`）。
- 戰鬥畫面的版面與新動畫。

## Decisions

### 技能編號

| 編號 | 技能 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| skill-781 | 夾擊 | 主動 | 攻擊 | 10 |
| skill-782 | 呼喚 | 主動 | 輔助 | 10 |
| skill-783 | 默契 | 被動 | 輔助（常駐） | 5 |
| skill-612 | 不離不棄（原野性咆哮） | 被動 | 輔助（常駐） | 1 |

照劍士定的規則，二階每個職業留 10 個編號，馴獸師用 781～789（`skills.json` 目前最大的編號是 skill-733，781～783 沒有人用）。奧義沿用 `jobs.json` 已經指向的 skill-612，內容整個換掉。

### 舊的三招只從職業拿掉，沒有任務要移除

`job-skills.json` 裡 job-17 的三筆換成三筆新的，`skills.json` 不刪 skill-314、500、588（skill-314 還有武器附帶；學過的角色靠編號繼續使用與升級）。不需要 migration。

騎士、刺客換技能時照使用者 2026-12-13 的決定把「要求沒有職業教的技能」的任務移出內容；這次查過沒有這種任務（見 Context），所以 `missions.json`、`monsters.json`、`encounters.json`、`monster-skills.json` 都不動。

### 改名與複合線：只改名稱，轉職條件不動

改的地方（查過全部出現「獸師」的檔案）：

| 位置 | 做法 |
| --- | --- |
| `backend/content/jobs.json` job-17 的 `name` | 改成馴獸師 |
| `frontend/src/game/jobTexts.ts` job-17 | 英文 `Tamer`、介紹換成一句馴獸師的描述（Claude 的判斷，見下） |
| `frontend/src/ui/character/testing.ts` 的職業清單測試資料 | 改成馴獸師 |
| 後端測試裡提到正式職業名稱的註解（`MissionServiceTests`、`BattleRatingsTests`、`RoundResolverTests`、`WogBattleSkillTests`） | 跟著改 |
| `TierOneJobSkillsTests` 的「其他職業的關聯沒被動過」 | job-17 那一列拿掉，改由新的內容測試負責 |
| 主規格 character-stats、combat-formulas 的職業表、item-use 的情境 | 這次的規格差異改成馴獸師 |

不改的地方：任務標題「獸師修煉(…)」與任務敘述、道具「獸師心得書LV1」（原版文字；劍士改名時「狂戰士修煉」也沒改）、`backend/EndlessBattle.Tests/TestContent/jobs.json` 的測試職業（測試內容自成一套，裡面也還有「測試狂戰士」）、`docs/art/prompts` 的提示詞存檔（記錄當時產圖的文字）。

`jobTexts.ts` 劍士改名時沒有動；這次一起改 job-17 是 Claude 的判斷：職業頁會同時顯示內容檔的名稱與這裡的英文名、介紹，不改會出現「馴獸師／Beastmaster／能使怪物暈眩的獸師」。job-10 的殘留不在這次範圍，回報給使用者。

複合線：機制成品把馴獸師排在「盜賊＋樂手」，但轉職條件目前只有樂手 Lv 3。這次不改（`parentId` 仍是 job-9、條件仍是樂手 Lv 3）：騎士（戰士＋樂手）在 `tier-two-knight` 也沒有改條件（`parentId` job-6、只要戰士 Lv 3），主規格 job-proficiency-levels 寫的是「every second-tier job SHALL require level 3 of its parent job」。轉職條件本身支援多個職業（job-change「A job that requires two jobs」），複合線要不要兩邊都要求是全部複合線一起決定的事，列在未定事項。

### 不做職業特性

機制成品的「羈絆」（寵物開場就在場、寵物傷害與最大 HP +10%）標示為 Claude 的建議、還沒定，而且職業特性這個機制程式裡沒有。這次不做、不替它預留欄位；這次的零件（對象是寵物的能力增減）之後可以直接拿來做特性的數值部分。

### 沒帶寵物與怪物、寵物帶到這些零件時沒有作用

這次的零件都只對「主角這一方、而且帶著寵物」有作用（主角指玩家這一邊的戰鬥者，傭兵代打時是傭兵；武器附帶的技能算主角的）。

- 夾擊沒帶寵物：照常發動、扣 SP、進冷卻，只有主角自己那一下（Claude 的判斷：機制成品寫「寵物在場時，寵物緊接著攻擊」，沒寵物時它就是一招普通的單下攻擊技能）。
- 呼喚沒帶寵物、寵物已倒下、寵物太強（登場率 0）、或寵物在場且 HP 不低於 50%：條件不成立，不發動、不扣 SP、不進冷卻、不擲骰（條件排在消耗與機率之前，照現有的判定順序）。
- 默契、不離不棄沒帶寵物：沒有任何作用，戰鬥的事件與用掉的亂數和沒裝一樣。
- 怪物的技能或寵物自己（物種）的技能帶到這些零件：載入照過，戰鬥中沒有作用、不擲骰，條件永遠不成立；技能的其他部分照常（Claude 的判斷）。不在載入時擋掉，是因為技能不知道自己之後會被誰帶；之後要讓怪物也有寵物時再定義。

### 新零件一：能力增減的對象多一個寵物，以及登場率

`{ "kind": "StatChange", "target": "Pet", "stat": "PhysicalDamage", "percent": 10, "rounds": 0 }`

- 對象 `Pet`：改的是主角帶的那隻寵物的能力。可以用的能力是會改到戰鬥狀態的那些：物理傷害、魔法傷害、兩種護甲、八個戰鬥值，用 `percent` 或 `amount`。命中率、迴避、暴擊率、暴擊傷害、逃跑率這些「百分點」能力不開放（它們走的是攻擊方修正，不是狀態；現在沒有需要）。
- 套用順序：寵物自己的效果 → 主角加在寵物身上的 → 怪物加在寵物身上的。寵物不在場時沒有作用，回合數照常倒數。
- 新能力 `EntryRate`（只有對象 `Pet` 可以用、只能 `amount`，單位是百分點）：登場率＝(20＋2×⌊親密度÷10⌋＋點數) × 強度係數。加在乘強度係數之前，所以太強的寵物（係數 0）還是叫不出來。`BattlePet` 因此要分開帶「基本點數」與「強度係數」，不能只帶算好的一個數字。
- 默契寫成兩個效果（寵物物理傷害、魔法傷害各 +N%）；機制成品寫「寵物造成的傷害提高」，這裡照「物理與魔法傷害的範圍提高」做（Claude 的判斷，和凜然拆成幾個能力增減同一個做法）。來源是能力值的技能出手、持續傷害不會跟著提高。
- 不被樂手的合奏（`BuffAmplify`）放大（合奏放大的是「給自己的增益」）；只有這種效果的持續輔助技能仍然照現有規則算進合奏的招數。
- 只開放在輔助技能一級的效果清單，不能帶 `scaling`、`chance`、`when`、`trigger`、`whileHitPointsBelow`、`openingRounds`、`extension`，不能放在 `onHit`、不能放在攻擊技能。

沒有做成「我方」對象（主角與寵物都吃得到）：那是光環類效果要的東西，而這條線的技能只加寵物。

### 新零件二：寵物補一下（`PetAssist`）

`{ "kind": "PetAssist", "percent": 120, "alwaysHit": true, "bonus": { "petHitPointsAbove": 50, "percent": 30 } }`，`alwaysHit`、`bonus` 可省略。只能放在有出手清單的攻擊技能一級，一級最多一個。

- 主角這次發動的出手打完、等出手的效果結算完之後，「發動當下就在場、現在還在場」的寵物對怪物補一下；主角或怪物已經倒下就不補。
- 這一下照「來源是普通攻擊、倍率 `percent`」的一下結算，由寵物打：面照寵物的普通攻擊選，命中、暴擊、傷害、屬性、護甲都用寵物自己的能力與效果。`alwaysHit` 等於出手調整 `AlwaysHit`；`bonus` 在寵物 HP 高於門檻時把護甲前的傷害再乘 (1＋percent÷100)。
- 不算寵物的行動：不擲活力、不擲暈眩、這回合活力沒過也照打、不試寵物的攻擊技能；寵物這回合有動的話，之後照常出手。
- 記成一筆攻擊者是寵物的攻擊事件，佔一個動作的時間（和寵物自己出手一樣），所以舞台與戰報不用改。
- 對怪物來說是一下普通的命中（反射打回寵物、傷害上限、撐住、迴避觸發都照常），打倒怪物算贏。不觸發寵物自己的命中後技能、追加出手、累加、斬殺，也不算主角的命中（不觸發 `onHit`、延長、累加、劍意）。
- 同一次發動裡才擲進場的寵物不補這一下（Claude 的判斷：機制成品把「在場就補一下」與「沒登場就擲登場」寫成兩種情況；擲進場的寵物本來就會在主角這次行動之後出手）。

沒有把寵物的一下放進出手清單（`strikes` 多一個「由誰打」）：出手清單的命中數、`when`、命中後效果、延長都是算主角的，混進寵物的一下要逐條排除，另外做成效果比較乾淨。

### 新零件三：寵物登場（`PetEntry`）

`{ "kind": "PetEntry", "rolled": false }`

- `rolled` false（呼喚）：寵物在場外、沒倒下、登場率大於 0 就直接登場，不擲骰；登場率是 0（太強）就不登場。
- `rolled` true（夾擊，配 `when: AnyStrikeHit`）：擲一次登場率（含默契的點數），擲中登場。
- 倒下的寵物不能用它叫回來。
- 技能叫出來的寵物，規則跟寵物步驟擲中登場的一樣：記 `PetEnterEvent`（接在施放或那一下的事件後面、同一個時間）、這回合剩下的部分直接行動（不擲活力）、而且從那一刻起是怪物這回合的目標。在輔助階段被呼喚叫出來的寵物會接著施放輔助、之後出手；在主角出手時被夾擊擲進場的寵物接在主角這次行動後面出手，怪物這回合剩下的動作（後攻時的出手、回合末技能）落在牠身上。
- 怪物的目標因此多一種回合中途改變的情況（原本只有「寵物倒下 → 改成主角」）。這是 Claude 的判斷：機制成品寫「登場的這回合直接可以行動」，而「有動的回合由寵物擋」是 2026-12-14 使用者定的規則，叫出來的當回合照同一條走。改目標仍然只走 `AimAt` 那一處。

### 新零件四：替寵物回血（`PetRestore`）與發動條件

`{ "kind": "PetRestore", "percentOfMaximumHitPoints": 15 }`：寵物在場時回復牠最大 HP 的這個比例，最多補滿。只能放在有條件的輔助技能一級。

回復量大於 0 時，緊接在主角的技能事件後面記一筆技能事件：施放者 `Pet`、同一招的編號名稱等級、`triggered` true、`heal` 是實際回復量。用「施放者是寵物」來回報是為了沿用現有欄位與呈現（前端已經會替這種事件飄寵物的回復數字、寫戰報），不必替技能事件加新欄位。

發動條件 `{ "kind": "PetAbsentOrHitPointsBelow", "percent": 50 }`：寵物沒倒下，而且「在場外且登場率大於 0」或「在場且 HP 低於這個比例」時成立；不需要擲骰。做成一個條件而不是兩個，是因為條件清單是「全部成立」，表達不了「或」。

呼喚的效果順序是 `PetRestore`、`PetEntry`、（Lv 5 起）`PetAlwaysActs`、（Lv 10）兩個對象是寵物的傷害增減。剛被叫出來的寵物是滿血，所以回復量是 0、不記回復事件。

### 新零件五：寵物必定行動（`PetAlwaysActs`）

`{ "kind": "PetAlwaysActs", "rounds": 3 }`：持續期間的寵物步驟，在場的寵物不擲活力、直接行動（也就成為怪物那回合的目標）。延續進這回合的暈眩照舊先擲，暈到就不動。只能放在有條件的輔助技能一級。

回合數照所有持續效果的算法（含發動的那一回合）。輔助技能發動時那一回合的寵物步驟已經過了，所以機制成品的「接下來 2 回合」在內容裡寫 `rounds` 3，說明文字會顯示「3 回合」（Claude 的判斷：不替這個零件另立一套回合算法）。

### 新零件六：寵物倒下後回場（`PetRevive`）

`{ "kind": "PetRevive", "uses": 1, "percentOfMaximumHitPoints": 30 }`，只能放在常駐的一級。

- 寵物 HP 到 0（不論原因）時照常記 `PetDefeatEvent`、牠放的持續效果與怪物掛在牠身上的效果結束；主角還有次數時用掉一次，寵物立刻以最大 HP × 比例回到場上：接著記一筆主角的技能事件（`triggered`、`triggerKind` 是新的 `PetRevived`）與一筆 `PetEnterEvent`（HP 是回場的 HP）。
- 回場的那一回合寵物不再行動，怪物這回合剩下的打主角（和寵物倒下時一樣）；下一次寵物步驟起照常擲活力。機制成品的備註：「回到場上的那一回合照常擲活力」——回合開頭被持續傷害打倒再回場的寵物，同一回合的寵物步驟就會擲活力。
- 次數每場重算，算法與可用條件跟 `Endure`（不屈）相同。

做成「先倒下再回場」而不是「像不屈一樣撐住不倒」：倒下時該結束的東西（牠的持續效果、怪物掛在牠身上的毒與破甲、這回合的目標）都照現有規則結束，不必另外定義一套；畫面也能直接用現有的倒下與登場呈現。

和 `tier-two-priest` 的 `Rescue`（祈禱師奧義神恩，HP 低於門檻時回復一次）是兩個不同的零件：`Rescue` 是持有者自己在還沒倒下時回復、對怪物與寵物都成立；`PetRevive` 是主角讓已經倒下的寵物回場。欄位命名對齊（`uses`、`percentOfMaximumHitPoints`），觸發種類也照同一個寫法（`Rescued`／`PetRevived`）。寵物自己帶 `Rescue` 時先照 `Rescue` 的規則回復；那一下本身致命才輪到 `PetRevive`。

### 戰鬥事件、戰報與舞台

- 技能事件的 `triggerKind` 多一個值 `PetRevived`；其餘事件的形狀不變，沒有新的事件種類。OpenAPI 與前端 `schema.ts` 重新產生，前端轉換層（`adventureData.ts`、`battleEvents.ts` 的 `skillTriggerKinds`）要認得。
- 戰報：`PetRevived` 寫成「不離不棄！」（技能名加驚嘆號，Claude 擬的），前後是現有的「<寵物>倒下了。」「<寵物>登場！」。寵物被回血沿用現有的「<寵物>回復了 N 點 HP。」。
- 舞台：只沿用現有的登場、回血、倒下、寵物攻擊呈現，不做新動畫。唯一要改的是播放模型：`petDefeat` 之後收到 `petEnter` 時把寵物放回場上、不再標成倒下。倒下與回場在同一個時間點，淡出可能看不清楚，這次接受。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的默契：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和劍士相同。

夾擊是 `Chance` 100（冷卻結束、SP 夠就放）；呼喚只有 `PetAbsentOrHitPointsBelow` 50 一個條件（照機制成品 `TRIGGERS`：「寵物不在場，或寵物的 HP 低於 50% 時」）。

### 圖示

四張（skill-781、782、783、612）由 EBO-design 照一階與前三個二階職業圖示的畫風與規格產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。圖到之前畫面顯示技能的佔位圖，不擋其他任務。

### 和其他變更的先後

- `pet-raising`（還沒實作）：這份提案不依賴它的任何新東西（等級經驗、果實與個性加成、獸欄 10 隻），所以任一順序都可以；預設 `pet-raising` 先做。兩者會動到同一批程式——`PetEntryChance`、`CarriedPet`、`BattlePet`（它把野性果實與危急個性的登場率百分點、傷害與 HP 的加成接進寵物的戰鬥數值，這份把登場率拆成「基本點數＋技能點數」再乘強度係數）——不能同時做。後做的那一邊要把兩種登場率加成放在同一個地方：`pet-raising` 的規格只寫「登場率提高幾個百分點」，沒有寫在乘強度係數之前或之後；這份定的是之前，後做的一邊對齊並回報。
- 其他二階職業提案：`tier-two-priest`、`tier-two-mage` 也修改 adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」（各自加 `triggerKind` 的值與戰報句子），`tier-two-mage` 也修改 battle-turn-flow「A round runs in a fixed order」。規格差異是整條需求的全文，後封存的一邊要拿當時的主規格重新併一次；程式上都會改 `SkillParts.cs`、`SkillCaster.cs`、`WogBattle.cs`、`SkillPartsReader.cs`、`SkillSummary.cs`、後台技能表單，並各自重存平衡基準、重新產生 OpenAPI 與 `schema.ts`，所以一次做一個。
- 技能編號不衝突：這份用 781～783。

## Implementation Contract

**行為**

- 規格 tier-two-tamer-skills 的表是內容的依據：四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-effects 新增的九條與修改的一條、pet-combat 修改的六條、battle-turn-flow 修改的一條是新零件與戰鬥規則的依據；每個情境與例子都要有測試。
- 沒帶寵物的戰鬥：事件與用掉的亂數和現在完全相同（帶著這些零件也一樣）。
- 載入檢查照 skill-effects「The tamer parts are refused where they are not supported」；錯誤是 `GameContentException`，訊息點名技能與等級。
- 技能說明文字（`SkillSummary`）照 skill-effects「Effect text describes the tamer parts」的表；句子是 Claude 擬的，與現有格式衝突時回報後改規格。
- 後台：技能紀錄與表單可以讀寫新零件與新條件。
- 戰報與舞台：照 adventure-screen 的兩條。

**介面**

- 內容欄位：`StatChange` 的 `target` 新值 `Pet`、`stat` 新值 `EntryRate`；效果種類 `PetAssist`（`percent`、可選 `alwaysHit`、可選 `bonus.petHitPointsAbove`／`bonus.percent`）、`PetEntry`（`rolled`）、`PetRestore`（`percentOfMaximumHitPoints`）、`PetAlwaysActs`（`rounds`）、`PetRevive`（`uses`、`percentOfMaximumHitPoints`）；條件種類 `PetAbsentOrHitPointsBelow`（`percent`）。
- 戰鬥事件：技能事件的 `triggerKind` 多一個值 `PetRevived`，其餘形狀不變。
- 硬規則：遊戲規則只寫在 Domain（寵物步驟、登場率、回場都在 `WogBattle`／`SkillCaster`／`Pets`），Api 不做計算；內容只改 `backend/content/*.json`、用完整名稱；`backend/openapi` 與兩份 `schema.ts` 由 `dotnet build` 與 `pnpm generate:api` 產生，不手改；資料表、scaffold 產生檔、admin 路由不涉及（沒有 migration）。

**失敗時**

- 內容違反載入規則：載入失敗、後台寫入回 400 與載入訊息，草稿不變。
- 前端收到不認得的 `triggerKind`：照現有轉換層的做法拒絕；這次只需要認得 `PetRevived`。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 平衡報告重存基準，回報 job-17 在各地點四個數字的變化（其他職業不該變，有變要說明）。平衡報告不帶寵物，所以 job-17 的數字只反映夾擊主角自己那一下。
- 實機：樂手熟練度 Lv 3、帶著寵物的角色轉成馴獸師，學三招、裝上，打一段冒險：職業頁顯示馴獸師；夾擊發動後寵物補一下；呼喚把寵物叫上場、替牠回血；戰報與舞台沒有錯亂；放回寵物再打一段，夾擊只有主角那一下、呼喚不發動；說明文字與規格的表一致；後台打開 skill-781 Lv 10 能看到並修改 `bonus`。

**範圍內**：job-17 的名稱與技能關聯、四招的內容、六個新零件與一個新條件（Domain、載入、說明文字、後台）、技能造成的登場與回場、`PetRevived` 事件與戰報、播放模型的回場、主規格三處名稱、圖示匯入。
**範圍外**：職業特性、其他職業、job-17 的數值與轉職條件、立繪、舊技能內容、任務與怪物內容、存檔、寵物養成、平衡報告帶寵物、戰鬥動畫。

## Risks / Trade-offs

- [新零件比前三個二階職業多（六個加一個條件），而且改到剛封存的寵物步驟] → 任務一個零件一項、照順序做；決定怪物目標仍只走一處；每項都有「沒帶寵物時事件與亂數不變」的回歸。做的時候覺得太大，可以把不離不棄（`PetRevive`）拆成下一個變更，其他三招不依賴它。
- [數字沒有模擬過，而且平衡報告不帶寵物，看不出這條線的強度] → 已知；等怪物重調與平衡報告帶寵物之後再調，規則不依賴具體數字。
- [呼喚讓任何職業都不用賭登場，滿血的寵物會擋下整回合（`pet-battle-revamp` 已知的問題更明顯）] → 等怪物重調後試算；可調的地方是呼喚的冷卻與 SP。
- [夾擊在寵物有動的回合讓寵物打兩下，Lv 10 補的那一下是 156% 且必中] → 示意值，之後調倍率。
- [怪物的目標多一種回合中途改變的情況] → 規格寫明只有兩種（倒下、被技能叫上場），各有情境測試。
- [skill-612 從主動變被動] → 和劍士的 skill-605 同一個情況：舊存檔若把它裝在主動欄，改配置時會回 `PASSIVE_IN_ACTIVE_SLOT`，要先移到被動欄；只有測試存檔，不做轉換。
- [已經是獸師的測試存檔] → 職業名稱直接變成馴獸師，學過的舊技能還在；不做轉換。
- [說明文字「3 回合」與機制成品「接下來 2 回合」的寫法不同] → 見「新零件五」；使用者要改寫法時另外處理。
- [立繪還是舊圖] → 不換。
- 完成後仍不能部署 NAS（怪物重調前）。

## Open Questions

需要使用者決定（不擋實作，預設照這份文件）：

1. 職業特性「羈絆」（開場就在場、寵物傷害與最大 HP +10%）與特性這個機制要不要做、什麼時候做。
2. 複合線的轉職條件：馴獸師要不要同時要求盜賊與樂手（現在只要樂手 Lv 3，騎士只要戰士 Lv 3）。
3. 沒帶寵物時夾擊照常發動、只有主角那一下，可以嗎（另一個做法是沒寵物就不發動）。
4. 技能叫出來的寵物當回合就行動並成為怪物的目標，可以嗎。
5. 同一次夾擊擲進場的寵物不補那一下，可以嗎。
6. 默契照「寵物的物理與魔法傷害 +N%」做、登場率的點數加在乘強度係數之前，可以嗎。
7. 戰報句子「不離不棄！」與說明文字的寫法要不要調。
8. `jobTexts.ts` 的 job-17 改成 `Tamer` 與新的一句介紹，可以嗎；job-10 還是 `Berserker`／狂戰士，要不要另外補。
