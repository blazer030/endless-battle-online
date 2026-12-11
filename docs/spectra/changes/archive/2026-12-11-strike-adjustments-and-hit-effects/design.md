## Context

- 出手清單（規格 `skill-strikes`）：攻擊技能每一級的 `strikes` 是一份清單，每筆有 `source`、`percent`、`damageType`、`judgedAs`、可省略的 `hits`。發動時取代那一次普通攻擊，`WogBattle` 把清單攤平成逐下，每一下呼叫 `RoundResolver.SkillHit`。
- 效果（規格 `skill-effects`）：每一級的 `effects` 在技能發動時全部生效，各自照 `rounds` 持續；`StatChange`、`BonusDamage` 可以有自己的 `chance`，發動後擲。`SkillCaster` 以技能為單位記錄持續狀態，每次重算把生效中的效果合成 `BattleModifiers`。
- 攻擊技能加在自己身上的效果（`SkillPartRules.ActsOnCaster`）只算在那一次出手：`SkillCaster.EndAttack` 之後失效，載入檢查也限制它們的 `rounds` 只能是 0 或 1（規格 `battle-turn-flow`「Roles are checked at load」）。
- 持續中的技能不會再發動（`SkillCaster.LastingRounds` 取這一級最長的效果回合數）。
- 回復、削減對手目前 HP（`PercentDamage`）、削減 SP、封鎖是發動當下結算一次的效果；結果寫在 `SkillEvent`。命中後時機的輔助技能（嗜血）在物理的一下打中時發動，事件帶那一下的時間、不佔時間。
- 穿甲是固定值，直接從護甲扣（`CombatFormulas.Mitigate`）；沒有「無視幾成護甲」。暴擊率上限 75%，命中率夾在 20～100。
- 正式內容 88 招都還沒有出手清單。

## Goals / Non-Goals

**Goals:**

- 內容可以寫出「只影響這一下」的調整，與「打中之後才有、會持續」的效果，兩者在資料上分開。
- 整招的效果可以指定在出手打完後、依命中結果生效。
- 現有內容與現有的出手清單（沒有新欄位）戰鬥結果與耗用的亂數完全不變。
- 後台、試算表、效果文字、戰鬥播放跟著支援。

**Non-Goals:**

- 六招連打改寫與拿掉 `MultiHit`（下一個變更）。
- 新的效果種類（反射、傷害上限、免死、冷卻調整等）。
- 跨回合的條件（第幾回合、連續命中累加）。
- 數值平衡。

## Decisions

### 每一筆出手帶 modifiers 與 onHit 兩個清單，效果多一個 when

使用者 2026-12-11 定的方向：分清楚「對這一下的調整」與「之後的效果」。欄位名稱是 Claude 定的：

```json
{
  "strikes": [
    {
      "source": "PhysicalDamage", "percent": 80, "damageType": "Physical", "hits": 2,
      "modifiers": [{ "kind": "HitRate", "amount": -10 }],
      "onHit": [{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -20, "rounds": 3 }]
    },
    {
      "source": "PhysicalDamage", "percent": 200, "damageType": "Physical",
      "modifiers": [{ "kind": "AlwaysCritical" }, { "kind": "DamageMultiplier", "percent": 150, "chance": 50 }]
    }
  ],
  "effects": [
    { "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 50, "rounds": 3, "chance": 50, "when": "AllStrikesHit" }
  ]
}
```

- `modifiers`、`onHit` 都可省略，省略與空清單同義；寫進草稿時空的不寫。
- `when` 的值：`AnyStrikeHit`、`AllStrikesHit`；不寫就是現行的發動時。只有有出手清單的那一級可以寫。
- 替代方案：把調整做成一種 `effects`（`rounds` 0）。否決：分不出是哪一筆的，也正是使用者要避免的混淆。

### 調整的種類與算法

Claude 定的種類與細節（使用者列了傷害倍率、命中增減、必定命中、必定暴擊、無視護甲；暴擊率增減是補上的對稱項）：

| `kind` | 欄位 | 作用（只算在這一筆的每一下） |
| --- | --- | --- |
| `DamageMultiplier` | `percent`（大於 0、不超過 10000） | 這一下的傷害上下限（已乘這一筆的 `percent`）再乘 `percent` ÷ 100，四捨五入 |
| `HitRate` | `amount`（−100～100、不是 0） | 命中率加這麼多百分點，仍夾在 20～100 |
| `CriticalChance` | `amount`（−100～100、不是 0） | 暴擊率加這麼多百分點，仍受 75% 上限 |
| `AlwaysHit` | 無 | 不擲命中，一定命中 |
| `AlwaysCritical` | 無 | 不擲暴擊，一定暴擊，不受 75% 上限與對手暴擊抵抗影響 |
| `IgnoreArmor` | `percent`（1～100） | 對手那一種護甲是正的時候先乘（1 − `percent` ÷ 100）、四捨五入，再扣穿甲；護甲是 0 或負的不變 |

