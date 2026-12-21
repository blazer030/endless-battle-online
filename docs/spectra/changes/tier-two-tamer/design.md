## Context

**2026-12-21 重併**：這份是 2026-12-15、12-16 寫的，早於祈禱師、吟遊詩人、魔導師、格鬥家、元素劍士、咒術師與 job-routes-from-requirements；七份都已封存，主對話以現在的主規格重併：

- 十二條 MODIFIED 全部以主規格的全文為底重建，只加這份自己的句子與情境（原本的差異有 59 處過時：延遲出手、救援、安可、沉默的戰報、`OwnSide`、`targetManaPointsLoss`、`SkillPointsBelow`、職業表的舊名）。pet-combat「Effects stay with the combatant they belong to」保留主規格的 `OwnSide` 例外，再加上「點名寵物的效果」。
- skill-effects 裡寫成「如果 `OwnSide`／`Rescue`／安可存在」的條件句改成確定句（它們都在主規格了）。
- 補兩條列舉清單的 MODIFIED、一條「和其他二階職業零件的關係」、拒絕例表的邊界列（見下面三節）。
- 下面「現況」各段是 12-15 寫的，和現在不同的地方：職業 14 個（job-6～job-19，元素劍士與咒術師是兩個前置職業）；技能編號 600 以上多了 741～743、751～753、761～763、771～773、791～793、801～803，奧義到 skill-614；舊的施毒 skill-434 已刪；回合第 2 步多了延遲出手；「進階路線」也列出熟練度條件裡有這個職業的職業。「和其他變更的先後」一節的表已經用不到（重併做完了），保留當紀錄；任務 0.1 只剩確認。

現況（2026-12-15 讀內容與程式確認）：

- job-17 叫獸師，二階，`parentId` 是 job-9（樂手），`proficiencyRequirements` 只有樂手 Lv 3；`mainStat` 精神，普通攻擊 `Both`（物理 0.6、魔法 0.4）。
- `job-skills.json` 掛三招原版技能：skill-314 鋒針陷阱、skill-500 毒傷陷阱、skill-588 獸騎，沒有別的職業在教。`monster-skills.json` 沒有用到這三招；`items.json` 有三把武器（item-1828、2346、2347 神經系毒氣）附帶 skill-314。
- 奧義 skill-612 叫野性咆哮：主動、1 級、冷卻 6、消耗 60 SP、對手物理傷害 −20% 三回合（暫代內容）。怪物、道具、任務都沒有用到它。
- 任務：`requirements.jobId` 是 job-17 的有七個（mission-255、256、257、259 獸師修煉，mission-325～327 背叛與憎恨），都只看職業，沒有技能條件也沒有技能獎勵。正式內容裡還有技能條件的任務是 mission-328、331、334、337，要的技能（skill-404、348、384、267）都不是 job-17 的。所以這次沒有任務或任務怪要移出內容。
- 寵物戰鬥（主規格 pet-combat、battle-turn-flow，程式 `WogBattle.Run` 的寵物步驟）：寵物每場從場外、滿 HP 開始；寵物步驟擲登場率（`PetEntryChance.Percent`＝(20＋2×⌊親密度÷10⌋)×強度係數，在 `CarriedPet.ToBattlePet` 算成一個數字放進 `BattlePet.EntryPercent`）或活力（`PetVigor`）；有動的回合寵物是怪物的目標；HP 到 0 記 `PetDefeatEvent`、這一場不再登場。決定怪物目標的地方只有 `AimAt` 一處。
- 寵物倒下時「牠放的持續效果與怪物掛在牠身上的效果立刻結束」（pet-combat「A pet at 0 HP leaves the fight」）在程式裡沒有真的清掉：`WogBattle.Record()` 只設 `petFallen = true`、`petOnField = false`，`SkillCaster` 沒有清除效果的方法；效果不再作用是靠 `PetOnField()` 擋住（`StateOf`、`Stunned`、`OnField()`），而寵物不會再回場。寵物一旦能回場，這些效果會全部復活——見「新零件六」。
- `Reflect()` 的結尾是 `return attacker.HealthPoints == 0`，寵物出手的迴圈靠它在被反射打倒時停下。
- 獸欄清單的登場率（`PetService` 的 `PetView`，`StablePage.tsx` 顯示）用 `CarriedPet.EntryPercent(hero)` 算，不看技能。
- 主角的技能碰不到寵物：`SkillTarget` 只有 `Caster`、`Opponent`；pet-combat「Effects stay with the combatant they belong to」寫明「no effect of the hero reaches the pet」，並把「我方」對象與「指定由寵物承受」留給之後的變更。
- 職業特性：`backend/EndlessBattle.Domain`、`backend/EndlessBattle.Application` 與 `jobs.json` 裡沒有特性（trait）這個機制，職業只有 `bonuses`（能力補正）與熟練度獎勵。
- 前端：`stageModel.ts` 對施放者是寵物、`heal` 大於 0 的技能事件已經有 `petHeal` 的呈現，`casterHealed` 會把回復加到寵物的 HP；`battleLog.ts` 會把寵物的技能事件寫成「<寵物>回復了 N 點 HP。」。`petDefeat` 之後同一回合再收到 `petEnter` 時，`petDefeated` 要到下一個回合事件才清掉——寵物回場需要改這一點。
- 改名的先例：劍士（job-10）只改了 `jobs.json` 的名稱與用到正式名稱的測試；`frontend/src/game/jobTexts.ts` 的 job-10 到現在還是 `Berserker`／「捨棄防守換取破壞力的狂戰士。」，主規格的職業表也還寫「job-10 狂戰士」。

