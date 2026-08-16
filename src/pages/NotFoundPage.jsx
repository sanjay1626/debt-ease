import { Link } from "react-router-dom";
import { LogoMark } from "../components/brand/LogoMark";

export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 font-sans text-brand-navy"
      style={{ colorScheme: "light", background: "#F7FAFC" }}
    >
      <div className="text-center max-w-sm">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-8">
          <LogoMark size={32} />
        </Link>
        <div className="text-5xl font-black text-brand-navy font-display mb-2">404</div>
        <p className="text-sm text-brand-gray mb-6">This page doesn't exist. It might have moved, or the link might be wrong.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black uppercase tracking-widest text-white hover:opacity-90 transition-all"
          style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
        >
          Back to DebtEase
        </Link>
      </div>
    </div>
  );
}
