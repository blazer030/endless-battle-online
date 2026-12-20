## Context

現況（2026-12-15 讀內容與程式確認；2026-12-20 祈禱師、吟遊詩人、魔導師封存後由主對話重併，下列各點重新對過內容、程式與主規格，仍然成立的不另外註明）：

- job-15 叫武術家，二階，`parentId` 是 job-8（盜賊），`proficiencyRequirements` 只有一筆：盜賊熟練度 Lv 3。普通攻擊是兩面（`normalAttack` `Both`，物理 ×1、魔法 ×0.1）。`job-skills.json` 掛七招原版技能：skill-254 昇龍拳、skill-261 流星拳、skill-267 氣波、skill-273 犧牲、skill-444 明王、skill-464 豪鬼、skill-550 石人陣。這七招沒有別的職業在教；怪物技能（`monster-skills.json`）用到其中六招（skill-550 沒有），道具與傭兵沒有用到。
- 奧義 skill-610 叫連環：主動、攻擊、1 級、冷卻 4、消耗 119 SP、這回合物理攻擊三次（舊的 `MultiHit`）。怪物、道具、任務都沒有用到它，內容清單裡也沒有它的圖示。
- 轉職條件：`proficiencyRequirements` 是清單，規格 job-change 寫「每一筆都要達到」，所以兩個前置職業現在就能表達，不用改程式；`parentId` 只有一個（職業列表的上一階、進階路線、平衡報告往上找起始 HP 都用它）。騎士（job-11，戰士＋樂手線）在 tier-two-knight 沒有動轉職條件，現在仍是 `parentId` job-6、只要求戰士 Lv 3。
- 技能零件（`SkillParts.cs`、`SkillStrike.cs`）已經有：出手清單（每筆的下數、`when: AllPreviousStrikesHit`、命中後效果）；自己的戰鬥值百分比增減（`HitRating`、`PhysicalCriticalRating`，同一個戰鬥值的百分比相加）；自己的暴擊傷害點數；自己的護甲百分比；累加（`stacking`）只開放在 `ArmorIgnore`，層數整場只加不減。
- 只認普通攻擊的現有機制有三個（`WogBattle.cs` 的出手迴圈用「這次出手沒有發動攻擊技能」判斷）：效果的 `trigger: NormalAttackHit`（目前只有劍意的 `ReduceCooldown`）、時機 `AfterNormalAttackHit` 的追加出手（迴響）、`MultiHit`（普通攻擊連打的下數）。現有零件裡沒有「只加普通攻擊傷害」的能力增減。
- 追加出手的下不算普通攻擊（規格 skill-strikes「Skills can follow the caster's normal attack」），所以現在就不會連鎖。寵物有自己的 `SkillCaster`，走同一段出手程式。
- 2026-12-20 的程式：一下的結算有三條路徑——行動（`Attack`）、延遲出手落下（`Land`，tier-two-mage 加的）、追加出手（`FollowUpCast`），三條都經過共用的 `SettleHit`，命中後都呼叫 `HitSkills`（裡面的 `AttackHitLanded` 給累加加層）。普通攻擊命中後的效果與追加出手只在 `Attack` 裡、以 `!attacker.Caster.IsAttacking` 判斷。延遲出手在每回合第 2 步落下，早於第 3 步的倒數（規格 battle-turn-flow「A round runs in a fixed order」）。載入檢查集中在 `SkillParts.cs` 的 `SkillPartRules`，後台存草稿與預覽共用。
- 內容數量（2026-12-20）：技能 114、任務 320、怪物 452、遭遇 824、怪物技能 641；帶 `requiredSkill` 的任務只剩 mission-337。
- 冷卻在發動時開始；劍意減的是「角色是攻擊的主動技能」的剩餘冷卻，包含剛發動的那一招。
- 任務：mission-337「輝煌都市傳說(1)」要求 job-15 與 skill-267 Lv 2，前置是 mission-317；mission-338 的前置是 mission-337，mission-339 的前置是 mission-338；monster-490「泣」的 `missionId` 是 mission-339，它在 `encounters.json` 有 4 列、`monster-skills.json` 有 3 列。沒有別的任務以 mission-339 為前置，配方的 `requiredMissionId` 沒有用到這三個任務。mission-338 要打的 monster-484、mission-337 要打的 monster-194 沒有 `missionId`，是一般的怪。mission-251、252（武術家修煉）只要求 job-15、沒有技能條件。
- mission-339 的獎勵 item-3262「黑夜之影」是 recipe-175 的材料；已移除的 mission-322 也給它，mission-339 是最後一個來源。
- 主規格裡拿這三個任務當例子的只有 wog-content-import「A skill condition is imported」（tier-two-bard 改指 mission-337）；沒有拿 monster-490 或 skill-610 當例子的情境。提到武術家的有 combat-formulas（兩處）、character-stats（一處）、admin-console（一處），都是用職業名稱標示 job-15 那一列。

