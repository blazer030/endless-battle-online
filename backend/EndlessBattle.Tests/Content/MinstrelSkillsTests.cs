using System.Text.Json.Nodes;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-bard-skills：二階職業吟遊詩人（job-16）與它的技能（正式內容）。
// 戰鬥：命中值與迴避值都是 1000（命中率 70%）、其他評等 0（不暴擊、異常狀態抵抗 0），護甲 0；吟遊詩人敏捷 100、怪物 1，吟遊詩人先攻
public class MinstrelSkillsTests
{
    private static readonly string ContentDirectory = Path.Combine(BackendPaths.BackendDirectory, "content");

    private static readonly JsonGameContent Content = JsonGameContent.Load(ContentDirectory);

    // 改名前 jobs.json 的 job-16 除了 name 以外的內容（2026-12-18 抽出）：成長、補正、權重、轉職條件、parentId、masterySkillId 都不變
    private const string SettingsBeforeTheRename = """
        {"id": "job-16", "tier": 2, "parentId": "job-9", "proficiencyLevelCosts": [4000, 6000, 9000, 13000, 18000], "proficiencyRequirements": [{"jobId": "job-9", "level": 3}],
         "proficiencyLevelBonuses": [{"level": 1, "target": "Evasion", "kind": "Flat", "value": 10}, {"level": 2, "target": "Evasion", "kind": "Flat", "value": 10}, {"level": 3, "target": "Evasion", "kind": "Flat", "value": 10},
         {"level": 4, "target": "Evasion", "kind": "Flat", "value": 10}, {"level": 5, "target": "Evasion", "kind": "Flat", "value": 10}], "masterySkillId": "skill-611", "statRequirements": [], "mainStat": "Spirit",
         "growth": {"strength": [0, 1], "intelligence": [1, 2], "agility": [2, 2], "spirit": [3, 5], "healthPoints": [30, 50], "manaPoints": [8, 12]},
         "damage": {"weights": {"spirit": 1.1, "agility": 0.6}, "physicalMultiplier": 0.3, "magicMultiplier": 0.7, "stability": 70, "normalAttack": "Both"},
         "combatWeights": {"hit": {"agility": 1}, "evasion": {"agility": 0.8, "spirit": 0.35}, "physicalCritical": {"agility": 1}, "magicCritical": {"intelligence": 1},
         "physicalCriticalResistance": {"strength": 1}, "magicCriticalResistance": {"spirit": 1.1}, "magicResistance": {"spirit": 1}, "statusResistance": {"spirit": 1},
         "physicalArmor": {"agility": 0.15}, "magicArmor": {"spirit": 0.25}}, "criticalDamage": {"physical": 150, "magic": 140}, "bonuses": [{"target": "Spirit", "kind": "Percent", "value": 10}]}
        """;

    // 規格「job-16 is 吟遊詩人 and teaches three skills」的名稱部分：叫吟遊詩人，其餘設定不變
    [Fact]
    public void Job_16_is_the_minstrel_with_its_settings_unchanged()
    {
        var job = Content.GetJob("job-16");
        var stored = JsonNode.Parse(File.ReadAllText(Path.Combine(ContentDirectory, "jobs.json")))!["jobs"]!.AsArray().Single(node => node!["id"]!.GetValue<string>() == "job-16")!.AsObject();
        stored.Remove("name");

        Assert.Equal(("吟遊詩人", 2, "job-9", "skill-611"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal("樂手", Content.GetJob("job-9").Name);
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(SettingsBeforeTheRename), stored));
    }

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    private static readonly long[] FiveLevelMoney = [5000, 40000, 180000, 520000, 1200000];

    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private static CombatantState Minstrel(int healthPoints = 10_000, int maxHealthPoints = 10_000, int manaPoints = 1000, int maxManaPoints = 1000, int spirit = 100,
        BattleRatings? ratings = null) =>
        new(healthPoints, maxHealthPoints, manaPoints, maxManaPoints, Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 100, spirit, Element: 0,
            Strength: 10, Intelligence: 10)
        {
            EntryRatings = ratings ?? Ratings,
        };

