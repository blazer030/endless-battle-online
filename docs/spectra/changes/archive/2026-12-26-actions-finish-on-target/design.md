## Context

現況（主 session 2026-12-26 讀 `backend/EndlessBattle.Domain/Battle/WogBattle.cs`）：

- `Attack(Fighter attacker)`：每一下開頭用 `OpponentOf(attacker)` 重新取對象（寵物倒下後怪物的下一下就落在主角）；每一下結尾 `if (Over() || FellSince(attacker, fallsBefore)) break;`（主角或怪物倒下就停）。攻擊技能的前置效果打倒對手時（`CastEach(... CastAttack ...)` 之後的 `if (Over()) return true;`）整次出手不打。
- 追加出手 `FollowUp(...)` 只在 `!FellSince(defender, fallsBefore)` 時打；`PetAssistHit` 只在 `!Over()` 時補。
- `Land(...)`（延遲出手落下）也逐下打，倒下的處理同上。
- 寵物被打到 0 HP 時當下記 `PetDefeatEvent` 並（有 `PetRevive` 時）當下叫回；`Reflect(...)` 開頭 `holder.HealthPoints == 0` 就不反射。
- 規格目前寫明「倒下就停」「剩下的打主角」的地方：skill-strikes 兩條、skill-effects 的 Execute 與 Returning a fallen pet、pet-combat 的目標規則、monster-skills 一個情境。

## Goals / Non-Goals

**Goals:**

- 一條通則寫在 battle-turn-flow，其他規格改成引用它，不各寫各的。
- 三方（主角、寵物、怪物）當攻擊方與當對象時都一樣。

**Non-Goals:**

- 舞台演出（pet-stage-performance）。
- 數值調整。

## Decisions

### 對象倒下後整次行動照打，包含追加出手與寵物補一下

使用者定的是「一個技能只打同一個人、被打死還是要打完」與「倒下後還是可以觸發效果」。主 session 順著這個原則把範圍定成「攻擊方這次行動該做的事都不因對象倒下而少」：追加出手照追加、主角攻擊技能的寵物補一下照補、攻擊技能前置效果就打倒對手時出手清單照打。這三點使用者沒有逐項確認，在回報裡已告知；不同意可以縮回去。

### 0 HP 的一方不再反應

沿用現有的「打到 0 HP 的那一下不反射」：倒下的一方不反射、不撐住（`Endure`）、不被救回（`Rescue`）、不被斬殺（`Execute` 要對象還活著）。這樣倒下後多打的幾下只影響攻擊方自己（回復、疊層）。

### 倒下在行動結束時結算

倒下事件、寵物的叫回、戰鬥結束、怪物改打主角，都移到這次行動最後一下之後，時間用最後一下的時間。行動進行中對象的 HP 是 0，但還算在場上的對象。寵物的叫回因此不會讓「同一招剩下的幾下」打在剛回來的寵物身上。

### 攻擊方倒下仍然停

被反射打倒的攻擊方不能繼續出手，維持現有規則與「不用亂數」的寫法。

## Implementation Contract

- 行為：規格差異的每個情境。新條文「An action is thrown in full at the target it began with」的六個情境用假資料測試（`EndlessBattle.Tests/TestContent` 或測試內建的戰鬥者）。
- 遊戲規則只在 Domain；事件型別與 API 不變，不需要重新產生 OpenAPI。若實作時發現必須改事件欄位，先停下回報。
- 現有測試裡釘「倒下就停」「剩下的打主角」的，改成新規則；用固定亂數序列比對結果的測試重算，並在回報列出改了哪些。
- 驗收：`./scripts/check.sh` exit 0；另外回報實作中找到、但規格差異沒列到的「倒下就停／換人」之處（主 session 是用關鍵字找的，可能有漏）。
- 不在範圍：前端舞台的寵物演出、數值。

## 封存時要手動處理

主規格 pet-combat 的情境「A returned pet has lost its effects」掛在「A pet at 0 HP leaves the fight」的追蹤區塊之後（先前封存留下的位置），差異檔已把改好的版本放回該條文裡；封存後把主規格裡追蹤區塊後面那份舊的刪掉。

## Risks / Trade-offs

- 擲骰次數改變，既有以亂數種子為準的測試與平衡報告的數字會變；平衡報告的基準要重算（規則變了，數字不同是預期的）。
- 吸血、打完才生效的效果在擊倒時多拿一些，是實質變強，使用者已接受。
- 前端舞台假設「倒下事件緊接在打倒的那一下之後」的地方（例如怪物倒下從命中起算、主角的勝利姿勢）要確認多下之後仍正常；有問題在本變更修，寵物的部分留給 pet-stage-performance。
