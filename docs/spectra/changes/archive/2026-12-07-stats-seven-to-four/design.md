## Context

「加強職業特色」拆三段：①平衡報告改版（`balance-report-revamp`，2026-12-07 已封存）②能力值七改四（這個變更）③新戰鬥公式（之後另開）。這一段只換「數值從哪裡來」，戰鬥算式不動。

現況（提案時讀過的程式）：

- `BaseStat` 有七項；`DerivedStats.From` 算物防＝體質＋裝備、魔防＝信仰＋裝備、HP 上限＝生命×25＋50＋裝備的 HP 上限、SP 上限＝（智力＋信仰）×3＋25。
- `CharacterFactory.Create` 收 `StatAllocation(Strength, Intelligence, Life, Agility)`，檢查每項至少 1、總和 10；起始 HP 50、SP 25。`Character` 只存目前的 HP、SP，沒有上限。
- `LevelUp.Apply` 每級照當時職業的 `JobGrowth`（七項範圍）各擲一次。
- 魅力用在：魔法暴擊（`RoundResolver`）、寵物發動與寵物相關比值（`PetBattle`）、技能的能力增減（`SkillStat.Charisma`）與倍率基準（`SkillScalingBasis.Charisma`）、裝備需求（`EquipmentRequirement`）。體質、信仰在戰鬥裡只當技能的倍率基準與「能力比對手高」的比較；`skills.json` 裡以 `vitality` 為基準的有 27 處、`charisma` 有 62 處（基準 32、對象 30），`faith` 沒有人用（提案時用腳本數的）。
- 內容檔（提案時用腳本數的）：`items.json` 3,116 件，加成含生命／體質／信仰的 1,741 件、含魅力的 1,125 件、需求含魅力的 505 件；精鍊石 180 顆裡只有生命／體質／信仰範圍的 30 顆；魔石 151 顆裡只給這三項的 24 顆；能力藥水 7 種（七項各一）。`monsters.json` 461 隻都有 `au`，另有只給技能比較用的 `str`、`smart`、`vit`、`be`。`jobs.json` 12 個職業、成長鍵 `str/smart/life/vit/agi/au/be`。
- 資料表 `characters` 有 `base_str/base_smart/base_life/base_vit/base_agi/base_au/base_be`、`hp`、`sp`。精鍊加成與鑲嵌魔石存成 JSON（`EnhancementJson`，鍵 `str/smart/life/vit/agi/au/be/at/mat/df/mdf/hpMax`）。
- 平衡報告的基準檔 `backend/balance-baseline/report.json` 是舊規則跑出來的 16 份報告，能力以代碼字串記錄，`assumptions.allocation` 記了舊的配點。

使用者 2026-12-07 的決定（原話）：

- 「1，拿掉配點，選擇什麼職業就都加在主要的攻擊屬性上」
- 「每級有10點的話，主能力多加5點就好」
- 「我是有點想讓防御不要吃能力的係數……最大 Hp 和 Mp 也不看能力值好了，就是升等的時候會提升，所以每個職業也會有一個提升 hp 和 mp 的範圍」
- 現有角色保留；怪物先把魅力當精神；這一段只換數值來源、算式沿用舊的（對 Claude 所列選項回覆「照建議」「可以」）
- 數字：「這版數字可以先用，等平衡報告再調整」

## Design Source

新比例成品 Y1nSuzweihhZm9NQEbZSts **v98**（2026-12-07，EBO-design），板子 TitleFit（建角、介紹冊）與 CharacterFit（角色頁）。v99 只多改了角色頁「戰鬥數值」區，是第三段的依據，這個變更不照 v99。

