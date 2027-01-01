import Balance.CombatFormulasTheorems
import Balance.Trial.Rules

/-!
# 平衡的符號理論

這裡沒有任何量測數字，全部是對所有數值都成立的命題。

符號：玩家攻擊 `A`、護甲 `D`、HP `H`；怪物攻擊 `a`、護甲 `d`、HP `h`；
`c` 是命中、暴擊、技能倍率合成的常數。
-/

namespace Balance.Trial

/-- 還沒四捨五入的減傷後傷害（護甲為正時）。 -/
def mitigated (damage armor : Rat) : Rat := damage * max (1 / 10) (damage / (damage + armor))

/-- 這就是引擎公式 `mitigate` 四捨五入之前的值（沒有穿甲時），不是另外編的近似。 -/
theorem mitigated_is_engine {damage armor : Int} (hd : 0 < damage) (ha : 0 ≤ armor) :
    mitigate damage armor 0 = max 1 (round (mitigated damage armor)) := by
  have hd' : (0 : Rat) < damage := by exact_mod_cast hd
  have ha' : (0 : Rat) ≤ armor := by exact_mod_cast ha
  have key : (damage : Rat) * (1 - armorShare damage ((armor : Rat) - 0)) = mitigated damage armor := by
    unfold armorShare mitigated maximumArmorReduction armorCoefficient
    by_cases h0 : (armor : Rat) = 0
    · have h1 : (damage : Rat) / (damage + armor) = 1 := by grind
      rw [h1]
      simp only [h0]
      grind
    · have habs : ((armor : Rat) - 0).abs = armor := by
        rw [show (armor : Rat) - 0 = armor by grind]; exact Rat.abs_of_nonneg ha'
      have h1 : (armor : Rat) - 0 ≠ 0 := by grind
      have h2 : (armor : Rat) / (armor + 1 * damage) = 1 - damage / (damage + armor) := by grind
      rw [ite_eq_right h1, habs, h2]
      generalize (damage : Rat) / (damage + armor) = x
      have h3 : 1 - min (0.9 : Rat) (1 - x) = max (1 / 10) x := by grind
      rw [h3]
  have hneg : ¬ ((armor : Rat) - ((0 : Int) : Rat) < 0) := by
    have : ((0 : Int) : Rat) = 0 := rfl
    grind
  unfold mitigate
  simp only [ite_eq_right hneg]
  have : ((0 : Int) : Rat) = 0 := rfl
  rw [this, key]

structure Duel where
  A : Rat
  D : Rat
  H : Rat
  a : Rat
  d : Rat
  h : Rat
  c : Rat

structure Duel.Valid (x : Duel) : Prop where
  A : 0 < x.A
  D : 0 ≤ x.D
  H : 0 < x.H
  a : 0 < x.a
  d : 0 ≤ x.d
  h : 0 < x.h
  c : 0 < x.c

/-- 擊殺下數（連續版，不取整）。 -/
def Duel.rounds (x : Duel) : Rat := x.h / (x.c * mitigated x.A x.d)
/-- 一場失血佔 HP 的比例。 -/
def Duel.loss (x : Duel) : Rat := x.rounds * mitigated x.a x.D / x.H

/-! ## 一、難度是相對的 -/

theorem mitigated_pos {x y : Rat} (hx : 0 < x) : 0 < mitigated x y := by
  unfold mitigated
  have h : (1 / 10 : Rat) ≤ max (1 / 10) (x / (x + y)) := by grind
  exact Rat.mul_pos hx (by generalize max (1 / 10 : Rat) (x / (x + y)) = z at *; grind)

/-- 減傷是一次齊次的：攻擊與護甲同乘 k，結果也乘 k。 -/
theorem mitigated_homogeneous {k : Rat} (hk : 0 < k) (x y : Rat) :
    mitigated (k * x) (k * y) = k * mitigated x y := by
  have h : k * x / (k * x + k * y) = x / (x + y) := by
    by_cases hz : x + y = 0
    · have : k * x + k * y = 0 := by grind
      rw [this, hz]; grind
    · have : k * x + k * y ≠ 0 := by
        intro h0
        have h1 : k * (x + y) = 0 := by grind
        have h2 : k ≠ 0 := by grind
        grind
      grind
  unfold mitigated
  rw [h]
  grind

/-- 傷害變 k 倍，實際打出的至少 k 倍：武器變強一定有感。 -/
theorem mitigated_scales_at_least {damage armor k : Rat} (hd : 0 < damage) (ha : 0 ≤ armor)
    (hk : 1 ≤ k) : k * mitigated damage armor ≤ mitigated (k * damage) armor := by
  have hkd : 0 < k * damage := Rat.mul_pos (by grind) hd
  have hka : armor ≤ k * armor := by
    have := Rat.mul_le_mul_of_nonneg_right hk ha
    grind
  have h1 : k * damage / (k * (damage + armor)) ≤ k * damage / (k * damage + armor) :=
    div_anti_right (by grind) (by grind) (by grind)
  have h2 : k * damage / (k * (damage + armor)) = damage / (damage + armor) := by grind
  have h3 : max (1 / 10) (damage / (damage + armor))
      ≤ max (1 / 10) (k * damage / (k * damage + armor)) := by grind
  have := Rat.mul_le_mul_of_nonneg_left h3 (Rat.le_of_lt hkd)
  unfold mitigated
  grind

