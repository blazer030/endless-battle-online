## 1. 準備：屬性名稱清單搬家（結構性）

- [ ] 1.1 六個屬性的編號與名稱由 `ElementTable` 提供，`SkillSummary` 的屬性名稱與 `ElementTable.StrongAgainst`／`WeakAgainst` 都從它讀，`CharacterOptions.Elements` 暫時轉呼叫它；行為不變，現有測試（`ElementTableTests`、`SkillSummaryTests`、公開資料的測試）改動前後都綠。單獨以結構性變更 commit。

## 2. 戰鬥：玩家沒有屬性

- [ ] 2.1 [after: 1.1] 玩家進戰鬥時屬性是 0。先寫失敗測試 `Player_enters_battle_without_an_element`（放在現有測試 `CombatBridge` 的類別；沒有就新增 `CombatBridgeTests`）（任一角色轉成 `CombatantState` 後 `Element` 為 0），再讓 `CombatBridge` 填 0（設計決定「玩家在戰鬥中的屬性固定是 0」）。對應 combat-formulas「Players and equipment have no element」的前兩個情境。
- [ ] 2.2 [after: 2.1] 技能效果仍能給玩家屬性。先寫測試 `WogBattleElementTests`（或放進現有的戰鬥屬性測試類別），照規格例子表的七列各一筆：沒有效果時對水、毒、無屬性怪物的 `attack` 事件 `elementMultiplier` 都是 1；`AttackElement` 地打水 1.2、打毒 0.8；`DefenseElement` 地被毒打 1.2、被水打 0.8。預期 2.1 之後這些就會通過，沒通過代表橋接或效果有缺陷，要修。
- [ ] 2.3 [after: 2.1] 平衡報告與職業能力的參考角色不再指定屬性的影響：重算 `backend/balance-baseline/report.json`，先比對新舊報告，確認只有含水屬性或毒屬性怪物的地點數字有變（地屬性參考角色原本打水 ×1.2、打毒 ×0.8、被毒打 ×1.2、被水打 ×0.8），其他地點相同；把「哪些地點變了、方向」寫進 commit 訊息後重存基準。比對結果不符合上述預期就停下回報。驗證：平衡基準測試綠。

## 3. 角色：拿掉屬性

- [ ] 3.1 [after: 2.3] 建角不再驗屬性、帶了也忽略。先寫 API 測試（Testcontainers）`CharacterEndpointsTests.Create_ignores_an_element_in_the_request`（帶 `element` 99 回 201、回應沒有 `element`），並把現有「屬性不合法回 `ELEMENT_INVALID`」的測試刪掉；再拿掉 `CharacterFactory` 的屬性檢查、`ErrorCodes.ElementInvalid`、建角請求與角色回應的 `Element`。對應 character-creation-rules「Creation choices」與 critical-hits「Nobody has a special attack name」（建角請求只列名字、性別、出身、職業）。
- [ ] 3.2 [after: 3.1] 設計決定「角色的屬性整個拿掉，不留欄位」：`Character` 與 `CreateCharacterCommand` 沒有 `Element`，`CharacterRepository` 不再讀寫該欄位（資料表欄位此時還在，靠預設值 1 寫入）。這一項會改到所有建立角色的測試資料；以編譯通過、全部測試綠為驗證。
- [ ] 3.3 [after: 3.2] `characters` 資料表沒有 `element` 欄位。新增 `backend/db/ddl/V000000035__drop_character_element.sql`（`ALTER TABLE characters DROP COLUMN element`）→ `docker compose up -d` → `./scripts/scaffold-db.sh` 重產 model（不手改產生檔）；先在 `DatabaseSchemaTests`（Testcontainers，裡面已有檢查 `special_attack_name` 欄位不存在的測試）加一條 `Characters_table_has_no_element_column`。
- [ ] 3.4 [after: 3.1] `GET /api/public/settings` 只回 `sexes` 與 `births`。先改 `PublicEndpointsTests`：回應沒有 `elements`，並刪掉屬性剋制的測試；再拿掉 `ElementOptionResponse`、`CharacterOptions.Elements` 與 `ElementTable.StrongAgainst`／`WeakAgainst`（沒有其他使用者時）。對應 public-game-data「Public character options」。
- [ ] 3.5 [after: 3.3, 3.4] 重新 build 產生 `backend/openapi/` 兩份文件，`cd frontend && pnpm generate:api`、`cd admin && pnpm generate:api`；驗證：`./scripts/check-api-types.sh` 通過。前端此時會有型別錯誤，留給第 5 組；這一項與 5.1 合在同一個 commit，確保 commit 時 `pnpm check` 是綠的。

