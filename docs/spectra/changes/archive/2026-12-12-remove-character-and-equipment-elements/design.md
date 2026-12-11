## Context

現況（2026-12-12 讀程式確認）：

- 角色：`Character.Element` 是建角時選的 1～6（地、水、火、木、風、毒），存在 `characters.element`（`TINYINT NOT NULL DEFAULT 1`）。`CombatBridge` 把它帶進戰鬥的 `CombatantState.Element`，`RoundResolver` 用 `ElementTable.Multiplier(攻方屬性, 守方屬性)` 算相剋：佔優 1.2、劣勢 0.8、任一方是 0 就是 1.0。
- 裝備：`ItemDefinition.Element` 只從內容讀進來，Domain 沒有任何地方用它；`backend/content/items.json` 3,095 件道具裡有 57 件帶 `element`，全部是武器。遊戲 API 的道具回應與前端道具詳情都沒有這個欄位，只有後台的道具紀錄與表單有。
- 技能：`AttackElementEffect`、`DefenseElementEffect` 讓施放者在效果期間改用指定屬性攻擊或防禦，`ElementAdvantageEffect` 放大佔優時的倍率。
- 公開資料：`GET /api/public/settings` 回 `elements`（含各自剋誰、被誰剋），只有建角畫面與角色頁用。
- 屬性名稱清單放在 `CharacterOptions.Elements`，`ElementTable` 與 `PublicEndpoints` 都從那裡讀；技能說明（`SkillSummary`）自己有一份名稱對照。
- 平衡報告的參考角色用 `Element: 1`（地）建立。
- `character_champions.element` 欄位存在，但目前沒有任何程式讀寫這張表。
- 建角登記證的各列是 CSS 排的（`create-row`），不是印在底圖上。

## Goals / Non-Goals

**Goals:**

- 角色與裝備都沒有屬性；玩家在戰鬥中預設無屬性，只有技能效果能暫時給屬性。
- 建角、角色頁、公開資料、後台道具表單都不再出現角色或裝備的屬性。
- 怪物屬性、相剋表、技能的三種屬性效果、戰鬥事件的 `elementMultiplier` 行為不變。

**Non-Goals:**

- 不改任何技能內容（原風水師等帶屬性效果的招式照舊）；魔劍士線的新技能不在這次。
- 不動怪物的屬性與 `monsters.json`。
- 寵物的屬性（跟原怪物）等寵物改版再做。
- 不處理 `character_champions` 資料表（沒有程式在用）。
- 不調整平衡：玩家失去屬性後的強弱變化只重存基準，不改數值。

## Decisions

### 角色的屬性整個拿掉，不留欄位

`Character`、`CreateCharacterCommand`、角色回應、`characters.element` 都拿掉，不是留著固定填 0。留著的欄位之後一定會有人誤用。資料表欄位用新的 migration `ALTER TABLE characters DROP COLUMN element`；這跟 critical-hits 拿掉 `special_attack_name` 欄位是同一種做法，`DROP COLUMN` 不在需要另外同意的語句（`DROP TABLE`、`DROP VIEW`、`DROP DATABASE`、`TRUNCATE`）裡。現有角色選過的屬性會消失，這是預期的結果。

這是 Claude 的決定，使用者可以改成「保留欄位不用」。

### 建角請求送了 element 就忽略

跟現有的 `allocation` 一樣：請求裡多帶 `element` 不報錯、也不存。`ELEMENT_INVALID` 從 `ErrorCodes` 拿掉，前端 `errorText` 對應的文字一起拿掉。

### 玩家在戰鬥中的屬性固定是 0

`CombatBridge` 建立玩家的 `CombatantState` 時屬性填 0。`ElementTable.Multiplier` 現有的規則「任一方是 0 就是 1.0」不變，所以玩家打怪、怪打玩家都是 1.0；`BattleModifiers.AttackingAs`／`DefendingAs` 照舊在技能效果期間把屬性換成指定的值。`ElementAdvantageEffect` 只在佔優時放大，玩家沒用屬性技能時不會生效。

### 屬性名稱清單搬到 ElementTable

`CharacterOptions.Elements` 拿掉後，六個屬性的編號與名稱放進 `ElementTable`（Domain），`SkillSummary` 改從那裡取名稱，不再自己留一份。這是結構性變更，單獨 commit。

### 公開資料不再回 elements

