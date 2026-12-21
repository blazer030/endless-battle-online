using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 正式的 skill-612 不離不棄（1 次、30%）整場戰鬥：把寵物打倒的那件事後面的結算照寵物倒著算（規格 skill-effects「Returning a fallen pet」第二段）。
// 三方戰鬥值相同、抵抗 0；擲 0.25 時都打中、不暴擊，擲 0.1 時打中且暴擊。怪物先攻；寵物最大 HP 1000、物理傷害 100、登場率 100
public class TamerReviveBattleTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static readonly EquippedSkill StayBeside = new(Content.GetSkill("skill-612"), 1, 4);

    private static CombatantState Hero(int armor = 0) =>
        new(100_000, 100_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, armor, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10, int strength = 10) =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: strength, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(params EquippedSkill[] skills) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static EquippedSkill Passive(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    private static EquippedSkill Support(string id, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, cooldown, [Always], [], effects)]) { Role = SkillRole.Support }, 1, 1);

    private static SkillStrike Physical(double percent, int hits) => new(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null);

    private static EquippedSkill Strikes(string id, SkillStrike strike, int slot = 1, int? delay = null, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [Always], [], effects)
        {
            Strikes = [strike],
            StrikeDelayRounds = delay,
        }]) { Role = SkillRole.Attack }, 1, slot);

    private static EquippedSkill Echo(double percent) =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, percent, 1, DamageType: null, JudgedAs: null)] }])
            { Role = SkillRole.Support }, 1, 2);

    private static readonly EquippedSkill Thorns = Passive("thorns", new ReflectEffect(50, 0));

    private static EquippedSkill Venom(string id) => Support(id, 200, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 10)], 5));

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static BattleOutcome Run(BattlePet pet, IReadOnlyList<EquippedSkill> monsterSkills, double roll = 0.25, CombatantState? monster = null, CombatantState? hero = null) =>
        WogBattle.Run(hero ?? Hero(), monster ?? Monster(), [StayBeside], null, new ScriptedRandom(roll), pet, monsterSkills: monsterSkills);

    // 寵物在場上的回合：有寵物的行動或待機
    private static bool PetPresent(List<BattleEvent> events) =>
        events.Any(battleEvent => battleEvent is PetIdleEvent or AttackEvent { Attacker: CombatSide.Pet });

    // 怪物暴擊的普通攻擊打倒帶反射與低血回復的寵物，怪物有斬殺與追加出手：那一下後面什麼都不接，寵物回場後第 2 回合還是怪物的目標
    [Fact]
    public void Nothing_follows_the_hit_that_felled_the_pet()
    {
        var pet = Pet(Passive("thorns", new ReflectEffect(50, 0)), Passive("second-wind", new RescueEffect(HitPointsBelow: 50, PercentOfMaximumHitPoints: 40, Uses: 1)));
        var monsterSkills = new[] { Passive("assassinate", new ExecuteEffect(50) { Trigger = SkillEffectTrigger.CriticalHit }), Echo(20) };

        var outcome = Run(pet, monsterSkills, roll: 0.1, monster: Monster(at: 1000));

        var round1 = Round(outcome, 1);
        Assert.Single(round1.OfType<PetDefeatEvent>());
        Assert.DoesNotContain(round1, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Executed or SkillTriggerKind.FollowUp }
            or SkillEvent { Caster: CombatSide.Pet, TriggerKind: SkillTriggerKind.Reflected or SkillTriggerKind.Rescued });
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster, Target: CombatSide.Pet });
    }

    // 寵物的三下引出追加出手、被反射打倒又回場：這次行動到此為止，等出手打完的效果不生效
    [Fact]
    public void A_pet_felled_in_its_own_action_ends_the_action()
    {
        var focus = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 2) { When = SkillEffectWhen.AnyStrikeHit };
        var jab = Strikes("jab", Physical(1, 3) with { CountsAsNormalAttack = true }, effects: focus);

        var outcome = Run(Pet(jab, Echo(10_000)), [Thorns]);

        var round1 = Round(outcome, 1);
        Assert.Equal(2, round1.OfType<AttackEvent>().Count(attack => attack.Attacker == CombatSide.Pet));
        Assert.DoesNotContain(round1, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, SkillId: "jab", Triggered: true });
        Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.PetRevived);
    }

    // 兩招毒在第 2 回合開頭把寵物毒倒：回場後第二跳不落在牠身上，第 3 回合寵物還在場上
    [Fact]
    public void The_returned_pet_survives_the_other_poison()
    {
        var outcome = Run(Pet(), [Venom("venom"), Venom("venom-2")], monster: Monster(strength: 100));

        Assert.Single(outcome.Events.OfType<PetDefeatEvent>());
        Assert.True(PetPresent(Round(outcome, 3)));
    }

    // 寵物同一回合落下的兩份延遲出手：第一份被反射打倒又回場，第二份不落下，寵物只倒一次
    [Fact]
    public void The_returned_pet_lands_no_other_delayed_strike()
    {
        var outcome = Run(Pet(Strikes("late", Physical(10_000, 1), slot: 1, delay: 2), Strikes("later", Physical(10_000, 1), slot: 2, delay: 1)), [Thorns]);

        Assert.Single(outcome.Events.OfType<PetDefeatEvent>());
        Assert.Single(Round(outcome, 3).OfType<SkillEvent>(), skill => skill is { Caster: CombatSide.Pet, TriggerKind: SkillTriggerKind.Delayed });
    }

    // 怪物第 1 回合封鎖寵物 2 回合又打倒牠：回場後封鎖跟著結束，第 2 回合寵物的輔助技能照常發動
    [Fact]
    public void The_returned_pet_is_no_longer_silenced()
    {
        var cheer = Support("cheer", 0, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 1));

        var outcome = Run(Pet(cheer), [Support("silence", 200, new SilenceEffect(100, Rounds: 2))], monster: Monster(at: 1000));

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, SkillId: "cheer", Triggered: false });
    }

    // 怪物瞄準寵物的延遲出手：寵物倒下又回場後落下時打主角
    [Fact]
    public void The_monsters_delayed_strike_on_the_pet_lands_on_the_hero()
    {
        var outcome = Run(Pet(), [Venom("venom"), Strikes("slow", Physical(100, 1), slot: 2, delay: 1)], monster: Monster(strength: 100));

        var events = outcome.Events.ToList();
        var landing = events.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "slow", TriggerKind: SkillTriggerKind.Delayed });
        Assert.Equal(CombatSide.Player, Assert.IsType<AttackEvent>(events[landing + 1]).Target);
    }

    // 寵物常駐給我方護甲 +100%：回場後同一下出手剩下的打主角時就算回去（主角護甲 100 + 寵物這一招，和主角本來 200 一樣）
    [Fact]
    public void The_pets_shared_armor_counts_again_after_the_return()
    {
        var smash = Strikes("smash", Physical(10_000, 3));
        var guard = Passive("guard", new StatChangeEffect(SkillTarget.OwnSide, SkillStat.PhysicalArmor, 100, null, null, 0));

        static int[] OnHero(BattleOutcome outcome) =>
            [.. Round(outcome, 1).OfType<AttackEvent>().Where(attack => attack is { Attacker: CombatSide.Monster, Target: CombatSide.Player }).Select(attack => attack.Damage)];
        Assert.Equal(OnHero(Run(Pet(), [smash], hero: Hero(armor: 200))), OnHero(Run(Pet(guard), [smash], hero: Hero(armor: 100))));
    }
}
