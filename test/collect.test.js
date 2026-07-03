import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTitleKey, dedupe, isWithinCutoff } from '../src/collect.js';

test('normalizeTitleKey lowercases and strips punctuation', () => {
  assert.equal(normalizeTitleKey('Hello, World!'), 'helloworld');
});

test('normalizeTitleKey keeps Korean characters', () => {
  assert.equal(normalizeTitleKey('커피 뉴스!!'), '커피뉴스');
});

test('normalizeTitleKey handles missing titles', () => {
  assert.equal(normalizeTitleKey(undefined), '');
});

test('dedupe collapses titles that differ only by case/punctuation', () => {
  const items = [
    { title: 'Coffee Prices Rise Sharply' },
    { title: 'Coffee prices rise sharply.' },
    { title: 'A Totally Different Story' },
  ];
  const result = dedupe(items);
  assert.equal(result.length, 2);
});

test('dedupe drops items whose title normalizes to empty', () => {
  const items = [{ title: '...' }, { title: '???' }];
  assert.equal(dedupe(items).length, 0);
});

test('isWithinCutoff keeps dates at or after the cutoff', () => {
  const cutoff = Date.now() - 1000;
  assert.equal(isWithinCutoff(new Date().toISOString(), cutoff), true);
});

test('isWithinCutoff rejects dates before the cutoff', () => {
  const cutoff = Date.now() - 1000;
  assert.equal(isWithinCutoff(new Date(cutoff - 10_000).toISOString(), cutoff), false);
});

test('isWithinCutoff treats a missing date as now', () => {
  const cutoff = Date.now() - 60_000;
  assert.equal(isWithinCutoff(undefined, cutoff), true);
});
