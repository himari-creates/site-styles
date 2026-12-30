# Site Styles

Site Styles gives Codex **29 visual kits** for building websites. Pick a style, describe a feeling or let Codex surprise you. Each kit supplies the type, materials and controls. Codex designs the site around what visitors come to do.

[Browse the examples](#browse-the-examples) · [Install](#install) · [Write a prompt](#write-a-prompt) · [Build by hand](#build-by-hand) · [Maintain the collection](#maintain-the-collection)

[![Made by Codex. A pixel sunset above eight of the sites in the local gallery.](docs/showcase/gallery.jpg)](#browse-the-examples)

## Browse the examples

After [cloning the repo](#install), open **[preview/index.html](preview/index.html)** in a browser. The top-level `index.html` opens the same gallery. All 42 sites load from disk. You can browse before installing the skill.

The first 29 sites show one build from every kit. Pick a picture to visit the site or select **View prompt** to read and copy its prompt. The CRT effect applies only to the gallery.

Try turning the globe in [Apogee](preview/sites/apogee/index.html) or making a two-ink poster in [Overprint](preview/sites/overprint/index.html).

<details>
<summary>All 42 examples by kit</summary>

GitHub shows the source for each link. Open the same file in your local copy to try it.

| Kit | Sites |
| --- | --- |
| 01 Impressionism | [Osier Lane](preview/sites/osier/index.html) · orchard visits<br>[Tansy Field](sites/made/tansy-field/index.html) · flower picking |
| 02 Phosphor | [Night Line](preview/sites/nightline/index.html) · late-night radio<br>[Apogee](preview/sites/apogee/index.html) · satellite simulator |
| 03 Mochi | [Crumb & Co.](preview/sites/crumb/index.html) · birthday cakes<br>[Lost Bears Office](sites/made/lost-bears-office/index.html) · lost toys |
| 04 Meniscus | [Dew](preview/sites/dew/index.html) · rainwater scents |
| 05 Faceplate | [Tapehead](preview/sites/tapehead/index.html) · cassette repairs<br>[Kite Radio](sites/made/kite-radio/index.html) · lighthouse radio |
| 06 Blueprint | [Plank](preview/sites/plank/index.html) · treehouse design |
| 07 Preprint | [Institute of Yawning](preview/sites/yawn/index.html) · yawn research |
| 08 Statute | [Kettle Street Commons](preview/sites/commons/index.html) · tool lending |
| 09 Broadsheet | [The Tidings](preview/sites/tidings/index.html) · island newspaper |
| 10 Dossier | [The Case of the Missing Trifle](preview/sites/lostcat/index.html) · village mystery |
| 11 Raster | [Harbour Mile](preview/sites/velo/index.html) · cycle race<br>[Overprint](preview/sites/overprint/index.html) · poster maker |
| 12 Folio | [Saffron Row](preview/sites/spice/index.html) · spice shop |
| 13 Console | [Hum](preview/sites/hum/index.html) · synth lessons |
| 14 Helpdesk | [Millbrook Pothole Office](preview/sites/potholes/index.html) · pothole reports |
| 15 Ledger | [Low Mill](preview/sites/grist/index.html) · working watermill |
| 16 Frutiger Aero | [Tidepool Aquarium](preview/sites/tidepool/index.html) · rock pool<br>[Long Meadow](sites/made/long-meadow/index.html) · campsite |
| 17 Crayon | [Wonky](preview/sites/wonky/index.html) · dog drawings<br>[Dungarees](sites/made/dungarees/index.html) · drawing club |
| 18 Gothic | [Lantern Walk](preview/sites/lantern/index.html) · ghost walk<br>[The Blackthorn Masque](sites/made/blackthorn-masque/index.html) · masked ball |
| 19 Pixel | [Lamp Keeper](preview/sites/keeper/index.html) · lighthouse game<br>[Spore Log](sites/made/spore-log/index.html) · mushroom journal |
| 20 Corkboard | [Third Floor](preview/sites/swapshop/index.html) · neighbourhood notices |
| 21 Airshow | [The Loop Sisters](preview/sites/loop/index.html) · wing walking |
| 22 Moss Garden | [Stillwater](preview/sites/stillwater/index.html) · garden baths |
| 23 Contraption | [The Breakfast Engine](preview/sites/breakfast/index.html) · chain reaction |
| 24 Contour | [The Long Fell](preview/sites/fell/index.html) · mountain trek |
| 25 Stained Glass | [Rosebery Voices](preview/sites/choir/index.html) · choir rehearsal<br>[Hazel End](sites/made/hazel-end/index.html) · cider orchard |
| 26 Prism | [Spectra](preview/sites/spectra/index.html) · light sculptures |
| 27 One Pencil | [Slow Lines](preview/sites/sketchwalk/index.html) · street sketching<br>[The Mending Table](sites/made/mending-table/index.html) · repair café |
| 28 Lunch | [Dumpling Bus](preview/sites/dumpling/index.html) · dumpling route<br>[Suds](sites/made/suds/index.html) · launderette |
| 29 Blocks | [Little Docks](preview/sites/cranes/index.html) · container port<br>[Crate Street](sites/made/crate-street/index.html) · night market |

</details>

### Explore the skill

| Open | Try this |
| --- | --- |
| [Kits](preview/index.html#kits) | Open a kit to try its type, materials and controls. |
| [Style board](site-styles/board/index.html) | Search for `wet`, `cosy` or `#12`. Open a print, then choose **See its parts** to try the controls. |
| [Layouts](site-styles/board/ui.html) | Try the same 42 layouts in different styles. Copy the HTML for one you like. |

<details>
<summary>Preview the kits, layouts and formats on GitHub</summary>

![The style board with a painted lily pond, a glowing sonar display and a toy hospital.](docs/showcase/board.jpg)

**A style** sets the material. The Lunch kit makes jelly buttons and a slider out of toast and butter.

![Lunch controls on a gingham tablecloth.](docs/showcase/kit-lunch.jpg)

**A layout** arranges part of a page. The same price list can sit on a blueprint or a sheet of newsprint.

![Twelve layouts rendered in different kits.](docs/showcase/layouts.jpg)

**A [format](site-styles/board/index.html#formats)** shapes the whole visit. A cutaway opens rooms. A globe turns to reveal places.

![The format board with a cutaway house, a globe and a bookshelf.](docs/showcase/formats.jpg)

</details>

## Install

You’ll need access to this private repo, Git, Codex and Node.js 22 or newer. The visual checker uses Chrome, Chromium or Edge. Copy only the inner [site-styles/](site-styles/) folder. If you set `CODEX_HOME`, use that directory in place of `~/.codex` below.

```sh
git clone https://github.com/himari-creates/site-styles.git
cd site-styles
```

**macOS or Linux**

```sh
mkdir -p ~/.codex/skills
cp -R site-styles ~/.codex/skills/
```

<details>
<summary>Windows PowerShell</summary>

```powershell
New-Item -ItemType Directory -Force "$HOME\.codex\skills"
Copy-Item -Recurse .\site-styles "$HOME\.codex\skills\"
```

</details>

Start a new Codex session and ask `$site-styles show me the board`.

<details>
<summary>Update an installed copy</summary>

Run `git pull --ff-only` from the cloned repository, then run the appropriate command below. Both mirror the skill folder and remove local edits there. Save any changes you want to keep first. Restart your Codex session afterwards.

```sh
rsync -a --delete site-styles/ ~/.codex/skills/site-styles/
```

```powershell
robocopy .\site-styles "$HOME\.codex\skills\site-styles" /MIR
```

</details>

## Write a prompt

Name the subject and one thing people should be able to do. Add a style or [format](site-styles/formats.md) if you have one in mind.

```text
$site-styles use style 12 for a tea importer. Let me compare two harvests.
$site-styles make a cosy repair café where I can choose a broken item and see what to bring.
$site-styles use Blueprint as a cutaway for a theatre. Open each room to meet the crew.
```

<details>
<summary>26 example prompts, one for each format</summary>

Copy a line into Codex and change the subject or the action. Add a kit number to choose the visual style.

- `$site-styles show a fairground as a Picture map. Let me pick a ride to see its height limit.`
- `$site-styles use a Zoom plane to explore a reef from the whole lagoon down to a single polyp.`
- `$site-styles build an Endless wall of gig posters. Open a poster to hear a short set.`
- `$site-styles make a Cutaway of a puppet theatre. Let me visit the prop room and work the lights.`
- `$site-styles use Walkabout for a sculpture trail. Let me follow the path between works.`
- `$site-styles make a Long descent through the ocean. Show what lives at each depth.`
- `$site-styles build a Working model of a canal lock. Let me raise a boat by operating the gates.`
- `$site-styles tell a Scroll story about an eclipse. Show the shadow moving across a town.`
- `$site-styles arrange field guides on a Shelf. Let me open a book and bookmark a species.`
- `$site-styles make a Desktop for a detective. Let me compare a map, a letter and a photo.`
- `$site-styles grow a Garden of cooking notes. Connect recipes that use the same herb.`
- `$site-styles use Branching passages for a cave rescue. Make each decision change the route.`
- `$site-styles plot rainfall as an Annotated chart. Let me inspect the storms behind each peak.`
- `$site-styles show a day at a bakery as a Comic strip. Open each panel for a recipe step.`
- `$site-styles use Recasting for a film archive. Switch between a timeline and a map without losing my selection.`
- `$site-styles build an Instrument that turns a row of coloured tiles into a melody.`
- `$site-styles create a Sound walk through a harbour. Fade between boats and market stalls as I move.`
- `$site-styles put radio stations on a Globe. Play the nearest station as I turn the earth.`
- `$site-styles draw a Family tree of apple varieties. Trace two apples to their shared ancestor.`
- `$site-styles make a Score for a string quartet. Let me listen to one part at a time.`
- `$site-styles build a Calendar of fruit seasons. Let me compare harvest dates across years.`
- `$site-styles make a Timetable for island ferries. Highlight connections I can catch.`
- `$site-styles use Correspondence to tell a mystery through letters. Let me trace each reply.`
- `$site-styles use Library address for a seed bank. Let me find a packet by its drawer number.`
- `$site-styles design a Partitioned poster for a festival. Give the headline act the most space.`
- `$site-styles build an Exploded drawing of a camera. Let me pull the lens apart and inspect each piece.`

</details>

Try the same kit with two different briefs. [Osier Lane](preview/sites/osier/) and [Tansy Field](sites/made/tansy-field/) both use Impressionism. One lets visitors reserve an orchard tree, the other lets them pick a bunch of flowers. The [gallery](preview/index.html) includes the original briefs for the first 29 sites and shorter starting prompts for the other examples.

<details>
<summary>Which examples need a server?</summary>

For the three optional server features below, run one command at a time from the repository root and open [localhost:3000](http://localhost:3000). Stop with Ctrl+C. No package install is needed.

| Example | Command | What changes |
| --- | --- | --- |
| Hazel End | `node sites/made/hazel-end/server.cjs` | Saturday bookings go to `visits.sqlite` (`BOOKINGS_DB`). Use Node.js 24+ for this demo. |
| The Mending Table | `node sites/made/mending-table/server.mjs` | Repair requests go to `items.jsonl` (`INBOX`). |
| Spore Log | `node sites/made/spore-log/server.mjs` | The shared journal uses `finds.json` (`SPORE_DB`). Opening the file directly uses a separate browser journal. |

Use sample data on a trusted network. These demo servers have no sign-in. Set `PORT` to change the port and use the listed environment variables for private data paths. Keep records out of Git. Kite Radio plays a bundled recording on local time and opens email drafts addressed to an example account.

</details>

## Build by hand

Codex normally handles these steps. To inspect the starter yourself, run from the repository root with a new or empty destination.

```sh
node site-styles/scripts/start.mjs --list cosy
node site-styles/scripts/start.mjs --formats
node site-styles/scripts/start.mjs 12 ../tea-shop --as "Cutaway"
```

Read the generated `KIT.md` for parts and `UI.md` for layout ideas. Replace the sample routes in `DESIGN.md`. Build in `index.html`, `site.css` and `site.js`, keeping the kit files intact. The starter supplies an empty page ready for your content.

```sh
node site-styles/scripts/look.mjs ../tea-shop
```

Inspect the printed screenshot paths and try the main interaction, Home, Back and reload. The checker samples phone, desktop and wide views. Exit codes are `0` for ready, `1` for findings and `2` for an incomplete check. Set `CHROME_PATH` if browser discovery fails.

An optional `node site-styles/scripts/review.mjs ../tea-shop` sends the screenshots and style references to a separate read-only Codex session. It requires the Codex CLI signed in with ChatGPT and allows two reviews per build.

## Maintain the collection

The [skill instructions](site-styles/SKILL.md) describe the build process. [Styles](site-styles/styles/) hold reusable materials and [board sites](site-styles/board/sites/) demonstrate them. The local gallery lives outside the installed skill.

### Add a gallery example

1. Put the finished site in `preview/sites/<slug>/`. Include its `index.html`, local assets, credits and licences. Leave out working notes, databases and visitor records.
2. Save a 960 × 600 JPEG as `preview/pics/run-<slug>.jpg`. Add its slug, title, style number and prompt to [catalog.js](preview/catalog.js). Link the site under its kit in the [examples list](#browse-the-examples). The 11 entries marked `legacy` use the existing [sites/made/](sites/made/) and [sites/previews/](sites/previews/) paths.
3. Run `node tests/test_gallery.cjs` with Chrome and `playwright-core` available. Check the site from disk, then refresh the gallery screenshot and counts here.

<details>
<summary>Add a style or refresh the board</summary>

1. Prepare an external folder named `NN-name` with an unused number. Reusing an existing name replaces its contents. Include `pin.md`, `design.md`, `material.css`, `style.css`, `cover.png` and the runnable site in `site/index.html` with relative assets. Include any custom scripts, textures, fonts and licences.
2. Follow [Mochi’s pin](site-styles/styles/03-mochi/pin.md) for search metadata and the 60–90 word “When it grows” section. Fill in the [design template](site-styles/design-template.md) with the actual fonts, colours, states and routes. [Shared parts](site-styles/kit/parts.json) can be extended with `extras.json`.
3. Import the bundle, build its sheet and refresh the layout picker. The commands below assume a new style numbered 30.

```sh
node tools/board.mjs "../finished sites/30-new-style"
node tools/sheets.mjs --shots 30
node tools/ui.mjs
node tests/test_starters.mjs
node tests/test_board.mjs
```

Use `node tools/board.mjs --wall` after editing pin text. Edit [formats.md](site-styles/formats.md) and [the illustrations](tools/wall.mjs) together. Keep the kit list and first example for each style in [catalog.js](preview/catalog.js) in the same order as the board. The [tests](tests/) use Chrome. The `.cjs` files also require `playwright-core`.

</details>

Design guides adapted from [Bergside’s Awesome Design Skills](https://github.com/bergside/awesome-design-skills). The [OpenAI mark](https://openai.com/brand/) belongs to OpenAI. See [third-party notices](site-styles/THIRD_PARTY.md) and the font licences alongside the assets.
