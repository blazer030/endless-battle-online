/-!
# 七條平衡規則

量測表的數字由 `trial/Simulator`（後端真正的戰鬥引擎）打出來，這裡只規定「什麼樣的表算合格」。
全部用自然數算：下數與失血是千分之一，每回合輸出與失血比例是十萬分之一，時間是秒。
門檻與 `trial/tuning/rules.py` 相同。
-/

namespace Balance.Trial

/-- 一個職業在一個地點對普通怪的平均結果。 -/
structure Fight where
  arriveRounds : Nat
  leaveRounds : Nat
  arriveLoss : Nat
  leaveLoss : Nat
  /-- 在這裡升五級要幾秒。 -/
  seconds : Nat

structure Place where
  level : Nat
  /-- 新區域的第一個地點（遊戲的第一個地點不算）。 -/
  opensArea : Bool
  /-- 這個等級該在的階級的每個職業。 -/
  fights : List Fight
  /-- 每個職業對稀有怪的失血。 -/
  rareLoss : List Nat
  /-- 當地普通怪在實際遇到的等級下的 HP、傷害、護甲（幾何平均，十分之一）。 -/
  health : Nat
  damage : Nat
  armor : Nat

inductive Peak where
  | early | middle | late | steady | free
deriving DecidableEq

structure Job where
  name : String
  /-- 特色職業，整條平均可以放寬到 ±25%。 -/
  featured : Bool
  peak : Peak
  /-- 輸出（1）或生存（-1）的偏向，0 是不限。 -/
  lean : Int
  /-- 每回合打掉怪物血量的比例：21 個地點依序，各有剛到、離開兩格。 -/
  dealt : List Nat
  /-- 每回合自己失血的比例，排法相同。 -/
  taken : List Nat

structure Measurement where
  places : List Place
  tiers : List (List Job)

/-! ## 中位數 -/

def insertSorted (x : Nat) : List Nat → List Nat
  | [] => [x]
  | y :: ys => if x ≤ y then x :: y :: ys else y :: insertSorted x ys

def sorted : List Nat → List Nat
  | [] => []
  | x :: xs => insertSorted x (sorted xs)

/-- 中位數的兩倍，免得偶數個時要除以 2。 -/
def medianTwice (values : List Nat) : Nat :=
  let s := sorted values
  s.getD ((s.length - 1) / 2) 0 + s.getD (s.length / 2) 0

def Place.median (p : Place) (field : Fight → Nat) : Nat := medianTwice (p.fights.map field)

/-! ## 規則一～三、六：每個地點 -/

/-- 規則一：剛到 5～6 下，離開 3～4 下。 -/
def Place.killsInRange (p : Place) : Prop :=
  2 * 5000 ≤ p.median (·.arriveRounds) ∧ p.median (·.arriveRounds) ≤ 2 * 6000
    ∧ 2 * 3000 ≤ p.median (·.leaveRounds) ∧ p.median (·.leaveRounds) ≤ 2 * 4000

/-- 規則二：稀有怪一場最多扣一半血。 -/
def Place.rareIsSurvivable (p : Place) : Prop := medianTwice p.rareLoss ≤ 2 * 500

/-- 規則三：剛到時扣 25～30%（新區域 35～40%），離開時不到剛到的六成。 -/
def Place.hardThenEasy (p : Place) : Prop :=
  let arrive := p.median (·.arriveLoss)
  (if p.opensArea then 2 * 350 ≤ arrive ∧ arrive ≤ 2 * 400 else 2 * 250 ≤ arrive ∧ arrive ≤ 2 * 300)
    ∧ 10 * p.median (·.leaveLoss) ≤ 6 * arrive

/-- 規則六：每個地點比上一個多花 0～15% 的時間。 -/
def timeGrows : List Place → Prop
  | p :: q :: rest =>
      (p.median (·.seconds) ≤ q.median (·.seconds)
        ∧ 100 * q.median (·.seconds) ≤ 115 * p.median (·.seconds)) ∧ timeGrows (q :: rest)
  | _ => True

/-- 規則七：在同一個地點，擊殺速度最多成長 1.4 倍、總戰力（失血的倒數）最多 1.8 倍。 -/
def Place.growthIsCapped (p : Place) : Prop :=
  100 * p.median (·.arriveRounds) ≤ 140 * p.median (·.leaveRounds)
    ∧ 100 * p.median (·.arriveLoss) ≤ 180 * p.median (·.leaveLoss)

