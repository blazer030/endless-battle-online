## Context

現況（2026-12-15、12-16 讀內容與程式確認；標「推測」的是沒有實測的）。2026-12-20 祈禱師、吟遊詩人、魔導師、格鬥家都已封存，主對話以當時的主規格重併了這份：三條 MODIFIED 重新對過主規格全文（只有 job-proficiency-levels 的情境把 job-10 寫成舊名，已改回劍士）、補了兩條列舉清單的 MODIFIED（見「主規格的列舉清單」）、補了新零件和前四個職業零件的關係（見「和祈禱師、吟遊詩人、魔導師、格鬥家零件的關係」）；同一天確認 job-18、skill-613、skill-791～793 在內容、測試、前端、後台、工具與主規格都沒有被用到，下面點名的既有測試都還在、名稱沒變，正式內容的怪物是 451 隻（下面寫的 457 是寫提案當下）。這份排在 tier-two-priest → bard → mage → fighter 之後、tier-two-hexer 與 tamer 之前實作；下面講內容的句子是寫提案當下的樣子，前四份做完後職業還是同一批（它們不加職業），技能會多、現有二階職業的欄位會變，所以任務一律寫「以動工時的檔案為底」，不依賴下面的數量。

- 職業：`backend/content/jobs.json` 的職業是 job-6～job-17，沒有元素劍士，job-18 沒有被用到。內容、後端、前端、admin、工具與主規格裡都找不到 `job-18`、`skill-613`、`skill-791`～`skill-793`。其他提案用的編號也查過、沒有重疊：741～743（魔導師）、751～753（樂手線）、761～763（鬥士）、771～773（牧師線）、781～783（馴獸師）、801～803＋skill-614＋job-19（咒術師）。動工前再確認一次這五個編號沒有被占用。
- 轉職條件已經能要求多個職業：`JobDefinition.ProficiencyRequirements` 是清單，`JobChange.Evaluate` 逐筆檢查、每個沒達到的各回一個 `PROFICIENCY_LEVEL_TOO_LOW:<jobId>`；載入檢查（`ProficiencyRequirement.FindProblem`）只擋自己、不存在、重複與等級範圍。規格 job-change 已有情境「A job that requires two jobs」。`parentId` 是單一值，二階必填（`JsonGameContent.ValidateJob`）。
- 騎士（job-11）現在的設定：`parentId` job-6、`proficiencyRequirements` 只有戰士 Lv 3，沒有樂手。機制成品寫騎士「從戰士系改成戰士＋樂手」，內容還沒跟上；不在這次處理。
- 屬性：玩家進戰鬥是無屬性（`CombatBridge` 填 0），只有技能效果 `AttackElement`、`DefenseElement` 讓施放者在效果期間用指定的屬性攻擊或防禦（`BattleModifiers.AttackingAs`／`DefendingAs`），`ElementAdvantage` 在剋制時把倍率再放大；相剋表（`ElementTable`）是剋制 1.2、被剋 0.8、任一方無屬性 1.0。這些規則都在主規格（combat-formulas「Players and equipment have no element」）。屬性只能寫固定的一種（內容檔 `Earth`～`Poison`），沒有隨機。正式內容 457 隻怪物全部有屬性（1～6 各 72～81 隻），沒有無屬性的怪。
- 機制成品「戰鬥流程的調整」的屬性一節：「屬性是元素劍士線的特色：元素共鳴讓攻擊隨機附上屬性、元素護體讓防禦每回合隨機換屬性」標示已定；「哪些怪物改成無屬性」標示待定（不影響這次）；「攻擊與防禦隨機帶上屬性（可排除劣勢屬性）」列在要新增的能力、現況「還沒」。
- 兩面的出手已經有：`StrikeSource.BothDamage` 加 `physicalPercent`、`magicPercent`（規格 skill-strikes「A two-sided entry deals physical and magic damage in one hit」）。兩面的普通攻擊（`normalAttack` `Both`）也已經有：寫提案當下 job-15、16、17 的內容就是 `Both`。機制成品 2026-12-13 的決定是「改版後只有元素劍士的普通攻擊是兩面」，那是目標、不是現況；那三個職業要不要改由它們各自的提案處理，不在這次。
- 發動條件只有 `Chance`、`HitPointsBelow`、`HitPointsBelowOpponent`、`StatAbove`，沒有看 SP 的。
- 「下一次出手」現在只有迴避觸發的 `GuaranteedStrike`（作用在下一次行動的每一下，不是一下，也不能加傷害）。
- 出手的類型可以整份是真實傷害（`damageType` `True`），不能只轉一部分。
- 回復最大 SP 的百分比（`Restore` 的 `percentOfMaximum`）、常駐減傷（`DamageReduction`）、自己傷害的百分比增減（`StatChange`）都已經有。戰士的鐵壁（skill-702）用的是 `Physical` 的常駐減傷；`Any` 的常駐減傷正式內容還沒有技能在用，所以排了一條前提測試（任務 3.1）。
- 職業相關的畫面：職業列表每一階是一欄可捲動的清單（`JobList`），不限個數；職業詳細逐筆列出熟練度條件，規格 character-screen 已有兩個條件的情境。立繪、頭像位置等量圖的常數（`portraitFigure.ts`、`jobPages.ts`、`characterScreen.ts`）沒有的職業用預設值。職業英文名與介紹寫在 `frontend/src/game/jobTexts.ts`，它的測試要求英文名是一個單字。
- 圖：內容圖的類別有 `portraits`、`job-icons`、`job-scenes`、`job-backgrounds`、`job-seals`、`skills` 等（`contentAssets.ts`），清單裡沒有的鍵回傳該類的佔位圖。`job-seals` 只有一階職業有，二階沿 `parentId` 用一階的章。遊戲裡沒有「戰鬥圖」這個類別，冒險舞台用的是立繪。
- 後台：職業列表有「新增」，職業表單已經能編輯這次用到的所有職業欄位。技能紀錄的屬性用 `ContentElement`（None 與六個屬性），和怪物的屬性共用同一個列舉。遊戲的 OpenAPI 文件沒有技能零件的型別，只有 admin 的文件有。
- 後台讀技能是整檔一次轉成紀錄、不認得的零件會讓整檔讀不出來（讀程式確認，沒有實跑）：`SkillCodec.Read` 用 `ContentFileJson`（不允許多出來的鍵、列舉只收名稱）把 `skills.json` 整個轉成 `SkillRecord`，條件、消耗、效果是以 `kind` 區分的固定清單（`[JsonDerivedType]`），出手調整的 `kind` 與效果的 `element` 是列舉。內容檔只要有一筆不認得的條件種類、效果種類、調整種類、`element` 值或多出來的鍵，就丟 `GameContentException`（「skills.json 無法轉換成紀錄」），沒有逐筆略過。讀技能紀錄的不只技能端點：存怪物（`MonsterSkillCheck`）與存職業（`JobMasterySkillCheck`）也會讀全部技能。用正式內容跑的測試有 `SkillCodecTests.SkillCodec_RoundTripsContentFiles`（目錄清單含 `backend/content`）、`AdminSkillTests` 二十條左右（`new AdminContentDirectories(OfficialContent)`）、`AdminContentUpdateTests`，以及存怪物、存職業的後台測試。遊戲載入走另一條（`JsonGameContent`＋`SkillPartsReader`），所以內容先進去時遊戲的測試會過、後台的測試會紅。
- 平衡報告：對 `content.AllJobs` 每個職業各跑一輪，新職業會自動多一組列；參考角色的能力總和（`StatTotal`）是「所有職業」成長期望值的平均，多一個職業會讓每個職業的參考能力跟著變。
- `tools/content-sheet` 照內容檔的鍵動態產生欄位（封存的變更 remove-character-and-equipment-elements 的 design 已確認），新零件的鍵不需要改工具（推測：巢狀在效果裡的新鍵同樣適用，任務裡用一次匯出再匯入確認）。

