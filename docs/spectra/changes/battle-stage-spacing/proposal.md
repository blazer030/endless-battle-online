## Why

冒險舞台上主角與怪物站得太近：一般怪物的中心距是 168，大型怪物為了不超出右緣被往左推，熔岩幼龍（1033）只剩 131，晶霜石人（1035）會碰到主角的劍。原因是現在用「所有格裡最寬的那一格」（多半是倒下或撲擊）決定怪物平常站在哪裡。使用者實機看過後說：「我覺得角色和怪物的距離可以再遠一點 現在好像靠的有點近，一些比較大的直接快貼在一起」。

## What Changes

- **主角往左、怪物往右**：主角站位從 x 124 改成 104，一般怪物從 292 改成 304，一般怪物的中心距從 168 變 200。
- **怪物平常站位只看待機與施法兩格的寬度**：站位＝min(304, 386 − max(待機右伸, 施法右伸))。現有 43 隻裡只有 1033、1035、1043 會讓位（站 292、287、298 上下），其餘都在 304。
- **太寬的格只在那一格往左移**：怪物任何一格（含動作的位移）畫出來的中心不超過 386 − 那一格的右伸；倒下、撲擊、受擊太寬時只有那一格往左，影子跟著往左同樣的量，平常站位不變。
- **清單改存每格的左伸與右伸**：戰鬥圖清單的 `sprite` 多 `frameReach`（依格序、每格一組 `[左伸, 右伸]`），取代只有一個數字的 `rightReach`。這次的站位只用右伸；左伸是替之後的寵物演出先存。`tools/assets` 匯入時量每一格；另加 `remeasure` 指令替已上傳的戰鬥圖補量、只改清單、不重新上傳。通用戰鬥圖的 `.json` 一併補。
- **連動的位置**：怪物名牌跟著平常站位（左緣＝站位 − 74）；主角技能名固定在主角頭上（中心 x 110），不再跟著大型怪物往左讓；怪物技能名的中心 x 加上限（四個字 301、五個字以上 292），彈出放大時不出右緣；升級字中心 x 76；寵物剪影腳底中心從 x 52 改成 44；主角衝刺距離與怪物撲擊的接觸點照新的實際站位算。
- 不涉及裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的任何一條。取代的是剛封存的 `battle-sprites-on-stage` 的站位決定（見 design.md 的 Supersedes）。

## Non-Goals (optional)

（見 design.md 的 Goals / Non-Goals。）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `adventure-screen`：「Battle sprites on the stage」的站位；「Large and hovering monsters keep clear of the edge and the name plate」改成平常站位只看待機與施法、每格各自夾在右緣內；「Skill names over the caster」的兩個技能名位置；「Hero poses」「Monster poses」的衝刺距離、接觸點與單格左移；「Battle presentation」的寵物位置與升級字位置。
- `content-assets`：「Battle sprite sheets」「Content manifest」「Generic battle sprites」「Battle sprite lookup」的格子資料從 `rightReach` 改成 `frameReach`；新增補量指令。

## Impact

- frontend：`frontend/src/game/battleSprites.ts`、`frontend/src/game/monsterPose.ts`、`frontend/src/game/heroPose.ts` 與各自的測試；`frontend/src/ui/adventure/AdventureStage.tsx`、`frontend/src/ui/adventure/AdventureStage.css`、`frontend/src/ui/adventure/BattleSpriteFigure.tsx`；`frontend/src/render/contentAssets.ts` 與測試；`frontend/src/assets/content-manifest.json`（69 筆戰鬥圖的 `sprite`）；`frontend/src/assets/adventure/generic-job-battle-sprite.json`、`frontend/src/assets/adventure/generic-monster-battle-sprite.json`。
- tools/assets：`tools/assets/src/spriteSheet.ts`、`tools/assets/src/cli.ts`、`tools/assets/src/manifest.ts`、`tools/assets/src/storage.ts`、`tools/assets/src/r2Storage.ts` 與測試；新增補量指令的模組與測試。
- 文件：`docs/art/README.md`（格子資料的說明、指令）；`CLAUDE.md` 的指令清單（由主 session 改）。
- 不碰後端、資料庫、內容檔、admin、OpenAPI 與 `schema.ts`。R2 上的圖檔不重新上傳。
