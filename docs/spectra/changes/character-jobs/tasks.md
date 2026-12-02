## 1. 後端：轉職與職業清單

- [x] 1.1 轉職不再卸下裝備（需求「A job change only changes the job」、design「轉職不再卸下裝備」）：先把 `JobServiceTests` 的 `JobChange_UnequipsEverything`、`JobChange_UnequipsSupplySlot`、`JobChange_BagFullWritesNothing`、`ChangeJob_RollsBackJobWhenUnequipFails`、`Change_ConflictLeavesEquippedItems` 改寫成新行為的失敗測試（`JobChange_KeepsEquipmentAndSupply`、`JobChange_SucceedsWithFullBag`、`Change_ConflictLeavesJob`），`JobEndpointsTests` 加 `Change_KeepsEquipment`（回 200、裝備欄不變）；再讓 `JobService.ChangeAsync` 只驗證條件、`JobChange.Apply`、寫回角色，移除沒有呼叫端的 `Unequipping.TryReturnAll` 與只給它用的型別、測試（`Unequipping.TryReturn` 留著）。需求「Job change conditions」的拒絕順序與 `JOB_UNKNOWN` 照舊，補 `Change_RejectsInOrder`（範例表四列）。驗證：`cd backend && dotnet test --filter-class "*Job*"` 全綠。
- [x] 1.2 `GET /api/jobs` 帶齊熟練度數值與職業技能（需求「Job list reports every job with its proficiency」「Job list carries each job's skills」、design「`GET /api/jobs` 帶齊熟練度數值與職業技能」）：先寫失敗測試 `List_CarriesProficiencyValue`（戰士 2,450 → `proficiency` 2,450、`proficiencyPercent` 70；沒當過的 0）、`List_CarriesJobSkillsWithLevels`（正式內容：戰士的爆氣 `maxLevel` 10、`level` 6、10 個 `levels`；防禦心得 `level` 0、前置爆氣 3）、`List_NeverHeldJobListsAllSkills`，`JobEndpointsTests` 的 `List_CarriesSkillsWithoutReasons`；再擴充 `JobOption`、`JobService.ListAsync`（技能順序 `content.SkillsOf`，數值列用 `SkillSummary.RowsOf`）、`JobEndpoints`、`Contracts.cs`（新型別名避開 `JobSkillResponse`、`LearnableSkillResponse`），`dotnet build` 重產 `backend/openapi/`。驗證：上述測試綠；實測 `GET /api/jobs` 回應大小記在本任務紀錄。
  實作紀錄：正式內容（12 職、76 個技能）實測 `GET /api/jobs` 未壓縮約 131,828 bytes、gzip 約 8,253 bytes；nginx 與 API 都沒開壓縮。使用者 2026-12-02 決定接受現況。

## 2. 內容圖與設計素材

- [x] 2.1 `tools/assets` 認得三個新類別（需求「Content image categories and output specifications」「Missing image report」、design「內容圖新增三類」）：先寫失敗測試——`process` 的 `job-scenes`（1468×472 → 734×236 無透明、cover）、`job-backgrounds`、`job-seals`（88% 置中、透明）規格；`missing` 的 job-seals 只列沒有 `parentId` 的職業（4 個）、job-scenes／job-backgrounds 列全部職業；`job-seals job-10` 不帶 `--dry-run` 時拒絕；再改 `tools/assets/src/process.ts`、`missing.ts`、`preview.ts`、`cli.ts` 的類別清單。驗證：`cd tools/assets && pnpm check`。
- [x] 2.2 前端認得三個新類別（需求「Content manifest」）：先寫失敗測試——清單格式檢查接受 `job-scenes/job-10`、`job-backgrounds/…`、`job-seals/…`；`contentAssets` 缺圖時回各類佔位圖；再把三類加進 `frontend/src/render/contentAssets.ts` 的 `ContentCategories` 與佔位圖表，新增 `frontend/src/assets/placeholders/job-scenes.svg`、`job-backgrounds.svg`、`job-seals.svg`（顏色用 theme 的值，同其他佔位圖）。驗證：`cd frontend && pnpm check`。 [after: 2.1]
- [x] 2.3 匯入職業圖到 R2（design「內容圖新增三類」）：從 `.design-work/canvas/project/HomeJ.dc.html` 的 `jobVals()` 取 `ICON`／`SCENE`／`BG`／`SEAL` 的 blob（原檔 `.design-work/assets/<id>.*`，鍵 warrior→`job-6` … beastmaster→`job-17`），先全部 `pnpm cli import <類別> <鍵> <檔> --dry-run` 看預覽與檔案大小，超過上限時回頭調規格並更新 design 與 spec；再正式匯入 8 張 `job-icons`（job-10～17）、12 張 `job-scenes`、12 張 `job-backgrounds`、4 張 `job-seals`（job-6～9）。驗證：`pnpm cli missing job-icons`、`job-scenes`、`job-backgrounds`、`job-seals` 都是全數有圖；`frontend/src/assets/content-manifest.json` 多 36 筆；檔案大小記在本任務紀錄。 [after: 2.1, 2.2]
  實作紀錄：2026-12-02 匯入 36 張，清單 52 → 88 筆，四類 `missing` 全數有圖。實測大小（bytes）：Class II 圖示 2,048～3,918；場景 20,424～37,758；背景 55,770～104,930（原上限 81,920 會讓 4 張降品質、獸師降到 60 仍超過，上限改 122,880，design 與 spec `content-assets` 已同步，12 張都是品質 75）；章 6,488～10,450。
