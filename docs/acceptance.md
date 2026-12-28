# Campaign acceptance · updated 27 December 2026

An earlier four-chapter build reached both endings in browser preview. Linux and earlier device results below refer to the builds tested at the time.

## Phase 2 · Forge on desktop

Created Copper Sky from a blank project with Sela and Otto, two 8×8 battles, two choices leading to the same destination, a flag and an ending. Reopened the generated JSON through the file input. Played the exported HTML blob in the browser through The Pier and The Beacon. The ending showed both completed battles and two salvage. The test used browser-generated files in memory and automated the confirmation prompts.

Expanded the same project to five missions. Previewing Salvage Cove credited The Pier first. Rejoining The Beacon finished with six salvage and no changes to browser storage. After adding two endings, Forge rejected a required flag that no route granted. A preview with the flame flag reached The Far Shore. Playing from the beginning without the flag offered only Home Port. Reopened the five-mission archive and checked that renaming updated generated choice labels and preserved custom text. The small maps and high damage speed up these checks. They are not a balance benchmark.

Focused checks covered archive round trips, undo and redo, contract insertion, mutually exclusive flags, preview history, save isolation and both endings across reload. The web ZIP build passed. Mobile and native acceptance remain paused.

## Phase 3 · The Last Signal on desktop

In the desktop browser, selected the 16×12 Forge template and played through with eight allies using keyboard commands and reduced motion. Both builds held the two beacons for four rounds and finished on round six. Battle record reproduced the Scout result with 78 commands and Ranger with 79. The engine checks also compared final battle states and confirmed all three reserve waves entered. The scenario uses the same terrain and deployment for both builds.

Resized the encounter to 32×32 in Forge. Changed Brace to block without countering, disabled brush cover and set the basic attack to 3 AP. Checked those rules in the embedded game and battle help. Forecast predicted movement and an arrival at P4. End round advanced to round two with one reinforcement. Exercised Fit, zoom, Focus and both objective locations at desktop size. Checked both direct preview links and an animated round. Fixed a wrapped Forecast label and confirmed the control fits on one line.

Focused tests cover the three guard reactions, brush cover, adjacent assists, line targeting, status, AP, round prediction and deterministic replay. The web ZIP build passed. The 32×32 check covers desktop navigation and an AI phase. Touch and mobile acceptance remain paused.

## Phase 4 · People and jobs on desktop

Played The Salt Road from White Mile through Brine Gate with the original fixed party. The training controls stayed hidden. In Apprentices, trained Mara as a Machinist, mastered it, trained Artificer and equipped Scout support. Recruited Gale and Rusk into the last two field roles and cleared Open Sun on day seven with three salvage. These runs used reduced motion and separate save identities.

In an exported three-encounter Forge test campaign, refunded a mastery for one salvage, trained Ranger, assigned a Reedkin recruit to healing duty, reloaded and verified the balance, duty and equipped job. Swapped the recruit out and back, changed equipment after two victories and finished as Warden. Automated checks cover prerequisite locks, refund accounting, old saves without roster data, profile archives, replay after training, and the retained range and healing bonuses.

## Phase 5 · Riverward and the Glass Quay on desktop

Started the temporary district investment preview on day nine with four salvage. Queued a Workshop, established the outpost and opened the branch. The Glass Quay stayed locked while construction was pending. Runners at the Sluice finished the Workshop. Ordered spring boots in High sun on day twelve and collected them on day thirteen after clearing the 18×14 quay with six allies. Confirmed the extra tonic briefing, storm crane, new smith dialogue and Lower docks placement. The browser run used reduced motion.

In Forge, changed the requirement to one delivery, set the support to opening AP and changed the Workshop recipe to three days, two salvage and a Harvest discount. Its day-twelve order was due on day fifteen. The leader started the quay with seven AP. Finished the contract and returned to town.

The automated player replay went from the first chapter through the council and all three ferry contracts. A reload retained the crane berth and completion record. Focused checks covered a missed optional request paying the regular fee, reserved construction funds, seasonal production, repeated victories, legacy saves and an in-progress tunnel retaining its terrain after a survey seed change. The release ZIP passed its packaging checks.

