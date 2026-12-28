# Chronicle release roadmap

[Play the game](http://127.0.0.1:4173/player/) · [Open Forge](http://127.0.0.1:4173/) · [Implementation history](roadmap.md) · [Acceptance record](acceptance.md)

## Expansion sequence after the desktop candidate

The first desktop implementation covers 8A through 10. The acceptance record separates browser evidence from engine tests and remaining release work. Mobile, native-device and independent release trials remain separate.

| Phase | Scope |
| --- | --- |
| 8A | Companion career branches, contracts, peoples, personal stories, outfit colors and gear |
| 8B | Larger tactical arenas, reactions, advanced abilities, terrain, coordinated opponents and bosses |
| 8C | New chapters and regional factions, side stories, campaign choices and exploration |
| 8D | Construction, work, resident decisions, guild branches, trade and relationships |
| 8E | Character and equipment art, environment details, action effects and cinematic scenes |
| 8F | Forge authoring, validation and export for the expanded systems |
| 9 · 51–54 | Shared-device and network co-op, duels, asynchronous turns and reconnect |
| 10 · 55+ | Persistent regions, diplomacy, offline protection and community administration |

## The experience we are building

A new player should be able to rescue a stranger, recruit her, teach the guild a new job, bring everyone back to a changed town and eventually put a successor in charge. A creator should be able to make a different game with the same tools, including a game with fixed characters and no guild, and publish it as a standalone download.

The sequence below is proposed for one developer. Slice numbers describe delivery order. They are not calendar estimates. Finish one playable improvement at a time. Keep a known working campaign available while the next feature is under development.

## What exists today

The web build contains six main battles, nine optional requests, a three-battle post-council route with two different openings, a choice of mission order, recruitment, six jobs for Ren, personal goals, equipment, settlement projects and two council outcomes. The sixth battle leads to the council and an epilogue. The Lantern Route is optional postgame with deliveries, an outpost, a branch and a first succession path. Forge edits encounters, terrain, dialogue, patrols, objectives and selected campaign systems and exports standalone HTML.

The flagship uses its own guild progression. A second game, [The Salt Road](http://127.0.0.1:4173/salt-road/), uses Forge’s editable branching campaign format and fixed deployment roles. The two games share the combat engine and save system.

## Phase 1 status

Desktop browser validation is active. Mobile and native device acceptance is paused. The device targets below remain in the longer-term plan.

| Slice | Evidence available | Remaining acceptance |
| --- | --- | --- |
| 22 | Two earlier browser completions with Iri. Four automated routes reach the council and enter the region. | Open the current full export from disk and play through both outcomes. |
| 23 | Deployment backup, three slots, invalid data, quota errors, legacy migration and transfer to an empty storage profile are covered. | Move a real save file between devices. |
| 24 | Movement lesson, objective focus, optional hints and journal are implemented. | Observe a new player on keyboard and touch through the first rescue and training. |
| 25 | Terrain landmarks, combat forecasts, motion settings and Forge viewport presets are implemented. | Check the current build in portrait, short landscape and desktop with sound and animation enabled. |
| 26 | A deterministic input replay, defeat and retry, two sample projects and the offline ZIP are available. | Finish the device matrix and verify the extracted build before calling it a release. |

## Phase 1 targets

| Slice | Player and creator outcome | Acceptance check |
| --- | --- | --- |
| 22 · Finish the first campaign | Four battles lead to a visible ending. Keep the guild available after the credits. Give creators an end-to-end playtest path. | Finish both orders, compare both endings, take each recruitment path and check a Forge export from disk. Record any remaining gaps. |
| 23 · Safe saves | Add named slots, autosave before deployment, export and import, recovery from interrupted writes and a clear continue screen. Use stable project and mission IDs with versioned migrations. | Reload during a field decision, after a loss and at the council. Import on another device. Edit a briefing in Forge without losing a compatible save. Preserve the original on failed migration. |
| 24 · First hour | Teach movement, AP, the first rescue and turn handoff on the board. Add objective tracking, mission history, readable forecasts and optional hints. | A first-time tester completes the rescue without outside instructions, explains what changed at the gate and finds training. Repeat on keyboard and touch. |
| 25 · Battle readability | Improve terrain landmarks, attack silhouettes, reaction timing, camera framing, contrast, sound controls and reduced motion. Add a Forge preview at common device sizes. | Identify units and reachable tiles on a crowded slope. Confirm damage, sound and animation agree. Check portrait, short landscape and desktop without hidden controls. |
| 26 · Web candidate | Balance both recruitment paths, audit defeat and retry, create a deterministic campaign replay and package an offline game and sample project. | Run the route matrix below on a clean build. Block release on lost progress, broken objectives, duplicate rewards or a required action that cannot be reached. |

### Release matrix

Use the two mission orders crossed with recruit and guide for four full runs. Alternate the two pump outcomes and the two signal choices across those runs. Include one deliberate loss, one reload at each phase boundary, one full-animation run and one reduced-motion run. Compare the resulting party, decisions, bonuses and council record. Replay the exported HTML offline. Check a fresh profile and a migrated save. Keep a separate device record for desktop browsers, mobile browsers and each native package.

## Phase 2 · Campaign authoring · desktop browser accepted

Slices 27–30 passed the authoring exercise in [the acceptance record](acceptance.md). Creators can start from a blank project, edit a fixed cast, link scenes, attach rewards and conditions, insert optional battles, preview any reachable mission and export a standalone campaign. The graph is acyclic. Preview picks one shortest route and skips camp assignments. The flagship still has its own guild progression.

## Phase 3 · Tactical depth · desktop browser accepted

Both [Scout](http://127.0.0.1:4173/player/#preview-siege) and [Ranger](http://127.0.0.1:4173/player/#preview-siege-ranger) cleared The Last Signal. Forecast previews the enemy phase, incoming reserves and objective progress. Forge controls reaction rules, cover, assists, attack shape, cost, status, priority and reinforcements. See the [desktop evidence](acceptance.md) for slices 31–34.

## Phase 4 · People and jobs · desktop browser accepted

[Apprentices](http://127.0.0.1:4173/salt-road/?training) and [the fixed roster](http://127.0.0.1:4173/salt-road/) use separate saves. Creators choose six existing leader jobs, prerequisite paths, JP rewards, refund costs, reserve slots, two equipment abilities and three camp trades. Prerequisites are defined by the engine. Recruits keep their own abilities and take the tactical role of the person they replace. Peoples share the role artwork. Custom skill scripting and recruitment beyond the eight cast slots remain open.

## Phase 5 · A living Riverward · desktop browser accepted

[Try the district investment preview](http://127.0.0.1:4173/player/#preview-quay). The ferry board now offers three distinct contracts alongside the repeatable seeded escort. A completed Workshop opens The Glass Quay, supplies its defenders and brings a working crane to Riverward. The player can move it between three berths. Forge supports seasonal supply recipes, contract requirements, battle support and homecoming text. See [desktop acceptance](acceptance.md) for the tested paths.

## Phase 6 · A guild across generations · desktop browser accepted

[Preview the ferry household](http://127.0.0.1:4173/player/#preview-generations). The first authored household follows Vale and Nell, with Pip joining after succession if both are well and sharing a home. The guild records choices, injuries and promises across Ren, Iri and Kestrel. Forge exposes the relationship threshold, consent, recovery, mortality, shard cost, time jump and technique inheritance. See [the checks and their limits](acceptance.md#phase-6--a-guild-across-generations).

This story uses named companions and fixed successors. General family trees, aging and freely chosen heirs remain outside this implementation.

## Phase 7 · Flagship campaign and 1.0 · desktop web candidate

- **47 · Campaign.** Four existing chapters now resolve in five companion and guild letters that follow field decisions, recruitment and council outcomes. The playable chapter count is unchanged.
- **48 · Presentation.** The regional skylines show an aqueduct, flooded spires, foundry wheel and beacon. Rain and embers respect reduced motion. Each deployment has a synthesized regional effect.
- **49 · Creator workflow.** Forge supports translated text catalogues, a credited emblem, eight replacement sheets and version 2 downloads. Keyboard focus, release size, export timing and a [runtime profiler](http://127.0.0.1:4173/player/#profile) support desktop testing.
- **50 · Packaging.** The web ZIP includes software terms, dependency notices, provenance and instructions. The [acceptance record](acceptance.md#phase-7--desktop-web-candidate) distinguishes scripted runs from independent trials.

**1.0 remains pending.** Independent player and creator trials, artwork clearance, full language coverage and accessibility review remain open. Mobile, touch and native acceptance stay paused. The expansion program precedes multiplayer in slices 51–54.

## Gameplay expansion · six chapters

The Foundry and Tideglass fork now reunites at [The Salt Archive](http://127.0.0.1:4173/player/#preview-archive). Chapter five adds a 28 × 22 crossing with two extraction requirements. Chapter six adds a 32 × 26 assault with a shielded captain, three bridges and reinforcement waves. The archive decision affects the assault, and two additional letters close the story. Existing council and postgame saves retain their original outcome.

## Character identity and party customization

Each of the seven companions has two branches with an initial perk, an optional active art and a choice of Arcanist or Veteran mastery. The guild shares two weapons and two armor pieces, with a separate accessory slot. Players can invite Iri later, sign specialists, prioritize deployments, choose outfit colors and play each companion’s personal request. Reward types still follow request order. The editor can change branch arts, origins, encounters, answers and dialogue.

## Bell Marches and the riverside ward

[Try the post-council preview](http://127.0.0.1:4173/player/#preview-marches). The Assembly and Choir lead to different opening battles. Victory fixes faction aid for two shared chapters, ending with a 24 HP captain. The four maps use new overwatch, enemy focus and terrain rules. Gear overlays, company colors, elemental effects, answer-specific dialogue and the violet belfry palette appear in the player. The ward has five construction options, four workers, three additional branches and three trade routes. Residents can request gifts and volunteer for work.

## Network play and community tools

The self-hosted server supports private two-seat games. Shared campaign play runs the six main missions in a fixed order with preset jobs on a tactical grid. The Warden hunt and duel are separate 7 × 7 skirmishes. Room history, trade confirmation, shared construction, alliances, daily quay income, saved seats, backup recovery and optional Forge draft sync are implemented. See [hosting and scope](multiplayer.md).

## Combat expansion · arts and guild requests

The six main chapters have nine optional guild requests, including two for relics. The Ember Pit introduces Pyromancers on an 18 × 12 map. The Rime Road introduces Menders at a frozen crossing on a 16 × 16 map. Both return to the pending story departure. [Practice with Spark](http://127.0.0.1:4173/player/#preview-arts) or [compare the job branches](quickstart.md#elemental-arts-and-guild-requests).

Ren prepares spells by job. Companions can replace their native skill with a learned art before deployment. The two relic slots and mastery choices are defined in code. Forge edits the encounters and enemy placements.

## Work beyond Phase 1

Later features remain in development while the first release awaits playtesting.

- **Campaign authoring** includes project files, undo and redo, mission links, persistent flags, editable endings and rewards. The editor supports acyclic routes and fixed tactical slots. Riverward still uses dedicated progression rules.
- **Combat** includes an all-wait forecast, attack shape and cost, support damage, status effects, enemy priorities, a siege template and per-battle command records. The largest board still needs a touch pass.
- **People and settlements** include cast profiles, camp work, secondary disciplines, equipment learning, seasonal fees, supply orders and three ferry contracts. The named cast uses shared base art with individual overlays. Arbitrary skill graphs and unrestricted recruitment remain open.
- **Legacy** includes a second optional transition from Iri to Kestrel. This is an authored path. Family simulation, mortality and resurrection remain design work.
- **Shared play** supports passing one device between two players. The River service supports private cooperative and competitive rooms. Public matchmaking, cross-server worlds and large-scale hosting remain open.

## From prototype to a complete game and studio

| Milestone | Game | Engine and Forge | What proves it works |
| --- | --- | --- | --- |
| 27–30 · Campaign authoring | Replace the fixed chapter sequence with authored scenes, flags, optional contracts and more than one ending. | Project archive, stable references, story graph, conditions, rewards, undo, validation and start-from-node testing. | Build a second, unrelated two-mission game from a blank project. Give it fixed characters, no Riverward references, a branch and an ending. Export and reopen without editing TypeScript. |
| 31–34 · Tactical depth | Add initiative previews, reactions, coordinated attacks, terrain interactions and an original siege with reserves. | Author range shapes, costs, statuses, triggers, enemy priorities and reinforcements. Store commands for reproducible replays. | Solve the siege with two different builds. Show consequences before committing. Check AI turns and touch navigation on the largest supported board. |
| 35–38 · People and jobs | Recruit a varied roster with playable familiar and original peoples. Add primary and secondary jobs, training, equipment learning and civilian professions. | Character, species, equipment, ability and progression editors. Preserve the fixed-ability option. | Complete one contract with a trained specialist and another with a fixed roster. Verify prerequisites, respec costs and save compatibility. |
| 39–42 · A living Riverward | Expand building placement, production, residents, seasonal work, outposts and branches. Replace the repeating tunnel with distinct contracts. | Edit routes, districts, recipes, calendars and event conditions. Persist generated maps and seeds. | A settlement investment opens a route, changes a battle and visibly alters the return home. A missed optional contract cannot permanently stall progression. |
| 43–46 · A guild across generations | Give companions goals, relationships, refusals, families, retirement and succession. Introduce lasting injuries, loss and rare resurrection with explicit costs. | Relationship and inheritance rules, time jumps, event history, consent and mortality settings per project. | Pass leadership twice. Verify inherited holdings, personal histories and unresolved decisions after reload. Preview lasting consequences before confirmation. |
| 47–50 · Flagship campaign and 1.0 | Complete the main story and side arcs, distinct regional art, animation, effects, original sound and endings. | Finalize localization, accessibility, asset import, project upgrades, profiling and platform packaging. | A new player completes the whole story offline on each supported target. A new creator independently ships a game. Publish contributor docs, licenses and asset provenance. |
| 51–54 · Cooperative and competitive play | Shared-device co-op first, followed by reconnectable online co-op, duels and asynchronous turns. | Seat ownership, authoritative sessions, action history, version checks, reconnection and conflict recovery. | Interrupt a turn, resume on another client and verify that rewards and actions apply once. Offline single-player still works. |
| 55+ · Persistent worlds and community tools | Shared regions, trade and guild diplomacy with protections for absent players. | Self-hosting, permissions, backups, versioned content packs, optional project synchronization and collaborative editing. | Offline players return without irreversible loss. Restore a server backup and resolve simultaneous edits without discarding either contribution. |

## Work that continues across milestones

- **Platforms.** Keep web as the fastest playable build. Test desktop packaging and real Android and iOS touch layouts early, then repeat after changes to rendering, controls, saves or export. Publish support claims only for verified targets.
- **Art and identity.** Retain readable pixel characters and equipment. Compare the existing isometric renderer with a small 2.5D depth prototype on the same map before committing to a renderer change. Judge occlusion, selection, performance and production cost.
- **Writing.** Establish the rules of memory, resurrection and succession in the [world bible](world-bible.md) before expanding the cast or inviting writing help. Each region should answer an earlier question and leave a visible consequence at home.
- **Open source.** Retain MIT notices for code and respect reserved rights in games and artwork. Keep example assets separable from flagship content. Document local builds, contribution review and project upgrades from the first public preview.
- **Solo scope.** Expand one repeatable loop before adding another region. If a milestone slips, reduce the number of missions or assets first. Preserve recovery, understandable controls and a complete ending.

See [game design](game-design.md), [studio](studio.md), [architecture](architecture.md) and [multiplayer](multiplayer.md) for the longer-term design constraints.
