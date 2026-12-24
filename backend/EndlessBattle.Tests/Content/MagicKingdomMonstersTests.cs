using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 magic-kingdom-monsters：魔法王國四個地點重做的怪物與怪物專用技能（正式內容）
public class MagicKingdomMonstersTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly string Gaps = File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/gaps.md"));

    private static readonly IReadOnlyList<string> SkillIds = [.. Enumerable.Range(1012, 19).Select(number => $"skill-{number}")];

    // design「怪物專用技能：19 招新的，重用 2 招」：正式內容的怪物還沒用過的五種寫法，先確認載入檢查接受（戰鬥裡的行為在 MagicKingdomSkillsBattleTests）
    [Fact]
    public void SkillsWithNewPartCombinations_Load()
    {
        Assert.Equal(1, Content.GetSkill("skill-1015").LevelAt(1).StrikeDelayRounds);

        var poison = Assert.IsType<DamageOverTimeEffect>(Assert.Single(Assert.Single(Content.GetSkill("skill-1016").LevelAt(1).Strikes).OnHit));
        Assert.Equal((4, new DamageOverTimeLayers(1, 5)), (poison.Rounds, poison.Layers));

        Assert.Equal([new StrikeModifier(StrikeModifierKind.IgnoreArmor, 30, Amount: null, Chance: null)],
            Assert.Single(Content.GetSkill("skill-1026").LevelAt(1).Strikes).Modifiers);

        Assert.Equal([new StunEffect(25, Rounds: 1)], Assert.Single(Content.GetSkill("skill-1030").LevelAt(1).Strikes).OnHit);

        Assert.Equal([new ReduceSkillPointsEffect(15, PercentOfMaximum: null, Rounds: 0)], Content.GetSkill("skill-1023").LevelAt(1).Effects);
    }

    // 規格「the 19 skills」「parts of each skill」「descriptions」：每招 5 級、主動、出手前、金額 0、機率 100、消耗 SP，每一級只有零件的值不同
    [Fact]
    public void Skills_MatchTheSpecTables()
    {
        var rows = MagicKingdomTables.Skills.Split('\n').Select(line => line.Split(" | ")).ToList();

        Assert.Equal(SkillIds, rows.Select(row => row[0]));
        Assert.All(rows, row =>
        {
            var skill = Content.GetSkill(row[0]);
            var (role, cooldown, skillPoints, hitPointsBelow, delay) = (Enum.Parse<SkillRole>(row[2]), int.Parse(row[3]), int.Parse(row[4]), int.Parse(row[5]), int.Parse(row[6]));

            Assert.Equal((row[1], SkillType.Active, SkillTiming.BeforeAttack, role, 5, row[9], (SkillPrerequisite?)null),
                (skill.Name, skill.Type, skill.Timing, skill.Role, skill.MaxLevel, skill.Description, skill.Prerequisite));
            List<SkillCondition> conditions = hitPointsBelow == 0
                ? [new(SkillConditionKind.Chance, 100)]
                : [new(SkillConditionKind.HitPointsBelow, hitPointsBelow), new(SkillConditionKind.Chance, 100)];
            Assert.All(skill.Levels, level =>
            {
                Assert.Equal((0L, cooldown, delay == 0 ? null : (int?)delay), (level.Money, level.Cooldown, level.StrikeDelayRounds));
                Assert.Equal(conditions, level.Conditions);
                Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
                Assert.Equal(role == SkillRole.Attack ? (1, 0) : (0, 1), (level.Strikes.Count, level.Effects.Count));
            });
            Assert.Equal(row[8].Split(' ').Select(value => string.Format(row[7], value)), skill.Levels.Select(SkillPartText.Of));
        });
    }

    // 規格「No job teaches them」
    [Fact]
    public void Skills_AreTaughtByNoJob()
    {
        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(Content.SkillsOf(job.Id), skill => SkillIds.Contains(skill.Id)));
        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(job.MasterySkillId, SkillIds));
        Assert.All(SkillIds, skillId => Content.GetSkill(skillId));
    }

    // design「編號：怪物 monster-1044～1083、技能 skill-1012～1030」：編號像原版紀錄，所以逐一核對 gaps.md「保留的自訂內容」有列出來
    [Fact]
    public void Skills_AreListedAsKeptCustomContent()
    {
        var kept = Gaps[Gaps.IndexOf("## 保留的自訂內容", StringComparison.Ordinal)..];

        Assert.All(SkillIds, skillId => Assert.Contains($"`{skillId}`", kept));
    }
}
