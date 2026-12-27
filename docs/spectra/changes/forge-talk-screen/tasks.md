開工前先讀 `design.md`（Design Source 的數值表、Decisions、Implementation Contract）與 `.spectra/design-cache/forge-talk-screen/SmithTalk.dc.html`。新畫面先做在 `frontend/src/ui/forge/` 的新檔案裡，舊畫面的檔案與測試在第 9 組之前都不動，`GameScreen.tsx` 到 9.1 才換過去；每一項結束時 `cd frontend && pnpm check` 都要通過。樣式（尺寸、顏色、位置）不寫測試，照數值表做、實機確認。

## 1. 共用元件（frontend/src/ui/kit）

- [ ] 1.1 清單列、置頂列、段標題（ui-kit「List rows」）：有動作的列是以名稱命名的按鈕、按下呼叫一次；沒給動作的列不是按鈕；標成不能選的列變淡但給了動作仍可按；段標題可帶旁邊的字與空的時候那一行。先寫 `ListRow.test.tsx` 的失敗測試（規格四個 Scenario），再實作；加 story 列出一般、置頂、變淡、條件不足（圖框紅）、圖框上疊東西、空的段落。驗證：`pnpm test ListRow`、`pnpm build-storybook`。
- [ ] 1.2 前層的資料卡（ui-kit「Talk layer card」）：`TalkLayer` 可以多給一張卡，卡在對話框上方、選項跟卡同寬並排在卡與對話框之間；沒給卡時選項照舊。先在 `TalkLayer.test.tsx` 加「A card with options」「No card」兩條失敗測試，再實作；story 加一個有卡片的確認。卡的最高高度（舞台高 − 334）與捲動只做畫面確認。
- [ ] 1.3 結果後面的附註（ui-kit「Result note」）：`DialogueBox` 的結果可以多給一段附註，顯示在結果文字後面；沒給就只有文字。先在 `DialogueBox.test.tsx` 加「A counted result」失敗測試，再實作；story 加一個「精鍊成功　第 2 次」。
- [ ] 1.4 開關（ui-kit「Switch」）：一列名稱、下面的附註、右邊的開關，`role="switch"`、以名稱命名、帶開關狀態；按整列回報相反的狀態；停用時按了不回報。先寫 `Switch.test.tsx` 兩條失敗測試，再實作；story 列出開、關、停用。

## 2. 資料準備（frontend/src/api、frontend/src/game）

- [ ] 2.1 轉換層讀到新畫面要的欄位：道具取得方式的 `recipeIds` 與 `boxes`（名稱、兌換 id）、精鍊石目錄每顆的 `sources`、配方成品的 `refine`（等級、種類、能力範圍）、精鍊石配方清單（`GET /api/forge/stone-recipes`）。先打開 `frontend/src/api/forgeData.ts` 與 `client.ts` 確認哪些已經有，缺的每一個先在 `forgeData.test.ts` 寫失敗測試（給 DTO、比對 VO），再補轉換；`client.ts` 還沒有讀 `stone-recipes` 的方法就加上。不改 `schema.ts`。
- [ ] 2.2 結構性變更（單獨 commit，註明 refactor）：把 `forgeCards.ts`、`forgeRecipes.ts`、`forgeResults.ts`、`forgeScreen.ts` 裡新畫面還要用的規則函式（精鍊成功率、下一級的精鍊石、可以做幾次、擲出的能力、下一次用哪顆石頭、失敗原因的文字、進出鐵舖的展開原點）跟只給帳簿、紙卡、彈窗、異類合成用的部分分到不同檔案或區塊，只搬移與改名、行為不變。驗證：搬移前後 `pnpm check` 都通過，沒有測試的斷言被改。

## 3. 入口、層次與讀取

