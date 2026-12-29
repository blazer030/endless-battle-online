## Why

標題頁與建立角色還是舊的樣式（桌上兩張登記證、蓋印章、自己點欄位填、書頁式的職業介紹）。使用者 2026-12-26 與 12-27 把新設計定案（設計稿 `CreateTalk`、`TitleTalk`）：標題先「Touch to Start」再出毛玻璃登入面板，建立角色改成莉瑟一題一題問、登記證在旁邊同步顯示。城鎮與各內頁、冒險頁都已換成新樣式，這是玩家最先看到的兩頁，要跟上。

## What Changes

- **標題頁**：桌子、兩張登記證、印章、字條都拿掉。先是招牌與「Touch to Start」，點了才出登入面板；註冊是同一塊面板多一欄「確認密碼」，用面板下方的「我要註冊」「返回登入」切換，兩邊各自保留填過的內容。**BREAKING**
- **註冊成功**：不再蓋蠟封停 0.9 秒，直接讀角色。
- **讀角色與歡迎回來**：讀取失敗改成沒有名牌的對話框加「重試」；「歡迎回來」沿用標題當下的背景，可以點一下提早進城。
- **登入過的人打開遊戲**：照現行直接讀角色、接「歡迎回來」，不用點「Touch to Start」（使用者 2026-12-29 決定）。
- **建立角色**：公會大廳、莉瑟站左邊，右上角是登記證。莉瑟依序問名字、性別、出身、職業；填過的列可以點回去改。**BREAKING**（原本是任意順序自己點欄位填）
- **職業介紹**：從書頁與書籤改成四個分頁的面板，多了「起始能力」；沒有前置的技能不再寫「入門」。
- **確認與出發**：選完職業後莉瑟退場，換成自己的角色站出來、背景換成該職業的場景，登記證多出六個數值；按「出發」後暖光過場、角色走到城外中間、莉瑟說「路上小心」，點一下進城（取代「踏上旅途」）。
- **共用元件**：對話框可以不放名牌、上方可以放名字輸入區。

## Non-Goals (optional)

- 不改遊戲規則：帳號、登入、建立角色的規則與 API（`accounts`、`character-creation-rules`）都不動。後端只在 `GET /api/public/jobs` 的技能多回一個 `slotType`。
- 不產新圖、不匯入素材：稿上用到的都已在 repo 或內容圖裡。
- 標題頁不放「遊戲資訊」入口（使用者：「先不要放在那邊」）。
- 不改城鎮頁本身；只定義進城的過場。
- 不做配點與屬性（遊戲已拿掉）。
- 登出的位置不動（仍在角色頁）。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `title-and-character-creation`：登入與註冊的畫面、讀角色與歡迎回來、建立角色的問答流程、職業介紹、確認與出發、離開、返回鍵。
- `ui-kit`：對話框不放名牌、對話框上方的輸入區。
- `device-back-key`：標題與建立角色的返回鍵改成新畫面的層（註冊回登入、職業介紹面板）。
- `action-feedback`：標題頁的三個點改用同一個等待時間常數。
- `public-game-data`：`GET /api/public/jobs` 的每個技能多回 `slotType`，職業介紹才標得出主動／被動。

## Impact

- Affected specs: title-and-character-creation、ui-kit、public-game-data、device-back-key、action-feedback
- Affected code:
  - frontend/src/ui/title（TitleScreen、TitleBackdrop、Passage、Seal 與樣式）
  - frontend/src/ui/create（CreateScreen、JobBook、flavor.ts、art.ts 與樣式）
  - frontend/src/ui/temple（JobDetailPanel、JobSkills 抽出共用的職業介紹版面）
  - frontend/src/ui/kit（DialogueBox、TalkLayer）
  - frontend/src/game（creationDraft、jobBook 與新的標題／建角純資料）
  - frontend/src/ui/App.tsx（開啟流程與過場）
  - frontend/src/motion/timings.ts
  - frontend/src/assets/title（用不到的舊圖刪除）
  - backend/EndlessBattle.Api 的公開職業 endpoint 與回應型別、backend/openapi、frontend/src/api/schema.ts（重新產生）
