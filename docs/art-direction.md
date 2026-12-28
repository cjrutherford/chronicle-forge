# Art direction and asset guide

[Documentation index](../README.md)

The game uses modern 2.5D environments and pixel art characters on an isometric square grid.

## Characters and landscapes

Characters use detailed pixel art with moderately stylized proportions, larger heads, and equipment that reads clearly at battlefield scale. Anime-inspired portraits carry expressions and costume details into dialogue.

Use colorful storybook fantasy and painterly landscapes throughout the valley. Give the settlement a cozy atmosphere through warm windows, gardens, and busy workshops. Dark fantasy shapes the dangerous ruins, where ancient magitech still glows beneath weathered stone. Reserve cosmic surrealism for places where reality has fractured.

## Proposed visual reference scene

Follow the apprentice from a sunny market to the flooded aqueduct. In town, a copper wrench and a split yellow scarf identify them in a crowd. Underground, the scarf's shape and the wrench's broad jaw stay visible against blue machinery. When the fracture opens, the reflection of the aqueduct rises into an unfamiliar sky while the actual walkable tiles remain clear.

Start with a four-head-tall sprite as a proportion study. At normal phone zoom, check whether the player can tell which way the apprentice faces, distinguish a wrench from a sword, and recognize the same person after a job change. Use the same silhouette and equipment references in the studio preview and in play.

## Proposed first asset kit

| Asset | Authoring guidance | Review in play |
| --- | --- | --- |
| Apprentice | Begin with one 48 × 64 pixel frame, feet anchored at bottom center. Keep tool and scarf on separate layers. | Check identity in town and facing on a terrace |
| Shield bearer | Prototype four facing directions before expanding to diagonals | The protected edge should read without opening a menu |
| Reservoir | Two terrace heights, stairs, water, gate, wheel and a cutaway wall | An upper tile must not conceal a target below it |
| Feedback | Distinct shapes for movement, danger, selection and objectives | Check readability without relying on hue alone |

Keep editable layers and source attribution with the art. Export a sprite sheet and frame metadata with a stable pivot, direction, timing and action identifier. Use crisp pixel sampling for sprites. Align equipment to the same pivot across poses. Review a still frame, a walk cycle, and a gate interaction at phone and desktop sizes before producing a full wardrobe.

Camera rotation, final pixel density, and the number of directions remain open. A change to any of these can multiply the amount of animation work.

## Battle poses

The [pose sheet](../libs/runtime/art/poses.webp) uses original AI-generated variations on the existing party artwork. Each 128 × 128 frame faces right and mirrors for leftward movement. The four row pairs contain scout and rival, guard and archer, sentry and machinist, then apprentice and traveler. In each four-column block the first row holds two steps, anticipation and release. The second holds ability, hit, defeat and victory. Idle poses come from the original sheet. The ferryman still uses one frame during movement.

[Choreography](../libs/runtime/choreography.ts) defines frame offsets, pivots and contact times shared by the player and board. Keep the feet planted when testing a new weapon pose. Check both facings with a neighboring unit, especially on raised tiles. The battle save stores resolved game state and skips any unfinished animation on reload.

## Riverward

The original AI-generated [Riverward atlas](../libs/runtime/art/riverward.webp) contains nine transparent 240 × 240 cells. The top row is the guild hall, workshop and bunkhouse. The middle row is the watermill, Master forge and Riverside inn. The bottom row is the timber frame, supplies and cottage. The [settlement renderer](../libs/runtime/settlement.ts) anchors buildings at their foundations, sorts by ground position and reuses traveler walking poses for residents. Reduced motion keeps residents stationary and omits chimney smoke.

## Riverward residents

Mara and Oren share an original AI-generated character sheet, packaged as separate pairs of [portraits](../apps/player/art/neighbors.webp) and [map sprites](../libs/runtime/art/neighbors.webp). The smith is on the left and ferry keeper on the right. Their speech bubbles and portraits identify the same interaction. Reduced motion disables idle movement.
