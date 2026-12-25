import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { postDay } from './post-date.mjs';

const day = (written) =>
  postDay(
    new Date(written.replace(/['"]/g, '')),
    `---\ntitle: x\ndate: ${written}\n---\nbody\n`
  );

describe('postDay', () => {
  it('keeps the authored Pacific day for an evening post', () => {
    assert.equal(day('2026-02-02T18:00:00.000-08:00'), '2026-02-02');
    assert.equal(day('2025-10-13T20:00:00.000-07:00'), '2025-10-13');
  });
  it('converts a UTC instant to the Pacific day', () => {
    assert.equal(day('2026-02-03T02:00:00.000Z'), '2026-02-02');
  });
  it('uses a date-only value as written, quoted or not', () => {
    assert.equal(day('2026-02-02'), '2026-02-02');
    assert.equal(day("'2026-02-02'"), '2026-02-02');
  });
  it('does not mistake 16:00 PST, exactly UTC midnight, for a date-only value', () => {
    assert.equal(day('2026-02-02T16:00:00.000-08:00'), '2026-02-02');
  });
  it('ignores a date line in the body', () => {
    assert.equal(
      postDay(
        new Date('2026-02-02T16:00:00.000-08:00'),
        '---\ndate: 2026-02-02T16:00:00.000-08:00\n---\ndate: 2026-02-02\n'
      ),
      '2026-02-02'
    );
  });
  it('returns empty when there is no date', () => {
    assert.equal(postDay(undefined, '---\ntitle: x\n---\n'), '');
  });
});
