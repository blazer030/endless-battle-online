using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Strengthening damage over time」。主角必定先攻；擲骰一律 0.99：雙方的普通攻擊都落空，
// 怪物落空不觸發任何東西；機率 100 的條件照樣成立（100 ≤ 100）。主角的魔法暴擊值對怪物的魔法暴擊抵抗 0 是 100%、魔法暴擊值 0 是 0%
public class DamageOverTimeBoostTests
{
    private static BattleRatings Ratings(int hit, int magicCritical = 0, int statusResistance = 0) => new(Hit: hit, Evasion: 0, PhysicalCritical: 0, MagicCritical: magicCritical,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 0, MagicResistance: 0, StatusResistance: statusResistance);

    // 智力 intelligence：持續傷害照智力 × 1 算
    // magic 為 null 時普通攻擊只有物理（擲 0.99 落空）
    private static CombatantState Hero(int intelligence = 100, int magicCritical = 0, int? magic = 200) =>
        new(100_000, 100_000, 1000, 1000, Damage.Fixed(10), magic is { } value ? Damage.Fixed(value) : null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: intelligence)
            { EntryRatings = Ratings(hit: 0, magicCritical), MagicCriticalDamage = 150 };

    private static CombatantState Monster(int statusResistance = 0, int healthPoints = 1_000_000) =>
        new(healthPoints, healthPoints, 0, 0, Damage.Fixed(1), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(hit: 0, statusResistance: statusResistance) };

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static readonly EquippedSkill Initiative = AlwaysOn("initiative", 8, new ActsFirstEffect());

