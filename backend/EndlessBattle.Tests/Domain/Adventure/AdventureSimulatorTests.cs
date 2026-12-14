using System.Text.Json;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Adventure;

// 除非另外指定，擲骰一律 0.0：rand 取下限、NextInt 取 0、遇敵擲骰 rand(0,100) = 0 → 只有 Meet 0 的怪物入選。
// 預設角色（TestCharacters.Default）：Lv1、Base (12,12,12,10,12,10,10)、Hp 60／350、Sp 25／91。
// 測試用戰士的物理倍率 4：(12×1.2＋12×0.4)×4 = 76.8 → 物理 58～77。
// 對上 dummy（agi 12、df 1、無屬性）：agi 相同 → 50% 先攻，擲 0 玩家先攻；命中擲 0 必中；暴擊擲 0 < 5 → 77×1.5 = 115.5 → 116；
// 護甲 1 減傷 1/117 → 115 ≥ 100，第 1 回合在 1 秒擊倒，怪物不出手；
// 一場打完於 1.5 秒，隔 5 秒 → 每場 6.5 秒。
public class AdventureSimulatorTests
{
    private static readonly DateTimeOffset From = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);

    private static readonly JobDefinition Warrior = new(
        "warrior", "戰士", Tier: 1, ParentId: null, StatRequirements: [], BaseStat.Strength,
        new JobGrowth(new(2, 3), new(0, 1), new(1, 2), new(0, 1), new(40, 60), new(2, 4)), Starting: null, TestJobs.WarriorDamage with { PhysicalMultiplier = 4 });

    private static MonsterDefinition Monster(
        string id, int hp = 100, int at = 10, int df = 1, int meet = 0) =>
        new(id, id, hp, ManaPoints: 5, at, MagicAttack: 0, df, MagicDefense: 1, Agility: 12, Spirit: 10, Element: 0, meet) { Experience = 100, Money = 2 };

    private static ItemDefinition ItemOf(string id) => TestItems.Item(id, ItemCategory.Material) with { Name = $"名稱-{id}" };

    private static readonly MonsterDefinition Dummy = Monster("dummy");

    private static readonly PlaceDefinition Place = new(1, "平原", "central", [], new LevelRange(1, 10), Restricted: false);

    // 測試怪物都放在平原（不分區的列，等級 1）
    private static PlaceEncounter[] Rows(params MonsterDefinition[] monsters) => TestEncounters.At(Place.Id, monsters);

    private static Character Hero() => TestCharacters.Default(accountId: 1, "勇者", 1, 1, From);

    // 力量、敏捷 0：物理 0～0，減傷後至少 1 → 每下剛好 1 點
    private static Character Feeble(Character character) => character with { Base = character.Base with { Strength = 0, Agility = 0 } };

    // 跟 rock 耗到超限的角色：每下 1 點，HP 260 撐得住 rock 40 回合（暴擊 60 被物理護甲 1000 減到上限九成 → 每下 6），剩 20
    private static Character Holdout() => Feeble(Hero()) with { HealthPoints = 260 };

    // 防禦只來自裝備：耐打的角色穿物理護甲 1000 的裝備，怪物每下只打 1 點
    private static readonly EquipmentBonus Fortress = new(StatBonus.Zero with { Defense = 1000 });

    // 物理護甲 10、魔法護甲 10 的護甲：沿用改版前預設角色（體質、信仰各 10）挨打的算式
    private static readonly EquipmentBonus Armor = new(StatBonus.Zero with { Defense = 10, MagicDefense = 10 });

    private static readonly EquippedSkill Burst = new(TestSkills.Create("burst", SkillType.Active), Level: 1, Slot: 1);

    private static AdventureRun Run(Character character, double seconds, IRandomSource? random = null, params MonsterDefinition[] monsters) =>
        Run(character, seconds, skills: [], random, equipment: null, monsters);

    private static AdventureRun Run(
        Character character, double seconds, IReadOnlyList<EquippedSkill> skills, IRandomSource? random = null, EquipmentBonus? equipment = null,
        params MonsterDefinition[] monsters)
    {
        return AdventureSimulator.Run(
            character,
            Warrior,
            [],
            Place,
            Rows(monsters.Length == 0 ? [Dummy] : monsters),
            ItemOf,
            skills,
            From,
            From.AddSeconds(seconds),
            random ?? new ScriptedRandom(0.0),
            proficiency: 0,
            masterySkillName: null,
            equipment);
    }

    // 不輸出事件的推進（沒在看的時間）：整段照算、只進摘要；等待照看著的節奏，只看事件取捨
    private static AdventureRun Silent(
        Character character, double seconds, IReadOnlyList<EquippedSkill>? skills = null, EquipmentBonus? equipment = null, params MonsterDefinition[] monsters) =>
        AdventureSimulator.Run(
            character, Warrior, [], Place, Rows(monsters.Length == 0 ? [Dummy] : monsters), ItemOf, skills ?? [], From, From.AddSeconds(seconds), new ScriptedRandom(0.0),
            proficiency: 0, masterySkillName: null, equipment, reportEvents: false);

    // 擊殺 dummy（經驗 100、金錢 2，遇到時 Lv 1）、玩家 Lv1：經驗 100、金錢 2，都不擲骰；戰士沒有熟練度門檻，升級不給熟練度
    [Fact]
    public void Adventure_AppliesLevelUpsAndJobGains()
    {
        var run = Run(Hero() with { Experience = 999 }, seconds: 1);

        // 999 + 100 = 1099 > 1000 → Lv2，剩 99，下一級 6·4 + 1080·2 = 2184；成長各取下限 (2,0,1,1,1,0,0)、HP +40、SP +2
        var growth = new BaseStats(2, 0, 1, 0);
        Assert.Equal(new RewardEvent(1.0, Experience: 100, Money: 2), run.Events.OfType<RewardEvent>().Single());
        Assert.Equal(new LevelUpEvent(1.0, NewLevel: 2, growth, MaxHealthPointsGrowth: 40, MaxManaPointsGrowth: 2, Proficiency: 0, "戰士", 0, 0, null), run.Events.OfType<LevelUpEvent>().Single());
        Assert.Equal(2, run.Character.Level);
        Assert.Equal(99, run.Character.Experience);
        Assert.Equal(2184, run.Character.NextLevelExperience);
        Assert.Equal(2002, run.Character.Money);
        Assert.Equal(new BaseStats(14, 12, 13, 10), run.Character.Base);
        Assert.Equal(new AdvanceSummary(Fights: 1, Wins: 1, Losses: 0, Timeouts: 0, Experience: 100, Money: 2, Proficiency: 0, LevelsGained: 1, SkillsCast: 0), run.Summary);
        Assert.Empty(run.JobGains);
        Assert.True(run.EventsCoverAll);
    }

    [Fact]
    public void Adventure_EncounterCarriesHpAndSpOfBothSides()
    {
        var run = Run(Hero(), seconds: 1);

        Assert.Equal(
            new EncounterEvent(0, "dummy", MonsterName: "dummy", MonsterLevel: 1, MonsterHealthPoints: 100, MonsterMaxHealthPoints: 100, PlayerHealthPoints: 60, PlayerMaxHealthPoints: 350, PlayerManaPoints: 25, PlayerMaxManaPoints: 91),
            run.Events[0]);
        Assert.Contains(run.Events, battleEvent => battleEvent is RoundEvent);
        Assert.Contains(run.Events, battleEvent => battleEvent is AttackEvent);
    }

    [Fact]
    public void AdventureSimulator_EncounterCarriesMonsterName()
    {
        var slime = Monster("monster-1") with { Name = "史萊姆" };

        var run = Run(Hero(), seconds: 1, random: null, slime);

        var encounter = Assert.IsType<EncounterEvent>(run.Events[0]);
        Assert.Equal(("monster-1", "史萊姆"), (encounter.MonsterId, encounter.MonsterName));
    }

    // 規格 monster-encounters「A monster met at level 3」：列的等級 3 到 3，事件帶 Lv 3 與放大後的 HP 100 × 1.05² = 110.25 → 110
    [Fact]
    public void Run_Encounter_CarriesMonsterLevel()
    {
        var run = AdventureSimulator.Run(
            Hero(), Warrior, [], Place, [TestEncounters.Row(Dummy, Place.Id, minimumLevel: 3, maximumLevel: 3)], ItemOf, [], From, From.AddSeconds(1),
            new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null);

        var encounter = Assert.IsType<EncounterEvent>(run.Events[0]);
        Assert.Equal((3, 110, 110), (encounter.MonsterLevel, encounter.MonsterHealthPoints, encounter.MonsterMaxHealthPoints));
    }

    private static AdventureRun RunAtLevel(MonsterDefinition monster, int level, double seconds, double experienceMultiplier = 1) =>
        AdventureSimulator.Run(
            Hero(), Warrior, [], Place, [TestEncounters.Row(monster, Place.Id, minimumLevel: level, maximumLevel: level)], ItemOf, [], From, From.AddSeconds(seconds),
            new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, Armor, experienceMultiplier: experienceMultiplier);

    // 規格 monster-levels「Money by level」：money 40 的怪在 Lv 1、10、20 打幾場，每場都是 40、62、101，不擲骰
    [Theory]
    [InlineData(1, 40)]
    [InlineData(10, 62)]
    [InlineData(20, 101)]
    public void Adventure_MoneyIsTheBaseMoneyAtTheLevelMet(int level, long money)
    {
        var run = RunAtLevel(Dummy with { Money = 40 }, level, seconds: 120);

        var rewards = run.Events.OfType<RewardEvent>().ToList();
        Assert.True(rewards.Count >= 2);
        Assert.All(rewards, reward => Assert.Equal(money, reward.Money));
    }

    // 規格 monster-levels「A stronger area gives more」「Level and area multiply together」
    [Theory]
    [InlineData(100, 1, 150)]
    [InlineData(13, 10, 30)]
    public void Adventure_ExperienceIsScaledByLevelAndArea(int experience, int level, long expected)
    {
        var run = RunAtLevel(Dummy with { Experience = experience }, level, seconds: 1, experienceMultiplier: 1.5);

        Assert.Equal(expected, run.Events.OfType<RewardEvent>().First().Experience);
    }

    // 住宿：Lv ≤ 100 免費、回滿 HP 350／SP 91、死亡等 20 秒；第一場在 20 秒以滿血開打
    [Fact]
    public void Adventure_RestsBeforeNextFight_WhenDead()
    {
        var run = Run(Hero() with { HealthPoints = 0 }, seconds: 21);

        Assert.Equal(new RestEvent(0, Cost: 0, ExperiencePenalty: false, WaitSeconds: 20, Defeated: true), run.Events[0]);
        Assert.Equal(
            new EncounterEvent(20, "dummy", MonsterName: "dummy", MonsterLevel: 1, MonsterHealthPoints: 100, MonsterMaxHealthPoints: 100, PlayerHealthPoints: 350, PlayerMaxHealthPoints: 350, PlayerManaPoints: 91, PlayerMaxManaPoints: 91),
            run.Events[1]);
        Assert.Equal(1, run.Summary.Fights);
    }

    // 基礎 HP 上限 100、門檻 15：14 先住宿（未死亡等 10 秒）再以滿血開打；剛好 15 不住宿
    [Theory]
    [InlineData(14, true)]
    [InlineData(15, false)]
    public void Adventure_RestsBeforeFight_WhenHpBelowThreshold(int hp, bool rests)
    {
        var hero = Hero() with { BaseMaxHealthPoints = 100, HealthPoints = hp };

        var run = Run(hero, seconds: 11);

        if (rests)
        {
            Assert.Equal(new RestEvent(0, Cost: 0, ExperiencePenalty: false, WaitSeconds: 10, Defeated: false), run.Events[0]);
            var encounter = Assert.IsType<EncounterEvent>(run.Events[1]);
            Assert.Equal(10, encounter.AtSeconds);
            Assert.Equal(100, encounter.PlayerHealthPoints);
            Assert.Equal(100, encounter.PlayerMaxHealthPoints);
        }
        else
        {
            var encounter = Assert.IsType<EncounterEvent>(run.Events[0]);
            Assert.Equal(0, encounter.AtSeconds);
            Assert.Equal(15, encounter.PlayerHealthPoints);
            Assert.Equal(100, encounter.PlayerMaxHealthPoints);
        }
    }

    // 只略去住宿不算事件不完整：倒下的角色 1 秒內只有開場的住宿、沒有戰鬥，不輸出事件時 EventsCoverAll 仍為 true
    [Fact]
    public void Adventure_EventsCoverAll_WhenOnlyARestIsSkipped()
    {
        var run = Silent(Hero() with { HealthPoints = 0 }, seconds: 1);

        Assert.Empty(run.Events);
        Assert.Equal((Fights: 0, Rests: 1), (run.Summary.Fights, run.Summary.Rests));
        Assert.True(run.EventsCoverAll);
    }

    // Lv 101 死亡住宿：10 × 101 × 2.1 = 2121（高於最低 1010）；50 秒不輸出事件，0 秒的住宿不在事件裡，之後每場都秒殺 dummy、不再住宿
    [Fact]
    public void Run_RestsWithoutEvents_AreCountedInSummary()
    {
        var run = Silent(Hero() with { Level = 101, HealthPoints = 0, Money = 10_000 }, seconds: 50);

        Assert.Empty(run.Events.OfType<RestEvent>());
        Assert.Equal((Rests: 1, RestCost: 2121L, RestPenalties: 0), (run.Summary.Rests, run.Summary.RestCost, run.Summary.RestPenalties));
    }

    // Lv 101 死亡住宿要 2121、身上沒錢 → 改扣經驗，不收錢
    [Fact]
    public void Run_RestPaidWithExperience_CountsPenalty()
    {
        var run = Run(Hero() with { Level = 101, HealthPoints = 0, Money = 0 }, seconds: 1);

        Assert.Equal((Rests: 1, RestCost: 0L, RestPenalties: 1), (run.Summary.Rests, run.Summary.RestCost, run.Summary.RestPenalties));
    }

    // Lv 50 免費住宿：基礎 HP 上限 100、開場死亡 → 0 秒住宿 20 秒；20 秒對 brute 被一擊打倒（同 Adventure_CountsLossWithoutReward，打完於 2 秒），
    // 打完立刻在 22 秒再住宿；28 秒內共兩次
    [Fact]
    public void Run_FreeRests_CountWithoutCost()
    {
        var hero = Hero() with { Level = 50, BaseMaxHealthPoints = 100, HealthPoints = 0 };

        var run = Run(hero, seconds: 28, monsters: Monster("brute", hp: 60, at: 80, df: 1000));

        Assert.Equal([0, 22], run.Events.OfType<RestEvent>().Select(rest => Math.Round(rest.AtSeconds, 6)));
        Assert.Equal((Rests: 2, RestCost: 0L, RestPenalties: 0), (run.Summary.Rests, run.Summary.RestCost, run.Summary.RestPenalties));
    }

    // brute（hp 60、at 80、df 1000）：玩家暴擊 116 被物理護甲 1000 減到上限九成 → 12，打不死；怪物暴擊 80×1.5 = 120 ≥ 60（穿物理護甲 10 的護甲仍有 111），
    // 玩家先出手（1.0），怪物在 1.5 秒打倒玩家，打完於 2.0。敗場沒有獎勵；住宿跟這場同一次結算，HP 回滿 350
    [Fact]
    public void Adventure_CountsLossWithoutReward()
    {
        var run = Run(Hero(), seconds: 1, monsters: Monster("brute", hp: 60, at: 80, df: 1000));

        Assert.Equal(new DefeatEvent(1.5, CombatSide.Player), run.Events.OfType<DefeatEvent>().Single());
        Assert.Empty(run.Events.OfType<RewardEvent>());
        Assert.Equal(350, run.Character.HealthPoints);
        Assert.Equal(new AdvanceSummary(1, Wins: 0, Losses: 1, Timeouts: 0, Experience: 0, Money: 0, Proficiency: 0, LevelsGained: 0, SkillsCast: 0, Rests: 1), run.Summary);
        Assert.Empty(run.JobGains);
        Assert.Equal(22.0, run.ConsumedSeconds, 9);
    }

    // wall（hp 60）第 1 回合只挨 12；怪物暴擊 15 對物理護甲 10 → 9：HP 70 → 61，第 2 回合開頭仍低於 50%，擲 0 逃跑成功；
    // 61 不低於住宿門檻 52.5，逃跑後不住宿。
    // 逃跑算敗場、沒有任何報酬，但不是死亡（HP 不歸零）；第 1 回合兩下 1.0、1.5，第 2 回合 2.0 逃跑、打完於 2.5，再加場間 5 秒
    [Fact]
    public void Adventure_EscapeCountsAsLossWithoutRewards()
    {
        var coward = Hero() with { HealthPoints = 70, Settings = AdventureSettings.Default with { EscapeHealthPointsPercent = 50 } };

        var run = Run(coward, seconds: 1, skills: [], equipment: Armor, monsters: Monster("wall", hp: 60, at: 10, df: 1000));

        Assert.Equal(new EscapeEvent(2.0), run.Events.OfType<EscapeEvent>().Single());
        Assert.Empty(run.Events.OfType<RewardEvent>());
        Assert.Empty(run.Events.OfType<DefeatEvent>());
        Assert.Equal(
            new AdvanceSummary(1, Wins: 0, Losses: 1, Timeouts: 0, Experience: 0, Money: 0, Proficiency: 0, LevelsGained: 0, SkillsCast: 0, Escapes: 1),
            run.Summary);
        Assert.True(run.Character.HealthPoints > 0);
        Assert.Empty(run.JobGains);
        Assert.Equal(7.5, run.ConsumedSeconds, 9);
    }

    // 每場 6.5 秒；120 秒內在 0、6.5、…、117 開打共 19 場。輸出事件時每一場都在事件裡，沒有時間窗口
    [Fact]
    public void Adventure_ReportsEveryFightWhenEventsAreKept()
    {
        var run = Run(Hero(), seconds: 120);

        var encounters = run.Events.OfType<EncounterEvent>().ToList();
        Assert.Equal(19, encounters.Count);
        Assert.Same(encounters[0], run.Events[0]);
        Assert.Equal(0, encounters[0].AtSeconds);
        Assert.Equal(19, run.Summary.Fights);
        Assert.Equal(19, run.Summary.Wins);
        Assert.True(run.EventsCoverAll);
        Assert.Equal(123.5, run.ConsumedSeconds, 6);
    }

    // 468 秒內每場 1.5 + 5 = 6.5 秒，在 0、6.5、…、461.5 開打共 72 場，
    // 每場都全額 100／2，相鄰兩場的開打一直差 6.5 秒。NextExp 設得很大，避免升級改變獎勵（手算見 Adventure_AppliesLevelUpsAndJobGains 上方）
    [Fact]
    public void Adventure_EveryFightPaysFullAtNormalInterval()
    {
        var run = Run(Hero() with { NextLevelExperience = 1_000_000 }, seconds: 468);

        Assert.Equal(72, run.Summary.Fights);
        Assert.Equal((Experience: 72 * 100L, Money: 72 * 2L), (run.Summary.Experience, run.Summary.Money));
        var encounters = run.Events.OfType<EncounterEvent>().ToList();
        Assert.All(encounters.Zip(encounters.Skip(1)), pair => Assert.Equal(6.5, pair.Second.AtSeconds - pair.First.AtSeconds, 9));
        Assert.Equal(468, run.ConsumedSeconds, 6);
    }

    // 超限的部分經驗用放大後的 HP 與經驗：rock Lv 5 是 HP 60 × 1.2155 = 73、經驗 100 × 1.2155 = 122，
    // 傷害值 round(造成的傷害 ÷ 1.5)，經驗 round(122 × 0.36 × (傷害值 ÷ 73)²)；用原值算會不一樣。角色滿血 350 撐到超限
    [Fact]
    public void Adventure_TimeoutExpUsesTheScaledMonster()
    {
        var rock = Monster("rock", hp: 60, at: 40, df: 1000);

        var run = AdventureSimulator.Run(
            Holdout() with { HealthPoints = 350 }, Warrior, [], Place, [TestEncounters.Row(rock, Place.Id, minimumLevel: 5, maximumLevel: 5)], ItemOf, [], From, From.AddSeconds(1),
            new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, Fortress);

        var timeout = run.Events.OfType<TimeoutEvent>().Single();
        var damageValue = Math.Round(Math.Min(timeout.DamageDealt, 73) / 1.5m, MidpointRounding.AwayFromZero);
        var expected = (long)Math.Round(122 * 0.36m * damageValue * damageValue / (73m * 73m), MidpointRounding.AwayFromZero);
        Assert.Equal(expected, run.Events.OfType<RewardEvent>().Single().Experience);
        Assert.NotEqual(RewardFormulas.TimeoutExperience(100, 60, timeout.DamageDealt), expected);
    }

    // rock（hp 60、at 40、df 1000）對 Holdout（每下 1 點、HP 260、物理護甲 1000 → 每下挨 6）：40 回合後超限（1 + 80 × 0.5 = 41 秒），rock 剩 20、角色剩 20。
    // 累計傷害 40 → 傷害值 round(40 / 1.5) = 27；部分經驗 round(100 × 0.36 × (27/60)²) = round(7.29) = 7。沒有金錢與熟練度、不算敗場
    [Fact]
    public void Adventure_TimeoutGivesPartialExpOnly()
    {
        var rock = Monster("rock", hp: 60, at: 40, df: 1000);

        var run = Run(Holdout(), seconds: 1, skills: [], equipment: Fortress, monsters: rock);

        Assert.Equal(new TimeoutEvent(41, 40, 40), run.Events.OfType<TimeoutEvent>().Single());
        Assert.Equal(new RewardEvent(41, Experience: 7, Money: 0), run.Events.OfType<RewardEvent>().Single());
        Assert.Equal(new AdvanceSummary(1, Wins: 0, Losses: 0, Timeouts: 1, Experience: 7, Money: 0, Proficiency: 0, LevelsGained: 0, SkillsCast: 0, Rests: 1), run.Summary);
        Assert.Equal(20, run.Events.OfType<AttackEvent>().Last(attack => attack.Attacker == CombatSide.Monster).TargetHealthPointsAfter);
        Assert.Empty(run.JobGains);
        // HP 20 低於門檻 52.5：住宿從戰鬥結束那一刻開始、等 10 秒，不加場間的 5 秒
        Assert.Equal(new RestEvent(41, Cost: 0, ExperiencePenalty: false, WaitSeconds: 10, Defeated: false), run.Events.OfType<RestEvent>().Single());
        Assert.Equal(51, run.ConsumedSeconds, 9);
    }

    // 同上的超限場：不輸出事件，0 秒開打的那場打到 41 秒，接著的住宿也不在事件裡，但仍是這段結算最後的等待
    [Fact]
    public void Run_ClosingWait_IsTheLastWaitEvenWithoutEvents()
    {
        var run = Silent(Holdout(), seconds: 31, skills: [], equipment: Fortress, monsters: Monster("rock", hp: 60, at: 40, df: 1000));

        Assert.Empty(run.Events.OfType<RestEvent>());
        Assert.Equal(new RestEvent(41, Cost: 0, ExperiencePenalty: false, WaitSeconds: 10, Defeated: false), run.ClosingWait);
    }

    // 秒殺 dummy：打完於 1.5 秒、接著等 5 秒的間隔
    [Fact]
    public void Run_ClosingWait_IsTheIntervalAfterTheLastFight()
    {
        var run = Run(Hero(), seconds: 1);

        Assert.Equal(new IntervalEvent(1.5, 5), run.ClosingWait);
    }

    // 開場死亡：0 秒住宿 20 秒，1 秒內不再開打
    [Fact]
    public void Run_ClosingWait_IsTheRestAfterADefeat()
    {
        var run = Run(Hero() with { HealthPoints = 0 }, seconds: 1);

        Assert.Equal(new RestEvent(0, Cost: 0, ExperiencePenalty: false, WaitSeconds: 20, Defeated: true), run.ClosingWait);
    }

    // 開場倒下住宿 20 秒，接著遇到 NPC：收尾的是 NPC 之後的 5 秒間隔，不是前面的住宿
    [Fact]
    public void Run_ClosingWait_IsTheIntervalAfterAnNpc()
    {
        var run = RunWithMissions(Hero() with { HealthPoints = 0 }, seconds: 21, [Visit(required: 9)], monsters: Npc());

        Assert.IsType<RestEvent>(run.Events[0]);
        Assert.Equal(20, run.Events.OfType<NpcEncounterEvent>().Single().AtSeconds);
        Assert.Equal(new IntervalEvent(20, 5), run.ClosingWait);
    }

    [Fact]
    public void Run_ClosingWait_IsNoneWithoutTime()
    {
        Assert.Null(Run(Hero(), seconds: 0).ClosingWait);
    }

    // 遇敵擲骰 rand(0,100) = ⌊擲骰 × 101⌋：0.5 → 50，兩隻都入選，0.7 → NextInt(2) = 1 → wolf；
    // 0.3 → 30 恰好等於 wolf 的 Meet 30，m_meet ≤ rand 仍入選 → wolf；
    // 0.25 → 25，只有 Meet 0 的 sprite；全部 Meet 50 而擲出 0 → 沒有候選，退回全部怪物中均勻抽
    [Fact]
    public void Adventure_PicksMonstersWithinMeetRoll()
    {
        var sprite = Monster("sprite", meet: 0);
        var wolf = Monster("wolf", meet: 30);

        Assert.Equal("wolf", FirstMonster(Run(Hero(), 1, new ScriptedRandom(0.0, 0.5, 0.7), sprite, wolf)));
        Assert.Equal("wolf", FirstMonster(Run(Hero(), 1, new ScriptedRandom(0.0, 0.3, 0.7), sprite, wolf)));
        Assert.Equal("sprite", FirstMonster(Run(Hero(), 1, new ScriptedRandom(0.0, 0.25, 0.7), sprite, wolf)));
        Assert.Equal("wolf", FirstMonster(Run(Hero(), 1, new ScriptedRandom(0.0, 0.0, 0.7), Monster("bat", meet: 50), Monster("wolf", meet: 50))));

        static string FirstMonster(AdventureRun run) => run.Events.OfType<EncounterEvent>().First().MonsterId;
    }

    // 英雄 HP 滿（350）、SP 13／91（< 15% = 13.65；14 則不住宿）。有主動技能 → 開打前先住宿（0 秒），住宿後 SP 回滿再開打；
    // 沒有技能或只有被動（不耗 SP）→ 直接開打
    [Fact]
    public void Adventure_RestsWhenSpBelowThreshold_OnlyWithActiveSkills()
    {
        var hero = Hero() with { HealthPoints = 350, ManaPoints = 13 };
        var ironSkin = new EquippedSkill(TestSkills.Create("iron-skin", SkillType.Passive), Level: 1, Slot: 4);

        Assert.IsType<RestEvent>(Run(hero, seconds: 1, skills: [Burst]).Events[0]);
        Assert.IsType<EncounterEvent>(Run(hero, seconds: 1).Events[0]);
        Assert.IsType<EncounterEvent>(Run(hero, seconds: 1, skills: [ironSkin]).Events[0]);
    }

    // SP 13 低於門檻，但唯一的主動技能是武器附帶、不耗 SP，所以不因 SP 住宿
    [Fact]
    public void Run_WeaponSkillOnly_IgnoresSpRestThreshold()
    {
        var hero = Hero() with { HealthPoints = 350, ManaPoints = 13 };
        var weapon = new EquippedSkill(TestSkills.Create("burst", SkillType.Active), Level: 1, SkillLoadout.WeaponSlot);

        Assert.IsType<EncounterEvent>(Run(hero, seconds: 1, skills: [weapon]).Events[0]);
    }

    // 英雄在子地區 2：怪物 first 只在子地區 1、second 只在子地區 2，擲骰 0 時只有 second 入選
    [Fact]
    public void Adventure_PicksBySubPlace()
    {
        PlaceEncounter[] rows = [TestEncounters.Row(Monster("first"), Place.Id, subPlace: 1), TestEncounters.Row(Monster("second"), Place.Id, subPlace: 2)];

        var run = AdventureSimulator.Run(
            Hero() with { SubPlace = 2 }, Warrior, [], Place, rows, ItemOf, [], From, From.AddSeconds(30), new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null);

        Assert.True(run.Summary.Fights > 1);
        Assert.All(run.Events.OfType<EncounterEvent>(), encounter => Assert.Equal("second", encounter.MonsterId));
    }

    // burst lv1 耗 SP 5、發動率 100（擲 1）：0 秒那場 25 → 20（技能 1.0、出手 1.5、打完 2.0），7 秒那場從 20 開始 → 15；住宿以外不回 SP
    [Fact]
    public void Adventure_CarriesSpBetweenFights()
    {
        var run = Run(Hero(), seconds: 8, skills: [Burst]);

        Assert.Equal(2, run.Summary.Fights);
        Assert.Equal([20, 15], run.Events.OfType<SkillEvent>().Select(skill => skill.ManaPointsAfter));
        Assert.Equal([25, 20], run.Events.OfType<EncounterEvent>().Select(encounter => encounter.PlayerManaPoints));
        Assert.Equal(15, run.Character.ManaPoints);
    }

    // 冷卻只在一場戰鬥內有效：冷卻 99 的 burst 在 0 秒與 7 秒兩場都各施放一次
    [Fact]
    public void Adventure_ResetsCooldownEachFight()
    {
        var longCooldown = Burst with { Skill = TestSkills.Battle("burst", "爆氣", SkillPreset.AtMultiplier, cooldown: 99) };

        var run = Run(Hero(), seconds: 8, skills: [longCooldown]);

        Assert.Equal(2, run.Summary.Fights);
        Assert.Equal([20, 15], run.Events.OfType<SkillEvent>().Select(skill => skill.ManaPointsAfter));
    }

    // 每場耗 SP 5，SP < 91 × 15% = 13.65 就住宿（10 秒，回滿 91），打完就要住宿時從戰鬥結束那一刻開始。時間線（每場 2 + 5 = 7 秒）：
    // 0、7、14 秒 3 場（SP 25 → 10）、16 秒住宿到 26；16 場到 133（91 → 11）、住宿到 143；16 場到 250、住宿到 260；260、267、274、281、288 各 1 場。
    // 共 40 場、40 次施放。不輸出事件時沒有施放事件，施放仍要計入
    [Fact]
    public void Adventure_CountsSkillsCastAcrossDroppedFights()
    {
        var run = Silent(Hero(), seconds: 290, skills: [Burst], equipment: Armor);

        Assert.Equal(40, run.Summary.Fights);
        Assert.Empty(run.Events.OfType<SkillEvent>());
        Assert.Equal(40, run.Summary.SkillsCast);
        // 升級時 SP 上限成長（每級 SP 2～4 擲 0.0 → +2）。每場經驗 100：第 10 場升 Lv2（1,000）、第 32 場升 Lv3（再 2,184）；
        // 最後一次住宿（第 35 場之後）時已 Lv3、回滿到 95，之後 5 場耗 25
        Assert.Equal((3, 95, 95 - 5 * 5), (run.Character.Level, run.Character.BaseMaxManaPoints, run.Character.ManaPoints));
    }

    // 施毒每回合開頭的持續傷害不算施放：施放次數只數發動（怪物 1000 血，第 1 回合打不倒，才有持續傷害）
    [Fact]
    public void Adventure_DoesNotCountDamageOverTimeAsCasts()
    {
        var poison = new SkillDefinition("poison", "施毒", SkillType.Active, SkillTiming.BeforeAttack, "說明",
        [
            new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, 0.1)], Rounds: 3)]),
        ]);

        var run = Run(Hero(), seconds: 1, skills: [new EquippedSkill(poison, Level: 1, Slot: 1)], equipment: Armor, monsters: Monster("tough", hp: 1000));

        var events = run.Events.OfType<SkillEvent>().ToList();
        Assert.Contains(events, skill => skill.Lasting);
        Assert.Equal(events.Count(skill => !skill.Lasting), run.Summary.SkillsCast);
    }

    // 規格 adventure-screen「Triggered skill events are shown as results only」：攻擊技能發動 1 次、命中後回復 1 次（有回復量的觸發事件）→ 施放次數 1
    [Fact]
    public void Adventure_DoesNotCountTriggeredEventsAsCasts()
    {
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)
        {
            OnHit = [new RestoreEffect(SkillResource.HitPoints, Scaling: null, PercentOfDamage: null, Rounds: 0) { PercentOfMaximum = 1 }],
        };
        var drain = new SkillDefinition("drain", "吸取", SkillType.Active, SkillTiming.BeforeAttack, "說明",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = [strike] }]) { Role = SkillRole.Attack };

        var run = Run(Hero() with { HealthPoints = 200 }, seconds: 1, skills: [new EquippedSkill(drain, Level: 1, Slot: 1)]);

        Assert.Single(run.Events.OfType<SkillEvent>(), skill => skill.Triggered);
        Assert.Equal(1, run.Summary.SkillsCast);
    }

    // 擲骰一律 0.5 → 發動擲骰 rand(1,100) = 51：發動率是技能等級固定的 30 + 10·lv，lv1（40）不施放、lv3（60）施放
    [Theory]
    [InlineData(1, false)]
    [InlineData(3, true)]
    public void Adventure_UsesSkillChanceForCasting(int level, bool casts)
    {
        var run = Run(Hero(), seconds: 1, skills: [Burst with { Level = level }], new ScriptedRandom(0.5));

        Assert.Equal(1, run.Summary.Fights);
        Assert.Equal(casts, run.Summary.SkillsCast > 0);
    }

    [Fact]
    public void Adventure_ConsumesNothing_WhenNoTimeAvailable()
    {
        var hero = Hero();

        var run = Run(hero, seconds: 0);

        Assert.Empty(run.Events);
        Assert.Equal(0, run.ConsumedSeconds);
        Assert.Equal(AdvanceSummary.Empty, run.Summary);
        Assert.Equal(hero, run.Character);
        Assert.True(run.EventsCoverAll);
    }

    // 裝備 hpMax +500 → HpMax 350 + 500 = 850，門檻 127.5：Hp 60 低於門檻 → 先住宿並回滿到 850（沒裝備時 60 ≥ 52.5 直接開打）
    [Fact]
    public void Adventure_RestsAgainstEffectiveMaximum()
    {
        var bonus = new EquipmentBonus(StatBonus.Zero with { MaxHealthPoints = 500 });

        var run = AdventureSimulator.Run(
            Hero(), Warrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(1), new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, bonus);

        Assert.IsType<RestEvent>(run.Events[0]);
        Assert.Equal(850, run.Character.HealthPoints);
    }

    // pebble（hp 2、at 1）對穿物理護甲 1000 裝備的 Feeble 角色：雙方每下 1 點（怪物暴擊 2 減傷後至少 1），玩家先攻，第 2 回合擊倒。
    // HP 53 ≥ 52.5 不住宿；第 1 回合（1.0、1.5）被打到 52 < 52.5 → 第 2 回合開頭 2.0 喝（+1 → 53）、2.5 擊倒、打完於 3.0。第二場在 8 秒開打，同樣在第 2 回合符合門檻，
    // 但補給只剩 0 → 不喝、以 52 收場（之後低於門檻住宿）
    [Fact]
    public void Adventure_CarriesSupplyAcrossFights()
    {
        var tough = Feeble(Hero()) with { HealthPoints = 53 };
        var pebble = Monster("pebble", hp: 2, at: 1, df: 1000);
        var supply = new SupplyState("tonic", "補給", HealthPoints: 1, ManaPoints: 0, Quantity: 1);

        var run = AdventureSimulator.Run(
            tough, Warrior, [], Place, Rows(pebble), ItemOf, [], From, From.AddSeconds(9), new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, Fortress, supply: supply);

        Assert.Equal(2, run.Summary.Fights);
        Assert.Equal(new PotionEvent(2.0, "tonic", "補給", HealthPoints: 1, ManaPoints: 0, Remaining: 0), run.Events.OfType<PotionEvent>().Single());
        Assert.Equal(1, run.Summary.PotionsUsed);
        Assert.Equal(0, run.SupplyRemaining);
        Assert.Equal(52, run.Events.OfType<AttackEvent>().Last(attack => attack.Attacker == CombatSide.Monster).TargetHealthPointsAfter);
    }

    // pebble 改成 hp 10：第 1 回合被打到 52，第 2～10 回合開頭各喝一次（+1 → 53），第 10 回合擊倒時停在 53，不住宿。
    // 第 1 回合兩下（1.0、1.5），第 2～9 回合喝藥與兩下各 1.5 秒，第 10 回合 14.0 喝、14.5 擊倒、打完於 15；
    // 隔 5 秒，第二場在 20 秒開打、過程相同。每場的 9 次上限各自計算 → 兩場共喝 18 次
    [Fact]
    public void Adventure_PotionCounterResetsEachFight()
    {
        var tough = Feeble(Hero()) with { HealthPoints = 53 };
        var pebble = Monster("pebble", hp: 10, at: 1, df: 1000);
        var supply = new SupplyState("tonic", "補給", HealthPoints: 1, ManaPoints: 0, Quantity: 20);

        var run = AdventureSimulator.Run(
            tough, Warrior, [], Place, Rows(pebble), ItemOf, [], From, From.AddSeconds(21), new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, Fortress, supply: supply);

        Assert.Equal(2, run.Summary.Fights);
        var secondFight = run.Events.OfType<EncounterEvent>().Last().AtSeconds;
        Assert.Equal(20, secondFight, 9);
        var potions = run.Events.OfType<PotionEvent>().ToList();
        Assert.Equal(9, potions.Count(potion => potion.AtSeconds < secondFight));
        Assert.Equal(9, potions.Count(potion => potion.AtSeconds >= secondFight));
        Assert.Equal(18, run.Summary.PotionsUsed);
        Assert.Equal(2, run.SupplyRemaining);
    }

    // 沒有補給：剩餘數量為 null
    [Fact]
    public void Adventure_ReportsNoSupplyRemaining_WithoutSupply()
    {
        var run = Run(Hero(), seconds: 1);

        Assert.Null(run.SupplyRemaining);
        Assert.Equal(0, run.Summary.PotionsUsed);
    }

    // 勝場擲掉落：ore topr 10 → 分母 9，擲 0.0 → 1 命中；herb topr 1 → 不擲、一定掉；名稱來自道具定義
    [Fact]
    public void Adventure_EmitsDropsOnWins()
    {
        var monster = Dummy with { Drops = [new("ore", 10), new("herb", 1)] };

        var run = Run(Hero(), seconds: 1, monsters: monster);

        var reward = run.Events.OfType<RewardEvent>().Single();
        Assert.Equal([new DropResult("ore", "名稱-ore", 1, false), new DropResult("herb", "名稱-herb", 1, false)], reward.Drops);
        Assert.Equal(["ore", "herb"], run.DroppedItemIds);
        Assert.Equal(0, run.Summary.Drops);
    }

    // 打贏時在地點跑一秒：地點帶 placeDrops
    private static AdventureRun RunWithPlaceDrops(MonsterDefinition monster, params DropEntry[] placeDrops) =>
        AdventureSimulator.Run(
            Hero(), Warrior, [], Place with { Drops = placeDrops }, Rows(monster), ItemOf, [], From, From.AddSeconds(1), new ScriptedRandom(0.0),
            proficiency: 0, masterySkillName: null);

    // 規格 monster-levels「Both tables drop」：怪物的掉落在前、地點的在後（topr 1 一定掉）
    [Fact]
    public void Adventure_RollsTheMonsterDropsThenThePlaceDrops()
    {
        var run = RunWithPlaceDrops(Dummy with { Drops = [new("ore", 1)] }, new DropEntry("herb", 1));

        var reward = run.Events.OfType<RewardEvent>().Single();
        Assert.Equal(["ore", "herb"], reward.Drops.Select(drop => drop.ItemId));
        Assert.Equal(["ore", "herb"], run.DroppedItemIds);
    }

    // 規格 region-eggs「Winning in a place can drop that place's egg」與「The roll usually gives nothing」：蛋 dropRarity 112 → 擲 rand(1,100)；
    // 一律擲 0.0 時是 1、掉蛋，一律擲 0.015 時是 2、不掉（兩種擲法都打贏）
    [Theory]
    [InlineData(0.0, true)]
    [InlineData(0.015, false)]
    public void Adventure_DropsThePlacesEggOnARollOfOne(double roll, bool dropped)
    {
        var run = AdventureSimulator.Run(
            Hero(), Warrior, [], Place with { Drops = [new DropEntry("region-egg-1", 112)] }, Rows(Dummy with { Drops = [] }), ItemOf, [], From, From.AddSeconds(1),
            new ScriptedRandom(roll), proficiency: 0, masterySkillName: null);

        var reward = run.Events.OfType<RewardEvent>().Single();
        Assert.Equal(dropped ? ["region-egg-1"] : [], reward.Drops.Select(drop => drop.ItemId));
    }

    // 規格 monster-levels「A monster without drops still gives the place's」
    [Fact]
    public void Adventure_AMonsterWithoutDropsStillGivesThePlaces()
    {
        var run = RunWithPlaceDrops(Dummy with { Drops = [] }, new DropEntry("herb", 1));

        Assert.Equal(["herb"], run.Events.OfType<RewardEvent>().Single().Drops.Select(drop => drop.ItemId));
    }

    // 敗場沒有獎勵事件也不掉落；超限只有部分經驗，同樣不掉落
    [Fact]
    public void Adventure_DropsNothingOnLossesAndTimeouts()
    {
        var drops = new DropEntry[] { new("ore", 1) };
        var brute = Monster("brute", hp: 60, at: 80, df: 1000) with { Drops = drops };
        var rock = Monster("rock", hp: 60, at: 40, df: 1000) with { Drops = drops };

        var lost = Run(Hero(), seconds: 1, monsters: brute);
        Assert.Equal(1, lost.Summary.Losses);
        Assert.Empty(lost.DroppedItemIds);

        var timedOut = Run(Holdout(), seconds: 1, skills: [], equipment: Fortress, monsters: rock);
        Assert.Equal(1, timedOut.Summary.Timeouts);
        Assert.Empty(timedOut.DroppedItemIds);
        Assert.All(timedOut.Events.OfType<RewardEvent>(), reward => Assert.Empty(reward.Drops));
    }

    // 不輸出事件的勝場照樣掉落（進背包），只是沒有獎勵事件
    [Fact]
    public void Adventure_CountsDropsOfFightsWithoutEvents()
    {
        var monster = Dummy with { Drops = [new("ore", 1)] };

        var run = Silent(Hero(), seconds: 31, monsters: monster);

        Assert.Equal(run.Summary.Wins, run.DroppedItemIds.Count);
        Assert.True(run.Summary.Wins > 1);
        Assert.Empty(run.Events.OfType<RewardEvent>());
    }

    // 擲骰順序：金錢 → 掉落（經驗不擲骰）。先量出沒有掉落時一場消耗的亂數數 N，
    // 再把第 N + 1 次（緊接在金錢之後）設為 0.99：ore topr 10 分母 9 → 擲 9 落空。順序若不同，這個值會被別的擲骰吃掉，ore 就會掉
    [Fact]
    public void Adventure_DropsConsumeRngAfterRewards()
    {
        var baseline = new ScriptedRandom(0.0);
        Run(Hero(), seconds: 1, baseline);

        var script = Enumerable.Repeat(0.0, baseline.Consumed).Append(0.99).ToArray();
        var run = Run(Hero(), seconds: 1, new ScriptedRandom(0.0, script), Dummy with { Drops = [new("ore", 10)] });

        Assert.Empty(run.DroppedItemIds);
    }

    private static readonly MonsterDefinition Sprite = Monster("test-sprite");

    private static ActiveMission Hunt(int progress = 0) => TrackedMissions.Single("test-hunt", "測試討伐", "test-sprite", Required: 3, progress, AcceptedAt: From, ExpiresAt: null);

    private static AdventureRun RunWithMissions(
        Character character, double seconds, IReadOnlyList<ActiveMission> missions, DateTimeOffset? from = null, IRandomSource? random = null,
        EquipmentBonus? equipment = null, bool reportEvents = true, params MonsterDefinition[] monsters)
    {
        var start = from ?? From;
        return AdventureSimulator.Run(
            character, Warrior, [], Place, Rows(monsters.Length == 0 ? [Sprite] : monsters), ItemOf, [], start, start.AddSeconds(seconds), random ?? new ScriptedRandom(0.0),
            proficiency: 0,
            masterySkillName: null,
            equipment, missions: missions, reportEvents: reportEvents);
    }

    // 30 秒 5 場全勝（同 dummy，每場 1 秒擊倒、間隔 6.5 秒）：前 3 場各 +1，之後已達成不再計；
    // 進度事件緊接在同一時間的 RewardEvent 之後
    [Fact]
    public void Adventure_CountsMissionKillsAndEmitsProgress()
    {
        var run = RunWithMissions(Hero(), seconds: 30, [Hunt()]);

        Assert.Equal(5, run.Summary.Wins);
        TrackedMissions.AssertSame([Hunt(progress: 3)], run.Missions);
        var progress = run.Events.OfType<MissionProgressEvent>().ToList();
        Assert.Equal([1, 2, 3], progress.Select(mission => mission.Progress));
        Assert.All(progress, mission => Assert.Equal(
            ("test-hunt", "測試討伐", "test-sprite", 3), (mission.MissionId, mission.Title, mission.MonsterId, mission.Required)));
        foreach (var mission in progress)
        {
            var index = run.Events.ToList().IndexOf(mission);
            var reward = Assert.IsType<RewardEvent>(run.Events[index - 1]);
            Assert.Equal(reward.AtSeconds, mission.AtSeconds);
        }

        Assert.Equal(3, run.Summary.MissionKills);
    }

    private static MonsterDefinition Npc(string id = "npc", string? message = "我是信使") => new(
        id, "信使", HealthPoints: 0, ManaPoints: 0, Attack: 0, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 0, Spirit: 0, Element: 0, Meet: 0)
    {
        Experience = 0,
        MissionId = "visit",
        Npc = true,
        NpcMessage = message,
    };

    private static ActiveMission Visit(int required = 1) =>
        TrackedMissions.Single("visit", "拜訪", "npc", Required: required, Progress: 0, AcceptedAt: From, ExpiresAt: null);

    // 規格 monster-levels「A place has its own drops」：NPC 遭遇不擲地點的掉落
    [Fact]
    public void Adventure_NpcRollsNoPlaceDrops()
    {
        var run = AdventureSimulator.Run(
            Hero(), Warrior, [], Place with { Drops = [new("herb", 1)] }, Rows(Npc()), ItemOf, [], From, From.AddSeconds(1), new ScriptedRandom(0.0),
            proficiency: 0, masterySkillName: null, missions: [Visit()]);

        Assert.Single(run.Events.OfType<NpcEncounterEvent>());
        Assert.Empty(run.DroppedItemIds);
    }

    [Fact]
    public void Adventure_NpcAdvancesMissionWithoutFight()
    {
        var hero = Hero();

        var run = RunWithMissions(hero, seconds: 1, [Visit()], monsters: Npc());

        Assert.Collection(
            run.Events,
            first => Assert.Equal(new NpcEncounterEvent(0, "npc", "信使", "我是信使"), first),
            second => Assert.Equal(new MissionProgressEvent(0, "visit", "拜訪", "npc", "信使", 1, 1, false, true, false), second),
            third => Assert.Equal(new IntervalEvent(0, WaitSeconds: 5), third));
        Assert.Equal((0, 0, 0, 0L, 0L, 1), (run.Summary.Fights, run.Summary.Wins, run.Summary.Losses, run.Summary.Experience, run.Summary.Money, run.Summary.MissionKills));
        Assert.Equal(hero, run.Character);
        TrackedMissions.AssertSame([Visit().WithProgress(1)], run.Missions);
    }

    [Fact]
    public void Adventure_NpcWithFullTargetAddsNothing()
    {
        ActiveMission mission = new(
            "visit", "拜訪", [new MissionTarget("npc", 5, 5), new MissionTarget("other-npc", 5, 0)], From, ExpiresAt: null);

        var run = RunWithMissions(Hero(), seconds: 1, [mission], monsters: Npc());

        Assert.Equal([typeof(NpcEncounterEvent), typeof(IntervalEvent)], run.Events.Select(battleEvent => battleEvent.GetType()));
        Assert.Equal(0, run.Summary.MissionKills);
    }

    // 只有遇敵的兩擲（rand(0,100)、候選索引），NPC 本身不擲
    [Fact]
    public void Adventure_NpcUsesOnlyEncounterRolls()
    {
        var random = new ScriptedRandom(0.0);

        RunWithMissions(Hero(), seconds: 1, [Visit()], random: random, monsters: Npc());

        Assert.Equal(2, random.Consumed);
    }

    // 地區有 NPC、但任務沒接：NPC 不在候選裡，擲骰序列與沒有 NPC 時完全相同
    [Fact]
    public void Adventure_NoNpcKeepsRollSequence()
    {
        var with = new ScriptedRandom(0.0);
        var without = new ScriptedRandom(0.0);

        var withNpc = RunWithMissions(Hero(), seconds: 10, [], random: with, monsters: [Sprite, Npc()]);
        var withoutNpc = RunWithMissions(Hero(), seconds: 10, [], random: without, monsters: [Sprite]);

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.Equal(withoutNpc.Summary, withNpc.Summary);
    }

    // 8 場全打 test-sprite：另一個目標還沒滿，所以填滿這個目標時任務仍未完成
    [Fact]
    public void Adventure_MissionEventCompletedOnlyWhenAllTargetsFull()
    {
        ActiveMission Double(int wolves) => new(
            "test-double", "雙目標",
            [new MissionTarget("test-sprite", Required: 1, Progress: 0), new MissionTarget("test-wolf", Required: 1, wolves)],
            From, ExpiresAt: null);

        var unfinished = Assert.Single(RunWithMissions(Hero(), seconds: 20, [Double(wolves: 0)]).Events.OfType<MissionProgressEvent>());
        var finished = Assert.Single(RunWithMissions(Hero(), seconds: 20, [Double(wolves: 1)]).Events.OfType<MissionProgressEvent>());

        Assert.Equal(("test-sprite", 1, 1, false), (unfinished.MonsterId, unfinished.Progress, unfinished.Required, unfinished.Completed));
        Assert.Equal(("test-sprite", 1, 1, true), (finished.MonsterId, finished.Progress, finished.Required, finished.Completed));
    }

    [Fact]
    public void Adventure_MissionEventCarriesSkillTooLow()
    {
        var low = RunWithMissions(Hero(), seconds: 20, [Hunt() with { SkillTooLow = true }]).Events.OfType<MissionProgressEvent>().First();
        var met = RunWithMissions(Hero(), seconds: 20, [Hunt()]).Events.OfType<MissionProgressEvent>().First();

        Assert.True(low.SkillTooLow);
        Assert.False(met.SkillTooLow);
    }

    // 同上 5 場（開打於 0、6.5、…、26 秒，擊倒於開打 + 1 秒），任務在第 25 秒才接取：只有 27 秒擊倒的那場計入
    [Fact]
    public void Adventure_CountsOnlyFightsAfterAcceptance()
    {
        var hunt = Hunt() with { AcceptedAt = From.AddSeconds(25) };

        var run = RunWithMissions(Hero(), seconds: 30, [hunt]);

        Assert.Equal(5, run.Summary.Wins);
        TrackedMissions.AssertSame([hunt.WithProgress(1)], run.Missions);
        Assert.Equal(1, run.Summary.MissionKills);
        var progress = Assert.Single(run.Events.OfType<MissionProgressEvent>());
        Assert.Equal((1, 27.0), (progress.Progress, Math.Round(progress.AtSeconds, 6)));
    }

    // 進度事件帶著任務是否還要交付：混合任務為 true，純擊殺任務為 false
    [Fact]
    public void Adventure_FlagsProgressOfMissionsThatRequireDelivery()
    {
        var mixed = RunWithMissions(Hero(), seconds: 20, [Hunt() with { RequiresDelivery = true }]);
        var killOnly = RunWithMissions(Hero(), seconds: 20, [Hunt()]);

        Assert.Equal([true, true, true], mixed.Events.OfType<MissionProgressEvent>().Select(mission => mission.RequiresDelivery));
        Assert.Equal([false, false, false], killOnly.Events.OfType<MissionProgressEvent>().Select(mission => mission.RequiresDelivery));
    }

    // 同 Adventure_DropsNothingOnLossesAndTimeouts：敗場、超限（有部分經驗）都不計任務
    [Fact]
    public void Adventure_CountsMissionKillsOnlyOnWins()
    {
        var brute = Monster("brute", hp: 60, at: 80, df: 1000);
        var rock = Monster("rock", hp: 60, at: 40, df: 1000);
        var bruteHunt = TrackedMissions.Single("brute-hunt", "討伐", "brute", Required: 3, Progress: 0, AcceptedAt: From, ExpiresAt: null);
        var rockHunt = TrackedMissions.Single("rock-hunt", "討伐", "rock", Required: 3, Progress: 0, AcceptedAt: From, ExpiresAt: null);

        var lost = RunWithMissions(Hero(), seconds: 1, [bruteHunt], monsters: brute);
        Assert.Equal(1, lost.Summary.Losses);
        TrackedMissions.AssertSame([bruteHunt], lost.Missions);
        Assert.Empty(lost.Events.OfType<MissionProgressEvent>());
        Assert.Equal(0, lost.Summary.MissionKills);

        var timedOut = RunWithMissions(Holdout(), seconds: 1, [rockHunt], equipment: Fortress, monsters: rock);
        Assert.Equal(1, timedOut.Summary.Timeouts);
        TrackedMissions.AssertSame([rockHunt], timedOut.Missions);
        Assert.Empty(timedOut.Events.OfType<MissionProgressEvent>());
        Assert.Equal(0, timedOut.Summary.MissionKills);
    }

    // 離線結算跨過 09:00（01:00 UTC）。耐打的角色（物理護甲 1000 的裝備，NextExp 很大避免升級後 HP 門檻上升而住宿）對 hp 2、at 1 的雪精（Feeble 角色）：雙方每下 1 點，
    // 玩家先攻、第 2 回合（2.0 秒）擊倒，打完於 2.5，每場 2.5 + 場間 5 秒 = 7.5 秒。從 00:59:37 起 23 秒 4 場，開打於 0、7.5、15、22.5 秒、
    // 擊倒於開打 + 2 秒：前 3 場擊倒於 00:59:39、46.5、54 計入；第 4 場在 00:59:59.5（重置前）開打、
    // 01:00:01.5（重置後）擊倒，以擊倒的時刻判斷 → 不計
    [Fact]
    public void Adventure_StopsCountingDailyAfterReset()
    {
        var from = new DateTimeOffset(2026, 10, 22, 0, 59, 37, TimeSpan.Zero);
        var reset = new DateTimeOffset(2026, 10, 22, 1, 0, 0, TimeSpan.Zero);
        var daily = TrackedMissions.Single("test-daily", "測試每日", "test-sprite", Required: 10, Progress: 0, AcceptedAt: from, ExpiresAt: reset);
        var tough = Feeble(Hero()) with { NextLevelExperience = 1_000_000 };
        var pebble = Monster("test-sprite", hp: 2, at: 1, df: 1000);

        var run = RunWithMissions(tough, seconds: 23, [daily], from, equipment: Fortress, monsters: pebble);

        Assert.Equal(4, run.Summary.Wins);
        var straddling = (Start: run.Events.OfType<EncounterEvent>().ElementAt(3).AtSeconds, End: run.Events.OfType<RewardEvent>().ElementAt(3).AtSeconds);
        Assert.Equal((22.5, 24.5), (Math.Round(straddling.Start, 6), Math.Round(straddling.End, 6)));
        Assert.True(from.AddSeconds(straddling.Start) < reset && from.AddSeconds(straddling.End) > reset);
        TrackedMissions.AssertSame([daily.WithProgress(3)], run.Missions);
        Assert.Equal(3, run.Summary.MissionKills);
        Assert.Equal([1, 2, 3], run.Events.OfType<MissionProgressEvent>().Select(mission => mission.Progress));
    }

    // 60 秒 10 場全勝（開打於 0、6.5、…、58.5；NextExp 很大避免升級改變節奏）不輸出事件：沒有任務進度事件，
    // 但 10 場的擊殺照樣計入進度與 MissionKills
    [Fact]
    public void Adventure_CountsKillsWithoutEvents()
    {
        var longHunt = TrackedMissions.Single("long-hunt", "長期討伐", "test-sprite", Required: 100, Progress: 0, AcceptedAt: From, ExpiresAt: null);

        var run = RunWithMissions(Hero() with { NextLevelExperience = 1_000_000 }, seconds: 60, [longHunt], reportEvents: false);

        Assert.Equal(10, run.Summary.Wins);
        Assert.Empty(run.Events);
        TrackedMissions.AssertSame([longHunt.WithProgress(10)], run.Missions);
        Assert.Equal(10, run.Summary.MissionKills);
    }

    // 規格 monster-experience「Characters of different levels get the same experience」的例子：
    // 經驗 13 的怪，Lv 1 打倒三次、Lv 300 打倒一次，沒有倍率，四個獎勵事件的經驗都是 13
    [Fact]
    public void 不同等級打倒同一隻怪經驗相同()
    {
        var monster = Dummy with { Experience = 13 };

        var low = Run(Hero(), 15, null, monster);
        var high = Run(Hero() with { Level = 300 }, 2, null, monster);

        Assert.Equal([13L, 13L, 13L], low.Events.OfType<RewardEvent>().Select(reward => reward.Experience));
        Assert.Equal([13L], high.Events.OfType<RewardEvent>().Select(reward => reward.Experience));
    }

    // 第一場就升級（Exp 999 + 146 > 1000）：同一場的順序是 RewardEvent → MissionProgressEvent → LevelUpEvent
    [Fact]
    public void Adventure_EmitsMissionProgressBeforeLevelUp()
    {
        var run = RunWithMissions(Hero() with { Experience = 999 }, seconds: 1, [Hunt()]);

        Assert.Equal(
            [typeof(RewardEvent), typeof(MissionProgressEvent), typeof(LevelUpEvent)],
            run.Events.Where(battleEvent => battleEvent is RewardEvent or MissionProgressEvent or LevelUpEvent).Select(battleEvent => battleEvent.GetType()));
    }

    // 地區 1 子地區 1：雪精（meet 0）、寒狼（meet 30）、首領（meet 60，任務 test-chief-hunt）；數值同 dummy，每場都贏
    private static readonly MonsterDefinition[] ChiefPlace =
    [
        Monster("test-sprite"),
        Monster("test-wolf", meet: 30),
        Monster("test-sprite-chief", meet: 60) with { MissionId = "test-chief-hunt" },
    ];

    // SeededRandom(14)、100 秒：帶著 test-chief-hunt 0/1 時，首領出現並被擊倒（進度事件 76.5 秒），
    // 之後任務已達成，遭遇都不是牠（這 100 秒裡之後的場次碰巧沒有擲到首領的機會，
    // 所以另以「已達成／已過期的任務 → 序列與沒帶任務相同」確認過濾）
    [Fact]
    public void Adventure_MissionMonsterOnlyWhileActive()
    {
        var chiefHunt = TrackedMissions.Single("test-chief-hunt", "測試首領", "test-sprite-chief", Required: 1, Progress: 0, AcceptedAt: From, ExpiresAt: null);

        var without = RunWithMissions(Hero(), seconds: 100, [], random: new SeededRandom(14), equipment: Armor, monsters: ChiefPlace);
        var with = RunWithMissions(Hero(), seconds: 100, [chiefHunt], random: new SeededRandom(14), equipment: Armor, monsters: ChiefPlace);

        Assert.DoesNotContain(without.Events.OfType<EncounterEvent>(), encounter => encounter.MonsterId == "test-sprite-chief");
        var events = with.Events.ToList();
        var completed = events.FindIndex(battleEvent => battleEvent is MissionProgressEvent { MissionId: "test-chief-hunt" });
        Assert.True(completed >= 0);
        var lastEncounterBefore = events.Take(completed).OfType<EncounterEvent>().Last();
        Assert.Equal("test-sprite-chief", lastEncounterBefore.MonsterId);
        Assert.NotEmpty(events.Skip(completed).OfType<EncounterEvent>());
        Assert.DoesNotContain(events.Skip(completed).OfType<EncounterEvent>(), encounter => encounter.MonsterId == "test-sprite-chief");
        TrackedMissions.AssertSame([chiefHunt.WithProgress(1)], with.Missions);
        Assert.Equal(1, with.Summary.MissionKills);

        // 已達成、已過期或尚未接取的任務不讓首領出現：遭遇序列與沒帶任務時完全相同
        var reached = RunWithMissions(Hero(), seconds: 100, [chiefHunt.WithProgress(1)], random: new SeededRandom(14), equipment: Armor, monsters: ChiefPlace);
        var expired = RunWithMissions(Hero(), seconds: 100, [chiefHunt with { ExpiresAt = From }], random: new SeededRandom(14), equipment: Armor, monsters: ChiefPlace);
        var notYetAccepted = RunWithMissions(
            Hero(), seconds: 100, [chiefHunt with { AcceptedAt = From.AddSeconds(100) }], random: new SeededRandom(14), equipment: Armor, monsters: ChiefPlace);
        Assert.Equal(Monsters(without), Monsters(reached));
        Assert.Equal(Monsters(without), Monsters(expired));
        Assert.Equal(Monsters(without), Monsters(notYetAccepted));

        static string[] Monsters(AdventureRun run) => run.Events.OfType<EncounterEvent>().Select(encounter => encounter.MonsterId).ToArray();
    }

    // 遇敵兩擲都是 0.99：rand(0,100) = 99（雪精 meet 0、首領 meet 60 都入選），NextInt(2) = 1 → 可出現時一定是首領；
    // 首領不在候選時只剩雪精。其餘擲骰 0.0（同 dummy，第 1 回合擊倒）。先量出一場用掉的亂數數 N，
    // 讓第二場的遇敵兩擲也是 0.99：第一場擊倒首領、任務達成後，第二場只能是雪精
    [Fact]
    public void Adventure_MissionMonsterStopsOnceMissionIsMet()
    {
        MonsterDefinition[] place =
        [
            Monster("test-sprite"),
            Monster("test-sprite-chief", meet: 60) with { MissionId = "test-chief-hunt" },
        ];
        var chiefHunt = TrackedMissions.Single("test-chief-hunt", "測試首領", "test-sprite-chief", Required: 1, Progress: 0, AcceptedAt: From, ExpiresAt: null);
        var baseline = new ScriptedRandom(0.0);
        RunWithMissions(Hero(), seconds: 1, [], random: baseline, monsters: place);
        double[] Script() => [0.99, 0.99, .. Enumerable.Repeat(0.0, baseline.Consumed - 2), 0.99, 0.99];

        var run = RunWithMissions(Hero(), seconds: 7, [chiefHunt], random: new ScriptedRandom(0.0, Script()), monsters: place);
        var without = RunWithMissions(Hero(), seconds: 7, [], random: new ScriptedRandom(0.0, Script()), monsters: place);

        Assert.Equal(["test-sprite-chief", "test-sprite"], run.Events.OfType<EncounterEvent>().Select(encounter => encounter.MonsterId));
        Assert.Equal(["test-sprite", "test-sprite"], without.Events.OfType<EncounterEvent>().Select(encounter => encounter.MonsterId));
        TrackedMissions.AssertSame([chiefHunt.WithProgress(1)], run.Missions);
    }

    // 會還手的怪：hp 200、at 15、df 5，一場打好幾回合，讓寵物有機會代擋與出手
    private static readonly MonsterDefinition Brute = Monster("test-brute", hp: 200, at: 15, df: 5);

    private static AdventureRun RunWithPet(Character character, double seconds, Pet? pet, IRandomSource random, params MonsterDefinition[] monsters) =>
        AdventureSimulator.Run(
            character, Warrior, [], Place, Rows(monsters.Length == 0 ? [Brute] : monsters), ItemOf, [], From, From.AddSeconds(seconds), random,
            proficiency: 0,
            masterySkillName: null,
            Armor, companions: new AdventureCompanions(pet));

    // 親密度 255、出擊值 255（積極、玩家 au 10 對 10）→ 出擊率 21；代擋量 5000 整段都用不完
    [Fact]
    public void Adventure_CarriedPetJoinsEveryFight()
    {
        var pet = TestPets.Create("小雪", "test-sprite", defense: 5000, spirit: 255, intimacy: 255);

        var run = RunWithPet(Hero(), seconds: 60, pet, new SeededRandom(7));

        var encounters = run.Events.OfType<EncounterEvent>().ToList();
        Assert.NotEmpty(encounters);
        Assert.All(encounters, encounter => Assert.Equal(("小雪", "test-sprite"), (encounter.PetName, encounter.PetMonsterId)));
        Assert.NotEmpty(run.Events.OfType<PetGuardEvent>());
        Assert.NotEmpty(run.Events.OfType<PetAttackEvent>());
    }

    // 代擋量 1：每場第一次代擋就退場（之後不再代擋），但下一場重新建立、又能代擋一次 → 不只一次退場，且各在不同場次。
    // 推進 60 秒（金錢不再擲骰後，種子 4 的前 30 秒只有一場有代擋）
    [Fact]
    public void Adventure_PetGuardResetsEachFight()
    {
        var pet = TestPets.Create("小雪", "test-sprite", defense: 1, spirit: 255, intimacy: 255);

        var run = RunWithPet(Hero(), seconds: 60, pet, new SeededRandom(4));

        var guardsPerFight = new List<int>();
        foreach (var battleEvent in run.Events)
        {
            if (battleEvent is EncounterEvent)
            {
                guardsPerFight.Add(0);
            }
            else if (battleEvent is PetGuardEvent guard)
            {
                Assert.True(guard.Retired);
                Assert.Equal(0, guard.GuardAfter);
                guardsPerFight[^1]++;
            }
        }

        Assert.All(guardsPerFight, count => Assert.InRange(count, 0, 1));
        Assert.True(guardsPerFight.Count(count => count == 1) >= 2);
    }

    // 代擋量條的上限：同一場第一次代擋後剩下的，等於遭遇事件帶的代擋量減那一下的傷害（退場時為 0）
    [Fact]
    public void Run_EncounterWithPet_CarriesPetGuard()
    {
        var pet = TestPets.Create("小雪", "test-sprite", defense: 40, spirit: 255, intimacy: 255);

        var run = RunWithPet(Hero(), seconds: 60, pet, new SeededRandom(7));

        EncounterEvent? encounter = null;
        var checkedFights = 0;
        foreach (var battleEvent in run.Events)
        {
            if (battleEvent is EncounterEvent next)
            {
                encounter = next;
            }
            else if (battleEvent is PetGuardEvent guard && encounter is not null)
            {
                Assert.NotNull(encounter.PetGuard);
                Assert.Equal(guard.Retired ? 0 : encounter.PetGuard.Value - guard.Damage, guard.GuardAfter);
                encounter = null;
                checkedFights++;
            }
        }

        Assert.True(checkedFights >= 1);
    }

    [Fact]
    public void Run_EncounterWithoutPet_HasNoPetGuard()
    {
        var run = RunWithPet(Hero(), seconds: 60, pet: null, new SeededRandom(7));

        Assert.NotEmpty(run.Events.OfType<EncounterEvent>());
        Assert.All(run.Events.OfType<EncounterEvent>(), encounter => Assert.Null(encounter.PetGuard));
    }

    // 沒有攜帶寵物（companions 為 null 或 CarriedPet 為 null）：事件與擲骰都和計畫 8 相同
    [Fact]
    public void Adventure_WithoutCarriedPetKeepsSequence()
    {
        var baseline = Run(Hero(), seconds: 60, skills: [], new SeededRandom(7), Armor, Brute);
        var withoutPet = RunWithPet(Hero(), seconds: 60, pet: null, new SeededRandom(7));

        Assert.Equivalent(baseline.Events, withoutPet.Events, strict: true);
        Assert.All(withoutPet.Events.OfType<EncounterEvent>(), encounter => Assert.Null(encounter.PetName));
        Assert.Equal(baseline.Summary, withoutPet.Summary);
        Assert.Equal(baseline.Character, withoutPet.Character);
    }

    private static CaptureState Net(int quantity) => new("capture-net", "捕獸網", Multiplier: 1, quantity);

    private static AdventureRun RunWithCapture(
        Character character, double seconds, CaptureState? capture, IRandomSource random, int petCount = 0, Pet? carried = null,
        IReadOnlyList<ActiveMission>? missions = null, EquipmentBonus? equipment = null, params MonsterDefinition[] monsters) =>
        AdventureSimulator.Run(
            character, Warrior, [], Place, Rows(monsters.Length == 0 ? [Dummy] : monsters), ItemOf, [], From, From.AddSeconds(seconds), random,
            proficiency: 0,
            masterySkillName: null,
            equipment, missions: missions, companions: new AdventureCompanions(carried, petCount, capture));

    // 同 Adventure_DropsNothingOnLossesAndTimeouts 的敗場與超限：擲骰 0.0 若有擲捕捉一定損壞，但兩者都不擲
    [Fact]
    public void Adventure_CapturesOnWinsOnly()
    {
        var brute = Monster("brute", hp: 60, at: 80, df: 1000);
        var rock = Monster("rock", hp: 60, at: 40, df: 1000);

        var lost = RunWithCapture(Hero(), seconds: 1, Net(5), new ScriptedRandom(0.0), monsters: brute);
        var timedOut = RunWithCapture(Holdout(), seconds: 1, Net(5), new ScriptedRandom(0.0), equipment: Fortress, monsters: rock);

        Assert.Equal((1, 1), (lost.Summary.Losses, timedOut.Summary.Timeouts));
        foreach (var run in new[] { lost, timedOut })
        {
            Assert.Empty(run.Events.OfType<CaptureEvent>());
            Assert.Equal(5, run.SupplyRemaining);
            Assert.Empty(run.Captured);
            Assert.Equal(0, run.Summary.PetsCaptured);
        }
    }

    // 沒有捕捉道具（或數量 0）：擲骰與事件都和計畫 8 相同
    [Fact]
    public void Adventure_NoCaptureDiceWithoutItem()
    {
        var baseline = Run(Hero(), seconds: 60, new SeededRandom(7));
        var withoutItem = RunWithCapture(Hero(), seconds: 60, capture: null, new SeededRandom(7));
        var emptyItem = RunWithCapture(Hero(), seconds: 60, Net(0), new SeededRandom(7));

        Assert.True(baseline.Summary.Wins > 0);
        foreach (var run in new[] { withoutItem, emptyItem })
        {
            Assert.Equivalent(baseline.Events, run.Events, strict: true);
            Assert.Equal(baseline.Summary, run.Summary);
            Assert.Equal(baseline.Character, run.Character);
            Assert.Empty(run.Captured);
        }
    }

    // 攜帶寵物時不捕捉：事件與只帶寵物、沒裝捕捉道具時相同，道具不減
    [Fact]
    public void Adventure_NoCaptureWhileCarryingPet()
    {
        var pet = TestPets.Create("小雪", "test-sprite");

        var petOnly = RunWithCapture(Hero(), seconds: 60, capture: null, new SeededRandom(7), carried: pet);
        var withItem = RunWithCapture(Hero(), seconds: 60, Net(5), new SeededRandom(7), carried: pet);

        Assert.True(petOnly.Summary.Wins > 0);
        Assert.Equivalent(petOnly.Events, withItem.Events, strict: true);
        Assert.Equal(petOnly.Summary, withItem.Summary);
        Assert.Empty(withItem.Captured);
        Assert.Equal(5, withItem.SupplyRemaining);
    }

    // 擲骰 0.0：每個勝場都損壞（−1）且捕捉擲 1 必中；30 秒 5 場全勝。寵物數加上這次捕到的不超過 3：
    // 0 隻 → 前 3 場各捕一隻；2 隻 → 只捕第一場；3 隻 → 照擲但不捕。道具 20 − 每場損壞 − 捕到的數量
    [Theory]
    [InlineData(0, 3)]
    [InlineData(2, 1)]
    [InlineData(3, 0)]
    public void Adventure_CaptureSkipsWhenPetsFull(int petCount, int expectedCaptures)
    {
        var run = RunWithCapture(Hero() with { NextLevelExperience = 1_000_000 }, seconds: 30, Net(20), new ScriptedRandom(0.0), petCount);

        Assert.Equal(5, run.Summary.Wins);
        Assert.Equal(expectedCaptures, run.Captured.Count);
        Assert.Equal(expectedCaptures, run.Summary.PetsCaptured);
        Assert.Equal(20 - run.Summary.Wins - expectedCaptures, run.SupplyRemaining);
        var captures = run.Events.OfType<CaptureEvent>().ToList();
        Assert.Equal(run.Summary.Wins, captures.Count);
        Assert.All(captures, capture => Assert.True(capture.ItemBroken));
        Assert.Equal(expectedCaptures, captures.Count(capture => capture.CapturedMonsterId is not null));
        Assert.All(captures.Take(expectedCaptures), capture => Assert.Equal("dummy", capture.CapturedMonsterId));
    }

    // 先量出沒有捕捉道具時一場勝場消耗的亂數數 N（dummy 沒有掉落、不升級），再讓緊接的兩擲是 0.5：
    // 損壞擲 21、捕捉擲 51 → 兩擲都消耗了，但沒損壞也沒捕到，所以沒有 CaptureEvent、數量不變
    [Fact]
    public void Adventure_NoCaptureEventWhenNothingHappens()
    {
        var baseline = new ScriptedRandom(0.0);
        Run(Hero(), seconds: 1, baseline);
        var random = new ScriptedRandom(0.0, [.. Enumerable.Repeat(0.0, baseline.Consumed), 0.5, 0.5]);

        var run = RunWithCapture(Hero(), seconds: 1, Net(5), random);

        Assert.Equal(1, run.Summary.Wins);
        Assert.Equal(baseline.Consumed + 2, random.Consumed);
        Assert.Empty(run.Events.OfType<CaptureEvent>());
        Assert.Empty(run.Captured);
        Assert.Equal(5, run.SupplyRemaining);
    }

    // 第一場就升級（Exp 999 + 146 > 1000）且有任務：同一場是 RewardEvent → CaptureEvent → MissionProgressEvent → LevelUpEvent。
    // 擲骰 0.0：損壞 −1、捕到 −1 → 剩 3；能力 rand(1,10) = 1 × 倍率 1、個性 1 積極，捕捉時刻 = 擊殺時刻
    [Fact]
    public void Adventure_CaptureEventFollowsReward()
    {
        var run = RunWithCapture(Hero() with { Experience = 999 }, seconds: 1, Net(5), new ScriptedRandom(0.0), missions: [Hunt()], monsters: Sprite);

        Assert.Equal(
            [typeof(RewardEvent), typeof(CaptureEvent), typeof(MissionProgressEvent), typeof(LevelUpEvent)],
            run.Events.Where(battleEvent => battleEvent is RewardEvent or CaptureEvent or MissionProgressEvent or LevelUpEvent)
                .Select(battleEvent => battleEvent.GetType()));
        Assert.Equal(new CaptureEvent(1.0, "捕獸網", ItemBroken: true, CapturedMonsterId: "test-sprite", CapturedMonsterName: "test-sprite", Remaining: 3), run.Events.OfType<CaptureEvent>().Single());
        Assert.Equal(run.Events.OfType<RewardEvent>().Single().AtSeconds, run.Events.OfType<CaptureEvent>().Single().AtSeconds);
        Assert.Equal([new CapturedPet("test-sprite", "test-sprite", PetPersonality.Aggressive, 1, 1, 1, From.AddSeconds(1))], run.Captured);
        Assert.Equal(1, run.Summary.PetsCaptured);
        Assert.Equal(3, run.SupplyRemaining);
    }

    private static AdventureRun RunWithBuffs(
        Character character, double seconds, IReadOnlyList<CharacterBuff>? buffs, IRandomSource random, params MonsterDefinition[] monsters) =>
        RunWithLodging(character, seconds, buffs, lodging: null, random, equipment: null, monsters);

    private static AdventureRun RunWithLodging(
        Character character, double seconds, IReadOnlyList<CharacterBuff>? buffs, CharacterBuff? lodging, IRandomSource random, EquipmentBonus? equipment = null,
        params MonsterDefinition[] monsters) =>
        AdventureSimulator.Run(
            character,
            Warrior,
            [],
            Place,
            Rows(monsters.Length == 0 ? [Dummy] : monsters),
            ItemOf,
            [],
            From,
            From.AddSeconds(seconds),
            random,
            proficiency: 0,
            masterySkillName: null,
            equipment,
            buffs: buffs,
            lodgings: lodging is null ? null : [lodging]);

    // 每個勝場的（開打秒數, 經驗, 金錢, 熟練度）；事件裡 RewardEvent 接在它那一場的 EncounterEvent 之後
    private static List<(double Start, long Exp, long Money)> RewardsByFightStart(AdventureRun run)
    {
        var rewards = new List<(double, long, long)>();
        var start = 0.0;
        foreach (var battleEvent in run.Events)
        {
            if (battleEvent is EncounterEvent encounter)
            {
                start = encounter.AtSeconds;
            }
            else if (battleEvent is RewardEvent reward)
            {
                rewards.Add((start, reward.Experience, reward.Money));
            }
        }

        return rewards;
    }

    // 經驗密藥在 From + 40 秒到期；50 秒內到期前後都有勝場。經驗密藥不影響戰鬥，同種子下逐場對齊：
    // 40 秒前開打的勝場經驗 = round(無密藥 × 1.5)，之後的相同。NextExp 設得很大，避免升級讓兩條時間軸分岔
    [Fact]
    public void Adventure_ElixirAppliesOnlyWithinItsWindow()
    {
        var hero = Hero() with { NextLevelExperience = 1_000_000_000 };
        IReadOnlyList<CharacterBuff> buffs = [new(BuffKind.Experience, 1.5, From.AddSeconds(-3560), From.AddSeconds(40))];

        var plain = RewardsByFightStart(RunWithBuffs(hero, 50, null, new SeededRandom(7)));
        var buffed = RewardsByFightStart(RunWithBuffs(hero, 50, buffs, new SeededRandom(7)));

        Assert.Equal(plain.Count, buffed.Count);
        Assert.Contains(plain, reward => reward.Start < 40);
        Assert.Contains(plain, reward => reward.Start >= 40);
        Assert.All(plain.Zip(buffed), pair =>
        {
            Assert.Equal(pair.First.Start, pair.Second.Start);
            Assert.Equal(pair.First.Start < 40 ? DerivedStats.RoundLikePhp(pair.First.Exp * 1.5) : pair.First.Exp, pair.Second.Exp);
            Assert.Equal(pair.First.Money, pair.Second.Money);
        });
    }

    // 經驗與熟練密藥全程生效：勝場經驗 100 → 150，金錢 2 不變（熟練密藥只乘升級給的熟練度）；
    // 超限的部分經驗 7 不受經驗密藥影響（手算見 Adventure_TimeoutGivesPartialExpOnly）
    [Fact]
    public void Adventure_ElixirDoesNotChangeMoneyOrTimeoutExp()
    {
        IReadOnlyList<CharacterBuff> buffs =
        [
            new(BuffKind.Experience, 1.5, From, From.AddHours(1)),
            new(BuffKind.JobExperience, 1.5, From, From.AddHours(1)),
        ];

        var win = RunWithBuffs(Hero(), seconds: 1, buffs, new ScriptedRandom(0.0));
        var timeout = RunWithLodging(Holdout(), seconds: 1, buffs, lodging: null, new ScriptedRandom(0.0), Fortress, Monster("rock", hp: 60, at: 40, df: 1000));

        Assert.Equal(new RewardEvent(1.0, Experience: 150, Money: 2), win.Events.OfType<RewardEvent>().Single());
        Assert.Equal(new RewardEvent(41, Experience: 7, Money: 0), timeout.Events.OfType<RewardEvent>().Single());
    }

    // 規格 monster-experience「An experience elixir multiplies the fixed value」：經驗 1000 的怪、經驗密藥 1.5 → 勝場 1500；
    // 超限的部分經驗 round(1000 × 0.36 × (27/60)²) = 73 不乘密藥
    [Fact]
    public void 經驗密藥乘在固定經驗上()
    {
        IReadOnlyList<CharacterBuff> buffs = [new(BuffKind.Experience, 1.5, From, From.AddHours(1))];

        var win = RunWithBuffs(Hero(), seconds: 1, buffs, new ScriptedRandom(0.0), Dummy with { Experience = 1000 });
        var timeout = RunWithLodging(
            Holdout(), seconds: 1, buffs, lodging: null, new ScriptedRandom(0.0), Fortress, Monster("rock", hp: 60, at: 40, df: 1000) with { Experience = 1000 });

        Assert.Equal(1500, win.Events.OfType<RewardEvent>().Single().Experience);
        Assert.Equal(73, timeout.Events.OfType<RewardEvent>().Single().Experience);
    }

    // 沒有密藥時（空清單或 null）擲骰序列與計畫 9 相同：事件、摘要、角色逐一相等
    [Fact]
    public void Adventure_NoBuffsKeepsRollSequence()
    {
        var withNull = RunWithBuffs(Hero(), 600, null, new SeededRandom(11));
        var withEmpty = RunWithBuffs(Hero(), 600, [], new SeededRandom(11));

        Assert.Equal(withNull.Events, withEmpty.Events);
        Assert.Equal(withNull.Summary, withEmpty.Summary);
        Assert.Equal(withNull.Character, withEmpty.Character);
        Assert.Equal(withNull.ConsumedSeconds, withEmpty.ConsumedSeconds);
    }

    // 房型加成在 From + 40 秒到期（半開區間）；同種子下逐場對齊：到期前開打的勝場經驗 = Scale(無加成, 1.1)，之後相同
    [Fact]
    public void Adventure_LodgingBoostsWinExpInsideWindow()
    {
        var hero = Hero() with { NextLevelExperience = 1_000_000_000 };
        var lodging = new CharacterBuff(BuffKind.Experience, 1.1, From, From.AddSeconds(40));

        var plain = RewardsByFightStart(RunWithLodging(hero, 50, null, null, new SeededRandom(7)));
        var boosted = RewardsByFightStart(RunWithLodging(hero, 50, null, lodging, new SeededRandom(7)));

        Assert.Equal(plain.Count, boosted.Count);
        Assert.Contains(plain, reward => reward.Start < 40);
        Assert.Contains(plain, reward => reward.Start >= 40);
        Assert.All(plain.Zip(boosted), pair =>
        {
            Assert.Equal(pair.First.Start, pair.Second.Start);
            Assert.Equal(pair.First.Start < 40 ? Buffs.Scale(pair.First.Exp, 1.1) : pair.First.Exp, pair.Second.Exp);
            Assert.Equal(pair.First.Money, pair.Second.Money);
        });
    }

    // 規格 inn：Stays apply by fight start time——換房後兩筆各管各的時段：40 秒前開打的吃經驗 1.1，之後換成熟練度房、經驗不再加
    [Fact]
    public void Adventure_SwitchedStaysBoostByFightStart()
    {
        var hero = Hero() with { NextLevelExperience = 1_000_000_000 };
        IReadOnlyList<CharacterBuff> stays =
        [
            new(BuffKind.Experience, 1.1, From, From.AddSeconds(40)),
            new(BuffKind.JobExperience, 1.1, From.AddSeconds(40), From.AddHours(8)),
        ];

        var plain = RewardsByFightStart(RunWithStays(hero, 50, [], new SeededRandom(7)));
        var boosted = RewardsByFightStart(RunWithStays(hero, 50, stays, new SeededRandom(7)));

        Assert.Equal(plain.Count, boosted.Count);
        Assert.Contains(plain, reward => reward.Start < 40);
        Assert.Contains(plain, reward => reward.Start >= 40);
        Assert.All(plain.Zip(boosted), pair =>
        {
            var before = pair.First.Start < 40;
            Assert.Equal(before ? Buffs.Scale(pair.First.Exp, 1.1) : pair.First.Exp, pair.Second.Exp);
        });
    }

    private static AdventureRun RunWithStays(Character character, double seconds, IReadOnlyList<CharacterBuff> stays, IRandomSource random) =>
        AdventureSimulator.Run(character, Warrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(seconds), random, proficiency: 0, masterySkillName: null, lodgings: stays);

    // 經驗密藥 1.5 與學徒閣樓 1.1 相乘：100 × 1.65 = 165
    [Fact]
    public void Adventure_LodgingAndElixirMultiply()
    {
        IReadOnlyList<CharacterBuff> buffs = [new(BuffKind.Experience, 1.5, From, From.AddHours(1))];
        var lodging = new CharacterBuff(BuffKind.Experience, 1.1, From, From.AddHours(8));

        var run = RunWithLodging(Hero(), seconds: 1, buffs, lodging, new ScriptedRandom(0.0));

        Assert.Equal(165, run.Events.OfType<RewardEvent>().Single().Experience);
    }

    // 沒有房型加成時（不傳或 null）擲骰序列不變：事件、摘要、角色逐一相等
    [Fact]
    public void Adventure_NoLodgingKeepsRollSequence()
    {
        var omitted = AdventureSimulator.Run(
            Hero(), Warrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(600), new SeededRandom(11), proficiency: 0, masterySkillName: null);
        var withNull = RunWithLodging(Hero(), 600, null, null, new SeededRandom(11));

        Assert.Equal(omitted.Events, withNull.Events);
        Assert.Equal(omitted.Summary, withNull.Summary);
        Assert.Equal(omitted.Character, withNull.Character);
        Assert.Equal(omitted.ConsumedSeconds, withNull.ConsumedSeconds);
    }

    // 物理傷害密藥只在開打時刻落在窗口內的場次生效：打不倒的怪物在超限前累計的傷害變大；已到期的密藥事件與沒喝相同
    [Fact]
    public void Adventure_AttackElixirStrengthensThePlayer()
    {
        var sturdy = Monster("sturdy", hp: 100_000);
        IReadOnlyList<CharacterBuff> buffs = [new(BuffKind.Attack, 1.2, From, From.AddHours(1))];
        IReadOnlyList<CharacterBuff> expired = [new(BuffKind.Attack, 1.2, From.AddHours(-1), From)];

        var plain = RunWithLodging(Hero(), 1, null, lodging: null, new ScriptedRandom(0.5), Fortress, sturdy);
        var buffed = RunWithLodging(Hero(), 1, buffs, lodging: null, new ScriptedRandom(0.5), Fortress, sturdy);
        var after = RunWithLodging(Hero(), 1, expired, lodging: null, new ScriptedRandom(0.5), Fortress, sturdy);

        Assert.True(buffed.Summary.Timeouts == 1 && plain.Summary.Timeouts == 1);
        Assert.True(
            buffed.Events.OfType<TimeoutEvent>().Single().DamageDealt > plain.Events.OfType<TimeoutEvent>().Single().DamageDealt);
        Assert.Equal(plain.Events, after.Events);
    }

    [Fact]
    public void Run_MonsterSkillsApply_InAdventure()
    {
        var skill = new SkillDefinition("爆氣", "爆氣", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 5, null, null, Rounds: 0)])]);
        var monster = Dummy with { Skills = [new EquippedSkill(skill, 1, 1)] };

        var run = Run(Hero(), seconds: 30, random: null, monster);

        Assert.Contains(run.Events.OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Monster && cast.SkillName == "爆氣");
        Assert.Equal(0, run.Summary.SkillsCast);
    }

    // 沒在看的時間：三種等待都乘 IdleWaitMultiplier，事件與收尾等待的秒數仍是基本秒數
    private static AdventureRun Idle(Character character, double seconds, EquipmentBonus? equipment = null, params MonsterDefinition[] monsters) =>
        AdventureSimulator.Run(
            character, Warrior, [], Place, Rows(monsters.Length == 0 ? [Dummy] : monsters), ItemOf, [], From, From.AddSeconds(seconds), new ScriptedRandom(0.0),
            proficiency: 0, masterySkillName: null, equipment, waitMultiplier: BattleTiming.IdleWaitMultiplier);

    // 一擊必殺、每場 1.5 秒：離線時每場之後等 5 × 1.5，65 秒內每 9 秒開一場（0、9、…、63）
    [Fact]
    public void Idle_fights_begin_after_the_idle_interval()
    {
        var run = Idle(Hero() with { NextLevelExperience = 1_000_000 }, seconds: 65);

        var cycle = 1.5 + BattleTiming.FightIntervalSeconds * BattleTiming.IdleWaitMultiplier;
        var expected = Enumerable.Range(0, 100).Select(index => index * cycle).TakeWhile(start => start < 65).ToList();
        Assert.Equal<double>(expected, run.Events.OfType<EncounterEvent>().Select(encounter => encounter.AtSeconds));
        Assert.All(run.Events.OfType<IntervalEvent>(), interval => Assert.Equal(BattleTiming.FightIntervalSeconds, interval.WaitSeconds));
        var lastWaitStart = expected[^1] + 1.5;
        Assert.Equal(new IntervalEvent(lastWaitStart, BattleTiming.FightIntervalSeconds), run.ClosingWait);
        Assert.Equal(lastWaitStart + BattleTiming.FightIntervalSeconds, run.WatchedReadySeconds!.Value, 9);
        Assert.Equal(lastWaitStart + BattleTiming.FightIntervalSeconds * BattleTiming.IdleWaitMultiplier, run.ConsumedSeconds, 9);
    }

    // 開場倒下住宿 20 秒、血量低於門檻住宿 10 秒：離線時下一場在住宿開始後 30、15 秒，住宿事件仍寫 20、10
    [Fact]
    public void Idle_rests_wait_one_and_a_half_times_as_long()
    {
        var dead = Idle(Hero() with { HealthPoints = 0 }, seconds: 31);
        var wounded = Idle(Hero() with { BaseMaxHealthPoints = 100, HealthPoints = 14 }, seconds: 16);

        Assert.Equal(
            [(typeof(RestEvent), 0.0), (typeof(EncounterEvent), BattleTiming.RestWaitWhenDeadSeconds * BattleTiming.IdleWaitMultiplier)],
            dead.Events.Take(2).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
        Assert.Equal(BattleTiming.RestWaitWhenDeadSeconds, dead.Events.OfType<RestEvent>().First().WaitSeconds);
        Assert.Equal(
            [(typeof(RestEvent), 0.0), (typeof(EncounterEvent), BattleTiming.RestWaitSeconds * BattleTiming.IdleWaitMultiplier)],
            wounded.Events.Take(2).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
        Assert.Equal(BattleTiming.RestWaitSeconds, wounded.Events.OfType<RestEvent>().First().WaitSeconds);
    }

    // 被 brute 打倒在 2.0：住宿從 2.0 開始；離線時結算到 2 + 20 × 1.5，看著時最早在 2 + 20 開下一場
    [Fact]
    public void Idle_defeat_settles_through_the_idle_rest()
    {
        var run = Idle(Hero(), seconds: 1, monsters: Monster("brute", hp: 60, at: 80, df: 1000));

        Assert.Equal(new RestEvent(2.0, Cost: 0, ExperiencePenalty: false, WaitSeconds: BattleTiming.RestWaitWhenDeadSeconds, Defeated: true), run.ClosingWait);
        Assert.Equal(2.0 + BattleTiming.RestWaitWhenDeadSeconds, run.WatchedReadySeconds!.Value, 9);
        Assert.Equal(2.0 + BattleTiming.RestWaitWhenDeadSeconds * BattleTiming.IdleWaitMultiplier, run.ConsumedSeconds, 9);
    }

    // 不輸出事件：整段照算，事件是空的、EventsCoverAll 為 false，摘要與輸出事件時完全相同
    [Fact]
    public void Run_without_events_settles_the_same_summary()
    {
        AdventureRun RunFor(bool reportEvents) => AdventureSimulator.Run(
            Hero(), Warrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(3600), new SeededRandom(7),
            proficiency: 0, masterySkillName: null, reportEvents: reportEvents);

        var silent = RunFor(reportEvents: false);
        var reported = RunFor(reportEvents: true);

        Assert.Empty(silent.Events);
        Assert.False(silent.EventsCoverAll);
        Assert.Equal(reported.Summary, silent.Summary);
        Assert.Equal(reported.Character, silent.Character);
        Assert.Equal(reported.ConsumedSeconds, silent.ConsumedSeconds);
        Assert.Equal(reported.ClosingWait, silent.ClosingWait);
        Assert.True(reported.EventsCoverAll);
        Assert.Equal(reported.Summary.Fights, reported.Events.OfType<EncounterEvent>().Count());
    }

    // 一次遭遇：在 at 開始、只做一輪，事件從第 0 秒起算
    private static AdventureRun EncounterAt(Character character, IReadOnlyList<ActiveMission>? missions = null, params MonsterDefinition[] monsters) =>
        AdventureSimulator.Encounter(
            character, Warrior, [], Rows(monsters.Length == 0 ? [Dummy] : monsters), ItemOf, [], From, new ScriptedRandom(0.0),
            proficiency: 0, masterySkillName: null, missions: missions);

    // 一擊打倒 dummy、打完於 1.5：一場戰鬥接 5 秒間隔，間隔是最後一個事件
    [Fact]
    public void Encounter_is_one_fight_closed_by_its_interval()
    {
        var run = EncounterAt(Hero());

        Assert.Equal(0, Assert.IsType<EncounterEvent>(run.Events[0]).AtSeconds);
        Assert.Single(run.Events.OfType<EncounterEvent>());
        Assert.Equal(new IntervalEvent(1.5, BattleTiming.FightIntervalSeconds), run.Events[^1]);
        Assert.Equal(1, run.Summary.Fights);
        Assert.True(run.EventsCoverAll);
        Assert.Equal(1.5 + BattleTiming.FightIntervalSeconds, run.WatchedReadySeconds!.Value, 9);
    }

    // 被 brute 打倒在 2.0：一場戰鬥接倒下後的住宿，沒有間隔
    [Fact]
    public void Encounter_lost_is_closed_by_the_rest()
    {
        var run = EncounterAt(Hero(), monsters: Monster("brute", hp: 60, at: 80, df: 1000));

        Assert.Single(run.Events.OfType<EncounterEvent>());
        Assert.Empty(run.Events.OfType<IntervalEvent>());
        Assert.Equal(new RestEvent(2.0, Cost: 0, ExperiencePenalty: false, WaitSeconds: BattleTiming.RestWaitWhenDeadSeconds, Defeated: true), run.Events[^1]);
        Assert.Equal(2.0 + BattleTiming.RestWaitWhenDeadSeconds, run.WatchedReadySeconds!.Value, 9);
    }

    // 倒下的角色：這一輪只有住宿，不開打
    [Fact]
    public void Encounter_of_a_fallen_character_is_a_rest_alone()
    {
        var run = EncounterAt(Hero() with { HealthPoints = 0 });

        Assert.Equal([new RestEvent(0, Cost: 0, ExperiencePenalty: false, WaitSeconds: BattleTiming.RestWaitWhenDeadSeconds, Defeated: true)], run.Events);
        Assert.Equal(0, run.Summary.Fights);
        Assert.Equal(1, run.Summary.Rests);
    }

    // NPC 遭遇：NPC 事件與第 0 秒的 5 秒間隔，不開打
    [Fact]
    public void Encounter_with_an_npc_is_closed_by_an_interval()
    {
        var run = EncounterAt(Hero(), [Visit(required: 9)], Npc());

        Assert.Equal(0, Assert.IsType<NpcEncounterEvent>(run.Events[0]).AtSeconds);
        Assert.Single(run.Events.OfType<NpcEncounterEvent>());
        Assert.Equal(new IntervalEvent(0, BattleTiming.FightIntervalSeconds), run.Events[^1]);
        Assert.Equal(0, run.Summary.Fights);
    }

    // 兩段接起來：先結算 600 秒沒在看的時間，第 700 秒再開一次遭遇；同一個擲骰來源，等於分兩次各自算（第二段從第一段的結果開始）再相加
    private static readonly MonsterDefinition Wolf = Monster("wolf", hp: 150, at: 40) with { Drops = [new("ore", 2)] };

    private static ActiveMission WolfHunt() => TrackedMissions.Single("wolf-hunt", "獵狼", "wolf", Required: 500, Progress: 0, AcceptedAt: From, ExpiresAt: null);

    private static AdventureRun SettleThenEncounter(
        Character character, IRandomSource random, SupplyState? supply, AdventureCompanions? companions, DateTimeOffset idleUntil, DateTimeOffset openAt) =>
        AdventureSimulator.Settle(
            character, CostedWarrior, [], Rows(Wolf), ItemOf, [], settledAt: From, idleFrom: From, idleUntil, openAt, random,
            proficiency: 100, masterySkillName: null, Armor, supply, [WolfHunt()], companions);

    private static (AdventureRun Idle, AdventureRun Opened) Separately(
        Character character, IRandomSource random, SupplyState? supply, AdventureCompanions? companions, DateTimeOffset idleUntil, DateTimeOffset openAt)
    {
        var idle = AdventureSimulator.Run(
            character, CostedWarrior, [], Place, Rows(Wolf), ItemOf, [], From, idleUntil, random, proficiency: 100, masterySkillName: null, Armor, supply, [WolfHunt()], companions,
            waitMultiplier: BattleTiming.IdleWaitMultiplier, reportEvents: false);
        var remaining = idle.SupplyRemaining;
        var opened = AdventureSimulator.Encounter(
            idle.Character, CostedWarrior, [], Rows(Wolf), ItemOf, [], openAt, random, proficiency: 100 + idle.Summary.Proficiency, masterySkillName: null, Armor,
            supply is null ? null : supply with { Quantity = remaining!.Value },
            idle.Missions,
            companions is null ? null : companions with
            {
                PetCount = companions.PetCount + idle.Captured.Count,
                Capture = companions.Capture is null ? null : companions.Capture with { Quantity = remaining!.Value },
            });
        return (idle, opened);
    }


    private static void AssertJoined(AdventureRun joined, AdventureRun idle, AdventureRun opened)
    {
        Assert.Equal(TestSummaries.Sum(idle.Summary, opened.Summary), joined.Summary);
        Assert.Equal(opened.Character, joined.Character);
        Assert.Equal([.. idle.DroppedItemIds, .. opened.DroppedItemIds], joined.DroppedItemIds);
        Assert.Equal([.. idle.LevelUps, .. opened.LevelUps], joined.LevelUps);
        Assert.Equal([.. idle.Captured, .. opened.Captured], joined.Captured);
        TrackedMissions.AssertSame(opened.Missions, joined.Missions);
        Assert.Equal(opened.SupplyRemaining, joined.SupplyRemaining);
        Assert.Equal([new JobGain("warrior", idle.Summary.Proficiency + opened.Summary.Proficiency)], joined.JobGains);
        Assert.True(idle.Summary.Proficiency > 0);
        // 事件裡有清單欄位，紀錄的相等只比參照：照實際型別序列化後比對
        static IEnumerable<string> Serialized(AdventureRun run) => run.Events.Select(battleEvent => JsonSerializer.Serialize(battleEvent, battleEvent.GetType()));
        Assert.Equal(Serialized(opened), Serialized(joined));
        Assert.Equal(opened.ClosingWait, joined.ClosingWait);
        Assert.Equal(From.AddSeconds(700) + TimeSpan.FromSeconds(opened.WatchedReadySeconds!.Value), joined.ReadyAt);
        Assert.False(joined.EventsCoverAll);
    }

    [Fact]
    public void Settle_joins_the_idle_time_and_the_opened_encounter()
    {
        var hero = Hero() with { Experience = 900, NextLevelExperience = 1000 };
        var supply = new SupplyState("tonic", "補給", HealthPoints: 40, ManaPoints: 0, Quantity: 30) { HealthPointsPercent = 60 };
        var (idleUntil, openAt) = (From.AddSeconds(600), From.AddSeconds(700));

        var joined = SettleThenEncounter(hero, new SeededRandom(11), supply, companions: null, idleUntil, openAt);
        var (idle, opened) = Separately(hero, new SeededRandom(11), supply, companions: null, idleUntil, openAt);

        Assert.True(idle.Summary.Fights > 10);
        Assert.True(idle.Summary.LevelsGained > 0 && idle.DroppedItemIds.Count > 0 && idle.Summary.MissionKills > 0 && idle.Summary.PotionsUsed > 0);
        Assert.Equal(1, opened.Summary.Fights);
        Assert.Equal(0, Assert.IsType<EncounterEvent>(joined.Events[0]).AtSeconds);
        AssertJoined(joined, idle, opened);
    }

    // 開不開遭遇：沒在看的時間結算到東西時看它最後一段等待＋基本秒數，沒有時看 settledAt；早一點都不開
    [Fact]
    public void Settle_opens_nothing_before_the_wait_is_over()
    {
        AdventureRun SettleAt(DateTimeOffset settledAt, DateTimeOffset idleUntil, DateTimeOffset openAt) => AdventureSimulator.Settle(
            Hero(), Warrior, [], Rows(Dummy), ItemOf, [], settledAt, idleFrom: From, idleUntil, openAt, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null);

        var idleOnly = SettleAt(From, From.AddSeconds(60), From.AddSeconds(600));
        var readyAt = AdventureSimulator.Run(
            Hero(), Warrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(60), new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null,
            waitMultiplier: BattleTiming.IdleWaitMultiplier, reportEvents: false).ReadyAt!.Value;
        var early = SettleAt(From, From.AddSeconds(60), readyAt.AddSeconds(-0.1));
        var onTime = SettleAt(From, From.AddSeconds(60), readyAt);

        Assert.Single(idleOnly.Events.OfType<EncounterEvent>());
        Assert.Empty(early.Events);
        Assert.Single(onTime.Events.OfType<EncounterEvent>());
        Assert.Empty(SettleAt(From.AddSeconds(5), idleUntil: From, From.AddSeconds(4.9)).Events);
        Assert.Single(SettleAt(From.AddSeconds(5), idleUntil: From, From.AddSeconds(5)).Events.OfType<EncounterEvent>());
        Assert.Null(SettleAt(From, idleUntil: From, openAt: From.AddSeconds(-1)).ClosingWait);
    }

    [Fact]
    public void Settle_joins_captures_across_the_two_parts()
    {
        var companions = new AdventureCompanions(CarriedPet: null, PetCount: 3, Net(40));
        var (idleUntil, openAt) = (From.AddSeconds(600), From.AddSeconds(700));

        var joined = SettleThenEncounter(Hero(), new SeededRandom(5), supply: null, companions, idleUntil, openAt);
        var (idle, opened) = Separately(Hero(), new SeededRandom(5), supply: null, companions, idleUntil, openAt);

        Assert.True(idle.Summary.PetsCaptured > 0 || idle.SupplyRemaining < 40);
        AssertJoined(joined, idle, opened);
    }

    // 每場第一下就打倒 dummy：1 秒開場延遲、出手 1.0、打完 1.5，再隔 5 秒 → 下一個遭遇在 6.5
    [Fact]
    public void Next_encounter_is_five_seconds_after_the_fight_ends()
    {
        var run = Run(Hero(), seconds: 7);

        Assert.Equal([0.0, 6.5], run.Events.OfType<EncounterEvent>().Select(encounter => encounter.AtSeconds));
        Assert.Equal(13.0, run.ConsumedSeconds, 9);
    }

    // NPC 遭遇不開打、沒有開場延遲，之後隔 5 秒
    [Fact]
    public void Npc_encounter_is_followed_by_five_seconds()
    {
        var run = RunWithMissions(Hero(), seconds: 12, [Visit(required: 9)], monsters: Npc());

        Assert.Equal([0.0, 5.0, 10.0], run.Events.OfType<NpcEncounterEvent>().Select(npc => npc.AtSeconds));
        Assert.Equal(15.0, run.ConsumedSeconds, 9);
    }

    // 住宿後直接開打、不再加 5 秒的場間：倒下時等 20 秒、血量低於門檻時等 10 秒
    [Fact]
    public void Fight_starts_right_after_the_rest_wait()
    {
        var dead = Run(Hero() with { HealthPoints = 0 }, seconds: 21);
        var wounded = Run(Hero() with { BaseMaxHealthPoints = 100, HealthPoints = 14 }, seconds: 11);

        Assert.Equal([(typeof(RestEvent), 0.0), (typeof(EncounterEvent), 20.0)], dead.Events.Take(2).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
        Assert.Equal([(typeof(RestEvent), 0.0), (typeof(EncounterEvent), 10.0)], wounded.Events.Take(2).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
    }

    // 被 brute 打倒（同 Adventure_CountsLossWithoutReward）：最後一個動作做完在 2.0，住宿就從 2.0 開始、等 20 秒，下一個遭遇在 22.0
    [Fact]
    public void Rest_starts_when_a_lost_fight_ends()
    {
        var run = Run(Hero(), seconds: 3, monsters: Monster("brute", hp: 60, at: 80, df: 1000));

        Assert.Equal(new RestEvent(2.0, Cost: 0, ExperiencePenalty: false, WaitSeconds: 20, Defeated: true), run.Events.OfType<RestEvent>().Single());
        Assert.Equal(22.0, run.ConsumedSeconds, 9);
    }

    // 可用 1 秒、被 brute 打倒在 2.0：這場打到可用時間之後，住宿仍跟它在同一次結算，下一場最早在 22 秒
    [Fact]
    public void Rest_is_settled_with_a_fight_that_runs_past_the_window()
    {
        var run = Run(Hero(), seconds: 1, monsters: Monster("brute", hp: 60, at: 80, df: 1000));

        Assert.Equal(new RestEvent(2.0, Cost: 0, ExperiencePenalty: false, WaitSeconds: 20, Defeated: true), run.Events.OfType<RestEvent>().Single());
        Assert.Equal(22.0, run.ConsumedSeconds, 9);
    }

    // 穿護甲、基礎 HP 上限 100（門檻 15）、HP 20 開打不住宿；biter（hp 200）挨一下 115 沒死，暴擊 17 被物理護甲 10 減到 11 回敬讓 HP 掉到 9，第 2 回合被打倒。
    // 打贏後要住宿：住宿從戰鬥結束那一刻開始、等 10 秒，下一個遭遇在結束後 10 秒
    [Fact]
    public void Rest_after_a_won_fight_replaces_the_interval()
    {
        var hero = Hero() with { BaseMaxHealthPoints = 100, HealthPoints = 20 };

        var run = Run(hero, seconds: 4, skills: [], equipment: Armor, monsters: Monster("biter", hp: 200, at: 11, df: 1));

        var fightEnd = run.Events.OfType<DefeatEvent>().First().AtSeconds + 0.5;
        Assert.Equal(CombatSide.Monster, run.Events.OfType<DefeatEvent>().First().Loser);
        Assert.InRange(run.Events.OfType<AttackEvent>().Last(attack => attack.Attacker == CombatSide.Monster).TargetHealthPointsAfter, 1, 14);
        Assert.Equal(new RestEvent(fightEnd, Cost: 0, ExperiencePenalty: false, WaitSeconds: 10, Defeated: false), run.Events.OfType<RestEvent>().Single());
        Assert.Equal(fightEnd + 10, run.ConsumedSeconds, 9);
    }

    // 被 brute 打倒後的住宿標成倒下；打贏但 HP 低於門檻（同 Rest_after_a_won_fight_replaces_the_interval）的住宿不是
    [Fact]
    public void Rest_event_says_whether_it_follows_a_defeat()
    {
        var lost = Run(Hero(), seconds: 3, skills: [], equipment: Armor, monsters: Monster("brute", hp: 60, at: 80, df: 1000));
        var hurt = Hero() with { BaseMaxHealthPoints = 100, HealthPoints = 20 };
        var won = Run(hurt, seconds: 4, skills: [], equipment: Armor, monsters: Monster("biter", hp: 200, at: 11, df: 1));

        Assert.True(lost.Events.OfType<RestEvent>().Single().Defeated);
        Assert.False(won.Events.OfType<RestEvent>().Single().Defeated);
    }

    // 每場第一下就打倒 dummy、打完於 1.5：間隔事件在 1.5、等 5 秒，排在下一個遭遇（6.5）之前
    [Fact]
    public void Interval_event_follows_a_fight_that_needs_no_rest()
    {
        var run = Run(Hero(), seconds: 7);

        Assert.Equal(
            [(typeof(IntervalEvent), 1.5), (typeof(EncounterEvent), 6.5)],
            run.Events.Where(battleEvent => battleEvent is IntervalEvent or EncounterEvent).Skip(1).Take(2).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
        Assert.Equal(new IntervalEvent(1.5, WaitSeconds: 5), run.Events.OfType<IntervalEvent>().First());
    }

    // 被 brute 打倒：打完直接住宿，沒有間隔事件
    [Fact]
    public void No_interval_event_before_a_rest()
    {
        var run = Run(Hero(), seconds: 3, monsters: Monster("brute", hp: 60, at: 80, df: 1000));

        Assert.Single(run.Events.OfType<RestEvent>());
        Assert.Empty(run.Events.OfType<IntervalEvent>());
    }

    // NPC 遭遇在 0、5、10：每次都在遭遇的時刻發間隔事件
    [Fact]
    public void Npc_encounter_reports_its_interval()
    {
        var run = RunWithMissions(Hero(), seconds: 12, [Visit(required: 9)], monsters: Npc());

        Assert.Equal([0.0, 5.0, 10.0], run.Events.OfType<IntervalEvent>().Select(interval => interval.AtSeconds));
        Assert.All(run.Events.OfType<IntervalEvent>(), interval => Assert.Equal(5, interval.WaitSeconds));
    }


    // 規格 job-proficiency-levels：戰士五級門檻合計 50,000
    private static readonly JobDefinition CostedWarrior = Warrior with { ProficiencyLevelCosts = [10000, 10000, 10000, 10000, 10000] };

    // 規格 elixir-buffs「An elixir that ended before the battle」：第一場在 From 開打、1 秒打完升級（Exp 999 + 146 > 1000）。
    // 熟練密藥 ×1.5 在 From 到期（半開區間，開打時已失效）→ 400；全程生效 → 600
    [Theory]
    [InlineData(0, 400)]
    [InlineData(3600, 600)]
    public void 密藥在開打前到期的升級只給四百(int elixirSecondsAfterFrom, long added)
    {
        IReadOnlyList<CharacterBuff> buffs = [new(BuffKind.JobExperience, 1.5, From.AddHours(-1), From.AddSeconds(elixirSecondsAfterFrom))];

        var run = AdventureSimulator.Run(
            Hero() with { Experience = 999 }, CostedWarrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(1), new ScriptedRandom(0.0), buffs: buffs, proficiency: 1000, masterySkillName: null);

        Assert.Equal([added], run.Events.OfType<LevelUpEvent>().Select(levelUp => levelUp.Proficiency));
    }

    // 規格 job-proficiency-levels「A battle without a level-up」：20 場勝場（每場 6.5 秒、130 秒）都沒升級 → 沒有熟練度
    [Fact]
    public void 打二十場沒升級熟練度不變()
    {
        var run = AdventureSimulator.Run(
            Hero() with { NextLevelExperience = 1_000_000_000 }, CostedWarrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(130), new ScriptedRandom(0.0), proficiency: 1000, masterySkillName: null);

        Assert.Equal(20, run.Summary.Wins);
        Assert.Empty(run.JobGains);
    }

    // 規格 adventure-catch-up「Summary proficiency counts level-ups outside the events」：250 秒內升兩級（第 1 場升 Lv2，之後每場經驗變少），
    // 不輸出事件（事件裡沒有升級）；沒有加成、離合計很遠 → 摘要熟練度 800、JobGains 也是 800
    [Fact]
    public void 沒有輸出事件的升級也算進摘要的熟練度()
    {
        var run = AdventureSimulator.Run(
            Hero() with { Experience = 999 }, CostedWarrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(250), new ScriptedRandom(0.0), proficiency: 1000, masterySkillName: null, reportEvents: false);

        Assert.Equal(2, run.Summary.LevelsGained);
        Assert.Empty(run.Events.OfType<LevelUpEvent>());
        Assert.Equal(800, run.Summary.Proficiency);
        Assert.Equal([new JobGain("warrior", 800)], run.JobGains);
    }

    // 規格 level-up-popup「Responses that gain levels carry a level-up report」：回報涵蓋整段結算，
    // 同上的兩級都沒有輸出事件，LevelUps 仍有兩級，等級與成長對得上結算前後的角色
    [Fact]
    public void 沒有輸出事件的升級也在回報裡()
    {
        var hero = Hero() with { Experience = 999 };
        var run = AdventureSimulator.Run(
            hero, CostedWarrior, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(250), new ScriptedRandom(0.0), proficiency: 1000, masterySkillName: null, reportEvents: false);

        Assert.Empty(run.Events.OfType<LevelUpEvent>());
        Assert.Equal([hero.Level + 1, hero.Level + 2], run.LevelUps.Select(levelUp => levelUp.NewLevel));
        Assert.Equal(run.Summary.Proficiency, run.LevelUps.Sum(levelUp => levelUp.Proficiency));
        Assert.Equal(
            run.Character.BaseMaxHealthPoints - hero.BaseMaxHealthPoints, run.LevelUps.Sum(levelUp => levelUp.MaxHealthPointsGrowth));
    }

    // 設計「一次結算裡的熟練度等級加成沿用結算開始時的值」：熟練度 0、第一場就升級（+400）跨過 Lv1 門檻 400。
    // 職業帶不帶 Lv1 獎勵（力量 +500%），這次結算的戰鬥都一樣：加成要到下一次結算才算
    [Fact]
    public void 結算中途跨過熟練度等級不改這次的加成()
    {
        var plain = Warrior with { ProficiencyLevelCosts = [400, 400, 400, 400, 400] };
        var rewarding = plain with
        {
            ProficiencyLevelBonuses = Enumerable.Repeat(new JobBonus(JobBonusTarget.Strength, JobBonusKind.Percent, 500), 5).ToList(),
        };
        AdventureRun RunAs(JobDefinition job) => AdventureSimulator.Run(
            Hero() with { Experience = 999 }, job, [], Place, Rows(Dummy), ItemOf, [], From, From.AddSeconds(25), new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null);

        var withoutBonuses = RunAs(plain);
        var withBonuses = RunAs(rewarding);

        Assert.True(withoutBonuses.Summary.LevelsGained >= 1);
        Assert.Equal(withoutBonuses.Events, withBonuses.Events);
        Assert.Equal(withoutBonuses.Summary, withBonuses.Summary);
    }
}
