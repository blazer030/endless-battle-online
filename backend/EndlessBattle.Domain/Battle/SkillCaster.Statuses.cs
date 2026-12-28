using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Battle;

// 一招這一刻在某一方身上生效的效果；Application 每次發動、觸發或上到身上就變大，用來分辨是不是重新上的
public sealed record SkillInForce(EquippedSkill Skill, int? RemainingRounds, int? Stacks, IReadOnlyList<SkillEffect> Effects, long Application = 0);

// 快照用的狀態清單（規格 battle-simulation「A simulation reports both sides after every event」）：只讀，不改變施放者
public sealed partial class SkillCaster
{
    // 常駐技能：整場都在，列那一級的全部效果
    public IReadOnlyList<SkillInForce> PermanentSkills() => [.. skills.Where(equipped => equipped.Skill.IsAlwaysOn).Select(Permanent)];

    // 自己有期限的效果：有條件的技能發動後持續的，以及命中後、出手打完後或迴避後開始的；對象是寵物的不算，迴避後的必定命中見 GuaranteesInForce
    public IReadOnlyList<SkillInForce> LastingOnCaster()
    {
        List<SkillInForce> lasting = [];
        foreach (var equipped in skills.Where(IsInEffect))
        {
            List<EffectInForce> effects =
            [
                .. EffectsInForce(equipped, facing: null).Where(entry => !(entry.FromLevel && equipped.Skill.IsAlwaysOn)
                    && SkillPartRules.PresenceOf(entry.Effect) == EffectPresence.Caster && !IsEvasionGuarantee(entry.Effect) && !IsOver(equipped, entry.Effect)),
            ];
            Add(lasting, equipped, effects);
        }

        return lasting;

        // 對象是我方、選到寵物的回復不在自己身上；撐住的次數用完就沒有了
        bool IsOver(EquippedSkill equipped, SkillEffect effect) => effect switch
        {
            RestoreOverTimeEffect restore => ToAlly(restore) && restoringPet.Contains(equipped),
            EndureEffect => enduredUses.GetValueOrDefault(equipped) >= ActiveEffects(equipped).OfType<EndureEffect>().Sum(endure => endure.Uses),
            _ => false,
        };
    }

    // 迴避後給的必定命中與必定暴擊，期限跟同一招的其他效果不同，所以自己一筆：到自己下一次出手結束，這一回合已經出手就是到下一回合
    public IReadOnlyList<SkillInForce> GuaranteesInForce() =>
        [.. guaranteedBy.Select(entry => new SkillInForce(entry.Skill, actedRound == CurrentRound ? 2 : 1, Stacks: null,
            [.. entry.Skill.Skill.LevelAt(entry.Skill.Level).Effects.Where(IsEvasionGuarantee)], entry.Application))];

    private static bool IsEvasionGuarantee(SkillEffect effect) => effect is GuaranteedStrikeEffect { Trigger: SkillEffectTrigger.Evaded };

    // 給夥伴的能力增減（對象是我方）：常駐技能與有期限的分開
    public IReadOnlyList<(SkillInForce Skill, bool Permanent)> OnCompanion()
    {
        List<(SkillInForce, bool)> shared = [];
        foreach (var equipped in skills.Where(IsInEffect))
        {
            var effects = EffectsInForce(equipped, facing: null).Where(entry => entry.Effect is StatChangeEffect { Target: SkillTarget.OwnSide }).ToList();
            if (equipped.Skill.IsAlwaysOn && effects.Any(entry => entry.FromLevel))
            {
                shared.Add((Permanent(equipped), true));
                effects.RemoveAll(entry => entry.FromLevel);
            }

            if (effects.Count > 0)
            {
                shared.Add((Merged(equipped, effects), false));
            }
        }

        return shared;
    }

    // 落在 side 身上的效果；暈眩與沉默記在被上的一方，見 AilmentsInForce
    public IReadOnlyList<SkillInForce> LastingOnOpponent(CombatSide side)
    {
        List<SkillInForce> lasting = [];
        foreach (var equipped in skills)
        {
            List<EffectInForce> effects = IsInEffect(equipped)
                ? [.. EffectsInForce(equipped, side).Where(entry => SkillPartRules.PresenceOf(entry.Effect) == EffectPresence.Opponent)]
                : [];
            var layered = damageOverTime.GetValueOrDefault(equipped, []).Where(target => target.Layered is not null && (target.Afflicted is null || target.Afflicted == side)).ToList();
            effects.AddRange(layered.Select(target => new EffectInForce(target.Layered!, target.Layered!.Rounds - Elapsed(target.LayeredStarted), false, target.LayeredApplication, target.Layers)));
            Add(lasting, equipped, effects);
        }

        return lasting;
    }

    // 身上的暈眩與沉默（含對手常駐技能的開場暈眩），一招一筆；下一回合才開始的也算
    public IReadOnlyList<(CombatSide From, SkillInForce Skill)> AilmentsInForce() =>
        [.. stuns.Where(stun => stun.Last >= CurrentRound).Select(stun => (stun.From, stun.Skill, stun.Effect, Remaining: stun.Last - Math.Max(stun.First, CurrentRound) + 1, stun.Application))
            .Concat(silences.Where(silence => silence.Last >= CurrentRound).Select(silence => (silence.From, silence.Skill, silence.Effect, Remaining: silence.Last - CurrentRound + 1, silence.Application)))
            .GroupBy(ailment => (ailment.From, ailment.Skill.Slot))
            .Select(group => (group.Key.From, new SkillInForce(group.First().Skill, group.Max(ailment => ailment.Remaining), Stacks: null,
                Distinct(group.Select(ailment => ailment.Effect).OfType<SkillEffect>()), group.Max(ailment => ailment.Application))))];

    // 還沒被吃掉的下一擊；正在進行的這次出手吃到的不算
    public IReadOnlyList<SkillInForce> NextHitsInForce() =>
        [.. nextHits.Where(entry => !ReferenceEquals(takenNextHits.GetValueOrDefault(entry.Key), entry.Value))
            .Select(entry => new SkillInForce(entry.Key, RemainingRounds: null, Stacks: null, entry.Value, activations.GetValueOrDefault(entry.Key)))];

    private SkillInForce Permanent(EquippedSkill equipped)
    {
        var effects = equipped.Skill.LevelAt(equipped.Level).Effects;
        return new SkillInForce(equipped, RemainingRounds: null, StacksOf(effects), effects);
    }

    private void Add(List<SkillInForce> lasting, EquippedSkill equipped, List<EffectInForce> effects)
    {
        if (effects.Count > 0)
        {
            lasting.Add(Merged(equipped, effects));
        }
    }

    // 同一招的幾個效果合成一筆：剩餘回合取最久的，有一個沒有期限就沒有期限
    private SkillInForce Merged(EquippedSkill equipped, List<EffectInForce> effects) => new(
        equipped,
        effects.Any(entry => entry.RemainingRounds is null) ? null : effects.Max(entry => entry.RemainingRounds),
        effects.Max(entry => entry.Stacks) ?? StacksOf(effects.Select(entry => entry.Effect)),
        Distinct(effects.Select(entry => entry.Effect)),
        effects.Max(entry => entry.Application));

    private int? StacksOf(IEnumerable<SkillEffect> effects) =>
        effects.Where(effect => stackingEffects.Any(stacking => ReferenceEquals(stacking.Effect, effect))).Select(effect => (int?)LayersOf(effect)).Max();

    private static IReadOnlyList<SkillEffect> Distinct(IEnumerable<SkillEffect> effects) => [.. effects.Distinct(ReferenceEqualityComparer.Instance).Cast<SkillEffect>()];
}