- [ ] 3.1 [after: 1.1, 1.2, 2.2] 入口與層次（forge-screen「Smith talk and layers」）：新的鐵舖畫面顯示工坊背景、返回與金錢；入口是洛岡、名牌「洛岡」、台詞「爐子剛燒旺。／今天要敲點什麼？」與三個選項；選了進該清單的面板；頁面堆疊與返回鈕的標示（市集、鐵舖、精鍊、鑲嵌、道具名去掉 +N、合成、上一張）放 `frontend/src/game/` 的純 TypeScript，返回一次退一層、回到的清單保持原本的分頁與捲動位置；入口可以按返回、確認與結果時不能按；整個畫面不建立 PixiJS `Application`。先寫 game 的失敗測試（規格「Back goes one place at a time」的表）再寫 UI 測試（「Choosing a list at the entrance」「A list is as it was left」「Back cannot be pressed during a confirmation」），再實作。
- [ ] 3.2 [after: 3.1, 2.1] 讀取與讀取失敗（forge-screen「Loading the forge screen」、action-feedback「Shared load failure popup」「Loading and failures are announced」）：開啟時讀角色、背包、配方清單、精鍊石配方清單、精鍊石目錄；讀取中金錢顯示「—」、入口可用、打開的清單是六列空白佔位並有一個名為「讀取中」的狀態；任何一個失敗時不開共用的讀取失敗彈窗，洛岡以失敗結果「讀取失敗」（`role="alert"`）、台詞「爐子出了點毛病，／我再看看。」與 再試一次／回市集 出現在前層；再試一次重讀五個並回到原本那一層，回市集離開鐵舖。先寫規格四個 Scenario 加 action-feedback「A forge load failure is announced by the dialogue box」的失敗測試，再實作。

## 4. 精鍊

- [ ] 4.1 [after: 3.2] 精鍊與鑲嵌的裝備清單（forge-screen「Equipment lists」）：分頁沒有「全部」，精鍊是 武器／頭部／身體／手部／腳部、鑲嵌多「飾品」，打開停在武器；身上的那件用置頂列排最前並標「裝備中」（失效標「失效」、圖框紅），其餘照背包順序；圖上用 `SocketHole` 畫孔（11px）；精鍊列右側「上限 +M」或「已達上限」、標籤是精鍊加成，鑲嵌列右側「孔 用掉/總數」或「無孔」、標籤是魔石效果合計；變淡的列仍可點開；空的分頁寫「沒有可精鍊的裝備」「沒有可鑲嵌的裝備」。列的資料先在 game 寫失敗測試（規格七個 Scenario 的資料面），UI 測試確認分頁、順序與點列進單件頁，再實作。4 孔不壓到數字只做畫面確認。
- [ ] 4.2 [after: 4.1] 精鍊頁（forge-screen「Refine page」）：置頂該件裝備；未到上限時標題「Lv N+1 精鍊石」與「成功率 X%」（X＝101−10×(N+1)，低於 50 標成紅字），列出背包裡這一級的精鍊石（名稱、能力範圍、持有 n），點一顆開確認；到上限時標題「已達上限 +M」、不列東西；背包沒有這一級時寫「背包裡沒有 Lv N+1 精鍊石」並照目錄順序列出這一級全部的精鍊石與能力範圍（列本身不能按，來源在 7.1 接上）。先寫規格四個 Scenario 的失敗測試，再實作。
- [ ] 4.3 [after: 4.2, 1.4] 精鍊確認（forge-screen「Refine confirmation」）：前層台詞「要敲上去了。／準備好了嗎？」，成功率低於 50 改「這一級不好敲，／碎了可別怪我。」；卡上有裝備、分類（身上的加「・裝備中」）、「+N → +N+1」、選的石頭與能力範圍、成功率、安全精鍊石開關（打開確認時是關的、持有 0 時停用）；「精鍊」以選的石頭與開關狀態送出 `POST /api/forge/refine`，「取消」回精鍊頁。先寫規格四個 Scenario 的失敗測試，再實作。
- [ ] 4.4 [after: 4.3, 1.3] 精鍊結果與再精鍊（forge-screen「Results」的精鍊三列、「Do it again」的精鍊部分）：成功是成功結果「精鍊成功」、台詞依武器／其他裝備、卡上「剛才加上」（這次擲出的能力＝前後加成的差）與「精鍊加成合計」；失敗是失敗結果「精鍊失敗」（對話框晃一次）、卡上「碎了」是精鍊石或安全精鍊石、台詞各自不同；選項「再精鍊」「好了」；卡上「下一次」寫要用的石頭（換了種類寫「改用 …」）、安全精鍊石、成功率，或不能再做的原因（已達上限 +M、背包裡沒有 Lv N+1 精鍊石）並停用「再精鍊」；安全精鍊石用完時寫「安全精鍊石用完了」；能再做時大箭頭是下一次的「+N → +N+1」、不能再做時沒有箭頭；再精鍊等待時留著上一次的結果，新結果回來後第一行接「第 N 次」（N 從 2 起，答覆回來才加）；「好了」回到已更新的精鍊頁。下一次的資料與次數先在 game 寫失敗測試（規格「Do it again」精鍊相關的 Scenario），UI 測試涵蓋「The previous result stays while waiting」「Attempts are counted」「Closing a result」，再實作。圖示彈一下只做畫面確認，時長放 `timings.ts`。