- 快取：`.spectra/design-cache/stats-seven-to-four/`（`TitleFit.dc.html`、`CharacterFit.dc.html`、EBO-design 整理的 `design-stats-four-v98.md`；這兩份 `.dc.html` 是 v99 時複製的，角色頁戰鬥數值區以現行畫面為準）。
- 截圖：`.design-work/shots/stats4-create-624.png`、`stats4-create-780.png`、`stats4-character-624.png`、`stats4-character-780.png`。
- 預覽：`python3 .claude/skills/ebo-canvas/scripts/canvas.py play TitleFit -c fit/src -o x -s "this.startView = 'title'=>this.startView = 'jobset'"`；TitleFit 的狀態有 `create`、`jobset`、`book`、`done`，CharacterFit 有 `stats`、`detailBase`、`detailOk`、`list1`。
- 色碼對應：#8A2A1A＝`--seal-red`、#8A6A40＝`--umber-faded`、#2A1A0C＝`--ink`、#5A4428＝`--character-number`、#B9A888＝`--job-growth`、#FFE3A0＝`--job-growth-highest`、#F1E6CF＝`--job-chip-text`。
- 使用者 2026-12-07 確認 v98 的版面（「1 可以」）；角色頁能力區不留裝備加成 `+N`（「我覺得不用留，就是直接是計算完的總數就好」）；道具等值換算「可以，這個影響不大，之後可能也會再調整」。
- 背包頁能力面板沒有新稿：這個變更只把左欄改成四項（力量、智力、敏捷、精神），右欄六項與樣式照現行；面板改版（改名、命中迴避）跟第三段一起出稿。

以下是 EBO-design 整理的數值（「現行」欄是改之前）：

**建角（TitleFit）**

**問答**
| 項目 | 現行 | v98 |
|---|---|---|
| 題數 | 6：名字、性別、出身、屬性、職業、能力（「您擅長些什麼呢？」） | **5**：名字、性別、出身、屬性、職業。點登記證欄位打開，順序不限 |
| 配點彈窗 | ＋／－四項、「剩 N 點」、「就這樣」 | **整個拿掉**（flavor.ts 的 `stats` 題、`.create-left`、`.create-owe`、＋／－都不要了） |
| 出發印章可按 | 六欄都填好＋點數分完 | **五欄都填好** |
| 就職後台詞 | 「那就寫上「戰士」囉。」 | 「那就寫上「戰士」囉。**力量先幫您多記一些！**」：職業名＋主能力名照職業換，主能力名用四項名稱（力量／智力／敏捷／精神） |
| 五欄填好台詞 | 「都寫好了，○○！準備好就出發吧。」 | 不變 |

**登記證能力區（登記證本身 250×368，整張 scale(--cs)，624 高時 1.133）**
| 項目 | 值 |
|---|---|
| 能力列 | 跟其他欄同一種 row（左欄名「能力」11px Noto Serif TC 700、字距 .2em、`--umber-faded`、寬 34），但**不能點**：不是按鈕、沒有 now 高亮、cursor default。padding 上 4 下 3、靠上對齊 |
| 四項排法 | 右側 grid 兩欄等寬、row-gap 1px。順序：力量｜智力／敏捷｜精神。每格最小高 17 |
| 能力名 | 10px Noto Serif TC 400、`--umber-faded`、右邊距 3px（624 高放大後 11.3） |
| 數值 | 13px Noto Sans TC 400、`--ink` |
| 主能力 | 能力名和數值都改 `--seal-red`，數值 700。沒有其他記號 |
| 沒選職業前 | 四格只留能力名、數值空白（跟其他沒填的欄一樣） |
| 選了職業 | 四項 10、主能力 15（戰士力量、術士智力、盜賊敏捷、樂手精神） |
| HP／SP 列 | 位置與樣式不變（Cinzel 14 `--ink`，前綴「HP」「SP」10px `--umber-faded`、右邊距 4、兩組間距 12、margin-top 4）。沒選職業前數值空白；選了寫職業起始值。名稱維持 SP |
| 起始值（暫定） | 戰士 350・60、術士 250・120、盜賊 300・70、樂手 300・100 |

