import {StopKey} from '../types/story';

/**
 * Counts words accurately for Ukrainian text (including apostrophe words like з'явиться / м'який).
 */
export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  const matches = cleaned.match(/[A-Za-zА-Яа-яІіЇїЄєҐґ0-9''’ʼ-]+/g);
  return matches ? matches.length : 0;
}

/**
 * Counts meaningful sentences for gentle elementary-school progression.
 * Recognizes sentences terminated by ., !, ?, … or distinct non-empty lines with >= 2 words.
 */
export function countMeaningfulSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  // Split by sentence terminators or line breaks while keeping segments meaningful
  const segments = trimmed
    .split(/(?:[.!?…]+|\n+)+/)
    .map((segment) => segment.trim())
    .filter((segment) => countWords(segment) >= 2 && segment.length >= 6);

  return segments.length;
}

/**
 * Extracts individual sentences from the full story for the Sentence Beautification Workshop.
 */
export function extractSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const matches = trimmed.match(/[^.!?\n…]+[.!?…]+/g);
  if (matches && matches.length > 0) {
    return matches.map((s) => s.trim()).filter((s) => countWords(s) >= 2);
  }
  return trimmed
    .split(/\n+/)
    .map((s) => s.trim())
    .filter((s) => countWords(s) >= 2);
}

/**
 * Combines the 4 answers verbatim into clean paragraphs without altering the child's wording.
 */
export function combineAnswersVerbatim(answers: Record<StopKey, string>): string {
  const order: StopKey[] = ['stop1', 'stop2', 'stop3', 'stop4'];
  return order
    .map((key) => answers[key].trim())
    .filter((paragraph) => paragraph.length > 0)
    .join('\n\n');
}

/**
 * Returns the complete list of paragraphs (base story + optional continuation) verbatim.
 */
export function getFullStoryParagraphs(
  baseStoryText: string,
  continuationText: string,
): string[] {
  const baseParagraphs = baseStoryText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const continuationParagraphs = continuationText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return [...baseParagraphs, ...continuationParagraphs];
}

/**
 * Inserts a magic word cleanly into a text buffer at the current cursor position (or end).
 */
export function insertWordAtCursor(
  currentText: string,
  word: string,
  selectionStart?: number | null,
  selectionEnd?: number | null,
): {nextText: string; nextCursor: number} {
  const start = selectionStart ?? currentText.length;
  const end = selectionEnd ?? currentText.length;
  const before = currentText.slice(0, start);
  const after = currentText.slice(end);

  const needsLeadingSpace = before.length > 0 && !/[\s(\n«"']$/.test(before);
  const needsTrailingSpace = after.length > 0 && !/^[\s.,!?;:)\n»"']/.test(after);

  const inserted = `${needsLeadingSpace ? ' ' : ''}${word}${needsTrailingSpace ? ' ' : ''}`;
  const nextText = `${before}${inserted}${after}`;
  const nextCursor = before.length + inserted.length;

  return {nextText, nextCursor};
}