## 5. 鑲嵌

- [ ] 5.1 [after: 4.1] 鑲嵌頁與孔的魔石頁（forge-screen「Socket page」）：置頂該件裝備；標題「孔」與「孔數 / 4」，一孔一列（有魔石：孔裡疊魔石圖 30px、名稱、效果、右側「拆下」；空孔：「空孔」、右側「鑲嵌」），沒有孔寫「沒有孔」；不到 4 孔時面板底部固定一列「成功率 8%」與「鑽孔」，沒有劣質打孔石時寫「沒有打孔石」並停用，4 孔時整列不出現；點空孔換成「第 N 孔」的魔石清單（名稱、效果、持有 n），這件已有同種的變淡、標「已鑲嵌」、不能按，沒有魔石寫「背包裡沒有魔石」。先寫規格六個 Scenario 的失敗測試，再實作。
- [ ] 5.2 [after: 5.1] 鑲嵌、拆下、鑽孔的確認（forge-screen「Socket, remove and drill confirmations」）：三個動作都先在前層確認、確認前不送出；台詞、卡片內容與選項照規格的表；拆下的第一行是警告「魔石可能會碎」（不晃）、「拆下」是紅色，沒有分離魔石LV1 時台詞改「沒有拆石頭的工具，／我拆不下來。」並停用；「取消」回到開啟確認的那一頁。先寫規格四個 Scenario 的失敗測試，再實作。
- [ ] 5.3 [after: 5.2, 4.4] 鑲嵌、拆下、鑽孔的結果與再鑽孔（forge-screen「Results」的鑲嵌、拆下、鑽孔列、「Do it again」的鑽孔部分）：鑲嵌「鑲嵌完成」、拆下「魔石回收了」或失敗結果「魔石碎了」，這三種沒有選項，點對話框或背景關掉並回到孔已更新的鑲嵌頁；鑽孔「鑽孔成功」或失敗結果「鑽孔失敗」，選項「再鑽孔」「好了」，「下一次」寫「持有 n」「成功率 8%」或原因（孔已滿、劣質打孔石用完了），能再做時箭頭是下一次的「N 孔 → N+1 孔」。先寫規格「A socket result is closed by pressing」「A lost stone leaves the hole empty」「Drilling again without a driller」的失敗測試，再實作。

## 6. 合成

