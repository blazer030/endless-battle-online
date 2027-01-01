import Balance.Content

/-!
# 練到某個地點之前能賺多少錢

照推薦等級一個地點一個地點往上練，只打常見怪，經驗與金錢取平均；只算打贏的錢，不含賣掉落物，也沒扣住宿。
照 `ExperienceCurve.cs` 與 `RewardFormulas.cs`。
-/

namespace Balance

/-- 建角時身上的錢。 -/
def startingMoney : Rat := 2000

/-- 從 `level` 升到下一級要的經驗；Lv 1 固定 1000。 -/
def nextLevelExperience (level : Nat) : Nat :=
  if level ≤ 1 then 1000 else 6 * level * level + 1080 * level

/-- 這個地點打贏一隻常見怪平均拿到的（經驗, 金錢）。 -/
def Place.averageReward (place : Place) : Rat × Rat :=
  let common := place.encounters.filter (·.monster.common)
  let mean (value : Encounter → Int) : Rat := ((common.map value).sum : Int) / common.length
  (mean fun encounter =>
      let level := encounter.middleLevel
      roundAwayFromZero
        (encounter.monster.experience * monsterGrowthPerLevel ^ (level - 1) * place.experienceMultiplier),
    mean fun encounter => scaleToLevel encounter.monster.money encounter.middleLevel)

/-- 從 `first` 級練到 `last` 級在這個地點賺到的錢。 -/
def Place.moneyBetween (place : Place) (first last : Nat) : Rat :=
  let needed := ((List.range (last - first)).map fun step => nextLevelExperience (first + step)).sum
  let (experience, money) := place.averageReward
  if experience ≤ 0 then 0 else needed / experience * money

/-- 每個地點配上剛到這裡時總共賺過的錢；`places` 照推薦等級排。 -/
def moneyOnArrival (places : List Place) : List (Place × Rat) :=
  let rec walk (earned : Rat) : List Place → List (Place × Rat)
    | [] => []
    | [place] => [(place, earned)]
    | place :: next :: rest =>
      (place, earned) ::
        walk (earned + place.moneyBetween place.recommendedLevel next.recommendedLevel) (next :: rest)
  walk startingMoney places

end Balance
