## Why

城鎮公會前的「鐵舖」名牌現在打開舊外殼的「背包」分頁，停在文字表單的「鍛造」子頁，用下拉選單和單選鈕操作。七個內頁已經換成新設計，鐵舖是第八個。

2026-12-03 對照功能時，舊畫布的帳簿設計有 8 處對不上。使用者決定先請設計調整，EBO-design 畫成新比例的 ForgeFit。2026-12-04 使用者選了結果回饋方案 B，另外 7 點照建議定稿。鍛造規則目前沒有規格，換畫面時一起補。

## What Changes

- 新增鐵舖頁（設計稿：新成品 https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts 的 `ForgeFit`，2026-12-04 回饋方案 B 定稿）。
- 進出：
  - 從公會前「鐵舖」名牌圓形展開，左上「公會前」收回同一點。
  - 上方是鐵匠、對話框（13px）和金錢。
  - 櫃檯上擺三本帳簿：精鍊、鑲嵌、合成。三本跟著舞台高度縮放，左右滑或點旁邊那本換本，點中間那本用 PixiJS 翻開成整頁。翻書沿用商店的共用模組。
- 精鍊帳簿：
  - 內頁是身上與背包裡的裝備格子，書籤依裝備分類；飾品不能精鍊，所以不列。
  - 點一件，滑出操作卡：+N → +N+1、成功率、加成合計、只列持有的下一級精鍊石、安全精鍊石。
- 鑲嵌帳簿：
  - 內頁同樣是裝備格子，書籤含飾品。
  - 操作卡有孔位：空孔可以鑲魔石，有魔石的孔可以拆下（用分離魔石LV1），另外可以鑽孔（用劣質打孔石）。
- 合成帳簿：
  - 6 個文字書籤：魔石、武器、防具、飾品、其他依配方成品分類，最後一個是精鍊石。
  - 配方列寫成品、材料「名稱 持有/需要」、成功率，以及「可做 N」「材料不足」或「金錢不足」。
  - 要先完成任務的配方照列，但變淡、寫「需完成「任務名」」、不能合成。
  - 操作卡可以選次數。
  - 精鍊石書籤點一種石頭，可切「同類／異類」合成：同類 2 顆 → 高一級，異類兩種同級 → 隨機一顆低一級的其他種；都可以選組數。
- 操作卡做完不關，數字當場更新，方便連續做。
- 結果回饋（方案 B）：
  - 每次擲骰的結果跳出結果彈窗，寫出這次擲出了什麼、用掉了什麼、得到了什麼。
  - 精鍊、鑽孔、配方合成、精鍊石合成另有紅色的「再精鍊／再鑽孔／再合成」：照原本的選擇再做一次，並寫下一次的數字，做不了時寫原因。
  - 鑲嵌、拆下只有「確定」。
- 真錯誤沿用共用的等待墨點與失敗彈窗：連線失敗、背包滿（說出是哪一類）、金錢不足、資料過期。
- 讀取中書頁顯示淡色空列；讀取失敗寫「鐵舖的資料讀不到。」，加「再試一次」。
- 鐵匠台詞與帳簿名稱放前端。
- 鍛造 API 調整（只影響本專案前端）：
  - 配方清單每條加成品分類，給書籤分類用。
  - 異類合成的回應加上這次得到的精鍊石（道具 id、名稱、數量）。原本只回背包。
- 舊外殼：拿掉「背包」分頁，連同舊鍛造頁 `ForgeScreen`／`ForgePage` 和只有它用的程式；「出發」照舊打開舊外殼的冒險分頁。
- 補規格：
  - `forge`：精鍊、鑲嵌、拆下、鑽孔、精鍊石同類與異類合成、配方合成、配方清單的規則與拒絕原因。描述現況，逐條對照既有測試，缺的補上；加上上面兩處 API 調整。
  - `forge-screen`：新畫面。
- 鍛造規則照現況，沒有規則變動，不動裁定彙整。

## Capabilities

### New Capabilities

- `forge`: 鍛造的規則與 API：精鍊、鑲嵌、拆下、鑽孔、精鍊石同類與異類合成、配方合成、配方清單（含任務前置與成品分類）、拒絕原因與寫入規則。
- `forge-screen`: 鐵舖頁畫面：
  - 進出與鐵匠台詞；
  - 三本帳簿與 PixiJS 翻書、書籤分類；
  - 精鍊、鑲嵌、合成三種內頁與操作卡；
  - 結果彈窗與「再一次」、等待與失敗；
  - 讀取中與讀取失敗；
  - 版位隨舞台高度。

### Modified Capabilities

- `town-screen`: 「鐵舖」改成打開鐵舖頁、返回公會前；舊外殼不再有「背包」分頁，只剩冒險與技能，「出發」照舊。

## Impact

- Application：
  - `backend/EndlessBattle.Application/Forge/ForgeService.cs`：異類合成回傳得到的精鍊石。
- Api：
  - `backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs`、`backend/EndlessBattle.Api/Endpoints/Contracts.cs`：配方的成品分類、異類合成回應。
  - `backend/openapi/` 重新產生。
- Tests：`backend/EndlessBattle.Tests` 的 `RefineTests`、`SocketTests`、`StoneMergeTests`、`SynthesisTests`、`ForgeServiceTests`、`ForgeEndpointsTests`，對照 `forge` 規格。
- frontend：
  - `frontend/src/api/`：`schema.ts` 重新產生、鍛造轉換器。
  - `frontend/src/game/forge.ts` 與新的鐵舖頁純模型：帳簿、書籤、格子、操作卡數字、結果彈窗內容、「再一次」的可用與原因、版位、展開圓心。
  - `frontend/src/render/`：帳簿封面與翻書，沿用 `bookFlip.ts`。
  - `frontend/src/ui/forge/`：鐵舖頁、帳簿架、三種內頁、操作卡、結果彈窗。
  - `frontend/src/ui/GameScreen.tsx`：「鐵舖」改成新畫面、回公會前。
  - `frontend/src/ui/AdventureScreen.tsx`：拿掉背包分頁。
  - 刪除 `frontend/src/ui/ForgeScreen.tsx`、`ForgeScreen.css`、`ForgeScreen.test.tsx`、`ForgePage.tsx`、`ForgePage.css`，以及只有它們用的元件。
  - `frontend/src/assets/forge/`：工坊背景、鐵匠立繪、三本帳簿封面等設計素材。
  - `frontend/src/ui/stage/screenImages.ts`：預載。
  - `frontend/src/motion/timings.ts`：時長常數。
  - `frontend/src/ui/theme.css`：新色碼。
- 文件：`docs/art/README.md` 設計素材清單；`.claude/skills/ebo-canvas` 板子表加 ForgeFit。
