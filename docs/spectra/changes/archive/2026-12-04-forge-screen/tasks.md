## 1. 後端：鍛造規格與兩處 API 調整

- [x] 1.1 補 `forge` 規格的現況測試，規則不變（需求「Forge requests and writes」「Refining equipment」「Socketing a magic stone」「Removing a magic stone」「Drilling a hole」「Merging refine stones of one kind」「Synthesizing from a recipe」）。
  - 逐條情境對照既有測試，對照結果寫在本任務的實作紀錄。範圍：
    - 「Forge requests and writes」；
    - 「Refining equipment」，含成功率範例表 +0→91%、+4→51%、+9→1%；
    - 「Socketing a magic stone」「Removing a magic stone」「Drilling a hole」；
    - 「Merging refine stones of one kind」「Synthesizing from a recipe」。
  - 既有測試：`RefineTests`、`SocketTests`、`StoneMergeTests`、`SynthesisTests`、`ForgeServiceTests`、`ForgeEndpointsTests`。
  - 缺的先寫。預期要新增（既有測試已涵蓋就只記對照）：
    - `RefineTests.Refine_SuccessRateFollowsNextLevel`：用固定擲骰驗證 r＝10n 失敗、r＝10n＋1 成功，n＝1、5、10；
    - `ForgeEndpointsTests` 補拆下、鑽孔、同類合成三條路由，以及鍛造路由未登入回 401。
  - 這些描述現況，應該直接綠。若有紅的，停下回報，代表規格與現況不符。
  - 驗證：`cd backend && dotnet test --filter-class "*ForgeServiceTests"`、`"*ForgeEndpointsTests"`，以及 `RefineTests`、`SocketTests`、`StoneMergeTests`、`SynthesisTests` 全綠。
  - 實作紀錄（情境 → 測試）：
    - Forge requests and writes：裝備中可指定 → `ForgeServiceTests.Refine_EquippedItemCanBeRefined`；別人的道具 404 → `Refine_OtherCharactersItemIsNotFound`、`ForgeEndpointsTests.Refine_ConsumesStoneAndReportsOutcome`；衝突不寫 → `Refine_ConflictWritesNothing`、`Synthesis_ConflictWritesNothing`、`Refine_RollsBackWhenEnhancementWriteFails`；未登入 401 → 新增 `ForgeEndpointsTests.Forge_RequiresAuthentication`（8 條路由）。
    - Refining equipment：成功 → `RefineTests.Refine_SuccessAddsRolledBonus`；失敗 → `Refine_FailureKeepsEquipment`、`ForgeService_RefineFailureConsumesStoneOnly`；安全精鍊石 → `Refine_SafeStoneKeepsRefineStone`、`Refine_SafeStoneFailureConsumesSafeStone`、`Refine_SafeStoneMissingRejectsWithoutWrites`；成功率範例表 → 既有 `RefineTests.Refine_SuccessRateIs101Minus10n`（n＝1～10，r＝10n 成功、r＝10n−1 失敗，已含 +0／+4／+9），所以不另加 `Refine_SuccessRateFollowsNextLevel`；等級不對與上限 → `Refine_RequiresNextLevelStone`、`Refine_StopsAtMax`。
    - Socketing a magic stone → `SocketTests.Socket_RandomStoneRollsOnce`、`Socket_FixedStoneConsumesNoRng`、`ForgeServiceTests.Socket_InsertsStoneAndConsumesIt`、`ForgeEndpointsTests.Socket_InsertsStoneAndRejectsOccupiedHole`；同一顆重複 → `Socket_RejectsDuplicateStoneKind`。
    - Removing a magic stone：回收 → `Unsocket_RecoveredStoneReturnsToBag`；沒回收 → `ForgeService_UnsocketLostStoneStillClearsHole`；魔石滿 → `Unsocket_RejectsWhenStoneBagFull`；路由 → 新增 `ForgeEndpointsTests.Unsocket_Route`。
    - Drilling a hole：成功 → `Drill_SuccessAddsHoleToSameEntry`；失敗 → `Drill_FailureStillConsumesDriller`；路由 → 新增 `ForgeEndpointsTests.Drill_Route`。
    - Merging refine stones of one kind：成對升級 → `StoneMergeTests.Merge_SameKindRaisesLevel`、`ForgeServiceTests.Merge_ConsumesPairsAndAddsNextLevel`；Lv10 不能合 → `Merge_SingleMaxLevelStoneReportsCannotMerge`、`Merge_CheckRejectsBadQuantityAndUnmergeableStones`；路由與不收錢 → 新增 `ForgeEndpointsTests.MergeStones_Route`。
    - Synthesizing from a recipe：材料每次扣、錢只收成功 → `SynthesisTests.Synthesis_ConsumesMaterialsEvenOnFailure`、`Synthesis_ChargesOnlySuccesses`、`ForgeServiceTests.Synthesis_ConsumesMaterialsAndChargesSuccesses`；錢要夠全部次數 → `Synthesis_CheckRequiresMoneyAndRoomForAllSuccesses`、`Synthesis_RequiresMoneyForAllAttempts`。
    - 新增的 4 個測試直接綠；反向驗證：拿掉 `RequireAuthorization` 時 8 條 401 全紅、鑽孔不扣鑽孔器時 `Drill_Route` 紅，還原後全綠。
