import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { listIncomeSources, createIncomeSource, updateIncomeSource, deleteIncomeSource } from "../services/incomeService";
import { getProfile, updateProfile } from "../services/profileService";
import { SectionHeader } from "../components/ui/SectionHeader";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { EmptyState } from "../components/ui/EmptyState";
import { InputField, inputCls } from "../components/ui/InputField";
import { IncomeForm } from "../components/features/income/IncomeForm";
import { IncomeListItem } from "../components/features/income/IncomeListItem";
import { fmt } from "../utils/format";

function CashSafetyFloorPanel({ profile, onSave }) {
  const [cash, setCash] = useState(String(profile.current_available_cash));
  const [floor, setFloor] = useState(String(profile.safety_floor));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSaved(false);
    const cashNum = Number(cash);
    const floorNum = Number(floor);
    if (isNaN(cashNum) || cashNum < 0 || isNaN(floorNum) || floorNum < 0) {
      setError("Both values must be numbers ≥ 0.");
      return;
    }
    setSaving(true);
    try {
      await onSave({ current_available_cash: cashNum, safety_floor: floorNum });
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
      <SectionHeader title="Cash & Safety Floor" subtitle="Used by Safe-to-Pay to protect a cash cushion" />
      <ErrorBanner message={error} />
      <form onSubmit={handleSave} className="space-y-3 mt-3">
        <InputField label="Available Cash Right Now ($)" htmlFor="cash-current">
          <input
            id="cash-current"
            className={inputCls}
            type="number"
            min="0"
            step="0.01"
            value={cash}
            onChange={(e) => { setCash(e.target.value); setSaved(false); }}
          />
        </InputField>
        <InputField label="Safety Floor ($)" htmlFor="cash-floor">
          <input
            id="cash-floor"
            className={inputCls}
            type="number"
            min="0"
            step="0.01"
            value={floor}
            onChange={(e) => { setFloor(e.target.value); setSaved(false); }}
          />
        </InputField>
        <p className="text-xs text-brand-gray">
          This is money DebtEase will avoid allocating toward extra debt payments, so you keep a small cash cushion. $100 is a common starting point, not a recommendation — set what feels right for you.
        </p>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
        >
          {saving ? "Saving…" : saved ? "Saved ✓" : "Save"}
        </button>
      </form>
    </div>
  );
}

export default function IncomePage() {
  const { user } = useAuth();
  const [incomeSources, setIncomeSources] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [rowError, setRowError] = useState("");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [income, prof] = await Promise.all([listIncomeSources(user.id), getProfile(user.id)]);
      setIncomeSources(income);
      setProfile(prof);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleCreate(values) {
    setCreating(true);
    setCreateError("");
    try {
      const created = await createIncomeSource(user.id, values);
      setIncomeSources((prev) => [...prev, created]);
    } catch (err) {
      setCreateError(err.message);
      throw err;
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdate(incomeId, values) {
    setSavingId(incomeId);
    setRowError("");
    try {
      const updated = await updateIncomeSource(incomeId, values);
      setIncomeSources((prev) => prev.map((i) => (i.id === incomeId ? updated : i)));
    } catch (err) {
      setRowError(err.message);
      throw err;
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(incomeId) {
    setDeletingId(incomeId);
    setRowError("");
    try {
      await deleteIncomeSource(incomeId);
      setIncomeSources((prev) => prev.filter((i) => i.id !== incomeId));
    } catch (err) {
      setRowError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleProfileSave(updates) {
    const updated = await updateProfile(user.id, updates);
    setProfile(updated);
  }

  const totalTakeHome = incomeSources.reduce((sum, i) => sum + Number(i.take_home_amount), 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-black uppercase tracking-widest text-brand-navy">Income</h1>
        <p className="text-xs text-brand-gray mt-1">
          {loading ? "Loading…" : `${incomeSources.length} source${incomeSources.length !== 1 ? "s" : ""} · ${fmt(totalTakeHome)} take-home tracked`}
        </p>
      </div>

      <ErrorBanner message={loadError} />
      <ErrorBanner message={rowError} />

      {loading ? (
        <LoadingState label="Loading your income…" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
              <SectionHeader title="Add Income Source" subtitle="Use your take-home (after-tax) amount" />
              <ErrorBanner message={createError} />
              <div className={createError ? "mt-3" : ""}>
                <IncomeForm submitting={creating} onSubmit={handleCreate} />
              </div>
            </div>

            {profile && <CashSafetyFloorPanel profile={profile} onSave={handleProfileSave} />}
          </div>

          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
              <SectionHeader title="Income Sources" />
              {incomeSources.length === 0 ? (
                <EmptyState
                  icon="💵"
                  title="No income sources yet"
                  description="Add your paycheck details on the left so DebtEase can calculate what's safe to pay toward debt each pay period."
                />
              ) : (
                <div className="space-y-2">
                  {incomeSources.map((income) => (
                    <IncomeListItem
                      key={income.id}
                      income={income}
                      onUpdate={handleUpdate}
                      onDelete={handleDelete}
                      savingId={savingId}
                      deletingId={deletingId}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
