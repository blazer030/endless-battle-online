using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「A pet at 0 HP leaves the fight」：寵物倒下時，牠放的持續效果與怪物落在牠身上的效果當場結束。
// 戰鬥在記寵物倒下的同一處呼叫這兩個清除動作；這裡直接問兩個 SkillCaster 清掉之後的樣子
public class PetFallClearsEffectsTests
{
    private static CombatantState Fighter() =>
        new(HealthPoints: 1000, MaxHealthPoints: 1000, ManaPoints: 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(0),
            PhysicalArmor: 50, MagicArmor: 50, Agility: 20, Spirit: 25, Element: 0, Strength: 100, Intelligence: 0);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static readonly SkillEffect OwnBoost = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 3);

    private static readonly SkillEffect ArmorBreak = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -10, null, null, 3);

    private static readonly SkillEffect Poison = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.1)], 3);

    // 冷卻 5 的輔助技能
    private static EquippedSkill Support(params SkillEffect[] effects) =>
        new(new SkillDefinition("curse", "詛咒", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 5, [Always], [], effects)]) { Role = SkillRole.Support }, 1, 1);

    // 冷卻 5 的攻擊技能，打中時施加疊層的毒與 3 回合的破甲
    private static EquippedSkill LayeredPoisoner() =>
        new(new SkillDefinition("venom", "蝕毒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 5, [Always], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 10, 1, DamageType.Magic, JudgedAs: null)
                {
                    OnHit = [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.1)], 4) { Layers = new DamageOverTimeLayers(1, 5) }, ArmorBreak],
                }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    private static SkillCaster CastSupport(EquippedSkill skill, CombatSide target)
    {
        var caster = new SkillCaster(Fighter(), [skill]) { Target = target };
        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0), opponentHealthPoints: 1000, opponentMaxHealthPoints: 1000));
        return caster;
    }

    private static SkillCaster CastLayered(CombatSide target)
    {
        var caster = new SkillCaster(Fighter(), [LayeredPoisoner()]) { Target = target };
        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastAttack(1000, 100, new ScriptedRandom(0.0)));
        caster.StrikeLanded(0, damage: 10, 1000, 100, new ScriptedRandom(0.0), opponentHealthPoints: 1000, opponentMaxHealthPoints: 1000);
        caster.EndAttack();
        return caster;
    }

    private static bool CastsNextRound(SkillCaster caster)
    {
        caster.ExpireAtRoundStart();
        return caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)).Count > 0 || caster.CastAttack(1000, 100, new ScriptedRandom(0.0)).Count > 0;
    }

    // 怪物的輔助技能毒寵物、破寵物的甲，同時加自己的傷害：清掉之後落在寵物身上的都沒了，自己身上的與冷卻還在
    [Fact]
    public void The_monsters_effects_on_the_pet_end()
    {
        var monster = CastSupport(Support(Poison, ArmorBreak, OwnBoost), CombatSide.Pet);
        Assert.NotEmpty(monster.AfflictionsOn(CombatSide.Pet));

        monster.EndEffectsOn(CombatSide.Pet);

        var ownOnly = CastSupport(Support(OwnBoost), CombatSide.Pet);
        Assert.Empty(monster.DamageOverTimeOn(CombatSide.Pet));
        Assert.Empty(monster.AfflictionsOn(CombatSide.Pet));
        Assert.Equal(ownOnly.Against(CombatSide.Pet), monster.Against(CombatSide.Pet));
        Assert.Equal(ownOnly.Current, monster.Current);
        Assert.False(CastsNextRound(monster));
    }

    // 暈眩與沉默記在寵物自己身上，倒下時一起清掉：回場之後不暈，技能照常發動
    [Fact]
    public void The_pets_own_stun_and_silence_end()
    {
        var pet = new SkillCaster(Fighter(), [Support(OwnBoost)]);
        pet.ExpireAtRoundStart();
        pet.Stun(CombatSide.Monster, LayeredPoisoner(), new AppliedAilment(Rounds: 3, Order: 0));
        pet.Silence(3);
        Assert.True(pet.IsStunned);

        pet.EndAilments();

        Assert.False(pet.IsStunned);
        Assert.Single(pet.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)));
    }

    // 怪物打中寵物時疊上的毒與破甲也一起清掉
    [Fact]
    public void The_monsters_layered_poison_on_the_pet_ends()
    {
        var monster = CastLayered(CombatSide.Pet);
        Assert.NotEmpty(monster.DamageOverTimeOn(CombatSide.Pet));

        monster.EndEffectsOn(CombatSide.Pet);

        Assert.Empty(monster.DamageOverTimeOn(CombatSide.Pet));
        Assert.Empty(monster.AfflictionsOn(CombatSide.Pet));
        Assert.Equal(new SkillCaster(Fighter(), [LayeredPoisoner()]).Against(CombatSide.Pet), monster.Against(CombatSide.Pet));
    }

    // 落在主角身上的不受影響
    [Fact]
    public void The_monsters_effects_on_the_hero_stay()
    {
        var monster = CastSupport(Support(Poison, ArmorBreak), CombatSide.Player);
        var before = (monster.AfflictionsOn(CombatSide.Player).Count, monster.Against(CombatSide.Player));

        monster.EndEffectsOn(CombatSide.Pet);

        Assert.Equal(before, (monster.AfflictionsOn(CombatSide.Player).Count, monster.Against(CombatSide.Player)));
    }

    // 寵物的輔助技能毒怪物、破怪物的甲、加自己的傷害：清掉之後全部沒了，冷卻還在
    [Fact]
    public void The_pets_lasting_effects_end()
    {
        var skill = Support(Poison, ArmorBreak, OwnBoost);
        var pet = CastSupport(skill, CombatSide.Monster);

        pet.EndLastingEffects();

        var untouched = new SkillCaster(Fighter(), [skill]) { Target = CombatSide.Monster };
        Assert.Equal(0, pet.DamageOverTime());
        Assert.Empty(pet.AfflictionsOn(CombatSide.Monster));
        Assert.Equal(untouched.Current, pet.Current);
        Assert.Equal(untouched.Against(CombatSide.Monster), pet.Against(CombatSide.Monster));
        Assert.False(CastsNextRound(pet));
    }

    // 寵物疊在怪物身上的毒也清掉
    [Fact]
    public void The_pets_layered_poison_ends()
    {
        var pet = CastLayered(CombatSide.Monster);

        pet.EndLastingEffects();

        Assert.Empty(pet.DamageOverTimeOn(CombatSide.Monster));
        Assert.Empty(pet.AfflictionsOn(CombatSide.Monster));
    }

    // 缺陷的最小重現（tier-two-tamer 1.11）：寵物等著落下的延遲出手隨倒下取消，回場（不離不棄）之後也不會落下。
    // 第 1 回合發動延後 3 回合的出手；對照：沒倒下時第 4 回合輪到它
    [Theory]
    [InlineData(false, 1)]
    [InlineData(true, 0)]
    public void The_pets_pending_strikes_end(bool falls, int landed)
    {
        var ambush = new EquippedSkill(new SkillDefinition("ambush", "伏擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [Always], [], []) { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)], StrikeDelayRounds = 3 }])
            { Role = SkillRole.Attack }, 1, 1);
        var pet = new SkillCaster(Fighter(), [ambush]) { Target = CombatSide.Monster };
        pet.ExpireAtRoundStart();
        Assert.Single(pet.CastAttack(1000, 100, new ScriptedRandom(0.0)));
        pet.EndAttack();
        if (falls)
        {
            pet.EndLastingEffects();
        }

        var due = 0;
        for (var round = 2; round <= 5; round++)
        {
            due += pet.TakeDueStrikes().Count;
            pet.ExpireAtRoundStart();
        }

        Assert.Equal(landed, due);
    }

    // 常駐技能不受影響
    [Fact]
    public void The_pets_always_on_skill_stays()
    {
        var passive = new EquippedSkill(new SkillDefinition("fur", "厚毛", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [OwnBoost])]), 1, 1);
        var pet = new SkillCaster(Fighter(), [passive]) { Target = CombatSide.Monster };
        pet.ExpireAtRoundStart();
        var before = pet.Current;

        pet.EndLastingEffects();

        Assert.Equal(before, pet.Current);
        Assert.NotEqual(new BattleModifiers(), pet.Current);
    }
}
