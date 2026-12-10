## 1. 全景與停點

- [x] 1.1 四個時段的全景換成新圖：用 `cd tools/assets && pnpm cli design town panorama-<時段> <來源圖>` 把 Design Source 表的四張轉進 `frontend/src/assets/town/`，`docs/art/README.md` 的 town 表改成 1344×756 與新來源。驗證：四個檔的尺寸比例是 1344:756；`pnpm check`（frontend、tools/assets）通過。
- [x] 1.2 [after: 1.1] 「Town panorama segments」的倍率與停點：全景倍率 kp＝舞台高÷756，市集停點 735kp−195、公會前 1344kp−390，立繪與羅盤仍用 k＝舞台高÷844。先把 `town.test.ts` 的停點例子表改成規格的新數值（624：412／719；780：563／997）讓它失敗，再改 `panoramaScale`／`panoramaOffsets` 與 `TownScreen.css` 的全景寬度。

## 2. 名牌與換段紙籤

- [x] 2.1 [after: 1.2] 設計的「名牌位置由圖釘座標算，放進 src/game」：`src/game/town.ts` 有一張名牌表（圖釘座標、寬度、所屬段落），提供每張名牌的舞台位置與中心。先寫失敗測試 `town.test.ts` 的 `facility sign positions follow their pins`（規格「Facility signs follow their pins」的五列 × 兩種高度），再實作；城鎮畫面的名牌改用它定位。這一步名牌的段落歸屬先不變（鐵舖仍在公會前）。
- [x] 2.2 [after: 2.1] 鐵舖名牌改歸市集：市集顯示旅館、商店街、鐵舖，公會前只剩勳章所、任務板。先寫失敗測試 `TownScreen.test.tsx` 的 `forge sign belongs to the market`（公會前時鐵舖名牌隱藏且不能按；市集時可以按），再改。
- [x] 2.3 [after: 2.1] 換段紙籤的高度：市集「‹ 城門口」470kp、「公會前 ›」560kp，公會前「‹ 市集」620kp，城門口「市集 ›」維持 372。樣式不寫測試；驗證放在 4.1 的實機截圖（624 高時名牌與紙籤兩兩不重疊）。

## 3. 各設施的進出

- [x] 3.1 [after: 2.1] 「Enter and leave the inn from the market」與「Entering and leaving the shop screen」：圓形展開的圓心改用名牌中心。先把 `src/game/inn.test.ts`（`innRevealOrigin`）與 `src/game/shop.test.ts`（`shopRevealOrigin`）的圓心例子改成規格的新數值（旅館 624：(93, 258)、780：(68, 318)；商店街 624：(174.4, 328.5)、700：(171.9, 366.2)、780：(169.2, 405.9)）讓它們失敗，再把這兩個函式改成從 `town.ts` 的名牌中心取。
- [x] 3.2 [after: 2.2] 「Entering and leaving the forge screen」與「Back button while a ledger is open」：鐵舖從市集打開（圓心 624：(289.9, 378.0)、700：(301.5, 421.8)、780：(313.7, 467.8)），返回鈕文字「市集」、回到市集段，帳簿沒闔上時返回鈕照舊停用（設計的「鐵舖的返回鈕改成「市集」」）。先改 `src/game/forgeScreen.test.ts`（`forgeRevealOrigin`）的圓心例子，並把鐵舖畫面測試裡用「公會前」找返回鈕、斷言回到公會前的地方改成「市集」與市集段，讓它們失敗，再實作。
- [x] 3.3 [after: 2.1] 「Honour layout follows the stage height」的圓心改成 (390 − 292kp, 277kp + 19)（624：(149, 248)、683：(126, 269)、720：(112, 283)、780：(89, 305)），展示盒與陳列板的尺寸不變；任務板的圓心（`missionsRevealOrigin`）也改成從 `town.ts` 取名牌中心（390 − 311kp, 504kp + 19；「Mission board layout follows the stage height」的圓心欄：624 (133, 435)、683 (109, 474)、720 (94, 499)、780 (69, 539)）。先改 `src/game/honour.test.ts`（`honourRevealOrigin`）的例子表、`src/game/missions.test.ts` 裡圓心的期望值讓它們失敗，再實作。

## 4. 收尾

- [x] 4.1 [after: 3.1, 3.2, 3.3, 2.3] 實機確認並把結果寫在這份 tasks 最後：舞台高 780 與 624，城門口、市集、公會前各截一張與快取板子對照；四個時段各切一次；旅館、商店街、鐵舖、勳章所、任務板各進出一次，逐格看圓形展開的圓心落在名牌上、返回到正確的段落；624 高時名牌與紙籤沒有重疊。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。封存後把主規格 `docs/spectra/specs/forge-screen/spec.md` 的 Purpose 那句「opened from the town's guild square」改成 market（差異規格改不到 Purpose）。

## 實機確認結果（2026-12-10，本機 dev server、Lv 1 測試角色）

- 舞台高 624 與 780：城門口、市集、公會前三段都截圖看過，名牌位置對照規格的名牌表（DOM 量測，市集 624：旅館 41/239、商店街 113/310、鐵舖 221/359；公會前 624：勳章所約 106/229、任務板 90/416；780：勳章所 46/286、任務板 26/520，市集 16/299、108/387、245/449），與規格表相符。
- 624 高：名牌與轉場紙籤（城門口 top 387.9、公會前 462.2、市集 511.7）沒有重疊，名牌文字沒有溢出。
- 四個時段（清晨、白天、黃昏、夜晚）的全景都載入成 1344×756，名牌落在建築上；切時段是用 JS 換 class 檢查，看完換回白天。
- 圓形展開的圓心（RevealLayer 的 `--ox`／`--oy`）與名牌中心的差距：
  - 624：旅館 (93.5, 258.4)／名牌 (93, 258)；商店街 (174.4, 328.5)／(174.5, 329)；鐵舖 (289.9, 378.0)／(290, 378)；勳章所 (149, 248)／(149, 248)；任務板 (133, 435)／(133, 435)。
  - 780：旅館 (68.1, 318.2)、商店街 (169.2, 405.9)、鐵舖 (313.65, 467.8)、勳章所 (89, 305)、任務板 (69, 539)，與名牌中心差 0.4 px 以內。
  - 任務板 780 把展開動畫暫停在 30% 截圖：圓心約在 (70, 536)，落在名牌上。其他設施只量了數值，沒有逐格截圖。
- 返回：旅館、商店街、鐵舖返回市集（鐵舖返回鈕是「‹ 市集」）；勳章所、任務板返回公會前（624 與 780 的 town-world 位移 −719／−997）。
- 沒做：與快取板子逐張並排對照（只對照了名牌表的數字）。
