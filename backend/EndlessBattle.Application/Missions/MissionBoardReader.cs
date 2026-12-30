using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Application.Missions;

// 組看板要的資料：任務紀錄、背包、攜帶中的寵物、已學的技能。只讀，不刪過期的紀錄
internal static class MissionBoardReader
{
    public static async Task<MissionBoardView> LoadAsync(
        IMissionRepository missions,
        IInventoryRepository inventory,
        IEquipmentRepository equipment,
        IPetRepository pets,
        ISkillBookRepository skillBook,
        IGameContent content,
        Character character,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var records = await missions.ListAsync(character.Id, cancellationToken);
        var state = await BagReader.LoadAsync(inventory, equipment, character.Id, cancellationToken);
        var carried = (await pets.ListAsync(character.Id, cancellationToken)).FirstOrDefault(pet => pet.Carried);
        var learned = await skillBook.ListAsync(character.Id, cancellationToken);
        return MissionBoard.Build(character, content.AllMissions, records, Delivery.Owned(state.Bag), now, carried?.MonsterId, learned, carried?.Locked ?? false);
    }
}
