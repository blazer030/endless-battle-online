## Context

職業圖示（內容圖類別 `job-icons`，96×96）現在出現在這些地方（主對話 2026-12-22 查前端程式得到的）：

| 位置 | 元件 | 用途 |
| --- | --- | --- |
| 角色頁登記證的職業名稱旁 | `RegistrationCard` | 名稱旁的標記 |
| 轉職頁職業詳細的名稱旁 | `JobDetail` | 名稱旁的標記 |
| 轉職成功彈窗的名稱旁 | `JobChangedPopup` | 名稱旁的標記 |
| 建角登記證的職業欄 | `CreateScreen`（`rows` 裡職業那一列的 `icon`） | 名稱旁的標記 |
| 建角介紹冊的頁首 | `JobBook`（`.job-book-head`） | 名稱旁的標記 |
| 建角介紹冊的四張書籤 | `JobBook` 的 `Bookmark`（`--mark-icon` 遮罩） | 書籤上唯一的辨識 |
| 技能分頁切換職業的圓鈕 | `SkillsPage`（`.job-switch__disc`） | 圓鈕的內容 |
| 技能分頁職業下拉清單的每一列 | `SkillsPage`（`.job-switch__job`） | 名稱旁的標記 |
| 沒有立繪時的替代顯示，共四處 | `CharacterScreen`、`JobRowButton`、`JobDetail`、`JobChangedPopup` | 圖示加 `立繪待補` |

使用者 2026-12-22 的決定（原話）：

- 「我後來想了一下，職業圖示現在會顯示在哪？是不是其實用不到」「是覺得這個好像有點多餘」
- 對「全部拿掉，圓鈕請 EBO-design 出替代稿」：「1 好了」
- 技能分頁兩種做法（A 只留文字、B 立繪大頭）：「A 不過建帳號的地方，可以換個方式，只有一個字怪怪的」
- 建角介紹冊書籤的三種做法（使用者直接對 EBO-design 說，由它轉述）：「1 橫寫職業名」

現況數字（2026-12-22 量的）：28 張立繪都在清單裡，四處「沒有立繪」的替代顯示在正式內容下不會出現；清單裡有 12 筆 `job-icons/…`；內容有 14 個職業。EBO-design 重產的 14 張圖示不匯入。

## Design Source

- **來源**：新比例成品「EBO 設計」（`https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts`）v223，板子 `CharacterFit`（角色）與 `TitleFit`（標題・建角）。EBO-design 2026-12-22 交付數值表時是 v222；v223 的數值相同，只是把稿上技能分頁職業清單的捲動還原成 sticky。B 立繪大頭與其他書籤做法都已從稿上拿掉。
- **快取**（git 忽略，在本機）：`.spectra/design-cache/remove-job-icons/CharacterFit.dc.html`、`TitleFit.dc.html`（板子原始檔，主對話通知 v223 後重新複製）與 `handoff.md`（EBO-design 的數值表原文）。
- **驗證範圍**：EBO-design 回報在板子上看過 624／700／780 三種高度（建角另含細長、扁），開關清單、選職業、換書籤、就職填進登記證都點過；沒有在遊戲裡看過。主對話沒有看稿，只讀了數值表。
- 稿與規格不一致、或照數值做出來有東西擠在一起時，停下回報，不自行決定。

技能分頁（樣式在 `frontend/src/ui/character/CharacterScreen.css`）：

| 選擇器 | 現在 | 改成 |
| --- | --- | --- |
| `.job-switch__disc`（含裡面的 `img`） | 圓鈕裡放職業圖示 | 整個拿掉（元素與樣式） |
| `.job-switch__button` 的內距 | 8px 10px | 8px 10px 8px 14px；高維持約 59 |
| 切換鈕的職業名／副標字級 | 17／11 | 不變。板子上副標顯示 10，以程式的 11 為準，不要改小 |
| `.job-switch__job` | 有圖示，內距 6px 8px | 沒有圖示，min-height 40、內距 0 10px；欄寬與間距 6 不變 |
| `.job-switch__job-text` | 直排 | flex 1、橫排、align-items center、justify-content space-between、gap 4 |
| `.job-switch__job-text b`（職業名） | letter-spacing .06em | 靠左，14px、700、letter-spacing .04em |
| `.job-switch__job-text small`（`現職`／`已學 N 招`） | align-self flex-start | 靠右，11px，垂直置中 |
| 顏色、框線、選中樣式 | — | 都不變 |

四個字的職業名（吟遊詩人、元素劍士）EBO-design 量過，名稱與右邊文字中間還有 18px。

建角介紹冊（樣式在 `frontend/src/ui/create/JobBook.css`）：

