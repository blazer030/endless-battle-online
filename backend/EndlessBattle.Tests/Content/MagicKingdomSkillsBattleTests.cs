using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 magic-kingdom-monsters「Monster-only skills of the magic kingdom」：怪物還沒用過的五種寫法，由怪物施放時的行為（正式內容）。
// 怪物物理與魔法各 100、每一下都打中；雙方都不暴擊、主角的抵抗都是 0，除非另外寫明
public class MagicKingdomSkillsBattleTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static BattleRatings Ratings(int hit) => new(Hit: hit, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Hero(int physicalArmor = 0) =>
        new(1_000_000, 1_000_000, 100, 100, Damage.Fixed(1), null, physicalArmor, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(hit: 0) };

    private static CombatantState Monster(bool magic = false) =>
        new(1_000_000, 1_000_000, 10_000, 10_000, magic ? null : Damage.Fixed(100), magic ? Damage.Fixed(100) : null,
            PhysicalArmor: 0, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings(hit: 1000) };

    private static BattleOutcome Fight(EquippedSkill skill, CombatantState hero, CombatantState monster, double roll = 0.5) =>
        WogBattle.Run(hero, monster, [], supply: null, new ScriptedRandom(roll), pet: null, monsterSkills: [skill]);

    private static EquippedSkill Equip(string skillId) => new(Content.GetSkill(skillId), 1, 1);

    // 第 round 回合的事件（不含那一回合的回合事件）
    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent value || value.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static bool HitsFor(BattleEvent battleEvent, int damage) => battleEvent is AttackEvent { Attacker: CombatSide.Monster } attack && attack.Damage == damage;

    // 規格「A delayed strike lands a round later」：蓄力重咬第 1 回合發動，220% 的一下在第 2 回合才落下
    [Fact]
    public void A_delayed_strike_lands_a_round_after_the_activation()
    {
        var outcome = Fight(Equip("skill-1015"), Hero(), Monster());

        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { SkillId: "skill-1015", Triggered: false });
        Assert.DoesNotContain(Round(outcome, 1), battleEvent => HitsFor(battleEvent, 220));
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "skill-1015", TriggerKind: SkillTriggerKind.Delayed });
        Assert.Single(Round(outcome, 2), battleEvent => HitsFor(battleEvent, 220));
    }

    // 腐毒：每次命中加 1 層、一跳是 層數 × 10（物理傷害 100 × 0.1），第 5 層之後不再增加
    [Fact]
    public void The_poison_stacks_to_five_layers_and_no_further()
    {
        var ticks = Fight(Equip("skill-1016"), Hero(), Monster()).Events.OfType<SkillEvent>().Where(tick => tick.Lasting).ToList();

        Assert.Equal([1, 2, 3, 4, 5], ticks.Select(tick => tick.Layers!.Value).Distinct());
        Assert.True(ticks.Count(tick => tick.Layers == 5) > 3, "5 層之後要再發動過，才看得出沒有往上加");
        Assert.All(ticks, tick => Assert.Equal(tick.Layers * 10, tick.Damage));
    }

    // 破甲槍：無視 30% 護甲的那一下，比同樣 120%、沒有這項調整的一下痛
    [Fact]
    public void A_strike_that_ignores_armor_hurts_more_than_the_same_strike_without_it()
    {
        var spear = Content.GetSkill("skill-1026");
        var plain = spear with { Levels = [.. spear.Levels.Select(level => level with { Strikes = [.. level.Strikes.Select(strike => strike with { Modifiers = [] })] })] };

        int FirstHit(SkillDefinition skill) => Fight(new EquippedSkill(skill, 1, 1), Hero(physicalArmor: 100), Monster()).Events
            .OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster).Damage;

        Assert.InRange(FirstHit(plain), 1, 119);
        Assert.InRange(FirstHit(spear), FirstHit(plain) + 1, 119);
    }

    // 放電：命中後 25% 暈眩 1 回合。暈眩只算在同一回合，所以怪物先出手的那一回合，主角才會少出手一次；擲不中就照常出手
    [Theory]
    [InlineData(1000, 0.24, true)]
    [InlineData(1000, 0.25, false)]
    [InlineData(1, 0.24, false)]
    public void A_stunned_target_skips_its_turn_in_that_round(int monsterAgility, double roll, bool stunned)
    {
        var outcome = Fight(Equip("skill-1030"), Hero(), Monster(magic: true) with { Agility = monsterAgility }, roll);

        var hero = Round(outcome, 1).OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player);
        Assert.Equal(stunned, hero.Stunned);
        Assert.False(Round(outcome, 2).OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player).Stunned);
    }

    // 食夢：對手的 SP 減少該級的數值
    [Theory]
    [InlineData(1, 15)]
    [InlineData(3, 25)]
    public void The_opponent_loses_the_skill_points_of_the_level(int level, int amount)
    {
        var cast = Fight(new EquippedSkill(Content.GetSkill("skill-1023"), level, 1), Hero(), Monster()).Events.OfType<SkillEvent>().First();

        Assert.Equal(("skill-1023", amount), (cast.SkillId, cast.OpponentManaPointsLoss));
    }
}
