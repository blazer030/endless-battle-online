using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Items;

public class ConsumableUseTests
{
    private static readonly ItemDefinition BagExpansion = TestItems.Consumable("bag", ConsumableKind.BagExpansion) with { Amount = 5 };

    private static readonly StatRange One = new(1, 1);

    private static readonly JobDefinition Warrior =
        new("warrior", "戰士", Tier: 1, ParentId: null, StatRequirements: [], BaseStat.Strength, new JobGrowth(One, One, One, One, One, One), Starting: null, TestJobs.WarriorDamage);

    private static UseContext Context(Character character) => new(character, Warrior, 0, [], [], Proficiency: 0, JobExperienceMultiplier: 1, MasterySkillName: null, (_, _) => EquipmentBonus.Zero);

    // 背包擴充券要指定分類，只能從擴充 API 用，不能從「使用」用
    [Fact]
    public void CanUse_RejectsBagExpansion()
    {
        Assert.Equal(["NOT_USABLE"], ConsumableUse.CanUse(Context(Hero), BagExpansion));
    }

    [Fact]
    public void CanUse_RejectsSupply()
    {
        var character = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

        Assert.Equal(["NOT_USABLE"], ConsumableUse.CanUse(Context(character), TestItems.Consumable("supply")));
    }

    // 魔石寶箱的等級：攻擊／魔力／守護／結界 1，生命／疾風 2，混沌／虹彩 3；boxClass 0 不會從寶箱出現
    private static readonly ItemDefinition[] Stones =
    [
        Stone("attack-stone", 1), Stone("sorcery-stone", 1), Stone("plain-stone", 0), Stone("guard-stone", 1), Stone("ward-stone", 1),
        Stone("health-stone", 2), Stone("gale-stone", 2), Stone("chaos-stone", 3), Stone("prism-stone", 3),
    ];

    private static readonly ItemDefinition[] RefineStones =
    [
        .. Enumerable.Range(1, 3).SelectMany(level => Enumerable.Range(1, 3).Select(kind => RefineStone(kind, level))),
    ];

    private static readonly ItemDefinition[] AllItems = [.. Stones, .. RefineStones];

    private static readonly Character Hero = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

    private static readonly DateTimeOffset Now = new(2026, 10, 22, 3, 0, 0, TimeSpan.Zero);

    private static ItemDefinition Stone(string id, int boxClass) =>
        TestItems.Item(id, ItemCategory.Stone) with { Stone = new StoneSpec(false, StatBonus.Zero with { Attack = 1 }, null, null, boxClass) };

    private static ItemDefinition RefineStone(int kind, int level) =>
        TestItems.Item($"kind{kind}-refine-stone-{level}", ItemCategory.RefineStone) with
        {
            Refine = new RefineStoneSpec(level, kind, null, null, null, null, null, null, null, null),
        };

    private static MonsterDefinition Monster(string id, string? missionId = null) =>
        new(id, $"怪物{id}", HealthPoints: 10, ManaPoints: 1, Attack: 1, MagicAttack: 1, Defense: 1, MagicDefense: 1, Agility: 1, Spirit: 1, Element: 0, Meet: 0, MissionId: missionId) { Experience = 10 };

    private static UseContext Full(Character character, int petCount = 0, IReadOnlyList<MonsterDefinition>? monsters = null) =>
        new(character, Warrior, petCount, AllItems, [.. (monsters ?? []).Select(monster => new EggEncounter(monster, 1, 1))], Proficiency: 0, JobExperienceMultiplier: 1, MasterySkillName: null, (_, _) => EquipmentBonus.Zero);

    private static ItemDefinition Usable(ConsumableKind kind, int amount) => TestItems.Consumable($"use-{kind}", kind) with { Amount = amount };

