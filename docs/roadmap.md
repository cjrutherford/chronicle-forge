# Development roadmap

[Documentation index](../README.md)

Chronicle Forge, Chronicle Engine, and The Inheritance of Stars are in Slice 22. The [acceptance record](acceptance.md) distinguishes browser playthroughs, engine checks and native builds. Physical phone testing remains open.

## Next releases

Read the [full release roadmap](release-roadmap.md) for the proposed sequence from Slice 22 through campaign authoring, tactical depth, town building, generations, platform releases and multiplayer. This page records the earlier implementation milestones.

## Current priorities

1. **Playtest the redesigned campaign.** Check whether a first-time player can find the sluice, understand the turn handoff and explain why Iri needs the memorial. Compare the guest and recruit routes on desktop and touch screens.
2. **Riverside district.** Browser acceptance passed through two deliveries and succession. Check the downloaded file directly from disk and confirm plot selection on a physical phone.
3. **Native acceptance.** Check touch targets, audio, save recovery and campaign progression on Android and iOS as hardware becomes available.

## Slice 1 — Open the sluice

**Goal** — A creator builds a short rescue encounter, plays it in Forge, and publishes a web build that another person can finish.

1. Define a small versioned map with two heights, stairs, a gate, an evacuation route, a deployment area, and an exit. Give the rescue party fixed abilities. Keep the project in the [proposed game directory](architecture.md#proposed-package-boundaries).
2. In the headless engine, resolve movement, turn order, an enemy action, and the cost of opening the gate. Flood the lower path. When the final family crosses, change the objective to withdrawal.
3. In Phaser, show the same encounter with placeholder sprites. Check tile selection, depth, and facing on a phone before committing to the renderer or commissioning animation.
4. In Forge, recreate the encounter from a blank project using terrain, placement, dialogue, and trigger controls. Move the gate, save, reopen, and start a clean preview.
5. Export the edited encounter. Play it outside the studio without access to the source project.

**Exit criteria** — A valid rescue ends after the party withdraws. Losing the rescue party offers a clean retry. An unaffordable action leaves state unchanged. Opening the gate alone cannot win the mission. Headless replay, preview, and export agree on flooded tiles, evacuation progress, and outcome.

## Slice 2 — Recruit and rebuild

Add the guild roster, a recruitable apprentice, a choice of workshop or bunkhouse, and the road mission. In Forge, connect a dialogue outcome and a building effect to mission conditions. Schedule training alongside construction.

**Exit criteria** — A recruited apprentice appears in the roster after a reload. An unrecruited apprentice can guide the party as a guest. A bunkhouse opens the alternate landing. The main route remains usable without it. Retrying the battle cannot grant salvage twice or advance the date twice.

## Slice 3 — Bring the foundry home

Author the foundry lift, a machinist job, a secondary technique, and a council decision. Let the player spend time training a scout or travel immediately. Enable the workshop's portable winch and keep the manual winch available.

**Exit criteria** — Finish the foundry with and without a machinist. The council allocates the recovered parts once. Revisiting town after a reload shows the chosen improvement. Separately, publish a small encounter with fixed abilities and jobs disabled to check that unrelated projects still work.

## Slice 4 — First playable campaign release

Package the three missions for desktop, web, and mobile. Record which devices, operating systems, browsers, and input methods were exercised for each build.

- Complete a fresh campaign on each target independently of Forge.
- Recruit, change jobs, and resume after closing the game between missions. Confirm the roster, training, town, and story agree with the save.
- Experience defeat, retry, and finish without duplicated rewards or lost progress.
- Check tile targeting, objective text, confirmations, and menu navigation with pointer and touch controls where applicable.
- Record unresolved issues. Hold a build with a progression blocker, save loss, or crash on the required path.

## Slice 5 — The Lantern Route

Browser acceptance completed. See the [playthrough record](acceptance.md).

After the council vote, explore the valley. Establish the survey outpost and open the ferry branch for one day and one salvage each. Escort the ferryman through the tunnels to connect the two sites to Riverward. A successful delivery takes a day and earns two salvage, or three with the workshop. Later deliveries use different terrain rolls.

Forge's Valley view controls the three site locations and connecting roads. Tunnels controls the seed, variable ground, and contract text. The first version has one route and uses the existing escort objective.

### Regression checklist

- Resume a pre-frontier ending. Verify that the roster, calendar, council decision and salvage survive. Reopen after establishing each site.
- Preview and export a campaign with a moved branch and a reconnected road. Confirm that a disconnected site prevents publication.
- Compare the first contract in Forge and the player. Save mid-battle, reload, retry and retreat. Check that the map stays the same and that none of these actions pays a reward.
- Deliver twice. Confirm that the road turns gold, each shipment pays once, and both the calendar and salvage persist after returning home.
- Repeat with a workshop and with a bunkhouse. Confirm that single encounters still end without a valley prompt.

## Slice 6 — An apprentice takes the lead

Implemented and exercised in Forge and the browser player. The first version covers one voluntary mentorship at the outpost. A trained machinist can offer to teach Iri the remote restart technique. Give Iri a reason to choose ferry work instead. In Forge, define a mentor, a prerequisite, a duration and two possible outcomes. In the game, show the passage of time, then let the player appoint a successor and take a contract with the new leader. Preserve both the previous leader's record and the town's investments across a reload.

## Slice 7 — Build the riverside district

Forge authors place two numbered sites and set production for each. Players choose where to build a workshop and bunkhouse. The first project finishes during the existing home day. Later work advances one site at a time on a campaign win or successful delivery. A new building starts producing on the next outing. Defeat, retry, retreat and training alone leave the expedition queue unchanged. Succession preserves completed and queued sites.

See [district controls](../README.md#build-the-riverside-district) and [verification](acceptance.md#riverside-district).

### Riverward expansion

The district now includes editable paving, walking residents, construction art, council-specific buildings and one upgrade per site. The Master forge and Riverside inn keep producing during renovations. See [upgrade controls](../README.md#upgrade-riverward). [Browser checks](acceptance.md#riverward-expansion) passed for desktop and phone-width layouts, custom paving, upgrade timing and three deliveries.

### Settlement life

Mara and Oren offer conversations, supplies and optional delivery work. Players can visit from the map or use the controls below it. Forge edits resident names and greetings and previews the established town. See [resident controls](../README.md#meet-the-people-of-riverward) and [acceptance status](acceptance.md#settlement-life).

## Slice 8 — Expand tactical maps

Forge supports rectangular encounters from 8×8 through 32×32. The player and editor share camera controls. The [Split Weir example](../README.md#explore-a-larger-battlefield) provides a two-ford battle without changing the original campaign or its save identity. See [map acceptance](acceptance.md#larger-battlefields) for visual checks.

## Slice 9 — Deploy three allies

Forge supports two or three allies per encounter. The third slot belongs to Nell, a gunner who can use Overload. Her placement, AP, health, targeting, healing and turn order use the squad rules.

## Slice 10 — Use terrain in combat

Mud slows movement, stairs reduce ascent cost and brush protects against ranged attacks. The movement preview and path reconstruction use the same terrain costs as the simulation.

## Slice 11 — Change the victory condition

[Beacon Watch and Break the Watch](../README.md#try-a-three-person-battle) demonstrate consecutive control and elimination. Forge can configure both alongside the original escort objectives. The original campaign retains its existing maps and saves.

## Slice 12 — Train and specialize

Ren earns one job point per victory. Scout, Machinist and Ranger each have one mastery. Training costs guild days, switching is free between battles and recruitment adds Iri as a field medic. See [the job table](../README.md#train-the-guild).

## Slice 13 — Rebuild the campaign

| Chapter | Map | Squad | Objective |
| --- | --- | --- | --- |
| The Awakening Reservoir | 18×16 | 3 | Open the sluice and escort the travelers |
| The Drowned Road | 22×18 | 6–7 | Hold the memorial and ferry stone for two consecutive round ends |
| The Foundry Bell | 24×20 | 7–8 | Raise the spans and defeat or intercept both shifts of the watch |

Each chapter has a briefing, field instructions and a victory scene. The gold objective locates the current destination. The old 8×8 campaign has its own entry point and save identity.

## Slice 14 — Larger deployments and field decisions

The reservoir keeps a three-person opening. Orla, Fen and Tess join on the road and Bram joins at the foundry. Recruiting Iri fills the optional slot on both maps. Each mission offers one decision that changes the battle and leaves a memory for the council. Forge exposes the trigger, dialogue, effects and aftermath. The chapter sequence stays fixed.

## Slice 15 — Split objectives and reinforcements

Five enemies start on the Drowned Road. A rival arrives in round three and an archer in round four. The guild must hold the memorial and ferry stone together for two round ends. The Foundry Bell starts with five enemies, adds two in round three and one in round five. Occupying an entry at the transition prevents that arrival. The reservoir remains a teaching encounter.

Forge supports repeated enemy roles, entry rounds from one through nine, and an optional second beacon. Earlier saves retain their current encounter rules until restart or the next deployment.

## Slice 16 — Character exchanges in battle

The reservoir answers the lantern choice with a conversation. The road rewards the first simultaneous hold with a message from Iri’s mother and a tonic. At the foundry, the guild reacts to incoming watchmen or recovers supplies from an intercepted patrol. Forge supports two-line exchanges with four portrait speakers, optional supplies and one occurrence per trigger. These scenes use the current battlefield and follow the speaking unit when present.

## Slice 17 — Companion stories and equipment

Seven companions have a field goal and a conversation at the guild. A victory records progress, and the answer unlocks a transferable keepsake. The player can review goals and change one shared item per member before battle. Forge can opt into the system and edit each companion’s story. The prototype tracks one bond with each companion. Relationships between companions and longer personal quest chains remain future work.

## Slice 18 — Advanced jobs and companion portraits

Orla, Fen, Tess and Bram have individual portraits and speaking parts in the road and foundry missions. Ren can master Scout, Machinist or Ranger to unlock Vanguard, Artificer or Warden respectively. Rally rewards keeping the party close, Arc punishes clustered enemies and Pin can hold a pursuer back for one enemy phase. Each advanced job has its own mastery. Forge campaigns use the same paths through Guild job training.

## Slice 19 — Battlefield characters and weapons

Orla, Fen, Tess and Bram have distinct battlefield sprites. Each trained job changes Ren’s outfit and weapon while his portrait remains consistent. The player and Forge share the same weapon poses, projectile paths and sprite hit masks. Weapons are visual parts of the job and the keepsake slot remains independent.

## Slice 20 — The Tideglass Narrows

An eight-member standalone mission expands the battlefield to 30×24. The player can cross a narrow central bridge early or restore two flanking routes. Forge authors can require a control to be activated before beacon scoring starts. This encounter first shipped as a standalone template.

## Slice 21 — Two bells before dawn

The guild now chooses the order of the Foundry and Tideglass after the Drowned Road. Both missions lead to the council. The first rescue provides equipment or supplies for the second. At Tideglass, a field decision changes how long both lamps must stay lit. Forge exposes the route choice and per-answer hold targets. The [temporary route preview](http://127.0.0.1:4173/player/#preview-fork) starts at the guild choice.

## Slice 22 — Campaign ending and acceptance

The council vote now leads to an epilogue with the guild’s actual mission order and an outcome for Riverward. Players can return to the guild or continue into the Lantern Route. Both orders reached the ending with Iri in browser preview. The remaining release checks are tracked in the [release matrix](release-roadmap.md#release-matrix).

### Open playtest feedback

The maps and squads still feel small. New players need more help with what to do next, and the story needs more space to develop. Keep this feedback open after the first expansion. Record how often the squad splits up, how much time players spend walking without decisions, whether they discover the objective control, and what they remember about Iri and Riverward. Check whether players notice both sites, can reach an entry before its patrol, and have useful work for all eight allies. Time the enemy phase on a phone. The repeatable frontier tunnel still uses the smaller map.

## Later slices

| Creator workflow | Engine capability | Playable result |
| --- | --- | --- |
| Configure seat ownership | Local command routing and reconnectable sessions | Rescue families together, then resume online |
| Define competitive deployments | Visibility and asynchronous turn history | Finish a duel across separate sessions |
| Set world permissions and protections | Persistent hosting and deferred consequences | Relieve an absent ally's blockaded outpost |
| Share a versioned library and edit a scene together | Project synchronization and conflict handling | Publish a community variant of the reservoir |
