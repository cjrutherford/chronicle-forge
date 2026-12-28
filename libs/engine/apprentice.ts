import type { Gear } from "./company";

export type PracticeState = Record<string, { lens: number; wrap: number }>;

export function initialPractice(): PracticeState {
  return {};
}

/** Record one deployed victory for each member wearing a company learning item. */
export function practice(
  state: PracticeState,
  deployed: string[],
  gear: Gear,
): PracticeState {
  const next = Object.fromEntries(
    Object.entries(state).map(([id, counts]) => [id, { ...counts }]),
  ) as PracticeState;
  for (const id of deployed) {
    const item = gear[id as keyof Gear];
    if (item !== "lens" && item !== "wrap") continue;
    const counts = (next[id] ??= { lens: 0, wrap: 0 });
    counts[item] += 1;
  }
  return next;
}

export function keeps(
  state: PracticeState,
  id: string,
  item: "lens" | "wrap",
): boolean {
  return (state[id]?.[item] ?? 0) >= 2;
}
