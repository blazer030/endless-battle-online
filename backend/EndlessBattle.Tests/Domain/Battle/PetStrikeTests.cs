using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「A pet that acts casts and strikes as a combatant of its own」。
// 寵物登場率 100：第 1 回合的寵物步驟必登場、當回合有動；滿 HP 之後的活力也是 100%
public class PetStrikeTests
{
    private static CombatantState Player(int at = 30, int hp = 1000) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: at, Intelligence: 10);

    private static CombatantState Monster(int hp = 5000, int armor = 0) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(20), null, armor, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    private static BattlePet Pet(int at = 15, params EquippedSkill[] skills) =>
        new("小白", new CombatantState(228, 228, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10),
            skills, EntryPercent: 100);

    private static BattleOutcome Run(CombatantState player, CombatantState monster, BattlePet pet, double fallback) =>
        WogBattle.Run(player, monster, [], null, new ScriptedRandom(fallback), pet: null, battlePet: pet);

    private static IEnumerable<CombatSide> FirstRoundAttackers(BattleOutcome outcome) =>
        outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>().Select(attack => attack.Attacker);

    // 全部擲 0.0：玩家先攻
    [Fact]
    public void Order_when_our_side_attacks_first() =>
        Assert.Equal([CombatSide.Player, CombatSide.Pet, CombatSide.Monster], FirstRoundAttackers(Run(Player(), Monster(), Pet(), fallback: 0.0)));

    // 全部擲 0.99：登場率 100 仍登場，先攻擲不到、怪物先攻
    [Fact]
    public void Order_when_the_monster_attacks_first() =>
        Assert.Equal([CombatSide.Monster, CombatSide.Player, CombatSide.Pet], FirstRoundAttackers(Run(Player(), Monster(), Pet(), fallback: 0.99)));

    [Fact]
    public void Pet_uses_its_species_attack_skill_with_three_strikes()
    {
        var skill = new EquippedSkill(new SkillDefinition("bite", "連咬", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 3, DamageType.Physical, JudgedAs: null)] }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = Run(Player(), Monster(), Pet(15, skill), fallback: 0.0);

        var petEvents = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 })
            .Where(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet } or AttackEvent { Attacker: CombatSide.Pet })
            .ToList();
        Assert.Equal(4, petEvents.Count);
        Assert.Equal("bite", Assert.IsType<SkillEvent>(petEvents[0]).SkillId);
        Assert.All(petEvents.Skip(1), battleEvent => Assert.Equal(CombatSide.Monster, Assert.IsType<AttackEvent>(battleEvent).Target));
    }

    // 全部擲 0.5：命中（50 < 70）、不暴擊（50 ≥ 20），固定傷害 100 被護甲 100 減半
    [Fact]
    public void Pet_hit_of_100_against_armor_100_deals_50()
    {
        var outcome = Run(Player(), Monster(armor: 100), Pet(at: 100), fallback: 0.5);

        var petHit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Pet);
        Assert.Equal(50, petHit.Damage);
    }

    // 玩家先攻一擊打倒怪物：寵物不出手、戰鬥勝利
    [Fact]
    public void Pet_does_not_strike_after_the_hero_wins()
    {
        var outcome = Run(Player(at: 100), Monster(hp: 10), Pet(), fallback: 0.0);

        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
    }
}
