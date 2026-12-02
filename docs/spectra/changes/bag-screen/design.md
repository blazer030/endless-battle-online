## Context

- 城門口的「背包」紙籤目前打開舊外殼：`GameScreen` 的 `facilityViews.bag` 對到 `{ tab: "bag", bagPage: "bag" }`，再由 `AdventureScreen` 顯示 `BagScreen`。商店街、鐵舖也進同一個 `BagScreen`（子頁 `shop`、`forge`）。
- 舊 `BagScreen`（`frontend/src/ui/BagScreen.tsx`）有四個子頁：
  - 背包：12 類分頁、`武器 2/15` 這類用量、道具清單；點開後依種類顯示「裝備」「使用」「賣出（N）」與數量；精鍊或鑲嵌過的裝備賣出前要再確認「精鍊與鑲嵌不會補償，確定賣出？」；使用後顯示 `itemUseResultLines` 的結果行。
  - 裝備：6 個裝備欄＋補給欄，點欄位列出可裝備的道具與「卸下」，補給品有「補給數量」欄。
  - 商店、鍛造：這次不動。
- 後端現況（Application `InventoryService`、Domain `Shop`、`EquipmentRules`）：
  - `GET /api/inventory` 回 `bag`（12 類各自 `category`、`capacity`、`items`，道具依背包編號由小到大）、`equipment`（含補給欄與數量）、`bonus`（6 格裝備的本體＋精鍊＋魔石合計，補給欄不計）。
  - 每件道具已有：`inventoryId`、`itemId`、`name`、`category`、`consumable`、`quantity`、`bonus`、`requires`、`jobId`、`supplyHealthPoints`、`supplyManaPoints`、`amount`、`refineLevel`、`refineMax`、`refineBonus`、`holes`、`sockets`（孔、魔石名、擲出的加成）、`price`、`bound`、`refineStoneLevel`、`enhanced`、`weaponSkill`（名稱、等級、發動率）。
  - 裝備：能力或職業不符依序回原因（`STAT_TOO_LOW:<stat>`、`WRONG_JOB`）；換裝時舊的回到背包、新的離開背包，該類格數不變，所以不會 `BAG_FULL`。
  - 補給欄：只收 Supply 與 Capture；數量 1～99 且不超過持有，否則 `INVALID_QUANTITY`；原本的補給回到背包，放不下 `BAG_FULL`。
  - 卸下：空欄 `SLOT_EMPTY`；放不回背包 `BAG_FULL`（補給回道具類）。
  - 賣出：`floor(price × 0.5 × 數量)`；裝備只能 1 件，其他 1～持有數，否則 `INVALID_QUANTITY`；綁定的也能賣；勳章（5 種，價格 8）目前也能賣。
  - 這些規則沒有規格；測試在 `InventoryEndpointsTests`、`EconomyEndpointsTests`、`InventoryServiceTests`、`ShopTests`、`EquipmentRulesTests`。
- 內容（實測 `backend/content/items.json` 3,116 筆）：沒有任何道具有 `jobId`；密藥 6 筆（`ElixirSpec` 種類、倍率、秒數）、魔石 151 筆（`StoneSpec` 固定值或下限上限）、精鍊石 180 筆（`RefineStoneSpec` 各能力範圍）、鑰匙 4 筆（`AreaKeySpec` 地點、秒數 86400）。這些數值目前都沒有送到前端。
- 角色：`CharacterVo` 已有 `baseStats`（裸點）、`stats`（含裝備）與 `money`。
- 前端已有的共用元件：`RevealLayer`、`BackButton`、紅印章 `Seal`、`ContentImage`（分類佔位圖）、`screenImages.ts` 預載、`ui/feedback/`（`ActionWait`、`FailurePopup`、`useActionFeedback`）、`game/buffs.ts` 的密藥種類名稱、`game/inventory.ts` 的 `reasonText`、`requirementRows`、`meetsRequirements`、`sellPrice`、`itemUseResultLines`。
- 延後清單 `docs/superpowers/specs/2026-10-23-deferred-backlog.md`「背包『使用』不更新頂欄角色」：新背包頁每次動作成功都重讀角色，這條在本變更完成後刪掉。「背景重載與使用者操作沒有先後保護」仍適用舊外殼的商店、鍛造與 `SkillsScreen`，不動。
- 使用者 2026-12-02 的 11 項決定與 BagFit v47～v51 的設計回饋記在記憶 `ebo-bag-screen-implementation`；這次補兩項：效果列由後端補送內容已有的數值、沒資料的不顯示；空的裝備欄照稿點了沒反應。