    private static CombatantState Monster(int physicalDamage = 1) =>
        new(1_000_000, 1_000_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(physicalDamage), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 1, Spirit: 10, Element: 0,
            Strength: 10, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    // 登場率 100：第 1 回合就在場；寵物的暴擊比雙方的敏捷＋精神，和怪物同為 11 時暴擊率 20%
    private static BattlePet Pet(BattleRatings? ratings = null) =>
        new("小白", new CombatantState(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(200), null, 0, 0, Agility: 1, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = ratings ?? Ratings }, [], EntryPercent: 100);

    private static EquippedSkill Equip(string skillId, int level, int slot = 1) => new(Content.GetSkill(skillId), level, slot);

    private static BattleOutcome Run(CombatantState minstrel, IReadOnlyList<EquippedSkill> skills, double roll = 0.5, BattlePet? pet = null, CombatantState? monster = null,
        IReadOnlyList<EquippedSkill>? monsterSkills = null) =>
        WogBattle.Run(minstrel, monster ?? Monster(), skills, null, new ScriptedRandom(roll), pet, monsterSkills: monsterSkills);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static AttackEvent AttackBy(BattleOutcome outcome, int round, CombatSide attacker) =>
        Round(outcome, round).OfType<AttackEvent>().Single(attack => attack.Attacker == attacker);

    private static IEnumerable<SkillEvent> CastsOf(IEnumerable<BattleEvent> events, string skillId) =>
        events.OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Player && cast.SkillId == skillId);

