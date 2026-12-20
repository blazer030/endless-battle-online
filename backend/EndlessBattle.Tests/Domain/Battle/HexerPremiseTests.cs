using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// tier-two-hexer 設計「虛弱印記：現有的對手能力增減」「厄運：現有的對手戰鬥值增減」要先確認的現有行為
public class HexerPremiseTests
{
    private static CombatantState Hexer(int spirit = 10) =>
        new(100_000, 100_000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(10), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: spirit,
            Element: 0, Strength: 100, Intelligence: 20)
        {
            EntryRatings = new BattleRatings(Hit: 1000, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0, PhysicalCriticalResistance: 100, MagicCriticalResistance: 100,
                MagicResistance: 0, StatusResistance: 0),
        };

    private static CombatantState Monster(int statusResistance = 0, int hit = 1000) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(100), MagicDamage: Damage.Fixed(100), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: 20, Intelligence: 10)
        {
            EntryRatings = new BattleRatings(Hit: hit, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0, PhysicalCriticalResistance: 100, MagicCriticalResistance: 100,
                MagicResistance: 0, StatusResistance: statusResistance),
        };

    // 輔助技能讓對手的物理、魔法傷害 −10%、命中值 −30%，持續 3 回合：第 1～3 回合是 90、90、700，第 4 回合恢復 100、100、1000
    [Fact]
    public void An_opponents_damage_and_hit_rating_are_lowered_for_the_rounds()
    {
        var mark = new EquippedSkill(new SkillDefinition("mark", "虛弱印記", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
            [
                new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -10, null, null, Rounds: 3),
                new StatChangeEffect(SkillTarget.Opponent, SkillStat.MagicDamage, -10, null, null, Rounds: 3),
                new StatChangeEffect(SkillTarget.Opponent, SkillStat.HitRating, -30, null, null, Rounds: 3),
            ])]) { Role = SkillRole.Support }, 1, 1);
        var monster = Monster();
        var caster = new SkillCaster(Hexer(), [mark], monster);

        var rounds = new List<(int, int, int)>();
        for (var round = 1; round <= 4; round++)
        {
            caster.ExpireAtRoundStart();
            caster.CastBeforeAttack(100_000, 100, new ScriptedRandom(0.0));
            var weakened = caster.Current.ApplyToOpponent(monster);
            rounds.Add((weakened.PhysicalDamage!.Maximum, weakened.MagicDamage!.Maximum, weakened.Hit));
        }

        Assert.Equal([(90, 90, 700), (90, 90, 700), (90, 90, 700), (100, 100, 1000)], rounds);
    }

    // 主角精神 1000：常駐、對手的異常狀態抵抗值 −30% 時，抵抗值 1000 的怪物和抵抗值 700、沒有這個效果的怪物打出一樣的戰鬥，
    // 和抵抗值 1000、沒有效果的不一樣。擲骰一律落在兩個抵抗率對應的機率中間，暈眩、沉默、疊層的施加一個會過、一個不會過；持續傷害的一跳量不同
    [Theory]
    [InlineData("stun")]
    [InlineData("silence")]
    [InlineData("tick")]
    [InlineData("layers")]
    public void An_always_on_change_of_the_opponents_status_resistance_rating_lowers_every_resistance(string part)
    {
        var lowered = CombatFormulas.StatusResistance(700, 1000);
        var full = CombatFormulas.StatusResistance(1000, 1000);
        var roll = (100 * (1 - lowered / 100) + 100 * (1 - full / 100)) / 2 / 100;
        var poison = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], 3);
        SkillLevel level = part switch
        {
            "stun" => new(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(100, Rounds: 1)]),
            "silence" => new(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new SilenceEffect(100, Rounds: 2)]),
            "tick" => new(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [poison]),
            _ => new(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)
                    { OnHit = [poison with { Layers = new DamageOverTimeLayers(1, 5) }] }],
            },
        };
        var skill = new EquippedSkill(new SkillDefinition("part", "part", SkillType.Active, SkillTiming.BeforeAttack, "", [level])
            { Role = part == "layers" ? SkillRole.Attack : SkillRole.Support }, 1, 1);
        var misfortune = new EquippedSkill(new SkillDefinition("misfortune", "厄運", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new StatChangeEffect(SkillTarget.Opponent, SkillStat.StatusResistanceRating, -30, null, null, Rounds: 0)])]), 1, 2);

        string Fight(int statusResistance, bool withMisfortune) => string.Join("\n",
            WogBattle.Run(Hexer(spirit: 1000), Monster(statusResistance), withMisfortune ? [skill, misfortune] : [skill], new ScriptedRandom(roll)).Events.Take(40));

        Assert.Equal(Fight(700, withMisfortune: false), Fight(1000, withMisfortune: true));
        Assert.NotEqual(Fight(1000, withMisfortune: false), Fight(1000, withMisfortune: true));
    }
}
