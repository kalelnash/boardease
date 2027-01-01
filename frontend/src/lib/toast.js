// toast.success('Saved'), toast.error('Failed'), toast.info('Note')
const listeners = new Set();
let counter = 0;
function push(type, message) { listeners.forEach((fn) => fn({ id: ++counter, type, message })); }
export const toast = {
  success: (m) => push('success', m),
  error: (m) => push('error', m),
  info: (m) => push('info', m),
};
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
