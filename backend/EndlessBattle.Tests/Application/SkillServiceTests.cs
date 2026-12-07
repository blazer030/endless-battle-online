using EndlessBattle.Application.Common;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 預設角色是戰士、2000 錢；burst lv1 要 500 錢、300 技能點
public class SkillServiceTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository characters;
    private readonly InMemoryJobProficiencyRepository proficiencies;
    private readonly InMemorySkillBookRepository skillBook;
    private readonly InMemorySkillLoadoutRepository loadout;
    private readonly SkillService service;

    public SkillServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        proficiencies = new InMemoryJobProficiencyRepository(log);
        skillBook = new InMemorySkillBookRepository(log);
        loadout = new InMemorySkillLoadoutRepository(log);
        service = new SkillService(characters, proficiencies, skillBook, loadout, Content);
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 準備角色與技能點，並清掉準備過程的紀錄
    private async Task<Character> ArrangeAsync(long skillPoints, params LearnedSkill[] learned)
    {
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        if (skillPoints > 0)
        {
            await proficiencies.AddAsync(character.Id, "warrior", 0, skillPoints, CancellationToken);
        }

        foreach (var skill in learned)
        {
            await skillBook.UpsertAsync(character.Id, skill, CancellationToken);
        }

        log.Clear();
        return character;
    }

    [Fact]
    public async Task Learn_WritesInOrder_CharacterThenProficiencyThenBook()
    {
        var character = await ArrangeAsync(skillPoints: 500);

        var overview = await service.LearnAsync(AccountId, "burst", CancellationToken);

        Assert.Equal(["update", "spend:warrior:300", "book:burst:1"], log);
        Assert.Equal(1500, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal([new JobProficiency("warrior", 0, 200)], await proficiencies.ListAsync(character.Id, CancellationToken));
        Assert.Equal(200, overview.SkillPoints);
        var burst = Assert.Single(overview.Skills, skill => skill.Id == "burst");
        Assert.Equal(1, burst.Level);
        Assert.Equal(2, burst.Next!.Level);
    }

    [Fact]
    public async Task Learn_ConflictLeavesProficiencyAndBook()
    {
        var character = await ArrangeAsync(skillPoints: 300);
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.LearnAsync(AccountId, "burst", CancellationToken));

        Assert.Empty(log);
        Assert.Equal([new JobProficiency("warrior", 0, 300)], await proficiencies.ListAsync(character.Id, CancellationToken));
        Assert.Empty(await skillBook.ListAsync(character.Id, CancellationToken));
    }

    // 最小重現：檢查時夠 300，扣除前被別的請求花到 100 → 條件式扣除拒絕，技能書不寫
    [Fact]
    public async Task Learn_Conflicts_WhenSkillPointsSpentConcurrently()
    {
        var character = await ArrangeAsync(skillPoints: 300);
        proficiencies.BeforeNextSpend = () => proficiencies.AddAsync(character.Id, "warrior", 0, -200, CancellationToken);

        await Assert.ThrowsAsync<ConflictException>(() => service.LearnAsync(AccountId, "burst", CancellationToken));

        Assert.Equal([new JobProficiency("warrior", 0, 100)], await proficiencies.ListAsync(character.Id, CancellationToken));
        Assert.Empty(await skillBook.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task Learn_DeductsNothing_WhenProficiencyInsufficient()
    {
        var character = await ArrangeAsync(skillPoints: 299);

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.LearnAsync(AccountId, "burst", CancellationToken));

        Assert.Equal(["NOT_ENOUGH_PROFICIENCY"], exception.Reasons);
        Assert.Empty(log);
        Assert.Equal(2000, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal([new JobProficiency("warrior", 0, 299)], await proficiencies.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task Learn_RejectsUnknownSkill()
    {
        await ArrangeAsync(skillPoints: 300);

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => service.LearnAsync(AccountId, "no-such-skill", CancellationToken));

        Assert.Equal(["SKILL_UNKNOWN"], invalid.Reasons);
        Assert.Empty(log);
    }

    [Fact]
    public async Task Learn_Throws_WhenNoCharacter() =>
        await Assert.ThrowsAsync<NotFoundException>(() => service.LearnAsync(AccountId, "burst", CancellationToken));

    [Fact]
    public async Task Learn_Throws_WhenNoCharacter_EvenIfSkillUnknown() =>
        await Assert.ThrowsAsync<NotFoundException>(() => service.LearnAsync(AccountId, "no-such-skill", CancellationToken));

    // 效果文字取目前等級的數值：burst 升到 lv2 → 機率 50%、SP 8、物理傷害 +2%；下一級是 lv3
    [Fact]
    public async Task Learn_RaisingAnActive_UpdatesItsSummary()
    {
        await ArrangeAsync(600, new LearnedSkill("burst", 1));

        var overview = await service.LearnAsync(AccountId, "burst", CancellationToken);

        var burst = Assert.Single(overview.Skills, skill => skill.Id == "burst");
        Assert.Equal(
            (2, "機率 50%｜消耗 SP 8｜自己物理傷害 +2%，3 回合", "機率 60%｜消耗 SP 11｜自己物理傷害 +3%，3 回合"),
            (burst.Level, burst.Summary, burst.Next!.Summary));
    }

    [Fact]
    public async Task SetSlots_StoresRequestedSlotsInOrder()
    {
        var character = await ArrangeAsync(0, new LearnedSkill("burst", 1), new LearnedSkill("iron-skin", 2));

        var overview = await service.SetSlotsAsync(
            AccountId, [new SkillSlot(4, "iron-skin"), new SkillSlot(1, "burst")], CancellationToken);

        IReadOnlyList<SkillSlot> expected = [new SkillSlot(1, "burst"), new SkillSlot(4, "iron-skin")];
        Assert.Equal(expected, await loadout.ListAsync(character.Id, CancellationToken));
        Assert.Equal(expected, overview.Slots);
    }

    [Fact]
    public async Task SetSlots_RejectsInvalidLoadoutWithoutWriting()
    {
        var character = await ArrangeAsync(0, new LearnedSkill("burst", 1));
        await loadout.ReplaceAsync(character.Id, [new SkillSlot(1, "burst")], CancellationToken);
        log.Clear();

        var exception = await Assert.ThrowsAsync<InputValidationException>(() =>
            service.SetSlotsAsync(AccountId, [new SkillSlot(4, "burst"), new SkillSlot(2, "iron-skin")], CancellationToken));

        Assert.Equal(["ACTIVE_IN_PASSIVE_SLOT", "NOT_LEARNED"], exception.Reasons);
        Assert.Empty(log);
        Assert.Equal([new SkillSlot(1, "burst")], await loadout.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task SetSlots_ConflictLeavesSlots()
    {
        var character = await ArrangeAsync(0, new LearnedSkill("burst", 1));
        await loadout.ReplaceAsync(character.Id, [new SkillSlot(1, "burst")], CancellationToken);
        log.Clear();
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.SetSlotsAsync(AccountId, [], CancellationToken));

        Assert.Empty(log);
        Assert.Equal([new SkillSlot(1, "burst")], await loadout.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task SetSlots_BumpsCharacterVersion()
    {
        var character = await ArrangeAsync(0, new LearnedSkill("burst", 1));

        await service.SetSlotsAsync(AccountId, [new SkillSlot(1, "burst")], CancellationToken);

        Assert.Equal(["update", "loadout"], log);
        Assert.Equal(character.Version + 1, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Version);
    }

    // 目前職業的技能全部列出（含未學）；其他職業的技能只列已學的
    [Fact]
    public async Task Get_ListsCurrentJobSkillsAndLearnedOthers()
    {
        await ArrangeAsync(300, new LearnedSkill("combo", 2));

        var overview = await service.GetAsync(AccountId, CancellationToken);

        Assert.Equal("warrior", overview.JobId);
        Assert.Equal(300, overview.SkillPoints);
        Assert.Equal(["burst", "iron-skin", "combo"], overview.Skills.Select(skill => skill.Id));
        var burst = overview.Skills[0];
        Assert.Equal(0, burst.Level);
        Assert.Equal(5, burst.MaxLevel);
        Assert.Null(burst.Summary);
        Assert.Equal(new NextLevelView(1, 500, 300, "機率 40%｜消耗 SP 5｜自己物理傷害 +1%，3 回合", true, true, true), burst.Next);
        Assert.True(burst.TaughtByCurrentJob);
        var combo = overview.Skills[2];
        Assert.Equal(2, combo.Level);
        Assert.Equal("機率 50%｜消耗 SP 8｜物理連擊 3 次，3 回合、自己物理傷害 -2%，3 回合", combo.Summary);
        Assert.False(combo.TaughtByCurrentJob);
        Assert.False(combo.Next!.EnoughProficiency);
        Assert.False(combo.Next.EnoughMoney);
        Assert.False(combo.Next.CanLearn);
    }

    // 效果文字取目前等級：治癒 lv1 是 HP 低於 50%、冷卻 4；下一級也帶冷卻；未學的硬甲沒有目前等級的文字
    [Fact]
    public async Task Get_ShowsSummaryOfCurrentLevel()
    {
        await ArrangeAsync(0, new LearnedSkill("heal", 1), new LearnedSkill("burst", 1));

        var overview = await service.GetAsync(AccountId, CancellationToken);

        var heal = Assert.Single(overview.Skills, skill => skill.Id == "heal");
        Assert.Equal("HP 低於 50%｜消耗 SP 5｜回復 HP 智力×100%，1 回合｜冷卻 4 回合", heal.Summary);
        Assert.EndsWith("｜冷卻 4 回合", heal.Next!.Summary);
        Assert.Equal(SkillTiming.BeforeAttack, heal.Timing);
        Assert.Null(Assert.Single(overview.Skills, skill => skill.Id == "iron-skin").Summary);
    }

    // ── 規格 skill-learning：正式內容的戰士（job-6）技能 ──
    private static readonly JsonGameContent RealContent = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private SkillService RealService() => new(characters, proficiencies, skillBook, loadout, RealContent);

    // 準備正式內容的戰士：金錢與各職業的技能點、已學技能
    private async Task<Character> ArrangeWarriorAsync(long money, IReadOnlyDictionary<string, long> skillPoints, params LearnedSkill[] learned)
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-6", Money = money }, CancellationToken);
        foreach (var (jobId, points) in skillPoints)
        {
            await proficiencies.AddAsync(character.Id, jobId, 0, points, CancellationToken);
        }

        foreach (var skill in learned)
        {
            await skillBook.UpsertAsync(character.Id, skill, CancellationToken);
        }

        log.Clear();
        return character;
    }

    // 規格「Current job skills come first」
    [Fact]
    public async Task Get_CurrentJobSkillsComeFirst()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long>(), new LearnedSkill("skill-11", 2), new LearnedSkill("skill-1", 1));

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        Assert.Equal(["skill-1", "skill-61", "skill-71", "skill-77", "skill-11"], overview.Skills.Select(skill => skill.Id));
        Assert.False(overview.Skills[4].TaughtByCurrentJob);
    }

    // 規格「Learning the first level」：爆氣 Lv1 花 500 金錢、35 技能點，熟練度不動
    [Fact]
    public async Task Learn_FirstLevelSpendsMoneyAndSkillPoints()
    {
        var character = await ArrangeWarriorAsync(1000, new Dictionary<string, long> { ["job-6"] = 100 });

        var overview = await RealService().LearnAsync(AccountId, "skill-1", CancellationToken);

        Assert.Equal(1, Assert.Single(overview.Skills, skill => skill.Id == "skill-1").Level);
        Assert.Equal(500, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal([new JobProficiency("job-6", 0, 65)], await proficiencies.ListAsync(character.Id, CancellationToken));
    }

    // 規格「Learning the next level」：爆氣 Lv2 花 2,000 金錢、235 技能點
    [Fact]
    public async Task Learn_NextLevelSpendsMoneyAndSkillPoints()
    {
        var character = await ArrangeWarriorAsync(5000, new Dictionary<string, long> { ["job-6"] = 300 }, new LearnedSkill("skill-1", 1));

        var overview = await RealService().LearnAsync(AccountId, "skill-1", CancellationToken);

        Assert.Equal(2, Assert.Single(overview.Skills, skill => skill.Id == "skill-1").Level);
        Assert.Equal(3000, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal(65, Assert.Single(await proficiencies.ListAsync(character.Id, CancellationToken)).SkillPoints);
    }

    // 規格「Every reason in order」的前三列（目前職業）；被拒時什麼都不變
    [Theory]
    [InlineData("skill-11", 1_000_000L, 100_000L, 0, "WRONG_JOB")]
    [InlineData("skill-61", 0L, 0L, 2, "PREREQUISITE,NOT_ENOUGH_PROFICIENCY,NOT_ENOUGH_MONEY")]
    [InlineData("skill-1", 0L, 100_000L, 10, "MAX_LEVEL")]
    public async Task Learn_ReasonsExampleTable(string skillId, long money, long skillPoints, int burstLevel, string reasons)
    {
        LearnedSkill[] learned = burstLevel > 0 ? [new LearnedSkill("skill-1", burstLevel)] : [];
        var character = await ArrangeWarriorAsync(money, new Dictionary<string, long> { ["job-6"] = skillPoints }, learned);

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => RealService().LearnAsync(AccountId, skillId, CancellationToken));

        Assert.Equal(reasons.Split(','), invalid.Reasons);
        Assert.Empty(log);
        Assert.Equal(money, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal(skillPoints, Assert.Single(await proficiencies.ListAsync(character.Id, CancellationToken)).SkillPoints);
        Assert.Equal(learned, await skillBook.ListAsync(character.Id, CancellationToken));
    }

    // 規格「Every reason in order」的後幾列：用以前的職業、未知職業
    [Fact]
    public async Task Learn_PreviousJobNotLearnedIsRejected()
    {
        await ArrangeWarriorAsync(1_000_000, new Dictionary<string, long> { ["job-6"] = 100_000, ["job-7"] = 100_000 }, new LearnedSkill("skill-11", 3));

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => RealService().LearnAsync(AccountId, "skill-66", "job-7", CancellationToken));

        Assert.Equal(["NOT_LEARNED"], invalid.Reasons);
        Assert.Empty(log);
    }

    [Fact]
    public async Task Learn_JobNeverHeldOnlyWrongJob()
    {
        await ArrangeWarriorAsync(1_000_000, new Dictionary<string, long> { ["job-6"] = 100_000 });

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => RealService().LearnAsync(AccountId, "skill-21", "job-8", CancellationToken));

        Assert.Equal(["WRONG_JOB"], invalid.Reasons);
        Assert.Empty(log);
    }

    [Fact]
    public async Task Learn_UnknownSkillInRealContent()
    {
        await ArrangeWarriorAsync(1_000_000, new Dictionary<string, long> { ["job-6"] = 100_000 });

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => RealService().LearnAsync(AccountId, "skill-9999", CancellationToken));

        Assert.Equal(["SKILL_UNKNOWN"], invalid.Reasons);
        Assert.Empty(log);
    }

    [Fact]
    public async Task Learn_UnknownJob()
    {
        await ArrangeWarriorAsync(1_000_000, new Dictionary<string, long> { ["job-6"] = 100_000 });

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => RealService().LearnAsync(AccountId, "skill-1", "job-9999", CancellationToken));

        Assert.Equal(["JOB_UNKNOWN"], invalid.Reasons);
        Assert.Empty(log);
    }

    // 不帶職業或帶目前職業都用目前職業
    [Fact]
    public async Task Learn_CurrentJobIdSameAsNone()
    {
        await ArrangeWarriorAsync(1000, new Dictionary<string, long> { ["job-6"] = 100 });

        await RealService().LearnAsync(AccountId, "skill-1", "job-6", CancellationToken);

        Assert.Equal(["update", "spend:job-6:35", "book:skill-1:1"], log);
    }

    // 規格「Upgrading a previous job's skill」：扣術士的技能點，戰士的不動，仍是戰士
    [Fact]
    public async Task Learn_PreviousJobSpendsThatJobsSkillPoints()
    {
        var character = await ArrangeWarriorAsync(3000, new Dictionary<string, long> { ["job-6"] = 50, ["job-7"] = 300 }, new LearnedSkill("skill-11", 1));

        await RealService().LearnAsync(AccountId, "skill-11", "job-7", CancellationToken);

        var updated = (await characters.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal(1000, updated.Money);
        Assert.Equal("job-6", updated.JobId);
        Assert.Equal([new JobProficiency("job-6", 0, 50), new JobProficiency("job-7", 0, 65)], await proficiencies.ListAsync(character.Id, CancellationToken));
        Assert.Contains(new LearnedSkill("skill-11", 2), await skillBook.ListAsync(character.Id, CancellationToken));
    }

    // 規格「A previous job's skill points are not enough」：戰士的技能點夠也不行
    [Fact]
    public async Task Learn_PreviousJobNotEnoughSkillPoints()
    {
        await ArrangeWarriorAsync(1_000_000, new Dictionary<string, long> { ["job-6"] = 100_000, ["job-7"] = 100 }, new LearnedSkill("skill-11", 1));

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => RealService().LearnAsync(AccountId, "skill-11", "job-7", CancellationToken));

        Assert.Equal(["NOT_ENOUGH_PROFICIENCY"], invalid.Reasons);
        Assert.Empty(log);
    }

    // ── 規格「Skill overview lists each held job's skills」 ──
    [Fact]
    public async Task Jobs_PreviousJobListsOnlyLearned()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long> { ["job-6"] = 10, ["job-7"] = 1882 }, new LearnedSkill("skill-11", 3));

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        Assert.Equal(["job-6", "job-7"], overview.Jobs.Select(job => job.JobId));
        var warrior = overview.Jobs[0];
        Assert.Equal(("戰士", 1, true, 10L), (warrior.JobName, warrior.Tier, warrior.Current, warrior.SkillPoints));
        Assert.Equal(["skill-1", "skill-61", "skill-71", "skill-77"], warrior.Skills.Select(skill => skill.Id));
        var sorcerer = overview.Jobs[1];
        Assert.Equal(("術士", false, 1882L), (sorcerer.JobName, sorcerer.Current, sorcerer.SkillPoints));
        Assert.Equal(["skill-11"], sorcerer.Skills.Select(skill => skill.Id));
    }

    // 目前職業的技能點是 0，以前職業的技能點夠 → 以前職業那份可以升級
    [Fact]
    public async Task Jobs_EachJobJudgesWithItsOwnSkillPoints()
    {
        await ArrangeWarriorAsync(1_000_000, new Dictionary<string, long> { ["job-6"] = 0, ["job-7"] = 5000 }, new LearnedSkill("skill-11", 1));

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        var next = Assert.Single(overview.Jobs[1].Skills).Next!;
        Assert.True(next.EnoughSkillPoints);
        Assert.True(next.CanLearn);
        Assert.False(overview.Jobs[0].Skills[0].Next!.EnoughSkillPoints);
    }

    [Fact]
    public async Task Jobs_HeldJobWithoutLearnedSkillsIsEmpty()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long> { ["job-8"] = 10 });

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        Assert.Equal(["job-6", "job-8"], overview.Jobs.Select(job => job.JobId));
        Assert.Empty(overview.Jobs[1].Skills);
    }

    // 爆氣 Lv1 的目前列與 Lv2 的下一級列；未學的技能沒有目前列；目前職業沒有熟練度紀錄時技能點 0
    [Fact]
    public async Task Jobs_RowsOfCurrentAndNextLevel()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long>(), new LearnedSkill("skill-1", 1));

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        var warrior = Assert.Single(overview.Jobs);
        Assert.Equal(0, warrior.SkillPoints);
        var burst = warrior.Skills[0];
        Assert.Equal(["機率 40%", "SP 2", "自己物理傷害 +1%，3 回合"], burst.Rows!.Select(row => row.Text));
        Assert.Equal((2, 2000L, 235L), (burst.Next!.Level, burst.Next.Money, burst.Next.SkillPoints));
        Assert.Equal(["機率 50%", "SP 4", "自己物理傷害 +2%，3 回合"], burst.Next.Rows.Select(row => row.Text));
        Assert.Null(warrior.Skills[1].Rows);
        Assert.Equal(new SkillPrerequisiteCheckView("skill-1", "爆氣", 3, false), warrior.Skills[1].Prerequisite);
    }
}
