## Context

- `AdventureStage.tsx` 的 `RestPlate` 顯示住宿的倒數：每 `RestCountdownTickMilliseconds` 減一、最低停在 1，樣式 `.adventure-rest`（舞台右側、地面線上方）。
- 場間的等待是 `interval` 事件（`battleEvents.ts`）；移動與進入冒險頁的回應會回報剩餘秒數與等待事件（battle-pacing「A move keeps the wait in view」「The adventure screen resumes a wait it did not see begin」），現在遇到場間只讓主角行進、不放牌子。
- 2026-12-24 的 battle-march-and-interval 刪掉了 `NextFightPlate`、`stageModel.ts` 的 `nextFight` 與相關常數；當時的做法可以從該封存的 design 與 git 歷史參考，但舞台之後改過（行進、床、名牌位置），不要整段搬回來。

## Goals / Non-Goals

**Goals**：行進中看得到離下一場還有幾秒，跟住宿牌一致。

**Non-Goals**：見 proposal。範圍只有 `frontend` 的冒險舞台。

## Decisions

**使用者定的（2026-12-28）**

- 把行進中的倒數加回來，像住宿中的那個倒數。Supersedes 12/13「行進中不用顯示倒數牌」。

**主 session 定的（使用者看提案時可以改）**

- **樣子與位置照住宿牌**〔使用者 2026-12-28 看過 EBO-design 的對照圖（共用筆記 next-fight-plate/compare.png）後選的：「倒數牌用條住宿那樣的大牌」；另一個選項是 12/24 拿掉前的小牌〕：同一個位置、同一種牌子，標題「下一場」、大數字、沒有第二行字；圖示用沙漏（舊小牌的那個），不用住宿牌的月亮（EBO-design 建議）。兩塊牌不會同時出現。
- **主角起步才出現**（EBO-dev 讀程式發現、主 session 定）：大牌的位置剛打完時怪物還在倒下、膠著、逃跑的演出，所以倒數照樣從 interval 開始算，牌子等行進速度大於 0 才顯示——打贏後 1300 毫秒、膠著 1400、逃跑 2600（鏡頭往回追時速度是負的，不算）；實際戰鬥裡 interval 比打倒事件晚約 0.5 秒播出（等最後一個動作演完），所以打贏後第一眼看到的是 5、約 0.2 秒後變 4（EBO-dev 實機看到；主 session 定：照條文「從 interval 播出開始數」，不為了從 4 開始再延後）。
- **台上有 NPC 時不顯示**：NPC 的名牌與台詞就在這個位置，遇到 NPC 後主角要 500 毫秒才停下，所以另外寫成一個條件，不靠速度。目前內容沒有 NPC；NPC 遭遇機制使用者 2026-12-28 決定「先留著」，之後設計任務內容時再處理。
- **最低停在 1**：下一場來得比等待晚時（要回應、補播）牌子停在 1，不顯示 0，跟住宿牌一樣。
- **不知道等多久就不顯示**：剛進冒險頁、移動後回報 0 秒時沒有牌子。
- **移動與回來時接著數**：照回報的剩餘秒數，沿用住宿牌現有的規則。
- **牌子出現不淡入**：比照住宿牌現在的做法；之後要加動效再說。

## Implementation Contract

- **行為**：battle-pacing「The adventure screen counts down to the next fight」與改過的兩條；adventure-screen 改過的兩條。
- **結構**：舞台狀態（`stageModel.ts`）記下正在倒數的場間等待（秒數與從哪裡開始），`AdventureStage.tsx` 用跟 `RestPlate` 同一套倒數與樣式畫；兩者共用的部分抽出來，不複製一份。
- **驗收**：規格改到的 Scenario 都有測試並通過；`cd frontend && pnpm check` 通過；實機看過場間、移動後、回到冒險頁、住宿時四種情況。

## Risks / Trade-offs

- 牌子在怪物站的位置，下一隻怪衝進場時牌子要先收掉 → 規格已寫遭遇播出時收起；實機確認沒有重疊的一格。
- 改到兩條很長的既有條文（Battle presentation、Marching between fights）→ 差異規格是整條抄過來只改相關的句子，封存前對一次主規格有沒有被別的變更動過。

- 倒數是每個計時器週期減一、不看實際經過的時間（Codex 審查提出，主 session 決定不修）：分頁被暫停時數字會慢。這是住宿牌既有的做法；回到前景時畫面會重新結算，牌子從回報的剩餘秒數重設。

## Open Questions

- 無。
