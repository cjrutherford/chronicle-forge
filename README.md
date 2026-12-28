# Chronicle Forge

[**Visit the site**](https://cjrutherford.github.io/chronicle-forge/) · [**Open the studio**](https://cjrutherford.github.io/chronicle-forge/forge/) · [**Play the demo**](https://cjrutherford.github.io/chronicle-forge/player/)

![Riverward cover illustration](apps/pages/riverward.webp)

**Chronicle Forge** is an open-source browser studio for building tactical RPGs. Create encounters, edit branching stories, playtest and export a standalone game.

**The Inheritance of Stars** is the playable demonstration game made in Forge. Lead a salvage guild rebuilding a frontier town in a world that remembers its dead. [Download the editable project](https://cjrutherford.github.io/chronicle-forge/campaign.json) and use **Open project** in Forge to see how it works.

The [MIT license](LICENSE) covers the studio and runtime. The games and artwork are rights reserved.

**Desktop expansion candidate · phases 8A–10.** Independent player and creator acceptance remains open. [Try the generations preview](https://cjrutherford.github.io/chronicle-forge/player/#preview-generations). Both orders and both recruitment paths pass automated replay. [Release checklist](docs/release-roadmap.md) · [Evidence and open checks](docs/acceptance.md)

- [Play The Inheritance of Stars](https://cjrutherford.github.io/chronicle-forge/player/) for the six-chapter guild campaign. Use **Saves** or F2 for named slots, deployment recovery and file transfer.
- [Play The Salt Road](https://cjrutherford.github.io/chronicle-forge/salt-road/) for a shorter campaign with a fixed cast, camp trades and two endings.
- [Open Forge](https://cjrutherford.github.io/chronicle-forge/forge/) and choose **New campaign**, **The Salt Road**, or **The Last Signal**. The siege template supports eight defenders and staggered reserve waves.

Run `pnpm test:campaign` for the player input and save checks. Run `pnpm release:web` to create `dist/release/Chronicle.zip` with both games, the studio, their project files and a [quickstart](docs/quickstart.md).

## Play the expansion

- [Company preview](https://cjrutherford.github.io/chronicle-forge/player/#preview-company) opens after the Drowned Road. Choose Shieldbearer on Vale to try both mastery choices with sample experience, sign a specialist and follow any of seven personal stories.
- [Bell Marches preview](https://cjrutherford.github.io/chronicle-forge/player/#preview-marches) opens at the council quay. Pick a faction, train the guild and build the riverside ward.
- Open **River leagues** from a self-hosted game for a private co-op campaign, Warden hunt or duel. **Sync project** in Forge uses the same browser’s saved seats. See [multiplayer and hosting](docs/multiplayer.md). Run `pnpm test:river` for the shared campaign, service and recovery checks.

## GitHub Pages

`pnpm pages` builds the offline kit and checks the static site in `dist/pages`. GitHub Actions publishes that directory from `main`. Choose **GitHub Actions** under **Settings → Pages** when setting up a new deployment. The site serves the studio at `./forge/` and the demo at `./player/`. Multiplayer and project sync need the self-hosted server.

## Run locally

Use Node 24 and pnpm 10.29.1. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm start
```

Open [Forge](http://127.0.0.1:4173/) or [the campaign](http://127.0.0.1:4173/player/). Rebuild and refresh after edits. The standalone HTML files in `dist/forge`, `dist/player`, and `dist/encounter` also contain the assets they need. Use a consistent local address for persistent browser saves.

### Playing the first mission

[Start the new campaign](http://127.0.0.1:4173/player/). [Open the original campaign](http://127.0.0.1:4173/player/#classic) to resume an earlier save on the same origin. The two campaigns save separately.

Read the briefing, select **Deploy squad**, then place Vale and Nell on blue ground or keep their starting positions. Choose **Start battle** (B). Tap the gold objective to center the camera on the wheel. Move beside it and use **Drain road**. Wait with each ally to advance the travelers toward the exit. Ren acts first. Tap an enemy to see your options beside it. If the enemy is out of range, blue firing positions leave enough AP to attack. Tap a position to move, then confirm the shot. Spending the last AP on an action passes the turn automatically. Movement alone stays reversible. The order above the map rotates as each ally finishes. **Wait** passes control to Vale, then Nell. The patrol acts after Nell. Opening the gate brings up a choice. Light the crossing to speed up the travelers or reveal the patrol to mark every enemy. Tap an answer or press 1 or 2.

| Key | Command | How to use it |
| --- | --- | --- |
| Q / E | Switch ally | Cycle through ready allies. You can also click an ally on the map or choose **Switch**. Each ally keeps their remaining AP. Switching commits movement. |
| 1 | Move | Pick blue ground. U undoes movement until another action or Wait. |
| 2 | Attack | Check the HP forecast, then confirm. Ren shoots and Vale fights in melee. |
| 3 | Abilities | Mark an enemy for +2 damage on the next hit. Machinists also deal 1 damage with Overload. Vale can Brace to intercept hits on nearby allies and counter in melee. |
| 4 | Items | Tonics normally heal 3 HP. Iri and Tess can treat allies three tiles away. Tess restores 4 HP with Distill. |
| 5 | Gate or lift | Move into range and operate the control. Keep every ally clear of flooding. |
| 6 | Wait | Finish this ally for the round. The enemy acts when everyone has finished. |

Arrows or WASD move the cursor, Enter selects, and Esc backs out of targeting. Tap **?** for help or to restart. High ground and attacks from behind each add 1 damage. Keep the leader alive. The reservoir ends when the travelers escape.

### Command a larger squad

Select a companion or their name during deployment and tap a blue tile to move that ally. Leave a path for Ren. Orla can hit targets five tiles away. Fen deals three base damage within two tiles. Tess can throw a tonic three tiles. Bram can use Overload to damage and mark a target.

**Wait** ends one ally’s turn. **End round** skips all remaining allies and lets the patrol act immediately. On the road, station one ally at the memorial (A) and another at the ferry stone (B). Keep enemies off the sites and their four neighboring tiles for two consecutive round ends. Tap the gold goal to switch between A and B. A circle means empty, a check means held, and an exclamation mark means contested.

Red diamonds show future patrols. **R3** means the enemy arrives at the start of round three. Leave an ally there through the end of round two to intercept it. Otherwise you have one squad phase before the newcomer attacks. In the foundry, clearing the field early still leaves any scheduled arrivals to deal with.

In Forge, select a hold or elimination mission and expand **Patrols and beacons**. Choose a role and arrival round, select **Patrol** and tap a clear tile. Round one places a starting enemy. Tap the same tile again to remove it. On a hold map, the exit is A. Use **Beacon B** to require both sites.

### Two bells before dawn

After the Drowned Road, choose which call to answer first. [Try the choice in a temporary preview](http://127.0.0.1:4173/player/#preview-fork) with Iri recruited and two job points. Open the link in a fresh tab to leave your campaign untouched.

| First mission | Help in the next mission |
| --- | --- |
| The Foundry Bell | Ren can activate the Tideglass sluice from four tiles away for 1 AP. |
| The Tideglass Narrows | The ferrymen send two extra shared tonics to the Foundry. |

Both routes include a guild stop between battles. The council hears your choices in the order you made them. Saves already at the Foundry continue along the Foundry-first route. Saves at or beyond the council keep their progress.

Forge lists the missions in their authored order. Use **Let players choose Foundry or Tideglass first** to enable or disable the route choice. For hold missions, edit **Hold rounds after this answer** under a field decision to change the objective after a particular reply. Leave the field blank to inherit the mission target.

### The Salt Archive and The Last Engine

[Play the last two chapters](http://127.0.0.1:4173/player/#preview-archive) with temporary progress, Iri and sample decisions. In Forge use **Play from The Salt Archive**. The archive skiff decision supplies either two tonics or a remote lift restart for the finale. Both choices change the letters at the council.

Forge creators can enable **Captain** on an elimination mission with a working brass control. The original Rival receives 12 HP and a shield against attacks, area damage and brace counters until activation. Other patrols remain vulnerable. Victory requires activation and the defeat or interception of every enemy.

### Party customization

[Try the company preview](http://127.0.0.1:4173/player/#preview-company) with temporary progress after the Drowned Road. Invite Iri, put a specialist first in line, and open **Party & gear** to choose specializations and move weapons and armor between companions. Play **Room under the Shield** and **A Voice in the Wick** to explore Vale’s and Nell’s pasts. Return to their portraits to answer them.

### Elemental arts and optional guild requests

[Try the combat expansion](http://127.0.0.1:4173/player/#preview-arts) with temporary progress after the Drowned Road. Choose Spark, take The Ember Pit and press 3 when a foe comes into range. Each of Ren’s six jobs has a starting spell and a mastery unlock. See the [job table and equipment guide](docs/quickstart.md#elemental-arts-and-guild-requests).

Forge lists all nine requests in the encounter picker and offers Pyromancer and Mender patrols. Job training enables the guild arts panel. These requests use the flagship’s two fixed reward slots. Standalone encounter playtests use the regular skill kit.

### Party and personal stories

Select **Party & gear** during deployment to see the roster, goals and shared equipment. Press **P** or open **? → Party & gear** to inspect the party during combat. You can only change equipment before battle or back at the guild.

For a first personal story, keep Ren beside Vale, pass to Vale and use **Brace**. Win the rescue, recruit Iri or choose the guide, then build or keep the salvage. Open **Party** on the day at home and look for the star beside Vale. Answer his question about his brother’s shield. Either answer makes the buckler available to the whole party. Your reply is permanent.

| Companion | Field goal | Keepsake |
| --- | --- | --- |
| Vale | Brace beside an ally | Buckler reduces melee damage by 1 |
| Nell | Use Overload or operate a control | Coil adds 1 damage from high ground |
| Iri | Treat another ally | Satchel extends tonic range by 2 |
| Orla | Fire Flare from at least three tiles away | Fletching ignores brush cover |
| Fen | Use Skewer from two tiles away | Spearhead adds 1 damage at melee distance |
| Tess | Treat someone with 3 HP or less | Cordial fully restores HP with a tonic |
| Bram | Use Blast | Fuse adds 1 damage to attacks against marked targets |

Flare marks a group around the target. Skewer marks the target and hits a second enemy directly behind it for 2 damage. Blast marks the target and deals 1 damage to it and adjacent enemies. These techniques cost 2 AP and require an unmarked primary target.

Winning together makes a companion a Comrade. Completing their goal in a victory makes them Trusted. Answering their question makes them a Confidant. A single mission can satisfy both field milestones. A loss or restart discards unconfirmed goals.

The survey lens and linen wrap are available immediately. Each person wears one item. Choosing a worn item transfers it. Select your equipped item to return it to the guild.

Forge’s **Party & personal stories** panel can enable this system in a campaign or standalone encounter. You can edit the request, question, answers and reactions. Combat goals, abilities and item effects are defined in the engine.

### Train the guild

After the rescue, Orla, Fen and Tess join the road mission. Bram joins after the road. With a guest guide you field six allies on the road and seven in each of the last two chapters. Recruiting Iri adds a medic and two extra tonics, bringing those deployments to seven and eight. Expand **Train Ren** during the day at home and again before each of the final two battles. Each victory earns Ren one job point. Spend a point to master the equipped job. Switching trained jobs is free outside combat. Only the equipped job’s mastery applies.

| Job | Training | Specialty | Mastery |
| --- | --- | --- | --- |
| Scout | Starting job | Mark an enemy for +2 on the next hit | Quickstep grants Ren +1 AP each round |
| Machinist | 2 guild days | Overload and remote lift operation | Hot wire raises Overload damage from 1 to 2 |
| Ranger | 1 guild day | +2 range and shots ignore brush | Longshot adds 1 damage from at least four tiles |
| Vanguard | Master Scout, then 1 day | Rally marks a foe and heals adjacent allies for 1 HP | Second wind heals 2 HP |
| Artificer | Master Machinist, then 2 days | Arc marks a foe and deals 1 damage to it and adjacent enemies. Operate lifts remotely | Cascade reaches enemies within two tiles of the target |
| Warden | Master Ranger, then 1 day | +2 range. Pin marks a foe and prevents movement for one enemy phase. It can still attack | Barbed shot adds 1 damage to Pin |

Choose an unmarked target for these abilities. Each costs 2 AP. For example, pin a melee fighter just outside striking distance, then use the rest of the squad to take the beacon.

In Forge, **Guild job training** applies across a campaign. The **Deployment** and **Mission story & guidance** controls belong to the selected encounter. Choose two to eight allies. Under **Mission story & guidance**, you can add a decision when the control opens or round two begins. Write both answers, select each battle effect and write the line recalled after victory and at the council. A standalone encounter uses the selected squad size without a recruitment step.

In **Train Ren**, equip a learned Scout, Machinist or Ranger discipline alongside a different primary job. They offer extended reach, remote lift operation or shots through brush. A deployed character who wins twice wearing the survey lens or linen wrap retains its benefit after returning the item. Check **Party & gear** for progress.

### Battlefield presentation

Ren carries a scout bow, machinist pistol, ranger longbow, vanguard blade, artificer coil gun or warden crossbow according to his job. On the road, look for Orla’s white ponytail, Fen’s red cape and lance, and Tess’s mint scarf and flask. Bram joins after the road with a purple cap and bombs. These weapons change automatically with the role and leave the keepsake slot free.

In Forge, choose a **Landscape** for a mission or tunnel contract. The moonlit aqueduct, sunken memorial, bell foundry and lantern channel use different pixel scenery and lighting. **Opening dialogue** appears during deployment where space permits and is always available in battle help. **Crossing dialogue** appears when the party operates the gate or lift, without interrupting play.

Use the speaker button beside the mission objective or open **?** to mute or enable sound effects. The player remembers the setting on the current device when browser storage is available. Sound starts with player input. Standalone exports include the scenery and synthesized effects and respect the system setting for reduced motion.

### Field dialogue

The battlefield stays visible during a conversation. Select **Next** or press Enter or Space to advance. **Skip** or Escape jumps past the current exchange. You keep the same action points and any items the event awarded. A saved battle resumes on the current line.

In Forge, open **Mission story & guidance → Field dialogue**. Choose a trigger, write two lines and select a speaker for each. An exchange can award one shared tonic. Triggers include each answer to a decision, the first successful hold, a patrol arrival and an interception. Interception takes priority if only part of a wave gets through. Each trigger fires once per battle, before victory.

### Enemy roles

Select an enemy to preview an attack. Select another to switch targets, or select the same enemy again to strike. Each enemy keeps its own health, facing, and mark. After the last ally waits, surviving enemies act in the order shown above the board.

| Enemy | HP | Behavior |
| --- | --- | --- |
| Rival | 4 | Closes in and attacks in melee. |
| Archer | 3 | Tries to stay three tiles away. Can shoot at two or three tiles. |
| Sentry | 5 | Defends its starting post, moving up to two tiles from it to attack in melee. |

### Explore a larger battlefield

[Play The Tideglass Narrows](http://127.0.0.1:4173/player/#preview-tideglass) for a temporary 30×24 mission with eight allies. Tap a companion or their name, then tap blue ground to deploy. The middle bridge is open from the start. Drain the sluice to open the side fords and power both lamps. Mark the watch to hold for two rounds or call the skiff for two extra tonics and hold for three. End each consecutive round with an ally on each lamp and no adjacent enemies. Tap the objective to find the sluice, then alternate between the lamps.

In Forge, select **Tideglass Narrows** to edit the standalone encounter. Under the hold objective, **Activate control before beacons count** makes a gate or lift mandatory. Mark its effect tiles and leave a path to the control from each start.

Open [The Split Weir](http://127.0.0.1:4173/player/#preview-large) for a temporary 20×16 battle. Head north from the southwest bank to the brass sluice. Draining the river opens two fords. The northern route leads straight toward the sentry. The southern route lets you approach from below. Escort the travelers and reach the northeast exit.

Drag to pan when zoomed in. Use the wheel or **− / +** to zoom, **Fit** to see the entire field and **Focus** to return to the acting unit. Fit keeps the overview through turn changes. Keyboard movement follows the cursor.

### Try a three-person battle

[Beacon Watch](http://127.0.0.1:4173/player/#preview-watch) and [Break the Watch](http://127.0.0.1:4173/player/#preview-rout) are temporary previews on a 16×12 ridge. The original campaign still starts with Ren and Vale.

Select **Vale** or **Nell**, then tap a blue starting tile to position that ally. Start battle and use **Wait** to pass from the leader to Vale and then Nell. Nell can shoot four tiles or use Overload to deal one damage and mark a target. Brush absorbs one point of ranged damage. Mud costs two AP to enter. Approach a ridge from stairs to climb for one AP.

In **Beacon Watch**, keep an ally on the gold beacon at the end of three consecutive rounds. An adjacent enemy or an empty beacon resets the count. Once all enemies fall, **Hold to win** completes the remaining rounds if an ally occupies the beacon. In **Break the Watch**, eliminating the last opponent wins immediately.

In Forge, load **Beacon Watch** or change **Deployment** on an existing map. Under **Abilities & objective**, choose **Victory**. Beacon missions use an exit tile and a duration of one to nine rounds. Elimination requires no exit. Both modes hide travelers and allow an optional control with marked effects.

### Creating an encounter

Set **Width** and **Height** independently from 8 through 32 and choose **Resize**. Coordinates stay fixed relative to the top-left grid cell. New ground is low. Before shrinking, clear any painted terrain, markers and effects beyond the new edges. Choose **The Split Weir · 20×16** to edit the example as a standalone project. Save your current draft before switching templates.

Start from **Blank map** or edit the campaign. Place a scout, rival, traveler, gate, and exit. Add up to one **archer** and one **sentry**. Tap a new tile to move that role or tap its current tile again to remove it. Under **effect**, mark ground tiles to flood away from the evacuation path. Set the victory rule and abilities, then playtest. Save draft stores one editable project in local browser storage. Export game downloads a standalone HTML player. **Keep this map only** turns the selection into a fixed-ability game. Save the full draft before isolating a map.

### Build the riverside district

In **Forge → District**, choose plot 1 or 2 and tap open low ground to move it. Choose the plot's production bonus, then select **Playtest construction**. This temporary campaign starts with one salvage after the rescue. A regular export starts with the reservoir. Older campaign drafts use the default plots.

In the campaign, recruit Iri or hire a guide, then select a plot on the map or in the panel. A building costs one salvage. The workshop supplies the foundry winch and adds one salvage per successful trade delivery. The bunkhouse unlocks a second landing on the Drowned Road. Either building also earns its plot's bonus. Plot 1 adds a tonic to every deployment and plot 2 adds one salvage per delivery in the default campaign.

The first building opens after training or gathering at home. Choose **Manage district** before the foundry or when back in Riverward after the council. Later construction finishes in order, one project per victory. The victory report shows what opens when you continue. The guild keeps enough salvage to establish the outpost and ferry. Gather extra supplies before the road to afford a second building sooner.

### Upgrade Riverward

Open **Forge → District → Playtest upgrades** to visit an established guild with both buildings, an open trade route and four salvage. This temporary preview uses the current plot bonuses and paths. In the campaign, choose **Manage district** or tap a building’s tile before the foundry or after the council.

**Lay paths** lets you tap grass to add or remove paving at no cost. Forge saves the initial layout with the project. Players can change their paths without editing the project. The main paths connecting the guild hall, bridge and building sites are automatic. Residents walk short stretches of the route.

Each upgrade costs two salvage. The workshop becomes a **Master forge** and the bunkhouse becomes a **Riverside inn**. An upgrade doubles that plot’s bonus. A tonic plot contributes two extra tonics, or a salvage plot contributes two extra salvage per delivery. The workshop’s own one-salvage bonus stays separate.

Upgrades join the construction queue. The building stays open while work proceeds. The delivery that finishes the job pays the previous rate, and the next outing gets the improved benefit. Supplies mark a waiting building, a timber frame marks active construction, and materials beside an open building mark renovations.

### Meet the people of Riverward

Open **Forge → District → Meet residents** for a temporary town with both shops, four salvage and the ferry branch. The same preview is available at `/player/#preview-life`. In a campaign, visit before departing for the foundry or after the council. Leave district editing first. Tap a resident, a speech bubble or a name below the map. **About town** reflects construction and council decisions. **Guild news** reflects deliveries and leadership. Forge’s **Residents and shop greetings** edits both names and opening lines.

| Resident | Purchase | Contract |
| --- | --- | --- |
| Mara, guild smith | Spring boots give the leader one extra AP on the opening turn. | Before the last bell rewards a shipment completed by the end of round seven. |
| Oren, ferry keeper | Ferry cordial adds one tonic at deployment. | All hands home requires both allies to finish the shipment with at least four HP each. |

Pack one purchase at a time. Each costs two salvage, reduced to one by an open workshop for Mara or bunkhouse for Oren. Shops preserve the salvage needed to open the route. A purchase survives retries and is spent on your next victory.

After opening the ferry branch, tap the hall or **Contracts**. Accept one request and release it before departure if you want to switch. Each pays two extra salvage on success. A missed goal leaves the ordinary delivery payment intact. The contract stays signed after defeat or retreat, and closes on a successful delivery. Check battle help to review terms and supplies.

### Explore the frontier

After the council ending, choose **Explore the river valley**. Build an outpost and ferry branch, then escort a shipment through the Lantern Tunnels. The first delivery opens a trade route. Further shipments change the terrain and bring salvage home.

For a shortcut, open **Valley** in Forge's campaign template and select **Preview valley from council ending**. This temporary preview starts with a workshop and two salvage. **Tunnels** lets you mark variable ground and set the seed. **Play tunnel contract** launches just the first encounter. See the [frontier playthrough record](docs/acceptance.md).

### Hand the guild to Iri

Recruit Iri after the rescue and train Ren as a machinist before the foundry. After the council vote, establish the outpost and ask Iri about training. She chooses machinery if the mill was restored and ferry work if the homes were drained. Training costs three days. Appointing her permanently retires Ren and preserves his record in the guild ledger.

In Forge, choose **Mentorship** to edit the mentor, unlock condition, duration, outcome mapping and dialogue. Preview either decision without changing your campaign save. When reversing the mapping, rewrite the replies to match the new story.

### Native game builds

- Linux desktop uses Rust, Tauri 2 and WebKitGTK 4.1 development packages. Run `pnpm desktop` to create a local executable under `src-tauri/target/release`.
- Android requires a compatible JDK and Android SDK 36. Set `JAVA_HOME` and `ANDROID_HOME`, then run `pnpm android` to create a debug APK under `android/app/build/outputs/apk/debug`.
- For iOS, build the web player, run `pnpm exec cap sync ios`, then open the iOS project in Xcode on macOS. Signing and distribution are not configured.

The native wrappers package the flagship game. Forge currently publishes browser games. Its template has four linked missions with a choice of order for the final pair. Custom maps can use escort, withdrawal, elimination or beacon objectives. The editor checks placements but cannot guarantee a route is solvable.

Start with the [project brief](docs/project-brief.md) for decisions and open questions. The [roadmap](docs/roadmap.md) describes the first playable build and how to get there.

## Documentation

| Document | What it covers |
| --- | --- |
| [Project charter](docs/charter.md) | Audience, scope and how to prioritize work |
| [Technical architecture](docs/architecture.md) | Simulation, Phaser, Angular, packages and saves |
| [Game design](docs/game-design.md) | Combat, jobs, recruitment, town building and generations |
| [World bible](docs/world-bible.md) | Author knowledge, playable peoples and proposed opening story |
| [Art direction](docs/art-direction.md) | Visual language, character proportions and first asset kit |
| [Studio specification](docs/studio.md) | Creating, editing, sharing and exporting games |
| [Multiplayer specification](docs/multiplayer.md) | Session authority, shared worlds and offline protection |
| [Release roadmap](docs/release-roadmap.md) | Next milestones for the game, engine and studio |
| [Development roadmap](docs/roadmap.md) | Vertical slices, acceptance criteria and release scope |
| [Contributor guide](CONTRIBUTING.md) | How to contribute during planning |

The product names are working titles. The [MIT License](LICENSE) covers Forge and the runtime. Games and artwork remain reserved. See [asset provenance](docs/provenance.md).
