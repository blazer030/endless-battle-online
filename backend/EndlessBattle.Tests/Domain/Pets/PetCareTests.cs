using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

// ScriptedRandom 的 rand(a, b) = ⌊擲骰 × (b − a + 1)⌋ + a：飽腹 rand(18,28) 擲 0.0 → 18、飢餓 rand(8,12) 擲 0.0 → 8
public class PetCareTests
{
    private static readonly DateTimeOffset Now = new(2026, 3, 1, 12, 0, 0, TimeSpan.Zero);

    // 規格 pets「Winning fights with a carried pet raises intimacy」：每 50 勝親密度 +1、累計重新開始；到 100 為止，滿了累計維持 0
    [Theory]
    [InlineData(40, 49, 1, 41, 0)]
    [InlineData(10, 0, 120, 12, 20)]
    [InlineData(99, 30, 120, 100, 0)]
    [InlineData(100, 0, 75, 100, 0)]
    [InlineData(40, 49, 0, 40, 49)]
    public void Wins_raise_intimacy_every_fifty(int intimacy, int counted, int wins, int expectedIntimacy, int expectedCount)
    {
        var pet = TestPets.Create(intimacy: intimacy) with { IntimacyWins = counted };

        var after = PetCare.AfterWins(pet, wins);

        Assert.Equal((expectedIntimacy, expectedCount), (after.Intimacy, after.IntimacyWins));
    }

    private static PetFood Food(string id) => PetCare.Foods.Single(food => food.Id == id);

    private static Pet Fed(int satiety = 50) =>
        TestPets.Create() with
        {
            Satiety = satiety,
            HungerSince = Now.AddSeconds(-60),
        };

    // 規格 pets「Menu entries」：初級四種加成 1 點、親密度 +1、20 錢，中級四種 2 點、+2、50 錢；飽腹 10–20、18–28；
    // 活力→物理傷害、香氣→魔法傷害、甜味→最大 HP、野性→登場率
    [Fact]
    public void Foods_AreTheMenu()
    {
        Assert.Equal(
            [
                new PetFood("fruit-vigor-small", "初級活力果實", 1, 20, 10, 20) { Bonus = PetBonus.PhysicalDamage, Points = 1 },
                new PetFood("fruit-aroma-small", "初級香氣果實", 1, 20, 10, 20) { Bonus = PetBonus.MagicDamage, Points = 1 },
                new PetFood("fruit-sweet-small", "初級甜味果實", 1, 20, 10, 20) { Bonus = PetBonus.HealthPoints, Points = 1 },
                new PetFood("fruit-wild-small", "初級野性果實", 1, 20, 10, 20) { Bonus = PetBonus.Entry, Points = 1 },
                new PetFood("fruit-vigor-medium", "中級活力果實", 2, 50, 18, 28) { Bonus = PetBonus.PhysicalDamage, Points = 2 },
                new PetFood("fruit-aroma-medium", "中級香氣果實", 2, 50, 18, 28) { Bonus = PetBonus.MagicDamage, Points = 2 },
                new PetFood("fruit-sweet-medium", "中級甜味果實", 2, 50, 18, 28) { Bonus = PetBonus.HealthPoints, Points = 2 },
                new PetFood("fruit-wild-medium", "中級野性果實", 2, 50, 18, 28) { Bonus = PetBonus.Entry, Points = 2 },
            ],
            PetCare.Foods);
    }

    // 規格 pets「Feeding raises intimacy」：活力 30 點、親密度 40、飽腹 40 吃中級活力果實 → 活力 32 點、親密度 42，其他三項不變
    [Fact]
    public void Feeding_adds_the_fruits_points_to_its_own_bonus()
    {
        var pet = Fed(satiety: 40) with { Intimacy = 40, FruitPoints = new PetBonusPoints(30, 5, 6, 7) };

        var fed = PetCare.Feed(pet, Food("fruit-vigor-medium"), Now, new ScriptedRandom(0.0));

        Assert.Equal((new PetBonusPoints(32, 5, 6, 7), 42), (fed.FruitPoints, fed.Intimacy));
    }

