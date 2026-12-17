using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The priest parts work for both sides」：怪物與寵物的技能同樣成立。
// 擲 0.5：怪物先攻、雙方都打中、不暴擊；護甲 0 時傷害不減，打中的一下至少 1
public class PriestPartsBothSidesTests
{
    private static CombatantState Player(int at = 1) =>
        new(1000, 1000, 100, MaxManaPoints: 100, Damage.Fixed(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int hp = 100_000, int maxHp = 100_000, int at = 0, int sp = 100, int maxSp = 100, int intelligence = 10) =>
        new(hp, maxHp, sp, maxSp, Damage.Part(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, intelligence);

    private static readonly RescueEffect Rescue = new(HitPointsBelow: 25, PercentOfMaximumHitPoints: 40, Uses: 1);

    private static EquippedSkill AlwaysOn(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    private static EquippedSkill Support(string id, SkillCondition condition, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 10, [condition], [], effects)]), 1, 1);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static IEnumerable<SkillEvent> SkillsOf(IEnumerable<BattleEvent> events, CombatSide caster) =>
        events.OfType<SkillEvent>().Where(cast => cast.Caster == caster);

    // 規格「A monster's heal grows at low HP」：怪物智力 100、最大 HP 2000、599 HP，智力 ×6 的回復 600 在 HP 低於 30% 時 ×1.5 → 900
    [Fact]
    public void A_monsters_heal_grows_at_low_hit_points()
    {
        var heal = Support("heal", Always, new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 6)], null, 0) { LowHitPoints = new LowHitPoints(30, 1.5) });

        var outcome = WogBattle.Run(Player(), Monster(hp: 599, maxHp: 2000, intelligence: 100), [], null, new ScriptedRandom(0.5), null, monsterSkills: [heal]);

        Assert.Equal(900, SkillsOf(Round(outcome, 1), CombatSide.Monster).Single().Heal);
    }

    // 規格「A monster ends the character's damage over time」：主角第 1 回合施放持續 4 回合的持續傷害（第 2 回合輔助階段剩 3 回合），
    // 怪物 HP 不滿時發動的解除減益在第 2 回合發動，第 3 回合開頭不再跳
    [Fact]
    public void A_monster_ends_the_characters_damage_over_time()
    {
        var poison = Support("poison", Always, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.1)], Rounds: 4));
        var cleanse = Support("cleanse", new SkillCondition(SkillConditionKind.HitPointsBelow, 100), new CleanseEffect(1));

        var outcome = WogBattle.Run(Player(), Monster(), [poison], null, new ScriptedRandom(0.5), null, monsterSkills: [cleanse]);

        bool Ticks(int round) => SkillsOf(Round(outcome, round), CombatSide.Player).Any(cast => cast.Lasting);
        Assert.Contains(SkillsOf(Round(outcome, 2), CombatSide.Monster), cast => cast.SkillId == "cleanse");
        Assert.Equal([true, false], new[] { 2, 3 }.Select(Ticks));
    }

    // 規格「A monster restores SP every round」：最大 SP 1000、500 SP、常駐每回合回復 5% → 550
    [Fact]
    public void A_monster_restores_skill_points_every_round()
    {
        var focus = AlwaysOn("focus", new RestoreOverTimeEffect(SkillResource.SkillPoints, null, 0) { PercentOfMaximum = 5 });

        var outcome = WogBattle.Run(Player(), Monster(sp: 500, maxSp: 1000), [], null, new ScriptedRandom(0.5), null, monsterSkills: [focus]);

        var restore = SkillsOf(Round(outcome, 1), CombatSide.Monster).Single();
        Assert.Equal((true, 50, 550), (restore.Lasting, restore.ManaPointsGain, restore.ManaPointsAfter));
    }

    // 規格「A monster is rescued」：怪物 400／1000 被主角打 200 剩 200，回 400 變 600（第 2 回合再被打 200 後是 400）
    [Fact]
    public void A_monster_is_rescued()
    {
        var outcome = WogBattle.Run(Player(at: 200), Monster(hp: 400, maxHp: 1000), [], null, new ScriptedRandom(0.5), null, monsterSkills: [AlwaysOn("prayer", Rescue)]);

        var rescue = SkillsOf(Round(outcome, 1), CombatSide.Monster).Single();
        Assert.Equal((SkillTriggerKind.Rescued, 400), (rescue.TriggerKind, rescue.Heal));
        Assert.Equal(400, Round(outcome, 2).OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player).TargetHealthPointsAfter);
    }

    // 規格「A pet is rescued」：寵物每場從滿 HP 開始，所以用怪物一下 800 把滿 HP 的寵物打到 200（和 400 被打 200 一樣剩 200），回 400 變 600。
    // 寵物登場率 100、第 1 回合有動，怪物這回合只打寵物，主角 HP 不變
    [Fact]
    public void A_pet_is_rescued()
    {
        var pet = new BattlePet("小白", new CombatantState(1000, 1000, 0, MaxManaPoints: 0, Damage.Fixed(1), MagicDamage: null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20),
            [AlwaysOn("prayer", Rescue)], EntryPercent: 100);

        var outcome = WogBattle.Run(Player(), Monster(at: 800), [], null, new ScriptedRandom(0.5), pet);

        var round = Round(outcome, 1);
        var hit = round.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Monster);
        var rescue = SkillsOf(round, CombatSide.Pet).Single();
        Assert.Equal((CombatSide.Pet, 200), (hit.Target, hit.TargetHealthPointsAfter));
        Assert.Equal((SkillTriggerKind.Rescued, 400), (rescue.TriggerKind, rescue.Heal));
        Assert.DoesNotContain(round.OfType<AttackEvent>(), attack => attack.Target == CombatSide.Player);
    }
}
