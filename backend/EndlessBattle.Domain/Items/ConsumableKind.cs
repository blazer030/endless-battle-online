namespace EndlessBattle.Domain.Items;

// StoneBox：Amount 是抽出的魔石顆數；RefineBox：Amount 是精鍊石等級；
// PetEgg：Amount 是能力倍率；ExperienceCapsule：Amount 是經驗值；
// Elixir：效果在 ItemDefinition.Elixir
public enum ConsumableKind
{
    None,
    Supply,
    StatPotion,
    BagExpansion,
    StoneBox,
    RefineBox,
    PetEgg,
    ExperienceCapsule,
    Elixir,
}
