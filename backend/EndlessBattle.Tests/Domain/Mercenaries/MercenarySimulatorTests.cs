using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Mercenaries;

// 除非另外指定，擲骰一律 0.0。地區 1 的 dummy（Lv5、hp 100、at 10、df 1、Meet 0）：
// 滿血的預設角色（測試戰士物理倍率 4，同 AdventureSimulatorTests）第 1 回合以 115 點擊倒，怪物不出手；獎勵經驗 100（怪物內容的固定值）、金錢 2（手算見 AdventureSimulatorTests）；打怪不給熟練度
public class MercenarySimulatorTests
{
    private static readonly DateTimeOffset Now = new(2026, 1, 10, 0, 0, 0, TimeSpan.Zero);

    private static readonly JobDefinition Warrior = new(
        "warrior", "戰士", Tier: 1, ParentId: null, StatRequirements: [], BaseStat.Strength,
        new JobGrowth(new(2, 3), new(0, 1), new(1, 2), new(0, 1), new(40, 60), new(2, 4)), Starting: null, TestJobs.WarriorDamage with { PhysicalWeights = new StatWeights(4.8, 0, 1.6, 0), Stability = 100 });

    private static readonly MercenaryDefinition Full = new("test", "測試傭兵", Price: 100, Fights: 10, MoneyPercent: 100, DropPercent: 100, ExperiencePercent: 100, DeathCost: 2);

    private static MonsterDefinition Monster(string id, int hp = 100, int at = 10, int df = 1) =>
        new(id, id, hp, ManaPoints: 5, at, MagicAttack: 0, df, MagicDefense: 1, Agility: 12, Spirit: 10, Element: 0, Meet: 0) { Experience = 100, Money = 2 };

    private static readonly MonsterDefinition Dummy = Monster("dummy");

    // 傭兵出擊的地點 1，不分區、等級 1
    private static PlaceEncounter[] Rows(params MonsterDefinition[] monsters) => TestEncounters.At(1, monsters);

    private static Character Hero() => TestCharacters.Default(accountId: 1, "勇者", 1, 1, Now) with { NextLevelExperience = 1_000_000_000 };

    private static MercenaryContract Contract(int remaining, DateTimeOffset nextFightAt) =>
        new("test", "阿傭", remaining, PlaceId: 1, nextFightAt, HiredAt: Now.AddDays(-3));

    private static MercenaryRun Run(
        Character character,
        MercenaryContract contract,
        MercenaryDefinition? definition = null,
        IReadOnlyList<MonsterDefinition>? monsters = null,
        CarriedPet? pet = null,
        IReadOnlyList<ActiveMission>? missions = null,
        IRandomSource? random = null,
        IReadOnlyList<EquippedSkill>? skills = null,
        EquipmentBonus? equipment = null,
        IReadOnlyList<PlaceEncounter>? encounters = null,
        IReadOnlyList<DropEntry>? placeDrops = null) =>
        MercenarySimulator.Run(
            character, Warrior, [], contract, definition ?? Full, encounters ?? Rows([.. monsters ?? [Dummy]]), skills ?? [], equipment ?? EquipmentBonus.Zero, pet, missions ?? [], Now,
            random ?? new ScriptedRandom(0.0),
            proficiency: 0,
            masterySkillName: null,
            conditions: new PlaceConditions(1, placeDrops ?? []));

    // 規格 monster-encounters「A mercenary follows the stars of its place」：第 3 星加 26 級、Dummy 的列 2 級，打到的是 28 級（金錢照 28 級放大）
    [Fact]
    public void Mercenary_FollowsTheStarsOfItsPlace()
    {
        var rich = Dummy with { Money = 40 };
        PlaceEncounter[] rows = [TestEncounters.Row(rich, 1, minimumLevel: 2, maximumLevel: 2)];
        MercenaryFight FightAt(PlaceConditions conditions) => Assert.Single(MercenarySimulator.Run(
            Hero(), Warrior, [], Contract(1, Now), Full, rows, [], new EquipmentBonus(StatBonus.Zero with { Attack = 10_000, Defense = 10_000 }), null, [], Now, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, conditions: conditions).Fights);

        Assert.Equal(MonsterLevel.Scale(40, 2), FightAt(PlaceConditions.Plain).Money);
        Assert.Equal(MonsterLevel.Scale(40, 28), FightAt(PlaceConditions.Plain with { Stars = 3, LevelBonus = 26 }).Money);
    }