## Design Source

- 來源：新成品「EBO 新比例畫面」https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts 的 `BagFit`（2026-12-02 v51，擴充成功回饋 v54，`project/BagFit.dc.html`）。
  - EBO-design 依本變更的 11 項決定畫，底稿是舊畫布 HomeJ 的背包第三版。
  - 產生器 `.design-work/work/bagfit/build.py`（說明區 `NOTES`）；點擊測試 `test-flow.js`、`test-sort.js`、`test-scroll.js`。
- 快取：`.spectra/design-cache/bag-screen/BagFit.dc.html`（git 忽略；素材 `/_blob/<id>`，原檔在 `.design-work/assets/<id>.*`）。快取檔前半是從 HomeJ 抽的整份背包 CSS，後半（build.py 的新比例覆寫）才是最後生效的值；HomeJ 部分有立繪、光環的規則，但 BagFit 沒放這兩樣，不做。
- 預覽：`cd .design-work && zsh work/bagfit/shots.sh <狀態>…`（624／700／780 三框並排）；捲動提示要在內建瀏覽器看（板子用 scroll-timeline，無頭瀏覽器不會更新）。
- 下表是主要版位與數值，舞台寬 390、高 H＝624～780。顏色、陰影、字級以快取檔新比例覆寫段的 `.tn`、`.bgp`、`.slot`、`.stats`、`.supply`、`.tray`、`.cats`、`.grid`、`.usage`、`.sortb`、`.menu`、`.det`、`.sd`、`.toast`、`.bfail` 規則為準。

