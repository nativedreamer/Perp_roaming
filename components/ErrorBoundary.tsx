import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('PERP_ROAMING Uncaught Error Caught by Boundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleRecover = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  private handleHardReset = () => {
    try {
      sessionStorage.clear();
    } catch {}
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-bg p-4 text-fg">
          <div className="w-full max-w-lg rounded-3xl border border-line bg-surface p-6">
            <h2 className="text-base font-semibold">Something went wrong</h2>
            <p className="mt-1 text-sm text-muted">The desk recovered. Paper capital was not touched.</p>
            <p className="mt-4 rounded-xl bg-fill p-3 text-sm text-red">{this.state.error?.message || 'Unexpected error'}</p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={this.handleRecover}
                className="min-h-11 flex-1 rounded-xl bg-fg text-sm font-medium text-bg"
              >
                Resume
              </button>
              <button
                onClick={this.handleHardReset}
                className="min-h-11 rounded-xl bg-fill px-4 text-sm font-medium"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
