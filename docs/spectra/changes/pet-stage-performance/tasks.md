TDD：一次一個測試；結構性與行為性分開 commit。樣式（顏色、煙、光柱、汗滴、影子外觀）不寫測試。位置與時間以規格為準，外觀數值看 design.md 的 Key values。

## 1. 圖、縮放與站位

- [x] 1.1 純函式算出寵物的縮放 k、站位 x、離地高度：規格「The pet is drawn with its monster's battle sprite」的例子表三列與 A hovering pet 都通過（`src/game`，不碰 DOM）。
- [ ] 1.2 舞台上的寵物改用 `monster-battle-sprites/<petMonsterId>` 翻轉朝右、照 1.1 的結果畫；清單沒有或載入失敗時用通用怪物圖；舞台不再載入共用剪影。情境 A monster without its own sprite、The pet enters、The pet does not move the hero 通過。 [after: 1.1]

## 2. 血條與空位

- [ ] 2.1 規格「The pet's bar and the empty slot」與「Battle presentation」的寵物列：寵物名牌換成只有血條：不顯示名字、固定在站位、依比例換三種顏色（顏色是 `theme.css` 的新變數）。情境 Bar colour by share、Pet HP bar 通過。 [after: 1.2]
- [ ] 2.2 還沒登場時顯示虛線空位，倒下後與兩場之間不顯示。情境 When the slot is shown、A fight without a pet、Before the pet enters、The pet is defeated 通過。 [after: 2.1]

## 3. 姿勢函式與各種動作

- [ ] 3.1 規格「Pet poses」。新增 `src/game/petPose.ts`（design「寵物的姿勢由純函式算」「登場、不動、倒下、離場要有一次性提示」）：待機與一般登場（從上方 140 落下、225 落地、500 站定）。情境 An entrance 通過。這一步先讓 `petEnter` 帶出開始時間。 [after: 1.2]
- [ ] 3.2 出手（連續出手、反射、回合不打斷見 design「實跑後補的四條（主 session 的決定，使用者沒看過）」與「不做一登場就擋」）：物理撲擊（跳到怪物站位 − 78、225 命中）與全魔法時的施法格。情境 A strike and a cast、Two hits in a row by the pet（連續出手時留在怪物前面接著打）通過；「Which frames a strike plays」的寵物規則成立；舊的 `adventure-pet--attacking` 動畫與 `PetHopSeconds` 拿掉。 [after: 3.1]
- [ ] 3.3 （3.3 起等 actions-finish-on-target 完成後才做，見 design「依賴 actions-finish-on-target」）擋：怪物打寵物、怪物技能的直接傷害時跳到 x 164，命中才播受擊格；傷害數字出現在擋的位置；持續傷害留在站位。情境 A guard, hit and missed、Damage over time on the pet、A stunned monster does not draw the pet out、Reflected damage during the pet's strike（反射的數字用白字、跟著寵物那一下在 225 落地）通過。 [after: 3.2]
- [ ] 3.4 規格「Monster poses」：怪物撲向寵物的接觸點（144＋0.5×撲擊左伸，限制在 204～304）。在 `monsterPose` 的測試補一組例子（左伸 60 → 204、左伸 200 → 244、左伸 400 → 304）。 [after: 3.3]
- [ ] 3.5 連續挨打：還在前往或停在擋的位置時接著擋，已在回位就從目前位置重新跳。情境 Two strikes in a row on the pet 通過。 [after: 3.3]
- [ ] 3.6 這回合不動：趴扁變灰、落地，到下一回合恢復。情境 An idle round 通過（狀態沿用現有的 `petIdle`）。 [after: 3.1]
- [ ] 3.7 倒下：從命中那一刻接上（攻擊事件後 225、持續傷害當下），留在原地不跳回，600ms 內消失，血條跟著淡出。情境 A pet at 0 HP takes the rest of the attack、A fall in front of the hero、Reflected damage brings the pet down、A round begins during the fall（回合事件不打斷倒下）通過；`PetRetireMilliseconds` 與舊的退場動畫拿掉。 [after: 3.3]

## 4. 叫回與離場

- [ ] 4.1 叫回（design「叫回可以跟後面的動作重疊，沒播完就收掉」；規格「The stage and the log show a pet restored or returned by a skill」改寫的那句）：`petEnter` 前一筆是 `PetRevived` 的技能事件時，倒下縮成 450ms、站位起光柱、寵物在光柱裡長回來；下一個牽涉寵物的動作開始就收掉。規格「A returned pet rises in a pillar of light」三個情境與既有的 The pet is back on the field 通過。 [after: 3.7]
- [ ] 4.2 離場（design「打贏後離開從倒下事件起算」）：打贏後事件起 600～1300ms 往左離開；逃跑、膠著立刻離開；主角倒下時原地淡出；血條在開始離開時收掉。規格「The pet leaves when the fight ends」兩個情境通過，並補一條主角倒下的測試。 [after: 3.7]

## 5. 收尾

- [ ] 5.1 主角、寵物、怪物被反射時都跳白字（「Battle presentation」的 Damage colours 列）；回血與暈眩牌的位置改到寵物站位上方（design.md Key values 的「跳字」列）；確認既有的寵物回血情境（The pet's heal by 呼喚、祝福之曲 ticks on the pet、治癒術 heals the pet）仍通過。 [after: 4.2]
- [ ] 5.2 清掉不再用到的寵物樣式與常數；`./scripts/check.sh` exit code 0。回報時列出：每個規格情境對應的測試、沒寫測試的樣式項目、實作時覺得規格或數值不合理的地方。 [after: 5.1]

## 變更紀錄（2026-12-26，EBO-dev 用假資料實跑 4000 場後主 session 裁定）

- 原任務 3.6「一登場就擋」取消：登場後怪物最快也要到下一個動作才出手，這個順序不會發生（見 design「不做一登場就擋」）。原 3.7、3.8 改編號為 3.6、3.7。
