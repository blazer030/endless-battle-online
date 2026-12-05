## 1. 資料與轉換層

- [x] 1.1 前端讀得到 `adventure-screen-api` 的新資料（design「Implementation Contract」的介面）。開始前先確認 `adventure-screen-api` 已完成、`frontend/src/api/schema.ts` 已有 `/api/adventure/offline`；沒有就停下回報。
  - 先寫失敗測試，一次一條，再實作：
    - `frontend/src/api/adventureData.test.ts`：`summary` 轉出 `rests`、`restCost`、`restPenalties`；`encounter` 轉出 `monsterLevel` 與 `petGuard`（沒帶寵物為 `null`）；offline 回應轉成 `AdventureOfflineVo`（`AdvanceVo` 的欄位加 `offline` 的七個欄位）；`offline` 缺欄位時丟 `ParseError` 並指出路徑。
    - `frontend/src/api/worldData.test.ts`：地點與小地區都轉出 `monsters`（`monsterId`、`name`、`level`、`frequency`），`frequency` 不是 `Common`／`Rare` 時丟 `ParseError`。
    - `frontend/src/api/client.test.ts`：`enterAdventure()` 送 `POST /api/adventure/offline`。
  - 驗證：`cd frontend && pnpm check` 全綠，舊冒險頁照常編譯。

## 2. 純模型

- [x] 2.1 [after: 1.1] 離開期間摘要的純模型（需求「Offline summary popup」；design「離線摘要的門檻與內容放純模型」）。新檔 `frontend/src/game/offlineSummary.ts`，門檻 `OfflineSummaryMinimumSeconds = 600` 放 `frontend/src/motion/timings.ts`。
  - 先寫失敗測試 `offlineSummary.test.ts`，一次一條：`awaySeconds` 599 不顯示、600 顯示；0 場戰鬥且沒有傭兵戰報不顯示；標題時間與「敗＝敗場減逃跑」照規格的範例表四列；沒升級不出等級列；獲得為 0 的列省略；花費三種列（住宿次數與金額、金額 0 不寫金額、付不起住宿、用掉恢復道具）；道具照順序與「背包滿，丟掉 N 件」；任務「p/r」與「達成」；捕捉「N 隻」；傭兵段與「次數用完，已解僱」；沒有內容的段不出現（規格情境「Twelve minutes away」的整份結果）。
  - 驗證：這些測試全綠。
- [x] 2.2 [after: 2.1] 舞台狀態與效果照新稿（需求「Battle presentation」「Status box」；design「舞台狀態與效果留在 stageModel」）。`StageState` 加 SP、怪物名稱與等級、寵物代擋量與上限、NPC 名字與台詞、休息牌（倒下或住宿、倒數秒數、付費文字）；`StageEffect` 換成新稿的種類；這一項先加新的、舊畫面還在用的先留著，舊種類在 6.1 刪。
  - 先寫失敗測試 `stageModel.test.ts`，一次一條：遭遇帶出名稱、等級、滿血與 `petGuard`；主角技能事件把 SP 設成 `manaPointsAfter`；喝藥加 HP／SP 且不超過上限；寵物代擋把代擋量設成 `guardAfter`、`retired` 時寵物退場；主角戰敗後的住宿是「倒下了」＋倒數秒數＋「休息後回到 小地區（沒有就地點名）」；沒戰敗的住宿是「旅館休息」＋「付了 N 金錢」／「付不起，經驗減少」／免費時沒有第二行；NPC 有台詞與沒台詞；任務達成的條件沿用現有判斷（`Completed`、不需交付、`SkillTooLow` 為否）；各事件對應的效果種類（主角出手、怪物出手、落空沒有數字、技能牌、升級、逃跑、膠著、掉落逐一、任務與捕捉緞帶）。
  - 驗證：新測試全綠，既有 `stageModel.test.ts` 的斷言只因種類改名而調整、行為不變。
- [x] 2.3 [after: 2.2] 戰報句子與分頁（需求「Battle log」；design「文字與常數放前端」）。
  - 先寫失敗測試 `battleLog.test.ts`：主角攻擊句是「你攻擊史萊姆，造成 74 點傷害。」（沒有空白）；逃跑句是「收尾者 逃跑成功。」（補句號，並釘住角色名稱有傳進來——延後清單「逃跑戰報的角色名稱沒有接線測試」）；新函式依分頁（全部／掉落／觸發）篩行、順序不變。
  - 驗證：測試全綠。