    // 規格 pet-growth「A bonus stops at 100 points」：甜味 99 點吃中級甜味果實 → 100
    [Fact]
    public void Feeding_never_raises_a_bonus_above_100_points()
    {
        var pet = Fed(satiety: 40) with { FruitPoints = PetBonusPoints.None with { HealthPoints = 99 } };

        var fed = PetCare.Feed(pet, Food("fruit-sweet-medium"), Now, new ScriptedRandom(0.0));

        Assert.Equal(100, fed.FruitPoints.HealthPoints);
    }

    // 規格 pet-growth「points per fruit」逐列（另加「A fruit raises its own bonus only」的活力 10 → 12）
    [Theory]
    [InlineData("fruit-vigor-small", "PhysicalDamage", 0, 1)]
    [InlineData("fruit-aroma-medium", "MagicDamage", 40, 42)]
    [InlineData("fruit-sweet-medium", "HealthPoints", 99, 100)]
    [InlineData("fruit-wild-small", "Entry", 100, 100)]
    [InlineData("fruit-vigor-medium", "PhysicalDamage", 10, 12)]
    public void Points_per_fruit(string foodId, string bonus, int before, int after)
    {
        var kind = Enum.Parse<PetBonus>(bonus);
        var pet = Fed(satiety: 40) with { FruitPoints = PetBonusPoints.None.With(kind, before) };

        var fed = PetCare.Feed(pet, Food(foodId), Now, new ScriptedRandom(0.0));

        Assert.Equal(PetBonusPoints.None.With(kind, after), fed.FruitPoints);
    }

    // 規格 pets「Feeding still works at full intimacy」「…at a full bonus」：只有一部分能加時照收、照加飽腹
    [Theory]
    [InlineData(100, "fruit-sweet-small", 10, 100, 11)]
    [InlineData(60, "fruit-wild-medium", 100, 62, 100)]
    public void Feeding_is_accepted_when_only_one_part_can_rise(int intimacy, string foodId, int points, int intimacyAfter, int pointsAfter)
    {
        var food = Food(foodId);
        var pet = Fed(satiety: 40) with { Intimacy = intimacy, FruitPoints = PetBonusPoints.None.With(food.Bonus, points) };

        Assert.Empty(PetCare.CanFeed(pet, food, 100, Now));
        var fed = PetCare.Feed(pet, food, Now, new ScriptedRandom(0.0));
        Assert.Equal((intimacyAfter, pointsAfter, true), (fed.Intimacy, fed.FruitPoints.Of(food.Bonus), fed.Satiety > 40));
    }

    // 規格 pets「Feeding raises intimacy」：活力 30 點、親密度 40、飽腹 40 吃中級活力果實 → 活力 32 點、親密度 42、飽腹 +18～28；只擲飽腹、不改能力
    [Theory]
    [InlineData(0.0, 58)]
    [InlineData(0.99, 68)]
    public void Feeding_raises_intimacy_by_the_fruit_amount(double satietyRoll, int satiety)
    {
        var pet = Fed(satiety: 40) with { Intimacy = 40, FruitPoints = PetBonusPoints.None with { PhysicalDamage = 30 } };
        var random = new ScriptedRandom(0.5, satietyRoll);

        var fed = PetCare.Feed(pet, Food("fruit-vigor-medium"), Now, random);

        Assert.Equal(pet with { Satiety = satiety, Intimacy = 42, FruitPoints = PetBonusPoints.None with { PhysicalDamage = 32 }, HungerSince = Now }, fed);
        Assert.Equal(1, random.Consumed);
    }

    // 規格 pets「Intimacy stops at 100」
    [Fact]
    public void Intimacy_stops_at_100()
    {
        var fed = PetCare.Feed(Fed(satiety: 40) with { Intimacy = 99 }, Food("fruit-wild-medium"), Now, new ScriptedRandom(0.0));

        Assert.Equal((100, 58), (fed.Intimacy, fed.Satiety));
    }

