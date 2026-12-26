using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Application.Missions;

// 冒險頁不打任務板的 API，手邊委託的現況跟著結算的回應給；內容與任務板同一套算法（用回傳的 Active）
public sealed class ActiveMissionsReader(
    IMissionRepository missions,
    IInventoryRepository inventory,
    IEquipmentRepository equipment,
    IPetRepository pets,
    ISkillBookRepository skillBook,
    IGameContent content,
    IClock clock)
{
    // character 是請求完成後的角色
    public Task<MissionBoardView> ReadAsync(Character character, CancellationToken cancellationToken) =>
        MissionBoardReader.LoadAsync(missions, inventory, equipment, pets, skillBook, content, character, clock.UtcNow, cancellationToken);
}
