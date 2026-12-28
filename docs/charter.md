# Project charter

[Documentation index](../README.md)

## Purpose

Give a solo creator the tools to build an original tactical RPG, from a blank map to a standalone campaign. Use those tools to make a game worth playing in its own right. A player should be able to tell the story of a recruit whose training changed a battle and whose work changed the town.

## Commitments

- **Creators** can work offline, choose fixed characters or jobs, and playtest the same rules their players will receive.
- **Players** can finish a connected campaign, recover from defeat and resume a save on each supported platform without installing Forge.
- **Contributors** can change a simulation rule independently of rendering and understand which authored content it affects.
- **The solo maintainer** can finish one playable improvement at a time. A feature earns priority when a specific scene or creator task needs it.

## How we choose work

Develop in vertical slices. Each slice begins with a creator action, follows it through the engine, and ends with a visible consequence in the game. A gate that changes the flood path is a useful first example. It exercises terrain editing, rules, visuals and persistence with a single object.

Keep world-specific rules and names in the game project. If the campaign needs a special interaction, first ask whether another creator could express it through existing conditions and effects. Add a general engine capability when that proves insufficient.

## Scope and decisions

The first release is a short campaign with recruitment, training, tactical choices, and a lasting change at home. The first campaign has four missions. The [release roadmap](release-roadmap.md) defines the checks for a stable release. Full generational play, persistent servers, and live editing remain longer-term goals.

The [brief](project-brief.md) records agreed direction. The subject guides own detailed designs. Examples, numeric values, package paths, and milestone boundaries are proposals until adopted. Record changes where they belong and link related decisions. Preserve an unresolved question when the team lacks evidence to settle it.
