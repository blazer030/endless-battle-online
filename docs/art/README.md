# 美術資源

遊戲用到的圖分兩種，放的地方不同：

| | 是什麼 | 放哪裡 | 怎麼更新 |
|---|---|---|---|
| 內容圖 | 道具、怪物（含寵物）、技能、職業立繪、戰鬥背景、旅館房型徽章與房間背景、職業與怪物的多格戰鬥圖 | Cloudflare R2 bucket `ebo-content`（`https://ebo-assets.blazer030.dev`），git 只存清單 `frontend/src/assets/content-manifest.json` | `tools/assets` 的 `import` 指令，跟著 release／hotfix |
| 設計素材 | UI 元件、場景、NPC、佔位圖 | `frontend/src/assets/<分類>/`，進 git、由 Vite 打包 | `tools/assets` 的 `design` 指令，跟著畫面改版 |

原檔（生圖的 PNG）上傳到私人 bucket `ebo-originals`，不進 git。

## 內容圖的規格

| 類別 | 鍵 | 畫布 | 構圖 | 透明 | 品質 | 上限 |
|---|---|---|---|---|---|---|
| `portraits` 職業立繪 | `<職業 id>-male`、`<職業 id>-female`（角色 `Sex` 1 男、2 女） | 1200×1200 | 人物高 1100、腳底 y=1180、身體中線 x=600 | 是 | 80 | 160 KB |
| `skills` 技能圖示 | `<技能 id>` | 128×128 | 等比縮放後置中裁切填滿 | 否 | 85 | 12 KB |
| `items` 道具圖示 | `<道具 id>` | 160×160 | 圖案長邊 88% 置中 | 是 | 85 | 20 KB |
| `monsters` 怪物與寵物 | `<怪物 id>` | 540×540 | 縮到寬 513／高 486 以內、水平置中、腳底 y=529 | 是 | 80 | 60 KB |
| `battlefields` 戰鬥背景 | `<地點 id>`（`world.json` places 的數字） | 1024×1024 | 等比縮放後置中裁切填滿 | 否 | 75 | 150 KB |
| `room-badges` 房型徽章 | `<房型 id>`（`inn.json` rooms） | 128×128 | 圖案長邊 88% 置中 | 是 | 85 | 16 KB |
| `room-backgrounds` 房間背景 | `<房型 id>`（`inn.json` rooms） | 800×450 | 等比縮放後置中裁切填滿 | 否 | 75 | 60 KB |
| `job-scenes` 職業場景 | `<職業 id>` | 734×236 | 等比縮放後置中裁切填滿 | 否 | 75 | 40 KB |
| `job-backgrounds` 職業詳細背景 | `<職業 id>` | 1008×576 | 等比縮放後置中裁切填滿 | 否 | 75 | 120 KB |
| `job-seals` 職業浮水印章 | `<職業 id>`（只有沒有 `parentId` 的一階職業；二階沿 `parentId` 用一階的章） | 160×160 | 圖案長邊 88% 置中 | 是 | 85 | 16 KB |
| `job-battle-sprites` 職業戰鬥圖 | `<職業 id>-male`、`<職業 id>-female` | 6 格寬 × 2 格高（格子大小照來源） | 只排版，見「戰鬥圖」 | 是 | 80 | 400 KB |
| `monster-battle-sprites` 怪物戰鬥圖 | `<怪物 id>` | 5 格寬 × 1 格高（格子大小照來源） | 只排版，見「戰鬥圖」 | 是 | 80 | 300 KB |

- 鍵只能用小寫英文、數字與連字號，而且要是 `backend/content` 裡有的 id（見「看缺哪些圖」）；新內容要先加進內容檔再匯入圖。R2 鎖定後刪不掉，所以打錯的鍵會在上傳前被擋下，`--dry-run` 只提醒。
- alpha > 24 的像素算不透明；「圖案」指不透明像素的外框。
- 超過上限時品質每次降 5 重試，降到 60 還超過就拒絕。
- 原圖比規格小時照樣輸出、會印出「已放大」的警告；怪物原圖建議至少 600 高。
- 程式版本在 `tools/assets/src/process.ts`，戰鬥圖在 `spriteSheet.ts`。

