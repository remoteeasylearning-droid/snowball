import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckSquare,
  Download,
  Edit3,
  FileText,
  Palette,
  PlusCircle,
  Printer,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  COVER_THEMES,
  DEFAULT_AUTHOR_NAME,
  DEFAULT_STORY_TITLE,
  EDITOR_REFLECTION_QUESTIONS,
  HERO_SNOWGLOBE_IMAGE,
  SENTENCE_WORKSHOP_EXAMPLES,
} from '../data/stops';
import {
  CoverThemeId,
  EditorChecklistState,
  SentenceRevision,
  StopKey,
} from '../types/story';
import {exportStoryToDocx} from '../utils/exportDocx';
import {exportStoryToPdf} from '../utils/exportPdf';
import {
  combineAnswersVerbatim,
  countWords,
  extractSentences,
  getFullStoryParagraphs,
} from '../utils/textAnalysis';

type StudioTab = 'read' | 'editor' | 'workshop' | 'cover';

interface StoryStudioProps {
  answers: Record<StopKey, string>;
  storyTitle: string;
  authorName: string;
  editedStoryText: string | null;
  continuationOpen: boolean;
  continuationText: string;
  coverTheme: CoverThemeId;
  editorChecklist: EditorChecklistState;
  sentenceRevisions: SentenceRevision[];
  onUpdateTitle: (title: string) => void;
  onUpdateAuthor: (author: string) => void;
  onUpdateEditedStory: (text: string) => void;
  onResetEditedStoryToAnswers: () => void;
  onToggleContinuation: (open: boolean) => void;
  onUpdateContinuationText: (text: string) => void;
  onSelectCoverTheme: (theme: CoverThemeId) => void;
  onToggleChecklist: (key: keyof EditorChecklistState) => void;
  onApplySentenceRevision: (original: string, improved: string) => void;
  onRevertSentenceRevision: (revisionId: string) => void;
  onBackToStops: () => void;
}

const CornerSnowflake: React.FC<{className?: string}> = ({className = ''}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    className={`h-5 w-5 ${className}`}
  >
    <line x1="12" y1="2" x2="12" y2="22" />
    <line x1="3.3" y1="7" x2="20.7" y2="17" />
    <line x1="20.7" y1="7" x2="3.3" y2="17" />
    <circle cx="12" cy="12" r="2.2" />
  </svg>
);