- [x] 1.2 配方清單帶成品分類（需求「Recipe list」；design「配方清單加成品分類」）。
  - 先寫失敗測試 `ForgeEndpointsTests.Recipes_ReportResultCategory`：`test-forge-sword` 的 `resultCategory` 是 "Weapon"。
  - 再在 `RecipeResponse` 加 `ResultCategory`。
  - `dotnet build` 重產 `backend/openapi/`，同一個 commit 用 `pnpm generate:api` 重產 `frontend/src/api/schema.ts`（admin 有變化才重產）。
  - 驗證：`cd backend && dotnet test --filter-class "*ForgeEndpointsTests"` 全綠；`cd frontend && pnpm check` 全綠。[after: 1.1]
- [x] 1.3 異類合成回傳得到的精鍊石（需求「Merging refine stones of two kinds」；design「異類合成回傳得到的精鍊石」）。
  - 先寫失敗測試：
    - `ForgeServiceTests.MergeCrossKind_ReportsObtainedStones`：照規格範例「Obtained list」，2 組得到 `test-vigor-refine-stone` ×2，合併成一筆；
    - `ForgeEndpointsTests.MergeCross_ReportsObtained`：回應有 `obtained` 的 `itemId`、`name`、`quantity`。
  - 再實作：`ForgeService.MergeCrossKindAsync` 回 `MergeCrossResult`，`ForgeEndpoints` 回 `MergeCrossResponse`。
  - 重產 `backend/openapi/` 與 `schema.ts`。
  - 驗證：`cd backend && dotnet test --filter-class "*ForgeServiceTests"`、`"*ForgeEndpointsTests"` 全綠。[after: 1.2]

## 2. 前端資料與純模型

- [x] 2.1 前端讀得到成品分類與異類合成的結果（需求「Recipe list」「Merging refine stones of two kinds」）。
  - 先寫失敗測試 `client.test.ts`：
    - `getRecipes_CarriesResultCategory`；
    - `mergeCrossStones_ReturnsObtained`：轉成 `ObtainedItemVo[]` 與 `InventoryVo`。
  - 再改 `RecipeVo` 與 `api.mergeCrossStones`。舊鍛造頁暫時只取 `inventory`。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 1.3]
- [x] 2.2 帳簿架、書籤與裝備格子的純模型（需求「Entering and leaving the forge screen」「Smith and ledger shelf」「Equipment pages」「Forge screen layout」；design「鐵匠台詞與帳簿名稱放前端」「帳簿翻書沿用共用模組」）。
  - 在 `src/game/` 新增鐵舖模型。先寫失敗測試，再實作：
    - `forgeRevealOrigin`：圓心範例表三列；
    - `ledgerScale`、`ledgerTop`：縮放範例表三列；
    - 帳簿順序與名稱、鐵匠台詞表（含「／」換行）；
    - 換本：滑動超過 40px 換、20px 當點擊，旁邊那本換到中間；
    - 書籤：精鍊沒有飾品、鑲嵌有；
    - 格子：身上的在前、背包依序，標籤「裝」「+N」「上限」「1/3」「無孔」與變淡。
  - 驗證：`cd frontend && pnpm check` 全綠。
