/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * "Build My Exam": pick lessons and a question count, take the exam, get a per-lesson report,
 * retry only the wrong questions, print the report, and reopen past exams (saved in this browser).
 */

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, RotateCcw, History, Plus, CheckCircle2, XCircle, Trash2, ArrowRight } from 'lucide-react';
import { soundFx } from '../utils/audio.js';
import { EXAM_LESSONS, EXAM_QUESTIONS, EXAM_BANK } from '../data/examBank.js';
import {
  type ExamAttempt,
  PASS_PERCENT,
  createAttempt,
  createRetry,
  gradeAttempt,
  loadHistory,
  pickQuestions,
  saveHistory,
} from '../game/examEngine.js';

type View = 'setup' | 'exam' | 'report' | 'history';
const COUNTS = [10, 20, 30];
const lessonOf = (id: string) => EXAM_LESSONS.find((l) => l.id === id);
const shortName = (id: string) => (id === 'q2rev' ? 'Q2 Review' : id.replace(/^q(\d)l(\d)$/, 'Q$1 L$2'));
const fmtDate = (t: number) => new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export const ExamBuilderModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [history, setHistory] = useState<ExamAttempt[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const [view, setView] = useState<View>('setup');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [count, setCount] = useState<number>(20);

  useEffect(() => {
    if (!isOpen) return;
    setHistory(loadHistory());
    setView('setup');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const commit = (next: ExamAttempt[]) => {
    setHistory(next);
    setSaveFailed(!saveHistory(next));
  };
  const current = history.find((a) => a.id === currentId) ?? null;
  const unfinished = history.find((a) => !a.submittedAt);
  const available = useMemo(() => EXAM_QUESTIONS.filter((q) => selected.includes(q.lessonId)).length, [selected]);
  const perLesson = useMemo(() => {
    const m: Record<string, number> = {};
    EXAM_QUESTIONS.forEach((q) => (m[q.lessonId] = (m[q.lessonId] ?? 0) + 1));
    return m;
  }, []);

  if (!isOpen) return null;

  const open = (a: ExamAttempt) => {
    soundFx.playClick();
    setCurrentId(a.id);
    setView(a.submittedAt ? 'report' : 'exam');
  };
  const start = () => {
    const lessons = EXAM_LESSONS.map((l) => l.id).filter((id) => selected.includes(id));
    const qs = pickQuestions(EXAM_QUESTIONS, lessons, count === 0 ? Infinity : count);
    const a = createAttempt(qs, lessons, lessons.map(shortName).join(' + '));
    commit([a, ...history]);
    open(a);
  };
  const answer = (qid: string, idx: number) =>
    current && !current.submittedAt && commit(history.map((a) => (a.id === current.id ? { ...a, answers: { ...a.answers, [qid]: idx } } : a)));
  const submit = () => {
    if (!current) return;
    const done = { ...current, submittedAt: Date.now() };
    commit(history.map((a) => (a.id === done.id ? done : a)));
    const r = gradeAttempt(done, EXAM_BANK);
    r.passed ? soundFx.playCorrect() : soundFx.playIncorrect();
    setView('report');
    document.getElementById('exam-scroll')?.scrollTo({ top: 0 });
  };
  const retry = () => {
    if (!current) return;
    const r = createRetry(current, EXAM_BANK);
    if (!r) return;
    commit([r, ...history]);
    open(r);
    document.getElementById('exam-scroll')?.scrollTo({ top: 0 });
  };
  const remove = (a: ExamAttempt) => {
    if (!window.confirm(`Delete "${a.title}" from ${fmtDate(a.createdAt)}? This cannot be undone.`)) return;
    commit(history.filter((x) => x.id !== a.id));
  };

  const btn = 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';
  const ghost = `${btn} bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200`;
  const primary = `${btn} bg-violet-600 hover:bg-violet-500 text-white`;

  // ---------- views ----------
  const setupView = (
    <div className="space-y-6">
      {unfinished && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-100 text-sm">
          <span>
            You have an unfinished exam: <b>{unfinished.title}</b> ({Object.keys(unfinished.answers).length}/{unfinished.questionIds.length} answered)
          </span>
          <button type="button" className={`${btn} bg-amber-500 hover:bg-amber-400 text-slate-950`} onClick={() => open(unfinished)}>
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
      {([1, 2] as const).map((qtr) => {
        const lessons = EXAM_LESSONS.filter((l) => l.quarter === qtr);
        const allOn = lessons.every((l) => selected.includes(l.id));
        return (
          <fieldset key={qtr} className="space-y-3">
            <div className="flex items-center justify-between">
              <legend className="text-sm font-extrabold uppercase tracking-wider text-slate-300">Quarter {qtr}</legend>
              <button
                type="button"
                className="text-xs font-bold text-violet-300 hover:text-violet-200 cursor-pointer"
                onClick={() =>
                  setSelected((s) => (allOn ? s.filter((id) => !lessons.some((l) => l.id === id)) : [...new Set([...s, ...lessons.map((l) => l.id)])]))
                }
              >
                {allOn ? 'Clear' : 'Select all'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {lessons.map((l) => {
                const on = selected.includes(l.id);
                return (
                  <label
                    key={l.id}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition ${
                      on ? 'bg-violet-600/20 border-violet-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="w-5 h-5 accent-violet-500 shrink-0"
                      checked={on}
                      onChange={() => setSelected((s) => (on ? s.filter((x) => x !== l.id) : [...s, l.id]))}
                    />
                    <span className="text-2xl" aria-hidden="true">
                      {l.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold leading-snug">{l.title}</span>
                      <span className="block text-xs text-slate-400">{perLesson[l.id] ?? 0} questions</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      <fieldset className="space-y-3">
        <legend className="text-sm font-extrabold uppercase tracking-wider text-slate-300">Number of questions</legend>
        <div className="flex flex-wrap gap-2">
          {[...COUNTS, 0].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={count === n}
              onClick={() => setCount(n)}
              className={`px-4 py-2 rounded-xl border-2 text-sm font-bold cursor-pointer ${
                count === n ? 'bg-violet-600 border-violet-400 text-white' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {n === 0 ? 'All' : n}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-400">
          {selected.length
            ? `${Math.min(count || Infinity, available)} of ${available} available questions, spread evenly over ${selected.length} lesson${selected.length > 1 ? 's' : ''}.`
            : 'Choose at least one lesson.'}
        </p>
      </fieldset>

      <button type="button" className={`${primary} w-full sm:w-auto text-base px-6 py-3`} disabled={!selected.length} onClick={start}>
        Start exam <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );

  const examView = current && (
    <div className="space-y-5">
      <div className="sticky top-0 z-10 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-slate-950/95 backdrop-blur border-b border-slate-800">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-bold text-white truncate">{current.title}</span>
          <span className="text-slate-300 tabular-nums shrink-0">
            {Object.keys(current.answers).length}/{current.questionIds.length} answered
          </span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-violet-500 transition-all" style={{ width: `${(Object.keys(current.answers).length / current.questionIds.length) * 100}%` }} />
        </div>
      </div>
      {current.questionIds.map((qid, n) => {
        const q = EXAM_BANK.get(qid);
        if (!q) return null;
        return (
          <fieldset key={qid} className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <legend className="sr-only">Question {n + 1}</legend>
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-violet-200 text-xs font-bold">{n + 1}</span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-400">
                  {lessonOf(q.lessonId)?.icon} {shortName(q.lessonId)}
                </span>
                <p className="text-sm sm:text-base font-semibold text-white leading-snug">{q.question}</p>
              </div>
            </div>
            <div className="grid gap-2 sm:pl-10">
              {(current.optionOrder[qid] ?? q.options.map((_, i) => i)).map((oi) => {
                const on = current.answers[qid] === oi;
                return (
                  <label
                    key={oi}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer text-sm transition ${
                      on ? 'bg-violet-600/25 border-violet-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <input type="radio" name={qid} className="mt-0.5 w-4 h-4 accent-violet-500 shrink-0" checked={on} onChange={() => answer(qid, oi)} />
                    <span>{q.options[oi]}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      {(() => {
        const left = current.questionIds.length - Object.keys(current.answers).length;
        return (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={`${primary} text-base px-6 py-3`} onClick={() => (left === 0 || window.confirm(`${left} question${left > 1 ? 's are' : ' is'} still blank and will count as wrong. Submit anyway?`)) && submit()}>
              <CheckCircle2 className="w-5 h-5" /> Submit exam
            </button>
            {left > 0 && <span className="text-xs text-amber-300">{left} unanswered</span>}
          </div>
        );
      })()}
    </div>
  );

  const reportView =
    current &&
    (() => {
      const r = gradeAttempt(current, EXAM_BANK);
      const parent = current.parentId ? history.find((a) => a.id === current.parentId) : undefined;
      return (
        <div className="space-y-6">
          <div className={`p-5 sm:p-6 rounded-3xl border-2 ${r.passed ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-amber-500/10 border-amber-500/50'}`}>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-300">Exam report</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">{current.title}</h3>
            <p className="text-xs text-slate-400">
              {fmtDate(current.submittedAt ?? current.createdAt)}
              {parent && ` · retry of the exam from ${fmtDate(parent.createdAt)}`}
            </p>
            <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
              <span className="text-5xl font-black text-white tabular-nums">{r.percent}%</span>
              <span className="text-lg text-slate-200 tabular-nums">
                {r.correct} / {r.total} correct
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${r.passed ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'}`}>
                {r.passed ? 'Passed ✓' : `Keep practicing (pass = ${PASS_PERCENT}%)`}
              </span>
            </div>
          </div>

          <section>
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-300 mb-3">Results by lesson</h4>
            <div className="grid gap-2">
              {[...r.byLesson].sort((x, y) => EXAM_LESSONS.findIndex((l) => l.id === x.lessonId) - EXAM_LESSONS.findIndex((l) => l.id === y.lessonId)).map((l) => {
                const pct = Math.round((l.correct / l.total) * 100);
                return (
                  <div key={l.lessonId} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-200 font-semibold">
                        {lessonOf(l.lessonId)?.icon} Q{lessonOf(l.lessonId)?.quarter} · {lessonOf(l.lessonId)?.title}
                      </span>
                      <span className="tabular-nums text-slate-300 shrink-0">
                        {l.correct}/{l.total} · {pct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className={`h-full ${pct >= PASS_PERCENT ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="no-print flex flex-wrap gap-2">
            {r.wrongIds.length > 0 && (
              <button type="button" className={primary} onClick={retry}>
                <RotateCcw className="w-4 h-4" /> Retry {r.wrongIds.length} wrong question{r.wrongIds.length > 1 ? 's' : ''}
              </button>
            )}
            <button type="button" className={ghost} onClick={() => window.print()}>
              <Printer className="w-4 h-4" /> Print report
            </button>
            <button type="button" className={ghost} onClick={() => setView('setup')}>
              <Plus className="w-4 h-4" /> New exam
            </button>
          </div>

          <section>
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-300 mb-3">
              {r.wrongIds.length ? `Questions to review (${r.wrongIds.length})` : 'All answers correct 🎉'}
            </h4>
            <div className="grid gap-3">
              {r.wrongIds.map((qid) => {
                const q = EXAM_BANK.get(qid)!;
                const given = current.answers[qid];
                return (
                  <div key={qid} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-sm">
                    <p className="text-[11px] font-bold text-slate-400">{shortName(q.lessonId)}</p>
                    <p className="font-semibold text-white">{q.question}</p>
                    <p className="flex gap-2 text-rose-300">
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Your answer: {given === undefined ? 'No answer' : q.options[given]}</span>
                    </p>
                    <p className="flex gap-2 text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Correct answer: {q.options[q.answerIndex]}</span>
                    </p>
                    {q.explanation && <p className="text-xs text-slate-400 leading-relaxed">{q.explanation}</p>}
                  </div>
                );
              })}
            </div>
            {r.missingIds.length > 0 && (
              <p className="mt-3 text-xs text-slate-500">{r.missingIds.length} question(s) from this exam were changed or removed from the lessons and are not counted.</p>
            )}
          </section>
        </div>
      );
    })();

  const historyView = (
    <div className="space-y-3">
      {history.length === 0 && <p className="text-sm text-slate-400">No exams yet. Build one to see it here.</p>}
      {history.map((a) => {
        const r = a.submittedAt ? gradeAttempt(a, EXAM_BANK) : null;
        return (
          <div key={a.id} className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="min-w-0 flex-1">
              <p className="font-bold text-white text-sm truncate">{a.title}</p>
              <p className="text-xs text-slate-400">
                {fmtDate(a.createdAt)} · {a.questionIds.length} questions
              </p>
            </div>
            {r ? (
              <span className={`px-3 py-1 rounded-full text-xs font-bold tabular-nums ${r.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                {r.percent}% · {r.correct}/{r.total}
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-700 text-slate-200">In progress</span>
            )}
            <button type="button" className={ghost} onClick={() => open(a)}>
              {r ? 'View report' : 'Continue'}
            </button>
            <button type="button" aria-label={`Delete ${a.title}`} className={`${ghost} px-3`} onClick={() => remove(a)}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );

  const titles: Record<View, string> = { setup: 'Build My Exam', exam: 'Exam', report: 'Exam Report', history: 'My Past Exams' };

  return createPortal(
    <div id="exam-print-root" className="fixed inset-0 z-[60] bg-slate-950/90 backdrop-blur-sm flex items-stretch sm:items-center justify-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="exam-title">
      <div className="relative w-full max-w-4xl h-full sm:h-auto sm:max-h-[92vh] bg-slate-950 sm:rounded-3xl border border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        <div className="no-print flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-800">
          <h2 id="exam-title" className="text-lg sm:text-xl font-extrabold text-white">
            📝 {titles[view]}
          </h2>
          <div className="flex items-center gap-2">
            {view !== 'history' && view !== 'exam' && (
              <button type="button" className={`${ghost} px-3 py-2`} onClick={() => setView('history')}>
                <History className="w-4 h-4" /> <span className="hidden sm:inline">Past exams</span> ({history.length})
              </button>
            )}
            {view !== 'setup' && view !== 'exam' && (
              <button type="button" className={`${ghost} px-3 py-2`} onClick={() => setView('setup')}>
                <Plus className="w-4 h-4" /> <span className="hidden sm:inline">New exam</span>
              </button>
            )}
            <button type="button" aria-label="Close" className={`${ghost} px-3 py-2`} onClick={onClose}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        {saveFailed && (
          <p className="no-print px-4 sm:px-6 py-2 text-xs bg-rose-950 text-rose-200">This browser blocked saving (private mode or full storage). Your exam works, but it won't be kept after you close the page.</p>
        )}
        <div id="exam-scroll" className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
          {view === 'setup' && setupView}
          {view === 'exam' && examView}
          {view === 'report' && reportView}
          {view === 'history' && historyView}
        </div>
      </div>
    </div>,
    document.body,
  );
};
