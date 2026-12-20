using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The elemental swordsman parts work for both sides」。雙方暴擊值 0、護甲 0、命中 100；擲 0.5 時主角先攻
public class ElementalSwordsmanPartsForMonstersTests
{
    private static CombatantState Fighter(int physical = 100, int element = 0, int skillPoints = 100) =>
        new(100_000, 100_000, skillPoints, 100, Damage.Fixed(physical), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: element, Strength: 20, Intelligence: 20)
        {
            EntryRatings = new BattleRatings(Hit: 100, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
                PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0),
        };

    private static EquippedSkill AlwaysOn(string id, SkillEffect effect, int slot = 1) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, slot);

    private static EquippedSkill Support(string id, SkillCondition condition, SkillEffect effect, int slot = 1, SkillCost[]? costs = null) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 40, [condition], costs ?? [], [effect])])
            { Role = SkillRole.Support }, 1, slot);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static readonly EquippedSkill Initiative = AlwaysOn("initiative", new ActsFirstEffect(), slot: 8);

    private static IEnumerable<AttackEvent> HitsBy(BattleOutcome outcome, CombatSide attacker) =>
        outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker && !attack.Stunned);

    [Fact]
    public void A_monster_strengthens_its_next_hit()
    {
        var monsterSkills = new[] { Support("monster-focus", Always, new NextHitEffect(50, AlwaysCritical: false)) };

        var outcome = WogBattle.Run(Fighter(physical: 0), Fighter(), [Initiative], null, new ScriptedRandom(0.5), null, monsterSkills: monsterSkills);

        Assert.Equal([150, 100], HitsBy(outcome, CombatSide.Monster).Take(2).Select(attack => attack.Damage));
    }

    // 怪物屬性 2（水）的常駐隨機防禦屬性擲到 6（毒）：主角的攻擊屬性地打毒是 0.8（沒擲的話地打水是 1.2）
    [Fact]
    public void A_monster_rolls_its_defense_element_against_a_players_fixed_attack_element()
    {
        var random = new ElementRolls(0.5, 6);

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0, element: 2), [Initiative, AlwaysOn("blade", new AttackElementEffect(new FixedElement(1), 0))], null, random, null,
            monsterSkills: [AlwaysOn("monster-guard", new DefenseElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0))]);

        Assert.Equal(0.8, HitsBy(outcome, CombatSide.Player).First().ElementMultiplier);
    }

    // 怪物 SP 30／100：SP 低於 30 的技能排在前面，第 1 回合 30 不發動；排在後面、每回合耗 1 SP 的技能把 SP 降到 29，第 2 回合才發動
    [Fact]
    public void A_monster_waits_for_low_skill_points()
    {
        EquippedSkill[] monsterSkills =
        [
            Support("monster-low", new SkillCondition(SkillConditionKind.SkillPointsBelow, 30), new NextHitEffect(50, AlwaysCritical: false), slot: 1),
            new(new SkillDefinition("monster-drain", "monster-drain", SkillType.Active, SkillTiming.BeforeAttack, "",
                [new SkillLevel(1, 0, 0, [Always], [new SkillCost(SkillCostKind.SkillPoints, 1)], [new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRating, 1, null, null, 1)])])
                { Role = SkillRole.Support }, 1, 2),
        ];

        var outcome = WogBattle.Run(Fighter(physical: 0), Fighter(skillPoints: 30), [Initiative], null, new ScriptedRandom(0.5), null, monsterSkills: monsterSkills);

        Assert.Equal([2], RoundsOf(outcome, "monster-low").Take(1));
    }

    // 寵物的輔助技能下一擊 +30%：主角的一下不加（100）、寵物接著的一下加（50 → 65）
    [Fact]
    public void A_pets_next_hit()
    {
        var pet = new BattlePet("小白", Fighter(physical: 50), [Support("pet-focus", Always, new NextHitEffect(30, AlwaysCritical: false))], EntryPercent: 100);

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0), [Initiative], null, new ScriptedRandom(0.5), pet);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>()
            .Where(attack => attack.Attacker != CombatSide.Monster);
        Assert.Equal([(CombatSide.Player, 100), (CombatSide.Pet, 65)], firstRound.Select(attack => (attack.Attacker, attack.Damage)));
    }

    // 主角、在場的寵物、怪物都有隨機屬性：寵物排除劣勢、對怪物（水）擲，五個候選；順序是主角、寵物、怪物
    [Fact]
    public void A_pet_rolls_against_the_monster()
    {
        var random = new ElementRolls(0.5);
        var pet = new BattlePet("小白", Fighter(physical: 0), [AlwaysOn("pet-guard", new DefenseElementEffect(new RandomElement(ExcludeDisadvantaged: true), 0))], EntryPercent: 100);

        WogBattle.Run(Fighter(physical: 0), Fighter(physical: 0, element: 2), [AlwaysOn("blade", new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0))], null, random, pet,
            monsterSkills: [AlwaysOn("monster-blade", new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0))]);

        Assert.Equal([6, 5, 6], random.Candidates.Take(3));
    }

    // 寵物不在場（進場機率 0）就不擲：第 1 回合只有主角、怪物兩次，各六個候選
    [Fact]
    public void A_pet_off_the_field_does_not_roll()
    {
        var random = new ElementRolls(0.5);
        var pet = new BattlePet("小白", Fighter(physical: 0), [AlwaysOn("pet-guard", new DefenseElementEffect(new RandomElement(ExcludeDisadvantaged: true), 0))], EntryPercent: 0);

        WogBattle.Run(Fighter(physical: 0), Fighter(physical: 0, element: 2), [AlwaysOn("blade", new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0))], null, random, pet,
            monsterSkills: [AlwaysOn("monster-blade", new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0))]);

        Assert.Equal([6, 6], random.Candidates.Take(2));
    }

    // 排除劣勢看對手進戰鬥時的屬性，不看對手技能給的屬性：怪物水（2）、常駐防禦屬性固定成火（3）。
    // 主角的攻擊屬性照水排除火 → 候選 地水木風毒，擲第 3 個是木；木打火是 0.8（照火排除的話第 3 個是火，打火是 1.0）
    [Fact]
    public void The_exclusion_looks_at_the_opponents_own_element()
    {
        var random = new ElementRolls(0.5, 3);

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0, element: 2), [Initiative, AlwaysOn("blade", new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: true), 0))], null, random, null,
            monsterSkills: [AlwaysOn("monster-guard", new DefenseElementEffect(new FixedElement(3), 0))]);

        Assert.Equal(5, random.Candidates[0]);
        Assert.Equal(0.8, HitsBy(outcome, CombatSide.Player).First().ElementMultiplier);
    }

    // 技能事件所在的回合
    private static IEnumerable<int> RoundsOf(BattleOutcome outcome, string skillId)
    {
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent skill && skill.SkillId == skillId)
            {
                yield return round;
            }
        }
    }
}