## Recorded playthroughs

| Target | Evidence |
| --- | --- |
| T3 browser, WebGL, 1280 × 800 | Defeat and retry, then recruit Iri, build the bunkhouse, deploy from the alternate landing, train and switch jobs, restart the lift remotely and restore the mill. Reload preserved the day 7 ending with 3 salvage. |
| Browser, 375 × 667 | Finish with a guest guide, no building and a manual lift. Housing ending on day 5 with 4 salvage. A separate road defeat and retry preserved day 3, the workshop, the recruit and 0 salvage. |
| Browser, 360 × 740 frame | Simulated touch events for tile selection and scripted button clicks completed the recruited machinist route. |
| Packaged Tauri game, Ubuntu 26.04, isolated X11 display and pointer input | Finish with the guide and workshop winch on day 5. Reopen the ending. On a second run, lose and retry, recruit Iri, build the bunkhouse and train. Quit and relaunch at day 6. Resume with 1 salvage and finish with the mill and 3 salvage. |
| Forge and downloaded HTML | Create a fixed-ability crossing on a blank grid, save and reopen it, then complete the preview and separately hosted download. The editor and exported player fit a 375 px viewport. |

## Repeatable checks

Run `pnpm test` for the headless checks, including [the acceptance script](../scripts/acceptance.mjs). Run `pnpm build` for TypeScript and web bundling. These commands passed. Browser and native playthroughs are separate from the headless suite.

To reproduce the route validation check, surround the exit with walls or mark its only approach for flooding. Both preview and export should identify the missing escape route. Restore a path and try again. Validation checks connectivity before and after activation. It cannot guarantee tactical balance.

Other fixes cover a 900 px canvas forcing horizontal scrolling on phones, incorrect uphill attack distance, a stale title on standalone exports, and mill ending text that assumed the player built a workshop.

## Frontier and succession follow-up

Browser playthroughs used an isolated profile and the compiled player, Forge preview and separately hosted HTML export. For the migration check, a completed campaign was stored under the old key with the frontier fields removed.

- Moving the branch without a connection blocked export. Repairing the road allowed export. The first shipment matched the Forge preview and survived reload, retry and retreat without a payment.
- Reopening after each site preserved construction. Two deliveries turned the road gold and paid six salvage with a workshop or four with a bunkhouse. Both saves retained the day and balance back home. A fixed encounter ended without a valley prompt.
- The headless suite checks connectivity and repeatability for 256 shipment layouts. It also guards against a misleading rival advancement message while the channel is closed.
- A frontier save carried into succession on day 11. Cancelling the appointment kept Ren in charge. After training and appointment on day 14, Iri completed the third delivery as ferry pilot. A reload retained day 15, six salvage, the bunkhouse, the housing decision, both sites and Ren’s two deliveries.
- In Forge the machinist outcome operated the sluice from deployment for one action point. A separate edited preview used the guild smith, a first-delivery prerequisite, five training days and the reversed council mapping. Those settings appeared in the exported project.
- TypeScript, web, Linux executable and Android debug builds succeeded. The new slices were exercised in the browser and headless engine only. The Linux playthrough above predates these slices.

## Squad combat and presentation

- Seven focused squad checks passed, including extraction on each campaign map. The browser playthrough reached Safe passage in the reservoir. The road and foundry received visual checks with the updated art.
- Forge and the standalone player displayed the new character art. Browser viewport checks covered phone portrait and landscape, tablet and desktop sizes. Target selection included the rival’s head and the sentry’s shield.
- A browser analyser measured output during movement and combat, silence after muting and output after re-enabling effects. The mute preference survived navigation between Forge and the player. Speaker playback and native device behavior remain unverified.

## Remaining evidence

The Android debug APK rebuilt successfully. The device tool failed to start twice with exit code 1. The iOS project synchronized but requires macOS and Xcode to build and run. On both platforms, perform a fresh playthrough, use touch to select raised and overlapping tiles, exercise defeat and retry, close and reopen after training, and confirm the final council outcome. Check text size, safe areas and scrolling on hardware.

