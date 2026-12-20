using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Tests.Domain.Skills;

// 一級的零件規則（SkillPartRules）：內容載入與後台草稿共用
public class SkillPartRulesTests
{
    private static readonly SkillStrike OneHit = new(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null);

    private static readonly RestoreOverTimeEffect Blessing = new(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.3)], Rounds: 3);

    // 有出手、冷卻 1 的一級
    private static SkillLevel StrikeLevel(params SkillEffect[] effects) => new(1, 0, 1, [], [], effects) { Strikes = [OneHit] };

    // 缺陷：每回合回復不能有 when，有出手的一級也一樣
    [Fact]
    public void A_restore_over_rounds_cannot_have_when() =>
        Assert.NotNull(SkillPartRules.RestoreOverTimeProblem(StrikeLevel(Blessing with { When = SkillEffectWhen.AnyStrikeHit })));

    // 持續 3 回合的每回合回復要放在有條件的一級（沒有條件的一級是常駐，rounds 要是 0）
    [Fact]
    public void A_restore_over_rounds_without_when_is_fine() =>
        Assert.Null(SkillPartRules.RestoreOverTimeProblem(StrikeLevel(Blessing) with { Conditions = [new SkillCondition(SkillConditionKind.Chance, 100)] }));

    private static readonly SkillScaling[] Spirit = [new SkillScaling(SkillScalingBasis.Spirit, 0.3)];

    // 有條件、冷卻 0 的一級
    private static SkillLevel ChanceLevel(params SkillEffect[] effects) =>
        new(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects);

    // 缺陷：每回合回復的 scaling、percentOfMaximum 只在讀內容檔時檢查，後台存檔與預覽漏掉；兩項都沒有、都有、scaling 是空的都要擋下
    [Theory]
    [InlineData(false, null, "的效果 RestoreOverTime 必須恰好有 scaling、percentOfMaximum 其中一項")]
    [InlineData(true, 2.0, "的效果 RestoreOverTime 必須恰好有 scaling、percentOfMaximum 其中一項")]
    [InlineData(true, null, null)]
    [InlineData(false, 2.0, null)]
    public void A_restore_over_rounds_has_exactly_one_amount(bool scaling, double? percentOfMaximum, string? problem) =>
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(
            ChanceLevel(new RestoreOverTimeEffect(SkillResource.SkillPoints, scaling ? Spirit : null, Rounds: 3) { PercentOfMaximum = percentOfMaximum }),
            SkillRole.Support, SkillTiming.BeforeAttack));

    [Fact]
    public void A_restore_over_rounds_with_an_empty_scaling_is_refused() =>
        Assert.Equal("的效果 RestoreOverTime 的 scaling 必須至少一項", SkillPartRules.LevelPartsProblem(
            ChanceLevel(new RestoreOverTimeEffect(SkillResource.SkillPoints, [], Rounds: 3)), SkillRole.Support, SkillTiming.BeforeAttack));

    // 同樣的既有缺口：回復的 scaling、percentOfDamage、percentOfMaximum 恰好一項，效果與命中後效果都看
    [Theory]
    [InlineData(false, null, null, "的效果 Restore 必須恰好有 scaling、percentOfDamage、percentOfMaximum 其中一項")]
    [InlineData(true, 20.0, null, "的效果 Restore 必須恰好有 scaling、percentOfDamage、percentOfMaximum 其中一項")]
    [InlineData(false, 20.0, 10.0, "的效果 Restore 必須恰好有 scaling、percentOfDamage、percentOfMaximum 其中一項")]
    [InlineData(true, null, null, null)]
    [InlineData(false, null, 10.0, null)]
    public void A_restore_has_exactly_one_amount(bool scaling, double? percentOfDamage, double? percentOfMaximum, string? problem)
    {
        var restore = new RestoreEffect(SkillResource.HitPoints, scaling ? Spirit : null, percentOfDamage, Rounds: 0) { PercentOfMaximum = percentOfMaximum };

        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(ChanceLevel(restore), SkillRole.Support, SkillTiming.BeforeAttack));
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(
            ChanceLevel() with { Strikes = [OneHit with { OnHit = [restore] }] }, SkillRole.Attack, SkillTiming.BeforeAttack));
    }

    [Fact]
    public void A_restore_with_an_empty_scaling_is_refused() =>
        Assert.Equal("的效果 Restore 的 scaling 必須至少一項", SkillPartRules.LevelPartsProblem(
            ChanceLevel(new RestoreEffect(SkillResource.HitPoints, [], null, Rounds: 0)), SkillRole.Support, SkillTiming.BeforeAttack));

    // 缺陷的最小重現：能力增減的 percent、amount、scaling 恰好一項、scaling 不是空的，效果與命中後效果都看
    [Theory]
    [InlineData(null, null, false, "的效果 StatChange 必須恰好有 percent、amount、scaling 其中一項")]
    [InlineData(10.0, 5.0, false, "的效果 StatChange 必須恰好有 percent、amount、scaling 其中一項")]
    [InlineData(10.0, null, true, "的效果 StatChange 必須恰好有 percent、amount、scaling 其中一項")]
    [InlineData(10.0, null, false, null)]
    [InlineData(null, 5.0, false, null)]
    [InlineData(null, null, true, null)]
    public void A_stat_change_has_exactly_one_amount(double? percent, double? amount, bool scaling, string? problem)
    {
        var change = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, percent, amount, scaling ? Spirit : null, 3);

        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(ChanceLevel(change), SkillRole.Support, SkillTiming.BeforeAttack));
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(
            ChanceLevel() with { Strikes = [OneHit with { OnHit = [change] }] }, SkillRole.Attack, SkillTiming.BeforeAttack));
    }

    [Fact]
    public void A_stat_change_with_an_empty_scaling_is_refused() =>
        Assert.Equal("的效果 StatChange 的 scaling 必須至少一項", SkillPartRules.LevelPartsProblem(
            ChanceLevel(new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, null, null, [], 3)), SkillRole.Support, SkillTiming.BeforeAttack));

    private static readonly ResetCooldownEffect ResetOnCritical = new() { When = SkillEffectWhen.AnyStrikeCritical };

    private static StatChangeEffect Buff(int rounds) => new(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, rounds);

    // 重置冷卻與持續 2 回合以上的效果不能放在同一級（effects 或 onHit）
    [Theory]
    [InlineData(1, true)]
    [InlineData(2, false)]
    public void A_reset_cooldown_cannot_sit_beside_a_lasting_effect(int rounds, bool fine) =>
        Assert.Equal(fine, SkillPartRules.ResetCooldownProblem(StrikeLevel(ResetOnCritical, Buff(rounds))) is null);

    [Fact]
    public void A_reset_cooldown_cannot_sit_beside_a_lasting_on_hit_effect()
    {
        var level = StrikeLevel(ResetOnCritical) with { Strikes = [OneHit with { OnHit = [Buff(3)] }] };

        Assert.NotNull(SkillPartRules.ResetCooldownProblem(level));
    }

    // 規格 skill-effects「The bard parts are refused where they are not supported」：不經過內容檔的 reader，後台存檔與預覽也擋得下
    private static SkillLevel AlwaysOnLevel(params SkillEffect[] effects) => new(1, 0, 0, [], [], effects);

    [Theory]
    [InlineData(SkillRole.Support, true, null)]
    [InlineData(SkillRole.Attack, true, "的攻擊技能不能有對象 OwnSide 的 StatChange")]
    [InlineData(SkillRole.Support, false, "的 StatChange 對象 OwnSide 不能有 scaling")]
    public void An_own_side_change_is_checked_without_the_reader(SkillRole role, bool percent, string? problem) =>
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(
            ChanceLevel(new StatChangeEffect(SkillTarget.OwnSide, SkillStat.MagicDamage, percent ? 15 : null, null, percent ? null : Spirit, 3)), role, SkillTiming.BeforeAttack));

    [Theory]
    [InlineData(50, 15, null)]
    [InlineData(0, 15, "的 Silence 的 chanceBonus 的 opponentHitPointsAbove 必須是 1～99")]
    [InlineData(50, 101, "的 Silence 的 chanceBonus 的 amount 必須是 1～100")]
    public void A_silence_chance_bonus_is_checked_without_the_reader(int above, int amount, string? problem) =>
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(
            ChanceLevel(new SilenceEffect(30, Rounds: 2) { ChanceBonus = new SilenceChanceBonus(above, amount) }), SkillRole.Support, SkillTiming.BeforeAttack));

    [Theory]
    [InlineData(false, null)]
    [InlineData(true, "的 RestoreOverTime 的 whileBuffed 只能放在沒有發動條件（常駐）的一級")]
    public void A_restore_waiting_for_a_buff_is_checked_without_the_reader(bool conditions, string? problem)
    {
        var harmony = new RestoreOverTimeEffect(SkillResource.HitPoints, null, Rounds: conditions ? 2 : 0) { PercentOfMaximum = 1, WhileBuffed = true };

        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(conditions ? ChanceLevel(harmony) : AlwaysOnLevel(harmony), SkillRole.Support, SkillTiming.BeforeAttack));
    }

    [Theory]
    [InlineData(25, 100, 0, null)]
    [InlineData(101, 100, 0, "的 CastAmplify 的 chance 必須是 1～100")]
    [InlineData(25, 0, 0, "的 CastAmplify 的 percent 必須大於 0")]
    [InlineData(25, 100, 2, "的 CastAmplify 的 rounds 必須是 0")]
    public void A_cast_amplify_is_checked_without_the_reader(int chance, double percent, int rounds, string? problem) =>
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(AlwaysOnLevel(new CastAmplifyEffect(chance, percent, rounds)), SkillRole.Support, SkillTiming.BeforeAttack));

    // 規格 skill-effects「The mage parts are refused where they are not supported」、skill-strikes「A level's strikes can be delayed」「An effect can shorten the skill's cooldown」、
    // 「A strike entry can wait for the earlier entries」：五個零件不經過內容檔的 reader，後台存檔與預覽也擋得下
    [Theory]
    [InlineData(SkillRole.Support, SkillArmor.MagicArmor, null)]
    [InlineData(SkillRole.Support, SkillArmor.PhysicalArmor, "的 ArmorSubstitution 的 armor 必須是另一種護甲")]
    [InlineData(SkillRole.Attack, SkillArmor.MagicArmor, "的攻擊技能不能有 ArmorSubstitution")]
    public void An_armor_substitution_is_checked_without_the_reader(SkillRole role, SkillArmor armor, string? problem) =>
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(ChanceLevel(new ArmorSubstitutionEffect(DamageType.Physical, armor, 4)), role, SkillTiming.BeforeAttack));

    [Theory]
    [InlineData(50, true, null)]
    [InlineData(100, true, "的 DamageToSkillPoints 的 percent 必須大於 0、最多 99")]
    [InlineData(50, false, "的 DamageToSkillPoints 只能放在有發動條件的一級")]
    public void A_damage_to_skill_points_is_checked_without_the_reader(double percent, bool conditions, string? problem)
    {
        var shield = new DamageToSkillPointsEffect(percent, 4);

        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(conditions ? ChanceLevel(shield) : AlwaysOnLevel(shield), SkillRole.Support, SkillTiming.BeforeAttack));
    }

    public static TheoryData<SkillEffect[], string?> ShortenCooldownLevels => new()
    {
        { [new ShortenCooldownEffect(50) { When = SkillEffectWhen.AnyStrikeCritical }], null },
        { [new ShortenCooldownEffect(50)], "的 ShortenCooldown 必須有 when" },
        { [new ShortenCooldownEffect(12.5) { When = SkillEffectWhen.AnyStrikeCritical }], "的 ShortenCooldown 的 percent 必須是 1～99 的整數" },
        { [new ShortenCooldownEffect(50) { When = SkillEffectWhen.AnyStrikeCritical }, new ResetCooldownEffect { When = SkillEffectWhen.AnyStrikeCritical }],
            "的 ShortenCooldown 不能和 ResetCooldown 放在同一級" },
    };

    [Theory]
    [MemberData(nameof(ShortenCooldownLevels))]
    public void A_shorten_cooldown_is_checked_without_the_reader(SkillEffect[] effects, string? problem) =>
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(StrikeLevel(effects), SkillRole.Attack, SkillTiming.BeforeAttack));

    [Theory]
    [InlineData(SkillTiming.BeforeAttack, 10, 2, null)]
    [InlineData(SkillTiming.BeforeAttack, 1, 2, "第 1 級的 strikeDelayRounds 不能大於冷卻")]
    [InlineData(SkillTiming.BeforeAttack, 20, 11, "第 1 級的 strikeDelayRounds 必須是 1～10")]
    [InlineData(SkillTiming.AfterNormalAttackHit, 0, 1, "第 1 級的時機是普通攻擊命中後，不能有 strikeDelayRounds")]
    public void A_strike_delay_is_checked_without_the_reader(SkillTiming timing, int cooldown, int delay, string? problem) =>
        Assert.Equal(problem, SkillPartRules.FindStrikeProblem(SkillRole.Attack, timing, [(1, [OneHit], false, false, cooldown, delay)])?.Message);

    [Fact]
    public void A_strike_delay_without_strikes_is_checked_without_the_reader() =>
        Assert.Equal("第 1 級沒有出手清單，不能有 strikeDelayRounds",
            SkillPartRules.FindStrikeProblem(SkillRole.Attack, SkillTiming.BeforeAttack, [(1, null, true, false, 10, 2)])?.Message);

    [Theory]
    [InlineData(0, "第 1 級的出手設定（strikes）的第一筆不能有 when")]
    [InlineData(1, null)]
    public void An_entry_waiting_for_critical_hits_is_checked_without_the_reader(int index, string? problem)
    {
        var strikes = new[] { OneHit, OneHit };
        strikes[index] = OneHit with { When = StrikeWhen.AllPreviousStrikesCritical };

        Assert.Equal(problem, SkillPartRules.FindStrikeProblem(SkillRole.Attack, SkillTiming.BeforeAttack, [(1, strikes, false, false, 4, null)])?.Message);
    }

    private static StrikeModifier TrueShare(double? percent = 30, double? amount = null, int? chance = null) => new(StrikeModifierKind.TrueDamageShare, percent, amount, chance);

    // 規格 skill-strikes「Part of a hit can be true damage」的 Load rules and text（說明文字在 SkillSummaryTests）；null 是接受
    public static TheoryData<SkillStrike, string?> TrueDamageShare_Rows => new()
    {
        { OneHit with { Modifiers = [TrueShare(30)] }, null },
        { OneHit with { Modifiers = [TrueShare(100)] }, null },
        { OneHit with { Modifiers = [TrueShare(12.5)] }, null },
        { OneHit with { Modifiers = [TrueShare(0)] }, "的 modifiers 的 TrueDamageShare 的 percent 必須是 1～100" },
        { OneHit with { Modifiers = [TrueShare(0.5)] }, "的 modifiers 的 TrueDamageShare 的 percent 必須是 1～100" },
        { OneHit with { Modifiers = [TrueShare(101)] }, "的 modifiers 的 TrueDamageShare 的 percent 必須是 1～100" },
        { OneHit with { Modifiers = [TrueShare(null)] }, "的 modifiers 的 TrueDamageShare 缺少 percent" },
        { OneHit with { Modifiers = [TrueShare(chance: 50)] }, "的 modifiers 的 TrueDamageShare 不能有 chance" },
        { OneHit with { Modifiers = [TrueShare(amount: 10)] }, "的 modifiers 的 TrueDamageShare 不能有 amount" },
        { OneHit with { Modifiers = [TrueShare() with { OpponentHitPointsBelow = 30 }] }, "的 modifiers 的 TrueDamageShare 不能有 opponentHitPointsBelow" },
        { OneHit with { Modifiers = [TrueShare(), TrueShare()] }, "的 modifiers 同一種調整只能有一個：TrueDamageShare" },
        { OneHit with { DamageType = DamageType.True, Modifiers = [TrueShare()] }, "的 modifiers 的 TrueDamageShare 不能放在造成真實傷害的一筆" },
    };

    [Theory]
    [MemberData(nameof(TrueDamageShare_Rows))]
    public void TrueDamageShare_Rows_are_checked(SkillStrike strike, string? problem) =>
        Assert.Equal(problem is null ? null : "第 1 級的出手設定（strikes）" + problem,
            SkillPartRules.FindStrikeProblem(SkillRole.Attack, SkillTiming.BeforeAttack, [(1, [strike], false, false, 4, null)])?.Message);

    // 規格 skill-effects「The elemental swordsman parts are refused where they are not supported」的例表。
    // 內容檔才寫得出來的列（percent 12.5、NextHit 的 rounds／chance／stacking／target、固定屬性的 excludeDisadvantaged、不認得的屬性名稱）
    // 由讀內容檔的地方擋，在 JsonGameContentTests
    private static readonly SkillCondition[] Chance100 = [new SkillCondition(SkillConditionKind.Chance, 100)];

    private static SkillLevel WithConditions(params SkillEffect[] effects) => new(1, 0, 3, Chance100, [], effects);

    private static SkillLevel AlwaysOn(params SkillEffect[] effects) => new(1, 0, 0, [], [], effects);

    private static readonly NextHitEffect Next = new(30, AlwaysCritical: false);

    private static SkillLevel LowSkillPoints(int percent) => new(1, 0, 3, [new SkillCondition(SkillConditionKind.SkillPointsBelow, percent)], [], [Next]);

    private static readonly DefenseElementEffect RandomDefense = new(new RandomElement(ExcludeDisadvantaged: false), Rounds: 0);

    private static readonly AttackElementEffect RandomAttack = new(new RandomElement(ExcludeDisadvantaged: false), Rounds: 0);

    private static readonly EffectExtension Extended = new(EffectExtensionTrigger.AttackSkillHit, 1, 2);

    private const string NextHitTiming = "的 NextHit 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds";

    private const string RandomTiming = "的 element Random 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds";

    public static TheoryData<string, SkillLevel, SkillRole, SkillTiming, string> ElementalSwordsmanParts_RefusedRows => new()
    {
        { "SkillPointsBelow percent 0", LowSkillPoints(0), SkillRole.Support, SkillTiming.BeforeAttack, "的條件 SkillPointsBelow 的 percent 必須是 1～100" },
        { "SkillPointsBelow percent 101", LowSkillPoints(101), SkillRole.Support, SkillTiming.BeforeAttack, "的條件 SkillPointsBelow 的 percent 必須是 1～100" },
        { "NextHit 兩項都沒有", WithConditions(new NextHitEffect(null, AlwaysCritical: false)), SkillRole.Support, SkillTiming.BeforeAttack, "的 NextHit 必須有 damagePercent 或 alwaysCritical true" },
        { "NextHit alwaysCritical false、沒有 damagePercent", WithConditions(new NextHitEffect(null, AlwaysCritical: false)), SkillRole.Support, SkillTiming.BeforeAttack, "的 NextHit 必須有 damagePercent 或 alwaysCritical true" },
        { "NextHit damagePercent 0", WithConditions(new NextHitEffect(0, AlwaysCritical: false)), SkillRole.Support, SkillTiming.BeforeAttack, "的 NextHit 的 damagePercent 必須大於 0、最多 1000" },
        { "NextHit damagePercent 1001", WithConditions(new NextHitEffect(1001, AlwaysCritical: false)), SkillRole.Support, SkillTiming.BeforeAttack, "的 NextHit 的 damagePercent 必須大於 0、最多 1000" },
        { "NextHit 在常駐的一級", AlwaysOn(Next), SkillRole.Support, SkillTiming.BeforeAttack, "的 NextHit 只能放在有發動條件的一級" },
        { "NextHit 在攻擊技能", WithConditions(Next) with { Strikes = [OneHit] }, SkillRole.Attack, SkillTiming.BeforeAttack, "的 NextHit 只能放在輔助技能" },
        { "NextHit 在 onHit", WithConditions() with { Strikes = [OneHit with { OnHit = [Next] }] }, SkillRole.Attack, SkillTiming.BeforeAttack, "的 onHit 效果不能是 NextHit" },
        { "NextHit 有 when", WithConditions(Next with { When = SkillEffectWhen.AnyStrikeHit }), SkillRole.Support, SkillTiming.BeforeAttack, NextHitTiming },
        { "NextHit 有 trigger", WithConditions(Next with { Trigger = SkillEffectTrigger.Evaded }), SkillRole.Support, SkillTiming.BeforeAttack, NextHitTiming },
        { "NextHit 有 whileHitPointsBelow", WithConditions(Next with { WhileHitPointsBelow = 50 }), SkillRole.Support, SkillTiming.BeforeAttack, NextHitTiming },
        { "NextHit 有 extension", WithConditions(Next with { Extension = Extended }), SkillRole.Support, SkillTiming.BeforeAttack, NextHitTiming },
        { "NextHit 有 openingRounds", WithConditions(Next with { OpeningRounds = 2 }), SkillRole.Support, SkillTiming.BeforeAttack, NextHitTiming },
        { "隨機防禦屬性在有條件的一級", WithConditions(RandomDefense), SkillRole.Support, SkillTiming.BeforeAttack, "的 element Random 只能放在沒有發動條件（常駐）的一級" },
        { "隨機攻擊屬性 rounds 3", AlwaysOn(RandomAttack with { Rounds = 3 }), SkillRole.Support, SkillTiming.BeforeAttack, "的 element Random 的 rounds 必須是 0" },
        { "隨機攻擊屬性在 onHit", WithConditions() with { Strikes = [OneHit with { OnHit = [RandomAttack] }] }, SkillRole.Attack, SkillTiming.BeforeAttack, "的 onHit 效果不能是 element Random" },
        { "隨機防禦屬性有 when", AlwaysOn(RandomDefense with { When = SkillEffectWhen.AnyStrikeHit }), SkillRole.Support, SkillTiming.BeforeAttack, RandomTiming },
        { "隨機防禦屬性有 trigger", AlwaysOn(RandomDefense with { Trigger = SkillEffectTrigger.Evaded }), SkillRole.Support, SkillTiming.BeforeAttack, RandomTiming },
        { "隨機防禦屬性有 whileHitPointsBelow", AlwaysOn(RandomDefense with { WhileHitPointsBelow = 50 }), SkillRole.Support, SkillTiming.BeforeAttack, RandomTiming },
        { "隨機防禦屬性有 extension", AlwaysOn(RandomDefense with { Extension = Extended }), SkillRole.Support, SkillTiming.BeforeAttack, RandomTiming },
        { "隨機防禦屬性有 openingRounds", AlwaysOn(RandomDefense with { OpeningRounds = 2 }), SkillRole.Support, SkillTiming.BeforeAttack, RandomTiming },
        { "隨機攻擊屬性在普通攻擊命中後的常駐一級", AlwaysOn(RandomAttack) with { Strikes = [OneHit] }, SkillRole.Support, SkillTiming.AfterNormalAttackHit, "的 element Random 只能放在時機 BeforeAttack 的技能" },
    };

    [Theory]
    [MemberData(nameof(ElementalSwordsmanParts_RefusedRows))]
    public void ElementalSwordsmanParts_are_refused(string row, SkillLevel level, SkillRole role, SkillTiming timing, string problem)
    {
        Assert.NotEmpty(row);
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(level, role, timing));
    }

    public static TheoryData<string, SkillLevel> ElementalSwordsmanParts_AcceptedRows => new()
    {
        { "SkillPointsBelow percent 100", LowSkillPoints(100) },
        { "NextHit damagePercent 30", WithConditions(Next) },
        { "NextHit damagePercent 1000", WithConditions(new NextHitEffect(1000, AlwaysCritical: false)) },
        { "NextHit 只有 alwaysCritical true", WithConditions(new NextHitEffect(null, AlwaysCritical: true)) },
        { "隨機防禦屬性 rounds 0、常駐", AlwaysOn(RandomDefense) },
        { "隨機攻擊屬性排除劣勢、rounds 0、常駐", AlwaysOn(new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: true), Rounds: 0)) },
    };

    [Theory]
    [MemberData(nameof(ElementalSwordsmanParts_AcceptedRows))]
    public void ElementalSwordsmanParts_are_accepted(string row, SkillLevel level)
    {
        Assert.NotEmpty(row);
        Assert.Null(SkillPartRules.LevelPartsProblem(level, SkillRole.Support, SkillTiming.BeforeAttack));
    }

    // 規格 skill-effects「The hexer parts are refused where they are not supported」的例表。內容檔才寫得出來的列
    //（別的種類帶 layers、layers 缺鍵或多鍵、寫成 null、疊層的持續傷害帶 chance、critical 寫成 null）由讀內容檔的地方擋，在 JsonGameContentTests
    private static readonly SkillScaling[] PoisonScaling = [new SkillScaling(SkillScalingBasis.MagicDamage, 0.1)];

    private static DamageOverTimeEffect Poison(int perApplication = 1, int maximum = 5, int rounds = 4) =>
        new(PoisonScaling, rounds) { Layers = new DamageOverTimeLayers(perApplication, maximum) };

    private static readonly DamageOverTimeEffect PlainPoison = new(PoisonScaling, 4);

    private static SkillLevel PoisonStrike(params SkillEffect[] onHit) => new(1, 0, 1, Chance100, [], []) { Strikes = [OneHit with { OnHit = onHit }] };

    private static StatChangeEffect ActivationChance(SkillTarget target, double? percent, double? amount = null, int rounds = 0) =>
        new(target, SkillStat.SkillActivationChance, percent, amount, Scaling: null, rounds);

    private const string BoostTiming = "的 DamageOverTimeBoost 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds";

    public static TheoryData<string, SkillLevel, SkillRole, string> HexerParts_RefusedRows => new()
    {
        { "layers 在一級的效果清單", WithConditions(Poison()), SkillRole.Support, "的 DamageOverTime 的 layers 只能放在 onHit" },
        { "layers 的 perApplication 0", PoisonStrike(Poison(perApplication: 0)), SkillRole.Attack, "的 DamageOverTime 的 layers.perApplication 至少要 1" },
        { "layers 的 maximum 小於 perApplication", PoisonStrike(Poison(perApplication: 3, maximum: 2)), SkillRole.Attack, "的 DamageOverTime 的 layers.maximum 不能小於 perApplication" },
        { "layers 的 maximum 100", PoisonStrike(Poison(maximum: 100)), SkillRole.Attack, "的 DamageOverTime 的 layers.maximum 最多 99" },
        { "疊層的持續傷害 rounds 0", PoisonStrike(Poison(rounds: 0)), SkillRole.Attack, "的 DamageOverTime 帶 layers 時 rounds 至少要 1" },
        { "一級兩個疊層的持續傷害", PoisonStrike(Poison(), Poison()), SkillRole.Attack, "一級最多一個帶 layers 的 DamageOverTime" },
        { "疊層與不疊層在同一個 onHit", PoisonStrike(Poison(), PlainPoison), SkillRole.Attack, "的 DamageOverTime 帶 layers 與不帶 layers 的不能放在同一級" },
        { "疊層在 onHit、不疊層在效果清單", PoisonStrike(Poison()) with { Effects = [PlainPoison] }, SkillRole.Attack, "的 DamageOverTime 帶 layers 與不帶 layers 的不能放在同一級" },
        { "ResetCooldown 和 rounds 2 以上的疊層", PoisonStrike(Poison()) with { Effects = [new ResetCooldownEffect { When = SkillEffectWhen.AnyStrikeHit }] }, SkillRole.Attack,
            "的 ResetCooldown 不能和持續 2 回合以上的效果放在同一級" },
        { "DamageOverTimeBoost 在有條件的一級", WithConditions(new DamageOverTimeBoostEffect(15, Critical: false)), SkillRole.Support, "的 DamageOverTimeBoost 只能放在沒有發動條件（常駐）的一級" },
        { "DamageOverTimeBoost 在 onHit", PoisonStrike(new DamageOverTimeBoostEffect(15, Critical: false)), SkillRole.Attack, "的 onHit 效果不能是 DamageOverTimeBoost" },
        { "DamageOverTimeBoost 兩項都沒有", AlwaysOn(new DamageOverTimeBoostEffect(null, Critical: false)), SkillRole.Support, "的 DamageOverTimeBoost 必須有 percent 或 critical true" },
        { "DamageOverTimeBoost percent 0", AlwaysOn(new DamageOverTimeBoostEffect(0, Critical: false)), SkillRole.Support, "的 DamageOverTimeBoost 的 percent 必須大於 0、最多 1000" },
        { "DamageOverTimeBoost percent -5", AlwaysOn(new DamageOverTimeBoostEffect(-5, Critical: true)), SkillRole.Support, "的 DamageOverTimeBoost 的 percent 必須大於 0、最多 1000" },
        { "DamageOverTimeBoost percent 1001", AlwaysOn(new DamageOverTimeBoostEffect(1001, Critical: false)), SkillRole.Support, "的 DamageOverTimeBoost 的 percent 必須大於 0、最多 1000" },
        { "DamageOverTimeBoost rounds 3", AlwaysOn(new DamageOverTimeBoostEffect(15, Critical: false, Rounds: 3)), SkillRole.Support, "的 DamageOverTimeBoost 的 rounds 必須是 0" },
        { "DamageOverTimeBoost 有 trigger", AlwaysOn(new DamageOverTimeBoostEffect(15, Critical: false) { Trigger = SkillEffectTrigger.Evaded }), SkillRole.Support, BoostTiming },
        { "DamageOverTimeBoost 有 when", AlwaysOn(new DamageOverTimeBoostEffect(15, Critical: false) { When = SkillEffectWhen.AnyStrikeHit }), SkillRole.Support, BoostTiming },
        { "DamageOverTimeBoost 有 openingRounds", AlwaysOn(new DamageOverTimeBoostEffect(15, Critical: false) { OpeningRounds = 2 }), SkillRole.Support, BoostTiming },
        { "DamageOverTimeBoost 有 whileHitPointsBelow", AlwaysOn(new DamageOverTimeBoostEffect(15, Critical: false) { WhileHitPointsBelow = 50 }), SkillRole.Support, BoostTiming },
        { "SkillActivationChance 用 amount", WithConditions(ActivationChance(SkillTarget.Opponent, percent: null, amount: 10, rounds: 5)), SkillRole.Support,
            "的效果 StatChange 的 SkillActivationChance 只能用 percent" },
        { "SkillActivationChance 用 scaling", WithConditions(new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, null, null, [new SkillScaling(SkillScalingBasis.Intelligence, 0.1)], 5)),
            SkillRole.Support, "的效果 StatChange 的 SkillActivationChance 只能用 percent" },
        { "SkillActivationChance percent -101", WithConditions(ActivationChance(SkillTarget.Opponent, -101, rounds: 5)), SkillRole.Support,
            "的效果 StatChange 的 SkillActivationChance 的 percent 不能小於 -100" },
        { "對手的 SkillActivationChance 在常駐的一級", AlwaysOn(ActivationChance(SkillTarget.Opponent, -50)), SkillRole.Support,
            "的效果 StatChange 作用在對手的 SkillActivationChance 只能放在有發動條件的一級" },
        { "常駐的自己 SkillActivationChance 帶 stacking", AlwaysOn(ActivationChance(SkillTarget.Caster, 20) with { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 3) }),
            SkillRole.Support, "的效果 StatChange 的 SkillActivationChance 不能有 stacking" },
    };

    [Theory]
    [MemberData(nameof(HexerParts_RefusedRows))]
    public void HexerParts_RefusedRows_are_refused(string row, SkillLevel level, SkillRole role, string problem)
    {
        Assert.NotEmpty(row);
        Assert.Equal(problem, SkillPartRules.LevelPartsProblem(level, role, SkillTiming.BeforeAttack));
    }

    public static TheoryData<string, SkillLevel, SkillRole> HexerParts_AcceptedRows => new()
    {
        { "onHit 的持續傷害 rounds 4、layers 1 與 5", PoisonStrike(Poison()), SkillRole.Attack },
        { "layers 的 maximum 99", PoisonStrike(Poison(perApplication: 2, maximum: 99)), SkillRole.Attack },
        { "onHit 的持續傷害不帶 layers", PoisonStrike(PlainPoison), SkillRole.Attack },
        { "DamageOverTimeBoost percent 1000", AlwaysOn(new DamageOverTimeBoostEffect(1000, Critical: false)), SkillRole.Support },
        { "常駐的 DamageOverTimeBoost percent 15", AlwaysOn(new DamageOverTimeBoostEffect(15, Critical: false)), SkillRole.Support },
        { "常駐的 DamageOverTimeBoost critical true", AlwaysOn(new DamageOverTimeBoostEffect(null, Critical: true)), SkillRole.Support },
        { "對手的 SkillActivationChance −50、rounds 5", WithConditions(ActivationChance(SkillTarget.Opponent, -50, rounds: 5)), SkillRole.Support },
        { "對手的 SkillActivationChance −100", WithConditions(ActivationChance(SkillTarget.Opponent, -100, rounds: 5)), SkillRole.Support },
        { "常駐的自己 SkillActivationChance 20", AlwaysOn(ActivationChance(SkillTarget.Caster, 20)), SkillRole.Support },
    };

    [Theory]
    [MemberData(nameof(HexerParts_AcceptedRows))]
    public void HexerParts_AcceptedRows_are_accepted(string row, SkillLevel level, SkillRole role)
    {
        Assert.NotEmpty(row);
        Assert.Null(SkillPartRules.LevelPartsProblem(level, role, SkillTiming.BeforeAttack));
    }
}