### 立繪對齊

立繪在匯入時就對齊好，畫面上只要放在固定位置，不用逐張調位移：

- 人物從頭頂到腳底縮放成 1100 高，頭頂在 y=80、腳底（最下面的不透明列）在 y=1180。
- 身體中線＝人物高度 35%～95% 區間內，每一列不透明像素中點的中位數；武器、披風不容易把它拉歪。中線對齊 x=600，左右各留 600，橫拿或斜拿的武器也放得下。
- 頭頂預設是最上面的不透明列。法杖、帽子比頭高時，用 `--head-y <原圖的 y>` 指定頭頂；這個值會記在清單，重新匯入結果一樣。
- 任何不透明像素超出畫布就拒絕，並說明是哪一邊。

### 戰鬥圖

冒險頁舞台上的主角與怪物。來源已經切好格、對好腳底、加好白邊，匯入只檢查、排版與壓縮，不裁切也不縮放。

交付的檔案：

- 一排同樣大小的格（橫排圖）：職業 11 格、怪物 5 格。
- 格子資料 json：`cellW`、`cellH`（格寬高）、`anchorY`（腳底那一列佔格高的比例）、`frames`（橫排圖的格數），會飛的怪物另有 `hover`（飄浮高度）。單位是格內 px。
- 職業另有一張喝藥格，跟一格一樣大；匯入時接在第 12 格。

格序（由左到右、由上到下）：

| | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 職業 | 待機 | 行走 A（不用） | 行走 | 舉起 | 揮擊 | 集氣 | 受擊 | 閃避 | 倒下 | 勝利 | 施法 | 喝藥 |
| 怪物 | 待機 | 撲擊 | 施法 | 受擊 | 倒下 | | | | | | | |

```sh
cd tools/assets
pnpm cli import job-battle-sprites job-6-male <橫排圖> --frames <json> --drink <喝藥格圖> --dry-run
pnpm cli import monster-battle-sprites monster-1003 <橫排圖> --frames <json> --dry-run
```

- 職業排成 6 欄 2 列（一排會超過部分裝置 4096 的貼圖上限），怪物維持一排。上傳的原檔是排好版的 PNG。
- 格子資料寫進清單那一筆的 `sprite`。工具另外量兩項：`idleHeight`（待機格最高的不透明列到腳底線）與 `frameReach`（每格一組 `[左伸, 右伸]`：格中線到最左、最右不透明欄的距離，單位是格子像素；沒跨過中線的那一邊是負數，整格透明是 `[0, 0]`）。舞台用撲擊格的左伸決定撲到主角前面多遠（伸得長就停遠一點）、待機格的左伸決定進場從多遠進來；怪物一律站在同一個地方，右伸目前只存不用，超出舞台右緣的部分由冒險頁裁掉。`idleHeight` 決定怪物技能名在頭頂上方的高度。
- 圖的寬高跟 json 不符、格數不對、職業少了 `--drink`、怪物給了 `--drink` 都會拒絕。
- 預覽圖的藍線是格界、紅線是腳底線。

## 匯入內容圖

1. 第一次使用：把 `.env.r2.example` 複製成 repo 根目錄的 `.env.r2`，填入 R2 API token 的 `R2_ENDPOINT`、`R2_ACCESS_KEY_ID`、`R2_SECRET_ACCESS_KEY`（Cloudflare → R2 → Overview → API Tokens，權限 Object Read & Write，只限 `ebo-content`、`ebo-originals`）。`.env.r2` 不進 git，也不要貼到任何地方。
2. 先試轉看預覽：

   ```sh
   cd tools/assets
   pnpm cli import portraits job-6-male ../../.design-work/assets/<檔名>.png --dry-run
   ```

   預覽圖在 `.asset-preview/<類別>/<鍵>.png`：棋盤底看得出透明，立繪有頭頂、腳底（紅）與中線（藍）的輔助線，怪物有腳底線，圖示有 88% 框。
3. 沒問題就拿掉 `--dry-run` 再跑一次：工具會上傳原檔與內容圖，兩者都成功才更新清單。
4. commit 清單（訊息例：`📄 docs: add art for job-6-male`），跟著 release 或 hotfix 上線。

