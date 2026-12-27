## Why

勳章所是第五個換成新介面的遊戲內頁（鐵舖、旅館、商店、背包已封存）。使用者 2026-12-26 對 HonourTalk 板子說「兩頁都定案」（跟鐵舖一起），2026-12-28 說「可以先安排下一個畫面」。現行的櫃檯、勳章盒、陳列板、羊皮紙是舊介面的做法，一次只能看一種勳章的獎品，要換別種得回櫃檯。新畫面改成莉瑟招呼後直接是一張兌換清單，用勳章篩選、用分頁分類，確認與結果都由莉瑟在前層說。

## What Changes

**整頁重做**

- 進勳章所先是莉瑟的招呼（立繪＋對話框，沒有選項、沒有壓暗、沒有清單）；點對話框或背景才換成兌換清單。每次從城鎮進來說一次。
- 兌換清單：黑色半透明面板，最上面兩排勳章格（五種勳章各寫短名與持有數，第六格「全部」），點勳章＝只留會用到其中任一種的項目，可複選，五種都選等於「全部」。
- 分頁：武器、頭部、身體、手部、腳部、道具、傭兵；篩選後沒有東西的分頁停用。各分頁依所需勳章總數由少到多排。
- 一列：圖、名稱（數量大於 1 加「×N」）、右側勳章圖與需要數（不足的數字紅）、能力標籤、條件標籤。勳章不夠或已有傭兵的列**不變淡**，只有數字變紅；能力條件不足的那一項變紅、圖示底變紅。
- 點一項：莉瑟與對話框回到前層、後面壓暗，選項上面是確認卡（圖、名稱、分類、每種勳章「持有 / 需要」、能力與跟身上同部位的差、條件、孔與精鍊上限或效果或傭兵條件），選項「兌換」「取消」。
- 勳章不夠、已有傭兵：同一張卡，沒有選項，莉瑟說原因，點哪裡都回清單；已有傭兵比勳章不夠先說。
- 兌換結果由莉瑟說。換到道具（消耗品、鑰匙、材料）可以「再換一次」，卡片顯示這次累計換到幾個；換到裝備與失敗沒有選項，點了回清單；簽下傭兵有「去派遣」「繼續兌換」。**失敗後回清單**（現行是羊皮紙留著）。
- 「去派遣」直接開同伴頁的傭兵所、契約開著。
- 讀取失敗由莉瑟說，選項「再試一次」與「回公會前」（從鐵舖來是「回鐵舖」），不再用共用的讀取失敗彈窗。
- 從鐵舖來：跳過招呼，直接是那一項所在分頁的清單加上那一項的確認；返回一律寫「鐵舖」。
- 負的能力（三件詛咒裝備的護甲）寫成負數並用紅色，不會出現「+-250」。
- 背景換成正方形母檔的公會大廳，對話開著時背景與清單照共用規則失焦。

**拿掉**

- 櫃檯與勳章盒、陳列板與吊牌、分區銅牌、羊皮紙與印章、「僱用中」字條、羊皮紙裡莉瑟的小頭像台詞。
- 從陳列板回櫃檯的兩句台詞（慢慢挑、道謝）與讀取中的台詞。
- 傭兵獎品的紅羽頭盔圖（改成等級字母）。
- 勳章所的共用讀取失敗彈窗。

**保留的現有行為**

- 從公會前的「勳章所」招牌以圓形展開進入、反向收回；勳章所不送冒險請求；離開時把最新的角色交給外層。
- 送出時用共用的動作等待（超過 0.45 秒才出現等待的點）；成功後整頁用回傳的清單重算並重讀角色；失敗後重讀勳章所資料。
- 失敗原因照伺服器給的順序取第一個；`BAG_FULL` 第一行寫該分類的名稱。
- 獎品圖用內容圖，沒有或載入失敗用該分類的佔位圖；勳章用內容圖。
- 兌換的規則與 API 不變，不推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的任何條文。

**共用元件**

- 清單列右側可以放一到五種勳章與數量，放不下時換到名稱下一行。
- 對話層的立繪（圖片網址那種）高度可以指定，莉瑟用 720。

**同伴頁**

- 同伴頁可以直接從傭兵所、契約開著的狀態打開（給勳章所的「去派遣」用）。

## Non-Goals (optional)

- 不動後端與 API：`GET /api/honour`、`POST /api/honour/exchange` 不變；`docs/spectra/specs/honour/` 不改。
- 不改傭兵兌換分在傭兵所與勳章所兩處的機制（使用者：「暫時先這樣」「這個就先不急了」）。
- 不產新圖：莉瑟沿用 `frontend/src/assets/title/clerk.webp`，背景用設計已出的正方形母檔。140 種獎品道具裡 139 種還沒有內容圖，照舊顯示分類佔位圖。
- 不做同伴頁的新畫面；「去派遣」過去的是現行的同伴頁。
- 飾品、魔石、精鍊石、勳章類的獎品目前內容裡沒有，不另開分頁（出現時歸在「道具」）。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `honour-screen`: 整頁換成對話式的新畫面；櫃檯、陳列板、羊皮紙、兌換、莉瑟的回饋、版面、讀取的條文換成招呼、兌換清單、勳章篩選、兌換確認、兌換結果、讀取的條文；進出、獎品圖、從鐵舖來的條文改寫。
- `ui-kit`: 清單列右側的勳章花費、對話層立繪的高度。
- `action-feedback`: 勳章所的讀取失敗不再用共用彈窗；彈窗用紙的條文拿掉勳章所的兌換單。
- `companions-screen`: 可以直接開在傭兵所、契約開著。

## Impact

- Affected specs: `honour-screen`、`ui-kit`、`action-feedback`、`companions-screen`
- Affected code:
  - New: `frontend/src/game/honourTalk.ts`（與測試）、`frontend/src/ui/honour/` 下新畫面的元件、`frontend/src/assets/honour/hall.webp`
  - Modified: `frontend/src/ui/honour/HonourScreen.tsx`、`frontend/src/ui/honour/HonourScreen.test.tsx`、`frontend/src/ui/honour/RewardPicture.tsx`、`frontend/src/ui/honour/testing.ts`、`frontend/src/game/honour.ts`、`frontend/src/game/honour.test.ts`、`frontend/src/ui/kit/ListRow.tsx`、`frontend/src/ui/kit/TalkLayer.tsx`（與各自的測試、stories）、`frontend/src/ui/companions/CompanionsScreen.tsx`、`frontend/src/ui/companions/HallPage.tsx`、`frontend/src/ui/GameScreen.tsx`、`frontend/src/ui/stage/screenImages.ts`、`frontend/src/motion/timings.ts`、`docs/art/README.md`
  - Removed: `frontend/src/ui/honour/HonourRack.tsx`、`frontend/src/ui/honour/HonourSheet.tsx`、`frontend/src/ui/honour/HonourScreen.css`、`frontend/src/assets/honour/` 下只給舊畫面用的圖（刪之前查有沒有別頁用）