| 選擇器 | 現在 | 改成 |
| --- | --- | --- |
| `.job-book-mark::after` 與 `--mark-icon` | 用職業圖示當遮罩 | 拿掉，書籤裡改放職業名文字 |
| `.job-book-marks` | left 150、right 58 | left 150 不變、right 28 |
| `.job-book-mark` | 寬 44、高 110 | 寬 50（四張間隔 4）、高 110 不變；露出 38、選中 58 不變 |
| 書籤上的職業名 | — | 水平置中，top 14（選中 24，沿用原本 0.25 秒的過渡曲線），line-height 22，`--font-serif` 900、15px、letter-spacing .04em、text-indent .04em |
| 書籤職業名的顏色 | 圖示原本用 `--paper-light` | 稿上是 #F8EBCB：先用 `theme.css` 現有的淺紙色變數（`--paper-light` #f3e3c0 或 `--paper` #f6ebd5，取實機看起來接近稿的那個）；兩個都明顯不對才新增變數。不得寫死色碼 |
| 書籤職業名的陰影 | — | 0 1px 2px，稿上是 rgba(40,20,5,.75)：用現有的 `--shade-rgb` 三元組加 .75 透明度 |
| `aria-label`、`aria-selected`、`role="tab"` | — | 不變 |
| `.job-book-head > img` | 30×30 的圖示 | 拿掉（元素與樣式） |
| `.job-book-head` 的職業名 | 起點 20 | 加 padding-left 8，起點 28，對齊下面的「補正」「技能」 |

直接拿掉、版面不用調：`RegistrationCard`、`JobDetail` 名稱旁、`JobChangedPopup` 名稱旁、`CreateScreen` 職業欄；四處沒有立繪的替代顯示只留 `立繪待補` 文字。拿掉後若留下只為圖示存在的樣式（寬高、間距），一併刪掉。

## Goals / Non-Goals

**Goals:**

- 遊戲畫面不再顯示任何職業圖示；職業靠名稱文字與立繪辨識。
- 技能分頁切換職業、建角介紹冊書籤照定案的稿改。
- 沒有畫面用之後，`job-icons` 類別從前端、清單、匯入工具與文件移除，不留沒人用的類別。

**Non-Goals:**

- 技能分頁職業清單「打開時不黏在頁首」：維持 sticky，不在這次（使用者 2026-12-22 對 EBO-design 說：「可以先不動，之後會想再重新調整一些那邊的畫面」）。職業多時清單捲不到底是既有問題，已記在 `.spectra/todos.json`。
- 不刪 R2 上已上傳的職業圖示檔（不可變、留著不影響任何東西）。
- 不匯入 EBO-design 重產的 14 張圖示；圖檔留在設計工作區備用。
- 不動立繪、職業場景、職業背景、浮水印章四個類別，也不動技能圖示。
- 不改後端、內容檔、admin、API。
- `content-assets` 主規格的 Purpose 段落（「…job portraits, job icons, battlefields…」）不能用差異規格改，這次不處理；封存後由主對話直接修主規格那一句。

## Decisions

### 四處沒有立繪的替代顯示只留文字

沒有立繪時原本顯示「職業圖示＋`立繪待補`」。圖示拿掉後只留 `立繪待補` 文字，不改用別的圖。

- 理由：28 張立繪都齊了，正式內容下這四處不會出現；它只是新職業的圖還沒到時的過渡。
- 考慮過改放立繪的佔位圖：多一張圖沒有多帶資訊，而且稿上是「只留文字」。

### 技能分頁切換職業只留文字

**主對話的整理，依使用者的選擇**：切換鈕與清單都不放圖，清單每列一行（名稱在左、狀態在右）。

- 否決的做法：放立繪的頭（B）。各職業的髮色與臉相同，縮小後除了戴帽子、蒙面的幾乎分不出職業，等於換一個同樣多餘的東西。

### 建角介紹冊的書籤橫寫職業名

書籤上寫完整職業名（戰士、術士、盜賊、樂手），書籤加寬到 50。

- 否決的做法：只寫一個字（使用者：「只有一個字怪怪的」）、直寫職業名（沒選的書籤要多露出、高低差變小）、拿掉書籤改左右箭頭（要翻頁才看得到其他職業）。
- 書籤的文字是畫面上看得到的字；`aria-label` 維持職業名，讀屏結果不變。

### 先改畫面，最後才移除類別

每一步結束都要能 build、測試全綠，所以順序是：各畫面逐一拿掉圖示（這時 `job-icons` 類別還在，沒改到的畫面照舊）→ 全部畫面都不用之後，一次移除類別。

移除類別那一步，前端的類別清單、佔位圖、清單裡的 12 筆要在同一個 commit：`content-assets` 的「Content manifest」規定清單每一筆的類別都要是認得的類別，前端有測試在擋，只移類別不移清單會紅。

### 清單裡的 12 筆直接從檔案刪掉

**主對話的決定，可改。** 硬規則 6 說清單「只用 `tools/assets` 的 `import` 指令更新」，但匯入工具只有 `import`、`missing`、`design` 三個指令，沒有移除。這次直接從 `frontend/src/assets/content-manifest.json` 刪掉鍵以 `job-icons/` 開頭的 12 筆。