技能表的數字來自機制成品（`.design-work/work/mechanics/skilldata.py`），是 Claude 擬的示意值，沒有模擬過（規格三張表與成品逐格對過，一致）；學習金額沿用已經做完的二階職業那一套。新職業的職業數值機制成品沒有，是 Claude 照同階職業擬的。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- 內容多一個二階職業元素劍士（job-18），戰士與術士的熟練度都到 Lv 3 才能轉。
- job-18 教元素斬、元素汲取、元素護體，練滿拿到元素共鳴；戰鬥中照說明生效。
- 四個新零件做成通用的，玩家、怪物、寵物都能用，後台可以編輯，技能說明文字會描述。

**Non-Goals:**

- 其他職業與它們的技能不動：動工時內容裡已有的每個職業，數值與轉職條件都不變（騎士的轉職條件要不要補上樂手、job-15～17 的普通攻擊要不要改，都不在這次）。
- 風水師（job-13）照舊教魔劍、魔盾、屬性迫害；這些固定屬性的技能不改。
- 數值平衡不在這次：新職業的數字與技能數字都是暫定值，等怪物重調後一起看。
- 不改轉職規則、不加第二個上一階職業：`parentId` 維持單一值。
- 不改任何畫面的版面，沒有畫面設計稿；戰鬥畫面不顯示目前抽到的屬性，不做新的演出。
- 不加戰鬥事件、不改遊戲 API 的回應形狀。
- 沒有資料表變更、不清存檔。
- 遊戲裡沒有戰鬥圖這個類別，這次不新增；元素劍士的戰鬥圖照設計那邊「一次一個職業」的流程另外產，不在這個變更驗收。
- 怪物與寵物的內容不使用新零件（只確認它們能用）。
- 三階的符文劍士不在這次。

## Decisions

### 職業編號與上一階

新職業用 job-18（job-19 留給另一份提案的咒術師）。`parentId` 填 job-6（戰士）：這個欄位在程式裡的用途是——後端只有平衡報告（`BalanceReportService`）沿它找一階祖先的起始 HP、SP（建角只能選一階職業，用不到它）；前端的職業詳細用它列「前一階職業」與「進階路線」（`candidate.parentId === job.id`）；二階沿它用一階的印章。能不能轉職只看 `proficiencyRequirements`，那裡寫戰士 Lv 3、術士 Lv 3 兩筆（內容順序：戰士在前）。

結果：元素劍士出現在戰士的「進階路線」，不出現在術士的；職業詳細的「前一階職業」只列戰士，印章用戰士的。這是 Claude 的決定（主能力定為力量，所以掛在戰士底下）；要讓它同時出現在術士的進階路線，得改規格 character-screen 的「進階路線」規則，另開變更。

### 職業數值是暫定值

機制成品沒有元素劍士的職業數值，下表是 Claude 照同階職業擬的（規格 tier-two-elemental-swordsman「job-18 is 元素劍士, a second-tier job of 戰士 and 術士」是依據）：

| 欄位 | 值 | 怎麼來的 |
| --- | --- | --- |
| `mainStat` | Strength | 路線是力量＋智力，主能力只能填一個 |
| 成長（每級） | 力量 2–4、智力 2–3、敏捷 1–1、精神 1–2、HP 40–60、SP 6–10 | 四項能力的中間值加起來 8，和其他二階相同；HP、SP 介於劍士與魔導師之間 |
| 傷害 | 權重 力量 0.9＋智力 0.9；物理加乘 0.6、魔法加乘 0.6；穩定度 70；普通攻擊 `Both` | 兩面各打一份（機制成品 2026-12-13：元素劍士的普通攻擊是兩面）；兩份合計略高於單面職業，因為每一份各過一次護甲 |
| 戰鬥值權重 | 命中 力量 0.3＋敏捷 0.7；物理護甲 力量 0.15；魔法護甲 智力 0.1＋精神 0.1；其餘是預設 | 機制成品「填表的原則」：會打物理、主能力不是敏捷的職業命中摻主能力 |
| 暴擊傷害 | 物理 150、魔法 140 | |
| 補正 | 力量 +10%、智力 +10% | |
| 熟練度門檻 | 4000／6000／9000／13000／18000 | 和每個職業相同 |
| 熟練度獎勵 | Lv 1、3、5 力量 +15；Lv 2、4 智力 +15 | 已做完的二階職業是主能力 +15 × 5，這裡兩邊輪流 |
| 奧義 | skill-613 | |