**建角職業介紹冊（TitleFit）**
| 項目 | 現行 | v98 |
|---|---|---|
| 成長格數 | 7 項（力量、智力、生命、體質、敏捷、魅力、信仰），兩欄 4 列 | **6 格兩欄 3 列**：HP｜SP／力量｜智力／敏捷｜精神。HP、SP 是每級成長範圍 |
| 格子樣式 | — | 不變：grid 兩欄、gap 1px 12px；名稱 11px Noto Serif TC `--umber-faded` 靠左；數值 12px Cinzel #5A4428（`--character-number`）靠右 |
| 數值格式 | — | 「+a～b」，a＝b 時寫「+a」（例：HP +40～60、敏捷 +1） |
| 強調規則 | 成長上限最高的那項 | **主能力那一格**：名稱與數值 `--seal-red`、700。HP、SP 永遠不強調 |
| 技能清單 top | 234 | **216**（成長少一列，多留 18 給技能清單） |
| 職業說明 | 戰士「力量、生命、體質都長得快」、樂手「魅力長得最快」 | 戰士「持劍披甲站在最前線，**力量與 HP 都長得快**，是最穩的物理職業。」；樂手「以樂聲鼓舞自己、擾亂敵人的旅人。**精神長得最快**，曲子越練越多。」 |

**角色頁（CharacterFit）**

**能力頁**
| 項目 | 現行 | v98 |
|---|---|---|
| 項數 | 7 項兩欄 4 列 | **4 項兩欄 2 列**：力量｜智力／敏捷｜精神 |
| 格子樣式 | — | 不變：grid 兩欄、gap 6px 14px；每格 padding 5 4、底線 1px dashed；名稱 13px；數值 16px、靠右 |
| 裝備加成 +N | 有（`.character-stat__bonus`，綠 11px） | **拿掉**，只顯示總數 |
| 空出的兩列 | — | 不補東西，下面整段往上（第二段的戰鬥數值仍是現行六格） |

**職業列表卡**
| 項目 | 現行 | v98 |
|---|---|---|
| 標籤 | 成長上限最高的兩項 | **只放主能力一個**。樣式不變：11px、padding 2 8、圓角 10、`--job-chip-text`；條件未達的紅色條件籤照舊 |
| 主能力 | — | 一階：戰士力量、術士智力、盜賊敏捷、樂手精神。二階：狂戰士、騎士力量；魔導師、風水師智力；刺客、武術家敏捷；舞者、獸師精神 |

**職業詳情「每升一級能力成長」**
| 項目 | 現行 | v98 |
|---|---|---|
| 格數 | 7 | **6 格兩欄 3 列**：HP｜SP／力量｜智力／敏捷｜精神 |
| 格子樣式 | — | 不變：grid 兩欄、gap 2px 10px、11px；名稱 #E3D3B2、數值 `--job-growth` 400 |
| 數值格式 | 「+a–b」 | 同樣用 en dash；a＝b 時只寫「+a」 |
| 強調 | 成長上限最高的那項 | **主能力那一格**數值 `--job-growth-highest`、700。HP、SP 不強調 |

**數字（使用者暫定，等平衡報告再調）**
格式：力量／智力／敏捷／精神／每級 HP／每級 SP／起始 HP・SP

| 職業 | 力量 | 智力 | 敏捷 | 精神 | 每級 HP | 每級 SP | 起始 HP・SP |
|---|---|---|---|---|---|---|---|
| 戰士 | 2～3 | 0～1 | 1 | 1 | 40～60 | 2～4 | 350・60 |
| 術士 | 0～1 | 2～3 | 1 | 1 | 25～40 | 8～12 | 250・120 |
| 盜賊 | 1 | 0～1 | 2～3 | 1 | 30～45 | 3～6 | 300・70 |
| 樂手 | 1 | 1 | 0～1 | 2～3 | 30～45 | 6～10 | 300・100 |
| 狂戰士 | 3～5 | 0～1 | 1～3 | 1～2 | 45～70 | 2～4 | — |
| 騎士 | 3～4 | 1～2 | 1～2 | 1～2 | 60～90 | 4～6 | — |
| 魔導師 | 0～1 | 3～5 | 1～2 | 2 | 25～45 | 12～18 | — |
| 風水師 | 1～2 | 3～4 | 1 | 2 | 35～55 | 10～14 | — |
| 刺客 | 1～3 | 0～1 | 3～5 | 1～2 | 35～55 | 4～8 | — |
| 武術家 | 2～3 | 0～1 | 3～4 | 1～2 | 45～65 | 3～6 | — |
| 舞者 | 0～1 | 1～2 | 2 | 3～5 | 30～50 | 8～12 | — |
| 獸師 | 2 | 1～2 | 1 | 3～4 | 40～60 | 6～10 | — |