/-- 最多 k² 倍：護甲越高越接近這個上限，所以提高怪物護甲就不必讓武器數字暴增。 -/
theorem mitigated_scales_at_most {damage armor k : Rat} (hd : 0 < damage) (ha : 0 ≤ armor)
    (hk : 1 ≤ k) : mitigated (k * damage) armor ≤ k * k * mitigated damage armor := by
  have hkd : 0 < k * damage := Rat.mul_pos (by grind) hd
  have hdk : damage ≤ k * damage := by
    have := Rat.mul_le_mul_of_nonneg_right hk (Rat.le_of_lt hd)
    grind
  have h1 : k * damage / (k * damage + armor) ≤ k * damage / (damage + armor) :=
    div_anti_right (by grind) (by grind) (by grind)
  have h2 : k * damage / (damage + armor) = k * (damage / (damage + armor)) := by grind
  have hk0 : 0 ≤ k := by grind
  have h3 : k * (damage / (damage + armor)) ≤ k * max (1 / 10) (damage / (damage + armor)) :=
    Rat.mul_le_mul_of_nonneg_left (by generalize damage / (damage + armor) = x; grind) hk0
  have h4 : k * (1 / 10) ≤ k * max (1 / 10) (damage / (damage + armor)) :=
    Rat.mul_le_mul_of_nonneg_left (by generalize damage / (damage + armor) = x; grind) hk0
  have h5 : max (1 / 10) (k * damage / (k * damage + armor))
      ≤ k * max (1 / 10) (damage / (damage + armor)) := by
    have h6 : 1 / 10 ≤ k * max (1 / 10) (damage / (damage + armor)) :=
      Rat.le_trans (by grind) h4
    have h7 := Rat.le_trans (h2 ▸ h1) h3
    generalize k * max (1 / 10) (damage / (damage + armor)) = m at h6 h7 ⊢
    generalize k * damage / (k * damage + armor) = y at h7 ⊢
    grind
  have := Rat.mul_le_mul_of_nonneg_left h5 (Rat.le_of_lt hkd)
  unfold mitigated
  grind

/-- 護甲到傷害的 9 倍就撞到 90% 減傷上限，再加也沒有用；所以副本後期的生存多靠 HP。 -/
theorem mitigated_saturates {damage armor : Rat} (hd : 0 < damage) (ha : 9 * damage ≤ armor) :
    mitigated damage armor = damage / 10 := by
  have h1 : damage / (damage + armor) ≤ damage / (10 * damage) :=
    div_anti_right (by grind) (by grind) (by grind)
  have h2 : damage / (10 * damage) = 1 / 10 := by grind
  have h3 : max (1 / 10) (damage / (damage + armor)) = 1 / 10 := by
    rw [h2] at h1
    generalize damage / (damage + armor) = x at h1 ⊢
    grind
  unfold mitigated
  rw [h3]
  grind

/-- 「我的攻擊、牠的護甲與 HP」同乘 `p`，「牠的攻擊、我的護甲與 HP」同乘 `q`。 -/
def Duel.scale (x : Duel) (p q : Rat) : Duel :=
  { A := p * x.A, d := p * x.d, h := p * x.h, a := q * x.a, D := q * x.D, H := q * x.H, c := x.c }

theorem Duel.rounds_scale (x : Duel) (hx : x.Valid) {p : Rat} (hp : 0 < p) (q : Rat) :
    (x.scale p q).rounds = x.rounds := by
  have hm := mitigated_pos (y := x.d) hx.A
  have hc := hx.c
  simp only [Duel.rounds, Duel.scale, mitigated_homogeneous hp]
  generalize mitigated x.A x.d = m at *
  grind

/-- 難度只看比值：兩邊各自放大多少都不影響下數與失血。 -/
theorem Duel.loss_scale (x : Duel) (hx : x.Valid) {p q : Rat} (hp : 0 < p) (hq : 0 < q) :
    (x.scale p q).loss = x.loss := by
  have hH := hx.H
  simp only [Duel.loss, x.rounds_scale hx hp q]
  simp only [Duel.scale, mitigated_homogeneous hq]
  generalize mitigated x.a x.D = m at *
  grind

/-! ## 二、一個地點之內的成長

離開時攻擊變 `α` 倍、護甲 `δ` 倍、HP `η` 倍，怪物不變。
`r = d / A`、`R = D / a` 是剛到時的護甲比。以下在減傷沒撞到 90% 上限時（護甲不超過傷害 9 倍）。
-/

/-- 沒撞上限時減傷就是 x²/(x+y)。 -/
theorem mitigated_eq {x y : Rat} (hx : 0 < x) (hy : 0 ≤ y) (hcap : y ≤ 9 * x) :
    mitigated x y = x * x / (x + y) := by
  have h : 1 / 10 ≤ x / (x + y) := by
    have := div_anti_right (a := x) (b := x + y) (c := 10 * x) (by grind) (by grind) (by grind)
    have : x / (10 * x) = 1 / 10 := by grind
    grind
  unfold mitigated
  have : max (1 / 10) (x / (x + y)) = x / (x + y) := by
    generalize x / (x + y) = z at *
    grind
  rw [this]
  grind

/-- 攻擊變 `α` 倍時，實際傷害變幾倍。 -/
def attackGain (α r : Rat) : Rat := α * α * (1 + r) / (α + r)
/-- 護甲變 `δ` 倍時，挨打變成幾分之一。 -/
def armorGain (δ R : Rat) : Rat := (1 + δ * R) / (1 + R)

theorem mitigated_attack {A α r : Rat} (hA : 0 < A) (hα : 1 ≤ α) (hr : 0 ≤ r) (hcap : r ≤ 9) :
    mitigated (α * A) (r * A) = attackGain α r * mitigated A (r * A) := by
  have h1 : 0 ≤ r * A := Rat.mul_nonneg hr (by grind)
  have h2 : r * A ≤ 9 * A := Rat.mul_le_mul_of_nonneg_right hcap (by grind)
  have h3 : A ≤ α * A := by
    have := Rat.mul_le_mul_of_nonneg_right hα (Rat.le_of_lt hA); grind
  rw [mitigated_eq hA h1 h2, mitigated_eq (by grind) h1 (by grind)]
  have h4 : 0 < A + r * A := by grind
  have h5 : 0 < α * A + r * A := by grind
  unfold attackGain
  grind

