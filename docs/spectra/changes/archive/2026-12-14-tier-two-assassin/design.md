## Context

現況（2026-12-14 讀內容與程式確認）：

- job-14 叫刺客，二階，轉職條件是盜賊熟練度 Lv 3。`job-skills.json` 掛五招原版技能：skill-227 心眼、skill-235 假死、skill-242 背襲、skill-248 暗器、skill-434 施毒。這五招沒有別的職業在教；怪物技能（`monster-skills.json`）五招都用到，道具（`items.json`）用到 skill-227。
- 奧義 skill-609 叫致命：被動、1 級，內容是暫代的（物理暴擊傷害 +30 點）。怪物、道具、任務都沒有用到它。
- 技能零件（`SkillParts.cs`、`SkillStrike.cs`）已經有：出手清單與每筆的調整（`AlwaysHit`、`AlwaysCritical`、`DamageMultiplier`、`HitRate` 等，`DamageMultiplier` 只能帶機率、不能帶條件）；能力增減可以作用在對手的戰鬥值（騎士的凜然）；`DamageReduction`；`Stun`；效果的 `trigger` 有 `Evaded`（只能放在常駐一級、自己的能力增減，生效到自己下一次出手結束——一階盜賊的急影）與 `NormalAttackHit`。
- 常駐的一級（沒有條件）所有效果的 `rounds` 都必須是 0，整場有效；沒有「只在開場幾回合」的寫法。
- 沒有「對手 HP 低於某個比例」這種看對手血量的條件，也沒有斬殺。
- 戰鬥事件：觸發的技能事件有 `triggerKind`（`FollowUp`、`Endured`、`Reflected`），前端戰報照種類寫句子（規格 adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」）。
- 任務：mission-320「輝煌都市傳說(1)」要求 job-14 與 skill-434 Lv 3；mission-321 的前置是 mission-320，mission-322 的前置是 mission-321；monster-476「鵺」的 `missionId` 是 mission-322，也是 mission-322 要交的寵物，它在 `encounters.json` 有 4 列、`monster-skills.json` 有 3 列。沒有別的任務以 mission-322 為前置，配方也沒有用到這三個任務。mission-249、250（刺客修煉）只要求 job-14、沒有技能條件。mission-321 要打的 monster-484 沒有 `missionId`，是一般的怪。
- 主規格裡提到刺客舊技能的只有 wog-content-import 的「假死 is imported」情境（寫著 the job 刺客 can learn it）。

技能表的數字來自機制成品（`.design-work/work/mechanics/skilldata.py`），是 Claude 擬的示意值，沒有模擬過；學習金額沿用劍士、騎士那一套。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- job-14 教要害狙擊、煙霧彈、奇襲，練滿拿到致命暗殺；戰鬥中照說明生效。
- 四個新機制（開場回合、看對手 HP 的傷害倍率、迴避後必定命中／必定暴擊、斬殺）做成通用零件，玩家與怪物都能用，後台可以編輯，技能說明文字會描述。

**Non-Goals:**

- 其他二階職業與它們的技能不動（之後一個一個做）。
- 刺客的成長、補正、權重、轉職條件、熟練度不調；數值平衡等怪物重調後一起看。
- 不換立繪與戰鬥圖：job-14 的立繪、圖示、背景維持現有的圖；戰鬥圖還沒接進遊戲，不在這次。
- 不刪舊技能、不清存檔、沒有資料表變更：學過刺客舊技能的角色照樣能用、能升級。
- 學技能與升級的方式不動。
- 不改戰鬥畫面的演出（斬殺不做新的動畫）。
- 不在怪物內容裡使用新零件（移除 monster-476 以外不動怪物）。

## Decisions

### 技能編號

| 編號 | 技能 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| skill-731 | 要害狙擊 | 主動 | 攻擊 | 10 |
| skill-732 | 煙霧彈 | 主動 | 輔助 | 10 |
| skill-733 | 奇襲 | 被動 | 輔助（常駐） | 5 |
| skill-609 | 致命暗殺 | 被動 | 輔助（常駐） | 1 |