## Combat animation pass

The playthroughs above predate this pass. The build passed and all eight checks in `node scripts/squad.mjs` passed, including Vale’s interception target and the pose order for a rival defeated by a counter. The pose check uses a simulated tween queue. The generated campaign, encounter and Forge HTML each contain the pose sheet. All 64 cells have visible artwork and no pixels above half opacity on their borders.

### Browser verification

Played the reservoir at 1280 × 800 and 375 × 667 in an isolated browser profile. Checked walking, firing, Vale blocking the rival, archer damage, defeating both enemies, escort movement, victory poses and Safe passage. Also reached Party fallen, retried and selected a fresh target. On the compact layout, Brace moved below Vale when the gate occupied the space above her.

An analyser on the Web Audio effects bus measured nonzero output. The bow and hit were scheduled at 150 and 300 ms. Muting during a shot brought master gain to zero, and re-enabling restored 0.26. The final escort step played even with no enemies left. With a simulated reduced-motion media query, a move, shot and enemy phase advanced immediately with no delayed source starts.

Still open are subjective listening on speakers and headphones, a lethal counter and ranged block in the browser, and repeating the animation checks in a downloaded standalone game and on physical phones.

## Riverside district

The production build and three focused checks passed with `node --test --test-name-pattern=District scripts/acceptance.mjs`. They cover site restrictions, duplicate orders, salvage reserves, production timing, save restoration and succession with an unfinished project.

A temporary Node DOM check parsed the Angular template, exercised the editor methods and passed the generated preview data into the player with a stubbed board. It moved the sites to tiles 27 and 50, reopened the draft and confirmed a bunkhouse on the tonic plot deployed at the alternate landing with three tonics. Simulated victories checked the foundry completion report, roster, a four-salvage workshop delivery and reload. This check bypassed rendering and actual battle input.

### District browser results

Passed in an isolated browser profile at 1280 × 800 and 375 × 667. Forge rejected the bridge and a duplicate site. Moving plot 1 to D4 (salvage) and plot 2 to C7 (tonic) survived Save draft and Reopen. On the narrow layout, editor commands wrap as whole words, both numbers remain clear of residents, and tapping each marker selects its panel entry.

In Forge playtest, choosing plot 2 and building the bunkhouse gave the squad three tonics. Treating an injured ally left two. The export check ran the same HTML blob Forge sent to the browser download, in a same-origin frame. Browser controls and keyboard events drove the campaign with a simulated reduced-motion preference. No saves were edited.

- Recruited Iri, built on C7, gathered salvage and deployed at tile 19. Completed the road and queued the workshop on D4.
- Lost the foundry fight and retried. The workshop stayed queued until returning from victory. With both sites open, Ren completed a shipment for four salvage.
- Appointed Iri, reloaded and found both buildings in place. Iri deployed with three tonics and earned another four salvage. A fresh export loaded the same save and showed eight salvage and one shipment for each leader.

Physical phone input and launching the saved file directly from disk remain separate checks.

### Riverward expansion

The production build and five focused tests passed with `node --test --test-name-pattern='Riverward|District' scripts/acceptance.mjs`. A temporary Node DOM harness checked the Angular template, Forge draft paths, upgrade preview and player controls with a stubbed board. Simulated shipment wins paid four then five salvage on a salvage workshop, and the completed tonic inn raised the next deployment to four tonics. A separate renderer check with mock scene objects exercised all nine atlas frames and verified that reduced motion scheduled no settlement tweens. Campaign, Forge and encounter builds contain the sheet.

Browser acceptance passed at 1280 × 800 and 375 × 667 in an isolated profile. Checked the residents, bridge, marker positions and workshop construction. Tapping either occupied roof selects the associated plot. Paving could be laid and lifted in both the player and Forge. The main bridge rejected editing. A saved draft retained paving on tiles 61, 62 and 63 after reopening. The downloaded HTML contained those three tiles.

