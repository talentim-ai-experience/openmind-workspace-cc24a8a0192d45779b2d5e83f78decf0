import { CHAT_COPY as COPY } from '../constants/copy';
import { MAX_MESSAGE_LENGTH } from '../constants/limits';

const SEPARATOR = '\n\n';
const QUOTE_PREFIX = '> ';
const ELLIPSIS = '…';
const MIN_QUOTE_LENGTH = QUOTE_PREFIX.length + 1 + ELLIPSIS.length;

function quoteText(text: string) {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) => `${QUOTE_PREFIX}${line}`)
    .join('\n');
}

function shortenQuote(quote: string, maxLength: number) {
  if (quote.length <= maxLength) return quote;
  const shortened = quote
    .slice(0, maxLength - ELLIPSIS.length)
    // Drop half of a surrogate pair left behind by the cut.
    .replace(/[\uD800-\uDBFF]$/, '');
  return `${shortened}${ELLIPSIS}`;
}

/** Adds a quoted challenge to the draft, keeping the result within the message limit. */
export function buildChallengeDraft(currentDraft: string, messageText: string) {
  const suffix = `${SEPARATOR}${COPY.challengePrompt}`;
  const quote = quoteText(messageText);
  const existing = currentDraft.trimEnd();
  if (existing.endsWith(`${quote}${suffix}`)) return currentDraft;

  const prefix = existing ? `${existing}${SEPARATOR}` : '';
  const quoteSpace = MAX_MESSAGE_LENGTH - prefix.length - suffix.length;
  if (quoteSpace < MIN_QUOTE_LENGTH) return currentDraft;

  return `${prefix}${shortenQuote(quote, quoteSpace)}${suffix}`;
}
