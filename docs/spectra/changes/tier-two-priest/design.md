## Context

現況（2026-12-15 讀內容、程式與主規格確認）：

- job-13 叫風水師，二階，`parentId` 是 job-7（術士），轉職條件（`proficiencyRequirements`）只有「job-7 Lv 3」一筆。`jobs.json` 的 `proficiencyRequirements` 是清單，主規格 job-change「Job change conditions」已經有「一個職業要求兩個職業」的情境，載入檢查在 job-proficiency-levels「Job content carries level costs and proficiency requirements」；所以兩個前置職業現在就寫得出來，不需要新機制。同一條主規格另有一句「every second-tier job SHALL require level 3 of its parent job」。
- 騎士（job-11，戰士＋樂手）在 tier-two-knight 沒有動轉職條件：現在仍然只要求 job-6 Lv 3，`parentId` 仍是 job-6。
- `job-skills.json` 的 job-13 掛 18 招原版技能：skill-191～196 魔劍（地、水、火、木、風、毒）、skill-197～202 魔盾（同六種）、skill-203 雷火、skill-209 暴雪、skill-215 劍雨、skill-221 星芒、skill-348 屬性迫害、skill-560 黑渦。這 18 招沒有別的職業在教。
  - 怪物技能（`monster-skills.json`）用到其中 13 招：skill-191（2 列）、192（6）、193（1）、197（2）、198（3）、199（4）、200（1）、202（1）、203（5）、209（5）、215（8）、221（13）、348（1）；沒有怪物用的是 skill-194、195、196、201、560。
  - 武器附帶技能（`items.json`）用到 skill-209 暴雪：item-1831、item-2340、item-2341（都叫藍星石）。
  - 前置技能：劍雨要雷火 Lv 4、星芒要暴雪 Lv 3、屬性迫害要星芒 Lv 3。
- 奧義 skill-608 叫地脈：被動、1 級，內容是暫代的（魔法護甲 +20%、魔法抵抗 +10%）。怪物、道具、任務都沒有用到它；內容清單（`content-manifest.json`）沒有它的技能圖示。
- skill-771、772、773 還沒有人用（`skills.json` 的 7xx 只到 skill-733）。
- 內容裡另有一招原版的「治癒術」skill-82：沒有職業教、13 列怪物技能在用。新的治癒術（skill-772）和它同名、是兩招不同的技能，做法同騎士的反擊（skill-722 與 skill-153）。
- 任務（`missions.json`）：
  - mission-331「忙碌的一天(1)」要求 job-13、前置 mission-317、`requiredSkill` 是 skill-348 Lv 1；mission-332 的前置是 mission-331，mission-333 的前置是 mission-332。沒有別的任務以 mission-333 為前置。
  - monster-483「虛空惡魔」的 `missionId` 是 mission-333，`encounters.json` 有 4 列、`monster-skills.json` 有 3 列。mission-332 的擊殺目標 monster-482「聖堂怨靈」沒有 `missionId`，是一般怪物。
  - mission-333 的獎勵 item-3266「天使之翼」是 recipe-179（聖靈風暴．空）的材料，沒有別的來源。先前移除的 mission-319、322、324 的獎勵道具也是同一類配方的材料，當時配方都留著。
  - mission-246、247、248「風水師修煉(劍雨／星芒／屬性迫害)」只要求 job-13、交道具、沒有技能條件、獎勵金錢 0。mission-315 的說明文字裡有「根據風水師們的調查」。
