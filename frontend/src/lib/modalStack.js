export function createModalStack() {
  let next = 0;
  const active = [];

  return {
    push() {
      const id = ++next;
      active.push(id);
      return id;
    },
    remove(id) {
      const index = active.indexOf(id);
      if (index !== -1) active.splice(index, 1);
    },
    isTop(id) {
      return active[active.length - 1] === id;
    },
  };
}

// Shared stack so every modal (quick-view, owner modals, etc.) coordinates Escape.
export const sharedModalStack = createModalStack();