### 換圖

再匯入一次同一個鍵就好。內容圖的檔名是 `<類別>/<鍵>.<內容雜湊>.webp`，換圖＝上傳新檔＋清單改指向新檔；舊檔留在 R2（bucket 設了永久鎖定，不能覆寫或刪除），所以舊版本永遠指得到當時的圖，換錯了把清單改回去即可。

### 清掉舊圖

換過圖的舊檔可以用 `prune` 列出來：

```bash
pnpm cli prune                  # 列出清單沒指到的舊圖（檔名、大小、最後修改時間、總數）
pnpm cli prune portraits        # 只看一類
pnpm cli prune --delete         # 列出後逐一刪除，不會再問一次
```

- 只看內容圖的 bucket；原檔的 bucket 不列也不刪。
- 清單讀不到、有一筆缺檔名，或任何一類列不完整時，整個指令失敗、不刪任何東西。
- 一小時內上傳的不算舊圖（匯入是先上傳、後寫清單），只印一行「略過 N 個剛上傳的（一小時內）」。
- 刪除時不要同時匯入：換回以前用過的圖時不會重新上傳，這張圖的時間仍是舊的，擋不住。
- bucket 還有鎖定時刪不掉，要先到 Cloudflare 解除；解除後舊版本就不保證指得到當時的圖，所以要刪請排在新版部署之後。

### 重量戰鬥圖

量測的規則改了時，不用重新匯入：`remeasure` 從 R2 讀回排好版的原檔重量，只改清單的 `sprite`，不上傳、不動圖檔。

```sh
cd tools/assets
pnpm cli remeasure monster-battle-sprites --dry-run    # 整類，只印數字
pnpm cli remeasure monster-battle-sprites              # 整類，寫進清單
pnpm cli remeasure monster-battle-sprites monster-1003 # 只重量一筆
```

要有 `.env.r2`（試量也要）。任何一筆讀不到、尺寸不符或量不出來，整批都不寫。通用戰鬥圖不在清單裡，要用 `design` 指令重新產生。

### 看缺哪些圖

```sh
cd tools/assets && pnpm cli missing          # 全部類別
cd tools/assets && pnpm cli missing monsters # 只看一類
```

應有的鍵從 `backend/content/*.json` 推出來。清單裡有、內容沒有的鍵會列在「多：」那一行。

## 遊戲怎麼找圖

- 一律透過 `frontend/src/render/contentAssets.ts` 的 `contentAsset(類別, 鍵)`：清單有就回 R2 網址，沒有就回該類的佔位圖。
- R2 的圖載入失敗時也退回佔位圖（`contentArtCandidates`）。
- 佔位圖在 `frontend/src/assets/placeholders/<類別>.svg`，是灰階剪影。SVG 是美術檔不是程式碼，裡面的色碼不受「顏色只寫在 `theme.css`」的規則約束。
- 道具另有各分類的線條佔位圖 `frontend/src/assets/placeholders/items/<分類>.svg`（`weapon`、`head`、`body`、`hand`、`foot`、`accessory`、`consumable`、`stone`、`refine-stone`、`material`、`medal`、`key`，產生器 `.design-work/work/placeholders/build.py`）；畫面用 `ContentImage` 的 `placeholder` 指定，目前勳章所與背包頁用，鐵舖、商店換新設計時再改用。
- 戰鬥圖用 `battleSprite(類別, 鍵)` 取，連格子資料一起回傳；清單沒有就回通用戰鬥圖，載入失敗時用 `genericBattleSprite(類別)`。
- 冒險頁舞台：主角用 `job-battle-sprites/<職業 id>-male|female`、怪物用 `monster-battle-sprites/<怪物 id>`，沒有的顯示通用戰鬥圖，名牌與戰報仍是真實名稱；寵物用共用剪影 `companions/pet-silhouette`。`monsters/<怪物 id>` 是單張立繪，給任務、同伴等其他畫面用。

## 設計素材

```sh
cd tools/assets
pnpm cli design ui paper-strip ../../.design-work/assets/<檔名>.png --max-width 600
```

