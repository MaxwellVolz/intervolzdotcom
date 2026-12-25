// Guards the values the build scripts copy by hand, because they cannot import
// them from the site's own modules.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import yaml from 'js-yaml';
import * as site from '../../lib/site.ts';
import { CATEGORIES } from '../../lib/bookshelf.ts';
import { EXEMPT_DIRS, SUB_APP_DIRS } from './sub-apps.mjs';

const ROOT = new URL('../../', import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, ROOT), 'utf8');
const constant = (file, name) =>
  read(file).match(new RegExp(`const ${name} =\\s*'([^']*)'`))?.[1];

describe('sub-app list', () => {
  it('accounts for every directory in public/ that has an index.html', () => {
    const dirs = fs
      .readdirSync(new URL('public/', ROOT))
      .filter((d) => fs.existsSync(new URL(`public/${d}/index.html`, ROOT)));
    assert.deepEqual(dirs.sort(), [...SUB_APP_DIRS, ...EXEMPT_DIRS].sort());
  });
});

describe('constants copied from lib/site.ts', () => {
  it('GA_ID in the analytics script', () => {
    assert.equal(
      constant('scripts/inject-subapp-analytics.mjs', 'GA_ID'),
      site.GA_ID
    );
  });
  for (const name of ['SITE_URL', 'SITE_NAME', 'AUTHOR', 'SITE_DESCRIPTION']) {
    it(`${name} in the SEO script`, () => {
      assert.equal(constant('scripts/generate-seo-files.mjs', name), site[name]);
    });
  }
});

describe('Decap bookshelf categories', () => {
  it('match CATEGORY_FAMILY', () => {
    const config = yaml.load(read('public/admin/config.yml'));
    const items = config.collections.find((c) => c.name === 'bookshelf').files[0]
      .fields[0];
    const { options } = items.fields.find((f) => f.name === 'category');
    assert.deepEqual([...options].sort(), [...CATEGORIES].sort());
  });
});
