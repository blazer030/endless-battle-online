using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 馴獸師零件的邊界：回血與回場的捨入、補的一下的倍率只捨入一次、補的一下和寵物自己的效果、合奏、換一場戰鬥就重來。
// 三方戰鬥值相同（命中 70、暴擊 20、抵抗 0）、護甲 0；擲 0.5 時都打中、不暴擊，擲 0.1 時打中且暴擊。寵物登場率 100（第 1 回合就進場）
public class TamerPartsEdgeTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    // 寵物 HP 不滿時才成立
    private static readonly SkillCondition PetHurt = new(SkillConditionKind.PetAbsentOrHitPointsBelow, 100);

    private static CombatantState Hero(int agility = 10) =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at, int healthPoints = 1_000_000, int maxHealthPoints = 1_000_000, int agility = 100) =>
        new(healthPoints, maxHealthPoints, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: at, Intelligence: 10)
            { EntryRatings = Ratings };

    private static BattlePet Pet(int maxHealthPoints = 1000, int damage = 100, params EquippedSkill[] skills) =>
        new("小白", new CombatantState(maxHealthPoints, maxHealthPoints, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(damage), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    private static EquippedSkill Passive(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static EquippedSkill Support(string id, int slot, SkillCondition condition, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [condition], [], effects)]) { Role = SkillRole.Support }, 1, slot);

    // 夾擊：一下物理傷害 100%（主角 10）、冷卻 200
    private static EquippedSkill Pounce(PetAssistEffect assist) =>
        new(new SkillDefinition("pounce", "夾擊", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [Always], [], [assist])
        {
            Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)],
        }]) { Role = SkillRole.Attack }, 1, 1);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 主角攻擊事件之後，寵物的攻擊（先是補的一下，再來寵物自己的出手）
    private static List<AttackEvent> PetAttacksAfterHero(List<BattleEvent> events) =>
        [.. events.Skip(events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player }) + 1).OfType<AttackEvent>()
            .Where(attack => attack.Attacker == CombatSide.Pet)];

    // PetRestore 四捨五入（半數遠離零）：最大 HP 1010 × 15% = 151.5 → 152；最大 HP 10 × 5% = 0.5 → 1；× 4% = 0.4 → 0，沒有事件。
    // 怪物先攻、第 1 回合打寵物 monsterAt，第 2 回合寵物 HP 不滿時發動
    [Theory]
    [InlineData(1010, 600, 15, 152)]
    [InlineData(10, 5, 5, 1)]
    [InlineData(10, 5, 4, 0)]
    public void The_pet_restore_is_rounded_half_away_from_zero(int maxHealthPoints, int monsterAt, double percent, int heal)
    {
        var call = Support("call", 1, PetHurt, new PetRestoreEffect(percent));

        var events = WogBattle.Run(Hero(), Monster(monsterAt), [call], null, new ScriptedRandom(0.5), Pet(maxHealthPoints)).Events;

        int[] expected = heal == 0 ? [] : [heal];
        Assert.Equal(expected, events.OfType<SkillEvent>().Where(skill => skill is { Caster: CombatSide.Pet, SkillId: "call" }).Select(skill => skill.Heal).Take(1));
    }

    // PetRevive 四捨五入且至少 1：最大 HP 1010 × 15% = 151.5 → 152；最大 HP 3 × 10% = 0.3 → 1
    [Theory]
    [InlineData(1010, 15, 152)]
    [InlineData(3, 10, 1)]
    public void The_returning_hit_points_are_rounded_and_at_least_one(int maxHealthPoints, double percent, int healthPoints)
    {
        var revive = Passive("stay", 4, new PetReviveEffect(1, percent));

        var events = WogBattle.Run(Hero(), Monster(2000), [revive], null, new ScriptedRandom(0.5), Pet(maxHealthPoints)).Events.ToList();

        var fall = events.FindIndex(battleEvent => battleEvent is PetDefeatEvent);
        Assert.Equal(healthPoints, Assert.IsType<PetEnterEvent>(events[fall + 2]).HealthPoints);
    }

    // PetAssist 的 bonus 乘在倍率上、只捨入一次：寵物物理傷害 3，補 50%、HP 高於 50% 時 +50%：3 × 0.75 = 2.25 → 2
    //（先捨入 3 × 50% = 1.5 → 2 再乘 1.5 會是 3）
    [Fact]
    public void The_assist_bonus_is_rounded_once()
    {
        var assist = new PetAssistEffect(50, Bonus: new PetAssistBonus(50, 50));

        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(1, agility: 10), [Pounce(assist)], null, new ScriptedRandom(0.5), Pet(damage: 3)), 1);

        Assert.Equal(2, PetAttacksAfterHero(events).First().Damage);
    }

    // 補的一下暴擊、怪物 HP 400／1000 低於寵物斬殺的 50%：補的一下不試寵物自己的斬殺（寵物自己出手時才試）
    [Fact]
    public void The_extra_hit_tries_no_execute_of_the_pet()
    {
        var execute = Passive("assassinate", 4, new ExecuteEffect(50) { Trigger = SkillEffectTrigger.CriticalHit });

        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(1, healthPoints: 400, maxHealthPoints: 1000, agility: 10), [Pounce(new PetAssistEffect(80))], null,
            new ScriptedRandom(0.1), Pet(skills: execute)), 1);

        var extra = events.IndexOf(PetAttacksAfterHero(events).First());
        Assert.True(((AttackEvent)events[extra]).Parts.Single().Critical);
        Assert.False(events[extra + 1] is SkillEvent { TriggerKind: SkillTriggerKind.Executed });
    }

    // 寵物自己的累加（每層物理傷害 +50%）：補的一下打中不加層，寵物自己的出手是 100（有一層的話是 150）
    [Fact]
    public void The_extra_hit_adds_no_layer_to_the_pets_stacking()
    {
        var stacked = Passive("stacked", 4, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 50, null, null, 0)
            { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 10) });

        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(1, agility: 10), [Pounce(new PetAssistEffect(80))], null, new ScriptedRandom(0.5), Pet(skills: stacked)), 1);

        Assert.Equal([80, 100], PetAttacksAfterHero(events).Select(attack => attack.Damage));
    }

    // 寵物自己的下一擊（傷害 +100%）：補的一下吃掉它（80 → 160），寵物自己的出手回到 100
    [Fact]
    public void The_extra_hit_takes_the_pets_next_hit()
    {
        var focus = Support("focus", 1, Always, new NextHitEffect(DamagePercent: 100, AlwaysCritical: false));

        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(1, agility: 10), [Pounce(new PetAssistEffect(80))], null, new ScriptedRandom(0.5), Pet(skills: focus)), 1);

        Assert.Equal([160, 100], PetAttacksAfterHero(events).Select(attack => attack.Damage));
    }

    // 同一招同時給主角物理傷害 +20% 與寵物物理傷害 +20%（3 回合），合奏（每招增益放大 10%）只放大主角那一份：主角 +22%、寵物 +20%
    [Fact]
    public void The_ensemble_amplifies_only_the_heros_share_of_one_skill()
    {
        var both = Support("both", 1, Always, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, 3),
            new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 20, null, null, 3));
        var caster = new SkillCaster(Hero(), [both, Passive("amplify", 4, new BuffAmplifyEffect(10))])
            { PetStatus = () => new PetStatus(OnField: true, Fallen: false, 1000, 1000, 100) };
        caster.ExpireAtRoundStart();
        caster.CastBeforeAttack(10_000, 100, new ScriptedRandom(0.0));

        Assert.Equal((1.22, 1.20), (Math.Round(caster.Current.PhysicalDamage, 6), Math.Round(caster.OnPet(new BattleModifiers()).PhysicalDamage, 6)));
    }

    // 換一場戰鬥就重來：不離不棄每場各有 1 次，用同一組技能連打兩場，兩場都回場一次
    [Fact]
    public void Each_battle_has_its_own_returns()
    {
        EquippedSkill[] skills = [Passive("stay", 4, new PetReviveEffect(1, 30))];

        var first = WogBattle.Run(Hero(), Monster(2000), skills, null, new ScriptedRandom(0.5), Pet());
        var second = WogBattle.Run(Hero(), Monster(2000), skills, null, new ScriptedRandom(0.5), Pet());

        Assert.All([first, second], outcome => Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.PetRevived));
    }

    // 換一場戰鬥就重來：用同一組技能連打兩場，擲 0.65。第一場第 1 回合怪物打寵物 750 到 250／1000，第 2 回合開頭寵物必定行動 3 回合發動、
    // 主角這回合打倒怪物（HP 120：第 1 回合主角 10、寵物 100）；第二場第 1 回合怪物打寵物 600 到 400，第 2 回合不發動，寵物照樣擲活力（40% 沒過）而待機
    [Fact]
    public void Pet_always_acts_does_not_carry_into_the_next_battle()
    {
        EquippedSkill[] skills = [Support("urge", 1, new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 30), new PetAlwaysActsEffect(3))];

        var first = WogBattle.Run(Hero(agility: 1000), Monster(750, healthPoints: 120, maxHealthPoints: 120, agility: 10), skills, null, new ScriptedRandom(0.65), Pet());
        var second = WogBattle.Run(Hero(agility: 1000), Monster(600, agility: 10), skills, null, new ScriptedRandom(0.65), Pet());

        Assert.Contains(Round(first, 2), battleEvent => battleEvent is SkillEvent { SkillId: "urge" });
        Assert.Equal(2, first.Rounds);
        Assert.DoesNotContain(second.Events, battleEvent => battleEvent is SkillEvent { SkillId: "urge" });
        Assert.Contains(Round(second, 2), battleEvent => battleEvent is PetIdleEvent { Stunned: false });
    }
}
