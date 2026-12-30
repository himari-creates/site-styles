# Site Styles

I built Site Styles because I kept getting the same website with different words. Now I can ask Codex for a feeling, pick one of **29 visual kits**, or let it surprise me. Each kit supplies the type, materials and working controls. Codex designs the site around what visitors come to do.

[Browse the examples](#browse-the-examples) · [Install](#install) · [Write a prompt](#write-a-prompt) · [Build by hand](#build-by-hand) · [Maintain the collection](#maintain-the-collection)

![The style board with a painted lily pond, a glowing sonar display and a toy hospital.](docs/showcase/board.jpg)

## Browse the examples

After [cloning the repo](#install), open these files in a browser. GitHub shows their source. You can explore without installing the skill.

| Open | Try this |
| --- | --- |
| [Example gallery](sites/index.html) | Visit 11 sites made with Codex. Pick a picture to open the site, its style name to explore the kit, or **Prompt** to copy a starting brief. |
| [Style board](site-styles/board/index.html) | Search for `wet`, `cosy` or `#12`. Open a print, then choose **See its parts** to try the controls. |
| [Layouts](site-styles/board/ui.html) | Try the same 42 layouts in different styles. Copy the HTML for one you like. |
| [Formats](site-styles/board/index.html#formats) | Drag one of 26 illustrated objects to see how a visitor could move through a site. Click it to copy a prompt. |

<details>
<summary>Preview the kits, layouts and formats on GitHub</summary>

**A style** sets the material. The Lunch kit makes jelly buttons and a slider out of toast and butter.

![Lunch controls on a gingham tablecloth.](docs/showcase/kit-lunch.jpg)

**A layout** arranges part of a page. The same price list can sit on a blueprint or a sheet of newsprint.

![Twelve layouts rendered in different kits.](docs/showcase/layouts.jpg)

**A format** shapes the whole visit. A cutaway opens rooms. A globe turns to reveal places.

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

[Kite Radio](sites/made/kite-radio/) turns style 5 into a lighthouse receiver. [Tansy Field](sites/made/tansy-field/) uses style 1 to let visitors pick a bunch of flowers. [Suds](sites/made/suds/) uses style 28 to show when each washing machine will finish. The [gallery](sites/index.html) pairs each example with a shortened prompt. Some sites have small hand edits, mostly to colours and the pages inside Suds.

<details>
<summary>Which examples need a server?</summary>

The gallery and all 11 sites open from disk. For the three server features below, run one command at a time from the repository root and open [localhost:3000](http://localhost:3000). Stop with Ctrl+C. No package install is needed.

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

The [skill instructions](site-styles/SKILL.md) describe the build process. [Styles](site-styles/styles/) hold reusable materials, [board sites](site-styles/board/sites/) demonstrate them, and [finished examples](sites/made/) live outside the installed skill.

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

Use `node tools/board.mjs --wall` after editing pin text. Edit [formats.md](site-styles/formats.md) and [the illustrations](tools/wall.mjs) together. When you add a finished example, put its site in `sites/made/`, add a 640 × 400 JPEG to `sites/previews/` and link both from `sites/index.html`. Run `node tests/test_gallery.cjs` to check the links, prompts and keyboard controls. The [tests](tests/) use Chrome. The `.cjs` files also require `playwright-core`.

</details>

Design guides adapted from [Bergside’s Awesome Design Skills](https://github.com/bergside/awesome-design-skills). See [third-party notices](site-styles/THIRD_PARTY.md) and the font licences alongside the assets.
