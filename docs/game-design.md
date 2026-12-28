# The Inheritance of Stars — Game design

[Documentation index](../README.md)

## Campaign loop

Choose a contract at the guild, prepare people and supplies, travel, deploy, and fight. Bring recruits and salvage back to town. Let the next mission reflect a choice the player made at home. The [world bible](world-bible.md) describes the proposed story behind these encounters.

## Tactical combat

The game uses modern 2.5D environments and pixel art characters on an isometric square grid. All twelve combat features belong in the full design.

- Elevation and terrain affect movement and attacks. Facing matters for shields, flanking, and rear attacks.
- Individual initiative determines when a unit acts. Action points pay for movement, attacks, abilities, and interactions during that turn.
- Characters can change the battlefield by destroying cover, spreading fire, freezing water, or collapsing bridges. Weather and time of day affect visibility and combat.
- Allies can coordinate combination attacks and reactions. Leadership and morale influence fear, rallying, and surrender.
- Deployment zones, formations, reserves, and reinforcements support both small encounters and sieges involving multiple squads. Objectives can change during battle.

### Proposed first campaign

1. **Reservoir** — Deploy on two terraces. Preview turn order and spend action points to reach a gate, turn the wheel, or protect an evacuee. Opening the gate redirects water across the lower path. Once the last family crosses, the objective changes to withdrawal.
2. **Drowned road** — Rain limits visibility. A shield bearer holds a narrow crossing while a flanking ally sets up a coordinated attack. Preview the direction of protection before ending a turn.
3. **Foundry** — The lift brings reserves to the upper floor. A leader can rally a wavering crew. Use a later settlement siege to introduce command of multiple squads.

For a first rendering prototype, place directional pixel sprites in a 3D scene with an orthographic camera. Use the reservoir terraces to check whether players can distinguish overlapping units, tile heights, and facing on a phone. Fade obstructing scenery and show the selected destination and action cost before committing a move.

## World and exploration

The player builds one central settlement and establishes outposts and guild branches across a handcrafted world. A regional map connects destinations and supports strategic decisions about expeditions, trade routes, and faction activity. Players explore towns, wilderness, and important sites directly. Procedural frontier expeditions provide changing terrain, resources, and encounters.

### Proposed roles for each location

- **Home settlement** — Build districts, manage the guild roster, make council decisions, and decide where to expand.
- **Outposts** — Establish a physical foothold in the wilderness. Choose a purpose such as surveying ruins, gathering materials, or maintaining a safe route.
- **Guild branches** — Establish a presence in an existing community. Appoint a representative, recruit locally, and take contracts that reflect local needs and politics.

Keep named landmarks, settlements, and story clues fixed. Generate expeditions within marked frontier areas, using the region's terrain and history. Save each active expedition's layout and progress so returning to it preserves the player's discoveries.

### Proposed opening region

Use the river valley as the first region. Walk through the home settlement, then choose a route on the regional map. Clearing the drowned road opens a site for a survey outpost. Its scouts reveal an optional expedition into a changing network of flood tunnels. The memorial stays on the authored road so the player can always find the story clue.

Restoring the foundry gives the guild a reason to open a branch in a downstream ferry town. Its first contract asks the player to clear a route through the tunnels. Completing it connects the outpost to the ferry crews, who can then deliver salvage to the home workshop. The first campaign can demonstrate this with one outpost site, one branch opportunity, and one optional expedition.

In the studio, creators should be able to place fixed destinations, link routes, mark areas for generated expeditions, and specify which events open sites or change travel options.

## Jobs and professions

Characters can change jobs outside combat with training and preparation. All ten progression mechanics are part of the game's design.

- Characters develop base jobs into advanced specializations through branching skill trees. A primary job and a secondary job let them combine disciplines.
- Practicing with equipment can teach permanent abilities. Mentors can pass down techniques directly.
- Some jobs depend on traits unique to a species. Others are taught by particular cultures or organizations.
- Hidden and legendary jobs reward exploration and unusual achievements. New disciplines can emerge through experimentation, combinations of skills, or events in the world's history.
- Civilian professions develop alongside combat jobs. A guild member can keep working as a smith while training as a field medic.

### Proposed training rules

Learning a new job takes scheduled training. Show prerequisites, equipment needs, and the completion date before the player commits. Returning to a learned job takes a short practice session and a gear check during camp or settlement preparation. Characters retain prior mastery. Lock both job selections when battle starts.

The primary job determines equipment and the full action set. The secondary job contributes a limited selection of learned techniques. A permanent technique still requires any tools or physical traits needed to perform it.

### Proposed first campaign example

After the drowned road, a scout can train as a machinist using the recovered maintenance notes. Training takes two days while the smith prepares supplies. Before deploying to the foundry, the player equips a tool kit and keeps Scout as the secondary job. The character can spot a safe route to the lift controls and restart the machinery. The winch remains available to parties that leave immediately.

In the studio, let creators configure job prerequisites, training time, ability sources, and which skills carry over. Characters with fixed abilities should work without a training calendar or job selection screen.

