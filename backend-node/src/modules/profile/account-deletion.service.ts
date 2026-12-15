import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Config } from '../../config.js';
import { AppError } from '../../errors.js';

const MEDIA_BUCKETS = ['qb-media', 'qb-community', 'qb-selfies'] as const;

export function accountDeletionAdmin(config: Config): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key || /placeholder|change[-_ ]?me|example/i.test(key)) {
    throw new AppError(503, 'ACCOUNT_DELETION_UNAVAILABLE', 'Account deletion is temporarily unavailable. Please contact Breaksy24@gmail.com.');
  }
  return createClient(config.supabaseUrl, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false }
  });
}

async function removeMedia(client: SupabaseClient, bucket: string, userId: string): Promise<void> {
  const store = client.storage.from(bucket);
  const visit = async (prefix: string): Promise<void> => {
    const files: string[] = [];
    const folders: string[] = [];
    for (let offset = 0; ; offset += 100) {
      const { data, error } = await store.list(prefix, { limit: 100, offset, sortBy: { column: 'name', order: 'asc' } });
      if (error) throw new AppError(502, 'ACCOUNT_MEDIA_DELETE_FAILED', 'Your media could not be removed. Your account has not been deleted; please try again.');
      for (const item of data ?? []) {
        if (!item.name || item.name.includes('/') || item.name === '.' || item.name === '..') {
          throw new AppError(502, 'ACCOUNT_MEDIA_DELETE_FAILED', 'Your media could not be removed safely. Please contact support.');
        }
        const path = `${prefix}/${item.name}`;
        (item.id ? files : folders).push(path);
      }
      if (!data || data.length < 100) break;
    }
    for (const folder of folders) await visit(folder);
    for (let index = 0; index < files.length; index += 100) {
      const { error } = await store.remove(files.slice(index, index + 100));
      if (error) throw new AppError(502, 'ACCOUNT_MEDIA_DELETE_FAILED', 'Some media could not be removed. Your account has not been deleted; please try again.');
    }
  };
  await visit(userId);
}

export async function deleteOwnAccount(client: SupabaseClient, userId: string, accessToken: string) {
  // Verify the FK/ownership migration before deleting any files. Never delete a
  // profile separately: Auth deletion and its database cascades must be atomic.
  const { data: ready, error: readinessError } = await client.rpc('qb_account_deletion_ready');
  if (readinessError || ready !== true) {
    throw new AppError(503, 'ACCOUNT_DELETION_UNAVAILABLE', 'Account deletion is temporarily unavailable. Please contact Breaksy24@gmail.com.');
  }
  for (const bucket of MEDIA_BUCKETS) await removeMedia(client, bucket, userId);

  const { error: signOutError } = await client.auth.admin.signOut(accessToken, 'global');
  if (signOutError && signOutError.status !== 404) {
    throw new AppError(502, 'ACCOUNT_SESSION_REVOKE_FAILED', 'Your sessions could not be closed. Please sign in again and retry deletion.');
  }
  const { error } = await client.auth.admin.deleteUser(userId, false);
  if (error) {
    throw new AppError(502, 'ACCOUNT_DELETE_FAILED', 'Your account could not be deleted. Please sign in again and retry, or contact Breaksy24@gmail.com.');
  }
  return { deleted: true as const };
}
