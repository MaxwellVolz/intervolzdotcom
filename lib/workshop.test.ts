import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BED_MM,
  FITS,
  ALL_VERSIONS,
  PROJECTS,
  bedScale,
  fitFor,
  layerCount,
  projectOf,
  type Model,
} from './workshop.ts';

const models: Record<string, Model> = JSON.parse(
  fs.readFileSync('content/workshop-models.json', 'utf8')
);

describe('projects and baked models', () => {
  it('list the same slugs, each once', () => {
    const slugs = ALL_VERSIONS.map((v) => v.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.deepEqual([...slugs].sort(), Object.keys(models).sort());
  });

  it('versions start with the project itself and lead back to it', () => {
    for (const p of PROJECTS) {
      assert.equal(p.versions?.[0].slug ?? p.slug, p.slug);
      for (const v of p.versions ?? []) assert.equal(projectOf(v.slug), p);
    }
    assert.equal(projectOf('onix'), undefined);
  });

  it('a model with a light has an LED to switch on', () => {
    assert.ok(models['coit-tower'].light?.windows);
    for (const m of Object.values(models)) {
      assert.equal(
        !!m.light,
        m.parts.some((p) => p.led)
      );
    }
  });

  it('never prints what was bought', () => {
    const bought = (slug: string) =>
      models[slug].parts.filter((p) => p.bought).length;
    assert.equal(bought('coit-tower'), 1);
    for (const v of ALL_VERSIONS.filter((v) => /^balisong/.test(v.slug))) {
      assert.ok(bought(v.slug) >= 3); // the lighter, its hood and its lever
      assert.ok(models[v.slug].printed! < models[v.slug].size[2] - 20);
    }
    for (const m of Object.values(models)) {
      assert.ok(m.parts.some((p) => !p.bought));
      for (const p of m.parts) if (p.led) assert.ok(p.bought);
    }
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
