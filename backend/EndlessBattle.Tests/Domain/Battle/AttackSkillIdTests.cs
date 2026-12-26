using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 game-api-contract「Attack events name the skill that struck」。
// 三方戰鬥值相同、護甲 0，擲 0.5 時都打中、不暴擊；主角先攻
public class AttackSkillIdTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Combatant(int agility) =>
        new(100_000, 100_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings };

    private static SkillStrike Strike(int hits = 1) => new(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null);

    // 第 1 回合就發動、冷卻很長，之後都是普通攻擊
    private static EquippedSkill Skill(string id, SkillRole role, SkillTiming timing = SkillTiming.BeforeAttack, SkillType type = SkillType.Active, SkillStrike[]? strikes = null, int? delay = null,
        params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, type, timing, "",
            [new SkillLevel(1, 0, type == SkillType.Active ? 200 : 0, type == SkillType.Active ? [new SkillCondition(SkillConditionKind.Chance, 100)] : [], [], effects)
                { Strikes = strikes ?? [], StrikeDelayRounds = delay }]) { Role = role }, 1, 1);

    private static BattlePet Pet() => new("小白", Combatant(agility: 10), [], EntryPercent: 100);

    private static List<BattleEvent> Round(int round, EquippedSkill[] skills, EquippedSkill[]? monsterSkills = null, BattlePet? pet = null) =>
        [.. WogBattle.Run(Combatant(agility: 1000), Combatant(agility: 10), skills, null, new ScriptedRandom(0.5), pet, monsterSkills: monsterSkills)
            .Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static IEnumerable<string?> SkillIds(IEnumerable<BattleEvent> events, CombatSide attacker) =>
        events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker).Select(attack => attack.SkillId);

    [Fact]
    public void Every_strike_of_an_attack_skill_names_it()
    {
        var combo = Skill("combo", SkillRole.Attack, strikes: [Strike(hits: 3)]);

        Assert.Equal(["combo", "combo", "combo"], SkillIds(Round(1, [combo]), CombatSide.Player));
    }

    [Fact]
    public void A_normal_attack_names_no_skill()
    {
        var combo = Skill("combo", SkillRole.Attack, strikes: [Strike(hits: 3)]);

        Assert.Equal([null], SkillIds(Round(2, [combo]), CombatSide.Player));
    }

    // 加強這次普通攻擊的攻擊技能
    [Fact]
    public void A_normal_attack_strengthened_by_an_attack_skill_names_it()
    {
        var heavy = Skill("heavy", SkillRole.Attack, effects: new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 100, null, null, Rounds: 1));

        Assert.Equal(["heavy"], SkillIds(Round(1, [heavy]), CombatSide.Player));
    }

    [Fact]
    public void A_normal_attack_after_a_support_skill_names_no_skill()
    {
        var rage = Skill("rage", SkillRole.Support, effects: new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 100, null, null, Rounds: 1));
        var events = Round(1, [rage]);

        Assert.Contains(events, battleEvent => battleEvent is SkillEvent { SkillId: "rage" });
        Assert.Equal([null], SkillIds(events, CombatSide.Player));
    }

    [Fact]
    public void A_monsters_skill_strike_names_it()
    {
        var bite = Skill("bite", SkillRole.Attack, strikes: [Strike()]);

        Assert.Equal(["bite"], SkillIds(Round(1, [], [bite]), CombatSide.Monster));
    }

    // 發動的那一回合照打普通攻擊，落下的那一下才是這一招
    [Fact]
    public void A_delayed_strike_names_its_skill_when_it_lands()
    {
        var meteor = Skill("meteor", SkillRole.Attack, strikes: [Strike()], delay: 2);

        Assert.Equal([null], SkillIds(Round(1, [meteor]), CombatSide.Player));
        Assert.Equal(["meteor", null], SkillIds(Round(3, [meteor]), CombatSide.Player));
    }

    [Fact]
    public void A_follow_up_strike_names_its_skill()
    {
        var echo = Skill("echo", SkillRole.Support, SkillTiming.AfterNormalAttackHit, SkillType.Passive, [Strike()]);

        Assert.Equal([null, "echo"], SkillIds(Round(1, [echo]), CombatSide.Player));
    }

    // 主角的技能讓寵物補的一下；寵物自己的出手不是
    [Fact]
    public void The_pets_added_hit_names_the_heros_skill()
    {
        var pounce = Skill("pounce", SkillRole.Attack, strikes: [Strike()], effects: new PetAssistEffect(80));

        Assert.Equal(["pounce", null], SkillIds(Round(1, [pounce], pet: Pet()), CombatSide.Pet));
    }

    [Fact]
    public void A_stunned_attack_names_no_skill()
    {
        var stun = Skill("stun", SkillRole.Support, effects: new StunEffect(100, Rounds: 1));
        var bite = Skill("bite", SkillRole.Attack, strikes: [Strike()]);

        var attack = Round(1, [stun], [bite]).OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Monster);
        Assert.Equal((true, null), (attack.Stunned, attack.SkillId));
    }

    [Fact]
    public void Attacks_of_different_skills_are_not_equal()
    {
        var attack = TestAttacks.One(0, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 10, elementMultiplier: 1.0, targetHealthPointsAfter: 0);

        Assert.NotEqual(attack with { SkillId = "combo" }, attack);
        Assert.Equal(attack with { SkillId = "combo" }, attack with { SkillId = "combo" });
    }
}
