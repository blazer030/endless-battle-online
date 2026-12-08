## Context

`job-mastery-levels`（2026-12-08 封存）讓每個職業有熟練度 Lv 0～5，等級由累積點數算出來、不另存（`ProficiencyLevel.Of`）。`job-bonuses` 讓現職的補正（14 個目標、固定值或百分比）套在能力、戰鬥值與護甲上，計算集中在 `DerivedStats.From(Character, JobDefinition, EquipmentBonus)` 與 `JobBonusRules`；每個目標只取現職的一筆，沒有疊加。技能欄是主動 3、被動 2（`SkillLoadout.Validate`：不限職業，學過就能裝），武器技能是唯一「不用學就能在戰鬥中用」的先例。

使用者 2026-12-08 的決定：
- 待在同一個職業可以一路練到 Lv 5；被動加乘就是練職業的獎勵。
- 被動要能支援固定值與百分比；所有練過的職業疊加；數字暫定。
- 固定值先加在基礎能力，百分比跟職業補正的百分比相加後一起乘。
- 能力條件（裝備需求、轉職的能力條件）一律看最後的能力值；轉職只在轉的當下檢查。
- 奧義：Lv 5 自動學會、不花技能點、沒有等級，要裝進現有技能欄才生效，轉職後也能裝；先用現有技能效果做。

## Design Source

- Source：EBO 新比例畫面（claude.ai 成品 Y1nSuzweihhZm9NQEbZSts）v135（id 1796745788-2736），板子 CharacterFit 與 AdventureFit；EBO-design 2026-12-08～09 出稿。使用者確認了 v133（職業詳情、技能頁、冒險頁）與 v134（能力明細），並要求把傷害放進明細（v135 的傷害帳目沿用 v134 的樣式，使用者尚未單獨回覆這一塊）。
- Cache：`.spectra/design-cache/job-mastery-rewards/CharacterFit.dc.html`、`AdventureFit.dc.html`，數值表全文在同一資料夾的 `design-job-mastery-rewards-v135.md`（§1 職業詳情、§2 能力明細、§2b 傷害明細、§3 技能頁、§4 冒險頁）。實作以這份數值表與板子為準；下表只列最常用的。
- 板子上的色碼是設計稿的值；程式裡一律用 `frontend/src/ui/theme.css` 的變數（既有的職業頁變數優先，缺的才新增），不寫死色碼。

| 位置 | 值 |
| --- | --- |
| 熟練度獎勵五格卡 | 同「成長與補正」的深色金框卡；寬 362、內距 8 8 9；五欄等寬 67.6、欄距 2；卡高 80（有名稱折兩行時 94） |
| 每格 | 「Lv N」Cinzel 11／700；名稱 11px 行高 14（超過四個字折成四＋二）；值 Cinzel 14，貼底；格子 padding 5 0 6、圓角 4 |
| 已達到的格子 | 底 rgba(240,207,138,.13)、內框 1px rgba(240,207,138,.4)；Lv #FFE3A0、名稱 #D9C29A、值 700 #A8E6B0（負值 #FFA898） |
| 沒達到的格子 | 無底框；Lv 與名稱 #9A8768、值 400 #B0A080 |
| 奧義卡 | 上距 8；同職業技能卡但不能展開；圓章 48 加金圈 box-shadow 0 0 0 2px #E8B860, 0 0 8px rgba(240,190,90,.55)；卡高被動 161、主動 197 |
| 「奧義」章 | Noto Serif TC 11px／900、字距 .12em、#4A2C0C；底 linear-gradient(180deg,#FFEDB8,#E2B462)、外框 0 0 0 1px rgba(110,64,16,.55)、圓角 3、高 17、左右 6 |
| 奧義未習得 | 第二行「未習得・熟練度 Lv Max」；圓章 filter grayscale(.9) brightness(.75)、金圈 rgba(232,184,96,.4)、無光暈 |
| 「明細」鈕 | 52×24、圓角 12、padding 0 4 0 9；Noto Sans TC 12px／500、字距 .08em、#5A3E20；底 rgba(255,248,230,.6)、內框 1px rgba(90,60,30,.45) |
| 明細頁 | 同職業列表從右滑入 0.35 秒、同一張和紙底；padding 60 16 32；整頁捲 |
| 明細列 | 高 40、下框 1px dashed rgba(90,60,30,.3)；名稱 Noto Sans TC 14／500 #3A2410；結果 Cinzel 17／700 tabular-nums；⌄ 圓鈕 22、間距 8；展開 .25 秒 |
| 帳目框 | margin 0 20 10 10、padding 4 10 5、圓角 4、底 rgba(255,248,230,.55)、內框 1px rgba(90,60,30,.3)；每行 padding 3 0，項目 13px #6A5030，值 Cinzel 14 #3A2410；小計與結果行上框 1px rgba(90,60,30,.4)；結果 Cinzel 15／700 |

