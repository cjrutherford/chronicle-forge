import { hasRiverHost } from "../hosting";
import { openRiver } from "./river";
import {
  paths as careerPaths,
  capstones,
  volunteers,
  type Specialist,
} from "../../libs/engine/disciplines";
import {
  newStudies,
  arts,
  schools,
  power,
  relics,
} from "../../libs/engine/arts";
import { spell } from "../../libs/engine/squad";
import { letters } from "./ending";
import { household, familyAction, historyList } from "./generations";
import {
  newHistory,
  note,
  absent,
  pair,
  names as kinNames,
  reserves,
  staff,
  afterVictory,
  fallen,
  catchUp,
  longWinter,
  missing as searchPending,
} from "../../libs/engine/generations";
import { saltSchool } from "../../libs/project/salt-school";
import { enroll, trainAtCamp } from "../../libs/engine/school";
import {
  initialRoster,
  swapRecruit,
  outfit,
  recordPractice,
  techniques,
  type Tool,
} from "../../libs/engine/roster";
import { braceDescription } from "../../libs/engine/squad";
import { lastSignal } from "../../libs/project/siege";
import { seat, handoff as changeSeat } from "../../libs/engine/seats";
import {
  season,
  seasonalFee,
  placeOrder,
  recipe,
  collect,
  type Work,
} from "../../libs/engine/calendar";
import { trades } from "../../libs/engine/cast";
import { initialPractice, practice } from "../../libs/engine/apprentice";
import {
  record as startRecording,
  replay,
  type Recording,
} from "../../libs/engine/replay";
import { initiativePreview } from "../../libs/engine/initiative";
import { choices, previewRoute } from "../../libs/engine/story";
import { saveBook, showSaves } from "./saves";
import { openCompany } from "./company";
import {
  members,
  friends,
  guild,
  rank,
  homecoming,
  type Member,
} from "../../libs/engine/company";
import { consequences, cast } from "../../libs/project";
import {
  jobs,
  assignSupport,
  supportJobs,
  type Support,
  requires,
  progress,
  study,
  learned,
  type Job,
} from "../../libs/engine/jobs";
import classic from "../../games/inheritance-of-stars/classic.json";
import { splitWeir, beaconWatch } from "../../libs/project/weir";
import {
  residents,
  errands,
  goods,
  initialLife,
  price,
  buy,
  prepare,
  sign,
  earned,
  settleVisit,
  townStory,
  guildStory,
} from "../../libs/engine/residents";
import type { ResidentId } from "../../libs/project";
import {
  defaultPlots,
  description,
  districtTiles,
  restoreDistrict,
  queueBuild,
  queueUpgrade,
  upgradeCost,
  pending,
  togglePath,
  finishBuild,
  deliveryReward,
  production,
  built,
  type Site,
} from "../../libs/engine/district";
import { timing, impact } from "../../libs/runtime/choreography";
import type { EnemyAction } from "../../libs/engine/squad";
import { unlock, cue, soundEnabled, toggleAudio } from "./sound";
import {
  muster,
  member,
  currentLine,
  advanceLine,
  incoming,
  beacons,
  awaitingDecision,
  decide,
  companions,
  activeCompanion,
  tonicRange,
  endRound,
  allies,
  reach,
  shotInRange,
  partyTurns,
  switchTo,
  canHold,
  holdPosition,
  holdTarget,
  opponents,
  range,
  begin,
  place,
  wait,
  resolve,
  order,
  skill,
  type Mode,
  type Squad as Battle,
} from "../../libs/engine/squad";
import { battlefield, pathTo, wheelLesson } from "./guidance";
import {
  initialLegacy,
  leader,
  offer,
  appoint,
  passLantern,
  finishTraining,
  requirement,
} from "../../libs/engine/mentorship";
import {
  initialRoute,
  deliver,
  establish,
  regionTiles,
  dispatch,
  locked,
  aidLabels,
  completedQuays,
  berths,
} from "../../libs/engine/frontier";
import { mountBoard } from "../../libs/runtime/board";
import { control, type Kit } from "../../libs/engine";
import type { Project, Mission } from "../../libs/project";
import { chapter, nextChapter, riverKit } from "../../libs/engine/campaign";
const embedded: Project = JSON.parse(
  document.querySelector("#data")!.textContent!,
);
const siegePreview = ["#preview-siege", "#preview-siege-ranger"].includes(
  location.hash,
);
const sample = siegePreview
  ? lastSignal()
  : location.hash === "#preview-tideglass"
    ? embedded.missions[3]
    : location.hash === "#preview-watch"
      ? beaconWatch()
      : location.hash === "#preview-rout"
        ? beaconWatch(true)
        : location.hash === "#preview-large"
          ? splitWeir()
          : null;
const samplePreview = !!sample;
const project: Project =
  embedded.id === "salt-road" && location.search === "?training"
    ? saltSchool(embedded)
    : location.hash === "#classic"
      ? (classic as Project)
      : samplePreview
        ? {
            version: 1,
            campaign: false,
            title: sample.title,
            fixedJob:
              siegePreview && location.hash.endsWith("-ranger")
                ? "ranger"
                : undefined,
            company: sample.requiresControl ? embedded.company : undefined,
            missions: [sample],
          }
        : embedded;
const book = project.residents ?? residents;
const plots = project.plots ?? defaultPlots;
const root = document.querySelector("main")!;
document.title = project.title;
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const kit: Kit = {
  job: project.fixedJob ?? "scout",
  building: "",
  recruit: !!project.story,
};
function deploymentSize(m: Mission, recruit: boolean) {
  return m.partySize === 4 && project.campaign && !recruit ? 3 : m.partySize;
}
import {
  marchMission,
  newMarches,
  finishMarch,
  openMarches,
} from "../../libs/engine/marches";
import { marchesPanel } from "./marches";
import { boroughPanel, boroughAction } from "./borough";
import { produceBorough, type Borough } from "../../libs/engine/borough";
function fresh() {
  return {
    ...kit,
    flags: [] as string[],
    campWorker: -1,
    journey: [] as string[],
    recording: undefined as Recording | undefined,
    work: null as Work | null,
    life: initialLife(),
    borough: undefined as Borough | undefined,
    company: guild(),
    marches: newMarches(),
    practice: initialPractice(),
    district: [] as Site[],
    paths: [...(project.paths ?? [])],
    route: initialRoute(),
    legacy: initialLegacy(),
    history: newHistory(),
    index: 0,
    tideFirst: false,
    hints: true,
    coop: false,
    passing: false,
    studies: newStudies(),
    day: 1,
    salvage: 0,
    phase: "battle",
    drilled: false,
    ...(project.story?.school ? enroll(kit.job) : progress()),
    roster: initialRoster(project.story),
    briefed: false,
    priorEncounter: false,
    memories: [] as string[],
    council: "",
    battle: muster(
      {
        ...project.missions[0],
        partySize: deploymentSize(project.missions[0], kit.recruit),
      },
      kit,
      undefined,
      project.campaign && !project.story,
    ) as Battle,
  };
}
let state = fresh(),
  selected = -1,
  helpOpen = false;
const saveKey = (project: Project) =>
  "chronicle-v1-" +
  Array.from(JSON.stringify(project)).reduce(
    (n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619),
    0,
  );
// Presentation edits do not invalidate a campaign in progress.
const saveProject = structuredClone(project);
delete saveProject.id;
delete saveProject.edition;
delete saveProject.errands;
delete saveProject.marches;
delete saveProject.borough;
delete saveProject.residents;
delete saveProject.company;
if (saveProject.mentorship) {
  delete saveProject.mentorship.nextYears;
  delete saveProject.mentorship.generations;
}
// The original campaign had no plot definitions in its save identity.
if (JSON.stringify(saveProject.plots) === JSON.stringify(defaultPlots))
  delete saveProject.plots;
for (const m of saveProject.missions) {
  delete m.id;
  delete m.crossingLine;
  delete m.hint;
  delete m.briefing;
  delete m.exchanges;
  delete m.aftermath;
}
if (saveProject.frontier) {
  delete saveProject.frontier.contracts;
  delete saveProject.frontier.seasonDays;
  delete saveProject.frontier.craftDays;
  delete saveProject.frontier.recipes;
  const t = saveProject.frontier.tunnel;
  delete t.crossingLine;
  if (t.theme === 3) t.theme = 2;
}
const key = saveKey(saveProject);
const saves = saveBook<typeof state>(project, key, () => localStorage);
let startup = "",
  storageBlocked = false,
  savedOK = true;
// Fall back to the exact three-chapter identity without overwriting that save.
const previousProject = structuredClone(saveProject);
if (previousProject.riverFork) {
  previousProject.missions = previousProject.missions.slice(0, 3);
  delete previousProject.riverFork;
}
function previousCampaignKey(beforeDecisions = false) {
  const prior = structuredClone(previousProject);
  for (const m of prior.missions) {
    delete m.patrols;
    delete m.secondBeacon;
    if (!beforeDecisions) continue;
    delete m.decision;
    if ((m.partySize ?? 0) > 4) m.partySize = 4;
  }
  return saveKey(prior);
}
const familyPreview =
  location.hash === "#preview-generations" &&
  !!project.mentorship?.generations &&
  !!project.frontier;
const rules = project.mentorship?.generations;
const legacyPreview =
  (familyPreview ||
    ["#preview-mill", "#preview-homes"].includes(location.hash)) &&
  !!project.mentorship;
const valleyPreview =
  (legacyPreview || location.hash === "#preview-valley") && !!project.frontier;
const quayPreview = location.hash === "#preview-quay";
const lifePreview =
  (quayPreview || location.hash === "#preview-life") && !!project.frontier;
const upgradePreview =
  location.hash === "#preview-upgrades" && !!project.frontier;
if (upgradePreview || lifePreview)
  Object.assign(state, {
    phase: "finished",
    council: "homes",
    index: 2,
    day: 9,
    salvage: 4,
    route: quayPreview
      ? initialRoute()
      : { ...initialRoute(), outpost: true, branch: true },
    recruit: quayPreview,
    district: quayPreview
      ? []
      : plots.map((p, i) => ({
          ...p,
          building: i ? "Bunkhouse" : "Workshop",
          ready: true,
        })),
  });
const districtPreview =
  location.hash === "#preview-district" && project.campaign;
if (districtPreview)
  Object.assign(state, { phase: "build", index: 1, day: 2, salvage: 1 });
const forkPreview =
  location.hash === "#preview-fork" && project.riverFork && project.campaign;
if (forkPreview)
  Object.assign(state, {
    index: 2,
    phase: "fork",
    day: 4,
    points: 2,
    recruit: true,
    salvage: 2,
  });
const marchPreview = location.hash === "#preview-marches" && !!project.marches;
if (marchPreview)
  Object.assign(state, {
    phase: "finished",
    index: project.missions.length - 1,
    council: "mill",
    recruit: true,
    salvage: 8,
    points: 6,
    day: 14,
  });
const companyPreview =
  location.hash === "#preview-company" &&
  !!project.company &&
  project.errands?.[2]?.id === "vale-watch";
if (companyPreview) {
  Object.assign(state, {
    index: 2,
    phase: "train",
    day: 4,
    points: 2,
    salvage: 3,
    memories: project.missions
      .slice(0, 2)
      .map((m) => m.decision?.choices[0].echo ?? ""),
  });
  state.company.known = ["guard", "gunner", "orla", "fen", "tess"];
  state.company.training = { guard: [2, 0], gunner: [1, 0] };
}
const artsPreview =
  location.hash === "#preview-arts" &&
  project.guildJobs &&
  !!project.errands?.length &&
  project.missions.length > 2;
if (artsPreview)
  Object.assign(state, {
    index: 2,
    phase: "train",
    day: 4,
    points: 2,
    salvage: 3,
    recruit: true,
    memories: project.missions
      .slice(0, 2)
      .map((m) => m.decision?.choices[0].echo ?? ""),
  });
const archivePreview =
  location.hash === "#preview-archive" &&
  project.missions[4]?.id === "salt-archive";
if (archivePreview)
  Object.assign(state, {
    index: 4,
    phase: "train",
    day: 7,
    points: 4,
    salvage: 5,
    recruit: true,
    memories: project.missions
      .slice(0, 4)
      .map((m) => m.decision?.choices[0].echo ?? ""),
  });
const previewNode =
  project.story && location.hash.startsWith("#preview-node-")
    ? location.hash.slice("#preview-node-".length)
    : "";
const preview =
  marchPreview ||
  companyPreview ||
  artsPreview ||
  archivePreview ||
  !!previewNode ||
  forkPreview ||
  samplePreview ||
  lifePreview ||
  upgradePreview ||
  districtPreview ||
  valleyPreview ||
  location.hash === "#preview";
if (valleyPreview) {
  Object.assign(state, {
    day: 5,
    index: 2,
    building: "Workshop",
    council: "homes",
    phase: "region",
    salvage: 2,
  });
}
if (legacyPreview)
  Object.assign(state, {
    recruit: true,
    trained: true,
    job: "machinist",
    council: familyPreview ? "homes" : location.hash.slice(9),
    day: 9,
    route: { ...initialRoute(), outpost: true, branch: true, deliveries: 1 },
  });
if (familyPreview && rules) {
  state.salvage = rules.cost + 5;
  state.history.shared = rules.shared - 1;
  note(
    state,
    "Nell · I’d like a window over the landing. I could see the lanterns come in.",
  );
  if (rules.mode === "mortal") {
    state.history.guard.condition = "missing";
    note(
      state,
      "Vale went missing at the weir. The rescue crew needs an answer.",
    );
  }
}
try {
  if (!preview) {
    const resumed = saves.resume();
    let saved = resumed
      ? JSON.stringify(resumed.state)
      : localStorage.getItem(key);
    if (resumed?.recovered)
      startup =
        "The latest autosave was unreadable. Recovered an earlier checkpoint.";
    if (!saved && project.missions[4]?.id === "salt-archive")
      saved = localStorage.getItem(
        saveKey({ ...saveProject, missions: saveProject.missions.slice(0, 4) }),
      );
    if (!saved && project.riverFork)
      saved = localStorage.getItem(saveKey(previousProject));
    if (!saved && project.campaign && project.guildJobs)
      saved =
        localStorage.getItem(previousCampaignKey()) ??
        localStorage.getItem(previousCampaignKey(true));
    if (!saved && project.campaign) {
      const original = {
        ...previousProject,
        missions: previousProject.missions.map(({ archer, sentry, ...m }) => m),
      };
      saved = localStorage.getItem(saveKey(original));
    }
    if (!saved && project.frontier) {
      // Older campaign saves were keyed before the route definition existed.
      const { mentorship, ...frontierVersion } = previousProject;
      const { frontier, ...legacy } = frontierVersion;
      saved =
        localStorage.getItem(saveKey(frontierVersion)) ??
        localStorage.getItem(saveKey(legacy));
    }
    if (saved) {
      const candidate = { ...fresh(), ...JSON.parse(saved) };
      if (!candidate.battle || !project.missions[candidate.index])
        throw Error();
      state = candidate;
      startup ||= "Welcome back. Continue your game or load a different save.";
      // Keep the objective and opponents of an in-progress pre-patrol battle.
      if (state.phase === "battle" && state.battle.waveNotice === undefined)
        state.priorEncounter = true;
    }
  }
} catch {
  storageBlocked = true;
  startup =
    "Automatic recovery failed. Your old data has been preserved. Import a save or start a new game to resume saving.";
}
state.battle.width ??= 8;
state.battle.height ??= 8;
restoreDistrict(state, plots);
let districtOpen = upgradePreview;
let visitor: ResidentId | "board" | null = null;
let topic: "greeting" | "town" | "guild" = "greeting";
const ids: ResidentId[] = ["smith", "keeper"];
const meetingTiles = [
  [42, 51, 24],
  [39, 47, 30],
].map((options) => options.find((i) => !plots.some((p) => p.tile === i))!);
function publicSquare() {
  return (
    project.campaign &&
    !inDistrict() &&
    ["train", "finished"].includes(state.phase)
  );
}
function meet(id: typeof visitor) {
  visitor = id;
  topic = "greeting";
  render(false);
}
let paving = false;
let pathNotice = "";
let plotIndex = 0;
const inDistrict = () => state.phase === "build" || districtOpen;
root.innerHTML = `<header><strong>${project.edition?.emblem ? '<img class="guild-mark" alt="" src="' + project.edition.emblem + '"/>' : "✧"} &nbsp; ${escape(project.title)}</strong><small id="day"></small></header><section><article><div id="title"></div><div id="map"></div><div class="field-guide"><div id="legend"></div></div></article><aside></aside></section><footer><span id="status" role="status"></span>${project.edition?.credit ? "<small>" + escape(project.edition.credit) + "</small>" : ""}${project.campaign && !project.story ? button("journal", "Journal") : ""}${project.campaign && !project.story && hasRiverHost() ? button("river", "River leagues") : ""}<button data-action="reset">New game</button>${preview ? "" : button("saves", "Saves")}</footer>`;
const $ = (id: string) => document.querySelector<HTMLElement>(id)!;
const currentChapter = () => chapter(project, state.index, state.tideFirst);
function savedClerks() {
  return (
    !!state.memories[4] &&
    state.memories[4] === project.missions[4]?.decision?.choices[0].echo
  );
}
function archiveAid() {
  return savedClerks()
    ? "The clerks send two extra tonics."
    : "The register lists a maintenance code. Ren can restart the lift from four tiles away for 1 AP.";
}
const fieldKit = () =>
  riverKit(
    leader(state),
    state.route.active ||
      state.studies.errand >= 0 ||
      state.marches?.active >= 0
      ? undefined
      : currentChapter().mission.id === "last-engine" && !savedClerks()
        ? "starter"
        : currentChapter().aid,
  );
