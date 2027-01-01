using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Missions;

public class MissionRewardsTests
{
    // 預設角色 Lv1、Exp 0、NextExp 1000
    private static readonly Character Hero = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with { Id = 7 };

    private static readonly StatRange One = new(1, 1);

    private static readonly JobDefinition Warrior =
        new("warrior", "戰士", Tier: 1, ParentId: null, StatRequirements: [], BaseStat.Strength, new JobGrowth(One, One, One, One, One, One), Starting: null, TestJobs.WarriorDamage);

    private static readonly Dictionary<string, ItemDefinition> Items = new[]
    {
        TestItems.Item("test-ore", ItemCategory.Material),
        TestItems.Item("item-1378", ItemCategory.Material),
        TestItems.Item("safe-refine-stone", ItemCategory.Material),
        TestItems.Consumable("test-supply"),
    }.ToDictionary(item => item.Id);

    private static readonly DateTimeOffset Now = new(2026, 10, 22, 3, 0, 0, TimeSpan.Zero);

    private static readonly MonsterDefinition Wolf = new("test-wolf", "測試寒狼", 95, 10, 20, 6, 9, 5, 13, 7, 2, 30, []) { Experience = 28 };

    private static MissionObjective Objective(
        int level, long money, IReadOnlyList<ItemQuantity>? items = null, SkillReward? skill = null, PetReward? pet = null) =>
        DailyMissions.Resolve(
            new MissionDefinition(
                "m", "村長", "標題", "說明", "謝謝", level, 1, false, [new KillTarget("test-sprite", 3)], [],
                new MissionRequirements(), new MissionReward(money, items ?? [], skill, pet), [], []),
            Hero.Id,
            null);

    private static MissionRewardOutcome Apply(
        Character character,
        MissionObjective objective,
        IReadOnlyList<InventoryEntry>? bag = null,
        IReadOnlyList<LearnedSkill>? learned = null,
        int petCount = 0,
        IRandomSource? random = null) =>
        MissionRewards.Apply(
            character, Warrior, objective, bag ?? [], id => Items[id], _ => Wolf, learned ?? [], petCount, Now, random ?? new SeededRandom(1), proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null, (_, _) => EquipmentBonus.Zero);

    [Fact]
    public void Apply_GrantsLevelTimes190AndMoney()
    {
        var veteran = Hero with { Level = 20, Experience = 100, NextLevelExperience = 1_000_000 };

        var outcome = Apply(veteran, Objective(level: 15, money: 750));

        Assert.Empty(outcome.Reasons);
        Assert.Equal(100 + 2850, outcome.Character.Experience);
        Assert.Equal(veteran.Money + 750, outcome.Character.Money);
        Assert.Equal(0, outcome.LevelsGained);
    }

    // 900 + 190 = 1090 > 1000 → Lv2、剩 90；成長每項固定 +1
    [Fact]
    public void Apply_LevelsUpImmediately()
    {
        var outcome = Apply(Hero with { Experience = 900 }, Objective(level: 1, money: 0));

        Assert.Equal(1, outcome.LevelsGained);
        Assert.Equal((2, 90L, 2184L), (outcome.Character.Level, outcome.Character.Experience, outcome.Character.NextLevelExperience));
        Assert.Equal(Hero.Base.Strength + 1, outcome.Character.Base.Strength);
    }

    // 規格 character-stats：任務獎勵升級也回滿到含裝備的新上限（每級 HP、SP 上限各 +1，裝備 HP 上限 +50）
    [Fact]
    public void 任務獎勵升級後回滿()
    {
        var outcome = MissionRewards.Apply(
            Hero with { Experience = 900, HealthPoints = 12, ManaPoints = 0 }, Warrior, Objective(level: 1, money: 0), [], id => Items[id], _ => Wolf, [], 0, Now, new SeededRandom(1),
            proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null, (_, _) => new EquipmentBonus(StatBonus.Zero with { MaxHealthPoints = 50 }));

        Assert.Equal((Hero.BaseMaxHealthPoints + 1 + 50, Hero.BaseMaxManaPoints + 1), (outcome.Character.HealthPoints, outcome.Character.ManaPoints));
    }

    // 材料分類全滿、沒有可疊的 safe-refine-stone
    [Fact]
    public void Apply_RejectsWhenRewardItemsDoNotFit()
    {
        var bag = Enumerable.Range(1, InventoryRules.MaterialSlots).Select(id => TestItems.Entry(id, "item-1378", 99)).ToList();

        var outcome = Apply(Hero, Objective(level: 1, money: 50, [new ItemQuantity("safe-refine-stone", 1)]), bag);

        Assert.Equal(["BAG_FULL"], outcome.Reasons);
    }

