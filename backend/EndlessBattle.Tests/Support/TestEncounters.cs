using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Support;

// 測試用的遭遇列：等級 1 到 1，打的就是怪物的原值
public static class TestEncounters
{
    // 每隻怪在 placeId 一列，不分區
    public static PlaceEncounter[] At(int placeId, params MonsterDefinition[] monsters) =>
        monsters.Select(monster => Row(monster, placeId)).ToArray();

    public static PlaceEncounter Row(MonsterDefinition monster, int placeId, int? subPlace = null, int minimumLevel = 1, int maximumLevel = 1) =>
        new(new EncounterRow(placeId, subPlace, monster.Id, minimumLevel, maximumLevel), monster);
}