/-- 規則七：到下一個地點，怪物的 HP、傷害、護甲最多 1.5 倍。 -/
def monstersGrow : List Place → Prop
  | p :: q :: rest =>
      (2 * q.health ≤ 3 * p.health ∧ 2 * q.damage ≤ 3 * p.damage ∧ 2 * q.armor ≤ 3 * p.armor)
        ∧ monstersGrow (q :: rest)
  | _ => True

/-! ## 規則四、五：職業

戰力＝輸出÷失血，跟同階幾何平均比。幾何平均要開根號，所以兩邊同乘方，全部變成整數比大小。
-/

def product (values : List Nat) : Nat := values.foldl (· * ·) 1

/-- 前期 Lv 1～31、中期 Lv 36～66、後期 Lv 71～101，各 7 個地點、14 格。 -/
def segment (i : Nat) (values : List Nat) : List Nat := (values.drop (14 * i)).take 14

def whole (values : List Nat) : List Nat := values

/-- 相對戰力的（格數×職業數）次方，寫成分子與分母。 -/
def power (tier : List Job) (cut : List Nat → List Nat) (j : Job) : Nat × Nat :=
  (product (cut j.dealt) ^ tier.length * product (tier.map fun k => product (cut k.taken)),
    product (cut j.taken) ^ tier.length * product (tier.map fun k => product (cut k.dealt)))

/-- 相對戰力在 1÷(limit%) 與 limit% 之間；`cells` 是格數。 -/
def within (tier : List Job) (cut : List Nat → List Nat) (cells limit : Nat) (j : Job) : Prop :=
  let (up, down) := power tier cut j
  let n := cells * tier.length
  up * 100 ^ n ≤ down * limit ^ n ∧ down * 100 ^ n ≤ up * limit ^ n

/-- `a` 的戰力不低於 `b`（格數相同時）。 -/
def atLeast (a b : Nat × Nat) : Prop := b.1 * a.2 ≤ a.1 * b.2

instance (a b : Nat × Nat) : Decidable (atLeast a b) := inferInstanceAs (Decidable (_ ≤ _))

def Job.segmentPower (tier : List Job) (j : Job) (i : Nat) : Nat × Nat := power tier (segment i) j

/-- 該強的那一段真的最強；穩定型每一段離自己的平均不到 25%。 -/
def keepsShape (tier : List Job) (j : Job) : Prop :=
  match j.peak with
  | .early => ∀ i ∈ [1, 2], atLeast (j.segmentPower tier 0) (j.segmentPower tier i)
  | .middle => ∀ i ∈ [0, 2], atLeast (j.segmentPower tier 1) (j.segmentPower tier i)
  | .late => ∀ i ∈ [0, 1], atLeast (j.segmentPower tier 2) (j.segmentPower tier i)
  | .steady => ∀ i ∈ [0, 1, 2],
      let (up, down) := power tier whole j
      let (u, d) := j.segmentPower tier i
      let n := 42 * tier.length
      u ^ 3 * down * 100 ^ n ≤ d ^ 3 * up * 125 ^ n ∧ d ^ 3 * up * 100 ^ n ≤ u ^ 3 * down * 125 ^ n
  | .free => True

/-- 輸出、生存的偏向沒有反轉。 -/
def keepsLean (tier : List Job) (j : Job) : Prop :=
  let own := (product j.dealt * product j.taken) ^ tier.length
  let mean := product (tier.map fun k => product k.dealt * product k.taken)
  (j.lean = 1 → mean < own) ∧ (j.lean = -1 → own < mean)

/-- 規則四：職業戰力曲線。 -/
def Job.curveIsFair (tier : List Job) (j : Job) : Prop :=
  within tier whole 42 (if j.featured then 125 else 115) j
    ∧ (∀ i ∈ [0, 1, 2], within tier (segment i) 14 140 j)
    ∧ (∃ i ∈ [0, 1, 2], (j.segmentPower tier i).2 ≤ (j.segmentPower tier i).1)
    ∧ (∃ i ∈ [0, 1, 2], ∃ k ∈ tier, ¬ atLeast (j.segmentPower tier i) (k.segmentPower tier i))
    ∧ keepsShape tier j ∧ keepsLean tier j

/-- `k` 的輸出與生存都贏過 `j`。 -/
def dominates (k j : Job) : Prop :=
  product j.dealt < product k.dealt ∧ product k.taken < product j.taken

/-- 規則五：沒有職業被同階的另一個職業全面壓過。 -/
def noneDominated (tier : List Job) : Prop := ∀ j ∈ tier, ∀ k ∈ tier, ¬ dominates k j

