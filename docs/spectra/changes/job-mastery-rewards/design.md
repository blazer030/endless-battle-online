## Context

`job-mastery-levels`（2026-12-08 封存）讓每個職業有熟練度 Lv 0～5，等級由累積點數算出來、不另存（`ProficiencyLevel.Of`）。`job-bonuses` 讓現職的補正（14 個目標、固定值或百分比）套在能力、戰鬥值與護甲上，計算集中在 `DerivedStats.From(Character, JobDefinition, EquipmentBonus)` 與 `JobBonusRules`；每個目標只取現職的一筆，沒有疊加。技能欄是主動 3、被動 2（`SkillLoadout.Validate`：不限職業，學過就能裝），武器技能是唯一「不用學就能在戰鬥中用」的先例。

使用者 2026-12-08 的決定：
- 待在同一個職業可以一路練到 Lv 5；被動加乘就是練職業的獎勵。
- 被動要能支援固定值與百分比；所有練過的職業疊加；數字暫定。
- 固定值先加在基礎能力，百分比跟職業補正的百分比相加後一起乘。
- 能力條件（裝備需求、轉職的能力條件）一律看最後的能力值；轉職只在轉的當下檢查。
- 奧義：Lv 5 自動學會、不花技能點、沒有等級，要裝進現有技能欄才生效，轉職後也能裝；先用現有技能效果做。

## Goals / Non-Goals

**Goals:**

- 內容能為每個職業定義五個等級獎勵與一個奧義技能，後台與試算表能編輯。
- 等級獎勵疊加進角色的能力、戰鬥值、護甲，所有用到這些數值的地方（戰鬥、角色頁、裝備需求、轉職條件）一致。
- 奧義不寫進存檔，由熟練度等級決定會不會。
- 12 個職業有暫定的內容可以實機試。

**Non-Goals:**

- 第三段（轉職回 1 等、保留能力、經驗公式）。
- 新的技能效果種類、技能欄數量、平衡報告、怪物、建角介紹冊。
- 畫面的視覺數值：等 EBO-design 的稿，之後用 ingest 補 Design Source、`character-screen` 規格差異與畫面任務的細節。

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

### 平衡報告不套等級獎勵

參考角色沒有熟練度紀錄，等級獎勵是空的、技能欄不帶奧義，報告與基準數字不變。使用者 2026-12-08：之後要能自己選擇套用哪些等級獎勵，連同報告畫面的重新設計另開變更。

## Implementation Contract

- **Behavior**：角色在任何職業達到的等級獎勵，立刻反映在 `GET /api/characters/me` 的能力與戰鬥數值、戰鬥結算、裝備是否有效、轉職是否符合能力條件。某職業熟練度到 Lv 5 的角色可以把那個職業的奧義裝進對應種類的技能欄，戰鬥時跟一般技能一樣發動；沒到 Lv 5 時裝不上（`NOT_LEARNED`），已裝著的奧義不會出現這種情況（點數不會減少）。
- **Interface / data shape**：
  - `jobs.json` 每個職業：`proficiencyLevelBonuses`（五筆 `{target, kind, value}`，必填）、`masterySkillId`（字串或不填）。
  - `GET /api/jobs` 每個職業加 `proficiencyLevelBonuses`：`[{level, target, kind, value, reached}]`；`masterySkill`：`{id, name, slotType, timing, description, icon, rows, mastered}` 或 null。
  - `GET /api/characters/me` 加 `proficiencyBonuses`：`[{target, kind, value}]`，同一個目標與種類合計成一筆，沒有就空清單。
  - 技能總覽（`GET /api/skills`、`POST /api/skills/learn` 的回應）：`jobs` 裡已練滿的職業，其 `skills` 最後多一筆奧義（`level` 1、`maxLevel` 1、`next` null、`mastery` true）；一般技能的 `mastery` 是 false。
  - `POST /api/skills/learn` 對奧義技能回 400 `WRONG_JOB`（沒有職業教它）。
  - 後台職業紀錄：`proficiencyLevelBonuses`、`masterySkillId`。
- **Failure modes**：內容載入時，等級獎勵不是五筆、目標或種類不認得、值是 0、百分比低於 −100；`masterySkillId` 指到不存在的技能、該技能不只一級、有金幣或技能點花費、出現在 `job-skills.json`、被兩個職業指到——都拒絕載入並指出職業 id；後台存檔同樣檢查，回 400 與欄位名。
- **Acceptance criteria**：規格的例子都有對應的測試；`./scripts/check.sh` exit 0；沒有任何等級獎勵的角色，數值與變更前相同（既有測試不改斷言就通過）。
- **Out of scope**：見 Non-Goals。畫面任務在設計稿確認前不動工。

## Risks / Trade-offs

- [`DerivedStats.From` 的呼叫點都要多帶熟練度] → 先做一個行為不變的結構性步驟（參數加上、全部傳空），再開行為。
- [練滿多個職業後數值膨脹，現有怪物更不夠看] → 數字暫定；怪物重調跟地圖一起做，這次不處理，仍不能部署 NAS。
- [轉職條件改看最後能力，可以靠裝備跨過門檻] → 使用者明確要這樣；規格寫清楚只在轉的當下檢查。
- [奧義不在 `character_skills`，前端裝技能的候選清單要從技能總覽拿到] → 總覽把奧義列進該職業的 `skills`，前端 `slotSheet` 不用另外的來源。
