using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Battle;

public static class WogBattle
{
    public const int MaxRounds = 40;

    public static BattleOutcome Run(CombatantState player, CombatantState monster, IRandomSource random) =>
        Run(player, monster, [], random);

    // skills 已由呼叫端整理好（被動欄只放當前職業的技能）
    public static BattleOutcome Run(CombatantState player, CombatantState monster, IReadOnlyList<EquippedSkill> skills, IRandomSource random) =>
        Run(player, monster, skills, potions: null, random);

    // potions 是選好的藥水與背包裡的數量，null 表示都沒選；喝完後的數量由 BattleOutcome.Potions 帶回
    public static BattleOutcome Run(
        CombatantState player, CombatantState monster, IReadOnlyList<EquippedSkill> skills, ChosenPotions? potions, IRandomSource random) =>
        Run(player, monster, skills, potions, random, pet: null);

    // pet 為攜帶中的寵物，null 表示沒有（不擲任何寵物的骰）；escapeHealthPointsPercent 為 0 表示不逃（不擲逃跑的骰）；
    // money 是玩家身上的錢，給金錢消耗的技能用，null 表示不限（不扣）；monsterSkills 是怪物的技能，沒有技能時不擲任何骰；
    // recordsSnapshots 時多記每個事件之後雙方的樣子，事件、結果與擲骰順序都不變
    public static BattleOutcome Run(
        CombatantState player,
        CombatantState monster,
        IReadOnlyList<EquippedSkill> skills,
        ChosenPotions? potions,
        IRandomSource random,
        BattlePet? pet,
        int escapeHealthPointsPercent = 0,
        long? money = null,
        IReadOnlyList<EquippedSkill>? monsterSkills = null,
        bool recordsSnapshots = false)
    {
        var events = new List<BattleEvent>();
        // 對手倒下後多打的幾下也算，用 long 累加
        var damageDealt = 0L;
        // 對手的效果落在誰身上：這一步每一方只有一個對手
        var playerFighter = new Fighter(CombatSide.Player, player, new SkillCaster(player, skills, monster, money) { Target = CombatSide.Monster });
        var monsterFighter = new Fighter(CombatSide.Monster, monster, new SkillCaster(monster, monsterSkills ?? [], player) { Target = CombatSide.Player });
        // 寵物每場從場外、滿 HP 滿 SP 開始（規格 pet-combat「A fight with a carried pet starts with the pet off the field」）
        var petState = pet?.State is { } state ? state with { HealthPoints = state.MaxHealthPoints, ManaPoints = state.MaxManaPoints } : null;
        var petFighter = pet is null ? null : new Fighter(CombatSide.Pet, petState!, new SkillCaster(petState!, pet.Skills, monster) { Target = CombatSide.Monster });
        var petOnField = false;
        // 寵物 HP 到 0 就退出這一場：不再登場、牠的持續效果結束
        var petFallen = false;
        // 怪物這回合的目標：寵物步驟決定（寵物有動就是寵物，否則主角）；寵物中途倒下時這回合剩下的改成主角
        var monsterTarget = playerFighter;
        // 寵物這回合有沒有動：寵物步驟決定，整回合不變
        var petActs = false;

        // 寵物倒下過幾次（回場後再倒下也算）
        var petFalls = 0;
        // 每個事件之後雙方的樣子，沒要求時不記
        var recorder = recordsSnapshots ? new SnapshotRecorder(SideNow) : null;
        // 對手落在這一方的技能發動機率增減，擲 Chance 條件時當下取（規格 skill-effects「Changing the activation chance of skills」）
        playerFighter.Caster.OpponentSkillActivationChance = () => monsterFighter.Caster.Against(CombatSide.Player).EnemySkillActivationChance;
        if (petFighter is not null)
        {
            petFighter.Caster.OpponentSkillActivationChance = () => monsterFighter.Caster.Against(CombatSide.Pet).EnemySkillActivationChance;
        }

        // 夥伴對象是我方的技能發動機率增減（規格 skill-effects「A stat change can reach the caster's whole side」）
        playerFighter.Caster.CompanionSkillActivationChance = () => CompanionOf(playerFighter) is { } companion ? companion.Caster.SharedWith(new BattleModifiers()).SkillActivationChance : 1;
        if (petFighter is not null)
        {
            petFighter.Caster.CompanionSkillActivationChance = () => CompanionOf(petFighter) is { } companion ? companion.Caster.SharedWith(new BattleModifiers()).SkillActivationChance : 1;
        }

        // 主角帶的寵物的狀態，給寵物的發動條件看
        if (petFighter is not null)
        {
            playerFighter.Caster.PetStatus = () => new PetStatus(PetOnField(), petFallen, petFighter.HealthPoints, petFighter.Initial.MaxHealthPoints, EntryChance());
        }

        monsterFighter.Caster.OpponentSkillActivationChance = () => playerFighter.Caster.Against(CombatSide.Monster).EnemySkillActivationChance
            * (PetOnField() ? petFighter!.Caster.Against(CombatSide.Monster).EnemySkillActivationChance : 1);
        var carried = potions ?? ChosenPotions.None;
        var (healthPotionsUsed, manaPotionsUsed) = (0, 0);
        // 一次出手正在打：寵物的倒下等它打完才結算
        var striking = false;
        // 受到大於 0 的傷害、還沒檢查低血回復的幾方，照受到傷害的先後
        List<Fighter> rescueDue = [];
        // 戰鬥內的時鐘：從開場延遲開始，每記下一個動作就往前走一個動作的長度
        var clock = BattleTiming.EncounterLeadSeconds;

        // 開場的暈眩在開戰時擲一次：主角的對怪物、怪物的對主角。寵物這時在場外，牠持有的不套用
        OpeningStuns(playerFighter, monsterFighter);
        OpeningStuns(monsterFighter, playerFighter);
        recorder?.Enter();

        for (var round = 1; round <= MaxRounds; round++)
        {
            // 先照接下來的倒數寫；倒數之前的結算可能改變冷卻，倒數完再換成當時的
            var roundStart = events.Count;
            Record(new RoundEvent(clock, round) { SkillCooldowns = playerFighter.Caster.CooldownsAfter(countdowns: 1) });
            AimAt(playerFighter);

            // 持續傷害在倒數之前結算，跳數才和持續回合相同；第 1 回合還沒有持續傷害
            if (DamageOverTime())
            {
                var loser = monsterFighter.HealthPoints == 0 ? CombatSide.Monster : CombatSide.Player;
                Record(new DefeatEvent(events[^1].AtSeconds, loser));
                return Outcome(Opponent(loser), round);
            }

            RestoreOverTime();

            // 延遲的出手在每回合回復之後、倒數之前落下（規格 battle-turn-flow「A round runs in a fixed order」第 2 步）
            if (LandDelayedStrikes())
            {
                var loser = monsterFighter.HealthPoints == 0 ? CombatSide.Monster : CombatSide.Player;
                Record(new DefeatEvent(events[^1].AtSeconds, loser));
                return Outcome(Opponent(loser), round);
            }

            playerFighter.Caster.ExpireAtRoundStart();
            events[roundStart] = (RoundEvent)events[roundStart] with { SkillCooldowns = playerFighter.Caster.CooldownsAfter(countdowns: 0) };
            petFighter?.Caster.ExpireAtRoundStart();
            monsterFighter.Caster.ExpireAtRoundStart();
            recorder?.Refresh();
            DrinkPotions();

            // 第 2 回合起，喝完藥水後 HP 仍低於門檻才擲逃跑，暈眩中不擲；逃跑率加成看回合開頭失效後的修正（敏捷不受技能影響）
            if (round > 1 && !playerFighter.Caster.IsStunned && EscapeRules.ShouldTry(playerFighter.HealthPoints, player.MaxHealthPoints, escapeHealthPointsPercent) && Escapes())
            {
                Record(new EscapeEvent(Act()));
                return Outcome(null, round) with { Escaped = true };
            }

            petActs = PetStep();
            AimAt(petActs ? petFighter! : playerFighter);

            // 寵物步驟之後、輔助階段之前擲隨機屬性：主角、在場的寵物、怪物；對手看進戰鬥時的屬性，怪物的對手是這回合的目標
            playerFighter.Caster.RollElements(random, monsterFighter.Initial.Element);
            if (PetOnField())
            {
                petFighter!.Caster.RollElements(random, monsterFighter.Initial.Element);
            }

            monsterFighter.Caster.RollElements(random, monsterTarget.Initial.Element);

            CastEach(playerFighter, (opponent, settle) => playerFighter.Caster.CastBeforeAttack(() => ResourcesOf(playerFighter), random, opponent, settle));
            if (monsterFighter.HealthPoints == 0)
            {
                Record(new DefeatEvent(events[^1].AtSeconds, CombatSide.Monster));
                return Outcome(CombatSide.Player, round);
            }

            // 寵物這回合有動時接在玩家之後施放
            if (petActs)
            {
                CastEach(petFighter!, (opponent, settle) => petFighter!.Caster.CastBeforeAttack(() => ResourcesOf(petFighter), random, opponent, settle));
                if (monsterFighter.HealthPoints == 0)
                {
                    Record(new DefeatEvent(events[^1].AtSeconds, CombatSide.Monster));
                    return Outcome(CombatSide.Player, round);
                }
            }

            // 怪物接在我方之後施放，對手是這回合的目標
            CastEach(monsterFighter, (opponent, settle) => monsterFighter.Caster.CastBeforeAttack(() => ResourcesOf(monsterFighter), random, opponent, settle));
            if (playerFighter.HealthPoints == 0)
            {
                Record(new DefeatEvent(events[^1].AtSeconds, CombatSide.Player));
                return Outcome(CombatSide.Monster, round);
            }

            ApplyModifiers();
            // 只有一方有必定先手時那一方先攻、不擲先攻；雙方都有或都沒有時照敏捷擲
            var firstAttacker = (playerFighter.Caster.ActsFirst, monsterFighter.Caster.ActsFirst) switch
            {
                (true, false) => CombatSide.Player,
                (false, true) => CombatSide.Monster,
                _ => RoundResolver.PlayerStrikesFirst(playerFighter.State.Agility, monsterFighter.State.Agility, random) ? CombatSide.Player : CombatSide.Monster,
            };

            // 先攻只比玩家與怪物；我方是玩家出手、寵物（這回合有動時）緊接在後。先攻者擊倒對手時，後攻者不再出手
            if (firstAttacker == CombatSide.Player ? OurSide() || Strike(CombatSide.Monster) : Strike(CombatSide.Monster) || OurSide())
            {
                var loser = monsterFighter.HealthPoints == 0 ? CombatSide.Monster : CombatSide.Player;
                Record(new DefeatEvent(events[^1].AtSeconds, loser));
                return Outcome(Opponent(loser), round);
            }

            if (RoundEndSkills())
            {
                var loser = monsterFighter.HealthPoints == 0 ? CombatSide.Monster : CombatSide.Player;
                Record(new DefeatEvent(events[^1].AtSeconds, loser));
                return Outcome(Opponent(loser), round);
            }
        }

        Record(new TimeoutEvent(clock, MaxRounds, ClampToInt(damageDealt)));
        return Outcome(null, MaxRounds);

        // 我方的出手：玩家，接著這回合有動、還站著的寵物；回傳是否有一方倒下
        bool OurSide() => Strike(CombatSide.Player) || (petActs && petFighter!.HealthPoints > 0 && Strike(CombatSide.Pet));

        // 寵物步驟（流程第 6 步）：不在場時擲一次登場，擲中記登場事件、這回合有動（不擲活力）；在場時擲一次活力，沒過記待機（不佔時間）。
        // 回傳寵物這回合有沒有動。沒帶寵物時不擲
        bool PetStep()
        {
            if (pet is null || petFighter is null || petFallen)
            {
                return false;
            }

            if (!petOnField)
            {
                if (!CombatFormulas.Roll(EntryChance(), random))
                {
                    return false;
                }

                petOnField = true;
                Record(new PetEnterEvent(Act(), pet.Name, petFighter.HealthPoints, petFighter.Initial.MaxHealthPoints));
                return true;
            }

            // 這回合暈眩中：不擲活力，整回合跳過（規格 pet-combat「A pet on the field acts only when its vigor roll passes」）
            if (petFighter.Caster.IsStunned)
            {
                petFighter.Caster.MarkActed();
                Record(new PetIdleEvent(clock, pet.Name, Stunned: true));
                return false;
            }

            // 主角的寵物必定行動在生效：不擲活力
            if (playerFighter.Caster.KeepsPetActive() || PetVigor.Passes(petFighter.HealthPoints, petFighter.Initial.MaxHealthPoints, random))
            {
                return true;
            }

            petFighter.Caster.MarkActed();
            Record(new PetIdleEvent(clock, pet.Name, Stunned: false));
            return false;
        }

        // 主角的技能替在場的寵物回血（規格 skill-effects「Restoring the pet」，以及對象是我方、選到寵物的回復）：有回復才緊接著記一筆施放者是寵物的事件，同一招、同一個時間
        void RestorePet(Fighter caster, SkillCast cast, double atSeconds)
        {
            if (caster != playerFighter || (cast.PetRestorePercent <= 0 && cast.PetHeal <= 0) || !PetOnField())
            {
                return;
            }

            var maximum = petFighter!.Initial.MaxHealthPoints;
            var heal = Math.Min(maximum - petFighter.HealthPoints, (int)Math.Round(maximum * cast.PetRestorePercent / 100, MidpointRounding.AwayFromZero) + cast.PetHeal);
            if (heal <= 0)
            {
                return;
            }

            petFighter.HealthPoints += heal;
            Record(new SkillEvent(atSeconds, CombatSide.Pet, cast.Equipped.Skill.Id, cast.Equipped.Skill.Name, cast.Equipped.Skill.Role, cast.Equipped.Level, petFighter.ManaPoints, heal, Triggered: true));
        }

        // 主角的技能讓場外、沒倒下的寵物登場（規格 skill-effects「Bringing the pet onto the field」）：和發動或那一下同一個時間；
        // 從這時起寵物這回合有動、是怪物的目標。怪物或主角已經倒下時不做、不擲
        void BringPet(Fighter caster, SkillCast cast, double atSeconds)
        {
            foreach (var rolled in cast.PetEntries)
            {
                if (caster != playerFighter || pet is null || petFighter is null || petFallen || petOnField || Over())
                {
                    return;
                }

                var chance = EntryChance();
                if (rolled ? !CombatFormulas.Roll(chance, random) : chance <= 0)
                {
                    continue;
                }

                petOnField = true;
                petActs = true;
                Record(new PetEnterEvent(atSeconds, pet.Name, petFighter.HealthPoints, petFighter.Initial.MaxHealthPoints));
                AimAt(petFighter);
                ApplyModifiers();
            }
        }

        // 登場率：基本項 × 強度係數（BattlePet.EntryPercent），再加主角生效中的登場率點數；係數 0（EntryPercent 0）時仍是 0
        double EntryChance() => pet!.EntryPercent > 0 ? pet.EntryPercent + playerFighter.Caster.PetEntryRatePoints() : 0;

        // 怪物這回合的目標；怪物之後開始的對手效果都落在牠身上（規格 pet-combat「The monster's effects on an opponent fall on its target of that round」）
        void AimAt(Fighter target)
        {
            monsterTarget = target;
            monsterFighter.Caster.Target = target.Side;
        }

        Fighter FighterOf(CombatSide side) => side switch
        {
            CombatSide.Player => playerFighter,
            CombatSide.Pet => petFighter!,
            _ => monsterFighter,
        };

        // 玩家與寵物的對手是怪物；怪物的對手是這回合的目標
        Fighter OpponentOf(Fighter fighter) => fighter == monsterFighter ? monsterTarget : monsterFighter;

        // fighter 面對 facing 時的技能修正：本回合算好的，是對主要對手的；對其他人時只取落在 facing 身上的那些
        BattleModifiers ModifiersOf(Fighter fighter, Fighter facing) =>
            facing == OpponentOf(fighter) ? fighter.Modifiers : OwnModifiers(fighter, facing.Side);

        // fighter 自己的修正值：自己的效果，再加上夥伴對象是我方的能力增減（寵物在場時；寵物倒下後牠給主角的那一份結束）。
        // 寵物身上的順序是寵物自己的 → 主角對象是寵物的 → 主角我方的 → 怪物落在牠身上的（後者由 StateOf 套）
        BattleModifiers OwnModifiers(Fighter fighter, CombatSide facing)
        {
            var own = fighter.Caster.Against(facing);
            if (CompanionOf(fighter) is not { } companion)
            {
                return own;
            }

            return companion.Caster.SharedWith(fighter == petFighter ? companion.Caster.OnPet(own) : own);
        }

        // 同一方的夥伴：主角的是在場的寵物、寵物（在場時）的是主角；怪物沒有
        Fighter? CompanionOf(Fighter fighter) =>
            fighter == playerFighter ? (PetOnField() ? petFighter : null) : fighter == petFighter && PetOnField() ? playerFighter : null;

        void AddEvent(BattleEvent battleEvent)
        {
            events.Add(battleEvent);
            recorder?.Record();
        }

        // 雙方（含在場的寵物）只在 HP 低時生效的效果，照這一刻的 HP 判斷；戰鬥自己要到下一次結算才重新判斷
        (SideSnapshot Side, IReadOnlyList<StatusInForce> Statuses) SideNow(CombatSide side) =>
            OnField().Aggregate(() => SideOf(side), (read, fighter) => () => fighter.Caster.AtHealthPoints(fighter.HealthPoints, read))();

        // 主角或怪物這一刻的樣子，給快照用：只讀，不擲骰、不改變雙方
        (SideSnapshot Side, IReadOnlyList<StatusInForce> Statuses) SideOf(CombatSide side)
        {
            var (fighter, facing) = side == CombatSide.Player ? (playerFighter, monsterFighter) : (monsterFighter, playerFighter);
            var state = StateOf(fighter, facing);
            var own = OwnModifiers(fighter, facing.Side);
            var opponent = OwnModifiers(facing, side);
            var ratings = new CombatantRatings(
                state.PhysicalDamage?.Maximum, state.MagicDamage?.Maximum, state.PhysicalArmor, state.MagicArmor,
                state.PhysicalCritical, state.MagicCritical, state.PhysicalCriticalResistance, state.MagicCriticalResistance,
                RoundResolver.CriticalDamage(state, AttackKind.Physical, own, opponent), RoundResolver.CriticalDamage(state, AttackKind.Magic, own, opponent),
                state.Hit, state.Evasion, state.MagicResistance, state.StatusResistance, state.ArmorPenetration, state.Stability);
            return (new SideSnapshot(fighter.HealthPoints, fighter.Initial.MaxHealthPoints, fighter.ManaPoints, fighter.Initial.MaxManaPoints, own.DefendingAs(state).Element, ratings, []), StatusesOf(fighter));
        }

        // 一方身上的狀態：對手上的（怪物身上有主角與在場寵物的）、自己的、下一擊、常駐，主角還有在場寵物給的
        IReadOnlyList<StatusInForce> StatusesOf(Fighter fighter)
        {
            Fighter[] sources = fighter != monsterFighter ? [monsterFighter] : PetOnField() ? [playerFighter, petFighter!] : [playerFighter];
            // 同一招的能力降低與暈眩、沉默合成一筆；暈眩與沉默在上的一方退場後還在，所以分開取
            var debuffs = sources.SelectMany(source => source.Caster.LastingOnOpponent(fighter.Side)
                .Select(skill => new StatusInForce(BattleStatusKind.Debuff, source.Side, skill))).ToList();
            foreach (var (from, ailment) in fighter.Caster.AilmentsInForce())
            {
                var same = debuffs.FindIndex(status => status.From == from && ReferenceEquals(status.InForce.Skill, ailment.Skill));
                if (same < 0)
                {
                    debuffs.Add(new StatusInForce(BattleStatusKind.Debuff, from, ailment with { Application = 0 }, HolderApplication: ailment.Application));
                    continue;
                }

                var lowered = debuffs[same].InForce;
                debuffs[same] = debuffs[same] with
                {
                    InForce = lowered with
                    {
                        RemainingRounds = lowered.RemainingRounds is { } rounds ? Math.Max(rounds, ailment.RemainingRounds ?? 0) : null,
                        Effects = [.. lowered.Effects, .. ailment.Effects],
                    },
                    HolderApplication = ailment.Application,
                };
            }

            return
            [
                .. debuffs,
                .. fighter.Caster.LastingOnCaster().Select(skill => new StatusInForce(BattleStatusKind.Buff, fighter.Side, skill)),
                .. fighter.Caster.GuaranteesInForce().Select(skill => new StatusInForce(BattleStatusKind.Buff, fighter.Side, skill, AfterEvasion: true)),
                .. fighter.Caster.NextHitsInForce().Select(skill => new StatusInForce(BattleStatusKind.Buff, fighter.Side, skill, UntilNextHit: true)),
                .. fighter.Caster.PermanentSkills().Select(skill => new StatusInForce(BattleStatusKind.Permanent, fighter.Side, skill)),
                .. CompanionOf(fighter)?.Caster.OnCompanion()
                    .Select(shared => new StatusInForce(shared.Permanent ? BattleStatusKind.Permanent : BattleStatusKind.Buff, CombatSide.Pet, shared.Skill)) ?? [],
            ];
        }

        // 記下一筆事件；這筆是把某一方打到 1 HP 撐住的傷害時，緊接著記撐住的技能事件（規格 skill-effects「Enduring a lethal blow」）
        void Record(BattleEvent battleEvent)
        {
            AddEvent(battleEvent);
            foreach (var fighter in Fighters())
            {
                if (fighter.Endured is { } skill)
                {
                    fighter.Endured = null;
                    AddEvent(new SkillEvent(battleEvent.AtSeconds, fighter.Side, skill.Skill.Id, skill.Skill.Name, skill.Skill.Role, skill.Level, fighter.ManaPoints, Heal: 0,
                        Triggered: true, TriggerKind: SkillTriggerKind.Endured));
                }
            }

            SettlePetFall(battleEvent.AtSeconds);
        }

        // 寵物 HP 到 0：記倒下，退出這一場；是怪物的目標時，這回合之後的行動改打主角。
        // 出手進行中不結算，等整次打完（規格 battle-turn-flow「An action is thrown in full at the target it began with」）
        void SettlePetFall(double atSeconds)
        {
            if (striking || petFighter is null || petFallen || petFighter.HealthPoints > 0)
            {
                return;
            }

            petFallen = true;
            petOnField = false;
            petFalls++;
            petFighter.Caster.EndLastingEffects();
            petFighter.Caster.EndAilments();
            playerFighter.Caster.EndRestoresOnPet();
            monsterFighter.Caster.EndEffectsOn(CombatSide.Pet);
            monsterFighter.Caster.EndStunsFrom(CombatSide.Pet);
            monsterFighter.Caster.AimPendingStrikes(CombatSide.Pet, CombatSide.Player);
            rescueDue.Remove(petFighter);
            AddEvent(new PetDefeatEvent(atSeconds, pet!.Name));
            if (monsterTarget == petFighter)
            {
                AimAt(playerFighter);
                ApplyModifiers();
            }

            RevivePet(atSeconds);
        }

        // 一次出手（行動或一份延遲出手）整個打完，才結算寵物的倒下，時間是最後一下的
        void Throw(Action strikes)
        {
            striking = true;
            strikes();
            striking = false;
            SettlePetFall(events[^1].AtSeconds);
        }

        // 主角的寵物回場（規格 skill-effects「Returning a fallen pet」）：倒下的事件後、同一個時間記主角的技能事件與登場事件；
        // 這回合寵物不再行動、怪物照樣打主角，下一次寵物步驟起和在場的寵物一樣
        void RevivePet(double atSeconds)
        {
            if (playerFighter.Caster.RevivePet() is not var (skill, percent))
            {
                return;
            }

            var maximum = petFighter!.Initial.MaxHealthPoints;
            petFighter.HealthPoints = Math.Max(1, (int)Math.Round(maximum * percent / 100, MidpointRounding.AwayFromZero));
            petFallen = false;
            petOnField = true;
            petActs = false;
            petFighter.Caster.MarkActed();
            AddEvent(new SkillEvent(atSeconds, CombatSide.Player, skill.Skill.Id, skill.Skill.Name, skill.Skill.Role, skill.Level, playerFighter.ManaPoints, Heal: 0,
                Triggered: true, TriggerKind: SkillTriggerKind.PetRevived));
            AddEvent(new PetEnterEvent(atSeconds, pet!.Name, petFighter.HealthPoints, maximum));
            ApplyModifiers();
        }

        // fallsBefore 之後倒下過：HP 是 0，或是寵物而且之後倒下過（回場後 HP 不是 0，但那件事後面還沒結算的部分照牠倒著算）
        bool FellSince(Fighter fighter, int fallsBefore) => fighter.HealthPoints == 0 || (fighter == petFighter && petFalls != fallsBefore);

        // 傷害引起的事（撐住、斬殺、反射、事件）都結算完之後，受到傷害的每一方檢查低血回復（規格 skill-effects「Restoring once when HP falls low」）：
        // 還活著、HP 低於門檻、這場還有次數時回復，記一筆觸發的技能事件，時間跟著那次傷害、不佔時間；同一方有好幾招時照欄位順序，各自看輪到時的 HP
        void Rescue(double atSeconds)
        {
            foreach (var fighter in rescueDue)
            {
                RescueOne(fighter, atSeconds);
            }

            rescueDue.Clear();
        }

        // 被反射打中的一方在那一個反射的傷害之後就檢查（下一個反射可能直接打倒它），檢查過就不再等這一下全部結算完
        void RescueReflected(Fighter fighter, double atSeconds)
        {
            if (rescueDue.Remove(fighter))
            {
                RescueOne(fighter, atSeconds);
            }
        }

        void RescueOne(Fighter fighter, double atSeconds)
        {
            var maximum = fighter.Initial.MaxHealthPoints;
            foreach (var (equipped, effect, index) in fighter.Caster.Rescues())
            {
                if (fighter.HealthPoints == 0 || (long)fighter.HealthPoints * 100 >= (long)effect.HitPointsBelow * maximum)
                {
                    continue;
                }

                // 回復量四捨五入成 0 時不算發動：不扣次數、不記事件
                var heal = Math.Clamp(BattleModifiers.Round(maximum * effect.PercentOfMaximumHitPoints / 100), 0, maximum - fighter.HealthPoints);
                if (heal == 0 || !fighter.Caster.UseRescue(equipped, index))
                {
                    continue;
                }

                fighter.HealthPoints += heal;
                Record(new SkillEvent(atSeconds, fighter.Side, equipped.Skill.Id, equipped.Skill.Name, equipped.Skill.Role, equipped.Level, fighter.ManaPoints, heal,
                    Triggered: true, TriggerKind: SkillTriggerKind.Rescued));
            }
        }

        // 受到傷害後的 HP：會歸零而且還有撐住可用時剩 1 HP，撐住的技能事件等傷害的事件記下後再記
        int AfterDamage(Fighter fighter, int damage)
        {
            if (damage > 0 && !rescueDue.Contains(fighter))
            {
                rescueDue.Add(fighter);
            }

            var after = Math.Max(0, fighter.HealthPoints - damage);
            fighter.LastDamageEndured = false;
            if (after == 0 && fighter.HealthPoints > 0 && fighter.Caster.Endure() is { } skill)
            {
                fighter.Endured = skill;
                fighter.LastDamageEndured = true;
                return 1;
            }

            return after;
        }

        // 傷害改扣 SP（規格 skill-effects「Taking a share of damage from SP」）：damage 是護甲、抵抗、減傷、上限都算完的一次傷害，
        // holderModifiers 是 holder 這時的修正；從 holder 的 SP 扣掉改扣的那一份並回傳，呼叫端只把剩下的扣 HP；已經倒下的一方不改扣
        static int TakeSkillPoints(Fighter holder, int damage, BattleModifiers holderModifiers)
        {
            if (holder.HealthPoints == 0)
            {
                return 0;
            }

            var share = holderModifiers.SkillPointsShareOf(damage, holder.ManaPoints);
            holder.ManaPoints -= share;
            return share;
        }

        // 扣守方的 HP；對怪物的傷害計入累計傷害
        void Damage(Fighter defender, int damage)
        {
            defender.HealthPoints = AfterDamage(defender, damage);
            if (defender == monsterFighter)
            {
                damageDealt += damage;
            }
        }

        // 雙方目前的技能修正與套用後的能力值；對手側的修正只取落在對方身上的
        void ApplyModifiers()
        {
            playerFighter.Modifiers = OwnModifiers(playerFighter, CombatSide.Monster);
            monsterFighter.Modifiers = monsterFighter.Caster.Against(monsterTarget.Side);
            playerFighter.State = StateOf(playerFighter, monsterFighter);
            monsterFighter.State = StateOf(monsterFighter, monsterTarget);
            if (petFighter is not null)
            {
                petFighter.Modifiers = OwnModifiers(petFighter, CombatSide.Monster);
                petFighter.State = StateOf(petFighter, monsterFighter);
            }
        }

        // fighter 面對 facing 時的能力值：自己的效果，加上落在牠身上的對手效果——怪物身上同時有主角與在場寵物的（規格 pet-combat「Effects stay with the combatant they belong to」）
        CombatantState StateOf(Fighter fighter, Fighter facing)
        {
            var state = OwnModifiers(fighter, facing.Side).ApplyToCaster(fighter.Initial);
            if (fighter != monsterFighter)
            {
                return monsterFighter.Caster.Against(fighter.Side).ApplyToOpponent(state);
            }

            state = playerFighter.Caster.Against(CombatSide.Monster).ApplyToOpponent(state);
            return PetOnField() ? petFighter!.Caster.Against(CombatSide.Monster).ApplyToOpponent(state) : state;
        }

        // 寵物在場（登場後、倒下前）才有效果作用在怪物身上；倒下時牠的持續效果全部結束
        bool PetOnField() => petOnField && petFighter is not null;

        // 每一下結算前，雙方只在 HP 低時生效的效果以目前的 HP 重新判斷（不擲骰）
        void UpdateHealthPoints()
        {
            if (playerFighter.Caster.UpdateHealthPoints(playerFighter.HealthPoints) | monsterFighter.Caster.UpdateHealthPoints(monsterFighter.HealthPoints))
            {
                ApplyModifiers();
            }
        }

        // 動作發生在目前的時鐘，之後時鐘往前走一個動作
        double Act()
        {
            var atSeconds = clock;
            clock += BattleTiming.ActionSeconds;
            return atSeconds;
        }

        // target 對 from 的異常狀態的抵抗率（%）：雙方的能力都含目前的技能修正（自己的，加上對方落在自己身上的）
        double ResistanceOf(Fighter target, Fighter from)
        {
            return CombatFormulas.StatusResistance(StateOf(target, from).StatusResistance, StateOf(from, target).Spirit);
        }

        bool Escapes()
        {
            var playerModifiers = OwnModifiers(playerFighter, CombatSide.Monster);
            var monsterModifiers = monsterFighter.Caster.Against(CombatSide.Player);
            var escaping = monsterModifiers.ApplyToOpponent(playerModifiers.ApplyToCaster(player));
            var chasing = playerModifiers.ApplyToOpponent(monsterModifiers.ApplyToCaster(monster));
            return EscapeRules.Succeeds(random, escaping.Agility, chasing.Agility, playerModifiers.EscapeBonus);
        }

        // 回傳主角或怪物是否倒下；出手結束後，攻擊技能作用在出手者自己身上的效果失效，之後對手的出手不再算進去
        bool Strike(CombatSide side)
        {
            var attacker = FighterOf(side);
            Throw(() => Attack(attacker));
            attacker.Caster.EndAttack();
            ApplyModifiers();
            recorder?.Refresh();
            return Over();
        }

        // holder 的開場暈眩上在 opponent 身上
        void OpeningStuns(Fighter holder, Fighter opponent)
        {
            foreach (var (skill, stun) in holder.Caster.RollOpeningStuns(random, ResistanceOf(opponent, holder)))
            {
                opponent.Caster.Stun(holder.Side, skill, stun);
            }
        }

        // 普通攻擊打哪幾面：玩家照職業打一份或兩份（不擲骰），怪物每次擲一面
        IReadOnlyList<AttackKind> NormalAttackKinds(Fighter attacker) =>
            attacker == playerFighter ? RoundResolver.PlayerKinds(attacker.State) : [RoundResolver.MonsterKind(attacker.State, random)];

        // 一方對一方的一次出手。普通攻擊：連打時每一份各自的下數，第 n 下只打下數夠的那幾份；攻擊技能有出手清單時改照順序打每一筆（見 skill-strikes），
        // 每下各自擲骰，對手倒下照打完、出手者倒下（被反射）就停。整次出手佔一個動作，各下平均分在裡面；被暈眩的那一次也佔一個
        void Attack(Fighter attacker)
        {
            var defender = OpponentOf(attacker);
            attacker.Caster.MarkActed();
            if (attacker.Caster.IsStunned)
            {
                Record(new AttackEvent(Act(), attacker.Side, [], Damage: 0, ElementMultiplier: 1.0, defender.HealthPoints, Stunned: true) { Target = defender.Side });
                return;
            }

            // 攻擊技能的事件緊接在這次出手之前；削減對手 HP 的攻擊技能可能直接打倒對手，這次出手照打。
            // 主角發動時寵物在不在場，決定之後補不補一下
            var petAtActivation = attacker == playerFighter && PetOnField();
            CastEach(attacker, (opponent, settle) => attacker.Caster.CastAttack(() => ResourcesOf(attacker), random, opponent, settle));
            ApplyModifiers();

            // 攻擊技能有出手清單時，這次出手改照順序打每一筆（每下一份、照那一筆的設定），不打普通攻擊；
            // 怪物這時不選普通攻擊的面，也不擲選面的骰，每一下的判定面照那一筆
            var strikeHits = HitsOf(attacker.Caster.AttackStrikes);
            var progress = new StrikeProgress();
            var actionKinds = strikeHits.Count == 0 || attacker == playerFighter ? NormalAttackKinds(attacker) : null;
            var hits = strikeHits.Count > 0 ? strikeHits.Count : actionKinds!.Max(ModifiersOf(attacker, defender).HitsOf);
            var attackSeconds = Act();
            var (landed, landedDamage, landedCritical) = (0, 0L, false);
            var lastHitSeconds = attackSeconds;
            var thrown = false;
            NextHitBoost? nextHit = null;
            for (var hit = 0; hit < hits; hit++)
            {
                if (strikeHits.Count > 0 && !progress.Throws(strikeHits[hit]))
                {
                    continue;
                }

                // 生效中的下一擊從丟出第一下起套在這次出手的每一下
                if (!thrown)
                {
                    nextHit = attacker.Caster.TakeNextHit();
                    thrown = true;
                }

                UpdateHealthPoints();
                var hitSeconds = attackSeconds + hit * BattleTiming.ActionSeconds / hits;
                lastHitSeconds = hitSeconds;
                // 怪物出手清單的一下：來源是普通攻擊的每一下照普通攻擊選面（擲骰同普通攻擊）；來源是兩面的一下兩份都打，面在打完後照打中的那份算
                var hitKinds = actionKinds
                    ?? strikeHits[hit].Strike.Source switch
                    {
                        StrikeSource.NormalAttack => NormalAttackKinds(attacker),
                        StrikeSource.BothDamage => [AttackKind.Physical],
                        _ => [strikeHits[hit].Strike.JudgedSide],
                    };
                var (attacking, defending) = (ModifiersOf(attacker, defender), ModifiersOf(defender, attacker));
                var result = strikeHits.Count > 0
                    ? RoundResolver.SkillHit(attacking.AttackingAs(attacker.Now), defending.DefendingAs(defender.Now), strikeHits[hit].Strike, random,
                        attacking, defending, attacker.Caster.AttackSkillPointsSpent, normalAttackKinds: hitKinds, nextHit: nextHit)
                    : RoundResolver.Strike(attacking.AttackingAs(attacker.State), defending.DefendingAs(defender.State),
                        hitKinds.Where(kind => hit < attacking.HitsOf(kind)).ToList(), random, attacking, defending,
                        anyBonusKinds: hitKinds, nextHit: nextHit);
                (result, var reflectedDown) = SettleHit(attacker, defender, result, defending, hitSeconds, attacker.Caster.AttackSkillId, nextHit: nextHit is not null);
                if (reflectedDown)
                {
                    break;
                }

                var damage = result.Damage;
                // 兩面的一下任一份打中就算打中，打中的任一份暴擊就算暴擊；怪物追加出手的選面照第一份打中的那份
                var landedPart = result.Parts.FirstOrDefault(part => part.Hit);
                var hitPart = landedPart is not null;

                // 出手清單的一下：打中的計數與傷害給等出手打完的效果；那一筆第一次打中時觸發它的命中後效果，馬上生效、後面幾下吃得到
                var landedHit = strikeHits.Count > 0 && hitPart;
                if (landedHit)
                {
                    progress.Landed(result);
                    AttackSkillHitLanded(attacker);
                    landed++;
                    landedDamage += damage;
                    landedCritical |= result.Parts.Any(part => part.Hit && part.Critical);
                }

                if (landedHit
                    && attacker.Caster.StrikeLanded(strikeHits[hit].Entry, damage, attacker.HealthPoints, attacker.ManaPoints, random, defender.HealthPoints, defender.ManaPoints,
                        defender.Initial.MaxManaPoints, ResistanceOf(defender, attacker), opponentMaxHealthPoints: defender.Initial.MaxHealthPoints) is { } triggered)
                {
                    RecordTriggered(attacker, triggered, hitSeconds);
                    ApplyModifiers();
                }

                HitSkills(attacker, result, hitSeconds);

                // 普通攻擊打中：普通攻擊命中後的效果當場生效，再追加出手。攻擊技能打的只有視為普通攻擊的那一筆算
                var normalAttack = strikeHits.Count > 0 ? strikeHits[hit].Strike.CountsAsNormalAttack : !attacker.Caster.IsAttacking;
                if (normalAttack && hitPart)
                {
                    foreach (var cast in attacker.Caster.NormalAttackLanded(attacker.HealthPoints, attacker.ManaPoints))
                    {
                        Record(SkillEventOf(cast, attacker.Side, defender, hitSeconds) with
                        {
                            Triggered = true,
                            CooldownReductions = attacker == playerFighter ? cast.CooldownReductions : [],
                        });
                    }
                }

                if (normalAttack && hitPart)
                {
                    FollowUp(attacker, attacker == playerFighter ? hitKinds : [landedPart!.Kind], hitSeconds);
                }

                // 攻擊方在追加出手裡被反射打倒時，剩下的下不打；對手倒下照打完
                if (attacker.HealthPoints == 0)
                {
                    break;
                }
            }

            // 出手清單打完後，等出手打完的效果依命中結果生效；自己被反射打倒時不生效
            if (strikeHits.Count > 0 && attacker.HealthPoints > 0
                && attacker.Caster.StrikesDone(landed, landedCritical, ClampToInt(landedDamage), attacker.HealthPoints, attacker.ManaPoints, random, defender.HealthPoints, defender.ManaPoints,
                    defender.Initial.MaxManaPoints, ResistanceOf(defender, attacker), opponentMaxHealthPoints: defender.Initial.MaxHealthPoints) is { } waited)
            {
                RecordTriggered(attacker, waited, lastHitSeconds);
            }

            attacker.Caster.EndNextHit();

            // 主角的攻擊技能有寵物補一下：發動時就在場、現在還在場的寵物補一下，主角還站著才補
            if (petAtActivation && strikeHits.Count > 0 && attacker.Caster.AttackPetAssist is { } assist && PetOnField() && playerFighter.HealthPoints > 0)
            {
                PetAssistHit(assist);
            }
        }

        // 寵物補的一下：照來源是普通攻擊的一下，由寵物照自己的能力與效果打怪物、佔一個動作的時間；不是寵物的行動（不擲活力與暈眩、不試寵物的技能），
        // 不觸發寵物的任何技能或效果（命中後技能、追加出手、累加、斬殺），也不算主角的命中。對怪物是一下普通的命中
        void PetAssistHit(PetAssistEffect assist)
        {
            var pet = petFighter!;
            UpdateHealthPoints();
            var percent = assist.Bonus is { } bonus && (long)pet.HealthPoints * 100 > (long)bonus.PetHitPointsAbove * pet.Initial.MaxHealthPoints
                ? assist.Percent * (100 + bonus.Percent) / 100
                : assist.Percent;
            var strike = new SkillStrike(StrikeSource.NormalAttack, percent, 1, DamageType: null, JudgedAs: null)
            {
                Modifiers = assist.AlwaysHit == true ? [new StrikeModifier(StrikeModifierKind.AlwaysHit, null, null, null)] : [],
            };
            var (attacking, defending) = (ModifiersOf(pet, monsterFighter), ModifiersOf(monsterFighter, pet));
            var nextHit = pet.Caster.TakeNextHit();
            var result = RoundResolver.SkillHit(attacking.AttackingAs(pet.Now), defending.DefendingAs(monsterFighter.Now), strike, random, attacking, defending, 0,
                normalAttackKinds: NormalAttackKinds(pet), nextHit: nextHit);
            SettleHit(pet, monsterFighter, result, defending, Act(), playerFighter.Caster.AttackSkillId, executes: false, nextHit: nextHit is not null);
            pet.Caster.EndNextHit();
        }

        // 這一回合要落下的延遲出手（規格 skill-strikes「A level's strikes can be delayed」）：主角的、寵物的、怪物的，各自照發動的先後。
        // 退場的寵物等著的出手取消。回傳主角或怪物倒下
        bool LandDelayedStrikes()
        {
            // 落下時開始的效果、冷卻與封鎖，不論哪一方的，都從這一回合起算
            foreach (var fighter in Fighters())
            {
                fighter.Caster.BeginLandings();
            }

            var over = LandEach();
            foreach (var fighter in Fighters())
            {
                fighter.Caster.EndLandings();
            }

            return over;
        }

        bool LandEach()
        {
            var landed = false;
            var fallsBefore = petFalls;
            foreach (var fighter in Fighters())
            {
                foreach (var pending in fighter.Caster.TakeDueStrikes())
                {
                    if (fighter == petFighter && (petFallen || petFalls != fallsBefore))
                    {
                        continue;
                    }

                    landed = true;
                    fighter.Caster.BeginLanding(pending);
                    Throw(() => Land(fighter, pending, fallsBefore));
                    if (Over())
                    {
                        return true;
                    }
                }
            }

            if (landed)
            {
                AimAt(playerFighter);
                ApplyModifiers();
            }

            return false;
        }

        // 一份延遲出手落下：記一筆觸發的技能事件，再照出手清單打每一下，整次佔一個動作、各下平均分在裡面。不是一次行動：
        // 不擲暈眩、不算普通攻擊、不追加出手，迴避觸發的必定命中與必定暴擊不用在它身上、也不被它用掉。
        // 怪物的打發動那一回合的目標，是寵物而寵物已經退場時改打主角
        void Land(Fighter attacker, PendingStrikes pending, int fallsBefore)
        {
            if (attacker == monsterFighter)
            {
                AimAt(pending.Target switch
                {
                    CombatSide.Pet when !FellSince(petFighter!, fallsBefore) => petFighter!,
                    CombatSide.Pet or CombatSide.Player => playerFighter,
                    _ => throw new ArgumentOutOfRangeException(nameof(pending), pending.Target, "怪物的延遲出手只會打寵物或主角"),
                });
            }

            var defender = OpponentOf(attacker);
            ApplyModifiers();
            var equipped = pending.Skill;
            var landingSeconds = Act();
            Record(new SkillEvent(landingSeconds, attacker.Side, equipped.Skill.Id, equipped.Skill.Name, equipped.Skill.Role, equipped.Level, attacker.ManaPoints, Heal: 0,
                Triggered: true, TriggerKind: SkillTriggerKind.Delayed));
            var strikeHits = HitsOf(equipped.Skill.LevelAt(equipped.Level).Strikes);
            var progress = new StrikeProgress();
            var actionKinds = attacker == playerFighter ? NormalAttackKinds(attacker) : null;
            var (landed, landedDamage, landedCritical) = (0, 0L, false);
            var lastHitSeconds = landingSeconds;
            for (var hit = 0; hit < strikeHits.Count; hit++)
            {
                if (!progress.Throws(strikeHits[hit]))
                {
                    continue;
                }

                UpdateHealthPoints();
                var hitSeconds = landingSeconds + hit * BattleTiming.ActionSeconds / strikeHits.Count;
                lastHitSeconds = hitSeconds;
                var (strike, entry) = strikeHits[hit];
                var hitKinds = actionKinds
                    ?? strike.Source switch
                    {
                        StrikeSource.NormalAttack => NormalAttackKinds(attacker),
                        StrikeSource.BothDamage => [AttackKind.Physical],
                        _ => [strike.JudgedSide],
                    };
                var attacking = ModifiersOf(attacker, defender) with { GuaranteedHit = false, GuaranteedCritical = false };
                var defending = ModifiersOf(defender, attacker);
                var result = RoundResolver.SkillHit(attacking.AttackingAs(attacker.Now), defending.DefendingAs(defender.Now), strike, random,
                    attacking, defending, pending.SkillPointsSpent, normalAttackKinds: hitKinds);
                (result, var reflectedDown) = SettleHit(attacker, defender, result, defending, hitSeconds, equipped.Skill.Id);
                if (reflectedDown)
                {
                    return;
                }

                var damage = result.Damage;
                var hitPart = result.Parts.Any(part => part.Hit);

                if (hitPart)
                {
                    progress.Landed(result);
                    AttackSkillHitLanded(attacker);
                    landed++;
                    landedDamage += damage;
                    landedCritical |= result.Parts.Any(part => part.Hit && part.Critical);
                    if (attacker.Caster.StrikeLanded(entry, damage, attacker.HealthPoints, attacker.ManaPoints, random, defender.HealthPoints, defender.ManaPoints,
                            defender.Initial.MaxManaPoints, ResistanceOf(defender, attacker), equipped, defender.Initial.MaxHealthPoints) is { } triggered)
                    {
                        RecordTriggered(attacker, triggered, hitSeconds);
                        ApplyModifiers();
                    }
                }

                HitSkills(attacker, result, hitSeconds);
            }

            if (attacker.Caster.StrikesDone(landed, landedCritical, ClampToInt(landedDamage), attacker.HealthPoints, attacker.ManaPoints, random, defender.HealthPoints, defender.ManaPoints,
                    defender.Initial.MaxManaPoints, ResistanceOf(defender, attacker), equipped, defender.Initial.MaxHealthPoints) is { } waited)
            {
                RecordTriggered(attacker, waited, lastHitSeconds);
                ApplyModifiers();
            }
        }

        // 普通攻擊命中後的技能（規格 skill-strikes「Skills can follow the caster's normal attack」）：先記一筆觸發的技能事件，
        // 再馬上打那一級的出手清單，時間都跟著那一下普通攻擊；這些下照出手清單的規則，不再追加出手。kinds 是來源為普通攻擊的一下打的面
        // 追加出手一招判定、結算（含它的出手清單）完才判定下一招；對手倒下照追加。
        // 攻擊方被反射打倒後剩下的招照舊判定（擲骰、開始冷卻），但不結算
        void FollowUp(Fighter attacker, IReadOnlyList<AttackKind> kinds, double atSeconds)
        {
            var stopped = false;
            attacker.Caster.CastFollowUp(() => ResourcesOf(attacker), random, () => SkillOpponentOf(attacker), cast =>
            {
                if (!stopped)
                {
                    stopped = FollowUpCast(attacker, kinds, atSeconds, cast);
                }
            });
        }

        // 一招追加出手：記事件（替寵物回血的緊接在後）、打它的出手清單。回傳攻擊方是否被反射打倒
        bool FollowUpCast(Fighter attacker, IReadOnlyList<AttackKind> kinds, double atSeconds, SkillCast cast)
        {
            var defender = OpponentOf(attacker);
            Record(SkillEventOf(Apply(attacker, cast), attacker.Side, defender, atSeconds) with { Triggered = true, TriggerKind = SkillTriggerKind.FollowUp });
            RestorePet(attacker, cast, atSeconds);
            RecordAmplified(attacker, cast, atSeconds);
            Rescue(atSeconds);
            ApplyModifiers();
            var (landed, landedDamage, landedCritical) = (0, 0L, false);
            var progress = new StrikeProgress();
            foreach (var (strike, entry) in HitsOf(cast.Equipped.Skill.LevelAt(cast.Equipped.Level).Strikes))
            {
                if (!progress.Throws((strike, entry)))
                {
                    continue;
                }

                UpdateHealthPoints();
                var (attacking, defending) = (ModifiersOf(attacker, defender), ModifiersOf(defender, attacker));
                var result = RoundResolver.SkillHit(attacking.AttackingAs(attacker.Now), defending.DefendingAs(defender.Now), strike, random,
                    attacking, defending, cast.SkillPointsSpent, normalAttackKinds: kinds);
                (result, var reflectedDown) = SettleHit(attacker, defender, result, defending, atSeconds, cast.Equipped.Skill.Id);
                if (reflectedDown)
                {
                    return true;
                }

                var damage = result.Damage;
                // 兩面的一下任一份打中就算打中
                var hitPart = result.Parts.Any(part => part.Hit);

                if (hitPart)
                {
                    progress.Landed(result);
                    landed++;
                    landedDamage += damage;
                    landedCritical |= result.Parts.Any(part => part.Hit && part.Critical);
                    if (attacker.Caster.StrikeLanded(entry, damage, attacker.HealthPoints, attacker.ManaPoints, random, defender.HealthPoints, defender.ManaPoints,
                            defender.Initial.MaxManaPoints, ResistanceOf(defender, attacker), cast.Equipped, defender.Initial.MaxHealthPoints) is { } triggered)
                    {
                        RecordTriggered(attacker, triggered, atSeconds);
                        ApplyModifiers();
                    }
                }

                HitSkills(attacker, result, atSeconds);
            }

            if (attacker.Caster.StrikesDone(landed, landedCritical, ClampToInt(landedDamage), attacker.HealthPoints, attacker.ManaPoints, random, defender.HealthPoints, defender.ManaPoints,
                    defender.Initial.MaxManaPoints, ResistanceOf(defender, attacker), cast.Equipped, defender.Initial.MaxHealthPoints) is { } waited)
            {
                RecordTriggered(attacker, waited, atSeconds);
                ApplyModifiers();
            }

            return false;
        }

        // 一下的結算，行動、延遲出手與追加出手共用：改扣 SP、扣 HP、記攻擊事件、處決、反射、低血回復，
        // 攻擊方沒被反射打倒、守方還站著時再看迴避後生效的效果。回傳扣掉改扣 SP 那一份之後的結果，與攻擊方是否被反射打倒
        // skillId：打出這一下的技能，普通攻擊是 null。executes：攻擊方的斬殺照常試（寵物補的一下不試）
        (StrikeResult Result, bool ReflectedDown) SettleHit(Fighter attacker, Fighter defender, StrikeResult result, BattleModifiers defending, double atSeconds, string? skillId, bool executes = true, bool nextHit = false)
        {
            var skillPointsLoss = TakeSkillPoints(defender, result.Damage, defending);
            result = result.Lowered(skillPointsLoss);
            Damage(defender, result.Damage);
            Record(new AttackEvent(atSeconds, attacker.Side, result.Parts, result.Damage, result.ElementMultiplier, defender.HealthPoints)
                { Target = defender.Side, TargetManaPointsLoss = skillPointsLoss, SkillId = skillId, NextHit = nextHit });
            if (executes)
            {
                Execute(attacker, defender, result, atSeconds);
            }

            Reflect(defender, attacker, result, atSeconds);
            var reflectedDown = attacker.HealthPoints == 0;
            Rescue(atSeconds);
            if (!reflectedDown && defender.HealthPoints > 0 && EvadedPhysical(result) && defender.Caster.Evaded())
            {
                ApplyModifiers();
                recorder?.Refresh();
            }

            return (result, reflectedDown);
        }

        // 一下結算之後：打中時先給累加的效果加層（這一下自己不吃新的一層）、沒有任何一份打中時帶 resetOnMiss 的層數歸零，再由物理判定打中的第一份試一次物理命中後的技能、
        // 魔法判定打中的每一份各試一次魔法命中後的技能（規格 skill-effects「Skills can follow the caster's magic hits」）
        void HitSkills(Fighter attacker, StrikeResult result, double hitSeconds)
        {
            var landed = result.Parts.Any(part => part.Hit);
            if (landed ? attacker.Caster.AttackHitLanded() : attacker.Caster.AttackHitMissed())
            {
                ApplyModifiers();
                recorder?.Refresh();
            }

            if (result.Parts.FirstOrDefault(part => part.Kind == AttackKind.Physical && part.Hit) is { } physicalHit)
            {
                AfterHitSkills(attacker, SkillTiming.AfterHit, physicalHit.Damage, physicalHit.Critical, hitSeconds);
            }

            foreach (var magicHit in result.Parts.Where(part => part.Kind == AttackKind.Magic && part.Hit))
            {
                AfterHitSkills(attacker, SkillTiming.AfterMagicHit, magicHit.Damage, magicHit.Critical, hitSeconds);
            }
        }

        void AfterHitSkills(Fighter attacker, SkillTiming timing, int damage, bool critical, double hitSeconds)
        {
            CastEach(attacker, (opponent, settle) => attacker.Caster.CastAfterHit(timing, damage, () => ResourcesOf(attacker), random, opponent, settle, critical), hitSeconds);
        }

        // 有一方倒下了（攻擊方也可能被反射打倒）
        bool Over() => playerFighter.HealthPoints == 0 || monsterFighter.HealthPoints == 0;

        // 打中 holder 的一下結算、事件記下之後，holder 生效中的反射照生效的順序各反射一次（規格 skill-effects「Reflecting damage back」）：
        // 這一下把 holder 打到 0 HP 時、holder 暈眩中不反射；攻擊方倒下後後面的不再反射。每次反射記一筆觸發的技能事件，時間跟著那一下。
        // 反射落在打出這一下的那一方（寵物打的反射回寵物）
        void Reflect(Fighter holder, Fighter attacker, StrikeResult result, double atSeconds)
        {
            if (holder.HealthPoints == 0 || holder.Caster.IsStunned)
            {
                return;
            }

            foreach (var (equipped, effect) in holder.Caster.Reflects())
            {
                if (attacker.HealthPoints == 0)
                {
                    break;
                }

                var attackerModifiers = ModifiersOf(attacker, holder);
                var (reflected, trueDamage) = RoundResolver.Reflected(result, effect.Percent, attacker.State, attackerModifiers);
                if (reflected <= 0)
                {
                    continue;
                }

                var restore = effect.RestorePercentOfMaximumHitPoints is { } percent ? BattleModifiers.Round(holder.Initial.MaxHealthPoints * percent / 100) : 0;
                var skillPointsLoss = TakeSkillPoints(attacker, reflected, attackerModifiers);
                var damage = reflected - skillPointsLoss;
                Damage(attacker, damage);
                var heal = Math.Clamp(restore, 0, holder.Initial.MaxHealthPoints - holder.HealthPoints);
                holder.HealthPoints += heal;
                Record(new SkillEvent(atSeconds, holder.Side, equipped.Skill.Id, equipped.Skill.Name, equipped.Skill.Role, equipped.Level, holder.ManaPoints, heal, damage, attacker.HealthPoints,
                    OpponentManaPointsLoss: skillPointsLoss, TrueDamage: trueDamage, Triggered: true, TriggerKind: SkillTriggerKind.Reflected) { Opponent = attacker.Side });
                RescueReflected(attacker, atSeconds);
            }
        }

        // 攻擊方的一下打中而且暴擊（兩面的一下任一份暴擊就算）、結算之後，守方還站著且 HP 低於斬殺的門檻時，剩下的 HP 全部扣掉：
        // 不過護甲與減傷、不受單次傷害上限限制，撐住照樣有效；這一下本身就致命、靠撐住才沒倒下時不斬殺；攻擊方暈眩中（延遲出手落下時）不斬殺；在反射之前，所以被斬殺的一方不反射（規格 skill-effects「Executing a weakened opponent on a critical hit」）
        void Execute(Fighter attacker, Fighter defender, StrikeResult result, double atSeconds)
        {
            if (attacker.Caster.IsStunned || !result.Parts.Any(part => part.Hit && part.Critical) || attacker.Caster.Execution() is not { } execution)
            {
                return;
            }

            var (skill, effect) = execution;
            var healthPoints = defender.HealthPoints;
            if (healthPoints == 0 || defender.LastDamageEndured || healthPoints * 100.0 >= effect.OpponentHitPointsBelow * defender.Initial.MaxHealthPoints)
            {
                return;
            }

            defender.HealthPoints = AfterDamage(defender, healthPoints);
            if (defender == monsterFighter)
            {
                damageDealt += healthPoints - defender.HealthPoints;
            }

            Record(new SkillEvent(atSeconds, attacker.Side, skill.Skill.Id, skill.Skill.Name, skill.Skill.Role, skill.Level, attacker.ManaPoints, Heal: 0, healthPoints - defender.HealthPoints, defender.HealthPoints,
                TrueDamage: true, Triggered: true, TriggerKind: SkillTriggerKind.Executed) { Opponent = defender.Side });
        }

        // 玩家出手前（技能判定之前）喝藥水：先看 HP 藥水，再用喝完之後的數值看 SP 藥水。
        // 不佔用這回合的攻擊、不擲骰；喝一瓶佔一個動作。暈眩中不喝
        void DrinkPotions()
        {
            if (playerFighter.Caster.IsStunned)
            {
                return;
            }

            if (PotionRules.ShouldDrink(carried.Health, playerFighter.HealthPoints, player.MaxHealthPoints, healthPotionsUsed))
            {
                healthPotionsUsed++;
                Drink(carried.Health!);
            }

            if (PotionRules.ShouldDrink(carried.Mana, playerFighter.ManaPoints, player.MaxManaPoints, manaPotionsUsed))
            {
                manaPotionsUsed++;
                Drink(carried.Mana!);
            }
        }

        void Drink(ChosenPotion potion)
        {
            var healthPointsGained = Math.Min(potion.HealthPoints, player.MaxHealthPoints - playerFighter.HealthPoints);
            var manaPointsGained = Math.Min(potion.ManaPoints, player.MaxManaPoints - playerFighter.ManaPoints);
            playerFighter.HealthPoints += healthPointsGained;
            playerFighter.ManaPoints += manaPointsGained;
            carried = carried.Drink(potion.ItemId);
            Record(new PotionEvent(Act(), potion.ItemId, potion.Name, healthPointsGained, manaPointsGained, potion.Quantity - 1));
        }

        // 一招一招施放：每一招判定前取對手目前的樣子（怪物的目標寵物中途倒下後是主角），發動的那一招馬上結算、記事件，才判定下一招
        //（規格 pet-combat「The monster's effects on an opponent fall on its target of that round」）。
        // 出手前與回合結束的每一招各佔一個動作；命中後觸發的技能帶那一下的時間（atSeconds）、記成觸發的，不佔時間
        void CastEach(Fighter caster, Action<Func<SkillCaster.SkillOpponent>, Action<SkillCast>> cast, double? atSeconds = null) =>
            cast(() => SkillOpponentOf(caster), settled =>
            {
                var applied = Apply(caster, settled);
                var opponent = OpponentOf(caster);
                var at = atSeconds ?? Act();
                var activated = caster == playerFighter && atSeconds is null;
                Record(SkillEventOf(applied, caster.Side, opponent, at) with
                {
                    Triggered = atSeconds is not null,
                    Slot = activated ? applied.Equipped.Slot : null,
                    CooldownRounds = activated ? applied.Equipped.Skill.LevelAt(applied.Equipped.Level).Cooldown : null,
                });
                RestorePet(caster, applied, at);
                BringPet(caster, applied, at);
                RecordAmplified(caster, settled, at);
                Rescue(at);
            });

        // 施放時放大擲中時，每個擲中的技能一筆事件，緊接在發動的事件之後、對手的 Rescued 之前
        void RecordAmplified(Fighter caster, SkillCast cast, double atSeconds)
        {
            foreach (var holder in cast.AmplifiedBy)
            {
                Record(new SkillEvent(atSeconds, caster.Side, holder.Skill.Id, holder.Skill.Name, holder.Skill.Role, holder.Level, caster.ManaPoints, Heal: 0,
                    Triggered: true, TriggerKind: SkillTriggerKind.Amplified));
            }
        }

        static SkillCaster.CasterResources ResourcesOf(Fighter caster) => new(caster.HealthPoints, caster.ManaPoints);

        SkillCaster.SkillOpponent SkillOpponentOf(Fighter caster)
        {
            var opponent = OpponentOf(caster);
            return new(opponent.HealthPoints, opponent.ManaPoints, opponent.Initial.MaxManaPoints, ResistanceOf(opponent, caster), opponent.Initial.MaxHealthPoints);
        }

        // 攻擊技能的一下打中：施放者持續中的效果延長，其中的暈眩與沉默跟著加到對手身上
        void AttackSkillHitLanded(Fighter attacker)
        {
            foreach (var extended in attacker.Caster.AttackSkillHitLanded())
            {
                if (extended.On is { } side)
                {
                    FighterOf(side).Caster.ExtendAilment(attacker.Side, extended);
                }
            }

            recorder?.Refresh();
        }

        // 命中後效果與等出手打完的效果：有量才記一筆觸發的技能事件，帶觸發那一下的時間、不佔時間
        void RecordTriggered(Fighter caster, SkillCast cast, double atSeconds)
        {
            cast = Apply(caster, cast);
            if (HasAmount(cast))
            {
                Record(SkillEventOf(cast, caster.Side, OpponentOf(caster), atSeconds) with { Triggered = true });
            }

            else
            {
                recorder?.Refresh();
            }

            BringPet(caster, cast, atSeconds);
            Rescue(atSeconds);
        }

        // 技能結算後施放者的 HP、SP 與對對手的影響；削減對手 HP 的量套上對手的單次傷害上限，回傳套上之後的結算結果給事件用
        SkillCast Apply(Fighter caster, SkillCast cast)
        {
            var opponent = OpponentOf(caster);
            cast = cast with { OpponentDamage = opponent.Caster.Current.Capped(cast.OpponentDamage, opponent.Initial.MaxHealthPoints) };
            caster.HealthPoints = cast.HealthPointsAfter;
            caster.ManaPoints = cast.ManaPointsAfter;
            // 先扣削減的 SP，傷害改扣的那一份以剩下的 SP 為限，事件的削減 SP 是兩者相加
            opponent.ManaPoints = Math.Max(0, opponent.ManaPoints - cast.OpponentManaPointsLoss);
            var skillPointsLoss = TakeSkillPoints(opponent, cast.OpponentDamage, opponent.Caster.Current);
            cast = cast with { OpponentDamage = cast.OpponentDamage - skillPointsLoss, OpponentManaPointsLoss = cast.OpponentManaPointsLoss + skillPointsLoss };
            Damage(opponent, cast.OpponentDamage);
            foreach (var stun in cast.Stuns)
            {
                opponent.Caster.Stun(caster.Side, cast.Equipped, stun);
            }

            foreach (var silence in cast.Silences)
            {
                opponent.Caster.Silence(caster.Side, cast.Equipped, silence);
            }

            // 對象是我方：帶著在場寵物的主角先解沒寫對象的（自己的），再只選一次對象——先看主角身上有沒有減益，沒有再看寵物——
            // 同一級的數量全給牠（規格 skill-effects「Restores and cleanses can go to an ally」）；其他施放者和沒寫對象的一樣解自己的
            var allies = caster == playerFighter && PetOnField();
            if (cast.Cleanses + (allies ? 0 : cast.AllyCleanses) > 0)
            {
                Cleanse(caster, cast.Cleanses + (allies ? 0 : cast.AllyCleanses));
            }

            if (allies && cast.AllyCleanses > 0 && new[] { playerFighter, petFighter! }.FirstOrDefault(ally => AfflictionsOf(ally).Any()) is { } afflicted)
            {
                Cleanse(afflicted, cast.AllyCleanses);
            }

            return cast;
        }

        // fighter 身上解得掉的減益與它的來源：主角、寵物身上的是怪物施加的，怪物身上的是主角與在場寵物施加的。OnHolder 是記在被上的一方身上的（暈眩與沉默）
        IEnumerable<(Fighter Source, Affliction Affliction, bool OnHolder)> AfflictionsOf(Fighter fighter)
        {
            Fighter[] sources = fighter != monsterFighter ? [monsterFighter] : PetOnField() ? [playerFighter, petFighter!] : [playerFighter];
            return sources.SelectMany(source => source.Caster.AfflictionsOn(fighter.Side).Select(affliction => (source, affliction, false)))
                .Concat(fighter.Caster.Ailments().Select(ailment => (FighterOf(ailment.From), ailment.Affliction, true)));
        }

        // 解除 fighter 身上最多 count 個減益（規格 skill-effects「Removing harmful effects from the caster」）：
        // 先暈眩、再沉默、再持續傷害、最後能力降低；同一種先解剩餘回合多的，再來主角的先於寵物的、技能欄位、效果順序
        void Cleanse(Fighter fighter, int count)
        {
            var chosen = AfflictionsOf(fighter)
                .OrderBy(entry => entry.Affliction.Rank).ThenByDescending(entry => entry.Affliction.RemainingRounds).ThenBy(entry => entry.Source == petFighter)
                .ThenBy(entry => entry.Affliction.Skill.Slot).ThenBy(entry => entry.Affliction.Order)
                .Take(count)
                .ToList();
            foreach (var (source, ailment, _) in chosen.Where(entry => entry.OnHolder))
            {
                fighter.Caster.EndAilment(source.Side, ailment);
            }

            foreach (var group in chosen.Where(entry => !entry.OnHolder).GroupBy(entry => entry.Source))
            {
                group.Key.Caster.Lift(group.Select(entry => entry.Affliction));
            }

            if (chosen.Count > 0)
            {
                ApplyModifiers();
            }
        }

        // 回合結束時機的技能：玩家、這回合有動且還站著的寵物、怪物；回傳是否有人倒下
        bool RoundEndSkills()
        {
            foreach (var fighter in (Fighter?[])[playerFighter, petActs && petFighter!.HealthPoints > 0 ? petFighter : null])
            {
                if (fighter is null)
                {
                    continue;
                }

                CastEach(fighter, (opponent, settle) => fighter.Caster.CastAtRoundEnd(() => ResourcesOf(fighter), random, opponent, settle));
                if (monsterFighter.HealthPoints == 0)
                {
                    return true;
                }
            }

            CastEach(monsterFighter, (opponent, settle) => monsterFighter.Caster.CastAtRoundEnd(() => ResourcesOf(monsterFighter), random, opponent, settle));
            return playerFighter.HealthPoints == 0;
        }

        // 回合開頭結算持續傷害，我方造成的（怪物身上的）先、怪物造成的後，每個各佔一個動作；真實傷害：不看護甲與減傷。回傳是否有人倒下
        bool DamageOverTime()
        {
            // 主角的、在場寵物的、怪物對主角的、怪物對在場寵物的依序結算；寵物在這裡倒下時戰鬥繼續
            var ticks = OnField().Where(caster => caster != monsterFighter).Select(caster => (caster, target: monsterFighter))
                .Concat(OnField().Where(target => target != monsterFighter).Select(target => (caster: monsterFighter, target)))
                .ToList();
            foreach (var (caster, target) in ticks)
            {
                if (target.HealthPoints == 0)
                {
                    continue;
                }

                var fallsBefore = petFalls;
                foreach (var (equipped, amount, layers) in caster.Caster.DamageOverTimeOn(target.Side))
                {
                    // 強化持續傷害：自己的百分比合計（技能加上補正與等級獎勵）與暴擊，都在捨入之前（規格 skill-effects「Strengthening damage over time」）
                    var (attacking, defending) = (ModifiersOf(caster, target), ModifiersOf(target, caster));
                    var boosted = amount * (1 + (attacking.DamageOverTimePercent + caster.Now.DamageOverTimePercent) / 100);
                    var criticalDamage = attacking.DamageOverTimeCritical ? RoundResolver.TickCritical(caster.Now, target.Now, attacking, defending, random) : null;
                    if (criticalDamage is { } percent)
                    {
                        boosted = boosted * percent / 100;
                    }

                    // 每一跳至少 1，不乘抵抗率：抵抗只在施加時擲（規格 combat-formulas「Spirit resists stun, silence and damage over time」）
                    var tick = target.Caster.Current.Capped(CombatFormulas.DamageOverTimeTick(boosted), target.Initial.MaxHealthPoints);
                    var skillPointsLoss = TakeSkillPoints(target, tick, target.Caster.Current);
                    var damage = tick - skillPointsLoss;
                    Damage(target, damage);
                    var tickSeconds = Act();
                    Record(new SkillEvent(tickSeconds, caster.Side, equipped.Skill.Id, equipped.Skill.Name, equipped.Skill.Role, equipped.Level,
                        caster.ManaPoints, Heal: 0, damage, target.HealthPoints, OpponentManaPointsLoss: skillPointsLoss, Lasting: true, TrueDamage: true) { Opponent = target.Side, Layers = layers, Critical = criticalDamage is not null });
                    Rescue(tickSeconds);
                    if (FellSince(target, fallsBefore))
                    {
                        if (target == petFighter)
                        {
                            break;
                        }

                        return true;
                    }
                }
            }

            return false;
        }

        // 持續傷害之後的每回合回復，玩家的、在場寵物的、怪物的依序；每個技能最多補滿，有回復量才記一筆持續的技能事件。
        // 發動的技能佔一個動作；常駐的記在當下的時間、不推進時鐘（規格 skill-effects「Restoring over rounds」）
        void RestoreOverTime()
        {
            // 「有增益」裡只在 HP 低時生效的效果看這一步的 HP（持續傷害剛跳過）
            if (OnField().Aggregate(false, (changed, fighter) => fighter.Caster.UpdateHealthPoints(fighter.HealthPoints) | changed))
            {
                ApplyModifiers();
            }

            foreach (var fighter in OnField())
            {
                foreach (var (equipped, healthPoints, manaPoints, petHealthPoints) in fighter.Caster.RestoreOverTimeBySkill(CompanionOf(fighter)?.Caster.BuffsCompanion() ?? false))
                {
                    // 同一招回主角與回寵物的一跳是同一個時間
                    double? tickSeconds = null;
                    double TickSeconds() => tickSeconds ??= equipped.Skill.IsAlwaysOn ? clock : Act();
                    var heal = Math.Clamp(healthPoints, 0, fighter.Initial.MaxHealthPoints - fighter.HealthPoints);
                    var gain = Math.Clamp(manaPoints, 0, fighter.Initial.MaxManaPoints - fighter.ManaPoints);
                    if (heal + gain > 0)
                    {
                        fighter.HealthPoints += heal;
                        fighter.ManaPoints += gain;
                        Record(new SkillEvent(TickSeconds(), fighter.Side, equipped.Skill.Id, equipped.Skill.Name, equipped.Skill.Role, equipped.Level, fighter.ManaPoints, heal,
                            ManaPointsGain: gain, Lasting: true));
                    }

                    // 主角對象是我方、選到寵物的持續回復：記成施放者是寵物、主角這一招的持續事件
                    var petHeal = fighter == playerFighter && PetOnField() ? Math.Clamp(petHealthPoints, 0, petFighter!.Initial.MaxHealthPoints - petFighter.HealthPoints) : 0;
                    if (petHeal > 0)
                    {
                        petFighter!.HealthPoints += petHeal;
                        Record(new SkillEvent(TickSeconds(), CombatSide.Pet, equipped.Skill.Id, equipped.Skill.Name, equipped.Skill.Role, equipped.Level, petFighter.ManaPoints, petHeal, Lasting: true));
                    }
                }
            }
        }

        IEnumerable<Fighter> OnField() => PetOnField() ? [playerFighter, petFighter!, monsterFighter] : [playerFighter, monsterFighter];

        IEnumerable<Fighter> Fighters() => petFighter is null ? [playerFighter, monsterFighter] : [playerFighter, petFighter, monsterFighter];

        BattleOutcome Outcome(CombatSide? winner, int rounds) =>
            new(events, winner, rounds, ClampToInt(damageDealt), player with { HealthPoints = playerFighter.HealthPoints, ManaPoints = playerFighter.ManaPoints },
                monster with { HealthPoints = monsterFighter.HealthPoints, ManaPoints = monsterFighter.ManaPoints }, carried,
                MoneySpent: money - playerFighter.Caster.Money ?? 0, DurationSeconds: clock) { Snapshots = recorder?.Result };
    }

