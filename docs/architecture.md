# Chronicle Engine architecture

[Documentation index](../README.md)

## Technical direction

Build a custom deterministic TypeScript simulation in an Nx and pnpm monorepo. Use Phaser as the preferred game framework and Angular for the studio. The simulation owns grid movement, initiative, combat, calendar events, and saved state. Given the same initial state, random seed, and commands, it should produce the same results in a published game, studio preview, or headless run.

For example, the player selects a sluice gate in Phaser. The simulation checks reach and action points, changes the affected tiles, and updates evacuation progress. Phaser animates the flood from those results. Skipping the animation changes nothing about the battle.

### Proposed rendering decision

Prototype the reservoir with [Phaser World3D](https://phaser.io/oss/docs/phaser/concepts/gameobjects/world3d) first. Its orthographic camera, billboards, and picking fit the initial scene. It needs WebGL. Check sprite clarity, selection on overlapping terraces, scenery occlusion, and performance on a phone before committing. Keep Three.js as an alternate renderer if the prototype exposes a specific limitation. Avoid maintaining two renderers for the same battlefield.

### Supporting stack

- Use Tauri for desktop packaging and Capacitor for mobile. Keep gameplay rules in TypeScript so the web build can use them directly.
- Store project definitions as versioned JSON. Use the filesystem and SQLite for local desktop storage. Choose browser persistence separately.
- Use NestJS and PostgreSQL for optional services, with WebSockets and CRDTs for live collaboration. Offline play and local editing must work without those services.

### Engine extensibility

Support all ten capabilities. Use data definitions for content, an entity-component-system architecture for reusable behaviors, and events for interactions between systems. Creators can write visual scripts, JavaScript or TypeScript, and Lua. Engine plugins can introduce new mechanics, renderer plugins can change presentation, and runtime mods let players install community content. Headless simulation supports balancing, replay, and hosted games.

Proposed order of work: expose a small set of commands and events to visual scripts and TypeScript first. Reuse that interface for Lua. Keep gameplay changes inside the simulation so changing a renderer cannot change a battle outcome.

## Proposed package boundaries

| Location | Owns | Dependency rule |
| --- | --- | --- |
| `libs/project` | Versioned content definitions, validation, migrations | Usable without browser APIs |
| `libs/engine` | Commands, state transitions, seeded randomness, events | Reads validated definitions, never imports Phaser or Angular |
| `libs/runtime` | Phaser scenes, input mapping, audio and animation | Issues commands and displays results |
| `apps/forge` | Angular editors, preview controls and export | Embeds the same runtime as the player |
| `apps/player` | Launch, save selection and platform adapters | Loads a packaged project independently of Forge |
| `games/inheritance-of-stars` | Maps, story, rules and art | References public creator features only |

These paths are proposed. Add a headless host when the [multiplayer plan](multiplayer.md) needs it.

## Reservoir command example

1. The player selects a tile. The runtime resolves a gate identifier and asks the engine for legal actions and costs.
2. The engine receives an interaction with the acting unit, gate, and expected turn. It rejects a stale turn, an occupied control, or insufficient points without spending resources.
3. On success it spends points once, opens the gate, recalculates traversable tiles and emits ordered changes. The objective advances to withdrawal only when the last family crosses.
4. A headless replay and a graphical session must agree on the resulting state even if the player skips every animation.

## Persistence proposal

Separate editable content, published content, and campaign saves. Record schema version, content revision, enabled gameplay extensions, simulation state, and random generator state in a save. Give each mission attempt a checkpoint and each reward a stable identifier. Write a replacement save before retiring the previous good copy. On an unsupported version, preserve the original and report which version is needed.

Use explicit simulation ticks and stable ordering for tied actions. Scripts request changes through the same command checks as player input. Decide script isolation, resource limits, and supported platform APIs before accepting third-party code.