輸出 `frontend/src/assets/ui/paper-strip.webp`：品質 85、保留透明、不裁切，比 `--max-width` 寬才等比縮小；超過 300 KB 就拒絕。`--max-width` 設成畫面上顯示寬度的 2 倍（原圖比這小就照原圖）。壓縮後看得出瑕疵時（例如左右相接的圖出現直線）用 `--quality <n>` 調高品質。

### `title/`：標題與建角（設計板 TitleFit）

來源是 `.design-work/assets/<blob id>.*`，括號裡是 `--max-width`。

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `sign` | 招牌（600） | `a02aafe6` |
| `sky-dawn`、`sky-day`、`sky-dusk`、`sky-night` | 標題的城鎮遠景，依時段換（972，原圖 848） | `e6eb4eb9`、`815cd4a2`、`67e2bf51`、`6a33dc7e` |
| `desk`、`desk-edge` | 木桌與前緣木條；建角的櫃檯也用（940／216） | `6884370a`、`d137517f` |
| `card-sealed`、`card-blank` | 有蠟封的登記證、空白登記證（650，原圖 476） | `e5a31933`、`3a7feeba` |
| `seal` | 紅印章（入城、登記、出發、就職、重試）（128） | `759746ed` |
| `note` | 讀取失敗的字條、建角的回答彈窗紙（439；`border-image` 切 `84 126 42 36`） | `75aeed6c` |
| `hall`、`bubble` | 公會大廳、對話框（940／432） | `12b6be86`、`b97d9abd` |
| `clerk` | 接待員莉瑟，全身圖；建角顯示高 738、勳章所 863，頭像也用這張（315，2026-12-10 換圖：`.design-work/work/npc-regen/out/lise-2026-12-10.webp` 裁 (400, 329)–(924, 1926)） | `lise` |
| `book-page` | 職業介紹冊的紙（780，原圖 720） | `dd89ce59` |
| `bookmark-warrior`、`-sorcerer`、`-thief`、`-bard` | 介紹冊的書籤（88） | `d702e92f`、`d371eec9`、`88b2eedf`、`2ccfd7be` |

職業圖示 2026-12-22 起不再使用、類別 `job-icons` 已移除，畫面用職業名文字；R2 上的舊檔與 `docs/art/prompts/demo/JobIcons.md` 的提示詞留作紀錄。

### `town/`：城鎮（設計板 TownFit）

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `panorama-dawn`、`-day`、`-dusk`、`-night` | 城鎮三段全景，依時段換（原圖 1344×756，不縮；2026-12-10 換成新三段版；2026-12-11 城門改成完整城牆） | `6a772599`、`f6ab90f1`、`bc1b0300`、`76037680` |
| `paper` | 紙籤、名牌、換段紙籤的紙條（356） | `35548540` |
| `compass` | 出發羅盤（296） | `d55573c6` |
| `purse` | 金錢的錢袋（48） | `c85813b2` |
| `icon-character`、`icon-bag`、`icon-companions` | 城門口角色、背包、同伴紙籤的圖示（92） | `1b66a608`、`4ca152c1`、`e0b38181` |

密藥圓章的圖是道具圖，不是設計素材：`items/item-2257`（神力秘藥 `8a7c67f6`）、`items/item-2255`（戰鬥熟練手冊 `e233c863`）用 `import` 上傳 R2，其他密藥用道具佔位圖。

### `inn/`：旅館（設計板 InnFit）

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `lobby` | 旅館大廳（800，原圖 1280） | `c95d61d5` |
| `innkeeper` | 老闆娘瑪莎（445，2026-12-10 換圖：`.design-work/work/npc-regen/out/martha-2026-12-10.webp` 裁 (224, 95)–(1081, 1946)，蒸氣算進外框） | `martha` |
| `counter-wood` | 木台的木紋（650） | `6884370a` |
| `counter-edge` | 木台上緣的櫃檯木條（360，原圖 1200） | `d137517f` |
| `door-plate` | 客房／自動住宿的門牌分頁（360，原圖 600） | `7d42c264` |
| `parchment` | 入住詳情的羊皮紙（731） | `75aeed6c` |
| `pin` | 羊皮紙上的圖釘（64） | `59eb4a17` |
| `close` | 羊皮紙的關閉鈕（80） | `f1386931` |

