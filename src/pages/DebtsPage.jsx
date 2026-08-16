import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { listDebts, createDebt, updateDebt, deleteDebt } from "../services/debtService";
import { recordPayment } from "../services/paymentService";
import { SectionHeader } from "../components/ui/SectionHeader";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { EmptyState } from "../components/ui/EmptyState";
import { DebtForm } from "../components/features/debts/DebtForm";
import { DebtListItem } from "../components/features/debts/DebtListItem";
import { fmt } from "../utils/format";
import { sum } from "../engine/payoffEngine";

export default function DebtsPage() {
  const { user } = useAuth();
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [rowError, setRowError] = useState("");

  const fetchDebts = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await listDebts(user.id);
      setDebts(data);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchDebts();
  }, [fetchDebts]);

  async function handleCreate(values) {
    setCreating(true);
    setCreateError("");
    try {
      const debt = await createDebt(user.id, values);
      setDebts((prev) => [...prev, debt]);
    } catch (err) {
      setCreateError(err.message);
      throw err; // let the form know the save failed so it doesn't clear the user's input
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdate(debtId, values) {
    setSavingId(debtId);
    setRowError("");
    try {
      const updated = await updateDebt(debtId, values);
      setDebts((prev) => prev.map((d) => (d.id === debtId ? updated : d)));
    } catch (err) {
      setRowError(err.message);
      throw err; // let the edit form know the save failed so it stays open instead of closing silently
    } finally {
      setSavingId(null);
    }
  }

  async function handleRecordPayment(debt, values) {
    setSavingId(debt.id);
    setRowError("");
    try {
      const { debt: updated } = await recordPayment(user.id, debt, values);
      setDebts((prev) => prev.map((d) => (d.id === debt.id ? updated : d)));
    } catch (err) {
      setRowError(err.message);
      throw err;
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(debtId) {
    setDeletingId(debtId);
    setRowError("");
    try {
      await deleteDebt(debtId);
      setDebts((prev) => prev.filter((d) => d.id !== debtId));
    } catch (err) {
      setRowError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const activeDebts = debts.filter((d) => d.status !== "paid_off" && d.status !== "closed");
  const totalDebt = sum(activeDebts, (d) => Number(d.balance));
  const totalMinimums = sum(activeDebts, (d) => Number(d.minimum_payment));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-black uppercase tracking-widest text-brand-navy">Your Debts</h1>
        <p className="text-xs text-brand-gray mt-1">
          {loading ? "Loading…" : `${debts.length} debt${debts.length !== 1 ? "s" : ""} · ${fmt(totalDebt)} total · ${fmt(totalMinimums)} in minimums/mo`}
        </p>
      </div>

      <ErrorBanner message={loadError} />
      <ErrorBanner message={rowError} />

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
            <SectionHeader title="Add Debt" subtitle="Enter a balance, APR, and minimum payment" />
            <ErrorBanner message={createError} />
            <div className={createError ? "mt-3" : ""}>
              <DebtForm submitting={creating} onSubmit={handleCreate} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
            <SectionHeader title="Debt List" />
            {loading ? (
              <LoadingState label="Loading your debts…" />
            ) : debts.length === 0 ? (
              <EmptyState
                icon="💳"
                title="No debts yet"
                description="Add your first debt on the left to start tracking balances and payoff progress."
              />
            ) : (
              <div className="space-y-2">
                {debts.map((debt) => (
                  <DebtListItem
                    key={debt.id}
                    debt={debt}
                    onUpdate={handleUpdate}
                    onDelete={handleDelete}
                    onRecordPayment={handleRecordPayment}
                    savingId={savingId}
                    deletingId={deletingId}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
