using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// ScriptedRandom 的第一個參數是用完之後的預設值。擲骰換算：rand(1,100) = ⌊v×100⌋ + 1；機率判定是 v×100 < 機率。
// 一份物理擲命中 → 擲暴擊 → 擲傷害（暴擊不擲）；一份魔法擲暴擊 → 擲傷害 → 擲魔法抵抗。先攻每回合擲一次 rand(1,100)。
// 預設護甲 0：傷害不減。玩家敏捷 20 對怪物 10：命中 70＋30×(20÷10−1) = 100 → 必中；暴擊率 5＋20/30×30 = 25
public class WogBattleTests
{
    // 智力預設 10 等於對手預設的精神：魔法暴擊率 20%（智力遠高於精神時會每下都暴擊）
    private static CombatantState Player(int hp = 100, int at = 100, int mat = 0, int df = 0, int mdf = 0, int agi = 20, int au = 10, int element = 0, int smart = 10) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), Damage.Part(mat), df, mdf, agi, au, element, Strength: at, Intelligence: smart);

    // 力量預設 20 等於玩家預設的敏捷、智力預設 10 等於玩家預設的精神：玩家的物理暴擊率與怪物的魔法暴擊率都是 20%
    // （抵抗 0 時會每下都暴擊）
    private static CombatantState Monster(int hp = 100, int at = 0, int mat = 0, int df = 0, int mdf = 0, int agi = 10, int au = 10, int element = 0, int str = 20, int smart = 10) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), Damage.Part(mat), df, mdf, agi, au, element, Strength: str, Intelligence: smart);

    // 雙方每下 1 點的局面：攻擊 1、護甲 50，暴擊 2 被減成 0 → 命中至少 1
    private static CombatantState SparringPlayer(int hp) => Player(hp: hp, at: 1, df: 50, agi: 10);

    private static CombatantState SparringMonster(int hp) => Monster(hp: hp, at: 1, df: 50, agi: 10);

    // 擲骰：先攻率 20²÷(20²＋10²) = 80，0.695 → 69.5 < 80 玩家先；命中必中（擲 0.0）；暴擊 0.99 → 99 不成立；傷害 rand(100,100) 吃掉 0.5 → 100 ≥ 怪物 100 血，第 1 回合擊倒
    [Fact]
    public void Battle_PlayerStrikesFirst_WhenRollBelowEighty()
    {
        var outcome = WogBattle.Run(Player(), Monster(), new ScriptedRandom(0.99, 0.695, 0.0, 0.99, 0.5));

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                TestAttacks.One(1.0, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                new DefeatEvent(1.0, CombatSide.Monster),
            },
            outcome.Events);
        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.Equal(1, outcome.Rounds);
        Assert.Equal(100, outcome.DamageDealtToMonster);
        Assert.Equal(0, outcome.Monster.HealthPoints);
        Assert.Equal(100, outcome.Player.HealthPoints);
    }

    // 擲骰：先攻 0.805 → 80.5 ≥ 80 怪物先；怪物命中率 70−20×(20÷10−1) = 50，擲 0.99 → 未命中；
    // 玩家命中 0.0、暴擊 0.99 不中、傷害吃掉 0.5 → 100，第 1 回合後攻擊倒
    [Fact]
    public void Battle_MonsterStrikesFirst_WhenRollAboveEighty()
    {
        var outcome = WogBattle.Run(Player(), Monster(), new ScriptedRandom(0.99, 0.805, 0.99, 0.0, 0.99, 0.5));

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                TestAttacks.One(1.0, CombatSide.Monster, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 100),
                TestAttacks.One(1.5, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                new DefeatEvent(1.5, CombatSide.Monster),
            },
            outcome.Events);
    }

    // 地 1 打水 2 本該 ×1.2，但未命中時不計屬性。
    // 怪物敏捷 100：玩家命中率 70−20×(100÷20−1) = −10，限制在 10；擲骰：先攻 0.0 玩家先；命中 0.99 → 未命中，傷害 0
    [Fact]
    public void Battle_PhysicalMiss_DealsZero()
    {
        var outcome = WogBattle.Run(Player(element: 1), Monster(agi: 100, element: 2), new ScriptedRandom(0.99, 0.0, 0.99));

        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Player, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 100),
            outcome.Events.OfType<AttackEvent>().First());
    }

    // 只有魔法那一份的玩家敏捷 1 對 1000：魔法不擲命中。
    // 擲骰：先攻 0.0 玩家先；暴擊 0.99 → 精神相同機率 20 不中（若誤擲命中，這顆 99 會變成未命中）；
    // 傷害吃掉 0.5 → 100；魔法抵抗 10/20×40 = 20，擲 0.99 不觸發 → 擊倒 100 血的怪物
    [Fact]
    public void Battle_MagicAlwaysHits()
    {
        var outcome = WogBattle.Run(Player(at: 0, mat: 100, agi: 1), Monster(agi: 1000), new ScriptedRandom(0.99, 0.0, 0.99, 0.5));

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                TestAttacks.One(1.0, CombatSide.Player, AttackKind.Magic, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                new DefeatEvent(1.0, CombatSide.Monster),
            },
            outcome.Events);
    }

    // 玩家物理暴擊（敏捷）20 對怪物物理暴擊抵抗（力量）10：倍數 2，暴擊率 20＋40×(2−1) = 60。擲骰：先攻 0.0 玩家先；命中 0.0；暴擊依參數；傷害擲骰 0.0。
    // 0.599 → 59.9 < 60 暴擊：100×150% = 150，剩 850；0.6 → 60 不成立：100，剩 900
    [Theory]
    [InlineData(0.599, true, 150)]
    [InlineData(0.6, false, 100)]
    public void Battle_CriticalUsesTheRatingRatio(double criticalRoll, bool expectedCritical, int expectedDamage)
    {
        var outcome = WogBattle.Run(Player(agi: 20), Monster(hp: 1000, str: 10), new ScriptedRandom(0.99, 0.0, 0.0, criticalRoll, 0.0));

        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Player, AttackKind.Physical, hit: true, critical: expectedCritical, damage: expectedDamage, elementMultiplier: 1.0, targetHealthPointsAfter: 1000 - expectedDamage),
            outcome.Events.OfType<AttackEvent>().First());
    }

    // 怪物敏捷 90 對玩家力量 45，用與玩家相同的公式：倍數 2，暴擊率 60、物理暴擊 150%。
    // 擲骰：先攻 0.99 怪物先；命中 0.0；暴擊 0.599 → 59.9 < 60 → 150，玩家 HP 不低於 0
    [Fact]
    public void Battle_MonsterCritUsesSameFormula()
    {
        var outcome = WogBattle.Run(Player(agi: 10) with { Strength = 45 }, Monster(at: 100, agi: 90), new ScriptedRandom(0.99, 0.99, 0.0, 0.599));

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                TestAttacks.One(1.0, CombatSide.Monster, AttackKind.Physical, hit: true, critical: true, damage: 150, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                new DefeatEvent(1.0, CombatSide.Player),
            },
            outcome.Events);
        Assert.Equal(CombatSide.Monster, outcome.Winner);
        Assert.Equal(0, outcome.Player.HealthPoints);
        Assert.Equal(0, outcome.DamageDealtToMonster);
    }

    // 雙方每下 1 點（SparringPlayer／SparringMonster），全部擲骰 0.0：每回合玩家先攻（擲 0.0）、必中、暴擊 2 被護甲減到 1。
    // 40 回合各扣 40，雙方 1000 血都還在 → 第 40 回合結束（1 + 80 個動作 × 0.5 = 41 秒）逾時，累計傷害 40。
    // 部分經驗由 Task 5 依 DamageDealt 計算，這裡只驗事件與傷害
    [Fact]
    public void Battle_EndsAfterFortyRounds_WithPartialExp()
    {
        var outcome = WogBattle.Run(SparringPlayer(1000), SparringMonster(1000), new ScriptedRandom(0.0));

        Assert.Equal(new TimeoutEvent(41, Rounds: 40, DamageDealt: 40), outcome.Events[^1]);
        Assert.Empty(outcome.Events.OfType<DefeatEvent>());
        Assert.Equal(40, outcome.Events.OfType<RoundEvent>().Count());
        Assert.Null(outcome.Winner);
        Assert.Equal(40, outcome.Rounds);
        Assert.Equal(40, outcome.DamageDealtToMonster);
        Assert.Equal(960, outcome.Monster.HealthPoints);
        Assert.Equal(960, outcome.Player.HealthPoints);
    }

    // 同上的 1 點對 1 點局面（全部擲骰 0.0：玩家先攻、必中、暴擊），怪物只有 2 血。
    // 第 1 回合從 1 秒開始，每個動作 0.5 秒、跨回合接著排；擊倒的同一刻接 DefeatEvent 並結束
    [Fact]
    public void Battle_EventsAreOrderedByRound()
    {
        var outcome = WogBattle.Run(SparringPlayer(1000), SparringMonster(2), new ScriptedRandom(0.0));

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                TestAttacks.One(1.0, CombatSide.Player, AttackKind.Physical, hit: true, critical: true, damage: 1, elementMultiplier: 1.0, targetHealthPointsAfter: 1),
                TestAttacks.One(1.5, CombatSide.Monster, AttackKind.Physical, hit: true, critical: true, damage: 1, elementMultiplier: 1.0, targetHealthPointsAfter: 999),
                new RoundEvent(2.0, 2),
                TestAttacks.One(2.0, CombatSide.Player, AttackKind.Physical, hit: true, critical: true, damage: 1, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                new DefeatEvent(2.0, CombatSide.Monster),
            },
            outcome.Events);
        Assert.Equal(2, outcome.Rounds);
    }

    // 逃跑局面：雙方每下 1 點（同上），玩家 HP 20／100、門檻 30%。第 1 回合不逃；
    // 第 1 回合擲 5 次（先攻 1、雙方各命中／暴擊 2，暴擊不擲傷害），第 2 回合開頭 HP 19 < 30% → 第 6 次擲逃跑（敏捷相同：10＋50%×80 = 50）
    private static CombatantState Fleeing() => SparringPlayer(100) with { HealthPoints = 20 };

    private static ScriptedRandom EscapeRoll(double roll) => new(0.0, [.. Enumerable.Repeat(0.0, 5), roll]);

    private static BattleOutcome RunFleeing(IRandomSource random, int escapeHealthPointsPercent) =>
        WogBattle.Run(Fleeing(), SparringMonster(1000), [], supply: null, random, pet: null, escapeHealthPointsPercent);

    // 0.095 → 9.5 < 50 成功：這場在第 2 回合開頭結束，之後沒有任何出手
    [Fact]
    public void Battle_EscapesWhenBelowThresholdAndRollSucceeds()
    {
        var random = EscapeRoll(0.095);

        var outcome = RunFleeing(random, escapeHealthPointsPercent: 30);

        var escapeIndex = outcome.Events.ToList().IndexOf(new EscapeEvent(2.0));
        Assert.Equal(outcome.Events.Count - 1, escapeIndex);
        Assert.Equal(new RoundEvent(2.0, 2), outcome.Events[escapeIndex - 1]);
        Assert.True(outcome.Escaped);
        Assert.Null(outcome.Winner);
        Assert.Equal(2, outcome.Rounds);
        Assert.Equal(19, outcome.Player.HealthPoints);
        Assert.Equal(6, random.Consumed);
    }

    // 0.505 → 50.5 ≥ 50 失敗：第 2 回合照常出手；第 3 回合開頭 HP 18 再擲（0.0）成功
    [Fact]
    public void Battle_EscapeRollFailsAtOrAboveChance()
    {
        var outcome = RunFleeing(EscapeRoll(0.505), escapeHealthPointsPercent: 30);

        var events = outcome.Events.ToList();
        var roundTwo = events.IndexOf(new RoundEvent(2.0, 2));
        var roundThree = events.IndexOf(new RoundEvent(3.0, 3));
        Assert.Equal(2, events.Skip(roundTwo).Take(roundThree - roundTwo).OfType<AttackEvent>().Count());
        Assert.Equal(new EscapeEvent(3.0), events.OfType<EscapeEvent>().Single());
        Assert.True(outcome.Escaped);
        Assert.Equal(3, outcome.Rounds);
    }

    // 第 1 回合發動逃跑率 +5（發動骰 0.0 → 1 ≤ 100），之後同上的 5 次；第 2 回合開頭擲 0.525 → 52.5：
    // 持續 2 回合時加成還在（52.5 < 55）第 2 回合就逃；持續 1 回合時第 2 回合開頭已失效（52.5 ≥ 50），第 3 回合才逃。
    // 時間：第 1 回合技能、雙方出手三個動作 → 第 2 回合 2.5；持續 1 回合時第 2 回合重新發動，再三個動作 → 第 3 回合 4.0
    [Theory]
    [InlineData(2, 2.5)]
    [InlineData(1, 4.0)]
    public void Battle_EscapeBonusEndsWithItsRounds(int rounds, double escapeAt)
    {
        var smokeScreen = new SkillDefinition("smoke-screen", "煙遁", SkillType.Active, SkillTiming.BeforeAttack, "說明",
        [
            new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.EscapeRate, null, 5, null, rounds)]),
        ]);
        var random = new ScriptedRandom(0.0, [.. Enumerable.Repeat(0.0, 6), 0.525]);

        var outcome = WogBattle.Run(
            Fleeing(), SparringMonster(1000), [new EquippedSkill(smokeScreen, 1, 1)], supply: null, random, pet: null, escapeHealthPointsPercent: 30);

        Assert.Equal(new EscapeEvent(escapeAt), outcome.Events.OfType<EscapeEvent>().Single());
    }

    // 門檻 0 不逃也不擲骰：同上的局面每回合固定擲 5 次，玩家 20 血每回合扣 1，第 20 回合倒下。
    // 20 回合 × 5 = 100 次；事件 20 × (回合 + 雙方出手) + 倒下 = 61
    [Fact]
    public void Battle_NoEscapeRollWhenThresholdZero()
    {
        var random = new ScriptedRandom(0.0);

        var outcome = RunFleeing(random, escapeHealthPointsPercent: 0);

        Assert.Equal(20, outcome.Rounds);
        Assert.Equal(61, outcome.Events.Count);
        Assert.Equal(100, random.Consumed);
        Assert.Equal(new DefeatEvent(20.5, CombatSide.Player), outcome.Events[^1]);
        Assert.Empty(outcome.Events.OfType<EscapeEvent>());
        Assert.False(outcome.Escaped);
    }

    // HP 100／100、門檻 30：每回合只扣 1，40 回合都在門檻之上 → 不擲逃跑骰，40 × 5 = 200 次後超限
    [Fact]
    public void Battle_NoEscapeWhileHpAboveThreshold()
    {
        var random = new ScriptedRandom(0.0);

        var outcome = WogBattle.Run(
            Fleeing() with { HealthPoints = 100 }, SparringMonster(1000), [], supply: null, random, pet: null, escapeHealthPointsPercent: 30);

        Assert.Empty(outcome.Events.OfType<EscapeEvent>());
        Assert.False(outcome.Escaped);
        Assert.Equal(40, outcome.Rounds);
        Assert.Equal(60, outcome.Player.HealthPoints);
        Assert.Equal(200, random.Consumed);
    }

    // 物理與魔法都有的玩家每次出手兩份都打，合成一個攻擊事件。
    // 擲骰：先攻 0.0 玩家先；物理命中 0.0、暴擊 0.99 不中、傷害吃掉 0.5 → 50；魔法暴擊 0.99 不中、傷害 0.5 → 100、抵抗 0.99 不觸發
    [Fact]
    public void Battle_MixedPlayerStrikesBothPartsEveryTime()
    {
        var outcome = WogBattle.Run(Player(at: 50, mat: 100), Monster(hp: 1000), new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.5, 0.99, 0.5));

        var playerAttacks = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).ToList();
        Assert.Equal(
            new AttackEvent(1.0, CombatSide.Player,
                [
                    new StrikePart(AttackKind.Physical, Hit: true, Critical: false, Resisted: false, Damage: 50),
                    new StrikePart(AttackKind.Magic, Hit: true, Critical: false, Resisted: false, Damage: 100),
                ],
                Damage: 150, ElementMultiplier: 1.0, TargetHealthPointsAfter: 850) { Target = CombatSide.Monster },
            playerAttacks[0]);
        Assert.True(playerAttacks.Count > 1);
        Assert.All(playerAttacks, attack => Assert.Equal([AttackKind.Physical, AttackKind.Magic], attack.Parts.Select(part => part.Kind)));
    }

    // 怪物魔法 100 > 物理 0：每次出手前擲一次，< 80 魔法、否則物理。
    // 第 1 回合：先攻 0.99 → 100 > 70 怪物先；方式 0.85 → 85 物理；命中 0.99 → 99，50 不成立 → 未命中；
    //           玩家命中 0.0、暴擊 0.99 不中、傷害 0.5 → 100。
    // 第 2 回合：先攻 0.99 怪物先；方式 0.75 → 75 魔法；暴擊 0.99 不中；傷害 0.5 → 100、抵抗 0.99 不觸發，玩家 100 血倒下
    [Fact]
    public void Battle_MonsterWithHigherMagic_RollsKindEachStrike()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 1000, mat: 100), new ScriptedRandom(0.99, 0.99, 0.85, 0.99, 0.0, 0.99, 0.5, 0.99, 0.75, 0.99, 0.5));

        var monsterAttacks = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal(
            new[]
            {
                TestAttacks.One(1.0, CombatSide.Monster, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 100),
                TestAttacks.One(2.0, CombatSide.Monster, AttackKind.Magic, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
            },
            monsterAttacks);
        Assert.Equal(new DefeatEvent(2.0, CombatSide.Player), outcome.Events[^1]);
    }

    // 地 1 打水 2 → ×1.2。擲骰：先攻 0.0 玩家先；命中 0.0；暴擊 0.99 不中；傷害吃掉 0.5 → 100×1.2 = 120，怪物 1000 → 880
    [Fact]
    public void Battle_HitAppliesElementMultiplier()
    {
        var outcome = WogBattle.Run(Player(element: 1), Monster(hp: 1000, element: 2), new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.5));

        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 120, elementMultiplier: 1.2, targetHealthPointsAfter: 880),
            outcome.Events.OfType<AttackEvent>().First());
    }

    // 命中率是兩段直線；玩家的命中、迴避都是敏捷。怪物敏捷 30（> 玩家 → 先攻率 20²÷(20²＋30²) = 30.8，擲 0.0 玩家先）。
    // 敏捷 20：70−20×(30÷20−1) = 60 → 59.5（0.595）命中、60.5（0.605）未命中；敏捷 10：70−20×(30÷10−1) = 30 → 29.5 命中、30.5 未命中。
    // 暴擊 0.99 不中，命中時傷害 100，怪物 1000 → 900
    [Theory]
    [InlineData(20, 0.595, true)]
    [InlineData(20, 0.605, false)]
    [InlineData(10, 0.295, true)]
    [InlineData(10, 0.305, false)]
    public void Battle_PhysicalHit_ComparesHitWithEvasion(int playerAgility, double hitRoll, bool expectedHit)
    {
        var outcome = WogBattle.Run(Player(agi: playerAgility), Monster(hp: 1000, agi: 30), new ScriptedRandom(0.99, 0.0, hitRoll, 0.99, 0.5));

        var damage = expectedHit ? 100 : 0;
        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Player, AttackKind.Physical, hit: expectedHit, critical: false, damage: damage, elementMultiplier: 1.0, targetHealthPointsAfter: 1000 - damage),
            outcome.Events.OfType<AttackEvent>().First());
    }

    // agi 相等（10 對 10）→ 先攻率 50。先攻 0.505 → 50.5 ≥ 50 → 怪物先出手
    [Fact]
    public void Battle_MonsterStrikesFirst_WhenAgiEqualAndRollAtOrAboveHalf()
    {
        var outcome = WogBattle.Run(Player(agi: 10), Monster(agi: 10), new ScriptedRandom(0.99, 0.505));

        var first = outcome.Events.OfType<AttackEvent>().First();
        Assert.Equal(CombatSide.Monster, first.Attacker);
        Assert.Equal(1.0, first.AtSeconds);
    }

    // agi 相等，先攻 0.495 → 49.5 < 50 → 玩家先出手
    [Fact]
    public void Battle_PlayerStrikesFirst_WhenAgiEqualAndRollBelowHalf()
    {
        var outcome = WogBattle.Run(Player(agi: 10), Monster(agi: 10), new ScriptedRandom(0.99, 0.495));

        var first = outcome.Events.OfType<AttackEvent>().First();
        Assert.Equal(CombatSide.Player, first.Attacker);
        Assert.Equal(1.0, first.AtSeconds);
    }

    // 魔法暴擊比攻方智力與守方精神：雙方敏捷、精神都是 10（若誤用敏捷或攻方精神 → 機率 20），智力 20 對精神 10 → 倍數 2，20＋40×(2−1) = 60。
    // 擲骰：先攻 0.0 玩家先；暴擊 0.599 → 59.9 < 60 → 100×130% = 130；魔法抵抗 10/30×40 = 13.3，擲 0.99 不觸發，怪物 1000 → 870
    [Fact]
    public void Battle_MagicCriticalComparesIntelligenceWithSpirit()
    {
        var outcome = WogBattle.Run(Player(at: 0, mat: 100, agi: 10, au: 10, smart: 20), Monster(hp: 1000, agi: 10, au: 10), new ScriptedRandom(0.99, 0.0, 0.599));

        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Player, AttackKind.Magic, hit: true, critical: true, damage: 130, elementMultiplier: 1.0, targetHealthPointsAfter: 870),
            outcome.Events.OfType<AttackEvent>().First());
    }

    // 遭遇在 0 秒，第一回合與第一個動作在 1 秒：怪物先出現再開打。擲骰同 Battle_PlayerStrikesFirst_WhenRollBelowEighty
    [Fact]
    public void First_round_starts_one_second_after_the_encounter()
    {
        var outcome = WogBattle.Run(Player(), Monster(), new ScriptedRandom(0.99, 0.695, 0.0, 0.99, 0.5));

        Assert.Equal(new RoundEvent(1.0, 1), outcome.Events[0]);
        Assert.Equal(1.0, outcome.Events[1].AtSeconds);
    }

    // 每回合雙方各一下、沒有技能與寵物（局面同 Battle_EventsAreOrderedByRound）：先攻 1.0、後攻 1.5，第二回合接著在 2.0
    [Fact]
    public void Attacks_follow_each_other_half_a_second_apart_across_rounds()
    {
        var outcome = WogBattle.Run(SparringPlayer(1000), SparringMonster(2), new ScriptedRandom(0.0));

        Assert.Equal(
            [(typeof(RoundEvent), 1.0), (typeof(AttackEvent), 1.0), (typeof(AttackEvent), 1.5), (typeof(RoundEvent), 2.0), (typeof(AttackEvent), 2.0), (typeof(DefeatEvent), 2.0)],
            outcome.Events.Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
    }

    // 逃跑佔一個動作，接在喝補給之後。局面同 Battle_EscapesWhenBelowThresholdAndRollSucceeds，另帶只補 1 HP 的補給、門檻 30%（喝完仍低於逃跑門檻，喝藥不擲骰）：
    // 第 1 回合 補給 1.0、玩家 1.5、怪物 2.0；第 2 回合 2.5 開始，補給 2.5、逃跑 3.0
    [Fact]
    public void Escape_takes_half_a_second()
    {
        var supply = new SupplyState("tonic", "補給", HealthPoints: 1, ManaPoints: 0, Quantity: 5) { HealthPointsPercent = 30, ManaPointsPercent = -1 };

        var outcome = WogBattle.Run(Fleeing(), SparringMonster(1000), [], supply, EscapeRoll(0.095), pet: null, escapeHealthPointsPercent: 30);

        Assert.Equal(
            [(typeof(RoundEvent), 2.5), (typeof(PotionEvent), 2.5), (typeof(EscapeEvent), 3.0)],
            outcome.Events.TakeLast(3).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
    }

    // 第一下就打倒：攻擊與倒下都在 1.0，一場到最後一個動作結束是 1.5。擲骰同 Battle_PlayerStrikesFirst_WhenRollBelowEighty
    [Fact]
    public void Duration_ends_half_a_second_after_the_last_action()
    {
        var outcome = WogBattle.Run(Player(), Monster(), new ScriptedRandom(0.99, 0.695, 0.0, 0.99, 0.5));

        Assert.Equal(new DefeatEvent(1.0, CombatSide.Monster), outcome.Events[^1]);
        Assert.Equal(1.5, outcome.DurationSeconds);
    }

    // 40 回合、每回合雙方各一下（局面同 Battle_EndsAfterFortyRounds_WithPartialExp）：1 + 80 × 0.5 = 41
    [Fact]
    public void Timeout_is_at_the_end_of_the_last_action()
    {
        var outcome = WogBattle.Run(SparringPlayer(1000), SparringMonster(1000), new ScriptedRandom(0.0));

        Assert.Equal(new TimeoutEvent(41, Rounds: 40, DamageDealt: 40), outcome.Events[^1]);
        Assert.Equal(41, outcome.DurationSeconds);
    }

    // 固定種子、含技能（連打、嗜血）、怪物持續傷害、補給與寵物的一場：事件序列（時間清成 0）不變。
    // 基準是 combat-formula-revamp 換戰鬥公式時用當時的程式產生的；之後改戰鬥規則要重新產生並逐條看過差異。
    // battle-turn-flow：持續傷害改在下一回合的回合事件之後，6 次毒傷只換了位置，數值不變。
    // critical-curve-and-both-strikes：暴擊率與命中率改兩段直線（玩家暴擊 20 對 15 → 33.3%、命中 20 對 15 → 80%；
    // 怪物暴擊 15 對 20 → 16.7%、命中 15 對 20 → 63.3%）後重新產生：玩家 16 下全中、11 暴，怪物 7 下中 5、1 暴，玩家在第 9 回合獲勝。
    // 這個種子玩家暴擊偏多；同一場用種子 1～300 打的整體比例是玩家命中 80.6%、暴擊 34.8%，怪物命中 62.7%、暴擊 17.9%。
    // 戰鬥值直接給定（產生基準時的預設權重：敏捷與精神），預設權重之後再改也不影響這份基準。
    // pet-battle-revamp 6.4：舊的寵物（代擋、回合末一擊）換成第三個戰鬥員（登場率 35、出手同主角），亂數錯開後重新產生：寵物第 2 回合登場、之後每回合出手，玩家在第 10 回合獲勝。
    // 6.5：寵物有動的回合怪物改打寵物（代擋拿掉）：第 7 回合活力沒過待機、第 8 回合被打倒退場，玩家仍在第 10 回合獲勝。
    // 6.7：怪物的毒落在施放當回合的目標，寵物是目標的回合毒掛在寵物身上、回合開頭扣寵物
    // actions-finish-on-target：怪物倒在連擊的第一下，第二下照打，之後才記倒下
    // status-ailments-apply-once：毒在施放時多擲一次施加，之後的亂數全部錯開；擲中的每跳 12（力量 120 × 0.1）不再乘抵抗率，
    // 第 9 回合那次沒擲中、一跳都沒有；寵物第 5 回合被打倒，玩家在第 13 回合獲勝；
    // 命中後的嗜血記成觸發的
    [Fact]
    public void Same_seed_gives_the_same_events_apart_from_their_times()
    {
        var player = new CombatantState(700, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 50, MagicArmor: 50, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20)
        {
            EntryRatings = new BattleRatings(20, 20, 20, 10, 20, 10, 10, 10),
        };
        var monster = new CombatantState(1500, 1500, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(120), MagicDamage: null, PhysicalArmor: 50, MagicArmor: 50, Agility: 15, Spirit: 10, Element: 0, Strength: 120, Intelligence: 0)
        {
            EntryRatings = new BattleRatings(15, 15, 15, 10, 15, 10, 10, 10),
        };
        var skills = new[]
        {
            new EquippedSkill(TestSkills.Battle("combo", "連擊", SkillPreset.MultiHit), 1, 1),
            new EquippedSkill(TestSkills.Battle("bloodthirst", "嗜血", SkillPreset.Bloodthirst, SkillType.Passive, SkillTiming.AfterHit, rounds: 1), 1, 4),
        };
        var poison = new EquippedSkill(new SkillDefinition("poison", "施毒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 30)], [], [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.1)], Rounds: 3)])]), 1, 1);
        var supply = new SupplyState("tonic", "補給", HealthPoints: 200, ManaPoints: 20, Quantity: 3);
        var pet = new BattlePet("小雪",
            new CombatantState(300, 300, 0, MaxManaPoints: 0, PhysicalDamage: Damage.Fixed(30), MagicDamage: Damage.Fixed(20), PhysicalArmor: 20, MagicArmor: 20, Agility: 15, Spirit: 10, Element: 0, Strength: 30, Intelligence: 20)
            {
                EntryRatings = new BattleRatings(15, 15, 15, 10, 15, 10, 10, 10),
            },
            [], EntryPercent: 35);

        var outcome = WogBattle.Run(player, monster, skills, supply, new SeededRandom(42), monsterSkills: [poison], pet: pet);

        Assert.Equal((CombatSide.Player, 13), (outcome.Winner, outcome.Rounds));
        Assert.Equal(
        [
            "RoundEvent { AtSeconds = 0, Round = 1, SkillCooldowns = [] }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = combo, SkillName = 連擊, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 0, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 5, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = False, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = 1, CooldownRounds = 0 }",
            "SkillEvent { AtSeconds = 0, Caster = Monster, SkillId = poison, SkillName = 施毒, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 0, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = False, TriggerKind = , Opponent = Player, SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 66, DamageType = Physical }], Damage = 66, ElementMultiplier = 1, TargetHealthPointsAfter = 1434, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 66, DamageType = Physical }], Damage = 66, ElementMultiplier = 1, TargetHealthPointsAfter = 1368, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 85, DamageType = Physical }], Damage = 85, ElementMultiplier = 1, TargetHealthPointsAfter = 617, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 2, SkillCooldowns = [] }",
            "SkillEvent { AtSeconds = 0, Caster = Monster, SkillId = poison, SkillName = 施毒, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 0, Damage = 12, OpponentHealthPointsAfter = 605, HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = True, TrueDamage = True, Triggered = False, TriggerKind = , Opponent = Player, SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 112, DamageType = Physical }], Damage = 112, ElementMultiplier = 1, TargetHealthPointsAfter = 1256, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 2, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = False, Critical = False, Resisted = False, Damage = 0, DamageType = Physical }], Damage = 0, ElementMultiplier = 1, TargetHealthPointsAfter = 1256, Stunned = False }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 85, DamageType = Physical }], Damage = 85, ElementMultiplier = 1, TargetHealthPointsAfter = 522, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 3, SkillCooldowns = [] }",
            "SkillEvent { AtSeconds = 0, Caster = Monster, SkillId = poison, SkillName = 施毒, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 0, Damage = 12, OpponentHealthPointsAfter = 510, HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = True, TrueDamage = True, Triggered = False, TriggerKind = , Opponent = Player, SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "PetEnterEvent { AtSeconds = 0, PetName = 小雪, HealthPoints = 300, MaxHealthPoints = 300 }",
            "AttackEvent { Attacker = Monster, Target = Pet, Parts = [StrikePart { Kind = Physical, Hit = False, Critical = False, Resisted = False, Damage = 0, DamageType = Physical }], Damage = 0, ElementMultiplier = 1, TargetHealthPointsAfter = 300, Stunned = False }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 112, DamageType = Physical }], Damage = 112, ElementMultiplier = 1, TargetHealthPointsAfter = 1144, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 2, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 112, DamageType = Physical }], Damage = 112, ElementMultiplier = 1, TargetHealthPointsAfter = 1032, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 2, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Pet, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = False, Critical = False, Resisted = False, Damage = 0, DamageType = Physical }], Damage = 0, ElementMultiplier = 1, TargetHealthPointsAfter = 1032, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 4, SkillCooldowns = [] }",
            "SkillEvent { AtSeconds = 0, Caster = Monster, SkillId = poison, SkillName = 施毒, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 0, Damage = 12, OpponentHealthPointsAfter = 502, HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = True, TrueDamage = True, Triggered = False, TriggerKind = , Opponent = Player, SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "SkillEvent { AtSeconds = 0, Caster = Monster, SkillId = poison, SkillName = 施毒, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 0, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = False, TriggerKind = , Opponent = Pet, SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 67, DamageType = Physical }], Damage = 67, ElementMultiplier = 1, TargetHealthPointsAfter = 965, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Pet, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 11, DamageType = Physical }], Damage = 11, ElementMultiplier = 1, TargetHealthPointsAfter = 954, Stunned = False }",
            "AttackEvent { Attacker = Monster, Target = Pet, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 162, DamageType = Physical }], Damage = 162, ElementMultiplier = 1, TargetHealthPointsAfter = 138, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 5, SkillCooldowns = [] }",
            "SkillEvent { AtSeconds = 0, Caster = Monster, SkillId = poison, SkillName = 施毒, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 0, Damage = 12, OpponentHealthPointsAfter = 126, HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = True, TrueDamage = True, Triggered = False, TriggerKind = , Opponent = Pet, SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = combo, SkillName = 連擊, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 0, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 5, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = False, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = 1, CooldownRounds = 0 }",
            "AttackEvent { Attacker = Monster, Target = Pet, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 162, DamageType = Physical }], Damage = 162, ElementMultiplier = 1, TargetHealthPointsAfter = 0, Stunned = False }",
            "PetDefeatEvent { AtSeconds = 0, PetName = 小雪 }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 66, DamageType = Physical }], Damage = 66, ElementMultiplier = 1, TargetHealthPointsAfter = 888, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 112, DamageType = Physical }], Damage = 112, ElementMultiplier = 1, TargetHealthPointsAfter = 776, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 2, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "RoundEvent { AtSeconds = 0, Round = 6, SkillCooldowns = [] }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 66, DamageType = Physical }], Damage = 66, ElementMultiplier = 1, TargetHealthPointsAfter = 710, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 66, DamageType = Physical }], Damage = 66, ElementMultiplier = 1, TargetHealthPointsAfter = 644, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 141, DamageType = Physical }], Damage = 141, ElementMultiplier = 1, TargetHealthPointsAfter = 367, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 7, SkillCooldowns = [] }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 66, DamageType = Physical }], Damage = 66, ElementMultiplier = 1, TargetHealthPointsAfter = 578, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 112, DamageType = Physical }], Damage = 112, ElementMultiplier = 1, TargetHealthPointsAfter = 466, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 2, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = False, Critical = False, Resisted = False, Damage = 0, DamageType = Physical }], Damage = 0, ElementMultiplier = 1, TargetHealthPointsAfter = 370, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 8, SkillCooldowns = [] }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 67, DamageType = Physical }], Damage = 67, ElementMultiplier = 1, TargetHealthPointsAfter = 399, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 141, DamageType = Physical }], Damage = 141, ElementMultiplier = 1, TargetHealthPointsAfter = 230, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 9, SkillCooldowns = [] }",
            "SkillEvent { AtSeconds = 0, Caster = Monster, SkillId = poison, SkillName = 施毒, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 0, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = False, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 85, DamageType = Physical }], Damage = 85, ElementMultiplier = 1, TargetHealthPointsAfter = 145, Stunned = False }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 67, DamageType = Physical }], Damage = 67, ElementMultiplier = 1, TargetHealthPointsAfter = 332, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 90, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "RoundEvent { AtSeconds = 0, Round = 10, SkillCooldowns = [] }",
            "PotionEvent { AtSeconds = 0, ItemId = tonic, Name = 補給, HealthPoints = 200, ManaPoints = 10, Remaining = 2 }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 85, DamageType = Physical }], Damage = 85, ElementMultiplier = 1, TargetHealthPointsAfter = 261, Stunned = False }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = False, Critical = False, Resisted = False, Damage = 0, DamageType = Physical }], Damage = 0, ElementMultiplier = 1, TargetHealthPointsAfter = 332, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 11, SkillCooldowns = [] }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 85, DamageType = Physical }], Damage = 85, ElementMultiplier = 1, TargetHealthPointsAfter = 176, Stunned = False }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 67, DamageType = Physical }], Damage = 67, ElementMultiplier = 1, TargetHealthPointsAfter = 265, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "RoundEvent { AtSeconds = 0, Round = 12, SkillCooldowns = [] }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = combo, SkillName = 連擊, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 0, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 5, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = False, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = 1, CooldownRounds = 0 }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 112, DamageType = Physical }], Damage = 112, ElementMultiplier = 1, TargetHealthPointsAfter = 153, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 2, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 112, DamageType = Physical }], Damage = 112, ElementMultiplier = 1, TargetHealthPointsAfter = 41, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 95, Heal = 2, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 85, DamageType = Physical }], Damage = 85, ElementMultiplier = 1, TargetHealthPointsAfter = 96, Stunned = False }",
            "RoundEvent { AtSeconds = 0, Round = 13, SkillCooldowns = [] }",
            "PotionEvent { AtSeconds = 0, ItemId = tonic, Name = 補給, HealthPoints = 200, ManaPoints = 5, Remaining = 1 }",
            "AttackEvent { Attacker = Monster, Target = Player, Parts = [StrikePart { Kind = Physical, Hit = False, Critical = False, Resisted = False, Damage = 0, DamageType = Physical }], Damage = 0, ElementMultiplier = 1, TargetHealthPointsAfter = 296, Stunned = False }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = False, Resisted = False, Damage = 66, DamageType = Physical }], Damage = 66, ElementMultiplier = 1, TargetHealthPointsAfter = 0, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 1, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "AttackEvent { Attacker = Player, Target = Monster, Parts = [StrikePart { Kind = Physical, Hit = True, Critical = True, Resisted = False, Damage = 112, DamageType = Physical }], Damage = 112, ElementMultiplier = 1, TargetHealthPointsAfter = 0, Stunned = False }",
            "SkillEvent { AtSeconds = 0, Caster = Player, SkillId = bloodthirst, SkillName = 嗜血, Role = Support, Level = 1, ManaPointsAfter = 100, Heal = 2, Damage = 0, OpponentHealthPointsAfter = , HealthPointsCost = 0, ManaPointsCost = 0, MoneyCost = 0, OpponentManaPointsLoss = 0, ManaPointsGain = 0, Lasting = False, TrueDamage = False, Triggered = True, TriggerKind = , Opponent = , SilenceRounds = 0, Layers = , Critical = False, Slot = , CooldownRounds =  }",
            "DefeatEvent { AtSeconds = 0, Loser = Monster }",
        ], outcome.Events.Select(Describe));
    }

    // 攻擊事件的各份逐一列出（record 的 ToString 只印清單型別）
    private static string Describe(BattleEvent battleEvent) => battleEvent switch
    {
        RoundEvent start => $"RoundEvent {{ AtSeconds = 0, Round = {start.Round}, SkillCooldowns = [{string.Join("; ", start.SkillCooldowns)}] }}",
        AttackEvent attack =>
            $"AttackEvent {{ Attacker = {attack.Attacker}, Target = {attack.Target}, Parts = [{string.Join("; ", attack.Parts)}], Damage = {attack.Damage}, ElementMultiplier = {attack.ElementMultiplier}, TargetHealthPointsAfter = {attack.TargetHealthPointsAfter}, Stunned = {attack.Stunned} }}",
        _ => (battleEvent with { AtSeconds = 0 }).ToString(),
    };
}