- 技能零件（`SkillParts.cs`、`SkillStrike.cs`、`SkillCaster.cs`、`WogBattle.cs`、`RoundResolver.cs`、`SkillPartsReader.cs`、`SkillSummary.cs`）已經有的：
  - `Restore`：`scaling`、`percentOfDamage`、`percentOfMaximum` 三擇一，另有 `criticalMultiplier`。出手的命中後效果（`onHit`）觸發時，`percentOfDamage` 用的是那一下的傷害（`SkillCaster.StrikeLanded` 把那一下的傷害傳進 `Trigger`），有回復量才記一筆 `triggered` 的技能事件。
  - 發動條件 `HitPointsBelow`（祝福之曲在用，單獨一個條件、沒有 `Chance`）。
  - `RestoreOverTime`：只接受 `scaling`、`rounds` 至少 1；每回合開頭持續傷害之後回復，有回復量才記一筆 `lasting` 的技能事件並佔一個動作的時間。常駐技能在 `SkillCaster.RestoreOverTimeBySkill` 裡本來就算「生效中」，只是載入擋掉了 `rounds` 0。
  - 常駐的自己能力增減（百分比的 `PhysicalArmor`、`MagicArmor`；地脈就是）。
  - `whileHitPointsBelow`：只能放在自己的能力增減與減傷，不能在 `onHit`。
  - 出手調整 `DamageMultiplier` 的 `opponentHitPointsBelow`（刺客加的）。
  - `Endure`（每場有次數、不受沉默影響）、技能事件的 `triggerKind`：`FollowUp`、`Endured`、`Reflected`、`Executed`。
  - 沒有的：回復量依自己的 HP 變動、比較雙方 HP 比例的出手條件、解除減益、常駐或照最大值比例的每回合回復、受傷後 HP 低於門檻時的回復。
- 改名：舊名「風水師」與英文「Geomancer」出現的地方見決策「改名的影響範圍」。劍士那次（狂戰士→劍士）改了 `jobs.json`，主規格的職業表與前端的 `jobTexts.ts` 沒有跟著改（現在 job-10 在那些地方仍寫狂戰士／Berserker）。

技能表的數字來自機制成品（`.design-work/work/mechanics/skilldata.py` 的 `TIER_TWO`、`MASTERY`、`COSTS`、`TRIGGERS`），是 Claude 擬的示意值，沒有模擬過；學習金額沿用劍士那一套。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- job-13 以祈禱師的名字出現，教聖光、治癒術、默禱，練滿拿到神恩；戰鬥中照說明生效。
- 五個新機制做成通用零件：內容檔可設定、後台表單可編、說明文字會描述，玩家、怪物、寵物都適用。

**Non-Goals:**

- 其他二階職業與它們的技能不動（各自的變更處理）。
- job-13 的成長、傷害設定、戰鬥值權重、暴擊傷害、補正、熟練度獎勵、熟練度門檻不調；數值平衡等怪物重調後一起看。
- 轉職條件與 `parentId` 不動（見決策「轉職條件這次不動」）。
- 不換立繪：job-13 的立繪、圖示、背景、場景圖維持現有的圖。
- 不刪舊技能、不清存檔、沒有資料表變更：學過風水師舊技能的角色照樣能用、能升級。
- 學技能與升級的方式不動。
- 不改任何畫面版面，不做新的戰鬥演出；解除減益不新增戰報句子。
- 不在怪物內容裡使用新零件（移除 monster-483 以外不動怪物）。
- 「同線技能加成」「職業特性」還沒做，這次不碰。
- 主規格 character-stats、combat-formulas 的職業表與 mission-246～248 的文字不改（見決策「改名的影響範圍」）。

## Decisions

### 技能編號

| 編號 | 技能 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| skill-771 | 聖光 | 主動 | 攻擊 | 10 |
| skill-772 | 治癒術 | 主動 | 輔助 | 10 |
| skill-773 | 默禱 | 被動 | 輔助（常駐） | 5 |
| skill-608 | 神恩（原地脈） | 被動 | 輔助（常駐） | 1 |

照劍士定的規則，二階每個職業留 10 個編號；祈禱師用 771～779（主對話指定）。奧義沿用 `jobs.json` 已經指向的 skill-608，名稱與內容整個換掉。

### 舊的 18 招只從職業拿掉

