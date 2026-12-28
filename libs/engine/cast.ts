export const peoples = [
  "Human",
  "Elf",
  "Dwarf",
  "Beastfolk",
  "Drakeborn",
  "Construct",
  "Spirit",
  "Reedkin",
];
export const trades = {
  smith: "Fit boots · +1 opening AP for the leader",
  healer: "Brew medicine · +1 shared tonic",
  salvager: "Recover materials · +1 salvage after victory",
};
export type Profile = {
  people: string;
  culture: string;
  displaced: boolean;
  trade?: keyof typeof trades;
  equipment?: "lens" | "wrap";
  ability?: "lens" | "wrap";
  reserve?: boolean;
};
export function profiles(names: string[]): Profile[] {
  return names.map((_, i) => ({
    people: peoples[i],
    culture: "",
    displaced: false,
  }));
}
export function profileIssue(names: string[], cast?: Profile[]) {
  if (cast === undefined) return "";
  if (
    !Array.isArray(cast) ||
    cast.length !== names.length ||
    cast.some(
      (p) =>
        !p ||
        typeof p.people !== "string" ||
        !p.people.trim() ||
        typeof p.culture !== "string" ||
        typeof p.displaced !== "boolean" ||
        (p.reserve !== undefined && typeof p.reserve !== "boolean") ||
        (p.ability !== undefined &&
          p.ability !== "lens" &&
          p.ability !== "wrap") ||
        (p.equipment !== undefined &&
          p.equipment !== "lens" &&
          p.equipment !== "wrap") ||
        (p.trade !== undefined && !Object.hasOwn(trades, p.trade)),
    )
  )
    return "Give each cast member a people, origin and valid trade.";
  return "";
}