主規格 combat-formulas 與 character-stats 各有一張列出職業的數值表。這次不改那兩條：它們列的職業照樣成立；job-18 的數字寫在自己的規格裡，規格只寫「其他職業的值不變」、不寫職業數量（Claude 的決定、可改）。這樣不管這份和咒術師誰先封存，都不會整條蓋掉對方加的那一列，也不用因為多一個職業回頭改數字。

主規格有兩句話在 job-18 加入後不成立，各用一條 MODIFIED 改掉，以主規格那一條的全文為底、只動那一句（Claude 的決定、可改）：

- job-proficiency-levels「Job content carries level costs and proficiency requirements」：「every second-tier job SHALL require level 3 of its parent job」後面補上「由兩個一階職業轉來的二階職業，在上一階之後再要求另一個職業 Lv 3」，情境多核對 job-18 的兩筆。句子寫成通則，咒術師（job-19）加入時不用再改這一條。
- job-mastery-rewards「Jobs define five level bonuses and an optional mastery skill」：「every one of the 12 jobs」改成「every job」，不寫數量。

英文名用 `Spellblade`（一個單字，配合 `jobTexts` 測試與現有職業的寫法），介紹一句。這是 Claude 的決定。

### 技能編號

| 編號 | 技能 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| skill-791 | 元素斬 | 主動 | 攻擊 | 10 |
| skill-792 | 元素汲取 | 主動 | 輔助 | 10 |
| skill-793 | 元素護體 | 被動 | 輔助（常駐） | 5 |
| skill-613 | 元素共鳴 | 被動 | 輔助（常駐） | 1 |

二階每個職業留 10 個編號，元素劍士用 791～799。奧義用 skill-613（到 skill-612 為止是現有職業的，skill-614 留給咒術師）。

### 元素斬：兩面的出手加兩個效果

一筆出手，來源 `BothDamage`、1 下，`physicalPercent` 與 `magicPercent` 是該級的百分比。兩份各判各的（物理擲命中、魔法必中），算一擊，這是現有規則。

Lv 5 起加一個效果 `ElementAdvantage` 20%（只在發動的那一回合）：剋制時倍率從 1.2 變 1.44，就是「有屬性優勢時兩份再提高 20%」。這是現有零件。

元素斬自己不帶屬性，所以 Lv 5 的加成只有在自己身上有攻擊屬性時才有用——現在唯一的來源是奧義元素共鳴（熟練度 Lv 5 才有，而且要裝在被動欄）。機制成品就是這樣排的（「屬性是元素劍士線的特色：元素共鳴讓攻擊隨機附上屬性」），照做；見 Open Questions。

Lv 10 在出手加調整 `TrueDamageShare` 30%。

實作時先用測試確認「攻擊技能同一級的 `ElementAdvantage` 會算在這一招的出手上」，不是的話回報，在這個變更裡補上。

### 新零件一：一部分轉成真實傷害（`TrueDamageShare`）

出手一筆的調整：`{ "kind": "TrueDamageShare", "percent": 30 }`。

- 這一筆打中的每一份：護甲前的傷害（暴擊、屬性、追加傷害都算完）裡 `percent`% 是真實傷害，不過護甲、魔法抵抗、減傷；其餘照原本的類型過護甲、魔法抵抗與減傷。兩部分各自算完再加起來。
- 事件裡這一份的類型不變（物理還是物理），數字是兩部分的合計；不加新欄位。
- 反射照整份護甲前的傷害與這一份原本的類型算，單次傷害上限照合計算，都不特別處理。
- 不能有機率、不能看對手 HP，不能放在整份已經是真實傷害的一筆。
- 邊界（Claude 的決定、可改，規格各有例子）：`percent` 是 1～100、可以有小數，和 `IgnoreArmor` 同一套；其餘的部分是 0 時（100%，或四捨五入後沒剩）不過護甲——現有的護甲算法對 0 也會回 1，不跳過會憑空多 1 點——也不擲魔法抵抗，這一份就是真實的那部分；其餘大於 0 時耗用的亂數和沒有這個調整時一樣。

沒有做成「另外多一份真實傷害」：那樣一下會變三份，以一擊為單位的效果（下一擊、反射）都要另外定規則。

三階符文劍士的「其中 30% 轉成真實傷害」會用同一個零件。

### 新零件二：發動條件「SP 低於」（`SkillPointsBelow`）

`{ "kind": "SkillPointsBelow", "percent": 50 }`：發動前的 SP × 100 低於 `percent` × 最大 SP 才成立。和 `HitPointsBelow` 同一類：不擲骰，不成立時不擲機率、不耗亂數。

### 新零件三：下一擊（`NextHit`）

`{ "kind": "NextHit", "damagePercent": 30, "alwaysCritical": true }`，兩個欄位至少要有一個。只能放在輔助技能有發動條件的一級。