- 每項可以有 `chance`（1～100 的整數）：每一下各擲一次，沒擲中這一下就沒有這項調整。沒寫就是一定有，不擲骰。
- 一下的擲骰順序：有 `chance` 的調整照清單順序各擲一次 → 命中 → 暴擊 → 傷害 → 魔法抵抗。沒有調整的出手耗用的亂數與現在相同。
- 載入檢查：同一筆裡同一種調整不能出現兩次；`HitRate`、`AlwaysHit` 不能放在照魔法判定的那一筆（魔法必中）；`IgnoreArmor` 不能放在類型是 `True` 的那一筆；數值超出範圍、不認得的 `kind` 或鍵都拒絕。
- 無視護甲用比例而不是固定值：穿甲已經是固定值，再加一個固定值分不出差別；「無視護甲」寫 100。

### onHit：這一筆第一次打中時生效，照回合數持續

- 內容是現有的效果種類（`MultiHit` 除外），欄位與 `effects` 裡的相同，不能寫 `when`。
- 一筆有好幾下時，這次發動裡第一下打中時觸發一次；之後幾下不再觸發（Claude 的決定：避免同一招自己疊好幾層）。
- 「打中」＝那一下命中，而且不是被寵物代擋。
- 觸發後立刻生效：同一次出手後面的幾下就吃得到（第一下破防、後面幾下打在破防後的護甲上）；照自己的 `rounds` 持續，`rounds` 的算法與輔助技能在這一回合發動相同（含目前這一回合）。
- 它們是「之後的效果」：加在自己身上的也不在出手結束時失效，載入時也不受「最多 1 回合」限制。
- 有自己機率的效果、封鎖在觸發當下擲；暈眩照常在對手出手前擲。
- 當下結算的效果（回復、`PercentDamage`、削減 SP）在觸發當下結算；「依造成的傷害回復」用這一下的傷害。
- 觸發在這一下的攻擊事件之後、命中後技能（嗜血）之前；打倒對手的那一下也觸發（回復要算）。

### when：整招的效果在出手打完後依命中結果生效

- 使用者 2026-12-11：附加的效果都要打中才有（破甲劍沒打中也降防不合理），只分任何一下命中或每一下都命中；不做「出手後、不看命中」。「造成 100% 傷害，50% 機率提升攻擊 50% 3 回合」寫成 `AnyStrikeHit` 加 `chance`。
- `AnyStrikeHit`：這次出手至少有一下打中才生效。
- `AllStrikesHit`：清單的每一下都打出去而且都打中才生效（中途對手倒下、有一下落空或被寵物代擋都不算）。
- 有 `when` 的效果在發動時不生效、不擲自己的機率，也不影響這次出手的任何一下；條件成立時在最後一下之後生效，照 `rounds` 持續，同樣不在出手結束時失效、不受「最多 1 回合」限制。
- 「依造成的傷害回復」用這次出手打中的每一下傷害的總和。
- 對手在這次出手倒下時仍然結算（回復要算）。

### 持續中不重複發動的回合數算進新的效果

`LastingRounds` 取這一級 `effects`（含有 `when` 的）與每一筆 `onHit` 裡最長的回合數，不看有沒有觸發。規則單純、結果固定；攻擊技能本來就有冷卻。

### 觸發的當下結算效果產生技能事件，標 triggered

- `onHit` 與有 `when` 的回復、削減 HP／SP 有實際數值時，產生一筆 `SkillEvent`，時間是觸發那一下的時間、不佔時間，消耗都是 0，`Triggered` 是 true。沒有實際數值（滿血的回復）不產生事件。
- 遊戲 API 的技能事件多 `triggered`（布林）。前端：`triggered` 的事件不播施展技能的演出、戰鬥紀錄不寫「施展了」那一行，只寫結果（回復、傷害、失去 SP 各一行，文字與施放時的結果行相同）。
- 能力增減、暈眩等持續效果沒有事件，與現在相同。
- 替代方案：沿用 `lasting`。否決：`lasting` 是持續傷害的結算，紀錄文字是「持續作用」。

### 效果文字

接在現有的出手列規則之後（Claude 定的文字，使用者可以改）：

- 調整寫在那一筆後面的全形括號裡，用「、」分開，照清單順序：`傷害 ×1.5`（`percent` ÷ 100，不寫多餘的 0）、`命中率 -10%`、`暴擊率 +10%`、`必定命中`、`必定暴擊`、`無視 30% 護甲`（100 時寫 `無視護甲`）。有機率的後面接現有的寫法 `（機率 50%）`。
  - 例：`造成 2 次 80% 物理傷害（命中率 -10%），再造成 200% 物理傷害（必定暴擊、傷害 ×1.5（機率 50%））`
