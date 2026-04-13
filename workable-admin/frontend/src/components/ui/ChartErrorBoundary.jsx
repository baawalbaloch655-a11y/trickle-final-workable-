import { Component } from 'react';

export default class ChartErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.warn('Chart render error:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          height: this.props.height || 260,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: '0.5px dashed var(--color-border-secondary)',
          borderRadius: 8,
        }}>
          <p style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Chart failed to render
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
