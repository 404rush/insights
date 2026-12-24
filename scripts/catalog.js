// Writes docs/DIRECTORY.md from catalog/catalog.json, so the list is only kept in one place.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const { groups, tools } = JSON.parse(readFileSync('catalog/catalog.json'));
const runs = (t) => t.recipe ? `[Ready recipe](../recipes/${t.recipe}.yml)${t.secret ? ', needs a token' : ''}` : t.action ? `Yes, see its README${t.secret ? ' (needs a token)' : ''}` : t.local ? 'Not needed' : 'No';
let md = `# Directory\n\n${tools.length} tools by other people, and how to run each one without relying on somebody else's server.\n\n- **In your repo** means a GitHub Action draws the image and your own repo serves it.\n- **On a free host** means the project ships the files to deploy your own copy there.\n- **Public server** means you can use it by link alone, and it stops when that server stops.\n\nThe [weekly check](../.github/workflows/tool-check.yml) records which ones still answer in \`tools/status.json\` on the output branch.\n`;
groups.forEach((g, i) => {
  md += `\n## ${g}\n\n| Tool | What it does | In your repo | On a free host | Public server |\n| --- | --- | --- | --- | --- |\n`;
  for (const t of tools.filter((t) => t.group === i)) {
    if (t.recipe && !existsSync(`recipes/${t.recipe}.yml`)) throw new Error(`Missing recipe ${t.recipe}`);
    md += `| [${t.name}](https://github.com/${t.repo}) | ${t.about} | ${runs(t)} | ${t.deploy?.join(', ') || (t.local ? t.local : 'No')} | ${t.demo ? 'Yes' : 'No'} |\n`;
  }
});
writeFileSync('docs/DIRECTORY.md', md);
console.log(`${tools.length} tools listed`);