- [x] 2.4 匯入職業頁的設計素材：用 `pnpm cli design character <名稱> <來源>` 匯入公會大廳背景 `152ce6e1`、Class 盾形籤一般 `feb6bad9`／選中 `88fba3ec`、羊皮紙撕邊頂條 `aa355c60`、紙身 `e71193b8`、深色資訊框 9-slice `e169ed87` 到 `frontend/src/assets/character/`；`docs/art/README.md` 的 `character/` 表補這幾張與 blob id，內容圖規格表補三個新類別（同 design 的表）。驗證：檔案存在、README 表與檔名一致、`pnpm check` 通過。

## 3. 前端資料與純函式

- [x] 3.1 職業英文名與介紹集中到 game 層（design「職業英文名與介紹集中到 game 層」，結構性部分單獨 commit）：先做結構性搬移——新增 `frontend/src/game/jobTexts.ts`（`jobTexts`，一階 4 職照搬 `ui/create/flavor.ts` 的 `english`、`description`），`flavor.ts` 只留 `role`、`line`，`JobBook`、`CreateScreen` 改讀 `jobTexts`；建角相關測試前後都綠，以 ♻️ refactor commit。再寫失敗測試 `jobTexts_CoversEveryJob`（正式內容 12 職都有英文名與介紹），補上 Class II 8 職（HomeJ `EN`、`DESC`）。驗證：`pnpm check`。
- [x] 3.2 前端讀得到職業清單的新欄位：`pnpm generate:api` 重產 `frontend/src/api/schema.ts`；先寫失敗測試（`src/api/skillData.ts` 的職業轉換：`proficiency`、`skills` 的 `level`、`levels[].rows` 的 kind／text、`prerequisite`、`icon` null），再擴充 `JobChoiceVo` 與新的技能 VO 型別、`src/api/` 的轉換。驗證：`pnpm check`。 [after: 1.2]
- [x] 3.3 職業頁的資料由純函式算（design「職業頁的資料由純函式算」；需求「Job list」「Job detail」）：在 `frontend/src/game/jobPages.ts` 先寫失敗測試再實作——`jobTiers`（I～V、開放到內容最高 tier、`CLASS II・正式`）、`jobRow`（標籤 `現職`／`Lv 150 解鎖`／`條件未達`、小籤照需求「Job list」範例表四列、熟練度文字）、`jobDetail`（成長 `+min–max` 與最高項、按鈕 `目前職業`／`還有 N 項條件未達成`、職業技能 `Lv N / M`／`未學・最高 Lv M` 與每級行、進階路線或轉職條件 ✓／✕ 與「目前 / 需求」）、`jobSealKey`（Class II 用一階祖先）、`bustOffset`（頭中心表、沒有的職業 0）、`jobChangedPopup`、`jobChangeFailureText`（用 `jobReasonText`，未知或沒回應「連線失敗」）。驗證：`pnpm check`。 [after: 3.1, 3.2]

## 4. 角色頁的職業列表、詳細與轉職

- [x] 4.1 角色頁讀入職業清單、登記證「轉職」打開職業列表（需求「Loading and load failure」「Registration card and portrait」「Job list」、design「職業頁是角色頁裡的覆蓋層」）：先寫 `CharacterScreen.test.tsx` 失敗測試——讀入送七個請求、`/api/jobs` 失敗整頁讀取失敗、再試一次重送七個；按「轉職」列表滑入、停在目前職業的 Class、「角色」關掉；切 Class III 顯示敬請期待；鎖定列的標籤與小籤；學技能成功後重讀職業。再實作 `ui/character/JobList.tsx`、`CharacterScreen` 的 `jobView` 狀態，移除 `onOpenJobChange` 與 `GameScreen` 的 `openShell("skills", "bag")` 接線。驗證：`pnpm check`；`CharacterScreen.test.tsx` 的 `JobChangeButtonCallsBack` 改成新行為。 [after: 2.2, 2.4, 3.3]
- [x] 4.2 職業詳細（需求「Job detail」）：先寫失敗測試——目前職業按鈕 `目前職業` 停用、一階列進階路線、鎖定的二階 `還有 2 項條件未達成` 與 ✕ 條件、點開技能顯示每級行且目前等級亮、「職業列表」回到該職業的 Class、詳細裡的列可再打開別的職業；再實作 `ui/character/JobDetail.tsx` 與 CSS（照 Design Source：sticky 立繪、羊皮紙蓋上、浮水印章、深色資訊框）。驗證：`pnpm check`。 [after: 4.1]
- [x] 4.3 從職業詳細轉職（需求「Job change from the job detail」、design「轉職的回饋」）：先寫失敗測試——成功時等待墨點收掉後角色、技能、職業都換新，詳細的按鈕變 `目前職業`，跳 `轉職成功`（名字、`Class II・正式`、立繪或立繪待補）；重讀技能或職業失敗時留舊的、不跳失敗彈窗；`LEVEL_TOO_LOW` 顯示 `等級不足`；沒回應 `連線失敗`；等待中擋住第二次按下。再實作 `ui/character/JobChangedPopup.tsx` 與 `CharacterScreen` 的轉職流程。驗證：`pnpm check`。 [after: 4.2]