## Goals / Non-Goals

**Goals:**

- 內容能為每個職業定義五個等級獎勵與一個奧義技能，後台與試算表能編輯。
- 等級獎勵疊加進角色的能力、戰鬥值、護甲，所有用到這些數值的地方（戰鬥、角色頁、裝備需求、轉職條件）一致。
- 奧義不寫進存檔，由熟練度等級決定會不會。
- 12 個職業有暫定的內容可以實機試。

**Non-Goals:**

- 第三段（轉職回 1 等、保留能力、經驗公式）。
- 新的技能效果種類、技能欄數量、平衡報告、怪物、建角介紹冊。
- 練滿那一刻的提示（離線摘要或戰報加一行）：這次不做。
- 職業不打的那種傷害在能力頁維持顯示 0。

## Decisions

### 等級獎勵用跟職業補正同一組目標與種類

每個職業的 `proficiencyLevelBonuses` 是剛好五筆 `{target, kind, value}`，第 n 筆在該職業熟練度到 Lv n 時生效；目標是 `JobBonusTarget` 的 14 個、種類是 `Percent` 或 `Flat`。沿用同一組型別，後台表單、試算表、前端顯示（`jobBonusCells`）都能重用。五筆可以是同一個目標（戰士：力量 +10 五次，Lv 5 合計 +50），也可以每級不同。不採「一個獎勵 × 等級」的寫法：之後想讓某一級給不同的東西就要改結構。

### 固定值先加、百分比相加後一起乘

一個數值的算法：先得到「套加成前的值」（能力＝自己的能力＋有效裝備；戰鬥值＝調整後的敏捷或精神 × 係數＋裝備；護甲＝裝備護甲），加上現職補正的固定值與所有已達到等級獎勵的固定值，再把現職補正的百分比與所有已達到等級獎勵的百分比相加，一次套上去（照 `job-bonuses` 既有的「原值＋|原值|×百分比」、.5 遠離零進位、能力與戰鬥值不低於 0、護甲可為負）。現職補正每個目標只有一筆，所以沒有等級獎勵時結果跟現在完全相同。使用者選這個而不是「被動的百分比另外再乘一次」，避免數字膨脹太快。

### 等級獎勵與奧義都由熟練度點數算出來，不另存

跟熟練度等級一樣：`DerivedStats` 的計算多收一份「角色在各職業的熟練度」，算出每個職業的等級後取前 n 筆獎勵。奧義「會不會」＝該職業等級是不是 5。好處是內容改了獎勵或奧義，所有角色立刻一致，也不需要 migration 或補發。熟練度點數不會減少，所以不會有「會了又不會」。

### 奧義是技能內容裡的一般技能，由職業的 `masterySkillId` 指過去

奧義寫在 `skills.json`，剛好一個等級、金幣與技能點花費都是 0，而且不能出現在 `job-skills.json`（不然就能用學的）。職業用 `masterySkillId` 指定（可以不填）；一個技能最多當一個職業的奧義。裝備時視為「已學、Lv 1」：`SkillLoadout.Validate` 與戰鬥載入（`SkillLoadout.ForBattle`）除了已學的技能，也接受已練滿職業的奧義。奧義的發動條件、SP 消耗、冷卻照它在內容裡寫的，跟一般技能一樣。不採「練滿就永久生效、不佔欄位」：主動奧義沒辦法這樣做，而且練的職業愈多愈強，沒有取捨。