    // 規格 pets「A pet stronger than its owner can be fed」：不看主人與寵物的能力（寵物的能力也不存），等待過了、沒吃飽、錢夠就能餵
    [Fact]
    public void Pet_stronger_than_owner_can_be_fed()
    {
        Assert.Empty(PetCare.CanFeed(Fed(), Food("fruit-vigor-medium"), 2000, Now));
    }

    [Fact]
    public void Feed_CooldownIsTenSeconds()
    {
        var food = Food("fruit-vigor-small");

        Assert.Equal(["TOO_SOON"], PetCare.CanFeed(Fed() with { HungerSince = Now.AddMilliseconds(-9_999) }, food, 2000, Now));
        Assert.Empty(PetCare.CanFeed(Fed() with { HungerSince = Now.AddSeconds(-10) }, food, 2000, Now));
        Assert.Equal(Now.AddSeconds(10), PetCare.NextFeedAt(Fed() with { HungerSince = Now }));
    }

    [Fact]
    public void Feed_RejectsWhenSatietyAtLeastHundred()
    {
        var food = Food("fruit-vigor-small");

        Assert.Equal(["FULL"], PetCare.CanFeed(Fed(satiety: 100), food, 2000, Now));
        Assert.Empty(PetCare.CanFeed(Fed(satiety: 99), food, 2000, Now));
        Assert.Equal(119, PetCare.Feed(Fed(satiety: 99), food, Now, new ScriptedRandom(0.99)).Satiety);
    }

    // 親密度滿了仍然可以餵，只加飽腹（設計「親密度與果實的過渡規則」）
    [Fact]
    public void Feed_AtFullIntimacyStillAddsSatiety()
    {
        var pet = Fed(satiety: 40) with { Intimacy = 100 };

        Assert.Empty(PetCare.CanFeed(pet, Food("fruit-vigor-small"), 2000, Now));
        var fed = PetCare.Feed(pet, Food("fruit-vigor-small"), Now, new ScriptedRandom(0.0));
        Assert.Equal((100, 50), (fed.Intimacy, fed.Satiety));
    }

    [Fact]
    public void Feed_RejectsWithoutMoney()
    {
        var food = Food("fruit-vigor-small");

        Assert.Equal(["NOT_ENOUGH_MONEY"], PetCare.CanFeed(Fed(), food, 19, Now));
        Assert.Empty(PetCare.CanFeed(Fed(), food, 20, Now));

        // 全部不符時只回第一個
        var everything = Fed(satiety: 100) with { HungerSince = Now };
        Assert.Equal(["TOO_SOON"], PetCare.CanFeed(everything, food, 19, Now));
        Assert.Equal(["FULL"], PetCare.CanFeed(everything with { HungerSince = Now.AddSeconds(-10) }, food, 19, Now));
    }

    // 規格 pets「Feeding a pet」：這顆果實的加成已經 100 點、而且親密度 100 → NOTHING_TO_GAIN，什麼都不能加
    [Fact]
    public void Feeding_is_refused_when_neither_part_can_rise()
    {
        var pet = Fed(satiety: 40) with { Intimacy = 100, FruitPoints = PetBonusPoints.None with { PhysicalDamage = 100 } };

        Assert.Equal(["NOTHING_TO_GAIN"], PetCare.CanFeed(pet, Food("fruit-vigor-medium"), 2000, Now));
    }

