import Lean.Data.Json
import Balance.Job
import Balance.Equipment
import Balance.Monster

/-!
# 讀正式內容

數值只有一份，就是 `backend/content/*.json`；這裡每次執行都重新讀，不另外抄一份。
欄位少了或寫錯時丟錯，不用預設值蓋過去。
-/

namespace Balance

open Lean (Json JsonNumber)

/-- 一個地點裡會遇到的一隻怪；等級是牠在這個地點所有列合起來的區間。 -/
structure Encounter where
  monster : Monster
  minimumLevel : Nat
  maximumLevel : Nat

/-- 區間中間的等級，捨去小數。對應 `PlaceMonster.MiddleLevel`。 -/
def Encounter.middleLevel (encounter : Encounter) : Nat :=
  (encounter.minimumLevel + encounter.maximumLevel) / 2

structure Place where
  id : Nat
  name : String
  /-- 推薦等級的下限。 -/
  recommendedLevel : Nat
  /-- 所在大區 1 星的經驗倍率。 -/
  experienceMultiplier : Rat
  /-- 一般遇敵會遇到的怪（1 星），不含任務怪與 NPC。 -/
  encounters : List Encounter

structure Content where
  jobs : List Job
  /-- 所有裝備，包括商店不賣的。 -/
  equipment : List Equipment
  places : List Place

namespace Content

abbrev Reader := Except String

def within {α : Type} (label : String) (reader : Reader α) : Reader α :=
  reader.mapError fun message => s!"{label}：{message}"

def field (json : Json) (key : String) : Reader Json := json.getObjVal? key

/-- 沒寫或是 null 時是 `none`；寫了就要讀得懂。 -/
def optional {α : Type} (json : Json) (key : String) (read : Json → Reader α) : Reader (Option α) :=
  match json.getObjVal? key with
  | .error _ | .ok .null => pure none
  | .ok value => some <$> within key (read value)

def required {α : Type} (json : Json) (key : String) (read : Json → Reader α) : Reader α := do
  within key (read (← field json key))

def text (json : Json) : Reader String := json.getStr?
def natural (json : Json) : Reader Nat := json.getNat?
def integer (json : Json) : Reader Int := json.getInt?

/-- 小數照十進位原樣讀，沒有浮點誤差。 -/
def decimal (json : Json) : Reader Rat := do
  let number ← json.getNum?
  return mkRat number.mantissa (10 ^ number.exponent)

def list {α : Type} (read : Json → Reader α) (json : Json) : Reader (List α) := do
  (← json.getArr?).toList.mapM read

def growthRange (json : Json) : Reader GrowthRange := do
  match ← list natural json with
  | [minimum, maximum] => return { minimum, maximum }
  | _ => throw "成長必須是兩個數字"

def statWeights (json : Json) : Reader StatWeights := do
  let weight (key : String) := return (← optional json key decimal).getD 0
  return { strength := ← weight "strength", intelligence := ← weight "intelligence"
           agility := ← weight "agility", spirit := ← weight "spirit" }

def combatWeights (json : Json) : Reader CombatWeights := do
  let weights (key : String) := required json key statWeights
  return {
    hit := ← weights "hit"
    evasion := ← weights "evasion"
    physicalCritical := ← weights "physicalCritical"
    magicCritical := ← weights "magicCritical"
    physicalCriticalResistance := ← weights "physicalCriticalResistance"
    magicCriticalResistance := ← weights "magicCriticalResistance"
    magicResistance := ← weights "magicResistance"
    statusResistance := ← weights "statusResistance"
    physicalArmor := ← weights "physicalArmor"
    magicArmor := ← weights "magicArmor" }

def bonusTarget (json : Json) : Reader BonusTarget := do
  match ← text json with
  | "Strength" => return .strength
  | "Intelligence" => return .intelligence
  | "Agility" => return .agility
  | "Spirit" => return .spirit
  | "Hit" => return .hit
  | "Evasion" => return .evasion
  | "PhysicalCritical" => return .physicalCritical
  | "MagicCritical" => return .magicCritical
  | "PhysicalCriticalResistance" => return .physicalCriticalResistance
  | "MagicCriticalResistance" => return .magicCriticalResistance
  | "MagicResistance" => return .magicResistance
  | "StatusResistance" => return .statusResistance
  | "PhysicalArmor" => return .physicalArmor
  | "MagicArmor" => return .magicArmor
  | "PhysicalCriticalDamage" => return .physicalCriticalDamage
  | "MagicCriticalDamage" => return .magicCriticalDamage
  | "DamageOverTime" => return .damageOverTime
  | other => throw s!"不認得的補正 {other}"

def bonus (json : Json) : Reader JobBonus := do
  let kind ← match ← required json "kind" text with
    | "Flat" => pure BonusKind.flat
    | "Percent" => pure BonusKind.percent
    | other => throw s!"不認得的補正種類 {other}"
  return { target := ← required json "target" bonusTarget, kind, value := ← required json "value" decimal }

