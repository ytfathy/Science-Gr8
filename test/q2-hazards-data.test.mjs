// Sanity checks for the Quarter 2 natural hazards lesson. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DISASTER_OCCURRENCES, HAZARD_WRITING_QUESTIONS, Q2_LEVEL_4_QUIZ } from '../src/data/hazardsData.ts';

test('all 25 worksheet questions are present and valid', () => {
  assert.equal(Q2_LEVEL_4_QUIZ.length, 20);
  assert.equal(HAZARD_WRITING_QUESTIONS.length, 5);
  assert.equal(new Set(Q2_LEVEL_4_QUIZ.map((q) => q.id)).size, 20, 'duplicate question id');
  for (const q of Q2_LEVEL_4_QUIZ) {
    assert.equal(new Set(q.options).size, 4, `${q.id}: needs 4 distinct options`);
    assert.ok(q.options[q.correctAnswer], `${q.id}: bad answer index`);
    assert.ok(q.explanation.trim(), q.id);
  }
});

test('disaster table percentages add up to 100', () => {
  assert.equal(DISASTER_OCCURRENCES.reduce((sum, r) => sum + r.percent, 0), 100);
});
