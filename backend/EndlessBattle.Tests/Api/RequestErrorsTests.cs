using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Tests.Api;

public class RequestErrorsTests
{
    [Fact]
    public void Defined_ReturnsTheValue()
    {
        Assert.Equal(EquipmentSlot.Accessory, RequestErrors.Defined<EquipmentSlot>(EquipmentSlot.Accessory, "x"));
    }

    // JSON 的數字會直接轉成 enum，沒有定義的值也轉得過
    [Theory]
    [InlineData(null)]
    [InlineData(6)]
    [InlineData(-1)]
    public void Defined_RejectsMissingAndUndefinedValues(int? value)
    {
        var error = Assert.Throws<InputValidationException>(() => RequestErrors.Defined((EquipmentSlot?)value, "x"));

        Assert.Equal(["REQUEST_INVALID"], error.Reasons);
    }
}
