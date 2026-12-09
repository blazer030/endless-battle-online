using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 combat-stat-weights「Jobs define their critical damage」
public class CriticalDamageTests
{
    private static readonly Character Sample = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

    // 上限 100 的一份暴擊，結果剛好是這一下用的暴擊傷害
    private static int CriticalDamageUsed(CombatantState attacker, AttackKind kind, int skillChange) =>
        CombatFormulas.RollPart(new DamageRange(100, 100), critical: true, attacker.CriticalDamageOf(kind) + skillChange, new ScriptedRandom(0));

    // Scenario「A job's critical damage is used」：職業物理 170，暴擊前 200 的一份是 340
    [Fact]
    public void JobsCriticalDamage_IsUsedForACriticalPart()
    {
        var job = TestJobs.Warrior with { CriticalDamage = new JobCriticalDamage(170, 130) };
        var attacker = CombatBridge.ToCombatant(Sample, job, []);

        Assert.Equal(340, CombatFormulas.RollPart(new DamageRange(150, 200), critical: true, attacker.CriticalDamageOf(AttackKind.Physical), new ScriptedRandom(0)));
    }

    // Example「critical damage with bonuses」四列；source 是 none／level／job
    [Theory]
    [InlineData(AttackKind.Physical, 150, "none", 0, 0, 150)]
    [InlineData(AttackKind.Physical, 170, "level", 10, 0, 180)]
    [InlineData(AttackKind.Physical, 170, "level", 10, 20, 200)]
    [InlineData(AttackKind.Magic, 130, "job", -40, 0, 100)]
    public void CriticalDamage_AddsFlatBonuses(AttackKind kind, int jobValue, string source, int bonusValue, int skillChange, int expected)
    {
        var target = kind == AttackKind.Physical ? JobBonusTarget.PhysicalCriticalDamage : JobBonusTarget.MagicCriticalDamage;
        var bonus = new JobBonus(target, JobBonusKind.Flat, bonusValue);
        var job = TestJobs.Warrior with
        {
            CriticalDamage = kind == AttackKind.Physical ? new JobCriticalDamage(jobValue, 130) : new JobCriticalDamage(150, jobValue),
            Bonuses = source == "job" ? [bonus] : [],
        };
        IReadOnlyList<JobBonus> levelBonuses = source == "level" ? [bonus] : [];

        var attacker = CombatBridge.ToCombatant(Sample, job, levelBonuses);

        Assert.Equal(expected, CriticalDamageUsed(attacker, kind, skillChange));
    }

    // 角色的暴擊傷害（不含技能）：職業值＋固定值，最低 100
    [Fact]
    public void Derived_CarriesCriticalDamageWithAFloorOfOneHundred()
    {
        var job = TestJobs.Warrior with
        {
            CriticalDamage = new JobCriticalDamage(170, 130),
            Bonuses = [new(JobBonusTarget.MagicCriticalDamage, JobBonusKind.Flat, -40)],
        };

        var derived = DerivedStats.From(Sample, job, [new(JobBonusTarget.PhysicalCriticalDamage, JobBonusKind.Flat, 10)]);

        Assert.Equal((180, 100), (derived.PhysicalCriticalDamage, derived.MagicCriticalDamage));
    }

    // Scenario「A monster keeps the fixed values」
    [Fact]
    public void Monster_KeepsTheFixedValues()
    {
        var monster = new MonsterDefinition("monster-x", "測試", Level: 4, HealthPoints: 54, ManaPoints: 0, Attack: 10, MagicAttack: 0, Defense: 5, MagicDefense: 12, Agility: 60, Spirit: 80, Element: 0, Meet: 0) { Experience = 10 };

        var state = CombatantState.From(monster);

        Assert.Equal((150, 130), (state.CriticalDamageOf(AttackKind.Physical), state.CriticalDamageOf(AttackKind.Magic)));
    }
}
