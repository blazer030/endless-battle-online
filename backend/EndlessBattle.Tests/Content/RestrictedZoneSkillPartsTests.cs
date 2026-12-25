using System.Text.Json.Nodes;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 restricted-zone-monsters「Skill parts the restricted zone monsters use act for a monster caster」：
// 怪物還沒用過的零件，內容由測試自己組（測試寒狼帶一招），由怪物施放
public class RestrictedZoneSkillPartsTests
{
    private const string Chance = """{"kind": "Chance", "percent": 100}""";

    private static IReadOnlyList<EquippedSkill> WolfSkills(string skill) => EditedTestContent.Load(
        ("skills.json", content => content["skills"]!.AsArray().Add(JsonNode.Parse(skill))),
        ("monster-skills.json", content => content["monsterSkills"]!.AsArray().Add(JsonNode.Parse("""{"monsterId": "test-wolf", "skillId": "wolf-skill", "level": 1, "rate": 100}"""))))
        .GetMonster("test-wolf").Skills;

    private static IReadOnlyList<EquippedSkill> Passive(string effect) => WolfSkills($$"""
        {"id": "wolf-skill", "name": "測試", "slotType": "Passive", "timing": "BeforeAttack", "role": "Support", "description": "", "maxLevel": 1, "levels": [
            {"level": 1, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [{{effect}}]}]}
        """);

    private static IReadOnlyList<EquippedSkill> Active(string body, string role = "Support", string condition = "") => WolfSkills($$"""
        {"id": "wolf-skill", "name": "測試", "slotType": "Active", "timing": "BeforeAttack", "role": "{{role}}", "description": "", "maxLevel": 1, "levels": [
            {"level": 1, "money": 0, "cooldown": 6, "conditions": [{{condition}}{{Chance}}], "costs": [{"kind": "SkillPoints", "amount": 10}], {{body}}}]}
        """);

    private static BattleRatings Ratings() => BattleRatings.Zero with { Hit = 1000, Evasion = 0 };

    private static CombatantState Hero(int agility = 20, int physicalArmor = 0, int magicArmor = 0) =>
        new(1_000_000, 1_000_000, 100, 100, Damage.Fixed(100), null, physicalArmor, magicArmor, agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings() };

    private static CombatantState Wolf(int agility = 1000, int hitPoints = 1_000_000, int physicalArmor = 0, DamageRange? magic = null) =>
        new(hitPoints, 1_000_000, 100, 100, Damage.Fixed(100), magic, physicalArmor, MagicArmor: 0, agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings() };

    private static List<List<BattleEvent>> Rounds(CombatantState hero, CombatantState wolf, IReadOnlyList<EquippedSkill> wolfSkills, params EquippedSkill[] heroSkills)
    {
        var rounds = new List<List<BattleEvent>>();
        foreach (var battleEvent in WogBattle.Run(hero, wolf, heroSkills, supply: null, new ScriptedRandom(0.5), pet: null, monsterSkills: wolfSkills).Events)
        {
            if (battleEvent is RoundEvent)
            {
                rounds.Add([]);
            }
            else if (rounds.Count > 0)
            {
                rounds[^1].Add(battleEvent);
            }
        }

        return rounds;
    }

    private static IEnumerable<CombatSide> FirstAttackers(List<List<BattleEvent>> rounds) => rounds.Select(round => round.OfType<AttackEvent>().First().Attacker);

    // 規格「A monster with the passive strikes first」：怪物敏捷 1、角色 1000，每回合仍是怪物先出手；沒帶這招時是角色先
    [Fact]
    public void A_monster_with_the_passive_strikes_first()
    {
        var rounds = Rounds(Hero(agility: 1000), Wolf(agility: 1), Passive("""{"kind": "ActsFirst", "rounds": 0}"""));

        Assert.True(rounds.Count > 3);
        Assert.All(FirstAttackers(rounds), attacker => Assert.Equal(CombatSide.Monster, attacker));
        Assert.All(FirstAttackers(Rounds(Hero(agility: 1000), Wolf(agility: 1), [])), attacker => Assert.Equal(CombatSide.Player, attacker));
    }