## 5. 舊外殼與收尾

- [x] 5.1 舊外殼技能分頁只留技能欄（需求「Facilities open the old tabbed screen」、design「舊外殼技能分頁只留技能欄」）：先寫失敗測試 `SkillsScreen_ShowsOnlySkillSlots`（沒有職業清單、「轉職」、「學習」，有五個欄位與「儲存欄位」）與 `AdventureScreen` 的對應測試；再從 `SkillsScreen` 拿掉學技能、轉職、職業清單與相關錯誤文字（API 只剩 `getSkills`、`setSkillSlots`、`getMyCharacter` 視需要），移除 `AdventureScreen` 的「你轉職為 X。」戰報與 `AdventureScreen_JobChangeUpdatesTopBarAndLogs`。驗證：`pnpm check`。 [after: 4.3]
  - 實作紀錄：SkillsScreen 只收 `api`（`getSkills`、`setSkillSlots`）與 `refreshSignal`，不再收角色；`game/skills` 拿掉只給舊技能分頁用的 `timingText`、`learnReasonText`、`unmetLearnTexts`、`unmetJobTexts`、`markCurrentJob` 與 `LearnConditionText.wrongJob`，連同測試與用不到的 CSS。`AdventureScreen_CharacterChangeIsReported` 原本靠舊外殼轉職，改用移動地區驗證；技能分頁的載入測試改看 `getSkills` 與「儲存欄位」。
- [x] 5.2 實機確認：本機起 API 與前端，用 624／700／780 三種高度看職業列表（Class I、II、III）、詳細（目前職業、可轉、鎖定、立繪待補）、轉職成功與失敗彈窗，逐格截圖對照 CharacterFit；轉職後確認裝備仍在（舊外殼背包）。驗證：截圖與發現的修正記在本任務紀錄。 [after: 2.3, 5.1]
  - 實作紀錄（2026-12-02）：本機 API＋前端（5175），測試角色戰士男、Lv 150、戰士熟練 3500、術士 820、盜賊 240，裝備武器 item-1823；624／700／780 逐格截圖對照 `.design-work/shots/cf2-*`。
    - 列表 Class I（list1）、Class II（list2，等級未達時籤為「Lv 150 解鎖」、達到後為「條件未達」＋前置熟練小籤）、Class III 敬請期待（list3）三種高度都與板子一致。
    - 詳細：目前職業（detailCur）、可轉＋立繪待補（狂戰士、騎士，對照 detailNoArt）、條件未達（魔導師，對照 detailLock；捲到底有轉職條件 ✓／✕ 與前一階職業列）一致；捲動時「職業列表」返回鈕疊在內容上，板子 `.jb .back` z 5 高於捲動區 z 2，照板子。
    - 轉職失敗：先把等級改回 100 再按騎士「轉職」，彈出「等級不足」（changeNgLv）一致；轉職成功：騎士（立繪待補，changeOk）、術士、戰士（有立繪，changeOkArt）一致，按確定後詳細改成「目前職業」。
    - 轉職三次後資料庫 `character_equipment` 仍是 Weapon item-1823，舊外殼「背包 → 裝備」顯示「爆氣火斧 +0」；舊外殼「技能」分頁只剩欄位 1～5 與「儲存欄位」。
    - 修正：R2 立繪是 800×1200 畫布（人物 y 80～1180），板子用裁到人物邊緣的原圖，同高時人物小約 8%、偏下約 31px（列表大頭、詳細、彈窗都是）；改成照板子排人物框、再把畫布放進框（`render/portraitFigure.ts`、`ui/PortraitFigure.tsx`，df4714a）。角色頁登記證旁立繪同樣問題，使用者決定之後另做（`.spectra/todos.json`）。
    - 騎士這類淺色場景上「立繪待補」字看不清楚：請 EBO-design 改板子，CharacterFit v46 加了文字陰影與字後的放射暗影，照 v46 更新 `.job-changed-popup__pending`，騎士場景實機確認讀得清楚。
    - 技能圖示 R2 目前 0／76，技能卡顯示佔位圖，不屬這個變更。
- [x] 5.3 `./scripts/check.sh` exit code 0。 [after: 5.2]
