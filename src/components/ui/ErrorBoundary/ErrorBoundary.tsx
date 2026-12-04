import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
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
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Uses the shared design system (same classes as the 404 page), not its own styles.
      return (
        <main className="museum-page">
          <div className="not-found-page section-shell" role="alert">
            <span className="eyebrow">Oups, un imprévu</span>
            <h1>Une erreur est survenue</h1>
            <p>Quelque chose d’inattendu s’est produit. Vous pouvez réessayer.</p>
            {this.state.error && (
              <details>
                <summary>Détails de l’erreur</summary>
                <pre>{this.state.error.message}</pre>
              </details>
            )}
            <button className="hero-cta" type="button" onClick={this.handleReset}>
              Réessayer <span aria-hidden="true">↻</span>
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
