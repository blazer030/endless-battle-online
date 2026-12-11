## Why

職業改版後，屬性只打算來自魔劍士線的技能（機制成品「戰鬥流程的調整」）。現在角色在建角時選一個屬性、整場戰鬥都帶著它，武器也各帶一個屬性但戰鬥不用；這兩個來源要拿掉，屬性相剋才會變成技能帶來的選擇。使用者 2026-12-12：「角色與裝備改成無屬性。然後戰鬥流程這個可以先做。」

## What Changes

- **BREAKING** 角色沒有屬性：建角不再選屬性、請求不再需要 `element`（送了會被忽略）、錯誤代碼 `ELEMENT_INVALID` 拿掉、角色回應不再有 `element`、`characters` 資料表拿掉 `element` 欄位。
- 戰鬥中玩家是無屬性（屬性 0），對任何屬性的怪物倍率都是 1.0、怪物打玩家也是 1.0。只有技能效果（攻擊屬性、防禦屬性）能讓玩家在那段時間帶屬性；怪物的屬性、相剋表與技能的屬性效果都不變。
- **BREAKING** 裝備沒有屬性：道具定義、`backend/content/items.json`（57 把武器）、後台的道具紀錄與表單都拿掉 `element`。這個欄位現在只存在內容裡，戰鬥沒有用到。
- **BREAKING** `GET /api/public/settings` 不再回 `elements`。
- 建角畫面的登記證拿掉「屬性」一列與莉瑟對應的台詞；角色頁的登記卡不再顯示屬性。
- 平衡報告的參考角色原本是地屬性，改成無屬性後基準重算並重存。
- 推翻的舊規則：裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）沒有針對屬性的條目；這次推翻的是沿用 WOG 的「角色建角選屬性」與「武器帶屬性」，依據是機制成品的職業改版方向。

## Non-Goals (optional)

見 design.md 的「Goals / Non-Goals」。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `character-creation-rules`: 建角不再選屬性，`ELEMENT_INVALID` 拿掉。
- `title-and-character-creation`: 登記證少「屬性」一列，出發條件變成四列。
- `public-game-data`: `GET /api/public/settings` 只回性別與出身。
- `character-screen`: 登記卡不顯示屬性。
- `game-api-contract`: 畫面從公開資料取的名稱不含屬性。
- `critical-hits`: 建角請求的欄位不含屬性（情境文字跟著改）。
- `combat-formulas`: 新增「玩家與裝備沒有屬性」。
- `admin-console`: 道具表單沒有屬性欄位。

## Impact

- Domain：`backend/EndlessBattle.Domain/Characters/`（Character、CreateCharacterCommand、CharacterFactory、CharacterOptions、CombatBridge）、`backend/EndlessBattle.Domain/Battle/ElementTable.cs`、`backend/EndlessBattle.Domain/Items/ItemDefinition.cs`、`backend/EndlessBattle.Domain/ErrorCodes.cs`
- Application：`backend/EndlessBattle.Application/Balance/`（參考角色）、`backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs`、`backend/EndlessBattle.Application/Skills/SkillSummary.cs`（屬性名稱的來源）
- Infrastructure：`backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs`、`backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs`、scaffold 產生的 model（用 scripts/scaffold-db.sh 重產）
- Api：`backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs`、`PublicEndpoints.cs`、`Contracts.cs`；`backend/openapi/` 兩份文件重新產生
- Tests：`backend/EndlessBattle.Tests/`（建立角色的測試資料、建角、公開資料、戰鬥屬性、內容載入、平衡基準 `backend/balance-baseline/report.json`）
- content：`backend/content/items.json`
- db：`backend/db/ddl/` 新增一個 migration
- frontend：`frontend/src/ui/create/`、`frontend/src/ui/character/RegistrationCard.tsx`、`frontend/src/game/`（character、characterScreen、creationOptions、creationDraft、errorText）、`frontend/src/api/`（characterData、publicData、schema.ts 重新產生）、`frontend/src/assets/title/element-*.webp`
- admin：`admin/src/content/items/`、`admin/src/api/schema.ts` 重新產生
