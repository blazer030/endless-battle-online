using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-mage-skills：二階職業魔導師（job-12）與它的技能（正式內容）
public class MageSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    private static readonly string[] OldSkillIds = ["skill-165", "skill-171", "skill-176", "skill-183", "skill-340", "skill-374", "skill-404", "skill-474"];

    // 魔法傷害固定 100、SP 300；魔法暴擊值 1000 對怪物的魔法暴擊抵抗 1000：暴擊率 20%
    private static CombatantState Mage(int healthPoints = 100_000, int manaPoints = 300, int physicalArmor = 0, int magicArmor = 0, int magicResistance = 0,
        int magicCritical = 1000, int criticalDamage = 150) =>
        new(healthPoints, MaxHealthPoints: 100_000, manaPoints, MaxManaPoints: 1000, PhysicalDamage: null, MagicDamage: Damage.Fixed(100), physicalArmor, magicArmor,
            Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 100)
        {
            EntryRatings = BattleRatings.Zero with { Hit = 100, Evasion = 100, MagicCritical = magicCritical, MagicResistance = magicResistance },
            MagicCriticalDamage = criticalDamage,
        };

    // 魔法護甲 0、魔法抵抗 0、暴擊值 0 的怪物；物理與魔法傷害照參數（0 表示沒有那一面）
    private static CombatantState Monster(int physical = 1, int magic = 0, int evasion = 100, int magicCriticalResistance = 1000) =>
        new(10_000_000, 10_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(physical), Damage.Part(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: 20, Intelligence: 10)
        {
            EntryRatings = BattleRatings.Zero with { Hit = 100, Evasion = evasion, MagicCriticalResistance = magicCriticalResistance },
        };

    private static EquippedSkill Equip(string skillId, int level, int slot = 1) => new(Content.GetSkill(skillId), level, slot);

    // 第 round 回合的事件：從那一回合的回合事件（含）到下一回合的回合事件（不含）
    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent value || value.Round != round).TakeWhile((battleEvent, index) => index == 0 || battleEvent is not RoundEvent)];

    private static List<AttackEvent> AttacksBy(IEnumerable<BattleEvent> events, CombatSide attacker) =>
        [.. events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker)];

    // 怪物在施放魔力盾之後的第一下
    private static AttackEvent FirstMonsterHitAfterTheShield(BattleOutcome outcome) =>
        AttacksBy(outcome.Events.SkipWhile(battleEvent => battleEvent is not SkillEvent { SkillId: "skill-742" }), CombatSide.Monster)[0];

    private static string Effects(SkillLevel level) => string.Join(", ", level.Effects.Select(effect => effect switch
    {
        StatChangeEffect { Percent: { } percent } change => $"{change.Target} {change.Stat} {percent}% {change.Rounds} rounds",
        StatChangeEffect change => $"{change.Target} {change.Stat} +{change.Amount} {change.Rounds} rounds",
        DamageReductionEffect reduction => $"DamageReduction {reduction.AttackKind} {reduction.Percent}% {reduction.Rounds} rounds",
        ArmorSubstitutionEffect substitution => $"ArmorSubstitution {substitution.DamageType} on {substitution.Armor} {substitution.Rounds} rounds",
        DamageToSkillPointsEffect toSkillPoints => $"DamageToSkillPoints {toSkillPoints.Percent}% {toSkillPoints.Rounds} rounds",
        ShortenCooldownEffect shorten => $"ShortenCooldown {shorten.Percent}% {shorten.When}",
        _ => effect.GetType().Name,
    }));

    private static string Strike(SkillStrike strike) =>
        $"{strike.Source} {strike.Percent}% x{strike.Hits} {strike.DamageType}" + (strike.When is { } when ? $" {when}" : "");

    // 規格「job-12 is 魔導師 and teaches three skills」的「The job list shows the new skills」：名稱與其餘設定不變；只教三招，奧義仍是 skill-607 隕星
    [Fact]
    public void Job_twelve_is_the_mage()
    {
        var job = Content.GetJob("job-12");

        Assert.Equal(("魔導師", 2, "job-7", "skill-607"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal([("job-7", 3)], job.ProficiencyRequirements.Select(requirement => (requirement.JobId, requirement.Level)));
        Assert.Equal("術士", Content.GetJob("job-7").Name);
        Assert.Equal(["skill-741", "skill-742", "skill-743"], Content.SkillsOf("job-12").Select(skill => skill.Id));
        Assert.Equal(["魔法連擊", "魔力盾", "專注"], Content.SkillsOf("job-12").Select(skill => skill.Name));
        Assert.Equal("隕星", Content.GetSkill(job.MasterySkillId!).Name);
    }

    // 同上：舊的八招還在、沒有職業教
    [Fact]
    public void The_old_skills_stay_in_the_content()
    {
        Assert.All(OldSkillIds, skillId => Assert.NotNull(Content.GetSkill(skillId)));
        Assert.DoesNotContain(Content.AllJobs, job => Content.SkillsOf(job.Id).Any(skill => OldSkillIds.Contains(skill.Id)));
    }

    // 規格「Monsters and weapons keep the old skills」：怪物技能表仍列著七招（skill-474 本來就沒有怪物用），武器仍帶 skill-176 與 skill-340
    [Fact]
    public void Monsters_and_weapons_keep_the_old_skills()
    {
        var usedByMonsters = Content.AllMonsters.SelectMany(monster => monster.Skills).Select(skill => skill.Skill.Id).ToHashSet();

        Assert.Equal(OldSkillIds[..7], OldSkillIds.Where(usedByMonsters.Contains));
        Assert.Contains(Content.AllItems, item => item.WeaponSkill?.SkillId == "skill-176");
        Assert.Contains(Content.AllItems, item => item.WeaponSkill?.SkillId == "skill-340");
    }

    // 規格「魔法連擊 by level」
    [Theory]
    [InlineData(1, 20, 5, 50, false)]
    [InlineData(2, 22, 5, 53, false)]
    [InlineData(3, 24, 5, 56, false)]
    [InlineData(4, 26, 5, 58, false)]
    [InlineData(5, 28, 5, 61, true)]
    [InlineData(6, 30, 5, 64, true)]
    [InlineData(7, 32, 4, 67, true)]
    [InlineData(8, 34, 4, 69, true)]
    [InlineData(9, 36, 4, 72, true)]
    [InlineData(10, 38, 4, 75, true)]
    public void Magic_chain_follows_its_table(int number, int skillPoints, int cooldown, double percent, bool raised)
    {
        var skill = Content.GetSkill("skill-741");
        var level = skill.LevelAt(number);

        Assert.Equal(("魔法連擊", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal(raised ? "Caster MagicCriticalRating 25% 1 rounds" : "", Effects(level));
        string[] strikes = number == 10
            ? [$"MagicDamage {percent}% x4 Magic", "MagicDamage 75% x1 Magic AllPreviousStrikesCritical"]
            : [$"MagicDamage {percent}% x4 Magic"];
        Assert.Equal(strikes, level.Strikes.Select(Strike));
        Assert.Null(level.StrikeDelayRounds);
    }

    // 規格「魔力盾 by level」：每一級的每個效果都是 4 回合
    [Theory]
    [InlineData(1, 30, 8, -30, false, false)]
    [InlineData(2, 32, 8, -27, false, false)]
    [InlineData(3, 34, 8, -24, false, false)]
    [InlineData(4, 36, 8, -21, false, false)]
    [InlineData(5, 38, 6, -18, true, false)]
    [InlineData(6, 40, 6, -14, true, false)]
    [InlineData(7, 42, 6, -10, true, false)]
    [InlineData(8, 44, 6, -6, true, false)]
    [InlineData(9, 46, 6, -3, true, false)]
    [InlineData(10, 48, 6, null, true, true)]
    public void Mana_shield_follows_its_table(int number, int skillPoints, int cooldown, int? magicArmor, bool magicReduction, bool toSkillPoints)
    {
        var skill = Content.GetSkill("skill-742");
        var level = skill.LevelAt(number);

        Assert.Equal(("魔力盾", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        string[] effects =
        [
            "ArmorSubstitution Physical on MagicArmor 4 rounds",
            .. magicArmor is { } lowered ? [$"Caster MagicArmor {lowered}% 4 rounds"] : Array.Empty<string>(),
            .. magicReduction ? ["DamageReduction Magic 10% 4 rounds"] : Array.Empty<string>(),
            .. toSkillPoints ? ["DamageToSkillPoints 50% 4 rounds"] : Array.Empty<string>(),
        ];
        Assert.Equal(string.Join(", ", effects), Effects(level));
        Assert.All(level.Effects, effect => Assert.Equal(4, effect.Rounds));
        Assert.Empty(level.Strikes);
    }

    // 規格「專注 by level」
    [Theory]
    [InlineData(1, 5000, 10)]
    [InlineData(2, 40000, 12)]
    [InlineData(3, 180000, 14)]
    [InlineData(4, 520000, 16)]
    [InlineData(5, 1200000, 20)]
    public void Focus_follows_its_table(int number, long money, int percent)
    {
        var skill = Content.GetSkill("skill-743");
        var level = skill.LevelAt(number);

        Assert.Equal(("專注", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0), (level.Money, level.Cooldown));
        Assert.Equal($"Caster MagicCriticalRating {percent}% 0 rounds" + (number == 5 ? ", Caster MagicCriticalDamage +15 0 rounds" : ""), Effects(level));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「隕星」：主動、1 級、金額 0、SP 60、冷卻 10、出手延後 2 回合；落下的一下暴擊時冷卻縮短 50%
    [Fact]
    public void Meteor_is_the_mastery_skill()
    {
        var skill = Content.GetSkill("skill-607");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("隕星", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 1), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((1, 0L, 10, (int?)2), (level.Level, level.Money, level.Cooldown, level.StrikeDelayRounds));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, 60)], level.Costs);
        Assert.Equal(["MagicDamage 400% x1 Magic"], level.Strikes.Select(Strike));
        Assert.Equal("ShortenCooldown 50% AnyStrikeCritical", Effects(level));
    }

    // 規格「Four hits of magic damage」：魔法傷害 100、Lv 1 每下 50%；怪物迴避極高、一律擲 0.99（要擲命中的話一定落空），
    // 魔導師暴擊值 0（不暴擊）、怪物魔法抵抗 0：第 1 回合四下都打中、各 50
    [Fact]
    public void Magic_chain_throws_four_hits_of_magic_damage()
    {
        var outcome = WogBattle.Run(Mage(magicCritical: 0), Monster(evasion: 1_000_000), [Equip("skill-741", 1)], new ScriptedRandom(0.99));

        var hits = AttacksBy(Round(outcome, 1), CombatSide.Player);
        Assert.Equal([(true, false, false, 50), (true, false, false, 50), (true, false, false, 50), (true, false, false, 50)],
            hits.Select(attack => attack.Parts.Single()).Select(part => (part.Hit, part.Critical, part.Resisted, part.Damage)));
    }

    // 規格「The critical rating is raised for this skill only」：Lv 5 這一招的四下照 1250（暴擊率 30%）、第 2 回合的普通攻擊照 1000（20%）；一律擲 0.25
    [Fact]
    public void Magic_chain_raises_the_critical_rating_for_its_own_hits()
    {
        var outcome = WogBattle.Run(Mage(), Monster(), [Equip("skill-741", 5)], new ScriptedRandom(0.25));

        Assert.Equal([true, true, true, true], AttacksBy(Round(outcome, 1), CombatSide.Player).Select(attack => attack.Parts.Single().Critical));
        Assert.False(Assert.Single(AttacksBy(Round(outcome, 2), CombatSide.Player)).Parts.Single().Critical);
    }

    // 一下魔法的擲骰：暴擊（Lv 10 暴擊率 30%：0.0 暴擊、0.5 不暴擊）→ 傷害（暴擊不擲）→ 魔法抵抗（怪物抵抗 0，不會抵抗）
    private static readonly double[] CriticalHit = [0.0, 0.99];
    private static readonly double[] PlainHit = [0.5, 0.0, 0.99];

    public static TheoryData<string, double[][], int> FifthHitRows => new()
    {
        { "all four are critical", [CriticalHit, CriticalHit, CriticalHit, CriticalHit], 5 },
        { "three are critical, one is not", [CriticalHit, CriticalHit, PlainHit, CriticalHit], 4 },
        { "none is critical", [PlainHit, PlainHit, PlainHit, PlainHit], 4 },
    };

    // 規格「Level 10 adds a fifth hit after four criticals」：先攻與發動各擲 0.0，接著四下照列的結果
    [Theory]
    [MemberData(nameof(FifthHitRows))]
    public void Magic_chain_adds_a_fifth_hit_after_four_criticals(string row, double[][] fourHits, int thrown)
    {
        _ = row;
        var random = new ScriptedRandom(0.5, [0.0, 0.0, .. fourHits.SelectMany(hit => hit)]);

        var outcome = WogBattle.Run(Mage(), Monster(), [Equip("skill-741", 10)], random);

        Assert.Equal(thrown, AttacksBy(Round(outcome, 1), CombatSide.Player).Count);
    }

    // 怪物的普通攻擊只有一種：物理 300 或魔法 300
    private static CombatantState PhysicalMonster() => Monster(physical: 300);

    private static CombatantState MagicMonster() => Monster(physical: 0, magic: 300);

    // 規格「Physical hits meet the lowered magic armor」：物理護甲 0、魔法護甲 1000，Lv 1 魔法護甲降 30% → 700；
    // 怪物物理 300 與魔法 300 的一下都照 700 減成 90。一律擲 0.0、魔導師魔法抵抗高：有判定抵抗就一定抵抗，
    // 所以物理的一下沒有抵抗、魔法的一下抵抗後減半
    [Fact]
    public void Physical_hits_meet_the_lowered_magic_armor()
    {
        static StrikePart FirstHit(CombatantState monster) => FirstMonsterHitAfterTheShield(
            WogBattle.Run(Mage(magicArmor: 1000, magicResistance: 1000), monster, [Equip("skill-742", 1, slot: 2)], new ScriptedRandom(0.0))).Parts.Single();


        var physical = FirstHit(PhysicalMonster());
        var magic = FirstHit(MagicMonster());

        Assert.Equal((AttackKind.Physical, false, 90), (physical.Kind, physical.Resisted, physical.Damage));
        Assert.Equal((AttackKind.Magic, true, CombatFormulas.ResistMagic(90)), (magic.Kind, magic.Resisted, magic.Damage));
    }

    // 規格「Level 5 reduces magic damage only」：Lv 5 魔法護甲降 18% → 820，兩種都減成 80；魔法的一下再少 10% → 72
    [Theory]
    [InlineData(true, 80)]
    [InlineData(false, 72)]
    public void Level_five_reduces_magic_damage_only(bool physical, int damage)
    {
        var outcome = WogBattle.Run(Mage(magicArmor: 1000), physical ? PhysicalMonster() : MagicMonster(), [Equip("skill-742", 5, slot: 2)], new ScriptedRandom(0.0));

        Assert.Equal(damage, FirstMonsterHitAfterTheShield(outcome).Damage);
    }

    // 規格「Level 10 takes half of the damage from SP」：護甲都是 0，怪物物理 300；施放付 48 SP，所以開場的 SP 比列的多 48
    [Theory]
    [InlineData(200, 150, 150)]
    [InlineData(40, 260, 40)]
    [InlineData(0, 300, 0)]
    public void Level_ten_takes_half_of_the_damage_from_skill_points(int skillPointsBeforeTheHit, int healthPointsLost, int skillPointsLost)
    {
        var outcome = WogBattle.Run(Mage(manaPoints: skillPointsBeforeTheHit + 48), PhysicalMonster(), [Equip("skill-742", 10, slot: 2)], new ScriptedRandom(0.0));

        var hit = FirstMonsterHitAfterTheShield(outcome);
        Assert.Equal((healthPointsLost, 100_000 - healthPointsLost, skillPointsLost), (hit.Damage, hit.TargetHealthPointsAfter, hit.TargetManaPointsLoss));
    }

    // 規格「The shield ends after four rounds」：第 1 回合施放 Lv 1（冷卻 8，第 5 回合不會再放）；第 5 回合怪物的物理 300 照物理護甲 0 打滿，
    // 魔法 300 照沒降的魔法護甲 1000 減成 69
    [Theory]
    [InlineData(true, 300)]
    [InlineData(false, 69)]
    public void The_shield_ends_after_four_rounds(bool physical, int damage)
    {
        var outcome = WogBattle.Run(Mage(magicArmor: 1000), physical ? PhysicalMonster() : MagicMonster(), [Equip("skill-742", 1, slot: 2)], new ScriptedRandom(0.0));

        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { SkillId: "skill-742" });
        Assert.DoesNotContain(Round(outcome, 5), battleEvent => battleEvent is SkillEvent { SkillId: "skill-742" });
        Assert.Equal(damage, AttacksBy(Round(outcome, 5), CombatSide.Monster)[0].Damage);
    }

    // 規格「The bonus counts from the first round」：專注 Lv 1 → 暴擊值 1100（暴擊率 24%）、暴擊傷害 150；Lv 5 → 1200（28%）、165。
    // 一律擲同一個數：落在暴擊率之下時，第 1～3 回合魔導師的每一下都暴擊、傷害 100 × 暴擊傷害；之上時都不暴擊
    [Theory]
    [InlineData(1, 0.235, true, 150)]
    [InlineData(1, 0.245, false, 100)]
    [InlineData(5, 0.275, true, 165)]
    [InlineData(5, 0.285, false, 100)]
    public void Focus_counts_from_the_first_round(int level, double roll, bool critical, int damage)
    {
        var outcome = WogBattle.Run(Mage(), Monster(), [Equip("skill-743", level, slot: 4)], new ScriptedRandom(roll));

        var hits = Enumerable.Range(1, 3).SelectMany(round => AttacksBy(Round(outcome, round), CombatSide.Player)).ToList();
        Assert.Equal(3, hits.Count);
        Assert.All(hits, hit => Assert.Equal((critical, damage), (hit.Parts.Single().Critical, hit.Damage)));
    }

    // 規格「The meteor falls two rounds later」：魔導師暴擊值 0（不暴擊）、怪物魔法護甲 0 與魔法抵抗 0；一律擲 0.5。
    // 第 1 回合發動後接著打一下 100、第 2 回合普通攻擊 100、第 3 回合開頭落下事件之後是 400 的那一下
    [Fact]
    public void Meteor_falls_two_rounds_later()
    {
        var outcome = WogBattle.Run(Mage(magicCritical: 0), Monster(), [Equip("skill-607", 1)], new ScriptedRandom(0.5));

        var first = Round(outcome, 1);
        var activation = first.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "skill-607", Triggered: false });
        Assert.True(activation >= 0);
        Assert.Equal([100], AttacksBy(first.Skip(activation), CombatSide.Player).Select(attack => attack.Damage));
        Assert.Equal([100], AttacksBy(Round(outcome, 2), CombatSide.Player).Select(attack => attack.Damage));
        var third = Round(outcome, 3);
        Assert.Equal((SkillTriggerKind?)SkillTriggerKind.Delayed, Assert.IsType<SkillEvent>(third[1]).TriggerKind);
        Assert.Equal((CombatSide.Player, 400), (Assert.IsType<AttackEvent>(third[2]).Attacker, ((AttackEvent)third[2]).Damage));
    }

    // 規格「A critical fall halves the cooldown」：第 3 回合落下的那一下暴擊時第 7 回合再放，沒暴擊時第 12 回合。
    // 暴擊用戰鬥值決定：對魔法暴擊抵抗 0 的怪物每一下都暴擊、魔導師暴擊值 0 時都不暴擊；一律擲 0.5
    [Theory]
    [InlineData(true, 7)]
    [InlineData(false, 12)]
    public void A_critical_fall_halves_the_cooldown(bool critical, int nextRound)
    {
        var mage = Mage(manaPoints: 1000, magicCritical: critical ? 1000 : 0);

        var outcome = WogBattle.Run(mage, Monster(magicCriticalResistance: 0), [Equip("skill-607", 1)], new ScriptedRandom(0.5));

        var landing = AttacksBy(Round(outcome, 3).SkipWhile(battleEvent => battleEvent is not SkillEvent { TriggerKind: SkillTriggerKind.Delayed }), CombatSide.Player)[0];
        Assert.Equal(critical, landing.Parts.Single().Critical);
        var activations = outcome.Events.Select((battleEvent, index) => (battleEvent, index))
            .Where(pair => pair.battleEvent is SkillEvent { SkillId: "skill-607", Triggered: false })
            .Select(pair => outcome.Events.Take(pair.index).OfType<RoundEvent>().Last().Round)
            .Take(2);
        Assert.Equal([1, nextRound], activations);
    }

    // 規格「It works on any job」：練滿魔導師的戰士裝上隕星，第 3 回合開頭落下，傷害照戰士的魔法傷害 × 400% 算。
    // 怪物魔法暴擊抵抗極高（戰士不暴擊）、魔法護甲與抵抗 0；一律擲 0.0，傷害取下限
    [Fact]
    public void Meteor_works_on_any_job()
    {
        var warrior = CombatBridge.ToCombatant(TestCharacters.Default(1, "戰士", 1, 1, DateTimeOffset.UnixEpoch), Content.GetJob("job-6"), []) with { ManaPoints = 1000, MaxManaPoints = 1000 };
        var range = Assert.IsType<DamageRange>(warrior.MagicDamage);

        var outcome = WogBattle.Run(warrior, Monster(magicCriticalResistance: 1_000_000_000), [Equip("skill-607", 1)], new ScriptedRandom(0.0));

        var third = Round(outcome, 3);
        Assert.Equal((CombatSide.Player, "skill-607"), (Assert.IsType<SkillEvent>(third[1]).Caster, ((SkillEvent)third[1]).SkillId));
        var landing = Assert.IsType<AttackEvent>(third[2]);
        Assert.Equal((AttackKind.Magic, range.Minimum * 4), (landing.Parts.Single().Kind, landing.Damage));
    }
}
