namespace EndlessBattle.Domain.World;

// encounters.json 的一列：哪個地點的哪個分區、哪一隻怪、等級最低到最高。
// PlaceId 0 是全域（每個地點、每個分區都算有這一列），全域與沒有分區的地點不寫 SubPlace
public sealed record EncounterRow(int PlaceId, int? SubPlace, string MonsterId, int MinimumLevel, int MaximumLevel)
{
    public string Description => Describe(PlaceId, SubPlace, MonsterId);

    public static string Describe(int placeId, int? subPlace, string monsterId) =>
        $"遭遇（地區 {placeId}、分區 {subPlace?.ToString() ?? "無"}、怪物 {monsterId}）";
}
