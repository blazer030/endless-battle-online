## Context

現況（2026-12-13 讀內容與程式確認）：

- job-10 叫狂戰士，二階、上一階是戰士（job-6）、轉職條件是戰士熟練度 Lv 3。`job-skills.json` 掛五招原版技能：skill-119 捨身一擊、skill-126 戰神之怒、skill-132 無我、skill-137 滅世、skill-414 斯巴達。這五招沒有別的職業在教，但怪物技能（`monster-skills.json`）五招都有用到，武器附帶技能用到 skill-132。
- 奧義 skill-605 叫血怒：主動、1 級、冷卻 4、消耗 207 SP、這回合物理攻擊兩次（舊的 `MultiHit`）。
- 技能零件（`SkillParts.cs`、`SkillStrike.cs`）：出手清單每筆可帶調整（`modifiers`，其中 `IgnoreArmor` 是單一筆出手無視護甲的百分比）與命中後效果（`onHit`）；一級的效果可以用 `when` 等出手打完才生效；常駐效果可以用 `trigger: Evaded` 在迴避後生效；`ResetCooldown` 讓技能不進冷卻；時機有 `AfterNormalAttackHit`（迴響在用，規定必須是帶出手的輔助技能）。
- 技能的最高等級由 `maxLevel` 決定，每一級各自設定；內容裡已經有 10 級的技能。
- 內容清單有 job-10 的職業背景、圖示、場景圖；技能圖示目前只有一階的 12 張。

技能表的數字來自機制成品（`.design-work/work/mechanics/skilldata.py`），是 Claude 擬的示意值，沒有模擬過；學習金額是這次另外擬的。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- job-10 以劍士的名字出現，教十字斬、戰吼、斬鐵，練滿拿到劍意；戰鬥中照說明生效。
- 四個新機制做成通用零件，玩家與怪物都能用，後台可以編輯，技能說明文字會描述。

**Non-Goals:**

- 見 proposal：其他二階職業、數值平衡、立繪、舊技能與存檔、學習方式、戰鬥演出都不動。

## Decisions

### 技能編號

| 編號 | 技能 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| skill-711 | 十字斬 | 主動 | 攻擊 | 10 |
| skill-712 | 戰吼 | 主動 | 輔助 | 10 |
| skill-713 | 斬鐵 | 被動 | 輔助（常駐） | 5 |
| skill-605 | 劍意（原血怒） | 被動 | 輔助（常駐） | 1 |

二階每個職業留 10 個編號（劍士 711～719，下一個職業從 721 起）。奧義沿用 `jobs.json` 已經指向的 skill-605，內容整個換掉；武器與怪物都沒有用到 skill-605。這是 Claude 的決定。

### 舊的五招只從職業拿掉

和一階的做法相同：`job-skills.json` 裡 job-10 的五筆換成三筆新的，`skills.json` 不刪舊技能（怪物與武器在用，已學過的角色靠編號繼續使用與升級）。不需要 migration。

### 任務的技能獎勵不必是該職業教的技能；給技能的任務暫時移除

原本內容載入要求任務的技能獎勵是 `requirements.jobId` 的職業在 `job-skills.json` 能學的技能（只寫在 `JsonGameContent.ValidateMission`，沒有規格）。job-10 換成三招後，mission-286「狂戰士修煉(斯巴達)」要求 job-10、獎勵 skill-414，內容就載不起來。

機制：技能獎勵只要技能存在、`level` 是 1 就好。理由：已學的技能本來就不分職業能裝能升（skill-learning「A skill no job teaches」）；其他二階職業換技能時也不會再卡在這條。獎勵技能的讀取、發放、`skillGranted` 都保留。

內容：使用者 2026-12-13 決定暫時移掉任務給的技能，任務本身與受牽連的任務也一起移掉，機制留著。從正式內容移除：

| 任務 | 名稱 | 原因 |
| --- | --- | --- |
| mission-258 | 舞者修煉(葬心) | 給技能（skill-384） |
| mission-260 | 魔導師修煉(燃燒魔力) | 給技能（skill-374） |
| mission-286 | 狂戰士修煉(斯巴達) | 給技能（skill-414） |
| mission-287 | 騎士修煉(壓制) | 給技能（skill-424） |
| mission-288 | 刺客修煉(施毒) | 給技能（skill-434） |
| mission-289 | 武術家修煉(明王) | 給技能（skill-444） |
| mission-318 | 安卡薩力斯之怒(1) | 要求 skill-414 Lv 2，斯巴達沒有職業教、也沒有任務給了 |
| mission-319 | 安卡薩力斯之怒(2) | 前置是 mission-318 |