- [ ] 6.1 [after: 3.2] 配方清單的五個分類（forge-screen「Recipe lists」的一般配方）：分頁 魔石／武器／防具／飾品／其他／精鍊石，打開停在魔石，各分類照 API 順序列配方；一列有成品圖與名稱（數量大於 1 加「 ×q」）、能力標籤、每種材料「名稱 持有/需要」（不夠標成紅字）、右側成功率（低於 50 標紅）、「可以做 N」（N＝各材料 ⌊持有/需要⌋ 的最小值，同一種材料列兩次要加總、只算背包；每次花費大於 0 時再跟 ⌊金錢/每次花費⌋ 取小）；沒完成任務的配方變淡、寫「需完成「任務名」」、不寫可以做幾次；每一列都點得開；空的分類寫「沒有配方」。可以做幾次先在 game 寫失敗測試（「Make count of a row」「A free recipe is not limited by money」「A short material」），UI 測試涵蓋分類與鎖定，再實作。
- [ ] 6.2 [after: 6.1] 精鍊石分類（forge-screen「Recipe lists」的精鍊石部分）：分頁下多一排 Lv 1～10 單選（`LevelRow`），列成品是該級的精鍊石配方、照 API 順序；選到這個分類時停在有配方做得出來的最低一級，都做不出來停 Lv 1；用幾種石頭合成的配方，材料名稱去掉結尾的「精鍊石LV<n>」。先寫規格「Refine stone recipes by level」「Nothing can be made」「Short names in a combination row」的失敗測試，再實作。畫面不提供同類的組數與異類合成，也不呼叫 `merge-stones`、`merge-cross`。
- [ ] 6.3 [after: 6.1] 配方頁（forge-screen「Recipe page」）：置頂成品（名稱、成功率，裝備寫能力、「N 孔」、「精鍊上限 +N」與「需要」的條件、沒達到的標紅；魔石寫效果；精鍊石寫能力範圍；其他不寫）；「材料」下每種一列（圖、名稱、右側「持有/需要」，需要是做一次的量）；面板底部固定「合成」，左邊依序判斷：鎖定寫「需完成「任務名」」、材料不夠寫「材料不足」、錢不夠寫「金錢不足」（稿上的「金幣不夠」不用，見 design「用字：金錢不足，不寫金幣不夠」）、否則「可以做 N 次」，只有最後一種可以按。先寫規格五個 Scenario 的失敗測試，再實作。
- [ ] 6.4 [after: 6.3, 4.4] 合成確認、結果與再合成（forge-screen「Synthesis confirmation」、「Results」的合成兩列、「Do it again」的合成部分）：確認的台詞「材料給我，／剩下的交給爐子。」，卡上有成品、成功率、「花費」（成功率 100 寫總額、不到 100 寫「0～總額」、免費寫 0）、數量（−、＋、滑桿，1 到可以做的次數，打開時是 1，沒有「最多」鈕）；「合成」以數量為次數送出 `POST /api/forge/synthesize`（精鍊石配方也走這裡）；結果至少成功一次是「合成成功」、全失敗是失敗結果「合成失敗」，卡上寫得到的成品「×數量」、成功幾次、失敗幾次（有失敗才寫）、花費，不畫逐次的圓點、不列用掉的材料；選項「再合成」「好了」，「下一次」寫「C 次」（C 是這次的數量，超過新的可以做次數就降下來）或原因（需完成「任務名」、材料不夠了、金錢不夠了）。先寫這三條規格相關 Scenario 的失敗測試，再實作。

## 7. 來源

- [ ] 7.1 [after: 6.3, 4.2] 材料與精鍊石的來源（forge-screen「Sources of materials and refine stones」）：配方頁每種材料與精鍊頁目錄裡每顆石頭的名稱下面，依序列「掉落」各地點（後面「Lv 建議最低等級」）、「商店」Lv 等級（後面「價錢 金錢」）、「兌換」勳章所、「合成」配方（多張寫配方1、配方2，照 `recipeIds` 順序）、「開出」精鍊寶盒（後面「種類隨機」；沒有兌換的寶盒寫成文字）；掉落超過 4 處先列 3 處加「其他 N 處」、按了全部列出；都沒有寫「目前沒有取得方式」；資料只讀 `sources`，不讀 `recipeId` 與目錄的 `drops`。先寫規格前五個與「A refine box」Scenario 的失敗測試，再實作。
- [ ] 7.2 [after: 7.1] 配方一張接一張（forge-screen「Sources of materials and refine stones」的配方按鈕、「Smith talk and layers」的返回標示）：按「配方」在目前這頁前面開那張配方頁，可以一路往下開；從配方頁開的返回寫「上一張」、從精鍊頁開的返回寫「精鍊」，返回後回到原本那頁與捲動位置。先寫「Two recipes make a stone」「Following recipes and coming back」的失敗測試，再實作。
- [ ] 7.3 [after: 7.2] 離開鐵舖再回來（forge-screen「Opening a source outside the forge」）：按地點、商店、勳章所、精鍊寶盒直接開地圖、商店、勳章所（照各自「從鐵舖過來」的規則），回來時鐵舖還在原本那一頁（含一路開下去的配方頁與來源的精鍊頁）與捲動位置，重讀角色與背包並更新金錢與持有數；在地圖按前往就不回鐵舖。先寫規格四個 Scenario 的失敗測試（沿用現有 `ForgeSources.test.tsx` 驗證的行為），再實作。

