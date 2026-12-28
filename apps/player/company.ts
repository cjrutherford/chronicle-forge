import {
  dress,
  capstones,
  advanced,
  trained,
  livery,
  colors,
  paths,
  perks,
  supply,
  type Outfit,
} from "../../libs/engine/disciplines";
import type { PracticeState } from "../../libs/engine/apprentice";
import {
  members,
  items,
  available,
  rank,
  bond,
  equip,
  type Friend,
  type Member,
  type GuildBook,
  type Item,
  type Stories,
} from "../../libs/engine/company";

import { arts } from "../../libs/engine/arts";
const heritage: Record<Member, string> = {
  leader: "Human · Ferry guild, south bank",
  guard: "Dwarf · Raised by the salt watch",
  gunner: "Reedkin · Listens for voices in copper wire",
  medic: "Elf · Trained on the night barges",
  orla: "Spirit · Bound to the old towpath",
  fen: "Drakeborn · Reed marsh outrider",
  tess: "Beastfolk · Orchard apothecary",
  bram: "Construct · Foundry salvage crew",
};
type Sheet = {
  stories: Stories;
  practice: PracticeState;
  book: GuildBook;
  roster: Member[];
  current: Member;
  locked: boolean;
  successor: boolean;
  third: boolean;
  goals: Friend[];
  save: (g: GuildBook) => void;
};
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const faces: Record<Member, string> = {
  leader: "scout",
  guard: "guard",
  gunner: "machinist",
  medic: "iri",
  orla: "orla",
  fen: "fen",
  tess: "tess",
  bram: "bram",
};
export function openCompany({
  stories,
  practice,
  book,
  roster,
  current,
  locked,
  successor,
  third,
  goals,
  save,
}: Sheet) {
  const panel = document.createElement("dialog");
  panel.className = "company-book";
  panel.setAttribute("aria-label", "Guild company");
  document.body.append(panel);
  panel.onclose = () => panel.remove();
  function show() {
    const unit = members[current];
    const selected = book.gear[current];
    let story = "";
    if (current !== "leader") {
      const id = current;
      const quest = stories[id],
        stage = rank(book, id);
      const answer = book.answers[id];
      const complete = goals.includes(id);
      story = `<section><small>Bond ${stage}/3 · ${["New arrival", "Comrade", "Trusted", "Confidant"][stage]}</small>
        <h3>${escape(quest.title)}</h3>
        <p>“${escape(answer !== undefined ? quest.replies[answer].response : stage === 2 ? quest.question : quest.request)}”</p>
        ${
          stage < 2
            ? `<strong>${complete ? "Goal met · Win to bring this story home" : unit.task}</strong>`
            : stage === 2
              ? locked
                ? "Talk at the guild after the mission."
                : quest.replies
                    .map(
                      (r, i) =>
                        `<button data-reply="${i}">${escape(r.answer)}</button>`,
                    )
                    .join("")
              : `<small>You chose “${escape(quest.replies[answer!].answer)}”</small>`
        }
        ${stage === 2 && !locked ? "<small>Your answer is permanent. Either reply shares the keepsake.</small>" : ""}
        <p>${stage === 3 ? "Shared" : "Keepsake"} · ${items[id].name} · ${items[id].effect}</p></section>`;
    }
    const kit = book.outfits?.[current] ?? {};
    function option(
      slot: "path" | "armor" | "weapon",
      i: number,
      label: string,
      perk: keyof typeof perks,
      blocked = false,
    ) {
      const owner =
        slot === "path"
          ? undefined
          : (Object.keys(book.outfits ?? {}) as Member[]).find(
              (id) => book.outfits?.[id]?.[slot] === i,
            );
      return (
        '<button data-slot="' +
        slot +
        '" data-choice="' +
        i +
        '" aria-pressed="' +
        (kit[slot] === i) +
        '" ' +
        (locked || blocked ? "disabled" : "") +
        "><strong>" +
        label +
        "</strong> · " +
        perks[perk] +
        (blocked
          ? " · Locked"
          : kit[slot] === i
            ? locked
              ? " · Equipped"
              : " · Remove"
            : owner
              ? (locked ? " · Worn by " : " · Move from ") + members[owner].name
              : "") +
        "</button>"
      );
    }
    const path =
      current === "leader"
        ? ""
        : "<section><h3>Specialization</h3><p>Choose one path before battle. Win a mission with this companion to unlock the first. Complete their personal goal for the second.</p>" +
          paths[current]
            .map(([name, perk], i) =>
              option(
                "path",
                i,
                name,
                perk,
                rank(book, current as Friend) < i + 1,
              ),
            )
            .join("") +
          "</section>";
    const identity =
      current === "leader"
        ? heritage[current]
        : stories[current].origin?.trim() || heritage[current];
    const branch = kit.path;
    let school = "";
    if (current !== "leader" && branch !== undefined) {
      const a = stories[current].lessons?.[branch] ?? advanced[current][branch],
        wins = book.training?.[current]?.[branch] ?? 0;
      const talent =
        stories[current].capstones?.[branch] ?? capstones[current][branch];
      school = `<section><h3>${paths[current][branch][0]} · ${wins}/2 wins</h3><p>1 win · Learn ${a}. 2 wins · Choose a mastery below.</p>
 <button data-art aria-pressed="${!!kit.art}" ${locked || !wins ? "disabled" : ""}>${kit.art ? "Restore native skill" : "Prepare " + a + " instead of native skill"} · ${arts[a][2]}</button>
 <button data-mastery="art" aria-pressed="${wins >= 2 && !kit.veteran}" ${locked || wins < 2 ? "disabled" : ""}>Arcanist · +1 damage when ${a} is prepared</button>
 <button data-mastery="veteran" aria-pressed="${!!kit.veteran}" ${locked || wins < 2 ? "disabled" : ""}>Veteran · ${perks[talent]} with either skill</button></section>`;
    }
    const dye = colors
      .map(
        (name, i) =>
          `<button data-dye="${i}" aria-pressed="${kit.dye === i}" ${locked ? "disabled" : ""}><i style="color:#${livery[i].toString(16)}">◆</i> ${name}</button>`,
      )
      .join("");
    const fittings = (["weapon", "armor"] as const)
      .map(
        (slot) =>
          "<h3>" +
          (slot === "weapon" ? "Weapon" : "Armor") +
          "</h3>" +
          supply[slot]
            .map(([name, perk], i) => option(slot, i, name, perk))
            .join(""),
      )
      .join("");
    panel.innerHTML = `<header><strong>Guild company</strong><button data-close>Close</button></header>
      <nav>${roster.map((id) => `<button data-member="${id}" aria-pressed="${current === id}">${third && id === "leader" ? "Kestrel" : members[id].name}${id !== "leader" && rank(book, id) === 2 ? " ✦" : ""}</button>`).join("")}</nav>
      <article><div class="member-info"><span class="portrait ${faces[current]}" aria-hidden="true"></span>
      <div><h2>${third && current === "leader" ? "Kestrel" : unit.name}</h2>${successor && current === "medic" ? "Guild leader · Uses her trained technique." : unit.talent}</div></div>
      <p>${escape(identity)}</p><details><summary>Company colors · ${kit.dye === undefined ? "Original" : colors[kit.dye]}</summary>${dye}</details>
      ${path}${school}
      ${story}
      <p>One copy of each weapon and armor piece. Matching bonuses from a path and equipment apply once.</p>
      ${fittings}
      <h3>Field practice</h3>
      <p>Win twice with the lens or wrap to keep its benefit after passing it on. Bonuses do not stack.</p>
      <p>${(["lens", "wrap"] as const).map((key) => items[key].name + " · " + ((practice[current]?.[key] ?? 0) >= 2 ? "Learned" : Number(practice[current]?.[key] ?? 0) + "/2")).join("<br>")}</p>
      <h3>Accessory · ${selected ? items[selected].name : "Empty"}</h3>
      <p>${locked ? "Equipment is fixed until the battle ends." : "One accessory per member. Choosing an item moves it from its current wearer."}</p>
      ${(Object.keys(items) as Item[])
        .filter((key) => available(book, key))
        .map((key) => {
          const owner = (Object.keys(book.gear) as Member[]).find(
            (id) => book.gear[id] === key,
          );
          return `<button data-gear="${key}" ${locked ? "disabled" : ""} aria-pressed="${selected === key}"><strong>${items[key].name}</strong> · ${items[key].effect}<br><small>${owner === current ? (locked ? "Equipped" : "Equipped · Remove") : owner ? "Worn by " + members[owner].name : "Available"}</small></button>`;
        })
        .join("")}</article>`;
  }
  panel.onclick = (e) => {
    const el = (e.target as Element).closest("button");
    if (!el) return;
    const { member, gear, reply, close } = el.dataset;
    if (close !== undefined) {
      panel.close();
      return;
    }
    if (member) current = member as Member;
    else if (!locked) {
      if (el.dataset.mastery && current !== "leader") {
        const kit = { ...book.outfits?.[current] },
          branch = kit.path;
        if (branch !== undefined && book.training?.[current]?.[branch] === 2) {
          if (el.dataset.mastery === "veteran")
            kit.veteran =
              stories[current].capstones?.[branch] ??
              capstones[current][branch];
          else delete kit.veteran;
          book = { ...book, outfits: { ...book.outfits, [current]: kit } };
        }
      }
      if (el.hasAttribute("data-art") || el.dataset.dye !== undefined) {
        const kit = { ...book.outfits?.[current] };
        if (
          el.hasAttribute("data-art") &&
          trained(book.training, current, kit)
        ) {
          if (kit.art) delete kit.art;
          else kit.art = true;
        }
        if (el.dataset.dye !== undefined) {
          const dye = Number(el.dataset.dye);
          if (kit.dye === dye) delete kit.dye;
          else kit.dye = dye;
        }
        book = { ...book, outfits: { ...book.outfits, [current]: kit } };
      }
      if (el.dataset.slot && !el.disabled)
        book = {
          ...book,
          outfits: dress(
            book.outfits ?? {},
            current,
            el.dataset.slot as "path" | "armor" | "weapon",
            Number(el.dataset.choice) as 0 | 1,
          ),
        };
      if (gear)
        book = equip(
          book,
          current,
          gear === book.gear[current] ? undefined : (gear as Item),
        );
      if (reply !== undefined && current !== "leader")
        book = bond(book, current, +reply);
      save(book);
    }
    const navScroll = panel.querySelector("nav")!.scrollTop;
    const scroll = panel.querySelector("article")!.scrollTop;
    show();
    panel.querySelector("nav")!.scrollTop = navScroll;
    if (!member) panel.querySelector("article")!.scrollTop = scroll;
    panel
      .querySelector<HTMLElement>(
        member
          ? "[aria-pressed=true]"
          : el.dataset.slot
            ? '[data-slot="' +
              el.dataset.slot +
              '"][data-choice="' +
              el.dataset.choice +
              '"]'
            : gear
              ? '[data-gear="' + gear + '"]'
              : "[data-close]",
      )
      ?.focus({ preventScroll: true });
  };
  show();
  panel.showModal();
}
