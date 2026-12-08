using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Progression;

public class LevelUpTests
{
    // 預設角色 Lv1、Exp 0、NextExp 1000、HP 50、SP 25、Base (12,12,12,10)
    private static readonly Character Novice = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

    private static JobDefinition JobWith(JobGrowth growth) =>
        new("warrior", "戰士", Tier: 1, ParentId: null, UnlockLevel: 1, ProficiencyRequired: 0, StatRequirements: [], BaseStat.Strength, growth, Starting: null, TestJobs.WarriorDamage);

    // 1001 > 1000 升一級：Lv2、Exp 1、NextExp 2184
    // 依力量、智力、敏捷、精神擲骰，0.99 取上限、0.0 取下限：
    // 力量 rand(2,5) 0.99 → 5；智力 rand(0,1) 0.0 → 0；敏捷 rand(2,6) 0.99 → 6；精神 rand(0,2) 0.0 → 0
    // HP、SP 上限的範圍都是 rand(0,0) → 0
    // Base (12,12,12,10) + (5,0,6,0) = (17,12,18,10)；HP／SP 不變
    [Fact]
    public void LevelUp_UsesJobGrowthRanges()
    {
        var job = JobWith(new JobGrowth(
            Strength: new StatRange(2, 5),
            Intelligence: new StatRange(0, 1),
            Agility: new StatRange(2, 6),
            Spirit: new StatRange(0, 2),
            MaxHealthPoints: new StatRange(0, 0),
            MaxManaPoints: new StatRange(0, 0)));
        var random = new ScriptedRandom(0.5, 0.99, 0.0, 0.99, 0.0);

        var result = LevelUp.Apply(Novice with { Experience = 1001 }, job, random, atSeconds: 12.0);

        var growth = new BaseStats(Strength: 5, Intelligence: 0, Agility: 6, Spirit: 0);
        Assert.Equal(
            Novice with { Level = 2, Experience = 1, NextLevelExperience = 2184, Base = new BaseStats(17, 12, 18, 10) },
            result.Character);
        Assert.Equal([new LevelUpEvent(12.0, 2, growth, 0, 0)], result.Events);
        Assert.Equal(6, random.Consumed);
    }

