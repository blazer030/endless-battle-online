import Balance.Strike

/-!
# 怪物

照 `MonsterLevel.cs` 與 `CombatantState.From`；不含怪物技能。
-/

namespace Balance

/-- 內容裡的怪物，數值是 Lv 1 的樣子；沒填的戰鬥值由四項能力決定。 -/
structure Monster where
  id : String
  name : String
  healthPoints : Rat
  physicalDamage : Rat
  magicDamage : Rat
  physicalArmor : Rat
  magicArmor : Rat
  strength : Rat
  intelligence : Rat
  agility : Rat
  spirit : Rat
  element : Option Element
  /-- NPC 不戰鬥，任務怪只在任務中遇到。 -/
  ordinary : Bool
  /-- 每次遇敵都可能遇到；`false` 是要擲到才會出現的稀有怪。 -/
  common : Bool
  /-- 打倒的經驗與金錢，Lv 1 的值。 -/
  experience : Rat
  money : Rat
  stability : Int
  armorPenetration : Int
  hit : Option Rat
  evasion : Option Rat
  physicalCritical : Option Rat
  magicCritical : Option Rat
  physicalCriticalResistance : Option Rat
  magicCriticalResistance : Option Rat
  magicResistance : Option Rat
deriving Repr

/-- 每高一級是前一級的 1.05 倍。 -/
def monsterGrowthPerLevel : Rat := 1.05

/-- 內容的值放大到 `level` 級，四捨五入。對應 `MonsterLevel.Scale`。 -/
def scaleToLevel (value : Rat) (level : Nat) : Int :=
  roundAwayFromZero (value * monsterGrowthPerLevel ^ (level - 1))

def Monster.healthPointsAt (monster : Monster) (level : Nat) : Int :=
  scaleToLevel monster.healthPoints level

/-- `level` 級的怪物進戰鬥時的數值。 -/
def Monster.combatant (monster : Monster) (level : Nat) : Combatant :=
  let scaled (value : Rat) := scaleToLevel value level
  { physicalDamage := some (damageRange (scaled monster.physicalDamage) monster.stability)
    magicDamage := some (damageRange (scaled monster.magicDamage) monster.stability)
    physicalArmor := scaled monster.physicalArmor
    magicArmor := scaled monster.magicArmor
    armorPenetration := monster.armorPenetration
    hit := scaled (monster.hit.getD monster.agility)
    evasion := scaled (monster.evasion.getD monster.agility)
    physicalCritical := scaled (monster.physicalCritical.getD monster.agility)
    magicCritical := scaled (monster.magicCritical.getD monster.intelligence)
    physicalCriticalResistance := scaled (monster.physicalCriticalResistance.getD monster.strength)
    magicCriticalResistance := scaled (monster.magicCriticalResistance.getD monster.spirit)
    magicResistance := scaled (monster.magicResistance.getD monster.spirit)
    intelligence := scaled monster.intelligence
    element := monster.element }

end Balance
