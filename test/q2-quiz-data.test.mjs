// Sanity checks for the Quarter 2 lesson quizzes. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Q2_LEVEL_1_QUIZ, Q2_LEVEL_2_QUIZ, Q2_LEVEL_3_QUIZ, BALANCING_CHALLENGES } from '../src/data/chemistryData.ts';
import { evaluateChemicalEquationBalance } from '../src/game/chemistryRules.ts';

test('every Q2 quiz question has a unique id, distinct options and a valid answer', () => {
  const all = [...Q2_LEVEL_1_QUIZ, ...Q2_LEVEL_2_QUIZ, ...Q2_LEVEL_3_QUIZ];
  assert.equal(new Set(all.map((q) => q.id)).size, all.length, 'duplicate question id');
  for (const q of all) {
    assert.ok(q.options.length >= 2, q.id);
    assert.equal(new Set(q.options).size, q.options.length, `${q.id}: duplicate option`);
    assert.ok(Number.isInteger(q.correctAnswer) && q.correctAnswer >= 0 && q.correctAnswer < q.options.length, q.id);
    assert.ok(q.question.trim() && q.explanation.trim(), q.id);
  }
});

test('classwork sets were added to lessons 1 and 2', () => {
  assert.equal(Q2_LEVEL_1_QUIZ.length, 25);
  assert.equal(Q2_LEVEL_2_QUIZ.length, 31);
});

test('every balancing challenge has a unique id and its solution balances within the 1–12 coefficient range', () => {
  assert.equal(new Set(BALANCING_CHALLENGES.map((c) => c.id)).size, BALANCING_CHALLENGES.length, 'duplicate challenge id');
  for (const c of BALANCING_CHALLENGES) {
    const coeffs = [...c.solutionReactants, ...c.solutionProducts];
    assert.ok(coeffs.every((n) => Number.isInteger(n) && n >= 1 && n <= 12), `${c.id}: coefficient out of range`);
    assert.ok(evaluateChemicalEquationBalance(c.reactants, c.products, c.solutionReactants, c.solutionProducts).isBalanced, c.id);
  }
});