技能表的數字來自機制成品（`.design-work/work/mechanics/skilldata.py`），是 Claude 擬的示意值，沒有模擬過；學習金額沿用劍士、騎士、刺客那一套。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- job-15 以格鬥家的名字出現，教流星拳、心眼、鐵布衫，練滿拿到氣貫；戰鬥中照說明生效。
- 「視為普通攻擊」與「能力增減的累加」做成通用零件，玩家、怪物、寵物都能用，後台可以編輯，技能說明文字會描述。

**Non-Goals:**

- 其他二階職業與它們的技能不動（之後一個一個做）。
- 格鬥家的成長、補正、權重、熟練度、上一階、轉職條件、普通攻擊的面都不調；數值平衡等怪物重調後一起看。
- 不換立繪與戰鬥圖：job-15 的立繪、圖示、背景維持現有的圖。
- 不刪舊技能、不清存檔、沒有資料表變更：學過武術家舊技能的角色照樣能用、能升級。
- 學技能與升級的方式不動。
- 不改任何畫面版面與戰鬥演出；戰鬥事件的形狀不變。
- 不做「每回合最多觸發幾次」的上限欄位（方向已定、數字要等平衡，見未定事項）。
- 不讓 `MultiHit` 影響視為普通攻擊的出手（五階再談）。
- 不做「普通攻擊同時視為技能攻擊」（符文刻印、戰神用的反方向）。
- 不在怪物內容裡使用新零件（移除 monster-490 以外不動怪物）。
- 不改任務的標題與說明文字。主規格裡其他職業的舊名（job-10 狂戰士、job-13 風水師、job-16 舞者、job-17 獸師）不在這份改，由各自的提案處理。

## Decisions

### 技能編號

| 編號 | 技能 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| skill-761 | 流星拳 | 主動 | 攻擊 | 10 |
| skill-762 | 心眼 | 主動 | 輔助 | 10 |
| skill-763 | 鐵布衫 | 被動 | 輔助（常駐） | 5 |
| skill-610 | 氣貫（原連環） | 被動 | 輔助（常駐） | 1 |

照劍士定的規則，二階每個職業留 10 個編號；格鬥家用 761～769。奧義沿用 `jobs.json` 已經指向的 skill-610，名稱與內容整個換掉。新的流星拳（skill-761）、心眼（skill-762）和舊的流星拳（skill-261）、心眼（skill-227，刺客的舊技能）同名，是不同的技能；舊的留在內容裡給怪物用（和騎士的反擊相同）。

### 改名的範圍

出現「武術家」的地方（2026-12-15 用 `git grep` 查過）與這次的處理：

| 位置 | 內容 | 處理 |
| --- | --- | --- |
| `backend/content/jobs.json` | job-15 的 `name` | 改成格鬥家 |
| `frontend/src/game/jobTexts.ts` | job-15 的英文名 `Martialist`、介紹「以拳腳戰鬥、越戰越勇的武術家。」 | 英文名改 `Fighter`，介紹改寫成一句含「格鬥家」的話（照機制成品格鬥家頁的語氣） |
| `frontend/src/ui/character/testing.ts`、`admin/src/content/jobs/testData.ts`、`admin/src/content/jobs/JobListPage.test.tsx` 的註解 | 測試用的假資料與註解 | 跟著改名 |
| `backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs`、`admin/src/content/jobs/JobListPage.test.tsx` | 指 job-15 的區域變數 `martialist` | 改成 `fighter`（命名用完整字詞、名實相符；只是變數名，行為不變） |
| `backend/content/missions.json` | mission-251、252 的標題與說明（武術家修煉）；mission-337～339 的委託人「野獸之力武術家 疾風之影」 | 251、252 不改（規格 wog-content-import「Missions, monsters and recipes use the extended rules」：「The original values of content already imported SHALL NOT change」；劍士那次 mission-240、241 的標題也還是「狂戰士修煉」）；337～339 整筆移除 |
| 主規格 combat-formulas「Jobs define how damage is built」（職業表的 job-15 列）、「A character's damage comes from its job, stats and equipment」（例子「武術家 without equipment」兩處）、character-stats「Jobs define the main stat and the HP and SP growth」（職業表的 job-15 列）、admin-console「The job form edits the normal attack」（情境裡的「the form of 武術家」） | 用舊名標示 job-15 | 改成格鬥家：這四條各有一份 MODIFIED，以主規格全文為底、只把「武術家」換成「格鬥家」，數字與其他職業的列一個字都不動（主對話 2026-12-16 的決定：做哪個職業就在那份提案一起改名，不留到最後一次整理） |
| `backend/EndlessBattle.Tests/TestContent/jobs.json` | 測試內容裡編號 `martialist` 的職業 | 不改（測試內容，不是正式內容） |
| `docs/art/`、`docs/research/`、`docs/superpowers/`、封存的變更 | 歷史紀錄與素材對照 | 不改 |

測試裡用 job-15 編號（不是名稱）的地方不受改名影響；用到 job-15 舊技能關聯的有兩處，內容任務時一起改：`TierOneJobSkillsTests` 的職業技能對照（job-15 那一列）、`WogImportTests.JobSkills_FollowOriginalJobs` 的第一個斷言（現在拿 job-15 教 skill-550 當「照原版」的例子；job-15 換掉後還照原版的只剩 job-17，改指 job-17 教 skill-588，註解跟著改）。

