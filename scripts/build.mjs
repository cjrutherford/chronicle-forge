import "./notices.mjs";
import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";
const notices = (
  (await readFile("LICENSE", "utf8")) +
  "\n" +
  (await readFile("dist/release/Third-party.txt", "utf8"))
).replaceAll("<", "&lt;");
const people = await readFile("libs/runtime/art/neighbors.webp", "base64");
const faces = await readFile("apps/player/art/neighbors.webp", "base64");
const town = await readFile("libs/runtime/art/riverward.webp", "base64");
const poses = await readFile("libs/runtime/art/poses.webp", "base64");
const guild = await readFile("libs/runtime/art/guild.webp", "base64");
const units = await readFile("libs/runtime/art/units.webp", "base64");
const portraits = await readFile("apps/player/art/party.webp", "base64");
const css = (await readFile("apps/style.css", "utf8"))
  .replace(
    "neighbors.webp",
    "data:image/webp;base64," + faces + "#art-neighbors",
  )
  .replace(
    "company.webp",
    "data:image/webp;base64," +
      (await readFile("apps/player/art/company.webp", "base64")) +
      "#art-company",
  )
  .replace("party.webp", "data:image/webp;base64," + portraits + "#art-party");
const game = await readFile("games/inheritance-of-stars/campaign.json", "utf8");
let embeddedPlayer = "";
for (const app of ["player", "forge"]) {
  if (process.argv[2] === "player" && app === "forge") break;
  const out = await build({
    entryPoints: ["apps/" + app + "/main.ts"],
    bundle: true,
    write: false,
    minify: true,
    format: "iife",
    target: "es2022",
    legalComments: "inline",
    define: {
      NEIGHBOR_SHEET: JSON.stringify(
        "data:image/webp;base64," +
          people +
          (app === "player" ? "#art-people" : ""),
      ),
      SETTLEMENT_SHEET: JSON.stringify(
        "data:image/webp;base64," +
          town +
          (app === "player" ? "#art-riverward" : ""),
      ),
      POSE_SHEET: JSON.stringify(
        "data:image/webp;base64," +
          poses +
          (app === "player" ? "#art-poses" : ""),
      ),
      GUILD_SHEET: JSON.stringify(
        "data:image/webp;base64," +
          guild +
          (app === "player" ? "#art-guild" : ""),
      ),
      UNIT_SHEET: JSON.stringify(
        "data:image/webp;base64," +
          units +
          (app === "player" ? "#art-units" : ""),
      ),
      PLAYER_HTML: JSON.stringify(embeddedPlayer),
      ngDevMode: "false",
    },
  });
  const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
  const marked =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    (app === "player" ? "The Inheritance of Stars" : "Chronicle Forge") +
    "</title><style>" +
    (app === "player" ? css : css.replace(/#art-[a-z]+/g, "")) +
    "</style></head><body><template id='software-notices'><pre>" +
    notices +
    "</pre></template>" +
    (app === "player"
      ? '<main></main><script type="application/json" id="data">' +
        game.replaceAll("<", "\\u003c") +
        "</script>"
      : "<forge-app></forge-app>") +
    "<script>" +
    js +
    "</script></body></html>";
  if (app === "player") embeddedPlayer = marked;
  const html = app === "player" ? marked.replace(/#art-[a-z]+/g, "") : marked;
  await mkdir("dist/" + app, { recursive: true });
  await writeFile("dist/" + app + "/index.html", html);
  if (app === "player") {
    const salt = await readFile("games/salt-road/campaign.json", "utf8");
    await mkdir("dist/salt-road", { recursive: true });
    await writeFile(
      "dist/salt-road/index.html",
      html
        .replace(game.replaceAll("<", "\\u003c"), () =>
          salt.replaceAll("<", "\\u003c"),
        )
        .replace(
          "<title>The Inheritance of Stars</title>",
          "<title>The Salt Road</title>",
        ),
    );
    const project = JSON.parse(game);
    const encounter = {
      version: 1,
      title: project.missions[0].title,
      campaign: false,
      missions: [project.missions[0]],
    };
    await mkdir("dist/encounter", { recursive: true });
    await writeFile(
      "dist/encounter/index.html",
      html.replace(game.replaceAll("<", "\\u003c"), () =>
        JSON.stringify(encounter).replaceAll("<", "\\u003c"),
      ),
    );
  }
}

// The self-hosted referee uses exactly the same combat rules as the client.
if (!process.argv[2])
  await build({
    entryPoints: ["libs/engine/shared.ts"],
    outfile: "dist/river-engine.mjs",
    platform: "node",
    format: "esm",
    bundle: true,
  });