def mainStat (json : Json) : Reader MainStat := do
  match ← text json with
  | "Strength" => return .strength
  | "Intelligence" => return .intelligence
  | "Agility" => return .agility
  | "Spirit" => return .spirit
  | other => throw s!"不認得的能力 {other}"

def normalAttack (json : Json) : Reader (List AttackKind) := do
  match ← text json with
  | "Physical" => return [.physical]
  | "Magic" => return [.magic]
  | "Both" => return [.physical, .magic]
  | other => throw s!"不認得的普通攻擊 {other}"

def job (json : Json) : Reader Job := do
  let id ← required json "id" text
  within id do
    let growth ← field json "growth"
    let damage ← field json "damage"
    let criticalDamage ← field json "criticalDamage"
    let starting ← optional json "start" fun start => required start "healthPoints" natural
    return {
      id
      name := ← required json "name" text
      tier := ← required json "tier" natural
      parentId := ← optional json "parentId" text
      mainStat := ← required json "mainStat" mainStat
      growth := {
        strength := ← required growth "strength" growthRange
        intelligence := ← required growth "intelligence" growthRange
        agility := ← required growth "agility" growthRange
        spirit := ← required growth "spirit" growthRange
        healthPoints := ← required growth "healthPoints" growthRange }
      startingHealthPoints := starting
      physicalWeights := ← required damage "physicalWeights" statWeights
      magicWeights := ← required damage "magicWeights" statWeights
      stability := ← required damage "stability" integer
      normalAttack := ← required damage "normalAttack" normalAttack
      combatWeights := ← required json "combatWeights" combatWeights
      physicalCriticalDamage := ← required criticalDamage "physical" integer
      magicCriticalDamage := ← required criticalDamage "magic" integer
      bonuses := ← required json "bonuses" (list bonus) }

def element (json : Json) : Reader (Option Element) := do
  match ← natural json with
  | 0 => return none
  | 1 => return some .earth
  | 2 => return some .water
  | 3 => return some .fire
  | 4 => return some .wood
  | 5 => return some .wind
  | 6 => return some .poison
  | other => throw s!"不認得的屬性 {other}"

def monster (json : Json) : Reader Monster := do
  let id ← required json "id" text
  within id do
    let number (key : String) := required json key decimal
    let given (key : String) := optional json key decimal
    let npc := (← optional json "npc" Json.getBool?).getD false
    let missionId ← optional json "missionId" text
    return {
      id
      name := ← required json "name" text
      healthPoints := ← number "healthPoints"
      physicalDamage := ← number "physicalDamage"
      magicDamage := ← number "magicDamage"
      physicalArmor := ← number "physicalArmor"
      magicArmor := ← number "magicArmor"
      strength := ← number "strength"
      intelligence := ← number "intelligence"
      agility := ← number "agility"
      spirit := ← number "spirit"
      element := ← required json "element" element
      ordinary := !npc && missionId.isNone
      common := (← required json "encounterRate" natural) == 0
      experience := ← number "experience"
      money := ← number "money"
      stability := (← optional json "stability" integer).getD defaultMonsterStability
      armorPenetration := (← optional json "armorPenetration" integer).getD 0
      hit := ← given "hit"
      evasion := ← given "evasion"
      physicalCritical := ← given "physicalCritical"
      magicCritical := ← given "magicCritical"
      physicalCriticalResistance := ← given "physicalCriticalResistance"
      magicCriticalResistance := ← given "magicCriticalResistance"
      magicResistance := ← given "magicResistance" }

/-- 遭遇清單的一列；`placeId` 0 是每個地點都會遇到。 -/
structure Row where
  placeId : Nat
  monsterId : String
  minimumLevel : Nat
  maximumLevel : Nat
  minimumStars : Nat

def row (json : Json) : Reader Row := do
  return {
    placeId := ← required json "placeId" natural
    monsterId := ← required json "monsterId" text
    minimumLevel := ← required json "minimumLevel" natural
    maximumLevel := ← required json "maximumLevel" natural
    minimumStars := (← optional json "minimumStars" natural).getD 1 }

/-- 同一隻怪的幾列合成一個，等級取最小到最大。 -/
def encountersOf (monsters : List Monster) (rows : List Row) (placeId : Nat) :
    Reader (List Encounter) := do
  let here := rows.filter fun row =>
    (row.placeId == 0 || row.placeId == placeId) && row.minimumStars ≤ 1
  let ids := (here.map (·.monsterId)).eraseDups
  let all ← ids.mapM fun id => do
    let some monster := monsters.find? (·.id == id) | throw s!"遭遇清單的 {id} 不在怪物裡"
    let own := here.filter (·.monsterId == id)
    let first := (own.map (·.minimumLevel)).min?.getD 1
    let last := (own.map (·.maximumLevel)).max?.getD 1
    return { monster, minimumLevel := first, maximumLevel := last : Encounter }
  return all.filter (·.monster.ordinary)

