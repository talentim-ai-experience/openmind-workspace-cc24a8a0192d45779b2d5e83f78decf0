import { CHAT_COPY as COPY } from '../constants/copy';
import { MAX_MESSAGE_LENGTH } from '../constants/limits';

const SEPARATOR = '\n\n';
const QUOTE_PREFIX = '> ';
const ELLIPSIS = '…';

function quoteText(text: string) {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) => `${QUOTE_PREFIX}${line}`)
    .join('\n');
}

/** Returns null when no complete reply character fits. */
function fitQuote(quote: string, maxLength: number) {
  if (quote.length <= maxLength) return quote;
  const shortened = quote
    .slice(0, Math.max(0, maxLength - ELLIPSIS.length))
    // Drop half of a surrogate pair left behind by the cut.
    .replace(/[\uD800-\uDBFF]$/, '');
  if (shortened.length <= QUOTE_PREFIX.length) return null;
  return `${shortened}${ELLIPSIS}`;
}

/** Accepts the complete quote or a version shortened by `fitQuote`. */
function isQuoteBlock(block: string, quote: string) {
  if (block === quote) return true;
  if (!block.endsWith(ELLIPSIS)) return false;
  const shortened = block.slice(0, -ELLIPSIS.length);
  return shortened.length > QUOTE_PREFIX.length && quote.startsWith(shortened);
}

/** Quotes never contain the separator, so each one is a single block. */
function hasChallenge(draft: string, quote: string) {
  const blocks = draft.split(SEPARATOR).map((block) => block.trimStart());
  return blocks.some(
    (block, index) =>
      isQuoteBlock(block, quote) &&
      blocks[index + 1]?.startsWith(COPY.challengePrompt),
  );
}

/** Adds a quoted challenge to the draft, keeping the result within the message limit. */
export function buildChallengeDraft(currentDraft: string, messageText: string) {
  const suffix = `${SEPARATOR}${COPY.challengePrompt}`;
  const quote = quoteText(messageText);
  const existing = currentDraft.trimEnd();
  if (hasChallenge(existing, quote)) return currentDraft;

  const prefix = existing ? `${existing}${SEPARATOR}` : '';
  const quoteSpace = MAX_MESSAGE_LENGTH - prefix.length - suffix.length;
  const fittedQuote = fitQuote(quote, quoteSpace);
  if (fittedQuote === null) return currentDraft;

  return `${prefix}${fittedQuote}${suffix}`;
}
