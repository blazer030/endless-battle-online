using System.Text.Json.Nodes;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 monster-skills「Skill parts act for a monster caster」的「A draining magic strike heals the monster」「A resisted draining magic strike heals from the halved damage」：魔法出手回復造成傷害一部分的 HP（魔法必中，被魔法抵抗減半時照減半後的傷害算），
// 內容由測試自己組（測試寒狼帶一招只有這種出手的技能），由怪物施放
public class MonsterMagicDrainTests
{
    private static IReadOnlyList<EquippedSkill> WolfSkills() => EditedTestContent.Load(
        ("skills.json", content => content["skills"]!.AsArray().Add(JsonNode.Parse("""
            {"id": "wolf-strike", "name": "測試狼擊", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "", "maxLevel": 1, "levels": [
                {"level": 1, "money": 0, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [{"kind": "SkillPoints", "amount": 10}], "effects": [], "strikes": [
                    {"source": "MagicDamage", "percent": 120, "damageType": "Magic", "onHit": [{"kind": "Restore", "resource": "HitPoints", "percentOfDamage": 30, "rounds": 0}]}]}]}
            """))),
        ("monster-skills.json", content => content["monsterSkills"]!.AsArray().Add(JsonNode.Parse("""{"monsterId": "test-wolf", "skillId": "wolf-strike", "level": 1, "rate": 100}"""))))
        .GetMonster("test-wolf").Skills;

    private static BattleRatings Ratings(int magicResistance) => new(Hit: 1000, Evasion: 1000, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: magicResistance, StatusResistance: 0);

    // 第 1 回合的事件；怪物敏捷高、先出手，魔法傷害固定 167
    private static List<BattleEvent> FirstRound(int heroMagicResistance, int wolfHitPoints, double roll)
    {
        var hero = new CombatantState(1_000_000, 1_000_000, 0, 0, Damage.Fixed(1), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(heroMagicResistance) };
        var wolf = new CombatantState(wolfHitPoints, 1_000_000, 100, 100, null, Damage.Fixed(167), PhysicalArmor: 0, MagicArmor: 0, Agility: 1000, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(magicResistance: 0) };
        return [.. WogBattle.Run(hero, wolf, [], potions: null, new ScriptedRandom(roll), pet: null, monsterSkills: WolfSkills()).Events
            .SkipWhile(battleEvent => battleEvent is not RoundEvent).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];
    }

    private static AttackEvent[] WolfAttacks(IEnumerable<BattleEvent> events) => [.. events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster)];

    private static int Healed(IEnumerable<BattleEvent> events) => events.OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Monster).Sum(cast => cast.Heal);

    // 167 × 120% 打 200、回 30% → 60；只少 10 點時補到滿為止
    [Theory]
    [InlineData(500_000, 60)]
    [InlineData(999_990, 10)]
    public void Draining_magic_strike_heals_the_monster(int hitPoints, int healed)
    {
        var round = FirstRound(heroMagicResistance: 0, hitPoints, roll: 0.5);

        Assert.Equal(200, WolfAttacks(round)[0].Damage);
        Assert.Equal(healed, Healed(round));
    }

    [Fact]
    public void Draining_magic_strike_that_is_resisted_heals_from_the_halved_damage()
    {
        var round = FirstRound(heroMagicResistance: 1_000_000, wolfHitPoints: 500_000, roll: 0);

        Assert.Equal(100, WolfAttacks(round)[0].Damage);
        Assert.Equal(30, Healed(round));
    }
}
