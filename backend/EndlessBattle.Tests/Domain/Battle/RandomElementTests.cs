using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Element effects can roll a random element each round」。屬性 1～6：地、水、火、木、風、毒；
// 地剋水、水剋火（ElementTable）。雙方暴擊值 0、護甲 0；主角先攻
public class RandomElementTests
{
    private static BattleRatings Ratings(int hit, int evasion) => new(Hit: hit, Evasion: evasion, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Fighter(int physical = 100, int element = 0) =>
        new(100_000, 100_000, 100, 100, Damage.Fixed(physical), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: element, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(100, 0) };

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static readonly EquippedSkill Initiative = AlwaysOn("initiative", 8, new ActsFirstEffect());

    private static DefenseElementEffect RandomDefense(bool excludeDisadvantaged = false) => new(new RandomElement(excludeDisadvantaged), Rounds: 0);

    private static AttackElementEffect RandomAttack(bool excludeDisadvantaged = false) => new(new RandomElement(excludeDisadvantaged), Rounds: 0);

    private static List<double> Multipliers(BattleOutcome outcome, CombatSide attacker) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker && !attack.Stunned).Select(attack => attack.ElementMultiplier)];

    // 確認現況：同一方兩個固定的攻擊屬性，欄位在後的蓋過前面的
    [Theory]
    [InlineData(1, 3, 0.8)]
    [InlineData(3, 1, 1.2)]
    public void The_later_skill_gives_the_element_for_two_fixed_effects(int earlier, int later, double multiplier)
    {
        EquippedSkill[] skills =
        [
            Initiative,
            AlwaysOn("earlier", 1, new AttackElementEffect(new FixedElement(earlier), Rounds: 0)),
            AlwaysOn("later", 2, new AttackElementEffect(new FixedElement(later), Rounds: 0)),
        ];

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0, element: 2), skills, new ScriptedRandom(0.5));

        Assert.Equal(multiplier, Multipliers(outcome, CombatSide.Player)[0]);
    }

    // 怪物屬性 2（水）：第 1 回合擲到 3（火，被水剋）→ 怪物打主角 1.2；第 2 回合擲到 1（地，剋水）→ 0.8
    [Fact]
    public void The_defense_element_changes_every_round()
    {
        var random = new ElementRolls(0.5, 3, 1);

        var outcome = WogBattle.Run(Fighter(physical: 0), Fighter(element: 2), [Initiative, AlwaysOn("guard", 1, RandomDefense())], random);

        Assert.Equal([1.2, 0.8], Multipliers(outcome, CombatSide.Monster).Take(2));
    }

    // 一回合每個效果擲一次：先攻擊屬性、再防禦屬性（擲 1、3）；擲骰在寵物步驟（登場）之後、輔助階段（機率 50 的輔助技能）之前
    [Fact]
    public void One_roll_a_round_for_each_effect()
    {
        var random = new ElementRolls(0.5, 1, 3);
        var support = new EquippedSkill(new SkillDefinition("cheer", "cheer", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 50)], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRating, 10, null, null, 1)])])
            { Role = SkillRole.Support }, 1, 3);
        var pet = new BattlePet("小白", Fighter(physical: 0), [], EntryPercent: 100);

        var outcome = WogBattle.Run(Fighter(), Fighter(element: 2), [Initiative, AlwaysOn("guard", 1, RandomDefense()), AlwaysOn("blade", 2, RandomAttack()), support],
            null, random, pet);

        Assert.Equal(["other", "element", "element", "other"], random.Log.Take(4));
        // 先擲的是攻擊屬性：攻擊屬性是 1（地）才會 1.2，反過來是 3（火）打水 0.8
        Assert.Equal(1.2, Multipliers(outcome, CombatSide.Player)[0]);
    }

    // 規格的例表：主角兩個常駐的攻擊屬性，怪物屬性 2（水）；欄位在後的給屬性，被蓋過的隨機效果照樣擲
    public static TheoryData<AttackElementEffect, AttackElementEffect, int[], double, int> LaterSkillRows => new()
    {
        { new AttackElementEffect(new FixedElement(1), 0), RandomAttack(), [3], 0.8, 1 },
        { RandomAttack(), new AttackElementEffect(new FixedElement(1), 0), [3], 1.2, 1 },
        { RandomAttack(), RandomAttack(), [3, 5], 1.0, 2 },
    };

    [Theory]
    [MemberData(nameof(LaterSkillRows))]
    public void The_later_skill_gives_the_element(AttackElementEffect earlier, AttackElementEffect later, int[] rolls, double multiplier, int rollsMade)
    {
        var random = new ElementRolls(0.5, rolls);

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0, element: 2), [Initiative, AlwaysOn("earlier", 1, earlier), AlwaysOn("later", 2, later)], random);

        Assert.Equal(multiplier, Multipliers(outcome, CombatSide.Player)[0]);
        Assert.Equal(rollsMade, random.Log.TakeWhile((_, index) => index < 4).Count(kind => kind == "element"));
    }

    // 怪物第 1 回合封鎖主角三回合：第 2 回合主角被沉默時照擲（擲到 3）、照生效 → 怪物打主角 1.2
    [Fact]
    public void A_silenced_holder_still_rolls()
    {
        var random = new ElementRolls(0.5, 1, 3);
        var silence = new EquippedSkill(new SkillDefinition("hush", "hush", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new SilenceEffect(100, Rounds: 3)])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Fighter(physical: 0), Fighter(element: 2), [Initiative, AlwaysOn("guard", 1, RandomDefense())], null, random, null, monsterSkills: [silence]);

        Assert.Equal([0.8, 1.2], Multipliers(outcome, CombatSide.Monster).Take(2));
    }

    // 沒有隨機屬性的戰鬥（雙方有固定屬性的效果）：不擲屬性，耗用的亂數和事件與一般的固定亂數相同
    [Fact]
    public void Battles_without_the_effect_are_unchanged()
    {
        EquippedSkill[] skills = [AlwaysOn("blade", 1, new AttackElementEffect(new FixedElement(1), 0))];
        EquippedSkill[] monsterSkills = [AlwaysOn("monster-guard", 1, new DefenseElementEffect(new FixedElement(3), 0))];
        var watched = new ElementRolls(0.5);
        var plain = new ScriptedRandom(0.5);

        var withWatch = WogBattle.Run(Fighter(), Fighter(element: 2), skills, null, watched, null, monsterSkills: monsterSkills);
        var withPlain = WogBattle.Run(Fighter(), Fighter(element: 2), skills, null, plain, null, monsterSkills: monsterSkills);

        Assert.DoesNotContain("element", watched.Log);
        Assert.Equal(plain.Consumed, watched.Consumed);
        Assert.Equal(withPlain.Events, withWatch.Events);
    }

    // 規格的例表「Leaving out the disadvantaged element」：對手是屬性 2（水）的怪物，擲 3。排除時拿掉 3（火）、五個候選的第 3 個是 4（木）：
    // 木與水互不剋（1.0）；沒排除時是火（攻擊打水 0.8、防禦被水打 1.2）
    [Theory]
    [InlineData(false, false, 6, 1.2)]
    [InlineData(false, true, 5, 1.0)]
    [InlineData(true, false, 6, 0.8)]
    [InlineData(true, true, 5, 1.0)]
    public void Leaving_out_the_disadvantaged_element(bool attack, bool excludeDisadvantaged, int candidates, double multiplier)
    {
        var random = new ElementRolls(0.5, 3);
        SkillEffect effect = attack ? RandomAttack(excludeDisadvantaged) : RandomDefense(excludeDisadvantaged);

        var outcome = WogBattle.Run(Fighter(physical: attack ? 100 : 0), Fighter(physical: attack ? 0 : 100, element: 2), [Initiative, AlwaysOn("element", 1, effect)], random);

        Assert.Equal(candidates, random.Candidates[0]);
        Assert.Equal(multiplier, Multipliers(outcome, attack ? CombatSide.Player : CombatSide.Monster)[0]);
    }

    // 怪物的攻擊屬性排除劣勢，但主角沒有屬性：六個候選，每一下都是 1
    [Fact]
    public void An_opponent_without_an_element()
    {
        var random = new ElementRolls(0.5, 3, 1, 6);

        var outcome = WogBattle.Run(Fighter(physical: 0), Fighter(), [], null, random, null, monsterSkills: [AlwaysOn("monster-blade", 1, RandomAttack(excludeDisadvantaged: true))]);

        Assert.Equal([6, 6, 6], random.Candidates.Take(3));
        Assert.All(Multipliers(outcome, CombatSide.Monster), multiplier => Assert.Equal(1.0, multiplier));
    }

    private static BattlePet WaterPet(int hp) => new("小白", Fighter(physical: 0, element: 2) with { HealthPoints = hp, MaxHealthPoints = hp }, [], EntryPercent: 100);

    // 規格的例表「The monster's candidates follow its target of the round」：打主角六個；打屬性 2 的寵物五個（寵物 HP 100，第 1 回合被打倒）；
    // 寵物倒下後的下一回合打主角，又是六個
    [Theory]
    [InlineData(false, new[] { 6, 6 })]
    [InlineData(true, new[] { 5, 6 })]
    public void The_monsters_candidates_follow_its_target_of_the_round(bool withPet, int[] candidates)
    {
        var random = new ElementRolls(0.5);

        WogBattle.Run(Fighter(physical: 0), Fighter(physical: 1000), [], null, random, withPet ? WaterPet(100) : null,
            monsterSkills: [AlwaysOn("monster-blade", 1, RandomAttack(excludeDisadvantaged: true))]);

        Assert.Equal(candidates, random.Candidates.Take(2));
    }

    // 怪物的攻擊屬性對著寵物擲（五個候選擲 1 → 地）。普通攻擊 1000×1.2 打寵物（HP 1300 剩 100），追加出手兩下各 200×1.2：第一下打倒寵物、
    // 第二下改打主角，照用這回合擲到的地 → 主角的防禦屬性水 1.2（改對主角重擲的話六個候選的第 4 個是木，1.0）
    [Fact]
    public void The_rolled_element_stays_when_the_target_falls()
    {
        var random = new ElementRolls(0.5, 1);
        var echo = new EquippedSkill(new SkillDefinition("monster-echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 2, DamageType: null, JudgedAs: null)] }]) { Role = SkillRole.Support }, 1, 2);
        EquippedSkill[] playerSkills = [AlwaysOn("guard", 1, new DefenseElementEffect(new FixedElement(2), 0))];

        var outcome = WogBattle.Run(Fighter(physical: 0), Fighter(physical: 1000), playerSkills, null, random, WaterPet(1300),
            monsterSkills: [AlwaysOn("monster-blade", 1, RandomAttack(excludeDisadvantaged: true)), echo]);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal([(CombatSide.Pet, 1200, 1.2), (CombatSide.Pet, 240, 1.2), (CombatSide.Player, 240, 1.2)],
            firstRound.Select(attack => (attack.Target, attack.Damage, attack.ElementMultiplier)));
    }
}
