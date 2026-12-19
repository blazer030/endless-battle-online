using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「An effect can shorten the skill's cooldown」。
// 數值讓骰子不影響結果：主角的魔法暴擊值 100 對上怪物的魔法暴擊抵抗 0 時一定暴擊、暴擊值 0 時一定不暴擊；怪物魔法抵抗 0；
// 怪物命中值 0（命中率 10%），亂數一律 0.5，所以怪物的物理攻擊都落空
public class ShortenCooldownTests
{
    private static BattleRatings PlayerRatings(bool critical) => new(Hit: 100, Evasion: 100, PhysicalCritical: 0, MagicCritical: critical ? 100 : 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100);

    private static readonly BattleRatings MonsterRatings = new(Hit: 0, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 0, MagicCriticalResistance: 0, MagicResistance: 0, StatusResistance: 0);

    // 普通攻擊是 100 的魔法
    private static CombatantState Player(bool critical) =>
        new(1000, 1000, 100, 100, PhysicalDamage: null, MagicDamage: Damage.Fixed(100), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = PlayerRatings(critical),
        };

    private static CombatantState Monster() =>
        new(1_000_000, 1_000_000, 0, 0, Damage.Fixed(100), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = MonsterRatings,
        };

    // 機率 100 的攻擊技能：一筆 400% 魔法，帶一個等出手打完的效果；delay 是出手延後的回合數
    private static EquippedSkill Meteor(int cooldown, SkillEffect waiting, int? delay = null) =>
        new(new SkillDefinition("meteor", "隕星", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [waiting])
                { Strikes = [new SkillStrike(StrikeSource.MagicDamage, 400, 1, DamageType.Magic, JudgedAs: null)], StrikeDelayRounds = delay }])
            { Role = SkillRole.Attack }, 1, 1);

    private static ShortenCooldownEffect Shorten(double percent) => new(percent) { When = SkillEffectWhen.AnyStrikeCritical };

    // 常駐：普通攻擊打中時攻擊技能的冷卻減 1
    private static EquippedSkill Swordplay() =>
        new(new SkillDefinition("swordplay", "劍意", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ReduceCooldownEffect(SkillRole.Attack, 1) { Trigger = SkillEffectTrigger.NormalAttackHit }])]), 1, 2);

    // 這一招發動的回合（觸發的技能事件不算）
    private static List<int> ActivationRounds(BattleOutcome outcome)
    {
        List<int> rounds = [];
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent start)
            {
                round = start.Round;
            }
            else if (battleEvent is SkillEvent { SkillId: "meteor", Triggered: false })
            {
                rounds.Add(round);
            }
        }

        return rounds;
    }

    private static int NextActivation(EquippedSkill meteor, bool critical, params EquippedSkill[] others)
    {
        var outcome = WogBattle.Run(Player(critical), Monster(), [meteor, .. others], new ScriptedRandom(0.5));
        var rounds = ActivationRounds(outcome);
        Assert.Equal(1, rounds[0]);
        return rounds[1];
    }

    // 規格「A critical hit shortens the cooldown」的前兩列：冷卻 4、50%
    [Theory]
    [InlineData(true, 4)]
    [InlineData(false, 6)]
    public void Critical_hit_shortens_the_cooldown(bool critical, int next) =>
        Assert.Equal(next, NextActivation(Meteor(4, Shorten(50)), critical));

    // 同一例表的冷卻 5：縮短後 2.5 四捨五入成 3
    [Fact]
    public void The_shortened_cooldown_is_rounded_half_away_from_zero() =>
        Assert.Equal(5, NextActivation(Meteor(5, Shorten(50)), critical: true));

    // 同一例表延遲 2 回合的三列：第 3 回合落下後才判斷
    [Theory]
    [InlineData(10, 50, true, 7)]
    [InlineData(10, 50, false, 12)]
    [InlineData(6, 75, true, 4)]
    public void A_delayed_level_is_shortened_after_the_landing(int cooldown, double percent, bool critical, int next) =>
        Assert.Equal(next, NextActivation(Meteor(cooldown, Shorten(percent), delay: 2), critical));

    // 規格「Other cooldown reductions are kept」：第 2 回合起每回合普通攻擊打中、冷卻減 1
    [Theory]
    [InlineData(true, 5)]
    [InlineData(false, 7)]
    public void Other_cooldown_reductions_are_kept(bool critical, int next) =>
        Assert.Equal(next, NextActivation(Meteor(10, Shorten(50), delay: 2), critical, Swordplay()));

    // 規格「A reset decided at the landing」：冷卻 4、延遲 2、暴擊時不進入冷卻；落下的那一回合還算持續中
    [Theory]
    [InlineData(true, 4)]
    [InlineData(false, 6)]
    public void A_reset_is_decided_at_the_landing(bool critical, int next) =>
        Assert.Equal(next, NextActivation(Meteor(4, new ResetCooldownEffect { When = SkillEffectWhen.AnyStrikeCritical }, delay: 2), critical));

    // 規格 skill-effects「The mage parts work for both sides」的「A monster's delayed strikes」：怪物第 1 回合發動延後 2 回合、任一下暴擊後冷卻縮短 50% 的招式（冷卻 10）。
    // 第 3 回合開頭先記怪物的 Delayed 技能事件、接著是打在主角身上的那一下；暴擊時冷卻縮成 5、第 7 回合再發動，沒暴擊時第 12 回合。
    // 主角的戰鬥值全 0（魔法暴擊抵抗 0、魔法抵抗 0），怪物的魔法暴擊值 100 時一定暴擊、0 時一定不暴擊
    [Theory]
    [InlineData(true, 7)]
    [InlineData(false, 12)]
    public void A_monsters_delayed_strikes_shorten_its_cooldown_on_a_critical_hit(bool critical, int nextActivation)
    {
        var target = new CombatantState(1_000_000, 1_000_000, 100, 100, Damage.Fixed(1), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = MonsterRatings,
        };
        var caster = Monster() with { MagicDamage = Damage.Fixed(100), EntryRatings = MonsterRatings with { MagicCritical = critical ? 100 : 0 } };

        var outcome = WogBattle.Run(target, caster, [], null, new ScriptedRandom(0.5), null, monsterSkills: [Meteor(10, Shorten(50), delay: 2)]);

        var third = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 3 }).ToList();
        var landing = third.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "meteor", TriggerKind: SkillTriggerKind.Delayed });
        Assert.Equal(CombatSide.Monster, ((SkillEvent)third[landing]).Caster);
        var hit = Assert.IsType<AttackEvent>(third[landing + 1]);
        Assert.Equal((CombatSide.Monster, CombatSide.Player, critical), (hit.Attacker, hit.Target, hit.Parts.Single().Critical));
        Assert.Equal([1, nextActivation], ActivationRounds(outcome).Take(2));
    }
}
