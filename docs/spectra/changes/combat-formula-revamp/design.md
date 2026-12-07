## Context

戰鬥現在照 WOG 原版：`RoundResolver.ChooseKind` 以物攻≥魔攻決定整場打物理或魔法、`WogDamage.Fight` 算「攻²÷防−防」、魔法必中、`RoundResolver.CriticalOdds` 的暴擊在能力比兩倍時到頂、`RoundResolver.PlayerStrikesFirst` 只看誰敏捷高、`EscapeRules.Chance` 固定 10%。第二段（stats-seven-to-four）已經把能力減成四項、護甲只來自裝備、HP 與 SP 上限存在角色上，但算式沒動。

使用者 2026-12-07 定案的新規則全文整理在 `.design-work/work/mechanics/site/plan-combat.html`（git 忽略；同一份內容在成品「EBO 遊戲機制」的「戰鬥公式」頁）。這份 design 把它落成可以實作的規則，並標明哪些是使用者定案、哪些是 Claude 的決定。

限制：遊戲規則只寫在 Domain；Api 不做計算；後台的計算在 Application 與 Domain；模擬用固定種子、結果可重現；`schema.ts` 用 `pnpm generate:api` 產生。

## Design Source

- 來源：新比例成品 `Y1nSuzweihhZm9NQEbZSts`（EBO-design，2026-12-07～08）。各處以這些版本為準：冒險設定 v101、商店 v103、角色頁戰鬥數值與背包能力面板 v104、冒險頁跳字 v110 定稿（暴擊的爆炸感、MISS、魔法抵抗的 B 案，使用者 2026-12-08 選定）。
- 快取：`.spectra/design-cache/combat-formula-revamp/`——`CharacterFit.dc.html`、`BagFit.dc.html`、`ShopFit.dc.html`、`ForgeFit.dc.html`、`AdventureFit.dc.html`，以及數值表 `design-phase3-v101.md`（一份筆記，依版本分段；同一處有新舊兩段時以較新的段落為準，筆記開頭有「第三段目前有效的段落」索引，標了作廢的段落不要看）。
- 規則：第 7 組任務不得自行決定任何視覺數值；筆記沒寫到的就停下回報。稿上的戰鬥數值是示意，數字以實作的公式為準。

以下是各處的重點數值（完整內容在筆記）：

**角色頁戰鬥數值（v104）**：六項三欄兩列，上排物理傷害｜魔法傷害｜命中，下排物理護甲｜魔法護甲｜迴避；`grid-template-columns: repeat(3, 1fr)`、gap 6；每格置中、名稱 12px、數字 16px、不換行；不列 HP、SP 上限。

**背包能力面板（v101 的版面＋v104 的命中迴避）**：left 84、top 74、寬 222、padding 7 10、兩欄 62px｜126px、欄距 14；左欄能力四項；右欄表頭「戰鬥｜物理｜魔法」（h4 樣式、字距 .04em），列「傷害」「護甲」為 grid 24px｜1fr｜1fr、欄距 12、數字靠右 700 tabular-nums；表下 margin-top 3、padding-top 3、上緣 1px dashed `rgba(232,200,136,.25)`，再各一行「命中」「迴避」（名稱靠左、數字靠右，右緣對齊魔法欄）；底列跨兩欄的 HP｜SP（Cinzel 11px 700）。數字千分位。換裝預覽：變多 `--bag-up`、變少 `--bag-down`，▲▼ 11px 在數字左邊（`position:absolute; right:100%; margin-right:1px`）。面板高 139、底到 213。

**道具屬性全名（v101）**：物理攻擊、魔法攻擊、物理護甲、魔法護甲、HP 上限。「名稱＋數值」不拆行：名稱與數值之間用 U+00A0，範圍的「～」前後加 U+2060，容器 `word-break: keep-all`，只在「、」後換行。背包詳情的鑲嵌列改兩行（魔石名一行、效果一行，行高 1.45）；鐵舖精鍊卡「上限 +N｜加成合計」左邊不換行、加成靠右可換行、行高 1.45；背包排序鈕與選單、商店購買卡、鐵舖清單版面不改。

