using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Items;

// 使用道具時需要的狀態：目前職業（升級成長）、寵物數（只有寵物蛋會看）、全部道具（寶箱的候選）、
// EggEncounters 是寵物蛋的地點遭遇列（照列的順序，同一隻怪可重複）；
// Proficiency 是現職目前的熟練度、JobExperienceMultiplier 是請求當下的 JobExperience 倍率（膠囊升級給熟練度用）；
// EquipmentAt 是某個角色狀態與現職熟練度下的裝備加成（膠囊升級回滿用）
public sealed record UseContext(
    Character Character, JobDefinition Job, int PetCount, IReadOnlyList<ItemDefinition> AllItems, IReadOnlyList<EggEncounter> EggEncounters,
    long Proficiency, double JobExperienceMultiplier, string? MasterySkillName, Func<Character, long, EquipmentBonus> EquipmentAt);

// 蛋的地點的一條遭遇列：怪與遇到的等級範圍
public sealed record EggEncounter(MonsterDefinition Monster, int MinimumLevel, int MaximumLevel);

// GrantedItemIds 依抽出順序、各 1 個；Pet 放獸欄；Buff 以同種覆蓋寫入
public sealed record UseOutcome(
    Character Character, IReadOnlyList<string> GrantedItemIds, CapturedPet? Pet, int LevelsGained, CharacterBuff? Buff = null)
{
    // 經驗膠囊造成的升級，依序；沒升級是空清單
    public IReadOnlyList<LevelUpEvent> LevelUps { get; init; } = [];
}

public static class ConsumableUse
{
    // 魔石寶箱 rand(1,100)：≤ 60 等級 1、61～90 等級 2、91～100 等級 3
    private const int ClassOneMax = 60, ClassTwoMax = 90;

    // 原因代碼：NOT_USABLE（補給品、背包擴充券、裝備、材料等不能從背包直接使用）、PETS_FULL（寵物蛋）
    public static IReadOnlyList<string> CanUse(UseContext context, ItemDefinition item) => item.Consumable switch
    {
        ConsumableKind.StatPotion => [],
        ConsumableKind.StoneBox or ConsumableKind.RefineBox or ConsumableKind.ExperienceCapsule
            or ConsumableKind.Elixir => [],
        ConsumableKind.PetEgg => context.PetCount >= PetRules.MaxPets ? [ErrorCodes.PetsFull] : [],
        _ => [ErrorCodes.NotUsable],
    };

    // 會改變角色或戰鬥倍率的道具：使用前要先把經過的時間以使用前的狀態結算，新效果不回溯到未結算的戰鬥
    public static bool SettlesFirst(ConsumableKind kind) =>
        kind is ConsumableKind.ExperienceCapsule or ConsumableKind.StatPotion or ConsumableKind.Elixir;

    // 呼叫前先以 CanUse 確認可用
    public static UseOutcome Apply(UseContext context, ItemDefinition item, DateTimeOffset now, IRandomSource random)
    {
        var character = context.Character;
        return item.Consumable switch
        {
            // 能力加到基礎能力，HP 上限加到基礎 HP 上限
            ConsumableKind.StatPotion => Changed(character with
            {
                Base = item.Bonus.AddTo(character.Base),
                BaseMaxHealthPoints = character.BaseMaxHealthPoints + item.Bonus.MaxHealthPoints,
            }),
            ConsumableKind.StoneBox => Granted(character, OpenStoneBox(context.AllItems, item.Amount, random)),
            ConsumableKind.RefineBox => Granted(character, [OpenRefineBox(context.AllItems, item, random)]),
            ConsumableKind.PetEgg => new UseOutcome(character, [], Hatch(context.EggEncounters, now, random), 0),
            ConsumableKind.ExperienceCapsule => GainExperience(context, item.Amount, random),
            ConsumableKind.Elixir when item.Elixir is { } elixir => new UseOutcome(character, [], null, 0, Buffs.Start(item.Id, elixir, now)),
            _ => throw new InvalidOperationException($"道具 {item.Id} 不能使用"),
        };
    }

