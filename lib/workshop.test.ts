import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BED_MM,
  FITS,
  PROJECTS,
  bedScale,
  fitFor,
  layerCount,
  type Model,
} from './workshop.ts';

const models: Record<string, Model> = JSON.parse(
  fs.readFileSync('content/workshop-models.json', 'utf8')
);

describe('projects and baked models', () => {
  it('list the same slugs, each once', () => {
    const slugs = PROJECTS.map((p) => p.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.deepEqual([...slugs].sort(), Object.keys(models).sort());
  });

  for (const [slug, model] of Object.entries(models)) {
    it(`${slug}.bin matches its part table`, () => {
      const buf = fs.readFileSync(`public/workshop/${slug}.bin`);
      const bin = buf.buffer.slice(
        buf.byteOffset,
        buf.byteOffset + buf.byteLength
      );
      let end = 0;
      for (const p of model.parts) {
        assert.equal(p.v, end);
        const index = new Uint16Array(bin, p.f, p.fn * 3);
        assert.ok(index.every((i) => i < p.vn));
        end = p.f + Math.ceil((p.fn * 6) / 4) * 4;
      }
      assert.equal(end, buf.byteLength);
      assert.ok(fs.existsSync(`public/workshop/${slug}.webp`));
    });
  }
});

describe('fitFor', () => {
  it('names each kit clearance', () => {
    for (const f of FITS) assert.equal(fitFor(f.mm).name, f.name);
  });
  it('picks the nearest name in between and past the ends', () => {
    assert.equal(fitFor(0.02).name, 'press');
    assert.equal(fitFor(0.13).name, 'slide');
    assert.equal(fitFor(0.9).name, 'loose');
  });
});

describe('bed', () => {
  it('counts 0.2 mm layers', () => {
    assert.equal(layerCount(152), 760);
    assert.equal(layerCount(0), 1);
  });
  it('shrinks only what does not fit', () => {
    assert.equal(bedScale([100, 50, 10]), 1);
    assert.ok(396 * bedScale([396, 119, 158]) <= BED_MM);
  });
});
