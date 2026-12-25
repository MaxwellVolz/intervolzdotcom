// Runs the real script on a temp content/bookshelf.yml against a local server.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const SCRIPT = fileURLToPath(
  new URL('../fetch-bookshelf-titles.mjs', import.meta.url)
);
const run = promisify(execFile);

describe('fetch-bookshelf-titles', () => {
  let server;
  let url;
  let cwd;
  let file;
  let onRequest = () => {};

  before(async () => {
    server = http.createServer((_, res) => {
      onRequest();
      res.end('<title>Fetched</title>');
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    url = `http://127.0.0.1:${server.address().port}/post`;
    cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'bookshelf-'));
    fs.mkdirSync(path.join(cwd, 'content'));
    file = path.join(cwd, 'content/bookshelf.yml');
  });
  after(() => {
    server.close();
    fs.rmSync(cwd, { recursive: true, force: true });
  });

  it('keeps entries without a url and other top-level keys', async () => {
    onRequest = () => {};
    fs.writeFileSync(
      file,
      `# header\nowner: me\nitems:\n  - title: Later\n    note: link to follow\n  - url: ${url}\n`
    );
    const { stdout } = await run(process.execPath, [SCRIPT], { cwd });
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(text.startsWith('# header\n'));
    assert.deepEqual(yaml.load(text), {
      owner: 'me',
      items: [
        { title: 'Later', note: 'link to follow' },
        { url, title: 'Fetched' },
      ],
    });
    assert.match(stdout, /1 titles filled, 0 failed/);
  });

  it('does not overwrite an edit saved while titles were being fetched', async () => {
    const edited = `items:\n  - url: ${url}\n  - url: https://new.example\n    title: New\n`;
    onRequest = () => fs.writeFileSync(file, edited);
    fs.writeFileSync(file, `items:\n  - url: ${url}\n`);
    const { stderr } = await run(process.execPath, [SCRIPT], { cwd });
    assert.equal(fs.readFileSync(file, 'utf8'), edited);
    assert.match(stderr, /changed/);
  });
});
