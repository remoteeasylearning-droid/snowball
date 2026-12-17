import {DEFAULT_AUTHOR_NAME, DEFAULT_STORY_TITLE} from '../data/stops';
import {StoryState} from '../types/story';

const STORAGE_KEY = 'snowglobe_story_quest_v1';

export function createInitialStoryState(): StoryState {
  return {
    currentStage: 'intro',
    highestUnlockedIndex: 0,
    answers: {
      stop1: '',
      stop2: '',
      stop3: '',
      stop4: '',
    },
    storyTitle: DEFAULT_STORY_TITLE,
    authorName: DEFAULT_AUTHOR_NAME,
    editedStoryText: null,
    continuationOpen: false,
    continuationText: '',
    coverTheme: 'crystal',
    editorChecklist: {
      clearHero: false,
      clearSetting: false,
      interestingEvents: false,
      extraDetail: false,
    },
    sentenceRevisions: [],
    hasSeenStoryBloom: false,
  };
}

export function loadStoryState(): StoryState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStoryState();
    const parsed = JSON.parse(raw) as Partial<StoryState>;
    const initial = createInitialStoryState();
    return {
      ...initial,
      ...parsed,
      answers: {
        ...initial.answers,
        ...(parsed.answers ?? {}),
      },
      editorChecklist: {
        ...initial.editorChecklist,
        ...(parsed.editorChecklist ?? {}),
      },
      sentenceRevisions: Array.isArray(parsed.sentenceRevisions)
        ? parsed.sentenceRevisions
        : [],
    };
  } catch {
    return createInitialStoryState();
  }
}

export function saveStoryState(state: StoryState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearStoryState(): StoryState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return createInitialStoryState();
}
