using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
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

    // 魔法傷害 magic（固定）、SP 充足的咒術師；怪物的異常狀態抵抗值 0 → 抵抗率 0
    private static CombatantState Hexer(int magic = 200, int spirit = 10) =>
        new(100_000, 100_000, 10_000, 10_000, Damage.Fixed(10), Damage.Fixed(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: spirit, Element: 0,
            Strength: 10, Intelligence: 10) { EntryRatings = Ratings(), NormalAttack = NormalAttack.Magic };

    // 怪物：物理一下 physical、命中值 hit（主角迴避 0）、異常狀態抵抗值 statusResistance
    private static CombatantState Target(int physical = 1, int hit = 0, int statusResistance = 0) =>
        new(10_000_000, 10_000_000, 0, 0, Damage.Fixed(physical), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings() with { Hit = hit, StatusResistance = statusResistance } };

    // 某招發動的回合（不含持續作用與命中後生效的那一筆）
    private static List<int> CastRounds(BattleOutcome outcome, string skillId) => [.. ByRound(outcome)
        .Where(entry => entry.Event is SkillEvent { Lasting: false, Triggered: false } cast && cast.SkillId == skillId).Select(entry => entry.Round)];

    // 某招持續作用的一跳：回合、傷害、層數
    private static List<(int Round, int Damage, int? Layers)> TicksOf(BattleOutcome outcome, string skillId) => [.. ByRound(outcome)
        .Where(entry => entry.Event is SkillEvent { Lasting: true } tick && tick.SkillId == skillId)
        .Select(entry => (entry.Round, ((SkillEvent)entry.Event).Damage, ((SkillEvent)entry.Event).Layers))];

    private static List<(int Round, BattleEvent Event)> ByRound(BattleOutcome outcome)
    {
        var round = 0;
        var events = new List<(int, BattleEvent)>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }

            events.Add((round, battleEvent));
        }

        return events;
    }

    // 規格「施毒 (skill-801)」的「It is cast every second round and the poison builds up」：魔法傷害 200、Lv 1（每次 1 層、冷卻 1）
    [Fact]
    public void Poison_is_cast_every_second_round_and_builds_up()
    {
        var outcome = WogBattle.Run(Hexer(magic: 200), Target(), [Equip("skill-801", 1, slot: 1)], new ScriptedRandom(0.99));

        Assert.Equal([1, 3, 5], CastRounds(outcome, "skill-801").TakeWhile(round => round <= 6));
        Assert.Equal([(2, 20, 1), (3, 20, 1), (4, 40, 2), (5, 40, 2), (6, 60, 3)], TicksOf(outcome, "skill-801").TakeWhile(tick => tick.Round <= 6).Select(tick => (tick.Round, tick.Damage, tick.Layers!.Value)));
    }

    // 同一條的「Level 10 stacks to ten layers」：每次 2 層、最多 10 層；第 5 次發動（第 9 回合）後 10 層、一跳 200，第 6 次（第 11 回合）後仍是 10 層
    [Fact]
    public void Level_10_stacks_to_ten_layers()
    {
        var outcome = WogBattle.Run(Hexer(magic: 200), Target(), [Equip("skill-801", 10, slot: 1)], new ScriptedRandom(0.99));

        Assert.Equal([1, 3, 5, 7, 9, 11], CastRounds(outcome, "skill-801").Take(6));
        var ticks = TicksOf(outcome, "skill-801");
        Assert.Equal((200, 10), ticks.Where(tick => tick.Round == 10).Select(tick => (tick.Damage, tick.Layers!.Value)).Single());
        Assert.Equal((200, 10), ticks.Where(tick => tick.Round == 12).Select(tick => (tick.Damage, tick.Layers!.Value)).Single());
    }

    // 規格「虛弱印記」的「The monster hits weaker while the mark lasts」：Lv 1（−10%、3 回合）第 1 回合發動；怪物物理 100 每一下都打中、不暴擊（擲 0）
    [Fact]
    public void The_monster_hits_weaker_while_the_mark_lasts()
    {
        var outcome = WogBattle.Run(Hexer(), Target(physical: 100, hit: 1000), [Equip("skill-802", 1, slot: 1)], new ScriptedRandom(0.0));

        Assert.Equal(1, CastRounds(outcome, "skill-802")[0]);
        var monsterHits = ByRound(outcome).Where(entry => entry.Event is AttackEvent { Attacker: CombatSide.Monster, Stunned: false }).Take(4)
            .Select(entry => (entry.Round, Hit: ((AttackEvent)entry.Event).Parts.Single()));
        Assert.Equal([(1, 90, false), (2, 90, false), (3, 90, false), (4, 100, false)], monsterHits.Select(hit => (hit.Round, hit.Hit.Damage, hit.Hit.Critical)));
    }

    // 同一條的「Level 10 halves the monster's skill chance」：怪物技能的發動率 40，第 1 回合（虛弱印記已發動）擲 20 發動、擲 21 不發動
    [Theory]
    [InlineData(20, true)]
    [InlineData(21, false)]
    public void Level_10_of_the_mark_halves_the_monsters_skill_chance(int roll, bool activates)
    {
        var monsterSkill = new EquippedSkill(new SkillDefinition("monster-skill", "monster-skill", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 10)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 1, Amount: null, Scaling: null, Rounds: 1)])]) { Role = SkillRole.Support }
            .WithActivationRate(40), 1, 1);

        var outcome = WogBattle.Run(Hexer(), Target(), [Equip("skill-802", 10, slot: 1)], supply: null, new ScriptedRandom((roll - 0.5) / 100), pet: null,
            monsterSkills: [monsterSkill]);

        Assert.Equal(1, CastRounds(outcome, "skill-802")[0]);
        Assert.Equal(activates, CastRounds(outcome, "monster-skill").Contains(1));
    }

    // 規格「厄運」的「The opponent resists less」：精神 1000 帶厄運 Lv 5、怪物的異常狀態抵抗值 1000 → 照 700 算，抵抗率 700 ÷ 1700 × 60%。
    // 暈眩、封鎖、持續傷害的一跳、疊層的施加四種都和「只帶持續傷害 +15%（Lv 5 的另一個效果）、怪物抵抗值 700」的戰鬥一模一樣，和抵抗值 1000 的不一樣；
    // 擲骰落在兩個抵抗率對應的機率中間
    [Theory]
    [InlineData("stun")]
    [InlineData("silence")]
    [InlineData("tick")]
    [InlineData("layers")]
    public void The_opponent_resists_less_under_misfortune(string part)
    {
        Assert.Equal(700.0 / 1700 * 60, CombatFormulas.StatusResistance(700, 1000), 9);
        var lowered = CombatFormulas.StatusResistance(700, 1000);
        var full = CombatFormulas.StatusResistance(1000, 1000);
        var roll = (100 - lowered + 100 - full) / 2 / 100;
        var poison = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.MagicDamage, 0.1)], 3);
        SkillLevel level = part switch
        {
            "stun" => new(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(100, Rounds: 1)]),
            "silence" => new(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new SilenceEffect(100, Rounds: 2)]),
            "tick" => new(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [poison]),
            _ => new(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 70, 1, DamageType.Magic, JudgedAs: null) { OnHit = [poison with { Layers = new DamageOverTimeLayers(1, 5) }] }],
            },
        };
        var skill = new EquippedSkill(new SkillDefinition("part", "part", SkillType.Active, SkillTiming.BeforeAttack, "", [level])
            { Role = part == "layers" ? SkillRole.Attack : SkillRole.Support }, 1, 1);
        var boost = new EquippedSkill(new SkillDefinition("boost", "boost", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new DamageOverTimeBoostEffect(15, Critical: false)])]), 1, 2);

        string Fight(EquippedSkill second, int statusResistance) => string.Join("\n",
            WogBattle.Run(Hexer(spirit: 1000), Target(statusResistance: statusResistance), [skill, second], new ScriptedRandom(roll)).Events.Take(40)
                .Select(battleEvent => battleEvent is SkillEvent { SkillId: "skill-803" or "boost" } passive ? passive with { SkillId = "passive" } : battleEvent));

        var misfortune = Fight(Equip("skill-803", 5, slot: 2), 1000);
        Assert.Equal(Fight(boost, 700), misfortune);
        Assert.NotEqual(Fight(boost, 1000), misfortune);
    }

    // 同一條的「Level 5 strengthens the poison」：施毒 Lv 1 一跳本來 40（魔法傷害 400 × 10%），帶厄運 Lv 5 → 46
    [Theory]
    [InlineData(false, 40)]
    [InlineData(true, 46)]
    public void Level_5_of_misfortune_strengthens_the_poison(bool misfortune, int tick)
    {
        EquippedSkill[] skills = misfortune ? [Equip("skill-801", 1, slot: 1), Equip("skill-803", 5, slot: 4)] : [Equip("skill-801", 1, slot: 1)];

        var outcome = WogBattle.Run(Hexer(magic: 400), Target(), skills, new ScriptedRandom(0.99));

        Assert.Equal((2, tick), TicksOf(outcome, "skill-801").Select(entry => (entry.Round, entry.Damage)).First());
    }
}
