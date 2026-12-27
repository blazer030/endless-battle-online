using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Effects limited to the opening rounds」
public class OpeningRoundsTests
{
    private static CombatantState Combatant(int hit = 1000, int evasion = 400) =>
        new(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20)
        {
            EntryRatings = BattleRatings.Zero with { Hit = hit, Evasion = evasion },
        };

    private static EquippedSkill AlwaysOn(params SkillEffect[] effects) =>
        new(new SkillDefinition("surprise", "奇襲", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    // 第 round 回合開頭之後（ExpireAtRoundStart 呼叫 round 次）的修正
    private static BattleModifiers ModifiersAt(SkillCaster caster, int round)
    {
        for (var passed = 0; passed < round; passed++)
        {
            caster.ExpireAtRoundStart();
        }

        return caster.Current;
    }

    // 規格「A change on the opponent ends after the opening rounds」：對手命中 −15%、開場 3 回合 → 850、850、850、1000
    [Fact]
    public void A_change_on_the_opponent_ends_after_the_opening_rounds()
    {
        var opponent = Combatant(hit: 1000);
        var caster = new SkillCaster(Combatant(),
            [AlwaysOn(new StatChangeEffect(SkillTarget.Opponent, SkillStat.HitRating, -15, null, null, Rounds: 0) { OpeningRounds = 3 })]);

        var hits = new List<int>();
        for (var round = 1; round <= 4; round++)
        {
            hits.Add(ModifiersAt(caster, 1).ApplyToOpponent(opponent).Hit);
        }

        Assert.Equal([850, 850, 850, 1000], hits);
    }

    private static CombatantState Monster(int statusResistance = 0) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(10), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10)
        {
            EntryRatings = new BattleRatings(20, 20, 20, 10, 20, 10, 10, StatusResistance: statusResistance),
        };

    private static List<AttackEvent> AttacksBy(BattleOutcome outcome, CombatSide attacker) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker)];

    // 規格「A change on the caster ends after the opening rounds」：自己物理傷害 +20%、開場 2 回合，普通攻擊不暴擊打中
    //（擲 0.5：怪物先攻、雙方都打中、不暴擊）→ 護甲 0 的怪物受到 120、120、100
    [Fact]
    public void A_change_on_the_caster_ends_after_the_opening_rounds()
    {
        var outcome = WogBattle.Run(Combatant(), Monster(),
            [AlwaysOn(new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 0) { OpeningRounds = 2 })], new ScriptedRandom(0.5));

        Assert.Equal([120, 120, 100], AttacksBy(outcome, CombatSide.Player).Take(3).Select(attack => attack.Damage));
    }

    // 規格「An opening stun is rolled against the resistance」抵抗率 0% 那一列：一律擲 0 → 第 1 回合怪物被暈眩；
    // 第 2 回合暈眩已失效，擲 0 也照常出手（還在的話一定會被暈眩）
    [Fact]
    public void An_opening_stun_without_resistance_stops_the_first_round_only()
    {
        var outcome = WogBattle.Run(Combatant(), Monster(statusResistance: 0),
            [AlwaysOn(new StunEffect(100, Rounds: 0) { OpeningRounds = 1 })], new ScriptedRandom(0.0));

        Assert.Equal([true, false], AttacksBy(outcome, CombatSide.Monster).Take(2).Select(attack => attack.Stunned));
    }

    // 同一情境抵抗率 40% 那一列：怪物異常狀態抵抗 20 對玩家精神 10 → 20÷30×60 = 40% → 擲 60%。
    // 暈眩在開戰時擲，是整場第一顆：0.59 → 暈眩、0.61 → 照常出手；接著先攻 0.99 怪物先，之後一律擲 0，第 2 回合照常出手
    [Theory]
    [InlineData(0.59, true)]
    [InlineData(0.61, false)]
    public void An_opening_stun_is_rolled_against_the_resistance(double roll, bool stunned)
    {
        var outcome = WogBattle.Run(Combatant(), Monster(statusResistance: 20),
            [AlwaysOn(new StunEffect(100, Rounds: 0) { OpeningRounds = 1 })], new ScriptedRandom(0.0, roll, 0.99));

        Assert.Equal([stunned, false], AttacksBy(outcome, CombatSide.Monster).Take(2).Select(attack => attack.Stunned));
    }
}
