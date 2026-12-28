# Contributing to Chronicle Forge

Start with the [charter](docs/charter.md) and [current roadmap](docs/roadmap.md). Follow the [local build instructions](README.md#run-locally). The build type-checks the workspace before bundling Forge and the player.

## Making a useful proposal

1. Pick a creator or player action. Describe where it occurs in the campaign or in an independent Forge project.
2. Explain what should happen, what could go wrong, and what the player sees on recovery.
3. Update the relevant [subject guide](README.md#documentation). Label ideas as proposals. Keep confirmed decisions in the brief and delivery order in the roadmap.
4. In the change description, state the affected documents, the decision needed, and any consequences for existing content or saves.

For example, a proposal to rotate the camera should explain how a player selects a unit behind the reservoir wall and how many new sprite directions an artist must produce.

## By discipline

- **Writing** — Distinguish facts known to the author from beliefs held by characters. Check proposed revelations against the [world bible](docs/world-bible.md).
- **Art** — Include editable sources, dimensions, attachment points, authorship, and usage terms. Show how the asset reads at gameplay scale.
- **Design** — Include at least one situation where the player takes a different route. Explain what happens if a recruit is unavailable or an optional system is disabled.
- **Engineering** — Identify the project data, simulation rule, editor control, and player feedback involved. For fixes, provide the smallest reproduction and distinguish observed behavior from the intended result.

## Contributions and distribution

Forge and the runtime use the [MIT License](LICENSE). Games and artwork remain reserved. For software changes, include the narrowest replay or test covering the change. Use `pnpm release:web` to verify packaging. Check a fresh export in a desktop browser with the network disabled.

For art and game content, identify the author, source, permission to distribute, modifications and sheet dimensions in [the inventory](docs/provenance.md). Keep third-party notices intact. Flag unclear ownership before sharing a build.