照劍士定的規則：二階每個職業留 10 個編號，劍士 711～719、騎士 721～729，刺客用 731～739。奧義沿用 `jobs.json` 已經指向的 skill-609，名稱與內容整個換掉。

### 舊的五招只從職業拿掉

和劍士、騎士相同：`job-skills.json` 裡 job-14 的五筆換成三筆新的，`skills.json` 不刪舊技能。不需要 migration。

### mission-320、321、322 與 monster-476 移出內容

job-14 不再教施毒（skill-434）之後，mission-320 要求的技能沒有任何職業教。使用者 2026-12-13 對 mission-318、319 的決定是「相關的任務都先移掉」，2026-12-14 對騎士的 mission-323、324 再確認一次（「任務照之前做法移掉」），這次照同一個做法：

| 移除 | 名稱 | 原因 |
| --- | --- | --- |
| mission-320 | 輝煌都市傳說(1) | 要求 skill-434 Lv 3，施毒不再有職業教 |
| mission-321 | 輝煌都市傳說(2) | 前置是 mission-320 |
| mission-322 | 輝煌都市傳說(3) | 前置是 mission-321 |
| monster-476 | 鵺 | 只為 mission-322 存在（任務怪，也是要交的寵物），連同它的 4 列遭遇與 3 列怪物技能 |

存檔裡指到這三個任務的紀錄不刪、不寫 migration（任務板與擊殺計數本來就略過內容裡沒有的任務）。mission-249、250 留著。monster-484 留著。

monster-476 是可以抓來交的寵物，存檔裡可能有這個物種的寵物。現在只有測試存檔；實作時先確認「存檔裡的寵物物種不在內容裡」時寵物頁與冒險怎麼處理，會出錯就回報，在這個變更裡決定怎麼處理（Claude 的決定：先查再定，不預先寫 migration）。

之後其他二階職業換技能時，mission-328、331、334、337 會遇到同樣的情況，到時候各自處理。

### 規格裡的例子

wog-content-import「Monster and weapon skills are imported」的「假死 is imported」情境寫著刺客可以學假死。改成「沒有職業教、怪物照樣在用」。其他規格沒有拿刺客的舊技能或這三個任務當例子。

### 要害狙擊：一筆出手，命中值用現有的能力增減

一筆出手（物理傷害、該級百分比、1 下）。「這一擊的命中值降低」做成同一級的能力增減：自己的 `HitRating`、負的百分比、`rounds` 1。攻擊技能作用在自己身上的效果只算在那一次出手（規格 battle-turn-flow），所以不會影響同回合其他出手。沒有用出手調整的 `HitRate`：那是命中率的百分點，機制成品寫的是命中值的百分比。

Lv 5 起這筆出手加調整 `AlwaysCritical`（現有，照現有規則不受暴擊率上限與對手暴擊抵抗影響）。Lv 10 再加一個帶條件的 `DamageMultiplier`（新，見下一節）。

實作時先用測試確認「攻擊技能同一級、自己的 `HitRating` 負百分比會算在這一下的命中上」；不是的話回報，在這個變更裡補上。

### 新零件一：傷害倍率看對手的 HP（`opponentHitPointsBelow`）

`{ "kind": "DamageMultiplier", "percent": 130, "opponentHitPointsBelow": 30 }`。

- 出手調整 `DamageMultiplier` 多一個可選欄位 `opponentHitPointsBelow`（1～99）：每一下在結算前看防守方，HP × 100 低於這個值 × 最大 HP 時這個倍率才算。
- 多段出手每一下各自判斷（前一下把對手打到門檻以下，後一下就算）。
- 不能和 `chance` 一起用（Claude 的決定：先不做「有機率＋有條件」的組合）。其他種類的調整不能帶這個欄位。
- 看的是那一下實際要打的對象：寵物代擋時仍然看主人的 HP（Claude 的決定：條件寫的是「對手」，寵物不是對手）。