    [Fact]
    public void Mercenary_FightsEveryHundredSeconds()
    {
        var start = Now.AddSeconds(-250);

        var run = Run(Hero(), Contract(10, start));

        Assert.Equal([start, start.AddSeconds(100), start.AddSeconds(200)], run.Fights.Select(fight => fight.At));
        Assert.Equal(Contract(7, start.AddSeconds(300)), run.Contract);
        Assert.All(run.Fights, fight => Assert.Equal(("dummy", MercenaryFightResult.Won, 100L, 2L), (fight.MonsterId, fight.Result, fight.Experience, fight.Money)));
        Assert.Equal(3 * 100, run.Character.Experience);
        Assert.Equal(2000 + 3 * 2, run.Character.Money);
        Assert.Equal(0, run.Proficiency);
    }

    // 規格 monster-experience「A mercenary's share」：經驗 1000 的怪、傭兵經驗 50% → 勝場 500；
    // 超限的部分經驗 round(1000 × 0.36 × (27/60)²) = 73 也打五折 → 36.5 → 37
    [Fact]
    public void 傭兵經驗照折扣()
    {
        var half = Full with { ExperiencePercent = 50 };
        var feeble = Hero() with { Base = Hero().Base with { Strength = 0, Agility = 0 } };

        var win = Run(Hero(), Contract(10, Now), half, monsters: [Dummy with { Experience = 1000 }]);
        var timeout = Run(
            feeble, Contract(10, Now), half, monsters: [Monster("rock", hp: 60, at: 40, df: 1000) with { Experience = 1000 }],
            equipment: new EquipmentBonus(StatBonus.Zero with { Defense = 1000 }));

        Assert.Equal((MercenaryFightResult.Won, 500L), (win.Fights.Single().Result, win.Fights.Single().Experience));
        Assert.Equal((MercenaryFightResult.Timeout, 37L), (timeout.Fights.Single().Result, timeout.Fights.Single().Experience));
    }

    // 規格 monster-levels「Money is the monster's base money times its level multiplier」：傭兵的金錢折扣乘在放大後的金錢上，
    // money 40 的怪 Lv 10 是 62、金錢 50% → 31；大區經驗倍率 1.5 也照乘：經驗 100 × 1.5513 × 1.5 = 232.7 → 233，經驗 100% 不折
    [Fact]
    public void Mercenary_DiscountsTheScaledMoneyAndScalesExperienceByArea()
    {
        var halfMoney = Full with { MoneyPercent = 50 };

        var run = MercenarySimulator.Run(
            Hero(), Warrior, [], Contract(1, Now), halfMoney, [TestEncounters.Row(Dummy with { Money = 40 }, 1, minimumLevel: 10, maximumLevel: 10)], [], EquipmentBonus.Zero, null,
            [], Now, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, conditions: new PlaceConditions(1.5, []));

        var fight = Assert.Single(run.Fights);
        Assert.Equal((MercenaryFightResult.Won, 233L, 31L), (fight.Result, fight.Experience, fight.Money));
    }

