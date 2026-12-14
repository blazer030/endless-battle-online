## Context

寵物改版拆成三個變更，封存順序固定：`pet-region-eggs`（來源）→ `pet-battle-revamp`（這個）→ `pet-raising`（養成）。這份文件以 `pet-region-eggs` 已完成為前提：寵物只從地區蛋來、沒有捕捉；蛋仍是 `consumable: "PetEgg"`，多一個指向地點的欄位，孵出的物種是那個地點遭遇列裡的怪；寵物仍是舊能力模型，蛋的 `amount` 在過渡期是 1。這些前提已對過 `docs/spectra/changes/pet-region-eggs/design.md`（2026-12-14）：蛋的地點欄位是 `eggPlaceId`、沿用 `PetCapture.NewPet`、`amount` 一律 1、獸欄上限維持 3。

現況（2026-12-14 開檔確認）：

- `Domain/Pets/Pet` 存 `Attack`、`Magic`、`Defense`（也是代擋量）、`Spirit`（出擊值）、`Satiety`、`Intimacy`、`Personality`；`PetBattle` 算出擊率（親密度與精神各 ÷255×10，加玩家與怪物精神比，上限 35）與寵物的一擊（方式各半、2/3 命中、暴擊比主人與怪物的敏捷＋精神）。
- `WogBattle.Run` 收 `PetCombatant?`：代擋寫在怪物出手與怪物追擊裡（命中的那一下擲出擊率，擲中整下由代擋量吸收、不算打中），寵物的一擊在回合末、先攻雙方出手之後。事件是 `PetGuardEvent`、`PetAttackEvent`，遭遇事件帶 `PetName`、`PetMonsterId`、`PetGuard`。
- 戰鬥引擎是「一個施放者對一個對手」：`SkillCaster` 各持有自己的效果，對對手的能力增減用 `BattleModifiers.ApplyToOpponent` 套到對方身上；暈眩是施放者身上的機率，在對手行動時擲。
- 怪物進戰鬥走 `MonsterDefinition.AtLevel(level)` 再 `CombatantState.From`；`AtLevel` 放大 HP、SP、物理與魔法傷害、兩種護甲、四項能力與資料有填的八個戰鬥值，屬性、穩定度、穿甲不動，技能等級每 10 級加 1。
- `PetCare`：八種果實加攻魔防精神 2 或 4，親密度每次 +2～6、沒有上限，`OVER_OWNER` 用 `PetOwnerLimits`；攜帶超過 900 秒餓一次，飽腹 −8～12、親密度 −1。
- `character_pets`（`V000000009__add_companions.sql`）有 `attack`、`magic`、`defense`、`spirit` 四欄。最新的 migration 是 `V000000035`。
- 四個送寵物的任務：`mission-73`（`monster-120` 幻獸 不死鳥）、`mission-168`（`monster-177` 豪腕鍊金術師）、`mission-265`（`monster-408` 金屬破壞者）、`mission-312`（`monster-417` 血之守護者），`rewards.pet.level` 現在是 50、250、450、530，實際被當成能力倍率。
- `MercenarySimulator` 與 `AdventureSimulator` 都會把攜帶中的寵物帶進 `WogBattle.Run`；平衡報告不帶寵物。
- 怪物還沒重新規劃：`encounters.json` 的等級全部是 Lv 1–1，怪物數值是原版的值。使用者印象是「只做好第一大區」，實際上五個大區都還沒重調（`docs/spectra/changes/archive/2026-12-13-monster-levels/proposal.md`）。

使用者的決定（原話）：