- `onHit` 的每個效果各一段，放在出手列之後、其他效果之前，前面加 `命中後 `；清單有兩筆以上時寫 `第 n 筆命中後 `。效果本身的文字用現有的寫法。
- 有 `when` 的效果在自己那一段前面加 `任一下命中後 `、`全部命中後 `。

### 後台與試算表

- 技能紀錄：每一筆出手多 `modifiers`、`onHit`，每個效果多 `when`；空的不寫進草稿；存檔檢查用 Domain 同一套規則。
- 後台表單：出手區每一筆底下有「調整」清單（種類、數值、機率）與「命中後的效果」清單（沿用效果欄位的元件）；效果區每個效果多「生效時機」，只有這一級有出手時才顯示。
- 試算表：`strikes` 底下再多兩層清單。現有的子表機制不支援這一層時停下回報，不自己改欄位格式。

## Implementation Contract

**內容形狀**（`backend/content/skills.json` 每一級）：見第一個決定的範例。正式內容這次不加任何新欄位。

**Domain**

- `SkillStrike` 多 `Modifiers`（`IReadOnlyList<StrikeModifier>`）與 `OnHit`（`IReadOnlyList<SkillEffect>`），預設空清單。`StrikeModifier` 有 `Kind`、`Percent`／`Amount`（依種類）、`Chance`（可為 null）。
- `SkillEffect` 多 `When`（`SkillEffectWhen?`：`AnyStrikeHit`、`AllStrikesHit`；null 是發動時）。
- 檢查寫在 `SkillPartRules`，載入與後台共用；訊息指名技能與等級。
- `RoundResolver.SkillHit` 套用這一筆的調整；`SkillCaster` 提供「這一筆打中了」「出手打完了（打中幾下、總共幾下、傷害總和）」的入口，負責讓觸發的效果生效、結算當下的效果並回傳 `SkillCast`；`WogBattle` 在對應的時間點呼叫並記錄事件。玩家與怪物走同一段。
- `SkillEvent` 多 `Triggered`。

**不變的行為（驗收用）**

- 沒有新欄位的技能：戰鬥事件與耗用的亂數與這次變更前完全相同；現有測試不改斷言。
- 平衡報告基準重算後與存檔相同。

**錯誤**：內容載入丟 `GameContentException`；後台存檔回 400、草稿不變，檢查與載入相同。

**範圍**

- 在範圍內：Domain 的技能與戰鬥、內容載入、效果文字、技能事件的 `triggered`、遊戲前端的事件播放與戰鬥紀錄、後台技能紀錄與表單、試算表往返測試、測試內容。
- 不在範圍內：`backend/content/skills.json` 的技能內容、`MultiHit`、怪物與武器的技能清單、平衡基準檔、技能演出。

**驗收**：tasks.md 各項點名的測試；最後 `./scripts/check.sh` exit code 0。

## Risks / Trade-offs

- [`onHit` 的效果馬上生效，會讓同一次出手的後幾下變強（破防後連打）] → 這是使用者要的「第一下破防」；數值之後由平衡調整。
- [攻擊技能現在可以帶多回合的自我增益（透過 `when` 或 `onHit`）] → 這是這次的目的；「持續中不重複發動」與冷卻仍然擋住疊加。
- [`LastingRounds` 算進沒觸發的效果，落空時這一招仍被擋到最長回合數結束] → 攻擊技能的冷卻通常比效果長，影響小；之後有需要再改成只看已觸發的。
- [效果文字變長] → 文字規則集中在 `SkillSummary`，之後可以調整寫法而不動資料。
- [完成後仍不能部署 NAS] → 怪物重調前不部署，與之前相同。

## 審查後的補充（2026-12-11）

- 效果自己的機率放寬到自己的能力增減：原本載入只允許「對手的能力增減」帶 `chance`，使用者的例子「50% 機率提升攻擊 3 回合」寫不進內容檔。改成 `StatChange` 不分對象都可以帶 `chance`（常駐的一級仍然不行，維持原規則）；戰鬥與效果文字原本就支援。這條檢查連同「效果機率 1～100」搬進 `SkillPartRules`。這是 Claude 的決定。
- 無視護甲用整數算：`護甲 ×（100 − percent）÷ 100` 再四捨五入，避免 `1 − 0.9` 的浮點誤差讓剛好 .5 的結果少 1（護甲 5、90% 應得 1）。
- 冒險摘要的施放技能次數不算觸發事件。
- 試算表：onHit 效果帶 `scaling` 時子表名稱超過 Excel 上限，這次不處理（`.spectra/todos.json` 有記），任務 6.1 的範圍因此縮小。