紅印章、對話框沿用 `title/seal`、`title/bubble`，錢袋沿用 `town/purse`。房型徽章與房間背景是內容圖：`room-badges/<房型 id>`、`room-backgrounds/<房型 id>`，用 `import` 上傳 R2。

### `companions/`：同伴（設計板 CompanionsFit）

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `barn` | 入口上門與獸欄的穀倉背景（768） | `3c3ccab8` |
| `guild` | 入口下門與傭兵所的公會牆背景（768） | `9de43cfb` |
| `mira` | 獸欄管理員米菈（322，2026-12-10 換圖：裁 (325, 88)–(953, 1961)，入口顯示高 586） | `mira` |
| `barton` | 傭兵所長巴頓，全身圖、入口顯示高 724 只露到腰（350，2026-12-10 換圖：裁 (329, 55)–(1024, 1961)） | `barton` |
| `stall-gate` | 獸欄柵門（260，原圖 420） | `49cac5a2` |
| `name-plate` | 柵門上的黃銅名牌（200，原圖 600） | `c368fe3d` |
| `fruit-vigor`、`-aroma`、`-sweet`、`-wild` | 果實槽的活力（AT）、香氣（MT）、甜味（DEF）、野性（出擊值）果實（80） | `6660c17b`、`4c5d9e53`、`bbe61dc3`、`da18363b` |
| `pet-silhouette` | 通用寵物剪影：寵物沒有怪物內容圖時用（260，原檔 `.design-work/out/pet-silhouette-a.png` 752） | `c7c7e874` |

門牌、木台、羊皮紙、圖釘、關閉鈕沿用 `inn/`，印章、對話框沿用 `title/`，錢袋沿用 `town/purse`。名冊上的勳章是道具內容圖 `items/item-1304`（大陸勳章 `1e8f0f15`）、`items/item-1305`（王國勳章 `88ffe03e`）。

### `honour/`：勳章所（設計板 HonourFit）

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `tag` | 陳列板上的麻繩吊牌（原圖 189） | `13deafb3` |
| `rack-frame` | 陳列板木框（`border-image` 切 110，不縮，564） | `3677319e` |
| `felt` | 陳列板的綠絨布（375） | `c85cc481` |
| `medal-case` | 櫃檯上的絲絨勳章盒（750，原圖 900） | `fed58e66` |
| `mercenary-helmet` | 傭兵吊牌與詳情的紅羽頭盔（80，原檔 `.design-work/out/hn-merc-a.png` 640） | `9ae2440a` |

榮譽廳背景、莉瑟、對話框、印章沿用 `title/hall`、`title/clerk`、`title/bubble`、`title/seal`；櫃檯與木條沿用 `inn/counter-wood`、`inn/counter-edge`；羊皮紙、吊牌圖釘、關閉鈕沿用 `inn/parchment`、`inn/pin`、`inn/close`；僱用中紙條沿用 `title/book-page`；分區銘牌沿用 `companions/name-plate`。五枚勳章是道具內容圖 `items/item-1304`、`1305`、`1306`（雨林，重產的 199×420 `.design-work/work/honour/hn-medal-rainforest.png`）、`1307`（王城 `644c74e7`）、`2222`（白銀 `f2285d8c`），用 `import` 上傳 R2。

### `missions/`：任務板（設計板 MissionsFit）

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `guild-wall` | 公會內牆背景（720） | `82726833` |
| `board-frame` | 佈告欄木框（九宮格，四角取原圖 150px 顯示 30px，不縮，731） | `eb177ca7` |
| `cork` | 佈告欄軟木，另鋪一整塊避免九宮格接縫（562） | `cc3ffb99` |
| `pin-red` | 每日委託的紅圖釘（64，原圖 435） | `ad435803` |

