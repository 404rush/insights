<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/skyline-dark.svg"><img alt="A year of commits drawn as a night skyline" src="gallery/skyline-light.svg"></picture>
</p>

# Insights

Cards and games for your GitHub profile, drawn inside your own repo.

Most README cards are images from somebody else's free server. When that server is busy or gone, your profile shows broken images. This project gives you three ways out:

1. **50 things of its own**: 45 widgets, four games visitors can play, and a music box. The widgets are drawn by a GitHub Action in your repo or by a copy you host for free.
2. **10 ready workflows** for popular tools by other people, so those run in your repo too.
3. **A directory of 40 tools**, with how to run each one yourself.

**[Open the builder](https://404rush.github.io/insights/)**, type your username, pick what you like, and copy the code.

## Put it on your profile

**1.** In your profile repo (the one named after you), save this as `.github/workflows/insights.yml`:

```yaml
name: Insights
on:
  schedule:
    - cron: "17 0 * * *"
  workflow_dispatch:
permissions:
  contents: write
jobs:
  draw:
    runs-on: ubuntu-latest
    steps:
      - uses: 404rush/insights@main
        with:
          widgets: overview, streak, skyline
          timezone: Asia/Kolkata
```

**2.** Open the Actions tab, choose Insights, and press **Run workflow**.

**3.** Open the new `output` branch. Its README has the image code ready to paste. There is no token to make and no server to run.

GitHub pauses scheduled workflows in a public repo after 60 days without activity. If your cards stop changing, open the Actions tab and switch the workflow back on.

<details>
<summary>All the options</summary>

| Option | Default | What it does |
| --- | --- | --- |
| `user` | repo owner | Whose activity to draw |
| `widgets` | `all` | Names from the [gallery](docs/GALLERY.md), separated by commas |
| `theme-dark` | `tokyonight` | Shown to readers in dark mode |
| `theme-light` | `daylight` | Shown to readers in light mode |
| `timezone` | `UTC` | Used by the coding clock and for "today" |
| `hide-languages` | none | For example `HTML, Jupyter Notebook` |
| `branch` | `output` | Where the images go |
| `folder` | none | A folder inside that branch |
| `token` | built in | Only needed if you want a different token |

Themes: `tokyonight`, `daylight`, `github-dark`, `github-light`, `gruvbox`, `dracula`, `nord`, `gameboy`, `amber`.

Private work counts only if you turn on private contributions in your GitHub profile settings.

</details>

## The widgets

A few of the 45 are below, with a made-up developer. **[See all of them](docs/GALLERY.md).** They follow your light or dark setting, and stay still if your device asks for less motion.

<!-- gallery -->
<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/pet-dark.svg"><img alt="Repo pet" src="gallery/pet-light.svg" width="49%"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/character-dark.svg"><img alt="Character sheet" src="gallery/character-light.svg" width="49%"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/solar-dark.svg"><img alt="Solar system" src="gallery/solar-light.svg"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/gazette-dark.svg"><img alt="The Daily Commit" src="gallery/gazette-light.svg"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/vinyl-dark.svg"><img alt="Year on vinyl" src="gallery/vinyl-light.svg" width="49%"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/hive-dark.svg"><img alt="The hive" src="gallery/hive-light.svg" width="49%"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/garden-dark.svg"><img alt="Repo garden" src="gallery/garden-light.svg"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/overview-dark.svg"><img alt="Overview" src="gallery/overview-light.svg" width="49%"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/streak-dark.svg"><img alt="Streak" src="gallery/streak-light.svg" width="49%"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/trail-dark.svg"><img alt="Mountain trail" src="gallery/trail-light.svg"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/bingo-dark.svg"><img alt="Developer bingo" src="gallery/bingo-light.svg" width="49%"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/maze-dark.svg"><img alt="Daily maze" src="gallery/maze-light.svg" width="49%"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/pace-dark.svg"><img alt="Year against year" src="gallery/pace-light.svg"></picture>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="gallery/fireworks-dark.svg"><img alt="Fireworks" src="gallery/fireworks-light.svg"></picture>
</p>
<!-- /gallery -->

## Play right here

Pick a move. It opens an issue with the title filled in, a workflow plays your move, the bot answers, and the picture changes a few minutes later.

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/404rush/insights/output/play/four-dark.svg"><img alt="Four in a row, visitors against the bot" src="https://raw.githubusercontent.com/404rush/insights/output/play/four-light.svg" width="49%"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/404rush/insights/output/play/wall-dark.svg"><img alt="Pixel wall painted by visitors" src="https://raw.githubusercontent.com/404rush/insights/output/play/wall-light.svg" width="49%"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/404rush/insights/output/play/mines-dark.svg"><img alt="Bug sweeper, a shared field of ten bugs" src="https://raw.githubusercontent.com/404rush/insights/output/play/mines-light.svg" width="49%"></picture>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/404rush/insights/output/play/word-dark.svg"><img alt="Code word, guessed one letter at a time" src="https://raw.githubusercontent.com/404rush/insights/output/play/word-light.svg" width="49%"></picture>
</p>

**Four in a row:** drop in column
[1](https://github.com/404rush/insights/issues/new?title=four%3A%201),
[2](https://github.com/404rush/insights/issues/new?title=four%3A%202),
[3](https://github.com/404rush/insights/issues/new?title=four%3A%203),
[4](https://github.com/404rush/insights/issues/new?title=four%3A%204),
[5](https://github.com/404rush/insights/issues/new?title=four%3A%205),
[6](https://github.com/404rush/insights/issues/new?title=four%3A%206) or
[7](https://github.com/404rush/insights/issues/new?title=four%3A%207)

**Pixel wall:** [paint a square](https://github.com/404rush/insights/issues/new?title=wall%3A%2012%2C5%20blue). The title is `wall: column,row colour`.

**Bug sweeper:** [open a square](https://github.com/404rush/insights/issues/new?title=mines%3A%20e4) with `mines: e4`, or [flag one](https://github.com/404rush/insights/issues/new?title=mines%3A%20flag%20e4) with `mines: flag e4`.

**Code word:** [guess a letter](https://github.com/404rush/insights/issues/new?title=word%3A%20e) with `word: e`.

The [builder](https://404rush.github.io/insights/#play) lets you click a square instead of typing it. The answers sit in plain sight in the `output` branch, so no peeking.

To run the games on your own profile, fork this repo, tick **Issues** in the fork's settings, enable workflows in its Actions tab, and change `404rush` in the links. To switch them off, delete `.github/workflows/play.yml`.

## Host it instead

A host gives you fresh cards by link, with no workflow. Make a [classic token](https://github.com/settings/tokens/new?description=insights) with **no boxes ticked**, then deploy:

| Host | How |
| --- | --- |
| Vercel | [Deploy](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F404rush%2Finsights&env=GITHUB_TOKEN,ALLOWED_USERS) |
| Netlify | [Deploy](https://app.netlify.com/start/deploy?repository=https%3A%2F%2Fgithub.com%2F404rush%2Finsights) |
| Cloudflare Workers | [Deploy](https://deploy.workers.cloudflare.com/?url=https%3A%2F%2Fgithub.com%2F404rush%2Finsights), then `npx wrangler secret put GITHUB_TOKEN` |
| Render | [Deploy](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2F404rush%2Finsights) |
| Anything with Node 20 | `node scripts/build-site.js && GITHUB_TOKEN=... node bin/serve.js` |

Set `GITHUB_TOKEN` to the token and `ALLOWED_USERS` to your username, so other people cannot use up your hourly limit. Then link to a card:

```html
<img src="https://YOUR-APP/api/skyline?user=YOU&theme=nord&tz=Asia/Kolkata">
```

## Tools by other people

[`docs/DIRECTORY.md`](docs/DIRECTORY.md) lists 40 tools and says whether each runs in your repo, on a free host, or only by link. [`recipes/`](recipes) has a workflow for ten of them, written from each tool's own documentation. Copy a file, run it once, done.

Several workflows can share the `output` branch. The small [`publish`](publish/action.yml) step used by every recipe adds files and leaves the rest alone.

## Work on it

There is nothing to install. Every widget is a function that takes a profile and a theme and returns an SVG string, and the same code runs in the Action, on a host and in the builder.

```bash
node bin/insights.js --sample        # draw every widget into cards/
node --test                          # run the tests
npm run dev                          # builder at localhost:3000
```

To add a widget, write a function in [`src/widgets/toys.js`](src/widgets/toys.js), add one line to the list at the bottom, and run `npm run gallery`. To add a tool, edit [`catalog/catalog.json`](catalog/catalog.json) and run `npm run catalog`. New lines for the fortune cookie go in [`src/widgets/lines.js`](src/widgets/lines.js).

An example of a full profile page is in [`examples/404rush.md`](examples/404rush.md).

## Thanks

This started as a collection of other people's work and still points to it. [CREDITS.md](CREDITS.md) names everyone whose ideas, colours, font or tools are used here, with links.

MIT licence. Made by [Arush Giri](https://github.com/404rush).

﹏𓊝﹏
