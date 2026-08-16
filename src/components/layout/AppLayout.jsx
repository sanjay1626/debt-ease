import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { LogoMark } from "../brand/LogoMark";

const navLinkCls = ({ isActive }) =>
  `px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors shrink-0 whitespace-nowrap ${
    isActive ? "bg-brand-blue/15 text-brand-blue" : "text-brand-gray hover:text-brand-navy"
  }`;

export function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    setMenuOpen(false);
    await signOut();
    navigate("/", { replace: true });
  }

  return (
    <div
      className="min-h-screen font-sans text-brand-navy"
      style={{
        colorScheme: "light",
        background: "radial-gradient(ellipse 70% 50% at 15% 0%, rgba(217,243,238,0.7), transparent), radial-gradient(ellipse 60% 40% at 100% 20%, rgba(47,128,237,0.06), transparent), #F7FAFC",
      }}
    >
      <header className="border-b border-brand-navy/8 bg-brand-light/85 backdrop-blur-xl sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <LogoMark size={32} />
            <span className="text-sm font-black tracking-tight font-display hidden sm:inline">
              <span className="text-brand-navy">Debt</span>
              <span className="text-brand-blue">Ease</span>
            </span>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto min-w-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <NavLink to="/app/dashboard" className={navLinkCls}>Dashboard</NavLink>
            <NavLink to="/app/debts" className={navLinkCls}>Debts</NavLink>
            <NavLink to="/app/income" className={navLinkCls}>Income</NavLink>
            <NavLink to="/app/expenses" className={navLinkCls}>Expenses</NavLink>
            <NavLink to="/app/plan" className={navLinkCls}>Plan</NavLink>
          </nav>

          <div className="relative ml-auto shrink-0">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close account menu" : "Open account menu"}
              aria-expanded={menuOpen}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-brand-navy/5 text-xs text-brand-navy"
            >
              <span className="w-6 h-6 rounded-full bg-brand-blue/15 text-brand-blue flex items-center justify-center font-bold">
                {user?.email?.[0]?.toUpperCase() ?? "?"}
              </span>
              <span className="hidden sm:inline">{user?.email}</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl p-2 border border-brand-navy/10 shadow-lg z-50 bg-white">
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-brand-light text-left text-brand-navy text-sm"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
