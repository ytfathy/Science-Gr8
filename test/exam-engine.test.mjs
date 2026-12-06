// Custom exam engine: picking, grading, per-lesson report, retry, storage. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickQuestions, createAttempt, gradeAttempt, createRetry, parseHistory, saveHistory, loadHistory, STORAGE_KEY } from '../src/game/examEngine.ts';

const q = (lessonId, n, answerIndex = 0) => ({ id: `${lessonId}:${n}`, lessonId, question: `${lessonId} q${n}`, options: ['a', 'b', 'c', 'd'], answerIndex, explanation: '' });
const POOL = [...Array.from({ length: 10 }, (_, i) => q('L1', i)), ...Array.from({ length: 3 }, (_, i) => q('L2', i, 2))];
const BANK = new Map(POOL.map((x) => [x.id, x]));
let seed = 42;
const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('pickQuestions spreads over lessons, caps at what exists, never repeats', () => {
  const six = pickQuestions(POOL, ['L1', 'L2'], 6, rng);
  assert.equal(six.length, 6);
  assert.equal(six.filter((x) => x.lessonId === 'L2').length, 3);
  assert.equal(new Set(six.map((x) => x.id)).size, 6);
  assert.equal(pickQuestions(POOL, ['L1', 'L2'], 99, rng).length, 13);
  assert.equal(pickQuestions(POOL, ['L2'], 5, rng).every((x) => x.lessonId === 'L2'), true);
});

test('grading gives score, pass mark and per-lesson results', () => {
  const qs = [q('L1', 0), q('L1', 1), q('L2', 0, 2)];
  const a = createAttempt(qs, ['L1', 'L2'], 'Test', rng);
  assert.deepEqual([...a.optionOrder['L1:0']].sort(), [0, 1, 2, 3]);
  a.answers = { 'L1:0': 0, 'L1:1': 3, 'L2:0': 2 }; // one wrong
  const r = gradeAttempt(a, BANK);
  assert.equal(r.correct, 2);
  assert.equal(r.total, 3);
  assert.equal(r.percent, 67);
  assert.equal(r.passed, false);
  assert.deepEqual(r.wrongIds, ['L1:1']);
  assert.deepEqual(r.byLesson.find((l) => l.lessonId === 'L1'), { lessonId: 'L1', correct: 1, total: 2 });
});

test('retry contains only wrong or blank questions, and null when all correct', () => {
  const a = createAttempt([q('L1', 0), q('L1', 1), q('L1', 2)], ['L1'], 'Exam', rng);
  a.answers = { 'L1:0': 0, 'L1:1': 1 }; // L1:1 wrong, L1:2 blank
  const retry = createRetry(a, BANK, rng);
  assert.deepEqual([...retry.questionIds].sort(), ['L1:1', 'L1:2']);
  assert.equal(retry.parentId, a.id);
  assert.equal(retry.title, 'Retry: Exam');
  retry.answers = { 'L1:1': 0, 'L1:2': 0 };
  assert.equal(createRetry(retry, BANK, rng), null);
});

test('questions removed from the bank are reported, not counted', () => {
  const a = createAttempt([q('L1', 0), q('L1', 1)], ['L1'], 'X', rng);
  a.questionIds.push('gone:1');
  a.answers = { 'L1:0': 0, 'L1:1': 0 };
  const r = gradeAttempt(a, BANK);
  assert.equal(r.total, 2);
  assert.equal(r.percent, 100);
  assert.deepEqual(r.missingIds, ['gone:1']);
});

test('history survives a save/load round trip and ignores corrupt data', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const a = createAttempt([q('L1', 0)], ['L1'], 'Saved', rng);
  assert.equal(saveHistory([a], storage), true);
  assert.deepEqual(loadHistory(storage), [a]);
  assert.deepEqual(parseHistory('{not json'), []);
  assert.deepEqual(parseHistory(JSON.stringify([{ id: 1 }, a])), [a]);
  const full = { setItem: () => { throw new Error('QuotaExceeded'); } };
  assert.equal(saveHistory([a], full), false);
  assert.ok(store.has(STORAGE_KEY));
});
