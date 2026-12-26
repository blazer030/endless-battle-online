using System.Text.Json.Nodes;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Skills;

// 怪物與武器的發動率取代技能的 Chance 條件（spec monster-skills）；rand(1,100) = ⌊v×100⌋ + 1
public class SkillActivationRateTests
{
    private static readonly SkillEffect Effect = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 5, null, null, Rounds: 0);

    private static CombatantState Combatant(int hp = 1000) =>
        new(hp, MaxHealthPoints: 1000, ManaPoints: 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(0), PhysicalArmor: 50, MagicArmor: 50, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static SkillDefinition Skill(IReadOnlyList<SkillCondition> conditions, params SkillEffect[] effects) =>
        new("skill", "技能", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, conditions, [], effects)]);

    private static SkillCaster Caster(SkillDefinition skill, CombatantState combatant) => new(combatant, [new EquippedSkill(skill, 1, 1)]);

    [Theory]
    [InlineData(0.09, 1)]
    [InlineData(0.10, 0)]
    public void WithActivationRate_ReplacesChance(double roll, int expectedCasts)
    {
        // 爆氣第 2 級 Chance 50，怪物發動率 10：擲 10 發動、擲 11 不發動
        var skill = Skill([new SkillCondition(SkillConditionKind.Chance, 50)], Effect).WithActivationRate(10);

        var casts = Caster(skill, Combatant()).CastBeforeAttack(1000, 100, new ScriptedRandom(roll));

        Assert.Equal(expectedCasts, casts.Count);
    }

    [Fact]
    public void WithActivationRate_ReplacesEveryChanceAtEveryLevel()
    {
        SkillLevel Level(int level) => new(level, 0, 0,
            [new SkillCondition(SkillConditionKind.Chance, 40), new SkillCondition(SkillConditionKind.Chance, 60)], [], [Effect]);
        var skill = new SkillDefinition("skill", "技能", SkillType.Active, SkillTiming.BeforeAttack, "", [Level(1), Level(2)]).WithActivationRate(10);

        Assert.All(skill.Levels, level => Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 10)], level.Conditions));
    }

    [Fact]
    public void WithActivationRate_KeepsOtherConditions()
    {
        // 條件 HitPointsBelow 50、Chance 40，發動率 100：HP 60% 不發動、40% 發動
        var skill = Skill([new SkillCondition(SkillConditionKind.HitPointsBelow, 50), new SkillCondition(SkillConditionKind.Chance, 40)], Effect)
            .WithActivationRate(100);

        Assert.Empty(Caster(skill, Combatant()).CastBeforeAttack(600, 100, new ScriptedRandom(0.0)));
        Assert.Single(Caster(skill, Combatant()).CastBeforeAttack(400, 100, new ScriptedRandom(0.0)));
    }

    [Theory]
    [InlineData(0.11, 1)]
    [InlineData(0.12, 0)]
    public void WithActivationRate_AlwaysOnSkillRollsTheRate(double roll, int expectedCasts)
    {
        // 燃燒魔力常駐沒有條件，發動率 12：擲 12 發動、擲 13 不發動
        var skill = Skill([], new ReduceSkillPointsEffect(40, null, Rounds: 0)).WithActivationRate(12);

        var casts = Caster(skill, Combatant()).CastBeforeAttack(1000, 100, new ScriptedRandom(roll), opponentManaPoints: 100);

        Assert.False(skill.IsAlwaysOn);
        Assert.Equal(expectedCasts, casts.Count);
    }

    [Fact]
    public void WithActivationRate_EffectChanceStillRolls()
    {
        // 暈擊第 2 級 Stun 機率 6、怪物發動率 10：擲 10 發動；玩家出手前擲 7，沒有暈眩
        var stun = new EquippedSkill(Skill([new SkillCondition(SkillConditionKind.Chance, 50)], new StunEffect(6, Rounds: 1)).WithActivationRate(10), 1, 1);

        var outcome = WogBattle.Run(Combatant(), Combatant(), [], null, new ScriptedRandom(0.99, 0.09, 0.0, 0.06), null, monsterSkills: [stun]);

        Assert.Single(outcome.Events.OfType<SkillEvent>().Take(1));
        Assert.False(outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Stunned);
    }

    private static readonly SkillDefinition Burst = new("burst", "爆氣", SkillType.Active, SkillTiming.BeforeAttack, "",
    [
        new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 40)], [new SkillCost(SkillCostKind.SkillPoints, 2)], [Effect]),
        new SkillLevel(2, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 50)],
            [new SkillCost(SkillCostKind.SkillPoints, 4), new SkillCost(SkillCostKind.HitPoints, 10)], [Effect]),
    ]);

    private static SkillDefinition? FindSkill(string id) => id == Burst.Id ? Burst : null;

    [Fact]
    public void Load_EquippedWeaponSkill_IsAddedInWeaponSlot()
    {
        var other = new EquippedSkill(Skill([new SkillCondition(SkillConditionKind.Chance, 40)], Effect), 1, 1);

        var skills = SkillLoadout.WithWeaponSkill([other], new WeaponSkillSpec("burst", 2, 12), FindSkill);

        Assert.Equal(2, skills.Count);
        var weapon = skills[1];
        Assert.Equal((SkillLoadout.WeaponSlot, 2), (weapon.Slot, weapon.Level));
        Assert.Equal(6, SkillLoadout.WeaponSlot);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 12)], weapon.Skill.LevelAt(2).Conditions);
        // SP 不扣，其他消耗照舊
        Assert.Equal([new SkillCost(SkillCostKind.HitPoints, 10)], weapon.Skill.LevelAt(2).Costs);
    }

    [Fact]
    public void Load_UnequippedWeapon_AddsNoSkill()
    {
        var other = new EquippedSkill(Burst, 1, 1);

        Assert.Equal([other], SkillLoadout.WithWeaponSkill([other], null, FindSkill));
    }

    [Fact]
    public void Load_SameSkillInSlot_TakesPriority()
    {
        var inSlot = new EquippedSkill(Burst, 2, 1);

        Assert.Equal([inSlot], SkillLoadout.WithWeaponSkill([inSlot], new WeaponSkillSpec("burst", 1, 12), FindSkill));
    }

    [Fact]
    public void Run_WeaponSkill_ActivatesWithoutSp()
    {
        // 爆氣第 2 級，武器發動率 12，SP 0、沒學過：擲 12 發動，消耗 SP 0
        var skills = SkillLoadout.WithWeaponSkill([], new WeaponSkillSpec("burst", 2, 12), FindSkill);

        var cast = Assert.Single(new SkillCaster(Combatant(), skills).CastBeforeAttack(1000, 0, new ScriptedRandom(0.11)));

        Assert.Equal((2, 0, 0), (cast.Equipped.Level, cast.ManaPointsCost, cast.ManaPointsAfter));
    }

    // 規格 skill-effects「Changing the activation chance of skills」：怪物的發動率與武器技能的發動率就是 Chance 條件，一起乘。
    // 對手讓這一方 −50：怪物發動率 40 擲 20 發動、21 不發動；武器發動率 12 擲 6 發動、7 不發動
    [Theory]
    [InlineData(false, 0.195, 1)]
    [InlineData(false, 0.205, 0)]
    [InlineData(true, 0.055, 1)]
    [InlineData(true, 0.065, 0)]
    public void A_monsters_activation_rate_and_a_weapon_skills_rate_are_scaled(bool weapon, double roll, int expectedCasts)
    {
        IReadOnlyList<EquippedSkill> skills = weapon
            ? SkillLoadout.WithWeaponSkill([], new WeaponSkillSpec("burst", 2, 12), FindSkill)
            : [new EquippedSkill(Skill([new SkillCondition(SkillConditionKind.Chance, 50)], Effect).WithActivationRate(40), 1, 1)];
        var caster = new SkillCaster(Combatant(), skills) { OpponentSkillActivationChance = () => 0.5 };

        Assert.Equal(expectedCasts, caster.CastBeforeAttack(1000, 100, new ScriptedRandom(roll)).Count);
    }

    // 規格 battle-turn-flow「Existing skills carry a provisional role and cooldown」：怪物與武器帶的技能沿用技能本身的類型與冷卻，
    // 只有發動率取代機率（測試內容）。測試亡靈的爆氣（發動率 10）是輔助技能，換成連擊、發動率 25 的測試爆氣刃是攻擊技能
    [Fact]
    public void Monster_and_weapon_skills_take_the_role_of_the_skill_they_name()
    {
        var content = EditedTestContent.Load(("items.json", file =>
            file["items"]!.AsArray().Single(item => (string?)item!["id"] == "test-burst-blade")!["weaponSkill"] = new JsonObject { ["skillId"] = "combo", ["level"] = 2, ["rate"] = 25 }));
        var monsterSkill = Assert.Single(content.GetMonster("test-wraith").Skills);
        var weaponSkill = Assert.Single(SkillLoadout.WithWeaponSkill([], content.GetItem("test-burst-blade").WeaponSkill, content.GetSkill));

        foreach (var (equipped, role, rate) in new[] { (monsterSkill, SkillRole.Support, 10), (weaponSkill, SkillRole.Attack, 25) })
        {
            var named = content.GetSkill(equipped.Skill.Id);
            Assert.Equal((role, role), (named.Role, equipped.Skill.Role));
            Assert.Equal(named.Levels.Select(level => level.Cooldown), equipped.Skill.Levels.Select(level => level.Cooldown));
            Assert.All(equipped.Skill.Levels, level => Assert.Equal(rate, level.Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent));
        }
    }
}