**其他改動**
- **技能說明**：skills.json 的「魅力」改「精神」，暗月之曲改成「以精神奏出幽暗的旋律，追加一段傷害。」，祝福之曲改成「以精神奏出祝福的旋律，回復自己的 HP。」。介紹冊與角色頁都會顯示。
- **角色頁職業詳情的職業說明**：戰士、樂手的說明改成跟介紹冊一致，內容同上表。
- **能力頁示範數值**：只是稿上的示意，不用照做（力量 430、智力 96、敏捷 171、精神 168）。

## Goals / Non-Goals

**Goals:**

- 能力只剩力量、智力、敏捷、精神四項，程式、內容、資料表、API、兩個前端、工具一致。
- HP、SP 上限由職業的起始值與每級成長累積；物防、魔防只來自裝備。
- 建角不配點，主能力由職業決定。
- 現有角色與現有道具（含已精鍊、已鑲嵌的）轉換後仍可用，裝備原本提供的 HP、防禦不縮水。
- 平衡報告能在新規則下跑，並能跟舊基準比對。

**Non-Goals:**

- 戰鬥算式（命中、先攻、暴擊、傷害、逃跑、異常狀態抵抗）：第三段。這一段結束時力量、智力仍照舊算式進攻擊與魔攻。
- 角色頁「戰鬥數值」區改名成物理傷害／魔法傷害／物理護甲／魔法護甲、拿掉 HP／SP、加命中值與迴避值（使用者 2026-12-07 提出）：命中值、迴避值與護甲的算法是第三段才有，這一區在第三段一起改；這一段維持現行的六格。
- 重調怪物、道具、技能的數值；改道具與技能的名稱（例如「魅力面罩」「生命魔石」）。平衡與內容另有人負責，這一段只做等值換算。
- 熟練度、轉職回 1 等、技能點、戰力數值。
- 重存平衡報告基準檔。

## Decisions

### 能力四項與代碼

`BaseStat` 改成 `Strength`、`Intelligence`、`Agility`、`Spirit`；對外代碼 `strength`、`intelligence`、`agility`、`spirit`，中文「力量、智力、敏捷、精神」。原本讀魅力的規則一律改讀精神（魔法暴擊、寵物、技能的能力增減與倍率基準、裝備需求）。代碼用 `spirit` 是 Claude 的決定；寵物原本就有一項叫 `spirit` 的數值，兩者分屬寵物與角色，不合併。

### 建角：四項 10，主能力 +5，不配點

職業內容多一個主能力欄位；建角時四項都是 10，所選職業的主能力是 15。建角請求不再有 `allocation`；原因代碼 `STAT_BELOW_ONE`、`POINTS_NOT_SPENT` 移除。二階職業的主能力（Claude 定的，使用者看過未否決）：狂戰士、騎士＝力量；魔導師、風水師＝智力；刺客、武術家＝敏捷；舞者、獸師＝精神。二階的主能力只用在顯示（職業列表與詳情的強調）。

這推翻 `character-creation-rules` 的「10 點必須全部分完」。docs/superpowers 的裁定彙整沒有對應條目，原規則只記在該規格。

### HP、SP 上限存在角色身上，升級時成長

`Character` 多兩個值：基礎 HP 上限、基礎 SP 上限（不含裝備）。建角時取職業的起始 HP、SP，目前 HP、SP 等於上限。每升一級照當時職業的每級 HP、SP 範圍各擲一次加到基礎上限，目前 HP、SP 不變（沿用「升級不回滿」）。實際上限＝基礎上限＋裝備的 HP 上限加成（SP 沒有裝備加成）。升級事件除了四項成長，多帶這一級的 HP、SP 成長。

沒選的做法：每次用等級與職業現算上限——轉職後成長範圍會變，現算會讓過去的等級被追溯改寫。

