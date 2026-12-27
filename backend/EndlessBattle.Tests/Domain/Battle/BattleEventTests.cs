using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「Battle events report the pet」：攻擊事件帶攻方與被打的一方
public class BattleEventTests
{
    private static CombatantState Player() =>
        new(100, 100, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(100), Damage.Part(0), 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10);

    private static CombatantState Monster() =>
        new(100, 100, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(0), Damage.Part(0), 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 先攻 0.805 → 怪物先、擲 0.99 落空；玩家命中 0.0、暴擊 0.99 不中、傷害 0.5 → 100 擊倒
    [Fact]
    public void Player_and_monster_attacks_name_their_target()
    {
        var outcome = WogBattle.Run(Player(), Monster(), new ScriptedRandom(0.99, 0.805, 0.99, 0.0, 0.99, 0.5));

        var attacks = outcome.Events.OfType<AttackEvent>().Select(attack => (attack.Attacker, attack.Target)).ToList();
        Assert.Equal([(CombatSide.Monster, CombatSide.Player), (CombatSide.Player, CombatSide.Monster)], attacks);
    }

    // 機率 100、冷卻 10（整場只發動一次）
    private static EquippedSkill Skill(string id, SkillRole role, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]) { Role = role }, 1, slot);

    // 規格 game-api-contract「Skill events carry the skill's role」：發動與持續傷害的結算、玩家與怪物都帶內容的 role
    [Fact]
    public void Skill_events_carry_the_role_of_the_skill()
    {
        var damageOverTime = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.1)], Rounds: 3);
        var playerSkills = new[]
        {
            Skill("poison", SkillRole.Attack, 1, damageOverTime),
            Skill("burst", SkillRole.Support, 2, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, 3)),
        };

        var outcome = WogBattle.Run(
            (Player() with { HealthPoints = 1000, MaxHealthPoints = 1000 }).WithoutStatusResistance(), (Monster() with { HealthPoints = 1000, MaxHealthPoints = 1000 }).WithoutStatusResistance(), playerSkills, null, new ScriptedRandom(0.99), null, monsterSkills: [Skill("venom", SkillRole.Attack, 1, damageOverTime)]);

        var roles = outcome.Events.OfType<SkillEvent>().Select(skill => (skill.Caster, skill.SkillId, skill.Lasting, skill.Role)).Distinct().ToList();
        Assert.Contains((CombatSide.Player, "poison", false, SkillRole.Attack), roles);
        Assert.Contains((CombatSide.Player, "poison", true, SkillRole.Attack), roles);
        Assert.Contains((CombatSide.Player, "burst", false, SkillRole.Support), roles);
        Assert.Contains((CombatSide.Monster, "venom", false, SkillRole.Attack), roles);
        Assert.Contains((CombatSide.Monster, "venom", true, SkillRole.Attack), roles);
    }
}
