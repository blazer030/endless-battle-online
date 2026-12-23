## Why

冒險舞台上的主角與怪物到現在都還是同一張示意圖：28 組職業戰鬥圖（其中 20 組使用者已確認）與 43 隻怪物的五格戰鬥圖都產好了，卻沒有任何畫面用得到，內容圖管線也只認單張圖、放不進多格圖。使用者 2026-12-23 決定先安排戰鬥畫面的更新，分五段做；這是第一段：把戰鬥圖送上舞台，讓主角與怪物照戰鬥事件換姿勢。

## What Changes

- **戰鬥圖管線**：內容圖多兩個類別 `job-battle-sprites`（鍵 `<職業 id>-male`／`-female`，12 格排 6×2）與 `monster-battle-sprites`（鍵 `<怪物 id>`，5 格一排）。`tools/assets` 的 `import` 讀橫排圖與旁邊的格子資料（職業另帶喝藥格），不重新構圖、只排版與壓縮，上傳 R2 並把格寬高、欄數、格數、腳底線、飄浮高度、施法點、待機高度與右側伸出量寫進清單；`missing` 多兩行；build 時瘦身的清單保留這些數字。
- **通用替代圖進 repo**：通用職業（兜帽斗篷小人，12 格）與通用怪物（黑煙團，5 格）當設計素材放 `frontend/src/assets/adventure/`，由 `design` 指令的新選項排版產生，連同格子資料一起進 git。清單沒有、或 R2 載入失敗的職業與怪物都用它；名牌與戰報照真實名稱。
- **第一批匯入**：使用者確認過的 20 組職業戰鬥圖與 43 隻中央大陸怪物戰鬥圖。祈禱師、格鬥家、馴獸師、咒術師共 8 組舊版不匯入，先用通用職業圖（使用者 2026-12-23：「舊的也先用替代圖」）。
- **舞台換成戰鬥圖**：主角站 x 124、怪物站 x 292（腳底中心），縮放 0.5、用腳底線對地面線；會飛的怪物浮在地面線上方、倒下時落地。主角有待機、舉起＋揮擊、施法、集氣、受擊、閃避、倒下、勝利、喝藥、逃跑用的行走格；怪物有待機、撲擊、施法、受擊、MISS 後跳、倒下淡出。原本的共用主角圖、共用怪物圖與喝藥瓶圖示拿掉。
- **出手播哪一組格**：看這一下的各份——全是物理播舉起＋揮擊，全是魔法播施法，兩種都有時看職業偏哪一邊。職業偏哪一邊由 Domain 從 `damage.normalAttack` 與兩個加乘算出，角色資料多 `dominantAttackKind`。
- **技能名改成頭上大字**：主角的技能牌改成頭上的大字；怪物施展技能時播施法格、頭上同樣出大字（主規格寫的青色技能牌從來沒有實作，這次一併改掉）。技能事件多 `role`（`Attack`／`Support`），用來決定主角施展時播集氣格還是施法格。
- **太大的怪物留在舞台內**：站位依圖的右側伸出量往左讓；名牌放在怪物腳邊（所有怪物同一位置），怪物技能名依待機高度放在頭頂上方、主角技能名跟著大型怪物往左讓；九隻大型怪物（1009、1015、1027、1029、1030、1032、1033、1035、1043）逐隻實機確認。
- **寵物只挪位置**：寵物剪影與名牌移到主角後方（x 52），主角不再因為帶寵物往左移；寵物的其他呈現不變。
- 不涉及裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的任何一條。

## Non-Goals (optional)

（見 design.md 的 Goals / Non-Goals。）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `content-assets`：類別從十個變十二個；新增戰鬥圖的匯入、清單欄位、查找與缺圖報告；通用戰鬥圖由 `design` 指令產生；舞台缺圖的情境改成通用戰鬥圖。
- `adventure-screen`：「Battle presentation」從共用圖改成戰鬥圖與各事件的姿勢；新增戰鬥圖的擺放、出手播哪一組格、主角與怪物的姿勢、頭上的技能名、大型怪物的讓位。
- `battle-pacing`：「The adventure screen plays one action at a time」改成出手在事件後固定時間命中、多段與回位可以跨到下一個動作。
- `monster-skills`：「The stage and log show monster skills」的舞台部分從青色技能牌改成施法格與頭上大字。
- `central-continent-monsters`：「Central continent monsters have images」加上戰鬥圖，舞台不再是共用圖。
- `game-api-contract`：技能事件多 `role`；角色資料多 `dominantAttackKind`。

## Impact

- Domain：`JobDamage` 多「偏哪一邊」的計算；`SkillEvent` 多技能角色。
- Api：`CharacterResponse`、`SkillEventResponse` 多欄位；`backend/openapi/EndlessBattle.Api.json` 重新產生。
- Tests：`EndlessBattle.Tests` 的 Domain 與 API 測試。
- content：不改 `backend/content/*.json`；`frontend/src/assets/content-manifest.json` 由 `import` 指令多 63 筆。
- frontend：`src/api/schema.ts`（產生檔）、`src/api/adventureData.ts` 與角色轉換、`src/game`（舞台模型、姿勢模型）、`src/render/contentAssets.ts`、`src/ui/adventure`、`src/motion/timings.ts`、`src/assets/adventure/`、`vite-plugins/slimContentManifest.ts`。
- tools/assets：`import`、`design`、`missing` 與清單型別。
- docs：`docs/art/README.md`。
- 不涉及 Application、Infrastructure、db、admin。