/-- 裝備加成的鍵；檔案裡有別的鍵時丟錯，免得漏算。 -/
def bonusKeys : List String :=
  ["strength", "intelligence", "agility", "spirit", "physicalAttack", "magicAttack", "physicalArmor",
    "magicArmor", "maxHealthPoints", "armorPenetration", "hit", "evasion", "physicalCritical",
    "magicCritical", "physicalCriticalResistance", "magicCriticalResistance", "magicResistance",
    "statusResistance"]

def equipmentBonus (json : Json) : Reader EquipmentBonus := do
  if let some (key, _) := (← json.getObj?).toList.find? (!bonusKeys.contains ·.1) then
    throw s!"不認得的加成 {key}"
  let bonus (key : String) := return (← optional json key integer).getD 0
  return {
    strength := ← bonus "strength"
    intelligence := ← bonus "intelligence"
    agility := ← bonus "agility"
    spirit := ← bonus "spirit"
    physicalAttack := ← bonus "physicalAttack"
    magicAttack := ← bonus "magicAttack"
    physicalArmor := ← bonus "physicalArmor"
    magicArmor := ← bonus "magicArmor"
    healthPoints := ← bonus "maxHealthPoints"
    armorPenetration := ← bonus "armorPenetration"
    hit := ← bonus "hit"
    evasion := ← bonus "evasion"
    physicalCritical := ← bonus "physicalCritical"
    magicCritical := ← bonus "magicCritical"
    physicalCriticalResistance := ← bonus "physicalCriticalResistance"
    magicCriticalResistance := ← bonus "magicCriticalResistance"
    magicResistance := ← bonus "magicResistance" }

def requirement (json : Json) : Reader BaseStats := do
  let minimum (key : String) := return (← optional json key integer).getD 0
  return { strength := ← minimum "strength", intelligence := ← minimum "intelligence"
           agility := ← minimum "agility", spirit := ← minimum "spirit" }

/-- 不是裝備的道具是 `none`。 -/
def equipmentItem (json : Json) : Reader (Option Equipment) := do
  let id ← required json "id" text
  within id do
    let slot : Option EquipmentSlot := match ← required json "category" text with
      | "Weapon" => some .weapon
      | "Head" => some .head
      | "Body" => some .body
      | "Hand" => some .hand
      | "Foot" => some .foot
      | "Accessory" => some .accessory
      | _ => none
    let some slot := slot | return none
    let price ← required json "price" natural
    return some {
      id
      name := ← required json "name" text
      slot
      bonus := (← optional json "bonus" equipmentBonus).getD 0
      requires := (← optional json "requires" requirement).getD ⟨0, 0, 0, 0⟩
      shopPrice := if ← required json "shopSellable" Json.getBool? then some price else none }

/-- 大區的地點編號與 1 星的經驗倍率。 -/
def area (json : Json) : Reader (List Nat × Rat) := do
  let first :: _ ← required json "stars" (list pure) | throw "大區沒有星數"
  return (← required json "placeIds" (list natural), ← required first "experienceMultiplier" decimal)

def place (areas : List (List Nat × Rat)) (monsters : List Monster) (rows : List Row) (json : Json) : Reader Place := do
  let id ← required json "id" natural
  within s!"地點 {id}" do
    let some (_, experienceMultiplier) := areas.find? (·.1.contains id) | throw "不屬於任何大區"
    let recommended :: _ ← required json "recommended" (list natural) | throw "沒有推薦等級"
    return {
      id
      name := ← required json "name" text
      recommendedLevel := max 1 recommended
      experienceMultiplier
      encounters := ← encountersOf monsters rows id }

def file (directory : System.FilePath) (name : String) : IO Json := do
  let path := directory / name
  match Json.parse (← IO.FS.readFile path) with
  | .ok json => return json
  | .error message => throw <| IO.userError s!"{path}：{message}"

/-- 從內容資料夾讀職業、裝備、怪物與有怪的地點；地點照推薦等級排。 -/
def load (directory : System.FilePath) : IO Content := do
  let jobs ← file directory "jobs.json"
  let monsters ← file directory "monsters.json"
  let encounters ← file directory "encounters.json"
  let items ← file directory "items.json"
  let world ← file directory "world.json"
  let content : Reader Content := do
    let jobs ← required jobs "jobs" (list job)
    let monsters ← required monsters "monsters" (list monster)
    let rows ← required encounters "encounters" (list row)
    let equipment ← required items "items" (list equipmentItem)
    let areas ← required world "areas" (list area)
    let places ← required world "places" (list (place areas monsters rows))
    let withMonsters := places.filter (!·.encounters.isEmpty)
    return { jobs, equipment := equipment.filterMap id, places := withMonsters.mergeSort (·.recommendedLevel ≤ ·.recommendedLevel) }
  IO.ofExcept content

end Content

/-- 往上找到初階職業。 -/
def Content.firstJobOf (content : Content) (job : Job) : Job :=
  let rec climb (current : Job) : Nat → Job
    | 0 => current
    | steps + 1 => match current.parentId.bind fun id => content.jobs.find? (·.id == id) with
      | some parent => climb parent steps
      | none => current
  climb job content.jobs.length

end Balance
