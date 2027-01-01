import Balance.CombatFormulas

/-!
# 戰鬥公式的性質

對所有輸入都成立，不只是例子。
-/

namespace Balance

/-! ## 四捨五入不會顛倒大小 -/

theorem floor_mono {a b : Rat} (h : a ≤ b) : a.floor ≤ b.floor :=
  Rat.le_floor_iff.mpr (Rat.le_trans (Rat.floor_le a) h)

theorem roundAwayFromZero_mono {a b : Rat} (h : a ≤ b) :
    roundAwayFromZero a ≤ roundAwayFromZero b := by
  have nonneg {c : Rat} (hc : 0 ≤ c) : 0 ≤ (c + 1 / 2).floor :=
    Rat.le_floor_iff.mpr (by grind)
  unfold roundAwayFromZero
  split <;> split
  · exact floor_mono (by grind)
  · grind
  · have := nonneg (c := -a) (by grind)
    have := nonneg (c := b) (by grind)
    grind
  · have := floor_mono (a := -b + 1 / 2) (b := -a + 1 / 2) (by grind)
    grind

theorem roundToEven_mono {a b : Rat} (h : a ≤ b) : roundToEven a ≤ roundToEven b := by
  have hab := floor_mono h
  unfold roundToEven
  by_cases heq : a.floor = b.floor
  · grind
  · have : a.floor + 1 ≤ b.floor := by grind
    grind

theorem round_mono {a b : Rat} (h : a ≤ b) : round a ≤ round b := by
  apply roundAwayFromZero_mono
  unfold roundToSixDecimals
  have := roundToEven_mono (a := a * 1000000) (b := b * 1000000) (by grind)
  have : (roundToEven (a * 1000000) : Rat) ≤ roundToEven (b * 1000000) := by exact_mod_cast this
  grind

theorem round_intCast (n : Int) : round n = n := by
  have h6 : roundToEven ((n : Rat) * 1000000) = n * 1000000 := by
    have : ((n : Rat) * 1000000) = ((n * 1000000 : Int) : Rat) := by push_cast; rfl
    rw [this]; unfold roundToEven; rw [Rat.floor_intCast]; grind
  have hhalf (m : Int) : ((m : Rat) + 1 / 2).floor = m := by
    have h1 := Rat.le_floor_iff (x := m) (a := (m : Rat) + 1 / 2)
    have h2 := Rat.le_floor_iff (x := m + 1) (a := (m : Rat) + 1 / 2)
    push_cast at h2
    grind
  unfold round roundToSixDecimals
  rw [h6]
  have : (((n * 1000000 : Int) : Rat) / 1000000) = n := by push_cast; grind
  rw [this]; unfold roundAwayFromZero
  have := hhalf n
  have := hhalf (-n)
  push_cast at this
  grind

/-! ## 命中與暴擊 -/

theorem div_mono_left {a b c : Rat} (hc : 0 < c) (h : a ≤ b) : a / c ≤ b / c := by
  rw [Rat.div_def, Rat.div_def]
  exact Rat.mul_le_mul_of_nonneg_right h (Rat.le_of_lt (Rat.inv_pos.mpr hc))

theorem one_le_div {a b : Rat} (hb : 0 < b) (h : b ≤ a) : 1 ≤ a / b := by
  have := div_mono_left hb h
  have : b / b = 1 := by grind
  grind

theorem div_anti_right {a b c : Rat} (ha : 0 ≤ a) (hb : 0 < b) (h : b ≤ c) : a / c ≤ a / b := by
  have hc : 0 < c := by grind
  have h1 : a / c * c = a := by grind
  have h2 : a / b * b = a := by grind
  have h3 : 0 ≤ a / b := by
    rw [Rat.div_def]; exact Rat.mul_nonneg ha (Rat.le_of_lt (Rat.inv_pos.mpr hb))
  have h4 : a / b * b ≤ a / b * c := Rat.mul_le_mul_of_nonneg_left h h3
  have h5 : a / c * c ≤ a / b * c := by grind
  exact Rat.le_of_mul_le_mul_right h5 hc