    // ScriptedRandom 的值 v 對 rand(1, 100) 取 ⌊100v⌋ + 1、對 NextInt(n) 取 ⌊nv⌋。
    // r = 61 → 等級 2：候選依內容順序 攻擊、魔力、守護、結界、生命、疾風（6 顆）；第一顆 ⌊6 × 0.9⌋ = 5 → 疾風，
    // 第二顆從剩下 5 顆抽 ⌊5 × 0.99⌋ = 4 → 生命（若沒移除，6 顆時會再抽到疾風）
    [Fact]
    public void StoneBox_RollsClassThenDistinctStones()
    {
        var random = new ScriptedRandom(0.0, 0.605, 0.9, 0.99);

        var outcome = ConsumableUse.Apply(Full(Hero), Usable(ConsumableKind.StoneBox, 2), Now, random);

        Assert.Equal(["gale-stone", "health-stone"], outcome.GrantedItemIds);
        Assert.Equal(3, random.Consumed);
        Assert.Equal(Hero, outcome.Character);
        Assert.Null(outcome.Pet);
    }

    // r = 91 → 等級 3：8 顆候選，⌊8 × 0.99⌋ = 7 → 虹彩；r = 90 仍是等級 2：⌊6 × 0.99⌋ = 5 → 疾風；r = 60 只有等級 1
    [Fact]
    public void StoneBox_ClassThreeIncludesRandomStones()
    {
        var box = Usable(ConsumableKind.StoneBox, 1);

        Assert.Equal(["prism-stone"], ConsumableUse.Apply(Full(Hero), box, Now, new ScriptedRandom(0.0, 0.905, 0.99)).GrantedItemIds);
        Assert.Equal(["gale-stone"], ConsumableUse.Apply(Full(Hero), box, Now, new ScriptedRandom(0.0, 0.895, 0.99)).GrantedItemIds);
        Assert.Equal(["ward-stone"], ConsumableUse.Apply(Full(Hero), box, Now, new ScriptedRandom(0.0, 0.595, 0.99)).GrantedItemIds);
    }

    // 精鍊寶盒 amount 3：Lv3 的三種精鍊石中 ⌊3 × 0.5⌋ = 1 → 種類 2
    [Fact]
    public void RefineBox_PicksStoneOfItsLevel()
    {
        var random = new ScriptedRandom(0.0, 0.5);

        var outcome = ConsumableUse.Apply(Full(Hero), Usable(ConsumableKind.RefineBox, 3), Now, random);

        Assert.Equal(["kind2-refine-stone-3"], outcome.GrantedItemIds);
        Assert.Equal(1, random.Consumed);
    }

    [Fact]
    public void PetEgg_RejectedWhenPetsFull()
    {
        var egg = Usable(ConsumableKind.PetEgg, 280);

        Assert.Equal(["PETS_FULL"], ConsumableUse.CanUse(Full(Hero, petCount: PetRules.MaxPets), egg));
        Assert.Empty(ConsumableUse.CanUse(Full(Hero, petCount: PetRules.MaxPets - 1), egg));
    }

    // 規格 pets「Pet listing」：上限 50 隻——已有 49 隻還能孵第五十隻，50 隻時第五十一隻被拒絕
    [Fact]
    public void The_fiftieth_pet_is_kept_and_the_fifty_first_is_refused()
    {
        var egg = Usable(ConsumableKind.PetEgg, 280);

        Assert.Empty(ConsumableUse.CanUse(Full(Hero, petCount: 49), egg));
        Assert.Equal(["PETS_FULL"], ConsumableUse.CanUse(Full(Hero, petCount: 50), egg));
    }

    // EggEncounters 是蛋的地點的遭遇列。物種照孵化規則：任務怪不算，候選都是 Common，稀有度擲 rand(1,70)、⌊2 × 0.5⌋ = 1 → 第二隻；
    // 接著等級 rand(1,1)、個性 rand(1,4) 擲 0.3 → 2
    [Fact]
    public void PetEgg_HatchesByRarityAmongThePlacesMonsters()
    {
        MonsterDefinition[] monsters = [Monster("first"), Monster("quest", missionId: "hunt"), Monster("second")];
        var random = new ScriptedRandom(0.0, 0.0, 0.5, 0.0, 0.3);

        var outcome = ConsumableUse.Apply(Full(Hero, monsters: monsters), Usable(ConsumableKind.PetEgg, 280), Now, random);

        Assert.Equal(new CapturedPet("second", "怪物second", PetPersonality.Cold, Level: 1, Intimacy: 0, Now), outcome.Pet);
        Assert.Equal(4, random.Consumed);
        Assert.Equal(Hero, outcome.Character);
        Assert.Empty(outcome.GrantedItemIds);
    }