審查（2026-12-15）後修訂過這份文件；新增的決定都標「Claude 的決定、可改」。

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
| `backend/EndlessBattle.Tests/Support/CustomContent.cs` 與 `Content/OfficialSkillTests.cs` 各自的 `NewSkillIds` | 都加 skill-781～783（見「會變紅的既有測試」） |
| `frontend/src/game/jobTexts.test.ts` | 加一條釘住 job-17 的英文名與介紹（現有測試只檢查英文名的格式，`Tamer` 會過，釘不住新文字） |
| 主規格 character-stats「Jobs define the main stat and the HP and SP growth」、combat-formulas「Jobs define how damage is built」的職業表 job-17 那一列，item-use「No item gives proficiency or skill points」的情境 | 改成馴獸師（主對話 2026-12-16 改定：做哪個職業就在那份提案一起改）。規格差異是整條全文，現在以目前主規格為底、只改名稱；別的二階提案也會改同兩張職業表裡自己那一列，開工前重併（任務 0.1）時以當時主規格為底、只改 job-17 這一列 |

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
- 套用順序：寵物自己的效果 → 主角 `target: Pet` 的 → 主角 `target: OwnSide` 的（`tier-two-bard` 的戰歌，那個對象存在時）→ 怪物加在寵物身上的。（Claude 的決定、可改；2026-12-16 主對話定。）
- 寵物不在場時沒有作用，回合數照常倒數；寵物倒下不會讓它結束，回場的寵物照樣吃到剩下的回合（Claude 的決定、可改：它是主角的效果，不是寵物放的，也不是怪物掛在寵物身上的）。
- 新能力 `EntryRate`（只有對象 `Pet` 可以用、只能 `amount`，單位是百分點）：登場率＝(20＋2×⌊親密度÷10⌋) × 強度係數 ＋ 點數；強度係數是 0 時登場率就是 0，點數不算。（Claude 的決定、可改；2026-12-16 主對話定「在乘強度係數之後加點數」。）
  - 加在之後，和 `pet-raising` 的例子一致（pet-growth「Activation bonus is added in percentage points」：加成前 30%、140 點 → 44%，是在算好的登場率上直接加）。
  - 「係數 0 就是 0」是為了保住機制成品的規則：「寵物太強叫不出來時這一招也叫不出來」（`skilldata.py` 呼喚的備註）。只照「之後加」做的話，太強的寵物裝了默契 Lv 5 會有 10% 登場率，呼喚也變得叫得出來。`pet-raising` 的規格沒有寫係數 0 的情況，後做的一邊對齊（見「和其他變更的先後」）。
  - 因此 `BattlePet` 不必改形狀：`EntryPercent` 仍是「基本項 × 係數」的一個數字，是 0 就代表叫不出來（基本項最少 20，只有係數 0 才會是 0）；戰鬥中在它不是 0 時加上生效中的點數。`PetEntryChance`、`CarriedPet`、`PetService` 都不用動。
- 獸欄清單顯示的登場率不含技能加成（Claude 的決定、可改）：清單照「開戰時、不算技能效果」的主角能力算，和強度係數用的基準一樣；裝了默契 Lv 5 時清單寫 26%、戰鬥中是 36%。列在未定事項。
- 默契寫成兩個效果（寵物物理傷害、魔法傷害各 +N%）；機制成品寫「寵物造成的傷害提高」，這裡照「物理與魔法傷害的範圍提高」做（Claude 的判斷，和凜然拆成幾個能力增減同一個做法）。來源是能力值的技能出手、持續傷害不會跟著提高。
- 不被樂手的合奏（`BuffAmplify`）放大（合奏放大的是「給自己的增益」）；只有這種效果的持續輔助技能不算進合奏的招數（2026-12-21 重併改定，見「和其他二階職業零件的關係」；原本寫的「仍算進招數」作廢）。`tier-two-bard` 的安可（增益數值加倍，事件 `Amplified`）也不加倍它，理由相同（Claude 的決定、可改；2026-12-16 主對話定）。
- 只開放在輔助技能一級的效果清單，不能帶 `scaling`、`chance`、`when`、`trigger`、`whileHitPointsBelow`、`openingRounds`、`extension`，不能放在 `onHit`、不能放在攻擊技能。

沒有做成「我方」對象（主角與寵物都吃得到）：那是 `tier-two-bard` 的 `OwnSide`，這條線的技能只加寵物。兩個對象不重複，輪到這份時 `OwnSide` 已經在主規格裡。

### `rounds` 欄位的寫法

`PetAssist`、`PetEntry`、`PetRestore`、`PetRevive` 都不持續，`rounds` 只接受 0（沒寫等於 0，和現有的讀法一樣），正式內容一律寫出 `"rounds": 0`。這和 `Endure`、`tier-two-priest` 的 `Rescue` 同一個寫法（Claude 的決定、可改；審查前寫的是「有 `rounds` 欄位就拒絕」，和那兩個零件不一致，也會讓 `OfficialSkillTests` 讀每個效果的 `rounds` 時丟例外）。

### 新零件二：寵物補一下（`PetAssist`）

`{ "kind": "PetAssist", "percent": 120, "alwaysHit": true, "bonus": { "petHitPointsAbove": 50, "percent": 30 }, "rounds": 0 }`，`alwaysHit`、`bonus` 可省略。只能放在有出手清單的攻擊技能一級，一級最多一個。

