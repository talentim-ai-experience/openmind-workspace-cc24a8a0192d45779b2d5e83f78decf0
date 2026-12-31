import type { RefObject } from 'react';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};
export type ChatTurn = {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
};
export type ChatAnswer = { answer: string };
export type ComposerProps = {
  draft: string;
  disabled: boolean;
  canSend?: boolean;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  onSubmit: () => void;
};
export type ChallengeResponseButtonProps = {
  disabled: boolean;
  onChallenge: () => void;
};
export type AssistantMessageActionsProps = {
  text: string;
  challengeDisabled: boolean;
  onChallenge: (messageText: string) => void;
};
