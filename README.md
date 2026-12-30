# Site Styles

Build a website in Codex by picking one of **29 visual styles**.

[Browse the 42 live examples](https://himari-creates.github.io/site-styles/preview/) · [Download the skill](https://github.com/himari-creates/site-styles/releases/latest/download/site-styles.zip)

## 1. Install

Paste this into Codex.

```text
$skill-installer install https://github.com/himari-creates/site-styles/tree/main/site-styles
```

Or [download the ZIP](https://github.com/himari-creates/site-styles/releases/latest/download/site-styles.zip), unzip it and put the `site-styles` folder in `~/.agents/skills/`. [Restart Codex](https://developers.openai.com/codex/skills/) if the skill doesn’t appear.

## 2. Pick a number and ask

Open the [gallery](https://himari-creates.github.io/site-styles/preview/). Each site shows its style number. For **06 Blueprint**, try this in Codex.

```text
$site-styles use style 6 to build a treehouse designer. Let me change the roof and see the drawing update.
```

Swap in your own number and idea, or choose **View prompt** on any example to copy its brief.

[![Made by Codex gallery showing sites and their style numbers](docs/showcase/gallery.jpg)](https://himari-creates.github.io/site-styles/preview/)

[Examples by number and more prompts](docs/examples.md) · [Credits](docs/credits.md)

Building uses Node.js 22 or later. Visual checks use Chrome, Chromium or Edge.