### 主規格的舊名跟著這份改

主對話 2026-12-16 的決定（使用者問「為什麼不做哪個職業就一起改？」）：主規格裡的舊職業名，做哪個職業就在那份提案一起改。這份的四條 MODIFIED（combat-formulas 兩條、character-stats 一條、admin-console 一條）只改名稱，沒有行為變更，不需要新的程式；對應的是釘著舊名的測試註解、假資料與變數名（上表），在改名任務一起改。

這幾條是全部職業共用的大表，其他二階提案也會各改自己那一列。2026-12-20 已重併：四條都以當天的主規格全文為底、只把「武術家」換成「格鬥家」，劍士、祈禱師、吟遊詩人那幾列照主規格保留。

### 複合線這次不動轉職條件

機制成品把格鬥家列為「戰士＋盜賊」複合線，已定的方向是進階條件可以要求多個職業的熟練度。現有的 `proficiencyRequirements` 清單就能寫兩筆，加上戰士 Lv 3 只是一行內容。這次不加，`parentId` 也維持 job-8：騎士（戰士＋樂手）那次沒有動，照同一個做法；複合線的轉職條件與「上一階顯示哪一個」等其他複合線一起定（見未定事項）。

### 舊的七招只從職業拿掉

和劍士、騎士、刺客相同：`job-skills.json` 裡 job-15 的七筆換成三筆新的，`skills.json` 不刪舊技能。不需要 migration。

### mission-337、338、339 與 monster-490 移出內容

job-15 不再教氣波（skill-267）之後，mission-337 要求的技能沒有任何職業教。照使用者 2026-12-13（「相關的任務都先移掉」）與 2026-12-14（「任務照之前做法移掉」）對同樣情況的決定：

| 移除 | 名稱 | 原因 |
| --- | --- | --- |
| mission-337 | 輝煌都市傳說(1) | 要求 skill-267 Lv 2，氣波不再有職業教 |
| mission-338 | 輝煌都市傳說(2) | 前置是 mission-337 |
| mission-339 | 輝煌都市傳說(3) | 前置是 mission-338 |
| monster-490 | 泣 | 只為 mission-339 存在（任務怪），連同它的 4 列遭遇與 3 列怪物技能 |

存檔裡指到這三個任務的紀錄不刪、不寫 migration（任務板與擊殺計數本來就略過內容裡沒有的任務）。mission-251、252 留著；monster-194、monster-484 留著。

連帶的結果：item-3262「黑夜之影」不再有來源，recipe-175 做不出來。之前移除 mission-319、324 時 recipe-174、176 的材料（item-3261、item-3263）已經是同樣的情況；這次照舊不處理配方，回報給使用者。

### 流星拳：兩筆出手，命中值用現有的能力增減

Lv 1～9 是一筆 5 下（物理傷害、該級百分比），帶 `countsAsNormalAttack`。Lv 10 再加第二筆（150%、1 下），帶 `when: AllPreviousStrikesHit` 與 `countsAsNormalAttack`，前五下全部命中才打（現有零件，劍士的十字斬用過）。

Lv 1～4 的「每下的命中值降低 30%」做成同一級的能力增減：自己的 `HitRating` −30%、`rounds` 1，和刺客的要害狙擊同一個做法（攻擊技能作用在自己身上的效果只算在那一次出手）。

### 新零件一：出手的一筆視為普通攻擊（`countsAsNormalAttack`）

`{ "source": "PhysicalDamage", "percent": 40, "hits": 5, "damageType": "Physical", "countsAsNormalAttack": true }`

規則的來源是使用者 2026-12-15 定的：技能可以寫「並視為普通攻擊」，它本身還是技能攻擊，同時吃得到強化普通攻擊的效果，每一下命中都算一次普通攻擊命中；目前只有流星拳這樣寫。

