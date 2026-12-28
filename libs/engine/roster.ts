import { members, type Member, type Gear } from "./company";
import type { Story } from "./story";
import type { PracticeState } from "./apprentice";

export const positions = Object.keys(members) as Member[];
export const techniques = {
  lens: "Survey · +1 range",
  wrap: "Remedy · +1 tonic healing",
};
export type Tool = keyof typeof techniques;
export function initialRoster(story?: Story) {
  return (
    story?.names.map((_, i) => ({
      person: i,
      tool: story.profiles?.[i].equipment,
    })) ?? []
  );
}
export type Roster = ReturnType<typeof initialRoster>;

export function validRoster(story: Story, roster: Roster) {
  return (
    Array.isArray(roster) &&
    roster.length === story.names.length &&
    new Set(roster.map((r) => r?.person)).size === roster.length &&
    roster.every(
      (r, i) =>
        r &&
        Number.isInteger(r.person) &&
        r.person >= 0 &&
        r.person < roster.length &&
        (r.tool === undefined || r.tool === "lens" || r.tool === "wrap") &&
        (r.person === i ||
          (r.person !== 0 &&
            i !== 0 &&
            story.profiles?.some((p) => p.reserve))),
    )
  );
}

export function swapRecruit(
  story: Story,
  roster: Roster,
  bench: number,
  slot: number,
) {
  if (
    !story.profiles?.[bench]?.reserve ||
    !roster[bench] ||
    !roster[slot] ||
    slot === 0 ||
    story.profiles[slot].reserve
  )
    return false;
  [roster[bench], roster[slot]] = [roster[slot], roster[bench]];
  return true;
}
export function outfit(story: Story, roster: Roster, practice: PracticeState) {
  const gear: Gear = {},
    learned: PracticeState = {};
  roster.forEach(({ person, tool }, i) => {
    const id = positions[i];
    if (tool) gear[id] = tool;
    const counts = { ...(practice[person] ?? { lens: 0, wrap: 0 }) };
    const skill = story.profiles?.[person].ability;
    if (skill) counts[skill] = 2;
    learned[id] = counts;
  });
  return { gear, practice: learned };
}
export function recordPractice(
  roster: Roster,
  practice: PracticeState,
  deployed: string[],
) {
  for (const id of deployed) {
    const entry = roster[positions.indexOf(id as Member)];
    if (!entry?.tool) continue;
    const count = (practice[entry.person] ??= { lens: 0, wrap: 0 });
    count[entry.tool] = Math.min(2, count[entry.tool] + 1);
  }
}
