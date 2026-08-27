import React from "react";
import { AlertTriangle } from "lucide-react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-100 dark:bg-stone-900 flex items-center justify-center px-6">
          <div className="text-center max-w-sm">
            <AlertTriangle className="mx-auto text-amber-500" size={48} />
            <h2 className="font-display text-2xl text-slate-800 dark:text-slate-100 mt-4">
              Something went wrong
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
              The app hit an unexpected error. Your data is safe in the browser.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="mt-6 bg-emerald-800 text-white rounded-full px-6 py-2.5 text-sm font-semibold hover:bg-emerald-900 transition-colors"
            >
              Reload app
            </button>
            {this.state.error && (
              <details className="mt-4 text-left">
                <summary className="text-xs text-slate-400 cursor-pointer">Error details</summary>
                <pre className="mt-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg p-3 overflow-auto max-h-40">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
