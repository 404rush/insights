To make every single widget run locally inside your 404rush/insights repository—eliminating external .vercel.app or third-party downtime—we can group all of them into two clean GitHub Actions workflows inside .github/workflows/.
(Note: Widgets like shields.io badges, skillicons.dev, capsule-render, and readme-typing-svg are stateless image generators that render on the fly without any database/API limits, so they don't need workflows. Everything that fetches your GitHub profile data, generates animations, or creates analytics charts is included below!)

Step 1: Add Your METRICS_TOKEN Secret (One-Time Setup)

Because lowlighter/metrics, github-profile-trophy, github-profile-summary-cards, and activity-graph need to read your cross-repository commits, stars, and private contributions:
1. Go to GitHub -> Settings -> Developer settings -> Personal access tokens -> Tokens (classic).
2. Click Generate new token (classic), check repo and read:user, and copy the token (ghp_...).
3. Go to 404rush/insights -> Settings -> Secrets and variables -> Actions -> New repository secret.
4. Name it METRICS_TOKEN, paste your token, and click Add secret.

Step 2: Workflow 1 — Animations & Mini-Games (.github/workflows/games.yml)

Create .github/workflows/games.yml in 404rush/insights. This builds your Contribution Snake (Light & Dark), Atari Breakout Game, and 3D Isometric Skyline (plus optional Pac-Man) and pushes them to your output branch:
yaml
name: Generate Contribution Games & 3D Skyline

on:
  schedule:
    - cron: "0 0 * * *"
  workflow_dispatch:
  push:
    branches:
      - main

permissions:
  contents: write

jobs:
  generate-games:
    runs-on: ubuntu-latest
    timeout-minutes: 15

    steps:
      # 1. Contribution Snake (Light & Dark)
      - name: Generate Contribution Snake
        uses: Platane/snk/svg-only@v3
        with:
          github_user_name: ${{ github.repository_owner }}
          outputs: |
            dist/github-contribution-grid-snake.svg
            dist/github-contribution-grid-snake-dark.svg?palette=github-dark

      # 2. Atari Breakout Contribution Game
      - name: Generate Breakout Contribution Game
        uses: KieranP/github-profile-breakout@v1
        with:
          github_user_name: ${{ github.repository_owner }}
          github_token: ${{ secrets.GITHUB_TOKEN }}
          output_path: dist/breakout.svg

      # 3. 3D Isometric Contribution Skyline
      - name: Generate 3D Isometric Skyline
        uses: yoshi389111/github-profile-3d-contrib@latest
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          USERNAME: ${{ github.repository_owner }}

      - name: Copy 3D SVG to dist
        run: |
          mkdir -p dist
          cp profile-3d-contrib/profile-night-rainbow.svg dist/profile-3d.svg

      # 4. Push all game SVGs to 'output' branch (keep_files preserves stats from Workflow 2)
      - name: Push games to output branch
        uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
          keep_files: true
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
Use code with caution.

Step 3: Workflow 2 — All Analytics, Trophies, Streak & Terminal Cards (.github/workflows/analytics.yml)

Create .github/workflows/analytics.yml in 404rush/insights. This generates all your data-driven cards locally into the exact same output branch:
• GitHub Trophies (trophy.svg)
• 31-Day Activity Graph (activity-graph.svg)
• Profile Summary Cards (profile-details.svg, repos-per-language.svg, most-commit-language.svg, stats.svg, productive-time.svg)
• Core Stats, Top Languages, Coding Habits & Terminal Card (metrics.svg & terminal.svg via lowlighter/metrics)
• GitHub Streak Stats (rendered locally via DenverCoder1/github-readme-streak-stats Docker container!)
yaml
name: Generate Self-Hosted Analytics & Cards

on:
  schedule:
    - cron: "0 */6 * * *"
  workflow_dispatch:
  push:
    branches:
      - main

permissions:
  contents: write

jobs:
  generate-analytics:
    runs-on: ubuntu-latest
    timeout-minutes: 20

    steps:
      - name: Prepare dist directory
        run: mkdir -p dist

      # 1. GitHub Profile Trophies
      - name: Generate Trophies SVG
        uses: ryo-ma/github-profile-trophy@master
        with:
          username: ${{ github.repository_owner }}
          output_path: dist/trophy.svg
          theme: tokyonight
          token: ${{ secrets.METRICS_TOKEN }}

      # 2. 31-Day Activity Graph
      - name: Generate Activity Graph SVG
        uses: maurodesouza/github-readme-activity-graph-action@v1
        with:
          username: ${{ github.repository_owner }}
          options: theme=tokyo-night&hide_border=true&area=true
          output_path: dist/activity-graph.svg
          token: ${{ secrets.METRICS_TOKEN }}

      # 3. GitHub Profile Summary Cards (5 Cards: Details, Stats, Repos/Lang, Commit Lang, Productive Time)
      - name: Generate Profile Summary Cards
        uses: vn7n24fzkq/github-profile-summary-cards@release
        env:
          GITHUB_TOKEN: ${{ secrets.METRICS_TOKEN }}
        with:
          USERNAME: ${{ github.repository_owner }}
          UTC_OFFSET: "5.5"
          THEME: tokyonight
          OUTPUT_PATH: dist/summary-cards

      # 4. Core Stats, Languages & Coding Habits (lowlighter/metrics)
      - name: Generate Full Metrics Card
        uses: lowlighter/metrics@latest
        with:
          user: ${{ github.repository_owner }}
          token: ${{ secrets.METRICS_TOKEN }}
          filename: dist/metrics.svg
          base: header, activity, community, repositories, metadata
          config_timezone: Asia/Kolkata
          plugin_languages: yes
          plugin_languages_limit: 8
          plugin_habits: yes
          plugin_habits_from: 200
          plugin_habits_charts: yes

      # 5. Live Terminal Window Card (lowlighter/metrics terminal template)
      - name: Generate Terminal Metrics Card
        uses: lowlighter/metrics@latest
        with:
          user: ${{ github.repository_owner }}
          token: ${{ secrets.METRICS_TOKEN }}
          filename: dist/terminal.svg
          template: terminal
          base: header, activity, repositories
          config_timezone: Asia/Kolkata

      # 6. Self-Hosted GitHub Streak Stats (runs official PHP generator locally via Docker)
      - name: Generate Streak Stats SVG
        run: |
          docker run -d --name streak -p 8080:80 -e TOKEN=${{ secrets.METRICS_TOKEN }} denvercoder1/github-readme-streak-stats:latest
          sleep 5
          curl -s "http://localhost:8080/?user=${{ github.repository_owner }}&theme=tokyonight&hide_border=true" -o dist/streak.svg
          docker stop streak

      # 7. Push all analytics SVGs to 'output' branch
      - name: Push analytics to output branch
        uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
          keep_files: true
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
Use code with caution.

Step 4: How to Embed Every Self-Hosted SVG in README.md / FUN.md

Once both workflows run, every single SVG sits permanently in https://githubusercontent.com. Replace [HTTPS] with https:// and [DOT] with . in your markdown files:
• Snake (Dark): [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/github-contribution-grid-snake-dark.svg
• Snake (Light): [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/github-contribution-grid-snake.svg
• Atari Breakout: [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/breakout.svg
• 3D Skyline: [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/profile-3d.svg
• Trophies: [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/trophy.svg
• Activity Graph: [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/activity-graph.svg
• Streak Stats: [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/streak.svg
• Full Metrics (Stats + Langs + Habits): [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/metrics.svg
• Terminal Window: [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/terminal.svg
• Summary Cards (5 SVGs inside summary-cards/):
	• [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/summary-cards/profile-details.svg
	• [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/summary-cards/stats.svg
	• [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/summary-cards/repos-per-language.svg
	• [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/summary-cards/most-commit-language.svg
	• [HTTPS]raw[DOT]githubusercontent[DOT]com/404rush/insights/output/summary-cards/productive-time.svg
(Note: Notice keep_files: true is enabled in both workflows so games.yml and analytics.yml never overwrite each other's SVGs in the output branch!)
Would you like me to also rewrite your README.md and FUN.md files so every image tag points directly to these new self-hosted output/ SVG paths?
