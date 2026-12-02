const fs = require('node:fs/promises');
const fileSystem = require('node:fs');
const path = require('node:path');
const ejs = require('ejs');

const root = path.resolve(__dirname, '..');
const siteUrl = (process.env.SITE_URL || 'https://gisrocket.github.io/Synapse-Linux-site/').replace(/\/?$/, '/');
// Release filenames and SHA-256 values are taken from the matching SourceForge file entries.
const isoReleases = [
  {
    slug: 'x86_64-v2', profile: 'x86_64-v2', architecture: 'x86_64', kernel: 'linux-zen',
    filename: 'Synapse-Linux-2026.11-x86_64-v2-2026.11.28-x86_64.iso',
    torrent: 'Synapse-Linux-2026.11-x86_64-v2-2026.11.28-x86_64.iso.torrent',
    bytes: 6528008192,
    sourceforge: 'https://sourceforge.net/projects/synapse-linux/files/2026.11/Synapse-Linux-2026.11-x86_64-v2-2026.11.28-x86_64.iso/download',
    mirror: 'https://huggingface.co/datasets/GisAi/Synapse-Linux/resolve/main/Synapse-Linux-2026.11-x86_64-v2-2026.11.28-x86_64.iso',
    sha256: '1e89f629ced1ccd7f431ff18f3617e1960a732b68e5dc6b1988142ac0845ea3a',
    sha256Page: 'https://sourceforge.net/projects/synapse-linux/files/2026.11/Synapse-Linux-2026.11-x86_64-v2-2026.11.28-x86_64.iso/',
    notesBg: 'Изисква cx16, lahf_lm, popcnt, SSE3/PNI, SSSE3, SSE4.1 и SSE4.2. Зареждане чрез Syslinux (BIOS) или GRUB (UEFI).',
    notesEn: 'Requires cx16, lahf_lm, popcnt, SSE3/PNI, SSSE3, SSE4.1, and SSE4.2. Boots with Syslinux (BIOS) or GRUB (UEFI).'
  },
  {
    slug: 'x86_64-v3', profile: 'x86_64-v3', architecture: 'x86_64', kernel: 'linux-cachyos',
    filename: 'Synapse-Linux-2026.11-x86_64-v3-2026.11.28-x86_64.iso',
    torrent: 'Synapse-Linux-2026.11-x86_64-v3-2026.11.28-x86_64.iso.torrent',
    bytes: 6781411328,
    sourceforge: 'https://sourceforge.net/projects/synapse-linux/files/2026.11/Synapse-Linux-2026.11-x86_64-v3-2026.11.28-x86_64.iso/download',
    mirror: 'https://huggingface.co/datasets/GisAi/Synapse-Linux/resolve/main/Synapse-Linux-2026.11-x86_64-v3-2026.11.28-x86_64.iso',
    sha256: '573314bf9b03698e7dcaf4909339bb17a1a0e5ee56fa2158ca63c8ce75a99a70',
    sha256Page: 'https://sourceforge.net/projects/synapse-linux/files/2026.11/Synapse-Linux-2026.11-x86_64-v3-2026.11.28-x86_64.iso/',
    notesBg: 'Изисква AVX2 и останалите инструкции от x86-64-v3. Зареждане чрез Syslinux (BIOS) или GRUB (UEFI). Поддържа kpatch.',
    notesEn: 'Requires AVX2 and the rest of the x86-64-v3 instruction set. Boots with Syslinux (BIOS) or GRUB (UEFI). Supports kpatch.'
  },
  {
    slug: 'arm64', profile: 'ARM64 (aarch64)', architecture: 'ARM64', kernel: 'linux-aarch64',
    filename: 'Synapse-Linux-2026.11-arm64-2026.11.29-aarch64.iso',
    torrent: 'Synapse-Linux-2026.11-arm64.torrent',
    bytes: 6816501760,
    sourceforge: 'https://sourceforge.net/projects/synapse-linux/files/2026.11/Synapse-Linux-2026.11-arm64-2026.11.29-aarch64.iso/download',
    mirror: 'https://huggingface.co/datasets/GisAi/Synapse-Linux/resolve/main/Synapse-Linux-2026.11-arm64-2026.11.29-aarch64.iso',
    sha256: '38dd57a629e296fc7a63057993a69818dd931080405f375764700805757a8c34',
    sha256Page: 'https://sourceforge.net/projects/synapse-linux/files/2026.11/Synapse-Linux-2026.11-arm64-2026.11.29-aarch64.iso/',
    notesBg: 'За съвместими 64-битови ARM устройства с UEFI. Поддръжката зависи от устройството, фърмуера и наличните драйвери.',
    notesEn: 'For compatible 64-bit ARM devices with UEFI. Support depends on the device, firmware, and available drivers.'
  }
];

for (const iso of isoReleases) {
  if (!/^[a-f0-9]{64}$/.test(iso.sha256)) throw new Error(`Invalid SHA-256 for ${iso.filename}`);
  if (!fileSystem.existsSync(path.join(root, 'assets', 'downloads', 'torrents', iso.torrent))) {
    throw new Error(`Missing torrent file for ${iso.filename}`);
  }
}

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

