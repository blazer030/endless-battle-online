using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Stun, silence and damage over time are applied once」。
// 雙方戰鬥值 10（命中 70、暴擊 20）、精神 10；怪物的異常狀態抵抗 0 → 抵抗率 0，10 → 抵抗率 30%。
// 擲骰順序：先攻 → 攻擊技能發動 → 命中、暴擊、傷害 → 打中後的效果
public class StatusAilmentTests
{
    private static CombatantState Fighter(int agility = 10, int statusResistance = 0, int hp = 100_000) =>
        new(hp, hp, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, PhysicalArmor: 0, MagicArmor: 0, agility, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
        {
            EntryRatings = new BattleRatings(10, 10, 10, 10, 10, 10, 10, statusResistance),
        };

    private static EquippedSkill Skill(string id, SkillRole role, int cooldown, SkillEffect[] effects, SkillEffect[]? onHit = null, int slot = 1) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)
                { Strikes = onHit is null ? [] : [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = onHit }] }]) { Role = role }, 1, slot);

    // 整場只發動一次、打中一下帶 onHit 的攻擊技能
    private static EquippedSkill Bash(params SkillEffect[] onHit) => Skill("bash", SkillRole.Attack, 100, [], onHit);

    private static EquippedSkill Support(string id, int slot, params SkillEffect[] effects) => Skill(id, SkillRole.Support, 100, effects, slot: slot);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 前 rounds 回合裡 side 每回合的出手是不是被暈掉
    private static IEnumerable<bool> StunnedIn(BattleOutcome outcome, CombatSide side, int rounds) =>
        Enumerable.Range(1, rounds).Select(round => Round(outcome, round).OfType<AttackEvent>().Any(attack => attack.Attacker == side && attack.Stunned));

    // 情境「A stun is rolled when it is applied, not at each action」：主角先攻（擲 0），打中後以 50 × 70% = 35 擲暈眩。
    // 過了之後一律擲 0.99（每次出手都擲的話第 2 回合暈不住）；沒過之後一律擲 0（每次出手都擲的話一定會暈）
    [Theory]
    [InlineData(0.34, 0.99, true)]
    [InlineData(0.36, 0.0, false)]
    public void A_stun_is_rolled_when_it_is_applied_not_at_each_action(double roll, double afterwards, bool stunned)
    {
        var outcome = WogBattle.Run(Fighter(), Fighter(statusResistance: 10), [Bash(new StunEffect(50, Rounds: 2))],
            new ScriptedRandom(afterwards, 0.0, 0.0, 0.5, 0.5, 0.5, roll));

        Assert.Equal([stunned, stunned, false], StunnedIn(outcome, CombatSide.Monster, 3));
    }

    // 情境「A stun that comes after the action counts from the next round」：怪物敏捷高、先出手，主角同一回合打中後才上 1 回合的暈眩 → 暈的是第 2 回合
    [Fact]
    public void A_stun_that_comes_after_the_action_counts_from_the_next_round()
    {
        var outcome = WogBattle.Run(Fighter(), Fighter(agility: 1000), [Bash(new StunEffect(100, Rounds: 1))], new ScriptedRandom(0.5));

        Assert.Equal([false, true, false], StunnedIn(outcome, CombatSide.Monster, 3));
    }

    // 情境「Stuns do not stack」：輔助階段上 2 回合，怪物出手前又被打上 1 回合 → 暈第 1、2 回合，第 3 回合照常。先攻擲 0.3 主角先
    [Fact]
    public void Stuns_do_not_stack()
    {
        var outcome = WogBattle.Run(Fighter(), Fighter(), [Bash(new StunEffect(100, Rounds: 1)), Support("roar", 2, new StunEffect(100, Rounds: 2))], new ScriptedRandom(0.3));

        Assert.Equal([true, true, false], StunnedIn(outcome, CombatSide.Monster, 3));
    }

    // 規格 skill-effects「An extension also lengthens the stun its effect has applied」：第 1 回合上 2 回合的暈眩、延長 1 回合、上限 1。
    // 攻擊技能一下都沒打中時照原回合結束；第 1 回合打中，或延後一回合、第 2 回合才打中，都多暈一回合
    [Theory]
    [InlineData(false, null, new[] { true, true, false, false })]
    [InlineData(true, null, new[] { true, true, true, false })]
    [InlineData(true, 1, new[] { true, true, true, false })]
    public void A_stun_is_extended_by_an_attack_skill_hit(bool attacks, int? strikeDelay, bool[] stunned)
    {
        var bash = Bash();
        var attack = bash with { Skill = bash.Skill with { Levels = [bash.Skill.LevelAt(1) with { StrikeDelayRounds = strikeDelay }] } };

        var outcome = WogBattle.Run(Fighter(), Fighter(), [.. attacks ? [attack] : Array.Empty<EquippedSkill>(), Support("roar", 2, LongStun)], new ScriptedRandom(0.3));

        Assert.Equal(stunned, StunnedIn(outcome, CombatSide.Monster, 4));
    }

    private static readonly StunEffect LongStun = new(100, Rounds: 2) { Extension = new EffectExtension(EffectExtensionTrigger.AttackSkillHit, Rounds: 1, Maximum: 1) };

    // 同一條的最小重現：施放者回報哪個效果多了幾回合，被暈的那一方照著延長；超過上限不再加
    [Fact]
    public void The_caster_reports_the_rounds_added_to_its_stun()
    {
        var (caster, opponent, skill) = StunnedOpponent(opponentResistance: 0);
        caster.ExpireAtRoundStart();
        opponent.ExpireAtRoundStart();

        var extended = Assert.Single(caster.AttackSkillHitLanded());
        opponent.ExtendAilment(CombatSide.Player, extended);

        Assert.Equal(new ExtendedAilment(skill, Order: 0, Rounds: 1, On: CombatSide.Monster), extended);
        Assert.Empty(caster.AttackSkillHitLanded());
        opponent.ExpireAtRoundStart();
        Assert.True(opponent.IsStunned);
        opponent.ExpireAtRoundStart();
        Assert.False(opponent.IsStunned);
    }

    // 同一條：沒擲中的暈眩沒有東西可以延長；已經結束的不會再暈
    [Fact]
    public void A_stun_that_was_not_applied_or_has_ended_is_not_extended()
    {
        Assert.Empty(StunnedOpponent(opponentResistance: 100).Caster.AttackSkillHitLanded());

        var (caster, opponent, _) = StunnedOpponent(opponentResistance: 0);
        opponent.ExpireAtRoundStart();
        opponent.ExpireAtRoundStart();
        opponent.ExtendAilment(CombatSide.Player, Assert.Single(caster.AttackSkillHitLanded()));

        Assert.False(opponent.IsStunned);
    }

    // 規格「An extension also lengthens the silence its effect has applied」：同暈眩的三種情況，怪物每回合都想發動的技能在沉默期間發動不了
    [Theory]
    [InlineData(false, null, new[] { false, false, true, true })]
    [InlineData(true, null, new[] { false, false, false, true })]
    [InlineData(true, 1, new[] { false, false, false, true })]
    public void A_silence_is_extended_by_an_attack_skill_hit(bool attacks, int? strikeDelay, bool[] cast)
    {
        var bash = Bash();
        var attack = bash with { Skill = bash.Skill with { Levels = [bash.Skill.LevelAt(1) with { StrikeDelayRounds = strikeDelay }] } };
        var howl = Skill("howl", SkillRole.Support, 0, [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 1)]);

        var outcome = WogBattle.Run(Fighter(), Fighter(), [.. attacks ? [attack] : Array.Empty<EquippedSkill>(), Support("hush", 2, LongSilence)], null, new ScriptedRandom(0.3), null,
            monsterSkills: [howl]);

        Assert.Equal(cast, Enumerable.Range(1, 4).Select(round => Round(outcome, round).OfType<SkillEvent>().Any(skill => skill.SkillId == "howl")));
    }

    private static readonly SilenceEffect LongSilence = new(100, Rounds: 2) { Extension = new EffectExtension(EffectExtensionTrigger.AttackSkillHit, Rounds: 1, Maximum: 1) };

    // 同一條的最小重現：第 1 回合上的 2 回合沉默延長後到第 3 回合；沒延長的第 3 回合就能發動，已經結束的不再沉默
    [Theory]
    [InlineData(1, 3, false)]
    [InlineData(1, 4, true)]
    [InlineData(3, 3, true)]
    public void The_silenced_side_adds_the_rounds_to_its_silence(int extendedIn, int castIn, bool casts)
    {
        var hush = Support("hush", 1, LongSilence);
        var opponent = new SkillCaster(Fighter(), [Support("howl", 1, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 1))], Fighter());
        for (var round = 1; round <= castIn; round++)
        {
            opponent.ExpireAtRoundStart();
            if (round == 1)
            {
                opponent.Silence(CombatSide.Player, hush, new AppliedAilment(Rounds: 2, Order: 0));
            }

            if (round == extendedIn)
            {
                opponent.ExtendAilment(CombatSide.Player, new ExtendedAilment(hush, Order: 0, Rounds: 1, On: CombatSide.Monster));
            }
        }

        Assert.Equal(casts, opponent.CastBeforeAttack(100, 100, new ScriptedRandom(0.5)).Count > 0);
    }

    // 第 1 回合主角對怪物上了 LongStun
    private static (SkillCaster Caster, SkillCaster Opponent, EquippedSkill Skill) StunnedOpponent(double opponentResistance)
    {
        var skill = Support("roar", 1, LongStun);
        var caster = new SkillCaster(Fighter(), [skill], Fighter()) { Target = CombatSide.Monster };
        var opponent = new SkillCaster(Fighter(), [], Fighter());
        caster.ExpireAtRoundStart();
        opponent.ExpireAtRoundStart();
        foreach (var stun in caster.CastBeforeAttack(100, 100, new ScriptedRandom(0.5), 100, opponentResistance: opponentResistance).SelectMany(cast => cast.Stuns))
        {
            opponent.Stun(CombatSide.Player, skill, stun);
        }

        return (caster, opponent, skill);
    }

    private static readonly SkillEffect Poison = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], 3);

    // 情境「Damage over time is all or nothing」的例表：每次 100、3 回合、不疊層。抵抗率 0 時擲 0.99 也過；抵抗率 30% 時擲 70 以下過、跳全額，
    // 沒過就一跳都沒有。發動時生效的與命中後的一樣，沒過的命中後效果連觸發的事件都沒有
    [Theory]
    [InlineData(0, 0.99, true)]
    [InlineData(10, 0.69, true)]
    [InlineData(10, 0.71, false)]
    public void Damage_over_time_is_all_or_nothing(int statusResistance, double roll, bool applied)
    {
        var cast = WogBattle.Run(Fighter(), Fighter(statusResistance: statusResistance), [Support("curse", 1, Poison)], new ScriptedRandom(0.5, 0.0, roll));
        var onHit = WogBattle.Run(Fighter(), Fighter(statusResistance: statusResistance), [Bash(Poison)], new ScriptedRandom(0.5, 0.0, 0.0, 0.5, 0.5, 0.5, roll));

        int[] ticks = applied ? [100, 100, 100] : [];
        foreach (var outcome in new[] { cast, onHit })
        {
            Assert.Equal(ticks, outcome.Events.OfType<SkillEvent>().Where(skill => skill.Lasting).Select(skill => skill.Damage));
        }

        Assert.Equal(applied, onHit.Events.Any(battleEvent => battleEvent is SkillEvent { Triggered: true, Lasting: false }));
    }
}
