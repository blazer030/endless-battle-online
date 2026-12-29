## Why

同伴頁（入口、獸欄、餵果實、餵寵物、傭兵所）還是舊的樣式：橫向十格獸欄、木台、便條與羊皮紙。使用者 2026-12-26 把新設計定案（設計稿 `CompanionTalk`，「同伴頁可以先定案，傭兵的調整應該沒這麼快」），城鎮、其他內頁、冒險頁、標題與建立角色都已換成對話窗那一套，同伴頁要跟上。使用者 2026-12-29 要在這次一起做三件事：寵物上限開到 50、孵蛋時獸欄滿了可以直接去獸欄、餵寵物可以一次選多隻；並把寵物等級上限暫時設為 150（「跟現在的怪物差不多強度，200會強太多」）。

## What Changes

- **同伴頁全部換成新樣式**：入口兩張卡；獸欄是米菈招呼一句後直接進寵物清單（直向、一列一隻），再進單隻寵物的資訊頁；餵果實、餵寵物、放生、改名、攜帶都在新版面上，結果與失敗由米菈在對話框說。傭兵所是巴頓招呼、名冊、僱用確認、契約頁、冒險地清單；機制不改。**BREAKING**（橫向十格獸欄、木台與便條的版面拿掉）
- **寵物上限 10 → 50**：孵蛋與任務獎勵共用這個上限。
- **寵物清單的篩選與排序**：依稀有度篩選（全部／普通／稀有），依等級、稀有度、取得順序排序，再點同一項反向；稀有以上掛稀有度標籤。`GET /api/pets` 的每隻寵物多回 `rarity`。
- **餵寵物可以多選**：在候選清單上勾選多隻，底部顯示已選幾隻、經驗合計與等級前後；米菈確認一次後一次送出，全部成功或全部不動。合計已夠升到最高等級時其他候選不能再選。`POST /api/pets/absorb` 改成一次收多隻。**BREAKING**（請求欄位由單一 id 改成 id 清單）
- **寵物等級上限 200 → 150**：升級、被餵的上限、孵蛋與任務獎勵拿到的等級都不超過 150。
- **孵蛋時獸欄已滿**：背包第一次用蛋與「再孵一個」被拒時，主角說「獸欄已滿」並給「去獸欄」「先不要」；「去獸欄」直接開寵物清單（不經過米菈招呼），從那裡返回回到背包。
- **任務領獎時獸欄已滿**：莉瑟那一句旁邊多一個「去獸欄」，從寵物清單返回回到任務板。任務板本身不改版。

## Non-Goals (optional)

- 傭兵的機制與僱用流程不改（使用者：「先不要動，我大概了解機制了，之後再調整」）；只換版面。
- 不做鎖定與全選（使用者：「先不用，但之後可以加鎖定功能，連裝備那邊也是，就可以做全選了」，已記在待辦）。
- 不做少見、傳說的篩選（使用者：「現在應該不會有少見和傳說的，先不用那兩個的篩選」）；標籤樣式保留。
- 選到稀有的寵物時不另外提醒（使用者：「先不用特別提示，選的時候應該可以看到標籤就好」）。
- 不處理已經超過 Lv 150 的寵物（使用者：「現在不會有，不用考慮這件事」）。
- 任務板不改版，只加一個選項。
- 不產新圖。果實、寵物的規則（價格、冷卻、飽食、親密、加成）不改。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `companions-screen`：整頁的版面與流程換成新設計；寵物清單的篩選排序、多選餵寵物、從背包或任務板進來時的返回。
- `pets`：寵物上限 50；清單多回稀有度；拿到寵物時的等級不超過 150。
- `pet-growth`：最高等級 150；一次餵多隻的規則與拒絕原因。
- `region-eggs`：獸欄已滿的例子改成 50 隻。
- `bag-screen`：用蛋被 `PETS_FULL` 拒絕時給「去獸欄」「先不要」。
- `missions-screen`：`PETS_FULL` 時多一個「去獸欄」。
- `action-feedback`：同伴頁的失敗與讀取失敗改由對話框說，不用共用彈窗。
- `device-back-key`：同伴頁的返回鍵改成新畫面的層。

## Impact

- Affected specs: companions-screen、pets、pet-growth、region-eggs、bag-screen、missions-screen、action-feedback、device-back-key
- Affected code:
  - backend/EndlessBattle.Domain/Pets（PetRules、PetGrowth）
  - backend/EndlessBattle.Domain/Missions（任務獎勵寵物等級的內容檢查）與孵蛋決定等級的地方
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs、Contracts.cs、backend/openapi、frontend/src/api/schema.ts（重新產生）
  - frontend/src/game（pets.ts、companions.ts、mercenaries.ts、inventory.ts、missions.ts）
  - frontend/src/ui/companions（整個資料夾改寫）
  - frontend/src/ui/bag（用蛋被拒的對話）、frontend/src/ui/missions（去獸欄）
  - frontend/src/ui/GameScreen.tsx（從背包、任務板開獸欄與返回）
  - frontend/src/ui/kit（稀有度標籤、可勾選的列等新元件）
  - frontend/src/assets/companions（用不到的舊圖刪除）
