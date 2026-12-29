import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import type {LoadContext, Plugin} from '@docusaurus/types';
import type {LoadedContent} from '@docusaurus/plugin-content-docs';
import type {DocsIndex, DocsPage} from '../shared/preset';

const HEADING = /^#{2,3} (.+?)(?:\s*\{\/\*\s*#([\w-]+)\s*\*\/\})?\s*$/;

/** Markdown to the words a reader sees. */
function toText(markdown: string): string {
  return markdown
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/^import .* from .*$/gm, '')
    .replace(/\{\/\*.*?\*\/\}/g, '')
    .replace(/^:::\w*(?:\[(.*?)\])?/gm, '$1')
    .replace(/^```.*$/gm, '')
    .replace(/<[A-Z][^>]*\/>/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\|[-| :]+\|$/gm, '')
    .replace(/^(?:- |\d+\. )/gm, '')
    .replace(/[`*|#>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Writes docs-index.json (read by the Worker, so other sites can list and search the docs)
 * and, for the default language, llms.txt.
 */
export default function docsIndex({siteDir, i18n}: LoadContext): Plugin {
  let content: LoadedContent;
  return {
    name: 'kodi-docs-index',
    async allContentLoaded({allContent}) {
      content = allContent['docusaurus-plugin-content-docs']!.default as LoadedContent;
    },
    async postBuild({outDir, siteConfig}) {
      const {docs, sidebars} = content.loadedVersions[0]!;
      const order = Object.values(sidebars).flat().flatMap((item) =>
        item.type === 'category'
          ? item.items.flatMap((x) => (x.type === 'doc' ? [{id: x.id, section: item.label}] : []))
          : item.type === 'doc' ? [{id: item.id, section: ''}] : [],
      );
      const pages: DocsPage[] = await Promise.all(order.map(async ({id, section}) => {
        const doc = docs.find((d) => d.id === id)!;
        const source = (await readFile(path.join(siteDir, doc.source.replace('@site/', '')), 'utf8')).replace(/\r\n/g, '\n');
        const headings = source.replace(/^```[\s\S]*?^```/gm, '').split('\n').flatMap((line) => {
          const [, text, headingId] = line.match(HEADING) ?? [];
          return text && headingId ? [{id: headingId, text: text.replace(/[`*]/g, '')}] : [];
        });
        return {
          title: doc.title,
          description: doc.description,
          url: siteConfig.url + doc.permalink,
          section,
          headings,
          text: toText(source),
        };
      }));
      const site = siteConfig.url + siteConfig.baseUrl;
      const index: DocsIndex = {version: 1, locale: i18n.currentLocale, site, pages};
      await writeFile(path.join(outDir, 'docs-index.json'), JSON.stringify(index));

      if (i18n.currentLocale === i18n.defaultLocale) {
        const sections = [...new Set(pages.map((p) => p.section))];
        await writeFile(path.join(outDir, 'llms.txt'), [
          `# ${siteConfig.title}`, '', `> ${siteConfig.tagline}. Units are millimetres and degrees.`, '',
          ...sections.flatMap((s) => [
            `## ${s || 'More'}`, '',
            ...pages.filter((p) => p.section === s).map((p) => `- [${p.title}](${p.url}): ${p.description}`), '',
          ]),
        ].join('\n'));
      }
    },
  };
}
