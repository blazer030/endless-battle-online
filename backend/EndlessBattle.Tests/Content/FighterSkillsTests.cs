using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-fighter-skills：二階職業格鬥家（job-15）與它的技能（正式內容）
public class FighterSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    private static string Effects(SkillLevel level) => string.Join(", ", level.Effects.Select(effect => effect switch
    {
        StatChangeEffect { Stacking: { } stacking } change =>
            $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds stacking {stacking.Trigger} {stacking.Maximum} {stacking.Rounds} rounds reset {stacking.ResetOnMiss}",
        StatChangeEffect { Amount: { } amount } change => $"{change.Target} {change.Stat} +{amount} {change.Rounds} rounds",
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds",
        _ => effect.GetType().Name,
    }));

    private static string Strikes(SkillLevel level) => string.Join(", ", level.Strikes.Select(strike =>
        $"{strike.Source} {strike.Percent}% x{strike.Hits} {strike.DamageType}{(strike.When is { } when ? $" {when}" : "")}{(strike.CountsAsNormalAttack ? " normal" : "")}"));

    // 規格「job-15 is 格鬥家 and teaches three skills」的「The job list shows 格鬥家」：名稱改格鬥家、其餘設定不變；
    // 只教三招，奧義仍是 skill-610（改寫成氣貫）
    [Fact]
    public void Job_fifteen_is_the_fighter()
    {
        var job = Content.GetJob("job-15");

        Assert.Equal(("格鬥家", 2, "job-8", "skill-610"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal([("job-8", 3)], job.ProficiencyRequirements.Select(requirement => (requirement.JobId, requirement.Level)));
        Assert.Equal("盜賊", Content.GetJob("job-8").Name);
        Assert.Equal(["skill-761", "skill-762", "skill-763"], Content.SkillsOf("job-15").Select(skill => skill.Id));
        Assert.Equal(["流星拳", "心眼", "鐵布衫"], Content.SkillsOf("job-15").Select(skill => skill.Name));
        Assert.Equal("氣貫", Content.GetSkill(job.MasterySkillId!).Name);
    }

    // 同上：舊的七招還在、沒有職業教；列著它們的怪物照樣用（skill-550 原本就沒有怪物用）
    [Theory]
    [InlineData("skill-254", 12)]
    [InlineData("skill-261", 10)]
    [InlineData("skill-267", 8)]
    [InlineData("skill-273", 9)]
    [InlineData("skill-444", 4)]
    [InlineData("skill-464", 2)]
    [InlineData("skill-550", 0)]
    public void The_old_skills_stay_in_the_content(string skillId, int monsters)
    {
        Assert.NotNull(Content.GetSkill(skillId));
        Assert.DoesNotContain(Content.AllJobs, job => Content.SkillsOf(job.Id).Any(skill => skill.Id == skillId));
        Assert.Equal(monsters, Content.AllMonsters.Count(monster => monster.Skills.Any(skill => skill.Skill.Id == skillId)));
    }

    // 同上：舊的流星拳（skill-261）、心眼（skill-227）和新的同名、是不同的技能
    [Fact]
    public void The_old_skills_of_the_same_name_stay_apart()
    {
        Assert.Equal(("流星拳", "流星拳"), (Content.GetSkill("skill-261").Name, Content.GetSkill("skill-761").Name));
        Assert.Equal(("心眼", "心眼"), (Content.GetSkill("skill-227").Name, Content.GetSkill("skill-762").Name));
        Assert.NotSame(Content.GetSkill("skill-261"), Content.GetSkill("skill-761"));
        Assert.NotSame(Content.GetSkill("skill-227"), Content.GetSkill("skill-762"));
    }

    // 規格「流星拳 by level」
    [Theory]
    [InlineData(1, 10, 5, 40)]
    [InlineData(2, 11, 5, 43)]
    [InlineData(3, 12, 5, 45)]
    [InlineData(4, 13, 5, 48)]
    [InlineData(5, 14, 5, 51)]
    [InlineData(6, 15, 5, 53)]
    [InlineData(7, 16, 4, 56)]
    [InlineData(8, 17, 4, 59)]
    [InlineData(9, 18, 4, 61)]
    [InlineData(10, 19, 4, 64)]
    public void Meteor_fist_follows_its_table(int number, int skillPoints, int cooldown, double percent)
    {
        var skill = Content.GetSkill("skill-761");
        var level = skill.LevelAt(number);

        Assert.Equal(("流星拳", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal(number <= 4 ? "Caster HitRating -30% 1 rounds" : "", Effects(level));
        var sixth = number == 10 ? ", PhysicalDamage 150% x1 Physical AllPreviousStrikesHit normal" : "";
        Assert.Equal($"PhysicalDamage {percent}% x5 Physical normal{sixth}", Strikes(level));
    }

    // 規格「心眼 by level」
    [Theory]
    [InlineData(1, 14, 8, 20, 3)]
    [InlineData(2, 15, 8, 23, 3)]
    [InlineData(3, 17, 8, 26, 3)]
    [InlineData(4, 18, 8, 28, 4)]
    [InlineData(5, 19, 8, 31, 4)]
    [InlineData(6, 21, 7, 34, 4)]
    [InlineData(7, 22, 7, 37, 4)]
    [InlineData(8, 23, 7, 39, 5)]
    [InlineData(9, 25, 7, 42, 5)]
    [InlineData(10, 26, 7, 45, 5)]
    public void Mind_eye_follows_its_table(int number, int skillPoints, int cooldown, int hitRating, int rounds)
    {
        var skill = Content.GetSkill("skill-762");
        var level = skill.LevelAt(number);

        Assert.Equal(("心眼", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        var critical = number >= 5 ? $", Caster PhysicalCriticalRating 15% {rounds} rounds" : "";
        var criticalDamage = number == 10 ? $", Caster PhysicalCriticalDamage +25 {rounds} rounds, Caster MagicCriticalDamage +25 {rounds} rounds" : "";
        Assert.Equal($"Caster HitRating {hitRating}% {rounds} rounds{critical}{criticalDamage}", Effects(level));
        Assert.Empty(level.Strikes);
    }

    // 規格「鐵布衫 by level」
    [Theory]
    [InlineData(1, 5000, 8)]
    [InlineData(2, 40000, 12)]
    [InlineData(3, 180000, 16)]
    [InlineData(4, 520000, 20)]
    [InlineData(5, 1200000, 25)]
    public void Iron_shirt_follows_its_table(int number, long money, int physicalArmor)
    {
        var skill = Content.GetSkill("skill-763");
        var level = skill.LevelAt(number);

        Assert.Equal(("鐵布衫", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0), (level.Money, level.Cooldown));
        var magic = number == 5 ? ", Caster MagicArmor 25% 0 rounds" : "";
        Assert.Equal($"Caster PhysicalArmor {physicalArmor}% 0 rounds{magic}", Effects(level));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「氣貫」：被動、1 級、金額 0、沒有條件與消耗；物理與魔法傷害各 +5%，每次攻擊命中疊一層、最多 10 層、5 回合、落空歸零
    [Fact]
    public void Flowing_qi_is_the_mastery_skill()
    {
        var skill = Content.GetSkill("skill-610");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("氣貫", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack), (skill.Name, skill.Type, skill.Role, skill.Timing));
        Assert.Equal((1, 0L, 0), (level.Level, level.Money, level.Cooldown));
        Assert.Equal(
            "Caster PhysicalDamage 5% 0 rounds stacking AttackHit 10 5 rounds reset True, Caster MagicDamage 5% 0 rounds stacking AttackHit 10 5 rounds reset True",
            Effects(level));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 物理傷害固定 100、護甲 0；SP 給得夠多，整場都放得出技能
    private static CombatantState Fighter() =>
        new(1000, MaxHealthPoints: 1000, 100_000, MaxManaPoints: 100_000, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 0);

    // 力量 20 等於格鬥家的敏捷：物理暴擊率 20%，擲 0.5 不暴擊；命中率 70%，擲 0.5 打中
    private static CombatantState Dummy() =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(10), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: 20, Intelligence: 0);

    private static EquippedSkill Equip(string skillId, int level, int slot = 1) => new(Content.GetSkill(skillId), level, slot);

    // 擲骰：先攻 0.0（格鬥家先）、之後 0.5（技能發動、每一下命中、不暴擊）；第 1 回合格鬥家發動技能之後、怪物出手之前的事件
    private static List<BattleEvent> FirstAction(BattleOutcome outcome, string skillId) =>
        [.. outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 })
            .SkipWhile(battleEvent => battleEvent is not SkillEvent { Triggered: false } skill || skill.SkillId != skillId).Skip(1)
            .TakeWhile(battleEvent => battleEvent is not AttackEvent { Attacker: CombatSide.Monster })];

    private static string Shape(BattleEvent battleEvent) => battleEvent switch
    {
        AttackEvent attack => $"attack {attack.Damage}",
        SkillEvent skill => $"{skill.SkillId} {skill.TriggerKind}",
        _ => battleEvent.GetType().Name,
    };

    // 格鬥家每一回合的攻擊（第 1 回合起，每回合一份清單）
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

    private static readonly double[] Lands = [0.5, 0.5, 0.5];
    private static readonly double[] Misses = [0.99];

    // 規格「Five hits」：流星拳 Lv 5、每一下都中且不暴擊 → 技能事件後五下各 51，這次出手沒有普通攻擊
    [Fact]
    public void Meteor_fist_throws_five_hits()
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-761", 5)], new ScriptedRandom(0.5, 0.0));

        Assert.Equal(Enumerable.Repeat("attack 51", 5), FirstAction(outcome, "skill-761").Select(Shape));
    }

    // 規格「The lowered hit rating is only for this skill」：命中值 1000、流星拳 Lv 1，對迴避 1000 的怪物：
    // 五下照 700 判定、第 2 回合的普通攻擊照 1000。擲骰落在兩個命中率之間
    [Fact]
    public void The_lowered_hit_rating_is_only_for_this_skill()
    {
        var fighter = Fighter() with { EntryRatings = new BattleRatings(1000, 20, 20, 10, 20, 10, 10, StatusResistance: 0) };
        var monster = Dummy() with { EntryRatings = new BattleRatings(20, 1000, 20, 10, 20, 10, 10, StatusResistance: 0) };
        var lowered = CombatFormulas.HitChance(700, 1000, skillPoints: 0);
        var own = CombatFormulas.HitChance(1000, 1000, skillPoints: 0);
        Assert.True(lowered < own);
        var roll = (lowered + own) / 200;

        var outcome = WogBattle.Run(fighter, monster, [Equip("skill-761", 1)], new ScriptedRandom(roll, 0.0, 0.0));

        var rounds = PlayerAttacksByRound(outcome);
        Assert.Equal(Enumerable.Repeat(false, 5), rounds[0].Select(attack => attack.Parts.Single().Hit));
        Assert.True(Assert.Single(rounds[1]).Parts.Single().Hit);
    }

    // 規格「Every hit that lands is followed by 迴響」：迴響 Lv 1、流星拳 Lv 5，五下都中 → 每一下之後一筆 FollowUp 與普通攻擊 20% 的一下
    [Fact]
    public void Every_hit_that_lands_is_followed_by_echo()
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-761", 5), Equip("skill-708", 1, slot: 4)], new ScriptedRandom(0.5, 0.0));

        string[] followed = ["attack 51", "skill-708 FollowUp", "attack 20"];
        Assert.Equal(Enumerable.Repeat(followed, 5).SelectMany(shape => shape), FirstAction(outcome, "skill-761").Select(Shape));
    }

    // 規格「Every hit that lands counts for 劍意」：劍意、流星拳 Lv 5，五下中三下 → 三筆劍意的觸發事件
    [Fact]
    public void Every_hit_that_lands_counts_for_sword_intent()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.5, .. Lands, .. Misses, .. Lands, .. Misses, .. Lands]);

        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-761", 5), Equip("skill-605", 1, slot: 4)], random);

        Assert.Equal(3, FirstAction(outcome, "skill-761").Count(battleEvent => battleEvent is SkillEvent { SkillId: "skill-605", Triggered: true }));
    }

    // 規格「The sixth hit comes after five that land」：流星拳 Lv 10 五下都中 → 第六下 150，和前五下一樣有迴響
    [Fact]
    public void The_sixth_hit_comes_after_five_that_land()
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-761", 10), Equip("skill-708", 1, slot: 4)], new ScriptedRandom(0.5, 0.0));

        string[] followed = ["attack 64", "skill-708 FollowUp", "attack 20"];
        Assert.Equal([.. Enumerable.Repeat(followed, 5).SelectMany(shape => shape), "attack 150", "skill-708 FollowUp", "attack 20"],
            FirstAction(outcome, "skill-761").Select(Shape));
    }

    // 規格「One miss and there is no sixth hit」：流星拳 Lv 10 第三下落空 → 第四、五下照打，沒有第六下；
    // 整場擲的骰和沒有第六下的 Lv 9 一樣多（之後一律 0.99，每一下都落空）
    [Fact]
    public void One_miss_and_there_is_no_sixth_hit()
    {
        double[] script = [0.0, 0.5, .. Lands, .. Lands, .. Misses, .. Lands, .. Lands];
        var levelTen = new ScriptedRandom(0.99, script);
        var levelNine = new ScriptedRandom(0.99, script);

        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-761", 10)], levelTen);
        WogBattle.Run(Fighter(), Dummy(), [Equip("skill-761", 9)], levelNine);

        Assert.Equal(["attack 64", "attack 64", "attack 0", "attack 64", "attack 64"], FirstAction(outcome, "skill-761").Select(Shape));
        Assert.Equal(levelNine.Consumed, levelTen.Consumed);
    }

    private static CombatantState Rated() => Fighter() with
    {
        EntryRatings = new BattleRatings(Hit: 1000, Evasion: 100, PhysicalCritical: 400, MagicCritical: 100,
            PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100),
    };

    // 規格「The ratings rise for the rounds of the level」：命中值 1000、物理暴擊值 400，心眼 Lv 10 在第 2 回合發動 →
    // 第 2～6 回合 1450、460、兩面暴擊傷害 +25 點，第 7 回合都回到原本的值。照 WogBattle 的順序驅動：回合開頭倒數 → 出手前的輔助技能
    [Fact]
    public void Mind_eye_raises_the_ratings_for_its_rounds()
    {
        var state = Rated();
        var caster = new SkillCaster(state, [Equip("skill-762", 10, slot: 2)]);
        var byRound = new List<(int Hit, int PhysicalCritical, double PhysicalCriticalDamage, double MagicCriticalDamage)>();

        for (var round = 1; round <= 7; round++)
        {
            caster.ExpireAtRoundStart();
            if (round == 2)
            {
                Assert.Single(caster.CastBeforeAttack(healthPoints: 1000, manaPoints: 100_000, new ScriptedRandom(0.0)));
            }

            var now = caster.Current.ApplyToCaster(state);
            byRound.Add((now.Hit, now.PhysicalCritical, caster.Current.CriticalDamageFor(AttackKind.Physical), caster.Current.CriticalDamageFor(AttackKind.Magic)));
        }

        Assert.Equal((1000, 400, 0.0, 0.0), byRound[0]);
        Assert.All(byRound[1..6], ratings => Assert.Equal((1450, 460, 25.0, 25.0), ratings));
        Assert.Equal((1000, 400, 0.0, 0.0), byRound[6]);
    }

    // 規格「The lowered hit rating of 流星拳 is made up」：心眼 Lv 1（+20%）期間放流星拳 Lv 1（−30%）→ 五下照 900 判定
    [Fact]
    public void Mind_eye_makes_up_the_lowered_hit_rating()
    {
        var state = Rated();
        var caster = new SkillCaster(state, [Equip("skill-761", 1), Equip("skill-762", 1, slot: 2)]);
        var random = new ScriptedRandom(0.0);

        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastBeforeAttack(healthPoints: 1000, manaPoints: 100_000, random));
        Assert.Single(caster.CastAttack(healthPoints: 1000, manaPoints: 100_000, random));

        Assert.Equal(900, caster.Current.ApplyToCaster(state).Hit);
    }

    // 規格「The armor is higher for the whole battle」：物理護甲 200、魔法護甲 100，裝上鐵布衫 Lv 5 → 第一回合起 250、125
    [Fact]
    public void Iron_shirt_raises_the_armor_for_the_whole_battle()
    {
        var state = Fighter() with { PhysicalArmor = 200, MagicArmor = 100 };
        var caster = new SkillCaster(state, [Equip("skill-763", 5, slot: 4)]);

        caster.ExpireAtRoundStart();
        var now = caster.Current.ApplyToCaster(state);

        Assert.Equal((250, 125), (now.PhysicalArmor, now.MagicArmor));
    }

    // 規格「Every hit that lands adds five percent」：氣貫、每回合普通攻擊都中且不暴擊 → 第 n 回合的普通攻擊前已中 n − 1 下。擲骰一律 0.5
    [Theory]
    [InlineData(0, 100)]
    [InlineData(1, 105)]
    [InlineData(3, 115)]
    [InlineData(10, 150)]
    [InlineData(14, 150)]
    public void Every_hit_that_lands_adds_five_percent(int landedBefore, int damage)
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-610", 1, slot: 4)], new ScriptedRandom(0.5));

        Assert.Equal(damage, Assert.Single(PlayerAttacksByRound(outcome)[landedBefore]).Damage);
    }

    // 規格「A miss takes everything away」：中了 6 下之後落空一下 → 再下一下 100、再下一下 105。
    // 擲骰：每回合先攻 0.5（怪物先）→ 怪物命中、暴擊、傷害 → 格鬥家命中、暴擊、傷害（落空只擲 0.99）；第 7 回合落空，其餘 0.5
    [Fact]
    public void A_miss_takes_everything_away()
    {
        double[] landingRound = [0.5, 0.5, 0.5, 0.5, .. Lands];
        double[] missingRound = [0.5, 0.5, 0.5, 0.5, .. Misses];
        var random = new ScriptedRandom(0.5, [.. Enumerable.Repeat(landingRound, 6).SelectMany(rolls => rolls), .. missingRound]);

        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-610", 1, slot: 4)], random);

        Assert.Equal([125, 0, 100, 105], PlayerAttacksByRound(outcome)[5..9].Select(round => Assert.Single(round).Damage));
    }

    // 規格「The hits of 流星拳 build it up」：氣貫、沒有層數，流星拳 Lv 5 五下都中 → 第五下照物理傷害 120 算（120 × 51% = 61），
    // 出手後有 5 層：第 2 回合的普通攻擊 125。擲骰一律 0.5
    [Fact]
    public void The_hits_of_meteor_fist_build_it_up()
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-761", 5), Equip("skill-610", 1, slot: 4)], new ScriptedRandom(0.5));

        var rounds = PlayerAttacksByRound(outcome);
        Assert.Equal((5, 61), (rounds[0].Count, rounds[0][4].Damage));
        Assert.Equal(125, Assert.Single(rounds[1]).Damage);
    }

    // 規格「It works on any job」：術士（只有魔法傷害 100）裝上氣貫，魔法普通攻擊打中 → 層數照疊、魔法傷害照提高。擲骰一律 0.5
    [Fact]
    public void Flowing_qi_works_on_any_job()
    {
        var sorcerer = Fighter() with { PhysicalDamage = null, MagicDamage = Damage.Fixed(100) };

        var outcome = WogBattle.Run(sorcerer, Dummy(), [Equip("skill-610", 1, slot: 4)], new ScriptedRandom(0.5));

        Assert.Equal([100, 105, 110, 115], PlayerAttacksByRound(outcome).Take(4).Select(round => Assert.Single(round).Damage));
    }
}
