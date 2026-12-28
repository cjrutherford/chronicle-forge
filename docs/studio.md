# Chronicle Forge studio specification

[Documentation index](../README.md)

## Studio and standalone publishing

The studio is an open-source creation platform for the community. Creators can use a native desktop application, work in a browser, or self-host the studio. Local projects work offline without an account. Optional cloud synchronization, Git integration, simultaneous editing, and a shared library of assets, templates, scripts, and plugins support collaboration and reuse.

### Proposed collaboration workflow

Use one documented project format across desktop and browser. Give each map, character, and quest a stable identifier and its own readable file so Git can show focused changes. Let creators export a complete project archive including the versions of shared assets it uses.

For example, a designer can edit the reservoir map offline while a writer changes the apprentice's dialogue. Sync can bring those separate edits together. If both change the same line offline, preserve both versions for review. During a live session, show who is editing each scene and let the team save a checkpoint to Git.

Start with a local project that another creator can open, edit, and publish from a fresh installation. Add shared library packages and Git history next, then self-hosted collaboration and optional cloud sync. Document how to build the studio from source and contribute a small example project.

Forge and the runtime use the [MIT License](../LICENSE). Original games and artwork remain reserved. See [export instructions](quickstart.md#prepare-a-standalone-game).

### Creation tools

Creators can begin with a blank project or use templates and presets. The studio supports eight complementary workflows.

| Workflow | Example |
| --- | --- |
| Templates and presets | Start with a job system or a cast with fixed abilities |
| No-code visual editing | Paint terrain and place units on the map |
| Visual scripting | Flood the lower path when the gate opens and change the objective when the last family crosses |
| Traditional scripting | Write a custom rule for water flow |
| Spreadsheet editing | Balance movement costs across terrain types |
| Plugins | Add a flood preview tool to the map editor |
| Asset management | Import, preview, and reuse sprites, models, and sounds |
| Procedural generation | Create frontier encounters from regional rules |

Creators can distribute standalone games for desktop, web, and mobile. Players can launch and play without installing the studio or obtaining the editable project.

### Proposed publishing workflow

Use the same game runtime for studio playtests and published games. Visual tools and spreadsheets edit the same project data. Before export, check for missing assets, broken references, and scripts or plugins that cannot run on the selected target. Identify the affected map, event, or other project entry so the creator can fix it.

Package the runtime, game data, assets, and required gameplay extensions. Leave editor tools out of the release. Produce a launchable desktop build, a web build ready to host, or a mobile build for the selected platform's packaging and signing process.

For the first milestone, create the reservoir encounter visually and export it early. On a device or browser without the studio or source project, start the encounter, open the gate, escort the last family across, and confirm the objective changes as it did in the editor. Repeat this check with the fixed-ability encounter to catch dependencies on the first game's job system.

## First authoring session

A creator starts an empty project and adds a battle map. The map view shows the grid, a palette of terrain and objects, and the properties of the current selection. The creator paints two heights, places a sluice and marks deployment and exit tiles. They give a unit a move and an interaction, then add a line of dialogue.

In the event editor, connect the gate opening to a change in flooded tiles. Connect the final evacuation to the withdrawal objective. Preview from deployment, stop, and adjust the gate without retaining the preview's battle state. Save, reopen, and export the same mission.

| Authoring problem | Expected response |
| --- | --- |
| A gate referenced by a trigger is removed | Identify the affected trigger and offer to select a replacement |
| A deployment tile becomes impassable | Highlight the tile before launch |
| Export references a missing sprite | Name the missing asset and each affected unit |
| Jobs are disabled | Offer direct ability assignment and hide job prerequisites |

Allow incomplete drafts to be saved. Block publication on unresolved errors. Preserve the last successful export when a build fails.

## Longer-term workspaces

Group world maps, regional routes, and settlement layouts around location editing. Link character appearance, sprite animations, jobs, progression, and items through a shared asset browser. Give writers a lore index alongside dialogue, quest conditions, and consequences. Add calendar, relationships, economy, combat rules, audio, simulation inspection, and packaging tools as the campaign introduces each need.

### Studio implications

Let creators opt into settlement play. They need to be able to paint buildable areas, define building costs and placement effects, assign resident roles, and connect story choices to town changes. Mission authors should be able to check whether a service is available regardless of where the player placed the building.

The studio should preview the same battlefield players see. Let creators edit height, terrain, deployment zones, weather, and objective triggers, then play from a chosen starting state.