In the upgrade preview, queued the workshop first and bunkhouse second. Lost a shipment and retried without losing either project. The first win opened the Master forge. The next deployment had four tonics. The second win opened the Riverside inn. Both buildings changed sprites and their panel and map bonuses agreed. A separate run in Forge earned 4, 4 and 5 salvage on consecutive deliveries, ending at 13 salvage. Combat used keyboard and button events with a simulated reduced-motion preference. Physical phone input and direct file launch remain separate checks.

### Settlement life

The production build and three focused checks passed with `node --test --test-name-pattern='Riverward (shops|contracts|residents)' scripts/acceptance.mjs`. They exercise discounts, the trade reserve, retry, round-seven escort timing, single payouts, missed targets and dialogue changes. Both resident sheets are embedded in Forge, the campaign and the standalone encounter.

A temporary headless DOM check parsed the Angular template and exercised Forge draft edits, preview data, visits, purchases, retry, settlement and save restoration with simulated battle outcomes. A mock Phaser scene checked the resident and guild hall selection callbacks. These checks do not cover real browser rendering.

Next browser checks

1. Preview **Meet residents** at desktop and phone widths. Select both characters, their speech bubbles and the hall. Verify that selecting an adjacent building still opens district management.
2. Buy boots, sign Mara’s request, retry a loss and finish by round seven. Confirm the receipt includes the bonus once. Return to Mara for guild news.
3. Try Oren’s cordial and finish with an injured ally below four HP. Confirm ordinary pay and a changed response. Check battle help, reload and reduced motion.
4. Export custom greetings and check them in the downloaded game. Verify that fixed encounters have no town controls.

## Larger battlefields

`node --test-name-pattern="^Map " scripts/squad.mjs` covers resizing and restoring every original mission and the tunnel, rejected crops, movement on a 32×32 map, corner projections for portrait and landscape, camera tracking and a complete Split Weir victory. A headless DOM check with a substitute board also exercised the Forge template, editing a 24×18 map, saving, reopening, generating playtest HTML and moving the player cursor by one row. The web build passed.

Browser checks covered desktop at 1280×800 and phone layouts at 375×667, 667×375 and 320×568 across the new encounters. On The Split Weir, synthetic touch events panned the map, selected a target and painted a corner in Forge. Saving, reopening and loading the exported HTML blob preserved that tile. The editor camera controls now sit above the canvas. Fit retained the overview across the ally handoff. Focus centered the actors through the enemy phase.

## Party, terrain and objectives

Focused tests in `scripts/squad.mjs` covered three-person deployment, occupied tiles, healing, casualties, terrain costs, ranged cover, interruption of beacon progress and both new victory rules. The original three campaign extractions passed as well.

Both ridge encounters reached victory through browser keyboard inputs with reduced motion. Beacon Watch also finished with **Hold to win** after the field was clear. Changing the objective in Forge updated the preview briefing and battle goal. The three-person turn sequence and enemy playback were also checked with animation enabled.

Physical touch hardware and launching the downloaded HTML directly from disk remain unverified. The browser checks used simulated touch and an in-browser export.

## Guild training and the redesigned campaign

Twelve targeted engine checks passed across job costs and mastery, field medicine, both later chapters with and without Iri, the opening rescue, original campaign extraction, turn order and beacon rules. Original mission fixtures now use `classic.json`. The new routes use `campaign.json`.

A headless DOM check with a substitute board ran the three chapters through recruitment, ranger mastery, reload, a job change and the council decision. It also checked a standalone Forge playtest and isolation of the classic entry point. This verifies state and controls. Visual, animation, touch and first-time-player acceptance for the new chapters remain open.

## Larger deployments and field decisions

In the T3 browser, checked desktop and phone layouts including 360 × 640 portrait and 740 × 360 landscape. Fixed portrait overlap, stale camera focus after inspecting the objective and misleading instructions during combat. Synthetic touch events exercised canvas taps, dragging and moving Fen to a new starting tile. The browser reported no touch hardware.

