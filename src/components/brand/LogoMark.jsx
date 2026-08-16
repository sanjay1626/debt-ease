/**
 * The DebtEase mark. Renders the real brand icon (public/favicon.svg — the
 * same file used for the browser tab icon) so the nav, auth pages, and
 * footer all show the exact same asset instead of a hand-drawn approximation.
 */
export function LogoMark({ size = 32, className = "" }) {
  return (
    <img
      src="/favicon.svg"
      width={size}
      height={size}
      alt="DebtEase"
      className={`rounded-[22%] ${className}`}
    />
  );
}
