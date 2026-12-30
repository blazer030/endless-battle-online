using System.Diagnostics;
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
    IAwayReportRepository awayReports,
    IGameContent content,
    IClock clock,
    IRandomSourceFactory randomFactory,
    IUnitOfWork unitOfWork,
    ICharacterSettlementGate gate,
    ISettlementLog log)
{
    // 看著的玩家要的推進：先結算沒在看的時間，等待已過、在這裡能打時，在請求當下開一次遭遇
    public Task<AdvanceResult> AdvanceAsync(long accountId, CancellationToken cancellationToken) =>
        SettleAsync(accountId, new Settlement(OpensEncounter: true, StartsAdventure: true, OnePass: false, Reports: true), cancellationToken);

    // 進冒險頁、回到前景：只結算沒在看的時間、不開遭遇，一次最多一段；角色的第一次進場從這一刻開始算
    public Task<AdvanceResult> EnterAsync(long accountId, CancellationToken cancellationToken) =>
        SettleAsync(accountId, new Settlement(OpensEncounter: false, StartsAdventure: true, OnePass: true, Reports: true), cancellationToken);

    // 進遊戲時補算：同進冒險頁，但不會替還沒進過冒險頁的角色開始冒險
    public Task<AdvanceResult> CatchUpAsync(long accountId, CancellationToken cancellationToken) =>
        SettleAsync(accountId, new Settlement(OpensEncounter: false, StartsAdventure: false, OnePass: true, Reports: true), cancellationToken);

    // 移動、改設定、用道具、換技能前的先結算：只結算沒在看的時間、不開遭遇；還沒進過冒險頁的角色什麼都不結算
    public Task<AdvanceResult> SettleAsync(long accountId, CancellationToken cancellationToken) =>
        SettleAsync(accountId, new Settlement(OpensEncounter: false, StartsAdventure: false, OnePass: false, Reports: false), cancellationToken);

    // 排程：該結算的角色補一段，收穫留給玩家回來時回報。有人正在結算就跳過這一輪，不等
    public async Task SettleIdleAsync(Character listed, CancellationToken cancellationToken)
    {
        using var turn = gate.TryEnter(listed.Id);
        if (turn is null)
        {
            return;
        }

        // 列出之後玩家可能已經回來過，拿到之後重看一次
        var now = clock.UtcNow;
        var character = await characters.FindByAccountAsync(listed.AccountId, cancellationToken);
        if (character?.IdleSettlementDue(now) == true)
        {
            await SettlePassAsync(
                listed.AccountId, now, new Settlement(OpensEncounter: false, StartsAdventure: false, OnePass: true, Reports: false) { Scheduled = true }, cancellationToken);
        }
    }

    // 回應會帶先結算的報告時（移動、換星數、解放、用道具、轉生），在套用改動的交易裡、寫入角色之後呼叫：
    // 取出待交付的報告，用取出的那份組回應。結算到這裡之間被別的請求交付過就沒有收穫可報，不會報兩次
    public async Task<AdvanceResult> DeliverAsync(AdvanceResult settled, CancellationToken cancellationToken)
    {
        var pending = await awayReports.TakeAsync(settled.Character.Id, cancellationToken);
        return await ResultAsync(settled.SettledAt, settled.Character, settled.JobProficiency, settled.Equipment, pending, settled.SettledAt, cancellationToken);
    }

    // 一段一段補到請求時刻，每段各自存下；OnePass 只補一段。
    // 同一個角色正在結算時等它存好，之後才定請求時刻、重新讀角色，前一份算完的不會重算
    private async Task<AdvanceResult> SettleAsync(long accountId, Settlement settlement, CancellationToken cancellationToken)
    {
        var found = await characters.FindByAccountAsync(accountId, cancellationToken)
            ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
        using var turn = await gate.EnterAsync(found.Id, cancellationToken);
        var now = clock.UtcNow;
        while (true)
        {
            var result = await SettlePassAsync(accountId, now, settlement, cancellationToken);
            if (result.CaughtUp || settlement.OnePass)
            {
                return result;
            }

            // 請求已經取消：算完的那一段存下了，不再開始下一段
            cancellationToken.ThrowIfCancellationRequested();
        }
    }

    // 一種請求怎麼結算：OpensEncounter 補完後在請求當下開一場；StartsAdventure 讓第一次進場的角色從這一刻開始算；OnePass 一次只補一段；
    // Reports 表示回應會把收穫告訴玩家：補完的那一段在同一個交易裡清掉還沒交付的報告，其他都留著給下一次
    private sealed record Settlement(bool OpensEncounter, bool StartsAdventure, bool OnePass, bool Reports)
    {
        // 排程要的，玩家不在：不改最後一次玩家請求的時刻、不捨棄離開上限之後的時間、寵物不餓
        public bool Scheduled { get; init; }
    }

    // 一段結算：重新讀角色，從結算點算到 now（最多 MaxSettledSecondsPerPass 秒），自己一個交易存下；沒補到底時不開遭遇、不捨棄。
    // 收穫接到還沒交付的報告後面，回傳的是到這一段為止的合計。
    // 讀取與模擬（純 CPU）都在寫入之前，交易裡只有寫入：角色的版本更新是第一個寫入，
    // 同一角色的並行請求會在這一列上排隊；模擬依據的狀態若已過期，版本不符而 409
    private async Task<AdvanceResult> SettlePassAsync(long accountId, DateTimeOffset now, Settlement settlement, CancellationToken cancellationToken)
    {
        var startedAt = Stopwatch.GetTimestamp();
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
        character = settlement.Scheduled ? character : character with { LastSeenAt = now };
        // 還沒送過冒險請求：其他先結算的呼叫端什麼都不結算、不寫；冒險請求從現在開始算，之前的時間不結算
        var starts = character.AwaitingFirstEntry;
        if (starts)
        {
            if (!settlement.StartsAdventure)
            {
                await characters.StoreLastSeenAsync(character.Id, now, cancellationToken);
                return await ResultAsync(now, character, startingProficiency, bonus, gains: null, settledAt: now, cancellationToken);
            }

            character = character.StartAdventure(now);
            awayLimit = character.AwayLimit;
            beyondLimit = false;
        }

        var settledAt = character.LastSettledAt;

        // 內容移除了目前地區：送回起始地區，那段時間不模擬
        if (PlaceRecovery.Relocate(character, content.AllPlaces.Select(place => place.Id), content.StartingPlaceId, content.StartingSubPlace, now) is { } relocated)
        {
            return await unitOfWork.RunAsync(async cancellationToken =>
            {
                var saved = await characters.UpdateAsync(relocated, cancellationToken);
                var pending = await TakePendingAsync(saved.Id, settlement.Reports, cancellationToken);
                return await ResultAsync(now, saved, startingProficiency, bonus, pending, settledAt, cancellationToken);
            }, cancellationToken);
        }

        // 沒在看的時間從離線開打的時刻算起，最多結算到離開上限，也不超過這一段的長度；上限之後到現在的時間捨棄
        var from = AdventureWait.IdleStart(character.LastSettledAt, character.SavedWait);
        var settleUntil = beyondLimit ? awayLimit : now;
        var reachesEnd = (settleUntil - character.LastSettledAt).TotalSeconds <= AdventureSimulator.MaxSettledSecondsPerPass;
        if (!reachesEnd)
        {
            settleUntil = character.LastSettledAt.AddSeconds(AdventureSimulator.MaxSettledSecondsPerPass);
            // 補到離開上限之前不動最後一次玩家請求的時刻，上限才不會跟著往後移
            character = beyondLimit ? character with { LastSeenAt = lastSeenBefore } : character;
        }

        var idleUntil = settleUntil > from ? settleUntil : from;
        var discards = beyondLimit && reachesEnd && !settlement.Scheduled;
        var openAt = settlement.OpensEncounter && reachesEnd ? now : (DateTimeOffset?)null;

        // 沒有沒在看的時間可結算、也開不了遭遇時，只存最後一次玩家請求的時刻
        var settlesIdleTime = idleUntil > from;
        var opens = openAt is { } at && at >= character.LastSettledAt;
        if (!settlesIdleTime && !opens && !(discards && character.LastSettledAt < now))
        {
            if (!starts && !settlement.Reports)
            {
                if (!settlement.Scheduled)
                {
                    await characters.StoreLastSeenAsync(character.Id, now, cancellationToken);
                }

                var kept = await awayReports.FindAsync(character.Id, cancellationToken);
                return await ResultAsync(now, character, startingProficiency, bonus, kept, settledAt: now, cancellationToken);
            }

            return await unitOfWork.RunAsync(async cancellationToken =>
            {
                // 第一次進場沒有東西可結算時，照樣把開始的結算點寫進去（同一次角色更新、同一個版本鎖）
                var current = character;
                if (starts)
                {
                    current = await characters.UpdateAsync(character, cancellationToken);
                }
                else
                {
                    await characters.StoreLastSeenAsync(character.Id, now, cancellationToken);
                }

                var pending = await TakePendingAsync(character.Id, settlement.Reports, cancellationToken);
                return await ResultAsync(now, current, startingProficiency, bonus, pending, settledAt: now, cancellationToken);
            }, cancellationToken);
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

        // 勝場算進攜帶中的寵物（傭兵戰鬥不算）；玩家的每個請求最多結算一次飢餓（同 WOG 的線上心跳），在它的最後一段、接在模擬之後擲骰
        var afterRun = run.CarriedPet ?? carriedPet;
        var settlesHunger = !settlement.Scheduled && (reachesEnd || settlement.OnePass);
        var hungryPet = afterRun is null || !settlesHunger ? afterRun : PetCare.Hunger(afterRun, now, random);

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
        var stored = await unitOfWork.RunAsync(async cancellationToken =>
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
            // 這一段的收穫。傭兵先結算，升級依時間順序接上冒險的升級，熟練度從結算開始時現職的熟練度算起；摘要的熟練度含傭兵戰鬥造成的升級
            var settled = new AwayReport(
                settledAt,
                character.Level,
                run.Summary with { Drops = drops.Accepted, Proficiency = run.Summary.Proficiency + (mercenaryRun?.Proficiency ?? 0) },
                drops.Items,
                drops.Discarded,
                AdvancedMissionIds(tracked, run.Missions),
                LevelUpTotals.From([.. mercenaryRun?.LevelUps ?? [], .. run.LevelUps], character.Level, job.Id, jobProficiency),
                report)
            {
                Capped = capped,
            };
            var delivers = settlement.Reports && reachesEnd;
            var pending = await TakePendingAsync(updated.Id, delivers, cancellationToken);
            // 什麼都沒打、也沒捨棄時間的一段不用記
            var reportable = run.ReadyAt is not null || report is not null || capped;
            var total = reportable ? pending?.Add(settled) ?? settled : pending;
            if (reportable && !delivers)
            {
                await awayReports.SaveAsync(updated.Id, total!, cancellationToken);
            }

            var result = await ResultAsync(
                now, updated, await proficiencies.ListAsync(updated.Id, cancellationToken), bonusAt(updated, jobProficiency + gains.Sum(gain => gain.Proficiency)),
                total, settledAt, cancellationToken);
            return result with
            {
                Events = drops.Events,
                EventsCoverAll = run.EventsCoverAll && pending is not { Summary.Fights: > 0 },
                CaughtUp = reachesEnd,
            };
        }, CancellationToken.None);
        if (settlesIdleTime)
        {
            log.Settled(new SettlementRecord(
                character.Id, settlement.Scheduled, (long)(idleUntil - from).TotalSeconds, (long)Stopwatch.GetElapsedTime(startedAt).TotalMilliseconds, reachesEnd));
        }

        return stored;
    }

    // 還沒交付的報告；take 表示這次的回應會交付，順便清掉
    private Task<AwayReport?> TakePendingAsync(long characterId, bool take, CancellationToken cancellationToken) =>
        take ? awayReports.TakeAsync(characterId, cancellationToken) : awayReports.FindAsync(characterId, cancellationToken);

    // 回報到目前為止還沒交付的收穫；名稱、任務的標題與進度在這裡現查。
    // 離開秒數取整秒、不小於 0，不受模擬上限影響：從報告的開始時刻算，沒有報告時從 settledAt 算
    private async Task<AdvanceResult> ResultAsync(
        DateTimeOffset now, Character character, IReadOnlyList<JobProficiency> jobProficiency, EquipmentBonus bonus, AwayReport? gains, DateTimeOffset settledAt,
        CancellationToken cancellationToken)
    {
        var awaySeconds = (long)Math.Max(0, Math.Floor((now - (gains?.StartedAt ?? settledAt)).TotalSeconds));
        if (gains is null)
        {
            return new AdvanceResult(
                now, [], AdvanceSummary.Empty, EventsCoverAll: true, character, jobProficiency, bonus, OfflineReport.Nothing(awaySeconds, character.Level));
        }

        var offline = new OfflineReport(
            awaySeconds,
            gains.Capped,
            gains.LevelBefore,
            gains.Items.Select(item => new OfflineItem(item.ItemId, content.FindItem(item.ItemId)?.Name ?? item.ItemId, item.Quantity)).ToList(),
            gains.DiscardedItems,
            await MissionsOfAsync(character.Id, gains.MissionIds, cancellationToken));
        var proficiency = jobProficiency.FirstOrDefault(entry => entry.JobId == character.JobId)?.Proficiency ?? 0;
        return new AdvanceResult(
            now, [], gains.Summary, EventsCoverAll: gains.Summary.Fights == 0, character, jobProficiency, bonus, offline, gains.Mercenary)
        {
            LevelUp = gains.LevelUps?.ReportedFor(character.JobId, proficiency) is { } levelUps
                ? LevelUpReport.Of(levelUps, content.GetJob(character.JobId), skillId => content.GetSkill(skillId).Name)
                : null,
        };
    }

    // 進度增加過的任務現在的樣子；已交付或已放棄的不列
    private async Task<IReadOnlyList<OfflineMission>> MissionsOfAsync(long characterId, IReadOnlyList<string> missionIds, CancellationToken cancellationToken)
    {
        if (missionIds.Count == 0)
        {
            return [];
        }

        var current = KillCounter.Active(
                await missions.ListAsync(characterId, cancellationToken), content.AllMissions, characterId, await skillBook.ListAsync(characterId, cancellationToken))
            .Concat(LiberationTracker.Active(content.AllAreas, await areaStars.ListAsync(characterId, cancellationToken)))
            .ToDictionary(mission => mission.MissionId);
        return missionIds
            .Select(current.GetValueOrDefault)
            .OfType<ActiveMission>()
            .Select(mission => new OfflineMission(
                mission.MissionId, mission.Title, mission.Targets.Sum(target => target.Progress), mission.Targets.Sum(target => target.Required), mission.TargetsFull))
            .ToList();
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

        return MercenaryReport.Of(before, run);
    }

    // 結算前後比對，擊殺進度有增加的任務（傭兵帶回的進度也算在這次結算裡）
    private static IReadOnlyList<string> AdvancedMissionIds(IReadOnlyList<ActiveMission> before, IReadOnlyList<ActiveMission> after)
    {
        var progressBefore = before.ToDictionary(mission => mission.MissionId, mission => mission.Targets.Sum(target => target.Progress));
        return after
            .Where(mission => mission.Targets.Sum(target => target.Progress) > progressBefore.GetValueOrDefault(mission.MissionId))
            .Select(mission => mission.MissionId)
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
    private async Task<(IReadOnlyList<BattleEvent> Events, int Accepted, IReadOnlyList<AwayItem> Items, int Discarded)> StoreDropsAsync(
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
            .Select(group => new AwayItem(group.Key, group.Count()))
            .ToList();
        return (events, applied.Discarded.Skip(mercenaryDrops.Count).Count(discarded => !discarded), items, applied.Discarded.Count(discarded => discarded));
    }
}
