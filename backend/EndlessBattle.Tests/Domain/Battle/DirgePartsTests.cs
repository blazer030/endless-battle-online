using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 葬心用到的現有零件（design「葬心：現有的出手加沉默機率的加成」）：來源是精神的出手不吃魔法傷害加成；出手命中後的封鎖照規則擋下對手的技能。
// 雙方命中值與迴避值 1000（命中率 70%）、其他評等 0（不暴擊、異常狀態抵抗 0），護甲 0，擲骰一律 0.5：都打中
public class DirgePartsTests
{
    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private static CombatantState Hero() =>
        new(10_000, 10_000, 1000, MaxManaPoints: 1000, Damage.Fixed(100), MagicDamage: Damage.Fixed(100), PhysicalArmor: 0, MagicArmor: 0, Agility: 50, Spirit: 100, Element: 0,
            Strength: 10, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static CombatantState Monster() =>
        new(100_000, 100_000, 100, MaxManaPoints: 100, Damage.Fixed(1), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    // 機率 100、冷卻 6 的攻擊技能：一筆魔法傷害的出手，命中判定照魔法
    private static EquippedSkill Dirge(StrikeSource source, params SkillEffect[] onHit) =>
        new(new SkillDefinition("dirge", "葬心", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 6, [Always], [], []) { Strikes = [new SkillStrike(source, 300, 1, DamageType.Magic, AttackKind.Magic) { OnHit = onHit }] }])
            { Role = SkillRole.Attack }, 1, 1);

    // 自己魔法傷害 +30%、3 回合的輔助技能
    private static readonly EquippedSkill WarSong =
        new(new SkillDefinition("war-song", "戰歌", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [Always], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, 30, null, null, Rounds: 3)])]) { Role = SkillRole.Support }, 1, 2);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static int HeroDamageInFirstRound(IReadOnlyList<EquippedSkill> skills) =>
        Round(WogBattle.Run(Hero(), Monster(), skills, new ScriptedRandom(0.5)), 1).OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player).Damage;

    // 來源是精神（300% × 精神 100）的一下，魔法傷害 +30% 生效與否傷害相同；對照：來源是魔法傷害的一下會變
    [Theory]
    [InlineData(StrikeSource.Spirit, false)]
    [InlineData(StrikeSource.MagicDamage, true)]
    public void A_spirit_strike_ignores_a_magic_damage_raise(StrikeSource source, bool raised)
    {
        var plain = HeroDamageInFirstRound([Dirge(source)]);
        var sung = HeroDamageInFirstRound([Dirge(source), WarSong]);

        Assert.Equal(raised, plain != sung);
    }

    // 出手命中後封鎖（機率 100、2 回合）在第 1 回合打中：怪物回合結束時發動的技能（機率 100、冷卻 0）在涵蓋的第 1、2 回合不發動，第 3 回合發動
    [Fact]
    public void A_silence_on_hit_keeps_the_opponents_skills_from_activating_in_the_rounds_it_covers()
    {
        var watch = new EquippedSkill(new SkillDefinition("watch", "watch", SkillType.Active, SkillTiming.RoundEnd, "",
            [new SkillLevel(1, 0, 0, [Always], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalArmor, 1, null, null, Rounds: 1)])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Hero(), Monster(), [Dirge(StrikeSource.Spirit, new SilenceEffect(100, Rounds: 2))], null, new ScriptedRandom(0.5), null, monsterSkills: [watch]);

        bool Casts(int round) => Round(outcome, round).OfType<SkillEvent>().Any(cast => cast.Caster == CombatSide.Monster && cast.SkillId == "watch");
        Assert.Contains(Round(outcome, 1).OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Player && cast.SilenceRounds == 2);
        Assert.Equal([false, false, true], new[] { 1, 2, 3 }.Select(Casts));
    }
}