    // 規格 pets「Feeding a pet」的 refusals 表，逐列；順序 TOO_SOON → NOTHING_TO_GAIN → FULL → NOT_ENOUGH_MONEY
    [Theory]
    [InlineData("fed 5 seconds ago", "TOO_SOON")]
    [InlineData("intimacy 100, 100 vigor points, vigor fruit, satiety 40", "NOTHING_TO_GAIN")]
    [InlineData("intimacy 100, 100 vigor points, vigor fruit, satiety 100", "NOTHING_TO_GAIN")]
    [InlineData("intimacy 100, 100 vigor points, aroma fruit with 99 aroma points, satiety 100", "FULL")]
    [InlineData("satiety 100", "FULL")]
    [InlineData("10 money, small fruit", "NOT_ENOUGH_MONEY")]
    public void CanFeed_RefusalTable(string state, string reason)
    {
        var fullVigor = PetBonusPoints.None with { PhysicalDamage = 100 };
        var (pet, food, money) = state switch
        {
            "fed 5 seconds ago" => (Fed() with { HungerSince = Now.AddSeconds(-5) }, Food("fruit-vigor-small"), 2000L),
            "intimacy 100, 100 vigor points, vigor fruit, satiety 40" =>
                (Fed(satiety: 40) with { Intimacy = 100, FruitPoints = fullVigor }, Food("fruit-vigor-small"), 2000L),
            "intimacy 100, 100 vigor points, vigor fruit, satiety 100" =>
                (Fed(satiety: 100) with { Intimacy = 100, FruitPoints = fullVigor }, Food("fruit-vigor-small"), 2000L),
            "intimacy 100, 100 vigor points, aroma fruit with 99 aroma points, satiety 100" =>
                (Fed(satiety: 100) with { Intimacy = 100, FruitPoints = fullVigor with { MagicDamage = 99 } }, Food("fruit-aroma-small"), 2000L),
            "satiety 100" => (Fed(satiety: 100), Food("fruit-vigor-small"), 2000L),
            _ => (Fed(), Food("fruit-vigor-small"), 10L),
        };

        Assert.Equal([reason], PetCare.CanFeed(pet, food, money, Now));
    }

    // 只給一個值（0.5 → rand(8,12) = 10）：飢餓剛好用掉這一個，之後拿到的是 fallback
    [Fact]
    public void Hunger_ConsumesExactlyOneRoll()
    {
        var pet = Fed(satiety: 50) with { Intimacy = 5, HungerSince = Now.AddHours(-1) };
        var random = new ScriptedRandom(0.99, 0.5);

        var hungry = PetCare.Hunger(pet, Now, random);

        Assert.Equal(40, hungry.Satiety);
        Assert.Equal(1, random.Consumed);
        Assert.Equal(0.99, random.NextDouble());
    }

    [Fact]
    public void Hunger_TicksOncePerCheck()
    {
        var pet = Fed(satiety: 50) with { Intimacy = 5, HungerSince = Now.AddHours(-1) };
        var random = new ScriptedRandom(0.0);

        var hungry = PetCare.Hunger(pet, Now, random);

        Assert.Equal(pet with { Satiety = 42, HungerSince = Now }, hungry);
        Assert.Equal(1, random.Consumed);

        var exactly = pet with { HungerSince = Now.AddSeconds(-900) };
        var untouched = new ScriptedRandom(0.0);
        Assert.Same(exactly, PetCare.Hunger(exactly, Now, untouched));

        var stabled = pet with { Carried = false };
        Assert.Same(stabled, PetCare.Hunger(stabled, Now, untouched));
        Assert.Equal(0, untouched.Consumed);
    }

    // 飽腹不低於 0
    [Fact]
    public void Hunger_FloorsAtZero()
    {
        var pet = Fed(satiety: 5) with { Intimacy = 0, HungerSince = Now.AddHours(-1) };

        var hungry = PetCare.Hunger(pet, Now, new ScriptedRandom(0.99));

        Assert.Equal((0, 0), (hungry.Satiety, hungry.Intimacy));
    }

    // 規格 pets「Hunger lowers satiety only」：攜帶超過 900 秒，飽腹扣 8～12、親密度不變
    [Fact]
    public void Hunger_keeps_intimacy()
    {
        var pet = Fed(satiety: 50) with { Intimacy = 40, HungerSince = Now.AddHours(-1) };

        var hungry = PetCare.Hunger(pet, Now, new ScriptedRandom(0.0));

        Assert.Equal(pet with { Satiety = 42, HungerSince = Now }, hungry);
    }

    [Theory]
    [InlineData(4.99, 0)]
    [InlineData(5, 1)]
    [InlineData(15, 2)]
    // 規格 pets：Listing a pet（出生 20 天、2 歲）
    [InlineData(20, 2)]
    public void Age_IsTenDaysPerYear(double days, int age)
    {
        var pet = Fed() with { BornAt = Now.AddDays(-days) };

        Assert.Equal(age, PetCare.Age(pet, Now));
    }
}
