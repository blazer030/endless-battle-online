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
        Run(player, monster, skills, supply: null, random);

    // supply 為補給欄的補給品，null 表示沒有；剩餘數量由 BattleOutcome.Supply 帶回
    public static BattleOutcome Run(
        CombatantState player, CombatantState monster, IReadOnlyList<EquippedSkill> skills, SupplyState? supply, IRandomSource random) =>
        Run(player, monster, skills, supply, random, pet: null);

    // pet 為攜帶中的寵物，null 表示沒有（不擲任何寵物的骰）；escapeHealthPointsPercent 為 0 表示不逃（不擲逃跑的骰）；
    // money 是玩家身上的錢，給金錢消耗的技能用，null 表示不限（不扣）；monsterSkills 是怪物的技能，沒有技能時不擲任何骰
    public static BattleOutcome Run(
        CombatantState player,
        CombatantState monster,
        IReadOnlyList<EquippedSkill> skills,
        SupplyState? supply,
        IRandomSource random,
        PetCombatant? pet,
        int escapeHealthPointsPercent = 0,
        long? money = null,
        IReadOnlyList<EquippedSkill>? monsterSkills = null)
    {
        var events = new List<BattleEvent>();
        var playerHealthPoints = player.HealthPoints;
        var playerManaPoints = player.ManaPoints;
        var monsterHealthPoints = monster.HealthPoints;
        var monsterManaPoints = monster.ManaPoints;
        var damageDealt = 0;
        var playerCaster = new SkillCaster(player, skills, monster, money);
        var monsterCaster = new SkillCaster(monster, monsterSkills ?? [], player);
        var potionsUsed = 0;
        // 代擋量 ≤ 0 表示寵物不在場（退出這一場），不再代擋也不再出手
        var guard = pet?.Guard ?? 0;
        // 這一下傷害讓某一方撐住了，等傷害的事件記下後接著記
        EquippedSkill? playerEndured = null;
        EquippedSkill? monsterEndured = null;
        // 最近一次受到的傷害是否靠撐住才沒倒下；那一下本身就致命時不斬殺
        var playerLastDamageEndured = false;
        var monsterLastDamageEndured = false;

        // 本回合雙方的技能修正與套用後的能力值；每回合開頭都會重新指定，這裡的初值只是讓區域函式能捕捉
        var playerModifiers = playerCaster.Current;
        var monsterModifiers = monsterCaster.Current;
        var fighter = player;
        var opponent = monster;
        // 戰鬥內的時鐘：從開場延遲開始，每記下一個動作就往前走一個動作的長度
        var clock = BattleTiming.EncounterLeadSeconds;

        for (var round = 1; round <= MaxRounds; round++)
        {
            Record(new RoundEvent(clock, round));

            // 持續傷害在倒數之前結算，跳數才和持續回合相同；第 1 回合還沒有持續傷害
            if (DamageOverTime())
            {
                var loser = monsterHealthPoints == 0 ? CombatSide.Monster : CombatSide.Player;
                Record(new DefeatEvent(events[^1].AtSeconds, loser));
                return Outcome(Opponent(loser), round);
            }

            RestoreOverTime();
            playerCaster.ExpireAtRoundStart();
            monsterCaster.ExpireAtRoundStart();
            DrinkPotion();

            // 第 2 回合起，喝完補給後 HP 仍低於門檻才擲逃跑；逃跑率加成看回合開頭失效後的修正（敏捷不受技能影響）
            if (round > 1 && EscapeRules.ShouldTry(playerHealthPoints, player.MaxHealthPoints, escapeHealthPointsPercent) && Escapes())
            {
                Record(new EscapeEvent(Act()));
                return Outcome(null, round) with { Escaped = true };
            }

            RecordPlayer(playerCaster.CastBeforeAttack(playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints, monster.MaxManaPoints, ResistanceOf(CombatSide.Monster)));
            if (monsterHealthPoints == 0)
            {
                Record(new DefeatEvent(events[^1].AtSeconds, CombatSide.Monster));
                return Outcome(CombatSide.Player, round);
            }

            // 怪物接在玩家之後施放
            RecordMonster(monsterCaster.CastBeforeAttack(monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints, player.MaxManaPoints, ResistanceOf(CombatSide.Player)));
            if (playerHealthPoints == 0)
            {
                Record(new DefeatEvent(events[^1].AtSeconds, CombatSide.Player));
                return Outcome(CombatSide.Monster, round);
            }

            ApplyModifiers();
            // 只有一方有必定先手時那一方先攻、不擲先攻；雙方都有或都沒有時照敏捷擲
            var firstAttacker = (playerCaster.ActsFirst, monsterCaster.ActsFirst) switch
            {
                (true, false) => CombatSide.Player,
                (false, true) => CombatSide.Monster,
                _ => RoundResolver.PlayerStrikesFirst(fighter.Agility, opponent.Agility, random) ? CombatSide.Player : CombatSide.Monster,
            };

            // 先攻者擊倒對手時，後攻者不再出手
            if (Strike(firstAttacker) || Strike(Opponent(firstAttacker)))
            {
                var loser = monsterHealthPoints == 0 ? CombatSide.Monster : CombatSide.Player;
                Record(new DefeatEvent(events[^1].AtSeconds, loser));
                return Outcome(Opponent(loser), round);
            }

            if (PetStrike() || RoundEndSkills())
            {
                var loser = monsterHealthPoints == 0 ? CombatSide.Monster : CombatSide.Player;
                Record(new DefeatEvent(events[^1].AtSeconds, loser));
                return Outcome(Opponent(loser), round);
            }
        }

        Record(new TimeoutEvent(clock, MaxRounds, damageDealt));
        return Outcome(null, MaxRounds);

        // 記下一筆事件；這筆是把某一方打到 1 HP 撐住的傷害時，緊接著記撐住的技能事件（規格 skill-effects「Enduring a lethal blow」）
        void Record(BattleEvent battleEvent)
        {
            events.Add(battleEvent);
            if (playerEndured is { } playerSkill)
            {
                playerEndured = null;
                events.Add(new SkillEvent(battleEvent.AtSeconds, CombatSide.Player, playerSkill.Skill.Id, playerSkill.Skill.Name, playerSkill.Level, playerManaPoints, Heal: 0,
                    Triggered: true, TriggerKind: SkillTriggerKind.Endured));
            }

            if (monsterEndured is { } monsterSkill)
            {
                monsterEndured = null;
                events.Add(new SkillEvent(battleEvent.AtSeconds, CombatSide.Monster, monsterSkill.Skill.Id, monsterSkill.Skill.Name, monsterSkill.Level, monsterManaPoints, Heal: 0,
                    Triggered: true, TriggerKind: SkillTriggerKind.Endured));
            }
        }

        // 受到傷害後的 HP：會歸零而且還有撐住可用時剩 1 HP，撐住的技能事件等傷害的事件記下後再記
        int PlayerAfterDamage(int damage)
        {
            var after = Math.Max(0, playerHealthPoints - damage);
            playerLastDamageEndured = false;
            if (after == 0 && playerHealthPoints > 0 && playerCaster.Endure() is { } skill)
            {
                playerEndured = skill;
                playerLastDamageEndured = true;
                return 1;
            }

            return after;
        }

        int MonsterAfterDamage(int damage)
        {
            var after = Math.Max(0, monsterHealthPoints - damage);
            monsterLastDamageEndured = false;
            if (after == 0 && monsterHealthPoints > 0 && monsterCaster.Endure() is { } skill)
            {
                monsterEndured = skill;
                monsterLastDamageEndured = true;
                return 1;
            }

            return after;
        }

        // 雙方目前的技能修正與套用後的能力值
        void ApplyModifiers()
        {
            playerModifiers = playerCaster.Current;
            monsterModifiers = monsterCaster.Current;
            fighter = monsterModifiers.ApplyToOpponent(playerModifiers.ApplyToCaster(player));
            opponent = playerModifiers.ApplyToOpponent(monsterModifiers.ApplyToCaster(monster));
        }

        // 每一下結算前，雙方只在 HP 低時生效的效果以目前的 HP 重新判斷（不擲骰）
        void UpdateHealthPoints()
        {
            if (playerCaster.UpdateHealthPoints(playerHealthPoints) | monsterCaster.UpdateHealthPoints(monsterHealthPoints))
            {
                ApplyModifiers();
            }
        }

        // 套用修正後的雙方帶上目前的 HP，給看對手 HP 的出手調整判斷（寵物代擋時看的仍是主人）
        CombatantState PlayerNow() => fighter with { HealthPoints = playerHealthPoints };

        CombatantState MonsterNow() => opponent with { HealthPoints = monsterHealthPoints };

        // 動作發生在目前的時鐘，之後時鐘往前走一個動作
        double Act()
        {
            var atSeconds = clock;
            clock += BattleTiming.ActionSeconds;
            return atSeconds;
        }

        // target 對異常狀態的抵抗率（%）：守方的異常狀態抵抗含目前的技能修正，攻方看精神本身
        double ResistanceOf(CombatSide target)
        {
            var playerState = monsterCaster.Current.ApplyToOpponent(playerCaster.Current.ApplyToCaster(player));
            var monsterState = playerCaster.Current.ApplyToOpponent(monsterCaster.Current.ApplyToCaster(monster));
            return target == CombatSide.Player
                ? CombatFormulas.StatusResistance(playerState.StatusResistance, monsterState.Spirit)
                : CombatFormulas.StatusResistance(monsterState.StatusResistance, playerState.Spirit);
        }

        bool Escapes()
        {
            var playerModifiers = playerCaster.Current;
            var monsterModifiers = monsterCaster.Current;
            var escaping = monsterModifiers.ApplyToOpponent(playerModifiers.ApplyToCaster(player));
            var chasing = playerModifiers.ApplyToOpponent(monsterModifiers.ApplyToCaster(monster));
            return EscapeRules.Succeeds(random, escaping.Agility, chasing.Agility, playerModifiers.EscapeBonus);
        }

        // 回傳守方是否倒下；出手結束後，攻擊技能作用在出手者自己身上的效果失效，之後對手的出手不再算進去
        bool Strike(CombatSide attacker)
        {
            var fallen = attacker == CombatSide.Player ? PlayerStrike() : MonsterStrike();
            (attacker == CombatSide.Player ? playerCaster : monsterCaster).EndAttack();
            ApplyModifiers();
            return fallen;
        }

        // 玩家照職業打一份或兩份；連打時每一份各自的下數（攻擊技能有出手設定時改打技能的一擊，見 skill-strikes），第 n 下只打下數夠的那幾份，每下各自擲骰，擊倒就停。
        // 整次出手佔一個動作，各下平均分在裡面；被暈眩的那一次也佔一個
        bool PlayerStrike()
        {
            if (monsterModifiers.StunChance > 0
                && CombatFormulas.Roll(CombatFormulas.Resist(monsterModifiers.StunChance, CombatFormulas.StatusResistance(fighter.StatusResistance, opponent.Spirit)), random))
            {
                Record(new AttackEvent(Act(), CombatSide.Player, [], Damage: 0, ElementMultiplier: 1.0, monsterHealthPoints, Stunned: true));
                return false;
            }

            // 攻擊技能的事件緊接在這次出手之前；削減對手 HP 的攻擊技能可能直接打倒怪物
            RecordPlayer(playerCaster.CastAttack(playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints, monster.MaxManaPoints, ResistanceOf(CombatSide.Monster)));
            if (monsterHealthPoints == 0)
            {
                return true;
            }

            ApplyModifiers();

            // 攻擊技能有出手清單時，這次出手改照順序打每一筆（每下一份、照那一筆的設定），不打普通攻擊
            var strikeHits = HitsOf(playerCaster.AttackStrikes);
            var progress = new StrikeProgress();
            var kinds = RoundResolver.PlayerKinds(fighter);
            var hits = strikeHits.Count > 0 ? strikeHits.Count : kinds.Max(playerModifiers.HitsOf);
            var attackSeconds = Act();
            var (landed, landedDamage, landedCritical) = (0, 0L, false);
            var lastHitSeconds = attackSeconds;
            for (var hit = 0; hit < hits; hit++)
            {
                if (strikeHits.Count > 0 && !progress.Throws(strikeHits[hit]))
                {
                    continue;
                }

                UpdateHealthPoints();
                var hitSeconds = attackSeconds + hit * BattleTiming.ActionSeconds / hits;
                lastHitSeconds = hitSeconds;
                var result = strikeHits.Count > 0
                    ? RoundResolver.SkillHit(playerModifiers.AttackingAs(fighter), monsterModifiers.DefendingAs(MonsterNow()), strikeHits[hit].Strike, random, playerModifiers, monsterModifiers, playerCaster.AttackSkillPointsSpent,
                        normalAttackKinds: kinds)
                    : RoundResolver.Strike(playerModifiers.AttackingAs(fighter), monsterModifiers.DefendingAs(opponent),
                        kinds.Where(kind => hit < playerModifiers.HitsOf(kind)).ToList(), random, playerModifiers, monsterModifiers,
                        anyBonusKinds: kinds);
                var damage = result.Damage;
                monsterHealthPoints = MonsterAfterDamage(damage);
                damageDealt += damage;
                Record(new AttackEvent(hitSeconds, CombatSide.Player, result.Parts, damage, result.ElementMultiplier, monsterHealthPoints));
                Execute(CombatSide.Player, result, hitSeconds);
                if (Reflect(CombatSide.Monster, result, hitSeconds))
                {
                    break;
                }

                if (EvadedPhysical(result) && monsterCaster.Evaded())
                {
                    ApplyModifiers();
                }

                // 出手清單的一下：打中的計數與傷害給等出手打完的效果；那一筆第一次打中時觸發它的命中後效果，馬上生效、後面幾下吃得到。
                // 來源是普通攻擊的一下可能有物理、魔法兩份：任一份打中就算打中，打中的任一份暴擊就算暴擊（同追加出手）
                var landedHit = strikeHits.Count > 0 && result.Parts.Any(part => part.Hit);
                if (landedHit)
                {
                    progress.Landed();
                    playerCaster.AttackSkillHitLanded();
                    landed++;
                    landedDamage += damage;
                    landedCritical |= result.Parts.Any(part => part.Hit && part.Critical);
                }

                if (landedHit
                    && playerCaster.StrikeLanded(strikeHits[hit].Entry, damage, playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints, monster.MaxManaPoints,
                        ResistanceOf(CombatSide.Monster)) is { } triggered)
                {
                    RecordPlayerTriggered(triggered, hitSeconds);
                    ApplyModifiers();
                }

                HitSkills(CombatSide.Player, result, hitSeconds);

                // 普通攻擊打中（攻擊技能打的不算普通攻擊）：普通攻擊命中後的效果當場生效；怪物還站著時追加出手
                if (!playerCaster.IsAttacking && result.Parts.Any(part => part.Hit))
                {
                    foreach (var cast in playerCaster.NormalAttackLanded(playerHealthPoints, playerManaPoints))
                    {
                        Record(SkillEventOf(cast, CombatSide.Player, monsterHealthPoints, hitSeconds) with { Triggered = true });
                    }
                }

                if (!playerCaster.IsAttacking && monsterHealthPoints > 0 && result.Parts.Any(part => part.Hit))
                {
                    PlayerFollowUp(kinds, hitSeconds);
                }

                if (Over())
                {
                    break;
                }
            }

            // 出手清單打完（或對手倒下而停）後，等出手打完的效果依命中結果生效；自己被反射打倒時不生效
            if (strikeHits.Count > 0 && playerHealthPoints > 0
                && playerCaster.StrikesDone(landed, landedCritical, ClampToInt(landedDamage), playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints, monster.MaxManaPoints,
                    ResistanceOf(CombatSide.Monster)) is { } waited)
            {
                RecordPlayerTriggered(waited, lastHitSeconds);
            }

            return Over();
        }

        // 普通攻擊命中後的技能（規格 skill-strikes「Skills can follow the caster's normal attack」）：先記一筆觸發的技能事件，
        // 再馬上打那一級的出手清單，時間都跟著那一下普通攻擊；這些下照出手清單的規則，不再追加出手
        void PlayerFollowUp(IReadOnlyList<AttackKind> kinds, double atSeconds)
        {
            foreach (var cast in playerCaster.CastFollowUp(playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints, monster.MaxManaPoints, ResistanceOf(CombatSide.Monster)))
            {
                Record(SkillEventOf(ApplyPlayer(cast), CombatSide.Player, monsterHealthPoints, atSeconds) with { Triggered = true, TriggerKind = SkillTriggerKind.FollowUp });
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
                    var result = RoundResolver.SkillHit(playerModifiers.AttackingAs(fighter), monsterModifiers.DefendingAs(MonsterNow()), strike, random, playerModifiers, monsterModifiers,
                        cast.SkillPointsSpent, normalAttackKinds: kinds);
                    var damage = result.Damage;
                    monsterHealthPoints = MonsterAfterDamage(damage);
                    damageDealt += damage;
                    Record(new AttackEvent(atSeconds, CombatSide.Player, result.Parts, damage, result.ElementMultiplier, monsterHealthPoints));
                    Execute(CombatSide.Player, result, atSeconds);
                    if (Reflect(CombatSide.Monster, result, atSeconds))
                    {
                        return;
                    }

                    if (EvadedPhysical(result) && monsterCaster.Evaded())
                    {
                        ApplyModifiers();
                    }

                    if (result.Parts.Any(part => part.Hit))
                    {
                        progress.Landed();
                        landed++;
                        landedDamage += damage;
                        landedCritical |= result.Parts.Any(part => part.Hit && part.Critical);
                        if (playerCaster.StrikeLanded(entry, damage, playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints, monster.MaxManaPoints,
                                ResistanceOf(CombatSide.Monster), cast.Equipped) is { } triggered)
                        {
                            RecordPlayerTriggered(triggered, atSeconds);
                            ApplyModifiers();
                        }
                    }

                    HitSkills(CombatSide.Player, result, atSeconds);
                    if (monsterHealthPoints == 0)
                    {
                        break;
                    }
                }

                if (playerCaster.StrikesDone(landed, landedCritical, ClampToInt(landedDamage), playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints,
                        monster.MaxManaPoints, ResistanceOf(CombatSide.Monster), cast.Equipped) is { } waited)
                {
                    RecordPlayerTriggered(waited, atSeconds);
                    ApplyModifiers();
                }

                if (monsterHealthPoints == 0)
                {
                    return;
                }
            }
        }

        // 打中的一下之後：先給累加的效果加層（這一下自己不吃新的一層），再由物理判定打中的第一份試一次物理命中後的技能、
        // 魔法判定打中的每一份各試一次魔法命中後的技能（規格 skill-effects「Skills can follow the caster's magic hits」）
        void HitSkills(CombatSide attacker, StrikeResult result, double hitSeconds)
        {
            if (result.Parts.Any(part => part.Hit) && (attacker == CombatSide.Player ? playerCaster : monsterCaster).AttackHitLanded())
            {
                ApplyModifiers();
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

        void AfterHitSkills(CombatSide attacker, SkillTiming timing, int damage, bool critical, double hitSeconds)
        {
            if (attacker == CombatSide.Player)
            {
                RecordPlayer(playerCaster.CastAfterHit(timing, damage, playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints, monster.MaxManaPoints,
                    ResistanceOf(CombatSide.Monster), critical), hitSeconds);
                return;
            }

            RecordMonster(monsterCaster.CastAfterHit(timing, damage, monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints, player.MaxManaPoints,
                ResistanceOf(CombatSide.Player), critical), hitSeconds);
        }

        bool MonsterStrike()
        {
            if (playerModifiers.StunChance > 0
                && CombatFormulas.Roll(CombatFormulas.Resist(playerModifiers.StunChance, CombatFormulas.StatusResistance(opponent.StatusResistance, fighter.Spirit)), random))
            {
                Record(new AttackEvent(Act(), CombatSide.Monster, [], Damage: 0, ElementMultiplier: 1.0, playerHealthPoints, Stunned: true));
                return false;
            }

            RecordMonster(monsterCaster.CastAttack(monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints, player.MaxManaPoints, ResistanceOf(CombatSide.Player)));
            if (playerHealthPoints == 0)
            {
                return true;
            }

            ApplyModifiers();

            // 有出手清單時不選普通攻擊的那一份，也不擲選份的骰；每一下的判定面照那一筆
            var strikeHits = HitsOf(monsterCaster.AttackStrikes);
            var progress = new StrikeProgress();
            AttackKind? normalKind = strikeHits.Count > 0 ? null : RoundResolver.MonsterKind(opponent, random);
            var hits = normalKind is { } kind ? monsterModifiers.HitsOf(kind) : strikeHits.Count;
            var attackSeconds = Act();
            var (landed, landedDamage, landedCritical) = (0, 0L, false);
            var lastHitSeconds = attackSeconds;
            for (var hit = 0; hit < hits; hit++)
            {
                if (normalKind is null && !progress.Throws(strikeHits[hit]))
                {
                    continue;
                }

                UpdateHealthPoints();
                var hitSeconds = attackSeconds + hit * BattleTiming.ActionSeconds / hits;
                lastHitSeconds = hitSeconds;
                // 來源是普通攻擊的一筆每一下照普通攻擊選面（擲骰同普通攻擊）；來源是兩面的一下兩份都打，面在打完後照打中的那份算
                var monsterKind = normalKind
                    ?? strikeHits[hit].Strike.Source switch
                    {
                        StrikeSource.NormalAttack => RoundResolver.MonsterKind(opponent, random),
                        StrikeSource.BothDamage => AttackKind.Physical,
                        _ => strikeHits[hit].Strike.JudgedSide,
                    };
                var result = normalKind is null
                    ? RoundResolver.SkillHit(monsterModifiers.AttackingAs(opponent), playerModifiers.DefendingAs(PlayerNow()), strikeHits[hit].Strike, random, monsterModifiers, playerModifiers, monsterCaster.AttackSkillPointsSpent,
                        normalAttackKinds: [monsterKind])
                    : RoundResolver.Strike(monsterModifiers.AttackingAs(opponent), playerModifiers.DefendingAs(fighter), [monsterKind], random,
                        monsterModifiers, playerModifiers);
                var damage = result.Damage;
                // 兩面的一下任一份打中就算打中；追加出手的選面照第一份打中的那份
                var landedPart = result.Parts.FirstOrDefault(part => part.Hit);
                var hitPart = landedPart is not null;
                if (landedPart is not null)
                {
                    monsterKind = landedPart.Kind;
                }

                // 只有命中的那一下才擲代擋；代擋成功時整下由寵物承受，玩家沒有受傷，也不觸發怪物的命中後技能與命中後效果，不算打中
                if (hitPart && pet is not null && guard > 0 && PetBattle.Activates(pet, random))
                {
                    guard -= damage;
                    Record(new PetGuardEvent(hitSeconds, pet.Name, damage, GuardAfter: Math.Max(0, guard), Retired: guard <= 0));
                    continue;
                }

                playerHealthPoints = PlayerAfterDamage(damage);
                Record(new AttackEvent(hitSeconds, CombatSide.Monster, result.Parts, damage, result.ElementMultiplier, playerHealthPoints));
                Execute(CombatSide.Monster, result, hitSeconds);
                if (Reflect(CombatSide.Player, result, hitSeconds))
                {
                    break;
                }

                if (EvadedPhysical(result) && playerCaster.Evaded())
                {
                    ApplyModifiers();
                }

                // 同玩家：那一筆第一次打中時觸發它的命中後效果
                if (normalKind is null && hitPart)
                {
                    progress.Landed();
                    monsterCaster.AttackSkillHitLanded();
                    landed++;
                    landedDamage += damage;
                    landedCritical |= result.Parts.Any(part => part.Hit && part.Critical);
                    if (monsterCaster.StrikeLanded(strikeHits[hit].Entry, damage, monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints, player.MaxManaPoints,
                            ResistanceOf(CombatSide.Player)) is { } triggered)
                    {
                        RecordMonsterTriggered(triggered, hitSeconds);
                        ApplyModifiers();
                    }
                }

                if (hitPart)
                {
                    HitSkills(CombatSide.Monster, result, hitSeconds);
                }

                // 同玩家：普通攻擊打中時普通攻擊命中後的效果當場生效，玩家還站著時追加出手
                if (hitPart && !monsterCaster.IsAttacking)
                {
                    foreach (var cast in monsterCaster.NormalAttackLanded(monsterHealthPoints, monsterManaPoints))
                    {
                        Record(SkillEventOf(cast, CombatSide.Monster, playerHealthPoints, hitSeconds) with { Triggered = true });
                    }
                }

                if (hitPart && !monsterCaster.IsAttacking && playerHealthPoints > 0)
                {
                    MonsterFollowUp(monsterKind, hitSeconds);
                }

                if (Over())
                {
                    break;
                }
            }

            // 出手清單打完（或玩家倒下而停）後，等出手打完的效果依命中結果生效；自己被反射打倒時不生效
            if (strikeHits.Count > 0 && monsterHealthPoints > 0
                && monsterCaster.StrikesDone(landed, landedCritical, ClampToInt(landedDamage), monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints, player.MaxManaPoints,
                    ResistanceOf(CombatSide.Player)) is { } waited)
            {
                RecordMonsterTriggered(waited, lastHitSeconds);
            }

            return Over();
        }

        // 同玩家的追加出手；每一下照怪物的出手清單規則（寵物可以代擋），選面照剛才那一下普通攻擊
        void MonsterFollowUp(AttackKind kind, double atSeconds)
        {
            foreach (var cast in monsterCaster.CastFollowUp(monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints, player.MaxManaPoints, ResistanceOf(CombatSide.Player)))
            {
                Record(SkillEventOf(ApplyMonster(cast), CombatSide.Monster, playerHealthPoints, atSeconds) with { Triggered = true, TriggerKind = SkillTriggerKind.FollowUp });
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
                    var result = RoundResolver.SkillHit(monsterModifiers.AttackingAs(opponent), playerModifiers.DefendingAs(PlayerNow()), strike, random, monsterModifiers, playerModifiers,
                        cast.SkillPointsSpent, normalAttackKinds: [kind]);
                    var damage = result.Damage;
                    // 同怪物的出手：兩面的一下任一份打中就算打中
                    var hitPart = result.Parts.Any(part => part.Hit);
                    if (hitPart && pet is not null && guard > 0 && PetBattle.Activates(pet, random))
                    {
                        guard -= damage;
                        Record(new PetGuardEvent(atSeconds, pet.Name, damage, GuardAfter: Math.Max(0, guard), Retired: guard <= 0));
                        continue;
                    }

                    playerHealthPoints = PlayerAfterDamage(damage);
                    Record(new AttackEvent(atSeconds, CombatSide.Monster, result.Parts, damage, result.ElementMultiplier, playerHealthPoints));
                    Execute(CombatSide.Monster, result, atSeconds);
                    if (Reflect(CombatSide.Player, result, atSeconds))
                    {
                        return;
                    }

                    if (EvadedPhysical(result) && playerCaster.Evaded())
                    {
                        ApplyModifiers();
                    }

                    if (hitPart)
                    {
                        progress.Landed();
                        landed++;
                        landedDamage += damage;
                        landedCritical |= result.Parts.Any(part => part.Hit && part.Critical);
                        if (monsterCaster.StrikeLanded(entry, damage, monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints, player.MaxManaPoints,
                                ResistanceOf(CombatSide.Player), cast.Equipped) is { } triggered)
                        {
                            RecordMonsterTriggered(triggered, atSeconds);
                            ApplyModifiers();
                        }

                        HitSkills(CombatSide.Monster, result, atSeconds);
                    }

                    if (playerHealthPoints == 0)
                    {
                        break;
                    }
                }

                if (monsterCaster.StrikesDone(landed, landedCritical, ClampToInt(landedDamage), monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints,
                        player.MaxManaPoints, ResistanceOf(CombatSide.Player), cast.Equipped) is { } waited)
                {
                    RecordMonsterTriggered(waited, atSeconds);
                    ApplyModifiers();
                }

                if (playerHealthPoints == 0)
                {
                    return;
                }
            }
        }

        // 有一方倒下了（攻擊方也可能被反射打倒）
        bool Over() => playerHealthPoints == 0 || monsterHealthPoints == 0;

        // 打中 holder 的一下結算、事件記下之後，holder 生效中的反射照生效的順序各反射一次（規格 skill-effects「Reflecting damage back」）：
        // 這一下把 holder 打到 0 HP 時不反射；攻擊方倒下後後面的不再反射。每次反射記一筆觸發的技能事件，時間跟著那一下。
        // 回傳攻擊方是否被反射打倒
        bool Reflect(CombatSide holder, StrikeResult result, double atSeconds)
        {
            var playerHolds = holder == CombatSide.Player;
            if ((playerHolds ? playerHealthPoints : monsterHealthPoints) == 0)
            {
                return false;
            }

            foreach (var (equipped, effect) in (playerHolds ? playerCaster : monsterCaster).Reflects())
            {
                if ((playerHolds ? monsterHealthPoints : playerHealthPoints) == 0)
                {
                    break;
                }

                var (damage, trueDamage) = playerHolds
                    ? RoundResolver.Reflected(result, effect.Percent, opponent, monsterModifiers)
                    : RoundResolver.Reflected(result, effect.Percent, fighter, playerModifiers);
                if (damage <= 0)
                {
                    continue;
                }

                var holderState = playerHolds ? player : monster;
                var restore = effect.RestorePercentOfMaximumHitPoints is { } percent ? BattleModifiers.Round(holderState.MaxHealthPoints * percent / 100) : 0;
                if (playerHolds)
                {
                    monsterHealthPoints = MonsterAfterDamage(damage);
                    damageDealt += damage;
                    var heal = Math.Clamp(restore, 0, player.MaxHealthPoints - playerHealthPoints);
                    playerHealthPoints += heal;
                    Record(new SkillEvent(atSeconds, CombatSide.Player, equipped.Skill.Id, equipped.Skill.Name, equipped.Level, playerManaPoints, heal, damage, monsterHealthPoints,
                        TrueDamage: trueDamage, Triggered: true, TriggerKind: SkillTriggerKind.Reflected));
                }
                else
                {
                    playerHealthPoints = PlayerAfterDamage(damage);
                    var heal = Math.Clamp(restore, 0, monster.MaxHealthPoints - monsterHealthPoints);
                    monsterHealthPoints += heal;
                    Record(new SkillEvent(atSeconds, CombatSide.Monster, equipped.Skill.Id, equipped.Skill.Name, equipped.Level, monsterManaPoints, heal, damage, playerHealthPoints,
                        TrueDamage: trueDamage, Triggered: true, TriggerKind: SkillTriggerKind.Reflected));
                }
            }

            return (playerHolds ? monsterHealthPoints : playerHealthPoints) == 0;
        }

        // 攻擊方的一下打中而且暴擊（兩面的一下任一份暴擊就算）、結算之後，守方還站著且 HP 低於斬殺的門檻時，剩下的 HP 全部扣掉：
        // 不過護甲與減傷、不受單次傷害上限限制，撐住照樣有效；這一下本身就致命、靠撐住才沒倒下時不斬殺；在反射之前，所以被斬殺的一方不反射（規格 skill-effects「Executing a weakened opponent on a critical hit」）
        void Execute(CombatSide attacker, StrikeResult result, double atSeconds)
        {
            var playerAttacks = attacker == CombatSide.Player;
            if (!result.Parts.Any(part => part.Hit && part.Critical) || (playerAttacks ? playerCaster : monsterCaster).Execution() is not { } execution)
            {
                return;
            }

            var (skill, effect) = execution;
            var (healthPoints, maxHealthPoints) = playerAttacks ? (monsterHealthPoints, monster.MaxHealthPoints) : (playerHealthPoints, player.MaxHealthPoints);
            var enduredThisHit = playerAttacks ? monsterLastDamageEndured : playerLastDamageEndured;
            if (healthPoints == 0 || enduredThisHit || healthPoints * 100.0 >= effect.OpponentHitPointsBelow * maxHealthPoints)
            {
                return;
            }

            if (playerAttacks)
            {
                monsterHealthPoints = MonsterAfterDamage(healthPoints);
                damageDealt += healthPoints - monsterHealthPoints;
                Record(new SkillEvent(atSeconds, CombatSide.Player, skill.Skill.Id, skill.Skill.Name, skill.Level, playerManaPoints, Heal: 0, healthPoints - monsterHealthPoints, monsterHealthPoints,
                    TrueDamage: true, Triggered: true, TriggerKind: SkillTriggerKind.Executed));
                return;
            }

            playerHealthPoints = PlayerAfterDamage(healthPoints);
            Record(new SkillEvent(atSeconds, CombatSide.Monster, skill.Skill.Id, skill.Skill.Name, skill.Level, monsterManaPoints, Heal: 0, healthPoints - playerHealthPoints, playerHealthPoints,
                TrueDamage: true, Triggered: true, TriggerKind: SkillTriggerKind.Executed));
        }

        // 回傳怪物是否倒下；寵物傷害計入對怪物的累計傷害
        bool PetStrike()
        {
            if (pet is null || guard <= 0 || !PetBattle.Activates(pet, random))
            {
                return false;
            }

            UpdateHealthPoints();
            var result = PetBattle.Strike(pet, fighter, opponent, random);
            var damage = monsterModifiers.Capped(monsterModifiers.DamageTaken(result.Kind, result.Damage), monster.MaxHealthPoints);
            monsterHealthPoints = MonsterAfterDamage(damage);
            damageDealt += damage;
            Record(new PetAttackEvent(Act(), pet.Name, result.Kind, result.Hit, result.Critical, damage, monsterHealthPoints));
            return monsterHealthPoints == 0;
        }

        // 玩家出手前（技能判定之前）喝補給，不佔用這回合的攻擊、不擲骰；喝一次佔一個動作
        void DrinkPotion()
        {
            if (supply is null || !PotionRules.ShouldUse(player with { HealthPoints = playerHealthPoints, ManaPoints = playerManaPoints }, supply, potionsUsed))
            {
                return;
            }

            var healthPointsGained = Math.Min(supply.HealthPoints, player.MaxHealthPoints - playerHealthPoints);
            var manaPointsGained = Math.Min(supply.ManaPoints, player.MaxManaPoints - playerManaPoints);
            playerHealthPoints += healthPointsGained;
            playerManaPoints += manaPointsGained;
            supply = supply with { Quantity = supply.Quantity - 1 };
            potionsUsed++;
            Record(new PotionEvent(Act(), supply.ItemId, supply.Name, healthPointsGained, manaPointsGained, supply.Quantity));
        }

        // 出手前與回合結束的每一招各佔一個動作；命中後觸發的技能帶那一下的時間（atSeconds），不佔時間
        void RecordPlayer(IReadOnlyList<SkillCast> casts, double? atSeconds = null)
        {
            foreach (var cast in casts)
            {
                Record(SkillEventOf(ApplyPlayer(cast), CombatSide.Player, monsterHealthPoints, atSeconds ?? Act()));
            }
        }

        // 命中後效果與等出手打完的效果：有量才記一筆觸發的技能事件，帶觸發那一下的時間、不佔時間
        void RecordPlayerTriggered(SkillCast cast, double atSeconds)
        {
            cast = ApplyPlayer(cast);
            if (HasAmount(cast))
            {
                Record(SkillEventOf(cast, CombatSide.Player, monsterHealthPoints, atSeconds) with { Triggered = true });
            }
        }

        // 玩家技能結算後的 HP、SP 與對對手的影響；削減對手 HP 的量套上對手的單次傷害上限，回傳套上之後的結算結果給事件用
        SkillCast ApplyPlayer(SkillCast cast)
        {
            cast = cast with { OpponentDamage = monsterCaster.Current.Capped(cast.OpponentDamage, monster.MaxHealthPoints) };
            playerHealthPoints = cast.HealthPointsAfter;
            playerManaPoints = cast.ManaPointsAfter;
            monsterHealthPoints = MonsterAfterDamage(cast.OpponentDamage);
            damageDealt += cast.OpponentDamage;
            monsterManaPoints = Math.Max(0, monsterManaPoints - cast.OpponentManaPointsLoss);
            monsterCaster.Silence(cast.SilenceRounds);
            return cast;
        }

        void RecordMonster(IReadOnlyList<SkillCast> casts, double? atSeconds = null)
        {
            foreach (var cast in casts)
            {
                Record(SkillEventOf(ApplyMonster(cast), CombatSide.Monster, playerHealthPoints, atSeconds ?? Act()));
            }
        }

        void RecordMonsterTriggered(SkillCast cast, double atSeconds)
        {
            cast = ApplyMonster(cast);
            if (HasAmount(cast))
            {
                Record(SkillEventOf(cast, CombatSide.Monster, playerHealthPoints, atSeconds) with { Triggered = true });
            }
        }

        // 同 ApplyPlayer
        SkillCast ApplyMonster(SkillCast cast)
        {
            cast = cast with { OpponentDamage = playerCaster.Current.Capped(cast.OpponentDamage, player.MaxHealthPoints) };
            monsterHealthPoints = cast.HealthPointsAfter;
            monsterManaPoints = cast.ManaPointsAfter;
            playerHealthPoints = PlayerAfterDamage(cast.OpponentDamage);
            playerManaPoints = Math.Max(0, playerManaPoints - cast.OpponentManaPointsLoss);
            playerCaster.Silence(cast.SilenceRounds);
            return cast;
        }

        // 回合結束時機的技能，玩家先、怪物後；回傳是否有人倒下
        bool RoundEndSkills()
        {
            RecordPlayer(playerCaster.CastAtRoundEnd(playerHealthPoints, playerManaPoints, random, monsterHealthPoints, monsterManaPoints, monster.MaxManaPoints, ResistanceOf(CombatSide.Monster)));
            if (monsterHealthPoints == 0)
            {
                return true;
            }

            RecordMonster(monsterCaster.CastAtRoundEnd(monsterHealthPoints, monsterManaPoints, random, playerHealthPoints, playerManaPoints, player.MaxManaPoints, ResistanceOf(CombatSide.Player)));
            return playerHealthPoints == 0;
        }

        // 回合開頭結算持續傷害，玩家造成的（怪物身上的）先、怪物造成的後，每個各佔一個動作；真實傷害：不看護甲與減傷，只乘（1−對手的抵抗率）。回傳是否有人倒下
        bool DamageOverTime()
        {
            foreach (var (equipped, scaled) in playerCaster.DamageOverTimeBySkill())
            {
                var damage = monsterCaster.Current.Capped(CombatFormulas.ResistDamage(scaled, ResistanceOf(CombatSide.Monster)), monster.MaxHealthPoints);
                monsterHealthPoints = MonsterAfterDamage(damage);
                damageDealt += damage;
                Record(new SkillEvent(Act(), CombatSide.Player, equipped.Skill.Id, equipped.Skill.Name, equipped.Level,
                    playerManaPoints, Heal: 0, damage, monsterHealthPoints, Lasting: true, TrueDamage: true));
                if (monsterHealthPoints == 0)
                {
                    return true;
                }
            }

            foreach (var (equipped, scaled) in monsterCaster.DamageOverTimeBySkill())
            {
                var damage = playerCaster.Current.Capped(CombatFormulas.ResistDamage(scaled, ResistanceOf(CombatSide.Player)), player.MaxHealthPoints);
                playerHealthPoints = PlayerAfterDamage(damage);
                Record(new SkillEvent(Act(), CombatSide.Monster, equipped.Skill.Id, equipped.Skill.Name, equipped.Level,
                    monsterManaPoints, Heal: 0, damage, playerHealthPoints, Lasting: true, TrueDamage: true));
                if (playerHealthPoints == 0)
                {
                    return true;
                }
            }

            return false;
        }

        // 持續傷害之後的每回合回復，玩家的先、怪物的後；每個技能最多補滿，有回復量才記一筆持續的技能事件、佔一個動作
        void RestoreOverTime()
        {
            foreach (var (equipped, healthPoints, manaPoints) in playerCaster.RestoreOverTimeBySkill())
            {
                var heal = Math.Clamp(healthPoints, 0, player.MaxHealthPoints - playerHealthPoints);
                var gain = Math.Clamp(manaPoints, 0, player.MaxManaPoints - playerManaPoints);
                if (heal + gain > 0)
                {
                    playerHealthPoints += heal;
                    playerManaPoints += gain;
                    Record(new SkillEvent(Act(), CombatSide.Player, equipped.Skill.Id, equipped.Skill.Name, equipped.Level, playerManaPoints, heal, ManaPointsGain: gain, Lasting: true));
                }
            }

            foreach (var (equipped, healthPoints, manaPoints) in monsterCaster.RestoreOverTimeBySkill())
            {
                var heal = Math.Clamp(healthPoints, 0, monster.MaxHealthPoints - monsterHealthPoints);
                var gain = Math.Clamp(manaPoints, 0, monster.MaxManaPoints - monsterManaPoints);
                if (heal + gain > 0)
                {
                    monsterHealthPoints += heal;
                    monsterManaPoints += gain;
                    Record(new SkillEvent(Act(), CombatSide.Monster, equipped.Skill.Id, equipped.Skill.Name, equipped.Level, monsterManaPoints, heal, ManaPointsGain: gain, Lasting: true));
                }
            }
        }

        BattleOutcome Outcome(CombatSide? winner, int rounds) =>
            new(events, winner, rounds, damageDealt, player with { HealthPoints = playerHealthPoints, ManaPoints = playerManaPoints }, monster with { HealthPoints = monsterHealthPoints, ManaPoints = monsterManaPoints }, supply,
                MoneySpent: money - playerCaster.Money ?? 0, DurationSeconds: clock);
    }

    // 發動當下對對手的傷害只有削減目前 HP 的百分比，是真實傷害
    private static SkillEvent SkillEventOf(SkillCast cast, CombatSide side, int opponentHealthPoints, double atSeconds) =>
        new(atSeconds, side, cast.Equipped.Skill.Id, cast.Equipped.Skill.Name, cast.Equipped.Level,
            cast.ManaPointsAfter, cast.Heal, cast.OpponentDamage, cast.OpponentDamage > 0 ? opponentHealthPoints : null, cast.HealthPointsCost, cast.ManaPointsCost, cast.MoneyCost,
            cast.OpponentManaPointsLoss, cast.ManaPointsGain, TrueDamage: cast.OpponentDamage > 0);

    // 這一下有照物理判定的一份沒打中（守方迴避）；寵物代擋的那一下是打中的，不算
    private static bool EvadedPhysical(StrikeResult result) => result.Parts.Any(part => part.Kind == AttackKind.Physical && !part.Hit);

    // 一下的傷害可以超過對手剩下的 HP，整次出手的總和用 long 累加，交出去前夾回 int
    private static int ClampToInt(long value) => (int)Math.Min(value, int.MaxValue);

    // 觸發的效果有沒有要記的量：回復 HP、SP，對對手造成傷害或減少 SP
    private static bool HasAmount(SkillCast cast) =>
        cast.Heal > 0 || cast.ManaPointsGain > 0 || cast.OpponentDamage > 0 || cast.OpponentManaPointsLoss > 0;

    // 一次發動的出手清單打到哪：等前面全部命中的一筆，在它的第一下決定整筆打不打；略過的不擲命中、不算落空
    //（規格 skill-strikes「A strike entry can wait for the earlier entries」）。打中的下由呼叫端記，代擋的那一下不算打中
    private sealed class StrikeProgress
    {
        private int thrown;
        private int landed;
        private int decidedEntry = -1;
        private bool skipping;

        public bool Throws((SkillStrike Strike, int Entry) hit)
        {
            if (hit.Entry != decidedEntry)
            {
                decidedEntry = hit.Entry;
                skipping = hit.Strike.When == StrikeWhen.AllPreviousStrikesHit && landed < thrown;
            }

            if (!skipping)
            {
                thrown++;
            }

            return !skipping;
        }

        public void Landed() => landed++;
    }

    // 出手清單展開成逐下的清單：每一筆照它的下數重複，順序照清單；Entry 是那一下屬於第幾筆（從 0 起）
    private static IReadOnlyList<(SkillStrike Strike, int Entry)> HitsOf(IReadOnlyList<SkillStrike> strikes) =>
        [.. strikes.SelectMany((strike, entry) => Enumerable.Repeat((strike, entry), strike.Hits))];

    private static CombatSide Opponent(CombatSide side) => side == CombatSide.Player ? CombatSide.Monster : CombatSide.Player;
}