- 主角這次發動的出手打完、等出手的效果結算完之後，「發動當下就在場、現在還在場」的寵物對怪物補一下；主角或怪物已經倒下就不補。
- 這一下照「來源是普通攻擊、倍率 `percent`」的一下結算，由寵物打：面照寵物的普通攻擊選，命中、暴擊、傷害、屬性、護甲都用寵物自己的能力與效果。`alwaysHit` 等於出手調整 `AlwaysHit`；`bonus` 在寵物 HP 高於門檻時把護甲前的傷害再乘 (1＋percent÷100)。
- 不算寵物的行動：不擲活力、不擲暈眩、這回合活力沒過也照打、不試寵物的攻擊技能；寵物這回合有動的話，之後照常出手。
- 記成一筆攻擊者是寵物的攻擊事件，佔一個動作的時間（和寵物自己出手一樣），所以舞台與戰報不用改。
- 對怪物來說是一下普通的命中（反射打回寵物、傷害上限、撐住、迴避觸發都照常），打倒怪物算贏。不觸發寵物自己的命中後技能、追加出手、累加、斬殺，也不算主角的命中（不觸發 `onHit`、延長、累加、劍意）。
  - 這比機制成品的示意通則嚴（Claude 的判斷，列在未定事項）：`interactions.py` 把「夾擊與陷阱裡寵物補的一下」歸為追加攻擊，「可以觸發『命中時』的效果（例如疊一層氣貫、附一層毒），但不能再引出追加攻擊」（標示意，還沒確認）；現有的追加出手（迴響，`FollowUpCast`）也會跑斬殺、累加與命中後技能。這裡全部不觸發，是因為這一下不是寵物的行動、也不是主角的命中，哪一邊的觸發都不好歸；使用者要照通則時再改。
- 寵物被暈眩（寵物步驟記了 `stunned` 的待機）的回合也照補這一下：不擲暈眩（Claude 的判斷，列在未定事項）。
- 補的這一下被怪物的反射打倒、又被不離不棄帶回場時，這回合寵物自己的出手不打（見「新零件六」）。
- 同一次發動裡才擲進場的寵物不補這一下（Claude 的判斷：機制成品把「在場就補一下」與「沒登場就擲登場」寫成兩種情況；擲進場的寵物本來就會在主角這次行動之後出手）。

沒有把寵物的一下放進出手清單（`strikes` 多一個「由誰打」）：出手清單的命中數、`when`、命中後效果、延長都是算主角的，混進寵物的一下要逐條排除，另外做成效果比較乾淨。

### 新零件三：寵物登場（`PetEntry`）

`{ "kind": "PetEntry", "rolled": false, "rounds": 0 }`

- `rolled` false（呼喚）：寵物在場外、沒倒下、登場率大於 0 就直接登場，不擲骰；登場率是 0（太強）就不登場。
- `rolled` true（夾擊，配 `when: AnyStrikeHit`）：擲一次登場率（含默契的點數），擲中登場。
- 倒下的寵物不能用它叫回來。
- 效果要生效時怪物或主角已經倒下（例如夾擊那一下把怪物打倒）：什麼都不做、不擲骰（Claude 的決定、可改）。現有的 `StrikesDone` 在對手倒下時照樣結算有 `when` 的效果，這個零件要另外擋，不然會多耗一個亂數。
- 技能叫出來的寵物，規則跟寵物步驟擲中登場的一樣：記 `PetEnterEvent`（接在施放或那一下的事件後面、同一個時間，不另外佔一個動作——寵物步驟的登場佔 0.5 秒，這裡不佔，列在未定事項）、這回合剩下的部分直接行動（不擲活力）、而且從那一刻起是怪物這回合的目標。在輔助階段被呼喚叫出來的寵物會接著施放輔助、之後出手；在主角出手時被夾擊擲進場的寵物接在主角這次行動後面出手，怪物這回合剩下的動作（後攻時的出手、回合末技能）落在牠身上。
- 怪物的目標因此多一種回合中途改變的情況（原本只有「寵物倒下 → 改成主角」）。這是 Claude 的判斷：機制成品寫「登場的這回合直接可以行動」，而「有動的回合由寵物擋」是 2026-12-14 使用者定的規則，叫出來的當回合照同一條走。改目標仍然只走 `AimAt` 那一處。

### 新零件四：替寵物回血（`PetRestore`）與發動條件

`{ "kind": "PetRestore", "percentOfMaximumHitPoints": 15, "rounds": 0 }`：寵物在場時回復牠最大 HP 的這個比例，最多補滿。只能放在有條件的輔助技能一級。

回復量大於 0 時，緊接在主角的技能事件後面記一筆技能事件：施放者 `Pet`、同一招的編號名稱等級、`triggered` true、`heal` 是實際回復量。用「施放者是寵物」來回報是為了沿用現有欄位與呈現（前端已經會替這種事件飄寵物的回復數字、寫戰報），不必替技能事件加新欄位。

發動條件 `{ "kind": "PetAbsentOrHitPointsBelow", "percent": 50 }`：寵物沒倒下，而且「在場外且登場率大於 0」或「在場且 HP 低於這個比例」時成立；不需要擲骰。做成一個條件而不是兩個，是因為條件清單是「全部成立」，表達不了「或」。

呼喚的效果順序是 `PetRestore`、`PetEntry`、（Lv 5 起）`PetAlwaysActs`、（Lv 10）兩個對象是寵物的傷害增減。剛被叫出來的寵物是滿血，所以回復量是 0、不記回復事件。

### 新零件五：寵物必定行動（`PetAlwaysActs`）

`{ "kind": "PetAlwaysActs", "rounds": 3 }`：持續期間的寵物步驟，在場的寵物不擲活力、直接行動（也就成為怪物那回合的目標）。延續進這回合的暈眩照舊先擲，暈到就不動。只能放在有條件的輔助技能一級。

回合數照所有持續效果的算法（含發動的那一回合）。輔助技能發動時那一回合的寵物步驟已經過了，所以機制成品的「接下來 2 回合」在內容裡寫 `rounds` 3，說明文字會顯示「3 回合」（Claude 的判斷：不替這個零件另立一套回合算法）。

### 新零件六：寵物倒下後回場（`PetRevive`）

`{ "kind": "PetRevive", "uses": 1, "percentOfMaximumHitPoints": 30, "rounds": 0 }`，只能放在常駐的一級。