- [x] 2.4 [after: 2.3] 地點條與地圖的純模型（需求「Location bar and area pass」「Map and moving」；design「文字與常數放前端」）。放 `frontend/src/game/world.ts`。
  - 先寫失敗測試 `world.test.ts`，一次一條：通行中「禁區通行剩 N 分」（無條件進位，24 分 10 秒 → 25）、到期「通行證已到期」、非禁區或同地點不同狀況不顯示的既有規則（延後清單「通行倒數的判斷寫在畫面裡」，判斷從畫面搬進來）；面板的通行列四種狀態與「前往」的啟用與文字（規格的表）；打開目前地點時預選自己的小地區、其他地點預選第一個；「目前所在」與「目前在這裡」；到期且人在裡面時同一個小地區也能前往；怪物清單與標題跟著選的小地區（沒有小地區用地點的清單、標題「出現的怪物」）；地圖預設停在目前地點所屬的大陸。
  - 驗證：測試全綠；舊的 `placeAccess`、`passStatus` 在 6.1 一起刪。
- [x] 2.5 [after: 2.4] 冒險設定的步進與數值文字（需求「Adventure settings sheet」）。放 `frontend/src/game/settings.ts`。
  - 先寫失敗測試 `settings.test.ts`：步進照規格範例表十列（每格 5、非 5 的倍數往該方向對齊、0 與 −1 之間、上下限）；到上下限時不能再按；數值文字（「略過」「不用藥」「未滿」「不逃跑」「N%」）；產生要送出的整份設定（只換被按的那一項）。
  - 驗證：測試全綠。
- [x] 2.6 [after: 2.5] 技能列與技能欄位的純模型（需求「Skill rail」「Skill slot sheet」；design「技能欄位的候選來自技能總覽的職業清單」）。放 `frontend/src/game/skills.ts`。
  - 先寫失敗測試 `skills.test.ts`：印章文字（技能名前兩字、空欄「空」）；提示內容（名稱、Lv、`summary`）；候選依職業分組、只列已學且類型相符、排除目前這一格、在別格的帶「欄位 N」；空清單四種文字；點卡片後的欄位（原本在別格的那一格清空）；卸下後的欄位；送出前用 `validateLoadout` 檢查。
  - 驗證：測試全綠。
- [x] 2.7 [after: 2.6] 版位與展開圓心（需求「Adventure screen layout」「Entering and leaving the adventure screen」）。新檔 `frontend/src/game/adventureScreen.ts`。
  - 先寫失敗測試 `adventureScreen.test.ts`：`adventureRevealOrigin` 在 624／700／780 是 (300, 510)／(300, 586)／(300, 666)；戰報高、狀態框 top、舞台圖高、地面線照規格範例表三列。
  - 驗證：測試全綠。

## 3. 素材

- [x] 3.1 冒險頁的設計素材與色票（design「Design Source」「硬規則」）。兩張示意圖（主角、怪物）與稿子沿用、但 `frontend/src/assets/` 還沒有的素材，用 `tools/assets` 的 `design` 指令轉成 `frontend/src/assets/adventure/*.webp`；稿子的色碼對不到現有變數的才加進 `frontend/src/ui/theme.css`；`frontend/src/ui/stage/screenImages.ts` 加 `adventureImages()`，並在 `GameScreen` 的預載清單裡。
  - 先寫失敗測試 `screenImages.test.ts`：`adventureImages()` 包含兩張示意圖與地圖底圖。
  - 驗證：測試全綠、`theme.test.ts` 全綠；`grep -rnE "#[0-9A-Fa-f]{3,8}\b" frontend/src/ui/adventure` 除了淡出遮罩漸層的 `#000` 以外沒有結果（色碼只在 `theme.css`）。

## 4. 輪詢

