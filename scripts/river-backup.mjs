import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
export async function backup(dir, dest) {
  const rooms = [];
  for (const name of await readdir(dir))
    if (/^[\w-]+\.json$/.test(name))
      rooms.push(JSON.parse(await readFile(join(dir, name), "utf8")));
  await writeFile(dest, JSON.stringify({ format: "river-backup-1", rooms }), {
    flag: "wx",
    mode: 0o600,
  });
}
export async function restore(src, dest) {
  const data = JSON.parse(await readFile(src, "utf8"));
  if (
    data.format !== "river-backup-1" ||
    !Array.isArray(data.rooms) ||
    data.rooms.some(
      (r) =>
        typeof r?.id !== "string" ||
        !/^[\w-]{12}$/.test(r.id) ||
        r.state?.roomId !== r.id ||
        r.state?.version !== "river-1" ||
        !Array.isArray(r.tokens),
    ) ||
    new Set(data.rooms.map((r) => r.id)).size !== data.rooms.length
  )
    throw Error("Invalid backup");
  await mkdir(dest, { mode: 0o700 });
  for (const r of data.rooms)
    await writeFile(join(dest, r.id + ".json"), JSON.stringify(r), {
      flag: "wx",
      mode: 0o600,
    });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [, , cmd, source, dest] = process.argv;
  if (!source || !dest || !["backup", "restore"].includes(cmd))
    throw Error("Use backup DATA_DIR NEW_FILE or restore FILE NEW_DATA_DIR");
  await (cmd === "backup" ? backup : restore)(source, dest);
}