mission-319 的任務怪 monster-473「憤怒的安卡薩力斯」只為這個任務存在（`missionId` 指向它），一起移除，連同它的 3 列怪物技能與 4 列遭遇；任務怪不能指向不存在的任務。其他要求技能的任務（320、323、328、331、334、337）要的技能目前都有職業教，留著；只要求 job-10、沒有技能條件的任務（240、241）也留著。

存檔裡指到這些任務的紀錄不刪、不寫 migration：任務板、擊殺計數本來就略過內容裡沒有的任務（`MissionBoard.Current`、`KillCounter.Track`），紀錄留著，內容加回來時照舊。

### 載入檢查多加的限制### 載入檢查多加的限制

除了 Implementation Contract 列的，實作時另外加了幾條（Claude 的判斷）：`ReduceCooldown` 一定要帶 `trigger: NormalAttackHit`，`NormalAttackHit` 也只能放在 `ReduceCooldown` 上；`ReduceCooldown` 與 `extension` 不能放在命中後的效果（`onHit`）；`extension` 不能和效果的 `when`、`trigger` 一起用。理由是目前只有劍意與戰吼用到，先擋住沒有定義過行為的組合，之後要用再放寬。

### 十字斬：兩筆出手，第一筆帶命中後效果

Lv 1～4 是一筆 2 下。Lv 5 起拆成兩筆各 1 下：第一筆的 `onHit` 是「對手物理護甲 −20%、1 回合」，所以第二下（以及這回合之後的攻擊）吃到降低後的護甲；第一下沒中就沒有。Lv 10 再加第三筆（75%），帶 `when: AllPreviousStrikesHit`，前兩下都命中才打。

現有規格沒有明寫「前一筆的命中後效果會不會影響同一次發動的下一筆」，這次在劍士的規格裡寫成情境並用測試確認；若現在的程式不是這樣，實作時回報、在這個變更裡補上。

### 新零件一：出手的一筆可以等前面全部命中

出手清單的一筆多一個可選欄位 `when`，目前只有一個值 `AllPreviousStrikesHit`：同一次發動裡，排在它前面的每一筆的每一下都命中，才打這一筆；否則整筆略過（不擲命中、不算落空）。第一筆不能帶。被略過的一筆不影響這一級效果的 `when`（`AllStrikesHit` 只看有打出去的那些下）。

沒有做成「追加一次技能」：第三下是同一次行動的一部分，冷卻、消耗都不另算。

### 新零件二：持續回合可以延長

有持續回合的效果多一個可選欄位 `extension`：`{ "trigger": "AttackSkillHit", "rounds": 1, "maximum": 2 }`。這個效果持續期間，施放者的攻擊技能每命中一下，剩餘回合加 `rounds`；同一次發動累計最多加 `maximum`。只有「攻擊技能的出手命中」算，普通攻擊、追加出手（迴響這類）、寵物都不算。

戰吼 Lv 10 的兩個效果（物理傷害、命中值）都帶同樣的 `extension`，所以一起延長。技能「還在持續就不能再發動」的規則照延長後的回合算。

### 新零件三：常駐的無視護甲，可以累加

新效果 `ArmorIgnore`：`{ "kind": "ArmorIgnore", "percent": 25 }`。施放者的每一下攻擊（普通攻擊與技能出手，物理或魔法）計算防禦時，無視對手該種護甲的這個百分比，算法與出手調整 `IgnoreArmor` 相同（包含護甲為負時的處理，照現有規則）；同一下同時有 `IgnoreArmor` 調整時兩者相加，合計最多 100。真實傷害不受影響。

可選欄位 `stacking`：`{ "trigger": "AttackHit", "maximum": 5 }`。帶了它，這個效果的值＝`percent` × 目前層數，層數從 0 開始，施放者每命中一下加一層，到 `maximum` 為止，持續到戰鬥結束。加層發生在那一下結算之後，所以讓層數增加的那一下自己不吃到新的一層。連打的每一下各算一次；持續傷害、反射、寵物的出手不算。

斬鐵 Lv 5 寫成兩個效果：`ArmorIgnore` 25，加上 `ArmorIgnore` 2 帶 `stacking`（最多 5 層）。

`stacking` 這次只開放在 `ArmorIgnore` 上；之後別的職業需要（例如格鬥家的氣貫）再擴到其他效果。這是 Claude 的決定。

### 新零件四：減少冷卻，以及「普通攻擊命中」的觸發

新效果 `ReduceCooldown`：`{ "kind": "ReduceCooldown", "role": "Attack", "amount": 1 }`，生效時施放者裝備中、角色是 `role` 的主動技能，剩餘冷卻各減 `amount`，不低於 0。

