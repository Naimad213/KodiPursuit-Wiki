import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const translations = 'docusaurus-plugin-content-docs/current';
const read = (...parts: string[]) => readFileSync(path.join(...parts), 'utf8').replace(/\r\n/g, '\n');
const files = (dir: string) => readdirSync(dir, {recursive: true}).map(String).filter((f) => /\.mdx?$/.test(f)).sort();
const code = (text: string) => text.match(/^```[\s\S]*?^```$/gm) ?? [];
const ids = (text: string) => text.match(/\{\/\* #[\w-]+ \*\/\}/g) ?? [];
const slug = (text: string) => text.match(/^slug: (.+)$/m)?.[1];

for (const locale of readdirSync('i18n')) {
  const dir = path.join('i18n', locale, translations);
  test(`${locale}: has every page, and no page that English lacks`, () => {
    assert.deepEqual(files(dir), files('docs'));
  });
  for (const file of files('docs')) {
    test(`${locale}: ${file} keeps the address, the heading ids and the code of the English page`, () => {
      const [en, translated] = [read('docs', file), read(dir, file)];
      assert.equal(slug(translated), slug(en));
      assert.deepEqual(ids(translated), ids(en));
      assert.deepEqual(code(translated), code(en));
    });
  }
}

test('every heading has an explicit id, so links survive translation', () => {
  for (const file of files('docs')) {
    const text = code(read('docs', file)).reduce((all, block) => all.replace(block, ''), read('docs', file));
    for (const heading of text.match(/^#{2,3} .+$/gm) ?? []) assert.match(heading, /\{\/\* #[\w-]+ \*\/\}$/, `${file}: ${heading}`);
  }
});
