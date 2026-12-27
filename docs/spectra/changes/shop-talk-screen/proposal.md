## Why

商店是第三個換成新介面的遊戲內頁（鐵舖 2026-12-27、旅館 2026-12-28 已封存）。使用者 2026-12-26 以商店試做並定案（ShopTalk 板子，「可以」；能力改標籤、條件不足改紅底之後又說「現在這樣可以」），2026-12-28 說「封存後就可以準備下一個畫面更新」。商店也是最後一頁還在用 PixiJS 翻書菜單的畫面，換掉後翻書模組可以整個拿掉。

## What Changes

**整頁重做**

- 商店街：黑色半透明面板「商店街」，七間店一間一張卡（店的背景、店長立繪、Lv、店名、店長名），每間都能進。
- 進店多一步招呼：背景換成那家店，店長與對話框說現有的招呼台詞，沒有選項、沒有壓暗；點對話框或背景才換成商品面板。每次進店說一次。
- 商品面板：標題是店名；分類從圖示書籤改成文字分頁（只列這家有賣的，順序照舊，沒有「全部」）；一列是圖示（孔畫在圖上）、名稱、價格、能力標籤、條件標籤。金錢不夠的價格變紅、仍可點；條件不足的那一項變紅、圖示底變紅。
- 點商品：店長與對話框回到前層、後面壓暗，選項上面是商品卡，選項「購買＋總價」「取消」。裝備的能力一行一項跟身上同部位比較；有條件才列條件；道具列效果標籤；道具與材料有數量（−／＋與滑桿）。
- **數量上限改成買得起的數量**（最多 99）；現行固定 99、超過就停用購買，「+10」拿掉。
- 金錢不夠買一個：同一張卡，「購買」停用，對話框第一行「金錢不足」、台詞換成該店長錢不夠的那句。
- 購買結果由店長說（買到、金錢不足、格子滿、沒有買成），點哪裡都關掉。**失敗後回到清單**（現行是購買卡留著）；分頁與捲動位置不變。
- 商品讀不到由店長說，選項「再試一次」「回商店街」；角色或背包讀不到仍用共用的讀取失敗彈窗（商店街沒有店長可以說話）。
- 從鐵舖來：跳過招呼，直接是那家店的清單（那件所在的分頁）加上那件的確認；返回一律寫「鐵舖」。

**拿掉**

- 櫃檯、木板、桌上的菜單、PixiJS 翻書與翻頁、書籤、皮扣帶、紙張商品頁、對話泡泡；店長開菜單、闔菜單的台詞；「菜單開著時返回停用」的規則。
- 購買卡的「×」、購買印章、「+10」、「裝備條件　無」；購買成功的 2.4 秒提示、購買失敗彈窗、商品讀取失敗彈窗。
- 清單的上下小箭頭；進出店的卡片放大（改成背景與面板淡入）。

**保留的現有行為**

- 從市集的商店街招牌以圓形展開進入、反向收回；商店不送冒險請求；離開時把最新的角色交給外層。
- 店名、店長、招呼台詞、七間都能進、分類順序；從店裡回商店街時清單捲回原來的位置。
- 進店才讀那家的商品、讀過不重讀；條件判斷（換上後是否有效）與同部位比較照現行的算法。
- 送出時用共用的動作等待；被 `NOT_ENOUGH_MONEY` 拒絕後在背景重讀角色、更新金錢。
- 購買的規則與 API 不變，不推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的任何條文。

**共用元件**

- 清單列右側可以放金額（錢袋＋數字，可標成不足）。
- 「名稱　數值　▲▼差值」的能力比較列（裝備頁之後也用）。
- 鐵舖的道具圖（圖＋孔）與標籤排改成兩頁共用，搬出 `ui/forge/`。

## Non-Goals (optional)

- 不動後端與 API：`GET /api/shop/{level}`、`POST /api/shop/buy` 都不變；`docs/spectra/specs/shop/` 不改。賣出仍在背包頁。
- 不產新圖：店長、店背景、街景都沿用 `frontend/src/assets/shop/` 現有的。店背景 1140×640 鋪滿高 780 的舞台會放大 1.22 倍、略糊，設計 session 找過沒有更大的原圖，先照用。
- 不做其他頁的新畫面；一般彈窗的新樣式還沒設計，角色或背包讀不到仍用現有的共用彈窗。
- 不改 `CLAUDE.md` 對 `src/render` 的描述（翻書拿掉後那一句會過時，要改得使用者同意，另外提）。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `shop-screen`: 整頁換成對話式的新畫面；店內、菜單書、菜單頁、購買卡、購買回饋、版面、捲動提示、菜單開著時的返回鍵的條文換成商店街面板、招呼、商品面板、購買確認、購買結果的條文；讀取與從鐵舖來的條文改寫。
- `ui-kit`: 清單列右側的金額、能力比較列。
- `action-feedback`: 商店的購買失敗與商品讀取失敗不再用共用彈窗，相關條文拿掉商店的這兩處。
- `bag-screen`: 「Rating bonuses on items are listed by name」提到商店的菜單與購買卡，改成新的名稱。

## Impact

- frontend：`frontend/src/ui/shop/`（整頁重寫）、`frontend/src/game/shop.ts`（台詞、數量上限、頁面層次；翻書用的拿掉）、`frontend/src/ui/kit/`（`ListRow` 與新的能力比較列，含 stories、測試）、`frontend/src/ui/forge/` 的 `ForgePicture`、`ForgeTags` 與 `frontend/src/game/forgeTags.ts`（搬到共用位置）、`frontend/src/game/book.ts`、`frontend/src/render/shopMenuBook.ts`、`frontend/src/render/bookFlip.ts`（確認沒有別處使用後刪掉）、`frontend/src/motion/timings.ts`（商店的放大、離店、提示時長）、`frontend/src/ui/stage/screenImages.ts`（商店預載的圖）、`frontend/src/ui/theme.css`（商店專用變數）、`frontend/src/assets/shop/`（菜單封面、內頁、皮扣帶）、`frontend/src/ui/GameScreen.tsx`（只跟著調整引用）。
- 規格：`docs/spectra/specs/shop-screen/`、`docs/spectra/specs/ui-kit/`、`docs/spectra/specs/action-feedback/`、`docs/spectra/specs/bag-screen/`。
- 不碰 Domain、Application、Infrastructure、Api、content、db、admin。
