using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-swordsman-skills：二階職業劍士（job-10）與它的技能（正式內容）
public class SwordsmanSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    // 物理傷害固定 100、護甲 0；力量 100 讓 SP 消耗不成問題
    private static CombatantState Swordsman() =>
        new(1000, MaxHealthPoints: 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 0);

    // 力量 20 等於劍士的敏捷：物理暴擊率 20%，擲 0.5 不暴擊
    private static CombatantState Dummy(int physicalArmor = 0) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(10), Damage.Part(0), PhysicalArmor: physicalArmor, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: 20, Intelligence: 0);

    private static EquippedSkill Equip(string skillId, int level, int slot = 1) => new(Content.GetSkill(skillId), level, slot);

    // 劍士的技能在哪幾回合發動（觸發的技能事件不算）
    private static List<int> RoundsUsed(BattleOutcome outcome, string skillId)
    {
        var rounds = new List<int>();
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Player, Triggered: false } skill && skill.SkillId == skillId)
            {
                rounds.Add(round);
            }
        }

        return rounds;
    }

    // 劍士每一回合的攻擊（第 1 回合起，每回合一份清單）
    private static List<List<AttackEvent>> PlayerAttacksByRound(BattleOutcome outcome)
    {
        var rounds = new List<List<AttackEvent>>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent)
            {
                rounds.Add([]);
            }
            else if (battleEvent is AttackEvent { Attacker: CombatSide.Player } attack)
            {
                rounds[^1].Add(attack);
            }
        }

        return rounds;
    }

    private static string Strikes(SkillLevel level) =>
        string.Join(", ", level.Strikes.Select(strike => $"{strike.Source} {strike.DamageType} {strike.Percent}% ×{strike.Hits}"
            + (strike.When is { } when ? $" {when}" : "")
            + string.Concat(strike.OnHit.Select(effect => effect is StatChangeEffect change
                ? $" onHit {change.Target} {change.Stat} {change.Percent}% {change.Rounds} round"
                : $" onHit {effect.GetType().Name}"))));

    private static string Effects(SkillLevel level) => string.Join(", ", level.Effects.Select(effect => effect switch
    {
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds"
            + (change.Extension is { } extension ? $" extension {extension.Trigger} {extension.Rounds}/{extension.Maximum}" : ""),
        ArmorIgnoreEffect ignore => $"ArmorIgnore {ignore.Percent}"
            + (ignore.Stacking is { } stacking ? $" stacking {stacking.Trigger} {stacking.Maximum}" : ""),
        ReduceCooldownEffect reduction => $"ReduceCooldown {reduction.Role} {reduction.Amount} {reduction.Trigger}",
        _ => effect.GetType().Name,
    }));

    // 規格「job-10 is 劍士 and teaches three skills」：改名劍士，其餘設定不變；只教三招，奧義仍是 skill-605（劍意）
    [Fact]
    public void Job_ten_is_the_swordsman()
    {
        var job = Content.GetJob("job-10");

        Assert.Equal(("劍士", 2, "job-6", "skill-605"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal([("job-6", 3)], job.ProficiencyRequirements.Select(requirement => (requirement.JobId, requirement.Level)));
        Assert.Equal(["十字斬", "戰吼", "斬鐵"], Content.SkillsOf("job-10").Select(skill => skill.Name));
        Assert.Equal(["skill-711", "skill-712", "skill-713"], Content.SkillsOf("job-10").Select(skill => skill.Id));
        Assert.Equal("劍意", Content.GetSkill(job.MasterySkillId!).Name);
    }

    // 規格「job-10 is 劍士 and teaches three skills」：舊的五招還在，怪物與武器照樣用得到
    [Theory]
    [InlineData("skill-119")]
    [InlineData("skill-126")]
    [InlineData("skill-132")]
    [InlineData("skill-137")]
    public void The_old_skills_stay_for_monsters(string skillId)
    {
        Assert.NotNull(Content.GetSkill(skillId));
        Assert.Contains(Content.AllMonsters, monster => monster.Skills.Any(skill => skill.Skill.Id == skillId));
    }

    // 同一條規格：skill-414 也還在；用它的怪物只有 monster-479、monster-481，隨時光之流，真理之鑰一起移除（變更 tier-two-mage），現在沒有怪物用它
    [Fact]
    public void The_old_skill_without_a_monster_stays_in_the_content() =>
        Assert.Equal("skill-414", Content.GetSkill("skill-414").Id);

    [Fact]
    public void A_weapon_still_grants_an_old_skill() =>
        Assert.Contains(Content.AllItems, item => item.WeaponSkill?.SkillId == "skill-132");

    // 規格「十字斬 by level」
    [Theory]
    [InlineData(1, 12, 5, "PhysicalDamage Physical 105% ×2")]
    [InlineData(2, 13, 5, "PhysicalDamage Physical 110% ×2")]
    [InlineData(3, 14, 5, "PhysicalDamage Physical 115% ×2")]
    [InlineData(4, 15, 5, "PhysicalDamage Physical 120% ×2")]
    [InlineData(5, 16, 5, "PhysicalDamage Physical 125% ×1 onHit Opponent PhysicalArmor -20% 1 round, PhysicalDamage Physical 125% ×1")]
    [InlineData(6, 17, 4, "PhysicalDamage Physical 130% ×1 onHit Opponent PhysicalArmor -20% 1 round, PhysicalDamage Physical 130% ×1")]
    [InlineData(7, 18, 4, "PhysicalDamage Physical 135% ×1 onHit Opponent PhysicalArmor -20% 1 round, PhysicalDamage Physical 135% ×1")]
    [InlineData(8, 19, 4, "PhysicalDamage Physical 140% ×1 onHit Opponent PhysicalArmor -20% 1 round, PhysicalDamage Physical 140% ×1")]
    [InlineData(9, 20, 4, "PhysicalDamage Physical 145% ×1 onHit Opponent PhysicalArmor -20% 1 round, PhysicalDamage Physical 145% ×1")]
    [InlineData(10, 21, 4,
        "PhysicalDamage Physical 150% ×1 onHit Opponent PhysicalArmor -20% 1 round, PhysicalDamage Physical 150% ×1, PhysicalDamage Physical 75% ×1 AllPreviousStrikesHit")]
    public void Cross_slash_follows_its_table(int number, int skillPoints, int cooldown, string strikes)
    {
        var skill = Content.GetSkill("skill-711");
        var level = skill.LevelAt(number);

        Assert.Equal(("十字斬", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal(TenLevelMoney[number - 1], level.Money);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal((cooldown, strikes, ""), (level.Cooldown, Strikes(level), Effects(level)));
    }

    // 規格「戰吼 by level」
    [Theory]
    [InlineData(1, 18, "Caster PhysicalDamage 20% 4 rounds")]
    [InlineData(2, 19, "Caster PhysicalDamage 22% 4 rounds")]
    [InlineData(3, 21, "Caster PhysicalDamage 24% 4 rounds")]
    [InlineData(4, 22, "Caster PhysicalDamage 27% 4 rounds")]
    [InlineData(5, 23, "Caster PhysicalDamage 29% 4 rounds, Caster HitRating 10% 4 rounds")]
    [InlineData(6, 25, "Caster PhysicalDamage 31% 4 rounds, Caster HitRating 10% 4 rounds")]
    [InlineData(7, 26, "Caster PhysicalDamage 33% 4 rounds, Caster HitRating 10% 4 rounds")]
    [InlineData(8, 27, "Caster PhysicalDamage 36% 4 rounds, Caster HitRating 10% 4 rounds")]
    [InlineData(9, 29, "Caster PhysicalDamage 38% 4 rounds, Caster HitRating 10% 4 rounds")]
    [InlineData(10, 30, "Caster PhysicalDamage 40% 4 rounds extension AttackSkillHit 1/2, Caster HitRating 10% 4 rounds extension AttackSkillHit 1/2")]
    public void War_cry_follows_its_table(int number, int skillPoints, string effects)
    {
        var skill = Content.GetSkill("skill-712");
        var level = skill.LevelAt(number);

        Assert.Equal(("戰吼", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal(TenLevelMoney[number - 1], level.Money);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal((8, effects), (level.Cooldown, Effects(level)));
        Assert.Empty(level.Strikes);
    }

    // 規格「斬鐵 by level」
    [Theory]
    [InlineData(1, 5000, "ArmorIgnore 15")]
    [InlineData(2, 40000, "ArmorIgnore 17")]
    [InlineData(3, 180000, "ArmorIgnore 19")]
    [InlineData(4, 520000, "ArmorIgnore 21")]
    [InlineData(5, 1200000, "ArmorIgnore 25, ArmorIgnore 2 stacking AttackHit 5")]
    public void Armor_cleave_follows_its_table(int number, long money, string effects)
    {
        var skill = Content.GetSkill("skill-713");
        var level = skill.LevelAt(number);

        Assert.Equal(("斬鐵", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0, effects), (level.Money, level.Cooldown, Effects(level)));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「劍意」：被動、1 級、金額 0、沒有條件與消耗；普通攻擊命中時攻擊技能冷卻 -1
    [Fact]
    public void Sword_intent_is_the_mastery_skill()
    {
        var skill = Content.GetSkill("skill-605");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("劍意", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack), (skill.Name, skill.Type, skill.Role, skill.Timing));
        Assert.Equal((1, 0L, 0, "ReduceCooldown Attack 1 NormalAttackHit"), (level.Level, level.Money, level.Cooldown, Effects(level)));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「The first hit lowers the armor for the second」：十字斬 Lv 5 打護甲 50 的對手，兩下都中、不暴擊 →
    // 第一下照護甲 50、第二下照 40。擲骰一律 0.5：怪物先攻、打中不暴擊
    [Fact]
    public void The_first_hit_lowers_the_armor_for_the_second()
    {
        var outcome = WogBattle.Run(Swordsman(), Dummy(physicalArmor: 50), [Equip("skill-711", 5)], new ScriptedRandom(0.5));

        Assert.Equal([CombatFormulas.Mitigate(125, 50, 0), CombatFormulas.Mitigate(125, 40, 0)], PlayerAttacksByRound(outcome)[0].Select(attack => attack.Damage));
    }

    // 規格「The third hit needs both」：十字斬 Lv 10 兩下都中 → 同一次出手再打 75%；都落空 → 沒有第三下、也不記落空
    [Theory]
    [InlineData(0.5, new[] { 150, 150, 75 })]
    [InlineData(0.99, new[] { 0, 0 })]
    public void The_third_hit_needs_both(double roll, int[] damages)
    {
        var outcome = WogBattle.Run(Swordsman(), Dummy(), [Equip("skill-711", 10)], new ScriptedRandom(roll));

        Assert.Equal(damages, PlayerAttacksByRound(outcome)[0].Select(attack => attack.Damage));
    }

    // 規格「Attack skill hits extend 戰吼」：戰吼 Lv 10 發動後，十字斬 Lv 10 同一回合三下都中 → 兩個效果多 2 回合，
    // 第 5、6 回合仍吃得到物理傷害 +40%（第 6 回合十字斬冷卻好了，第一下 150% × 1.4 = 210），第 7 回合才沒有。擲骰一律 0.5：怪物先攻、打中不暴擊
    [Fact]
    public void Attack_skill_hits_extend_the_war_cry()
    {
        var outcome = WogBattle.Run(Swordsman(), Dummy(), [Equip("skill-711", 10), Equip("skill-712", 10, slot: 2)], new ScriptedRandom(0.5));

        var rounds = PlayerAttacksByRound(outcome);
        Assert.Equal(3, rounds[0].Count);
        Assert.Equal([140, 140, 140, 140, 210], new[] { 1, 2, 3, 4, 5 }.Select(round => rounds[round][0].Damage));
        Assert.Equal(100, rounds[6][0].Damage);
    }

    // 同上，命中 +10% 那個效果也延長：命中 200 的劍士第 5、6 回合仍是 220，第 7 回合回到 200（沒有延長時第 5 回合就回到 200）
    [Fact]
    public void Attack_skill_hits_extend_the_war_cry_hit_rate_too()
    {
        var swordsman = Swordsman() with { EntryRatings = new BattleRatings(Hit: 200, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0, PhysicalCriticalResistance: 0,
            MagicCriticalResistance: 0, MagicResistance: 0, StatusResistance: 0) };
        var caster = new SkillCaster(swordsman, [Equip("skill-711", 10), Equip("skill-712", 10, slot: 2)]);
        var random = new ScriptedRandom(0.5);

        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastBeforeAttack(swordsman.HealthPoints, swordsman.ManaPoints, random));
        Assert.Single(caster.CastAttack(swordsman.HealthPoints, swordsman.ManaPoints, random));
        for (var hit = 0; hit < 3; hit++)
        {
            caster.AttackSkillHitLanded();
        }

        var hitByRound = new List<int>();
        for (var round = 2; round <= 7; round++)
        {
            caster.ExpireAtRoundStart();
            hitByRound.Add(caster.Current.ApplyToCaster(swordsman).Hit);
        }

        Assert.Equal([220, 220, 220, 220, 220, 200], hitByRound);
    }

    // 規格「斬鐵 at level 5 grows with hits」：護甲 100 的對手，第 n 下無視 25% + 2% × min(n − 1, 5)。擲骰一律 0.5：每回合普通攻擊打中
    [Fact]
    public void Armor_cleave_at_level_five_grows_with_hits()
    {
        var outcome = WogBattle.Run(Swordsman(), Dummy(physicalArmor: 100), [Equip("skill-713", 5, slot: 4)], new ScriptedRandom(0.5));

        int[] ignored = [25, 27, 29, 31, 33, 35, 35, 35, 35];
        Assert.Equal(ignored.Select(percent => CombatFormulas.Mitigate(100, 100 - percent, 0)), PlayerAttacksByRound(outcome).Take(9).Select(round => round[0].Damage));
    }

    // 規格「A normal attack shortens 十字斬's cooldown」：十字斬 Lv 1 第 1 回合用掉（冷卻 5），第 2 回合普通攻擊打中、第 3 回合落空、之後都落空 →
    // 冷卻 4、3、2、1、0，第 6 回合再發動；第 3 回合也打中時第 5 回合就能再發動（沒有劍意是第 7 回合）。
    // 擲骰：每回合先攻 → 怪物命中、暴擊、傷害 → 劍士（第 1 回合發動與兩下；之後普通攻擊命中、暴擊、傷害，落空 0.99）；第 3 回合之後一律 0.99
    [Theory]
    [InlineData(false, 6)]
    [InlineData(true, 5)]
    public void A_normal_attack_shortens_the_cross_slash_cooldown(bool thirdRoundLands, int nextRound)
    {
        double[] land = [0.5, 0.5, 0.5];
        double[] monster = [0.5, 0.5, 0.5];
        double[] roundOne = [0.5, .. monster, 0.5, .. land, .. land];
        double[] roundTwo = [0.5, .. monster, .. land];
        double[] roundThree = [0.5, .. monster, .. thirdRoundLands ? land : [0.99]];
        var random = new ScriptedRandom(0.99, [.. roundOne, .. roundTwo, .. roundThree]);

        var outcome = WogBattle.Run(Swordsman(), Dummy(), [Equip("skill-711", 1), Equip("skill-605", 1, slot: 4)], random);

        Assert.Equal([1, nextRound], RoundsUsed(outcome, "skill-711").Take(2));
    }

    // 規格「Support skills are not shortened」：戰吼冷卻 8，普通攻擊每回合都打中也只照出手倒數，第 10 回合才再發動
    [Fact]
    public void Support_skills_are_not_shortened()
    {
        var outcome = WogBattle.Run(Swordsman(), Dummy(), [Equip("skill-712", 1, slot: 2), Equip("skill-605", 1, slot: 4)], new ScriptedRandom(0.5));

        Assert.Equal([1, 10], RoundsUsed(outcome, "skill-712").Take(2));
    }
}
