using System.Text.Json;
using EndlessBattle.Api.Endpoints;
using EndlessBattle.Application.Honour;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 honour「Exchange details in the listing」的 details 表：範例內容轉成回應
public class HonourResponseTests
{
    private static readonly JsonGameContent Content = HonourExampleContent.Instance;

    private static HonourExchangeResponse Respond(string exchangeId, params HonourRequirement[] requirements)
    {
        var exchange = Content.HonourShop.Single(entry => entry.Id == exchangeId);
        var overview = new HonourOverview([new HonourOffer(exchange, true, requirements)], new Dictionary<string, int>(), null);
        return Assert.Single(HonourEndpoints.ToResponse(overview, Content).Exchanges);
    }

    [Fact]
    public void Weapon_HasBonusRequirementsHolesAndRefine()
    {
        var response = Respond(HonourExampleContent.Hammer, new HonourRequirement(BaseStat.Strength, 145, true));

        Assert.Null(response.Mercenary);
        var item = response.Item!;
        Assert.Equal((ItemCategory.Weapon, 2, 5, true), (item.Category, item.Holes, item.RefineMax, item.Bound));
        Assert.Equal(new StatBonusResponse(5, 13, 0, 15, 225, 0, 14, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0), item.Bonus);
        Assert.Equal([new HonourRequirementResponse("strength", 145, true)], item.Requirements);
    }

    // 規格 honour「Weapon requirement not met」：武器的分類、孔數、精鍊上限、綁定與未達到的需求
    [Fact]
    public void BoundWeapon_WithAnUnmetRequirement()
    {
        var item = Respond(HonourExampleContent.Dagger, new HonourRequirement(BaseStat.Strength, 435, false)).Item!;

        Assert.Equal((ItemCategory.Weapon, 2, 4, true), (item.Category, item.Holes, item.RefineMax, item.Bound));
        Assert.Equal([new HonourRequirementResponse("strength", 435, false)], item.Requirements);
    }

    [Fact]
    public void Supply_HasSupplyHealthPoints()
    {
        var item = Respond(HonourExampleContent.Supply).Item!;

        Assert.Equal((ItemCategory.Consumable, ConsumableKind.Supply, 90000, 10), (item.Category, item.Consumable, item.SupplyHealthPoints, Respond(HonourExampleContent.Supply).Quantity));
        Assert.Empty(item.Requirements);
        Assert.Null(item.Elixir);
    }

    [Fact]
    public void Key_HasNoPlaceOrSeconds()
    {
        var item = Respond(HonourExampleContent.Key).Item!;

        Assert.Equal((ItemCategory.Key, true), (item.Category, item.Bound));
        Assert.False(JsonSerializer.SerializeToElement(item, JsonSerializerOptions.Web).TryGetProperty("key", out _));
    }

    [Fact]
    public void Elixir_HasKindMultiplierAndSeconds()
    {
        var item = Respond(HonourExampleContent.Elixir).Item!;

        Assert.Equal(new HonourElixirResponse(BuffKind.Attack, 1.05, 7200), item.Elixir);
    }

    [Fact]
    public void Mercenary_HasContractTerms()
    {
        var response = Respond(HonourExampleContent.Mercenary);

        Assert.Null(response.Item);
        Assert.Equal(new HonourMercenaryResponse(900, 70, 70, 100, 2), response.Mercenary);
    }
}