- [x] 2.3 精鍊卡與鑲嵌卡的純模型（需求「Refine card」「Socket card」「Cards stay open after an action」）。先寫失敗測試，再實作：
  - 精鍊：「+1 → +2」、成功率 101 − 10n、上限、加成合計或「—」、只列持有的下一級精鍊石、沒有時的句子、安全精鍊石、印章停用；精鍊後改選新下一級的石頭。
  - 鑲嵌：孔列、「空孔」、「沒有孔。」、可鑲的魔石與「這件已經鑲了一顆」、「背包裡沒有魔石。」、拆下列與持有數、鑽孔列「孔已滿」與停用。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.2]
- [x] 2.4 配方與精鍊石合成的純模型（需求「Recipe pages」「Recipe card」「Refine stone merge card」）。先寫失敗測試，再實作：
  - 6 個書籤的分類表（防具含頭身手腳、其他含其餘分類）；
  - 配方列：材料「名稱 持有/需要」與紅字、「×q」；
  - 可做次數 min(⌊金錢/1,000⌋, 各材料 ⌊持有/需要⌋)，只算背包；「可做 N／材料不足／金錢不足」與鎖定句；
  - 次數上下限與花費；
  - 精鍊石清單依等級、種類排序；
  - 同類：上限 ⌊持有/2⌋、「已是最高級」；
  - 異類：同級其他種、「Lv 2 起」、「背包裡沒有其他 Lv N 精鍊石。」、上限取兩者較少；
  - 用完時關卡。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.1, 2.2]
  - 實作紀錄：模型在 `src/game/forgeRecipes.ts`。同類合成的結果名稱前端沒有道具表可查，從目前那顆的名稱推（`…LV{n}` → `…LV{n+1}`；`backend/content/items.json` 的 180 顆精鍊石名稱都符合，不符時寫「Lv n+1 精鍊石」）；精鍊石目前沒有內容圖，結果圖用分類佔位圖。精鍊石清單一格一列（同類合成從同一格扣）。可做次數另外以 99 次為上限（同後端）。
- [x] 2.5 結果彈窗、「再一次」與失敗文字的純模型（需求「Result popup」「Do it again」「Waiting and failures」；design「其他結果由前端從回應算」「「再一次」照卡上目前的選擇」「失敗文字」）。先寫失敗測試，再實作：
  - 十種結果的標題、成敗、印章（成／碎／敗）、步驟、明細列；
  - 精鍊擲出值用前後差值，身上與背包裡各一例，照規格範例「魅力 +7」；
  - 圓點最多 20 顆；
  - 「下一次」那行與停用原因表；
  - 鑲嵌、拆下沒有「再一次」；
  - 失敗文字：`BAG_FULL` 依動作帶魔石、成品分類、精鍊石，以及金錢不足、找不到這件道具。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.3, 2.4]

  - 實作紀錄：模型在 `src/game/forgeResults.ts`。圓點照 ForgeFit 的寫法：20 次以內每次一顆，超過 20 次不畫、只寫「成功 S　失敗 F」。同類合成得到的那顆從新背包依推出來的名稱找，用來寫效果與圖。`MISSING_TOOL` 的工具名原本是舊的（拆石器、鑽孔器），review 後改成道具表的名稱（見 6.3 的 review 修正）。

## 3. 設計素材

