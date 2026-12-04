## Summary

把新設計各畫面的「等待、失敗、讀取、返回鈕與停用」做法統一：四個較早做好的內頁改用共用等待墨點；失敗文字、錢不夠時重讀、讀取失敗的說法、重試鈕、返回鈕、讀屏標示照 2026-12-04 盤點的決定統一；修掉違反規格與專案規則的地方。

## Motivation

使用者 2026-12-04 要求盤點各畫面是否一致。逐頁比對後發現：共用等待墨點只有角色、背包、商店、鐵舖有；背包與商店斷線時沒照共用失敗彈窗規格顯示「連線失敗」、多個原因被串在一起；錢不夠時只有旅館與同伴會重讀金錢；讀取失敗的句子、重試鈕、返回鈕停用、讀屏標示各頁寫法不同；還有 10 條按下效果沒排除停用。使用者逐項決定（第 4 項失敗管道維持 NPC 說，其餘照建議），這份變更照決定一次統一。

## Proposed Solution

1. **等待墨點**：旅館「入住」、同伴所有送出動作、勳章所「兌換」、任務板「接取／放棄／交付／完成」改經 `useActionFeedback().run`，畫面放 `ActionWait`；結果與 NPC 台詞在墨點收掉後才出現；勳章所與任務板印章的「壓下＋閃爍」等待樣式刪除。
2. **失敗文字照規格**（盤點第 1 項）：背包、商店、鐵舖的失敗彈窗，斷線或沒有認得的原因顯示「連線失敗」，有認得的原因只顯示第一個認得的，不再用「、」串接。
3. **錢不夠時重讀角色**（第 5 項）：任何動作被 `NOT_ENOUGH_MONEY` 拒絕時都在背景重讀角色，畫面上的金錢換成最新；補上商店購買、鐵舖合成、角色頁學技能。
4. **讀取失敗的說法**（第 6 項）：米菈在獸欄頁讀取失敗改說與入口相同的「咦，獸欄的名簿一下子找不到了……」；商店列表讀取失敗改成「商店街的資料讀不到。」。
5. **重試鈕共用**（第 7 項）：任務板讀取失敗的「再試一次」改用共用 `Seal` 元件。
6. **派駐清單讀取失敗**（第 8 項）：巴頓說專用台詞「嘖，冒險地的清單一時翻不到……」，派駐羊皮紙裡出現「再試一次」重讀清單。
7. **鐵舖讀取失敗**（第 9 項）：帳簿闔著時鐵匠改說「嘖，帳簿一時找不到……」，不用翻開帳簿才看得出失敗。
8. **書開著時的返回鈕**（第 10 項）：商店菜單、鐵舖帳簿打開時（含翻開與闔上的動畫），返回鈕停用並看得出來（半透明）。
9. **返回鈕共用**（第 11 項）：返回鈕停用的樣子收進共用 `.inn__back`（勳章所、任務板的重複規則刪除）；旅館返回鈕改用共用 `BackButton`。
10. **讀屏標示**（第 12 項）：讀取失敗的文字與 NPC 的失敗台詞一律以 `role="alert"` 宣告；各畫面讀取中時有一個名稱為「讀取中」的 `role="status"`。
11. **彈窗按鈕與停用樣子**（第 13、14 項，EBO-design 2026-12-04 訂的按鈕規則，已寫進 `.claude/skills/ebo-design-rules`）：紅底只給會改變遊戲狀態的按鈕，確定、取消、關閉一律淺色（`--paper` 底、`--ink` 字、`--umber` 細框）；共用失敗彈窗、學會技能、轉職、鐵舖單鈕結果彈窗的「確定」從紅底改淺色。停用一律 opacity 0.45，有顏色的（紅印章、紅底鈕、彩色格子）再加 grayscale(0.85)，其他不加；不再用換顏色表示停用（職業詳情「轉職」、鐵舖同類／異類）；停用原因小字不跟著變淡。
12. **專案規則與小毛病**（第 2、3 項）：10 條 `:active` 改成 `:not(:disabled):active`；旅館重試印章靜止角度改成 −4°（與按下一致、與其他頁相同）；職業列表 hover 排除停用。

## Non-Goals