和劍士、騎士、刺客相同：`job-skills.json` 裡 job-13 的 18 筆換成三筆新的，`skills.json` 不刪舊技能（怪物與武器在用，學過的角色靠編號繼續使用與升級）。不需要 migration。

魔劍六招在機制成品的安排是「合成一招、改成元素劍士的奧義」；那是元素劍士變更的事，這次只把它們從 job-13 拿掉。

### 改名的影響範圍

| 出現的地方 | 內容 | 處理 |
| --- | --- | --- |
| `backend/content/jobs.json` | job-13 的 `name` | 改成祈禱師 |
| `frontend/src/game/jobTexts.ts` | job-13 的英文副標 `Geomancer`、介紹「借地脈之力削弱敵人的風水師。」 | 英文改 `Priest`；介紹改成一句符合新定位的情境文字（照機制成品祈禱師頁的語氣，不寫操作說明） |
| `frontend/src/ui/character/testing.ts` | 測試用職業表的一列 `["job-13", "風水師", …]` | 改成祈禱師；有測試的期望值因此要改就一起改並回報 |
| `backend/balance-baseline/report.json` | 職業名稱 | 重存基準時自然更新 |
| `backend/content/missions.json` mission-331～333 | 給任務的 NPC「風水師 希爾迪斯」 | 任務移除（見下一個決策） |
| `backend/content/missions.json` mission-246～248 | 標題「風水師修煉(劍雨)」等、說明「專門為風水師設計」 | 不改（Claude 的決定，照前例：劍士改名後 mission-240、241 仍叫「狂戰士修煉」；騎士換技能後 mission-242、243 仍叫「騎士修煉(反擊)」）。列為待使用者決定 |
| `backend/content/missions.json` mission-315 | 說明文字「根據風水師們的調查」 | 不改：是世界觀裡的人物，不是玩家職業 |
| 主規格 character-stats「Jobs define the main stat and the HP and SP growth」、combat-formulas「Jobs define how damage is built」 | 表格列名「job-13 風水師」 | 不改（Claude 的決定，照劍士的前例：這兩張表的 job-10 現在仍寫狂戰士）。表是照職業編號核對數值，名稱只是標籤；還有三個二階職業會改名，建議全部做完後一次整理 |
| `docs/art/prompts/demo/` 的 AssetsJBg.md、AssetsJJob.md、BattleCodex.md、generations.jsonl | 當時產圖的提示詞 | 不改：是歷史紀錄 |
| `docs/superpowers/`、`docs/research/`、已封存的變更 | 舊文件 | 不改 |

主規格裡拿 job-13 舊技能當例子的三處都還成立，不用改：wog-content-import 的「魔盾-水 用 Lv 1」（技能還在、monster-88 還在用）、skill-effects 的「劍雨的條件」、monster-skills 的「星芒的戰報」。

後端測試裡指名 job-13 舊技能關聯的只有 `TierOneJobSkillsTests` 的職業技能表（job-13 那一列列出 18 招）；`OfficialSkillTests` 核對 skill-560 的數值（技能還在，不受影響）；`OfficialJobStatsTests`、`JsonGameContentTests` 核對 job-13 的數值（這次不調，不受影響）。

### mission-331、332、333 與 monster-483 移出內容

job-13 不再教屬性迫害（skill-348）之後，mission-331 要求的技能沒有任何職業教。照使用者 2026-12-13、2026-12-14 對同類任務的決定處理：

| 移除 | 名稱 | 原因 |
| --- | --- | --- |
| mission-331 | 忙碌的一天(1) | 要求 skill-348 Lv 1，屬性迫害不再有職業教 |
| mission-332 | 忙碌的一天(2) | 前置是 mission-331 |
| mission-333 | 忙碌的一天(3) | 前置是 mission-332 |
| monster-483 | 虛空惡魔 | 只為 mission-333 存在（`missionId` 指向它），連同它的 4 列遭遇與 3 列怪物技能 |

