using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Tests.Application;

public sealed class SkillPreviewTextTests
{
    // 預覽也跑出手規則：第一筆不能有 when，回報與存檔檢查相同的問題、不產生文字
    [Fact]
    public void A_strike_rule_problem_is_reported()
    {
        var preview = SkillPreviewText.Of(new SkillPreviewRequest { Role = SkillRole.Attack, Timing = SkillTiming.BeforeAttack, Level = LevelWith(Strike with { When = StrikeWhen.AllPreviousStrikesHit }) });

        Assert.Equal(new SkillPreview(null, "第 3 級的出手設定（strikes）的第一筆不能有 when"), preview);
    }

    // 整個技能的出手問題（出手前的輔助技能不能有出手）沒有級數，訊息前面補「技能」
    [Fact]
    public void A_skill_wide_strike_problem_names_the_skill()
    {
        var preview = SkillPreviewText.Of(new SkillPreviewRequest { Role = SkillRole.Support, Timing = SkillTiming.BeforeAttack, Level = LevelWith(Strike) });

        Assert.Equal(new SkillPreview(null, "技能的出手設定（strikes）只有攻擊技能與普通攻擊命中後的技能可以有"), preview);
    }

    // 缺陷的最小重現：固定屬性帶 excludeDisadvantaged false，預覽回和存檔檢查相同的問題
    [Fact]
    public void A_fixed_element_with_the_exclusion_is_reported()
    {
        var level = LevelWith() with { Strikes = null, Effects = [new DefenseElementEffectRecord { Element = SkillEffectElement.Earth, ExcludeDisadvantaged = false, Rounds = 0 }] };

        var preview = SkillPreviewText.Of(new SkillPreviewRequest { Role = SkillRole.Support, Timing = SkillTiming.BeforeAttack, Level = level });

        Assert.Equal(new SkillPreview(null, "第 3 級的 DefenseElement 的 excludeDisadvantaged 只能和 element Random 一起寫"), preview);
    }

    // 遊戲裡一個效果一列、時機另外一列；預覽仍是一段文字
    [Fact]
    public void SkillPreview_EffectTextIsUnchangedWithSeveralEffects()
    {
        var level = LevelWith() with
        {
            Strikes = null,
            Conditions = [],
            Cooldown = 0,
            Effects =
            [
                new RestoreEffectRecord { Resource = SkillResource.SkillPoints, PercentOfDamage = 1, Rounds = 0 },
                new StatChangeEffectRecord { Target = SkillTarget.Caster, Stat = SkillStat.MagicDamage, Percent = 5, Rounds = 2 },
            ],
        };

        var preview = SkillPreviewText.Of(new SkillPreviewRequest { Role = SkillRole.Support, Timing = SkillTiming.AfterMagicHit, Level = level });

        Assert.Equal(new SkillPreview("魔法命中後 回復 SP 傷害×1%、自己魔法傷害 +5%，2 回合", null), preview);
    }

    // 規格 skill-effects「The tamer parts are refused where they are not supported」：預覽回和載入相同的問題（新效果種類的紀錄在任務 1.10 才有，這裡用已有紀錄的寫法）
    [Fact]
    public void A_tamer_part_problem_is_reported()
    {
        var level = LevelWith() with
        {
            Strikes = null,
            Effects = [new StatChangeEffectRecord { Target = SkillTarget.Pet, Stat = SkillStat.HitRate, Percent = 10, Rounds = 0 }],
        };

        var preview = SkillPreviewText.Of(new SkillPreviewRequest { Role = SkillRole.Support, Timing = SkillTiming.BeforeAttack, Level = level });

        Assert.Equal(new SkillPreview(null, "第 3 級的效果 StatChange 對象是寵物時不能改 HitRate"), preview);
    }

    // 新效果種類的紀錄也一樣：PetAlwaysActs 的 rounds 0
    [Fact]
    public void A_tamer_effect_kind_problem_is_reported()
    {
        var level = LevelWith() with
        {
            Strikes = null,
            Conditions = [new PetAbsentOrHitPointsBelowConditionRecord { Percent = 50 }],
            Effects = [new PetAlwaysActsEffectRecord { Rounds = 0 }],
        };

        var preview = SkillPreviewText.Of(new SkillPreviewRequest { Role = SkillRole.Support, Timing = SkillTiming.BeforeAttack, Level = level });

        Assert.Equal(new SkillPreview(null, "第 3 級的效果 PetAlwaysActs 的 rounds 至少要 1"), preview);
    }

    // 規格 skill-effects「The ally parts are refused where they are not supported」：預覽回和載入相同的問題
    [Fact]
    public void An_ally_part_problem_is_reported()
    {
        var level = LevelWith() with
        {
            Strikes = null,
            Conditions = [new AllyHitPointsBelowConditionRecord { Percent = 60 }],
            Effects = [new RestoreEffectRecord { Resource = SkillResource.SkillPoints, PercentOfMaximum = 10, Rounds = 0, Target = AllyTarget.Ally }],
        };

        var preview = SkillPreviewText.Of(new SkillPreviewRequest { Role = SkillRole.Support, Timing = SkillTiming.BeforeAttack, Level = level });

        Assert.Equal(new SkillPreview(null, "第 3 級的效果 Restore 的 target Ally 只能回復 HitPoints"), preview);
    }

    private static readonly SkillStrikeRecord Strike = new() { Source = StrikeSource.PhysicalDamage, Percent = 150, DamageType = DamageType.Physical };

    private static SkillLevelRecord LevelWith(params SkillStrikeRecord[] strikes) => new()
    {
        Level = 3,
        LearningCost = 0,
        Cooldown = 0,
        Conditions = [],
        Costs = [],
        Effects = [],
        Strikes = strikes,
    };
}
