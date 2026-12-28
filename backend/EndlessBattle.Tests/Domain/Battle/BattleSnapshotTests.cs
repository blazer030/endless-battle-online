using System.Text.Json;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 battle-simulation「A simulation reports both sides after every event」。雙方暴擊值 0；主角先攻（常駐必定先手）、亂數 0.5
public class BattleSnapshotTests
{
    private static CombatantState Fighter(int physical = 100, int hp = 100_000, int hit = 100, int evasion = 0, int physicalArmor = 0) =>
        new(hp, hp, 100, 100, Damage.Fixed(physical), null, PhysicalArmor: physicalArmor, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 1, Strength: 20, Intelligence: 20)
        {
            EntryRatings = new BattleRatings(Hit: hit, Evasion: evasion, PhysicalCritical: 0, MagicCritical: 0,
                PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0),
        };

    private static readonly SkillCondition[] ChanceAlways = [new SkillCondition(SkillConditionKind.Chance, 100)];

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static readonly EquippedSkill Initiative = AlwaysOn("initiative", 8, new ActsFirstEffect());

    private static EquippedSkill Support(string id, int slot, params SkillEffect[] effects) => Support(id, slot, cooldown: 40, effects);

    private static EquippedSkill Support(string id, int slot, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, cooldown, ChanceAlways, [], effects)]) { Role = SkillRole.Support }, 1, slot);

    private static EquippedSkill Attack(string id, int slot, int hits = 1, IReadOnlyList<SkillEffect>? effects = null, IReadOnlyList<SkillEffect>? onHit = null, int cooldown = 40) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, ChanceAlways, [], effects ?? [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null) { OnHit = onHit ?? [] }],
            }]) { Role = SkillRole.Attack }, 1, slot);

    private static StatChangeEffect Change(SkillTarget target, SkillStat stat, double percent, int rounds) => new(target, stat, percent, null, null, rounds);

    private static BattleOutcome Fight(
        CombatantState player, CombatantState monster, EquippedSkill[] skills, EquippedSkill[]? monsterSkills = null, BattlePet? pet = null, IRandomSource? random = null) =>
        WogBattle.Run(player, monster, skills, supply: null, random ?? new ScriptedRandom(0.5), pet, monsterSkills: monsterSkills, recordsSnapshots: true);

    // 第 index 個事件之後的樣子
    private static BattleSnapshot After(BattleOutcome outcome, int index) => outcome.Snapshots!.AfterEvents[index];

    private static int IndexOf(BattleOutcome outcome, Func<BattleEvent, bool> matches) => outcome.Events.ToList().FindIndex(battleEvent => matches(battleEvent));

    private static int RoundIndex(BattleOutcome outcome, int round) => IndexOf(outcome, battleEvent => battleEvent is RoundEvent current && current.Round == round);

    private static int CastIndex(BattleOutcome outcome, string skillId) => IndexOf(outcome, battleEvent => battleEvent is SkillEvent { Triggered: false } cast && cast.SkillId == skillId);

    private static BattleStatus? StatusOf(SideSnapshot side, string skillId) => side.Statuses.SingleOrDefault(status => status.Skill.Skill.Id == skillId);

    [Fact]
    public void A_battle_records_no_snapshots_unless_asked() =>
        Assert.Null(WogBattle.Run(Fighter(), Fighter(), [], new ScriptedRandom(0.5)).Snapshots);

    [Fact]
    public void There_is_one_snapshot_per_event_with_the_points_right_after_it()
    {
        var outcome = Fight(Fighter(hp: 1_000), Fighter(physical: 10, hp: 350), [Initiative]);

        Assert.Equal(outcome.Events.Count, outcome.Snapshots!.AfterEvents.Count);
        Assert.Equal((1_000, 350), (outcome.Snapshots.Entry.Player.HealthPoints, outcome.Snapshots.Entry.Monster.HealthPoints));
        foreach (var (battleEvent, snapshot) in outcome.Events.Zip(outcome.Snapshots.AfterEvents))
        {
            if (battleEvent is AttackEvent attack)
            {
                Assert.Equal(attack.TargetHealthPointsAfter, (attack.Target == CombatSide.Player ? snapshot.Player : snapshot.Monster).HealthPoints);
            }
        }
    }

    // 規格情境「A lowered armour shows in the ratings and the statuses」
    [Fact]
    public void A_lowered_armour_shows_in_the_ratings_and_the_statuses()
    {
        var cross = Attack("cross", 1, effects: [Change(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, rounds: 1)]);

        var outcome = Fight(Fighter(), Fighter(physicalArmor: 64), [Initiative, cross]);

        var cast = CastIndex(outcome, "cross");
        Assert.Equal(64, outcome.Snapshots!.Entry.Monster.Ratings.PhysicalArmor);
        Assert.Equal(51, After(outcome, cast).Monster.Ratings.PhysicalArmor);
        var status = StatusOf(After(outcome, cast).Monster, "cross")!;
        Assert.Equal((BattleStatusKind.Debuff, 1, true), (status.Kind, status.RemainingRounds!.Value, status.Added));
        Assert.False(StatusOf(After(outcome, cast + 1).Monster, "cross")!.Added);
        var next = After(outcome, RoundIndex(outcome, 2)).Monster;
        Assert.Equal(64, next.Ratings.PhysicalArmor);
        Assert.Null(StatusOf(next, "cross"));
    }

    // 規格情境「A passive is listed from the start」：常駐列那一級的每個效果
    [Fact]
    public void A_passive_is_listed_from_the_start()
    {
        SkillEffect[] effects = [Change(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, rounds: 0), new ReduceCooldownEffect(SkillRole.Attack, 1) { Trigger = SkillEffectTrigger.NormalAttackHit }];

        var outcome = Fight(Fighter(), Fighter(), [Initiative, AlwaysOn("intent", 4, effects)]);

        Assert.All([outcome.Snapshots!.Entry, .. outcome.Snapshots.AfterEvents], snapshot =>
        {
            var status = StatusOf(snapshot.Player, "intent")!;
            Assert.Equal((BattleStatusKind.Permanent, null, false), (status.Kind, status.RemainingRounds, status.Added));
            Assert.Equal(effects, status.Effects);
            Assert.Equal(110, snapshot.Player.Ratings.PhysicalDamage);
        });
    }

    // 規格情境「A next hit in force」：吃到它的那次出手有兩下，從第一下的事件起就不列
    [Fact]
    public void A_next_hit_is_listed_until_the_first_hit_that_takes_it()
    {
        var outcome = Fight(Fighter(), Fighter(), [Initiative, Support("draw", 1, new NextHitEffect(30, AlwaysCritical: true)), Attack("double", 2, hits: 2)]);

        var cast = CastIndex(outcome, "draw");
        var hit = IndexOf(outcome, battleEvent => battleEvent is AttackEvent { NextHit: true });
        Assert.True(hit > cast + 1);
        Assert.All(Enumerable.Range(cast, hit - cast), index =>
        {
            var status = StatusOf(After(outcome, index).Player, "draw")!;
            Assert.Equal((BattleStatusKind.Buff, true, null, index == cast), (status.Kind, status.UntilNextHit, status.RemainingRounds, status.Added));
        });
        Assert.Null(StatusOf(After(outcome, hit).Player, "draw"));
        Assert.Null(StatusOf(After(outcome, hit + 1).Player, "draw"));
    }

    // 規格情境「An opponent's always-on skill is a debuff without an end」；怪物自己身上是常駐
    [Fact]
    public void An_opponents_always_on_skill_is_a_debuff_without_an_end()
    {
        var outcome = Fight(Fighter(hit: 200), Fighter(), [Initiative], [AlwaysOn("stern", 1, Change(SkillTarget.Opponent, SkillStat.HitRating, -10, rounds: 0))]);

        Assert.All([outcome.Snapshots!.Entry, .. outcome.Snapshots.AfterEvents], snapshot =>
        {
            Assert.Equal(180, snapshot.Player.Ratings.Hit);
            var status = StatusOf(snapshot.Player, "stern")!;
            Assert.Equal((BattleStatusKind.Debuff, null, false), (status.Kind, status.RemainingRounds, status.Added));
            Assert.Equal(BattleStatusKind.Permanent, StatusOf(snapshot.Monster, "stern")!.Kind);
        });
    }

    // 只在開場 2 回合有效的常駐效果：剩 2、2（第 1 回合）、1，之後不列
    [Fact]
    public void An_opening_effect_counts_down_and_leaves()
    {
        var ambush = Change(SkillTarget.Opponent, SkillStat.EvasionRating, -30, rounds: 0) with { OpeningRounds = 2 };

        var outcome = Fight(Fighter(), Fighter(evasion: 50), [Initiative, AlwaysOn("ambush", 4, ambush)]);

        Assert.Equal(2, StatusOf(outcome.Snapshots!.Entry.Monster, "ambush")!.RemainingRounds);
        Assert.Equal([2, 1, null], new[] { 1, 2, 3 }.Select(round => StatusOf(After(outcome, RoundIndex(outcome, round)).Monster, "ambush")?.RemainingRounds));
        Assert.Equal((35, 50), (outcome.Snapshots.Entry.Monster.Ratings.Evasion, After(outcome, RoundIndex(outcome, 3)).Monster.Ratings.Evasion));
    }

    // 規格情境「Only the effects on that side are listed」；一次性的回復兩邊都不列
    [Fact]
    public void Only_the_effects_on_that_side_are_listed()
    {
        var stronger = Change(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, rounds: 3);
        var weaker = Change(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, rounds: 3);
        var restore = new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfMaximum = 10 };

        var outcome = Fight(Fighter(), Fighter(), [Initiative, Support("sway", 1, stronger, weaker, restore)]);

        var snapshot = After(outcome, CastIndex(outcome, "sway"));
        Assert.Equal([stronger], StatusOf(snapshot.Player, "sway")!.Effects);
        Assert.Equal([weaker], StatusOf(snapshot.Monster, "sway")!.Effects);
        Assert.Equal([3, 2, 1, null], new[] { 1, 2, 3, 4 }.Select(round =>
            StatusOf(After(outcome, round == 1 ? CastIndex(outcome, "sway") : RoundIndex(outcome, round)).Monster, "sway")?.RemainingRounds));
    }

    // 只加自己這一次出手的攻擊技能：發動時在，出手結束就不在
    [Fact]
    public void An_attack_skills_own_boost_leaves_with_the_action()
    {
        var outcome = Fight(Fighter(), Fighter(), [Initiative, Attack("smash", 1, hits: 2, effects: [Change(SkillTarget.Caster, SkillStat.PhysicalDamage, 50, rounds: 0)])]);

        var cast = CastIndex(outcome, "smash");
        Assert.Equal([150, 150, 100], new[] { cast, cast + 1, cast + 2 }.Select(index => After(outcome, index).Player.Ratings.PhysicalDamage));
        Assert.NotNull(StatusOf(After(outcome, cast + 1).Player, "smash"));
        Assert.Null(StatusOf(After(outcome, cast + 2).Player, "smash"));
    }

    // 暈眩、沉默記在被上的一方：主角後出手，暈眩當回合就算
    [Fact]
    public void Stun_and_silence_are_listed_on_the_side_that_has_them()
    {
        var stun = new StunEffect(100, Rounds: 2);
        var silence = new SilenceEffect(100, Rounds: 3);

        var outcome = Fight(Fighter(), Fighter(), [], [Initiative, Support("shout", 1, stun, silence)]);

        var cast = CastIndex(outcome, "shout");
        var status = StatusOf(After(outcome, cast).Player, "shout")!;
        Assert.Equal((BattleStatusKind.Debuff, 3, true), (status.Kind, status.RemainingRounds!.Value, status.Added));
        Assert.Equal([stun, silence], status.Effects);
        Assert.Null(StatusOf(After(outcome, cast).Monster, "shout"));
        Assert.Equal([silence], StatusOf(After(outcome, RoundIndex(outcome, 3)).Player, "shout")!.Effects);
        Assert.Null(StatusOf(After(outcome, RoundIndex(outcome, 4)).Player, "shout"));
    }

    // 疊層的持續傷害帶層數；每次再上都算重新上的，技能不在持續中也列
    [Fact]
    public void Layered_damage_over_time_carries_its_stacks()
    {
        var venom = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3) { Layers = new DamageOverTimeLayers(1, 5) };

        var outcome = Fight(Fighter(), Fighter(), [Initiative, Attack("venom", 1, onHit: [venom], cooldown: 1)]);

        BattleStatus? Triggered(int round) => StatusOf(outcome.Events.Zip(outcome.Snapshots!.AfterEvents)
            .Skip(RoundIndex(outcome, round)).First(entry => entry.First is SkillEvent { Triggered: true, SkillId: "venom" }).Second.Monster, "venom");
        Assert.Equal((1, 3, true), (Triggered(1)!.Stacks!.Value, Triggered(1)!.RemainingRounds!.Value, Triggered(1)!.Added));
        Assert.Equal((2, 3, true), (Triggered(3)!.Stacks!.Value, Triggered(3)!.RemainingRounds!.Value, Triggered(3)!.Added));
        Assert.Equal((1, 2, false), StatusOf(After(outcome, RoundIndex(outcome, 3) - 1).Monster, "venom") is { } waiting
            ? (waiting.Stacks!.Value, waiting.RemainingRounds!.Value, waiting.Added) : default);
    }

    // 減益、增益、常駐的順序；同一種照開始生效的先後，不照欄位
    [Fact]
    public void Statuses_are_ordered_by_kind_then_by_when_they_began()
    {
        EquippedSkill[] skills =
        [
            Initiative,
            new(new SkillDefinition("late", "late", SkillType.Active, SkillTiming.RoundEnd, "",
                [new SkillLevel(1, 0, 40, ChanceAlways, [], [Change(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, rounds: 9)])]) { Role = SkillRole.Support }, 1, 1),
            Support("early", 2, Change(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, rounds: 9)),
        ];

        var outcome = Fight(Fighter(), Fighter(), skills, [Support("curse", 1, Change(SkillTarget.Opponent, SkillStat.PhysicalDamage, -1, rounds: 9))]);

        Assert.Equal(["curse", "early", "late", "initiative"], After(outcome, RoundIndex(outcome, 2)).Player.Statuses.Select(status => status.Skill.Skill.Id));
    }

    // 寵物給主角的：有期限的是增益、常駐的是常駐，寵物登場時才開始；寵物上在怪物身上的也列在怪物身上
    [Fact]
    public void The_pets_effects_are_listed_on_the_player_and_the_monster()
    {
        var pet = new BattlePet("pet", Fighter(physical: 10),
        [
            AlwaysOn("bond", 1, Change(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 10, rounds: 0)),
            Support("howl", 2, Change(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 20, rounds: 2), Change(SkillTarget.Opponent, SkillStat.PhysicalArmor, -10, rounds: 2)),
        ], EntryPercent: 100);

        var outcome = Fight(Fighter(), Fighter(physicalArmor: 50), [Initiative], pet: pet);

        Assert.Null(StatusOf(outcome.Snapshots!.Entry.Player, "bond"));
        var entered = After(outcome, IndexOf(outcome, battleEvent => battleEvent is PetEnterEvent)).Player;
        Assert.Equal((BattleStatusKind.Permanent, true), (StatusOf(entered, "bond")!.Kind, StatusOf(entered, "bond")!.Added));
        var howl = After(outcome, CastIndex(outcome, "howl"));
        Assert.Equal((BattleStatusKind.Buff, 2, 132), (StatusOf(howl.Player, "howl")!.Kind, StatusOf(howl.Player, "howl")!.RemainingRounds!.Value, howl.Player.Ratings.PhysicalDamage!.Value));
        Assert.Equal((BattleStatusKind.Debuff, 45), (StatusOf(howl.Monster, "howl")!.Kind, howl.Monster.Ratings.PhysicalArmor));
    }

    // 擲到的防禦屬性與暴擊傷害的增減也算進去；直接加減百分點的命中只在狀態
    [Fact]
    public void Defence_element_and_critical_damage_follow_the_effects()
    {
        EquippedSkill[] skills =
        [
            Initiative,
            Support("shell", 1, new DefenseElementEffect(new FixedElement(3), Rounds: 2),
                new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalCriticalDamage, null, 20, null, 2),
                new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, null, 15, null, 2)),
        ];

        var outcome = Fight(Fighter(), Fighter(), skills, [AlwaysOn("stern", 1, new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalCriticalDamage, null, -15, null, 0))]);

        var entry = outcome.Snapshots!.Entry.Player;
        var after = After(outcome, CastIndex(outcome, "shell")).Player;
        Assert.Equal((1, 135.0), (entry.DefenceElement, entry.Ratings.PhysicalCriticalDamage));
        Assert.Equal((3, 155.0, entry.Ratings.Hit), (after.DefenceElement, after.Ratings.PhysicalCriticalDamage, after.Ratings.Hit));
        Assert.Equal(3, StatusOf(after, "shell")!.Effects.Count);
    }

    // 迴避後的必定命中自己一筆，照自己的期限（到下一次出手結束），不掛在同一招較長的迴避增益上；只有迴避的那個事件算剛上的
    [Fact]
    public void A_guaranteed_strike_after_an_evasion_is_listed_once()
    {
        var dodge = Change(SkillTarget.Caster, SkillStat.EvasionRating, 20, rounds: 3);
        var guaranteed = new GuaranteedStrikeEffect(AlwaysHit: true, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded };

        var outcome = Fight(Fighter(evasion: 1_000), Fighter(hit: 0), [Initiative, Support("smoke", 1, dodge, guaranteed)]);

        var evaded = IndexOf(outcome, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster });
        Assert.Equal<(SkillEffect, int?, bool)>([(dodge, 3, false), (guaranteed, 2, true)], Smoke(evaded));
        Assert.Equal<(SkillEffect, int?, bool)>([(dodge, 2, false), (guaranteed, 1, false)], Smoke(RoundIndex(outcome, 2)));
        Assert.Equal<(SkillEffect, int?, bool)>([(dodge, 2, false)], Smoke(IndexOf(outcome, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player } attack && attack.AtSeconds > outcome.Events[evaded].AtSeconds)));

        List<(SkillEffect, int?, bool)> Smoke(int index) =>
            [.. After(outcome, index).Player.Statuses.Where(status => status.Skill.Skill.Id == "smoke").Select(status => (Assert.Single(status.Effects), status.RemainingRounds, status.Added))];
    }

    // 只看施放者：同上
    [Fact]
    public void The_lasting_effects_do_not_hold_the_guaranteed_strike()
    {
        var dodge = Change(SkillTarget.Caster, SkillStat.EvasionRating, 20, rounds: 3);
        var caster = new SkillCaster(Fighter(), [Support("smoke", 1, dodge, new GuaranteedStrikeEffect(AlwaysHit: true, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded })]);
        caster.CastBeforeAttack(100, 100, new ScriptedRandom(0.0));

        Assert.True(caster.Evaded());

        Assert.Equal([dodge], Assert.Single(caster.LastingOnCaster()).Effects);
    }

    // 只在 HP 低時生效的效果照這個事件之後的 HP：打到 50 的那一下就看得到，不等下一次結算
    [Fact]
    public void An_effect_of_low_health_points_shows_with_the_event_that_lowers_them()
    {
        var shell = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalArmor, null, 100, null, 3) { WhileHitPointsBelow = 50 };

        var outcome = Fight(Fighter(hp: 150), Fighter(), [Initiative, Support("shell", 1, shell)]);

        var hit = IndexOf(outcome, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster });
        var (before, after) = (After(outcome, hit - 1).Player, After(outcome, hit).Player);
        Assert.Equal((150, 0, null), (before.HealthPoints, before.Ratings.PhysicalArmor, StatusOf(before, "shell")));
        Assert.Equal((50, 100), (after.HealthPoints, after.Ratings.PhysicalArmor));
        Assert.Equal([shell], StatusOf(after, "shell")!.Effects);
    }

    // 開不開快照，事件、結果與用掉的亂數都一樣
    [Fact]
    public void Recording_changes_neither_the_events_nor_the_result_nor_the_rolls()
    {
        EquippedSkill[] skills =
        [
            AlwaysOn("aura", 4, Change(SkillTarget.Opponent, SkillStat.PhysicalArmor, -5, rounds: 0), new StunEffect(50, 0) { OpeningRounds = 1 },
                new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0), new DefenseElementEffect(new RandomElement(ExcludeDisadvantaged: true), 0),
                new ArmorIgnoreEffect(3) { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 5) }),
            Support("draw", 1, cooldown: 2, new NextHitEffect(30, AlwaysCritical: true), new RestoreOverTimeEffect(SkillResource.HitPoints, null, 3) { PercentOfMaximum = 2 }),
            AlwaysOn("resolve", 5, Change(SkillTarget.Caster, SkillStat.PhysicalDamage, 40, rounds: 0) with { WhileHitPointsBelow = 60 }),
            Attack("venom", 2, hits: 3, cooldown: 2, effects: [Change(SkillTarget.Opponent, SkillStat.PhysicalDamage, -10, rounds: 2)],
                onHit: [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3) { Layers = new DamageOverTimeLayers(1, 5) }]),
        ];
        EquippedSkill[] monsterSkills = [Support("shout", 1, cooldown: 3, new StunEffect(40, 1), new SilenceEffect(40, 2), new ReflectEffect(20, 2))];
        var pet = new BattlePet("pet", Fighter(physical: 30, hp: 200), [Support("howl", 1, cooldown: 3, Change(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 10, rounds: 2))], EntryPercent: 40);

        foreach (var seed in Enumerable.Range(1, 60))
        {
            var (plain, plainNext) = Run(seed, recordsSnapshots: false);
            var (recorded, recordedNext) = Run(seed, recordsSnapshots: true);

            Assert.Equal(plain.Events.Select(Json), recorded.Events.Select(Json));
            Assert.Equal(Json(plain with { Events = [] }), Json(recorded with { Events = [], Snapshots = null }));
            Assert.Equal(plainNext, recordedNext);
            Assert.Equal(recorded.Events.Count, recorded.Snapshots!.AfterEvents.Count);
        }

        (BattleOutcome Outcome, double Next) Run(int seed, bool recordsSnapshots)
        {
            var random = new SeededRandom(seed);
            var outcome = WogBattle.Run(Fighter(hp: 1_500), Fighter(physical: 80, hp: 2_500, physicalArmor: 20), skills,
                new SupplyState("tonic", "補給", HealthPoints: 100, ManaPoints: 10, Quantity: 3), random, pet, escapeHealthPointsPercent: 10, monsterSkills: monsterSkills, recordsSnapshots: recordsSnapshots);
            return (outcome, random.NextDouble());
        }

        static string Json(object value) => JsonSerializer.Serialize(value, value.GetType());
    }
}
