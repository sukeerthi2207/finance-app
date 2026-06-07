import React from "react";
import { INSTITUTION } from "../config/institution.js";

export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="auth-page">
          <div className="auth-card glass-panel" style={{ maxWidth: 520, textAlign: "center" }}>
            <p className="eyebrow">{INSTITUTION.shortName}</p>
            <h1>Something went wrong</h1>
            <p className="muted">{this.state.error.message}</p>
            <button type="button" className="glow-btn" onClick={() => window.location.reload()}>
              Reload application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