- [x] 3.1 鐵舖頁的設計素材與色票（design「Design Source」「硬規則」）。
  - 從 `.spectra/design-cache/forge-screen/ForgeFit.dc.html` 列出要用的素材：工坊背景、鐵匠立繪、三本帳簿封面、封面內側、櫃檯與木條等。
  - 已有的沿用（書籤、紙頁、皮扣帶、印章、錢袋、寶石、分類圖示）。新的用 `cd tools/assets && pnpm cli design forge <名稱> <來源圖>` 轉到 `frontend/src/assets/forge/`。
  - 在本任務的實作紀錄記下每張的實際大小；單張超過 200 KB 的調 `--max-width`。
  - 新色碼加進 `src/ui/theme.css`；Pixi 用到的加進 `src/render/palette.ts`，數值與 CSS 一致（`theme.test.ts` 會比對）。
  - `docs/art/README.md` 補鐵舖素材清單。
  - 驗證：`cd frontend && pnpm check` 全綠（含 `theme.test.ts`）。

  - 實作紀錄：新轉 5 張，大小：`workshop.webp` 93,644 bytes、`smith.webp` 104,486 bytes（`--max-width 564`）、`ledger-refine.webp` 52,968、`ledger-socket.webp` 46,880、`ledger-synthesis.webp` 46,424，都在 200 KB 以下。其餘 ForgeFit 用到的 blob 與既有素材逐位元相同（清單寫在 `docs/art/README.md` 的 `forge/` 段）；道具水彩圖是內容圖、線條佔位圖已有 SVG，都不轉。新色碼 19 個加成 `--forge-*`，值與既有變數相同的沿用商店頁與共用變數；翻書沒有用到 Pixi 色票，`palette.ts` 不動。

## 4. 帳簿翻書

- [x] 4.1 帳簿翻書包裝（需求「Ledger book」；design「帳簿翻書沿用共用模組」）。
  - 新增 `src/render/forgeLedgerBook.ts`，用 `createBookFlip` 播開書、闔書、翻頁：
    - 三本各自的封面、內側與紙頁收縮比例（Design Source）；
    - 闔著的位置 (195 − 111s, 上緣, 222s, 340s)。
  - 建立透過 `createPixiHost`，失敗回 null。
  - 先寫失敗測試：
    - `forgeLedgerBook_ReturnsNullWithoutWebGL`；
    - `forgeLedgerBook_DisposesTheFlip`：用假的翻書模組驗證。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.2, 3.1]

## 5. 鐵舖頁

- [x] 5.1 進出、讀取與帳簿架（需求「Entering and leaving the forge screen」「Loading the forge screen」「Smith and ledger shelf」「Forge screen layout」；design「打開時一次讀角色、背包、配方」）。
  - 先寫失敗測試 `src/ui/forge/ForgeScreen.test.tsx` 與 `GameScreen.test.tsx`：
    - 公會前「鐵舖」打開鐵舖頁、不出現舊外殼，圓心照 `forgeRevealOrigin`；
    - 「公會前」收回後城鎮停在公會前，並帶回最新角色；
    - 打開時讀角色、背包、配方；
    - 讀取中金錢不寫字；
    - 帳簿架三本、點旁邊與左右滑換本、短拖是點擊、台詞跟著換。
  - 實作 `frontend/src/ui/forge/` 的鐵舖頁與帳簿架；`GameScreen` 的 `revealed` 加 `forge`（第 2 段）、`facilityViews` 拿掉 `forge`。
  - 圖片預載寫在 `src/ui/stage/screenImages.ts`。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.2, 3.1]

  - 實作紀錄：測試 `ForgeScreen_*` 9 條、`GameScreen_ForgeOpensTheForgeScreen`、`GameScreen_BackFromForgeShowsTheGuildSquareWithTheLatestCharacter`、預載 `ForgeImages_IncludeTheWorkshopSmithAndLedgers`。舊外殼的對照表只剩「出發」（`GameScreen_DepartOpensTheAdventureTab`），原本從鐵舖進舊外殼的兩條改成按出發；舊外殼的背包分頁留給 6.1 刪。點中間那本先接上翻書狀態與 `LedgerBookFactory`（翻開後的書頁在 5.2）。變異確認：拿掉滑動後的 click 防護、拿掉 `forgeImages` 預載、不交回讀到的角色，各自有測試轉紅。dots 的亮色新增 `--forge-dot-on`（同設計 #F0CF8A）；GameScreen 測試把 `forgeLedgerBook` 換成起不來的版本，避免在 jsdom 建 PixiJS。
