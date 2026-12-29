## Context

PR #1（`b364991a`）改了冒險舞台的技能特效與傷害跳字，只動前端。主 session 合併前審過：跟最新 develop 合併後 `pnpm check` 全過（3832 條測試），沒有違反硬規則；跟規格不一致的六處列在 proposal。使用者說技能特效他看過，沒走 Spectra 是因為不確定流程。

吐息的現況：`figureOf` 讀戰鬥圖格子資料的 `breathPoint` 算出 `mouth`，`strikePath` 在 `breath` 送法時用 `mouth`、沒有就退回施法點。只有 `generic-monster-battle-sprite.json` 手寫了 `breathPoint`，R2 清單裡的 43 隻怪物都沒有；那個 json 由 `tools/assets design --frames` 產生，重產會蓋掉。

## Goals / Non-Goals

**Goals:**

- 主規格跟合併後的程式一致。
- 吐息起點對所有怪物與寵物一致，不依賴手寫在產生檔裡的資料。

**Non-Goals:**

- 重新評估特效外觀、效能做法、解析度。
- 讓 `tools/assets` 量嘴巴位置。

## Decisions

### 使用者定的

- 2026-12-30：「技能特效我有看過，沒走 spectra 是我不確定流程怎麼走比較合適，這次就先合併後調整規格和剛才說的噴出的部份」。
- 2026-12-30：「吐息從嘴巴噴出可以改成不強求，適當的固定位子就好」。

- 2026-12-30 看過 14 隻怪物的吐息截圖（岩石巨人、藍龍落在胸口）後：「如果吐息位子好修的話是可以修，評估看看」。主 session 評估：211 隻怪物裡只有 10 隻會用吐息類的招式（skill-1009、1034、1039、1041、1052、1020、1023），所以在手寫的外觀表 `skillEffectTable.ts` 加這 10 隻的嘴巴位置（跟主角依職業的施法點同一種做法），其他怪物用固定點當後備；不放回產生檔。

### 主 session 定的（列給使用者，可以改）

- 吐息的固定位置：身體中線前方 30（舞台 px）、高度是畫出高度（最多算到 150）的 0.6、跟著懸浮高低。原本估 18 與 0.6；EBO-dev 2026-12-30 看過 Storybook 後把前伸調成 30（`6351beaf`），0.6 不變。原訂做法：EBO-dev 做完用 Storybook 看高、矮、懸浮三種怪物各一隻，位置明顯不對就調整並回報最後的數字，主 session 再改規格。
- 輔助動作 `frost`（skill-1020）、`devour`（skill-1023）原本也用嘴巴位置（提案時漏看，EBO-dev 實作時發現）：一樣改用固定吐息點，跟「所有怪物一致」同方向；有自己戰鬥圖的怪物施放這兩招時，起點會從施法點移到這個點。
- 主角的吐息不變（照舊用施法點）；這次只改怪物與寵物。
- 跳字縮放不把像素寫進規格：樣式不寫測試，只寫「多行時暴擊字較小、放不下時整欄縮小」。
- 規格原本就要求推擠在 `src/game` 算，所以不放寬規格，改成把排序與最大推擠搬進 `src/game`。

### 規格補現況，不重寫條文

六條都用 MODIFIED：從主規格取整條、只改跟 PR 有關的句子與例子，其餘原文不動。

## Implementation Contract

- 規格補現況的部分不改產品程式；任務只確認每個新情境有測試，缺的補上（補的測試應該直接通過；不通過代表規格寫錯或程式有錯，停下回報主 session，不自行改任何一邊）。
- 吐息：先改測試再改程式。完成後 `SpriteSheet` 沒有 `breathPoint`、`EffectFigure` 沒有 `mouth`，`generic-monster-battle-sprite.json` 沒有 `breathPoint`；`strikePath` 對怪物與寵物的 `breath` 回規格寫的固定點，主角的 `breath` 回施法點，`sanctuary` 仍優先。
- 跳字搬移是結構性變更，單獨 commit，前後測試都過；完成後 `AdventureStage.tsx` 不再排序、不再算最大推擠，只呼叫 `src/game` 的函式。
- 範圍外：`render/skillEffects` 的畫法、`skillEffectTable.ts` 的內容、樣式、後端。

## Risks / Trade-offs

- 固定位置對特別高或特別扁的怪物可能偏 → 實機看三種體型，必要時調數字。
- 規格是事後補的，可能還有沒發現的出入 → 封存前照常跑 verify、review。

## Open Questions

(none)
