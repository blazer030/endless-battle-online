## Context

現況（2026-12-15 讀內容與程式確認；標「推測」的是沒有實測的）：

- 職業：`backend/content/jobs.json` 有 job-6～job-17 十二個職業，沒有元素劍士，job-18 沒有被用到。內容、後端、前端、admin、工具與主規格裡都找不到 `job-18`、`skill-613`、`skill-791`～`skill-793`。`skills.json` 的奧義編號用到 skill-612；二階新技能已用 711～713（劍士）、721～723（騎士）、731～733（刺客）。
- 轉職條件已經能要求多個職業：`JobDefinition.ProficiencyRequirements` 是清單，`JobChange.Evaluate` 逐筆檢查、每個沒達到的各回一個 `PROFICIENCY_LEVEL_TOO_LOW:<jobId>`；載入檢查（`ProficiencyRequirement.FindProblem`）只擋自己、不存在、重複與等級範圍。規格 job-change 已有情境「A job that requires two jobs」。`parentId` 是單一值，二階必填（`JsonGameContent.ValidateJob`）。
- 騎士（job-11）現在的設定：`parentId` job-6、`proficiencyRequirements` 只有戰士 Lv 3，沒有樂手。機制成品寫騎士「從戰士系改成戰士＋樂手」，內容還沒跟上；不在這次處理。
- 屬性：玩家進戰鬥是無屬性（`CombatBridge` 填 0），只有技能效果 `AttackElement`、`DefenseElement` 讓施放者在效果期間用指定的屬性攻擊或防禦（`BattleModifiers.AttackingAs`／`DefendingAs`），`ElementAdvantage` 在剋制時把倍率再放大；相剋表（`ElementTable`）是剋制 1.2、被剋 0.8、任一方無屬性 1.0。這些規則都在主規格（combat-formulas「Players and equipment have no element」）。屬性只能寫固定的一種（內容檔 `Earth`～`Poison`），沒有隨機。正式內容 457 隻怪物全部有屬性（1～6 各 72～81 隻），沒有無屬性的怪。
- 機制成品「戰鬥流程的調整」的屬性一節：「屬性是元素劍士線的特色：元素共鳴讓攻擊隨機附上屬性、元素護體讓防禦每回合隨機換屬性」標示已定；「哪些怪物改成無屬性」標示待定（不影響這次）；「攻擊與防禦隨機帶上屬性（可排除劣勢屬性）」列在要新增的能力、現況「還沒」。
- 兩面的出手已經有：`StrikeSource.BothDamage` 加 `physicalPercent`、`magicPercent`（規格 skill-strikes「A two-sided entry deals physical and magic damage in one hit」），正式內容還沒有技能用到。
- 發動條件只有 `Chance`、`HitPointsBelow`、`HitPointsBelowOpponent`、`StatAbove`，沒有看 SP 的。
- 「下一次出手」現在只有迴避觸發的 `GuaranteedStrike`（作用在下一次行動的每一下，不是一下，也不能加傷害）。
- 出手的類型可以整份是真實傷害（`damageType` `True`），不能只轉一部分。
- 回復最大 SP 的百分比（`Restore` 的 `percentOfMaximum`）、常駐減傷（`DamageReduction`，戰士的鐵壁在用）、自己傷害的百分比增減（`StatChange`）都已經有。
- 職業相關的畫面：職業列表每一階是一欄可捲動的清單（`JobList`），不限個數；職業詳細逐筆列出熟練度條件，規格 character-screen 已有兩個條件的情境。立繪、頭像位置等量圖的常數（`portraitFigure.ts`、`jobPages.ts`、`characterScreen.ts`）沒有的職業用預設值。職業英文名與介紹寫在 `frontend/src/game/jobTexts.ts`，它的測試要求英文名是一個單字。
- 圖：內容圖的類別有 `portraits`、`job-icons`、`job-scenes`、`job-backgrounds`、`job-seals`、`skills` 等（`contentAssets.ts`），清單裡沒有的鍵回傳該類的佔位圖。`job-seals` 只有一階職業有，二階沿 `parentId` 用一階的章。遊戲裡沒有「戰鬥圖」這個類別，冒險舞台用的是立繪。
- 後台：職業列表有「新增」，職業表單已經能編輯這次用到的所有職業欄位。技能紀錄的屬性用 `ContentElement`，和怪物的屬性共用同一個列舉。遊戲的 OpenAPI 文件沒有技能零件的型別，只有 admin 的文件有。
- 平衡報告：對 `content.AllJobs` 每個職業各跑一輪，新職業會自動多一組列；參考角色的能力總和（`StatTotal`）是「所有職業」成長期望值的平均，多一個職業會讓每個職業的參考能力跟著變。
- `tools/content-sheet` 照內容檔的鍵動態產生欄位（封存的變更 remove-character-and-equipment-elements 的 design 已確認），新零件的鍵不需要改工具（推測：巢狀在效果裡的新鍵同樣適用，任務裡用一次匯出再匯入確認）。