### 能力條件一律看調整後的能力值

轉職的能力條件改成比角色目前的調整後能力（跟角色頁顯示、裝備需求用的是同一個數字：自己的能力＋等級獎勵固定值＋有效裝備，再套現職補正與等級獎勵的百分比）。轉職成功後不回頭檢查：轉過去後補正變了、能力掉到條件以下也維持新職業，下次要轉進那個職業時再檢查。`GET /api/jobs` 的 `statRequirements[].met` 用同一個數字。這取代的是規格 `job-change`「Job change conditions」裡「met by the character's base stats (without equipment bonuses)」那句。

### 暫定的等級獎勵與奧義

數字與名稱都是暫定（使用者：之後連職業都定下來再想），每個職業五級給同一個獎勵。

| 職業 | 每級獎勵（×5） | 奧義 | 欄位 | 效果（用現有技能效果） |
| --- | --- | --- | --- | --- |
| 戰士 job-6 | 力量 Flat +10 | 不屈 | 被動 | 受到的傷害 −10%（DamageReduction，Any） |
| 術士 job-7 | 智力 Flat +10 | 魔力奔流 | 主動 | 自己魔法傷害 +30%，3 回合（StatChange） |
| 盜賊 job-8 | 敏捷 Flat +10 | 先機 | 被動 | 自己敏捷 +10%（StatChange） |
| 樂手 job-9 | 精神 Flat +10 | 安魂曲 | 主動 | 沉默對手 2 回合（Silence） |
| 狂戰士 job-10 | 力量 Flat +15 | 血怒 | 主動 | 物理 2 連擊，1 回合（MultiHit） |
| 騎士 job-11 | 物理護甲 Percent +2 | 聖盾 | 被動 | 自己物理護甲、魔法護甲各 +15%（StatChange） |
| 魔導師 job-12 | 魔法暴擊 Flat +100 | 隕星 | 主動 | 追加魔法傷害，看智力（BonusDamage） |
| 風水師 job-13 | 魔法抵抗 Flat +100 | 地脈 | 被動 | 自己魔法護甲 +20%、精神 +10%（StatChange） |
| 刺客 job-14 | 物理暴擊 Flat +100 | 致命 | 被動 | 自己物理暴擊傷害 +30（StatChange，PhysicalCriticalDamage） |
| 武術家 job-15 | 命中 Flat +100 | 連環 | 主動 | 物理 3 連擊，1 回合（MultiHit） |
| 舞者 job-16 | 迴避 Flat +100 | 幻舞 | 被動 | 自己迴避 +10（StatChange，Evasion） |
| 獸師 job-17 | 異常狀態抵抗 Flat +100 | 野性咆哮 | 主動 | 對手物理傷害 −20%，3 回合（StatChange，Opponent） |

主動奧義的發動機率、SP 消耗、冷卻與追加傷害的倍率，實作時比照該職業最高階主動技能滿級那一列填（寫進內容後列在回報裡），屬暫定數值。奧義的技能 id 用 `skills.json` 還沒用到的編號（實作時先確認，建議 `skill-601`～`skill-612`）。

### 能力頁只顯示總數，明細另開一頁並由專屬 API 提供

使用者 2026-12-08：「能力值那邊就直接看到總數就好／可以在能力值那邊多個頁面看目前能力是怎麼加總出來的，也比較好確認公式有沒有問題」，2026-12-09 要傷害也放進去。因此不在 `GET /api/characters/me` 加等級獎勵合計（原本的 `proficiencyBonuses` 取消），改成新的 `GET /api/characters/me/stat-breakdown`，打開明細頁時才取。明細的每個中間值都由 Domain 的同一套計算產生（跟 `DerivedStats` 共用，不另寫一份算式），前端只排版、不重算——這樣畫面才能拿來對公式。戰鬥值「看敏捷還是精神」由 API 給（`fromStat`），前端不放對照表。

