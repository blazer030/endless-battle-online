using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「A silence can be likelier against a healthy opponent」：機率 27、對手 HP 高於 50% 時 +15。
// 封鎖擲中與否看擲骰 × 100 是否小於機率：擲 0.4199 時 42 中、27 不中；擲剛好等於機率 ÷ 100 時不中
public class SilenceChanceBonusTests
{
    private static readonly SilenceEffect Bonused = new(27, Rounds: 2) { ChanceBonus = new SilenceChanceBonus(50, 15) };

    private static CombatantState Caster() =>
        new(1000, 1000, 100, MaxManaPoints: 100, Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    // 機率 100 的攻擊技能：一筆物理出手，命中後封鎖
    private static EquippedSkill Strike(SilenceEffect silence) =>
        new(new SkillDefinition("dirge", "葬心", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 6, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, null) { OnHit = [silence] }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    private static int SilenceRoundsOnHit(SilenceEffect silence, int opponentHealthPoints, double resistance, double roll)
    {
        var caster = new SkillCaster(Caster(), [Strike(silence)]);
        caster.CastAttack(1000, 100, new ScriptedRandom(0.0));
        return caster.StrikeLanded(0, damage: 100, 1000, 100, new ScriptedRandom(roll), opponentHealthPoints, 0, 0, resistance, opponentMaxHealthPoints: 1000)?.SilenceRounds ?? 0;
    }

    // 例表：對手最大 HP 1000、那一下之後的 HP 與抵抗率（0.5 寫成 50%）→ 擲的機率
    [Theory]
    [InlineData(501, 0, 42)]
    [InlineData(500, 0, 27)]
    [InlineData(501, 50, 21)]
    public void Silence_ChanceBonus_AddsAboveOpponentHitPointThreshold(int opponentHealthPoints, double resistance, int chance)
    {
        Assert.Equal(2, SilenceRoundsOnHit(Bonused, opponentHealthPoints, resistance, roll: (chance - 0.01) / 100));
        Assert.Equal(0, SilenceRoundsOnHit(Bonused, opponentHealthPoints, resistance, roll: chance / 100.0));
    }

    // 規格「The chance stops at 100」：機率 90 + 15 在滿 HP 時封鎖得到；抵抗 50% 時是 100 × 0.5 = 50，不是 105 × 0.5
    [Theory]
    [InlineData(0, 0.9999, 2)]
    [InlineData(50, 0.4999, 2)]
    [InlineData(50, 0.51, 0)]
    public void The_chance_stops_at_100(double resistance, double roll, int rounds)
    {
        var silence = new SilenceEffect(90, Rounds: 2) { ChanceBonus = new SilenceChanceBonus(50, 15) };

        Assert.Equal(rounds, SilenceRoundsOnHit(silence, 1000, resistance, roll));
    }

    // 規格「A silence of the effect list reads the HP at the activation」：對手 600／1000，同一次發動削減目前 HP 20%（120）之前看 HP，機率 42
    [Fact]
    public void A_silence_of_the_effect_list_reads_the_hit_points_at_the_activation()
    {
        var support = new EquippedSkill(new SkillDefinition("hush", "hush", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 6, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new PercentDamageEffect(20, Rounds: 0), Bonused])]) { Role = SkillRole.Support }, 1, 1);
        var caster = new SkillCaster(Caster(), [support]);

        var cast = Assert.Single(caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.4199), opponentHealthPoints: 600, opponentMaxHealthPoints: 1000));

        Assert.Equal((120, 2), (cast.OpponentDamage, cast.SilenceRounds));
    }

    // 以下在戰鬥裡打：雙方命中值與迴避值都是 1000（命中率 70%）、其他評等 0（不暴擊、異常狀態抵抗 0）；擲骰一律 0.35，雙方都打中，
    // 封鎖機率 42 擲中、27 不中。主角物理傷害照參數、怪物護甲 0；封鎖擲中時主角那一筆命中後事件帶封鎖回合
    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private static CombatantState Player(int damage) =>
        new(1000, 1000, 100, MaxManaPoints: 100, Damage.Fixed(damage), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20)
        {
            EntryRatings = Ratings,
        };

    private static CombatantState Monster(int hp) =>
        new(hp, 1000, 100, MaxManaPoints: 100, Damage.Part(0), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static bool SilencedInFirstRound(BattleOutcome outcome) =>
        outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 1 }).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)
            .OfType<SkillEvent>().Any(cast => cast.Caster == CombatSide.Player && cast.SilenceRounds > 0);

    // 規格「The hit's own damage counts」：600／1000 的怪物挨 150 剩 450，機率 27；挨 50 剩 550 時是 42
    [Theory]
    [InlineData(150, false)]
    [InlineData(50, true)]
    public void The_hits_own_damage_counts(int damage, bool silenced)
    {
        var outcome = WogBattle.Run(Player(damage), Monster(hp: 600), [Strike(Bonused)], null, new ScriptedRandom(0.35), null);

        Assert.Equal(silenced, SilencedInFirstRound(outcome));
    }

    // 規格「A rescue settled with the hit counts」：300／1000 的怪物挨 100 剩 200（低於 25%），低血回復 400 到 600 之後才擲，機率 42
    [Fact]
    public void A_rescue_settled_with_the_hit_counts()
    {
        var rescue = new EquippedSkill(new SkillDefinition("prayer", "prayer", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new RescueEffect(HitPointsBelow: 25, PercentOfMaximumHitPoints: 40, Uses: 1)])]), 1, 1);

        var outcome = WogBattle.Run(Player(100), Monster(hp: 300), [Strike(Bonused)], null, new ScriptedRandom(0.35), null, monsterSkills: [rescue]);

        Assert.Contains(outcome.Events.OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Monster && cast.TriggerKind == SkillTriggerKind.Rescued && cast.Heal == 400);
        Assert.True(SilencedInFirstRound(outcome));
    }
}
