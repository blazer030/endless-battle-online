import Balance.Income
import Balance.Outfit

/-!
# 職業對怪物

參考角色：從 Lv 1 就是這個職業、成長取中間值、升到地點的推薦等級下限；沒有技能、藥水、寵物。
裝備分兩種：裸裝，或照 `Balance.Outfit` 用一路賺到的錢在商店配一套。
怪物取牠在這個地點的中間等級，也不用技能。
-/

namespace Balance

/-- 一場戰鬥最多幾回合；打不完算沒贏。對應 `WogBattle.MaxRounds`。 -/
def maximumRounds : Rat := 40

/-- 一個角色對一隻怪。 -/
structure Matchup where
  /-- 這隻怪是不是常見怪。 -/
  common : Bool
  /-- 打幾下能打倒怪物：怪物 HP÷每下期望傷害，至少 1。最後一下溢出的傷害不算，所以實際會再多一點。 -/
  strikesToKill : Rat
  /-- 平均被打幾下會倒：角色 HP÷怪物每下期望傷害。 -/
  strikesSurvived : Rat

/-- 打倒怪物所需的下數不超過撐得住的下數，也沒超過回合上限。 -/
def Matchup.favorable (matchup : Matchup) : Bool :=
  matchup.strikesToKill ≤ matchup.strikesSurvived && matchup.strikesToKill ≤ maximumRounds

def matchup (job first : Job) (level : Nat) (outfit : List Equipment) (monster : Monster) (monsterLevel : Nat) : Matchup :=
  let bonus := totalBonus outfit
  let character := job.combatant (job.statsAt first level) bonus
  let opponent := monster.combatant monsterLevel
  { common := monster.common
    strikesToKill := max 1
      (monster.healthPointsAt monsterLevel / expectedStrike character opponent job.normalAttack)
    strikesSurvived := (job.healthPointsAt first level + bonus.healthPoints : Int) / expectedMonsterStrike opponent character }

/-- 帶 `money` 到這個地點時，在商店配的一套。 -/
def Content.outfitAt (content : Content) (place : Place) (money : Rat) (job : Job) : List Equipment :=
  job.shopOutfit (job.statsAt (content.firstJobOf job) place.recommendedLevel) money content.equipment

def Content.matchupsAt (content : Content) (place : Place) (job : Job) (outfit : List Equipment) :
    List Matchup :=
  place.encounters.map fun encounter =>
    matchup job (content.firstJobOf job) place.recommendedLevel outfit encounter.monster
      encounter.middleLevel

/-- 常見怪的平均；稀有怪很少遇到又特別強，算進來會把平均拉歪。 -/
def averageOfCommon (value : Matchup → Rat) (matchups : List Matchup) : Rat :=
  let common := matchups.filter (·.common)
  (common.map value).sum / common.length

end Balance