    // 機率 100、冷卻 40 的輔助技能：不疊層的持續傷害，智力 × ratio、3 回合
    private static EquippedSkill Curse(double ratio = 1) =>
        new(new SkillDefinition("curse", "curse", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, ratio)], 3)])])
            { Role = SkillRole.Support }, 1, 1);

    private static DamageOverTimeBoostEffect Boost(double? percent = null, bool critical = false) => new(percent, critical);

    // 主角的持續技能事件：回合、傷害、暴擊
    private static List<(int Round, int Damage, bool Critical)> Ticks(BattleOutcome outcome, CombatSide caster = CombatSide.Player)
    {
        var round = 0;
        var ticks = new List<(int, int, bool)>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Lasting: true } tick && tick.Caster == caster)
            {
                ticks.Add((round, tick.Damage, tick.Critical));
            }
        }

        return ticks;
    }

    // 例表：沒有效果時一跳 100；兩招的百分比相加；暴擊傷害 150；抵抗率 30%（怪物抵抗值 10 對主角精神 10）
    // 只在施加時擲一次（0.69 擲中），擲中後一跳不變
    [Theory]
    [InlineData(15, 0, false, false, 0, 115, false)]
    [InlineData(15, 10, false, false, 0, 125, false)]
    [InlineData(0, 0, true, true, 0, 150, true)]
    [InlineData(0, 0, true, false, 0, 100, false)]
    [InlineData(15, 0, true, true, 0, 173, true)]
    [InlineData(15, 0, false, false, 10, 115, false)]
    [InlineData(15, 0, true, true, 10, 173, true)]
    public void Ticks_are_raised_and_can_be_critical(double percent, double otherPercent, bool critical, bool criticalPasses, int statusResistance, int tick, bool criticalTick)
    {
        List<EquippedSkill> skills = [Initiative, Curse(), AlwaysOn("boost", 2, Boost(percent > 0 ? percent : null, critical))];
        if (otherPercent > 0)
        {
            skills.Add(AlwaysOn("other-boost", 3, Boost(otherPercent)));
        }

        var outcome = WogBattle.Run(Hero(magicCritical: criticalPasses ? 100 : 0), Monster(statusResistance), skills, new ScriptedRandom(0.69));

        Assert.Equal((2, tick, criticalTick), Ticks(outcome)[0]);
    }

    // 機率 100、冷卻 40 的攻擊技能：一筆魔法 10%，命中後疊層的持續傷害（每次 layers 層、最多 layers 層），一層＝魔法傷害 × 0.1
    private static EquippedSkill Hex(int layers) =>
        new(new SkillDefinition("hex", "hex", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 10, 1, DamageType.Magic, JudgedAs: null)
                {
                    OnHit = [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.MagicDamage, 0.1)], 4) { Layers = new DamageOverTimeLayers(layers, layers) }],
                }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    // 例表：percent 15、抵抗率 0；量 12.6（不疊層的先捨入成 13）
    [Theory]
    [InlineData(0, 15)]
    [InlineData(1, 14)]
    [InlineData(3, 43)]
    public void Rounding_with_and_without_layers(int layers, int tick)
    {
        EquippedSkill source = layers == 0 ? Curse(0.1) : Hex(layers);
        var outcome = WogBattle.Run(Hero(intelligence: 126, magic: 126), Monster(), [Initiative, source, AlwaysOn("boost", 2, Boost(15))], new ScriptedRandom(0.99));

        Assert.Equal((2, tick), (Ticks(outcome)[0].Round, Ticks(outcome)[0].Damage));
    }

    // 疊層的一跳帶強化與暴擊、抵抗率 30%（怪物抵抗值 10 對主角精神 10）：一層 20 × 1 層 × 1.15 × 暴擊 150% = 34.5 → 35，不乘抵抗率；
    // 擲 0.01：施加（70%）與暴擊都過
    [Fact]
    public void A_raised_critical_layered_tick_is_not_reduced_by_resistance()
    {
        var outcome = WogBattle.Run(Hero(magicCritical: 100), Monster(statusResistance: 10), [Initiative, Hex(1), AlwaysOn("boost", 2, Boost(15, critical: true))], new ScriptedRandom(0.01));

        Assert.Equal((2, 35, true), Ticks(outcome)[0]);
    }

    private static EquippedSkill GuaranteedOnEvasion => AlwaysOn("guaranteed", 5, new GuaranteedStrikeEffect(AlwaysHit: true, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded });

    // 規格「A guaranteed critical does not reach a tick」：主角先攻落空、怪物落空 → 主角下一次出手必中必暴擊；第 2 回合開頭的那一跳在出手之前，
    // 魔法暴擊率 0 → 不暴擊；主角每一下的命中與暴擊和沒有強化時相同
    [Fact]
    public void A_guaranteed_critical_does_not_reach_a_tick()
    {
        var boosted = WogBattle.Run(Hero(), Monster(), [Initiative, GuaranteedOnEvasion, Curse(), AlwaysOn("boost", 2, Boost(critical: true))], new ScriptedRandom(0.99));
        var plain = WogBattle.Run(Hero(), Monster(), [Initiative, GuaranteedOnEvasion, Curse()], new ScriptedRandom(0.99));

        Assert.All(Ticks(boosted), tick => Assert.False(tick.Critical));
        Assert.Contains(HeroParts(boosted), part => part.Critical);
        Assert.Equal(HeroParts(plain), HeroParts(boosted));
    }

    private static List<(bool Hit, bool Critical)> HeroParts(BattleOutcome outcome) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).SelectMany(attack => attack.Parts).Select(part => (part.Hit, part.Critical))];

    // 規格「A critical tick executes nothing」：600 暴擊成 900，怪物剩 100／1000（10%，低於斬殺的 15%），沒有斬殺
    [Fact]
    public void A_critical_tick_executes_nothing()
    {
        var outcome = WogBattle.Run(Hero(intelligence: 600, magicCritical: 100, magic: null), Monster(healthPoints: 1000),
            [Initiative, Curse(), AlwaysOn("boost", 2, Boost(critical: true)), AlwaysOn("execute", 3, new ExecuteEffect(15))], new ScriptedRandom(0.99));

        var first = outcome.Events.OfType<SkillEvent>().First(skillEvent => skillEvent.Lasting);
        Assert.Equal((900, 100, true), (first.Damage, first.OpponentHealthPointsAfter!.Value, first.Critical));
        Assert.DoesNotContain(outcome.Events.OfType<SkillEvent>(), skillEvent => skillEvent.TriggerKind == SkillTriggerKind.Executed);
    }

    // 規格「Plain damage over time is strengthened too」：輔助技能不疊層的 100 → 115
    [Fact]
    public void Plain_damage_over_time_is_strengthened_too() =>
        Assert.Equal(115, Ticks(WogBattle.Run(Hero(), Monster(), [Initiative, Curse(), AlwaysOn("boost", 2, Boost(15))], new ScriptedRandom(0.99)))[0].Damage);

    // 規格「The effect SHALL stay in force while its holder is silenced」：主角第 1 回合先放持續傷害，接著被怪物封鎖 5 回合；每一跳仍是 115
    [Fact]
    public void A_silenced_holder_keeps_the_boost()
    {
        var silence = new EquippedSkill(new SkillDefinition("hush", "hush", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new SilenceEffect(100, Rounds: 5)])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Hero(), Monster(), [Initiative, Curse(), AlwaysOn("boost", 2, Boost(15))], potions: null, new ScriptedRandom(0.99), pet: null, monsterSkills: [silence]);

        Assert.Contains(outcome.Events.OfType<SkillEvent>(), skillEvent => skillEvent is { Caster: CombatSide.Monster, SilenceRounds: > 0 });
        Assert.Equal([(2, 115, false), (3, 115, false), (4, 115, false)], Ticks(outcome));
    }

    // 規格「It SHALL NOT change the ticks of another combatant's skills」：主角的強化不改寵物的持續傷害，寵物的也不改主角的
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void The_pets_ticks_are_not_changed_by_the_heros_boost(bool heroHoldsTheBoost)
    {
        var boost = AlwaysOn("boost", 2, Boost(15));
        var pet = new BattlePet("小白", Hero(), heroHoldsTheBoost ? [Curse()] : [Curse(), boost], EntryPercent: 100);

        var outcome = WogBattle.Run(Hero(), Monster(), heroHoldsTheBoost ? [Initiative, boost] : [Initiative, Curse()], potions: null, new ScriptedRandom(0.99), pet);

        Assert.Equal(100, Ticks(outcome, heroHoldsTheBoost ? CombatSide.Pet : CombatSide.Player)[0].Damage);
    }

    private static JobBonus Lasting(decimal percent) => new(JobBonusTarget.DamageOverTime, JobBonusKind.Percent, percent);

    // 現職補正與達到的等級獎勵經過 CombatBridge 帶進戰鬥，其他數值照 Hero()
    private static CombatantState HeroWith(JobBonus[] jobBonuses, params JobBonus[] levelBonuses) =>
        Hero() with
        {
            DamageOverTimePercent = CombatBridge.ToCombatant(
                TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch), TestJobs.Warrior with { Bonuses = jobBonuses }, levelBonuses).DamageOverTimePercent,
        };

    // 規格 job-bonuses「Damage over time bonuses strengthen the character's own damage over time」：一跳 100，
    // 等級獎勵 2%＋4% → 106；再加技能的 15% → 121；現職補正也算；一位小數照算（100 × 1.075 → 108）
    [Theory]
    [InlineData(0, 6, 0, 106)]
    [InlineData(0, 6, 15, 121)]
    [InlineData(10, 6, 0, 116)]
    [InlineData(1.5, 6, 0, 108)]
    public void DamageOverTimeBonus_AddsToTheBoostPercent(double jobPercent, double levelPercent, double skillPercent, int tick)
    {
        JobBonus[] jobBonuses = jobPercent > 0 ? [Lasting((decimal)jobPercent)] : [];
        EquippedSkill[] skills = skillPercent > 0 ? [Initiative, Curse(), AlwaysOn("boost", 2, Boost(skillPercent))] : [Initiative, Curse()];

        var outcome = WogBattle.Run(HeroWith(jobBonuses, Lasting(2), Lasting((decimal)levelPercent - 2)), Monster(), skills, new ScriptedRandom(0.99));

        Assert.Equal(tick, Ticks(outcome)[0].Damage);
    }

    // 同一條需求「The pet's damage over time is not changed」：寵物照主角帶上場，一跳仍是 100
    [Fact]
    public void DamageOverTimeBonus_DoesNotChangeThePetsTicks()
    {
        var pet = new BattlePet("小白", Hero(), [Curse()], EntryPercent: 100);

        var outcome = WogBattle.Run(HeroWith([], Lasting(6)), Monster(), [Initiative], potions: null, new ScriptedRandom(0.99), pet);

        Assert.Equal(100, Ticks(outcome, CombatSide.Pet)[0].Damage);
    }

    [Fact]
    public void DamageOverTimeBonus_IsPercentOnly() =>
        Assert.Equal(
            new JobBonusProblem(0, "的 target DamageOverTime 只能用 Percent"),
            JobBonus.FindProblem([new JobBonus(JobBonusTarget.DamageOverTime, JobBonusKind.Flat, 5)]));

    // 規格「A battle in which no combatant has the effect SHALL consume the same random numbers as before」
    [Fact]
    public void Battles_without_the_boost_consume_the_same_random_numbers()
    {
        var (outcome, random) = BoostBaseline.Run();

        Assert.Equal(("hex:24,hex:24,hex:48,hex:48,curse:64,hex:72,curse:64,hex:72,curse:64,hex:72,hex:72,curse:64,hex:72,curse:64,hex:72,curse:64,hex:72,hex:72,curse:64,hex:72,curse:64,hex:72,curse:64,hex:72,hex:72,curse:64,hex:72", 171), (BoostBaseline.Dump(outcome), random.Consumed));
    }
}

