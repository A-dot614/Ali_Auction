import { usePageMeta } from './usePageMeta';

/** Backwards-compatible title-only wrapper; new pages should call usePageMeta. */
export function useDocumentTitle(title: string): void {
  usePageMeta({ title });
}
