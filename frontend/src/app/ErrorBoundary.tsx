import { Component, type ErrorInfo, type ReactNode } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { PermissionDenied } from '../components/ui/Feedback';

interface BoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <div className="mx-auto max-w-lg p-8 text-center" role="alert">
        <h1 className="font-display text-3xl leading-tight text-ink-900">Something went wrong</h1>
        <p className="mt-3 text-sm text-ink-700/70">
          The page could not be displayed. You can try again or reload the application.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button
            type="button"
            onClick={() => this.setState({ error: null })}
          >
            Try again
          </Button>
          <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
            Reload page
          </Button>
        </div>
      </div>
    );
  }
}

function routeErrorMessage(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return 'This page does not exist.';
    }

    return `The server returned ${error.status}.`;
  }

  return 'The page could not be displayed because of an unexpected error.';
}

export function RouteErrorBoundary() {
  const error = useRouteError();
  const isForbidden = isRouteErrorResponse(error) && error.status === 403;

  return (
    <div className="mx-auto max-w-lg p-8" role="alert">
      {isForbidden ? (
        <PermissionDenied />
      ) : (
        <>
          <h1 className="font-display text-3xl leading-tight text-ink-900">Unable to load this page</h1>
          <p className="mt-3 text-sm text-ink-700/70">{routeErrorMessage(error)}</p>
        </>
      )}
      <div className="mt-6 flex gap-3">
        <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
          Reload page
        </Button>
        <a
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
        >
          Back to auctions
        </a>
      </div>
    </div>
  );
}