- 寵物 HP 到 0（不論原因）時照常記 `PetDefeatEvent`、牠放的持續效果與怪物掛在牠身上的效果結束；主角還有次數時用掉一次，寵物立刻以最大 HP × 比例回到場上：接著記一筆主角的技能事件（`triggered`、`triggerKind` 是新的 `PetRevived`）與一筆 `PetEnterEvent`（HP 是回場的 HP）。
- 回場的那一回合寵物不再行動，怪物這回合剩下的打主角（和寵物倒下時一樣）；下一次寵物步驟起照常擲活力——`PetAlwaysActs` 還在生效時除外，照那個效果不擲（Claude 的決定、可改）。
- 機制成品的備註（`skilldata.py` `MASTERY_NOTES`）原文：「回到場上的那一回合照常擲活力。跟戰士的不屈、祈禱師的神恩同一類。」這裡的讀法是「回場不像登場那樣保證當回合行動」：寵物步驟已經過了的回合，牠就不再動；只有回合開頭被持續傷害打倒再回場的寵物，同一回合的寵物步驟才會擲活力。這是 Claude 的判斷，列在未定事項。
- 次數每場重算，算法與可用條件跟 `Endure`（不屈）相同。
- 主角加在寵物身上的效果（`target: Pet` 的能力增減、`PetAlwaysActs`）不因寵物倒下而結束：照常倒數，回場的寵物照樣吃到（Claude 的決定、可改）。
- 寵物自己帶的防倒下零件先算（Claude 的決定、可改）：寵物自帶 `Endure` 時先撐在 1 HP，沒有倒下、不用掉不離不棄；`tier-two-priest` 的 `Rescue` 若已存在，寵物自帶時先照它的規則回復，HP 真的到 0 才輪到 `PetRevive`。

做成「先倒下再回場」而不是「像不屈一樣撐住不倒」：倒下時該結束的東西（牠的持續效果、怪物掛在牠身上的毒與破甲、這回合的目標）照同一條規則結束，畫面也能用現有的倒下與登場呈現。

**但「倒下時結束」現在沒有真的做**（見 Context）：效果只是被 `PetOnField()` 擋住。所以這個零件分兩步做，先結構、後行為。

第一步（結構性，行為不變）：把倒下時的清除做實。`WogBattle.Record()` 記 `PetDefeatEvent` 的同一處呼叫兩個新的清除動作——

1. 寵物自己的 `SkillCaster`：清掉牠發動後還在持續的效果（`remainingRounds`、`ages`、`missedEffects`、`extendedRounds`、`attacksDone`、`triggeredEntries`、`triggeredEffects`、`afflicted`，以及迴避觸發中的狀態），保留冷卻、`Endure` 用過的次數、打中的下數（累加的層數）與常駐技能。
2. 怪物的 `SkillCaster`：只清掉「落在寵物身上」的對手效果（`afflicted` 是 `Pet` 的那些招裡 `SkillPartRules.LandsOnOpponent` 的效果，含觸發後生效的 `triggeredEffects`）；那一招作用在怪物自己身上的效果、冷卻、以及「持續中不能再發動」的狀態照舊（pet-combat：「the monster's skill keeps its cooldown and what it does to the monster itself」）。
3. `tier-two-hexer` 的疊層持續傷害（輪到這份時已經在主規格）：怪物疊在寵物身上的層、寵物疊在怪物身上的層，都在這兩個動作裡一起清；回場的寵物身上沒有層。hexer 若已經有自己的清法，併成同一處。

這一步做完，沒有回場的戰鬥事件與亂數完全不變（清掉的本來就被擋住），既有測試全綠；另外加直接驗證清除的測試（倒下後向兩個 `SkillCaster` 問落在寵物身上的持續傷害、暈眩來源、寵物對怪物的修正，都是空的）。

第二步（行為性）：加回場。除了上面的規則，還有一個坑要擋：寵物出手時被怪物的反射打倒，`Reflect()` 裡記事件的當下寵物就回場了，HP 不再是 0，`return attacker.HealthPoints == 0` 會變成 false，寵物會把那次出手剩下的幾下打完。要改成「這次出手中倒下過就停」，夾擊補的那一下被反射打倒也一樣（這回合寵物自己的出手不打）。

和 `tier-two-priest` 的 `Rescue`（祈禱師奧義神恩，HP 低於門檻時回復一次）是兩個不同的零件：`Rescue` 是持有者自己在還沒倒下時回復、對怪物與寵物都成立；`PetRevive` 是主角讓已經倒下的寵物回場。欄位寫法對齊（`uses`、`percentOfMaximumHitPoints`、`rounds` 0），觸發種類也照同一個寫法（`Rescued`／`PetRevived`）。

### 戰鬥事件、戰報與舞台

- 技能事件的 `triggerKind` 多一個值 `PetRevived`；其餘事件的形狀不變，沒有新的事件種類。OpenAPI 與前端 `schema.ts` 重新產生，前端轉換層（`adventureData.ts`、`battleEvents.ts` 的 `skillTriggerKinds`）要認得。
- 戰報：`PetRevived` 寫成「不離不棄！」（技能名加驚嘆號，Claude 擬的），前後是現有的「<寵物>倒下了。」「<寵物>登場！」。寵物被回血沿用現有的「<寵物>回復了 N 點 HP。」。
- 舞台：只沿用現有的登場、回血、倒下、寵物攻擊呈現，不做新動畫、不改版面。要改的有兩處：
  - 播放模型（`stageModel.ts`）：`petDefeat` 之後收到 `petEnter` 時把寵物放回場上、不再標成倒下。
  - `frontend/src/ui/adventure/AdventureStage.tsx` 與 `AdventureStage.css`：倒下用 `adventure-pet--retired` 淡出（`PetRetireMilliseconds` 2.4 秒），回場在同一個時間點，要確認淡出被打斷後寵物是完整顯示、不會卡在半透明或消失；樣式不寫測試，實機逐格看。
- 兩件事沒有專屬演出，列在未定事項：回場只有一行戰報「不離不棄！」加現有的倒下與登場；技能造成的登場和施放（或主角那一下）同一個時間、不佔一個動作，登場的動作會疊在呼喚的施放演出或主角的出手上。這次照這樣做，使用者看過實機再決定要不要請 EBO-design 設計。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的默契：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和劍士相同。

