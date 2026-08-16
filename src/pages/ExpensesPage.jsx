import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { listExpenses, createExpense, updateExpense, deleteExpense } from "../services/expenseService";
import { SectionHeader } from "../components/ui/SectionHeader";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { EmptyState } from "../components/ui/EmptyState";
import { ExpenseForm } from "../components/features/expenses/ExpenseForm";
import { ExpenseListItem } from "../components/features/expenses/ExpenseListItem";
import { fmt } from "../utils/format";
import { sum } from "../engine/payoffEngine";

export default function ExpensesPage() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [rowError, setRowError] = useState("");

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await listExpenses(user.id);
      setExpenses(data);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  async function handleCreate(values) {
    setCreating(true);
    setCreateError("");
    try {
      const expense = await createExpense(user.id, values);
      setExpenses((prev) => [...prev, expense]);
    } catch (err) {
      setCreateError(err.message);
      throw err;
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdate(expenseId, values) {
    setSavingId(expenseId);
    setRowError("");
    try {
      const updated = await updateExpense(expenseId, values);
      setExpenses((prev) => prev.map((e) => (e.id === expenseId ? updated : e)));
    } catch (err) {
      setRowError(err.message);
      throw err;
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(expenseId) {
    setDeletingId(expenseId);
    setRowError("");
    try {
      await deleteExpense(expenseId);
      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    } catch (err) {
      setRowError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const essentialTotal = sum(expenses.filter((e) => e.is_essential), (e) => Number(e.amount));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-black uppercase tracking-widest text-brand-navy">Expenses</h1>
        <p className="text-xs text-brand-gray mt-1">
          {loading ? "Loading…" : `${expenses.length} expense${expenses.length !== 1 ? "s" : ""} · ${fmt(essentialTotal)} essential`}
        </p>
      </div>

      <ErrorBanner message={loadError} />
      <ErrorBanner message={rowError} />

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
            <SectionHeader title="Add Expense" subtitle="Recurring bills and planned spending" />
            <ErrorBanner message={createError} />
            <div className={createError ? "mt-3" : ""}>
              <ExpenseForm submitting={creating} onSubmit={handleCreate} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
            <SectionHeader title="Expense List" />
            {loading ? (
              <LoadingState label="Loading your expenses…" />
            ) : expenses.length === 0 ? (
              <EmptyState
                icon="🧾"
                title="No expenses yet"
                description="Add your bills and planned spending on the left so DebtEase can protect them from extra debt payments."
              />
            ) : (
              <div className="space-y-2">
                {expenses.map((expense) => (
                  <ExpenseListItem
                    key={expense.id}
                    expense={expense}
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
    </div>
  );
}
