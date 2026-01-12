import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Used to render fallback UI after an error is thrown.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Used for logging/reporting.
    console.group("ErrorBoundary caught an error");
    console.error(error);
    console.error(errorInfo);
    console.groupEnd();
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ border: "1px solid #ef4444", padding: 12, borderRadius: 8 }}>
          <h3 style={{ marginTop: 0 }}>Fallback UI:Some component got crashed</h3>
          <p style={{ margin: "8px 0" }}>
            this is Fallback Component and the Error: <code>{this.state.error?.message}</code>
          </p>
          <button onClick={this.reset}>Reset boundary State</button>
        </div>
      );
    }

    return this.props.children;
  }
}
