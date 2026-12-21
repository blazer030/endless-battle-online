using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Damage over time can build up in layers」。主角的魔法傷害 200，一層＝魔法傷害 × 0.1＝20；
// 怪物打不中、HP 夠多，異常狀態抵抗值 0（抵抗率 0）。攻擊技能每次花 10 SP，SP 給幾次就發動幾次
public class LayeredDamageOverTimeTests
{
    private static BattleRatings Ratings(int hit, int statusResistance = 0) => new(Hit: hit, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: statusResistance);

    private static CombatantState Hero(int manaPoints, int magic = 200, int spirit = 10) =>
        new(100_000, 100_000, manaPoints, manaPoints, Damage.Fixed(10), Damage.Fixed(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: spirit, Element: 0, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit: 100) };

    private static CombatantState Monster(int statusResistance = 0, int healthPoints = 1_000_000) =>
        new(healthPoints, healthPoints, 0, 0, Damage.Fixed(1), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(hit: 0, statusResistance) };

    // 每層 0.1 × 魔法傷害、rounds 回合
    private static DamageOverTimeEffect Poison(int perApplication, int maximum, int rounds = 4, double ratio = 0.1) =>
        new([new SkillScaling(SkillScalingBasis.MagicDamage, ratio)], rounds) { Layers = new DamageOverTimeLayers(perApplication, maximum) };

