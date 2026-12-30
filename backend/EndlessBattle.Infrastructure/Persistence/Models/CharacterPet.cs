using System;
using System.Collections.Generic;

namespace EndlessBattle.Infrastructure.Persistence.Models;

public partial class CharacterPet
{
    public long Id { get; set; }

    public long CharacterId { get; set; }

    public string MonsterId { get; set; } = null!;

    public string Name { get; set; } = null!;

    public sbyte Personality { get; set; }

    public int Satiety { get; set; }

    public int Intimacy { get; set; }

    public bool Carried { get; set; }

    public DateTime BornAt { get; set; }

    public DateTime HungerSince { get; set; }

    public int Level { get; set; }

    public int IntimacyWins { get; set; }

    public int Experience { get; set; }

    public short FruitPhysicalDamage { get; set; }

    public short FruitMagicDamage { get; set; }

    public short FruitHealthPoints { get; set; }

    public short FruitEntry { get; set; }

    public bool IsLocked { get; set; }

    public virtual Character Character { get; set; } = null!;
}