const marching = () => state.marches?.active >= 0;
const mission = () => {
  if (marching()) return marchMission(project, state.marches);
  if (state.studies.errand >= 0) return project.errands![state.studies.errand];
  if (state.route.active)
    return {
      ...state.route.active,
      partySize: deploymentSize(state.route.active, state.recruit),
    };
  const { mission: m, aid } = currentChapter();
  const partySize = deploymentSize(m, state.recruit);
  return {
    ...m,
    ...(aid && m.briefing
      ? {
          briefing:
            (aid === "starter"
              ? "Bram clips a brass relay to Ren’s glove. The sluice will answer from four tiles away for 1 AP. "
              : "The ferrymen have unloaded two extra tonics at the foundry steps. ") +
            m.briefing,
        }
      : {}),
    ...(state.priorEncounter &&
    state.index < 4 &&
    (m.patrols || m.secondBeacon !== undefined)
      ? {
          patrols: undefined,
          secondBeacon: undefined,
          hint:
            m.objective === "hold"
              ? "Hold the memorial with no adjacent enemies."
              : "Open the lift and defeat the watch.",
          briefing: undefined,
        }
      : {}),
    partySize,
    ap: m.ap + Number(state.drilled && state.index === 1),
  };
};
if (state.battle.guard === undefined)
  state.battle = muster(mission(), fieldKit(), state.battle);
state.battle.held ??= 0;
state.battle.pins ??= [];
state.battle.goals ??= [];
state.battle.deployed ??= [];
state.battle.gear = battleGear();
applyStoryGear();
state.battle.events ??= [];
state.battle.readLines ??= 0;
state.battle.extras ??= [];
state.battle.decisionIndex ??=
  state.battle.open || state.battle.turn > 1 ? -2 : -1;
state.battle.escortBonus ??= 0;
state.battle.team ??= [];
state.battle.activeTeam ??= -1;
state.battle.placingTeam ??= -1;
state.battle.aid ??= -1;
state.battle.aidHP ??= 0;
state.battle.aidFacing ??= 1;
state.battle.medic ??= false;
state.battle.placingAid ??= false;
state.battle.wing ??= -1;
state.battle.wingHP ??= 0;
state.battle.wingFacing ??= 1;
state.battle.gunner ??= false;
state.battle.placingWing ??= false;
let mode: Mode = "move",
  undo: Battle[] = [];