| 區塊 | 元素 | 數值 |
| --- | --- | --- |
| 進出 | 展開 | 圓心固定 (311, 255)（城門口「背包」紙籤）；0.55s cubic-bezier(.65,0,.25,1)，同其他內頁 |
| 進出 | 返回 | 左上 left 14、top 14「城鎮」14px、字距 .1em、`#5A4428`，18×18 左箭頭；aria「返回城鎮」 |
| 金錢 | 右上 | right 0、top 12、高 30、padding 0 14 0 20；底 rgba(251,246,234,.85) 左側 12px 斜角；錢袋 17×17；數字 15px/700 `#4A3412`，千分位 |
| 標題 | 「裝備」 | top 46 置中；Noto Serif TC 900 13px、字距 .4em、`#6A4E2E`；左右 46×1 淡出線 `#8A6A3A` |
| 裝備欄 | 位置 | 欄寬 62、格 58×58、部位名 11px/700 字距 .14em；左排 武器 (16,72)、手部 (16,148)、飾品 (16,224)；右排 頭部 (312,72)、身體 (312,148)、腳部 (312,224) |
| 裝備欄 | 狀態 | 有裝備：深色凹槽 radial `#4A3420`→`#24170C`、金框 `#C9A464`；精鍊「+N」右上 11px Noto Serif TC 900 `#FFE7B0`；孔 12×12 置底。空：米色凹槽＋部位淡圖示（inset 15）＋四角小圓點。選中：內框 `#FFE3A0`＋外框 2px `#E8C888`＋12px 金光 |
| 補給欄 | 位置 | left 106、top 256、178×44、radius 5、padding 0 10 0 4、gap 8；圖 34×34；「補給」11px 字距 .16em `#C9A464`；「名稱 ×數量」13px 省略；空「（空）」 |
| 能力面板 | 位置 | left 92、top 74、寬 206、padding 8 12（下緣約 234）；底 rgba(24,14,6,.5)、blur 1.5px、radius 5、金細框；12px 行高 17 `#F1E6CF` |
| 能力面板 | 內容 | 兩欄間距 14；小標 11px 字距 .24em `#E8C888`「能力」（力量、智力、生命、體質、敏捷、魅力、信仰）「戰鬥」（物攻、魔攻、物防、魔防、HP、SP）；數值粗、等寬數字 |
| 能力面板 | 預覽 | 數字直接換新值；變多 `#4CF08C`＋「▲」、變少 `#FF7A66`＋「▼」（箭頭 11px 接在數字後）；不變原色 |
| 木台 | 伸縮區 | top 316 到底；格子凹槽絕對 y 328～H−8、left 86、right 8 |
| 吊牌欄 | 位置 | left 0、寬 96、top 330、bottom 10（高 H−340）；padding 2 0 8；區內捲動、捲軸隱藏 |
| 吊牌 | 每張 | flex-basis 42、寬 82、高 45、margin-bottom −2；平常 translateX(−8px) rotate(−2deg)，偶數張 rotate(1.5deg)；圖示 22×22（left 56%、top 49%）`#3A2410`；文字只給讀屏；選中 translateX(6px) rotate(0)、圖示 `#7A1418`、brightness 1.06、z 2；轉場 .18s cubic-bezier(.3,1.3,.5,1) |
| 吊牌 | 順序 | 武器、頭部、身體、手部、腳部、飾品、道具、魔石、精鍊石、材料、勳章、鑰匙 |
| 格子 | 位置 | left 91、寬 290、top 362、bottom 12（高 H−374）；padding 4 0 4 3；4 欄 × 64、列高 64、gap 7；區內捲動、捲軸隱藏 |
| 格子 | 有道具 | 深色凹槽＋道具底光（預設 `#F0B860`）＋四角金折角 rgba(240,207,138,.85)；精鍊「+N」左上、數量「×N」右下（非裝備）11px Noto Serif TC 900；孔置底；沒圖用分類線條佔位圖（inset 16）；條件不符蓋紅 rgba(150,30,20,.28)＋框 rgba(220,90,70,.6) |
| 格子 | 空格 | 深色凹槽＋分類浮水印（inset 17、rgba(201,164,100,.13)），不能點 |
| 格子 | 「＋」格 | 1.5px 虛線框 rgba(201,164,100,.5)、底 rgba(20,12,5,.45)、「+」30px 字重 300 `#C9A464`；aria「擴充{分類}欄」 |
| 紙條 | 容量紙條 | right 12、top 326、高 30、padding 0 4 0 12、紙紋、rotate 1.5deg、陰影 0 3px 6px rgba(0,0,0,.45)、8px 灰圖釘；分類名 Noto Serif TC 900 13px 字距 .12em `#3A2410`；不寫格數 |
| 排序 | 按鈕 | 高 22、radius 11、padding 0 6 0 7、gap 4；Noto Sans TC 12px/700 `#3A2410`；底 rgba(120,90,50,.12)、內框 rgba(90,60,30,.45)；方向箭頭 12px＋目前排序名＋小三角 10px；展開時底 `#5A3E20` 字 `#FBF1DA`、三角轉 180°；按下 scale .96；aria「排序：物攻（倒序）」 |
| 排序 | 選單 | right 14、top 360、min-width 124、padding 4、紙紋、radius 3、陰影 0 6px 14px rgba(0,0,0,.55)；進場 .16s ease-out（translateY −4、scaleY .94）；每項高 34、13px/500 `#5A3E20`；選中 700 `#3A2410`＋左紅勾 14px `#8A2A1A`＋右方向箭頭；外層透明擋板 z 4 |
| 捲動提示 | 吊牌欄 | 上下各 56px 淡到 12%；箭頭 26×16、radius 8、底 rgba(30,18,8,.82)、箭頭 `#F0CF8A`、框 rgba(201,164,100,.55)、中心 x 38；朝上 top 336、朝下 bottom 14；不能點 |
| 捲動提示 | 格子／詳情卡中段 | 格子上下各 40px 淡到 18%、無箭頭；詳情卡中段上下各 24px 淡到 15% |
| 詳情卡 | 卡 | 背幕 rgba(30,18,8,.18) 淡入 .2s z 19；卡 left 10、right 10、bottom 10、padding 12 14、radius 6、z 20、深色漸層＋金框；從下滑上 .32s cubic-bezier(.2,.8,.3,1)；max-height H−254；中段卡內捲動、按鈕列固定在卡底 |
| 詳情卡 | 卡頭 | 圖 64×64；名稱 Noto Serif TC 900 18px 字距 .06em 米白→金漸層＋「 +N」；chip 11px radius 8 `#E8C888`（分類）、綠「裝備中」；非裝備「持有 N」；「×」28×28 20px `#C9A464` aria「關閉」 |
| 詳情卡 | 裝備內容 | 兩欄 gap 8：「能力」（屬性、+數值、差值欄寬 38「▲N」`#7FE0B0`／「▼N」`#FF9C84`／「—」；身上那件沒有差值欄）、「裝備條件」（職業列在前；不符整行 `#FF9C84`；沒有條件寫「無」）；整行「附帶技能」（28 圓盤＋技能圖示、「名稱 Lv N」13px `#F6E8C8`、「發動率 N%」12px `#8FE0C8`）、「鑲嵌」（標題後「已鑲 / 孔數」，每孔 26px 孔圖＋魔石名＋效果；空孔「空孔」「可以鑲一顆魔石」灰） |
| 詳情卡 | 非裝備內容 | 一個框 13px、一行（見決定「效果列」） |
| 詳情卡 | 按鈕列 | 右對齊 gap 8；「賣出」靠左（margin-right auto）高 38、padding 0 18、次要樣式；主鈕紅色漸層 `#B3262A`→`#7A1418`→`#5E0E12`＋金框、min-width 150、高 38、15px；共用 `.btn` 高 34、Noto Serif TC 13px/700、字距 .12em、radius 4；停用 opacity .4＋grayscale .5 |
| 視窗 | 賣出／擴充 | 遮罩 rgba(30,18,8,.55) z 40；寬 290 置中、padding 14 16 16、gap 12、radius 6、深色＋金框；進場 .2s（從 −46% 上移＋淡入）；標題 15px/900 字距 .4em `#E8C888`；數量鈕 24px 圓、數字 14px；「獲得 N 金錢」N 為 20px `#F0CF8A`；紅字 13px `#FF9C84`；按鈕「取消」:「確定」1fr:1.4fr；擴充容量數字 18px、新值 `#7FE0B0` |
| 提示 | toast | top 400 置中、padding 8 16、radius 18、底 rgba(36,23,12,.92)、字 `#FBF3E2` 13px、不換行、max-width 366 省略、金框；進場 .25s；停 2.4s |
| 讀取 | 讀取中 | 金錢（最小寬 44、高 16）、數值（最小寬 24）、補給名（最小寬 96）改淡色塊；裝備欄空；格子固定 12 個空格、沒有「＋」；格子與裝備欄 1s 明暗交替（opacity 到 .55）；排序鈕停用、裝備欄不能點 |
| 讀取 | 失敗 | 格子區換成 left 91、right 9、top 362、bottom 12、padding-top 36、gap 16；「背包的資料讀不到。」14px `#FFB8A4`＋陰影；「再試一次」紅印章 92×92 rotate −4deg、「再試／一次」兩行 19px Noto Serif TC 900 `#F6EBD5`、按下 scale .9 |
| 回饋 | 等待／失敗 | 沿用 `ui/feedback/`（CharacterFit v39～v40）：0.45s 後才出墨點、至少停 0.3s；失敗彈窗紅蠟封＋一句紅字＋「確定」；失敗後詳情卡與視窗不關 |

