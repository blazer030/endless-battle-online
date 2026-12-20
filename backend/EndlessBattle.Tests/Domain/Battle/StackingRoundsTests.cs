using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Stacking a stat change on attack hits」的持續回合與落空歸零（stacking.rounds、stacking.resetOnMiss）。
// 雙方的技能在回合開頭、出手之前試，所以怪物照 HP 發動的技能看的是上一回合打完的 HP。
// 數值讓骰子不影響結果：主角暴擊值 0、抵抗 0（暈眩與封鎖一定中），必定先手；怪物迴避 0（主角的物理一定中，命中率 −100 的一筆一定落空）、
// 命中值 0（怪物的物理都落空）。亂數一律 0.5
public class StackingRoundsTests
{
    private const double Fallback = 0.5;

    private static readonly BattleRatings PlayerRatings = new(Hit: 100, Evasion: 100, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static readonly BattleRatings MonsterRatings = new(Hit: 0, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Player(int? magic = null) =>
        new(100_000, 100_000, 100, 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: magic is { } value ? Damage.Fixed(value) : null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20) { EntryRatings = PlayerRatings };

    private static CombatantState Monster(int hp = 1_000_000) =>
        new(hp, hp, 0, 0, Damage.Fixed(0), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
            { EntryRatings = MonsterRatings };

    // 每層自己物理傷害 +5%、最多 10 層
    private static EquippedSkill Momentum(int? rounds = null, bool resetOnMiss = false) =>
        new(new SkillDefinition("momentum", "氣貫", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 5, Amount: null, Scaling: null, Rounds: 0)
                { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 10) { Rounds = rounds, ResetOnMiss = resetOnMiss } }])]), 1, 9);

    // 必定先手：主角每回合先出手，怪物的技能都在主角出手之後
    private static readonly EquippedSkill Initiative =
        new(new SkillDefinition("initiative", "先手", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new ActsFirstEffect()])]), 1, 8);

    private static SkillStrike Physical(int hits) => new(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null);

    private static readonly StrikeModifier Blind = new(StrikeModifierKind.HitRate, Percent: null, Amount: -100, Chance: null);

    // 一定落空的一下（命中率 −100，壓到最低的 10%）
    private static SkillStrike Missing() => Physical(1) with { Modifiers = [Blind] };

    // 機率 100、冷卻 40 的攻擊技能：這一場只發動一次
    private static EquippedSkill Strikes(string id, int slot, IReadOnlyList<SkillStrike> strikes, int? delay = null) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = strikes, StrikeDelayRounds = delay }])
            { Role = SkillRole.Attack }, 1, slot);

    // 怪物的輔助技能：HP 低於 below% 時（null 是不看 HP）機率 100 發動，冷卻 40
    private static EquippedSkill MonsterSupport(string id, int? below, params SkillEffect[] effects)
    {
        SkillCondition[] conditions = below is { } percent
            ? [new SkillCondition(SkillConditionKind.HitPointsBelow, percent), new SkillCondition(SkillConditionKind.Chance, 100)]
            : [new SkillCondition(SkillConditionKind.Chance, 100)];
        return new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 40, conditions, [], effects)]) { Role = SkillRole.Support }, 1, 1);
    }

    private static BattleOutcome Run(EquippedSkill[] skills, CombatantState? monster = null, EquippedSkill[]? monsterSkills = null, CombatantState? player = null, BattlePet? pet = null) =>
        WogBattle.Run(player ?? Player(), monster ?? Monster(), [Initiative, .. skills], null, new ScriptedRandom(Fallback), pet, monsterSkills: monsterSkills ?? []);

    // 主角每一下攻擊的物理傷害（落空是 0），照回合分組；被暈眩的回合沒有
    private static Dictionary<int, List<int>> PlayerHitsByRound(BattleOutcome outcome)
    {
        var round = 0;
        var hits = new Dictionary<int, List<int>>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is AttackEvent { Attacker: CombatSide.Player, Stunned: false } attack)
            {
                var physical = attack.Parts.Where(part => part.Kind == AttackKind.Physical).Sum(part => part.Damage);
                hits.TryAdd(round, []);
                hits[round].Add(physical);
            }
        }

        return hits;
    }

    // 第 1 回合兩下（2 層）、第 2 回合普通攻擊（3 層，最後一次命中在第 2 回合）；怪物 1000 HP，第 2 回合打完 HP 低於 75%，
    // 第 3 回合開頭發動暈眩 stun 回合 → 主角在第 3～(stun + 2) 回合不能行動
    private static EquippedSkill Stunning(int stun) => MonsterSupport("stun", 75, new StunEffect(100, Rounds: stun));

    // 規格「A delayed hit lands before the layers run out」：第 2 回合發動延遲 5 回合的一下（普通攻擊照打）、暈眩第 3～6 回合 →
    // 第 7 回合開頭落下的那一下照 3 層算；命中時第 7 回合行動的一下是 4 層，沒中（沒有 resetOnMiss）時層數照第 2 回合算、在第 7 回合的倒數歸零
    [Theory]
    [InlineData(true, 115, 120)]
    [InlineData(false, 0, 100)]
    public void A_delayed_hit_lands_before_the_layers_run_out(bool lands, int delayedDamage, int actionDamage)
    {
        var late = Strikes("meteor", 2, [lands ? Physical(1) : Missing()], delay: 5);

        var outcome = Run([Strikes("pair", 1, [Physical(2)]), late, Momentum(rounds: 5)], Monster(hp: 1000), [Stunning(4)]);

        var hits = PlayerHitsByRound(outcome);
        Assert.Equal([100, 105], hits[1]);
        Assert.Equal([110], hits[2]);
        Assert.DoesNotContain(3, hits.Keys);
        Assert.DoesNotContain(6, hits.Keys);
        Assert.Equal([delayedDamage, actionDamage], hits[7]);
    }

    // 落下的那一回合重新起算：第 7 回合落下命中（4 層），之後到第 10／11 回合都被暈眩 → 第 11 回合的那一下還是 4 層、第 12 回合的歸零
    [Theory]
    [InlineData(8, 11, 120)]
    [InlineData(9, 12, 100)]
    public void A_landing_starts_the_rounds_again_from_the_landing(int stun, int nextRound, int damage)
    {
        var outcome = Run([Strikes("pair", 1, [Physical(2)]), Strikes("meteor", 2, [Physical(1)], delay: 5), Momentum(rounds: 5)], Monster(hp: 1000), [Stunning(stun)]);

        var hits = PlayerHitsByRound(outcome);
        Assert.Equal([115], hits[7]);
        Assert.DoesNotContain(nextRound - 1, hits.Keys);
        Assert.Equal(damage, hits[nextRound][0]);
    }

    // 規格「The layers run out after the rounds」：3 層、最後一次命中在第 2 回合，暈眩到第 5／6 回合 → 第 6／7 回合的那一下是 3／0 層
    [Theory]
    [InlineData(3, 6, 115)]
    [InlineData(4, 7, 100)]
    public void Stacking_Rounds_DropLayersAfterTheLastLandedHit(int stun, int nextRound, int damage)
    {
        var outcome = Run([Strikes("pair", 1, [Physical(2)]), Momentum(rounds: 5)], Monster(hp: 1000), [Stunning(stun)]);

        var hits = PlayerHitsByRound(outcome);
        Assert.Equal([110], hits[2]);
        Assert.DoesNotContain(nextRound - 1, hits.Keys);
        Assert.Equal(damage, hits[nextRound][0]);
    }

    // rounds 再大也不會因為加法溢位提早清掉：int.MaxValue 回合時，第 1 回合兩下（2 層）→ 第 2 回合那一下 110（之後 3 層）→ 暈眩過後第 7 回合 115
    [Fact]
    public void Layers_with_the_largest_rounds_do_not_run_out()
    {
        var outcome = Run([Strikes("pair", 1, [Physical(2)]), Momentum(rounds: int.MaxValue)], Monster(hp: 1000), [Stunning(4)]);

        var hits = PlayerHitsByRound(outcome);
        Assert.Equal([110], hits[2]);
        Assert.Equal(115, hits[7][0]);
    }

    // 規格「A hit that lands keeps the layers alive」：每回合命中，滿 10 層後一直是 10 層（滿層時命中也重新起算）
    [Fact]
    public void A_hit_that_lands_keeps_the_layers_alive()
    {
        var outcome = Run([Momentum(rounds: 5)]);

        var hits = PlayerHitsByRound(outcome);
        Assert.Equal(WogBattle.MaxRounds, hits.Count);
        Assert.All(hits.Where(pair => pair.Key > 10), pair => Assert.Equal(150, pair.Value[0]));
    }

    // 第 1 回合六下命中（6 層），第 2 回合兩下的出手第一下落空、第二下命中；第 3 回合普通攻擊
    private static Dictionary<int, List<int>> SixThenAMissAndAHit(bool resetOnMiss) =>
        PlayerHitsByRound(Run([Strikes("six", 1, [Physical(6)]), Strikes("pair", 2, [Missing(), Physical(1)]), Momentum(resetOnMiss: resetOnMiss)]));

    // 規格「A miss drops the layers」：第二下照 0 層算、出手後 1 層
    [Fact]
    public void Stacking_ResetOnMiss_DropsLayersAtOnce()
    {
        var hits = SixThenAMissAndAHit(resetOnMiss: true);

        Assert.Equal([0, 100], hits[2]);
        Assert.Equal([105], hits[3]);
    }

    // 規格「Without the reset a miss changes nothing」：落空後還是 6 層
    [Fact]
    public void Without_the_reset_a_miss_changes_nothing()
    {
        var hits = SixThenAMissAndAHit(resetOnMiss: false);

        Assert.Equal([0, 130], hits[2]);
        Assert.Equal([135], hits[3]);
    }

    // 規格「What is a miss and what is not」：被暈眩、沒有出手 → 還是 6 層。怪物 1400 HP，第 1 回合六下後低於 60%，第 2 回合開頭發動暈眩一回合
    [Fact]
    public void A_stun_is_not_a_miss()
    {
        var hits = PlayerHitsByRound(Run([Strikes("six", 1, [Physical(6)]), Momentum(resetOnMiss: true)], Monster(hp: 1400),
            [MonsterSupport("stun", 60, new StunEffect(100, Rounds: 1))]));

        Assert.DoesNotContain(2, hits.Keys);
        Assert.Equal([130], hits[3]);
    }

    // 兩面的一下物理那一份落空、魔法那一份命中 → 7 層
    [Fact]
    public void A_two_sided_hit_with_one_part_landing_is_not_a_miss()
    {
        var bothSides = new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 100, MagicPercent = 100, Modifiers = [Blind] };

        var outcome = Run([Strikes("six", 1, [Physical(6)]), Strikes("both", 2, [bothSides]), Momentum(resetOnMiss: true)], player: Player(magic: 100));

        var twoSided = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).ElementAt(6);
        Assert.Contains(twoSided.Parts, part => part is { Kind: AttackKind.Physical, Hit: false });
        Assert.Contains(twoSided.Parts, part => part is { Kind: AttackKind.Magic, Hit: true });
        Assert.Equal([135], PlayerHitsByRound(outcome)[3]);
    }

    // 規格例表「the first hit of an action misses and the strike entry after it ... is skipped」：6 層，第一下落空歸零、後面那筆被略過 → 0 層
    [Fact]
    public void A_miss_and_a_skipped_strike_entry_leave_no_layers()
    {
        var waiting = Physical(1) with { When = StrikeWhen.AllPreviousStrikesHit };

        var hits = PlayerHitsByRound(Run([Strikes("six", 1, [Physical(6)]), Strikes("pair", 2, [Missing(), waiting]), Momentum(resetOnMiss: true)]));

        Assert.Equal([0], hits[2]);
        Assert.Equal([100], hits[3]);
    }

    // 被 when 略過的一筆不加也不減：第一筆落空（歸零）、第二筆命中（1 層）、第三筆 AllPreviousStrikesHit 被略過 → 還是 1 層
    [Fact]
    public void A_strike_entry_skipped_by_its_when_is_not_a_miss()
    {
        var waiting = Physical(1) with { When = StrikeWhen.AllPreviousStrikesHit };

        var hits = PlayerHitsByRound(Run([Strikes("six", 1, [Physical(6)]), Strikes("three", 2, [Missing(), Physical(1), waiting]), Momentum(resetOnMiss: true)]));

        Assert.Equal([0, 100], hits[2]);
        Assert.Equal([105], hits[3]);
    }

    // 寵物落空不是主人的落空：寵物命中值 1 對怪物迴避 100（命中率最低的 10%）一定落空，主人第 2 回合還是 6 層。
    // 怪物迴避 100 時主人的命中率是 70%，亂數 0.5 照樣命中
    [Fact]
    public void A_pets_miss_is_not_its_owners_miss()
    {
        var pet = new BattlePet("小白", new CombatantState(228, 228, 0, 0, Damage.Fixed(15), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 15, Intelligence: 10)
            { EntryRatings = PlayerRatings with { Hit = 1 } }, [], EntryPercent: 100);
        var monster = Monster() with { EntryRatings = MonsterRatings with { Evasion = 100 } };

        var outcome = Run([Strikes("six", 1, [Physical(6)]), Momentum(resetOnMiss: true)], monster, pet: pet);

        Assert.Contains(outcome.Events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet } attack && attack.Parts.All(part => !part.Hit));
        Assert.Equal([130], PlayerHitsByRound(outcome)[2]);
    }

    // 追加出手的一下落空也是落空：第 2 回合普通攻擊命中（7 層）、迴響那一下落空 → 0 層，第 3 回合普通攻擊照 0 層算
    [Fact]
    public void A_follow_up_miss_drops_the_layers()
    {
        var echo = new EquippedSkill(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 100, 1, DamageType: null, JudgedAs: null) { Modifiers = [Blind] }] }])
            { Role = SkillRole.Support }, 1, 3);

        var hits = PlayerHitsByRound(Run([Strikes("six", 1, [Physical(6)]), echo, Momentum(resetOnMiss: true)]));

        Assert.Equal([130, 0], hits[2]);
        Assert.Equal(100, hits[3][0]);
    }

    // 延遲出手的一下落空也是落空：第 1 回合五下（5 層）、第 2 回合發動延遲 1 回合的一下並照打普通攻擊（6 層）→ 第 3 回合開頭落空 → 那一回合的普通攻擊照 0 層算
    [Fact]
    public void A_delayed_miss_drops_the_layers()
    {
        var hits = PlayerHitsByRound(Run([Strikes("five", 1, [Physical(5)]), Strikes("late", 2, [Missing()], delay: 1), Momentum(resetOnMiss: true)]));

        Assert.Equal([125], hits[2]);
        Assert.Equal([0, 100], hits[3]);
    }

    // 傷害被對手的 SP 吸收的一下是命中：第 2 回合的普通攻擊被吸收 99%（上限）照樣加層（7 層）→ 第 3 回合 135 的傷害扣 SP 133
    [Fact]
    public void A_hit_taken_from_skill_points_is_not_a_miss()
    {
        var monster = Monster() with { ManaPoints = 100_000, MaxManaPoints = 100_000 };

        var outcome = Run([Strikes("six", 1, [Physical(6)]), Momentum(resetOnMiss: true)], monster, [MonsterSupport("shield", null, new DamageToSkillPointsEffect(99, Rounds: 40))]);

        Assert.Equal(133, outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).ElementAt(7).TargetManaPointsLoss);
    }

    // 規格「Silence does not touch the layers」：第 1 回合三下（3 層），HP 低於 75% 的怪物第 2 回合開頭封鎖主角 5 回合；第 2 回合命中 → 4 層（115）；
    // 第 2 回合打完 HP 低於 65%，怪物第 3 回合開頭把自己的迴避值加 1000 一回合 → 第 3 回合落空、歸零 → 第 4 回合照 0 層算
    [Fact]
    public void Silence_does_not_touch_the_layers()
    {
        var silence = MonsterSupport("silence", 75, new SilenceEffect(100, Rounds: 5));
        var dodge = MonsterSupport("dodge", 65, new StatChangeEffect(SkillTarget.Caster, SkillStat.EvasionRating, Percent: null, Amount: 1000, Scaling: null, Rounds: 1));

        var outcome = Run([Strikes("three", 1, [Physical(3)]), Momentum(resetOnMiss: true)], Monster(hp: 1000), [silence, dodge]);

        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { SkillId: "silence" });
        var hits = PlayerHitsByRound(outcome);
        Assert.Equal([115], hits[2]);
        Assert.Equal([0], hits[3]);
        Assert.Equal([100], hits[4]);
    }

    // 規格「An armor ignore can use the same settings」：無視 2%、最多 5 層、落空歸零，3 層時落空 → 下一下無視 0%（對手護甲 100）
    [Fact]
    public void An_armor_ignore_can_reset_on_a_miss()
    {
        var piercing = new EquippedSkill(new SkillDefinition("armor-piercing", "斬鐵", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ArmorIgnoreEffect(2) { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 5) { ResetOnMiss = true } }])]), 1, 4);
        var monster = Monster() with { PhysicalArmor = 100 };

        var hits = PlayerHitsByRound(Run([Strikes("three", 1, [Physical(3)]), Strikes("pair", 2, [Missing(), Physical(1)]), piercing], monster));

        Assert.Equal(CombatFormulas.Mitigate(100, 96, 0), hits[1][2]);
        Assert.Equal([0, CombatFormulas.Mitigate(100, 100, 0)], hits[2]);
    }

    // 無視護甲 percent%、最多 maximum 層、落空不歸零
    private static EquippedSkill Piercing(int percent, int maximum) =>
        new(new SkillDefinition("armor-piercing", "斬鐵", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ArmorIgnoreEffect(percent) { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, maximum) }])]), 1, 4);

    // 每個效果各自記層數：第 1 回合三下（兩個都 3 層）；第 2 回合第一下落空 → 落空歸零的氣貫 0 層、不歸零的無視護甲還是 3 層，
    // 第二下傷害 100、護甲 100 無視 6%
    [Fact]
    public void A_miss_drops_only_the_layers_that_reset()
    {
        var monster = Monster() with { PhysicalArmor = 100 };

        var hits = PlayerHitsByRound(Run([Strikes("three", 1, [Physical(3)]), Strikes("pair", 2, [Missing(), Physical(1)]), Momentum(resetOnMiss: true), Piercing(2, 5)], monster));

        Assert.Equal([0, CombatFormulas.Mitigate(100, 94, 0)], hits[2]);
    }

    // 最多層數各算各的：第 1 回合六下 → 氣貫 6 層（130）、無視護甲停在 2 層（無視 4%）
    [Fact]
    public void Each_effect_stops_at_its_own_maximum()
    {
        var monster = Monster() with { PhysicalArmor = 100 };

        var hits = PlayerHitsByRound(Run([Strikes("six", 1, [Physical(6)]), Momentum(), Piercing(2, 2)], monster));

        Assert.Equal([CombatFormulas.Mitigate(130, 96, 0)], hits[2]);
    }
}
