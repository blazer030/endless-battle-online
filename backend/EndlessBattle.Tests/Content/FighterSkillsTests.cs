using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-fighter-skills：二階職業格鬥家（job-15）與它的技能（正式內容）
public class FighterSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    private static string Effects(SkillLevel level) => string.Join(", ", level.Effects.Select(effect => effect switch
    {
        StatChangeEffect { Stacking: { } stacking } change =>
            $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds stacking {stacking.Trigger} {stacking.Maximum} {stacking.Rounds} rounds reset {stacking.ResetOnMiss}",
        StatChangeEffect { Amount: { } amount } change => $"{change.Target} {change.Stat} +{amount} {change.Rounds} rounds",
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds",
        _ => effect.GetType().Name,
    }));

    private static string Strikes(SkillLevel level) => string.Join(", ", level.Strikes.Select(strike =>
        $"{strike.Source} {strike.Percent}% x{strike.Hits} {strike.DamageType}{(strike.When is { } when ? $" {when}" : "")}{(strike.CountsAsNormalAttack ? " normal" : "")}"));

    // 規格「job-15 is 格鬥家 and teaches three skills」的「The job list shows 格鬥家」：名稱改格鬥家、其餘設定不變；
    // 只教三招，奧義仍是 skill-610（改寫成氣貫）
    [Fact]
    public void Job_fifteen_is_the_fighter()
    {
        var job = Content.GetJob("job-15");

        Assert.Equal(("格鬥家", 2, "job-8", "skill-610"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal([("job-8", 3)], job.ProficiencyRequirements.Select(requirement => (requirement.JobId, requirement.Level)));
        Assert.Equal("盜賊", Content.GetJob("job-8").Name);
        Assert.Equal(["skill-761", "skill-762", "skill-763"], Content.SkillsOf("job-15").Select(skill => skill.Id));
        Assert.Equal(["流星拳", "心眼", "鐵布衫"], Content.SkillsOf("job-15").Select(skill => skill.Name));
        Assert.Equal("氣貫", Content.GetSkill(job.MasterySkillId!).Name);
    }

    // 同上：舊的七招還在、沒有職業教；列著它們的怪物照樣用（skill-550 原本就沒有怪物用）
    [Theory]
    [InlineData("skill-254", 12)]
    [InlineData("skill-261", 10)]
    [InlineData("skill-267", 8)]
    [InlineData("skill-273", 9)]
    [InlineData("skill-444", 4)]
    [InlineData("skill-464", 2)]
    [InlineData("skill-550", 0)]
    public void The_old_skills_stay_in_the_content(string skillId, int monsters)
    {
        Assert.NotNull(Content.GetSkill(skillId));
        Assert.DoesNotContain(Content.AllJobs, job => Content.SkillsOf(job.Id).Any(skill => skill.Id == skillId));
        Assert.Equal(monsters, Content.AllMonsters.Count(monster => monster.Skills.Any(skill => skill.Skill.Id == skillId)));
    }

    // 同上：舊的流星拳（skill-261）、心眼（skill-227）和新的同名、是不同的技能
    [Fact]
    public void The_old_skills_of_the_same_name_stay_apart()
    {
        Assert.Equal(("流星拳", "流星拳"), (Content.GetSkill("skill-261").Name, Content.GetSkill("skill-761").Name));
        Assert.Equal(("心眼", "心眼"), (Content.GetSkill("skill-227").Name, Content.GetSkill("skill-762").Name));
        Assert.NotSame(Content.GetSkill("skill-261"), Content.GetSkill("skill-761"));
        Assert.NotSame(Content.GetSkill("skill-227"), Content.GetSkill("skill-762"));
    }

    // 規格「流星拳 by level」
    [Theory]
    [InlineData(1, 10, 5, 40)]
    [InlineData(2, 11, 5, 43)]
    [InlineData(3, 12, 5, 45)]
    [InlineData(4, 13, 5, 48)]
    [InlineData(5, 14, 5, 51)]
    [InlineData(6, 15, 5, 53)]
    [InlineData(7, 16, 4, 56)]
    [InlineData(8, 17, 4, 59)]
    [InlineData(9, 18, 4, 61)]
    [InlineData(10, 19, 4, 64)]
    public void Meteor_fist_follows_its_table(int number, int skillPoints, int cooldown, double percent)
    {
        var skill = Content.GetSkill("skill-761");
        var level = skill.LevelAt(number);

        Assert.Equal(("流星拳", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal(number <= 4 ? "Caster HitRating -30% 1 rounds" : "", Effects(level));
        var sixth = number == 10 ? ", PhysicalDamage 150% x1 Physical AllPreviousStrikesHit normal" : "";
        Assert.Equal($"PhysicalDamage {percent}% x5 Physical normal{sixth}", Strikes(level));
    }

    // 規格「心眼 by level」
    [Theory]
    [InlineData(1, 14, 8, 20, 3)]
    [InlineData(2, 15, 8, 23, 3)]
    [InlineData(3, 17, 8, 26, 3)]
    [InlineData(4, 18, 8, 28, 4)]
    [InlineData(5, 19, 8, 31, 4)]
    [InlineData(6, 21, 7, 34, 4)]
    [InlineData(7, 22, 7, 37, 4)]
    [InlineData(8, 23, 7, 39, 5)]
    [InlineData(9, 25, 7, 42, 5)]
    [InlineData(10, 26, 7, 45, 5)]
    public void Mind_eye_follows_its_table(int number, int skillPoints, int cooldown, int hitRating, int rounds)
    {
        var skill = Content.GetSkill("skill-762");
        var level = skill.LevelAt(number);

        Assert.Equal(("心眼", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        var critical = number >= 5 ? $", Caster PhysicalCriticalRating 15% {rounds} rounds" : "";
        var criticalDamage = number == 10 ? $", Caster PhysicalCriticalDamage +25 {rounds} rounds, Caster MagicCriticalDamage +25 {rounds} rounds" : "";
        Assert.Equal($"Caster HitRating {hitRating}% {rounds} rounds{critical}{criticalDamage}", Effects(level));
        Assert.Empty(level.Strikes);
    }

    // 規格「鐵布衫 by level」
    [Theory]
    [InlineData(1, 5000, 8)]
    [InlineData(2, 40000, 12)]
    [InlineData(3, 180000, 16)]
    [InlineData(4, 520000, 20)]
    [InlineData(5, 1200000, 25)]
    public void Iron_shirt_follows_its_table(int number, long money, int physicalArmor)
    {
        var skill = Content.GetSkill("skill-763");
        var level = skill.LevelAt(number);

        Assert.Equal(("鐵布衫", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0), (level.Money, level.Cooldown));
        var magic = number == 5 ? ", Caster MagicArmor 25% 0 rounds" : "";
        Assert.Equal($"Caster PhysicalArmor {physicalArmor}% 0 rounds{magic}", Effects(level));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「氣貫」：被動、1 級、金額 0、沒有條件與消耗；物理與魔法傷害各 +5%，每次攻擊命中疊一層、最多 10 層、5 回合、落空歸零
    [Fact]
    public void Flowing_qi_is_the_mastery_skill()
    {
        var skill = Content.GetSkill("skill-610");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("氣貫", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack), (skill.Name, skill.Type, skill.Role, skill.Timing));
        Assert.Equal((1, 0L, 0), (level.Level, level.Money, level.Cooldown));
        Assert.Equal(
            "Caster PhysicalDamage 5% 0 rounds stacking AttackHit 10 5 rounds reset True, Caster MagicDamage 5% 0 rounds stacking AttackHit 10 5 rounds reset True",
            Effects(level));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }
}