    // 發動當下對對手的傷害只有削減目前 HP 的百分比，是真實傷害；對對手做了任何事（傷害、削減 SP、封鎖、持續效果）時記下對手是哪一方
    private static SkillEvent SkillEventOf(SkillCast cast, CombatSide side, Fighter opponent, double atSeconds) =>
        new(atSeconds, side, cast.Equipped.Skill.Id, cast.Equipped.Skill.Name, cast.Equipped.Skill.Role, cast.Equipped.Level,
            cast.ManaPointsAfter, cast.Heal, cast.OpponentDamage, cast.OpponentDamage > 0 ? opponent.HealthPoints : null, cast.HealthPointsCost, cast.ManaPointsCost, cast.MoneyCost,
            cast.OpponentManaPointsLoss, cast.ManaPointsGain, TrueDamage: cast.OpponentDamage > 0)
        {
            Opponent = cast.OpponentDamage > 0 || cast.OpponentManaPointsLoss > 0 || cast.SilenceRounds > 0 || cast.AfflictsOpponent ? opponent.Side : null,
            SilenceRounds = cast.SilenceRounds,
        };

    // 這一下有照物理判定的一份沒打中（守方迴避）
    private static bool EvadedPhysical(StrikeResult result) => result.Parts.Any(part => part.Kind == AttackKind.Physical && !part.Hit);

