import Balance.CombatFormulas

/-!
# 規格 `combat-formulas` 的例子

數字照規格與 `CombatFormulasTests.cs`；公式或常數改了、例子對不上時會建置失敗。
-/

namespace Balance.Examples

private def warriorPhysical : StatWeights := { strength := 1.2, agility := 0.4 }
private def warriorMagic : StatWeights := { intelligence := 0.6, spirit := 0.2 }

-- 上下限
example : damagePart ⟨100, 20, 50, 30⟩ warriorPhysical 50 75 = some ⟨158, 210⟩ := by decide +kernel
example : damagePart ⟨100, 20, 50, 30⟩ warriorMagic 0 75 = some ⟨14, 18⟩ := by decide +kernel
example : damagePart ⟨100, 0, 0, 0⟩ {} 50 75 = none := by decide +kernel

-- 暴擊傷害，最低 100%
example : criticalHit 210 150 = 315 := by decide +kernel
example : criticalHit 158 180 = 284 := by decide +kernel
example : criticalHit 200 90 = 200 := by decide +kernel

-- 護甲：（護甲, 護甲前傷害, 穿甲, 結果）
example : ∀ row ∈ ([(0, 200, 0, 200), (1000, 200, 0, 33), (1000, 1000, 0, 500), (1000, 5000, 0, 4167),
    (4000, 1000, 0, 200), (20000, 1000, 0, 100), (1000, 1000, 500, 667), (200, 100, 300, 150),
    (200, 100, 200, 100), (100000, 3, 0, 1), (-250, 500, 0, 667), (-250, 100, 0, 171),
    (-1000, 500, 0, 833), (-5000, 500, 0, 950)] : List (Int × Int × Int × Int)),
    mitigate row.2.1 row.1 row.2.2.1 = row.2.2.2 := by decide +kernel

-- 命中：（命中值, 迴避值, 技能百分點, 命中率）
example : ∀ row ∈ ([(100, 2000, 0, 10), (100, 400, 0, 10), (100, 300, 0, 30), (100, 200, 0, 50),
    (100, 150, 0, 60), (100, 100, 0, 70), (125, 100, 0, 77.5), (150, 100, 0, 85), (200, 100, 0, 100),
    (300, 100, 0, 100), (100, 100, -40, 30), (100, 100, -90, 10), (100, 2000, 30, 40),
    (300, 100, -20, 80), (0, 100, 0, 10), (100, 0, 0, 100), (0, 0, 0, 70)] : List (Int × Int × Rat × Rat)),
    hitChance row.1 row.2.1 row.2.2.1 = row.2.2.2 := by decide +kernel

-- 暴擊：（暴擊值, 抵抗, 技能百分點, 暴擊率）；規格寫 16.67 的那一列精確值是 50/3
example : ∀ row ∈ ([(1000, 1000, 0, 20), (1500, 1000, 0, 40), (2000, 1000, 0, 60), (2500, 1000, 0, 80),
    (3000, 1000, 0, 100), (5000, 1000, 0, 100), (750, 1000, 0, 50 / 3), (500, 1000, 0, 10),
    (1000, 3000, 0, 0), (1000, 5000, 0, 0), (0, 1000, 0, 0), (1000, 1000, 30, 50), (1000, 1000, 90, 100),
    (500, 1000, -20, 0), (0, 1000, 30, 30), (20, 100, 50, 50), (5000, 1000, -20, 80), (1000, 0, -20, 80),
    (0, 0, 0, 0)] : List (Int × Int × Rat × Rat)),
    criticalChance row.1 row.2.1 row.2.2.1 = row.2.2.2 := by decide +kernel

-- 先攻；規格寫 5.9 的那一列精確值是 100/17
example : ∀ row ∈ ([(100, 400, 100 / 17), (100, 200, 20), (100, 100, 50), (200, 100, 80), (500, 100, 95),
    (100, 500, 5), (0, 0, 50)] : List (Int × Int × Rat)),
    initiativeChance row.1 row.2.1 = row.2.2 := by decide +kernel

-- 逃跑
example : ∀ row ∈ ([(100, 400, 0, 26), (100, 100, 0, 50), (200, 100, 0, 190 / 3), (100, 100, 50, 90),
    (0, 0, 0, 50)] : List (Int × Int × Rat × Rat)),
    escapeChance row.1 row.2.1 row.2.2.1 = row.2.2.2 := by decide +kernel

-- 異常狀態抵抗：（抵抗, 對手精神, 抵抗率, 50% 的暈眩剩多少, 持續傷害的施加機率）
example : ∀ row ∈ ([(1000, 4000, 12, 44, 88), (1000, 1000, 30, 35, 70), (2000, 1000, 40, 30, 60),
    (4000, 1000, 48, 26, 52)] : List (Int × Int × Rat × Rat × Rat)),
    statusResistance row.1 row.2.1 = row.2.2.1 ∧ resist 50 row.2.2.1 = row.2.2.2.1
      ∧ damageOverTimeChance row.2.2.1 = row.2.2.2.2 := by decide +kernel

-- 魔法抵抗
example : ∀ row ∈ ([(1000, 4000, 8), (1000, 1000, 20), (3000, 1000, 30), (1500, 1000, 24), (0, 0, 20)]
    : List (Int × Int × Rat)), magicResistanceChance row.1 row.2.1 = row.2.2 := by decide +kernel
example : resistMagic 200 = 100 ∧ resistMagic 1 = 1 := by decide +kernel

end Balance.Examples
