## Context

`TalkLayer`（`frontend/src/ui/kit/TalkLayer.tsx`）現在的做法：`children`（後面的畫面）設成 `inert`，上面蓋一層 `secondary-900` 60% 的壓暗（`dimmed` 為 false 時不蓋），再上面是立繪、放大置中的東西、對話框。各頁的背景圖不在 `children` 裡，是頁面自己畫在最底層的一個 `div`（商店 `ShopScreen.tsx` 有商店街與店內兩張、鐵舖 `ForgeScreen.tsx`、旅館 `InnScreen.tsx`、背包 `BagScreen.tsx`）。

## Design Source

- 來源：畫布「EBO 設計」的 ShopTalk，版本 `1798410220-edd9`（EBO-design，2026-12-28）。
- 快取：`.spectra/design-cache/talk-depth-of-field/design-talk-depth-2026-12-28.md`（數值與實作提醒）、`1-options.png`（三種方案，定案是乙）、`2-shop.png`（商店的四種狀態）。稿子只改了商店，其他頁照同一份數值。

| 對象 | 對話層打開時 |
|---|---|
| 頁面背景圖 | `blur(4px) brightness(.8) saturate(.92)`，`scale(1.05)`（以中心，免得模糊的邊緣露底） |
| 後面的清單面板 | `blur(3px)` |
| 壓暗層 | `secondary-900` 42%（原本 60%）；`dimmed` 為 false 時照舊不蓋 |
| 說話的人 | 不模糊；影子 `drop-shadow(4px 3px 12px …60%)` |
| 對話框 | 不模糊；影子 `drop-shadow(0 6px 14px …70%)` |
| 返回鈕、金錢 | 不模糊 |
| 過場 | 0.2 秒，跟壓暗層同一個時間（`TalkScrimMilliseconds`） |

## Goals / Non-Goals

- 範圍內：`TalkLayer` 與它後面的東西在對話層打開／收起時的樣子；四個現有對話頁套用。
- 範圍外：對話框與選項的內容、不用對話層的頁面、背景圖本身。

## Decisions

### 影子的顏色用色票

稿子的影子寫 `rgb(20 12 5)`；程式不寫死色碼，用 `secondary-900` 加透明度（60%、70%），跟現有 `.kit-portrait`、`.kit-dialogue` 的寫法一樣。這是主 session 的決定，實機看起來明顯不同再回報。

### 背景圖與面板各自失焦，不包整層

不把 `children` 整個包起來加 `filter`：加了 `filter` 的元素會變成裡面 absolute／fixed 的定位基準，返回列與金錢也會一起糊掉。所以：

- 面板自己糊：`TalkLayer` 讓 `children` 裡的 kit `Panel` 知道對話層開著（做法由實作決定，例如 context），`Panel` 開著時加模糊。頁面不用逐個傳。
- 背景圖由頁面交給 kit：kit 提供畫頁面背景的元件（或等價的 class），頁面告訴它對話層開著沒有。四個頁面的背景都改用它，各頁原本的 `background-position`、切換兩張背景的淡入淡出要保留。

### 背景失焦跟著「開著」，不跟著「壓暗」

招呼、入口選單（`dimmed` 為 false）也讓背景圖失焦，只是不蓋壓暗層。背包的入口一直是對話層開著，所以入口的背景一直是失焦的；進到裝備頁、背包頁（對話層收起）才清楚。

### 手機掉格的退路

過場時每格重算模糊，手機可能掉格。先照直接對背景圖加 `filter` 的做法做；實機明顯掉格的話，改成疊一張已經模糊好的同一張背景、只動透明度，結果要一樣。要不要改由實機結果決定，改了在這份文件補一句。

### 減少動態

`prefers-reduced-motion` 時不做過場（直接切換），模糊、變暗、放大都保留。

## Implementation Contract

- 對話層 `open` 為 true 時：頁面背景圖是上表的失焦樣子；`children` 裡的 kit `Panel` 模糊 3px；`dimmed` 為 true 時壓暗層 42%。`open` 為 false 時三者都還原。
- 立繪、放大置中的東西、對話框、選項、資訊卡沒有模糊；`children` 裡 `Panel` 以外的東西（返回鈕、金錢）沒有模糊。
- 後面的控制項按不到的行為不變（現有測試照舊通過）。
- 商店的商店街與店內兩張背景、鐵舖 `away` 時隱藏背景、各頁背景的位置都跟改之前一樣。
- 顏色只用色票；時間常數放 `motion/timings.ts`。
- 驗證：`pnpm check` 與 `./scripts/check.sh` 通過；Storybook 的 TalkLayer 有開／關、有無壓暗的例子；實機在舞台高 624、683、780 各看商店（招呼、買東西的確認、結果）、鐵舖、旅館、背包（入口、道具卡、開箱結果）一張，截圖放共用筆記目錄。視覺數值不寫測試。

## Risks / Trade-offs

- 模糊的過場在手機上可能掉格——電腦上看不出來，要使用者在手機上確認；退路見上。
- 背包入口的背景長時間是失焦的，軍備室的細節看不清楚；這是照「開著就失焦」的規則，使用者看過實機後可以再調。
- 背景放大 1.05 倍會讓背景比現在再大一點；鐵舖與店的背景本來就偏大，新背景換上後會改善。

## 實作後補記（2026-12-28）

- 背包的裝備頁不是用 kit `Panel`，照同一規則也模糊 3px（EBO-dev 的決定）。
- 面板的模糊由 `TalkLayer` 用 context 傳；背景圖用新的 kit `SceneBackground`。
- 電腦上過場沒有掉格，沒有改用退路；手機還沒看過。
