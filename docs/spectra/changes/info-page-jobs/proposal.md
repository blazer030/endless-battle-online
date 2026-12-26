## Why

使用者 2026-12-26 要一個不用登入就能看的遊戲資訊頁：「想做一個資訊頁，是可以不用登入可以看的／像一般的網頁設計就好」「主要是也是想要職業(含能力、能力計算、技能)、怪物(含能力、掉落物)、道具」，放在同一個前端的 `/info`（「可以 info」）。同日決定「改用新 ui 好了」，EBO-design 照共用 UI 重畫的稿（InfoFit，職業、怪物、道具、機制四個分頁）使用者 2026-12-27 回「可以」。共用 UI 已做好，使用者 2026-12-27：「先作資訊頁」。整頁太大，拆成四個變更依序做；這是第一個：外框與職業分頁。

## What Changes

- 新路由 `/info`：不用登入、不在 390 舞台裡的一般響應式網頁（寬 768 以上是電腦版、以下是手機版）。底圖是白天的城鎮全景（模糊、固定不捲），內容放在黑色半透明面板；上方列有站名、分頁與「進入遊戲」。這個變更只有「職業」分頁，怪物、道具、機制等各自的變更做好才出現。
- 職業清單 `/info/jobs`：依階級分區的職業卡（背景、立繪、名稱、英文名、介紹、轉職條件），可切換男女立繪；標題旁可切換「簡介｜每級成長」，每級成長是每階一張表（`?view=growth`），手機版左右捲、職業名固定在左邊，主要能力那幾欄標強調色。
- 職業明細 `/info/jobs/<職業 id>`：蓋在清單上的視窗（電腦寬 1080；手機是整頁），打開時清單淡出、關掉回到原本捲到的位置。上半部背景與立繪固定（可切換男女），下面捲動：名稱與介紹、基本（轉職條件、主要能力、普通攻擊、職業補正、起始 HP／SP）、可轉職／轉職自、每級成長、能力計算、熟練度獎勵、技能與奧義（一列一個，可拉等級看各級的數值與費用）。從明細點到別的職業，可以用 ‹ 一路退回。
- 新的公開 API `GET /api/public/info/jobs`：資訊頁職業分頁要的全部資料，一次給。現有的 `GET /api/public/jobs`（建立角色用）不動。

## Non-Goals

- 怪物、道具、機制三個分頁（後續三個變更）；明細視窗這次只裝職業。
- 標題畫面的入口：使用者先前說先不要放，這次不做；`/info` 先只能從網址進去。舊提案的「遊戲資訊」吊牌拿掉。
- 技能的前置條件不顯示：稿上沒有，目前職業教的 38 招也都沒有前置。
- 命中率、暴擊率等機率公式不放在職業頁（機制頁再放）。
- 不做搜尋引擎最佳化、伺服器端渲染。
- 不改 `src/ui/kit` 現有元件的外觀；資訊頁要的樣子 kit 沒有時，寫在資訊頁自己的資料夾。
- 三階以上職業：內容檔有就會列，這次不為還沒有的職業做版面。

## Capabilities

### New Capabilities

- `info-page`: 公開的遊戲資訊頁——路由、外框、職業清單與職業明細。

### Modified Capabilities

- `public-game-data`: 新增資訊頁職業分頁的公開 API。
- `screen-layout`: 資訊頁不在舞台內。

## Impact

- Affected specs: info-page（新）、public-game-data、screen-layout
- Application：`backend/EndlessBattle.Application/Jobs/`（資訊頁職業資料的整理，重用 `SkillSummary.RowsOf`）。
- Api：`backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs`、`Contracts.cs`；`backend/openapi`（產生）。
- Tests：`backend/EndlessBattle.Tests`（用 `TestContent/`）。
- frontend：`src/ui/App.tsx`（依路徑分流）、新目錄 `src/ui/info/`、`src/game/`（網址解析、職業資料整理）、`src/api/`（client 與 Converter）、`src/api/schema.ts`（產生）。
- CLAUDE.md 遊戲前端規則 2（每個畫面都排在舞台上）要加 `/info` 例外：由主 session 改，使用者 2026-12-26 已同意 `/info` 不在舞台。
- 沒有對應的裁定彙整條目。
