using EndlessBattle.Application.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 規格 public-game-data「Public item data for the information page」
public class InfoItemServiceTests
{
    // 規格「A recipe that requires a mission」
    [Fact]
    public void A_recipe_names_the_mission_it_requires()
    {
        var sword = new InfoItemService(EditedTestContent.Load()).GetAll().Single(item => item.Item.Id == "test-sword");

        Assert.Equal(
            [("test-forge-sword", null), ("test-forge-locked", "測試討伐")],
            sword.Sources.Recipes.Select(source => (source.Recipe.Id, source.RequiredMissionTitle)));
    }
}