- 標記放在出手清單的一筆上（不是整招），因為說明文字是逐下寫的，彗星拳那一下也要各自標。
- 帶標記的每一下命中，讓兩個現有機制生效，順序和普通攻擊相同：先是 `trigger: NormalAttackHit` 的效果（劍意），再是對手還站著時的追加出手（迴響）。都發生在那一下之後、下一下之前。
- 它仍然是技能出手：出手調整、命中後效果、`when`、延長（`AttackSkillHit`）、累加（`AttackHit`）照舊。
- 不會連鎖：追加出手的下不算普通攻擊（現有規則），而且載入拒絕在追加出手的技能（時機 `AfterNormalAttackHit`）上寫這個標記。所以一下帶標記的命中，最多讓每招裝著的追加出手技能各發動一次。
- 追加出手照當下生效的修正計算，包含這一招作用在自己身上的效果（流星拳 Lv 1～4 的命中值 −30% 也算在途中的迴響上）。這是 Claude 的決定：追加出手夾在同一次出手裡，另外排除要多一套「暫時不算」的規則。
- 追加出手的下不算這一招的下：不影響彗星拳的「全部命中」、不觸發這一招的命中後效果。
- 追加出手打倒誰之後剩下的下怎麼辦（Claude 的決定、可改，照現有程式 `WogBattle.cs` 的 `Over()` 與「寵物倒下時剩下的下打新的目標」）：主角或怪物歸零、或攻擊方自己歸零（追加出手的那一下被反射打倒；攻擊方可能是寵物）時，剩下的下不打、也不擲骰；怪物的追加出手打倒的是寵物時，戰鬥繼續，剩下的下改打主角。現有程式在追加出手結束後只檢查主角與怪物，攻擊方是寵物、在追加出手裡被反射打倒時迴圈不會停——這次要補上並有一條測試。
- 怪物與寵物帶標記時，追加出手（來源是普通攻擊）照「那一下打中的面」算，不另外擲普通攻擊的面（Claude 的決定、可改；和現有程式對普通攻擊後追加出手的做法一致）。玩家照職業的普通攻擊面。
- `MultiHit` 不改變這一筆的下數（暫定）。機制成品寫的是「下數的強化也吃得到」，但那一列標的是五階再談；現有的 `MultiHit` 是「普通攻擊打幾下」，套到五下的一筆上要先定是相乘還是相加。這是 Claude 的決定，列在未定事項。使用者定的規則是「同時吃得到強化普通攻擊的效果」，照字面現有的 `MultiHit` 也算一種強化普通攻擊下數的效果，所以規格裡這條情境標「provisional」，使用者決定後再改。現有程式本來就是這個行為（出手清單的下數不看 `MultiHit`），那條測試預期一寫就通過，是確認用的，不是失敗測試。
- 迴響追加的那一下照「施放者的普通攻擊」算（現有規則），不是照流星拳那一下的 40%。
- 沒有做成整招的旗標，也沒有做成「發動後這回合視為普通攻擊」的效果：前者標不到單獨的一筆，後者會把同回合其他出手也算進去。
- 延遲出手的一級（`strikeDelayRounds`，tier-two-mage）不能帶這個標記，載入拒絕（Claude 2026-12-20 的決定、可改）：主規格已定延遲出手「不是一次行動、不算普通攻擊、不追加出手」，兩者相衝；目前沒有技能需要，拒絕比另外定「落下時算不算」簡單。標記因此只會出現在 `Attack` 這條路徑，`Land` 與 `FollowUpCast` 不用處理它。
- 追加出手的下也不算進等前面都暴擊的一筆（`when: AllPreviousStrikesCritical`，tier-two-mage 加的），和 `AllPreviousStrikesHit` 同一個道理。

### 新零件二：累加擴到能力增減，可以設定持續回合與落空歸零

`{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": { "trigger": "AttackHit", "maximum": 10, "rounds": 5, "resetOnMiss": true } }`

劍士那次寫明「`stacking` 這次只開放在 `ArmorIgnore` 上；之後別的職業需要（例如格鬥家的氣貫）再擴到其他效果」，這次擴：

- 常駐一級裡、作用在自己、用百分比的能力增減可以帶 `stacking`；值＝`percent` × 目前層數。
- `stacking` 多兩個可選欄位（`ArmorIgnore` 的也能用）：`rounds`（最後一次命中那一回合起算 N 回合，過了就歸零；滿層時命中也會重新起算）、`resetOnMiss`（自己的一下沒有任何一份命中就歸零，同一次出手後面的下從 0 層算起）。
- 沒寫這兩個欄位時和現在完全一樣，斬鐵（skill-713）不受影響。
- 每個帶 `stacking` 的效果各自記層數（現在整個施放者共用一個計數；有了歸零與到期，斬鐵和氣貫一起裝時要分開）。
- 加層的規則沿用現有的：普通攻擊、技能出手、追加出手的一下命中後加一層，加層的那一下自己不吃新的一層；持續傷害、反射、斬殺、寵物的出手不算。
- 被暈眩（沒有出手）、被 `when` 略過的一筆、魔法被抵抗減半、寵物落空都不算落空。
- 追加出手（迴響）的那一下落空也算落空、會歸零（Claude 的決定、可改）。依據只有機制成品互動規則頁標「示意」的來源表（追加攻擊算一下），不是使用者定的。格鬥家自己是兩面普通攻擊、迴響不會落空；物理職業帶著氣貫與迴響時才遇得到。
- 沉默不影響累加與歸零（Claude 的決定、可改）：被沉默時層數照樣加、照樣到期、照樣歸零。現有的斬鐵累加本來就不看沉默（`AttackHitLanded` 不檢查），劍意的減少冷卻則會被沉默擋下，兩者不同是現況。
- 對象是「我方」（`OwnSide`）的能力增減不能帶 `stacking`，載入拒絕（tier-two-bard 留下的備註：它加 `OwnSide` 時 `StatChange` 還不能帶 `stacking`，要這份開放時補上）。`OwnSide` 已在主規格與程式裡（`SkillTarget.OwnSide`），這一列照寫。
- 累加的能力增減只接受正的 `percent`（Claude 的決定、可改）：負值乘上層數會把倍率推到 0 以下，目前沒有技能需要越疊越弱；0 或負值載入時拒絕。
- 「持續 5 回合」機制成品沒有寫是每層各自倒數還是整疊一起算。這裡定成整疊一起、每次命中重新起算（Claude 的決定：每層各自倒數要記十個時間，說明也難寫）。
- 載入只接受百分比（`percent`）；點數（`amount`）與 `scaling` 先不開放（Claude 的決定：目前沒有技能需要）。
- 延遲出手落下的每一下也是「自己的一下」（Claude 2026-12-20 的決定、可改；依據是主規格「A level's strikes can be delayed」已把 `stacking` 列在落下時照算的項目裡，現有程式的 `Land` 也會加層）：命中加一層，沒有任何一份命中算落空、有 `resetOnMiss` 就歸零。
- 層數到期照持續效果的算法（Claude 2026-12-20 的決定、可改）：最後一次命中的回合起算 N 回合，在下一回合第 3 步的倒數歸零。延遲出手在倒數之前落下，所以那一回合開頭落下的延遲出手還吃得到層數；它命中的話，N 回合從落下的那一回合重新起算。這和 tier-two-mage 定的「最後一回合是 R+N−1 的效果，落下時還算」一致。
- 改扣 SP（`DamageToSkillPoints`）不影響命中與否：傷害全部被對手的 SP 吸收的一下仍然是命中，照樣加層、照樣算普通攻擊命中。