const englishPages = [
  ['home', 'index.html', '', 'Synapse Linux — Arch Linux and KDE Plasma', 'An independent Arch-based desktop distribution with KDE Plasma, the Calamares installer, three hardware profiles, and Btrfs snapshots.'],
  ['features', 'features/index.html', 'features/', 'Synapse Linux features — KDE and recovery', 'Explore KDE Plasma, Calamares, Btrfs and Snapper, first-run setup, Synapse Run, and recovery tools.'],
  ['downloads', 'downloads/index.html', 'downloads/', 'Download Synapse Linux — x86_64 and ARM64', 'Compare the x86_64-v2, x86_64-v3, and ARM64 profiles and choose the ISO that matches your hardware.'],
  ['install', 'install/index.html', 'install/', 'Install Synapse Linux — installation guide', 'Prepare a USB drive and install Synapse Linux, with important notes about disk partitions, Windows, and BitLocker.'],
  ['setup', 'setup/index.html', 'setup/', 'Set up Synapse Linux and Secure Boot', 'Configure Synapse Linux after installation and follow the x86 UEFI Secure Boot guide.'],
  ['themes', 'themes/index.html', 'themes/', 'Synapse Linux themes — KDE Plasma', 'Browse KDE Plasma layouts and visual themes for Synapse Linux.'],
  ['compare', 'compare/index.html', 'compare/', 'Synapse Linux compared with other distributions', 'Compare Synapse Linux with Linux Mint, Zorin OS, EndeavourOS, Fedora KDE, and other desktop distributions.'],
  ['project', 'project/index.html', 'project/', 'About Synapse Linux — source code and documentation', 'Official links to the source code, documentation, releases, support, and license for Synapse Linux.'],
  ['faq', 'faq/index.html', 'faq/', 'Frequently asked questions — Synapse Linux', 'Answers about hardware profiles, installation, Secure Boot, snapshots, and recovery.'],
  ['quickstart', 'quickstart/index.html', 'quickstart/', 'Get started with Synapse Linux', 'Choose an ISO, boot from USB, install Synapse Linux, and complete first-run setup.']
].map(([page, output, route, title, description]) => ({ page, output: `en/${output}`, route: `en/${route}`, sourceOutput: output, sourceRoute: route, locale: 'en', templatePage: `en/${page}`, title, description }));

for (const iso of isoReleases) {
  const isoPage = {
    page: 'iso-download',
    output: `downloads/${iso.slug}/index.html`,
    route: `downloads/${iso.slug}/`,
    title: `Synapse Linux ${iso.profile} — ISO 2026.11`,
    description: `Изтеглете Synapse Linux 2026.11 за ${iso.profile}. SourceForge, Hugging Face mirror, SHA-256 и BitTorrent.`,
    iso,
    locale: 'bg',
    navPage: 'downloads'
  };
  pages.push(isoPage);
  englishPages.push({
    ...isoPage,
    output: `en/${isoPage.output}`,
    route: `en/${isoPage.route}`,
    sourceOutput: isoPage.output,
    sourceRoute: isoPage.route,
    locale: 'en',
    templatePage: 'iso-download',
    title: `Synapse Linux ${iso.profile} — 2026.11 ISO`,
    description: `Download the Synapse Linux 2026.11 ISO for ${iso.profile}. SourceForge, Hugging Face mirror, SHA-256 details, and BitTorrent.`
  });
}
pages.push(...englishPages);

async function build() {
  const plannedOutputs = new Set(pages.map(page => page.output.replaceAll('/', path.sep)));
  for (const page of pages) {
    const outputPath = path.join(root, page.output);
    const rootPath = '../'.repeat(page.output.split('/').length - 1);
    let html = await ejs.renderFile(path.join(root, 'views/layout.ejs'), {
      ...page,
      root: rootPath,
      locale: page.locale || 'bg',
      navPage: page.navPage || page.page,
      templatePage: page.templatePage || page.page,
      languageHref: page.locale === 'en'
        ? `${rootPath}${page.sourceOutput}`
        : `${rootPath}en/${page.output}`,
      alternateBgUrl: `${siteUrl}${page.locale === 'en' ? page.sourceRoute : page.route}`,
      alternateEnUrl: `${siteUrl}${page.locale === 'en' ? page.route : `en/${page.route}`}`,
      pageUrl: `${siteUrl}${page.route}`,
      socialImage: `${siteUrl}assets/desktop-slide1.jpg`,
      structuredData: page.page === 'home' ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Synapse Linux',
        url: siteUrl,
        inLanguage: page.locale || 'bg'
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
      const relativeOutput = path.relative(root, resolvedPath);
      if (plannedOutputs.has(relativeOutput)) continue;
      if (!fileSystem.existsSync(resolvedPath)) {
        throw new Error(`${page.output} has a missing local reference: ${reference}`);
      }
    }

    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, `${html.trim()}\n`, 'utf8');
    console.log(`Built ${page.output}`);
  }

  const sitemapPages = pages;
  const lastmod = new Date().toISOString().slice(0, 10);
  const escapeXml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...sitemapPages.map(page => {
      const bgRoute = page.locale === 'en' ? page.sourceRoute : page.route;
      const enRoute = page.locale === 'en' ? page.route : `en/${page.route}`;
      const alternate = (lang, route) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(siteUrl + route)}"/>`;
      return [
        '  <url>',
        `    <loc>${escapeXml(siteUrl + page.route)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        alternate('bg', bgRoute),
        alternate('en', enRoute),
        alternate('x-default', bgRoute),
        '  </url>'
      ].join('\n');
    }),
    '</urlset>',
    ''
  ].join('\n');
  await fs.writeFile(path.join(root, 'sitemap.xml'), sitemap, 'utf8');
  await fs.writeFile(path.join(root, 'robots.txt'), `User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`, 'utf8');
  await fs.writeFile(path.join(root, '.nojekyll'), '', 'utf8');
  console.log('Built sitemap.xml, robots.txt, and .nojekyll');
}

build().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
