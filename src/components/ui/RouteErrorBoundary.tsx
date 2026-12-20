import React, { Component, ReactNode, ErrorInfo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';

/**
 * React error boundary for lazy-loaded route failures.
 *
 * Catches errors thrown during dynamic import() or render of a route component,
 * displays a user-friendly error state without exposing stack traces, and
 * provides a retry action plus a link back to the homepage.
 */
interface RouteErrorBoundaryProps {
  children: ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
}

export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error for debugging but never expose it to the customer.
    console.error('Route error boundary caught an error:', error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="flex flex-col items-center justify-center gap-4 min-h-[300px] p-6 text-center"
          role="alert"
          aria-label="Page failed to load"
        >
          <div
            className="w-10 h-10 rounded-full border border-[var(--dex-border)] border-t-[var(--dex-brand)] motion-safe:animate-spin flex items-center justify-center"
            aria-hidden="true"
          >
            <RefreshCw className="w-5 h-5 text-[var(--dex-brand)]" aria-hidden="true" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--dex-text-primary)]">
            Something went wrong
          </h2>
          <p className="text-sm sm:text-base text-[var(--dex-text-secondary)] max-w-[400px]">
            We couldn&rsquo;t load this page. Please try again or return to the homepage.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] bg-[var(--dex-brand)] rounded-[var(--dex-radius-lg)] hover:bg-[var(--dex-forest)] min-h-[40px] whitespace-nowrap dex-press"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Try again</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--dex-text-primary)] bg-[var(--dex-surface-muted)] border border-[var(--dex-border)] rounded-[var(--dex-radius-lg)] hover:bg-[var(--dex-pale)] min-h-[40px] whitespace-nowrap dex-press"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
