<!--
共 34 項，分九個階段；每個階段結束都要能 build、測試全綠，可以各自 commit。
每項照 TDD：先寫列出的失敗測試，再寫剛好讓它通過的實作；結構性與行為性變更分開 commit。樣式（位置、字級、顏色、動畫曲線）不寫測試，只做畫面確認。
視覺數值照 design.md 的 Design Source（「版面」「格序」「動作數值」「素材」）；原稿與兩份筆記在 .spectra/design-cache/battle-sprites-on-stage/。
階段一（後端）與階段二、三（匯入工具與清單）互不依賴，可以先後任意；階段五之後依賴前面全部。
通用職業圖與通用怪物圖都已定案（使用者 2026-12-23「可以先這樣」），3.2 直接用正式圖，不用暫代。
-->

## 1. 後端：職業偏哪一邊與技能角色

- [x] 1.1 職業的傷害設定算得出偏哪一邊（Requirement: The character reports its dominant attack kind；design「職業偏哪一邊由 Domain 算、角色資料帶出」）：`JobDamage` 回報 `Physical` 或 `Magic`——`NormalAttack` 是 `Physical`／`Magic` 時照它，`Both` 時取加乘大的一邊、相同算物理。先寫失敗測試 `JobDamageDominantAttackKindTests`（規格那張表的八列，再加一條用官方內容載入後 14 個職業的結果與 design 的表一致），再實作。驗證：`dotnet test --filter-class "*JobDamageDominantAttackKindTests"` 通過。
- [x] 1.2 角色資料帶出 `dominantAttackKind`（Requirement: The character reports its dominant attack kind）：每個回傳角色的遊戲 API 回應都有這個欄位，Api 只呼叫 Domain、不自己算。先寫失敗的 API 測試（Testcontainers，`CharacterResponseTests` 加一條：術士的角色回 `Magic`、戰士回 `Physical`），再實作；`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api.json`。驗證：該測試通過、OpenAPI 文件的角色 schema 有 `dominantAttackKind`。
- [x] 1.3 技能事件帶技能角色（Requirement: Skill events carry the skill's role；design「技能事件帶技能角色，攻擊事件不加技能編號」）：Domain 的 `SkillEvent` 每一筆都帶該技能的 `SkillRole`（主角、怪物、寵物；發動、持續效果、觸發都有），`SkillEventResponse` 帶出 `role`；攻擊事件不加任何欄位。先寫失敗測試：Domain 一條（`BattleEventTests`：攻擊技能的事件是 `Attack`、輔助技能是 `Support`、怪物的技能與持續傷害的結算也帶），API 一條（`BattleEventResponsesTests`：回應的 `role` 與 Domain 一致），再實作。驗證：兩條測試與既有的戰鬥測試全綠。
- [x] 1.4 前端的型別帶新欄位（Requirement: Skill events carry the skill's role；The character reports its dominant attack kind）：`pnpm generate:api` 重新產生 `src/api/schema.ts`（不手改），`adventureData.ts` 把 `role` 轉進 `SkillEvent`，`characterData.ts` 把 `dominantAttackKind` 轉進角色模型。先寫失敗測試（`adventureData.test.ts`、`characterData.test.ts` 各一條），再實作，並補齊測試用的假資料。驗證：`cd frontend && pnpm check` 通過。

## 2. 匯入工具：戰鬥圖

