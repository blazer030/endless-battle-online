using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Lowering the opponent's critical damage」與盾擊、凜然用到的現有零件（design「盾擊：用現有零件」「凜然：用現有零件」）。
// ScriptedRandom(0)：物理命中、暴擊都擲中；暴擊不擲傷害
public class OpponentCriticalDamageTests
{
    private static CombatantState Side(DamageRange? physical = null, DamageRange? magic = null) =>
        new(1000, 1000, 0, 0, physical, magic, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 常駐的技能，效果全部作用在對手身上
    private static EquippedSkill AlwaysOn(params SkillEffect[] effects) =>
        new(new SkillDefinition("daunt", "凜然", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    private static StatChangeEffect OpponentPoints(SkillStat stat, double amount) => new(SkillTarget.Opponent, stat, Percent: null, amount, Scaling: null, Rounds: 0);

    // 規格「A critical hit is weaker」：物理暴擊傷害 150 的攻擊方，守方常駐對手物理暴擊傷害 −15 → 上限 200 的一份暴擊時護甲前 270
    [Fact]
    public void A_critical_hit_is_weaker()
    {
        var attacker = Side(physical: Damage.Fixed(200)) with { PhysicalCriticalDamage = 150 };
        var defender = Side();
        var defenderSkills = new SkillCaster(defender, [AlwaysOn(OpponentPoints(SkillStat.PhysicalCriticalDamage, -15))], attacker).Current;

        var result = RoundResolver.Strike(attacker, defender, [AttackKind.Physical], new ScriptedRandom(0), defenderModifiers: defenderSkills);

        Assert.True(result.Parts[0].Critical);
        Assert.Equal(270, result.BeforeArmor[0]);
    }

    // 規格「Not below a plain maximum」：魔法暴擊傷害 110 再減 15 → 以 100 算，上限 200 的一份暴擊時護甲前 200
    [Fact]
    public void Not_below_a_plain_maximum()
    {
        var attacker = Side(magic: Damage.Fixed(200)) with { MagicCriticalDamage = 110 };
        var defender = Side();
        var defenderSkills = new SkillCaster(defender, [AlwaysOn(OpponentPoints(SkillStat.MagicCriticalDamage, -15))], attacker).Current;

        var result = RoundResolver.Strike(attacker, defender, [AttackKind.Magic], new ScriptedRandom(0), defenderModifiers: defenderSkills);

        Assert.True(result.Parts[0].Critical);
        Assert.Equal(200, result.BeforeArmor[0]);
    }

    // 規格「Lowering the opponent's critical damage」：怪物的技能同樣成立——角色先攻、暴擊，物理 100 的一下以 135% 算（護甲 0）
    [Fact]
    public void A_monsters_skill_lowers_the_characters_critical_damage()
    {
        var player = Side(physical: Damage.Fixed(100));
        var monster = Side() with { HealthPoints = 100_000, MaxHealthPoints = 100_000 };

        var outcome = WogBattle.Run(player, monster, [], null, new ScriptedRandom(0), null, monsterSkills: [AlwaysOn(OpponentPoints(SkillStat.PhysicalCriticalDamage, -15))]);

        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        Assert.True(hit.Parts[0].Critical);
        Assert.Equal(135, hit.Damage);
    }

    // design「盾擊：用現有零件」：攻擊技能的出手吃同一級照物理護甲算的追加傷害——物理傷害 100～100、物理護甲 200、倍率 0.5 → 護甲前 200
    [Fact]
    public void An_attack_skill_strike_takes_the_armor_scaled_bonus_of_its_level()
    {
        var bash = new EquippedSkill(new SkillDefinition("bash", "盾擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 5, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.PhysicalArmor, 0.5)], Rounds: 0)])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)],
            }]) { Role = SkillRole.Attack }, 1, 1);
        var knight = Side(physical: Damage.Fixed(100)) with { PhysicalArmor = 200 };

        // 擲 0.5：怪物先攻（沒有攻擊力，打 1 點）、角色打中不暴擊；怪物護甲 0，護甲前就是造成的傷害
        var outcome = WogBattle.Run(knight, Side() with { HealthPoints = 100_000, MaxHealthPoints = 100_000 }, [bash], new ScriptedRandom(0.5));

        Assert.Equal(200, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
    }

    // design「凜然：用現有零件」：常駐、對手、百分比的命中值與兩種暴擊值，戰鬥一開始就生效（−20%：1000→800、500→400、300→240）
    [Fact]
    public void Always_on_rating_percents_on_the_opponent_apply_from_the_start()
    {
        var monster = Side() with { EntryRatings = new BattleRatings(1000, 0, 500, 300, 0, 0, 0, 0) };
        StatChangeEffect Lower(SkillStat stat) => new(SkillTarget.Opponent, stat, Percent: -20, Amount: null, Scaling: null, Rounds: 0);

        var current = new SkillCaster(Side(), [AlwaysOn(Lower(SkillStat.HitRating), Lower(SkillStat.PhysicalCriticalRating), Lower(SkillStat.MagicCriticalRating))], monster).Current;

        var lowered = current.ApplyToOpponent(monster);
        Assert.Equal((800, 400, 240), (lowered.Hit, lowered.PhysicalCritical, lowered.MagicCritical));
    }
}
