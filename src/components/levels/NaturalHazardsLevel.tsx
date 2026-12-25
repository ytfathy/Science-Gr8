/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Quarter 2 — Level 4: Natural Hazards & Natural Disasters
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, BarChart3, BookOpen, PenLine } from 'lucide-react';
import {
  DISASTER_OCCURRENCES,
  HAZARD_NOTES,
  HAZARD_WRITING_QUESTIONS,
  Q2_LEVEL_4_QUIZ,
} from '../../data/hazardsData.js';
import { evaluateMastery } from '../../game/rules.js';
import { soundFx, shuffleArray } from '../../utils/audio.js';
import { LessonHeader } from '../LessonHeader.js';

interface NaturalHazardsLevelProps {
  onAwardPoints: (pts: number) => void;
  onCompleteQuiz: (levelNum: number, score: number, passed: boolean) => void;
  onNarrate: (text: string) => void;
}

const WRITING_KEY = 'science_q2l4_writing';

const tabs = [
  { id: 'notes', label: '1. Lesson Summary', icon: BookOpen },
  { id: 'data', label: '2. Disaster Data', icon: BarChart3 },
  { id: 'writing', label: '3. Writing & Critical Thinking', icon: PenLine },
] as const;

export const NaturalHazardsLevel: React.FC<NaturalHazardsLevelProps> = ({ onAwardPoints, onCompleteQuiz, onNarrate }) => {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['id'] | 'quiz'>('notes');

  // Writing answers stay on this device so a student does not lose them
  const [writing, setWriting] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem(WRITING_KEY) || '{}');
    } catch {
      return {};
    }
  });
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const updateWriting = (id: string, text: string) => {
    const next = { ...writing, [id]: text };
    setWriting(next);
    localStorage.setItem(WRITING_KEY, JSON.stringify(next));
  };

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);
  const [quizAttempt, setQuizAttempt] = useState(1);
  const shuffledQuiz = useMemo(
    () =>
      Q2_LEVEL_4_QUIZ.map((q) => ({
        ...q,
        choices: shuffleArray(q.options.map((text, originalIndex) => ({ text, originalIndex }))),
      })),
    [quizAttempt]
  );
  const total = Q2_LEVEL_4_QUIZ.length;
  const answered = Object.keys(quizAnswers).length;
  const quizScore = Q2_LEVEL_4_QUIZ.filter((q) => quizAnswers[q.id] === q.correctAnswer).length;

  const handleSubmitQuiz = () => {
    soundFx.playClick();
    setSubmittedQuiz(true);
    const mastery = evaluateMastery(quizScore, total);
    if (mastery.passed) {
      soundFx.playFanfare();
      onAwardPoints(quizScore * 20 + 50);
    } else {
      soundFx.playIncorrect();
    }
    onCompleteQuiz(4, mastery.percentage, mastery.passed);
    onNarrate(`Quarter 2 Level 4 quiz complete. You scored ${quizScore} out of ${total}, or ${mastery.percentage} percent.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-32 space-y-6">
      <LessonHeader
        accent="cyan"
        kicker={['Quarter 2 · Level 4 Expedition', 'Earth Science · MS-ESS3-2']}
        title="Natural Hazards & Natural Disasters"
        description="Find out what natural hazards are, when a hazard becomes a disaster, and what 20 years of world data show about the most common ones."
        actions={[
          {
            label: 'Take Level 4 Quiz',
            hint: `${total} questions`,
            icon: ArrowRight,
            tone: 'primary',
            pressed: activeTab === 'quiz',
            onClick: () => setActiveTab('quiz'),
          },
        ]}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      {/* TAB 1: LESSON SUMMARY */}
      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {HAZARD_NOTES.map((note) => (
            <article key={note.id} className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2.5">
                <span aria-hidden="true">{note.icon}</span>
                {note.title}
              </h2>
              <p className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-sm text-cyan-100 leading-relaxed">
                {note.keyTakeaway}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">{note.scientificConcept}</p>
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: DISASTER DATA (Table 1) */}
      {activeTab === 'data' && (
        <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-4 sm:p-6 space-y-4">
          <h2 className="text-xl font-extrabold text-white">Worldwide Natural Disaster Occurrences (1995–2015)</h2>
          <table className="w-full text-sm text-slate-200">
            <caption className="sr-only">Number and percentage of natural disasters by hazard type, CRED data 1995 to 2015</caption>
            <thead>
              <tr className="text-xs text-slate-400 text-left border-b border-slate-700">
                <th scope="col" className="py-2 pr-3 font-semibold">Hazard</th>
                <th scope="col" className="py-2 pr-3 font-semibold text-right">Occurrences</th>
                <th scope="col" className="py-2 font-semibold w-1/3 sm:w-1/2">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {DISASTER_OCCURRENCES.map((row) => (
                <tr key={row.hazard} className="border-b border-slate-800/70">
                  <th scope="row" className="py-2.5 pr-3 font-semibold text-left">
                    <span aria-hidden="true">{row.icon}</span> {row.hazard}
                  </th>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{row.occurrences.toLocaleString('en-US')}</td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        {/* The largest value (43%) fills the bar */}
                        <div className="h-3 rounded-full bg-cyan-500" style={{ width: `${(row.percent / 43) * 100}%` }} />
                      </div>
                      <span className="w-10 text-right tabular-nums font-bold">{row.percent}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-slate-400">Source: CRED data, as given in the lesson worksheet.</p>
        </div>
      )}

      {/* TAB 3: WRITING & CRITICAL THINKING */}
      {activeTab === 'writing' && (
        <div className="space-y-5">
          <p className="text-sm text-slate-300">
            Answer in complete sentences, using science ideas and data. Then compare your answer with the model answer. These questions are not scored.
          </p>
          {HAZARD_WRITING_QUESTIONS.map((q) => {
            const text = writing[q.id] || '';
            return (
              <div key={q.id} className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-3">
                <h2 className="text-base font-extrabold text-white">
                  {q.number}. {q.title}
                </h2>
                <p id={`${q.id}-prompt`} className="text-sm text-slate-300 leading-relaxed">{q.prompt}</p>
                <textarea
                  rows={5}
                  value={text}
                  onChange={(e) => updateWriting(q.id, e.target.value)}
                  aria-label={`Your answer to question ${q.number}`}
                  aria-describedby={`${q.id}-prompt`}
                  placeholder="Write your answer here..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  disabled={!text.trim()}
                  aria-expanded={Boolean(revealed[q.id])}
                  onClick={() => {
                    soundFx.playClick();
                    setRevealed((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition cursor-pointer"
                >
                  {!text.trim() ? 'Write an answer to see the model answer' : revealed[q.id] ? 'Hide model answer' : 'Compare with model answer'}
                </button>
                {revealed[q.id] && (
                  <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-sm text-emerald-100 leading-relaxed space-y-2">
                    {q.modelAnswer.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* LEVEL 4 MASTERY QUIZ */}
      {activeTab === 'quiz' && (
        <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-cyan-400">Quarter 2 · Level 4 Mastery Check (Target: 80%)</div>
              <h2 className="text-xl font-extrabold text-white">Natural Hazards & Disasters Assessment</h2>
            </div>
            {submittedQuiz && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-emerald-400 tabular-nums">
                  Score: {quizScore}/{total} ({Math.round((quizScore / total) * 100)}%)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setSubmittedQuiz(false);
                    setQuizAttempt((a) => a + 1);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700 cursor-pointer"
                >
                  Retry (Reshuffle)
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {shuffledQuiz.map((q, idx) => (
              <div key={q.id} className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="text-sm font-bold text-white">
                  {idx + 1}. {q.question}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {q.choices.map((opt) => {
                    const isChosen = quizAnswers[q.id] === opt.originalIndex;
                    let cls = 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400';
                    if (submittedQuiz) {
                      if (opt.originalIndex === q.correctAnswer) cls = 'bg-emerald-950/50 border-emerald-500 text-emerald-200';
                      else if (isChosen) cls = 'bg-rose-950/50 border-rose-500 text-rose-200';
                    } else if (isChosen) {
                      cls = 'bg-cyan-600/25 border-cyan-400 text-white';
                    }
                    return (
                      <button
                        key={opt.originalIndex}
                        type="button"
                        aria-pressed={isChosen}
                        disabled={submittedQuiz}
                        onClick={() => {
                          soundFx.playClick();
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.originalIndex }));
                        }}
                        className={`text-left px-4 py-2.5 rounded-xl border text-xs font-medium transition cursor-pointer ${cls}`}
                      >
                        {opt.text}
                      </button>
                    );
                  })}
                </div>
                {submittedQuiz && (
                  <div className="text-xs text-slate-300 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                    <strong className="text-cyan-300">Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>

          {!submittedQuiz && (
            <button
              type="button"
              disabled={answered < total}
              onClick={handleSubmitQuiz}
              className="w-full py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-sm transition cursor-pointer"
            >
              Submit Level 4 Mastery Assessment ({answered}/{total} Answered)
            </button>
          )}
        </div>
      )}
    </div>
  );
};
