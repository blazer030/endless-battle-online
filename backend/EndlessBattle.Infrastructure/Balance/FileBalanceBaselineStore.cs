using System.Text.Json;
using System.Text.Json.Serialization;
using EndlessBattle.Application.Balance;

namespace EndlessBattle.Infrastructure.Balance;

// 基準存成 repo 裡的 JSON 檔，跟著 commit 走；先寫暫存檔再換上，寫到一半不會留下壞檔
public sealed class FileBalanceBaselineStore(string path) : IBalanceBaselineStore
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true,
        Converters = { new JsonStringEnumConverter() },
    };

    public async Task<BalanceBaseline?> LoadAsync(CancellationToken cancellationToken)
    {
        if (!File.Exists(path))
        {
            return null;
        }

        await using var stream = File.OpenRead(path);
        return await JsonSerializer.DeserializeAsync<BalanceBaseline>(stream, Options, cancellationToken)
            ?? throw new InvalidDataException($"基準檔是空的：{path}");
    }

    public async Task SaveAsync(BalanceBaseline baseline, CancellationToken cancellationToken)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        var temporary = path + ".tmp";
        await File.WriteAllTextAsync(temporary, JsonSerializer.Serialize(baseline, Options) + "\n", cancellationToken);
        File.Move(temporary, path, overwrite: true);
    }
}
