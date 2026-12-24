using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 釘住正式內容檔裡的原版怪物：每個地區、子地區都遇得到怪；任務怪不算在一般怪裡
public class MonsterRosterTests
{
    private static readonly JsonGameContent Content =
        JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static IEnumerable<MonsterDefinition> RegularMonsters => Content.AllMonsters.Where(monster => monster.MissionId is null);

    // 一般怪（不是任務怪）的遭遇列
    private static IEnumerable<EncounterRow> RegularRows =>
        Content.AllEncounters.Where(row => Content.GetMonster(row.MonsterId).MissionId is null);

    [Fact]
    public void Roster_CoversEveryPlace()
    {
        // 中央大陸怪物重做：加了 43 隻、移除 84 隻（規格 central-continent-monsters）
        Assert.Equal(355 + 43 - 84 + 20 - 30, RegularMonsters.Count());
        Assert.All(Content.AllMonsters, monster => Assert.False(CustomContent.IsCustom(monster.Id)));

        foreach (var place in Content.AllPlaces)
        {
            var rows = RegularRows.Where(row => row.PlaceId == place.Id).ToList();
            Assert.NotEmpty(rows);
            // 沒有子地區的地區，列不寫分區
            Assert.All(rows, row => Assert.Equal(place.HasSubPlaces, row.SubPlace is not null));
        }
    }

    [Fact]
    public void Roster_DropsReferenceKnownItems()
    {
        Assert.All(Content.AllMonsters, monster =>
        {
            Assert.Equal(monster.Drops.Count, monster.Drops.Select(drop => drop.ItemId).Distinct().Count());
            Assert.All(monster.Drops, drop =>
            {
                Assert.Contains(Content.AllItems, item => item.Id == drop.ItemId);
                Assert.True(drop.Topr >= 1, $"{monster.Id} 的掉落 {drop.ItemId} topr {drop.Topr}");
            });
        });
    }

    // 原版只有一隻全域怪：不死小白
    [Fact]
    public void Roster_HasOneGlobalMonster()
    {
        var row = Assert.Single(Content.AllEncounters, row => row.PlaceId == MonsterPool.GlobalPlaceId);
        var global = Content.GetMonster(row.MonsterId);

        Assert.Equal(("monster-192", "不死小白", 80), (global.Id, global.Name, global.Meet));
        Assert.Null(row.SubPlace);
    }

    [Fact]
    public void Roster_EverySubPlaceHasAMonster()
    {
        foreach (var place in Content.AllPlaces.Where(place => place.HasSubPlaces))
        {
            var covered = RegularRows.Where(row => row.PlaceId == place.Id).Select(row => row.SubPlace).ToHashSet();
            Assert.All(place.SubPlaces, subPlace => Assert.Contains(subPlace.Index, covered));
        }
    }

    // meet 0 的怪每次擲骰都是候選，確保每個子地區（無子地區時為地區本身）不會只剩稀有怪
    [Fact]
    public void Roster_EverySubPlaceHasAnAlwaysMeetMonster()
    {
        foreach (var place in Content.AllPlaces)
        {
            var alwaysMeet = RegularRows
                .Where(row => row.PlaceId == place.Id && Content.GetMonster(row.MonsterId).Meet == 0)
                .ToList();
            if (!place.HasSubPlaces)
            {
                Assert.NotEmpty(alwaysMeet);
                continue;
            }

            var covered = alwaysMeet.Select(row => row.SubPlace).ToHashSet();
            Assert.All(place.SubPlaces, subPlace =>
                Assert.True(covered.Contains(subPlace.Index), $"地區 {place.Id} 子地區 {subPlace.Index} 沒有 meet 0 的怪"));
        }
    }
}
