using System;
using System.Collections.Generic;

namespace EndlessBattle.Infrastructure.Persistence.Models;

public partial class Character
{
    public long Id { get; set; }

    public long AccountId { get; set; }

    public string Name { get; set; } = null!;

    public long Exp { get; set; }

    public long Money { get; set; }

    public string? CurrentStageId { get; set; }

    public DateTime LastSettledAt { get; set; }

    public DateTime LastSeenAt { get; set; }

    public int Version { get; set; }

    public DateTime CreatedAt { get; set; }

    public int Level { get; set; }

    public long NextExp { get; set; }

    public sbyte Sex { get; set; }

    public sbyte Birth { get; set; }

    public string JobId { get; set; } = null!;

    public int BaseStr { get; set; }

    public int BaseSmart { get; set; }

    public int BaseAgi { get; set; }

    public int BaseSpirit { get; set; }

    public int Hp { get; set; }

    public int Sp { get; set; }

    public int CurrentPlaceId { get; set; }

    public sbyte? CurrentSubPlace { get; set; }

    public string BagExpansions { get; set; } = null!;

    public sbyte? AttackPreference { get; set; }

    public sbyte PotionHpPercent { get; set; }

    public sbyte PotionSpPercent { get; set; }

    public string? HealthPotionItemId { get; set; }

    public string? ManaPotionItemId { get; set; }

    public sbyte RestHpPercent { get; set; }

    public sbyte RestSpPercent { get; set; }

    public sbyte EscapeHpPercent { get; set; }

    public string? AdventureWaitKind { get; set; }

    public double? AdventureWaitSeconds { get; set; }

    public long? AdventureWaitRestCost { get; set; }

    public bool? AdventureWaitExperiencePenalty { get; set; }

    public bool? AdventureWaitDefeated { get; set; }

    public int MaxHp { get; set; }

    public int MaxSp { get; set; }

    public bool AwaitingFirstEntry { get; set; }

    public int GrowthStrength { get; set; }

    public int GrowthIntelligence { get; set; }

    public int GrowthAgility { get; set; }

    public int GrowthSpirit { get; set; }

    public int GrowthMaxHp { get; set; }

    public int GrowthMaxSp { get; set; }

    public int RebirthCount { get; set; }

    public virtual Account Account { get; set; } = null!;

    public virtual ICollection<CharacterAreaStar> CharacterAreaStars { get; set; } = new List<CharacterAreaStar>();

    public virtual CharacterAwayReport? CharacterAwayReport { get; set; }

    public virtual ICollection<CharacterBuff> CharacterBuffs { get; set; } = new List<CharacterBuff>();

    public virtual ICollection<CharacterEquipment> CharacterEquipments { get; set; } = new List<CharacterEquipment>();

    public virtual ICollection<CharacterInventory> CharacterInventories { get; set; } = new List<CharacterInventory>();

    public virtual ICollection<CharacterJobProficiency> CharacterJobProficiencies { get; set; } = new List<CharacterJobProficiency>();

    public virtual ICollection<CharacterLodging> CharacterLodgings { get; set; } = new List<CharacterLodging>();

    public virtual CharacterMercenary? CharacterMercenary { get; set; }

    public virtual ICollection<CharacterMission> CharacterMissions { get; set; } = new List<CharacterMission>();

    public virtual ICollection<CharacterPet> CharacterPets { get; set; } = new List<CharacterPet>();

    public virtual ICollection<CharacterSkillSlot> CharacterSkillSlots { get; set; } = new List<CharacterSkillSlot>();

    public virtual ICollection<CharacterSkill> CharacterSkills { get; set; } = new List<CharacterSkill>();
}
