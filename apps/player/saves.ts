import {
  validOutfits,
  validTraining,
  volunteers,
  type Specialist,
} from "../../libs/engine/disciplines";
import { validStudies, arts, type Studies } from "../../libs/engine/arts";
import { validHistory } from "../../libs/engine/generations";
import { validRoster } from "../../libs/engine/roster";
import { companions, maxHP } from "../../libs/engine/squad";
import { friends, items, members } from "../../libs/engine/company";
import { berths, expedition } from "../../libs/engine/frontier";
import { choices } from "../../libs/engine/story";
import type { Project } from "../../libs/project";
import { chapter } from "../../libs/engine/campaign";
import { jobs, supportJobs, learned } from "../../libs/engine/jobs";

import { type Marches, validMarches } from "../../libs/engine/marches";
import { validBorough } from "../../libs/engine/borough";
type Progress = {
  marches?: Marches;
  studies?: Studies;
  index: number;
  day: number;
  phase: string;
  tideFirst: boolean;
  battle: { turn: number; placing: boolean };
  route: { active: unknown };
};
type Store = Pick<Storage, "getItem" | "setItem">;
const phases = [
  "story",
  "finale",
  "battle",
  "home",
  "work",
  "build",
  "train",
  "fork",
  "vote",
  "epilogue",
  "finished",
  "region",
];
export const manual = ["slot-1", "slot-2", "slot-3"];
export function saveBook<T extends Progress>(
  project: Project,
  legacyKey: string,
  storage: () => Store,
) {
  const id = project.id ?? legacyKey;
  const prefix = "chronicle-v2:" + id + ":";
  function mission(s: T) {
    if (s.marches && s.marches.active >= 0)
      return project.marches![s.marches.active];
    if (s.studies && s.studies.errand >= 0)
      return project.errands![s.studies.errand];
    return chapter(project, s.index, s.tideFirst).mission;
  }
  function pack(s: T, name: string) {
    return JSON.stringify({
      version: 2,
      project: id,
      mission: mission(s).id ?? s.index,
      name: name.trim().slice(0, 48) || project.title,
      time: Date.now(),
      state: s,
    });
  }
  function unpack(raw: string) {
    const invalid = () => {
      throw Error(
        "Invalid or incompatible save. Your current game is unchanged.",
      );
    };
    if (raw.length > 2000000) invalid();
    const data = JSON.parse(raw, (key, value) => {
      if (["__proto__", "constructor", "prototype"].includes(key)) invalid();
      return value;
    });
    const s = data?.state,
      b = s?.battle;
    if (
      data?.version !== 2 ||
      data.project !== id ||
      typeof data.name !== "string" ||
      !Number.isSafeInteger(data.time) ||
      !Number.isInteger(s?.index) ||
      !project.missions[s.index] ||
      typeof s.tideFirst !== "boolean" ||
      !validBorough(s.borough) ||
      !validMarches(s.marches, project) ||
      (s.marches?.active >= 0 &&
        (s.phase !== "battle" || s.route?.active || s.studies?.errand >= 0)) ||
      !phases.includes(s.phase) ||
      !Object.hasOwn(jobs, s.job) ||
      !Number.isInteger(s.day) ||
      s.day < 1 ||
      !s.route ||
      !s.life?.records ||
      !s.company?.gear ||
      !s.legacy ||
      (s.history !== undefined && !validHistory(s.history)) ||
      !Array.isArray(s.memories) ||
      !Array.isArray(s.district) ||
      !Array.isArray(s.paths) ||
      !Array.isArray(s.mastered) ||
      !Array.isArray(s.advanced) ||
      (s.secondary !== undefined &&
        (!Object.hasOwn(supportJobs, s.secondary) ||
          s.secondary === s.job ||
          !learned(s, s.secondary))) ||
      !Array.isArray(s.company.completed) ||
      !Array.isArray(b?.team) ||
      !Array.isArray(b.extras) ||
      !Array.isArray(b.events) ||
      !Array.isArray(b.goals) ||
      !Number.isInteger(b.turn) ||
      !Number.isInteger(b.width) ||
      !Number.isInteger(b.height) ||
      !Array.isArray(b.tiles) ||
      b.tiles.length !== b.width * b.height ||
      b.hero < 0 ||
      !Number.isInteger(b.hero) ||
      b.hero >= b.tiles.length
    )
      invalid();
    const validTile = (i: number) =>
      Number.isInteger(i) && i >= -1 && i < b.tiles.length;
    if (
      (s.work != null &&
        (!["smith", "keeper"].includes(s.work.item) ||
          !Number.isSafeInteger(s.work.due))) ||
      (s.life.contract != null &&
        !["smith", "keeper"].includes(s.life.contract)) ||
      (s.life.packed != null && !["smith", "keeper"].includes(s.life.packed)) ||
      (s.passing && (!s.coop || s.phase !== "battle" || b.done || b.placing)) ||
      !Number.isSafeInteger(s.route.deliveries) ||
      s.route.deliveries < 0 ||
      (s.company.signed !== undefined &&
        (!Array.isArray(s.company.signed) ||
          new Set(s.company.signed).size !== s.company.signed.length ||
          !s.company.signed.every((id: Specialist) =>
            volunteers.includes(id),
          ))) ||
      !validTraining(s.company.training) ||
      !validOutfits(s.company.outfits) ||
      !validOutfits(b.outfits) ||
      (s.company.lineup !== undefined &&
        (!Array.isArray(s.company.lineup) ||
          new Set(s.company.lineup).size !== s.company.lineup.length ||
          !s.company.lineup.every((id: Specialist) =>
            volunteers.includes(id),
          ))) ||
      !Array.isArray(s.company.known) ||
      !s.company.answers ||
      [...s.company.known, ...s.company.completed, ...b.goals].some(
        (id) => !friends.includes(id),
      ) ||
      Object.entries(s.company.answers).some(
        ([id, value]) =>
          !friends.some((f) => f === id) || !(value === 0 || value === 1),
      ) ||
      Object.entries(s.company.gear).some(
        ([id, key]) =>
          !Object.hasOwn(members, id) ||
          typeof key !== "string" ||
          !Object.hasOwn(items, key),
      ) ||
      (s.recording !== undefined &&
        (s.recording?.version !== 1 ||
          !Array.isArray(s.recording.commands) ||
          !s.recording.start ||
          !s.recording.kit ||
          !s.recording.mission)) ||
      (b.bank !== undefined &&
        (!b.bank ||
          typeof b.bank !== "object" ||
          Array.isArray(b.bank) ||
          Object.entries(b.bank).some(
            ([id, ap]) =>
              !Object.hasOwn(members, id) ||
              typeof ap !== "number" ||
              !Number.isInteger(ap) ||
              ap < 0 ||
              ap > 12,
          ))) ||
      !Array.isArray(b.deployed) ||
      !Array.isArray(b.pins) ||
      (b.watch !== undefined &&
        (!Array.isArray(b.watch) ||
          b.watch.length > 8 ||
          !b.watch.every(validTile))) ||
      b.team.some(
        (unit: any) =>
          !unit ||
          !validTile(unit.i) ||
          !companions.some(
            (c) =>
              c.id === unit.id && c.name === unit.name && c.role === unit.role,
          ),
      ) ||
      b.extras.some(
        (foe: any) =>
          !foe || !validTile(foe.i) || !Object.hasOwn(maxHP, foe.role),
      ) ||
      !Number.isInteger(b.activeTeam) ||
      b.activeTeam < -1 ||
      b.activeTeam >= b.team.length ||
      !["", "won", "lost"].includes(b.done) ||
      typeof b.note !== "string" ||
      s.memories.some((v: unknown) => v !== null && typeof v !== "string")
    )
      invalid();
    if (
      s.route.completed !== undefined &&
      (!Array.isArray(s.route.completed) ||
        s.route.completed.some((id: unknown) => typeof id !== "string"))
    )
      invalid();
    if (
      s.route.berth !== undefined &&
      !berths.some((b) => b.tile === s.route.berth)
    )
      invalid();
    const seed = s.route.activeSeed;
    if (
      seed !== undefined &&
      (!Number.isInteger(seed) || seed < 1 || seed > 2147483647)
    )
      invalid();
    if (s.route.active) {
      if (!project.frontier || s.phase !== "battle") invalid();
      const expected =
        project.frontier!.contracts?.find((m) => m.id === s.route.active.id) ??
        expedition(
          { ...project.frontier!, seed: seed ?? project.frontier!.seed },
          s.route.deliveries,
        );
      if (expected.id !== s.route.active.id) invalid();
      if (
        JSON.stringify(s.route.active.tiles) !== JSON.stringify(expected.tiles)
      )
        invalid();
      s.route.active = expected;
    }
    if (project.story) {
      const school = project.story.school;
      if (s.roster !== undefined && !validRoster(project.story, s.roster))
        invalid();
      if (
        school &&
        (!school.jobs.includes(s.job) ||
          !Number.isInteger(s.points) ||
          s.points < 0 ||
          [...s.mastered, ...s.advanced, s.secondary].some(
            (j) => j !== undefined && !school.jobs.includes(j),
          ))
      )
        invalid();
      if (
        s.practice !== undefined &&
        (!s.practice ||
          Array.isArray(s.practice) ||
          typeof s.practice !== "object" ||
          Object.values(s.practice).some(
            (p: any) =>
              !p ||
              ![p.lens, p.wrap].every((n) => Number.isInteger(n) && n >= 0),
          ))
      )
        invalid();
      if (
        !["story", "finale", "battle"].includes(s.phase) ||
        !Array.isArray(s.flags) ||
        !Array.isArray(s.journey) ||
        s.flags.some((f: unknown) => typeof f !== "string") ||
        s.journey.some(
          (key: string) => !Object.hasOwn(project.story!.nodes, key),
        ) ||
        s.route.active
      )
        invalid();
      const key = mission(s).id!;
      const completed = s.phase !== "battle";
      const path = completed ? s.journey : [...s.journey, key];
      if (
        path[0] !== project.missions[0].id ||
        path.at(-1) !== key ||
        new Set(path).size !== path.length ||
        path
          .slice(1)
          .some(
            (next: string, i: number) =>
              !choices(project.story!, path[i], s.flags).some(
                (l) => l.target === next,
              ),
          ) ||
        (completed &&
          (b.done !== "won" ||
            (s.phase === "story") !==
              !!choices(project.story, key, s.flags).length))
      )
        invalid();
    } else if (s.phase === "story" || s.phase === "finale") invalid();
    if (
      s.studies !== undefined &&
      (!validStudies(s.studies) ||
        (s.studies.errand >= 0 &&
          (!project.errands?.[s.studies.errand] ||
            s.phase !== "battle" ||
            s.route.active)))
    )
      invalid();
    if (
      b.magic !== undefined &&
      (!b.magic ||
        typeof b.magic.art !== "string" ||
        !Object.hasOwn(arts, b.magic.art))
    )
      invalid();
    for (const effects of [b.burning, b.frozen])
      if (
        effects !== undefined &&
        (!Array.isArray(effects) || !effects.every(validTile))
      )
        invalid();
    const m = mission(s);
    if (data.mission !== (m.id ?? s.index)) invalid();
    const map = s.route.active ?? m;
    if (
      s.phase === "battle" &&
      (b.width !== (map.width ?? 8) || b.height !== (map.height ?? 8))
    )
      invalid();
    return data as { state: T; time: number; name: string };
  }
  const read = (slot: string) => storage().getItem(prefix + slot);
  function load(slot: string) {
    const raw = read(slot);
    return raw ? unpack(raw) : null;
  }
  function write(slot: string, s: T, name: string) {
    const raw = pack(s, name);
    unpack(raw);
    storage().setItem(prefix + slot, raw);
  }
  function autosave(s: T) {
    const old = read("auto");
    if (old) {
      let valid;
      try {
        valid = unpack(old);
      } catch {
        /* keep the last readable backup */
      }
      if (valid) {
        if (JSON.stringify(valid.state) === JSON.stringify(s)) return;
        storage().setItem(prefix + "previous", old);
      }
    }
    write("auto", s, "Continue");
  }
  function resume() {
    let broken = false;
    for (const slot of ["auto", "previous", "deployment"]) {
      try {
        const data = load(slot);
        if (data) return { ...data, recovered: broken };
      } catch {
        broken = true;
      }
    }
    if (broken) throw Error("Could not recover autosave");
    return null;
  }
  return { pack, unpack, load, write, autosave, resume, mission };
}
export type Book<T extends Progress> = ReturnType<typeof saveBook<T>>;