- 失敗管道：旅館、同伴、勳章所、任務板維持由 NPC 說，不改用失敗彈窗（盤點第 4 項）。NPC 位置不明顯、角色頁布局不清楚、旅館失敗句不偏紅、勳章所櫃檯失敗泡泡沒樣式，記在 `.spectra/todos.json` 的「調整頁面布局讓資訊更清楚」，之後先改設計稿再做。
- CharacterFit、ForgeFit 板子上單鈕彈窗的「確定」仍是紅底：板子要不要更新由 EBO-design 另行處理，程式照新規則。
- 背包排序鈕在沒有東西可排序時維持藏起來（符合「沒有這個功能就藏起來」）。
- 標題登入／註冊、建角「出發」的等待；冒險頁（舊畫面）。
- 打開畫面時的佔位樣子、各頁返回鈕的顏色與層級、城鎮加成讀不到時整列隱藏。
- 商店與鐵舖重複的印章樣式合併。
- 後端、API、資料表都不改。

## Alternatives Considered

- 保留印章閃爍、外面再加共用墨點：兩種等待疊在一起，不採用。
- 讀取失敗全部改成頁面文字或全部改成 NPC 說：會改到各頁設計，使用者決定維持兩種說法、只統一細節。
- 書開著時按返回鈕先闔書再離開：多一段動畫流程，使用者選停用並看得出來。

## Impact

- Affected specs: action-feedback（錢不夠重讀角色、讀取與失敗的讀屏宣告、彈窗按鈕顏色、停用樣子）、inn-screen、companions-screen、honour-screen、missions-screen（共用等待；勳章所與任務板拿掉印章閃爍）、companions-screen（獸欄讀取失敗台詞、派駐清單讀取失敗）、shop-screen（列表讀取失敗文字、菜單打開時的返回鈕）、forge-screen（讀取失敗時鐵匠台詞、帳簿打開時的返回鈕）
- Affected code:
  - Modified:
    - frontend/src/game/inventory.ts
    - frontend/src/game/shop.ts
    - frontend/src/game/forgeResults.ts（失敗文字）
    - frontend/src/game/companions.ts
    - frontend/src/game/forgeScreen.ts（台詞）
    - frontend/src/ui/inn/InnScreen.tsx
    - frontend/src/ui/inn/InnScreen.css
    - frontend/src/ui/companions/useKeeperPage.ts
    - frontend/src/ui/companions/StablePage.tsx
    - frontend/src/ui/companions/HallPage.tsx
    - frontend/src/ui/companions/CompanionsScreen.tsx
    - frontend/src/ui/companions/CompanionsScreen.css
    - frontend/src/ui/companions/KeeperSay.tsx
    - frontend/src/ui/honour/HonourScreen.tsx
    - frontend/src/ui/honour/HonourSheet.tsx
    - frontend/src/ui/honour/HonourScreen.css
    - frontend/src/ui/missions/MissionsScreen.tsx
    - frontend/src/ui/missions/MissionSheet.tsx
    - frontend/src/ui/missions/MissionBoard.tsx
    - frontend/src/ui/missions/MissionsScreen.css
    - frontend/src/ui/character/CharacterScreen.tsx
    - frontend/src/ui/character/CharacterScreen.css
    - frontend/src/ui/character/JobPages.css
    - frontend/src/ui/character/JobDetail.tsx
    - frontend/src/ui/bag/BagScreen.tsx
    - frontend/src/ui/bag/BagScreen.css
    - frontend/src/ui/shop/ShopScreen.tsx
    - frontend/src/ui/shop/ShopInterior.tsx
    - frontend/src/ui/shop/ShopInterior.css
    - frontend/src/ui/shop/MenuPage.tsx
    - frontend/src/ui/forge/ForgeScreen.tsx
    - frontend/src/ui/forge/MergeCard.tsx
    - frontend/src/ui/forge/ForgePage.css
    - frontend/src/ui/feedback/Popup.css
    - frontend/src/ui/title/Seal.css（只確認，不一定改）
    - frontend/src/ui/create/CreateScreen.css
    - 以上各畫面的 *.test.tsx 與 game/*.test.ts
  - New:
    - frontend/src/ui/feedback/LoadingStatus.tsx（讀取中的隱藏 `role="status"`）
  - Removed: 無
