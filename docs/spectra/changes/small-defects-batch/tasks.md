修缺陷照兩條測試的做法：先一條 API 層級的失敗測試，再一條最小重現，兩條一起轉綠。測試一律用假資料（TestContent、Support 的輔助或測試內自建），不讀 `backend/content`。四組互不相關，各自 commit。

## 1. 武器恢復有效後的附帶技能

- [x] 1.1 先重現：寫 Application 或 Domain 層的最小測試——角色帶一把因能力需求不足而無效、附帶發動率 100 技能的武器進一次結算，結算中升等使需求達標；斷言升等後的戰鬥有該技能的發動事件、升等前的沒有。若這條測試在現況就是綠的（缺陷不存在），停下來回報主 session，不做 1.2、1.3
- [x] 1.2 寫 API 層級的失敗測試（Testcontainers 的 `EndlessBattle.Tests`）：同樣的情境經 `POST /api/adventure/advance`，回應的戰鬥事件裡升等後的戰鬥有該武器技能
- [x] 1.3 讓結算中每場戰鬥依當下有效的裝備組技能欄，1.1、1.2 轉綠；規格 job-bonuses「Inactive equipment」的情境（無效時不發動、恢復後的戰鬥會發動）都有測試；`dotnet test` 全綠

## 2. 後台讀到讀不成紀錄的草稿

- [x] 2.1 寫 API 層級的失敗測試：草稿 `skills.json` 有 `element` 為 `Light` 的技能時，`GET /admin/content/skills` 與單筆都回 409、`reason` 是 `invalidDraft`、`error` 非空；`GET /admin/content/items` 仍回 200；`GET /admin/draft` 仍回 `valid: false`
- [x] 2.2 寫最小重現：各內容種類共用的讀草稿路徑遇到解析失敗時回報「草稿無效」與訊息，而不是把例外丟出去
- [x] 2.3 實作讓 2.1、2.2 轉綠（規格差異 content-draft「Reading an unreadable draft is refused, not a server error」）；admin 的 OpenAPI 與 `admin/src/api/schema.ts` 用產生的方式更新；後台清單頁遇到 409 時現有的錯誤顯示有出現訊息——接不住就回報主 session，不自行改畫面

## 3. 職業草稿留著已移除的 damage 鍵

- [x] 3.1 先重現：寫測試——草稿職業的 `damage` 有 `physicalWeights`、`magicWeights`、`stability` 與 `weights`，經後台原值存一次該職業；斷言存完的草稿通過內容載入、`damage` 沒有 `weights`。若現況就是綠的，停下來回報主 session
- [x] 3.2 寫 `JobCodec` 的最小重現並修正：`damage` 節點只寫現行的鍵（規格差異 content-draft「Saving a job writes only the current damage keys」）；正式內容與 TestContent 的讀寫往返仍逐字相同（`CodecRoundTrip`）

## 4. 角色頁不能被程式捲動

- [x] 4.1 查出 `.character` 的內容為什麼寬 780（哪個子元素撐開），能收回 390 就收；容器改成不可捲動（`overflow: clip`）。樣式不寫測試；用瀏覽器在 390×624 與 390×780 對右側元素呼叫 `scrollIntoView` 後確認 `.character` 的 `scrollLeft` 是 0，並看過能力／技能兩個分頁與手帳滑動沒有變

## 5. 收尾

- [x] 5.1 `./scripts/check.sh` exit code 0