    // 規格「Job bonuses adjust stats, ratings and armor」：補正不改升級成長，存的仍是裸點
    [Fact]
    public void LevelUp_IgnoresJobBonuses()
    {
        var range = new StatRange(1, 3);
        var plain = JobWith(new JobGrowth(range, range, range, range, range, range));
        var boosted = plain with
        {
            Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, 50), new(JobBonusTarget.Spirit, JobBonusKind.Flat, 20)],
        };

        var withoutBonuses = LevelUp.Apply(Novice with { Experience = 1001 }, plain, new ScriptedRandom(0.5, 0.99, 0.0, 0.99, 0.0, 0.5, 0.5), atSeconds: 1.0);
        var withBonuses = LevelUp.Apply(Novice with { Experience = 1001 }, boosted, new ScriptedRandom(0.5, 0.99, 0.0, 0.99, 0.0, 0.5, 0.5), atSeconds: 1.0);

        Assert.Equal(withoutBonuses.Character, withBonuses.Character);
        Assert.Equal(withoutBonuses.Events, withBonuses.Events);
    }

    // 3684 > 1000 → Lv2、Exp 2684、NextExp 6·4 + 1080·2 = 2184
    // 2684 > 2184 → Lv3、Exp 500、NextExp 6·9 + 1080·3 = 3294；500 ≤ 3294 停止
    // 成長範圍皆 rand(1,3)：Lv2 六骰 0.0 → 全 1；Lv3 六骰 0.99 → 全 3
    // Base (12,12,12,10) + 1 + 3 = (16,16,16,14)；基礎上限 350／91 + 1 + 3 = 354／95
    [Fact]
    public void LevelUp_AppliesMultipleLevelsInOrder()
    {
        var range = new StatRange(1, 3);
        var job = JobWith(new JobGrowth(range, range, range, range, range, range));
        var random = new ScriptedRandom(0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99);

        var result = LevelUp.Apply(Novice with { Experience = 3684 }, job, random, atSeconds: 5.0);

        Assert.Equal(
            Novice with
            {
                Level = 3, Experience = 500, NextLevelExperience = 3294, Base = new BaseStats(16, 16, 16, 14),
                BaseMaxHealthPoints = 354, BaseMaxManaPoints = 95,
            },
            result.Character);
        Assert.Equal(
            [
                new LevelUpEvent(5.0, 2, new BaseStats(1, 1, 1, 1), 1, 1),
                new LevelUpEvent(5.0, 3, new BaseStats(3, 3, 3, 3), 3, 3),
            ],
            result.Events);
        Assert.Equal(12, random.Consumed);
    }

    private static readonly JobDefinition OfficialWarrior =
        JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content")).GetJob("job-6");

    // 規格 character-stats「One level as a 戰士」：正式內容的戰士力量 2～3、HP 40～60、SP 2～4；
    // 骰子全取下限或全取上限，力量都只長 2 或 3，上限 350／60 → 390～410／62～64
    [Theory]
    [InlineData(0.0, 2, 390, 62)]
    [InlineData(0.99, 3, 410, 64)]
    public void LevelUp_OneLevelAsAWarrior(double roll, int strengthGrowth, int maxHealth, int maxMana)
    {
        var character = Novice with { Experience = 1001, BaseMaxHealthPoints = 350, BaseMaxManaPoints = 60 };

        var result = LevelUp.Apply(character, OfficialWarrior, new ScriptedRandom(roll), atSeconds: 0.0);

        Assert.Equal(character.Base.Strength + strengthGrowth, result.Character.Base.Strength);
        Assert.Equal((maxHealth, maxMana), (result.Character.BaseMaxHealthPoints, result.Character.BaseMaxManaPoints));
        Assert.Equal((character.HealthPoints, character.ManaPoints), (result.Character.HealthPoints, result.Character.ManaPoints));
    }

    private static readonly StatRange None = new(0, 0);

    private static readonly JobGrowth WarriorMaximumsOnly = new(None, None, None, None, MaxHealthPoints: new(40, 60), MaxManaPoints: new(2, 4));

    // 戰士每級 HP 40～60、SP 2～4；四項能力都不長
    // 四骰之後 HP 擲 0.99 → 60、SP 擲 0.0 → 2：基礎上限 350／60 → 410／62，事件帶這一級的成長
    [Fact]
    public void LevelUp_AddsHealthAndManaGrowthWithinTheJobsRange()
    {
        var character = Novice with { Experience = 1001, BaseMaxHealthPoints = 350, BaseMaxManaPoints = 60 };
        var random = new ScriptedRandom(0.0, 0.0, 0.0, 0.0, 0.0, 0.99, 0.0);

        var result = LevelUp.Apply(character, JobWith(WarriorMaximumsOnly), random, atSeconds: 3.0);

        Assert.Equal((410, 62), (result.Character.BaseMaxHealthPoints, result.Character.BaseMaxManaPoints));
        Assert.Equal([new LevelUpEvent(3.0, 2, new BaseStats(0, 0, 0, 0), 60, 2)], result.Events);
    }

    // 升級不回滿：目前 HP 60、SP 25 不變
    [Fact]
    public void LevelUp_KeepsCurrentHealthAndMana()
    {
        var character = Novice with { Experience = 1001, HealthPoints = 60, ManaPoints = 25 };

        var result = LevelUp.Apply(character, JobWith(WarriorMaximumsOnly), new ScriptedRandom(0.99), atSeconds: 0.0);

        Assert.Equal((60, 25), (result.Character.HealthPoints, result.Character.ManaPoints));
        Assert.True(result.Character.BaseMaxHealthPoints > character.BaseMaxHealthPoints);
    }

    // 嚴格大於：Exp 1000 等於 NextExp 1000，不升級、不擲骰
    [Fact]
    public void LevelUp_RequiresExpStrictlyAboveNextExp()
    {
        var range = new StatRange(1, 3);
        var job = JobWith(new JobGrowth(range, range, range, range, range, range));
        var random = new ScriptedRandom(0.5);
        var character = Novice with { Experience = 1000 };

        var result = LevelUp.Apply(character, job, random, atSeconds: 0.0);

        Assert.Equal(character, result.Character);
        Assert.Empty(result.Events);
        Assert.Equal(0, random.Consumed);
    }
}