    [Fact]
    public void Mercenary_DiscountsExpAndMoney()
    {
        var half = Full with { ExperiencePercent = 50, MoneyPercent = 50 };

        var full = Run(Hero(), Contract(10, Now.AddSeconds(-500)), Full, random: new SeededRandom(7));
        var discounted = Run(Hero(), Contract(10, Now.AddSeconds(-500)), half, random: new SeededRandom(7));

        Assert.Equal(6, full.Fights.Count);
        Assert.All(full.Fights, fight => Assert.Equal(("dummy", MercenaryFightResult.Won, 100L), (fight.MonsterId, fight.Result, fight.Experience)));
        Assert.Equal(
            full.Fights.Select(fight => (fight.MonsterId, fight.Result, MercenaryRules.Discount(fight.Experience, 50), MercenaryRules.Discount(fight.Money, 50))),
            discounted.Fights.Select(fight => (fight.MonsterId, fight.Result, fight.Experience, fight.Money)));
        Assert.Equal(full.Fights.Sum(fight => MercenaryRules.Discount(fight.Experience, 50)), discounted.Character.Experience);
    }

    // hornet（hp 200）：玩家第 1 回合 115 點打不死，怪物還手；Hp 1 的角色會倒下，傭兵以滿血開打所以第 2 回合擊倒。
    // 傭兵沒有補給參數也不住宿；角色的 Hp／Sp 原樣留著
    [Fact]
    public void Mercenary_FightsAtFullHealthWithoutTouchingCharacterHp()
    {
        var hornet = Monster("hornet", hp: 200);
        var wounded = Hero() with { HealthPoints = 1, ManaPoints = 3 };
        Assert.Equal(
            CombatSide.Monster,
            WogBattle.Run(CombatBridge.ToCombatant(wounded, Warrior, []), CombatantState.From(hornet), new ScriptedRandom(0.0)).Winner);

        var run = Run(wounded, Contract(10, Now), monsters: [hornet]);

        Assert.Equal(MercenaryFightResult.Won, Assert.Single(run.Fights).Result);
        Assert.Equal((1, 3), (run.Character.HealthPoints, run.Character.ManaPoints));
    }

    // 能力全 1 的角色打 brute（at 40、df 1000）：每場都輸（或超限），次數每場 −2
    [Fact]
    public void Mercenary_LossesCostDeathCost()
    {
        var weak = Hero() with { Base = new BaseStats(1, 1, 1, 1) };
        var brute = Monster("brute", hp: 60, at: 40, df: 1000);

        var run = Run(weak, Contract(10, Now.AddSeconds(-200)), monsters: [brute]);

        Assert.Equal(3, run.Fights.Count);
        Assert.All(run.Fights, fight => Assert.NotEqual(MercenaryFightResult.Won, fight.Result));
        Assert.Equal(4, run.Contract!.Remaining);
        Assert.Equal(0, run.Proficiency);
        Assert.Empty(run.DroppedItemIds);
    }

    // 超限：部分經驗 round(100 × 0.36 × (27/60)²) = 7（同 AdventureSimulatorTests.Adventure_TimeoutGivesPartialExpOnly）再打五折 → 3.5 → 4，沒有金錢，次數 −DeathCost
    [Fact]
    public void Mercenary_TimeoutGivesDiscountedPartialExp()
    {
        var rock = Monster("rock", hp: 60, at: 40, df: 1000);
        var half = Full with { ExperiencePercent = 50 };

        // 力量、敏捷 0 → 每下 1 點；穿物理護甲 1000 的裝備，rock 每下 6、滿血 350 撐過 40 回合，打到超限
        var feeble = Hero() with { Base = Hero().Base with { Strength = 0, Agility = 0 } };
        var run = Run(feeble, Contract(10, Now), half, monsters: [rock], equipment: new EquipmentBonus(StatBonus.Zero with { Defense = 1000 }));

        var fight = Assert.Single(run.Fights);
        Assert.Equal((MercenaryFightResult.Timeout, 4L, 0L), (fight.Result, fight.Experience, fight.Money));
        Assert.Equal(8, run.Contract!.Remaining);
    }

