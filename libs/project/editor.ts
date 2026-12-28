import { blank, type Project, type Mission } from "./index";

export function newScene(number: number): Mission {
  const map = blank();
  map.tiles[27] = "brush";
  map.tiles[36] = "brush";
  return {
    ...map,
    id: crypto.randomUUID(),
    title: "Encounter " + number,
    objective: "rout",
    spawn: 49,
    enemy: 21,
    partySize: 2,
    dialogue: "The path ahead is guarded.",
    briefing: "Clear the pass to continue.",
    hint: "Use the brush for cover. Defeat the patrol.",
    withdraw: false,
  };
}
export function newStory(): Project {
  const map = newScene(1);
  return {
    id: crypto.randomUUID(),
    version: 1,
    campaign: true,
    title: "Untitled campaign",
    missions: [map],
    story: {
      names: ["Ash", "Pine", "Reed", "Rose", "Flint", "Fern", "Bay", "Thorn"],
      nodes: {
        [map.id!]: { reward: 1, ending: "The pass is clear.", links: [] },
      },
    },
  };
}
export function appendScene(p: Project, source: number, copy = false) {
  const from = p.missions[source];
  const m = copy
    ? {
        ...structuredClone(from),
        id: crypto.randomUUID(),
        title: from.title + " copy",
      }
    : newScene(p.missions.length + 1);
  const nodes = p.story!.nodes;
  const parent = nodes[from.id!];
  parent.links.push({ target: m.id!, label: "Continue to " + m.title });
  nodes[m.id!] = { reward: 1, ending: "Journey complete.", links: [] };
  p.missions.push(m);
  return p.missions.length - 1;
}
export class History {
  private past: Project[] = [];
  private future: Project[] = [];
  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }
  remember(p: Project) {
    if (JSON.stringify(this.past.at(-1)) === JSON.stringify(p)) return;
    this.past.push(structuredClone(p));
    if (this.past.length > 40) this.past.shift();
    this.future = [];
  }
  move(p: Project, redo = false) {
    const from = redo ? this.future : this.past,
      to = redo ? this.past : this.future;
    if (!from.length) return p;
    to.push(structuredClone(p));
    return from.pop()!;
  }
}

// Insert a detour while preserving the original route and its entry condition.
// The original reward flag is earned at the same destination on either path.
export function addContract(p: Project, source: number, edge: number) {
  const nodes = p.story!.nodes;
  const parent = nodes[p.missions[source].id!];
  const link = parent.links[edge];
  if (!link || link.optional)
    throw Error("Choose a main route for this contract.");
  const index = appendScene(p, source);
  const mission = p.missions[index];
  mission.title = "Side contract " + (index + 1);
  const detour = parent.links.at(-1)!;
  detour.label = "Take the side contract";
  detour.optional = true;
  if (link.requires) detour.requires = link.requires;
  nodes[mission.id!].links = [
    {
      target: link.target,
      label: link.label,
      ...(link.flag ? { flag: link.flag } : {}),
    },
  ];
  return index;
}