export function showSaves<T extends Progress>(
  book: Book<T>,
  state: T,
  restore: (s: T) => void,
  message = "",
) {
  const panel = document.createElement("dialog");
  panel.className = "save-book";
  panel.setAttribute("aria-label", "Campaign saves");
  panel.innerHTML = '<h2>Campaign saves</h2><p role="status"></p>';
  const note = panel.querySelector("p")!;
  note.textContent =
    message ||
    "Autosave follows your current game. Named slots stay unchanged until you save over them.";
  const action = (parent: HTMLElement, title: string, run: () => void) => {
    const button = document.createElement("button");
    button.textContent = title;
    button.onclick = () => {
      try {
        run();
      } catch {
        note.textContent =
          "Could not complete that action. Check browser storage or export your current game.";
      }
    };
    parent.append(button);
  };
  function describe(s: T) {
    return (
      "Day " +
      s.day +
      " · " +
      ((s.route.active as { title?: string } | null)?.title ??
        book.mission(s).title) +
      " · " +
      (s.phase === "battle" ? "Round " + s.battle.turn : s.phase)
    );
  }
  function apply(s: T) {
    if (
      !confirm("Load " + describe(s) + "? This replaces the current autosave.")
    )
      return;
    restore(s);
    panel.close();
  }
  action(panel, "Continue · " + describe(state), () => panel.close());
  function download(raw: string) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
    a.download = "chronicle-day-" + state.day + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  for (const slot of [...manual, "deployment", "previous"]) {
    const row = document.createElement("div");
    panel.append(row);
    let entry = null,
      damaged = false;
    try {
      entry = book.load(slot);
    } catch {
      damaged = true;
    }
    const saved = entry;
    if (!saved && !manual.includes(slot)) continue;
    const label = document.createElement("strong");
    label.textContent = saved
      ? saved.name + " · " + describe(saved.state)
      : slot + " · " + (damaged ? "Unavailable" : "Empty");
    row.append(label);
    if (saved) action(row, "Load", () => apply(saved.state));
    if (manual.includes(slot))
      action(row, saved ? "Replace" : "Save here", () => {
        const name = prompt(
          "Name this save",
          saved?.name ?? "Checkpoint " + slot.slice(-1),
        )?.trim();
        if (
          !name ||
          ((saved || damaged) && !confirm("Replace the existing slot?"))
        )
          return;
        book.write(slot, state, name);
        panel.close();
        showSaves(book, state, restore, "Saved " + name);
      });
  }
  action(panel, "Export current game", () =>
    download(book.pack(state, "Exported game")),
  );
  const file = document.createElement("input");
  file.type = "file";
  file.accept = ".json,application/json";
  file.hidden = true;
  file.onchange = async () => {
    try {
      const f = file.files?.[0];
      if (!f) return;
      if (f.size > 2000000) throw Error();
      apply(book.unpack(await f.text()).state);
    } catch {
      note.textContent =
        "Cannot load this file. Choose a valid save from this game.";
    } finally {
      file.value = "";
    }
  };
  action(panel, "Import save", () => file.click());
  panel.append(file);
  document.body.append(panel);
  panel.onclose = () => panel.remove();
  panel.showModal();
}