    // 一下的傷害可以超過對手剩下的 HP，整次出手的總和用 long 累加，交出去前夾回 int
    private static int ClampToInt(long value) => (int)Math.Min(value, int.MaxValue);

    // 觸發的效果有沒有要記的：回復 HP、SP，對對手造成傷害、減少 SP、封鎖，或在對手身上留下持續效果
    private static bool HasAmount(SkillCast cast) =>
        cast.Heal > 0 || cast.ManaPointsGain > 0 || cast.OpponentDamage > 0 || cast.OpponentManaPointsLoss > 0 || cast.SilenceRounds > 0 || cast.AfflictsOpponent;

    // 一次發動的出手清單打到哪：等前面全部命中（或全部暴擊）的一筆，在它的第一下決定整筆打不打；略過的不擲命中、不算落空
    //（規格 skill-strikes「A strike entry can wait for the earlier entries」）。打中的下與它暴擊了沒由呼叫端記
    private sealed class StrikeProgress
    {
        private int thrown;
        private int landed;
        private int critical;
        private int decidedEntry = -1;
        private bool skipping;

        public bool Throws((SkillStrike Strike, int Entry) hit)
        {
            if (hit.Entry != decidedEntry)
            {
                decidedEntry = hit.Entry;
                skipping = hit.Strike.When switch
                {
                    null => false,
                    StrikeWhen.AllPreviousStrikesHit => landed < thrown,
                    StrikeWhen.AllPreviousStrikesCritical => critical < thrown,
                    _ => throw new InvalidOperationException($"出手的條件無法辨識：{hit.Strike.When}"),
                };
            }

            if (!skipping)
            {
                thrown++;
            }

            return !skipping;
        }

