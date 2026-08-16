import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet, CreditCard } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { listDebts } from "../services/debtService";
import { listIncomeSources } from "../services/incomeService";
import { listExpenses } from "../services/expenseService";
import { getProfile } from "../services/profileService";
import { recordPayment } from "../services/paymentService";
import { computeSafeToPay } from "../engine/safeToPayEngine";
import { StatCard } from "../components/ui/StatCard";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { EmptyState } from "../components/ui/EmptyState";
import { MoneyUntilPaydayCard } from "../components/features/dashboard/MoneyUntilPaydayCard";
import { PaydayAllocationCard } from "../components/features/dashboard/PaydayAllocationCard";
import { DebtPayoffChart } from "../components/features/dashboard/DebtPayoffChart";
import { DebtBalancePieChart } from "../components/features/dashboard/DebtBalancePieChart";
import { fmt } from "../utils/format";
import { sum } from "../engine/payoffEngine";

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [debts, setDebts] = useState([]);
  const [incomeSources, setIncomeSources] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [debtsData, incomeData, expensesData, profileData] = await Promise.all([
        listDebts(user.id),
        listIncomeSources(user.id),
        listExpenses(user.id),
        getProfile(user.id),
      ]);
      setDebts(debtsData);
      setIncomeSources(incomeData);
      setExpenses(expensesData);
      setProfile(profileData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleRecordPayment(debt, values) {
    setSavingPayment(true);
    setPaymentError("");
    try {
      const { debt: updatedDebt, profile: updatedProfile } = await recordPayment(user.id, debt, values);
      setDebts((prev) => prev.map((d) => (d.id === debt.id ? updatedDebt : d)));
      setProfile(updatedProfile);
    } catch (err) {
      setPaymentError(err.message);
      throw err;
    } finally {
      setSavingPayment(false);
    }
  }

  const totalDebt = sum(debts, (d) => Number(d.balance));
  const activeIncome = incomeSources.filter((i) => i.is_active !== false);

  let safeToPayResult = null;
  let safeToPayError = "";
  if (!loading && !error && activeIncome.length > 0 && profile) {
    try {
      safeToPayResult = computeSafeToPay({
        today: new Date(),
        currentAvailableCash: profile.current_available_cash,
        safetyFloor: profile.safety_floor,
        incomeSources,
        expenses,
        debts,
      });
    } catch (err) {
      safeToPayError = err.message;
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-black uppercase tracking-widest text-brand-navy">Dashboard</h1>
        <p className="text-xs text-brand-gray mt-1">Welcome back, {user.email}.</p>
      </div>

      <ErrorBanner message={error} />
      <ErrorBanner message={safeToPayError} />

      {loading ? (
        <LoadingState label="Loading your dashboard…" />
      ) : (
        <>
          {activeIncome.length === 0 ? (
            <EmptyState
              icon="💵"
              title="Add your income to see Safe-to-Pay"
              description="DebtEase uses your paycheck schedule, essentials, and debt minimums to figure out how much you can safely put toward debt each pay period."
              actionLabel="Add Income"
              onAction={() => navigate("/app/income")}
            />
          ) : (
            safeToPayResult && (
              <>
                <MoneyUntilPaydayCard result={safeToPayResult} />
                {safeToPayResult.status === "SAFE" && !safeToPayResult.isPaydayInPast && (
                  <PaydayAllocationCard
                    debts={debts}
                    safeExtra={safeToPayResult.safeExtra}
                    onRecordPayment={handleRecordPayment}
                    saving={savingPayment}
                    error={paymentError}
                  />
                )}
              </>
            )
          )}

          {debts.length === 0 ? (
            <EmptyState
              icon="📊"
              title="No debts tracked yet"
              description="Add your debts to start seeing your total balance and payoff progress here."
              actionLabel="Add a Debt"
              onAction={() => navigate("/app/debts")}
            />
          ) : (
            <>
              <div className="grid gap-3 lg:grid-cols-5">
                <div className="lg:col-span-2 grid grid-cols-2 gap-3 content-start">
                  <StatCard icon={<Wallet className="w-3.5 h-3.5" />} label="Total Debt" value={fmt(totalDebt)} tone="warn" />
                  <StatCard icon={<CreditCard className="w-3.5 h-3.5" />} label="Debts Tracked" value={String(debts.length)} tone="neutral" />
                </div>
                <div className="lg:col-span-3">
                  <DebtBalancePieChart debts={debts} />
                </div>
              </div>
              <DebtPayoffChart debts={debts} />
            </>
          )}

          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5 text-sm text-brand-gray">
            Want to compare Avalanche, Snowball, and Breathing Room against a monthly budget you set yourself?{" "}
            <Link to="/app/plan" className="text-brand-blue hover:text-brand-navy">See your Payoff Plan →</Link>
          </div>
        </>
      )}
    </div>
  );
}
