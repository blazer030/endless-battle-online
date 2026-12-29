## Why

任務板是最後一個還在用舊介面的遊戲內頁（標題、城鎮、旅館、商店、鐵舖、勳章所、神殿、角色、背包、冒險、同伴都已換成新介面）。使用者 2026-12-26 對 MissionTalk 板子說「可以，定案」，2026-12-29 說「安排最後的畫面更新」，並對主 session 列的七件事回「照建議」。現行的軟木佈告欄、告示紙、手邊單子與羊皮紙單據是舊介面的做法；新畫面改成莉瑟招呼後是一張委託清單（手邊的固定在上、下面分每日與一般），詳情是一整頁，接取、放棄、交付都由莉瑟在前層回話。

## What Changes

**整頁重做**

- 進任務板先是莉瑟的招呼（立繪＋對話框，沒有選項、沒有清單）；點對話框或背景才換成清單。每次從城鎮進來說一次。招呼依狀況三種：有可回報的、沒有可接的、一般。
- **沒有可接的委託時的招呼改成「佈告欄現在是空的呢……／有新的委託會貼在這裡喔。」**（正式內容目前 0 個任務，玩家實際會看到這一句；稿子原本的「晚點再來看看吧」會讓人以為等一下就有）。
- 清單：黑色半透明面板，由上到下是「進行中 N / 上限」與「已完成 N」小按鈕、手邊的小卡（一格一張，空格是空框）、分頁「每日」「一般」（各寫可接的數量，每日頁右邊寫「N 小時後重置」）、委託清單。只有委託清單捲動。
- 手邊小卡：圖、名稱、第一個還沒達成的目標與進度、總進度條；每日委託有「每日」小標籤；全部達成整張變綠並寫「可交付」（有交付物或寵物）或「達成」。
- 清單的一列：目標的圖、名稱、Lv、第一個目標（多的寫「＋N 項」）、報酬標籤。今天完成的每日委託留在原位變淡並標「完成」。
- 詳情頁：標題區（圖、名稱、Lv、委託者、每日標籤與「N 小時後重置」、接取條件的外框標籤）、委託內容、目標、報酬；底列依狀態是「手邊 N / 上限」＋「接取」，或「放棄」＋「交付／完成」；完成的詳情沒有底列。
- 目標下面列去哪裡拿：擊敗目標寫「出沒 [地點]」；交付道具照鐵舖材料的來源列（掉落地點、商店、勳章所、合成、寶盒）；交付寵物寫「寵物蛋 [地點]」。來源都可以按：地點開那個地點的地圖，商店與勳章所直接開那一項的確認，合成開鐵舖的那張配方頁；返回鈕寫「任務板」，回來是同一張委託的詳情。
- 接取、放棄、交付／完成由莉瑟回話；放棄先問一次，要交出寵物的交付也先問一次。**說完回清單**（現行是單子留在畫面上）。失敗時說完留在詳情頁。
- 完成的回話帶一張卡片：委託者的話與報酬；技能獎勵已經學會時那一列寫淡色「已經學會」；有升級時莉瑟說完再出現現有的升級彈窗。
- **獸欄已滿**（`PETS_FULL`）改成莉瑟的對話選項「去獸欄」「先不要」；從獸欄回來直接到清單、不再招呼；同伴頁那邊的返回鈕從「任務」改成「任務板」。
- **讀取失敗由莉瑟說**，選項「再試一次」「回公會前」，不再用共用的讀取失敗彈窗。
- 「已完成」清單是自己的一頁，點一列看完成的詳情。
- 背景換成佈告欄牆的正方形母檔；對話開著時背景與面板照共用規則失焦。

**拿掉**

- 軟木佈告欄、兩張告示紙與**左右滑動換頁**（只按分頁）、圖釘、單子上的種類與委託者、完成的一疊、櫃檯上的手邊單子與印章、羊皮紙單據、莉瑟的小頭像單行台詞、手邊的每日紅點（改成「每日」標籤）。
- 任務板的共用讀取失敗彈窗。

**後端**

- 任務板資料多帶兩項，其餘不變：每個交付道具的取得方式（跟鐵舖材料同一種資料）、交付寵物的寵物蛋地點（哪些地點的蛋孵得出牠）。任務的規則、接取／放棄／完成三支 API 的行為都不變，不推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的任何條文。

