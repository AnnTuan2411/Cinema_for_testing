import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError, http } from './http';

afterEach(() => vi.restoreAllMocks());

function mockFetch(response: Response) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);
}

describe('http client', () => {
  it('always sends the CSRF header and same-origin credentials', async () => {
    const spy = mockFetch(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    await http('/auth/logout', { method: 'POST' });
    const [url, init] = spy.mock.calls[0]!;
    expect(url).toBe('/api/v1/auth/logout');
    expect(init?.credentials).toBe('same-origin');
    expect((init?.headers as Record<string, string>)['X-Requested-With']).toBe('XMLHttpRequest');
  });

  it('maps API error codes to ApiError', async () => {
    mockFetch(
      new Response(JSON.stringify({ error: { code: 'seat_taken', message: 'x' } }), {
        status: 409,
      }),
    );
    await expect(http('/bookings', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 409,
      code: 'seat_taken',
    });
  });

  it('turns network failures into a translatable code', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fail'));
    await expect(http('/movies')).rejects.toBeInstanceOf(ApiError);
    await expect(http('/movies')).rejects.toMatchObject({ code: 'network' });
  });

  it('never stores tokens in web storage', () => {
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });
});