沒有做成一級的條件（`conditions`）：條件不成立整招就不放，這裡要的是招照放、只是傷害有沒有加成。

### 煙霧彈：迴避觸發放進持續中的輔助技能

Lv 1～9 用現有零件：自己的 `EvasionRating` 百分比、該級回合數；Lv 5 起加 `DamageReduction`（`Any`、10%）同樣回合數。

Lv 10 的「期間迴避成功後，下一次攻擊必定命中、必定暴擊」需要兩個擴充：

1. `trigger` `Evaded` 現在只能放在常駐的一級。放寬成也可以放在有條件、有持續效果的輔助技能一級裡：這次發動的持續期間（同一級其他效果還在持續的期間）才會被迴避觸發，觸發後和現有規則一樣生效到自己下一次出手結束。持續結束時若已經觸發、還沒出手，仍然保留到下一次出手結束（Claude 的決定：迴避到了就算數）。
2. 新效果 `GuaranteedStrike`（見下一節）。

### 新零件二：必定命中／必定暴擊的下一次出手（`GuaranteedStrike`）

`{ "kind": "GuaranteedStrike", "alwaysHit": true, "alwaysCritical": true, "rounds": 0, "trigger": "Evaded" }`，`alwaysHit`、`alwaysCritical` 至少一個是 true。

- 一定要有 `trigger` `Evaded`、`rounds` 0（這次只開放由迴避觸發）。可以放在常駐的一級，或上一節放寬後的輔助技能一級。
- 生效期間，持有者那一次行動裡的每一下（普通攻擊、技能出手、同一次行動裡的追加出手）照出手調整 `AlwaysHit`、`AlwaysCritical` 的規則處理：照物理判定的必定命中、照魔法判定的本來就必中；必定暴擊不受暴擊率上限與對手暴擊抵抗影響。
- 寵物的出手不算。持有者那一次行動被暈眩，照現有迴避觸發的規則，算用掉。

沒有用「命中率 +100、暴擊率 +100」的能力增減代替：暴擊率有 75% 上限、對手有暴擊抵抗，做不到「必定」。

### 奇襲：常駐效果加開場回合

對手的 `HitRating`、`EvasionRating` 各降該級百分比，帶 `openingRounds` 3（Lv 5 是 5）；Lv 5 再加 `Stun`（機率 100）帶 `openingRounds` 1。

實作時先用測試確認「常駐、對手、百分比的 `EvasionRating` 增減」現在就支援（騎士那次確認過 `HitRating` 與兩個暴擊值）；不支援就回報，在這個變更裡補上。

### 新零件三：開場回合（`openingRounds`）

`{ "kind": "StatChange", "target": "Opponent", "stat": "HitRating", "percent": -15, "rounds": 0, "openingRounds": 3 }`。

- 效果多一個可選欄位 `openingRounds`（至少 1）：只在戰鬥的第 1 回合到第 N 回合有效，第 N+1 回合起不再有效，整場不會再回來。
- 只能放在常駐一級的能力增減（自己或對手都可以）與 `Stun`，`rounds` 仍然是 0；不能和 `trigger`、`when`、`whileHitPointsBelow` 一起用，不能在出手的 `onHit` 裡。
- 帶 `openingRounds` 的 `Stun`：那幾回合內，對手每次出手前照現有暈眩的規則擲一次（機率 ×（1 − 對手的異常狀態抵抗率））。機制成品寫「第一回合敵人暈眩」，這裡機率設 100、仍然會被抵抗（Claude 的決定：暈眩一律過抵抗，不為這一招開例外；要必中的話之後把抵抗的規則一起談）。
- 常駐一級的 `Stun` 現在沒有明確的規則（載入只擋持續回合不是 0 的情況，正式內容裡沒有這種技能——2026-12-14 查過 0 筆）。這次定成：常駐一級的 `Stun` 一定要帶 `openingRounds`、`rounds` 0，沒帶的載入拒絕。

