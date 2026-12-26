using System.Text.Json.Nodes;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Support;

// 測試內容的勳章兌換換成規格 honour 範例的數字：五種勳章，兌換武器、補給、鑰匙、秘藥、綜合材料與傭兵
public static class HonourExampleContent
{
    // 物理攻擊 +5%、兩小時的秘藥
    public const string Elixir = "example-exchange-elixir";
    public const string Key = "example-exchange-key";

    // 一份 10 個、回復 90,000 HP
    public const string Supply = "example-exchange-supply";

    // 花勳章甲 2，需求力量 145
    public const string Hammer = "example-exchange-hammer";

    // 花勳章甲 5
    public const string Axe = "example-exchange-axe";

    // 花勳章甲 9，需求力量 435
    public const string Dagger = "example-exchange-dagger";

    // 花勳章甲 12
    public const string Spear = "example-exchange-spear";

    // 五種勳章各 1
    public const string EveryMedal = "example-exchange-every-medal";

    // 花勳章甲、乙各 13
    public const string Mercenary = "example-exchange-mercenary";

    // 測試戰士加上力量 +10% 的職業補正
    public const string StrongWarrior = "example-strong-warrior";

    public static JsonGameContent Instance { get; } = EditedTestContent.Load(
        ("items.json", file => Add(file["items"]!, Items)),
        ("mercenaries.json", file => Add(file["mercenaries"]!, Mercenaries)),
        ("honour-shop.json", file => file["exchanges"] = JsonNode.Parse(Exchanges)),
        ("jobs.json", file => file["jobs"]!.AsArray().Add(StrongWarriorOf(file["jobs"]!.AsArray()))));

    private const string Items = """
        [
          {"id": "example-medal-c", "name": "測試勳章丙", "category": "Medal", "price": 0, "shopLevel": 1, "shopSellable": false},
          {"id": "example-medal-d", "name": "測試勳章丁", "category": "Medal", "price": 0, "shopLevel": 1, "shopSellable": false},
          {"id": "example-medal-e", "name": "測試勳章戊", "category": "Medal", "price": 0, "shopLevel": 1, "shopSellable": false},
          {"id": "example-hammer", "name": "測試石槌", "category": "Weapon", "bonus": {"strength": 5, "intelligence": 13, "spirit": 15, "physicalAttack": 225, "physicalArmor": 14, "magicArmor": 16}, "requires": {"strength": 145}, "holes": 2, "refineMax": 5, "price": 6, "shopLevel": 1, "shopSellable": false, "bound": true},
          {"id": "example-dagger", "name": "測試短刃", "category": "Weapon", "bonus": {"physicalAttack": 440}, "requires": {"strength": 435}, "holes": 2, "refineMax": 4, "price": 6, "shopLevel": 1, "shopSellable": false, "bound": true},
          {"id": "example-supply", "name": "測試大回復劑", "category": "Consumable", "consumable": "Supply", "supplyHealthPoints": 90000, "price": 8, "shopLevel": 1, "shopSellable": false},
          {"id": "example-key", "name": "測試綁定鑰匙", "category": "Key", "price": 8, "shopLevel": 1, "shopSellable": false, "bound": true},
          {"id": "example-elixir", "name": "測試神力秘藥", "category": "Consumable", "consumable": "Elixir", "price": 8, "shopLevel": 1, "shopSellable": false, "elixir": {"kind": "Attack", "multiplier": 1.05, "seconds": 7200}}
        ]
        """;

    private const string Mercenaries = """
        [{"id": "example-mercenary", "name": "C級傭兵", "price": null, "fights": 900, "moneyPercent": 70, "dropPercent": 70, "experiencePercent": 100, "deathCost": 2}]
        """;

    private const string Exchanges = $$"""
        [
          {"id": "{{Mercenary}}", "mercenaryId": "example-mercenary", "quantity": 1, "cost": [{"itemId": "test-medal-a", "quantity": 13}, {"itemId": "test-medal-b", "quantity": 13}]},
          {"id": "{{Hammer}}", "itemId": "example-hammer", "quantity": 1, "cost": [{"itemId": "test-medal-a", "quantity": 2}]},
          {"id": "{{Axe}}", "itemId": "test-axe", "quantity": 1, "cost": [{"itemId": "test-medal-a", "quantity": 5}]},
          {"id": "{{Dagger}}", "itemId": "example-dagger", "quantity": 1, "cost": [{"itemId": "test-medal-a", "quantity": 9}]},
          {"id": "{{Spear}}", "itemId": "test-great-sword", "quantity": 1, "cost": [{"itemId": "test-medal-a", "quantity": 12}]},
          {"id": "{{Key}}", "itemId": "example-key", "quantity": 1, "cost": [{"itemId": "test-medal-b", "quantity": 3}]},
          {"id": "{{Supply}}", "itemId": "example-supply", "quantity": 10, "cost": [{"itemId": "example-medal-e", "quantity": 1}]},
          {"id": "{{Elixir}}", "itemId": "example-elixir", "quantity": 1, "cost": [{"itemId": "example-medal-e", "quantity": 6}]},
          {"id": "{{EveryMedal}}", "itemId": "test-ore", "quantity": 3, "cost": [{"itemId": "test-medal-a", "quantity": 1}, {"itemId": "test-medal-b", "quantity": 1}, {"itemId": "example-medal-c", "quantity": 1}, {"itemId": "example-medal-d", "quantity": 1}, {"itemId": "example-medal-e", "quantity": 1}]}
        ]
        """;

    private static void Add(JsonNode list, string entries)
    {
        foreach (var entry in JsonNode.Parse(entries)!.AsArray())
        {
            list.AsArray().Add(entry!.DeepClone());
        }
    }

    private static JsonNode StrongWarriorOf(JsonArray jobs)
    {
        var warrior = jobs.Single(job => (string?)job!["id"] == "warrior")!.DeepClone();
        warrior["id"] = StrongWarrior;
        warrior.AsObject().Remove("masterySkillId");
        warrior["bonuses"] = JsonNode.Parse("""[{"target": "Strength", "kind": "Percent", "value": 10}]""");
        return warrior;
    }
}