- 理由：那條規則的用意是「清單裡的每一筆都對得上 R2 上真的有的檔」，刪除不會破壞這件事；為一次性的移除加一個指令不划算。
- 做法的限制：只刪這 12 筆，其他內容與格式（鍵照字母排序、兩格縮排、結尾換行）一個字都不動；`git diff` 應該只有刪除的行。刪完用 `pnpm cli missing` 確認報告裡沒有 `job-icons`、其他類別的數字與刪之前一樣。
- 考慮過留著不刪：前端的格式檢查會把不認得的類別擋下來，留不住。
- 考慮過加 `remove` 指令：之後真的常要移除再加。

### 匯入工具不再認得 job-icons

`tools/assets` 的類別清單、規格表、合成方式、預覽框線、`missing` 的應有鍵都拿掉 `job-icons`。之後 `pnpm cli import job-icons …` 會被當成不認得的類別拒絕（既有行為），錯誤訊息列出的可用類別少一個。

### 產圖提示詞存檔留著

`docs/art/prompts/demo/JobIcons.md` 等提示詞存檔是紀錄，不刪；在 `docs/art/README.md` 寫明職業圖示 2026-12-22 起不再使用、類別已移除。`docs/art/README.md` 的類別表、「職業圖示不是設計素材…」那一段與 `CLAUDE.md` 硬規則 6 的「職業立繪與圖示」跟著改。

## Implementation Contract

**行為（玩家看得到的）：**

- 角色頁、轉職清單、職業詳細、轉職成功彈窗、技能分頁、建角登記證、建角介紹冊都沒有職業圖示；職業名稱照常顯示。
- 沒有立繪時，角色頁立繪區、轉職清單的列、職業詳細、轉職成功彈窗只顯示 `立繪待補`，那個位置沒有任何圖。
- 技能分頁：切換鈕顯示職業名、`現職`（目前職業時）與副標；清單每列是「職業名」加「`現職` 或 `已學 N 招`」。開關清單、選職業的行為不變，清單打開時仍然黏在頁首（sticky）。
- 建角介紹冊：四張書籤上寫職業名，點書籤換頁、`就職` 把職業名填進登記證，行為不變；頁首只有職業名與英文名。

**介面與資料：**

- 前端 `ContentCategories` 少 `job-icons`；`placeholders/job-icons.svg` 刪除；`content-manifest.json` 少 12 筆。
- 匯入工具的類別從 11 個變 10 個；`missing` 不帶類別時少一行。
- API、OpenAPI、`schema.ts`、內容檔、資料表都不變。

**失敗情況：** 這次沒有新的失敗情況。圖示拿掉後少了一種「圖載入失敗改用佔位圖」的情況，其他類別的佔位行為不變。

**驗收：**

- 各規格情境都有測試：畫面上沒有 `data-asset` 以 `job-icons/` 開頭的圖、名稱文字在、`立繪待補` 在、書籤的文字與 `aria-selected`、清單列的文字。
- 樣式（內距、字級、位置、顏色）不寫測試，由主對話實機確認。
- 全部做完後，`frontend`、`tools/assets`、`docs/art/README.md`、`CLAUDE.md` 裡搜尋 `job-icons` 沒有結果（確認它不被接受或不出現的測試斷言、`docs/art/README.md` 說明不再使用的那一句、`docs/art/prompts/` 的存檔、`docs/spectra/` 的封存紀錄與這個變更除外）。
- `./scripts/check.sh` exit code 0。

**範圍：** 只碰 `frontend`、`tools/assets`、`docs/art/README.md`、`CLAUDE.md`。捲動行為、R2、後端、admin 不碰。

**硬規則：**

- 涉及遊戲前端規則 3（顏色只用 `theme.css` 的變數）：書籤文字的顏色與陰影照 Design Source 的對應方式，不寫死色碼。
- 涉及硬規則 6（清單只用 `import` 更新）：見「清單裡的 12 筆直接從檔案刪掉」，這次是明確記下的例外。
- 內容檔、資料表、scaffold 產生檔、`schema.ts`、admin 路由：不涉及。

## Risks / Trade-offs

- **之後又想要職業圖示** → R2 的檔與提示詞存檔都留著，EBO-design 重產的 14 張也留在設計工作區；要用時把類別加回來、重新匯入即可。
- **書籤加寬後在細長或扁的畫面碰到上方對話框或右緣** → EBO-design 回報板子上五種比例都看過；主對話實機確認時再看一次建角畫面。
- **直接改清單檔與硬規則 6 字面不一致** → 記在 Decisions，限制只刪 12 筆並用 `missing` 與 `git diff` 驗證；使用者不同意就改成加 `remove` 指令。
- **新職業的圖還沒到時，替代顯示只剩一行字，比原本單調** → 接受；那是過渡狀態，立繪到了就消失。
- **元素劍士、咒術師兩份規格原本寫「五張職業圖」** → 這次一併改成四張，避免主規格留下已不存在的類別。
