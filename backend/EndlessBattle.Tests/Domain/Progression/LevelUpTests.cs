using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Progression;

public class LevelUpTests
{
    // 預設角色 Lv1、Exp 0、NextExp 1000、HP 50、SP 25、Base (12,12,12,10)
    private static readonly Character Novice = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

    private static JobDefinition JobWith(JobGrowth growth) =>
        new("warrior", "戰士", Tier: 1, ParentId: null, StatRequirements: [], BaseStat.Strength, growth, Starting: null, TestJobs.WarriorDamage);

    // 1001 > 1000 升一級：Lv2、Exp 1、NextExp 2184
    // 依力量、智力、敏捷、精神擲骰，0.99 取上限、0.0 取下限：
    // 力量 rand(2,5) 0.99 → 5；智力 rand(0,1) 0.0 → 0；敏捷 rand(2,6) 0.99 → 6；精神 rand(0,2) 0.0 → 0
    // HP、SP 上限的範圍都是 rand(0,0) → 0
    // Base (12,12,12,10) + (5,0,6,0) = (17,12,18,10)；HP、SP 回滿到上限 350／91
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

        var result = LevelUp.Apply(Novice with { Experience = 1001 }, job, (_, _) => EquipmentBonus.Zero, random, atSeconds: 12.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        var growth = new BaseStats(Strength: 5, Intelligence: 0, Agility: 6, Spirit: 0);
        Assert.Equal(
            Novice with
            {
                Level = 2, Experience = 1, NextLevelExperience = 2184, Base = new BaseStats(17, 12, 18, 10),
                HealthPoints = 350, ManaPoints = 91,
                RoundGrowth = new RoundGrowth(growth, 0, 0),
            },
            result.Character);
        Assert.Equal([new LevelUpEvent(12.0, 2, growth, 0, 0, 0, "戰士", 0, 0, null)], result.Events);
        Assert.Equal(6, random.Consumed);
    }