**商店（v103）**：菜單列效果最多兩行（`-webkit-line-clamp: 2`、行高 1.4，拿掉 nowrap 與 ellipsis），列高 `min-height: 64px`、上下 padding 4；效果文字不寫孔數。孔畫在道具圖下緣：空孔圖、置中一排、間距 1、`drop-shadow(0 1px 1px rgba(0,0,0,.6))`；菜單列 46×46 的圖用 10×10 的孔、距下緣 3；購買卡 63×63 的圖用 12×12 的孔、距下緣 4，分類那行不寫孔數；購買卡條件數字加千分位。

**冒險頁跳字（v110 定稿；實作只看筆記文末「傷害跳字定稿（v110）」那一段，裡面有全部 keyframes）**：受擊方頭上置中疊成一欄（gap 2），由上到下物理→魔法，每行晚 0.1 秒；真實傷害自己一行。位置：怪物中心 x 308、第一行 top＝地面線 −106；主角中心 x 80、top＝地面線 −150。Cinzel 700、千分位。顏色（字／描邊／光暈）：物理 #FF6B57／#5C0F06／rgba(255,80,50,.55)；魔法 #7CCBFF／#0B2B5E／rgba(70,160,255,.55)；真實 #FFFFFF／#3A3530／rgba(255,255,255,.75)。字級（怪物頭上／主角頭上）：一般 26／22、暴擊 36／31、魔法抵抗 21／18、暴擊＋魔法抵抗 28／24。暴擊：數字猛縮再彈開（dmgCrit），背後 16 道放射光芒（dmgBurst，直徑 124／104，約 0.3 秒；暴擊＋魔法抵抗時較小、較暗）。魔法抵抗：數字灰藍 #8FB4D6、無外光暈，受擊方身上一團淡藍光點往外散開、往上飄、約 0.38 秒淡掉（實作建議用十幾個絕對定位的小圓點）。MISS：Cinzel 700、20px（主角 17）、字距 .1em、淡紅 #F6C9C1＋物理描邊，斜往右上飄開、不放大不炸，z-index 高於同一擊的光芒。不放任何「暴擊」「抵抗」字樣。戰報：魔法抵抗另起一句 muted 灰字「史萊姆抵抗了魔法，傷害減半。」／「你抵抗了魔法，傷害減半。」。新的顏色加在 `theme.css` 的變數（建議名見筆記），舊的 `--adventure-damage-text` 與 `--adventure-hurt-*` 不再用。

**冒險設定（v101）**：「攻擊方式」整張卡拿掉，其餘三張卡（自動用藥、自動住宿、逃跑）照原樣往上補，不加說明文字。

## Goals / Non-Goals

**Goals:**

- 戰鬥的每一個判定都照新公式，玩家、怪物、寵物、傭兵用同一套。
- 職業的傷害權重、物理加乘、魔法加乘、穩定度是內容資料，後台可以改，平衡報告能看出改了之後的差別。
- 76 招技能不重寫資料就能在新公式下運作。
- 每一項任務做完，後端 build、全部測試、前端與後台的檢查都是綠的。

**Non-Goals:**

- 不重調怪物與裝備的數值；做完後仍不能部署到 NAS。
- 職業補正、熟練度 Lv 1～5、奧義、轉職保留、戰力、經驗公式、技能書。
- 裝備加命中、迴避、暴擊率、暴擊傷害的欄位。
- 不刪資料表欄位、不新增 migration。

## Decisions

### 使用者定案的公式

以下都是使用者定案，實作不得改數字；常數集中在 Domain 的一個類別（`CombatFormulas`）。

