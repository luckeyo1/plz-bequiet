import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDigestJson } from '../src/curate.js';

test('parseDigestJson parses plain JSON', () => {
  assert.deepEqual(parseDigestJson('{"intro":"hi","items":[]}'), { intro: 'hi', items: [] });
});

test('parseDigestJson strips markdown code fences', () => {
  const wrapped = '```json\n{"intro":"hi","items":[]}\n```';
  assert.deepEqual(parseDigestJson(wrapped), { intro: 'hi', items: [] });
});

test('parseDigestJson throws a descriptive error on invalid input', () => {
  assert.throws(() => parseDigestJson('not json'), /큐레이션 JSON 파싱 실패/);
});