let busy = false;
type ActionFrame = { frame: Battle; actor: string; action?: EnemyAction };
let performed: Mode | undefined;
let playback: ActionFrame | undefined;
let motion: number[] = [];
let last: Battle | undefined;
const playing = () => state.phase === "battle" && !state.battle.done;
const briefingOpen = () => playing() && !!mission().briefing && !state.briefed;
let siteCursor = 0;
function resetInput() {
  siteCursor = 0;
  $("#map").querySelector(".crossing-line")?.remove();
  mode = "move";
  selected = -1;
  helpOpen = false;
  undo = [];
}
window.addEventListener("pointerdown", unlock, { passive: true });
window.addEventListener("keydown", unlock);
function enemySound(frame: ActionFrame) {
  const { action, actor } = frame;
  if (actor === "Escort" || action?.from !== action?.to) cue("step");
  if (action?.target === undefined) return;
  cue(actor === "Archer" ? "bow" : "strike", timing.enemyRelease / 1000);
  cue(action.blocked ? "brace" : "hit", impact(false, actor) / 1000);
  if (action.counter) cue("strike", timing.counter / 1000);
}
function crossingLine(m: Mission) {
  if (!m.crossingLine) return;
  const el = document.createElement("div");
  el.className = "crossing-line";
  el.role = "status";
  el.textContent = m.crossingLine;
  $("#map").append(el);
  window.setTimeout(() => el.remove(), 3700);
}
function switchParty(id: string) {
  const b = state.battle,
    m = mission();
  const units = partyTurns(
    b,
    m.ap,
    state.legacy.third ? "Kestrel" : iriLeads() ? "Iri" : "Ren",
  );
  const can = (unit: (typeof units)[number]) =>
    !unit.active &&
    unit.ap > 0 &&
    (!state.coop || seat(switchTo(b, m, unit.i)) === seat(b));
  if (id === "switch") {
    const dialog = document.createElement("dialog");
    dialog.className = "switch-party";
    dialog.setAttribute("aria-label", "Switch ally");
    dialog.innerHTML =
      "<h2>Switch ally</h2><p>Switching keeps unused AP and commits movement. Wait finishes one ally’s turn.</p>";
    for (const u of units) {
      const btn = document.createElement("button");
      const n = storyNames()?.[Object.keys(members).indexOf(u.id)] ?? u.name;
      const portrait =
        u.id === "leader"
          ? iriLeads()
            ? "iri"
            : "scout"
          : u.id === "gunner"
            ? "machinist"
            : u.id === "medic"
              ? "iri"
              : u.id;
      const face = document.createElement("span");
      face.className = "portrait " + portrait;
      const info = document.createElement("span");
      info.textContent = project.story ? n : castText(n);
      const health = document.createElement("small");
      health.textContent = u.hp + " / 6 HP";
      info.append(health);
      const status = document.createElement("b");
      status.textContent =
        (u.active ? "Active · " : "") +
        (u.ap ? u.ap + " AP" : "Finished") +
        (!u.active && u.ap && !can(u) ? " · Partner" : "");
      btn.append(face, info, status);
      btn.disabled = !can(u);
      btn.dataset.tile = String(u.i);
      btn.onclick = () => {
        dialog.close();
        command("ally-" + u.i);
      };
      dialog.append(btn);
    }
    const cancel = document.createElement("button");
    cancel.textContent = "Back";
    cancel.onclick = () => dialog.close();
    dialog.append(cancel);
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    return;
  }
  const start = units.findIndex((u) => u.active);
  const cycle = [...units.slice(start + 1), ...units.slice(0, start)];
  const target = id.startsWith("ally-")
    ? units.find((u) => u.i === Number(id.slice(5)))
    : (id === "previous" ? cycle.reverse() : cycle).find(can);
  if (!target || !can(target)) return;
  state.battle = switchTo(b, m, target.i);
  state.recording?.commands.push(["switch", target.i]);
  resetInput();
  cue("select");
  render();
  draw.reveal(target.i);
}
function standingIn(id: string) {
  return !!rules && pair.some((k) => k === id && absent(state, k));
}
function castText(text: string) {
  if (rules)
    for (const id of pair)
      if (standingIn(id)) text = text.replaceAll(kinNames[id], reserves[id]);

  const names = storyNames();
  const slots = ["Ren", "Vale", "Nell", "Iri", "Orla", "Fen", "Tess", "Bram"];
  return names
    ? text.replace(
        /\b(Ren|Vale|Nell|Iri|Orla|Fen|Tess|Bram)\b/g,
        (n) => names[slots.indexOf(n)] ?? n,
      )
    : text;
}
function command(id: string, fromBoard = false) {
  if (!playing() || busy) return;
  const b = state.battle,
    m = mission(),
    k = fieldKit();
  if (state.passing) {
    if (id === "ready") {
      state.passing = false;
      resetInput();
      render();
      draw.reveal(b.hero);
    }
    return;
  }
  if (id === "coop" && (b.placing || helpOpen)) {
    state.coop = !state.coop;
    render();
    return;
  }
  if (state.coop && (id === "round" || id === "hold")) return;
  if (briefingOpen()) {
    if (id === "brief" || id === "begin" || id === "cancel") {
      state.briefed = true;
      cue(
        (["spillway", "rain", "hammer", "surf"] as const)[m.theme] ??
          "spillway",
      );
      render();
    }
    return;
  }
  if (currentLine(b, m)) {
    if (id === "continue-line" || id === "skip-scene") {
      state.battle = advanceLine(b, id === "skip-scene");
      state.recording?.commands.push([id === "skip-scene" ? "skip" : "line"]);
      cue("select");
      render();
      if (!currentLine(state.battle, m) && state.battle.ap === 0)
        command("end");
    }
    return;
  }
  if (awaitingDecision(b, m)) {
    if (id === "choice-0" || id === "choice-1") {
      state.battle = decide(b, m, id === "choice-0" ? 0 : 1);
      state.recording?.commands.push(["choice", id === "choice-0" ? 0 : 1]);
      resetInput();
      cue("select");
      render();
      if (!currentLine(state.battle, m) && state.battle.ap === 0)
        command("end");
    }
    return;
  }
  if (id === "forecast" && !b.placing && !helpOpen) {
    const panel = document.createElement("dialog");
    panel.className = "save-book forecast";
    panel.setAttribute("aria-label", "Round forecast");
    const leader = state.legacy.third
      ? "Kestrel"
      : state.legacy.predecessor
        ? "Iri"
        : "Ren";
    const [sequence, ...lines] = initiativePreview(b, m, k, leader);
    const display = (text: string) => escape(castText(text));
    panel.innerHTML =
      "<small>ROUND " +
      b.turn +
      "</small><h2>If everyone waits</h2><p>" +
      display(sequence) +
      "</p><ol>" +
      lines.map((line) => "<li>" + display(line) + "</li>").join("") +
      "</ol><button autofocus>Keep playing</button>" +
      (state.coop ? "" : "<button>End round</button>");
    panel.onclose = () => panel.remove();
    panel.querySelectorAll("button").forEach(
      (el, i) =>
        (el.onclick = () => {
          panel.close();
          if (i) command("round");
        }),
    );
    document.body.append(panel);
    panel.showModal();
    return;
  }
  if (id === "locate" && !helpOpen) {
    const i =
      m.secondBeacon !== undefined && (!m.requiresControl || b.open)
        ? beacons(b, m)[siteCursor++ % 2].i
        : objectiveTile(b, m);
    if (i >= 0) draw.locate(i);
    return;
  }
  if (id === "help") {
    helpOpen = !helpOpen;
    render();
    return;
  }
  if (helpOpen) return;
  if (b.placing) {
    const teamIndex = b.team.findIndex((u) => u.id === id);
    if (id === "vale" || id === "nell" || id === "iri" || teamIndex >= 0) {
      b.placingTeam = teamIndex;
      b.placingWing = id === "nell";
      b.placingAid = id === "iri";
      selected =
        b.team[teamIndex]?.i ??
        (b.placingAid ? b.aid : b.placingWing ? b.wing : b.other);
      render();
      if (!fromBoard) draw.reveal(selected);
      return;
    }
    if (id === "begin") {
      cue("select");
      if (!preview && !storageBlocked)
        try {
          saves.write("deployment", state, "Deployment");
        } catch {
          savedOK = false;
        }
      state.battle = begin(b);
      state.recording = startRecording(state.battle, m, k);
      resetInput();
      render();
      draw.reveal(b.hero);
    }
    return;
  }
  if (
    id === "switch" ||
    id === "previous" ||
    id === "cycle" ||
    id.startsWith("ally-")
  )
    return switchParty(id);
  if (id === "hold" && canHold(b, m)) {
    state.battle = holdPosition(b, m, k);
    state.recording?.commands.push(["hold"]);
    resetInput();
    cue(state.battle.done === "won" ? "win" : "select", 0.22);
    render();
    return;
  }
  const rest = id === "round";
  if (rest) id = "end";
  const targets = opponents(b)
    .filter((e) => id !== "skill" || spell(b) || !e.marked)
    .sort((a, c) => range(a.i, b.hero, b.width) - range(c.i, b.hero, b.width));
  if (id === "technique") {
    mode = "skill";
    command("act");
    return;
  }
  if (id === "skill" && (!b.guard || spell(b)) && !targets.length) return;
  if (id === "skill" || id === "item") {
    mode = id;
    selected =
      id === "skill" && (!b.guard || spell(b))
        ? targets[0].i
        : id === "item"
          ? (allies(b).find(
              (a) => a.hp < 6 && range(a.i, b.hero, b.width) <= tonicRange(b),
            )?.i ?? b.hero)
          : b.hero;
  } else if (id === "undo") {
    const prev = undo.pop();
    if (prev) {
      state.battle = prev;
      state.recording?.commands.pop();
      mode = "move";
      selected = -1;
    }
  } else if (id === "move" || id === "cancel") {
    mode = "move";
    selected = b.hero;
  } else if (id === "shoot" && targets.length) {
    mode = "shoot";
    selected = targets[0].i;
  } else if (id === "use" && !b.open && control(b) >= 0) {
    mode = "use";
    selected = control(b);
  } else if (id === "end" || id === "act") {
    const i = id === "end" ? -1 : selected;
    if (id === "act" && (i < 0 || !battlefield(b, m, k, mode, i).valid)) return;
    const frames: ActionFrame[] = [];
    const result =
      id === "end"
        ? (rest ? endRound : wait)(b, m, k, (frame, actor, action) => {
            // A stationary guard with no attack needs no camera cut.
            if (
              action.from !== action.to ||
              action.target !== undefined ||
              actor === "Mender" ||
              b.burning?.length ||
              b.frozen?.length
            )
              frames.push({ frame, actor, action });
          })
        : resolve(b, m, k, mode, i);
    if (result === b) return;
    state.recording?.commands.push(
      id === "end" ? [rest ? "round" : "wait"] : [mode, i],
    );
    // The escort still takes a full movement beat after the last enemy falls.
    if (id === "end" && result.family !== b.family) {
      frames.push({
        frame: {
          ...result,
          note: result.family < 0 ? "Travelers safe" : "Travelers advance",
        },
        actor: "Escort",
      });
    }
    performed = id === "act" ? mode : undefined;
    if (id !== "end" && result.hero !== b.hero) {
      motion = pathTo(b, i);
      undo.push(b);
    } else undo = [];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (id === "act") {
      if (mode === "move" && reduced) cue("step");
      else if (mode === "move")
        motion
          .slice(1)
          .forEach((_, index) => cue("step", (index * timing.step) / 1000));
      else if (mode === "use") {
        cue(m.trigger === "flood" ? "gate" : m.trigger);
        if (!awaitingDecision(result, m)) crossingLine(m);
      } else if (mode === "item") cue("heal");
      else if (mode === "skill") {
        const art = spell(b);
        cue(
          art
            ? arts[art][0] === "fire"
              ? "gate"
              : arts[art][0] === "ice"
                ? "heal"
                : "strike"
            : b.guard
              ? "brace"
              : "mark",
        );
      } else if (reduced) cue("hit");
      else {
        cue(
          b.guard ||
            member(b) === "fen" ||
            (member(b) === "leader" && b.leaderJob === "vanguard")
            ? "strike"
            : "bow",
          timing.release / 1000,
        );
        cue("hit", impact(b.guard) / 1000);
      }
    } else if (!frames.length) cue("select");
    else if (reduced && !result.done) {
      // Summarize an instant enemy phase without layering every attack.
      const attacks = frames.filter((f) => f.action?.target !== undefined);
      if (attacks.some((f) => !f.action?.blocked)) cue("hit");
      else if (attacks.length) cue("brace");
      else if (
        frames.some(
          (f) => f.actor === "Escort" || f.action?.from !== f.action?.to,
        )
      )
        cue("step");
    }
    if (result.done && reduced)
      cue(result.done === "won" ? "win" : "loss", 0.22);
    last = b;
    state.passing = state.coop && changeSeat(b, result) !== null;
    state.battle = result;
    mode = "move";
    selected = -1;
    const ms = reduced
      ? 0
      : id === "end"
        ? frames.length
          ? timing.turn
          : 360
        : motion.length
          ? (motion.length - 1) * timing.step + 70
          : result.open !== b.open
            ? 760
            : timing.action;
    const handoff =
      !awaitingDecision(result, m) &&
      !result.done &&
      result.ap === 0 &&
      !undo.length &&
      id === "act";
    if (!ms && handoff) {
      last = undefined;
      command("end");
      return;
    }
    if (ms) {
      busy = true;
      // Save the completed round atomically. Intermediate frames are display-only.
      playback = frames.shift();
      if (playback) enemySound(playback);
      const frameDuration = () =>
        playback?.action && playback.action.target === undefined
          ? timing.enemyMove + 140
          : ms;
      function advance() {
        if (playback && frames.length) {
          last = playback.frame;
          playback = frames.shift();
          if (playback) enemySound(playback);
          render(false);
          setTimeout(advance, frameDuration());
          return;
        }
        if (result.done) cue(result.done === "won" ? "win" : "loss");
        playback = undefined;
        motion = [];
        last = undefined;
        performed = undefined;
        if (result.done) {
          render(false);
          setTimeout(() => {
            busy = false;
            render(false);
          }, 850);
          return;
        }
        busy = false;
        if (handoff) {
          command("end");
          return;
        }
        render();
      }
      setTimeout(advance, frameDuration());
    }
  }
  render();
  if (["shoot", "use", "move", "cancel", "item"].includes(id))
    draw.reveal(selected);
  if (!busy) {
    last = undefined;
    motion = [];
  }
}
function pick(i: number) {
  if (state.passing) return;
  if (publicSquare()) {
    if (i === 18 && project.frontier) return meet("board");
    const index = meetingTiles.indexOf(i);
    if (index >= 0) return meet(ids[index]);
    if (plots.some((p) => p.tile === i)) visitor = null;
  }
  if (
    project.campaign &&
    ["train", "finished"].includes(state.phase) &&
    plots.some((p) => p.tile === i)
  )
    districtOpen = true;
  if (inDistrict()) {
    if (paving) {
      const paths = togglePath(
        districtTiles(state.district, state.council),
        plots.map((p) => p.tile),
        state.paths,
        i,
      );
      pathNotice =
        paths === state.paths
          ? "Choose open grass. Main paths and buildings stay in place."
          : paths.length > state.paths.length
            ? "Path laid."
            : "Path lifted.";
      state.paths = paths;
      render();
      return;
    }
    const index = plots.findIndex((p) => p.tile === i);
    if (index >= 0) {
      plotIndex = index;
      render(false);
    }
    return;
  }
  if (
    !playing() ||
    busy ||
    helpOpen ||
    briefingOpen() ||
    currentLine(state.battle, mission()) ||
    awaitingDecision(state.battle, mission())
  )
    return;
  const b = state.battle;
  if (b.placing) {
    const ally = allies(b).find((a) => a.i === i);
    if (ally) {
      if (ally.id !== "leader")
        command(
          ally.id === "guard"
            ? "vale"
            : ally.id === "gunner"
              ? "nell"
              : ally.id === "medic"
                ? "iri"
                : ally.id,
          true,
        );
      return;
    }
    state.battle = place(b, mission(), i);
    selected = i;
    render();
    return;
  }
  if (
    mode === "shoot" &&
    battlefield(b, mission(), fieldKit(), mode, selected).approach.includes(i)
  ) {
    const target = selected;
    mode = "move";
    selected = i;
    command("act");
    mode = "shoot";
    selected = target;
    render(false);
    return;
  }
  if (
    mode !== "move" &&
    i !== selected &&
    mode !== "item" &&
    !opponents(b).some((e) => e.i === i) &&
    i !== control(b)
  ) {
    command("cancel");
    return;
  }
  if (mode !== "move") {
    if (selected === i) command("act");
    else {
      selected = i;
      render(false);
    }
    return;
  }
  if (
    partyTurns(b, mission().ap, "Ren").some(
      (u) => !u.active && u.i === i && u.ap > 0,
    ) &&
    (!state.coop || seat(switchTo(b, mission(), i)) === seat(b))
  ) {
    command("ally-" + i);
    return;
  }
  const desired = opponents(b).some((e) => e.i === i)
    ? "shoot"
    : i === control(b)
      ? "use"
      : "move";
  if (
    i !== b.hero &&
    allies(b).some((a) => a.i === i && a.hp < 6) &&
    b.flasks
  ) {
    mode = "item";
    selected = i;
    render(false);
    return;
  }
  if (desired !== "move") {
    if (desired === "shoot") {
      mode = "shoot";
      selected = i;
      render(false);
      return;
    }
    command(desired);
    return;
  }
  selected = i;
  if (battlefield(b, mission(), fieldKit(), mode, i).valid) command("act");
  else render();
}
$("#map").addEventListener("contextmenu", (e) => {
  if (playing()) {
    e.preventDefault();
    command("cancel");
  }
});
const draw = mountBoard($("#map"), pick, (i) => {
  if (
    playing() &&
    !busy &&
    !helpOpen &&
    !state.passing &&
    !briefingOpen() &&
    !currentLine(state.battle, mission()) &&
    !awaitingDecision(state.battle, mission()) &&
    mode === "move" &&
    selected !== i
  ) {
    selected = i;
    render(false);
  }
});
window.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (!preview && !busy && e.key === "F2") {
    e.preventDefault();
    openSaves();
    return;
  }
  if (!playing() || busy || e.altKey || e.metaKey || e.ctrlKey) return;
  const key = e.key.toLowerCase();
  if (state.passing) {
    if (!e.repeat && (key === "enter" || key === " ")) {
      e.preventDefault();
      command("ready");
    }
    return;
  }
  if (currentLine(state.battle, mission())) {
    if (["enter", " ", "escape"].includes(key)) {
      e.preventDefault();
      if (!e.repeat) command(key === "escape" ? "skip-scene" : "continue-line");
    }
    return;
  }
  if (awaitingDecision(state.battle, mission())) {
    if (!e.repeat && (key === "1" || key === "2")) {
      e.preventDefault();
      command(key === "1" ? "choice-0" : "choice-1");
    }
    return;
  }
  if (briefingOpen()) {
    if (!e.repeat && ["enter", " ", "escape", "b"].includes(key)) {
      e.preventDefault();
      command("brief");
    }
    return;
  }
  if (key === "p" && project.company && !helpOpen) {
    showParty();
    return;
  }
  const width = state.battle.width;
  const delta: Record<string, number> = {
    arrowup: -width,
    w: -width,
    arrowright: 1,
    d: 1,
    arrowdown: width,
    s: width,
    arrowleft: -1,
    a: -1,
  };
  const hot: Record<string, string> = {
    "1": "move",
    "2": "shoot",
    "3": "skill",
    "4": "item",
    "5": "use",
    "6": "end",
    b: "begin",
    q: "previous",
    e: "cycle",
    u: "undo",
    "?": "help",
    f: "forecast",
    escape: helpOpen ? "help" : "cancel",
    backspace: "cancel",
  };
  if (key in delta) {
    e.preventDefault();
    if (helpOpen) return;
    const i = selected < 0 ? state.battle.hero : selected,
      j = i + delta[key];
    if (
      j >= 0 &&
      j < state.battle.tiles.length &&
      Math.abs((i % width) - (j % width)) <= 1
    ) {
      selected = j;
      render(false);
      draw.reveal(j);
    }
  } else if (!e.repeat && (key === "enter" || key === " ")) {
    if (e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    pick(selected < 0 ? state.battle.hero : selected);
  } else if (!e.repeat && key in hot) {
    e.preventDefault();
    command(hot[key]);
  }
});
function button(id: string, name: string, disabled = false) {
  return `<button data-action="${id}" ${disabled ? "disabled" : ""}>${name}</button>`;
}
function iriLeads() {
  return !!state.legacy.predecessor && !state.legacy.third;
}
function iriTitle() {
  return state.legacy.path === "machinery" ? "Machinist" : "Ferry pilot";
}
function shipments(n: number) {
  return n + (n === 1 ? " shipment" : " shipments");
}
function record() {
  const { predecessor: ren, completed } = state.legacy;
  if (!ren) return "";
  const third = state.legacy.third;
  const count = (third?.deliveries ?? state.route.deliveries) - ren.deliveries;
  return `<h3>Guild ledger</h3><p>Ren · founding leader through day ${ren.day} · ${ren.job}${ren.trained && ren.job === "scout" ? " · machinist trained" : ""} · ${shipments(ren.deliveries)}</p><p>Iri · ${iriTitle()} since day ${completed} · ${shipments(count)} as leader</p>${third ? "<p>Kestrel · Reedkin ranger · day " + third.day + " · " + shipments(state.route.deliveries - third.deliveries) + " as leader. " + (third.inherit === false ? "Kestrel chose an independent discipline" : "Iri passed on her " + (state.legacy.path === "machinery" ? "restart tools" : "river charts")) + ".</p>" : ""}`;
}
function jobArt() {
  return state.job === "machinist" ? "engineer" : state.job;
}
function fieldSchool() {
  if (!project.guildJobs || state.legacy.predecessor) return "";
  const s = state.studies,
    j = state.job,
    master = state.mastered.includes(j);
  const selected = s.prepared[j],
    open = document.querySelector(".field-school[open]") || artsPreview;
  const spells = schools[j]
    .map((a, i) => {
      const locked = i === 1 && !master;
      const damage = power(
        a,
        { relic: s.relic, tempered: s.tempered.includes(s.relic) },
        master,
      );
      return (
        button(
          "art-" + i,
          (selected === a ? "✓ " : "") +
            a +
            " · " +
            arts[a][0] +
            " · " +
            damage +
            " damage",
          locked || selected === a,
        ) +
        "<p>" +
        arts[a][2] +
        (locked ? " · Master " + jobs[j].name + " to unlock." : "") +
        "</p>"
      );
    })
    .join("");
  const gear = s.cleared
    .filter((i) => i < 2)
    .map(
      (i) =>
        button(
          "relic-" + i,
          (s.relic === i ? "✓ " : "") +
            relics[i] +
            " · +" +
            (s.tempered.includes(i) ? 2 : 1) +
            (i ? " ice" : " fire"),
          s.relic === i,
        ) +
        (s.tempered.includes(i)
          ? ""
          : button(
              "temper-" + i,
              "Temper " + relics[i] + " · 2 salvage",
              state.salvage < 2,
            )),
    )
    .join("");
  return (
    '<details class="field-school kindred" ' +
    (open ? "open" : "") +
    "><summary>" +
    jobs[j].name +
    " arts · " +
    (selected ?? "Standard skill") +
    "</summary><p>Prepare one skill for Ren. Spells cost 2 AP. Mastery improves damage by 1 and opens the second branch.</p>" +
    button("art-off", "Standard skill", !selected) +
    spells +
    (gear ? "<h3>Relics · " + state.salvage + " salvage</h3>" + gear : "") +
    "</details>"
  );
}
const personal = friends;
function prize(i: number) {
  return i < 2
    ? relics[i]
    : members[personal[i - 2]].name + " · personal story";
}
function wardPanel() {
  if (!project.company || project.borough === false) return "";
  return (
    '<details class="kindred ward" ' +
    (document.querySelector("details.ward[open]") ? "open" : "") +
    "><summary>Riverside ward · Residents & trade</summary>" +
    boroughPanel(state) +
    "</details>"
  );
}
function musterPanel() {
  if (!project.company) return "";
  const order = state.company.lineup ?? [];
  const queue = [...order, ...volunteers.filter((id) => !order.includes(id))];
  const open = document.querySelector("details.muster[open]") || companyPreview;
  return (
    '<details class="muster kindred" ' +
    (open ? "open" : "") +
    "><summary>Recruitment & deployment order</summary>" +
    (!state.recruit
      ? button("invite-iri", "Invite Iri to join as field medic")
      : "<p>Iri · Guild medic</p>") +
    "<p>Choose who joins first on smaller missions. Each selection moves that specialist to the front. Personal missions take one specialist. The full squad has room for all four.</p><ol>" +
    queue
      .map(
        (id) =>
          "<li>" +
          button(
            "first-" + id,
            members[id].name +
              " · " +
              companions.find((c) => c.id === id)!.role,
            queue[0] === id,
          ) +
          "</li>",
      )
      .join("") +
    "</ol><h3>Guild contracts</h3><p>Volunteers can still fight. Sign a specialist for 1 salvage to teach their first path now and bring an extra tonic when they deploy.</p>" +
    queue
      .map((id) =>
        (state.company.signed ?? []).includes(id)
          ? "<p>✓ " + members[id].name + " · Signed</p>"
          : button(
              "sign-" + id,
              "Sign " + members[id].name + " · 1 salvage",
              state.salvage < 1,
            ),
      )
      .join("") +
    "</details>"
  );
}
function fieldOutfits() {
  const gear = structuredClone(state.company.outfits ?? {});
  for (const id of friends) {
    const kit = gear[id];
    if (!kit || kit.path === undefined) continue;
    const wins = state.company.training?.[id]?.[kit.path] ?? 0;
    if (!wins) delete kit.art;
    const lesson = project.company?.[id].lessons?.[kit.path];
    if (kit.art && lesson) kit.lesson = lesson;
    else delete kit.lesson;
    if (wins < 2) delete kit.veteran;
    else if (kit.veteran)
      kit.veteran =
        project.company?.[id].capstones?.[kit.path] ?? capstones[id][kit.path];
    if (wins >= 2 && !kit.veteran) kit.expert = true;
    else delete kit.expert;
  }
  for (const id of pair) if (standingIn(id)) delete gear[id];
  if (state.legacy.predecessor) delete gear.leader;
  if (iriLeads() && gear.medic) {
    gear.leader = { ...gear.medic };
    delete gear.leader.path;
    delete gear.leader.art;
    delete gear.leader.expert;
    delete gear.leader.veteran;
    delete gear.leader.lesson;
    delete gear.medic;
  }
  return gear;
}
function requestBoard() {
  if (!project.guildJobs || !project.errands?.length) return "";
  const s = state.studies;
  return (
    '<section class="kindred"><h3>Guild requests · optional</h3>' +
    project.errands
      .map((m, i) =>
        s.cleared.includes(i)
          ? "<p>✓ " +
            escape(m.title) +
            " · " +
            prize(i) +
            (i < 2 ? " recovered" : " complete") +
            "</p>"
          : button(
              "errand-" + i,
              escape(m.title) +
                " · " +
                prize(i) +
                (i === 4 && !state.recruit ? " · Invite Iri first" : ""),
              i === 4 && !state.recruit,
            ),
      )
      .join("") +
    "<p>Return here after each request. Personal requests bring their featured companion. Open Party & gear to answer them. Equip relics in " +
    jobs[state.job].name +
    " arts.</p></section>"
  );
}
function training() {
  const school = project.story?.school;
  if ((!project.guildJobs && !school) || state.legacy.predecessor) return "";
  const expanded =
    document.querySelector("details.training[open]") &&
    state.phase === root.dataset.phase;
  return `<details class="training" ${expanded ? "open" : ""}><summary>Train ${escape(storyNames()?.[0] ?? "Ren")} · ${jobs[state.job].name} · ${state.points} JP</summary><p>Earn ${school?.jp ?? 1} JP per victory. Training takes guild days. Switch trained jobs for free between battles. Master a starting job to unlock its advanced path.</p>
<h3>Secondary · ${state.secondary ? jobs[state.secondary].name : "None"}</h3>
<p>Equip one learned discipline before deployment.</p>
${
  (Object.keys(supportJobs) as Support[])
    .filter(
      (j) =>
        (!school || school.jobs.includes(j)) &&
        learned(state, j) &&
        state.job !== j,
    )
    .map(
      (j) =>
        button(
          "support-" + j,
          (state.secondary === j ? "Remove " : "Equip ") + jobs[j].name,
        ) +
        "<p>" +
        supportJobs[j] +
        "</p>",
    )
    .join("") || "<small>Learn another base job to combine techniques.</small>"
}${(school?.jobs ?? (Object.keys(jobs) as Job[]))
    .map((j) => {
      const info = jobs[j],
        active = state.job === j,
        known = learned(state, j);
      const base = requires[j];
      if (base && !state.mastered.includes(base))
        return `<div><strong>${info.name}</strong><p>${info.style}</p><small>Master ${jobs[base].name} to unlock</small></div>`;
      return `<div><strong>${info.name} ${active ? "· equipped" : ""}</strong><p>${info.style}</p>${active ? `<p>${escape(castText(info.talent))}</p>${state.mastered.includes(j) ? (school ? (state.advanced.some((a) => requires[a] === j) ? "Mastered · required by an advanced job" : button("refund", "Refund 1 JP · " + school.respec + " salvage", state.salvage < school.respec)) : "Mastered") : button("master", "Master · 1 JP", !state.points)}` : button("job-" + j, known ? "Equip " + info.name : "Train " + info.name + " · " + info.days + (info.days === 1 ? " day" : " days"))}</div>`;
    })
    .join("")}</details>`;
}
function roster() {
  const iri = state.legacy.completed
    ? iriTitle()
    : state.recruit
      ? "Apprentice"
      : "Local guide";
  return `<h3>Guild roster</h3><p>Ren · ${jobs[state.job].name} · ${state.legacy.predecessor ? "Retired" : "Leader"}<br>Iri · ${iri}${state.legacy.third ? " · Mentor" : state.legacy.predecessor ? " · Leader" : ""}</p>${record()}<h3>Riverside district</h3><p>${
    state.district
      .filter((site) => site.ready)
      .map((site) => site.building)
      .join(" · ") || "No open buildings"
  } · ${state.salvage} salvage</p>`;
}
function apprenticeship() {
  const plan = project.mentorship,
    l = state.legacy;
  if (!plan || !state.route.outpost) return "";
  if (rules && searchPending(state))
    return record() + "<p>Resolve the search before changing command.</p>";
  if (l.predecessor) {
    if (!plan.nextYears || l.third) return record();
    if (state.route.deliveries <= l.predecessor.deliveries)
      return (
        record() + "<p>Lead a ferry contract as Iri to meet her apprentice.</p>"
      );
    if (state.life.contract)
      return record() + "<p>Resolve the signed contract before retiring.</p>";
    return (
      record() +
      "<p>Kestrel · “I grew around a reed knot on that landing. I remember the bell before I remember my name. Let me keep the crossing open.”</p><p>Advance " +
      plan.nextYears +
      " years. Iri leaves command to Kestrel and can serve as medic again. The guild keeps its holdings. All queued district work finishes.</p>" +
      button("lantern", "Pass on the lantern")
    );
  }
  const title = "<h3>Survey outpost · Apprenticeship</h3>";
  const missing = requirement(state, plan);
  if (missing) return title + "<p>" + missing + "</p>";
  if (!l.path)
    return (
      title +
      `<p>${plan.mentor} can offer Iri a place at the workbench. She may choose the ferry crew instead.</p>` +
      button("offer", "Ask Iri about training")
    );
  const skill =
    l.path === "machinery"
      ? "Remote restart · operate the sluice from four tiles away for 1 AP."
      : "River pilot · escort the ferryman one extra tile per turn.";
  const quote = '<p class="quote">Iri · “' + escape(plan[l.path]) + "”</p>";
  if (!l.completed)
    return (
      title +
      quote +
      "<p>" +
      skill +
      "</p>" +
      button("studyIri", "Complete " + plan.days + " days of training")
    );
  return (
    title +
    `<p>Days ${l.started}–${l.completed} · Iri qualified as ${iriTitle()}. ${skill}</p><p>Appointing Iri retires Ren permanently. The guild keeps its holdings.</p>` +
    button("appoint", "Appoint Iri as leader")
  );
}
function calendarPanel() {
  const f = project.frontier;
  if (!f) return "";
  const current = season(state.day, f);
  const bonus = f.seasonDays
    ? "<p>" +
      current.name +
      " · Year " +
      current.year +
      " · through day " +
      current.until +
      "<br>" +
      current.reason +
      " +1 salvage for " +
      current.kind +
      " contracts.</p>"
    : "";
  if (!f.craftDays) return bonus;
  const work = state.work;
  if (work)
    return (
      bonus +
      "<p>" +
      goods[work.item].name +
      " · ready on day " +
      work.due +
      "</p>" +
      button(
        "collect",
        "Collect supplies",
        work.due > state.day || !!state.life.packed,
      )
    );
  const orders = (["smith", "keeper"] as const)
    .filter((id) => built(state, goods[id].building))
    .map((id) => {
      const order = recipe(f, id, state.day);
      return button(
        "craft-" + id,
        goods[id].name +
          " · " +
          order.cost +
          " salvage · ready day " +
          (state.day + order.days) +
          (order.seasonNow ? " · in season" : ""),
        !!state.life.packed || state.salvage - order.cost < reserve(),
      );
    })
    .join("");
  return (
    bonus +
    (orders
      ? "<details><summary>District orders</summary><p>One supply order at a time. The crew works while you travel. Collect it here when your pack is empty.</p>" +
        orders +
        "</details>"
      : "")
  );
}
function frontierPanel() {
  const r = state.route;
  const reward = deliveryReward(state);
  const intro = "<small>River valley · " + state.salvage + " salvage</small>";
  let body: string;
  if (!r.outpost)
    body =
      "<h2>Survey the ridge</h2><p>Give the surveyors timber and tools to mark a passage into the old flood tunnels.</p>" +
      button(
        "outpost",
        "Establish outpost · 1 salvage / 1 day",
        state.salvage < 1,
      );
  else if (!r.branch)
    body =
      "<h2>Downstream ferry</h2><p>The scouts found a tunnel beneath the ridge. Open a guild branch at the ferry to hire a crew.</p>" +
      button("branch", "Open branch · 1 salvage / 1 day", state.salvage < 1);
  else
    body =
      "<h2>" +
      (r.deliveries ? "The lantern route" : "The first shipment") +
      "</h2><p>" +
      (r.deliveries
        ? "Deliveries to Riverward · " +
          r.deliveries +
          ". The water has shifted the next crossing."
        : "Choose a delivery below. Any victory opens trade and finishes the first queued building.") +
      "</p><p>Each delivery earns " +
      reward +
      " salvage in one day." +
      (reward > 2
        ? " Base 2" +
          (built(state, "Workshop") ? " + 1 workshop" : "") +
          (production(state, "salvage")
            ? " + " + production(state, "salvage") + " from plots"
            : "") +
          "."
        : "") +
      "</p>" +
      button(
        "expedition",
        "Escort shipment " +
          (r.deliveries + 1) +
          " · " +
          escape(project.frontier!.tunnel.title),
      ) +
      (project.frontier?.contracts ?? [])
        .map((m, i) => {
          const reason = locked(state, m);
          const complete = r.completed?.includes(m.id!);
          return (
            button(
              "dispatch-" + i,
              (complete ? "✓ " : "") +
                escape(m.title) +
                " · " +
                (m.objective === "hold"
                  ? "Defend"
                  : m.objective === "rout"
                    ? "Rout"
                    : "Escort"),
              !!reason,
            ) +
            (m.charter
              ? "<p class='perk'>" +
                escape(
                  reason ||
                    m.charter.building + " · " + aidLabels[m.charter.aid],
                ) +
                "</p>"
              : "")
          );
        })
        .join("");
  return (
    intro +
    calendarPanel() +
    orderNote() +
    (rules && searchPending(state) ? "<h2>Search party waiting</h2>" : body) +
    districtSummary() +
    (rules && state.route.branch ? household(state, rules) : "") +
    apprenticeship() +
    button("return", "Return to Riverward")
  );
}
function districtSummary() {
  const queue = state.district.filter(pending);
  const tonic = production(state, "tonic");
  const salvage = production(state, "salvage");
  return (
    (tonic
      ? "<p>District supplies · +" +
        tonic +
        (tonic === 1 ? " tonic" : " tonics") +
        " per deployment.</p>"
      : "") +
    (salvage
      ? "<p>Riverside production · +" + salvage + " salvage per delivery.</p>"
      : "") +
    (queue.length
      ? "<p>Building in order · " +
        queue
          .map((s) => s.building + (s.upgrading ? " upgrade" : ""))
          .join(" → ") +
        ". One project finishes after each victory.</p>"
      : "")
  );
}
// Keep enough salvage to open the route. The foundry still pays one on victory.
function reserve() {
  if (!project.frontier || state.phase === "build") return 0;
  return Math.max(
    0,
    Number(!state.route.outpost) +
      Number(!state.route.branch) -
      Number(state.phase === "train"),
  );
}
function buildingPerk(building: Site["building"], bonus: Site["bonus"]) {
  const routes = project.frontier?.contracts
    ?.filter((m) => m.charter?.building === building)
    .map((m) => escape(m.title));
  return (
    buildingBenefit(building, bonus) +
    (routes?.length
      ? " Opens " + routes.join(", ") + " at the ferry branch."
      : "")
  );
}
function buildingBenefit(building: Site["building"], bonus: Site["bonus"]) {
  if (building === "Workshop")
    return bonus === "salvage"
      ? "Portable winch and +2 salvage per delivery on this plot (+1 workshop, +1 plot)."
      : "Portable winch and +1 salvage per delivery.";
  return state.phase === "build"
    ? "Unlock the alternate landing on the road."
    : "The road is behind you. Housing the boat crews still earns this plot’s production bonus.";
}
function siteDetails(site: Site) {
  const position = state.district.filter(pending).indexOf(site);
  const benefit =
    site.bonus === "tonic" ? "tonics per deployment" : "salvage per delivery";
  const name = site.building === "Workshop" ? "Master forge" : "Riverside inn";
  const output =
    site.bonus === "salvage" && site.building === "Workshop" ? 3 : 2;
  const effect = output + " " + benefit + " from this site";
  if (site.upgraded) return "<p>" + name + " · " + effect + ".</p>";
  if (position >= 0)
    return (
      "<p>" +
      (site.upgrading ? name + " upgrade" : site.building) +
      " · " +
      (position === 0 ? "Under construction" : "Next in line") +
      ". Finishes after " +
      (position + 1) +
      (position === 0 ? " victory." : " victories.") +
      (site.upgrading ? " Current production continues." : "") +
      "</p>"
    );
  const available = state.salvage - reserve();
  return (
    "<p>" +
    buildingPerk(site.building, site.bonus) +
    "</p><h3>" +
    name +
    "</h3><p>Upgrade to " +
    effect +
    ". Current production continues until completion.</p>" +
    button(
      "upgrade",
      "Upgrade · " + upgradeCost + " salvage",
      available < upgradeCost,
    ) +
    (available < upgradeCost
      ? "<p class='perk'>" +
        (upgradeCost - available) +
        " more salvage needed" +
        (reserve() ? " after trade route reserves" : "") +
        ".</p>"
      : "")
  );
}
function plotBonus(index: number) {
  const plot = plots[index];
  const upgraded = state.district.some(
    (s) => s.tile === plot.tile && s.upgraded,
  );
  if (!upgraded) return description(plot.bonus);
  return plot.bonus === "tonic"
    ? "+2 tonics per deployment"
    : "+2 salvage per delivery";
}
function hasCrane() {
  return completedQuays(project.frontier, state.route).some(
    (m) => m.charter?.crane,
  );
}
function districtPanel() {
  const first = state.phase === "build";
  const plot = plots[plotIndex];
  const site = state.district.find((s) => s.tile === plot.tile);
  const canPay = state.salvage > reserve();
  const choices = (["Workshop", "Bunkhouse"] as const).filter(
    (b) => !state.district.some((s) => s.building === b),
  );
  return (
    "<small>Riverward · " +
    state.salvage +
    " salvage</small><h2>Riverside district</h2>" +
    (hasCrane()
      ? "<h3>Storm crane</h3><p>Move the crane to another berth at no cost.</p>" +
        berths
          .map(({ tile, label }) =>
            button("berth-" + tile, label, (state.route.berth ?? 44) === tile),
          )
          .join("")
      : "") +
    "<p>Choose a site on the map or below.</p>" +
    plots
      .map((p, i) => {
        const building = state.district.find((s) => s.tile === p.tile);
        return (
          '<button class="plot-choice" aria-pressed="' +
          (i === plotIndex) +
          '" data-action="plot-' +
          i +
          '"><strong>' +
          (i + 1) +
          " · " +
          (building
            ? building.building +
              (building.upgraded
                ? " · Level 2"
                : building.upgrading
                  ? " · Upgrading"
                  : building.ready
                    ? " · Open"
                    : " · Queued")
            : "Open ground") +
          "</strong><small>" +
          plotBonus(i) +
          "</small></button>"
        );
      })
      .join("") +
    (site
      ? siteDetails(site)
      : "<p>" +
        (first
          ? "The crew finishes before you leave for the road."
          : "One queued building opens after each won mission or delivery.") +
        "</p>" +
        choices
          .map(
            (b) =>
              button(b, b + " · 1 salvage", !canPay) +
              "<p class='perk'>" +
              buildingPerk(b, plot.bonus) +
              "</p>",
          )
          .join("") +
        (!canPay
          ? "<p>" +
            (reserve()
              ? "Reserve " + reserve() + " salvage to open the trade route."
              : "Earn salvage on the next delivery.") +
            "</p>"
          : "")) +
    button(
      first ? "skip" : "close-district",
      first ? "Keep salvage" : "Back to Riverward",
    )
  );
}
function orderNote() {
  const { contract, packed } = state.life;
  return (
    (packed
      ? "<p>Pack · " +
        goods[packed].name +
        " · " +
        goods[packed].effect +
        "</p>"
      : "") +
    (contract
      ? "<p>Signed · " +
        errands[contract].name +
        " · " +
        errands[contract].task +
        " +" +
        errands[contract].reward +
        " salvage.</p>"
      : "")
  );
}
function noticeCard(id: ResidentId) {
  const job = errands[id],
    signed = state.life.contract === id;
  return (
    '<div class="errand"><small>' +
    escape(book[id].name) +
    " · +" +
    job.reward +
    " salvage</small><h3>" +
    job.name +
    "</h3><p>" +
    job.task +
    "</p><p class=perk>Completed · " +
    state.life.records[id] +
    "</p>" +
    button(
      "sign-" + id,
      signed ? "Release contract" : "Accept contract",
      !state.route.branch || (!signed && !!state.life.contract),
    ) +
    "</div>"
  );
}
function visitPanel() {
  const id = visitor!;
  if (id === "board")
    return (
      "<small>Riverward · Guild hall</small><h2>Contract board</h2><p>" +
      (state.route.branch
        ? "Take one request per shipment. A missed target still earns the regular delivery fee."
        : "Open the ferry branch to accept a request.") +
      "</p>" +
      ids.map(noticeCard).join("") +
      button("leave", "Back to Riverward")
    );
  const person = book[id],
    item = goods[id],
    cost = price(state, id);
  const line =
    topic === "town"
      ? id === "smith" && hasCrane()
        ? "I put the bell rope beside the crane. Now the glassworkers ring it every time a boat gets home."
        : townStory(state, id)
      : topic === "guild"
        ? guildStory(state, id)
        : person.greeting;
  return (
    '<div class="speaker"><span class="neighbor ' +
    id +
    '"></span><div><small>' +
    (id === "smith" ? "Guild smith" : "Ferry keeper") +
    "</small><h2>" +
    escape(person.name) +
    "</h2></div></div>" +
    '<p class="quote" role="status">' +
    escape(line) +
    '</p><div class="row">' +
    button("ask-town", "About town") +
    button("ask-guild", "Guild news") +
    "</div>" +
    "<h3>" +
    item.name +
    " · " +
    cost +
    " salvage</h3><p>" +
    item.effect +
    ". Lasts through retries until your next victory.</p>" +
    (state.life.packed
      ? "<p role=status>Packed · " +
        goods[state.life.packed].name +
        " · " +
        state.salvage +
        " salvage left</p>"
      : button(
          "buy",
          "Buy · " + state.salvage + " salvage held",
          state.salvage - reserve() < cost,
        ) +
        (state.salvage - reserve() < cost
          ? "<p>Need " +
            (cost + reserve() - state.salvage) +
            " more salvage after keeping trade route funds.</p>"
          : "")) +
    '<p class="perk">' +
    (cost === 1
      ? item.building + " discount applied."
      : "Open a " + item.building.toLowerCase() + " to save 1 salvage.") +
    "</p>" +
    (project.frontier
      ? noticeCard(id) +
        (state.route.branch
          ? ""
          : "<p>Open the ferry branch to take contracts.</p>")
      : "") +
    button("leave", "Back to Riverward")
  );
}
function squareLinks() {
  return (
    '<div class="square-links">' +
    ids
      .map(
        (id) =>
          '<button data-action="meet-' +
          id +
          '"><span class="neighbor ' +
          id +
          '"></span>' +
          escape(book[id].name) +
          "</button>",
      )
      .join("") +
    (project.frontier ? button("board", "Contracts") : "") +
    "</div>"
  );
}
// Iri keeps her own equipment when she succeeds Ren in the leader slot.
function applyStoryGear() {
  if (!project.story?.profiles) return;
  const kit = outfit(project.story, state.roster, state.practice);
  state.battle.tools = kit.gear;
  state.battle.practice = kit.practice;
}
function storyNames() {
  const story = project.story;
  return story && state.roster.map((r) => story.names[r.person]);
}
function battleGear() {
  if (!project.company) return undefined;
  const gear = { ...state.company.gear };
  for (const id of pair) if (standingIn(id)) delete gear[id];
  return iriLeads() ? { ...gear, leader: gear.medic } : gear;
}
function networkButton() {
  return project.campaign &&
    !project.story &&
    hasRiverHost()
    ? button("river", "River leagues")
    : "";
}
function partyButton() {
  if (!project.company) return "";
  const ready = friends.filter(
    (id) => !standingIn(id) && rank(state.company, id) === 2,
  ).length;
  return button("party", ready ? "Party · " + ready + " ✦" : "Party & gear");
}
function showParty() {
  if (!project.company) return;
  const b = state.battle,
    inBattle = playing();
  if (
    inBattle &&
    (awaitingDecision(b, mission()) ||
      briefingOpen() ||
      currentLine(b, mission()))
  )
    return;
  const locked = inBattle && !b.placing;
  const size = mission().partySize ?? 2;
  const ids = inBattle
    ? allies(b).map((a) => a.id)
    : [
        "leader",
        ...friends
          .slice(0, size - 1)
          .filter((id) => id !== "medic" || state.recruit || !project.campaign),
        ...state.company.known,
        ...(["train", "finished"].includes(state.phase) ? volunteers : []),
      ];
  const profile = (id: string): Member =>
    iriLeads() && id === "leader" ? "medic" : (id as Member);
  const roster = Array.from(new Set(ids.map(profile))).filter(
    (id) => !standingIn(id),
  );
  const ready = roster.find(
    (id) => id !== "leader" && rank(state.company, id) === 2,
  );
  openCompany({
    stories: project.company,
    practice: state.practice,
    book: state.company,
    roster,
    successor: iriLeads(),
    third: !!state.legacy.third,
    current:
      locked && !standingIn(member(b))
        ? profile(member(b))
        : (ready ?? roster[1] ?? "leader"),
    locked,
    goals: inBattle ? b.goals : [],
    save: (g) => {
      state.company = g;
      if (inBattle) {
        b.gear = battleGear();
        b.outfits = fieldOutfits();
      }
      render();
    },
  });
}
function campRoster() {
  const story = project.story!;
  const cast = story.profiles;
  if (
    !cast ||
    (!story.school && !cast.some((p) => p.reserve || p.ability || p.equipment))
  )
    return "";
  const count = Math.max(...project.missions.map((m) => m.partySize ?? 2));
  const roles = [
    "Leader",
    "Guard",
    "Gunner",
    "Medic",
    "Lookout",
    "Lancer",
    "Apothecary",
    "Sapper",
  ];
  const open = document.querySelector("details.camp-kit[open]") ? "open" : "";
  const names = storyNames()!;
  return (
    '<details class="training camp-kit" ' +
    open +
    "><summary>Roster & equipment</summary><p>Choose a companion to see their equipment. Win twice with an item to keep its ability. Recruits take the role of the ally they replace.</p>" +
    state.roster
      .map(({ person, tool }, i) => {
        const p = cast[person];
        const reserve = cast[i].reserve;
        if (!reserve && i >= count) return "";
        const skill = (t: Tool) =>
          p.ability === t || state.practice[person]?.[t] >= 2
            ? "Learned"
            : (state.practice[person]?.[t] ?? 0) + "/2 victories";
        const actions = reserve
          ? names
              .slice(1, count)
              .map((n, j) =>
                button(
                  "sign-" + i + "-" + (j + 1),
                  "Replace " + escape(n) + " · " + roles[j + 1],
                ),
              )
              .join("")
          : (["lens", "wrap"] as Tool[])
              .map((t) => {
                if (!story.school && tool !== t && p.ability !== t) return "";
                const label = t === "lens" ? "Survey lens" : "Linen wrap";
                return (
                  (story.school
                    ? button(
                        "tool-" + i + "-" + t,
                        (tool === t ? "Remove " : "Equip ") + label,
                      )
                    : "") +
                  "<p>" +
                  techniques[t] +
                  " · " +
                  skill(t) +
                  "</p>"
                );
              })
              .join("");
        const expanded = document.querySelector(
          "details[data-member='" + i + "'][open]",
        )
          ? "open"
          : "";
        const info = [
          p.people,
          p.culture,
          p.trade,
          p.ability && techniques[p.ability],
        ]
          .filter(Boolean)
          .join(" · ");
        const title =
          escape(names[i]) +
          " · " +
          (reserve ? "Recruit" : roles[i]) +
          " · " +
          escape(p.people);
        return (
          '<details data-member="' +
          i +
          '" ' +
          expanded +
          "><summary>" +
          title +
          "</summary><p>" +
          escape(info) +
          "</p>" +
          actions +
          "</details>"
        );
      })
      .join("") +
    "</details>"
  );
}
function campTrade() {
  return project.story?.profiles?.[state.roster[state.campWorker]?.person]
    ?.trade;
}
function castList(choose = false) {
  const story = project.story;
  if (!story?.profiles) return "";
  return (
    "<details><summary>" +
    (choose
      ? "Camp duty · " +
        escape(storyNames()?.[state.campWorker] ?? "Choose one")
      : "Meet the squad") +
    "</summary>" +
    state.roster
      .map((r) => story.profiles![r.person])
      .slice(0, mission().partySize ?? 2)
      .map(
        (profile, i) =>
          "<p><strong>" +
          escape(storyNames()![i]) +
          "</strong> · " +
          escape(
            [
              profile.people,
              profile.culture,
              profile.displaced ? "Displaced" : "",
            ]
              .filter(Boolean)
              .join(" · "),
          ) +
          "</p>" +
          (choose && profile.trade
            ? button(
                "duty-" + i,
                (state.campWorker === i ? "Cancel · " : "") +
                  trades[profile.trade],
              )
            : ""),
      )
      .join("") +
    "</details>"
  );
}
function town() {
  if (project.story) {
    const id = mission().id!;
    const node = project.story.nodes[id];
    const routes = choices(project.story, id, state.flags);
    return (
      (node.scene ? '<p class="quote">' + escape(node.scene) + "</p>" : "") +
      (routes.length
        ? "<h2>Choose your route</h2>"
        : "<h2>Journey complete</h2><p>" + escape(node.ending ?? "") + "</p>") +
      "<p>" +
      state.journey
        .map((key) => escape(project.missions.find((m) => m.id === key)!.title))
        .join(" → ") +
      "</p><p>" +
      state.salvage +
      " salvage collected</p>" +
      (routes.length ? training() + campRoster() + castList(true) : "") +
      routes
        .map((link, i) =>
          button(
            "path-" + i,
            escape(link.label) +
              (link.optional
                ? " · Optional · +" +
                  project.story!.nodes[link.target].reward +
                  " salvage"
                : ""),
          ),
        )
        .join("")
    );
  }

  if (publicSquare() && visitor) return visitPanel();
  if (inDistrict()) return districtPanel();
  if (state.phase === "region") return frontierPanel();

  if (state.phase === "epilogue") {
    const mill = state.council === "mill";
    const route = project.missions
      .slice(0, state.index + 1)
      .map((_, index) => chapter(project, index, state.tideFirst).mission);
    return `<div class="epilogue">
      <small>Campaign complete · Day ${state.day}</small>
      <h2>${mill ? "The first loaf" : "A light in every window"}</h2>
      <p>${mill ? "The wheel catches just before dawn. By noon, flour dust has settled on the windowsills. The baker cuts the first loaf into small, uneven pieces. Even the watchmen get a share." : "When the water falls below the last doorstep, a little girl wades out to fetch the brass number from her old front door. That evening, seventeen windows light up along the lower quay."}</p>
      <div class="speaker"><span aria-hidden="true" class="portrait iri"></span><p>${state.recruit ? "Iri adds a line to the guild ledger." : "Before her ferry leaves, Iri slips a page under the guild door."} “Today I heard my mother’s voice. This time I knew the song.”</p></div>
      ${
        project.riverFork
          ? '<details class="letters" open><summary>Letters from the quay</summary>' +
            letters(route, state.memories, state.recruit, mill)
              .map(
                ([who, text]) =>
                  "<p><strong>" + who + "</strong> · " + escape(text) + "</p>",
              )
              .join("") +
            "</details>"
          : ""
      }
      <ol>${route.map((m) => `<li>${escape(m.title)}</li>`).join("")}</ol>
      <p>${mill ? "The millers send one extra salvage." : "The lower district is dry again."} Your guild, jobs and settlement carry into the Lantern Route.</p>
      </div>${button("homecoming", "Return to the guild")}${project.frontier ? button("region", "Explore the river valley") : ""}`;
  }
  if (state.phase === "home")
    return (
      (project.missions.some((m) => (m.partySize ?? 2) >= 4)
        ? "<h2>Return to the guild</h2><p>Iri unrolls a map stitched into the lining of her coat. “You can pay me to show you the road. Or give me a place at your fire and I’ll walk it with you.”</p><p>Recruit Iri to add a field medic to your squad. She brings two tonics and can heal from three tiles away. A guest guide travels off the field.</p>"
        : "<h2>Return to the guild</h2><p>Iri knows the drowned road. Offer her a permanent place or hire her for the crossing.</p>") +
      button("hire", "Recruit Iri") +
      button("guest", "Travel with a guide")
    );
  if (state.phase === "work")
    return (
      "<h2>One day at home</h2>" +
      partyButton() +
      "<p>" +
      (state.district[0]
        ? "The crew is raising the " +
          state.district[0].building.toLowerCase() +
          "."
        : "The ferry departs tomorrow.") +
      " Ren can practice footwork for one extra AP each turn on the road, or salvage supplies for the guild.</p>" +
      training() +
      button("drill", "Train while waiting") +
      button("gather", "Gather 1 salvage")
    );
  if (state.phase === "fork") {
    return `<h2>Two bells before dawn</h2>
    <p class="quote">Orla sets a wet lantern on the table. “The watch has moved the channel lights. Three ferries are steering straight for the rocks.”</p>
    <p>Bram turns a scorched apprentice’s key in his palm. “The hammer is eating their memories. My boy knew my face this morning. Tonight he asked for my name.”</p>
    <p>Choose where to go first. The guild will answer both calls before the council meets.</p>
    ${button("foundry-first", escape(project.missions[2].title) + " first")}
    <p>Recover a relay. Ren can restart the sluice from four tiles away for 1 AP.</p>
    ${button("tide-first", escape(project.missions[3].title) + " first")}
    <p>Rescue the ferries. Their crews bring two extra tonics to the foundry.</p>`;
  }
  if (state.phase === "train")
    return (
      (mission().id === "salt-archive"
        ? "<h2>A key with no teeth</h2><p>The two bells fall silent. A clerk steps off the ferry and lays a white key on the table. The salt has eaten its teeth away.</p><p class='quote'>Tess · She copied our names into the guild book when we joined. She’s asking me what hers was.</p><p>Escort the clerks across the archive. Ren must reach the far exit too. Iri and Tess can heal from three tiles away.</p>"
        : mission().id === "last-engine"
          ? "<h2>The guild’s signature</h2><p>Vale lays his watch badge on the open register. The receipt beneath it carries his signature.</p><p class='quote'>Vale · If you want me to stay here, say so now.</p><p>Ren pushes the badge back across the table. “You know how to stop it. Show us.”</p><p>" +
            archiveAid() +
            "</p>"
          : currentChapter().slot === 3
            ? "<h2>Signal watch</h2><p>" +
              (currentChapter().aid === "starter"
                ? "Bram salvaged a relay. Ren can power the sluice from four tiles away. "
                : "Orla marks the central bridge on the chart. ") +
              "Send one team to each lamp after opening the fords.</p>"
            : (currentChapter().aid === "tonics"
                ? "<p class='quote'>The pilot keeps his word. Two extra tonics are packed for the foundry.</p>"
                : "") +
              "<h2>Maintenance notes</h2><p>Train Ren to restart the lift from four tiles away. Anyone can crank it by hand from an adjacent tile.</p>") +
      button("deploy", "Depart · " + escape(mission().title)) +
      partyButton() +
      musterPanel() +
      wardPanel() +
      fieldSchool() +
      requestBoard() +
      orderNote() +
      roster() +
      districtSummary() +
      button("district", "Manage district") +
      (project.guildJobs
        ? training()
        : !state.trained
          ? button("study", "Train machinist · 2 days")
          : button(
              "switch",
              "Switch to " + (state.job === "scout" ? "machinist" : "scout"),
            ))
    );
  if (state.phase === "vote")
    return (
      "<h2>One set of pump parts</h2>" +
      (mission().id === "last-engine"
        ? "<p>The captain stands before the council without his badge. Vale steps beside him. Neither asks to be excused. Tess opens the register and begins to read.</p>"
        : project.riverFork && state.index === 3
          ? state.tideFirst
            ? "<p>The pilot lays two empty tonic bottles beside Bram’s key. “The guild came for us first. We came back for them.”</p>"
            : "<p>Bram sets the relay beside the pump casting. “The same brass that kept the hammer turning brought the ferries home.”</p>"
          : "") +
      partyButton() +
      state.memories
        .filter(Boolean)
        .map((s) => `<p class="quote">${escape(s)}</p>`)
        .join("") +
      "<p>The mill needs power. The lower district needs drainage. Who receives the first casting?</p>" +
      button("mill", "Restore the mill") +
      button("homes", "Drain the lower district")
    );
  return (
    partyButton() +
    wardPanel() +
    (project.marches
      ? marchesPanel(project, state.marches ?? newMarches(), escape) +
        musterPanel() +
        requestBoard()
      : "") +
    (quayPreview &&
    !state.route.deliveries &&
    project.frontier?.contracts?.some(
      (m) => m.charter?.building === "Workshop" && m.charter.crane,
    )
      ? "<h2>Reopen the quay</h2><p>Build the Workshop in Manage district, then open the outpost and branch in the valley. Win a delivery to finish construction.</p>"
      : state.route.deliveries
        ? "<h2>Welcome home</h2>" +
          completedQuays(project.frontier, state.route)
            .map(
              (m) =>
                '<p class="quote">' + escape(m.charter!.homecoming) + "</p>",
            )
            .join("")
        : mission().objective
          ? "<h2>Field secured</h2>"
          : "<h2>Crossing secured</h2>") +
    (project.campaign
      ? orderNote() +
        training() +
        roster() +
        districtSummary() +
        button("district", "Manage district") +
        "<p>" +
        (state.council === "mill"
          ? "The mill turns again. The millers send an extra shipment of salvage."
          : "Lanterns glow along the newly drained streets. Families return to their homes.") +
        "</p>"
      : mission().objective
        ? "<p>Mission complete.</p>"
        : "<p>The travelers are safe.</p>") +
    (project.frontier ? button("region", "Explore the river valley") : "") +
    button("reset", "Play again")
  );
}
function victoryReport() {
  const goals = state.battle.goals.filter(
    (id) => !state.company.completed.includes(id),
  );
  const report =
    project.company && goals.length
      ? "<p>✦ Personal goals met · " +
        goals.map((id) => members[id].name).join(", ") +
        ". Open Party after continuing to hear their stories.</p>"
      : "";
  if (project.story)
    return (
      "<p>+" +
      (project.story.nodes[mission().id!].reward +
        Number(campTrade() === "salvager")) +
      " salvage</p>"
    );
  if (marching())
    return report + "<p>+2 salvage · Return to the council quay</p>";
  if (state.studies.errand >= 2)
    return (
      report +
      "<p>+1 salvage · Open Party & gear to hear " +
      members[personal[state.studies.errand - 2]].name +
      "’s story and choose a specialization.</p>"
    );
  if (state.studies.errand >= 0)
    return (
      report +
      "<p>Recovered " +
      prize(state.studies.errand) +
      " · +1 salvage. Automatically equipped on return.</p>"
    );
  if (!project.campaign) return report;
  const next = state.district.find(pending);
  const bonus = earned(state, state.battle);
  const income = state.route.active
    ? deliveryReward(state) +
      bonus +
      seasonalFee(state.day, project.frontier!, state.route.active)
    : 1;
  const job = state.life.contract;
  const injury =
    rules && state.route.active && rules.mode !== "safe"
      ? fallen(state, state.battle)
          .map(
            (id) =>
              "<p>" +
              kinNames[id] +
              (rules.mode === "mortal"
                ? " is missing. Decide on a rescue after returning."
                : " will need " +
                  rules.recovery +
                  " days of rest. " +
                  reserves[id] +
                  " will cover the post.") +
              "</p>",
          )
          .join("")
      : "";
  return (
    report +
    injury +
    (state.route.active?.charter &&
    !state.route.completed?.includes(state.route.active.id!)
      ? "<p>" + escape(state.route.active.charter.homecoming) + "</p>"
      : "") +
    "<p>Salvage recovered · +" +
    income +
    "</p>" +
    (job && state.route.active
      ? "<p>" +
        errands[job].name +
        (bonus
          ? " · Completed, includes +" + bonus + " salvage."
          : " · Target missed. Regular fee paid.") +
        "</p>"
      : "") +
    (next?.upgrading
      ? "<p>The " +
        next.building.toLowerCase() +
        " upgrade finishes on your return. " +
        description(next.bonus) +
        " added.</p>"
      : next
        ? "<p>The " +
          next.building.toLowerCase() +
          " opens on your return. " +
          (next.building === "Workshop" && next.bonus === "salvage"
            ? "+2 salvage per delivery (+1 workshop, +1 plot)"
            : description(next.bonus)) +
          ".</p>"
        : "")
  );
}
function soundIcon() {
  return `<button data-action="sound" aria-label="${soundEnabled() ? "Mute effects" : "Enable effects"}" aria-pressed="${soundEnabled()}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="${soundEnabled() ? "M16 9Q19 12 16 15M19 6Q25 12 19 18" : "M16 9L22 15M22 9L16 15"}"/></svg></button>`;
}
function objectiveTile(b: Battle, m: Mission) {
  const gate = control(b);
  if (gate >= 0 && !b.open) return gate;
  if (m.objective === "rout" && m.requiresControl && b.enemy >= 0)
    return b.enemy;
  if (m.objective === "rout")
    return (
      opponents(b).sort(
        (a, c) => range(a.i, b.hero, b.width) - range(c.i, b.hero, b.width),
      )[0]?.i ??
      incoming(b, m).sort((a, c) => a.round - c.round)[0]?.i ??
      -1
    );
  return b.tiles.indexOf("exit");
}
function coaching(b: Battle, m: Mission) {
  if (b.placing) {
    const chosen = b.team[b.placingTeam];
    return chosen
      ? `${chosen.name} · ${chosen.role} · Range ${chosen.range} · ${chosen.power} damage. Tap blue ground to deploy.`
      : "Choose a companion, then tap a blue tile. Start battle when ready.";
  }
  if (
    b.turn > 1 &&
    b.ap === m.ap &&
    !b.guard &&
    !b.gunner &&
    !b.medic &&
    !activeCompanion(b) &&
    b.waveNotice
  )
    return b.waveNotice;
  const who = member(b);
  if (m.id === "reservoir" && b.turn === 1 && b.ap === m.ap && who === "guard")
    return "Vale acts now. Move beside Ren, then Brace for 2 AP. Switch keeps unused AP.";
  if (m.id === "reservoir" && b.turn === 1 && b.ap === m.ap && who === "gunner")
    return "Nell shoots up to four tiles. Wait ends her turn. Switch keeps her AP.";
  if (
    b.gear &&
    who !== "leader" &&
    !state.company.completed.includes(who) &&
    (b.goals.includes(who) || b.ap === m.ap)
  ) {
    if (b.goals.includes(who))
      return (
        members[who].name + " · Goal met. Win the battle to return together."
      );
    if (b.ap >= 2) return members[who].name + " · " + members[who].task;
  }
  if (activeCompanion(b) && b.ap >= 2) {
    const c = activeCompanion(b);
    return (
      c.name +
      " · " +
      c.role +
      " · Range " +
      reach(b, m) +
      " · " +
      c.power +
      " damage" +
      (c.id === "tess" ? " · Heal within " + tonicRange(b) + " tiles" : "")
    );
  }
  const magic = spell(b);
  if (
    magic &&
    b.ap >= 2 &&
    opponents(b).some((e) => range(e.i, b.hero, b.width) <= reach(b, m))
  )
    return magic + " · " + arts[magic][2] + ". Press 3 to aim.";
  if (m.captainHP && b.enemy >= 0 && b.foe <= m.captainHP / 2)
    return "Captain enraged · moves 3 and strikes for +1. Hold high ground for overwatch.";
  if (m.id === "reservoir" && b.open && b.family >= 0 && b.turn <= 3)
    return "Protect the travelers. They move after the patrol. Wait passes your turn.";
  if (b.ap < Math.min(2, m.shotCost ?? 2))
    return "Wait to pass the turn, or undo your last move.";
  if (control(b) >= 0) {
    const op = battlefield(b, m, fieldKit(), "use", control(b)).op;
    if (range(b.hero, control(b), b.width) <= op.range && b.ap >= op.cost)
      return "Choose " + op.text + " to open the crossing.";
  }
  if (
    tonicRange(b) >= 3 &&
    b.flasks &&
    allies(b).some(
      (a) => a.hp < 6 && range(b.hero, a.i, b.width) <= tonicRange(b),
    )
  )
    return (
      "Heal from " +
      tonicRange(b) +
      " tiles away. Choose Tonic, then a wounded ally."
    );
  const enemy = opponents(b).find(
    (e) => shotInRange(b, m, e.i) && b.ap >= (m.shotCost ?? 2),
  );
  if (enemy)
    return "Tap the " + enemy.role + " to preview damage. Tap again to attack.";
  if (b.guard && !spell(b) && !b.braced) return braceDescription(m, b);
  if (m.objective === "rout" && m.requiresControl && !b.open)
    return "The gold crest marks the captain. Tap the goal to find the control and disable his shield.";
  if (m.withdraw && b.family < 0)
    return "Escort safe. Switch to Ren and move onto the gold exit.";
  if (m.requiresControl && !b.open)
    return "Activate the brass control to power the beacons. Tap the goal to locate it.";
  if (m.objective === "hold")
    return m.secondBeacon !== undefined
      ? "Hold A and B together. Tap the goal to switch sites. ! means contested."
      : "Stand on the beacon. Clear adjacent enemies before the round ends.";
  if (m.objective === "rout" && control(b) >= 0)
    return "Send Nell to the lift. Activate it to reach the far patrol.";
  if (b.open && !m.objective && b.family >= 0)
    return opponents(b).length
      ? "Protect Ren from the patrol. Travelers advance at the end of each round."
      : "Wait with each ally to advance the travelers toward the exit.";
  return "Tap blue ground to move. Tap the gold objective to see where to go.";
}
const localized = new WeakMap<Node, string>();
const profiling = location.hash === "#profile";
let frames = 0,
  peak = 0,
  total = 0;