    // 規格 region-eggs「The level is rolled after the species」：唯一候選史萊姆、遭遇列 3–5 與 4–8 → 等級在 3～8 擲；
    // 稀有度 rand(1,70) 擲 0.0、物種 NextInt(1)、等級 rand(3,8) 擲 0.5 → 6、個性 rand(1,4) 擲 0.3 → 2 冷酷；蛋的 amount 不影響寵物
    [Fact]
    public void Hatching_rolls_level_inside_the_place_range()
    {
        var slime = Monster("slime");
        EggEncounter[] rows = [new(slime, 3, 5), new(slime, 4, 8)];
        var random = new ScriptedRandom(0.0, 0.0, 0.0, 0.5, 0.3);

        var hatched = ConsumableUse.Apply(Full(Hero) with { EggEncounters = rows }, Usable(ConsumableKind.PetEgg, 280), Now, random).Pet!.ToPet();
        var fromAmountOne = ConsumableUse.Apply(Full(Hero) with { EggEncounters = rows }, Usable(ConsumableKind.PetEgg, 1), Now, new ScriptedRandom(0.0, 0.0, 0.0, 0.5, 0.3)).Pet!.ToPet();

        Assert.Equal(("slime", 6, 0, PetPersonality.Cold), (hatched.MonsterId, hatched.Level, hatched.Intimacy, hatched.Personality));
        Assert.Equal(4, random.Consumed);
        Assert.Equal(fromAmountOne, hatched);
    }

    // 規格 pets「A roll above the highest level」：遭遇列 160–180 → 等級 150
    [Fact]
    public void Hatching_above_the_highest_pet_level_gives_a_level_150_pet()
    {
        EggEncounter[] rows = [new(Monster("dragon"), 160, 180)];

        var outcome = ConsumableUse.Apply(
            Full(Hero) with { EggEncounters = rows }, Usable(ConsumableKind.PetEgg, 280), Now, new ScriptedRandom(0.0, 0.0, 0.0, 0.5, 0.3));

        Assert.Equal(150, outcome.Pet!.Level);
    }

    // Lv1（exp 0／1000）加 20000 → 立刻升級，剩下的經驗小於下一級所需
    [Fact]
    public void ExperienceCapsule_LevelsUpImmediately()
    {
        var outcome = ConsumableUse.Apply(Full(Hero), Usable(ConsumableKind.ExperienceCapsule, 20000), Now, new ScriptedRandom(0.0));

        Assert.True(outcome.LevelsGained >= 1);
        Assert.Equal(1 + outcome.LevelsGained, outcome.Character.Level);
        Assert.True(outcome.Character.Experience < outcome.Character.NextLevelExperience);
    }

    // 規格 character-stats「A level from an experience item refills a wounded character」：每級 HP、SP 上限各 +1，裝備 HP 上限 +50
    [Fact]
    public void 膠囊升級後回滿到含裝備的新上限()
    {
        var wounded = Hero with { HealthPoints = 12, ManaPoints = 0 };
        var context = Full(wounded) with { EquipmentAt = (_, _) => new EquipmentBonus(StatBonus.Zero with { MaxHealthPoints = 50 }) };

        var outcome = ConsumableUse.Apply(context, Usable(ConsumableKind.ExperienceCapsule, 1001), Now, new ScriptedRandom(0.0));

        Assert.Equal(1, outcome.LevelsGained);
        Assert.Equal((Hero.BaseMaxHealthPoints + 1 + 50, Hero.BaseMaxManaPoints + 1), (outcome.Character.HealthPoints, outcome.Character.ManaPoints));
    }

