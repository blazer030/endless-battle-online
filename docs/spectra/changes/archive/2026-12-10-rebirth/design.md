## Context

- 角色的四項能力存在 `Character.Base`，HP／SP 上限存在 `BaseMaxHealthPoints`／`BaseMaxManaPoints`（不含裝備）。會改這些值的只有兩處：`LevelUp.Apply`（升級成長）與 `ConsumableUse`（能力藥水）。建角時四項各 10、主能力多 5，HP／SP 上限是初階職業的起始值（2026-12-10 量 `backend/content/jobs.json`：HP 350／250／300／300、SP 60／120／70／100）。
- 現在沒有任何地方分得出「哪些能力是升級來的、哪些是藥水來的」，所以轉生要打折的那一部分得另外記。
- 轉職（`job-change`）只換職業，不動等級與能力，也不先結算冒險。
- 城鎮現在三段（城門口、市集、公會前），旅館從市集的紙籤進去；神殿照同樣的做法從公會前進去。
- 使用者定的規則與畫面都記在 proposal；這份文件寫 Claude 補的決定，使用者看提案時可以改。

## Design Source

- 來源：新比例成品「EBO 新比例畫面」（https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts ）v160（id 1796882352-0576）的 `RebirthFit` 板子，2026-12-10 使用者定稿（「定稿，寫提案」）。
- 快取：`.spectra/design-cache/rebirth/RebirthFit.dc.html`（gitignore，不 commit）。實作以這個檔的 CSS 與結構為準；下表是從它讀出來的主要數值。
- 板子的狀態（`startView`）：`main`（780 高）、`h624`、`info`／`info624`（說明紙條打開）、`fail`（連線失敗）、`whole`（整張全景，只供對照）。
- 數值表：EBO-design 2026-12-10 的 `design-rebirth-numbers-v162.md`（新比例成品 v162，id 1796883420-09e3；板子上用 DOM 實量）。v162 相對 v160 只改了入口名牌的定位，誓約書沒動。
- 城鎮新全景與其他名牌的數值在 `town-new-panorama` 變更；這裡只記神殿名牌。