### 和祈禱師、吟遊詩人、魔導師零件的關係

2026-12-20 重併時對過主規格後的推論，都沒有新增行為，只是把現有定義套到新零件上（規格 skill-effects「The fighter parts beside the priest, bard and mage parts」）：

- 低血回復（`Rescue`）：夾在流星拳中間的追加出手也是一下，打完照樣檢查（`SettleHit` 已經這樣做）。
- 「有增益」（`whileBuffed`）：累加的能力增減在常駐技能上，主規格寫明常駐技能不算增益，所以氣貫疊幾層都不算；心眼是有條件的輔助技能，期間照現有規則算有增益。
- 合奏（`BuffAmplify`）與安可（`CastAmplify`）：不放大累加的值、層數與上限，常駐技能不計入合奏的 N；心眼的正向能力增減照現有規則會被放大、也計入 N。
- 淨化（`Cleanse`）：流星拳 Lv 1～4 自己降的命中值不是對手給的效果，解不掉；層數也不受影響。
- 迴避後的必定命中／必定暴擊（`GuaranteedStrike`）：夾在中間的追加出手是「同一次行動裡的追加出手」，照主規格現有的寫法算。
- 延遲出手：見兩個新零件各自的說明。

### 前三次審查留下的做法（實作時照做）

祈禱師、吟遊詩人、魔導師三次審查抓到的問題，這份有同樣的風險：

- **每條結算路徑都要有測試**：累加的加層與落空歸零在 `Attack`、`Land`（延遲出手）、`FollowUpCast`（追加出手）三條路徑各有至少一條測試；魔導師那次 `Land` 與 `FollowUpCast` 的改扣 SP 就是沒有測試才漏掉。
- **在回合開頭落下時起算的回合**：延遲出手落下早於倒數，落下時開始計的回合數如果用倒數的計數器會少一回合（魔導師的沉默、被帶出的技能持續與冷卻都中過，後來用 `LandingOffset` 補）。層數的 `rounds` 在落下時重新起算，規格「A delayed hit lands before the layers run out」的例表釘住這一點，先寫這條測試。
- **載入檢查寫在 `SkillPartRules`**，不寫在 `SkillPartsReader` 或 `JsonGameContent` 裡，後台存草稿與預覽才會共用；每一種拒絕都要經後台再驗一次（至少規格 content-draft 的兩個情境）。
- **錯誤訊息點名欄位**：照魔導師最後的做法，訊息寫出出錯的欄位（例如 `levels[n].strikes[m].countsAsNormalAttack`、`levels[n].effects[m].stacking.maximum`）；現有訊息格式不是這樣就照現有的、並回報。
- **規格例子的名稱**：用到測試內容時，名稱與編號照 `EndlessBattle.Tests/TestContent` 現在的寫法（例如 `berserker` 是測試劍士）；發現規格和內容對不上就停下回報。

### 氣貫：兩個累加的能力增減

「傷害提高 5%」寫成自己的物理傷害 +5% 與魔法傷害 +5% 兩個效果，各帶同樣的 `stacking`（最多 10 層＝50%、5 回合、落空歸零）。兩個效果的層數永遠相同。用能力增減而不是新的「最終傷害倍率」：現有的戰吼也是這樣提高傷害，真實傷害與持續傷害不受影響。

格鬥家的普通攻擊是兩面，魔法那一份必中，所以普通攻擊照現有「任一份命中就算命中」的規則永遠不算落空；氣貫只會被流星拳（只有物理一份）的落空歸零。這是現有規則的結果，這次不改職業的普通攻擊（見未定事項）。

skill-610 從主動變被動。舊存檔若把連環裝在主動欄，戰鬥時仍生效（戰鬥不看欄位種類）；下次改技能配置時會回 `PASSIVE_IN_ACTIVE_SLOT`，要先移到被動欄。只有測試存檔，不做轉換（劍士的 skill-605 同樣情況）。

