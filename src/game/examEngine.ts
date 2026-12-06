/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Custom exam engine: build an exam from chosen lessons, grade it, report per lesson,
 * retry only the wrong questions, and keep the history in the browser (localStorage).
 * Pure logic (no React, no data imports) so it can be unit tested.
 */

export interface ExamQuestion {
  id: string; // unique across all lessons, e.g. "q2l1:q2l1_q6"
  lessonId: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface ExamAttempt {
  id: string;
  title: string;
  createdAt: number;
  lessonIds: string[];
  questionIds: string[];
  /** Display order of options per question (indexes into the original options). */
  optionOrder: Record<string, number[]>;
  /** Chosen answer per question, as an original option index. */
  answers: Record<string, number>;
  submittedAt?: number;
  parentId?: string; // set on a "retry wrong questions" attempt
}

export interface LessonResult {
  lessonId: string;
  correct: number;
  total: number;
}

export interface ExamReport {
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  byLesson: LessonResult[];
  wrongIds: string[];
  missingIds: string[]; // questions no longer in the bank (content changed since the exam)
}

export const PASS_PERCENT = 80;
export const STORAGE_KEY = 'science_exam_history_v1';

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Spread the requested count evenly over the chosen lessons, then shuffle the final order. */
export function pickQuestions(pool: readonly ExamQuestion[], lessonIds: readonly string[], count: number, rng: () => number = Math.random): ExamQuestion[] {
  const byLesson = lessonIds.map((id) => shuffle(pool.filter((q) => q.lessonId === id), rng));
  const available = byLesson.reduce((n, l) => n + l.length, 0);
  const target = Math.max(0, Math.min(count, available));
  const picked: ExamQuestion[] = [];
  // Round-robin so every chosen lesson is represented as evenly as possible.
  for (let round = 0; picked.length < target; round++) {
    for (const list of byLesson) {
      if (picked.length < target && round < list.length) picked.push(list[round]);
    }
  }
  return shuffle(picked, rng);
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function createAttempt(
  questions: readonly ExamQuestion[],
  lessonIds: readonly string[],
  title: string,
  rng: () => number = Math.random,
  parentId?: string,
): ExamAttempt {
  return {
    id: newId(),
    title,
    createdAt: Date.now(),
    lessonIds: [...lessonIds],
    questionIds: questions.map((q) => q.id),
    optionOrder: Object.fromEntries(questions.map((q) => [q.id, shuffle(q.options.map((_, i) => i), rng)])),
    answers: {},
    ...(parentId ? { parentId } : {}),
  };
}

export function gradeAttempt(attempt: ExamAttempt, bank: ReadonlyMap<string, ExamQuestion>): ExamReport {
  const lessons = new Map<string, LessonResult>();
  const wrongIds: string[] = [];
  const missingIds: string[] = [];
  let correct = 0;
  for (const id of attempt.questionIds) {
    const q = bank.get(id);
    if (!q) {
      missingIds.push(id);
      continue;
    }
    const row = lessons.get(q.lessonId) ?? { lessonId: q.lessonId, correct: 0, total: 0 };
    row.total++;
    if (attempt.answers[id] === q.answerIndex) {
      row.correct++;
      correct++;
    } else wrongIds.push(id);
    lessons.set(q.lessonId, row);
  }
  const total = attempt.questionIds.length - missingIds.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  return { correct, total, percent, passed: percent >= PASS_PERCENT, byLesson: [...lessons.values()], wrongIds, missingIds };
}

/** A new attempt with only the questions answered wrong (or left blank) in `attempt`. */
export function createRetry(attempt: ExamAttempt, bank: ReadonlyMap<string, ExamQuestion>, rng: () => number = Math.random): ExamAttempt | null {
  const { wrongIds } = gradeAttempt(attempt, bank);
  if (!wrongIds.length) return null;
  const qs = wrongIds.map((id) => bank.get(id)!);
  const base = attempt.title.replace(/^Retry: /, '');
  return createAttempt(shuffle(qs, rng), attempt.lessonIds, `Retry: ${base}`, rng, attempt.id);
}

const isAttempt = (a: unknown): a is ExamAttempt => {
  const x = a as ExamAttempt;
  return (
    !!x &&
    typeof x.id === 'string' &&
    typeof x.title === 'string' &&
    typeof x.createdAt === 'number' &&
    Array.isArray(x.lessonIds) &&
    Array.isArray(x.questionIds) &&
    !!x.optionOrder &&
    typeof x.optionOrder === 'object' &&
    !!x.answers &&
    typeof x.answers === 'object'
  );
};

/** Parses stored history; drops anything malformed instead of crashing the page. */
export function parseHistory(raw: string | null): ExamAttempt[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isAttempt) : [];
  } catch {
    return [];
  }
}

export function loadHistory(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): ExamAttempt[] {
  try {
    return parseHistory(storage?.getItem(STORAGE_KEY) ?? null);
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses to save (private mode, storage full). */
export function saveHistory(history: readonly ExamAttempt[], storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): boolean {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(history));
    return !!storage;
  } catch {
    return false;
  }
}
