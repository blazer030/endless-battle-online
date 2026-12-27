## Summary

鑲了魔石的孔改成顯示那顆魔石自己的道具圖：空孔圖在底，魔石圖疊在正中、幾乎蓋滿；不再用六色共用的寶石圖。

## Motivation

魔石簡化（已封存的 magic-stone-simplification）後，45 顆分級魔石與 6 顆頂級魔石都有各自的道具圖（2026-12-27 已匯入內容圖清單）。但裝備上的孔還是照「擲出加成最大的那項」挑六色寶石圖之一，跟背包裡看到的魔石圖對不起來，也分不出等級。

使用者在設計 session 看過示意後的決定（2026-12-27）：「原本的空孔還是在，疊在上面的感覺看看」→「幾乎蓋滿可以，那就用這種方式好了」。

## Proposed Solution

- 有魔石的孔：先畫空孔圖（現有的 `frontend/src/assets/bag/socket-empty.webp`），再把那顆魔石的道具圖（孔資料的 `stoneId`，透過 `src/render/contentAssets.ts` 取得）疊在正中，魔石圖的寬高是孔圖的 104%。空孔照舊只畫空孔圖。
- 所有畫孔的地方用同一個元件、同一種畫法：背包格子與裝備欄的小孔、背包道具詳情的鑲嵌列、鐵舖清單格子的小孔、鐵舖鑲嵌卡的孔列（48px 格）、鑲嵌完成／拆下的結果彈窗。商店的孔都是空孔，畫面不變，但改用同一個元件。
- 魔石圖缺圖或載入失敗時，照內容圖的既有規則顯示道具佔位圖，仍疊在空孔圖上。
- 移除「照擲出加成決定寶石顏色」的規則與程式（`socketGem`、`Gem`、`gemImages` 的六色）以及六張寶石圖。
- 結果彈窗裡「新鑲上的那一孔」的發光效果照舊，加在整個孔上。

主 session 的決定（使用者沒有逐項確認，可改）：104% 用在每一種尺寸的孔，不因孔小而調整；佔位圖的做法照既有規則、不另設計。

## Non-Goals (optional)

- 不改孔的數量、位置、大小與各頁版面。
- 不改鑲嵌、拆下的規則與 API；`stoneId` 已經在回應裡，不用加欄位。
- 設計畫布上的板子由設計 session 另外更新。
- 鐵舖新畫面（對話窗版）不在這次。

## Alternatives Considered (optional)

- 只在大孔（鐵舖鑲嵌卡 48px）用魔石圖、小孔維持色點：兩處看起來不是同一顆，使用者選的是都用同一種。
- 魔石圖完全取代空孔圖：使用者要求空孔還在底下。

## Impact

- Affected specs: bag-screen（鐵舖與商店的規格沒有寫孔的顏色，不用改；新條文寫在 bag-screen、涵蓋所有畫孔的地方）
- Affected code:
  - Modified: frontend/src/ui/bag/BagCell.tsx, frontend/src/ui/bag/ItemDetails.tsx, frontend/src/ui/bag/BagScreen.css, frontend/src/ui/forge/SocketCard.tsx, frontend/src/ui/forge/ForgeResultDialog.tsx, frontend/src/ui/forge/ForgePage.css, frontend/src/ui/shop/PictureHoles.tsx, frontend/src/game/bag.ts, frontend/src/game/bag.test.ts, frontend/src/game/forgeCards.ts
  - New: frontend/src/ui/bag/SocketHole.tsx
  - Removed: frontend/src/ui/bag/gemImages.ts, frontend/src/assets/bag/gem-red.webp, frontend/src/assets/bag/gem-purple.webp, frontend/src/assets/bag/gem-blue.webp, frontend/src/assets/bag/gem-white.webp, frontend/src/assets/bag/gem-green.webp, frontend/src/assets/bag/gem-yellow.webp
