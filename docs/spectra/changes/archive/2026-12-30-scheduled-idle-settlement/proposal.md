## Why

2026-12-30 使用者在測試站（NAS）進冒險頁時，`POST /api/adventure/offline` 每次都在 8 秒被前端放棄，而且重試也不會好。查到的原因：

- 離線結算一次補算最多 24 小時的戰鬥，是純運算；NAS 上算完要超過 8 秒（實際秒數沒量到；本機四個測試帳號補算 25 小時約 0.4 秒，已量）。
- 前端放棄時請求被取消，算完的結果在寫入時被丟掉，下次又從頭算，所以永遠卡住（從程式推論：`AdventureService` 的寫入用請求的取消權杖；沒在 NAS 上驗證）。
- 模擬中途不檢查取消，重試會在伺服器上疊出多份同時在算的模擬（使用者貼的 NAS 圖：api 容器 CPU 尖峰約 125% 後降回 0）。

使用者決定改成伺服器定期結算，並限制一次最多推進多少時間，讓回來時幾乎不用等、漏算時也只是多補幾次。

## What Changes

- **伺服器定期結算**：背景排程每 5 分鐘替每個已經開始冒險的角色結算沒在看的時間（不開遭遇）。
- **一次結算最多推進 4 小時**：所有結算路徑都一樣。還有剩時先把這一段存起來，下一次再補。進冒險頁的請求一次補一段，回應告訴前端還沒補完，前端接著再打，畫面顯示結算中；其他先結算的動作（移動、用道具、換技能、轉生、推進）在伺服器內一段一段補到當下。
- **進遊戲就結算**：打開遊戲或登入後，在「歡迎回來」前的讀取中把離線的部分分段補完（新端點 `POST /api/adventure/catch-up`，不會替還沒出發過的角色開始冒險）；離開期間的報告一進城鎮就由主角回報，不用等到進冒險頁。頁面隱藏 600 秒以上再回來時，回到歡迎回來重新走一次。
- **所有遊戲 API 請求都更新最後操作時間**：有上線就算在線，不必進冒險頁。
- **24 小時上限改成從玩家最後一次操作算起**：玩家離開滿 24 小時後不再替這個角色結算，之後到回來之間的時間捨棄。對玩家來說仍是最多拿 24 小時的量；差別是保留的是「離開後的前 24 小時」而不是「回來前的最後 24 小時」。
- **離開期間報告跨多次結算累計**：排程與分段結算掉的收穫先記在伺服器，玩家下一次收到離開期間報告時一起給，給完清掉。`awaySeconds` 改成從這份累計開始的時刻算起。
- **缺陷修正**：請求被取消時，已經算完的那一段照樣存檔。
- **同一個角色同時只有一份結算**：後到的請求等前面算完再接著補；排程遇到正在結算的角色就跳過這一輪。
- **寵物飢餓只在玩家的請求結算**：排程不擲飢餓，否則離開期間每 15 分鐘就會扣一次飽腹（現況是不論離開多久只扣一次）。
- **每次結算記一行紀錄**：角色編號、來源（排程或玩家請求）、模擬了幾秒、花了幾毫秒、是否還有剩，正式環境看得到。

不推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的條文；24 小時上限的算法是 adventure-catch-up 規格的條文，在這次的規格差異裡修改。

## Non-Goals (optional)

- 不加快戰鬥模擬本身，也不依離開時間改用粗略計算。
- 不處理多台 API 同時執行的排程協調（目前只有一台；兩台同時寫同一個角色時仍由現有的角色版本檢查擋下）。
- 不處理玩家很多時的排程負載；這次的假設是個位數角色（使用者：「現在其實也就我一個人，頂多多1、2個測試帳號」）。
- 不部署 NAS；做完由使用者自己部署才生效。
- 不拿掉移動、用道具、換技能、改設定、轉生前的先結算：使用者 2026-12-30 決定要拿掉，但牽連約二十條規格與冒險頁的移動流程，拆成下一個變更；這次這些動作照舊先結算到當下。

## Capabilities

### New Capabilities

- `scheduled-settlement`: 伺服器定期替角色結算沒在看的時間——哪些角色、多久一次、遇到正在結算的角色怎麼辦、失敗時怎麼辦、每次結算記什麼紀錄。

### Modified Capabilities

- `adventure-catch-up`: 24 小時上限改從最後一次玩家操作算起；一次結算最多 4 小時與分段；離開期間報告跨多次結算累計、`offline` 多出是否補完的欄位；取消的請求仍存檔；同一角色同時只有一份結算。
- `adventure-screen`: 進冒險頁時離線結算還沒補完就接著再打，期間維持讀取中的畫面並顯示結算中的文字；頁面隱藏 600 秒以上再回來時不自己結算，改回到歡迎回來。
- `title-and-character-creation`: 讀取角色後先補完離線結算才顯示歡迎回來；長時間隱藏後回到歡迎回來；開啟流程的請求失敗先重送，最多 3 次。
- `level-up-popup`: 升級回報涵蓋交付的待交付報告；轉職後只報後面職業的熟練度；`catch-up` 也帶升級回報。
- `town-screen`: 歡迎回來後進城鎮時回報離開期間。
- `region-liberation`: 久留的情境改成結算離開後的前 86400 秒。
- `inn`: 入住時刪舊住宿的門檻改成不刪還沒結算到的住宿。
- `pets`: 攜帶中的寵物的飢餓只在玩家的請求結算，排程不結算。

## Impact

- Domain：`backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs`（一次結算上限的常數）、`backend/EndlessBattle.Domain/Characters/Character.cs`（最後一次玩家操作的時間）、`backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs`（傭兵時間軸跟著分段）。
- Application：`backend/EndlessBattle.Application/Adventure/AdventureService.cs`、`backend/EndlessBattle.Application/Adventure/OfflineReport.cs`，以及新的排程用例、結算閘門與結算紀錄的介面。
- Infrastructure：角色與累計報告的 Repository、結算閘門的實作；`Persistence` 的產生檔由 `scripts/scaffold-db.sh` 重新產生。
- Api：`backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs`、背景排程服務、`backend/EndlessBattle.Api/appsettings.json`（排程間隔與開關）、`backend/openapi/EndlessBattle.Api.json`（產生）。
- db：`backend/db/ddl/V000000047__add_character_last_seen_at.sql`、`backend/db/ddl/V000000048__create_character_away_reports_table.sql`。
- Tests：`backend/EndlessBattle.Tests`。
- frontend：`frontend/src/api/schema.ts`（產生）、`frontend/src/api/client.ts` 與離線回應的轉換、`frontend/src/game` 的離線報告模型、`frontend/src/ui/adventure` 進場流程、標題頁的讀取流程與城鎮頁的離開期間回報、App 層的長時間隱藏偵測、`frontend/src/motion/timings.ts`。