技能表的數字來自機制成品（`.design-work/work/mechanics/skilldata.py`），是 Claude 擬的示意值，沒有模擬過；學習金額沿用前三個二階職業那一套。新職業的職業數值機制成品沒有，是 Claude 照同階職業擬的。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- 內容多一個二階職業元素劍士（job-18），戰士與術士的熟練度都到 Lv 3 才能轉。
- job-18 教元素斬、元素汲取、元素護體，練滿拿到元素共鳴；戰鬥中照說明生效。
- 四個新零件做成通用的，玩家、怪物、寵物都能用，後台可以編輯，技能說明文字會描述。

**Non-Goals:**

- 其他二階職業與它們的技能不動；現有十二個職業的數值、轉職條件不動（騎士的轉職條件要不要補上樂手，不在這次）。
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

新職業用 job-18（job-19 留給另一份提案的咒術師）。`parentId` 填 job-6（戰士）：這個欄位在程式裡只有三個用途——平衡報告與建角沿它找一階祖先的起始 HP、SP；職業詳細的「前一階職業」那一列；二階沿它用一階的印章。能不能轉職只看 `proficiencyRequirements`，那裡寫戰士 Lv 3、術士 Lv 3 兩筆（內容順序：戰士在前）。

結果：元素劍士出現在戰士的「進階路線」，不出現在術士的；職業詳細的「前一階職業」只列戰士，印章用戰士的。這是 Claude 的決定（主能力定為力量，所以掛在戰士底下）；要讓它同時出現在術士的進階路線，得改規格 character-screen 的「進階路線」規則，另開變更。

### 職業數值是暫定值

機制成品沒有元素劍士的職業數值，下表是 Claude 照同階職業擬的（規格 tier-two-elemental-swordsman「job-18 is 元素劍士, a second-tier job of 戰士 and 術士」是依據）：

| 欄位 | 值 | 怎麼來的 |
| --- | --- | --- |
| `mainStat` | Strength | 路線是力量＋智力，主能力只能填一個 |
| 成長（每級） | 力量 2–4、智力 2–3、敏捷 1–1、精神 1–2、HP 40–60、SP 6–10 | 四項能力的中間值加起來 8，和其他二階相同；HP、SP 介於劍士與魔導師之間 |
| 傷害 | 權重 力量 0.9＋智力 0.9；物理加乘 0.6、魔法加乘 0.6；穩定度 70；普通攻擊 `Both` | 兩面各打一份（2026-12-13 決定只有元素劍士的普通攻擊是兩面）；兩份合計略高於單面職業，因為每一份各過一次護甲 |
| 戰鬥值權重 | 命中 力量 0.3＋敏捷 0.7；物理護甲 力量 0.15；魔法護甲 智力 0.1＋精神 0.1；其餘是預設 | 機制成品「填表的原則」：會打物理、主能力不是敏捷的職業命中摻主能力 |
| 暴擊傷害 | 物理 150、魔法 140 | |
| 補正 | 力量 +10%、智力 +10% | |
| 熟練度門檻 | 4000／6000／9000／13000／18000 | 和每個職業相同 |
| 熟練度獎勵 | Lv 1、3、5 力量 +15；Lv 2、4 智力 +15 | 二階單一線是主能力 +15 × 5，這裡兩邊輪流 |
| 奧義 | skill-613 | |