- Completed the reservoir with each lantern choice. Checked both victory responses.
- Entered the road with six and seven allies. Verified Ren could leave the revised formation and End round stopped for the medicine decision. Tried both responses.
- Opened the foundry in Forge, changed the trigger to round two and verified the prompt in Playtest. All seven companion selectors and Start battle fit in the 360 × 595 frame. Advanced through Ren, Vale, Nell, Iri, Orla, Fen, Tess and Bram, then back to Ren.
- Engine tests completed the rescue and both recruitment variants of the road and foundry. They also covered formation spacing, casualties, turn skipping and one-time consequences.

Physical touch, full browser victories on the expanded road and foundry, and first-time player feedback remain open.

## Slice 15 — Patrols and simultaneous objectives

The production build and 13 focused checks passed. The chapter routes cover all three missions, including both recruitment paths on the road and at the foundry. Additional checks cover independent damage and marks, movement and occupancy, reinforcements after a reload, interception, delayed victory, contested sites, simultaneous occupation and editor resize validation.

A temporary headless DOM check parsed the Forge template, added and removed a patrol, and opened the resulting standalone road playtest. The objective control located A then B. The round-three rival appeared. A recruited campaign reached the council with all three story memories. A separate simulated earlier save kept the single memorial and three opponents until restart.

The DOM check substituted a board for Phaser. Browser and device checks remain open for the new map labels, touch selection near arrival markers, camera timing in multi-enemy phases and combat readability at both bridges.

## Slice 16 — Field dialogue and patrol browser acceptance

- Completed the recruited campaign in the T3 browser with reduced motion and keyboard commands. Reached the council with all three memories and chose housing. Checked the reservoir at desktop size, the twin hold at 360 × 640 and the foundry at 740 × 360. Also observed normal enemy playback and the round-three arrival in Forge.
- Moved the camera controls off the map after they covered the lift and a patrol label. Rechecked both layouts. Synthetic taps selected the foundry lift and the archer beside the road entry. Dragging preserved the target and AP.
- Corrected Forge speaker and trigger selection. Verified the saved values on load, changed Iri to Nell, edited her line and played it in a temporary encounter.
- The production build and 15 focused tests passed. A separate DOM check reloaded a saved reply and verified the automatic handoff to Nell. The guest route and interception reward have engine coverage. Physical-device touch and a full real-time mobile playthrough remain open.

## Slice 17 — Companion stories and equipment

The production build and 13 focused checks passed. Coverage includes all seven field goals, defeat without credit, permanent replies, equipment transfers, a defensive item, range and healing forecasts, area marks, secondary damage, and all five chapter routes.

A temporary DOM check used a substitute board and dialog methods. It parsed the Forge template, edited a personal story and verified the result in an exported playtest. In the campaign Vale braced beside Ren, finished the rescue, answered the shield question and shared the buckler. Gear and the reply survived reload. The recruited route reached the council. Separate checks covered an older save, guest roster, Iri’s gear after succession and the classic opt-out.

### Browser follow-up

Checked the player and Forge encounter preview at 360 × 640 and 667 × 320. Transferred the lens, selected Bram in the eight-member foundry roster and confirmed that battle locks equipment changes. Short landscape now gives the roster its own scrolling column and preserves selection. A simulated touch on the archer produced a range hint. In a temporary foundry fixture with adjacent enemies, Bram’s Blast preview reported one nearby hit. Resolving it spent 2 AP, credited his goal and left the marked archer at 2 HP. Physical touchscreen testing remains open.

## Slice 18 — Advanced jobs and companion portraits

Completed the rescue in browser preview, recruited Iri, mastered Ranger and trained Warden. Used Pin on the road. A separate run mastered Machinist, trained Artificer and used Arc for 2 AP. Checked Bram’s portrait in the roster and on his turn. Vanguard and the expanded Arc radius were checked in the engine.

The production build passed. Sixteen focused checks passed across campaign routes, dialogue, companions and jobs, including two corrected cases rerun separately. Battle creation now omits absent equipment so a dialogue state survives JSON round trips unchanged. The Arc fixture assigns separate patrol identities to its two archers.

## Slice 19 — Battlefield characters and weapons

