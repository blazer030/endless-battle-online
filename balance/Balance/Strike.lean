import Balance.CombatFormulas

/-!
# 一次普通攻擊的期望傷害

照 `RoundResolver.Strike` 的順序，沒有任何技能修正：
物理擲命中（魔法必中）→ 擲暴擊 → 擲傷害 → 乘屬性 → 過護甲 → 魔法擲魔法抵抗。
期望值是把每一種擲骰結果乘上機率加總，是精確值，不是模擬。
-/

namespace Balance

inductive AttackKind where
  | physical | magic
deriving DecidableEq, Repr

/-- 戰鬥中的一方，只列出普通攻擊會用到的數值。 -/
structure Combatant where
  physicalDamage : Option DamageRange
  magicDamage : Option DamageRange
  physicalArmor : Int
  magicArmor : Int
  armorPenetration : Int := 0
  hit : Int
  evasion : Int
  physicalCritical : Int
  magicCritical : Int
  physicalCriticalResistance : Int
  magicCriticalResistance : Int
  magicResistance : Int
  intelligence : Int
  physicalCriticalDamage : Rat := defaultPhysicalCriticalDamage
  magicCriticalDamage : Rat := defaultMagicCriticalDamage
  element : Option Element := none
deriving Repr

/-- 兩種結果照機率（百分比）加權。 -/
def weighted (chance whenTrue whenFalse : Rat) : Rat :=
  chance / 100 * whenTrue + (1 - chance / 100) * whenFalse

/-- 上下限之間每個整數機率相同，取平均。 -/
def DamageRange.average (range : DamageRange) (value : Int → Rat) : Rat :=
  let low := min range.minimum range.maximum
  let count := (max range.minimum range.maximum - low).toNat + 1
  (List.range count).foldl (fun (sum : Rat) (offset : Nat) => sum + value (low + offset)) 0 / count

def Combatant.damageOf (combatant : Combatant) : AttackKind → DamageRange
  | .physical => combatant.physicalDamage.getD ⟨0, 0⟩
  | .magic => combatant.magicDamage.getD ⟨0, 0⟩

/-- 這一份打中的機率。 -/
def hitChanceOf (attacker defender : Combatant) : AttackKind → Rat
  | .physical => hitChance attacker.hit defender.evasion
  | .magic => 100

/-- 這一份打中時暴擊的機率。 -/
def criticalChanceOf (attacker defender : Combatant) : AttackKind → Rat
  | .physical => criticalChance attacker.physicalCritical defender.physicalCriticalResistance
  | .magic => criticalChance attacker.magicCritical defender.magicCriticalResistance

/-- 已經擲出（含暴擊）的傷害，乘屬性、過護甲與魔法抵抗之後的期望值。 -/
def expectedAfterDefense (attacker defender : Combatant) (kind : AttackKind) (rolled : Int) : Rat :=
  let beforeArmor := roundAwayFromZero (rolled * elementMultiplier attacker.element defender.element)
  match kind with
  | .physical => mitigate beforeArmor defender.physicalArmor attacker.armorPenetration
  | .magic =>
    let damage := mitigate beforeArmor defender.magicArmor attacker.armorPenetration
    weighted (magicResistanceChance defender.magicResistance attacker.intelligence)
      (resistMagic damage) damage

/-- 一份的期望傷害，已含沒打中的機率。 -/
def expectedPart (attacker defender : Combatant) (kind : AttackKind) : Rat :=
  let criticalDamage := match kind with
    | .physical => attacker.physicalCriticalDamage
    | .magic => attacker.magicCriticalDamage
  let afterDefense := expectedAfterDefense attacker defender kind
  let critical := criticalChanceOf attacker defender kind
  let landed := (attacker.damageOf kind).average fun rolled =>
    weighted critical (afterDefense (criticalHit rolled criticalDamage)) (afterDefense rolled)
  weighted (hitChanceOf attacker defender kind) landed 0

/-- 角色一次普通攻擊的期望傷害；`kinds` 是職業的普通攻擊打哪幾面。 -/
def expectedStrike (attacker defender : Combatant) (kinds : List AttackKind) : Rat :=
  (kinds.map (expectedPart attacker defender)).sum

/-- 怪物打魔法的機率（物理上限低於魔法上限時）。對應 `RoundResolver.MonsterMagicChance`。 -/
def monsterMagicChance : Rat := 80

/-- 怪物一次普通攻擊的期望傷害：物理上限不低於魔法上限時只打物理，否則 80% 魔法、20% 物理。 -/
def expectedMonsterStrike (monster defender : Combatant) : Rat :=
  let physical := expectedPart monster defender .physical
  if (monster.damageOf .magic).maximum ≤ (monster.damageOf .physical).maximum then physical
  else weighted monsterMagicChance (expectedPart monster defender .magic) physical

end Balance