| 元素 | 數值 |
| --- | --- |
| 版面變數 | `--pt = 250px − (844px − 舞台高) × 0.4`（同旅館） |
| 返回鈕「‹ 公會前」 | left 14、top 14；14px、字距 .1em、色 `#F3E3C0`，加深色文字陰影 |
| 聖堂內景 | 貼上緣，高 `--pt + 200px`，水平置中；往下漸暗成 `#16182A`（石地），底色 `#1E2132` |
| 祭司立繪 | 2026-12-10 換成使用者重產的新圖（全身、右手持星杖；新比例成品 v171）：left `−6px + (--pt + 150px) × 0.0163`、top `30px + (--pt + 150px) × 0.0104`、高 `(--pt + 150px) × 1.0835`，寬自動；誓約紙在 624 切在手肘、780 切在腰下 |
| 台詞泡泡 | left 162、top 22（新立繪的星杖頭在臉右側，原本 top 40 時尾巴會指到星星）、218×104；padding 12 16 12 50；13px／行高 1.55、色 `#3A2410`；失敗時字色 `#9A2416`；圖與旅館的泡泡同一張 |
| 誓約書外框 | left 10、right 10、top `--pt − 6px`、bottom 10；直向 flex：標題固定、中段捲動、立誓列固定 |
| 誓約紙（星紋紙 `rb-paper-9`，336×440） | `border: 8px solid`；`border-image: <圖> 139 138 158 124 fill / 47px 47px 54px 42px round`；`padding: 18px 20px 16px 22px`；`background: #F4E8CF`（一定要有，蓋掉九宮格之間的細縫）；`drop-shadow(0 6px 12px rgb(0 0 0 / .55))` |
| 標題 | 「轉生誓約」Noto Serif TC 900 18px、字距 .3em；「Oath of Rebirth」Great Vibes 17px `#8A6A3A`；「<職業> Lv <等級>」12px `#6A5A48`，Lv 數字 Cinzel 13px `#3A2410`；下緣 1px 線 `rgb(120 90 50 / .35)` |
| 保留比例大字 | Cinzel 700 26px `#7A1E10`，下面「保留」11px `#6A5A48`；未達時大字是「—」 |
| 刻度條 | 高 32 的區塊；條 top 9、高 6、圓角 3、底 `rgb(60 50 40 / .22)`；填色 `linear-gradient(90deg,#B07A00,#E0A82A)`；刻度線 2×14；門檻標籤 Cinzel 11px `#8A7A62`，已過的 `#7A1E10` 粗體；目前等級的菱形 12×12 `#7A1E10`、外圈 2px 紙色。橫向位置＝(等級 − 100) ÷ 400，夾在 0～100% |
| 門檻標籤文字 | 「Lv100 5%」「Lv300 10%」「Lv500 20%」 |
| info 鈕 | 觸控範圍 24×24；圓 15×15、1.5px 線 `#8A6A3A`、字「i」Noto Serif TC 900 11px；打開時實心 `#8A6A3A`、字 `#F6EBD5`；按下縮到 .88 |
| 說明紙條 | 寬 212、在保留比例那一列下方 6px；底 `#FBF4E4`、圓角 4、1px 框 `rgb(120 90 50 / .45)`、陰影；小三角指向 info 鈕；綠色標題「全部保留」＋三行 13px：「職業・熟練度・奧義」「技能等級・裝備・道具」「金錢・同伴・密藥能力」 |
| 未達的進度 | 「Lv 62 / 100」＋進度條，取代能力六列 |
| 能力小標 | 「能力」Noto Serif TC 900 13px、字距 .2em、`#7A5A30` |
| 能力六列 | 名稱｜現在（淡色）→ 轉生後（Cinzel 17px 粗）；下一行 11px「本輪 +448・留 +23」，「留 +N」綠色；列與列之間虛線 |
| 立誓列 | 「立誓者」11px＋角色名 16px、簽名線；線尾羽毛筆 30×30（裝飾，不能按） |
| 轉生按鈕 | 星紋朱印 70×70、旋轉 −6°；字「轉生」Noto Serif TC 900 17px 米白，`line-height: 1`、`padding: 0 0 3px .06em`；停用時 `grayscale(.85)`＋`opacity: .45`，沒有按下回饋 |
| 確認彈窗 | 正式紙 A、紅印「！」；兩行「轉生後回到 Lv 1，」「無法復原。」；有會失效的裝備時多一段「以下裝備會失效」＋清單（列的樣子同 `action-feedback` 的裝備失效確認）；左「取消」淺色、右「轉生」紅色；開著時台詞泡泡藏起來 |
| 完成彈窗 | 證書紙；「轉生完成」＋「Reborn」；「Lv 1」＋「保留 5%」；六項兩欄各顯示「+保留量」（綠）；「確定」淺色鈕 |
| 城鎮名牌 | 公會前多一張「神殿」＋副標「轉生」，用城鎮現有的名牌元件（`town/paper.webp`）；圖釘在新全景 (1242, 417)、寬 104、高 38。實量 left, top：624 高 254, 344；780 高 233, 430 |
| 實量（780／624） | 祭司 180×406 於 (0, 34)／150×338 於 (−1, 33)；誓約書 370×552 於 (10, 218)／370×458 於 (10, 156)；朱印左上 (279, 677)／(279, 521)；確認彈窗 334×308 於 (28, 236)／top 158；完成彈窗 334×274 於 (28, 253)／top 175 |
| 未達的進度（細節） | 「Lv 62」Cinzel 700 28px `#4A4038`、「/ 100」16px `#7A6A58`；進度條寬 70%、高 6、填色 `#8A7A68` |
| 能力列（細節） | 每列 grid 40px／1fr／18px／1fr；現在值 Cinzel 14 `#8A7A62`；留的數字 Cinzel 粗體 `#2F6A4A` |
| 確認彈窗（細節） | 遮罩 `rgb(20 10 4 / .55)`；left／right 28、垂直置中；兩行字 15px 500 `--feedback-failure-text`；「以下裝備會失效」12px 700；按鈕 120×36、間距 10 |
| 完成彈窗（細節） | 標題 Noto Serif TC 900 19px、字距 .24em；「Reborn」Great Vibes 20；「Lv 1」Cinzel 700 22 `--adventure-level-glow-text`；「確定」150×36 |

圖檔（來源在 `.design-work/assets/<blob id>.<副檔名>`，用 `cd tools/assets && pnpm cli design temple <名稱> <來源圖>` 轉）：

| 檔名 | 用途 | 原圖 | 新成品 blob id |
| --- | --- | --- | --- |
| `temple/interior` | 聖堂內景 | 1280×720 | `d7a625265ac4f4487688573c3e0e33d9` |
| `temple/priest` | 祭司瑟蕾娜（透明背景）；來源 `.design-work/work/npc-regen/out/selena-2026-12-10.webp`，裁 (351, 334)–(1062, 1941) | 425×960 | 見 `.design-work/work/npc-regen/npc-portraits-regen-2026-12-10.md` |
| `temple/oath-paper` | 星紋誓約紙（九宮格）；**維持 336×440 不要縮**，縮了切值要等比改 | 336×440 | `cdbd8d173e211935416fde8ca9f981a7` |
| `temple/stamp` | 星紋朱印 | 189×192 | `15dc6ebbf43d4ab9942ca8d63418829b` |
| `temple/quill` | 羽毛筆 | 95×96 | `735b371b2b3a96913b53ca3f7cf99aec` |