## 4. 裝備：拿掉屬性

- [ ] 4.1 設計決定「裝備的 element 從內容與程式一起拿掉」：道具定義與內容沒有屬性。先寫失敗測試 `JsonGameContentTests.Item_with_an_element_is_rejected`（武器帶 `"element": 3` 時載入丟 `GameContentException` 並指出該道具）；再拿掉 `ItemDefinition.Element`、`ItemCodec` 的讀寫、`backend/content/items.json` 57 件武器的 `element` 鍵（用腳本只刪這個鍵，其他位元組不變；用 git diff 確認只有 57 行被刪）。驗證：正式內容載入測試綠。對應 combat-formulas「An item with an element is refused」。
- [ ] 4.2 [after: 4.1] 後台道具紀錄沒有 `element`。對應 admin-console「Items have no element field」。先在後台道具 API 的測試類別加 `Item_record_with_an_element_is_refused`（送 `element` 被拒，照現有未知欄位的回應）與「儲存武器後草稿沒有 `element` 鍵」；再拿掉 `ItemRecord.Element` 與轉換。重新產生 admin 的 OpenAPI 與 `admin/src/api/schema.ts`。
- [ ] 4.3 [after: 4.2] 後台道具表單沒有屬性欄位（admin-console「Items have no element field」的兩個情境）。先改 admin 的元件測試：開武器表單時有武器技能欄位、沒有屬性欄位，儲存送出的紀錄沒有 `element`；再拿掉 `ItemVo`、轉換與表單裡的屬性。`admin/src/content/shared/elements.ts` 仍被技能效果表單使用，保留。驗證：`cd admin && pnpm check`。
- [ ] 4.4 [after: 4.1] 內容試算表往返不變：`cd tools/content-sheet && pnpm cli export` 再 `pnpm cli import` 後 `git status` 顯示 `backend/content/` 沒有變更，匯出的道具工作表沒有 element 欄。這是手動確認，結果寫進任務回報；匯出的 xlsx 不 commit。

## 5. 遊戲前端：建角與角色頁

- [ ] 5.1 [after: 3.5] 設計決定「畫面只拿掉一列，不重新設計」：建角登記證是 名字、性別、出身、職業、能力 五列，四列填完才能出發，送出的請求沒有 `element`。先改 `creationDraft` 與 `CreateScreen` 的測試（「四列填完 出發 可按」「登記證沒有屬性列」「送出的資料沒有 element」），再拿掉 `creationDraft.element`、`creationOptions.elements`、`CreateScreen` 的屬性步驟、`flavor.ts` 的屬性台詞、`art.ts` 的 `elementIcons`、`CreateScreen.css` 的 `.create-element-icon`、`errorText` 的 `ELEMENT_INVALID`、`frontend/src/assets/title/element-*.webp` 六張圖。對應 title-and-character-creation「Fill the registry card at the guild counter」。
- [ ] 5.2 [after: 5.1] 角色頁登記卡顯示性別與出身、沒有屬性。先改 `characterScreen` 與 `RegistrationCard` 的測試（「登記卡沒有屬性」），再拿掉 `Character.element`、`characterScreen` 的 `elementName` 與登記卡的那一項。對應 character-screen「Registration card and portrait」、game-api-contract「Content catalogue endpoint removed」。驗證：`cd frontend && pnpm check`。

## 6. 收尾

- [ ] 6.1 [after: 2.3, 3.5, 4.3, 4.4, 5.2] `./scripts/check.sh` exit code 0（背景執行時不接 `; echo`）。
- [ ] 6.2 [after: 6.1] 回報給主 session：各組 commit、平衡基準變化的地點與方向、試算表往返結果；主 session 實機確認建角與角色頁在 390×624 與 390×780 的版面。
