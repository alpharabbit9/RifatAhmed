"use client";

import * as React from "react";

/** Decoration that fails (no WebGL, say) renders nothing instead of an error. */
export class SilentBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