/-- 命中率一定在 10～100。 -/
theorem hitChance_bounds (hit evasion : Int) (skillPoints : Rat) :
    10 ≤ hitChance hit evasion skillPoints ∧ hitChance hit evasion skillPoints ≤ 100 := by
  unfold hitChance clamp minimumHitChance maximumHitChance; grind

/-- 暴擊率一定在 0～100。 -/
theorem criticalChance_bounds (rating resistance : Int) (skillPoints : Rat) :
    0 ≤ criticalChance rating resistance skillPoints
      ∧ criticalChance rating resistance skillPoints ≤ 100 := by
  unfold criticalChance clamp minimumCriticalChance maximumCriticalChance; grind

/-- 命中值提高，命中率不會下降。 -/
theorem hitChance_mono_hit {hit hit' : Int} (evasion : Int) (skillPoints : Rat) (h : hit ≤ hit') :
    hitChance hit evasion skillPoints ≤ hitChance hit' evasion skillPoints := by
  have h' : (hit : Rat) ≤ hit' := by exact_mod_cast h
  have key : clamp (hitLine hit evasion) 10 100 ≤ clamp (hitLine hit' evasion) 10 100 := by
    unfold hitLine clamp evenHitChance minimumHitChance maximumHitChance hitChancePerRatioAbove
      hitChancePerRatioBelow
    have a1 := fun hc => div_mono_left (a := hit) (b := hit') (c := evasion) hc h'
    have a2 := fun ha hb => div_anti_right (a := evasion) (b := hit) (c := hit') ha hb h'
    have a3 := fun hb hh => one_le_div (a := hit') (b := evasion) hb hh
    have a4 := fun hb hh => one_le_div (a := evasion) (b := hit) hb hh
    grind
  unfold hitChance clamp minimumHitChance maximumHitChance at *; grind

/-- 對手迴避值提高，命中率不會上升。 -/
theorem hitChance_anti_evasion (hit : Int) {evasion evasion' : Int} (skillPoints : Rat)
    (h : evasion ≤ evasion') :
    hitChance hit evasion' skillPoints ≤ hitChance hit evasion skillPoints := by
  have h' : (evasion : Rat) ≤ evasion' := by exact_mod_cast h
  have key : clamp (hitLine hit evasion') 10 100 ≤ clamp (hitLine hit evasion) 10 100 := by
    unfold hitLine clamp evenHitChance minimumHitChance maximumHitChance hitChancePerRatioAbove
      hitChancePerRatioBelow
    have a1 := fun hc => div_mono_left (a := evasion) (b := evasion') (c := hit) hc h'
    have a2 := fun ha hb => div_anti_right (a := hit) (b := evasion) (c := evasion') ha hb h'
    have a3 := fun hb hh => one_le_div (a := hit) (b := evasion) hb hh
    have a4 := fun hb hh => one_le_div (a := evasion') (b := hit) hb hh
    grind
  unfold hitChance clamp minimumHitChance maximumHitChance at *; grind

/-- 暴擊值提高，暴擊率不會下降。 -/
theorem criticalChance_mono_rating {rating rating' : Int} (resistance : Int) (skillPoints : Rat)
    (h : rating ≤ rating') :
    criticalChance rating resistance skillPoints ≤ criticalChance rating' resistance skillPoints := by
  have h' : (rating : Rat) ≤ rating' := by exact_mod_cast h
  have key : clamp (criticalLine rating resistance) 0 100
      ≤ clamp (criticalLine rating' resistance) 0 100 := by
    unfold criticalLine clamp evenCriticalChance minimumCriticalChance maximumCriticalChance
      criticalChancePerRatioAbove criticalChancePerRatioBelow
    have a1 := fun hc => div_mono_left (a := rating) (b := rating') (c := resistance) hc h'
    have a2 := fun ha hb => div_anti_right (a := resistance) (b := rating) (c := rating') ha hb h'
    have a3 := fun hb hh => one_le_div (a := rating') (b := resistance) hb hh
    have a4 := fun hb hh => one_le_div (a := resistance) (b := rating) hb hh
    grind
  unfold criticalChance clamp minimumCriticalChance maximumCriticalChance at *; grind

/-- 對手暴擊抵抗提高，暴擊率不會上升。 -/
theorem criticalChance_anti_resistance (rating : Int) {resistance resistance' : Int}
    (skillPoints : Rat) (h : resistance ≤ resistance') :
    criticalChance rating resistance' skillPoints ≤ criticalChance rating resistance skillPoints := by
  have h' : (resistance : Rat) ≤ resistance' := by exact_mod_cast h
  have key : clamp (criticalLine rating resistance') 0 100
      ≤ clamp (criticalLine rating resistance) 0 100 := by
    unfold criticalLine clamp evenCriticalChance minimumCriticalChance maximumCriticalChance
      criticalChancePerRatioAbove criticalChancePerRatioBelow
    have a1 := fun hc => div_mono_left (a := resistance) (b := resistance') (c := rating) hc h'
    have a2 := fun ha hb => div_anti_right (a := rating) (b := resistance) (c := resistance') ha hb h'
    have a3 := fun hb hh => one_le_div (a := rating) (b := resistance) hb hh
    have a4 := fun hb hh => one_le_div (a := resistance') (b := rating) hb hh
    grind
  unfold criticalChance clamp minimumCriticalChance maximumCriticalChance at *; grind

/-! ## 護甲 -/

/-- 打中的一份至少 1。 -/
theorem one_le_mitigate (damage armor armorPenetration : Int) :
    1 ≤ mitigate damage armor armorPenetration := by
  unfold mitigate; grind

theorem armorShare_bounds {damage : Int} (hd : 0 ≤ damage) (effectiveArmor : Rat) :
    0 ≤ armorShare damage effectiveArmor ∧ armorShare damage effectiveArmor ≤ 0.9 := by
  have hd' : (0 : Rat) ≤ damage := by exact_mod_cast hd
  unfold armorShare maximumArmorReduction armorCoefficient
  split
  · grind
  · have hpos : 0 < effectiveArmor.abs := by grind [Rat.abs]
    have : 0 ≤ effectiveArmor.abs / (effectiveArmor.abs + 1 * damage) := by
      rw [Rat.div_def]
      exact Rat.mul_nonneg (by grind) (Rat.le_of_lt (Rat.inv_pos.mpr (by grind)))
    grind

/-- 穿甲後護甲不是負的，傷害就不會比護甲前高。 -/
theorem mitigate_le_damage {damage armor armorPenetration : Int} (hd : 1 ≤ damage)
    (ha : armorPenetration ≤ armor) : mitigate damage armor armorPenetration ≤ damage := by
  have hd' : (1 : Rat) ≤ damage := by exact_mod_cast hd
  have ha' : (armorPenetration : Rat) ≤ armor := by exact_mod_cast ha
  have hs := armorShare_bounds (damage := damage) (by grind) ((armor : Rat) - armorPenetration)
  have hmul := Rat.mul_nonneg (a := damage) (by grind) hs.1
  have := round_mono (a := damage * (1 - armorShare damage (armor - armorPenetration)))
    (b := damage) (by grind)
  rw [round_intCast] at this
  unfold mitigate; grind

/-- 護甲最多減 90%：護甲前的傷害是 10 的倍數時，至少剩十分之一。 -/
theorem tenth_le_mitigate {tenth armor armorPenetration : Int} (hd : 0 ≤ tenth) :
    tenth ≤ mitigate (10 * tenth) armor armorPenetration := by
  have hd' : (0 : Rat) ≤ tenth := by exact_mod_cast hd
  have hs := armorShare_bounds (damage := 10 * tenth) (by grind) ((armor : Rat) - armorPenetration)
  have h1 := Rat.mul_nonneg (a := tenth) hd' hs.1
  have h2 := Rat.mul_le_mul_of_nonneg_left hs.2 hd'
  have h3 := round_mono (a := tenth) (b := (10 * tenth : Int) *
    (1 - armorShare (10 * tenth) (armor - armorPenetration))) (by push_cast; grind)
  have h4 := round_mono (a := tenth) (b := (10 * tenth : Int) *
    (1 + armorShare (10 * tenth) (armor - armorPenetration))) (by push_cast; grind)
  rw [round_intCast] at h3 h4
  unfold mitigate; grind

end Balance