主規格 combat-formulas 與 character-stats 各有一張「十二個職業」的數值表。這次不改那兩條：它們講的是那十二個職業，照樣成立；job-18 的數字寫在自己的規格裡。這樣做是為了不讓這份提案和咒術師的提案各自整條改寫同一條規格（後封存的會蓋掉先封存的那一列）。

英文名用 `Spellblade`（一個單字，配合 `jobTexts` 測試與現有十二個職業的寫法），介紹一句。這是 Claude 的決定。

### 技能編號

| 編號 | 技能 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| skill-791 | 元素斬 | 主動 | 攻擊 | 10 |
| skill-792 | 元素汲取 | 主動 | 輔助 | 10 |
| skill-793 | 元素護體 | 被動 | 輔助（常駐） | 5 |
| skill-613 | 元素共鳴 | 被動 | 輔助（常駐） | 1 |

二階每個職業留 10 個編號，元素劍士用 791～799。奧義接在現有的 skill-612 之後用 skill-613（skill-614 留給咒術師）。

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

沒有做成「另外多一份真實傷害」：那樣一下會變三份，以一擊為單位的效果（下一擊、反射）都要另外定規則。

三階符文劍士的「其中 30% 轉成真實傷害」會用同一個零件。

### 新零件二：發動條件「SP 低於」（`SkillPointsBelow`）

`{ "kind": "SkillPointsBelow", "percent": 50 }`：發動前的 SP × 100 低於 `percent` × 最大 SP 才成立。和 `HitPointsBelow` 同一類：不擲骰，不成立時不擲機率、不耗亂數。

### 新零件三：下一擊（`NextHit`）

`{ "kind": "NextHit", "damagePercent": 30, "alwaysCritical": true }`，兩個欄位至少要有一個。只能放在輔助技能有發動條件的一級。

- 發動時生效，等到自己丟出下一擊——普通攻擊的一下，或攻擊技能出手的一下——就套在那一下上、然後結束，不管那一下有沒有打中。
- 兩面的一下（元素劍士的普通攻擊、元素斬）算一擊，物理與魔法兩份都吃得到（機制成品的備註）。多段的招只有第一下。
- `damagePercent`：那一下每一份的傷害上下限 ×（1＋百分比），和出手調整的傷害倍率相乘；追加傷害不乘。
- `alwaysCritical`：照出手調整 `AlwaysCritical` 處理（不受暴擊上限與對手暴擊抵抗影響）。
- 被暈眩的那一次沒有丟出任何一下，效果留著。這和 `GuaranteedStrike`（被暈眩算用掉）不同，是 Claude 的決定：說明寫的是「下一擊」，沒出手就不該用掉。
- 追加出手（迴響那一類）、寵物的出手、反射都不吃也不用掉它。
- 還沒用掉時再發動一次，只是換成新的，不會疊。不同技能的 `NextHit` 同時生效時都套在同一下：傷害百分比相加。
- 不算持續中的效果：技能冷卻結束就能再發動。

元素汲取在輔助階段發動，同一回合自己的出手就是「下一擊」：有攻擊技能可放就是那一招的第一下，否則是普通攻擊。

沒有擴充 `GuaranteedStrike`：它綁迴避觸發、作用在一整次行動，語意不同。

### 新零件四：隨機屬性（`element` `Random`）

沿用現有的 `AttackElement`、`DefenseElement`，`element` 多一個值 `Random`，並可加 `excludeDisadvantaged`：

`{ "kind": "DefenseElement", "element": "Random", "excludeDisadvantaged": true, "rounds": 0 }`

