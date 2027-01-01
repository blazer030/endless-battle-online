import Balance.Rounding

/-!
# 戰鬥公式

照 `backend/EndlessBattle.Domain/Battle/CombatFormulas.cs` 寫成，名稱相同；屬性剋制照 `ElementTable.cs`。
機率都是百分比（0～100）。
-/

namespace Balance

/-! ## 常數 -/

def defaultPhysicalCriticalDamage : Int := 150
def defaultMagicCriticalDamage : Int := 130
def minimumCriticalDamage : Rat := 100
def defaultMonsterStability : Int := 70
def armorCoefficient : Rat := 1
def maximumArmorReduction : Rat := 0.9
def evenHitChance : Rat := 70
def hitChancePerRatioAbove : Rat := 30
def hitChancePerRatioBelow : Rat := 20
def minimumHitChance : Rat := 10
def maximumHitChance : Rat := 100
def evenCriticalChance : Rat := 20
def criticalChancePerRatioAbove : Rat := 40
def criticalChancePerRatioBelow : Rat := 10
def minimumCriticalChance : Rat := 0
def maximumCriticalChance : Rat := 100
def minimumInitiativeChance : Rat := 5
def maximumInitiativeChance : Rat := 95
def baseEscapeChance : Rat := 10
def escapeRatioScale : Rat := 80
def maximumEscapeChance : Rat := 90
def statusResistanceScale : Rat := 60
def magicResistanceScale : Rat := 40
def resistedMagicDamage : Rat := 0.5
def elementAdvantage : Rat := 1.2
def elementDisadvantage : Rat := 0.8

/-- 限制在上下限之間。 -/
def clamp (value low high : Rat) : Rat := max low (min value high)

/-! ## 能力與傷害 -/

structure BaseStats where
  strength : Int
  intelligence : Int
  agility : Int
  spirit : Int
deriving DecidableEq, Repr

/-- 四項能力各自的權重；沒寫的能力是 0。 -/
structure StatWeights where
  strength : Rat := 0
  intelligence : Rat := 0
  agility : Rat := 0
  spirit : Rat := 0
deriving DecidableEq, Repr

def StatWeights.total (weights : StatWeights) : Rat :=
  weights.strength + weights.intelligence + weights.agility + weights.spirit

/-- 四項能力各乘權重的和，還沒四捨五入。 -/
def StatWeights.of (weights : StatWeights) (stats : BaseStats) : Rat :=
  stats.strength * weights.strength + stats.intelligence * weights.intelligence
    + stats.agility * weights.agility + stats.spirit * weights.spirit

/-- 戰鬥值與基本護甲：能力乘權重的和，四捨五入一次。對應 `DerivedStats.WeightedSumOf`。 -/
def weightedSum (stats : BaseStats) (weights : StatWeights) : Int := round (weights.of stats)

/-- 一份傷害的上下限，擲骰時含兩端。 -/
structure DamageRange where
  minimum : Int
  maximum : Int
deriving DecidableEq, Repr

/-- 下限＝上限×穩定度。 -/
def damageRange (maximum stability : Int) : DamageRange :=
  { minimum := round (maximum * stability / 100), maximum }

/-- 角色一份傷害的上下限；權重全是 0 時沒有那種傷害。 -/
def damagePart (stats : BaseStats) (weights : StatWeights) (equipmentAttack stability : Int) :
    Option DamageRange :=
  if weights.total ≤ 0 then none
  else some (damageRange (round (weights.of stats * (1 + equipmentAttack / 100))) stability)

/-- 擲出的傷害乘暴擊傷害（百分比，最低 100）。 -/
def criticalHit (rolled : Int) (criticalDamage : Rat) : Int :=
  round (rolled * max minimumCriticalDamage criticalDamage / 100)

/-! ## 護甲 -/

/-- 護甲為正是減傷、為負是增傷，比例＝|護甲|÷（|護甲|＋係數×傷害），上限 90%。 -/
def armorShare (damage : Int) (effectiveArmor : Rat) : Rat :=
  if effectiveArmor = 0 then 0
  else min maximumArmorReduction
    (effectiveArmor.abs / (effectiveArmor.abs + armorCoefficient * damage))

