## Why

對話頁（商店、鐵舖、旅館、背包）打開對話層時，後面的畫面只是蓋一層暗色，人物、對話框跟背景看起來在同一個平面。使用者 2026-12-28：「在有對話的時候，看能不能強化景深的感覺，讓人覺得對話框是在前面的」。EBO-design 出了三種，使用者選乙（由 EBO-design 轉述）。

## What Changes

- 對話層打開時，頁面背景圖失焦：模糊 4px、亮度 0.8、飽和度 0.92，並以中心放大 1.05 倍；對話層收起就還原。
- 對話層打開時，後面的清單面板模糊 3px。
- 壓暗層從 60% 降到 42%；本來就不壓暗的情況（招呼、入口選單）照舊不壓暗，但背景圖一樣失焦。
- 說話的人與對話框的影子加重，兩者保持清楚；選項、資訊卡、放大置中的「得到的東西」都在前層，不模糊。
- 頁面的返回鈕與金錢不模糊。
- 過場 0.2 秒（沿用現有壓暗的時間）；系統要求減少動態時不做過場、模糊保留。
- 這是共用元件的規則：現有四個對話頁一起套用，之後的新對話頁也照這個。

## Non-Goals (optional)

- 不改對話框、選項、資訊卡本身的樣子與文字。
- 不改不用對話層的頁面（城鎮、角色、冒險等）。
- 不換各頁的背景圖（鐵舖與七家店的新背景另外處理）。
- 不為這些視覺數值寫測試（樣式只做畫面確認）。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `ui-kit`: 「Talk layer」增加對話層打開時後面的畫面失焦的規則。

## Impact

- 受影響的規格：`ui-kit`
- 受影響的程式：
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/motion/timings.ts
  - DESIGN.md