### 防禦只來自裝備

物防＝裝備物防合計，魔防＝裝備魔防合計；沒穿裝備就是 0。物攻、魔攻這一段仍是力量＋裝備物攻、智力＋裝備魔攻。使用者否決了「能力當防禦倍率」的方案。

### 數字（使用者同意先用）

格式：力量／智力／敏捷／精神（每級成長），每級 HP，每級 SP，起始 HP・SP，主能力。

| 職業 | 力量 | 智力 | 敏捷 | 精神 | 每級 HP | 每級 SP | 起始 HP・SP | 主能力 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 戰士 job-6 | 2～3 | 0～1 | 1 | 1 | 40～60 | 2～4 | 350・60 | 力量 |
| 術士 job-7 | 0～1 | 2～3 | 1 | 1 | 25～40 | 8～12 | 250・120 | 智力 |
| 盜賊 job-8 | 1 | 0～1 | 2～3 | 1 | 30～45 | 3～6 | 300・70 | 敏捷 |
| 樂手 job-9 | 1 | 1 | 0～1 | 2～3 | 30～45 | 6～10 | 300・100 | 精神 |
| 狂戰士 job-10 | 3～5 | 0～1 | 1～3 | 1～2 | 45～70 | 2～4 | — | 力量 |
| 騎士 job-11 | 3～4 | 1～2 | 1～2 | 1～2 | 60～90 | 4～6 | — | 力量 |
| 魔導師 job-12 | 0～1 | 3～5 | 1～2 | 2 | 25～45 | 12～18 | — | 智力 |
| 風水師 job-13 | 1～2 | 3～4 | 1 | 2 | 35～55 | 10～14 | — | 智力 |
| 刺客 job-14 | 1～3 | 0～1 | 3～5 | 1～2 | 35～55 | 4～8 | — | 敏捷 |
| 武術家 job-15 | 2～3 | 0～1 | 3～4 | 1～2 | 45～65 | 3～6 | — | 敏捷 |
| 舞者 job-16 | 0～1 | 1～2 | 2 | 3～5 | 30～50 | 8～12 | — | 精神 |
| 獸師 job-17 | 2 | 1～2 | 1 | 3～4 | 40～60 | 6～10 | — | 精神 |

數字是 Claude 擬的，使用者說「可以先用，等平衡報告再調整」。

### 內容檔的鍵與等值換算

內容檔的能力鍵：`str`、`smart`、`agi` 不變，`au` 改成 `spirit`；`life`、`vit`、`be` 不再出現。`jobs.json` 每個職業多 `mainStat`（值用同一組鍵）、`growth` 多 `hp`、`sp` 兩個範圍，初階職業多 `start`（`hp`、`sp`）。`skills.json` 的 `charisma` 改 `spirit`、`vitality` 改 `strength`。

道具、魔石（固定與隨機範圍）、精鍊石範圍的換算（Claude 的決定，目的是讓現有裝備提供的東西不變）：

| 原本 | 換成 | 依據 |
| --- | --- | --- |
| 生命 n | HP 上限 n×25 | 舊算式 HP 上限＝生命×25 |
| 體質 n | 物防 n | 舊算式物防＝體質＋裝備 |
| 信仰 n | 魔防 n | 舊算式魔防＝信仰＋裝備（信仰給的 SP 不補） |
| 魅力 n | 精神 n | 魅力改叫精神 |
| 裝備需求的魅力 | 精神需求 | 同上 |

同一件道具換算後落在同一欄的加在一起（例如原本有物防又有體質）。精鍊石因此要能擲 HP 上限，`RefineSpec` 多一個 HP 上限範圍；隨機魔石與精鍊的擲骰順序改成：力量、智力、敏捷、精神、物攻、魔攻、物防、魔防、HP 上限。

能力藥水（永久加基礎能力）的例外：生命之水、體質之水改成基礎 HP 上限 +75（原本 +3 生命）；信仰之水、魅力之水改成精神 +3。角色沒有「基礎防禦」可加，所以體質、信仰的藥水不照上表換成防禦。使用能力藥水時，加成裡的 HP 上限加到角色的基礎 HP 上限。

