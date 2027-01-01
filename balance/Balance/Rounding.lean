/-!
# 四捨五入

後端用 `double` 計算，這裡用精確的有理數 `Rat`，所以沒有浮點誤差；捨入的規則跟後端相同。
-/

namespace Balance

/-- .5 遠離零進位。對應 `DerivedStats.RoundLikePhp`。 -/
def roundAwayFromZero (value : Rat) : Int :=
  if 0 ≤ value then (value + 1 / 2).floor else -(-value + 1 / 2).floor

/-- .5 進到偶數。對應 C# 的 `Math.Round(value)`。 -/
def roundToEven (value : Rat) : Int :=
  let whole := value.floor
  if value - whole < 1 / 2 then whole
  else if 1 / 2 < value - whole then whole + 1
  else if whole % 2 = 0 then whole else whole + 1

/-- 修到小數 6 位。對應 C# 的 `Math.Round(value, 6)`。 -/
def roundToSixDecimals (value : Rat) : Rat :=
  roundToEven (value * 1000000) / 1000000

/-- 先修到小數 6 位再四捨五入。對應 `CombatFormulas.Round`。 -/
def round (value : Rat) : Int :=
  roundAwayFromZero (roundToSixDecimals value)

end Balance
