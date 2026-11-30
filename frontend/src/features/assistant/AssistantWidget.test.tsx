import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AssistantWidget } from './AssistantWidget';

const assistantMock = vi.hoisted(() => ({ chat: vi.fn() }));

vi.mock('../../services/api/endpoints', () => ({
  assistantApi: assistantMock,
}));

describe('AssistantWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
  });

  it('opens, sends a question, and renders the grounded answer and action', async () => {
    assistantMock.chat.mockResolvedValue({
      reply: 'There are **2 live auctions** right now.',
      intent: 'live_auctions',
      suggestions: ['How do I place a bid?'],
      actions: [{ label: 'Browse all auctions', href: '/search' }],
      sources: [],
      context: { authenticated: false, live_auctions: 2, page: 'Home' },
    });

    render(
      <MemoryRouter>
        <AssistantWidget />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open AliAuction assistant' }));

    expect(screen.getByRole('dialog', { name: 'AliAuction assistant' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Ask the assistant'), {
      target: { value: 'What is live?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => expect(screen.getByText('2 live auctions')).toBeInTheDocument());

    expect(screen.getByRole('link', { name: 'Browse all auctions' })).toHaveAttribute(
      'href',
      '/search',
    );
    expect(assistantMock.chat).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'What is live?', page: '/' }),
    );
  });

  it('closes with Escape and returns the launcher', () => {
    render(
      <MemoryRouter>
        <AssistantWidget />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open AliAuction assistant' }));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog', { name: 'AliAuction assistant' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open AliAuction assistant' })).toBeInTheDocument();
  });
});