素材：轉檔前先比對前端已有的同一張圖，相同就沿用、不重轉：

- 紅印章（`759746ed`，同 `title/seal`）；
- 錢袋（`c85813b2`，同 `town/purse`）；
- 主動技能圓盤（`ce51ffe7`，同 `character/skill-disc-active`）；
- 賣出／擴充視窗與失敗彈窗的紙框（`75aeed6c`，同共用彈窗）；
- 排序選單、紙條的紙紋（`dd89ce59`）。

背包頁自己的素材（背景、木台、吊牌、裝備欄凹槽與部位圖示、分類圖示、孔圖）從快取檔新比例覆寫段與它引用的 HomeJ 規則找出實際用到的 blob，轉成 `frontend/src/assets/bag/`。道具圖用內容圖（`ContentImage` 的 items 類，缺圖用分類佔位圖），技能圖示用內容圖（skills 類）。

## 功能對照

| 舊畫面或規則 | 新畫面 | 決定 |
| --- | --- | --- |
| 背包子頁 12 類分頁＋用量 `武器 2/15` | 左邊 12 張吊牌＋格子（容量的格數＋「＋」） | 使用者 2026-12-02：照稿；紙條不寫格數 |
| 道具清單（文字） | 格子＋詳情卡 | 照稿 |
| 「整理」（無） | 排序選單、正倒序、每類記住 | 使用者 2026-12-02：前端排序、存本機（v48～v49） |
| 裝備子頁（欄位清單、可裝備的道具） | 紙娃娃＋從格子選道具「裝備」；點裝備欄看身上那件「卸下」 | 照稿；空欄點了沒反應（使用者 2026-12-02） |
| 補給欄「補給數量」欄 | 「放進補給欄」整疊（最多 99），沒有數量欄；捕捉器也能放 | 使用者 2026-12-02 |
| 舊外殼能力數值（角色分頁已拿掉） | 能力面板＋換上後／卸下後預覽 | 使用者 2026-12-02：保留預覽、前端算衍生能力 |
| 「使用」＋結果行 | 「使用」＋一行提示 | 使用者 2026-12-02：先一行訊息，寶箱開箱彈窗之後做 |
| 「賣出（N）」＋數量＋強化確認 | 賣出視窗（數量、全部、獲得金錢、「精鍊與鑲嵌不會補償」） | 使用者 2026-12-02：詳情卡補「不會補償」 |
| 勳章可以賣（價格 8） | 勳章沒有「賣出」 | 使用者 2026-12-02：勳章不能賣，後端也擋（規則變動） |
| 道具說明（只有加成、補給量、附帶技能） | 能力、裝備條件、附帶技能、鑲嵌、效果列 | 使用者 2026-12-02：補附帶技能、職業限制；效果列補送已有數值、沒資料不寫 |
| 擴充（無；第一段只有 API） | 「＋」格＋擴充視窗 | 使用者 2026-12-02 |
| 錯誤文字（卡內紅字） | 共用等待墨點＋失敗彈窗 | 使用者 2026-12-02：失敗與載入照之前各頁 |
| 「無法載入背包。」＋重試；「載入中…」 | 「背包的資料讀不到。」＋「再試一次」；淡色塊與空格 | 照稿 |
| 舊外殼背包分頁的背包、裝備子頁 | 刪除；商店、鍛造留在舊外殼 | 使用者 2026-12-02 |
| 戰報後背景重載（`refreshSignal`） | 不需要（城鎮是離線掛機，不打冒險 API） | 同城鎮其他內頁 |

