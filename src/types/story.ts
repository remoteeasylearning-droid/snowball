export type StageId = 'intro' | 'stop1' | 'stop2' | 'stop3' | 'stop4' | 'story';

export type StopKey = 'stop1' | 'stop2' | 'stop3' | 'stop4';

export type CoverThemeId = 'crystal' | 'starry' | 'cottage';

export interface StopDefinition {
  id: StopKey;
  number: number;
  shortTitle: string;
  title: string;
  question: string;
  prompts: string[];
  magicWordsLabel: string;
  magicWords: string[];
  illustration: string;
  illustrationAlt: string;
  encouragement: string;
}

export interface CoverTheme {
  id: CoverThemeId;
  name: string;
  subtitle: string;
  previewBg: string;
  previewBorder: string;
  previewText: string;
  previewAccent: string;
  pdfBgHex: string;
  pdfBorderHex: string;
  pdfTextHex: string;
  pdfAccentHex: string;
  docxBgHex: string;
  docxBorderHex: string;
  docxTextHex: string;
}

export interface SentenceRevision {
  id: string;
  original: string;
  improved: string;
  createdAt: number;
}

export interface EditorChecklistState {
  clearHero: boolean;
  clearSetting: boolean;
  interestingEvents: boolean;
  extraDetail: boolean;
}

export interface StoryState {
  currentStage: StageId;
  highestUnlockedIndex: number;
  answers: Record<StopKey, string>;
  storyTitle: string;
  authorName: string;
  /**
   * Combined editable story paragraphs mapped cleanly to the full manuscript.
   * When null, derived directly from `answers` without modifying a single word.
   */
  editedStoryText: string | null;
  continuationOpen: boolean;
  continuationText: string;
  coverTheme: CoverThemeId;
  editorChecklist: EditorChecklistState;
  sentenceRevisions: SentenceRevision[];
  hasSeenStoryBloom: boolean;
}