## 8. 失敗與等待

- [ ] 8.1 [after: 6.4, 5.3] 動作失敗由洛岡說（forge-screen「Waiting and failures」、action-feedback「Shared failure popup」）：動作送出時用共用的動作等待（擋點擊、0.45 秒後墨點），選項與按鈕不換成停用的樣子；被拒或連線失敗時不開共用失敗彈窗，前層顯示失敗結果（晃一次、`role="alert"`）與台詞、沒有選項與卡片：`BAG_FULL`「<分類>的格子滿了」（拆下是魔石、合成是成品的分類）、`NOT_ENOUGH_MONEY`「金錢不足」、連線失敗或沒有認得的原因「連線失敗」、其他原因用畫面原有的文字，台詞照規格的表；點對話框或背景後回到送出當時的畫面（確認，或按再做一次的那個結果），石頭、開關、數量都保留；`NOT_ENOUGH_MONEY` 後照 action-feedback「Money is reloaded after NOT_ENOUGH_MONEY」重讀角色；再做一次失敗時次數重算。先寫規格四個 Scenario 與 action-feedback「The forge does not use the popup」的失敗測試，再實作。墨點出現時金錢顯示「—」只做畫面確認。

## 9. 換上新畫面與清理

- [ ] 9.1 [after: 7.3, 8.1] `GameScreen.tsx` 改用新的鐵舖畫面：從市集點鐵舖以圓形展開進入、入口按「市集」以反向收回並帶著最新的金錢回市集（forge-screen「Entering and leaving the forge screen」不變）；去來源時鐵舖留在後面不卸載。驗證：`GameScreen.test.tsx` 裡鐵舖相關的測試改成新畫面後通過，進出原點的測試不動。
- [ ] 9.2 [after: 9.1] 刪掉舊鐵舖（design「舊圖與翻書程式的清理」「捲動提示跟著舊版面一起拿掉」「先換畫面，再另開變更移除舊的合成 API」）：舊的帳簿、紙卡、印章、結果彈窗元件、鐵舖用的捲動提示與它們的測試和 CSS、`frontend/src/render/forgeLedgerBook.ts` 與測試、三張 `frontend/src/assets/forge/ledger-*.webp`、`screenImages.ts` 與 `timings.ts` 裡只有舊鐵舖在用的項目、`frontend/src/game` 裡 2.2 分出來的舊函式（含異類合成、同類組數）；共用彈窗裡為鐵舖結果做的部分一併拿掉（action-feedback「Popup button colours」「Disabled controls look」「Popup papers」拿掉鐵舖的例子後，對應的測試跟著改）。`frontend/src/render/bookFlip.ts` 商店還在用，要留；`frontend/src/api/client.ts` 的 `merge-stones`、`merge-cross` 方法與型別留到下一個變更。刪每一張圖之前先 grep 確認沒有別處引用。驗證：`grep -rn "merge-stones\|merge-cross\|mergeStones\|mergeCross\|ledger-\|forgeLedgerBook" frontend/src/ui frontend/src/game frontend/src/render` 沒有結果，`pnpm check` 通過。

## 10. 驗證

- [ ] 10.1 [after: 9.2] 實機確認並截圖：用測試帳號在舞台高 624、700、780 各走一遍——入口；精鍊（清單、有石頭的精鍊頁、沒有石頭列 18 種、確認、成功、失敗、用安全精鍊石、再精鍊到「第 3 次」與到上限）；鑲嵌（清單含 4 孔全滿的列、孔頁、魔石頁含「已鑲嵌」、鑲嵌、拆下的警告、鑽孔與再鑽孔）；合成（五個分類各一、精鍊石分類兩種配方、配方頁、確認的滑桿、結果、再合成、一路按「配方」再返回、去商店買材料再回來）；金錢不足；讀取失敗與再試一次。逐頁對照 `SmithTalk.dc.html` 與 Design Source 的數值表，624 高時確認卡片放得下或在卡內捲動、整頁不捲動；`prefers-reduced-motion` 下不位移、不晃。把截圖路徑與看到的差異回報給主 session。
- [ ] 10.2 [after: 10.1] `./scripts/check.sh` exit code 0。
