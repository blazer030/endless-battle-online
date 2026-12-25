---
name: ebo-ux-audit
description: Use when checking how usable the running EBO game screens are — walking the real pages against the 23-item usability checklist, re-checking a page after a UI fix, measuring tap sizes or how long a press takes, counting taps to reach a feature, or when screenshots of the game are needed while the in-app browser pane is hidden or the chrome-devtools browser is taken
---

# EBO 畫面盤點

用無頭 Edge 實際操作遊戲，對照 `ebo-design-rules` 的「好不好用：23 項檢查表」，交出問題清單。不改任何產品程式。

## 為什麼用無頭瀏覽器

- 內建瀏覽器窗格沒顯示時（使用者遠端、session 沒開在視窗），動畫與 CSS 過場不會前進，截圖是舊的。
- chrome-devtools 的瀏覽器常被別的 session 佔用，不要去動。

## 準備

1. 啟動 API 與前端：`.claude/launch.json` 的 `api`（5062）與 `web`（5175），用 preview_start，不用 Bash。
2. 在 scratchpad 開一個工作目錄（下面寫成 `$W`），背景啟動無頭 Edge，記下 task id，結束時用它停：

   ```bash
   "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" --headless=new --user-data-dir="$W/edge-profile" --remote-debugging-port=9333 --window-size=390,780 --no-first-run --disable-extensions about:blank
   ```

3. 測試帳號：在遊戲的註冊畫面新建，不用使用者的帳號。帳密由腳本產生並存在 `$W/account.json`（repo 之外），只透過 `fill` 指令填入；不要 cat、不要印出、不寫進回覆。

## 操作

```bash
UX_AUDIT_ACCOUNT="$W/account.json" node .claude/skills/ebo-ux-audit/scripts/cdp.mjs goto http://localhost:5175 wait 4500 tap 背包 wait 1800 shot "$W/shots/30-bag.jpg" list
```

一次呼叫可以串多個指令，照順序執行：

| 指令 | 作用 |
|---|---|
| `goto <url>` | 開網址 |
| `wait <ms>` | 等 |
| `shot <路徑>` | 截圖（之後用 Read 看） |
| `tap <文字>` | 依 aria-label 或文字找可見元素，點中心；被蓋住或找不到會印「TAP 失敗」 |
| `tapsel <選擇器>`、`xy <x> <y>` | 用選擇器或座標點 |
| `wheel <x> <y> <dy>` | 捲動那個位置所在的捲動容器 |
| `type <文字>` | 在焦點欄位輸入 |
| `fill <第幾個 input> user\|pass` | 從測試帳號檔填帳號或密碼；檔案不存在會先產生 |
| `list` | 可見按鈕的名稱、位置、尺寸、是否停用（量點擊範圍用） |
| `text` | 畫面文字前 2500 字 |
| `eval <js>` | 執行 JS 並印出結果（量時間、查樣式） |

環境變數：`VIEW=390x624` 換高度（預設 390×780）、`CDP_PORT`、`DEBUG=1` 印出 tap 點到哪。

## 會踩到的事

- 重新載入會回到城鎮城門口，進場淡入約 4.5 秒內點不到按鈕：`goto` 後接 `wait 4500`。這段時間的「TAP 失敗」不是問題。
- 捲動只用 `wheel`。`scrollIntoView` 會把舞台橫向捲走；CDP 的滑鼠滾輪事件在無頭模式會卡住。
- 填表單用 `fill` 或先用 `eval` 對欄位 `focus()`；點擊聚焦後直接 `type` 可能沒進去。
- 其他 session 改前端檔案時 Vite 會整頁重載，畫面回到城鎮。
- 量反應時間不要用「等下一格畫面」（requestAnimationFrame）：無頭或背景的瀏覽器可能每秒只更新一格，會量成約 1 秒。改量 DOM 實際改變的時間（`eval` 裡用 MutationObserver 或輪詢文字）與 Network 的請求耗時，並寫明是本機數字。
- 每一步操作後截圖看一眼再往下走；過場類要看到實際出現的元素，只看文字會漏。

## 走哪些地方

標題與註冊、建角（出身、職業）、城鎮三段（城門口、市集、公會前）、角色（能力、技能、轉職清單、職業詳情）、背包（詳情、賣出、補給）、商店（清單、詳情、購買）、冒險（技能格、設定、地圖、地點面板、戰鬥與紀錄）、鐵舖（合成、精鍊、鑲嵌）、旅館（客房、自動住宿）、同伴（獸欄、傭兵所）、任務板、勳章所、神殿。重點頁再用 `VIEW=390x624` 看一次。

每頁至少做一次該頁的主要動作（買、賣、學、裝、調數值），數點了幾下、量等了多久。

## 交出什麼

一份問題清單，每個問題一列：頁面、現象（附量到的數字）、違反檢查表哪一項、嚴重程度（每次玩都會碰到／偶爾／輕微）。另外列「做得好的」與「這次沒看到的」。分清楚實際量到的和推測的。清單交給使用者挑要修哪些，不自己決定。

## 收尾

用 task id 停掉無頭 Edge，用 preview_stop 停掉自己啟動的伺服器。不用 pkill。