The production build passed. The embedded guild sheet was verified in the player, standalone encounter and Forge output. A separate Canvas render of all 81 frames was inspected for alignment and weapon clipping. Six focused checks passed, covering pose selection and recovery, projectile timing and arcs, counterattacks, area abilities and both foundry deployments.

### Browser follow-up

Checked Foundry deployment at 360×640 and 667×320. Sprite taps previously tried to place the selected companion. Tapping any of the seven movable allies now selects that ally and keeps the camera still. Verified all seven using synthetic touch events. In a modified Foundry encounter, Bram’s Blast spent 2 AP and a subsequent touch on the marked archer showed 2 HP. In campaign preview, switched Ren from Warden to Scout and back. With reduced motion, the field showed Warden’s hood and crossbow while the HUD kept Ren’s portrait. Physical device input and frame-accurate audiovisual sync remain unverified.

## Slice 20 — The Tideglass Narrows

The production build and five focused checks passed. Coverage includes locked scoring, unreachable controls, a complete six-round victory, both road routes and company deployment. Played the standalone preview through victory with keyboard controls and reduced motion. Chose to mark the watch, secured both lamps and saw the ferry ending. Checked the Forge template, opened its playtest and inspected exported HTML for 720 tiles, the control requirement and companion data.

## Slice 21 — Two bells before dawn

The production build and 12 focused checks passed. They cover the five existing chapter routes, deployment, decisions, contested lamps, Tideglass victory, both mission orders, remote activation and the skiff’s three-round requirement after reload.

A temporary headless DOM harness used a substitute board and simulated chapter victories. It parsed the Forge template, selected the 30×24 mission, exercised both route choices through deployment, save reload, supplies and council voting, and loaded a three-chapter save. This checked transitions independently of combat.

Browser acceptance remains open. Play both routes from the temporary fork preview. Check the chapter number, training and story order, then verify that the Foundry relay works at four tiles or that the ferry supplies add exactly two tonics even after a retry. Select the skiff and verify that the goal reads 0/3 after the dialogue. Check the council recap, a downloaded Forge campaign and touch layouts.

## Slice 22 — End-to-end browser playthroughs

The production build passed. Two fresh temporary browser sessions used the player’s buttons and keyboard commands with reduced motion. Neither session injected victory states. Both recruited Iri, skipped construction, mastered Ranger, fought the Foundry as Ranger and Tideglass as Scout, and chose to mark the watch.

| Viewport | Order after the road | Council vote | Result |
| --- | --- | --- | --- |
| 1024 × 704 | Foundry, Tideglass | Drain the lower district | Day 7, A light in every window. Entered the Lantern Route. |
| 360 × 640 | Tideglass, Foundry | Restore the mill | Day 7, The first loaf. Verified the reversed chapter list and returned to the guild. |

The desktop recording is silent and uses accelerated scripted input. The player still resolves movement, damage, AP and enemy turns. These checks cover neither real-time animation and audio nor touch hardware. Temporary preview skips persistent saves. A full guide run, skiff route, interrupted save recovery, downloaded export and current native packages remain open for release.

## Phase 1 verification after Slice 22

The current checks run the player’s event handlers with a headless DOM, in-memory browser storage and a substitute for the Phaser board. They replay actions against combat rules. No test sets a victory flag to advance a campaign.

- `pnpm test:campaign` covers the four combinations of recruitment and chapter order, both pump choices, both Tideglass decisions, both council votes, the epilogue and ferry branch. One guest run exercises timed handoffs and callbacks with a simulated clock. The other routes use reduced motion.
- The same harness checks loss, reload, retry, command records, a gated custom route, both Salt Road endings, passing a shared device and migrating an older local save before transferring progress to a fresh storage profile. One Iri route leads a contract and transfers command to Kestrel.
- `node scripts/saves.mjs` checks invalid imports, deployment checkpoints, compatible briefing changes, interrupted writes and recovery from a damaged autosave.
- `node scripts/forge.mjs` mounts the Angular editor in a headless DOM. It creates a campaign, edits the cast, adds a mission, exercises undo and redo, downloads and reopens JSON, and compares the standalone export’s data to the source.
- `pnpm release:web` checks TypeScript, builds the apps, compares each embedded project with its JSON and tests the ZIP.

