import type { Project } from "../project";
import type { Kit } from "./index";

// index counts completed chapters. Mission slots stay stable in Forge even
// when the company plays the third and fourth chapters in reverse order.
export function chapter(project: Project, index: number, tideFirst: boolean) {
  const fork =
    project.campaign && project.riverFork && project.missions.length >= 4;
  const slot =
    fork && tideFirst && index >= 2 && index <= 3 ? 5 - index : index;
  return {
    mission: project.missions[slot],
    slot,
    choice: !!fork && index === 2,
    aid: fork && index === 3 ? (tideFirst ? "tonics" : "starter") : undefined,
  };
}
export function nextChapter(project: Project, index: number) {
  if (!project.campaign) return { phase: "finished", index };
  if (index + 1 >= project.missions.length) return { phase: "vote", index };
  index++;
  return {
    index,
    phase:
      index === 1
        ? "home"
        : chapter(project, index, false).choice
          ? "fork"
          : "train",
  };
}
export function riverKit(kit: Kit, aid?: string): Kit {
  return aid === "starter" ? { ...kit, technique: "restart" } : kit;
}
