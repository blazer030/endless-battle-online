using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-hexer-skills 的戰鬥情境（正式內容）。護甲 0、魔法抵抗 0、異常狀態抵抗 0；主角與怪物都打不中（擲骰落空，另外寫明的除外）
public class HexerSkillsBattleTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static BattleRatings Ratings(int magicCritical = 0, int magicCriticalResistance = 100) => new(Hit: 0, Evasion: 0, PhysicalCritical: 0,
        MagicCritical: magicCritical, PhysicalCriticalResistance: 100, MagicCriticalResistance: magicCriticalResistance, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Monster(int magicCriticalResistance = 100) =>
        new(1_000_000, 1_000_000, 0, 0, Damage.Fixed(1), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(magicCriticalResistance: magicCriticalResistance) };

    private static EquippedSkill Equip(string skillId, int level, int slot) => new(Content.GetSkill(skillId), level, slot);

    // 機率 100、冷卻 40 的輔助技能：不疊層的持續傷害，力量 × 1、3 回合
    private static readonly EquippedSkill Curse = new(new SkillDefinition("curse", "curse", SkillType.Active, SkillTiming.BeforeAttack, "",
        [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], 3)])])
        { Role = SkillRole.Support }, 1, 1);

    private static SkillEvent FirstTick(BattleOutcome outcome) =>
        outcome.Events.OfType<SkillEvent>().First(tick => tick is { Lasting: true, Caster: CombatSide.Player });

    // 規格「蝕骨」的「A tick lands as a critical」：魔法暴擊傷害 140、對怪物的魔法暴擊率 100%（怪物的魔法暴擊抵抗 0），一跳本來 40 → 56、事件標暴擊
    [Fact]
    public void A_tick_lands_as_a_critical()
    {
        var hero = new CombatantState(100_000, 100_000, 1000, 1000, Damage.Fixed(10), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0,
            Strength: 40, Intelligence: 10) { EntryRatings = Ratings(magicCritical: 100), MagicCriticalDamage = 140 };

        var tick = FirstTick(WogBattle.Run(hero, Monster(magicCriticalResistance: 0), [Curse, Equip("skill-614", 1, slot: 4)], new ScriptedRandom(0.99)));

        Assert.Equal((56, true), (tick.Damage, tick.Critical));
    }

    // 同一條的「It works on any job and on any damage over time」：練滿咒術師的戰士（魔法暴擊傷害照戰士的 130）帶蝕骨與自己不疊層的持續傷害。
    // 魔法暴擊值 100 對怪物的魔法暴擊抵抗 100 → 暴擊率 20%：擲 0.19 暴擊（40 × 1.3 = 52）、擲 0.21 不暴擊；沒帶蝕骨時擲 0.19 也不暴擊
    [Theory]
    [InlineData(true, 0.19, 52, true)]
    [InlineData(true, 0.21, 40, false)]
    [InlineData(false, 0.19, 40, false)]
    public void The_mastery_works_on_any_job_and_any_damage_over_time(bool mastery, double roll, int damage, bool critical)
    {
        var warrior = CombatBridge.ToCombatant(TestCharacters.Default(1, "戰士", 1, 1, DateTimeOffset.UnixEpoch) with { JobId = "job-6" }, Content.GetJob("job-6"), [])
            with { Strength = 40, EntryRatings = Ratings(magicCritical: 100) };
        EquippedSkill[] skills = mastery ? [Curse, Equip("skill-614", 1, slot: 4)] : [Curse];

        var tick = FirstTick(WogBattle.Run(warrior, Monster(magicCriticalResistance: 100), skills, new ScriptedRandom(roll)));

        Assert.Equal(130, warrior.MagicCriticalDamage);
        Assert.Equal((damage, critical), (tick.Damage, tick.Critical));
    }
}
