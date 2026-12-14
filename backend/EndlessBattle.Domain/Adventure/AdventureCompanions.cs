using EndlessBattle.Domain.Pets;

namespace EndlessBattle.Domain.Adventure;

// 推進時隨行的同伴；CarriedPet 為攜帶中的寵物與牠的物種，null 表示沒有。PetCount 是全部寵物數（攜帶＋獸欄）
public sealed record AdventureCompanions(CarriedPet? CarriedPet = null, int PetCount = 0);
