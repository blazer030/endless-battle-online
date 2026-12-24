using System.Text.Json.Nodes;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Support;

// 測試內容加上三個交付任務，形狀照原版的 mission-1、mission-3、mission-259（正式內容已沒有任務，規格 magic-kingdom-monsters「The official content has no mission」）
public static class DeliveryMissionContent
{
    // Lv 20，交 1 個 test-ore 得 1 個 safe-refine-stone，有完成訊息
    public const string WithMessage = "test-delivery-with-message";

    // 同上，完成訊息是空字串
    public const string WithoutMessage = "test-delivery-without-message";

    // 要戰士、Lv 900，交 2 本 item-1859（心得書現在是材料），沒有報酬
    public const string TwoBooks = "test-delivery-two-books";

    public static JsonGameContent Load() => EditedTestContent.Load(("missions.json", file =>
    {
        var missions = file["missions"]!.AsArray();
        foreach (var mission in new[]
                 {
                     $$"""{ "id": "{{WithMessage}}", "giver": "村長", "title": "製作漁網", "description": "說明", "completionMessage": "感謝您的努力", "level": 20, "placeId": 1, "daily": false, "deliver": [{ "itemId": "test-ore", "quantity": 1 }], "rewards": { "money": 0, "items": [{ "itemId": "safe-refine-stone", "quantity": 1 }] } }""",
                     $$"""{ "id": "{{WithoutMessage}}", "giver": "村長", "title": "收集", "description": "說明", "completionMessage": "", "level": 20, "placeId": 1, "daily": false, "deliver": [{ "itemId": "test-ore", "quantity": 1 }], "rewards": { "money": 0 } }""",
                     $$"""{ "id": "{{TwoBooks}}", "giver": "技能大師", "title": "修煉", "description": "說明", "completionMessage": "", "level": 900, "placeId": 1, "daily": false, "deliver": [{ "itemId": "item-1859", "quantity": 2 }], "requirements": { "jobId": "warrior" }, "rewards": { "money": 0 } }""",
                 })
        {
            missions.Add(JsonNode.Parse(mission));
        }
    }));
}
