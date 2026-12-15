import Fastify from 'fastify';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../src/config.js';
import { errorHandler } from '../src/errors.js';

const state = vi.hoisted(() => ({ remove: vi.fn(), admin: {} }));
vi.mock('../src/auth.js', () => ({
  createAuthGuard: () => async (request: { authUser: unknown }) => {
    request.authUser = { id: 'verified-user-id' };
  }
}));
vi.mock('../src/modules/profile/account-deletion.service.js', () => ({
  accountDeletionAdmin: () => state.admin,
  deleteOwnAccount: state.remove
}));
import { profileRoutes } from '../src/modules/profile/profile.routes.js';

const config = loadConfig({
  NODE_ENV: 'test', LOG_LEVEL: 'silent', ALLOWED_ORIGINS: 'http://localhost:8081',
  SUPABASE_URL: 'https://example.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'test-publishable-key'
});

async function request(payload: object) {
  const app = Fastify({ logger: false });
  app.setErrorHandler(errorHandler);
  await app.register(profileRoutes, { prefix: '/api', config });
  try {
    return await app.inject({ method: 'DELETE', url: '/api/account', headers: { authorization: 'Bearer verified-token' }, payload });
  } finally { await app.close(); }
}

beforeEach(() => { state.remove.mockReset().mockResolvedValue({ deleted: true }); });

describe('DELETE /api/account', () => {
  it('uses only the authenticated identity and never a caller-supplied ID', async () => {
    const response = await request({ confirmation: 'DELETE' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ deleted: true });
    expect(response.headers['cache-control']).toBe('no-store');
    expect(state.remove).toHaveBeenCalledWith(state.admin, 'verified-user-id', 'verified-token');
  });

  it.each([{}, { confirmation: 'delete' }, { confirmation: 'DELETE', userId: 'victim' }])('rejects an invalid or over-specified confirmation', async (payload) => {
    expect((await request(payload)).statusCode).toBe(422);
    expect(state.remove).not.toHaveBeenCalled();
  });
});