    // 規格 rebirth「A level-up adds its growth」：本輪成長力量 10、HP 上限 200，升一級擲出力量 3、HP 上限 50 → 13、250
    [Fact]
    public void Apply_AddsRolledGrowthToRoundGrowth()
    {
        var none = new StatRange(0, 0);
        var job = JobWith(new JobGrowth(new StatRange(3, 3), none, none, none, new StatRange(50, 50), none));
        var character = Novice with
        {
            Experience = 1001,
            RoundGrowth = new RoundGrowth(new BaseStats(10, 0, 0, 0), 200, 0),
        };

        var result = LevelUp.Apply(character, job, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 1.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(new RoundGrowth(new BaseStats(13, 0, 0, 0), 250, 0), result.Character.RoundGrowth);
    }

    // 規格 rebirth「Several levels in one request all count」：一次升兩級，力量擲出 2 與 3，能力與本輪成長都加 5
    [Fact]
    public void Apply_TwoLevelsAccumulateBoth()
    {
        var none = new StatRange(0, 0);
        var job = JobWith(new JobGrowth(new StatRange(2, 3), none, none, none, none, none));
        var random = new ScriptedRandom(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.99);

        var result = LevelUp.Apply(Novice with { Experience = 3684 }, job, (_, _) => EquipmentBonus.Zero, random, atSeconds: 1.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(3, result.Character.Level);
        Assert.Equal((Novice.Base.Strength + 5, 5), (result.Character.Base.Strength, result.Character.RoundGrowth.Stats.Strength));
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

        var withoutBonuses = LevelUp.Apply(Novice with { Experience = 1001 }, plain, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5, 0.99, 0.0, 0.99, 0.0, 0.5, 0.5), atSeconds: 1.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);
        var withBonuses = LevelUp.Apply(Novice with { Experience = 1001 }, boosted, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5, 0.99, 0.0, 0.99, 0.0, 0.5, 0.5), atSeconds: 1.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(withoutBonuses.Character, withBonuses.Character);
        Assert.Equal(withoutBonuses.Events, withBonuses.Events);
    }

    // 3684 > 1000 → Lv2、Exp 2684、NextExp 6·4 + 1080·2 = 2184
    // 2684 > 2184 → Lv3、Exp 500、NextExp 6·9 + 1080·3 = 3294；500 ≤ 3294 停止
    // 成長範圍皆 rand(1,3)：Lv2 六骰 0.0 → 全 1；Lv3 六骰 0.99 → 全 3
    // Base (12,12,12,10) + 1 + 3 = (16,16,16,14)；基礎上限 350／91 + 1 + 3 = 354／95，HP、SP 回滿到同樣的值
    [Fact]
    public void LevelUp_AppliesMultipleLevelsInOrder()
    {
        var range = new StatRange(1, 3);
        var job = JobWith(new JobGrowth(range, range, range, range, range, range));
        var random = new ScriptedRandom(0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99);

        var result = LevelUp.Apply(Novice with { Experience = 3684 }, job, (_, _) => EquipmentBonus.Zero, random, atSeconds: 5.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(
            Novice with
            {
                Level = 3, Experience = 500, NextLevelExperience = 3294, Base = new BaseStats(16, 16, 16, 14),
                BaseMaxHealthPoints = 354, BaseMaxManaPoints = 95,
                HealthPoints = 354, ManaPoints = 95,
                RoundGrowth = new RoundGrowth(new BaseStats(4, 4, 4, 4), 4, 4),
            },
            result.Character);
        Assert.Equal(
            [
                new LevelUpEvent(5.0, 2, new BaseStats(1, 1, 1, 1), 1, 1, 0, "戰士", 0, 0, null),
                new LevelUpEvent(5.0, 3, new BaseStats(3, 3, 3, 3), 3, 3, 0, "戰士", 0, 0, null),
            ],
            result.Events);
        Assert.Equal(12, random.Consumed);
    }

    private static readonly JobDefinition ExampleWarrior =
        JobWith(new JobGrowth(Strength: new(2, 3), Intelligence: new(0, 1), Agility: new(1, 1), Spirit: new(1, 1), MaxHealthPoints: new(40, 60), MaxManaPoints: new(2, 4)));

    // 規格 character-stats「One level as a 戰士」：戰士力量 2～3、HP 40～60、SP 2～4；
    // 骰子全取下限或全取上限，力量都只長 2 或 3，上限 350／60 → 390～410／62～64，HP、SP 回滿
    [Theory]
    [InlineData(0.0, 2, 390, 62)]
    [InlineData(0.99, 3, 410, 64)]
    public void LevelUp_OneLevelAsAWarrior(double roll, int strengthGrowth, int maxHealth, int maxMana)
    {
        var character = Novice with { Experience = 1001, BaseMaxHealthPoints = 350, BaseMaxManaPoints = 60 };

        var result = LevelUp.Apply(character, ExampleWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(roll), atSeconds: 0.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(character.Base.Strength + strengthGrowth, result.Character.Base.Strength);
        Assert.Equal((maxHealth, maxMana), (result.Character.BaseMaxHealthPoints, result.Character.BaseMaxManaPoints));
        Assert.Equal((maxHealth, maxMana), (result.Character.HealthPoints, result.Character.ManaPoints));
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

        var result = LevelUp.Apply(character, JobWith(WarriorMaximumsOnly), (_, _) => EquipmentBonus.Zero, random, atSeconds: 3.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal((410, 62), (result.Character.BaseMaxHealthPoints, result.Character.BaseMaxManaPoints));
        Assert.Equal([new LevelUpEvent(3.0, 2, new BaseStats(0, 0, 0, 0), 60, 2, 0, "戰士", 0, 0, null)], result.Events);
    }

    // 規格 character-stats「Levelling up grows the stats and the maximums」：升級後 HP、SP 回到新的上限。
    // 上限 350／60 擲 0.99 → 410／64
    [Fact]
    public void 升級後回滿到新的上限()
    {
        var character = Novice with { Experience = 1001, HealthPoints = 12, ManaPoints = 0, BaseMaxHealthPoints = 350, BaseMaxManaPoints = 60 };

        var result = LevelUp.Apply(character, JobWith(WarriorMaximumsOnly), (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.99), atSeconds: 0.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal((410, 64), (result.Character.HealthPoints, result.Character.ManaPoints));
    }

    // 升兩級到 Lv 3 才恢復有效的裝備（HP 上限 +100）也算進回滿的上限：350 + 60 + 60 + 100 = 570
    [Fact]
    public void 一次升多級回滿到最後一級含裝備的上限()
    {
        var character = Novice with { Experience = 3684, HealthPoints = 12, BaseMaxHealthPoints = 350 };

        var result = LevelUp.Apply(
            character, JobWith(WarriorMaximumsOnly), (state, _) => new EquipmentBonus(StatBonus.Zero with { MaxHealthPoints = state.Level == 3 ? 100 : 0 }),
            new ScriptedRandom(0.99), atSeconds: 0.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal((3, 570), (result.Character.Level, result.Character.HealthPoints));
    }

    // 經驗不夠升級：受傷的 HP 12 不變
    [Fact]
    public void 沒升級時不回滿()
    {
        var character = Novice with { Experience = 1000, HealthPoints = 12, ManaPoints = 0 };

        var result = LevelUp.Apply(character, JobWith(WarriorMaximumsOnly), (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.99), atSeconds: 0.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal((12, 0), (result.Character.HealthPoints, result.Character.ManaPoints));
    }

    // 嚴格大於：Exp 1000 等於 NextExp 1000，不升級、不擲骰
    [Fact]
    public void LevelUp_RequiresExpStrictlyAboveNextExp()
    {
        var range = new StatRange(1, 3);
        var job = JobWith(new JobGrowth(range, range, range, range, range, range));
        var random = new ScriptedRandom(0.5);
        var character = Novice with { Experience = 1000 };

        var result = LevelUp.Apply(character, job, (_, _) => EquipmentBonus.Zero, random, atSeconds: 0.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(character, result.Character);
        Assert.Empty(result.Events);
        Assert.Equal(0, random.Consumed);
    }

    // 規格 job-proficiency-levels「Every level-up adds proficiency to the current job」：五級門檻合計 50,000
    private static readonly JobDefinition CostedWarrior =
        JobWith(new JobGrowth(new(1, 3), new(1, 3), new(1, 3), new(1, 3), new(1, 3), new(1, 3))) with { ProficiencyLevelCosts = [10000, 10000, 10000, 10000, 10000] };

    // 回滿的上限用升級後的熟練度算：1,000 點升一級到 1,400，裝備要 1,400 點才有效（HP 上限 +100）
    [Fact]
    public void 回滿用升級後的熟練度算裝備加成()
    {
        var result = LevelUp.Apply(
            Novice with { Experience = 1001 }, CostedWarrior,
            (_, proficiency) => proficiency < 1400 ? EquipmentBonus.Zero : new EquipmentBonus(StatBonus.Zero with { MaxHealthPoints = 100 }),
            new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 1000, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(result.Character.BaseMaxHealthPoints + 100, result.Character.HealthPoints);
    }

    // 1001 > 1000 升一級；現職 1,000 點、沒有加成 → 這一級加 400
    [Fact]
    public void 每升一級加四百熟練度()
    {
        var result = LevelUp.Apply(Novice with { Experience = 1001 }, CostedWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 1000, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal([400L], result.Events.Select(levelUp => levelUp.Proficiency));
        Assert.Equal(400, result.Proficiency);
    }

    // 6979 > 1000 → Lv2 剩 5979 > 2184 → Lv3 剩 3795 > 3294 → Lv4 剩 501；三級各加 400
    [Fact]
    public void 一次升三級加一千二()
    {
        var result = LevelUp.Apply(Novice with { Experience = 6979 }, CostedWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(4, result.Character.Level);
        Assert.Equal([400L, 400L, 400L], result.Events.Select(levelUp => levelUp.Proficiency));
        Assert.Equal(1200, result.Proficiency);
    }

    // 規格「Proficiency points stop at the total of the five costs」：49,900 再升一級只加到 50,000
    [Fact]
    public void 差一百練滿只加一百()
    {
        var result = LevelUp.Apply(Novice with { Experience = 1001 }, CostedWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 49900, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal([100L], result.Events.Select(levelUp => levelUp.Proficiency));
    }

    // 已經 50,000：升兩級（3684 → Lv3）都加 0；一次升多級時逐級封頂（49,700 升兩級 → 300、0）
    [Theory]
    [InlineData(50000, 0, 0)]
    [InlineData(49700, 300, 0)]
    public void 練滿後升級加零(long current, long first, long second)
    {
        var result = LevelUp.Apply(Novice with { Experience = 3684 }, CostedWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: current, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal([first, second], result.Events.Select(levelUp => levelUp.Proficiency));
    }

    // 規格 game-api-contract「A level-up event that completes the job」：門檻 4,000／6,000／9,000／13,000／18,000，奧義不屈
    private static readonly JobDefinition MasteredWarrior =
        CostedWarrior with { ProficiencyLevelCosts = [4000, 6000, 9000, 13000, 18000], MasterySkillId = "warrior-mastery" };

    private static (long, string, int, int, string?) Proficiency(LevelUpEvent levelUp) =>
        (levelUp.Proficiency, levelUp.JobName, levelUp.ProficiencyLevelBefore, levelUp.ProficiencyLevelAfter, levelUp.MasterySkillName);

    // 3,800 加 400 → 跨過 4,000，熟練度 Lv 0 → 1
    [Fact]
    public void 事件帶熟練度等級前後()
    {
        var result = LevelUp.Apply(Novice with { Experience = 1001 }, MasteredWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 3800, jobExperienceMultiplier: 1, masterySkillName: "不屈");

        Assert.Equal([(400L, "戰士", 0, 1, (string?)null)], result.Events.Select(Proficiency));
    }

    // 49,800 升兩級：第一級加 200 練滿（4 → 5、帶奧義名稱），第二級加 0（5 → 5、沒有名稱）
    [Fact]
    public void 這一級練滿帶奧義名稱()
    {
        var result = LevelUp.Apply(Novice with { Experience = 3684 }, MasteredWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 49800, jobExperienceMultiplier: 1, masterySkillName: "不屈");

        Assert.Equal([(200L, "戰士", 4, 5, "不屈"), (0L, "戰士", 5, 5, null)], result.Events.Select(Proficiency));
    }

    [Fact]
    public void 練滿後的事件前後都是五且沒有奧義()
    {
        var result = LevelUp.Apply(Novice with { Experience = 1001 }, MasteredWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 50000, jobExperienceMultiplier: 1, masterySkillName: "不屈");

        Assert.Equal([(0L, "戰士", 5, 5, (string?)null)], result.Events.Select(Proficiency));
    }

    [Fact]
    public void 職業沒有奧義時名稱為null()
    {
        var result = LevelUp.Apply(Novice with { Experience = 1001 }, MasteredWarrior with { MasterySkillId = null }, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 49800, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal([(200L, "戰士", 4, 5, (string?)null)], result.Events.Select(Proficiency));
    }

    // 規格 elixir-buffs「proficiency of one level-up」：沒有加成、住宿 ×1.10、密藥 ×1.5、兩者都有
    [Theory]
    [InlineData(1.0, 400)]
    [InlineData(1.1, 440)]
    [InlineData(1.5, 600)]
    [InlineData(1.65, 660)]
    public void 倍率表(double multiplier, long added)
    {
        var result = LevelUp.Apply(Novice with { Experience = 1001 }, CostedWarrior, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.5), atSeconds: 0.0, proficiency: 0, jobExperienceMultiplier: multiplier, masterySkillName: null);

        Assert.Equal([added], result.Events.Select(levelUp => levelUp.Proficiency));
    }
}