- [x] 4.1 [after: 2.7] 進頁面先結算、之後才輪詢（需求「Settling on entry and polling」「Town makes no adventure requests」；design「進頁面先打 offline，回來前不輪詢」「移動後丟掉舊回應」）。改 `frontend/src/ui/useAdventureLoop.ts`，回傳離開期間的回應與「移動完成」時要呼叫的函式。
  - 先寫失敗測試 `useAdventureLoop.test.tsx`，一次一條：掛載只送一次 offline、回應前不送 advance；offline 成功後過一個間隔送 advance；隱藏時不送、變可見時送 offline；offline 失敗（非 409）下一輪重送 offline、不送 advance；409 不顯示錯誤；移動前送出的 advance 在移動後才回來時整包丟掉；卸載後不再送。
  - 驗證：測試全綠。
  - 實作紀錄（2026-12-05 驗證後修正）：
    - 第 2 項：設定存檔前直接送 advance，繞過了輪詢的「離開期間結算前不送 advance」。改成整頁只有 `useAdventureLoop` 的 `send` 決定送哪個請求（有請求在路上就等它、還沒結算送 offline、結算過送 advance），設定改呼叫它交出的 `settle`；畫面不變，齒輪照常可按（`AdventureSettings_BeforeOfflineSettles_WaitsForItInsteadOfAdvancing`、`adventureLoop_SettleWaitsForTheOfflineInFlight_InsteadOfAdvancing`、`adventureLoop_SettleAdvancesOnceOfflineHasSettled`）。
    - 第 4 項：讀取中移動，offline 回來時世代已變就整個 return，沒記下已結算、也不給摘要。改成世代變了只略過排進播放佇列與 `onResponse`，已結算與 `offline` 照常記錄，下一輪送 advance（`adventureLoop_OfflineResponseSentBeforeAMove_SettlesButQueuesNothing`，取代原本斷言摘要為空的 `adventureLoop_DropsAnOfflineResponseSentBeforeAMove`；`AdventureMap_MovingWhileLoading_StillShowsTheOfflineSummary`）。

## 5. 冒險頁

- [x] 5.1 加成圖示列可以放在冒險頁（design「加成圖示列沿用城鎮的元件」）。結構性變更：把 `TownBonuses` 裡綁城鎮版位的部份改成由外層決定，行為不變；單獨以結構性變更 commit。驗證：`TownScreen.test.tsx` 不改斷言而全綠。
- [x] 5.2 [after: 5.1, 4.1, 3.1] 進出、外框、讀取與連線狀態（需求「Entering and leaving the adventure screen」「Adventure screen layout」「Location bar and area pass」「Loading and connection states」）。新資料夾 `frontend/src/ui/adventure/`；`GameScreen` 的 `revealed` 加 `adventure`（第 0 段、圓心 `adventureRevealOrigin`），這一項起「出發」打開新畫面，舊外殼的檔案先留著、不再被引用。
  - 先寫失敗測試 `ui/adventure/AdventureScreen.test.tsx` 與 `GameScreen.test.tsx`：「出發」打開冒險頁、沒有分頁列；「城鎮」收回後城鎮在城門口並帶回最新角色；較早那次打開的回應不蓋掉較新的角色；地點條「地點・小地區」與禁區第二行（倒數不靠新回應）；點地點條開地圖、點齒輪開設定；加成圖示列；第一個回應前金錢與數字空白、沒有怪物、返回可按；連線不穩膠囊出現與消失、409 不出現；讀取與膠囊有無障礙宣告（`LoadingStatus`、`HiddenAlert`）。
  - 驗證：測試全綠；原本 `GameScreen.test.tsx` 裡走舊外殼的案例改成對應新畫面。
  - 實作紀錄（2026-12-05 驗證後修正）：
    - 第 5 項：加成列在面板開著時卸載，關面板就重讀 `getBuffs`、`getInn`，讀回來前空著。改成一直掛著，面板開著時用 `TownBonuses` 新加的 `hidden` 藏起來（`AdventureScreen_KeepsTheBonusRowLoaded_AcrossASheet`）。
    - 第 6 項：讀取中空欄印章仍顯示「空」（CSS 用 `:not(.adventure-seal--empty)` 只藏了有技能的字）。改成 `AdventureSkillRail` 收 `loaded`，第一個回應前所有印章不輸出文字；原本只用來藏字的 CSS 規則與 `adventure-status--loading` 已沒有作用，一併刪除（`AdventureScreen_BeforeTheFirstResponseNumbersAreBlankAndBackWorks` 加了印章空白的斷言）。