### 心眼與鐵布衫：用現有零件

- 心眼：自己的 `HitRating` 百分比、該級回合數；Lv 5 起加自己的 `PhysicalCriticalRating` +15%；Lv 10 再加自己的 `PhysicalCriticalDamage` 與 `MagicCriticalDamage` 各 +25 點。機制成品寫「暴擊傷害提高 25%」，暴擊傷害在技能零件裡是點數，而且沒有寫哪一面；這裡照騎士凜然的前例做成點數、兩面都加（Claude 的決定）。
- 鐵布衫：常駐、自己的 `PhysicalArmor` 百分比；Lv 5 再加 `MagicArmor` +25%。最高 Lv 5 在機制成品標的是「暫定最高 Lv 5」，這次照 5 級做，之後可以在後台加級。
- 同一個戰鬥值的百分比是相加的：心眼 Lv 1（+20%）期間放流星拳 Lv 1（−30%），命中值是 −10%。

實作時先各寫一條測試確認這些現有零件如規格所寫；不是的話回報，在這個變更裡補上。

### 後台紀錄要比內容先做

後台是把整份 `skills.json` 轉成型別化的紀錄再寫回：`ContentCodec` 設了 `UnmappedMemberHandling.Disallow`，`SkillRecord` 的效果是固定的 `JsonDerivedType` 清單，列舉不收未知的值。正式內容一出現紀錄不認得的鍵（`countsAsNormalAttack`、`StatChange` 的 `stacking`、`stacking` 的 `rounds`／`resetOnMiss`），`SkillCodecTests.SkillCodec_RoundTripsContentFiles`（逐位元組比對正式內容）與拿正式內容當底的 Admin 測試（`AdminContentUpdateTests`、`AdminJobTests` 等）就會失敗，直到紀錄支援這些欄位。

所以任務的先後是：新零件（第 1 組）→ 後台紀錄的後端部分（3.1：紀錄、轉換、寫回時鍵的順序、OpenAPI 與 `schema.ts`）→ 內容（2.2）。後台表單（3.2）只是畫面，不擋內容。3.1 用測試內容或測試自建的技能驗，正式四招的讀出寫回在內容之後另一項（3.4）。

### wog-content-import「A skill condition is imported」改成「正式內容沒有技能條件」

原版有可用技能條件的任務只有四個：mission-328（魔導師）、mission-331（風水師）、mission-334（舞者）、mission-337（武術家），前三個已由 tier-two-mage、tier-two-priest、tier-two-bard 移除（2026-12-20 確認：內容裡帶 `requiredSkill` 的只剩 mission-337），最後一個由這份移除。tier-two-bard 把這個情境從 mission-334 改指 mission-337，並註明去留由這份決定。這份做完後正式內容裡沒有任何任務帶 `requiredSkill`，情境沒有正式任務可指，所以改成「No official mission has a skill condition for now」（Claude 的決定、可改；另一個做法是整個拿掉）。技能條件本身的行為由 mission-objectives「A mission can require a skill level」用測試內容驗，不受影響。

`WogImportTests` 裡兩條讀 mission-337 的測試，實際驗的是：

- `Import_WritesSkillCondition`：只有一個斷言——那個正式任務的 `RequiredSkill` 等於指定的技能與等級。改寫成 `OfficialContent_HasNoSkillConditionForNow`：正式內容的每個任務 `RequiredSkill` 都是 null。
- `Import_RestoresPrerequisitesOfMissionsNowImported`：兩個斷言——mission-112 的前置是 mission-111、那個正式任務的前置是 mission-317。第一個不動；第二個改指 mission-325「背叛與憎恨(1)」（job-17，前置同樣是 mission-317，這份做完時還在內容裡）。mission-325 之後若被 tier-two-tamer 移除，由那份再換。

`WogImportTests` 開頭那份「不在內容裡的任務」清單（現在到 mission-336）加上 mission-337～339；主規格 battle-turn-flow「Existing skills carry a provisional role and cooldown」的例外清單與 `OfficialSkillTests.NewSkillIds` 加上 skill-761～763（skill-610 改成被動、沒有條件後，照暫定規則就是輔助、冷卻 0，不用列進去；和 skill-608、609、611 相同）。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的鐵布衫：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和劍士、騎士、刺客相同。

流星拳、心眼都是 `Chance` 100（冷卻結束、SP 夠就放）。

### 說明文字

新零件的句子寫在規格 skill-strikes「A strike entry can count as a normal attack」與 skill-effects「Effect text describes the fighter parts」的表。句子以 `SkillSummary` 現有的寫法為準；規格的例句若和現有格式不合，回報後改規格。技能的 `description`（一句情境文字）照機制成品格鬥家頁的語氣寫，不寫操作說明。

### 戰報與畫面

不新增事件種類：帶標記的命中觸發的劍意記成現有的觸發技能事件，迴響記成現有的 `FollowUp`。前端戰報逐筆事件各寫各的（`battleLog.ts`），所以技能的五下之間夾著追加出手時，句子照事件順序出現。這次加一條前端測試固定這個順序，並在實機看舞台播放有沒有問題；有問題就回報，不在這個變更裡改演出。

