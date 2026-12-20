using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 格鬥家的心眼、鐵布衫與流星拳用到的現有零件（design「心眼與鐵布衫：用現有零件」「流星拳：兩筆出手，命中值用現有的能力增減」）。
// 照 WogBattle 的順序直接驅動 SkillCaster：回合開頭倒數 → 出手前的輔助技能 → 攻擊技能
public class FighterExistingPartsTests
{
    private static CombatantState Fighter() =>
        new(1000, 1000, 100, 100, Damage.Fixed(100), Damage.Fixed(100), PhysicalArmor: 200, MagicArmor: 100, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            PhysicalCriticalDamage = 150,
            MagicCriticalDamage = 150,
            EntryRatings = new BattleRatings(Hit: 1000, Evasion: 100, PhysicalCritical: 400, MagicCritical: 100,
                PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100),
        };

    private static StatChangeEffect Own(SkillStat stat, double? percent = null, double? amount = null, int rounds = 0) =>
        new(SkillTarget.Caster, stat, percent, amount, Scaling: null, rounds);

    // 心眼：HP 低於 50% 時機率 100 發動，自己命中值 +45%、物理暴擊值 +15%、兩面暴擊傷害 +25 點，5 回合
    private static readonly EquippedSkill MindsEye = new(new SkillDefinition("minds-eye", "心眼", SkillType.Active, SkillTiming.BeforeAttack, "",
        [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.HitPointsBelow, 50), new SkillCondition(SkillConditionKind.Chance, 100)], [],
            [Own(SkillStat.HitRating, percent: 45, rounds: 5), Own(SkillStat.PhysicalCriticalRating, percent: 15, rounds: 5),
                Own(SkillStat.PhysicalCriticalDamage, amount: 25, rounds: 5), Own(SkillStat.MagicCriticalDamage, amount: 25, rounds: 5)])]) { Role = SkillRole.Support }, 1, 2);

    // 心眼在第 2 回合發動（第 1 回合 HP 還沒低於 50%）→ 第 2～6 回合命中值 1450、物理暴擊值 460、兩面暴擊傷害加成 +25 點，第 7 回合恢復
    [Fact]
    public void A_support_skill_raises_the_ratings_for_its_rounds()
    {
        var state = Fighter();
        var caster = new SkillCaster(state, [MindsEye]);
        var random = new ScriptedRandom(0.0);
        var byRound = new List<(int Hit, int PhysicalCritical, double PhysicalCriticalDamage, double MagicCriticalDamage)>();

        for (var round = 1; round <= 7; round++)
        {
            caster.ExpireAtRoundStart();
            caster.CastBeforeAttack(healthPoints: round == 1 ? 1000 : 400, manaPoints: 100, random);
            var now = caster.Current.ApplyToCaster(state);
            byRound.Add((now.Hit, now.PhysicalCritical, caster.Current.CriticalDamageFor(AttackKind.Physical), caster.Current.CriticalDamageFor(AttackKind.Magic)));
        }

        Assert.Equal((1000, 400, 0.0, 0.0), byRound[0]);
        Assert.All(byRound[1..6], ratings => Assert.Equal((1450, 460, 25.0, 25.0), ratings));
        Assert.Equal((1000, 400, 0.0, 0.0), byRound[6]);
    }

    // 鐵布衫：常駐自己物理護甲、魔法護甲各 +25%，從第一回合就生效 → 200 → 250、100 → 125
    [Fact]
    public void An_always_on_skill_raises_the_armor_from_the_first_round()
    {
        var state = Fighter();
        var ironShirt = new EquippedSkill(new SkillDefinition("iron-shirt", "鐵布衫", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [Own(SkillStat.PhysicalArmor, percent: 25), Own(SkillStat.MagicArmor, percent: 25)])]), 1, 4);
        var caster = new SkillCaster(state, [ironShirt]);

        caster.ExpireAtRoundStart();
        var now = caster.Current.ApplyToCaster(state);

        Assert.Equal((250, 125), (now.PhysicalArmor, now.MagicArmor));
    }

    // 流星拳：攻擊技能自己命中值 −30%、1 回合，只算在那一次出手；和另一招常駐的 +20% 相加成 −10% → 1000 → 900，出手結束回到 1200
    [Fact]
    public void An_attack_skill_lowers_its_own_hit_rating_for_its_action()
    {
        var state = Fighter();
        var fist = new EquippedSkill(new SkillDefinition("meteor-fist", "流星拳", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [Own(SkillStat.HitRating, percent: -30, rounds: 1)])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 5, DamageType.Physical, JudgedAs: null)] }]) { Role = SkillRole.Attack }, 1, 1);
        var focus = new EquippedSkill(new SkillDefinition("focus", "專注", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [Own(SkillStat.HitRating, percent: 20)])]), 1, 4);
        var caster = new SkillCaster(state, [fist, focus]);

        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastAttack(healthPoints: 1000, manaPoints: 100, new ScriptedRandom(0.0)));
        var during = caster.Current.ApplyToCaster(state).Hit;
        caster.EndAttack();
        var after = caster.Current.ApplyToCaster(state).Hit;

        Assert.Equal((900, 1200), (during, after));
    }
}