function translate(node: Node) {
  const edition = project.edition;
  if (!edition?.lines) return;
  if (node.nodeType === 3) {
    const src = node.textContent ?? "";
    if (localized.get(node) === src) return;
    const key = src.trim();
    if (Object.hasOwn(edition.lines, key) && edition.lines[key]) {
      node.textContent = src.replace(key, () => edition.lines![key]);
      localized.set(node, node.textContent);
      node.parentElement?.setAttribute("lang", edition.language!);
    }
  } else for (const child of node.childNodes) translate(child);
}
function render(save = true) {
  const tick = profiling ? performance.now() : 0;
  const focus = (document.activeElement as HTMLElement | null)?.dataset?.action;
  const b = playback?.frame ?? state.battle,
    m = mission(),
    active = state.phase === "battle",
    kitNow = fieldKit(),
    playing = active && (!b.done || busy),
    line = playing && !busy ? currentLine(b, m) : undefined,
    speakerTile = line
      ? (allies(b).find(
          (a) =>
            a.id ===
            {
              Ren: "leader",
              Vale: "guard",
              Iri: "medic",
              Nell: "gunner",
              Orla: "orla",
              Fen: "fen",
              Tess: "tess",
              Bram: "bram",
            }[line.speaker],
        )?.i ??
        (line.speaker === "Iri" && b.family >= 0 ? b.family : undefined))
      : undefined,
    cursor =
      playback?.actor === "Escort"
        ? b.family
        : playback
          ? (playback.action?.to ?? -1)
          : selected < 0
            ? b.hero
            : selected,
    guide = battlefield(b, m, kitNow, mode, cursor),
    lesson =
      playing &&
      state.hints &&
      !busy &&
      !line &&
      !helpOpen &&
      mode === "move" &&
      cursor === b.hero
        ? wheelLesson(b, m, kitNow)
        : undefined;
  root.classList.toggle("playing", !!playing);
  root.classList.toggle("in-scene", !!line);
  root.dataset.season = String(m.theme);
  if (!playing)
    $("#map")
      .querySelectorAll(".target-actions,.line,.crossing-line")
      .forEach((e) => e.remove());
  root.classList.toggle("preview", preview);
  $("#day").textContent = project.campaign
    ? "GUILD DAY " + state.day
    : "STANDALONE ENCOUNTER";
  $("#title").innerHTML =
    `<small>${active ? (marching() ? "BELL MARCHES" : state.studies.errand >= 0 ? "GUILD REQUEST" : state.route.active ? "EXPEDITION " + (state.route.deliveries + 1) : "CHAPTER 0" + (state.index + 1) + " / 0" + project.missions.length) : "THE GUILD"}</small><h1>${active ? escape(m.title) : state.phase === "region" ? "The Lantern Route" : "Riverward"}</h1>`;
  if (project.story) {
    $("#day").textContent = "Day " + state.day;
    if (!active) $("#title").textContent = project.title;
  }
  const townView = project.campaign && !active && !project.story;
  if (state.phase === "region" && project.frontier) {
    draw({
      tiles: regionTiles(project.frontier, state.route),
      theme: 0,
      selected: -1,
      reachable: [],
      units: [],
    });
  } else if (townView) {
    draw({
      tiles: districtTiles(state.district, state.council),
      settlement: {
        crane: hasCrane() ? (state.route.berth ?? 44) : undefined,
        sites: state.district,
        visitors: publicSquare() ? meetingTiles : undefined,
        speaking:
          visitor && visitor !== "board"
            ? meetingTiles[ids.indexOf(visitor)]
            : undefined,
        plots: plots.map((p) => p.tile),
        paths: state.paths,
        council: state.council,
      },
      selected: inDistrict() ? plots[plotIndex].tile : -1,
      theme: 0,
      plots: inDistrict() ? plots.map((p) => p.tile) : undefined,
      reachable: inDistrict() ? plots.map((p) => p.tile) : [],
      units: [
        {
          i: 34,
          kind: state.legacy.predecessor ? "apprentice" : jobArt(),
          active: true,
        },
        {
          i: 35,
          kind: state.legacy.predecessor ? jobArt() : "apprentice",
          active: false,
        },
      ],
    });
  } else
    draw({
      width: b.width,
      height: b.height,
      tiles:
        m.objective === "rout"
          ? b.tiles.map((t) => (t === "exit" ? "low" : t))
          : b.tiles,
      follow: speakerTile ?? (playback ? cursor : b.hero),
      secondBeacon: m.secondBeacon,
      entries: incoming(b, m),
      selected: line ? (speakerTile ?? -1) : playing ? cursor : -1,
      theme: m.theme,
      reachable: playing && !line && !playback && !busy ? guide.area : [],
      battle: playing
        ? {
            mode: guide.approach.length ? "move" : mode,
            path: playback ? [] : (lesson?.path ?? guide.path),
            motion,
            last,
            hp: b.hp,
            guard: b.guard,
            outfits: b.outfits,
            enemies: opponents(b),
            burning: b.burning,
            frozen: b.frozen,
            captainHP: m.captainHP,
            watch: b.watch,
            captain:
              m.captainHP || (m.objective === "rout" && m.requiresControl)
                ? b.enemy
                : undefined,
            pins: b.pins,
            acting: playback?.actor,
            action: playback?.action,
            performed: last ? performed : undefined,
            outcome: !last ? b.done : undefined,
            braced: b.braced,
            otherHP: b.otherHP,

            gate: guide.gate,
            beacon: m.objective === "hold",
            exit: guide.exit,
          }
        : undefined,
      units: [
        ...allies(b).map((a) => ({
          ...a,
          active: line ? speakerTile === a.i : a.active,
          kind:
            companions.find((c) => c.id === a.id)?.id ??
            (a.id === "leader"
              ? state.legacy.third
                ? "ranger"
                : state.legacy.predecessor
                  ? "apprentice"
                  : jobArt()
              : a.id === "medic"
                ? "apprentice"
                : a.id === "gunner"
                  ? "machinist"
                  : "guard"),
        })),
        ...opponents(b).map((e) => ({
          i: e.i,
          kind: e.role === "Rival" ? "enemy" : e.role.toLowerCase(),
          active: false,
          facing: e.facing,
        })),
        {
          i: b.family,
          kind: m.theme === 1 ? "apprentice" : "family",
          active: !!line && speakerTile === b.family,
        },
      ].filter((u) => u.i >= 0),
    });
  $("#legend").textContent =
    state.phase === "region"
      ? "Red roof · Riverward  /  Blue · survey outpost  /  Ochre · ferry branch"
      : townView
        ? "Riverward  /  Guild hall" +
          state.district
            .map(
              (s) =>
                " · " +
                s.building +
                (s.upgraded
                  ? " II"
                  : s.upgrading
                    ? " (upgrading)"
                    : s.ready
                      ? ""
                      : " (building)"),
            )
            .join("")
        : "";
  if (publicSquare()) $("#legend").innerHTML = squareLinks();
  if (inDistrict()) {
    const status = paving
      ? pathNotice ||
        "Tap grass to lay or lift a free path. Main routes stay fixed."
      : "Plot " + (plotIndex + 1) + " · " + plotBonus(plotIndex);
    $("#legend").innerHTML =
      '<div class="path-controls">' +
      button("paths", paving ? "Finish paths" : "Lay paths") +
      '<output aria-live="polite">' +
      escape(status) +
      "</output></div>";
  }
  if (playing) {
    const name = state.legacy.third
        ? "Kestrel"
        : state.legacy.predecessor
          ? "Iri"
          : "Ren",
      unit = activeCompanion(b),
      who =
        unit?.name ??
        (b.medic ? "Iri" : b.guard ? "Vale" : b.gunner ? "Nell" : name),
      ability = skill(b, kitNow);
    const fighter = member(b),
      branch = b.outfits?.[fighter]?.path;
    const role =
      fighter !== "leader" && branch !== undefined
        ? careerPaths[fighter][branch][0]
        : (unit?.role ??
          (b.medic
            ? "Medic"
            : b.gunner
              ? "Gunner"
              : b.guard
                ? "Guard"
                : state.legacy.third
                  ? "Ranger"
                  : state.legacy.predecessor
                    ? iriTitle()
                    : jobs[state.job].name));

    const ending =
      b.done && !last
        ? b.done === "won"
          ? m.objective === "hold"
            ? "Beacon secured"
            : m.objective === "rout"
              ? "Field cleared"
              : "Safe passage"
          : "Party fallen"
        : "";
    const leaderPortrait = iriLeads() ? "iri" : "scout";
    const face = (id: string) =>
      `<span aria-hidden="true" class="portrait ${id}"></span>`;

    $("#title").innerHTML =
      `<div class="battle-name"><small>${state.coop ? "P" + seat(b) + " · " : ""}Round ${b.turn}</small><strong>${escape(m.title)}</strong><span class="queue">${ending ? "" : playback ? playback.actor + " acts" : order(b, name).slice(0, 5).join(" → ") + (order(b, name).length > 5 ? " …" : "")}</span></div>${!b.placing && !ending && !busy && !helpOpen ? '<button data-action="forecast" title="If everyone waits (F)">Forecast</button>' : ""}<button data-action="locate" title="Show objective on map" class="mission-goal"><span>✦</span> ${ending || guide.objective}</button>${soundIcon()}<button data-action="help" aria-label="Battle controls">?</button>`;
    $("#legend").innerHTML =
      `<span role="status">${ending ? escape(m.title) : busy ? escape(b.note) : state.hints !== false && (m.hint || b.gear) && mode === "move" && cursor === b.hero ? escape(lesson?.tip ?? coaching(b, m)) : escape(guide.tip)}</span>${busy ? "" : '<span class="keys">Q / E switch　 ·　 Enter select　 ·　 Esc back</span>'}`;
    if (project.company && b.placing)
      $("#legend").insertAdjacentHTML("beforeend", partyButton());
    if (state.life.contract && state.route.active && !ending) {
      const task = errands[state.life.contract];
      const keys = $("#legend .keys");
      if (keys) keys.textContent = task.task;
    }
    const map = $("#map");
    map.querySelector(".line")?.remove();
    const briefing =
      m.objective === "hold"
        ? `${m.requiresControl ? "Activate the control first. " : ""}Hold ${m.secondBeacon !== undefined ? "both beacons together" : "the beacon"} for ${holdTarget(b, m)} consecutive round ends. Adjacent enemies reset progress.`
        : m.objective === "rout"
          ? "Defeat every enemy."
          : "";
    if (b.placing && !m.briefing && (m.dialogue || briefing))
      map.insertAdjacentHTML(
        "beforeend",
        `<div class="line${m.objective ? " objective-intro" : ""}">${escape([briefing, m.dialogue].filter(Boolean).join(" "))}</div>`,
      );
    map.querySelector(".target-actions")?.remove();
    const enemy = opponents(b).find((e) => e.i === cursor);
    const aiming = mode !== "move" && !busy;
    if (aiming && !helpOpen && !guide.approach.length) {
      const hit =
        mode === "shoot"
          ? b.guard
            ? "Strike"
            : "Shoot"
          : mode === "skill"
            ? ability
            : mode === "item"
              ? "Heal"
              : guide.op.text;
      const alt =
        mode === "shoot" &&
        (!b.guard || spell(b)) &&
        enemy &&
        (spell(b) || !enemy.marked) &&
        b.ap >= 2 &&
        range(enemy.i, b.hero, b.width) <= reach(b, m);
      map.insertAdjacentHTML(
        "beforeend",
        `<div class="target-actions">${button("act", hit + " · " + (mode === "use" ? guide.op.cost : guide.cost), !guide.valid)}${alt ? button("technique", ability + " · 2") : ""}${button("cancel", "Back")}</div>`,
      );
    }
    const canHeal =
      b.flasks > 0 &&
      allies(b).some(
        (a) => a.hp < 6 && range(b.hero, a.i, b.width) <= tonicRange(b),
      );
    const canUse =
      guide.gate >= 0 &&
      !b.open &&
      range(b.hero, guide.gate, b.width) <= guide.op.range;
    const canSkill =
      b.guard && !spell(b)
        ? !b.braced
        : opponents(b).some(
            (e) =>
              (spell(b) || !e.marked) &&
              range(e.i, b.hero, b.width) <= reach(b, m),
          );
    const actionBar = aiming
      ? guide.approach.length
        ? button("cancel", "Back")
        : ""
      : [
          button("switch", "Switch", busy),
          undo.length ? button("undo", "↶ Undo", busy) : "",
          canUse && b.ap >= guide.op.cost
            ? button("use", guide.op.text, busy)
            : "",
          canSkill && b.ap >= 2 ? button("skill", ability, busy) : "",
          canHeal && b.ap >= 2
            ? button(
                "item",
                (b.gear && member(b) === "tess" ? "Distill ×" : "Tonic ×") +
                  b.flasks,
                busy,
              )
            : "",
          !state.coop &&
          b.team.length &&
          !canHold(b, m) &&
          partyTurns(b, m.ap, name).some((u) => !u.active && u.ap > 0)
            ? button("round", "End round", busy)
            : "",
          !state.coop && canHold(b, m)
            ? button("hold", "Hold to win", busy)
            : button(
                "end",
                m.tactics &&
                  b.ap >= 2 &&
                  ["high", "brush"].includes(b.tiles[b.hero])
                  ? "Overwatch"
                  : "Wait",
                busy,
              ),
        ].join("");
    $("aside").innerHTML =
      (b.placing
        ? b.wingHP > 0
          ? `<div class="choose-party ${b.team.length ? "company" : ""}">${[["vale", "Vale", !b.placingWing && !b.placingAid && b.placingTeam < 0], ["nell", "Nell", b.placingWing], ...(b.aidHP ? [["iri", "Iri", b.placingAid]] : []), ...b.team.map((u, i) => [u.id, u.name, b.placingTeam === i])].map(([id, label, chosen]) => `<button data-action="${id}" aria-pressed="${chosen}">${label}</button>`).join("")}</div>${button("begin", "Start battle")}`
          : `<div class="deployment">${face(leaderPortrait)}<div><strong>${name}</strong><small>${role}</small></div>${face("guard")}<div><strong>Vale</strong><small>Guard</small></div></div>${button("begin", "Start battle")}`
        : `<div class="unit-strip">${face(unit ? unit.id : b.medic ? "iri" : b.guard ? "guard" : b.gunner ? "machinist" : leaderPortrait)}<div class="identity"><strong>${who}</strong> <span>${role}</span></div><div class="vitals"><b>HP ${b.hp}/6</b><span class="health"><i style="width:${(b.hp / 6) * 100}%"></i></span><span class="meter">${"<i></i>".repeat(b.ap)}${'<i class="spent"></i>'.repeat(Math.max(0, m.ap - b.ap))}</span>${b.ap} AP</div></div>
    <div class="field-actions">${playback || ending ? "" : actionBar}</div>`) +
      `
    ${!busy && awaitingDecision(b, m) && m.decision ? `<div class="battle-help decision" role="dialog" aria-label="Field decision"><small>${escape(m.title)} · Round ${b.turn}</small><p>${escape(m.decision.prompt)}</p>${m.decision.choices.map((c, j) => `<button data-action="choice-${j}">${j + 1}. ${escape(c.label)}<span>${consequences[c.effect]}${m.objective === "hold" ? " · Hold " + (c.holdRounds ?? m.holdRounds ?? 3) + " rounds" : ""}</span></button>`).join("")}</div>` : ""}
    ${briefingOpen() ? `<div class="battle-help briefing" role="dialog" aria-label="Mission briefing"><small>${state.studies.errand >= 0 ? "Guild request · " + prize(state.studies.errand) : marching() ? "Bell Marches" : state.route.active ? "Expedition " + (state.route.deliveries + 1) + " · Ferry branch" : project.story ? "Mission " + (state.journey.length + 1) : project.campaign ? "Chapter " + (state.index + 1) + " of " + project.missions.length + " · Riverward" : "Mission briefing"}</small><h2>${escape(m.title)}</h2><p>${escape(m.briefing ?? "")}</p>${m.charter ? "<p>" + escape(m.charter.building + " support · " + aidLabels[m.charter.aid]) + "</p>" : ""}<div class="speaker">${face(Object.entries(cast).find(([name]) => m.dialogue.startsWith(name + " ·"))?.[1] ?? "guard")}<p>${escape(m.dialogue)}</p></div><p class="lesson">${escape(m.hint ?? "")}</p>${castList()}${button("brief", "Deploy squad")}${button("coop", state.coop ? "Two players · switch to solo" : "Two players · share device")}${networkButton()}</div>` : ""}
    ${
      helpOpen
        ? `<div class="battle-help"><h2>Battle controls</h2><p>Click an ally, choose Switch or press Q / E to change units. Unused AP stays with each ally. Switching commits your movement. Select Tonic first to heal a ready ally.</p>${button("coop", state.coop ? "Switch to solo" : "Two players · share device")}${networkButton()}<p>Basic attacks · ${m.shotCost ?? 2} AP${m.shotShape === "line" ? " · Same row or column" : ""}${m.supportStrike || m.charter?.aid === "assist" ? " · +1 damage with an ally beside the target" : ""}${m.shotStatus === "pin" ? " · Stops movement next enemy phase" : m.shotStatus === "mark" ? " · Marks the target" : ""}</p>${b.placing ? "" : "<details open><summary>If everyone waits</summary><p>" + initiativePreview(b, m, kitNow, name).map(escape).join("<br>") + "</p></details>"}${project.campaign && !project.story ? button("journal", "Mission journal") : ""}${button("hints", state.hints !== false ? "Turn hints off" : "Turn hints on")}${preview ? "" : button("saves", "Saves · F2")}${partyButton()}${m.requiresControl && !b.open ? "<p>Activate the brass control before the beacons count. Tap the gold objective to find it.</p>" : ""}${m.secondBeacon !== undefined && (!m.requiresControl || b.open) ? "<p>Tap the gold objective to alternate between A and B. ○ means empty, ✓ held and ! contested. Hold both at once.</p>" : ""}${
            incoming(b, m).length
              ? "<p>Stand on a red entry before its round to intercept the patrol. Arrivals act after your squad.</p><p>" +
                incoming(b, m)
                  .map((p) => "Round " + p.round + " · " + p.role)
                  .join("<br>") +
                "</p>"
              : ""
          }<p>${escape(m.hint ?? "")}</p>${orderNote()}${button("sound", soundEnabled() ? "Mute effects" : "Enable effects")}<p>${escape(m.dialogue)}</p><p>Place allies on blue ground and start with B. ${(m.partySize ?? 2) >= 3 ? "Nell fires up to four tiles and uses Overload." : ""} Each ally gets ${m.ap} AP per round. Wait ends this ally’s turn. ${b.team.length ? "End round skips all remaining allies and lets the enemy act." : ""}</p><p>1 Move · 2 Attack · 3 Abilities · 4 Items · 5 Control · 6 Wait</p><p>Tap blue ground to move. If you pick a distant enemy, blue firing positions leave enough points to attack. Tap an enemy, a wounded ally or the gate for actions. Spending your last point on an action passes the turn. You can undo movement until you act or wait. Select any enemy to preview damage. Select it again to attack. Pyromancers attack from 2–4 tiles. Menders restore up to 2 HP within four tiles. Burn deals damage before the next action. Freeze skips one action. Pin only stops movement. The rival rushes into melee. The archer fires from 2–3 tiles. The sentry stays within two tiles of its post. The leader’s base range is ${m.reach} tiles. ${jobs[b.leaderJob].name} · ${jobs[b.leaderJob].style} ${b.mastery ? jobs[b.leaderJob].talent : ""} Vale strikes adjacent targets. High ground and rear attacks each add 1 damage. Mud costs 2 AP. Ascending costs 2 AP or 1 from stairs. ${m.brushCover === false ? "Brush offers no protection." : "Brush absorbs 1 ranged damage."}</p><p>Mark adds 2 to the next hit. Overload also deals 1 damage. ${braceDescription(m, b)}. Tonics normally heal 3 HP on self or an adjacent ally. ${b.gear ? "Tess restores 4 HP. Press P to inspect goals and equipment." : ""} Iri and Tess can treat allies up to three tiles away. Skills and tonics cost 2 AP. Press F to forecast enemy moves and reserve arrivals.</p><p>${m.objective === "hold" ? "End " + holdTarget(b, m) + " consecutive rounds on " + (m.secondBeacon !== undefined ? "both beacons" : "the beacon") + " with no adjacent enemies. Leaving it vacant or contested resets progress." : m.objective === "rout" ? "Defeat every enemy." : "Operate the brass control and wait to advance the escort. " + (m.withdraw ? "Finish on the gold exit." : "")} Keep the leader alive.</p><p>On large maps drag to pan, use + and − to zoom, Fit to survey and Focus to return to the active unit. Arrows or WASD move the cursor. Enter selects. U undoes a move. Esc cancels.</p>${(state.studies.errand >= 0 ? button("leave-errand", "Leave request") : "") + (marching() ? button("retire-march", "Return to quay") : "") + button("retry", "Restart battle")}${button("help", "Resume")}</div>`
        : ""
    }`;
    if (!busy && state.passing) {
      $("aside").innerHTML =
        `<div class="battle-help" role="dialog" aria-label="Pass the device"><small>Round ${b.turn} · Shared device</small><h2>Pass to Player ${seat(b)}</h2><p>${who} · ${role} · ${b.ap} AP</p>${button("ready", "Take turn")}</div>`;
    } else if (line) {
      $("aside").innerHTML =
        `<div class="exchange ${line.reply ? "reply" : ""}" role="dialog" aria-label="Field dialogue">
        ${face(cast[line.speaker])}
        <div aria-live="polite"><strong>${line.speaker}</strong> <small>${line.reply ? "2 / 2" : "1 / 2"}${line.tonic ? " · +1 shared tonic" : ""}</small><p>${escape(line.text)}</p></div>
        <nav>${button("continue-line", line.reply ? "Resume" : "Next ›")}${line.reply ? "" : button("skip-scene", "Skip")}</nav>
      </div>`;
    }
  } else {
    $("aside").innerHTML = !active
      ? town()
      : b.done
        ? "<h2>" +
          (b.done === "won"
            ? m.objective === "hold"
              ? "Beacon secured"
              : m.objective === "rout"
                ? "Field cleared"
                : "Safe passage"
            : "Party fallen") +
          "</h2>" +
          (b.done === "won"
            ? (m.decision?.choices[b.decisionIndex]
                ? `<p>${escape(m.decision.choices[b.decisionIndex].echo)}</p>`
                : "") +
              (m.aftermath
                ? `<p class="quote">${escape(m.aftermath)}</p>`
                : "") +
              (project.guildJobs && !state.legacy.predecessor
                ? "<p>Ren earned 1 job point. Spend it between missions.</p>"
                : "") +
              victoryReport()
            : m.hint
              ? `<p>${escape(m.hint)}</p>`
              : "") +
          button(
            b.done === "won" ? "next" : "retry",
            b.done === "won" ? "Continue" : "Retry encounter",
          ) +
          (state.recording ? button("record", "Battle record") : "") +
          (b.done === "lost" && marching()
            ? button("retire-march", "Return to quay")
            : "") +
          (b.done === "lost" && state.studies.errand >= 0
            ? button("leave-errand", "Return to guild")
            : "") +
          (b.done === "lost" && state.route.active
            ? button("retreat", "Return to the ferry")
            : "")
        : "";
  }
  if ((project.story || rules) && playing) {
    function rename(el: Node) {
      if (el.nodeType === 3) el.textContent = castText(el.textContent!);
      else for (const child of el.childNodes) rename(child);
    }
    for (const el of root.querySelectorAll("aside, #legend, .queue"))
      rename(el);
  }
  if (root.dataset.phase !== state.phase) {
    root.dataset.phase = state.phase;
    document.scrollingElement?.scrollTo?.(0, 0);
  }
  $('footer [data-action="reset"]').hidden = preview && !!playing;
  $("#status").textContent = preview
    ? "Preview · changes are temporary"
    : "Saved on this device";
  if (save && !preview)
    try {
      if (!storageBlocked) {
        saves.autosave(state);
        savedOK = true;
      }
    } catch {
      savedOK = false;
    }
  if (!preview && (!savedOK || storageBlocked)) {
    $("#status").textContent = "Not saved · export from Saves";
    if (playing)
      $("#legend [role=status]")?.insertAdjacentText(
        "afterbegin",
        "Not saved · ",
      );
  }
  translate(root);
  if (focus && document.activeElement === document.body) {
    const replacement =
      root.querySelector<HTMLButtonElement>(
        'button[data-action="' + focus + '"]:not(:disabled)',
      ) ??
      root.querySelector<HTMLButtonElement>(
        "[role=dialog] button:not(:disabled),button[data-action=begin],button[data-action=next],button[data-action=retry]",
      );
    replacement?.focus({ preventScroll: true });
  }
  if (profiling) {
    const ms = performance.now() - tick;
    frames++;
    total += ms;
    peak = Math.max(peak, ms);
    $("#status").textContent +=
      " · UI renders " +
      frames +
      " · mean " +
      (total / frames).toFixed(1) +
      " ms · max " +
      peak.toFixed(1) +
      " ms";
  }
}
function journal() {
  const panel = document.createElement("dialog");
  panel.className = "save-book";
  panel.setAttribute("aria-label", "Mission journal");
  const last = ["vote", "finished", "region", "epilogue"].includes(state.phase);
  const count = last
    ? Math.min(project.missions.length, state.index + 1)
    : state.index;
  const history = Array.from({ length: count }, (_, i) => {
    const m = chapter(project, i, state.tideFirst).mission;
    return `<div><strong>✓ ${escape(m.title)}</strong><p>${escape(state.memories[i] || m.aftermath || "Completed")}</p></div>`;
  }).join("");
  const m = mission(),
    b = state.battle;
  const focus =
    state.phase === "fork"
      ? "Choose which distress call to answer first."
      : state.phase === "vote"
        ? "Choose where the pump parts go."
        : state.phase === "battle"
          ? battlefield(b, m, fieldKit(), "move", b.hero).objective
          : last
            ? "Return to Riverward or explore the valley."
            : "Prepare your company for the next mission.";
  panel.innerHTML = `<h2>Mission journal</h2><small>Day ${state.day} · ${count} of ${project.missions.length} complete</small><h3>${escape(focus)}</h3>${state.phase === "battle" ? "<p>" + escape(m.hint ?? m.dialogue) + "</p>" : ""}<button>Return</button>${history}${historyList(state)}`;
  panel.querySelector("button")!.onclick = () => panel.close();
  panel.onclose = () => panel.remove();
  document.body.append(panel);
  panel.showModal();
}
function openSaves() {
  if (preview || busy) return;
  showSaves(
    saves,
    state,
    (next) => {
      const previous = state;
      try {
        state = { ...fresh(), ...next };
        applyStoryGear();
        visitor = null;
        districtOpen = false;
        resetInput();
        last = undefined;
        motion = [];
        playback = undefined;
        render(false);
        saves.autosave(state);
        storageBlocked = false;
        savedOK = true;
        render(false);
      } catch (error) {
        state = previous;
        render(false);
        throw error;
      }
    },
    startup,
  );
  startup = "";
}
function deploy() {
  state.passing = false;
  state.recording = undefined;
  state.priorEncounter = false;
  state.battle = prepare(
    muster(
      mission(),
      fieldKit(),
      undefined,
      project.campaign && (!state.recruit || iriLeads()),
      state.studies.errand >= 5
        ? [
            personal[state.studies.errand - 2] as Specialist,
            ...(state.company.lineup ?? []),
          ]
        : state.company.lineup,
    ),
    state.life,
  );
  if (project.company)
    state.battle.flasks += state.battle.team.filter((c) =>
      state.company.signed?.includes(c.id as Specialist),
    ).length;
  const s = state.studies;
  if (project.guildJobs && !state.legacy.predecessor && s.prepared[state.job])
    state.battle.magic = {
      art: s.prepared[state.job],
      relic: s.relic,
      tempered: s.tempered.includes(s.relic),
    };
  if (marching()) {
    const s = state.marches;
    state.battle.ap += Number(s.route === 1) + Number(s.scout === 1);
    state.battle.flasks += Number(s.route === 0) + Number(s.scout === 0);
  }
  if (campTrade() === "healer") state.battle.flasks++;
  if (campTrade() === "smith") state.battle.ap++;
  if (
    !state.route.active &&
    !marching() &&
    state.studies.errand < 0 &&
    (currentChapter().aid === "tonics" ||
      (mission().id === "last-engine" && savedClerks()))
  )
    state.battle.flasks += 2;
  state.battle.gear = battleGear();
  if (project.company) state.battle.outfits = fieldOutfits();
  applyStoryGear();
  if (project.company)
    state.battle.practice = iriLeads()
      ? { ...state.practice, leader: state.practice.medic }
      : { ...state.practice };
  if (rules && state.route.active) {
    staff(state, state.battle);
    for (const id of pair)
      if (standingIn(id) && state.battle.practice)
        delete state.battle.practice[id];
  }
  state.phase = "battle";
}
root.onclick = (e) => {
  const id = (e.target as HTMLElement).closest("button")?.dataset.action;
  if (!id) return;
  if (id === "river" && !busy) {
    openRiver();
    return;
  }
  if (id === "record" && !busy && state.battle.done && state.recording) {
    const panel = document.createElement("dialog");
    panel.className = "save-book";
    panel.innerHTML = "<h2>Battle record</h2><button>Close</button><ol></ol>";
    panel.querySelector("button")!.onclick = () => panel.close();
    panel.onclose = () => panel.remove();
    const log = panel.querySelector("ol")!;
    const recording = state.recording;
    try {
      const end = replay(recording, (frame, action) => {
        const item = document.createElement("li");
        item.textContent =
          "R" + frame.turn + " · " + action + " · " + frame.note;
        log.append(item);
      });
      if (end.done !== state.battle.done || end.turn !== state.battle.turn)
        throw Error();
      const save = document.createElement("button");
      save.textContent = "Download replay";
      save.onclick = () => {
        const a = document.createElement("a");
        a.download = "battle.json";
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(recording)], { type: "application/json" }),
        );
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      };
      panel.insertBefore(save, log);
    } catch {
      log.textContent =
        "This recording cannot reproduce the result on this version.";
    }
    document.body.append(panel);
    panel.showModal();
    return;
  }
  if (id === "journal" && !busy) {
    journal();
    return;
  }
  if (id === "hints" && !busy) {
    state.hints = state.hints === false;
    render();
    return;
  }
  if (id === "saves") {
    openSaves();
    return;
  }
  if (id === "sound") {
    toggleAudio();
    // Refresh only the audio controls. Redrawing the board restarts active tweens.
    const control = $("#title [data-action=sound]");
    const focused = document.activeElement === control;
    control.outerHTML = soundIcon();
    if (focused) $("#title [data-action=sound]").focus({ preventScroll: true });
    const helpSound = root.querySelector(".battle-help [data-action=sound]");
    if (helpSound)
      helpSound.textContent = soundEnabled()
        ? "Mute effects"
        : "Enable effects";
    return;
  }
  if (busy) return;
  const b = state.battle;
  if (id === "party") {
    showParty();
    return;
  }
  if (
    state.studies.errand >= 0 &&
    id === "leave-errand" &&
    (b.done === "lost" ||
      (!b.done && confirm("Return to the guild without a reward?")))
  ) {
    state.studies.errand = -1;
    state.phase = state.studies.returnHome ? "finished" : "train";
    state.briefed = false;
    resetInput();
    render();
    return;
  }
  if (
    state.phase === "finished" &&
    project.marches &&
    /^(march|scout)-[0-3]$/.test(id)
  ) {
    const [kind, index] = id.split("-"),
      i = Number(index),
      s = (state.marches ??= newMarches());
    if (kind === "scout" && i <= 1 && s.scout < 0 && s.decisions.length < 3) {
      s.scout = i;
      state.day++;
    }
    if (kind === "march" && openMarches(s).includes(i)) {
      s.active = i;
      state.briefed = false;
      deploy();
      resetInput();
    }
    render();
    return;
  }
  if (
    id === "retire-march" &&
    marching() &&
    b.done !== "won" &&
    (b.done || confirm("Return to the quay without completing this battle?"))
  ) {
    state.marches.active = -1;
    state.phase = "finished";
    resetInput();
    render();
    return;
  }
  if (["train", "finished"].includes(state.phase) && project.company) {
    if (id.startsWith("borough-") && project.borough !== false) {
      boroughAction(state, id);
      render();
      return;
    }
    if (id === "invite-iri" && !state.recruit) {
      if (
        confirm(
          "Invite Iri to join permanently? She’ll deploy as a medic and can later lead the guild.",
        )
      ) {
        state.recruit = true;
        render();
      }
      return;
    }
    if (id.startsWith("sign-")) {
      const friend = id.slice(5) as Specialist;
      const signed = (state.company.signed ??= []);
      if (
        volunteers.includes(friend) &&
        !signed.includes(friend) &&
        state.salvage > 0
      ) {
        state.salvage--;
        signed.push(friend);
        if (!state.company.known.includes(friend))
          state.company.known.push(friend);
        render();
      }
      return;
    }
    if (id.startsWith("first-")) {
      const friend = id.slice(6) as Specialist;
      if (volunteers.includes(friend))
        state.company.lineup = [
          friend,
          ...(state.company.lineup ?? []).filter((i) => i !== friend),
        ];
      render();
      return;
    }
  }
  if (
    ["train", "finished"].includes(state.phase) &&
    /^(?:(?:art|temper|relic)-(?:off|0|1)|errand-[0-8])$/.test(id)
  ) {
    const [kind, key] = id.split("-"),
      i = Number(key),
      s = state.studies;
    if (
      kind === "errand" &&
      project.guildJobs &&
      project.errands?.[i] &&
      !s.cleared.includes(i) &&
      (i !== 4 || state.recruit)
    ) {
      s.returnHome = state.phase === "finished";
      s.errand = i;
      state.briefed = false;
      deploy();
      resetInput();
    } else if (kind === "art" && project.guildJobs) {
      if (key === "off") delete s.prepared[state.job];
      else if (i === 0 || state.mastered.includes(state.job))
        s.prepared[state.job] = schools[state.job][i];
    } else if (s.cleared.includes(i)) {
      if (kind === "relic") s.relic = i;
      if (
        kind === "temper" &&
        !s.tempered.includes(i) &&
        state.salvage >= 2 &&
        confirm(
          "Temper " +
            relics[i] +
            " for 2 salvage? Its elemental bonus permanently rises to +2.",
        )
      ) {
        s.tempered.push(i);
        state.salvage -= 2;
      }
    }
    render();
    return;
  }
  if (playing() && id !== "retry") {
    command(id);
    return;
  }
  if (project.story && state.phase === "story") {
    const { school } = project.story;
    const [action, arg, slot] = id.split("-");
    if (
      school &&
      (action === "job" ||
        action === "support" ||
        action === "master" ||
        action === "refund")
    ) {
      trainAtCamp(
        state,
        school,
        action === "refund" ? "reset" : action,
        (arg ?? state.job) as Job,
      );
      render();
      return;
    }
    if (
      action === "sign" &&
      slot &&
      swapRecruit(project.story, state.roster, +arg, +slot)
    ) {
      if (state.campWorker === +slot) state.campWorker = -1;
      render();
      return;
    }
    if (
      action === "tool" &&
      school &&
      state.roster[+arg] &&
      (slot === "lens" || slot === "wrap")
    ) {
      const r = state.roster[+arg];
      r.tool = r.tool === slot ? undefined : slot;
      render();
      return;
    }
  }
  if (
    project.guildJobs &&
    !state.legacy.predecessor &&
    id.startsWith("support-")
  ) {
    const job = id.slice(8) as Support;
    assignSupport(state, state.secondary === job ? undefined : job);
    render();
    return;
  }
  if (
    project.guildJobs &&
    !state.legacy.predecessor &&
    (id === "master" || id.startsWith("job-"))
  ) {
    study(
      state,
      id === "master" ? state.job : (id.slice(4) as Job),
      id === "master",
    );
    render();
    return;
  }
  if (publicSquare()) {
    if (id === "meet-smith" || id === "meet-keeper")
      return meet(id === "meet-smith" ? "smith" : "keeper");
    if (id === "board" && project.frontier) return meet("board");
    if (id === "leave") return meet(null);
    if (id === "ask-town" || id === "ask-guild") {
      topic = id === "ask-town" ? "town" : "guild";
      render(false);
      return;
    }
    if (id === "buy" && visitor && visitor !== "board") {
      if (buy(state, visitor, reserve())) cue("select");
      render();
      return;
    }
    if (id === "sign-smith" || id === "sign-keeper") {
      sign(state, id === "sign-smith" ? "smith" : "keeper");
      render();
      return;
    }
  }
  if (id === "reset") {
    if (!confirm("Start over and replace this save?")) return;
    storageBlocked = false;
    state = fresh();
    if (project.company) state.battle.gear = state.company.gear;
    applyStoryGear();
    visitor = null;
    districtOpen = false;
    plotIndex = 0;
  }
  if (
    id === "retry" &&
    (b.done || confirm("Restart this battle from deployment?"))
  )
    deploy();
  if (id === "homecoming" && state.phase === "epilogue")
    state.phase = "finished";
  if (
    id === "region" &&
    project.frontier &&
    ["finished", "epilogue"].includes(state.phase)
  )
    state.phase = "region";
  if (id === "retreat" && state.route.active && b.done === "lost") {
    state.route.active = null;
    delete state.route.activeSeed;
    state.phase = "region";
  }
  if (state.phase === "region" && project.frontier) {
    if (rules && id.startsWith("kin-") && state.route.branch) {
      familyAction(state, rules, id, (message) => confirm(message));
      render();
      return;
    }
    if (project.mentorship && (!rules || !searchPending(state))) {
      const handover =
        rules?.inherit === false
          ? "Kestrel starts without Iri’s field technique."
          : "Kestrel inherits Iri’s field technique.";
      const pendingWorks = state.district.filter(pending).length;
      const continuity =
        "The guild keeps " +
        state.salvage +
        " salvage, its buildings, routes and records." +
        (state.history.promise ? " The ferry promise remains open." : "") +
        (state.work ? " The outstanding order stays on the books." : "");
      if (
        id === "lantern" &&
        confirm(
          "Advance " +
            project.mentorship.nextYears +
            " years and retire Iri from command permanently? Kestrel leads as Ranger. " +
            handover +
            " " +
            pendingWorks +
            " queued projects finish. Ren’s leader gear and practice leave the field. " +
            continuity,
        ) &&
        passLantern(state, project.mentorship, project.frontier.seasonDays)
      ) {
        while (state.district.some(pending)) finishBuild(state);
        delete state.company.gear.leader;
        delete state.practice.leader;
        note(
          state,
          "Iri retired from command. Kestrel took the lantern. " + handover,
        );
        if (rules) longWinter(state, rules);
      }
      if (id === "offer" && !state.legacy.path) {
        offer(state, project.mentorship);
        if (state.legacy.path)
          note(state, "Iri chose " + iriTitle() + " training.");
      }
      if (id === "studyIri" && !state.legacy.completed) {
        finishTraining(state, project.mentorship);
        if (state.legacy.completed)
          note(state, "Iri qualified as " + iriTitle() + ".");
        if (rules) catchUp(state, rules);
      }
      if (
        id === "appoint" &&
        !state.legacy.predecessor &&
        confirm(
          "Retire Ren permanently? Iri leads as " +
            iriTitle() +
            " and leaves the medic slot. " +
            continuity,
        )
      ) {
        appoint(state);
        if (state.legacy.predecessor)
          note(state, "Ren retired. Iri took command as " + iriTitle() + ".");
      }
    }
    if (id === "return") state.phase = "finished";
    if (id === "collect") collect(state);
    if (
      (id === "craft-smith" || id === "craft-keeper") &&
      project.frontier.craftDays
    )
      placeOrder(
        state,
        id === "craft-smith" ? "smith" : "keeper",
        project.frontier,
        reserve(),
      );
    if (id === "outpost" || id === "branch") establish(state, id);
    if (
      (id === "expedition" || id.startsWith("dispatch-")) &&
      state.route.branch &&
      !state.route.active &&
      (!rules || !searchPending(state))
    ) {
      if (
        !dispatch(
          state,
          project.frontier,
          id === "expedition" ? undefined : Number(id.slice(9)),
        )
      )
        return;
      state.briefed = false;
      deploy();
    }
  }
  if (project.story && state.phase === "story" && id.startsWith("duty-")) {
    const slot = Number(id.slice(5));
    if (
      slot < (mission().partySize ?? 2) &&
      project.story.profiles?.[state.roster[slot]?.person]?.trade
    )
      state.campWorker = state.campWorker === slot ? -1 : slot;
    render();
    return;
  }
  if (project.story && state.phase === "story" && id.startsWith("path-")) {
    const link = choices(project.story, mission().id!, state.flags)[
      Number(id.slice(5))
    ];
    if (!link) return;
    if (link.flag && !state.flags.includes(link.flag))
      state.flags.push(link.flag);
    state.index = project.missions.findIndex((m) => m.id === link.target);
    state.briefed = false;
    deploy();
    resetInput();
    render();
    return;
  }
  if (id === "next" && b.done === "won" && state.phase === "battle") {
    if (project.story) {
      const key = mission().id!,
        node = project.story.nodes[key];
      state.journey.push(key);
      state.points += project.story.school?.jp ?? 0;
      recordPractice(state.roster, state.practice, b.deployed);
      state.salvage += node.reward + Number(campTrade() === "salvager");
      state.campWorker = -1;
      state.day++;
      state.phase = choices(project.story, key, state.flags).length
        ? "story"
        : "finale";
      resetInput();
      render();
      return;
    }

    if (project.company) {
      state.practice = practice(
        state.practice,
        b.deployed
          .filter((id) => !standingIn(id))
          .map((id) => (iriLeads() && id === "leader" ? "medic" : id)),
        state.company.gear,
      );
      state.company = homecoming(state.company, {
        ...b,
        deployed: b.deployed.filter((id) => !standingIn(id)),
        goals: b.goals.filter((id) => !standingIn(id)),
      });
    }
    if (project.company && project.borough !== false) produceBorough(state);
    if (project.guildJobs && !state.legacy.predecessor) state.points++;
    if (marching()) {
      state.marches = finishMarch(state.marches, b.decisionIndex);
      state.phase = "finished";
      state.salvage += 2;
      state.day++;
      state.briefed = false;
      resetInput();
      render();
      return;
    }
    if (state.studies.errand >= 0) {
      const s = state.studies;
      s.cleared.push(s.errand);
      if (s.errand < 2) s.relic = s.errand;
      else {
        const friend = personal[s.errand - 2];
        if (!state.company.completed.includes(friend))
          state.company.completed.push(friend);
      }
      s.errand = -1;
      state.day++;
      state.salvage++;
      state.phase = s.returnHome ? "finished" : "train";
      state.briefed = false;
      resetInput();
      render();
      return;
    }
    const outcome = mission().decision?.choices[b.decisionIndex];
    if (outcome && !state.route.active)
      state.memories[state.index] = outcome.echo;
    settleVisit(state, b);
    if (state.route.active) {
      state.salvage += seasonalFee(
        state.day,
        project.frontier!,
        state.route.active,
      );
      if (rules) afterVictory(state, rules, b, state.route.active);
      deliver(state);
      if (rules) catchUp(state, rules);
      state.phase = "region";
    } else {
      state.day++;
      state.salvage++;
      finishBuild(state);
      Object.assign(state, nextChapter(project, state.index));
      state.briefed = false;
    }
  }
  if (
    state.phase === "fork" &&
    (id === "foundry-first" || id === "tide-first")
  ) {
    state.tideFirst = id === "tide-first";
    state.phase = "train";
  }
  if (id === "hire" || id === "guest") {
    state.recruit = id === "hire";
    state.phase = "build";
  }
  if (id === "district" && ["train", "finished"].includes(state.phase)) {
    districtOpen = true;
    plotIndex = Math.max(
      0,
      plots.findIndex((p) => !state.district.some((s) => s.tile === p.tile)),
    );
  }
  if (id !== "paths") paving = false;
  if (id === "close-district") districtOpen = false;
  if (inDistrict()) {
    if (id.startsWith("berth-") && hasCrane()) {
      const slot = berths.find((b) => b.tile === Number(id.slice(6)));
      if (slot) state.route.berth = slot.tile;
    }
    if (id === "paths") {
      paving = !paving;
      pathNotice = "";
    }
    if (
      id === "upgrade" &&
      queueUpgrade(state, plots[plotIndex].tile, reserve())
    )
      cue("lift");
    if (id === "plot-0" || id === "plot-1") plotIndex = Number(id.slice(-1));
    if (id === "skip" && state.phase === "build") state.phase = "work";
    if (
      (id === "Workshop" || id === "Bunkhouse") &&
      queueBuild(state, plots, plots[plotIndex].tile, id, reserve())
    ) {
      if (state.phase === "build") state.phase = "work";
    }
  }
  if (id === "drill" || id === "gather") {
    finishBuild(state);
    state.drilled = id === "drill";
    if (!state.drilled) state.salvage++;
    state.day++;
    deploy();
  }
  if (id === "study") {
    state.trained = true;
    state.day += 2;
    state.job = "machinist";
  }
  if (id === "switch")
    state.job = state.job === "scout" ? "machinist" : "scout";
  if (id === "deploy") deploy();
  if (id === "mill" || id === "homes") {
    state.council = id;
    if (id === "mill") state.salvage++;
    state.phase = project.riverFork ? "epilogue" : "finished";
  }
  resetInput();
  render();
};
if (previewNode && project.story) {
  const route = previewRoute(
    project.story,
    project.missions[0].id!,
    previewNode,
  );
  if (route) {
    Object.assign(state, route, {
      day: 1 + route.journey.length,
      points: route.journey.length * (project.story.school?.jp ?? 0),
      index: project.missions.findIndex((m) => m.id === previewNode),
    });
    deploy();
  }
}
render();
if (startup) openSaves();
