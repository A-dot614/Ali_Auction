import { useEffect } from 'react';

const SITE_NAME = 'AliAuction.ca';
const DEFAULT_DESCRIPTION =
  'Bid on unique items from sellers across Canada on AliAuction.ca, a secure online auction marketplace.';

export interface PageMeta {
  title: string;
  description?: string;
  /** Path or absolute URL used for the canonical and og:url tags. */
  path?: string;
  image?: string;
}

function absoluteUrl(path?: string): string {
  const target = path ?? `${window.location.pathname}${window.location.search}`;

  return new URL(target, window.location.origin).toString();
}

/**
 * Client-side head metadata. This SPA is not server-rendered; crawlers that do
 * not execute JavaScript will only ever see the defaults in index.html.
 */
export function usePageMeta({ title, description = DEFAULT_DESCRIPTION, path, image }: PageMeta): void {
  useEffect(() => {
    const fullTitle = `${title} · ${SITE_NAME}`;
    const url = absoluteUrl(path);
    const created: Element[] = [];

    document.title = fullTitle;

    const setMeta = (name: string, content: string, property = false) => {
      const attribute = property ? 'property' : 'name';
      let tag = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);

      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, name);
        document.head.append(tag);
        created.push(tag);
      }

      tag.content = content;
    };

    setMeta('description', description);
    setMeta('og:title', fullTitle, true);
    setMeta('og:description', description, true);
    setMeta('og:type', 'website', true);
    setMeta('og:url', url, true);
    setMeta('og:site_name', SITE_NAME, true);

    if (image) {
      setMeta('og:image', new URL(image, window.location.origin).toString(), true);
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
      created.push(canonical);
    }

    canonical.href = url;

    return () => {
      created.forEach((element) => element.remove());
    };
  }, [title, description, path, image]);
}