    // 規格 mercenaries：Last fight——剩 1 場打完，契約消失
    [Fact]
    public void Mercenary_LastFightRemovesTheContract()
    {
        var run = Run(Hero(), Contract(1, Now));

        Assert.Equal(MercenaryFightResult.Won, Assert.Single(run.Fights).Result);
        Assert.Null(run.Contract);
    }

    [Fact]
    public void Mercenary_StopsWhenFightsRunOut()
    {
        var run = Run(Hero(), Contract(2, Now.AddSeconds(-900)));

        Assert.Equal([Now.AddSeconds(-900), Now.AddSeconds(-800)], run.Fights.Select(fight => fight.At));
        Assert.Null(run.Contract);
    }

    // 兩天前就該開打：從 now − 86400 的格點起算，到 now（含）共 865 場
    [Fact]
    public void Mercenary_SkipsFightsOlderThanOneDay()
    {
        var run = Run(Hero(), Contract(10_000, Now.AddDays(-2)));

        Assert.Equal(865, run.Fights.Count);
        Assert.Equal(Now.AddSeconds(-86_400), run.Fights[0].At);
        Assert.Equal(Now, run.Fights[^1].At);
        Assert.Equal(Contract(10_000 - 865, Now.AddSeconds(100)), run.Contract);
    }

    // 不在 now 的格線上：NextFightAt = now − 2 天 − 30 秒，跳過的場次照原本的格點走，
    // 第一場是不早於 now − 86400 的格點 now − 86330，最後一場 now − 30，共 864 場
    [Fact]
    public void Mercenary_SkipsToTheFirstGridPointWithinOneDay()
    {
        var nextFightAt = Now.AddDays(-2).AddSeconds(-30);

        var run = Run(Hero(), Contract(10_000, nextFightAt));

        Assert.Equal(864, run.Fights.Count);
        Assert.Equal(Now.AddSeconds(-86_400 + 70), run.Fights[0].At);
        Assert.All(run.Fights, fight => Assert.Equal(0, (fight.At - nextFightAt).Ticks % TimeSpan.FromSeconds(100).Ticks));
        Assert.Equal(Now.AddSeconds(-30), run.Fights[^1].At);
        Assert.Equal(Contract(10_000 - 864, Now.AddSeconds(70)), run.Contract);
    }

    // 傭兵也照遭遇列的等級打放大後的怪：Lv 3 的 dummy 經驗 100 × 1.05² = 110.25 → 110
    [Fact]
    public void Mercenary_FightsTheMonsterAtTheRowsLevel()
    {
        var run = Run(Hero(), Contract(1, Now), encounters: [TestEncounters.Row(Dummy, 1, minimumLevel: 3, maximumLevel: 3)]);

        var fight = Assert.Single(run.Fights);
        Assert.Equal((MercenaryFightResult.Won, 110L), (fight.Result, fight.Experience));
    }

    [Fact]
    public void Mercenary_NeverMeetsGlobalMonsters()
    {
        var ghost = Monster("ghost");

        var run = Run(
            Hero(), Contract(100, Now.AddSeconds(-3000)), encounters: [TestEncounters.Row(ghost, MonsterPool.GlobalPlaceId), .. Rows(Dummy)], random: new SeededRandom(7));

        Assert.Equal(31, run.Fights.Count);
        Assert.All(run.Fights, fight => Assert.Equal("dummy", fight.MonsterId));
    }

    // 擊殺時刻＝場次時刻（now − 300、−200、−100、now 四場）：兩個任務都在第 2 場之前接取，第 1 場不算；
    // 每日任務在第 3、4 場之間（now − 50）過期，第 4 場也不算。以 now 計擊殺的話一般任務會是 4、每日任務是 0
    [Fact]
    public void Mercenary_CountsMissionKills()
    {
        var start = Now.AddSeconds(-300);
        var hunt = TrackedMissions.Single("hunt", "討伐", "dummy", Required: 10, Progress: 0, AcceptedAt: start.AddSeconds(50), ExpiresAt: null);
        var daily = TrackedMissions.Single("daily", "每日", "dummy", Required: 10, Progress: 0, AcceptedAt: start.AddSeconds(50), ExpiresAt: Now.AddSeconds(-50));

        var run = Run(Hero(), Contract(10, start), missions: [hunt, daily]);

        Assert.Equal(4, run.Fights.Count);
        TrackedMissions.AssertSame([hunt.WithProgress(3), daily.WithProgress(2)], run.Missions);
    }

