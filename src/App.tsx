import {useEffect, useState} from 'react';
import {IntroScreen} from './components/IntroScreen';
import {ResetConfirmModal} from './components/ResetConfirmModal';
import {StopWorkspace} from './components/StopWorkspace';
import {StoryStudio} from './components/StoryStudio';
import {TopBar} from './components/TopBar';
import {WinterBackdrop} from './components/WinterBackdrop';
import {STOPS} from './data/stops';
import {
  CoverThemeId,
  EditorChecklistState,
  StageId,
  StopKey,
  StoryState,
} from './types/story';
import {clearStoryState, loadStoryState, saveStoryState} from './utils/storage';
import {combineAnswersVerbatim} from './utils/textAnalysis';

const STAGE_ORDER: StageId[] = ['intro', 'stop1', 'stop2', 'stop3', 'stop4', 'story'];

export default function App() {
  const [state, setState] = useState<StoryState>(() => loadStoryState());
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Persist every progress change locally in browser localStorage
  useEffect(() => {
    saveStoryState(state);
  }, [state]);

  const hasSavedProgress =
    state.currentStage !== 'intro' ||
    Object.values(state.answers).some((val) => val.trim().length > 0);

  const navigateToStage = (stage: StageId) => {
    const targetIndex = STAGE_ORDER.indexOf(stage);
    setState((prev) => ({
      ...prev,
      currentStage: stage,
      highestUnlockedIndex: Math.max(prev.highestUnlockedIndex, targetIndex),
      hasSeenStoryBloom: prev.hasSeenStoryBloom || stage === 'story',
    }));
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleChangeAnswer = (stopId: StopKey, value: string) => {
    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [stopId]: value,
      },
    }));
  };

  const handleApplySentenceRevision = (original: string, improved: string) => {
    setState((prev) => {
      const currentBase =
        prev.editedStoryText !== null
          ? prev.editedStoryText
          : combineAnswersVerbatim(prev.answers);

      const updatedText = currentBase.includes(original)
        ? currentBase.replace(original, improved)
        : currentBase;

      return {
        ...prev,
        editedStoryText: updatedText,
        sentenceRevisions: [
          {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            original,
            improved,
            createdAt: Date.now(),
          },
          ...prev.sentenceRevisions,
        ],
      };
    });
  };

  const handleRevertSentenceRevision = (revisionId: string) => {
    setState((prev) => {
      const target = prev.sentenceRevisions.find((r) => r.id === revisionId);
      if (!target) return prev;
      const currentBase =
        prev.editedStoryText !== null
          ? prev.editedStoryText
          : combineAnswersVerbatim(prev.answers);
      const revertedText = currentBase.includes(target.improved)
        ? currentBase.replace(target.improved, target.original)
        : currentBase;

      return {
        ...prev,
        editedStoryText: revertedText,
        sentenceRevisions: prev.sentenceRevisions.filter((r) => r.id !== revisionId),
      };
    });
  };

  const handleConfirmReset = () => {
    const fresh = clearStoryState();
    setState(fresh);
    setResetModalOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const activeStop = STOPS.find((s) => s.id === state.currentStage);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <WinterBackdrop celebrationBoost={state.currentStage === 'story'} />

      <TopBar
        currentStage={state.currentStage}
        highestUnlockedIndex={state.highestUnlockedIndex}
        onNavigate={navigateToStage}
        onRequestReset={() => setResetModalOpen(true)}
      />

      <main className="relative z-10">
        {state.currentStage === 'intro' && (
          <IntroScreen
            hasSavedProgress={hasSavedProgress}
            savedStage={state.currentStage}
            onStartJourney={() => navigateToStage('stop1')}
            onContinueJourney={() => {
              const target =
                STAGE_ORDER[Math.min(state.highestUnlockedIndex, STAGE_ORDER.length - 1)] ||
                'stop1';
              navigateToStage(target === 'intro' ? 'stop1' : target);
            }}
          />
        )}

        {activeStop && (
          <StopWorkspace
            stop={activeStop}
            answer={state.answers[activeStop.id]}
            highestUnlockedIndex={state.highestUnlockedIndex}
            answers={state.answers}
            onChangeAnswer={handleChangeAnswer}
            onBack={() => {
              const currentIdx = STAGE_ORDER.indexOf(activeStop.id);
              const prevStage = STAGE_ORDER[Math.max(0, currentIdx - 1)];
              navigateToStage(prevStage);
            }}
            onNext={() => {
              const currentIdx = STAGE_ORDER.indexOf(activeStop.id);
              const nextStage = STAGE_ORDER[Math.min(STAGE_ORDER.length - 1, currentIdx + 1)];
              navigateToStage(nextStage);
            }}
            onJumpToStage={navigateToStage}
          />
        )}

        {state.currentStage === 'story' && (
          <StoryStudio
            answers={state.answers}
            storyTitle={state.storyTitle}
            authorName={state.authorName}
            editedStoryText={state.editedStoryText}
            continuationOpen={state.continuationOpen}
            continuationText={state.continuationText}
            coverTheme={state.coverTheme}
            editorChecklist={state.editorChecklist}
            sentenceRevisions={state.sentenceRevisions}
            onUpdateTitle={(title) =>
              setState((prev) => ({...prev, storyTitle: title}))
            }
            onUpdateAuthor={(author) =>
              setState((prev) => ({...prev, authorName: author}))
            }
            onUpdateEditedStory={(text) =>
              setState((prev) => ({...prev, editedStoryText: text}))
            }
            onResetEditedStoryToAnswers={() =>
              setState((prev) => ({...prev, editedStoryText: null}))
            }
            onToggleContinuation={(open) =>
              setState((prev) => ({...prev, continuationOpen: open}))
            }
            onUpdateContinuationText={(text) =>
              setState((prev) => ({...prev, continuationText: text}))
            }
            onSelectCoverTheme={(theme: CoverThemeId) =>
              setState((prev) => ({...prev, coverTheme: theme}))
            }
            onToggleChecklist={(key: keyof EditorChecklistState) =>
              setState((prev) => ({
                ...prev,
                editorChecklist: {
                  ...prev.editorChecklist,
                  [key]: !prev.editorChecklist[key],
                },
              }))
            }
            onApplySentenceRevision={handleApplySentenceRevision}
            onRevertSentenceRevision={handleRevertSentenceRevision}
            onBackToStops={() => navigateToStage('stop4')}
          />
        )}
      </main>

      <ResetConfirmModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
