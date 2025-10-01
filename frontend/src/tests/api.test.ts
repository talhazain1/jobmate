import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiFetch } from '@/lib/api';

// Mock Firebase auth
vi.mock('@/lib/auth', () => ({
  getValidIdToken: vi.fn(),
  forceRefreshIdTokenOnce: vi.fn(),
  logout: vi.fn(),
}));

// Mock fetch
global.fetch = vi.fn();

describe('API Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should include authorization header when token is available', async () => {
    const { getValidIdToken } = await import('@/lib/auth');
    vi.mocked(getValidIdToken).mockResolvedValue('test-token');
    vi.mocked(fetch).mockResolvedValue(new Response('{}', { status: 200 }));

    await apiFetch('/test');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/test'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer test-token',
        }),
      })
    );
  });

  it('should handle 401 responses with token refresh', async () => {
    const { getValidIdToken, forceRefreshIdTokenOnce } = await import('@/lib/auth');
    vi.mocked(getValidIdToken)
      .mockResolvedValueOnce('old-token')
      .mockResolvedValueOnce('new-token');
    vi.mocked(forceRefreshIdTokenOnce).mockResolvedValue('new-token');
    
    // First call returns 401, second call succeeds
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response('Unauthorized', { status: 401 }))
      .mockResolvedValueOnce(new Response('{}', { status: 200 }));

    await apiFetch('/test');

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(forceRefreshIdTokenOnce).toHaveBeenCalled();
  });
});
