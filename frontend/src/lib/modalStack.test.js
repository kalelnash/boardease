import { describe, expect, it } from 'vitest';
import { createModalStack } from './modalStack';

describe('modal stack', () => {
  it('makes the outer modal topmost after the inner modal closes', () => {
    const stack = createModalStack();
    const outer = stack.push();
    const inner = stack.push();

    expect(stack.isTop(inner)).toBe(true);
    stack.remove(inner);
    expect(stack.isTop(outer)).toBe(true);
  });
});
