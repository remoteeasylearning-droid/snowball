import React, {useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Feather,
  HelpCircle,
  Info,
  Sparkles,
} from 'lucide-react';
import {ENCOURAGING_MESSAGES, STOPS} from '../data/stops';
import {StageId, StopDefinition, StopKey} from '../types/story';
import {
  countMeaningfulSentences,
  countWords,
  insertWordAtCursor,
} from '../utils/textAnalysis';

interface StopWorkspaceProps {
  stop: StopDefinition;
  answer: string;
  highestUnlockedIndex: number;
  answers: Record<StopKey, string>;
  onChangeAnswer: (stopId: StopKey, value: string) => void;
  onBack: () => void;
  onNext: () => void;
  onJumpToStage: (stage: StageId) => void;
}

export const StopWorkspace: React.FC<StopWorkspaceProps> = ({
  stop,
  answer,
  highestUnlockedIndex,
  answers,
  onChangeAnswer,
  onBack,
  onNext,
  onJumpToStage,
}) => {
  const [hintsOpen, setHintsOpen] = useState(false);
  const [needsMoreNotice, setNeedsMoreNotice] = useState(false);
  const [justInsertedWord, setJustInsertedWord] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setHintsOpen(false);
    setNeedsMoreNotice(false);
    setImgFailed(false);
  }, [stop.id]);

  const wordCount = countWords(answer);
  const sentenceCount = countMeaningfulSentences(answer);
  const canProceed = sentenceCount >= 2;

  const friendlyMessage = (() => {
    if (sentenceCount === 0) {
      return ENCOURAGING_MESSAGES[3];
    }
    if (sentenceCount === 1) {
      return stop.number === 1
        ? ENCOURAGING_MESSAGES[0]
        : 'Додай ще одну маленьку деталь — і твоя історія стане ще яскравішою!';
    }
    return stop.encouragement;
  })();

  const handleInsertMagicWord = (word: string) => {
    const el = textareaRef.current;
    const {nextText, nextCursor} = insertWordAtCursor(
      answer,
      word,
      el?.selectionStart,
      el?.selectionEnd,
    );
    onChangeAnswer(stop.id, nextText);
    setNeedsMoreNotice(false);
    setJustInsertedWord(word);
    setTimeout(() => setJustInsertedWord(null), 1100);

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const handleNextClick = () => {
    if (!canProceed) {
      setNeedsMoreNotice(true);
      textareaRef.current?.focus();
      return;
    }
    onNext();
  };

  return (
    <section
      key={stop.id}
      className="animate-stage-reveal relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6"
    >
      {/* Journey Stepper */}
      <nav aria-label="Шлях подорожі" className="mb-7 overflow-x-auto pb-1">
        <ol className="flex min-w-max items-center gap-2 sm:gap-3">
          {STOPS.map((item, idx) => {
            const stepIndex = idx + 1;
            const isCurrent = item.id === stop.id;
            const isCompleted = countMeaningfulSentences(answers[item.id]) >= 2;
            const isUnlocked = stepIndex <= highestUnlockedIndex;

            return (
              <li key={item.id} className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => onJumpToStage(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'border-[#2c609e] bg-[#2c609e] text-white shadow-xs'
                      : isUnlocked
                        ? 'border-[#d3e0ee] bg-white text-[#2f4259] hover:bg-[#eff5fc] cursor-pointer'
                        : 'border-[#e4ebf3] bg-white/60 text-[#97a7ba] cursor-not-allowed'
                  }`}
                >
                  {isCompleted && !isCurrent ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#2d7a5e]" aria-hidden="true" />
                  ) : (
                    <span className="tabular-nums">{item.number}.</span>
                  )}
                  <span>{item.shortTitle}</span>
                </button>
                <span aria-hidden="true" className="h-px w-4 bg-[#cddae8]" />
              </li>
            );
          })}
          <li>
            <button
              type="button"
              disabled={highestUnlockedIndex < 5}
              onClick={() => onJumpToStage('story')}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                highestUnlockedIndex >= 5
                  ? 'border-[#d3e0ee] bg-white text-[#2f4259] hover:bg-[#eff5fc] cursor-pointer'
                  : 'border-[#e4ebf3] bg-white/60 text-[#97a7ba] cursor-not-allowed'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Готова історія</span>
            </button>
          </li>
        </ol>
      </nav>

      {/* Two-Zone Educational Layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Zone: Illustration & Magic Word Chest */}
        <div className="space-y-6 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#d8e3f0] bg-white p-3 shadow-[0_12px_32px_-16px_rgba(30,42,59,0.16)]">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#eef4fb]">
              {!imgFailed ? (
                <img
                  src={stop.illustration}
                  alt={stop.illustrationAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <Sparkles className="h-10 w-10 text-[#2c609e]" aria-hidden="true" />
                  <p className="mt-2 font-storybook text-base font-semibold text-[#1e2a3b]">
                    {stop.title}
                  </p>
                </div>
              )}
            </div>
            <p className="mt-3 px-1 text-xs leading-relaxed text-[#52647c]">
              {stop.illustrationAlt}
            </p>
          </div>

          {/* 1. Скарбничка чарівних слів */}
          <div className="rounded-2xl border border-[#dcd6ec] bg-[#f7f5fc]/90 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#4e3f73]">
              <Sparkles className="h-4 w-4 text-[#634f8f]" aria-hidden="true" />
              <h2>Скарбничка чарівних слів</h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#564b75]">
              {stop.magicWordsLabel}. Натисни на будь-яке слово, щоб додати його до свого тексту, або просто надихнися ним:
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {stop.magicWords.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => handleInsertMagicWord(word)}
                  className={`rounded-xl border px-3 py-1.5 text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    justInsertedWord === word
                      ? 'border-[#5f5082] bg-[#5f5082] text-white scale-95'
                      : 'border-[#d2cae6] bg-white text-[#3c3159] hover:border-[#8e7db8] hover:bg-[#efebf8]'
                  }`}
                >
                  + {word}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Zone: Question, Optional Hints, Writing Canvas, Controls */}
        <div className="rounded-2xl border border-[#d8e3f0] bg-white/95 p-6 shadow-[0_14px_34px_-18px_rgba(30,42,59,0.16)] sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold tracking-wide text-[#2c609e]">
              {stop.title}
            </span>
            <button
              type="button"
              onClick={() => setHintsOpen((prev) => !prev)}
              aria-expanded={hintsOpen}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#cddbe9] bg-[#f4f8fd] px-3.5 py-2 text-xs font-semibold text-[#2c609e] hover:bg-[#e7f0fa] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>{hintsOpen ? 'Сховати підказку' : 'Підказка'}</span>
            </button>
          </div>

          <h1 className="mt-3 font-storybook text-2xl font-bold leading-snug text-[#1e2a3b] sm:text-3xl [text-wrap:balance]">
            {stop.question}
          </h1>

          {/* Toggleable Hints Panel */}
          {hintsOpen && (
            <div className="mt-4 rounded-xl border border-[#d7e5f4] bg-[#f5f9fe] p-4">
              <p className="text-xs font-semibold text-[#2c609e]">
                Про що можна подумати та написати:
              </p>
              <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {stop.prompts.map((hint) => (
                  <li
                    key={hint}
                    className="flex items-start gap-2 text-sm text-[#314359]"
                  >
                    <span aria-hidden="true" className="mt-1 text-[#2c609e]">•</span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Friendly Writing Prompt */}
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[#f3f7fc] px-4 py-3 text-sm text-[#3d5068]">
            <Feather className="mt-0.5 h-4 w-4 shrink-0 text-[#2c609e]" aria-hidden="true" />
            <p className="leading-relaxed">
              Спробуй написати 2–3 речення. Не поспішай! Додай цікаві подробиці, щоб читач міг уявити твій маленький світ.
            </p>
          </div>

          {/* Large Writing Area */}
          <div className="mt-4">
            <label htmlFor={`stop-textarea-${stop.id}`} className="sr-only">
              Твоя відповідь на зупинку {stop.number}
            </label>
            <textarea
              id={`stop-textarea-${stop.id}`}
              ref={textareaRef}
              value={answer}
              onChange={(e) => {
                onChangeAnswer(stop.id, e.target.value);
                if (needsMoreNotice && countMeaningfulSentences(e.target.value) >= 2) {
                  setNeedsMoreNotice(false);
                }
              }}
              rows={7}
              placeholder="Почни писати свою зимову історію тут..."
              className="w-full resize-y rounded-xl border border-[#c9d7e7] bg-[#fcfdff] p-4 font-storybook text-base leading-relaxed text-[#1e2a3b] placeholder:text-[#8ea0b5] focus:border-[#2c609e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2c609e]/20 sm:text-[17px]"
            />
          </div>

          {/* Word Counter & Completion Indicator (clean unboxed metadata) */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4d6078]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="tabular-nums font-semibold">
                Написано слів: {wordCount}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1.5 font-semibold ${
                  canProceed ? 'text-[#256d53]' : 'text-[#395b85]'
                }`}
              >
                {canProceed ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#256d53]" aria-hidden="true" />
                ) : (
                  <Info className="h-3.5 w-3.5 text-[#395b85]" aria-hidden="true" />
                )}
                <span className="tabular-nums">
                  {canProceed
                    ? `Готово речень: ${sentenceCount} — можна рухатися далі!`
                    : `Речень: ${sentenceCount} із 2 потрібних`}
                </span>
              </span>
            </div>
          </div>

          {/* Warm Supportive Pedagogical Message */}
          <div className="mt-4 rounded-xl border border-[#e3ebf5] bg-[#fafcfe] px-4 py-3 text-sm font-medium text-[#2c609e]">
            {needsMoreNotice && !canProceed
              ? 'Напиши, будь ласка, ще хоча б одне речення (наприклад, опиши деталь і постав крапку), щоб історія стала повною!'
              : friendlyMessage}
          </div>

          {/* Navigation Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#e7eef6] pt-5">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-[#cddbe9] bg-white px-5 py-2.5 text-sm font-semibold text-[#33465e] hover:bg-[#f2f6fb] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Назад</span>
            </button>

            <button
              type="button"
              onClick={handleNextClick}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                canProceed
                  ? 'bg-[#2c609e] text-white shadow-[0_8px_20px_-6px_rgba(44,96,158,0.45)] hover:bg-[#234e82]'
                  : 'bg-[#d5e2f0] text-[#355070] hover:bg-[#c6d8ec]'
              }`}
            >
              <span>
                {stop.number === 4 ? 'Оживити мою історію' : 'Далі'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
