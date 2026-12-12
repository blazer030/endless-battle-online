## Summary

職業立繪的畫布從 800×1200 加寬成 1200×1200，人物高度、頭頂與腳底位置不變，身體中線從 x=400 移到 x=600；畫面上人物的大小與位置維持原樣。

## Motivation

二階職業的立繪有橫拿、斜拿的武器（長劍、法杖、手臂上的鷹）。800×1200 的畫布加上人物佔滿高度，身體中線左右各只剩 400px，第一輪產的劍士與魔劍士劍尖在產圖時就被切掉；匯入工具遇到人物超出畫布也會直接拒絕。使用者 2026-12-12 決定「加寬好了」「可以1200x1200」，並已用正方形比例手動產好二階 10 個職業男女共 20 張立繪（2000×2000、透明背景），這些圖要等規格加寬後才能匯入。

## Proposed Solution

- 匯入工具 `tools/assets` 的 `portraits` 規格改成 1200×1200，身體中線改成 x=600；頭頂 y=80、腳底 y=1180、品質 80 不變。位元組上限先維持 163840，重新匯入現有 9 張時實測，超過才調整並寫回規格與 `docs/art/README.md`（這個數字是否夠用目前是估計：多出來的都是透明區，預期不會明顯變大，以重新匯入的實際檔案大小驗證）。
- 現有 9 張立繪（`job-6`～`job-9` 男女、`job-11-female`）用 R2 上保存的原圖重新匯入，`headY` 沿用清單裡記錄的值；不重產圖。
- 前端 `frontend/src/render/portraitFigure.ts` 的畫布寬改成 1200，`figureBounds` 依重新匯入後的圖重量（預期每個值 +200）；沒量過的立繪仍退回整張畫布寬。
- 直接放整張畫布的地方（建角的職業介紹書 `JobBook`、立繪佔位圖 `frontend/src/assets/placeholders/portraits.svg`）跟著調整，讓人物在畫面上的大小與位置和現在一樣。
- `frontend/src/game/characterScreen.ts` 的 `feetOffsets` 是「離人物框中線的距離÷人物高」，與畫布寬無關，數值不動。
- `docs/art/README.md` 的立繪規格列與「立繪對齊」段落更新。

## Non-Goals (optional)

- 不匯入二階的 20 張新立繪：內容檔還是舊的 8 個二階職業，新名單沒有職業編號；等職業名單的變更一起做。
- 不改人物高度、頭頂與腳底位置，也不改各畫面立繪的顯示大小與位置。
- 不把 `figureBounds`、`feetOffsets` 改成匯入時自動量；仍是量圖後手填。
- 不處理一階立繪被去背裁邊切到的部分（男盜賊匕首尖與披風、女樂手琴頭等，EBO-design 2026-12-12 回報）；換圖要使用者另外同意。

## Alternatives Considered (optional)

- 維持 800×1200、改提示詞讓武器收在身體附近：使用者選了加寬。
- 900×1200：左右各只多 50px，斜拿的長劍仍可能出界（EBO-design 的評估）。

## Impact

- Affected specs: content-assets
- Affected code:
  - Modified:
    - tools/assets/src/process.ts
    - tools/assets/src/process.test.ts
    - tools/assets/src/portrait.test.ts
    - tools/assets/src/preview.ts
    - frontend/src/assets/content-manifest.json
    - frontend/src/assets/placeholders/portraits.svg
    - frontend/src/render/portraitFigure.ts
    - frontend/src/render/portraitFigure.test.ts
    - frontend/src/ui/create/JobBook.css
    - docs/art/README.md
  - New: (none)
  - Removed: (none)