    private static readonly MonsterDefinition Herald = new(
        "herald", "信使", HealthPoints: 0, ManaPoints: 0, Attack: 0, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 0, Spirit: 0, Element: 0, Meet: 0)
    {
        Experience = 0,
        MissionId = "visit",
        Npc = true,
    };

    private static ActiveMission Visit(DateTimeOffset acceptedAt) =>
        TrackedMissions.Single("visit", "拜訪", "herald", Required: 2, Progress: 0, AcceptedAt: acceptedAt, ExpiresAt: null);

    // 兩個回合都遇到 NPC：任務 +2，次數不變
    [Fact]
    public void Mercenary_NpcAdvancesMissionWithoutUsingCount()
    {
        var start = Now.AddSeconds(-100);

        var run = Run(Hero(), Contract(5, start), monsters: [Herald], missions: [Visit(start)]);

        TrackedMissions.AssertSame([Visit(start).WithProgress(2)], run.Missions);
        Assert.Equal(Contract(5, start.AddSeconds(200)), run.Contract);
    }

    [Fact]
    public void Mercenary_NpcNotInReport()
    {
        var start = Now.AddSeconds(-100);
        var hero = Hero();

        var run = Run(hero, Contract(5, start), monsters: [Herald], missions: [Visit(start)]);

        Assert.Empty(run.Fights);
        Assert.Equal(hero, run.Character);
    }

    // 寶物 30% → 分母 ⌊10 × 0.9 × 1.7⌋ = 15。掉落是該場最後一骰（NextExp 很大、不升級），先數出全 0.0 時一場用掉幾骰，
    // 再把最後一骰換成 0.067：分母 15 → ⌊1.005⌋ + 1 = 2 落空；寶物 100%（分母 9）→ ⌊0.603⌋ + 1 = 1 掉落
    [Fact]
    public void Mercenary_AppliesDropDenominatorFactor()
    {
        var looter = Dummy with { Drops = [new DropEntry("ore", 10)] };
        var stingy = Full with { DropPercent = 30 };
        var counter = new ScriptedRandom(0.0);
        Run(Hero(), Contract(10, Now), stingy, monsters: [looter], random: counter);
        double[] script = [.. Enumerable.Repeat(0.0, counter.Consumed - 1), 0.067];

        var discounted = Run(Hero(), Contract(10, Now), stingy, monsters: [looter], random: new ScriptedRandom(0.0, script));
        var plain = Run(Hero(), Contract(10, Now), Full, monsters: [looter], random: new ScriptedRandom(0.0, script));

        Assert.Empty(Assert.Single(discounted.Fights).Drops);
        Assert.Empty(discounted.DroppedItemIds);
        Assert.Equal(["ore"], Assert.Single(plain.Fights).Drops);
        Assert.Equal(["ore"], plain.DroppedItemIds);
    }

    // 規格 monster-levels「Both tables drop」：傭兵也是怪物的掉落在前、出擊地點的在後
    [Fact]
    public void Mercenary_RollsTheMonsterDropsThenThePlaceDrops()
    {
        var run = Run(Hero(), Contract(10, Now), monsters: [Dummy with { Drops = [new DropEntry("ore", 1)] }], placeDrops: [new DropEntry("herb", 1)]);

        Assert.Equal(["ore", "herb"], Assert.Single(run.Fights).Drops);
        Assert.Equal(["ore", "herb"], run.DroppedItemIds);
    }

