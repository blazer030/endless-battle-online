## Why

轉生要在城鎮放一座神殿。使用者不想為它多加一段全景（2026-12-10：「盡量把畫面壓在三格內，避免要找功能要找很久」），所以整張全景重畫成新的三段版：神殿畫進「公會前」，鐵舖移到「市集」右端。使用者已選定這一版（「全景的部份，先選 v150 新全景的那個」）。這個變更只換全景與搬位置，神殿的入口與畫面由 `rebirth` 變更做。

## What Changes

- 城鎮全景四個時段（清晨、白天、黃昏、夜晚）換成新圖（1344×756）；全景改成剛好填滿舞台高（倍率＝舞台高÷756），市集與公會前的停點跟著改。立繪與羅盤大小不變。
- 設施名牌改用「圖釘在全景上的座標」定位，五張名牌都換到新位置。
- **鐵舖的入口從公會前搬到市集**：鐵舖的名牌只在市集出現；鐵舖畫面的返回鈕從「公會前」改成「市集」，回到市集那一段。
- 旅館、商店街、鐵舖、勳章所打開時的圓形展開，圓心跟著名牌的新位置。
- 市集的「‹ 城門口」與「公會前 ›」、公會前的「‹ 市集」三張換段紙籤改高度（避免在 624 高時壓到名牌）。
- 不變：狀態板、金錢、加成列、城門口三張紙籤、立繪、羅盤、左右滑換段與 0.75 秒平移、時段切換的時間、任務板紅點的規則。
- 沒有推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的條目。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `town-screen`: 全景尺寸與倍率、三段的停點、各段有哪些名牌與名牌位置、換段紙籤的高度。
- `inn-screen`: 進出旅館的圓形展開圓心。
- `shop-screen`: 進出商店街的圓形展開圓心。
- `forge-screen`: 鐵舖改從市集進出（圓心、返回鈕文字與回到的段落）。
- `honour-screen`: 勳章所的圓形展開圓心。
- `missions-screen`: 任務板的圓形展開圓心。

## Impact

- frontend：`frontend/src/game/town.ts`（全景倍率、停點、名牌位置）、`frontend/src/ui/town/`、`frontend/src/ui/inn/`、`frontend/src/ui/shop/`、`frontend/src/ui/forge/`、`frontend/src/ui/honour/`、`frontend/src/ui/missions/`（圓心跟著名牌）、`frontend/src/ui/GameScreen.tsx`（鐵舖回到哪一段）、`frontend/src/assets/town/panorama-*.webp`（四張換圖）。
- docs：`docs/art/README.md` 的 town 表（尺寸與來源）。
- 後端、資料庫、內容檔、admin、tools：不動。