怪物：`au` 改成 `spirit`（數值不變）；`vit`、`be` 拿掉。技能條件「能力比對手高」原本若比體質或信仰，改比的對象跟著技能內容的換算走（體質→力量；信仰沒有技能在用）。

換算用一次性的腳本做，腳本不進 repo；結果以內容測試驗證（見 Implementation Contract）。

### 現有角色與已存道具的轉換

- `base_au` 改名 `base_spirit`（數值沿用）；`base_life`、`base_vit`、`base_be` 移除。
- 多 `max_hp`、`max_sp` 兩欄。現有角色的值＝該職業所屬初階職業的起始值＋目前職業每級成長的中間值 ×（等級 − 1），中間值＝（下限＋上限）÷2。migration 裡直接寫這 12 個職業的常數（一次性的資料轉換，不是遊戲內容的來源；之後調數字不回頭改 migration）。
- 目前 HP、SP 超過新上限的不在 migration 裡改，沿用 `CombatBridge` 既有的夾回。
- 已存的精鍊加成與鑲嵌魔石：讀取時把舊鍵 `life`、`vit`、`be`、`au` 照上面的換算表併入 `hpMax`、`df`、`mdf`、`spirit`；寫入只用新鍵（`str/smart/agi/spirit/at/mat/df/mdf/hpMax`）。不寫 migration 去改 JSON 欄位。

### API 形狀

- 角色：`baseStats` 只有 `strength`、`intelligence`、`agility`、`spirit`；`stats` 是這四項加 `attack`、`magicAttack`、`defense`、`magicDefense`、`maxHealthPoints`、`maxManaPoints`；角色物件多 `baseMaxHealthPoints`、`baseMaxManaPoints`（背包預覽要用）。
- 建角請求：`name`、`sex`、`element`、`birth`、`jobId`。
- 職業（`GET /api/public/jobs`、`GET /api/jobs`）：`mainStat`；`growth` 有 `strength`、`intelligence`、`agility`、`spirit`、`maxHealthPoints`、`maxManaPoints`，各是 `minimum`、`maximum`；`startingHealthPoints`、`startingManaPoints`（非初階為 null）。
- 升級事件：`growth` 四項，另有 `maxHealthPointsGrowth`、`maxManaPointsGrowth`。
- 道具加成與魔石：`spirit` 取代 `charisma`，沒有 `life`、`vitality`、`faith`；`refineRanges` 的順序是 attack、magicAttack、defense、magicDefense、maxHealthPoints、strength、intelligence、agility、spirit。
- 怪物、戰鬥事件裡原本叫 charisma 的欄位改 `spirit`。
- 原因代碼 `STAT_TOO_LOW:<stat>` 的 `<stat>` 只剩四個。

### 平衡報告

參考角色在同一地區仍用同一份能力值（現在是四項）；HP、SP 上限改成各職業自己的：所屬初階職業的起始值＋該職業每級成長的中間值 ×（推薦等級下限 − 1）。HP、SP 因此是職業之間會不同的數字，這是要看的差異。`assumptions` 不再有 `allocation`。能力敏感度變成 12 職業 × 4 項。

舊基準檔照樣讀得進來（多出來的 `allocation` 與被移除能力的敏感度資料不影響讀取）；報告頁用地區＋職業比對，敏感度只比還存在的能力。舊基準裡被移除能力的分配方式（偏生命等）不再是合法的選項。基準檔不重存。

### 畫面

- 建角：能力那一列不再能點、不算在「填完才能出發」的條件裡（條件變成名字、性別、出身、屬性、職業五列）；選好職業後登記證顯示四項（主能力 15、標紅）與該職業的起始 HP、SP。莉瑟在選好職業後說一句說明主能力的話（文字照稿）。
- 職業介紹冊與角色頁職業詳情：成長六格（HP、SP、力量、智力、敏捷、精神），主能力那一格強調。
- 角色頁能力區：四項，兩欄兩列，只顯示含裝備的總數，不另外標 `+N`。職業列表卡：未鎖定的職業只標主能力一個。
- 背包能力面板：四項＋物攻、魔攻、物防、魔防、HP 上限、SP 上限，預覽照新的算法。
- 魔石寶石顏色：物攻或力量紅、魔攻或智力紫、物防藍、魔防白、敏捷或精神綠、HP 上限黃。
- 各處能力名稱的顯示（道具加成、需求、轉職條件、技能說明、戰鬥紀錄的升級訊息）跟著改；升級訊息多列 HP、SP 成長。

