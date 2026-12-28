import { readProject, writeProject } from "../../libs/project/archive";
import type { Project } from "../../libs/project";

type Ticket = { room: string; seat: number; token: string };
type Reply =
  | { ok: true; version: number; project: Project | null }
  | { ok: false; error: string; version: number; project: Project };
const key = "chronicle-river-1";
const bases = new Map<string, number>();
const originals = new Map<string, Project>();
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const download = (project: Project, suffix: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([writeProject(project)], { type: "application/json" }),
  );
  a.download = `${project.title.replace(/[^\w.-]+/g, "-") || "project"}-${suffix}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

export function openSync(
  project: Project,
  apply: (next: Project) => void,
): void {
  let tickets: Ticket[] = [];
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(saved))
      tickets = saved.filter(
        (t): t is Ticket =>
          !!t &&
          typeof t.room === "string" &&
          typeof t.token === "string" &&
          Number.isInteger(t.seat),
      );
  } catch {
    /* storage may be unavailable or malformed */
  }
  const dlg = document.createElement("dialog");
  dlg.setAttribute("aria-labelledby", "forge-sync-title");
  dlg.innerHTML = `<style>
    dialog.forge-sync{max-width:620px;width:calc(100% - 2rem);border:1px solid #52606d;border-radius:14px;background:#111923;color:#edf2f6;padding:1.25rem;font:16px/1.45 system-ui}dialog.forge-sync::backdrop{background:#06101acc} .fs-head{display:flex;justify-content:space-between;align-items:start;gap:1rem}.fs-head h2{margin:0}.fs-close,.fs-actions button,.fs-conflict button{font:inherit;color:inherit;background:#263443;border:1px solid #627486;border-radius:7px;padding:.55rem .8rem;cursor:pointer}.forge-sync label{display:block;margin:.8rem 0}.forge-sync select{font:inherit;padding:.5rem;width:100%;background:#1a2632;color:inherit}.fs-actions{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1rem}.fs-status{min-height:1.5em}.fs-conflict{border-top:1px solid #43515d;margin-top:1rem;padding-top:1rem}.fs-item{border:1px solid #43515d;border-radius:8px;padding:.75rem;margin:.7rem 0}.fs-item p{margin:.2rem 0 .6rem}.fs-item label{display:inline-block;margin-right:1rem}.fs-error{color:#ffb4a9} .forge-sync :focus-visible{outline:3px solid #91c9ff;outline-offset:2px}
  </style><div class="fs-head"><div><h2 id="forge-sync-title">Sync project</h2><p>Share a project with a private River room.</p></div><button class="fs-close" type="button" aria-label="Close sync dialog">Close</button></div>
  <label>Saved River seat<select aria-label="Choose a saved River room"></select></label><p class="fs-status" role="status" aria-live="polite"></p><div class="fs-conflict"></div><div class="fs-actions"><button type="button" data-action="pull">Pull remote</button><button type="button" data-action="publish">Publish local</button><button type="button" data-action="copy-local">Download local copy</button></div>`;
  dlg.className = "forge-sync";
  const select = dlg.querySelector("select")!;
  select.innerHTML = tickets.length
    ? tickets
        .map(
          (t, i) =>
            `<option value="${i}">Room ${esc(t.room)} · seat ${t.seat + 1}</option>`,
        )
        .join("")
    : `<option value="">No saved River seats</option>`;
  const status = dlg.querySelector<HTMLElement>(".fs-status")!;
  const conflict = dlg.querySelector<HTMLElement>(".fs-conflict")!;
  const local = clone(project);
  let remote: Project | null = null;
  let remoteVersion = 0;
  let busy = false;
  const ticket = () => tickets[Number(select.value)];
  const sessionKey = (draft = local) =>
    `${ticket()?.room}:${ticket()?.seat}:${draft.id ?? draft.title}`;
  const remember = (version: number, p: Project, draft = p) => {
    bases.set(sessionKey(draft), version);
    originals.set(sessionKey(draft), clone(p));
  };
  const call = async (payload: object): Promise<Reply> => {
    const t = ticket();
    if (!t) throw new Error("Choose a saved River seat first.");
    const r = await fetch("/river", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: t.token, ...payload }),
      signal: AbortSignal.timeout(9000),
    });
    if (!r.ok && r.status !== 409)
      throw new Error("River service returned an error.");
    return (await r.json()) as Reply;
  };
  const say = (s: string, error = false) => {
    status.textContent = s;
    status.classList.toggle("fs-error", error);
  };
  const applyValidated = (p: Project) => {
    const valid = readProject(writeProject(p));
    apply(clone(valid));
    dlg.close();
  };
  const keyValue = (p: Project, k: string) =>
    (p as unknown as Record<string, unknown>)[k];
  const merge = (base: Project, mine: Project, theirs: Project) => {
    const merged = {} as Project;
    const unresolved: { key: string; mine: unknown; theirs: unknown }[] = [];
    const keys = new Set([
      ...Object.keys(base),
      ...Object.keys(mine),
      ...Object.keys(theirs),
    ]);
    for (const k of keys) {
      const b = keyValue(base, k),
        m = keyValue(mine, k),
        t = keyValue(theirs, k);
      const ms = JSON.stringify(m),
        ts = JSON.stringify(t),
        bs = JSON.stringify(b);
      let value: unknown;
      if (ms === ts) value = m;
      else if (Object.keys(base).length && ms === bs) value = t;
      else if (Object.keys(base).length && ts === bs) value = m;
      else if (
        ["missions", "errands", "marches"].includes(k) &&
        Array.isArray(m) &&
        Array.isArray(t) &&
        m.every((x, i) => x.id && x.id === t[i]?.id) &&
        m.length === t.length
      ) {
        value = m.map((mv, i) => {
          const tv = t[i],
            bv = Array.isArray(b) ? b.find((x) => x.id === mv.id) : undefined;
          if (
            JSON.stringify(mv) === JSON.stringify(tv) ||
            JSON.stringify(tv) === JSON.stringify(bv)
          )
            return mv;
          if (JSON.stringify(mv) === JSON.stringify(bv)) return tv;
          unresolved.push({ key: k + ":" + i, mine: mv, theirs: tv });
          return mv;
        });
      } else {
        unresolved.push({ key: k, mine: m, theirs: t });
        value = m;
      }
      if (value !== undefined)
        (merged as unknown as Record<string, unknown>)[k] = clone(value);
    }
    return { merged, unresolved };
  };
  const renderConflict = (
    base: Project,
    mine: Project,
    theirs: Project,
    version: number,
  ) => {
    remote = theirs;
    remoteVersion = version;
    const { merged, unresolved } = merge(base, mine, theirs);
    conflict.innerHTML = `<h3>Remote edits need review</h3><p>Local and remote changes were preserved. Choose a version for each overlapping change before applying or republishing.</p><div class="fs-items"></div><div class="fs-actions"><button type="button" data-action="apply-merge">Apply chosen merge</button><button type="button" data-action="republish">Republish chosen merge</button><button type="button" data-action="copy-remote">Download remote copy</button><button type="button" data-action="copy-merge">Download merged copy</button></div>`;
    const items = conflict.querySelector<HTMLElement>(".fs-items")!;
    unresolved.forEach((c, i) => {
      const label = c.key.startsWith("mission:")
        ? `Mission ${c.key.slice(8)}`
        : c.key;
      const row = document.createElement("div");
      row.className = "fs-item";
      row.innerHTML = `<strong>${esc(label)}</strong><p>Choose a contribution to keep.</p><details><summary>Compare values</summary><pre>Local ${esc((JSON.stringify(c.mine) ?? "Removed").slice(0, 1300))}
Remote ${esc((JSON.stringify(c.theirs) ?? "Removed").slice(0, 1300))}</pre></details><p></p><label><input type="radio" name="choice-${i}" value="mine"> Local</label><label><input type="radio" name="choice-${i}" value="theirs"> Remote</label>`;
      items.append(row);
    });
    const resolved = () => {
      const result = clone(merged);
      unresolved.forEach((c, i) => {
        const choice = conflict.querySelector<HTMLInputElement>(
          `input[name="choice-${i}"]:checked`,
        );
        if (!choice) throw Error("Choose local or remote for each conflict.");
        const chosen = choice.value === "theirs" ? c.theirs : c.mine;
        const match = /^(missions|errands|marches):(\d+)$/.exec(c.key);
        if (match) {
          result[match[1] as "missions" | "errands" | "marches"]![
            Number(match[2])
          ] = clone(chosen) as Project["missions"][number];
        } else if (chosen === undefined)
          delete (result as unknown as Record<string, unknown>)[c.key];
        else
          (result as unknown as Record<string, unknown>)[c.key] = clone(chosen);
      });
      return readProject(writeProject(result));
    };
    conflict
      .querySelector("[data-action=apply-merge]")!
      .addEventListener("click", () => {
        try {
          const selected = resolved();
          remember(version, theirs, selected);
          applyValidated(selected);
          say("Chosen merge applied to the editor.");
        } catch (e) {
          say(`Merge needs more work: ${(e as Error).message}`, true);
        }
      });
    conflict
      .querySelector("[data-action=republish]")!
      .addEventListener("click", async () => {
        if (busy) return;
        busy = true;
        select.disabled = true;
        try {
          const p = resolved();
          const out = await call({
            action: "pack",
            base: remoteVersion,
            project: p,
          });
          if (out.ok) {
            remember(out.version, p);
            applyValidated(p);
            say("Merged project published and applied.");
            conflict.replaceChildren();
          } else
            say(
              "The room changed again. Pull the latest version and review the new conflict.",
              true,
            );
        } catch (e) {
          say((e as Error).message, true);
        } finally {
          busy = false;
          select.disabled = false;
        }
      });
    conflict
      .querySelector("[data-action=copy-remote]")!
      .addEventListener("click", () => download(theirs, "remote"));
    conflict
      .querySelector("[data-action=copy-merge]")!
      .addEventListener("click", () => {
        try {
          download(resolved(), "merged");
        } catch (e) {
          say((e as Error).message, true);
        }
      });
  };
  dlg.addEventListener("click", async (e) => {
    const target = (e.target as Element).closest<HTMLButtonElement>(
      "button[data-action]",
    );
    if (!target || busy) return;
    const action = target.dataset.action!;
    if (action === "copy-local") {
      try {
        download(local, "local");
      } catch (err) {
        say((err as Error).message, true);
      }
      return;
    }
    if (!["publish", "pull"].includes(action)) return;
    if (!ticket()) {
      say("No saved River seat is available in this browser.", true);
      return;
    }
    busy = true;
    select.disabled = true;
    target.disabled = true;
    try {
      if (action === "pull") {
        conflict.replaceChildren();
        const out = await call({ action: "pull" });
        if (!out.ok) throw new Error(out.error);
        remote = out.project;
        remoteVersion = out.version;
        bases.set(sessionKey(), bases.get(sessionKey()) ?? 0);
        if (!remote)
          say(
            "This room has no shared project yet. Your local draft is safe; publish it when ready.",
          );
        else {
          readProject(writeProject(remote));
          renderConflict(
            originals.get(sessionKey()) ?? ({} as Project),
            local,
            remote,
            out.version,
          );
          say("Review version " + out.version + " before applying it.");
        }
      } else if (action === "publish") {
        const valid = readProject(writeProject(local));
        const base = bases.get(sessionKey()) ?? 0;
        const out = await call({ action: "pack", base, project: valid });
        if (out.ok) {
          remember(out.version, valid);
          conflict.replaceChildren();
          say("Local project published to this room.");
        } else
          (renderConflict(
            originals.get(sessionKey()) ?? ({} as Project),
            valid,
            readProject(writeProject(out.project)),
            out.version,
          ),
            say(
              "The room has newer edits. Review both contributions below.",
              true,
            ));
      }
    } catch (err) {
      say((err as Error).message || "Could not sync with River.", true);
    } finally {
      busy = false;
      select.disabled = false;
      target.disabled = false;
    }
  });
  dlg.querySelector(".fs-close")!.addEventListener("click", () => dlg.close());
  dlg.addEventListener("cancel", () => dlg.remove());
  dlg.addEventListener("close", () => dlg.remove());
  select.onchange = () => {
    conflict.replaceChildren();
    say("");
  };
  if (!tickets.length)
    say(
      "Open River leagues in the player and create or join a room on this server first.",
    );
  document.body.append(dlg);
  dlg.showModal();
}
