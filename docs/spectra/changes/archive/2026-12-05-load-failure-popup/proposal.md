## Why

讀取失敗現在散在 9 個畫面、13 處，每處各有自己的版面：有的由 NPC 用台詞說再加一顆「再試一次」，有的在頁面上放一行「○○的資料讀不到。」。每做一頁就要多畫、多寫一種失敗版面。使用者 2026-12-05：「讀取失敗好像不用每個頁面都有一個獨立的樣式，也可以跳個跳窗說讀取失敗，之類的就好了」，並同意以下做法。

## What Changes

- 新增全遊戲共用的讀取失敗彈窗：一句「讀取失敗」，沿用失敗彈窗的樣式，兩顆鈕。
  - 整頁讀取失敗（旅館、同伴入口、勳章所、任務板、角色、背包、商店街、鐵舖）：「再試一次」「回城鎮」。
  - 頁面裡的局部讀取失敗（獸欄、傭兵所、商店的商品頁、派遣地點清單、冒險地圖）：「再試一次」「關閉」，關閉回上一層。
  - 彈窗不能點外面關掉，一定要選一顆。
- 彈窗後面是該處「讀取中」的樣子；各頁自己的讀取失敗版面（文字行、紅色「再試一次」印章）全部移除。
- **BREAKING**（畫面行為）：NPC 的讀取失敗台詞全部拿掉——瑪莎「哎呀，今天的房帳一時找不到……」、米菈「咦，獸欄的名簿一下子找不到了……」、巴頓「嘖，名冊一時翻不到……」「嘖，冒險地的清單一時翻不到……」、莉瑟「哎呀，帳冊一時翻不到了……」「哎呀，委託單一時找不到了……」、鐵匠「嘖，帳簿一時找不到……」。動作失敗時 NPC 說的台詞不動。這調整了裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）與各頁變更裡「錯誤由 NPC 說」的做法：之後只適用於動作的結果，讀取失敗一律用彈窗。
- 同伴入口讀取失敗時原本門還能進；改成跟其他整頁一樣跳彈窗。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `action-feedback`: 新增「Shared load failure popup」；「Loading and failures are announced」改成讀取失敗由彈窗宣告
- `inn-screen`: 「Inn load failure」改用共用彈窗；「Innkeeper lines」拿掉讀取失敗那一句
- `companions-screen`: 「Companions load failure」「Deploy place list load failure」改用共用彈窗
- `honour-screen`: 「Honour loading and load failure」改用共用彈窗；「Lise speaks feedback and errors」拿掉讀取失敗那一句
- `missions-screen`: 「Loading, load failure and empty boards」改用共用彈窗
- `character-screen`: 「Loading and load failure」改用共用彈窗
- `bag-screen`: 「Loading the bag screen」改用共用彈窗
- `shop-screen`: 「Loading the shop screen」改用共用彈窗
- `forge-screen`: 「Loading the forge screen」改用共用彈窗
- `adventure-screen`: 「Map and moving」的地圖讀取失敗改用共用彈窗

## Impact

- frontend：`frontend/src/ui/feedback/`（新的讀取失敗彈窗元件與樣式）、`frontend/src/ui/inn/`、`frontend/src/ui/companions/`、`frontend/src/ui/honour/`、`frontend/src/ui/missions/`、`frontend/src/ui/character/`、`frontend/src/ui/bag/`、`frontend/src/ui/shop/`、`frontend/src/ui/forge/`、`frontend/src/ui/adventure/AdventureMap.tsx` 與各自的測試；`frontend/src/game/` 裡各頁的台詞表（拿掉讀取失敗的句子）
- 不碰 backend、admin、content、db
- 依賴：樣式數值等 EBO-design 的讀取失敗彈窗稿；`battle-pacing` 封存之後才實作