單子紙、標題紙、委託單沿用 `inn/parchment`；一般委託的黃銅圖釘、關閉鈕、櫃檯沿用 `inn/pin`、`inn/close`、`inn/counter-wood`；木條沿用 `title/desk-edge`；重置紙條沿用 `title/book-page`；「完」章、「達成／可交」章與紅印章沿用 `title/seal`；莉瑟頭像沿用 `title/clerk`；金錢圖示沿用 `town/purse`；道具用 `placeholders/items/` 的分類佔位圖。

### `character/`：角色頁（設計板 CharacterFit）

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `room` | 裝備間背景（614） | `10caa783` |
| `journal` | 桌上攤開的手帳（681，顯示寬 455） | `e10a856e` |
| `tab` | 手帳上緣的皮革索引籤（選中與未選同一張，未選的壓暗；162） | `9ad83b52` |
| `level-pip`、`level-pip-lit` | 技能等級的銅框菱形、學到的琥珀菱形（48，原圖 430） | `15677f71`、`55a2cf6d` |
| `job-button` | 登記證上的「轉職」紅鈕（144，原圖較大） | `ea244ccc` |
| `guild-hall` | 職業列表的公會大廳背景（780） | `152ce6e1` |
| `tier-shield`、`tier-shield-selected` | 職業列表 Class I～V 的盾形籤（一般／選中，154，顯示 28×33） | `feb6bad9`、`88fba3ec` |
| `sheet-top` | 職業詳細羊皮紙的撕邊頂條（520） | `aa355c60` |
| `sheet` | 職業詳細羊皮紙的紙身（520） | `e71193b8` |
| `info-frame` | 深色資訊框 9-slice（512，border-image 切 76；不要縮放） | `e169ed87` |

登記證沿用 `title/card-sealed`；木桌、木條沿用 `title/desk`、`title/desk-edge`；紅印章（升級、學習、精通、再試一次、失敗彈窗的蠟封）沿用 `title/seal`；錢袋沿用 `town/purse`；彈窗的紙框沿用 `inn/parchment`。立繪、技能圖示、職業場景、職業詳細背景、浮水印章是內容圖（`portraits/<職業>-male|female`、`skills/<技能>`、`job-scenes/<職業>`、`job-backgrounds/<職業>`、`job-seals/<一階職業>`）。立繪的雙腳偏移量（`frontend/src/game/characterScreen.ts` 的 `feetOffsets`）是量圖得到的，換立繪要重量：在裁到人物邊緣的立繪上（R2 立繪裁掉透明邊即可，等同板子上的立繪），取下方 75～97% 不透明像素的水平重心，離中線的距離除以人物高。職業頁（列表大頭、職業詳細、轉職成功彈窗）照板子排「裁到人物邊緣」的立繪框，再把 R2 的整張畫布放進框裡（`frontend/src/render/portraitFigure.ts`）；其中各張立繪人物的左右邊界 `figureBounds` 也是量圖得到的（畫布座標、不透明像素的最左與最右欄），換立繪要重量。列表大頭的頭中心（`frontend/src/game/jobPages.ts` 的 `headCenters`）同樣要重量：頭髮（戴帽子的算帽子）左右的中點離人物框左緣的距離除以人物高。重量 `headCenters` 時，同一檔的 `detailPortraitLefts`（職業詳細的立繪 left）也要跟著重算：二階職業是照 `round(115 − 470 × headCenter)` 推的。

### `bag/`：背包頁（設計板 BagFit）

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `armory` | 裝備室背景（720） | `40d8cbd8` |
| `tray-wood` | 下半部的木台（650） | `702d44ef` |
| `tag` | 分類的皮革吊牌（164，原圖 916，顯示 82×45） | `aff0825d` |
| `icon-weapon`、`icon-head`、`icon-body`、`icon-hand`、`icon-foot`、`icon-accessory`、`icon-consumable`、`icon-stone`、`icon-refine-stone`、`icon-material`、`icon-medal`、`icon-key` | 實心分類圖示，當 `mask` 用（裝備欄部位、吊牌、空格浮水印；96） | `6c56ac32`、`b60f2911`、`323e9bca`、`f31256cd`、`1eafd903`、`967cb04e`、`297c75bc`、`bbe7bd6b`、`2ed6ad7e`、`3a9ced37`、`fc823258`、`019dc383` |
| `socket-empty` | 空孔（64，原圖 128） | `30a43fb9` |
| `gem-red`、`gem-blue`、`gem-green`、`gem-yellow`、`gem-purple`、`gem-white` | 鑲了魔石的孔，顏色依擲出加成最大的那項（`game/bag.ts` 的 `socketGem`；64） | `3a2babaf`、`a0448adc`、`10587a2e`、`c563cbee`、`e210b7b6`、`f8115f03` |