theorem mitigated_armor {a δ R : Rat} (ha : 0 < a) (hδ : 1 ≤ δ) (hR : 0 ≤ R)
    (hcap : δ * R ≤ 9) :
    mitigated a (R * a) = armorGain δ R * mitigated a (δ * R * a) := by
  have h0 : R ≤ δ * R := by have := Rat.mul_le_mul_of_nonneg_right hδ hR; grind
  have h1 : 0 ≤ R * a := Rat.mul_nonneg hR (by grind)
  have h2 : δ * R * a ≤ 9 * a := Rat.mul_le_mul_of_nonneg_right hcap (by grind)
  have h3 : R * a ≤ δ * R * a := Rat.mul_le_mul_of_nonneg_right h0 (by grind)
  rw [mitigated_eq ha h1 (by grind), mitigated_eq ha (by grind) h2]
  have h4 : 0 < a + R * a := by grind
  have h5 : 0 < a + δ * R * a := by grind
  unfold armorGain
  grind

/-! ## 三、規則等於參數的一塊區域

`K` 剛到的下數、`L` 剛到的失血、`s` 擊殺速度成長、`P` 總戰力成長；離開時是 `K / s`、`L / P`。
-/

/-- 規則一、三、七在一個地點的內容（失血的上下限 `l`、`u` 依是不是新區域而定）。 -/
structure PlaceRules (l u K L s P : Rat) : Prop where
  arriveLow : 5 ≤ K
  arriveHigh : K ≤ 6
  leaveLow : 3 ≤ K / s
  leaveHigh : K / s ≤ 4
  lossLow : l ≤ L
  lossHigh : L ≤ u
  sawtooth : L / P ≤ 3 / 5 * L
  speed : s ≤ 7 / 5
  power : P ≤ 9 / 5

theorem le_div_iff {a b c : Rat} (hc : 0 < c) : a ≤ b / c ↔ a * c ≤ b := by
  have h : b / c * c = b := by grind
  constructor <;> intro h1
  · have := Rat.mul_le_mul_of_nonneg_right h1 (Rat.le_of_lt hc); grind
  · refine Rat.le_of_mul_le_mul_right ?_ hc; grind

theorem div_le_iff {a b c : Rat} (hc : 0 < c) : b / c ≤ a ↔ b ≤ a * c := by
  have h : b / c * c = b := by grind
  constructor <;> intro h1
  · have := Rat.mul_le_mul_of_nonneg_right h1 (Rat.le_of_lt hc); grind
  · refine Rat.le_of_mul_le_mul_right ?_ hc; grind

/-- 八個不等式化簡後的可行區：沒有除法，直接看得出每個參數能取多少。 -/
theorem placeRules_iff {l u K L s P : Rat} (hl : 0 < l) (hs : 0 < s) (hP : 0 < P) :
    PlaceRules l u K L s P ↔
      (5 ≤ K ∧ K ≤ 4 * s ∧ 3 * s ≤ K ∧ s ≤ 7 / 5) ∧ (5 / 3 ≤ P ∧ P ≤ 9 / 5) ∧ (l ≤ L ∧ L ≤ u) := by
  constructor
  · intro ⟨h1, h2, h3, h4, h5, h6, h7, h8, h9⟩
    rw [le_div_iff hs] at h3
    rw [div_le_iff hs] at h4
    rw [div_le_iff hP] at h7
    have hL : 0 < L := by grind
    refine ⟨⟨h1, h4, h3, h8⟩, ⟨?_, h9⟩, h5, h6⟩
    refine Rat.le_of_mul_le_mul_right (c := L) ?_ hL
    grind
  · intro ⟨⟨h1, h2, h3, h4⟩, ⟨h5, h6⟩, h7, h8⟩
    have hL : 0 < L := by grind
    refine ⟨h1, by grind, (le_div_iff hs).2 h3, (div_le_iff hs).2 h2, h7, h8, ?_, h4, h6⟩
    rw [div_le_iff hP]
    have := Rat.mul_le_mul_of_nonneg_right h5 (Rat.le_of_lt hL)
    grind

/-- 推論：規則寫「剛到 5～6 下」，但配上成長上限，超過 5.6 下就不可能全部成立。 -/
theorem arrive_at_most {l u K L s P : Rat} (hl : 0 < l) (hs : 0 < s) (hP : 0 < P)
    (h : PlaceRules l u K L s P) : K ≤ 28 / 5 ∧ 5 / 4 ≤ s := by
  have := (placeRules_iff hl hs hP).1 h
  grind

/-- 每項都留 `m` 倍餘裕時，`m³ ≤ 28/25`：下數的餘裕最多約 3.85%，再怎麼調數值都不會更多。 -/
theorem kill_margin_bound {K s m : Rat} (hm : 0 < m)
    (h1 : 5 * m ≤ K) (h2 : s * m ≤ 7 / 5) (h3 : K * m ≤ 4 * s) : m * m * m ≤ 28 / 25 := by
  have a := Rat.mul_le_mul_of_nonneg_right h1 (Rat.mul_nonneg (Rat.le_of_lt hm) (Rat.le_of_lt hm))
  have b := Rat.mul_le_mul_of_nonneg_right h3 (Rat.le_of_lt hm)
  grind

/-- 總戰力的窗口同理：`m² ≤ 27/25`，餘裕最多約 3.9%。 -/
theorem power_margin_bound {P m : Rat} (hm : 0 < m)
    (h1 : 5 / 3 * m ≤ P) (h2 : P * m ≤ 9 / 5) : m * m ≤ 27 / 25 := by
  have a := Rat.mul_le_mul_of_nonneg_right h1 (Rat.le_of_lt hm)
  grind

/-- 這個上限取得到：剛到 5.19 下、速度 1.348、總戰力 1.732 時，每項都有 3.8% 以上的餘裕。 -/
theorem best_design : let m : Rat := 1038 / 1000
    5 * m ≤ 519 / 100 ∧ (1348 / 1000) * m ≤ 7 / 5 ∧ (519 / 100) * m ≤ 4 * (1348 / 1000)
      ∧ 5 / 3 * m ≤ 1732 / 1000 ∧ (1732 / 1000) * m ≤ 9 / 5 := by decide +kernel

/-! ## 四、一個地點成立，所有地點就成立

