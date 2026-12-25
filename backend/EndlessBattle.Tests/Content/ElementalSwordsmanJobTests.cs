using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-elemental-swordsman「job-18 is 元素劍士, a second-tier job of 戰士 and 術士」「元素共鳴」
public class ElementalSwordsmanJobTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static StatWeights Weights(double strength = 0, double intelligence = 0, double agility = 0, double spirit = 0) =>
        new(strength, intelligence, agility, spirit);

    [Fact]
    public void Job18_HasTheValuesOfTheTable()
    {
        var job = Content.GetJob("job-18");

        Assert.Equal(("元素劍士", 2, "job-6", BaseStat.Strength, (JobStartingValues?)null), (job.Name, job.Tier, job.ParentId, job.MainStat, job.Starting));
        Assert.Empty(job.StatRequirements);
        Assert.Equal([new ProficiencyRequirement("job-6", 3), new ProficiencyRequirement("job-7", 3)], job.ProficiencyRequirements);
        Assert.Equal(
            new JobGrowth(new StatRange(2, 4), new StatRange(2, 3), new StatRange(1, 1), new StatRange(1, 2), new StatRange(40, 60), new StatRange(6, 10)),
            job.Growth);
        Assert.Equal(new JobDamage(new DamageWeights(0.9, 0.9, 0, 0), 0.6, 0.6, 70) { NormalAttack = NormalAttack.Both }, job.Damage);
        Assert.Equal(
            new CombatWeights(
                Hit: Weights(strength: 0.3, agility: 0.7),
                Evasion: Weights(agility: 1),
                PhysicalCritical: Weights(agility: 1),
                MagicCritical: Weights(intelligence: 1),
                PhysicalCriticalResistance: Weights(strength: 1),
                MagicCriticalResistance: Weights(spirit: 1),
                MagicResistance: Weights(spirit: 1),
                StatusResistance: Weights(spirit: 1),
                PhysicalArmor: Weights(strength: 0.15),
                MagicArmor: Weights(intelligence: 0.1, spirit: 0.1)),
            job.CombatWeights);
        Assert.Equal(new JobCriticalDamage(150, 140), job.CriticalDamage);
        Assert.Equal([new JobBonus(JobBonusTarget.Strength, JobBonusKind.Percent, 10), new JobBonus(JobBonusTarget.Intelligence, JobBonusKind.Percent, 10)], job.Bonuses);
        Assert.Equal([4000, 6000, 9000, 13000, 18000], job.ProficiencyLevelCosts);
        Assert.Equal(
            [JobBonusTarget.Strength, JobBonusTarget.Intelligence, JobBonusTarget.Strength, JobBonusTarget.Intelligence, JobBonusTarget.Strength],
            job.ProficiencyLevelBonuses.Select(entry => entry.Bonus.Target));
        Assert.All(job.ProficiencyLevelBonuses, entry => Assert.Equal((JobBonusKind.Flat, 15), (entry.Bonus.Kind, entry.Bonus.Value)));
        Assert.Equal("skill-613", job.MasterySkillId);
    }

    // 規格「元素共鳴」：被動、輔助、1 級、金額 0、沒有條件與消耗、冷卻 0；隨機攻擊屬性（排除劣勢）、自己的物理與魔法傷害各 +20%，都是常駐
    [Fact]
    public void Skill613_IsTheMasterySkill()
    {
        var skill = Content.GetSkill("skill-613");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("元素共鳴", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 1), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal("與元素的呼吸合而為一，每一劍都帶著不同的屬性。", skill.Description);
        Assert.Equal((1, 0L, 0), (level.Level, level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal(
            [
                new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: true), Rounds: 0),
                new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 0),
                new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, 20, null, null, Rounds: 0),
            ],
            level.Effects);
    }

    // 規格「The normal attack strikes with both sides」：物理 100、魔法 80 的元素劍士，普通攻擊一下有物理與魔法兩份
    [Fact]
    public void The_normal_attack_has_a_physical_and_a_magic_part()
    {
        var swordsman = CombatBridge.ToCombatant(TestCharacters.Default(1, "元素劍士", 1, 1, DateTimeOffset.UnixEpoch) with { JobId = "job-18" }, Content.GetJob("job-18"), [])
            with { PhysicalDamage = Damage.Fixed(100), MagicDamage = Damage.Fixed(80) };

        var monster = new CombatantState(1_000_000, 1_000_000, 0, 0, Damage.Fixed(0), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 1, Spirit: 1, Element: 0, Strength: 1, Intelligence: 1);

        var outcome = WogBattle.Run(swordsman, monster, new EndlessBattle.Domain.Randomness.SeededRandom(18));

        var attack = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player && !attack.Stunned);
        Assert.Equal([AttackKind.Physical, AttackKind.Magic], attack.Parts.Select(part => part.Kind));
    }
}
