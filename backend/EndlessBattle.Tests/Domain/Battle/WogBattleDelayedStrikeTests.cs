using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「A level's strikes can be delayed」與 battle-turn-flow「A round runs in a fixed order」的延遲出手。
// 數值讓骰子不影響結果：主角的命中值高、怪物迴避 0（物理必中），雙方暴擊值 0（不暴擊）、怪物魔法抵抗 0；怪物命中值 0（命中率 10%），
// 亂數一律 0.5，所以怪物的物理攻擊都落空、先攻是怪物
public class WogBattleDelayedStrikeTests
{
    private const double Fallback = 0.5;

    private static readonly BattleRatings PlayerRatings = new(Hit: 100, Evasion: 100, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100);

    private static readonly BattleRatings MonsterRatings = new(Hit: 0, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    // 普通攻擊是 100 的魔法
    private static CombatantState Player(int hp = 1000, int sp = 100, int maxSp = 100) =>
        new(hp, 1000, sp, maxSp, PhysicalDamage: null, MagicDamage: Damage.Fixed(100), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = PlayerRatings,
        };

    private static CombatantState Monster(int hp = 100_000, int magic = 0) =>
        new(hp, hp, 0, 0, Damage.Fixed(100), Damage.Part(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = MonsterRatings,
        };

    private static SkillStrike Magic(double percent, int hits = 1) => new(StrikeSource.MagicDamage, percent, hits, DamageType.Magic, JudgedAs: null);

    private static SkillLevel Level(int cooldown, SkillCondition[]? conditions = null, SkillCost[]? costs = null, params SkillEffect[] effects) =>
        new(1, 0, cooldown, conditions ?? [new SkillCondition(SkillConditionKind.Chance, 100)], costs ?? [], effects);

    // 機率 100 的攻擊技能，那一級的出手延後 delay 回合
    private static EquippedSkill Delayed(int delay, IReadOnlyList<SkillStrike> strikes, int cooldown = 10, int slot = 1, string id = "meteor", SkillCost[]? costs = null) =>
        new(new SkillDefinition(id, "隕星", SkillType.Active, SkillTiming.BeforeAttack, "",
            [Level(cooldown, costs: costs) with { Strikes = strikes, StrikeDelayRounds = delay }])
            { Role = SkillRole.Attack }, 1, slot);

    private static EquippedSkill Support(string id, int chance, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [Level(cooldown, [new SkillCondition(SkillConditionKind.Chance, chance)], effects: effects)]), 1, 1);

    // 第 round 回合的事件：從那一回合的回合事件（含）到下一回合的回合事件（不含）
    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent value || value.Round != round).TakeWhile((battleEvent, index) => index == 0 || battleEvent is not RoundEvent)];

    private static bool IsDelayed(BattleEvent battleEvent) => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Delayed };

    private static List<AttackEvent> PlayerAttacks(IEnumerable<BattleEvent> events) => [.. events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player)];

    // 規格「The strikes land two rounds later」
    [Fact]
    public void Strikes_land_two_rounds_after_the_activation()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)])], new ScriptedRandom(Fallback));

        var first = Round(outcome, 1);
        var activation = first.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "meteor", Triggered: false });
        Assert.True(activation >= 0);
        Assert.Equal([100], PlayerAttacks(first.Skip(activation)).Select(attack => attack.Damage));

        var second = Round(outcome, 2);
        Assert.DoesNotContain(second, battleEvent => battleEvent is SkillEvent { SkillId: "meteor" });
        Assert.Equal([100], PlayerAttacks(second).Select(attack => attack.Damage));

        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal((CombatSide.Player, 400), (((AttackEvent)third[2]).Attacker, ((AttackEvent)third[2]).Damage));
        Assert.Equal([400, 100], PlayerAttacks(third).Select(attack => attack.Damage));
    }

    // 機率 100、冷卻 10 的攻擊技能，沒有出手清單：發動後照舊打普通攻擊
    private static EquippedSkill PlainAttack(int slot) =>
        new(new SkillDefinition("second", "第二招", SkillType.Active, SkillTiming.BeforeAttack, "",
            [Level(10, effects: new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 1))])
            { Role = SkillRole.Attack }, 1, slot);

    // 常駐的普通攻擊命中後追加出手：照魔法傷害打 10%
    private static EquippedSkill Echo() =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [Magic(10)] }]) { Role = SkillRole.Support }, 1, 3);

    // 規格「The attack of the activation is not a normal attack」
    [Fact]
    public void The_attack_of_the_activation_is_not_a_normal_attack()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)]), PlainAttack(slot: 2), Echo()], new ScriptedRandom(Fallback));

        var first = Round(outcome, 1);
        Assert.Equal([100], PlayerAttacks(first).Select(attack => attack.Damage));
        Assert.DoesNotContain(first, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.FollowUp } or SkillEvent { SkillId: "second" });
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "second" });
    }

    // 第 1 回合發動、持續 5 回合：對怪物的持續傷害（魔法傷害的 10%）與自己的每回合回復（SP 上限的 10%）
    private static EquippedSkill[] DamageAndRestoreOverRounds() =>
    [
        Support("poison", 100, 10, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.MagicDamage, 0.1)], Rounds: 5)) with { Slot = 2 },
        Support("regen", 100, 10, new RestoreOverTimeEffect(SkillResource.SkillPoints, Scaling: null, Rounds: 5) { PercentOfMaximum = 10 }) with { Slot = 3 },
    ];

    // 規格「Order at the beginning of the round」
    [Fact]
    public void Delayed_strikes_come_after_damage_and_restores_over_rounds()
    {
        var outcome = WogBattle.Run(Player(sp: 0), Monster(), [Delayed(2, [Magic(400)]), .. DamageAndRestoreOverRounds()], new ScriptedRandom(Fallback));

        var third = Round(outcome, 3);
        var poison = third.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "poison", Lasting: true });
        var regen = third.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "regen" });
        var delayed = third.FindIndex(IsDelayed);
        Assert.Equal((1, 2, 3), (poison, regen, delayed));
    }

    // 規格 battle-turn-flow「Delayed strikes land after the restores」：持續傷害、每回合回復、延遲出手（技能事件與攻擊事件）都在補給之前
    [Fact]
    public void Delayed_strikes_land_after_the_restores_and_before_the_potion()
    {
        var supply = new SupplyState("item-potion", "藥水", HealthPoints: 0, ManaPoints: 10, Quantity: 9) { HealthPointsPercent = -1 };

        var outcome = WogBattle.Run(Player(sp: 0), Monster(), [Delayed(2, [Magic(400)]), .. DamageAndRestoreOverRounds()], supply, new ScriptedRandom(Fallback));

        var third = Round(outcome, 3);
        Assert.Equal(
            ["RoundEvent", "SkillEvent:poison", "SkillEvent:regen", "SkillEvent:meteor", "AttackEvent", "PotionEvent"],
            third.Take(6).Select(battleEvent => battleEvent is SkillEvent skill ? $"SkillEvent:{skill.SkillId}" : battleEvent.GetType().Name));
        Assert.True(IsDelayed(third[3]));
    }

    // 規格 battle-turn-flow「The player's delayed strikes fall before the monster's」：雙方的延遲出手都會打倒對方；怪物 500 HP 在第 1、2 回合各吃 100
    [Fact]
    public void The_players_delayed_strikes_fall_before_the_monsters()
    {
        var monsterMeteor = Delayed(2, [Magic(10_000)], id: "monster-meteor");

        var outcome = WogBattle.Run(Player(), Monster(hp: 500, magic: 100), [Delayed(2, [Magic(400)])], supply: null, new ScriptedRandom(Fallback),
            pet: null, monsterSkills: [monsterMeteor]);

        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, SkillId: "monster-meteor" });
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, TriggerKind: SkillTriggerKind.Delayed });
        Assert.Equal(new DefeatEvent(outcome.Events[^1].AtSeconds, CombatSide.Monster), outcome.Events[^1]);
        Assert.Equal((CombatSide.Player, 1000), (outcome.Winner!.Value, outcome.Player.HealthPoints));
    }

    // 規格「The landing can end the battle」：怪物 500 HP 在第 1、2 回合各吃 100，第 3 回合開頭剩 300
    [Fact]
    public void The_landing_can_end_the_battle()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 500), [Delayed(2, [Magic(400)])], new ScriptedRandom(Fallback));

        var third = Round(outcome, 3);
        Assert.Equal(4, third.Count);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal((400, 0), (((AttackEvent)third[2]).Damage, ((AttackEvent)third[2]).TargetHealthPointsAfter));
        Assert.Equal(CombatSide.Monster, ((DefeatEvent)third[3]).Loser);
    }

    // 規格「A battle that ends first drops the strikes」：怪物 150 HP，第 2 回合的普通攻擊打倒；下一場重新開始
    [Fact]
    public void A_battle_that_ends_first_drops_the_strikes()
    {
        var skills = new[] { Delayed(2, [Magic(400)]) };

        var first = WogBattle.Run(Player(), Monster(hp: 150), skills, new ScriptedRandom(Fallback));
        var next = WogBattle.Run(Player(), Monster(hp: 150), skills, new ScriptedRandom(Fallback));

        Assert.Equal(CombatSide.Monster, ((DefeatEvent)first.Events[^1]).Loser);
        Assert.DoesNotContain(first.Events.Concat(next.Events), IsDelayed);
    }

    // 規格「The values of the landing round are used」：魔法傷害 +50%（3 回合）的輔助技能第 1 回合沒擲中（亂數 0.99 → 100）、第 2 回合擲中（0.5 → 51）
    [Fact]
    public void The_landing_uses_the_values_of_that_round()
    {
        var focus = Support("focus", 60, 10, new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, Percent: 50, Amount: null, Scaling: null, Rounds: 3)) with { Slot = 2 };

        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)]), focus], new ScriptedRandom(Fallback, 0.99));

        Assert.DoesNotContain(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { SkillId: "focus" });
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "focus" });
        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal(600, ((AttackEvent)third[2]).Damage);
    }

    // 規格「An effect in its last round still counts at the landing」：怪物第 1 回合發動的減傷 50%（2 回合）對第 3 回合開頭落下的一下仍有效
    [Fact]
    public void An_effect_in_its_last_round_still_counts_at_the_landing()
    {
        var guard = Support("guard", 100, 10, new DamageReductionEffect(SkillAttackKind.Any, 50, Rounds: 2));

        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)])], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [guard]);

        Assert.Equal([200, 100], PlayerAttacks(Round(outcome, 3)).Select(attack => attack.Damage));
    }

    // 規格「The SP paid at the activation is used」：發動時付 50 SP、每 1 SP 加 1%；第 2 回合另一招又花掉 20 SP
    [Fact]
    public void The_skill_points_paid_at_the_activation_are_used()
    {
        var growing = Magic(100) with { Modifiers = [new StrikeModifier(StrikeModifierKind.DamagePerSkillPointSpent, Percent: 1, Amount: null, Chance: null)] };
        var spender = new EquippedSkill(new SkillDefinition("spender", "spender", SkillType.Active, SkillTiming.BeforeAttack, "",
            [Level(10, [new SkillCondition(SkillConditionKind.Chance, 60)], [new SkillCost(SkillCostKind.SkillPoints, 20)],
                new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 1))]), 1, 2);

        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [growing], costs: [new SkillCost(SkillCostKind.SkillPoints, 50)]), spender],
            new ScriptedRandom(Fallback, 0.99));

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "spender", ManaPointsAfter: 30 });
        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal(150, ((AttackEvent)third[2]).Damage);
    }
}
