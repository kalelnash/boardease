import { useSyncExternalStore } from 'react';

// Global "members only" prompt: any component can call promptLogin() to open
// the sign-in modal (e.g. when a guest clicks a heart or Reserve).
// AuthPromptHost (mounted once in App.jsx) renders the actual modal.
let open = false;
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());

export function promptLogin() {
  open = true;
  emit();
}
export function closeLoginPrompt() {
  open = false;
  emit();
}
function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function useAuthPromptOpen() {
  return useSyncExternalStore(subscribe, () => open, () => false);
}
