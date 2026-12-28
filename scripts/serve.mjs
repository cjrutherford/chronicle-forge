import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { riverService } from "./river-server.mjs";
const river = riverService(process.env.RIVER_DATA ?? ".river");
const port = Number(process.env.PORT ?? 4173);
createServer(async (req, res) => {
  if (req.url === "/river") {
    if (
      req.headers["sec-fetch-site"] === "cross-site" ||
      !req.headers["content-type"]?.startsWith("application/json")
    ) {
      res.writeHead(403);
      res.end();
      return;
    }
    return river(req, res);
  }
  const app = req.url?.startsWith("/salt-road/")
    ? "salt-road"
    : req.url?.startsWith("/player")
      ? "player"
      : "forge";
  try {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(await readFile("dist/" + app + "/index.html"));
  } catch {
    res.writeHead(503);
    res.end("Run pnpm build first.");
  }
}).listen(port, process.env.HOST ?? "127.0.0.1", () =>
  console.log(
    `Forge http://127.0.0.1:${port}/   Game http://127.0.0.1:${port}/player/`,
  ),
);