- 只能放在常駐的一級。
- 每回合擲一次：在寵物步驟之後、輔助階段之前（規格 battle-turn-flow 回合順序的第 6、7 步之間），順序是玩家、在場的寵物、怪物；同一方先擲攻擊屬性、再擲防禦屬性。擲到的屬性整個回合有效，用法和固定屬性完全一樣。
- 候選是六個屬性；`excludeDisadvantaged` 時拿掉劣勢的那一個——攻擊屬性拿掉「打對手是 0.8 的」，防禦屬性拿掉「被對手打是 1.2 的」。對手的屬性看牠進戰鬥時的屬性（怪物是資料的屬性，玩家是無屬性），不看對手技能給的屬性；對手無屬性就不拿掉任何一個。
- 用戰鬥的亂數擲；沒有這種效果的戰鬥不多耗亂數，結果和現在一樣。
- 不記事件：攻擊事件原本就帶 `elementMultiplier`。

做成現有效果的一個值而不是新的效果種類，combat-formulas「玩家只有在 `AttackElement`、`DefenseElement` 生效時才帶屬性」這一條就不用改。

「每回合」而不是「每次攻擊」擲：機制成品寫元素共鳴是「攻擊時隨機附上」、元素護體是「每回合」。兩個都用每回合，是 Claude 的決定——現在一回合只出手一次，結果相同，規則只要一套。

同一方同時有固定屬性與隨機屬性的效果時，照現有多個屬性效果的先後（技能順序在後的蓋過前面的）。實作時先用測試確認現況確實如此，不是的話回報。

後台技能紀錄的屬性和怪物共用 `ContentElement`：`Random` 只能出現在技能效果，不能出現在怪物的屬性選項（規格 admin-console 有情境）。

### 元素護體與元素共鳴：隨機屬性加現有零件

- 元素護體：`DefenseElement` `Random`（Lv 5 加 `excludeDisadvantaged`）＋常駐 `DamageReduction`（`Any`，該級百分比）。Lv 1～4 可能抽到被對手剋制的屬性，那一回合被打是 1.2 倍；也可能抽到剋制對手的，被打 0.8 倍。六選一，平均下來不賺不賠。
- 元素共鳴：`AttackElement` `Random`、`excludeDisadvantaged`＋自己的 `PhysicalDamage`、`MagicDamage` 各 +20%。機制成品寫「所有傷害提高 20%」，這裡做成兩種傷害各 +20%，是 Claude 的決定：技能的傷害都從這兩個值算，不需要新零件；持續傷害、反射這些不從傷害值算的不受影響。

實作時先用測試確認「常駐、`Any` 的 `DamageReduction`」與「常駐、自己的 `PhysicalDamage`／`MagicDamage` 百分比增減」現在就能用。

### 元素汲取：條件、回復與下一擊

條件只有 `SkillPointsBelow` 50（沒有機率條件，成立就放，和祝福之曲的寫法相同）；沒有消耗；效果 `Restore`（`SkillPoints`、`percentOfMaximum`）；Lv 5 起加 `NextHit`。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的元素護體：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和前三個二階職業相同。

元素斬是 `Chance` 100（冷卻結束、SP 夠就放）。

### 說明文字

`SkillSummary` 新增的句子照規格 skill-effects「Effect text describes the elemental swordsman parts」與 skill-strikes「Part of a hit can be true damage」的例句；例句和現有用字不合時停下回報，由主對話改規格。

### 圖

- 技能圖示四張（skill-791、792、793、613），用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。
- 職業圖五張：`portraits` 的 `job-18-male`、`job-18-female`，`job-icons`、`job-scenes`、`job-backgrounds` 的 `job-18`。印章沿用戰士的，不用新圖。
- 都由 EBO-design 產。圖到之前畫面顯示該類的佔位圖（職業詳細沒有立繪時照現有規格顯示職業圖示與「立繪待補」），不擋其他任務。
- 立繪匯入後，量圖得到的位置常數（人物左右邊界、列表頭像位置、詳細頁位置、腳底偏移）要補上 job-18 的值；沒補時用預設值、位置可能偏。