### 圖示

四張（skill-761、762、763、610）由 EBO-design 照一階與劍士、騎士、刺客圖示的畫風與規格產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。圖到之前畫面顯示技能的佔位圖，不擋其他任務。

### 硬規則

- 內容檔：只改 `backend/content/*.json`，用完整名稱；新欄位 `countsAsNormalAttack`、`stacking.rounds`、`stacking.resetOnMiss`。
- 資料表、scaffold 產生檔：不涉及，沒有 migration。
- `schema.ts`：admin 的由 `pnpm generate:api` 重新產生，不手改；遊戲 API 的形狀不變，重新產生後若有差異要說明。
- admin 路由：不新增路由；技能紀錄的讀寫沿用現有 endpoint，檢查寫在 Application／Domain。
- 遊戲規則只寫在 Domain；錯誤只回代碼。

## Implementation Contract

**行為**

- 規格 tier-two-fighter-skills 的表是內容的依據：四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值，以及 job-15 的名稱與英文名。
- 規格 skill-strikes「A strike entry can count as a normal attack」與修改後的「Skills can follow the caster's normal attack」、skill-effects「Stacking a stat change on attack hits」與修改後的兩條，是兩個新零件的依據；每個情境與例表的每一列都要有測試。
- 新零件對怪物與寵物同樣成立；這次不在怪物內容裡使用。
- 載入檢查照 skill-strikes 的「Where the flag is accepted」與 skill-effects「The fighter parts are refused where they are not supported」的表；錯誤是 `GameContentException`，訊息點名技能與等級；後台存草稿共用同一套檢查。
- 技能說明文字（`SkillSummary`）照兩張措辭表。
- 後台：技能紀錄與表單可以讀寫新欄位；沒設定的欄位不寫進內容檔。

**介面**

- 內容欄位：出手一筆的 `countsAsNormalAttack`（true／false，可省略）；`StatChange` 的 `stacking`（`trigger`、`maximum`）；`stacking` 的 `rounds`、`resetOnMiss`（可省略）。
- 戰鬥事件、遊戲 API：形狀不變。admin 的 OpenAPI 與 `admin/src/api/schema.ts` 重新產生。

**失敗時**

- 內容不合規則：載入丟 `GameContentException`；後台存草稿回 400 與載入的訊息，草稿不變。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 平衡報告重存基準，回報 job-15 在各地點四個數字的變化（其他職業不該變，有變要說明）。
- 實機：盜賊熟練度 Lv 3 的角色轉成格鬥家，學三招、裝上，打一段冒險：流星拳打五下、心眼會發動、技能頁與職業頁的說明文字與表一致、職業名稱顯示格鬥家與 Fighter、沒有讀取失敗或頁面錯誤；另外裝上迴響（要有樂手學過的角色或測試存檔）看流星拳的每一下後面有追擊、戰報與舞台順序正常；後台打開 skill-761 Lv 10 能看到並切換 `countsAsNormalAttack`、打開 skill-610 能看到 `stacking` 的四個欄位。氣貫要練滿才有，實機看不到就註明由戰鬥測試覆蓋。

**範圍內**：job-15 的名稱、英文名與技能關聯、四招的內容、兩個新零件（Domain、載入、說明文字、後台）、移除三個任務與一隻任務怪、圖示匯入。
**範圍外**：其他職業、job-15 的數值與轉職條件、立繪與戰鬥圖、舊技能內容、存檔、戰鬥演出與畫面版面、怪物內容（移除 monster-490 以外）、配方、觸發次數上限、`MultiHit` 與標記的互動。

## Risks / Trade-offs

- **流星拳配劍意可以每回合放**：劍意每次普通攻擊命中讓攻擊技能的冷卻減 1，包含剛發動的流星拳。冷卻 5、五下全中，下一回合就能再放；Lv 7 起冷卻 4，中四下就夠。使用者已知這個搭配要看會不會太強（方向是每回合上限或「每命中 5 下減 1 回合」，數字做平衡時定）。這次照已定的規則做、不設上限，規格裡用例表把結果寫明；平衡報告只看本職技能，看不到這個搭配。
- **流星拳配迴響**：五下各追加一次，迴響 Lv 5 每次追加有 50% 暈眩。上限同樣等平衡時填。
- **數字沒有模擬過**：流星拳 Lv 10 六下合計 470%，加上氣貫最多 +50%；平衡報告出來後回報，數值等怪物重調時一起看。
- **氣貫可以帶到任何職業**：奧義練滿後其他職業也能裝，連打多、命中高的職業都受益；這是奧義原本的設計，這次不處理。
- **格鬥家的普通攻擊不會讓氣貫歸零**（兩面、魔法必中）：見決策；落空的風險只在流星拳，Lv 1～4 的命中值 −30% 會讓這個風險變大。
- **層數改成每個效果各自記**：斬鐵的行為要完全不變，現有的累加測試不能改期望值。
- **recipe-175 做不出來**：見移除任務的決策。
- **和其他二階職業的提案同時進行**：實作順序由主對話定為 tier-two-priest → tier-two-bard → tier-two-mage → tier-two-fighter → 其餘，前三份已封存。2026-12-20 主對話已以當天的主規格為底重併這份的十條 MODIFIED（missions、wog-content-import 保留前三份加進去的任務與任務怪，再加上 mission-337～339 與 monster-490；四條改名只動 job-15；skill-effects 兩條、skill-strikes 一條的底和主規格一致；battle-turn-flow 一條是這次新加的）。之後的提案（tier-two-elemental-swordsman、tier-two-hexer、tier-two-tamer、central-continent-monsters）動工前同樣要以這份封存後的主規格重併。平衡基準、OpenAPI 與 `schema.ts` 以魔導師完成後的狀態為底。
- **立繪還是舊圖**：改名後畫面上的職業圖仍是現有的 job-15 圖。
- 完成後仍不能部署 NAS（怪物重調前）。

