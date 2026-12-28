using System.Text.Json.Nodes;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Support;

// 複製一份測試內容、改幾個檔案的 JSON 再載入
public static class EditedTestContent
{
    private static readonly string TestContentDirectory = Path.Combine(AppContext.BaseDirectory, "TestContent");

    public static JsonGameContent Load(params (string File, Action<JsonNode> Edit)[] edits) => Use(JsonGameContent.Load, edits);

    public static GameContentException Rejected(params (string File, Action<JsonNode> Edit)[] edits) =>
        Use(directory => Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)), edits);

    // 改測試大陸（central）這個大區
    public static (string File, Action<JsonNode> Edit) Central(Action<JsonNode> edit) =>
        ("world.json", world => edit(world["areas"]!.AsArray().Single(area => area!["id"]!.GetValue<string>() == "central")!));

    // 測試禁區（只有 test-wraith 遇得到）換成不公開的大區 hidden
    public static (string File, Action<JsonNode> Edit) HiddenArea { get; } = ("world.json", world =>
    {
        var area = world["areas"]!.AsArray().Single(area => area!["id"]!.GetValue<string>() == "restricted")!;
        (area["id"], area["published"]) = ("hidden", false);
    });

    private static T Use<T>(Func<string, T> use, (string File, Action<JsonNode> Edit)[] edits)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(TestContentDirectory))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            foreach (var (file, edit) in edits)
            {
                var path = Path.Combine(directory.FullName, file);
                var node = JsonNode.Parse(File.ReadAllText(path))!;
                edit(node);
                File.WriteAllText(path, node.ToJsonString());
            }

            return use(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }
}