/-- 過護甲之後的傷害。穿甲直接減掉護甲值，可以減到負的；至少 1。 -/
def mitigate (damage armor armorPenetration : Int) : Int :=
  let effectiveArmor : Rat := armor - armorPenetration
  let share := armorShare damage effectiveArmor
  max 1 (round (damage * (if effectiveArmor < 0 then 1 + share else 1 - share)))

/-! ## 命中與暴擊 -/

/-- 命中率在限制之前的兩段直線。 -/
def hitLine (hit evasion : Rat) : Rat :=
  if hit ≤ 0 ∧ evasion ≤ 0 then evenHitChance
  else if hit ≤ 0 then minimumHitChance
  else if evasion ≤ 0 then maximumHitChance
  else if evasion ≤ hit then evenHitChance + hitChancePerRatioAbove * (hit / evasion - 1)
  else evenHitChance - hitChancePerRatioBelow * (evasion / hit - 1)

/-- 命中率；只用在物理那一份，魔法必中。 -/
def hitChance (hit evasion : Int) (skillPoints : Rat := 0) : Rat :=
  clamp (clamp (hitLine hit evasion) minimumHitChance maximumHitChance + skillPoints)
    minimumHitChance maximumHitChance

/-- 暴擊率在限制之前的兩段直線。 -/
def criticalLine (rating resistance : Rat) : Rat :=
  if rating ≤ 0 then minimumCriticalChance
  else if resistance ≤ 0 then maximumCriticalChance
  else if resistance ≤ rating then
    evenCriticalChance + criticalChancePerRatioAbove * (rating / resistance - 1)
  else evenCriticalChance - criticalChancePerRatioBelow * (resistance / rating - 1)

/-- 暴擊率。 -/
def criticalChance (rating resistance : Int) (skillPoints : Rat := 0) : Rat :=
  clamp (clamp (criticalLine rating resistance) minimumCriticalChance maximumCriticalChance
    + skillPoints) minimumCriticalChance maximumCriticalChance

/-! ## 先攻、逃跑與抵抗 -/

/-- 自己÷（自己＋對手）；雙方都是 0 時當成雙方都是 1。 -/
def ratio (own opponent : Int) : Rat :=
  if own = 0 ∧ opponent = 0 then 1 / 2 else own / (own + opponent)

/-- 玩家先攻率。 -/
def initiativeChance (playerAgility monsterAgility : Int) : Rat :=
  clamp (ratio (playerAgility ^ 2) (monsterAgility ^ 2) * 100)
    minimumInitiativeChance maximumInitiativeChance

/-- 逃跑率。 -/
def escapeChance (playerAgility monsterAgility : Int) (skillPoints : Rat := 0) : Rat :=
  min maximumEscapeChance
    (baseEscapeChance + ratio playerAgility monsterAgility * escapeRatioScale + skillPoints)

/-- 異常狀態抵抗率。 -/
def statusResistance (rating opponentSpirit : Int) : Rat :=
  ratio rating opponentSpirit * statusResistanceScale

/-- 暈眩、封技的機率乘（1−抵抗率）。 -/
def resist (chance resistance : Rat) : Rat := chance * (1 - resistance / 100)

/-- 持續傷害的施加機率。 -/
def damageOverTimeChance (resistance : Rat) : Rat := resist 100 resistance

/-- 魔法抵抗觸發率。 -/
def magicResistanceChance (rating attackerIntelligence : Int) : Rat :=
  ratio rating attackerIntelligence * magicResistanceScale

/-- 魔法抵抗觸發時，減傷之後的傷害再乘 50%，至少 1。 -/
def resistMagic (damage : Int) : Int := max 1 (round (damage * resistedMagicDamage))

/-! ## 屬性 -/

inductive Element where
  | earth | water | fire | wood | wind | poison
deriving DecidableEq, Repr

/-- 地 → 水 → 火 → 木 → 風 → 毒 → 地：前者剋後者。 -/
def Element.beats : Element → Element
  | earth => water
  | water => fire
  | fire => wood
  | wood => wind
  | wind => poison
  | poison => earth

/-- 屬性倍率；`none` 是無屬性。 -/
def elementMultiplier : Option Element → Option Element → Rat
  | some attacker, some defender =>
    if attacker.beats = defender then elementAdvantage
    else if defender.beats = attacker then elementDisadvantage
    else 1
  | _, _ => 1

end Balance
