import { describe, expect, it } from 'vitest';

describe('ApplyFlow', () => {
  it('uses expected API base default', () => {
    const api = import.meta.env.VITE_API_URL || '/api';
    expect(api).toBe('/api');
  });
});