- [x] 5.3 [after: 5.2] 狀態框與技能列（需求「Status box」「Skill rail」）。打開時讀 `GET /api/skills`；讀不到時印章空白、點了不開面板。
  - 先寫失敗測試：名字、職業、Lv、金錢千分位、三條的「目前 / 上限」；金錢在獎勵播出時才變；SP 跟著主角技能事件；印章兩個字與「空」；主角施展時該格發光（class）；滑過與長按出提示、內容是名稱 Lv 與條件句；沒有冷卻數字。
  - 驗證：測試全綠。
  - 實作紀錄（2026-12-05）：
    - 長按門檻 500 毫秒（`LongPressMilliseconds`，`timings.ts`）。設計稿只寫「滑過（電腦）或長按（手機）出提示泡泡」，沒給時間；500 毫秒是常見的長按門檻，主 session 2026-12-05 決定採用。
    - 印章發光 0.8 秒（`SkillSealGlowMilliseconds` ＝ `AdventureRoundMilliseconds`），維持「這一回合」的長度，由新稿事件間隔推算；主 session 2026-12-05 確認。
    - 長按行為有測試：500 毫秒內放開不出泡泡（`AdventureSkillRail_ReleasingBeforeTheHoldShowsNoTooltip`）、手指移開不出泡泡（`AdventureSkillRail_MovingOffTheSealBeforeTheHoldShowsNoTooltip`）、放開後泡泡收起且長按後那一下點擊不開技能欄位（`AdventureSkillRail_PressAndHoldShowsTheTooltipWithoutOpeningTheSheet`）。手指移開原本不會取消計時：觸控按下時指標鎖在印章上、收不到 `pointerleave`；改成按下時放開鎖定，移開就取消計時並收起泡泡。
- [x] 5.4 [after: 5.3] 舞台：一般戰鬥（需求「Battle presentation」；design「舞台改用 DOM，移除 Pixi 對戰舞台」）。DOM 舞台：背景（`contentAssets` 的戰鬥背景）、共用主角圖朝右、共用怪物圖朝左、名牌（名稱、Lv、HP 條）、出手與被打、落空、技能牌、掉落逐一飄起、升級。動畫時長放 `frontend/src/motion/timings.ts`。
  - 先寫失敗測試 `ui/adventure/AdventureStage.test.tsx`：名牌顯示名稱、「Lv 2」與滿血；不同職業、不同怪物都是同一張圖；被打後 HP 條與傷害數字；落空沒有數字；技能牌寫技能名；兩件掉落依序出現；升級顯示「升級！」；第一場遭遇前與通行證到期時沒有怪物與名牌。
  - 驗證：測試全綠（位置、顏色不測）。
- [x] 5.5 [after: 5.4] 舞台：其餘狀態（需求「Battle presentation」）。倒下與住宿牌（倒數）、逃跑、膠著、喝恢復道具、寵物（名牌、代擋量條、「擋 N」、退場）、寵物攻擊的第二個數字、NPC 名牌與對話泡泡、任務達成與捕捉成功緞帶（3 秒）。
  - 先寫失敗測試：規格情境「Defeat then rest」「Paid and unpaid rests」「Pet guard bar」「NPC without a message」各一條，另加逃跑、膠著、喝藥（HP、SP、兩者）、緞帶 3 秒後消失、任務只完成一部份不出緞帶。
  - 驗證：測試全綠。
  - 實作紀錄（2026-12-05 驗證後修正）：
    - 第 3 項：主角、怪物、寵物的外框 `key` 綁出手提示的編號，提示 0.8 秒過期時 key 變回 0、整個外框重掛，倒下、逃跑、退場的淡出從頭再播。改成外框不換 key、帶倒下／逃跑／退場的 class；出手的前衝放進內層 `adventure-figure`，只有內層換 key（`AdventureStage_KeepsTheSameNode_AfterTheAttackCueExpires`，倒下、逃跑、寵物退場三種）。
    - 主 session 實機發現：舞台狀態只在遭遇時重設，後端的住宿與 NPC 前面沒有遭遇，倒下→住宿→NPC 時主角仍躺著、「倒下了」牌蓋住 NPC 名牌，逃跑→住宿／NPC 時主角不見。改 `applyToStage`：`npc` 跟遭遇一樣收掉休息牌、倒下、逃跑與怪物倒下；`rest` 收掉逃跑（倒下後的住宿仍躺著）。後端迴圈裡其他事件（獎勵、捕捉、任務、升級）只跟在同一場的勝場或膠著後面，不會接在逃跑或倒下後，不用改（`applyToStage_Npc_ClearsTheLastFightLikeAnEncounter`、`applyToStage_RestAfterEscape_BringsTheHeroBackStanding`、`AdventureStage_StandsTheHeroUp_WhenARestOrNpcFollowsWithoutAnEncounter`）。