### 硬規則

- 內容只改 `backend/content/` 的三個檔；測試內容用 `EndlessBattle.Tests/TestContent/`。
- 不涉及資料表、migration、scaffold 產生檔。
- `admin/src/api/schema.ts` 與 `backend/openapi` 用產生的，不手改；遊戲的 OpenAPI 與 `frontend/src/api/schema.ts` 預期不變，`check.sh` 會擋下過期的。
- 不涉及 admin 路由。
- 遊戲規則（四個新零件）只寫在 Domain；載入檢查放 `SkillPartRules`，內容載入與後台存草稿共用。
- 沒有取代 docs/superpowers 的舊裁定。

## Implementation Contract

**行為**

- 規格 tier-two-elemental-swordsman 是內容的依據：job-18 的每個欄位、四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-effects 新增的六條與 skill-strikes 新增的一條是四個新零件的依據；每個情境與例表的每一列都要有測試。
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
- 寫死職業數量或職業清單的測試（內容載入、職業數值表、內容快照、職業技能清單、前端職業文字）跟著改，回報改了哪些。
- 平衡報告重存基準，回報 job-18 在各地點的四個數字，以及其他職業的列變了多少（預期會小幅變動，原因見 Risks）。
- 實機：照 tasks 驗收那一組的實機項目——兩個熟練度條件都達成的角色能轉成元素劍士、只達成一個的不能轉；三招在冒險中照說明生效；後台能看到並修改新零件的欄位。

**範圍內**：job-18 的職業紀錄與技能關聯、四招的內容、四個新零件（Domain、載入、說明文字、後台）、職業頁文字、技能圖示與職業圖的匯入、受職業數量影響的測試、平衡基準。
**範圍外**：其他職業的任何欄位、轉職規則、畫面版面、戰鬥事件與演出、戰鬥圖、怪物與寵物內容、資料表。

## Risks / Trade-offs

- **數字沒有模擬過**：職業數值與技能數字都是暫定值。兩面的普通攻擊每一份各過一次護甲，對高護甲的怪會特別吃虧；元素護體加減傷與屬性的波動、元素共鳴 +20% 的強弱，都等怪物重調時一起看。
- **玩家看不到抽到哪個屬性**：戰報與舞台都不顯示屬性，只能從傷害高低感覺到。要顯示需要畫面設計，這次不做。
- **元素斬 Lv 5 的加成要有元素共鳴才有用**：練到奧義之前這一行沒有作用。
- **平衡基準的其他職業也會變**：參考角色的能力總和是所有職業的平均，多一個職業就會動；重存時要確認變動幅度小、方向一致，不是程式改壞了。之後咒術師加入時會再動一次。
- **沒有無屬性的怪**：正式內容每隻怪都有屬性，所以元素護體 Lv 1～4 每回合有六分之一機率多吃 20%、六分之一機率少吃 20%。
- **新職業沒有圖的期間**：立繪、圖示、場景、背景都是佔位圖，直到 EBO-design 交付。
- **和咒術師的提案重疊**：兩份都新增職業，都會改同一批寫死職業數量的測試與平衡基準；後做的要以先做完的結果為準（數量從 13 變 14）。
- 完成後仍不能部署 NAS（怪物重調前）。

## Open Questions

- 元素斬 Lv 5 的「有屬性優勢時」在拿到元素共鳴之前沒有作用，要不要讓元素斬自己帶屬性（例如這一招的出手也隨機附上屬性）？現在照機制成品，不帶。
- 元素劍士要不要也出現在術士的「進階路線」？現在只出現在戰士的。
- 英文名 `Spellblade` 與職業介紹的句子可以嗎？
- 職業數值表（成長、權重、補正、熟練度獎勵）有沒有要先調的？
