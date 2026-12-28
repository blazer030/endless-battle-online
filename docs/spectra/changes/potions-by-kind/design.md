## Context

- 現行規則在 `PotionRules.ShouldUse`：補給欄有藥、這場沒喝滿 9 瓶、HP 低於 HP 門檻**而且** SP 低於 SP 門檻（−1 表示不看那一項）才喝；喝藥在主角出手之前、不佔攻擊，暈眩時不喝。
- 補給欄是 `EquipmentSlot.Supply`，資料存在裝備表的一列加 `supply_quantity`；從背包「放進補給欄」一次最多 99 瓶，結算後把剩餘數量寫回那一列。
- 內容裡的補給道具（`consumable: Supply`）現在 18 種：16 種只回 HP、2 種只回 SP，沒有兩種都回的。
- 設計稿：畫布 `Y1nSuzweihhZm9NQEbZSts`「試做」頁 `AdventureTalk`（版本 `1798457075-5a9f`），交接文件第 5 節第 1 條列出這是規則變更。畫面在下一個變更做，這裡只用它確認資料需求（藥水清單要有名稱、回復量、數量，使用中的要能標出來）。

## Goals / Non-Goals

**Goals**

- 兩種藥水各自設定、各自判斷，規則一句話講得完。
- 補給欄從規則、資料、API、背包頁完全消失，舊資料不掉任何一瓶藥。
- 提供下一個變更的設定畫面需要的 API。

**Non-Goals**

- 見 proposal 的 Non-Goals。

## Decisions

### 使用者定的（2026-12-29）

- 「藥水分開吧，然後裝備欄那邊也不用可以裝了，統一在冒險設定那邊就好，分 hp 和 sp 能回的就能裝，現在可能沒有，但如果有藥水是兩個都會回，就是在兩種都可以設定那個藥水」
- 同一回合兩種都低於門檻：「都喝，先hp後sp」。
- 每場 9 瓶：「分開算上限」。
- 兩邊選同一種藥水：「hp夠不夠→喝水補了 hp sp→sp夠不夠，不夠再喝一瓶」——也就是不為同一種藥水寫特例，第二次判斷用喝完第一瓶之後的數值。
- 更早、仍有效：0 就是略過（原話是談住宿「0 跟略過有差嗎？」；用藥比照，由主 session 套用）。

### 主 session 定的（列給使用者，可以改）

- **直接扣背包、不限數量**：數量是背包裡同一種道具各疊的總和，從 inventory id 最小的那一疊開始扣，扣完的疊移除。
- **沒貨時保留選擇**：選好的藥水用完不會被清掉，也可以選一種目前沒有的藥水（設定 API 不檢查持有）。
- **次數怎麼算**：第一次判斷喝的算 HP 那 9 瓶，第二次判斷喝的算 SP 那 9 瓶，同一種藥水也一樣。
- **新角色的預設**：兩種藥水都沒選，HP 門檻 15（照舊）、SP 門檻 20（舊預設 100 是為了配合「兩個都要低於」，新規則下 100 會變成 SP 不滿就喝）。
- **舊資料的門檻**：HP 門檻照搬；SP 門檻只有補給欄那瓶會回 SP 時照搬，其他人改成 20；−1 改成 0。
- **藥水的道具卡**：沒有主要按鈕，只有賣出與取消，台詞「路上要喝的，／我先收著。」（主 session 擬的）。
- **現行設定面板只做最小修改**：用藥門檻最低到 0；整個面板在下一個變更換掉。
- **`supply_quantity` 欄位留著不用**：不為了清乾淨而下 `DROP`；之後要清再另外問使用者。
- **其他規格裡的「supply」字眼不改**：`balance-report`（no supply）、`combat-formulas`（after potions）、`skill-effects`（a stunned player drinks no supply potion）、`job-bonuses`（the supply slot excluded）、`battle-pacing`、`shop`、`honour`、`public-game-data` 的意思在新規則下仍然成立（補給道具這個種類還在，只是沒有欄位）。`job-bonuses` 那句括號變成多餘，不影響行為。

## Implementation Contract