export const StoryStudio: React.FC<StoryStudioProps> = ({
  answers,
  storyTitle,
  authorName,
  editedStoryText,
  continuationOpen,
  continuationText,
  coverTheme,
  editorChecklist,
  sentenceRevisions,
  onUpdateTitle,
  onUpdateAuthor,
  onUpdateEditedStory,
  onResetEditedStoryToAnswers,
  onToggleContinuation,
  onUpdateContinuationText,
  onSelectCoverTheme,
  onToggleChecklist,
  onApplySentenceRevision,
  onRevertSentenceRevision,
  onBackToStops,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('read');
  const [showBookletView, setShowBookletView] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // Sentence workshop local state
  const baseStoryText = useMemo(
    () => (editedStoryText !== null ? editedStoryText : combineAnswersVerbatim(answers)),
    [editedStoryText, answers],
  );

  const paragraphs = useMemo(
    () => getFullStoryParagraphs(baseStoryText, continuationText),
    [baseStoryText, continuationText],
  );

  const fullTextCombined = useMemo(() => paragraphs.join('\n\n'), [paragraphs]);

  const availableSentences = useMemo(
    () => extractSentences(baseStoryText),
    [baseStoryText],
  );

  const [selectedSentenceIndex, setSelectedSentenceIndex] = useState(0);
  const [workshopDraft, setWorkshopDraft] = useState('');

  useEffect(() => {
    const safeIdx = Math.min(selectedSentenceIndex, Math.max(0, availableSentences.length - 1));
    setSelectedSentenceIndex(safeIdx);
    setWorkshopDraft(availableSentences[safeIdx] ?? '');
  }, [availableSentences, selectedSentenceIndex]);

  const selectedCover =
    COVER_THEMES.find((theme) => theme.id === coverTheme) ?? COVER_THEMES[0];
  const displayTitle = storyTitle.trim() || DEFAULT_STORY_TITLE;
  const displayAuthor = authorName.trim() || DEFAULT_AUTHOR_NAME;
  const totalWords = countWords(fullTextCombined);

  const handleDownloadPdf = async () => {
    setExportError(null);
    setExportStatus(null);
    setIsExportingPdf(true);
    try {
      await exportStoryToPdf({
        title: displayTitle,
        author: displayAuthor,
        paragraphs,
        coverThemeId: coverTheme,
      });
      setExportStatus('PDF-книжечку успішно збережено!');
    } catch {
      setExportError('Не вдалося створити PDF. Спробуй ще раз або скористайся друком.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadDocx = async () => {
    setExportError(null);
    setExportStatus(null);
    setIsExportingDocx(true);
    try {
      await exportStoryToDocx({
        title: displayTitle,
        author: displayAuthor,
        paragraphs,
        coverThemeId: coverTheme,
      });
      setExportStatus('Документ Word (.docx) успішно збережено!');
    } catch {
      setExportError('Не вдалося створити файл Word. Спробуй ще раз.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleWorkshopApply = () => {
    const original = availableSentences[selectedSentenceIndex];
    const improved = workshopDraft.trim();
    if (!original || !improved || original === improved) return;
    onApplySentenceRevision(original, improved);
  };

  return (
    <section className="animate-story-bloom relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-6">
      {/* Celebration Header */}
      <div className="no-print mb-8 flex flex-col justify-between gap-4 border-b border-[#dbe5f0] pb-6 md:flex-row md:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#5f5082]">
            <Sparkles className="h-3.5 w-3.5 text-[#c47a22]" aria-hidden="true" />
            <span>Фінальний етап подорожі</span>
          </p>
          <h1 className="mt-1 font-storybook text-3xl font-bold text-[#1e2a3b] sm:text-4xl [text-wrap:balance]">
            Твоя зимова історія ожила!
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4b5d75]">
            Перечитай свою казку. Ти можеш відредагувати будь-яке слово, придумати продовження, зробити речення яскравішими, створити обкладинку та зберегти книжечку у PDF чи Word.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBackToStops}
            className="inline-flex items-center gap-2 rounded-xl border border-[#cddbe9] bg-white px-4 py-2.5 text-xs font-semibold text-[#33465e] hover:bg-[#f2f6fb] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Повернутися до зупинок</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBookletView((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showBookletView
                ? 'border-[#5f5082] bg-[#5f5082] text-white'
                : 'border-[#d2cae6] bg-[#f7f5fc] text-[#4e3f73] hover:bg-[#eee9f8]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showBookletView ? 'Звичайний вигляд' : 'Подивитися книжечку'}</span>
          </button>
        </div>
      </div>

      {/* Studio Mode Selector */}
      <div
        role="tablist"
        aria-label="Інструменти автора"
        className="no-print mb-7 flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#d9e4f0] bg-[#f1f6fc] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'read'}
          onClick={() => setActiveTab('read')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'read'
              ? 'bg-white text-[#1e2a3b] shadow-xs'
              : 'text-[#4b5d75] hover:text-[#1e2a3b]'
          }`}
        >
          <BookOpen className="h-4 w-4 text-[#2c609e]" aria-hidden="true" />
          <span>Читання та завантаження</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'editor'}
          onClick={() => setActiveTab('editor')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'editor'
              ? 'bg-white text-[#1e2a3b] shadow-xs'
              : 'text-[#4b5d75] hover:text-[#1e2a3b]'
          }`}
        >
          <Edit3 className="h-4 w-4 text-[#2c609e]" aria-hidden="true" />
          <span>Редактор історії</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'workshop'}
          onClick={() => setActiveTab('workshop')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'workshop'
              ? 'bg-white text-[#1e2a3b] shadow-xs'
              : 'text-[#4b5d75] hover:text-[#1e2a3b]'
          }`}
        >
          <Wand2 className="h-4 w-4 text-[#5f5082]" aria-hidden="true" />
          <span>Майстерня красивих речень</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'cover'}
          onClick={() => setActiveTab('cover')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'cover'
              ? 'bg-white text-[#1e2a3b] shadow-xs'
              : 'text-[#4b5d75] hover:text-[#1e2a3b]'
          }`}
        >
          <Palette className="h-4 w-4 text-[#c47a22]" aria-hidden="true" />
          <span>Обкладинка моєї казки</span>
        </button>
      </div>

      {/* Main Content Split: Manuscript / Booklet on Left, Active Tool Panel on Right */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Artistic Storybook Manuscript or Booklet Preview */}
        <div className={showBookletView ? 'lg:col-span-12' : 'lg:col-span-7'}>
          {showBookletView ? (
            /* Booklet Spread Preview (Cover + Text) */
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Front Cover Page */}
              <div
                className={`relative flex min-h-[520px] flex-col items-center justify-between rounded-2xl border-2 p-8 text-center shadow-[0_18px_40px_-16px_rgba(30,42,59,0.2)] ${selectedCover.previewBg} ${selectedCover.previewBorder} ${selectedCover.previewText}`}
              >
                <div className={`text-xs font-semibold tracking-wide ${selectedCover.previewAccent}`}>
                  Зимова казка з чарівної снігової кулі
                </div>

                <div className="my-6 h-52 w-52 overflow-hidden rounded-full border-4 border-white/80 shadow-md">
                  {!imgFailed ? (
                    <img
                      src={HERO_SNOWGLOBE_IMAGE}
                      alt="Ілюстрація снігової кулі на обкладинці"
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#e3eef9]">
                      <Sparkles className="h-10 w-10 text-[#2c609e]" />
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="font-storybook text-2xl font-bold leading-snug sm:text-3xl [text-wrap:balance]">
                    {displayTitle}
                  </h2>
                  <p className={`mt-4 text-sm font-semibold ${selectedCover.previewAccent}`}>
                    Автор: {displayAuthor}
                  </p>
                </div>
              </div>

              {/* Open Story Page */}
              <article className="print-manuscript relative rounded-2xl border-2 border-[#c7daed] bg-white p-7 shadow-[0_18px_40px_-16px_rgba(30,42,59,0.16)] sm:p-9">
                <div className="flex items-center justify-between text-[#84a6ca]">
                  <CornerSnowflake />
                  <CornerSnowflake />
                </div>
                <h2 className="mt-2 text-center font-storybook text-2xl font-bold text-[#1e2a3b] [text-wrap:balance]">
                  {displayTitle}
                </h2>
                <p className="mt-1.5 text-center text-xs font-semibold text-[#52647c]">
                  Автор: {displayAuthor}
                </p>
                <div className="mx-auto my-5 h-px w-32 bg-[#d6e4f2]" />
                <div className="space-y-4 font-storybook text-base leading-[1.75] text-[#223042]">
                  {paragraphs.map((p, idx) => (
                    <p key={idx} className="indent-6">
                      {p}
                    </p>
                  ))}
                </div>
                <div className="mt-8 flex items-center justify-between text-[#84a6ca]">
                  <CornerSnowflake />
                  <span className="text-xs font-medium text-[#6c8099] tabular-nums">
                    Слів: {totalWords}
                  </span>
                  <CornerSnowflake />
                </div>
              </article>
            </div>
          ) : (
            /* Single Framed Manuscript */
            <article className="print-manuscript relative rounded-3xl border border-[#c9dced] bg-white p-5 shadow-[0_18px_44px_-18px_rgba(30,42,59,0.18)] sm:p-7">
              <div className="rounded-2xl border border-[#dce8f5] bg-[#fcfdff] p-5 sm:p-8">
                {/* Decorative Top Corners */}
                <div className="flex items-center justify-between text-[#80a3c9]">
                  <CornerSnowflake />
                  <span className="text-xs font-semibold tracking-wide text-[#5f5082]">
                    Авторська сторінка
                  </span>
                  <CornerSnowflake />
                </div>

                {/* Snow Globe Vignette + Title */}
                <div className="mt-5 flex flex-col items-center text-center">
                  <div className="h-28 w-28 overflow-hidden rounded-full border-2 border-[#d4e2f1] bg-[#edf4fb] shadow-sm">
                    {!imgFailed ? (
                      <img
                        src={HERO_SNOWGLOBE_IMAGE}
                        alt="Ілюстрація снігової кулі"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Sparkles className="h-8 w-8 text-[#2c609e]" />
                      </div>
                    )}
                  </div>

                  <h2 className="mt-4 font-storybook text-2xl font-bold leading-snug text-[#1e2a3b] sm:text-3xl [text-wrap:balance]">
                    {displayTitle}
                  </h2>
                  <p className="mt-1.5 text-sm font-medium text-[#4b5d75]">
                    Автор: <span className="font-semibold text-[#2c609e]">{displayAuthor}</span>
                  </p>
                </div>

                <div className="mx-auto my-6 h-px w-40 bg-[#d7e4f2]" />

                {/* Verbatim Story Paragraphs */}
                <div className="space-y-4 font-storybook text-base leading-[1.8] text-[#1f2c3d] sm:text-[17px]">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index} className="indent-6">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Decorative Bottom Corners */}
                <div className="mt-8 flex items-center justify-between border-t border-[#e8eff7] pt-4 text-xs text-[#647790]">
                  <CornerSnowflake className="text-[#80a3c9]" />
                  <span className="tabular-nums">
                    Обсяг твору: {totalWords} слів · Обкладинка: {selectedCover.name}
                  </span>
                  <CornerSnowflake className="text-[#80a3c9]" />
                </div>
              </div>
            </article>
          )}

          {/* Optional Continuation: "А що буде далі?" */}
          <div className="no-print mt-6 rounded-2xl border border-[#d6e2ef] bg-white/90 p-5 sm:p-6">
            {!continuationOpen ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-storybook text-lg font-bold text-[#1e2a3b]">
                    Хочеш дописати нову пригоду?
                  </h3>
                  <p className="mt-0.5 text-sm text-[#4b5d75]">
                    Цей розділ необов’язковий — ти можеш додати 2–4 речення або більше.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleContinuation(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5f5082] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4e406d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  <span>А що буде далі?</span>
                </button>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-storybook text-lg font-bold text-[#4e3f73]">
                    А що буде далі?
                  </h3>
                  <button
                    type="button"
                    onClick={() => onToggleContinuation(false)}
                    className="text-xs font-semibold text-[#5b6f87] hover:text-[#1e2a3b] cursor-pointer"
                  >
                    Згорнути поле
                  </button>
                </div>
                <p className="mt-1.5 text-sm text-[#4b5d75]">
                  Придумай продовження своєї історії. Яка нова пригода чекає на мешканців снігової кулі?
                </p>
                <textarea
                  value={continuationText}
                  onChange={(e) => onUpdateContinuationText(e.target.value)}
                  rows={4}
                  placeholder="Напиши тут продовження пригоди — воно одразу з’явиться у твоїй казці..."
                  className="mt-3 w-full resize-y rounded-xl border border-[#cfc6e6] bg-[#fcfbff] p-4 font-storybook text-base leading-relaxed text-[#1e2a3b] placeholder:text-[#9188a8] focus:border-[#5f5082] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5f5082]/20"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Active Studio Tool Panel */}
        {!showBookletView && (
          <aside className="no-print space-y-6 lg:col-span-5">
            {activeTab === 'read' && (
              <div className="space-y-6">
                {/* Export & Print Box */}
                <div className="rounded-2xl border border-[#d6e2ef] bg-white p-6 shadow-[0_12px_30px_-16px_rgba(30,42,59,0.14)]">
                  <h2 className="font-storybook text-xl font-bold text-[#1e2a3b]">
                    Збережи свою книжечку
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4b5d75]">
                    Обидва файли містять обрану тобою зимову обкладинку, назву твору, ім’я автора та повний текст казки.
                  </p>

                  <div className="mt-5 space-y-3">
                    <button
                      type="button"
                      disabled={isExportingPdf}
                      onClick={handleDownloadPdf}
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#2c609e] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#234e82] disabled:opacity-65 transition-colors cursor-pointer"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isExportingPdf ? 'Готую PDF-файл...' : 'Завантажити PDF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isExportingDocx}
                      onClick={handleDownloadDocx}
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#b9cde3] bg-[#f4f8fd] px-5 py-3 text-sm font-semibold text-[#1e3e66] hover:bg-[#e7f0fa] disabled:opacity-65 transition-colors cursor-pointer"
                    >
                      <FileText className="h-4 w-4 text-[#2c609e]" aria-hidden="true" />
                      <span>
                        {isExportingDocx ? 'Готую документ Word...' : 'Завантажити Word'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#d5e0ec] bg-white px-5 py-2.5 text-sm font-semibold text-[#3c4f66] hover:bg-[#f4f7fb] transition-colors cursor-pointer"
                    >
                      <Printer className="h-4 w-4 text-[#586c85]" aria-hidden="true" />
                      <span>Надрукувати роботу</span>
                    </button>
                  </div>

                  {exportStatus && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#edf7f2] px-3.5 py-2.5 text-xs font-semibold text-[#23654d]">
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{exportStatus}</span>
                    </div>
                  )}

                  {exportError && (
                    <div className="mt-4 rounded-xl bg-[#fdf3eb] px-3.5 py-2.5 text-xs font-semibold text-[#945318]">
                      {exportError}
                    </div>
                  )}
                </div>

                {/* Quick Checklist Preview */}
                <div className="rounded-2xl border border-[#dce6f2] bg-[#f8fbfe] p-6">
                  <div className="flex items-center gap-2 text-[#1e2a3b]">
                    <CheckSquare className="h-4 w-4 text-[#2c609e]" aria-hidden="true" />
                    <h3 className="font-storybook text-lg font-bold">
                      Стань редактором своєї історії
                    </h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#52647c]">
                    Перевір себе за цими запитаннями. Якщо захочеш щось змінити, відкрий вкладку «Редактор історії».
                  </p>
                  <ul className="mt-3.5 space-y-2.5">
                    {EDITOR_REFLECTION_QUESTIONS.map((q) => (
                      <li key={q.key}>
                        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#2d3e53]">
                          <input
                            type="checkbox"
                            checked={editorChecklist[q.key]}
                            onChange={() => onToggleChecklist(q.key)}
                            className="mt-1 h-4 w-4 rounded border-[#adc2da] text-[#2c609e] focus:ring-[#2c609e]"
                          />
                          <span>{q.label}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'editor' && (
              <div className="rounded-2xl border border-[#d6e2ef] bg-white p-6 shadow-[0_12px_30px_-16px_rgba(30,42,59,0.14)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-storybook text-xl font-bold text-[#1e2a3b]">
                    Редактор власної історії
                  </h2>
                  {editedStoryText !== null && (
                    <button
                      type="button"
                      onClick={onResetEditedStoryToAnswers}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4b5d75] hover:text-[#2c609e] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Відновити із зупинок</span>
                    </button>
                  )}
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-[#52647c]">
                  Ти сам приймаєш рішення про кожну зміну: виправляй слова, додавай речення чи придумуй нову назву.
                </p>

                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="editor-title-input"
                      className="block text-xs font-semibold text-[#364961]"
                    >
                      Назва твору
                    </label>
                    <input
                      id="editor-title-input"
                      type="text"
                      value={storyTitle}
                      onChange={(e) => onUpdateTitle(e.target.value)}
                      placeholder={DEFAULT_STORY_TITLE}
                      className="mt-1.5 w-full rounded-xl border border-[#c9d7e7] bg-[#fcfdff] px-3.5 py-2.5 text-sm font-semibold text-[#1e2a3b] focus:border-[#2c609e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2c609e]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="editor-author-input"
                      className="block text-xs font-semibold text-[#364961]"
                    >
                      Ім’я автора
                    </label>
                    <input
                      id="editor-author-input"
                      type="text"
                      value={authorName}
                      onChange={(e) => onUpdateAuthor(e.target.value)}
                      placeholder="Напиши своє ім’я"
                      className="mt-1.5 w-full rounded-xl border border-[#c9d7e7] bg-[#fcfdff] px-3.5 py-2.5 text-sm text-[#1e2a3b] focus:border-[#2c609e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2c609e]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="editor-body-textarea"
                      className="block text-xs font-semibold text-[#364961]"
                    >
                      Текст історії (абзаци розділяй порожнім рядком)
                    </label>
                    <textarea
                      id="editor-body-textarea"
                      value={baseStoryText}
                      onChange={(e) => onUpdateEditedStory(e.target.value)}
                      rows={11}
                      className="mt-1.5 w-full resize-y rounded-xl border border-[#c9d7e7] bg-[#fcfdff] p-3.5 font-storybook text-sm leading-relaxed text-[#1e2a3b] focus:border-[#2c609e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2c609e]/20 sm:text-base"
                    />
                  </div>
                </div>

                {/* Self-check inside Editor */}
                <div className="mt-5 border-t border-[#e7eef6] pt-4">
                  <h3 className="text-xs font-bold text-[#2c609e]">
                    Стань редактором своєї історії:
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {EDITOR_REFLECTION_QUESTIONS.map((q) => (
                      <li key={q.key}>
                        <label className="flex cursor-pointer items-start gap-2 text-xs text-[#3b4e65]">
                          <input
                            type="checkbox"
                            checked={editorChecklist[q.key]}
                            onChange={() => onToggleChecklist(q.key)}
                            className="mt-0.5 h-3.5 w-3.5 rounded border-[#adc2da] text-[#2c609e]"
                          />
                          <span>{q.label}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'workshop' && (
              <div className="rounded-2xl border border-[#dcd6ec] bg-white p-6 shadow-[0_12px_30px_-16px_rgba(30,42,59,0.14)]">
                <div className="flex items-center gap-2 text-[#4e3f73]">
                  <Wand2 className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-storybook text-xl font-bold text-[#1e2a3b]">
                    Майстерня красивих речень
                  </h2>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52647c]">
                  Обери одне речення зі своєї казки та спробуй зробити його ще виразнішим. Оригінальний варіант збережеться поруч для порівняння.
                </p>

                {/* 3 Techniques */}
                <div className="mt-4 space-y-2 rounded-xl bg-[#f7f5fc] p-3.5 text-xs">
                  {SENTENCE_WORKSHOP_EXAMPLES.map((ex) => (
                    <div key={ex.technique} className="leading-relaxed text-[#3a3054]">
                      <span className="font-bold text-[#5f5082]">{ex.technique}:</span>{' '}
                      <span className="text-[#6c6482]">{ex.before}</span> →{' '}
                      <span className="font-medium text-[#1e2a3b]">{ex.after}</span>
                    </div>
                  ))}
                </div>

                {availableSentences.length > 0 ? (
                  <div className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="workshop-sentence-select"
                        className="block text-xs font-semibold text-[#364961]"
                      >
                        Обери речення з твоєї історії:
                      </label>
                      <select
                        id="workshop-sentence-select"
                        value={selectedSentenceIndex}
                        onChange={(e) => setSelectedSentenceIndex(Number(e.target.value))}
                        className="mt-1.5 w-full rounded-xl border border-[#cfc6e6] bg-[#fcfbff] px-3 py-2.5 text-sm text-[#1e2a3b] focus:border-[#5f5082] focus:outline-none"
                      >
                        {availableSentences.map((sentence, idx) => (
                          <option key={idx} value={idx}>
                            {idx + 1}. {sentence.length > 68 ? `${sentence.slice(0, 68)}...` : sentence}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="rounded-xl border border-[#e6e9f2] bg-[#fafbfe] p-3">
                      <div className="text-[11px] font-semibold text-[#64748b]">
                        Оригінальне речення:
                      </div>
                      <p className="mt-1 font-storybook text-sm text-[#364961]">
                        {availableSentences[selectedSentenceIndex]}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="workshop-draft-input"
                        className="block text-xs font-semibold text-[#364961]"
                      >
                        Твій оновлений варіант:
                      </label>
                      <textarea
                        id="workshop-draft-input"
                        value={workshopDraft}
                        onChange={(e) => setWorkshopDraft(e.target.value)}
                        rows={3}
                        className="mt-1.5 w-full resize-y rounded-xl border border-[#cfc6e6] bg-white p-3 font-storybook text-sm leading-relaxed text-[#1e2a3b] focus:border-[#5f5082] focus:outline-none focus:ring-2 focus:ring-[#5f5082]/20"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleWorkshopApply}
                      disabled={
                        !workshopDraft.trim() ||
                        workshopDraft.trim() === availableSentences[selectedSentenceIndex]
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5f5082] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4c3e6b] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Застосувати до історії</span>
                    </button>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-[#52647c]">
                    Додай речення в редакторі, щоб попрацювати з ними в майстерні.
                  </p>
                )}

                {/* Before / After Comparison Log */}
                {sentenceRevisions.length > 0 && (
                  <div className="mt-6 border-t border-[#ece8f5] pt-4">
                    <h3 className="text-xs font-bold text-[#4e3f73]">
                      Порівняння «Було — Стало»:
                    </h3>
                    <div className="mt-3 space-y-3">
                      {sentenceRevisions.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-xl border border-[#e3def0] bg-[#faf9fd] p-3 text-xs"
                        >
                          <div className="text-[#6c6482]">
                            <span className="font-semibold">Було:</span> {rev.original}
                          </div>
                          <div className="mt-1 font-medium text-[#1e2a3b]">
                            <span className="font-semibold text-[#5f5082]">Стало:</span> {rev.improved}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRevertSentenceRevision(rev.id)}
                            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5f5082] hover:underline cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>Повернути початкове речення</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'cover' && (
              <div className="rounded-2xl border border-[#d6e2ef] bg-white p-6 shadow-[0_12px_30px_-16px_rgba(30,42,59,0.14)]">
                <div className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-[#c47a22]" aria-hidden="true" />
                  <h2 className="font-storybook text-xl font-bold text-[#1e2a3b]">
                    Обкладинка моєї казки
                  </h2>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52647c]">
                  Придумай назву, зазнач своє ім’я та обери зимову обкладинку. Вона автоматично з’явиться в PDF та Word.
                </p>

                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="cover-title-input"
                      className="block text-xs font-semibold text-[#364961]"
                    >
                      Назва книжечки
                    </label>
                    <input
                      id="cover-title-input"
                      type="text"
                      value={storyTitle}
                      onChange={(e) => onUpdateTitle(e.target.value)}
                      placeholder={DEFAULT_STORY_TITLE}
                      className="mt-1.5 w-full rounded-xl border border-[#c9d7e7] bg-[#fcfdff] px-3.5 py-2.5 text-sm font-semibold text-[#1e2a3b] focus:border-[#2c609e] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cover-author-input"
                      className="block text-xs font-semibold text-[#364961]"
                    >
                      Ім’я автора
                    </label>
                    <input
                      id="cover-author-input"
                      type="text"
                      value={authorName}
                      onChange={(e) => onUpdateAuthor(e.target.value)}
                      placeholder="Напиши своє ім’я"
                      className="mt-1.5 w-full rounded-xl border border-[#c9d7e7] bg-[#fcfdff] px-3.5 py-2.5 text-sm text-[#1e2a3b] focus:border-[#2c609e] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#364961]">
                      Обери одну з трьох зимових обкладинок:
                    </span>
                    <div className="mt-2.5 space-y-2.5">
                      {COVER_THEMES.map((theme) => {
                        const isSelected = theme.id === coverTheme;
                        return (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => onSelectCoverTheme(theme.id)}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 p-3 text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#2c609e] bg-[#f4f8fd]'
                                : 'border-[#e2eaf3] bg-white hover:border-[#bdd1e6]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                aria-hidden="true"
                                className={`h-10 w-8 shrink-0 rounded-md border ${theme.previewBg} ${theme.previewBorder}`}
                              />
                              <div>
                                <div className="text-sm font-bold text-[#1e2a3b]">
                                  {theme.name}
                                </div>
                                <div className="text-xs text-[#52647c]">
                                  {theme.subtitle}
                                </div>
                              </div>
                            </div>
                            {isSelected && (
                              <Check className="h-4 w-4 shrink-0 text-[#2c609e]" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowBookletView(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2c609e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#234e82] transition-colors cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Побачити готову книжечку</span>
                  </button>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </section>
  );
};
