import { describe, expect, it } from 'vitest';
import { toMetricPoints } from './analytics';

describe('toMetricPoints', () => {
  it('normalizes arrays of labelled points', () => {
    expect(
      toMetricPoints([
        { label: 'January', value: 120 },
        { name: 'February', count: '80' },
        { month: 'March', total: 45.5 },
      ]),
    ).toEqual([
      { label: 'January', value: 120 },
      { label: 'February', value: 80 },
      { label: 'March', value: 45.5 },
    ]);
  });

  it('normalizes the seller analytics API shapes', () => {
    expect(
      toMetricPoints([
        { month: '2026-11', orders: 2, gmv_minor: 12500 },
        { listing_id: 7, title: 'Vintage camera', bid_count: 9, hammer_price_minor: 4200 },
      ]),
    ).toEqual([
      { label: '2026-11', value: 12500 },
      { label: 'Vintage camera', value: 4200 },
    ]);
  });

  it('normalizes parallel label/value series', () => {
    expect(toMetricPoints({ labels: ['Live', 'Closed'], values: [3, 12] })).toEqual([
      { label: 'Live', value: 3 },
      { label: 'Closed', value: 12 },
    ]);
  });

  it('falls back to numeric object entries', () => {
    expect(toMetricPoints({ active: 2, draft: 5, ignored: '7' })).toEqual([
      { label: 'active', value: 2 },
      { label: 'draft', value: 5 },
    ]);
  });

  it('returns an empty series for unusable payloads', () => {
    expect(toMetricPoints(null)).toEqual([]);
    expect(toMetricPoints([null, 'nope'])).toEqual([]);
  });
});
