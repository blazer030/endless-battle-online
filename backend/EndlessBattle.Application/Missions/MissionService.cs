using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Skills;
using EndlessBattle.Application.World;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Missions;

// 寫入型用例各是一筆交易：讀角色與紀錄 → 去掉過期與未知 → 驗證 → 以版本鎖寫入角色（接取與放棄內容不變、只遞增版本；
// 完成時一併寫入獎勵）→ 刪除過期與種類不符的紀錄 → 寫其他表。看板只讀，不刪這些紀錄
public sealed class MissionService(
    ICharacterRepository characters,
    IMissionRepository missions,
    IInventoryRepository inventory,
    IEquipmentRepository equipment,
    ISkillBookRepository skillBook,
    IPetRepository pets,
    IGameContent content,
    IClock clock,
    IRandomSourceFactory randomFactory,
    IUnitOfWork unitOfWork,
    LevelUpProficiencyService levelUpProficiency,
    IJobProficiencyRepository jobProficiencies,
    ItemSourceReader itemSources)
{
    public async Task<MissionBoardView> GetBoardAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        return await BoardAsync(character, clock.UtcNow, cancellationToken);
    }

    public Task<MissionBoardView> AcceptAsync(long accountId, string missionId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var now = clock.UtcNow;
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var records = await missions.ListAsync(character.Id, cancellationToken);
            var current = MissionBoard.Current(records, content.AllMissions, now);
            var mission = content.AllMissions.FirstOrDefault(definition => definition.Id == missionId);
            var reasons = MissionRules.CanAccept(character, mission, current);
            if (mission is null || reasons.Count > 0)
            {
                throw new InputValidationException("無法接取任務", reasons);
            }

            await LockAndRemoveStaleAsync(character, records, now, cancellationToken);
            var period = mission.Daily ? DailyMissions.PeriodOf(now) : (DateOnly?)null;
            await missions.AddAsync(character.Id, new MissionRecord(mission.Id, MissionState.Active, [], period, now, null), cancellationToken);
            return await BoardAsync(character, now, cancellationToken);
        }, cancellationToken);

    // 放棄＝刪除紀錄，之後可再接
    public Task<MissionBoardView> AbandonAsync(long accountId, string missionId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var now = clock.UtcNow;
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var records = await missions.ListAsync(character.Id, cancellationToken);
            var current = MissionBoard.Current(records, content.AllMissions, now);
            if (!current.Any(record => record.MissionId == missionId && record.State == MissionState.Active))
            {
                throw new InputValidationException("任務不在進行中", [ErrorCodes.MissionNotActive]);
            }

            await LockAndRemoveStaleAsync(character, records, now, cancellationToken);
            await missions.RemoveAsync(character.Id, missionId, cancellationToken);
            return await BoardAsync(character, now, cancellationToken);
        }, cancellationToken);

    // 驗證依序 MISSION_NOT_ACTIVE、OBJECTIVE_INCOMPLETE、ITEMS_MISSING、PET_MISSING、skillTooLow、獎勵（BAG_FULL、PETS_FULL），全部通過才寫入；
    // 寫入順序：角色（版本鎖＋獎勵）→ 過期與種類不符的紀錄 → 交付 → 獎勵道具 → 技能 → 交出的寵物 → 獎勵寵物 → 任務
    public Task<MissionCompletion> CompleteAsync(long accountId, string missionId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var now = clock.UtcNow;
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var records = await missions.ListAsync(character.Id, cancellationToken);
            var record = MissionBoard.Current(records, content.AllMissions, now)
                .FirstOrDefault(current => current.MissionId == missionId && current.State == MissionState.Active)
                ?? throw new InputValidationException("無法完成任務", [ErrorCodes.MissionNotActive]);
            var mission = content.GetMission(missionId);
            var objective = DailyMissions.Resolve(mission, character.Id, record.DailyPeriod);
            if (!MissionBoard.Ready(objective, record))
            {
                throw new InputValidationException("無法完成任務", [ErrorCodes.ObjectiveIncomplete]);
            }

            var state = await BagReader.LoadAsync(inventory, equipment, character.Id, cancellationToken);
            var delivery = Delivery.Plan(state.Bag, objective.Deliver);
            if (delivery.Missing.Count > 0)
            {
                throw new InputValidationException("無法完成任務", [ErrorCodes.ItemsMissing]);
            }

            // 交寵物要交攜帶中的那隻（PHP pe_st=0 and pe_m_id）
            var owned = await pets.ListAsync(character.Id, cancellationToken);
            Pet? deliveredPet = null;
            if (objective.DeliverPet is { } species)
            {
                deliveredPet = owned.FirstOrDefault(pet => pet.Carried);
                if (MissionRules.PetDeliveryError(species, deliveredPet?.MonsterId, deliveredPet?.Locked ?? false) is { } reason)
                {
                    throw new InputValidationException("無法完成任務", [reason]);
                }
            }

            var learned = await skillBook.ListAsync(character.Id, cancellationToken);
            if (!MissionRules.HasRequiredSkill(mission, learned))
            {
                throw new InputValidationException("無法完成任務", [ErrorCodes.SkillTooLow]);
            }

            // 獎勵經驗造成的升級給熟練度，倍率用請求當下
            var proficiencyInputs = await levelUpProficiency.ReadAsync(character, now, cancellationToken);
            var reached = await jobProficiencies.ListAsync(character.Id, cancellationToken);
            var outcome = MissionRewards.Apply(
                character, content.GetJob(character.JobId), objective, Delivery.After(state.Bag, delivery), content.GetItem, content.GetMonster, learned,
                owned.Count - (deliveredPet is null ? 0 : 1), now, randomFactory.Create(), proficiencyInputs.Proficiency, proficiencyInputs.JobExperienceMultiplier,
                proficiencyInputs.MasterySkillName,
                EquipmentBonusLoader.BonusAt(reached, state.Loadout, content));
            if (outcome.Reasons.Count > 0)
            {
                throw new InputValidationException("無法完成任務", outcome.Reasons);
            }

            var updated = await LockAndRemoveStaleAsync(outcome.Character, records, now, cancellationToken);
            await levelUpProficiency.RecordAsync(updated, outcome.LevelUps, cancellationToken);
            foreach (var entry in delivery.Updated)
            {
                await inventory.UpdateQuantityAsync(character.Id, entry.Id, entry.Quantity, cancellationToken);
            }

            foreach (var id in delivery.Removed)
            {
                await inventory.RemoveAsync(character.Id, id, cancellationToken);
            }

            foreach (var entry in outcome.UpdatedEntries)
            {
                await inventory.UpdateQuantityAsync(character.Id, entry.Id, entry.Quantity, cancellationToken);
            }

            foreach (var entry in outcome.NewEntries)
            {
                await inventory.AddAsync(character.Id, entry, cancellationToken);
            }

            if (outcome.GrantedSkill is { } skill)
            {
                await skillBook.UpsertAsync(character.Id, skill, cancellationToken);
            }

            if (deliveredPet is not null)
            {
                await pets.RemoveAsync(character.Id, deliveredPet.Id, cancellationToken);
            }

            if (outcome.NewPet is { } newPet)
            {
                await pets.AddAsync(character.Id, newPet.ToPet(), cancellationToken);
            }

            await missions.CompleteAsync(character.Id, missionId, now, cancellationToken);
            var reward = objective.Reward;
            return new MissionCompletion(
                await BoardAsync(updated, now, cancellationToken),
                mission.CompletionMessage,
                objective.Experience,
                reward.Money,
                reward.Items,
                reward.Skill,
                outcome.GrantedSkill is not null,
                outcome.LevelsGained,
                reward.Pet,
                levelUpProficiency.Report(character, outcome.LevelUps, proficiencyInputs.Proficiency));
        }, cancellationToken);

    // 交易中第一個寫入是角色版本鎖，同一角色的並行請求因版本不符收到 409；回傳寫入後的角色
    private async Task<Character> LockAndRemoveStaleAsync(
        Character character, IReadOnlyList<MissionRecord> records, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var updated = await characters.UpdateAsync(character, cancellationToken);
        foreach (var record in MissionBoard.Stale(records, content.AllMissions, now))
        {
            await missions.RemoveAsync(character.Id, record.MissionId, cancellationToken);
        }

        return updated;
    }

    private async Task<MissionBoardView> BoardAsync(Character character, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var board = await MissionBoardReader.LoadAsync(missions, inventory, equipment, pets, skillBook, content, character, now, cancellationToken);
        return board with
        {
            Sources = await SourcesAsync(board, character, cancellationToken),
            EggPlaces = EggPlaces(board),
        };
    }

    // 城鎮每次顯示都會讀任務板：沒有要交付的就不讀星數、不整理遭遇
    private async Task<IReadOnlyDictionary<string, ItemSources>> SourcesAsync(
        MissionBoardView board, Character character, CancellationToken cancellationToken)
    {
        var itemIds = board.Entries.SelectMany(entry => entry.Objective.Deliver.Select(item => item.ItemId)).Distinct().ToList();
        if (itemIds.Count == 0)
        {
            return new Dictionary<string, ItemSources>();
        }

        var finder = await itemSources.ForAsync(character, cancellationToken);
        return itemIds.ToDictionary(itemId => itemId, itemId => finder.Of(content.GetItem(itemId)));
    }

    private IReadOnlyDictionary<string, IReadOnlyList<PlaceDefinition>> EggPlaces(MissionBoardView board)
    {
        var allSpecies = board.Entries.Select(entry => entry.Objective.DeliverPet).OfType<string>().Distinct().ToList();
        if (allSpecies.Count == 0)
        {
            return new Dictionary<string, IReadOnlyList<PlaceDefinition>>();
        }

        var encounters = content.AllEncounters.Select(row => new PlaceEncounter(row, content.GetMonster(row.MonsterId))).ToList();
        return allSpecies.ToDictionary(species => species, species => EggHatching.PlacesOf(species, content.AllPlaces, encounters));
    }

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
