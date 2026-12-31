## Why

禁區 2～5 星的解放任務各要交一把鑰匙，但鑰匙只能在勳章所用勳章換，而任務清空後勳章沒有任何來源，所以禁區解放不了。使用者 2026-12-31 決定：「可以用那個地區的稀有怪的掉落物合成」「各1 然後愈高星的各要愈多這樣」，好處是專屬素材「之後也可以拿來合成裝備什麼的」。

## What Changes

- 新增四種素材，禁區四個地點的稀有怪各掉一種：零號實驗體掉零號核心、末代守備官掉守備官徽印、最後一刻掉停擺的秒針、無名神的半身掉無名神殘片。原本的掉落不動。
- 新增四個鐵舖配方，把四種素材合成鑰匙。每一把都四種全要，愈高星各要愈多：洞窟鑰匙各 1、日末鑰匙各 2、靜止鑰匙各 3、黑曜鑰匙各 4。成功率 100%，每次 1,000 金。
- 勳章所拿掉四個換鑰匙的項目（honour-3、honour-4、honour-29、honour-101），鑰匙只剩合成一種取得方式。推翻 region-liberation 規格「鑰匙保留在勳章所兌換」的部分。
- 四種素材與四把鑰匙有自己的道具圖（EBO-design 產圖，匯入前要使用者同意；匯入前顯示佔位圖）。

## Capabilities

### New Capabilities

- `restricted-zone-keys`: 禁區鑰匙的取得方式：稀有怪的專屬素材與合成配方。

### Modified Capabilities

- `region-liberation`: 「Every place is entered without a key or a pass」裡鑰匙保留勳章所兌換的部分，改成由鐵舖合成取得。
- `honour`: 「Exchange details in the listing」的例子拿掉已刪除的 honour-29（靜止鑰匙）。規則不變。
- `honour-screen`: 「Reward pictures」的例子拿掉靜止鑰匙，「Arriving from the forge」的例子由已刪除的 honour-3 改用 honour-142（劣質打孔石）。規則不變。

## Impact

- content：`backend/content/items.json`（四種素材）、`backend/content/monsters.json`（四隻稀有怪的掉落）、`backend/content/recipes.json`（四個配方）、`backend/content/honour-shop.json`（拿掉四項）
- frontend：`frontend/src/assets/content-manifest.json`（八張道具圖，用 `tools/assets` 匯入）
- 程式行為、資料表、API 都不改；`frontend/src/game/inventory.ts` 只改一行過期的註解。
- 封存後要更新「EBO 遊戲機制」成品；使用者手上的內容試算表是舊的副本，要重新匯出。
