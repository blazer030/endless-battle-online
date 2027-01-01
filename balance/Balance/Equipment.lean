import Balance.Strike

/-!
# 裝備

照 `ItemDefinition.cs` 的 `StatBonus` 與 `EquipmentRules.cs`。只算裝備本體，不含精鍊、魔石與武器附帶的技能。
-/

namespace Balance

/-- 裝備加成；沒寫的是 0。 -/
structure EquipmentBonus where
  strength : Int := 0
  intelligence : Int := 0
  agility : Int := 0
  spirit : Int := 0
  /-- 物理攻擊、魔法攻擊：那一份傷害的百分比加成。 -/
  physicalAttack : Int := 0
  magicAttack : Int := 0
  physicalArmor : Int := 0
  magicArmor : Int := 0
  healthPoints : Int := 0
  armorPenetration : Int := 0
  hit : Int := 0
  evasion : Int := 0
  physicalCritical : Int := 0
  magicCritical : Int := 0
  physicalCriticalResistance : Int := 0
  magicCriticalResistance : Int := 0
  magicResistance : Int := 0
deriving DecidableEq, Repr

instance : Add EquipmentBonus where
  add left right := {
    strength := left.strength + right.strength
    intelligence := left.intelligence + right.intelligence
    agility := left.agility + right.agility
    spirit := left.spirit + right.spirit
    physicalAttack := left.physicalAttack + right.physicalAttack
    magicAttack := left.magicAttack + right.magicAttack
    physicalArmor := left.physicalArmor + right.physicalArmor
    magicArmor := left.magicArmor + right.magicArmor
    healthPoints := left.healthPoints + right.healthPoints
    armorPenetration := left.armorPenetration + right.armorPenetration
    hit := left.hit + right.hit
    evasion := left.evasion + right.evasion
    physicalCritical := left.physicalCritical + right.physicalCritical
    magicCritical := left.magicCritical + right.magicCritical
    physicalCriticalResistance := left.physicalCriticalResistance + right.physicalCriticalResistance
    magicCriticalResistance := left.magicCriticalResistance + right.magicCriticalResistance
    magicResistance := left.magicResistance + right.magicResistance }

instance : Zero EquipmentBonus := ⟨{}⟩

/-- 裸點加上裝備給的四項能力。 -/
def EquipmentBonus.addTo (bonus : EquipmentBonus) (stats : BaseStats) : BaseStats where
  strength := stats.strength + bonus.strength
  intelligence := stats.intelligence + bonus.intelligence
  agility := stats.agility + bonus.agility
  spirit := stats.spirit + bonus.spirit

inductive EquipmentSlot where
  | weapon | head | body | hand | foot | accessory
deriving DecidableEq, Repr

structure Equipment where
  id : String
  name : String
  slot : EquipmentSlot
  bonus : EquipmentBonus
  /-- 四項能力各自要多少才能穿。 -/
  requires : BaseStats
  /-- 商店的價格；商店不賣的是 `none`。 -/
  shopPrice : Option Nat
deriving Repr

/-- 能力都達到需求；`stats` 是套完職業補正的值。 -/
def Equipment.wearableWith (item : Equipment) (stats : BaseStats) : Bool :=
  item.requires.strength ≤ stats.strength && item.requires.intelligence ≤ stats.intelligence
    && item.requires.agility ≤ stats.agility && item.requires.spirit ≤ stats.spirit

/-- 身上每件裝備的加成相加。 -/
def totalBonus (outfit : List Equipment) : EquipmentBonus :=
  outfit.foldl (fun total item => total + item.bonus) 0

end Balance