夾擊是 `Chance` 100（冷卻結束、SP 夠就放）；呼喚只有 `PetAbsentOrHitPointsBelow` 50 一個條件（照機制成品 `TRIGGERS`：「寵物不在場，或寵物的 HP 低於 50% 時」）。

### 圖示

四張（skill-781、782、783、612）由 EBO-design 照一階與前三個二階職業圖示的畫風與規格產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。規格寫成「交付時匯入、清單沒有就顯示佔位圖」（和 `tier-two-hexer` 同一個寫法），所以圖沒到不擋其他任務、也不擋封存。清單裡目前沒有 skill-612 的圖。

### 和其他變更的先後

順序（2026-12-16 主對話定）：`tier-two-priest` → `tier-two-bard` → `tier-two-mage` → `tier-two-fighter` → `tier-two-elemental-swordsman` → `tier-two-hexer` → **`tier-two-tamer`**。馴獸師排在職業線最後；不等 `pet-raising`（它卡在同伴頁的設計稿）。

輪到這份時，下面這些條文都被前面的變更改過。規格差異是整條需求的全文，所以動工前要拿當時的主規格重新併一次（任務 0.1）：

| 條文 | 也改它的變更 | 重併時要注意 |
| --- | --- | --- |
| pet-combat「Effects stay with the combatant they belong to」 | `tier-two-bard`（加對象 `OwnSide`） | 以 bard 封存後的條文為底，保留 `OwnSide` 的句子與情境；這份寫的「This capability defines no effect whose target is the whole side… left to a later change」到時候已經不成立，整句刪掉，只加「主角的效果點名寵物時才到寵物身上」與新情境 |
| adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」 | `tier-two-priest`（`Rescued`）、`tier-two-bard`（`Amplified`）、`tier-two-mage`（`Delayed`） | 保留別人加的 `triggerKind` 值與戰報句子，只加 `PetRevived` |
| battle-turn-flow「A round runs in a fixed order」 | `tier-two-mage` | 保留 mage 加的步驟文字 |
| character-stats「Jobs define the main stat and the HP and SP growth」、combat-formulas「Jobs define how damage is built」（兩張職業表） | 每一份二階提案（各改自己那一列的名稱） | 以當時主規格為底，只把 job-17 那一列的名稱改成馴獸師，別人改過的列原樣保留 |
| item-use「No item gives proficiency or skill points」 | 目前沒有 | 以當時主規格為底，只改情境裡的職業名 |
| skill-effects「Activation conditions are a list」 | `tier-two-elemental-swordsman`（加條件種類 `SkillPointsBelow`） | 以它封存後的條文為底，條件種類的清單同時有 `SkillPointsBelow` 與這份的 `PetAbsentOrHitPointsBelow`，保留它加的句子與情境 |

沒有同名重疊、但相鄰的：

- `tier-two-hexer` 改 pet-combat「The monster's effects on an opponent fall on its target of that round」（疊層持續傷害是「一招一個持續」的例外，主角與寵物各有層數）與 skill-strikes「Triggered effects last their rounds」。這份不改這兩條，但「新零件六」的清除要連層數一起清；它保留的情境「The effects on a fallen pet stop」和這份新增的「A returned pet has lost its effects」講同一件事。它寫的「each application falls on the monster's target of the round at that moment」和這份「回合中途因 `PetEntry` 換目標」相容。
- `tier-two-priest` 的 `Rescue`：寵物自帶時的先後見「新零件六」。
- `tier-two-bard` 的 `OwnSide` 與安可：套用順序與不加倍見「新零件一」。

`pet-raising`（還沒實作）：這份不依賴它的任何新東西（等級經驗、果實與個性加成、獸欄 10 隻），兩者誰先都可以，但不能同時做，後做的一邊對齊：

- 登場率的公式最後要寫在 pet-combat 同一條（「The pet's entry is rolled once a round until it enters」）。`pet-raising` 現在把果實與個性的登場率加成寫在另一個 capability（pet-growth「Bonuses change the pet's battle values」），沒有改 pet-combat 的公式，也沒有寫強度係數是 0 時怎麼算。這份定的是：(基本項 × 強度係數) ＋ 點數，係數 0 就是 0。後做的一邊把兩種點數寫進同一條、同一個加法。
- `pet-raising` 會把傷害與 HP 的加成接進寵物的戰鬥數值（`CarriedPet`、`PetAbilities`）；這份不動那些檔案，只在戰鬥中讀 `BattlePet.EntryPercent` 再加點數，程式上的重疊只剩 `WogBattle` 的寵物步驟。

技能編號不衝突：這份用 781～783。

### 主規格的列舉清單（2026-12-21 重併）

- skill-strikes「Attack skill levels can define a strike」的情境「Only the new skills have strikes」：清單加 skill-781（夾擊每一級都有出手設定；782、783、612 沒有）。對應 `JsonGameContentTests.Only_the_new_skills_have_strikes`，在 2.2 一起改。
- battle-turn-flow「Existing skills carry a provisional role and cooldown」：例外清單加 skill-781～783 與 `tier-two-tamer-skills`。對應 `OfficialSkillTests.NewSkillIds` 與它上方的註解、`Tests/Support/CustomContent.cs` 的 `NewSkillIds`，在 2.2 一起改。skill-612 是奧義、照前例不列；沒通過暫定規則就停下回報。
- **轉職條件加盜賊 Lv 3**（使用者 2026-12-21：「加盜賊 Lv 3」；取代本文件其他地方寫的「轉職條件不動」）：`jobs.json` job-17 的 `proficiencyRequirements` 改成樂手（job-9）Lv 3、再盜賊（job-8）Lv 3，順序照主規格 job-proficiency-levels 的通則（上一階在前）；`parentId` 仍是 job-9。已經是馴獸師的角色不動（條件只在轉職時檢查，Claude 的整理）。盜賊的進階路線會自動多一列馴獸師（job-routes-from-requirements 的規則，不用另外做）。主規格那條通則已經涵蓋，不用 MODIFIED；`Load_OfficialJobsCarryProficiencyRequirements` 的對照表 job-17 那一列跟著改。騎士不在這次。