- 2026-12-11、12-12（機制成品標「已定」）：能力看原怪物；寵物有真的 HP；登場制；活力＝剩餘 HP 比例；寵物的回合跟主人一樣；輔助階段主角→寵物→怪物；寵物跟主角同一邊、不另外比先攻；每場戰鬥寵物 HP 回滿；屬性跟原怪物；帶原怪物所有技能；太強的寵物要限制；傭兵跟戰鬥無關；現有的寵物不保留。
- 2026-12-14：「1，我覺得可以先不動，也還有地區怪物的重新規劃要做吧，現在我印象只做好第一大區」（寵物 HP 不加上限）；「2，可以先維持交指定種類」；「3，移掉那幾種補捉器，補給欄原本就還是能放藥水，所以影響不大，相關的任務也都先移除」；「4，可以看難度指定一個大概的等級就好」；「不過這樣說起來，培育也可以考慮增加潛力的培育，同一種怪可以提升等級／另外就是，地區寵物蛋能孵出的怪我也想做些限制，有些怪是遇的到但孵不出來的這種感覺／因為我想讓後面可能會有一些類似 npc 的角色，會有比較多技能，掉落物比較好／可以拆幾個變更，不過方案都先寫好」。

Claude 擬的數字（機制成品標「示意」，都可以改）：比例 50%＋親密度 × 0.5%、親密度上限 100、果實 +1／+2、每 50 場 +1、登場 20%＋每 10 點 2%、太強 100%～150% 線性歸零、任務寵物起始親密度 30。

## Design Source

- 來源：成品「EBO 設計」v188「戰鬥演出」頁的「寵物同行」小樣（使用者 2026-12-12 看過同意）。這是小樣，不是套好數值的畫面稿。
- 快取：還沒有。位置、大小、時長等數值要請 EBO-design 出稿後，用 `/spectra-ingest` 補進下表與 `.spectra/design-cache/pet-battle-revamp/`，補完之前不做第 9 組的演出任務。
- 同伴頁的寵物卡也還沒有稿；這個變更只換內容（顯示哪些數字），版面沿用現在的櫃檯與三條量條，等 `pet-raising` 的同伴頁改版再重排。

| 項目 | 已定的內容（來自小樣） | 數值 |
| --- | --- | --- |
| 寵物的位置 | 站在主角身後，主角一律往右挪 | 等設計稿 |
| 寵物的圖 | 用怪物圖左右翻轉，縮進固定大小 | 等設計稿 |
| HP 條 | 在寵物腳下 | 等設計稿 |
| 未登場 | 地上一圈虛線空位 | 等設計稿 |
| 登場 | 從上方落下 | 等設計稿（動作 ≤ 0.8 秒） |
| 出手 | 緊接主角之後 | 等設計稿 |
| 被打 | 跳到主角前面挨打 | 等設計稿 |
| 這回合不動 | 趴扁變灰 | 等設計稿 |
| 倒下 | 淡出 | 等設計稿 |
| 回血 | 綠字 | 沿用補給的綠字 |

## Goals / Non-Goals

**Goals:**

- 寵物的能力由物種、等級、親密度算出來，資料庫不再存能力。
- 寵物在戰鬥裡是第三個戰鬥員：登場、活力、輔助、出手、被打、倒下，全部照 `pet-combat` 規格。
- 舊規格裡寫到代擋與寵物一擊的條文全部改成新規則，彼此不矛盾。
- 親密度、果實、飢餓的過渡規則能讓玩家在 `pet-raising` 之前正常養寵物。
- 現有寵物清掉，migration 不使用 `DROP TABLE`、`TRUNCATE`。

**Non-Goals:**

- 果實的額外加成（四種果實各自累計）、個性的效果、寵物升級、獸欄 10 隻、同伴頁改版——屬於 `pet-raising`。個性欄位保留、照舊擲與顯示，這個變更裡沒有效果。
- 馴獸師線的特性與技能（開場在場、叫出寵物、復活、默契）、光環類技能、給職業技能用的「寵物加成」入口——之後的變更。
- 怪物與遭遇等級的重新規劃。寵物的數字（包含四個任務的等級）等怪物重調後再調一輪。
- 寵物 HP 的上限（使用者：先不動）。
- 蛋掉在哪裡、孵出哪一種、哪些怪孵不出來、捕捉與捕捉器的移除——屬於 `pet-region-eggs`。
- 平衡報告帶寵物（見「平衡報告維持不帶寵物」）。
- 部署：這個變更完成後仍然不能部署 NAS（怪物重調前不部署）。

