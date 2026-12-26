using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain;

public class CharacterFactoryTests
{
    private const long AccountId = 7;
    private const int StartingPlaceId = 1;
    private const int StartingSubPlace = 1;
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);

    private static readonly StatRange Flat = new(1, 1);
    private static readonly JobGrowth Growth = new(Flat, Flat, Flat, Flat, Flat, Flat);
    private static readonly JobDefinition Warrior = new("warrior", "戰士", 1, null, [], BaseStat.Strength, Growth, new JobStartingValues(350, 60), TestJobs.WarriorDamage);
    private static readonly JobDefinition Berserker = new("berserker", "劍士", 2, "warrior", [new StatRequirement(BaseStat.Strength, 60)], BaseStat.Strength, Growth, null, TestJobs.WarriorDamage);

    private static CreateCharacterCommand Command(int sex = 2, int birth = 4) =>
        new("墨客", sex, birth, "warrior");

    private static Character Create(CreateCharacterCommand command, JobDefinition? job = null) =>
        CharacterFactory.Create(AccountId, command, job ?? Warrior, StartingPlaceId, StartingSubPlace, Now);

    [Fact]
    public void Create_AppliesDefaults()
    {
        var character = Create(Command());

        Assert.Equal(new BaseStats(Strength: 15, Intelligence: 10, Agility: 10, Spirit: 10), character.Base);
        Assert.Equal(2000, character.Money);
        Assert.Equal(1, character.Level);
        Assert.Equal(1000, character.NextLevelExperience);
        Assert.Equal(0, character.Experience);
        Assert.Equal("warrior", character.JobId);
        Assert.Equal(2, character.Sex);
        Assert.Equal(4, character.Birth);
        Assert.Equal(AccountId, character.AccountId);
        Assert.Equal("墨客", character.Name);
        Assert.Equal(Now, character.LastSettledAt);
        Assert.Equal(0, character.Version);
    }

    // 規格 character-stats 的職業表：起始 HP、SP 與上限都是職業的起始值
    [Theory]
    [InlineData(350, 60)]
    [InlineData(250, 120)]
    [InlineData(300, 70)]
    [InlineData(300, 100)]
    public void Create_StartsWithTheJobsStartingHealthAndMana(int health, int mana)
    {
        var character = Create(Command(), Warrior with { Starting = new JobStartingValues(health, mana) });

        Assert.Equal((health, mana, health, mana), (character.HealthPoints, character.ManaPoints, character.BaseMaxHealthPoints, character.BaseMaxManaPoints));
    }

    // 規格 character-creation-rules「starting values per job」：四項各 10，主能力 15
    [Theory]
    [InlineData(BaseStat.Strength, 15, 10, 10, 10)]
    [InlineData(BaseStat.Intelligence, 10, 15, 10, 10)]
    [InlineData(BaseStat.Agility, 10, 10, 15, 10)]
    [InlineData(BaseStat.Spirit, 10, 10, 10, 15)]
    public void Create_GivesTenToEachStatAndFifteenToTheMainStat(BaseStat mainStat, int strength, int intelligence, int agility, int spirit)
    {
        var character = Create(Command(), Warrior with { MainStat = mainStat });

        Assert.Equal(new BaseStats(strength, intelligence, agility, spirit), character.Base);
    }

    // 起始地由呼叫端從內容檔傳入：1 中央平原、子地區 1 香茅綠地
    // 規格 adventure-catch-up：新角色要等第一次冒險請求才開始算
    [Fact]
    public void Create_AwaitsTheFirstEntry()
    {
        Assert.True(Create(Command()).AwaitingFirstEntry);
    }

    [Fact]
    public void Factory_StartsAtCentralPlainsSubOne()
    {
        var character = Create(Command());

        Assert.Equal(1, character.PlaceId);
        Assert.Equal(1, character.SubPlace);
    }

    [Theory]
    [InlineData(3, 1, "SEX_INVALID")]
    [InlineData(0, 1, "SEX_INVALID")]
    [InlineData(1, 0, "BIRTH_INVALID")]
    [InlineData(1, 5, "BIRTH_INVALID")]
    public void Create_RejectsInvalidEnums(int sex, int birth, string reason)
    {
        Assert.Equal(reason, Assert.Throws<CharacterCreationException>(() => Create(Command(sex: sex, birth: birth))).Reason);
    }

    [Theory]
    [InlineData(2, 4)]
    [InlineData(1, 1)]
    public void Create_AcceptsEnumBounds(int sex, int birth)
    {
        var character = Create(Command(sex: sex, birth: birth));

        Assert.Equal((sex, birth), (character.Sex, character.Birth));
    }

    [Fact]
    public void Create_RejectsNonStartingJob()
    {
        Assert.Equal("JOB_NOT_FIRST_TIER", Assert.Throws<CharacterCreationException>(() => Create(Command() with { JobId = "berserker" }, Berserker)).Reason);
    }

    // TestCharacters.Default（戰士）：Base (12,12,12,10)、基礎上限 350／91 → 基礎傷害 12×1.2＋12×0.4＝19.2，物理 14～19、
    // 沒有魔法；沒穿裝備護甲 0；HpMax 350、SpMax 91；戰鬥從目前的 Hp 60／Sp 25 開始；穩定度與兩組權重的合計照職業；沒有屬性；
    // 預設權重：命中、迴避、物理暴擊＝敏捷 12，魔法暴擊＝智力 12，物理暴擊抵抗＝力量 12，其餘＝精神 10
    [Fact]
    public void CombatBridge_MapsCharacterToCombatant()
    {
        var character = TestCharacters.Default(AccountId, "測試者", StartingPlaceId, StartingSubPlace, Now);

        var combatant = CombatBridge.ToCombatant(character, TestJobs.Warrior, []);

        Assert.Equal(
            new CombatantState(HealthPoints: 60, MaxHealthPoints: 350, ManaPoints: 25, MaxManaPoints: 91, PhysicalDamage: new DamageRange(14, 19), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 12, Spirit: 10, Element: 0, Strength: 12, Intelligence: 12, Level: 1)
            {
                EntryRatings = new BattleRatings(12, 12, 12, 12, 12, 10, 10, 10),
                Stability = 75,
                PhysicalWeightTotal = TestJobs.WarriorDamage.PhysicalWeights.Total,
                MagicWeightTotal = 0,
                NormalAttack = NormalAttack.Physical,
            },
            combatant);
    }

    // 有效 (14,13,17,16)；敏捷、精神、力量、智力都用有效值（魔法暴擊＝智力 13、物理暴擊抵抗＝力量 14）；基礎傷害 14×1.2＋17×0.4＝23.6，×1.28＝30、下限 23；
    // 護甲與穿甲只看裝備；HpMax 350 + 50、SpMax 不受裝備影響
    [Fact]
    public void CombatBridge_UsesEquipmentBonus()
    {
        var character = TestCharacters.Default(AccountId, "測試者", StartingPlaceId, StartingSubPlace, Now);
        var bonus = new EquipmentBonus(new StatBonus(
            Strength: 2, Intelligence: 1, Agility: 5, Spirit: 6, Attack: 28, MagicAttack: 7, Defense: 9, MagicDefense: 11, MaxHealthPoints: 50, ArmorPenetration: 15));

        var combatant = CombatBridge.ToCombatant(character, TestJobs.Warrior, [], bonus);

        Assert.Equal(
            new CombatantState(HealthPoints: 60, MaxHealthPoints: 400, ManaPoints: 25, MaxManaPoints: 91, PhysicalDamage: new DamageRange(23, 30), MagicDamage: null, PhysicalArmor: 9, MagicArmor: 11, Agility: 17, Spirit: 16, Element: 0, Strength: 14, Intelligence: 13, Level: 1)
            {
                EntryRatings = new BattleRatings(17, 17, 17, 13, 14, 16, 16, 16),
                ArmorPenetration = 15,
                Stability = 75,
                PhysicalWeightTotal = TestJobs.WarriorDamage.PhysicalWeights.Total,
                MagicWeightTotal = 0,
                NormalAttack = NormalAttack.Physical,
            },
            combatant);
    }

    // 普通攻擊打哪一面照職業的設定帶進戰鬥
    [Theory]
    [InlineData(NormalAttack.Physical)]
    [InlineData(NormalAttack.Magic)]
    [InlineData(NormalAttack.Both)]
    public void CombatBridge_CarriesTheNormalAttackOfTheJob(NormalAttack normalAttack)
    {
        var character = TestCharacters.Default(AccountId, "測試者", StartingPlaceId, StartingSubPlace, Now);
        var job = TestJobs.WithDamage(new JobDamage(new StatWeights(1, 0, 0, 0), new StatWeights(0, 1, 0, 0), 75) { NormalAttack = normalAttack });

        Assert.Equal(normalAttack, CombatBridge.ToCombatant(character, job, []).NormalAttack);
    }

    // 裝備的敏捷 +5、智力 +5 要帶進戰鬥：怪物敏捷 15、精神 12，角色是只有魔法那一份的職業。
    // 先攻：有效 agi 17 對 15 → 先攻率 56.2，擲 0.5 → 50 玩家先（裸點 12 時 39.0，怪物先）；
    // 魔法暴擊比攻方智力與守方精神：5＋17/29×30 = 22.6%，擲 0.20 → 20 暴擊（裸點 12 時 5＋12/24×30 = 20%，不暴擊）
    [Fact]
    public void CombatBridge_CarriesEquipmentAgilityAndIntelligenceIntoBattle()
    {
        var character = TestCharacters.Default(AccountId, "測試者", StartingPlaceId, StartingSubPlace, Now);
        var bonus = new EquipmentBonus(StatBonus.Zero with { Agility = 5, Intelligence = 5 });
        var monster = new CombatantState(
            HealthPoints: 1, MaxHealthPoints: 1, ManaPoints: 0, MaxManaPoints: 0, PhysicalDamage: Damage.Fixed(0), MagicDamage: Damage.Fixed(0), PhysicalArmor: 1, MagicArmor: 1, Agility: 15, Spirit: 12, Element: 0, Strength: 0, Intelligence: 0);
        var magicOnly = new JobDamage(StatWeights.None, new StatWeights(0, 1.3, 0, 0.3), Stability: 70);

        var outcome = WogBattle.Run(CombatBridge.ToCombatant(character, TestJobs.WithDamage(magicOnly), [], bonus), monster, new ScriptedRandom(0.99, 0.5, 0.20));

        var first = outcome.Events.OfType<AttackEvent>().First();
        Assert.Equal((CombatSide.Player, AttackKind.Magic, true), (first.Attacker, first.Kind, first.Critical));
    }

    // 卸下加 HP 上限的裝備後 Hp 可能高於新上限（Sp 同理）：進戰鬥時夾回 350／91
    [Fact]
    public void CombatBridge_ClampsHpToEffectiveMax()
    {
        var character = TestCharacters.Default(AccountId, "測試者", StartingPlaceId, StartingSubPlace, Now) with { HealthPoints = 850, ManaPoints = 200 };

        var combatant = CombatBridge.ToCombatant(character, TestJobs.Warrior, [], EquipmentBonus.Zero);

        Assert.Equal((350, 350, 91, 91), (combatant.HealthPoints, combatant.MaxHealthPoints, combatant.ManaPoints, combatant.MaxManaPoints));
    }
}
