## Why

資訊頁（`/info`）看不到禁區的地點、怪物與只在禁區掉落的道具來源。原因是 `info-page-monsters` 把「哪些大區不公開」寫成程式裡的一份名單（`InfoWorld.UnpublishedAreaIds`，裡面只有 `restricted`），主規格 `public-game-data` 也直接寫了這個 id。禁區 38 隻怪物的內容與圖後來都做完了，要公開卻得改規格和程式。

使用者 2026-12-28：「沒開是有寫在規格裡面的？感覺這個好像不太像是規格」。「某一區現在公不公開」是內容的狀態，不是規則；規則應該只說「標成不公開的大區不出現」。

## What Changes

- `world.json` 的大區多一個可省略的布林欄位 `published`，沒寫等於 `true`。只影響公開的資訊頁資料（怪物、道具、機制三支 API），不影響遊戲本身——地圖、冒險、解放照舊。
- 公開資料改讀這個欄位；程式裡寫死的不公開名單拿掉，規格不再提 `restricted`。
- 正式內容沒有任何大區標 `published: false`，所以這次做完禁區就會出現在資訊頁。
- 內容後台的大區表單可以切換這個欄位；草稿驗證與 `tools/content-sheet` 的匯出匯入認得它。

## Non-Goals (optional)

- 不做以地點、怪物或道具為單位的公開開關。
- 不讓這個欄位影響遊戲內能不能去那個大區。
- 不改資訊頁的畫面與排版；禁區照現有四區的樣子顯示。
- 不檢查禁區的圖有沒有缺：缺圖照現有規則顯示佔位圖。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `public-game-data`: 怪物、道具、機制三份公開資料改用大區的 `published` 判斷公開與否，不再寫死 `restricted`。
- `content-draft`: 大區紀錄與內容試算表多 `published` 欄位。
- `admin-console`: 大區表單可以編輯 `published`。

## Impact

- Affected specs: `public-game-data`、`content-draft`、`admin-console`
- Affected code:
  - Modified:
    - backend/EndlessBattle.Domain/World/AreaDefinition.cs
    - backend/EndlessBattle.Application/World/InfoWorld.cs
    - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
    - backend/EndlessBattle.Api/Endpoints/Admin（大區紀錄的回應與儲存）
    - backend/openapi/EndlessBattle.Api_admin.json（產生檔）
    - admin/src/api/schema.ts（產生檔）
    - admin/src/content/world/AreaListPage.tsx
    - tools/content-sheet/src（大區表的欄位）
    - backend/EndlessBattle.Tests（公開資料、內容載入、草稿的測試）
  - New: (none)
  - Removed: (none)
- 正式內容 `backend/content/world.json` 不用改。
- 資訊頁前端不用改：禁區會以第五個大區出現在既有的篩選與清單裡。
