## Context

`backend/EndlessBattle.Application/World/InfoWorld.cs` 有一份寫死的名單 `UnpublishedAreaIds = ["restricted"]`，`PublicAreas`／`PublicPlaces` 用它過濾；怪物（`InfoMonsterService`）、道具（`InfoItemService`）、機制（`InfoGuideService`）三支公開 API 都走這裡。主規格 `public-game-data` 的三條 Requirement 也直接寫了 `restricted`。

現況（主 session 2026-12-28 查的）：`world.json` 有五個大區，禁區（`restricted`）含地點 17～20；`encounters.json` 裡這四個地點共 50 列、38 隻怪物（monster-1174～1211）；`frontend/src/assets/content-manifest.json` 裡這 38 隻的 `monsters/…` 與 `monster-battle-sprites/…` 都有條目（只對過清單，沒有逐張開圖）。

## Goals / Non-Goals

**Goals**

- 大區公不公開由內容檔決定，規格與程式不再提特定大區。
- 做完後禁區出現在資訊頁。

**Non-Goals**

- 地點、怪物、道具層級的開關；影響遊戲內能否前往；資訊頁畫面改版。

## Decisions

### 使用者定的

- 機制留著、改成內容檔的欄位（2026-12-28，兩個做法裡選「2」：`world.json` 的大區多一個是否公開的欄位，規格只寫標成不公開的大區不出現）。

### 主 session 定的（列給使用者，可以改）

- **欄位名 `published`**，布林、可省略，沒寫＝公開。寫回檔案時公開的不寫欄位，只有 `false` 才寫——這樣正式內容這次完全不用動，之後大多數大區也不會多一行。
- **只管資訊頁**：遊戲內的地圖、冒險、解放都不看這個欄位。後台開關的文字寫「公開在資訊頁」，避免被當成遊戲內的開關。
- **後台 API 的大區紀錄一律帶 `published` 布林**（不省略），表單好處理；省略只發生在寫檔。
- **測試用的不公開大區叫 `hidden`**，不再用 `restricted` 這個 id，免得又讓人以為規則認 id。另加一條情境：沒有欄位的 `restricted` 是公開的。
- **道具規格的例子「禁區之牙」改名「祕境之牙」**：那一列是假資料的名字，改掉只是避免誤會。

## Implementation Contract

**範圍內**：`AreaDefinition` 多 `Published`（預設 true）；`JsonGameContent` 讀 `published`（非布林報錯、訊息含大區 id 與欄位名）；`InfoWorld.PublicAreas` 改成 `area.Published`、刪掉 `UnpublishedAreaIds`；後台大區紀錄的讀寫與草稿驗證；admin 大區表單的開關與清單標籤；`tools/content-sheet` 大區表多一欄；admin 的 OpenAPI 與 `admin/src/api/schema.ts` 重新產生。

**範圍外**：遊戲 API（`v1`）與遊戲前端不改；`backend/content/world.json` 不改。

**完成時看得到的**：

- `GET /api/public/info/monsters` 的 `areas` 有五個大區、含 `restricted`；`places` 含地點 17～20。
- 測試內容裡 `published: false` 的大區不出現在怪物、道具、機制三支 API。
- 後台把某個大區關掉再存，草稿的 `world.json` 多 `"published": false`；打開再存，欄位消失。
- `./scripts/check.sh` exit 0。

測試照專案規則：用假內容（`EndlessBattle.Tests/TestContent/` 或測試內組的內容），不讀正式內容、不釘正式內容的筆數。現有用 `restricted` 當不公開大區的測試改成用帶 `published: false` 的大區。

## Risks / Trade-offs

- 禁區的怪物圖沒有逐張看過；公開後若有缺圖，資訊頁會顯示佔位圖，不會壞。實機確認時翻一遍禁區四個地點。
- 禁區公開後，原本標「未開放掉落」的道具（只在禁區掉的）會改成列出實際來源，道具分頁的內容會變多，屬於預期。
- 這個欄位現在沒有任何大區用到 `false`；它存在是為了之後新大區能先藏。

## Open Questions

（無）