## Decisions

### 能力現算不存：物種在等級的樣子再乘親密度比例

新增一個純函式（放 `Domain/Pets`，例如 `PetAbilities.Of(Pet, MonsterDefinition)`）：先 `species.AtLevel(pet.Level)`，再把「量」的欄位乘 (50＋親密度×0.5)÷100、四捨五入（遠離零），回傳一個 `MonsterDefinition`，接著用既有的 `CombatantState.From` 變成戰鬥員。清單、登場率、戰鬥都走這一個函式。

| 乘比例 | 不乘 |
| --- | --- |
| `HealthPoints`、`ManaPoints` | `Element` |
| `Attack`、`MagicAttack` | `Stability` |
| `Defense`、`MagicDefense` | `ArmorPenetration` |
| `Strength`、`Intelligence`、`Agility`、`Spirit` | `Skills`（等級照 `AtLevel` 的算法跟寵物等級走） |
| 有填的 `Hit`、`Evasion`、`PhysicalCritical`、`MagicCritical`、`PhysicalCriticalResistance`、`MagicCriticalResistance`、`MagicResistance`、`StatusResistance` | 暴擊傷害（怪物的 150／130） |

乘的欄位跟 `AtLevel` 放大的欄位完全相同，理由是同一個：這些是「量」，其餘是比例或種類。沒填的戰鬥值不另外乘，因為它們由乘過的四項能力算出來。

替代方案：把算好的能力存進資料庫。否決——親密度一變就要重算，怪物重調後存的值會過期。

### 寵物是第三個戰鬥員，重用怪物的戰鬥員與技能施放

`WogBattle.Run` 的 `PetCombatant?` 改成帶寵物戰鬥員狀態、技能與登場率的參數；戰鬥裡多一組寵物的 HP、SP 與一個 `SkillCaster(寵物, 物種技能, 怪物)`。寵物的出手走主角出手的同一段流程（攻擊技能 → 出手清單或普通攻擊 → 命中後技能 → 追擊），普通攻擊打哪一面用怪物的選法（`RoundResolver.MonsterKind`），因為寵物的狀態來自怪物資料、沒有職業的 `NormalAttack`。

現在主角出手與怪物出手是兩段各寫一次的區域函式，直接再抄一份給寵物會變成三份。做法：先做一個結構性變更，把「一方對一方出手」抽成以攻方、守方為參數的一段（行為不變、全部既有測試綠、單獨 commit），再做行為性變更讓寵物與「怪物打寵物」走同一段。抽不乾淨的地方（例如只有玩家有的金錢消耗、補給）留在呼叫端。

替代方案：保留 `PetBattle.Strike` 只換公式。否決——使用者定的是「出手的規則跟主角完全相同」，包含技能。

### 怪物加在對手身上的效果，落在被打中的那一方

使用者 2026-12-14 的決定（原話）：「應該是要掛在寵物上比較合理，要做的話還是做完整的吧」。這取代原本的簡單版（持續傷害與沉默只落在主角、能力增減同時套到兩者、暈眩各擲一次），回到機制成品的寫法：「怪物的持續傷害、暈眩、沉默只會落在被打中的那一方；寵物被暈就跟沒過活力一樣，這回合不動。」

規則（`pet-combat`「Effects stay with the combatant they belong to」「The monster's effects on an opponent fall on the one that was hit」）：

- 施放者加在自己身上的效果只改自己。主角的增益不會加到寵物（光環之後再設計）。
- 主角與寵物加在對手身上的東西都落在怪物，兩邊的出手都吃得到（不變）。
- 怪物加在對手身上的每一樣東西——對手的能力增減、持續傷害、暈眩、沉默、削減目前 HP、削減 SP——只落在主角或寵物其中一個，開始時決定、之後不搬：

