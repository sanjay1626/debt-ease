import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";

function ProofItem({ children }) {
  return (
    <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-gray">
      <CheckCircle2 className="w-3.5 h-3.5 text-brand-teal shrink-0" />
      {children}
    </div>
  );
}

function SafeToPayPreviewCard() {
  return (
    <div className="relative">
      {/* decorative animated payoff line — debt curve dips, then a freedom arrow sweeps up */}
      <svg
        viewBox="0 0 320 220"
        className="absolute -inset-6 w-[calc(100%+3rem)] h-[calc(100%+3rem)] -z-10"
        aria-hidden="true"
      >
        <path
          d="M10 60 C 70 90, 100 150, 160 165 C 210 176, 250 120, 305 40"
          fill="none"
          stroke="#14B8A6"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset="1"
          className="animate-draw-line"
          opacity="0.55"
        />
        <path
          d="M285 55 L305 40 L292 63"
          fill="none"
          stroke="#14B8A6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset="1"
          className="animate-draw-line"
          style={{ animationDelay: "1.4s" }}
          opacity="0.55"
        />
      </svg>

      {/* layered card stacked behind the main card, for depth */}
      <div
        className="absolute inset-0 max-w-sm mx-auto rounded-2xl bg-gradient-to-br from-brand-blue/25 to-brand-teal/25 -rotate-6 translate-x-3 translate-y-3"
        aria-hidden="true"
      />

      <div className="relative rounded-2xl border border-brand-navy/10 bg-white shadow-2xl shadow-brand-navy/10 p-6 rotate-1 hover:rotate-0 transition-transform duration-500 max-w-sm mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-brand-gray mb-0.5">Next Payday</div>
            <div className="text-sm font-black text-brand-navy">Friday, August 21</div>
          </div>
          <span className="rounded-full bg-brand-teal/15 text-brand-teal border border-brand-teal/30 text-[10px] font-bold uppercase tracking-wide px-2.5 py-1">
            Safe
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-brand-gray mb-1">Available</div>
            <div className="text-base font-black font-mono text-brand-navy">$2,140</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-brand-gray mb-1">Essentials</div>
            <div className="text-base font-black font-mono text-brand-navy">$890</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-brand-gray mb-1">Min. Due</div>
            <div className="text-base font-black font-mono text-brand-navy">$310</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-brand-gray mb-1">Safety Floor</div>
            <div className="text-base font-black font-mono text-brand-navy">$100</div>
          </div>
        </div>

        <div className="rounded-xl border border-brand-teal/20 bg-brand-teal/5 p-4">
          <div className="text-[10px] font-black uppercase tracking-widest text-brand-gray mb-1">Safe To Pay</div>
          <div className="text-3xl font-black font-mono text-brand-teal tabular-nums">$840</div>
        </div>
      </div>

      {/* floating progress chip for extra depth */}
      <div className="absolute -bottom-5 -left-5 hidden sm:flex items-center gap-2 rounded-xl border border-brand-navy/10 bg-white shadow-xl px-3.5 py-2.5">
        <span className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
        <span className="text-xs font-bold text-brand-navy">↓ $412 paid off this month</span>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(16,42,67,0.15) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 20%, black, transparent)",
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-24 grid gap-12 lg:grid-cols-5 items-center">
        <div className="lg:col-span-3">
          <span className="inline-block rounded-full border border-brand-blue/25 bg-brand-blue/8 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-5">
            Know your Safe-to-Pay number in 2 minutes
          </span>

          <h1 className="font-display text-5xl sm:text-6xl font-extrabold leading-[1.05] tracking-tight mb-5">
            <span className="text-brand-navy">Manage Debt.</span>
            <br />
            <span className="text-brand-blue">Build Freedom.</span>
          </h1>

          <p className="text-base text-brand-gray leading-relaxed max-w-lg mb-7">
            DebtEase tells you the exact dollar amount you can safely put toward
            debt this payday — without missing rent, groceries, or a single
            minimum payment. No guessing, no fabricated projections.
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-8">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-black uppercase tracking-widest text-white hover:opacity-90 transition-all shadow-lg shadow-brand-blue/20"
              style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-black uppercase tracking-widest text-brand-navy border border-brand-navy/15 hover:border-brand-navy/30 hover:bg-white transition-all"
            >
              See How It Works
            </a>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <ProofItem>Free to get started</ProofItem>
            <ProofItem>No bank connection required</ProofItem>
            <ProofItem>Your data stays private</ProofItem>
          </div>
        </div>

        <div className="lg:col-span-2">
          <SafeToPayPreviewCard />
        </div>
      </div>
    </section>
  );
}
