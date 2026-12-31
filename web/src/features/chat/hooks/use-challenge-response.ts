import { useRef } from 'react';
import { buildChallengeDraft } from '../utils/challenge-draft';

export function useChallengeResponse(
  draft: string,
  setDraft: (value: string) => void,
) {
  const composerRef = useRef<HTMLTextAreaElement>(null);

  function challenge(messageText: string) {
    setDraft(buildChallengeDraft(draft, messageText));
    composerRef.current?.focus({ preventScroll: true });
  }

  return { composerRef, challenge };
}
