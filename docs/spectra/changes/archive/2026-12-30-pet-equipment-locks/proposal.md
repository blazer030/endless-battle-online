## Why

玩家要能保護想留的寵物和裝備。現有背包全選雖然略過強化裝備，玩家仍可能手動賣掉它，任務和合成也可能自動取走想留的那一件。餵寵物增加全選前，必須讓玩家先決定哪些寵物永遠不能當材料。

## What Changes

- 在寵物資訊與裝備卡上切換「鎖定／解鎖」，同名個體分開記，跨裝置保留。新取得及原有個體預設未鎖定。清單標示鎖頭，和能力不足的紅色遮罩分開。
- 鎖定的寵物仍可培養、改名、攜帶及出戰。不能被餵掉、放生或交付任務。鎖定的裝備仍可穿脫、強化與鑲嵌。不能賣出、交付任務、用來解放地區或當合成材料。
- 指名消耗鎖定個體時整筆拒絕。依品項扣材料時只取符合條件的未鎖定裝備，數量不夠就不扣。預覽、實際扣除與容量計算各自反映可用量和實際占格。
- 餵寵物新增「全選／全不選」。所有稀有度依目前篩選與排序納入，略過受餵者、攜帶中及已鎖定的寵物，足以升滿即停。跨篩選保留選取，確認後才餵。背包沿用現有批次賣出，鎖定裝備連手動都不能選。
- 沿用舊裁定彙整附錄「強化裝備賣出無確認」的警示與確認。未鎖定的強化裝備照舊須手選。

## Capabilities

### New Capabilities

- `pet-equipment-locks`: 以個體識別碼設定和保存鎖定，定義保護範圍、並行操作與舊畫面送出的請求。

### Modified Capabilities

- `pets`: 清單回傳鎖定狀態，放生檢查鎖定。
- `pet-growth`: 餵食時檢查整批材料寵物。
- `companions-screen`: 寵物鎖頭、餵食全選、確認與失敗後重讀。
- `bag-actions`: 背包及身上裝備回傳鎖定狀態，單賣與批次賣出共用保護。
- `bag-screen`: 裝備鎖頭、賣出限制及選取更新。
- `missions`: 任務進度、可回報判定與交付一致。
- `mission-objectives`: 指定物種的交付須有未鎖定的攜帶寵物。
- `missions-screen`: 區分未攜帶和已攜帶但鎖定，只顯示狀態與交付資格。
- `adventure-screen`: 冒險頁任務進度排除已鎖定的交付寵物。
- `region-liberation`: 地圖與冒險進度只計可交付的裝備。
- `forge`: 合成檢查和扣料略過鎖定裝備，仍保留其占用空間。
- `forge-screen`: 配方顯示可用量和可做次數。

## Impact

- `backend/db/ddl`、`backend/EndlessBattle.Infrastructure/Persistence` 增加兩種個體的鎖定資料，更新產生的模型與儲存對應。
- `backend/EndlessBattle.Domain`、`backend/EndlessBattle.Application` 統一消耗資格、數量計算與交易檢查。
- `backend/EndlessBattle.Api/Endpoints` 新增兩個設定鎖定的操作，擴充寵物、物品與任務交付回應，更新 `backend/openapi`。
- `frontend/src/api`、`frontend/src/game`、`frontend/src/ui` 更新型別、操作與提示。測試涵蓋 `backend/EndlessBattle.Tests` 與 `frontend/src`。