        // 兩面的一下打中的任一份暴擊就算暴擊
        public void Landed(StrikeResult result)
        {
            landed++;
            if (result.Parts.Any(part => part.Hit && part.Critical))
            {
                critical++;
            }
        }
    }

    // 戰鬥中一方的目前狀態：HP、SP、技能施放、本回合的技能修正與套用後的能力值、撐住的紀錄
    private sealed class Fighter(CombatSide side, CombatantState initial, SkillCaster caster)
    {
        public CombatSide Side { get; } = side;

        // 進戰鬥時的狀態（含上限）；套用技能修正時以它為底
        public CombatantState Initial { get; } = initial;

        public SkillCaster Caster { get; } = caster;

        public int HealthPoints { get; set; } = initial.HealthPoints;

        public int ManaPoints { get; set; } = initial.ManaPoints;

        // 本回合的技能修正與套用後的能力值；每回合開頭都會重新指定
        public BattleModifiers Modifiers { get; set; } = caster.Current;

        public CombatantState State { get; set; } = initial;

        // 這一下傷害讓這一方撐住了，等傷害的事件記下後接著記
        public EquippedSkill? Endured { get; set; }

        // 最近一次受到的傷害是否靠撐住才沒倒下；那一下本身就致命時不斬殺
        public bool LastDamageEndured { get; set; }

        // 套用修正後的能力帶上目前的 HP，給看對手 HP 的出手調整判斷
        public CombatantState Now => State with { HealthPoints = HealthPoints };
    }

    // 出手清單展開成逐下的清單：每一筆照它的下數重複，順序照清單；Entry 是那一下屬於第幾筆（從 0 起）
    private static IReadOnlyList<(SkillStrike Strike, int Entry)> HitsOf(IReadOnlyList<SkillStrike> strikes) =>
        [.. strikes.SelectMany((strike, entry) => Enumerable.Repeat((strike, entry), strike.Hits))];

    private static CombatSide Opponent(CombatSide side) => side == CombatSide.Player ? CombatSide.Monster : CombatSide.Player;
}
