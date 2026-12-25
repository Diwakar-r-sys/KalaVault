import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught app error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] text-[#111312] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-white border border-[#E5E3DC] rounded-2xl p-8 text-center">
            <h1 className="font-display text-2xl font-bold tracking-tight mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-[#525654] mb-6 leading-relaxed">
              We ran into a temporary issue loading this view. Reload the page to continue.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#111312] text-white rounded-full hover:bg-[#2a2d2b] transition-colors cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
