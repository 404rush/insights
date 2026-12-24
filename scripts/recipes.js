// Builds recipes/*.yml. Each file works by itself: copy it to .github/workflows/ in your repo.
import { writeFileSync, mkdirSync } from 'node:fs';
const OWNER = '${{ github.repository_owner }}';
const recipes = {
  snake: ['Snake that eats your contributions', 'Platane/snk', '20 0 * * *', `      - uses: Platane/snk/svg-only@v3
        with:
          github_user_name: ${OWNER}
          outputs: |
            dist/snake.svg
            dist/snake-dark.svg?palette=github-dark`, ['snake.svg', 'snake-dark.svg']],
  arcade: ['Pac-Man, Breakout, Galaga and Tetris', 'abozanona/pacman-contribution-graph', '30 0 * * *', `      - uses: abozanona/pacman-contribution-graph@main
        with:
          github_user_name: ${OWNER}
          games: pacman,breakout,galaga,tetris`, ['pacman-contribution-graph.svg', 'pacman-contribution-graph-dark.svg']],
  breakout: ['Breakout with coloured bricks', 'cyprieng/github-breakout', '40 0 * * *', `      - uses: cyprieng/github-breakout@v1
        with:
          github_username: ${OWNER}
          output_path: dist`, ['light.svg', 'dark.svg']],
  city3d: ['3D contribution calendar', 'yoshi389111/github-profile-3d-contrib', '50 0 * * *', `      - uses: yoshi389111/github-profile-3d-contrib@latest
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
          USERNAME: ${OWNER}
      - run: mkdir -p dist && cp profile-3d-contrib/profile-green-animate.svg profile-3d-contrib/profile-night-rainbow.svg dist/`, ['profile-green-animate.svg', 'profile-night-rainbow.svg']],
  trophies: ['Classic trophy row', 'ryo-ma/github-profile-trophy', '0 1 * * *', `      - run: mkdir -p dist
      - uses: ryo-ma/github-profile-trophy@master
        with:
          username: ${OWNER}
          output_path: dist/trophy.svg
          theme: tokyonight
          token: \${{ secrets.GITHUB_TOKEN }}`, ['trophy.svg']],
  stats: ['Classic stats and top languages cards', 'stats-organization/github-readme-stats-action', '10 1 * * *', `      - uses: stats-organization/github-readme-stats-action@v2
        with:
          card: stats
          options: username=${OWNER}&show_icons=true&theme=tokyonight&hide_border=true
          path: dist/stats.svg
          token: \${{ secrets.GITHUB_TOKEN }}
      - uses: stats-organization/github-readme-stats-action@v2
        with:
          card: top-langs
          options: username=${OWNER}&layout=compact&theme=tokyonight&hide_border=true
          path: dist/top-langs.svg
          token: \${{ secrets.GITHUB_TOKEN }}`, ['stats.svg', 'top-langs.svg']],
  streak: ['Classic streak card', 'DenverCoder1/github-readme-streak-stats', '20 1 * * *', `      - uses: DenverCoder1/github-readme-streak-stats@main
        with:
          options: user=${OWNER}&theme=tokyonight&hide_border=true
          path: dist/streak.svg
          token: \${{ secrets.GITHUB_TOKEN }}`, ['streak.svg']],
  activity: ['31 day activity curve', 'maurodesouza/github-readme-activity-graph-action', '30 1 * * *', `      - uses: maurodesouza/github-readme-activity-graph-action@v1
        with:
          username: ${OWNER}
          options: theme=tokyo-night&hide_border=true&area=true
          output_path: dist/activity-graph.svg
          token: \${{ secrets.GITHUB_TOKEN }}`, ['activity-graph.svg']],
  summary: ['Five profile summary cards', 'vn7n24fzkq/github-profile-summary-cards', '40 1 * * *', `      - uses: vn7n24fzkq/github-profile-summary-cards@release
        env:
          GITHUB_TOKEN: \${{ secrets.METRICS_TOKEN }}
        with:
          USERNAME: ${OWNER}
          TIME_ZONE: Asia/Kolkata
          THEME: tokyonight
          AUTO_PUSH: false
      - run: mkdir -p dist && cp profile-summary-card-output/tokyonight/*.svg dist/`, ['0-profile-details.svg', '4-productive-time.svg'], 'METRICS_TOKEN'],
  metrics: ['The big one, with 40 or so plugins', 'lowlighter/metrics', '50 1 * * *', `      - uses: lowlighter/metrics@latest
        with:
          user: ${OWNER}
          token: \${{ secrets.METRICS_TOKEN }}
          filename: metrics.svg
          output_action: none
          base: header, activity, community, repositories, metadata
          config_timezone: Asia/Kolkata
          plugin_languages: yes
      - run: mkdir -p dist && cp /metrics_renders/metrics.svg dist/`, ['metrics.svg'], 'METRICS_TOKEN'],
};
mkdirSync('recipes', { recursive: true });
for (const [id, [title, repo, cron, steps, files, secret]] of Object.entries(recipes)) writeFileSync(`recipes/${id}.yml`, `# ${title}, from https://github.com/${repo}
# Copy this file to .github/workflows/${id}.yml in your repo, then run it once from the Actions tab.${secret ? `
# Needs a repository secret called ${secret}: a classic token with no scopes, or read:user.` : ''}
# Makes, in the "output" branch: ${files.map((f) => `${id}/${f}`).join(', ')}
name: ${title}
on:
  schedule:
    - cron: "${cron}"
  workflow_dispatch:
permissions:
  contents: write
jobs:
  draw:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
${steps}
      - uses: 404rush/insights/publish@main
        with:
          folder: dist
          to: ${id}
`);
console.log(`${Object.keys(recipes).length} recipes written`);
