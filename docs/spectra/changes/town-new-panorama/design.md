## Context

- 現在的全景原圖排成 1512×844，倍率 k＝舞台高÷844，停點寫在 `frontend/src/game/town.ts` 的 `panoramaOffsets`（市集 875k−195、公會前 min(1295k−195, 1512k−390)），名牌位置寫在 `frontend/src/ui/town/TownScreen.css`。
- 旅館、商店街、鐵舖、勳章所各自的規格裡寫了「圓形展開的圓心」，都是從名牌位置算出來的；任務板的規格只寫「從名牌中心」，沒有寫死數字。
- 鐵舖畫面的返回鈕現在寫「公會前」。
- 這個變更要先於 `rebirth` 的神殿入口（任務 6.1）完成：舊全景上沒有神殿。

## Design Source

- 來源：新比例成品（https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts ）v162（id 1796883420-09e3）的 `TownFit` 板子；數值表是 EBO-design 2026-12-10 的 `design-rebirth-numbers-v162.md` B 節（板子上用 DOM 實量）。
- 快取：`.spectra/design-cache/town-new-panorama/TownFit.dc.html`（gitignore）。
- 板子的狀態：`startView` 可用 `gate`／`market`／`guild`；時段 `tod` 可用 `dawn`／`day`／`dusk`／`night`。
- 新全景的清晨、黃昏、夜晚三張使用者還沒看過（EBO-design 回報：跟白天版邊緣位移 0px，名牌座標共用）。使用者若要重產某一張，只換圖、數值不變。

| 項目 | 數值 |
| --- | --- |
| 全景原圖 | 1344×756；倍率 kp＝H÷756；顯示寬 1344kp、高 H，上下不裁 |
| 立繪、羅盤 | 仍用 k＝H÷844，大小位置不變 |
| 停點 | 城門口 0；市集 735kp−195；公會前 1344kp−390（貼右緣）；取整數 |
| 名牌定位 | 圖釘＝名牌上緣中點；left＝圖釘 x·kp − 半寬 − 該段停點；top＝圖釘 y·kp；名牌不縮放、高 38 |
| 市集名牌（圖釘／寬） | 旅館 612,290／104；商店街 710,375／123；鐵舖 850,435／138 |
| 公會前名牌（圖釘／寬） | 勳章所 1052,277／86；任務板 1033,504／86（紅點仍在右上 right −5、top −5） |
| 換段紙籤 | 城門口「市集 ›」left 286、top 372（不變）；市集「‹ 城門口」left −16、top 470kp；市集「公會前 ›」left 286、top 560kp；公會前「‹ 市集」left −12、top 620kp（left 都相對該段左緣）；大小不變 |
| 圓形展開的圓心 | 名牌中心＝（圖釘 x·kp − 該段停點，圖釘 y·kp + 19） |

| H | kp | 市集停點 | 公會前停點 |
| --- | --- | --- | --- |
| 624 | 0.8254 | 412 | 719 |
| 683 | 0.9034 | 469 | 824 |
| 720 | 0.9524 | 505 | 890 |
| 780 | 1.0317 | 563 | 997 |

圖檔（來源在 `.design-work/assets/<blob id>.<副檔名>`，用 `cd tools/assets && pnpm cli design town <名稱> <來源圖>` 轉）：

| 檔名 | 新成品 blob id |
| --- | --- |
| `town/panorama-day` | `a29ceeed0cf5fd00d4cfa977d9924c5d` |
| `town/panorama-dawn` | `31346709e8cbc277f8c3f95d48a87218` |
| `town/panorama-dusk` | `225209f29cbf98db4a199a0e12660055` |
| `town/panorama-night` | `01ea05b9a496f9455fc67e0964d06a30` |

## Goals / Non-Goals

**Goals:**

- 城鎮三段、四個時段在 624～780 高度下照板子顯示，名牌與紙籤兩兩不重疊。
- 每個設施仍然從自己的名牌展開、返回到正確的段落。

**Non-Goals:**

- 神殿的名牌與畫面（`rebirth` 變更做；圖釘 1242,417、寬 104 已記在那邊）。
- 鐵舖畫面內部不動，只改返回鈕的文字與回到的段落。
- 不改時段切換的時間與夜晚淡化。

## Decisions

### 名牌位置由圖釘座標算，放進 src/game

名牌的圖釘座標與寬度放在 `src/game/town.ts` 一張表，位置與圓形展開的圓心都從它算；各設施畫面不再各自寫一條圓心算式。替代方案是維持各處寫死——這次五個圓心都要改，之後再換圖又要改五處。

### 鐵舖的返回鈕改成「市集」

鐵舖搬到市集，返回就回市集、文字跟著改，跟旅館、商店街一致。這是 Claude 依搬家推出來的，設計板 ForgeFit 上的返回鈕文字還沒跟著改，已請 EBO-design 更新。

## Implementation Contract

**行為**

- 城鎮在任何高度下全景填滿舞台高；市集與公會前的停點照上表；每段只顯示自己的名牌（市集：旅館、商店街、鐵舖；公會前：勳章所、任務板）。
- 按名牌打開設施時，圓形展開從該名牌中心開始；返回時收回同一點。鐵舖返回鈕文字是「市集」，回到市集段。
- 四個時段各用新圖。

**資料形狀**：沒有 API 或資料表變動。`src/game/town.ts` 對外提供全景倍率、三段停點、各名牌的舞台位置與中心。

**失敗**：不涉及。

**驗收**

- Vitest：`town.test.ts` 的停點與名牌位置例子表（規格的兩張表）、各設施畫面測試的圓心例子表、鐵舖返回到市集。
- 實機：780 與 624 兩種高度下，三段各截一張與板子對照；四個時段各看一次；每個設施進出一次，圓心落在名牌上。

**範圍**：只有前端與 `docs/art/README.md`。範圍外見 Non-Goals。

**硬規則**：內容檔、資料表、scaffold 產生檔、`schema.ts`、admin 路由都不涉及。設計素材用 `tools/assets` 的 `design` 指令轉檔。沒有取代 `docs/superpowers` 的舊裁定。

## Risks / Trade-offs

- [三個時段的新圖使用者還沒看過] → 圖可以之後單獨換，數值共用。
- [`forge-screen` 規格的 Purpose 還寫「opened from the town's guild square」] → 差異規格不能改 Purpose；封存後手動改那一句，列在任務裡。
- [舊全景圖被取代] → 舊檔在 git 歷史裡，素材庫標為備用。
