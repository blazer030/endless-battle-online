using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

public class PetBattleTests
{
    // 出擊值隨能力欄拿掉，估計值只剩親密度：親密 0 → 1；親密 51 → 51/255×10 + 1 = 3（7.1 改成登場率）
    [Theory]
    [InlineData(0, 1)]
    [InlineData(51, 3)]
    public void EstimatedActivation_FollowsIntimacy(int intimacy, double expected)
    {
        var pet = TestPets.Create(intimacy: intimacy);

        Assert.Equal(expected, PetBattle.EstimatedActivation(pet), precision: 9);
    }
}
