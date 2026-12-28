import { hasRiverHost } from "../hosting";
import { openSync } from "./sync";
import {
  catalogue,
  checkEdition,
  sheets,
  type Sheet,
  applySheets,
} from "../../libs/project/release";
import { defaults as generationDefaults } from "../../libs/engine/generations";
import { saltSchool } from "../../libs/project/salt-school";
import {
  advanced,
  capstones,
  perks,
  talents,
  type Talent,
  paths as careerPaths,
} from "../../libs/engine/disciplines";
import { arts, type Art } from "../../libs/engine/arts";
import { peoples, trades, profiles } from "../../libs/engine/cast";
import { lastSignal } from "../../libs/project/siege";
import { jobs, type Job } from "../../libs/engine/jobs";
import saltRoad from "../../games/salt-road/campaign.json";
import { readProject, writeProject } from "../../libs/project/archive";
import {
  newStory,
  appendScene,
  addContract,
  History,
} from "../../libs/project/editor";
import { storyGraphIssue } from "../../libs/engine/story";
import {
  friends,
  members,
  items,
  storyIssue,
  type Friend,
} from "../../libs/engine/company";
import { splitWeir, beaconWatch } from "../../libs/project/weir";
import { residents } from "../../libs/engine/residents";
import type { ResidentId } from "../../libs/project";
import {
  defaultPlots,
  districtTiles,
  description,
  plotIssue,
  togglePath,
} from "../../libs/engine/district";
import { mentorshipIssue } from "../../libs/engine/mentorship";
import {
  expedition,
  initialRoute,
  regionIssue,
  regionTiles,
  variableGround,
} from "../../libs/engine/frontier";
import "@angular/compiler";
import { Component, ChangeDetectorRef, inject } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { mountBoard } from "../../libs/runtime/board";
import {
  blank,
  resizeMission,
  issue,
  terrain,
  type Mission,
  type Patrol,
  cast,
  sceneTriggers,
  type SceneTrigger,
  type Project,
} from "../../libs/project";
import campaign from "../../games/inheritance-of-stars/campaign.json";
declare const PLAYER_HTML: string;
@Component({
  selector: "forge-app",
  standalone: true,
  template: ` <header>
      <strong>✧ &nbsp; Chronicle Forge</strong>
      <div class="row">
        <button (click)="save()">Save draft</button
        ><button (click)="load()">Reopen</button
        ><button (click)="publish(true)">Playtest</button>
        @if (project.campaign && view === "Encounter") {
          <button (click)="publish(true, false, 'mill', false, false, true)">
            Play campaign
          </button>
        }
        <button class="primary" (click)="publish(false)">Export game</button>
      </div>
    </header>
    <section>
      <article>
        <div class="row">
          <button (click)="createStory()">New campaign</button
          ><button (click)="example()">The Salt Road</button
          ><button (click)="example(true)">Apprentices</button>
          <input
            hidden
            type="file"
            #file
            accept=".json"
            (change)="openProject(file)"
          />
          <button (click)="file.click()">Open project</button>
          <button (click)="download()">Download project</button>
          @if (network) {
            <button (click)="sync()">Sync project</button>
          }
          <button [disabled]="!history.canUndo" (click)="travel(false)">
            Undo
          </button>
          <button [disabled]="!history.canRedo" (click)="travel(true)">
            Redo
          </button>
        </div>
        <details class="edition">
          <summary>Release settings</summary>
          <p>
            Choose a PNG, JPEG or WebP emblem up to 2 MB. Forge embeds a copy up
            to 128 pixels across.
          </p>
          <label
            >Game emblem<input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              #badge
              (change)="attach(badge, true)"
          /></label>
          @if (project.edition?.emblem) {
            <img
              width="48"
              alt="Imported emblem"
              [src]="project.edition?.emblem"
            />
            <label
              >Artwork credit<input
                maxlength="240"
                [value]="project.edition?.credit ?? ''"
                (input)="credit($any($event.target).value)"
            /></label>
            <button (click)="clearEdition(true)">Remove emblem</button>
          }
          <p>
            Fill in the language tag and translated lines in the JSON file.
            Blank entries keep the original text.
          </p>
          <button (click)="strings()">Download text catalogue</button>
          <label
            >Translated catalogue<input
              type="file"
              accept=".json"
              #words
              (change)="attach(words, false)"
          /></label>
          @if (project.edition?.language) {
            <button (click)="clearEdition(false)">
              Remove {{ project.edition?.language }} translations
            </button>
          }
          <details>
            <summary>Replace bundled artwork</summary>
            <p>
              Keep the original frame layout. Use PNG or WebP up to 2 MB per
              sheet. Save large projects with Download project.
            </p>
            @for (entry of sheetOptions; track entry[0]) {
              <label
                >{{ entry[0] }} · {{ entry[1][0] }} × {{ entry[1][1] }}
                <input
                  type="file"
                  accept="image/webp,image/png"
                  #artFile
                  (change)="sheet(artFile, entry[0])"
              /></label>
              @if (hasSheet(entry[0])) {
                <button (click)="resetSheet(entry[0])">
                  Restore bundled {{ entry[0] }}
                </button>
              }
            }
          </details>
          <p>
            MIT covers the software. Bundled artwork and sample games remain
            reserved. Obtain permission before distributing them.
          </p>
          <output aria-live="polite">{{ report }}</output>
        </details>
        <small
          >Map editor &nbsp; / &nbsp;
          {{ project.campaign ? "Campaign" : "Fixed abilities" }}</small
        >
        @if (project.frontier) {
          <div class="row">
            @for (mode of modes; track mode) {
              <button [class.on]="view === mode" (click)="show(mode)">
                {{ mode }}
              </button>
            }
          </div>
        }
        <h1>
          {{
            view === "District"
              ? "Riverside district"
              : view === "Valley"
                ? "The Lantern Route"
                : view === "Tunnels"
                  ? "Tunnel survey"
                  : m.title || "Untitled"
          }}
        </h1>
        <div id="map"></div>
        @if (project.story; as story) {
          <nav class="story-map" aria-label="Story map">
            <div class="row">
              <h3>Story map</h3>
              <button
                (click)="publish(true, false, 'mill', false, false, true, true)"
              >
                Play from here
              </button>
            </div>
            <p>
              Pick a mission to edit it. Play from here follows one reachable
              route, carrying its flags and salvage.
            </p>
            @for (level of project.missions; track level.id; let n = $index) {
              <div class="route-row">
                <button
                  [class.on]="index === n"
                  [attr.aria-current]="index === n ? 'step' : null"
                  (click)="jump(n)"
                >
                  {{ n + 1 }} · {{ level.title }}
                </button>
                @for (link of story.nodes[level.id!].links; track $index) {
                  <span
                    >{{ link.label }} → {{ link.optional ? "Optional · " : ""
                    }}{{ destination(link.target)
                    }}{{ link.requires ? " · needs " + link.requires : ""
                    }}{{ link.flag ? " · grants " + link.flag : "" }}</span
                  >
                } @empty {
                  <small>Ending</small>
                }
              </div>
            }
          </nav>
        }

        @if (view === "District") {
          <div class="path-controls">
            <button
              (click)="paving = !paving; notice = ''"
              [attr.aria-pressed]="paving"
            >
              {{ paving ? "Finish paths" : "Lay paths" }}
            </button>
            <output aria-live="polite">{{
              notice ||
                (paving
                  ? "Tap grass to lay or lift a path. Main routes stay fixed."
                  : "Select a plot in the panel, then tap open ground to move it.")
            }}</output>
          </div>
        } @else if (view === "Mentorship") {
          <p>
            Iri trains at the survey outpost. Preview each council decision to
            see how it shapes her choice. Both previews begin with a trained
            Ren, Iri, a workshop and one completed delivery.
          </p>
        } @else if (view === "Valley") {
          <p>
            Red roof · Riverward / blue flag · outpost / ochre flag · ferry
            branch. Lay a continuous road along shared tile edges.
          </p>
        } @else if (view === "Tunnels") {
          <p>
            Tap clear ground to toggle variation. Mint tiles can change on each
            delivery. The playtest opens the first shipment.
          </p>
        } @else {
          <p>
            Choose a brush, then tap the grid. Mint outlines mark tiles affected
            by the control.
            {{
              m.objective === "hold"
                ? "The gold tile is the beacon."
                : m.objective === "rout"
                  ? "Defeat all enemies to win."
                  : "The gold circle is the exit."
            }}
          </p>
        }
        <div class="row">
          <button (click)="replace(false)">Blank map</button
          ><button (click)="replace(true)">Campaign template</button
          ><button (click)="replace(false, true)">
            The Split Weir · 20×16
          </button>
          <button (click)="siege()">The Last Signal · 16×12</button>
          <button (click)="replace(false, false, true)">
            Beacon Watch · 16×12
          </button>
          <button (click)="replace(false, false, false, true)">
            Tideglass Narrows · 30×24
          </button>
          @if (view === "Encounter") {
            <button (click)="isolate()">Keep this map only</button>
          }
        </div>
        @if (view !== "District") {
          <output aria-live="polite">{{ notice }}</output>
        }
      </article>
      <aside>
        @if (view === "District") {
          <small>Riverward · Two building sites</small>
          <h2>Plan the riverfront</h2>
          <p>
            Players choose a workshop or bunkhouse. Each site adds its own
            production bonus when construction finishes.
          </p>
          @for (plot of plots; track $index; let n = $index) {
            <button
              class="plot-choice"
              [attr.aria-pressed]="plotIndex === n"
              (click)="choosePlot(n)"
            >
              <strong>Plot {{ n + 1 }} · {{ coordinate(plot.tile) }}</strong>
              <small>{{ describe(plot.bonus) }}</small>
            </button>
          }
          <label
            >Plot {{ plotIndex + 1 }} production
            <select
              [value]="plots[plotIndex].bonus"
              (change)="bonus($any($event.target).value)"
            >
              <option value="tonic">Tonic per deployment</option>
              <option value="salvage">Salvage per delivery</option>
            </select>
          </label>
          <button (click)="publish(true)">Playtest construction</button>
          <button (click)="publish(true, false, 'mill', true)">
            Playtest upgrades
          </button>
          <details class="resident-editor">
            <summary>Residents and shop greetings</summary>
            @for (id of roles; track id) {
              <label
                >{{ id === "smith" ? "Guild smith" : "Ferry keeper" }}
                <input
                  maxlength="28"
                  [value]="book[id].name"
                  (input)="editResident(id, 'name', $any($event.target).value)"
                />
              </label>
              <label
                >Greeting
                <textarea
                  rows="3"
                  maxlength="340"
                  [value]="book[id].greeting"
                  (input)="
                    editResident(id, 'greeting', $any($event.target).value)
                  "
                ></textarea>
              </label>
            }
          </details>
          <button (click)="publish(true, false, 'homes', false, true)">
            Meet residents
          </button>
          @if (project.frontier) {
            <button (click)="publish(true, false, 'homes', false, 'quay')">
              Test district investments
            </button>
          }
          <output>{{ frontierError() }}</output>
        } @else if (view !== "Encounter" && project.frontier; as f) {
          @if (view === "Mentorship") {
            @if (project.mentorship; as plan) {
              <small>Guild succession</small>
              <details open>
                <summary>Household & succession</summary>
                @if (plan.generations; as rules) {
                  <p>
                    Vale and Nell make their own decisions. These rules apply to
                    ferry expeditions after the council.
                  </p>
                  <label
                    >Shared victories before moving in<input
                      type="number"
                      min="1"
                      max="30"
                      [value]="rules.shared"
                      (input)="rules.shared = +$any($event.target).value"
                  /></label>
                  <label
                    ><input
                      type="checkbox"
                      [checked]="rules.household"
                      (change)="rules.household = $any($event.target).checked"
                    />Both want to share a home</label
                  >
                  <label
                    ><input
                      type="checkbox"
                      [checked]="rules.inherit"
                      (change)="rules.inherit = $any($event.target).checked"
                    />Kestrel inherits Iri’s field technique</label
                  >
                  <label
                    >When Vale or Nell falls<select
                      [value]="rules.mode"
                      (change)="rules.mode = $any($event.target).value"
                    >
                      <option value="safe">Recover after battle</option>
                      <option value="injury">
                        Rest while a reserve serves
                      </option>
                      <option value="mortal">Rescue or permanent loss</option>
                    </select></label
                  >
                  @if (rules.mode !== "safe") {
                    <label
                      >Recovery days<input
                        type="number"
                        min="1"
                        max="30"
                        [value]="rules.recovery"
                        (input)="rules.recovery = +$any($event.target).value"
                    /></label>
                  }
                  @if (rules.mode === "mortal") {
                    <label
                      >Shard cost in salvage<input
                        type="number"
                        min="1"
                        max="30"
                        [value]="rules.cost"
                        (input)="rules.cost = +$any($event.target).value"
                    /></label>
                    <label
                      >Who wants to return<select
                        [value]="rules.willing"
                        (change)="rules.willing = $any($event.target).value"
                      >
                        <option value="guard">Vale only</option>
                        <option value="gunner">Nell only</option>
                        <option value="both">Both</option>
                        <option value="neither">Neither</option>
                      </select></label
                    >
                    <p>
                      One invitation per game. Refusal still spends the shard.
                      This preview begins with Vale missing.
                    </p>
                  }
                  <button (click)="publish(true, true, 'generations')">
                    Preview generations
                  </button>
                  <button (click)="plan.generations = undefined">
                    Disable household rules
                  </button>
                } @else {
                  <button (click)="enableHousehold()">
                    Add household rules
                  </button>
                }
              </details>
              <h2>Iri’s apprenticeship</h2>
              <label
                >Mentor<select
                  [value]="plan.mentor"
                  (change)="plan.mentor = $any($event.target).value"
                >
                  <option value="Ren">Ren · trained machinist</option>
                  <option value="Guild smith">Guild smith · workshop</option>
                </select></label
              >
              <label
                >Available after<select
                  [value]="plan.prerequisite"
                  (change)="plan.prerequisite = $any($event.target).value"
                >
                  <option value="outpost">Survey outpost</option>
                  <option value="branch">Ferry branch</option>
                  <option value="delivery">First delivery</option>
                </select></label
              >
              <label
                >Training days<input
                  type="number"
                  min="1"
                  max="365"
                  [value]="plan.days"
                  (input)="plan.days = +$any($event.target).value"
              /></label>
              <label
                >Years to Kestrel’s succession<input
                  type="number"
                  min="1"
                  max="50"
                  [value]="plan.nextYears ?? ''"
                  (input)="
                    plan.nextYears =
                      $any($event.target).value === ''
                        ? undefined
                        : +$any($event.target).value
                  "
              /></label>
              <p>
                Leave blank to end succession with Iri. After leading one
                shipment, she may train a Reedkin ranger to take command.
              </p>
              <label
                >Machinery path follows<select
                  [value]="plan.machineryWhen"
                  (change)="plan.machineryWhen = $any($event.target).value"
                >
                  <option value="mill">Mill restored</option>
                  <option value="homes">Homes drained</option>
                </select></label
              >
              <p>
                The other council decision leads to ferry work. Match both
                replies to the chosen paths.
              </p>
              <label
                >Remote restart<textarea
                  rows="4"
                  [value]="plan.machinery"
                  (input)="plan.machinery = $any($event.target).value"
                ></textarea>
              </label>
              <label
                >Ferry pilot<textarea
                  rows="4"
                  [value]="plan.ferry"
                  (input)="plan.ferry = $any($event.target).value"
                ></textarea>
              </label>
              <output>{{ frontierError() }}</output>
              <button (click)="publish(true, true, 'mill')">
                Preview mill outcome
              </button>
              <button (click)="publish(true, true, 'homes')">
                Preview housing outcome
              </button>
              <button (click)="project.mentorship = undefined">
                Disable apprenticeship
              </button>
            } @else {
              <button (click)="enablePlan()">Add apprenticeship</button>
            }
          } @else {
            <small>Frontier contract</small>
            @if (view === "Valley") {
              <h2>Place sites & roads</h2>
              <div class="tools">
                @for (t of locations; track t) {
                  <button [class.on]="tool === t" (click)="tool = t">
                    {{ t }}
                  </button>
                }
              </div>
              <p>
                Move a site by placing it again. Tap a road twice to remove it.
                The campaign unlocks the region after the council vote.
              </p>
            } @else {
              <label
                >Season length in days<input
                  type="number"
                  min="1"
                  max="90"
                  [value]="f.seasonDays ?? ''"
                  (input)="
                    f.seasonDays =
                      $any($event.target).value === ''
                        ? undefined
                        : +$any($event.target).value
                  "
              /></label>
              <label
                >Supply order days<input
                  type="number"
                  min="1"
                  max="90"
                  [value]="f.craftDays ?? ''"
                  (input)="
                    f.craftDays =
                      $any($event.target).value === ''
                        ? undefined
                        : +$any($event.target).value
                  "
              /></label>
              <p>
                Leave blank to disable. Seasonal requests add one salvage. A
                completed building can supply one item while the guild travels.
              </p>
              @if (f.craftDays) {
                <details>
                  <summary>Supply recipes</summary>
                  <p>
                    A matching season shortens production by one day, to a
                    minimum of one day.
                  </p>
                  @for (id of roles; track id) {
                    <h3>
                      {{
                        id === "smith"
                          ? "Workshop · Spring boots"
                          : "Bunkhouse · Ferry cordial"
                      }}
                    </h3>
                    @if (f.recipes?.[id]; as order) {
                      <label
                        >Production days<input
                          type="number"
                          min="1"
                          max="90"
                          [value]="order.days"
                          (input)="order.days = +$any($event.target).value"
                      /></label>
                      <label
                        >Salvage cost<input
                          type="number"
                          min="0"
                          max="9"
                          [value]="order.cost"
                          (input)="order.cost = +$any($event.target).value"
                      /></label>
                      <label
                        >Fast season<select
                          [value]="order.season"
                          (change)="order.season = +$any($event.target).value"
                        >
                          @for (
                            name of [
                              "None",
                              "Floodrise",
                              "High sun",
                              "Harvest",
                              "Frost",
                            ];
                            track name
                          ) {
                            <option [value]="$index">{{ name }}</option>
                          }
                        </select></label
                      >
                      <button (click)="recipeFor(id, false)">
                        Use default recipe
                      </button>
                    } @else {
                      <button (click)="recipeFor(id, true)">
                        Customize recipe
                      </button>
                    }
                  }
                </details>
              }
              <label
                >Survey seed<input
                  type="number"
                  min="1"
                  max="2147483647"
                  [value]="f.seed"
                  (input)="f.seed = +$any($event.target).value; refresh()"
              /></label>
              <p>
                {{ f.variable.length }} variable tiles. Change the seed to see
                another layout.
              </p>
              <label
                >Contract name<input
                  [value]="f.tunnel.title"
                  (input)="f.tunnel.title = $any($event.target).value"
              /></label>
              <label
                >Opening dialogue<textarea
                  [value]="f.tunnel.dialogue"
                  (input)="f.tunnel.dialogue = $any($event.target).value"
                ></textarea>
              </label>
              <label
                >Crossing dialogue<input
                  maxlength="120"
                  [value]="f.tunnel.crossingLine || ''"
                  (input)="f.tunnel.crossingLine = $any($event.target).value"
                  placeholder="When the passage opens"
              /></label>
              <label
                >Landscape<select
                  [value]="f.tunnel.theme"
                  (change)="
                    f.tunnel.theme = +$any($event.target).value; refresh()
                  "
                >
                  <option value="0">Moonlit aqueduct</option>
                  <option value="1">Sunken memorial</option>
                  <option value="2">Bell foundry</option>
                  <option value="3">Lantern channel</option>
                  <option value="4">Violet belfry</option>
                </select></label
              >
            }
            <output>{{ frontierError() }}</output>
            <button (click)="publish(true, true)">
              Preview valley from council ending
            </button>
            <button (click)="publish(true)">Play tunnel contract</button>
          }
        } @else {
          <small>Encounter · {{ m.width ?? 8 }} × {{ m.height ?? 8 }}</small>
          <select
            aria-label="Encounter"
            [value]="index"
            (change)="
              index = +$any($event.target).value; selected = -1; refresh()
            "
          >
            @for (level of project.missions; track $index) {
              <option [value]="$index">
                {{ $index + 1 }} · {{ level.title }}
              </option>
            }
            @for (level of project.frontier?.contracts ?? []; track level.id) {
              <option [value]="project.missions.length + $index">
                Ferry · {{ level.title }}
              </option>
            }
            @for (level of project.errands ?? []; track level.id) {
              <option
                [value]="
                  project.missions.length +
                  (project.frontier?.contracts?.length ?? 0) +
                  $index
                "
              >
                Request · {{ level.title }}
              </option>
            }
            @for (level of project.marches ?? []; track level.id) {
              <option [value]="marchStart + $index">
                March · {{ level.title }}
              </option>
            }
          </select>
          @if (
            index >= project.missions.length &&
            index <
              project.missions.length +
                (project.frontier?.contracts?.length ?? 0)
          ) {
            <details open>
              <summary>Settlement conditions</summary>
              @if (m.charter; as c) {
                <label
                  >Required building<select
                    [value]="c.building"
                    (change)="c.building = $any($event.target).value"
                  >
                    <option>Workshop</option>
                    <option>Bunkhouse</option>
                  </select></label
                >
                <label
                  >Previous deliveries<input
                    type="number"
                    min="0"
                    max="99"
                    [value]="c.deliveries"
                    (input)="c.deliveries = +$any($event.target).value"
                /></label>
                <label
                  >Battle support<select
                    [value]="c.aid"
                    (change)="c.aid = $any($event.target).value"
                  >
                    <option value="tonic">Extra tonic</option>
                    <option value="boots">Extra opening AP</option>
                    <option value="assist">Adjacent assists</option>
                  </select></label
                >
                <label
                  ><input
                    type="checkbox"
                    [checked]="c.crane"
                    (change)="c.crane = $any($event.target).checked"
                  />Build the wharf crane on victory</label
                >
                <label
                  >Return to town<textarea
                    [value]="c.homecoming"
                    (input)="c.homecoming = $any($event.target).value"
                  ></textarea>
                </label>
                <button (click)="m.charter = undefined">
                  Remove conditions
                </button>
              } @else {
                <button (click)="addCharter()">Require a building</button>
              }
              <output>{{ frontierError() }}</output>
            </details>
          }
          @if (project.story; as story) {
            <details open>
              <summary>Campaign routes</summary>
              <label
                >Campaign title<input
                  [value]="project.title"
                  (input)="project.title = $any($event.target).value"
              /></label>
              <details>
                <summary>
                  Jobs & progression · {{ story.school ? "Training" : "Fixed" }}
                </summary>
                <label
                  ><input
                    type="checkbox"
                    [checked]="!!story.school"
                    (change)="setSchool($any($event.target).checked)"
                  />Train the leader between missions</label
                >
                @if (story.school; as school) {
                  <label
                    >JP per victory<input
                      type="number"
                      min="1"
                      max="5"
                      [value]="school.jp"
                      (input)="school.jp = +$any($event.target).value"
                  /></label>
                  <label
                    >Salvage to refund mastery<input
                      type="number"
                      min="0"
                      max="9"
                      [value]="school.respec"
                      (input)="school.respec = +$any($event.target).value"
                  /></label>
                  <p>
                    Choose available jobs. Include the starting job and each
                    advanced job’s prerequisite.
                  </p>
                  @for (job of jobList; track job[0]) {
                    <label
                      ><input
                        type="checkbox"
                        [checked]="school.jobs.includes(job[0])"
                        (change)="toggleJob(job[0])"
                      />{{ job[1].name }} · {{ job[1].style }}</label
                    >
                  }
                } @else {
                  <p>
                    The leader keeps the job selected in Abilities & objective.
                  </p>
                }
              </details>
              <details>
                <summary>Cast in deployment order</summary>
                @if (!story.profiles) {
                  <button (click)="addProfiles()">
                    Add character profiles
                  </button>
                }
                <datalist id="people">
                  @for (name of peoples; track name) {
                    <option [value]="name"></option>
                  }
                </datalist>
                @for (person of story.names; track $index) {
                  <label
                    >Slot {{ $index + 1
                    }}<input
                      [value]="person"
                      (input)="story.names[$index] = $any($event.target).value"
                  /></label>
                  @if (story.profiles?.[$index]; as profile) {
                    <label
                      >People<input
                        list="people"
                        [value]="profile.people"
                        (input)="profile.people = $any($event.target).value"
                    /></label>
                    <label
                      >Culture<input
                        [value]="profile.culture"
                        (input)="profile.culture = $any($event.target).value"
                    /></label>
                    <label
                      ><input
                        type="checkbox"
                        [checked]="profile.displaced"
                        (change)="
                          profile.displaced = $any($event.target).checked
                        "
                      />Displaced from another world</label
                    >
                    <label
                      >Starting equipment<select
                        [value]="profile.equipment ?? ''"
                        (change)="
                          profile.equipment =
                            $any($event.target).value || undefined
                        "
                      >
                        <option value="">None</option>
                        <option value="lens">Survey lens · +1 range</option>
                        <option value="wrap">Linen wrap · +1 healing</option>
                      </select></label
                    >
                    <label
                      >Permanent ability<select
                        [value]="profile.ability ?? ''"
                        (change)="
                          profile.ability =
                            $any($event.target).value || undefined
                        "
                      >
                        <option value="">None</option>
                        <option value="lens">Survey · +1 range</option>
                        <option value="wrap">Remedy · +1 healing</option>
                      </select></label
                    >
                    @if ($index >= 2) {
                      <label
                        ><input
                          type="checkbox"
                          [checked]="!!profile.reserve"
                          (change)="
                            profile.reserve = $any($event.target).checked
                          "
                        />Recruit from camp · keep outside starting
                        deployments</label
                      >
                    }
                    <label
                      >Camp trade<select
                        [value]="profile.trade ?? ''"
                        (change)="
                          profile.trade = $any($event.target).value || undefined
                        "
                      >
                        <option value="">No trade</option>
                        @for (trade of trades; track trade[0]) {
                          <option [value]="trade[0]">{{ trade[1] }}</option>
                        }
                      </select></label
                    >
                  }
                }
              </details>
              <div class="row">
                <button (click)="append(false)">Add next mission</button
                ><button (click)="append(true)">Duplicate as next</button>
                @if (index > 0) {
                  <button (click)="removeScene()">Delete mission</button>
                }
              </div>
              @if (node; as scene) {
                <label
                  >After victory<textarea
                    rows="3"
                    [value]="scene.scene ?? ''"
                    (input)="
                      scene.scene = $any($event.target).value.trim()
                        ? $any($event.target).value
                        : undefined
                    "
                    placeholder="What happens before the next choice?"
                  ></textarea>
                </label>
                <label
                  >Salvage reward<input
                    type="number"
                    min="0"
                    max="9"
                    [value]="scene.reward"
                    (input)="scene.reward = +$any($event.target).value"
                /></label>
                @if (!scene.links.length) {
                  <label
                    >Ending<textarea
                      [value]="scene.ending ?? ''"
                      (input)="scene.ending = $any($event.target).value"
                    ></textarea>
                  </label>
                }
                @for (link of scene.links; track $index) {
                  <fieldset>
                    <legend>Choice {{ $index + 1 }}</legend>
                    <label
                      >Button text<input
                        [value]="link.label"
                        (input)="link.label = $any($event.target).value"
                    /></label>
                    <label
                      >Destination<select
                        [value]="link.target"
                        (change)="link.target = $any($event.target).value"
                      >
                        @for (dest of project.missions; track dest.id) {
                          <option [value]="dest.id">{{ dest.title }}</option>
                        }
                      </select></label
                    >
                    <label
                      >Requires flag<input
                        [value]="link.requires ?? ''"
                        (input)="
                          link.requires =
                            $any($event.target).value.trim() || undefined
                        "
                    /></label>
                    <label
                      >Grants flag<input
                        [value]="link.flag ?? ''"
                        (input)="
                          link.flag =
                            $any($event.target).value.trim() || undefined
                        "
                    /></label>
                    <label
                      ><input
                        type="checkbox"
                        [checked]="!!link.optional"
                        (change)="link.optional = $any($event.target).checked"
                      />Optional contract</label
                    >
                    @if (!link.optional) {
                      <button (click)="contract($index)">
                        Add detour before destination
                      </button>
                    }
                    <button (click)="scene.links.splice($index, 1)">
                      Remove choice
                    </button>
                  </fieldset>
                }
                @if (project.missions.length > 1) {
                  <button (click)="linkScene()">Link existing mission</button>
                }
                <p>
                  Leave one route open without a required flag. A mission with
                  no choices ends the campaign.
                </p>
                @if (graphError(); as problem) {
                  <p role="alert">{{ problem }}</p>
                }
              }
            </details>
          }
          @if (
            !project.story && project.campaign && project.missions.length >= 4
          ) {
            <label
              ><input
                type="checkbox"
                [checked]="!!project.riverFork"
                (change)="project.riverFork = $any($event.target).checked"
              />Let players choose Foundry or Tideglass first</label
            >
          }
          @if (
            !project.story &&
            project.campaign &&
            project.missions[4]?.id === "salt-archive"
          ) {
            <button
              (click)="publish(true, false, 'mill', false, false, true, true)"
            >
              Play from The Salt Archive
            </button>
          }
          <div class="dimensions">
            <label
              >Width<input
                #cols
                type="number"
                min="8"
                max="32"
                [value]="m.width ?? 8"
            /></label>
            <label
              >Height<input
                #rows
                type="number"
                min="8"
                max="32"
                [value]="m.height ?? 8"
            /></label>
            <button (click)="resize(+cols.value, +rows.value)">Resize</button>
          </div>
          <small>8–32 per side · Drag to pan larger maps</small>
          <output aria-live="polite">{{ sizeError }}</output>
          <label
            >Name<input
              [value]="m.title"
              (input)="renameMission($any($event.target).value)"
          /></label>
          <details>
            <summary>Mission story & guidance</summary>
            <label
              >Before deployment<textarea
                [value]="m.briefing || ''"
                (input)="m.briefing = $any($event.target).value"
              ></textarea>
            </label>
            <label
              >Field instructions<textarea
                [value]="m.hint || ''"
                (input)="m.hint = $any($event.target).value"
              ></textarea>
            </label>
            <label
              >After victory<textarea
                [value]="m.aftermath || ''"
                (input)="m.aftermath = $any($event.target).value"
              ></textarea>
            </label>
            @if (m.decision; as scene) {
              <label
                >Decision trigger<select
                  [value]="scene.when"
                  (change)="scene.when = $any($event.target).value"
                >
                  <option value="control">When the control opens</option>
                  <option value="round">Round two</option>
                </select></label
              >
              <label
                >Decision prompt<textarea
                  [value]="scene.prompt"
                  (input)="scene.prompt = $any($event.target).value"
                ></textarea>
              </label>
              @for (choice of scene.choices; track $index) {
                <label
                  >Choice {{ $index + 1
                  }}<input
                    [value]="choice.label"
                    (input)="choice.label = $any($event.target).value"
                /></label>
                <label
                  >Battle effect<select
                    [value]="choice.effect"
                    (change)="choice.effect = $any($event.target).value"
                  >
                    <option value="mark">Mark enemies</option>
                    <option value="tonics">Add two tonics</option>
                    <option value="haste">Faster escort</option>
                  </select></label
                >
                @if (m.objective === "hold") {
                  <label
                    >Hold rounds after this answer
                    <input
                      type="number"
                      min="1"
                      max="9"
                      [placeholder]="m.holdRounds ?? 3"
                      [value]="choice.holdRounds ?? ''"
                      (input)="
                        choice.holdRounds =
                          $any($event.target).value === ''
                            ? undefined
                            : +$any($event.target).value
                      "
                    />
                  </label>
                }
                <label
                  >Aftermath<textarea
                    [value]="choice.echo"
                    (input)="choice.echo = $any($event.target).value"
                  ></textarea>
                </label>
              }
              <button (click)="toggleDecision()">Remove decision</button>
            } @else {
              <button (click)="toggleDecision()">Add field decision</button>
            }
            <h3>Field dialogue</h3>
            <p>
              Each exchange plays once. A blocked patrol takes priority over
              arrivals in the same round.
            </p>
            @for (s of m.exchanges; track $index) {
              <label
                >Trigger<select
                  [value]="s.when"
                  (change)="s.when = $any($event.target).value"
                >
                  @for (t of triggers; track t) {
                    <option [selected]="s.when === t" [value]="t">
                      {{ triggerLabels[t] }}
                    </option>
                  }
                </select></label
              >
              <label
                >Speaker<select
                  [value]="s.speaker"
                  (change)="s.speaker = $any($event.target).value"
                >
                  @for (name of speakers; track name) {
                    <option [selected]="s.speaker === name" [value]="name">
                      {{ name }}
                    </option>
                  }
                </select></label
              >
              <label
                >Line<textarea
                  [value]="s.line"
                  (input)="s.line = $any($event.target).value"
                ></textarea>
              </label>
              <label
                >Reply from<select
                  [value]="s.replyBy"
                  (change)="s.replyBy = $any($event.target).value"
                >
                  @for (name of speakers; track name) {
                    <option [selected]="s.replyBy === name" [value]="name">
                      {{ name }}
                    </option>
                  }
                </select></label
              >
              <label
                >Reply<textarea
                  [value]="s.reply"
                  (input)="s.reply = $any($event.target).value"
                ></textarea>
              </label>
              <label
                ><input
                  type="checkbox"
                  [checked]="s.tonic"
                  (change)="s.tonic = $any($event.target).checked"
                />Find a shared tonic</label
              >
              <button (click)="m.exchanges.splice($index, 1)">
                Remove exchange
              </button>
            }
            @if ((m.exchanges?.length ?? 0) < triggers.length) {
              <button (click)="addExchange()">Add exchange</button>
            }
          </details>
          <label
            >Opening dialogue<textarea
              [value]="m.dialogue"
              (input)="m.dialogue = $any($event.target).value"
            ></textarea>
          </label>
          <label
            >Crossing dialogue<input
              maxlength="120"
              [value]="m.crossingLine || ''"
              (input)="m.crossingLine = $any($event.target).value"
              placeholder="When the passage opens"
          /></label>
          <label
            >Landscape<select
              [value]="m.theme"
              (change)="m.theme = +$any($event.target).value; refresh()"
            >
              <option value="0">Moonlit aqueduct</option>
              <option value="1">Sunken memorial</option>
              <option value="2">Bell foundry</option>
              <option value="3">Lantern channel</option>
              <option value="4">Violet belfry</option>
            </select></label
          >

          <label
            >Deployment<select
              [value]="m.partySize ?? 2"
              (change)="m.partySize = +$any($event.target).value; refresh()"
            >
              @if (project.story; as story) {
                @for (n of [2, 3, 4, 5, 6, 7, 8]; track n) {
                  <option [value]="n">
                    {{ n }} · {{ story.names[n - 1] || "Unnamed" }}
                  </option>
                }
              } @else {
                <option value="2">Leader and Vale</option>
                <option value="3">Leader, Vale and Nell</option>
                <option value="4">4 · Add Iri as field medic</option>
                <option value="5">5 · Add Orla, lookout</option>
                <option value="6">6 · Add Fen, lancer</option>
                <option value="7">7 · Add Tess, apothecary</option>
                <option value="8">8 · Add Bram, sapper</option>
              }
            </select></label
          >
          @if (!project.story) {
            <details>
              <summary>Party & personal stories</summary>
              <label
                ><input
                  type="checkbox"
                  [checked]="!!project.company"
                  (change)="toggleCompany($any($event.target).checked)"
                />Companion talents, bonds and equipment</label
              >
              @if (project.company; as company) {
                <p>
                  Goals and keepsakes follow the companion throughout the game.
                  Players can equip one shared item per person before battle.
                </p>
                <label
                  >Companion<select
                    (change)="storyId = $any($event.target).value"
                  >
                    @for (id of friends; track id) {
                      <option [selected]="id === storyId" [value]="id">
                        {{ members[id].name }}
                      </option>
                    }
                  </select></label
                >
                <p>
                  {{ members[storyId].task }} · {{ items[storyId].name }} ·
                  {{ items[storyId].effect }}
                </p>
                @if (company[storyId]; as story) {
                  <label
                    >People and origin<input
                      [value]="story.origin ?? ''"
                      (input)="story.origin = $any($event.target).value"
                  /></label>
                  @for (
                    path of careers[storyId];
                    track $index;
                    let branch = $index
                  ) {
                    <label
                      >{{ path[0] }} · learned art<select
                        [value]="
                          story.lessons?.[branch] ?? lessons[storyId][branch]
                        "
                        (change)="teach(branch, $any($event.target).value)"
                      >
                        @for (a of artNames; track a) {
                          <option [value]="a">{{ a }}</option>
                        }
                      </select></label
                    >
                    <label
                      >{{ path[0] }} · veteran mastery<select
                        [value]="
                          story.capstones?.[branch] ??
                          capstones[storyId][branch]
                        "
                        (change)="
                          trainVeteran(branch, $any($event.target).value)
                        "
                      >
                        @for (t of talents; track t) {
                          @if (t !== path[1]) {
                            <option [value]="t">{{ perks[t] }}</option>
                          }
                        }
                      </select></label
                    >
                  }
                  <label
                    ><input
                      type="checkbox"
                      [checked]="project.borough !== false"
                      (change)="project.borough = $any($event.target).checked"
                    />Riverside ward, workers and trade</label
                  >
                  <label
                    >Story title<input
                      [value]="story.title"
                      (input)="story.title = $any($event.target).value"
                  /></label>
                  <label
                    >Request<textarea
                      [value]="story.request"
                      (input)="story.request = $any($event.target).value"
                    ></textarea>
                  </label>
                  <label
                    >After victory<textarea
                      [value]="story.question"
                      (input)="story.question = $any($event.target).value"
                    ></textarea>
                  </label>
                  @for (r of story.replies; track $index) {
                    <label
                      >Answer {{ $index + 1
                      }}<input
                        [value]="r.answer"
                        (input)="r.answer = $any($event.target).value"
                    /></label>
                    <label
                      >Response<textarea
                        [value]="r.response"
                        (input)="r.response = $any($event.target).value"
                      ></textarea>
                    </label>
                  }
                }
              }
            </details>
          }
          @if (project.campaign && !project.story) {
            <label
              ><input
                type="checkbox"
                [checked]="project.guildJobs"
                (change)="project.guildJobs = $any($event.target).checked"
              />Guild job training</label
            >
            <small
              >Job training enables prepared elemental arts and optional guild
              requests. Iri joins squads of four or more after recruitment. A
              guest guide leaves her slot empty.</small
            >
          }
          <label
            >AP per turn<input
              type="number"
              min="3"
              max="9"
              [value]="m.ap"
              (input)="m.ap = +$any($event.target).value"
          /></label>
          <details>
            <summary>Abilities & objective</summary>
            @if (!project.campaign || project.story) {
              <label
                >Leader job<select
                  [value]="project.fixedJob ?? 'scout'"
                  (change)="project.fixedJob = $any($event.target).value"
                >
                  @for (job of jobList; track job[0]) {
                    <option [value]="job[0]">{{ job[1].name }}</option>
                  }
                </select></label
              >
            }
            <label
              >Shot range<input
                type="number"
                min="1"
                max="6"
                [value]="m.reach"
                (input)="m.reach = +$any($event.target).value"
            /></label>
            <label
              >Shot damage<input
                type="number"
                min="1"
                max="6"
                [value]="m.attack"
                (input)="m.attack = +$any($event.target).value"
            /></label>
            <label
              >Basic attack AP<input
                type="number"
                min="1"
                [max]="m.ap"
                [value]="m.shotCost ?? 2"
                (input)="m.shotCost = +$any($event.target).value"
            /></label>
            <label
              >Basic attack shape<select
                [value]="m.shotShape ?? 'diamond'"
                (change)="m.shotShape = $any($event.target).value"
              >
                <option value="diamond">Diamond</option>
                <option value="line">Row or column</option>
              </select></label
            >
            <label
              >On hit<select
                [value]="m.shotStatus ?? 'none'"
                (change)="m.shotStatus = $any($event.target).value"
              >
                <option value="none">Damage only</option>
                <option value="pin">Pin for one phase</option>
                <option value="mark">Mark for next attack</option>
              </select></label
            >
            <label
              ><input
                type="checkbox"
                [checked]="!!m.supportStrike"
                (change)="m.supportStrike = $any($event.target).checked"
              />Assist · +1 damage with an ally beside the enemy</label
            >
            <label
              ><input
                type="checkbox"
                [checked]="m.tactics ?? index >= marchStart"
                (change)="m.tactics = $any($event.target).checked"
              />Overwatch, burning brush and enemy focus</label
            >
            @if (m.objective === "rout") {
              <label
                >Captain HP · leave blank for a normal rival<input
                  type="number"
                  min="4"
                  max="40"
                  [value]="m.captainHP ?? ''"
                  (change)="
                    m.captainHP = $any($event.target).value
                      ? +$any($event.target).value
                      : undefined
                  "
              /></label>
            }
            <label
              >Guard reaction after Brace<select
                [value]="m.braceTrigger ?? 'nearby'"
                (change)="m.braceTrigger = $any($event.target).value"
              >
                <option value="nearby">
                  Protect nearby allies and counter
                </option>
                <option value="self">Protect self and counter</option>
                <option value="block">
                  Protect nearby allies without countering
                </option>
              </select></label
            >
            <label
              ><input
                type="checkbox"
                [checked]="m.brushCover !== false"
                (change)="m.brushCover = $any($event.target).checked"
              />Brush reduces ranged damage by 1</label
            >
            <label
              >Enemy priority<select
                [value]="m.priority ?? 'balanced'"
                (change)="m.priority = $any($event.target).value"
              >
                <option value="balanced">Balanced</option>
                <option value="wounded">Wounded allies</option>
                <option value="leader">Squad leader</option>
                <option value="beacon">Contest beacons</option>
              </select></label
            >
            <label
              >Escort steps per turn<input
                type="number"
                min="1"
                max="6"
                [value]="m.evacuate"
                (input)="m.evacuate = +$any($event.target).value"
            /></label>
            <label
              >Victory<select
                [value]="m.objective || (m.withdraw ? 'both' : 'escort')"
                (change)="setVictory($any($event.target).value)"
              >
                <option value="both">Escort and withdraw</option>
                <option value="escort">Escort only</option>
                <option value="rout">Defeat all enemies</option>
                <option value="hold">Hold the beacon</option>
              </select></label
            >
            @if (m.objective === "rout") {
              <label
                ><input
                  type="checkbox"
                  [checked]="!!m.requiresControl"
                  (change)="
                    m.requiresControl = $any($event.target).checked; refresh()
                  "
                />Captain · 12 HP, shielded until control activation</label
              >
            }
            @if (m.objective === "hold") {
              <label
                ><input
                  type="checkbox"
                  [checked]="!!m.requiresControl"
                  (change)="
                    m.requiresControl = $any($event.target).checked; refresh()
                  "
                />Activate control before beacons count</label
              >
              <label
                >Consecutive rounds<input
                  type="number"
                  min="1"
                  max="9"
                  [value]="m.holdRounds ?? 3"
                  (input)="m.holdRounds = +$any($event.target).value"
              /></label>
              <p>
                Place an exit as the beacon. End rounds on it with no adjacent
                enemies.
              </p>
            }
            @if (m.objective) {
              <p>
                Travelers are hidden. Controls are optional. If you place one,
                mark its effect tiles.
              </p>
            }
          </details>
          <h3>Terrain & placement</h3>
          @if (
            m.objective || m.patrols?.length || m.secondBeacon !== undefined
          ) {
            <details>
              <summary>Patrols and beacons</summary>
              <p>
                Choose a role and round, then select Patrol and tap clear
                ground. Round 1 starts on the field. Later entries can be
                intercepted. Tap a patrol again to remove it.
              </p>
              <label
                >Role<select
                  [value]="patrolRole"
                  (change)="patrolRole = $any($event.target).value"
                >
                  <option>Rival</option>
                  <option>Archer</option>
                  <option>Sentry</option>
                  <option>Pyromancer</option>
                  <option>Mender</option>
                </select></label
              >
              <label
                >Arrival round<input
                  type="number"
                  min="1"
                  max="9"
                  [value]="arrival"
                  (input)="arrival = +$any($event.target).value"
              /></label>
              <div class="tools">
                <button
                  [class.on]="brush === 'patrol'"
                  (click)="brush = 'patrol'"
                >
                  Patrol
                </button>
                @if (m.objective === "hold" || m.secondBeacon !== undefined) {
                  <button
                    [class.on]="brush === 'beacon B'"
                    (click)="brush = 'beacon B'"
                  >
                    Beacon B
                  </button>
                }
              </div>
              @if (m.objective === "hold") {
                <p>
                  The exit is A. Place B to require simultaneous control. Tap B
                  again to remove it.
                </p>
              }
              @for (p of m.patrols; track $index) {
                <button (click)="removePatrol(p.i)">
                  Remove R{{ p.round }} · {{ p.role }} · tile {{ p.i }}
                </button>
              }
            </details>
          }
          <p>
            Mud costs 2 AP. Brush reduces shot damage by 1. Stairs let units
            climb to high ground for 1 AP.
          </p>
          <div class="tools">
            @for (t of brushes; track t) {
              <button [class.on]="brush === t" (click)="brush = t">
                {{ t }}
              </button>
            }
          </div>
          <label
            >Control effect<select
              [value]="m.trigger"
              (change)="m.trigger = $any($event.target).value"
            >
              <option value="flood">Flood marked tiles</option>
              <option value="drain">Drain marked tiles</option>
              <option value="lift">Bridge the gap</option>
            </select></label
          >
          <p>
            Add an archer for ranged attacks or a sentry to defend a post. Tap
            the same tile again with that brush to remove it. Each unit needs
            separate ground. Landing is optional for a bunkhouse. Mark at least
            one effect tile per control. Choose the victory rule under Abilities
            & objective.
          </p>
          <output>{{ problem() }}</output>
        }
      </aside>
    </section>
    <dialog aria-label="Playtest" (cancel)="stop()" (close)="resetPreview()">
      <div class="playbar">
        <small>Playtest · Progress is temporary</small>
        <nav class="preview-sizes" aria-label="Preview size">
          @for (size of previewSizes; track size.id) {
            <button
              [class.on]="previewSize === size.id"
              [attr.aria-pressed]="previewSize === size.id"
              (click)="setPreviewSize(size.id)"
            >
              {{ size.label }}
            </button>
          }
        </nav>
        <button (click)="stop()">Back to editor</button>
      </div>
      <div class="preview-stage">
        <iframe
          #previewFrame
          title="Encounter preview"
          (load)="previewFrame.focus()"
        ></iframe>
      </div>
    </dialog>`,
  styles: [
    `
      dialog[aria-label="Playtest"] {
        width: min(96vw, 1280px);
        height: min(92vh, 900px);
        max-width: none;
        max-height: none;
        padding: 0;
        overflow: hidden;
      }
      dialog[aria-label="Playtest"] .playbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        flex-wrap: wrap;
        padding: 0.5rem 0.75rem;
      }
      .preview-sizes {
        display: flex;
        gap: 0.35rem;
        flex-wrap: wrap;
      }
      .preview-stage {
        flex: 1;
        min-height: 0;
        position: relative;
        overflow: hidden;
      }
      .preview-stage iframe {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 100%;
        height: 100%;
        transform: translate(-50%, -50%);
        border: 0;
      }
      .preview-sizes button {
        font-size: 13px;
        padding: 0.35rem;
      }
      @media (max-width: 640px) {
        dialog[aria-label="Playtest"] {
          width: 100vw;
          height: 100dvh;
          max-width: none;
          max-height: none;
        }
        dialog[aria-label="Playtest"] .playbar {
          justify-content: center;
        }
      }
    `,
  ],
})
class Forge {
  previewSizes = [
    { id: "fit", label: "Fit" },
    { id: "phone-portrait", label: "Phone portrait" },
    { id: "phone-landscape", label: "Phone landscape" },
    { id: "desktop", label: "Desktop" },
  ];
  previewSize = "fit";
  private previewObserver?: ResizeObserver;
  setPreviewSize(size: string) {
    this.previewSize = size;
    this.previewObserver?.disconnect();
    const stage = document.querySelector<HTMLElement>(".preview-stage")!;
    const frame = stage.querySelector("iframe")!;
    frame.removeAttribute("style");
    if (size === "fit") return;
    const [width, height] =
      size === "phone-portrait"
        ? [390, 844]
        : size === "phone-landscape"
          ? [844, 390]
          : [1280, 800];
    const fit = () => {
      const scale = Math.min(
        1,
        stage.clientWidth / width,
        stage.clientHeight / height,
      );
      Object.assign(frame.style, {
        width: width + "px",
        height: height + "px",
        transform: "translate(-50%, -50%) scale(" + scale + ")",
      });
    };
    this.previewObserver = new ResizeObserver(fit);
    this.previewObserver.observe(stage);
    fit();
  }
  resetPreview() {
    this.setPreviewSize("fit");
  }
  artNames = Object.keys(arts);
  talents = talents;
  capstones = capstones;
  perks = perks;
  trainVeteran(branch: number, talent: Talent) {
    const s = this.project.company![this.storyId];
    const pair = (s.capstones ??= [...capstones[this.storyId]]);
    pair[branch] = talent;
  }
  careers = careerPaths;
  lessons = advanced;
  teach(branch: number, art: Art) {
    const s = this.project.company![this.storyId];
    const pair = (s.lessons ??= [...advanced[this.storyId]]);
    pair[branch] = art;
  }
  friends = friends;
  members = members;
  items = items;
  storyId: Friend = "guard";
  savedCompany?: Project["company"];
  toggleCompany(enabled: boolean) {
    if (enabled)
      this.project.company =
        this.savedCompany ?? structuredClone(campaign.company);
    else {
      this.savedCompany = this.project.company;
      delete this.project.company;
    }
  }
  speakers = Object.keys(cast);
  triggers = Object.keys(sceneTriggers) as SceneTrigger[];
  triggerLabels = sceneTriggers;
  addExchange() {
    const when = this.triggers.find(
      (t) => !this.m.exchanges?.some((s) => s.when === t),
    );
    if (when)
      (this.m.exchanges ??= []).push({
        when,
        speaker: "Ren",
        line: "",
        replyBy: "Vale",
        reply: "",
      });
  }
  project = this.newCampaign();

