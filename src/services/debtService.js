import { supabase } from "../lib/supabase";

export async function listDebts(userId) {
  const { data, error } = await supabase
    .from("debts")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
}

export async function createDebt(userId, debt) {
  const { data, error } = await supabase
    .from("debts")
    .insert({ ...debt, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateDebt(debtId, updates) {
  const { data, error } = await supabase
    .from("debts")
    .update(updates)
    .eq("id", debtId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteDebt(debtId) {
  const { error } = await supabase.from("debts").delete().eq("id", debtId);
  if (error) throw error;
}