沒有做成「開場自動發動一次、持續 N 回合的輔助技能」：被動欄的技能沒有發動、冷卻、SP，放進主動的規則會多出一堆不適用的檢查。

### 新零件四：斬殺（`Execute`）

`{ "kind": "Execute", "opponentHitPointsBelow": 15, "rounds": 0, "trigger": "CriticalHit" }`。`trigger` 多一個值 `CriticalHit`，這次只有 `Execute` 可以用。

- 常駐。持有者的一下攻擊（普通攻擊或技能出手，含追加出手；兩面的一下只要有一份暴擊就算）打中而且暴擊，那一下的傷害結算完之後，防守方還活著、HP × 100 低於這個值 × 最大 HP，就把剩下的 HP 全部扣掉。
- 看的是那一下打完之後的 HP（Claude 的決定：機制成品寫「暴擊時，若敵人的 HP 低於…」，沒寫先後；打完再看比較直覺，也比較強）。
- 扣掉的量不過護甲、不吃減傷、不受單次傷害上限（聖盾）限制、不會被反射、不算一下命中（不觸發命中後的效果與累加）。
- 不屈（`Endure`）照樣撐住：被斬殺的一方有次數時以 1 HP 撐住、用掉一次；之後再被暴擊可以再斬殺。
- 那一下暴擊本身就致命、被不屈撐住時不斬殺（使用者 2026-12-14：「暴擊打死→因為都死了所以沒有觸發致命暗殺→觸發不屈，因為同一擊的效果應該要一起算；然後如果是打到15%以下→觸發致命暗殺打死→觸發不屈」）。
- 寵物代擋的那一下不斬殺；寵物的暴擊不觸發。持續傷害、反射不是攻擊，不觸發。
- 持有者被沉默時不觸發（和現有常駐觸發的規則一致）。
- 斬殺把對手打倒時，同一次行動剩下的出手不打。
- 每次斬殺記一筆技能事件，`triggered` 為 true、`triggerKind` 是新的 `Executed`，帶扣掉的 HP 與對手剩餘 HP。
- 對怪物同樣成立（怪物帶這個零件時可以斬殺玩家）；這次不在怪物內容裡使用。沒有「頭目免疫」的設定（見風險）。

### 戰報與畫面

前端把 `Executed` 的技能事件寫成一句戰報（規格 adventure-screen 的表），舞台上照現有「技能持續傷害」的方式顯示數字，不做新的動畫。句子不直接寫對手倒下：對手有不屈時會撐住，倒下與撐住由後面現有的事件各自寫。`triggerKind` 多一個值會改到 OpenAPI 與 `schema.ts`，前端轉換層要認得。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的奇襲：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和劍士、騎士相同。

要害狙擊、煙霧彈都是 `Chance` 100（冷卻結束、SP 夠就放）。

### 說明文字

新零件的句子寫在規格 skill-effects、skill-strikes 的表。句子以 `SkillSummary` 現有的寫法為準（例如暈眩、對手戰鬥值增減的用字）；規格的例句若和現有格式不同，回報後改規格。

### 圖示

四張（skill-731、732、733、609）由 EBO-design 照一階、劍士、騎士圖示的畫風與規格產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。圖到之前畫面顯示技能的佔位圖，不擋其他任務。skill-609 現在若已有圖示，換成新的。

### 硬規則

- 內容檔：只改 `backend/content/*.json`，用完整名稱；新欄位 `openingRounds`、`opponentHitPointsBelow`、`alwaysHit`、`alwaysCritical`，新種類 `GuaranteedStrike`、`Execute`，新的 `trigger` 值 `CriticalHit`。
- 資料表、scaffold 產生檔：不涉及。
- `schema.ts`：兩份都由 `pnpm generate:api` 重新產生，不手改。
- admin 路由：不新增路由；技能紀錄的讀寫沿用現有 endpoint，檢查寫在 Application／Domain。
- 遊戲規則只寫在 Domain；錯誤只回代碼。

## Implementation Contract

