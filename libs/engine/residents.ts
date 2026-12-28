import { built, type Holdings } from "./district";
import type { Squad } from "./squad";
import type { Route } from "./frontier";
import type { ResidentBook, ResidentId } from "../project";

export const residents: ResidentBook = {
  smith: {
    name: "Mara",
    greeting:
      "Hear that dull knock? River iron remembers the flood. Give it three clean blows and it sings again.",
  },
  keeper: {
    name: "Oren",
    greeting:
      "I used to count lanterns from this bank. Now I count the people who carry them home.",
  },
};
export const errands = {
  smith: {
    name: "Before the last bell",
    task: "Finish the next shipment by the end of round 7.",
    reward: 2,
  },
  keeper: {
    name: "All hands home",
    task: "Finish the next shipment with both allies at 4 HP or more.",
    reward: 2,
  },
};
export const goods = {
  smith: {
    name: "Spring boots",
    effect: "+1 AP for the leader’s opening turn",
    building: "Workshop",
  },
  keeper: {
    name: "Ferry cordial",
    effect: "+1 tonic at deployment",
    building: "Bunkhouse",
  },
} as const;
export function initialLife() {
  return {
    packed: null as ResidentId | null,
    contract: null as ResidentId | null,
    records: { smith: 0, keeper: 0 },
    last: null as { id: ResidentId; paid: boolean } | null,
  };
}
type Ledger = Holdings & {
  salvage: number;
  life: ReturnType<typeof initialLife>;
  route: Route;
};
export function price(s: Holdings, id: ResidentId) {
  return built(s, goods[id].building) ? 1 : 2;
}
export function buy(s: Ledger, id: ResidentId, reserve: number) {
  const cost = price(s, id);
  if (s.route.active || s.life.packed || s.salvage < cost + reserve)
    return false;
  s.salvage -= cost;
  s.life.packed = id;
  return true;
}
export function prepare(b: Squad, life: Ledger["life"]) {
  if (life.packed === "smith") b.ap++;
  if (life.packed === "keeper") b.flasks++;
  return b;
}
export function sign(s: Ledger, id: ResidentId) {
  if (
    s.route.active ||
    !s.route.branch ||
    (s.life.contract && s.life.contract !== id)
  )
    return false;
  s.life.contract = s.life.contract ? null : id;
  return true;
}
export function earned(s: Ledger, b: Squad) {
  const id = s.life.contract;
  if (!id || !s.route.active || b.done !== "won") return 0;
  const met = id === "smith" ? b.turn <= 7 : b.hp >= 4 && b.otherHP >= 4;
  return met ? errands[id].reward : 0;
}
// Called at the same boundary as the delivery. Rendering a result never pays it.
export function settleVisit(s: Ledger, b: Squad) {
  if (b.done !== "won") return;
  s.life.packed = null;
  const id = s.life.contract;
  if (!s.route.active || !id) return;
  const bonus = earned(s, b);
  s.salvage += bonus;
  if (bonus) s.life.records[id]++;
  s.life.last = { id, paid: bonus > 0 };
  s.life.contract = null;
}
export function townStory(
  s: Ledger & { council: string; legacy: { predecessor: unknown } },
  id: ResidentId,
) {
  const smith = id === "smith",
    building = goods[id].building;
  const site = s.district?.find((site) => site.building === building);
  if (site?.upgrading)
    return smith
      ? "Mind the rafters. We’re fitting a second furnace while the first one’s still hot."
      : "Hear the hammering? The inn’s getting another floor. I saved the river room for the night crew.";
  if (site?.upgraded)
    return smith
      ? "Two hearths now. I can temper the mill teeth and mend a child’s kettle before noon."
      : "We filled every bed upstairs last night. Even the old pilot slept ashore.";
  if (!s.council)
    return built(s, building)
      ? smith
        ? "The forge is warm. Leave me that broken winch and a little daylight."
        : "Those bunks are dry. That’s more than I could promise anyone last winter."
      : "Until we have a place of our own, I’m buying supplies from passing barges.";
  if (s.council === "mill")
    return smith
      ? "The mill wheel caught at dawn. We rolled our first sheet of iron before the mist lifted."
      : "The mill runs again, but the lower streets still flood. My skiff is a school bus most mornings.";
  return smith
    ? "We used the pump parts for the houses. I still turn the grindstone by foot, but my sister sleeps upstairs again."
    : "The water’s gone from the lower streets. Yesterday a girl drew a boat in the dust where my ferry used to tie up.";
}
export function guildStory(
  s: Ledger & { legacy: { predecessor: unknown } },
  id: ResidentId,
) {
  const l = s.life;
  if (l.last?.id === id && !l.last.paid)
    return id === "smith"
      ? "We missed the bell. I’ll keep the fire banked for the next run."
      : "That was a rough crossing. Rest up before you take another crew out.";
  if (l.records[id])
    return id === "smith"
      ? "The nails came in before the iron cooled. Every beam on that dock has your mark now."
      : "You brought them back on their own feet. There’s a place at my table for your crew.";
  if (s.legacy.predecessor)
    return id === "smith"
      ? "Ren used to test every hinge twice. You listen to the metal first, Iri. I like that."
      : "Your first day here, Iri, you drew the currents on a flour sack. I still steer by that chart.";
  if (!s.route.branch)
    return "Open a guild branch at the ferry and I can put paid work on the board.";
  return id === "smith"
    ? "The foundry only holds a pour for seven bells. Can you get the molds through in time?"
    : "Fast boats are easy to hire. I need a captain who looks after both hands on the rope.";
}