| 效果怎麼開始 | 落在誰身上 | 依據 |
| --- | --- | --- |
| 出手清單某一筆的命中後效果 | 觸發它的那一下打中的對象 | 使用者 |
| 命中後技能（`AfterHit`、`AfterMagicHit`、`AfterNormalAttackHit`）發動時的效果 | 觸發它的那一下打中的對象 | 使用者 |
| 攻擊技能發動時的效果（還沒丟任何一下） | 這次行動第一下瞄準的對象 | Claude 的判斷 |
| 輔助階段、回合末的技能，其他不是由「一下」開始的 | 主角 | Claude 的判斷 |

- 「第一下瞄準的對象」：寵物有動的回合，怪物的行動一開始（自己的暈眩判定之後、試任何攻擊技能之前）就先擲第一下的活力，之後丟第一下時不再擲。這樣「毒牙：發動時就上毒」會跟著牠咬的對象走；攻擊技能看對手 HP 的條件也讀這個對象。代價是有寵物時怪物行動的亂數順序多一次在最前面的擲骰（沒有寵物時不擲，順序不變）。
- 輔助階段與回合末落在主角：這兩個時機沒有「一下」、也沒有擲活力；為了它們另外擲一次會讓「滿血的寵物連輔助減益都全吃」。
- 暈眩落在寵物時不在寵物出手前擲，而是在寵物步驟、活力過了之後擲一次；暈了就記 `PetIdleEvent`（`Stunned` true），整回合跟沒過活力一樣：不施放、不出手、怪物也不會打牠。活力沒過就不擲暈眩。
- 怪物的一招技能只有一個持續回合與一個冷卻：還在某一方身上生效時不會對另一方再發動（沿用「效果還在持續的技能不會再發動」）。所以每一個生效中的對手效果恰好只有一個對象，不會同時掛在兩邊。
- 寵物倒下時，怪物掛在牠身上的效果立刻結束（技能的冷卻與怪物自己身上的部分照舊）。寵物這回合不動時，牠身上的效果照常倒數，回合開始的持續傷害照扣。持續傷害可以在回合開始把寵物打倒，戰鬥繼續。

**引擎怎麼拆**（讀過 `SkillCaster`、`BattleModifiers`、`RoundResolver`、`WogBattle`）：現在一個 `SkillCaster` 把一招技能的所有效果綁在同一份狀態上，`Current`（`BattleModifiers`）同時含自己這一側與對手那一側的欄位，`WogBattle` 用 `ApplyToOpponent` 把對手那一側整包套到唯一的對手身上。

| 狀態 | 現在放哪裡 | 之後 |
| --- | --- | --- |
| 冷卻、SP 與消耗、發動次數、每招的持續回合與年齡、延長、層數、撐住次數、必中必暴、閃避觸發、自己身上的能力增減與減傷、反射、上限、斬殺 | 怪物的 `SkillCaster` | 不變，只有一份 |
| 對手的能力增減（`EnemyRatingPercent`、`EnemyRatingAmount`）、對手被暴擊的加成（`EnemyPhysicalCriticalDamageBonus`、`EnemyMagicCriticalDamageBonus`）、`StunChance`、`DamageOverTimeBySkill()` | 混在 `Current` 與 `SkillCaster` 裡，沒有對象 | 每一招生效中的技能、每一個觸發的命中後效果多記一個「落在誰身上」（`CombatSide`）；`SkillCaster` 提供「對某一方的對手側修正」與「落在某一方的持續傷害」，只彙整落在那一方的 |
| 沉默（`Silence(rounds)`、`silencedRounds`） | 已經記在被沉默的那一方自己的 `SkillCaster` | 不變；改成對被打中的那一方的 `SkillCaster` 呼叫 |
| 削減目前 HP、削減 SP（`SkillCast.OpponentDamage`、`OpponentManaPointsLoss`） | `WogBattle` 扣在唯一的對手身上 | `WogBattle` 扣在這次發動的對象身上；發動時傳進 `SkillCaster` 的對手資料（HP、SP、抵抗）改傳該對象的 |

