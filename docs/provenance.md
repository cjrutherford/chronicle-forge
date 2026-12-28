# Asset and code provenance

This inventory records what can be established from the repository today. It does not set a license for Chronicle or make claims about rights that are not documented here.

## Shipped artwork

The tracked raster artwork consists of:

| File | Known provenance |
| --- | --- |
| `apps/pages/riverward.webp` | Riverward cover illustration generated with OpenAI ImageGen for the Chronicle Forge landing page in December 2026. Artwork excluded from the software license. |
| `apps/player/art/company.webp` | In game art. Author, source, and license are not recorded in the repository. |
| `apps/player/art/neighbors.webp`, `libs/runtime/art/neighbors.webp` | The art direction guide describes these as crops from an original AI-generated character sheet (smith and ferry keeper). Prompt, model, generation date, and applicable terms are not recorded. |
| `apps/player/art/party.webp` | In game party art; precise authoring/source history is not recorded. |
| `libs/runtime/art/guild.webp` | In game guild art; precise authoring/source history is not recorded. |
| `libs/runtime/art/poses.webp` | Art direction guide describes original AI-generated variations on existing party artwork. The source sheet provenance and generation details are unknown. |
| `libs/runtime/art/riverward.webp` | Art direction guide describes this as an original AI-generated Riverward atlas. Prompt, model, generation date, and applicable terms are not recorded. |
| `src-tauri/icons/icon.png`, `ios/App/App/Assets.xcassets/**`, `android/app/src/main/res/**` | Platform icons and splash assets are shipped. Their author and source relationship to the in-game art are not documented. |

The original source artwork, editable layers, and full generation records are not present in this checkout. No third party attribution is inferred from the visual style.

## Original game sources

The game engine and campaign/editor implementation under `apps/`, `libs/`, `games/`, and `scripts/` are repository-authored code and content as far as the available history and files show. Individual authorship and ownership records are not included. Campaign data includes the original game projects Inheritance of Stars and The Salt Road. This statement is provenance context only, not a declaration of a repository-wide license.

Browser bundled dependency notices are generated into `dist/release/Third-party.txt` by `scripts/notices.mjs`. The script copies license texts available from installed packages and identifies dependencies whose license text could not be found.

## Distribution scope

The repository LICENSE covers Forge and runtime software under MIT. The games and artwork remain reserved. Source and permission records for older artwork remain incomplete. The regional scenery is drawn by code in libs/runtime/landscape.ts and board.ts. Action and regional sound effects use Web Audio synthesis in apps/player/sound.ts. No additional recordings or music were imported for Phase 7. Forge embeds creator-supplied art locally. Its credit field records the supplied attribution without verifying rights.