// 沒有強化的戰鬥：暴擊值不是 0、有不疊層與疊層的持續傷害（期望值取自這一項之前的程式；疊層的一跳不乘抵抗率之後，hex 從 17／34／50 變成 24／48／72；
// 不疊層的也只在施加時擲一次之後，curse 從 45 變成 64，第一次施加沒擲中；暴擊也擲傷害骰之後，用掉的亂數從 129 變成 171）
internal static class BoostBaseline
{
    private static BattleRatings Ratings(int hit, int critical) => new(Hit: hit, Evasion: 10, PhysicalCritical: critical, MagicCritical: critical,
        PhysicalCriticalResistance: 10, MagicCriticalResistance: 10, MagicResistance: 10, StatusResistance: 10);

    public static (BattleOutcome, ScriptedRandom) Run()
    {
        var hero = new CombatantState(5000, 5000, 200, 200, Damage.Fixed(40), Damage.Fixed(120), PhysicalArmor: 5, MagicArmor: 5, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 80)
            { EntryRatings = Ratings(hit: 50, critical: 30) };
        var monster = new CombatantState(4000, 4000, 0, 0, Damage.Fixed(30), null, PhysicalArmor: 5, MagicArmor: 5, Agility: 15, Spirit: 10, Element: 0, Strength: 30, Intelligence: 10)
            { EntryRatings = Ratings(hit: 50, critical: 20) };
        var curse = new EquippedSkill(new SkillDefinition("curse", "curse", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 3, [new SkillCondition(SkillConditionKind.Chance, 70)], [], [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, 0.8)], 3)])])
            { Role = SkillRole.Support }, 1, 1);
        var hex = new EquippedSkill(new SkillDefinition("hex", "hex", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 1, [new SkillCondition(SkillConditionKind.Chance, 100)], [new SkillCost(SkillCostKind.SkillPoints, 10)], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 50, 1, DamageType.Magic, JudgedAs: null)
                {
                    OnHit = [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.MagicDamage, 0.1)], 4) { Layers = new DamageOverTimeLayers(2, 6) }],
                }],
            }]) { Role = SkillRole.Attack }, 1, 2);
        var random = new ScriptedRandom(0.42, 0.1, 0.83, 0.27, 0.66, 0.05, 0.91, 0.3, 0.58);
        return (WogBattle.Run(hero, monster, [curse, hex], random), random);
    }

    public static string Dump(BattleOutcome outcome) =>
        string.Join(",", outcome.Events.OfType<SkillEvent>().Where(skillEvent => skillEvent.Lasting).Select(skillEvent => $"{skillEvent.SkillId}:{skillEvent.Damage}"));
}
