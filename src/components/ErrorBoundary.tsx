import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary caught an error]:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
          <div className="wii-channel p-8 max-w-lg bg-white rounded-3xl border-4 border-rose-300 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-3xl mx-auto mb-4 border-2 border-rose-300">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h1 className="text-2xl font-black text-slate-800 mb-2">FinFlow Wii Error Recovery</h1>
            <p className="text-sm font-bold text-slate-500 mb-4">
              An unexpected display error occurred. The application was prevented from showing a
              blank screen.
            </p>
            <div className="bg-slate-900 text-rose-400 p-3 rounded-xl text-xs font-mono text-left mb-6 overflow-x-auto max-h-32">
              {this.state.error?.toString() || 'Unknown rendering error'}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="wii-button px-6 py-3 rounded-2xl font-extrabold text-sm text-slate-700 hover:scale-105 transition"
            >
              <i className="fa-solid fa-rotate-right mr-2"></i>
              Reload FinFlow Desktop
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
