## 1. 吐息改用固定位置

- [x] 1.1 怪物與寵物的吐息起點（adventure-screen「Where and when a strike's look plays」的情境「A breath starts from the same fixed point on every monster」；design「主 session 定的（列給使用者，可以改）」「Implementation Contract」）：先在 `frontend/src/game/skillEffects.test.ts` 把現有的「only breaths use the mouth position…」改成規格例子的失敗測試——站在 x 304、畫出高度 100 與 200、不懸浮的怪物，`strikePath` 的 `from` 分別是 (274, 腳上 60) 與 (274, 腳上 90)；再加懸浮時跟著升高、寵物同樣算法、主角的吐息仍回施法點、`sanctuary` 仍從身體出發四條。再改 `strikePath` 讓它們通過。
- [x] 1.2 [after: 1.1] 拿掉嘴巴位置的資料（結構性，行為不變，單獨 commit）：`SpriteSheet.breathPoint`、`EffectFigure.mouth` 與 `figureOf` 裡的計算刪掉，`frontend/src/assets/adventure/generic-monster-battle-sprite.json` 的 `breathPoint` 刪掉；輔助動作 `frost`、`devour`（`render/skillEffects/support.ts`）原本也讀 `mouth`，改讀 1.1 的固定吐息點（adventure-screen「Support skill looks」；這一處是行為變更，跟刪欄位分開 commit，`light.test.ts` 對應的測試跟著改）。完成後 `frontend/src` 裡沒有 `breathPoint` 與 `EffectFigure.mouth`（`warCries.ts` 畫嘴形的區域變數 `mouth` 無關，不動），前端測試全過。

## 2. 跳字的排序與最大推擠搬進 src/game

- [x] 2.1 排序與每個目標的最大推擠（adventure-screen「Damage numbers on the same target do not overlap」的情境「The later landing is the newest」與例子「largest push on a target」；design「規格補現況，不重寫條文」）：結構性變更，單獨 commit。先在 `frontend/src/game` 的測試寫規格兩個例子（命中時間 400 與 300 的兩組：400 的那組推 0、另一組推 1；組別行數 1／1,1／2,1,2 的最大推擠 0／1／3），再把 `AdventureStage.tsx` 裡依 `landsAt` 排序與算 `depth` 的程式搬到 `src/game`（放在 `damagePushes.ts` 或同資料夾），畫面只呼叫。完成後 `AdventureStage.test.tsx` 既有的跳字測試不改斷言就通過。

## 3. 補現況的情境要有測試

- [x] 3.1 [after: 1.2, 2.1] 逐一對照這次規格差異新增或改動的情境與例子，確認各有測試、缺的補上（design「Implementation Contract」：補的測試應直接通過，不通過就停下回報）：「Which frames a strike plays」的怪物出手動作（投射物、`grasp` 留在原地）、「Which look a strike plays」表裡每一種零件都畫得出來（每種軌跡、投射物、法術命中、光輝、飛行方式至少一招不丟例外）、「Where and when a strike's look plays」的震動五列與 `shield`／`vampire` 從出手者身上出發、「Support skill looks」有動作的輔助外觀畫在同一個對象且在同樣的時間結束、「Casting aura and dimming」新增的三列。回報每個情境對應的測試名稱。

## 4. 驗證

- [x] 4.1 [after: 3.1] `./scripts/check.sh` exit code 0（背景跑、不接會蓋掉 exit code 的指令）。
- [x] 4.2 [after: 4.1] 用 Storybook「戰鬥 → 技能特效 → 全部技能」看吐息：高、矮、會懸浮的怪物各挑一隻播一招 `breath` 送法的技能，慢動作截圖放到共用筆記資料夾，回報位置看起來合不合理；要調數字就調並回報最後的兩個數字。

## 5. 驗證後補上的

- [x] 5.1 送法的測試要測到送法本身（adventure-screen「Which look a strike plays」；/spectra-verify 發現）：`frontend/src/render/skillEffects/light.test.ts` 列五種送法的那條測試取樣在命中後，畫到的主要是命中效果，刪掉 `rise` 的畫法仍會過。改成在命中前取樣（例如 `StrikeImpactDelayMilliseconds - 60`），五種送法（`shoot`、`fall`、`rise`、`onTarget`、`breath`）各自有畫面，且畫出來的路徑互不相同。只改測試；測試不過代表畫法有缺，停下回報。
- [x] 5.2 [after: 5.1] 物理軌跡的起手與 `grasp` 的前後層（「Where and when a strike's look plays」「Skill effects are drawn on a layer over the stage」）：確認現有測試涵蓋「起手的軌跡在命中前有畫面、命中前沒有命中效果」與「`grasp` 手掌在後層、手指在前層」，回報測試名稱；缺的補上。
- [x] 5.3 [after: 5.2] 會吐息的怪物用自己的嘴巴位置（「Where and when a strike's look plays」的情境「A monster with a breath point in the table breathes from it」「Every monster that breathes has a breath point」；design「使用者定的」2026-12-30 那一條）：先寫失敗測試——規格例子（表裡 60 前、120 上，站在 304、畫成一半大小 → 起點 x 274、腳上 60）、懸浮時跟著升、同物種的寵物照寵物的縮放、表裡沒有的怪物仍用固定點。再在 `skillEffectTable.ts` 加依怪物編號的吐息點並接到 `figureOf`（怪物編號怎麼傳進來由你決定，`render/skillEffects` 的畫法不動）。吐息點在各怪物戰鬥圖的施法格上量（以腳底中線為原點、格內 px）：熔岩幼龍、熔岩巨像、毒沼蟾王、冰峰飛龍、隕火亞龍、煉獄術士、熔核火蜥、霜角鹿、凍土怨靈、食夢獸。「每隻會吐息的怪物表裡都有」這條不能讀正式內容（測試規則會擋）：用測試內容測檢查函式本身，正式內容的對照放進內容載入時的檢查或 `check.sh` 既有的內容檢查，做法你提、回報我。
- [x] 5.4 [after: 5.3] `./scripts/check.sh` exit code 0；Storybook 重截這 10 隻的吐息（慢動作、起點清楚的一格），放到同一個筆記資料夾。

## 6. 審查後補上的

- [x] 6.1 通用圖時改用固定點、怪物與寵物各拿自己的吐息點有測試、吐息動作的判斷合併、註解歸位（/spectra-review 的四條建議；commit ad7f98d0、8b8f529b、afd6dc93、b1fc7e47）。
- [ ] 6.2 兩條測不出問題的測試（Codex 審查發現，主 session 已查證）：(a) `skillEffects.test.ts` 的 `a listed monster or pet drawn with the generic sprite breathes from the fixed point`——假資料的吐息點換算後剛好等於固定點（30、60），拿掉怪物的通用圖判斷仍會過；換一組不會重合的數字（改吐息點或圖高），並暫時拿掉判斷確認會失敗。(b) `light.test.ts` 的 `a magic look with %o is drawn when it lands`——只檢查有沒有畫，命中後 60 毫秒飛行物還在淡出，拿掉命中效果的畫法仍可能會過；改成跟「同一個外觀但沒打中」比較，或檢查命中效果自己的畫法，並暫時拿掉一種命中效果確認會失敗。只改測試；測試不過代表畫法有缺，停下回報。
- [ ] 6.3 [after: 6.2] `./scripts/check.sh` exit code 0。