- monster-482 聖堂怨靈留著：它沒有 `missionId`，是一般怪物。
- recipe-179 留著：材料 item-3266 天使之翼暫時沒有來源，做法和先前三個職業任務線的配方相同。
- 存檔裡指到這三個任務的紀錄不刪、不寫 migration（任務板與擊殺計數本來就略過內容裡沒有的任務）。
- mission-246、247、248 留著（沒有技能條件）。
- monster-483 是任務怪；實作時先確認它不是可以孵化的物種（`MonsterDefinition.Hatchable` 看 `missionId`），是的話照刺客那次 monster-476 的結論處理並回報。

### 職業數值這次不調

對照機制成品的定位（術士＋樂手；「唯一能穩定回血的職業，聖光攻擊的同時回復 HP。傷害中下，治療要花 SP」）看 job-13 現在的數值：

| 項目 | 現在的值 | 判斷 |
| --- | --- | --- |
| 主能力、傷害權重 | 智力；智力 1.1、精神 0.6，魔法倍率 0.9，穩定度 80，普通攻擊魔法 | 合：術士的智力加樂手的精神，傷害中下、穩定 |
| 成長 | 力量 1–2、智力 3–4、敏捷 1–1、精神 2–2、HP 35–55、SP 10–14 | 大致合：SP 成長高，治療花得起。力量 1–2 是風水師用魔劍留下的，祈禱師用不到 |
| 戰鬥值權重 | 魔法抵抗（智力 0.3、精神 0.9）、魔法護甲（精神 0.4），其餘預設 | 合 |
| 補正 | 智力 +10%、魔法護甲 +10% | 合：治癒術照智力算 |
| 熟練度獎勵 | 每級魔法抵抗 +10 | 不衝突 |
| 暴擊傷害 | 物理 150、魔法 130 | 不衝突 |

結論（Claude 的判斷）：沒有哪一項「不改就不合理」，照前三個變更的做法都不調。可以考慮、但不在這次做的：把成長的力量 1–2 挪給精神、把熟練度獎勵換成和回復有關的能力。列為待使用者決定。

### 轉職條件這次不動

已定的方向是複合線要兩個基本職的熟練度，內容檔與規則現在就能表達（見 Context）。這次不加「job-9 Lv 3」（Claude 的決定，照騎士的前例）：

- 騎士同樣是複合線（戰士＋樂手），tier-two-knight 沒有動轉職條件；只改祈禱師會讓兩個複合職業的門檻不一致。
- 主規格 job-proficiency-levels 寫著「二階職業都要求上一階職業 Lv 3」，要改就要連這一句一起改，並決定 `parentId`（畫面上職業書依它分線）在複合線怎麼用。
- 建議六條複合線的轉職條件另開一個變更一次處理。

### 聖光：用現有的回復加兩個新欄位

一筆出手（來源 `MagicDamage`、類型 `Magic`、1 下、該級倍率），命中後效果（`onHit`）是 `Restore`（`HitPoints`、`percentOfDamage` 該級比例、`rounds` 0）。Lv 1～4 只用現有零件。

- Lv 5 起這個 `Restore` 帶 `lowHitPoints`（低於 50%、×2），見「新零件一」。
- Lv 10 這筆出手帶調整 `DamageMultiplier` 125 與 `opponentHitPointsShareAboveOwn`，見「新零件二」。
- 發動條件 `Chance` 100（冷卻結束、SP 夠就放），和其他二階攻擊技能相同。

回復量照那一下實際造成的傷害（過護甲、魔法抵抗、減傷、單次傷害上限之後，暴擊算在內）。實作時先用一條測試確認「攻擊技能出手的 `onHit` 回復照那一下的傷害算、記一筆 `triggered` 的技能事件」確實如此；不是的話回報，在這個變更裡補上。

### 治癒術：條件與回復用現有零件

發動條件只有 `HitPointsBelow` 60（機制成品的發動條件；和祝福之曲一樣不另外加 `Chance`）。效果是 `Restore`（`HitPoints`、`scaling` 智力 × 該級倍率、`rounds` 0）。