- [x] 5.6 [after: 5.5] 戰報（需求「Battle log」）。三個分頁、新的在上、最多 200 行、區內捲動、四種 kind 的 class。
  - 先寫失敗測試 `ui/adventure/AdventureLog.test.tsx`：規格情境「Tabs filter by kind」「Newest on top」；超過 200 行丟最舊的；行首沒有回合數。
  - 驗證：測試全綠。
- [x] 5.7 [after: 5.6] 地圖與移動（需求「Map and moving」「Waiting and failures」；design「移動後丟掉舊回應」）。
  - 先寫失敗測試 `ui/adventure/AdventureMap.test.tsx`：規格的七個情境各一條（目前地點的面板、切小地區、移動成功、沒鑰匙、到期再進入、沒有小地區、讀取失敗再試）；另加：讀取中沒有圖釘；移動成功後舞台沒有怪物、未播的戰鬥丟掉、「已前往 …」3 秒後消失；移動失敗（`RESTRICTED`）出失敗彈窗、地圖不關；等待時「前往」不變灰。
  - 驗證：測試全綠。
- [x] 5.8 [after: 5.7] 冒險設定（需求「Adventure settings sheet」「Waiting and failures」；design「按了就存：先推進再送設定」）。
  - 先寫失敗測試 `ui/adventure/AdventureSettings.test.tsx`：三種攻擊方式與五個門檻；沒有「儲存」鈕與說明文字；按一下先送 advance 再送整份設定（值照步進）；advance 回 409 仍然送設定；成功後面板不關、顯示新值；失敗時退回原值並出失敗彈窗「連線失敗」；上下限的鈕停用；0.2 秒回來不出墨點。
  - 驗證：測試全綠；旅館頁的住宿門檻測試不改斷言而全綠。
  - 實作紀錄（2026-12-05 驗證後修正）：
    - 第 1 項：存檔成功只通知外層，畫面自己的 `playback` 與 `shown` 沒更新，關掉再開面板與下一次存檔都用舊值。改成照 `moved()` 的做法：`playback.confirm`、`setShown(playback.displayedCharacter)`，再交給外層（`AdventureSettings_SavedValueSurvivesReopeningAndTheNextSave`）。
- [x] 5.9 [after: 5.8] 技能欄位（需求「Skill slot sheet」「Waiting and failures」；design「技能欄位的候選來自技能總覽的職業清單」）。
  - 先寫失敗測試 `ui/adventure/AdventureSkillSlot.test.tsx`：規格的五個情境各一條（候選符合類型、裝上會搬移、卸下、空清單文字、失敗退回）；另加卡片內容（名稱、Lv n/最高、描述、發動與消耗列）、依職業分組的標題。
  - 驗證：測試全綠。
- [x] 5.10 [after: 5.9] 離開期間摘要彈窗（需求「Offline summary popup」）。
  - 先寫失敗測試 `ui/adventure/OfflineSummary.test.tsx`：規格情境「Twelve minutes away」「Short absences show nothing」「Nothing happened while away」「Confirm closes the popup」；回到前景再結算一次、離開夠久時再跳一次；彈窗開著時後面的戰鬥照常播（戰報有新行）。
  - 驗證：測試全綠。

## 6. 移除舊外殼與收尾

- [x] 6.1 [after: 5.10] 移除舊外殼與 Pixi 對戰舞台（需求 `town-screen`「Facilities open the old tabbed screen」的移除；design「舞台改用 DOM，移除 Pixi 對戰舞台」「舞台狀態與效果留在 stageModel」）。刪除提案 Impact「Removed」列的檔案、`GameScreen` 的 `shell` 相關程式、`stageModel` 與 `world` 裡只給舊畫面用的匯出、不再使用的 `timings` 常數與 `theme.css` 變數（確認沒有其他畫面引用才刪）。
  - 驗證：`grep -rnE "WorldPanel|SettingsPanel|SkillsScreen|PixiStage|StageRenderer|StageErrorBoundary" frontend/src` 沒有結果；`cd frontend && pnpm check` 全綠。