### 畫面叫「熟練度獎勵」

EBO-design 提出、主 session 採用：畫面文字用「熟練度獎勵」，避免跟角色等級搞混。程式與內容欄位維持 `proficiencyLevelBonuses`。

### 平衡報告不套等級獎勵

參考角色沒有熟練度紀錄，等級獎勵是空的、技能欄不帶奧義，報告與基準數字不變。使用者 2026-12-08：之後要能自己選擇套用哪些等級獎勵，連同報告畫面的重新設計另開變更。

## Implementation Contract

- **Behavior**：角色在任何職業達到的等級獎勵，立刻反映在 `GET /api/characters/me` 的能力與戰鬥數值、戰鬥結算、裝備是否有效、轉職是否符合能力條件。某職業熟練度到 Lv 5 的角色可以把那個職業的奧義裝進對應種類的技能欄，戰鬥時跟一般技能一樣發動；沒到 Lv 5 時裝不上（`NOT_LEARNED`），已裝著的奧義不會出現這種情況（點數不會減少）。
- **Interface / data shape**：
  - `jobs.json` 每個職業：`proficiencyLevelBonuses`（五筆 `{target, kind, value}`，必填）、`masterySkillId`（字串或不填）。
  - `GET /api/jobs` 每個職業加 `proficiencyLevelBonuses`：`[{level, target, kind, value, reached}]`；`masterySkill`：`{id, name, slotType, timing, description, icon, rows, mastered}` 或 null。
  - `GET /api/characters/me/stat-breakdown`：`values`（14 筆，各有 `target`、`fromStat`、`base`、`equipment`、`jobFlat`、`proficiencyFlat`、`jobPercent`、`proficiencyPercent`、`value`）、`physicalDamage` 與 `magicDamage`（各為 null 或 `terms`［`stat`、`value`、`weight`］、`baseDamage`、`multiplier`、`equipmentAttack`、`maximum`、`stability`、`minimum`）。
  - 技能總覽（`GET /api/skills`、`POST /api/skills/learn` 的回應）：`jobs` 裡已練滿的職業，其 `skills` 最後多一筆奧義（`level` 1、`maxLevel` 1、`next` null、`mastery` true）；一般技能的 `mastery` 是 false。
  - `POST /api/skills/learn` 對奧義技能回 400 `WRONG_JOB`（沒有職業教它）。
  - 後台職業紀錄：`proficiencyLevelBonuses`、`masterySkillId`。
- **Failure modes**：內容載入時，等級獎勵不是五筆、目標或種類不認得、值是 0、百分比低於 −100；`masterySkillId` 指到不存在的技能、該技能不只一級、有金幣或技能點花費、出現在 `job-skills.json`、被兩個職業指到——都拒絕載入並指出職業 id；後台存檔同樣檢查，回 400 與欄位名。
- **Acceptance criteria**：規格的例子都有對應的測試；`./scripts/check.sh` exit 0；沒有任何等級獎勵的角色，數值與變更前相同（既有測試不改斷言就通過）。
- **Out of scope**：見 Non-Goals。

## Risks / Trade-offs

- [`DerivedStats.From` 的呼叫點都要多帶熟練度] → 先做一個行為不變的結構性步驟（參數加上、全部傳空），再開行為。
- [練滿多個職業後數值膨脹，現有怪物更不夠看] → 數字暫定；怪物重調跟地圖一起做，這次不處理，仍不能部署 NAS。
- [轉職條件改看最後能力，可以靠裝備跨過門檻] → 使用者明確要這樣；規格寫清楚只在轉的當下檢查。
- [奧義不在 `character_skills`，前端裝技能的候選清單要從技能總覽拿到] → 總覽把奧義列進該職業的 `skills`，前端 `slotSheet` 不用另外的來源。