### 和其他二階職業零件的關係（2026-12-21 重併）

規格 skill-effects「The tamer parts beside the parts of the other tier-two jobs」逐點寫了。下面是這次新定的（Claude 的決定、可改）：

- **延遲出手與追加出手的技能不能帶 `PetAssist`、`PetEntry`**（載入拒絕）：這兩個零件只走一般出手那一條結算路徑，不用替 `Land`、`FollowUpCast` 各做一套。這次的內容用不到。
- **對象是寵物的能力增減不能帶格鬥家的 `stacking`、不能是 `SkillActivationChance`**（載入拒絕）。
- **寵物補的一下不算主角的任何東西**：不觸發主角的追加技能、不替主角或寵物的 `stacking` 加層、不吃主角的下一擊／屬性／真實傷害份額；視為普通攻擊的技能可以帶 `PetAssist`，但那一下仍是寵物的。寵物自己有下一擊（`NextHit`）時，這一下會吃掉它（照「寵物的一下」算）。
- **對寵物的效果不算主角的增益**：不被合奏與安可放大、不被合奏計數、不算 `whileBuffed` 的「有增益」；只有馴獸師零件的輔助技能不擲安可。
- **怪物疊在寵物身上的毒隨倒下清空**，回場後從 0 層起；寵物排好的延遲出手倒下就沒了，回場也不會回來（主規格原有的規則）。
- **主角的淨化不解寵物身上的東西**；主角的救援不救寵物。

### 前六次審查留下的做法（實作時照做）

- **每條結算路徑都要有測試**：這次的零件只走一般出手（`Attack`）與輔助階段；`Land`、`FollowUpCast` 用載入拒絕擋掉，拒絕本身要有測試。受害對象四種（主角打怪、寵物打怪、怪打主角、怪打寵物）裡，寵物補的一下要確認怪物的反射、傷害上限、不屈、改扣 SP 都照「寵物的一下」走。
- **載入檢查寫在 `SkillPartRules`**，後台存草稿與預覽共用；拒絕例表每一列斷言自己那條規則的訊息片段，被更前面的規則先擋的列照實斷言那條訊息並回報。
- **JSON 明寫 `null` 和沒寫分開**：`alwaysHit`、`bonus` 寫成 `null` 要被拒絕（例表有列）。後台紀錄把 `null` 當沒寫是既有做法，不動。
- **數字的邊界**：有上限的欄位測上限與上限加一（`PetAssist.percent` 10000／10001、`PetRestore` 與 `PetRevive` 的 100／101、條件 100／101）；乘百分比後才四捨五入的地方先取到小數第 6 位；量是 0 或負數時不可算出負的結果。（2026-12-21 審查後改定：`PetRestore`、`PetRevive`、`PetAssist` 的百分比照既有 `Rescue` 的寫法直接乘完四捨五入、不先取小數第 6 位；補上非整數結果與「至少 1」的測試即可。`PetAssist` 的 bonus 乘在倍率上、只捨入一次，規格已照實作改。）
- **每一份倍率不低於 0**（咒術師那次的缺陷）：對象是寵物的百分比合計低於 −100 時那一份當 0。
- **狀態跟著對象存**：`PetRevive` 的次數、`PetAlwaysActs` 的回合、對寵物的增減，都要有「換一隻寵物／換一場戰鬥就重來」分得出來的測試。
- **後台表單要認得新欄位才能放內容**（1.10 已排在內容之前）；表單只在後端會接受的地方提供新欄位；StrictMode 下打開正式的 skill-781、782 確認欄位有值、原樣存回相同。
- **依賴真實圖片清單的前端測試**先把清單項目拿掉再測（`hasContentArt` 已是每次畫才查）。
- **沒有新零件的戰鬥，耗用的亂數不變**。
- **規格例子做不出來就停下回報**，不改成別的情況來測。

### 後台紀錄要排在內容之前

（2026-12-16 主對話查證後加。）後台以整檔轉換讀 `skills.json`：`ContentCodec` 設了 `UnmappedMemberHandling.Disallow`，`SkillRecord.cs` 的 `SkillEffectRecord`、`SkillConditionRecord` 是固定的 `JsonDerivedType` 清單，列舉不收未知值。內容檔只要出現一個後台紀錄不認得的效果種類、條件種類、列舉值或鍵，整檔就讀不進來——`SkillCodecTests.SkillCodec_RoundTripsContentFiles`（正式內容與 `TestContent` 兩個目錄都跑）與 `backend/EndlessBattle.Tests/Api/Admin/` 下用正式內容的測試會一起變紅，直到後台紀錄支援它。

所以任務的先後是：

- 1.1～1.9（Domain、載入、說明文字）：測試用自己組的內容，不把新零件寫進 `TestContent/skills.json` 或正式內容。`Pet`、`EntryRate` 是 Domain 的列舉，紀錄直接用它，加了值後台就認得，OpenAPI 與 `schema.ts` 在 1.1、1.2 當場重產。
- 1.10：後台紀錄的後端部分——五個新效果種類與一個新條件的紀錄型別、轉換、codec，連同 admin OpenAPI 與 `schema.ts`。做完才把新零件寫進 `TestContent`。
- 2.2：正式內容的四招，排在 1.10 之後。
- 3.2：表單，以及「正式內容的四招讀出再寫回不變」（要有 2.2 的內容才驗得了），排在 1.10 與 2.2 之後。

### 會變紅的既有測試

