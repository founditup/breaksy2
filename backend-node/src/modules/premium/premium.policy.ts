import type { User } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

import { AppError } from '../../errors.js';

const DAY_MS = 86_400_000;
const TRIAL_DAYS = 7;

export type PaymentRow = {
  id: string;
  user_id: string;
  provider_order_id: string;
  provider_payment_id: string | null;
  plan: 'monthly' | 'lifetime';
  amount_minor: number;
  currency: string;
  status: 'created' | 'paid' | 'failed' | 'refunded';
  paid_at: string | null;
};

export function activePremium(rows: readonly PaymentRow[], now = Date.now()) {
  const payment = rows.find((row) => row.status === 'paid' && (row.plan === 'lifetime' ||
    (row.paid_at !== null && new Date(row.paid_at).getTime() + 30 * DAY_MS > now)));
  if (!payment) return { premium: false, plan: null, expires_at: null };
  const expiresAt = payment.plan === 'monthly' && payment.paid_at
    ? new Date(new Date(payment.paid_at).getTime() + 30 * DAY_MS).toISOString() : null;
  return { premium: true, plan: payment.plan, expires_at: expiresAt };
}

export async function userPayments(db: SupabaseClient, userId: string): Promise<PaymentRow[]> {
  const { data, error } = await db.from('qb_payment_transactions')
    .select('id,user_id,provider_order_id,provider_payment_id,plan,amount_minor,currency,status,paid_at')
    .eq('user_id', userId).order('created_at', { ascending: false }).limit(100);
  if (error) throw new AppError(500, 'DATABASE_ERROR', 'Unable to load premium status');
  return (data ?? []) as PaymentRow[];
}

export function freemiumEntitlements(accountCreatedAt: string, paidPremium: boolean, now = Date.now()) {
  const started = Date.parse(accountCreatedAt);
  const validStart = Number.isFinite(started) && started <= now;
  const expiresAt = validStart ? started + TRIAL_DAYS * DAY_MS : null;
  const trialActive = expiresAt !== null && now < expiresAt;
  return {
    trial_active: trialActive,
    trial_expires_at: expiresAt === null ? null : new Date(expiresAt).toISOString(),
    entitlements: {
      coach_daily_limit: paidPremium ? null : 3,
      quit_plan_result: paidPremium,
      selfie_day_3_plus: paidPremium || trialActive,
      fox_level_3_plus: paidPremium || trialActive,
      game_1: true,
      game_2: true
    }
  };
}

export async function loadPremiumEntitlements(db: SupabaseClient, user: User, now = Date.now()) {
  const paymentStatus = activePremium(await userPayments(db, user.id), now);
  return { ...paymentStatus, ...freemiumEntitlements(user.created_at, paymentStatus.premium, now) };
}
