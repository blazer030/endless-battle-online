using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The tamer parts act only for a hero with a pet」：沒帶寵物的主角、怪物與寵物自己的技能帶到這些零件時沒有作用。
// 三方戰鬥值相同、抵抗 0；擲 0.25 時都打中、不暴擊（暴擊 20%）。怪物先攻；寵物最大 HP 1000、物理傷害 100、登場率 100（第 1 回合就進場）
public class TamerPartsScopeTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero() =>
        new(100_000, 100_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10) =>
        new(1_000_000, 1_000_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(params EquippedSkill[] skills) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static readonly SkillCost TenSkillPoints = new(SkillCostKind.SkillPoints, 10);

    private static EquippedSkill Passive(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 9);

    // 耗 10 SP、冷卻 3 的攻擊技能：一下物理傷害 100%
    private static EquippedSkill Attack(params SkillEffect[] effects) =>
        new(new SkillDefinition("pounce", "夾擊", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 3, [Always], [TenSkillPoints], effects)
        {
            Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)],
        }]) { Role = SkillRole.Attack }, 1, 1);

    // 耗 10 SP、冷卻 3 的輔助技能
    private static EquippedSkill Support(IReadOnlyList<SkillCondition> conditions, params SkillEffect[] effects) =>
        new(new SkillDefinition("call", "呼喚", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 3, conditions, [TenSkillPoints], effects)]) { Role = SkillRole.Support }, 1, 2);

    // 不改變任何數值的 1 回合能力增減
    private static readonly SkillEffect Nothing = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 0, null, null, 1);

    private static (IReadOnlyList<BattleEvent> Events, int Consumed) Run(IReadOnlyList<EquippedSkill> heroSkills, BattlePet? pet = null, IReadOnlyList<EquippedSkill>? monsterSkills = null, int monsterAt = 10)
    {
        var random = new ScriptedRandom(0.25);
        var outcome = WogBattle.Run(Hero(), Monster(monsterAt), heroSkills, null, random, pet, monsterSkills: monsterSkills ?? []);
        return (outcome.Events, random.Consumed);
    }

    // 規格「A hero without a pet uses the attack skill alone」
    [Fact]
    public void A_hero_without_a_pet_uses_the_attack_skill_alone()
    {
        var with = Run([Attack(new PetAssistEffect(80), new PetEntryEffect(true) { When = SkillEffectWhen.AnyStrikeHit })]);
        var without = Run([Attack()]);

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.Equal(without.Events, with.Events);
        Assert.Contains(with.Events, battleEvent => battleEvent is SkillEvent { SkillId: "pounce", ManaPointsCost: 10 });
    }

    // 沒帶寵物的主角：只有寵物零件的輔助技能照常發動、付出消耗，其他和不改變任何數值的效果一樣
    [Fact]
    public void A_hero_without_a_pet_uses_the_support_skill_alone()
    {
        var parts = new SkillEffect[]
        {
            new PetRestoreEffect(15), new PetEntryEffect(false), new PetAlwaysActsEffect(3),
            new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 25, null, null, 1), Nothing,
        };

        var with = Run([Support([Always], parts), Passive("stay", new PetReviveEffect(1, 30))]);
        var without = Run([Support([Always], Nothing), Passive("stay")]);

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.Equal(without.Events, with.Events);
    }

    // 沒帶寵物的主角：寵物的條件永遠不成立、不擲骰
    [Fact]
    public void The_pet_condition_never_holds_for_a_hero_without_a_pet()
    {
        var with = Run([Support([new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 100)], Nothing)]);
        var without = Run([]);

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.Equal(without.Events, with.Events);
    }

    // 規格「A monster's skill with the parts」：怪物每下 1000；怪物的出手不多補一下，寵物倒下就退場
    [Fact]
    public void A_monsters_skill_with_the_parts()
    {
        var events = Run([], Pet(), [Attack(new PetAssistEffect(80)), Passive("stay", new PetReviveEffect(1, 30))], monsterAt: 1000).Events;

        var round1 = events.SkipWhile(battleEvent => battleEvent is not SkillEvent { SkillId: "pounce" }).ToList();
        Assert.Equal(CombatSide.Monster, Assert.IsType<AttackEvent>(round1[1]).Attacker);
        Assert.IsType<PetDefeatEvent>(round1[2]);
        Assert.DoesNotContain(events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.PetRevived });
        Assert.Single(events.OfType<PetEnterEvent>());
        Assert.Single(events.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Monster && attack.Target == CombatSide.Pet);
    }

    // 規格「A pet's own skill with the parts」：寵物自己的常駐技能帶 +20% 寵物物理傷害與回場；寵物照自己的 100 打，倒下就退場
    [Fact]
    public void A_pets_own_skill_with_the_parts()
    {
        var own = Passive("fur", new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 20, null, null, 0), new PetReviveEffect(1, 30));

        var gentle = Run([], Pet(own)).Events;
        var harsh = Run([], Pet(own), monsterAt: 1000).Events;

        Assert.All(gentle.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Pet), attack => Assert.Equal(100, attack.Damage));
        Assert.Single(harsh.OfType<PetDefeatEvent>());
        Assert.Single(harsh.OfType<PetEnterEvent>());
        Assert.DoesNotContain(harsh, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.PetRevived });
    }

    // 規格「The pet condition never holds for a monster」：怪物只有這個條件的輔助技能從不發動、不擲骰
    [Fact]
    public void The_pet_condition_never_holds_for_a_monster()
    {
        var with = Run([], Pet(), [Support([new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 50)], Nothing)]);
        var without = Run([], Pet());

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.Equal(without.Events, with.Events);
    }

    // 寵物自己只有這個條件的輔助技能也從不發動
    [Fact]
    public void The_pet_condition_never_holds_for_the_pet()
    {
        var with = Run([], Pet(Support([new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 100)], Nothing)));
        var without = Run([], Pet());

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.Equal(without.Events, with.Events);
    }
}