## Goals / Non-Goals

**Goals:**

- 背包頁照 BagFit v51 實作，三種高度（624、700、780）版位與設計稿一致，基準尺寸下字 ≥ 11px。
- 背包、裝備、補給、使用、賣出、擴充六種動作都在新頁完成，舊外殼只剩商店與鍛造。
- 補 `bag-actions` 規格描述現況，逐條有測試。

**Non-Goals:**

- 寶箱類的開箱彈窗（`.spectra/todos.json` 已記）。
- 商店、鐵舖換新設計。
- 職業能力補正與需求不足的裝備失效（延後清單）。

## Decisions

### 效果列只用內容已有的數值

非裝備道具的詳情卡寫一行效果，文字由前端組；後端只補送內容已有、前端目前拿不到的數值。沒有資料的分類（材料、勳章）不顯示這一行。

| 道具 | 標籤 | 內容 | 資料 |
| --- | --- | --- | --- |
| 補給藥劑 | 回復 | `HP +50、SP +25`（為 0 的那項不寫） | `supplyHealthPoints`、`supplyManaPoints` |
| 能力藥水 | 效果 | `力量 +3`（`bonus` 不為 0 的項目，用「、」接） | `bonus` |
| 密藥 | 效果 | `物攻 ×1.05・120 分鐘`（種類名同 `game/buffs.ts`；倍率去掉多餘的 0；秒數 ÷ 60） | 新欄位 `elixir` |
| 經驗膠囊 | 效果 | `經驗值 +9,000` | `amount` |
| 心得書 | 效果 | `技能點 +N` | `amount` |
| 魔石寶箱 | 效果 | `打開獲得 N 顆魔石` | `amount` |
| 精鍊寶盒 | 效果 | `打開獲得 1 顆 Lv N 精鍊石` | `amount` |
| 寵物蛋 | 效果 | `孵出一隻寵物・能力 ×N` | `amount` |
| 捕捉器 | 效果 | `捕捉寵物・能力 ×N` | `amount` |
| 背包擴充券 | 效果 | `在「＋」格使用，該分類 +N 格` | `amount` |
| 魔石 | 鑲嵌效果 | 固定：`物攻 +5`；隨機：`物攻 +1～5、物防 +1～3` | 新欄位 `stone` |
| 精鍊石 | 精鍊 | `Lv N：物攻 +1～2、物防 +1～2` | `refineStoneLevel`＋新欄位 `refineRanges` |
| 鑰匙 | 效果 | `進入 {地點} 停留 24 小時`（秒數換成「N 小時」，不整除時「N 分鐘」） | 新欄位 `key` |
| 材料、勳章 | — | 不顯示 | 無 |