**保留的現有行為**

- 從公會前的「任務板」名牌以圓形展開進入、反向收回；任務板不送冒險請求；離開時把最新的角色交給外層。
- 送出時用共用的動作等待；成功後整頁用回傳的任務板重算，完成後把角色交給外層。
- 開啟時停在哪一頁（每日有單子停每日，否則一般）、每日未開放時寫「Lv N 開放」、進度條的算法、失敗原因取第一個、`BAG_FULL` 帶分類名稱。
- 目標與報酬的圖用內容圖，沒有或載入失敗用該類佔位圖。

## Non-Goals (optional)

- 不新增任務內容：`backend/content/missions.json` 維持 0 個，改版後玩家看到的是空的清單與上面那句招呼。
- 不改任務規則（`docs/spectra/specs/missions/` 只加兩個資料欄位）、每日任務的抽選與重置。
- 不動城鎮名牌的紅點與冒險頁的任務掛牌；掛牌上的「可交」「達成」用字不改。
- 不產新圖。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `missions-screen`: 整頁換成對話式的新畫面；佈告欄、兩頁、手邊、單據、單據上的動作、莉瑟的回饋、讀取、版面的條文換成招呼、清單、手邊小卡、詳情頁、取得方式、接取放棄完成的回話、獸欄已滿、已完成、讀取的條文；進出的條文改寫。
- `missions`: 任務板資料多帶交付道具的取得方式與交付寵物的寵物蛋地點。
- `action-feedback`: 任務板的讀取失敗不再用共用彈窗；彈窗用紙的條文拿掉任務板的單子。
- `companions-screen`: 從任務板開的寵物清單，返回鈕寫「任務板」、讀取失敗的選項寫「回任務板」。
- `adventure-screen`: 任務板可以開某個地點的地圖，返回鈕寫「任務板」。
- `shop-screen`: 「從鐵舖來」的到達方式任務板也能用，返回鈕寫「任務板」。
- `honour-screen`: 同上，含讀取失敗的選項「回任務板」。
- `forge-screen`: 任務板可以直接開某張配方頁，返回鈕寫「任務板」。

## Impact

- Affected specs: `missions-screen`、`missions`、`action-feedback`、`companions-screen`、`adventure-screen`、`shop-screen`、`honour-screen`、`forge-screen`
- Affected code:
  - New: `frontend/src/game/missionTalk.ts`（與測試）、`frontend/src/ui/missions/` 下新畫面的元件、`frontend/src/assets/missions/board-wall.webp`
  - Modified: `backend/EndlessBattle.Application/Missions/`（任務板的組裝）、`backend/EndlessBattle.Api/Endpoints/Contracts.cs`、`backend/EndlessBattle.Tests/`（任務板的測試）、`backend/openapi/EndlessBattle.Api.json`、`frontend/src/api/schema.ts`（產生檔，用 pnpm generate:api）、`frontend/src/api/client.ts` 與任務的轉換、`frontend/src/game/missions.ts`、`frontend/src/game/missions.test.ts`、`frontend/src/ui/missions/MissionsScreen.tsx`、`frontend/src/ui/missions/MissionsScreen.test.tsx`、`frontend/src/ui/missions/testing.ts`、`frontend/src/ui/GameScreen.tsx`、`frontend/src/ui/GameScreen.test.tsx`、`frontend/src/ui/companions/`（返回鈕的字）、`frontend/src/ui/adventure/`（地圖的返回鈕）、`frontend/src/ui/shop/`、`frontend/src/ui/honour/`、`frontend/src/ui/forge/`（從任務板來的到達與回程）、`frontend/src/ui/kit/StatusTag.tsx`、`frontend/src/ui/stage/screenImages.ts`、`frontend/src/motion/timings.ts`、`docs/art/README.md`
  - Removed: `frontend/src/ui/missions/MissionBoard.tsx`、`frontend/src/ui/missions/MissionHand.tsx`、`frontend/src/ui/missions/MissionSheet.tsx`、`frontend/src/ui/missions/LiseSay.tsx`、`frontend/src/ui/missions/LiseSay.test.tsx`、`frontend/src/ui/missions/MissionsScreen.css`、`frontend/src/assets/missions/` 下只給舊畫面用的圖（刪之前查有沒有別頁用）
