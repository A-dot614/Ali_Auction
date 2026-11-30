import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuctionCountdown } from './AuctionCountdown';

describe('AuctionCountdown', () => {
  it('shows the remaining time based on server time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

    render(
      <AuctionCountdown
        endsAt="2026-01-02T03:30:00Z"
        serverTime="2026-01-01T00:00:00Z"
        isOpen
      />,
    );

    expect(screen.getByText('1d 3h 30m')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('shows Ended for closed auctions', () => {
    render(
      <AuctionCountdown
        endsAt="2020-01-01T00:00:00Z"
        serverTime="2026-01-01T00:00:00Z"
        isOpen={false}
      />,
    );

    expect(screen.getByText('Ended')).toBeInTheDocument();
    expect(screen.getByText('Auction ended')).toBeInTheDocument();
  });
});
