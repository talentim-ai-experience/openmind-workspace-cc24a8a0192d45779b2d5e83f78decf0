import { MAX_MESSAGE_LENGTH } from '../constants/limits';
import { buildChallengeDraft } from './challenge-draft';

const PROMPT = 'What evidence supports this claim?';
const MARKER = '… [quote shortened]';

describe('buildChallengeDraft', () => {
  it('quotes every line, including blank lines, before the prompt', () => {
    expect(buildChallengeDraft('', 'First\n\nSecond\r\nThird\n')).toBe(
      `> First\n> \n> Second\n> Third\n\n${PROMPT}`,
    );
  });

  it('appends to existing text', () => {
    expect(buildChallengeDraft('My thoughts\n', 'Claim')).toBe(
      `My thoughts\n\n> Claim\n\n${PROMPT}`,
    );
  });

  it('replaces a whitespace-only draft', () => {
    expect(buildChallengeDraft('  \n', 'Claim')).toBe(`> Claim\n\n${PROMPT}`);
  });

  it('does not repeat the challenge already at the end of the draft', () => {
    const draft = buildChallengeDraft('My thoughts', 'Claim');
    expect(buildChallengeDraft(draft, 'Claim')).toBe(draft);
  });

  it('does not repeat an earlier challenge followed by another one', () => {
    const first = buildChallengeDraft('', 'Reply A');
    const both = buildChallengeDraft(first, 'Reply B');
    expect(both).toBe(`> Reply A\n\n${PROMPT}\n\n> Reply B\n\n${PROMPT}`);
    expect(buildChallengeDraft(both, 'Reply A')).toBe(both);
  });

  it('adds a reply that only matches the last line of a quoted reply', () => {
    const draft = buildChallengeDraft('', 'First\nClaim');
    expect(buildChallengeDraft(draft, 'Claim')).toBe(
      `${draft}\n\n> Claim\n\n${PROMPT}`,
    );
  });

  it('shortens long quotes to the message limit and stays stable', () => {
    const text = 'a'.repeat(MAX_MESSAGE_LENGTH);
    const draft = buildChallengeDraft('My thoughts', text);
    expect(draft).toHaveLength(MAX_MESSAGE_LENGTH);
    expect(draft.startsWith('My thoughts\n\n> aaa')).toBe(true);
    expect(draft.endsWith(`a${MARKER}\n\n${PROMPT}`)).toBe(true);
    expect(buildChallengeDraft(draft, text)).toBe(draft);
  });

  it('does not repeat a shortened challenge after earlier text is removed', () => {
    const text = 'a'.repeat(MAX_MESSAGE_LENGTH);
    const draft = buildChallengeDraft('x'.repeat(100), text);
    const edited = draft.slice(102);
    expect(edited.startsWith('> aaa')).toBe(true);
    expect(buildChallengeDraft(edited, text)).toBe(edited);
  });

  it('adds a different reply after a shortened challenge', () => {
    const text = 'a'.repeat(MAX_MESSAGE_LENGTH);
    const edited = buildChallengeDraft('x'.repeat(100), text).slice(102);
    expect(buildChallengeDraft(edited, 'Claim')).toBe(
      `${edited}\n\n> Claim\n\n${PROMPT}`,
    );
  });

  it('adds a reply that continues another reply ending in an ellipsis', () => {
    const draft = buildChallengeDraft('', 'Claim…');
    expect(buildChallengeDraft(draft, 'Claim… with new evidence')).toBe(
      `${draft}\n\n> Claim… with new evidence\n\n${PROMPT}`,
    );
  });

  it.each(['', 'a'])('never splits an emoji when shortening (%j)', (start) => {
    const draft = buildChallengeDraft('', start + '🙂'.repeat(5000));
    expect(draft.length).toBeLessThanOrEqual(MAX_MESSAGE_LENGTH);
    expect(draft).toContain(`🙂${MARKER}\n\n${PROMPT}`);
  });

  it('leaves the draft unchanged when only half an emoji would fit', () => {
    const draft = 'x'.repeat(7940);
    expect(buildChallengeDraft(draft, `🙂${'a'.repeat(50)}`)).toBe(draft);
  });

  it('adds a complete short quote that exactly reaches the limit', () => {
    const draft = 'x'.repeat(7959);
    const result = buildChallengeDraft(draft, 'a');
    expect(result).toBe(`${draft}\n\n> a\n\n${PROMPT}`);
    expect(result).toHaveLength(MAX_MESSAGE_LENGTH);
  });

  it('leaves the draft unchanged when no quote fits', () => {
    const draft = 'a'.repeat(MAX_MESSAGE_LENGTH - 10);
    expect(buildChallengeDraft(draft, 'Claim')).toBe(draft);
  });
});