## Open Questions

以下都還沒有使用者的決定，這次照「不做」或上面標明的 Claude 的決定進行：

- 複合線的轉職條件：格鬥家要不要加上戰士熟練度 Lv 3（一行內容）；`parentId` 只有一個，職業列表的上一階與進階路線要顯示盜賊還是戰士。騎士（戰士＋樂手）同樣還沒加。
- 由普通攻擊觸發的效果「每回合最多觸發幾次」：方向已定（每個技能自己設、不填就是不限），欄位與數字還沒有；迴響、劍意各填多少，或劍意改成每命中 5 下減 1 回合。
- `MultiHit`（與之後強化普通攻擊下數的技能）要不要影響視為普通攻擊的出手、怎麼算（機制成品標五階再談的是餘威、漸入佳境；現有的 `MultiHit` 沒有被談到）。這次：不影響，規格情境標 provisional。
- 追加出手（迴響）落空算不算讓氣貫歸零的落空（這次：算）。
- 沉默時累加要不要停（這次：不影響）。
- 累加的能力增減要不要允許負值（這次：只接受正的 `percent`）。
- 怪物的追加出手打倒寵物後，這次出手剩下的下要不要改打主角（這次：照現有規則改打主角）；怪物與寵物帶標記時追加出手照哪一面（這次：那一下打中的面）。
- 鐵布衫的最高等級（機制成品：暫定 Lv 5；這次：5 級）。
- 機制成品「技能互動的規則」頁標示意、待定的通則（四種傷害來源、追加攻擊一層為止的完整寫法、增益與削弱的數法、異常狀態的特性與暈眩免疫期）都沒有做進這次；這次只用到「追加出手不再引出追加出手」，那是現有規則。
- 追加出手夾在流星拳中間時要不要吃流星拳的命中值 −30%（這次：吃）。
- 延遲出手的一級能不能帶「視為普通攻擊」（這次：載入拒絕）。
- 延遲出手落下的每一下算不算累加的命中與落空（這次：算）；層數到期那一回合開頭落下的延遲出手吃不吃得到層數（這次：吃得到，命中就重新起算）。
- 氣貫的「持續 5 回合」是整疊一起算還是每層各自倒數（這次：整疊、每次命中重新起算）；落空的定義遇到兩面的一下（這次：任一份命中就不算落空）。
- 心眼 Lv 10 的暴擊傷害是 25 點還是乘 1.25、只加物理還是兩面都加（這次：點數、兩面）。
- 格鬥家的普通攻擊要不要從兩面改成物理（影響氣貫會不會被普通攻擊歸零）。
- 任務 mission-251、252 的標題與說明還寫武術家與舊技能名；主規格幾張大表還用舊名標示 job-10、job-15。主規格的部分已定（2026-12-16：做哪個職業就在那份提案改，這份改 job-15；job-10 已在主規格與前端改成劍士）；任務的標題與說明要不要改、什麼時候改還沒定。
- recipe-174、175、176 的材料沒有來源，要不要補來源或先移出配方。

## 給主對話

不在這個變更的範圍、要另外處理的事：

- 主規格 skill-effects「Original skills are imported as combinations」還寫「`job-skills.json` rows SHALL come from the original job of each skill」，沒有例外；一階與前面幾個二階職業換技能時都沒有改這一條，這份照舊不動（這份做完後還照原版的只剩 job-17）。要不要補例外另外處理。
- 這個變更完成後要回頭更新機制成品（「EBO 遊戲機制」，來源 `.design-work/work/mechanics`）：流程頁「連續命中累加、落空歸零：還沒」改成已做；這次定下來的做法寫回去——氣貫整疊一起計時、每次命中重新起算；追加出手落空也歸零；心眼 Lv 10 的暴擊傷害是 25 點、兩面；流星拳 Lv 1～4 的命中 −30% 也算在途中的迴響上；`MultiHit` 暫不影響視為普通攻擊的出手。使用者改了其中任何一項，規格與成品一起改。
- 審查時讀程式的推測（沒有跑測試確認）：普通攻擊連打（`MultiHit`）的寵物，在追加出手裡被反射打倒後，現有迴圈可能同樣不會停。這次只要求帶標記的出手這條路要停並有測試；實作時若確認普通攻擊那條路也有，回報後另開修正。
