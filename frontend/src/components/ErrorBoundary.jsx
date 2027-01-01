import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <h1 className="text-2xl font-extrabold">Something went wrong</h1>
        <p className="mt-2 text-slate-500">Please reload the page. If it keeps happening, tell the admin.</p>
        <button onClick={() => window.location.reload()} className="mt-6 rounded-xl bg-brand-500 px-6 py-3 font-bold text-white">Reload</button>
      </div>
    );
  }
}