替代方案：後端組好整句文字送前端——否決，專案規定文字由前端決定（`ebo-error-codes-only` 的同一原則）；只用現有資料——使用者選了補送。

### 內容順序由 Application 帶出

「種類」排序要內容檔順序。`InventoryItem` 加 `ContentOrder`（道具在 `IGameContent.AllItems` 裡的索引），由 `InventoryService` 建立時查一次索引表；鑰匙的地點名稱同樣在 Application 用 `IGameContent.GetPlace` 填。Api 的 `ToItem` 只負責轉形狀。

替代方案：前端用 `itemId` 的數字排——否決，自訂 id（`bag-expansion-ticket`、`stone-box`）沒有數字，內容檔也不保證照數字排。

### 能力預覽在前端算

使用者 2026-12-02 同意前端計算衍生能力。`game/` 新增一個與後端 `DerivedStats.From(base, equipment)` 相同的函式：七項＝裸點＋裝備加成；物攻＝加成物攻＋力量、魔攻＝加成魔攻＋智力、物防＝加成物防＋體質、魔防＝加成魔防＋信仰；HP＝round(生命 × 25) + 50 + 加成 HP；SP＝round((智力＋信仰) × 3) + 25（round 同 PHP，.5 遠離零）。

- 目前值：`baseStats` ＋ 背包回應的 `bonus`。
- 換上後：`bonus` − 同部位身上那件的貢獻 ＋ 選中那件的貢獻；卸下後：`bonus` − 那件的貢獻。每件的貢獻＝`bonus`＋`refineBonus`＋各孔擲出的加成。
- 補給欄與非裝備不預覽。
- 用測試釘住：目前值必須等於角色回應的 `stats`（同一組資料）。

### 排序規則

- 每類可選的排序：武器 種類、取得順序、物攻、魔攻；頭部、身體、手部、腳部 種類、取得順序、物防、魔防；飾品 種類、取得順序、物攻、魔攻、物防、魔防；其他六類 種類、取得順序、數量。預設「種類」正序。
- 種類＝`contentOrder` 小的在前，同一種精鍊高的在前；取得順序＝`inventoryId` 小的在前；物攻等＝道具加成＋精鍊加成＋魔石合計，高的在前；數量＝多的在前。主鍵相同時照種類正序。
- 在選單再點目前那項切換正序／倒序，點別項換排序並回正序；倒序只反轉主鍵。
- 每類各自的排序與方向存 `localStorage`（鍵 `ebo.bag.sort`，值 `{ [分類]: { key, descending } }`）；讀寫失敗或值不認得時用預設，不報錯。

### 背包頁打開時讀兩份資料

打開時同時讀 `getInventory` 與 `getMyCharacter`；任一失敗就是讀取失敗，「再試一次」兩份都重讀。動作成功後：用回應裡的背包換掉畫面，每個動作之後都再讀一次角色（裝備改能力，賣出、使用改金錢、裸點、等級），讀角色失敗不報錯、保留舊值；每次更新角色都 `onCharacterChange` 交回 `GameScreen`，城鎮回來時是最新值。

替代方案：把 `CharacterResponse` 放進 `UseItemResponse`——延後清單的建議修法，但新頁只要重讀一次就夠，不改 API 形狀。

### 提示文字

提示一行、停 2.4 秒；換分類、開關排序、送出下一個動作時清掉。格式：