    // 規格「Silence takes the passive away」：角色第 1 回合沉默怪物 1 回合，那一回合怪物放不出搶先、角色先出手；第 2 回合起又是怪物先
    [Fact]
    public void Silence_takes_the_passive_away()
    {
        var silence = new EquippedSkill(new SkillDefinition("silence", "沉默", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new SilenceEffect(100, 1)])]), 1, 1);

        var rounds = Rounds(Hero(agility: 1000), Wolf(agility: 1), Passive("""{"kind": "ActsFirst", "rounds": 0}"""), silence).Take(4).ToList();

        Assert.Equal([CombatSide.Player, CombatSide.Monster, CombatSide.Monster, CombatSide.Monster], FirstAttackers(rounds));
        Assert.Equal([false, true, true, true], rounds.Select(round => round.Any(battleEvent => battleEvent is SkillEvent { SkillId: "wolf-skill" })));
    }

    // 規格「A skill with a hit point condition waits」：剩 80% 時不放，剩 40% 時放
    [Theory]
    [InlineData(800_000, false)]
    [InlineData(400_000, true)]
    public void A_skill_with_a_hit_point_condition_waits(int hitPoints, bool casts)
    {
        var skills = Active("""
            "effects": [{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 50, "rounds": 3}]
            """, condition: """{"kind": "HitPointsBelow", "percent": 50}, """);

        var round = Rounds(Hero(), Wolf(hitPoints: hitPoints), skills)[0];

        Assert.Equal(casts, round.Any(battleEvent => battleEvent is SkillEvent { SkillId: "wolf-skill", Caster: CombatSide.Monster }));
        Assert.Equal(casts ? 150 : 100, round.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Monster).Damage);
    }

    // 規格「A monster reflects damage」：第 1 回合放、持續 2 回合；第 2 回合角色打 100，後面接一筆反射 30，角色的 HP 跟著少
    [Fact]
    public void A_monster_reflects_damage()
    {
        var round = Rounds(Hero(), Wolf(), Active(""" "effects": [{"kind": "Reflect", "percent": 30, "rounds": 2}] """))[1];

        var hit = round.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        var before = round.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Monster).TargetHealthPointsAfter;
        var reflected = Assert.IsType<SkillEvent>(round[hit + 1]);
        Assert.Equal(100, ((AttackEvent)round[hit]).Damage);
        Assert.Equal((CombatSide.Monster, SkillTriggerKind.Reflected, CombatSide.Player, 30, before - 30),
            (reflected.Caster, reflected.TriggerKind, reflected.Opponent, reflected.Damage, reflected.OpponentHealthPointsAfter));
    }

    // 規格「A monster cleanses itself」：角色把怪物的物理護甲 100 減一半、3 回合；怪物不解除時 100 打出 67，解除後回到 50
    [Fact]
    public void A_monster_cleanses_itself()
    {
        var breakArmor = new EquippedSkill(new SkillDefinition("break", "破甲", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -50, null, null, 3)])]), 1, 1);
        int HeroHit(IReadOnlyList<EquippedSkill> wolfSkills) =>
            Rounds(Hero(), Wolf(physicalArmor: 100), wolfSkills, breakArmor)[0].OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player).Damage;

        Assert.Equal(67, HeroHit([]));
        Assert.Equal(50, HeroHit(Active(""" "effects": [{"kind": "Cleanse", "count": 1, "rounds": 0}] """)));
    }

    // 規格「A monster strikes with both damages and with a true share」：
    // 物理 100、魔法 200 的 80% 是 80 與 160，各被同量的護甲減半；魔法 100 的 140% 裡 28 是真實傷害，其餘 112 被護甲 112 減半
    [Fact]
    public void A_monster_strikes_with_both_damages_and_with_a_true_share()
    {
        static AttackEvent WolfHit(CombatantState hero, int magic, string strike) =>
            Rounds(hero, Wolf(magic: Damage.Fixed(magic)), Active($$""" "effects": [], "strikes": [{{strike}}] """, role: "Attack"))[0]
                .OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster);

        var both = WolfHit(Hero(physicalArmor: 80, magicArmor: 160), 200, """{"source": "BothDamage", "physicalPercent": 80, "magicPercent": 80}""");
        var shared = WolfHit(Hero(magicArmor: 112), 100, """{"source": "MagicDamage", "percent": 140, "damageType": "Magic", "modifiers": [{"kind": "TrueDamageShare", "percent": 20}]}""");

        Assert.Equal([(AttackKind.Physical, 40), (AttackKind.Magic, 80)], both.Parts.Select(part => (part.Kind, part.Damage)));
        Assert.Equal(56 + 28, shared.Damage);
    }
}
