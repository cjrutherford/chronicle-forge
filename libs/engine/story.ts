import { schoolIssue, type School } from "./school";
import type { Job } from "./jobs";
import { profileIssue, type Profile } from "./cast";
export type Story = {
  names: string[];
  school?: School;
  profiles?: Profile[];
  nodes: Record<
    string,
    {
      ending?: string;
      scene?: string;
      reward: number;
      links: {
        target: string;
        label: string;
        requires?: string;
        flag?: string;
        optional?: boolean;
      }[];
    }
  >;
};

const safeKey = (key: string) => /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(key);

export function storyGraphIssue(
  missions: { id?: string; partySize?: number }[],
  story: Story,
  starting: Job = "scout",
): string {
  if (!story || typeof story !== "object" || Array.isArray(story))
    return "Story must be an object";
  if (
    !Array.isArray(story.names) ||
    story.names.length < 2 ||
    story.names.length > 8 ||
    story.names.some((n) => typeof n !== "string" || !n.trim())
  )
    return "Party names must contain 2–8 nonempty names";
  const invalidProfile = profileIssue(story.names, story.profiles);
  if (invalidProfile) return invalidProfile;
  const invalidSchool = schoolIssue(story.school, starting);
  if (invalidSchool) return invalidSchool;
  if (
    !story.nodes ||
    typeof story.nodes !== "object" ||
    Array.isArray(story.nodes)
  )
    return "Story nodes must be an object";
  if (!Array.isArray(missions)) return "Missions must be an array";
  if (missions.some((m) => (m?.partySize ?? 2) > story.names.length))
    return "Name every deployed character";
  if (
    story.profiles?.some(
      (p, i) => p.reserve && missions.some((m) => i < (m?.partySize ?? 2)),
    )
  )
    return "Reserve recruits must be outside every starting deployment.";
  const ids = missions.map((m) => m?.id);
  if (
    ids.some((id) => typeof id !== "string" || !safeKey(id)) ||
    new Set(ids).size !== ids.length
  )
    return "Mission IDs must be unique safe keys";
  const keys = Object.keys(story.nodes);
  if (!keys.length || keys.some((k) => !safeKey(k)))
    return "Story contains unsafe keys";
  if (keys.length !== ids.length) return "Every story node needs one mission";
  const first = ids[0];
  if (!first || !Object.hasOwn(story.nodes, first))
    return "First mission must have a story node";
  for (const id of ids)
    if (!id || !Object.hasOwn(story.nodes, id))
      return `Missing story node: ${id}`;
  for (const key of keys) {
    const node = story.nodes[key];
    if (
      !node ||
      typeof node !== "object" ||
      Array.isArray(node) ||
      !Number.isInteger(node.reward) ||
      node.reward < 0 ||
      node.reward > 9 ||
      !Array.isArray(node.links)
    )
      return `Malformed story node: ${key}`;
    if (
      node.ending !== undefined &&
      (typeof node.ending !== "string" || !node.ending.trim())
    )
      return `Invalid ending: ${key}`;
    if (
      node.scene !== undefined &&
      (typeof node.scene !== "string" || !node.scene.trim())
    )
      return `Invalid scene: ${key}`;
    if (!node.ending && node.links.length === 0)
      return `Missing ending: ${key}`;
    if (
      node.links.length &&
      !node.links.some((link) => !link?.requires && !link?.optional)
    )
      return "Keep one unconditional route open in " + key;
    for (const link of node.links)
      if (
        !link ||
        typeof link !== "object" ||
        typeof link.target !== "string" ||
        !safeKey(link.target) ||
        !Object.hasOwn(story.nodes, link.target) ||
        typeof link.label !== "string" ||
        !link.label.trim() ||
        (link.requires !== undefined &&
          (typeof link.requires !== "string" || !link.requires)) ||
        (link.flag !== undefined &&
          (typeof link.flag !== "string" || !link.flag)) ||
        (link.optional !== undefined && typeof link.optional !== "boolean")
      )
        return `Invalid link in ${key}`;
  }
  const seen = new Set<string>(),
    active = new Set<string>();

  const visit = (id: string): string | undefined => {
    if (active.has(id)) return `Story contains a cycle at ${id}`;
    if (seen.has(id)) return;
    seen.add(id);
    active.add(id);
    for (const link of story.nodes[id].links) {
      const issue = visit(link.target);
      if (issue) return issue;
    }
    active.delete(id);
  };
  const issue = visit(first);
  if (issue) return issue;
  if (keys.some((key) => !seen.has(key)))
    return "Story contains unreachable nodes";
  const result = walkRoutes(story, first);
  if (result.limit)
    return "Too many distinct routes. Reduce the number of independent flags.";
  for (const id of keys)
    for (const link of story.nodes[id].links)
      if (link.requires && !result.available.has(link))
        return "No route to " + id + " grants " + link.requires;
  return "";
}

type Route = { flags: string[]; journey: string[]; salvage: number };
function walkRoutes(story: Story, first: string, target?: string) {
  const queue: Array<Route & { id: string }> = [
    { id: first, flags: [], journey: [], salvage: 0 },
  ];
  const available = new Set<Story["nodes"][string]["links"][number]>();
  const seen = new Set<string>();
  for (let i = 0; i < queue.length; i++) {
    const { id, flags, journey, salvage } = queue[i];
    if (id === target) return { available, route: { flags, journey, salvage } };
    for (const link of choices(story, id, flags)) {
      available.add(link);
      const next =
        link.flag && !flags.includes(link.flag)
          ? [...flags, link.flag].sort()
          : flags;
      const key = JSON.stringify([link.target, next]);
      if (seen.has(key)) continue;
      if (seen.size >= 10000) return { available, limit: true };
      seen.add(key);
      queue.push({
        id: link.target,
        flags: next,
        journey: [...journey, id],
        salvage: salvage + story.nodes[id].reward,
      });
    }
  }
  return { available };
}

export function previewRoute(
  story: Story,
  first: string,
  target: string,
): Route | undefined {
  return walkRoutes(story, first, target).route;
}

export function choices(story: Story, id: string, flags: string[]) {
  return (
    story.nodes[id]?.links.filter(
      (link) => !link.requires || flags.includes(link.requires),
    ) ?? []
  );
}
