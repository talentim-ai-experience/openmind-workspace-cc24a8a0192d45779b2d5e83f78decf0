import type { AssistantMessageActionsProps } from '../types/chat';
import { ChallengeResponseButton } from './challenge-response-button';
import { CopyMessageButton } from './copy-message-button';
import { ResponseFeedback } from './response-feedback';

export function AssistantMessageActions({
  text,
  challengeDisabled,
  onChallenge,
}: AssistantMessageActionsProps) {
  return (
    <div className="message-actions">
      <ChallengeResponseButton
        disabled={challengeDisabled}
        onChallenge={() => onChallenge(text)}
      />
      <ResponseFeedback />
      <CopyMessageButton text={text} />
    </div>
  );
}