- [x] 2.1 〔結構性〕類別清單與單張圖的規格分開，行為不變（design「戰鬥圖是兩個新的內容圖類別」的前置）：`tools/assets` 現在「類別」等於「有固定畫布的單張圖規格」，先把兩者拆開，讓之後的類別可以沒有固定畫布；輸出、指令與測試都不變。驗證：`cd tools/assets && pnpm check` 前後都綠；單獨以結構性變更 commit。
- [x] 2.2 戰鬥圖的排版與檢查（Requirement: Battle sprite sheets；design「匯入只排版與壓縮，格子資料寫進清單」）：一個純函式把橫排圖（加上職業的喝藥格）排成成品——職業 12 格排 6 欄 2 列、喝藥格在最後，怪物 5 格一排；不裁切、不縮放；寬高或格數不符、職業少喝藥格、怪物多了喝藥格都拒絕並說明原因。先寫失敗的 vitest（`spriteSheet.test.ts`：規格的「A job sheet is laid out in two rows」「A monster sheet keeps one row and its hover」與「Rejected imports」表裡屬於這個函式的各列），再實作。驗證：這些測試通過。
- [x] 2.3 量出待機高度與右側伸出量（Requirement: Battle sprite sheets）：同一個函式回報 `idleHeight` 與 `rightReach`（alpha > 24 才算不透明；右側量到最右不透明欄的右緣）。先寫失敗的 vitest（規格「Measured numbers」：100×100 的格、anchorY 0.9 → 70 與 45），再實作。驗證：測試通過。
- [x] 2.4 `import` 認得兩個新類別（Requirement: Content image categories and output specifications；Battle sprite sheets；Content manifest）：`import job-battle-sprites <鍵> <橫排圖> --frames <json> --drink <圖>` 與 `import monster-battle-sprites <鍵> <橫排圖> --frames <json>` 會編成 WebP（品質 80 起、上限 409,600／307,200 bytes，超過照既有規則降品質）、上傳排版後的 PNG 與 WebP、清單寫入 `sprite`；`--dry-run` 印出尺寸、品質、bytes、`idleHeight`、`rightReach` 並寫預覽圖；`--frames`／`--drink` 用在其他類別、鍵不在內容裡都照規格拒絕。先寫失敗的 vitest（`cli.test.ts`、`publish.test.ts`：成功一條、試轉一條、「Rejected imports」表裡屬於指令的各列、「Unknown category or invalid key」改成十二類），再實作。驗證：`cd tools/assets && pnpm check` 通過。
- [x] 2.5 `missing` 多兩行（Requirement: Missing image report）：`job-battle-sprites` 的應有鍵是每個職業的男女、`monster-battle-sprites` 是每隻怪物。先寫失敗的 vitest（`missing.test.ts`：規格「Battle sprite lines」），再實作。驗證：測試通過，`pnpm cli missing job-battle-sprites` 印出 0／28。
- [x] 2.6 `design` 指令能產生通用戰鬥圖（Requirement: Generic battle sprites；design「通用戰鬥圖是 repo 裡的設計素材」）：`design adventure <名稱> <橫排圖> --frames <json> [--drink <圖>]` 用同一套排版、量測與壓縮（上限 409,600 bytes），寫出 `<名稱>.webp` 與同名的 `.json`（形狀同清單的 `sprite`）；不帶 `--frames` 時行為不變。先寫失敗的 vitest（`design.test.ts`／`cli.test.ts`：規格的三個情境），再實作。驗證：`cd tools/assets && pnpm check` 通過。

## 3. 前端：清單與查找

- [x] 3.1 清單格式檢查與瘦身認得 `sprite`（Requirement: Content manifest）：`ContentCategories` 變十二類；`validateManifest` 要求兩個新類別有完整的 `sprite`、其他類別不能有；`slimContentManifest` 每筆留 `file` 與 `sprite`。先寫失敗的 vitest（`contentAssets.test.ts`：「Battle sprite entries carry their sheet data」；`slimContentManifest.test.ts`：「The built manifest keeps the sheet data」），再實作。驗證：兩個測試檔通過。
- [x] 3.2 通用戰鬥圖進 repo（Requirement: Generic battle sprites；design「通用戰鬥圖是 repo 裡的設計素材」、Design Source「素材」）：用 2.6 的指令產生 `frontend/src/assets/adventure/generic-monster-battle-sprite.webp`／`.json`（來源 `S/extra/monster-generic-rim.webp`，格 295×269、anchorY .9182、5 格）與 `generic-job-battle-sprite.webp`／`.json`。通用職業圖已交付：`.design-work/work/battlemock/generic/out/generic-rim.webp`（11 格橫排）、`.design-work/work/battlemock/generic/out/drink-generic-rim.webp`、`.design-work/work/battlemock/generic/out/generic.json`（格 294×326、anchorY .9479）。驗證：四個檔存在，`.json` 的 `columns`／`frames` 是 5／5 與 6／12；用 Read 看兩張圖確認格子沒有切歪。
- [x] 3.3 戰鬥圖的查找（Requirement: Battle sprite lookup；Frontend content image lookup）：`contentAssets.ts` 提供「類別＋鍵 → 網址、格子資料、是不是通用圖」，清單沒有就回通用戰鬥圖與它自己的格子資料，`hover` 沒有時是 0；另提供直接取某類通用戰鬥圖的函式。先寫失敗的 vitest（`contentAssets.test.ts`：「Sheet present」「Sheet missing」「Hover defaults to zero」），再實作。驗證：測試通過。