分兩步：

1. 結構性（行為不變，單獨 commit）：`SkillCaster` 記錄每個對手效果的對象，並把對手側的修正與持續傷害改成「依對象取」；`WogBattle` 不再直接用 `Current.ApplyToOpponent`，改用依對象取的那一份。這一步每個施放者都只有一個可能的對象（主角與寵物的對象是怪物，怪物的對象是主角），所有既有測試不改就要綠、腳本亂數的順序不變。
2. 行為性：怪物的 `SkillCaster` 開始有兩個可能的對象，照上表決定；寵物步驟加暈眩；回合開始的持續傷害多一段「怪物對寵物」。

替代方案：給怪物兩個 `SkillCaster`（一個對主角、一個對寵物）。否決——冷卻、SP、自身增益會變成兩份，同一招可以對兩邊各放一次，跟「一招只有一個冷卻」矛盾，之後要同步的東西更多。

### 登場率與「太強」的算法

登場率＝(20＋2×⌊親密度÷10⌋)× 強度係數。強度係數比六項（物理傷害上限、魔法傷害上限、物理護甲、魔法護甲、敏捷、精神）的「寵物÷主角」平均：≤1 是 1，≥1.5 是 0，中間 (1.5−平均)÷0.5。主角的值取進戰鬥時的狀態（含裝備與職業補正、不含技能效果）。

主角某一項是 0 或負的（例如不打魔法的職業魔法傷害是 0、護甲可以是負的）就不列入平均；六項都不列入時平均當 0。理由：除以 0 沒有意義，而把這種項目當成「寵物強很多」會讓純物理職業帶任何會魔法的寵物都被扣。

清單上的 `activationPercent` 用同一個函式、主角目前的能力算，上限 40。欄位名沿用，避免前端多一次改名。

### 怪物的每一下用活力決定打誰

寵物這回合有動時，怪物每丟一下（普通攻擊的每一下、出手清單的每一下、追擊的每一下）先擲寵物目前的活力，擲中就以寵物為守方結算。打在寵物身上的一下是完整的一下：算怪物打中、觸發怪物的命中後效果與命中後技能，而且那些效果裡加在對手身上的部分就掛在寵物身上（見上一節）。行動的第一下在行動開始時就先擲好。這跟舊的代擋相反（舊規則代擋的那一下不算打中），所以 `skill-strikes`、`monster-skills` 的相關情境一起改。

寵物滿血時會擋下每一下，而且寵物的 HP 通常比主角高很多。這是使用者已定的規則，強度留到怪物重調後試算（見 Risks）。

### 戰鬥事件用三方與受擊對象表示寵物

`CombatSide` 加 `Pet`。`AttackEvent` 加 `Target`；`SkillEvent` 的 `Caster` 可以是 `Pet`，這次發動有對對手做任何事（傷害、削減 SP、沉默、掛上持續效果、持續傷害的每一跳）時加 `Opponent` 說明落在誰身上、`OpponentHealthPointsAfter` 是誰的 HP，另加 `SilenceRounds`（這次發動讓對象沉默幾回合，沒有是 0；戰報要寫寵物被沉默才需要）。新增 `PetEnterEvent`（佔一個動作）、`PetIdleEvent`（帶 `Stunned`：活力沒過是 false、被暈是 true）、`PetDefeatEvent`（都不佔時間）。寵物被暈不記「被暈的出手事件」。`PetGuardEvent`、`PetAttackEvent` 與遭遇事件的 `PetGuard` 拿掉，遭遇事件改帶 `PetLevel`、`PetMaxHealthPoints`、`PetOnField`（這個變更裡永遠是 false，留給之後「開場就在場」的特性）。API 的事件種類對應 `petEnter`、`petIdle`、`petDefeat`。`DefeatEvent.Loser` 仍然只有玩家或怪物。

