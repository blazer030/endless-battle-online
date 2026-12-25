using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-priest-skills：二階職業祈禱師（job-13）與它的技能（正式內容）。
// 戰鬥：雙方命中值與迴避值 1000（命中率 70%）、其他戰鬥值 0（不暴擊、魔法不被抵抗）；一律擲 0.65：條件機率 100 都過、雙方都打中。
// 祈禱師敏捷 100 對怪物 1，先攻；每回合的順序是祈禱師的輔助技能 → 怪物的輔助技能 → 祈禱師出手 → 怪物出手
public class PriestSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private const double Roll = 0.65;

    // 魔法傷害固定 200
    private static CombatantState Priest(int healthPoints = 1000, int maxHealthPoints = 1000, int manaPoints = 100, int maxManaPoints = 100, int intelligence = 10,
        int physicalArmor = 0, int magicArmor = 0) =>
        new(healthPoints, maxHealthPoints, manaPoints, maxManaPoints, Damage.Fixed(1), Damage.Fixed(200), physicalArmor, magicArmor,
            Agility: 100, Spirit: 10, Element: 0, Strength: 10, intelligence)
        {
            EntryRatings = Ratings,
        };

    // 魔法傷害只給用魔法攻擊技能的怪物
    private static CombatantState Monster(int healthPoints = 100_000, int maxHealthPoints = 100_000, int physicalDamage = 1, int magicArmor = 0, int? magicDamage = null) =>
        new(healthPoints, maxHealthPoints, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(physicalDamage), magicDamage is { } magic ? Damage.Fixed(magic) : null, PhysicalArmor: 0, magicArmor,
            Agility: 1, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static EquippedSkill Equip(string skillId, int level, int slot = 1) => new(Content.GetSkill(skillId), level, slot);

    private static BattleOutcome Run(CombatantState priest, CombatantState monster, IReadOnlyList<EquippedSkill> skills, params EquippedSkill[] monsterSkills) =>
        WogBattle.Run(priest, monster, skills, null, new ScriptedRandom(Roll), null, monsterSkills: monsterSkills);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static AttackEvent AttackBy(BattleOutcome outcome, int round, CombatSide attacker) =>
        Round(outcome, round).OfType<AttackEvent>().Single(attack => attack.Attacker == attacker);

    private static IEnumerable<SkillEvent> CastsOf(IEnumerable<BattleEvent> events, string skillId) =>
        events.OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Player && cast.SkillId == skillId);

    private static string Effects(IEnumerable<SkillEffect> effects) => string.Join(", ", effects.Select(effect => effect switch
    {
        RestoreEffect { Scaling: [var term] } restore => $"Restore {restore.Resource} {term.Basis}×{term.Ratio}" + Low(restore) + To(restore.Target),
        RestoreEffect restore => $"Restore {restore.Resource} damage {restore.PercentOfDamage}%" + Low(restore),
        RestoreOverTimeEffect overTime => $"RestoreOverTime {overTime.Resource} maximum {overTime.PercentOfMaximum}%",
        CleanseEffect cleanse => $"Cleanse {cleanse.Count}" + To(cleanse.Target),
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}%",
        RescueEffect rescue => $"Rescue below {rescue.HitPointsBelow}% restore {rescue.PercentOfMaximumHitPoints}% uses {rescue.Uses}",
        _ => effect.GetType().Name,
    } + $" {effect.Rounds} rounds"));

    private static string To(AllyTarget? target) => target is { } ally ? $" to {ally}" : "";

    private static string Low(RestoreEffect restore) => restore.LowHitPoints is { } low ? $" below {low.Below}% ×{low.Multiplier}" : "";

    private static string Modifiers(SkillStrike strike) => string.Join(", ", strike.Modifiers.Select(modifier =>
        $"{modifier.Kind} {modifier.Percent}%" + (modifier.OpponentHitPointsShareAboveOwn == true ? " share above own" : "")));

    // 規格「job-13 is 祈禱師 and teaches three skills」：名稱與其餘設定不變；只教三招，奧義仍是 skill-608（改名神恩）
    [Fact]
    public void Job_13_is_the_priest()
    {
        var job = Content.GetJob("job-13");

        Assert.Equal(("祈禱師", 2, "job-7", "skill-608"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal([("job-7", 3), ("job-9", 3)], job.ProficiencyRequirements.Select(requirement => (requirement.JobId, requirement.Level)));
        Assert.Equal("術士", Content.GetJob("job-7").Name);
        Assert.Equal(["skill-771", "skill-772", "skill-773"], Content.SkillsOf("job-13").Select(skill => skill.Id));
        Assert.Equal(["聖光", "治癒術", "默禱"], Content.SkillsOf("job-13").Select(skill => skill.Name));
        Assert.Equal("神恩", Content.GetSkill(job.MasterySkillId!).Name);
    }

    // 同上：舊的 18 招還在、沒有職業教
    [Theory]
    [InlineData("skill-191")]
    [InlineData("skill-192")]
    [InlineData("skill-193")]
    [InlineData("skill-194")]
    [InlineData("skill-195")]
    [InlineData("skill-196")]
    [InlineData("skill-197")]
    [InlineData("skill-198")]
    [InlineData("skill-199")]
    [InlineData("skill-200")]
    [InlineData("skill-201")]
    [InlineData("skill-202")]
    [InlineData("skill-203")]
    [InlineData("skill-209")]
    [InlineData("skill-215")]
    [InlineData("skill-221")]
    [InlineData("skill-348")]
    [InlineData("skill-560")]
    public void The_old_skills_stay_in_the_content(string skillId)
    {
        Assert.NotNull(Content.GetSkill(skillId));
        Assert.DoesNotContain(Content.AllJobs, job => Content.SkillsOf(job.Id).Any(skill => skill.Id == skillId));
    }

    // 規格「Old skills stay with monsters and weapons」
    [Fact]
    public void The_old_skills_stay_with_monsters_and_weapons()
    {
        Assert.NotNull(Content.GetSkill("skill-192"));
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.Skills.Any(skill => skill.Skill.Id == "skill-192"));
        Assert.Equal("skill-209", Content.AllItems.Single(item => item.Id == "item-1831").WeaponSkill?.SkillId);
    }

    // 規格「聖光 by level」
    [Theory]
    [InlineData(1, 18, 5, 120, 15, "")]
    [InlineData(2, 20, 5, 126, 17, "")]
    [InlineData(3, 21, 5, 131, 18, "")]
    [InlineData(4, 23, 5, 137, 20, "")]
    [InlineData(5, 24, 5, 142, 22, " below 50% ×2")]
    [InlineData(6, 26, 4, 148, 23, " below 50% ×2")]
    [InlineData(7, 27, 4, 153, 25, " below 50% ×2")]
    [InlineData(8, 29, 4, 159, 27, " below 50% ×2")]
    [InlineData(9, 30, 4, 164, 28, " below 50% ×2")]
    [InlineData(10, 32, 4, 170, 30, " below 50% ×2")]
    public void Holy_light_follows_its_table(int number, int skillPoints, int cooldown, double percent, double restore, string low)
    {
        var skill = Content.GetSkill("skill-771");
        var level = skill.LevelAt(number);

        Assert.Equal(("聖光", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Empty(level.Effects);
        var strike = Assert.Single(level.Strikes);
        Assert.Equal((StrikeSource.MagicDamage, (double?)percent, 1, (DamageType?)DamageType.Magic, number == 10 ? "DamageMultiplier 125% share above own" : ""),
            (strike.Source, strike.Percent, strike.Hits, strike.DamageType, Modifiers(strike)));
        Assert.Equal($"Restore HitPoints damage {restore}%{low} 0 rounds", Effects(strike.OnHit));
    }

    // 規格「治癒術 by level」
    [Theory]
    [InlineData(1, 26, 6, 3.0, "")]
    [InlineData(2, 28, 6, 3.3, "")]
    [InlineData(3, 30, 6, 3.7, "")]
    [InlineData(4, 32, 6, 4.0, "")]
    [InlineData(5, 34, 6, 4.3, ", Cleanse 1 to Ally 0 rounds")]
    [InlineData(6, 36, 5, 4.7, ", Cleanse 1 to Ally 0 rounds")]
    [InlineData(7, 38, 5, 5.0, ", Cleanse 1 to Ally 0 rounds")]
    [InlineData(8, 40, 5, 5.3, ", Cleanse 1 to Ally 0 rounds")]
    [InlineData(9, 42, 5, 5.7, ", Cleanse 1 to Ally 0 rounds")]
    [InlineData(10, 44, 5, 6.0, ", Cleanse 1 to Ally 0 rounds")]
    public void Heal_follows_its_table(int number, int skillPoints, int cooldown, double ratio, string cleanse)
    {
        var skill = Content.GetSkill("skill-772");
        var level = skill.LevelAt(number);

        Assert.Equal(("治癒術", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.AllyHitPointsBelow, 60)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal($"Restore HitPoints Intelligence×{ratio}{(number == 10 ? " below 30% ×1.5" : "")} to Ally 0 rounds{cleanse}", Effects(level.Effects));
    }

    // 規格「默禱 by level」
    [Theory]
    [InlineData(1, 5000, 2, "")]
    [InlineData(2, 40000, 4, "")]
    [InlineData(3, 180000, 6, "")]
    [InlineData(4, 520000, 8, "")]
    [InlineData(5, 1200000, 10, ", Caster PhysicalArmor 10% 0 rounds, Caster MagicArmor 10% 0 rounds")]
    public void Silent_prayer_follows_its_table(int number, long money, double percent, string armor)
    {
        var skill = Content.GetSkill("skill-773");
        var level = skill.LevelAt(number);

        Assert.Equal(("默禱", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0), (level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal($"RestoreOverTime SkillPoints maximum {percent}% 0 rounds{armor}", Effects(level.Effects));
    }

    // 規格「神恩」：被動、1 級、金額 0、沒有條件與消耗；常駐的低血回復
    [Fact]
    public void Divine_grace_is_the_mastery_skill()
    {
        var skill = Content.GetSkill("skill-608");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("神恩", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack), (skill.Name, skill.Type, skill.Role, skill.Timing));
        Assert.Equal((1, 0L, 0, "Rescue below 25% restore 40% uses 1 0 rounds"), (level.Level, level.Money, level.Cooldown, Effects(level.Effects)));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 四招的說明是 design 表裡的句子
    [Theory]
    [InlineData("skill-771", "祝禱化作一道聖光落在對手身上，光芒散去時，自己的傷口也跟著癒合。")]
    [InlineData("skill-772", "低聲唸完禱詞，柔和的光覆上傷處，痛楚慢慢退去。")]
    [InlineData("skill-773", "戰鬥中也不曾停下的默禱，讓耗去的心神一點一點回來。")]
    [InlineData("skill-608", "倒下之前，總有一道光先一步落在祈禱師身上。")]
    public void The_skills_carry_their_descriptions(string skillId, string description) =>
        Assert.Equal(description, Content.GetSkill(skillId).Description);

    // 規格「The hit heals a share of its damage」：魔法傷害 200 × 120% = 240，打魔法護甲 48 是 200；回 15% → 30，500 → 530。
    // 回復的技能事件緊接在攻擊事件之後；之後怪物打 1 點是 529
    [Fact]
    public void The_hit_of_holy_light_heals_a_share_of_its_damage()
    {
        var outcome = Run(Priest(healthPoints: 500), Monster(magicArmor: 48), [Equip("skill-771", 1)]);

        var round = Round(outcome, 1);
        var hit = AttackBy(outcome, 1, CombatSide.Player);
        var heal = Assert.IsType<SkillEvent>(round[round.IndexOf(hit) + 1]);
        Assert.Equal(200, hit.Damage);
        Assert.Equal(("skill-771", true, 30), (heal.SkillId, heal.Triggered, heal.Heal));
        Assert.Equal(529, AttackBy(outcome, 1, CombatSide.Monster).TargetHealthPointsAfter);
    }

    // 規格「From level 5 the heal doubles below half HP」：魔法傷害 200 × 142% = 284，打魔法護甲 119 是 200；回 22% → 44，HP 低於 50% 時 88
    [Theory]
    [InlineData(500, 44)]
    [InlineData(499, 88)]
    public void From_level_five_holy_light_heals_double_below_half(int healthPoints, int heal)
    {
        var outcome = Run(Priest(healthPoints), Monster(magicArmor: 119), [Equip("skill-771", 5)]);

        Assert.Equal(200, AttackBy(outcome, 1, CombatSide.Player).Damage);
        Assert.Equal(heal, CastsOf(Round(outcome, 1), "skill-771").Single(cast => cast.Triggered).Heal);
    }

    // 規格「Level 10 hits a healthier opponent harder」：魔法傷害 200 × 170% = 340；怪物 HP 比例 40% 不高於祈禱師的 40%，高一點就 ×1.25 → 425。
    // 魔法護甲 0、不暴擊，打出的傷害就是護甲與暴擊之前的傷害
    [Theory]
    [InlineData(4000, 340)]
    [InlineData(4001, 425)]
    public void Level_ten_holy_light_hits_a_healthier_opponent_harder(int monsterHealthPoints, int damage)
    {
        var outcome = Run(Priest(healthPoints: 400), Monster(monsterHealthPoints, 10_000), [Equip("skill-771", 10)]);

        Assert.Equal(damage, AttackBy(outcome, 1, CombatSide.Player).Damage);
    }

    // 規格「It is cast only below 60 percent HP」：智力 100，回復 智力 × 3 = 300
    [Theory]
    [InlineData(1200, new int[0])]
    [InlineData(1199, new[] { 300 })]
    public void Heal_is_cast_only_below_sixty_percent(int healthPoints, int[] heals)
    {
        var outcome = Run(Priest(healthPoints, 2000, intelligence: 100), Monster(), [Equip("skill-772", 1)]);

        Assert.Equal(heals, CastsOf(Round(outcome, 1), "skill-772").Select(cast => cast.Heal));
    }

    // 規格「Level 5 removes one harmful effect」：怪物第 1 回合（祈禱師之後）放護甲 −20%、4 回合，第 2 回合祈禱師發動治癒術時剩 3 回合。
    // 祈禱師從 1300／2000（65%，第 1 回合不發動）開始，第 1 回合被怪物打 111（護甲 160）掉到 60% 以下。
    // 怪物物理傷害 200：第 2 回合打護甲 200 是 100（減益解掉了）、護甲 160 是 111（還在）
    [Theory]
    [InlineData(4, 111)]
    [InlineData(5, 100)]
    public void From_level_five_heal_removes_one_harmful_effect(int level, int hit)
    {
        var lowerArmor = new EquippedSkill(new SkillDefinition("break", "破甲", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, null, null, Rounds: 4)])]), 1, 1);

        var outcome = Run(Priest(1300, 2000, physicalArmor: 200), Monster(physicalDamage: 200), [Equip("skill-772", level)], lowerArmor);

        Assert.Equal((111, 1189), (AttackBy(outcome, 1, CombatSide.Monster).Damage, AttackBy(outcome, 1, CombatSide.Monster).TargetHealthPointsAfter));
        Assert.Single(CastsOf(Round(outcome, 2), "skill-772"));
        Assert.Equal(hit, AttackBy(outcome, 2, CombatSide.Monster).Damage);
    }

    // 寵物與祈禱師同樣的戰鬥值；最大 HP 1000、物理護甲 armor，登場率 100
    private static BattlePet Pet(int physicalArmor = 0) =>
        new("小白", new CombatantState(1000, 1000, 100, 100, Damage.Fixed(1), null, physicalArmor, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: 100);

    // 規格「It heals the pet when the pet is lower」：寵物每場滿血開打，第 1 回合登場、有動，怪物打牠 600 → 400／1000；
    // 第 2 回合（寵物 40%、祈禱師 2000／2000）發動，回復 智力 × 3 = 300 給寵物 → 700，祈禱師沒被回復
    [Fact]
    public void Heal_heals_the_pet_when_the_pet_is_lower()
    {
        var outcome = WogBattle.Run(Priest(2000, 2000, intelligence: 100), Monster(physicalDamage: 600), [Equip("skill-772", 1)], null, new ScriptedRandom(Roll), Pet());

        Assert.Equal((CombatSide.Pet, 400), (AttackBy(outcome, 1, CombatSide.Monster).Target, AttackBy(outcome, 1, CombatSide.Monster).TargetHealthPointsAfter));
        var cast = Assert.Single(CastsOf(Round(outcome, 2), "skill-772"));
        var pet = Assert.Single(Round(outcome, 2).OfType<SkillEvent>(), skill => skill is { Caster: CombatSide.Pet, SkillId: "skill-772" });
        Assert.Equal((0, 300, 700), (cast.Heal, pet.Heal, 400 + pet.Heal));
    }

    // 規格「Level 5 cleanses the pet when only the pet is afflicted」：怪物第 1 回合（我方之後）放護甲 −20%、10 回合，落在這回合有動的寵物身上。
    // 祈禱師 1300／2000（65%）第 1 回合不發動治癒術，另一招付 300 HP 掉到 1000／2000；第 2 回合發動：主角 50% 比寵物低，回復 430 給主角，
    // 主角身上沒有減益，解掉寵物的。怪物物理傷害 200 打寵物：護甲 160 是 111（第 1 回合），解掉後護甲 200 是 100（第 2 回合）
    [Fact]
    public void Level_five_heal_cleanses_the_pet_when_only_the_pet_is_afflicted()
    {
        var lowerArmor = new EquippedSkill(new SkillDefinition("break", "破甲", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, null, null, Rounds: 10)])]), 1, 1);
        var offering = new EquippedSkill(new SkillDefinition("offering", "獻血", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [new SkillCondition(SkillConditionKind.Chance, 100)], [new SkillCost(SkillCostKind.HitPoints, 300)], [new ActsFirstEffect(1)])])
            { Role = SkillRole.Support }, 1, 2);

        var outcome = WogBattle.Run(Priest(1300, 2000, manaPoints: 100, intelligence: 100), Monster(physicalDamage: 200), [Equip("skill-772", 5), offering], null,
            new ScriptedRandom(Roll), Pet(physicalArmor: 200), monsterSkills: [lowerArmor]);

        Assert.Empty(CastsOf(Round(outcome, 1), "skill-772"));
        Assert.Equal((CombatSide.Pet, 111), (AttackBy(outcome, 1, CombatSide.Monster).Target, AttackBy(outcome, 1, CombatSide.Monster).Damage));
        Assert.Equal(430, Assert.Single(CastsOf(Round(outcome, 2), "skill-772")).Heal);
        Assert.Equal((CombatSide.Pet, 100), (AttackBy(outcome, 2, CombatSide.Monster).Target, AttackBy(outcome, 2, CombatSide.Monster).Damage));
    }

    // 沒帶寵物時改前改後同一顆種子的事件相同：把正式技能換回改前的寫法（條件 HitPointsBelow、沒有 target）比整場的事件。
    // 祈禱師從 1100／2000 開始、怪物每下 150，幾回合內就低於門檻、會反覆發動
    [Theory]
    [InlineData("skill-772", 1, 3)]
    [InlineData("skill-772", 5, 11)]
    [InlineData("skill-772", 10, 29)]
    [InlineData("skill-707", 1, 7)]
    [InlineData("skill-707", 5, 13)]
    public void Without_a_pet_the_ally_skills_play_as_before(string skillId, int level, int seed)
    {
        var skill = Content.GetSkill(skillId);
        BattleOutcome Play(SkillDefinition definition) =>
            WogBattle.Run(Priest(1100, 2000, intelligence: 100), Monster(physicalDamage: 150), [new EquippedSkill(definition, level, 1)], null, new SeededRandom(seed));

        var now = Play(skill);

        Assert.Contains(now.Events.OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Player && cast.SkillId == skillId);
        Assert.Equal(Play(AsBefore(skill)).Events, now.Events);
    }

    // 帶著寵物但牠一直沒登場（登場率 0），或一上場就被打倒（最大 HP 100、怪物每下 150，打中就倒、沒打中就滿血）：寵物在場時比例不會比祈禱師低，
    // 所以同一顆種子下整場事件和改前的寫法相同
    [Theory]
    [InlineData("skill-772", 5, 11, "never enters")]
    [InlineData("skill-772", 10, 29, "falls")]
    [InlineData("skill-707", 1, 7, "never enters")]
    [InlineData("skill-707", 5, 13, "falls")]
    public void With_the_pet_off_the_field_or_fallen_the_ally_skills_play_as_before(string skillId, int level, int seed, string pet)
    {
        var skill = Content.GetSkill(skillId);
        var carried = pet == "never enters"
            ? Pet() with { EntryPercent = 0 }
            : Pet() with { State = Pet().State with { HealthPoints = 100, MaxHealthPoints = 100 } };
        BattleOutcome Play(SkillDefinition definition) =>
            WogBattle.Run(Priest(1100, 2000, intelligence: 100), Monster(physicalDamage: 150), [new EquippedSkill(definition, level, 1)], null, new SeededRandom(seed), carried);

        var now = Play(skill);

        Assert.Contains(now.Events.OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Player && cast.SkillId == skillId);
        Assert.Equal(pet == "falls", now.Events.OfType<PetDefeatEvent>().Any());
        Assert.Equal(pet == "falls", now.Events.OfType<PetEnterEvent>().Any());
        Assert.Equal(Play(AsBefore(skill)).Events, now.Events);
    }

    // 改前的寫法：條件 HitPointsBelow、效果沒有 target
    private static SkillDefinition AsBefore(SkillDefinition skill) => skill with
    {
        Levels = [.. skill.Levels.Select(each => each with
        {
            Conditions = [.. each.Conditions.Select(condition => condition.Kind == SkillConditionKind.AllyHitPointsBelow ? condition with { Kind = SkillConditionKind.HitPointsBelow } : condition)],
            Effects = [.. each.Effects.Select(effect => effect switch
            {
                RestoreEffect restore => restore with { Target = null },
                RestoreOverTimeEffect overTime => overTime with { Target = null },
                CleanseEffect cleanse => cleanse with { Target = null },
                _ => effect,
            })],
        })],
    };

    // 規格「Level 10 heals more at low HP」：智力 100，回復 智力 × 6 = 600，HP 低於 30% 時 ×1.5 → 900
    [Theory]
    [InlineData(600, 600)]
    [InlineData(599, 900)]
    public void Level_ten_heal_heals_more_at_low_hit_points(int healthPoints, int heal)
    {
        var outcome = Run(Priest(healthPoints, 2000, intelligence: 100), Monster(), [Equip("skill-772", 10)]);

        Assert.Equal(heal, CastsOf(Round(outcome, 1), "skill-772").Single().Heal);
    }

    // 規格「SP comes back every round」：最大 SP 500、300 SP，每回合開頭回復 2% → 310、320，不佔時間的持續事件
    [Fact]
    public void Silent_prayer_brings_skill_points_back_every_round()
    {
        var outcome = Run(Priest(manaPoints: 300, maxManaPoints: 500), Monster(), [Equip("skill-773", 1)]);

        Assert.Equal([(true, 10, 310)], CastsOf(Round(outcome, 1), "skill-773").Select(cast => (cast.Lasting, cast.ManaPointsGain, cast.ManaPointsAfter)));
        Assert.Equal([(true, 10, 320)], CastsOf(Round(outcome, 2), "skill-773").Select(cast => (cast.Lasting, cast.ManaPointsGain, cast.ManaPointsAfter)));
    }

    // 規格「Level 5 raises both armors」：物理護甲 200、魔法護甲 100 從第 1 回合起是 220、110。
    // 怪物物理傷害 200 打護甲 220 是 95（200 是 100）；怪物的魔法攻擊技能 100 打魔法護甲 110 是 48（100 是 50）
    [Theory]
    [InlineData(4, 100, 50)]
    [InlineData(5, 95, 48)]
    public void Level_five_silent_prayer_raises_both_armors(int level, int physicalHit, int magicHit)
    {
        var magicStrike = new EquippedSkill(new SkillDefinition("bolt", "魔彈", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 100, 1, DamageType.Magic, JudgedAs: null)],
            }]) { Role = SkillRole.Attack }, 1, 1);

        var physical = Run(Priest(physicalArmor: 200, magicArmor: 100), Monster(physicalDamage: 200), [Equip("skill-773", level)]);
        var magic = Run(Priest(physicalArmor: 200, magicArmor: 100), Monster(magicDamage: 100), [Equip("skill-773", level)], magicStrike);

        Assert.Equal(physicalHit, AttackBy(physical, 1, CombatSide.Monster).Damage);
        Assert.Equal(magicHit, AttackBy(magic, 1, CombatSide.Monster).Damage);
    }

    // 規格「Falling below a quarter restores once」：400／1000 被打 160 剩 240，回 400 → 640；之後每回合被打 160，再低於 250 不回復
    [Fact]
    public void Divine_grace_restores_once_when_falling_below_a_quarter()
    {
        var outcome = Run(Priest(healthPoints: 400), Monster(physicalDamage: 160), [Equip("skill-608", 1)]);

        var rescue = Assert.Single(outcome.Events.OfType<SkillEvent>(), cast => cast.TriggerKind == SkillTriggerKind.Rescued);
        var hits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Select(attack => attack.TargetHealthPointsAfter).ToList();
        Assert.Equal(("skill-608", CombatSide.Player, 400), (rescue.SkillId, rescue.Caster, rescue.Heal));
        Assert.Equal([240, 480, 320, 160, 0], hits);
    }

    // 規格「It works on any job」：練滿祈禱師的戰士（滿 HP）裝上神恩；怪物一下打掉最大 HP 約八成，低於 25% 時回復最大 HP 的 40%
    [Fact]
    public void Divine_grace_works_on_any_job()
    {
        var warrior = CombatBridge.ToCombatant(TestCharacters.Default(1, "戰士", 1, 1, DateTimeOffset.UnixEpoch), Content.GetJob("job-6"), []);
        warrior = warrior with { HealthPoints = warrior.MaxHealthPoints };
        var monster = Monster(physicalDamage: warrior.MaxHealthPoints * 8 / 10);

        var outcome = WogBattle.Run(warrior, monster, [Equip("skill-608", 1, slot: 4)], null, new ScriptedRandom(Roll), null);

        var rescue = Assert.Single(outcome.Events.OfType<SkillEvent>(), cast => cast.TriggerKind == SkillTriggerKind.Rescued);
        Assert.Equal((CombatSide.Player, (int)Math.Round(warrior.MaxHealthPoints * 0.4, MidpointRounding.AwayFromZero)), (rescue.Caster, rescue.Heal));
    }
}
