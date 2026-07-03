import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderCard } from '../src/card.js';

test('renderCard returns a non-empty PNG buffer', () => {
  const png = renderCard({ title: '테스트 제목', source: 'Test Source', index: 1, cardIndex: 0 });
  assert.ok(Buffer.isBuffer(png));
  assert.ok(png.length > 1000);
  // PNG signature
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
});

test('renderCard handles a long title without throwing', () => {
  const long = '스페셜티 커피 시장을 뒤흔들 새로운 가공 방식이 온두라스에서 등장했다는 소식입니다';
  assert.doesNotThrow(() => renderCard({ title: long, source: 'Perfect Daily Grind', index: 5, cardIndex: 2 }));
});

test('renderCard cycles accents across cardIndex without throwing', () => {
  for (let i = 0; i < 5; i++) {
    assert.doesNotThrow(() => renderCard({ title: `카드 ${i}`, source: 'Sprudge', index: 3, cardIndex: i }));
  }
});