    // 先疊到同種道具上再開新格；同一次獎勵裡後面的道具可以疊到前面新開的格子
    [Fact]
    public void Apply_AddsRewardItemsInOrder()
    {
        IReadOnlyList<InventoryEntry> bag = [TestItems.Entry(1, "test-ore", 98)];
        var objective = Objective(level: 1, money: 0,
            [new ItemQuantity("test-ore", 3), new ItemQuantity("test-supply", 2), new ItemQuantity("test-ore", 1)]);

        var outcome = Apply(Hero, objective, bag);

        Assert.Empty(outcome.Reasons);
        Assert.Equal([TestItems.Entry(1, "test-ore", 99)], outcome.UpdatedEntries);
        Assert.Equal([TestItems.Entry(0, "test-ore", 3), TestItems.Entry(0, "test-supply", 2)], outcome.NewEntries);
    }

    [Fact]
    public void Apply_GrantsSkillLevelOne()
    {
        var outcome = Apply(Hero, Objective(level: 1, money: 0, skill: new SkillReward("iron-skin", 1)), learned: [new LearnedSkill("power-strike", 3)]);

        Assert.Equal(new LearnedSkill("iron-skin", 1), outcome.GrantedSkill);
    }

    // 已會的技能略過，金錢與經驗照給
    [Fact]
    public void Apply_SkipsKnownSkill()
    {
        var outcome = Apply(Hero, Objective(level: 1, money: 250, skill: new SkillReward("iron-skin", 1)), learned: [new LearnedSkill("iron-skin", 2)]);

        Assert.Empty(outcome.Reasons);
        Assert.Null(outcome.GrantedSkill);
        Assert.Equal((Hero.Experience + 190, Hero.Money + 250), (outcome.Character.Experience, outcome.Character.Money));
    }

    // 規格 pets「A mission pet」：等級照獎勵的 level、親密度 30；只擲個性 rand(1,4)，0.3 → 2 冷酷；不升級所以不擲成長
    [Fact]
    public void Mission_pet_has_reward_level_and_intimacy_30()
    {
        var random = new ScriptedRandom(0.0, 0.3);

        var outcome = Apply(Hero, Objective(level: 1, money: 0, pet: new PetReward("test-wolf", 2)), random: random);

        Assert.Empty(outcome.Reasons);
        var pet = outcome.NewPet!;
        Assert.Equal(("test-wolf", "測試寒狼", PetPersonality.Cold), (pet.MonsterId, pet.Name, pet.Personality));
        Assert.Equal((2, 30), (pet.Level, pet.Intimacy));
        Assert.Equal(Now, pet.CapturedAt);
        Assert.Equal(1, random.Consumed);
    }

    // 900 + 190 > 1000 升一級：先擲 4 個能力與 HP、SP 上限共 6 個成長（0.95，範圍都是 1～1），再擲寵物的個性（fallback 0.0 → 1 積極）。
    // 順序反過來的話個性會拿到 0.95 → 4 危急
    [Fact]
    public void Reward_RollsLevelUpBeforePetPersonality()
    {
        var random = new ScriptedRandom(0.0, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95);

        var outcome = Apply(Hero with { Experience = 900 }, Objective(level: 1, money: 0, pet: new PetReward("test-wolf", 2)), random: random);

        Assert.Equal(1, outcome.LevelsGained);
        Assert.Equal(PetPersonality.Aggressive, outcome.NewPet!.Personality);
        Assert.Equal(7, random.Consumed);
    }

    [Fact]
    public void Apply_PetRewardRejectedWhenPetsFull()
    {
        var objective = Objective(level: 1, money: 50, [new ItemQuantity("safe-refine-stone", 1)], pet: new PetReward("test-wolf", 2));
        var fullBag = Enumerable.Range(1, InventoryRules.MaterialSlots).Select(id => TestItems.Entry(id, "item-1378", 99)).ToList();

        Assert.Equal(["PETS_FULL"], Apply(Hero, objective, petCount: 50).Reasons);
        Assert.Equal(["BAG_FULL", "PETS_FULL"], Apply(Hero, objective, fullBag, petCount: 50).Reasons);
        Assert.Empty(Apply(Hero, objective, petCount: 49).Reasons);
    }

    [Fact]
    public void Apply_WithoutPetRewardHasNoPet()
    {
        Assert.Null(Apply(Hero, Objective(level: 1, money: 0), petCount: PetRules.MaxPets).NewPet);
        Assert.Empty(Apply(Hero, Objective(level: 1, money: 0), petCount: PetRules.MaxPets).Reasons);
    }

    // 規格 job-proficiency-levels「sources of a level-up」：任務經驗造成的升級給現職 400（900 + 190 > 1000 升一級）；
    // 規格 elixir-buffs：倍率用請求當下，×1.5 → 600
    [Theory]
    [InlineData(1.0, 400)]
    [InlineData(1.5, 600)]
    public void 任務經驗升級加熟練度(double multiplier, long added)
    {
        var costed = Warrior with { ProficiencyLevelCosts = [10000, 10000, 10000, 10000, 10000] };

        var outcome = MissionRewards.Apply(
            Hero with { Experience = 900 }, costed, Objective(level: 1, money: 0), [], id => Items[id], _ => Wolf, [], 0, Now, new SeededRandom(1),
            proficiency: 1000, jobExperienceMultiplier: multiplier, masterySkillName: null, (_, _) => EquipmentBonus.Zero);

        Assert.Equal([added], outcome.LevelUps.Select(levelUp => levelUp.Proficiency));
    }
}