- 倍率用機制成品顯示的一位小數：3.0、3.3、3.7、4.0、4.3、4.7、5.0、5.3、5.7、6.0（Claude 的決定：內容檔寫看得到的數字）。
- Lv 5 起加 `Cleanse`（`count` 1），見「新零件三」。
- Lv 10 的 `Restore` 帶 `lowHitPoints`（低於 30%、×1.5）。

### 默禱與神恩

默禱：常駐的 `RestoreOverTime`（`SkillPoints`、`percentOfMaximum` 該級比例、`rounds` 0），見「新零件四」；Lv 5 再加兩個常駐的自己能力增減（`PhysicalArmor` +10%、`MagicArmor` +10%，現有零件）。機制成品註明 Lv 5 護甲提高的量是暫定的，規格照 10 寫，之後在後台改。

神恩：常駐的 `Rescue`（`hitPointsBelow` 25、`percentOfMaximumHitPoints` 40、`uses` 1），見「新零件五」。

### 新零件一：回復量在 HP 低時乘倍率（`lowHitPoints`）

`{ "kind": "Restore", "resource": "HitPoints", "percentOfDamage": 22, "rounds": 0, "lowHitPoints": { "below": 50, "multiplier": 2 } }`

- `Restore` 多一個可選欄位 `lowHitPoints`：`below` 是 1～99 的整數，`multiplier` 大於 1、最多 10。
- 回復結算的當下（還沒加上這次回復），施放者 HP × 100 低於 `below` × 最大 HP 時，回復量乘 `multiplier`；在四捨五入前乘，和 `criticalMultiplier` 可以同時成立。
- 三種回復量的寫法（`scaling`、`percentOfDamage`、`percentOfMaximum`）、回 HP 或回 SP 都可以帶；門檻看的一律是施放者的 HP。這一招另有 HP 消耗時，看付完消耗之後的 HP。
- 可以放在一級的效果清單，也可以放在出手的 `onHit`；`RestoreOverTime` 不能帶。

沒有沿用 `whileHitPointsBelow`、再放第二個回復效果來湊「兩倍」：兩個效果的數字要手動保持一致，而且「×1.5」得換算成另一個數字，後台編起來容易錯。

### 新零件二：傷害倍率看雙方的 HP 比例（`opponentHitPointsShareAboveOwn`）

`{ "kind": "DamageMultiplier", "percent": 125, "opponentHitPointsShareAboveOwn": true }`

- 出手調整 `DamageMultiplier` 多一個可選欄位，只接受 `true`：每一下在結算前比較雙方，對手的 HP ÷ 最大 HP 大於自己的 HP ÷ 最大 HP 時這個倍率才算；相等不算。用乘法比較（對手 HP × 自己最大 HP ＞ 自己 HP × 對手最大 HP），不做除法。
- 多段出手每一下各自判斷。
- 讀哪一個對手和 `opponentHitPointsBelow` 相同（寵物代擋時仍然讀主人的 HP）。
- 不能和 `chance`、`opponentHitPointsBelow` 一起用；其他種類的調整不能帶（Claude 的決定：先不做條件的組合）。

沒有用發動條件 `HitPointsBelowOpponent`：那個條件比的是 HP 的數值不是比例，而且條件不成立整招就不放，這裡要的是招照放、只是傷害有沒有加成。

### 新零件三：解除減益（`Cleanse`）

`{ "kind": "Cleanse", "count": 1, "rounds": 0 }`