| 動作 | 文字 |
| --- | --- |
| 使用（一般） | `使用了 {名稱}：{結果}`；結果用 `itemUseResultLines` 的各行以「，」接（寶箱「恭喜抽到 A B」改成「獲得 A、B」，經驗膠囊「經驗值 +N，升級了！」） |
| 使用（密藥） | `{名稱} 生效：{效果}，持續 N 分鐘` |
| 放進補給欄 | `{名稱} ×N 放進補給欄` |
| 裝備／卸下 | `已裝備 {名稱}`／`已卸下 {名稱}` |
| 賣出 | `賣出 {名稱} ×N，獲得 N 金錢`（N＝1 時不寫「 ×N」） |
| 擴充 | 不出提示（提示 z 30 在視窗遮罩 z 40 下面）；改在擴充視窗裡回饋，見「擴充成功回饋」 |

### 擴充成功回饋（BagFit v54）

使用者 2026-12-02 決定先改設計稿再照稿實作；取代原本「擴充成功出提示『{分類}欄 +N 格』」的做法（Supersedes：提示文字表的「擴充」列、任務 4.5 的「提示『道具欄 +5 格』」）。

- 擴充視窗開著時成功不出提示；視窗不關，容量列換成新的數字，持有張數減一。
- 左邊的現有格數播 0.5 秒 ease-out：從 1.35 倍、綠色縮回原本的金色。
- 數字上方浮出綠色「+N」（N＝每張加的格數），`aria-hidden`；Cinzel 700、13px、line-height 1，底邊貼數字字頂（`bottom: calc(100% − 6px)`）；1.3 秒 ease-out：0% 透明、下移 6px，15%～70% 不透明、歸位，100% 透明、上移 4px。
- 連按每次重播：以成功次數當 React `key` 重建元素；打開視窗時次數歸 0，不播。
- 視窗裡放一個看不見的 `role="status"`，成功時寫「{分類}欄 +N 格，共 M 格」（帶總數，連按時字不同，螢幕閱讀器才會再念）。
- 賣出成功會先關視窗，照舊用一行提示。
- 綠色加進 `theme.css`（例如 `--bag-grow`、`--bag-grow-glow-rgb`），不寫死色碼。

### 按鈕與停用

| 道具 | 賣出 | 主鈕 | 停用 |
| --- | --- | --- | --- |
| 背包裡的裝備 | 有 | 裝備 | 能力或職業不符（原因只看條件欄紅字與格子紅罩） |
| 身上的裝備、補給欄 | 無 | 卸下 | 該類（補給算道具類）已滿：按鈕下「背包這一類已滿，卸不下來」 |
| 補給藥劑、捕捉器 | 有 | 放進補給欄 | — |
| 可以使用的消耗品（`isUsable`） | 有 | 使用 | — |
| 背包擴充券、魔石、精鍊石、材料、鑰匙 | 有 | 無 | — |
| 勳章 | 無 | 無 | — |

「賣出」只在背包裡、不是勳章時出現（正式內容每件道具價格都 > 0）。賣出視窗：可堆疊且持有 > 1 時有數量（−、+、全部，1～持有數）；`enhanced` 的裝備多一行紅字。

### 勳章不能賣

使用者 2026-12-02：設計稿的勳章沒有「賣出」（示範資料價格 0），正式內容勳章價格 8；決定勳章不能賣，後端也擋。Domain `Shop.CanSell` 對勳章類回 `NOT_FOR_SALE`，排在 `INVALID_QUANTITY` 前面；前端勳章不顯示「賣出」。這是規則變動（設計文件 `docs/superpowers/specs/2026-10-21-wog-remake-design.md` 的「賣給商店 50%」沒有分類例外；裁定彙整沒有對應條目），勳章只能拿去勳章所兌換。

替代方案：只在前端藏按鈕——使用者選了後端也擋，避免舊外殼或其他入口賣掉。

### 孔的寶石顏色依能力分色

設計稿的孔有空孔與紅、藍、綠、黃、紫、白六色寶石，但內容的魔石沒有顏色資料。使用者 2026-12-02 決定：前端依該孔擲出的加成（`sockets[].rolled`）上色，取數值最大的那項（同值照 `bonusLabels` 順序），不用改 API：