    // 機率 100、冷卻 cooldown、消耗 10 SP 的攻擊技能：一筆魔法 10%，命中後 onHit
    private static EquippedSkill Hex(int cooldown, params SkillEffect[] onHit) =>
        new(new SkillDefinition("hex", "hex", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [new SkillCost(SkillCostKind.SkillPoints, 10)], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 10, 1, DamageType.Magic, JudgedAs: null) { OnHit = onHit }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    // 每一回合開頭的持續技能事件：回合、層數、傷害
    private static List<(int Round, int? Layers, int Damage)> Ticks(BattleOutcome outcome)
    {
        var round = 0;
        var ticks = new List<(int, int?, int)>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Lasting: true, Caster: CombatSide.Player } tick)
            {
                ticks.Add((round, tick.Layers, tick.Damage));
            }
        }

        return ticks;
    }

    // 例表：第 1、3、5 回合命中（SP 只夠三次），每次 2 層、最多 5 層
    [Fact]
    public void Layers_build_up_and_the_rounds_start_over()
    {
        var outcome = WogBattle.Run(Hero(manaPoints: 30), Monster(), [Hex(cooldown: 1, Poison(2, 5))], new ScriptedRandom(0.5));

        Assert.Equal(
            [(2, 2, 40), (3, 2, 40), (4, 4, 80), (5, 4, 80), (6, 5, 100), (7, 5, 100), (8, 5, 100), (9, 5, 100)],
            Ticks(outcome).Where(tick => tick.Round <= 10));
    }

    // 直接驅動施放者：每回合開頭先取落在怪物身上的持續傷害（倒數之前），再倒數；rolls 的回合發動並命中，施加擲那個數。
    // 回傳一層的量 × 層數（乘抵抗率之前）
    private static List<(int Round, int? Layers, double Amount)> CasterTicks(EquippedSkill skill, int rounds, IReadOnlyDictionary<int, double> rolls, double resistance)
    {
        var caster = new SkillCaster(Hero(manaPoints: 1000), [skill]) { Target = CombatSide.Monster };
        var ticks = new List<(int, int?, double)>();
        for (var round = 1; round <= rounds; round++)
        {
            ticks.AddRange(caster.DamageOverTimeOn(CombatSide.Monster).Select(tick => (round, tick.Layers, tick.Amount)));
            caster.ExpireAtRoundStart();
            if (rolls.TryGetValue(round, out var roll))
            {
                Assert.NotEmpty(caster.CastAttack(100_000, 1000, new ScriptedRandom(0.0)));
                caster.StrikeLanded(0, damage: 20, 100_000, 1000, new ScriptedRandom(roll), opponentResistance: resistance, opponentMaxHealthPoints: 1_000_000, opponentHealthPoints: 1_000_000);
                caster.EndAttack();
            }
        }

        return ticks;
    }

    // 抵抗率 50%：施加擲 0.0 成功、0.6 被抵抗
    private const double Passes = 0.0;
    private const double Resisted = 0.6;

    [Fact]
    public void A_resisted_application_changes_nothing() =>
        Assert.Equal(
            [(2, 1, 20.0), (3, 1, 20.0), (4, 1, 20.0), (5, 1, 20.0)],
            CasterTicks(Hex(cooldown: 1, Poison(1, 5)), rounds: 6, new Dictionary<int, double> { [1] = Passes, [3] = Resisted }, resistance: 50));

    [Fact]
    public void An_application_in_the_round_of_the_last_tick_starts_from_no_layers() =>
        Assert.Equal(
            [(2, 1, 20.0), (3, 1, 20.0), (4, 1, 20.0), (5, 1, 20.0), (6, 1, 20.0), (7, 1, 20.0), (8, 1, 20.0), (9, 1, 20.0)],
            CasterTicks(Hex(cooldown: 1, Poison(1, 5)), rounds: 10, new Dictionary<int, double> { [1] = Passes, [3] = Resisted, [5] = Passes }, resistance: 50));

    // 以 SP 為基準的疊層：一層的量在施加成功時定下。第 1 回合 SP 1000 發動、施加成功（一層 100）；第 3 回合 SP 200 再發動但被抵抗 → 之後仍是一層 100
    [Fact]
    public void A_resisted_application_keeps_the_amount_of_the_last_landing()
    {
        var bySkillPoints = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.SkillPoints, 0.1)], 4) { Layers = new DamageOverTimeLayers(1, 5) };
        var caster = new SkillCaster(Hero(manaPoints: 1000), [Hex(cooldown: 1, bySkillPoints)]) { Target = CombatSide.Monster };
        var ticks = new List<(int Round, double Amount)>();
        foreach (var (round, skillPoints, roll) in new[] { (1, 1000, Passes), (2, 0, 0.0), (3, 200, Resisted), (4, 0, 0.0), (5, 0, 0.0) })
        {
            ticks.AddRange(caster.DamageOverTimeOn(CombatSide.Monster).Select(tick => (round, tick.Amount)));
            caster.ExpireAtRoundStart();
            if (skillPoints > 0)
            {
                Assert.NotEmpty(caster.CastAttack(100_000, skillPoints, new ScriptedRandom(0.0)));
                caster.StrikeLanded(0, damage: 20, 100_000, skillPoints, new ScriptedRandom(roll), opponentResistance: 50, opponentMaxHealthPoints: 1_000_000, opponentHealthPoints: 1_000_000);
                caster.EndAttack();
            }
        }

        Assert.Equal([(2, 100.0), (3, 100.0), (4, 100.0), (5, 100.0)], ticks);
    }

    // 例表：施加成功／被抵抗、同一個 onHit 清單裡有沒有落在對手身上的能力增減 → 命中時 triggered 的技能事件。
    // 怪物的異常狀態抵抗值極高（抵抗率約 60%），所有擲骰都是 0.99：施加被抵抗；抵抗值 0 時一定成功
    [Theory]
    [InlineData(true, false, 1)]
    [InlineData(false, false, 0)]
    [InlineData(false, true, 1)]
    public void Applications_are_reported_as_other_on_hit_effects_are(bool passes, bool withStatChange, int triggeredEvents)
    {
        SkillEffect[] onHit = withStatChange
            ? [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, Percent: -10, Amount: null, Scaling: null, Rounds: 2), Poison(1, 5)]
            : [Poison(1, 5)];
        var outcome = WogBattle.Run(Hero(manaPoints: 10), Monster(statusResistance: passes ? 0 : 1_000_000), [Hex(cooldown: 1, onHit)], new ScriptedRandom(0.99));

        var triggered = outcome.Events.OfType<SkillEvent>().Where(skillEvent => skillEvent is { Triggered: true, Caster: CombatSide.Player }).ToList();
        Assert.Equal(triggeredEvents, triggered.Count);
        Assert.All(triggered, skillEvent => Assert.Equal((CombatSide.Monster, 0, 0, (int?)null), (skillEvent.Opponent!.Value, skillEvent.Damage, skillEvent.Heal, skillEvent.Layers)));
    }

    // 封鎖機率 50、抵抗率 50%（封鎖擲到 25 以下才中、施加擲到 50 以下才中）：先擲封鎖、再擲施加，封鎖中不中都會擲施加
    [Theory]
    [InlineData(0.0, 0.99, 2, 0)]
    [InlineData(0.99, 0.0, 0, 1)]
    public void The_application_is_rolled_last(double first, double second, int silenceRounds, int layers)
    {
        var skill = Hex(cooldown: 1, new SilenceEffect(50, Rounds: 2), Poison(1, 5));
        var caster = new SkillCaster(Hero(manaPoints: 1000), [skill]) { Target = CombatSide.Monster };
        caster.ExpireAtRoundStart();
        caster.CastAttack(100_000, 1000, new ScriptedRandom(0.0));
        var random = new ScriptedRandom(0.5, first, second);

        var cast = caster.StrikeLanded(0, damage: 20, 100_000, 1000, random, opponentResistance: 50, opponentMaxHealthPoints: 1000, opponentHealthPoints: 1000);

        Assert.Equal((silenceRounds, 2), (cast?.SilenceRounds ?? 0, random.Consumed));
        Assert.Equal(layers, caster.DamageOverTimeOn(CombatSide.Monster).Sum(tick => tick.Layers ?? 0));
    }

    // 冷卻 1、只有 onHit 一個 4 回合的疊層持續傷害：第 1 回合發動後第 3 回合再發動
    [Fact]
    public void The_skill_is_not_held_back_by_its_own_poison()
    {
        var outcome = WogBattle.Run(Hero(manaPoints: 20), Monster(), [Hex(cooldown: 1, Poison(1, 5))], new ScriptedRandom(0.5));

        Assert.Equal([1, 3], CastRounds(outcome));
    }

    private static List<int> CastRounds(BattleOutcome outcome)
    {
        var round = 0;
        var rounds = new List<int>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Player, Lasting: false, Triggered: false })
            {
                rounds.Add(round);
            }
        }

        return rounds;
    }

    // 例表：一層的量、層數、抵抗率（怪物的抵抗值對主角精神 10）、傷害上限 → 第 2 回合那一跳；抵抗率 30% 不改一跳
    [Theory]
    [InlineData(125, 3, 0, 1_000_000, 0, 38)]
    [InlineData(200, 2, 10, 1_000_000, 0, 40)]
    [InlineData(200, 5, 0, 500, 10, 50)]
    public void A_tick_is_one_amount(int magic, int layers, int statusResistance, int monsterHealthPoints, double damageCap, int tick)
    {
        EquippedSkill[] monsterSkills = damageCap > 0
            ? [new EquippedSkill(new SkillDefinition("cap", "cap", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new DamageCapEffect(damageCap)])]), 1, 1)]
            : [];
        var outcome = WogBattle.Run(Hero(manaPoints: 10, magic), Monster(statusResistance, monsterHealthPoints), [Hex(cooldown: 1, Poison(layers, layers))], supply: null,
            new ScriptedRandom(0.5), pet: null, monsterSkills: monsterSkills);

        Assert.Equal((2, layers, tick), Ticks(outcome)[0]);
    }

    // 規格 combat-formulas「Resistance by ratio」最後一欄：抵抗率 12／30／40／48% 時，疊層的一跳 100 仍是 100（施加照樣要擲過）
    [Theory]
    [InlineData(1000, 4000)]
    [InlineData(1000, 1000)]
    [InlineData(2000, 1000)]
    [InlineData(4000, 1000)]
    public void A_layered_tick_is_not_reduced_by_resistance(int statusResistance, int spirit)
    {
        var outcome = WogBattle.Run(Hero(manaPoints: 10, magic: 1000, spirit), Monster(statusResistance), [Hex(cooldown: 1, Poison(1, 1))], new ScriptedRandom(0.01));

        Assert.Equal((2, 1, 100), Ticks(outcome)[0]);
    }

    // 規格「A `DamageOverTime` without `layers` SHALL behave as before」：一級效果裡的持續傷害與 onHit 的持續傷害（都不疊層），
    // 和這次變更之前耗用同樣多的亂數、每一跳相同（期望值取自變更之前的程式）
    [Fact]
    public void Battles_without_layers_consume_the_same_random_numbers()
    {
        var curse = new EquippedSkill(new SkillDefinition("curse", "curse", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 2, [new SkillCondition(SkillConditionKind.Chance, 60)], [], [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, 1.5)], 3)])])
            { Role = SkillRole.Support }, 1, 2);
        var plain = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.MagicDamage, 0.1)], 4);
        var random = new ScriptedRandom(0.37, 0.1, 0.8, 0.55, 0.2, 0.9, 0.05);

        var outcome = WogBattle.Run(Hero(manaPoints: 60), Monster(statusResistance: 10, healthPoints: 3000), [Hex(cooldown: 1, plain), curse], random);

        Assert.Equal(ExpectedTicks, Ticks(outcome).Select(tick => (tick.Round, tick.Damage)));
        Assert.Equal(ExpectedConsumed, random.Consumed);
    }

    private static readonly (int, int)[] ExpectedTicks = [(2, 14), (2, 21),(3, 14), (3, 21),(4, 14), (4, 21),(5, 14), (5, 21),(6, 14), (6, 21),(7, 14), (7, 21),(8, 14), (8, 21),(9, 14), (9, 21),(10, 14), (10, 21),(11, 14), (11, 21),(12, 14), (12, 21),(13, 14), (13, 21),(14, 14), (14, 21),(15, 14), (15, 21),(16, 14), (16, 21)];
    private const int ExpectedConsumed = 155;
}