- **規則（Domain）**：`PotionRules` 改成兩次判斷，輸入是設定（兩個道具與兩個門檻）、主角當下的 HP／SP、兩種藥水在背包的數量、這場各喝了幾瓶。`WogBattle` 的喝藥步驟依序做兩次，每喝一瓶記一個現有的 `PotionEvent`（`remaining` 是該道具喝完後的背包數量）。兩邊是同一種道具時共用同一個數量。
- **戰鬥的輸入與輸出**：戰鬥不直接碰背包；進戰鬥前由 Application 算出兩種藥水的數量帶進去，結算後把各道具喝掉的數量從背包扣掉（離線補算連打多場時，數量要一場一場往下帶）。模擬戰鬥帶同樣的輸入、不扣。
- **設定**：`AdventureSettings` 多 `HealthPotionItemId`、`ManaPotionItemId`；用藥門檻 0～100，住宿門檻仍 −1～100。道具合不合格的檢查放 Domain／Application，Api 只轉換。錯誤代碼 `INVALID_POTION` 加進 `ErrorCodes`。
- **補給欄移除**：`EquipmentSlot.Supply`、`Loadout.SupplyQuantity`、`SupplySlot`、裝備 API 的 quantity 參數與相關分支都拿掉；`unequip` 送 `Supply` 當成未知欄位。背包回應的 `equipment` 不再有 Supply。道具仍帶 `supplyHealthPoints`、`supplyManaPoints`。
- **資料庫**：一支新 migration（照 skill `ebo-db-change`）：角色表加兩個可為 null 的藥水道具欄位；把補給欄的藥水併回背包（背包沒有同種道具的疊就把那一列放回背包，有就照現有疊的規則處理，總數不能少；超過該類容量也照放）；刪掉裝備表的 Supply 列；調整門檻。migration 不用 `DROP TABLE`、`DROP VIEW`、`TRUNCATE`；`supply_quantity` 欄位留著。之後跑 `scripts/scaffold-db.sh`。
- **`GET /api/adventure/potions`**：照規格回兩份清單；不結算冒險。放遊戲 API（`/api`），OpenAPI 與 `frontend/src/api/schema.ts` 重新產生。
- **前端**：背包頁照 `bag-screen` 的差異拿掉補給（裝備頁、挑選清單、道具卡動作、結果台詞、排序）；`src/game` 裡補給欄的型別與預覽算式一併清掉；冒險設定面板的用藥門檻最低 0，送出設定時把角色現有的兩個藥水欄位原樣帶回去（不能送 null 把搬移過來的選擇洗掉）。
- **範圍內**：上面各項。**範圍外**：選藥水的畫面、住宿門檻、藥水內容、平衡報告、喝藥的演出。
- **測試**：TDD；規格的例子表（一回合六種情況）每列一個測試；測試不讀正式內容；migration 用需要資料庫的測試驗證規格的情境。

## Risks / Trade-offs

- 這個變更做完、下一個變更還沒做完時，玩家沒辦法在畫面上選藥水（只有搬移過來的設定有效）。兩個變更要連著做，中間不部署。
- 直接扣背包之後沒有 99 瓶的限制，長時間離線會把整疊藥水喝光。這是使用者要的方向（不用再補貨到補給欄），用門檻控制。
- SP 藥水現在只有 1500、3000 兩種，低等角色用它會大幅溢補；屬於內容與平衡，不在這次。
- 預設 SP 門檻從 100 變 20 是主 session 定的，影響新角色與沒帶 SP 藥水的舊角色（他們本來就不會喝 SP 藥水，實際沒有差別）。

## Open Questions

（無）

## 實作後補記（2026-12-29）

- **同一次結算撿到的藥水，下一次結算才喝得到**（EBO-dev 的做法；Codex 審查列為中等）：結算開始時讀一次背包裡的數量，戰鬥中一場一場扣，掉落在全部打完後才放進背包。離開很久、藥水喝完之後中途撿到同一種藥水，這次不會喝。舊的補給欄也不會被掉落補充，所以不比原本差；要改成邊打邊算要把背包容量的判斷搬進模擬裡，這次不做，待使用者決定。
- Codex 另外三項：資料搬移用不分大小寫的比對合併同種道具（內容沒有只差大小寫的道具 id，不處理）、藥水欄位長度 32（跟背包的道具欄位一樣，不處理）、卸下裝備的 `slot` 傳數字 6 會得到 `SLOT_EMPTY` 而不是 `REQUEST_INVALID`（交 EBO-dev 修）。