沿用現有的：台詞泡泡 `title/bubble.webp`、紅印 `title/seal.webp`、確認彈窗的正式紙 A（共用 `Popup`）、完成彈窗的證書紙（`.popup--certificate`）。祭司立繪已在 2026-12-10 換成使用者重產的新圖（13 位 NPC 一起換，不屬於這個變更的規格範圍）。

顏色：現有變數可以直接用的——`--umber-deep`（主要字）、`--paper`、`--paper-light`（返回鈕）、`--paper-sheet`、`--seal-red`、`--feedback-failure-text`（`#9A2416`）、`--bag-title-line`（`#8A6A3A`）、`--character-number`（`#5A4428`）、`--adventure-offline-soft`（`#7A5A30`）、`--adventure-level-glow-text`（`#B07A00`）。要在 `theme.css` 新增（建議 `--temple-*`）：`#F4E8CF`、`#7A1E10`、`#6A5A48`、`#8A7A62`、`#7A6A58`、`#2F6A4A`、`#FBF4E4`、`#4A4038`、`#8A7A68`、`#E0A82A`、`#16182A`、`#1E2132`。

元件裡不寫死色碼（`frontend` 硬規則 3）。

## Goals / Non-Goals

**Goals:**

- 轉生的規則全部在 Domain，可以用純單元測試驗證每一個數字。
- 預覽與執行用同一段計算，畫面上看到的「轉生後」一定等於按下去之後的結果。
- 神殿畫面照定稿的板子做，含未達、可轉生、確認、完成、失敗五種狀態。

**Non-Goals:**

- 保留比例與門檻不進內容檔、不開放後台編輯（先是 Domain 常數）。
- 不顯示轉生次數；不做「轉生幾次解鎖什麼」。
- 熟練度影響保留比例（Claude 提過、使用者沒回）不做。
- 經驗曲線、怪物經驗、各地區難度不在這次調整。
- 不做轉生紀錄（歷程）。

## Decisions

### 另外記「本輪成長」六個數字，不從現有能力回推

角色加一組 `GrowthSinceRebirth`（四項能力、HP 上限、SP 上限）。`LevelUp.Apply` 每升一級把那一級擲出的成長同時加進 `Base`／上限與這組數字；藥水不碰它；轉生把它歸零。轉生後的值＝現在 −本輪成長＋無條件進位（本輪成長 × 比例）。

替代方案：記「不打折的底」（起始＋保留＋藥水）——藥水與建角都要記得加，漏一處就算錯；記成長只有升級一處會寫。另一個方案是每次轉生時用「現在 − 起始值」回推——分不出藥水，違反「藥水能力全留」。

### 保留比例與門檻是 Domain 常數

`RebirthRules`：最低等級 100；階梯 `(100, 5)`、`(300, 10)`、`(500, 20)`，取等級達到的最高一級。保留量＝`ceil(成長 × 百分比 ÷ 100)`，用整數算（`(成長 × 百分比 + 99) ÷ 100`），不經過浮點數。成長是 0 時保留量是 0。

### 轉生前先結算冒險，地點不搬

使用者 2026-12-10：「轉生前先結算好了」。`POST /api/rebirth` 先呼叫現有的 `AdventureService.SettleAsync`（搬地點、改冒險設定、用會改角色的道具都走這一條），用轉生前的角色把還沒結算的時間結算掉，再對結算後的角色判定等級並轉生。結算得到的經驗、等級、掉落、金錢、熟練度都算轉生前的；回應比照道具使用帶 `offline` 報告，前端留到下次進冒險頁顯示（不帶升級回報，免得轉生後才跳「升到 Lv 183」）。

預覽（`GET /api/rebirth`）不結算、不改角色：誓約書上的數字是「目前存檔」的值，若還有沒結算的時間，實際結果可能比預覽多一點；完成彈窗用回應的數字。替代方案是進神殿時就先結算——要多一支會改狀態的請求，而且玩家只是進來看看也會被結算，這次不做。

地點留在原地（玩家自己走回低等級的地方）；送回新手村會連帶要處理子地點與通行證，這次不做。

### 轉生會結束正在進行的住宿