- 發動時生效，等到自己丟出下一擊——普通攻擊的一下，或攻擊技能出手的一下——就套在那一下上、然後結束，不管那一下有沒有打中。
- 兩面的一下（元素劍士的普通攻擊、元素斬）算一擊，物理與魔法兩份都吃得到（機制成品的備註）。多段的招只有第一下。
- `damagePercent`：普通攻擊的那一下，每一份的傷害上下限 ×（1＋百分比）、四捨五入後再擲，追加傷害不乘。技能出手的那一下，這個倍率和那一筆的 `DamageMultiplier`、`DamagePerSkillPointSpent` 相乘，套在現有程式套這兩個調整的同一個地方（來源是普通攻擊的一筆，現有做法是擲完才乘百分比，就照那個做法一起乘）——不另外定一套先後（Claude 的決定、可改）。
- `alwaysCritical`：照出手調整 `AlwaysCritical` 處理（不受暴擊上限與對手暴擊抵抗影響）。
- 被暈眩的那一次沒有丟出任何一下，效果留著。這和 `GuaranteedStrike`（被暈眩算用掉）不同，是 Claude 的決定：說明寫的是「下一擊」，沒出手就不該用掉。
- 追加出手（迴響那一類）、寵物的出手、反射都不吃也不用掉它。
- 還沒用掉時再發動一次，只是換成新的，不會疊。不同技能的 `NextHit` 同時生效時都套在同一下：傷害百分比相加。
- 不算持續中的效果：技能冷卻結束就能再發動。也因為不是持續中的效果，合奏（`BuffAmplify`）不放大它，只有 `NextHit` 的技能也不算進合奏的招數（Claude 的決定、可改；現有程式只放大持續中技能的能力增減、減傷與持續回復，照它）。
- 沒有 `rounds` 這個欄位（它不是照回合數結束的），寫了就拒絕。
- 被沉默時效果留著，沉默中丟出的普通攻擊照樣吃到、用掉（沉默只擋技能發動）。
- 普通攻擊被 `MultiHit` 變成好幾下時，和多段的招一樣只有第一下。

元素汲取在輔助階段發動，同一回合自己的出手就是「下一擊」：有攻擊技能可放就是那一招的第一下，否則是普通攻擊。

沒有擴充 `GuaranteedStrike`：它綁迴避觸發、作用在一整次行動，語意不同。

### 新零件四：隨機屬性（`element` `Random`）

沿用現有的 `AttackElement`、`DefenseElement`，`element` 多一個值 `Random`，並可加 `excludeDisadvantaged`：

`{ "kind": "DefenseElement", "element": "Random", "excludeDisadvantaged": true, "rounds": 0 }`

- 只能放在常駐的一級，技能的時機要是出手前（`BeforeAttack`），`rounds` 0，不能帶 `when`、`trigger`、`whileHitPointsBelow`、`extension`、`openingRounds`，不能放在 `onHit`。固定屬性的效果不能寫 `excludeDisadvantaged`（寫 false 也拒絕，內容檔不留沒有作用的鍵）。
- 每回合擲一次：在寵物步驟之後、輔助階段之前（規格 battle-turn-flow 回合順序的第 6、7 步之間），順序是玩家、在場的寵物、怪物；同一方先擲攻擊屬性、再擲防禦屬性。擲到的屬性整個回合有效，用法和固定屬性完全一樣。
- 候選是六個屬性；`excludeDisadvantaged` 時拿掉劣勢的那一個——攻擊屬性拿掉「打對手是 0.8 的」，防禦屬性拿掉「被對手打是 1.2 的」。對手的屬性看牠進戰鬥時的屬性（怪物是資料的屬性，寵物是物種的屬性，玩家是無屬性），不看對手技能給的屬性；對手無屬性就不拿掉任何一個。怪物的對手是牠這一回合的目標（寵物步驟決定的那一個）：目標是寵物就照寵物的屬性排除，和現有「打在寵物身上用寵物的屬性」一致。擲完之後目標倒下（例如寵物被打倒、追加出手改打玩家），這一回合照用已經擲到的屬性，下一回合再照新的目標擲（Claude 的決定、可改）。
- 不在場的寵物不擲。被沉默照擲、照生效（常駐技能本來就不受沉默影響）。
- 用戰鬥的亂數擲；沒有這種效果的戰鬥不多耗亂數，結果和現在一樣。
- 不記事件：攻擊事件原本就帶 `elementMultiplier`。

做成現有效果的一個值而不是新的效果種類，combat-formulas「玩家只有在 `AttackElement`、`DefenseElement` 生效時才帶屬性」這一條就不用改。

「每回合」而不是「每次攻擊」擲：機制成品寫元素共鳴是「攻擊時隨機附上」、元素護體是「每回合」。兩個都用每回合，是 Claude 的決定——現在一回合只出手一次，結果相同，規則只要一套。

同一方同時有好幾個同類的屬性效果時（固定或隨機），技能順序在後的蓋過前面的——這是現有程式的做法（`ApplyComposed` 依欄位順序後蓋前），這次寫進規格。被蓋過的隨機效果照樣擲一次（耗用的亂數只看裝了什麼，不看誰蓋過誰）。實作時先用測試確認現況確實是後蓋前，不是的話停下回報。

後台紀錄的屬性（Claude 的決定、可改）：`AttackElement`、`DefenseElement` 兩種效果紀錄的 `element` 改用自己的列舉（六個屬性名稱加 `Random`，暫名 `SkillEffectElement`），怪物紀錄的 `ContentElement` 不動。比較過另一個做法「在 `ContentElement` 加 `Random`，再讓怪物的載入與存檔拒絕它」：那樣怪物的 API 文件與後台怪物表單的型別都會多出一個不能用的值，要多寫一條拒絕規則、多濾一次選項。分開之後怪物這邊完全不用改，怪物紀錄寫 `Random` 照「不認得的值」回 400。效果的屬性本來就不該是無屬性（後台表單現在就把 None 濾掉）；改型別後效果紀錄寫 `None` 會在解析時被拒絕——實作時先用測試確認現況寫 `None` 的結果，現況是「接受並存檔」的話停下回報。2026-12-20 EBO-dev 實測：現況是 200、寫進草稿、回 `valid: false`「…的屬性無法辨識：None」（讀內容檔本來就拒絕）。主對話決定照改（Claude 的決定、可改）：改成解析時 400、草稿不變，和其他壞掉的技能零件一致；正式內容與後台表單都寫不出 `None`，沒有既有資料受影響。規格 content-draft 補了一句與情境「An effect cannot have no element」。