    private static string Effects(IEnumerable<SkillEffect> effects) => string.Join(", ", effects.Select(effect => effect switch
    {
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}%",
        RestoreOverTimeEffect overTime => $"RestoreOverTime {overTime.Resource} maximum {overTime.PercentOfMaximum}%" + (overTime.WhileBuffed ? " while buffed" : ""),
        SilenceEffect silence => $"Silence {silence.Chance}%" + (silence.ChanceBonus is { } bonus ? $" +{bonus.Amount} above {bonus.OpponentHitPointsAbove}%" : ""),
        CastAmplifyEffect amplify => $"CastAmplify {amplify.Chance}% +{amplify.Percent}%",
        _ => effect.GetType().Name,
    } + $" {effect.Rounds} rounds"));

    // 規格「job-16 is 吟遊詩人 and teaches three skills」「The job list shows the new name and skills」：只教三招，奧義 skill-611 叫安可
    [Fact]
    public void Job_16_teaches_the_three_bard_skills()
    {
        var job = Content.GetJob("job-16");

        Assert.Equal([("job-9", 3)], job.ProficiencyRequirements.Select(requirement => (requirement.JobId, requirement.Level)));
        Assert.Equal(["skill-751", "skill-752", "skill-753"], Content.SkillsOf("job-16").Select(skill => skill.Id));
        Assert.Equal(["葬心", "戰歌", "和聲"], Content.SkillsOf("job-16").Select(skill => skill.Name));
        Assert.Equal("安可", Content.GetSkill(job.MasterySkillId!).Name);
    }

    // 同上：舊的七招還在、沒有職業教
    [Theory]
    [InlineData("skill-278")]
    [InlineData("skill-286")]
    [InlineData("skill-294")]
    [InlineData("skill-302")]
    [InlineData("skill-384")]
    [InlineData("skill-482")]
    [InlineData("skill-492")]
    public void The_old_skills_stay_in_the_content(string skillId)
    {
        Assert.NotNull(Content.GetSkill(skillId));
        Assert.DoesNotContain(Content.AllJobs, job => Content.SkillsOf(job.Id).Any(skill => skill.Id == skillId));
    }

    // 規格「Monsters and weapons keep the old skills」；同名的葬心 skill-384 沒有變成新的那一招，唯一帶它的 monster-471 隨天空之城重做移出
    [Fact]
    public void Weapons_still_use_the_old_skills()
    {
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.Skills.Any(skill => skill.Skill.Id == "skill-384"));
        Assert.Equal("skill-294", Content.AllItems.Single(item => item.Id == "item-1832").WeaponSkill?.SkillId);
        Assert.Empty(Content.GetSkill("skill-384").Levels.SelectMany(level => level.Strikes));
    }

    // 規格「葬心 by level」
    [Theory]
    [InlineData(1, 14, 6, 200, 20, 2)]
    [InlineData(2, 15, 6, 210, 22, 2)]
    [InlineData(3, 17, 6, 230, 23, 2)]
    [InlineData(4, 18, 6, 240, 25, 2)]
    [InlineData(5, 19, 6, 250, 27, 2)]
    [InlineData(6, 21, 5, 270, 28, 2)]
    [InlineData(7, 22, 5, 280, 30, 2)]
    [InlineData(8, 23, 5, 290, 32, 2)]
    [InlineData(9, 25, 5, 310, 33, 2)]
    [InlineData(10, 26, 5, 320, 35, 3)]
    public void Dirge_follows_its_table(int number, int skillPoints, int cooldown, double percent, int chance, int rounds)
    {
        var skill = Content.GetSkill("skill-751");
        var level = skill.LevelAt(number);

        Assert.Equal(("葬心", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Empty(level.Effects);
        var strike = Assert.Single(level.Strikes);
        Assert.Equal((StrikeSource.Spirit, (double?)percent, 1, (DamageType?)DamageType.Magic, (AttackKind?)AttackKind.Magic, 0),
            (strike.Source, strike.Percent, strike.Hits, strike.DamageType, strike.JudgedAs, strike.Modifiers.Count));
        Assert.Equal($"Silence {chance}%{(number >= 5 ? " +15 above 50%" : "")} {rounds} rounds", Effects(strike.OnHit));
    }

    // 規格「戰歌 by level」
    [Theory]
    [InlineData(1, 22, 8, 3, 15)]
    [InlineData(2, 24, 8, 3, 17)]
    [InlineData(3, 25, 8, 3, 18)]
    [InlineData(4, 27, 8, 4, 20)]
    [InlineData(5, 28, 8, 4, 22)]
    [InlineData(6, 30, 7, 4, 23)]
    [InlineData(7, 31, 7, 4, 25)]
    [InlineData(8, 33, 7, 5, 27)]
    [InlineData(9, 34, 7, 5, 28)]
    [InlineData(10, 36, 7, 5, 30)]
    public void War_song_follows_its_table(int number, int skillPoints, int cooldown, int rounds, double percent)
    {
        var skill = Content.GetSkill("skill-752");
        var level = skill.LevelAt(number);
        var hit = number >= 5 ? $", Caster HitRating 10% {rounds} rounds" : "";
        var restore = number == 10 ? ", RestoreOverTime SkillPoints maximum 10% 5 rounds" : "";

        Assert.Equal(("戰歌", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal($"OwnSide PhysicalDamage {percent}% {rounds} rounds, OwnSide MagicDamage {percent}% {rounds} rounds{hit}{restore}", Effects(level.Effects));
    }

    // 規格「和聲 by level」
    [Theory]
    [InlineData(1, 1, "")]
    [InlineData(2, 1.5, "")]
    [InlineData(3, 2, "")]
    [InlineData(4, 2.5, "")]
    [InlineData(5, 3, ", RestoreOverTime SkillPoints maximum 2% while buffed 0 rounds")]
    public void Harmony_follows_its_table(int number, double percent, string skillPoints)
    {
        var skill = Content.GetSkill("skill-753");
        var level = skill.LevelAt(number);

        Assert.Equal(("和聲", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((FiveLevelMoney[number - 1], 0), (level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal($"RestoreOverTime HitPoints maximum {percent}% while buffed 0 rounds{skillPoints}", Effects(level.Effects));
    }

    // 規格「安可」：被動、1 級、金額 0、沒有條件與消耗；常駐的施放時放大
    [Fact]
    public void Encore_is_the_mastery_skill()
    {
        var skill = Content.GetSkill("skill-611");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("安可", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack), (skill.Name, skill.Type, skill.Role, skill.Timing));
        Assert.Equal((1, 0L, 0, "CastAmplify 25% +100% 0 rounds"), (level.Level, level.Money, level.Cooldown, Effects(level.Effects)));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 四招的說明是 design 裡的句子
    [Theory]
    [InlineData("skill-751", "一段叫人心頭發冷的旋律，聽見的人忘了怎麼出招。")]
    [InlineData("skill-752", "唱給並肩作戰的夥伴聽，歌聲不停，鬥志不減。")]
    [InlineData("skill-753", "歌聲還在的時候，傷口也跟著慢慢癒合。")]
    [InlineData("skill-611", "再來一次——這回唱得更響。")]
    public void The_skills_carry_their_descriptions(string skillId, string description) =>
        Assert.Equal(description, Content.GetSkill(skillId).Description);

    // 規格「The damage comes from spirit」：精神 100 × 200% = 200；自己魔法傷害 +30% 生效與否都是 200（魔法護甲 0、擲 0.5 不暴擊）
    [Fact]
    public void The_damage_of_dirge_comes_from_spirit()
    {
        var raise = new EquippedSkill(new SkillDefinition("raise", "raise", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, 30, null, null, Rounds: 3)])])
            { Role = SkillRole.Support }, 1, 2);

        var plain = Run(Minstrel(), [Equip("skill-751", 1)]);
        var raised = Run(Minstrel(), [Equip("skill-751", 1), raise]);

        Assert.Equal((200, 200), (AttackBy(plain, 1, CombatSide.Player).Damage, AttackBy(raised, 1, CombatSide.Player).Damage));
    }

    // 規格「A healthy monster is silenced more often from level 5」：怪物最大 HP 1000、那一下之後的 HP → 擲的機率（擲機率 − 0.01 中、剛好機率不中）
    [Theory]
    [InlineData(4, 900, 25)]
    [InlineData(5, 900, 42)]
    [InlineData(5, 500, 27)]
    [InlineData(10, 501, 50)]
    public void A_healthy_monster_is_silenced_more_often_from_level_five(int level, int healthPointsAfterTheHit, int chance)
    {
        int SilenceRounds(double roll)
        {
            var caster = new SkillCaster(Minstrel(), [Equip("skill-751", level)]);
            caster.CastAttack(10_000, 1000, new ScriptedRandom(0.0));
            return caster.StrikeLanded(0, damage: 100, 10_000, 1000, new ScriptedRandom(roll), healthPointsAfterTheHit, 0, 0, 0, opponentMaxHealthPoints: 1000)?.SilenceRounds ?? 0;
        }

        var rounds = level == 10 ? 3 : 2;
        Assert.Equal((rounds, 0), (SilenceRounds((chance - 0.01) / 100), SilenceRounds(chance / 100.0)));
    }

    // 規格「A silenced monster uses no active skill」：怪物回合結束時發動的技能（機率 100、冷卻 0）；第 1 回合吟遊詩人用葬心、擲 0.1 封鎖 2 回合：
    // 第 1、2 回合怪物不發動，第 3 回合發動（第 2 回合葬心冷卻中）
    [Fact]
    public void A_silenced_monster_uses_no_active_skill()
    {
        var howl = new EquippedSkill(new SkillDefinition("howl", "howl", SkillType.Active, SkillTiming.RoundEnd, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalArmor, 1, null, null, Rounds: 1)])])
            { Role = SkillRole.Support }, 1, 1);

        var outcome = Run(Minstrel(), [Equip("skill-751", 1)], roll: 0.1, monsterSkills: [howl]);

        Assert.Equal([false, false, true], [.. Enumerable.Range(1, 3).Select(round => Round(outcome, round).OfType<SkillEvent>().Any(cast => cast.Caster == CombatSide.Monster && cast.SkillId == "howl"))]);
    }

    // 規格「The hero and the pet both strike harder」：戰歌 Lv1 在第 1 回合發動，物理傷害 100 → 115、寵物 200 → 230（擲 0.5 都打中、不暴擊）
    [Fact]
    public void War_song_raises_the_hero_and_the_pet()
    {
        var outcome = Run(Minstrel(), [Equip("skill-752", 1)], pet: Pet());

        Assert.Equal((115, 230), (AttackBy(outcome, 1, CombatSide.Player).Damage, AttackBy(outcome, 1, CombatSide.Pet).Damage));
    }

    // 規格「Without a pet only the caster is changed」：沒帶寵物照樣發動、持續 3 回合，自己 115
    [Fact]
    public void War_song_without_a_pet_changes_only_the_caster()
    {
        var outcome = Run(Minstrel(), [Equip("skill-752", 1)]);

        Assert.Single(CastsOf(Round(outcome, 1), "skill-752"));
        Assert.Equal([115, 115, 115, 100], [.. Enumerable.Range(1, 4).Select(round => AttackBy(outcome, round, CombatSide.Player).Damage)]);
        // 魔法傷害同樣 +15%
        var caster = new SkillCaster(Minstrel(), [Equip("skill-752", 1)]);
        Assert.Single(caster.CastBeforeAttack(10_000, 1000, new ScriptedRandom(0.5)));
        Assert.Equal((1.15, 1.15), (Math.Round(caster.Current.PhysicalDamage, 10), Math.Round(caster.Current.MagicDamage, 10)));
    }

    // 規格「The hit rating of level 5 is the caster's only」：命中值 1000 → 1100 時命中率 73%、1000 時 70%；擲 0.72：吟遊詩人打中、寵物沒打中
    [Fact]
    public void The_hit_rating_of_war_song_is_the_casters_only()
    {
        var outcome = Run(Minstrel(), [Equip("skill-752", 5)], roll: 0.72, pet: Pet());

        Assert.Equal((true, false), (AttackBy(outcome, 1, CombatSide.Player).Parts.Single().Hit, AttackBy(outcome, 1, CombatSide.Pet).Parts.Single().Hit));
    }

    // 規格「Level 10 restores SP each round」：最大 SP 500、136 SP，第 1 回合發動（消耗 36）後剩 100；之後 5 回合（第 2～6 回合）開頭各回復 50、第 7 回合沒有
    [Fact]
    public void Level_ten_war_song_restores_skill_points_each_round()
    {
        var outcome = Run(Minstrel(manaPoints: 136, maxManaPoints: 500), [Equip("skill-752", 10)]);

        var cast = Assert.Single(CastsOf(Round(outcome, 1), "skill-752"));
        Assert.Equal(100, cast.ManaPointsAfter);
        Assert.Equal([50, 50, 50, 50, 50, 0], [.. Enumerable.Range(2, 6).Select(round => CastsOf(Round(outcome, round), "skill-752").Where(restore => restore.Lasting).Sum(restore => restore.ManaPointsGain))]);
    }

    // 戰歌的條件是機率 100、開場就發動，所以下面的戰鬥都在第 1 回合發動（規格的例子寫第 2 回合，回合數整體往前一回合）

    private static IEnumerable<SkillEvent> HarmonyIn(BattleOutcome outcome, int round) => CastsOf(Round(outcome, round), "skill-753");

    // 規格「It restores while 戰歌 lasts」：最大 HP 2000、1000 HP，和聲 Lv3（2% = 40）；戰歌 Lv1 第 1 回合發動、3 回合：
    // 第 2、3、4 回合開頭各回復 40，第 1、5 回合沒有
    [Fact]
    public void Harmony_restores_while_war_song_lasts()
    {
        var outcome = Run(Minstrel(1000, 2000), [Equip("skill-752", 1), Equip("skill-753", 3, slot: 8)]);

        Assert.Equal([0, 40, 40, 40, 0], [.. Enumerable.Range(1, 5).Select(round => HarmonyIn(outcome, round).Sum(restore => restore.Heal))]);
    }

    // 規格「Without a buff it restores nothing」：只裝和聲 Lv5、HP 一半，5 回合都沒有和聲的事件
    [Fact]
    public void Harmony_without_a_buff_restores_nothing()
    {
        var outcome = Run(Minstrel(1000, 2000), [Equip("skill-753", 5, slot: 8)]);

        Assert.Empty(Enumerable.Range(1, 5).SelectMany(round => HarmonyIn(outcome, round)));
    }

    // 規格「Level 5 restores SP as well」：最大 HP 2000、1000 HP，最大 SP 500、122 SP（戰歌 Lv1 消耗 22 後剩 100）；
    // 戰歌在第 1 回合結束時還在，第 2 回合開頭回復 HP 3% = 60 與 SP 2% = 10，是同一筆持續事件
    [Fact]
    public void Level_five_harmony_restores_skill_points_as_well()
    {
        var outcome = Run(Minstrel(1000, 2000, manaPoints: 122, maxManaPoints: 500), [Equip("skill-752", 1), Equip("skill-753", 5, slot: 8)]);

        var restore = Assert.Single(HarmonyIn(outcome, 2));
        Assert.Equal((true, 60, 10), (restore.Lasting, restore.Heal, restore.ManaPointsGain));
    }

    // 規格「A successful roll doubles 戰歌」：安可擲 0.2499（機率 25 中）：3 回合內 130 與 260，安可的放大事件緊接在戰歌的事件之後
    [Fact]
    public void A_successful_encore_doubles_war_song()
    {
        var outcome = Run(Minstrel(), [Equip("skill-752", 1), Equip("skill-611", 1, slot: 8)], roll: 0.2499, pet: Pet());

        var round = Round(outcome, 1);
        var song = CastsOf(round, "skill-752").Single();
        var amplified = Assert.IsType<SkillEvent>(round[round.IndexOf(song) + 1]);
        Assert.Equal(("skill-611", SkillTriggerKind.Amplified), (amplified.SkillId, amplified.TriggerKind));
        Assert.Equal([(130, 260), (130, 260), (130, 260), (100, 200)],
            [.. Enumerable.Range(1, 4).Select(number => (AttackBy(outcome, number, CombatSide.Player).Damage, AttackBy(outcome, number, CombatSide.Pet).Damage))]);
    }

    // 規格「A failed roll leaves 戰歌 as it is」：擲 0.25 不中：115，沒有安可的事件
    [Fact]
    public void A_failed_encore_leaves_war_song_as_it_is()
    {
        var outcome = Run(Minstrel(), [Equip("skill-752", 1), Equip("skill-611", 1, slot: 8)], roll: 0.25, pet: Pet());

        Assert.Equal(115, AttackBy(outcome, 1, CombatSide.Player).Damage);
        Assert.Empty(CastsOf(outcome.Events, "skill-611"));
    }

    // 規格「It works on any job」：練滿吟遊詩人的戰士裝上安可，發動一招有條件、自己物理傷害 +20% 的輔助技能，擲中時那一次變成 +40%
    [Theory]
    [InlineData(0.2499, 1.4)]
    [InlineData(0.25, 1.2)]
    public void Encore_works_on_any_job(double roll, double physicalDamage)
    {
        var warrior = CombatBridge.ToCombatant(TestCharacters.Default(1, "戰士", 1, 1, DateTimeOffset.UnixEpoch), Content.GetJob("job-6"), []);
        var fury = new EquippedSkill(new SkillDefinition("fury", "fury", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 3)])])
            { Role = SkillRole.Support }, 1, 1);
        var caster = new SkillCaster(warrior, [fury, Equip("skill-611", 1, slot: 4)]);

        Assert.Single(caster.CastBeforeAttack(warrior.HealthPoints, warrior.ManaPoints, new ScriptedRandom(roll)));
        Assert.Equal(physicalDamage, caster.Current.PhysicalDamage, precision: 10);
    }
}
