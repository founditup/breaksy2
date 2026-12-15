import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { deleteOwnAccount } from '../src/modules/profile/account-deletion.service.js';
import { deleteAccountBody } from '../src/modules/profile/profile.schemas.js';

const userId = '00000000-0000-4000-8000-000000000001';
type Item = { name: string; id: string | null };

function fixture(items: Item[] = []) {
  const events: string[] = [];
  const list = vi.fn(async (prefix: string, options: { offset: number; limit: number }) => ({
    data: prefix === userId ? items.slice(options.offset, options.offset + options.limit) : [{ name: 'nested.jpg', id: 'nested' }],
    error: null as null | { message: string }
  }));
  const remove = vi.fn(async (paths: string[]) => {
    events.push('media');
    expect(paths.every((path) => path.startsWith(`${userId}/`))).toBe(true);
    return { error: null as null | { message: string } };
  });
  const from = vi.fn((_bucket: string) => ({ list, remove }));
  const rpc = vi.fn(async () => ({ data: true, error: null }));
  const signOut = vi.fn(async () => { events.push('revoke'); return { error: null as null | { status: number } }; });
  const deleteUser = vi.fn(async () => { events.push('delete'); return { error: null as null | { message: string } }; });
  const client = { rpc, storage: { from }, auth: { admin: { signOut, deleteUser } } } as unknown as SupabaseClient;
  return { client, rpc, list, remove, from, signOut, deleteUser, events };
}

describe('self-service account deletion', () => {
  it('requires explicit confirmation and rejects caller-supplied account IDs', () => {
    expect(deleteAccountBody.safeParse({ confirmation: 'DELETE' }).success).toBe(true);
    for (const body of [{}, { confirmation: 'delete' }, { confirmation: 'DELETE', userId: 'someone-else' }]) {
      expect(deleteAccountBody.safeParse(body).success).toBe(false);
    }
  });

  it('refuses to touch media or Auth before the migration is installed', async () => {
    const f = fixture();
    f.rpc.mockResolvedValueOnce({ data: false, error: null });
    await expect(deleteOwnAccount(f.client, userId, 'token')).rejects.toMatchObject({ statusCode: 503 });
    expect(f.from).not.toHaveBeenCalled();
    expect(f.deleteUser).not.toHaveBeenCalled();
  });

  it('removes nested owner media across all buckets, revokes sessions, then hard-deletes Auth', async () => {
    const f = fixture([{ name: 'photo.jpg', id: 'file' }, { name: 'folder', id: null }]);
    await expect(deleteOwnAccount(f.client, userId, 'verified-token')).resolves.toEqual({ deleted: true });
    expect(f.rpc).toHaveBeenCalledWith('qb_account_deletion_ready');
    expect(f.from.mock.calls.map(([bucket]) => bucket)).toEqual(['qb-media', 'qb-community', 'qb-selfies']);
    expect(f.remove).toHaveBeenCalledWith([`${userId}/folder/nested.jpg`]);
    expect(f.remove).toHaveBeenCalledWith([`${userId}/photo.jpg`]);
    expect(f.signOut).toHaveBeenCalledWith('verified-token', 'global');
    expect(f.deleteUser).toHaveBeenCalledWith(userId, false);
    expect(f.events.slice(-2)).toEqual(['revoke', 'delete']);
  });

  it('collects all pages before removing files so deletion does not shift offsets', async () => {
    const f = fixture(Array.from({ length: 205 }, (_, i) => ({ name: `${i}.jpg`, id: `${i}` })));
    await deleteOwnAccount(f.client, userId, 'token');
    expect(f.remove.mock.calls.map(([paths]) => paths.length)).toEqual([100, 100, 5, 100, 100, 5, 100, 100, 5]);
    expect(f.list.mock.calls.slice(0, 3).map(([, options]) => options.offset)).toEqual([0, 100, 200]);
    expect(f.list.mock.invocationCallOrder[2]).toBeLessThan(f.remove.mock.invocationCallOrder[0]!);
  });

  it('does not delete the identity when storage cleanup fails', async () => {
    const f = fixture([{ name: 'photo.jpg', id: 'file' }]);
    f.remove.mockResolvedValueOnce({ error: { message: 'private-provider-error' } });
    await expect(deleteOwnAccount(f.client, userId, 'token')).rejects.toMatchObject({ code: 'ACCOUNT_MEDIA_DELETE_FAILED' });
    expect(f.deleteUser).not.toHaveBeenCalled();
    expect(f.signOut).not.toHaveBeenCalled();
  });

  it('rejects unsafe storage paths', async () => {
    const f = fixture([{ name: '../another-user', id: 'file' }]);
    await expect(deleteOwnAccount(f.client, userId, 'token')).rejects.toMatchObject({ code: 'ACCOUNT_MEDIA_DELETE_FAILED' });
    expect(f.remove).not.toHaveBeenCalled();
    expect(f.deleteUser).not.toHaveBeenCalled();
  });

  it('fails closed if sessions cannot be revoked', async () => {
    const f = fixture();
    f.signOut.mockResolvedValueOnce({ error: { status: 500 } });
    await expect(deleteOwnAccount(f.client, userId, 'token')).rejects.toMatchObject({ code: 'ACCOUNT_SESSION_REVOKE_FAILED' });
    expect(f.deleteUser).not.toHaveBeenCalled();
  });

  it('never reports success when Auth deletion fails', async () => {
    const f = fixture();
    f.deleteUser.mockResolvedValueOnce({ error: { message: 'private-database-details' } });
    await expect(deleteOwnAccount(f.client, userId, 'token')).rejects.toMatchObject({ code: 'ACCOUNT_DELETE_FAILED' });
  });
});
