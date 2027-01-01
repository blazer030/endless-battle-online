import Balance.Job

/-!
# 參考裝備

從商店買得到的裝備裡，照預算替角色配一套：
- 武器最多花預算的一半，挑普通攻擊傷害上限最高的。
- 頭、身、手、腳各最多花預算的八分之一，挑物理、魔法護甲合計最高的。
- 能力需求只看裸裝能力，不靠別件裝備的加成湊。
- 商店沒有賣飾品，所以不戴。
-/

namespace Balance

/-- 分數最高的一件；同分取前面的，分數不超過 `least` 的不選。 -/
def best (score : Equipment → Int) (least : Int) : List Equipment → Option Equipment
  | [] => none
  | item :: rest =>
    if least < score item then some ((best score (score item) rest).getD item)
    else best score least rest

/-- 這一格穿得上、買得起的裝備。 -/
def candidates (shop : List Equipment) (stats : BaseStats) (slot : EquipmentSlot) (budget : Rat) :
    List Equipment :=
  shop.filter fun item => item.slot = slot && item.wearableWith stats
    && item.shopPrice.any fun price => (price : Rat) ≤ budget

/-- 只穿這一套時，普通攻擊每一面的傷害上限合計。 -/
def Job.maximumDamage (job : Job) (stats : BaseStats) (outfit : List Equipment) : Int :=
  let combatant := job.combatant stats (totalBonus outfit)
  (job.normalAttack.map fun kind => (combatant.damageOf kind).maximum).sum

def armorOf (item : Equipment) : Int := item.bonus.physicalArmor + item.bonus.magicArmor

/-- 照預算配一套；`stats` 是裸點。 -/
def Job.shopOutfit (job : Job) (stats : BaseStats) (budget : Rat) (shop : List Equipment) :
    List Equipment :=
  let wearable := candidates shop (job.adjustStats stats)
  let weapon := best (fun item => job.maximumDamage stats [item]) (job.maximumDamage stats [])
    (wearable .weapon (budget / 2))
  let armor := [EquipmentSlot.head, .body, .hand, .foot].map fun slot =>
    best armorOf 0 (wearable slot (budget / 8))
  (weapon :: armor).filterMap fun chosen => chosen

/-! ## 配出來的一定穿得上、買得起 -/

theorem best_mem {score : Equipment → Int} {least : Int} {items : List Equipment} {item : Equipment}
    (h : best score least items = some item) : item ∈ items := by
  induction items generalizing least with
  | nil => simp [best] at h
  | cons first rest ih =>
    unfold best at h
    split at h
    · cases hrest : best score (score first) rest with
      | none => simp_all
      | some chosen =>
        simp only [hrest, Option.getD_some, Option.some.injEq] at h
        subst h
        exact List.mem_cons_of_mem _ (ih hrest)
    · exact List.mem_cons_of_mem _ (ih h)

theorem shopOutfit_obtainable {job : Job} {stats : BaseStats} {budget : Rat} {shop : List Equipment}
    {item : Equipment} (hbudget : 0 ≤ budget) (h : item ∈ job.shopOutfit stats budget shop) :
    item ∈ shop ∧ item.wearableWith (job.adjustStats stats) = true
      ∧ ∃ price, item.shopPrice = some price ∧ (price : Rat) ≤ budget := by
  have key {slot : EquipmentSlot} {part : Rat} (hpart : part ≤ budget)
      (hm : item ∈ candidates shop (job.adjustStats stats) slot part) :
      item ∈ shop ∧ item.wearableWith (job.adjustStats stats) = true
        ∧ ∃ price, item.shopPrice = some price ∧ (price : Rat) ≤ budget := by
    unfold candidates at hm
    cases hprice : item.shopPrice with
    | none => simp_all
    | some price =>
      simp [hprice] at hm
      exact ⟨hm.1, hm.2.1.2, price, rfl, Rat.le_trans hm.2.2 hpart⟩
  simp only [Job.shopOutfit, List.map_cons, List.map_nil, List.mem_filterMap, List.mem_cons,
    List.not_mem_nil, or_false] at h
  obtain ⟨_, hcases, rfl⟩ := h
  rcases hcases with h | h | h | h | h <;> exact key (by grind) (best_mem h.symm)

end Balance
