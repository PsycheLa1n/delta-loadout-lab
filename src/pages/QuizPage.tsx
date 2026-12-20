import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import { validateAnswerIndexes } from '../lib/profile';
import { loadQuizDraft, saveQuizDraft } from '../lib/storage';
import type { Profile } from '../types';

interface QuizPageProps {
  profile: Profile | null;
  onComplete: (answers: Array<number | null>) => void;
}

const PREVIEW_TAGS = ['架点守卫', '跳拉突破', '贴脸清房', '中远点射', '绕后游走', '性价比猎人'];
const TOTAL = QUESTIONS.length;

export function QuizPage({ profile, onComplete }: QuizPageProps) {
  const [initial] = useState(() => {
    const draft = loadQuizDraft();
    const answers: Array<number | null> = draft ?? Array.from({ length: TOTAL }, () => null);
    const firstUnanswered = answers.findIndex((answer) => answer === null);
    return {
      answers,
      index: firstUnanswered === -1 ? TOTAL - 1 : firstUnanswered,
    };
  });

  const [answers, setAnswers] = useState<Array<number | null>>(initial.answers);
  const [current, setCurrent] = useState(initial.index);

  useEffect(() => {
    saveQuizDraft(answers);
  }, [answers]);

  const question = QUESTIONS[current];
  const selected = answers[current];
  const progress = Math.round(((current + 1) / TOTAL) * 100);
  const isLast = current === TOTAL - 1;

  const choose = (optionIndex: number) => {
    const next = [...answers];
    next[current] = optionIndex;
    setAnswers(next);
  };

  const goNext = () => {
    if (selected === null) return;
    if (!isLast) {
      setCurrent(current + 1);
      return;
    }
    if (validateAnswerIndexes(answers)) {
      onComplete(answers);
    }
  };

  return (
    <main className="quiz-page page-width">
      <section className="quiz-intro">
        <span className="eyebrow">PLAYER PROFILING / 09 QUESTIONS</span>
        <h1>
          你的打法，
          <br />
          <em>决定你的枪。</em>
        </h1>
        <p className="quiz-lead">
          9 个实战问题，分析你的交战距离、节奏、身法和预算习惯，再把答案换算成改枪时的属性权重。
        </p>

        <div className="quiz-intro-stats" aria-label="问卷概览">
          <div>
            <b>09</b>
            <span>实战问题</span>
          </div>
          <div>
            <b>06</b>
            <span>打法维度</span>
          </div>
          <div>
            <b>03</b>
            <span>改枪档位</span>
          </div>
        </div>

        <div className="quiz-tag-preview" aria-hidden="true">
          {PREVIEW_TAGS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <p className="quiz-privacy">约 2 分钟 · 答案只保存在本机浏览器 · 完成后可随时改标签</p>
      </section>

      <section className="quiz-card" aria-labelledby="quiz-title">
        {profile && (
          <p className="quiz-retake-banner">
            重新测试中 · 完成前旧画像仍然保留
          </p>
        )}
        <div className="quiz-card-top">
          <span className="quiz-count">
            <b>{String(current + 1).padStart(2, '0')}</b>
            <small>/ {String(TOTAL).padStart(2, '0')}</small>
          </span>
          <span className="quiz-kicker">{question.kicker}</span>
        </div>

        <div
          className="quiz-progress"
          role="progressbar"
          aria-label="问卷进度"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span style={{ width: `${progress}%` }} />
        </div>

        <div className="quiz-body" key={question.id}>
          <h2 id="quiz-title">{question.title}</h2>
          <p className="quiz-hint">{question.hint}</p>

          <div className="quiz-options" aria-label="选项">
            {question.options.map((option, optionIndex) => {
              const isSelected = selected === optionIndex;
              return (
                <button
                  key={option.label}
                  type="button"
                  className={`quiz-option${isSelected ? ' selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => choose(optionIndex)}
                >
                  <span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                  <span className="option-copy">
                    <strong>{option.label}</strong>
                    <small>{option.note}</small>
                  </span>
                  <span className="option-check" aria-hidden="true">
                    {isSelected && <Check size={15} strokeWidth={2.5} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="quiz-foot">
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => setCurrent(Math.max(0, current - 1))}
            disabled={current === 0}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            上一题
          </button>

          <div className="quiz-dots" aria-hidden="true">
            {QUESTIONS.map((item, index) => (
              <span
                key={item.id}
                className={`${index === current ? 'active' : ''} ${
                  answers[index] !== null ? 'done' : ''
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={goNext}
            disabled={selected === null}
          >
            {isLast ? (
              <>
                <Sparkles size={16} aria-hidden="true" />
                生成我的画像
              </>
            ) : (
              <>
                下一题
                <ArrowRight size={16} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </section>
    </main>
  );
}