    // 這個寶箱開不開得出這件道具：魔石寶箱開出 BoxClass ≥ 1 的魔石，精鍊寶盒開出等級等於 Amount 的精鍊石；其他道具開不出東西
    public static bool Gives(ItemDefinition box, ItemDefinition item) => box.Consumable switch
    {
        ConsumableKind.StoneBox => item.Stone is { BoxClass: >= 1 },
        ConsumableKind.RefineBox => item.Refine?.Level == box.Amount,
        _ => false,
    };

    // 魔石寶箱開箱前的檢查（擲骰前呼叫，拒絕時不揭露結果）：寶箱能開出的魔石（BoxClass ≥ 1，等級 3 的候選池涵蓋等級 1、2）中，
    // 疊不上既有同種、數量未滿 StackLimit 的種類數 N；開出的魔石互不重複、各 1 顆，最壞情況需要 min(開出數量, N) 個新格子。
    // stoneBag 是背包裡魔石分類的道具
    public static bool StoneBoxFits(UseContext context, ItemDefinition box, IReadOnlyList<InventoryEntry> stoneBag)
    {
        var needsNewSlot = context.AllItems
            .Where(item => Gives(box, item))
            .Count(stone => !stoneBag.Any(entry => entry.ItemId == stone.Id && !entry.IsEnhanced() && entry.Quantity < InventoryRules.StackLimit));
        var freeSlots = InventoryRules.Capacity(ItemCategory.Stone, context.Character.BagExpansions) - stoneBag.Count;
        return Math.Min(box.Amount, needsNewSlot) <= freeSlots;
    }

    private static UseOutcome Changed(Character character) => new(character, [], null, 0);

    private static UseOutcome Granted(Character character, IReadOnlyList<string> itemIds) => new(character, itemIds, null, 0);

    // 先擲等級，候選是 BoxClass 在 1～等級的魔石（依內容順序），逐顆 NextInt(剩餘數) 抽出並移除，不重複
    private static List<string> OpenStoneBox(IReadOnlyList<ItemDefinition> items, int count, IRandomSource random)
    {
        var roll = PhpRandom.Between(random, 1, 100);
        var boxClass = roll <= ClassOneMax ? 1 : roll <= ClassTwoMax ? 2 : 3;
        var candidates = items.Where(item => item.Stone is { BoxClass: >= 1 } stone && stone.BoxClass <= boxClass).ToList();
        var drawn = new List<string>();
        while (drawn.Count < count && candidates.Count > 0)
        {
            var index = random.NextInt(candidates.Count);
            drawn.Add(candidates[index].Id);
            candidates.RemoveAt(index);
        }

        return drawn;
    }

    private static string OpenRefineBox(IReadOnlyList<ItemDefinition> items, ItemDefinition box, IRandomSource random)
    {
        var candidates = items.Where(item => Gives(box, item)).ToList();
        return candidates[random.NextInt(candidates.Count)].Id;
    }

    // 物種照孵化規則（EggHatching）選；等級在這個地點列了該物種的遭遇列裡，最低的下限到最高的上限之間均勻擲；再擲個性。
    // 蛋的 amount 不讀（規格 region-eggs「An egg hatches a monster of its place by rarity」）
    private static CapturedPet Hatch(IReadOnlyList<EggEncounter> encounters, DateTimeOffset now, IRandomSource random)
    {
        var species = EggHatching.Choose([.. encounters.Select(row => row.Monster)], random);
        var rows = encounters.Where(row => row.Monster.Id == species.Id).ToList();
        var level = PhpRandom.Between(random, rows.Min(row => row.MinimumLevel), rows.Max(row => row.MaximumLevel));
        return PetCapture.NewPet(species, level, PetCapture.HatchedIntimacy, now, random);
    }

    // 加經驗後立刻升級
    private static UseOutcome GainExperience(UseContext context, int experience, IRandomSource random)
    {
        var levelUp = LevelUp.Apply(context.Character with { Experience = context.Character.Experience + experience }, context.Job, context.EquipmentAt, random, atSeconds: 0, context.Proficiency, context.JobExperienceMultiplier,
            context.MasterySkillName);
        return new UseOutcome(levelUp.Character, [], null, levelUp.Events.Count) { LevelUps = levelUp.Events };
    }
}