Domain 這邊，效果的屬性現在是一個整數（`AttackElementEffect(int Element, int Rounds)`）。先做一次結構性重構把它換成能表示「固定的一種」的小型別、行為不變（任務 1.1，單獨的 refactor commit），再在上面加「隨機」。

### 元素護體與元素共鳴：隨機屬性加現有零件

- 元素護體：`DefenseElement` `Random`（Lv 5 加 `excludeDisadvantaged`）＋常駐 `DamageReduction`（`Any`，該級百分比；鐵壁用的是 `Physical`，`Any` 的常駐正式內容還沒人用）。Lv 1～4 可能抽到被對手剋制的屬性，那一回合被打是 1.2 倍；也可能抽到剋制對手的，被打 0.8 倍。六選一，平均下來不賺不賠。
- 元素共鳴：`AttackElement` `Random`、`excludeDisadvantaged`＋自己的 `PhysicalDamage`、`MagicDamage` 各 +20%。機制成品寫「所有傷害提高 20%」，這裡做成兩種傷害各 +20%，是 Claude 的決定：技能的傷害都從這兩個值算，不需要新零件；持續傷害、反射這些不從傷害值算的不受影響。

實作時先用測試確認「常駐、`Any` 的 `DamageReduction`」與「常駐、自己的 `PhysicalDamage`／`MagicDamage` 百分比增減」現在就能用。

### 元素汲取：條件、回復與下一擊

條件只有 `SkillPointsBelow` 50（沒有機率條件，成立就放；只有不擲骰條件的一級是現有規則允許的寫法，仍算「有條件」的一級）；沒有消耗；效果 `Restore`（`SkillPoints`、`percentOfMaximum`）；Lv 5 起加 `NextHit`。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的元素護體：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和已經做完的二階職業相同。

元素斬是 `Chance` 100（冷卻結束、SP 夠就放）。

### 說明文字

`SkillSummary` 新增的句子照規格 skill-effects「Effect text describes the elemental swordsman parts」與 skill-strikes「Part of a hit can be true damage」的例句；例句照 `SkillSummary` 現有的用字擬的（「HP 低於 80%」「必定暴擊」「攻擊屬性轉為地」）；和現有用字不合時停下回報，由主對話改規格。

四招的 `description`（一句情境文字、不寫操作說明）與職業介紹定稿在規格 tier-two-elemental-swordsman「The job pages and the skill pages name 元素劍士」的表，都是 Claude 擬的、可改。

### 圖

- 技能圖示四張（skill-791、792、793、613），由 EBO-design 產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。
- 職業圖五張：`portraits/job-18-male`、`portraits/job-18-female`、`job-icons/job-18`、`job-scenes/job-18`、`job-backgrounds/job-18`（規格與匯入流程見 `docs/art/README.md`）。印章沿用戰士的，不用新圖。立繪照現有流程（Gemini、女性版另外設計服裝身形）。匯入立繪後照 `docs/art/README.md` 量 `figureBounds`、`feetOffsets`、`headCenters`、`detailPortraitLefts` 補進前端的對照表；沒補時用預設值、位置可能偏。
- 戰鬥圖（Q 版貼紙風、Gemini 動作圖→Codex 重畫的流程）只產出、收進素材庫，不接進遊戲。
- 圖到之前畫面顯示該類的佔位圖（立繪是職業圖示加「立繪待補」），不擋其他任務，**也不擋封存**（Claude 的決定、可改，和咒術師的提案同一種寫法）：規格條文寫成「圖交付時照該類規格匯入；清單裡沒有的時候顯示佔位圖」，不要求清單一定要有這九張。佔位圖的行為在職業內容與技能內容的任務裡用測試確認（不放在等圖的任務裡）；驗收時還沒到的圖，由主對話在 `.spectra/todos.json` 記一筆，圖的任務就算完成。寫提案當下二階職業的立繪只有 job-11-female 一張，其他二階都是佔位圖，所以這不是新的狀況。

### 主規格的列舉清單

格鬥家那次的教訓：主規格有幾條「列出全部、其餘都不是」的清單，新技能進內容時照規格寫的測試會紅。2026-12-20 把主規格搜過一遍，這份會碰到的有兩條，各用一條 MODIFIED、以主規格全文為底只加自己的編號：

- skill-strikes「Attack skill levels can define a strike」的情境「Only the new skills have strikes」：清單加 skill-791（元素斬每一級都有出手設定；skill-792、793、613 沒有）。對應測試 `JsonGameContentTests.Only_the_new_skills_have_strikes`，在 3.3 一起改。
- battle-turn-flow「Existing skills carry a provisional role and cooldown」：例外清單加 skill-791～793 與 `tier-two-elemental-swordsman`。對應 `OfficialSkillTests.NewSkillIds` 與它上方的註解（和 `Tests/Support/CustomContent.cs` 的 `NewSkillIds` 是兩個地方），在 3.3 一起改。skill-613 是奧義，照前例（skill-608～612）不列，照暫定規則應該仍通過；沒通過就停下回報。

沒有改的（Claude 的決定、可改）：combat-formulas 與 character-stats 的職業表寫「each of the twelve jobs」，表裡列的十二個照樣成立（見「職業數值是暫定值」）；balance-report「One entry per job and base stat」與 content-assets「Report counts」的「12 jobs」是假設的例子，不是在講正式內容。對應的測試如果拿正式內容算數量，照「測試與任務的排法」改成不寫死，並回報。

### 和祈禱師、吟遊詩人、魔導師、格鬥家零件的關係

規格 skill-effects「The elemental swordsman parts beside the priest, bard, mage and fighter parts」逐點寫了，大多是把現有定義套過來；下面三點是這次新定的（Claude 的決定、可改）：

