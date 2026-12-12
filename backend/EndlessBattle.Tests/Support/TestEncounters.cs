using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Support;

// 測試用的遭遇列：等級 1 到 1，打的就是怪物的原值
public static class TestEncounters
{
    // 每隻怪在 placeId 的列：怪物有列分區就每個分區一列，沒有就一列不分區
    public static PlaceEncounter[] At(int placeId, params MonsterDefinition[] monsters) =>
        monsters.SelectMany(monster => monster.SubPlaces.Count == 0
                ? [Row(monster, placeId)]
                : monster.SubPlaces.Select(subPlace => Row(monster, placeId, subPlace)))
            .ToArray();

    public static PlaceEncounter Row(MonsterDefinition monster, int placeId, int? subPlace = null, int minimumLevel = 1, int maximumLevel = 1) =>
        new(new EncounterRow(placeId, subPlace, monster.Id, minimumLevel, maximumLevel), monster);
}
