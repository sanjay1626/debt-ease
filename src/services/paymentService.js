import { supabase } from "../lib/supabase";
import { getProfile, updateProfile } from "./profileService";

export async function listPaymentsForDebt(debtId) {
  const { data, error } = await supabase
    .from("debt_payments")
    .select("*")
    .eq("debt_id", debtId)
    .order("payment_date", { ascending: false });
  if (error) throw error;
  return data;
}

/**
 * Records a payment against a debt, reduces its balance (never below 0,
 * marking it paid_off at 0), AND reduces the user's current_available_cash
 * by the same amount — a recorded payment is real money leaving the user's
 * cash, and Safe-to-Pay would keep re-suggesting already-spent money if this
 * didn't happen. Returns both the updated debt and updated profile so the
 * caller can refresh whatever it has in state.
 *
 * NOTE: this is three sequential requests (insert payment, update debt,
 * update profile), not a single database transaction — if a later request
 * fails after an earlier one succeeds, state could briefly disagree. A
 * Postgres function (SECURITY INVOKER, so RLS still applies) doing all three
 * in one transaction would close that gap; worth adding as a follow-up
 * migration if stronger guarantees are needed.
 */
export async function recordPayment(userId, debt, { amount, payment_date, payment_type, notes }) {
  const { error: insertError } = await supabase
    .from("debt_payments")
    .insert({
      user_id: userId,
      debt_id: debt.id,
      amount,
      payment_date,
      payment_type: payment_type || null,
      notes: notes || null,
    });
  if (insertError) throw insertError;

  const newBalance = Math.max(0, Number(debt.balance) - Number(amount));
  const debtUpdates = { balance: newBalance };
  if (newBalance <= 0) debtUpdates.status = "paid_off";

  const { data: updatedDebt, error: updateError } = await supabase
    .from("debts")
    .update(debtUpdates)
    .eq("id", debt.id)
    .select()
    .single();
  if (updateError) throw updateError;

  const profile = await getProfile(userId);
  const newCash = Math.max(0, Number(profile.current_available_cash) - Number(amount));
  const updatedProfile = await updateProfile(userId, { current_available_cash: newCash });

  return { debt: updatedDebt, profile: updatedProfile };
}
