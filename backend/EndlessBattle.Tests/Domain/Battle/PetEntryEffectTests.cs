using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Bringing the pet onto the field」、pet-combat「The pet's entry is rolled once a round until it enters」
// 「The monster's target for a round is decided in the pet step」、battle-turn-flow「A round runs in a fixed order」。
// 三方戰鬥值相同（命中 70、暴擊 20、抵抗 0），護甲 0；擲 0.5 時都打中、不暴擊，寵物登場率低於 50 時寵物步驟擲不進場
public class PetEntryEffectTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int agility = 10) =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int healthPoints = 1_000_000, int agility = 100) =>
        new(healthPoints, healthPoints, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(10), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(double entryPercent, IReadOnlyList<EquippedSkill>? skills = null) =>
        new("小白", new CombatantState(100_000, 100_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, skills ?? [], EntryPercent: entryPercent);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    // 呼喚：輔助技能、冷卻 200（一場只發動一次）
    private static EquippedSkill Caller(SkillCondition condition) =>
        new(new SkillDefinition("call", "呼喚", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [condition], [], [new PetEntryEffect(false)])])
            { Role = SkillRole.Support }, 1, 1);

    // 夾擊：一下物理傷害 100% 的攻擊技能、冷卻 200；withEntry 時打中任一下後擲一次登場
    private static EquippedSkill Pouncer(bool withEntry) =>
        new(new SkillDefinition("pounce", "夾擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [Always], [], withEntry ? [new PetEntryEffect(true) { When = SkillEffectWhen.AnyStrikeHit }] : [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)],
            }]) { Role = SkillRole.Attack }, 1, 1);

    private static BattleOutcome Run(IReadOnlyList<EquippedSkill> skills, BattlePet pet, IRandomSource random, CombatantState? hero = null, CombatantState? monster = null,
        IReadOnlyList<EquippedSkill>? monsterSkills = null) =>
        WogBattle.Run(hero ?? Hero(), monster ?? Monster(), skills, null, random, pet, monsterSkills: monsterSkills);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 規格「The pet is called in」：寵物步驟沒擲進（登場率 26），呼喚發動後緊接著登場；登場不擲骰——
    // 和寵物步驟就擲進場、呼喚什麼都不做的那一場耗用的亂數相同
    [Fact]
    public void The_pet_is_called_in()
    {
        var called = new ScriptedRandom(0.5, 0.99);
        var entered = new ScriptedRandom(0.5, 0.0);

        var outcome = Run([Caller(Always)], Pet(26), called);
        Run([Caller(Always)], Pet(26), entered);

        var events = Round(outcome, 1);
        var cast = events.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "call" });
        Assert.Equal(100_000, Assert.IsType<PetEnterEvent>(events[cast + 1]).HealthPoints);
        Assert.Equal(entered.Consumed, called.Consumed);
    }

    // 規格「A pet too strong to enter stays out」：登場率 0 時呼喚叫不出來
    [Fact]
    public void A_pet_too_strong_to_enter_stays_out()
    {
        var outcome = Run([Caller(Always)], Pet(0), new ScriptedRandom(0.5));

        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is PetEnterEvent);
    }

    // 規格「A roll after the strike lands」：寵物步驟擲 0.99 沒進場（登場率 60），夾擊打中後擲 0.5 進場，登場事件緊接在主角的攻擊事件之後
    [Fact]
    public void A_roll_after_the_strike_lands_brings_the_pet_in()
    {
        var events = Round(Run([Pouncer(true)], Pet(60), new ScriptedRandom(0.5, 0.99)), 1);

        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        Assert.IsType<PetEnterEvent>(events[heroAttack + 1]);
    }

    // 同一個情境：只為登場擲一次（登場率 26，每回合都擲不進；夾擊一場只發動一次）
    [Fact]
    public void A_roll_after_the_strike_lands_consumes_one_random_number()
    {
        var with = new ScriptedRandom(0.5);
        var without = new ScriptedRandom(0.5);

        Run([Pouncer(true)], Pet(26), with);
        Run([Pouncer(false)], Pet(26), without);

        Assert.Equal(without.Consumed + 1, with.Consumed);
    }

    // 規格「No roll after a miss」：全部擲 0.99，這一下沒打中
    [Fact]
    public void No_roll_after_a_miss()
    {
        var with = new ScriptedRandom(0.99);
        var without = new ScriptedRandom(0.99);

        Run([Pouncer(true)], Pet(26), with);
        Run([Pouncer(false)], Pet(26), without);

        Assert.Equal(without.Consumed, with.Consumed);
    }

    // 規格「No roll after the monster falls」：怪物 HP 5，這一下打倒牠
    [Fact]
    public void No_roll_after_the_monster_falls()
    {
        var with = new ScriptedRandom(0.5);
        var without = new ScriptedRandom(0.5);

        var outcome = Run([Pouncer(true)], Pet(26), with, monster: Monster(healthPoints: 5));
        Run([Pouncer(false)], Pet(26), without, monster: Monster(healthPoints: 5));

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is PetEnterEvent);
        Assert.Equal(CombatSide.Player, outcome.Winner);
    }

    // 寵物已在場時什麼都不做、不擲骰：寵物步驟就進場（登場率 100），夾擊打中後的登場不擲
    [Fact]
    public void A_pet_on_the_field_is_not_rolled_for()
    {
        var with = new ScriptedRandom(0.5);
        var without = new ScriptedRandom(0.5);

        var outcome = Run([Pouncer(true)], Pet(100), with);
        Run([Pouncer(false)], Pet(100), without);

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.Single(outcome.Events.OfType<PetEnterEvent>());
    }

    // 規格 pet-combat「A pet brought in by a skill acts in that round」與「A pet brought in by a skill becomes the target」、battle-turn-flow「A pet called in the support phase acts in that round」：
    // 寵物每回合寵物步驟都擲不進（登場率 26），主角第 1 回合挨打、第 2 回合 HP 不滿時呼喚發動：
    // 登場事件緊接在呼喚之後、HP 全滿；寵物第 2 回合施放、出手；怪物第 2 回合的每一下都打寵物
    [Fact]
    public void A_pet_brought_in_by_a_skill_acts_in_that_round()
    {
        var howl = new EquippedSkill(new SkillDefinition("howl", "嚎叫", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [Always], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 1)])]) { Role = SkillRole.Support }, 1, 8);

        var outcome = Run([Caller(new SkillCondition(SkillConditionKind.HitPointsBelow, 100))], Pet(26, [howl]), new ScriptedRandom(0.5));

        var events = Round(outcome, 2);
        var cast = events.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "call" });
        Assert.Equal((100_000, 100_000), Assert.IsType<PetEnterEvent>(events[cast + 1]) is var entered ? (entered.HealthPoints, entered.MaxHealthPoints) : default);
        Assert.Contains(events.Skip(cast + 2), battleEvent => battleEvent is SkillEvent { SkillId: "howl", Caster: CombatSide.Pet });
        Assert.Contains(events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
        Assert.All(events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster), attack => Assert.Equal(CombatSide.Pet, attack.Target));
    }

    // 規格 pet-combat「A pet brought in during the hero's action」：怪物先攻，寵物步驟擲 0.99 沒進場（登場率 60），夾擊打中後擲進場：
    // 怪物這回合的出手打主角，登場事件接在主角的攻擊事件後，寵物緊接著出手，怪物回合結束的技能落在寵物身上
    [Fact]
    public void A_pet_brought_in_during_the_heros_action()
    {
        var curse = new EquippedSkill(new SkillDefinition("curse", "詛咒", SkillType.Active, SkillTiming.RoundEnd, "",
            [new SkillLevel(1, 0, 200, [Always], [], [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -10, null, null, Rounds: 2)])]) { Role = SkillRole.Support }, 1, 1);

        var events = Round(Run([Pouncer(true)], Pet(60), new ScriptedRandom(0.5, 0.99), monsterSkills: [curse]), 1);

        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        Assert.All(events.Take(heroAttack).OfType<AttackEvent>(), attack => Assert.Equal((CombatSide.Monster, CombatSide.Player), (attack.Attacker, attack.Target)));
        Assert.IsType<PetEnterEvent>(events[heroAttack + 1]);
        Assert.Equal(CombatSide.Pet, events.Skip(heroAttack + 2).OfType<AttackEvent>().First().Attacker);
        Assert.Equal(CombatSide.Pet, events.OfType<SkillEvent>().Single(skillEvent => skillEvent.SkillId == "curse").Opponent);
    }

    // 主角先攻時，夾擊擲進場之後怪物這回合的出手都打寵物
    [Fact]
    public void After_the_heros_action_the_monster_hits_the_pet()
    {
        var events = Round(Run([Pouncer(true)], Pet(60), new ScriptedRandom(0.5, 0.99), hero: Hero(agility: 1000), monster: Monster(agility: 10)), 1);

        var monsterAttacks = events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.NotEmpty(monsterAttacks);
        Assert.All(monsterAttacks, attack => Assert.Equal(CombatSide.Pet, attack.Target));
    }
}