- [x] 5.2 翻開帳簿、書籤與精鍊（需求「Ledger book」「Equipment pages」「Refine card」「Cards stay open after an action」「Result popup」「Do it again」「Waiting and failures」「Forge scroll hints」）。
  - 先寫失敗測試：
    - 開書台詞、翻開時對話框隱藏、闔書台詞，皮扣帶闔上；
    - PixiJS 起不來時直接切換；
    - 讀取中 6 列空白、沒有書籤；讀取失敗「鐵舖的資料讀不到。」加「再試一次」，按了重讀；
    - 精鍊頁書籤與格子；精鍊卡內容；
    - 送 `refine(inventoryId, stoneInventoryId, useSafeStone)`；
    - 成功與失敗的結果彈窗；「再精鍊」重送同樣的選擇；
    - 到上限時停用並寫「已達上限 +3」；
    - 卡片不關、數字更新；
    - 失敗彈窗；
    - 離開鐵舖時翻書被銷毀。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.3, 2.5, 4.1, 5.1]

  - 實作紀錄：`ForgeLedger_*` 10 條（開書台詞、皮扣帶、沒有 PixiJS、讀取中、讀取失敗重試、精鍊頁不列飾品、格子標籤、換書籤、離開銷毀、格子捲動提示）、`RefineCard_*`／`Refine_*` 9 條（只列下一級、沒有下一級、安全石停用、送出選擇、成功彈窗與卡片前進、失敗、再精鍊到上限、被拒、連線失敗）。書頁框、書籤、標頭、皮扣帶、空白列沿用商店菜單的 `shop-menu*` 樣式；操作卡共用 `ForgeCard`（標頭固定、卡內捲動、頁尾印章），結果彈窗 `ForgeResultDialog` 用共用 `Popup`；鍛造動作走 `ForgeAction`（共用等待，成功換背包、失敗跳失敗彈窗）。新增 `src/ui/bag/categoryIcons.ts`（背包、商店另有一份同樣的對照，之後另做結構整理）。孔在結果彈窗的畫法要魔石顏色，留到 5.3。新色碼 `--forge-safe-on-rgb`、`--forge-dot-empty`、`--forge-tally`、`--forge-rule`（設計的標題細線 #B08850，跟 `--brass` 不同）。變異確認：不送安全石、「再精鍊」不送、不換背包、格子不接捲動，各自有測試轉紅。畫面還沒實機看，6.2 一起對照。
- [x] 5.3 鑲嵌、拆下、鑽孔（需求「Socket card」「Result popup」「Do it again」「Waiting and failures」）。
  - 先寫失敗測試：
    - 鑲嵌頁書籤含飾品、格子標籤；
    - 點空孔、鑲嵌、同種停用；點有魔石的孔、拆下（回收與碎了）；鑽孔（成功與失敗）；
    - 結果彈窗內容；鑲嵌與拆下只有「確定」、鑽孔有「再鑽孔」；
    - 拆下 `BAG_FULL` 的「哎呀，魔石的格子已經滿了……」，魔石還在孔裡；
    - 鑲嵌、拆下後展開的孔收起。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 5.2]

  - 實作紀錄：`SocketLedger_ListsAccessoriesAndTagsHoles`、`SocketCard_*` 4 條（同種停用、沒有魔石、沒孔可鑽、孔滿停用）、`Socket_SendsTheStoneAndCollapsesTheHole`、`Unsocket_*` 4 條（回收、碎了、沒有分離魔石停用、`BAG_FULL` 魔石留在孔裡）、`Drill_*` 2 條（成功再鑽孔到用完、失敗）。孔圖顏色用背包頁的 `socketGem`：模型新增 `holeGems`（格子左下角、卡片的孔列、結果彈窗共用），結果彈窗的孔從 `{filled}` 改成 `{gem}`；魔石列帶 `itemId` 畫內容圖。列上的小印章（鑲嵌、拆下、鑽孔）是 `forge-seal--mini`（42px，同 ForgeFit 的 fk-mini）。新色碼 `--forge-sub-line-rgb`、`--forge-hole-glow-rgb`、`--forge-mini-shadow-rgb`。5.2 提到背包、商店各一份的分類圖示對照，已在結構性 commit（d199076）改用共用的 `categoryIcons.ts`。變異確認：拆下不帶 Stone 分類、鑲嵌後不收起孔、「再鑽孔」不送、送錯孔號、同種不停用，各自有測試轉紅。畫面還沒實機看，6.2 一起對照。
