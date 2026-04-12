import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, border: '2px solid #cc0000', margin: 16 }}>
          <h2 style={{ color: '#cc0000' }}>Something went wrong</h2>
          <p>{this.state.error?.message ?? 'Unknown error'}</p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{ padding: '8px 16px', marginTop: 8 }}
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
