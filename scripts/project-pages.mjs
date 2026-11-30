import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { designCategories } from '../src/projectCatalog.js';

const output = new URL('../dist/', import.meta.url);
const template = await readFile(new URL('index.html', output), 'utf8');

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

for (const category of designCategories) {
  for (const project of category.projects) {
    const directory = new URL(`projects/${project.id}/`, output);
    const title = escapeHtml(`${project.title} — 马潞作品集`);
    const description = escapeHtml(`${project.title}，马潞的${category.title}作品。`);
    const page = template
      .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${description}" />`);

    await mkdir(directory, { recursive: true });
    await writeFile(new URL('index.html', directory), page);
  }
}