    // 地點的掉落也乘傭兵的分母倍率：同 Mercenary_AppliesDropDenominatorFactor，只是掉落寫在地點
    [Fact]
    public void Mercenary_AppliesDropDenominatorFactorToPlaceDrops()
    {
        DropEntry[] placeDrops = [new DropEntry("ore", 10)];
        var stingy = Full with { DropPercent = 30 };
        var counter = new ScriptedRandom(0.0);
        Run(Hero(), Contract(10, Now), stingy, random: counter, placeDrops: placeDrops);
        double[] script = [.. Enumerable.Repeat(0.0, counter.Consumed - 1), 0.067];

        var discounted = Run(Hero(), Contract(10, Now), stingy, random: new ScriptedRandom(0.0, script), placeDrops: placeDrops);
        var plain = Run(Hero(), Contract(10, Now), Full, random: new ScriptedRandom(0.0, script), placeDrops: placeDrops);

        Assert.Empty(Assert.Single(discounted.Fights).Drops);
        Assert.Equal(["ore"], Assert.Single(plain.Fights).Drops);
    }

    // 999 + 100 > 1000 → Lv2，剩 99，成長取下限 (2,0,1,1,1,0,0)
    [Fact]
    public void Mercenary_LevelsUpTheCharacter()
    {
        var run = Run(Hero() with { Experience = 999, NextLevelExperience = 1000 }, Contract(10, Now));

        Assert.Equal(1, run.LevelsGained);
        Assert.Equal((2, 99L), (run.Character.Level, run.Character.Experience));
        Assert.Equal(new BaseStats(14, 12, 13, 10), run.Character.Base);
    }

    // 規格 character-stats：傭兵代打升級，受傷的角色也回滿到含裝備的新上限（成長取下限 HP +40、SP +2，裝備 HP 上限 +50）
    [Fact]
    public void 傭兵造成的升級也回滿()
    {
        var hero = Hero() with { Experience = 999, NextLevelExperience = 1000, HealthPoints = 12, ManaPoints = 0 };

        var run = Run(hero, Contract(1, Now), equipment: new EquipmentBonus(StatBonus.Zero with { MaxHealthPoints = 50 }));

        Assert.Equal(1, run.LevelsGained);
        Assert.Equal((hero.BaseMaxHealthPoints + 40 + 50, hero.BaseMaxManaPoints + 2), (run.Character.HealthPoints, run.Character.ManaPoints));
    }

    // 升到 Lv2 裝備才有效（物理攻擊 +100000）：第一場打不贏 10 萬血的怪、但經驗早已夠升級，升級後第二場就打贏
    [Fact]
    public void 傭兵升級後下一場用新的裝備加成()
    {
        var run = MercenarySimulator.Run(
            Hero() with { Experience = 1001, NextLevelExperience = 1000 }, Warrior, [], Contract(10, Now.AddSeconds(-100)), Full, Rows(Monster("rock", hp: 100_000, at: 5000)), [],
            EquipmentBonus.Zero, null, [], Now, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null,
            equipmentAt: (state, _) => state.Level < 2 ? EquipmentBonus.Zero : new EquipmentBonus(StatBonus.Zero with { Attack = 100_000 }));

        Assert.Equal([MercenaryFightResult.Lost, MercenaryFightResult.Won], run.Fights.Select(fight => fight.Result));
    }