替代方案：保留 `PetAttackEvent` 另外加欄位。否決——寵物現在會放技能、多段出手、被反射，跟一般的出手事件長得一樣，分兩種事件前端要寫兩套。

### 資料表：加等級與打贏場數、拿掉四個能力欄、刪掉現有寵物

碰到硬規則 3、4：只用 Flyway、不改已 commit 的 migration、scaffold 產生檔不手改。不使用 `DROP TABLE`、`DROP VIEW`、`DROP DATABASE`、`TRUNCATE`（只用 `ADD COLUMN`、`DELETE`、`DROP COLUMN`）。照「先加、再搬、最後拿掉」分三支，版本號用當時下一個可用的（寫提案時最新是 `V000000035`；`pet-region-eggs` 若先用掉就往後順延）：

1. `backend/db/ddl/V000000036__add_pet_level_and_wins.sql`：`character_pets` 加 `level INT NOT NULL DEFAULT 1`、`intimacy_wins INT NOT NULL DEFAULT 0`。
2. `backend/db/dml/V000000037__delete_pets_of_old_model.sql`：`DELETE FROM character_pets`。
3. `backend/db/ddl/V000000038__drop_pet_ability_columns.sql`：`DROP COLUMN attack, magic, defense, spirit`。

每支之後照「migration → `docker compose up -d` → `./scripts/scaffold-db.sh`」。第 3 支要等程式不再讀寫那四欄之後才加。

刪掉現有寵物是使用者已定的（「現有的寵物不保留，改版時清掉」）；`DELETE` 不在需要逐次詢問的清單裡，但它會清掉開發資料庫與 NAS 上玩家的寵物，apply 時在回報裡提醒一次。

### 等級來源與四個任務的等級

孵化：蛋的地點裡列了該物種的遭遇列，取最低的 `minimumLevel` 到最高的 `maximumLevel`，均勻擲一個。任務：`rewards.pet.level` 改成真正的等級，載入時檢查 1～200。蛋的 `amount` 不再讀（`pet-region-eggs` 已經把它設成 1，這裡把讀它的程式拿掉）。

四個任務的等級先全部給 Lv 1：

| 任務 | 寵物 | 現在的 `level`（倍率） | 建議等級 |
| --- | --- | --- | --- |
| `mission-73` 寵物之夢 | `monster-120` 幻獸 不死鳥 | 50 | 1 |
| `mission-168` 遺忘之地 | `monster-177` 豪腕鍊金術師 | 250 | 1 |
| `mission-265` 末日的尾端(9) | `monster-408` 金屬破壞者 | 450 | 1 |
| `mission-312` 血之監視者 | `monster-417` 血之守護者 | 530 | 1 |

理由：怪物內容現在是原版數值、當成 Lv 1 的樣子，這四隻本身已經很強（不死鳥 HP 202,372、血之守護者 HP 1,254,600），再往上每級 ×1.05 沒有意義；遭遇等級也全部是 1。使用者要的「看難度指定一個大概的等級」等怪物重調、數值壓回 Lv 1 的量級之後再照任務等級填。

### 親密度與果實的過渡規則

- 親密度 0～100，只會加不會掉。餵食：初級 +1、中級 +2，飽腹照舊（初級 10–20、中級 18–28），拒絕順序 `TOO_SOON`、`FULL`、`NOT_ENOUGH_MONEY`；`OVER_OWNER` 與 `PetOwnerLimits` 拿掉。親密度滿了仍然可以餵（只加飽腹），不另外擋。
- 八種果實都留著：同一級的四種在這個變更裡效果相同。選單的 `stat`、`amount` 拿掉、改回報 `intimacy`；`pet-raising` 做四種果實各自的加成時再加欄位。替代方案是先縮成兩種果實，否決——下一個變更又要加回來。
- 飢餓只扣飽腹。
- 打贏：冒險戰鬥（看著打或離線結算）打贏一場、攜帶中的寵物計一場，滿 50 場親密度 +1、計數歸零；寵物有沒有登場都算。傭兵的戰鬥不算。離線結算一次算很多場，在 `AdventureSimulator` 裡逐場累加、結算結束時一次寫回。

