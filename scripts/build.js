const fs = require('node:fs/promises');
const fileSystem = require('node:fs');
const path = require('node:path');
const ejs = require('ejs');

const root = path.resolve(__dirname, '..');
const siteUrl = 'https://gisrocket.github.io/Synapse-Linux/';
const pages = [
  { page: 'home', output: 'index.html', route: '', title: 'Synapse Linux — Arch и KDE Plasma', description: 'Synapse Linux е Arch-базирана настолна система с KDE Plasma, графичен инсталатор Calamares и инструменти за моментни снимки и възстановяване.' },
  { page: 'features', output: 'features/index.html', route: 'features/', title: 'Функции на Synapse Linux — KDE и възстановяване', description: 'Разгледайте KDE Plasma, Calamares, Btrfs със Snapper, първоначалната настройка, Synapse Run и възстановяването в Synapse Linux.' },
  { page: 'downloads', output: 'downloads/index.html', route: 'downloads/', title: 'Изтегляне на Synapse Linux — x86_64 и ARM64', description: 'Сравнете профилите x86_64-v2, x86_64-v3 и ARM64 на Synapse Linux и проверете процесорните изисквания преди изтегляне.' },
  { page: 'install', output: 'install/index.html', route: 'install/', title: 'Инсталиране на Synapse Linux — ръководство', description: 'Стъпки за създаване на USB и инсталиране на Synapse Linux, с важни бележки за дисковите дялове и Windows.' },
  { page: 'setup', output: 'setup/index.html', route: 'setup/', title: 'Настройка на Synapse Linux и Secure Boot', description: 'Ръководство за първоначалната настройка, темите и конфигурирането на Secure Boot в Synapse Linux.' },
  { page: 'themes', output: 'themes/index.html', route: 'themes/', title: 'Теми за Synapse Linux — KDE Plasma', description: 'Разгледайте снимки на Synapse, Glassy, GNOME, Ubuntu, Windows XP и Longhorn оформленията за KDE Plasma.' },
  { page: 'compare', output: 'compare/index.html', route: 'compare/', title: 'Synapse Linux — сравнение с други дистрибуции', description: 'Сравнете Synapse Linux с Linux Mint, EndeavourOS, Zorin OS, Garuda Linux, Ubuntu и Fedora KDE.' },
  { page: 'project', output: 'project/index.html', route: 'project/', title: 'За проекта Synapse Linux — код и документация', description: 'Официални връзки към кода, документацията, изданията, поддръжката и лиценза на Synapse Linux.' },
  { page: 'faq', output: 'faq/index.html', route: 'faq/', title: 'Често задавани въпроси — Synapse Linux', description: 'Отговори за архитектурите, инсталацията, Secure Boot, моментните снимки и възстановяването в Synapse Linux.' },
  { page: 'quickstart', output: 'quickstart/index.html', route: 'quickstart/', title: 'Бърз старт със Synapse Linux', description: 'Кратко ръководство за избор на ISO, стартиране от USB, инсталиране и първото стартиране на Synapse Linux.' }
];

async function build() {
  for (const page of pages) {
    const outputPath = path.join(root, page.output);
    const rootPath = page.route ? '../' : '';
    let html = await ejs.renderFile(path.join(root, 'views/layout.ejs'), {
      ...page,
      root: rootPath,
      pageUrl: `${siteUrl}${page.route}`,
      socialImage: `${siteUrl}assets/desktop-slide1.jpg`,
      structuredData: page.page === 'home' ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Synapse Linux',
        url: siteUrl,
        inLanguage: 'bg'
      } : null
    });

    // Only ask the browser to load theme images that are actually in the repo.
    html = html.replace(/data-images='([^']+)'/g, (attribute, encodedImages) => {
      const images = JSON.parse(encodedImages);
      const available = images.filter(image => fileSystem.existsSync(
        path.join(root, 'assets', 'screenshots', 'themes', image)
      ));
      return `data-images='${JSON.stringify(available)}'`;
    });

    // Omit optional screenshot cards when their image is not available.
    html = html.replace(/<figure class="screenshot-placeholder">[\s\S]*?<\/figure>/g, figure => {
      const imageTag = figure.match(/<img\b(?=[^>]*class="screenshot-image")[^>]*>/)?.[0];
      if (!imageTag) return figure;
      const source = imageTag.match(/\bsrc="([^"]+)"/i)?.[1];
      if (!source) return figure;
      const imagePath = path.resolve(root, path.dirname(page.output), decodeURIComponent(source));
      return fileSystem.existsSync(imagePath) ? figure : '';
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

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map(page => `  <url><loc>${siteUrl}${page.route}</loc></url>`),
    '</urlset>',
    ''
  ].join('\n');
  await fs.writeFile(path.join(root, 'sitemap.xml'), sitemap, 'utf8');
  await fs.writeFile(path.join(root, 'robots.txt'), `User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`, 'utf8');
  console.log('Built sitemap.xml and robots.txt');
}

build().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
