using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-tamer-skills：job-17 馴獸師與牠教的三招、奧義（正式內容）
public class TierTwoTamerContentTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static StatWeights Weights(double strength = 0, double intelligence = 0, double agility = 0, double spirit = 0) =>
        new(strength, intelligence, agility, spirit);

    // 名稱改成馴獸師、轉職條件是樂手 Lv 3 再盜賊 Lv 3；其他照原本
    [Fact]
    public void Job17_IsTheTamerAndKeepsItsValues()
    {
        var job = Content.GetJob("job-17");

        Assert.Equal(("馴獸師", 2, "job-9", BaseStat.Spirit, (JobStartingValues?)null), (job.Name, job.Tier, job.ParentId, job.MainStat, job.Starting));
        Assert.Equal([new ProficiencyRequirement("job-9", 3), new ProficiencyRequirement("job-8", 3)], job.ProficiencyRequirements);
        Assert.Empty(job.StatRequirements);
        Assert.Equal(
            new JobGrowth(new StatRange(2, 2), new StatRange(1, 2), new StatRange(1, 1), new StatRange(3, 4), new StatRange(40, 60), new StatRange(6, 10)),
            job.Growth);
        Assert.Equal(new JobDamage(new DamageWeights(0.8, 0, 0, 0.9), 0.6, 0.4, 70) { NormalAttack = NormalAttack.Both }, job.Damage);
        Assert.Equal(
            new CombatWeights(
                Hit: Weights(spirit: 0.3, agility: 0.7),
                Evasion: Weights(agility: 1),
                PhysicalCritical: Weights(agility: 1),
                MagicCritical: Weights(intelligence: 1),
                PhysicalCriticalResistance: Weights(strength: 1),
                MagicCriticalResistance: Weights(spirit: 1),
                MagicResistance: Weights(spirit: 1),
                StatusResistance: Weights(spirit: 1.15),
                PhysicalArmor: Weights(strength: 0.2),
                MagicArmor: Weights(spirit: 0.25)),
            job.CombatWeights);
        Assert.Equal(new JobCriticalDamage(150, 130), job.CriticalDamage);
        Assert.Equal([new JobBonus(JobBonusTarget.Spirit, JobBonusKind.Percent, 10), new JobBonus(JobBonusTarget.Strength, JobBonusKind.Percent, 5)], job.Bonuses);
        Assert.Equal([4000, 6000, 9000, 13000, 18000], job.ProficiencyLevelCosts);
        Assert.Equal(Enumerable.Repeat(new JobBonus(JobBonusTarget.StatusResistance, JobBonusKind.Flat, 10), 5), job.ProficiencyLevelBonuses);
        Assert.Equal("skill-612", job.MasterySkillId);
    }

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    private static readonly SkillCondition ChanceAll = new(SkillConditionKind.Chance, 100);

    // 規格「夾擊 by level」
    [Theory]
    [InlineData(1, 12, 5, 90, 80)]
    [InlineData(2, 13, 5, 94, 84)]
    [InlineData(3, 14, 5, 99, 89)]
    [InlineData(4, 15, 5, 103, 93)]
    [InlineData(5, 16, 5, 108, 98)]
    [InlineData(6, 17, 4, 112, 102)]
    [InlineData(7, 18, 4, 117, 107)]
    [InlineData(8, 19, 4, 121, 111)]
    [InlineData(9, 20, 4, 126, 116)]
    [InlineData(10, 21, 4, 130, 120)]
    public void Skill781_HasTheValuesOfEveryLevel(int number, int skillPoints, int cooldown, double strikePercent, double assistPercent)
    {
        var skill = Content.GetSkill("skill-781");
        var level = skill.LevelAt(number);

        Assert.Equal(("夾擊", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([ChanceAll], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Null(level.StrikeDelayRounds);
        var strike = Assert.Single(level.Strikes);
        Assert.Equal((StrikeSource.PhysicalDamage, (double?)strikePercent, 1, (DamageType?)DamageType.Physical), (strike.Source, strike.Percent, strike.Hits, strike.DamageType));
        Assert.Empty(strike.Modifiers);
        Assert.Empty(strike.OnHit);
        Assert.Equal(
            [
                new PetAssistEffect(assistPercent, number >= 5 ? true : null, number == 10 ? new PetAssistBonus(50, 30) : null),
                new PetEntryEffect(Rolled: true) { When = SkillEffectWhen.AnyStrikeHit },
            ],
            level.Effects);
    }

    // 規格「呼喚 by level」
    [Theory]
    [InlineData(1, 18, 6, 15)]
    [InlineData(2, 19, 6, 17)]
    [InlineData(3, 21, 6, 18)]
    [InlineData(4, 22, 6, 20)]
    [InlineData(5, 23, 6, 22)]
    [InlineData(6, 25, 5, 23)]
    [InlineData(7, 26, 5, 25)]
    [InlineData(8, 27, 5, 27)]
    [InlineData(9, 29, 5, 28)]
    [InlineData(10, 30, 5, 30)]
    public void Skill782_HasTheValuesOfEveryLevel(int number, int skillPoints, int cooldown, double restorePercent)
    {
        var skill = Content.GetSkill("skill-782");
        var level = skill.LevelAt(number);

        Assert.Equal(("呼喚", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 50)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Empty(level.Strikes);
        List<SkillEffect> effects = [new PetRestoreEffect(restorePercent), new PetEntryEffect(Rolled: false)];
        if (number >= 5)
        {
            effects.Add(new PetAlwaysActsEffect(3));
        }

        if (number == 10)
        {
            effects.Add(new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 25, null, null, 1));
            effects.Add(new StatChangeEffect(SkillTarget.Pet, SkillStat.MagicDamage, 25, null, null, 1));
        }

        Assert.Equal(effects, level.Effects);
    }

    // 規格「默契 by level」
    [Theory]
    [InlineData(1, 5000, 10)]
    [InlineData(2, 40000, 15)]
    [InlineData(3, 180000, 20)]
    [InlineData(4, 520000, 25)]
    [InlineData(5, 1200000, 30)]
    public void Skill783_HasTheValuesOfEveryLevel(int number, long money, double percent)
    {
        var skill = Content.GetSkill("skill-783");
        var level = skill.LevelAt(number);

        Assert.Equal(("默契", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0), (level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
        List<SkillEffect> effects =
        [
            new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, percent, null, null, 0),
            new StatChangeEffect(SkillTarget.Pet, SkillStat.MagicDamage, percent, null, null, 0),
        ];
        if (number == 5)
        {
            effects.Add(new StatChangeEffect(SkillTarget.Pet, SkillStat.EntryRate, null, 10, null, 0));
        }

        Assert.Equal(effects, level.Effects);
    }

    // 規格「不離不棄」：被動、輔助、1 級、金額 0、沒有條件與消耗、冷卻 0；一個效果：寵物回場 1 次、30%
    [Fact]
    public void Skill612_IsTheMasterySkill()
    {
        var skill = Content.GetSkill("skill-612");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("不離不棄", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 1), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((1, 0L, 0), (level.Level, level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal([new PetReviveEffect(1, 30)], level.Effects);
    }

    // 四招的介紹（Claude 擬的，規格沒有寫）
    [Theory]
    [InlineData("skill-781", "自己先出手，寵物緊跟著撲上去補一下。")]
    [InlineData("skill-782", "吹響呼喚的哨音，把寵物叫回身邊；已經在場就替牠治傷。")]
    [InlineData("skill-783", "和寵物心意相通，牠的每一擊都更有力。")]
    [InlineData("skill-612", "寵物倒下時不肯放棄，一場戰鬥裡能讓牠再站起來一次。")]
    public void The_four_skills_have_their_descriptions(string skillId, string description) =>
        Assert.Equal(description, Content.GetSkill(skillId).Description);

    // 規格 skill-effects「Effect text describes the tamer parts」：正式內容的效果文字
    [Theory]
    [InlineData("skill-781", 1, "寵物在場時追擊 80% 普通攻擊的傷害、任一下命中後 擲一次寵物登場")]
    [InlineData("skill-781", 10, "寵物在場時追擊 120% 普通攻擊的傷害（必定命中、寵物 HP 高於 50% 時傷害 +30%）")]
    [InlineData("skill-782", 1, "寵物不在場或寵物 HP 低於 50%")]
    [InlineData("skill-782", 5, "回復寵物 HP 最大值×22%、寵物登場、寵物必定行動，3 回合")]
    [InlineData("skill-783", 5, "寵物物理傷害 +30%、寵物魔法傷害 +30%、寵物登場率 +10%")]
    [InlineData("skill-612", 1, "寵物倒下時以最大 HP 的 30% 回到場上（每場 1 次）")]
    public void The_effect_text_describes_the_parts(string skillId, int level, string text) =>
        Assert.Contains(text, SkillSummary.Of(Content.GetSkill(skillId).LevelAt(level)));

    // 規格「job-17 is 馴獸師 and teaches three skills」：只教這三招、沒有前置技能，其他職業不教；奧義是不離不棄
    [Fact]
    public void Job17_TeachesExactlyTheThreeSkills()
    {
        Assert.Equal(["skill-781", "skill-782", "skill-783"], Content.SkillsOf("job-17").Select(skill => skill.Id));
        Assert.Equal(["夾擊", "呼喚", "默契"], Content.SkillsOf("job-17").Select(skill => skill.Name));
        Assert.All(Content.SkillsOf("job-17"), skill => Assert.Null(skill.Prerequisite));
        Assert.All(Content.AllJobs.Where(job => job.Id != "job-17"),
            job => Assert.DoesNotContain(Content.SkillsOf(job.Id), skill => skill.Id is "skill-781" or "skill-782" or "skill-783"));
        Assert.Equal("不離不棄", Content.GetSkill(Content.GetJob("job-17").MasterySkillId!).Name);
    }

    // 同一條：舊的三招還在內容裡、不再由任何職業教；skill-314 仍是武器附帶的技能；這個變更沒有動任務（當時 317 個；之後中央大陸怪物重做移出 42 個）
    [Fact]
    public void The_old_skills_stay_and_the_missions_are_untouched()
    {
        foreach (var id in new[] { "skill-314", "skill-500", "skill-588" })
        {
            Assert.Equal(id, Content.GetSkill(id).Id);
            Assert.All(Content.AllJobs, job => Assert.DoesNotContain(Content.SkillsOf(job.Id), skill => skill.Id == id));
        }

        Assert.Contains(Content.AllItems, item => item.WeaponSkill?.SkillId == "skill-314");
        Assert.Equal(317 - 42, Content.AllMissions.Count);
    }
}