使用者 2026-12-10 對「戰敗在等住宿時轉生，要不要順便清掉等待」回「都可以」；Claude 的決定：清掉。轉生後 HP、SP 已補滿，再等一段住宿沒有意義，冒險頁還會掛著「戰敗休息」的牌子。

- 判定：結算後角色存的等待（`SavedWait`）是住宿、而且下一場可以開始的時刻（`LastSettledAt`）晚於這次結算的時刻。戰敗或活著的住宿都算。
- 做法：`LastSettledAt` 改成結算的時刻、`SavedWait` 改成沒有。已經收的住宿費或扣的經驗不退。
- 場次之間的間隔（幾秒）不動；住宿已經等完的也不動；被拒絕的轉生不動等待。
- 這一條取代先前「轉生不碰結算時間」的寫法（`Rebirth.Apply` 的註解與「Rebirth changes nothing else」），只在上面的情況改 `LastSettledAt`。
- 回應的 `offline`：等待欄位照轉生後的角色（`waitSecondsLeft` 0、沒有 `waitEvent`）；事件清單與離開期間報告照結算原樣，裡面的住宿事件不拿掉。

### 確認與完成彈窗沿用共用寬度

實作用共用 `Popup` 的寬 326（左右各 32），設計板是 334（左右各 28）。使用者 2026-12-10 接受（「都可以」），不改；確認彈窗的裝備列沿用共用確認的 44px 列高，一併接受。

### HP、SP 補滿到轉生後的上限

HP 補到「轉生後的基礎上限＋轉生後仍然生效的裝備的 HP 加成」，SP 補到轉生後的基礎上限。用現有算上限的同一條路（`DerivedStats`＋裝備生效判定），不另寫。

### 確認彈窗每次都出，會失效的裝備由前端算

轉生不能復原，所以不管有沒有裝備會失效都先確認（跟共用的「裝備失效確認」不同：那個清單是空的就不問）。清單沿用 `src/game` 現有的裝備生效判定：用預覽回傳的「轉生後」四項能力當角色自己的能力，職業補正與等級獎勵不變，算出現在生效、轉生後不生效的裝備。後端不回清單。

### 預覽與執行各一支 API，執行時後端重算

`GET /api/rebirth` 回預覽；`POST /api/rebirth` 不帶內容，後端先結算、再用結算後的角色重算並寫入（樂觀鎖沿用 `Version`）。回應帶更新後的角色（跟轉職同一個角色回應）與這次的結果（比例、六項保留量），完成彈窗用它，不用畫面上舊的預覽。等級不夠回 409 `LEVEL_TOO_LOW`（現有代碼）。

### 現有角色的本輪成長用一次性換算

migration 之後、現有角色的成長用 SQL 填：四項＝`max(能力 − 10, 0)`，HP 上限＝`max(上限 − 250, 0)`，SP 上限＝`max(上限 − 60, 0)`（250 與 60 是四個初階職業起始值裡最小的；量自 2026-12-10 的 `jobs.json`）。這會把主能力的 +5、較高的起始 HP／SP、以及之前喝過的藥水都算成「升級成長」，第一次轉生時跟著打折。現在只有測試帳號，接受這個誤差；轉生次數填 0。

### 轉生次數存在角色上

`characters.rebirth_count`，每次轉生 +1；角色回應不帶它（這次沒有地方顯示）。

## Implementation Contract

**行為**

- Lv 100 以上的角色送 `POST /api/rebirth` 後：等級 1、經驗 0、下一級所需經驗是 Lv 1 的值；四項能力與 HP／SP 基礎上限照「現在 − 本輪成長 + 進位（本輪成長 × 比例）」；本輪成長六項歸零；轉生次數 +1；HP、SP 補滿；除了轉生前那次結算帶來的變化之外，其他欄位（職業、金錢、地點、背包擴充、冒險設定）與其他資料表（熟練度、技能、背包、寵物、傭兵、任務、勳章）不變。
- 轉生前先結算：還沒結算的冒險時間用轉生前的角色結算；結算後等級不到 100 時回 `LEVEL_TOO_LOW`，但結算照樣存下來。
- Lv 99 以下送出：409、原因 `LEVEL_TOO_LOW`，角色不變。
- 轉生成功時角色還在住宿的等待裡（存的等待是住宿、下一場可開始的時刻晚於結算時刻）：下一場可開始的時刻改成結算時刻、存的等待清掉，住宿費與扣的經驗不退；間隔與已等完的住宿不動。回應 `offline` 的 `waitSecondsLeft` 是 0、沒有 `waitEvent`。
- 升級（冒險、道具、任務獎勵，凡是走 `LevelUp.Apply` 的）會把成長累加到本輪成長；喝能力藥水不會。

