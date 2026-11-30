import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { usePageMeta } from './usePageMeta';

describe('usePageMeta', () => {
  beforeEach(() => {
    document.title = 'Initial title';
  });

  afterEach(() => {
    document
      .querySelectorAll('meta[data-test-meta], meta[property], meta[name="description"], link[rel="canonical"]')
      .forEach((element) => element.remove());
  });

  it('sets the title, description, Open Graph tags and canonical URL', () => {
    renderHook(() =>
      usePageMeta({
        title: 'Buyer dashboard',
        description: 'Your bids at a glance.',
        path: '/buyer/dashboard',
      }),
    );

    expect(document.title).toBe('Buyer dashboard · AliAuction.ca');
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      'Your bids at a glance.',
    );
    expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'Buyer dashboard · AliAuction.ca',
    );
    expect(document.querySelector('meta[property="og:type"]')).toHaveAttribute(
      'content',
      'website',
    );
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new URL('/buyer/dashboard', window.location.origin).toString(),
    );
  });

  it('adds an absolute og:image and removes created tags on unmount', () => {
    const { unmount } = renderHook(() =>
      usePageMeta({ title: 'Listing', path: '/listings/1', image: '/images/listing.png' }),
    );

    expect(document.querySelector('meta[property="og:image"]')).toHaveAttribute(
      'content',
      new URL('/images/listing.png', window.location.origin).toString(),
    );

    unmount();

    expect(document.querySelector('meta[property="og:image"]')).toBeNull();
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
