import React from 'react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card p-8 max-w-lg mx-auto mt-12 text-center space-y-4">
          <h2 className="text-xl font-display font-semibold text-[var(--text-primary)]">Something went wrong</h2>
          <p className="text-sm text-[var(--text-muted)]">An unexpected error occurred while rendering this section.</p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            Reload page
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
