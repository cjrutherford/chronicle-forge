# Multiplayer and persistent worlds

## Desktop implementation

Run `pnpm build` and `pnpm start` in the repository, or use Node 24 and run `node serve.mjs` in the extracted release. The server listens at [the local address](http://127.0.0.1:4173/player/). It serves both the game and Forge. Refresh after a rebuild and restart the service to load changed combat rules. One server process owns its data directory. Set `PORT`, `HOST` and `RIVER_DATA` to override the defaults of 4173, 127.0.0.1 and .river.

Use a trusted private network for friends. Both players need the same server origin. The service provides plain HTTP and bearer seats. For remote use put it behind authenticated HTTPS access and keep the data directory outside any public file root. The built-in server has no public account management, rate limiting or abuse controls. Anyone reaching it can create rooms. Keep private seat files, room data and backups out of source control. Both seats have editing rights to the room’s single shared draft.

### Play and resume

**River leagues** is available on the hosted flagship. Choose a mode and give the invitation to one other person. The second player enters the invitation under **Join room**. Use separate profiles when testing on a shared computer. A saved seat resumes from the browser, or you can export its private file and import it on another client at the same origin. The in-game **Two players** button remains available for offline pass-and-play.

- **Shared campaign** runs all six core battles in order using the combat engine and a compact network grid. Copper commands Ren, Nell, Iri, Fen and Bram according to the active roster. Azure commands Vale, Orla and Tess. The game uses preset jobs, automatic deployment and a separate room save. The solo town, optional campaigns and progression remain local.
- **Warden hunt** gives each player two pieces. Cooperate to defeat the Warden. It moves or attacks after both sides have played. A defeated seat is skipped.
- **Duel** alternates one move or attack at a time. Both sides see the board. Defeat both opposing pieces to win.

The server checks the acting seat and current revision. One simultaneous action wins and the other client refreshes. The latest 80 actions are retained and the UI displays the most recent 12. Both players must agree to restart or close an occupied room. An invitation can be revoked before the second player joins. Turns have no timeout.

### The riverlands

A room contains two guild balances and a common region. Offer an alliance to unlock the mill and clinic. A trade moves supplies only after the recipient accepts and the sender releases them. A quay yields income after a match and for each elapsed 24 hours on returning, capped at seven days per catch-up. Mill levels reward victories. Clinic levels increase starting HP in subsequent skirmishes. Buildings persist through rematches. No automatic process spends an absent player's supplies or advances their turn.

### Collaborative editing

Use **Sync project** in Forge on the same server. Choose a saved seat. Publish sends a validated project with its base version. Pull opens a review before applying the remote draft. After an initial sync, independent edits to different missions can merge automatically in the review. Overlapping edits require a local or remote choice. Reordered arrays are reviewed together. Download copies before choosing if both versions should be retained. The service keeps the current draft and its revision. A published draft does not replace a running game.

### Backup and restore

For a consistent snapshot stop the server. From the release directory, use a new output filename and a new restore directory. In the repository the same utility is under `scripts/`.

```sh
node river-backup.mjs backup .river river-backup.copy
node river-backup.mjs restore river-backup.copy .river-recovered
RIVER_DATA=.river-recovered node serve.mjs
```

The backup contains private credentials. Restore only trusted snapshots. Restoring to a new directory leaves the original data available. Use the same server origin so browsers recognize saved seats.

## Longer-term design

The following goals extend beyond private two-player rooms. Public matchmaking, mod negotiation, multiplayer settlement simulation across multiple rooms and live document coediting remain open.



## Play modes

All five modes are planned engine capabilities. Creators can choose which modes to offer. A standalone single-player game remains playable offline.

| Mode | Proposed first experience |
| --- | --- |
| Local cooperative play | Two players share a device and take control when their units act |
| Online cooperative campaign | Players command separate squads in one guild and resume a shared save |
| Competitive tactical battles | Opposing players deploy squads under agreed roster and equipment rules |
| Asynchronous turns | Leave after acting and return later to review intervening actions and take the next turn |
| Persistent shared worlds | Independent guilds maintain outposts, trade, and influence a common region across sessions |

### Proposed multiplayer rules

Use one authoritative simulation per session. The local device owns an offline session. An online host or server checks commands, records accepted actions, and saves progress. Reconnecting players resume from a saved state and subsequent actions. Match gameplay rules, content versions, and gameplay mods before joining. Send each player only the information their side can see.

For the first cooperative encounter, split the reservoir squad between two players. One opens the sluice while the other escorts residents. Disconnect after the gate opens, then resume. Both players should see the same flooded tiles and evacuation progress, with the action cost applied once.

Prove shared control locally first, then reuse that encounter for online reconnection and asynchronous turns. Add competitive visibility rules before testing opposing squads.

### Persistent worlds

Players can run independent or shared guilds and build private or jointly governed settlements. Guilds negotiate treaties, trade through player markets, compete for territory, and cooperate on world events. Players can issue contracts, establish businesses, and organize events. Communities can host dedicated servers with configurable rules, permissions, and mods.

World time follows a hybrid model. Production, construction, travel, and regional events can continue while players are away. An absent player cannot suffer irreversible consequences. Permanent injury, death from combat or aging, forced succession, permanent loss of holdings, and binding personal story decisions wait for participation. Returning to the game must not automatically apply a backlog of those consequences.

### Proposed offline protection rules

Track which players a decision affects. Continue unrelated world activity and pause only the protected outcome. Present pending decisions, their stakes, and available responses when the player returns. Record decisions already committed before disconnect so reconnecting cannot undo them.

For example, raiders can blockade an absent player's survey outpost. Deliveries pause, allies can lift the blockade, and other guilds can reroute caravans. The outpost cannot be razed or permanently transferred while its owner is away. If the blockade persists, the returning player can organize relief or negotiate passage.

For a shared town, routine work can proceed under existing permissions. The governance rules still need to define who must participate before a jointly owned building can be demolished or territory ceded.

## Proposed recovery scenarios

| Situation | Expected behavior |
| --- | --- |
| Two clients claim the same turn | Accept one legal command and return the current turn to the other client |
| A reply is lost after the server opens the gate | A retry with the same command identifier returns the recorded result |
| A player resumes an asynchronous match | Show changes since their last turn without revealing hidden opponents |
| A gameplay mod differs | Identify the incompatible package before joining |
| A world advances through several winters | Summarize the elapsed time and pending choices without applying deferred deaths |

Keep studio collaboration separate from gameplay authority. Two writers may merge edits to a draft. Two players spending the last shared item require one ordered decision.

Before persistent play, settle who controls an absent player's squad, which decisions require co-owner consent, and how an inactive owner can delegate routine work.
