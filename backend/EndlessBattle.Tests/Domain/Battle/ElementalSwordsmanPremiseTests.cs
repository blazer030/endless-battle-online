using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// tier-two-elemental-swordsman 設計「元素斬：兩面的出手加兩個效果」「元素護體與元素共鳴：隨機屬性加現有零件」「元素汲取：條件、回復與下一擊」
// 要先確認的現有行為。雙方暴擊值 0、護甲 0、魔法抵抗 0（攻擊事件的各份就是護甲前的傷害）；主角一定打中，怪物打不中（減傷的那一條除外）
public class ElementalSwordsmanPremiseTests
{
    private static BattleRatings Ratings(int hit, int evasion) => new(Hit: hit, Evasion: evasion, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Swordsman(int physical, int magic, int element = 0, int manaPoints = 200, int maxManaPoints = 200) =>
        new(100_000, 100_000, manaPoints, maxManaPoints, Damage.Fixed(physical), Damage.Fixed(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: element, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit: 100, evasion: 0), NormalAttack = NormalAttack.Both };

    private static CombatantState Monster(int element = 0, int physical = 0, int hit = 0) =>
        new(1_000_000, 1_000_000, 0, 0, Damage.Fixed(physical), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: element, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit, evasion: 0) };

    private static SkillLevel AlwaysOnLevel(params SkillEffect[] effects) => new(1, 0, 0, [], [], effects);

    private static EquippedSkill AlwaysOn(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [AlwaysOnLevel(effects)]) { Role = SkillRole.Support }, 1, 3);

    private static AttackEvent FirstAttackOf(BattleOutcome outcome, CombatSide side) =>
        outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == side && !attack.Stunned);

    // 攻擊技能同一級、rounds 0 的屬性優勢 20：兩面一筆 108%，物理 200、魔法 100，攻擊屬性 1（地）剋制怪物的 2（水）→
    // 倍率 1.2 × 1.2 = 1.44，物理 216 → 311、魔法 108 → 156
    [Fact]
    public void An_element_advantage_of_an_attack_skill_counts_on_its_own_two_sided_strike()
    {
        var level = new SkillLevel(1, 0, 5, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ElementAdvantageEffect(20, Rounds: 0)])
        {
            Strikes = [new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 108, MagicPercent = 108 }],
        };
        var slash = new EquippedSkill(new SkillDefinition("slash", "元素斬", SkillType.Active, SkillTiming.BeforeAttack, "", [level]) { Role = SkillRole.Attack }, 1, 1);

        Assert.Null(SkillPartRules.LevelPartsProblem(level, SkillRole.Attack, SkillTiming.BeforeAttack));
        var outcome = WogBattle.Run(Swordsman(200, 100, element: 1), Monster(element: 2), [slash], new ScriptedRandom(0.5));

        var attack = FirstAttackOf(outcome, CombatSide.Player);
        Assert.Equal([311, 156], attack.Parts.Select(part => part.Damage));
        Assert.Equal(1.44, attack.ElementMultiplier, precision: 6);
    }

    // 常駐、Any 的減傷 10：載入規則接受；第 1 回合起物理、魔法受到的傷害都乘 0.9，怪物物理 100 的一下扣 90
    [Fact]
    public void An_always_on_damage_reduction_of_any_kind_works_from_the_first_round()
    {
        var reduction = new DamageReductionEffect(SkillAttackKind.Any, 10, Rounds: 0);
        Assert.Null(SkillPartRules.LevelPartsProblem(AlwaysOnLevel(reduction), SkillRole.Support, SkillTiming.BeforeAttack));
        var monster = Monster(physical: 100, hit: 1000);

        var caster = new SkillCaster(Swordsman(0, 0), [AlwaysOn("guard", reduction)], monster);
        caster.ExpireAtRoundStart();
        var outcome = WogBattle.Run(Swordsman(0, 0), monster, [AlwaysOn("guard", reduction)], new ScriptedRandom(0.5));

        Assert.Equal((0.9, 0.9), (caster.Current.PhysicalTaken, caster.Current.MagicTaken));
        Assert.Equal(90, FirstAttackOf(outcome, CombatSide.Monster).Damage);
    }

    // 常駐、自己的物理傷害與魔法傷害各 +20%：載入規則接受；第 1 回合的普通攻擊（兩面）物理 100 → 120、魔法 100 → 120
    [Fact]
    public void An_always_on_percent_change_of_the_casters_own_damage_works()
    {
        SkillEffect[] effects =
        [
            new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 0),
            new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, 20, null, null, Rounds: 0),
        ];
        Assert.Null(SkillPartRules.LevelPartsProblem(AlwaysOnLevel(effects), SkillRole.Support, SkillTiming.BeforeAttack));

        var outcome = WogBattle.Run(Swordsman(100, 100), Monster(), [AlwaysOn("resonance", effects)], new ScriptedRandom(0.5));

        Assert.Equal([120, 120], FirstAttackOf(outcome, CombatSide.Player).Parts.Select(part => part.Damage));
    }

    // 只有 SP 低於 50% 一個條件、沒有消耗的輔助技能：載入規則接受；最大 SP 200、目前 99 → 發動、回復最大值的 10%，SP 變 119
    [Fact]
    public void A_support_skill_with_a_condition_and_no_cost_restores_skill_points()
    {
        var level = new SkillLevel(1, 0, 6, [new SkillCondition(SkillConditionKind.SkillPointsBelow, 50)], [],
            [new RestoreEffect(SkillResource.SkillPoints, Scaling: null, PercentOfDamage: null, Rounds: 0) { PercentOfMaximum = 10 }]);
        var drain = new EquippedSkill(new SkillDefinition("drain", "元素汲取", SkillType.Active, SkillTiming.BeforeAttack, "", [level]) { Role = SkillRole.Support }, 1, 1);

        Assert.Null(SkillPartRules.LevelPartsProblem(level, SkillRole.Support, SkillTiming.BeforeAttack));
        var outcome = WogBattle.Run(Swordsman(100, 0, manaPoints: 99), Monster(), [drain], new ScriptedRandom(0.5));

        var cast = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "drain");
        Assert.Equal((0, 119), (cast.ManaPointsCost, cast.ManaPointsAfter));
    }

    // 屬性優勢加成只在剋制時生效：主角屬性 1（地）剋 2（水）、被 6（毒）剋、和 3（火）不相干；常駐 +20%，物理 200、魔法 100
    [Theory]
    [InlineData(2, 1.44, 288, 144)]
    [InlineData(3, 1.0, 200, 100)]
    [InlineData(6, 0.8, 160, 80)]
    public void An_element_advantage_counts_only_against_an_overcome_element(int opponent, double multiplier, int physical, int magic)
    {
        var outcome = WogBattle.Run(Swordsman(200, 100, element: 1), Monster(element: opponent), [AlwaysOn("resonance", new ElementAdvantageEffect(20, Rounds: 0))], new ScriptedRandom(0.5));

        var attack = FirstAttackOf(outcome, CombatSide.Player);
        Assert.Equal(multiplier, attack.ElementMultiplier, precision: 6);
        Assert.Equal([physical, magic], attack.Parts.Select(part => part.Damage));
    }
}
