/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Question bank for the custom exam builder: every auto-gradable (single correct option) question,
 * grouped by lesson. Matching, essay, Punnett and multi-select questions are left out because they
 * cannot be scored automatically. Repeated questions (same wording) are kept only once.
 */

import type { ExamQuestion } from '../game/examEngine.js';
import { LEVEL_1_QUIZ } from './plantData.js';
import { LEVEL_2_QUIZ } from './geneticsData.js';
import { LEVEL_3_QUIZ } from './animalData.js';
import { MASTER_QUIZ_QUESTIONS } from './masterQuizData.js';
import { Q2_MASTER_QUIZ_QUESTIONS } from './quarter2MasterQuizData.js';
import { Q2_LEVEL_1_QUIZ, Q2_LEVEL_2_QUIZ, Q2_LEVEL_3_QUIZ } from './chemistryData.js';
import { Q2_LEVEL_4_QUIZ } from './hazardsData.js';

export interface ExamLesson {
  id: string;
  quarter: 1 | 2;
  title: string;
  icon: string;
}

export const EXAM_LESSONS: ExamLesson[] = [
  { id: 'q1l1', quarter: 1, title: 'Lesson 1 · Plant Reproduction & Dispersal', icon: '🌱' },
  { id: 'q1l2', quarter: 1, title: 'Lesson 2 · Reproduction, DNA & Inheritance', icon: '🧬' },
  { id: 'q1l3', quarter: 1, title: 'Lesson 3 · Animal Reproduction & Behavior', icon: '🐾' },
  { id: 'q2l1', quarter: 2, title: 'Lesson 1 · Chemical Reactions & Properties', icon: '🧪' },
  { id: 'q2l2', quarter: 2, title: 'Lesson 2 · Chemical Equations & Conservation', icon: '⚖️' },
  { id: 'q2l3', quarter: 2, title: 'Lesson 3 · Thermal Energy & Reaction Rates', icon: '🔥' },
  { id: 'q2l4', quarter: 2, title: 'Lesson 4 · Natural Hazards & Disasters', icon: '🌍' },
  { id: 'q2rev', quarter: 2, title: 'Unit 4 Review & Sea Turtle Task', icon: '🐢' },
];

interface RawQuestion {
  id: string;
  type?: string;
  question: string;
  options?: string[];
  correctAnswer: unknown;
  explanation?: string;
  verifiedAnswerKey?: string;
  imageNote?: string;
}

const SINGLE_ANSWER = new Set(['multiple_choice', 'true_false', 'scenario']);
// Same wording = same question, also when one copy writes H₂O and the other H2O.
const norm = (s: string) =>
  s
    .replace(/[₀-₉]/g, (d) => String(d.charCodeAt(0) - 0x2080))
    .toLowerCase()
    .replace(/\b(the|a|an)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, '');

function toExam(lessonId: string, q: RawQuestion): ExamQuestion | null {
  if (q.type && !SINGLE_ANSWER.has(q.type)) return null;
  if (q.imageNote || !q.options || q.options.length < 2) return null; // needs a picture we don't have
  const answerIndex =
    typeof q.correctAnswer === 'number' ? q.correctAnswer : typeof q.correctAnswer === 'string' ? q.options.indexOf(q.correctAnswer) : -1;
  if (answerIndex < 0 || answerIndex >= q.options.length) return null;
  return {
    id: `${lessonId}:${q.id}`,
    lessonId,
    question: q.question,
    options: q.options,
    answerIndex,
    explanation: q.explanation ?? q.verifiedAnswerKey ?? '',
  };
}

const master1 = (...mods: number[]) => MASTER_QUIZ_QUESTIONS.filter((q) => mods.includes(q.moduleNumber));
const master2 = (mod: number) => Q2_MASTER_QUIZ_QUESTIONS.filter((q) => q.moduleNumber === mod);

const SOURCES: Record<string, readonly RawQuestion[][]> = {
  q1l1: [LEVEL_1_QUIZ, master1(4, 5, 6, 8, 9, 10)],
  q1l2: [LEVEL_2_QUIZ, master1(1, 2, 3)],
  q1l3: [LEVEL_3_QUIZ, master1(11)],
  q2l1: [Q2_LEVEL_1_QUIZ, master2(1)],
  q2l2: [Q2_LEVEL_2_QUIZ, master2(2)], // the W2 homework questions are already in Q2_LEVEL_2_QUIZ
  q2l3: [Q2_LEVEL_3_QUIZ, master2(3)],
  q2l4: [Q2_LEVEL_4_QUIZ],
  q2rev: [master2(4)],
};

export const EXAM_QUESTIONS: ExamQuestion[] = (() => {
  const seen = new Set<string>();
  const out: ExamQuestion[] = [];
  for (const lesson of EXAM_LESSONS) {
    for (const list of SOURCES[lesson.id]) {
      for (const raw of list) {
        const q = toExam(lesson.id, raw);
        const key = q && norm(q.question);
        if (!q || !key || seen.has(key)) continue;
        seen.add(key);
        out.push(q);
      }
    }
  }
  return out;
})();

export const EXAM_BANK = new Map(EXAM_QUESTIONS.map((q) => [q.id, q]));
