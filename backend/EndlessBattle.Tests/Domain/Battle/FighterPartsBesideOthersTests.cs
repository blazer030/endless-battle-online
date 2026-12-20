using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The fighter parts beside the priest, bard and mage parts」與「The fighter parts work for both sides」。
// 雙方暴擊值 0；技能在回合開頭、出手之前試
public class FighterPartsBesideOthersTests
{
    private static BattleRatings Ratings(int hit, int evasion) => new(Hit: hit, Evasion: evasion, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Fighter(int physical, int hp = 100_000, int maxHp = 100_000, int hit = 100, int evasion = 0) =>
        new(hp, maxHp, 100, 100, Damage.Fixed(physical), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit, evasion) };

    private static StatChangeEffect Stacked(bool resetOnMiss = false) =>
        new(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 5, Amount: null, Scaling: null, Rounds: 0)
            { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 10) { ResetOnMiss = resetOnMiss } };

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static readonly EquippedSkill Initiative = AlwaysOn("initiative", 8, new ActsFirstEffect());

    private static SkillCondition[] ChanceAlways => [new SkillCondition(SkillConditionKind.Chance, 100)];

    private static List<int> HitsOf(BattleOutcome outcome, CombatSide side) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == side && !attack.Stunned).Select(attack => attack.Damage)];

    // 規格「A monster builds up layers」：怪物物理 100、常駐累加 +5%、落空歸零；前兩下命中、第三下落空 → 第二下 105、落空後那一下 100。
    // 主角 1000 HP、迴避 0（怪物的物理一定中）；第 2 回合打完 HP 低於 85% 時，第 3 回合開頭把自己的迴避值加 1000 一回合 → 怪物第 3 回合落空
    [Fact]
    public void A_monster_builds_up_layers()
    {
        var dodge = new EquippedSkill(new SkillDefinition("dodge", "dodge", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.HitPointsBelow, 85), .. ChanceAlways], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.EvasionRating, Percent: null, Amount: 1000, Scaling: null, Rounds: 1)])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Fighter(0, hp: 1000, maxHp: 1000), Fighter(100), [Initiative, dodge], null, new ScriptedRandom(0.5), null,
            monsterSkills: [AlwaysOn("monster-momentum", 1, Stacked(resetOnMiss: true))]);

        Assert.Equal([100, 105, 0, 100], HitsOf(outcome, CombatSide.Monster).Take(4));
    }

    // 規格「A stacked stat change is not a buff」：常駐的回復（whileBuffed）加上常駐累加、疊到 4 層以上，沒有別的增益 → 每回合都不回復；
    // 同一個回復不等增益時照樣回復。主角 500／1000 HP，怪物打不中
    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    public void A_stacked_stat_change_is_not_a_buff(bool whileBuffed, bool restores)
    {
        var restore = AlwaysOn("mend", 2, new RestoreOverTimeEffect(SkillResource.HitPoints, null, Rounds: 0) { PercentOfMaximum = 10, WhileBuffed = whileBuffed });

        var outcome = WogBattle.Run(Fighter(100, hp: 500, maxHp: 1000, evasion: 1000), Fighter(0, hit: 0), [Initiative, restore, AlwaysOn("momentum", 9, Stacked())], new ScriptedRandom(0.5));

        Assert.Equal(120, HitsOf(outcome, CombatSide.Player)[4]);
        Assert.Equal(restores, outcome.Events.OfType<SkillEvent>().Any(skill => skill is { Caster: CombatSide.Player, SkillId: "mend" }));
    }

    // 規格「Amplifying leaves the layers alone」：常駐的增益放大 10%、一招有條件的輔助（自己物理傷害 +10%，整場）發動中、累加到 2 層 →
    // 輔助放大成 +11%（N 只算那一招，常駐的累加不算）、累加照樣是每層 +5%。不同技能的增減相乘（現有規則）：100 × 1.11 ×（1 + 0.05 × 層數）→
    // 111、117（116.55）、122（121.1）；累加被放大或常駐技能算進 N 時第 3 回合都會是 123
    [Fact]
    public void Amplifying_leaves_the_layers_alone()
    {
        var rally = new EquippedSkill(new SkillDefinition("rally", "rally", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 40)])])
            { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Fighter(100), Fighter(0, hit: 0), [Initiative, rally, AlwaysOn("ensemble", 2, new BuffAmplifyEffect(10)), AlwaysOn("momentum", 9, Stacked())],
            new ScriptedRandom(0.5));

        Assert.Equal([111, 117, 122], HitsOf(outcome, CombatSide.Player).Take(3));
    }

    // 規格「A cleanse leaves the skill's own lowering」：攻擊技能自己命中值 −30%（1 回合），第一筆必定命中、觸發命中後的淨化（解 2 個）；
    // 第二筆照降過的命中值判定：命中值 70 對迴避 100 的命中率約 61%，亂數 0.65 落空。沒有降的時候命中率 70%，同一個亂數命中
    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    public void A_cleanse_leaves_the_skills_own_lowering(bool lowered, bool secondLands)
    {
        SkillEffect[] lowering = lowered ? [new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRating, Percent: -30, Amount: null, Scaling: null, Rounds: 1)] : [];
        var sure = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysHit, null, null, null)] };
        var fist = new EquippedSkill(new SkillDefinition("fist", "fist", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], lowering) { Strikes = [sure, new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)] }])
            { Role = SkillRole.Attack }, 1, 1);
        var clear = new EquippedSkill(new SkillDefinition("clear", "clear", SkillType.Active, SkillTiming.AfterHit, "", [new SkillLevel(1, 0, 40, ChanceAlways, [], [new CleanseEffect(2)])])
            { Role = SkillRole.Support }, 1, 2);

        var outcome = WogBattle.Run(Fighter(100), Fighter(0, hit: 0, evasion: 100), [Initiative, fist, clear], new ScriptedRandom(0.65));

        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { SkillId: "clear" });
        var strikes = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).Take(2).ToList();
        Assert.Contains(strikes[0].Parts, part => part.Hit);
        Assert.Equal(secondLands, strikes[1].Parts.Any(part => part.Hit));
    }
}
