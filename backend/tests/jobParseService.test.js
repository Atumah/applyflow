import { jest, describe, test, expect, afterEach } from '@jest/globals';
import { importFromUrl } from '../src/services/jobParseService.js';

describe('jobParseService', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('importFromUrl throws URL_IMPORT_FAILED when fetch fails', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('network error'));

    await expect(importFromUrl('https://example.com/jobs/123')).rejects.toMatchObject({
      code: 'URL_IMPORT_FAILED',
      statusCode: 422,
    });
  });

  test('importFromUrl throws URL_IMPORT_FAILED on non-OK response', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      text: async () => '',
    });

    await expect(importFromUrl('https://example.com/jobs/123')).rejects.toMatchObject({
      code: 'URL_IMPORT_FAILED',
      statusCode: 422,
    });
  });
});