- [x] 5.4 配方合成（需求「Recipe pages」「Recipe card」「Result popup」「Do it again」「Waiting and failures」「Forge scroll hints」）。
  - 先寫失敗測試：
    - 6 個書籤、魔石頁捲動提示只出下緣；
    - 配方列文字、可做次數、鎖定「需完成「玉鋼之力」」與印章停用；
    - 次數鈕與「最多」；
    - 送 `synthesize(recipeId, attempts)`；
    - 結果彈窗（圓點、成功／失敗、得到、用掉、花費、全失敗「合成失敗」）；
    - 「再合成」；
    - 合成後重讀角色、金錢更新；
    - `BAG_FULL` 帶成品分類；
    - 關閉時把最新角色交回。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.4, 2.5, 5.2]

  - 實作紀錄：`RecipeLedger_*` 2 條（六個書籤與「防具」收四個部位、清單只出下緣提示）、`RecipeRow_*` 2 條（數量角標、材料「持有/需要」、可做次數與材料不足；鎖定寫任務、不寫可做）、`RecipeCard_*` 3 條（錢 2,500＋鐵礦 9 最多 2、做不了停用、鎖定停用並寫任務）、`Synthesize_*` 4 條（送次數、結果彈窗、重讀角色後櫃檯與書頁金錢都換新並交回、全失敗、再合成照卡上次數、`BAG_FULL` 寫成品分類）。「關閉時把最新角色交回」照商店做法：合成成功就重讀角色並交回（`onCharacterChange`），讀不到留舊的。配方列名稱（成品、成功率、鎖定的任務）放進 `recipeRow.ariaLabel`。材料照決定 c 只寫名字。卡片標頭共用 `ForgeCard`：先做結構性 commit（198c69e）把它改成收圖與標題。結果彈窗明細列的 key 改用索引（多種材料時第二列起標籤是空字串，原本會撞 key）。新色碼 `--forge-stepper-light`、`--forge-stepper-dark`（次數鈕，同設計 fg-qty）。變異確認：送錯次數、`BAG_FULL` 不帶分類、不交回角色、「最多」不設到上限、「再合成」不送、書籤不篩配方、不重讀角色，各自有測試轉紅。精鍊石書籤在 5.5 接上。畫面還沒實機看，6.2 一起對照。
- [x] 5.5 精鍊石同類與異類合成（需求「Refine stone merge card」「Result popup」「Do it again」「Cards stay open after an action」）。
  - 先寫失敗測試：
    - 精鍊石書籤清單；同類／異類切換；
    - 同類組數與「已是最高級」；異類選對象、「Lv 2 起」、沒有對象的句子；
    - 送 `mergeStones` 與 `mergeCrossStones`；
    - 結果彈窗（異類照 `obtained` 列出）；「再合成」；
    - 用完時卡片關閉。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.4, 2.5, 5.2]

  - 實作紀錄：`StoneLedger_ListsRefineStonesByLevelThenKind`、`MergeCard_*` 4 條（Lv 1 只能同類、異類沒有對象、Lv 10 預設異類、異類預設第一個對象並可換、組數上限取兩種較少的）、`MergeSame_*` 2 條（送組數、卡片留著並照新背包更新；再合成照組數）、`Merge_UsedUpStoneClosesTheCard`、`MergeCross_SendsBothStonesAndListsWhatCameOut`、`Merge_BagFullNamesRefineStones`。精鍊石書籤接在 `RecipeLedger`（一格一列，列名稱放進 `refineStoneRows.ariaLabel`）；選中的那格以 inventoryId 記住。用完時卡片收起、結果彈窗留著（「再合成」停用、寫「精鍊石不夠了」），按「確定」才清掉選取。合成結果列的圖用目前那顆（精鍊石沒有內容圖，都是分類佔位圖）。變異確認：同類送錯組數、異類送錯對象、Lv 10 不預設異類、換不了對象、`BAG_FULL` 不帶分類、「再合成」不送，各自有測試轉紅；「用完後不清選取」只影響清單淡出的樣式（`shop-menu--picking`），照「樣式不寫測試」不另加測試。沒有新色碼（同類／異類切換沿用 `--forge-switch`、`--forge-switch-disabled`）。畫面還沒實機看，6.2 一起對照。

## 6. 舊外殼與收尾

