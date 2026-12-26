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

    // 劍士要求力量 60；熟練度的範例先滿足能力需求，只剩熟練度會擋
    private static readonly BaseStats SwordsmanStats = new(Strength: 60, Intelligence: 12, Agility: 12, Spirit: 10);

    // 規格 job-change 的拒絕原因範例
    [Theory]
    [InlineData(162, "warrior", 50_000, "warrior", new[] { "SAME_JOB" })]
    [InlineData(1, "sorcerer", 0, "berserker", new[] { "PROFICIENCY_LEVEL_TOO_LOW:warrior" })]
    [InlineData(5, "warrior", 18_999, "berserker", new[] { "PROFICIENCY_LEVEL_TOO_LOW:warrior" })]
    [InlineData(162, "warrior", 50_000, "job-9999", new[] { "JOB_UNKNOWN" })]
    public async Task Change_RejectsInOrder(int level, string jobId, int warriorProficiency, string target, string[] reasons)
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { Level = level, JobId = jobId, Base = SwordsmanStats }, CancellationToken);
        if (warriorProficiency > 0)
        {
            await proficiencies.AddAsync(character.Id, "warrior", warriorProficiency, CancellationToken);
        }

        log.Clear();

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.ChangeAsync(AccountId, target, CancellationToken));

        Assert.Equal(reasons, exception.Reasons);
        Assert.Empty(log);
        Assert.Equal(jobId, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.JobId);
    }

    // 規格 job-change「Eligible change at a low character level」：5 等戰士、戰士 19,000 點（Lv 3）可以轉成劍士
    [Fact]
    public async Task Change_SwitchesToAnAdvancedJob_WhenEligible()
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { Level = 5, Base = SwordsmanStats }, CancellationToken);
        await proficiencies.AddAsync(character.Id, "warrior", 19_000, CancellationToken);

        var profile = await service.ChangeAsync(AccountId, "berserker", CancellationToken);

        Assert.Equal("berserker", profile.Character.JobId);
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

    // 規格 job-change「Skills of 戰士」：爆氣學到 3、硬甲沒學
    [Fact]
    public async Task List_CarriesJobSkillsWithLevels()
    {
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        await skillBook.UpsertAsync(character.Id, new LearnedSkill("burst", 3), CancellationToken);

        var options = await service.ListAsync(AccountId, CancellationToken);

        var warrior = options.Single(option => option.Id == "warrior");
        Assert.Equal(["burst", "iron-skin"], warrior.Skills.Select(skill => skill.Id));
        var burst = warrior.Skills[0];
        Assert.Equal(("爆氣", 5, 3, 5), (burst.Name, burst.MaxLevel, burst.Level, burst.Levels.Count));
        Assert.Equal(Enumerable.Range(1, 5), burst.Levels.Select(level => level.Level));
        Assert.Equal(SkillSummary.RowsOf(Content.GetSkill("burst").LevelAt(3), SkillRole.Support), burst.Levels[2].Rows);
        Assert.Null(burst.Prerequisite);
        var ironSkin = warrior.Skills[1];
        Assert.Equal((0, (JobOptionSkillPrerequisite?)null), (ironSkin.Level, ironSkin.Prerequisite));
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

    // 沒當過樂手：樂手照樣列出它教的每個技能，等級都是 0；學過的照實帶出
    [Fact]
    public async Task List_NeverHeldJobListsAllSkills()
    {
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        var bardSkills = Content.SkillsOf("bard");
        await skillBook.UpsertAsync(character.Id, new LearnedSkill(bardSkills[0].Id, 2), CancellationToken);

        var options = await service.ListAsync(AccountId, CancellationToken);

        var bard = options.Single(option => option.Id == "bard");
        Assert.Equal(["lullaby", "heal"], bard.Skills.Select(skill => skill.Id));
        Assert.Equal([2, 0], bard.Skills.Select(skill => skill.Level));
    }
}