**資料形狀**

- `GET /api/rebirth` → `RebirthPreviewResponse`：
  - `level`（int）、`requiredLevel`（int，100）、`available`（bool）
  - `retainPercent`（int，未達時 0）
  - `tiers`：`[{ level, percent }]`，三筆，照等級排
  - `abilities`：六筆，順序固定 `strength`、`intelligence`、`agility`、`spirit`、`maxHealthPoints`、`maxManaPoints`；每筆 `{ ability, current, growth, retained, after }`。`current` 是角色本身的值（不含裝備、住宿、職業補正）；未達時 `retained` 是 0、`after` 等於 `current − growth`
- `POST /api/rebirth` → `RebirthResponse`：`{ character: CharacterResponse, retainPercent, retained: [{ ability, amount }], offline }`（`retained` 六筆，同上順序；`offline` 與 `POST /api/inventory/use` 的同名欄位同型別）
- 資料表 `characters` 新欄位（都 `NOT NULL DEFAULT 0`）：`growth_strength`、`growth_intelligence`、`growth_agility`、`growth_spirit`、`growth_max_hp`、`growth_max_sp`（`INT`）、`rebirth_count`（`INT`）。能力與上限的現有欄位名以 scaffold 產生的 model 為準，寫 migration 前先對過。

**失敗**

- 版本衝突：沿用現有的 409（跟其他角色更新相同），畫面當成送出失敗。
- 讀取預覽失敗：共用的頁內讀取失敗彈窗（關閉／再試一次）。送出失敗：不跳彈窗，祭司說失敗那句，畫面數字不動（同旅館）。

**驗收**

- Domain 單元測試涵蓋 `rebirth` 規格的每個例子表。
- Testcontainers 的 API 測試：轉生成功後重新讀角色，欄位照上面；Lv 99 被拒；轉生後升一級，本輪成長只有那一級。
- 前端 Vitest：`src/game` 的轉生模型（刻度位置、列的文字、會失效的裝備）與神殿畫面的五個狀態。
- 實機：在 780 與 624 兩種高度下走一次未達→（用高等級測試角色）可轉生→確認→完成；誓約紙在 1.5、1.8、2.0 倍下沒有貫穿線。

**範圍**

- 範圍內：上列規則、兩支 API、兩支 migration、神殿畫面、公會前的神殿名牌。城鎮換全景不在這個變更（`town-new-panorama`）。
- 範圍外：見 Non-Goals；另外不改角色頁、不改離線摘要、不改 admin 與內容檔。

**硬規則**

- 資料表：新增 `backend/db/ddl/V000000033__add_character_rebirth_growth.sql`（`ALTER TABLE characters ADD COLUMN …`）與 `backend/db/dml/V000000034__fill_character_rebirth_growth.sql`（`UPDATE`）。不用 DROP 類語句。步驟：寫 migration → `docker compose up -d` → `./scripts/scaffold-db.sh` → 再寫用到它的測試與程式。
- scaffold 產生檔（`EndlessBattleDbContext.cs`、`Persistence/Models/*.cs`）只由腳本產生，不手改；對應寫在 repository。
- `backend/openapi/EndlessBattle.Api.json` 由 `dotnet build` 產生，`frontend/src/api/schema.ts` 由 `pnpm generate:api` 產生，都不手改。
- 內容檔、admin 路由：不涉及。
- 沒有取代 `docs/superpowers` 的舊裁定。

## Risks / Trade-offs

- [現有角色的換算把藥水與起始差額算成升級成長] → 只影響現有測試帳號的第一次轉生；正式開放前若有要保留的存檔再另外處理。
- [轉生後留在高等級地點，之後的離線時間可能一直戰敗] → 轉生前的時間已先結算；轉生後要玩家自己移動。若使用者要改成「送回起始地點」，另開變更。
- [預覽不結算，數字可能比實際結果少] → 完成彈窗用回應的實際數字；規格寫明。
- [保留比例偏低（5%）時玩家可能覺得轉生不划算] → 數字是使用者定的（「先不要可以留太多」），是常數、之後好調。
- [神殿入口要等 `town-new-panorama`] → 任務 6.1 之前的後端與模型（第 1～5 組）不受影響，可以先做。
- [完成後仍不能部署 NAS] → 怪物重調前不部署的限制不變。

## Open Questions

- 轉生後要不要回到起始地點——目前是「不要」，等使用者確認。（轉生前先結算：使用者 2026-12-10 已定。）
