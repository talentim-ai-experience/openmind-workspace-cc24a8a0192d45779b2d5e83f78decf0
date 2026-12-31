// @vitest-environment jsdom
import { useState } from 'react';
import type { ConversationMessageListProps } from '../../../components/shared/conversation-message.types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useConversation } from '../hooks/use-conversation';

vi.mock('../hooks/use-conversation', () => ({
  useConversation: vi.fn(),
}));

vi.mock('../hooks/use-theme', () => ({
  useTheme: () => ({ dark: false, toggle: vi.fn() }),
}));

vi.mock('./chat-header', () => ({
  ChatHeader: ({
    onClear,
    canClear,
  }: {
    onClear: () => void;
    canClear: boolean;
  }) =>
    canClear ? <button onClick={onClear}>Clear conversation</button> : null,
}));

vi.mock('../../../components/shared/conversation-message-list', () => ({
  ConversationMessageList: ({
    messages,
    renderMessageActions,
  }: ConversationMessageListProps) => (
    <>
      <div data-testid="messages">{messages.length} messages</div>
      {messages.map((message) => (
        <div key={message.id} data-testid={`actions-${message.role}`}>
          {renderMessageActions?.(message)}
        </div>
      ))}
    </>
  ),
}));

import { ChatScreen } from './chat-screen';

afterEach(cleanup);

const mockChat = {
  messages: [
    { id: 'user-1', role: 'user', text: 'Hello' },
    { id: 'assistant-1', role: 'assistant', text: 'Hi!\nWelcome.' },
  ],
  isPending: false,
  draft: '',
  sendError: false,
  full: false,
  clear: vi.fn(),
  retryMessage: vi.fn(),
  setDraft: vi.fn(),
  submitMessage: vi.fn(),
} as unknown as ReturnType<typeof useConversation>;

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };

  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };

  vi.clearAllMocks();
  vi.mocked(useConversation).mockReturnValue(mockChat);
});

describe('ChatScreen clear confirmation', () => {
  it('opens confirmation without clearing messages', () => {
    render(<ChatScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear conversation' }));

    expect(screen.getByRole('alertdialog')).toBeTruthy();
    expect(screen.getByTestId('messages').textContent).toBe('2 messages');
    expect(mockChat.clear).not.toHaveBeenCalled();
  });

  it('cancels clearing and preserves messages', () => {
    render(<ChatScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear conversation' }));

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByTestId('messages').textContent).toBe('2 messages');
    expect(mockChat.clear).not.toHaveBeenCalled();
  });

  it('clears messages when confirmation is accepted', () => {
    render(<ChatScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear conversation' }));

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockChat.clear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });
});

describe('ChatScreen challenge action', () => {
  const challenge = '> Hi!\n> Welcome.\n\nWhat evidence supports this claim?';

  function renderWithDraft(initialDraft: string) {
    vi.mocked(useConversation).mockImplementation(() => {
      const [draft, setDraft] = useState(initialDraft);
      return { ...mockChat, draft, setDraft };
    });
    render(<ChatScreen />);
    return screen.getByRole<HTMLTextAreaElement>('textbox');
  }

  function getChallengeButton() {
    return screen.getByRole<HTMLButtonElement>('button', {
      name: 'Challenge response',
    });
  }

  it('fills and focuses the composer without sending', () => {
    const composer = renderWithDraft('');

    fireEvent.click(getChallengeButton());

    expect(composer.value).toBe(challenge);
    expect(document.activeElement).toBe(composer);
    expect(mockChat.submitMessage).not.toHaveBeenCalled();
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Send message' })
        .disabled,
    ).toBe(false);
  });

  it('keeps existing draft text', () => {
    const composer = renderWithDraft('My own thoughts');

    fireEvent.click(getChallengeButton());

    expect(composer.value).toBe(`My own thoughts\n\n${challenge}`);
  });

  it('is offered only on assistant messages', () => {
    render(<ChatScreen />);

    expect(getChallengeButton().closest('[data-testid]')).toBe(
      screen.getByTestId('actions-assistant'),
    );
  });

  it.each([{ isPending: true }, { sendError: true }])(
    'is disabled while the composer is locked: %j',
    (state) => {
      vi.mocked(useConversation).mockReturnValue({
        ...mockChat,
        ...state,
      } as ReturnType<typeof useConversation>);
      render(<ChatScreen />);

      expect(getChallengeButton().disabled).toBe(true);
    },
  );
});
