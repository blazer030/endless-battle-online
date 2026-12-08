using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格「Battle ratings come from stats with one coefficient」：角色的值＝有效能力×10＋裝備加成
public class BattleRatingsTests
{
    // 有效敏捷 15、精神 12
    private static readonly Character Sample = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Base = new BaseStats(Strength: 10, Intelligence: 10, Agility: 15, Spirit: 12),
    };

    private static readonly EquipmentBonus CriticalRing = new(StatBonus.Zero with { PhysicalCritical = 40, StatusResistance = 25 });

    // 規格 Example「ratings with and without equipment」第一列：不穿裝備
    [Fact]
    public void Ratings_WithoutEquipmentAreStatTimesTen()
    {
        var state = CombatBridge.ToCombatant(Sample, TestJobs.WarriorDamage);

        Assert.Equal((150, 150, 150, 150, 120, 120, 120, 120), RatingsOf(state));
        Assert.Equal(120, state.SpiritRating);
    }

    // 規格 Example「ratings with and without equipment」第二列
    [Fact]
    public void Ratings_AddEquipmentToStatTimesTen()
    {
        var state = CombatBridge.ToCombatant(Sample, TestJobs.WarriorDamage, CriticalRing);

        Assert.Equal((150, 150, 190, 150, 120, 120, 120, 145), RatingsOf(state));
        Assert.Equal(120, state.SpiritRating);
    }

    // 規格 Scenario「The coefficient alone changes no chance」：5＋150÷(150＋60)×30＝26.4；命中跟敏捷 15 比 6 一樣是 100
    [Fact]
    public void Chances_DoNotChangeWithTheCoefficientAlone()
    {
        var attacker = CombatBridge.ToCombatant(Sample, TestJobs.WarriorDamage);
        var defender = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(10, 10, Agility: 6, Spirit: 10) }, TestJobs.WarriorDamage);

        var critical = CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);
        var hit = CombatFormulas.HitChance(attacker.Hit, defender.Evasion, skillPoints: 0);

        Assert.Equal(26.4, Math.Round(critical, 1));
        Assert.Equal(CombatFormulas.CriticalChance(15, 6, skillPoints: 0), critical, 10);
        Assert.Equal(100, hit);
        Assert.Equal(CombatFormulas.HitChance(15, 6, skillPoints: 0), hit);
    }

    // 規格 Scenario「An equipment rating shifts the chance」：5＋190÷(190＋60)×30＝27.8
    [Fact]
    public void CriticalChance_UsesTheEquipmentRating()
    {
        var attacker = CombatBridge.ToCombatant(Sample, TestJobs.WarriorDamage, CriticalRing);
        var defender = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(10, 10, Agility: 6, Spirit: 10) }, TestJobs.WarriorDamage);

        var chance = CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);

        Assert.Equal(27.8, Math.Round(chance, 1));
    }

    private static (int, int, int, int, int, int, int, int) RatingsOf(CombatantState state) =>
        (state.Hit, state.Evasion, state.PhysicalCritical, state.PhysicalCriticalResistance, state.MagicCritical, state.MagicCriticalResistance,
            state.MagicResistance, state.StatusResistance);
}
