# Directory

40 tools by other people, and how to run each one without relying on somebody else's server.

- **In your repo** means a GitHub Action draws the image and your own repo serves it.
- **On a free host** means the project ships the files to deploy your own copy there.
- **Public server** means you can use it by link alone, and it stops when that server stops.

The [weekly check](../.github/workflows/tool-check.yml) records which ones still answer in `tools/status.json` on the output branch.

## Stats and charts

| Tool | What it does | In your repo | On a free host | Public server |
| --- | --- | --- | --- | --- |
| [GitHub Stats Extended](https://github.com/stats-organization/github-stats-extended) | The kept-up successor to github-readme-stats: stats, languages, pins, WakaTime. | [Ready recipe](../recipes/stats.yml) | Vercel | No |
| [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats) | The original stats card. Its README now says it is no longer maintained and points to Stats Extended. | No | Vercel | Yes |
| [Profile Summary Cards](https://github.com/vn7n24fzkq/github-profile-summary-cards) | Five cards, including productive time of day and commits by language. | [Ready recipe](../recipes/summary.yml), needs a token | Vercel | Yes |
| [Metrics](https://github.com/lowlighter/metrics) | One large infographic with dozens of plugins, from habits to music. | [Ready recipe](../recipes/metrics.yml), needs a token | Vercel, Docker | No |
| [Streak Stats](https://github.com/DenverCoder1/github-readme-streak-stats) | Total contributions, current streak, longest streak. | [Ready recipe](../recipes/streak.yml) | Vercel, Heroku, Docker | Yes |
| [Activity Graph](https://github.com/Ashutosh00710/github-readme-activity-graph) | A 31 day contribution curve. The old vercel.app address has been retired. | [Ready recipe](../recipes/activity.yml) | Vercel, Cloudflare, Heroku | No |
| [User Statistician](https://github.com/cicirello/user-statistician) | A detailed table of stats plus a language chart, made only as an Action. | Yes, see its README | No | No |
| [GitHub Stats (jstrieb)](https://github.com/jstrieb/github-stats) | Overview and language cards that can count private repos without a third party. | Yes, see its README (needs a token) | No | No |

## Games and 3D

| Tool | What it does | In your repo | On a free host | Public server |
| --- | --- | --- | --- | --- |
| [Snake](https://github.com/Platane/snk) | A snake eats its way through your contribution graph. | [Ready recipe](../recipes/snake.yml) | No | No |
| [Arcade games](https://github.com/abozanona/pacman-contribution-graph) | Pac-Man, Breakout, Galaga, Tetris, Bomberman and more on your graph. It sends your username to its author's usage counter. | [Ready recipe](../recipes/arcade.yml) | No | No |
| [Breakout](https://github.com/cyprieng/github-breakout) | Breakout with your contributions as bricks and custom colours. | [Ready recipe](../recipes/breakout.yml) | No | No |
| [3D Contributions](https://github.com/yoshi389111/github-profile-3d-contrib) | An isometric calendar with seasonal and night themes. | [Ready recipe](../recipes/city3d.yml) | No | No |
| [gh skyline](https://github.com/github/gh-skyline) | GitHub's own command that turns your year into a printable 3D model. | Not needed | gh extension install github/gh-skyline | No |
| [Isometric Contributions](https://github.com/jasonlong/isometric-contributions) | A browser extension that shows any profile's graph in 3D. | Not needed | Browser extension | No |
| [Readme Chess](https://github.com/marcizhu/readme-chess) | A chess game in a README, played by visitors through issues. | Yes, see its README | No | No |
| [Connect Four profile](https://github.com/timburgan/timburgan) | A profile README that visitors play Connect Four on. | Yes, see its README | No | No |
| [Repo Visualizer](https://github.com/githubocto/repo-visualizer) | Draws a repo's files as a packed bubble diagram. | Yes, see its README | No | No |

## Badges and icons

| Tool | What it does | In your repo | On a free host | Public server |
| --- | --- | --- | --- | --- |
| [Profile Trophy](https://github.com/ryo-ma/github-profile-trophy) | Ranked trophies for commits, stars, followers and more. | [Ready recipe](../recipes/trophies.yml) | Vercel, Docker | Yes |
| [Shields](https://github.com/badges/shields) | The standard badge maker, for static text and live numbers. | No | Docker, Fly.io | Yes |
| [Skill Icons](https://github.com/tandpfun/skill-icons) | A neat row of icons for languages and tools. | No | Cloudflare | Yes |
| [Markdown Badges](https://github.com/Ileriayo/markdown-badges) | A long copy-paste list of Shields badges. | Not needed | Copy and paste | No |
| [Profile Views Counter](https://github.com/antonkomarev/github-profile-views-counter) | Counts visits to your profile. Counting needs a server, so an Action cannot do it. | No | No | Yes |
| [Moe Counter](https://github.com/journey-ad/Moe-Counter) | A visit counter with pixel and anime digits. | No | Docker | Yes |

## Banners and headers

| Tool | What it does | In your repo | On a free host | Public server |
| --- | --- | --- | --- | --- |
| [Readme Typing SVG](https://github.com/DenverCoder1/readme-typing-svg) | Text that types itself, line after line. | No | Heroku | Yes |
| [Capsule Render](https://github.com/kyechan99/capsule-render) | Wavy, animated banners for the top and bottom of a README. | No | No | Yes |
| [Readme Terminal](https://github.com/x0rzavi/github-readme-terminal) | Makes a GIF of an old PC booting into your stats. A Python library you script yourself. | Not needed | pip install github-readme-terminal | No |
| [Beautify GitHub Profile](https://github.com/rzashakeri/beautify-github-profile) | A showcase of dividers, animations and layouts. | Not needed | Copy and paste | No |

## Music, coding sites and feeds

| Tool | What it does | In your repo | On a free host | Public server |
| --- | --- | --- | --- | --- |
| [Spotify Profile](https://github.com/kittinan/spotify-github-profile) | What you are playing now, with cover art. | No | Docker | No |
| [Novatorem](https://github.com/novatorem/novatorem) | Another now-playing card. You must deploy your own copy to show your music. | No | Vercel, Heroku, Docker | No |
| [LeetCode Stats Card](https://github.com/JacobLinCool/LeetCode-Stats-Card) | Problems solved, ranking and a submission heatmap. | No | Cloudflare, Docker | Yes |
| [Codeforces Stats](https://github.com/RedHeadphone/codeforces-readme-stats) | Your Codeforces rating, rank and solved count. | No | Vercel | No |
| [Waka Readme](https://github.com/athul/waka-readme) | Weekly coding hours from WakaTime, written into your README as text. | Yes, see its README (needs a token) | No | No |
| [Waka Readme Stats](https://github.com/anmol098/waka-readme-stats) | A longer WakaTime report with commit habits. | Yes, see its README (needs a token) | No | No |
| [Blog Post Workflow](https://github.com/gautamkrishnar/blog-post-workflow) | Lists your latest posts or videos from any RSS feed. | Yes, see its README | No | No |
| [GitHub Activity Readme](https://github.com/jamesgeorge007/github-activity-readme) | Your last few GitHub events as a bullet list. | Yes, see its README | No | No |

## Jokes and quotes

| Tool | What it does | In your repo | On a free host | Public server |
| --- | --- | --- | --- | --- |
| [Readme Jokes](https://github.com/ABSphreak/readme-jokes) | A random programming joke on each load. | No | Vercel | Yes |
| [Readme Quotes](https://github.com/piyushsuthar/github-readme-quotes) | Random quotes from developers in several layouts. | No | Vercel | Yes |
| [Dev Humor](https://github.com/VPraharsha03/dev-humor) | Random programming humour cards. | No | Vercel | No |

## Builders and lists

| Tool | What it does | In your repo | On a free host | Public server |
| --- | --- | --- | --- | --- |
| [Profile README Generator](https://github.com/rahuldkjain/github-profile-readme-generator) | A form that writes a whole profile README for you. | Not needed | Web page | No |
| [Awesome Profile READMEs](https://github.com/abhisheknaiidu/awesome-github-profile-readme) | A gallery of profiles to borrow ideas from. | Not needed | Reading list | No |