/-! ## 合起來 -/

def Measurement.kills (m : Measurement) : Prop := ∀ p ∈ m.places, p.killsInRange
def Measurement.safety (m : Measurement) : Prop := ∀ p ∈ m.places, p.rareIsSurvivable
def Measurement.sawtooth (m : Measurement) : Prop := ∀ p ∈ m.places, p.hardThenEasy
def Measurement.curves (m : Measurement) : Prop := ∀ tier ∈ m.tiers, ∀ j ∈ tier, j.curveIsFair tier
def Measurement.noDominated (m : Measurement) : Prop := ∀ tier ∈ m.tiers, noneDominated tier
def Measurement.time (m : Measurement) : Prop := timeGrows m.places
def Measurement.growth (m : Measurement) : Prop :=
  (∀ p ∈ m.places, p.growthIsCapped) ∧ monstersGrow m.places

/-- 表是完整的：21 個地點，初階 4 個、二階 10 個職業，每個職業 42 格。 -/
def Measurement.complete (m : Measurement) : Prop :=
  m.places.map (·.level) = (List.range 21).map (5 * · + 1)
    ∧ m.tiers.map List.length = [4, 10]
    ∧ (∀ p ∈ m.places, p.fights.length = (if p.level ≤ 46 then 4 else 10))
    ∧ ∀ tier ∈ m.tiers, ∀ j ∈ tier, j.dealt.length = 42 ∧ j.taken.length = 42

/-- 七條規則都成立。 -/
def Measurement.balanced (m : Measurement) : Prop :=
  m.complete ∧ m.kills ∧ m.safety ∧ m.sawtooth ∧ m.curves ∧ m.noDominated ∧ m.time
    ∧ m.growth

/-! ## 每一條都能用計算判定 -/

instance (p : Place) : Decidable p.killsInRange := by unfold Place.killsInRange; infer_instance
instance (p : Place) : Decidable p.rareIsSurvivable := by unfold Place.rareIsSurvivable; infer_instance
instance (p : Place) : Decidable p.hardThenEasy := by unfold Place.hardThenEasy; infer_instance
instance (p : Place) : Decidable p.growthIsCapped := by unfold Place.growthIsCapped; infer_instance
instance decideMonstersGrow : (places : List Place) → Decidable (monstersGrow places)
  | [] => .isTrue trivial
  | [_] => .isTrue trivial
  | _ :: q :: rest =>
      have := decideMonstersGrow (q :: rest)
      inferInstanceAs (Decidable ((_ ≤ _ ∧ _ ≤ _ ∧ _ ≤ _) ∧ monstersGrow (q :: rest)))
instance decideTimeGrows : (places : List Place) → Decidable (timeGrows places)
  | [] => .isTrue trivial
  | [_] => .isTrue trivial
  | _ :: q :: rest =>
      have := decideTimeGrows (q :: rest)
      inferInstanceAs (Decidable ((_ ≤ _ ∧ _ ≤ _) ∧ timeGrows (q :: rest)))
instance (tier cut cells limit j) : Decidable (within tier cut cells limit j) := by
  unfold within; infer_instance
instance (tier j) : Decidable (keepsShape tier j) := by
  unfold keepsShape; cases j.peak <;> infer_instance
instance (tier j) : Decidable (keepsLean tier j) := by unfold keepsLean; infer_instance
instance (tier : List Job) (j : Job) : Decidable (j.curveIsFair tier) := by
  unfold Job.curveIsFair; infer_instance
instance (k j) : Decidable (dominates k j) := by unfold dominates; infer_instance
instance (tier) : Decidable (noneDominated tier) := by unfold noneDominated; infer_instance
instance (m : Measurement) : Decidable m.kills := by unfold Measurement.kills; infer_instance
instance (m : Measurement) : Decidable m.safety := by unfold Measurement.safety; infer_instance
instance (m : Measurement) : Decidable m.sawtooth := by unfold Measurement.sawtooth; infer_instance
instance (m : Measurement) : Decidable m.curves := by unfold Measurement.curves; infer_instance
instance (m : Measurement) : Decidable m.noDominated := by unfold Measurement.noDominated; infer_instance
instance (m : Measurement) : Decidable m.time := by unfold Measurement.time; infer_instance
instance (m : Measurement) : Decidable m.growth := by unfold Measurement.growth; infer_instance
instance (m : Measurement) : Decidable m.complete := by unfold Measurement.complete; infer_instance
instance (m : Measurement) : Decidable m.balanced := by unfold Measurement.balanced; infer_instance

end Balance.Trial
