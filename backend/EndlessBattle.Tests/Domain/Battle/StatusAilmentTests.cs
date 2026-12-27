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
}
