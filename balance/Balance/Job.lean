import Balance.Equipment

/-!
# 職業與角色能力

照 `DerivedStats.cs`、`JobBonusRules.cs`、`CharacterFactory.cs`；不含技能與熟練度的等級獎勵。
-/

namespace Balance

/-- 職業補正的對象。 -/
inductive BonusTarget where
  | strength | intelligence | agility | spirit
  | hit | evasion | physicalCritical | magicCritical
  | physicalCriticalResistance | magicCriticalResistance | magicResistance | statusResistance
  | physicalArmor | magicArmor
  | physicalCriticalDamage | magicCriticalDamage
  | damageOverTime
deriving DecidableEq, Repr

inductive BonusKind where
  | flat | percent
deriving DecidableEq, Repr

structure JobBonus where
  target : BonusTarget
  kind : BonusKind
  value : Rat
deriving Repr

/-- 每級成長的上下限。 -/
structure GrowthRange where
  minimum : Nat
  maximum : Nat
deriving Repr

structure JobGrowth where
  strength : GrowthRange
  intelligence : GrowthRange
  agility : GrowthRange
  spirit : GrowthRange
  healthPoints : GrowthRange
deriving Repr

/-- 八個戰鬥值與兩種護甲的能力權重。 -/
structure CombatWeights where
  hit : StatWeights
  evasion : StatWeights
  physicalCritical : StatWeights
  magicCritical : StatWeights
  physicalCriticalResistance : StatWeights
  magicCriticalResistance : StatWeights
  magicResistance : StatWeights
  statusResistance : StatWeights
  physicalArmor : StatWeights
  magicArmor : StatWeights
deriving Repr

inductive MainStat where
  | strength | intelligence | agility | spirit
deriving DecidableEq, Repr

structure Job where
  id : String
  name : String
  tier : Nat
  parentId : Option String
  mainStat : MainStat
  growth : JobGrowth
  /-- 建角時的 HP 上限；只有初階職業有。 -/
  startingHealthPoints : Option Nat
  physicalWeights : StatWeights
  magicWeights : StatWeights
  stability : Int
  /-- 普通攻擊打哪幾面。 -/
  normalAttack : List AttackKind
  combatWeights : CombatWeights
  physicalCriticalDamage : Int
  magicCriticalDamage : Int
  bonuses : List JobBonus
deriving Repr

/-! ## 職業補正 -/

/-- 原值＋|原值|×百分比，四捨五入。對應 `JobBonusRules.ApplyPercent`。 -/
def applyPercent (value : Int) (percent : Rat) : Int :=
  roundAwayFromZero (value + (value : Rat).abs * percent / 100)

/-- 固定值先加，再套百分比；護甲以外最低 0。對應 `JobBonusRules.Apply`。 -/
def Job.adjust (job : Job) (target : BonusTarget) (value : Int) : Int :=
  let sumOf (kind : BonusKind) : Rat :=
    ((job.bonuses.filter fun bonus => bonus.target = target ∧ bonus.kind = kind).map (·.value)).sum
  let adjusted := applyPercent (value + (sumOf .flat).floor) (sumOf .percent)
  if target = .physicalArmor ∨ target = .magicArmor then adjusted else max 0 adjusted

def Job.adjustStats (job : Job) (stats : BaseStats) : BaseStats where
  strength := job.adjust .strength stats.strength
  intelligence := job.adjust .intelligence stats.intelligence
  agility := job.adjust .agility stats.agility
  spirit := job.adjust .spirit stats.spirit

/-! ## 角色進戰鬥時的數值 -/

/-- 角色進戰鬥時的數值；`stats` 是裸點，沒給 `equipment` 就是裸裝。
對應 `DerivedStats.From` 與 `CombatBridge`：先把裝備的能力加上去再套職業補正，護甲與戰鬥值也是加完裝備才套。 -/
def Job.combatant (job : Job) (stats : BaseStats) (equipment : EquipmentBonus := 0) : Combatant :=
  let total := job.adjustStats (equipment.addTo stats)
  let value (target : BonusTarget) (weights : StatWeights) (fromEquipment : Int) :=
    job.adjust target (weightedSum total weights + fromEquipment)
  let criticalDamage (target : BonusTarget) (own : Int) : Rat := max 100 (job.adjust target own)
  let weights := job.combatWeights
  { physicalDamage := damagePart total job.physicalWeights equipment.physicalAttack job.stability
    magicDamage := damagePart total job.magicWeights equipment.magicAttack job.stability
    physicalArmor := value .physicalArmor weights.physicalArmor equipment.physicalArmor
    magicArmor := value .magicArmor weights.magicArmor equipment.magicArmor
    armorPenetration := equipment.armorPenetration
    hit := value .hit weights.hit equipment.hit
    evasion := value .evasion weights.evasion equipment.evasion
    physicalCritical := value .physicalCritical weights.physicalCritical equipment.physicalCritical
    magicCritical := value .magicCritical weights.magicCritical equipment.magicCritical
    physicalCriticalResistance := value .physicalCriticalResistance weights.physicalCriticalResistance equipment.physicalCriticalResistance
    magicCriticalResistance := value .magicCriticalResistance weights.magicCriticalResistance equipment.magicCriticalResistance
    magicResistance := value .magicResistance weights.magicResistance equipment.magicResistance
    intelligence := total.intelligence
    physicalCriticalDamage := criticalDamage .physicalCriticalDamage job.physicalCriticalDamage
    magicCriticalDamage := criticalDamage .magicCriticalDamage job.magicCriticalDamage }

/-! ## 參考角色：成長取中間值 -/

/-- 每級成長取中間值，累計到 `level` 級，捨去小數。 -/
def GrowthRange.expected (range : GrowthRange) (level : Nat) : Nat :=
  (level - 1) * (range.minimum + range.maximum) / 2

/-- 建角時四項各 10，主能力再加 5。 -/
def startingStat : Nat := 10
def mainStatBonus : Nat := 5

/-- 從 Lv 1 就是 `job`、一路升到 `level` 級的能力；`first` 是建角時的初階職業，決定主能力。 -/
def Job.statsAt (job first : Job) (level : Nat) : BaseStats :=
  let stat (kind : MainStat) (growth : GrowthRange) : Int :=
    ((startingStat + (if first.mainStat = kind then mainStatBonus else 0) + growth.expected level : Nat) : Int)
  { strength := stat .strength job.growth.strength
    intelligence := stat .intelligence job.growth.intelligence
    agility := stat .agility job.growth.agility
    spirit := stat .spirit job.growth.spirit }

def Job.healthPointsAt (job first : Job) (level : Nat) : Nat :=
  first.startingHealthPoints.getD 0 + job.growth.healthPoints.expected level

/-! ## 規格 `job-bonuses` 的例子 -/

example : applyPercent (-250) 10 = -225 := by decide +kernel
example : applyPercent 205 (-50) = 103 := by decide +kernel

end Balance