- 基礎傷害＝四項有效能力（含裝備）各乘職業權重後加總。
- 物理上限＝基礎傷害×物理加乘×（1＋裝備的物理攻擊÷100）；魔法上限＝基礎傷害×魔法加乘×（1＋裝備的魔法攻擊÷100）。下限＝上限×穩定度。
- 每一下在下限與上限之間擲；暴擊時不擲，取上限×暴擊傷害（物理 150%、魔法 130%）。先判命中，中了才判暴擊。
- 減傷＝護甲÷（護甲＋係數×這一擊的傷害），上限 90%，係數 1。穿甲先把護甲乘上（1−穿甲%）。
- 物理的命中率＝命中值×125%÷（命中值＋迴避值×0.3），夾在 20%～100%；沒中就是 0 傷害。魔法一定命中（使用者 2026-12-07：物理會打空但暴擊傷害高，魔法不會打空、被抵抗也還有一定比例的傷害）。
- 魔法抵抗（使用者定名；跟下面的異常狀態抵抗是兩個值、分開算；用機率觸發是因為固定比例就只是另一種魔法護甲）：防守方的觸發率＝自己精神÷（自己＋對手精神）×40%，觸發時那一份魔法傷害在護甲減傷之後再乘 50%。機制是使用者定的，40% 與 50% 是 Claude 給的示意數字。暴擊的魔法也能被抵抗；物理與真實傷害不會。
- 暴擊率＝5%＋自己÷（自己＋對手）×30%，物理比敏捷、魔法比精神；加上技能後總上限 75%。
- 先攻率＝自己敏捷²÷（自己敏捷²＋對手敏捷²），夾在 5%～95%。
- 逃跑率＝10%＋自己敏捷÷（自己＋怪物敏捷）×80%＋技能加成，上限 90%。
- 異常狀態抵抗率＝自己精神÷（自己＋對手精神）×60%；暈眩、封技的機率乘（1−抵抗率），持續傷害乘（1−抵抗率）。
- 持續傷害與直接扣血是真實傷害，不看護甲。
- 怪物穩定度預設 70%，裝備倍率固定 1。

### Claude 的決定：數值怎麼取整與擲骰

- 上限、下限、暴擊後的值、減傷後的值都四捨五入（.5 遠離零），用現有的 `DerivedStats.RoundLikePhp`。
- 一份傷害只要命中，減傷後至少 1。
- 擲傷害：用現有的 `PhpRandom.Between(random, 下限, 上限)`（整數、含兩端）。
- 擲機率：`random.NextDouble() × 100 < 機率` 算成功（機率是小數，不先取整）。若 `IRandomSource` 沒有小數的方法，用 `PhpRandom.Between(random, 1, 10000) <= round(機率×100)`；實作時讀 `IRandomSource` 決定並寫進測試。
- 比例裡的能力小於 1 時當 1（怪物的精神、敏捷可能是 0）。

### Claude 的決定：12 個職業的示意數字

權重、物理加乘、魔法加乘、穩定度寫在 `jobs.json` 每個職業的 `damage` 物件：`{"weights": {"strength": 1.2, "agility": 0.4}, "physicalMultiplier": 1, "magicMultiplier": 0, "stability": 75}`（沒寫的權重是 0；兩個加乘各自是 0 以上的小數、互不相干，不能同時是 0；`stability` 是 1～100）。

使用者 2026-12-08 的決定：不用「物理佔幾成、其餘是魔法」，改成物理加乘與魔法加乘兩個獨立的數字。一般職業相加是 1，但可以特殊：例如物理 1、魔法 0.1 等於每下攻擊附帶 10% 的魔法傷害；偏防守的職業可以只有 0.9。哪個職業用哪種特殊值是 Claude 給的示意（騎士物理 0.9、風水師魔法 0.9 當偏防守的例子，武術家物理 1＋魔法 0.1 當附帶魔法的例子），之後用平衡報告調。

