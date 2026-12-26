TDD：一次一個測試；結構性與行為性分開 commit。測試用假資料，不讀正式內容。

## 1. 通則

- [x] 1.1 主角打怪物：出手清單的對象中途到 0 HP 時每一下照打、HP 維持 0、倒下事件記在最後一下之後。規格 battle-turn-flow「An action is thrown in full at the target it began with」的情境 Three hits on a monster that falls to the first、skill-strikes「A strike replaces the normal attack of that action」的情境 The hits go on after the defender falls 通過。
- [x] 1.2 倒下後的幾下照常給攻擊方效果、以傷害為準：情境 A restore reads the damage of the hit 通過；`onHit`、疊層、等出手打完的效果各補一條倒下後仍生效的測試；0 HP 的對象不把傷害改扣 SP、不觸發迴避（情境 A fallen target pays nothing with its SP）。 [after: 1.1]
- [x] 1.3 怪物打主角：連打與出手清單在主角倒下後照打；倒下的一方不反射、不撐住、不被救回。情境 The hero falls to the first of three hits、A fallen holder does not reflect、monster-skills「Skill effects work in both directions」改寫的連打情境通過。 [after: 1.1]
- [x] 1.4 攻擊方被反射打倒時剩下的不打、不用亂數（維持現況）：情境 The attacker falls to a reflection 仍通過。 [after: 1.3]

## 2. 寵物

- [x] 2.1 怪物打寵物：寵物到 0 HP 後同一行動剩下的幾下仍打寵物，結束後才記寵物倒下、怪物改打主角。pet-combat「The monster's target for a round is decided in the pet step」的情境 The rest of the attack stays on the pet when it falls、battle-turn-flow 情境 The monster's next action goes to the hero 通過；pet-combat「A pet at 0 HP leaves the fight」的倒下事件記在行動最後一下之後。 [after: 1.3]
- [x] 2.2 叫回等行動結束：`PetRevive` 的技能事件與 petEnter 記在最後一下之後，剩下的幾下不會打在回來的寵物身上；skill-effects「Returning a fallen pet」的既有情境照新順序通過。 [after: 2.1]
- [x] 2.3 寵物打怪物：同 1.1，寵物當攻擊方時一致；寵物自己被反射打倒時停（既有情境 Felled by a reflection in its own strike 仍通過）。 [after: 1.4]

## 3. 追加出手、斬殺、其他出手

- [x] 3.1 追加出手：打倒對象後剩下的幾下照打、每下命中照樣追加、不換人。skill-strikes「A strike entry can count as a normal attack」改寫的三個情境通過；skill-strikes「Skills can follow the caster's normal attack」（對象倒下也追加）、「Strike entries can carry effects on hit」的情境 Armor broken on the pet counts for the later hits on it、skill-effects「Element effects can roll a random element each round」改寫的情境一併通過。 [after: 2.1]
- [x] 3.2 斬殺後同一行動剩下的幾下照打、不再斬殺。skill-effects「Executing a weakened opponent on a critical hit」的情境 The rest of the action is still thrown 通過。 [after: 1.1]
- [x] 3.3 design「對象倒下後整次行動照打，包含追加出手與寵物補一下」的其餘兩種：主角攻擊技能的寵物補一下在怪物已倒下時照補（skill-effects「The pet strikes along with an attack skill」的情境 The monster falls to the hero's strike）；攻擊技能前置效果就打倒對手時出手清單照打；延遲出手落下時對象中途倒下，正在落下的那一份照打完、其他份照舊（skill-strikes「A level's strikes can be delayed」改寫的條文與情境 A monster's landing that fells the pet）。各一條測試。 [after: 3.1]

## 4. 收尾

- [x] 4.1 design「倒下在行動結束時結算」「0 HP 的一方不再反應」「攻擊方倒下仍然停」：全庫找還有沒有「倒下就停／換人」的規則與測試，逐一對照新通則；前端 `src/game` 與冒險頁測試在新的事件順序下通過（怪物倒下、勝利姿勢、戰報）。 [after: 3.3]
- [x] 4.2 重算受擲骰次數影響的測試與平衡報告基準；`./scripts/check.sh` exit 0。回報：改了哪些既有測試、規格差異沒列到而你發現的地方、平衡報告前後的差異。 [after: 4.1]