紅印章（再試一次、失敗彈窗）沿用 `title/seal`；錢袋沿用 `town/purse`；附帶技能的圖示放在 CSS 畫的主動技能圓角方框裡；賣出、擴充視窗的紙框沿用 `inn/parchment`；容量紙條與排序選單的紙紋沿用 `title/book-page`。道具沒有圖時用 `placeholders/items/` 的分類線條佔位圖（設計稿的線條 PNG 不另轉）。

### `shop/`：商店頁（設計板 ShopFit）

2026-12-10 起重畫的店長立繪來源是 `.design-work/work/npc-regen/out/<名字>-2026-12-10.webp`（blob id 欄寫名字），先照 EBO-design 的裁切框（人物外框四邊各加 6px，右、下不含）裁好再轉，括號裡是 `--max-width`。

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `street` | 店列表的商店街背景（660，原圖 720；720 寬超過 200 KB） | `32edb90e` |
| `shop-1`～`shop-7` | 各家店的店面背景：列表卡片與進店後的全景（原圖 1140） | `0ca90c8a`、`d70e1c91`、`7a53b482`、`44c1a067`、`e0734de4`、`daa8f676`、`7de8ab2b` |
| `keeper-1` | 店長立繪：莉可（516，裁 (162, 82)–(1166, 1948)） | `riko` |
| `keeper-2` | 店長立繪：巴爾克（604，裁 (154, 130)–(1297, 1947)；伸出的右手比其他人寬） | `balk` |
| `keeper-3` | 店長立繪：希爾薇（423，裁 (285, 74)–(1113, 1951)） | `sylvie` |
| `keeper-4` | 店長立繪：葛雷（467，來源 `gray-2026-12-10b.webp` 裁 (276, 75)–(1188, 1948)；右側拿地圖） | `gray`（b） |
| `keeper-5` | 店長立繪：梅露（435，裁 (227, 48)–(1093, 1960)，含大帽子） | `meru` |
| `keeper-6` | 店長立繪：艾蓮娜（364，裁 (283, 61)–(1008, 1971)） | `elena` |
| `keeper-7` | 店長立繪：薩格（604，裁 (93, 61)–(1293, 1969)；含角、權杖、尾巴） | `sarg` |
| `menu-cover` | 櫃檯上的菜單封面，翻書時也當封面貼圖（原圖 741，顯示 222×315） | `40515345` |
| `menu-inside` | 菜單封面內側的大理石紋，翻書時用（原圖 585） | `a23368eb` |
| `strap` | 翻開整頁右下角的皮扣帶（336，原圖 600，顯示 168×42） | `49af717d` |
| `item-frame` | 清單列與購買卡的商品圖框（128，原圖 256，顯示 46） | `10959e19` |

對話框、紅印章（購買、再試一次）、錢袋、失敗彈窗紙框、× 鈕沿用 `title/bubble`、`title/seal`、`town/purse`、`title/note`、`inn/close`；翻開整頁的紙與金錢紙籤沿用 `title/book-page`；櫃檯的後板木條沿用 `inn/counter-edge`、櫃檯木台沿用 `bag/tray-wood`；四色書籤沿用 `title/bookmark-warrior`、`-thief`、`-sorcerer`、`-bard`（設計稿的 blob 與這些檔案逐位元相同）；書籤上的分類圖示沿用 `bag/icon-*`。商品圖是內容圖，缺圖用 `placeholders/items/` 的分類佔位圖。

### `forge/`：鐵舖（設計板 ForgeFit）