## Calendar and generations

Travel, exploration, training, crafting, and construction take time on a shared calendar. Settlements, factions, and characters pursue their own goals as days and seasons pass. The campaign can span multiple generations of guild leadership.

### Proposed pacing

Show duration, arrival dates, and known deadlines before committing to an activity. Let independent groups work concurrently. If a crew starts a three-day workshop repair when the party leaves on a five-day expedition, the workshop is ready two days before the party returns. Pause for decisions that need the player's attention. Reading dialogue, planning a turn, and managing menus consume no calendar time.

Use ordinary days for expeditions and optional spans of years between major story chapters. Before a time jump, show who plans to retire, which projects will finish, and which unresolved commitments need a decision. Let the player choose a successor from family, apprentices, or trusted guild members. Preserve the town, branches, alliances, and guild records. Retired adventurers can become mentors whose skills outlive their time in the field.

For the opening campaign, demonstrate concurrent work and one visible response from another faction. A later chapter can introduce the first leadership transition. Studio creators should be able to set activity durations and choose whether their campaigns use aging and succession.

## Relationships and character autonomy

Players can create opportunities and influence relationships. Characters decide which bonds to pursue, maintain, or end according to their own preferences, goals, and shared history. This applies to guild members and residents alike.

- Friendships and rivalries affect battlefield cooperation, dialogue, and loyalty.
- Romance and marriage depend on mutual interest. Characters can decline a match or initiate one themselves.
- Households and descendants carry family histories, traits, and obligations across generations.
- Residents form and change relationships independently as the calendar advances, including while the guild is away.
- Mentors and apprentices choose whom to teach or learn from. Skills and traditions can pass between unrelated characters.
- Family alliances, rivalries, and merchant houses shape council politics and regional affairs.

### Proposed opening example

The player can introduce the rescued apprentice to the smith and fund a placement at the workshop. The apprentice wants to restore the ferry route, so they may choose to work with the boat crews instead. A conversation reveals why. With the smith, the apprentice learns to repair machinery. With the crews, they learn to navigate flooded terrain. Either path gives the guild a useful ally.

For the first campaign, show one choice like this and one relationship that changes while the party is away. Keep required missions playable regardless of any particular bond. In the studio, let creators define personal goals, opportunities to interact, and consequences for different decisions.

## Mortality and resurrection

The game supports incapacitation, temporary and permanent injuries, death in battle, rare resurrection with lasting consequences, and natural mortality through aging and illness. Players can configure injury and mortality rules when starting a campaign.

### Proposed default rules

At zero health, a character falls and can no longer act. Show how long allies have to stabilize them and what happens if that time runs out. A rescued character may need time to recover or sustain a lasting injury. If the character dies, play continues through the surviving guild. If the guild leader dies, the player chooses an interim successor immediately.

Resurrection requires a chance to reach the departed before their memories fully blend into the world's consciousness. A recovered fragment of Ascension machinery could offer a single attempt. Let the player learn the cost before committing it, and let the departed decide whether to return.

One possible cost is a shared memory. A returning scout remembers a hidden mountain pass but also remembers promising to bring a stranger's family home. Those memories stay with the scout, who may independently decide to honor the promise. Record the new commitment in the guild journal. Their return does not undo a succession or automatically restore their former office.

For the opening campaign, show how an injury changes deployment and how a reserve recruit can cover a recovery period. The studio should let creators set rescue windows, define recovery and death rules, and author exceptional ways to return with lasting effects.

## Town building

Town building is a core part of the first game. Players shape the layout, fund construction and upgrades, and influence local politics. Residents work, produce goods, form relationships, and develop needs. Story events change what can be built. The town in turn changes the guild's options in battle and the stories available to pursue.

### First playable district

The two sites each produce an extra tonic per deployment or one salvage per trade delivery. Forge assigns production to the ground, so choosing a site changes which benefit comes online first. See [Slice 7](roadmap.md#slice-7--build-the-riverside-district) for construction timing.

### Longer-term district design

The flood opens a rebuilding project on one small riverside grid. Keep the aqueduct and guild hall as landmarks. Let players lay paths, place and relocate buildings, and preview the effects of a location before spending salvage. For example, a workshop beside the mill can use water power to make extra parts. Place it beside the guild hall and the smith can train a recruit instead.

After the rescue, the guild has enough salvage for a workshop or a bunkhouse. The smith can supply a portable winch for the foundry mission. Housing displaced boat crews earns their help reaching a second landing on the drowned road. Both buildings remain available later. The original routes always work, even if players save their salvage.

At the next council meeting, the smiths and boat crews each ask for the first batch of pump parts. Repairing the mill improves production. Draining the lower district opens more building space. The group left waiting offers a follow-up contract. Residents remember who helped them, and their support shapes the next council proposal.

Advance production and town events as calendar days pass. A battle retry must never advance time or charge resources twice. Save the date, scheduled activities, layout, resident assignments, inventory, and council decisions with the campaign.
