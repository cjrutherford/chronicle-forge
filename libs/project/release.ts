import type { Project } from "./index";
export interface Edition {
  language?: string;
  lines?: Record<string, string>;
  emblem?: string;
  credit?: string;
  art?: Partial<Record<Sheet, string>>;
}
export function checkEdition(e?: Edition) {
  if (e === undefined) return;
  if (!e || typeof e !== "object" || Array.isArray(e))
    throw Error("Invalid edition");
  if (e.art !== undefined) {
    if (!e.art || typeof e.art !== "object" || Array.isArray(e.art))
      throw Error("Invalid artwork collection");
    for (const [id, data] of Object.entries(e.art)) {
      if (
        !Object.hasOwn(sheets, id) ||
        typeof data !== "string" ||
        data.length > 2800000 ||
        !/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+={0,2}$/.test(data)
      )
        throw Error("Invalid WebP sheet " + id);
    }
  }
  if (
    e.emblem !== undefined &&
    (typeof e.emblem !== "string" ||
      e.emblem.length > 220000 ||
      !/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(e.emblem))
  )
    throw Error("Use a small PNG emblem.");
  if (
    e.credit !== undefined &&
    (typeof e.credit !== "string" || e.credit.length > 240)
  )
    throw Error("Credit must fit in 240 characters.");
  if (e.language !== undefined || e.lines !== undefined) {
    if (
      typeof e.language !== "string" ||
      !Intl.getCanonicalLocales(e.language).length ||
      !e.lines ||
      typeof e.lines !== "object" ||
      Array.isArray(e.lines)
    )
      throw Error("Expected a language tag and lines.");
    for (const [key, line] of Object.entries(e.lines)) {
      if (
        !key.trim() ||
        typeof line !== "string" ||
        line.length > 5000 ||
        ["__proto__", "constructor", "prototype"].includes(key)
      )
        throw Error("Invalid translation.");
    }
  }
}
export function catalogue(p: Project) {
  const lines: Record<string, string> = {};
  const add = (s?: string) => {
    if (s?.trim()) lines[s.trim()] = p.edition?.lines?.[s.trim()] ?? "";
  };
  for (const s of [
    "Deploy squad",
    "Start battle",
    "End round",
    "Switch",
    "Wait",
    "Continue",
    "Journal",
    "New game",
    "Saves",
    "Party & gear",
    "Retry encounter",
    "Battle record",
    "Saved on this device",
    "Skip scene",
    "Return to the guild",
    "Recruit Iri",
    "Restore the mill",
    "Drain the lower district",
  ])
    add(s);
  for (const m of [
    ...p.missions,
    ...(p.errands ?? []),
    ...(p.marches ?? []),
    ...(p.frontier ? [p.frontier.tunnel, ...(p.frontier.contracts ?? [])] : []),
  ]) {
    for (const s of [
      m.title,
      m.briefing,
      m.dialogue,
      m.hint,
      m.aftermath,
      m.decision?.prompt,
    ])
      add(s);
    for (const c of m.decision?.choices ?? []) {
      add(c.label);
      add(c.echo);
    }
    const n = p.story?.nodes[m.id!];
    if (n) {
      add(n.scene);
      add(n.ending);
      for (const link of n.links) add(link.label);
    }
  }
  return { language: p.edition?.language ?? "en", lines };
}
export const sheets = {
  company: [768, 768],
  neighbors: [448, 224],
  party: [640, 640],
  guild: [576, 576],
  people: [384, 192],
  poses: [1024, 1024],
  riverward: [720, 720],
  units: [576, 576],
} as const;
export type Sheet = keyof typeof sheets;
export function applySheets(html: string, edition?: Edition) {
  checkEdition(edition);
  return html.replace(
    /data:image\/webp;base64,[A-Za-z0-9+/=]+#art-([a-z]+)/g,
    (src, id: Sheet) => edition?.art?.[id] ?? src.split("#")[0],
  );
}
