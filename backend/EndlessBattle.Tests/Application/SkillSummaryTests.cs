using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Tests.Application;

// 效果文字由每級的條件、消耗、效果產生（spec skill-effects「Effect text is generated from the parts」）
public class SkillSummaryTests
{
    private static SkillLevel Level(IReadOnlyList<SkillCondition> conditions, IReadOnlyList<SkillCost> costs, IReadOnlyList<SkillEffect> effects,
        int cooldown = 0) => new(1, 500, cooldown, conditions, costs, effects);

    [Fact]
    public void Summary_ReflectsLevelValues()
    {
        var burst = Level(
            [new SkillCondition(SkillConditionKind.Chance, 40)],
            [new SkillCost(SkillCostKind.SkillPoints, 2)],
            [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 3)]);

        Assert.Equal("機率 40%｜消耗 SP 2｜自己物理傷害 +1%，3 回合", SkillSummary.Of(burst));
    }

    // 規格 combat-stat-weights「Skills change battle ratings, not base stats」：戰鬥值寫戰鬥值的名稱與百分比或固定值；
    // 加百分點的命中、迴避寫成「命中率」「迴避率」，跟戰鬥值分開
    [Fact]
    public void Summary_DescribesRatingChangesApartFromPercentagePoints()
    {
        var level = Level(
            [],
            [],
            [
                new StatChangeEffect(SkillTarget.Caster, SkillStat.EvasionRating, 10, null, null, Rounds: 3),
                new StatChangeEffect(SkillTarget.Opponent, SkillStat.MagicResistanceRating, null, -20, null, Rounds: 0),
                new StatChangeEffect(SkillTarget.Caster, SkillStat.Evasion, null, 10, null, Rounds: 3),
                new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, null, -70, null, Rounds: 1),
            ]);

        Assert.Equal("常駐｜自己迴避 +10%，3 回合、對手魔法抵抗 -20、自己迴避率 +10%，3 回合、自己命中率 -70%，1 回合", SkillSummary.Of(level));
    }

    // 規格 skill-effects「Effect text describes the bard parts」的表：我方寫成「自己與寵物」，誰帶這一招都一樣
    [Theory]
    [InlineData(SkillStat.PhysicalDamage, 15, 3, "自己與寵物物理傷害 +15%，3 回合")]
    [InlineData(SkillStat.MagicDamage, 10, 0, "自己與寵物魔法傷害 +10%")]
    public void Summary_writes_an_own_side_change_for_the_caster_and_the_pet(SkillStat stat, double percent, int rounds, string text)
    {
        var level = Level([], [], [new StatChangeEffect(SkillTarget.OwnSide, stat, percent, null, null, rounds)]);

        Assert.Contains(text, SkillSummary.Of(level));
    }

    // 規格 battle-simulation「A simulation reports both sides after every event」：狀態只寫生效中的那幾個效果，文字和整級的那幾列相同
    [Fact]
    public void Lines_of_chosen_effects_are_the_rows_of_those_effects()
    {
        var weaker = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, null, null, Rounds: 3);
        var stronger = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 3) { WhileHitPointsBelow = 40 };
        var stun = new StunEffect(30, Rounds: 1);
        var level = Level([], [], [stronger, weaker]) with { Strikes = [StrikeOf(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical) with { OnHit = [stun] }] };
        var rows = SkillSummary.RowsOf(level, SkillRole.Attack).Where(row => row.Kind == SkillDetailKind.Effect).Select(row => row.Text).ToList();

        Assert.Equal(rows, SkillSummary.LinesOf(level));
        Assert.Equal([rows[1], rows[3]], SkillSummary.LinesOf(level, [weaker, stun]));
        Assert.Equal([rows[2]], SkillSummary.LinesOf(level, [stronger]));
    }

    // 同一張表：封鎖機率加成用全形括號接在機率後面
    [Fact]
    public void Summary_writes_a_silence_chance_bonus_after_its_chance()
    {
        var silence = new SilenceEffect(27, Rounds: 2) { ChanceBonus = new SilenceChanceBonus(50, 15) };
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 40)], [], [], cooldown: 6)
            with { Strikes = [StrikeOf(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical) with { OnHit = [silence] }] };

        Assert.Contains("命中後 封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +15），2 回合", SkillSummary.Of(level));
    }

    // 同一張表：有增益時才回復加前綴「有增益時 」；施放時放大
    [Theory]
    [InlineData(SkillResource.HitPoints, 1.5, "有增益時 每回合回復 HP 最大值×1.5%")]
    [InlineData(SkillResource.SkillPoints, 2, "有增益時 每回合回復 SP 最大值×2%")]
    public void Summary_prefixes_a_restore_waiting_for_a_buff(SkillResource resource, double percent, string text)
    {
        var level = Level([], [], [new RestoreOverTimeEffect(resource, null, Rounds: 0) { PercentOfMaximum = percent, WhileBuffed = true }]);

        Assert.Contains(text, SkillSummary.Of(level));
    }

    [Fact]
    public void Summary_writes_a_cast_amplify()
    {
        var level = Level([], [], [new CastAmplifyEffect(25, 100)]);

        Assert.Contains("施放輔助技能時 25% 機率，這次的增益效果 +100%", SkillSummary.Of(level));
    }

    // 規格 skill-effects「Effect text describes the new parts」的表：只在 HP 低時生效的前綴寫在那個效果前面
    [Fact]
    public void Summary_prefixes_an_effect_that_needs_low_health_points()
    {
        var level = Level([], [], [new DamageReductionEffect(SkillAttackKind.Physical, 8, Rounds: 0) { WhileHitPointsBelow = 30 }]);

        Assert.Equal("常駐｜HP 低於 30% 時 受到的物理傷害 -8%", SkillSummary.Of(level));
    }

    // 規格 skill-effects「Effect text describes the new parts」的表：迴避後生效的前綴
    [Fact]
    public void Summary_prefixes_an_effect_that_starts_on_an_evasion()
    {
        var level = Level([], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, null, 20, null, Rounds: 0) { Trigger = SkillEffectTrigger.Evaded }]);

        Assert.Equal("常駐｜迴避後下一次出手 自己命中率 +20%", SkillSummary.Of(level));
    }

    [Fact]
    public void Summary_DescribesChanceDamageAndElementEffects()
    {
        var level = Level(
            [new SkillCondition(SkillConditionKind.Chance, 40)],
            [],
            [
                new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.Agility, 0.15)], Rounds: 0) { Chance = 20 },
                new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, 0.1)], Rounds: 3),
                new AttackElementEffect(new FixedElement(3), Rounds: 5),
            ]);

        Assert.Equal("機率 40%｜追加物理傷害 敏捷×15%（機率 20%）、每回合造成 智力×10% 傷害，3 回合、攻擊屬性轉為火，5 回合", SkillSummary.Of(level));
    }

    [Fact]
    public void Summary_DescribesNewConditionsAndCosts()
    {
        var level = Level(
            [new SkillCondition(SkillConditionKind.StatAbove, 0) { Stat = SkillScalingBasis.Strength }, new SkillCondition(SkillConditionKind.Chance, 40)],
            [new SkillCost(SkillCostKind.HitPoints, 0) { Percent = 45 }, new SkillCost(SkillCostKind.SkillPoints, 0) { All = true }],
            [new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, null, null, [new SkillScaling(SkillScalingBasis.SkillPoints, 0.1)], Rounds: 1)]);

        Assert.Equal("力量比對手高｜機率 40%｜消耗 HP 最大值×45%｜消耗全部 SP｜自己魔法傷害 +SP×10%，1 回合", SkillSummary.Of(level));
    }

    // 暴擊相關能力的名稱與後台（SkillEffectFields）一致
    [Theory]
    [InlineData(SkillStat.PhysicalCriticalChance, "物理暴擊率")]
    [InlineData(SkillStat.MagicCriticalChance, "魔法暴擊率")]
    [InlineData(SkillStat.PhysicalCriticalDamage, "物理暴擊傷害")]
    [InlineData(SkillStat.MagicCriticalDamage, "魔法暴擊傷害")]
    public void Summary_NamesCriticalStats(SkillStat stat, string name)
    {
        var level = Level([], [], [new StatChangeEffect(SkillTarget.Caster, stat, null, 20, null, Rounds: 3)]);

        Assert.Equal($"常駐｜自己{name} +20%，3 回合", SkillSummary.Of(level));
    }

    // ── 規格 skill-learning「Skill level detail rows」：每級拆成 發動／消耗／效果／冷卻 ──
    private static SkillStrike StrikeOf(StrikeSource source, double percent, int hits, DamageType? damageType, AttackKind? judgedAs = null) =>
        new(source, percent, hits, damageType, judgedAs);

    private static SkillStrike TwoSided(double physical, double magic, int hits) =>
        new(StrikeSource.BothDamage, Percent: null, hits, DamageType: null, JudgedAs: null) { PhysicalPercent = physical, MagicPercent = magic };

    // 規格 skill-strikes「Strike lines」的例子表：出手列排在效果的最前面；多筆照順序、第二筆起加「再」、用「，」接；判定面不寫
    public static TheoryData<SkillStrike[], string> StrikeLineExamples => new()
    {
        { [StrikeOf(StrikeSource.PhysicalDamage, 150, 1, DamageType.Physical)], "造成 150% 物理傷害" },
        { [StrikeOf(StrikeSource.PhysicalDamage, 150, 1, DamageType.True)], "造成 150% 物理傷害的真實傷害" },
        { [StrikeOf(StrikeSource.MagicDamage, 150, 1, DamageType.Physical)], "造成 150% 魔法傷害的物理傷害" },
        { [StrikeOf(StrikeSource.Spirit, 200, 1, DamageType.Magic, AttackKind.Magic)], "造成精神 200% 的魔法傷害" },
        { [StrikeOf(StrikeSource.PhysicalDamage, 80, 3, DamageType.Physical)], "造成 3 次 80% 物理傷害" },
        { [StrikeOf(StrikeSource.Spirit, 200, 2, DamageType.Magic, AttackKind.Magic)], "造成 2 次精神 200% 的魔法傷害" },
        // 規格 skill-effects「The new parts are written out」：來源是普通攻擊
        { [StrikeOf(StrikeSource.NormalAttack, 20, 1, null)], "造成 20% 普通攻擊的傷害" },
        // 規格 skill-strikes「Text of a two-sided entry」的例子表：來源是兩面
        { [TwoSided(90, 120, 1)], "造成 90% 物理傷害與 120% 魔法傷害" },
        { [TwoSided(62.5, 40, 2)], "造成 2 次 62.5% 物理傷害與 40% 魔法傷害" },
        {
            [StrikeOf(StrikeSource.PhysicalDamage, 80, 2, DamageType.Physical), StrikeOf(StrikeSource.PhysicalDamage, 200, 1, DamageType.True)],
            "造成 2 次 80% 物理傷害，再造成 200% 物理傷害的真實傷害"
        },
        {
            [
                StrikeOf(StrikeSource.PhysicalDamage, 80, 1, DamageType.Physical),
                StrikeOf(StrikeSource.MagicDamage, 120, 2, DamageType.Magic),
                StrikeOf(StrikeSource.Spirit, 200, 1, DamageType.True, AttackKind.Magic),
            ],
            "造成 80% 物理傷害，再造成 2 次 120% 魔法傷害，再造成精神 200% 的真實傷害"
        },
        // 規格 skill-strikes「Summary line」：等前面全部命中的一筆寫成「全部命中後再造成 …」
        {
            [
                StrikeOf(StrikeSource.PhysicalDamage, 150, 1, DamageType.Physical),
                StrikeOf(StrikeSource.PhysicalDamage, 150, 1, DamageType.Physical),
                StrikeOf(StrikeSource.PhysicalDamage, 75, 1, DamageType.Physical) with { When = StrikeWhen.AllPreviousStrikesHit },
            ],
            "造成 150% 物理傷害，再造成 150% 物理傷害，全部命中後再造成 75% 物理傷害"
        },
        // 規格 skill-strikes「Summary line for the critical condition」：等前面全部暴擊的一筆寫成「全部暴擊後再造成 …」
        {
            [
                StrikeOf(StrikeSource.MagicDamage, 75, 4, DamageType.Magic),
                StrikeOf(StrikeSource.MagicDamage, 75, 1, DamageType.Magic) with { When = StrikeWhen.AllPreviousStrikesCritical },
            ],
            "造成 4 次 75% 魔法傷害，全部暴擊後再造成 75% 魔法傷害"
        },
        // 規格 skill-strikes「The strike line names the flag」：視為普通攻擊寫在那一筆的括號裡、調整之前
        { [StrikeOf(StrikeSource.PhysicalDamage, 40, 5, DamageType.Physical) with { CountsAsNormalAttack = true }], "造成 5 次 40% 物理傷害（視為普通攻擊）" },
        {
            [StrikeOf(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical) with { CountsAsNormalAttack = true, Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysHit, null, null, null)] }],
            "造成 2 次 100% 物理傷害（視為普通攻擊、必定命中）"
        },
        {
            [
                StrikeOf(StrikeSource.PhysicalDamage, 64, 5, DamageType.Physical) with { CountsAsNormalAttack = true },
                StrikeOf(StrikeSource.PhysicalDamage, 150, 1, DamageType.Physical) with { CountsAsNormalAttack = true, When = StrikeWhen.AllPreviousStrikesHit },
            ],
            "造成 5 次 64% 物理傷害（視為普通攻擊），全部命中後再造成 150% 物理傷害（視為普通攻擊）"
        },
    };

    [Theory]
    [MemberData(nameof(StrikeLineExamples))]
    public void Strike_lines(SkillStrike[] strikes, string line)
    {
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 40)], [],
            [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -10, null, null, Rounds: 3)], cooldown: 2)
            with { Strikes = strikes };

        Assert.Equal($"機率 40%｜{line}、對手物理護甲 -10%，3 回合｜冷卻 2 回合", SkillSummary.Of(level));
        Assert.Equal([line, "對手物理護甲 -10%，3 回合"], EffectRows(level));
    }

    private static StrikeModifier ModifierOf(StrikeModifierKind kind, double? percent = null, double? amount = null, int? chance = null) => new(kind, percent, amount, chance);

    // 規格 skill-strikes「Lines with adjustments」的例子表：調整寫在那一筆後面的全形括號裡，用「、」分開
    public static TheoryData<SkillStrike[], string> ModifiedStrikeLineExamples => new()
    {
        {
            [StrikeOf(StrikeSource.PhysicalDamage, 150, 1, DamageType.Physical) with { Modifiers = [ModifierOf(StrikeModifierKind.AlwaysCritical)] }],
            "造成 150% 物理傷害（必定暴擊）"
        },
        {
            [StrikeOf(StrikeSource.PhysicalDamage, 80, 2, DamageType.Physical) with { Modifiers = [ModifierOf(StrikeModifierKind.HitRate, amount: -10)] }],
            "造成 2 次 80% 物理傷害（命中率 -10%）"
        },
        {
            [StrikeOf(StrikeSource.MagicDamage, 100, 1, DamageType.Magic) with { Modifiers = [ModifierOf(StrikeModifierKind.DamageMultiplier, percent: 150, chance: 50)] }],
            "造成 100% 魔法傷害（傷害 ×1.5（機率 50%））"
        },
        {
            // 規格 skill-strikes「The strike line names the condition」
            [StrikeOf(StrikeSource.PhysicalDamage, 210, 1, DamageType.Physical) with
            {
                Modifiers = [ModifierOf(StrikeModifierKind.AlwaysCritical), ModifierOf(StrikeModifierKind.DamageMultiplier, percent: 130) with { OpponentHitPointsBelow = 30 }],
            }],
            "造成 210% 物理傷害（必定暴擊、對手 HP 低於 30% 時傷害 ×1.3）"
        },
        {
            // 規格 skill-strikes「The strike line names the condition」（雙方 HP 比例）
            [StrikeOf(StrikeSource.MagicDamage, 170, 1, DamageType.Magic) with
            {
                Modifiers = [ModifierOf(StrikeModifierKind.DamageMultiplier, percent: 125) with { OpponentHitPointsShareAboveOwn = true }],
            }],
            "造成 170% 魔法傷害（對手 HP 比例高於自己時傷害 ×1.25）"
        },
        {
            // 規格 skill-effects「The new parts are written out」
            [StrikeOf(StrikeSource.MagicDamage, 100, 1, DamageType.Magic) with { Modifiers = [ModifierOf(StrikeModifierKind.DamagePerSkillPointSpent, percent: 1.4)] }],
            "造成 100% 魔法傷害（每消耗 1 SP 傷害 +1.4%）"
        },
        {
            [
                StrikeOf(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical) with
                {
                    Modifiers = [ModifierOf(StrikeModifierKind.IgnoreArmor, percent: 30), ModifierOf(StrikeModifierKind.CriticalChance, amount: 10)],
                },
            ],
            "造成 100% 物理傷害（無視 30% 護甲、暴擊率 +10%）"
        },
        {
            [
                StrikeOf(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical) with
                {
                    Modifiers = [ModifierOf(StrikeModifierKind.IgnoreArmor, percent: 100), ModifierOf(StrikeModifierKind.AlwaysHit)],
                },
            ],
            "造成 100% 物理傷害（無視護甲、必定命中）"
        },
        {
            [
                StrikeOf(StrikeSource.PhysicalDamage, 80, 2, DamageType.Physical) with { Modifiers = [ModifierOf(StrikeModifierKind.HitRate, amount: -10)] },
                StrikeOf(StrikeSource.PhysicalDamage, 200, 1, DamageType.Physical) with { Modifiers = [ModifierOf(StrikeModifierKind.AlwaysCritical)] },
            ],
            "造成 2 次 80% 物理傷害（命中率 -10%），再造成 200% 物理傷害（必定暴擊）"
        },
    };

    [Theory]
    [MemberData(nameof(ModifiedStrikeLineExamples))]
    public void Strike_lines_with_modifiers(SkillStrike[] strikes, string line)
    {
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 40)], [], [], cooldown: 2) with { Strikes = strikes };

        Assert.Equal(line, SkillSummary.RowsOf(level, SkillRole.Attack).Single(row => row.Kind == SkillDetailKind.Effect).Text);
    }

    // 規格 skill-strikes「Part of a hit can be true damage」的 Load rules and text
    [Theory]
    [InlineData(30, "造成 100% 物理傷害（30% 轉為真實傷害）")]
    [InlineData(12.5, "造成 100% 物理傷害（12.5% 轉為真實傷害）")]
    public void TrueDamageShare_IsDescribed(double percent, string line)
    {
        var strike = StrikeOf(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical) with { Modifiers = [ModifierOf(StrikeModifierKind.TrueDamageShare, percent: percent)] };
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 40)], [], [], cooldown: 2) with { Strikes = [strike] };

        Assert.Equal(line, SkillSummary.RowsOf(level, SkillRole.Attack).Single(row => row.Kind == SkillDetailKind.Effect).Text);
    }

    // 規格 skill-strikes「Effects on hit and waiting effects」：出手列 → 命中後效果 → 其他效果（有 when 的加前綴）
    [Fact]
    public void On_hit_and_waiting_effect_parts()
    {
        var armorBreak = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, null, null, Rounds: 3);
        var buff = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 50, null, null, Rounds: 3) { Chance = 50, When = SkillEffectWhen.AllStrikesHit };
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 40)], [], [buff], cooldown: 2)
            with { Strikes = [StrikeOf(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical) with { OnHit = [armorBreak] }] };

        Assert.Equal(
            ["造成 100% 物理傷害", "命中後 對手物理護甲 -20%，3 回合", "全部命中後 自己物理傷害 +50%（機率 50%），3 回合"],
            EffectRows(level));
    }

    // 規格 skill-effects「Effect text describes the new parts」的表：任一下暴擊後不進入冷卻
    [Fact]
    public void Reset_cooldown_after_a_critical_hit_part()
    {
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ResetCooldownEffect { When = SkillEffectWhen.AnyStrikeCritical }], cooldown: 4)
            with { Strikes = [StrikeOf(StrikeSource.PhysicalDamage, 95, 2, DamageType.Physical)] };

        Assert.Equal("任一下暴擊後 不進入冷卻", EffectRows(level).Last());
    }

    // 規格 skill-strikes「Effects on hit of several entries」：兩筆以上時寫第幾筆；任一下命中後的前綴
    [Fact]
    public void On_hit_parts_name_the_entry_when_there_are_several()
    {
        var stun = new StunEffect(30, Rounds: 1);
        var weaken = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -10, null, null, Rounds: 2) { When = SkillEffectWhen.AnyStrikeHit };
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 40)], [], [weaken], cooldown: 2)
            with
            {
                Strikes = [StrikeOf(StrikeSource.PhysicalDamage, 80, 1, DamageType.Physical), StrikeOf(StrikeSource.PhysicalDamage, 120, 1, DamageType.Physical) with { OnHit = [stun] }],
            };

        Assert.Equal(
            ["造成 80% 物理傷害，再造成 120% 物理傷害", "第 2 筆命中後 對手無法行動 機率 30%，1 回合", "任一下命中後 對手物理傷害 -10%，2 回合"],
            EffectRows(level));
    }

    // 四項能力來源各寫自己的能力名稱（精神在上面的例子表）
    [Theory]
    [InlineData(StrikeSource.Strength, AttackKind.Physical, DamageType.Physical, "造成力量 200% 的物理傷害")]
    [InlineData(StrikeSource.Intelligence, AttackKind.Magic, DamageType.Magic, "造成智力 200% 的魔法傷害")]
    [InlineData(StrikeSource.Agility, AttackKind.Physical, DamageType.True, "造成敏捷 200% 的真實傷害")]
    public void Stat_source_lines_name_their_stat(StrikeSource source, AttackKind judgedAs, DamageType damageType, string line)
    {
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 40)], [], [], cooldown: 2) with { Strikes = [StrikeOf(source, 200, 1, damageType, judgedAs)] };

        Assert.Equal(line, SkillSummary.RowsOf(level, SkillRole.Attack).Single(row => row.Kind == SkillDetailKind.Effect).Text);
    }

    // 規格 skill-strikes「A level with only a strike loads and strikes」的例子：沒有其他效果時效果欄只有出手那一句
    [Fact]
    public void Strike_only_level_has_the_strike_line_alone()
    {
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 40)], [], [], cooldown: 2)
            with { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.True, JudgedAs: null)] };

        Assert.Equal("造成 150% 物理傷害的真實傷害", SkillSummary.RowsOf(level, SkillRole.Attack).Single(row => row.Kind == SkillDetailKind.Effect).Text);
        Assert.Equal("機率 40%｜造成 150% 物理傷害的真實傷害｜冷卻 2 回合", SkillSummary.Of(level));
    }

    private static IEnumerable<string> EffectRows(SkillLevel level, SkillRole role = SkillRole.Attack, SkillTiming timing = SkillTiming.BeforeAttack) =>
        SkillSummary.RowsOf(level, role, timing).Where(row => row.Kind == SkillDetailKind.Effect).Select(row => row.Text);

    // 規格 skill-learning「Skill level detail rows」的情境：一個效果一列，摘要仍用「、」接
    [Fact]
    public void RowsOf_EachEffectIsItsOwnRow()
    {
        var level = Level([], [],
            [new DamageReductionEffect(SkillAttackKind.Physical, 8, Rounds: 0), new DamageReductionEffect(SkillAttackKind.Physical, 8, Rounds: 0) { WhileHitPointsBelow = 30 }]);

        Assert.Equal(
            [
                new SkillDetailRow(SkillDetailKind.Trigger, "常駐"),
                new SkillDetailRow(SkillDetailKind.Effect, "受到的物理傷害 -8%"),
                new SkillDetailRow(SkillDetailKind.Effect, "HP 低於 30% 時 受到的物理傷害 -8%"),
            ],
            SkillSummary.RowsOf(level, SkillRole.Support));
        Assert.Equal("常駐｜受到的物理傷害 -8%、HP 低於 30% 時 受到的物理傷害 -8%", SkillSummary.Of(level));
    }

    [Fact]
    public void RowsOf_StrikeAndOnHitEffectAreTwoRows()
    {
        var armorBreak = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -10, null, null, Rounds: 2);
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], [], cooldown: 2)
            with { Strikes = [StrikeOf(StrikeSource.PhysicalDamage, 120, 1, DamageType.Physical) with { OnHit = [armorBreak] }] };

        Assert.Equal(["造成 120% 物理傷害", "命中後 對手物理護甲 -10%，2 回合"], EffectRows(level));
    }

    [Fact]
    public void RowsOf_TimingIsItsOwnRow()
    {
        var level = Level([], [], [new RestoreEffect(SkillResource.SkillPoints, null, 1, Rounds: 0)]);

        Assert.Equal(
            ["Timing 魔法命中後", "Trigger 常駐", "Effect 回復 SP 傷害×1%"],
            SkillSummary.RowsOf(level, SkillRole.Support, SkillTiming.AfterMagicHit).Select(row => $"{row.Kind} {row.Text}"));
        Assert.Equal("常駐｜魔法命中後 回復 SP 傷害×1%", SkillSummary.Of(level, SkillTiming.AfterMagicHit));
    }

    // 一個效果自己文字裡的「、」不拆
    [Fact]
    public void RowsOf_CommaInsideOneEffectStaysInItsRow()
    {
        var level = Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], [new NextHitEffect(20, AlwaysCritical: true)]);

        Assert.Equal(["下一擊傷害 +20%、必定暴擊"], EffectRows(level));
    }

    // 有條件、有消耗的輔助技能：爆氣 Lv 1
    private static readonly SkillLevel ConditionalLevel = Level(
        [new SkillCondition(SkillConditionKind.Chance, 40)],
        [new SkillCost(SkillCostKind.SkillPoints, 2)],
        [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 3)],
        cooldown: 6);

    // 沒有條件也沒有消耗的常駐技能
    private static readonly SkillLevel PassiveLevel =
        Level([], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.EvasionRating, 1, null, null, Rounds: 0)]);

    // 規格 battle-turn-flow「Skill level detail rows」：有條件的技能第一列是類型；常駐技能不列
    [Fact]
    public void Rows_start_with_the_role_for_skills_with_conditions()
    {
        Assert.Equal(
            [
                new SkillDetailRow(SkillDetailKind.Role, "輔助"),
                new SkillDetailRow(SkillDetailKind.Trigger, "機率 40%"),
                new SkillDetailRow(SkillDetailKind.Cost, "SP 2"),
                new SkillDetailRow(SkillDetailKind.Effect, "自己物理傷害 +1%，3 回合"),
                new SkillDetailRow(SkillDetailKind.Cooldown, "6 回合"),
            ],
            SkillSummary.RowsOf(ConditionalLevel, SkillRole.Support));
        Assert.DoesNotContain(SkillSummary.RowsOf(PassiveLevel, SkillRole.Support), row => row.Kind == SkillDetailKind.Role);
        Assert.Equal(new SkillDetailRow(SkillDetailKind.Role, "攻擊"), SkillSummary.RowsOf(ConditionalLevel, SkillRole.Attack)[0]);
    }

    [Fact]
    public void Rows_PassiveWithoutConditionsOrCosts()
    {
        var rows = SkillSummary.RowsOf(PassiveLevel, SkillRole.Support);

        Assert.Equal([SkillDetailKind.Trigger, SkillDetailKind.Effect], rows.Select(row => row.Kind));
        Assert.Equal("常駐", rows[0].Text);
    }

    [Fact]
    public void Rows_CooldownIsLast()
    {
        var level = Level([new SkillCondition(SkillConditionKind.HitPointsBelow, 50)], [], [new RestoreEffect(SkillResource.HitPoints, null, null, Rounds: 0) { PercentOfMaximum = 30 }], cooldown: 4);

        Assert.Equal(new SkillDetailRow(SkillDetailKind.Cooldown, "4 回合"), SkillSummary.RowsOf(level, SkillRole.Support)[^1]);
    }

    // 條件、消耗多個時用「、」接；消耗不寫「消耗」前綴
    [Fact]
    public void Rows_CostTexts()
    {
        var level = Level(
            [new SkillCondition(SkillConditionKind.StatAbove, 0) { Stat = SkillScalingBasis.Strength }, new SkillCondition(SkillConditionKind.Chance, 40)],
            [
                new SkillCost(SkillCostKind.SkillPoints, 3),
                new SkillCost(SkillCostKind.SkillPoints, 0) { Percent = 10 },
                new SkillCost(SkillCostKind.SkillPoints, 0) { All = true },
                new SkillCost(SkillCostKind.HitPoints, 5),
                new SkillCost(SkillCostKind.HitPoints, 0) { Percent = 45 },
                new SkillCost(SkillCostKind.Money, 100),
            ],
            [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 3)]);

        var rows = SkillSummary.RowsOf(level, SkillRole.Support);

        Assert.Equal("力量比對手高、機率 40%", rows[1].Text);
        Assert.Equal(new SkillDetailRow(SkillDetailKind.Cost, "SP 3、SP 最大值×10%、全部 SP、HP 5、HP 最大值×45%、金錢 100"), rows[2]);
    }

    // 規格 skill-effects「The new parts are written out」：SP 消耗是目前值的比例，有上限才寫「（最多 N）」
    [Theory]
    [InlineData(50, "SP 目前值×10%（最多 50）")]
    [InlineData(null, "SP 目前值×10%")]
    public void Share_of_the_current_skill_points_part(int? maximum, string text)
    {
        var level = Level(
            [new SkillCondition(SkillConditionKind.Chance, 100)],
            [new SkillCost(SkillCostKind.SkillPoints, 0) { PercentOfCurrent = 10, Maximum = maximum }],
            [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 3)]);

        Assert.Equal(new SkillDetailRow(SkillDetailKind.Cost, text), SkillSummary.RowsOf(level, SkillRole.Support)[2]);
        Assert.Contains("消耗 " + text, SkillSummary.Of(level));
    }

    // 規格 skill-effects「The new parts are written out」：魔法命中後的技能效果以「魔法命中後 」開頭；暴擊倍數寫在回復後面
    [Fact]
    public void Magic_hit_restore_with_a_critical_multiplier()
    {
        var level = Level([], [], [new RestoreEffect(SkillResource.SkillPoints, null, 2, Rounds: 0) { CriticalMultiplier = 2 }]);

        Assert.Equal(["回復 SP 傷害×2%（暴擊時 ×2）"], EffectRows(level, SkillRole.Support, SkillTiming.AfterMagicHit));
        Assert.EndsWith("魔法命中後 回復 SP 傷害×2%（暴擊時 ×2）", SkillSummary.Of(level, SkillTiming.AfterMagicHit));
    }

    // 規格 skill-effects「The new parts are written out」：每回合回復
    [Fact]
    public void Restore_over_rounds_part()
    {
        var level = Level([], [], [new RestoreOverTimeEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.3)], Rounds: 3)]);

        Assert.EndsWith("每回合回復 HP 精神×30%，3 回合", SkillSummary.Of(level));
    }

    // 規格 skill-effects「A follow-up skill reads as one line」：普通攻擊命中後的技能整段以「普通攻擊命中後 」開頭
    [Fact]
    public void Follow_up_skill_reads_as_one_line()
    {
        var level = Level([], [], []) with
        {
            Strikes = [new SkillStrike(StrikeSource.NormalAttack, 30, 1, null, null) { OnHit = [new StunEffect(50, Rounds: 1)] }],
        };

        Assert.EndsWith("普通攻擊命中後 造成 30% 普通攻擊的傷害、命中後 對手無法行動 機率 50%，1 回合", SkillSummary.Of(level, SkillTiming.AfterNormalAttackHit));
    }

    // 規格 skill-effects「Effect text describes the knight parts」的例表
    [Fact]
    public void Reflect_part() =>
        Assert.EndsWith("受到攻擊時反射減傷前傷害的 30%，2 回合", SkillSummary.Of(Level([], [], [new ReflectEffect(30, 2)])));

    [Fact]
    public void Reflect_part_with_restore() =>
        Assert.EndsWith("受到攻擊時反射減傷前傷害的 60%，4 回合（每次反射回復最大 HP 3%）",
            SkillSummary.Of(Level([], [], [new ReflectEffect(60, 4) { RestorePercentOfMaximumHitPoints = 3 }])));

    // 規格 skill-effects「The text names it」：照現有對手能力增減的寫法，暴擊傷害的點數帶 %（規格例句沒有 %，已回報）
    [Fact]
    public void Opponent_critical_damage_part() =>
        Assert.EndsWith("對手物理暴擊傷害 -15%", SkillSummary.Of(Level([], [], [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalCriticalDamage, null, -15, null, Rounds: 0)])));

    // 規格 skill-effects「Effect text describes the assassin parts」
    public static TheoryData<SkillEffect, string> AssassinPartTexts => new()
    {
        { new StatChangeEffect(SkillTarget.Opponent, SkillStat.HitRating, -15, null, null, 0) { OpeningRounds = 3 }, "開場 3 回合 對手命中 -15%" },
        { new StunEffect(100, 0) { OpeningRounds = 1 }, "開場 1 回合 對手無法行動 機率 100%" },
        { new GuaranteedStrikeEffect(AlwaysHit: true, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded }, "迴避後下一次出手 必定命中、必定暴擊" },
        { new GuaranteedStrikeEffect(AlwaysHit: false, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded }, "迴避後下一次出手 必定暴擊" },
        { new ExecuteEffect(15) { Trigger = SkillEffectTrigger.CriticalHit }, "暴擊後對手 HP 低於 15% 時直接擊倒" },
    };

    [Theory]
    [MemberData(nameof(AssassinPartTexts))]
    public void Assassin_parts_are_written_out(SkillEffect effect, string text) =>
        Assert.Contains(text, SkillSummary.Of(Level([], [], [effect])));

    // 規格 skill-effects「Effect text describes the priest parts」：例表的每一列；低血加倍接在暴擊加倍之後
    public static TheoryData<SkillEffect, string> PriestPartTexts => new()
    {
        { new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfDamage = 22, LowHitPoints = new LowHitPoints(50, 2) }, "回復 HP 傷害×22%（HP 低於 50% 時 ×2）" },
        { new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 6)], null, 0) { LowHitPoints = new LowHitPoints(30, 1.5) }, "回復 HP 智力×600%（HP 低於 30% 時 ×1.5）" },
        { new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfDamage = 22, CriticalMultiplier = 2, LowHitPoints = new LowHitPoints(50, 2) }, "回復 HP 傷害×22%（暴擊時 ×2）（HP 低於 50% 時 ×2）" },
        { new CleanseEffect(1), "解除自己身上 1 個減益" },
        { new RestoreOverTimeEffect(SkillResource.SkillPoints, null, 0) { PercentOfMaximum = 2 }, "每回合回復 SP 最大值×2%" },
        { new RestoreOverTimeEffect(SkillResource.HitPoints, null, 2) { PercentOfMaximum = 5 }, "每回合回復 HP 最大值×5%，2 回合" },
        { new RescueEffect(25, 40, 1), "HP 低於 25% 時回復最大 HP 的 40%（每場 1 次）" },
    };

    [Theory]
    [MemberData(nameof(PriestPartTexts))]
    public void Priest_parts_are_written_out(SkillEffect effect, string text) =>
        Assert.Contains(text, SkillSummary.Of(Level([], [], [effect])));

    [Fact]
    public void Damage_cap_part() =>
        Assert.EndsWith("單次受到的傷害不超過最大 HP 的 25%", SkillSummary.Of(Level([], [], [new DamageCapEffect(25)])));

    // 規格 skill-effects「The new parts are written out」：撐住
    [Fact]
    public void Endure_part() =>
        Assert.EndsWith("HP 歸零時以 1 HP 撐住（每場 1 次）", SkillSummary.Of(Level([], [], [new EndureEffect(1)])));

    // 規格 skill-effects「The new parts are written out」：不耗 SP
    [Fact]
    public void Free_skill_points_part() =>
        Assert.EndsWith("技能不消耗 SP，3 回合", SkillSummary.Of(Level([], [], [new FreeSkillPointsEffect(3)])));

    // 規格 skill-effects「The new parts are written out」：必定先手
    [Fact]
    public void Acts_first_part() =>
        Assert.EndsWith("必定先手", SkillSummary.Of(Level([], [], [new ActsFirstEffect()])));

    // 規格 skill-effects「The new parts are written out」：增益放大
    [Fact]
    public void Buff_amplify_part() =>
        Assert.EndsWith("每有一招發動中的輔助技能，增益效果 +10%", SkillSummary.Of(Level([], [], [new BuffAmplifyEffect(10)])));

    // 規格 skill-effects「Effect text describes the swordsman parts」的表：四個新零件各一句
    private static StatChangeEffect StackedChange(SkillStat stat, EffectStacking stacking) =>
        new(SkillTarget.Caster, stat, Percent: 5, Amount: null, Scaling: null, Rounds: 0) { Stacking = stacking };

    private static readonly EffectStacking TenLayers = new(EffectStackingTrigger.AttackHit, 10);
    private static readonly EffectStacking FiveLayers = new(EffectStackingTrigger.AttackHit, 5);

    // 規格 skill-effects「Effect text describes the fighter parts」的措辭表
    public static TheoryData<SkillEffect, string> FighterPartLines => new()
    {
        { StackedChange(SkillStat.PhysicalDamage, TenLayers with { Rounds = 5, ResetOnMiss = true }), "每次攻擊命中 自己物理傷害 +5%（最多 10 層，持續 5 回合，落空時歸零）" },
        { StackedChange(SkillStat.MagicDamage, TenLayers), "每次攻擊命中 自己魔法傷害 +5%（最多 10 層）" },
        { new ArmorIgnoreEffect(2) { Stacking = FiveLayers with { ResetOnMiss = true } }, "每次攻擊命中 再無視 2% 護甲（最多 5 層，落空時歸零）" },
        { new ArmorIgnoreEffect(2) { Stacking = FiveLayers with { Rounds = 3 } }, "每次攻擊命中 再無視 2% 護甲（最多 5 層，持續 3 回合）" },
        { new ArmorIgnoreEffect(2) { Stacking = FiveLayers }, "每次攻擊命中 再無視 2% 護甲（最多 5 層）" },
    };

    [Theory]
    [MemberData(nameof(FighterPartLines))]
    public void Fighter_parts_are_written_out(SkillEffect effect, string text)
    {
        Assert.EndsWith(text, SkillSummary.Of(Level([], [], [effect])));
    }

    [Fact]
    public void Swordsman_parts_are_written_out()
    {
        Assert.EndsWith("攻擊無視 25% 護甲", SkillSummary.Of(Level([], [], [new ArmorIgnoreEffect(25)])));
        Assert.EndsWith("每次攻擊命中 再無視 2% 護甲（最多 5 層）",
            SkillSummary.Of(Level([], [], [new ArmorIgnoreEffect(2) { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 5) }])));
        Assert.EndsWith("普通攻擊命中後 攻擊技能冷卻 -1",
            SkillSummary.Of(Level([], [], [new ReduceCooldownEffect(SkillRole.Attack, 1) { Trigger = SkillEffectTrigger.NormalAttackHit }])));
        Assert.EndsWith("自己物理傷害 +40%，4 回合（攻擊技能命中時 +1 回合，最多 +2）",
            SkillSummary.Of(Level([], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 40, null, null, Rounds: 4)
                { Extension = new EffectExtension(EffectExtensionTrigger.AttackSkillHit, 1, 2) }])));
    }

    private static string EffectText(SkillLevel level, SkillRole role) =>
        SkillSummary.RowsOf(level, role).Single(row => row.Kind == SkillDetailKind.Effect).Text;

    // 規格 skill-effects「Effect text describes the mage parts」的例表：每一列一句
    public static TheoryData<SkillEffect, string> MagePartTexts => new()
    {
        { new ArmorSubstitutionEffect(DamageType.Physical, SkillArmor.MagicArmor, 4), "受到的物理傷害改用魔法護甲計算，4 回合" },
        { new ArmorSubstitutionEffect(DamageType.Magic, SkillArmor.PhysicalArmor, 3), "受到的魔法傷害改用物理護甲計算，3 回合" },
        { new DamageToSkillPointsEffect(50, 4), "受到的傷害 50% 改扣 SP，4 回合" },
        { new DamageToSkillPointsEffect(12.5, 2), "受到的傷害 12.5% 改扣 SP，2 回合" },
    };

    [Theory]
    [MemberData(nameof(MagePartTexts))]
    public void Mage_parts_are_written_out(SkillEffect effect, string text) =>
        Assert.Equal(text, EffectText(Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], [effect]), SkillRole.Support));

    // 規格「魔力盾 at level 10」：三個效果照順序、都 4 回合
    [Fact]
    public void Mana_shield_at_level_ten_is_written_out() =>
        Assert.Equal(["受到的物理傷害改用魔法護甲計算，4 回合", "受到的魔法傷害 -10%，4 回合", "受到的傷害 50% 改扣 SP，4 回合"],
            EffectRows(Level([new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new ArmorSubstitutionEffect(DamageType.Physical, SkillArmor.MagicArmor, 4), new DamageReductionEffect(SkillAttackKind.Magic, 10, Rounds: 4), new DamageToSkillPointsEffect(50, 4)]),
                SkillRole.Support));

    private static SkillLevel Meteor(params SkillEffect[] effects) =>
        Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], effects, cooldown: 10) with
        {
            Strikes = [StrikeOf(StrikeSource.MagicDamage, 400, 1, DamageType.Magic)],
            StrikeDelayRounds = 2,
        };

    // 規格 skill-strikes「A level's strikes can be delayed」的「Summary line」
    [Fact]
    public void A_delayed_strike_line_begins_with_its_rounds() =>
        Assert.Equal("2 回合後造成 400% 魔法傷害", EffectText(Meteor(), SkillRole.Attack));

    // 規格 skill-strikes「An effect can shorten the skill's cooldown」的「Summary line」
    [Fact]
    public void A_shorten_cooldown_is_written_after_its_when() =>
        Assert.Equal(["2 回合後造成 400% 魔法傷害", "任一下暴擊後 冷卻縮短 50%"],
            EffectRows(Meteor(new ShortenCooldownEffect(50) { When = SkillEffectWhen.AnyStrikeCritical }), SkillRole.Attack));

    // 規格 skill-effects「Effect text describes the elemental swordsman parts」的例表：每一列一句
    public static TheoryData<SkillCondition?, SkillEffect, string> ElementalSwordsmanPartTexts => new()
    {
        { new SkillCondition(SkillConditionKind.SkillPointsBelow, 50), new NextHitEffect(30, AlwaysCritical: false), "SP 低於 50%" },
        { null, new NextHitEffect(30, AlwaysCritical: false), "下一擊傷害 +30%" },
        { null, new NextHitEffect(null, AlwaysCritical: true), "下一擊必定暴擊" },
        { null, new NextHitEffect(30, AlwaysCritical: true), "下一擊傷害 +30%、必定暴擊" },
        { null, new DefenseElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0), "每回合隨機換上一種防禦屬性" },
        { null, new DefenseElementEffect(new RandomElement(ExcludeDisadvantaged: true), 0), "每回合隨機換上一種防禦屬性（不會是被對手剋制的屬性）" },
        { null, new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0), "每回合隨機附上一種攻擊屬性" },
        { null, new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: true), 0), "每回合隨機附上一種攻擊屬性（不會是被對手剋制的屬性）" },
    };

    [Theory]
    [MemberData(nameof(ElementalSwordsmanPartTexts))]
    public void ElementalSwordsmanParts_AreDescribed(SkillCondition? condition, SkillEffect effect, string text) =>
        Assert.Contains(text, SkillSummary.Of(Level(condition is null ? [] : [condition], [], [effect])));

    [Fact]
    public void A_fixed_element_keeps_its_text() =>
        Assert.Contains("防禦屬性轉為地", SkillSummary.Of(Level([], [], [new DefenseElementEffect(new FixedElement(1), 0)])));

    // 規格 skill-effects「Effect text describes the hexer parts」的例表：每一列一句；疊層的放在只有一筆出手的一級的命中後效果
    private static readonly SkillScaling[] TenthOfMagicDamage = [new SkillScaling(SkillScalingBasis.MagicDamage, 0.1)];

    public static TheoryData<string, SkillLevel, string> HexerPartTexts => new()
    {
        { "每次 1 層、最多 5 層", HexerPoisonLevel(1, 5), "命中後 每層每回合造成 魔法傷害×10% 傷害，4 回合（每次 1 層，最多 5 層）" },
        { "每次 2 層、最多 10 層", HexerPoisonLevel(2, 10), "命中後 每層每回合造成 魔法傷害×10% 傷害，4 回合（每次 2 層，最多 10 層）" },
        { "強化 15%", Level([], [], [new DamageOverTimeBoostEffect(15, Critical: false)]), "持續傷害 +15%" },
        { "可以暴擊", Level([], [], [new DamageOverTimeBoostEffect(null, Critical: true)]), "持續傷害可以暴擊" },
        { "兩項都有", Level([], [], [new DamageOverTimeBoostEffect(15, Critical: true)]), "持續傷害 +15%、持續傷害可以暴擊" },
        { "對手的發動機率", Level([new SkillCondition(SkillConditionKind.Chance, 100)], [],
            [new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, -50, null, null, 5)]), "對手技能發動機率 -50%，5 回合" },
        { "自己的發動機率", Level([new SkillCondition(SkillConditionKind.Chance, 100)], [],
            [new StatChangeEffect(SkillTarget.Caster, SkillStat.SkillActivationChance, 20, null, null, 3)]), "自己技能發動機率 +20%，3 回合" },
    };

    private static SkillLevel HexerPoisonLevel(int perApplication, int maximum) =>
        Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], [], cooldown: 1) with
        {
            Strikes = [StrikeOf(StrikeSource.MagicDamage, 70, 1, DamageType.Magic) with
            {
                OnHit = [new DamageOverTimeEffect(TenthOfMagicDamage, 4) { Layers = new DamageOverTimeLayers(perApplication, maximum) }],
            }],
        };

    [Theory]
    [MemberData(nameof(HexerPartTexts))]
    public void HexerParts_AreDescribed(string row, SkillLevel level, string text)
    {
        Assert.NotEmpty(row);
        Assert.Contains(text, SkillSummary.Of(level));
    }

    // 不疊層的持續傷害照舊
    [Fact]
    public void A_plain_damage_over_time_keeps_its_text() =>
        Assert.Contains("每回合造成 魔法傷害×10% 傷害，4 回合", SkillSummary.Of(Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], [new DamageOverTimeEffect(TenthOfMagicDamage, 4)])));

    // 規格 skill-effects「Effect text describes the tamer parts」的表
    public static TheoryData<SkillEffect, string> TamerPartTexts => new()
    {
        { new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 10, null, null, 0), "寵物物理傷害 +10%" },
        { new StatChangeEffect(SkillTarget.Pet, SkillStat.MagicDamage, 25, null, null, 1), "寵物魔法傷害 +25%，1 回合" },
        { new StatChangeEffect(SkillTarget.Pet, SkillStat.EntryRate, null, 10, null, 0), "寵物登場率 +10%" },
        { new PetAssistEffect(80), "寵物在場時追擊 80% 普通攻擊的傷害" },
        { new PetAssistEffect(98, AlwaysHit: true), "寵物在場時追擊 98% 普通攻擊的傷害（必定命中）" },
        { new PetAssistEffect(120, true, new PetAssistBonus(50, 30)), "寵物在場時追擊 120% 普通攻擊的傷害（必定命中、寵物 HP 高於 50% 時傷害 +30%）" },
        { new PetEntryEffect(false), "寵物登場" },
        { new PetEntryEffect(true) { When = SkillEffectWhen.AnyStrikeHit }, "任一下命中後 擲一次寵物登場" },
        { new PetRestoreEffect(15), "回復寵物 HP 最大值×15%" },
        { new PetAlwaysActsEffect(3), "寵物必定行動，3 回合" },
        { new PetReviveEffect(1, 30), "寵物倒下時以最大 HP 的 30% 回到場上（每場 1 次）" },
    };

    [Theory]
    [MemberData(nameof(TamerPartTexts))]
    public void The_tamer_parts_are_written_out(SkillEffect effect, string text) =>
        Assert.Contains(text, SkillSummary.Of(Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], [effect])));

    // 同一張表的條件列
    // 規格 skill-effects「Effect text describes the ally parts」的例表
    public static TheoryData<SkillEffect, string> AllyPartTexts => new()
    {
        { new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 3)], null, 0) { Target = AllyTarget.Ally }, "回復我方 HP 較低者的 HP 智力×300%" },
        { new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 3)], null, 0) { Target = AllyTarget.Ally, LowHitPoints = new LowHitPoints(30, 1.5) },
            "回復我方 HP 較低者的 HP 智力×300%（對象 HP 低於 30% 時 ×1.5）" },
        { new RestoreOverTimeEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.30)], 3) { Target = AllyTarget.Ally }, "每回合回復我方 HP 較低者的 HP 精神×30%，3 回合" },
        { new CleanseEffect(1) { Target = AllyTarget.Ally }, "解除我方 1 個減益" },
    };

    [Theory]
    [MemberData(nameof(AllyPartTexts))]
    public void The_ally_parts_are_written_out(SkillEffect effect, string text) =>
        Assert.Contains(text, SkillSummary.Of(Level([new SkillCondition(SkillConditionKind.Chance, 100)], [], [effect])));

    [Fact]
    public void The_ally_condition_is_written_out() =>
        Assert.Contains("我方任一個 HP 低於 60%", SkillSummary.Of(Level([new SkillCondition(SkillConditionKind.AllyHitPointsBelow, 60)], [], [new CleanseEffect(1) { Target = AllyTarget.Ally }])));

    [Fact]
    public void The_pet_condition_is_written_out() =>
        Assert.Contains("寵物不在場或寵物 HP 低於 50%", SkillSummary.Of(Level([new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 50)], [], [new PetEntryEffect(false)])));
}