效果的 `trigger` 多一個值 `NormalAttackHit`：施放者的普通攻擊命中時生效（普通攻擊的定義照現有的 `AfterNormalAttackHit`：技能的出手、追加出手、寵物都不算；物理魔法兩面的普通攻擊算一次，任一份命中就算）。

劍意＝常駐、`ReduceCooldown`（`Attack`、1）、`trigger: NormalAttackHit`。沒有用時機 `AfterNormalAttackHit`，因為那個時機規定技能必須帶出手。每次生效記一筆 `triggered` 的技能事件，和其他當場結算的觸發效果一樣。

### 學習金額

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的斬鐵：5,000／40,000／180,000／520,000／1,200,000。奧義 0。Claude 擬的。

### 發動條件

十字斬、戰吼都是 `Chance` 100（冷卻結束、SP 夠就放）。使用者 2026-12-13：「發動機率你先訂就行」。

### 圖示

四張（skill-711、712、713、605）由 EBO-design 照一階圖示的畫風與規格產（戰士線的顏色），用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。圖到之前畫面顯示技能的佔位圖，不擋其他任務。

## Implementation Contract

**行為**

- 規格 tier-two-swordsman-skills 的表是內容的依據：四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-strikes、skill-effects 新增的條目是四個新零件的依據；每個情境與例子都要有測試。
- 新零件對怪物同樣成立（同一個 `SkillCaster`）；這次不在怪物內容裡使用。
- 載入檢查：`when` 只能是 `AllPreviousStrikesHit` 且不能在第一筆；`extension` 只能在有持續回合（至少 1）的效果上，`rounds`、`maximum` 至少 1；`ArmorIgnore` 的 `percent` 大於 0、最多 100，`stacking.maximum` 至少 1，`percent` × `maximum` 最多 100，只能在常駐的一級；`ReduceCooldown` 的 `amount` 至少 1、`role` 是 `Attack` 或 `Support`；`trigger: NormalAttackHit` 只能在常駐的一級。錯誤是 `GameContentException`，訊息點名技能與等級。
- 技能說明文字（`SkillSummary`）描述新零件，句子在規格 skill-effects「Effect text describes the swordsman parts」的表。
- 後台：技能紀錄與表單可以讀寫這些欄位，存檔後內容檔的欄位名稱與上面相同。

**介面**

- 內容欄位：出手的 `when`；效果的 `extension`（`trigger`、`rounds`、`maximum`）；效果種類 `ArmorIgnore`（`percent`、可選 `stacking`：`trigger`、`maximum`）與 `ReduceCooldown`（`role`、`amount`）；效果 `trigger` 的新值 `NormalAttackHit`。
- 戰鬥事件的形狀不變。遊戲 API 的技能明細照現有方式輸出說明文字；OpenAPI 與兩份 `schema.ts` 重新產生。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 平衡報告重存基準，回報 job-10 在各地點四個數字的變化（其他職業不該變，有變要說明）。
- 實機：戰士熟練度 Lv 3 的角色轉成劍士，學三招、裝上，打一段冒險：技能會發動、說明文字與表一致、沒有讀取失敗或頁面錯誤；後台打開 skill-711 能看到並修改 `when`。

**範圍內**：job-10 的名稱與技能關聯、四招的內容、四個新零件（Domain、載入、說明文字、後台）、圖示匯入。
**範圍外**：其他職業、job-10 的數值、立繪、舊技能內容、存檔、戰鬥演出、怪物內容。

## Risks / Trade-offs

- **數字沒有模擬過**：十字斬 Lv 10 三下合計 375%、加上戰吼與斬鐵，可能太強；等怪物重調時一起看。
- **和 monster-levels 同時進行**：兩邊都會重存平衡基準、重新產生 OpenAPI 與 `schema.ts`。這個變更在自己的分支上做；後合併的那一邊要在合併後重存基準、重新產生檔案。兩邊都會改 `backend/EndlessBattle.Tests/TestContent`，合併時可能要手動處理。
- **立繪還是舊圖**：改名後畫面上的職業圖仍是現有的 job-10 圖，直到二階立繪匯入。
- **已經是狂戰士的測試存檔**：職業名稱直接變成劍士，學過的舊技能還在；不做轉換。
- **skill-605 從主動變被動**：血怒（主動）換成劍意（被動）。舊存檔若把它裝在主動欄，戰鬥時仍生效（戰鬥不看欄位種類，`SkillLoadout.ForBattle`）；下次改技能配置時會回 `PASSIVE_IN_ACTIVE_SLOT`，要先把它移到被動欄。只有測試存檔，不做轉換。
- 完成後仍不能部署 NAS（怪物重調前）。