### 畫面：戰報先做，演出與同伴頁等設計數值

不依賴設計的先做：事件型別與轉換、播放模型認得新事件、戰報文字（規格 `adventure-screen`「The battle log names the pet」，句子是 Claude 擬的）、同伴頁寵物卡與果實槽的內容替換。離線摘要沒有寵物專屬的數字要改。

依賴 EBO-design 的：冒險戰鬥舞台上寵物的位置、大小、HP 條、登場與各狀態的動畫。任務第 9 組標明「等設計數值 ingest 後才能做」。在那之前舞台的過渡呈現：沿用現在的共用寵物剪影位置，登場後顯示名字與 HP 條、倒下淡出，不做落下、跳到前面、趴扁；這樣後端與戰報可以先上線驗證。

### 平衡報告維持不帶寵物

`BalanceReportService` 繼續以沒有寵物呼叫 `WogBattle.Run`，規格 `balance-report` 不動。機制成品暫時的想法（每個地區用當地最強的怪當寵物）等怪物重調後另開變更。

## Implementation Contract

**行為**（詳細在各份規格，這裡是驗收的骨架）：

- `PetAbilities`：給定物種 Lv 1 HP 200、物理傷害 40，寵物 Lv 11、親密度 40 → 最大 HP 228、物理傷害 46；屬性、穩定度、穿甲、技能等級與 `AtLevel(11)` 相同。
- 沒帶寵物的戰鬥：事件與消耗的亂數與變更前完全相同（既有的腳本亂數測試不改就要過）。
- 帶寵物的戰鬥每回合的順序照 `battle-turn-flow`；寵物這回合有沒有動只在第 6 步決定一次。
- 登場率、活力、怪物選目標各擲一次亂數，用既有的 `CombatFormulas.Roll(百分比, random)`；機率 0 也要消耗那一次亂數。
- 寵物 HP 到 0（不論是被打、技能傷害或回合開始的持續傷害）：記 `PetDefeatEvent`、牠放的持續效果與怪物掛在牠身上的效果立刻結束、之後不再擲登場與活力。
- 怪物加在對手身上的效果只作用在它落的那一方：掛在寵物身上的破甲不影響打主角的那一下，掛在寵物身上的毒只扣寵物的 HP。
- 寵物有動的回合，怪物行動的亂數順序是：怪物自己的暈眩判定 → 第一下的活力 → 攻擊技能的各種擲骰 → 各下。

**介面與資料**：

- `Pet`：拿掉 `Attack`、`Magic`、`Defense`、`Spirit`；加 `Level`（1～200）、`IntimacyWins`（0～49）。
- `GET /api/pets` 的寵物：拿掉 `attack`、`magic`、`defense`、`spirit`；加 `level` 與換算後的能力（`maxHealthPoints`、`maxManaPoints`、`physicalDamage`、`magicDamage`、`physicalArmor`、`magicArmor`、`agility`、`spirit`、`element`）；`activationPercent` 改成登場率。果實：`id`、`name`、`cost`、`intimacy`。
- 戰鬥事件：見「戰鬥事件用三方與受擊對象表示寵物」。API 的 `attacker`、`target`、`caster`、`opponent` 值是 `Player`、`Monster`、`Pet`。
- `missions.json`：四個任務的 `rewards.pet.level` 改成 1；`rewards.pet.level` 超出 1～200 時載入失敗並指出任務。
- OpenAPI 文件與 `frontend/src/api/schema.ts` 用 `dotnet build` 與 `pnpm generate:api` 重新產生，不手改（硬規則 9）。admin 路由不涉及。

**錯誤**：`OVER_OWNER` 從 `ErrorCodes` 移除；其餘代碼不變。

