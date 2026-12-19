using EndlessBattle.Application.Common;
using EndlessBattle.Application.Jobs;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

public class JobServiceTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository characters;
    private readonly InMemoryJobProficiencyRepository proficiencies;
    private readonly InMemorySkillLoadoutRepository loadout;
    private readonly InMemoryInventoryRepository inventory = new();
    private readonly InMemorySkillBookRepository skillBook = new();
    private readonly InMemoryEquipmentRepository equipment;
    private readonly InMemoryUnitOfWork unitOfWork;
    private readonly JobService service;

    public JobServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        proficiencies = new InMemoryJobProficiencyRepository(log);
        loadout = new InMemorySkillLoadoutRepository(log);
        equipment = new InMemoryEquipmentRepository(inventory);
        unitOfWork = new InMemoryUnitOfWork(characters, proficiencies, inventory, equipment);
        service = new JobService(characters, proficiencies, skillBook, equipment, Content, unitOfWork);
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<Character> ArrangeAsync(params SkillSlot[] slots)
    {
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        await loadout.ReplaceAsync(character.Id, slots, CancellationToken);
        log.Clear();
        return character;
    }

    // 任何職業學過的被動都能裝，轉職不再清被動欄：技能欄完全不動
    [Fact]
    public async Task JobChange_KeepsAllSkillSlots()
    {
        var character = await ArrangeAsync(new SkillSlot(1, "burst"), new SkillSlot(4, "iron-skin"));

        var profile = await service.ChangeAsync(AccountId, "thief", CancellationToken);

        Assert.Equal("thief", profile.Character.JobId);
        Assert.Equal(["update"], log);
        Assert.Equal([new SkillSlot(1, "burst"), new SkillSlot(4, "iron-skin")], await loadout.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task Change_DoesNotTouchSlots_WhenIneligible()
    {
        await ArrangeAsync(new SkillSlot(4, "iron-skin"));

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.ChangeAsync(AccountId, "berserker", CancellationToken));

        Assert.Contains("PROFICIENCY_LEVEL_TOO_LOW:warrior", exception.Reasons);
        Assert.Empty(log);
    }

    [Fact]
    public async Task Change_RejectsUnknownJob()
    {
        await ArrangeAsync();

        var invalid = await Assert.ThrowsAsync<InputValidationException>(() => service.ChangeAsync(AccountId, "nope", CancellationToken));
        Assert.Equal(["JOB_UNKNOWN"], invalid.Reasons);
    }

    [Fact]
    public async Task Change_ConflictLeavesSlots()
    {
        var character = await ArrangeAsync(new SkillSlot(4, "iron-skin"));
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.ChangeAsync(AccountId, "thief", CancellationToken));

        Assert.Empty(log);
        Assert.Single(await loadout.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task List_MarksCurrentAndEligibility()
    {
        var character = await ArrangeAsync();
        await proficiencies.AddAsync(character.Id, "warrior", 1750, CancellationToken);

        var options = await service.ListAsync(AccountId, CancellationToken);

        Assert.Equal(Content.AllJobs.Select(job => job.Id), options.Select(option => option.Id));
        var warrior = options.Single(option => option.Id == "warrior");
        Assert.True(warrior.Current);
        Assert.False(warrior.Eligible);
        var thief = options.Single(option => option.Id == "thief");
        Assert.True(thief.Eligible);
        Assert.False(thief.Current);
        var berserker = options.Single(option => option.Id == "berserker");
        Assert.Equal("測試戰士", berserker.ParentName);
        Assert.False(berserker.Eligible);
    }

    private Task<long> GiveAsync(Character character, string itemId, int quantity = 1) =>
        inventory.AddAsync(character.Id, TestItems.Entry(0, itemId, quantity), CancellationToken);

    private async Task<long> EquipAsync(Character character, EquipmentSlot slot, string itemId, int quantity = 1)
    {
        var id = await GiveAsync(character, itemId, quantity);
        await equipment.SetSlotAsync(character.Id, slot, id, slot == EquipmentSlot.Supply ? quantity : null, CancellationToken);
        return id;
    }

    private async Task<IReadOnlyList<(string ItemId, int Quantity)>> ItemsAsync(Character character) =>
        (await inventory.ListAsync(character.Id, CancellationToken)).Select(entry => (entry.ItemId, entry.Quantity)).ToList();

    // 轉職只換職業：六格裝備與補給欄（5 個）原樣留在身上，背包不動，回應的裝備加成照算
    [Fact]
    public async Task JobChange_KeepsEquipmentAndSupply()
    {
        var character = await ArrangeAsync();
        await EquipAllSlotsAsync(character);
        var bag = await inventory.ListAsync(character.Id, CancellationToken);
        var equipped = await equipment.GetAsync(character.Id, CancellationToken);
        inventory.Writes.Clear();

        var profile = await service.ChangeAsync(AccountId, "thief", CancellationToken);

        Assert.Equal("thief", profile.Character.JobId);
        Assert.Equal(["update"], log);
        Assert.Empty(inventory.Writes);
        Assert.Equal(bag, await inventory.ListAsync(character.Id, CancellationToken));
        Assert.Equivalent(equipped, await equipment.GetAsync(character.Id, CancellationToken), strict: true);
        Assert.Equal(5, (await equipment.GetAsync(character.Id, CancellationToken)).SupplyQuantity);
        Assert.NotEqual(EquipmentBonus.Zero, profile.Equipment);
    }

    // 版本鎖衝突：職業不變，裝備也不動
    [Fact]
    public async Task Change_ConflictLeavesJob()
    {
        var character = await ArrangeAsync();
        await EquipAllSlotsAsync(character);
        inventory.Writes.Clear();
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.ChangeAsync(AccountId, "thief", CancellationToken));

        Assert.Equal("warrior", (await characters.FindByAccountAsync(AccountId, CancellationToken))!.JobId);
        Assert.Empty(inventory.Writes);
        Assert.Equal(Enum.GetValues<EquipmentSlot>(), (await equipment.GetAsync(character.Id, CancellationToken)).Equipped.Keys.Order());
    }

    private async Task EquipAllSlotsAsync(Character character)
    {
        await EquipAsync(character, EquipmentSlot.Weapon, "test-sword");
        await EquipAsync(character, EquipmentSlot.Head, "test-helm");
        await EquipAsync(character, EquipmentSlot.Body, "test-armor");
        await EquipAsync(character, EquipmentSlot.Hand, "test-gloves");
        await EquipAsync(character, EquipmentSlot.Foot, "test-boots");
        await EquipAsync(character, EquipmentSlot.Accessory, "test-power-ring");
        await EquipAsync(character, EquipmentSlot.Supply, "test-supply", 5);
    }

    // 武器分類 15 格全滿、身上還裝著劍與補給：轉職照樣成功，裝備留在身上
    [Fact]
    public async Task JobChange_SucceedsWithFullBag()
    {
        var character = await ArrangeAsync(new SkillSlot(4, "iron-skin"));
        for (var index = 0; index < InventoryRules.SlotsPerCategory; index++)
        {
            await GiveAsync(character, "test-sword");
        }

        await EquipAsync(character, EquipmentSlot.Weapon, "test-sword");
        await EquipAsync(character, EquipmentSlot.Supply, "test-supply", 5);

        var profile = await service.ChangeAsync(AccountId, "thief", CancellationToken);

        Assert.Equal("thief", profile.Character.JobId);
        Assert.Equal(2, (await equipment.GetAsync(character.Id, CancellationToken)).Equipped.Count);
    }

    private static readonly JsonGameContent FormalContent = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    // 規格 job-change 的拒絕原因範例（正式內容：job-6 戰士、job-7 術士、job-10 劍士、job-11 騎士，都沒有能力需求）
    [Theory]
    [InlineData(162, "job-6", 50_000, "job-6", new[] { "SAME_JOB" })]
    [InlineData(1, "job-7", 0, "job-11", new[] { "PROFICIENCY_LEVEL_TOO_LOW:job-6" })]
    [InlineData(5, "job-6", 18_999, "job-10", new[] { "PROFICIENCY_LEVEL_TOO_LOW:job-6" })]
    [InlineData(162, "job-6", 50_000, "job-9999", new[] { "JOB_UNKNOWN" })]
    public async Task Change_RejectsInOrder(int level, string jobId, int warriorProficiency, string target, string[] reasons)
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { Level = level, JobId = jobId }, CancellationToken);
        if (warriorProficiency > 0)
        {
            await proficiencies.AddAsync(character.Id, "job-6", warriorProficiency, CancellationToken);
        }

        log.Clear();
        var formal = new JobService(characters, proficiencies, skillBook, equipment, FormalContent, unitOfWork);

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => formal.ChangeAsync(AccountId, target, CancellationToken));

        Assert.Equal(reasons, exception.Reasons);
        Assert.Empty(log);
        Assert.Equal(jobId, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.JobId);
    }

    // 規格 job-change「Eligible change at a low character level」：5 等戰士、戰士 19,000 點（Lv 3）可以轉成劍士
    [Fact]
    public async Task Change_SwitchesToAnAdvancedJob_WhenEligible()
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { Level = 5, JobId = "job-6" }, CancellationToken);
        await proficiencies.AddAsync(character.Id, "job-6", 19_000, CancellationToken);
        var formal = new JobService(characters, proficiencies, skillBook, equipment, FormalContent, unitOfWork);

        var profile = await formal.ChangeAsync(AccountId, "job-10", CancellationToken);

        Assert.Equal("job-10", profile.Character.JobId);
        Assert.Equal(5, profile.Character.Level);
    }

    // 規格 job-change：爆氣學到 6 級、裝在欄位 1，轉職後等級與欄位都不變
    [Fact]
    public async Task JobChange_KeepsLearnedSkillLevels()
    {
        var character = await ArrangeAsync(new SkillSlot(1, "burst"));
        await skillBook.UpsertAsync(character.Id, new LearnedSkill("burst", 6), CancellationToken);
        skillBook.Log.Clear();

        await service.ChangeAsync(AccountId, "thief", CancellationToken);

        Assert.Empty(skillBook.Log);
        Assert.Equal([new LearnedSkill("burst", 6)], await skillBook.ListAsync(character.Id, CancellationToken));
        Assert.Equal([new SkillSlot(1, "burst")], await loadout.ListAsync(character.Id, CancellationToken));
    }

    // 戰士熟練度 2,450、沒當過術士：術士 0
    [Fact]
    public async Task List_CarriesProficiencyValue()
    {
        var character = await ArrangeAsync();
        await proficiencies.AddAsync(character.Id, "warrior", 2450, CancellationToken);

        var options = await service.ListAsync(AccountId, CancellationToken);

        var warrior = options.Single(option => option.Id == "warrior");
        Assert.Equal(2450L, warrior.Proficiency.Points);
        var sorcerer = options.Single(option => option.Id == "sorcerer");
        Assert.Equal(0L, sorcerer.Proficiency.Points);
    }

    // 規格 job-change「Skills of 戰士」：正式內容，重斬（skill-701）學到 3、鐵壁（skill-702）沒學；騎士的反擊前置重擊 3
    [Fact]
    public async Task List_CarriesJobSkillsWithLevels()
    {
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-6" }, CancellationToken);
        await skillBook.UpsertAsync(character.Id, new LearnedSkill("skill-701", 3), CancellationToken);
        var formal = new JobService(characters, proficiencies, skillBook, equipment, FormalContent, unitOfWork);

        var options = await formal.ListAsync(AccountId, CancellationToken);

        var warrior = options.Single(option => option.Id == "job-6");
        Assert.Equal(["skill-701", "skill-702"], warrior.Skills.Select(skill => skill.Id));
        var heavyStrike = warrior.Skills[0];
        Assert.Equal(("重斬", 5, 3, 5), (heavyStrike.Name, heavyStrike.MaxLevel, heavyStrike.Level, heavyStrike.Levels.Count));
        Assert.Equal(Enumerable.Range(1, 5), heavyStrike.Levels.Select(level => level.Level));
        Assert.Equal(SkillSummary.RowsOf(FormalContent.GetSkill("skill-701").LevelAt(3), SkillRole.Attack), heavyStrike.Levels[2].Rows);
        Assert.Null(heavyStrike.Prerequisite);
        var ironWall = warrior.Skills[1];
        Assert.Equal((0, (JobOptionSkillPrerequisite?)null), (ironWall.Level, ironWall.Prerequisite));
    }

    // 規格 job-change「Job list carries each job's skills」：測試內容的測試劍士（berserker）教的狂暴爆氣前置爆氣 Lv 3
    [Fact]
    public async Task A_job_skill_carries_its_prerequisite()
    {
        await ArrangeAsync();

        var options = await service.ListAsync(AccountId, CancellationToken);

        var advancedBurst = options.Single(option => option.Id == "berserker").Skills.Single(skill => skill.Id == "advanced-burst");
        Assert.Equal(new JobOptionSkillPrerequisite("burst", "爆氣", 3), advancedBurst.Prerequisite);
    }

    // 沒當過盜賊：盜賊照樣列出它教的每個技能，等級都是 0；學過的照實帶出
    [Fact]
    public async Task List_NeverHeldJobListsAllSkills()
    {
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { JobId = "job-6" }, CancellationToken);
        var thiefSkills = FormalContent.SkillsOf("job-8");
        await skillBook.UpsertAsync(character.Id, new LearnedSkill(thiefSkills[0].Id, 2), CancellationToken);
        var formal = new JobService(characters, proficiencies, skillBook, equipment, FormalContent, unitOfWork);

        var options = await formal.ListAsync(AccountId, CancellationToken);

        var thief = options.Single(option => option.Id == "job-8");
        Assert.Equal(["skill-705", "skill-706"], thief.Skills.Select(skill => skill.Id));
        Assert.Equal([2, 0], thief.Skills.Select(skill => skill.Level));
    }
}
