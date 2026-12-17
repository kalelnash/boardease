import { describe, it, expect } from 'vitest';
import { scoreListings } from './similarity';

const base = { id: 1, title: 'A', description: 'quiet room with wifi good for studying' };

describe('scoreListings', () => {
  it('ranks a listing with identical description first', () => {
    const other = { id: 2, description: 'quiet room with wifi good for studying' };
    const results = scoreListings(base, [other]);
    expect(results[0].id).toBe(2);
    expect(results[0].score).toBeGreaterThan(0.9);
  });

  it('filters out unrelated descriptions (score 0)', () => {
    const other = { id: 2, description: 'shared kitchen you can cook your meals' };
    const results = scoreListings(base, [other]);
    expect(results).toEqual([]);
  });

  it('excludes the target listing itself', () => {
    const results = scoreListings(base, [base, { id: 3, description: 'quiet room wifi' }]);
    expect(results.map(r => r.id)).not.toContain(1);
    expect(results[0].id).toBe(3);
  });

  it('returns empty array for empty input', () => {
    expect(scoreListings(base, [])).toEqual([]);
  });

  it('handles missing descriptions', () => {
    expect(scoreListings({ id: 1 }, [{ id: 2 }])).toEqual([]);
    expect(scoreListings(base, [{ id: 2 }])).toEqual([]);
  });
});