玩家每過一個地點攻擊變 `α` 倍、護甲與 HP 變 `δ` 倍。怪物只要照同樣的倍數長（HP、護甲 `α`，攻擊 `δ`），
第 n 個地點就是第 0 個地點的 `scale (αⁿ) (δⁿ)`，難度完全相同。
-/

/-- 離開時的玩家打同一隻怪。 -/
def Duel.grow (x : Duel) (α δ : Rat) : Duel :=
  { x with A := α * x.A, D := δ * x.D, H := δ * x.H }

theorem Duel.Valid.grow {x : Duel} (hx : x.Valid) {α δ : Rat} (hα : 0 < α) (hδ : 0 < δ) :
    (x.grow α δ).Valid :=
  ⟨Rat.mul_pos hα hx.A, Rat.mul_nonneg (Rat.le_of_lt hδ) hx.D, Rat.mul_pos hδ hx.H, hx.a, hx.d, hx.h, hx.c⟩

/-- 第 n 個地點剛到時的對戰。 -/
def world (x : Duel) (α δ : Rat) (n : Nat) : Duel := x.scale (α ^ n) (δ ^ n)

theorem grow_scale (x : Duel) (α δ p q : Rat) :
    (x.scale p q).grow α δ = (x.grow α δ).scale p q := by
  simp only [Duel.grow, Duel.scale, Duel.mk.injEq]
  grind

/-- 一場對戰與它五級之後的樣子符合規則。 -/
def Fair (l u α δ : Rat) (x : Duel) : Prop :=
  PlaceRules l u x.rounds x.loss (x.rounds / (x.grow α δ).rounds) (x.loss / (x.grow α δ).loss)

/-- 難度是相對的：第一個地點公平，照比例長下去的每一個地點都公平，不論有幾個地點。 -/
theorem fair_forever {l u α δ : Rat} (hα : 0 < α) (hδ : 0 < δ) {x : Duel} (hx : x.Valid)
    (h : Fair l u α δ x) (n : Nat) : Fair l u α δ (world x α δ n) := by
  have hp : 0 < α ^ n := Rat.pow_pos hα
  have hq : 0 < δ ^ n := Rat.pow_pos hδ
  have hg := hx.grow hα hδ
  unfold Fair world at *
  rw [grow_scale, x.rounds_scale hx hp, x.loss_scale hx hp hq,
    (x.grow α δ).rounds_scale hg hp, (x.grow α δ).loss_scale hg hp hq]
  exact h

/-- 地點之間接得起來：離開第 n 個地點的玩家，就是剛到第 n+1 個地點的玩家。 -/
theorem world_joins (x : Duel) (α δ : Rat) (n : Nat) :
    ((world x α δ n).grow α δ).A = (world x α δ (n + 1)).A
      ∧ ((world x α δ n).grow α δ).D = (world x α δ (n + 1)).D
      ∧ ((world x α δ n).grow α δ).H = (world x α δ (n + 1)).H := by
  simp only [world, Duel.scale, Duel.grow, Rat.pow_succ]
  grind

/-! ## 五、成長的精確式，與怪物跳幅 -/

/-- 擊殺速度的成長只由 `α` 與護甲比 `r` 決定，跟技能倍率、怪物 HP 都無關。 -/
theorem speed_growth {x : Duel} (hx : x.Valid) {α δ r : Rat} (hα : 1 ≤ α) (hr : 0 ≤ r) (hcap : r ≤ 9)
    (hd : x.d = r * x.A) : x.rounds / (x.grow α δ).rounds = attackGain α r := by
  have hm := mitigated_pos (y := r * x.A) hx.A
  have hg : 0 < attackGain α r := by
    have h1 : 0 < α * α * (1 + r) := Rat.mul_pos (Rat.mul_pos (by grind) (by grind)) (by grind)
    have h2 := (le_div_iff (a := 0) (b := α * α * (1 + r)) (c := α + r) (by grind))
    unfold attackGain
    have h3 : α * α * (1 + r) / (α + r) * (α + r) = α * α * (1 + r) := by grind
    have h4 : 0 ≤ α * α * (1 + r) / (α + r) := h2.2 (by grind)
    have h5 : α * α * (1 + r) / (α + r) ≠ 0 := by
      intro h0; rw [h0] at h3; grind
    generalize α * α * (1 + r) / (α + r) = v at *
    grind
  have hh := hx.h
  have hc := hx.c
  simp only [Duel.rounds, Duel.grow, hd, mitigated_attack hx.A hα hr hcap]
  generalize mitigated x.A (r * x.A) = m at *
  generalize attackGain α r = g at *
  have h1 : 0 < x.c * m := Rat.mul_pos hc hm
  have h2 : 0 < x.c * (g * m) := Rat.mul_pos hc (Rat.mul_pos hg hm)
  grind

/-- 速度成長夾在 `α` 與 `α²` 之間。 -/
theorem attackGain_bounds {α r : Rat} (hα : 1 ≤ α) (hr : 0 ≤ r) :
    α ≤ attackGain α r ∧ attackGain α r ≤ α * α := by
  have h0 : 0 < α + r := by grind
  have h1 : 0 ≤ (α - 1) * r := Rat.mul_nonneg (by grind) hr
  have h2 : 0 ≤ α * ((α - 1) * r) := Rat.mul_nonneg (by grind) h1
  have h3 : 0 ≤ α * α * (α - 1) := Rat.mul_nonneg (Rat.mul_nonneg (by grind) (by grind)) (by grind)
  unfold attackGain
  exact ⟨(le_div_iff h0).2 (by grind), (div_le_iff h0).2 (by grind)⟩

/-- 怪物 HP 與護甲的跳幅不用另外檢查：速度上限 1.4 倍，自動保證相鄰地點不超過 1.4 倍（規則是 1.5）。 -/
theorem monster_jump_free {α r : Rat} (hα : 1 ≤ α) (hr : 0 ≤ r) (h : attackGain α r ≤ 7 / 5) :
    α ≤ 7 / 5 := by
  have := attackGain_bounds hα hr
  grind

