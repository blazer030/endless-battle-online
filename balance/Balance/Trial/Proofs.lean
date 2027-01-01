import Balance.Trial.Theory
import Balance.Trial.Measured

/-!
# 副本符合平衡規則的證明

- `trial*_balanced`：兩組不同亂數種子打出來的副本量測表都符合七條規則。
- `original_*`：同樣的檢查用在正式內容，七條裡有六條不符合（只有稀有怪那一條符合）。

這裡只是把具體的表代進規則檢查（驗算）；對所有數值都成立的部分在 `Theory.lean`。
證明的是「這張量測表符合規則」；表本身來自模擬，不是證明出來的。
-/

namespace Balance.Trial

theorem trialA_balanced : trialA.balanced := by decide +kernel
theorem trialB_balanced : trialB.balanced := by decide +kernel

theorem original_breaks_kills : ¬ original.kills := by decide +kernel
/-- 稀有怪那一條，正式內容本來就符合。 -/
theorem original_keeps_safety : original.safety := by decide +kernel
theorem original_breaks_sawtooth : ¬ original.sawtooth := by decide +kernel
theorem original_breaks_curves : ¬ original.curves := by decide +kernel
theorem original_breaks_dominance : ¬ original.noDominated := by decide +kernel
theorem original_breaks_time : ¬ original.time := by decide +kernel
theorem original_breaks_growth : ¬ original.growth := by decide +kernel

end Balance.Trial
