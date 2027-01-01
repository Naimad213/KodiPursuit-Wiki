import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import docsIndex from './plugins/docs-index';
import {kodiDark, kodiLight} from './src/prism-themes';

const organizationName = 'Naimad213';
const projectName = 'KodiPursuit-Wiki';
// The custom domain is also in static/CNAME.
const url = 'https://kodipursuit.kodikas.site';
const baseUrl = '/';
const library = 'https://github.com/Naimad213/KodiPursuit';

const config: Config = {
  title: 'KodiPursuit',
  tagline: 'Pure-pursuit path following for FTC robots',
  favicon: 'img/favicon.svg',

  url,
  baseUrl,
  organizationName,
  projectName,
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onDuplicateRoutes: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw',
      onBrokenMarkdownImages: 'throw',
    },
  },

  // Everything Docusaurus 4 will turn on by default, so the next major upgrade is small.
  future: {v4: true},

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ro'],
    localeConfigs: {
      en: {label: 'English', htmlLang: 'en'},
      ro: {label: 'Română', htmlLang: 'ro'},
    },
  },

  customFields: {
    // Address of the Worker in worker/, without a slash at the end. Empty: the site works alone and hides "Share".
    apiUrl: process.env.KODI_API_URL ?? '',
  },

  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareSourceCode',
        name: 'KodiPursuit',
        description: 'A pure-pursuit path follower library for FIRST Tech Challenge (FTC) robots with a mecanum drivetrain.',
        programmingLanguage: 'Java',
        runtimePlatform: 'FTC SDK 12',
        codeRepository: library,
        url: `${url}${baseUrl}`,
        author: {'@type': 'Organization', name: 'Kodikas Robotics', url: 'https://kodikas.site'},
      }),
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl: `https://github.com/${organizationName}/${projectName}/tree/main/`,
          editLocalizedFiles: true,
          showLastUpdateTime: true,
        },
        blog: false,
        theme: {customCss: './src/css/custom.css'},
        sitemap: {lastmod: 'date', changefreq: null, priority: null, ignorePatterns: ['/search', '/*/search']},
      } satisfies Preset.Options,
    ],
  ],

  plugins: [docsIndex],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['en', 'ro'],
        docsRouteBasePath: '/',
        indexBlog: false,
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    metadata: [
      {name: 'keywords', content: 'FTC, FIRST Tech Challenge, pure pursuit, path following, autonomous, odometry, goBILDA Pinpoint, mecanum, Java, Kodikas Robotics'},
      {name: 'twitter:card', content: 'summary_large_image'},
    ],
    colorMode: {respectPrefersColorScheme: true},
    docs: {sidebar: {hideable: true}},
    tableOfContents: {minHeadingLevel: 2, maxHeadingLevel: 3},
    navbar: {
      title: 'KodiPursuit',
      logo: {alt: 'Kodikas Robotics', src: 'img/kodikas-mark-pink.svg', srcDark: 'img/kodikas-mark-lime.svg', width: 19, height: 28},
      items: [
        // Plain links, because every doc shares one sidebar and doc items would all light up together.
        {to: '/introduction', position: 'left', label: 'Guide', activeBaseRegex: '^(?!.*/(kodivisualiser-|troubleshooting|search|[a-z]{2}/?$)).*/[^/]+$'},
        {to: '/kodivisualiser-constants', position: 'left', label: 'KodiVisualizer', activeBaseRegex: '/kodivisualiser-'},
        {to: '/troubleshooting', position: 'left', label: 'Troubleshooting'},
        {type: 'localeDropdown', position: 'right'},
        {href: library, position: 'right', className: 'navbar-github', label: 'KodiPursuit on GitHub'},
      ],
    },
    footer: {
      logo: {alt: 'Kodikas Robotics', src: 'img/kodikas-lockup-on-pink.svg', href: 'https://kodikas.site', width: 240, height: 56},
      links: [
        {
          title: 'Docs',
          items: [
            {label: 'Introduction', to: '/introduction'},
            {label: 'Installation', to: '/installation'},
            {label: 'Troubleshooting', to: '/troubleshooting'},
          ],
        },
        {
          title: 'Code',
          items: [
            {label: 'KodiPursuit', href: library},
            {label: 'KodiVisualizer', href: 'https://github.com/Naimad213/KodiVisualiser'},
            {label: 'This website', href: `https://github.com/${organizationName}/${projectName}`},
          ],
        },
        {
          title: 'Team',
          items: [
            {label: 'kodikas.site', href: 'https://kodikas.site'},
            {label: 'contact@kodikas.site', href: 'mailto:contact@kodikas.site'},
            {label: 'Facebook', href: 'https://www.facebook.com/kodikas.robotics/'},
          ],
        },
      ],
      copyright: 'Kodikas Robotics, FTC team #24032, Brăila, Romania',
    },
    prism: {
      theme: kodiLight,
      darkTheme: kodiDark,
      additionalLanguages: ['java', 'groovy', 'bash'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