    // 經驗加在原有經驗上：500 + 300 = 800，未達 1000 不升級
    [Fact]
    public void ExperienceCapsule_AddsToExistingExp()
    {
        var hero = Hero with { Experience = 500 };

        var outcome = ConsumableUse.Apply(Full(hero), Usable(ConsumableKind.ExperienceCapsule, 300), Now, new ScriptedRandom(0.0));

        Assert.Equal(hero with { Experience = 800 }, outcome.Character);
        Assert.Equal(0, outcome.LevelsGained);
    }

    [Fact]
    public void CanUse_NewConsumablesAreUsable()
    {
        Assert.All(
            new[] { ConsumableKind.StoneBox, ConsumableKind.RefineBox, ConsumableKind.ExperienceCapsule },
            kind => Assert.Empty(ConsumableUse.CanUse(Full(Hero, petCount: PetRules.MaxPets), Usable(kind, 1))));
    }

    // 密藥從現在起算 Seconds 秒；不看先前同種的密藥（到期時刻不累加），由 repository 以同種覆蓋。角色不變、不擲骰
    [Fact]
    public void Elixir_StartsNowAndReplacesSameKind()
    {
        var elixir = TestItems.Consumable("exp-elixir", ConsumableKind.Elixir) with { Elixir = new ElixirSpec(BuffKind.Experience, 1.5, 3600) };
        var random = new ScriptedRandom(0.0);

        Assert.Empty(ConsumableUse.CanUse(Full(Hero), elixir));
        var outcome = ConsumableUse.Apply(Full(Hero), elixir, Now, random);

        Assert.Equal(new CharacterBuff(BuffKind.Experience, 1.5, Now, Now.AddSeconds(3600), "exp-elixir"), outcome.Buff);
        Assert.Equal(Buffs.Start("exp-elixir", elixir.Elixir!, Now), outcome.Buff);
        Assert.Equal(Hero, outcome.Character);
        Assert.Equal(0, random.Consumed);
    }

    // 規格範例：喝下 item-2257（物理傷害 ×1.05、7200 秒）記下道具
    [Fact]
    public void Elixir_RecordsTheItem()
    {
        var elixir = TestItems.Consumable("item-2257", ConsumableKind.Elixir) with { Elixir = new ElixirSpec(BuffKind.Attack, 1.05, 7200) };

        var outcome = ConsumableUse.Apply(Full(Hero), elixir, Now, new ScriptedRandom(0.0));

        Assert.Equal(new CharacterBuff(BuffKind.Attack, 1.05, Now, Now.AddSeconds(7200), "item-2257"), outcome.Buff);
    }

    // 寶箱檢查用的候選池：20 種等級 1 魔石（比魔石分類的 15 格多），外加不會從寶箱出現的等級 0 魔石
    private static readonly ItemDefinition[] BoxPool =
        [.. Enumerable.Range(1, 20).Select(index => Stone($"pool-stone-{index}", 1)), Stone("plain-stone", 0)];

    private static UseContext PoolContext(Character character) => new(character, Warrior, 0, BoxPool, [], Proficiency: 0, JobExperienceMultiplier: 1, MasterySkillName: null, (_, _) => EquipmentBonus.Zero);

    private static IReadOnlyList<InventoryEntry> StoneBag(int used, int quantity = 5) =>
        [.. Enumerable.Range(1, used).Select(index => TestItems.Entry(index, $"pool-stone-{index}", quantity))];

    // 魔石分類 15 格：已用格數各是不同、數量 5 的魔石；候選裡沒在背包的還有 20 − 已用 種，最壞情況每顆都要新格子
    [Theory]
    [InlineData(15, 1, false)]
    [InlineData(14, 1, true)]
    [InlineData(14, 2, false)]
    [InlineData(13, 2, true)]
    public void StoneBoxFits_WorstCasePerBox(int used, int granted, bool expected)
    {
        Assert.Equal(expected, ConsumableUse.StoneBoxFits(PoolContext(Hero), Usable(ConsumableKind.StoneBox, granted), StoneBag(used)));
    }

    // 候選 20 種都已在背包、數量未滿 99：開出什麼都疊得上，格子全滿（擴充 5 格共 20 格）也放得下
    [Fact]
    public void StoneBoxFits_AllCandidatesStackable()
    {
        var expanded = Hero with { BagExpansions = BagExpansions.None.Add(ItemCategory.Stone, 5) };

        Assert.True(ConsumableUse.StoneBoxFits(PoolContext(expanded), Usable(ConsumableKind.StoneBox, 2), StoneBag(20)));
    }