## Implementation Contract

**行為**

- 建角：`POST /api/characters` 只收名字、性別、屬性、出身、職業。建出來的角色四項基礎能力是 10、職業主能力是 15，HP、SP 與上限等於該職業的起始值。
- 升級：每升一級，四項各照當時職業的範圍擲一次，基礎 HP、SP 上限各照範圍擲一次；目前 HP、SP 不變。
- 衍生數值：物攻＝力量＋裝備物攻；魔攻＝智力＋裝備魔攻；物防＝裝備物防；魔防＝裝備魔防；HP 上限＝基礎 HP 上限＋裝備 HP 上限；SP 上限＝基礎 SP 上限。力量、智力取含裝備的有效值。
- 戰鬥：原本讀魅力的地方讀精神，其餘算式與亂數次序不變。
- 裝備：需求只會是力量、智力、敏捷、精神；比裸點。
- 能力藥水：加成裡的四項加到基礎能力，HP 上限加到基礎 HP 上限。
- 內容載入：`backend/content` 與 `TestContent` 用新的鍵；內容檔裡出現 `life`、`vit`、`be`、`au`（道具、職業、怪物）或 `charisma`、`vitality`、`faith`（技能）時載入失敗並指出是哪一筆。
- 已存的強化資料：帶舊鍵的 JSON 讀回時照換算表得到新值；存回去只有新鍵。
- 平衡報告：`POST /admin/reports` 在新規則下回傳 12 職業 × 有怪的地區的對照與 48 筆敏感度；`GET /admin/reports/baseline` 仍回傳現有基準檔裡的報告。

**資料形狀**：見上面「API 形狀」「內容檔的鍵與等值換算」。資料表：

- ddl `backend/db/ddl/V000000027__character_stats_to_four.sql`：加 `max_hp`、`max_sp`（INT NOT NULL DEFAULT 0）。
- dml `backend/db/dml/V000000028__convert_characters_to_four_stats.sql`：照「現有角色與已存道具的轉換」算出每個角色的 `max_hp`、`max_sp`。
- ddl `backend/db/ddl/V000000029__drop_removed_character_stats.sql`：`base_au` 改名 `base_spirit`（任務 3.2 時 commit，之後不得再改）。
- ddl `backend/db/ddl/V000000030__drop_removed_character_stats_columns.sql`：移除 `base_life`、`base_vit`、`base_be`（任務 3.3；2026-12-07 實作中補上，因為 V029 已經 commit）。
- 步驟：加 migration → `docker compose up -d` → `./scripts/scaffold-db.sh` → 改用到它的程式與測試。版本號以動工時 `backend/db` 裡最大的為準往下排。

**硬規則**

- 規則 1：衍生數值、建角、升級、換算都在 Domain；Api 只轉型別。前端背包預覽照 `bag-screen` 規格在 `src/game` 重算同一套式子（既有做法）。
- 規則 3：只新增 migration，不改已 commit 的。用到的是 `RENAME COLUMN`、`ADD COLUMN`、`DROP COLUMN`、`UPDATE`，沒有 `DROP TABLE`、`DROP VIEW`、`DROP DATABASE`、`TRUNCATE`。`DROP COLUMN` 會讓舊的生命、體質、信仰數值無法還原，已在提案回報時告知使用者。
- 規則 4、5：`EndlessBattleDbContext.cs` 與 `Persistence/Models/*.cs` 只用 `scripts/scaffold-db.sh` 重新產生；Application、Domain 不碰這些 model。
- 規則 6：數字只放 `backend/content/jobs.json`；migration 裡的常數是一次性的轉換。內容圖不涉及。
- 產生檔：`backend/openapi/*.json` 由 `dotnet build` 產生；`frontend/src/api/schema.ts`、`admin/src/api/schema.ts` 用各自的 `pnpm generate:api` 產生，不手改。
- admin 路由：沿用既有的 `/admin/content/...` 與 `/admin/reports...`，不新增路由。
- 前端規則 3：新樣式的顏色只用 `theme.css` 的變數。