### Still required for release

Extract the current ZIP and complete a run from the HTML file without network access. Repeat the crowded slope, camera, audio, keyboard and touch checks on the compiled game. Transfer a save between devices. Observe an unfamiliar player from deployment through the gate and first training choice without directions. Record device, viewport, input method and any intervention. Earlier browser evidence above applies to earlier builds.

On 27 December, the packaged web build passed and all nine campaign harness checks passed. The local Android 14 emulator could not open. AgentDevice exited with code 1 twice, and its diagnostic log ended on 22 December. The local host has no iOS simulator support. No mobile runtime result is claimed for this build.

## Flexible party turns · desktop browser

At 1280 × 800 the player accepted a click on Nell, Q/E cycling and selection from the Switch dialog. Ren moved from 6 AP to 4 AP, retained the 4 AP after switching and reloading, and could resume before the patrol acted. Wait marked finished allies unavailable. The patrol acted once everyone finished. Focused engine tests cover moving a blocker aside, recovering the original unit’s AP, and switching among eight allies. The nine campaign checks passed with switching recorded in the two recruited paths.

Mobile acceptance is paused at the project owner’s request. Only desktop browser acceptance is active.

## Phase 6 · A guild across generations

- In a private desktop browser, changed Forge’s Mentorship rules to mortal and opened Preview generations. This starts with Vale missing. Canceled the end of the search, then confirmed it, spent the shard and rested. Invited the pair, trained Iri, retired Ren, won Runners at the Sluice with keyboard controls and passed command to Kestrel. The ledger showed both transitions, Pip, Vale’s scar and an open escort promise on day 351. The browser check used scripted responses to confirmation prompts.
- The Iri / Tideglass campaign replay used normal saves and the default injury rules. After reloading on Kestrel’s watch it checked the district, ferry holdings, council decision, leadership history and unanswered invitation. The legacy migration check passed.
- Focused generation and save tests cover a declined household, injury and reserve coverage, consent, rescue, repeated loss, shard costs, escort fulfillment, inheritance settings, file transfer and malformed records.
- This covers a single authored household and two fixed handoffs. Mobile and native checks remain paused.

## Phase 7 · Desktop web candidate

- In a private desktop browser, captured Forge’s standalone HTML download and launched it in a 1280-pixel frame with network connections disabled by Content Security Policy. Used game controls, keyboard movement, targeting and reduced motion. Won Reservoir, Drowned Road, Foundry and Tideglass as a guest-guide party. Drained the district and verified Nell’s skiff, the guide and seventeen families in the ending. No saved victories were injected. Launch from an extracted file on another machine remains open.
- Replayed all four combinations of recruitment and mission order through the council, with reloads and conditional letter assertions. Four archive checks passed, including old project upgrade, edition export and invalid inputs. The Angular Forge harness passed creation, undo, redo, save, reopen and standalone export.
- Created a campaign in Forge. Imported a 32-pixel emblem and French catalogue, then launched the exported HTML. The deployment control read “Déployer” with a French language tag. Checked the version 2 project download. In a separate export, a 10 × 12 company sheet failed validation. Eight correctly sized test sheets replaced all eight original WebP payloads. This checks replacement, not the visual quality of custom assets.
- In the exported game, keyboard focus moved from Deploy squad to Start battle. The profile footer reported render count, mean and maximum duration. The opening spillway scheduled two noise bursts on a running Web Audio context. Audible mix quality and screen reader usability still need human review.
- `pnpm release:web` verified embedded projects, notices and ZIP integrity. Local game and studio builds are for evaluation. See [provenance](provenance.md) for artwork with incomplete source records.

### Independent release checks

1. Give a new player the extracted ZIP. Without developer assistance or a connection, have them finish the campaign, reopen a save and explain the ending. Record where they needed help, elapsed time, browser and OS.
2. Have a different creator make a short branching game, replace sample material, transfer the project and launch their export in a clean profile. Record any content that cannot be replaced and any permission gaps.
3. Audit keyboard and assistive technology use, remaining untranslated text, creator rights and package contents before publishing. Keep native and mobile acceptance paused until resumed.

