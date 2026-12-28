using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 combat-stat-weights「Jobs define their critical damage」
public class CriticalDamageTests
{
    private static readonly Character Sample = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

    // 擲到上限 100 的一份暴擊，結果剛好是這一下用的暴擊傷害
    private static int CriticalDamageUsed(CombatantState attacker, AttackKind kind, int skillChange) =>
        CombatFormulas.RollPart(new DamageRange(100, 100), critical: true, attacker.CriticalDamageOf(kind) + skillChange, new ScriptedRandom(0));

    // Scenario「A job's critical damage is used」：職業物理 170，暴擊前 200 的一份是 340
    [Fact]
    public void JobsCriticalDamage_IsUsedForACriticalPart()
    {
        var job = TestJobs.Warrior with { CriticalDamage = new JobCriticalDamage(170, 130) };
        var attacker = CombatBridge.ToCombatant(Sample, job, []);

        Assert.Equal(340, CombatFormulas.RollPart(new DamageRange(150, 200), critical: true, attacker.CriticalDamageOf(AttackKind.Physical), new ScriptedRandom(0.99)));
    }

    // 規格 combat-formulas「Critical hits of one action differ」：連打兩下都暴擊，各自擲出 120 與 180
    [Fact]
    public void CriticalHitsOfOneAction_AreRolledSeparately()
    {
        CombatantState Fighter(DamageRange physical) =>
            new(100_000, 100_000, 0, 0, physical, null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
                { PhysicalCriticalDamage = 150 };
        var twice = new EquippedSkill(new SkillDefinition("double", "double", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new MultiHitEffect(SkillAttackKind.Physical, 2, 0), new ActsFirstEffect()])]), 1, 1);

        var outcome = WogBattle.Run(Fighter(new DamageRange(100, 200)), Fighter(new DamageRange(0, 0)), [twice], new RollsInTurn(0.2, 0.8));

        var hits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).Take(2).Select(attack => attack.Parts.Single());
        Assert.Equal([(true, 180), (true, 270)], hits.Select(part => (part.Critical, part.Damage)));
    }

    // 機率一定擲中；取整數的擲骰依序輪流用給定的值
    private sealed class RollsInTurn(params double[] rolls) : IRandomSource
    {
        private int used;

        public double NextDouble() => 0;

        public int NextInt(int maxExclusive) => (int)(rolls[used++ % rolls.Length] * maxExclusive);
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

    // 規格 job-mastery-rewards「A critical damage bonus」：魔法暴擊傷害 150 的職業，達到的等級獎勵 +2、+4 → 156
    [Fact]
    public void CriticalDamageLevelBonus_RaisesCriticalDamage()
    {
        var job = TestJobs.Warrior with { CriticalDamage = new JobCriticalDamage(150, 150) };
        JobBonus[] reached = [new(JobBonusTarget.MagicCriticalDamage, JobBonusKind.Flat, 2), new(JobBonusTarget.MagicCriticalDamage, JobBonusKind.Flat, 4)];

        Assert.Equal((150, 156), (DerivedStats.From(Sample, job, reached).PhysicalCriticalDamage, CombatBridge.ToCombatant(Sample, job, reached).MagicCriticalDamage));
    }

    // 等級獎勵的暴擊傷害也只能用固定值
    [Theory]
    [InlineData(JobBonusKind.Flat, null)]
    [InlineData(JobBonusKind.Percent, "的 target MagicCriticalDamage 只能用 Flat")]
    public void CriticalDamageLevelBonus_IsFlatOnly(JobBonusKind kind, string? message)
    {
        var bonuses = Enumerable.Range(1, 5).Select(level => new JobLevelBonus(level, new(JobBonusTarget.MagicCriticalDamage, kind, 2))).ToList();

        Assert.Equal(message is null ? null : new JobBonusProblem(0, message), JobLevelBonus.FindProblem(bonuses));
    }

    // Scenario「A monster keeps the fixed values」
    [Fact]
    public void Monster_KeepsTheFixedValues()
    {
        var monster = new MonsterDefinition("monster-x", "測試", HealthPoints: 54, ManaPoints: 0, Attack: 10, MagicAttack: 0, Defense: 5, MagicDefense: 12, Agility: 60, Spirit: 80, Element: 0, Meet: 0) { Experience = 10 };

        var state = CombatantState.From(monster);

        Assert.Equal((150, 130), (state.CriticalDamageOf(AttackKind.Physical), state.CriticalDamageOf(AttackKind.Magic)));
    }
}