  history = new History();
  private snapshot = this.project;
  private previous = JSON.stringify(this.project);
  private lastEdit: Element | null = null;
  ngDoCheck() {
    const json = JSON.stringify(this.project);
    if (this.previous === json) return;
    const focus = document.activeElement;
    if (this.snapshot === this.project) {
      if (
        !focus?.matches(
          "textarea,input[type=text],input:not([type]),input[type=number]",
        ) ||
        focus !== this.lastEdit
      )
        this.history.remember(JSON.parse(this.previous));
    } else this.history = new History();
    this.previous = json;
    this.snapshot = this.project;
    this.lastEdit = focus;
  }
  travel(redo: boolean) {
    this.project = this.history.move(this.project, redo);
    this.previous = JSON.stringify(this.project);
    this.snapshot = this.project;
    this.lastEdit = null;
    this.index = Math.min(
      this.index,
      this.project.missions.length +
        (this.project.frontier?.contracts?.length ?? 0) +
        (this.project.errands?.length ?? 0) +
        (this.project.marches?.length ?? 0) -
        1,
    );
    this.selected = -1;
    this.view = "Encounter";
    this.refresh();
  }
  get node() {
    return this.project.story?.nodes[this.m.id!];
  }
  renameMission(title: string) {
    const mission = this.m;
    for (const node of Object.values(this.project.story?.nodes ?? {})) {
      for (const link of node.links) {
        if (
          link.target === mission.id &&
          link.label === "Continue to " + mission.title
        )
          link.label = "Continue to " + title;
      }
    }
    mission.title = title;
  }
  destination(id: string) {
    return (
      this.project.missions.find((m) => m.id === id)?.title ?? "Missing mission"
    );
  }
  jump(index: number) {
    this.index = index;
    this.selected = -1;
    this.refresh();
  }
  contract(edge: number) {
    this.jump(addContract(this.project, this.index, edge));
  }
  graphError() {
    return this.project.story
      ? this.project.missions.reduce(
          (msg, m) => msg.replaceAll(m.id!, m.title),
          storyGraphIssue(
            this.project.missions,
            this.project.story,
            this.project.fixedJob,
          ),
        )
      : "";
  }
  removeScene() {
    if (
      !this.index ||
      !this.project.story ||
      !confirm("Remove this mission and its incoming choices?")
    )
      return;
    const nodes = this.project.story.nodes;
    const id = this.m.id!;
    delete nodes[id];
    for (const node of Object.values(nodes))
      node.links = node.links.filter((l) => l.target !== id);
    this.project.missions.splice(this.index, 1);
    this.index--;
    this.selected = -1;
    this.refresh();
  }
  linkScene() {
    const dest =
      this.project.missions[this.index + 1] ?? this.project.missions[0];
    this.node!.links.push({
      target: dest.id!,
      label: "Continue to " + dest.title,
    });
  }
  append(copy: boolean) {
    this.index = appendScene(this.project, this.index, copy);
    this.selected = -1;
    this.refresh();
  }
  example(training = false) {
    if (confirm("Replace unsaved edits with The Salt Road?"))
      this.install({
        ...(training
          ? saltSchool(saltRoad as Project)
          : (structuredClone(saltRoad) as Project)),
        id: crypto.randomUUID(),
      });
  }
  createStory() {
    if (confirm("Replace unsaved edits with a new campaign?"))
      this.install(newStory());
  }
  install(p: Project) {
    this.project = p;
    this.report = "";
    this.savedCompany = undefined;
    this.view = "Encounter";
    this.index = 0;
    this.selected = -1;
    this.refresh();
    this.notice = "Campaign ready.";
  }
  network =
    hasRiverHost();
  sync() {
    openSync(this.project, (next) => {
      this.install(next);
      this.change.markForCheck();
    });
  }
  async openProject(file: HTMLInputElement) {
    const source = file.files?.[0];
    file.value = "";
    if (!source) return;
    try {
      const text = await source.text();
      const p = readProject(text);
      if (confirm("Replace unsaved edits with " + p.title + "?")) {
        this.install(p);
        if (JSON.parse(text).archiveVersion !== 2)
          this.notice =
            "Opened an earlier project. Download project saves a version 2 copy.";
      }
    } catch (e) {
      this.notice = String(e);
    }
    this.change.markForCheck();
  }
  sheetOptions = Object.entries(sheets);
  async sheet(file: HTMLInputElement, id: string) {
    const src = file.files?.[0],
      project = this.project;
    file.value = "";
    if (!src) return;
    try {
      if (src.size > 2000000 || !["image/png", "image/webp"].includes(src.type))
        throw Error("Choose a PNG or WebP up to 2 MB.");
      const [width, height] = sheets[id as Sheet];
      const bitmap = await createImageBitmap(src);
      try {
        if (bitmap.width !== width || bitmap.height !== height)
          throw Error("Expected " + width + " × " + height + " pixels.");
        const c = document.createElement("canvas");
        c.width = width;
        c.height = height;
        c.getContext("2d")!.drawImage(bitmap, 0, 0);
        const data = c.toDataURL("image/webp", 0.96);
        const edition = {
          ...project.edition,
          art: { ...project.edition?.art, [id]: data },
        };
        checkEdition(edition);
        if (project === this.project) {
          project.edition = edition;
          this.report = "Replaced " + id + " for playtest and export.";
        }
      } finally {
        bitmap.close();
      }
    } catch (e) {
      this.report = String(e);
    }
    this.change.markForCheck();
  }
  hasSheet(key: string) {
    return !!this.project.edition?.art?.[key as Sheet];
  }
  resetSheet(key: string) {
    delete this.project.edition?.art?.[key as Sheet];
    this.report = "";
  }
  report = "";
  credit(value: string) {
    (this.project.edition ??= {}).credit = value;
  }
  clearEdition(image: boolean) {
    const e = this.project.edition!;
    if (image) {
      delete e.emblem;
      delete e.credit;
    } else {
      delete e.language;
      delete e.lines;
    }
    this.report = "";
  }
  strings() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(catalogue(this.project), null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "chronicle-text.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async attach(input: HTMLInputElement, image: boolean) {
    const file = input.files?.[0],
      project = this.project;
    input.value = "";
    if (!file) return;
    try {
      if (file.size > 2000000) throw Error("File exceeds 2 MB.");
      let patch;
      if (image) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
          throw Error("Select a PNG, JPEG or WebP.");
        const bitmap = await createImageBitmap(file);
        const c = document.createElement("canvas"),
          scale = Math.min(1, 128 / Math.max(bitmap.width, bitmap.height));
        c.width = Math.max(1, Math.round(bitmap.width * scale));
        c.height = Math.max(1, Math.round(bitmap.height * scale));
        c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
        bitmap.close();
        patch = { emblem: c.toDataURL(), credit: "" };
      } else {
        const { language, lines } = JSON.parse(await file.text());
        if (!language || !lines) throw Error("Missing language or lines.");
        patch = { language, lines };
      }
      if (project !== this.project) return;
      const edition = { ...project.edition, ...patch };
      checkEdition(edition);
      project.edition = edition;
      this.report = image ? "Emblem ready. Add a credit." : "Catalogue loaded.";
    } catch (err) {
      this.report = String(err);
    }
    this.change.markForCheck();
  }
  download() {
    try {
      this.identify();
      const text = writeProject(this.project);
      const a = document.createElement("a");
      a.download = "chronicle-project.json";
      a.href = URL.createObjectURL(
        new Blob([text], { type: "application/json" }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (e) {
      this.notice = String(e);
    }
  }
  newCampaign() {
    const p = structuredClone(campaign) as Project;
    p.id = crypto.randomUUID();
    return p;
  }
  index = 0;
  modes = ["Encounter", "District", "Valley", "Tunnels", "Mentorship"];
  view = "Encounter";
  locations = ["home", "outpost", "branch", "road"] as const;
  tool: (typeof this.locations)[number] = "road";
  get plots() {
    return this.project.plots ?? defaultPlots;
  }
  roles = ["smith", "keeper"] as const;
  get book() {
    return this.project.residents ?? residents;
  }
  editResident(id: ResidentId, field: "name" | "greeting", value: string) {
    this.project.residents ??= structuredClone(residents);
    this.project.residents[id][field] = value;
    this.notice = "";
  }
  plotIndex = 0;
  paving = false;
  describe = description;
  coordinate(i: number) {
    return String.fromCharCode(65 + (i % 8)) + (1 + Math.floor(i / 8));
  }
  choosePlot(n: number) {
    this.paving = false;
    this.plotIndex = n;
    this.notice = "";
    this.refresh();
  }
  bonus(bonus: "tonic" | "salvage") {
    this.project.plots = this.plots.map((p, n) =>
      n === this.plotIndex ? { ...p, bonus } : p,
    );
    this.notice = "";
  }
  show(mode: string) {
    this.paving = false;
    this.view = mode;
    this.selected = -1;
    this.notice = "";
    this.refresh();
  }
  enableHousehold() {
    this.project.mentorship!.generations = { ...generationDefaults };
  }
  enablePlan() {
    this.project.mentorship = structuredClone((campaign as Project).mentorship);
  }
  recipeFor(id: ResidentId, on: boolean) {
    const f = this.project.frontier!;
    f.recipes ??= {};
    if (on) f.recipes[id] = { days: f.craftDays ?? 2, cost: 0, season: 0 };
    else delete f.recipes[id];
  }
  addCharter() {
    this.m.charter = {
      building: "Workshop",
      deliveries: 0,
      aid: "tonic",
      crane: false,
      homecoming: "The ferry crew brings news of a safe crossing.",
    };
  }
  frontierError() {
    if (
      this.project.residents &&
      this.roles.some(
        (id) =>
          !this.book[id]?.name?.trim() || !this.book[id]?.greeting?.trim(),
      )
    )
      return "Give each Riverward resident a name and a greeting.";
    if (this.project.plots && plotIssue(this.plots))
      return plotIssue(this.plots);
    if (this.project.mentorship) {
      const error = mentorshipIssue(this.project.mentorship);
      if (error) return error;
    }
    return this.project.frontier ? regionIssue(this.project.frontier) : "";
  }

  get marchStart() {
    return (
      this.project.missions.length +
      (this.project.frontier?.contracts?.length ?? 0) +
      (this.project.errands?.length ?? 0)
    );
  }
  get m() {
    if (this.index >= this.marchStart && this.project.marches)
      return this.project.marches[this.index - this.marchStart];
    return (
      this.project.missions[this.index] ??
      this.project.frontier?.contracts?.[
        this.index - this.project.missions.length
      ] ??
      this.project.errands![
        this.index -
          this.project.missions.length -
          (this.project.frontier?.contracts?.length ?? 0)
      ]
    );
  }
  brushes = [
    ...terrain,
    "scout",
    "rival",
    "archer",
    "sentry",
    "traveler",
    "effect",
    "landing",
  ];
  brush = "low";
  arrival = 2;
  patrolRole: Patrol["role"] = "Rival";
  removePatrol(i: number) {
    this.m.patrols = this.m.patrols?.filter((p) => p.i !== i);
    if (!this.m.patrols?.length) delete this.m.patrols;
    this.refresh();
  }
  notice = "";
  selected = -1;
  change = inject(ChangeDetectorRef);
  draw!: ReturnType<typeof mountBoard>;
  problem() {
    return issue(this.m);
  }
  ngAfterViewInit() {
    this.draw = mountBoard(document.querySelector("#map")!, (i) =>
      this.paint(i),
    );
    this.refresh();
  }
  paint(i: number) {
    if (this.view === "District") {
      if (this.paving) {
        const current = this.project.paths ?? [];
        const next = togglePath(
          districtTiles([]),
          this.plots.map((p) => p.tile),
          current,
          i,
        );
        if (next === current)
          this.notice = "Choose open grass away from the main paths.";
        else {
          this.project.paths = next.length ? next : undefined;
          this.notice =
            next.length > current.length ? "Path laid." : "Path lifted.";
          this.refresh();
        }
        this.change.markForCheck();
        return;
      }
      const next = this.plots.map((p, n) =>
        n === this.plotIndex ? { ...p, tile: i } : p,
      );
      this.notice = plotIssue(next);
      if (!this.notice) {
        this.project.plots = next;
        this.project.paths = this.project.paths?.filter((p) => p !== i);
        this.refresh();
      }
      this.change.markForCheck();
      return;
    }
    const f = this.project.frontier;
    if (this.view === "Mentorship") return;
    if (f && this.view !== "Encounter") {
      this.notice = "";
      const toggle = (list: number[]) =>
        list.includes(i) ? list.filter((j) => j !== i) : [...list, i];
      if (this.view === "Valley") {
        if ([f.home, f.outpost, f.branch].includes(i)) {
          this.notice = "Choose an unoccupied tile.";
          return;
        }
        if (this.tool === "road") f.roads = toggle(f.roads);
        else {
          f[this.tool] = i;
          f.roads = f.roads.filter((j) => j !== i);
        }
      } else if (variableGround(f.tunnel, i)) f.variable = toggle(f.variable);
      else
        this.notice =
          "Choose open ground away from the control, crossing and units.";
      this.selected = i;
      this.refresh();
      this.change.markForCheck();
      return;
    }
    const b = this.brush,
      m = this.m;
    if (b === "patrol") {
      if (m.patrols?.some((p) => p.i === i)) this.removePatrol(i);
      else if (m.objective)
        (m.patrols ??= []).push({
          i,
          role: this.patrolRole,
          round: this.arrival,
        });
    } else if (b === "beacon B") {
      if (m.secondBeacon === i) delete m.secondBeacon;
      else if (m.objective === "hold") m.secondBeacon = i;
    } else if (b === "scout") m.spawn = i;
    else if (b === "rival") m.enemy = i;
    else if (b === "archer" || b === "sentry") {
      if (m[b] === i) delete m[b];
      else m[b] = i;
    } else if (b === "traveler") m.family = i;
    else if (b === "landing") m.landing = m.landing === i ? -1 : i;
    else if (b === "effect")
      m.changes = m.changes.includes(i)
        ? m.changes.filter((j) => j !== i)
        : [...m.changes, i];
    else {
      if (["gate", "lift", "exit"].includes(b))
        m.tiles = m.tiles.map((t) =>
          (b === "exit" ? t === "exit" : ["gate", "lift"].includes(t))
            ? "low"
            : t,
        );
      m.tiles[i] = b;
    }
    this.selected = i;
    this.notice = "";
    this.refresh();
    this.change.markForCheck();
  }
  toggleDecision() {
    if (this.m.decision) delete this.m.decision;
    else
      this.m.decision = {
        when: "round",
        prompt: "The patrol approaches. What is the order?",
        choices: [
          {
            label: "Signal the scouts",
            effect: "mark",
            echo: "The scouts return with news of the road.",
          },
          {
            label: "Open the supply chest",
            effect: "tonics",
            echo: "The wounded make it home.",
          },
        ],
      };
  }
  setVictory(value: string) {
    if (value !== "rout") delete this.m.captainHP;
    if (value !== "hold") {
      delete this.m.requiresControl;
      for (const c of this.m.decision?.choices ?? []) delete c.holdRounds;
    }
    if (value === "hold" || value === "rout") this.m.objective = value;
    else {
      delete this.m.objective;
      this.m.withdraw = value === "both";
    }
    this.refresh();
  }
  sizeError = "";
  resize(width: number, height: number) {
    this.sizeError = resizeMission(this.m, width, height);
    if (this.sizeError) return;
    this.selected = -1;
    this.notice = "Map resized. New tiles are low ground.";
    this.refresh();
  }
  refresh() {
    this.sizeError = "";
    if (this.view === "District") {
      const plots = this.plots.map((p) => p.tile);
      this.draw({
        tiles: districtTiles([]),
        settlement: {
          sites: [],
          plots,
          paths: this.project.paths ?? [],
          council: "",
        },
        theme: 0,
        plots,
        selected: plots[this.plotIndex],
        reachable: plots,
        units: [
          { i: 34, kind: "scout", active: true },
          { i: 35, kind: "apprentice", active: false },
        ],
      });
      return;
    }
    const f = this.project.frontier;
    if (f && (this.view === "Valley" || this.view === "Mentorship")) {
      this.draw({
        tiles: regionTiles(
          f,
          this.view === "Mentorship"
            ? { ...initialRoute(), outpost: true, branch: true, deliveries: 1 }
            : initialRoute(),
        ),
        theme: 0,
        selected: this.selected,
        reachable: [],
        units: [],
      });
      return;
    }
    const survey = f && this.view === "Tunnels" ? f : null;
    const m = survey ? expedition(survey, 0) : this.m;
    this.draw({
      width: m.width,
      height: m.height,
      tiles: m.tiles,
      theme: m.theme,
      reachable: survey ? survey.variable : m.changes,
      secondBeacon: m.secondBeacon,
      entries: m.patrols?.filter((p) => p.round > 1),
      selected: this.selected,
      units: [
        { i: m.spawn, kind: "scout", active: true },
        ...(m.patrols ?? [])
          .filter((p) => p.round === 1)
          .map((p) => ({
            i: p.i,
            kind: p.role === "Rival" ? "enemy" : p.role.toLowerCase(),
            active: false,
          })),
        { i: m.objective ? -1 : m.family, kind: "family", active: false },
        { i: m.enemy, kind: "enemy", active: false },
        { i: m.archer ?? -1, kind: "archer", active: false },
        { i: m.sentry ?? -1, kind: "sentry", active: false },
        { i: m.landing, kind: "guard", active: false },
      ].filter((u) => u.i >= 0),
    });
  }
  save() {
    try {
      this.identify();
      localStorage.setItem("forge-v1", JSON.stringify(this.project));
      this.notice = "Draft saved on this device.";
    } catch {
      this.notice = "Cannot save to local storage.";
    }
  }
  load() {
    try {
      const saved = localStorage.getItem("forge-v1");
      if (!saved) {
        this.notice = "No saved draft.";
        return;
      }
      this.savedCompany = undefined;
      this.project = JSON.parse(saved);
      this.view = "Encounter";
      this.index = 0;
      this.selected = -1;
      this.refresh();
      this.notice = "Draft loaded.";
    } catch {
      this.notice = "Cannot read draft.";
    }
  }
  peoples = peoples;
  trades = Object.entries(trades);
  addProfiles() {
    const story = this.project.story!;
    story.profiles = profiles(story.names);
  }
  setSchool(on: boolean) {
    if (on && !this.project.story!.profiles) this.addProfiles();
    this.project.story!.school = on
      ? { jp: 1, respec: 1, jobs: Object.keys(jobs) as Job[] }
      : undefined;
  }
  toggleJob(job: Job) {
    const school = this.project.story!.school!;
    school.jobs = school.jobs.includes(job)
      ? school.jobs.filter((j) => j !== job)
      : [...school.jobs, job];
  }
  jobList = Object.entries(jobs);
  siege() {
    if (!confirm("Replace unsaved edits with The Last Signal?")) return;
    const m = lastSignal();
    this.install({
      id: crypto.randomUUID(),
      version: 1,
      title: m.title,
      campaign: false,
      missions: [m],
    });
  }
  replace(full: boolean, large = false, watch = false, tide = false) {
    if (!confirm("Replace unsaved edits?")) return;
    this.savedCompany = undefined;
    if (full) this.project = this.newCampaign();
    else {
      const mission = tide
        ? (structuredClone(campaign.missions[3]) as Mission)
        : watch
          ? beaconWatch()
          : large
            ? splitWeir()
            : blank();
      this.project = {
        version: 1,
        campaign: false,
        company: tide ? campaign.company : undefined,
        title: tide || large || watch ? mission.title : "Crossing",
        missions: [mission],
      };
    }
    this.view = "Encounter";
    this.index = 0;
    this.selected = -1;
    this.refresh();
    this.notice = "";
  }
  isolate() {
    if (this.project.story) {
      const m = this.m;
      this.install({
        ...this.project,
        id: crypto.randomUUID(),
        title: m.title,
        missions: [m],
        story: {
          names: this.project.story.names,
          profiles: this.project.story.profiles,
          school: this.project.story.school,
          nodes: {
            [m.id!]: {
              scene: this.node!.scene,
              reward: this.node!.reward,
              ending: this.node!.ending ?? "Journey complete.",
              links: [],
            },
          },
        },
      });
      return;
    }
    this.project = {
      version: 1,
      campaign: false,
      title: this.m.title,
      fixedJob: this.project.fixedJob,
      company: this.project.company,
      missions: [this.m],
    };
    this.view = "Encounter";
    this.index = 0;
    this.refresh();
    this.notice = "Single encounter · jobs disabled.";
  }
  url = "";
  stop() {
    document.querySelector("dialog")!.close();
    this.resetPreview();
    document.querySelector("iframe")!.src = "about:blank";
    URL.revokeObjectURL(this.url);
  }
  identify() {
    this.project.id ??= crypto.randomUUID();
    for (const m of this.project.missions) m.id ??= crypto.randomUUID();
  }
  publish(
    preview: boolean,
    valley = false,
    ending: "mill" | "homes" | "generations" = "mill",
    upgrades = false,
    life: boolean | "quay" = false,
    wholeCampaign = false,
    fromHere = false,
  ) {
    const district = preview && this.view === "District";
    const succession =
      preview && this.view === "Mentorship" && this.project.mentorship;
    if (succession) valley = true;
    const survey = this.view !== "Encounter" && this.project.frontier;
    const error = this.frontierError();
    if (error && (!preview || survey || wholeCampaign)) {
      this.notice = error;
      return;
    }
    const mission = survey
      ? expedition(survey, 0)
      : this.index >= this.marchStart
        ? { tactics: true, ...this.m }
        : this.m;
    this.identify();
    const p: Project =
      (preview && !valley && !district && !wholeCampaign) ||
      !this.project.campaign
        ? {
            version: 1,
            campaign: false,
            id: this.project.id + "-" + (mission.id ?? "contract"),
            title: mission.title,
            edition: this.project.edition,
            fixedJob: this.project.fixedJob,
            company: this.project.company,
            missions: [mission],
          }
        : this.project;
    if (this.project.story && p !== this.project) {
      p.campaign = true;
      p.story = {
        names: this.project.story.names,
        profiles: this.project.story.profiles,
        school: this.project.story.school,
        nodes: {
          [mission.id!]: {
            scene: this.node!.scene,
            reward: this.node!.reward,
            ending: "Playtest complete.",
            links: [],
          },
        },
      };
    }
    if (!p.title.trim()) {
      this.notice = "Enter a campaign title.";
      return;
    }
    const invalidStory = p.story
      ? storyGraphIssue(p.missions, p.story, p.fixedJob)
      : storyIssue(p.company);
    if (invalidStory) {
      this.notice = this.graphError() || invalidStory;
      return;
    }
    for (const m of [
      ...p.missions,
      ...(p.errands ?? []),
      ...(p.marches ?? []),
    ]) {
      const error = issue(m);
      if (error) {
        this.notice = m.title + " · " + error;
        return;
      }
    }
    try {
      checkEdition(p.edition);
    } catch (e) {
      this.notice = String(e);
      return;
    }
    const started = performance.now();
    const source = applySheets(PLAYER_HTML, p.edition).replace(
      /(<script type="application\/json" id="data">)[\s\S]*?<\/script>/,
      (_, tag) =>
        tag + JSON.stringify(p).replaceAll("<", "\\u003c") + "</script>",
    );
    const url = URL.createObjectURL(
      new Blob([source], { type: "text/html;charset=utf-8" }),
    );
    this.notice = this.report =
      (new Blob([source]).size / 1048576).toFixed(2) +
      " MiB · " +
      p.missions.length +
      (p.missions.length === 1 ? " mission" : " missions") +
      " · assembled in " +
      Math.round(performance.now() - started) +
      " ms";
    if (preview) {
      this.url = url;
      document.querySelector("iframe")!.src =
        url +
        (fromHere
          ? p.story
            ? "#preview-node-" + mission.id
            : "#preview-archive"
          : life === "quay"
            ? "#preview-quay"
            : life
              ? "#preview-life"
              : upgrades
                ? "#preview-upgrades"
                : district
                  ? "#preview-district"
                  : succession
                    ? "#preview-" + ending
                    : valley
                      ? "#preview-valley"
                      : "#preview");
      document.querySelector("dialog")!.showModal();
    } else {
      const a = document.createElement("a");
      a.href = url;
      a.download = p.story
        ? "campaign.html"
        : p.campaign
          ? "inheritance.html"
          : "encounter.html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  }
}
bootstrapApplication(Forge);