    // 升到 Lv2 武器才有效、附帶的技能回合開頭削掉怪物全部 HP：第一場打不贏 10 萬血的怪，升級後第二場就打贏
    [Fact]
    public void 傭兵升級後下一場用新的技能欄()
    {
        var finisher = new SkillDefinition("星芒", "星芒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new PercentDamageEffect(100, 0)])]);

        var run = MercenarySimulator.Run(
            Hero() with { Experience = 1001, NextLevelExperience = 1000 }, Warrior, [], Contract(10, Now.AddSeconds(-100)), Full, Rows(Monster("rock", hp: 100_000, at: 5000)), [],
            EquipmentBonus.Zero, null, [], Now, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null,
            skillsAt: (state, _) => state.Level < 2 ? [] : [new EquippedSkill(finisher, 1, SkillLoadout.WeaponSlot)]);

        Assert.Equal([MercenaryFightResult.Lost, MercenaryFightResult.Won], run.Fights.Select(fight => fight.Result));
    }

    // 規格 level-up-popup：傭兵戰鬥造成的升級也進升級回報。同上的一級：LevelUps 帶 Lv2、成長 (2,0,1,0)（基礎 (12,12,12,10) → (14,12,13,10)）
    [Fact]
    public void 傭兵造成的升級併進回報()
    {
        var run = Run(Hero() with { Experience = 999, NextLevelExperience = 1000 }, Contract(10, Now));

        var levelUp = Assert.Single(run.LevelUps);
        Assert.Equal((2, new BaseStats(2, 0, 1, 0)), (levelUp.NewLevel, levelUp.Growth));
        Assert.Equal(run.Proficiency, levelUp.Proficiency);
    }

    // 傭兵戰鬥照新規則帶攜帶中的寵物：rock 不還手、護甲 2000、HP 1000，主角（物理上限 77）每下只剩個位數，40 回合超限不是勝場。
    // 寵物物種攻擊 180、敏捷與精神 1：跟主角有的三項（物理上限、敏捷、精神）比，平均不到 1 倍 → 親密度 100 的登場率 40；
    // 擲 0.0 第 1 回合就登場、之後活力都過，寵物每下打進三四十點，跟主角一起打倒 rock
    [Fact]
    public void Carried_pet_fights_with_the_new_rules()
    {
        var rock = Monster("rock", hp: 1000, at: 0, df: 2000);
        var species = new MonsterDefinition("test-beast", "test-beast", 500, ManaPoints: 0, Attack: 180, MagicAttack: 0, Defense: 1, MagicDefense: 1, Agility: 1, Spirit: 1, Element: 0, Meet: 0)
            { Experience = 0, Money = 0 };
        var pet = new CarriedPet(TestPets.Create(intimacy: 100), species);

        var with = Run(Hero(), Contract(10, Now), monsters: [rock], pet: pet);
        var without = Run(Hero(), Contract(10, Now), monsters: [rock]);

        Assert.Equal(MercenaryFightResult.Won, Assert.Single(with.Fights).Result);
        Assert.NotEqual(MercenaryFightResult.Won, Assert.Single(without.Fights).Result);
    }

    [Fact]
    public void Run_MonsterSkillsApply_InMercenaryFight()
    {
        // 怪物回合開頭削掉傭兵全部 HP：傭兵還沒出手就輸了
        var finisher = new SkillDefinition("星芒", "星芒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new PercentDamageEffect(100, 0)])]);
        var monster = Dummy with { Skills = [new EquippedSkill(finisher, 1, 1)] };

        var run = Run(Hero(), Contract(10, Now), monsters: [monster]);

        Assert.Equal(MercenaryFightResult.Lost, run.Fights.Single().Result);
    }

    [Fact]
    public void Run_WeaponSkillApplies_InMercenaryFight()
    {
        // 武器附帶的技能回合開頭削掉怪物全部 HP：傭兵本來打不贏血量這麼高的怪
        var finisher = new SkillDefinition("星芒", "星芒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 40)], [new SkillCost(SkillCostKind.SkillPoints, 9)], [new PercentDamageEffect(100, 0)])]);
        var skills = SkillLoadout.WithWeaponSkill([], new WeaponSkillSpec("星芒", 1, 100), _ => finisher);
        var tough = Monster("tough", hp: 10_000_000);

        var without = Run(Hero(), Contract(10, Now), monsters: [tough]);
        var with = Run(Hero(), Contract(10, Now), monsters: [tough], skills: skills);

        Assert.NotEqual(MercenaryFightResult.Won, without.Fights.Single().Result);
        Assert.Equal(MercenaryFightResult.Won, with.Fights.Single().Result);
    }

    // 規格 job-proficiency-levels「sources of a level-up」：傭兵戰鬥升一級（999 + 100 > 1000）給現職 400；
    // 規格 elixir-buffs：倍率看那一場的戰鬥時刻，熟練密藥 ×1.5 生效時給 600
    [Theory]
    [InlineData(false, 400)]
    [InlineData(true, 600)]
    public void 傭兵戰鬥升級加四百熟練度(bool elixir, long added)
    {
        var costed = Warrior with { ProficiencyLevelCosts = [10000, 10000, 10000, 10000, 10000] };
        IReadOnlyList<CharacterBuff> buffs = elixir ? [new(BuffKind.JobExperience, 1.5, Now.AddHours(-1), Now.AddHours(1))] : [];

        var run = MercenarySimulator.Run(
            Hero() with { Experience = 999, NextLevelExperience = 1000 }, costed, [], Contract(1, Now), Full, Rows(Dummy), [], EquipmentBonus.Zero, null, [], Now,
            new ScriptedRandom(0.0), proficiency: 1000, buffs: buffs, masterySkillName: null);

        Assert.Equal(1, run.LevelsGained);
        Assert.Equal(added, run.Proficiency);
    }

    // 規格 elixir-buffs：倍率看每一場的戰鬥時刻。rich 每場給經驗 2,000，每場剛好升一級（999 + 2,000 升 Lv2 剩 1,999；再 2,000 超過 Lv2 的 2,184 升 Lv3）：Lv1 999 → 第一場（Now−100 秒）升 Lv2、第二場（Now）升 Lv3；
    // 熟練密藥在 Now−50 秒到期 → 第一場的升級拿 600、第二場拿 400
    [Fact]
    public void 密藥在兩場之間到期前後各拿各的倍率()
    {
        var costed = Warrior with { ProficiencyLevelCosts = [10000, 10000, 10000, 10000, 10000] };
        var rich = Monster("rich", at: 120) with { Experience = 2000 };
        IReadOnlyList<CharacterBuff> buffs = [new(BuffKind.JobExperience, 1.5, Now.AddHours(-1), Now.AddSeconds(-50))];

        var run = MercenarySimulator.Run(
            Hero() with { Experience = 999, NextLevelExperience = 1000 }, costed, [], Contract(2, Now.AddSeconds(-100)), Full, Rows(rich), [], EquipmentBonus.Zero, null, [],
            Now, new ScriptedRandom(0.0), proficiency: 0, buffs: buffs, masterySkillName: null);

        Assert.Equal(2, run.Fights.Count);
        Assert.Equal([600L, 400L], run.LevelUps.Select(levelUp => levelUp.Proficiency));
        Assert.Equal(1000, run.Proficiency);
    }

    // 規格 elixir-buffs「Elixir and lodging of the same kind multiply」：傳入修練廂房 ×1.10 → 傭兵戰鬥升一級拿 440
    [Fact]
    public void 住宿倍率乘在傭兵升級的熟練度上()
    {
        var costed = Warrior with { ProficiencyLevelCosts = [10000, 10000, 10000, 10000, 10000] };
        IReadOnlyList<CharacterBuff> lodgings = [new(BuffKind.JobExperience, 1.10, Now.AddHours(-1), Now.AddHours(1))];

        var run = MercenarySimulator.Run(
            Hero() with { Experience = 999, NextLevelExperience = 1000 }, costed, [], Contract(1, Now), Full, Rows(Dummy), [], EquipmentBonus.Zero, null, [], Now,
            new ScriptedRandom(0.0), proficiency: 0, lodgings: lodgings, masterySkillName: null);

        Assert.Equal(440, Assert.Single(run.LevelUps).Proficiency);
    }
}