- [x] 6.2 [after: 6.1] 文件。`docs/superpowers/specs/2026-10-23-deferred-backlog.md` 刪掉已處理的條目（移動前送出的輪詢、通行倒數的判斷、`WorldPanel` 的 `new Date()`、移動後舊怪物的血條、逃跑名稱接線測試、技能頁草稿測試、補給 −1／0 的說明），「背景重載與使用者操作沒有先後保護」只留背包頁那一半，「改設定、喝密藥時先結算」改寫成只剩喝密藥。`CLAUDE.md` 的結構說明與遊戲前端規則 2、3 裡關於舊畫面（375×667、舊畫面色彩變數）的句子，先用 grep 確認還有沒有畫面在用，沒有才改寫，有就保留並在回報中列出。
  - 驗證：延後清單不再有上述條目；`CLAUDE.md` 的敘述與 `frontend/src` 的現況一致。
- [x] 6.3 [after: 6.1] 實機對照（design「Implementation Contract」的驗收）。`docker compose up -d`、API 以 Development 執行、`pnpm dev`，在 390×624、390×700、390×780 逐一對照設計稿：主畫面、舞台各狀態、禁區、地圖各狀態、冒險設定、技能欄位、離線摘要、等待與失敗；展開與收回、出手與被打要逐格看。對照結果（有差異的項目與處理）寫在這一項底下的實作紀錄。
  - 驗證：每一組狀態都有對照結果；離線摘要內容多時捲到最底，上方固定段（標題到勝／敗／膠著／逃跑四格）與「確定」都留在原位；沒有整頁捲動；瀏覽器 console 沒有錯誤。
  - 實作紀錄（2026-12-05，瀏覽器窗格 390 寬，設計稿用 `canvas.py play AdventureFit` 同狀態量元素位置）：
    - 主畫面：624／700／780 的狀態框、技能列、戰報（含分頁與內文區）top 與高度和設計稿逐一相同（310+134／357+134／406+134 等）；三種高度都沒有整頁捲動。
    - 地圖（中央平原・目前所在）：624、780 的地圖位移、地點針、分頁、面板、緞帶、小地區格位置尺寸和設計稿相同；700 在 5.7 已對過。
    - 冒險設定：624、780 面板 top／高、捲動區與四段卡片位置相同；624 可捲 6px，與設計稿相同；700 在 5.8 已對過。
    - 技能欄位：卡片 x、寬、印章、「卸下」鈕位置尺寸相同；卡片高度與面板高度隨說明行數、候選數伸縮（測試帳號沒有技能，用假的 `/api/skills` 回應）。
    - 離線摘要（假的 `/api/adventure/offline` 回應）：內容多時彈窗 top 24～bottom 24、固定段 160、捲動區 324／400／480、「確定」150×36，三種高度都和設計稿相同；捲到最底時固定段與「確定」留在原位，上緣淡出、下緣不淡出；內容少時縮成內容高並置中。實作時固定段原本 158.5，已改成固定 160。
    - 等待與失敗：墨點底板 104×48 置中、失敗文字位置寬度與設計稿相同（共用元件）。
    - 舞台狀態：升級（主角頭上「升級！」、Lv 發光、戰報升級行）、倒下（灰階躺平、深色牌倒數與「休息後回到 香茅綠地」）、NPC（名牌與台詞泡泡）用攔截 `advance` 注入事件在 624 重現，位置與設計稿相同。住宿、逃跑、膠著、喝藥、寵物、任務、捕捉、掉落、讀取、連線不穩與禁區通行測試帳號無法觸發，只有元件測試，沒有在實機對照。
    - 展開與收回：圓心 (300, H − 114)，逐格看 35%、70% 與收回 50%：圈內是冒險頁、圈外是城鎮，收回時城鎮已換成最新角色。時長沿用共用 `RevealLayer` 的 0.55 秒（設計稿 0.6 秒、半徑到 150%，共用元件為 140%），未改。
    - 出手與被打：主角出手格可見主角前衝、怪物被打、傷害數字在怪物頭上；怪物出手格可見怪物前衝、主角被打、數字在主角頭上。窗格隱藏時 `requestAnimationFrame` 約 650ms 一次，播放會把同一段時間的事件擠在同一格（例如最後一擊與倒下同時開始），無法在這個環境量逐格時間差。
    - console：重新載入後走過出發、地圖、設定、技能欄位、戰報分頁、回城鎮，沒有錯誤或警告。
- [x] 6.4 [after: 6.2, 6.3] `./scripts/check.sh` exit code 0（執行時不接 `; echo`，以實際 exit code 判斷）。
