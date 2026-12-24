using System.Numerics;
using System.Text.Json;
using EndlessBattle.Domain.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 重做地點時移除的舊一般怪與掉落 [道具, dropRarity]，照移除前 monsters.json 的順序凍結；只看非裝備掉落（裝備不再有掉落來源，規格 equipment-drops）
internal sealed record OldMonster(string Id, JsonElement[][] Drops)
{
    public IEnumerable<(string ItemId, int Rarity)> DropsWhere(Func<string, bool> kept) =>
        Drops.Select(drop => (drop[0].GetString()!, drop[1].GetInt32())).Where(drop => kept(drop.Item1));
}

// Merged 的掉落併進地點的掉落表；MovedToRare 的掉落改由新稀有怪帶
internal sealed record OldPlace(OldMonster[] Merged, OldMonster[] MovedToRare)
{
    public IEnumerable<OldMonster> All => Merged.Concat(MovedToRare);

    // 道具照首次出現的順序，一種道具一筆
    public IEnumerable<DropEntry> MergedDrops(Func<string, bool> kept) =>
        Merged.SelectMany(monster => monster.DropsWhere(kept)).GroupBy(drop => drop.ItemId)
            .Select(group => new DropEntry(group.Key, MergedRarity(Merged.Length, [.. group.Select(drop => drop.Rarity)])));

    // N ÷ Σ(1 ÷ dropRarity)，四捨五入（.5 進位）；用整數分數算，不受浮點誤差影響
    private static int MergedRarity(int monsterCount, IReadOnlyCollection<int> rarities)
    {
        var product = rarities.Aggregate(BigInteger.One, (total, rarity) => total * rarity);
        var numerator = monsterCount * product;
        var denominator = rarities.Aggregate(BigInteger.Zero, (total, rarity) => total + (product / rarity));
        return (int)(((2 * numerator) + denominator) / (2 * denominator));
    }

    public static Dictionary<int, OldPlace> Load(string fileName) => JsonSerializer.Deserialize<Dictionary<int, OldPlace>>(
        File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "EndlessBattle.Tests/Content", fileName)), JsonSerializerOptions.Web)!;
}