| 職業 | 權重 | 物理加乘 | 魔法加乘 | 穩定度 |
| --- | --- | --- | --- | --- |
| 戰士 | 力量 1.2、敏捷 0.4 | 1 | 0 | 75 |
| 術士 | 智力 1.3、精神 0.3 | 0 | 1 | 70 |
| 盜賊 | 敏捷 1.0、力量 0.6 | 1 | 0 | 65 |
| 樂手 | 精神 1.0、智力 0.6 | 0 | 1 | 70 |
| 狂戰士 | 力量 1.5、敏捷 0.3 | 1 | 0 | 55 |
| 騎士 | 力量 1.2、精神 0.3 | 0.9 | 0 | 85 |
| 魔導師 | 智力 1.6、精神 0.2 | 0 | 1 | 65 |
| 風水師 | 智力 1.1、精神 0.6 | 0 | 0.9 | 80 |
| 刺客 | 敏捷 1.2、力量 0.5 | 1 | 0 | 60 |
| 武術家 | 敏捷 0.9、力量 0.8 | 1 | 0.1 | 75 |
| 舞者 | 精神 1.1、敏捷 0.6 | 0.3 | 0.7 | 70 |
| 獸師 | 精神 0.9、力量 0.8 | 0.6 | 0.4 | 70 |

舞者、獸師與武術家兩個加乘都大於 0，讓「物理那一份擲命中、魔法那一份必中但可能被魔法抵抗」的路徑有正式內容在用。

### Claude 的決定：命中值與迴避值的來源

命中值＝迴避值＝有效敏捷×1（只有物理用得到，名稱就叫命中、迴避）。怪物可以在資料上直接填這兩個值，沒填就用敏捷。技能的「命中」「迴避」仍是百分點：加減在算出來的命中率上，再夾回 20%～100%，只影響物理那一份。裝備這一段不加命中、迴避。

### Claude 的決定：怪物機械式對應

`monsters.json` 的數值不動，鍵改名（見「內容檔的鍵與值用完整名稱」）：原本的 `at`、`mat` 改叫 `physicalDamage`、`magicDamage`，當物理、魔法傷害的上限；`df`、`mdf` 改叫 `physicalArmor`、`magicArmor`。怪物每次出手只打一份：物理上限≥魔法上限打物理，否則 80% 魔法、20% 物理（照現在的 `RoundResolver.ChooseKind`，改成比上限）。新增可選欄位 `hit`、`evasion`、`stability`、`armorPenetration`，都沒寫時用預設。`MonsterFormula.Baseline` 的係數不動。強度重調另開變更。

### Claude 的決定：技能效果對應到新數值

資料不重寫，只改種類名稱與套用的位置。`skills.json` 的 `stat` 與 `basis` 值跟著改名（值首字大寫，例如 `PhysicalDamage`；下表左欄是改名前的種類，右欄的新名稱在內容檔裡都首字大寫）。

| 現在 | 改成 | 套用方式 |
| --- | --- | --- |
| `attack`（百分比） | `physicalDamage` | 物理那一份的上限與下限一起乘 |
| `attack`（固定值、依能力） | `physicalDamage` | 加在物理上限（乘完裝備倍率之後），下限照穩定度重算 |
| `magicAttack` | `magicDamage` | 同上，套在魔法那一份 |
| `defense`、`magicDefense` | `physicalArmor`、`magicArmor` | 改護甲 |
| `agility`、`spirit` | 不變 | 改能力；命中值、迴避值、先攻、暴擊、抵抗都跟著變 |
| `hitRate`、`evasion` | 不變 | 百分點，加減在命中率上，只影響物理那一份（魔法必中） |
| `physicalCriticalChance`、`magicCriticalChance` | 不變 | 百分點，加在暴擊率上，總上限 75% |
| `physicalCriticalCap`、`magicCriticalCap` | `physicalCriticalDamage`、`magicCriticalDamage` | 百分點，加在暴擊傷害（物理 150%、魔法 130%）上（豪鬼、熱情律動） |
| `escapeRate` | 不變 | 加在逃跑率上，上限 90% |
| 追加傷害 `Physical`／`Magic` | 不變 | 加在那一份擲出來的傷害上、減傷之前；那一份沒命中就沒有 |
| 追加傷害 `Any` | 不變 | 照攻方的物理加乘與魔法加乘的比例分給兩份（怪物全給打的那一份） |
| 連打 `Physical`／`Magic` | 不變 | 那一份打 N 下；混合職業兩份的下數各算各的 |
| 減傷 | 不變 | 護甲減傷之後再乘 |
| 屬性倍率 | 不變 | 減傷之前乘在兩份上 |
| 依據 `attack`、`magicAttack`、`defense` | `physicalDamage`、`magicDamage`、`physicalArmor` | 取施放者那一份的上限、護甲 |
| 暈眩的 `chanceByStat` | 移除 | 假死改成只有固定機率，由精神抵抗 |

