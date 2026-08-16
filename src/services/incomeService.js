import { supabase } from "../lib/supabase";

export async function listIncomeSources(userId) {
  const { data, error } = await supabase
    .from("income_sources")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
}

export async function createIncomeSource(userId, income) {
  const { data, error } = await supabase
    .from("income_sources")
    .insert({ ...income, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateIncomeSource(incomeId, updates) {
  const { data, error } = await supabase
    .from("income_sources")
    .update(updates)
    .eq("id", incomeId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteIncomeSource(incomeId) {
  const { error } = await supabase.from("income_sources").delete().eq("id", incomeId);
  if (error) throw error;
}