- `backend/EndlessBattle.Tests/Support/CustomContent.cs` 的 `NewSkillIds` 沒有 781～783 時，`ImportedSkills` 會多 3 招，三個寫死數量的測試變紅：`OfficialSkillValueNamesTests`（76、509、750）、`OfficialContentSnapshotTests`、`WogImportTests`（技能數那一列）。
- `backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs` 另有一份 `NewSkillIds`，`Every_skill_follows_the_provisional_role_and_cooldown_rules` 照舊技能的規則推類型與冷卻：skill-781（攻擊技能但沒有它認得的攻擊效果）、skill-782（冷卻隨等級變）不合規則，要加 781～783。skill-612 不在那份名單裡（只到 606）：新內容寫了 `"rounds": 0`、沒有條件、冷卻 0、類型輔助，照那條規則會過，不用加；做的時候跑一次確認，不過就加進去並回報。
- `TierOneJobSkillsTests` 的 `Other_jobs_keep_their_skills` job-17 那一列。
- `MissionTableTests`、`EncounterContentTests` 不受影響（任務與怪物不動）。
- admin：`SkillTarget`、`SkillStat` 是 admin OpenAPI 的 enum，`admin/src/content/skills/SkillEffectFields.tsx` 有 `Record<SkillTarget, string>` 與 `Record<SkillStat, string>`；加了 `Pet`、`EntryRate` 並重新產生 `admin/src/api/schema.ts` 後少鍵，`tsc` 會失敗。`SkillTriggerKind` 在遊戲 API，加 `PetRevived` 後 `frontend/src/api/schema.ts` 要重新產生。`scripts/check-api-types.sh` 會擋過期的文件與兩份 `schema.ts`，所以每個加 enum 值的任務要當場重新產生並補上 admin 的標籤，不能留到後台那一項。

## Implementation Contract

**行為**

- 規格 tier-two-tamer-skills 的表是內容的依據：四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-effects 新增的九條與修改的一條、pet-combat 修改的六條、battle-turn-flow 修改的一條是新零件與戰鬥規則的依據；每個情境與例子都要有測試。
- 沒帶寵物的戰鬥：事件與用掉的亂數和現在完全相同（帶著這些零件也一樣）。
- 倒下時的清除（「新零件六」第一步）做完時，所有既有戰鬥測試的事件與亂數不變。
- 載入檢查照 skill-effects「The tamer parts are refused where they are not supported」；錯誤是 `GameContentException`，訊息點名技能與等級。
- 技能說明文字（`SkillSummary`）照 skill-effects「Effect text describes the tamer parts」的表；句子是 Claude 擬的，與現有格式衝突時回報後改規格。
- 後台：技能紀錄與表單可以讀寫新零件與新條件。
- 戰報與舞台：照 adventure-screen 的兩條。

**介面**

- 內容欄位：`StatChange` 的 `target` 新值 `Pet`、`stat` 新值 `EntryRate`；效果種類 `PetAssist`（`percent`、可選 `alwaysHit`、可選 `bonus.petHitPointsAbove`／`bonus.percent`）、`PetEntry`（`rolled`）、`PetRestore`（`percentOfMaximumHitPoints`）、`PetAlwaysActs`（`rounds`）、`PetRevive`（`uses`、`percentOfMaximumHitPoints`）；`PetAssist`、`PetEntry`、`PetRestore`、`PetRevive` 的 `rounds` 只接受 0、正式內容寫出來；條件種類 `PetAbsentOrHitPointsBelow`（`percent`）。
- 戰鬥事件：技能事件的 `triggerKind` 多一個值 `PetRevived`，其餘形狀不變。
- 硬規則：遊戲規則只寫在 Domain（寵物步驟、登場率、回場都在 `WogBattle`／`SkillCaster`），Api 不做計算；內容只改 `backend/content/*.json`、用完整名稱；`backend/openapi` 與兩份 `schema.ts` 由 `dotnet build` 與 `pnpm generate:api` 產生，不手改；資料表、scaffold 產生檔、admin 路由不涉及（沒有 migration）。

**失敗時**

- 內容違反載入規則：載入失敗、後台寫入回 400 與載入訊息，草稿不變。
- 前端收到不認得的 `triggerKind`：照現有轉換層的做法拒絕；這次只需要認得 `PetRevived`。

**驗收**

- 規格差異的每個情境有測試；每個任務結束時 `./scripts/check.sh` exit 0（加 enum 值的任務當場重新產生 OpenAPI 與 `schema.ts`）。
- 平衡報告重存基準，回報 job-17 在各地點四個數字的變化（其他職業不該變，有變要說明）。平衡報告不帶寵物，所以 job-17 的數字只反映夾擊主角自己那一下。
- 實機：樂手熟練度 Lv 3、帶著寵物的角色轉成馴獸師，學三招、裝上，打一段冒險：職業頁顯示馴獸師；夾擊發動後寵物補一下；呼喚把寵物叫上場、替牠回血；戰報與舞台沒有錯亂（登場、回血、倒下後回場逐格看畫面並截圖，記下每一格實際出現的元素）；放回寵物再打一段，夾擊只有主角那一下、呼喚不發動；說明文字與規格的表一致；後台打開 skill-781 Lv 10 能看到並修改 `bonus`。

**範圍內**：job-17 的名稱與技能關聯、四招的內容、六個新零件與一個新條件（Domain、載入、說明文字、後台）、倒下時真的清掉效果、技能造成的登場與回場、`PetRevived` 事件與戰報、播放模型與舞台的回場、圖示匯入（圖到了才做）。
**範圍外**：職業特性、其他職業、job-17 的數值、立繪、舊技能內容、任務與怪物內容、存檔、寵物養成、平衡報告帶寵物、戰鬥動畫。

## Risks / Trade-offs

