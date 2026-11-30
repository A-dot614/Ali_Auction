import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="mx-auto max-w-xl py-10">
      <div className="surface overflow-hidden text-center">
        <div className="h-1 w-full bg-gradient-to-r from-brand-700 via-brass-400 to-brand-700" />
        <div className="px-6 py-12 sm:px-10">
          <p className="eyebrow text-brass-600">Error 404</p>
          <h1 className="font-display mt-3 text-4xl text-ink-900">Page not found</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-700/65">
            The lot or page you were looking for does not exist or is no longer available.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary">
              Back to auctions
            </Link>
            <Link to="/search" className="btn-outline">
              Search catalogue
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
