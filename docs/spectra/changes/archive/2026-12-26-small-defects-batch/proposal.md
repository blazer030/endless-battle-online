## Problem

待辦裡累積了四個互不相關的小缺陷，使用者 2026-12-26 決定在共用 UI 定稿前先處理（「測試清理和小缺陷先處理」）：

1. 武器在一次結算中途因升等恢復有效時，附帶技能要到下一次結算才發動。規格 job-bonuses「Inactive equipment」寫的是恢復有效後的戰鬥就會發動。（EBO-dev 2026-12-25 讀程式發現，尚未重現）
2. 後台讀內容時，草稿裡有紀錄型別解析不了的值（例：`skills.json` 的 `element` 寫 `Light`），`GET /admin/content/skills` 與單筆都回 500；只有 `GET /admin/draft` 會回 `valid:false` 與訊息。（EBO-dev 2026-12-20 實測）
3. 後台職業草稿的 `damage` 同時有 `physicalWeights`、`magicWeights` 又留著已移除的鍵（`weights`、`physicalMultiplier` 等）時，存檔會收下、內容載入器會拒絕。（EBO-dev 2026-12-26 讀程式推得，尚未重現）
4. 角色頁被程式捲動（`scrollIntoView`、可能還有鍵盤對焦）時整頁往左跑：`.character` 內容實際寬 780，靠 `overflow: hidden` 藏住右半，但仍可被程式捲動。（2026-12-14 主 session 與 EBO-dev 都遇到；手指操作沒有重現）

## Root Cause

1. 技能欄（含武器技能）只在結算開始時組一次（`EquippedSkills` → `SkillLoadout.WithWeaponSkill`），戰鬥數值則每場重算；結算中途升等讓武器恢復有效後，該次結算剩下的戰鬥沒有重組技能欄。這是讀程式的推論，任務第一步要先用測試重現。
2. 讀內容的路徑把草稿檔轉成紀錄時丟出的例外沒有被接住；寫入路徑與 `GET /admin/draft` 有處理。
3. `JobCodec.DamageNode` 在草稿已有兩組權重且紀錄沒變時直接沿用原本的節點（`existing.DeepClone()`），原節點裡已移除的鍵就留著。任務第一步先重現。
4. `overflow: hidden` 的容器仍是捲動容器。為什麼內容寬到 780 還沒查。

## Proposed Solution

1. 結算中每場戰鬥用當下有效的裝備組技能欄：武器在某一場之前恢復有效，從那一場起附帶技能就能發動。規格不用改（已經這樣寫），補測試。
2. 後台讀內容（清單與單筆、各內容種類共用的讀草稿路徑）遇到讀不成紀錄的草稿時回 409，內容與發布被拒時同一個形狀：`reason` 為 `invalidDraft`、`error` 帶載入器或解析的訊息、不回 500。（狀態碼與形狀是主 session 的決定，沿用 `PublishRefusal`）
3. 存職業紀錄時 `damage` 節點只寫出現行的鍵；草稿原本帶著已移除的鍵時不沿用原節點。存完的草稿能被內容載入器接受。
4. `.character` 改成不能被捲動（`overflow: clip`），先查清楚 780 寬是哪個子元素撐的，能收回 390 就收。樣式不寫測試，實機確認。

## Non-Goals

- 「怪物、寵物與武器技能帶不動只能常駐的零件」不在這次：要先決定是載入時拒絕還是讓它保持常駐，現有內容沒用到，留在待辦。
- 不改後台前端的畫面；409 的訊息由現有的錯誤顯示處理，若現有畫面接不住再回報。
- 不順手整理技能欄或結算流程的其他部分。

## Success Criteria

- 新測試：角色帶著一把因能力不足而無效、附帶發動率 100 技能的武器進結算，結算中升等後能力達標；升等後的戰鬥裡該技能有發動，升等前的沒有。API 層級一條、Domain／Application 最小重現一條。
- 新測試：草稿 `skills.json` 有解析不了的 `element` 時，`GET /admin/content/skills` 與 `GET /admin/content/skills/{id}` 回 409、`reason` 是 `invalidDraft`、`error` 不是空的；`GET /admin/draft` 的行為不變。
- 新測試：草稿職業的 `damage` 帶兩組權重與一個已移除的鍵，經後台存一次該職業後，草稿通過內容載入、`damage` 裡沒有已移除的鍵。
- 角色頁在 390×624 與 390×780 用程式對右側元素呼叫 `scrollIntoView` 後，`.character` 的 `scrollLeft` 仍是 0（實機確認，不寫測試）。
- `./scripts/check.sh` exit code 0。

## Impact

- Affected code:
  - Modified: backend/EndlessBattle.Application/Skills/EquippedSkills.cs、backend/EndlessBattle.Application/Adventure、backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs、backend/EndlessBattle.Infrastructure/Content/JobCodec.cs、backend/EndlessBattle.Infrastructure/Content/FileContentDraftStore.cs、backend/EndlessBattle.Tests、backend/openapi、admin/src/api/schema.ts、frontend/src/ui/character/CharacterScreen.css
  - New: (none)
  - Removed: (none)

## 審查後補上（2026-12-26）

- 讀取：值型別不對或缺欄位也算讀不成紀錄，同樣回 409（Codex 審查發現第一版只接住兩種例外）。
- 寫入：草稿讀不成紀錄時，新增、修改、刪除與存檔時的交叉檢查也回 409 `invalidDraft`，不回 500（使用者：「1 一起改」）。
- 後台畫面顯示 409 帶的訊息，不只寫「失敗：409」（使用者：「2 可以顯示訊息」）。這一項會改 admin 的畫面程式。