    // 同一批魔石都疊到 99：不能再疊，等於要新格子
    [Fact]
    public void StoneBoxFits_FullStacksNeedNewSlots()
    {
        var expanded = Hero with { BagExpansions = BagExpansions.None.Add(ItemCategory.Stone, 5) };

        Assert.False(ConsumableUse.StoneBoxFits(PoolContext(expanded), Usable(ConsumableKind.StoneBox, 1), StoneBag(20, InventoryRules.StackLimit)));
    }

    // 規格 character-stats「Drinking a maximum HP potion」：基礎 HP 上限 350 → 425，四項能力不變
    [Fact]
    public void StatPotion_AddsMaximumHealthToTheBaseMaximum()
    {
        var waterOfLife = TestItems.Consumable("water-of-life", ConsumableKind.StatPotion) with { Bonus = StatBonus.Zero with { MaxHealthPoints = 75 } };
        var character = Hero with { BaseMaxHealthPoints = 350 };

        var outcome = ConsumableUse.Apply(Context(character), waterOfLife, Now, new ScriptedRandom(0.0));

        Assert.Equal(425, outcome.Character.BaseMaxHealthPoints);
        Assert.Equal(character.Base, outcome.Character.Base);
    }

    // 規格 rebirth「A stat potion does not count」：力量 60、本輪成長力量 40，喝 +5 力量 → 65，本輪成長仍是 40
    [Fact]
    public void StatPotion_LeavesRoundGrowth()
    {
        var potion = TestItems.Consumable("strength-potion", ConsumableKind.StatPotion) with { Bonus = StatBonus.Zero with { Strength = 5 } };
        var growth = new RoundGrowth(new BaseStats(40, 0, 0, 0), 0, 0);
        var character = Hero with { Base = Hero.Base with { Strength = 60 }, RoundGrowth = growth };

        var outcome = ConsumableUse.Apply(Context(character), potion, Now, new ScriptedRandom(0.0));

        Assert.Equal((65, growth), (outcome.Character.Base.Strength, outcome.Character.RoundGrowth));
    }

    // 會改變角色或戰鬥倍率的道具（膠囊、能力藥水、密藥）先結算再套用；其他不影響未結算的戰鬥
    [Theory]
    [InlineData(ConsumableKind.ExperienceCapsule, true)]
    [InlineData(ConsumableKind.StatPotion, true)]
    [InlineData(ConsumableKind.Elixir, true)]
    [InlineData(ConsumableKind.StoneBox, false)]
    [InlineData(ConsumableKind.BagExpansion, false)]
    [InlineData(ConsumableKind.PetEgg, false)]
    public void SettlesFirst_CharacterChangingItems(ConsumableKind kind, bool expected)
    {
        Assert.Equal(expected, ConsumableUse.SettlesFirst(kind));
    }

    // 規格 job-proficiency-levels「Several levels at once」：Lv1 加 3185 → Lv2 剩 2185 > 2184 → Lv3 剩 1，兩級各 400；
    // 規格 elixir-buffs「A level-up from an experience capsule」：加 1001 升一級、熟練密藥 ×1.5 → 600
    [Theory]
    [InlineData(3185, 1.0, 800)]
    [InlineData(1001, 1.5, 600)]
    public void 膠囊升兩級加八百(int experience, double multiplier, long added)
    {
        var costed = Warrior with { ProficiencyLevelCosts = [10000, 10000, 10000, 10000, 10000] };
        var context = new UseContext(Hero, costed, 0, [], [], Proficiency: 0, JobExperienceMultiplier: multiplier, MasterySkillName: null, (_, _) => EquipmentBonus.Zero);

        var outcome = ConsumableUse.Apply(context, Usable(ConsumableKind.ExperienceCapsule, experience), Now, new ScriptedRandom(0.0));

        Assert.Equal(added, outcome.LevelUps.Sum(levelUp => levelUp.Proficiency));
    }
}