密藥與住宿的加成種類名稱不變：`Attack` 乘物理上限、`Magic` 乘魔法上限、`Defense`、`MagicDefense` 乘護甲（現在 `Buffs.ApplyTo` 乘的是物攻、魔攻、物防、魔防）。

### Claude 的決定：寵物的一擊

出擊率、命中 2/3、物理魔法各一半都不變。暴擊率用新算式，比（主角敏捷＋精神）對（怪物敏捷＋精神），暴擊傷害 150%。傷害＝寵物的攻或魔（暴擊時×1.5），不擲浮動，再用怪物的護甲算減傷；原本附加的 1 點拿掉。代擋不變：怪物那一下照對主角的算法算完，整下由代擋量承受。

### Claude 的決定：名稱與 API 欄位

- 角色 `stats`：`strength`、`intelligence`、`agility`、`spirit`、`physicalDamage`、`magicDamage`、`physicalArmor`、`magicArmor`、`hit`、`evasion`、`maxHealthPoints`、`maxManaPoints`。`physicalDamage`、`magicDamage` 是上限。
- 道具加成（遊戲 API 與後台 API）：`attack`→`physicalAttack`、`defense`→`physicalArmor`、`magicDefense`→`magicArmor`，`magicAttack` 不變，多 `armorPenetration`。內容檔的鍵跟著改成同樣的名稱（見下一節）。
- 存在資料庫的精鍊、魔石 JSON（`EnhancementJson`）鍵不改，多 `armorPenetration`。
- 攻擊事件：`parts` 陣列，每份有 `kind`（`Physical`／`Magic`）、`hit`、`critical`、`damage`；事件保留合計的 `damage` 與 `targetHealthPointsAfter`，原本事件上的 `kind`、`hit`、`critical` 移除。技能事件多 `trueDamage`（布林）標示持續傷害與直接扣血。
- 冒險設定：`attack` 從請求與回應移除。資料表欄位留著不讀不寫（刪欄位要另外問使用者）。

### Claude 的決定：內容檔的鍵與值用完整名稱

使用者 2026-12-07 的決定：內容檔也改成完整名稱；內容會留在專案的 JSON，不搬進資料庫，所以值得把檔案本身整理好。以下的對照是 Claude 定的，原則是「跟後台紀錄、遊戲 API 用同一個字」。先做、單獨成一組結構性任務（數值與行為不變），後面的任務都在新名稱上進行。

鍵（所有內容檔，含巢狀的 `bonus`、`refine`、`stone.fixed／min／max`、`requires`、`growth`、`start`、`weights`）：

