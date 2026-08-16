import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export function ClosingCTA() {
  return (
    <section className="relative overflow-hidden bg-brand-navy">
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(circle, #FFFFFF 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white mb-4">
          Stop guessing what you can afford to pay.
        </h2>
        <p className="text-white/60 text-sm max-w-lg mx-auto mb-8">
          Free to start, no bank connection required. See your Safe-to-Pay number in about two minutes.
        </p>
        <Link
          to="/signup"
          className="inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-black uppercase tracking-widest text-brand-navy bg-white hover:bg-white/90 transition-all shadow-xl"
        >
          Get Started Free
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