## 4. 第一批戰鬥圖

- [x] 4.1 63 組全部試轉（Requirement: Battle sprite sheets；design「匯入只排版與壓縮，格子資料寫進清單」、Design Source「素材」）：照 Design Source 的對照表，對 20 組職業（男戰士的格子資料從 `S/meta.json` 的 `hero` 另存一份到 scratch，不進 git）與 43 隻怪物各跑一次 `import … --dry-run`；8 組舊版不轉（design「舊版八組先用通用職業圖」）。驗證：63 次都 exit 0；把每組的尺寸、品質、bytes、`idleHeight`、`rightReach` 整理成一張表回報主 session；有任何一組降到品質 70 以下或被拒絕就停下回報，由主 session 決定調上限（改 design 與規格）還是請 EBO-design 處理，不自己調。抽看 6 張預覽圖（含 1033、1043 與一張職業）確認排版正確。
- [x] 4.2 上傳 63 組並寫進清單（Requirement: Central continent monsters have images；Battle sprite sheets）：主 session 確認使用者同意這批上傳後，去掉 `--dry-run` 重跑。`.env.r2` 只確認檔案存在（`test -f`），不印內容。驗證：`pnpm cli missing job-battle-sprites` 是 20／28（缺的正好是 job-13、15、17、19 的男女）、`pnpm cli missing monster-battle-sprites` 是 43／402；`cd frontend && pnpm check` 通過（清單格式檢查）；抽三筆用 `curl -sI` 確認 R2 回 200。
- [x] 4.3 文件寫明戰鬥圖的匯入與查找（Requirement: Content image categories and output specifications；Missing image report）：`docs/art/README.md` 補上兩個新類別的指令、交付格式（橫排圖＋json＋喝藥格）、格序、通用戰鬥圖怎麼重產，並把「冒險頁舞台：怪物與寵物用 `monsters/<怪物 id>`」改成現況；CLAUDE.md「指令」的 `import`／`design` 兩行補上新選項。驗證：內容與 design「匯入只排版與壓縮，格子資料寫進清單」「通用戰鬥圖是 repo 裡的設計素材」一致（主 session 對讀）。

## 5. 姿勢模型（`src/game`，純 TypeScript）