| 能力 | 顏色 |
| --- | --- |
| 物攻、力量 | 紅 |
| 魔攻、智力 | 紫 |
| 物防、體質 | 藍 |
| 魔防、信仰 | 白 |
| 敏捷、魅力 | 綠 |
| 生命、HP 上限 | 黃 |

替代方案：全部同一色——否決；請設計 session 另定規則——使用者選了直接依能力分。

### 舊外殼背包分頁只剩商店與鍛造

`BagScreen` 的子頁改成 `shop`、`forge`，預設 `shop`；刪掉 `BagPage`、`EquipmentPage` 與只給它們用的 `bagWidgets` 元件與 CSS（商店、鍛造還在用的留著）。`GameScreen` 的 `bag` 改成內頁（`revealed`），`facilityViews` 不再有 `bag`。

## Implementation Contract

- 行為：
  - 城門口「背包」→ 背包頁圓形展開；「城鎮」→ 收回城門口，城鎮顯示背包頁交回的角色。
  - 畫面依 Design Source 的版位；六種動作照「按鈕與停用」與 `bag-actions` 規則；失敗跳共用失敗彈窗（文字 `reasonText`），詳情卡與視窗不關；成功提示照「提示文字」。
  - 舊外殼背包分頁只有「商店」「鍛造」。
- 介面：
  - `GET /api/inventory` 等回應的每件道具多帶：`contentOrder: int`；`weaponSkill.skillId: string`；`elixir: { kind: BuffKind, multiplier: number, seconds: int } | null`；`stone: { random: bool, fixed: StatBonus, minimum: StatBonus | null, maximum: StatBonus | null } | null`；`refineRanges: [{ stat: string, minimum: int, maximum: int }]`（只有精鍊石不為空，`stat` 用 `StatBonusResponse` 的完整欄位名）；`key: { placeName: string, seconds: int } | null`。
  - 前端：`InventoryItem` 對應的 VO 欄位與轉換器；`game/bag.ts`（暫名）匯出排序、預覽、效果文字、提示文字、版位、捲動提示判斷（`scrollTop > 1`；`scrollTop + clientHeight < scrollHeight − 1`）的純函式。
  - `GameScreen` 的 `Revealed` 加 `bag`，`bagRevealOrigin` 固定 (311, 255)。
- 失敗模式：讀取失敗顯示讀取失敗畫面；動作失敗沿用 `useActionFeedback`；`localStorage` 讀寫失敗靜默用預設；重讀角色失敗靜默保留舊值。
- 驗收：
  - 後端：`InventoryEndpointsTests` 新欄位測試、`bag-actions` 規格每個情境有對應測試；`dotnet test` 綠。
  - 前端：`game/` 純函式的單元測試（排序、預覽與 `stats` 一致、效果文字每一列、提示文字、捲動提示）；`ui/bag/` 的元件測試（進出、各道具的按鈕、賣出、擴充、讀取失敗、排序選單）；`pnpm check` 綠。
  - 實機：三種高度截圖對照設計稿（內建瀏覽器）。
  - `./scripts/check.sh` exit 0。
- 範圍：
  - 在範圍內：背包頁、背包 API 新欄位、勳章不能賣、`bag-actions` 規格、舊外殼拿掉背包與裝備子頁、設計素材、文件。
  - 不在範圍：商店、鐵舖、開箱彈窗、職業能力補正。

## Risks / Trade-offs

- 規則變動：勳章不能賣（見決定「勳章不能賣」）。
- 硬規則：不涉及內容檔、資料表、migration、scaffold；`schema.ts` 由 `pnpm generate:api` 重產、不手改；顏色都進 `theme.css` 變數（設計稿的色碼一律變成變數）。
- 前端計算預覽要跟後端公式一致；用「目前值等於角色 `stats`」的測試防止走樣，後端公式改了要同步。
- 排序存在瀏覽器本機，換裝置不會跟著走（使用者 2026-12-02 接受）。
- 舊外殼「背包」分頁名稱不變但只剩商店與鍛造，暫時名不副實；商店、鐵舖換新後整個拿掉。
- 背包頁沒有背景重載；城鎮離線掛機，背包內容只在動作與打開時變，不會過時。