| 舊 | 新 | 出現在 |
| --- | --- | --- |
| `str`、`smart`、`agi` | `strength`、`intelligence`、`agility` | 道具、職業、怪物（`spirit` 不變） |
| `hp`、`sp` | `healthPoints`、`manaPoints` | 職業成長與起始值、怪物 |
| `hpMax` | `maxHealthPoints` | 道具加成、精鍊、魔石 |
| `supplyHp`、`supplySp` | `supplyHealthPoints`、`supplyManaPoints` | 道具 |
| `at`、`mat`、`df`、`mdf`（道具） | `physicalAttack`、`magicAttack`、`physicalArmor`、`magicArmor` | 道具加成、精鍊、魔石 |
| `at`、`mat`、`df`、`mdf`（怪物） | `physicalDamage`、`magicDamage`、`physicalArmor`、`magicArmor` | 怪物（怪物沒有武器，這兩個數字就是傷害上限） |
| `jobExp` | `jobExperience` | 怪物 |
| `meet` | `encounterRate` | 怪物（後台紀錄已經叫這個名字） |
| `topr` | `dropRarity` | 怪物掉落（同上） |
| `expPercent` | `experiencePercent` | 傭兵 |

SP 在程式與 API 一直叫 `manaPoints`，內容檔跟著用，畫面上的名稱仍是 SP。`npc`、`id`、其餘已經是完整字詞的鍵不動。

值：`mainStat` 的 `str`／`smart`／`agi`／`spirit` 改 `Strength`／`Intelligence`／`Agility`／`Spirit`；`skills.json` 的 `stat`、`basis` 值首字大寫（`agility`→`Agility`、`hitRate`→`HitRate`…），戰鬥數值的新名稱在第 4 組的技能任務再換；密藥與房型的 `kind`：`Exp`→`Experience`、`JobExp`→`JobExperience`。

不改的：
- 道具 `element`（`"1"`～`"6"`、`"None"`）與精鍊石 `kind`（1～18）是原版的編號，不是縮寫，這次不動。
- 存在資料庫的精鍊、魔石 JSON（`EnhancementJson`）的鍵不改：那是玩家資料，改名要寫資料轉換的 migration，另外處理。
- 後台紀錄與遊戲 API 的欄位名不因這一組而變（怪物紀錄的 `attack`→`physicalDamage` 等在第 5 組才改）。
- `scripts/import-wog45.py`：從第二段起就寫不出現行格式（內容已經手改過），這次不修；規格 `wog-content-import` 說內容由它產生的那一句已不符現況，列為待辦另外處理。

舊鍵、舊值不做相容：載入時直接失敗並指出檔案與鍵。`backend/content-draft/` 若有未發布的舊格式草稿要先發布或捨棄。試算表工具 `tools/content-sheet` 的欄名跟著鍵走；改名前匯出的試算表不能再匯入（工具本來就會擋內容檔已變更的情況）。

### Claude 的決定：平衡報告的基準

`backend/balance-baseline/report.json` 是舊公式（第一段存的）的結果，這個變更不重存。新公式做完後報告頁選「基準」就是「舊公式 → 新公式」的對照。最後一項任務把對照的重點數字寫進回報，由使用者決定什麼時候重存基準。`BalanceTests` 裡「起始地區太強的怪」清單照新公式重新產生。

### 畫面照設計稿，文字用全名

- 畫面以「Design Source」的稿為準。第 5 組（API）完成時前端先讓現有畫面照常運作，第 7 組再照稿改。
- 使用者 2026-12-08 的決定：商店的孔數畫在道具圖上（像背包格子）；跳字只有數字、不貼「暴擊」「抵抗」字樣，暴擊靠爆炸感、魔法抵抗選 B 案（數字變小變灰＋光點散開）；物理沒中顯示 MISS。
- Claude 的決定：密藥、住宿、技能對角色的加成一律寫角色的戰鬥數值名稱（物理傷害、魔法傷害、物理護甲、魔法護甲），道具上的屬性寫裝備的名稱（物理攻擊、魔法攻擊、物理護甲、魔法護甲）。`skills.json` 的技能說明、建角的職業短評（`flavor.ts`）裡的物攻、魔攻、物防、魔防一起換成全名。
- Claude 的決定：背包面板要在前端預覽換裝後的傷害，`GET /api/inventory` 多帶 `jobDamage`（目前職業的權重、物理加乘、魔法加乘）；算式照 `combat-formulas`，寫在 `frontend/src/game/`。
- 一次出手最多兩行（物理＋魔法）；稿上三行並列的示範只是上限，真實傷害是另外的事件。