**失敗情況**

- 建角帶不存在或非初階的職業：照舊回 `JOB_UNKNOWN`、`JOB_NOT_FIRST_TIER`。請求裡多帶 `allocation` 時忽略它。
- 初階職業在內容裡缺主能力、每級 HP／SP 範圍或起始值，或任何職業缺主能力、HP／SP 範圍：內容載入失敗。
- 基準檔讀不進來：維持現有行為（`balance-report` 規格），不因為這次改動新增失敗路徑。

**驗收**

- `./scripts/check.sh` 通過（exit code 0）。
- 內容測試：正式內容載得進來；`items.json`、`jobs.json`、`monsters.json`、`skills.json` 找不到被移除的鍵；抽查換算——`item-1384` 巨石槌的加成是力量 5、智力 13、精神 15、物攻 225、物防 14、魔防 16；生命魔石、綠精鍊石這類原本只給生命／體質／信仰的道具換算後仍有效果；12 個職業的成長、每級 HP／SP、起始值、主能力等於上面的表。
- `git diff --stat backend/balance-baseline/` 沒有變動。
- 本機資料庫套完 migration 後，既有測試帳號的角色能登入，`max_hp`、`max_sp` 等於公式算出的值，`base_spirit` 等於原本的 `base_au`。
- 實機（主 session 做）：建一個新角色（四個初階職業各看登記證數字）、升一級看 HP／SP 上限成長、角色頁能力與職業頁、背包預覽、鐵舖精鍊一次、後台職業表單與平衡報告頁。

**範圍**

- 範圍內：上面列的規則、內容換算、migration、API、遊戲前端與 admin 的顯示與表單、`tools/content-sheet`、平衡報告。
- 範圍外：Non-Goals 所列；`docs/research` 與 `docs/superpowers` 的舊文件不改；成品「EBO 遊戲機制」由主 session 另外更新。

## Risks / Trade-offs

- [這一段結束時平衡是壞的：防禦少了體質／信仰那一塊（已換進裝備的除外），HP 換了來源，怪物沒重調] → 這是預期的過渡狀態，第三段換公式時一起調；平衡報告對舊基準的差異就是要看的東西。這一段不上 NAS 給人玩，等第三段。
- [改動面很大（後端約 40 檔、測試約 40 檔、前端約 40 檔，數字是提案時 grep 出來的）] → 任務照「先加新的、再搬、最後拆舊的」排，每個任務結束時 `check.sh` 都要能過；任務數超過 15 是因為牽涉面，不是範圍膨脹。
- [`DROP COLUMN` 之後舊能力值救不回來] → 本機與 NAS 都只有測試資料；dml 先算完才 drop。
- [migration 的常數與 `jobs.json` 之後會不一致] → 只用於一次性轉換，寫進 migration 的註解。
- [亂數次序改變：升級多擲兩次、精鍊與隨機魔石少擲幾項] → 固定種子的測試期望值會變，照新次序重算；平衡報告的數字本來就會因規則改變而不同。
- [舊鍵的讀取相容碼會一直留著] → 範圍很小（`EnhancementJson` 一處），有測試釘住。

## Migration Plan

1. 後端與內容在同一批 commit 內完成（內容鍵與 Codec 必須同時換）。
2. migration 三支依序套用；套用前不需要停機步驟（單機測試環境）。
3. 不部署到 NAS，等第三段完成後一起部署。
4. 回復方式：`git revert` 程式與內容；資料表要從備份還原（`DROP COLUMN` 不可逆），本機可直接重建資料庫。

## Open Questions

- 名稱帶「生命、體質、魅力、信仰」的道具有 66 件（提案時用腳本數的），這一段不改名；要不要改、改成什麼由內容負責的人決定。