- [x] 6.1 舊外殼拿掉背包分頁與舊鍛造頁（需求 `town-screen`「Facilities open the old tabbed screen」；design「舊外殼拿掉背包分頁」）。
  - 先把 `AdventureScreen.test.tsx`、`GameScreen.test.tsx` 改成新情境：
    - 舊外殼只有「冒險」「技能」；
    - 原本「從公會前開鐵舖」進舊外殼的情境改成「從城門口按出發」。
  - 確認測試紅了，再刪掉背包分頁、`ForgeScreen`、`ForgePage` 與它們的 CSS、測試，以及只有它們用的程式（預期 `bagWidgets` 整檔與它的測試、`game/forge.ts` 裡新畫面不用的函式）。刪之前用搜尋與 `tsc` 確認沒有別處引用，記在實作紀錄。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 5.3, 5.4, 5.5]

  - 實作紀錄：`AdventureScreen_HasOnlyAdventureAndSkillsTabs`（原 `HasNoMissionsTab`，導覽只剩「冒險」「技能」）先轉紅；`OpensAtTheGivenTab` 改成停在技能分頁；刪掉 `BagTabOpensForgeScreen`、`OpenBagReloadsWhenADropPlays`、`OpenBagReloadsAfterASummary`。`GameScreen.test.tsx` 在 5.1 已改成從城門口按出發。刪除前搜尋確認：`src/ui/ForgeScreen.tsx` 只有 `AdventureScreen` 引用；`ForgePage`、`bagWidgets` 只有舊鍛造頁與它們自己的測試引用；舊 CSS 的 class、色碼變數、圖片都沒有別處用到。刪掉 `src/ui/ForgeScreen.tsx`／`.css`／`.test.tsx`、`src/ui/ForgePage.tsx`／`.css`、`src/ui/bagWidgets.tsx`／`.test.tsx`。`game/forge.ts` 只留新畫面用的 VO、常數、`forgeTargets`、`countInBag`，刪掉 `hasTool`、`refinePreview`、`isAtRefineMax`、`refineStoneOptions`、`refineResultText`、`mergeablePairs`、`mergeableStones`、`crossMerge*`、`holeSlots`、`socketStoneOptions`、`canDrill`、`unsocketResultText`、`drillResultText`、`recipeText`、`maxSynthesisAttempts`、`synthesisButtonText`、`synthesisResultText` 與它們的測試。`game/refreshSignals.ts` 的背包訊號只給背包分頁用，一起拿掉（掉落、藥水、捕捉、傭兵、摘要改成不重載；同任務分頁拿掉時的做法），`AdventureScreen` 只剩技能分頁的重載。`tsc -b`、eslint、vitest 全綠（98 檔 1,538 條）。