**範圍內**：Domain 的寵物與戰鬥、冒險與傭兵模擬、孵化與任務獎勵給等級、三支 migration、寵物 API 與事件回應、前端的事件、戰報、同伴頁內容、冒險舞台的過渡呈現與（ingest 後的）正式演出。

**範圍外**：Non-Goals 列的全部；`pet-region-eggs` 的規格（蛋、孵化的物種、背包裡蛋的說明文字）；admin 內容後台的表單。

**規格差異的前提**：`MODIFIED` 的條文是照 2026-12-14 的主規格改的。`adventure-screen`「Battle presentation」裡的 Capture 那一列、`pets` 的幾條可能被 `pet-region-eggs` 先改過；apply 開始時要拿當時的主規格重新比對這些條文，只帶入這個變更改的句子。

## Risks / Trade-offs

- [寵物滿血擋下每一下、HP 又遠高於主角，帶寵物可能幾乎不會死] → 規則是使用者已定的；數字等怪物重調後試算。這個變更不部署 NAS，風險只在開發環境。
- [原版怪物數值下，多數寵物六項平均遠超主角，登場率會是 0] → 這是「太強叫不出來」的設計結果，也是怪物重調前的過渡現象；同伴頁的登場率量條會直接顯示 0%，玩家看得到。
- [抽出共用的出手流程是 `WogBattle`（約 960 行）裡最大的一段] → 單獨一個結構性 commit，前後跑全部戰鬥測試；腳本亂數的測試保證亂數順序沒變。
- [效果落在被打中的那一方，工作量比簡單版大] → 多一個結構性任務（`SkillCaster` 的對手效果依對象記錄）與一個行為性任務，`SkillCaster`（約 900 行）裡彙整修正、持續傷害、觸發效果的地方都要帶對象；用「先結構、後行為」兩步走，結構那一步靠既有的腳本亂數測試保證行為沒變。
- [攻擊技能發動時的效果跟第一下瞄準的對象走、輔助與回合末落在主角，是 Claude 的判斷] → 規則集中在 `pet-combat` 的一張表，之後要改只動那張表與 `SkillCaster` 決定對象的一處。
- [三個變更的 delta 互相重疊] → Implementation Contract 的「規格差異的前提」；apply 的第一個任務就是重新比對。
- [刪掉所有現有寵物不可逆] → 使用者已定；apply 時再提醒一次，NAS 部署前資料庫本來就要備份。

## Migration Plan

1. 加欄位的 migration → scaffold → 程式改用新欄位（舊欄位此時還在，寫入時給 0）。
2. 刪除寵物的 migration。
3. 程式不再讀寫四個能力欄之後，拿掉欄位的 migration → scaffold。
4. 回復：三支 migration 都不可逆（刪掉的寵物回不來）；要退回只能還原資料庫備份並 revert commit。

## Open Questions

已定：

- 怪物的持續傷害、暈眩、沉默落在誰身上；寵物被暈的那回合會不會被打——使用者 2026-12-14：「應該是要掛在寵物上比較合理，要做的話還是做完整的吧」。落在被打中的那一方；寵物被暈整回合不動、也不會被打。
- （使用者 2026-12-14 已同意）四個任務寵物先全部 Lv 1、等怪物重調再照難度填。

還沒確認（都是 Claude 的判斷，不擋實作）：

1. 親密度滿 100 之後仍然可以餵（只加飽腹、照樣扣錢），要不要擋掉？
2. 戰報的寵物句子（「小白登場！」「小白提不起勁。」「小白倒下了。」「小白被沉默了。」等）是 Claude 擬的，要不要調整？主角與怪物被沉默現在沒有戰報句子，這次只替寵物加，要不要三方都加？
3. 傭兵的戰鬥繼續帶寵物（只是不計親密度），還是乾脆不帶？
4. 攻擊技能「發動時」加在對手身上的效果跟第一下瞄準的對象走，輔助階段與回合末的落在主角，可以嗎？