- 發動時解除施放者身上最多 `count`（1～10）個減益。減益指對手的技能施加在施放者身上、還在持續回合內的效果：`Stun`、`DamageOverTime`、數值是負的對手能力增減。
- 不算減益、解不掉的：常駐效果（被動、奧義給的，含只在開場回合有效的）、沉默（被沉默時技能本來就放不出來）、對手加在牠自己身上的增益。依據是機制成品「移除類只對有持續回合的效果有用，常駐效果動不到」。
- 順序（機制成品的草案）：先 `Stun`，再 `DamageOverTime`，最後能力降低；同一種裡先解剩餘回合最多的，再相同就照對手的出場順序、技能欄位順序、效果在清單裡的順序。
- 一個效果算一個：對手一招同時降兩項能力時，解一次只解掉其中一項。
- 被解除的效果當場失效（暈眩不再擲、持續傷害不再跳、能力當場恢復）；對手那一招「還在持續、不能再發動」的回合數不變，那一招其他的效果照舊。
- 沒有減益可解時什麼都不做，技能其餘的效果照常。
- 只能放在有發動條件的一級的效果清單，`rounds` 0；不能在 `onHit`，不能帶 `when`、`trigger`、`whileHitPointsBelow`、`extension`、`openingRounds`。
- 不新增戰鬥事件的欄位與戰報句子（Claude 的決定：這次不改畫面；玩家從之後不再被暈眩、不再跳傷害看到結果）。

咒術師的中毒（可以疊層的持續傷害）還沒做；到時候「解一個」是解一層還是整個中毒，在咒術師的變更裡定。

### 新零件四：每回合回復可以常駐、可以照最大值比例

`{ "kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 2, "rounds": 0 }`

- `RestoreOverTime` 的回復量改成 `scaling` 與 `percentOfMaximum` 二擇一；`percentOfMaximum` 是該資源最大值的比例（大於 0、最多 100）。
- 可以放在沒有發動條件（常駐）的一級，這時 `rounds` 必須是 0：裝著就每回合回復，從第 1 回合起，在現有「每回合回復」的那一步（持續傷害之後）。有發動條件的一級照舊（`rounds` 至少 1、發動後下一回合開始回復）。
- 常駐的每回合回復不佔戰鬥時間（Claude 的決定）：有回復量才記一筆 `lasting` 的技能事件，時間是那一回合開頭。主動技能的每回合回復照舊佔一個動作。理由：被動每回合多佔一拍會把每場戰鬥拉長，每小時經驗反而變低。戰報沿用現有的句子「〈技能〉持續作用，你回復 N 點 SP。」
- 合奏（`BuffAmplify`）不放大常駐的回復（現有規則：常駐技能不算）。

沒有做成新的效果種類：行為就是每回合回復，只差「不用發動」與「照比例」。

### 新零件五：低血回復（`Rescue`）

`{ "kind": "Rescue", "hitPointsBelow": 25, "percentOfMaximumHitPoints": 40, "uses": 1, "rounds": 0 }`

- 常駐。持有者受到任何傷害（一下攻擊、持續傷害的一跳、削減目前 HP 的傷害、反射）之後，那次傷害引起的事都結算完（不屈、斬殺、反射），持有者還活著、HP × 100 低於 `hitPointsBelow` × 最大 HP、這一場還有次數，就回復最大 HP × `percentOfMaximumHitPoints`%（四捨五入、最多補滿），用掉一次。
- 只在受到傷害之後檢查：帶著低 HP 進戰鬥、付 HP 消耗，都不觸發。
- 不會擋下致命的一擊：那一下把 HP 打到 0 就倒下。靠不屈以 1 HP 撐住時，接著觸發（先記撐住、再記回復）。被斬殺到 0 不觸發。這是 Claude 的決定，機制成品只寫「HP 低於 25% 時」；它不是「HP 歸零時」那一類，不排進那一類的先後順序。
- 一次行動有好幾下時，每一下之後各檢查一次，回復後下一下打在回復後的 HP 上。
- 次數每場從頭算；和不屈一樣不受沉默影響。
- 每次觸發記一筆技能事件，`triggered` 為 true、`triggerKind` 是新的 `Rescued`，帶回復量；不佔戰鬥時間。
- 只能放在常駐一級的效果清單，`rounds` 0，`hitPointsBelow` 1～99，`percentOfMaximumHitPoints` 大於 0、最多 100，`uses` 至少 1。

