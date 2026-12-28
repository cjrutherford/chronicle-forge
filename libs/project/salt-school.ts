import type { Project } from "./index";

// The lesson has a separate save identity. Keep the original fixed cast intact.
export function saltSchool(source: Project): Project {
  const p = structuredClone(source);
  p.id = "salt-road-apprentices";
  p.title = "The Salt Road · Apprentices";
  const story = p.story!;
  story.school = {
    jobs: ["scout", "machinist", "ranger", "vanguard", "artificer", "warden"],
    jp: 2,
    respec: 1,
  };
  const cast = story.profiles!;
  cast[0].equipment = "wrap";
  cast[6].reserve = true;
  cast[6].ability = "lens";
  cast[7].reserve = true;
  cast[7].ability = "wrap";
  story.nodes["white-mile"].scene =
    "Two names in the ledger match the travelers waiting by the toll fire. Gale lays a survey lens on the table. Rusk offers a roll of linen. “Give us a place on the road,” they ask. “We can teach you what we know.”";
  return p;
}