- **延遲出手不吃也不用掉下一擊**：延遲出手在回合開頭落下、不是行動裡丟出的一下，和追加出手同一種處理。理由：元素汲取在輔助階段放，要強化的是同一回合自己行動的那一下；如果被暈眩留到下一回合，不該被開頭落下的隕星吃掉。發動延遲技能的那一次行動照打的普通攻擊，是行動裡的一下，吃得到、也用掉。
- **擲到的屬性留到下一次擲之前**：延遲出手在第 2 步落下，這一回合的屬性要到第 6、7 步之間才擲，所以那一下雙方都用上一回合擲到的屬性。和魔導師定的「效果最後一回合，落下時還算」同一個道理；實作上就是不在回合開頭清掉擲到的屬性。
- **一部分轉真實傷害遇到魔力盾**：改扣 SP 照整下的合計（真實的部分也一起分）；改用另一種護甲只影響其餘的部分，真實的部分不過護甲。

其餘各點（視為普通攻擊的一筆只有第一下吃下一擊、夾在中間的追加出手不吃；吃到下一擊的那一下照常加層或歸零；下一擊與隨機屬性不算「有增益」；合奏與安可都不放大；淨化解不掉；照傷害比例回復的用含真實部分的傷害；SP 低於看當下的 SP）都是現有定義的直接結果。

### 護甲前傷害不大於 0 的一份不切分（2026-12-21，Claude 的決定、可改）

審查發現「一部分轉真實傷害」在護甲前傷害是 0 時（例如只有物理傷害的一方用兩面出手，魔法那一份是 0）規格沒寫清楚、負數時會算出負的傷害。定成：護甲前傷害 ≤ 0 的一份整個調整不作用，照沒有調整的流程走（得 1、魔法照擲抵抗、耗用的亂數相同）。比較過「0 得 0、不擲」（會出現打中卻是 0 的一份，和整份真實傷害保底 1 對不上）與「不過護甲但保底 1」（多一條只為 0 存在的規則）。

### 前四次審查留下的做法（實作時照做）

祈禱師、吟遊詩人、魔導師、格鬥家四次審查抓到的問題，這份有同樣的風險：

- **每條結算路徑都要有測試**：一下的結算有 `Attack`、`Land`（延遲出手）、`FollowUpCast`（追加出手）三條。下一擊在三條路徑各一條測試（`Attack` 吃到並用掉、`Land` 與 `FollowUpCast` 不吃也不用掉）；`TrueDamageShare` 在三條路徑各一條（三條都要拆）；隨機屬性在 `Land` 用上一回合的屬性一條。
- **載入檢查寫在 `SkillPartRules`**，後台存草稿與預覽才會共用；每一種拒絕的測試要斷言自己那條規則的訊息片段，不能只斷言「技能名稱 第 n 級」（格鬥家那次有好幾列其實被別條規則先擋、分支刪掉測試也不會紅）。被更前面的規則先擋的列，照實斷言那條的訊息，並回報哪些分支因此到不了。
- **JSON 明寫 `null` 要和沒寫分開**：新的布林欄位（`alwaysCritical`、`excludeDisadvantaged`）寫成 `null` 要被拒絕，不能當成沒寫（格鬥家的 `countsAsNormalAttack` 中過）；各加一列。
- **數字的邊界**：`damagePercent` 上限 1000、回合數相加之類的地方不要溢位；有上限的欄位測上限與上限加一。
- **後台表單要認得新欄位才能放內容**：admin 有測試把正式的 `skills.json` 經表單來回轉一次，表單不認得新欄位時會紅。任務 2.1 已經把「標籤與原樣帶過新欄位」排在內容之前；如果還是紅，把 4.1、4.2 需要的最小部分提前，並回報。
- **後台不給存不了的選項**：表單只在後端會接受的地方提供新欄位（`NextHit` 只在輔助技能有條件的一級、`Random` 只在常駐的一級、`excludeDisadvantaged` 只在選了隨機時）。
- **規格例子做不出來就停下回報**：例表的某一列如果照現有規則根本到不了（格鬥家有兩列），不要改成別的情況來測，回報由主對話改規格。
- **每個效果各自的狀態要有分得出來的測試**：兩個技能的 `NextHit` 同時生效（相加、一起用掉）、同一方兩個隨機屬性效果（後蓋前、各擲各的）都要有「改成共用就會紅」的測試。

### 後台紀錄排在內容之前

Context 最後一條查到：正式內容只要出現後台紀錄不認得的零件，後台讀技能、存怪物、存職業與 codec 來回的測試都會紅。所以後台的後端部分（技能紀錄的型別、紀錄與 Domain 的轉換、codec、admin 的 OpenAPI 與 `schema.ts` 重新產生）排在內容任務之前（任務 2.1），表單留在後面（任務 4.1、4.2）。`schema.ts` 重新產生後，admin 前端對種類寫了完整對照的地方（標籤表、轉換的 `switch`）會編不過，所以 2.1 一併補上最小的部分：新種類的標籤，以及轉換時原樣帶過新欄位，讓 `cd admin && pnpm check` 通過；編輯用的欄位元件留到 4.1、4.2（Claude 的決定、可改）。

奧義 skill-613 用到隨機屬性，所以最早在「職業紀錄與奧義」那一項（3.2）就會踩到，不是等三招才踩到。

### 測試與任務的排法