## Six-chapter campaign expansion

Four input replays cleared the six battles through the council, including both mission orders and both recruitment choices. Two further runs checked the new letters. Focused tests covered deployment, campaign sequencing, shield bypass via splash, leader extraction, archive roundtrip and legacy save migration.

In desktop browser preview, played chapters five and six with Iri and scripted keyboard and button inputs, carried the wounded, opened the speaking tubes and restored the mill. Verified the ending and 1280-pixel layout. In Forge, selected mission six, confirmed Captain was checked and launched the chapter-five preview. The preview seeds the earlier choices. The four full runs used the automated player harness. Mobile acceptance remains paused.

## Combat expansion · desktop

- Played both requests with Spark using scripted controls in a temporary desktop preview. Mastered Scout, prepared Rime and tempered the Frost Lens. Verified 5 damage and the two-salvage deduction. In the early arts preview, leaving the Ember Pit returned to Foundry preparation without a reward.
- Opened The Rime Road in Forge and launched its standalone playtest. Checked the project archive roundtrip.
- The player harness cleared both requests with deployment reloads, retained their equipment through another reload and returned to the Salt Archive. A separate guest run reached the council without either request. Legacy local migration passed.
- Engine tests cover the seven arts, status expiration, lethal burn, ranged attacks and healing. Both encounters also cleared in simulation with a guest and standard Scout attacks.
- Verified the web release package. Native, mobile and independent human acceptance remain open.

## Character identity and party customization

- In the desktop [company preview](http://127.0.0.1:4173/player/#preview-company), invite Iri, move Tess first, then equip Vale with Shieldbearer, Hook blade and Reed cloak. Start Room under the Shield and confirm Tess deploys alongside Iri.
- Choose the tonics in both new requests. Win each battle, continue and confirm the main chapter remains available. Answer Vale and Nell in Party & gear, choose their second paths and transfer the Hook blade to Nell. The preview is temporary. Use a normal save to check persistence.
- In Forge select the last request and open Playtest. Check that A Voice in the Wick opens at its deployment briefing.
- The companion replay in scripts/campaign-replay.mjs covers normal autosaves, replies and equipment transfer. The focused checks in scripts/squad.mjs cover counter damage, attack range, weapon distance and duplicate protection.

## Expansion acceptance · 8A through 10

- **8A.** Replayed all seven companion requests through the player, including autosave reload, priority overrides, replies, equipment and Bram’s contract. The browser run signed Bram, set his colors, won the foundry request and prepared Wildfire. A combat test verifies Vale can substitute a mastered art and restore Brace.
- **8B and 8C.** Replays cover both faction openings, the shared middle, the 24 HP finale and the return to the guild. The Assembly route was also opened and won in the browser. Focused tests cover one-use overwatch, burning brush and the captain’s half-health attack. The legacy save fixture now excludes the later march and borough fields when deriving the original project identity.
- **8D through 8F.** Tested a workshop, job assignment, gift, wayhouse and trade route through the desktop UI. Checked autonomous work and daily visit limits in the engine. Forge Playtest embedded an edited 18 HP captain and Storm lesson and mounted the Phaser canvas. The extracted release served both Forge editors. After one editor published, the second reviewed and republished a stale draft. Both new mission titles survived without a conflict prompt for unrelated maps. Art review and independent usability trials remain open.
- **9 and 10.** Two browser tabs completed Warden hunt, formed an alliance, confirmed a transfer, built a quay and reconnected. Two tabs played the duel to a Copper win on the extracted server. The shared campaign handed off Ren to Vale and opened the reservoir sluice in the browser. A separate rules replay won all six shared chapters. Server tests cover a duel win, collision of two commands, consent, income, project version conflicts and restoration of the flooded map and accepted AP from a private backup.
- **Limits.** These checks use desktop browser clients and a local server. Public deployment, adverse network conditions, long-running load, independent creator acceptance and device trials have not been certified.
