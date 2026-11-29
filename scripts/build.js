const fs = require('node:fs/promises');
const fileSystem = require('node:fs');
const path = require('node:path');
const ejs = require('ejs');

const root = path.resolve(__dirname, '..');
const siteUrl = 'https://gisrocket.github.io/Synapse-Linux/';
const description = 'Synapse Linux — Arch-базирана Linux дистрибуция с KDE Plasma, графична инсталация и поддръжка на x86_64 и ARM64.';
const pages = [
  { page: 'home', output: 'index.html', route: '', title: 'Synapse Linux — Начало' },
  { page: 'features', output: 'features/index.html', route: 'features/', title: 'Synapse Linux — Функции' },
  { page: 'downloads', output: 'downloads/index.html', route: 'downloads/', title: 'Synapse Linux — Изтегляне' },
  { page: 'install', output: 'install/index.html', route: 'install/', title: 'Synapse Linux — Инсталиране' },
  { page: 'setup', output: 'setup/index.html', route: 'setup/', title: 'Synapse Linux — Настройка' },
  { page: 'themes', output: 'themes/index.html', route: 'themes/', title: 'Synapse Linux — Теми' },
  { page: 'compare', output: 'compare/index.html', route: 'compare/', title: 'Synapse Linux — Сравнение' },
  { page: 'project', output: 'project/index.html', route: 'project/', title: 'Synapse Linux — Проект' },
  { page: 'faq', output: 'faq/index.html', route: 'faq/', title: 'Synapse Linux — Често задавани въпроси' },
  { page: 'quickstart', output: 'quickstart/index.html', route: 'quickstart/', title: 'Synapse Linux — Бърз старт' }
];

async function build() {
  for (const page of pages) {
    const outputPath = path.join(root, page.output);
    const rootPath = page.route ? '../' : '';
    let html = await ejs.renderFile(path.join(root, 'views/layout.ejs'), {
      ...page,
      root: rootPath,
      description,
      pageUrl: `${siteUrl}${page.route}`
    });

    // Only ask the browser to load theme images that are actually in the repo.
    html = html.replace(/data-images='([^']+)'/g, (attribute, encodedImages) => {
      const images = JSON.parse(encodedImages);
      const available = images.filter(image => fileSystem.existsSync(
        path.join(root, 'assets', 'screenshots', 'themes', image)
      ));
      return `data-images='${JSON.stringify(available)}'`;
    });

    // Keep the labeled placeholder for optional screenshots, but remove missing <img> URLs.
    html = html.replace(/<img\b(?=[^>]*class="screenshot-image")[^>]*>/g, imageTag => {
      const source = imageTag.match(/\bsrc="([^"]+)"/i)?.[1];
      if (!source) return imageTag;
      const imagePath = path.resolve(root, path.dirname(page.output), decodeURIComponent(source));
      return fileSystem.existsSync(imagePath) ? imageTag : '';
    });

    // Catch broken local links and assets before writing pages for GitHub Pages.
    for (const [, reference] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (!reference || reference.startsWith('#') || /^[a-z][a-z\d+.-]*:/i.test(reference) || reference.startsWith('//')) continue;
      const cleanReference = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
      const referencedPath = path.resolve(root, path.dirname(page.output), cleanReference || path.basename(page.output));
      const resolvedPath = fileSystem.existsSync(referencedPath) && fileSystem.statSync(referencedPath).isDirectory()
        ? path.join(referencedPath, 'index.html')
        : referencedPath;
      if (!fileSystem.existsSync(resolvedPath)) {
        throw new Error(`${page.output} has a missing local reference: ${reference}`);
      }
    }

    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, `${html.trim()}\n`, 'utf8');
    console.log(`Built ${page.output}`);
  }
}

build().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
