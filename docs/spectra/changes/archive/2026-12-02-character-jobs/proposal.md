## Why

角色頁第一段（登記證、能力、技能）已上線，但登記證的「轉職」還是繞去舊外殼技能分頁。新比例稿 CharacterFit v40 已畫好職業列表、職業詳細與轉職成功彈窗，這次把轉職搬進角色頁，舊外殼技能分頁只留技能欄。

## What Changes

- **轉職不再卸下裝備（BREAKING，推翻舊規則）**：設計文件 §5.2「轉職後……裝備全部卸下回背包」改成裝備與補給原樣保留；`POST /api/jobs/change` 不再因背包滿回 `BAG_FULL`。使用者 2026-12-02 決定；之後的「職業能力補正、需求不足的裝備變紅失效」記在延後清單，不在這次。
- `GET /api/jobs` 每個職業多帶熟練度數值與職業技能（每級數值列，和技能頁同一份 kind／text；角色目前的技能等級）。
- 角色頁新增職業列表（Class I～V 切換，III～V 敬請期待）與職業詳細（立繪、成長、介紹、職業技能、進階路線或轉職條件、轉職鈕），登記證「轉職」改成打開職業列表。
- 從職業詳細轉職：共用等待墨點；成功後登記證、立繪、技能頁、職業列表換成新狀態，再跳「轉職成功」彈窗；失敗用共用失敗彈窗。
- 內容圖新增三類：`job-scenes`（列表列底圖）、`job-backgrounds`（詳細頁背景）、`job-seals`（一階職業的浮水印章）；補上 8 個 Class II 職業圖示與 12 職場景、背景、4 枚章，上傳 R2。
- 12 職的英文名與介紹集中到 `frontend/src/game/`，建角與角色頁共用，補上 Class II 8 職的文字；內容檔不動。
- 舊外殼技能分頁拿掉學技能與轉職，只留技能欄（5 招）。

## Capabilities

### New Capabilities

- `job-change`: 轉職規則（條件、只換職業、裝備保留）、`GET /api/jobs` 的職業清單與職業技能、`POST /api/jobs/change`。

### Modified Capabilities

- `character-screen`: 登記證「轉職」打開職業列表；新增職業列表、職業詳細、從詳細轉職與轉職成功彈窗。
- `content-assets`: 內容圖類別由八類增為十一類（`job-scenes`、`job-backgrounds`、`job-seals`），缺圖報告與清單格式檢查跟著認新類別。
- `town-screen`: 舊外殼不再是轉職入口；技能分頁只留技能欄。

## Impact

- Domain：`backend/EndlessBattle.Domain/Jobs/`（轉職不卸裝備後，`Unequipping` 只剩其他用途時保留）。
- Application：`backend/EndlessBattle.Application/Jobs/JobService.cs`（`ChangeAsync` 拿掉卸裝備、`ListAsync` 多帶熟練度與職業技能）。
- Api：`backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs`、`Contracts.cs`；`backend/openapi/` 重新產生。
- Tests：`backend/EndlessBattle.Tests/Application/JobServiceTests.cs`（卸裝備、`BAG_FULL` 的測試改寫）、`JobEndpointsTests.cs`。
- frontend：`src/ui/character/`（職業列表、詳細、轉職成功彈窗）、`src/game/`（職業頁純函式、職業文字）、`src/api/`（`schema.ts` 重產、轉換）、`src/ui/SkillsScreen.tsx`、`src/ui/create/`（改用共用職業文字）、`src/ui/GameScreen.tsx`、`src/render/contentAssets.ts` 與 `src/assets/placeholders/`、`src/assets/content-manifest.json`、`src/assets/character/`（設計素材）。
- tools/assets：`src/process.ts`、`src/missing.ts`、`src/preview.ts`（三個新類別）。
- docs：`docs/art/README.md`、`docs/superpowers/specs/2026-10-23-deferred-backlog.md`。