/-- 總戰力成長＝速度成長 × 護甲成長 × HP 成長，三個因子各自獨立。 -/
theorem power_growth {x : Duel} (hx : x.Valid) {α δ r R : Rat} (hα : 1 ≤ α) (hδ : 1 ≤ δ)
    (hr : 0 ≤ r) (hcap : r ≤ 9) (hd : x.d = r * x.A) (hR : 0 ≤ R) (hcap' : δ * R ≤ 9)
    (hD : x.D = R * x.a) :
    x.loss / (x.grow α δ).loss = attackGain α r * armorGain δ R * δ := by
  have hs := speed_growth hx (δ := δ) hα hr hcap hd
  have hg := hx.grow (α := α) (δ := δ) (by grind) (by grind)
  have hpos : ∀ y : Duel, y.Valid → 0 < y.rounds := fun y hy => by
    have h1 : 0 < y.c * mitigated y.A y.d := Rat.mul_pos hy.c (mitigated_pos hy.A)
    have h2 : y.rounds * (y.c * mitigated y.A y.d) = y.h := by unfold Duel.rounds; grind
    have h3 : 0 ≤ y.rounds := (le_div_iff h1).2 (by have := hy.h; grind)
    have h4 : y.rounds ≠ 0 := by intro h0; rw [h0] at h2; have := hy.h; grind
    grind
  have h1 := hpos x hx
  have h2 := hpos _ hg
  have h3 : mitigated x.a x.D = armorGain δ R * mitigated x.a (δ * x.D) := by
    have := mitigated_armor (δ := δ) hx.a hδ hR hcap'
    rw [hD, this, Rat.mul_assoc]
  have h4 := mitigated_pos (y := δ * x.D) hx.a
  have hH := hx.H
  have h5 : 0 < δ * x.H := Rat.mul_pos (by grind) hH
  have e : (x.grow α δ).loss = (x.grow α δ).rounds * mitigated x.a (δ * x.D) / (δ * x.H) := rfl
  rw [e, Duel.loss, h3, ← hs]
  generalize (x.grow α δ).rounds = k' at *
  generalize x.rounds = k at *
  generalize mitigated x.a (δ * x.D) = m at *
  generalize armorGain δ R = g at *
  have : 0 < k' * m := Rat.mul_pos h2 h4
  grind

/-- 進入新區域時失血要多 `ρ` 倍，怪物攻擊要乘的 `κ` 不會超過 `ρ`；
所以只要 `δ * ρ ≤ 3/2`，攻擊跳幅的規則也自動成立。 -/
theorem new_area_jump {κ R ρ δ : Rat} (hκ : 1 ≤ κ) (hR : 0 ≤ R) (hδ : 0 ≤ δ)
    (h : attackGain κ R = ρ) (hj : δ * ρ ≤ 3 / 2) : δ * κ ≤ 3 / 2 := by
  have h1 := (attackGain_bounds hκ hR).1
  have h2 := Rat.mul_le_mul_of_nonneg_left (h ▸ h1) hδ
  grind

/-! ## 六、職業：同樣強、不同樣子

戰力是輸出 `o` × 生存 `v`。 -/

/-- 被全面壓過，戰力一定比較低；所以戰力相等的職業，不論偏向差多少，永遠不會互相全面壓過。 -/
theorem dominated_is_weaker {o v o' v' : Rat} (ho : 0 < o) (hv' : 0 < v')
    (h1 : o < o') (h2 : v < v') : o * v < o' * v' := by
  have a := Rat.mul_lt_mul_of_pos_left h2 ho
  have b := Rat.mul_lt_mul_of_pos_right h1 hv'
  grind

/-- 戰力不相等時的條件：偏向（輸出÷生存）的差距，要不小於戰力的差距。
`e` 是戰力倍數、`f` 是偏向倍數：`o'v' = e·ov`，`o'/v' = f·o/v`。 -/
theorem identity_protects {o v o' v' e f : Rat} (ho : 0 < o) (hv : 0 < v) (hv' : 0 < v')
    (hpower : o' * v' = e * (o * v)) (hlean : o' * v = f * (o * v')) (hef : e ≤ f) :
    ¬ (o < o' ∧ v < v') := by
  intro ⟨_, h2⟩
  have hov := Rat.mul_pos ho hv
  have hov' := Rat.mul_pos ho hv'
  have a : o' * v' * v = e * (o * v) * v := by rw [hpower]
  have b : o' * v * v' = f * (o * v') * v' := by rw [hlean]
  have c : e * (o * v * v) = f * (o * v' * v') := by grind
  have vv : v * v < v' * v' := by
    have := Rat.mul_lt_mul_of_pos_left h2 hv
    have := Rat.mul_lt_mul_of_pos_right h2 hv'
    grind
  have p : 0 < o * v * v := Rat.mul_pos hov hv
  have q : o * v * v < o * v' * v' := by
    have := Rat.mul_lt_mul_of_pos_left vv ho
    grind
  have pq : 0 < o * v' * v' := Rat.mul_pos hov' hv'
  have r := Rat.mul_le_mul_of_nonneg_right hef (Rat.le_of_lt pq)
  by_cases he : 0 < e
  · have := Rat.mul_lt_mul_of_pos_left q he; grind
  · have hk : 0 < o' * v' := by
      have : 0 < o' := by grind
      exact Rat.mul_pos this hv'
    have : e * (o * v) ≤ 0 := by
      have := Rat.mul_le_mul_of_nonneg_right (Rat.not_lt.1 he) (Rat.le_of_lt hov); grind
    grind

/-! ## 七、買得起：價格訂在兩次收入中間

`I n` 是第 n 個地點花得起的錢，嚴格遞增；第 n 階的價格訂成平方等於 `I (n-1) * I n`（幾何平均）。 -/

/-- 剛好在這個地點買得到，上一個地點買不到：進度不會因為幾塊錢而錯開。 -/
theorem price_between {before now price : Rat} (hb : 0 < before) (h : before < now) (hp : 0 < price)
    (hprice : price * price = before * now) : before < price ∧ price < now := by
  constructor
  · refine Rat.not_le.1 fun hle => ?_
    have a := Rat.mul_le_mul_of_nonneg_right hle (Rat.le_of_lt hp)
    have b := Rat.mul_le_mul_of_nonneg_left hle (Rat.le_of_lt hb)
    have c := Rat.mul_lt_mul_of_pos_left h hb
    grind
  · refine Rat.not_le.1 fun hle => ?_
    have a := Rat.mul_le_mul_of_nonneg_right hle (Rat.le_of_lt hp)
    have b := Rat.mul_le_mul_of_nonneg_left hle (by grind : (0 : Rat) ≤ now)
    have c := Rat.mul_lt_mul_of_pos_right h (by grind : (0 : Rat) < now)
    grind

/-! ## 反函數：想要的成長倒推參數

`trial/tuning/solve.py` 就是照這幾條算數值；模型沒有的部分（暴擊、技能、中位數）由量測的殘差代回同一組公式。 -/

/-- 要速度成長 `s`，攻擊成長 `α` 是這個二次方程的正根。 -/
theorem attack_for_speed {α r s : Rat} (hα : 1 ≤ α) (hr : 0 ≤ r) :
    attackGain α r = s ↔ (1 + r) * α * α - s * α - s * r = 0 := by
  have h : α + r ≠ 0 := by grind
  unfold attackGain
  constructor <;> intro e
  · have : α * α * (1 + r) / (α + r) * (α + r) = α * α * (1 + r) := by grind
    rw [e] at this
    grind
  · grind

/-- 武器已經不能再少時改用怪物護甲比 `r` 調速度，而且只有一個解。
分母為正就是 `s < α²`；`s ≥ α` 才有非負解，所以技能一級讓攻擊長超過 1.4 倍時，調什麼護甲都救不了。 -/
theorem guard_for_speed {α r s : Rat} (hα : 1 ≤ α) (hr : 0 ≤ r) (hs : s < α * α) :
    attackGain α r = s ↔ r = α * (s - α) / (α * α - s) := by
  rw [attack_for_speed hα hr]
  have h : α * α - s ≠ 0 := by grind
  constructor <;> intro e
  · have : r * (α * α - s) = α * (s - α) := by grind
    grind
  · have : r * (α * α - s) = α * (s - α) := by rw [e]; grind
    grind

/-- 要讓挨打再少 `f` 倍，護甲成長直接換成這個值。 -/
theorem armor_for_survival {δ δ' R f : Rat} (hR : 0 < R) :
    armorGain δ' R = f * armorGain δ R ↔ δ' = (f * (1 + δ * R) - 1) / R := by
  have h : 1 + R ≠ 0 := by grind
  have h' : R ≠ 0 := by grind
  unfold armorGain
  constructor <;> intro e
  · have a : (1 + δ' * R) / (1 + R) * (1 + R) = 1 + δ' * R := by grind
    have b : f * ((1 + δ * R) / (1 + R)) * (1 + R) = f * (1 + δ * R) := by grind
    rw [e] at a
    grind
  · have a : δ' * R = f * (1 + δ * R) - 1 := by rw [e]; grind
    grind

/-! ## 購買順序穩定

角色照順序看每件東西：買得起就買、買不起就跳過。錢包差一點點時，結果會不會整串翻掉？ -/

/-- 照順序買，回傳每件買了沒。 -/
def purchases (wallet : Rat) : List Rat → List Bool
  | [] => []
  | price :: rest =>
      if price ≤ wallet then true :: purchases (wallet - price) rest
      else false :: purchases wallet rest

/-- 每一次決定都離臨界點超過 `ε`：買得起的買完還剩 `ε`，買不起的差超過 `ε`。 -/
def Clear (ε wallet : Rat) : List Rat → Prop
  | [] => True
  | price :: rest =>
      (price + ε ≤ wallet ∧ Clear ε (wallet - price) rest)
        ∨ (wallet + ε < price ∧ Clear ε wallet rest)

/-- 價格離臨界點夠遠，錢包上下差 `ε` 以內，買到的東西完全一樣。 -/
theorem purchases_stable {ε : Rat} (hε : 0 ≤ ε) : ∀ (prices : List Rat) {wallet wallet' : Rat},
    Clear ε wallet prices → wallet ≤ wallet' + ε → wallet' ≤ wallet + ε →
      purchases wallet prices = purchases wallet' prices
  | [], _, _, _, _, _ => rfl
  | price :: rest, w, w', h, h1, h2 => by
      rcases h with ⟨h3, h4⟩ | ⟨h3, h4⟩
      · have a : price ≤ w := by grind
        have b : price ≤ w' := by grind
        simp only [purchases, a, b, ite_true]
        rw [purchases_stable hε rest h4 (wallet' := w' - price) (by grind) (by grind)]
      · have a : ¬ price ≤ w := by grind
        have b : ¬ price ≤ w' := by grind
        simp only [purchases, a, b, ite_false]
        rw [purchases_stable hε rest h4 h1 h2]

/-! ## 練功時間（規則六） -/

/-- 第 n 個地點花的時間：等比級數。 -/
def hours (first ρ : Rat) (n : Nat) : Rat := first * ρ ^ n

/-- 公比在 1 到 1.15 之間，任意多個地點都符合「比上一個多花 0～15%」。 -/
theorem hours_grow {first ρ : Rat} (hf : 0 < first) (h1 : 1 ≤ ρ) (h2 : ρ ≤ 23 / 20) (n : Nat) :
    hours first ρ n ≤ hours first ρ (n + 1) ∧ hours first ρ (n + 1) ≤ 23 / 20 * hours first ρ n := by
  have hp : 0 < first * ρ ^ n := Rat.mul_pos hf (Rat.pow_pos (by grind))
  have a := Rat.mul_le_mul_of_nonneg_left h1 (Rat.le_of_lt hp)
  have b := Rat.mul_le_mul_of_nonneg_left h2 (Rat.le_of_lt hp)
  unfold hours
  rw [Rat.pow_succ]
  grind

/-! ## 八、總定理：參數落在可行區，整個遊戲就公平 -/

/-- 設計參數：玩家每個地點的成長 `α`、`δ`，兩邊的護甲比 `r`、`R`，剛到的下數 `K` 與失血 `L`。 -/
structure Design where
  α : Rat
  δ : Rat
  r : Rat
  R : Rat
  K : Rat
  L : Rat

/-- 可行區：只有參數的不等式，沒有地點、職業或等級。 -/
structure Design.Feasible (l u : Rat) (g : Design) : Prop where
  α : 1 ≤ g.α
  δ : 1 ≤ g.δ
  r : 0 ≤ g.r ∧ g.r ≤ 9
  R : 0 ≤ g.R ∧ g.δ * g.R ≤ 9
  arrive : 5 ≤ g.K ∧ g.K ≤ 4 * attackGain g.α g.r ∧ 3 * attackGain g.α g.r ≤ g.K
  speed : attackGain g.α g.r ≤ 7 / 5
  power : 5 / 3 ≤ attackGain g.α g.r * armorGain g.δ g.R * g.δ
    ∧ attackGain g.α g.r * armorGain g.δ g.R * g.δ ≤ 9 / 5
  loss : l ≤ g.L ∧ g.L ≤ u

/-- 只要第一個地點照設計參數做，之後每個地點照比例長，規則一、三、七在每個地點都成立。 -/
theorem design_is_fair {l u : Rat} (hl : 0 < l) {g : Design} (hg : g.Feasible l u)
    {x : Duel} (hx : x.Valid) (hd : x.d = g.r * x.A) (hD : x.D = g.R * x.a)
    (hK : x.rounds = g.K) (hL : x.loss = g.L) (n : Nat) : Fair l u g.α g.δ (world x g.α g.δ n) := by
  obtain ⟨hα, hδ, ⟨hr, hr9⟩, ⟨hR, hR9⟩, ⟨k1, k2, k3⟩, hs, ⟨p1, p2⟩, hloss⟩ := hg
  refine fair_forever (by grind) (by grind) hx ?_ n
  have es := speed_growth hx (δ := g.δ) hα hr hr9 hd
  have ep := power_growth hx hα hδ hr hr9 hd hR hR9 hD
  have hs0 := (attackGain_bounds hα hr).1
  unfold Fair
  rw [es, ep, hK, hL]
  exact (placeRules_iff hl (by grind) (by grind)).2 ⟨⟨k1, k2, k3, hs⟩, ⟨p1, p2⟩, hloss⟩

/-- 怪物護甲＝玩家攻擊、玩家護甲＝怪物攻擊的 3 倍時的一組設計，每一項都在可行區中央。 -/
def centered : Design := ⟨1224 / 1000, 1152 / 1000, 1, 3, 519 / 100, 275 / 1000⟩

theorem centered_feasible : centered.Feasible (1 / 4) (3 / 10) := by
  constructor <;> simp only [centered, attackGain, armorGain] <;> decide +kernel

/-- 所以可行區不是空的，而且撐得起任意多個地點。 -/
theorem balanced_world_exists : ∃ (g : Design) (x : Duel), x.Valid ∧
    ∀ n, Fair (1 / 4) (3 / 10) g.α g.δ (world x g.α g.δ n) := by
  let x : Duel := ⟨1, 3, 519 / 110, 1, 1, 519 / 200, 1⟩
  have hx : x.Valid := by constructor <;> decide +kernel
  exact ⟨centered, x, hx, fun n => design_is_fair (by decide +kernel) centered_feasible hx
    (by decide +kernel) (by decide +kernel) (by decide +kernel) (by decide +kernel) n⟩

/-! ## 補血讓失血更敏感

失血＝挨打 `x` − 補血 `y`。 -/

/-- 要失血變成 `ρ` 倍，挨打該乘的倍數（`y` 不變）。 -/
theorem hits_for_loss {x y ρ κ : Rat} (hx : 0 < x) :
    κ * x - y = ρ * (x - y) ↔ κ = ρ + (1 - ρ) * (y / x) := by
  have h : x ≠ 0 := by grind
  constructor <;> intro e
  · have a : κ * x = ρ * x + (1 - ρ) * y := by grind
    grind
  · rw [e]; grind

/-- 有補血時，怪物攻擊乘 `κ`，失血增加得比 `κ` 倍還多；補得越多越敏感。
直接把失血的目標倍數拿去乘怪物攻擊會修過頭，在目標兩邊來回跳。 -/
theorem healing_amplifies {x y κ : Rat} (hy : 0 < y) (hκ : 1 < κ) :
    κ * (x - y) < κ * x - y := by
  have := Rat.mul_lt_mul_of_pos_right hκ hy
  grind

/-! ## 九、模型與真引擎之間

真引擎還有命中、暴擊、技能、補血與中位數，模型沒有。這裡說清楚差多少仍然安全。 -/

/-- 量到的值離設計值不超過 `m` 倍。 -/
def Near (m goal value : Rat) : Prop := goal ≤ m * value ∧ value ≤ m * goal

/-- 容許誤差：下數、速度成長、離開的下數、總戰力成長都離設計點 3.8% 以內，失血 9% 以內，
規則一、三、七就必然成立——不管誤差從哪裡來。 -/
theorem tolerant {K L s P : Rat} (hs : 0 < s) (hP : 0 < P)
    (h1 : Near (1038 / 1000) (519 / 100) K) (h2 : Near (1038 / 1000) (1348 / 1000) s)
    (h3 : Near (1038 / 1000) (3850 / 1000) (K / s)) (h4 : Near (1038 / 1000) (1732 / 1000) P)
    (h5 : Near (109 / 100) (275 / 1000) L) : PlaceRules (1 / 4) (3 / 10) K L s P := by
  unfold Near at *
  refine (placeRules_iff (by grind) hs hP).2 ⟨⟨by grind, ?_, ?_, by grind⟩, by grind, by grind⟩
  · exact (div_le_iff hs).1 (by grind)
  · exact (le_div_iff hs).1 (by grind)

/-- 符號版的規則就是量測表的規則：表上的地點合格，若且唯若換成下數、失血、成長後滿足 `PlaceRules`。
表裡存的是千分之一的整數，`median` 是中位數的兩倍，所以除以 2000。 -/
theorem table_agrees (p : Place) (hold : p.opensArea = false)
    (h1 : 0 < p.median (·.leaveRounds)) (h2 : 0 < p.median (·.leaveLoss))
    (h3 : 0 < p.median (·.arriveRounds)) (h4 : 0 < p.median (·.arriveLoss)) :
    (p.killsInRange ∧ p.hardThenEasy ∧ p.growthIsCapped) ↔
      PlaceRules (1 / 4) (3 / 10) ((p.median (·.arriveRounds) : Rat) / 2000)
        ((p.median (·.arriveLoss) : Rat) / 2000)
        ((p.median (·.arriveRounds) : Rat) / p.median (·.leaveRounds))
        ((p.median (·.arriveLoss) : Rat) / p.median (·.leaveLoss)) := by
  unfold Place.killsInRange Place.hardThenEasy Place.growthIsCapped
  simp only [hold]
  generalize p.median (·.arriveRounds) = a at *
  generalize p.median (·.leaveRounds) = b at *
  generalize p.median (·.arriveLoss) = c at *
  generalize p.median (·.leaveLoss) = d at *
  have hb : (0 : Rat) < b := by exact_mod_cast h1
  have hd : (0 : Rat) < d := by exact_mod_cast h2
  have ha : (0 : Rat) < a := by exact_mod_cast h3
  have hc : (0 : Rat) < c := by exact_mod_cast h4
  have hs : (0 : Rat) < a / b := by
    have := (le_div_iff (a := 0) (b := (a : Rat)) hb).2 (by grind)
    have h : (a : Rat) / b * b = a := by grind
    have : (a : Rat) / b ≠ 0 := by intro h0; rw [h0] at h; grind
    grind
  have hP : (0 : Rat) < c / d := by
    have := (le_div_iff (a := 0) (b := (c : Rat)) hd).2 (by grind)
    have h : (c : Rat) / d * d = c := by grind
    have : (c : Rat) / d ≠ 0 := by intro h0; rw [h0] at h; grind
    grind
  rw [placeRules_iff (by grind) hs hP]
  -- 兩邊都化成沒有除法的整數不等式
  have hab : (a : Rat) / b * b = a := by grind
  have hcd : (c : Rat) / d * d = c := by grind
  have e1 : (5 : Rat) ≤ a / 2000 ↔ 10000 ≤ a := by
    rw [show 10000 ≤ a ↔ ((10000 : Nat) : Rat) ≤ (a : Rat) from Rat.natCast_le_natCast.symm]
    constructor <;> intro h <;> grind
  have e2 : (a : Rat) / 2000 ≤ 4 * (a / b) ↔ b ≤ 8000 := by
    rw [show b ≤ 8000 ↔ (b : Rat) ≤ ((8000 : Nat) : Rat) from Rat.natCast_le_natCast.symm]
    constructor <;> intro h
    · refine Rat.le_of_mul_le_mul_left ?_ ha
      have := Rat.mul_le_mul_of_nonneg_right h (Rat.le_of_lt hb)
      grind
    · refine Rat.le_of_mul_le_mul_right ?_ hb
      have := Rat.mul_le_mul_of_nonneg_left h (Rat.le_of_lt ha)
      grind
  have e3 : 3 * ((a : Rat) / b) ≤ a / 2000 ↔ 6000 ≤ b := by
    rw [show 6000 ≤ b ↔ ((6000 : Nat) : Rat) ≤ (b : Rat) from Rat.natCast_le_natCast.symm]
    constructor <;> intro h
    · refine Rat.le_of_mul_le_mul_left ?_ ha
      have := Rat.mul_le_mul_of_nonneg_right h (Rat.le_of_lt hb)
      grind
    · refine Rat.le_of_mul_le_mul_right ?_ hb
      have := Rat.mul_le_mul_of_nonneg_left h (Rat.le_of_lt ha)
      grind
  have e4 : (a : Rat) / b ≤ 7 / 5 ↔ 5 * a ≤ 7 * b := by
    rw [div_le_iff hb, show 5 * a ≤ 7 * b ↔ ((5 * a : Nat) : Rat) ≤ ((7 * b : Nat) : Rat) from
      Rat.natCast_le_natCast.symm, Rat.natCast_mul, Rat.natCast_mul]
    constructor <;> intro h <;> grind
  have e5 : (5 : Rat) / 3 ≤ c / d ↔ 5 * d ≤ 3 * c := by
    rw [le_div_iff hd, show 5 * d ≤ 3 * c ↔ ((5 * d : Nat) : Rat) ≤ ((3 * c : Nat) : Rat) from
      Rat.natCast_le_natCast.symm, Rat.natCast_mul, Rat.natCast_mul]
    constructor <;> intro h <;> grind
  have e6 : (c : Rat) / d ≤ 9 / 5 ↔ 5 * c ≤ 9 * d := by
    rw [div_le_iff hd, show 5 * c ≤ 9 * d ↔ ((5 * c : Nat) : Rat) ≤ ((9 * d : Nat) : Rat) from
      Rat.natCast_le_natCast.symm, Rat.natCast_mul, Rat.natCast_mul]
    constructor <;> intro h <;> grind
  have e7 : (1 : Rat) / 4 ≤ c / 2000 ↔ 500 ≤ c := by
    rw [show 500 ≤ c ↔ ((500 : Nat) : Rat) ≤ (c : Rat) from Rat.natCast_le_natCast.symm]
    constructor <;> intro h <;> grind
  have e8 : (c : Rat) / 2000 ≤ 3 / 10 ↔ c ≤ 600 := by
    rw [show c ≤ 600 ↔ (c : Rat) ≤ ((600 : Nat) : Rat) from Rat.natCast_le_natCast.symm]
    constructor <;> intro h <;> grind
  rw [e1, e2, e3, e4, e5, e6, e7, e8]
  constructor <;> intro h <;> simp only [Bool.false_eq_true, ite_false] at * <;> omega

end Balance.Trial
