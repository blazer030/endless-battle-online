using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-knight-skills：二階職業騎士（job-11）與它的技能（正式內容）
public class KnightSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    // 物理傷害固定 100、護甲 200；力量 100 讓 SP 消耗不成問題
    private static CombatantState Knight(int healthPoints = 1000, int physicalArmor = 200) =>
        new(healthPoints, MaxHealthPoints: 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: physicalArmor, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 0);

    // 護甲 0、物理傷害固定 strength 的怪物；力量 20 等於騎士的敏捷：物理暴擊率 20%，擲 0.5 不暴擊
    private static CombatantState Monster(int physical = 10) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(physical), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: 20, Intelligence: 0);

    private static EquippedSkill Equip(string skillId, int level, int slot = 1) => new(Content.GetSkill(skillId), level, slot);

    // 每一回合某一方的攻擊（第 1 回合起，每回合一份清單）
    private static List<List<AttackEvent>> AttacksByRound(BattleOutcome outcome, CombatSide attacker)
    {
        var rounds = new List<List<AttackEvent>>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent)
            {
                rounds.Add([]);
            }
            else if (battleEvent is AttackEvent attack && attack.Attacker == attacker)
            {
                rounds[^1].Add(attack);
            }
        }

        return rounds;
    }

    private static string Strikes(SkillLevel level) =>
        string.Join(", ", level.Strikes.Select(strike => $"{strike.Source} {strike.DamageType} {strike.Percent}% ×{strike.Hits}"
            + string.Concat(strike.OnHit.Select(effect => effect switch
            {
                StatChangeEffect change => $" onHit {change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds",
                StunEffect stun => $" onHit Stun {stun.Chance}% {stun.Rounds} round",
                _ => $" onHit {effect.GetType().Name}",
            }))));

    private static string Effects(SkillLevel level) => string.Join(", ", level.Effects.Select(effect => effect switch
    {
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent?.ToString() ?? $"{change.Amount} points"}{(change.Percent is null ? "" : "%")} {change.Rounds} rounds",
        BonusDamageEffect bonus => $"BonusDamage {bonus.AttackKind} {string.Join(" + ", bonus.Scaling.Select(term => $"{term.Basis}×{term.Ratio}"))} {bonus.Rounds} rounds",
        ReflectEffect reflect => $"Reflect {reflect.Percent}% {reflect.Rounds} rounds" + (reflect.RestorePercentOfMaximumHitPoints is { } restore ? $" restore {restore}%" : ""),
        DamageReductionEffect reduction => $"DamageReduction {reduction.AttackKind} {reduction.Percent}% {reduction.Rounds} rounds",
        DamageCapEffect cap => $"DamageCap {cap.PercentOfMaximumHitPoints}%",
        _ => effect.GetType().Name,
    }));

    // 規格「job-11 is 騎士 and teaches three skills」：名稱與其餘設定不變；只教三招，奧義仍是 skill-606（聖盾）
    [Fact]
    public void Job_eleven_is_the_knight()
    {
        var job = Content.GetJob("job-11");

        Assert.Equal(("騎士", 2, "job-6", "skill-606"), (job.Name, job.Tier, job.ParentId, job.MasterySkillId));
        Assert.Equal([("job-6", 3)], job.ProficiencyRequirements.Select(requirement => (requirement.JobId, requirement.Level)));
        Assert.Equal(["skill-721", "skill-722", "skill-723"], Content.SkillsOf("job-11").Select(skill => skill.Id));
        Assert.Equal(["盾擊", "反擊", "凜然"], Content.SkillsOf("job-11").Select(skill => skill.Name));
        Assert.Equal("聖盾", Content.GetSkill(job.MasterySkillId!).Name);
    }

    // 規格「job-11 is 騎士 and teaches three skills」：舊的七招還在、沒有職業教
    [Theory]
    [InlineData("skill-142")]
    [InlineData("skill-147")]
    [InlineData("skill-153")]
    [InlineData("skill-159")]
    [InlineData("skill-424")]
    [InlineData("skill-454")]
    [InlineData("skill-510")]
    public void The_old_skills_stay_in_the_content(string skillId)
    {
        Assert.NotNull(Content.GetSkill(skillId));
        Assert.DoesNotContain(Content.AllJobs, job => Content.SkillsOf(job.Id).Any(skill => skill.Id == skillId));
    }

    // 同上：列了舊技能的怪物照樣用得到（舊的反擊 skill-153 留給怪物用）
    [Fact]
    public void Monsters_still_use_the_old_counter() =>
        Assert.Contains(Content.AllMonsters, monster => monster.Skills.Any(skill => skill.Skill.Id == "skill-153"));

    // 規格「盾擊 by level」
    [Theory]
    [InlineData(1, 10, 5, 0.5, "")]
    [InlineData(2, 11, 5, 0.6, "")]
    [InlineData(3, 12, 5, 0.7, "")]
    [InlineData(4, 13, 5, 0.8, "")]
    [InlineData(5, 14, 5, 0.9, " onHit Stun 20% 1 round")]
    [InlineData(6, 15, 4, 1.0, " onHit Stun 20% 1 round")]
    [InlineData(7, 16, 4, 1.1, " onHit Stun 20% 1 round")]
    [InlineData(8, 17, 4, 1.2, " onHit Stun 20% 1 round")]
    [InlineData(9, 18, 4, 1.3, " onHit Stun 20% 1 round")]
    [InlineData(10, 19, 4, 1.4, " onHit Stun 20% 1 round onHit Caster PhysicalArmor 20% 2 rounds")]
    public void Shield_bash_follows_its_table(int number, int skillPoints, int cooldown, double ratio, string onHit)
    {
        var skill = Content.GetSkill("skill-721");
        var level = skill.LevelAt(number);

        Assert.Equal(("盾擊", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal(TenLevelMoney[number - 1], level.Money);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal((cooldown, $"PhysicalDamage Physical 100% ×1{onHit}", $"BonusDamage Physical PhysicalArmor×{ratio} 1 rounds"),
            (level.Cooldown, Strikes(level), Effects(level)));
    }

    // 規格「反擊 by level」
    [Theory]
    [InlineData(1, 16, 7, "Reflect 100% 2 rounds")]
    [InlineData(2, 17, 7, "Reflect 107% 2 rounds")]
    [InlineData(3, 19, 7, "Reflect 113% 2 rounds")]
    [InlineData(4, 20, 7, "Reflect 120% 3 rounds")]
    [InlineData(5, 21, 7, "Reflect 127% 3 rounds, DamageReduction Any 10% 3 rounds")]
    [InlineData(6, 23, 6, "Reflect 133% 3 rounds, DamageReduction Any 10% 3 rounds")]
    [InlineData(7, 24, 6, "Reflect 140% 3 rounds, DamageReduction Any 10% 3 rounds")]
    [InlineData(8, 25, 6, "Reflect 147% 4 rounds, DamageReduction Any 10% 4 rounds")]
    [InlineData(9, 27, 6, "Reflect 153% 4 rounds, DamageReduction Any 10% 4 rounds")]
    [InlineData(10, 28, 6, "Reflect 160% 4 rounds restore 3%, DamageReduction Any 10% 4 rounds")]
    public void Counter_follows_its_table(int number, int skillPoints, int cooldown, string effects)
    {
        var skill = Content.GetSkill("skill-722");
        var level = skill.LevelAt(number);

        Assert.Equal(("反擊", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal(TenLevelMoney[number - 1], level.Money);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal((cooldown, effects), (level.Cooldown, Effects(level)));
        Assert.Empty(level.Strikes);
    }

    // 規格「凜然 by level」
    [Theory]
    [InlineData(1, 5000, -10, "")]
    [InlineData(2, 40000, -12, "")]
    [InlineData(3, 180000, -14, "")]
    [InlineData(4, 520000, -16, "")]
    [InlineData(5, 1200000, -20, ", Opponent PhysicalCriticalDamage -15 points 0 rounds, Opponent MagicCriticalDamage -15 points 0 rounds")]
    public void Daunt_follows_its_table(int number, long money, int percent, string criticalDamage)
    {
        var skill = Content.GetSkill("skill-723");
        var level = skill.LevelAt(number);

        Assert.Equal(("凜然", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0), (level.Money, level.Cooldown));
        Assert.Equal($"Opponent HitRating {percent}% 0 rounds, Opponent PhysicalCriticalRating {percent}% 0 rounds, Opponent MagicCriticalRating {percent}% 0 rounds{criticalDamage}",
            Effects(level));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「聖盾」：被動、1 級、金額 0、沒有條件與消耗；單次傷害上限 25%
    [Fact]
    public void Holy_shield_is_the_mastery_skill()
    {
        var skill = Content.GetSkill("skill-606");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("聖盾", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack), (skill.Name, skill.Type, skill.Role, skill.Timing));
        Assert.Equal((1, 0L, 0, "DamageCap 25%"), (level.Level, level.Money, level.Cooldown, Effects(level)));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
    }

    // 規格「Armor becomes damage」：物理傷害 100、物理護甲 200，盾擊 Lv 1 → 護甲前 200。擲骰一律 0.5：怪物先攻、打中不暴擊
    [Fact]
    public void Armor_becomes_damage()
    {
        var outcome = WogBattle.Run(Knight(), Monster(), [Equip("skill-721", 1)], new ScriptedRandom(0.5));

        Assert.Equal(200, AttacksByRound(outcome, CombatSide.Player)[0][0].Damage);
    }

    // 規格「The armor gained at level 10 comes after the hit」：盾擊 Lv 10 → 護甲前 380；之後到下一回合結束護甲 240，第 3 回合回到 200
    [Fact]
    public void The_armor_gained_at_level_ten_comes_after_the_hit()
    {
        var outcome = WogBattle.Run(Knight(), Monster(physical: 100), [Equip("skill-721", 10)], new ScriptedRandom(0.5));

        Assert.Equal(380, AttacksByRound(outcome, CombatSide.Player)[0][0].Damage);
        var monsterHits = AttacksByRound(outcome, CombatSide.Monster);
        Assert.Equal([CombatFormulas.Mitigate(100, 200, 0), CombatFormulas.Mitigate(100, 240, 0), CombatFormulas.Mitigate(100, 200, 0)],
            monsterHits.Take(3).Select(round => round[0].Damage));
    }

    // 規格「A miss gives nothing」：盾擊 Lv 10 落空 → 怪物下一回合不擲暈眩、騎士護甲不變。
    // 第 1 回合：先攻 0.5（怪物先）、怪物命中／暴擊／傷害 0.5、盾擊發動 0.5、出手 0.99 落空；之後一律 0：要是有暈眩就一定暈
    [Fact]
    public void A_miss_gives_nothing()
    {
        var random = new ScriptedRandom(0, [0.5, 0.5, 0.5, 0.5, 0.5, 0.99]);

        var outcome = WogBattle.Run(Knight(), Monster(physical: 100), [Equip("skill-721", 10)], random);

        var monsterHits = AttacksByRound(outcome, CombatSide.Monster);
        Assert.Equal(0, AttacksByRound(outcome, CombatSide.Player)[0][0].Damage);
        Assert.False(monsterHits[1][0].Stunned);
        Assert.Equal(monsterHits[2][0].Damage, monsterHits[1][0].Damage);
    }

    // 規格「The share is taken before the reduction」：反擊 Lv 5 生效中，怪物護甲前 200 的一下 → 騎士掉 180、怪物受到 254（200 × 127%）。
    // 擲骰一律 0.5：第 1 回合怪物先攻、騎士才放反擊，看第 2 回合
    [Fact]
    public void The_share_is_taken_before_the_reduction()
    {
        var outcome = WogBattle.Run(Knight(physicalArmor: 0), Monster(physical: 200), [Equip("skill-722", 5, slot: 2)], new ScriptedRandom(0.5));

        var events = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        var hitIndex = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster });
        Assert.Equal(180, ((AttackEvent)events[hitIndex]).Damage);
        var reflected = Assert.IsType<SkillEvent>(events[hitIndex + 1]);
        Assert.Equal(("skill-722", (SkillTriggerKind?)SkillTriggerKind.Reflected, 254), (reflected.SkillId, reflected.TriggerKind, reflected.Damage));
    }

    // 規格「Level 10 restores on each reflection」：最大 HP 1000 的騎士（HP 500），反擊 Lv 10 生效中，怪物同一回合兩下都打中 → 兩筆反射、各回復 30
    [Fact]
    public void Level_ten_restores_on_each_reflection()
    {
        var doubleHit = new EquippedSkill(new SkillDefinition("monster-attack", "連擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, JudgedAs: null)],
            }]) { Role = SkillRole.Attack }, 1, 1);
        // 先攻 0.99：騎士先放反擊，怪物才出手
        var random = new ScriptedRandom(0.5, [0.99]);

        var outcome = WogBattle.Run(Knight(healthPoints: 500, physicalArmor: 0), Monster(physical: 20), [Equip("skill-722", 10, slot: 2)], null, random, null, monsterSkills: [doubleHit]);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 });
        var reflections = firstRound.OfType<SkillEvent>().Where(skill => skill.TriggerKind == SkillTriggerKind.Reflected).ToList();
        Assert.Equal([30, 30], reflections.Select(skill => skill.Heal));
    }

    // 規格「The opponent's ratings are lowered for the whole battle」：凜然 Lv 5，怪物命中 1000、物理暴擊 500、魔法暴擊 300 →
    // 第 1 回合起 800、400、240，兩種暴擊傷害各低 15 點
    [Fact]
    public void Daunt_lowers_the_opponent_for_the_whole_battle()
    {
        var monster = Monster() with { EntryRatings = new BattleRatings(1000, 0, 500, 300, 0, 0, 0, 0) };

        var current = new SkillCaster(Knight(), [Equip("skill-723", 5, slot: 4)], monster).Current;

        var lowered = current.ApplyToOpponent(monster);
        Assert.Equal((800, 400, 240), (lowered.Hit, lowered.PhysicalCritical, lowered.MagicCritical));
        Assert.Equal((-15.0, -15.0), (current.EnemyCriticalDamageFor(AttackKind.Physical), current.EnemyCriticalDamageFor(AttackKind.Magic)));
    }

    // 規格「No single blow takes more than a quarter」：最大 HP 2000、裝聖盾，護甲後 1800 的一下 → 只掉 500
    [Fact]
    public void No_single_blow_takes_more_than_a_quarter()
    {
        var knight = Knight(physicalArmor: 0) with { HealthPoints = 2000, MaxHealthPoints = 2000 };

        var outcome = WogBattle.Run(knight, Monster(physical: 1800), [Equip("skill-606", 1, slot: 4)], new ScriptedRandom(0.5));

        Assert.Equal(500, AttacksByRound(outcome, CombatSide.Monster)[0][0].Damage);
    }

    // 規格「It works on any job」：練滿騎士的術士裝上聖盾，上限照樣是最大 HP 的 25%
    [Fact]
    public void Holy_shield_works_on_any_job()
    {
        var sorcerer = CombatBridge.ToCombatant(TestCharacters.Default(1, "術士", 1, 1, DateTimeOffset.UnixEpoch), Content.GetJob("job-7"), []);

        var outcome = WogBattle.Run(sorcerer, Monster(physical: 100_000), [Equip("skill-606", 1, slot: 4)], new ScriptedRandom(0.5));

        Assert.Equal((int)Math.Round(sorcerer.MaxHealthPoints * 0.25, MidpointRounding.AwayFromZero), AttacksByRound(outcome, CombatSide.Monster)[0][0].Damage);
    }
}