- 每個 commit 都要全綠，所以會因為內容變動而變紅的既有測試，放在讓它變紅的那一項任務裡一起改，不留到後面（Claude 的決定、可改，和咒術師的提案同一種排法）。
- job-18 的 `masterySkillId` 指到 skill-613：只加職業、不填奧義，`Load_OfficialJobsCarryMasterySkills` 會紅；填了奧義而技能還沒加，內容載不起來。所以兩筆放在同一項任務、同一個 commit（3.2）；三招與 `job-skills.json` 是下一項（3.3）。
- job-18 加入時會紅的既有測試（3.2 一起改）：`OfficialJobStatsTests.CombatWeights_CriticalValuesUseTheNewDefaults` 與 `Load_OfficialJobsCarryMasterySkills` 的職業數量、`Load_OfficialJobsCarryProficiencyRequirements`（現在斷言每個二階職業的條件「恰好是上一階 Lv 3 一筆」）、`JsonGameContentTests.Load_ShippedContent_IsValid` 的職業數量、`JsonGameContentTests.OfficialJobs_HaveTheDamageSettingsOfTheTable`（整本字典相等）、`OfficialContentSnapshotTests.OfficialContent_DefinitionsSnapshot` 的職業數量；前端 `jobTexts.test.ts` 的職業清單。
- 三招加入時會紅的既有測試（3.3 一起改）：`TierOneJobSkillsTests.Only_these_jobs_teach_skills`；`JsonGameContentTests.Only_the_new_skills_have_strikes` 的清單加 skill-791；`OfficialSkillTests.NewSkillIds` 與它上方的註解加 791～793（見「主規格的列舉清單」）；`Tests/Support/CustomContent.cs` 的 `NewSkillIds` 要加 791～793，否則 `OfficialSkillValueNamesTests`、`WogImportTests.Imported_CountsMatchSourceMinusGaps` 與內容快照的技能數量會紅。
- 寫死職業數量的斷言改成不寫數量：「內容裡的每個職業都符合」加上「包含這些編號」。元素劍士是第一個加職業的提案，這次改掉之後咒術師就不用再動這些數字。內容快照本來就是記數量的，那一格照當時的值加一。
- `Load_OfficialJobsCarryProficiencyRequirements` 的規則改寫成：一階沒有條件；二階的第一筆是上一階 Lv 3；只有一筆以外的職業逐個列在測試裡的對照表（這次只有 job-18：戰士 Lv 3、術士 Lv 3），不在表裡的二階恰好一筆。咒術師之後在表裡加自己的一筆。
- 逐職業的對照（傷害設定的字典、`Only_these_jobs_teach_skills`、`NewSkillIds`、`jobTexts.test.ts` 的清單）以動工時的檔案為底各加自己的一筆。
- 平衡報告重存基準。job-18 多一排；其他職業的列若有變，先確認是不是「所有職業的平均能力總和」變了造成的，回報變動的幅度。

### 硬規則

- 內容只改 `backend/content/` 的三個檔；測試內容用 `EndlessBattle.Tests/TestContent/`。
- 不涉及資料表、migration、scaffold 產生檔。
- `admin/src/api/schema.ts` 與 `backend/openapi` 用產生的，不手改；遊戲的 OpenAPI 與 `frontend/src/api/schema.ts` 預期不變，`check.sh` 會擋下過期的。
- 不涉及 admin 路由。
- 遊戲規則（四個新零件）只寫在 Domain；載入檢查放 `SkillPartRules`，內容載入與後台存草稿共用。
- 沒有取代 docs/superpowers 的舊裁定。
- 每一組任務結束、commit 之前跑 `./scripts/check.sh`，以 exit code 判斷；結構性的變更（任務 1.1）和行為性的分開 commit。

## Implementation Contract

**行為**

- 規格 tier-two-elemental-swordsman 是內容的依據：job-18 的每個欄位、四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-effects 新增的七條、修改的一條（發動條件的種類多 `SkillPointsBelow`）與 skill-strikes 新增的一條是四個新零件的依據；每個情境與例表的每一列都要有測試。
- 規格 skill-strikes 與 battle-turn-flow 各修改一條，只是在列舉清單加上這次的技能編號，沒有新行為。
- 規格 job-proficiency-levels 與 job-mastery-rewards 各修改一條，只是把寫死的句子改成 job-18 加入後仍成立的寫法，沒有新行為。
- 新零件對怪物與寵物同樣成立；這次不在它們的內容裡使用。
- 沒有新零件的戰鬥，事件與耗用的亂數和現在完全相同。
- 載入檢查照 skill-effects「The elemental swordsman parts are refused where they are not supported」與 skill-strikes 的表；錯誤是 `GameContentException`，訊息點名技能與等級。
- 轉職：只有戰士 Lv 3 的角色轉 job-18 回 400、`reasons` 是 `PROFICIENCY_LEVEL_TOO_LOW:job-7`；兩個都到 Lv 3 回 200。不改任何轉職的程式，只加測試。
- 後台：技能紀錄與表單可以讀寫 `SkillPointsBelow`、`NextHit`、`element` `Random` 與 `excludeDisadvantaged`、`TrueDamageShare`。

**介面**

- 內容欄位：條件種類 `SkillPointsBelow`（`percent`）；效果種類 `NextHit`（`damagePercent`、`alwaysCritical`）；`AttackElement`／`DefenseElement` 的 `element` 值 `Random` 與欄位 `excludeDisadvantaged`；出手調整種類 `TrueDamageShare`（`percent`）。
- 戰鬥事件與遊戲 API 的形狀不變。admin 的 OpenAPI 與 `schema.ts` 重新產生。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 寫死職業數量或職業清單的測試照「測試與任務的排法」逐條處理，回報改了哪些、原本的職業期望值有沒有動到（不該動）。
- 圖：交付的照規格匯入；沒到的顯示佔位圖並逐張列在回報裡，不擋驗收。
- 平衡報告重存基準，回報 job-18 在各地點的四個數字，以及其他職業的列變了多少（預期會小幅變動，原因見 Risks）。
- 實機：照 tasks 驗收那一組的實機項目——兩個熟練度條件都達成的角色能轉成元素劍士、只達成一個的不能轉；三招在冒險中照說明生效；後台能看到並修改新零件的欄位。

**範圍內**：job-18 的職業紀錄與技能關聯、四招的內容與說明、四個新零件（Domain、載入、說明文字、後台）、職業頁文字、交付的技能圖示與職業圖的匯入、受職業數量影響的測試、平衡基準。
**範圍外**：其他職業的任何欄位、轉職規則、畫面版面、戰鬥事件與演出、戰鬥圖、怪物與寵物內容、資料表。

## Risks / Trade-offs

