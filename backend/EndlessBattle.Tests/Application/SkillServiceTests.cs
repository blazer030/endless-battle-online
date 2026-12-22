using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 預設角色是戰士、2000 錢；burst lv1 要 500 錢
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
    private readonly FakeClock clock = new(Now);
    private readonly AdventureService adventure;
    private readonly InMemoryUnitOfWork unitOfWork;
    private readonly SkillService service;

    public SkillServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        proficiencies = new InMemoryJobProficiencyRepository(log);
        skillBook = new InMemorySkillBookRepository(log);
        loadout = new InMemorySkillLoadoutRepository(log);
        var inventory = new InMemoryInventoryRepository();
        unitOfWork = new InMemoryUnitOfWork(characters, proficiencies, inventory);
        adventure = new AdventureService(
            characters, proficiencies, skillBook, loadout, inventory, new InMemoryEquipmentRepository(inventory), new InMemoryMissionRepository(),
            new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(),
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), Content, clock, new ZeroRandomFactory(), unitOfWork);
        service = WithContent(Content);
    }

    private SkillService WithContent(JsonGameContent content) => new(characters, proficiencies, skillBook, loadout, content, adventure, unitOfWork);

    // 擲骰全 0：技能必定施放
    private sealed class ZeroRandomFactory : IRandomSourceFactory
    {
        public IRandomSource Create() => new ScriptedRandom(0.0);
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 準備角色與戰士熟練度，並清掉準備過程的紀錄
    private async Task<Character> ArrangeAsync(long proficiency, params LearnedSkill[] learned)
    {
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        if (proficiency > 0)
        {
            await proficiencies.AddAsync(character.Id, "warrior", proficiency, CancellationToken);
        }

        foreach (var skill in learned)
        {
            await skillBook.UpsertAsync(character.Id, skill, CancellationToken);
        }

        log.Clear();
        return character;
    }

    [Fact]
    public async Task Learn_WritesInOrder_CharacterThenBook()
    {
        var character = await ArrangeAsync(proficiency: 500);

        var overview = await service.LearnAsync(AccountId, "burst", CancellationToken);

        Assert.Equal(["update", "book:burst:1"], log);
        Assert.Equal(1500, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal([new JobProficiency("warrior", 500)], await proficiencies.ListAsync(character.Id, CancellationToken));
        var burst = Assert.Single(overview.Skills, skill => skill.Id == "burst");
        Assert.Equal(1, burst.Level);
        Assert.Equal(2, burst.Next!.Level);
    }

    [Fact]
    public async Task Learn_ConflictLeavesProficiencyAndBook()
    {
        var character = await ArrangeAsync(proficiency: 300);
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.LearnAsync(AccountId, "burst", CancellationToken));

        Assert.Empty(log);
        Assert.Equal([new JobProficiency("warrior", 300)], await proficiencies.ListAsync(character.Id, CancellationToken));
        Assert.Empty(await skillBook.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task Learn_RejectsUnknownSkill()
    {
        await ArrangeAsync(proficiency: 300);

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
            (2, "機率 50%｜消耗 SP 8｜自己物理傷害 +2%，3 回合｜冷卻 6 回合", "機率 60%｜消耗 SP 11｜自己物理傷害 +3%，3 回合｜冷卻 6 回合"),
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

    // 規格 skill-learning「Battles after the change use the new slots」：欄位 1 裝著爆氣、等待在 60 秒前結束的角色換欄位，
    // 時鐘撥到等待結束再推進，只開那一場：清空欄位 1 時不施放爆氣，不換（照樣裝爆氣）的對照組會施放
    [Theory]
    [InlineData(true, 0)]
    [InlineData(false, 1)]
    public async Task SetSlots_BattlesAfterTheChangeUseTheNewSlots(bool clearSlot, int skillsCast)
    {
        var character = await ArrangeAsync(0, new LearnedSkill("burst", 1));
        await loadout.ReplaceAsync(character.Id, [new SkillSlot(1, "burst")], CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(60));

        await service.SetSlotsAsync(AccountId, clearSlot ? [] : [new SkillSlot(1, "burst")], CancellationToken);
        var settledAt = (await characters.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt;
        if (settledAt > clock.UtcNow)
        {
            clock.Advance(settledAt - clock.UtcNow);
        }

        var opened = await adventure.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((1, skillsCast), (opened.Summary.Fights, opened.Summary.SkillsCast));
    }

    // 規格 skill-learning「Idle time before the change is fought with the old slots」：等待在 60 秒前結束、欄位 1 裝爆氣的角色清空欄位 1：
    // 那 60 秒照裝著爆氣結算——跟同一時刻、欄位沒動、只做結算的對照角色結果相同
    [Fact]
    public async Task SetSlots_IdleTimeBeforeTheChangeIsFoughtWithTheOldSlots()
    {
        var character = await ArrangeAsync(0, new LearnedSkill("burst", 1));
        await loadout.ReplaceAsync(character.Id, [new SkillSlot(1, "burst")], CancellationToken);
        var control = await characters.AddAsync(TestCharacters.Default(AccountId + 1, "對照者", 1, 1, Now), CancellationToken);
        await skillBook.UpsertAsync(control.Id, new LearnedSkill("burst", 1), CancellationToken);
        await loadout.ReplaceAsync(control.Id, [new SkillSlot(1, "burst")], CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(60));

        await service.SetSlotsAsync(AccountId, [], CancellationToken);
        var expected = (await adventure.SettleAsync(AccountId + 1, CancellationToken)).Character;

        var stored = (await characters.FindByAccountAsync(AccountId, CancellationToken))!;
        // 對照角色那 60 秒打倒 5 隻測試雪精（經驗 14），比對的不是兩個 0
        Assert.Equal(5 * 14, expected.Experience);
        Assert.Equal(
            (expected.Experience, expected.Money, expected.HealthPoints, expected.ManaPoints, expected.LastSettledAt),
            (stored.Experience, stored.Money, stored.HealthPoints, stored.ManaPoints, stored.LastSettledAt));
        Assert.Empty(await loadout.ListAsync(character.Id, CancellationToken));
    }

    // 規格 skill-learning「An invalid request settles nothing」：等待在 60 秒前結束的角色裝沒學過的技能：被拒絕，結算點不變、什麼都不寫
    [Fact]
    public async Task SetSlots_InvalidRequestSettlesNothing()
    {
        await ArrangeAsync(0);
        clock.Advance(TimeSpan.FromSeconds(60));

        await Assert.ThrowsAsync<InputValidationException>(() => service.SetSlotsAsync(AccountId, [new SkillSlot(1, "burst")], CancellationToken));

        Assert.Equal(Now, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt);
        Assert.Empty(log);
    }

    // 規格 skill-learning「Nothing to settle」：結算點在 4 秒後（間隔還沒走完）的角色換欄位：欄位存下，結算點與存下的等待不變
    [Fact]
    public async Task SetSlots_WithNothingToSettleKeepsTheWait()
    {
        var wait = new SavedWait("interval", 5, null, null, null);
        var character = await ArrangeAsync(0, new LearnedSkill("burst", 1));
        await characters.UpdateAsync(character with { LastSettledAt = Now.AddSeconds(4), SavedWait = wait }, CancellationToken);
        log.Clear();

        await service.SetSlotsAsync(AccountId, [new SkillSlot(1, "burst")], CancellationToken);

        var stored = (await characters.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((Now.AddSeconds(4), wait), (stored.LastSettledAt, stored.SavedWait));
        Assert.Equal([new SkillSlot(1, "burst")], await loadout.ListAsync(character.Id, CancellationToken));
        Assert.Equal(["update", "loadout"], log);
    }

    // 結算（等待在 60 秒前結束，會寫入角色）與存欄位之間，別的請求改了角色：存欄位以結算後的版本寫入 → 409，欄位不變
    [Fact]
    public async Task SetSlots_ConflictsWhenTheCharacterChangesAfterSettling()
    {
        var character = await ArrangeAsync(0, new LearnedSkill("burst", 1));
        await loadout.ReplaceAsync(character.Id, [new SkillSlot(1, "burst")], CancellationToken);
        log.Clear();
        clock.Advance(TimeSpan.FromSeconds(60));
        characters.BeforeNextUpdate = () => characters.BeforeNextUpdate = () =>
        {
            var current = characters.FindByAccountAsync(AccountId, CancellationToken).GetAwaiter().GetResult()!;
            characters.UpdateAsync(current with { Money = current.Money + 1 }, CancellationToken).GetAwaiter().GetResult();
        };

        await Assert.ThrowsAsync<ConflictException>(() => service.SetSlotsAsync(AccountId, [], CancellationToken));

        Assert.Equal([new SkillSlot(1, "burst")], await loadout.ListAsync(character.Id, CancellationToken));
        Assert.DoesNotContain("loadout", log);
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
        Assert.Equal(["burst", "iron-skin", "combo"], overview.Skills.Select(skill => skill.Id));
        var burst = overview.Skills[0];
        Assert.Equal(0, burst.Level);
        Assert.Equal(5, burst.MaxLevel);
        Assert.Null(burst.Summary);
        Assert.Equal(new NextLevelView(1, 500, "機率 40%｜消耗 SP 5｜自己物理傷害 +1%，3 回合｜冷卻 6 回合", true, true), burst.Next);
        Assert.True(burst.TaughtByCurrentJob);
        var combo = overview.Skills[2];
        Assert.Equal(2, combo.Level);
        Assert.Equal("機率 50%｜消耗 SP 8｜物理連擊 3 次，1 回合、自己物理傷害 -2%，1 回合｜冷卻 4 回合", combo.Summary);
        Assert.False(combo.TaughtByCurrentJob);
        Assert.False(combo.Next!.EnoughMoney);
        Assert.False(combo.Next.CanLearn);
    }

    // 效果文字取目前等級：治癒 lv1 是 HP 低於 50%、冷卻 4；下一級也帶冷卻；未學的硬甲沒有目前等級的文字
    [Fact]
    public async Task Get_ShowsSummaryOfCurrentLevel()
    {
        await ArrangeAsync(0, new LearnedSkill("heal", 1), new LearnedSkill("burst", 1));

        var overview = await service.GetAsync(AccountId, CancellationToken);

        var heal = Assert.Single(overview.Skills, skill => skill.Id == "heal");
        Assert.Equal("HP 低於 50%｜消耗 SP 5｜回復 HP 智力×100%，1 回合｜冷卻 3 回合", heal.Summary);
        Assert.EndsWith("｜冷卻 3 回合", heal.Next!.Summary);
        Assert.Equal(SkillTiming.BeforeAttack, heal.Timing);
        Assert.Null(Assert.Single(overview.Skills, skill => skill.Id == "iron-skin").Summary);
    }

    // 規格 skill-learning「A skill no job teaches」：任務送的技能沒有職業教（測試內容複製一份 burst 改成 gift，不寫進 job-skills.json），
    // 已學 Lv1、2000 錢 → Lv2
    [Fact]
    public async Task 沒有職業教的已學技能可以升()
    {
        var directory = Directory.CreateTempSubdirectory("ebo-skill-content-");
        try
        {
            foreach (var file in Directory.GetFiles(Path.Combine(AppContext.BaseDirectory, "TestContent")))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            var skillsPath = Path.Combine(directory.FullName, "skills.json");
            var document = System.Text.Json.Nodes.JsonNode.Parse(File.ReadAllText(skillsPath))!;
            var skills = document["skills"]!.AsArray();
            var gift = skills.First(skill => (string?)skill!["id"] == "burst")!.DeepClone();
            gift["id"] = "gift";
            gift["name"] = "贈禮";
            skills.Add(gift);
            File.WriteAllText(skillsPath, document.ToJsonString());
            var withGift = WithContent(JsonGameContent.Load(directory.FullName));
            var character = await ArrangeAsync(0, new LearnedSkill("gift", 1));

            await withGift.LearnAsync(AccountId, "gift", CancellationToken);

            Assert.Contains(new LearnedSkill("gift", 2), await skillBook.ListAsync(character.Id, CancellationToken));
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    // ── 規格 skill-learning：正式內容的戰士（job-6）技能 ──
    private static readonly JsonGameContent RealContent = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private SkillService RealService() => WithContent(RealContent);

    // 準備正式內容的戰士：金錢與各職業的熟練度、已學技能
    private Task<Character> ArrangeWarriorAsync(long money, IReadOnlyDictionary<string, long> proficiency, params LearnedSkill[] learned) =>
        ArrangeAsync("job-6", money, proficiency, learned);

    private async Task<Character> ArrangeAsync(string jobId, long money, IReadOnlyDictionary<string, long> proficiency, params LearnedSkill[] learned)
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = jobId, Money = money }, CancellationToken);
        foreach (var (proficiencyJobId, points) in proficiency)
        {
            await proficiencies.AddAsync(character.Id, proficiencyJobId, points, CancellationToken);
        }

        foreach (var skill in learned)
        {
            await skillBook.UpsertAsync(character.Id, skill, CancellationToken);
        }

        log.Clear();
        return character;
    }

    // 規格 tier-one-job-skills「A new 戰士 sees two skills to learn」：什麼都沒學的戰士，總覽只有重斬與鐵壁
    [Fact]
    public async Task A_new_warrior_sees_two_skills_to_learn()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long>());

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        Assert.Equal(["skill-701", "skill-702"], overview.Skills.Select(skill => skill.Id));
    }

    // 規格「Current job skills come first」
    [Fact]
    public async Task Get_CurrentJobSkillsComeFirst()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long>(), new LearnedSkill("skill-705", 2), new LearnedSkill("skill-701", 1));

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        Assert.Equal(["skill-701", "skill-702", "skill-705"], overview.Skills.Select(skill => skill.Id));
        Assert.False(overview.Skills[2].TaughtByCurrentJob);
    }

    // 規格「Learning the first level」：重斬 Lv1 只花 1,000 金錢，熟練度不動
    [Fact]
    public async Task Learn_FirstLevelSpendsMoneyOnly()
    {
        var character = await ArrangeWarriorAsync(1500, new Dictionary<string, long> { ["job-6"] = 0 });

        var overview = await RealService().LearnAsync(AccountId, "skill-701", CancellationToken);

        Assert.Equal(1, Assert.Single(overview.Skills, skill => skill.Id == "skill-701").Level);
        Assert.Equal(500, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal([new JobProficiency("job-6", 0)], await proficiencies.ListAsync(character.Id, CancellationToken));
    }

    // 規格「Learning the next level」：重斬 Lv2 只花 5,000 金錢
    [Fact]
    public async Task Learn_NextLevelSpendsMoneyOnly()
    {
        var character = await ArrangeWarriorAsync(8000, new Dictionary<string, long> { ["job-6"] = 300 }, new LearnedSkill("skill-701", 1));

        var overview = await RealService().LearnAsync(AccountId, "skill-701", CancellationToken);

        Assert.Equal(2, Assert.Single(overview.Skills, skill => skill.Id == "skill-701").Level);
        Assert.Equal(3000, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal(300, Assert.Single(await proficiencies.ListAsync(character.Id, CancellationToken)).Proficiency);
    }

    // 規格 skill-learning「Learning rejections and their order」的表：content 是 real（正式內容）或 test（測試內容）；
    // 沒寫職業的是戰士（job-6），沒寫的是 1,000,000 錢；learned 是「技能:等級」，「was a 盜賊」用一筆盜賊（job-8）熟練度紀錄表示。
    // 前置不足的那一列用測試內容的測試劍士（berserker）學狂暴爆氣（advanced-burst，前置爆氣 Lv 3）
    public static TheoryData<string, string, long, string, string, string, string> RejectionRows => new()
    {
        { "real", "skill-705", 1_000_000, "job-6", "", "", "WRONG_JOB" },
        { "test", "advanced-burst", 0, "berserker", "burst:2", "", "PREREQUISITE,NOT_ENOUGH_MONEY" },
        { "real", "skill-701", 0, "job-6", "skill-701:5", "", "MAX_LEVEL" },
        { "real", "skill-706", 1_000_000, "job-6", "", "job-8", "WRONG_JOB" },
        { "real", "skill-705", 0, "job-6", "", "", "WRONG_JOB,NOT_ENOUGH_MONEY" },
        { "real", "skill-9999", 1_000_000, "job-6", "", "", "SKILL_UNKNOWN" },
    };

    private SkillService ServiceOf(string content) => content == "test" ? WithContent(Content) : RealService();

    private async Task<(Character Character, LearnedSkill[] Learned)> ArrangeRejectionAsync(long money, string jobId, string learnedSkill, string previousJob)
    {
        LearnedSkill[] learned = learnedSkill == "" ? [] : [new LearnedSkill(learnedSkill.Split(':')[0], int.Parse(learnedSkill.Split(':')[1]))];
        var proficiency = previousJob == "" ? new Dictionary<string, long>() : new Dictionary<string, long> { [previousJob] = 0 };
        var character = await ArrangeAsync(jobId, money, proficiency, learned);
        return (character, learned);
    }

    [Theory]
    [MemberData(nameof(RejectionRows))]
    public async Task 拒絕原因表(string content, string skillId, long money, string jobId, string learnedSkill, string previousJob, string reasons)
    {
        await ArrangeRejectionAsync(money, jobId, learnedSkill, previousJob);

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => ServiceOf(content).LearnAsync(AccountId, skillId, CancellationToken));

        Assert.Equal(reasons.Split(','), invalid.Reasons);
    }

    // 規格「Rejection changes nothing」：金錢、每個職業的熟練度、已學技能都不變，也沒有寫入
    [Theory]
    [MemberData(nameof(RejectionRows))]
    public async Task 拒絕不改資料(string content, string skillId, long money, string jobId, string learnedSkill, string previousJob, string reasons)
    {
        _ = reasons;
        var (character, learned) = await ArrangeRejectionAsync(money, jobId, learnedSkill, previousJob);
        var proficiencyBefore = await proficiencies.ListAsync(character.Id, CancellationToken);

        await Assert.ThrowsAsync<InputValidationException>(() => ServiceOf(content).LearnAsync(AccountId, skillId, CancellationToken));

        Assert.Empty(log);
        Assert.Equal(money, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Money);
        Assert.Equal(proficiencyBefore, await proficiencies.ListAsync(character.Id, CancellationToken));
        Assert.Equal(learned, await skillBook.ListAsync(character.Id, CancellationToken));
    }

    // ── 規格「Skill overview lists the jobs that teach learned skills」 ──
    [Fact]
    public async Task Jobs_PreviousJobListsOnlyLearned()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long> { ["job-6"] = 10, ["job-8"] = 1882 }, new LearnedSkill("skill-705", 3));

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        Assert.Equal(["job-6", "job-8"], overview.Jobs.Select(job => job.JobId));
        var warrior = overview.Jobs[0];
        Assert.Equal(("戰士", 1, true), (warrior.JobName, warrior.Tier, warrior.Current));
        Assert.Equal(["skill-701", "skill-702"], warrior.Skills.Select(skill => skill.Id));
        var thief = overview.Jobs[1];
        Assert.Equal(("盜賊", false), (thief.JobName, thief.Current));
        Assert.Equal(["skill-705"], thief.Skills.Select(skill => skill.Id));
    }

    // 規格 skill-learning「A previous job without a proficiency row」：盜賊沒升過級、沒有熟練度紀錄，學過的連擊仍在盜賊那筆
    [Fact]
    public async Task 沒有熟練度紀錄的舊職業仍列出已學技能()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long>(), new LearnedSkill("skill-705", 1));

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        Assert.Equal(["job-6", "job-8"], overview.Jobs.Select(job => job.JobId));
        Assert.Equal(["skill-705"], overview.Jobs[1].Skills.Select(skill => skill.Id));
    }

    // 規格 skill-learning「A previous job without learned skills」：有盜賊（job-8）熟練度、沒學過盜賊的技能 → 不列盜賊
    [Fact]
    public async Task 沒學過技能的舊職業不列出()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long> { ["job-8"] = 10 });

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        Assert.Equal(["job-6"], overview.Jobs.Select(job => job.JobId));
    }

    // 重斬 Lv1 的目前列與 Lv2 的下一級列；未學的技能（鐵壁）沒有目前列，也沒有前置
    [Fact]
    public async Task Jobs_RowsOfCurrentAndNextLevel()
    {
        await ArrangeWarriorAsync(0, new Dictionary<string, long>(), new LearnedSkill("skill-701", 1));

        var overview = await RealService().GetAsync(AccountId, CancellationToken);

        var warrior = Assert.Single(overview.Jobs);
        var heavyStrike = warrior.Skills[0];
        Assert.Equal(["攻擊", "機率 100%", "SP 8", "造成 140% 物理傷害", "5 回合"], heavyStrike.Rows!.Select(row => row.Text));
        Assert.Equal((2, 5000L), (heavyStrike.Next!.Level, heavyStrike.Next.Money));
        Assert.Equal(["攻擊", "機率 100%", "SP 9", "造成 148% 物理傷害", "5 回合"], heavyStrike.Next.Rows.Select(row => row.Text));
        Assert.Null(warrior.Skills[1].Rows);
        Assert.Null(warrior.Skills[1].Prerequisite);
    }

    // 規格 tier-one-job-skills「A learned skill of the original game still works」（正式內容）：盜賊學過 skill-21 連擊 Lv 3，
    // 盜賊已不教這招，總覽把它列在目前職業不教的已學技能，照樣能裝上
    [Fact]
    public async Task A_learned_skill_of_the_original_game_stays_in_the_overview_and_can_be_equipped()
    {
        // 換裝會先結算冒險，冒險也要用正式內容
        var content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));
        var inventory = new InMemoryInventoryRepository();
        var releasedAdventure = new AdventureService(
            characters, proficiencies, skillBook, loadout, inventory, new InMemoryEquipmentRepository(inventory), new InMemoryMissionRepository(),
            new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(),
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), content, clock, new ZeroRandomFactory(), unitOfWork);
        var released = new SkillService(characters, proficiencies, skillBook, loadout, content, releasedAdventure, unitOfWork);
        var thief = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-8" }, CancellationToken);
        await skillBook.UpsertAsync(thief.Id, new LearnedSkill("skill-21", 3), CancellationToken);

        var overview = await released.GetAsync(AccountId, CancellationToken);
        var equipped = await released.SetSlotsAsync(AccountId, [new SkillSlot(1, "skill-21")], CancellationToken);

        var combo = Assert.Single(overview.Skills, skill => skill.Id == "skill-21");
        Assert.Equal((3, false), (combo.Level, combo.TaughtByCurrentJob));
        Assert.Equal(["skill-705", "skill-706"], overview.Skills.Where(skill => skill.TaughtByCurrentJob).Select(skill => skill.Id));
        Assert.Equal([new SkillSlot(1, "skill-21")], equipped.Slots);
    }

    // 規格 tier-two-swordsman-skills「Old skills stay learned」（正式內容）：學過 skill-119 Lv 2 的角色轉成劍士，
    // 總覽把它列在目前職業不教的已學技能、還能升到 Lv 3，也能裝上；劍士教的是十字斬、戰吼、斬鐵
    [Fact]
    public async Task An_old_skill_stays_learned_as_a_swordsman()
    {
        var content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));
        var inventory = new InMemoryInventoryRepository();
        var releasedAdventure = new AdventureService(
            characters, proficiencies, skillBook, loadout, inventory, new InMemoryEquipmentRepository(inventory), new InMemoryMissionRepository(),
            new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(),
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), content, clock, new ZeroRandomFactory(), unitOfWork);
        var released = new SkillService(characters, proficiencies, skillBook, loadout, content, releasedAdventure, unitOfWork);
        var swordsman = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-10" }, CancellationToken);
        await skillBook.UpsertAsync(swordsman.Id, new LearnedSkill("skill-119", 2), CancellationToken);

        var overview = await released.GetAsync(AccountId, CancellationToken);
        var equipped = await released.SetSlotsAsync(AccountId, [new SkillSlot(1, "skill-119")], CancellationToken);

        var old = Assert.Single(overview.Skills, skill => skill.Id == "skill-119");
        Assert.Equal((2, false, (int?)3), (old.Level, old.TaughtByCurrentJob, old.Next?.Level));
        Assert.Equal(["skill-711", "skill-712", "skill-713"], overview.Skills.Where(skill => skill.TaughtByCurrentJob).Select(skill => skill.Id));
        Assert.Equal([new SkillSlot(1, "skill-119")], equipped.Slots);
    }

    // 規格 tier-two-knight-skills「Old skills stay learned」（正式內容）：學過 skill-153 Lv 2 的角色轉成騎士，
    // 總覽把它列在目前職業不教的已學技能、還能升到 Lv 3，也能裝上；騎士教的是盾擊、反擊、凜然
    [Fact]
    public async Task An_old_skill_stays_learned_as_a_knight()
    {
        var content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));
        var inventory = new InMemoryInventoryRepository();
        var releasedAdventure = new AdventureService(
            characters, proficiencies, skillBook, loadout, inventory, new InMemoryEquipmentRepository(inventory), new InMemoryMissionRepository(),
            new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(),
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), content, clock, new ZeroRandomFactory(), unitOfWork);
        var released = new SkillService(characters, proficiencies, skillBook, loadout, content, releasedAdventure, unitOfWork);
        var knight = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-11" }, CancellationToken);
        await skillBook.UpsertAsync(knight.Id, new LearnedSkill("skill-153", 2), CancellationToken);

        var overview = await released.GetAsync(AccountId, CancellationToken);
        var equipped = await released.SetSlotsAsync(AccountId, [new SkillSlot(2, "skill-153")], CancellationToken);

        var old = Assert.Single(overview.Skills, skill => skill.Id == "skill-153");
        Assert.Equal((2, false, (int?)3), (old.Level, old.TaughtByCurrentJob, old.Next?.Level));
        Assert.Equal(["skill-721", "skill-722", "skill-723"], overview.Skills.Where(skill => skill.TaughtByCurrentJob).Select(skill => skill.Id));
        Assert.Equal([new SkillSlot(2, "skill-153")], equipped.Slots);
    }

    // 規格 tier-two-assassin-skills「Old skills stay learned」（正式內容）：學過 skill-242 Lv 2 的角色轉成刺客，
    // 總覽把它列在目前職業不教的已學技能、還能升到 Lv 3，也能裝上；刺客教的是要害狙擊、煙霧彈、奇襲
    [Fact]
    public async Task An_old_skill_stays_learned_as_an_assassin()
    {
        var content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));
        var inventory = new InMemoryInventoryRepository();
        var releasedAdventure = new AdventureService(
            characters, proficiencies, skillBook, loadout, inventory, new InMemoryEquipmentRepository(inventory), new InMemoryMissionRepository(),
            new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(),
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), content, clock, new ZeroRandomFactory(), unitOfWork);
        var released = new SkillService(characters, proficiencies, skillBook, loadout, content, releasedAdventure, unitOfWork);
        var assassin = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-14" }, CancellationToken);
        await skillBook.UpsertAsync(assassin.Id, new LearnedSkill("skill-242", 2), CancellationToken);

        var overview = await released.GetAsync(AccountId, CancellationToken);
        var equipped = await released.SetSlotsAsync(AccountId, [new SkillSlot(1, "skill-242")], CancellationToken);

        var old = Assert.Single(overview.Skills, skill => skill.Id == "skill-242");
        Assert.Equal((2, false, (int?)3), (old.Level, old.TaughtByCurrentJob, old.Next?.Level));
        Assert.Equal(["skill-731", "skill-732", "skill-733"], overview.Skills.Where(skill => skill.TaughtByCurrentJob).Select(skill => skill.Id));
        Assert.Equal([new SkillSlot(1, "skill-242")], equipped.Slots);
    }

    // 規格 tier-two-fighter-skills「Old skills stay learned」（正式內容）：學過 skill-261 Lv 2 的角色轉成格鬥家，
    // 總覽把它列在目前職業不教的已學技能、還能升到 Lv 3，也能裝上；新的流星拳 skill-761 列在格鬥家教的技能、還沒學
    [Fact]
    public async Task An_old_skill_stays_learned_as_a_fighter()
    {
        var content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));
        var inventory = new InMemoryInventoryRepository();
        var releasedAdventure = new AdventureService(
            characters, proficiencies, skillBook, loadout, inventory, new InMemoryEquipmentRepository(inventory), new InMemoryMissionRepository(),
            new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(),
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), content, clock, new ZeroRandomFactory(), unitOfWork);
        var released = new SkillService(characters, proficiencies, skillBook, loadout, content, releasedAdventure, unitOfWork);
        var fighter = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-15" }, CancellationToken);
        await skillBook.UpsertAsync(fighter.Id, new LearnedSkill("skill-261", 2), CancellationToken);

        var overview = await released.GetAsync(AccountId, CancellationToken);
        var equipped = await released.SetSlotsAsync(AccountId, [new SkillSlot(1, "skill-261")], CancellationToken);

        var old = Assert.Single(overview.Skills, skill => skill.Id == "skill-261");
        Assert.Equal((2, false, (int?)3), (old.Level, old.TaughtByCurrentJob, old.Next?.Level));
        Assert.Equal(["skill-761", "skill-762", "skill-763"], overview.Skills.Where(skill => skill.TaughtByCurrentJob).Select(skill => skill.Id));
        var meteor = Assert.Single(overview.Skills, skill => skill.Id == "skill-761");
        Assert.Equal(("流星拳", 0), (meteor.Name, meteor.Level));
        Assert.Equal([new SkillSlot(1, "skill-261")], equipped.Slots);
    }

    // 規格 tier-two-priest-skills「Old skills stay learned」（正式內容）：學過 skill-203 Lv 2 的角色轉成祈禱師，
    // 總覽把它列在目前職業不教的已學技能、還能升到 Lv 3，也能裝上；祈禱師教的是聖光、治癒術、默禱
    [Fact]
    public async Task An_old_skill_stays_learned_as_a_priest()
    {
        var content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));
        var inventory = new InMemoryInventoryRepository();
        var releasedAdventure = new AdventureService(
            characters, proficiencies, skillBook, loadout, inventory, new InMemoryEquipmentRepository(inventory), new InMemoryMissionRepository(),
            new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(),
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), content, clock, new ZeroRandomFactory(), unitOfWork);
        var released = new SkillService(characters, proficiencies, skillBook, loadout, content, releasedAdventure, unitOfWork);
        var priest = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-13" }, CancellationToken);
        await skillBook.UpsertAsync(priest.Id, new LearnedSkill("skill-203", 2), CancellationToken);

        var overview = await released.GetAsync(AccountId, CancellationToken);
        var equipped = await released.SetSlotsAsync(AccountId, [new SkillSlot(1, "skill-203")], CancellationToken);

        var old = Assert.Single(overview.Skills, skill => skill.Id == "skill-203");
        Assert.Equal((2, false, (int?)3), (old.Level, old.TaughtByCurrentJob, old.Next?.Level));
        Assert.Equal(["skill-771", "skill-772", "skill-773"], overview.Skills.Where(skill => skill.TaughtByCurrentJob).Select(skill => skill.Id));
        Assert.Equal([new SkillSlot(1, "skill-203")], equipped.Slots);
    }

    // 規格 tier-two-mage-skills「Old skills stay learned」（正式內容）：學過 skill-165 Lv 3 與 skill-183 Lv 2 的角色轉成魔導師，
    // 總覽把 skill-183 列在目前職業不教的已學技能、Lv 2、還能升到 Lv 3，也能裝上；魔導師教的是魔法連擊、魔力盾、專注
    [Fact]
    public async Task An_old_skill_stays_learned_as_a_mage()
    {
        var content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));
        var inventory = new InMemoryInventoryRepository();
        var releasedAdventure = new AdventureService(
            characters, proficiencies, skillBook, loadout, inventory, new InMemoryEquipmentRepository(inventory), new InMemoryMissionRepository(),
            new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(),
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), content, clock, new ZeroRandomFactory(), unitOfWork);
        var released = new SkillService(characters, proficiencies, skillBook, loadout, content, releasedAdventure, unitOfWork);
        var mage = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-12", Money = 10_000_000 }, CancellationToken);
        await skillBook.UpsertAsync(mage.Id, new LearnedSkill("skill-165", 3), CancellationToken);
        await skillBook.UpsertAsync(mage.Id, new LearnedSkill("skill-183", 2), CancellationToken);

        var overview = await released.GetAsync(AccountId, CancellationToken);
        var equipped = await released.SetSlotsAsync(AccountId, [new SkillSlot(2, "skill-183")], CancellationToken);
        var upgraded = await released.LearnAsync(AccountId, "skill-183", CancellationToken);

        var old = Assert.Single(overview.Skills, skill => skill.Id == "skill-183");
        Assert.Equal((2, false, (int?)3), (old.Level, old.TaughtByCurrentJob, old.Next?.Level));
        Assert.Equal(["skill-741", "skill-742", "skill-743"], overview.Skills.Where(skill => skill.TaughtByCurrentJob).Select(skill => skill.Id));
        Assert.Equal([new SkillSlot(2, "skill-183")], equipped.Slots);
        Assert.Equal(3, Assert.Single(upgraded.Skills, skill => skill.Id == "skill-183").Level);
    }
}