沒有畫面需要了。之後魔劍士線要在畫面上說明相剋時，再依那時的畫面需求加專屬的資料，不先留著。

### 裝備的 element 從內容與程式一起拿掉

`ItemDefinition`、`ItemCodec`、後台 `ItemRecord`、admin 的道具 VO 與表單都拿掉 `element`；`items.json` 57 件武器的 `element` 鍵刪掉。內容檔的格式與鍵的順序照 `ContentFileFormatter` 既有的輸出，不手動重排其他欄位。`tools/content-sheet` 是照內容檔的鍵動態產生欄位，不用改程式；任務裡用一次匯出再匯入確認往返不變。

### 畫面只拿掉一列，不重新設計

登記證的列是 CSS 排的，拿掉「屬性」一列後由主 session 實機確認 390×624 與 390×780 兩種高度的版面；看起來不對再請 EBO-design 出稿，這次不預先排設計工作。`frontend/src/assets/title/element-*.webp` 六張圖與 `elementIcons` 一起刪掉（素材庫的紀錄由 EBO-design 更新）。

### 平衡基準重算

參考角色原本是地屬性：打水屬性怪 ×1.2、打毒屬性怪 ×0.8、被毒屬性怪打 ×1.2、被水屬性怪打 ×0.8。改成無屬性後這四種情況都變回 1.0，所以有水、毒屬性怪物的地點數字會變，其他地點不變。實作時先確認「只有這些地點變了」，再重存 `backend/balance-baseline/report.json`。

## Implementation Contract

**行為**

- `POST` 建角：請求需要 `name`、`sex`、`birth`、`jobId`；帶 `element` 會被忽略。回應與 `GET /api/characters/me` 的角色資料沒有 `element`。
- `GET /api/public/settings`：回 `sexes` 與 `births`，沒有 `elements`。
- 戰鬥：玩家沒有屬性技能效果時，`attack` 事件的 `elementMultiplier` 一律是 1；有 `AttackElement`／`DefenseElement` 效果時照現行相剋表。
- 內容載入：`items.json` 沒有 `element` 鍵；道具定義沒有屬性。
- 資料表：migration 套用後 `characters` 沒有 `element` 欄位。
- 建角畫面：登記證是 名字、性別、出身、職業、能力 五列；四列都填了才能出發。角色頁登記卡顯示性別與出身。
- 後台道具表單：任何分類都沒有屬性欄位。

**介面與資料**

- migration 檔名 `backend/db/ddl/V000000035__drop_character_element.sql`，步驟：新增 migration → `docker compose up -d` → `./scripts/scaffold-db.sh` 重產 model（硬規則 3、4：不手改產生檔）。
- `backend/openapi/` 兩份文件由 `dotnet build` 產生，`frontend/src/api/schema.ts` 與 `admin/src/api/schema.ts` 用各自的 `pnpm generate:api` 產生（硬規則：產生檔不手改）。
- 內容只改 `backend/content/items.json`（硬規則 6），測試用內容 `EndlessBattle.Tests/TestContent/` 有 `element` 的道具一起拿掉。
- 錯誤只回代碼；這次只有拿掉 `ELEMENT_INVALID`，沒有新增。

**驗收**

- 規格差異的每個情境都有測試。
- `./scripts/check.sh` exit 0（含 API 文件與型別是最新的檢查）。
- 平衡基準：重算後只有含水、毒屬性怪物的地點有變化，確認後重存。
- 主 session 實機確認建角與角色頁兩種高度的版面。

**範圍**

- 在範圍內：上面列的角色、戰鬥橋接、公開資料、道具內容與後台、前端建角與角色頁、平衡基準。
- 不在範圍內：技能內容、怪物、寵物、冠軍資料表、任何數值調整。

## Risks / Trade-offs

- 現有存檔的角色屬性會被丟掉，無法復原。目前只有測試環境的存檔，可以接受。
- 玩家少了一個固定的相剋來源，對水屬性怪變弱、對毒屬性怪變強；平衡另有人負責，這次只重存基準。
- 屬性相剋在魔劍士線的技能做出來之前，玩家幾乎用不到（只剩現有少數帶屬性效果的技能）。
- 測試裡建立角色的地方很多（約 70 個測試檔提到 element，估計值，以實際編譯錯誤為準），拿掉建構參數會一次改到很多檔；用結構性 commit 分開。
- 完成後仍不能部署 NAS（怪物重調前）。