- [x] 6.2 文件與實機對照。
  - `.claude/skills/ebo-canvas` 的板子表加 ForgeFit（定稿 v68）。
  - 用 `cd frontend && pnpm dev` 與 API 跑起來，在內建瀏覽器以 390×624、390×700、390×780 截圖，對照 ForgeFit。範圍：
    - 帳簿架、開書（逐格看開書與換書籤）；
    - 精鍊卡與精鍊結果、安全石；
    - 鑲嵌選孔、拆下、鑽孔；
    - 魔石書籤捲動、鎖定配方、配方合成結果；
    - 同類與異類合成；
    - 背包滿、讀取失敗。
  - 每一處差異記在本任務的實作紀錄並修正；跟設計衝突的停下討論。[after: 6.1]
  - 實作紀錄（第一輪，2026-12-04）：板子表已加 ForgeFit。以 390×624／700／780 對照 shelf、開書、refine、refineCard、refineMax、socket、socketCard、socketPick、synStone、recipeCard、synRs、mergeSame。修正：
    - 精鍊頁格子左下也畫孔（設計兩頁都畫，原本只有鑲嵌頁）。
    - 精鍊卡成功率改成上下兩行（小字「成功率」11px、數字 20px），低於 50% 用 `--forge-rate-low`，到上限寫「—」；模型新增 `ratePercent`、`rateLow`（測試「成功率拆成數字…」）。
    - 到上限的精鍊卡不放安全精鍊石，改寫「已達上限」（`RefineCard_AtTheMaximumShowsOnlyTheLimit`）。
    - `.forge` 改 `overflow: clip`：焦點落在側邊時整個畫面被捲動 34px（同商店、背包）。
    - 精鍊石列的「持有 n」改一般字重。
  - 照規格、與設計稿不同、保留：配方卡材料寫「需 n × 次數」（規格「Recipe card」；設計寫總數「需 4」）、材料不放圖示（決定 c）；鑲嵌卡「空孔」用 `--umber-faded`（設計是深色彈窗沿用的 #C9B58E，在紙上對比太低）；同類合成的結果列沒有加成範圍（下一級的石頭不在背包時前端沒有它的資料，規格也沒要求）。
  - 開書：封面掀開、放大、紙頁飛過約 2 秒，最後一格是空白紙頁，書頁內容在動畫結束後才出現，同商店菜單。
  - 實作紀錄（第二輪，測試帳號實際操作）：精鍊成功（resWin，沒有下一級石頭時「再精鍊」停用並寫原因、卡片前進到 +1→+2 且寫「背包裡沒有 Lv 2 精鍊石。」）、鑲嵌（resSocket，鑲完孔收起）、同類合成（resSame）都和設計一致。API 停掉時：動作跳失敗彈窗、進鐵舖翻開是讀取失敗頁，API 回來後「再試一次」能讀到。修正：
    - 讀取失敗的「再試一次」疊在句子上：共用 `.seal` 是 absolute 貼底，`.shop__retry` 改排在句子下面、字橫排「再試／一次」（ShopFit、ForgeFit 同一個 `.retry`，商店菜單一起修好）。
    - 帳簿標頭的金錢在讀取中、讀取失敗時留淡色塊（`.shop-menu__money b:empty`，商店菜單同一個設計）。
  - 沒改、另外處理：失敗彈窗的「確定」設計是淺色鈕（ShopFit、BagFit、ForgeFit 都是 `ts-btn pop-ok`），app 共用的 `FailurePopup` 是紅色，影響背包、商店、角色頁，不在這個變更改。背包滿與 Vite proxy 回 500 都走同一個失敗彈窗（proxy 錯誤顯示「發生錯誤，請稍後再試」，真的斷線才是「連線失敗」，有測試）；配方合成沒有材料、沒在實機做，結果彈窗靠 `Synthesize_*` 測試。
- [x] 6.3 `./scripts/check.sh` exit code 0。[after: 6.2]
  - review 修正（2026-12-04，verify／review 的 Warning 與建議全修）：
    - 卡內捲動箭頭在內容變了（展開／收起孔、切換異類）時重算：`ForgeCard` 的重算時機改成內容本身（`SocketCard_ScrollHintFollowsTheExpandedHole`）。
    - 上一次用的精鍊石或異類對象用完、「再精鍊／再合成」改用別種時，那行最後寫「・改用 X」；同一種不寫（`forgeResults.test.ts`「…改用別種時寫出來」兩條）。
    - 工具名稱集中成 `ForgeToolNames`（在 `ForgeTools` 旁），`MISSING_TOOL` 改寫「缺少分離魔石LV1」「缺少劣質打孔石」。
    - 鐵舖的數量改用 `countInBag`，拿掉重複的 `ownedCount`。
    - 補測試：開書動畫播放時點旁邊那本或滑動都不換本（`ForgeScreen_SideLedgerIgnoredWhileTheBookOpens`）。
    - 同類合成結果在新背包找不到那顆時，圖改用原本那顆（不再是空的 itemId）。
  - 第二次 review 修正（2026-12-04，Warning 與建議全修，規格「Do it again」「Recipe pages」一起補）：
    - 上一次開著安全精鍊石、這次沒有了時，「再精鍊」那行最後寫「・沒有安全精鍊石了」（`forgeResults.test.ts` 兩條）。
    - 配方同一種材料寫好幾條時加總，可做次數、缺料紅字都照加總（同後端 `Synthesis.Required`；`forgeRecipes.test.ts`「同一種材料寫兩條時加總」）。
    - 選的精鍊石不在清單時先改選上一次同一種的下一級，異類對象那格不見時先改選同一種的另一格，都沒有才選第一顆。
    - 配方卡拿掉已經沒作用的 `useMemo`（捲動箭頭改成每次重繪重算）。