沒有做成「帶 `trigger` 的 `Restore`」：它需要門檻與次數兩個自己的欄位，和 `Endure`、`Execute` 一樣獨立成一種比較清楚。

### 戰報與畫面

前端把 `Rescued` 的技能事件寫成一句戰報（規格 adventure-screen 的表），舞台上照現有「回復」的方式顯示數字，不做新的動畫。`triggerKind` 多一個值會改到 OpenAPI 與 `schema.ts`，前端轉換層要認得。

默禱的每回合回復用現有 `lasting` 事件的句子與顯示；因為它不佔時間，前端要確認一筆沒有時間長度的 `lasting` 事件播放時不會和同一時間的下一個事件擠在一起（寫測試並在實機看）。

### 學習金額與說明文字

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的默禱：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和劍士、騎士、刺客相同。

新零件的句子寫在規格 skill-effects、skill-strikes 的表。句子以 `SkillSummary` 現有的寫法為準（例如 `回復 HP 傷害×22%`、`最大值×2%`）；規格的例句若和現有格式不同，回報後改規格。

### 圖示

四張（skill-771、772、773、608）由 EBO-design 照一階與前三個二階職業圖示的畫風與規格產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。圖到之前畫面顯示技能的佔位圖，不擋其他任務。

### 硬規則

- 內容檔：只改 `backend/content/*.json`，用完整名稱；新欄位 `lowHitPoints`（`below`、`multiplier`）、`opponentHitPointsShareAboveOwn`、`RestoreOverTime` 的 `percentOfMaximum`，新種類 `Cleanse`（`count`）、`Rescue`（`hitPointsBelow`、`percentOfMaximumHitPoints`、`uses`）。
- 資料表、scaffold 產生檔：不涉及（沒有 migration）。
- `schema.ts`：兩份都由 `pnpm generate:api` 重新產生，不手改。
- admin 路由：不新增路由；技能紀錄的讀寫沿用現有 endpoint，檢查寫在 Application／Domain。
- 遊戲規則只寫在 Domain；錯誤只回代碼。
- 沒有取代 docs/superpowers 的舊裁定。

## Implementation Contract

**行為**

- 規格 tier-two-priest-skills 的表是內容的依據：四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值；job-13 的名稱是祈禱師。
- 規格 skill-effects 與 skill-strikes 新增、修改的條文是五個新零件的依據；每個情境與例子都要有測試。
- 新零件對怪物與寵物同樣成立；這次不在怪物內容裡使用。
- 載入檢查照 skill-effects「The priest parts are refused where they are not supported」與 skill-strikes「A damage adjustment can depend on the two sides' HP shares」的表；錯誤是 `GameContentException`，訊息點名技能與等級。
- 技能說明文字（`SkillSummary`）照 skill-effects「Effect text describes the priest parts」與 skill-strikes 的例句。
- 後台：技能紀錄與表單可以讀寫五個新零件。
- 戰報：照 adventure-screen 修改後的表。
- 畫面上 job-13 的英文副標是 `Priest`，介紹是一句新的情境文字。

**介面**

- 內容欄位：見「硬規則」列的欄位與種類。
- 戰鬥事件：技能事件的 `triggerKind` 多一個值 `Rescued`，其餘形狀不變。OpenAPI 與兩份 `schema.ts` 重新產生。

**失敗時**

