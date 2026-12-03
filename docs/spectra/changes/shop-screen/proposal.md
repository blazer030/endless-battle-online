## Why

城鎮市集的「商店街」紙籤現在打開舊外殼的「背包」分頁，停在文字清單的「商店」子頁。旅館、同伴、勳章所、任務板、角色、背包之後，第七個換成新設計的內頁是商店。使用者 2026-12-03 做了 8 項功能對照決定，EBO-design 照這些決定把 HomeJ 的「商店街」畫成新比例的 ShopFit（v57），使用者已定稿。商店的購買規則目前沒有規格，換畫面時一起補。

## What Changes

- 新增商店頁（設計稿：新成品 https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts 的 `ShopFit`，2026-12-03 v57）：
  - 從市集「商店街」紙籤圓形展開，圓心跟著全景縮放；左上「市集」收回同一點，回到市集。
  - 店列表：7 家店，一個等級一家。每張卡只有店面背景、店長立繪、Lv、店名、店長名字，不顯示商品數與價格範圍。列表在區內捲動，有上下緣捲動提示。7 家都能進，不鎖等級。
  - 進店：從卡片放大成店內。上方是店長、對話框、櫃檯，右上是持有金錢；櫃檯上擺一本菜單，封面名牌寫 Lv 與店名。左上「商店街」回到列表。
  - 菜單用 PixiJS 翻開成整頁、闔上回到櫃檯；換分類時翻一頁。翻書做成共用模組，之後鐵舖的帳簿也用它。開書、闔書時店長各說一句；菜單翻開時店長不說話。
  - 翻開的書頁：上緣書籤是分類（只顯示這家店有賣的，順序武器、頭部、身體、手部、腳部、道具、材料），下面是店名與持有金錢，再下面是商品清單（圖示、品名、價錢，下一行效果與裝備條件）。清單在頁內捲動，有捲動提示；右下的皮扣帶闔上菜單。
  - 點一列打開購買卡：裝備寫能力（跟身上同部位那件比，▲綠 ▼紅 —相同）、裝備條件（不夠的紅字，不擋購買）；道具寫一行效果；道具與材料可以按 −、+、+10，1～99；寫合計與購買印章。錢不夠時價錢與合計紅字、購買印章停用。
  - 購買的等待與失敗沿用角色頁的共用等待墨點與失敗彈窗；背包滿說出是哪一類滿了。成功後購買卡關掉，出一行「買了 X，放進背包」（數量大於 1 加「 ×N」），停 2.4 秒。
  - 進店時讀這家店的商品；讀取中金錢留位置不寫字，書頁是淡色空白列；讀取失敗寫「商品的資料讀不到。」＋「再試一次」紅印章。打開商店時也讀角色與背包（算裝備條件、比較身上的裝備）；買成功後重讀角色，關閉時把最新的角色交回城鎮。
  - 店名、店長名字、台詞都放前端。
- **BREAKING（只影響本專案前端）**：商店 API 改成一次拿一家店（一個等級）全部分類的商品，取代 `GET /api/shop?category&level`。商品帶詳情卡要用的欄位，跟背包的道具一致：道具種類、補給量、數量值、孔數、精鍊上限、內容順序。
- 舊外殼：「背包」分頁拿掉「商店」子頁，只剩「鍛造」；「鐵舖」照舊打開舊外殼的鍛造。
- 補規格：
  - `shop`：一家店的商品清單，以及購買的規則與拒絕原因（描述現況，逐條對照既有測試、缺的補上）。賣出已在 `bag-actions`。
  - `shop-screen`：新畫面。
- 購買、賣出的規則照現況，沒有規則變動，不動裁定彙整。

## Capabilities

### New Capabilities

- `shop-screen`: 商店頁畫面：從市集進出、店列表、進店與店長台詞、櫃檯上的菜單與 PixiJS 翻書、書籤分類、商品清單與捲動提示、購買卡（比較、條件、數量、合計）、購買的等待與成功失敗回饋、讀取中與讀取失敗、版位隨舞台高度。
- `shop`: 一家店的商品清單 API（含畫面要用的欄位），以及購買的規則與拒絕原因。

### Modified Capabilities

- `town-screen`: 「商店街」改成打開商店頁、返回市集；舊外殼的背包分頁只剩鍛造。
- `bag-screen`: 道具效果列照 ShopFit 的寫法（補給品數值加千分位、背包擴充券寫「背包任一分類 +N 格」），負的加成寫成「-N」；背包詳情卡與商店菜單共用。

## Impact

- Application：`backend/EndlessBattle.Application/Economy/ShopService.cs`（依等級列出全部分類）、`backend/EndlessBattle.Application/Content/`（`IGameContent` 的商店查詢）。
- Infrastructure：`backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs`（商店查詢）。
- Api：`backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs`、`backend/EndlessBattle.Api/Endpoints/Contracts.cs`（新路徑與欄位）；`backend/openapi/` 重新產生。
- Tests：`backend/EndlessBattle.Tests` 的商店清單、`shop` 規格對照。
- frontend：
  - `frontend/src/api/`：`schema.ts` 重新產生、商店轉換器。
  - `frontend/src/game/`：商店頁的純模型（店資料、分類、比較、數量、提示文字、版位、展開圓心）。
  - `frontend/src/game/bagText.ts`、`frontend/src/game/inventory.ts`：效果列文字與加成正負號（背包共用）。
  - `frontend/src/render/`：PixiJS 翻書模組（開書、闔書、翻頁）。
  - `frontend/src/ui/shop/`：商店頁、店列表、店內、菜單、書頁、購買卡。
  - `frontend/src/ui/GameScreen.tsx`：商店街改成新畫面、回市集。
  - `frontend/src/ui/ShopAndForgeScreen.tsx`、`ShopAndForgeScreen.css` 與測試：拿掉商店子頁。
  - `frontend/src/assets/shop/`：7 張店面背景、7 個店長立繪、菜單、書頁、書籤、皮扣帶等設計素材；`frontend/src/ui/stage/screenImages.ts` 城鎮預載。
  - `frontend/src/motion/timings.ts`：提示停留與翻書時長。
  - `frontend/src/ui/theme.css`：新色碼。
- 文件：`docs/art/README.md` 設計素材清單；`.claude/skills/ebo-canvas` 板子表加 ShopFit；`CLAUDE.md` 遊戲前端第 6 條改成「同一時間只有一個 Pixi `Application`」。
