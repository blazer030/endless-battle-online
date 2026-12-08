using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 combat-stat-weights「Battle ratings come from weighted stats」：沒有係數，預設權重下戰鬥值就是敏捷或精神本身
public class BattleRatingsTests
{
    // 有效敏捷 15、精神 12
    private static readonly Character Sample = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Base = new BaseStats(Strength: 10, Intelligence: 10, Agility: 15, Spirit: 12),
    };

    private static readonly EquipmentBonus CriticalRing = new(StatBonus.Zero with { PhysicalCritical = 40, StatusResistance = 25 });

    // 規格 Example「ratings with and without equipment」第三列（預設權重下命中＝敏捷）
    [Fact]
    public void Ratings_WithoutEquipmentAreTheStats()
    {
        var state = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, []);

        Assert.Equal((15, 15, 15, 15, 12, 12, 12, 12), RatingsOf(state));
    }

    [Fact]
    public void Ratings_AddEquipmentToTheStats()
    {
        var state = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, [], CriticalRing);

        Assert.Equal((15, 15, 55, 15, 12, 12, 12, 37), RatingsOf(state));
    }

    // 規格 Scenario「Default weights give the same chances as before」：5＋15÷(15＋6)×30＝26.4；命中 100
    [Fact]
    public void DefaultWeights_GiveTheSameChancesAsBefore()
    {
        var attacker = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, []);
        var defender = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(10, 10, Agility: 6, Spirit: 10) }, TestJobs.Warrior, []);

        var critical = CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);
        var hit = CombatFormulas.HitChance(attacker.Hit, defender.Evasion, skillPoints: 0);

        Assert.Equal((15, 6), (attacker.PhysicalCritical, defender.PhysicalCriticalResistance));
        Assert.Equal(26.4, Math.Round(critical, 1));
        Assert.Equal(100, hit);
    }

    // 規格 Scenario「A monster uses the default weights」
    [Fact]
    public void Monster_UsesDefaultWeights()
    {
        var monster = CombatantState.From(new MonsterDefinition("monster-x", "測試", Level: 1, HealthPoints: 10, ManaPoints: 0, Attack: 5, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 6, Spirit: 12, Element: 0, JobExperience: 1, Meet: 0));

        Assert.Equal((6, 6, 6, 6, 12, 12, 12, 12), RatingsOf(monster));
    }

    // 規格 Scenario「An equipment rating shifts the chance」：5＋19÷(19＋6)×30＝27.8
    [Fact]
    public void CriticalChance_UsesTheEquipmentRating()
    {
        var attacker = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, [], new EquipmentBonus(StatBonus.Zero with { PhysicalCritical = 4 }));
        var defender = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(10, 10, Agility: 6, Spirit: 10) }, TestJobs.Warrior, []);

        var chance = CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);

        Assert.Equal(27.8, Math.Round(chance, 1));
    }

    private static (int, int, int, int, int, int, int, int) RatingsOf(CombatantState state) =>
        (state.Hit, state.Evasion, state.PhysicalCritical, state.PhysicalCriticalResistance, state.MagicCritical, state.MagicCriticalResistance,
            state.MagicResistance, state.StatusResistance);
}