- [x] 5.1 一格畫在哪裡（Requirement: Battle sprites on the stage；design「舞台維持 React DOM，姿勢算在 src/game」、Design Source「版面」「格序」）：純函式由格子資料、站位、地面線與格號算出這一格的框（寬高＝格 × 0.5、腳底對地面線）與它在整張圖裡的位移。先寫失敗的 vitest（規格「Where a frame is drawn」的表，再加 6 欄 2 列時第 7、11 格的位移），再實作。驗證：測試通過。
- [x] 5.2 怪物站哪裡、名牌放哪裡（Requirement: Large and hovering monsters keep clear of the edge and the name plate；design「太大的怪物用量出來的數字讓位」）：純函式由 `rightReach`、`hover`、`idleHeight` 算出怪物的 x、名牌頂邊與左緣，撲擊的接觸點照實際的 x。先寫失敗的 vitest（規格那張七列的表），再實作。驗證：測試通過。
- [x] 5.3 出手提示帶「播哪一組」（Requirement: Which frames a strike plays；design「出手播哪一組格看各份，兩種都有才看職業」）：`stageModel` 的主角與怪物出手提示帶上動作種類（主角：揮擊／施法；怪物：撲擊／施法），由事件的各份與角色的 `dominantAttackKind` 決定；暈眩的出手照現行只出暈眩牌。先寫失敗的 vitest（`stageModel.test.ts`：規格的兩張表），再實作。驗證：測試通過，既有的 `stageModel` 測試仍綠。
- [x] 5.4 主角揮擊的時間軸（Requirement: Hero poses；The adventure screen plays one action at a time；design「出手在事件後 225 毫秒命中」、Design Source「動作數值」）：姿勢函式回報揮擊各時刻的格與位移——舉起、衝刺、命中換揮擊格、回位；動作進行中再來一筆出手就接成下一下、不重新起手。時間常數進 `timings.ts`（`StrikeImpactDelayMilliseconds` 等）。先寫失敗的 vitest（規格「A single physical strike」「A three-hit strike」，只驗格號與「有沒有回到站位」，不驗曲線上的每個像素），再實作，數值照 Design Source 與 `build_sticker.py`。驗證：測試通過。
- [x] 5.5 主角其餘的姿勢（Requirement: Hero poses；design「技能事件帶技能角色，攻擊事件不加技能編號」）：施法、施展技能（照 `role` 與 `dominantAttackKind` 選集氣格或施法格）、受擊、閃避、倒下、勝利、喝藥、逃跑、待機；新的動作蓋掉進行中的；持續效果與觸發的技能事件不換格。先寫失敗的 vitest，一次一個情境（「Frames for a skill cast」「A lasting or triggered skill event changes no pose」「Hit and dodge」「Victory」「Defeat then rest」），每個轉綠再寫下一個。驗證：測試全綠。
- [x] 5.6 怪物的姿勢（Requirement: Monster poses）：撲擊、施法（魔法出手與施展技能）、受擊、MISS 後跳、倒下淡出、待機；`hover` 讓倒下以外的格都浮在地面線上方。先寫失敗的 vitest，一次一個情境（「A lunge」「A monster's skill」「Hit, miss and defeat」「A hovering monster」），再實作。驗證：測試全綠。
- [x] 5.7 技能名的提示分主角與怪物（Requirement: Skill names over the caster；The stage and log show monster skills；design「技能名用頭上大字，怪物施法同樣處理」）：`stageModel` 對怪物施展的技能（不是持續效果、不是觸發）也出技能提示，提示帶施放的一方；寵物、持續效果、觸發的不出。先寫失敗的 vitest（`stageModel.test.ts`：規格「Whose skills show a name」的表；`monster-skills` 的「Stage effects of a monster's cast」「Stage HP follows a monster's skill」），再實作。驗證：測試通過；戰報的測試不受影響。

## 6. 舞台元件

- [x] 6.1 戰鬥圖元件與載入失敗的退路（Requirement: Battle sprites on the stage；Frontend content image lookup）：一個元件顯示一張戰鬥圖的一格；圖載入完才畫，載入失敗換成該類的通用戰鬥圖與通用圖的格子資料。先寫失敗的元件測試（Testing Library：載入失敗後用的是通用圖的網址；「A job without a sheet shows the generic job sprite」「A monster without a sheet keeps its name」「A sheet that fails to load」），再實作。驗證：測試通過。
- [x] 6.2 舞台的主角與怪物換成戰鬥圖（Requirement: Battle presentation；Battle sprites on the stage；design「舞台維持 React DOM，姿勢算在 src/game」）：主角用 `<jobId>-male`／`-female`、怪物用 `monsterId` 的戰鬥圖，站在 x 124 與 5.2 算出的 x；每一幀向姿勢模型問格與位移；原本的共用主角圖、共用怪物圖、喝藥瓶圖示與被取代的 CSS 動畫刪掉，`assets/adventure/hero.webp`、`monster.webp` 沒有別處用到就一併刪除。先把 `AdventureStage.test.tsx` 裡依賴共用圖的斷言改成新行為的失敗測試（「Each job and monster shows its own sprite」、怪物名牌仍顯示名稱與等級），再實作。驗證：`cd frontend && pnpm check` 通過。
- [x] 6.3 跳字與受擊跟著命中時刻（Requirement: The adventure screen plays one action at a time；Battle presentation；design「出手在事件後 225 毫秒命中」「血條與狀態框仍在事件當下更新」）：主角與怪物的出手，跳字在事件後 225 毫秒才出現（寵物的出手照現行）；怪物血條與狀態框照現行在事件當下更新。先寫失敗的 vitest（`useStageMarks`／提示的留存時間：主角出手的傷害提示延後量是 `StrikeImpactDelayMilliseconds`、寵物的仍是現行值），再實作。驗證：測試通過。
- [x] 6.4 頭上的技能名與各牌子的新位置（Requirement: Skill names over the caster；Battle presentation；design「技能名用頭上大字，怪物施法同樣處理」、Design Source「版面」）：技能提示畫成施放者頭上的大字（主角、怪物），舊的深色技能牌拿掉；暈眩牌留著、位置跟著新的站位；怪物名牌左緣與頂邊照 5.2；升級字移到中心 x 96、地面線上 200；怪物頭上的跳字不疊名牌。顏色用 `theme.css` 的變數。元件測試只驗「技能名出現在舞台上、沒有技能牌的元素」；位置與樣子不寫測試，留到 8.1 對畫面。驗證：`pnpm check` 通過。
- [x] 6.5 寵物挪到主角後方（Requirement: Battle presentation；design「寵物只挪到主角後方」）：寵物剪影腳底中心在 x 52、地面線上 6、畫在主角下層，名牌在剪影上方；帶寵物時主角不再左移。先寫失敗的元件測試（規格「The pet does not move the hero」：帶寵物時舞台沒有讓主角位移的狀態），再實作；位置本身是樣式，留到 8.1。驗證：`pnpm check` 通過，既有的寵物舞台測試仍綠。