| 檔名 | 用途 | blob id |
| --- | --- | --- |
| `workshop` | 上方的工坊背景（原圖 960，顯示寬 390、高 330） | `d3201d8f` |
| `smith` | 鐵匠洛岡立繪，全身圖、顯示高 521 露到腰帶下（382，2026-12-10 換圖：裁 (256, 63)–(1012, 1962)） | `logan` |
| `ledger-refine`、`ledger-socket`、`ledger-synthesis` | 精鍊、鑲嵌、合成三本帳簿的封面，翻書時也當封面貼圖（原圖 494／466／509，顯示 222×340） | `15b1606f`、`7835fc3c`、`e003a93b` |

以下和既有素材逐位元相同，直接沿用：封面內側 `shop/menu-inside`、皮扣帶 `shop/strap`、道具圖框 `shop/item-frame`、櫃檯木台 `inn/counter-wood`、櫃檯木條 `inn/counter-edge`、翻開整頁的紙 `title/book-page`、對話框 `title/bubble`、紅印章 `title/seal`、錢袋 `town/purse`、× 鈕 `inn/close`、書籤 `title/bookmark-warrior`、`-thief`、`-sorcerer`、`-bard`、分類圖示 `bag/icon-*`、空孔與寶石 `bag/socket-empty`、`bag/gem-*`。道具、精鍊石、魔石與配方成品是內容圖，缺圖用 `placeholders/items/` 的分類佔位圖。

### `adventure/`：冒險頁舞台的通用戰鬥圖、行進背景與床

還沒有自己戰鬥圖的職業與怪物、R2 的圖載入失敗時顯示。各有一個同名的 `.json`（格子資料，跟清單的 `sprite` 同一個形狀），兩個檔由 `design` 指令一起產生，不要手改：

```sh
cd tools/assets
pnpm cli design adventure generic-job-battle-sprite <11 格橫排圖> --frames <json> --drink <喝藥格圖>
pnpm cli design adventure generic-monster-battle-sprite <5 格橫排圖> --frames <json>
```

排版、量測、壓縮跟匯入戰鬥圖同一套，上限 400 KB；`--frames` 不能跟 `--max-width` 一起用。

| 檔名 | 用途 | 來源（`.design-work/work/battlemock/`） |
| --- | --- | --- |
| `generic-job-battle-sprite` | 通用職業：兜帽斗篷小人，格 294×326、`anchorY` .9479 | `generic/out/generic-rim.webp`、`drink-generic-rim.webp`、`generic.json` |
| `generic-monster-battle-sprite` | 通用怪物：黑色史萊姆，格 295×269、`anchorY` .9182 | `sticker/out/codex/extra/monster-generic-rim.webp`（格子資料在同資料夾 `meta.json` 的 `monster`） |

同一個資料夾還有行進的三層背景與住宿的床，用不帶 `--frames` 的 `design` 指令產生。三層都左右無縫、地面層的站立線在原圖 y 742；地點 1（中央平原）用自己的三層，其餘地點用通用的。

| 檔名 | 用途 | 來源（`.design-work/work/battlemock/`） |
| --- | --- | --- |
| `march-generic-far` | 通用背景的遠山（1914×822，`--quality 95`） | `generic/out/bg-far.webp` |
| `march-generic-mid` | 通用背景的中景（1914×822） | `generic/out/bg-mid.webp` |
| `march-generic-ground` | 通用背景的地面（1914×822） | `generic/out/bg-ground.webp` |
| `march-central-plain-far` | 中央平原的遠山（1915×821，`--quality 95`） | `sticker/out/codex/far.webp` |
| `march-central-plain-mid` | 中央平原的中景（1914×822） | `sticker/out/codex/mid.webp` |
| `march-central-plain-ground` | 中央平原的地面（1915×821） | `sticker/out/codex/ground.webp` |
| `rest-bed` | 住宿時取代主角的床，全職業共用（390×255，含白邊） | `sticker/out/codex/extra/bed-rim.webp` |

## 提示詞

日系手繪（設計畫布 EBO DEMO）的提示詞在 [`prompts/demo/`](prompts/demo/README.md)；道具描述檔在 `prompts/items/`。`prompts.md` 是舊的深藍夜色舞台範本，只留作參考。