- **數字沒有模擬過**：職業數值與技能數字都是暫定值。兩面的普通攻擊每一份各過一次護甲，對高護甲的怪會特別吃虧；元素護體加減傷與屬性的波動、元素共鳴 +20% 的強弱，都等怪物重調時一起看。
- **玩家看不到抽到哪個屬性**：戰報與舞台都不顯示屬性，只能從傷害高低感覺到。要顯示需要畫面設計，這次不做。
- **元素斬 Lv 5 的加成要有元素共鳴才有用**：練到奧義之前這一行沒有作用。
- **平衡基準的其他職業也會變**：參考角色的能力總和是所有職業的平均，多一個職業就會動；重存時要確認變動幅度小、方向一致，不是程式改壞了。之後咒術師加入時會再動一次。
- **沒有無屬性的怪**：正式內容每隻怪都有屬性，所以元素護體 Lv 1～4 每回合有六分之一機率多吃 20%、六分之一機率少吃 20%。
- **新職業沒有圖的期間**：立繪、圖示、場景、背景都是佔位圖，直到 EBO-design 交付。
- **和其他提案重疊**：這份排在 priest、bard、mage、fighter 之後、hexer 與 tamer 之前。咒術師也新增職業，會碰同一批逐職業的對照與平衡基準；這次把寫死的數量拿掉，後做的以當時的檔案為底各加自己的一筆。tier-two-tamer 也有一條修改 skill-effects「Activation conditions are a list」，它排在後面，要以這份封存後的全文為底。前四份封存後主對話已在 2026-12-20 以主規格全文重併過這份的五條 MODIFIED（見 Context）。
- **隨機屬性的擲骰多耗亂數**：有這種效果的戰鬥，每回合每個效果多擲一次，同一顆種子的戰鬥結果會和沒裝時不同；沒有這種效果的戰鬥不變（規格有情境）。
- 完成後仍不能部署 NAS（怪物重調前）。

## Open Questions

給使用者確認的（沒回答之前照現在寫的做）：

1. 元素斬 Lv 5 的「有屬性優勢時」在拿到元素共鳴之前沒有作用，要不要讓元素斬自己帶屬性（例如這一招的出手也隨機附上屬性）？現在照機制成品，不帶。
2. 元素劍士要不要也出現在術士的「進階路線」？現在只出現在戰士的。
3. 英文名 `Spellblade`、職業介紹與四招的 `description` 可以嗎？（都是 Claude 擬的，在規格 tier-two-elemental-swordsman 的表裡）
4. 職業數值表（成長、權重、補正、熟練度獎勵）有沒有要先調的？
5. 這次由 Claude 定的邊界，有沒有要改的：下一擊被暈眩不用掉、被沉默照用；延遲出手（隕星那種）不吃也不用掉下一擊；擲到的屬性留到下一次擲之前（延遲出手用上一回合的屬性）；合奏不放大下一擊；隨機屬性每回合擲（不是每次攻擊）、後面的技能蓋過前面的、怪物打寵物時照寵物的屬性排除、擲完目標倒下照用；一部分轉真實傷害時其餘是 0 就不過護甲。
6. 元素共鳴的「所有傷害提高 20%」做成物理傷害與魔法傷害各 +20%，持續傷害與反射不受影響，可以嗎？

## 給主對話

封存前後要主對話處理、這份提案的任務做不到的事：

1. **機制成品要回頭更新**（「EBO 遊戲機制」成品，來源 `.design-work/work/mechanics/`，元素劍士在 `skilldata.py` 的 `TIER_TWO` 與 `MASTERY`）：
   - 元素共鳴寫「攻擊時隨機附上」，這次做成每回合擲一次（和元素護體同一套）。
   - 元素共鳴的「所有傷害提高 20%」做成物理傷害與魔法傷害各 +20%，持續傷害、反射不算。
   - 元素劍士的職業數值表、英文名、職業介紹與四招的 `description` 是這次擬的，成品沒有。
   - Open Questions 第 5 題的邊界定案後補進技能互動頁（下一擊與暈眩、沉默、合奏、多段的關係；隨機屬性的先後與對象；轉真實傷害與護甲下限）。
   - 「改版後只有元素劍士的普通攻擊是兩面」：內容裡 job-15、16、17 現在也是 `Both`，成品與內容哪一邊為準，要在那三個職業的提案裡處理。
2. **記進 `.spectra/todos.json` 的待辦**：
   - `parentId` 只有一個：術士的「進階路線」不列元素劍士（咒術師在盜賊那邊也一樣）；兩邊都列是職業頁的規格變更，建議兩個複合職業一起另開變更。
   - 驗收時還沒到的圖（九張內容圖與戰鬥圖），逐張列。
   - 戰鬥畫面不顯示抽到的屬性（Risks 第二條），要顯示得先有畫面設計。
3. **其他提案要對齊的地方**（這份沒有去改它們）：
   - 「後台紀錄排在內容之前」是通則：任何提案只要讓正式內容出現新的條件種類、效果種類、出手調整種類、列舉值或新的鍵，後台紀錄的後端部分就要排在那一筆內容之前，否則 `SkillCodecTests.SkillCodec_RoundTripsContentFiles`、`AdminSkillTests`、存怪物與存職業的後台測試會紅。咒術師的任務 3.2（後台紀錄）現在沒有排在 2.2、2.3（內容）之前，其他五份也請照這一點檢查。
   - 咒術師的任務 2.2 寫「把 `Assert.Equal(12, …)` 改成不寫數量」：這份先做，屆時已經改好，它只要在對照表各加 job-19 一筆；`Load_OfficialJobsCarryProficiencyRequirements` 的對照表加 job-19（術士 Lv 3、盜賊 Lv 3）。
   - job-proficiency-levels 那一句這次改成通則，咒術師不需要再 MODIFIED 同一條；要的話只加自己的例子，並以這份封存後的全文為底。
   - tier-two-tamer 修改 skill-effects「Activation conditions are a list」時，以這份封存後的全文（條件種類已含 `SkillPointsBelow`）為底。
