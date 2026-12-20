using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-assassin-skills：二階職業刺客（job-14）與它的技能（正式內容）
public class AssassinSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    // 物理傷害固定 100；力量 100 讓 SP 消耗不成問題；暴擊傷害 100 時暴擊的一下等於護甲前的傷害
    private static CombatantState Assassin(int criticalDamage = 100) =>
        new(1000, MaxHealthPoints: 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 0)
        {
            PhysicalCriticalDamage = criticalDamage,
            EntryRatings = new BattleRatings(20, 20, 20, 10, 20, 10, 10, StatusResistance: 0),
        };

    // 護甲 0 的怪物；戰鬥值都和刺客相同：命中率 70%、暴擊率 20%
    private static CombatantState Monster(int healthPoints = 100_000, int maxHealthPoints = 100_000) =>
        new(healthPoints, maxHealthPoints, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(10), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: 20, Intelligence: 0)
        {
            EntryRatings = new BattleRatings(20, 20, 20, 10, 20, 10, 10, StatusResistance: 0),
        };

    private static EquippedSkill Equip(string skillId, int level, int slot = 1) => new(Content.GetSkill(skillId), level, slot);

    private static List<AttackEvent> AttacksBy(BattleOutcome outcome, CombatSide attacker) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker)];

    private static string Effects(SkillLevel level) => string.Join(", ", level.Effects.Select(effect => (effect switch
    {
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds",
        DamageReductionEffect reduction => $"DamageReduction {reduction.AttackKind} {reduction.Percent}% {reduction.Rounds} rounds",
        GuaranteedStrikeEffect guaranteed => $"GuaranteedStrike hit {guaranteed.AlwaysHit} critical {guaranteed.AlwaysCritical} {guaranteed.Trigger}",
        StunEffect stun => $"Stun {stun.Chance}% {stun.Rounds} rounds",
        ExecuteEffect execute => $"Execute below {execute.OpponentHitPointsBelow}% {execute.Trigger}",
        _ => effect.GetType().Name,
    }) + (effect.OpeningRounds is { } opening ? $" opening {opening}" : "")));

    private static string Modifiers(SkillStrike strike) => string.Join(", ", strike.Modifiers.Select(modifier => modifier.Kind switch
    {
        StrikeModifierKind.DamageMultiplier => $"DamageMultiplier {modifier.Percent}% below {modifier.OpponentHitPointsBelow}%",
        _ => modifier.Kind.ToString(),
    }));

    // 規格「job-14 is 刺客 and teaches three skills」：名稱與其餘設定不變；只教三招，奧義仍是 skill-609（改名致命暗殺）
    [Fact]
    public void Job_fourteen_is_the_assassin()
    {
        var job = Content.GetJob("job-14");

        Assert.Equal(("刺客", 2, "job-8", "skill-609"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal([("job-8", 3)], job.ProficiencyRequirements.Select(requirement => (requirement.JobId, requirement.Level)));
        Assert.Equal("盜賊", Content.GetJob("job-8").Name);
        Assert.Equal(["skill-731", "skill-732", "skill-733"], Content.SkillsOf("job-14").Select(skill => skill.Id));
        Assert.Equal(["要害狙擊", "煙霧彈", "奇襲"], Content.SkillsOf("job-14").Select(skill => skill.Name));
        Assert.Equal("致命暗殺", Content.GetSkill(job.MasterySkillId!).Name);
    }

    // 同上：舊的四招還在、沒有職業教（舊的施毒 skill-434 在 tier-two-hexer 移除）
    [Theory]
    [InlineData("skill-227")]
    [InlineData("skill-235")]
    [InlineData("skill-242")]
    [InlineData("skill-248")]
    public void The_old_skills_stay_in_the_content(string skillId)
    {
        Assert.NotNull(Content.GetSkill(skillId));
        Assert.DoesNotContain(Content.AllJobs, job => Content.SkillsOf(job.Id).Any(skill => skill.Id == skillId));
        Assert.Contains(Content.AllMonsters, monster => monster.Skills.Any(skill => skill.Skill.Id == skillId));
    }

    // 同上：道具照樣帶著心眼（skill-227）
    [Fact]
    public void Items_still_use_the_old_skill() =>
        Assert.Contains(Content.AllItems, item => item.WeaponSkill?.SkillId == "skill-227");

    // 規格「要害狙擊 by level」
    [Theory]
    [InlineData(1, 12, 6, 150, -50, "")]
    [InlineData(2, 13, 6, 157, -45, "")]
    [InlineData(3, 14, 6, 163, -40, "")]
    [InlineData(4, 15, 6, 170, -35, "")]
    [InlineData(5, 16, 6, 177, -30, "AlwaysCritical")]
    [InlineData(6, 17, 5, 183, -24, "AlwaysCritical")]
    [InlineData(7, 18, 5, 190, -18, "AlwaysCritical")]
    [InlineData(8, 19, 5, 197, -12, "AlwaysCritical")]
    [InlineData(9, 20, 5, 203, -6, "AlwaysCritical")]
    [InlineData(10, 21, 5, 210, null, "AlwaysCritical, DamageMultiplier 130% below 30%")]
    public void Vital_snipe_follows_its_table(int number, int skillPoints, int cooldown, double percent, int? hitRating, string modifiers)
    {
        var skill = Content.GetSkill("skill-731");
        var level = skill.LevelAt(number);

        Assert.Equal(("要害狙擊", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal(TenLevelMoney[number - 1], level.Money);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        var strike = Assert.Single(level.Strikes);
        Assert.Equal((cooldown, StrikeSource.PhysicalDamage, (double?)percent, 1, (DamageType?)DamageType.Physical, modifiers),
            (level.Cooldown, strike.Source, strike.Percent, strike.Hits, strike.DamageType, Modifiers(strike)));
        Assert.Equal(hitRating is { } lowered ? $"Caster HitRating {lowered}% 1 rounds" : "", Effects(level));
    }

    // 規格「煙霧彈 by level」
    [Theory]
    [InlineData(1, 16, 8, 20, 3, "")]
    [InlineData(2, 17, 8, 23, 3, "")]
    [InlineData(3, 19, 8, 26, 3, "")]
    [InlineData(4, 20, 8, 28, 4, "")]
    [InlineData(5, 21, 8, 31, 4, ", DamageReduction Any 10% 4 rounds")]
    [InlineData(6, 23, 7, 34, 4, ", DamageReduction Any 10% 4 rounds")]
    [InlineData(7, 24, 7, 37, 4, ", DamageReduction Any 10% 4 rounds")]
    [InlineData(8, 25, 7, 39, 5, ", DamageReduction Any 10% 5 rounds")]
    [InlineData(9, 27, 7, 42, 5, ", DamageReduction Any 10% 5 rounds")]
    [InlineData(10, 28, 7, 45, 5, ", DamageReduction Any 10% 5 rounds, GuaranteedStrike hit True critical True Evaded")]
    public void Smoke_bomb_follows_its_table(int number, int skillPoints, int cooldown, int evasion, int rounds, string rest)
    {
        var skill = Content.GetSkill("skill-732");
        var level = skill.LevelAt(number);

        Assert.Equal(("煙霧彈", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal(TenLevelMoney[number - 1], level.Money);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal((cooldown, $"Caster EvasionRating {evasion}% {rounds} rounds{rest}"), (level.Cooldown, Effects(level)));
        Assert.Empty(level.Strikes);
    }

    // 規格「奇襲 by level」
    [Theory]
    [InlineData(1, 5000, -15, 3, "")]
    [InlineData(2, 40000, -18, 3, "")]
    [InlineData(3, 180000, -21, 3, "")]
    [InlineData(4, 520000, -24, 3, "")]
    [InlineData(5, 1200000, -30, 5, ", Stun 100% 0 rounds opening 1")]
    public void Surprise_attack_follows_its_table(int number, long money, int percent, int opening, string stun)
    {
        var skill = Content.GetSkill("skill-733");
        var level = skill.LevelAt(number);

        Assert.Equal(("奇襲", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0), (level.Money, level.Cooldown));
        Assert.Equal($"Opponent HitRating {percent}% 0 rounds opening {opening}, Opponent EvasionRating {percent}% 0 rounds opening {opening}{stun}", Effects(level));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「致命暗殺」：被動、1 級、金額 0、沒有條件與消耗；暴擊後對手 HP 低於 15% 時斬殺
    [Fact]
    public void Deadly_assassination_is_the_mastery_skill()
    {
        var skill = Content.GetSkill("skill-609");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("致命暗殺", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack), (skill.Name, skill.Type, skill.Role, skill.Timing));
        Assert.Equal((1, 0L, 0, "Execute below 15% CriticalHit"), (level.Level, level.Money, level.Cooldown, Effects(level)));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「The hit rating is lowered for this hit only」：命中值 1000、要害狙擊 Lv 1，對迴避 1000 的怪物：
    // 這一下照 500 判定（命中率 50%）、第 2 回合的普通攻擊照 1000（70%）。一律擲 0.6：60 落在兩者之間
    [Fact]
    public void The_hit_rating_is_lowered_for_this_hit_only()
    {
        var assassin = Assassin() with { EntryRatings = new BattleRatings(1000, 20, 20, 10, 20, 10, 10, StatusResistance: 0) };
        var monster = Monster() with { EntryRatings = new BattleRatings(20, 1000, 20, 10, 20, 10, 10, StatusResistance: 0) };

        var outcome = WogBattle.Run(assassin, monster, [Equip("skill-731", 1)], new ScriptedRandom(0.6));

        Assert.Equal([false, true], AttacksBy(outcome, CombatSide.Player).Take(2).Select(attack => attack.Parts.Single().Hit));
    }

    // 規格「Level 5 always lands a critical when it hits」：怪物的物理暴擊抵抗 50 對刺客的 20 → 暴擊率 5%；擲 0.5 打中，仍是暴擊
    [Fact]
    public void Level_five_always_lands_a_critical_when_it_hits()
    {
        var monster = Monster() with { EntryRatings = new BattleRatings(20, 20, 20, 10, PhysicalCriticalResistance: 50, 10, 10, StatusResistance: 0) };
        Assert.Equal(5, CombatFormulas.CriticalChance(20, 50, skillPoints: 0));

        var outcome = WogBattle.Run(Assassin(), monster, [Equip("skill-731", 5)], new ScriptedRandom(0.5));

        var part = AttacksBy(outcome, CombatSide.Player)[0].Parts.Single();
        Assert.Equal((true, true), (part.Hit, part.Critical));
    }

    // 規格「Level 10 hits a weakened opponent harder」：物理傷害 100、要害狙擊 Lv 10，暴擊傷害 100（不放大）、護甲 0
    [Theory]
    [InlineData(300, 210)]
    [InlineData(299, 273)]
    public void Level_ten_hits_a_weakened_opponent_harder(int healthPoints, int damage)
    {
        var outcome = WogBattle.Run(Assassin(), Monster(healthPoints, 1000), [Equip("skill-731", 10)], new ScriptedRandom(0.5));

        Assert.Equal(damage, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 規格「Evading under the smoke arms the next action」與「Below level 10 evading arms nothing」：
    // 第 1 回合先擲輔助技能（0.0 → 放煙霧彈），先攻 0.99 怪物先，怪物 0.99 落空（煙霧中迴避），刺客的普通攻擊：
    // Lv 10 必中且暴擊、Lv 9 照常判定 0.99 落空；之後一律 0.5：怪物先攻、打中，刺客的普通攻擊照常判定是打中、不暴擊
    [Theory]
    [InlineData(10, true)]
    [InlineData(9, false)]
    public void Evading_under_the_smoke_arms_the_next_action(int level, bool armed)
    {
        var random = new ScriptedRandom(0.5, [0.0, 0.99, 0.99, 0.99]);

        var outcome = WogBattle.Run(Assassin(), Monster(), [Equip("skill-732", level, slot: 2)], random);

        var monsterHits = AttacksBy(outcome, CombatSide.Monster).Take(3).Select(attack => attack.Parts.Single().Hit);
        Assert.Equal([false, true, true], monsterHits);
        var assassinHits = AttacksBy(outcome, CombatSide.Player).Take(3).Select(attack => attack.Parts.Single()).Select(part => (part.Hit, part.Critical));
        Assert.Equal([(armed, armed), (true, false), (true, false)], assassinHits);
    }

    // 規格「The opponent is slowed for the opening rounds only」：奇襲 Lv 1，怪物命中 1000、迴避 400 → 第 1～3 回合 850／340，第 4 回合 1000／400
    [Fact]
    public void The_opponent_is_slowed_for_the_opening_rounds_only()
    {
        var monster = Monster() with { EntryRatings = new BattleRatings(1000, 400, 20, 10, 20, 10, 10, StatusResistance: 0) };
        var caster = new SkillCaster(Assassin(), [Equip("skill-733", 1, slot: 4)], monster);

        var ratings = new List<(int Hit, int Evasion)>();
        for (var round = 1; round <= 4; round++)
        {
            caster.ExpireAtRoundStart();
            var slowed = caster.Current.ApplyToOpponent(monster);
            ratings.Add((slowed.Hit, slowed.Evasion));
        }

        Assert.Equal([(850, 340), (850, 340), (850, 340), (1000, 400)], ratings);
    }

    // 規格「Level 5 stuns in the first round」：奇襲 Lv 5、怪物抵抗率 0；一律擲 0.0（還在擲的話一定暈）→ 只有第 1 回合無法行動
    [Fact]
    public void Level_five_stuns_in_the_first_round()
    {
        var outcome = WogBattle.Run(Assassin(), Monster(), [Equip("skill-733", 5, slot: 4)], new ScriptedRandom(0.0));

        Assert.Equal([true, false, false], AttacksBy(outcome, CombatSide.Monster).Take(3).Select(attack => attack.Stunned));
    }

    // 規格「A critical finishes a weakened opponent」：怪物 300／1000、物理暴擊抵抗 0（必定暴擊），暴擊傷害 160 → 剩 140，被斬殺
    [Fact]
    public void A_critical_finishes_a_weakened_opponent()
    {
        var monster = Monster(300, 1000) with { EntryRatings = new BattleRatings(20, 20, 20, 10, PhysicalCriticalResistance: 0, 10, 10, StatusResistance: 0) };

        var outcome = WogBattle.Run(Assassin(criticalDamage: 160), monster, [Equip("skill-609", 1, slot: 4)], new ScriptedRandom(0.5));

        var executed = Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.Executed);
        Assert.Equal(("skill-609", 140, (int?)0), (executed.SkillId, executed.Damage, executed.OpponentHealthPointsAfter));
        Assert.Equal(0, outcome.Monster.HealthPoints);
    }

    // 規格「It works on any job」：練滿刺客的戰士裝上致命暗殺；怪物 HP 10%、物理暴擊抵抗 0，戰士第一下暴擊沒打倒就被斬殺
    [Fact]
    public void Deadly_assassination_works_on_any_job()
    {
        var warrior = CombatBridge.ToCombatant(TestCharacters.Default(1, "戰士", 1, 1, DateTimeOffset.UnixEpoch), Content.GetJob("job-6"), []);
        var monster = Monster(10_000, 100_000) with { EntryRatings = new BattleRatings(20, 0, 20, 10, PhysicalCriticalResistance: 0, 10, 10, StatusResistance: 0) };

        var outcome = WogBattle.Run(warrior, monster, [Equip("skill-609", 1, slot: 4)], new ScriptedRandom(0.5));

        var executed = Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.Executed);
        Assert.Equal((CombatSide.Player, "skill-609"), (executed.Caster, executed.SkillId));
        Assert.Equal(0, outcome.Monster.HealthPoints);
    }
}