- [新零件比前三個二階職業多（六個加一個條件），而且改到剛封存的寵物步驟] → 任務一個零件一項、照順序做；決定怪物目標仍只走一處；每項都有「沒帶寵物時事件與亂數不變」的回歸。做的時候覺得太大，可以把不離不棄（`PetRevive`，任務 1.8、1.9）拆成下一個變更，其他三招不依賴它。
- [回場要先把「倒下時清效果」做實，動到 `SkillCaster` 的持續狀態] → 分成結構性與行為性兩個任務；結構性那一步以「既有測試的事件與亂數不變」為準。
- [排在職業線最後，動工時六條條文都被改過] → 任務 0.1 先重併，再動程式。
- [被暈眩的寵物照樣補夾擊那一下] → 照「不算寵物的行動」的規則得出來的結果，直覺上可能怪；列在未定事項。
- [呼喚 Lv 10 的 +25% 只管當回合，而回血多半發生在寵物 HP 低、活力沒過的回合，常常白給（只有夾擊補的那一下吃得到）] → 照機制成品原文做，屬平衡問題；列在未定事項。
- [獸欄清單的登場率不含默契的 +10] → 已知，見「新零件一」。
- [回場與技能造成的登場沒有專屬演出、同一個時間點] → 實機逐格看；不滿意再請 EBO-design 設計。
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
2. **（已定，2026-12-21 使用者：加盜賊 Lv 3）** 複合線的轉職條件：馴獸師要不要同時要求盜賊與樂手（現在只要樂手 Lv 3，騎士只要戰士 Lv 3）。
3. 沒帶寵物時夾擊照常發動、只有主角那一下，可以嗎（另一個做法是沒寵物就不發動）。
4. 技能叫出來的寵物當回合就行動並成為怪物的目標，可以嗎。
5. 同一次夾擊擲進場的寵物不補那一下，可以嗎。
6. 默契照「寵物的物理與魔法傷害 +N%」做，可以嗎。登場率的點數加在乘強度係數之後（和 `pet-raising` 的例子一致），但強度係數是 0 時仍然是 0（保住「太強叫不出來」），可以嗎。
7. 戰報句子「不離不棄！」與說明文字的寫法要不要調。
8. `jobTexts.ts` 的 job-17 改成 `Tamer` 與新的一句介紹，可以嗎；job-10 還是 `Berserker`／狂戰士，要不要另外補。
9. 夾擊裡寵物補的那一下不觸發任何命中後的效果（寵物的斬殺、累加、命中後技能，主角的 `onHit` 與劍意）。機制成品的示意通則（`interactions.py`）原文：追加攻擊「能（觸發『命中時』的效果），但不能再引出另一個追加攻擊」。要不要改成照通則（和迴響一致）。
10. 不離不棄回場的那一回合寵物不再行動，只有回合開頭被持續傷害打倒時同回合才擲活力。機制成品的備註原文：「回到場上的那一回合照常擲活力。」這個讀法對嗎。
11. 獸欄清單顯示的登場率不含技能加成（默契 Lv 5 時清單 26%、戰鬥中 36%），可以嗎。
12. 回場沒有專屬演出（一行戰報加現有的倒下與登場，同一個時間點）；技能造成的登場不佔一個動作（和施放或主角那一下同一個時間）。要不要請 EBO-design 設計，或讓技能造成的登場也佔 0.5 秒。
13. 被暈眩的寵物照樣補夾擊那一下，可以嗎。
14. 呼喚 Lv 10 的「這個回合寵物傷害 +25%」在寵物這回合沒動時幾乎白給，要不要改成持續到下一回合。
15. 套用順序「寵物自己的 → 主角 `target: Pet` 的 → 主角 `OwnSide` 的 → 怪物的」、安可不加倍 `target: Pet` 的增減、主角加在寵物身上的效果不因寵物倒下而結束、寵物自帶的 `Endure`／`Rescue` 先算，可以嗎。

## 給主對話

- `pet-raising` 的文件（proposal、design）沒有提到 `tier-two-tamer`：要補上「兩者不能同時做、後做的對齊」，以及登場率加成最後要寫進 pet-combat「The pet's entry is rolled once a round until it enters」同一條、強度係數是 0 時不加。
- 機制成品（「EBO 遊戲機制」，來源 `.design-work/work/mechanics`）要回頭更新：
  - `pages.py` 寵物改版頁的默契還是舊稿（「Lv 5 加登場機率，Lv 10 墊高活力」），`skilldata.py` 是 5 級、沒有墊高活力。
  - `pages.py` 能力頁與參考表還寫「獸師」。
  - 做完後把這份定下來的規則寫回去：登場率點數的加法與係數 0、夾擊補的那一下不觸發命中後效果（或使用者改成照通則）、不離不棄回場那一回合的行為、呼喚的「3 回合」寫法、`interactions.py` 把寵物補的一下歸為追加攻擊的那一列。
- `frontend/src/game/jobTexts.ts` 的 job-10 還是 `Berserker`／狂戰士（劍士改名時沒動），不在這次範圍。
- 四張技能圖示要請 EBO-design 產（skill-781、782、783、612）。


### 審查後補的規則（2026-12-21，Claude 的決定，可改）

回場是在記下倒下事件的當下完成的，所以「把寵物打倒的那件事」後面還沒結算的部分要當成寵物仍然倒著：不斬殺、不反射、不觸發寵物的低血回復、怪物不因為「目標還站著」得到追加出手；同一步驟裡其他到期的持續傷害與延遲出手不落在牠身上；怪物加在寵物身上的封鎖跟著其他效果一起結束；怪物原本瞄準寵物的延遲出手改打主角；寵物在自己的出手或追加出手裡被反射打倒，這次行動剩下的下不打、等出手打完的效果不生效。回場後立刻重算三方的能力值。規格 skill-effects「Returning a fallen pet」第二段。

不處理（記為已知限制）：回合中途才由 `PetEntry` 登場的寵物，這回合沒有擲隨機屬性、也不放 `RoundEnd` 技能——牠這回合本來就不行動，下一回合起正常。