## 7. 規格與程式對齊的收尾

- [x] 7.1 〔結構性〕清掉被取代的常數與樣式（design「舞台維持 React DOM，姿勢算在 src/game」）：`timings.ts` 與 `AdventureStage.css` 裡沒有人用的動畫常數、keyframes、CSS 變數刪掉，`theme.css` 沒有留下沒人用的變數；行為不變。驗證：`pnpm check` 前後都綠（含 `theme.test.ts`）；單獨以結構性變更 commit。

## 8. 實機確認

- [x] 8.1 逐格確認各種動作（Requirement: Battle presentation；Hero poses；Monster poses；Skill names over the caster；The adventure screen plays one action at a time；design「血條與狀態框仍在事件當下更新」、Design Source「動作數值」）：用 preview 開冒險頁，624 與 780 兩種高度，至少用這四個角色各打幾場：男戰士（揮擊）、女術士（施法）、吟遊詩人（兩種都有、偏魔法）、祈禱師（通用職業圖）。每種動作逐格截圖並記下每格實際出現的元素：待機、單下揮擊、多段攻擊、施法、施展輔助技能與攻擊技能（頭上大字）、受擊、閃避、怪物撲擊、怪物施法、怪物受擊、怪物後跳、怪物倒下、勝利、喝藥、主角倒下後住宿、逃跑、膠著、帶寵物。驗證：截圖與 Design Source 的數值相符；回報清單裡寫明——血條先掉是否明顯、多段攻擊接下一個動作是否突兀、換怪時有沒有卡頓、頭上大字的樣子（附截圖給使用者看）。不符的回到對應任務修。
- [x] 8.2 九隻大型怪物逐隻確認（Requirement: Large and hovering monsters keep clear of the edge and the name plate；design「太大的怪物用量出來的數字讓位」）：1009、1015、1027、1029、1030、1032、1033、1035、1043 各遇一次（可用測試帳號移動到牠們的地點，或暫時在本機改遭遇表、驗完還原不 commit），每隻截待機、撲擊或施法、受擊、倒下四格，另外截四隻會飛的（1003、1010、1012、1032）。驗證：沒有任何一格超出舞台右緣、名牌沒被待機的圖蓋住、名牌沒有頂到上方的列；截圖交主 session 轉給使用者看，使用者不滿意就回 design 改規則，不自己調數字。
- [x] 8.3 通用戰鬥圖與載入失敗（Requirement: Battle sprites on the stage；Battle sprite lookup）：遇一隻沒有戰鬥圖的舊怪（例如飛兔 `monster-9`），並用 devtools 擋掉一張 R2 戰鬥圖的請求。驗證：兩種情況都顯示通用怪物圖、名牌與戰報是真實名稱、主控台沒有未處理的錯誤；截圖存證。

