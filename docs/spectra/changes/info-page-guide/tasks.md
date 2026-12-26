## 1. 公開 API

- [ ] 1.1 `GET /api/public/info/guide` 不用 token 回 `areaStars`、`inn`、`mercenaries`、`proficiencyLevelTotals`（規格 public-game-data「Public rule data for the information page」；design.md「回應的形狀」）。資料由 Application 從內容組好，endpoint 只轉型別；公開大區沿用怪物分頁的集合。一次一個失敗測試（`EndlessBattle.Tests`，用 `TestContent/` 或測試內建立的內容）：`Info_guide_is_readable_without_a_token`、`Star_levels_of_the_public_areas`、`Inn_rooms_carry_the_price_per_level`、`Mercenaries`、`Proficiency_totals`（例子表兩列）。
- [ ] 1.2 [after: 1.1] 產生 OpenAPI 與 `frontend/src/api/schema.ts`（不手改）；資訊頁機制資料的 client 與 Converter（DTO→VO）用假資料先寫測試再實作。

## 2. 網址與分頁

- [ ] 2.1 `src/game/infoPath.ts` 擴充到機制分頁，照 design.md「網址」（規格 info-page「Guide section of the information page」的例子表「where a guide address leads」三列）。先寫 Vitest（純函式），前三個分頁原有的測試保持通過。
- [ ] 2.2 [after: 2.1] 上方列出現第四個分頁「機制」、五個類別的切換（換類別加瀏覽紀錄並捲回最上面）。先寫 Testing Library：`Guide addresses`、`Changing topic`，再實作。

## 3. 機制內容

- [ ] 3.1 內容核對（不寫程式）：把 design.md「內容」五類的每個寫死的數字與每句規則敘述對照 `backend/EndlessBattle.Domain` 現行程式碼，做成對照表（敘述 → 類別或常數）放在回報裡。不一致的停下回報，不自行改文字、不改規則；主 session 確認後才繼續 3.2。design.md「文字與固定數字寫在前端資料檔，內容檔的數字走 API」。
- [ ] 3.2 [after: 3.1] 機制內容的資料檔（`src/game`，純 TS）：五類、每類的卡片照 design.md「內容」的順序與區塊種類（段落、條列、公式、數值格、表格、步驟、流程、相剋鏈、四個 API 區塊）；檔案最上面註明寫死的數字來自哪些 Domain 類別。先寫測試 `Cards of each topic`（例子表五列的標題與順序），再寫資料。
- [ ] 3.3 [after: 1.2, 3.2] API 區塊的資料整理（`src/game`，假資料先寫測試）：星數表（全部大區相同時一張、不同時每區一張；等級加成 0 寫「—」；解放隻數各星不同時那句不帶數字）、旅館表與小時數、傭兵表、熟練度累積點數（null 時不顯示）——design.md「內容怎麼用 API 的數字」。
- [ ] 3.4 [after: 2.2, 3.3] 機制頁與卡片元件（規格 info-page「Guide section of the information page」；design.md「版面」與 Design Source）：面板與類別列、卡片格線（電腦兩欄、整列寬的卡片跨兩欄、手機一欄）、各種區塊、流程在手機直排、API 區塊的讀取中與讀取失敗＋重試（其餘文字照常顯示）。規格其餘情境各一條 Testing Library 測試：`The star level table`、`Areas with different star levels`、`The room table`、`The mercenary table`、`Proficiency totals`、`The rule data fails`、`Phone width`（只驗一欄的結構，樣式不寫測試）。顏色只用色票的 Tailwind 類別。

## 4. 驗證

- [ ] 4.1 [after: 3.4] 實機對照稿（`.spectra/design-cache/info-page-guide/InfoFit.dc.html` 與 `.design-work/shots/info-mech-pc.png`、`info-mech-m.png`、`info-mechPet-*.png`）並截圖五類，1280 與 390（另抽 360、768）：沒有整頁橫向捲動；直接開各類網址、重新整理、瀏覽器上一頁正確；攔掉 API 時四塊顯示失敗、其餘照常；前三個分頁照常。回報沒驗到的項目與自行對應的色碼。
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