**行為**

- 規格 tier-two-assassin-skills 的表是內容的依據：四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-effects 與 skill-strikes 新增、修改的條文是四個新零件的依據；每個情境與例子都要有測試。
- 新零件對怪物同樣成立；這次不在怪物內容裡使用。
- 載入檢查照 skill-effects「The assassin parts are refused where they are not supported」與 skill-strikes「A damage adjustment can depend on the opponent's HP」的表；錯誤是 `GameContentException`，訊息點名技能與等級。
- 技能說明文字（`SkillSummary`）照 skill-effects「Effect text describes the assassin parts」與 skill-strikes 的表。
- 後台：技能紀錄與表單可以讀寫四個新零件。
- 戰報：照 adventure-screen 修改後的表。

**介面**

- 內容欄位：效果的 `openingRounds`；出手調整 `DamageMultiplier` 的 `opponentHitPointsBelow`；效果種類 `GuaranteedStrike`（`alwaysHit`、`alwaysCritical`）與 `Execute`（`opponentHitPointsBelow`）；`trigger` 的值 `CriticalHit`。
- 戰鬥事件：技能事件的 `triggerKind` 多一個值 `Executed`，其餘形狀不變。OpenAPI 與兩份 `schema.ts` 重新產生。

**失敗時**

- 內容不合規則：載入丟 `GameContentException`；後台存草稿回 400 與載入的訊息，草稿不變（和騎士的零件相同）。
- 前端收到不認得的 `triggerKind`：照現有做法處理，這次只需要認得 `Executed`。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 平衡報告重存基準，回報 job-14 在各地點四個數字的變化（其他職業不該變，有變要說明）。
- 實機：盜賊熟練度 Lv 3 的角色轉成刺客，學三招、裝上，打一段冒險：要害狙擊與煙霧彈會發動、開場回合內對手的命中與迴避確實降低（從戰報的命中情況或技能說明確認）、說明文字與表一致、沒有讀取失敗或頁面錯誤；後台打開 skill-731 Lv 10 能看到並修改 `opponentHitPointsBelow`、打開 skill-733 Lv 5 能看到 `openingRounds`。致命暗殺要練滿才有，實機看不到就註明由戰鬥測試覆蓋。

**範圍內**：job-14 的技能關聯、四招的內容、四個新零件（Domain、載入、說明文字、後台）、`Executed` 事件與戰報、移除三個任務與一隻任務怪、規格例子對應的測試、圖示匯入。
**範圍外**：其他職業、job-14 的數值、立繪與戰鬥圖、舊技能內容、存檔、戰鬥動畫、怪物內容（移除 monster-476 以外）。

## Risks / Trade-offs

- **數字沒有模擬過**：要害狙擊 Lv 10 是必定暴擊的 210%、對手殘血時再 ×1.3；致命暗殺讓每隻怪物實際少 15% 的 HP（要暴擊才觸發）。平衡報告出來後回報，數值等怪物重調時一起看。
- **斬殺對高血量的怪特別有利**：頭目的 15% 是很大的量，這次沒有免疫的設定；怪物重調時若要限制，再加欄位。反過來，怪物帶斬殺會讓玩家在 15% 以下被直接打倒，這次不放進怪物內容。
- **致命暗殺可以帶到任何職業**：奧義練滿後其他職業也能裝，暴擊高的職業都受益；這是奧義原本的設計，這次不處理。
- **開場暈眩會被抵抗**：機制成品的說法是「第一回合敵人暈眩」，實作是機率 100 再過抵抗，抵抗高的怪不一定暈；說明文字要照實寫。
- **迴避觸發放寬後的組合**：持續中的技能被迴避觸發、持續結束、不屈、暈眩的先後，測試要照規格的例子一條一條寫。
- **移除 monster-476**：存檔若有這個物種的寵物，行為要先查（見決策）。
- **立繪還是舊圖**：刺客的職業圖沒有換。
- 完成後仍不能部署 NAS（怪物重調前）。