- 內容不合規則：載入丟 `GameContentException`；後台存草稿回 400 與載入的訊息，草稿不變。
- 前端收到不認得的 `triggerKind`：照現有做法處理，這次只需要認得 `Rescued`。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 平衡報告重存基準，回報 job-13 在各地點四個數字的變化（其他職業不該變，有變要說明）。
- 實機：術士熟練度 Lv 3 的角色轉成祈禱師（職業名稱與英文副標正確），學三招、裝上，打一段冒險：聖光會發動並回復 HP、HP 低於 60% 時治癒術會發動、默禱每回合回復 SP 而且戰鬥節奏沒有因此停頓、說明文字與表一致、沒有讀取失敗或頁面錯誤；後台打開 skill-771 Lv 10 能看到並修改 `lowHitPoints` 與 `opponentHitPointsShareAboveOwn`、打開 skill-773 能看到 `percentOfMaximum`。神恩要練滿才有，實機看不到就註明由戰鬥測試覆蓋。

**範圍內**：job-13 的名稱與英文副標、技能關聯、四招的內容、五個新零件（Domain、載入、說明文字、後台）、`Rescued` 事件與戰報、移除三個任務與一隻任務怪、圖示匯入。
**範圍外**：其他職業、job-13 的數值與轉職條件、立繪、舊技能內容、存檔、戰鬥動畫與畫面版面、怪物內容（移除 monster-483 以外）、主規格職業表的列名、mission-246～248 的文字。

## Risks / Trade-offs

- **數字沒有模擬過**：聖光每 4～5 回合一次、回復傷害的 15～30%（低血時兩倍）；治癒術 Lv 10 一次回智力 6 倍；默禱每回合回 10% SP 可能讓治癒術幾乎不缺 SP；神恩再多一次 40%。祈禱師可能打不死、戰鬥拖很久。→ 平衡報告出來後回報四個數字與平均回合數，數值等怪物重調時一起看。
- **默禱的護甲 +10% 是暫定的**（機制成品註明）。→ 內容檔可改，規格的表到時候跟著改。
- **神恩可以帶到任何職業**：奧義練滿後其他職業也能裝，高血量的職業（騎士）特別有利；這是奧義原本的設計，這次不處理。
- **常駐回復不佔時間**：同一個時間點會有回合開始與回復兩筆事件。→ 前端測試與實機確認播放不擠在一起；有問題就回報，改回佔一個動作或另外處理。
- **解除減益沒有戰報**：玩家看不到解掉了什麼。→ 這次接受；要顯示的話之後加事件欄位與句子。
- **解除減益遇到寵物**：怪物的減益照 pet-combat 的規則落在牠當回合的目標身上，怪物那回合打寵物時，玩家身上沒有可解的。→ 規格寫明照當下落在施放者身上的算，測試照規格的例子寫。
- **先後順序的組合**：低血回復與不屈、斬殺、反射、多下出手的先後，規格寫了，測試要照例子一條一條寫。
- **recipe-179 暫時做不出來**：材料 item-3266 的來源（mission-333）移除了，和先前三條職業任務線相同。
- **mission-246～248 還寫著風水師**、主規格兩張職業表還寫著舊名（job-10 也是）。→ 待使用者決定要不要一次整理。
- **其他二階職業的提案同時在寫**：吟遊詩人的戰歌、和聲也需要「照最大值比例的每回合回復」；每個提案都會改 adventure-screen 的戰報表、missions 與 wog-content-import 的移除清單。→ 後做的那一個要以先封存的主規格為底重寫這幾條。
- **立繪還是舊圖**：祈禱師的職業圖是風水師的圖。
- 完成後仍不能部署 NAS（怪物重調前）。

## Open Questions

需要使用者決定（都有預設，不擋實作）：

1. 職業數值要不要調（預設不調）：成長的力量 1–2 挪給精神、熟練度獎勵換成別的能力。
2. 轉職條件要不要加「樂手 Lv 3」（預設不加，建議複合線一起做）。
3. mission-246～248「風水師修煉」的文字要改名、移除，還是照前例留著（預設留著）。
4. 主規格兩張職業表的列名要不要現在改（預設不改，建議全部二階做完後一次整理，連 job-10 一起）。
5. 常駐的每回合回復不佔戰鬥時間、每回合一句戰報，可以嗎（預設如此）。
6. 解除減益不顯示在戰報，可以嗎（預設如此）。
