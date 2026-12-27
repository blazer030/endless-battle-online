using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「A stunned combatant does nothing」與 battle-turn-flow 的「unless the player is stunned」。
// 雙方戰鬥值 10（命中 70、暴擊 20）、抵抗 0，護甲 0、物理傷害 100：一律擲 0.5 時都打中、不暴擊；敏捷高的先攻
public class StunnedCombatantTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Fighter(int hp = 100_000, int agility = 10, int? maxHp = null, int at = 100) =>
        new(hp, maxHp ?? hp, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, PhysicalArmor: 0, MagicArmor: 0, agility, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(int hp = 1000, params EquippedSkill[] skills) => new("小白", Fighter(hp), skills, EntryPercent: 100);

    // 機率 100、耗 10 SP 的技能；預設整場只發動一次
    private static EquippedSkill Skill(string id, SkillTiming timing, SkillEffect effect, int cooldown = 100, SkillRole role = SkillRole.Support, SkillStrike? strike = null) =>
        new(new SkillDefinition(id, id, SkillType.Active, timing, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [new SkillCost(SkillCostKind.SkillPoints, 10)], [effect])
                { Strikes = strike is null ? [] : [strike] }]) { Role = role }, 1, 1);

    private static EquippedSkill AlwaysOn(string id, SkillEffect effect, SkillTiming timing = SkillTiming.BeforeAttack, int slot = 2) =>
        new(new SkillDefinition(id, id, SkillType.Passive, timing, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, slot);

    // 開場暈對手 rounds 回合
    private static EquippedSkill Surprise(int rounds = 1) => AlwaysOn("surprise", new StunEffect(100, Rounds: 0) { OpeningRounds = rounds });

    private static readonly SkillEffect Buff = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalArmor, null, 1, null, Rounds: 1);

    private static BattleOutcome Run(CombatantState hero, CombatantState monster, IReadOnlyList<EquippedSkill> skills, IReadOnlyList<EquippedSkill>? monsterSkills = null,
        BattlePet? pet = null, ScriptedRandom? random = null, SupplyState? supply = null, int escapeBelow = 0) =>
        WogBattle.Run(hero, monster, skills, supply, random ?? new ScriptedRandom(0.5), pet, escapeBelow, monsterSkills: monsterSkills);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static IEnumerable<SkillEvent> CastsBy(IEnumerable<BattleEvent> events, CombatSide side) => events.OfType<SkillEvent>().Where(skill => skill.Caster == side);

    private static AttackEvent AttackBy(IEnumerable<BattleEvent> events, CombatSide side) => Assert.Single(events.OfType<AttackEvent>(), attack => attack.Attacker == side);

    // 情境「A stunned monster casts no support skill」，每一種時機都一樣：被暈的第 1 回合不試、不付 SP、不進冷卻（冷卻 100，第 2 回合照樣發動、SP 只付一次）
    [Theory]
    [InlineData(SkillTiming.BeforeAttack)]
    [InlineData(SkillTiming.AfterHit)]
    [InlineData(SkillTiming.RoundEnd)]
    public void A_stunned_monster_casts_no_support_skill(SkillTiming timing)
    {
        var outcome = Run(Fighter(), Fighter(), [Surprise()], [Skill("howl", timing, Buff)]);

        Assert.Empty(CastsBy(Round(outcome, 1), CombatSide.Monster));
        Assert.True(AttackBy(Round(outcome, 1), CombatSide.Monster).Stunned);
        Assert.Equal(90, Assert.Single(CastsBy(Round(outcome, 2), CombatSide.Monster)).ManaPointsAfter);
    }

    // 不試的技能不擲骰：主角第 1 回合就打倒怪物，怪物有沒有技能用掉的亂數一樣多
    [Fact]
    public void The_skills_of_a_stunned_combatant_draw_no_random_number()
    {
        var (without, with) = (new ScriptedRandom(0.5), new ScriptedRandom(0.5));

        Run(Fighter(), Fighter(hp: 50), [Surprise()], random: without);
        Run(Fighter(), Fighter(hp: 50), [Surprise()], [Skill("howl", SkillTiming.BeforeAttack, Buff), Skill("curse", SkillTiming.RoundEnd, Buff)], random: with);

        Assert.Equal(without.Consumed, with.Consumed);
    }

    // battle-turn-flow「A stun cast in the support phase stops the monster's support skills」：主角這回合上的暈眩，輪到怪物的輔助技能時已經生效；第 2 回合照常試
    [Fact]
    public void A_stun_cast_in_the_support_phase_stops_the_monsters_support_skills()
    {
        var slash = Skill("slash", SkillTiming.BeforeAttack, Buff, role: SkillRole.Attack);

        var outcome = Run(Fighter(), Fighter(), [Skill("roar", SkillTiming.BeforeAttack, new StunEffect(100, Rounds: 1))], [Skill("howl", SkillTiming.BeforeAttack, Buff), slash]);

        Assert.Empty(CastsBy(Round(outcome, 1), CombatSide.Monster));
        Assert.True(AttackBy(Round(outcome, 1), CombatSide.Monster).Stunned);
        Assert.Equal(["howl", "slash"], CastsBy(Round(outcome, 2), CombatSide.Monster).Select(skill => skill.SkillId));
    }

    // 情境「A stunned combatant is still hit and still poisoned」：第 1 回合中了 25 的持續傷害，第 2 回合被暈：開頭照跳 25、照樣挨主角的 100
    [Fact]
    public void A_stunned_combatant_is_still_hit_and_still_poisoned()
    {
        var poison = Skill("poison", SkillTiming.BeforeAttack, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.25)], 3));

        var outcome = Run(Fighter(), Fighter(hp: 10_000), [poison, Surprise(rounds: 2)]);

        var second = Round(outcome, 2);
        Assert.True(AttackBy(second, CombatSide.Monster).Stunned);
        Assert.Equal(25, Assert.Single(second.OfType<SkillEvent>(), skill => skill.Lasting).Damage);
        Assert.Equal((100, 10_000 - 100 - 25 - 100), (AttackBy(second, CombatSide.Player).Damage, AttackBy(second, CombatSide.Player).TargetHealthPointsAfter));
    }

    // 情境「A stunned holder does not reflect」：第 1 回合被暈的怪物不反射，第 2 回合照常反射
    [Fact]
    public void A_stunned_holder_does_not_reflect()
    {
        var outcome = Run(Fighter(), Fighter(), [Surprise()], [AlwaysOn("thorns", new ReflectEffect(50, 0))]);

        Assert.DoesNotContain(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Reflected });
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Reflected });
    }

    // battle-turn-flow「A stunned player neither drinks nor flees」：主角先出手，怪物第 1 回合打中後上的暈眩算第 2 回合。
    // 主角剩 10%：第 2 回合不喝補給、不擲逃跑（備用 0.5 在敏捷懸殊時逃得掉），第 3 回合照常喝；沒有補給時第 3 回合逃走
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void A_stunned_player_neither_drinks_nor_flees(bool withSupply)
    {
        var bash = Skill("bash", SkillTiming.BeforeAttack, Buff, role: SkillRole.Attack,
            strike: new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = [new StunEffect(100, Rounds: 1)] });

        var outcome = Run(Fighter(hp: 1000, maxHp: 10_000, agility: 1000), Fighter(at: 1), [], [bash],
            supply: withSupply ? new SupplyState("tonic", "補給", HealthPoints: 200, ManaPoints: 0, Quantity: 3) { HealthPointsPercent = 50, ManaPointsPercent = -1 } : null, escapeBelow: 50);

        Assert.True(AttackBy(Round(outcome, 2), CombatSide.Player).Stunned);
        Assert.DoesNotContain(Round(outcome, 2), battleEvent => battleEvent is PotionEvent or EscapeEvent);
        Assert.Contains(Round(outcome, 3), battleEvent => withSupply ? battleEvent is PotionEvent : battleEvent is EscapeEvent);
    }

    // 先前放出去的延遲出手照樣落下，但暈眩中不試打中後的技能、不斬殺。主角第 1 回合放出延後 1 回合的一下；怪物那回合後出手、上的暈眩算第 2 回合。
    // 落下的一下必定暴擊、怪物剩不到 99%：沒被暈（機率 1，擲 0.5 沒中）時會斬殺，或觸發打中後的技能
    [Theory]
    [InlineData("execute", 100, false)]
    [InlineData("execute", 1, true)]
    [InlineData("rage", 100, false)]
    [InlineData("rage", 1, true)]
    public void A_delayed_strike_of_a_stunned_combatant_lands_but_triggers_nothing_of_its_own(string skillId, int stunChance, bool triggers)
    {
        var meteor = new EquippedSkill(new SkillDefinition("meteor", "meteor", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 100, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)] }],
                StrikeDelayRounds = 1,
            }]) { Role = SkillRole.Attack }, 1, 1);
        var bash = Skill("bash", SkillTiming.BeforeAttack, Buff, role: SkillRole.Attack,
            strike: new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = [new StunEffect(stunChance, Rounds: 1)] });

        var outcome = Run(Fighter(agility: 1000), Fighter(hp: 5000, maxHp: 10_000),
            [meteor, skillId == "rage" ? Skill("rage", SkillTiming.AfterHit, Buff, cooldown: 0) : AlwaysOn("execute", new ExecuteEffect(99) { Trigger = SkillEffectTrigger.CriticalHit })], [bash]);

        var second = Round(outcome, 2);
        Assert.Contains(second, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Delayed });
        Assert.Contains(second, battleEvent => battleEvent is AttackEvent { SkillId: "meteor", Damage: > 0 });
        Assert.Equal(triggers, second.OfType<SkillEvent>().Any(skill => skill.SkillId == skillId));
    }

    // design.md「實作時補的決定」：暈眩中迴避不啟動必中必暴，也不啟動迴避後的能力增減。怪物敏捷高先攻、物理都落空；
    // 被暈的回合迴避，下一回合主角先攻（擲 0）時的那一下照常判定
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void An_evasion_while_stunned_starts_nothing(bool stunned)
    {
        SkillEffect guaranteed = new GuaranteedStrikeEffect(AlwaysHit: true, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded };
        SkillEffect fury = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 50, null, null, Rounds: 0) { Trigger = SkillEffectTrigger.Evaded };
        var blind = Fighter() with { EntryRatings = Ratings with { Hit = 0 } };

        // 主角先攻：第 1 回合出手（被暈掉）之後迴避怪物的一下，第 2 回合再出手
        var outcome = Run(Fighter(agility: 1000), blind, [AlwaysOn("guaranteed", guaranteed), AlwaysOn("fury", fury, slot: 3)], stunned ? [Surprise()] : []);

        Assert.All(Round(outcome, 1).OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster), attack => Assert.False(attack.Parts.Single().Hit));
        var next = AttackBy(Round(outcome, 2), CombatSide.Player);
        Assert.Equal((!stunned, stunned ? 100 : 225), (next.Parts.Single().Critical, next.Damage));
    }

    // 同上：挨打的反應照常。不屈撐在 1 HP；神恩把打到 25% 以下的主角補回來；不離不棄把倒下的寵物帶回場
    [Fact]
    public void Endure_fires_while_stunned()
    {
        var outcome = Run(Fighter(hp: 50), Fighter(), [AlwaysOn("unyielding", new EndureEffect(1))], [Surprise()]);

        Assert.True(AttackBy(Round(outcome, 1), CombatSide.Player).Stunned);
        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Endured, Caster: CombatSide.Player });
    }

    [Fact]
    public void Rescue_fires_while_stunned()
    {
        var outcome = Run(Fighter(hp: 300, maxHp: 1000), Fighter(), [AlwaysOn("prayer", new RescueEffect(25, 40, 1))], [Surprise()]);

        Assert.True(AttackBy(Round(outcome, 1), CombatSide.Player).Stunned);
        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Rescued, Heal: 400 });
    }

    [Fact]
    public void Pet_revive_fires_while_the_hero_is_stunned()
    {
        var outcome = Run(Fighter(), Fighter(at: 1000), [AlwaysOn("stay", new PetReviveEffect(1, 30))], [Surprise()], Pet());

        Assert.True(AttackBy(Round(outcome, 1), CombatSide.Player).Stunned);
        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.PetRevived });
    }

    // design.md「實作時補的決定」：寵物持有的開場暈眩不套用，也不擲骰（怪物第 1 回合就被打倒，跟沒有技能的寵物用掉一樣多亂數）
    [Fact]
    public void An_opening_stun_of_the_pet_is_not_applied()
    {
        var (without, with) = (new ScriptedRandom(0.5), new ScriptedRandom(0.5));

        Run(Fighter(), Fighter(hp: 50, agility: 1000), [], pet: Pet(), random: without);
        var outcome = Run(Fighter(), Fighter(hp: 50, agility: 1000), [], pet: Pet(skills: Surprise()), random: with);

        Assert.False(AttackBy(Round(outcome, 1), CombatSide.Monster).Stunned);
        Assert.Equal(without.Consumed, with.Consumed);
    }
}
