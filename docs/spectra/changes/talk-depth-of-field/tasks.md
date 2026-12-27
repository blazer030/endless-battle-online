開工前先讀 `design.md`（Design Source 的數值表、Decisions、Implementation Contract）與 `.spectra/design-cache/talk-depth-of-field/` 的筆記和兩張截圖。視覺數值不寫測試，只做畫面確認；現有的行為測試要照舊通過。

## 1. 共用元件

- [x] 1.1 對話層的壓暗與影子（ui-kit「Talk layer」；design 的數值表、「影子的顏色用色票」）：`TalkLayer` 的壓暗層是 `secondary-900` 42%；說話的人與對話框的影子照數值表加重，顏色用色票加透明度。完成時 Storybook 的 TalkLayer 例子看得到新的壓暗與影子，`pnpm check` 通過。
- [x] 1.2 後面的面板模糊（ui-kit「Talk layer」的「The scene behind goes out of focus」「Closing the talk layer」；design「背景圖與面板各自失焦，不包整層」）：對話層開著時，`children` 裡的 kit `Panel` 模糊 3px，收起時還原，過場 0.2 秒；`Panel` 以外的東西（返回鈕、金錢）不模糊，頁面不用逐個傳狀態。完成時 Storybook 有「對話層蓋在面板上」開與關的例子，「Controls behind are blocked」的現有測試照舊通過。
- [x] 1.3 頁面背景圖的失焦（ui-kit「Talk layer」的「The scene behind goes out of focus」「A talk layer that does not dim」；design 的數值表、「背景失焦跟著『開著』，不跟著『壓暗』」「減少動態」）：kit 提供畫頁面背景的元件或 class，頁面告訴它對話層開著沒有；開著時模糊 4px、亮度 0.8、飽和度 0.92、以中心放大 1.05，過場 0.2 秒，系統要求減少動態時直接切換。時間常數放 `motion/timings.ts`。完成時 Storybook 有背景＋面板＋對話層的例子（開／關、壓暗／不壓暗）。

## 2. 套用到四個對話頁

- [x] 2.1 [after: 1.3] 商店（design「Implementation Contract」）：`ShopScreen` 的商店街與店內兩張背景改用 1.3 的做法，兩張之間原本的淡入淡出與位置不變；對話層開著（招呼、確認、結果）時背景失焦，選東西（對話層收起）時清楚。現有商店測試照舊通過。
- [x] 2.2 [after: 1.3] 鐵舖與旅館：`ForgeScreen`、`InnScreen` 的背景改用 1.3 的做法，原本的背景位置、鐵舖 `away` 時隱藏背景的行為不變。現有測試照舊通過。
- [x] 2.3 [after: 1.3] 背包：`BagScreen` 的軍備室背景改用 1.3 的做法；入口（對話層開著、不壓暗）背景失焦，裝備頁與背包頁（對話層收起）清楚，道具卡、提問、結果、開箱與孵蛋結果時失焦。現有背包測試照舊通過。

## 3. 文件與驗證

- [x] 3.1 [after: 2.1, 2.2, 2.3] `DESIGN.md` 對話頁面那一段補上景深的規則（由主 session 改，EBO-dev 不用做）。
- [x] 3.2 [after: 2.1, 2.2, 2.3] 實機確認與完整檢查（design「Implementation Contract」的驗證）：舞台高 624、683、780 各看商店（招呼、買東西的確認、結果）、鐵舖、旅館、背包（入口、道具卡、開箱結果），確認返回鈕與金錢沒有糊掉、背景邊緣沒有露底、收起後還原；截圖放共用筆記目錄。`./scripts/check.sh` 通過。回報時寫明過場在電腦上順不順，以及有沒有改用 design「手機掉格的退路」的做法（疊一張模糊好的背景、只動透明度）。
