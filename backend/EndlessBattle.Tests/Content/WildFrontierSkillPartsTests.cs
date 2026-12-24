using System.Text.Json.Nodes;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 wild-frontier-monsters「Monster skills can drain, stun with a physical strike and strike three times」：
// 三種怪物還沒用過的寫法，內容由測試自己組（測試寒狼帶一招只有一種出手的技能），由怪物施放
public class WildFrontierSkillPartsTests
{
    private const string Drain = """{"source": "MagicDamage", "percent": 120, "damageType": "Magic", "onHit": [{"kind": "Restore", "resource": "HitPoints", "percentOfDamage": 30, "rounds": 0}]}""";

    private const string Stun = """{"source": "PhysicalDamage", "percent": 110, "damageType": "Physical", "onHit": [{"kind": "Stun", "chance": 100, "rounds": 1}]}""";

    private const string Triple = """{"source": "PhysicalDamage", "percent": 45, "hits": 3, "damageType": "Physical"}""";

    private static IReadOnlyList<EquippedSkill> WolfSkills(string strike) => EditedTestContent.Load(
        ("skills.json", content => content["skills"]!.AsArray().Add(JsonNode.Parse($$"""
            {"id": "wolf-strike", "name": "測試狼擊", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "", "maxLevel": 1, "levels": [
                {"level": 1, "money": 0, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [{"kind": "SkillPoints", "amount": 10}], "effects": [], "strikes": [{{strike}}]}]}
            """))),
        ("monster-skills.json", content => content["monsterSkills"]!.AsArray().Add(JsonNode.Parse("""{"monsterId": "test-wolf", "skillId": "wolf-strike", "level": 1, "rate": 100}"""))))
        .GetMonster("test-wolf").Skills;

    private static BattleRatings Ratings(int hit, int evasion) => new(Hit: hit, Evasion: evasion, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Hero(int evasion = 0) =>
        new(1_000_000, 1_000_000, 0, 0, Damage.Fixed(1), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(hit: 0, evasion) };

    private static CombatantState Wolf(DamageRange? physical, DamageRange? magic, int hitPoints = 500_000, int hit = 1000) =>
        new(hitPoints, 1_000_000, 100, 100, physical, magic, PhysicalArmor: 0, MagicArmor: 0, Agility: 1000, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(hit, evasion: 1000) };

    // 第 1 回合的事件；怪物敏捷高，先出手
    private static List<BattleEvent> FirstRound(string strike, CombatantState hero, CombatantState wolf, double roll = 0.5) =>
        [.. WogBattle.Run(hero, wolf, [], supply: null, new ScriptedRandom(roll), pet: null, monsterSkills: WolfSkills(strike)).Events
            .SkipWhile(battleEvent => battleEvent is not RoundEvent).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static AttackEvent[] Attacks(IEnumerable<BattleEvent> events, CombatSide side) => [.. events.OfType<AttackEvent>().Where(attack => attack.Attacker == side)];

    private static int Healed(IEnumerable<BattleEvent> events) => events.OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Monster).Sum(cast => cast.Heal);

    // 167 × 120% 打 200、回 30% → 60；只少 10 點時補到滿為止
    [Theory]
    [InlineData(500_000, 60)]
    [InlineData(999_990, 10)]
    public void Draining_strike_heals_the_monster(int hitPoints, int healed)
    {
        var round = FirstRound(Drain, Hero(), Wolf(null, Damage.Fixed(167), hitPoints));

        Assert.Equal(200, Attacks(round, CombatSide.Monster)[0].Damage);
        Assert.Equal(healed, Healed(round));
    }

    // 魔法的一下一定命中（規格 combat-formulas），沒打中的情況用同樣寫法的物理出手驗
    [Fact]
    public void Draining_strike_that_misses_heals_nothing()
    {
        var round = FirstRound(Drain.Replace("Magic", "Physical", StringComparison.Ordinal), Hero(evasion: 1000), Wolf(Damage.Fixed(167), null, hit: 0), roll: 0.99);

        Assert.Contains(round, battleEvent => battleEvent is SkillEvent { SkillId: "wolf-strike", Caster: CombatSide.Monster });
        Assert.All(Attacks(round, CombatSide.Monster), attack => Assert.Equal(0, attack.Damage));
        Assert.Equal(0, Healed(round));
    }

    // 暈眩 1 回合：同一回合後出手的主角少出手一次，下一回合照常
    [Fact]
    public void Physical_strike_stuns()
    {
        var events = WogBattle.Run(Hero(), Wolf(Damage.Fixed(100), null), [], supply: null, new ScriptedRandom(0.5), pet: null, monsterSkills: WolfSkills(Stun)).Events;

        var hero = Attacks(events, CombatSide.Player);
        Assert.Equal([true, false], hero.Take(2).Select(attack => attack.Stunned));
    }

    [Fact]
    public void Three_physical_hits()
    {
        var round = FirstRound(Triple, Hero(), Wolf(Damage.Fixed(100), null));

        Assert.Equal([45, 45, 45], Attacks(round, CombatSide.Monster).Select(attack => attack.Damage));
    }
}
