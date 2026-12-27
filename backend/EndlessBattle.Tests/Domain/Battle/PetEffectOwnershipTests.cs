using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「Effects stay with the combatant they belong to」與 skill-effects 各項「各歸持有者」。
// 寵物登場率 100：第 1 回合必登場、當回合有動（怪物打寵物）。三方戰鬥值相同（命中 70、暴擊 20、抵抗 0），
// 擲 0.5：先攻擲不到（怪物敏捷高、怪物先攻）、都打中、不暴擊
public class PetEffectOwnershipTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int hp = 10_000, int at = 10) =>
        new(hp, hp, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10, int hp = 100_000, int armor = 0) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, armor, 0, Agility: 100, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(int hp = 1000, int at = 10, params EquippedSkill[] skills) =>
        new("小白", new CombatantState(hp, hp, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    // 機率 100、冷卻 10 的輔助技能
    private static EquippedSkill Support(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]), 1, 1);

    private static EquippedSkill AlwaysOn(string id, SkillEffect effect, int slot = 2) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, slot);

    private static BattleOutcome Run(CombatantState hero, CombatantState monster, BattlePet? pet, IReadOnlyList<EquippedSkill>? heroSkills = null,
        IReadOnlyList<EquippedSkill>? monsterSkills = null, ScriptedRandom? random = null) =>
        WogBattle.Run(hero, monster, heroSkills ?? [], null, random ?? new ScriptedRandom(0.5), pet, monsterSkills: monsterSkills);

    private static AttackEvent FirstAttackBy(BattleOutcome outcome, CombatSide attacker) =>
        outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == attacker);

    // 規格「The hero's buff does not reach the pet」：主角物理傷害 +50% 生效中，寵物 100 的一下仍是 100
    [Fact]
    public void Hero_buff_does_not_reach_the_pet()
    {
        var fury = Support("fury", new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 50, null, null, Rounds: 3));

        var outcome = Run(Hero(at: 100), Monster(), Pet(at: 100), heroSkills: [fury]);

        Assert.Equal(150, FirstAttackBy(outcome, CombatSide.Player).Damage);
        Assert.Equal(100, FirstAttackBy(outcome, CombatSide.Pet).Damage);
    }

    // 規格「The hero's effect on its own side reaches the pet」：主角我方物理傷害 +50% 生效中，寵物 100 的一下是 150
    [Fact]
    public void Hero_effect_on_its_own_side_reaches_the_pet()
    {
        var song = Support("song", new StatChangeEffect(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 50, null, null, Rounds: 3));

        var outcome = Run(Hero(at: 100), Monster(), Pet(at: 100), heroSkills: [song]);

        Assert.Equal(150, FirstAttackBy(outcome, CombatSide.Pet).Damage);
    }

    // 規格「Armor broken by the pet helps the hero」：寵物把怪物物理護甲 100 降一半，主角 200 的一下照護甲 50 算（200²÷250 = 160）
    [Fact]
    public void Armor_broken_by_the_pet_helps_the_hero()
    {
        var sunder = Support("sunder", new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -50, null, null, Rounds: 3));

        var outcome = Run(Hero(at: 200), Monster(armor: 100), Pet(skills: sunder));

        Assert.Equal(160, FirstAttackBy(outcome, CombatSide.Player).Damage);
    }

    // 寵物自己的暈眩（主角沒有）上在怪物身上：機率 100、抵抗 0 → 怪物這一下被暈
    [Fact]
    public void Pet_stun_stuns_the_monster()
    {
        var outcome = Run(Hero(), Monster(), Pet(skills: Support("roar", new StunEffect(100, Rounds: 1))));

        Assert.True(FirstAttackBy(outcome, CombatSide.Monster).Stunned);
    }

    // 規格「A stun of the pet lengthens the hero's stun」：怪物這回合已被主角暈住，寵物在怪物出手前打中、再上 2 回合的暈眩 →
    // 這回合與下一回合都被暈，第 3 回合照常。怪物敏捷 1：我方先出手
    [Fact]
    public void A_stun_of_the_pet_lengthens_the_heros_stun()
    {
        var bite = new EquippedSkill(new SkillDefinition("bite", "撕咬", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = [new StunEffect(100, Rounds: 2)] }] }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = Run(Hero(), Monster() with { Agility = 1 }, Pet(skills: bite), heroSkills: [Support("bash", new StunEffect(100, Rounds: 1))]);

        Assert.Equal([true, true, false],
            outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Take(3).Select(attack => attack.Stunned));
    }

    // 兩方的暈眩各在自己施放時擲一次，擲中與否互不影響：比寵物沒有技能時多寵物施放的一顆與牠暈眩的一顆（機率 1，擲 0.5 沒中），怪物仍被主角的暈住
    [Fact]
    public void Each_side_rolls_its_own_stun_when_it_casts()
    {
        var without = new ScriptedRandom(0.5);
        var with = new ScriptedRandom(0.5);
        var bash = Support("bash", new StunEffect(100, Rounds: 1));

        Run(Hero(at: 100), Monster(hp: 50), Pet(), heroSkills: [bash], random: without);
        var both = Run(Hero(at: 100), Monster(hp: 50), Pet(skills: Support("roar", new StunEffect(1, Rounds: 1))), heroSkills: [bash], random: with);

        Assert.True(FirstAttackBy(both, CombatSide.Monster).Stunned);
        Assert.Equal(without.Consumed + 2, with.Consumed);
    }

    // 規格 skill-effects「A hit on the pet is not capped by the character」：主角最大 HP 2000、上限 25%，打在寵物身上 1800 的一下不受限
    [Fact]
    public void Hit_on_the_pet_is_not_capped_by_the_hero_damage_cap()
    {
        var outcome = Run(Hero(hp: 2000), Monster(at: 1800), Pet(hp: 3000), heroSkills: [AlwaysOn("cap", new DamageCapEffect(25), slot: 1)]);

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal((CombatSide.Pet, 1800, 1200), (hit.Target, hit.Damage, hit.TargetHealthPointsAfter));
    }

    // 規格 skill-effects「What is not reflected」：打在寵物身上的一下，主角的反射不反射
    [Fact]
    public void Hit_on_the_pet_is_not_reflected_by_the_hero()
    {
        var reflect = Support("reflect", new ReflectEffect(30, Rounds: 40));

        var outcome = Run(Hero(), Monster(at: 100), Pet(), heroSkills: [reflect]);

        Assert.Equal(CombatSide.Pet, FirstAttackBy(outcome, CombatSide.Monster).Target);
        Assert.DoesNotContain(outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }),
            battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Reflected });
    }

    // 怪物帶斬殺（15%）、出手必定暴擊：600 暴擊 900 把 1000 HP 的寵物打到 100，低於 150 → 斬殺寵物剩下的 100，寵物倒下，主角不受影響
    [Fact]
    public void Monster_critical_on_the_pet_executes_on_the_pet_health()
    {
        var snipe = new EquippedSkill(new SkillDefinition("snipe", "狙擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)] }],
            }]) { Role = SkillRole.Attack }, 1, 1);
        var execution = new EquippedSkill(new SkillDefinition("assassinate", "致命暗殺", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ExecuteEffect(15) { Trigger = SkillEffectTrigger.CriticalHit }])]), 1, 2);

        var outcome = Run(Hero(), Monster(at: 600), Pet(), monsterSkills: [snipe, execution]);

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal((CombatSide.Pet, 900, 100), (hit.Target, hit.Damage, hit.TargetHealthPointsAfter));
        var executed = outcome.Events.OfType<SkillEvent>().Single(skill => skill.TriggerKind == SkillTriggerKind.Executed);
        Assert.Equal((CombatSide.Monster, CombatSide.Pet, 100, (int?)0), (executed.Caster, executed.Opponent, executed.Damage, executed.OpponentHealthPointsAfter));
        Assert.Single(outcome.Events.OfType<PetDefeatEvent>());
        Assert.Equal(10_000, Hero().HealthPoints);
    }

    // 規格「Damage over time cast by the pet SHALL be settled after the hero's and before the monster's」與 battle-turn-flow 第 2 步：
    // 三方都在第 1 回合放了持續傷害，第 2 回合開頭依主角、寵物、怪物的順序結算
    [Fact]
    public void Pet_damage_over_time_comes_between_the_hero_and_the_monster()
    {
        EquippedSkill Poison(string id) => Support(id, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3));

        var outcome = Run(Hero(), Monster(), Pet(skills: Poison("pet-poison")), heroSkills: [Poison("hero-poison")], monsterSkills: [Poison("monster-poison")]);

        var lasting = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Skip(1)
            .TakeWhile(battleEvent => battleEvent is SkillEvent { Lasting: true }).Cast<SkillEvent>().ToList();
        Assert.Equal([(CombatSide.Player, "hero-poison"), (CombatSide.Pet, "pet-poison"), (CombatSide.Monster, "monster-poison")],
            lasting.Select(skill => (skill.Caster, skill.SkillId)));
        Assert.Equal(CombatSide.Monster, lasting[1].Opponent);
    }

    // 規格 skill-effects「An effect can start when the caster evades」：怪物打寵物落空是寵物迴避，主角的閃避觸發（必定命中）不啟動。
    // 全部擲 0.99：怪物先攻打寵物落空，主角接著出手照常擲 0.99 落空
    [Fact]
    public void Miss_against_the_pet_is_not_the_hero_evasion()
    {
        var guaranteed = AlwaysOn("guaranteed", new GuaranteedStrikeEffect(AlwaysHit: true, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded }, slot: 1);

        var outcome = Run(Hero(), Monster(), Pet(), heroSkills: [guaranteed], random: new ScriptedRandom(0.99));

        var monsterHit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal((CombatSide.Pet, false), (monsterHit.Target, monsterHit.Parts.Single().Hit));
        Assert.False(FirstAttackBy(outcome, CombatSide.Player).Parts.Single().Hit);
    }
}
