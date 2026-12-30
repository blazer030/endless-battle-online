using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Items;
using EndlessBattle.Application.Mercenaries;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Rest;
using EndlessBattle.Application.Skills;
using EndlessBattle.Application.World;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Adventure;

public sealed class AdventureService(
    ICharacterRepository characters,
    IJobProficiencyRepository proficiencies,
    ISkillBookRepository skillBook,
    ISkillLoadoutRepository loadout,
    IInventoryRepository inventory,
    IEquipmentRepository equipment,
    IMissionRepository missions,
    IPetRepository pets,
    IMercenaryRepository mercenaries,
    IBuffRepository buffs,
    ILodgingRepository lodgings,
    IAreaStarsRepository areaStars,
    IGameContent content,
    IClock clock,
    IRandomSourceFactory randomFactory,
    IUnitOfWork unitOfWork)
{
    // 看著的玩家要的推進：先結算沒在看的時間，等待已過、在這裡能打時，在請求當下開一次遭遇
    public Task<AdvanceResult> AdvanceAsync(long accountId, CancellationToken cancellationToken) =>
        SettleAsync(accountId, opensEncounter: true, startsAdventure: true, double.PositiveInfinity, cancellationToken);

    // 進冒險頁、回到前景：只結算沒在看的時間、不開遭遇，一次最多一段；角色的第一次進場從這一刻開始算
    public Task<AdvanceResult> EnterAsync(long accountId, CancellationToken cancellationToken) =>
        SettleAsync(accountId, opensEncounter: false, startsAdventure: true, AdventureSimulator.MaxSettledSecondsPerPass, cancellationToken);

    // 移動、改設定、用道具、換技能前的先結算：只結算沒在看的時間、不開遭遇；還沒進過冒險頁的角色什麼都不結算
    public Task<AdvanceResult> SettleAsync(long accountId, CancellationToken cancellationToken) =>
        SettleAsync(accountId, opensEncounter: false, startsAdventure: false, double.PositiveInfinity, cancellationToken);

    private Task<AdvanceResult> SettleAsync(long accountId, bool opensEncounter, bool startsAdventure, double maxSeconds, CancellationToken cancellationToken) =>
        SettlePassAsync(accountId, clock.UtcNow, opensEncounter, startsAdventure, maxSeconds, cancellationToken);

    // 一段結算：重新讀角色，從結算點算到 now（最多 maxSeconds 秒），自己一個交易存下；沒補到底時不開遭遇、不捨棄。
    // 讀取與模擬（純 CPU）都在寫入之前，交易裡只有寫入：角色的版本更新是第一個寫入，
    // 同一角色的並行請求會在這一列上排隊；模擬依據的狀態若已過期，版本不符而 409。
    // 喝密藥時在外層交易內呼叫：外層在此之前沒有寫入、不持有列鎖，在交易內模擬不會延長鎖
    private async Task<AdvanceResult> SettlePassAsync(
        long accountId, DateTimeOffset now, bool opensEncounter, bool startsAdventure, double maxSeconds, CancellationToken cancellationToken)
    {
        var character = await characters.FindByAccountAsync(accountId, cancellationToken)
            ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);

        // 穿著的裝備、戰鬥能力用的等級獎勵與已練滿的奧義在一次推進中不變，只讀一次；
        // 裝備有效與否升級後會變，照當下的角色與熟練度判定（回滿要含新達到的等級獎勵，規格 character-stats）
        var equipped = await equipment.GetAsync(character.Id, cancellationToken);
        var startingProficiency = await proficiencies.ListAsync(character.Id, cancellationToken);
        var levelBonuses = ReachedLevelBonuses.Of(startingProficiency, content.GetJob);
        var mastered = MasterySkill.Mastered(startingProficiency, content.GetJob);
        var jobProficiency = startingProficiency.FirstOrDefault(entry => entry.JobId == character.JobId)?.Proficiency ?? 0;
        var bonusAt = EquipmentBonusLoader.BonusAt(startingProficiency, equipped, content);
        var bonus = bonusAt(character, jobProficiency);
        // 這次結算的離開上限從上一次玩家請求算起，之後的從這一次算起
        var lastSeenBefore = character.LastSeenAt;
        var awayLimit = character.AwayLimit;
        var beyondLimit = now > awayLimit;
        character = character with { LastSeenAt = now };
        // 還沒送過冒險請求：其他先結算的呼叫端什麼都不結算、不寫；冒險請求從現在開始算，之前的時間不結算
        var starts = character.AwaitingFirstEntry;
        if (starts)
        {
            if (!startsAdventure)
            {
                await characters.StoreLastSeenAsync(character.Id, now, cancellationToken);
                return new AdvanceResult(now, [], AdvanceSummary.Empty, EventsCoverAll: true, character,
                    await proficiencies.ListAsync(character.Id, cancellationToken), bonus, OfflineReport.Nothing(0, character.Level));
            }

            character = character.StartAdventure(now);
            awayLimit = character.AwayLimit;
            beyondLimit = false;
        }

        // 離開秒數取整秒、不小於 0，不受模擬上限影響
        var awaySeconds = (long)Math.Max(0, Math.Floor((now - character.LastSettledAt).TotalSeconds));

        // 內容移除了目前地區：送回起始地區，那段時間不模擬
        if (PlaceRecovery.Relocate(character, content.AllPlaces.Select(place => place.Id), content.StartingPlaceId, content.StartingSubPlace, now) is { } relocated)
        {
            var saved = await unitOfWork.RunAsync(cancellationToken => characters.UpdateAsync(relocated, cancellationToken), cancellationToken);
            return new AdvanceResult(now, [], AdvanceSummary.Empty, EventsCoverAll: true, saved,
                await proficiencies.ListAsync(character.Id, cancellationToken), bonus, OfflineReport.Nothing(awaySeconds, character.Level));
        }

        // 沒在看的時間從離線開打的時刻算起，最多結算到離開上限，也不超過這一段的長度；上限之後到現在的時間捨棄
        var from = AdventureWait.IdleStart(character.LastSettledAt, character.SavedWait);
        var settleUntil = beyondLimit ? awayLimit : now;
        var reachesEnd = (settleUntil - character.LastSettledAt).TotalSeconds <= maxSeconds;
        if (!reachesEnd)
        {
            settleUntil = character.LastSettledAt.AddSeconds(maxSeconds);
            // 補到離開上限之前不動最後一次玩家請求的時刻，上限才不會跟著往後移
            character = beyondLimit ? character with { LastSeenAt = lastSeenBefore } : character;
        }

        var idleUntil = settleUntil > from ? settleUntil : from;
        var discards = beyondLimit && reachesEnd;
        var openAt = opensEncounter && reachesEnd ? now : (DateTimeOffset?)null;

        // 沒有沒在看的時間可結算、也開不了遭遇時，只存最後一次玩家請求的時刻
        var settlesIdleTime = idleUntil > from;
        var opens = openAt is { } at && at >= character.LastSettledAt;
        if (!settlesIdleTime && !opens && !(discards && character.LastSettledAt < now))
        {
            // 第一次進場沒有東西可結算時，照樣把開始的結算點寫進去（同一次角色更新、同一個版本鎖）
            if (starts)
            {
                character = await unitOfWork.RunAsync(cancellationToken => characters.UpdateAsync(character, cancellationToken), cancellationToken);
            }
            else
            {
                await characters.StoreLastSeenAsync(character.Id, now, cancellationToken);
            }

            return new AdvanceResult(now, [], AdvanceSummary.Empty, EventsCoverAll: true, character,
                await proficiencies.ListAsync(character.Id, cancellationToken), bonus, OfflineReport.Nothing(0, character.Level));
        }

        var stars = await areaStars.ListAsync(character.Id, cancellationToken);
        // 任務板的任務與各大區下一顆星的解放任務，用同一套規則累計擊殺
        IReadOnlyList<ActiveMission> tracked =
        [
            .. KillCounter.Track(
                await missions.ListAsync(character.Id, cancellationToken), content.AllMissions, character.Id, await skillBook.ListAsync(character.Id, cancellationToken)),
            .. LiberationTracker.Track(content.AllAreas, stars),
        ];
        var ownedPets = await pets.ListAsync(character.Id, cancellationToken);
        var bag = BagReader.BagOf(await inventory.ListAsync(character.Id, cancellationToken), equipped);
        var potions = BagPotions.Of(character.Settings, bag, content);
        var carriedPet = ownedPets.FirstOrDefault(pet => pet.Carried);
        // 戰鬥用的寵物由物種、等級、親密度現算；物種已從內容移除時當作沒帶寵物
        var species = carriedPet is null ? null : content.AllMonsters.FirstOrDefault(monster => monster.Id == carriedPet.MonsterId);
        var carried = carriedPet is null || species is null ? null : new CarriedPet(carriedPet, species);
        var contract = await mercenaries.FindAsync(character.Id, cancellationToken);
        var job = content.GetJob(character.JobId);
        var skillsAt = await EquippedSkills.LoadAtAsync(loadout, skillBook, content, character, startingProficiency, mastered, equipped, cancellationToken);
        var characterBuffs = await buffs.ListAsync(character.Id, cancellationToken);
        // 看著時沒在看的起點常在現在之後，現在開的那一場（與傭兵到現在的戰鬥）也要查到入住
        var lodgingFrom = from < now ? from : now;
        var lodging = Inn.ToBuffs(await lodgings.ListEndingAfterAsync(character.Id, lodgingFrom, cancellationToken), content.Inn);
        cancellationToken.ThrowIfCancellationRequested();
        var random = randomFactory.Create();
        var masterySkillName = MasterySkillNames.Of(content, job);

        // 傭兵的時間軸先結算，角色從傭兵帶回的經驗、等級與任務進度接著冒險；沒有出擊中的傭兵時不擲任何骰。
        // 內容裡已經沒有這位傭兵或這個地區時不結算
        var mercenaryRun = contract is { Fighting: true, PlaceId: { } placeId }
            && content.AllMercenaries.FirstOrDefault(mercenary => mercenary.Id == contract.MercenaryId) is { } mercenary
            && content.AllPlaces.Any(place => place.Id == placeId)
                ? MercenarySimulator.Run(
                    character, job, levelBonuses, contract, mercenary, content.EncountersOf(placeId), skillsAt(character, jobProficiency), bonus, carried, tracked, settleUntil, random, jobProficiency, masterySkillName, characterBuffs,
                    lodging, ConditionsOf(placeId, stars), bonusAt, skillsAt)
                : null;
        // 同一次結算先跑傭兵：冒險從原值加上傭兵升級給的熟練度開始，兩條時間軸合計封頂
        var afterMercenary = mercenaryRun?.Character ?? character;
        var proficiencyAfterMercenary = jobProficiency + (mercenaryRun?.Proficiency ?? 0);
        var run = AdventureSimulator.Settle(
            afterMercenary,
            job,
            levelBonuses,
            content.EncountersOf(character.PlaceId),
            content.GetItem,
            skillsAt(afterMercenary, proficiencyAfterMercenary),
            character.LastSettledAt,
            from,
            idleUntil,
            openAt,
            random,
            proficiencyAfterMercenary,
            masterySkillName,
            bonusAt(afterMercenary, proficiencyAfterMercenary),
            potions,
            mercenaryRun?.Missions ?? tracked,
            new AdventureCompanions(carried, ownedPets.Count),
            characterBuffs,
            lodging,
            ConditionsOf(character.PlaceId, stars),
            bonusAt,
            skillsAt);
        var mercenaryDrops = mercenaryRun?.DroppedItemIds ?? [];

        // 勝場算進攜帶中的寵物（傭兵戰鬥不算）；每次推進最多結算一次飢餓（同 WOG 的線上心跳），接在模擬之後擲骰
        var afterRun = run.CarriedPet ?? carriedPet;
        var hungryPet = afterRun is null ? null : PetCare.Hunger(afterRun, now, random);

        // 上限之後還有時間沒有被最後一場佔用、或已經在現在開了一場，就是捨棄了一段；
        // 沒開遭遇時結算點移到現在、不留等待，傭兵也從現在之後的格點接著打
        var opened = run.Events.Count > 0;
        var readyAt = run.ReadyAt ?? character.LastSettledAt;
        var capped = discards && (opened || readyAt < now);
        var savedWait = run.ClosingWait is null ? character.SavedWait : SavedWait.From(run.ClosingWait);
        if (capped && !opened)
        {
            readyAt = now;
            savedWait = SavedWait.None;
        }

        var contractAfter = mercenaryRun is null ? contract : mercenaryRun.Contract;
        if (capped)
        {
            contractAfter = contractAfter?.SkipTo(now);
        }

        // 模擬算完的一定存下，不管請求是不是已經被取消：丟掉的話重試又從頭算，永遠補不完
        return await unitOfWork.RunAsync(async cancellationToken =>
        {
            // 結算到看著時最早能開下一場的時刻（最後一段等待開始＋基本秒數），可能在現在之後也可能已過。
            // 一起存下整段結算最後的等待（沒有輸出事件的也算）
            var updated = await characters.UpdateAsync(
                run.Character with
                {
                    LastSettledAt = readyAt,
                    SavedWait = savedWait,
                },
                cancellationToken);

            // 角色以版本檢查寫入成功後才記熟練度，衝突的推進不會重複累加。
            // 模擬時已逐級封頂；寫入時用列鎖內讀到的現值再封一次當保險
            var gains = MergeJobGains(job.Id, mercenaryRun?.Proficiency ?? 0, run.JobGains);
            var current = gains.Count == 0 ? [] : await proficiencies.ListAsync(updated.Id, cancellationToken);
            foreach (var gain in gains)
            {
                var points = current.FirstOrDefault(entry => entry.JobId == gain.JobId)?.Proficiency ?? 0;
                var proficiencyGain = ProficiencyLevel.Gain(points, gain.Proficiency, content.GetJob(gain.JobId).ProficiencyLevelCosts);
                await proficiencies.AddAsync(updated.Id, gain.JobId, proficiencyGain, cancellationToken);
            }

            // 任務進度同樣在角色寫入成功後；推進期間被放棄（刪除）的任務因角色版本已變而 409，不會寫回
            await StoreMissionProgressAsync(updated.Id, tracked, run.Missions, stars, cancellationToken);

            // 喝掉的先從背包扣，空出來的格子這次的掉落就能用；這次掉的藥水下次結算才喝得到
            var taken = BagPotions.Taken(bag, potions, run.Potions);
            if (taken.Count > 0)
            {
                await inventory.SetQuantitiesAsync(updated.Id, taken, cancellationToken);
            }

            var drops = await StoreDropsAsync(updated, run, mercenaryDrops, cancellationToken);

            if (hungryPet is not null && !ReferenceEquals(hungryPet, carriedPet))
            {
                await pets.UpdateAsync(updated.Id, hungryPet, cancellationToken);
            }

            var report = await StoreMercenaryAsync(updated.Id, contract, contractAfter, mercenaryRun, cancellationToken);
            // 傭兵先結算，升級回報依時間順序接上冒險的升級；熟練度從結算開始時現職的熟練度算起
            var levelUp = LevelUpReport.From(
                [.. mercenaryRun?.LevelUps ?? [], .. run.LevelUps], character.Level, job, jobProficiency, skillId => content.GetSkill(skillId).Name);
            // 摘要的熟練度含傭兵戰鬥造成的升級（規格 adventure-catch-up）
            return new AdvanceResult(now, drops.Events, run.Summary with { Drops = drops.Accepted, Proficiency = run.Summary.Proficiency + (mercenaryRun?.Proficiency ?? 0) }, run.EventsCoverAll, updated,
                await proficiencies.ListAsync(updated.Id, cancellationToken), bonusAt(updated, jobProficiency + gains.Sum(gain => gain.Proficiency)), new OfflineReport(awaySeconds, capped, character.Level, drops.Items, drops.Discarded, AdvancedMissions(tracked, run.Missions)), report)
            {
                LevelUp = levelUp,
            };
        }, CancellationToken.None);
    }

    // 兩條時間軸都是同一個職業，熟練度合併成一筆寫入
    private static IReadOnlyList<JobGain> MergeJobGains(string jobId, long mercenaryProficiency, IReadOnlyList<JobGain> adventure)
    {
        if (mercenaryProficiency == 0)
        {
            return adventure;
        }

        var proficiency = mercenaryProficiency + adventure.Sum(gain => gain.Proficiency);
        return [new JobGain(jobId, proficiency)];
    }

    // 合約在所有寫入之後；次數用完就刪除。下一場還沒到（合約沒變）時不寫也不回報，只跳過捨棄的時間時不回報
    private async Task<MercenaryReport?> StoreMercenaryAsync(
        long characterId, MercenaryContract? before, MercenaryContract? after, MercenaryRun? run, CancellationToken cancellationToken)
    {
        if (before is null || after == before)
        {
            return null;
        }

        if (after is null)
        {
            await mercenaries.RemoveAsync(characterId, cancellationToken);
        }
        else
        {
            await mercenaries.UpdateAsync(characterId, after, cancellationToken);
        }

        if (run is null || run.Contract == before)
        {
            return null;
        }

        return new MercenaryReport(
            before.Name,
            run.Fights,
            run.Fights.Sum(fight => fight.Experience),
            run.Fights.Sum(fight => fight.Money),
            run.LevelsGained,
            run.Contract?.Remaining ?? 0,
            Dismissed: run.Contract is null);
    }

    // 結算前後比對，擊殺進度有增加的任務才列（傭兵帶回的進度也算在這次結算裡）
    private static IReadOnlyList<OfflineMission> AdvancedMissions(IReadOnlyList<ActiveMission> before, IReadOnlyList<ActiveMission> after)
    {
        var progressBefore = before.ToDictionary(mission => mission.MissionId, mission => mission.Targets.Sum(target => target.Progress));
        return after
            .Where(mission => mission.Targets.Sum(target => target.Progress) > progressBefore.GetValueOrDefault(mission.MissionId))
            .Select(mission => new OfflineMission(
                mission.MissionId, mission.Title, mission.Targets.Sum(target => target.Progress), mission.Targets.Sum(target => target.Required), mission.TargetsFull))
            .ToList();
    }

    private async Task StoreMissionProgressAsync(
        long characterId, IReadOnlyList<ActiveMission> before, IReadOnlyList<ActiveMission> after, IReadOnlyList<AreaStars> stars, CancellationToken cancellationToken)
    {
        var targetsBefore = before.ToDictionary(mission => mission.MissionId, mission => mission.Targets);
        foreach (var mission in after.Where(mission => !mission.Targets.SequenceEqual(targetsBefore[mission.MissionId])))
        {
            var progress = mission.Targets.Select(target => target.Progress).ToList();
            if (LiberationTracker.AreaIdOf(mission) is { } areaId)
            {
                await areaStars.SaveAsync(characterId, AreaStars.Stored(areaId, stars) with { LiberationProgress = progress }, cancellationToken);
                continue;
            }

            await missions.UpdateProgressAsync(characterId, mission.MissionId, progress, cancellationToken);
        }
    }

    // 地點的戰鬥條件：大區經驗倍率、地點掉落，與角色在那個大區選的星數
    private PlaceConditions ConditionsOf(int placeId, IReadOnlyList<AreaStars> stars)
    {
        var place = content.GetPlace(placeId);
        var area = content.GetArea(place.AreaId);
        return PlaceConditions.Of(area, place, AreaStars.Of(area, stars).Selected);
    }

    // 掉落在角色與熟練度之後才寫入背包，傭兵的在前、冒險的在後；事件裡的 Discarded 以背包實際放不放得下為準。
    // 事件只含這次開的那一場，是全部掉落的尾段，所以旗標從尾端對齊。Accepted 只算冒險的掉落；
    // Items、Discarded 是離開期間報告用的，傭兵與冒險的掉落一起算
    private async Task<(IReadOnlyList<BattleEvent> Events, int Accepted, IReadOnlyList<OfflineItem> Items, int Discarded)> StoreDropsAsync(
        Character character, AdventureRun run, IReadOnlyList<string> mercenaryDrops, CancellationToken cancellationToken)
    {
        IReadOnlyList<string> dropped = [.. mercenaryDrops, .. run.DroppedItemIds];
        if (dropped.Count == 0)
        {
            return (run.Events, 0, [], 0);
        }

        var state = await BagReader.LoadAsync(inventory, equipment, character.Id, cancellationToken);
        var applied = DropApplier.Apply(state.Bag, dropped, content.GetItem, character.BagExpansions);
        foreach (var entry in applied.UpdatedEntries)
        {
            await inventory.UpdateQuantityAsync(character.Id, entry.Id, entry.Quantity, cancellationToken);
        }

        foreach (var entry in applied.NewEntries)
        {
            await inventory.AddAsync(character.Id, entry, cancellationToken);
        }

        var eventDrops = run.Events.OfType<RewardEvent>().Sum(reward => reward.Drops.Count);
        var flagIndex = dropped.Count - eventDrops;
        var events = run.Events.Select(battleEvent =>
        {
            if (battleEvent is not RewardEvent { Drops.Count: > 0 } reward)
            {
                return battleEvent;
            }

            var results = reward.Drops.Select(drop => drop with { Discarded = applied.Discarded[flagIndex++] }).ToList();
            return reward with { Drops = results };
        }).ToList();

        // GroupBy 保留每組第一次出現的順序
        var items = dropped
            .Where((_, index) => !applied.Discarded[index])
            .GroupBy(itemId => itemId)
            .Select(group => new OfflineItem(group.Key, content.GetItem(group.Key).Name, group.Count()))
            .ToList();
        return (events, applied.Discarded.Skip(mercenaryDrops.Count).Count(discarded => !discarded), items, applied.Discarded.Count(discarded => discarded));
    }
}
