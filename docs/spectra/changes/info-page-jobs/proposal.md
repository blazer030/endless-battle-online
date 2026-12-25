## Why

使用者 2026-12-26 要一個不用登入就能看的遊戲資訊頁：「想做一個資訊頁，是可以不用登入可以看的／像一般的網頁設計就好」「主要是也是想要職業(含能力、能力計算、技能)、怪物(含能力、掉落物)、道具」，放在同一個前端的 `/info`（「可以 info」）。EBO-design 的稿（職業、怪物、道具、機制四個分頁）使用者已回「可以」。整頁太大，拆成四個變更依序做；這是第一個：外框、入口與職業分頁。

## What Changes

- 新路由 `/info`：不用登入、不在 390 舞台裡的一般響應式網頁（寬 768 以上是電腦版、以下是手機版），整頁可捲動。頁首有站名與分頁；這個變更只有「職業」分頁，怪物、道具、機制的分頁等各自的變更做好才出現。
- 職業列表 `/info/jobs`：依階級分區的職業卡片（背景、立繪、名稱、英文名、介紹、轉職條件）；標題旁可切換「簡介｜每級成長」，每級成長是一張表（`?view=growth`），手機版左右捲、職業名固定在左邊，主要能力那幾欄標強調色。
- 職業詳細 `/info/jobs/<職業 id>`：背景與立繪（可切換男女）、基本資料、可轉職／轉職自、每級成長、能力計算（各項戰鬥數值怎麼由能力換算，係數是 1 也寫「× 1」）、職業補正、熟練度各級的需求與獎勵、技能（一列一個、可拉等級看各級效果，沿用技能資訊區塊）與奧義。
- `GET /api/public/jobs` 補上頁面要的欄位：傷害設定、戰鬥數值權重、暴擊傷害、熟練度各級需求與獎勵、奧義技能，技能補上與職業詳情相同的各級資訊列。
- 標題畫面招牌下多一塊「遊戲資訊」吊牌，點了開 `/info`。

## Non-Goals

- 怪物、道具、機制三個分頁（後續三個變更）。
- 職業的「一句話」「定位」不顯示（稿上沒有）。
- 命中率、暴擊率等機率公式不放在職業頁（機制頁再放）。
- 不做搜尋引擎最佳化、伺服器端渲染。
- 三階以上職業：內容檔有就會列，這次不為還沒有的職業做版面。

## Capabilities

### New Capabilities

- `info-page`: 公開的遊戲資訊頁——路由、外框、職業列表與職業詳細。

### Modified Capabilities

- `public-game-data`: 公開職業清單補上資訊頁要的欄位。
- `title-and-character-creation`: 標題畫面的「遊戲資訊」吊牌。
- `screen-layout`: 資訊頁不在舞台內。

## Impact

- Affected specs: info-page（新）、public-game-data、title-and-character-creation、screen-layout
- Affected code:
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs、backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs、Contracts.cs、backend/openapi（產生）
  - frontend/src/ui/App.tsx（路由）、新目錄 frontend/src/ui/info/、frontend/src/game/（資訊頁的純資料整理）、frontend/src/api/（公開職業的 client 與 Converter）、frontend/src/ui/theme.css、frontend/src/ui/title/
  - frontend/src/api/schema.ts（產生）
- CLAUDE.md 遊戲前端規則 2（每個畫面都排在舞台上）要加 `/info` 例外：由主 session 改，使用者 2026-12-26 已同意 `/info` 不在舞台。
- 依賴：split-damage-weights（傷害設定的欄位）、mixed-job-stats（兩個能力標籤）、job-descriptions（介紹文字）都封存後才開始。