## Implementation Contract

**行為**

- 同一個種子、同一組角色與怪物，戰鬥結果可重現。
- 玩家的出手由職業決定：魔法加乘是 0 的職業只擲物理那一份，物理加乘是 0 的只擲魔法，兩個都大於 0 的物理那一份擲命中、魔法那一份必中，各自判暴擊，魔法那一份還會判魔法抵抗。
- 沒有裝備時護甲是 0、減傷是 0；護甲再高，一份命中的傷害至少 1。
- 冒險設定不再有攻擊方式；送了 `attack` 會被忽略（不回錯誤）。

**介面與資料**

- `jobs.json` 每個職業必須有 `damage`（見上表的形狀）；缺少、權重全為 0、加乘是負數或兩個都是 0、`stability` 不在 1～100 時載入失敗並指出職業。
- `monsters.json` 的新欄位都是可選；`stability` 不在 1～100、`armorPenetration` 不在 0～100 時載入失敗。
- `skills.json` 出現舊的種類名稱（`Attack`、`MagicAttack`、`Defense`、`MagicDefense`、`PhysicalCriticalCap`、`MagicCriticalCap`）或 `chanceByStat` 時載入失敗。
- API 欄位照「名稱與 API 欄位」一節；兩份 OpenAPI 文件與兩個 `schema.ts` 重新產生。

**硬規則**

- 規則 1、2：算式全部在 Domain；Api 只把結果轉成回應。
- 規則 3、4：不新增 migration、不動 scaffold 產生檔。
- 規則 6：內容檔全部改鍵名與列舉值（數值不變），`jobs.json` 加傷害設定、`skills.json` 改種類名稱並拿掉假死的特例；`EndlessBattle.Tests/TestContent/` 同步。
- 前端規則 3、9、admin 規則 6：顏色只加在 `theme.css` 的變數；`schema.ts` 只用 `pnpm generate:api` 產生。

**驗收**

- 規格 `combat-formulas` 的每個例子都有對應的測試，數字一致。
- `./scripts/check.sh` exit code 0。
- 平衡報告能跑完，並能與舊基準對照。

**範圍**

- 範圍內：Domain 的戰鬥、內容定義與載入、冒險設定、API 欄位、後台表單、平衡報告、前端的轉換層與（稿到之後的）畫面。
- 範圍外：Non-Goals 列的各項；`scripts/import-wog45.py`。

## Risks / Trade-offs

- **做完仍不能部署**：怪物是照舊公式填的，新公式下玩家的傷害量級完全不同（裝備的物理攻擊變成倍率），強弱會嚴重失衡。接受，這一段只求規則正確，下一個變更重調怪物。
- **裝備倍率可能過大**：高階武器的物理攻擊是幾百到幾千，÷100 之後倍率是十幾倍到幾十倍。這是使用者定案的算式，照做；量級交給裝備平衡。
- **戰鬥測試大量改寫**：`WogBattleTests`、`RoundResolverTests`、`WogDamageTests`、`SkillEffectTests` 等都綁舊算式。用「先加新算式與它的測試、再把戰鬥切過去、最後刪舊算式」三步走，每一步測試全綠。
- **API 欄位改名動到很多畫面**：後端改名與前端轉換層放在同一項任務，避免中間有一步前端編不過。
- **擲骰方式改變**：機率改用小數比較後，舊的固定種子測試期望值全部會變；屬預期。
- **畫面任務被設計稿卡住**：後端與後台可以先做完；畫面任務等 ingest。