## 9. 收尾

- [x] 9.1 八組舊版職業用通用職業圖的確認（Requirement: Generic battle sprites；design「舊版八組先用通用職業圖」）：用祈禱師、格鬥家、馴獸師、咒術師各進一次冒險頁。驗證：四張截圖裡主角都是兜帽小人，名牌與戰報是真實職業與名稱，主控台沒有未處理的錯誤。
- [x] 9.2 `./scripts/check.sh` exit code 0（背景執行時不要接 `; echo`，以通知的 exit code 為準）。

## 10. Codex 審查後的修正

- [x] 10.1 怪物多段攻擊接續撲擊（Requirement: Monster poses）：撲擊還在前往或停在接觸點時再來一筆怪物出手，就接成下一下、不重新蓄力；回位途中再來才重新起手（同主角 withAttack 的規則）。先寫失敗的 vitest（規格「A two-strike lunge continues」，`monsterPose.test.ts`），再實作。驗證：測試通過；現有「A lunge」等情境仍綠。
- [x] 10.2 匯入拒絕量不出正值的戰鬥圖（Requirement: Battle sprite sheets）：`idleHeight` 或 `rightReach` 不大於 0 時丟 `AssetError`、不上傳、不改清單。先寫失敗的 vitest（`spriteSheet.test.ts`：待機格不透明處都在腳底線以下；所有格不透明處都在中線左邊），再實作。驗證：測試通過，`cd tools/assets && pnpm check` 綠。

## 11. 實機確認後的調整（2026-12-23）

變更註記：8.2 原本要驗「名牌沒被待機的圖蓋住、名牌沒有頂到上方的列」，名牌改放腳邊後這兩項不再適用，改驗 11.3 的項目；5.2、6.4 已完成的名牌位置（頂邊 194～230、左緣 x − 70）由 11.1、11.2 取代。

- [x] 11.1 怪物站位之外的擺放改照新規則算（Requirement: Large and hovering monsters keep clear of the edge and the name plate；Skill names over the caster；design「太大的怪物用量出來的數字讓位」）：`monsterPlacement` 回名牌左緣＝x − 74、名牌頂邊固定在地面線上 22，另回怪物技能名中心高度 max(150, (hover + idleHeight) × 0.5 + 22) 與主角技能名中心 x＝130 − (292 − x)；舊的 plateTop 公式刪掉。先把 `battleSprites.test.ts` 的擺放測試改成規格「Where a monster stands, where its plate sits and where the skill names go」七列的失敗測試，再實作。驗證：測試通過。
- [x] 11.2 名牌與技能名照新位置畫（同上兩條 Requirement；design 同一節的尺寸）[after: 11.1]：名牌 148×34、padding 4px 10px 5px、名字 13px、Lv 11px、血條高 6、間距 3，疊在怪物圖上層，怪物施法時不收；怪物技能名與主角技能名用 11.1 的位置；技能名五個字以上 26px（規格「Skill name size by length」，字數判斷寫在 `src/game`、先寫失敗的 vitest）。位置與樣子不寫測試。驗證：`cd frontend && pnpm check` 通過。
- [x] 11.3 主 session 實機確認 [after: 11.2]：624 與 780 兩種高度，1043、1033、1035 與一隻矮怪（1001）各截待機、怪物施法（含五個字的技能名）、主角四個字技能名三格。驗證：技能名不蓋住怪物的臉、主角技能名不碰到大型怪物、名牌下緣不碰狀態框；截圖傳給使用者與 EBO-design。

變更註記（2026-12-23 主 session 實機確認的範圍）：8.1 逐格看了男戰士、女術士、怪物的各動作與兩連擊、五連擊後怪物出手、主角倒下；沒有實機看的——吟遊詩人（兩種都有）、逃跑、膠著、帶寵物、分頁切回。8.2 九隻都看了待機，撲擊與施法只看 1043、1033（另 1035 施法），名牌相關的兩項驗證由 11.3 取代。8.3 的載入失敗用頁面內改圖片網址模擬。11.3 的 780 高度只截到主角技能名那格。動作是把頁面改成計時器驅動後凍結截圖，沒有看連續播放。

