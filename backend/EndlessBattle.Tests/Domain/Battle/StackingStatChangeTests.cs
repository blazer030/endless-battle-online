using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Stacking a stat change on attack hits」。
// 數值讓骰子不影響結果：主角暴擊值 0（不暴擊），怪物迴避 0（主角的物理一定中）、命中值 0（命中率 10%）；亂數一律 0.5，所以怪物的物理都落空
public class StackingStatChangeTests
{
    private const double Fallback = 0.5;

    private static readonly BattleRatings PlayerRatings = new(Hit: 100, Evasion: 100, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100);

    private static readonly BattleRatings MonsterRatings = new(Hit: 0, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    // 普通攻擊是 100 的物理
    private static CombatantState Player(int hp = 1000) =>
        new(hp, hp, 100, 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = PlayerRatings,
        };

    private static CombatantState Monster(int hp = 100_000, int physical = 0) =>
        new(hp, hp, 0, 0, Damage.Fixed(physical), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = MonsterRatings,
        };

    private static StatChangeEffect Stacked(double percent = 5, int maximum = 10, SkillStat stat = SkillStat.PhysicalDamage) =>
        new(SkillTarget.Caster, stat, Percent: percent, Amount: null, Scaling: null, Rounds: 0) { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, maximum) };

    // 常駐的累加能力增減（氣貫）；裝在被動欄
    private static EquippedSkill Momentum(params StatChangeEffect[] effects) =>
        new(new SkillDefinition("momentum", "氣貫", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects.Length == 0 ? [Stacked()] : effects)]), 1, 9);

    private static SkillStrike Physical(double percent, int hits) => new(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null);

    // 機率 100、冷卻 10 的攻擊技能
    private static EquippedSkill StrikesSkill(IReadOnlyList<SkillStrike> strikes, int? delay = null, string id = "strike", int slot = 1) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = strikes, StrikeDelayRounds = delay }])
            { Role = SkillRole.Attack }, 1, slot);

    // 機率 100 的輔助技能
    private static EquippedSkill Support(string id, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]) { Role = SkillRole.Support }, 1, 2);

    private static List<AttackEvent> PlayerAttacks(BattleOutcome outcome) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player)];

    // 主角每一回合第一下攻擊的傷害（第 1 回合起）
    private static List<int> FirstPlayerDamageByRound(BattleOutcome outcome, int rounds)
    {
        var round = 0;
        var damages = new List<int>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is AttackEvent { Attacker: CombatSide.Player } attack && damages.Count < round)
            {
                damages.Add(attack.Damage);
            }
        }

        return [.. damages.Take(rounds)];
    }

    // 規格「Layers raise the value」的例表：一筆 13 下 100% 的出手，第 n 下之前打中 n 下 → 那一下的物理傷害（加層的那一下自己不吃新的一層）
    [Theory]
    [InlineData(0, 100)]
    [InlineData(1, 105)]
    [InlineData(10, 150)]
    [InlineData(12, 150)]
    public void StackingStatChange_RaisesDamagePerLandedHit(int landedBefore, int damage)
    {
        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(100, 13)]), Momentum()], new ScriptedRandom(Fallback));

        Assert.Equal(damage, PlayerAttacks(outcome)[landedBefore].Damage);
    }

    // 行動的一下（普通攻擊）也加層：每回合一下 → 100、105、110
    [Fact]
    public void Normal_attacks_add_layers()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Momentum()], new ScriptedRandom(Fallback));

        Assert.Equal([100, 105, 110], FirstPlayerDamageByRound(outcome, 3));
    }

    // 普通攻擊命中後 100% 的追加出手
    private static EquippedSkill Echo() =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 100, 1, DamageType: null, JudgedAs: null)] }])
            { Role = SkillRole.Support }, 1, 3);

    // 追加出手的一下也加層：普通攻擊 100 → 追擊 105 → 下一回合普通攻擊 110、追擊 115
    [Fact]
    public void Follow_up_hits_add_layers()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Momentum(), Echo()], new ScriptedRandom(Fallback));

        Assert.Equal([100, 105, 110, 115], PlayerAttacks(outcome).Take(4).Select(attack => attack.Damage));
    }

    // 延遲出手落下的一下也加層：第 1 回合發動（普通攻擊照打，100）→ 第 2 回合開頭落下 105 → 第 2 回合普通攻擊 110
    [Fact]
    public void Delayed_hits_add_layers()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(100, 1)], delay: 1), Momentum()], new ScriptedRandom(Fallback));

        Assert.Equal([100, 105, 110], PlayerAttacks(outcome).Take(3).Select(attack => attack.Damage));
        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Delayed });
    }

    // 傷害被對手的 SP 吸收的一下照樣加層。DamageToSkillPoints 最多轉 99%（BattleModifiers），所以整場改扣 99%：
    // 每回合的傷害 100、105、110 → 扣 SP 99、103、108（無條件捨去）
    [Fact]
    public void A_hit_taken_from_skill_points_adds_a_layer()
    {
        var monster = Monster() with { ManaPoints = 100_000, MaxManaPoints = 100_000 };
        var shield = Support("shield", 40, new DamageToSkillPointsEffect(99, Rounds: 40));

        var outcome = WogBattle.Run(Player(), monster, [Momentum()], null, new ScriptedRandom(Fallback), null, monsterSkills: [shield]);

        Assert.Equal([99, 103, 108], PlayerAttacks(outcome).Take(3).Select(hit => hit.TargetManaPointsLoss));
    }

    // 持續傷害不加層：第 1 回合放毒（之後每回合開頭跳）→ 普通攻擊照樣 100、105、110
    [Fact]
    public void Damage_over_time_adds_no_layer()
    {
        var poison = Support("poison", 10, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3));

        var outcome = WogBattle.Run(Player(), Monster(), [poison, Momentum()], new ScriptedRandom(Fallback));

        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { SkillId: "poison", Lasting: true });
        Assert.Equal([100, 105, 110], FirstPlayerDamageByRound(outcome, 3));
    }

    // 反射不加層：主角整場反射 100%，怪物（命中值 100、主角迴避 0）每回合打中主角被反射 → 主角的普通攻擊照樣 100、105、110
    [Fact]
    public void Reflected_damage_adds_no_layer()
    {
        var player = Player() with { EntryRatings = PlayerRatings with { Evasion = 0 } };
        var monster = Monster(physical: 10) with { EntryRatings = MonsterRatings with { Hit = 100 } };
        var thorns = Support("thorns", 40, new ReflectEffect(100, Rounds: 40));

        var outcome = WogBattle.Run(player, monster, [thorns, Momentum()], new ScriptedRandom(Fallback));

        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { SkillId: "thorns", TriggerKind: SkillTriggerKind.Reflected });
        Assert.Equal([100, 105, 110], FirstPlayerDamageByRound(outcome, 3));
    }

    // 斬殺不加層：每層 +10%，攻擊技能兩下必定暴擊；第一下 150 讓怪物（1000 HP、撐住一次）低於 90% → 斬殺、撐住剩 1 HP；
    // 第二下照一層算 110 × 150% = 165（斬殺加了一層就會是 180）
    [Fact]
    public void An_execution_adds_no_layer()
    {
        var critical = Physical(100, 2) with { Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)] };
        var execute = new EquippedSkill(new SkillDefinition("execute", "斬殺", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ExecuteEffect(90) { Trigger = SkillEffectTrigger.CriticalHit }])]), 1, 4);
        var endure = new EquippedSkill(new SkillDefinition("endure", "不屈", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new EndureEffect(1)])]), 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(hp: 1000), [StrikesSkill([critical]), execute, Momentum(Stacked(percent: 10))], null, new ScriptedRandom(Fallback), null,
            monsterSkills: [endure]);

        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Executed });
        Assert.Equal([150, 165], PlayerAttacks(outcome).Take(2).Select(attack => attack.Damage));
    }

    // 寵物的出手不加主人的層數：寵物每回合打中怪物，主人的普通攻擊照樣 100、105、110
    [Fact]
    public void A_pets_hits_add_no_layer_to_its_owner()
    {
        var pet = new BattlePet("小白", new CombatantState(228, 228, 0, 0, Damage.Fixed(15), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 15, Intelligence: 10)
            { EntryRatings = PlayerRatings }, [], EntryPercent: 100);

        var outcome = WogBattle.Run(Player(), Monster(), [Momentum()], null, new ScriptedRandom(Fallback), pet);

        Assert.Contains(outcome.Events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet, Damage: > 0 });
        Assert.Equal([100, 105, 110], FirstPlayerDamageByRound(outcome, 3));
    }

    // 累加也能加在魔法傷害：魔法 100 的 5 下，第 n 下之前每打中一下多 5%
    [Fact]
    public void Layers_raise_the_magic_damage_too()
    {
        var caster = Player() with { PhysicalDamage = null, MagicDamage = Damage.Fixed(100) };
        var hits = new SkillStrike(StrikeSource.MagicDamage, 100, 5, DamageType.Magic, JudgedAs: null);

        var outcome = WogBattle.Run(caster, Monster(), [StrikesSkill([hits]), Momentum(Stacked(stat: SkillStat.MagicDamage))], new ScriptedRandom(Fallback));

        Assert.Equal([100, 105, 110, 115, 120], PlayerAttacks(outcome).Take(5).Select(attack => attack.Damage));
    }
}
